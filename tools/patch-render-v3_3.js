/* one-off patch used while building v3.3 (engage stance, lock-on, level-up effects); kept for reference */
var fs = require('fs');
var s = fs.readFileSync('render2d.js', 'utf8');
function must(a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return; } s = s.split(a).join(b); }

must("var g, ctx, W, H,", "var lvs = [], g, ctx, W, H,");
must("st: Math.random() * 3 }; return o; }", "st: Math.random() * 3, mode: 'sheathed', mt: 0, lv: 0, lvTot: 1 }; return o; }");
must("o.rel = Math.max(0, o.rel - dt);\n", "o.rel = Math.max(0, o.rel - dt); o.lv = Math.max(0, o.lv - dt);\n    if (e.team !== 'm') {\n      var engNow = !e.dead && (e.isPlayer ? e.engaged : !!e.tgtv), sd = SP.sheets[key(e)];\n      if (engNow && (o.mode === 'sheathed' || o.mode === 'sheathing')) { o.mode = 'drawing'; o.mt = 0; if (window.Snd && sd && (e.isPlayer || Math.hypot(e.x - g.p.x, e.y - g.p.y) < 320)) Snd.play('draw' + sd.snd); }\n      else if (!engNow && (o.mode === 'engaged' || o.mode === 'drawing')) { o.mode = 'sheathing'; o.mt = 0; if (window.Snd && (e.isPlayer || Math.hypot(e.x - g.p.x, e.y - g.p.y) < 320)) Snd.play('sheathe'); }\n      o.mt += dt; if (o.mode === 'drawing' && o.mt >= 0.4) o.mode = 'engaged'; if (o.mode === 'sheathing' && o.mt >= 0.35) o.mode = 'sheathed';\n    }\n");

/* drawChar: weapon draw, stance, sheathe, level flash, staff glow */
var i = s.indexOf("  function drawChar(o, x, y) {"), j = s.indexOf("  function drawMon");
var DC = "  var TIP = [[9, -47], [-15, -44], [-13, -44], [15, -44]];\n" +
"  function drawChar(o, x, y) {\n" +
"    var e = o.e, sh = SP.sheets[key(e)]; if (!sh) return; var a = 'walk', fr = 0, bob = 0, mode = o.mode, an;\n" +
"    if (e.dead) { a = 'hurt'; fr = 5; }\n" +
"    else if (o.hurt > 0) { a = 'hurt'; fr = Math.min(5, Math.floor((1 - o.hurt / 0.35) * 6)); }\n" +
"    else if (o.atk > 0) { a = sh.atk; fr = Math.min(SP.FR[a] - 1, Math.floor((1 - o.atk / o.atkDur) * SP.FR[a])); }\n" +
"    else if (e.cast) { a = 'spellcast'; fr = Math.min(6, Math.max(0, Math.floor((1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast) * 7))); }\n" +
"    else if (o.cast > 0) { a = 'spellcast'; fr = Math.min(6, Math.floor((1 - o.cast / o.castDur) * 7)); }\n" +
"    else if (o.rel > 0) { a = 'spellcast'; fr = 5 + (o.rel < 0.17 ? 1 : 0); }\n" +
"    else if (mode === 'drawing' || mode === 'sheathing') { var d = sh.draw, u = mode === 'drawing' ? o.mt / 0.4 : 1 - o.mt / 0.35; u = Math.max(0, Math.min(0.999, u)); a = d.a; fr = d.f0 + Math.floor(u * (d.f1 - d.f0 + 1)); }\n" +
"    else if (mode === 'engaged') { a = 'walkw'; if (o.mv) fr = 1 + (Math.floor(o.ph) % 8); else bob = Math.floor(g.t * 2.6 + o.st) % 2; }\n" +
"    else if (o.mv) fr = 1 + (Math.floor(o.ph) % 8);\n" +
"    an = sh[a] || sh.walk; fr = Math.min(fr, an.n - 1);\n" +
"    var F = an.F, row = a === 'hurt' ? 0 : o.dir, dx = Math.round(x - F / 2), dy = Math.round(y - (F / 2 + 25)) + bob;\n" +
"    shadow(Math.round(x), Math.round(y) - 1, 11);\n" +
"    if (e.dead) ctx.globalAlpha = Math.max(0, 1 - o.dead / 1.0);\n" +
"    ctx.drawImage(an.c, fr * F, row * F, F, F, dx, dy, F, F);\n" +
"    if (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0 && !e.dead) tint(an.c, fr * F, row * F, F, F, dx, dy, 'rgba(255,60,60,0.55)');\n" +
"    else if (o.lv > 0) { var ph = ((o.lvTot - o.lv) % (o.lvTot / 3)) / (o.lvTot / 3), al = (ph < 0.5 ? ph : 1 - ph) * 1.7; tint(an.c, fr * F, row * F, F, F, dx, dy, 'rgba(255,240,170,' + al.toFixed(2) + ')'); }\n" +
"    ctx.globalAlpha = 1;\n" +
"    if (sh.glow && !e.dead && (mode === 'engaged' || mode === 'drawing')) { var tp = TIP[o.dir], gx = Math.round(x + tp[0]), gy = Math.round(y + tp[1] + bob), pu = 1 + Math.sin(g.t * 7 + o.st) * 0.5; ctx.globalAlpha = 0.28; disc(gx, gy, 5 + pu, 5 + pu, sh.glow); ctx.globalAlpha = 0.6; disc(gx, gy, 3, 3, sh.glow); ctx.globalAlpha = 1; disc(gx, gy, 1, 1, '#ffffff'); }\n" +
"  }\n";
s = s.slice(0, i) + DC + s.slice(j);

