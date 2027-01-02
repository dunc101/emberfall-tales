/* v5 crafting, materials, Lost Sparks, Hearth Tree, Bestiary, Hearth Tier */
var assert = require('assert'), C = require('./core.js'), E = C.ED, Game = C.Game;
Object.keys(E.zoneDefs).forEach(function (z) { E.zones[z]; });
function mk() { var g = new Game({ fresh: true, jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: {}, ch: {} }); g.log = function () { }; g.persist = function () { }; Object.keys(E.jobs).forEach(function (j) { g.sv.jobs[j] = { lv: 50, xp: 0 }; }); g.sv.embers = 99999; g.recalc(true); g.setZone('town'); return g; }
var n = 0; Object.keys(E.recipes).forEach(function (id) { var r = E.recipes[id]; assert(E.items[r.out], id + ' makes a real item'); Object.keys(r.need).forEach(function (m) { assert(E.items[m], id + ' needs a real item: ' + m); }); n++; });
assert(n >= 100, n + ' recipes');
/* every material of every tier can be had: from a monster drop or a gathering spot */
var src = {}; Object.keys(E.zoneDefs).forEach(function (z) { (E.zones[z].gather || []).forEach(function (g) { src[g.item] = 1; }); }); Object.keys(E.mons).forEach(function (k) { (E.mons[k].mats || []).concat(E.mons[k].drops || []).forEach(function (d) { src[d[0]] = 1; }); });
for (var t = 1; t <= 5; t++) ['ore', 'hide', 'cloth', 'herb'].forEach(function (m) { assert(src[E.tiers[t][m]], 'tier ' + t + ' ' + m + ' (' + E.tiers[t][m] + ') can be found'); });
var g = mk(); var id = 't2_hv_body', r = E.recipes[id]; Object.keys(r.need).forEach(function (m) { g.addItem(m, r.need[m]); }); var e0 = g.sv.embers; assert(g.craft(id), 'craft works in town'); assert(g.count(id) === 1 && g.sv.embers === e0 - r.fee, 'the item and the fee'); assert(!g.craft(id), 'no materials, no craft');
var g1 = mk(); g1.sv.jobs.WAR.lv = 5; g1.sv.jobs.BLM.lv = 5; Object.keys(g1.sv.jobs).forEach(function (j) { g1.sv.jobs[j].lv = 5; }); assert(!g1.recipeList().some(function (x) { return x.r.lv > 8; }), 'recipes above your level are hidden');
/* Lost Sparks: at least 60 exist, the tree grows */
var sparks = 0; Object.keys(E.zoneDefs).forEach(function (z) { (E.zones[z].finds || []).forEach(function (f) { if (f.k === 'glint' && E.sparkOf(f.id)) sparks++; }); }); assert(sparks >= 60, sparks + ' sparks');
var g2 = mk(); g2.sv.flags.hearthtree = 1; assert.strictEqual(g2.treeLevel(), 0); var hp0 = g2.calcStats(g2.sv.gear).hp; g2.sv.sparks = {}; for (var i = 0; i < 30; i++) g2.sv.sparks['s' + i] = 1; assert.strictEqual(g2.treeLevel(), 2); assert(g2.calcStats(g2.sv.gear).hp === hp0 + 80, 'the tree gives +40 HP per level');
/* bestiary pays at 10 kills */
var g3 = mk(); g3.setZone('ashfield'); var em = g3.sv.embers; for (i = 0; i < 10; i++) { var m = g3.newMon('hare', 500, 500, [1, 1]); g3.mons.push(m); m.hp = 1; g3.hit(g3.p, m, 99, 0); } assert.strictEqual(g3.sv.bestiary.hare, 10); assert(g3.sv.embers > em, 'the tenth kill pays');
/* New Game+ */
var g4 = mk(); assert(!g4.beginTier()); g4.sv.flags.newgameplus = 1; g4.sv.flags.job_PLD = 1; g4.sv.quests.M1 = { done: 1 }; assert(g4.beginTier()); assert.strictEqual(g4.sv.tier, 1); assert(!g4.qDone('M1') && g4.sv.flags.job_PLD, 'quests reset, jobs stay');
var a = g4.newMon('hare', 0, 0, [1, 1]), b = mk().newMon('hare', 0, 0, [1, 1]); assert(a.mhp > b.mhp, 'Hearth Tier monsters are tougher');
console.log('test-craft.js OK (' + n + ' recipes, ' + sparks + ' sparks)');
