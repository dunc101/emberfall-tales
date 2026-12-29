/* v4 phase 2: zone-aware renderer (terrain per zone, town buildings, NPCs, zone lines) */
var fs = require('fs');
var s = fs.readFileSync('render2d.js', 'utf8');
function must(a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return; } s = s.split(a).join(b); }

/* scenery per zone */
var i = s.indexOf("  /* ---------- scenery ---------- */"), j = s.indexOf("  function drawTent(x, y) {");
s = s.slice(0, i) +
"  /* ---------- scenery (built once per zone) ---------- */\n" +
"  var zscen = {}, curZ = null, gfx = null, curId = null;\n" +
"  function buildScenery(Z) {\n" +
"    var sd = 99 + Z.W; function r() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }\n" +
"    var list = [], P = Z.pond, area = Z.W * Z.H / 3.4e6, bio = Z.biome, SPOTS = [];\n" +
"    if (bio === 'town') {\n" +
"      [[560, 540], [840, 540], [560, 640], [840, 640], [620, 420], [780, 420], [700, 800], [700, 460], [330, 560], [1070, 560]].forEach(function (p) { list.push({ k: 'deco', d: 'lamp', x: p[0], y: p[1] }); });\n" +
"      [[360, 360, 'crate'], [380, 366, 'barrel'], [1070, 440, 'barrel'], [1090, 446, 'crate'], [330, 720, 'crate'], [310, 726, 'barrel'], [940, 460, 'sign'], [250, 500, 'sign'], [560, 700, 'crate'], [630, 925, 'banner'], [770, 925, 'banner'], [630, 70, 'banner'], [770, 70, 'banner']].forEach(function (p) { list.push({ k: 'deco', d: p[2], x: p[0], y: p[1] }); });\n" +
"      return list;\n" +
"    }\n" +
"    (Z.mobs || []).forEach(function (m) { SPOTS = SPOTS.concat(m.spots || []); });\n" +
"    function ok(x, y) {\n" +
"      if (SP.pdist(Z, x, y) < 24) return false;\n" +
"      if (P) { var a = (x - P.x) / (P.rx + 30), b = (y - P.y) / (P.ry + 22); if (a * a + b * b < 1) return false; }\n" +
"      for (var q = 0; q < SPOTS.length; q++) if (Math.hypot(x - SPOTS[q][0], y - SPOTS[q][1]) < 55) return false;\n" +
"      for (var l = 0; l < (Z.lines || []).length; l++) { var L = Z.lines[l]; if (x > L.x - 70 && x < L.x + L.w + 70 && y > L.y - 70 && y < L.y + L.h + 70) return false; }\n" +
"      return true;\n" +
"    }\n" +
"    var dens = bio === 'forest' ? 1.7 : bio === 'scorch' ? 0.5 : 1, S0 = Z.scorch;\n" +
"    for (var n = 0; n < 1100 * area * dens && list.length < 340 * area * dens; n++) {\n" +
"      var x = 20 + r() * (Z.W - 40), y = 50 + r() * (Z.H - 50), edge = x < 60 || x > Z.W - 60 || y > Z.H - 60, dead = bio === 'scorch' || (S0 && Math.pow((x - S0.x) / S0.rx, 2) + Math.pow((y - S0.y) / S0.ry, 2) < 1);\n" +
"      if (!ok(x, y)) continue; if (bio !== 'forest' && !edge && !dead && r() < 0.45) continue; if (dead && r() < (bio === 'scorch' ? 0.75 : 0.6)) continue;\n" +
"      list.push({ k: 'tree', i: dead ? 3 : bio === 'forest' ? (r() < 0.15 ? 2 : r() < 0.6 ? 0 : 1) : (r() < 0.2 ? 2 : (r() < 0.5 ? 0 : 1)), x: x, y: y });\n" +
"    }\n" +
"    for (var q2 = 0; q2 < 320 * area * (bio === 'scorch' ? 2.5 : 1) && list.length < 600 * area * dens; q2++) { var rx = 20 + r() * (Z.W - 40), ry = 50 + r() * (Z.H - 50); if (ok(rx, ry)) list.push({ k: 'rock', i: r() < 0.5 ? 0 : 1, x: rx, y: ry }); }\n" +
"    return list;\n" +
"  }\n" + s.slice(j);

/* init / zone switch / clamp / pick */
must("SP.pathDist = SP.pathDist || function () { return 999; };\n    SP.load(function () { buildScenery(); R3.ready = true;", "SP.load(function () { R3.setZone(); R3.ready = true;");
must("  R3.whenReady = function", "  R3.setZone = function () { curZ = g.Z; curId = g.zoneId; gfx = SP.gfx(curZ); scen = zscen[curId] || (zscen[curId] = buildScenery(curZ)); parts.length = 0; rings.length = 0; blobs.length = 0; projs.length = 0; pend.length = 0; ents = {}; cam.x = g.p.x - W / 2; cam.y = g.p.y - H / 2; clampCam(); };\n  R3.whenReady = function");
must("function clampCam() { cam.x = Math.max(0, Math.min(ED.W - W, cam.x)); cam.y = Math.max(0, Math.min(ED.H - H, cam.y)); }", "function clampCam() { var Z = curZ || g.Z; cam.x = Math.max(0, Math.min(Z.W - W, cam.x)); cam.y = Math.max(0, Math.min(Z.H - H, cam.y)); }");
must("    if (best) return { mon: best };\n", "    if (best) return { mon: best };\n    var nb = null, nd = 1e9; g.npcs.forEach(function (n) { if (Math.abs(wx - n.x) < 16 && wy > n.y - 54 && wy < n.y + 8) { var d = Math.hypot(wx - n.x, wy - n.y + 24); if (d < nd) { nd = d; nb = n; } } });\n    if (nb) return { npc: nb };\n");

