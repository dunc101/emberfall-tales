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
  var B = [
    { id: 'hall', kind: 'hall', name: "Elder's Hall", x: 590, y: 250, w: 220, h: 150 },
    { id: 'inn', kind: 'inn', name: 'The Ember Hearth Inn', x: 140, y: 400, w: 190, h: 120 },
    { id: 'magic', kind: 'magic', name: 'Arcane Wares', x: 400, y: 340, w: 160, h: 120 },
    { id: 'guild', kind: 'guild', name: 'Adventurers Guild', x: 840, y: 340, w: 200, h: 130 },
    { id: 'forge', kind: 'forge', name: 'The Cinder Forge', x: 1100, y: 420, w: 170, h: 120 },
    { id: 'goods', kind: 'goods', name: 'General Goods', x: 140, y: 700, w: 150, h: 110 },
    { id: 'temple', kind: 'temple', name: 'Dawn Temple', x: 400, y: 760, w: 180, h: 140 },
    { id: 'tower', kind: 'tower', name: 'Mage Tower', x: 780, y: 780, w: 120, h: 220 },
    { id: 'barracks', kind: 'barracks', name: 'Guard Barracks', x: 1080, y: 700, w: 200, h: 130 },
    { id: 'lodge', kind: 'lodge', name: "Hunters' Lodge", x: 1000, y: 880, w: 170, h: 110 }
  ];
  var solids = wallSolids(1400, 1000, 650, 750).concat(B.map(function (b) { return { x: b.x + 6, y: b.y - 46, w: b.w - 12, h: 46 }; }));
  solids.push({ cx: 700, cy: 560, r: 34 });
  function npc(id, name, spr, x, y, role, lines, extra) { var n = { id: id, name: name, spr: spr, x: x, y: y, role: role, lines: lines, dir: 2 }; for (var k in extra) n[k] = extra[k]; return n; }
  ED.zones = {
    town: {
      id: 'town', name: 'Emberfall', biome: 'town', W: 1400, H: 1000, safe: true, music: 'camp', start: { x: 700, y: 660 }, buildings: B, solids: solids,
      lines: [{ x: 640, y: 962, w: 120, h: 38, to: 'ashfield', sx: 90, sy: Math.round(675), label: 'South Gate: Ashfield Plains' }],
      fountain: { x: 700, y: 560 },
      npcs: [
        npc('elder', 'Elder Maren', 'elder', 700, 276, 'quest', ['Emberfall has stood for three hundred years. The ember still burns, but dimmer than it used to.', 'Be careful out there, traveler.']),
        npc('innkeeper', 'Tilda the Innkeeper', 'healer', 235, 424, 'inn', ['Welcome to the Ember Hearth. A bed, a hot meal and a safe night.']),
        npc('orlo', 'Orlo', 'THF', 480, 364, 'shop', ['Scrolls, scrolls, scrolls. Each one is a spell waiting for the right head.'], { shop: 'magic' }),
        npc('brenn', 'Guildmaster Brenn', 'WAR', 940, 364, 'shop', ['A skill is not a gift. It is a trade. Pay for the manual, then earn the right to use it.'], { shop: 'guild' }),
        npc('garrow', 'Garrow the Smith', 'tank', 1185, 444, 'shop', ['Steel does not care who holds it. I do.'], { shop: 'forge' }),
        npc('wynn', 'Wynn', 'villager_f', 215, 724, 'shop', ['Tonics! Ethers! Hot pies, if you ask nicely.'], { shop: 'goods' }),
        npc('aldis', 'Priestess Aldis', 'WHM', 490, 784, 'quest', ['The dawn light heals those who ask for it.']),
        npc('pim', 'Pim the Apprentice', 'BLM', 840, 804, 'quest', ['The tower is very tall. I am very tired of the stairs.']),
        npc('hale', 'Captain Hale', 'tank', 1180, 724, 'quest', ['The gate stays shut at night. The walls hold. They always have.']),
        npc('kestrel', 'Kestrel the Hunter', 'ranger', 1085, 904, 'quest', ['A good bow and a quiet breath. That is all a hunter needs.']),
        npc('lio', 'Lio', 'villager_f', 560, 600, 'flavor', ['I am not lost! I am exploring.', 'Did you see the fountain? A coin from the old days lies at the bottom.'], { route: [[560, 600], [560, 480], [840, 480], [840, 600]] }),
        npc('bram', 'Old Bram', 'elder', 900, 620, 'flavor', ['Used to be a guard. Now I guard the benches.', 'Ashfield Plains is easy. Whisperwood is not. Mind the webs.'], { route: [[900, 620], [900, 700], [700, 700], [700, 640]] }),
        npc('tobin', 'Guard Tobin', 'tank', 640, 892, 'flavor', ['South gate leads to Ashfield Plains. Hares and gnashers, mostly. Do not wander too far.']),
        npc('edda', 'Guard Edda', 'tank', 760, 112, 'flavor', ['The north gate opens once the ward in Ashfield is lit. Ask the Elder.'])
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
    lines: [{ x: 0, y: 600, w: 40, h: 150, to: 'town', sx: 700, sy: 905, label: 'West Road: Emberfall' }], solids: []
  };
  /* the north gate of the town opens once the Light the Ward quest is done */
  ED.zones.town.lines.push({ x: 640, y: 0, w: 120, h: 38, to: 'whisper', sx: 1000, sy: 1215, req: 'M2', block: 'The north gate is sealed until the Ashfield ward is lit. Ask Elder Maren for the quest Light the Ward (press J for your quests).', label: 'North Gate: Whisperwood Forest' });
  ED.zones.whisper = {
    id: 'whisper', name: 'Whisperwood Forest', biome: 'forest', W: 2000, H: 1300, lvRange: [5, 10], music: 'field', start: { x: 1000, y: 1215 },
    paths: [[[1000, 1295], [990, 1140], [900, 980], [980, 820], [1150, 700], [1320, 640], [1520, 620], [1720, 610], [1995, 620]], [[900, 980], [640, 940], [420, 820]], [[1150, 700], [1180, 480], [1100, 280]]],
    pond: { x: 520, y: 360, rx: 120, ry: 60 },
    mobs: [{ kind: 'moss_imp', spots: scatter(8, 7, 200, 250, 1900, 1150, [[1000, 1215, 260], [520, 360, 200]], 130) }, { kind: 'gloomcap', spots: scatter(7, 11, 200, 250, 1900, 1150, [[1000, 1215, 300], [520, 360, 200]], 130) }, { kind: 'hollow_stag', spots: scatter(6, 19, 400, 250, 1900, 1100, [[1000, 1215, 420], [520, 360, 200]], 150) }, { kind: 'webspinner', spots: scatter(7, 23, 500, 200, 1900, 1000, [[1000, 1215, 520], [520, 360, 200]], 140) }, { kind: 'weaveclaw', nm: 1, spots: [[1500, 330]] }],
    gather: [{ id: 'wood_moss1', x: 720, y: 760, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss2', x: 1400, y: 880, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_moss3', x: 380, y: 520, item: 'whisper_moss', n: [1, 2], respawn: 90, label: 'Whisper moss' }, { id: 'wood_petal1', x: 1650, y: 400, item: 'sun_petal', n: [1, 2], respawn: 90, label: 'Sunpetal patch' }],
    landmarks: [{ k: 'standing', x: 1250, y: 420, label: 'Moonlit Stone' }],
    lines: [{ x: 880, y: 1262, w: 240, h: 38, to: 'town', sx: 700, sy: 110, label: 'South Road: Emberfall' }, { x: 1962, y: 540, w: 38, h: 160, to: 'scorch', sx: 90, sy: 620, req: 'M3', block: 'A wall of webs and ash blocks the pass. Finish the trouble in Whisperwood first.', label: 'East Pass: Scorched Pass' }], solids: []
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
