/* v5 slots, races and death penalty tests (a fake localStorage) */
var assert = require('assert'), store = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } } });
var C = require('./core.js'), E = C.ED, S = E.Slots, Game = C.Game;
/* races: the same net +2 lean, a valid record for any input */
E.raceIds.forEach(function (r) { var n = 0; for (var k in E.races[r].lean) n += E.races[r].lean[k]; assert.strictEqual(n, 2, r + ' nets +2'); assert.strictEqual(E.races[r].skins.length, 8); });
assert.deepStrictEqual(E.chNorm({ race: 'nope', name: '<b>x</b>  ', skin: 99, hair: { s: 'zzz', c: -3 } }).race, 'hearth'); assert.strictEqual(E.chNorm({ name: 'A'.repeat(40) }).name.length, 16); assert.strictEqual(E.chNorm({ name: '<i>' }).name.indexOf('<'), -1);
var rc = E.randomCh('gullen'); assert.strictEqual(E.chNorm(rc).race, 'gullen');
/* the lean shows in the stats */
var g = new Game({ fresh: true, jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: {}, ch: { race: 'anvil' } }); var vit = g.calcStats(g.sv.gear).vit; g.sv.ch.race = 'hearth'; var vit2 = g.calcStats(g.sv.gear).vit; assert.strictEqual(vit - vit2, 1, 'Anvilborn +2 VIT vs Hearthfolk +1 VIT');
/* old single save -> slot 1, old key kept */
store.emberfall_save_v4 = JSON.stringify({ v: 6, jobs: { WAR: { lv: 9, xp: 5 } }, main: 'WAR', sub: 'WHM', quests: { M1: { done: 1 } }, embers: 77, inv: { tonic: 1 }, gear: {} });
var id1 = S.migrateOld(); assert(id1, 'old save migrated'); assert(store.emberfall_save_v4, 'old key kept'); assert.strictEqual(S.index().order.length, 1); assert.strictEqual(S.read(id1).sv.embers, 77); assert.strictEqual(S.migrateOld(), null, 'runs once');
/* write, verify, prev copy, damaged copy falls back */
var r = S.read(id1); r.sv.embers = 100; assert(S.write(id1, r.sv)); assert(store['emberfall_slot_' + id1 + '_prev'], 'prev copy exists'); r.sv.embers = 120; S.write(id1, r.sv);
var env = JSON.parse(store['emberfall_slot_' + id1]); env.sv.embers = 9999; store['emberfall_slot_' + id1] = JSON.stringify(env); var back = S.read(id1); assert(back.prev && back.sv.embers === 100, 'an edited newest copy falls back to the previous one');
/* six slots, copy, export, import, delete */
var ids = [id1]; while (!S.full()) ids.push(S.create(Game.migrate({ fresh: true, jobs: {}, main: 'THF', sub: 'WAR', gear: {}, inv: {}, ch: E.randomCh() }))); assert.strictEqual(S.index().order.length, 6); assert.strictEqual(S.create({}), null, 'the seventh is refused');
var txt = S.exportText(ids[2]); S.remove(ids[5]); var im = S.importText(txt); assert(im.ok && im.ids.length === 1 && S.index().order.length === 6, 'import gets a new slot'); assert(!S.importText(txt).ok, 'import into a full set is refused'); assert(!S.importText('{"x":1}').ok && !S.importText('nope').ok, 'junk is refused');
var bad = JSON.parse(txt); bad.sv.embers += 5; S.remove(ids[4]); assert(!S.importText(JSON.stringify(bad)).ok, 'edited export is refused'); var newer = JSON.parse(txt); newer.v = 99; assert(!S.importText(JSON.stringify(newer)).ok);
var cp = S.copy(ids[2]); assert(cp === null || S.read(cp).sv.ch.name.indexOf('(copy)') > 0 || S.full());
S.remove(ids[3]); var cp2 = S.copy(ids[2]); assert(cp2 && /copy/.test(S.read(cp2).sv.ch.name), 'copy works'); assert(S.list().every(function (s) { return s.meta && s.meta.name; }), 'cards have meta');
/* persist writes the active slot; noSave blocks it */
var g2 = new Game(S.read(ids[0]).sv); g2.slotId = ids[0]; g2.sv.embers = 555; g2.persist(); assert.strictEqual(S.read(ids[0]).sv.embers, 555); g2.noSave = true; g2.sv.embers = 1; g2.persist(); assert.strictEqual(S.read(ids[0]).sv.embers, 555);
/* death: lose 10% of Embers (cap 200), Weakened for 60 s; nothing under 20 Embers; no item or level loss */
g2.noSave = false; g2.setZone('ashfield'); g2.sv.embers = 500; g2.p.dead = true; g2.defeat(); assert.strictEqual(g2.sv.embers, 450, '10% lost'); assert(g2.p.buffs.weak > g2.t);
g2.setZone('ashfield'); g2.sv.embers = 19; g2.p.dead = true; g2.defeat(); assert.strictEqual(g2.sv.embers, 19, 'nothing lost when poor'); g2.setZone('ashfield'); g2.sv.embers = 9000; g2.p.dead = true; g2.defeat(); assert.strictEqual(g2.sv.embers, 8800, 'capped at 200');
console.log('test-slots.js OK');
