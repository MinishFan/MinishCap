const {before, test} = require('node:test');
const assert = require('node:assert/strict');
const boot = require('./game-client.cjs');

let run, game;
before(async () => {
  run = await boot();
  run('muted = true; setGameOptions(true, 1)');
  game = run('({startChapter, tick, onkeydown, onkeyup, skyActors, enemyLife, saveGame, saveFiles, restore})');
});

function enter(room, x, y, tiny = false) {
  game.startChapter({room, x, y, tiny, stage: 143, dungeon: {
    elderReported: true, earth: true, fire: true, jar: true,
    road: {west: true, progress: 143}, town: {flippers: true, boomerang: true},
    wild: {boots: true}, palace: {cape: true}, fort: {mitts: true, ocarina: true},
    temple: {water: true, lantern: true, boss: true}, sky: {source: true, gustaf: true}
  }});
  assert.equal(run('room'), room);
  assert.ok(run('valid(hero.position.x, hero.position.z)'));
}

function step(n) {
  for (let i = 0; i < n; i++) game.tick(1 / 60);
}

function press(key) {
  game.onkeydown({key, preventDefault() {}});
  step(1);
  game.onkeyup({key});
}

function reload() {
  game.saveGame();
  game.restore(game.saveFiles.decode(game.saveFiles.encode()).checkpoint);
}

test('Deepwood Shrine connects every playable room and leaves USA slot 0x13 isolated', () => {
  const {shrineRooms, rooms, isShrineRoom} = run('({shrineRooms, rooms, isShrineRoom})');
  assert.equal(shrineRooms.d19.index, 0x13);
  const drop = shrineRooms.d32.hole;
  assert.deepEqual([drop.to, drop.tx, drop.ty, drop.layer], ['d20', 232, 200, 2]);

  // Start with all records, including the barrel and d19. Both lack a floor entry.
  const ids = Object.keys(shrineRooms);
  const forward = new Map(ids.map(id => [id, new Set()]));
  const reverse = new Map(ids.map(id => [id, new Set()]));
  for (const [id, r] of Object.entries(shrineRooms)) {
    const portals = r.entities.filter(e => e.to);
    const links = [...r.edges, ...r.exits, ...portals, ...(r.barrelExits ?? [])];
    if (r.hole) links.push(r.hole);
    if (id === 'd19') assert.equal(links.length, 0);
    for (const {to} of links) {
      if (to === 'shrineEntry') continue; // Outside the dungeon.
      assert.ok(reverse.has(to), `Unknown destination from ${id} to ${to}`);
      forward.get(id).add(to);
      reverse.get(to).add(id);
    }
  }
  function traverse(graph) {
    const reached = new Set(['shrine']);
    for (const id of reached) {
      for (const to of graph.get(id)) reached.add(to);
    }
    return reached;
  }
  const reached = traverse(forward);
  assert.equal(reached.size, 20);
  assert.deepEqual(ids.filter(id => !reached.has(id)), ['d19']);
  assert.deepEqual(traverse(reverse), reached, 'every reachable room has a route back');
  for (const id of ids) {
    assert.equal(Object.hasOwn(rooms, id), reached.has(id), id);
    assert.equal(isShrineRoom(id), reached.has(id), id);
  }
});

test('Café rafters keep the bucket off the walking lane and the host in reach', () => {
  enter('h46_0', 216, 81, true);
  assert.equal(run('nearest(); near?.userData.rom'), 0xd9440);
  assert.ok(run('valid(44/16, 248/16)'));
  // Check the final instanced mesh, including its scale and world transform.
  const {active, T} = run('({active, T})');
  active.updateMatrixWorld(true);
  const bucket = active.children.find(o => o.isInstancedMesh && o.name.includes('MI_bucket_01'));
  assert.equal(bucket?.count, 1);
  const matrix = new T.Matrix4();
  bucket.getMatrixAt(0, matrix);
  const bounds = new T.Box3().setFromBufferAttribute(bucket.geometry.attributes.position)
    .applyMatrix4(matrix.premultiply(bucket.matrixWorld));
  assert.ok(bounds.min.x >= 1 && bounds.max.x <= 2 && bounds.min.z >= 13 && bounds.max.z <= 14,
    'the bucket must fit on the blocked brace west of the apples');
  assert.ok(bounds.min.y > 0 && bounds.max.y < 1, 'keep the bucket below head height');
});

