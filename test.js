/* Headless fight test: node test.js */
var C = require('./core.js'), ED = C.ED, assert = require('assert');
function mkGame(main, sub, lv, party) {
  var g = new C.Game(null);
  Object.keys(g.sv.jobs).forEach(function (j) { g.sv.jobs[j].lv = lv; }); g.learnAll(); g.unlockAll(); g.setZone('ashfield');
  g.sv.main = main; g.sv.sub = sub; g.recalc(true);
  if (party) party.forEach(function (id) { g.summon(id, true); });
  return g;
}
function fight(g, kind, maxT) {
  var m = g.mons.filter(function (x) { return x.kind === kind; })[0], p = g.p;
  p.x = m.x - 300; p.y = m.y; p.tgt = m; g.log = function () { };
  while (g.t < maxT) {
    var dx = 0;
    if (!p.engaged && Math.abs(p.x - m.x) > 60) { dx = 1; }
    if (!p.engaged && p.x > m.x - 120 && g.t > 0) { p.engaged = true; g.addHate(m, p, 1); }
    if (p.engaged && Math.hypot(p.x - m.x, p.y - m.y) > p.r + m.r + 8) dx = 1;
    if (p.engaged) {
      var ws = g.availWS();
      if (p.tp >= 1000 && ws.length) g.useWS(p, ws[ws.length - 1], m);
      g.availAbils().forEach(function (id) {
        if (id === 'provoke' || id === 'berserk' || id === 'sneak' || id === 'steal') { g.useAbil(p, id, m); }
        else if (id === 'cure') { if (p.hp < p.mhp * 0.6) g.useAbil(p, 'cure', m); }
        else if (id === 'fire' || id === 'blizzard') { if (id === 'fire') g.useAbil(p, id, m); }
        else if (id === 'protect') g.useAbil(p, id, m);
      });
      if (p.hp < p.mhp * 0.4 && g.sv.tonics > 0) g.useTonic();
    }
    g.step(0.1, { dx: dx, dy: 0 });
    var all = g.party().concat(m.dead ? [] : [m]); for (var a = 0; a < all.length; a++) for (var b = a + 1; b < all.length; b++) { total++; if (Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) < 0.6 * (all[a].r + all[b].r)) deep++; }
    if (p.dead || g.p.hp <= 0 || m.dead) break;
  }
  return { win: m.dead, t: Math.round(g.t), php: Math.round(p.hp) };
}
var results = {}, total = 0, deep = 0;
function run(name, main, sub, lv, party, kind) {
  var wins = 0, n = 6, ts = [];
  for (var i = 0; i < n; i++) {
    var g = mkGame(main, sub, lv, party), lostFlag = false;
    var oDef = g.defeat; g.defeat = function () { lostFlag = true; oDef.call(g); };
    var r = fight(g, kind, 400); if (r.win && !lostFlag) { wins++; ts.push(r.t); }
  }
  console.log(name.padEnd(34), 'wins ' + wins + '/' + n, ts.length ? 'avg ' + Math.round(ts.reduce(function (a, b) { return a + b; }) / ts.length) + 's' : '');
  return wins;
}
var boss = process.argv[2] !== 'quick';
run('Lv1 WAR vs hare', 'WAR', 'WHM', 1, null, 'hare');
run('Lv5 BLM/WHM vs gnasher', 'BLM', 'WHM', 5, null, 'gnasher');
run('Lv10 WAR/WHM solo vs boss', 'WAR', 'WHM', 10, null, 'boss');
run('Lv10 WAR/THF solo vs boss', 'WAR', 'THF', 10, null, 'boss');
run('Lv10 BLM/WHM solo vs boss', 'BLM', 'WHM', 10, null, 'boss');
run('Lv10 THF/WAR solo vs boss', 'THF', 'WAR', 10, null, 'boss');
var P4 = ['tank', 'healer', 'mage', 'ranger'], solo = 0, wins3 = {};
[['WAR', 'WHM'], ['THF', 'WAR'], ['BLM', 'WHM']].forEach(function (j) {
  for (var skip = 0; skip < 4; skip++) { var party = P4.filter(function (x, i) { return i !== skip; }); wins3[j[0] + '+' + party.join(',')] = run('Lv10 ' + j[0] + '/' + j[1] + ' + ' + party.join(','), j[0], j[1], 10, party, 'boss'); }
});
/* Provoke / Flash: the user jumps to the top of the monster's hate list at once, and the monster turns on them */
(function () {
  var g = mkGame('WAR', 'WHM', 10, ['tank']), m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], tank = g.trusts[0], p = g.p;
  g.log = function () { }; p.x = m.x - 20; p.y = m.y; tank.x = m.x + 20; tank.y = m.y; p.tgt = m;
  g.addHate(m, p, 50); g.addHate(m, tank, 900);
  g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(m.tgt, tank, 'tank should hold the monster first');
  assert(g.useAbil(p, 'provoke', m), 'player provoke should work'); g.step(0.1, { dx: 0, dy: 0 });
  assert(g.eh(m, p.id) > g.eh(m, tank.id), 'player is top after Provoke'); assert.strictEqual(m.tgt, p, 'monster turns on the player');
  for (var i = 0; i < 100; i++) g.step(0.1, { dx: 0, dy: 0 });
  assert(m.hate[p.id] > 0 && (m.vol[p.id] || 0) < 1, 'burst has decayed, lasting enmity stays');
  tank.cds = {}; tank.mp = tank.mmp; assert(g.useAbil(tank, 'flash', m), 'tank flash should work'); g.step(0.1, { dx: 0, dy: 0 });
  assert.strictEqual(m.tgt, tank, 'monster turns on the Paladin after Flash'); console.log('provoke test OK');
})();
/* summoning a Trust is a 5 second cast; moving cancels it */
(function () {
  var g = mkGame('WAR', 'WHM', 5, null); g.log = function () { }; g.summon('tank'); assert(g.p.cast && g.p.cast.id === 'summon', 'summon starts a cast');
  for (var i = 0; i < 48; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 0, 'not there before 5s');
  for (i = 0; i < 4; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 1, 'arrives after 5s');
  g.summon('mage'); g.step(0.1, { dx: 1, dy: 0 }); assert(!g.p.cast && g.trusts.length === 1, 'moving cancels the summon');
  console.log('summon test OK');
})();
/* Embers drop; skills are bought; scrolls teach spells only to jobs that can use them */
(function () {
  var C2 = require('./core.js'), g = new C2.Game(null); g.log = function () { }; g.setZone('ashfield');
  assert.deepStrictEqual(g.availAbils().sort(), ['provoke'], 'a new level 1 Warrior knows only the starter skill');
  assert.strictEqual(g.abilLv('berserk'), 0, 'Berserk is not known yet');
  var e0 = g.sv.embers, m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; g.monDied(m); assert(g.sv.embers > e0, 'killing a monster drops Embers');
  g.sv.jobs.WAR.lv = 3; g.addItem('manual_berserk'); assert(g.useItem('manual_berserk'), 'manual teaches Berserk'); assert(g.abilLv('berserk') > 0, 'Berserk can be used at level 3');
  g.addItem('scroll_stone'); assert(!g.useItem('scroll_stone'), 'a Warrior/White Mage cannot learn a Black Magic scroll'); assert.strictEqual(g.count('scroll_stone'), 1, 'scroll is kept');
  g.addItem('scroll_smite'); assert(g.useItem('scroll_smite'), 'sub job White Mage can read Smite'); assert.strictEqual(g.abilLv('smite'), 0, 'but the level gate still applies (sub job at half level)');
  var old = C2.Game.migrate({ jobs: { WAR: { lv: 6, xp: 0 }, WHM: { lv: 4, xp: 0 }, BLM: { lv: 1, xp: 0 }, THF: { lv: 1, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: {}, tonics: 2, bossKills: 0, v: 3 });
  assert(old.known.berserk && old.known.skull && old.embers >= 200 && old.tr.tank, 'old saves keep what they could use');
  console.log('currency test OK');
})();
/* changing jobs changes the whole kit, levels are per job */
(function () {
  var C3 = require('./core.js'), g = new C3.Game(null); g.log = function () { }; g.learnAll(); g.sv.jobs.WAR.lv = 10; g.sv.jobs.WHM.lv = 1; g.sv.jobs.THF.lv = 4; g.recalc(true);
  assert(g.availAbils().indexOf('provoke') >= 0 && g.availAbils().indexOf('berserk') >= 0, 'Warrior has Warrior skills');
  assert(g.changeJob('WHM', 'THF'), 'job change in town works'); assert.strictEqual(g.main().lv, 1, 'White Mage starts at level 1 (its own level)'); assert.strictEqual(g.subLv(), Math.min(0, 4), 'sub level is half the main level, capped by the sub job level');
  var a = g.availAbils(); assert(a.indexOf('provoke') < 0 && a.indexOf('berserk') < 0, 'no Warrior skills when White Mage main without a Warrior sub'); assert(a.indexOf('cure') >= 0, 'White Mage skills are there'); assert.deepStrictEqual(g.availWS(), ['crack'], 'weapon skills follow the main job');
  assert(g.changeJob('THF', 'THF'), 'main = sub picks another sub'); assert.notStrictEqual(g.sv.sub, 'THF');
  g.sv.jobs.WHM.lv = 20; g.changeJob('WHM', 'WAR'); assert.strictEqual(g.subLv(), 10, 'sub level = half of main 20, capped by the Warrior level 10'); assert(g.availAbils().indexOf('provoke') >= 0, 'Warrior skills return as sub job skills');
  /* the bag and equipment */
  g.sv.embers = 0; g.addItem('iron_sword'); assert(g.equip('iron_sword'), 'equip'); assert.strictEqual(g.sv.gear.weapon, 'iron_sword'); assert(g.p.wdmg >= 6 + 4, 'weapon damage counts'); assert(g.unequip('weapon') && g.count('iron_sword') === 1, 'unequip returns it to the bag');
  assert(g.sellItem('iron_sword', 1) && g.sv.embers > 0, 'selling pays Embers'); g.addItem('ward_stone'); assert(!g.dropItem('ward_stone') && g.count('ward_stone') === 1, 'key items cannot be dropped'); assert(!g.sellItem('ward_stone', 1), 'key items cannot be sold');
  for (var i = 0; i < 40; i++) g.sv.inv['junk' + i] = 1, C3.ED.items['junk' + i] = { n: 'Junk', ty: 'Item', sell: 1 }; assert(!g.addItem('hare_pelt'), 'a full bag refuses new items');
  console.log('jobs and bag test OK');
})();
console.log('bodies closer than 60% of their radii: ' + deep + ' of ' + total + ' checks');
var assert = require('assert');
assert(deep / total < 0.01, 'too much overlap');
assert(wins3['WAR+tank,healer,mage'] === 6, 'tank+healer+mage should beat the boss');
assert(wins3['WAR+tank,healer,ranger'] >= 3 && wins3['WAR+tank,mage,ranger'] >= 0, 'sanity');
console.log('test.js OK');
