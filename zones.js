/* Emberfall Tales v5 - zone data format and the zone compiler.
   A zone is written as a small definition (sizes in tiles of 32 px, times ED.ZS). Definitions are cheap and always loaded; the heavy parts
   (spawn spots, roads, buildings, terrain chunks, scenery) are built lazily the first time a zone is touched. Loads in the browser and in node. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED;
  var TS = 32; ED.ZS = 2; /* the size knob: every zone is (tiles x 32 x ZS) pixels; 1.5 makes the world a quarter smaller */
  ED.CHUNK = 512;
  function px(t) { return Math.round(t * TS * ED.ZS); }
  ED.px = px;
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function hstr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  var defs = ED.zoneDefs = {}, cache = {};
  ED.defZone = function (d) {
    defs[d.id] = d; delete cache[d.id];
    Object.defineProperty(ED.zones, d.id, { configurable: true, enumerable: true, get: function () { return cache[d.id] || (cache[d.id] = compile(d)); } });
  };
  /* a dungeon is several floors; each floor is its own small zone (id_1, id_2, ...) joined by stairs */
  ED.defDungeon = function (d) {
    var n = d.floors;
    for (var f = 1; f <= n; f++) {
      var fd = { id: d.id + '_' + f, name: d.name + (n > 1 ? ', floor ' + f : ''), biome: d.biome || 'cave', dungeon: 1, dark: 1, size: d.size, lv: d.lv, music: d.music || 'boss', mobs: d.mobs, floorNo: f, floors: n, weather: ['none'], gather: f === 1 ? d.gather : null, nm: f === n ? d.nm : null, lm: f === n ? d.lm : null, shrine: f === 1 ? d.shrine : null, shrineName: d.shrineName, parent: d.id, exits: [] };
      if (f === 1) (d.entrances || []).forEach(function (e) { fd.exits.push({ to: e.to, side: 'p', at: [4, d.size[1] * 0.25], w: 3, label: 'Exit to the surface', tag: e.tag, sx: e.sx, sy: e.sy }); });
      if (f > 1) fd.exits.push({ to: d.id + '_' + (f - 1), side: 'p', at: [4, d.size[1] * 0.25], w: 3, label: 'Stairs up', tag: 'down' });
      if (f === n) (d.exitsLast || []).forEach(function (e) { fd.exits.push({ to: e.to, side: 'p', at: [d.size[0] - 4, d.size[1] * 0.75], w: 3, label: e.label || 'Exit to the surface', tag: e.tag }); });
      if (f < n) fd.exits.push({ to: d.id + '_' + (f + 1), side: 'p', at: [d.size[0] - 4, d.size[1] * 0.75], w: 3, label: 'Stairs down', tag: 'up' });
      ED.defZone(fd);
    }
  };
  ED.defs_name = function (id) { var z = defs[id]; return z ? z.name : (ED.zones[id] ? ED.zones[id].name : id); };

  /* where an exit sits on its zone, and where you stand after coming in through it */
  function exitRect(d, e) {
    var W = px(d.size[0]), H = px(d.size[1]), len = px(e.w || 6), t = 38;
    if (e.side === 'p') { var cx = px(e.at[0]), cy = px(e.at[1]), s = px(e.w || 3); return { x: cx - s / 2, y: cy - s / 2, w: s, h: s, ax: cx, ay: cy + s / 2 + 90 }; }
    var at = px(e.at);
    if (e.side === 'w') return { x: 0, y: at - len / 2, w: t, h: len, ax: 96, ay: at };
    if (e.side === 'e') return { x: W - t, y: at - len / 2, w: t, h: len, ax: W - 96, ay: at };
    if (e.side === 'n') return { x: at - len / 2, y: 0, w: len, h: t, ax: at, ay: 96 };
    return { x: at - len / 2, y: H - t, w: len, h: t, ax: at, ay: H - 96 };
  }
  /* the spot you arrive at in zone `to` when you come from zone `from` */
  ED.arrival = function (to, from, tag) {
    var d = defs[to]; if (d) { for (var i = 0; i < d.exits.length; i++) { var e = d.exits[i]; if (e.to === from && (e.tag || '') === (tag || '')) { var r = exitRect(d, e); return { x: r.ax, y: r.ay }; } } for (var j = 0; j < d.exits.length; j++) if (d.exits[j].to === from) { var r2 = exitRect(d, d.exits[j]); return { x: r2.ax, y: r2.ay }; } }
    var Z = ED.zones[to]; if (Z && Z.lines) for (var k = 0; k < Z.lines.length; k++) if (Z.lines[k].to === from) return { x: Z.lines[k].x + Z.lines[k].w / 2, y: Z.lines[k].y + Z.lines[k].h / 2 + 90 };
    return null;
  };

  /* random spread of n points over a region that keep away from `avoid` ([x, y, r]) and from each other */
  function scatter(n, r, x0, y0, x1, y1, avoid, minD, okf) {
    var out = [], tries = 0; while (out.length < n && tries++ < 4000) { var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if ((!okf || okf(x, y)) && out.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > minD; }) && avoid.every(function (a) { return Math.hypot(a[0] - x, a[1] - y) > a[2]; })) out.push([Math.round(x), Math.round(y)]); } return out;
  }
  /* a road from point to point that bends a little (seeded) */
  function bendy(a, b, r) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(2, Math.round(L / 700)), pts = [a], i; for (i = 1; i < n; i++) { var u = i / n, off = (r() - 0.5) * Math.min(420, L * 0.22); pts.push([Math.round(a[0] + dx * u - dy / L * off), Math.round(a[1] + dy * u + dx / L * off)]); } pts.push(b); return pts; }

  var BSIZE = { inn: [190, 120], goods: [140, 110], forge: [170, 120], magic: [160, 120], guild: [200, 130], temple: [180, 130], cottage: [110, 90], barracks: [200, 120], lodge: [170, 110], hall: [210, 135] };
  var ROOFS = ['tile', 'thatch', 'slate', 'shingle'];
  /* a hub: a camp, village or port built around a shrine. Returns buildings, people, paths and the shops it sells. */
  function buildHub(d, h, r, Z) {
    var cx = px(h.at[0]), cy = px(h.at[1]), R = px(h.r || 9), kinds = h.b || ['inn', 'goods', 'cottage'], out = { buildings: [], npcs: [], paths: [], solids: [] }, pal = h.roof || ROOFS[hstr(d.id) % 4];
    kinds.forEach(function (k, i) {
      var a = -Math.PI / 2 + (i / kinds.length) * Math.PI * 2 + 0.3, rad = R * (0.6 + 0.12 * (i % 2)), sz = BSIZE[k] || BSIZE.cottage, bx = Math.round(cx + Math.cos(a) * rad * 1.25 - sz[0] / 2), by = Math.round(cy + Math.sin(a) * rad * 0.8 + sz[1] / 2);
      var face = Math.cos(a) > 0.55 ? 'w' : Math.cos(a) < -0.55 ? 'e' : 's', id = d.id + '_' + k + i;
      var b = { id: id, kind: k, name: h.name + ' ' + k, x: bx, y: by, w: sz[0], h: sz[1], face: face, roof: k === 'cottage' ? ROOFS[(i + hstr(d.id)) % 4] : pal, chim: k === 'cottage' || k === 'forge' ? 20 : null, sign: k !== 'cottage' ? 1 : 0 };
      if (d.hubWc) b.wc = d.hubWc; out.buildings.push(b); out.solids.push({ x: bx + 6, y: by - 40, w: sz[0] - 12, h: 40 });
      var door = face === 's' ? [bx + sz[0] / 2, by + 34] : face === 'e' ? [bx + sz[0] - 20, by + 34] : [bx + 20, by + 34];
      out.paths.push([[cx, cy], [Math.round(door[0]), Math.round(door[1])]]);
      var nm = function (pool) { return pool[(hstr(id) + i * 7) % pool.length]; };
      if (k === 'inn') out.npcs.push({ id: d.id + '_innkeeper', name: nm(ED.npcNames.f) + ' the Innkeeper', spr: 'healer', x: Math.round(door[0]), y: Math.round(door[1]), role: 'inn', lines: [h.name + ' is a quiet place. A bed and a hot meal are ' + ED.innPrice + ' Embers.'], dir: 2 });
      else if (k === 'goods' || k === 'magic' || k === 'forge' || k === 'guild') { var sid = d.id + '_' + k; ED.makeShop(sid, k, h.tier || 1, d); out.npcs.push({ id: sid + '_npc', name: nm(k === 'forge' ? ED.npcNames.m : ED.npcNames.f) + ' the ' + { goods: 'Trader', magic: 'Scribe', forge: 'Smith', guild: 'Guildkeeper' }[k], spr: { goods: 'villager_f', magic: 'THF', forge: 'tank', guild: 'WAR' }[k], x: Math.round(door[0]), y: Math.round(door[1]), role: 'shop', shop: sid, lines: [ED.shops[sid].greet], dir: 2 }); }
    });
    (h.npcs || []).forEach(function (n, i) { var a = (i / Math.max(1, h.npcs.length)) * Math.PI * 2 + 1, rr = R * 0.22; var o = { role: 'quest', spr: 'elder', lines: ['...'], dir: 2 }; for (var k in n) o[k] = n[k]; o.x = Math.round(cx + Math.cos(a) * rr); o.y = Math.round(cy + Math.sin(a) * rr * 0.7 + 30); out.npcs.push(o); });
    var ring = []; for (var q = 0; q <= 16; q++) ring.push([Math.round(cx + Math.cos(q / 16 * 6.283) * R * 0.3), Math.round(cy + Math.sin(q / 16 * 6.283) * R * 0.22)]); out.paths.push(ring);
    return out;
  }
  ED.makeShop = ED.makeShop || function (id, kind, tier) { var base = ED.shops[kind] || ED.shops.goods; ED.shops[id] = { n: base.n, greet: base.greet, items: JSON.parse(JSON.stringify(base.items)) }; };
  ED.npcNames = { f: ['Mira', 'Sela', 'Odda', 'Perrin', 'Tamsin', 'Hesper', 'Wilda', 'Nessa', 'Corra', 'Bryn', 'Isolde', 'Fenna'], m: ['Torvald', 'Bram', 'Edric', 'Hob', 'Garrick', 'Osric', 'Dunstan', 'Aldous', 'Kell', 'Rurik', 'Tobin', 'Wick'] };

  function compile(d) {
    var r = rng(hstr(d.id)), W = px(d.size[0]), H = px(d.size[1]), Z = { id: d.id, name: d.name, biome: d.biome, W: W, H: H, lvRange: d.lv, music: d.music || 'field', def: d, weather: d.weather, dark: !!d.dark, dungeon: !!d.dungeon, solids: [], lines: [], npcs: [], buildings: [], landmarks: [], gather: [], mobs: [], paths: [], lakes: [] };
    var i, avoid = [];
    /* exits */
    (d.exits || []).forEach(function (e) {
      var rc = exitRect(d, e), tgt = e.sx != null && e.sy != null ? { x: e.sx, y: e.sy } : (ED.arrival(e.to, d.id, e.tag) || { x: 200, y: 200 });
      Z.lines.push({ x: rc.x, y: rc.y, w: rc.w, h: rc.h, to: e.to, sx: Math.round(tgt.x), sy: Math.round(tgt.y), req: e.req, night: e.night, block: e.block, label: e.label || ('To ' + ED.defs_name(e.to)), tag: e.tag, pt: e.side === 'p' ? 1 : 0, ax: rc.ax, ay: rc.ay });
      avoid.push([rc.ax, rc.ay, 460]);
    });
    Z.start = d.start ? { x: px(d.start[0]), y: px(d.start[1]) } : (Z.lines.length ? { x: Z.lines[0].ax, y: Z.lines[0].ay } : { x: W / 2, y: H / 2 });
    /* lakes and sea */
    (d.lakes || []).forEach(function (l) { Z.lakes.push({ x: px(l[0]), y: px(l[1]), rx: px(l[2]), ry: px(l[3]) }); }); if (Z.lakes.length) Z.pond = Z.lakes[0];
    if (d.sea) Z.sea = { side: d.sea[0], depth: px(d.sea[1]) };
    /* the hub (camp, village, port) */
    var keyPts = Z.lines.map(function (l) { return [l.ax, l.ay]; });
    if (d.hub) {
      var hb = buildHub(d, d.hub, r, Z), hx = px(d.hub.at[0]), hy = px(d.hub.at[1]), HR = px(d.hub.r || 9);
      Z.hub = { x: hx, y: hy, r: HR, name: d.hub.name }; Z.buildings = hb.buildings; Z.npcs = hb.npcs; Z.solids = Z.solids.concat(hb.solids); hb.paths.forEach(function (p) { Z.paths.push(p); });
      avoid.push([hx, hy, HR * 1.5 + 200]); keyPts.push([hx, hy]); Z.hubPlaza = { x: hx, y: hy, r: Math.round(HR * 0.3) };
    }
    (d.npcs || []).forEach(function (n) { var o = { role: 'quest', spr: 'elder', lines: ['...'], dir: 2 }; for (var k in n) o[k] = n[k]; o.x = px(n.at[0]); o.y = px(n.at[1]); delete o.at; Z.npcs.push(o); }); /* people standing out in the field, at tile positions */
    if (d.shrine) { var sx = px(d.shrine[0]), sy = px(d.shrine[1]); Z.shrine = { id: d.id, x: sx, y: sy, name: d.shrineName || (d.hub ? d.hub.name + ' Shrine' : d.name + ' Shrine') }; avoid.push([sx, sy, 300]); keyPts.push([sx, sy]); Z.landmarks.push({ k: 'shrine2', x: sx, y: sy, label: Z.shrine.name, id: 'shrine' }); }
    /* landmarks you can point at (quests refer to them by id) */
    (d.lm || []).forEach(function (l) { var o = { k: l.k, x: px(l.at[0]), y: px(l.at[1]), label: l.label, id: l.id }; Z.landmarks.push(o); keyPts.push([o.x, o.y]); avoid.push([o.x, o.y, 160]); });
    /* roads: an explicit main road, or one grown from the key points so that everything is on a road */
    var roads = d.road ? [d.road.map(function (p) { return [px(p[0]), px(p[1])]; })] : [];
    (d.side || []).forEach(function (s) { roads.push(s.map(function (p) { return [px(p[0]), px(p[1])]; })); });
    if (!d.road && !d.dungeon && keyPts.length > 1) { var inT = [keyPts[0]], rest = keyPts.slice(1); while (rest.length) { var bi = 0, bj = 0, bd = 1e9; rest.forEach(function (q, qi) { inT.forEach(function (p, pi) { var dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dd < bd) { bd = dd; bi = qi; bj = pi; } }); }); roads.push(bendy(inT[bj], rest[bi], r)); inT.push(rest[bi]); rest.splice(bi, 1); } }
    roads.forEach(function (p) { Z.paths.unshift(p); }); if (d.roadKind) Z.roadKind = d.roadKind;
    /* dungeon floors: rooms joined by doors */
    if (d.dungeon) buildDungeon(d, Z, r);
    /* monsters */
    var clear = function (x, y) { if ((Z.lakes || []).some(function (P) { return Math.hypot((x - P.x) / P.rx, (y - P.y) / P.ry) < 1.3; })) return false; if (Z.sea) { var sd = Z.sea; if ((sd.side === 's' && y > Z.H - sd.depth - 90) || (sd.side === 'n' && y < sd.depth + 90) || (sd.side === 'e' && x > Z.W - sd.depth - 90) || (sd.side === 'w' && x < sd.depth + 90)) return false; } return !Z.solids.some(function (s) { return s.r !== undefined ? Math.hypot(x - s.cx, y - s.cy) < s.r + 70 : x > s.x - 70 && x < s.x + s.w + 70 && y > s.y - 70 && y < s.y + s.h + 70; }); };
    var area = d.size[0] * d.size[1];
    (d.mobs || []).forEach(function (m) {
      var n = m.n || Math.max(6, Math.min(42, Math.round(area / 950 * (m.w || 1)))), reg = m.r ? [px(m.r[0]), px(m.r[1]), px(m.r[2]), px(m.r[3])] : [300, 300, W - 300, H - 300];
      var sp = scatter(n, r, reg[0], reg[1], reg[2], reg[3], avoid, 150, clear);
      Z.mobs.push({ kind: m.kind, spots: sp, lv: m.lv, night: m.night, day: m.day });
    });
    (d.nm || []).forEach(function (m) { Z.mobs.push({ kind: m.kind, nm: ED.mons[m.kind] && ED.mons[m.kind].boss ? 0 : 1, spots: [[px(m.at[0]), px(m.at[1])]] }); avoid.push([px(m.at[0]), px(m.at[1]), 200]); });
    /* things to gather: several of each, away from roads' centre lines */
    (d.gather || []).forEach(function (g, gi) { var n = g.n || Math.max(3, Math.round(area / 2600)); scatter(n, r, 300, 300, W - 300, H - 300, avoid, 500, clear).forEach(function (p, k) { Z.gather.push({ id: d.id + '_g' + gi + '_' + k, x: p[0], y: p[1], item: g.item, n: g.amt || [1, 2], respawn: g.respawn || 120, label: g.label, night: g.night, rare: g.rare }); }); });
    /* one-time finds (chests and glints) for exploring */
    Z.finds = []; if (!d.dungeon || d.floorNo) { var nf = Math.max(2, Math.round(area / 2300)); scatter(nf, r, 400, 400, W - 400, H - 400, avoid, 900, clear).forEach(function (p, k) { Z.finds.push({ id: d.id + '_f' + k, x: p[0], y: p[1], k: k % 3 === 0 ? 'chest' : 'glint' }); }); }
    return Z;
  }
  /* a dungeon floor: a grid of rooms (3 x 2) with walls between them and one door in each wall */
  function buildDungeon(d, Z, r) {
    var W = Z.W, H = Z.H, t = 44, cols = 3, rows = 2, cw = W / cols, rh = H / rows, S = Z.solids, door = 230;
    function wall(x, y, w, h) { S.push({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), wall: 1 }); }
    wall(40, 40, W - 80, t); wall(40, H - 40 - t, W - 80, t); wall(40, 40, t, H - 80); wall(W - 40 - t, 40, t, H - 80);
    for (var c = 1; c < cols; c++) { var x = c * cw - t / 2, gy = 90 + r() * (H - 180 - door), gap = Math.max(60, Math.min(H - 60 - door, gy)); wall(x, 40, t, gap - 40); wall(x, gap + door, t, H - 40 - gap - door); }
    for (var q = 1; q < rows; q++) { var y = q * rh - t / 2; for (var c2 = 0; c2 < cols; c2++) { var x0 = c2 * cw + 40, gx = x0 + 120 + r() * (cw - 240 - door); wall(x0, y, gx - x0, t); wall(gx + door, y, x0 + cw - 40 - gx - door, t); } }
    /* pillars inside the rooms for cover */
    for (var n = 0; n < 16; n++) { var px0 = 200 + r() * (W - 400), py0 = 200 + r() * (H - 400); if (Math.hypot(px0 - Z.start.x, py0 - Z.start.y) > 420 && !Z.lines.some(function (l) { return Math.hypot(px0 - l.ax, py0 - l.ay) < 380; })) S.push({ cx: Math.round(px0), cy: Math.round(py0), r: 26, wall: 0 }); }
  }
})();