test('Royal Valley uses a shoreline fade and animated foam texture', () => {
  enter('h9_0', 136, 488);
  const {land, T, waterfalls} = run('({land, T, waterfalls})');
  const surf = land.children.find(o => o.name === 'Terrain surf');
  assert.ok(surf);
  const {shore, position} = surf.geometry.attributes;
  assert.equal(shore.count, position.count);
  assert.ok(shore.array.every(n => n >= 0 && n <= 1));
  assert.ok(shore.array.includes(0) && shore.array.includes(1));
  const shader = {...T.ShaderLib.basic, uniforms: {}};
  surf.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.shoreClock, waterfalls.clock);
  assert.ok(shader.uniforms.froth.value?.isTexture);
  assert.equal(shader.uniforms.froth.value, waterfalls.foamMap());
  assert.match(shader.fragmentShader, /texture2D\(froth,/);
});

test('Veil Falls keeps the Wisp and item timers in sync across reloads', () => {
  enter('h51_4', 72, 72);
  const wisp = () => game.skyActors.foes.find(a => a.id === 52);
  step(1);
  assert.equal(run('dungeon.sky.veil.curse'), 600);
  press('u');
  assert.ok(!run('fortEnemies.throwing'));
  step(239);
  reload();
  assert.ok(!wisp().actor.visible && !wisp().shade.visible);
  step(359);
  assert.equal(run('dungeon.sky.veil.curse'), 1);
  step(1);
  assert.ok(!run('darkEnemies.cursed()'));
  reload();
  step(23);
  assert.ok(!wisp().actor.visible);
  step(1);
  assert.ok(wisp().actor.visible && wisp().shade.visible);
  reload();
  step(12);
  assert.ok(!run('darkEnemies.cursed()'));
  step(1);
  assert.equal(run('dungeon.sky.veil.curse'), 600);
});

test('A Wisp curse prevents new item actions while leaving walking available', () => {
  enter('h51_4', 72, 72);
  step(1);
  const lit = run('dungeon.temple.lit');
  press('l');
  assert.equal(run('dungeon.temple.lit'), lit);
  press('n');
  assert.ok(!run('movingTool'));
  assert.ok(!run('fortTravel.use()'));
  press('j');
  assert.ok(!run('palaceMotion.airborne()'));
  game.onkeydown({key: 'g', preventDefault() {}});
  assert.ok(!run('keys.g'));
  game.onkeyup({key: 'g'});
  for (const key of ['Shift', 'd']) game.onkeydown({key, preventDefault() {}});
  step(32);
  assert.ok(run('hero.position.x * 16') > 72);
  assert.ok(!run('wildRoute.charging || wildRoute.dashing'));
  for (const key of ['Shift', 'd']) game.onkeyup({key});
  step(run('dungeon.sky.veil.curse'));
  assert.ok(!run('darkEnemies.cursed()'));
  press('l');
  assert.notEqual(run('dungeon.temple.lit'), lit);
});

test('An aimed Boomerang defeats the Red Wisp before it can curse Link', () => {
  enter('h51_4', 72, 40);
  const wisp = game.skyActors.foes.find(a => a.id === 52);
  // Start directly north and throw before the Wisp can move out of this lane.
  press('s');
  press('u');
  assert.ok(run('fortEnemies.throwing'));
  step(22);
  assert.equal(wisp.hp, 0);
  assert.ok(game.enemyLife.defeated(wisp.e));
  assert.ok(!run('darkEnemies.cursed()'));
  step(80);
  reload();
  assert.ok(!game.skyActors.foes.some(a => a.id === 52));
});
