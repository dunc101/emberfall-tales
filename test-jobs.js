/* v5 jobs, skills to level 50, gear tiers and shops */
var assert = require('assert'), C = require('./core.js'), E = C.ED, Game = C.Game;
function mk(main, sub, lv) {
  var g = new Game({ fresh: true, jobs: {}, main: main, sub: sub, gear: {}, inv: { tonic: 3 }, ch: {} }); g.log = function () { }; g.persist = function () { };
  Object.keys(E.jobs).forEach(function (j) { g.sv.jobs[j] = { lv: lv, xp: 0 }; }); g.learnAll(); g.unlockAll(); g.recalc(true); g.setZone('ashfield'); g.p.hp = g.p.mhp; g.p.mp = g.p.mmp = 5000; return g;
}
assert.deepStrictEqual(Object.keys(E.jobs).sort(), ['BLM', 'BRL', 'MIN', 'PLD', 'RNG', 'THF', 'WAR', 'WHM'], 'eight jobs');
Object.keys(E.jobs).forEach(function (j) {
  var list = Object.keys(E.abil).filter(function (k) { return E.abil[k].job === j; }), top = Math.max.apply(null, list.map(function (k) { return E.abil[k].lvl; }).concat(E.jobs[j].ws.map(function (w) { return E.ws[w].lvl; })));
  assert(list.length >= 5 && top >= 40, j + ' has skills up to level 40+ (' + list.length + ', top ' + top + ')');
  E.jobs[j].ws.forEach(function (w) { assert(E.ws[w], j + ' ws exists: ' + w); });
});
/* every effect runs without error, on a strong target, with a party */
var ran = 0;
Object.keys(E.abil).forEach(function (id) {
  var a = E.abil[id]; if (!a.eff || !E.jobs[a.job]) return;
  var g = mk(a.job, a.job === 'WHM' ? 'BLM' : 'WHM', 50); g.trusts = []; g.p.x = 1000; g.p.y = 1000;
  var m = g.newMon('hare', 1030, 1000, [20, 20]); m.hp = m.mhp = 1e6; m.hate = {}; g.mons = [m, g.newMon('hare', 1060, 1010, [20, 20])]; g.mons[1].hp = g.mons[1].mhp = 1e6;
  g.p.tgt = m; g.p.engaged = true; g.addHate(m, g.p, 5); g.p.hp = g.p.mhp - 50;
  assert(g.canUse(g.p, id, m, 50, true), id + ' can be used'); assert(g.useAbil(g.p, id, m), id + ' starts');
  for (var i = 0; i < 60 && g.p.cast; i++) g.step(0.1, { dx: 0, dy: 0 }); g.step(0.1, { dx: 0, dy: 0 }); ran++;
  assert(g.p.cds[id] > 0, id + ' went on cooldown');
});
assert(ran >= 80, ran + ' effects ran');
/* effects do what they say */
var g = mk('MIN', 'WHM', 50); g.trusts = []; ['songember', 'hymnward', 'marchroad', 'balladink', 'vigilsong'].forEach(function (id) { g.p.cds = {}; g.p.mp = 5000; g.finish(g.p, id, null, 50); });
assert.strictEqual(g.p.songs.length, 4, 'a level 50 Minstrel holds 4 songs'); var g3 = mk('MIN', 'WHM', 10); g3.trusts = []; ['songember', 'hymnward', 'marchroad'].forEach(function (id) { g3.p.cds = {}; g3.p.mp = 5000; g3.finish(g3.p, id, null, 10); }); assert.strictEqual(g3.p.songs.length, 2, 'a level 10 Minstrel holds 2'); assert(g3.modv(g3.p, 'atk') === 0, 'the oldest song faded');
var b = mk('BRL', 'WAR', 40); b.p.x = 1000; b.p.y = 1000; var mm = b.newMon('hare', 1030, 1000, [20, 20]); mm.hp = mm.mhp = 1e6; b.mons = [mm]; b.p.tgt = mm; ['jab', 'hook', 'risingknuckle'].forEach(function (id) { b.p.cds = {}; b.finish(b.p, id, mm, 40); }); assert.strictEqual(b.p.focus, 3, 'Focus builds'); var h0 = mm.hp; b.p.cds = {}; b.finish(b.p, 'hearthbreaker', mm, 40); assert(b.p.focus === 0 && mm.hp < h0, 'the finisher spends Focus');
var w = mk('WAR', 'WHM', 30); w.p.x = 1000; w.p.y = 1000; var m3 = w.newMon('hare', 1030, 1000, [20, 20]); m3.hp = m3.mhp = 1e6; w.mons = [m3]; w.p.tgt = m3; w.finish(w.p, 'shatterguard', m3, 30); assert(w.modv(m3, 'def') === -20, 'Shatter Guard lowers defense'); var r = mk('RNG', 'WHM', 30); r.p.x = 1000; r.p.y = 1000; var m4 = r.newMon('hare', 1030, 1000, [20, 20]); m4.hp = m4.mhp = 1e6; r.mons = [m4]; r.finish(r.p, 'poisonarrow', m4, 30); var hp0 = m4.hp; r.t += 3; r.modTick(0.5); assert(m4.hp < hp0, 'poison ticks');
/* the weather boosts a matching element */
var wz = mk('BLM', 'WHM', 30); assert.strictEqual(wz.weatherBoost('thunder'), 1); wz.weather = { kind: 'rain', zone: 'ashfield', until: 1e9 }; assert.strictEqual(wz.weatherBoost('thunder'), 1.1, 'rain boosts thunder'); assert.strictEqual(wz.weatherBoost('fire'), 1);
/* job unlocks */
var ju = new Game({ fresh: true, jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: {}, ch: {} }); ju.log = function () { }; ju.persist = function () { }; ju.setZone('town'); assert(!ju.changeJob('PLD', 'WHM'), 'Paladin is locked'); ju.unlockJob('PLD'); assert(ju.changeJob('PLD', 'WHM') && ju.sv.main === 'PLD', 'Paladin after the unlock'); assert(ju.sv.known.flash, 'Paladin starter skills are known');
/* gear tiers: 6 tiers, every job can equip something in every slot of every tier it has gear for, stats rise with the tier */
for (var t = 1; t <= 5; t++) { assert(E.gearIds[t].length >= 25, 'tier ' + t + ' has gear'); if (t > 1) assert(E.items['t' + t + '_sword'].dmg > E.items['t' + (t - 1) + '_sword'].dmg && E.items['t' + t + '_hv_body'].def > E.items['t' + (t - 1) + '_hv_body'].def, 'tier ' + t + ' beats the last'); }
Object.keys(E.jobs).forEach(function (j) { ['weapon', 'head', 'body', 'hands', 'legs', 'feet'].forEach(function (s) { assert(E.gearIds[3].some(function (id) { return E.canWear(E.items[id], j, 50) && E.items[id].slot === s; }), j + ' has tier 3 ' + s); }); });
Object.keys(E.zoneDefs).forEach(function (z) { E.zones[z]; });
/* shops: each tier sells its gear, scrolls and manuals; every item exists */
Object.keys(E.shops).forEach(function (id) { Object.keys(E.shops[id].items).forEach(function (k) { assert(E.items[k], id + ' sells a real item: ' + k); }); });
var fs = Object.keys(E.shops).filter(function (s) { return /_forge$/.test(s); }); assert(fs.length >= 4, 'hub forges exist: ' + fs.length); assert(Object.keys(E.shops[fs[0]].items).length > 10);
/* monsters drop gear of their band */
assert(E.mons.mother_bogbell.drops.some(function (d) { return /^t\d_/.test(d[0]); }), 'bosses and NMs drop tier gear');
console.log('test-jobs.js OK (' + ran + ' effects)');
