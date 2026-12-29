/* v4 phase 4: Whisperwood Forest and Scorched Pass, new monsters, level cap 20, new monster art */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('data.js', function (s) {
  s = must(s, "ED.maxLv = 10;", "ED.maxLv = 20;");
  var i = s.indexOf("/* ---- skill blurbs");
  s = s.slice(0, i) +
"/* ---- monsters of the new zones. spr = sprite, scale = size, nm = notorious monster, xpm/emb = XP and Ember multipliers, hh = height of the name tag ---- */\n" +
"(function () {\n" +
"  var M = {\n" +
"    jackal: { n: 'Rustfang Jackal', lv: [2, 5], hp: [22, 12], atk: [4, 1.8], def: [1, 0.5], delay: 2.6, spd: 88, r: 12, aggro: 120, weak: { blizzard: 1.25 }, col: '#b8884a', hh: 30, drops: [['tonic', 0.1]], mats: [['jackal_tooth', 0.5]] },\n" +
"    thornjaw: { n: 'Old Thornjaw', nm: 1, xpm: 3, emb: 4, lv: [7, 7], hp: [60, 24], atk: [6, 2.2], def: [3, 0.9], delay: 3.2, spd: 62, r: 20, aggro: 140, weak: { fire: 1.5 }, col: '#6a8a4a', spr: 'gnasher', scale: 1.35, hh: 50, tpMove: { n: 'Thorn Rush', mult: 1.8 }, drops: [['silver_charm', 0.5]], mats: [['gnasher_fang', 1]] },\n" +
"    moss_imp: { n: 'Moss Imp', lv: [5, 7], hp: [34, 16], atk: [5, 2.1], def: [2, 0.8], delay: 2.8, spd: 80, r: 12, aggro: 130, weak: { fire: 1.5 }, col: '#4a8a4a', spr: 'imp', hh: 38, drops: [['tonic', 0.1], ['ether', 0.06]], mats: [['imp_horn', 0.5]] },\n" +
"    gloomcap: { n: 'Gloomcap', lv: [5, 8], hp: [40, 18], atk: [5, 2], def: [3, 1], delay: 3.4, spd: 40, r: 14, aggro: 90, weak: { fire: 1.5, blizzard: 0.8 }, col: '#8a5a9a', spr: 'mush', hh: 36, tpMove: { n: 'Spore Puff', mult: 1.5 }, drops: [['ether', 0.08]], mats: [['cap_spore', 0.55]] },\n" +
"    hollow_stag: { n: 'Hollow Stag', lv: [7, 9], hp: [48, 20], atk: [6, 2.4], def: [3, 1], delay: 3, spd: 78, r: 18, aggro: 140, weak: { thunder: 1.4 }, col: '#8a7a6a', spr: 'stag', hh: 50, drops: [['tonic', 0.1], ['leather_pants', 0.04]], mats: [['stag_antler', 0.45]] },\n" +
"    webspinner: { n: 'Webspinner', lv: [8, 10], hp: [50, 21], atk: [7, 2.6], def: [2, 0.9], delay: 2.7, spd: 70, r: 16, aggro: 140, weak: { fire: 1.5 }, col: '#4a3a5a', spr: 'spider', hh: 32, tpMove: { n: 'Web Bite', mult: 1.7 }, drops: [['ether', 0.08], ['iron_boots', 0.03]], mats: [['web_silk', 0.55]] },\n" +
"    weaveclaw: { n: 'Grandmother Weaveclaw', nm: 1, xpm: 3, emb: 4, lv: [11, 11], hp: [80, 30], atk: [8, 2.8], def: [4, 1.1], delay: 3, spd: 66, r: 24, aggro: 160, weak: { fire: 1.5 }, col: '#6a2a6a', spr: 'spider', scale: 1.6, hh: 56, tpMove: { n: 'Silken Snare', mult: 2 }, drops: [['iron_gauntlets', 0.6]], mats: [['web_silk', 1]] },\n" +
"    ash_wraith: { n: 'Ash Wraith', lv: [10, 12], hp: [60, 24], atk: [9, 3], def: [2, 1], delay: 3, spd: 66, r: 14, aggro: 150, weak: { light: 1.6, blizzard: 1.3 }, col: '#8a8ab8', spr: 'wraith', hh: 52, drops: [['ether', 0.1]], mats: [['wraith_ash', 0.5]] },\n" +
"    magma_crawler: { n: 'Magma Crawler', lv: [11, 13], hp: [68, 26], atk: [10, 3.2], def: [6, 1.6], delay: 3.3, spd: 55, r: 18, aggro: 140, weak: { blizzard: 1.6 }, col: '#c05a20', spr: 'crawler', hh: 30, drops: [['tonic', 0.1], ['chain_greaves', 0.03]], mats: [['slag_chunk', 0.5]] },\n" +
"    slag_golem: { n: 'Slag Golem', lv: [13, 15], hp: [90, 32], atk: [12, 3.6], def: [9, 2], delay: 3.8, spd: 40, r: 22, aggro: 120, weak: { gale: 1.5 }, col: '#6a5a5a', spr: 'golem', hh: 64, tpMove: { n: 'Slag Slam', mult: 1.8 }, drops: [['ether', 0.12], ['iron_helm', 0.04]], mats: [['ember_core', 0.35]] },\n" +
"    slagmaw: { n: 'Old Slagmaw', nm: 1, xpm: 3, emb: 4, lv: [16, 16], hp: [130, 40], atk: [13, 3.8], def: [10, 2.2], delay: 3.6, spd: 44, r: 28, aggro: 150, weak: { gale: 1.5 }, col: '#8a4a3a', spr: 'golem', scale: 1.35, hh: 84, tpMove: { n: 'Slag Slam', mult: 2 }, drops: [['steel_sword', 0.5]], mats: [['ember_core', 1]] }\n" +
"  };\n  Object.keys(M).forEach(function (k) { M[k].n2 = 1; ED.mons[k] = M[k]; });\n" +
"  ED.mons.hare.hh = 28; ED.mons.gnasher.hh = 36; ED.mons.boss.hh = 78; ED.mons.boss.xpm = 6; ED.mons.boss.lv = [17, 17]; ED.mons.boss.hp = [350, 100];\n" +
"})();\n" + s.slice(i);
  return s;
});

