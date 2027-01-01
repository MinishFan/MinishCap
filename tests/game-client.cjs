const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load the client in its own realm. Leave WebGL, the inventory UI and the frame loop off.
async function boot() {
  const read = file => fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      id, hidden: true, style: {}, dataset: {}, setAttribute() {},
      getContext: () => ({createRadialGradient: () => ({addColorStop() {}}), fillRect() {}})
    });
    return elements.get(id);
  }
  const browser = vm.createContext({
    performance, TextDecoder, TextEncoder, AbortController, URL, structuredClone, atob, btoa,
    innerWidth: 1280, innerHeight: 760, devicePixelRatio: 1,
    document: {getElementById: element, createElement: element, body: {prepend() {}}},
    location: {protocol: 'file:', pathname: '/test.html', hash: ''},
    requestAnimationFrame() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {}
  });
  browser.window = browser.self = browser;
  const run = (source, filename) => vm.runInContext(source, browser, {filename});
  for (const [, file] of read('index.html').matchAll(/<script (?:defer )?src="([^"]+)"/g)) {
    if (file === 'inventory.js') continue;
    run(read(file), file);
    if (file === 'vendor/three-viewer.min.js') {
      const {THREE} = browser.Viewer3D;
      browser.Viewer3D = {...browser.Viewer3D, THREE: {...THREE,
        WebGLRenderer: class {shadowMap = {}; domElement = {}; setPixelRatio() {} setSize() {}},
        TextureLoader: class {load(url, done) {done?.(); return new THREE.Texture()}}
      }};
    }
  }
  await run('original.ezlo.ready');
  return run;
}

module.exports = boot;
