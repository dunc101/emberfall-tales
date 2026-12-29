/* Emberfall Tales - pixel art: LPC sheet compositing + hand-coded terrain, trees, monsters, glyphs. */
(function () {
  var SP = window.SP = { ready: false, sheets: {}, mon: {}, tree: [], rock: [], FR: { walk: 9, walkw: 9, slash: 6, spellcast: 7, hurt: 6, shoot: 13 } };
  function anims(k) { return Object.keys(LPC_CHARS[k]).filter(function (a) { return Array.isArray(LPC_CHARS[k][a]); }); }
  var ED = Emberfall.ED, K = ED.K;
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  SP.cv = cv;
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function disc(g, cx, cy, rx, ry, c) { g.fillStyle = c; for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function tri(g, cx, top, h, halfw, c) { g.fillStyle = c; for (var i = 0; i < h; i++) { var w = Math.round(halfw * (i + 1) / h); g.fillRect(cx - w, top + i, w * 2 + 1, 1); } }
  function outline(src, col) {
    var w = src.width + 2, h = src.height + 2, o = cv(w, h), g = o.getContext('2d'), d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    g.fillStyle = col; for (var y = 0; y < src.height; y++) for (var x = 0; x < src.width; x++) { if (d[(y * src.width + x) * 4 + 3] > 0) continue; var n = 0;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var xx = x + q[0], yy = y + q[1]; if (xx >= 0 && yy >= 0 && xx < src.width && yy < src.height && d[(yy * src.width + xx) * 4 + 3] > 0) n = 1; }); if (n) g.fillRect(x + 1, y + 1, 1, 1); }
    g.drawImage(src, 1, 1); return o;
  }
  var seed = 12345; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function hash(x, y) { var h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return h ^ (h >>> 16); }

  /* ---------- LPC character sheets ---------- */
  SP.load = function (done) {
    var imgs = {}, pending = 0, bad = 0;
    function get(src) { if (imgs[src]) return imgs[src]; var im = new Image(); pending++; im.onload = function () { if (!--pending) build(); }; im.onerror = function () { bad++; if (!--pending) build(); }; im.src = 'assets/lpc/' + src; return (imgs[src] = im); }
    Object.keys(LPC_CHARS).forEach(function (k) { anims(k).forEach(function (a) { LPC_CHARS[k][a].forEach(function (l) { get(l[1]); }); }); });
    function build() {
      Object.keys(LPC_CHARS).forEach(function (k) {
        SP.sheets[k] = { atk: LPC_CHARS[k].atk, stance: LPC_CHARS[k].stance, draw: LPC_CHARS[k].draw, snd: LPC_CHARS[k].snd, glow: LPC_CHARS[k].glow };
        anims(k).forEach(function (a) {
          var fr = SP.FR[a], rows = a === 'hurt' ? 1 : 4, F = 64;
          LPC_CHARS[k][a].forEach(function (l) { var im = imgs[l[1]]; if (im.width) F = Math.max(F, im.height / rows); });
          var c = cv(F * fr, F * rows), g = c.getContext('2d');
          LPC_CHARS[k][a].forEach(function (l) {
            var im = imgs[l[1]]; if (!im.width) return; var f = im.height / rows, cols = Math.round(im.width / f);
            /* a layer cell may be bigger than 64 (oversize weapons); 'walk' oversize layers have 8 columns (no stand frame), so shift them by one */
            if (f === F && cols === fr) g.drawImage(im, 0, 0);
            else for (var r = 0; r < rows; r++) for (var q = 0; q < fr; q++) { var sc = cols === fr ? q : Math.max(0, q - 1); g.drawImage(im, sc * f, r * f, f, f, q * F + (F - f) / 2, r * F + (F - f) / 2, f, f); }
          });
          SP.sheets[k][a] = { c: c, F: F, n: fr, rows: rows };
        });
      });
      makeMonsters(); makeTrees(); makeTerrain(); SP.bad = bad; SP.ready = true; done();
    }
  };

  /* ---------- monsters (drawn in code, 2 frames each, facing right) ---------- */
  function makeMonsters() {
    function mk(w, h, fn) { var out = []; for (var f = 0; f < 2; f++) { var c = cv(w, h), g = c.getContext('2d'); fn(g, f); out.push(outline(c, '#1a0f14')); } return out; }
    SP.mon.hare = { fr: mk(26, 22, function (g, f) {
      var o = '#e8883a', l = '#f7b878', d = '#b8582a';
      rect(g, 6, 18 + f * 0, 3, 3, d); rect(g, 15 + f * 2 - 1, 18, 3, 3, d); rect(g, 11 - f * 2, 19, 3, 2, d);
      disc(g, 3, 12, 3, 3, '#ffd060'); disc(g, 3, 12, 2, 2, '#fff0a0');
      disc(g, 11, 13, 8, 6, o); disc(g, 10, 15, 6, 3, l); disc(g, 9, 10, 5, 2, '#f09a50');
      disc(g, 19, 9, 4, 4, o); rect(g, 17, 3 - f, 2, 6, o); rect(g, 20, 3 - f, 2, 6, o); rect(g, 18, 4 - f, 1, 4, '#f0a0a0'); rect(g, 21, 4 - f, 1, 4, '#f0a0a0');
      rect(g, 20, 8, 2, 2, '#2a1020'); rect(g, 20, 8, 1, 1, '#ffffff'); rect(g, 23, 10, 2, 1, '#d84a3a');
      for (var i = 0; i < 5; i++) rect(g, 7 + i * 2, 8 + (i % 2), 1, 1, '#ffb040');
    }), ax: 13, ay: 20 };
    SP.mon.gnasher = { fr: mk(40, 30, function (g, f) {
      var b = '#4a7a3a', l = '#6a9a4a', d = '#2f5028';
      rect(g, 8, 24, 4, 5 - f, d); rect(g, 15, 24, 4, 4 + f, d); rect(g, 22, 24, 4, 5 - f, d); rect(g, 28, 24, 4, 4 + f, d);
      disc(g, 18, 18, 14, 8, b); disc(g, 17, 21, 11, 4, l);
      for (var i = 0; i < 6; i++) tri(g, 8 + i * 4, 4 + Math.abs(2 - i) , 8 - Math.abs(2 - i) , 2, '#8a5a2a');
      for (var j = 0; j < 6; j++) rect(g, 8 + j * 4, 11 + Math.abs(2 - j), 1, 2, '#c8a060');
      disc(g, 31, 17, 6, 5, d); disc(g, 32, 18, 4, 3, '#5a8a40');
      rect(g, 35, 20, 2, 5, '#f4f0e0'); rect(g, 31, 21, 2, 4, '#f4f0e0'); rect(g, 33, 13, 3, 3, '#ff3030'); rect(g, 34, 14, 1, 1, '#ffe0a0');
      rect(g, 4, 17, 6, 3, d);
    }), ax: 20, ay: 27 };
    SP.mon.boss = { fr: mk(64, 70, function (g, f) {
      var b = '#6a2418', l = '#8a3a22', d = '#3a1410', lava = '#ff8a20';
      rect(g, 18, 56, 10, 12 - f * 2, d); rect(g, 36, 56, 10, 10 + f * 2, d); rect(g, 16, 66 - f * 2, 14, 3, '#201010'); rect(g, 34, 64 + f * 2, 14, 3, '#201010');
      disc(g, 32, 40, 17, 18, b); disc(g, 28, 36, 11, 12, l);
      disc(g, 11, 38 + f * 2, 7, 11, b); disc(g, 53, 38 - f * 2, 7, 11, b); disc(g, 11, 50 + f * 2, 6, 5, d); disc(g, 53, 50 - f * 2, 6, 5, d);
      disc(g, 32, 17, 11, 10, b); disc(g, 29, 15, 7, 6, l);
      tri(g, 19, 2, 11, 3, '#1a1a1a'); tri(g, 45, 2, 11, 3, '#1a1a1a');
      for (var i = 0; i < 5; i++) tri(g, 22 + i * 5, 0 + Math.abs(2 - i), 8 + f * 2 - Math.abs(2 - i), 2, i % 2 ? '#ffb040' : '#ff6a20');
      rect(g, 25, 16, 5, 4, '#ffe060'); rect(g, 35, 16, 5, 4, '#ffe060'); rect(g, 27, 17, 2, 2, '#fff'); rect(g, 37, 17, 2, 2, '#fff'); rect(g, 27, 24, 11, 2, d); rect(g, 29, 25, 2, 2, '#f4f0e0'); rect(g, 34, 25, 2, 2, '#f4f0e0');
      for (var k = 0; k < 7; k++) { rect(g, 24 + k * 2, 34 + (k * 5 % 9), 1, 4, lava); rect(g, 25 + k * 3 % 17, 46 + k * 3 % 7, 3, 1, lava); }
      rect(g, 30, 30, 2, 14, lava); rect(g, 22, 40, 8, 1, lava); rect(g, 34, 44, 9, 1, lava);
    }), ax: 32, ay: 66 };
    ['hare', 'gnasher', 'boss'].forEach(function (k) { var m = SP.mon[k]; m.ax += 1; m.ay += 1; });
  }

  /* ---------- trees and rocks ---------- */
  function makeTrees() {
    function pine(c1, c2, c3, h) { var c = cv(34, h), g = c.getContext('2d'); rect(g, 15, h - 10, 5, 10, '#5a3a22'); rect(g, 15, h - 10, 2, 10, '#7a5030');
      for (var i = 0; i < 3; i++) { var top = 2 + i * ((h - 18) / 3 | 0), hh = (h - 14) / 2 | 0; tri(g, 17, top, hh, 8 + i * 3, c1); tri(g, 15, top, hh, 5 + i * 2, c2); rect(g, 17 + 6 + i * 2, top + hh - 2, 4, 1, c3); } return outline(c, '#10200f'); }
    SP.tree = [pine('#2a6a34', '#3e8a44', '#1c4a26', 52), pine('#336f2e', '#4a9040', '#1f4a1c', 46)];
    var o = cv(38, 46), g = o.getContext('2d'); rect(g, 16, 30, 6, 15, '#5a3a22'); rect(g, 16, 30, 2, 15, '#7a5030'); disc(g, 19, 20, 16, 14, '#2f7a3a'); disc(g, 14, 16, 10, 8, '#4a9a48'); disc(g, 24, 24, 9, 7, '#276a30'); rect(g, 10, 12, 2, 2, '#7aca62'); rect(g, 22, 10, 2, 2, '#7aca62');
    SP.tree.push(outline(o, '#10200f'));
    var d = cv(34, 50), g2 = d.getContext('2d'); rect(g2, 15, 18, 5, 32, '#2a1c1c'); rect(g2, 8, 14, 3, 12, '#2a1c1c'); rect(g2, 24, 10, 3, 14, '#2a1c1c'); rect(g2, 9, 24, 8, 2, '#2a1c1c'); rect(g2, 20, 20, 7, 2, '#2a1c1c'); rect(g2, 16, 20, 1, 20, '#ff7a20'); rect(g2, 8, 16, 1, 6, '#ff7a20');
    SP.tree.push(outline(d, '#0a0608'));
    var r = cv(20, 14), gr = r.getContext('2d'); disc(gr, 10, 8, 8, 5, '#8a8a92'); disc(gr, 8, 6, 5, 3, '#b0b0b8'); rect(gr, 12, 9, 5, 2, '#6a6a72'); SP.rock.push(outline(r, '#1a1a20'));
    var r2 = cv(14, 10), g3 = r2.getContext('2d'); disc(g3, 7, 6, 5, 3, '#7a7a82'); disc(g3, 6, 5, 3, 2, '#a0a0a8'); SP.rock.push(outline(r2, '#1a1a20'));
  }

  /* ---------- terrain: painted once into one big canvas ---------- */
  var PATH = [[110, 450], [260, 440], [420, 400], [560, 360], [700, 400], [780, 470], [900, 520], [1000, 470], [1100, 450], [1230, 450], [1330, 450]];
  var BRANCH = [[420, 400], [430, 270], [440, 190]], BRANCH2 = [[700, 400], [690, 560], [650, 700]], BRANCH3 = [[900, 520], [940, 300], [920, 240]];
  [PATH, BRANCH, BRANCH2, BRANCH3].forEach(function (p) { p.forEach(function (q) { q[0] *= K; q[1] *= K; }); });
  SP.path = [PATH, BRANCH, BRANCH2, BRANCH3];
  function segd(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  function pathDist(x, y) { var m = 999; SP.path.forEach(function (p) { for (var i = 0; i < p.length - 1; i++) m = Math.min(m, segd(x, y, p[i], p[i + 1]) - (p === PATH ? 2 : 0)); }); return m; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function makeTerrain() {
    var W = ED.W, H = ED.H, c = cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, P = ED.pond;
    var G = ['#3f8f3d', '#4aa046', '#347f36', '#56ac4e'].map(hex), DIRT = ['#c49a62', '#b58a54', '#d2aa72', '#9a7444'].map(hex), SC = ['#3b2b30', '#46343a', '#2f2227', '#523a3c'].map(hex);
    var WAT = ['#2a5aa0', '#3470b8', '#4a8ad0'].map(hex), SAND = ['#d8c890', '#c8b880'].map(hex), ROCK = ['#7a7a84', '#6a6a74', '#8e8e98', '#54545e'].map(hex);
    var cave = function (x, y) { var dx = (x - 1330 * K) / (175 * K), dy = (y - 450 * K) / (215 * K); return dx * dx + dy * dy + (hash(x >> 4, y >> 4) % 100) / 700 < 1 && x > 1150 * K; };
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var col, h = hash(x, y), h2 = hash(x >> 1, y >> 1), pd = 999, wx = (x - P.x) / P.rx, wy = (y - P.y) / P.ry, wd = wx * wx + wy * wy;
      if (y < 34) { var s = ((y + (hash(x >> 3, 0) % 3)) / 5 | 0) % 2; col = y < 3 ? ROCK[2] : y > 29 ? ROCK[3] : (h2 % 9 === 0 ? ROCK[3] : ROCK[s]); if ((x + y * 3) % 23 === 0 && y > 5) col = ROCK[3]; }
      else if (wd < 1) { col = wd > 0.8 ? WAT[1] : WAT[0]; if (h % 31 === 0) col = WAT[2]; }
      else if (wd < 1.22) col = SAND[h2 % 3 === 0 ? 1 : 0];
      else if (cave(x, y)) { col = SC[h2 % 5 === 0 ? 3 : h2 % 3 === 0 ? 1 : (h % 7 === 0 ? 2 : 0)]; }
      else if ((pd = pathDist(x, y)) < 13) { col = DIRT[h % 11 === 0 ? 3 : h2 % 5 === 0 ? 1 : h % 17 === 0 ? 2 : 0]; }
      else if (pd < 16 && h % 3 === 0) col = DIRT[1];
      else { col = G[h2 % 13 === 0 ? 3 : h2 % 7 === 0 ? 1 : h2 % 5 === 0 ? 2 : 0]; }
      var i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    /* grass tufts, flowers, pebbles, lava cracks */
    seed = 777; for (var n = 0; n < 5000; n++) { var tx = rnd() * W | 0, ty = 34 + rnd() * (H - 34) | 0, wx2 = (tx - P.x) / P.rx, wy2 = (ty - P.y) / P.ry; if (pathDist(tx, ty) < 18 || wx2 * wx2 + wy2 * wy2 < 1.3 || (tx > 1150 * K && Math.abs(ty - 450 * K) < 230 * K)) continue; rect(g, tx, ty, 1, 3, '#2a6a2e'); rect(g, tx + 2, ty + 1, 1, 2, '#2a6a2e'); rect(g, tx + 1, ty, 1, 2, '#6cc45a'); }
    var fc = ['#ffffff', '#ffe060', '#ff80b0', '#80b0ff'];
    for (var m = 0; m < 600; m++) { var fx = rnd() * W | 0, fy = 40 + rnd() * (H - 40) | 0; if (pathDist(fx, fy) < 18 || (fx > 1150 * K && Math.abs(fy - 450 * K) < 230 * K)) continue; rect(g, fx, fy, 2, 2, fc[m % 4]); rect(g, fx, fy + 2, 1, 2, '#2a6a2e'); }
    for (var q = 0; q < 320; q++) { var px2 = rnd() * W | 0, py2 = 40 + rnd() * (H - 40) | 0; if (pathDist(px2, py2) < 11) rect(g, px2, py2, 2, 1, '#8a8a8a'); }
    for (var k = 0; k < 90; k++) { var lx = 1190 * K + rnd() * 280 * K | 0, ly = 260 * K + rnd() * 380 * K | 0, len = 6 + rnd() * 16 | 0, dir = rnd() < 0.5; for (var s2 = 0; s2 < len; s2++) { rect(g, lx + (dir ? s2 : 0), ly + (dir ? 0 : s2) + (s2 % 4 === 0 ? 1 : 0), 1, 1, s2 % 3 ? '#ff7a20' : '#ffc040'); } }
    SP.ground = c;
    /* water ripple overlay frames */
    SP.water = [0, 1].map(function (f) { var w = cv(P.rx * 2 + 2, P.ry * 2 + 2), wg = w.getContext('2d'); for (var yy = 4; yy < P.ry * 2; yy += 7) for (var xx = (f * 6 + yy * 3) % 22; xx < P.rx * 2; xx += 22) { var ex = (xx - P.rx) / P.rx, ey = (yy - P.ry) / P.ry; if (ex * ex + ey * ey < 0.7) rect(wg, xx, yy, 7, 1, '#9ac8f0'); } return w; });
  }
  /* 5x7 glyphs for effects */
  SP.glyph = {
    Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'], '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '+': ['00100', '00100', '11111', '00100', '00100'], 'N': ['01010', '11111', '01010', '11111', '01010'], '*': ['00100', '10101', '01110', '11111', '01110', '10101', '00100'], 'D': ['00100', '01110', '11111', '01110', '00100']
  };
  SP.glyphDraw = function (g, name, x, y, s, col) { var m = SP.glyph[name]; g.fillStyle = col; for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c] === '1') g.fillRect(Math.round(x + c * s), Math.round(y + r * s), s, s); };
  SP.pathPoints = PATH;
})();
