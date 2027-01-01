const {before, test} = require('node:test');
const assert = require('node:assert/strict');
const boot = require('./game-client.cjs');

let run, game, boss, m;
before(async () => {
  run = await boot();
  run('muted = true; setGameOptions(true, 5); Math.random = () => .425');
  game = run('({startChapter, tick, darkCastle, vaatiBoss, saveGame, saveFiles, restore, onkeydown, onkeyup})');
  boss = game.vaatiBoss;
});

function enter(room = 'h136_6', x = 168, y = 184) {
  const stage = room === 'h136_6' ? 181 : 182;
  game.startChapter({room, x, y, stage, dungeon: {
    dark: {flags: {119: true, 120: true}}, sky: {palace: true, layer: stage === 181 ? 1 : 2},
    elderReported: true, jar: true, earth: true, fire: true, town: {flippers: true}, pieces: 44,
    road: {west: true, progress: stage, spin: true}, wind: {bow: true, arrows: 30},
    palace: {cape: true, wind: true}, sanctuary: {four: true}, temple: {water: true}
  }});
  m = game.darkCastle.state().vaati.body;
  m.started = true; // End of the introduction for the chosen form.
  return m;
}

function step(ticks = 1) {
  for (let i = 0; i < ticks; i++) game.tick(1 / 60);
}

function reload() {
  game.saveGame();
  game.restore(game.saveFiles.decode(game.saveFiles.encode()).checkpoint);
  m = game.darkCastle.state().vaati.body;
}

function strike(p, kind = 'spin') {
  boss.strike(p.x / 16, p.y / 16, .25, kind);
}

function breakGuardAndSpin(hits) {
  for (const p of m.guards) strike(p);
  assert.equal(m.guards.length, 0);
  for (let i = 0; i < hits; i++) {
    if (i) step(12);
    strike(m);
  }
}

test('Reborn drifts, locks an eight-shot fan and gathers the orbiting eyes before dark magic', () => {
  enter();
  step();
  assert.equal(Math.abs(m.x - 168), 160 / 256);
  assert.notEqual(m.guards[0].y, 72);
  step(79);
  assert.deepEqual([m.move, m.y], ['fire', 92]);
  const fire = new Set(), ticks = [];
  for (let i = 1; i <= 160; i++) {
    step();
    for (const p of m.shots) if (!fire.has(p)) {
      assert.equal(p.type, 'fire');
      assert.ok(Math.abs(Math.hypot(p.vx, p.vy) - 2) < 1e-6);
      assert.equal(p.life - p.flight, p.fall ? 12 : 0);
      assert.equal(p.alt + p.fall, 25 / 8);
      ticks.push(i);
      fire.add(p);
    }
  }
  assert.deepEqual(ticks, [34, 50, 66, 82, 98, 114, 130, 146]);
  assert.ok([...fire].some(p => p.fall) && [...fire].some(p => !p.fall));
  step();
  assert.equal(m.move, 'gather');
  for (let i = 0; i < 500 && m.move === 'gather'; i++) {
    assert.equal(m.guardsLocked, false);
    step();
  }
  assert.equal(m.move, 'magic');
  assert.ok(m.guardsLocked);
  step(111);
  assert.equal(m.shots.length, 0);
  step();
  assert.deepEqual([m.move, m.shots[0].type, m.shots[0].life], ['holding', 'magic', 299]);
  reload();
  step();
  assert.equal(m.shots[0].life, 298);
});

test('Reborn eye damage survives reload and partial core damage survives guard recovery', () => {
  enter();
  const arrow = p => boss.arrow(p.x / 16, p.y / 16, 0, -1);
  arrow(m.guards[0]);
  arrow(m.guards[0]);
  assert.equal(m.guards[0].damage, 2);
  reload();
  step(12);
  arrow(m.guards[0]);
  assert.equal(m.guards.length, 1);
  strike(m.guards[0], 'bomb');
  step(12);
  arrow(m.guards[0]);
  assert.equal(m.guards.length, 0);
  step(200);
  assert.equal(m.guardsLocked, false, 'no hit yet, no recovery timer');
  strike(m, 'sword');
  step(71);
  assert.deepEqual([m.damage, m.vulnerable], [4, 1]);
  step();
  assert.equal(m.move, 'recover');
  strike(m);
  step(191);
  assert.equal(m.guards.length, 0);
  step();
  assert.equal(m.move, 'renew');
  step(20 + 42);
  assert.deepEqual([m.guards.length, m.guardsLocked, m.damage], [2, false, 4]);
});

