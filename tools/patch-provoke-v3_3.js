/* one-off patch used while building v3.3 (Provoke / Flash animation, lighter battle music); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('core.js', function (s) {
  return must(s, "dst.hate[src.id] = top + 200; this.log(nm + ' provoke' + (src.isPlayer ? '' : 's') + ' the ' + dst.name + '.', 'ws');",
    "dst.hate[src.id] = top + 200; this.log(nm + ' ' + (id === 'flash' ? (src.isPlayer ? 'flash' : 'flashes') : (src.isPlayer ? 'provoke' : 'provokes')) + ' the ' + dst.name + '!', 'prov');");
});
ed('style.css', function (s) { return s + "#log div.l-prov { color: #ff9a3c; font-weight: 600; }\n"; });

ed('audio.js', function (s) {
  s = must(s, "    provoke: function (t) { tone(110, t, 0.28, 'sine', 0.45, 50); tone(220, t + 0.2, 0.35, 'sawtooth', 0.12, 150); tone(110, t + 0.22, 0.28, 'sine', 0.4, 50); noise(t, 0.2, 0.15, 'lowpass', 700); },",
    "    /* Provoke: two chest thumps, a deep synth shout, an orb whoosh, then the impact (timed to the animation) */\n" +
    "    provoke: function (t) {\n" +
    "      tone(95, t + 0.08, 0.14, 'sine', 0.5, 55); noise(t + 0.08, 0.06, 0.16, 'lowpass', 400); tone(90, t + 0.22, 0.14, 'sine', 0.5, 52); noise(t + 0.22, 0.06, 0.16, 'lowpass', 400);\n" +
    "      shout(t + 0.32); noise(t + 0.42, 0.34, 0.2, 'bandpass', 500, 2600);\n" +
    "      tone(110, t + 0.76, 0.3, 'sine', 0.5, 45); noise(t + 0.76, 0.18, 0.28, 'bandpass', 1400, 400); tone(1500, t + 0.77, 0.12, 'square', 0.05, 700);\n" +
    "    },\n" +
    "    flash: function (t) { tone(1400, t + 0.2, 0.3, 'triangle', 0.08, 2800); noise(t + 0.2, 0.3, 0.22, 'highpass', 3000, 8000); tone(2093, t + 0.5, 0.5, 'sine', 0.06); tone(2637, t + 0.55, 0.5, 'sine', 0.04); },");
  s = must(s, "  S.flash = S.provoke; S.sentinel = S.protect;", "  S.sentinel = S.protect;\n" +
    "  function shout(t) {\n" +
    "    var o = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();\n" +
    "    o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.4); f1.type = 'bandpass'; f1.frequency.value = 700; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 3;\n" +
    "    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);\n" +
    "    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.5); noise(t, 0.35, 0.12, 'bandpass', 900, 0);\n" +
    "  }");
  /* lighter battle music: one saw per ostinato note, boss hats on the eighths */
  s = must(s, "{ a: 0.004, r: 0.04, lp: o > 1 ? 1700 : 1150 }); nt(trk, 'triangle', fq(n - 12), t, sd * 0.42, 0.08, { a: 0.004, r: 0.04 }); }", "{ a: 0.004, r: 0.04, lp: o > 1 ? 1700 : 1150 }); }");
  s = must(s, "nt(trk, 'sawtooth', fq(n), t, sd * 0.42, 0.065,", "nt(trk, 'sawtooth', fq(n), t, sd * 0.42, 0.09,");
  s = must(s, "hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], hv: 0.4 }", "hat: [0, 2, 4, 6, 8, 10, 12, 14], hv: 0.5 }");
  return s;
});

ed('sprites.js', function (s) { return s; });