/* target ring: white when only targeted, red lock-on when engaged */
must("if (t && !t.dead) dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, p.engaged ? '#ff4040' : '#ffe040', 28, g.t * 2, true);",
  "if (t && !t.dead) { if (p.engaged) { dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, '#ff3030', 30, g.t * 2, false); dotRing(t.x, t.y, 0, t.r + 14, 0.55, '#ff8a60', 24, -g.t * 1.5, true); } else dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, '#ffffff', 28, g.t * 2, true); }");
must("    drawFx();\n    ctx.restore();",
  "    if (p.engaged && t && !t.dead) { var ax = Math.round(t.x - cx), ay = Math.round(t.y - cy - R3.headH(t) - 14 + Math.sin(g.t * 6) * 3); for (var q = 0; q < 8; q++) { ctx.fillStyle = '#300808'; ctx.fillRect(ax - (8 - q) - 1, ay + q, (8 - q) * 2 + 3, 1); } for (var q2 = 0; q2 < 7; q2++) { ctx.fillStyle = q2 < 2 ? '#ff7050' : '#ff2020'; ctx.fillRect(ax - (7 - q2), ay + q2 + 1, (7 - q2) * 2 + 1, 1); } }\n    drawLv(cx, cy);\n    drawFx();\n    ctx.restore();");