test('Reborn lasers stop with their eyes, sweep in the last round and lead into chained warps', () => {
  enter();
  breakGuardAndSpin(3);
  assert.equal(m.phase, 1);
  step(192 + 32 + 42 + 1);
  assert.equal(m.move, 'aim');
  step(66);
  assert.equal(m.shots.length, 4);
  assert.ok(m.shots.every(p => p.lane && p.lead === 33));
  strike(m.guards[0]);
  step();
  assert.equal(m.shots.length, 3);
  breakGuardAndSpin(5);
  assert.equal(m.phase, 2);
  step(192 + 32 + 42 + 1 + 66);
  assert.equal(m.move, 'laser');
  strike(m.guards[0]);
  assert.equal(m.guards.length, 4);
  assert.ok(m.guards.every(p => p.dark));
  const x = m.x;
  const hp = run('hp');
  step(33);
  assert.equal(run('hp'), hp, 'the warning cannot hurt Link');
  step();
  assert.equal(run('hp'), hp - 1);
  game.onkeydown({key: 'a', preventDefault() {}});
  step(14);
  game.onkeyup({key: 'a'});
  step(m.shots[0].life + 1);
  assert.equal(m.sweeps, 1);
  assert.equal(Math.abs(m.x - x), 160 / 256);
  assert.ok(m.shots.every(p => p.lead === 0));
  for (let i = 0; i < 520 && m.move === 'laser'; i++) step();
  assert.deepEqual([m.move, m.sweeps], ['rest', 4]);
  step(48);
  assert.equal(m.warps, 2);
  for (const [x, y] of [[168, 136], [232, 160]]) {
    step(16 + 32);
    assert.ok(m.hidden && m.guardsLocked);
    reload();
    step(16);
    assert.deepEqual([m.move, m.x, m.y], ['return', x, y]);
    step(32);
  }
  assert.equal(m.guardsLocked, false);
  assert.equal(m.warps, 0);
});

test('Shield blocks fire, charms protect only contact, and dark magic drains on tick 60', () => {
  enter();
  const hp = run('hp');
  function launch(type) {
    m.shots.push({type, x: 168, y: 178, vx: 0, vy: 0, life: 300, flight: 0, alt: 0});
    step();
    assert.equal(m.shots.length, type === 'fire' ? 0 : 1);
  }
  run('hero.rotation.y = Math.PI; keys = {g:true}');
  launch('fire');
  assert.equal(run('hp'), hp);
  run('keys = {}; dungeon.town.charmFrames = 360; dungeon.town.charm = 24');
  launch('fire');
  assert.equal(run('hp'), hp - .625);
  step(31);
  launch('magic');
  assert.ok(boss.busy());
  step(59);
  assert.equal(run('hp'), hp - .625);
  reload();
  assert.ok(boss.busy());
  step();
  assert.equal(run('hp'), hp - 1.125);
});

function transfigured() {
  return enter('h140_0', 176, 216);
}

test('Vaati Transfigured accelerates, brakes and jumps before the opening pools', () => {
  const m = transfigured();
  m.heading = 8; // East, on open ground.
  step(47);
  assert.deepEqual([m.x, m.y, m.motion], [176, 136, 'intro']);
  step(11);
  assert.equal(m.x, 187);
  step(20);
  assert.equal(m.x, 217);
  m.revealed = m.mask;
  step(12);
  assert.deepEqual([m.x, m.y, m.motion], [226, 136, 'pause'], 'revealing the eyes must not freeze movement');
  assert.ok(m.motionTicks >= 64 && m.motionTicks <= 191);
  step(m.motionTicks);
  assert.deepEqual([m.motion, m.motionTicks], ['charge', 60]);
  step(60 + 29);
  assert.equal(m.motion, 'jump');
  assert.ok(m.lift > 0);
  step(1);
  assert.deepEqual([m.lift, m.motion, m.barrage], [0, 'attack', 128]);
  step(7);
  assert.equal(m.shots.length, 0);
  step(1);
  assert.equal(m.shots[0].type, 'pool');
});

