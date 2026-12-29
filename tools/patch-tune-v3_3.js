/* one-off patch used while building v3.3 (provoke tuning + enmity, ranger bow); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

/* ---- enmity: burst (decays) + lasting part ---- */
ed('core.js', function (s) {
  s = must(s, "  G.addHate = function", "  /* effective enmity = lasting hate + volatile burst (the burst from Provoke/Flash decays) */\n  G.eh = function (m, id) { return (m.hate[id] || 0) + ((m.vol && m.vol[id]) || 0); };\n  G.addHate = function");
  s = must(s, "party.forEach(function (e) { var h = m.hate[e.id] || 0; if (h > top) { top = h; tgt = e; } });", "if (m.vol) Object.keys(m.vol).forEach(function (k) { m.vol[k] = Math.max(0, m.vol[k] - 70 * dt); });\n    party.forEach(function (e) { var h = self.eh(m, e.id); if (h > top) { top = h; tgt = e; } });\n    m.tgt = tgt;");
  s = must(s, "m.stolen = false; m.stun = 0; m.dead = false; };", "m.stolen = false; m.stun = 0; m.vol = {}; m.tgt = null; m.dead = false; };");
  s = must(s, "for (var k in tg.hate) top = Math.max(top, tg.hate[k]);", "for (var k in tg.hate) top = Math.max(top, this.eh(tg, +k));");
  s = must(s, "if ((tg.hate[e.id] || 0) < top * 0.9 + 1 && this.canUse(e, 'flash'", "if (this.eh(tg, e.id) < top * 0.9 + 1 && this.canUse(e, 'flash'");
  s = must(s, "dst.hate[src.id] = top + 200;", "var topEh = 0; for (var k2 in dst.hate) topEh = Math.max(topEh, this.eh(dst, +k2));\n      dst.hate[src.id] = Math.max(dst.hate[src.id] || 0, top) + 120; dst.vol = dst.vol || {}; dst.vol[src.id] = Math.max(500, topEh + 100 - dst.hate[src.id]);");
  s = must(s, "' the ' + dst.name + '!', 'prov');", "' the ' + dst.name + '!', 'prov'); this.log('The ' + dst.name + ' turns on ' + (src.isPlayer ? 'you' : src.name) + '!', 'prov');");
  return s;
});

ed('test.js', function (s) {
  var i = s.indexOf("console.log('bodies closer than");
  var T = "/* Provoke / Flash: the user jumps to the top of the monster's hate list at once, and the monster turns on them */\n" +
"(function () {\n" +
"  var g = mkGame('WAR', 'WHM', 10, ['tank']), m = g.mons.filter(function (x) { return x.kind === 'gnasher'; })[0], tank = g.trusts[0], p = g.p;\n" +
"  g.log = function () { }; p.x = m.x - 20; p.y = m.y; tank.x = m.x + 20; tank.y = m.y; p.tgt = m;\n" +
"  g.addHate(m, p, 50); g.addHate(m, tank, 900);\n" +
"  g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(m.tgt, tank, 'tank should hold the monster first');\n" +
"  assert(g.useAbil(p, 'provoke', m), 'player provoke should work'); g.step(0.1, { dx: 0, dy: 0 });\n" +
"  assert(g.eh(m, p.id) > g.eh(m, tank.id), 'player is top after Provoke'); assert.strictEqual(m.tgt, p, 'monster turns on the player');\n" +
"  for (var i = 0; i < 100; i++) g.step(0.1, { dx: 0, dy: 0 });\n" +
"  assert(m.hate[p.id] > 0 && (m.vol[p.id] || 0) < 1, 'burst has decayed, lasting enmity stays');\n" +
"  tank.cds = {}; tank.mp = tank.mmp; assert(g.useAbil(tank, 'flash', m), 'tank flash should work'); g.step(0.1, { dx: 0, dy: 0 });\n" +
"  assert.strictEqual(m.tgt, tank, 'monster turns on the Paladin after Flash'); console.log('provoke test OK');\n" +
"})();\n";
  return s.slice(0, i) + T + s.slice(i);
});

/* ---- data: ranger stance ---- */
ed('tools/build-assets.js', function (s) {
  s = must(s, "man[k] = { atk: c.atk, draw: c.draw,", "man[k] = { atk: c.atk, stance: c.stance || null, draw: c.draw,");
  s = must(s, "snd: 'bow', carry: 1,", "snd: 'bow', carry: 1, stance: { a: 'shoot', f: 3 },");
  return s;
});
ed('sprites.js', function (s) {
  s = must(s, "SP.sheets[k] = { atk: LPC_CHARS[k].atk,", "SP.sheets[k] = { atk: LPC_CHARS[k].atk, stance: LPC_CHARS[k].stance,");
  s = must(s, "    '+': ['00100', '00100', '11111', '00100', '00100'],", "    '+': ['00100', '00100', '11111', '00100', '00100'], 'N': ['01010', '11111', '01010', '11111', '01010'],");
  return s;
});

