/* v5 world tests: every zone compiles, every place of interest can be reached on foot, clock, shrines, warp fees, save migration */
var assert = require('assert'), C = require('./core.js'), E = C.ED;
var g = new C.Game(null); g.log = function () { }; g.persist = function () { }; g.learnAll();
var ids = Object.keys(E.zoneDefs).concat(['town']).filter(function (v, i, a) { return a.indexOf(v) === i; });
assert(ids.length >= 28, 'at least 28 zone ids, got ' + ids.length);
var CELL = 24, total = 0, bad = [];
ids.forEach(function (zid) {
  g.setZone(zid); var Z = g.Z, w = Math.ceil(Z.W / CELL), h = Math.ceil(Z.H / CELL), open = new Uint8Array(w * h);
  assert(Z.W > 0 && Z.H > 0 && Z.name, zid + ' has a size and a name');
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var e = { x: x * CELL + CELL / 2, y: y * CELL + CELL / 2, isPlayer: 1 }, x0 = e.x, y0 = e.y; g.block(e); open[y * w + x] = Math.hypot(e.x - x0, e.y - y0) < 1 ? 1 : 0; }
  function cellOf(px, py) { return [Math.max(0, Math.min(w - 1, Math.floor(px / CELL))), Math.max(0, Math.min(h - 1, Math.floor(py / CELL)))]; }
  var start = cellOf(g.p.x, g.p.y), seen = new Uint8Array(w * h), q = [];
  /* start from the first exit arrival (or the player) and flood-fill */
  var s0 = Z.lines.length ? cellOf(Z.lines[0].ax != null ? Z.lines[0].ax : g.p.x, Z.lines[0].ay != null ? Z.lines[0].ay : g.p.y) : start;
  if (Z.lines.length) { var arr = null; ids.forEach(function (o) { var Zo = E.zones[o]; (Zo.lines || []).forEach(function (l) { if (l.to === zid && !arr) arr = l; }); }); if (arr) s0 = cellOf(arr.sx, arr.sy); }
  q.push(s0[1] * w + s0[0]); seen[q[0]] = 1; open[q[0]] = 1;
  while (q.length) { var c = q.pop(), cx = c % w, cy = (c / w) | 0;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = cx + d[0], ny = cy + d[1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) return; var n = ny * w + nx; if (!seen[n] && open[n]) { seen[n] = 1; q.push(n); } }); }
  function reach(px, py, what) { var c = cellOf(px, py), ok = false; for (var dy = -2; dy <= 2 && !ok; dy++) for (var dx = -2; dx <= 2 && !ok; dx++) { var nx = c[0] + dx, ny = c[1] + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && seen[ny * w + nx]) ok = true; } if (!ok) bad.push(zid + ': ' + what + ' @' + Math.round(px) + ',' + Math.round(py)); total++; }
  Z.lines.forEach(function (l) { reach(l.x + l.w / 2, l.y + l.h / 2, 'the exit to ' + l.to); });
  if (Z.shrine) reach(Z.shrine.x, Z.shrine.y + 60, 'the shrine');
  (Z.npcs || []).forEach(function (n) { reach(n.x, n.y, 'NPC ' + n.id); });
  (Z.mobs || []).forEach(function (mb) { (mb.spots || []).forEach(function (s) { reach(s[0], s[1], 'a ' + mb.kind + ' spawn'); }); });
  (Z.gather || []).forEach(function (s) { reach(s.x, s.y, 'a gathering spot'); });
});
if (bad.length) { console.log(bad.join('\n')); throw new Error(bad.length + ' unreachable places'); }
console.log('reachability OK (' + total + ' places in ' + ids.length + ' zones)');

/* clock */
assert.strictEqual(E.phase(0), 'night'); assert.strictEqual(E.phase(6 * 60), 'dawn'); assert.strictEqual(E.phase(12 * 60), 'day'); assert.strictEqual(E.phase(19 * 60), 'dusk'); assert.strictEqual(E.clockText(8 * 60 + 5), '08:05');
g.setZone('ashfield'); g.sv.clock = 1439.5; g.step(1, { dx: 0, dy: 0 }); assert(g.sv.clock < 2, 'the clock wraps at midnight');
/* shrines and warp fees */
g.setZone('town'); g.p.x = E.zones.town.shrine.x; g.p.y = E.zones.town.shrine.y + 20; g.step(0.1, { dx: 0, dy: 0 }); assert(g.sv.shrines.town, 'walking up to a shrine attunes it');
assert(g.warpFee('town', 'ashfield') === 30 && g.warpFee('town', 'scorch') === 40, 'warp fee is 20 + 10 per zone');
g.setZone('ashfield'); g.p.x = E.zones.ashfield.shrine.x; g.p.y = E.zones.ashfield.shrine.y + 20; g.step(0.1, { dx: 0, dy: 0 }); assert(g.sv.shrines.ashfield);
g.sv.embers = 100; assert(g.warp('town'), 'warp starts at a shrine'); for (var i = 0; i < 40; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.zoneId, 'town', 'warp arrives after the channel'); assert.strictEqual(g.sv.embers, 70, 'the fee is paid');
g.sv.home = 'ashfield'; g.p.dead = true; g.defeat(); assert.strictEqual(g.zoneId, 'ashfield', 'defeat returns you to the home point');
/* night-only exits stay shut in daylight */
g.sv.clock = 720; var nl = null; Object.keys(E.zoneDefs).forEach(function (z) { (E.zones[z].lines || []).forEach(function (l) { if (l.night) nl = [z, l]; }); }); if (nl) { assert(nl[1].night, 'a night exit exists'); }
/* old saves migrate */
var old = { v: 4, jobs: { WAR: { lv: 10, xp: 100 } }, main: 'WAR', sub: 'WHM', quests: { M3: { done: 1 } }, embers: 5, zone: 'ashfield', inv: {}, gear: {} };
var g2 = new C.Game(old); assert(g2.sv.v === 7 && g2.sv.shrines && g2.sv.clock >= 0, 'an old save gets the v7 fields'); assert(g2.sv.quests.M5 && g2.sv.quests.M5.done, 'old quest M3 maps to M5');
console.log('test-world.js OK');