/* entities: NPCs, facing, sprite key */
must("function key(e) { return e.isPlayer ? g.sv.main : e.team === 'm' ? e.kind : e.tid; }", "function key(e) { return e.isPlayer ? g.sv.main : e.team === 'm' ? e.kind : e.team === 'n' ? e.spr : e.tid; }");
must("    if (e.dead) o.dead += dt; else o.dead = 0;\n", "    if (e.team === 'n') { if (o.mv) o.dir = dirOf(o.mdir[0], o.mdir[1]); else if (e.fdir != null) o.dir = e.fdir; }\n    if (e.dead) o.dead += dt; else o.dead = 0;\n");

/* frame: zone switch, drawing */
must("    var p = g.p, all = [p].concat(g.trusts, g.mons), live = {};", "    if (g.zoneId !== curId) R3.setZone();\n    var Z = curZ, p = g.p, all = [p].concat(g.trusts, g.mons, g.npcs), live = {};");
must("    ctx.drawImage(SP.ground, cx, cy, W, H, 0, 0, W, H);\n    var P0 = ED.pond; ctx.drawImage(SP.water[Math.floor(g.t * 1.6) % 2], Math.round(P0.x - P0.rx - cx), Math.round(P0.y - P0.ry - cy));\n    /* camp ring + ground marks */\n    dotRing(ED.camp.x, ED.camp.y, 0, ED.camp.r, 1, '#ffd890', 70, 0, true);\n",
  "    ctx.drawImage(gfx.ground, cx, cy, W, H, 0, 0, W, H);\n    if (Z.pond && gfx.water) { var P0 = Z.pond; ctx.drawImage(gfx.water[Math.floor(g.t * 1.6) % 2], Math.round(P0.x - P0.rx - cx), Math.round(P0.y - P0.ry - cy)); }\n    drawLines(Z, cx, cy);\n");
must("    list.push({ y: ED.camp.y + 6, tent: 1 });\n", "    (Z.buildings || []).forEach(function (b) { if (b.x + b.w > vx0 && b.x < vx1 && b.y > vy0 && b.y - b.h < vy1) list.push({ y: b.y, b: b }); });\n    if (Z.fountain) { list.push({ y: Z.fountain.y + 24, fo: 1 }); if (!frozen && rnd() < 0.6) P({ x: Z.fountain.x + (rnd() - 0.5) * 6, y: Z.fountain.y, z: 52, vx: (rnd() - 0.5) * 36, vz: 30, gz: 130, life: 0.7, col: '#b0d8ff', s: 2 }); }\n");
must("if (it.tent) { drawTent(ED.camp.x - 28 - cx, ED.camp.y + 6 - cy); fire(ED.camp.x + 38 - cx, ED.camp.y + 20 - cy, g.t); return; }\n      if (it.s) { var s = it.s, img = s.k === 'tree' ? SP.tree[s.i] : SP.rock[s.i];",
  "if (it.b) { var bi = SP.building(it.b); ctx.drawImage(bi, Math.round(it.b.x - cx - 1), Math.round(it.b.y - cy - it.b.h - 1)); return; }\n      if (it.fo) { var fi = fountainImg(Math.floor(g.t * 2) % 2); ctx.drawImage(fi, Math.round(Z.fountain.x - cx - 48), Math.round(Z.fountain.y - cy - 62)); return; }\n      if (it.s) { var s = it.s, img = s.k === 'tree' ? SP.tree[s.i] : s.k === 'deco' ? SP.deco(s.d) : SP.rock[s.i];");
must("var e = it.o.e, x = e.x - cx, y = e.y - cy; if (e.team === 'm') drawMon(it.o, x, y); else drawChar(it.o, x, y);", "var e = it.o.e, x = e.x - cx, y = e.y - cy; if (e.team === 'm') drawMon(it.o, x, y); else drawChar(it.o, x, y);");
must("  R3.frame = function (dt, frozen, skip) {", "  var fimg = [];\n  function fountainImg(f) { return fimg[f] || (fimg[f] = SP.fountain(f)); }\n  /* glowing chevrons mark the way out of a zone */\n  function drawLines(Z, cx, cy) {\n    (Z.lines || []).forEach(function (L) {\n      var x = L.x - cx, y = L.y - cy, dirx = L.x < 60 ? -1 : (L.x + L.w > Z.W - 60 ? 1 : 0), diry = L.y < 60 ? -1 : (L.y + L.h > Z.H - 60 ? 1 : 0); if (x > W || y > H || x + L.w < 0 || y + L.h < 0) return;\n      ctx.globalAlpha = 0.16 + 0.1 * Math.sin(g.t * 4); ctx.fillStyle = '#ffd860'; ctx.fillRect(x, y, L.w, L.h);\n      for (var k = 0; k < 3; k++) { var ph = ((g.t * 1.5 + k / 3) % 1), px = x + L.w / 2 + dirx * (ph - 0.5) * 24, py = y + L.h / 2 + diry * (ph - 0.5) * 24; ctx.globalAlpha = Math.sin(ph * 3.14) * 0.9; ctx.fillStyle = '#fff0b0'; for (var q = 0; q < 6; q++) { if (diry) ctx.fillRect(Math.round(px - 7 + q), Math.round(py + diry * (q < 3 ? q : 6 - q) * -1), 2, 3); else ctx.fillRect(Math.round(px + dirx * -((q < 3 ? q : 6 - q))), Math.round(py - 7 + q * 2), 3, 2); } }\n      ctx.globalAlpha = 1;\n    });\n  }\n  R3.frame = function (dt, frozen, skip) {");
fs.writeFileSync('render2d.js', s);
console.log('render patched (phase 2)');