/* ---- renderer: big Provoke, orb, explosion; ranger stance and arrow ---- */
ed('render2d.js', function (s) {
  s = must(s, "var pend = [], lvs = [],", "var orbs = [], pend = [], lvs = [],");
  /* pounds: 3 hits */
  var a = s.indexOf("    if (o.pv) { o.pv.t += dt;"), b = s.indexOf("\n", a);
  s = s.slice(0, a) + "    if (o.pv) { o.pv.t += dt; if (o.pv.kind === 'provoke') [0.04, 0.22, 0.40].forEach(function (at, hi) { if (!o.pv['h' + hi] && o.pv.t >= at) { o.pv['h' + hi] = 1; burst(e.x, e.y, 26, 5, ['#ffffff', '#ffd060'], { sp: 34, up: 24, life: 0.25, s: 2 }); burst(e.x - 8, e.y + 2, 1, 4, ['#c8a870', '#a88858'], { sp: 40, up: 26, life: 0.45, s: 2, g: 60 }); burst(e.x + 8, e.y + 2, 1, 4, ['#c8a870', '#a88858'], { sp: 40, up: 26, life: 0.45, s: 2, g: 60 }); shake = Math.max(shake, 1.5); } }); if (o.pv.t >= o.pv.dur) o.pv = null; }" + s.slice(b);
  s = must(s, "if (o.pv.kind === 'provoke') { if (pu < 0.3) { a = 'walkw'; fr = 0; } else { a = 'spellcast'; fr = 3; } }", "if (o.pv.kind === 'provoke') { if (pu < 0.55) { a = 'walkw'; fr = 0; } else { a = 'spellcast'; fr = 3; } }");
  s = must(s, "if (qu < 0.3) { var bm = (qu > 0.04 && qu < 0.12) || (qu > 0.18 && qu < 0.26); psy = bm ? 0.93 : 1; dy += bm ? 1 : 0; fist = bm ? 2 : 1; } else { psx = psy = 1 + 0.08 * Math.min(1, (qu - 0.3) / 0.1); }", "if (qu < 0.55) { var bm = (qu > 0.04 && qu < 0.14) || (qu > 0.22 && qu < 0.32) || (qu > 0.40 && qu < 0.50); psy = bm ? 0.9 : 1; dy += bm ? 2 : 0; fist = bm ? 2 : 1; } else { psx = psy = 1 + 0.09 * Math.min(1, (qu - 0.55) / 0.1); }");
  s = must(s, "os.pv = { t: 0, dur: fl ? 0.6 : 0.8, kind: k };", "os.pv = { t: 0, dur: fl ? 0.6 : 1.3, kind: k };");
  /* provoke sequence: grow orb 0.55-0.85, launch with embers, big explosion at ~1.2 */
  var p1 = s.indexOf("      if (!fl) {\n        later(0.3,"), p2 = s.indexOf("      } else {\n        later(0.22,");
  if (p1 < 0 || p2 < 0) console.log('NO PROVOKE SEQ');
  else s = s.slice(0, p1) +
"      if (!fl) {\n" +
"        later(0.55, function () { orbs.push({ e: s, t: 0 }); shake = Math.max(shake, 1); });\n" +
"        later(0.85, function () {\n" +
"          orbs = orbs.filter(function (q) { return q.e !== s; }); burst(s.x, s.y, 28, 26, ['#ffb040', '#ff7a20', '#ffe090'], { sp: 110, up: 70, life: 0.6, s: 3 }); ring(s.x, s.y, 0, 6, 30, 0.35, '#ff7a20'); shake = Math.max(shake, 3);\n" +
"          proj(pos(s, 28), pos(d, 20), ['#a83008', '#ff7a20', '#ffd060'], 0.35, function () {\n" +
"            blob(d.x, d.y, 20, 14, 0.16, ['#ffffff', '#ffffff']); blob(d.x, d.y, 18, 34, 0.55, ['#ffe8b0', '#ff9a30', '#d84a10']);\n" +
"            ring(d.x, d.y, 0, 6, 90, 0.7, '#ff5a10', { dash: 2 }); ring(d.x, d.y, 0, 3, 62, 0.6, '#ffb050'); ring(d.x, d.y, 0, 2, 40, 0.5, '#ffe090');\n" +
"            burst(d.x, d.y, 18, 44, ['#ff7a20', '#ffb040', '#ffe090', '#d84a10'], { sp: 170, up: 60, life: 0.7, s: 2, g: 60 });\n" +
"            burst(d.x, d.y, 16, 9, ['#c04010', '#ff6a20', '#8a2a0a'], { sp: 80, up: 150, life: 1.1, s: 4, g: 240 });\n" +
"            if (od) { od.oflash = 1.0; od.ofc = 'orange'; }\n" +
"            P({ x: d.x + 8, y: d.y, z: R3.headH(d) + 8, life: 1.1, sh: 'glyph', gl: '!', s: 3, col: '#ff7a20', vz: 10, gz: 0 }); P({ x: d.x - 10, y: d.y, z: R3.headH(d) + 4, life: 1.1, sh: 'glyph', gl: 'N', s: 3, col: '#ff3020', vz: 8, gz: 0 }); shake = Math.max(shake, 10);\n" +
"          }, 2);\n" +
"        });\n" + s.slice(p2);
  s = must(s, "function proj(a, b, cols, life, done, sz) { projs.push({ a: a, b: b, life: life, t: 0, cols: cols, done: done, sz: sz || 1 }); }", "function proj(a, b, cols, life, done, sz, arrow) { projs.push({ a: a, b: b, life: life, t: 0, cols: cols, done: done, sz: sz || 1, arrow: arrow }); }");
  /* monsters glow orange (pulsing) after a provoke */
  s = must(s, "(o.oflash > 0 && Math.floor(o.oflash * 20) % 2 === 0 ? o.ofc : null);", "(o.oflash > 0 ? (o.ofc === 'orange' ? 'rgba(255,120,20,' + ((0.22 + 0.3 * Math.abs(Math.sin(o.oflash * 11))) * Math.min(1, o.oflash * 2.2)).toFixed(2) + ')' : (Math.floor(o.oflash * 20) % 2 === 0 ? o.ofc : null)) : null);");
  /* orbs: grow, pulse, crackle */
  s = must(s, "    for (i = pend.length - 1; i >= 0; i--)", "    for (i = orbs.length - 1; i >= 0; i--) { var ob = orbs[i]; ob.t += dt; if (ob.t > 0.7) { orbs.splice(i, 1); continue; } for (var cq = 0; cq < 2; cq++) P({ x: ob.e.x + (rnd() - 0.5) * 26, y: ob.e.y + (rnd() - 0.5) * 8, z: 28 + (rnd() - 0.5) * 26, vz: rnd() * 30, gz: 0, life: 0.22, col: pick(['#fff0b0', '#ffb040', '#ff7a20']), s: 2, sh: rnd() < 0.3 ? 'star' : 'sq' }); }\n    for (i = pend.length - 1; i >= 0; i--)");
  s = must(s, "    projs.forEach(function (q) {", "    orbs.forEach(function (ob) { var r = 3 + 11 * Math.min(1, ob.t / 0.3), pu = 1 + 0.12 * Math.sin(ob.t * 50), x = ob.e.x - cam.x, y = ob.e.y - cam.y - 28; ctx.globalAlpha = 0.28; disc(x, y, r * 1.9, r * 1.9, '#ff7a20'); ctx.globalAlpha = 1; disc(x, y, r * pu, r * pu, '#d84a10'); disc(x, y, r * 0.8 * pu, r * 0.8 * pu, '#ff9a30'); disc(x, y, r * 0.5, r * 0.5, '#ffd060'); disc(x, y, r * 0.22, r * 0.22, '#fff4c0'); });\n    projs.forEach(function (q) {\n      if (q.arrow) { var ddx = q.b.x - q.a.x, ddy = (q.b.y - q.a.y) - (q.b.z - q.a.z), an = Math.atan2(ddy, ddx), c = Math.cos(an), sn = Math.sin(an), ax = q.cx - cam.x, ay = q.cy - cam.y - q.cz; for (var ai = -7; ai <= 7; ai++) { ctx.fillStyle = ai > 5 ? '#d8d8e0' : '#e8d8b0'; ctx.fillRect(Math.round(ax + c * ai), Math.round(ay + sn * ai), ai > 5 ? 2 : 1, ai > 5 ? 2 : 1); } ctx.fillStyle = '#c04a3a'; ctx.fillRect(Math.round(ax - c * 8 - sn * 1.5), Math.round(ay - sn * 8 + c * 1.5), 2, 2); ctx.fillRect(Math.round(ax - c * 8 + sn * 1.5), Math.round(ay - sn * 8 - c * 1.5), 2, 2); return; }");
  s = must(s, "var q = projs[i]; q.t += dt; var u = Math.min(1, q.t / q.life), x = q.a.x + (q.b.x - q.a.x) * u, y = q.a.y + (q.b.y - q.a.y) * u, z = q.a.z + (q.b.z - q.a.z) * u + Math.sin(u * 3.14) * 10; q.cx = x; q.cy = y; q.cz = z; P(", "var q = projs[i]; q.t += dt; var u = Math.min(1, q.t / q.life), x = q.a.x + (q.b.x - q.a.x) * u, y = q.a.y + (q.b.y - q.a.y) * u, z = q.a.z + (q.b.z - q.a.z) * u + (q.arrow ? 0 : Math.sin(u * 3.14) * 10); q.cx = x; q.cy = y; q.cz = z; if (!q.arrow) P(");
  /* ranger: arrow leaves at the release frame and flies straight; longer shoot cycle; ready stance */
  s = must(s, "else if (k === 'arrow') proj(pos(s, 26), pos(d, 18), ['#e8d8b0', '#ffffff'], 0.16, function () { });", "else if (k === 'arrow') later(0.4, function () { proj(pos(s, 24), pos(d, 20), ['#e8d8b0'], 0.16, function () { burst(d.x, d.y, 20, 6, ['#ffffff', '#ffe890'], { sp: 60, up: 30, life: 0.25, s: 2, sh: 'star' }); }, 1, true); });");
  s = must(s, "os.atk = os.atkDur = s.isPlayer || s.tid === 'tank' || s.team === 'm' ? 0.42 : 0.5;", "os.atk = os.atkDur = s.ranged ? 0.72 : (s.isPlayer || s.tid === 'tank' || s.team === 'm' ? 0.42 : 0.5);");
  s = must(s, "else if (mode === 'engaged') { a = 'walkw'; if (o.mv) fr = 1 + (Math.floor(o.ph) % 8); else bob = Math.floor(g.t * 2.6 + o.st) % 2; }", "else if (mode === 'engaged') { if (sh.stance && !o.mv) { a = sh.stance.a; fr = sh.stance.f; } else { a = 'walkw'; if (o.mv) fr = 1 + (Math.floor(o.ph) % 8); else bob = Math.floor(g.t * 2.6 + o.st) % 2; } }");
  return s;
});

