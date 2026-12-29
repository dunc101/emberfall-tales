/* Emberfall Tales - the world: zones, the town and its people, shops, gear. All names are original. */
(function () {
  var ED = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./data.js') : window.ED, K = ED.K;
  function ks(a) { return a.map(function (p) { return [Math.round(p[0] * K), Math.round(p[1] * K)]; }); }

  /* ---------- gear for the Forge ---------- */
  var G = {
    bronze_sword: { n: 'Bronze Sword', slot: 'weapon', dmg: 3, price: 120 }, iron_sword: { n: 'Iron Sword', slot: 'weapon', dmg: 6, price: 400 }, steel_sword: { n: 'Steel Sword', slot: 'weapon', dmg: 10, price: 1100 },
    leather_vest: { n: 'Leather Vest', slot: 'body', def: 3, price: 100 }, chain_vest: { n: 'Chain Vest', slot: 'body', def: 7, price: 500 }, plate_mail: { n: 'Plate Mail', slot: 'body', def: 12, price: 1400 },
    bronze_charm: { n: 'Bronze Charm', slot: 'charm', atk: 2, price: 150 }, silver_charm: { n: 'Silver Charm', slot: 'charm', atk: 5, price: 500 }, gold_charm: { n: 'Gold Charm', slot: 'charm', atk: 8, price: 1200 }
  };
  Object.keys(G).forEach(function (k) { ED.items[k] = G[k]; });

  /* ---------- shops: item id -> price in Embers ---------- */
  ED.shops = {
    magic: { n: 'Arcane Wares', greet: 'Scrolls for every spell. Read one and the spell is yours, if your job can cast it.', items: { scroll_blizzard: 90, scroll_protect: 120, scroll_smite: 100, scroll_stone: 110, scroll_sleep: 200, scroll_gale: 180, scroll_thunder: 260, scroll_cure2: 400, scroll_fire2: 700, scroll_cure3: 1100, scroll_cure: 40, scroll_fire: 40 } },
    guild: { n: 'Adventurers Guild', greet: 'Skills are earned and paid for. Manuals teach job abilities and weapon skills.', items: { manual_berserk: 150, manual_steal: 160, manual_skull: 180, manual_shade: 180, manual_provoke: 40, manual_sneak: 40, manual_cleave: 40, manual_crack: 40, manual_spark: 40, manual_flurry: 40 } },
    forge: { n: 'The Cinder Forge', greet: 'Good steel keeps a person alive. Take a look.', items: { bronze_sword: 120, leather_vest: 100, bronze_charm: 150, iron_sword: 400, chain_vest: 500, silver_charm: 500, steel_sword: 1100, gold_charm: 1200, plate_mail: 1400 } },
    goods: { n: 'Wynn\'s General Goods', greet: 'Tonics, ethers, whatever keeps you walking.', items: { tonic: 25, ether: 60 } }
  };
  ED.innPrice = 15;

  /* spread n spawn points over a region (seeded, so the world is the same every time) */
  function scatter(n, seed, x0, y0, x1, y1, avoid, minD) { var st = seed, out = [], tries = 0; function r() { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; } while (out.length < n && tries++ < 3000) { var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (out.every(function (p) { return Math.hypot(p[0] - x, p[1] - y) > minD; }) && (avoid || []).every(function (a) { return Math.hypot(a[0] - x, a[1] - y) > a[2]; })) out.push([Math.round(x), Math.round(y)]); } return out; }
  /* ---------- the town of Emberfall ---------- */
  function wallSolids(W, H, gx0, gx1) {
    var t = 34, o = 40; return [{ x: o, y: o, w: gx0 - o, h: t }, { x: gx1, y: o, w: W - o - gx1, h: t }, { x: o, y: H - o - t, w: gx0 - o, h: t }, { x: gx1, y: H - o - t, w: W - o - gx1, h: t }, { x: o, y: o, w: t, h: H - 2 * o }, { x: W - o - t, y: o, w: t, h: H - 2 * o }].map(function (r) { r.wall = 1; return r; });
  }
  function wallSolids(W, H, top, bot) {
    var t = 34, o = 40; return [{ x: o, y: o, w: top[0] - o, h: t }, { x: top[1], y: o, w: W - o - top[1], h: t }, { x: o, y: H - o - t, w: bot[0] - o, h: t }, { x: bot[1], y: H - o - t, w: W - o - bot[1], h: t }, { x: o, y: o, w: t, h: H - 2 * o }, { x: W - o - t, y: o, w: t, h: H - 2 * o }].map(function (r) { r.wall = 1; return r; });
  }
  /* Emberfall is laid out as districts: a winding cobbled road from the south gate to the north gate, past the plaza; side lanes; a river with two bridges;
     a market square; a quiet west lane of cottages; a temple on a raised terrace; barracks by the north gate; the lodge in the NW woods; the tower with its courtyard in the SE.
     b.y is the ground line of a building. face: s = door on the front, e / w = door on the side wall that shows. */
  var TW = 1800, TH = 1300, RIV = { y0: 300, y1: 350 }, BRIDGES = [[250, 350], [1250, 1350]];
  var ROADS = [
    { w: 22, k: 'cobble', pts: [[450, 1300], [450, 1130], [620, 1040], [800, 1000], [880, 900], [900, 780], [1000, 560], [1130, 470], [1250, 430], [1300, 380], [1300, 0]] },
    { w: 11, k: 'dirt', pts: [[450, 1070], [440, 900], [400, 760], [380, 600], [330, 470], [300, 380], [300, 300], [285, 262]] },
    { w: 11, k: 'dirt', pts: [[1030, 700], [1120, 720]] },
    { w: 11, k: 'dirt', pts: [[1280, 830], [1300, 940], [1300, 990]] },
    { w: 11, k: 'dirt', pts: [[1100, 990], [1400, 1000], [1450, 1100], [1480, 1150]] },
    { w: 11, k: 'dirt', pts: [[1440, 740], [1540, 700], [1560, 650]] },
    { w: 11, k: 'dirt', pts: [[620, 1040], [560, 1100], [520, 1200]] },
    { w: 11, k: 'dirt', pts: [[1300, 200], [1250, 262]] }
  ];
  var PLAZA = { x: 900, y: 650, r: 135 }, MARKET = { x: 1120, y: 650, w: 320, h: 180 }, TERR = { x: 1440, y: 410, w: 260, h: 240 }, STAIRS = { x: 1520, y: 650, w: 80, h: 36 }, COURT = { x: 1430, y: 1110, w: 270, h: 110 };
  var PLOTS = [{ x: 90, y: 600, w: 120, h: 70 }, { x: 560, y: 940, w: 110, h: 70 }, { x: 150, y: 820, w: 130, h: 80 }];
  var B = [
    { id: 'hall', kind: 'hall', name: "Elder's Hall", x: 790, y: 505, w: 220, h: 140, face: 's', roof: 'tile', chim: 170 },
    { id: 'inn', kind: 'inn', name: 'The Ember Hearth Inn', x: 540, y: 740, w: 200, h: 130, face: 'e', roof: 'tile', chim: 40, balcony: 1, sign: 1 },
    { id: 'inn2', kind: 'inn', name: 'The Ember Hearth Inn', x: 480, y: 770, w: 90, h: 100, face: 's', roof: 'thatch', wing: 1 },
    { id: 'magic', kind: 'magic', name: 'Arcane Wares', x: 1290, y: 940, w: 160, h: 120, face: 's', roof: 'slate', awning: '#5a3a9a', sign: 1, chim: 120 },
    { id: 'goods', kind: 'goods', name: 'General Goods', x: 1120, y: 940, w: 130, h: 110, face: 's', roof: 'thatch', awning: '#c88a2a', sign: 1 },
    { id: 'forge', kind: 'forge', name: 'The Cinder Forge', x: 1260, y: 650, w: 170, h: 120, face: 's', roof: 'slate', chim: 20, awning: '#b04a20', sign: 1 },
    { id: 'guild', kind: 'guild', name: 'Adventurers Guild', x: 1490, y: 830, w: 200, h: 130, face: 'w', roof: 'tile', sign: 1 },
    { id: 'temple', kind: 'temple', name: 'Dawn Temple', x: 1480, y: 520, w: 180, h: 130, face: 's', roof: 'slate', terrace: 1 },
    { id: 'tower', kind: 'tower', name: 'Mage Tower', x: 1530, y: 1090, w: 120, h: 220, face: 's' },
    { id: 'barracks', kind: 'barracks', name: 'Guard Barracks', x: 1040, y: 270, w: 200, h: 120, face: 'e', roof: 'slate', chim: 40 },
    { id: 'lodge', kind: 'lodge', name: "Hunters' Lodge", x: 200, y: 250, w: 170, h: 110, face: 's', roof: 'shingle', chim: 130 },
    { id: 'c1', kind: 'cottage', name: 'Cottage', x: 230, y: 700, w: 110, h: 90, face: 'e', roof: 'thatch', chim: 20 },
    { id: 'c2', kind: 'cottage', name: 'Cottage', x: 520, y: 900, w: 110, h: 90, face: 'w', roof: 'tile' },
    { id: 'c3', kind: 'cottage', name: 'Cottage', x: 130, y: 560, w: 100, h: 90, face: 's', roof: 'thatch', chim: 70 },
    { id: 'c4', kind: 'cottage', name: 'Cottage', x: 250, y: 1000, w: 100, h: 90, face: 'e', roof: 'shingle', chim: 20 },
    { id: 'c5', kind: 'cottage', name: 'Cottage', x: 700, y: 1130, w: 110, h: 90, face: 's', roof: 'tile', chim: 80 },
    { id: 'c6', kind: 'cottage', name: 'Cottage', x: 1180, y: 1060, w: 100, h: 80, face: 's', roof: 'thatch' }
  ];
  var solids = wallSolids(TW, TH, [1250, 1350], [400, 500]).concat(B.map(function (b) { return { x: b.x + 6, y: b.y - 40, w: b.w - 12, h: 40 }; }));
  BRIDGES.reduce(function (x0, br) { solids.push({ x: x0, y: RIV.y0, w: br[0] - x0, h: RIV.y1 - RIV.y0, water: 1 }); return br[1]; }, 74); solids.push({ x: 1350, y: RIV.y0, w: TW - 74 - 1350, h: RIV.y1 - RIV.y0, water: 1 });
  solids.push({ cx: PLAZA.x, cy: PLAZA.y, r: 34 });
  /* terrace: a low wall on its west and south sides, open at the stairs */
  solids.push({ x: TERR.x - 6, y: TERR.y, w: 8, h: TERR.h }, { x: TERR.x - 6, y: TERR.y + TERR.h - 4, w: STAIRS.x - TERR.x + 6, h: 8 }, { x: STAIRS.x + STAIRS.w, y: TERR.y + TERR.h - 4, w: TERR.x + TERR.w - STAIRS.x - STAIRS.w, h: 8 });
  /* props that block you: well, stalls, cart, the dock */
  var PROPS = [['well', 360, 560, 14], ['well', 1590, 940, 0], ['stall', 1170, 720, 22, 'red'], ['stall', 1250, 735, 22, 'green'], ['stall', 1330, 720, 22, 'blue'], ['stall', 1410, 740, 22, 'gold'], ['cart', 1210, 800, 22], ['hay', 1380, 800, 14], ['crate', 1150, 790, 0], ['barrel', 1175, 795, 0],
    ['bench', 770, 560, 0], ['bench', 1030, 560, 0], ['bench', 790, 760, 0], ['bench', 1010, 760, 0], ['board', 840, 575, 0], ['statue', 1585, 600, 14], ['flowers', 1480, 590, 0], ['flowers', 1670, 590, 0], ['fountainL', 900, 650, 0], ['laundry', 280, 780, 0], ['laundry', 560, 1010, 0],
    ['hay', 200, 960, 10], ['barrel', 620, 790, 0], ['crate', 400, 690, 0], ['barrel', 405, 700, 0], ['coop', 130, 740, 0], ['sack', 1330, 735, 0], ['dock', 1230, 1090, 0], ['statue', 900, 800, 0], ['bench', 1560, 1250, 0],
    ['torch', 428, 1236, 0], ['torch', 472, 1236, 0], ['torch', 1278, 84, 0], ['torch', 1322, 84, 0], ['lamp', 760, 640, 0], ['lamp', 1040, 640, 0], ['lamp', 900, 520, 0], ['lamp', 900, 790, 0], ['lamp', 560, 1060, 0], ['lamp', 450, 900, 0], ['lamp', 1300, 480, 0], ['lamp', 1300, 250, 0], ['lamp', 1120, 650, 0], ['lamp', 1440, 650, 0], ['lamp', 1300, 1000, 0], ['lamp', 1460, 1120, 0], ['lamp', 390, 640, 0]];
  PROPS.forEach(function (p) { if (p[3] > 0) solids.push({ cx: p[1], cy: p[2], r: p[3] }); });
  /* fences: [x0, y0, x1, y1] segments (drawn as posts and rails; they only block where listed in fenceSolids) */
  var FENCES = [[80, 590, 215, 590], [80, 590, 80, 680], [215, 590, 215, 680], [140, 810, 290, 810], [140, 810, 140, 915], [290, 810, 290, 915], [550, 930, 680, 930], [550, 930, 550, 1020], [680, 930, 680, 1020], [100, 720, 170, 720], [100, 720, 100, 770]];
  FENCES.forEach(function (f) { var x0 = Math.min(f[0], f[2]), y0 = Math.min(f[1], f[3]); solids.push({ x: x0 - 3, y: y0 - 2, w: Math.abs(f[2] - f[0]) + 6, h: Math.abs(f[3] - f[1]) + 4 }); });
  function npc(id, name, spr, x, y, role, lines, extra) { var n = { id: id, name: name, spr: spr, x: x, y: y, role: role, lines: lines, dir: 2 }; for (var k in extra) n[k] = extra[k]; return n; }
  /* what is under a point: used to paint the ground, to place trees and in the tests */
  function segd(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  function inR(r, x, y, m) { m = m || 0; return x >= r.x - m && x <= r.x + r.w + m && y >= r.y - m && y <= r.y + r.h + m; }
  function townSurf(x, y) {
    if (x < 74 || x > TW - 74 || y < 74 || y > TH - 74) return 'out';
    if (y >= RIV.y0 - 6 && y <= RIV.y1 + 6) { var br = BRIDGES.some(function (b) { return x >= b[0] && x <= b[1]; }); if (y < RIV.y0 || y > RIV.y1) return br ? 'bridge' : 'bank'; return br ? 'bridge' : 'water'; }
    if (inR(STAIRS, x, y)) return 'stairs'; if (inR(TERR, x, y)) return 'terrace'; if (inR(COURT, x, y)) return 'court';
    if (Math.hypot(x - PLAZA.x, y - PLAZA.y) < PLAZA.r) return 'plaza'; if (inR(MARKET, x, y)) return 'market';
    var best = 999, kind = 'grass'; for (var i = 0; i < ROADS.length; i++) { var R = ROADS[i]; for (var j = 0; j < R.pts.length - 1; j++) { var d = segd(x, y, R.pts[j], R.pts[j + 1]) - R.w; if (d < best) { best = d; kind = R.k; } } } if (best < 0) return kind;
    for (var k = 0; k < PLOTS.length; k++) if (inR(PLOTS[k], x, y)) return 'plot';
    return 'grass';
  }
  ED.zones = {
    town: {
      id: 'town', name: 'Emberfall', biome: 'town', W: TW, H: TH, safe: true, music: 'camp', start: { x: 900, y: 790 }, buildings: B, solids: solids, river: RIV, bridges: BRIDGES, roads: ROADS, plaza: PLAZA, market: MARKET, terrace: TERR, stairs: STAIRS, court: COURT, plots: PLOTS, props: PROPS, fences: FENCES, surf: townSurf,
      paths: ROADS.map(function (r) { return r.pts; }), pond: { x: 1230, y: 1160, rx: 95, ry: 42 },
      lines: [{ x: 400, y: 1262, w: 100, h: 38, to: 'ashfield', sx: 90, sy: 675, label: 'South Gate: Ashfield Plains' }],
      fountain: { x: PLAZA.x, y: PLAZA.y },
      chimneys: B.filter(function (b) { return b.chim != null; }).map(function (b) { return { x: b.x + b.chim + 6, y: b.y, z: b.h - 4 }; }),
      npcs: [
        npc('elder', 'Elder Maren', 'elder', 900, 536, 'quest', ['Emberfall has stood for three hundred years. The ember still burns, but dimmer than it used to.', 'Be careful out there, traveler.']),
        npc('innkeeper', 'Tilda the Innkeeper', 'healer', 764, 722, 'inn', ['Welcome to the Ember Hearth. A bed, a hot meal and a safe night.'], { dir: 1 }),
        npc('orlo', 'Orlo', 'THF', 1370, 975, 'shop', ['Scrolls, scrolls, scrolls. Each one is a spell waiting for the right head.'], { shop: 'magic' }),
        npc('brenn', 'Guildmaster Brenn', 'WAR', 1466, 808, 'shop', ['A skill is not a gift. It is a trade. Pay for the manual, then earn the right to use it.'], { shop: 'guild', dir: 3 }),
        npc('garrow', 'Garrow the Smith', 'tank', 1345, 684, 'shop', ['Steel does not care who holds it. I do.'], { shop: 'forge' }),
        npc('wynn', 'Wynn', 'villager_f', 1185, 975, 'shop', ['Tonics! Ethers! Hot pies, if you ask nicely.'], { shop: 'goods' }),
        npc('aldis', 'Priestess Aldis', 'WHM', 1570, 552, 'quest', ['The dawn light heals those who ask for it.']),
        npc('pim', 'Pim the Apprentice', 'BLM', 1590, 1130, 'quest', ['The tower is very tall. I am very tired of the stairs.']),
        npc('hale', 'Captain Hale', 'tank', 1262, 262, 'quest', ['The gate stays shut at night. The walls hold. They always have.'], { dir: 1 }),
        npc('kestrel', 'Kestrel the Hunter', 'ranger', 285, 282, 'quest', ['A good bow and a quiet breath. That is all a hunter needs.']),
        npc('lio', 'Lio', 'villager_f', 780, 700, 'flavor', ['I am not lost! I am exploring.', 'Did you see the fountain? A coin from the old days lies at the bottom.'], { route: [[780, 700], [780, 600], [1020, 600], [1020, 700]] }),
        npc('bram', 'Old Bram', 'elder', 1100, 740, 'flavor', ['Used to be a guard. Now I guard the benches.', 'Ashfield Plains is easy. Whisperwood is not. Mind the webs.'], { route: [[1100, 740], [1100, 800], [1010, 800], [1010, 740]] }),
        npc('tobin', 'Guard Tobin', 'tank', 505, 1205, 'flavor', ['South gate leads to Ashfield Plains. Hares and gnashers, mostly. Do not wander too far.'], { dir: 2 }),
        npc('edda', 'Guard Edda', 'tank', 1262, 112, 'flavor', ['The north gate opens once the ward in Ashfield is lit. Ask the Elder.'], { dir: 2 }),
        npc('mara', 'Mara the Gardener', 'villager_f', 200, 640, 'flavor', ['Sunpetals grow wild in the plains, but a garden is a promise you keep every day.', 'The hens are not laying. I suspect a conspiracy.'], { route: [[200, 640], [200, 700], [120, 700], [120, 650]] }),
        npc('fenn', 'Fenn the Ferryman', 'elder', 1190, 1115, 'flavor', ['I keep the dock. Nothing comes by water, but the dock must be kept.', 'The river runs cold from the north. Cross by the bridges, friend.'])
      ]
    }
  };
  /* Ashfield Plains: the first field zone (the old one, now with a gate to town) */
  var ASH_PATH = ks([[60, 450], [260, 440], [420, 400], [560, 360], [700, 400], [780, 470], [900, 520], [1000, 470], [1100, 450], [1230, 450], [1330, 450]]);
  ED.zones.ashfield = {
    id: 'ashfield', name: 'Ashfield Plains', biome: 'plains', W: 1500 * K, H: 900 * K, lvRange: [1, 6], music: 'field', start: { x: 90, y: Math.round(675) },
    paths: [ASH_PATH, ks([[420, 400], [430, 270], [440, 190]]), ks([[700, 400], [690, 560], [650, 700]]), ks([[900, 520], [940, 300], [920, 240]])],
    pond: ED.pond,
    mobs: [{ kind: 'hare', spots: ED.spots.hare }, { kind: 'gnasher', spots: ED.spots.gnasher }, { kind: 'jackal', spots: scatter(8, 41, 500, 300, 2100, 1250, [[90, 675, 400], [1500, 1185, 230]], 120) }, { kind: 'thornjaw', nm: 1, spots: [[2000, 330]] }],
    landmarks: [{ k: 'shrine', x: 1900, y: 760, label: 'Old Shrine' }, { k: 'standing', x: 1700, y: 520, label: 'Standing Stone' }],
    gather: [{ id: 'ash_petal1', x: Math.round(300 * K), y: Math.round(260 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }, { id: 'ash_petal2', x: Math.round(560 * K), y: Math.round(780 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }, { id: 'ash_petal3', x: Math.round(820 * K), y: Math.round(180 * K), item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }],
    lines: [{ x: 0, y: 600, w: 40, h: 150, to: 'town', sx: 450, sy: 1170, label: 'West Road: Emberfall' }], solids: []
  };
  /* the north gate of the town opens once the Light the Ward quest is done */
  ED.zones.town.lines.push({ x: 1250, y: 0, w: 100, h: 38, to: 'whisper', sx: 1000, sy: 1215, req: 'M2', block: 'The north gate is sealed until the Ashfield ward is lit. Ask Elder Maren for the quest Light the Ward (press J for your quests).', label: 'North Gate: Whisperwood Forest' });
  ED.zones.whisper = {
    id: 'whisper', name: 'Whisperwood Forest', biome: 'forest', W: 2000, H: 1300, lvRange: [5, 10], music: 'field', start: { x: 1000, y: 1215 },
    paths: [[[1000, 1295], [990, 1140], [900, 980], [980, 820], [1150, 700], [1320, 640], [1520, 620], [1720, 610], [1995, 620]], [[900, 980], [640, 940], [420, 820]], [[1150, 700], [1180, 480], [1100, 280]]],
    pond: { x: 520, y: 360, rx: 120, ry: 60 },
    mobs: [{ kind: 'moss_imp', spots: scatter(8, 7, 200, 250, 1900, 1150, [[1000, 1215, 260], [520, 360, 200]], 130) }, { kind: 'gloomcap', spots: scatter(7, 11, 200, 250, 1900, 1150, [[1000, 1215, 300], [520, 360, 200]], 130) }, { kind: 'hollow_stag', spots: scatter(6, 19, 400, 250, 1900, 1100, [[1000, 1215, 420], [520, 360, 200]], 150) }, { kind: 'webspinner', spots: scatter(7, 23, 500, 200, 1900, 1000, [[1000, 1215, 520], [520, 360, 200]], 140) }, { kind: 'weaveclaw', nm: 1, spots: [[1500, 330]] }],
    gather: [{ id: 'wood_moss1', x: 720, y: 760, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss2', x: 1400, y: 880, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss3', x: 380, y: 520, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_petal1', x: 1650, y: 400, item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }],
    landmarks: [{ k: 'standing', x: 1250, y: 420, label: 'Moonlit Stone' }],
    lines: [{ x: 880, y: 1262, w: 240, h: 38, to: 'town', sx: 1300, sy: 112, label: 'South Road: Emberfall' }, { x: 1962, y: 540, w: 38, h: 160, to: 'scorch', sx: 90, sy: 620, req: 'M6', block: 'A wall of webs and ash blocks the pass. Finish chapter 2 of Elder Maren\'s story (Whisperwood) first.', label: 'East Pass: Scorched Pass' }], solids: []
  };
  ED.zones.scorch = {
    id: 'scorch', name: 'Scorched Pass', biome: 'scorch', W: 2000, H: 1200, lvRange: [10, 17], music: 'field', start: { x: 90, y: 620 },
    paths: [[[0, 620], [300, 600], [600, 650], [900, 600], [1200, 560], [1500, 600], [1800, 600]], [[1500, 600], [1480, 400], [1500, 300]]],
    mobs: [{ kind: 'ash_wraith', spots: scatter(8, 3, 300, 150, 1800, 1100, [[90, 620, 320]], 130) }, { kind: 'magma_crawler', spots: scatter(7, 5, 400, 150, 1800, 1100, [[90, 620, 400]], 140) }, { kind: 'slag_golem', spots: scatter(5, 9, 700, 150, 1700, 1100, [[90, 620, 600]], 200) }, { kind: 'slagmaw', nm: 1, spots: [[1000, 1000]] }, { kind: 'boss', spots: [[1820, 600]] }],
    gather: [{ id: 'scorch_shard1', x: 700, y: 300, item: 'ember_shard', n: [1, 2], respawn: 100, label: 'Glowing ember vein' }, { id: 'scorch_shard2', x: 1300, y: 900, item: 'ember_shard', n: [1, 2], respawn: 100, label: 'Glowing ember vein' }],
    landmarks: [{ k: 'cave', x: 1500, y: 280, label: 'Dark Cave' }],
    lines: [{ x: 0, y: 540, w: 38, h: 160, to: 'whisper', sx: 1900, sy: 620, label: 'West Pass: Whisperwood' }], solids: []
  };
  ED.startZone = 'town';
  if (typeof module !== 'undefined') module.exports = ED;
})();