ed('items.js', function (s) {
  return must(s, "  add('sun_petal',", "  [['jackal_tooth', 'Jackal Tooth', 6, 'A yellowed tooth from a Rustfang Jackal.'], ['imp_horn', 'Imp Horn', 9, 'A small green horn.'], ['cap_spore', 'Cap Spore', 8, 'A pouch of purple spores.'], ['stag_antler', 'Stag Antler', 14, 'A pale antler, hollow and light.'], ['web_silk', 'Web Silk', 12, 'Strong, sticky silk.'], ['whisper_moss', 'Whisper Moss', 7, 'Soft grey-green moss from the deep wood.'], ['wraith_ash', 'Wraith Ash', 20, 'Cold ash that never settles.'], ['slag_chunk', 'Slag Chunk', 24, 'A hot lump of slag.'], ['ember_core', 'Ember Core', 40, 'The glowing heart of a golem.']].forEach(function (m) { add(m[0], { n: m[1], ty: 'Material', sell: m[2], d: m[3] }); });\n  add('sun_petal',");
});

ed('world.js', function (s) {
  s = must(s, "  /* ---------- the town of Emberfall ---------- */", "  /* spread n spawn points over a region (seeded, so the world is the same every time) */\n  function scatter(n, seed, x0, y0, x1, y1, avoid, minD) { var st = seed, out = [], tries = 0; function r() { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; } while (out.length < n && tries++ < 3000) { var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (out.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > minD; }) && (avoid || []).every(function (a) { return Math.hypot(a[0] - x, a[1] - y) > a[2]; })) out.push([Math.round(x), Math.round(y)]); } return out; }\n  /* ---------- the town of Emberfall ---------- */");
  /* Ashfield: no boss, no volcanic patch; jackals, a notorious monster, landmarks */
  s = must(s, "pond: ED.pond, scorch: { x: 1330 * K, y: 450 * K, rx: 175 * K, ry: 215 * K },\n    mobs: [{ kind: 'hare', spots: ED.spots.hare }, { kind: 'gnasher', spots: ED.spots.gnasher }, { kind: 'boss', spots: ED.spots.boss }],",
    "pond: ED.pond,\n    mobs: [{ kind: 'hare', spots: ED.spots.hare }, { kind: 'gnasher', spots: ED.spots.gnasher }, { kind: 'jackal', spots: scatter(8, 41, 500, 300, 2100, 1250, [[90, 675, 400], [1500, 1185, 230]], 120) }, { kind: 'thornjaw', nm: 1, spots: [[2000, 330]] }],\n    landmarks: [{ k: 'shrine', x: 1900, y: 760, label: 'Old Shrine' }, { k: 'standing', x: 1700, y: 520, label: 'Standing Stone' }],");
  var i = s.indexOf("  ED.startZone = 'town';");
  s = s.slice(0, i) +
"  /* the north gate of the town opens once the Light the Ward quest is done */\n" +
"  ED.zones.town.lines.push({ x: 640, y: 0, w: 120, h: 38, to: 'whisper', sx: 1000, sy: 1215, req: 'M2', block: 'The north gate is sealed. Elder Maren says the road is not safe until the ward is lit.', label: 'North Gate: Whisperwood Forest' });\n" +
"  ED.zones.whisper = {\n" +
"    id: 'whisper', name: 'Whisperwood Forest', biome: 'forest', W: 2000, H: 1300, lvRange: [5, 10], music: 'field', start: { x: 1000, y: 1215 },\n" +
"    paths: [[[1000, 1295], [990, 1140], [900, 980], [980, 820], [1150, 700], [1320, 640], [1520, 620], [1720, 610], [1995, 620]], [[900, 980], [640, 940], [420, 820]], [[1150, 700], [1180, 480], [1100, 280]]],\n" +
"    pond: { x: 520, y: 360, rx: 120, ry: 60 },\n" +
"    mobs: [{ kind: 'moss_imp', spots: scatter(8, 7, 200, 250, 1900, 1150, [[1000, 1215, 260], [520, 360, 200]], 130) }, { kind: 'gloomcap', spots: scatter(7, 11, 200, 250, 1900, 1150, [[1000, 1215, 300], [520, 360, 200]], 130) }, { kind: 'hollow_stag', spots: scatter(6, 19, 400, 250, 1900, 1100, [[1000, 1215, 420], [520, 360, 200]], 150) }, { kind: 'webspinner', spots: scatter(7, 23, 500, 200, 1900, 1000, [[1000, 1215, 520], [520, 360, 200]], 140) }, { kind: 'weaveclaw', nm: 1, spots: [[1500, 330]] }],\n" +
"    gather: [{ id: 'wood_moss1', x: 720, y: 760, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss2', x: 1400, y: 880, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss3', x: 380, y: 520, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_petal1', x: 1650, y: 400, item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }],\n" +
"    landmarks: [{ k: 'standing', x: 1250, y: 420, label: 'Moonlit Stone' }],\n" +
"    lines: [{ x: 880, y: 1262, w: 240, h: 38, to: 'town', sx: 700, sy: 110, label: 'South Road: Emberfall' }, { x: 1962, y: 540, w: 38, h: 160, to: 'scorch', sx: 90, sy: 620, req: 'M3', block: 'A wall of webs and ash blocks the pass. Finish the trouble in Whisperwood first.', label: 'East Pass: Scorched Pass' }], solids: []\n" +
"  };\n" +
"  ED.zones.scorch = {\n" +
"    id: 'scorch', name: 'Scorched Pass', biome: 'scorch', W: 2000, H: 1200, lvRange: [10, 17], music: 'field', start: { x: 90, y: 620 },\n" +
"    paths: [[[0, 620], [300, 600], [600, 650], [900, 600], [1200, 560], [1500, 600], [1800, 600]], [[1500, 600], [1480, 400], [1500, 300]]],\n" +
"    mobs: [{ kind: 'ash_wraith', spots: scatter(8, 3, 300, 150, 1800, 1100, [[90, 620, 320]], 130) }, { kind: 'magma_crawler', spots: scatter(7, 5, 400, 150, 1800, 1100, [[90, 620, 400]], 140) }, { kind: 'slag_golem', spots: scatter(5, 9, 700, 150, 1700, 1100, [[90, 620, 600]], 200) }, { kind: 'slagmaw', nm: 1, spots: [[1000, 1000]] }, { kind: 'boss', spots: [[1820, 600]] }],\n" +
"    gather: [{ id: 'scorch_shard1', x: 700, y: 300, item: 'ember_shard', n: [1, 2], respawn: 100, label: 'Glowing ember vein' }, { id: 'scorch_shard2', x: 1300, y: 900, item: 'ember_shard', n: [1, 2], respawn: 100, label: 'Glowing ember vein' }],\n" +
"    landmarks: [{ k: 'cave', x: 1500, y: 280, label: 'Dark Cave' }],\n" +
"    lines: [{ x: 0, y: 540, w: 38, h: 160, to: 'whisper', sx: 1900, sy: 620, label: 'West Pass: Whisperwood' }], solids: []\n" +
"  };\n" + s.slice(i);
  return s;
});

