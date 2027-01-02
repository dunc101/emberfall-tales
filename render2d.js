/* Emberfall Tales - 16-bit style 2D renderer (nearest-neighbor, internal 440x270 shown at 2x). Same API as the old 3D renderer. */
(function () {
  var ED = Emberfall.ED, S = 20, SC = 2, R3 = window.R3 = {};
  var orbs = [], pend = [], lvs = [], g, ctx, W, H, cam = { x: 0, y: 0 }, ents = {}, parts = [], rings = [], blobs = [], projs = [], arcs = [], scr = null, shake = 0, marker = null, scen = [], dustT = 0, tmp, tctx, lastT = 0;
  var rnd = Math.random, TAU = Math.PI * 2;
  function pick(a) { return Array.isArray(a) ? a[(rnd() * a.length) | 0] : a; }

  /* ---------- scenery (built once per zone) ---------- */
  var zscen = {}, curZ = null, gfx = null, curId = null;
  function buildScenery(Z) {
    var sd = 99 + Z.W; function r() { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
    var list = [], P = Z.pond, area = Z.W * Z.H / 3.4e6, bio = Z.biome, SPOTS = [];
    if (bio === 'town') {
      Z.props.forEach(function (p) { if (p[0] === 'fountainL') return; list.push({ k: 'deco', d: p[0] === 'stall' ? 'stall:' + p[4] : p[0], x: p[1], y: p[2] }); });
      Z.fences.forEach(function (f) {
        if (f[1] === f[3]) for (var x = Math.min(f[0], f[2]); x < Math.max(f[0], f[2]); x += 22) list.push({ k: 'deco', d: 'fenceh', x: x + 12, y: f[1] + 4 });
        else for (var y = Math.min(f[1], f[3]) + 14; y <= Math.max(f[1], f[3]); y += 20) list.push({ k: 'deco', d: 'fencev', x: f[0], y: y + 4 });
      });
      Z.buildings.forEach(function (b) { if (b.kind === 'tower') return; [[b.x - 4, b.y + 4], [b.x + b.w + 6, b.y + 3]].forEach(function (q) { if (Z.surf(q[0], q[1]) === 'grass' && r() < 0.8) list.push({ k: 'deco', d: 'bush', x: q[0], y: q[1] }); }); });
      function clear(x, y) {
        if (Z.surf(x, y) !== 'grass' || SP.pdist(Z, x, y) < 36) return false;
        if (Z.buildings.some(function (b) { return x > b.x - 30 && x < b.x + b.w + 30 && y > b.y - b.h - 14 && y < b.y + 36; })) return false;
        if (Z.props.some(function (p) { return Math.hypot(x - p[1], y - p[2]) < 40; }) || Z.npcs.some(function (n) { return Math.hypot(x - n.x, y - n.y) < 44; })) return false;
        if (Z.fences.some(function (f) { return x > Math.min(f[0], f[2]) - 24 && x < Math.max(f[0], f[2]) + 24 && y > Math.min(f[1], f[3]) - 22 && y < Math.max(f[1], f[3]) + 28; })) return false;
        if (Z.plots.some(function (q) { return x > q.x - 30 && x < q.x + q.w + 30 && y > q.y - 30 && y < q.y + q.h + 30; })) return false;
        return !Z.lines.some(function (l) { return x > l.x - 70 && x < l.x + l.w + 70 && y > l.y - 70 && y < l.y + l.h + 90; });
      }
      var woods = [[74, 74, 580, 290, 0.9], [1400, 74, 1726, 290, 0.5], [74, 1100, 380, 1226, 0.6], [1700 - 120, 1220 - 40, 1726, 1226, 0]];
      for (var n = 0; n < 2600 && list.length < 330; n++) {
        var x = 80 + r() * (Z.W - 160), y = 80 + r() * (Z.H - 160), pr = 0.07; woods.forEach(function (w) { if (x > w[0] && x < w[2] && y > w[1] && y < w[3]) pr = w[4]; });
        if (r() < pr && clear(x, y)) list.push({ k: 'tree', i: r() < 0.25 ? 2 : r() < 0.55 ? 0 : 1, x: x, y: y });
      }
      return list;
    }
    /* everything else: trees and rocks by biome, kept off roads, water, spawn spots, exits and the hub */
    var grid = {}; (Z.mobs || []).forEach(function (m) { (m.spots || []).forEach(function (p) { var k = (p[0] >> 6) + ',' + (p[1] >> 6); (grid[k] = grid[k] || []).push(p); }); });
    var lakes = Z.lakes || (P ? [P] : []), TR = { forest: [1.7, [0, 1, 2], 1], jungle: [2.2, [0, 1, 2], 1], plains: [1, [0, 1, 2], 0.55], farm: [0.35, [2], 0.55], moon: [1.1, [0, 1], 0.7], snow: [0.9, [0, 1], 0.6], swamp: [1.2, [2, 3], 0.7], desert: [0.22, [3], 1], coast: [0.16, [2], 1], scorch: [0.5, [3], 0.5], crown: [0.45, [3], 0.6], salt: [0, [], 1], cave: [0, [], 1], vault: [0, [], 1], citadel: [0, [], 1] }[bio] || [1, [0, 1, 2], 0.55], dens = TR[0], S0 = Z.scorch, hub = Z.hub;
    function ok(x, y) {
      if (SP.pdist(Z, x, y) < 24) return false;
      for (var k = 0; k < lakes.length; k++) { var a = (x - lakes[k].x) / (lakes[k].rx + 30), b = (y - lakes[k].y) / (lakes[k].ry + 22); if (a * a + b * b < 1) return false; }
      if (Z.sea && (Z.sea.side === 's' ? y > Z.H - Z.sea.depth - 130 : Z.sea.side === 'n' ? y < Z.sea.depth + 130 : Z.sea.side === 'e' ? x > Z.W - Z.sea.depth - 130 : x < Z.sea.depth + 130)) return false;
      if (hub && Math.hypot(x - hub.x, y - hub.y) < hub.r * 1.05) return false;
      if ((Z.solids || []).some(function (s) { return s.r !== undefined ? Math.hypot(x - s.cx, y - s.cy) < s.r + 50 : x > s.x - 50 && x < s.x + s.w + 50 && y > s.y - 70 && y < s.y + s.h + 50; })) return false;
      for (var gx = (x >> 6) - 1; gx <= (x >> 6) + 1; gx++) for (var gy = (y >> 6) - 1; gy <= (y >> 6) + 1; gy++) { var cell = grid[gx + ',' + gy]; if (cell) for (var q = 0; q < cell.length; q++) if (Math.hypot(x - cell[q][0], y - cell[q][1]) < 55) return false; }
      for (var l = 0; l < (Z.lines || []).length; l++) { var L = Z.lines[l]; if (x > L.x - 90 && x < L.x + L.w + 90 && y > L.y - 90 && y < L.y + L.h + 90) return false; }
      return true;
    }
    var cap = Math.min(9000, 340 * area * dens), tries = Math.min(60000, 1100 * area * dens);
    for (var n = 0; n < tries && list.length < cap; n++) {
      var x = 20 + r() * (Z.W - 40), y = 50 + r() * (Z.H - 50), edge = x < 60 || x > Z.W - 60 || y > Z.H - 60;
      if (!TR[1].length || !ok(x, y)) continue; if (!edge && r() < 1 - TR[2] * (dens >= 1 ? 1 : 1)) continue;
      list.push({ k: 'tree', i: TR[1][(r() * TR[1].length) | 0], x: x, y: y });
    }
    for (var q2 = 0; q2 < 320 * area * (bio === 'scorch' || bio === 'crown' || bio === 'cave' ? 2.5 : 1) && q2 < 30000; q2++) { var rx = 20 + r() * (Z.W - 40), ry = 50 + r() * (Z.H - 50); if (ok(rx, ry)) list.push({ k: 'rock', i: r() < 0.5 ? 0 : 1, x: rx, y: ry }); }
    (Z.landmarks || []).forEach(function (l) { list.push({ k: 'deco', d: l.k, x: l.x, y: l.y }); });
    (Z.finds || []).forEach(function (f) { list.push({ k: 'find', f: f, d: f.k, x: f.x, y: f.y }); });
    return list;
  }  /* two frames of glints over a lake, drawn once */
  function lakeFrame(P, f) { if (P._w) return P._w[f]; P._w = [0, 1].map(function (f2) { var w = SP.cv(Math.ceil(P.rx * 2 + 2), Math.ceil(P.ry * 2 + 2)), wg = w.getContext('2d'); for (var yy = 4; yy < P.ry * 2; yy += 7) for (var xx = (f2 * 6 + yy * 3) % 22; xx < P.rx * 2; xx += 22) { var ex = (xx - P.rx) / P.rx, ey = (yy - P.ry) / P.ry; if (ex * ex + ey * ey < 0.7) { wg.fillStyle = '#9ac8f0'; wg.fillRect(xx, yy, 7, 1); } } return w; }); return P._w[f]; }
  /* ---------- town life: river glints, hens, a cat, sparrows that fly off when you come near ---------- */
  var crit = [];
  function critInit(id) {
    crit = []; if (id !== 'town') return; var i;
    for (i = 0; i < 4; i++) crit.push({ k: 'hen', hx: 150, hy: 765, x: 150 + i * 12, y: 765 + (i % 2) * 8, tx: 150, ty: 765, t: rnd() * 2, dir: 1, peck: 0 });
    crit.push({ k: 'cat', x: 418, y: 692, t: 0 });
    [[880, 730], [930, 560], [1200, 748], [600, 880], [1050, 868], [330, 610], [1540, 600], [700, 1030]].forEach(function (p) { crit.push({ k: 'bird', x: p[0], y: p[1], hx: p[0], hy: p[1], st: 0, t: 0, vx: 0, vy: 0 }); });
  }
  function critStep(dt) {
    var p = g.p;
    crit.forEach(function (c) {
      if (c.k === 'hen') { c.t -= dt; if (c.t <= 0) { c.tx = c.hx + (rnd() - 0.5) * 80; c.ty = c.hy + (rnd() - 0.5) * 34; c.t = 1 + rnd() * 3; c.peck = rnd() < 0.5 ? 0.6 : 0; } var dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); if (d > 3) { c.x += dx / d * 16 * dt; c.y += dy / d * 16 * dt; c.dir = dx > 0 ? 1 : -1; } c.peck = Math.max(0, c.peck - dt); }
      else if (c.k === 'cat') { c.t += dt; }
      else if (c.k === 'bird') {
        if (c.st === 0 && Math.hypot(p.x - c.x, p.y - c.y) < 75) { c.st = 1; c.t = 0; c.vx = (p.x < c.x ? 1 : -1) * (55 + rnd() * 40); c.vy = -30 - rnd() * 30; }
        else if (c.st === 1) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy -= 26 * dt; if (c.t > 1.8) { c.st = 2; c.t = 0; } }
        else if (c.st === 2) { c.t += dt; if (c.t > 9 && Math.hypot(p.x - c.hx, p.y - c.hy) > 160) { c.st = 0; c.x = c.hx; c.y = c.hy; } }
      }
    });
  }
  function drawCrit(c, cx, cy) {
    var x = Math.round(c.x - cx), y = Math.round(c.y - cy);
    if (c.k === 'hen') { var f = c.dir; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 4, y, 9, 2); ctx.fillStyle = '#f4efe0'; ctx.fillRect(x - 4, y - 6 + (c.peck > 0 ? 2 : 0), 8, 5); ctx.fillRect(x + (f > 0 ? 3 : -5), y - 9 + (c.peck > 0 ? 4 : 0), 3, 4); ctx.fillStyle = '#d8d0b8'; ctx.fillRect(x - 3, y - 4, 5, 2); ctx.fillStyle = '#e04a30'; ctx.fillRect(x + (f > 0 ? 4 : -4), y - 10 + (c.peck > 0 ? 4 : 0), 1, 2); ctx.fillStyle = '#f0a020'; ctx.fillRect(x + (f > 0 ? 6 : -6), y - 8 + (c.peck > 0 ? 4 : 0), 1, 1); ctx.fillStyle = '#a07830'; ctx.fillRect(x - 2, y - 1, 1, 2); ctx.fillRect(x + 1, y - 1, 1, 2); }
    else if (c.k === 'cat') { var tail = Math.sin(c.t * 2.2) > 0.4 ? 1 : 0; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - 5, y, 11, 2); ctx.fillStyle = '#d8883a'; ctx.fillRect(x - 4, y - 7, 8, 7); ctx.fillRect(x - 3, y - 11, 6, 5); ctx.fillRect(x - 3, y - 13, 2, 2); ctx.fillRect(x + 1, y - 13, 2, 2); ctx.fillStyle = '#f0b878'; ctx.fillRect(x - 2, y - 5, 4, 4); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x - 2, y - 9, 1, Math.sin(c.t * 0.9) > 0.97 ? 0 : 1); ctx.fillRect(x + 1, y - 9, 1, 1); ctx.fillStyle = '#d8883a'; ctx.fillRect(x + 4, y - 4 - tail * 3, 2, 4 + tail * 3); }
    else if (c.k === 'bird') {
      if (c.st === 2) return; var fl = c.st === 1, wing = fl ? (Math.floor(g.t * 18) % 2) : 0, by = y - (fl ? 8 + c.t * 24 : 0);
      if (!fl) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 3, y, 6, 1); }
      ctx.fillStyle = '#8a6a44'; ctx.fillRect(x - 3, by - 4, 6, 3); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - 3, by - 4, 2, 2); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(x - 1, by - 2, 4, 1); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(x - 3, by - 4, 1, 1);
      if (fl) { ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - 1, by - 7 + wing * 5, 4, 2); ctx.globalAlpha = 1; }
    }
  }
  function drawRiver(Z, cx, cy) {
    var R = Z.river, y0 = R.y0 - cy, i; if (y0 > H || R.y1 - cy < 0) return; ctx.fillStyle = '#c4e4ff';
    for (i = 0; i < 120; i++) { var xx = (i * 83.7 + g.t * (9 + (i % 3) * 5)) % (Z.W - 160) + 80, yy = R.y0 + 7 + (i * 29) % 36; if (Z.bridges.some(function (b) { return xx > b[0] - 8 && xx < b[1] + 8; })) continue; ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(g.t * 2 + i)); ctx.fillRect(Math.round(xx - cx), Math.round(yy - cy), 9, 1); }
    ctx.globalAlpha = 1;
  }  function drawTent(x, y) {
    var c = SP.cv(70, 54), q = c.getContext('2d');
    function t(cx, top, h, hw, col) { q.fillStyle = col; for (var i = 0; i < h; i++) { var w = Math.round(hw * (i + 1) / h); q.fillRect(cx - w, top + i, w * 2 + 1, 1); } }
    t(35, 2, 44, 32, '#d8c8a0'); t(35, 2, 44, 16, '#f0e4c0'); for (var i = 0; i < 44; i += 11) { var w = Math.round(32 * (i + 1) / 44); q.fillStyle = '#b83a2a'; q.fillRect(35 - w, 2 + i, w * 2 + 1, 3); }
    q.fillStyle = '#3a2418'; for (var k = 0; k < 20; k++) { var w2 = Math.round(8 * (k + 1) / 20); q.fillRect(35 - w2, 26 + k, w2 * 2 + 1, 1); }
    q.fillStyle = '#5a3a22'; q.fillRect(34, 0, 3, 4); q.fillStyle = '#e04a30'; q.fillRect(37, 0, 8, 4);
    SP.tentC = SP.tentC || c; ctx.drawImage(SP.tentC, Math.round(x - 35), Math.round(y - 50));
  }
  function fire(x, y, t) {
    ctx.fillStyle = '#4a3020'; ctx.fillRect(x - 10, y, 20, 4); ctx.fillRect(x - 7, y - 3, 14, 3); ctx.fillStyle = '#7a5030'; ctx.fillRect(x - 10, y, 20, 1);
    var f = Math.floor(t * 8) % 3, cols = ['#d83a10', '#ff8a20', '#ffe060'];
    for (var i = 0; i < 3; i++) { var h = 14 - i * 4 + (f === i ? 3 : 0) + (Math.floor(t * 13 + i) % 2) * 2, w = 7 - i * 2; ctx.fillStyle = cols[i]; for (var r = 0; r < h; r++) { var ww = Math.max(1, Math.round(w * (1 - Math.abs(r / h - 0.45) * 1.3))); ctx.fillRect(Math.round(x - ww + (f - 1) * (r > h - 4 ? 1 : 0)), Math.round(y - 3 - r), ww * 2, 1); } }
  }

  /* ---------- init ---------- */
  var readyCb = [];
  R3.init = function (canvas, game) {
    g = game; ctx = canvas.getContext('2d'); W = canvas.width; H = canvas.height; ctx.imageSmoothingEnabled = false;
    tmp = SP.cv(200, 200); tctx = tmp.getContext('2d');
    SP.load(function () { R3.setZone(); R3.ready = true; readyCb.forEach(function (f) { f(); }); });
  };
  R3.resize = function (w, h, sc) { W = w; H = h; SC = sc; if (ctx) { ctx.imageSmoothingEnabled = false; clampCam(); } };
  R3.setZone = function () { curZ = g.Z; critInit(g.zoneId); curId = g.zoneId; gfx = SP.gfx(curZ); if (gfx.warm) gfx.warm(g.p.x, g.p.y); scen = zscen[curId] || (zscen[curId] = buildScenery(curZ)); parts.length = 0; rings.length = 0; blobs.length = 0; projs.length = 0; pend.length = 0; ents = {}; if (g.p.arrive != null) vis(g.p).dir = g.p.arrive; cam.x = g.p.x - W / 2; cam.y = g.p.y - H / 2; clampCam(); };
  R3.whenReady = function (f) { if (R3.ready) f(); else readyCb.push(f); };
  R3.snap = function () { if (g.p.arrive != null) vis(g.p).dir = g.p.arrive; cam.x = g.p.x - W / 2; cam.y = g.p.y - H / 2; clampCam(); };
  R3.rotate = R3.tilt = R3.zoom = function () { }; R3.yaw = function () { return 0; };
  R3.headH = function (e) { return e.team !== 'm' ? 56 : (ED.mons[e.kind].hh || 40); };
  R3.mark = function (x, z) { marker = { x: x * S, y: z * S, t: 0 }; };
  function clampCam() { var Z = curZ || g.Z; cam.x = Math.max(0, Math.min(Z.W - W, cam.x)); cam.y = Math.max(0, Math.min(Z.H - H, cam.y)); }
  R3.project = function (x, h, z) { return { x: (x * S - cam.x) * SC, y: (z * S - cam.y - h * S * 0.95) * SC, vis: true }; };
  R3.pick = function (cx, cy) {
    var wx = cx / SC + cam.x, wy = cy / SC + cam.y, best = null, bd = 1e9;
    g.mons.forEach(function (m) { if (m.dead) return; var h = m.r * 2 + 12; if (Math.abs(wx - m.x) < m.r + 12 && wy > m.y - h && wy < m.y + 8) { var d = Math.hypot(wx - m.x, wy - (m.y - m.r)); if (d < bd) { bd = d; best = m; } } });
    if (best) return { mon: best };
    var nb = null, nd = 1e9; g.npcs.forEach(function (n) { if (Math.abs(wx - n.x) < 16 && wy > n.y - 54 && wy < n.y + 8) { var d = Math.hypot(wx - n.x, wy - n.y + 24); if (d < nd) { nd = d; nb = n; } } });
    if (nb) return { npc: nb };
    var gb = null; (g.Z.gather || []).forEach(function (sp) { if (g.gatherSpotReady(sp) && Math.hypot(wx - sp.x, wy - sp.y) < 18) gb = sp; }); if (gb) return { gather: gb };
    return { ground: { x: wx / S, z: wy / S } };
  };

  /* ---------- effects ---------- */
  function P(o) { var p = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gz: 0, life: 0.6, t: 0, col: '#fff', s: 2, sh: 'sq' }; for (var k in o) p[k] = o[k]; parts.push(p); }
  function burst(x, y, z, n, col, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = rnd() * TAU, sp = (o.sp == null ? 60 : o.sp) * (0.3 + rnd()); P({ x: x + (rnd() - 0.5) * (o.spread || 0), y: y + (rnd() - 0.5) * (o.spread || 0) * 0.5, z: z + (rnd() - 0.5) * (o.spreadz || 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5, vz: (o.up == null ? 50 : o.up) * (0.4 + rnd()), gz: o.g == null ? 140 : o.g, life: (o.life || 0.6) * (0.6 + 0.4 * rnd()), col: pick(col), s: o.s || 2, sh: o.sh || 'sq', gl: o.gl }); } }
  function ring(x, y, z, r0, r1, life, col, o) { rings.push({ x: x, y: y, z: z, r0: r0, r1: r1, life: life, t: 0, col: col, ry: (o && o.ry) || 0.55, rise: (o && o.rise) || 0, dash: (o && o.dash) || 3 }); }
  function blob(x, y, z, r, life, cols) { blobs.push({ x: x, y: y, z: z, r: r, life: life, t: 0, cols: cols }); }
  function proj(a, b, cols, life, done, sz, arrow) { projs.push({ a: a, b: b, life: life, t: 0, cols: cols, done: done, sz: sz || 1, arrow: arrow }); }
  function later(sec, fn) { pend.push({ t: sec, fn: fn }); }
  function arc(x, y, z, life, col, big) { arcs.push({ x: x, y: y, z: z, life: life, t: 0, col: col, ang: rnd() * 1.2 - 0.6, big: big }); }
  function pos(e, z) { return { x: e.x, y: e.y, z: z || 0 }; }
  function ent(e) { return ents[e.id]; }
  var CAST_COL = { stone: '#c0a060', gale: '#a0ffc0', thunder: '#ffe040', smite: '#fff0b0', fire2: '#ff8a30', cure2: '#70ff90', cure3: '#70ff90', summon: '#ffd890', fire: '#ff8a30', blizzard: '#80d0ff', cure: '#70ff90', protect: '#80d0ff', sleep: '#b0a0ff' };
  var NUKE = { stone: { c: ['#6a4a2a', '#a08050', '#e8d8a0'], p: ['#8a6a3a', '#c0a060', '#e8d8a0'], sh: 'sq' }, gale: { c: ['#40a070', '#a0ffc0', '#ffffff'], p: ['#80ffb0', '#ffffff'], sh: 'dia' }, thunder: { c: ['#a08000', '#ffe040', '#ffffff'], p: ['#ffe040', '#ffffff', '#fff8a0'], sh: 'star' }, smite: { c: ['#d8b040', '#fff0b0', '#ffffff'], p: ['#fff0b0', '#ffffff'], sh: 'plus' } };
  var PC = { ember: ['#ff7a20', '#ffd060'], frost: ['#70c8ff', '#e0f8ff'], gale: ['#70ff90', '#d0ffd8'], stone: ['#c09050', '#f0d8a0'] };
  R3.event = function (e) {
    if (!R3.ready || !e.s) return;
    var s = e.s, d = e.d || e.s, k = e.k, os = ent(s), od = ent(d);
    if (k === 'fire2') k = 'fire'; else if (k === 'cure2' || k === 'cure3') k = 'cure';
    if (k === 'swing') { if (os) { os.atk = os.atkDur = s.ranged ? 0.72 : (s.isPlayer || (s.ai || s.tid) === 'tank' || s.team === 'm' ? 0.42 : 0.5); os.face = [d.x, d.y]; } return; }
    if (k === 'hit') { if (od) od.hurt = 0.35; burst(d.x, d.y, 20, 7, ['#fff', '#ffe890', '#ffb040'], { sp: 70, up: 40, life: 0.35, s: 2 }); P({ x: d.x, y: d.y + 1, z: 22, life: 0.14, sh: 'glyph', gl: '*', s: 2, col: '#fff' }); return; }
    if (k === 'miss') { burst(d.x, d.y, 18, 4, ['#ccc', '#999'], { sp: 40, up: 15, life: 0.3, s: 1 }); return; }
    if (os && (k in CAST_COL || k === 'provoke' || k === 'flash' || k === 'shieldbash' || k === 'sentinel' || k === 'berserk' || k === 'sneak' || k === 'steal')) { os.rel = 0.34; if (!(ED.abil[e.k] && ED.abil[e.k].kind === 'spell') && k !== 'provoke' && k !== 'flash') { os.cast = 0.45; os.castDur = 0.45; } os.face = [d.x, d.y]; }
    if (k === 'ws') { if (os) { os.atk = os.atkDur = 0.45; os.face = [d.x, d.y]; } arc(d.x, d.y, 20, 0.32, '#ffffff', true); burst(d.x, d.y, 20, 12, ['#fff', '#d0e8ff'], { sp: 110, up: 30, life: 0.35, s: 2 }); shake = Math.max(shake, 2); }
    else if (NUKE[k]) { var nk = NUKE[k]; proj(pos(s, 26), pos(d, 18), nk.c, 0.3, function () { blob(d.x, d.y, 16, 16, 0.4, nk.c.slice().reverse()); burst(d.x, d.y, 16, 24, nk.p, { sp: 90, up: 100, life: 0.7, s: 3, sh: nk.sh, g: 140 }); ring(d.x, d.y, 0, 6, 32, 0.5, nk.c[1]); }); }
    else if (k === 'learn') { burst(s.x, s.y, 30, 18, ['#ffe060', '#ffffff', '#9fd0ff'], { sp: 70, up: 90, life: 0.8, s: 2, sh: 'star' }); ring(s.x, s.y, 0, 6, 34, 0.7, '#ffe060'); }
    else if (k === 'fire') proj(pos(s, 26), pos(d, 18), ['#d83a10', '#ff8a20', '#ffe060'], 0.32, function () { blob(d.x, d.y, 16, 22, 0.45, ['#ffe060', '#ff8a20', '#d83a10']); burst(d.x, d.y, 16, 36, ['#ff7a20', '#ffb040', '#ffe060', '#d83a10'], { sp: 90, up: 110, life: 0.8, s: 3, g: 120 }); burst(d.x, d.y, 10, 14, '#ffe890', { sp: 40, up: 150, life: 0.6, s: 2 }); ring(d.x, d.y, 0, 6, 34, 0.5, '#ff8a30'); shake = Math.max(shake, 2); });
    else if (k === 'blizzard') proj(pos(s, 26), pos(d, 18), ['#4a90d0', '#80d0ff', '#ffffff'], 0.32, function () { blob(d.x, d.y, 16, 18, 0.4, ['#ffffff', '#a0e0ff', '#4a90d0']); burst(d.x, d.y, 16, 22, ['#a0e0ff', '#ffffff', '#4a90d0'], { sp: 100, up: 90, life: 0.8, s: 3, sh: 'dia', g: 150 }); burst(d.x, d.y, 18, 14, '#ffffff', { sp: 60, up: 60, life: 0.7, s: 1 }); ring(d.x, d.y, 0, 6, 30, 0.5, '#80d0ff'); });
    else if (k === 'cure') { for (var i = 0; i < 12; i++) P({ x: d.x + (rnd() - 0.5) * 26, y: d.y + (rnd() - 0.5) * 8, z: 2 + rnd() * 8, vz: 28 + rnd() * 24, life: 0.9 + rnd() * 0.5, col: i % 3 ? '#70ff90' : '#d0ffd8', sh: i % 2 ? 'plus' : 'sq', s: 2 }); ring(d.x, d.y, 0, 4, 22, 0.8, '#70ff90', { rise: 24 }); blob(d.x, d.y, 18, 14, 0.5, ['#d0ffd8', '#70ff90']); }
    else if (k === 'protect') g.party().forEach(function (m) { ring(m.x, m.y, 0, 14, 14, 1.0, '#80d0ff', { rise: 40, ry: 0.5 }); ring(m.x, m.y, 0, 14, 14, 1.0, '#c0ecff', { rise: 20 }); for (var i = 0; i < 5; i++) P({ x: m.x + Math.cos(i * 1.256) * 14, y: m.y + Math.sin(i * 1.256) * 7, z: 4, vz: 40, life: 0.9, col: '#c0ecff', sh: 'dia', s: 2 }); P({ x: m.x, y: m.y, z: 56, life: 1.0, sh: 'glyph', gl: 'D', s: 2, col: '#80d0ff', vz: 6 }); });
    else if (k === 'sleep') { for (var z = 0; z < 3; z++) P({ x: d.x + 6 + z * 6, y: d.y, z: 36 + z * 6, vz: 16, vx: 4, life: 1.5, col: '#c0d8ff', sh: 'glyph', gl: 'Z', s: 1 + z, t: -z * 0.3 }); burst(d.x, d.y, 24, 12, ['#b0a0ff', '#e0d8ff'], { sp: 20, up: 20, life: 1, s: 2, g: 0 }); ring(d.x, d.y, 0, 4, 20, 0.7, '#b0a0ff'); }
    else if (k === 'provoke' || k === 'flash') {
      var fl = k === 'flash'; if (os) { os.pv = { t: 0, dur: fl ? 0.6 : 1.3, kind: k }; os.face = [d.x, d.y]; }
      if (!fl) {
        later(0.55, function () { orbs.push({ e: s, t: 0 }); shake = Math.max(shake, 1); });
        later(0.85, function () {
          orbs = orbs.filter(function (q) { return q.e !== s; }); burst(s.x, s.y, 28, 26, ['#ffb040', '#ff7a20', '#ffe090'], { sp: 110, up: 70, life: 0.6, s: 3 }); ring(s.x, s.y, 0, 6, 30, 0.35, '#ff7a20'); shake = Math.max(shake, 3);
          proj(pos(s, 28), pos(d, 20), ['#a83008', '#ff7a20', '#ffd060'], 0.35, function () {
            blob(d.x, d.y, 20, 14, 0.16, ['#ffffff', '#ffffff']); blob(d.x, d.y, 18, 34, 0.55, ['#ffe8b0', '#ff9a30', '#d84a10']);
            ring(d.x, d.y, 0, 6, 90, 0.7, '#ff5a10', { dash: 2 }); ring(d.x, d.y, 0, 3, 62, 0.6, '#ffb050'); ring(d.x, d.y, 0, 2, 40, 0.5, '#ffe090');
            burst(d.x, d.y, 18, 44, ['#ff7a20', '#ffb040', '#ffe090', '#d84a10'], { sp: 170, up: 60, life: 0.7, s: 2, g: 60 });
            burst(d.x, d.y, 16, 9, ['#c04010', '#ff6a20', '#8a2a0a'], { sp: 80, up: 150, life: 1.1, s: 4, g: 240 });
            if (od) { od.oflash = 1.0; od.ofc = 'orange'; }
            P({ x: d.x + 8, y: d.y, z: R3.headH(d) + 8, life: 1.1, sh: 'glyph', gl: '!', s: 3, col: '#ff7a20', vz: 10, gz: 0 }); P({ x: d.x - 10, y: d.y, z: R3.headH(d) + 4, life: 1.1, sh: 'glyph', gl: 'N', s: 3, col: '#ff3020', vz: 8, gz: 0 }); shake = Math.max(shake, 10);
          }, 2);
        });
      } else {
        later(0.22, function () {
          var dx0 = (os && os.dir === 3) ? 9 : -9;
          blob(s.x + dx0, s.y, 26, 20, 0.35, ['#ffffff', '#fff0b0', '#ffd860']); burst(s.x + dx0, s.y, 26, 16, ['#ffffff', '#fff4b0'], { sp: 100, up: 15, life: 0.45, s: 2, sh: 'star' });
          for (var i2 = 0; i2 < 12; i2++) P({ x: s.x + dx0, y: s.y, z: 26, vx: (d.x - s.x) * 2.4 + (rnd() - 0.5) * 30, vy: (d.y - s.y) * 1.2 + (rnd() - 0.5) * 20, vz: (rnd() - 0.3) * 20, gz: 0, life: 0.35, col: i2 % 2 ? '#ffffff' : '#ffe890', s: 2, sh: i2 % 3 ? 'sq' : 'star' });
        });
        later(0.4, function () { blob(d.x, d.y, 20, 20, 0.35, ['#ffffff', '#fff4c0']); burst(d.x, d.y, 22, 16, ['#ffffff', '#ffe890'], { sp: 80, up: 60, life: 0.6, s: 2, sh: 'star' }); ring(d.x, d.y, 0, 4, 34, 0.5, '#fff4b0'); if (od) { od.oflash = 0.4; od.ofc = 'rgba(255,255,230,0.75)'; } P({ x: d.x, y: d.y, z: R3.headH(d) + 8, life: 0.9, sh: 'glyph', gl: '*', s: 3, col: '#ffffff', vz: 12, gz: 0 }); });
      }
    }
    else if (k === 'summonstart') { ring(s.x, s.y, 0, 34, 34, 4.8, '#ffd890'); ring(s.x, s.y, 0, 22, 22, 4.8, '#fff0c0'); }
    else if (k === 'summon') { lvs.push({ e: s, t: 0, life: 1.5, small: true, ring: false }); ring(s.x, s.y, 0, 6, 60, 0.9, '#ffd890'); ring(s.x, s.y, 0, 4, 42, 0.8, '#fff4c8'); blob(s.x, s.y, 22, 26, 0.5, ['#ffffff', '#ffe8a8']); burst(s.x, s.y, 20, 26, ['#ffe8a8', '#ffffff', '#ffd060'], { sp: 90, up: 80, life: 0.9, s: 2, sh: 'star' }); }
    else if (k === 'wardlight') { var wx = e.x.x, wy = e.x.y; ring(wx, wy, 0, 6, 120, 1.1, '#60e0ff'); ring(wx, wy, 0, 4, 80, 0.9, '#ffffff'); blob(wx, wy, 30, 44, 0.9, ['#ffffff', '#a0f0ff', '#40c0ff']); burst(wx, wy, 20, 44, ['#60e0ff', '#ffffff', '#a0f0ff'], { sp: 150, up: 150, life: 1.1, s: 2, sh: 'star' }); lvs.push({ e: { x: wx, y: wy }, t: 0, life: 2, small: false, ring: true }); shake = Math.max(shake, 4); }
    else if (k === 'arrow') later(0.4, function () { proj(pos(s, 24), pos(d, 20), ['#e8d8b0'], 0.16, function () { burst(d.x, d.y, 20, 6, ['#ffffff', '#ffe890'], { sp: 60, up: 30, life: 0.25, s: 2, sh: 'star' }); }, 1, true); });
    else if (k === 'shieldbash') { burst(d.x, d.y, 20, 14, ['#ffffff', '#ffe060', '#9fd0ff'], { sp: 80, up: 50, life: 0.5, s: 2, sh: 'star' }); ring(d.x, d.y, 0, 4, 26, 0.4, '#ffe060'); P({ x: d.x, y: d.y, z: 52, life: 0.8, sh: 'glyph', gl: '*', s: 3, col: '#ffe060', vz: 10 }); shake = Math.max(shake, 2); }
    else if (k === 'sentinel') { ring(s.x, s.y, 0, 12, 12, 1.0, '#9fd0ff', { rise: 44 }); ring(s.x, s.y, 0, 16, 16, 1.0, '#e0f4ff', { rise: 22 }); P({ x: s.x, y: s.y, z: 58, life: 1.0, sh: 'glyph', gl: 'D', s: 2, col: '#9fd0ff', vz: 6 }); }
    else if (k === 'levelup') { var sm = !!(e.x && e.x.small); lvs.push({ e: s, t: 0, life: sm ? 1.4 : 2.6, small: sm, ring: false }); if (os) { os.lv = sm ? 0.6 : 1.2; os.lvTot = os.lv; } }
    else if (k === 'berserk') { for (var b = 0; b < 16; b++) P({ x: s.x + (rnd() - 0.5) * 18, y: s.y + (rnd() - 0.5) * 6, z: rnd() * 10, vz: 50 + rnd() * 40, life: 0.8, col: pick(['#ff4020', '#ff8a20', '#ffd060']), s: 2 }); ring(s.x, s.y, 0, 6, 22, 0.6, '#ff4020'); }
    else if (k === 'sneak') burst(s.x, s.y, 10, 14, ['#555566', '#333344', '#888899'], { sp: 30, up: 20, life: 0.8, s: 3, g: 0 });
    else if (k === 'steal') { for (var q = 0; q < 14; q++) P({ x: d.x, y: d.y, z: 18, vx: (s.x - d.x) * 1.4 + (rnd() - 0.5) * 40, vy: (s.y - d.y) * 1.2, vz: 30 + rnd() * 40, gz: 40, life: 0.7, col: pick(['#ffd040', '#fff0a0', '#ffffff']), sh: q % 2 ? 'star' : 'sq', s: 2 }); }
    else if (k === 'chain') {
      var c1 = PC[e.x.props[0]], c2 = PC[e.x.props[1]];
      scr = { col: c1[1], t: 0, life: 0.5 }; shake = Math.max(shake, 5); blob(d.x, d.y, 22, 46, 0.7, [c2[1], c1[1], c1[0]]); ring(d.x, d.y, 0, 6, 80, 0.8, c1[0]); ring(d.x, d.y, 10, 4, 56, 0.9, c2[0]); ring(d.x, d.y, 30, 4, 40, 0.8, '#ffffff');
      burst(d.x, d.y, 22, 46, c1, { sp: 130, up: 120, life: 1, s: 3 }); burst(d.x, d.y, 22, 30, c2, { sp: 90, up: 160, life: 1.1, s: 2, sh: 'star' });
      for (var rr = 0; rr < 8; rr++) { var an = rr * TAU / 8; for (var l = 1; l < 9; l++) P({ x: d.x + Math.cos(an) * l * 8, y: d.y + Math.sin(an) * l * 4, z: 22, life: 0.35 + l * 0.02, col: l % 2 ? c1[1] : c2[1], s: 2 }); }
    }
    else if (k === 'burst') { ring(d.x, d.y, 0, 4, 54, 0.7, '#e0a0ff'); ring(d.x, d.y, 20, 4, 44, 0.6, '#ffffff'); ring(d.x, d.y, 40, 2, 30, 0.6, '#c070ff'); blob(d.x, d.y, 22, 26, 0.5, ['#ffffff', '#e0a0ff']); burst(d.x, d.y, 24, 24, ['#ffffff', '#e0a0ff', '#c070ff'], { sp: 90, up: 130, life: 0.9, s: 2, sh: 'plus' }); shake = Math.max(shake, 3); }
    else if (k === 'monmove') {
      shake = Math.max(shake, 4);
      if (e.x && e.x.aoe) { ring(s.x, s.y, 0, 10, e.x.aoe, 0.9, '#ff5020', { ry: 1 }); ring(s.x, s.y, 0, 6, e.x.aoe * 0.7, 0.8, '#ffb040', { ry: 1 }); blob(s.x, s.y, 14, 40, 0.5, ['#ffe060', '#ff8a20', '#d83a10']); burst(s.x, s.y, 12, 50, ['#ff7a20', '#ffb040', '#d83a10'], { sp: 200, up: 120, life: 1, s: 3 }); scr = { col: '#ff6a20', t: 0, life: 0.4 }; }
      else { ring(d.x, d.y, 0, 4, 28, 0.5, '#ff8030'); burst(d.x, d.y, 16, 14, ['#ffb060', '#ff6020'], { sp: 80, up: 60, life: 0.5, s: 2 }); }
    }
  };

  function dotRing(x, y, z, r, ry, col, n, a0, dashed) {
    ctx.fillStyle = col; var cnt = Math.max(10, n || Math.round(r * 1.4));
    for (var i = 0; i < cnt; i++) { if (dashed && i % 4 > 1) continue; var a = a0 + i / cnt * TAU; ctx.fillRect(Math.round(x - cam.x + Math.cos(a) * r), Math.round(y - cam.y - z + Math.sin(a) * r * ry), 2, 2); }
  }
  function drawLv(cx, cy) {
    lvs.forEach(function (l) {
      var e = l.e, u = l.t / l.life, x = Math.round(e.x - cx), y = Math.round(e.y - cy), sm = l.small, H = (sm ? 70 : 140) * Math.min(1, l.t / 0.45), w = (sm ? 10 : 20) * (1 - u * 0.45), al = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, i;
      ctx.globalAlpha = 0.25 * al; disc(x, y, w * 1.1, w * 0.5, '#ffe890');
      for (i = 0; i < H; i += 2) { var f = 1 - i / (H + 20); ctx.globalAlpha = 0.5 * al * f; ctx.fillStyle = '#ffd860'; ctx.fillRect(x - w, y - i, w * 2, 2); ctx.globalAlpha = 0.7 * al * f; ctx.fillStyle = '#fff8d0'; ctx.fillRect(x - w / 2, y - i, w, 2); }
      ctx.globalAlpha = al;
      for (i = 0; i < (sm ? 8 : 18); i++) { var hh = ((l.t * 60 + i * 17) % (sm ? 70 : 140)), ang = l.t * 7 + i * 0.9, r = (sm ? 8 : 15) * (1 - hh / 190) + 3, px = x + Math.cos(ang) * r, py = y - hh + Math.sin(ang) * r * 0.4; ctx.fillStyle = i % 3 ? '#ffffff' : '#ffd860'; ctx.fillRect(Math.round(px), Math.round(py), 2, 2); if (i % 4 === 0) { ctx.fillRect(Math.round(px) - 1, Math.round(py) + 1 - 1, 4, 1); ctx.fillRect(Math.round(px), Math.round(py) - 1, 1, 4); } }
      ctx.globalAlpha = 1;
    });
  }
  function stepFx(dt) {
    var i, p;
    for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.t += dt; if (p.t >= p.life) { parts.splice(i, 1); continue; } if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.gz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.3; } }
    [rings, blobs, arcs].forEach(function (a) { for (var j = a.length - 1; j >= 0; j--) { a[j].t += dt; if (a[j].t >= a[j].life) a.splice(j, 1); } });
    for (i = projs.length - 1; i >= 0; i--) { var q = projs[i]; q.t += dt; var u = Math.min(1, q.t / q.life), x = q.a.x + (q.b.x - q.a.x) * u, y = q.a.y + (q.b.y - q.a.y) * u, z = q.a.z + (q.b.z - q.a.z) * u + (q.arrow ? 0 : Math.sin(u * 3.14) * 10); q.cx = x; q.cy = y; q.cz = z; if (!q.arrow) P({ x: x, y: y, z: z, vz: 10, life: 0.25, col: pick(q.cols), s: 2, vx: (rnd() - 0.5) * 30, vy: (rnd() - 0.5) * 20 }); if (u >= 1) { q.done(); projs.splice(i, 1); } }
    if (scr) { scr.t += dt; if (scr.t > scr.life) scr = null; }
    for (i = orbs.length - 1; i >= 0; i--) { var ob = orbs[i]; ob.t += dt; if (ob.t > 0.7) { orbs.splice(i, 1); continue; } for (var cq = 0; cq < 2; cq++) P({ x: ob.e.x + (rnd() - 0.5) * 26, y: ob.e.y + (rnd() - 0.5) * 8, z: 28 + (rnd() - 0.5) * 26, vz: rnd() * 30, gz: 0, life: 0.22, col: pick(['#fff0b0', '#ffb040', '#ff7a20']), s: 2, sh: rnd() < 0.3 ? 'star' : 'sq' }); }
    for (i = pend.length - 1; i >= 0; i--) { pend[i].t -= dt; if (pend[i].t <= 0) { var pf = pend[i].fn; pend.splice(i, 1); pf(); } }
    for (i = lvs.length - 1; i >= 0; i--) { var l = lvs[i]; l.t += dt; if (!l.ring && l.t >= (l.small ? 0.5 : 1.0)) { l.ring = true; ring(l.e.x, l.e.y, 0, 6, l.small ? 44 : 100, 0.9, '#ffe060'); ring(l.e.x, l.e.y, 4, 4, l.small ? 30 : 70, 0.8, '#fff4b0'); burst(l.e.x, l.e.y, 14, l.small ? 12 : 30, ['#ffe060', '#fff4b0', '#ffffff'], { sp: l.small ? 60 : 110, up: 70, life: 0.9, s: 2, sh: 'star' }); if (!l.small) shake = Math.max(shake, 3); } if (l.t >= l.life) lvs.splice(i, 1); }
    shake = Math.max(0, shake - dt * 14);
  }
  function drawFx() {
    var i, j;
    rings.forEach(function (r) { var u = r.t / r.life, rad = r.r0 + (r.r1 - r.r0) * u; ctx.globalAlpha = 1 - u * u; dotRing(r.x, r.y, r.z + r.rise * u, rad, r.ry, r.col, 0, r.t * 2, false); });
    blobs.forEach(function (b) { var u = b.t / b.life, rr = b.r * (0.4 + 0.7 * u); ctx.globalAlpha = Math.max(0, 1 - u); for (var k = 0; k < b.cols.length; k++) { var f = 1 - k / b.cols.length * 0.7; disc(b.x - cam.x, b.y - cam.y - b.z - u * 10, rr * f, rr * f * 0.85, b.cols[k]); } });
    ctx.globalAlpha = 1;
    orbs.forEach(function (ob) { var r = 3 + 11 * Math.min(1, ob.t / 0.3), pu = 1 + 0.12 * Math.sin(ob.t * 50), x = ob.e.x - cam.x, y = ob.e.y - cam.y - 28; ctx.globalAlpha = 0.28; disc(x, y, r * 1.9, r * 1.9, '#ff7a20'); ctx.globalAlpha = 1; disc(x, y, r * pu, r * pu, '#d84a10'); disc(x, y, r * 0.8 * pu, r * 0.8 * pu, '#ff9a30'); disc(x, y, r * 0.5, r * 0.5, '#ffd060'); disc(x, y, r * 0.22, r * 0.22, '#fff4c0'); });
    projs.forEach(function (q) {
      if (q.arrow) { var ddx = q.b.x - q.a.x, ddy = (q.b.y - q.a.y) - (q.b.z - q.a.z), an = Math.atan2(ddy, ddx), c = Math.cos(an), sn = Math.sin(an), ax = q.cx - cam.x, ay = q.cy - cam.y - q.cz; for (var ai = -7; ai <= 7; ai++) { ctx.fillStyle = ai > 5 ? '#d8d8e0' : '#e8d8b0'; ctx.fillRect(Math.round(ax + c * ai), Math.round(ay + sn * ai), ai > 5 ? 2 : 1, ai > 5 ? 2 : 1); } ctx.fillStyle = '#c04a3a'; ctx.fillRect(Math.round(ax - c * 8 - sn * 1.5), Math.round(ay - sn * 8 + c * 1.5), 2, 2); ctx.fillRect(Math.round(ax - c * 8 + sn * 1.5), Math.round(ay - sn * 8 - c * 1.5), 2, 2); return; } for (var k = 0; k < q.cols.length; k++) { var rr = (7 - k * 2) * q.sz; disc(q.cx - cam.x, q.cy - cam.y - q.cz, rr, rr, q.cols[k]); } });
    arcs.forEach(function (a) { var u = a.t / a.life, n = 22; ctx.fillStyle = a.col; for (i = 0; i < n * u; i++) { var th = -1.2 + (i / n) * 2.4 + a.ang, rr = 24; var px = a.x - cam.x + Math.cos(th) * rr, py = a.y - cam.y - a.z - Math.sin(th) * rr * 0.8; ctx.globalAlpha = Math.max(0, 1 - (u - i / n / 1.2)); ctx.fillRect(Math.round(px), Math.round(py), 3, 3); } ctx.globalAlpha = 1; });
    parts.forEach(function (p) {
      if (p.t < 0) return; var u = p.t / p.life, x = Math.round(p.x - cam.x), y = Math.round(p.y - cam.y - p.z); ctx.globalAlpha = u > 0.65 ? 1 - (u - 0.65) / 0.35 : 1; ctx.fillStyle = p.col; var s = p.s;
      if (p.sh === 'sq') ctx.fillRect(x, y, s, s);
      else if (p.sh === 'plus') { ctx.fillRect(x - s, y, s * 3, s); ctx.fillRect(x, y - s, s, s * 3); }
      else if (p.sh === 'dia') { ctx.fillRect(x, y - s, s, s * 3); ctx.fillRect(x - s, y, s * 3, s); }
      else if (p.sh === 'star') { ctx.fillRect(x - s, y, s * 3, s); ctx.fillRect(x, y - s * 2, s, s * 5); }
      else if (p.sh === 'glyph') SP.glyphDraw(ctx, p.gl, x - 2 * s, y - 3 * s, s, p.col);
    });
    ctx.globalAlpha = 1;
  }
  function disc(cx, cy, rx, ry, col) { ctx.fillStyle = col; rx = Math.max(1, rx); ry = Math.max(1, ry); for (var y = -Math.floor(ry); y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry)))); ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }

  /* ---------- entities ---------- */
  function key(e) { return e.isPlayer ? SP.look(g.lookSpec()) : e.team === 'm' ? e.kind : e.team === 'n' ? e.spr : (e.ai || e.tid); }
  function dirOf(dx, dy) { return Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 2) : (dx < 0 ? 1 : 3); }
  function vis(e) { var o = ents[e.id]; if (!o) o = ents[e.id] = { e: e, dir: 2, hurt: 0, atk: 0, atkDur: 0.45, cast: 0, castDur: 0.45, rel: 0, face: null, lx: e.x, ly: e.y, ph: 0, mv: false, dead: 0, st: Math.random() * 3, born: (e.team === 'p' && !e.isPlayer && R3.ready) ? 0.6 : 0, mode: 'sheathed', mt: 0, lv: 0, lvTot: 1, pv: null, oflash: 0, ofc: null }; return o; }
  function stepEnt(o, dt) {
    var e = o.e, dx = e.x - o.lx, dy = e.y - o.ly; o.lx = e.x; o.ly = e.y;
    var moving = Math.hypot(dx, dy) > 0.15, wasMv = o.mv; o.mvT = moving ? 0.1 : Math.max(0, (o.mvT || 0) - dt); o.mv = o.mvT > 0; /* a short grace keeps the walk cycle running through one slow frame */
    if (moving) { o.ph += dt * (e.team === 'm' ? 6 : 11); o.mdir = wasMv && o.mdir ? [o.mdir[0] * 0.6 + dx * 0.4, o.mdir[1] * 0.6 + dy * 0.4] : [dx, dy]; } o.wasMv = wasMv;
    o.hurt = Math.max(0, o.hurt - dt); o.atk = Math.max(0, o.atk - dt); o.cast = Math.max(0, o.cast - dt); o.rel = Math.max(0, o.rel - dt); o.lv = Math.max(0, o.lv - dt); o.oflash = Math.max(0, o.oflash - dt); o.born = Math.max(0, o.born - dt);
    if (o.pv) { o.pv.t += dt; if (o.pv.kind === 'provoke') [0.04, 0.22, 0.40].forEach(function (at, hi) { if (!o.pv['h' + hi] && o.pv.t >= at) { o.pv['h' + hi] = 1; burst(e.x, e.y, 26, 5, ['#ffffff', '#ffd060'], { sp: 34, up: 24, life: 0.25, s: 2 }); burst(e.x - 8, e.y + 2, 1, 4, ['#c8a870', '#a88858'], { sp: 40, up: 26, life: 0.45, s: 2, g: 60 }); burst(e.x + 8, e.y + 2, 1, 4, ['#c8a870', '#a88858'], { sp: 40, up: 26, life: 0.45, s: 2, g: 60 }); shake = Math.max(shake, 1.5); } }); if (o.pv.t >= o.pv.dur) o.pv = null; }
    if (e.team !== 'm') {
      var engNow = !e.dead && (e.isPlayer ? e.engaged : !!e.tgtv), sd = SP.sheets[key(e)];
      if (engNow && (o.mode === 'sheathed' || o.mode === 'sheathing')) { o.mode = 'drawing'; o.mt = 0; if (window.Snd && sd && (e.isPlayer || Math.hypot(e.x - g.p.x, e.y - g.p.y) < 320)) Snd.play('draw' + sd.snd); }
      else if (!engNow && (o.mode === 'engaged' || o.mode === 'drawing')) { o.mode = 'sheathing'; o.mt = 0; if (window.Snd && (e.isPlayer || Math.hypot(e.x - g.p.x, e.y - g.p.y) < 320)) Snd.play('sheathe'); }
      o.mt += dt; if (o.mode === 'drawing' && o.mt >= 0.4) o.mode = 'engaged'; if (o.mode === 'sheathing' && o.mt >= 0.35) o.mode = 'sheathed';
    }
    var fx = null;
    if (e.cast && e.cast.dst) fx = [e.cast.dst.x, e.cast.dst.y]; else if (o.atk > 0 || o.cast > 0 || o.rel > 0 || o.pv) fx = o.face; else if (e.engaged && e.tgt) fx = [e.tgt.x, e.tgt.y];
    else if (e.team === 'm') { var best = null, bh = 0; Object.keys(e.hate).forEach(function (id) { if (e.hate[id] > bh) { bh = e.hate[id]; best = id; } }); if (best) { g.party().forEach(function (m) { if (m.id == best) fx = [m.x, m.y]; }); } }
    else if (!e.isPlayer && e.tgtv) fx = [e.tgtv.x, e.tgtv.y];
    if (o.mv && !(fx && (e.engaged || o.atk > 0))) o.dir = ED.faceHys(o.mdir[0], o.mdir[1], o.dir, o.wasMv); else if (fx) o.dir = dirOf(fx[0] - e.x, fx[1] - e.y);
    if (e.team === 'n') { if (o.mv) o.dir = ED.faceHys(o.mdir[0], o.mdir[1], o.dir, o.wasMv); else if (e.fdir != null) o.dir = e.fdir; }
    if (e.dead) o.dead += dt; else o.dead = 0;
  }
  function shadow(x, y, rx) { ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; for (var r = -3; r <= 3; r++) { var w = Math.round(rx * Math.sqrt(1 - r * r / 16)); ctx.fillRect(x - w, y + r, w * 2, 1); } ctx.globalAlpha = 1; }
  function tint(src, sx, sy, sw, sh, dx, dy, col) { tctx.clearRect(0, 0, 200, 200); tctx.globalCompositeOperation = 'source-over'; tctx.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = col; tctx.fillRect(0, 0, sw, sh); ctx.drawImage(tmp, 0, 0, sw, sh, dx, dy, sw, sh); }
  var TIP = [[9, -47], [-15, -44], [-13, -44], [15, -44]];
  function drawChar(o, x, y) {
    var e = o.e, sh = SP.sheets[key(e)]; if (!sh) return; var a = 'walk', fr = 0, bob = 0, mode = o.mode, an;
    if (e.dead) { a = 'hurt'; fr = 5; }
    else if (o.hurt > 0) { a = 'hurt'; fr = Math.min(5, Math.floor((1 - o.hurt / 0.35) * 6)); }
    else if (o.pv) { var pu = o.pv.t; if (o.pv.kind === 'provoke') { if (pu < 0.55) { a = 'walkw'; fr = 0; } else { a = 'spellcast'; fr = 3; } } else { a = 'spellcast'; fr = pu < 0.15 ? 2 : 3; } }
    else if (o.atk > 0) { a = sh.atk; fr = Math.min(SP.FR[a] - 1, Math.floor((1 - o.atk / o.atkDur) * SP.FR[a])); }
    else if (e.cast) { a = 'spellcast'; fr = Math.min(6, Math.max(0, Math.floor((1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast) * 7))); }
    else if (o.cast > 0) { a = 'spellcast'; fr = Math.min(6, Math.floor((1 - o.cast / o.castDur) * 7)); }
    else if (o.rel > 0) { a = 'spellcast'; fr = 5 + (o.rel < 0.17 ? 1 : 0); }
    else if (mode === 'drawing' || mode === 'sheathing') { var d = sh.draw, u = mode === 'drawing' ? o.mt / 0.4 : 1 - o.mt / 0.35; u = Math.max(0, Math.min(0.999, u)); a = d.a; fr = d.f0 + Math.floor(u * (d.f1 - d.f0 + 1)); }
    else if (mode === 'engaged') { if (sh.stance && !o.mv) { a = sh.stance.a; fr = sh.stance.f; } else { a = 'walkw'; if (o.mv) fr = 1 + (Math.floor(o.ph) % 8); else bob = Math.floor(g.t * 2.6 + o.st) % 2; } }
    else if (o.mv) fr = 1 + (Math.floor(o.ph) % 8);
    an = sh[a] || sh.walk; fr = Math.min(fr, an.n - 1);
    var F = an.F, row = a === 'hurt' ? 0 : o.dir, dx = Math.round(x - F / 2), dy = Math.round(y - (F / 2 + 25)) + bob;
    shadow(Math.round(x), Math.round(y) - 1, 11);
    if (e.dead) ctx.globalAlpha = Math.max(0, 1 - o.dead / 1.0);
    if (o.born > 0) ctx.globalAlpha = 1 - o.born / 0.6;
    var psx = 1, psy = 1, fist = 0;
    if (o.pv) { var qu = o.pv.t; if (o.pv.kind === 'provoke') { if (qu < 0.55) { var bm = (qu > 0.04 && qu < 0.14) || (qu > 0.22 && qu < 0.32) || (qu > 0.40 && qu < 0.50); psy = bm ? 0.9 : 1; dy += bm ? 2 : 0; fist = bm ? 2 : 1; } else { psx = psy = 1 + 0.09 * Math.min(1, (qu - 0.55) / 0.1); } } else psx = psy = 1 + 0.05 * Math.min(1, qu / 0.2); }
    if (psx !== 1 || psy !== 1) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(psx, psy); ctx.drawImage(an.c, fr * F, row * F, F, F, -F / 2, -(F / 2 + 25) + bob, F, F); ctx.restore(); }
    else ctx.drawImage(an.c, fr * F, row * F, F, F, dx, dy, F, F);
    if (fist) { var fxo = fist === 2 ? 3 : 10, fy = Math.round(y - 27 + (fist === 2 ? 1 : 3)); [-1, 1].forEach(function (sg) { var fx0 = Math.round(x + sg * fxo) - 2; ctx.fillStyle = '#2a1810'; ctx.fillRect(fx0 - 1, fy - 1, 6, 6); ctx.fillStyle = '#e8b890'; ctx.fillRect(fx0, fy, 4, 4); ctx.fillStyle = '#c89870'; ctx.fillRect(fx0, fy + 3, 4, 1); }); }
    if (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0 && !e.dead) tint(an.c, fr * F, row * F, F, F, dx, dy, 'rgba(255,60,60,0.55)');
    else if (o.lv > 0) { var ph = ((o.lvTot - o.lv) % (o.lvTot / 3)) / (o.lvTot / 3), al = (ph < 0.5 ? ph : 1 - ph) * 1.7; tint(an.c, fr * F, row * F, F, F, dx, dy, 'rgba(255,240,170,' + al.toFixed(2) + ')'); }
    ctx.globalAlpha = 1;
    if (sh.glow && !e.dead && (mode === 'engaged' || mode === 'drawing')) { var tp = TIP[o.dir], gx = Math.round(x + tp[0]), gy = Math.round(y + tp[1] + bob), pu = 1 + Math.sin(g.t * 7 + o.st) * 0.5; ctx.globalAlpha = 0.28; disc(gx, gy, 5 + pu, 5 + pu, sh.glow); ctx.globalAlpha = 0.6; disc(gx, gy, 3, 3, sh.glow); ctx.globalAlpha = 1; disc(gx, gy, 1, 1, '#ffffff'); }
  }
  /* a monster's sprite, recoloured by its tint (hue and saturation of the tint, light of the drawing) */
  var tcache = {};
  function monSprite(def, kind) { var base = SP.mon[def.spr || kind]; if (!base || !def.tint) return base; var key = (def.spr || kind) + def.tint; if (tcache[key]) return tcache[key]; return (tcache[key] = { ax: base.ax, ay: base.ay, fr: base.fr.map(function (c) { var n = SP.cv(c.width, c.height), q = n.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'color'; q.fillStyle = def.tint; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); return n; }) }); }  function drawMon(o, x, y) {
    var e = o.e, def = ED.mons[e.kind], m = monSprite(def, e.kind), sc = def.scale || 1; if (!m) return; var f = o.mv ? Math.floor(o.ph) % 2 : 0, c = m.fr[f], w = c.width, h = c.height, flip = o.dir === 1, lunge = 0;
    if (o.atk > 0) { var u = 1 - o.atk / o.atkDur; lunge = Math.sin(u * 3.14) * (e.kind === 'boss' ? 12 : 8); }
    var tx = 0, ty = 0; if (lunge && o.face) { var d = Math.hypot(o.face[0] - e.x, o.face[1] - e.y) || 1; tx = (o.face[0] - e.x) / d * lunge; ty = (o.face[1] - e.y) / d * lunge * 0.6; }
    var idle = Math.round(Math.sin(g.t * 3 + o.st) * (e.kind === 'boss' ? 1.2 : 0.8));
    shadow(Math.round(x + tx), Math.round(y + ty), Math.round(w * 0.38));
    if (e.dead) ctx.globalAlpha = Math.max(0, 1 - o.dead / 1.0);
    ctx.save(); ctx.translate(Math.round(x + tx), Math.round(y + ty - idle)); ctx.scale(flip ? -sc : sc, sc);
    var yoff = e.dead ? Math.min(6, o.dead * 10) : 0;
    ctx.drawImage(c, -m.ax, -m.ay + yoff);
    var fc = (o.hurt > 0 && Math.floor(o.hurt * 24) % 2 === 0) ? 'rgba(255,255,255,0.7)' : (o.oflash > 0 ? (o.ofc === 'orange' ? 'rgba(255,120,20,' + ((0.22 + 0.3 * Math.abs(Math.sin(o.oflash * 11))) * Math.min(1, o.oflash * 2.2)).toFixed(2) + ')' : (Math.floor(o.oflash * 20) % 2 === 0 ? o.ofc : null)) : null);
    if (fc && !e.dead) { tctx.clearRect(0, 0, 200, 200); tctx.globalCompositeOperation = 'source-over'; tctx.drawImage(c, 0, 0); tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = fc; tctx.fillRect(0, 0, w, h); ctx.drawImage(tmp, 0, 0, w, h, -m.ax, -m.ay, w, h); }
    ctx.restore(); ctx.globalAlpha = 1;
    if (e.kind === 'boss' && !e.dead) { ctx.globalAlpha = 0.5; for (var i = 0; i < 3; i++) P({ x: e.x + (rnd() - 0.5) * 40, y: e.y + (rnd() - 0.5) * 10, z: 20 + rnd() * 40, vz: 20, life: 0.6, col: pick(['#ff7a20', '#ffb040']), s: 2 }); ctx.globalAlpha = 1; }
  }

  /* ---------- frame ---------- */
  var fimg = [];
  function fountainImg(f) { return fimg[f] || (fimg[f] = SP.fountain(f)); }
  /* glowing chevrons mark the way out of a zone */
  function drawLines(Z, cx, cy) {
    (Z.lines || []).forEach(function (L) {
      var x = L.x - cx, y = L.y - cy, dirx = L.x < 60 ? -1 : (L.x + L.w > Z.W - 60 ? 1 : 0), diry = L.y < 60 ? -1 : (L.y + L.h > Z.H - 60 ? 1 : 0); if (x > W || y > H || x + L.w < 0 || y + L.h < 0) return;
      var sealed = L.req && !g.qDone(L.req);
      if (sealed) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#2a1a1a'; ctx.fillRect(x, y, L.w, L.h); ctx.fillStyle = '#c8402a'; for (var bx = 0; bx < L.w; bx += 12) ctx.fillRect(Math.round(x + bx), y, 3, L.h); ctx.globalAlpha = 1; return; }
      ctx.globalAlpha = 0.16 + 0.1 * Math.sin(g.t * 4); ctx.fillStyle = '#ffd860'; ctx.fillRect(x, y, L.w, L.h);
      for (var k = 0; k < 3; k++) { var ph = ((g.t * 1.5 + k / 3) % 1), px = x + L.w / 2 + dirx * (ph - 0.5) * 24, py = y + L.h / 2 + diry * (ph - 0.5) * 24; ctx.globalAlpha = Math.sin(ph * 3.14) * 0.9; ctx.fillStyle = '#fff0b0'; for (var q = 0; q < 6; q++) { if (diry) ctx.fillRect(Math.round(px - 7 + q), Math.round(py + diry * (q < 3 ? q : 6 - q) * -1), 2, 3); else ctx.fillRect(Math.round(px + dirx * -((q < 3 ? q : 6 - q))), Math.round(py - 7 + q * 2), 3, 2); } }
      ctx.globalAlpha = 1;
    });
  }
  /* day and night tint, dungeon darkness, weather and the mount, drawn over the world in screen space */
  var WX = { rain: ['#a8c4ff', 1.0, 9], drizzle: ['#a8c4ff', 0.5, 9], storm: ['#a8c4ff', 1.6, 9], ashfall: ['#ff9a50', 0.9, 2], snow: ['#ffffff', 0.8, 2], flurry: ['#ffffff', 0.6, 2], blizzard: ['#ffffff', 1.8, 3], sandstorm: ['#e0c080', 1.6, 4], fog: null, mist: null, haze: null, heat: null };
  function atmosphere(cx, cy, W, H) {
    var Z = g.Z, ph = ED.phase(g.sv.clock || 480), px = Math.round(g.p.x - cx), py = Math.round(g.p.y - cy), a, col, i;
    if (g.p.mounted) { var bob = Math.abs(Math.sin(g.t * 9)) * 2; ctx.fillStyle = '#000'; ctx.globalAlpha = 0.25; ctx.fillRect(px - 9, py + 4, 18, 3); ctx.globalAlpha = 1; ctx.fillStyle = '#e8b038'; ctx.fillRect(px - 8, py - 2 - bob, 16, 7); ctx.fillRect(px + 6, py - 9 - bob, 4, 8); ctx.fillStyle = '#ff7a30'; ctx.fillRect(px + 10, py - 8 - bob, 4, 2); ctx.fillStyle = '#b07820'; ctx.fillRect(px - 11, py - 4 - bob, 4, 3); ctx.fillRect(px - 5, py + 4 - bob, 2, 5); ctx.fillRect(px + 2, py + 4 + bob - 2, 2, 5); }
    if (!Z.dungeon) { a = ph === 'night' ? 0.42 : ph === 'dawn' ? 0.16 : ph === 'dusk' ? 0.2 : 0; col = ph === 'night' ? '#0a1238' : ph === 'dawn' ? '#ffb090' : '#ff8a30'; if (a) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
    if (Z.dungeon) { var gr = ctx.createRadialGradient(px, py, 70, px, py, 330); gr.addColorStop(0, 'rgba(4,6,16,0)'); gr.addColorStop(1, 'rgba(4,6,16,0.82)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    else if (ph === 'night') { var g2 = ctx.createRadialGradient(px, py, 120, px, py, 460); g2.addColorStop(0, 'rgba(6,10,40,0)'); g2.addColorStop(1, 'rgba(6,10,40,0.35)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); }
    var wk = g.weather && g.weather.kind, wx = WX[wk]; if (!Z.dungeon && wk) {
      if (wk === 'fog' || wk === 'mist' || wk === 'haze' || wk === 'heat') { ctx.globalAlpha = wk === 'fog' ? 0.3 : 0.16; ctx.fillStyle = wk === 'heat' ? '#ffcf90' : '#dfe6f0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      else if (wx) { ctx.fillStyle = wx[0]; var n = Math.round(60 * wx[1]); for (i = 0; i < n; i++) { var sx = (i * 137.5 + g.t * (wx[2] === 9 ? 60 : wx[2] === 4 ? 420 : 30) * (i % 2 ? 1 : 0.8)) % (W + 40), sy = (i * 71.3 + g.t * (wx[2] === 9 ? 520 : wx[2] === 4 ? 40 : 90 + (i % 5) * 20)) % H; if (wx[2] === 9) { ctx.globalAlpha = 0.45; ctx.fillRect(Math.round(W - sx), Math.round(sy), 1, 9); } else { ctx.globalAlpha = 0.7; ctx.fillRect(Math.round(sx), Math.round(sy), wx[2], wx[2]); } } ctx.globalAlpha = 1; if (wk === 'storm' && ((g.t * 0.37) % 6) < 0.12) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
    }
  }
  R3.frame = function (dt, frozen, skip) {
    if (!R3.ready) { ctx.fillStyle = '#14110f'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ff9a3c'; ctx.font = '12px monospace'; ctx.fillText('Loading Emberfall...', 150, 130); return; }
    if (g.zoneId !== curId) R3.setZone();
    var Z = curZ, p = g.p, all = [p].concat(g.trusts, g.mons, g.npcs), live = {};
    all.forEach(function (e) { var o = vis(e); live[e.id] = 1; if (!frozen) stepEnt(o, dt); });
    Object.keys(ents).forEach(function (id) { if (!live[id]) delete ents[id]; });
    if (!frozen) {
      stepFx(dt);
      /* the camera sits on a whole pixel of the player's whole-pixel position, so the two never shimmer against each other; big jumps ease in */
      var tx = Math.round(p.x - W / 2), ty = Math.round(p.y - 10 - H / 2), kx = Math.abs(tx - cam.x) > 90 ? Math.min(1, dt * 10) : 1, ky = Math.abs(ty - cam.y) > 90 ? Math.min(1, dt * 10) : 1; cam.x += (tx - cam.x) * kx; cam.y += (ty - cam.y) * ky; clampCam();
      all.forEach(function (e) { if (e.cast && !e.dead) { var c = CAST_COL[e.cast.id] || '#fff'; if (rnd() < 0.5) P({ x: e.x + (rnd() - 0.5) * 22, y: e.y + (rnd() - 0.5) * 8, z: rnd() * 8, vz: 30 + rnd() * 20, life: 0.5, col: c, s: 2 }); } });
      dustT -= dt; if (ents[p.id] && ents[p.id].mv && dustT <= 0) { dustT = 0.16; burst(p.x, p.y + 1, 1, 2, ['#c8a870', '#a88858'], { sp: 14, up: 12, life: 0.35, s: 2, g: 40 }); }
      if (marker) { marker.t += dt; if (!p.dest || marker.t > 6) marker = null; }
    }
    if (skip) return;
    var sx = shake ? Math.round((rnd() - 0.5) * shake) : 0, sy = shake ? Math.round((rnd() - 0.5) * shake) : 0;
    ctx.save(); ctx.translate(sx, sy); ctx.imageSmoothingEnabled = false;
    var cx = Math.round(cam.x), cy = Math.round(cam.y); cam.x = cx; cam.y = cy;
    if (gfx.chunked) gfx.draw(ctx, cx, cy, W, H); else ctx.drawImage(gfx.ground, cx, cy, W, H, 0, 0, W, H);
    if (Z.river) drawRiver(Z, cx, cy);
    (Z.lakes || (Z.pond ? [Z.pond] : [])).forEach(function (P0) { if (P0.x + P0.rx < cx || P0.x - P0.rx > cx + W || P0.y + P0.ry < cy || P0.y - P0.ry > cy + H) return; ctx.drawImage(lakeFrame(P0, Math.floor(g.t * 1.6) % 2), Math.round(P0.x - P0.rx - cx), Math.round(P0.y - P0.ry - cy)); });
    drawLines(Z, cx, cy);
    (Z.gather || []).forEach(function (sp) { if (!g.gatherSpotReady(sp)) return; var gx = sp.x - cx, gy = sp.y - cy; if (gx < -20 || gy < -20 || gx > W + 20 || gy > H + 20) return; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(g.t * 4 + sp.x); disc(gx, gy - 4, 10, 5, '#fff0a0'); ctx.globalAlpha = 1; disc(gx, gy - 3, 4, 2, '#ffe060'); if (!frozen && rnd() < 0.12) P({ x: sp.x + (rnd() - 0.5) * 16, y: sp.y, z: 4, vz: 22, gz: -8, life: 0.9, col: '#fff0a0', s: 2, sh: 'star' }); });
    var t = p.tgt; if (t && !t.dead && t.team === 'n') { dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, '#4aa8ff', 28, g.t * 2, true); dotRing(t.x, t.y, 0, t.r + 14, 0.4, '#a8d8ff', 22, -g.t * 1.5, true); } else if (t && !t.dead) { if (p.engaged) { dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, '#ff3030', 30, g.t * 2, false); dotRing(t.x, t.y, 0, t.r + 14, 0.55, '#ff8a60', 24, -g.t * 1.5, true); } else dotRing(t.x, t.y, 0, t.r + 8 + Math.sin(g.t * 6), 0.55, '#ffffff', 28, g.t * 2, true); }
    if (marker) { var mr = 5 + Math.sin(marker.t * 8) * 2; dotRing(marker.x, marker.y, 0, mr, 0.55, '#ffffff', 12, 0, false); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(marker.x - cx - 1), Math.round(marker.y - cy - 1), 3, 3); }
    g.party().forEach(function (e) { if (e.cast) dotRing(e.x, e.y, 0, 15 + Math.sin(g.t * 10) * 2, 0.55, CAST_COL[e.cast.id] || '#fff', 24, g.t * 4, false); });
    /* y-sorted things */
    var list = [], vx0 = cx - 60, vx1 = cx + W + 60, vy0 = cy - 60, vy1 = cy + H + 90;
    scen.forEach(function (s) { if (s.x > vx0 && s.x < vx1 && s.y > vy0 && s.y < vy1) list.push({ y: s.y, s: s }); });
    (Z.buildings || []).forEach(function (b) { if (b.x + b.w > vx0 && b.x < vx1 && b.y > vy0 && b.y - b.h < vy1) list.push({ y: b.y, b: b }); });
    if (Z.chimneys && !frozen) Z.chimneys.forEach(function (ch) { if (ch.x > vx0 && ch.x < vx1 && ch.y > vy0 && ch.y < vy1 + 200 && rnd() < 0.035) P({ x: ch.x, y: ch.y, z: ch.z, vx: 5 + rnd() * 6, vz: 13 + rnd() * 8, gz: -3, life: 2.4, col: '#c4c8d4', s: 3 }); });
    if (!frozen) critStep(dt); crit.forEach(function (c) { if (c.x > vx0 && c.x < vx1 && c.y > vy0 && c.y < vy1) list.push({ y: c.y, c: c }); });
    if (Z.fountain) { list.push({ y: Z.fountain.y + 24, fo: 1 }); if (!frozen && rnd() < 0.6) P({ x: Z.fountain.x + (rnd() - 0.5) * 6, y: Z.fountain.y, z: 52, vx: (rnd() - 0.5) * 36, vz: 30, gz: 130, life: 0.7, col: '#b0d8ff', s: 2 }); }
    all.forEach(function (e) { var o = ents[e.id]; if (e.dead && o.dead > 1.05) return; if (e.team === 'm' && Math.abs(e.x - cx - W / 2) > W && Math.abs(e.y - cy - H / 2) > H) return; list.push({ y: e.y, o: o }); });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (it) {
      if (it.b) { var bi = SP.building(it.b); ctx.drawImage(bi, Math.round(it.b.x - cx - 1), Math.round(it.b.y - cy - it.b.h - 1)); return; }
      if (it.c) { drawCrit(it.c, cx, cy); return; }
      if (it.fo) { var fi = fountainImg(Math.floor(g.t * 2) % 2); ctx.drawImage(fi, Math.round(Z.fountain.x - cx - 48), Math.round(Z.fountain.y - cy - 62)); return; }
      if (it.s) { var s = it.s; if (s.k === 'find' && (g.sv.found || {})[s.f.id]) return; var img = s.k === 'tree' ? SP.tree[s.i] : (s.k === 'deco' || s.k === 'find') ? SP.deco(s.d) : SP.rock[s.i]; if (s.d === 'glint') ctx.globalAlpha = 0.55 + 0.45 * Math.sin(g.t * 5 + s.x); if (s.d === 'shrine2') { ctx.globalAlpha = 0.16 + 0.08 * Math.sin(g.t * 3); disc(Math.round(s.x - cx), Math.round(s.y - cy - 26), 30, 22, '#7ad8ff'); ctx.globalAlpha = 1; } ctx.drawImage(img, Math.round(s.x - cx - img.width / 2), Math.round(s.y - cy - img.height + 3)); ctx.globalAlpha = 1; if (s.k === 'deco' && (s.d === 'lamp' || s.d === 'torch' || s.d === 'campfire')) { ctx.globalAlpha = 0.13 + 0.06 * Math.sin(g.t * 9 + s.x) + 0.03 * Math.sin(g.t * 23 + s.y); disc(Math.round(s.x - cx), Math.round(s.y - cy - (s.d === 'lamp' ? 30 : 24)), 22, 15, '#ffb050'); ctx.globalAlpha = 0.1; disc(Math.round(s.x - cx), Math.round(s.y - cy - (s.d === 'lamp' ? 30 : 24)), 11, 8, '#fff0b0'); ctx.globalAlpha = 1; } return; }
      var e = it.o.e, x = Math.round(e.x) - cx, y = Math.round(e.y) - cy; if (e.team === 'm') drawMon(it.o, x, y); else drawChar(it.o, x, y);
    });
    if (p.engaged && t && !t.dead) { var ax = Math.round(t.x - cx), ay = Math.round(t.y - cy - R3.headH(t) - 14 + Math.sin(g.t * 6) * 3); for (var q = 0; q < 8; q++) { ctx.fillStyle = '#300808'; ctx.fillRect(ax - (8 - q) - 1, ay + q, (8 - q) * 2 + 3, 1); } for (var q2 = 0; q2 < 7; q2++) { ctx.fillStyle = q2 < 2 ? '#ff7050' : '#ff2020'; ctx.fillRect(ax - (7 - q2), ay + q2 + 1, (7 - q2) * 2 + 1, 1); } }
    drawLv(cx, cy);
    drawFx();
    ctx.restore();
    atmosphere(cx, cy, W, H);
    if (scr) { ctx.globalAlpha = 0.45 * (1 - scr.t / scr.life); ctx.fillStyle = scr.col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    /* soft vignette so the field feels lit */
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#10182a'; ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6); ctx.globalAlpha = 1;
  };
})();
