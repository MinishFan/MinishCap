const test = require('node:test');
const assert = require('node:assert/strict');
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

test('Pegasus Boots allow walking during charge and start cutting foliage on tick 30', async t => {
  const run = await boot();
  run('muted = true; setGameOptions(true, 1)');
  const game = run('({startChapter, hero, advanceGame, wildRoute, itemDrops, onkeydown, onkeyup})');
  const tick = () => game.advanceGame(1 / 60);
  const drops = t.mock.method(game.itemDrops, 'leaves');

  // Starting pixels put the first eligible plant in the path on tick 30.
  for (const [room, x, y, direction, target, type] of [
    ['field', 488, 600, 'd', 536, 353], // Walk over the tuft at 520 during charge.
    ['field', 760, 264, 'd', 792, 63],  // A solid bush stops ordinary walking.
    ['wilds', 888, 536, 'a', 872, 62]   // Mud slows Link while he charges.
  ]) {
    await t.test(`${room} at (${x}, ${y})`, scenario => {
      game.startChapter({stage: 93, room, x, y, dungeon: {
        elderReported: true, road: {progress: 93},
        wild: {boots: true, dashHint: true, seen: {26: true, 27: true, 28: true}}
      }});
      const {W, cutInstances, groundCodes, landTypes} = run('({W, cutInstances, groundCodes, landTypes})');
      const plant = (y >> 4) * W + (target >> 4);
      assert.equal(landTypes[plant], type);
      assert.ok(cutInstances.has(plant));
      drops.mock.resetCalls();
      scenario.after(() => {
        for (const key of ['Shift', direction]) game.onkeyup({key});
        tick();
      });
      for (const key of ['Shift', direction]) game.onkeydown({key, preventDefault() {}});
      for (let i = 0; i < 29; i++) tick();
      assert.ok(game.wildRoute.charging && !game.wildRoute.dashing);
      assert.ok((game.hero.position.x * 16 - x) * Math.sign(target - x) > 0);
      if (type === 353) {
        assert.ok(game.hero.position.x * 16 > target - 16);
        assert.ok(cutInstances.has(plant - 1), 'walking over the first tuft should leave it intact');
      }
      assert.ok(cutInstances.has(plant));
      assert.equal(drops.mock.callCount(), 0);

      tick();
      assert.ok(game.wildRoute.dashing);
      assert.ok(!cutInstances.has(plant));
      assert.equal(groundCodes[plant], 0);
      assert.equal(landTypes[plant], type);
      assert.equal(drops.mock.callCount(), 1);
      const [kind, px, pz] = drops.mock.calls[0].arguments;
      assert.deepEqual([kind, px * 16, pz * 16], [type, target, y]);
      tick();
      assert.equal(drops.mock.callCount(), 1);
      if (type === 353) assert.ok(cutInstances.has(plant - 1));
    });
  }
});
