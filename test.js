/* Headless fight test: node test.js */
var C = require('./core.js'), ED = C.ED, assert = require('assert');
function mkGame(main, sub, lv, party) {
  var g = new C.Game(null);
  Object.keys(g.sv.jobs).forEach(function (j) { g.sv.jobs[j].lv = lv; });
  g.sv.main = main; g.sv.sub = sub; g.recalc(true);
  if (party) party.forEach(function (id) { g.summon(id); });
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
    if (p.dead || g.p.hp <= 0 || m.dead) break;
  }
  return { win: m.dead, t: Math.round(g.t), php: Math.round(p.hp) };
}
var results = {};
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
run('Lv10 WAR/WHM + 3 trusts vs boss', 'WAR', 'WHM', 10, ['tank', 'healer', 'mage'], 'boss');
run('Lv10 THF/WAR + 3 trusts vs boss', 'THF', 'WAR', 10, ['tank', 'healer', 'mage'], 'boss');
run('Lv10 BLM/WHM + 3 trusts vs boss', 'BLM', 'WHM', 10, ['tank', 'healer', 'mage'], 'boss');