ed('render2d.js', function (s) {
  s = must(s, "var lvs = [], g, ctx,", "var pend = [], lvs = [], g, ctx,");
  s = must(s, "mode: 'sheathed', mt: 0, lv: 0, lvTot: 1 }; return o; }", "mode: 'sheathed', mt: 0, lv: 0, lvTot: 1, pv: null, oflash: 0, ofc: null }; return o; }");
  s = must(s, "function proj(a, b, cols, life, done) { projs.push({ a: a, b: b, life: life, t: 0, cols: cols, done: done }); }", "function proj(a, b, cols, life, done, sz) { projs.push({ a: a, b: b, life: life, t: 0, cols: cols, done: done, sz: sz || 1 }); }\n  function later(sec, fn) { pend.push({ t: sec, fn: fn }); }");
  s = must(s, "var rr = 7 - k * 2; disc(q.cx - cam.x, q.cy - cam.y - q.cz, rr, rr, q.cols[k]);", "var rr = (7 - k * 2) * q.sz; disc(q.cx - cam.x, q.cy - cam.y - q.cz, rr, rr, q.cols[k]);");
  /* stepEnt: pose timer, fist-bump dust, orange flash timer */
  s = must(s, "o.rel = Math.max(0, o.rel - dt); o.lv = Math.max(0, o.lv - dt);", "o.rel = Math.max(0, o.rel - dt); o.lv = Math.max(0, o.lv - dt); o.oflash = Math.max(0, o.oflash - dt);\n    if (o.pv) { o.pv.t += dt; if (o.pv.kind === 'provoke') { if (!o.pv.h1 && o.pv.t >= 0.04) { o.pv.h1 = 1; burst(e.x, e.y, 26, 4, ['#ffffff', '#ffd060'], { sp: 30, up: 20, life: 0.25, s: 2 }); } if (!o.pv.h2 && o.pv.t >= 0.18) { o.pv.h2 = 1; burst(e.x, e.y, 26, 4, ['#ffffff', '#ffd060'], { sp: 30, up: 20, life: 0.25, s: 2 }); } } if (o.pv.t >= o.pv.dur) o.pv = null; }");
  s = must(s, "else if (o.atk > 0 || o.cast > 0 || o.rel > 0) fx = o.face;", "else if (o.atk > 0 || o.cast > 0 || o.rel > 0 || o.pv) fx = o.face;");
  /* drawChar: chest-pound / arms-out pose with squash, fists and stout scale */
  s = must(s, "    else if (o.atk > 0) { a = sh.atk;", "    else if (o.pv) { var pu = o.pv.t; if (o.pv.kind === 'provoke') { if (pu < 0.3) { a = 'walkw'; fr = 0; } else { a = 'spellcast'; fr = 3; } } else { a = 'spellcast'; fr = pu < 0.15 ? 2 : 3; } }\n    else if (o.atk > 0) { a = sh.atk;");
  s = must(s, "    ctx.drawImage(an.c, fr * F, row * F, F, F, dx, dy, F, F);\n    if (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0 && !e.dead) tint(",
    "    var psx = 1, psy = 1, fist = 0;\n    if (o.pv) { var qu = o.pv.t; if (o.pv.kind === 'provoke') { if (qu < 0.3) { var bm = (qu > 0.04 && qu < 0.12) || (qu > 0.18 && qu < 0.26); psy = bm ? 0.93 : 1; dy += bm ? 1 : 0; fist = bm ? 2 : 1; } else { psx = psy = 1 + 0.08 * Math.min(1, (qu - 0.3) / 0.1); } } else psx = psy = 1 + 0.05 * Math.min(1, qu / 0.2); }\n    if (psx !== 1 || psy !== 1) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(psx, psy); ctx.drawImage(an.c, fr * F, row * F, F, F, -F / 2, -(F / 2 + 25) + bob, F, F); ctx.restore(); }\n    else ctx.drawImage(an.c, fr * F, row * F, F, F, dx, dy, F, F);\n    if (fist) { var fxo = fist === 2 ? 3 : 10, fy = Math.round(y - 27 + (fist === 2 ? 1 : 3)); [-1, 1].forEach(function (sg) { var fx0 = Math.round(x + sg * fxo) - 2; ctx.fillStyle = '#2a1810'; ctx.fillRect(fx0 - 1, fy - 1, 6, 6); ctx.fillStyle = '#e8b890'; ctx.fillRect(fx0, fy, 4, 4); ctx.fillStyle = '#c89870'; ctx.fillRect(fx0, fy + 3, 4, 1); }); }\n    if (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0 && !e.dead) tint(");
  /* monsters: orange / white flash on provoke */
  s = must(s, "if (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0 && !e.dead) { tctx.clearRect(0, 0, 200, 200); tctx.globalCompositeOperation = 'source-over'; tctx.drawImage(c, 0, 0); tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = 'rgba(255,255,255,0.7)';",
    "var fc = (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0) ? 'rgba(255,255,255,0.7)' : (o.oflash > 0 && Math.floor(o.oflash * 20) % 2 === 0 ? o.ofc : null);\n    if (fc && !e.dead) { tctx.clearRect(0, 0, 200, 200); tctx.globalCompositeOperation = 'source-over'; tctx.drawImage(c, 0, 0); tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = fc;");
  /* events: no cast pose for provoke/flash; new orb / flash sequences */
  s = must(s, "if (k !== 'fire' && k !== 'blizzard' && k !== 'cure' && k !== 'protect' && k !== 'sleep') {", "if (k !== 'fire' && k !== 'blizzard' && k !== 'cure' && k !== 'protect' && k !== 'sleep' && k !== 'provoke' && k !== 'flash') {");
  var a = s.indexOf("    else if (k === 'provoke' || k === 'flash') {"), b = s.indexOf("    else if (k === 'arrow')");
  if (a < 0 || b < 0) console.log('NO PROVOKE BRANCH');
  else s = s.slice(0, a) +
"    else if (k === 'provoke' || k === 'flash') {\n" +
"      var fl = k === 'flash'; if (os) { os.pv = { t: 0, dur: fl ? 0.6 : 0.8, kind: k }; os.face = [d.x, d.y]; }\n" +
"      if (!fl) {\n" +
"        later(0.3, function () { blob(s.x, s.y, 26, 12, 0.2, ['#ffe090', '#ff8a20', '#c04010']); burst(s.x, s.y, 26, 10, ['#ffb040', '#ff7a20'], { sp: 40, up: 10, life: 0.25, s: 2, g: 0 }); shake = Math.max(shake, 1); });\n" +
"        later(0.42, function () { proj(pos(s, 28), pos(d, 20), ['#a83008', '#ff7a20', '#ffd060'], 0.35, function () {\n" +
"          ring(d.x, d.y, 0, 4, 50, 0.6, '#ff7a20'); ring(d.x, d.y, 0, 2, 34, 0.5, '#ffc070'); blob(d.x, d.y, 18, 18, 0.32, ['#ffe8b0', '#ff9a30', '#d84a10']); burst(d.x, d.y, 18, 18, ['#ff7a20', '#ffb040', '#ffe090'], { sp: 90, up: 70, life: 0.5, s: 2 });\n" +
"          if (od) { od.oflash = 0.4; od.ofc = 'rgba(255,140,30,0.65)'; } P({ x: d.x, y: d.y, z: R3.headH(d) + 8, life: 0.9, sh: 'glyph', gl: '!', s: 3, col: '#ff7a20', vz: 14, gz: 0 }); shake = Math.max(shake, 2);\n" +
"        }, 1.5); });\n" +
"      } else {\n" +
"        later(0.22, function () {\n" +
"          var dx0 = (os && os.dir === 3) ? 9 : -9;\n" +
"          blob(s.x + dx0, s.y, 26, 20, 0.35, ['#ffffff', '#fff0b0', '#ffd860']); burst(s.x + dx0, s.y, 26, 16, ['#ffffff', '#fff4b0'], { sp: 100, up: 15, life: 0.45, s: 2, sh: 'star' });\n" +
"          for (var i2 = 0; i2 < 12; i2++) P({ x: s.x + dx0, y: s.y, z: 26, vx: (d.x - s.x) * 2.4 + (rnd() - 0.5) * 30, vy: (d.y - s.y) * 1.2 + (rnd() - 0.5) * 20, vz: (rnd() - 0.3) * 20, gz: 0, life: 0.35, col: i2 % 2 ? '#ffffff' : '#ffe890', s: 2, sh: i2 % 3 ? 'sq' : 'star' });\n" +
"        });\n" +
"        later(0.4, function () { blob(d.x, d.y, 20, 20, 0.35, ['#ffffff', '#fff4c0']); burst(d.x, d.y, 22, 16, ['#ffffff', '#ffe890'], { sp: 80, up: 60, life: 0.6, s: 2, sh: 'star' }); ring(d.x, d.y, 0, 4, 34, 0.5, '#fff4b0'); if (od) { od.oflash = 0.4; od.ofc = 'rgba(255,255,230,0.75)'; } P({ x: d.x, y: d.y, z: R3.headH(d) + 8, life: 0.9, sh: 'glyph', gl: '*', s: 3, col: '#ffffff', vz: 12, gz: 0 }); });\n" +
"      }\n" +
"    }\n" + s.slice(b);
  s = must(s, "    for (i = lvs.length - 1; i >= 0; i--) { var l = lvs[i];", "    for (i = pend.length - 1; i >= 0; i--) { pend[i].t -= dt; if (pend[i].t <= 0) { var pf = pend[i].fn; pend.splice(i, 1); pf(); } }\n    for (i = lvs.length - 1; i >= 0; i--) { var l = lvs[i];");
  return s;
});

ed('game.js', function (s) {
  s = must(s, "if (shot === 'party' || shot === 'levelup') shotScript2();", "if (shot === 'party' || shot === 'levelup' || shot === 'provoke') shotScript2();");
  s = must(s, "if (shot === 'party') { g.engage(); p.dest = { x: m.x - 34, y: m.y + 12 }; } else { g.monDied(m); }", "if (shot === 'party') { g.engage(); p.dest = { x: m.x - 34, y: m.y + 12 }; } else if (shot === 'provoke') { g.trusts = []; p.x = m.x - 120; p.y = m.y + 10; g.setTarget(m); g.engage(); p.engaged = false; g.useAbil(p, 'provoke', m); } else { g.monDied(m); }");
  s = must(s, "|| (shot === 'levelup' && shotN === 30)) {", "|| (shot === 'levelup' && shotN === 30) || (shot === 'provoke' && shotN === 40)) {");
  return s;
});
console.log('provoke patched');