/* level-up: golden pillar, spiraling sparkles, ring burst */
must("  function stepFx(dt) {", "  function drawLv(cx, cy) {\n    lvs.forEach(function (l) {\n      var e = l.e, u = l.t / l.life, x = Math.round(e.x - cx), y = Math.round(e.y - cy), sm = l.small, H = (sm ? 70 : 140) * Math.min(1, l.t / 0.45), w = (sm ? 10 : 20) * (1 - u * 0.45), al = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, i;\n      ctx.globalAlpha = 0.25 * al; disc(x, y, w * 1.1, w * 0.5, '#ffe890');\n      for (i = 0; i < H; i += 2) { var f = 1 - i / (H + 20); ctx.globalAlpha = 0.5 * al * f; ctx.fillStyle = '#ffd860'; ctx.fillRect(x - w, y - i, w * 2, 2); ctx.globalAlpha = 0.7 * al * f; ctx.fillStyle = '#fff8d0'; ctx.fillRect(x - w / 2, y - i, w, 2); }\n      ctx.globalAlpha = al;\n      for (i = 0; i < (sm ? 8 : 18); i++) { var hh = ((l.t * 60 + i * 17) % (sm ? 70 : 140)), ang = l.t * 7 + i * 0.9, r = (sm ? 8 : 15) * (1 - hh / 190) + 3, px = x + Math.cos(ang) * r, py = y - hh + Math.sin(ang) * r * 0.4; ctx.fillStyle = i % 3 ? '#ffffff' : '#ffd860'; ctx.fillRect(Math.round(px), Math.round(py), 2, 2); if (i % 4 === 0) { ctx.fillRect(Math.round(px) - 1, Math.round(py) + 1 - 1, 4, 1); ctx.fillRect(Math.round(px), Math.round(py) - 1, 1, 4); } }\n      ctx.globalAlpha = 1;\n    });\n  }\n  function stepFx(dt) {");
must("    shake = Math.max(0, shake - dt * 14);\n  }", "    for (i = lvs.length - 1; i >= 0; i--) { var l = lvs[i]; l.t += dt; if (!l.ring && l.t >= (l.small ? 0.5 : 1.0)) { l.ring = true; ring(l.e.x, l.e.y, 0, 6, l.small ? 44 : 100, 0.9, '#ffe060'); ring(l.e.x, l.e.y, 4, 4, l.small ? 30 : 70, 0.8, '#fff4b0'); burst(l.e.x, l.e.y, 14, l.small ? 12 : 30, ['#ffe060', '#fff4b0', '#ffffff'], { sp: l.small ? 60 : 110, up: 70, life: 0.9, s: 2, sh: 'star' }); if (!l.small) shake = Math.max(shake, 3); } if (l.t >= l.life) lvs.splice(i, 1); }\n    shake = Math.max(0, shake - dt * 14);\n  }");

/* events */
must("if (os && (k in CAST_COL || k === 'provoke' || k === 'berserk' || k === 'sneak' || k === 'steal')) { os.rel = 0.34; if (k === 'provoke' || k === 'berserk' || k === 'sneak' || k === 'steal') {",
  "if (os && (k in CAST_COL || k === 'provoke' || k === 'flash' || k === 'shieldbash' || k === 'sentinel' || k === 'berserk' || k === 'sneak' || k === 'steal')) { os.rel = 0.34; if (k !== 'fire' && k !== 'blizzard' && k !== 'cure' && k !== 'protect' && k !== 'sleep') {");
must("else if (k === 'provoke') {", "else if (k === 'provoke' || k === 'flash') {");
must("    else if (k === 'berserk')", "    else if (k === 'arrow') proj(pos(s, 26), pos(d, 18), ['#e8d8b0', '#ffffff'], 0.16, function () { });\n    else if (k === 'shieldbash') { burst(d.x, d.y, 20, 14, ['#ffffff', '#ffe060', '#9fd0ff'], { sp: 80, up: 50, life: 0.5, s: 2, sh: 'star' }); ring(d.x, d.y, 0, 4, 26, 0.4, '#ffe060'); P({ x: d.x, y: d.y, z: 52, life: 0.8, sh: 'glyph', gl: '*', s: 3, col: '#ffe060', vz: 10 }); shake = Math.max(shake, 2); }\n    else if (k === 'sentinel') { ring(s.x, s.y, 0, 12, 12, 1.0, '#9fd0ff', { rise: 44 }); ring(s.x, s.y, 0, 16, 16, 1.0, '#e0f4ff', { rise: 22 }); P({ x: s.x, y: s.y, z: 58, life: 1.0, sh: 'glyph', gl: 'D', s: 2, col: '#9fd0ff', vz: 6 }); }\n    else if (k === 'levelup') { var sm = !!(e.x && e.x.small); lvs.push({ e: s, t: 0, life: sm ? 1.4 : 2.6, small: sm, ring: false }); if (os) { os.lv = sm ? 0.6 : 1.2; os.lvTot = os.lv; } }\n    else if (k === 'berserk')");
fs.writeFileSync('render2d.js', s);
console.log('render patched');
