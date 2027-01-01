const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = new vm.Script(readFileSync(path.join(__dirname, '../src/sw.js'), 'utf8'));
const scope = 'https://example.github.io/MinishCap/';
const digest = text => createHash('sha256').update(text).digest('hex');
const href = input => new URL(input.url ?? input, scope).href;

// Keep Cache Storage alive across worker restarts. A body can be consumed once per match.
function storage() {
  const stores = new Map();
  return {
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name),
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const entries = stores.get(name);
      return {
        keys: async () => [...entries.keys()].map(url => new Request(url)),
        match: async input => entries.get(href(input))?.clone(),
        delete: async input => entries.delete(href(input)),
        put: async (input, response) => entries.set(href(input), response.clone())
      };
    }
  };
}

function release(title) {
  const data = {'index.html': title, 'game.js': 'play()', 'audio/music/test.mp3': '0123456789'};
  const files = Object.entries(data).map(([path, body]) =>
    ({path, bytes: Buffer.byteLength(body), sha256: digest(body)}));
  const version = digest(JSON.stringify(files));
  data['offline.json'] = JSON.stringify({version, files, bytes: files.reduce((n, file) => n + file.bytes, 0)});
  return {version, data};
}

function worker(caches, server) {
  const events = {};
  const requests = [];
  async function fetch(input, options) {
    const url = new URL(href(input));
    requests.push(url.href);
    if (!server) throw Error('Offline');
    const name = url.pathname.slice('/MinishCap/'.length);
    const body = (options?.cache !== 'reload' && server.stale?.[name]) || server.data[name];
    return body === undefined ? new Response(null, {status: 404}) : new Response(body);
  }
  const context = {
    caches, fetch, crypto, URL, Request, Response, Headers, AbortController,
    registration: {scope}, location: new URL('sw.js', scope),
    skipWaiting: async () => {}, clients: {claim: async () => {}},
    addEventListener(type, handler) { events[type] = handler; }
  };
  context.self = context;
  script.runInNewContext(context);
  function dispatch(type, data) {
    const tasks = [];
    events[type]?.({...data, waitUntil(task) { tasks.push(task); }});
    return Promise.all(tasks);
  }
  return {
    requests, dispatch,
    async send(type) {
      const replies = [];
      await dispatch('message', {data: {type, version: server?.version},
        ports: [{postMessage: value => replies.push(value)}]});
      return replies.at(-1);
    },
    async get(path, headers) {
      const request = new Request(href(path), {headers});
      let response;
      events.fetch({request, respondWith(promise) { response = promise; }});
      return response ?? fetch(request);
    }
  };
}

test('Offline play requires opt-in and serves scoped pages and audio after a worker restart', async () => {
  const caches = storage(), site = release('First');
  const online = worker(caches, site);
  await online.dispatch('install');
  await online.dispatch('activate');
  assert.equal((await online.send('status')).version, null);
  assert.deepEqual(online.requests, []);
  assert.equal((await online.send('download')).version, site.version);

  const offline = worker(caches);
  for (const url of ['', 'index.html', 'game.js']) {
    assert.equal(await (await offline.get(url)).text(), site.data[url || 'index.html']);
  }
  const audio = await offline.get('audio/music/test.mp3', {Range: 'bytes=2-5'});
  assert.equal(audio.status, 206);
  assert.equal(audio.headers.get('Content-Range'), 'bytes 2-5/10');
  assert.equal(await audio.text(), '2345');
  const seek = await offline.get('audio/music/test.mp3', {Range: 'bytes=6-'});
  assert.equal(await seek.text(), '6789');
  assert.deepEqual(offline.requests, []);
  await assert.rejects(offline.get('offline.json'), /Offline/);
  await assert.rejects(offline.get('/AnotherProject/index.html'), /Offline/);
  await assert.rejects(offline.get('https://other.example/MinishCap/game.js'), /Offline/);
});

test('Cancelling a download never advertises an incomplete game', async () => {
  const caches = storage(), online = worker(caches, release('First'));
  const pending = online.send('download');
  await online.send('cancel');
  assert.equal((await pending).type, 'error');
  assert.equal((await worker(caches).send('status')).version, null);
  await assert.rejects(worker(caches).get(''), /Offline/);
});

test('A corrupt update keeps the prior download playable and removal preserves unrelated data', async () => {
  const caches = storage(), first = release('First'), next = release('Later');
  const other = await caches.open('another-project');
  await other.put('/AnotherProject/index.html', new Response('Unaffected'));
  assert.equal((await worker(caches, first).send('download')).version, first.version);

  // Same size as the new file, but the wrong digest.
  const broken = worker(caches, {...next, data: {...next.data, 'index.html': 'Wrong'}});
  assert.equal((await broken.send('download')).type, 'error');
  assert.equal(broken.requests.length, 3); // List, file, one fresh retry.
  assert.equal((await worker(caches).send('status')).version, first.version);
  assert.equal(await (await worker(caches).get('')).text(), 'First');

  const retry = worker(caches, {...next, stale: {'index.html': 'Wrong'}});
  assert.equal((await retry.send('download')).version, next.version);
  assert.deepEqual(retry.requests.map(url => url.split('?')[0]),
    [scope + 'offline.json', scope + 'index.html', scope + 'index.html']);
  const offline = worker(caches);
  assert.equal(await (await offline.get('')).text(), 'Later');
  assert.equal((await offline.send('remove')).version, null);
  await assert.rejects(worker(caches).get(''), /Offline/);
  const untouched = await (await caches.open('another-project')).match('/AnotherProject/index.html');
  assert.equal(await untouched.text(), 'Unaffected');
});