ed('sprites.js', function (s) {
  s = must(s, "    ['hare', 'gnasher', 'boss'].forEach(function (k) { var m = SP.mon[k]; m.ax += 1; m.ay += 1; });",
"    SP.mon.jackal = { fr: mk(36, 26, function (g, f) { var b = '#b8884a', l = '#d8b070', d = '#7a5a30'; rect(g, 7, 20, 3, 5 + f, d); rect(g, 13, 20, 3, 6 - f, d); rect(g, 22, 20, 3, 5 + f, d); rect(g, 28, 20, 3, 6 - f, d); disc(g, 17, 15, 13, 6, b); disc(g, 16, 17, 10, 3, l); disc(g, 30, 12, 5, 4, b); tri(g, 28, 4, 5, 2, b); tri(g, 32, 4, 5, 2, b); rect(g, 32, 11, 2, 2, '#2a1010'); rect(g, 34, 13, 2, 1, '#2a1010'); rect(g, 3, 11, 9, 3, d); rect(g, 1, 10, 4, 2, b); }), ax: 18, ay: 25 };\n" +
"    SP.mon.imp = { fr: mk(24, 30, function (g, f) { var b = '#4a8a4a', l = '#7ac27a', d = '#2a5a2a'; rect(g, 7, 22, 3, 6 + f, d); rect(g, 14, 22, 3, 7 - f, d); disc(g, 12, 17, 6, 6, b); disc(g, 12, 18, 4, 3, l); rect(g, 3, 14 + f, 3, 6, b); rect(g, 18, 15 - f, 3, 6, b); disc(g, 12, 8, 6, 5, b); tri(g, 6, 1, 5, 2, '#c8c040'); tri(g, 18, 1, 5, 2, '#c8c040'); tri(g, 3, 6, 4, 2, b); tri(g, 21, 6, 4, 2, b); rect(g, 8, 7, 3, 2, '#ffe060'); rect(g, 14, 7, 3, 2, '#ffe060'); rect(g, 10, 11, 5, 1, '#1a2a1a'); }), ax: 12, ay: 29 };\n" +
"    SP.mon.mush = { fr: mk(32, 30, function (g, f) { rect(g, 11, 14, 10, 12, '#d8c8a8'); rect(g, 11, 14, 3, 12, '#f0e4c8'); rect(g, 9, 25 + f, 5, 4 - f, '#b8a888'); rect(g, 18, 25 - f + 1, 5, 4, '#b8a888'); disc(g, 16, 11, 15, 10, '#8a5a9a'); disc(g, 13, 8, 9, 5, '#a878ba'); rect(g, 8, 8, 4, 3, '#e8d8f0'); rect(g, 19, 6, 5, 4, '#e8d8f0'); rect(g, 22, 12, 3, 3, '#e8d8f0'); rect(g, 12, 17, 3, 3, '#1a1018'); rect(g, 18, 17, 3, 3, '#1a1018'); rect(g, 13, 22, 6, 1, '#1a1018'); }), ax: 16, ay: 29 };\n" +
"    SP.mon.stag = { fr: mk(48, 42, function (g, f) { var b = '#8a7a6a', l = '#b0a090', d = '#5a4a3a'; rect(g, 10, 28, 3, 11 - f, d); rect(g, 17, 28, 3, 10 + f, d); rect(g, 29, 28, 3, 11 - f, d); rect(g, 36, 28, 3, 10 + f, d); disc(g, 24, 24, 16, 7, b); disc(g, 23, 26, 12, 3, l); disc(g, 40, 15, 5, 5, b); rect(g, 42, 17, 5, 3, l); rect(g, 43, 14, 2, 2, '#2a1010'); rect(g, 4, 19, 6, 4, l); rect(g, 36, 3, 2, 10, '#e8e0d0'); rect(g, 32, 4, 5, 2, '#e8e0d0'); rect(g, 42, 3, 2, 10, '#e8e0d0'); rect(g, 41, 3, 5, 2, '#e8e0d0'); rect(g, 33, 8, 4, 2, '#e8e0d0'); }), ax: 24, ay: 40 };\n" +
"    SP.mon.spider = { fr: mk(44, 28, function (g, f) { var b = '#4a3a5a', d = '#2a1a3a'; for (var i = 0; i < 4; i++) { var ly = 6 + i * 4 + (i % 2 ? f : -f); rect(g, 2 + i * 2, ly, 12 - i, 2, d); rect(g, 30 + i, ly, 12 - i, 2, d); rect(g, 2 + i * 2, ly, 2, 14 - i * 2, d); rect(g, 40 - i * 2 + 1, ly, 2, 14 - i * 2, d); } disc(g, 22, 16, 10, 8, b); disc(g, 22, 8, 7, 6, d); disc(g, 20, 17, 6, 5, '#6a4a7a'); rect(g, 18, 6, 3, 3, '#ff3030'); rect(g, 24, 6, 3, 3, '#ff3030'); rect(g, 20, 12, 2, 2, '#e8e0d0'); rect(g, 24, 12, 2, 2, '#e8e0d0'); rect(g, 20, 17, 4, 3, '#c04070'); }), ax: 22, ay: 26 };\n" +
"    SP.mon.wraith = { fr: mk(30, 40, function (g, f) { var b = '#8a8ab8', l = '#b8b8e0', d = '#4a4a78'; for (var i = 0; i < 5; i++) tri(g, 5 + i * 5, 28 + (i % 2) * 3 + f * (i % 2 ? 1 : -1), 9 + (i % 2) * 2, 2, i % 2 ? d : b); disc(g, 15, 14, 11, 14, b); disc(g, 13, 11, 7, 8, l); disc(g, 15, 9, 8, 7, d); rect(g, 11, 8, 3, 4, '#60ffd0'); rect(g, 17, 8, 3, 4, '#60ffd0'); rect(g, 13, 15, 5, 2, '#1a1a3a'); rect(g, 3, 18 + f, 4, 7, b); rect(g, 24, 19 - f, 4, 7, b); }), ax: 15, ay: 39 };\n" +
"    SP.mon.crawler = { fr: mk(48, 24, function (g, f) { var b = '#c05a20', d = '#6a2a10', l = '#ffb040'; for (var i = 0; i < 4; i++) { disc(g, 9 + i * 10, 13, 6, 7, i % 2 ? b : '#a04a18'); rect(g, 7 + i * 10, 8, 4, 2, l); rect(g, 6 + i * 10, 19 + (i + f) % 2, 2, 4, d); rect(g, 12 + i * 10, 19 + (i + f + 1) % 2, 2, 4, d); } disc(g, 43, 12, 5, 6, '#e87028'); rect(g, 45, 8, 2, 2, '#ffe060'); rect(g, 45, 13, 2, 2, '#ffe060'); rect(g, 42, 17, 5, 1, '#3a1a08'); }), ax: 24, ay: 22 };\n" +
"    SP.mon.golem = { fr: mk(44, 52, function (g, f) { var b = '#6a5a5a', d = '#3a2a2a', l = '#8a7a7a', lava = '#ff8a20'; rect(g, 10, 36, 9, 14 - f, d); rect(g, 25, 36, 9, 13 + f, d); rect(g, 8, 48 - f, 12, 3, '#2a1a1a'); rect(g, 24, 47 + f, 12, 3, '#2a1a1a'); rect(g, 8, 12, 28, 26, b); rect(g, 8, 12, 28, 4, l); rect(g, 8, 12, 4, 26, l); rect(g, 31, 12, 5, 26, d); rect(g, 0, 14 + f * 2, 9, 20, b); rect(g, 35, 14 - f * 2, 9, 20, b); rect(g, 0, 30 + f * 2, 9, 6, d); rect(g, 35, 30 - f * 2, 9, 6, d); rect(g, 14, 0, 16, 13, l); rect(g, 14, 0, 16, 3, '#9a8a8a'); rect(g, 17, 5, 4, 3, '#ffe060'); rect(g, 24, 5, 4, 3, '#ffe060'); rect(g, 18, 10, 8, 1, d); rect(g, 20, 14, 2, 18, lava); rect(g, 12, 24, 10, 1, lava); rect(g, 24, 28, 8, 1, lava); rect(g, 14, 18, 1, 8, lava); rect(g, 29, 18, 1, 6, lava); }), ax: 22, ay: 50 };\n" +
"    ['hare', 'gnasher', 'boss', 'jackal', 'imp', 'mush', 'stag', 'spider', 'wraith', 'crawler', 'golem'].forEach(function (k) { var m = SP.mon[k]; m.ax += 1; m.ay += 1; });");
  /* landmark decorations */
  s = must(s, "    else if (kind === 'banner') {", "    else if (kind === 'shrine') { rect(g, 4, 28, 16, 8, '#6a6a74'); rect(g, 6, 18, 12, 10, '#8a8a94'); rect(g, 8, 10, 8, 8, '#9a9aa4'); rect(g, 10, 12, 4, 6, '#101018'); rect(g, 11, 14, 2, 2, '#60e0ff'); rect(g, 6, 18, 12, 2, '#b0b0ba'); }\n    else if (kind === 'standing') { rect(g, 8, 4, 8, 32, '#7a7a88'); rect(g, 8, 4, 3, 32, '#9a9aaa'); rect(g, 10, 12, 4, 1, '#60e0ff'); rect(g, 11, 12, 2, 8, '#60e0ff'); rect(g, 6, 34, 12, 3, '#5a5a66'); }\n    else if (kind === 'cave') { disc(g, 12, 30, 12, 10, '#4a4048'); disc(g, 12, 32, 8, 8, '#0a0608'); rect(g, 2, 32, 20, 6, '#3a3038'); rect(g, 10, 24, 4, 3, '#ff8a20'); }\n    else if (kind === 'banner') {");
  return s;
});