/* ---- sound: longer Provoke with a deep boom ---- */
ed('audio.js', function (s) {
  var a = s.indexOf("    provoke: function (t) {"), b = s.indexOf("    flash: function (t)");
  if (a < 0 || b < 0) { console.log('NO PROVOKE SOUND'); return s; }
  return s.slice(0, a) +
"    provoke: function (t) {\n" +
"      [0.08, 0.26, 0.44].forEach(function (d) { tone(88, t + d, 0.16, 'sine', 0.6, 48); noise(t + d, 0.07, 0.2, 'lowpass', 380); });\n" +
"      shout(t + 0.58); for (var i = 0; i < 9; i++) noise(t + 0.6 + i * 0.033, 0.03, 0.1, 'highpass', 4500);\n" +
"      tone(160, t + 0.58, 0.3, 'sine', 0.1, 420); noise(t + 0.86, 0.36, 0.26, 'bandpass', 400, 2800);\n" +
"      tone(70, t + 1.2, 0.95, 'sine', 0.75, 28); noise(t + 1.2, 0.6, 0.4, 'lowpass', 320, 90); noise(t + 1.2, 0.25, 0.24, 'bandpass', 1500, 300); tone(1400, t + 1.21, 0.12, 'square', 0.05, 500);\n" +
"    },\n" + s.slice(b);
});

/* ---- UI: target window shows who holds enmity ---- */
ed('game.js', function (s) {
  var a = s.indexOf("  function enmity(m) {"), b = s.indexOf("  /* music follows");
  if (a < 0 || b < 0) { console.log('NO ENMITY FN'); return s; }
  s = s.slice(0, a) +
"  function enmity(m) {\n" +
"    var top = 0, holder = null, mine = g.eh(m, g.p.id);\n" +
"    g.party().forEach(function (e) { var h = g.eh(m, e.id); if (h > top) { top = h; holder = e; } });\n" +
"    if (!top) return 'none';\n" +
"    if (holder === g.p) return 'TOP (it hunts you)';\n" +
"    return Math.round(mine / top * 100) + '% of top (' + holder.name.split(' ')[0] + ' has it)';\n" +
"  }\n" + s.slice(b);
  s = must(s, "if (shot === 'party' || shot === 'levelup' || shot === 'provoke') shotScript2();", "if (shot === 'party' || shot === 'levelup' || shot === 'provoke') shotScript2();");
  s = must(s, "(shot === 'provoke' && shotN === 40)", "(shot === 'provoke' && shotN === 62)");
  return s;
});
console.log('tuned');