test('Vaati Transfigured pools move on the last flight tick and stain the floor on landing frame 12', () => {
  const m = transfigured();
  const pool = {type: 'pool', x: 176, y: 136, vx: 1.5, vy: 0, life: 2};
  m.shots.push(pool);
  step(2);
  assert.deepEqual([pool.x, pool.landed], [179, true]);
  step(10);
  assert.equal(m.patches.length, 0);
  step(1);
  const [tile] = m.patches;
  assert.deepEqual([tile.x, tile.y, tile.from, tile.to], [184, 136, 789, 110]);
  step(8);
  assert.equal(m.shots.length, 0);
  assert.equal(m.patches.length, 1);
});

test('Easy guidance follows the moving eye, recovers from an empty quiver and flags a covered panel', () => {
  const m = transfigured();
  Object.assign(m, {motion: 'pause', motionTicks: 150});
  m.shots.push({type: 'pool', x: 184, y: 184, vx: 0, vy: 0, life: 1});
  const target = () => [...run('guideTarget()')];
  const hint = () => run('guideBossHint()');
  run('dungeon.wind.arrows = 0');
  assert.match(hint(), /Dodge/);
  step(12);
  assert.match(hint(), /find arrows/);
  assert.deepEqual(target(), [184, 184]);
  run('dungeon.wind.arrows = 5');
  assert.deepEqual(target(), [m.x + 24, m.y + 13]);
  m.x += 16;
  assert.deepEqual(target(), [m.x + 24, m.y + 13]);
  m.revealed = m.mask;
  assert.match(hint(), /uncover the panel/);
  boss.strike(184 / 16, 184 / 16, .5, 'sword');
  assert.deepEqual(target(), [200, 168]);
  assert.match(hint(), /charge/);
});

test('Transfigured redirects from the revealed side in round two and keeps circling in round three', () => {
  const m = transfigured();
  Object.assign(m, {phase: 1, x: 176, y: 64, mask: 60, revealed: 60, motion: 'reset', motionTicks: 1});
  step();
  assert.equal(m.waypoint, 3, 'east eyes exposed, turn west');
  Object.assign(m, {phase: 2, waypoint: 0, motion: 'reset', motionTicks: 1, attackSlot: 2});
  step();
  assert.ok(m.laps >= 4 && m.laps <= 11);
  const laps = m.laps, turn = m.turn;
  const [x, y] = run('vaatiBossROM.transfigured.far')[m.waypoint];
  Object.assign(m, {x, y, motion: 'pause', motionTicks: 1});
  step();
  assert.deepEqual([m.motion, m.turn, m.laps, m.attackSlot], ['burst', turn, laps - 1, 2]);
});

test('Vaati Transfigured drops rocks before the final aimed volley and resumes it across a save', () => {
  let m = transfigured();
  Object.assign(m, {phase: 2, motion: 'charge', motionTicks: 20, volley: 3});
  step(20);
  assert.deepEqual([m.rocks, m.barrage], [true, 128]);
  let drops = 0;
  for (let t = 1; t <= 123; t++) {
    step(1);
    const fresh = m.shots.filter(p => p.type === 'rock' && p.alt === 159);
    assert.equal(fresh.length, Number(t % 8 === 0), 'rock tick ' + t);
    drops += fresh.length;
  }
  assert.deepEqual([drops, m.rocks, m.barrage], [15, false, 128]);
  for (let i = 1; i <= 3; i++) {
    step(31);
    const bolts = () => m.shots.filter(p => p.type === 'electric');
    assert.equal(bolts().length, i - 1);
    step(1);
    const p = bolts().at(-1);
    assert.deepEqual([p.x, p.y - p.vy, p.vy], [176, 104, i === 1 ? 1.125 : .5625]);
    if (i === 1) {
      m.revealed = m.mask;
      reload();
      m = run('darkCastle.state().vaati.body');
      assert.deepEqual([m.motion, m.barrage, m.volley], ['attack', 96, 3]);
    }
  }
  step(32);
  assert.deepEqual([m.motion, m.motionTicks], ['rest', 20]);
});

