/* v5 quests: data checks for all of them, and a bot that plays every quest through the real engine (talk, deliver, explore, kill, waves, choices) */
var assert = require('assert'), C = require('./core.js'), E = C.ED, Q = E.quests, Game = C.Game;
var ids = Object.keys(Q), main = ids.filter(function (k) { return /^M\d+$/.test(k); }), side = ids.filter(function (k) { return /^S\d+$/.test(k); });
assert.strictEqual(main.length, 38, '38 main quests'); for (var i = 1; i <= 38; i++) assert(Q['M' + i], 'M' + i + ' exists'); assert.strictEqual(side.length, 57, '57 side quests S1-S57 (5 old, 52 new)'); for (i = 1; i <= 57; i++) assert(Q['S' + i], 'S' + i + ' exists');
/* data: every reference points at something real */
Object.keys(E.zoneDefs).forEach(function (z) { E.zones[z]; });
var fixed = 0;
ids.forEach(function (id) {
  var q = Q[id]; assert(q.steps && q.steps.length && q.rw && q.offer && q.offer.length && q.n && q.giver, id + ' is complete');
  assert(E.npcHome(q.giver), id + ': giver exists: ' + q.giver); if (q.pre) assert(Q[q.pre], id + ': pre exists'); if (q.pre2) assert(Q[q.pre2], id + ': pre2 exists');
  if (q.dyn) return;
  q.steps.forEach(function (st, si) {
    var w = id + ' step ' + (si + 1) + ' (' + st.t + ')';
    if (st.kind) assert(E.mons[st.kind], w + ': monster ' + st.kind); if (st.item) assert(E.items[st.item], w + ': item ' + st.item); if (st.gain) assert(E.items[st.gain], w + ': gain ' + st.gain);
    if (st.npc) assert(E.npcHome(st.npc), w + ': npc ' + st.npc); if (st.at) assert(E.npcHome(st.at), w + ': at ' + st.at);
    if (st.t === 'explore' || st.t === 'use' || st.t === 'wave') { assert(E.zones[st.zone], w + ': zone ' + st.zone); if (st.lm) assert(E.lmPos(st.zone, st.lm), w + ': landmark ' + st.lm + ' in ' + st.zone); else assert(st.x != null || st.c || st.at, w + ': a place'); }
    if (st.t === 'wave') st.waves.forEach(function (wv) { wv.forEach(function (m) { assert(E.mons[m[0]], w + ': wave monster ' + m[0]); }); });
    if (st.choices) st.choices.forEach(function (c) { assert(c.t && c.say, w + ': choice text'); });
  });
  Object.keys(q.rw.items || {}).forEach(function (k) { assert(E.items[k], id + ': reward item ' + k); }); Object.keys(q.rw.keys || {}).forEach(function (k) { assert(E.items[k], id + ': reward key ' + k); }); Object.keys(q.giveKey || {}).forEach(function (k) { assert(E.items[k], id + ': giveKey ' + k); });
  if (q.rw.trust) assert(E.trusts.some(function (t) { return t.id === q.rw.trust; }), id + ': trust ' + q.rw.trust); if (q.rw.job) assert(E.jobs[q.rw.job], id + ': job ' + q.rw.job);
});
/* the main line is one chain: M1 ... M38 in order of chapter, each with a predecessor that is earlier */
var order = ['M1', 'M2', 'M3', 'M13', 'M4', 'M14', 'M5', 'M6', 'M15', 'M7', 'M8', 'M16', 'M9', 'M10', 'M11', 'M12', 'M17', 'M18'].concat(main.filter(function (k) { return +k.slice(1) >= 19; }).sort(function (a, b) { return +a.slice(1) - +b.slice(1); }));
for (i = 1; i < order.length; i++) assert.strictEqual(Q[order[i]].pre, order[i - 1], order[i] + ' follows ' + order[i - 1]);
var ch = 0; order.forEach(function (k) { var c = Q[k].ch; assert(c >= ch && c <= ch + 1, k + ' chapter ' + c); ch = c; }); assert.strictEqual(ch, 8);
/* the bot */
function mk() { var g = new Game({ fresh: true, jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: {}, ch: {} }); g.log = function () { }; g.persist = function () { }; Object.keys(E.jobs).forEach(function (j) { g.sv.jobs[j] = { lv: 50, xp: 0 }; }); g.sv.embers = 99999; g.recalc(true); g.setZone('town'); g.p.hp = g.p.mhp = 99999; g.p.mp = 99999; return g; }
function fakeNpc(g, id) { var h = E.npcHome(id), d = null; (E.zones[h.zone].npcs || []).forEach(function (n) { if (n.id === id) d = n; }); return { npcId: id, npc: d, name: d.name, x: d.x, y: d.y }; }
function step(g, id) {
  var st = g.qStep(id), s = g.sv.quests[id], guard = 0; if (!st) return false; assert(g.stepTarget(id), id + ': the guide can point at: ' + st.txt); var before = s.s + ':' + (s.wv || 0) + ':' + s.n;
  if (st.t === 'kill') { g.questEvent('kill', st.kind); if (st.n > 1) for (var k = 1; k < st.n; k++) g.questEvent('kill', st.kind); }
  else if (st.t === 'collect') { g.addItem(st.item, st.n); g.questTick(); }
  else if (st.t === 'deliver' || st.t === 'talk') {
    if (st.t === 'deliver') g.addItem(st.item, st.n); var n = fakeNpc(g, st.npc), conv = { name: n.name, pages: [], choices: [] }; assert(g.questTalk(n, conv), id + ': the NPC ' + st.npc + ' answers');
    if (st.choices) { assert(conv.choices.length === st.choices.length, id + ': choices shown'); conv.choices[conv.choices.length - 1].run(); }
  } else if (st.t === 'explore') { var zone = st.zone; g.setZone(zone); g.sv.clock = st.night ? 1380 : 720; g.qStep(id); g.p.x = st.x; g.p.y = st.y; g.questTick(); }
  else if (st.t === 'use') { g.setZone(st.zone); g.qStep(id); g.p.x = st.x; g.p.y = st.y; g.addItem(st.item, 1); g.questUse(st.item); }
  else if (st.t === 'wave') { g.setZone(st.zone); g.qStep(id); g.p.x = st.x; g.p.y = st.y; for (var w = 0; w < 12 && g.sv.quests[id] && g.sv.quests[id].s === s.s; w++) { g.questTick(); (g.waveMons || []).forEach(function (m) { m.dead = true; m.hp = 0; }); g.questTick(); } }
  return true;
}
var g = mk(), done = 0;
var all = order.concat(ids.filter(function (k) { return order.indexOf(k) < 0; }));
/* play by waves of availability: a quest whose predecessor is done can be played; repeat until nothing is left */
var pending = all.slice(), guard = 0;
while (pending.length && guard++ < 400) {
  var progressed = false;
  pending.slice().forEach(function (id) {
    var q = Q[id]; if ((q.pre && !g.qDone(q.pre)) || (q.pre2 && !g.qDone(q.pre2))) return;
    /* offered by the giver? */
    if (q.flag && !(g.sv.flags || {})[q.flag]) return;
    var av = g.qAvailable(q.giver); assert(av.indexOf(id) >= 0, id + ' is offered by ' + q.giver + ' (available: ' + av.join() + ')');
    Object.keys(g.sv.inv).forEach(function (k) { if (!E.items[k] || !E.items[k].key) delete g.sv.inv[k]; }); g.qStart(id); var n = 0; while (!g.qDone(id) && n++ < 40) { var s = g.sv.quests[id]; if (!s || s.done) break; step(g, id); }
    assert(g.qDone(id), id + ' completes (stuck at step ' + (g.sv.quests[id] ? g.sv.quests[id].s : '?') + ': ' + (g.qStep(id) && g.qStep(id).txt) + ')'); pending.splice(pending.indexOf(id), 1); progressed = true; done++;
    if (q.rep) assert(!g.qAvailable(q.giver).some(function (x) { return x === id; }), id + ' waits before repeating');
  });
  if (!progressed) break;
}
assert.strictEqual(pending.length, 0, 'every quest was played: left ' + pending.join()); assert(g.sv.flags.end_relight || g.sv.flags.end_share, 'an ending was chosen'); assert(g.sv.tr.wren && g.sv.tr.dessa && g.sv.tr.bram && g.sv.tr.ilsa && g.sv.tr.maren, 'all five new Trusts unlocked');
['PLD', 'RNG', 'BRL', 'MIN'].forEach(function (j) { assert(g.sv.flags['job_' + j], j + ' unlocked by its quest'); }); assert(g.sv.flags.subjob && g.sv.flags.maprevealed);
/* repeatable hunts come back after the wait */
g.sv.playSec = 5000; assert(g.qAvailable('brenn').indexOf('S12') >= 0 && g.qAvailable('kaye').indexOf('S56') >= 0, 'hunts repeat');
/* gates open with the story */
assert(E.zones.scorch.lines.some(function (l) { return l.to === 'mirewatch' && l.req === 'M18'; }), 'the caravan road opens with M18');
console.log('test-quests.js OK (' + done + ' quests played through)');
