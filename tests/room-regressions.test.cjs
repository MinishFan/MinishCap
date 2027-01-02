const {before, test} = require('node:test');
const assert = require('node:assert/strict');
const boot = require('./game-client.cjs');

let run, game;
before(async () => {
  run = await boot();
  run('muted = true; setGameOptions(true, 1)');
  game = run('({startChapter, tick, onkeydown, onkeyup, skyActors, enemyLife, saveGame, saveFiles, restore})');
});

test('Minish Cap OST covers the rooms, story and all 52 phonograph selections', () => {
  const {rooms, soundtrack, musicLibrary, townGamesData} = run('({rooms, soundtrack, musicLibrary, townGamesData})');
  const {clips, ids} = musicLibrary;
  const ost = index => Number(clips[index].name.split('_')[1]);
  const selections = townGamesData.tracks.slice(1).map(([id]) => ost(ids[id]));
  assert.equal(new Set(selections).size, 52);
  for (const [id, entry] of Object.entries(rooms)) {
    assert.ok(clips[entry[4]], id);
    assert.ok(clips[soundtrack.track(id)], id);
  }
  for (const clip of clips) {
    assert.match(clip.name, /^TMC_\d\d_/);
    if (clip.start !== null) assert.ok(clip.start >= 0 && clip.start < clip.end, clip.name);
  }
  assert.equal(ost(ids[15]), 3);
  assert.equal(clips[ids[15]].start, null);
  assert.equal(ost(soundtrack.ocarina), 43);
  assert.equal(ost(soundtrack.element), 22);
  assert.equal(ost(soundtrack.received), 23);
  assert.equal(ost(ids[9]), 58);
  assert.equal(clips[ids[9]].start, null);
  const initial = run('stage');
  try {
    for (const [stage, expected] of [
      [0, {field: 4, smith: 4, bed: 4, hall: 4}],
      [5, {field: 5, town: 6, north: 44, court: 44}],
      [18, {council: 11, castleGarden: 11}],
      [94, {castleGarden: 10, field: 12, woods: 13, village: 17, shrine: 19, fieldSpring: 24,
        returnTown: 25, greatFairy: 31, flames: 33, wilds: 38, syrup: 40, fortress: 42, h136_0: 52}]
    ]) {
      run('stage = ' + stage);
      for (const [id, track] of Object.entries(expected)) assert.equal(ost(soundtrack.track(id)), track, id);
    }
  } finally {
    run('stage = ' + initial);
  }
});

test('The Wish keeps Link clear of the cap and stages the handoff before the Minish Door closes', async () => {
  const play = await boot();
  play(`muted = true;
    startChapter({room:'h137_1', stage:186, x:168, y:136, dungeon:{
      elderReported:true, road:{west:true, progress:186, whiteSword:true}, town:{flippers:true},
      sanctuary:{four:true}, palace:{cape:true,wind:true}, sky:{source:true,layer:1,palace:true},
      dark:{boss:true,ending:{page:6}}
    }})`);
  const {tick} = play('({tick})');
  const at = id => {
    for (let i = 0; i < 2500 && !play('dialog'); i++) tick(1 / 60);
    assert.equal(play('dialog?.id'), '22:' + id);
    assert.ok(play('darkEnding.filming'));
  };
  const advance = () => {
    const id = play('dialog.id');
    for (let n = 0; n < 20 && play('dialog?.id') === id; n++) {
      play('ack = true');
      tick(1 / 60);
    }
  };
  const next = id => { advance(); at(id) };
  const xy = name => Array.from(play(`[${name}.position.x * 16, ${name}.position.z * 16]`));
  at(89);
  assert.deepEqual(xy('hero'), [168, 136]);
  assert.deepEqual(xy('zelda'), [104, 136]);
  const hat = play('active.getObjectByName("WishingCap")');
  assert.ok(hat.visible);
  assert.deepEqual([hat.position.x * 16, hat.position.z * 16], [136, 168]);
  next(90);
  assert.ok(play('!companion.visible && original.crown.visible && hero.rotation.y === pi && zelda.rotation.y === pi'));
  next(91);
  next(92);
  assert.deepEqual([hat.position.x * 16, hat.position.z * 16], [104, 136]);
  assert.ok(hat.position.y > play('zelda.position.y') + 1);
  next(93);
  advance();
  for (let i = 0; i < 120; i++) tick(1 / 60);
  assert.equal(play('zelda.animation.prayer'), 1);
  at(100);
  assert.equal(hat.visible, false);
  assert.deepEqual(xy('hero'), [168, 136]);
  next(94);
  next(95);
  next(96);
  assert.deepEqual(xy('hero'), [136, 128]);
  next(97);
  const gift = play('active.getObjectByName("Little green cap")');
  assert.equal(gift.position.x, 136 / 16);
  assert.equal(gift.position.z, 129 / 16);
  advance();
  for (let i = 0; i < 220; i++) tick(1 / 60);
  assert.ok(play('hero.rotation.y === 0 && hero.animation.name === "item_get_lp"'));
  at(98);
  assert.equal(gift.parent, null);
  assert.ok(play('!cap && sanctuary.state().gate && hero.rotation.y === pi'));
  next(99);
  next(101);
  assert.deepEqual(xy('hero'), [136, 112]);
  assert.deepEqual(xy('active.getObjectByName("MinishEzlo")'), [136, 78]);
  advance();
  for (let i = 0; i < 300; i++) tick(1 / 60);
  assert.ok(play('stage === 187 && !sanctuary.state().gate'));
});