test('Vaati Transfigured lightning requires the Mirror Shield and shocks Link for 60 ticks', () => {
  const m = transfigured();
  const hp = run('hp');
  const shoot = () => {
    m.shots.push({type: 'electric', x: 176, y: 204, vx: 0, vy: 1.125, life: 300});
    step(1);
    assert.equal(m.shots.length, 0);
  };
  run('hero.rotation.y = Math.PI; keys.g = true; dungeon.road.mirrorShield = true');
  shoot();
  assert.equal(run('hp'), hp);
  run('dungeon.road.mirrorShield = false');
  shoot();
  assert.deepEqual([run('hp'), run('hurt'), m.shock], [hp - 1, 90 / 60, 60]);
  step(59);
  assert.ok(run('vaatiBoss.shocked()'));
  step(1);
  assert.ok(!run('vaatiBoss.shocked()'));
});

test('Vaati Transfigured armor opens only after the red eyes, the 16-tick window and the fall', () => {
  const m = transfigured(), boss = run('vaatiBoss');
  Object.assign(m, {motion: 'pause', motionTicks: 160});
  // First pattern, USA eye collision centers relative to the body.
  const eyes = [[24, 12], [10, 26], [-10, 26], [-24, 12]];
  const slash = ([x, y]) => boss.strike((m.x + x) / 16, (m.y + y) / 16, .5, 'sword');
  for (const [x, y] of eyes) boss.arrow((m.x + x) / 16, (m.y + y) / 16, 0, -1);
  step(67);
  slash(eyes[0]);
  assert.equal(m.window, 0);
  step(1);
  slash(eyes[0]);
  assert.equal(m.window, 16);
  step(16);
  assert.deepEqual([m.touched, m.stun], [0, 0], 'partial hits expire');
  eyes.forEach(slash);
  step(15);
  assert.equal(m.window, 1);
  step(20);
  slash([0, 9]);
  assert.deepEqual([m.motion, m.damage], ['fall', 0]);
  step(1);
  assert.equal(m.stun, 192);
  slash([0, 9]);
  step(13);
  slash([0, 9]);
  assert.equal(m.damage, 4, '14 ticks of invulnerability between sword hits');
  step(1);
  slash([0, 9]);
  step(14);
  boss.strike(m.x / 16, (m.y + 9) / 16, 1, 'spin');
  assert.deepEqual([m.phase, m.motion, m.motionTicks], [1, 'recoil', 64]);
  step(64 + 45);
  assert.equal(m.motion, 'rise');
  step(1);
  assert.deepEqual([m.motion, m.motionTicks, m.revealed], ['reset', 16, 0]);
  assert.notEqual(m.mask, 0xf0);
  step(16);
  assert.deepEqual([m.motion, m.motionTicks], ['burst', 44]);
});

test('Vaati Transfigured resumes an older stun save and retains damage when the opening expires', () => {
  const saved = transfigured();
  delete saved.motion;
  delete saved.eyeTimers;
  Object.assign(saved, {phase: 1, stun: 192, damage: 8, revealed: saved.mask});
  reload();
  const m = run('darkCastle.state().vaati.body');
  step(191);
  assert.deepEqual([m.motion, m.stun], ['stun', 1]);
  step(1);
  assert.deepEqual([m.motion, m.motionTicks], ['recoil', 80]);
  step(80);
  assert.deepEqual([m.motion, m.phase, m.damage, m.revealed], ['reset', 1, 8, 0]);
  step(16 + 12);
  assert.equal(m.motion, 'burst');
  assert.ok(!run('vaatiBoss.eyesClosed(darkCastle.state().vaati.body)'));
});

test('Vaati Transfigured takes bomb, arrow, dash and beam damage at the exposed core', () => {
  const m = transfigured(), sky = run('sky');
  const x = m.x / 16, z = (m.y + 9) / 16;
  const contact = ({position}, shade, hit) => {
    if (position.x === x && position.z === z) hit();
  };
  sky.strike(x, z, 1, 'bomb');
  assert.equal(m.damage, 0, 'the armored body resists bombs');
  Object.assign(m, {motion: 'stun', stun: 192});
  sky.strike(x, z, 1, 'bomb');
  assert.deepEqual([m.damage, m.hit], [4, 24]);
  step(23);
  sky.arrow(x, z, 0, -1);
  assert.equal(m.damage, 4);
  step(1);
  sky.arrow(x, z, 0, -1);
  assert.deepEqual([m.damage, m.hit], [5, 14]);
  step(14);
  sky.dash(contact);
  assert.deepEqual([m.damage, m.hit], [9, 14]);
  step(14);
  sky.dash(contact, 'beam');
  assert.deepEqual([m.damage, m.hit], [10, 14]);
});
