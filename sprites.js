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
    var SHIRT = 'torso/clothes/longsleeve/longsleeve/male/';
    var imgs = {}, pending = 0, bad = 0;
    function get(src) { if (imgs[src]) return imgs[src]; var im = new Image(); pending++; im.onload = function () { if (!--pending) build(); }; im.onerror = function () { bad++; if (!--pending) build(); }; im.src = 'assets/lpc/' + src; return (imgs[src] = im); }
    Object.keys(LPC_CHARS).forEach(function (k) { anims(k).forEach(function (a) { LPC_CHARS[k][a].forEach(function (l) { get(l[1]); }); }); });
    ['walk', 'slash', 'spellcast', 'hurt'].forEach(function (a) { get(SHIRT + a + '.png'); });
    /* draw a list of [z, path, tint?] layers into one animation strip (rows: up, left, down, right; hurt has one row) */
    function compose(layers, a) {
      var fr = SP.FR[a], rows = a === 'hurt' ? 1 : 4, F = 64;
      layers.forEach(function (l) { var im = imgs[l[1]]; if (im && im.width) F = Math.max(F, im.height / rows); });
      var c = cv(F * fr, F * rows), g = c.getContext('2d');
      layers.forEach(function (l) {
        var im = imgs[l[1]]; if (!im || !im.width) return; var f = im.height / rows, cols = Math.round(im.width / f), src = im;
        if (l[2] || l[3] != null || l[5]) {
          src = cv(im.width, im.height); var tg = src.getContext('2d'); tg.drawImage(im, 0, 0);
          if (l[5]) { tg.globalCompositeOperation = 'color'; tg.fillStyle = l[5]; tg.fillRect(0, 0, im.width, im.height); }
          if (l[2]) { tg.globalCompositeOperation = 'multiply'; tg.fillStyle = l[2]; tg.fillRect(0, 0, im.width, im.height); tg.globalCompositeOperation = 'destination-in'; tg.drawImage(im, 0, 0); tg.globalCompositeOperation = 'source-over'; }
          /* l[3], l[4]: keep only the rows y0..y1 of every frame (a tunic is a robe cut off at the hips, a belt is a thin band of it) */
          if (l[3] != null) for (var cr = 0; cr < rows; cr++) for (var cq = 0; cq < cols; cq++) { tg.clearRect(cq * f, cr * f, f, l[3]); tg.clearRect(cq * f, cr * f + l[4], f, f - l[4]); }
        }
        /* a layer cell may be bigger than 64 (oversize weapons); 'walk' oversize layers have 8 columns (no stand frame), so shift them by one */
        if (f === F && cols === fr) g.drawImage(src, 0, 0);
        else for (var r = 0; r < rows; r++) for (var q = 0; q < fr; q++) { var sc = cols === fr ? q : Math.max(0, q - 1); g.drawImage(src, sc * f, r * f, f, f, q * F + (F - f) / 2, r * F + (F - f) / 2, f, f); }
      });
      return { c: c, F: F, n: fr, rows: rows };
    }
    /* every layer path the manifest knows, per animation: the parts bin for gear looks */
    function bin() { SP.pool = {}; ['walk', 'walkw', 'slash', 'spellcast', 'hurt'].forEach(function (a) { (SP.pool[a] = SP.pool[a] || {})[SHIRT + (a === 'walkw' ? 'walk' : a) + '.png'] = 30; }); Object.keys(LPC_CHARS).forEach(function (k) { anims(k).forEach(function (a) { var P = SP.pool[a] = SP.pool[a] || {}; LPC_CHARS[k][a].forEach(function (l) { P[l[1]] = l[0]; }); }); }); }
    var PLAYER_BASE = ['body/bodies/male', 'head/heads/human/male', 'eyes/human/adult/default'], TPL = { staff: 'WHM', sword: 'WAR', dagger: 'THF', mace: 'WAR', none: 'WAR' };
    /* the player's look: layers chosen by equipped gear. spec = { weapon, sub, head, body, legs, feet } each { p: path prefix, c: colour, t: tint } or null */
    SP.look = function (spec) {
      var key = 'P' + JSON.stringify(spec); if (SP.sheets[key]) return key;
      var wp = spec.weapon ? spec.weapon.p : '', tpl = LPC_CHARS[TPL[/magic/.test(wp) ? 'staff' : /dagger/.test(wp) ? 'dagger' : /mace/.test(wp) ? 'mace' : /sword/.test(wp) ? 'sword' : 'none']];
      var sh = SP.sheets[key] = { atk: tpl.atk, stance: tpl.stance, draw: tpl.draw, snd: tpl.snd, glow: tpl.glow };
      ['walk', 'walkw', 'slash', 'spellcast', 'hurt'].forEach(function (a) {
        var P = SP.pool[a] || {}, out = [];
        var ch = spec.ch, fem = ch && ch.body === 'female';
        function add(p, c, t, y0, y1, dz, hue) { if (fem && /\/male\b/.test(p)) { var fp = p.replace(/\/male\b/, '/female'); if (Object.keys(P).some(function (q) { return q.indexOf(fp) === 0; })) p = fp; } Object.keys(P).forEach(function (path) { if (path.indexOf(p) === 0 && (!c || path.slice(-c.length - 4) === c + '.png')) out.push([P[path] + (dz || 0), path, t || null, y0 == null ? null : y0, y1, hue || null]); }); }
        var bo = spec.base && ED.baseOutfit && ED.baseOutfit[spec.base];
        if (ch) { var sk = ED.tintOf(ED.skinColor(ch)), ey = ED.tintOf(ED.eyeColors[ch.eyes]), hr = ED.tintOf(ED.hairColor(ch)); add('body/bodies/' + ch.body, null, sk[1], null, null, 0, sk[0]); add('head/heads/human/' + (ch.face === 'soft' ? 'female' : 'male'), null, sk[1], null, null, 0, sk[0]); add('eyes/human/adult/default', null, ey[1], null, null, 0, ey[0]); if (!spec.head && !(bo && bo.hood) && ch.hair.s !== 'bald') add('hair/plain/adult', null, hr[1], ch.hair.s === 'crop' ? 0 : null, ch.hair.s === 'crop' ? 27 : null, 0, hr[0]); } else PLAYER_BASE.forEach(function (p) { add(p); });
        if (!ch && !spec.head && !(bo && bo.hood)) add('hair/plain/adult');
        /* the base outfit: shows wherever a slot is empty, and has no stats */
        if (bo) {
          if (!spec.feet) add('feet/boots/basic/male', null, bo.shoes);
          if (!spec.legs) add('legs/pants/male', null, bo.pants);
          if (!spec.body) { add(SHIRT, null, bo.tunic); add(SHIRT, null, bo.belt, 40, 42, 0.5); }
          if (!spec.head && bo.hood) add('hat/cloth/hood/adult', null, bo.hood);
        }
        ['feet', 'legs', 'body', 'head', 'weapon', 'sub'].forEach(function (s) { if (spec[s]) add(spec[s].p, spec[s].c, spec[s].t); });
        out.sort(function (x, y) { return x[0] - y[0]; }); sh[a] = compose(out, a);
      });
      return key;
    };
    function build() {
      bin();
      Object.keys(LPC_CHARS).forEach(function (k) {
        SP.sheets[k] = { atk: LPC_CHARS[k].atk, stance: LPC_CHARS[k].stance, draw: LPC_CHARS[k].draw, snd: LPC_CHARS[k].snd, glow: LPC_CHARS[k].glow };
        anims(k).forEach(function (a) { SP.sheets[k][a] = compose(LPC_CHARS[k][a], a); });
      });
      makeMonsters(); makeTrees(); SP.bad = bad; SP.ready = true; done();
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
    SP.mon.jackal = { fr: mk(36, 26, function (g, f) { var b = '#b8884a', l = '#d8b070', d = '#7a5a30'; rect(g, 7, 20, 3, 5 + f, d); rect(g, 13, 20, 3, 6 - f, d); rect(g, 22, 20, 3, 5 + f, d); rect(g, 28, 20, 3, 6 - f, d); disc(g, 17, 15, 13, 6, b); disc(g, 16, 17, 10, 3, l); disc(g, 30, 12, 5, 4, b); tri(g, 28, 4, 5, 2, b); tri(g, 32, 4, 5, 2, b); rect(g, 32, 11, 2, 2, '#2a1010'); rect(g, 34, 13, 2, 1, '#2a1010'); rect(g, 3, 11, 9, 3, d); rect(g, 1, 10, 4, 2, b); }), ax: 18, ay: 25 };
    SP.mon.imp = { fr: mk(24, 30, function (g, f) { var b = '#4a8a4a', l = '#7ac27a', d = '#2a5a2a'; rect(g, 7, 22, 3, 6 + f, d); rect(g, 14, 22, 3, 7 - f, d); disc(g, 12, 17, 6, 6, b); disc(g, 12, 18, 4, 3, l); rect(g, 3, 14 + f, 3, 6, b); rect(g, 18, 15 - f, 3, 6, b); disc(g, 12, 8, 6, 5, b); tri(g, 6, 1, 5, 2, '#c8c040'); tri(g, 18, 1, 5, 2, '#c8c040'); tri(g, 3, 6, 4, 2, b); tri(g, 21, 6, 4, 2, b); rect(g, 8, 7, 3, 2, '#ffe060'); rect(g, 14, 7, 3, 2, '#ffe060'); rect(g, 10, 11, 5, 1, '#1a2a1a'); }), ax: 12, ay: 29 };
    SP.mon.mush = { fr: mk(32, 30, function (g, f) { rect(g, 11, 14, 10, 12, '#d8c8a8'); rect(g, 11, 14, 3, 12, '#f0e4c8'); rect(g, 9, 25 + f, 5, 4 - f, '#b8a888'); rect(g, 18, 25 - f + 1, 5, 4, '#b8a888'); disc(g, 16, 11, 15, 10, '#8a5a9a'); disc(g, 13, 8, 9, 5, '#a878ba'); rect(g, 8, 8, 4, 3, '#e8d8f0'); rect(g, 19, 6, 5, 4, '#e8d8f0'); rect(g, 22, 12, 3, 3, '#e8d8f0'); rect(g, 12, 17, 3, 3, '#1a1018'); rect(g, 18, 17, 3, 3, '#1a1018'); rect(g, 13, 22, 6, 1, '#1a1018'); }), ax: 16, ay: 29 };
    SP.mon.stag = { fr: mk(48, 42, function (g, f) { var b = '#8a7a6a', l = '#b0a090', d = '#5a4a3a'; rect(g, 10, 28, 3, 11 - f, d); rect(g, 17, 28, 3, 10 + f, d); rect(g, 29, 28, 3, 11 - f, d); rect(g, 36, 28, 3, 10 + f, d); disc(g, 24, 24, 16, 7, b); disc(g, 23, 26, 12, 3, l); disc(g, 40, 15, 5, 5, b); rect(g, 42, 17, 5, 3, l); rect(g, 43, 14, 2, 2, '#2a1010'); rect(g, 4, 19, 6, 4, l); rect(g, 36, 3, 2, 10, '#e8e0d0'); rect(g, 32, 4, 5, 2, '#e8e0d0'); rect(g, 42, 3, 2, 10, '#e8e0d0'); rect(g, 41, 3, 5, 2, '#e8e0d0'); rect(g, 33, 8, 4, 2, '#e8e0d0'); }), ax: 24, ay: 40 };
    SP.mon.spider = { fr: mk(44, 28, function (g, f) { var b = '#4a3a5a', d = '#2a1a3a'; for (var i = 0; i < 4; i++) { var ly = 6 + i * 4 + (i % 2 ? f : -f); rect(g, 2 + i * 2, ly, 12 - i, 2, d); rect(g, 30 + i, ly, 12 - i, 2, d); rect(g, 2 + i * 2, ly, 2, 14 - i * 2, d); rect(g, 40 - i * 2 + 1, ly, 2, 14 - i * 2, d); } disc(g, 22, 16, 10, 8, b); disc(g, 22, 8, 7, 6, d); disc(g, 20, 17, 6, 5, '#6a4a7a'); rect(g, 18, 6, 3, 3, '#ff3030'); rect(g, 24, 6, 3, 3, '#ff3030'); rect(g, 20, 12, 2, 2, '#e8e0d0'); rect(g, 24, 12, 2, 2, '#e8e0d0'); rect(g, 20, 17, 4, 3, '#c04070'); }), ax: 22, ay: 26 };
    SP.mon.wraith = { fr: mk(30, 40, function (g, f) { var b = '#8a8ab8', l = '#b8b8e0', d = '#4a4a78'; for (var i = 0; i < 5; i++) tri(g, 5 + i * 5, 28 + (i % 2) * 3 + f * (i % 2 ? 1 : -1), 9 + (i % 2) * 2, 2, i % 2 ? d : b); disc(g, 15, 14, 11, 14, b); disc(g, 13, 11, 7, 8, l); disc(g, 15, 9, 8, 7, d); rect(g, 11, 8, 3, 4, '#60ffd0'); rect(g, 17, 8, 3, 4, '#60ffd0'); rect(g, 13, 15, 5, 2, '#1a1a3a'); rect(g, 3, 18 + f, 4, 7, b); rect(g, 24, 19 - f, 4, 7, b); }), ax: 15, ay: 39 };
    SP.mon.crawler = { fr: mk(48, 24, function (g, f) { var b = '#c05a20', d = '#6a2a10', l = '#ffb040'; for (var i = 0; i < 4; i++) { disc(g, 9 + i * 10, 13, 6, 7, i % 2 ? b : '#a04a18'); rect(g, 7 + i * 10, 8, 4, 2, l); rect(g, 6 + i * 10, 19 + (i + f) % 2, 2, 4, d); rect(g, 12 + i * 10, 19 + (i + f + 1) % 2, 2, 4, d); } disc(g, 43, 12, 5, 6, '#e87028'); rect(g, 45, 8, 2, 2, '#ffe060'); rect(g, 45, 13, 2, 2, '#ffe060'); rect(g, 42, 17, 5, 1, '#3a1a08'); }), ax: 24, ay: 22 };
    SP.mon.golem = { fr: mk(44, 52, function (g, f) { var b = '#6a5a5a', d = '#3a2a2a', l = '#8a7a7a', lava = '#ff8a20'; rect(g, 10, 36, 9, 14 - f, d); rect(g, 25, 36, 9, 13 + f, d); rect(g, 8, 48 - f, 12, 3, '#2a1a1a'); rect(g, 24, 47 + f, 12, 3, '#2a1a1a'); rect(g, 8, 12, 28, 26, b); rect(g, 8, 12, 28, 4, l); rect(g, 8, 12, 4, 26, l); rect(g, 31, 12, 5, 26, d); rect(g, 0, 14 + f * 2, 9, 20, b); rect(g, 35, 14 - f * 2, 9, 20, b); rect(g, 0, 30 + f * 2, 9, 6, d); rect(g, 35, 30 - f * 2, 9, 6, d); rect(g, 14, 0, 16, 13, l); rect(g, 14, 0, 16, 3, '#9a8a8a'); rect(g, 17, 5, 4, 3, '#ffe060'); rect(g, 24, 5, 4, 3, '#ffe060'); rect(g, 18, 10, 8, 1, d); rect(g, 20, 14, 2, 18, lava); rect(g, 12, 24, 10, 1, lava); rect(g, 24, 28, 8, 1, lava); rect(g, 14, 18, 1, 8, lava); rect(g, 29, 18, 1, 6, lava); }), ax: 22, ay: 50 };
    /* v5 body shapes (recoloured per monster with a tint) */
    SP.mon.slime = { fr: mk(32, 26, function (g, f) { disc(g, 16, 17, 14, 9 - f, '#5ab85a'); disc(g, 13, 13, 9, 5, '#8ad88a'); rect(g, 10, 13, 3, 4, '#1a2a1a'); rect(g, 19, 13, 3, 4, '#1a2a1a'); rect(g, 12, 20, 8, 1, '#2a4a2a'); }), ax: 16, ay: 24 };
    SP.mon.crab = { fr: mk(40, 24, function (g, f) { disc(g, 20, 15, 12, 7, '#d86a4a'); disc(g, 18, 12, 8, 4, '#f09a7a'); rect(g, 3, 6 - f * 2, 7, 6, '#d86a4a'); rect(g, 30, 6 - (1 - f) * 2, 7, 6, '#d86a4a'); rect(g, 15, 7, 2, 3, '#1a1a1a'); rect(g, 23, 7, 2, 3, '#1a1a1a'); for (var i = 0; i < 3; i++) { rect(g, 6 + i * 3, 19 + (i + f) % 2, 2, 4, '#a8442a'); rect(g, 30 - i * 3, 19 + (i + f + 1) % 2, 2, 4, '#a8442a'); } }), ax: 20, ay: 22 };
    SP.mon.bird = { fr: mk(44, 34, function (g, f) { disc(g, 22, 18, 9, 6, '#8a7a6a'); disc(g, 30, 14, 5, 4, '#a89a8a'); rect(g, 34, 14, 6, 2, '#e8b040'); rect(g, 31, 12, 2, 2, '#1a1a1a'); rect(g, 8, f ? 2 : 12, 16, 5, '#6a5a4a'); rect(g, 22, f ? 3 : 13, 14, 5, '#7a6a5a'); rect(g, 12, 24, 3, 6, '#e8b040'); rect(g, 6, 16, 6, 3, '#6a5a4a'); }), ax: 22, ay: 30 };
    SP.mon.bug = { fr: mk(30, 22, function (g, f) { disc(g, 15, 13, 10, 6, '#4a4a6a'); disc(g, 13, 10, 6, 3, '#7a7a9a'); rect(g, 21, 10, 5, 4, '#2a2a3a'); rect(g, 24, 9, 2, 2, '#ff4040'); for (var i = 0; i < 3; i++) { rect(g, 7 + i * 5, 17 + (i + f) % 2, 1, 4, '#2a2a3a'); } rect(g, 3, 8 + f, 4, 2, '#7a7a9a'); }), ax: 15, ay: 20 };
    SP.mon.humanoid = { fr: mk(26, 44, function (g, f) { rect(g, 8, 28, 4, 14 - f, '#4a4a56'); rect(g, 15, 28, 4, 13 + f, '#4a4a56'); rect(g, 6, 13, 15, 16, '#8a8a9a'); rect(g, 6, 13, 15, 3, '#b0b0c0'); rect(g, 2, 14 + f, 4, 13, '#8a8a9a'); rect(g, 21, 15 - f, 4, 13, '#8a8a9a'); disc(g, 13, 8, 6, 6, '#d8c8b0'); rect(g, 10, 6, 2, 2, '#1a1a1a'); rect(g, 15, 6, 2, 2, '#1a1a1a'); rect(g, 7, 2, 12, 3, '#6a5a4a'); rect(g, 23, 10, 2, 20, '#c8d0e0'); }), ax: 13, ay: 42 };
    SP.mon.serpent = { fr: mk(48, 34, function (g, f) { for (var i = 0; i < 9; i++) disc(g, 6 + i * 4, 22 + Math.round(Math.sin(i * 0.9 + f * 1.5) * 5), 5, 4, i % 2 ? '#3a8a8a' : '#4aa0a0'); disc(g, 42, 12 + f, 6, 5, '#4aa0a0'); rect(g, 44, 9 + f, 2, 2, '#ffe060'); rect(g, 46, 14 + f, 4, 1, '#e04a4a'); }), ax: 24, ay: 30 };
    SP.mon.scorpion = { fr: mk(44, 30, function (g, f) { disc(g, 20, 20, 12, 6, '#a88040'); disc(g, 18, 17, 7, 3, '#d8b070'); for (var i = 0; i < 5; i++) disc(g, 30 + i * 2, 12 - i * 2 + f, 3, 3, '#a88040'); rect(g, 40, 3 + f, 3, 6, '#ff6a40'); rect(g, 4, 14 - f * 2, 6, 5, '#a88040'); rect(g, 4, 22 + f, 6, 4, '#a88040'); for (var k = 0; k < 3; k++) rect(g, 12 + k * 5, 24 + (k + f) % 2, 1, 5, '#6a5028'); rect(g, 6, 18, 2, 2, '#1a1a1a'); }), ax: 22, ay: 28 };
    SP.mon.frog = { fr: mk(34, 26, function (g, f) { disc(g, 17, 16, 12, 8, '#5a9a4a'); disc(g, 17, 19, 9, 4, '#a8d890'); disc(g, 9, 8, 4, 4, '#7aba6a'); disc(g, 25, 8, 4, 4, '#7aba6a'); rect(g, 8, 7, 3, 3, '#ffe060'); rect(g, 24, 7, 3, 3, '#ffe060'); rect(g, 6, 22 - f, 6, 3, '#3a7a2a'); rect(g, 22, 22 - f, 6, 3, '#3a7a2a'); rect(g, 12, 18, 10, 1, '#2a4a2a'); }), ax: 17, ay: 25 };
    SP.mon.drake = { fr: mk(60, 48, function (g, f) { disc(g, 28, 28, 16, 9, '#a83a2a'); disc(g, 26, 25, 11, 5, '#d85a3a'); disc(g, 46, 20, 7, 6, '#a83a2a'); rect(g, 50, 22, 9, 3, '#a83a2a'); rect(g, 51, 17, 2, 2, '#ffe060'); rect(g, 10, 24, 14, 4, '#7a2a1a'); rect(g, 4, 26 + f, 8, 3, '#7a2a1a'); rect(g, 20, f ? 4 : 10, 16, 18, '#c84a3a'); rect(g, 22, f ? 6 : 12, 12, 2, '#e87a5a'); rect(g, 18, 36, 4, 9 - f, '#7a2a1a'); rect(g, 34, 36, 4, 8 + f, '#7a2a1a'); }), ax: 30, ay: 46 };
    SP.mon.boar = { fr: mk(44, 32, function (g, f) { disc(g, 22, 19, 16, 9, '#6a4a3a'); disc(g, 20, 16, 11, 5, '#8a6a5a'); disc(g, 36, 19, 7, 6, '#6a4a3a'); rect(g, 40, 20, 6, 4, '#4a3024'); rect(g, 41, 24, 2, 5, '#f4f0e0'); rect(g, 37, 14, 3, 3, '#ff4040'); for (var i = 0; i < 6; i++) rect(g, 10 + i * 4, 9 + (i % 2), 1, 5, '#4a3024'); rect(g, 10, 26, 4, 5 - f, '#4a3024'); rect(g, 17, 26, 4, 4 + f, '#4a3024'); rect(g, 28, 26, 4, 5 - f, '#4a3024'); rect(g, 33, 26, 4, 4 + f, '#4a3024'); }), ax: 22, ay: 30 };
    SP.mon.wisp = { fr: mk(26, 36, function (g, f) { disc(g, 13, 14, 10, 10, '#7ad8ff'); disc(g, 13, 13, 7, 7, '#c8f4ff'); disc(g, 13, 12, 3, 3, '#ffffff'); for (var i = 0; i < 4; i++) disc(g, 13 + Math.round(Math.sin(i + f * 2) * 3), 25 + i * 2, 5 - i, 3, 'rgba(122,216,255,0.6)'); rect(g, 9, 12, 2, 3, '#1a3a5a'); rect(g, 16, 12, 2, 3, '#1a3a5a'); }), ax: 13, ay: 34 };    ['hare', 'gnasher', 'boss', 'jackal', 'imp', 'mush', 'stag', 'spider', 'wraith', 'crawler', 'golem'].forEach(function (k) { var m = SP.mon[k]; m.ax += 1; m.ay += 1; });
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

  /* ---------- terrain: one big canvas per zone, painted once when you first enter it ---------- */
  function segd(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  SP.pdist = function (Z, x, y) { var m = 999, P = Z.paths || []; for (var k = 0; k < P.length; k++) for (var i = 0; i < P[k].length - 1; i++) m = Math.min(m, segd(x, y, P[k][i], P[k][i + 1]) - (k === 0 ? 2 : 0)); return m; };
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var PAL = {
    plains: { base: ['#3f8f3d', '#4aa046', '#347f36', '#56ac4e'], path: ['#c49a62', '#b58a54', '#d2aa72', '#9a7444'] },
    forest: { base: ['#2a6532', '#357a3c', '#22562a', '#418a47'], path: ['#8a6a44', '#7a5a38', '#9a7a52', '#6a4a2c'] },
    scorch: { base: ['#3b2b30', '#46343a', '#2f2227', '#523a3c'], path: ['#6a5a5a', '#5a4a4a', '#7a6a6a', '#4a3a3a'] },
    town: { base: ['#3f8f3d', '#4aa046', '#347f36', '#56ac4e'], path: ['#c49a62', '#b58a54', '#d2aa72', '#9a7444'] }
  };
  var COBBLE = ['#8e8a84', '#7e7a74', '#9e9a94', '#6e6a64'].map(hex), MORTAR = hex('#5a564f'), PLAZA = ['#aaa69c', '#9a968c', '#bab6ac', '#8a867c'].map(hex);
  /* ---------- the ground of the town: cobbles, lanes, plaza, market tiles, terrace, stairs, river, bridges, crop plots ---------- */
  var TW_STONE = ['#8a8a94', '#6a6a74'].map(hex);
  function townColor(Z, sf, x, y, h, h2, G, DIRT, WAT) {
    switch (sf) {
      case 'cobble': { var row = (y / 12) | 0, mx = (x + (row % 2) * 8) % 16 === 0, my = y % 12 === 0; return (mx || my) ? MORTAR : COBBLE[h2 % 9 === 0 ? 3 : h2 % 4 === 0 ? 1 : (h % 13 === 0 ? 2 : 0)]; }
      case 'dirt': return DIRT[h % 11 === 0 ? 3 : h2 % 5 === 0 ? 1 : h % 17 === 0 ? 2 : 0];
      case 'plaza': { var P = Z.plaza, fd = Math.hypot(x - P.x, y - P.y), row2 = (y / 12) | 0, mx2 = (x + (row2 % 2) * 8) % 16 === 0; if ((fd > P.r - 16 && fd < P.r - 10) || (fd < 46 && fd > 40)) return hex('#6a5a8a'); if (mx2 || y % 12 === 0) return [120, 116, 108]; return PLAZA[h2 % 7 === 0 ? 3 : h2 % 3 === 0 ? 1 : 0]; }
      case 'market': { var M = Z.market, tx = ((x - M.x) / 20) | 0, ty = ((y - M.y) / 20) | 0, ed = (x - M.x) % 20 === 0 || (y - M.y) % 20 === 0; if (ed) return [112, 106, 96]; return (tx + ty) % 2 ? PLAZA[1] : PLAZA[h2 % 8 === 0 ? 3 : 0]; }
      case 'court': { var C = Z.court, ed2 = (x - C.x) % 18 === 0 || (y - C.y) % 18 === 0; return ed2 ? [104, 100, 112] : PLAZA[h2 % 6 === 0 ? 3 : 2]; }
      case 'terrace': { var T = Z.terrace, tk = (x - T.x) % 22 === 0 || (y - T.y) % 22 === 0; if (y > T.y + T.h - 14) return (x % 8 === 0) ? [70, 66, 60] : [96, 92, 84]; if (x < T.x + 6) return [86, 82, 76]; return tk ? [156, 150, 138] : [h2 % 5 === 0 ? 206 : 196, h2 % 5 === 0 ? 200 : 190, 176]; }
      case 'stairs': return ((y - Z.stairs.y) / 9 | 0) % 2 ? [226, 220, 204] : [128, 124, 112];
      case 'water': { var f = Math.sin(x * 0.045 + y * 0.18) + Math.sin(x * 0.11 - y * 0.07); return h % 29 === 0 || f > 1.55 ? WAT[2] : f < -1.5 ? WAT[1] : WAT[0]; }
      case 'bank': return TW_STONE[(x >> 3) % 2 === 0 ? 0 : 1];
      case 'bridge': { var br = Z.bridges.filter(function (b) { return x >= b[0] && x <= b[1]; })[0]; if (x < br[0] + 6 || x > br[1] - 6) return [90, 58, 30]; return (y % 6 === 0) ? [112, 78, 44] : (h % 13 === 0 ? [176, 130, 82] : [160, 118, 72]); }
      case 'plot': { var rowp = ((y - 1) / 10) | 0; return (y % 10 < 3) ? (x % 6 < 3 ? [92, 168, 70] : [60, 130, 52]) : [110 + (h % 3) * 4, 76, 44]; }
      default: return G[h2 % 13 === 0 ? 3 : h2 % 7 === 0 ? 1 : h2 % 5 === 0 ? 2 : 0];
    }
  }  /* ---------- terrain (v5): every zone is painted from a function of (x, y), in whole or in 512 px chunks ---------- */
  var MORE = {
    swamp: { base: ['#3a5a3a', '#2f4a30', '#46683f', '#294228'], path: ['#7a5a3a', '#6a4a2c', '#8a6a44', '#5a3c22'] },
    coast: { base: ['#d8c890', '#c8b880', '#e0d0a0', '#bfae78'], path: ['#b89a64', '#a88a54', '#c8aa74', '#987a44'] },
    snow: { base: ['#e8eef4', '#dde6ee', '#f2f6fa', '#cfd9e3'], path: ['#b8c2cc', '#a8b2bc', '#c8d2dc', '#98a2ac'] },
    desert: { base: ['#d8b070', '#c8a060', '#e0bc80', '#b8903c'], path: ['#a88040', '#987030', '#b89050', '#886020'] },
    jungle: { base: ['#1f5a2a', '#286a32', '#184a22', '#317a3c'], path: ['#6a5030', '#5a4020', '#7a6040', '#4a3418'] },
    farm: { base: ['#5a9a3e', '#63a646', '#4e8c38', '#70b04e'], path: ['#c49a62', '#b58a54', '#d2aa72', '#9a7444'] },
    salt: { base: ['#eae6dc', '#e0dccf', '#f4f0e6', '#d6d2c4'], path: ['#c8c4b4', '#b8b4a4', '#d8d4c4', '#a8a494'] },
    crown: { base: ['#2a1c22', '#341f26', '#221619', '#3e2428'], path: ['#6a5050', '#5a4040', '#7a6060', '#4a3030'] },
    cave: { base: ['#3a3640', '#32303a', '#423e48', '#2a2830'], path: ['#4a4654', '#3e3a48', '#56525e', '#34303c'] },
    vault: { base: ['#4a5260', '#424a58', '#525a68', '#3a4250'], path: ['#5a6272', '#4e5666', '#666e7e', '#444c5c'] },
    citadel: { base: ['#221a2e', '#1c1526', '#2a2038', '#161020'], path: ['#3a2e4a', '#30263e', '#463a58', '#261c34'] },
    moon: { base: ['#2a4a52', '#244248', '#305660', '#1e383e'], path: ['#5a7a80', '#4e6e74', '#688a90', '#426064'] }
  };
  Object.keys(MORE).forEach(function (k) { PAL[k] = MORE[k]; });
  var DEC = {
    plains: { tuft: ['#2a6a2e', '#6cc45a'], fl: ['#ffffff', '#ffe060', '#ff80b0', '#80b0ff'] }, town: { tuft: ['#2a6a2e', '#6cc45a'], fl: ['#ffffff', '#ffe060', '#ff80b0', '#80b0ff'] }, forest: { tuft: ['#1a4a22', '#4a9a52'], fl: ['#e0c0ff', '#ffe060', '#c0e0ff', '#ffffff'], dens: 1.3 },
    farm: { tuft: ['#3a7a2e', '#8ad45a'], fl: ['#ffe060', '#ffffff'] }, swamp: { tuft: ['#1c3a20', '#5a8a4a'], fl: ['#c8e0a0', '#a0d0c0'] }, jungle: { tuft: ['#104a1c', '#4aa05a'], fl: ['#ff60a0', '#ffe040', '#c060ff'], dens: 1.5 },
    snow: { tuft: ['#b8c8d8', '#ffffff'] }, desert: { tuft: ['#a07830', '#e8c880'], st: '#9a8060' }, coast: { tuft: ['#b8a468', '#f0e4b0'], st: '#a89a80' }, salt: { st: '#c4c0b0' },
    moon: { tuft: ['#183a40', '#70c0b0'], fl: ['#e8f4ff', '#a0d0ff', '#c8a0ff'] }, scorch: { st: '#9a8a8a' }, crown: { st: '#6a5454' }, cave: { st: '#5a566a' }, vault: { st: '#6a7282' }, citadel: { st: '#3a2e4a' }
  };
  function vnoise(x, y, s) { var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = hash(gx, gy) / 4294967296, b = hash(gx + 1, gy) / 4294967296, c = hash(gx, gy + 1) / 4294967296, d = hash(gx + 1, gy + 1) / 4294967296; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  /* the road segments of a zone, flat, with the road kind's width */
  function segsOf(Z) { if (Z._segs) return Z._segs; var s = []; (Z.paths || []).forEach(function (p, k) { for (var i = 0; i < p.length - 1; i++) s.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], k === 0 ? 15 : 11]); }); return (Z._segs = s); }
  var LAVA = ['#ff6a20', '#ff9a30', '#d84a10'].map(hex), SEA = ['#2a6ab0', '#3a82c8', '#5aa0dc'].map(hex), FOAM = hex('#e8f4ff'), MUD = ['#2f5f6a', '#3a7080'].map(hex);
  function isSea(Z, wx, wy) { var s = Z.sea; if (!s) return 0; var d = s.side === 's' ? wy - (Z.H - s.depth) : s.side === 'n' ? s.depth - wy : s.side === 'e' ? wx - (Z.W - s.depth) : s.depth - wx; d += Math.sin((s.side === 's' || s.side === 'n' ? wx : wy) * 0.004) * 90 + Math.sin((s.side === 's' || s.side === 'n' ? wx : wy) * 0.011) * 40; return d; }
  /* paint the rectangle (X0, Y0, w, h) of a zone, sampling every `step` px. Returns a canvas (and a mask of plain ground for the scenery scatter) */
  function paint(Z, X0, Y0, w, h, step) {
    step = step || 1; var cw = Math.ceil(w / step), ch = Math.ceil(h / step), c = cv(cw, ch), g = c.getContext('2d'), im = g.createImageData(cw, ch), d = im.data, mask = new Uint8Array(cw * ch);
    var bio = Z.biome, pal = PAL[bio] || PAL.plains, T = bio === 'town', G = pal.base.map(hex), DIRT = pal.path.map(hex), WAT = ['#2a5aa0', '#3470b8', '#4a8ad0'].map(hex), SAND = ['#d8c890', '#c8b880'].map(hex), P = Z.lakes && Z.lakes.length ? Z.lakes : (Z.pond ? [Z.pond] : []);
    var segs = segsOf(Z).filter(function (s) { var m = 40; return Math.max(s[0], s[2]) > X0 - m && Math.min(s[0], s[2]) < X0 + w + m && Math.max(s[1], s[3]) > Y0 - m && Math.min(s[1], s[3]) < Y0 + h + m; });
    var hp = Z.hubPlaza, solidWalls = (Z.solids || []).filter(function (r) { return r.wall && r.x !== undefined; });
    for (var j = 0; j < ch; j++) for (var i = 0; i < cw; i++) {
      var x = X0 + i * step, y = Y0 + j * step, col, hh = hash(x, y), h2 = hash(x >> 1, y >> 1), pd = 999, open = 1, k;
      if (T) { var wd0 = 9; if (P.length) { wd0 = Math.pow((x - P[0].x) / P[0].rx, 2) + Math.pow((y - P[0].y) / P[0].ry, 2); } if (wd0 < 1) col = wd0 > 0.8 ? WAT[1] : (hh % 31 === 0 ? WAT[2] : WAT[0]); else if (wd0 < 1.22) col = SAND[h2 % 3 === 0 ? 1 : 0]; else { var sf = Z.surf(x, y); col = townColor(Z, sf, x, y, hh, h2, G, DIRT, WAT); open = (sf === 'grass' || sf === 'out') ? 1 : 0; } }
      else {
        col = null;
        for (k = 0; k < P.length && !col; k++) { var wd = Math.pow((x - P[k].x) / P[k].rx, 2) + Math.pow((y - P[k].y) / P[k].ry, 2); if (wd < 1) { col = wd > 0.8 ? WAT[1] : (hh % 31 === 0 ? WAT[2] : WAT[0]); open = 0; } else if (wd < 1.22) { col = SAND[h2 % 3 === 0 ? 1 : 0]; open = 0; } }
        if (!col && Z.sea) { var sd = isSea(Z, x, y); if (sd > 0) { col = sd > 20 ? SEA[(hh % 37 === 0 ? 2 : sd > 260 ? 0 : 1)] : FOAM; open = 0; } else if (sd > -110) { col = SAND[h2 % 3 === 0 ? 1 : 0]; open = 0; } }
        if (!col) {
          for (k = 0; k < segs.length; k++) { var s = segs[k], dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1))), dd = Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy) - s[4]; if (dd < pd) pd = dd; }
          if (hp && Math.hypot(x - hp.x, y - hp.y) < hp.r) { var hr = ((y / 12) | 0), mx = (x + (hr % 2) * 8) % 16 === 0; col = (mx || y % 12 === 0) ? [120, 116, 108] : PLAZA[h2 % 7 === 0 ? 3 : h2 % 3 === 0 ? 1 : 0]; open = 0; }
          else if (pd < 0) { col = DIRT[hh % 11 === 0 ? 3 : h2 % 5 === 0 ? 1 : hh % 17 === 0 ? 2 : 0]; if (bio === 'swamp' && (y % 8 === 0)) col = DIRT[3]; open = 0; }
          else if (pd < 3 && hh % 3 === 0) { col = DIRT[1]; open = 0; }
          else col = baseColor(Z, bio, x, y, G, hh, h2);
        }
        if (open && Z.dark === undefined) open = 1;
      }
      var o = (j * cw + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; mask[j * cw + i] = open ? 1 : 0;
    }
    g.putImageData(im, 0, 0);
    /* walls of towns and dungeons */
    solidWalls.forEach(function (r) { var rx = (r.x - X0) / step, ry = (r.y - Y0) / step; if (rx > cw || ry > ch || rx + r.w / step < 0 || ry + r.h / step < 0) return; g.save(); g.beginPath(); g.rect(rx, ry, r.w / step, r.h / step); g.clip(); g.scale(1 / step, 1 / step); g.translate(-X0, -Y0); var lite = bio === 'cave' || bio === 'vault' || bio === 'citadel'; for (var yy = r.y; yy < r.y + r.h; yy += 8) for (var xx = r.x; xx < r.x + r.w; xx += 14) { var off = ((yy - r.y) / 8 | 0) % 2 ? 7 : 0, bx = xx - off, c2 = lite ? ['#524e5e', '#46424e', '#5e5a6a'][hash(bx, yy) % 3] : ['#8a8a94', '#7a7a84', '#9a9aa4'][hash(bx, yy) % 3]; rect(g, Math.max(r.x, bx), yy, Math.min(14, r.x + r.w - Math.max(r.x, bx)), Math.min(8, r.y + r.h - yy), c2); rect(g, Math.max(r.x, bx), yy + 7, 14, 1, '#2a2a34'); rect(g, bx, yy, 1, 8, '#2a2a34'); } rect(g, r.x, r.y, r.w, 3, lite ? '#6a667a' : '#b0b0ba'); rect(g, r.x, r.y + r.h - 3, r.w, 3, '#1a1a22'); g.restore(); });
    if (step === 1) decorate(Z, g, mask, X0, Y0, cw, ch);
    return c;
  }
  /* the plain ground colour of a biome at a point (features such as puddles, ice, fields, lava and dunes live here) */
  function baseColor(Z, bio, x, y, G, hh, h2) {
    var c = G[h2 % 13 === 0 ? 3 : h2 % 7 === 0 ? 1 : h2 % 5 === 0 ? 2 : 0], n;
    switch (bio) {
      case 'swamp': n = vnoise(x, y, 240); if (n > 0.68) return MUD[hh % 9 === 0 ? 1 : 0]; break;
      case 'snow': n = vnoise(x, y, 300); if (n > 0.72) return hex(hh % 9 === 0 ? '#d8f0fa' : '#bfe0f0'); break;
      case 'desert': if (Math.sin((x + y * 0.6) * 0.012 + vnoise(x, y, 400) * 6) > 0.7) return hex('#c4984c'); break;
      case 'farm': n = vnoise(x, y, 480); if (n > 0.55 && ((x >> 9) + (y >> 9)) % 2 === 0) return (((y >> 3) % 2) ? hex('#8a6a3a') : hex('#6f9a3a')); break;
      case 'salt': if (x % 150 < 2 || (y + ((x / 150) | 0) * 75) % 150 < 2) return hex('#bdb8a8'); if (vnoise(x, y, 500) > 0.74) return hex('#b8d8e8'); break;
      case 'scorch': case 'crown': n = vnoise(x, y, 260); if (n > (bio === 'crown' ? 0.74 : 0.82)) return LAVA[hh % 7 === 0 ? 1 : 0]; break;
      case 'vault': if (x % 64 < 2 || y % 64 < 2) return hex('#30384a'); break;
      case 'citadel': if ((x % 96 < 2 || y % 96 < 2) && vnoise(x, y, 600) > 0.5) return hex('#7a4ad0'); break;
      case 'cave': break;
      case 'moon': if (vnoise(x, y, 200) > 0.78) return hex('#4a8a9a'); break;
    }
    return c;
  }
  /* tufts, flowers, pebbles: scattered inside one painted rectangle, the same every time (seeded by where it is) */
  function decorate(Z, g, mask, X0, Y0, cw, ch) {
    var bio = Z.biome, D2 = DEC[bio]; if (!D2) return; var s = hash(X0 * 7 + 13, Y0 * 5 + 17) ^ hash(Z.id.length * 31, Z.id.charCodeAt(0)), rr = function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    var area = cw * ch / 3.4e6, dn = D2.dens || 1, i, x, y;
    if (D2.tuft) for (i = 0; i < 5000 * area * dn; i++) { x = rr() * cw | 0; y = rr() * ch | 0; if (!mask[y * cw + x]) continue; rect(g, x, y, 1, 3, D2.tuft[0]); rect(g, x + 2, y + 1, 1, 2, D2.tuft[0]); rect(g, x + 1, y, 1, 2, D2.tuft[1]); }
    if (D2.fl) for (i = 0; i < 600 * area * dn; i++) { x = rr() * cw | 0; y = rr() * ch | 0; if (!mask[y * cw + x]) continue; rect(g, x, y, 2, 2, D2.fl[i % D2.fl.length]); rect(g, x, y + 2, 1, 2, D2.tuft ? D2.tuft[0] : '#2a6a2e'); }
    if (D2.st) for (i = 0; i < 320 * area; i++) { x = rr() * cw | 0; y = rr() * ch | 0; if (mask[y * cw + x]) rect(g, x, y, 2, 1, D2.st); }
    if (bio === 'scorch' || bio === 'crown') for (i = 0; i < 90 * area * 2; i++) { var lx = rr() * cw | 0, ly = rr() * ch | 0, len = 6 + rr() * 16 | 0, dir = rr() < 0.5; if (!mask[ly * cw + lx]) continue; for (var q = 0; q < len; q++) rect(g, lx + (dir ? q : 0), ly + (dir ? 0 : q) + (q % 4 === 0 ? 1 : 0), 1, 1, q % 3 ? '#ff7a20' : '#ffc040'); }
  }
  SP.zoneGfx = {};
  SP.gfx = function (Z) { return SP.zoneGfx[Z.id] || (SP.zoneGfx[Z.id] = Z.W * Z.H <= 2.6e6 ? whole(Z) : chunked(Z)); };
  function whole(Z) { return { ground: paint(Z, 0, 0, Z.W, Z.H, 1), chunked: 0, mini: function () { return this.ground; } }; }
  function chunked(Z) {
    var S = ED.CHUNK, cache = {}, order = [], out = { chunked: 1, budget: 2, ground: null };
    out.chunk = function (cx, cy, force) { var key = cx + ',' + cy; if (cache[key]) return cache[key]; if (!force && out.budget <= 0) return null; out.budget--; var x0 = cx * S, y0 = cy * S, c = paint(Z, x0, y0, Math.min(S, Z.W - x0), Math.min(S, Z.H - y0), 1); cache[key] = c; order.push(key); if (order.length > 42) delete cache[order.shift()]; return c; };
    /* draw the part of the zone in view; a chunk that is not painted yet is filled with the ground colour for a frame or two */
    out.draw = function (ctx, camx, camy, vw, vh) {
      out.budget = 2; var c0 = Math.max(0, Math.floor(camx / S)), c1 = Math.min(Math.ceil(Z.W / S) - 1, Math.floor((camx + vw) / S)), r0 = Math.max(0, Math.floor(camy / S)), r1 = Math.min(Math.ceil(Z.H / S) - 1, Math.floor((camy + vh) / S)), base = (PAL[Z.biome] || PAL.plains).base[0];
      for (var cy = r0; cy <= r1; cy++) for (var cx = c0; cx <= c1; cx++) { var c = out.chunk(cx, cy, false), dx = cx * S - camx, dy = cy * S - camy; if (c) ctx.drawImage(c, dx, dy); else { ctx.fillStyle = base; ctx.fillRect(dx, dy, S, S); } }
    };
    /* warm the chunks around a point (called after arriving) */
    out.warm = function (x, y) { for (var dy = -1; dy <= 1; dy++) for (var dx = -2; dx <= 2; dx++) { var cx = Math.floor(x / S) + dx, cy = Math.floor(y / S) + dy; if (cx >= 0 && cy >= 0 && cx * S < Z.W && cy * S < Z.H) out.chunk(cx, cy, true); } };
    var mini; out.mini = function () { return mini || (mini = paint(Z, 0, 0, Z.W, Z.H, 16)); };
    return out;
  }

  /* ---------- buildings (open-front shops: the keeper stands at the door) ---------- */
  var ICON = {
    star: ['0001000', '0011100', '1111111', '0111110', '0011100', '0110110', '0100010'], swords: ['1000001', '0100010', '0010100', '0001000', '0010100', '0100010', '1000001'],
    anvil: ['0000000', '1111110', '0111111', '0011100', '0011100', '0111110', '1111111'], potion: ['0011100', '0001000', '0011100', '0111110', '0111110', '0111110', '0011100'],
    cup: ['1111110', '1111101', '1111101', '0111110', '0011100', '0011100', '0111110'], sun: ['1001001', '0101010', '0011100', '1111111', '0011100', '0101010', '1001001'],
    moon: ['0011100', '0111000', '1110000', '1110000', '1110000', '0111000', '0011100'], shield: ['1111111', '1111111', '1111111', '0111110', '0111110', '0011100', '0001000'],
    tree: ['0001000', '0011100', '0111110', '0001000', '0001000', '0001000', '0001000'], crown: ['1010101', '1111111', '1111111', '0111110', '0000000', '0000000', '0000000']
  };
  var BST = {
    hall: { wall: '#d8c8a8', roof: '#8a2a2a', trim: '#e8d890', icon: 'crown', ic: '#ffd860' }, inn: { wall: '#c8a878', roof: '#a83a2a', trim: '#7a5030', icon: 'cup', ic: '#ffe0a0' },
    magic: { wall: '#b8a8d8', roof: '#5a3a9a', trim: '#e0c0ff', icon: 'star', ic: '#ffe880' }, guild: { wall: '#a8b8d0', roof: '#2a5a9a', trim: '#e0e8ff', icon: 'swords', ic: '#ffffff' },
    forge: { wall: '#8a8a92', roof: '#4a4a52', trim: '#ff8a30', icon: 'anvil', ic: '#ffb050' }, goods: { wall: '#d8b888', roof: '#c88a2a', trim: '#f0e0b0', icon: 'potion', ic: '#80e0a0' },
    temple: { wall: '#ece6d4', roof: '#d8d0b0', trim: '#ffe890', icon: 'sun', ic: '#ffd040' }, barracks: { wall: '#8a929c', roof: '#4a5a6a', trim: '#c0c8d0', icon: 'shield', ic: '#80a0d0' },
    cottage: { wall: '#d8c0a0', roof: '#a83a2a', trim: '#7a5030', icon: null, ic: '#fff' }, lodge: { wall: '#8a6040', roof: '#4a7a3a', trim: '#c0a070', icon: 'tree', ic: '#a0e090' }, tower: { wall: '#7a7a98', roof: '#4a3a8a', trim: '#c0b0ff', icon: 'moon', ic: '#e0d0ff' }
  };
  function icon(g, name, x, y, s, col) { var m = ICON[name]; g.fillStyle = col; for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c] === '1') g.fillRect(x + c * s, y + r * s, s, s); }
  SP.bcache = {};
  function towerBuilding(b) {
    if (SP.bcache[b.id]) return SP.bcache[b.id];
    var st = BST[b.kind], w = b.w, h = b.h, c = cv(w, h), g = c.getContext('2d'), tower = b.kind === 'tower', roofH = tower ? Math.round(h * 0.34) : Math.round(h * 0.42), wallY = roofH - 2, ww = tower ? w - 24 : w, wx = tower ? 12 : 0;
    var shade = function (col, a) { var v = hex(col); return 'rgb(' + Math.max(0, Math.min(255, v[0] + a)) + ',' + Math.max(0, Math.min(255, v[1] + a)) + ',' + Math.max(0, Math.min(255, v[2] + a)) + ')'; };
    rect(g, wx, wallY, ww, h - wallY, st.wall);
    for (var yy = wallY; yy < h; yy += 6) { rect(g, wx, yy, ww, 1, shade(st.wall, -26)); for (var xx = wx + ((yy / 6 | 0) % 2 ? 6 : 0); xx < wx + ww; xx += 12) rect(g, xx, yy, 1, 6, shade(st.wall, -16)); }
    rect(g, wx, wallY, 3, h - wallY, shade(st.wall, 22)); rect(g, wx + ww - 3, wallY, 3, h - wallY, shade(st.wall, -34)); rect(g, wx, h - 5, ww, 5, shade(st.wall, -40));
    if (tower) { for (var i = 0; i < roofH + 8; i++) { var half = Math.round((w / 2 + 6) * (i + 1) / (roofH + 8)); rect(g, w / 2 - half, i, half * 2, 1, i % 5 === 0 ? shade(st.roof, 30) : st.roof); } rect(g, w / 2 - 1, -3 < 0 ? 0 : 0, 2, 3, '#e0d0ff'); }
    else for (var j = 0; j < roofH; j++) { var inset = Math.round((roofH - j) * 0.55), shingle = (j % 5 === 0), col = shingle ? shade(st.roof, -30) : (j < 3 ? shade(st.roof, 30) : st.roof); rect(g, inset, j, w - inset * 2, 1, col); if (!shingle) for (var sx = inset + (j % 10 < 5 ? 0 : 5); sx < w - inset; sx += 10) rect(g, sx, j, 1, 1, shade(st.roof, -22)); }
    rect(g, 0, roofH - 3, w, 3, shade(st.roof, -44));
    if (b.kind === 'inn' || b.kind === 'forge' || b.kind === 'hall') rect(g, Math.round(w * 0.78), 0, 12, roofH - 6, '#5a5a64');
    var dx0 = Math.round(w / 2) - 10, dh = 26; rect(g, dx0 - 2, h - dh - 2, 24, dh + 2, shade(st.trim, -20)); rect(g, dx0, h - dh, 20, dh, '#3a2418'); rect(g, dx0 + 2, h - dh + 2, 16, dh - 2, '#5a3a22'); rect(g, dx0 + 10, h - dh + 2, 1, dh - 2, '#2a1810'); rect(g, dx0 + 14, h - 13, 2, 2, '#e0c060');
    var wn = tower ? 3 : 2; for (var k = 0; k < wn; k++) { var wxp = tower ? wx + ww / 2 - 6 : (k ? w - 46 : 26), wyp = tower ? wallY + 14 + k * 38 : wallY + 12; if (tower && k === 2) continue; rect(g, wxp - 2, wyp - 2, 16, 18, st.trim); rect(g, wxp, wyp, 12, 14, '#ffe090'); rect(g, wxp + 5, wyp, 2, 14, st.trim); rect(g, wxp, wyp + 6, 12, 2, st.trim); rect(g, wxp, wyp, 12, 3, '#ffcf60'); }
    var sy = h - dh - 22; if (!tower) { rect(g, dx0 + 2, sy - 3, 16, 2, '#4a3020'); rect(g, dx0 + 1, sy - 1, 18, 17, '#3a2418'); rect(g, dx0 + 2, sy, 16, 15, st.roof); icon(g, st.icon, dx0 + 5, sy + 4, 1, st.ic); icon(g, st.icon, dx0 + 5, sy + 4, 1, st.ic); }
    SP.bcache[b.id] = outline(c, '#1a0f14'); return SP.bcache[b.id];
  }
  /* houses: front wall + (for side-door buildings) a darker side wall, roof styles, chimneys, awnings, balconies, window boxes, hanging signs */
  var WALLS = ['#d8c0a0', '#c8b090', '#e0d0b0', '#b8a888', '#d0b8a0'], ROOFS = { tile: ['#a83a2a', '#8a2e22'], slate: ['#5a6a88', '#46546e'], thatch: ['#c8a848', '#a88a30'], shingle: ['#7a5a38', '#5a4228'] };
  function shadeC(col, a) { var v = hex(col); return 'rgb(' + Math.max(0, Math.min(255, v[0] + a)) + ',' + Math.max(0, Math.min(255, v[1] + a)) + ',' + Math.max(0, Math.min(255, v[2] + a)) + ')'; }
  SP.building = function (b) {
    if (SP.bcache[b.id]) return SP.bcache[b.id]; if (b.kind === 'tower') return towerBuilding(b);
    var st = BST[b.kind] || BST.cottage, w = b.w, h = b.h, c = cv(w, h), g = c.getContext('2d'), face = b.face || 's', d = face === 's' ? 0 : 34, fw = w - d, fx = face === 'w' ? d : 0;
    var roofH = Math.round(h * 0.46), wallY = roofH - 2, wallH = h - wallY, wall = b.wc || (b.kind === 'cottage' ? WALLS[(b.id.charCodeAt(1) || 0) % WALLS.length] : st.wall), rs = ROOFS[b.roof || 'tile'], roofC = b.roof === 'tile' || !b.roof ? st.roof : rs[0], stone = /forge|barracks|temple|guild/.test(b.kind);
    /* walls */
    rect(g, fx, wallY, fw, wallH, wall);
    if (stone) for (var yy = wallY; yy < h; yy += 7) { rect(g, fx, yy, fw, 1, shadeC(wall, -28)); for (var xx = fx + ((yy / 7 | 0) % 2 ? 7 : 0); xx < fx + fw; xx += 14) rect(g, xx, yy, 1, 7, shadeC(wall, -18)); }
    else { for (var py = wallY + 6; py < h; py += 7) rect(g, fx, py, fw, 1, shadeC(wall, -20)); if (b.kind === 'inn' || b.kind === 'cottage' || b.kind === 'lodge') { for (var bx = fx; bx < fx + fw; bx += 28) rect(g, bx, wallY, 3, wallH, shadeC(st.trim, -10)); rect(g, fx, wallY, fw, 3, shadeC(st.trim, -10)); } }
    rect(g, fx, wallY, 3, wallH, shadeC(wall, 20)); rect(g, fx, h - 5, fw, 5, shadeC(wall, -46));
    if (d) { var sx0 = face === 'e' ? fw : 0; rect(g, sx0, wallY + 5, d, wallH - 5, shadeC(wall, -40)); for (var sy2 = wallY + 11; sy2 < h; sy2 += 7) rect(g, sx0, sy2, d, 1, shadeC(wall, -58)); rect(g, sx0, h - 5, d, 5, shadeC(wall, -80)); rect(g, face === 'e' ? fw : d - 2, wallY + 5, 2, wallH - 5, shadeC(wall, -66)); }
    /* roof */
    for (var j = 0; j < roofH; j++) {
      var inset = Math.round((roofH - j) * 0.5), base = j < 3 ? shadeC(roofC, 34) : roofC, pat = (j % 5 === 0), col = pat ? shadeC(roofC, -34) : base; rect(g, inset, j, w - inset * 2, 1, col);
      if (!pat) { var step = b.roof === 'thatch' ? 4 : b.roof === 'slate' ? 8 : b.roof === 'shingle' ? 6 : 10; for (var rx = inset + (j % 10 < 5 ? 0 : step / 2 | 0); rx < w - inset; rx += step) rect(g, rx, j, 1, 1, shadeC(roofC, b.roof === 'thatch' ? (rx % 3 ? -26 : 24) : -24)); }
    }
    if (b.roof === 'thatch') for (var tx = 0; tx < w; tx += 3) rect(g, tx, roofH - 3 + (tx % 7 === 0 ? 2 : 0), 2, 3, shadeC(roofC, -30)); else rect(g, 0, roofH - 3, w, 3, shadeC(roofC, -48));
    rect(g, Math.round(roofH * 0.5), 0, Math.max(1, w - roofH), 2, shadeC(roofC, 50));
    /* windows */
    var nWin = fw > 150 ? 3 : fw > 90 ? 2 : 1, doorX = face === 's' ? fx + Math.round(fw / 2) - 10 : -99;
    for (var k = 0; k < nWin; k++) {
      var wx = fx + Math.round((k + 0.5) * fw / nWin) - 6, wy = wallY + 11; if (face === 's' && Math.abs(wx + 6 - (doorX + 10)) < 16) continue;
      rect(g, wx - 2, wy - 2, 16, 18, st.trim); rect(g, wx, wy, 12, 14, '#ffe090'); rect(g, wx + 5, wy, 2, 14, st.trim); rect(g, wx, wy + 6, 12, 2, st.trim); rect(g, wx, wy, 12, 3, '#ffcf60');
      if (b.kind === 'cottage' || b.kind === 'inn' || b.kind === 'goods' || b.kind === 'hall') { rect(g, wx - 2, wy + 15, 16, 4, '#6a4a2a'); [0, 4, 8, 12].forEach(function (o, ix) { rect(g, wx - 1 + o, wy + 13, 3, 3, ['#ff6a8a', '#ffd040', '#ff8a4a', '#e0a0ff'][(ix + k) % 4]); }); }
    }
    /* door */
    var dh = 26, dx0, dw = 20;
    if (face === 's') dx0 = doorX; else if (face === 'e') { dx0 = fw + 7; dw = 20; } else dx0 = 7;
    rect(g, dx0 - 2, h - dh - 2, dw + 4, dh + 2, shadeC(st.trim, -20)); rect(g, dx0, h - dh, dw, dh, '#3a2418'); rect(g, dx0 + 2, h - dh + 2, dw - 4, dh - 2, '#5a3a22'); rect(g, dx0 + dw / 2 - 1, h - dh + 2, 1, dh - 2, '#2a1810'); rect(g, dx0 + dw - 6, h - 13, 2, 2, '#e0c060'); rect(g, dx0 - 3, h - 2, dw + 6, 3, '#9a9aa4');
    if (b.awning) { var aw = Math.round((d ? 26 : fw * 0.72)), ax = d ? dx0 - 3 : fx + Math.round(fw / 2 - aw / 2), ay = h - dh - 12; for (var q = 0; q < aw; q += 6) { rect(g, ax + q, ay, 6, 9, (q / 6 | 0) % 2 ? '#f4efe0' : b.awning); rect(g, ax + q, ay + 9, 6, 2 + ((q / 6 | 0) % 2), (q / 6 | 0) % 2 ? '#f4efe0' : b.awning); } rect(g, ax, ay - 1, aw, 1, shadeC(b.awning, -50)); }
    if (b.balcony) { var by = wallY + Math.round(wallH * 0.42); rect(g, fx + 12, by, fw - 24, 4, '#8a5a30'); rect(g, fx + 12, by + 4, fw - 24, 1, '#4a3018'); for (var p2 = fx + 14; p2 < fx + fw - 12; p2 += 9) rect(g, p2, by - 9, 2, 9, '#6a4624'); rect(g, fx + 12, by - 10, fw - 24, 2, '#8a5a30'); }
    if (b.sign) { var gx = face === 's' ? doorX + dw + 8 : (face === 'e' ? fw - 22 : fx + 6), gy = wallY + 6; rect(g, gx - 2, gy - 3, 22, 2, '#3a3a44'); rect(g, gx + 2, gy - 1, 1, 4, '#3a3a44'); rect(g, gx + 18, gy - 1, 1, 4, '#3a3a44'); rect(g, gx, gy + 3, 18, 16, '#a87a44'); rect(g, gx, gy + 3, 18, 2, '#c89a60'); if (st.icon) icon(g, st.icon, gx + 5, gy + 7, 1, st.ic); }
    if (b.chim != null) { var cx2 = b.chim, cy2 = 2; rect(g, cx2, cy2, 12, roofH - 8, '#6a6a74'); rect(g, cx2 - 1, cy2, 14, 3, '#8a8a94'); rect(g, cx2 + 9, cy2 + 3, 3, roofH - 11, '#4a4a54'); for (var cr = 6; cr < roofH - 8; cr += 5) rect(g, cx2, cr, 12, 1, '#4a4a54'); }
    SP.bcache[b.id] = outline(c, '#1a0f14'); return SP.bcache[b.id];
  };
  /* props that make the town feel lived in */
  var STALL = { red: '#c0392b', green: '#3a9a4a', blue: '#3a6ac8', gold: '#d8a020' };
  function townDeco(kind) {
    var c, g, p = kind.split(':'), k = p[0];
    function mk(w, h) { c = cv(w, h); g = c.getContext('2d'); }
    function R(x, y, w, h, col) { rect(g, x, y, w, h, col); }
    if (k === 'well') { mk(32, 40); disc(g, 16, 30, 13, 7, '#6a6a74'); disc(g, 16, 28, 11, 5, '#8a8a94'); disc(g, 16, 28, 8, 3, '#14304a'); R(4, 12, 3, 18, '#6a4624'); R(25, 12, 3, 18, '#6a4624'); R(2, 6, 28, 3, '#a83a2a'); R(5, 3, 22, 3, '#8a2e22'); R(8, 0, 16, 3, '#a83a2a'); R(15, 9, 2, 12, '#c8b890'); R(13, 20, 6, 5, '#8a5a30'); }
    else if (k === 'stall') { var col = STALL[p[1]] || '#c0392b'; mk(52, 50); R(4, 14, 3, 34, '#6a4624'); R(45, 14, 3, 34, '#6a4624'); for (var q = 0; q < 52; q += 7) { R(q, 4, 7, 12, (q / 7 | 0) % 2 ? '#f4efe0' : col); R(q, 16, 7, 3 + ((q / 7 | 0) % 2), (q / 7 | 0) % 2 ? '#f4efe0' : col); } R(0, 3, 52, 1, '#3a2418'); R(3, 30, 46, 5, '#a87a44'); R(3, 30, 46, 2, '#c89a60'); R(3, 35, 46, 12, '#8a5a30'); for (var i = 0; i < 6; i++) { disc(g, 9 + i * 7, 28, 3, 2, p[1] === 'red' ? '#e03a2a' : p[1] === 'green' ? '#7ac040' : p[1] === 'blue' ? '#6a9ae0' : '#f0c040'); } R(40, 24, 6, 6, '#d8b878'); }
    else if (k === 'cart') { mk(48, 34); R(6, 14, 34, 11, '#8a5a30'); R(6, 14, 34, 3, '#a87a44'); R(2, 12, 6, 3, '#6a4624'); disc(g, 14, 27, 6, 6, '#3a2418'); disc(g, 14, 27, 3, 3, '#8a6a44'); disc(g, 34, 27, 6, 6, '#3a2418'); disc(g, 34, 27, 3, 3, '#8a6a44'); disc(g, 22, 12, 7, 4, '#d8b848'); disc(g, 32, 12, 5, 3, '#c8a838'); R(38, 18, 10, 2, '#6a4624'); }
    else if (k === 'hay') { mk(26, 24); disc(g, 13, 14, 11, 9, '#d8b848'); disc(g, 11, 11, 8, 5, '#e8c858'); for (var h = 0; h < 5; h++) R(5 + h * 4, 10 + (h % 2) * 5, 1, 6, '#a88a30'); R(3, 13, 20, 1, '#8a6a24'); }
    else if (k === 'bench') { mk(36, 20); R(2, 4, 32, 4, '#8a5a30'); R(2, 4, 32, 1, '#a87a44'); R(2, 9, 32, 4, '#8a5a30'); R(4, 13, 3, 6, '#4a3018'); R(29, 13, 3, 6, '#4a3018'); }
    else if (k === 'board') { mk(36, 44); R(4, 16, 3, 26, '#6a4624'); R(29, 16, 3, 26, '#6a4624'); R(2, 4, 32, 20, '#8a5a30'); R(4, 6, 28, 16, '#c8a870'); R(7, 8, 8, 10, '#f4efe0'); R(18, 9, 9, 8, '#f4efe0'); R(11, 7, 2, 2, '#c03030'); R(22, 8, 2, 2, '#c03030'); R(8, 11, 6, 1, '#6a5a3a'); R(19, 12, 7, 1, '#6a5a3a'); R(0, 2, 36, 3, '#6a4624'); }
    else if (k === 'statue') { mk(30, 54); R(4, 42, 22, 10, '#8a8a94'); R(6, 38, 18, 5, '#a0a0aa'); R(11, 12, 8, 26, '#b0b0ba'); disc(g, 15, 10, 5, 5, '#c0c0ca'); R(7, 16, 5, 14, '#a0a0aa'); R(18, 16, 5, 14, '#a0a0aa'); R(14, 2, 2, 12, '#d0d8e8'); R(12, 12, 6, 2, '#8a8a94'); }
    else if (k === 'flowers') { mk(40, 16); R(0, 6, 40, 9, '#5a3a22'); for (var f = 0; f < 14; f++) { var fx = 2 + f * 2.7 | 0, fy = 2 + (f * 5) % 8; R(fx, fy, 3, 3, ['#ff6a8a', '#ffd040', '#e0a0ff', '#ff8a4a', '#ffffff'][f % 5]); R(fx + 1, fy + 3, 1, 3, '#3a8a3a'); } }
    else if (k === 'laundry') { mk(60, 40); R(2, 4, 3, 34, '#6a4624'); R(55, 4, 3, 34, '#6a4624'); R(2, 8, 56, 1, '#c8b890'); R(8, 9, 10, 14, '#f4efe0'); R(8, 21, 10, 2, '#d8d0c0'); R(24, 9, 8, 18, '#6a9ae0'); R(24, 25, 8, 2, '#4a7ac0'); R(38, 9, 12, 12, '#e0a0a0'); R(38, 19, 12, 2, '#c08080'); }
    else if (k === 'coop') { mk(34, 30); R(2, 12, 30, 16, '#a87a44'); for (var cp = 14; cp < 28; cp += 4) R(2, cp, 30, 1, '#6a4624'); for (var cq = 0; cq < 11; cq++) R(cq, 12 - cq, 34 - cq * 2, 1, cq % 3 ? '#8a2e22' : '#a83a2a'); R(12, 18, 8, 10, '#2a1810'); R(2, 27, 30, 2, '#4a3018'); }
    else if (k === 'sack') { mk(16, 16); disc(g, 8, 10, 6, 5, '#c8a868'); R(5, 3, 6, 3, '#c8a868'); R(5, 5, 6, 1, '#6a4a2a'); }
    else if (k === 'dock') { mk(70, 30); R(4, 8, 62, 12, '#8a5a30'); for (var dk = 4; dk < 66; dk += 6) R(dk, 8, 1, 12, '#5a3a22'); R(4, 8, 62, 2, '#a87a44'); [6, 34, 62].forEach(function (x) { R(x, 4, 3, 22, '#4a3018'); }); R(4, 20, 62, 2, '#4a3018'); }
    else if (k === 'torch') { mk(14, 34); R(6, 10, 3, 22, '#4a3018'); R(4, 8, 7, 4, '#3a3a44'); R(5, 3, 5, 6, '#ff9a30'); R(6, 1, 3, 5, '#ffd860'); }
    else if (k === 'shrine2') { mk(40, 60); R(8, 50, 24, 7, '#5a5a66'); R(11, 44, 18, 7, '#7a7a88'); R(14, 40, 12, 5, '#9a9aa8'); g.fillStyle = '#7ad8ff'; for (var sy = 0; sy < 22; sy++) { var hw = Math.round(9 * (1 - Math.abs(sy - 11) / 12)); g.fillRect(20 - hw, 18 + sy, hw * 2 + 1, 1); } R(19, 14, 2, 6, '#c8f0ff'); R(17, 24, 2, 8, '#ffffff'); R(10, 46, 4, 2, '#ffb040'); R(26, 46, 4, 2, '#ffb040'); }
    else if (k === 'ruin') { mk(44, 50); R(4, 16, 8, 32, '#7a7a84'); R(4, 16, 8, 3, '#a0a0aa'); R(30, 24, 8, 24, '#6a6a74'); R(30, 24, 8, 3, '#8a8a94'); R(12, 10, 20, 7, '#8a8a94'); R(10, 44, 26, 4, '#5a5a64'); R(16, 30, 4, 3, '#4a7a4a'); }
    else if (k === 'chest') { mk(28, 24); R(2, 10, 24, 12, '#8a5a30'); R(2, 6, 24, 6, '#a87a44'); R(2, 6, 24, 2, '#c89a60'); R(12, 12, 4, 5, '#ffd24a'); R(2, 15, 24, 2, '#4a3018'); }
    else if (k === 'glint') { mk(16, 18); R(7, 2, 2, 14, '#fff2a0'); R(2, 8, 12, 2, '#fff2a0'); R(5, 5, 6, 8, '#ffe060'); R(7, 7, 2, 4, '#ffffff'); }
    else if (k === 'campfire') { mk(26, 30); R(4, 22, 18, 4, '#4a3018'); R(6, 20, 14, 3, '#6a4624'); R(9, 8, 8, 13, '#ff8a20'); R(11, 3, 4, 10, '#ffd060'); R(12, 10, 2, 8, '#ffffff'); }
    else if (k === 'cairn') { mk(24, 30); disc(g, 12, 25, 10, 5, '#7a7a84'); disc(g, 12, 18, 7, 4, '#8a8a94'); disc(g, 12, 12, 5, 3, '#9a9aa4'); R(11, 6, 2, 4, '#aab4c0'); }
    else if (k === 'wreck') { mk(56, 40); R(4, 24, 48, 10, '#6a4624'); R(4, 24, 48, 3, '#8a5a30'); R(26, 2, 3, 26, '#4a3018'); R(14, 8, 14, 12, '#d8c8a0'); R(8, 30, 6, 6, '#4a3018'); R(40, 32, 8, 5, '#4a3018'); }
    else if (k === 'pillar') { mk(26, 46); R(4, 40, 18, 5, '#5a566a'); R(7, 8, 12, 33, '#6a667a'); R(7, 8, 3, 33, '#8a869a'); R(4, 4, 18, 5, '#7a768a'); }
    else if (k === 'bones') { mk(30, 16); R(2, 8, 22, 3, '#e8e0d0'); R(4, 4, 3, 10, '#e8e0d0'); R(18, 4, 3, 10, '#e8e0d0'); disc(g, 24, 9, 5, 4, '#f0e8d8'); R(22, 8, 2, 2, '#2a1a1a'); }
    else if (k === 'bush') { mk(26, 18); disc(g, 8, 11, 8, 6, '#2f7a3a'); disc(g, 17, 10, 8, 7, '#3a8a44'); disc(g, 12, 8, 6, 4, '#4aa050'); R(7, 6, 2, 2, '#ff6a8a'); R(16, 5, 2, 2, '#ffd040'); }
    else if (k === 'fenceh') { mk(26, 20); R(0, 6, 26, 2, '#a87a44'); R(0, 12, 26, 2, '#a87a44'); R(1, 2, 4, 16, '#6a4624'); R(1, 2, 4, 2, '#8a5a30'); }
    else if (k === 'fencev') { mk(8, 28); R(1, 0, 6, 28, '#6a4624'); R(1, 0, 2, 28, '#8a5a30'); R(3, 6, 2, 4, '#a87a44'); R(3, 16, 2, 4, '#a87a44'); }
    else return null;
    SP.bcache['d' + kind] = outline(c, '#1a0f14'); return SP.bcache['d' + kind];
  }
  SP.deco = function (kind) {
    if (SP.bcache['d' + kind]) return SP.bcache['d' + kind]; var td = townDeco(kind); if (td) return td;
    var c = cv(24, 40), g = c.getContext('2d');
    if (kind === 'lamp') { rect(g, 10, 14, 4, 24, '#3a3a44'); rect(g, 7, 36, 10, 3, '#2a2a34'); rect(g, 6, 4, 12, 12, '#2a2a34'); rect(g, 8, 6, 8, 8, '#ffe090'); rect(g, 10, 8, 4, 4, '#ffffff'); rect(g, 5, 2, 14, 3, '#2a2a34'); }
    else if (kind === 'crate') { rect(g, 2, 14, 20, 20, '#8a6034'); rect(g, 2, 14, 20, 3, '#a87a44'); rect(g, 2, 14, 3, 20, '#6a4624'); rect(g, 19, 14, 3, 20, '#6a4624'); rect(g, 2, 33, 20, 3, '#4a3018'); rect(g, 6, 22, 12, 2, '#6a4624'); }
    else if (kind === 'barrel') { disc(g, 12, 26, 8, 10, '#8a5a30'); rect(g, 4, 22, 16, 2, '#4a3018'); rect(g, 4, 30, 16, 2, '#4a3018'); disc(g, 12, 17, 7, 3, '#a87a44'); }
    else if (kind === 'sign') { rect(g, 11, 12, 3, 26, '#6a4624'); rect(g, 3, 6, 18, 12, '#a87a44'); rect(g, 3, 6, 18, 2, '#c89a60'); rect(g, 6, 10, 12, 1, '#4a3018'); rect(g, 6, 13, 9, 1, '#4a3018'); }
    else if (kind === 'shrine') { rect(g, 4, 28, 16, 8, '#6a6a74'); rect(g, 6, 18, 12, 10, '#8a8a94'); rect(g, 8, 10, 8, 8, '#9a9aa4'); rect(g, 10, 12, 4, 6, '#101018'); rect(g, 11, 14, 2, 2, '#60e0ff'); rect(g, 6, 18, 12, 2, '#b0b0ba'); }
    else if (kind === 'standing') { rect(g, 8, 4, 8, 32, '#7a7a88'); rect(g, 8, 4, 3, 32, '#9a9aaa'); rect(g, 10, 12, 4, 1, '#60e0ff'); rect(g, 11, 12, 2, 8, '#60e0ff'); rect(g, 6, 34, 12, 3, '#5a5a66'); }
    else if (kind === 'cave') { disc(g, 12, 30, 12, 10, '#4a4048'); disc(g, 12, 32, 8, 8, '#0a0608'); rect(g, 2, 32, 20, 6, '#3a3038'); rect(g, 10, 24, 4, 3, '#ff8a20'); }
    else if (kind === 'banner') { rect(g, 11, 2, 2, 36, '#3a3a44'); rect(g, 3, 4, 8, 22, '#a83a2a'); rect(g, 3, 24, 8, 4, '#a83a2a'); rect(g, 5, 10, 4, 4, '#ffd860'); }
    SP.bcache['d' + kind] = outline(c, '#1a0f14'); return SP.bcache['d' + kind];
  };
  /* ---------- 16x16 item icons, drawn in code ---------- */
  var IC = {};
  SP.icon = function (id, it) {
    if (IC[id]) return IC[id]; var c = cv(16, 16), g = c.getContext('2d'), R = function (x, y, w, h, col) { rect(g, x, y, w, h, col); }, tier = /bronze/.test(id) ? ['#c88a4a', '#e8b070'] : /steel|plate/.test(id) ? ['#c8d0e0', '#f0f4ff'] : /gold/.test(id) ? ['#e8c040', '#fff0a0'] : /silver/.test(id) ? ['#c0c8d4', '#ffffff'] : /iron|chain/.test(id) ? ['#7f98c8', '#c0d0f0'] : /sage|orb|dawn|scholar/.test(id) ? ['#6a8ae0', '#b8ccff'] : /night|shade/.test(id) ? ['#5a5a78', '#9a9ac0'] : /wind/.test(id) ? ['#6aab5a', '#b8f0a0'] : /ember|copper/.test(id) ? ['#d86a30', '#ffc080'] : ['#a07850', '#c8a070'];
    var sl = it && it.slot;
    if (sl === 'weapon' && /staff|rod/.test(id)) { R(7, 4, 2, 12, '#8a6a3a'); R(7, 4, 1, 12, '#b08a52'); R(5, 0, 6, 5, tier[0]); R(6, 1, 4, 3, tier[1]); R(7, 2, 2, 1, '#ffffff'); }
    else if (sl === 'weapon' && /dagger/.test(id)) { R(7, 3, 2, 7, tier[0]); R(7, 3, 1, 7, tier[1]); R(5, 10, 6, 2, '#6a4a2a'); R(7, 12, 2, 3, '#4a3018'); }
    else if (sl === 'weapon' && /mace/.test(id)) { R(7, 5, 2, 10, '#8a6a3a'); R(5, 1, 6, 6, tier[0]); R(5, 1, 6, 2, tier[1]); R(4, 3, 8, 2, tier[0]); }
    else if (sl === 'weapon') { R(7, 1, 2, 10, tier[0]); R(7, 1, 1, 10, tier[1]); R(4, 11, 8, 2, '#6a4a2a'); R(7, 13, 2, 3, '#4a3018'); }
    else if (sl === 'sub') { R(3, 2, 10, 8, tier[0]); R(4, 10, 8, 2, tier[0]); R(6, 12, 4, 2, tier[0]); R(3, 2, 10, 2, tier[1]); R(7, 4, 2, 8, '#a83a2a'); }
    else if (sl === 'head') { R(3, 4, 10, 7, tier[0]); R(3, 4, 10, 2, tier[1]); R(3, 9, 3, 4, tier[0]); R(10, 9, 3, 4, tier[0]); R(5, 8, 6, 2, '#1a1018'); }
    else if (sl === 'body') { R(3, 3, 10, 11, tier[0]); R(1, 3, 3, 6, tier[0]); R(12, 3, 3, 6, tier[0]); R(6, 3, 4, 2, '#1a1018'); R(3, 3, 10, 2, tier[1]); R(3, 10, 10, 1, '#4a3a2a'); }
    else if (sl === 'hands') { R(4, 3, 8, 8, tier[0]); R(3, 5, 2, 4, tier[0]); R(4, 11, 8, 3, tier[1]); R(5, 1, 1, 3, tier[0]); R(7, 1, 1, 3, tier[0]); R(9, 1, 1, 3, tier[0]); }
    else if (sl === 'legs') { R(3, 2, 10, 4, tier[0]); R(3, 6, 4, 8, tier[0]); R(9, 6, 4, 8, tier[0]); R(3, 2, 10, 1, tier[1]); R(3, 13, 4, 1, tier[1]); R(9, 13, 4, 1, tier[1]); }
    else if (sl === 'feet') { R(3, 3, 5, 9, tier[0]); R(3, 11, 10, 3, tier[0]); R(3, 3, 5, 1, tier[1]); R(3, 13, 10, 1, '#2a1a10'); }
    else if (sl === 'ring') { R(5, 5, 6, 6, '#e8c040'); R(7, 7, 2, 2, '#00000000'); g.clearRect(7, 7, 2, 2); R(6, 2, 4, 3, '#ff6a30'); R(7, 2, 2, 1, '#ffe090'); }
    else if (sl === 'ranged') { R(4, 2, 2, 12, '#6a4a2a'); R(5, 1, 3, 2, '#6a4a2a'); R(5, 13, 3, 2, '#6a4a2a'); R(6, 3, 1, 10, '#e8e0c8'); R(7, 7, 7, 1, tier[1]); R(12, 5, 2, 5, tier[0]); }
    else if (sl === 'neck') { R(7, 1, 2, 5, '#6a4a2a'); R(4, 6, 8, 8, '#c8a050'); R(5, 7, 6, 6, tier[1] === '#c8a070' ? '#e8d090' : tier[1]); R(7, 9, 2, 2, '#a83a2a'); }
    else if (it && it.learn) { var sp = ED.abil[it.learn] && ED.abil[it.learn].kind === 'spell'; if (sp) { R(3, 2, 10, 12, '#e8d8a8'); R(3, 2, 10, 1, '#c8b078'); R(3, 13, 10, 1, '#c8b078'); R(5, 4, 6, 1, '#6a5a3a'); R(5, 6, 6, 1, '#6a5a3a'); R(5, 8, 4, 1, '#6a5a3a'); var el = (ED.abil[it.learn].el || it.learn); R(9, 9, 4, 4, /fire/.test(el) ? '#e04a20' : /blizz/.test(el) ? '#4a9ae0' : /stone/.test(el) ? '#a08050' : /gale/.test(el) ? '#40c080' : /thunder/.test(el) ? '#e0c020' : /cure|protect|smite/.test(el) ? '#f0f0d0' : '#9a7ae0'); } else { R(3, 2, 10, 12, '#6a3a2a'); R(3, 2, 2, 12, '#4a2a1a'); R(5, 4, 7, 1, '#e8d890'); R(5, 6, 7, 1, '#e8d890'); R(6, 9, 5, 4, '#c8a040'); } }
    else if (id === 'tonic') { R(6, 1, 4, 3, '#a07850'); R(5, 4, 6, 2, '#d8d8e0'); R(3, 6, 10, 8, '#40b060'); R(4, 7, 3, 5, '#80e090'); }
    else if (id === 'ether') { R(6, 1, 4, 3, '#a07850'); R(5, 4, 6, 2, '#d8d8e0'); R(3, 6, 10, 8, '#4a7ae0'); R(4, 7, 3, 5, '#90b8ff'); }
    else if (id === 'hot_pie') { R(2, 6, 12, 7, '#c88a3a'); R(2, 5, 12, 2, '#e8aa5a'); R(4, 8, 2, 2, '#8a5a20'); R(9, 9, 2, 2, '#8a5a20'); R(2, 12, 12, 1, '#8a5a20'); }
    else if (id === 'hare_pelt') { R(2, 4, 12, 9, '#e8883a'); R(3, 3, 10, 1, '#e8883a'); R(4, 6, 8, 5, '#f7b878'); R(2, 12, 3, 2, '#e8883a'); R(11, 12, 3, 2, '#e8883a'); }
    else if (id === 'gnasher_fang') { R(5, 2, 6, 3, '#f4f0e0'); R(6, 5, 4, 4, '#f4f0e0'); R(7, 9, 2, 4, '#f4f0e0'); R(8, 13, 1, 2, '#f4f0e0'); R(5, 2, 1, 3, '#b8b4a0'); }
    else if (id === 'sun_petal') { R(7, 8, 2, 7, '#3a8a3a'); R(5, 3, 6, 6, '#ffd040'); R(3, 5, 10, 2, '#ffd040'); R(7, 5, 2, 2, '#c07020'); }
    else if (id === 'ember_shard') { R(7, 1, 2, 3, '#ffb040'); R(5, 4, 6, 4, '#ff7a20'); R(6, 8, 4, 4, '#d84a10'); R(7, 12, 2, 2, '#a83008'); R(6, 4, 2, 3, '#ffe090'); }
    else if (it && it.key) { if (/lantern/.test(id)) { R(6, 1, 4, 2, '#6a5a3a'); R(4, 3, 8, 9, '#3a3a44'); R(5, 4, 6, 7, '#ffe090'); R(7, 5, 2, 4, '#ffffff'); R(4, 12, 8, 2, '#3a3a44'); } else if (/ward|stone|sigil/.test(id)) { R(4, 2, 8, 12, '#8a8a9a'); R(4, 2, 8, 2, '#b0b0c0'); R(6, 5, 4, 1, '#60e0ff'); R(7, 5, 2, 6, '#60e0ff'); R(5, 8, 6, 1, '#60e0ff'); } else if (/letter|note|seal|token/.test(id)) { R(2, 4, 12, 9, '#e8dcc0'); R(2, 4, 12, 1, '#b8a880'); R(7, 7, 2, 2, '#c03030'); } else if (/book/.test(id)) { R(3, 2, 10, 12, '#4a3a8a'); R(3, 2, 2, 12, '#2a1a5a'); R(6, 5, 5, 1, '#e8d890'); R(6, 8, 5, 3, '#c8a040'); } else { R(6, 2, 4, 4, '#e8c040'); R(7, 6, 2, 8, '#e8c040'); R(9, 10, 3, 2, '#e8c040'); R(9, 13, 2, 1, '#e8c040'); } }
    else { R(3, 3, 10, 10, '#8a8a9a'); R(4, 4, 8, 8, '#b0b0c0'); }
    IC[id] = outline(c, '#1a0f14').toDataURL(); return IC[id];
  };
  SP.fountain = function (f) {
    var c = cv(96, 80), g = c.getContext('2d'); disc(g, 48, 52, 42, 24, '#6a6a74'); disc(g, 48, 50, 38, 21, '#8a8a94'); disc(g, 48, 50, 33, 17, f ? '#5a9ae0' : '#4a8ad0');
    for (var i = 0; i < 9; i++) rect(g, 22 + ((i * 17 + f * 9) % 54), 44 + ((i * 7) % 12), 6, 1, '#b0d8ff'); rect(g, 44, 18, 8, 32, '#9a9aa4'); rect(g, 44, 18, 3, 32, '#b4b4be'); disc(g, 48, 20, 12, 5, '#8a8a94'); disc(g, 48, 19, 9, 3, '#5a9ae0'); disc(g, 48, 12, 4, 3, '#b0d8ff');
    return outline(c, '#1a0f14');
  };
  /* 5x7 glyphs for effects */
  SP.glyph = {
    Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'], '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '+': ['00100', '00100', '11111', '00100', '00100'], 'N': ['01010', '11111', '01010', '11111', '01010'], '*': ['00100', '10101', '01110', '11111', '01110', '10101', '00100'], 'D': ['00100', '01110', '11111', '01110', '00100']
  };
  SP.glyphDraw = function (g, name, x, y, s, col) { var m = SP.glyph[name]; g.fillStyle = col; for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c] === '1') g.fillRect(Math.round(x + c * s), Math.round(y + r * s), s, s); };
  SP.pathPoints = PATH;
})();