test('Nine illustrated credits play without text and the music stops on completion or skip', async () => {
  const play = await boot();
  play(`window.Audio = class {
    play() { this.paused = false; return Promise.resolve() }
    pause() { this.paused = true }
  };
  document.body.prepend = element => { window.card = element };
  stage = 187;
  dungeon.dark = {ending: {roll: true}};
  unlocked = true;`);
  for (const skip of [false, true]) {
    play('sequence = action = dialog = null; begin(darkEnding.credits())');
    const credits = play('music');
    assert.equal(credits.track, play('soundtrack.records[9]'));
    assert.equal(credits.loop, true);
    if (skip) play('inputSerial++');
    let seconds = 0;
    const pictures = [];
    while (play('action') && seconds < 600) {
      assert.equal(credits.paused, false);
      const {dataset, innerHTML} = play('card');
      if (pictures.at(-1) !== dataset.picture) pictures.push(dataset.picture);
      assert.equal(innerHTML.replace(/<[^>]+>/g, '').trim(), '');
      assert.ok(innerHTML.includes('src="credits/' + dataset.picture + '.svg"'));
      seconds += play('action.duration');
      play('pump(action.duration)');
    }
    assert.deepEqual(pictures, skip ? ['0'] : [...'012345678']);
    assert.equal(Math.round(seconds * 60), skip ? 180 : 12460);
    assert.equal(play('dialog.id'), 'choice');
    assert.equal(play('zone'), null);
    assert.equal(credits.paused, true);
  }
  play('soundtrack.cue(soundtrack.records[9], {done: () => soundtrack.cue(null)})');
  assert.equal(play('music.loop'), false);
  play('music.onended()');
  assert.equal(play('zone'), null);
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

function press(key, shiftKey = false) {
  game.onkeydown({key, shiftKey, preventDefault() {}});
  step(1);
  game.onkeyup({key});
}

function reload() {
  game.saveGame();
  game.restore(game.saveFiles.decode(game.saveFiles.encode()).checkpoint);
}

test('HUD choices survive room updates and keep the Easy arrow independent of the quest', () => {
  enter('bed', 72, 88);
  const {hudElements, applyHudSettings, setGameOptions, $} = run('({hudElements, applyHudSettings, setGameOptions, $})');
  const original = {...hudElements};
  const parts = {hearts: 'hearts', rupees: 'wallet', location: 'location', quest: 'quest', arrow: 'guideArrow'};
  try {
    for (const part of Object.keys(parts)) {
      hudElements[part] = false;
      applyHudSettings();
      step(2);
      for (const [option, id] of Object.entries(parts)) {
        assert.equal($(id).hidden, option === part, id + ' with ' + part + ' off');
      }
      assert.equal($('invObjective').hidden, false);
      hudElements[part] = true;
    }
    setGameOptions(false, 1);
    step(1);
    assert.ok($('quest').hidden && $('guideArrow').hidden);
    setGameOptions(true, 1);
    step(1);
    assert.ok(!$('quest').hidden && !$('guideArrow').hidden);
  } finally {
    Object.assign(hudElements, original);
    applyHudSettings();
    setGameOptions(true, 1);
  }
});

test('A regular bomb picked up with Interact explodes in Link’s hands on tick 230', () => {
  game.startChapter({room: 'field', x: 510, y: 152, stage: 49, dungeon: {
    jar: true, earth: true, elderReported: true, road: {west: true, progress: 49, bag: true, bombs: 1}
  }});
  const {hero, roadItems, $, road} = run('({hero, roadItems, $, road:dungeon.road})');
  hero.rotation.y = 0;
  const health = run('hp');
  press('b', true);
  step(59);
  assert.equal(road.bombs, 0);
  assert.equal($('prompt').dataset.key, 'e');
  assert.match($('prompt').innerHTML, /Lift bomb/);
  assert.ok($('alternatePrompt').hidden);
  press('e');
  step(168);
  assert.ok(roadItems.holding);
  assert.equal(run('hp'), health);
  step(1);
  assert.ok(!roadItems.holding && !roadItems.count);
  assert.equal(run('hp'), health - 1);
  assert.equal(road.bombs, 0);
  assert.ok($('prompt').hidden, 'the expired bomb leaves no action prompt');
});

test('Setting down, lifting and throwing a regular bomb keeps the original fuse in flight', () => {
  enter('bed', 104, 92);
  const {hero, roadItems, road} = run('({hero, roadItems, road:dungeon.road})');
  Object.assign(road, {bag: true, bombs: 1});
  hero.rotation.y = Math.PI / 2;
  press('b', true);
  const bomb = roadItems.liftTarget();
  const start = bomb.position.clone();
  step(149);
  press('e');
  step(31);
  assert.ok(roadItems.holding);
  press('b', true);
  assert.ok(roadItems.liftTarget() === bomb);
  press('e');
  press('e'); // Queue the throw while lifting at tick 185.
  step(44);
  assert.ok(!roadItems.holding && roadItems.count === 1);
  assert.ok(bomb.position.x > start.x + .5 && bomb.position.y > start.y + .5);
  step(1);
  assert.equal(roadItems.count, 0);
  assert.equal(road.bombs, 0);
  assert.equal(run("effectBursts.filter(b => b.kind === 'bomb').length"), 1);
});

test('Interact lifts the nearest regular bomb when two are in reach', () => {
  enter('bed', 104, 92);
  const {hero, roadItems, road} = run('({hero, roadItems, road:dungeon.road})');
  Object.assign(road, {bag: true, bombs: 2});
  hero.rotation.y = Math.PI / 2;
  press('b', true);
  const first = roadItems.liftTarget();
  hero.rotation.y = -Math.PI / 2;
  press('b', true);
  press('a');
  const closer = roadItems.liftTarget();
  assert.ok(first && closer && first !== closer);
  assert.ok(first.position.distanceTo(hero.position) < 1.23);
  press('e');
  step(33);
  assert.ok(roadItems.holding && closer.position.y > first.position.y + 1);
  assert.equal(roadItems.count, 2);
  assert.equal(road.bombs, 0);
});

test('Interact lifts and throws the last Remote Bomb without spending or relighting it', () => {
  enter('bed', 104, 92);
  const {hero, roadItems, active, $, road} = run('({hero, roadItems, active, $, road:dungeon.road})');
  Object.assign(road, {bag: true, remoteBombs: true, bombs: 1});
  hero.rotation.y = Math.PI / 2;
  press('b');
  const bomb = active.getObjectByName('Remote bomb');
  const start = bomb.position.clone();
  assert.equal(road.bombs, 0);
  assert.match($('prompt').innerHTML, /Lift bomb/);
  assert.match($('alternatePrompt').innerHTML, /Detonate/);

  hero.rotation.y = -Math.PI / 2;
  press('e');
  assert.ok(bomb.position.distanceTo(start) < .001, 'lift starts where the bomb was set');
  step(33);
  assert.ok(roadItems.holding && bomb.position.y > start.y + 1);
  press('b', true);
  step(1);
  assert.ok(roadItems.liftTarget() === bomb);
  press('e');
  press('e'); // Queue the throw during the lift.
  step(40);
  assert.ok(!roadItems.holding && bomb.position.y > start.y);
  step(260);
  assert.ok(bomb.position.x > start.x + 2 && Math.abs(bomb.position.y - start.y) < .01);
  assert.equal(roadItems.count, 1);
  press('e');
  assert.ok(!roadItems.holding, 'out of reach');
  game.onkeydown({key: 'd', preventDefault() {}});
  for (let i = 0; i < 90 && !roadItems.liftTarget(); i++) step(1);
  game.onkeyup({key: 'd'});
  assert.ok(roadItems.liftTarget() === bomb, 'landed bomb is reusable');
  press('e');
  step(32);
  assert.ok(roadItems.holding);
  press('e');
  step(65);
  press('b');
  assert.equal(roadItems.count, 0);
  assert.equal(road.bombs, 0);
  assert.equal(run("effectBursts.filter(b => b.kind === 'bomb').length"), 1);
});

for (const type of ['Regular', 'Remote']) test(`${type} bomb pickup respects the floor and blocked half tiles`, () => {
  const remoteBombs = type === 'Remote';
  enter('bed', 99, 92);
  const {hero, roadItems, homeMasks, W, road} = run('({hero, roadItems, homeMasks, W, road:dungeon.road})');
  Object.assign(road, {bag: true, remoteBombs, bombs: 1});
  hero.rotation.y = Math.PI / 2;
  press('b', true);
  const bomb = roadItems.liftTarget();
  assert.ok(bomb);
  bomb.position.y += 1;
  press('e');
  assert.ok(!roadItems.holding);
  bomb.position.y -= 1;
  const tile = 5 * W + 6, mask = homeMasks[tile];
  try {
    homeMasks[tile] |= 1; // Block only the half tile between Link and the bomb.
    press('e');
    assert.ok(!roadItems.holding);
    assert.ok(!roadItems.liftTarget());
    if (!remoteBombs) {
      press('b');
      assert.ok(!roadItems.holding, 'the Bomb shortcut respects the same barrier');
    }
  } finally {
    homeMasks[tile] = mask;
  }
  assert.ok(roadItems.liftTarget() === bomb);
  press('b');
  if (remoteBombs) assert.equal(roadItems.count, 0, 'the Bomb button still detonates at close range');
  else assert.ok(roadItems.holding, 'the Bomb button still lifts a regular bomb');
});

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

test('The three Oracles keep Malon’s rig, inn positions and distinct Carlov figurines', () => {
  enter('h33_8', 136, 120);
  step(1);
  const {people, journeyLocks, townRoomsData, figurineModels, animationData, T} = run(
    '({people, journeyLocks, townRoomsData, figurineModels, animationData, T})');
  let right = -Infinity;
  for (const [name, id, x, number] of [
    ['Din', 23, 112, 35], ['Nayru', 24, 136, 33], ['Farore', 25, 160, 34]
  ]) {
    const actor = people.find(p => p.visible && p.userData.name === name);
    assert.ok(actor, name);
    assert.equal(actor.animation.key, 'Oracle' + name);
    assert.deepEqual([actor.position.x * 16, actor.position.z * 16], [x, 72]);
    assert.ok(actor.userData.talk && journeyLocks.includes(actor));
    assert.equal(actor.userData.fuser, townRoomsData.rent.fusers[id].id);
    assert.equal(actor.animation.clips, animationData.NpcMarin.animations);
    assert.equal(actor.animation.faces.length, 2);
    // The headless client skips rendering. Refresh the skinned mesh's
    // inverse bind before measuring it alongside the unskinned props.
    actor.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(actor, true);
    assert.ok(bounds.min.y >= actor.position.y - .025, name + ' stays above the floor');
    assert.ok(bounds.min.x > right, name + ' clears her neighbor');
    right = bounds.max.x;

    const figure = figurineModels.create(number).children[0];
    assert.equal(figure.animation.key, actor.animation.key);
    assert.notEqual(figure.animation.skeleton, actor.animation.skeleton);
    const outfit = actor.getObjectByName('costume');
    assert.ok(outfit.isSkinnedMesh && outfit.geometry.attributes.color);
    assert.equal(figure.getObjectByName('costume').geometry, outfit.geometry);
  }
});

test('Din turns in place, Nayru plucks strings and Farore turns a page between conversations', () => {
  enter('h33_8', 136, 88);
  step(1);
  const {people, advanceActor} = run('({people, advanceActor})');
  const actors = ['Din', 'Nayru', 'Farore'].map(name => people.find(o => o.userData.name === name));
  const anchors = actors.map(o => o.position.clone());
  const [din, nayru, farore] = actors.map(o => o.animation.townPose);
  const strings = nayru.oracle.prop.getObjectByName('strings');
  const page = farore.oracle.prop.getObjectByName('page');
  assert.equal(din.oracle.prop, null);
  const wrist = nayru.joints.hand_R.quaternion.clone();
  const start = din.joints.n_hara.quaternion.clone();
  const plucked = new Set();
  let turned = false, reading = false, resumed = false;
  for (let frame = 0; frame < 360; frame++) {
    for (const o of actors) advanceActor(o, 1 / 60, null);
    if (din.joints.n_hara.quaternion.angleTo(start) > 2.9) turned = true;
    strings.morphTargetInfluences.forEach((value, i) => {
      if (Math.abs(value) > .001) plucked.add(i);
    });
    if (page.visible) reading = true;
    else if (reading) resumed = true;
  }
  assert.ok(turned, 'Din completes the turning step');
  assert.ok(plucked.size >= 3 && wrist.angleTo(nayru.joints.hand_R.quaternion) > .01);
  assert.ok(resumed, 'the leaf crosses the book and settles');
  actors.forEach((o, i) => assert.ok(o.position.equals(anchors[i])));

  press('e');
  assert.equal(run('dialog?.id'), '69:19');
  step(15);
  assert.equal(nayru.oracle.prop.visible, false);
  assert.equal(actors[1].animation.name, 'talk');
  assert.ok(farore.oracle.prop.visible && din.oracle.amount === 1);
  for (let i = 0; i < 10 && run('!!dialog'); i++) press('e');
  step(28);
  assert.ok(nayru.oracle.prop.visible && nayru.oracle.amount === 1);
  assert.equal(actors[1].animation.name, 'wait');
  actors.forEach((o, i) => assert.ok(o.position.equals(anchors[i])));
});

test('Farore puts the book away for a Kinstone choice and resumes after cancellation', () => {
  enter('h33_8', 160, 88);
  run('dungeon.road.kinstone = true; dungeon.road.cavePieces = [112]');
  step(1);
  const {p, f} = run('townRent.nearby()');
  assert.equal(p.userData.name, 'Farore');
  assert.equal(f.offer, 27);
  const book = p.animation.townPose.oracle.prop;
  assert.ok(book.visible);
  press('arrowleft');
  for (let i = 0; i < 10 && run('dialog?.id') !== 'choice'; i++) press('e');
  assert.equal(run('dialog?.id'), 'choice');
  step(30);
  assert.equal(book.visible, false);
  run('dialog.select(1)');
  for (let i = 0; i < 10 && run('!!dialog'); i++) press('e');
  step(28);
  assert.equal(run('townRent.nearby()?.p'), p);
  assert.equal(run('townFusion.count(112)'), 1);
  assert.ok(book.visible && p.animation.townPose.oracle.amount === 1);
});

test('Tingle and his siblings animate at their USA positions and share one trophy', t => {
  const {sceneFor, populateJourney, townFusion, valid, T} = run('({sceneFor, populateJourney, townFusion, valid, T})');
  // The headless client omits Inventory, which draws the fusion reveal map.
  run('globalThis.mapGraphic = () => ""');
  t.after(() => run('delete globalThis.mapGraphic'));
  function interact(key = 'e', onChoice) {
    press(key);
    const pages = new Set();
    for (let i = 0; i < 1500 && run('!!sequence'); i++) {
      const id = run('dialog?.id');
      if (id) {
        pages.add(id);
        if (id === 'choice' && onChoice) onChoice(run('dialog'));
        run('ack = true');
      }
      step(1);
    }
    assert.ok(!run('sequence'), 'interaction timed out');
    return [...pages];
  }

  game.startChapter({room: 'ranch', x: 184, y: 285, stage: 114, dungeon: {
    elderReported: true, jar: true, earth: true, fire: true,
    road: {progress: 114, kinstone: true, fused: true}, wild: {takeover: true, reunion: true, boots: true},
    town: {globalProgress: 7, flippers: true, eastHouse: true, carpenterFused: true},
    sky: {source: true, cloud: {flags: {pair1: true, pair2: true, pair3: true, pair4: true, pair5: true}}}
  }});
  assert.ok(!run('people.some(p => p.userData.fuser === 60)'), 'Ankle waits for the Tingle greeting');
  for (const [room, name, x, y, rom, partner, offer, greeting] of [
    ['field', 'Tingle', 952, 280, 0xf7088, 59, 89, '63:1'],
    ['ranch', 'Ankle', 184, 264, 0xf78c0, 60, 64, '63:5'],
    ['trilby', 'Knuckle', 184, 120, 0xf806c, 61, 77, '63:8'],
    ['lake', 'David Jr.', 328, 264, 0xf3c44, 62, 90, '63:10']
  ]) {
    sceneFor(room, x, y + 18);
    populateJourney();
    step(1);
    const actor = run('nearest(); near');
    assert.equal(actor?.userData.name, name);
    assert.equal(actor.userData.rom, rom);
    const pose = () => actor.animation.bones.flatMap(bone => [...bone.quaternion]);
    const start = pose();
    assert.equal(actor.rotation.y, 0, name);
    run('hero.position.x += 12 / 16');
    step(16);
    assert.equal(actor.rotation.y, Math.PI / 4, name);
    run('hero.position.x -= 12 / 16');
    assert.notDeepEqual(pose(), start, name);
    assert.deepEqual([actor.position.x * 16, actor.position.z * 16], [x, y]);
    assert.ok(!valid(x / 16, y / 16) && valid(x / 16, (y + 18) / 16), name);
    // The highest scenery under the NPC must meet its feet without burying them.
    const active = run('active'), scenery = [];
    active.updateMatrixWorld(true);
    active.traverseVisible(o => { if (o.isMesh && !o.isSkinnedMesh) scenery.push(o); });
    const ray = new T.Raycaster(actor.position.clone().add(new T.Vector3(0, 1.1, 0)), new T.Vector3(0, -1, 0));
    assert.ok(Math.abs(ray.intersectObjects(scenery, false)[0]?.distance - 1.1) < .006, name);
    assert.ok(townFusion.target === actor, name);
    assert.equal(actor.userData.fuser, partner);
    assert.equal(townFusion.offer(actor), offer);
    // The USA interaction applies to normal-size Link only.
    run('tiny = true; nearest()');
    assert.ok(run('near') !== actor, name);
    assert.equal(townFusion.offer(actor), undefined);
    run('tiny = false');
    assert.deepEqual(interact(), [greeting]);

    // Let the Kinstone dance play, then cancel while the pose is active.
    const piece = run('townFusionData.events[' + offer + '].piece');
    assert.ok(townFusion.give(piece));
    const count = townFusion.count(piece), anchor = actor.position.clone();
    const pages = interact('arrowleft', choice => {
      const hips = actor.animation.bones[1], rest = hips.position.y;
      step(14);
      const first = pose();
      step(28);
      assert.notDeepEqual(pose(), first, name);
      if (name === 'Tingle') step(177);
      assert.equal(hips.position.y - rest > .5, name === 'Tingle', name);
      assert.ok(actor.position.equals(anchor), name);
      choice.select(1);
    });
    assert.ok(pages.includes('choice') && !pages.includes('fusionMap'), name);
    assert.equal(townFusion.count(piece), count, name);
    assert.equal(townFusion.offer(actor), offer, name);
  }

  // Leave David Jr.'s tree for last, then fuse using the normal controls.
  const {done} = run('dungeon.town.fusions');
  for (let i = 1; i <= 100; i++) done[i] = i !== 90;
  assert.equal(townFusion.total(), 99);
  assert.deepEqual(interact(), ['63:45']);
  assert.ok(!run('dungeon.road.tingleTrophy'));
  assert.ok(interact('arrowleft').includes('fusionMap'));
  assert.equal(townFusion.total(), 100);
  assert.deepEqual(interact(), ['63:11']);
  assert.deepEqual(interact(), ['63:46', '5:149']);
  reload();
  assert.ok(run('dungeon.road.tingleTrophy'));
  assert.deepEqual(interact(), ['63:11']);
  assert.deepEqual(interact(), ['63:46']);
});

test('The festival bell stairs open down the centre after the raffle', () => {
  const approach = stage => {
    const goal = stage === 12
      ? {label: 'Leave town to the north', auto: true, x: 12.5, z: 14 / 16, r: 1.55}
      : {label: 'Talk to Zelda', auto: false};
    game.startChapter({room: 'town', stage, x: 200, y: 432, hp: 3, goal, dungeon: {},
      escort: stage === 12 ? {x: 200, y: 455, heading: Math.PI} : undefined});
    game.onkeydown({key: 'w', preventDefault() {}});
    step(100);
    game.onkeyup({key: 'w'});
    return run('hero.position.z');
  };
  assert.ok(Math.abs(approach(11) - 26.2) < .001);
  assert.ok(approach(12) < 19);
  const valid = run('valid');
  for (const layer of [1, 2]) for (const z of [21.5, 22.5, 23.5]) {
    for (const x of [11.75, 12.5, 13.25]) assert.ok(valid(x, z, layer));
    for (const x of [11.25, 13.75]) assert.ok(!valid(x, z, layer));
  }
});

test('The return-town bell swings from a fixed mount and drops one Piece of Heart', () => {
  enter('returnTown', 504, 320);
  const pivot = run("active.getObjectByName('DarkBell').parent");
  const anchor = pivot.position.clone();
  const pieces = run('dungeon.pieces');
  assert.equal(anchor.x, 31.5);
  assert.equal(anchor.z, 20);
  game.onkeydown({key: 'j', preventDefault() {}});
  let swung = false;
  for (let i = 0; i < 32; i++) {
    step(1);
    assert.ok(pivot.position.equals(anchor));
    if (Math.abs(pivot.rotation.z) > .1) swung = true;
  }
  game.onkeyup({key: 'j'});
  assert.ok(swung);
  assert.ok(!run('dungeon.town.bellHeart'));
  step(130);
  assert.equal(pivot.rotation.z, 0);
  assert.ok(run('dungeon.town.bellHeart'));
  assert.equal(run('dungeon.pieces'), pieces + 1);
});

test('Carlov presents a round medal after the last draw and the award survives reload', () => {
  enter('h35_7', 184, 84);
  const {dungeon, hero, townGames, T} = run('({dungeon, hero, townGames, T})');
  dungeon.shells = 126;
  Object.assign(dungeon.town, {
    staffRoll: true, figurines: Array.from({length: 135}, (_, i) => i + 1),
    draw: 100, drawUnpaid: true
  });
  assert.deepEqual([...townGames.pool().fresh], [136]);
  run('nearest(); interact()');
  const pages = [];
  for (let i = 0; i < 900 && run('sequence'); i++) {
    const id = run('dialog?.id');
    if (id && id !== pages.at(-1)) pages.push(id);
    if (id === '5:150') break;
    if (id) run('ack = true');
    step(1);
  }
  assert.deepEqual(pages, ['9:136', '67:41', '5:150']);
  const gift = hero.children.find(o => o.userData.award);
  assert.ok(gift?.visible);
  assert.equal(gift.name, 'CarlovMedal');
  const icon = townGames.medal(new T.Group());
  assert.equal(icon.children[0].geometry, gift.children[0].geometry);
  const size = new T.Box3().setFromObject(icon).getSize(new T.Vector3());
  assert.ok(Math.abs(size.x - size.y) < .05 * size.y && size.z < .35 * size.y);
  run('ack = true');
  step(40);
  assert.ok(!gift.parent);
  reload();
  assert.ok(run('dungeon.town.carlovMedal && dungeon.allFigurines'));
  assert.equal(run('dungeon.shells'), 26);
});

test('Carlov’s No. 064 displays four siblings as a single collectible', () => {
  enter('field', 952, 298);
  const {townGames, figurineModels, town, live, V} = run(
    'nearest(); ({townGames, figurineModels, town: dungeon.town, live: near, V})');
  assert.equal(live.userData.name, 'Tingle');
  const outfit = actor => ['suit', 'shorts'].map(part => actor.getObjectByName(part).material.color.getHex());
  const pose = actor => actor.animation.bones.flatMap(b => [...b.position, ...b.quaternion]);
  const original = pose(live), fieldColors = outfit(live);

  // Leave No. 064 as the only possible new draw at this story tier.
  town.lv5Clear = true;
  town.figurines = [...townGames.pool().all].filter(id => id !== 64);
  const count = town.figurines.length;
  town.draw = 100;
  const award = townGames.figurine().next().value;
  assert.equal(award.id, '9:64');
  assert.equal(award.speaker, 'Tingle Siblings?');
  assert.equal(town.figurines.length, count + 1);
  assert.equal(town.figurines.at(-1), 64);
  assert.ok(figurineModels.has(64));

  const group = figurineModels.create(64);
  const four = Array.from(group.children)
    .filter(o => o.animation?.key === 'TingleSibling')
    .sort((a, b) => a.position.x - b.position.x);
  assert.equal(four.length, 4);
  // The USA figurine uses different swatches from the outdoor costumes.
  const colors = [
    [0x10ff08, 0xde2929], [0xde5aee, 0xbd00c5], [0x41b4ff, 0x1020de], [0xe6e6e6, 0x9c7b08]
  ];
  const channel = (rgb, shift) => (rgb >> shift) & 255;
  for (const [i, actor] of four.entries()) {
    const paint = outfit(actor);
    for (const part of [0, 1]) {
      assert.ok([16, 8, 0].every(s => Math.abs(channel(paint[part], s) - channel(colors[i][part], s)) <= 8),
        'preserve the five-bit suit and shorts colors in slot ' + i);
    }
    const joint = name => actor.getObjectByName(name).getWorldPosition(new V());
    const left = joint('hand_L'), right = joint('hand_R');
    assert.ok(Math.min(left.y, right.y) > joint('spine_b').y && left.distanceTo(right) < .2 * actor.scale.x,
      'hands clasped above the chest');
    assert.ok(joint('leg_R_c').y > joint('leg_L_c').y, 'right heel raised');
    const facing = actor.headSocket.getWorldDirection(new V());
    assert.ok(facing.y > 0 && (i === 3 ? facing.z > .75 : facing.x < -.4),
      'the first three look up to the left and David Jr. turns toward the viewer');
  }
  assert.equal(new Set([...four, live].map(o => o.animation.skeleton)).size, 5);
  assert.deepEqual(pose(live), original);
  assert.deepEqual(outfit(live), fieldColors);
  assert.equal(townGames.pool().owned.size, count + 1);
});

test('One Kinstone Bag counts unspent halves separately from Wind Ruins progress', () => {
  const {townFusion, placeAt, hero} = run('({townFusion, placeAt, hero})');
  game.startChapter({room: 'wilds', x: 112, y: 890, stage: 88, dungeon: {
    earth: true, fire: true, elderReported: true, jar: true,
    road: {progress: 88, kinstone: true, fused: true, cavePieces: [110, 110]},
    flame: {cane: true, kinstones: [114]},
    wild: {reunion: true, takeover: true, boots: true, crossed: true},
    wind: {bow: true, arrows: 30, pieces: {106: true, 107: true, 108: true}}
  }});
  function check(matched) {
    const {held, golden} = townFusion.bag();
    assert.deepEqual([held, golden], [6 - matched, 3 - matched]);
    assert.equal(townFusion.total(), 1 + matched);
    assert.equal(!!run('dungeon.wind.opened'), matched === 3);
    assert.equal(townFusion.count(110), 2);
    assert.equal(townFusion.count(114), 1);
  }
  // Cancel once, then match the middle, right and left statues in that order.
  check(0);
  for (const [x, cancel, matched] of [[112, true, 0], [112, false, 1], [160, false, 2], [64, false, 3]]) {
    placeAt(hero, x, 890);
    assert.equal(run('nearest(); near?.userData.name'), 'Fuse Kinstones');
    press('e');
    assert.equal(run('dialog?.id'), 'choice');
    run('dialog').select(Number(cancel));
    run('ack = true');
    for (let i = 0; i < 900 && run('!!sequence'); i++) step(1);
    assert.ok(!run('sequence'));
    check(matched);
  }
  reload();
  check(3);
  assert.ok(run('windROM.changes.wilds.rock.every(({x,y}) => valid(x+.5,y+.5))'));
});

test('The Kinstone Bag also includes the starter, royal and Cloud Tops pieces', () => {
  enter('field', 952, 298);
  const {road, sky} = run('dungeon'), fusion = run('townFusion');
  assert.equal(fusion.bag(), undefined);
  road.kinstone = true;
  assert.equal(fusion.bag().held, 1);
  road.fused = true;
  assert.equal(fusion.bag().held, 0);
  sky.gustaf = true;
  sky.source = false;
  assert.equal(fusion.bag().golden, 1);
  sky.source = true;
  assert.equal(fusion.bag().held, 0);
  sky.cloud = {pieces: [102, 103], flags: {pair1: true}};
  assert.equal(fusion.bag().golden, 2);
  assert.equal(fusion.bag().held, 2);
});
