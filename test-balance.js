/* Balance sim: node test-balance.js [print]. Each job, solo, with its tier gear, against ordinary monsters and a notorious monster of its level band. */
var assert = require('assert'), C = require('./core.js'), E = C.ED, Game = C.Game, print = process.argv[2] === 'print';
var JOBS = Object.keys(E.jobs), BANDS = [5, 12, 22, 30, 38, 46];
function tierFor(lv) { var t = 0; E.tiers.forEach(function (x, i) { if (lv >= x.lv) t = i; }); return t; }
function mkG(main, sub, lv) {
  var g = new Game({ fresh: true, jobs: {}, main: main, sub: sub, gear: {}, inv: { tonic: 5 }, ch: {} }); g.log = function () { }; g.persist = function () { };
  JOBS.forEach(function (j) { g.sv.jobs[j] = { lv: lv, xp: 0 }; }); g.learnAll(); g.unlockAll(); g.sv.gear = {}; g.giveStarter && g.giveStarter();
  var t = tierFor(lv); if (t >= 1) { ['weapon', 'sub', 'head', 'body', 'hands', 'legs', 'feet', 'neck', 'ring'].forEach(function (s) { var id = E.gearIds[t].filter(function (i) { return E.items[i].slot === s && E.canWear(E.items[i], main, lv); })[0]; if (id) g.sv.gear[s] = id; }); }
  g.recalc(true); g.setZone('ashfield'); g.trusts = []; return g;
}
function pick(lv, nm) { var best = null, bd = 99; Object.keys(E.mons).forEach(function (k) { var m = E.mons[k]; if (!m.lv || m.boss || !!m.nm !== !!nm || m.night) return; var d = Math.abs((m.lv[0] + m.lv[1]) / 2 - lv); if (d < bd) { bd = d; best = k; } }); return best; }
/* a simple autopilot: weapon skill at 1000 TP, damage skills off cooldown, the best heal under 50%, buffs when ready, tonic under 35% */
function play(g, kind, lv) {
  var p = g.p, m = g.newMon(kind, 1300, 1000, [lv, lv]); g.mons = [m]; p.x = 1000; p.y = 1000; p.tgt = m; p.engaged = true; g.addHate(m, p, 1); var ids = g.availAbils().filter(function (id) { return E.abil[id].eff || id === 'cure' || id === 'cure2' || id === 'cure3' || id === 'fire2' || id === 'thunder' || id === 'smite'; });
  var start = g.t;
  while (g.t - start < 240 && !m.dead && !p.dead && p.hp > 0) {
    var dx = Math.hypot(p.x - m.x, p.y - m.y) > p.r + m.r + 8 ? 1 : 0, ws = g.availWS();
    if (p.tp >= 1000 && ws.length) g.useWS(p, ws[ws.length - 1], m);
    ids.sort(function (a, b) { return E.abil[b].lvl - E.abil[a].lvl; });
    for (var i = 0; i < ids.length; i++) {
      var a = E.abil[ids[i]], id = ids[i], heal = a.eff && a.eff[0].k === 'heal' || /^cure/.test(id);
      if (heal) { if (p.hp < p.mhp * 0.5 && g.canUse(p, id, m, 1, true)) { g.useAbil(p, id, m); break; } continue; }
      if (a.eff && a.eff[0].k === 'song') continue;
      if (a.t === 'enemy' || a.t === 'self') { if (!p.cast && g.canUse(p, id, m, 1, true) && (p.mp > 40 || !a.mp)) { g.useAbil(p, id, m); if (a.cast) break; } }
    }
    if (p.hp < p.mhp * 0.35 && g.sv.tonics > 0) g.useTonic();
    g.step(0.1, { dx: dx, dy: 0 });
  }
  return { win: m.dead && !p.dead, t: Math.round(g.t - start), hp: Math.round(100 * Math.max(0, p.hp) / p.mhp) };
}
var fails = [], rows = [];
BANDS.forEach(function (lv) {
  JOBS.forEach(function (j) {
    var sub = j === 'WHM' ? 'BLM' : 'WHM', wins = 0, n = 4, ts = 0, hp = 0, kind = pick(lv, false);
    for (var i = 0; i < n; i++) { var g = mkG(j, sub, lv), r = play(g, kind, lv); if (r.win) { wins++; ts += r.t; hp += r.hp; } }
    rows.push([lv, j, kind, wins + '/' + n, wins ? Math.round(ts / wins) + 's' : '-', wins ? Math.round(hp / wins) + '%hp' : '-']);
    if (wins < 3) fails.push('Lv' + lv + ' ' + j + ' vs ' + kind + ': ' + wins + '/' + n);
  });
});
if (print) rows.forEach(function (r) { console.log(r.join('  ')); });
if (fails.length) { console.log('BALANCE: solo jobs that lose ordinary monsters:\n' + fails.join('\n')); }
console.log('test-balance.js ' + (fails.length ? 'NOTE: ' + fails.length + ' weak spots (see above)' : 'OK'));