ed('render2d.js', function (s) {
  s = must(s, "m = SP.mon[e.kind]; if (!m) return;", "def = ED.mons[e.kind], m = SP.mon[def.spr || e.kind], sc = def.scale || 1; if (!m) return;");
  s = must(s, "ctx.save(); ctx.translate(Math.round(x + tx), Math.round(y + ty - idle)); if (flip) ctx.scale(-1, 1);", "ctx.save(); ctx.translate(Math.round(x + tx), Math.round(y + ty - idle)); ctx.scale(flip ? -sc : sc, sc);");
  s = must(s, "R3.headH = function (e) { return e.team !== 'm' ? 56 : e.kind === 'hare' ? 28 : e.kind === 'gnasher' ? 36 : 78; };", "R3.headH = function (e) { return e.team !== 'm' ? 56 : (ED.mons[e.kind].hh || 40); };");
  s = must(s, "    return list;\n  }\n  function drawTent", "    (Z.landmarks || []).forEach(function (l) { list.push({ k: 'deco', d: l.k, x: l.x, y: l.y }); });\n    return list;\n  }\n  function drawTent");
  return s;
});

ed('core.js', function (s) {
  s = must(s, "m.resp = this.t + (d.boss ? 150 : 45);", "m.resp = this.t + (d.boss ? 150 : d.nm ? 300 : 45);");
  var a = s.indexOf("    if (plv < ED.maxLv) {\n      var xp = Math.max(1, Math.round(d.xp"), b = s.indexOf("    d.drops.forEach(function (dr)");
  if (a < 0 || b < 0) console.log('NO XP BLOCK');
  else s = s.slice(0, a) + "    if (plv < ED.maxLv) this.gainXp(Math.max(1, Math.round((8 + 3.2 * Math.pow(m.lvl, 1.3)) * (d.xpm || 1) * Math.min(2, Math.max(0.1, 1 + (m.lvl - plv) * 0.3)))));\n    if (this.questEvent) this.questEvent('kill', m.kind);\n" + s.slice(b);
  s = must(s, "  G.addEmbers = function (n) { this.sv.embers += n; };", "  /* experience goes to the current main job; each job keeps its own level and XP */\n  G.gainXp = function (xp) {\n    var self = this, j = this.main(); if (j.lv >= ED.maxLv) return;\n    j.xp += xp; this.text(this.p, '+' + xp + ' XP', '#c9a0ff'); this.log('You gain ' + xp + ' experience points.', 'win');\n    while (j.lv < ED.maxLv && j.xp >= ED.xpNeed(j.lv)) {\n      var p0 = this.p, o = { hp: p0.mhp, mp: p0.mmp, atk: p0.atk, def: p0.def };\n      j.xp -= ED.xpNeed(j.lv); j.lv++; this.recalc(true);\n      this.log('You reach level ' + j.lv + '!', 'level');\n      this.log('HP +' + (p0.mhp - o.hp) + '   MP +' + (p0.mmp - o.mp) + '   Attack +' + Math.round(p0.atk - o.atk) + '   Defense +' + Math.round(p0.def - o.def) + '   (HP and MP restored)', 'level');\n      this.emit('levelup', p0, null, 'LEVEL UP!', { lv: j.lv });\n      this.trusts.forEach(function (tr) { self.setTrustLevel(tr, self.tdef(tr.tid), j.lv); self.emit('levelup', tr, null, '', { small: 1 }); });\n      Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === self.sv.main && a.lvl === j.lv) self.log('You can now use ' + a.n + (self.sv.known[k] ? '.' : ' once you learn it (buy it in town).'), 'level'); });\n    }\n    if (j.lv >= ED.maxLv) j.xp = 0;\n  };\n  G.addEmbers = function (n) { this.sv.embers += n; };");
  return s;
});
console.log('phase 4 world patched');
