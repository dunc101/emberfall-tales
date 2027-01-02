/* Emberfall Tales v5 - the world: zone definitions (sizes in 32 px tiles before the ED.ZS knob). See zones.js for the format. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, D = ED.defZone;

  /* ---- Act I ---- */
  D({
    id: 'ashfield', name: 'Ashfield Plains', biome: 'plains', size: [160, 96], lv: [1, 6], music: 'field', weather: ['clear', 'cloud', 'rain'],
    exits: [{ to: 'town', side: 'w', at: 48, w: 7, label: 'West Road: Emberfall', sx: 450, sy: 1170 }, { to: 'mirewatch', side: 'e', at: 25, w: 6, label: 'Reed Road: Mirewatch Fen', tag: 'short', req: 'M22', block: 'The reed road is flooded. Lanternrest must be freed first (story, chapter 5).' }],
    hub: { name: "Tobin's Camp", at: [17, 52], r: 8, tier: 1, b: ['inn', 'goods', 'cottage', 'cottage'], npcs: [{ id: 'ash_stable', name: 'Tinker the Stablehand', spr: 'villager_f', lines: ['A stridebird is a good bird. Bring Embers and a steady hand.'] }] },
    shrine: [17, 50], shrineName: 'Ashfield Ember Shrine',
    lm: [{ id: 'shrine', k: 'shrine', at: [146, 76], label: 'Old Shrine' }, { id: 'standing', k: 'standing', at: [112, 38], label: 'Standing Stone' }, { id: 'windmill', k: 'ruin', at: [70, 20], label: 'Burnt Windmill' }],
    mobs: [{ kind: 'hare', w: 1.2 }, { kind: 'gnasher', w: 0.8, r: [40, 10, 150, 90] }, { kind: 'jackal', w: 0.9, r: [30, 10, 150, 90] }], nm: [{ kind: 'thornjaw', at: [140, 22] }],
    gather: [{ item: 'sun_petal', label: 'Sunpetal patch', n: 10, respawn: 90 }]
  });
  D({
    id: 'whisper', name: 'Whisperwood Forest', biome: 'forest', size: [190, 120], lv: [5, 11], music: 'field', weather: ['clear', 'mist', 'rain'],
    exits: [{ to: 'town', side: 's', at: 95, w: 8, label: 'South Road: Emberfall', sx: 1300, sy: 112 }, { to: 'scorch', side: 'e', at: 60, w: 7, label: 'East Pass: Scorched Pass', req: 'M6', block: 'A wall of webs and ash blocks the pass. Finish chapter 2 of Elder Maren\'s story (Whisperwood) first.' }, { to: 'brindle', side: 'n', at: 95, w: 8, label: 'North Road: Brindle Downs' }, { to: 'moonwell', side: 'p', at: [20, 20], w: 3, label: 'A ring of moonlight', night: 1, block: 'Only at night does the ring of mushrooms glow.' }],
    lakes: [[40, 30, 9, 5]],
    hub: { name: "Hunters' Lodge", at: [95, 102], r: 9, tier: 1, b: ['lodge', 'goods', 'cottage'], npcs: [] }, shrine: [95, 100], shrineName: 'Whisperwood Ember Shrine',
    lm: [{ id: 'trail', k: 'standing', at: [95, 64], label: "Hunters' Trail" }, { id: 'moonstone', k: 'standing', at: [130, 30], label: 'Moonlit Stone' }, { id: 'hollowoak', k: 'ruin', at: [60, 74], label: 'Hollow Oak' }],
    mobs: [{ kind: 'moss_imp' }, { kind: 'gloomcap' }, { kind: 'hollow_stag', r: [30, 20, 180, 100] }, { kind: 'webspinner', r: [50, 10, 180, 90] }], nm: [{ kind: 'weaveclaw', at: [150, 26] }],
    gather: [{ item: 'whisper_moss', label: 'Whisper moss', n: 9, respawn: 90 }, { item: 'sun_petal', label: 'Sunpetal patch', n: 4, respawn: 90 }]
  });
  D({
    id: 'scorch', name: 'Scorched Pass', biome: 'scorch', size: [200, 110], lv: [10, 18], music: 'field', weather: ['clear', 'ashfall', 'haze'],
    exits: [{ to: 'whisper', side: 'w', at: 58, w: 7, label: 'West Pass: Whisperwood' }, { to: 'mirewatch', side: 'e', at: 70, w: 7, label: 'East Road: Mirewatch Fen', req: 'M11', block: 'The road east is shut until the Cinderlord falls.' }, { to: 'ashen', side: 's', at: 130, w: 8, label: 'South Road: Ashen Wastes' }, { to: 'stonehollow_3', side: 'p', at: [140, 30], w: 4, label: 'The Dark Cave', tag: '' }],
    hub: { name: 'Kettle Camp', at: [22, 60], r: 8, tier: 2, b: ['inn', 'forge', 'goods'], npcs: [] }, shrine: [22, 58], shrineName: 'Kettle Camp Ember Shrine',
    lm: [{ id: 'darkcave', k: 'cave', at: [140, 24], label: 'Dark Cave' }, { id: 'banners', k: 'banner', at: [185, 62], label: 'Four Banners' }],
    mobs: [{ kind: 'ash_wraith' }, { kind: 'magma_crawler' }, { kind: 'slag_golem', r: [60, 15, 190, 100] }], nm: [{ kind: 'slagmaw', at: [95, 90] }, { kind: 'boss', at: [182, 60] }],
    gather: [{ item: 'ember_shard', label: 'Glowing ember vein', n: 6, respawn: 100 }]
  });

  /* ---- Act II: the road of embers (levels 18 to 50) ---- */
  var W6 = ['clear', 'cloud', 'rain'];
  D({ id: 'mirewatch', name: 'Mirewatch Fen', biome: 'swamp', size: [180, 140], lv: [22, 28], music: 'field', weather: ['fog', 'drizzle', 'clear'],
    exits: [{ to: 'scorch', side: 'w', at: 70, w: 7, label: 'West Road: Scorched Pass', req: 'M11', block: 'The old road east is shut until the Cinderlord falls.' }, { to: 'ashfield', side: 'w', at: 25, w: 6, label: 'Reed Road: Ashfield Plains', tag: 'short', req: 'M22', block: 'The reed road is flooded. Lanternrest must be freed first.' }, { to: 'saltglass', side: 'e', at: 100, w: 7, label: 'Causeway: Saltglass Coast' }, { to: 'duskroot', side: 's', at: 40, w: 6, label: 'Trail: Duskroot Jungle', tag: 'trail' }],
    lakes: [[120, 40, 14, 7], [60, 100, 11, 6]], hub: { name: 'Lanternrest', at: [60, 66], r: 10, tier: 3, b: ['inn', 'goods', 'magic', 'cottage', 'cottage', 'cottage'], npcs: [] }, shrine: [60, 64], shrineName: 'Lanternrest Ember Shrine',
    lm: [{ id: 'bell', k: 'cairn', at: [120, 70], label: 'The Sunken Bell' }, { id: 'chapel', k: 'ruin', at: [140, 100], label: 'Drowned Chapel' }, { id: 'lamps', k: 'ruin', at: [40, 40], label: 'Old Fen Lamps' }],
    mobs: [{ kind: 'bogfly' }, { kind: 'mudhopper' }, { kind: 'reed_lurker' }, { kind: 'fen_wisp', w: 0.8 }], nm: [{ kind: 'mother_bogbell', at: [150, 30] }, { kind: 'calder', at: [140, 104] }], gather: [{ item: 'fen_reed', label: 'Fen reed', n: 8, respawn: 100 }, { item: 'iron_ore', label: 'Bog iron', n: 4, respawn: 150 }] });
  D({ id: 'saltglass', name: 'Saltglass Coast', biome: 'coast', size: [220, 100], lv: [28, 34], music: 'field', weather: ['clear', 'wind', 'storm'], sea: ['s', 9],
    exits: [{ to: 'mirewatch', side: 'w', at: 40, w: 7, label: 'Causeway: Mirewatch Fen' }, { to: 'brindle', side: 'n', at: 40, w: 7, label: 'Coast Road: Brindle Downs', tag: 'road' }, { to: 'hoarspire', side: 'n', at: 185, w: 7, label: 'Cliff Pass: Hoarspire Peaks', tag: 'pass' }, { to: 'drowned', side: 'p', at: [190, 76], w: 4, label: 'Ferry: Drowned Reach', req: 'M28', block: 'The ferry is not running. Captain Brinefang holds the boats.' }],
    hub: { name: 'Gullhaven', at: [70, 52], r: 11, tier: 3, b: ['inn', 'goods', 'forge', 'magic', 'guild', 'cottage', 'cottage'], npcs: [] }, shrine: [70, 50], shrineName: 'Gullhaven Ember Shrine',
    lm: [{ id: 'lighthouse', k: 'ruin', at: [120, 44], label: 'The Lighthouse' }, { id: 'glassdunes', k: 'cairn', at: [160, 50], label: 'Glass Dunes' }, { id: 'wreck', k: 'wreck', at: [100, 70], label: 'The Hollow Ship' }, { id: 'harbor', k: 'ruin', at: [60, 62], label: 'Harbor Warehouse' }],
    mobs: [{ kind: 'shell_scuttler' }, { kind: 'gull_harrier', w: 0.8 }, { kind: 'brine_imp', w: 0.8 }, { kind: 'tide_serpent', w: 0.7 }], nm: [{ kind: 'captain_brinefang', at: [150, 36] }, { kind: 'yssa', at: [105, 68] }], gather: [{ item: 'sea_kelp', label: 'Sea kelp', n: 6, respawn: 100 }, { item: 'fish_silver', label: 'Fishing spot', n: 3, respawn: 90 }] });
  D({ id: 'brindle', name: 'Brindle Downs', biome: 'farm', size: [200, 160], lv: [18, 24], music: 'field', weather: W6,
    exits: [{ to: 'whisper', side: 's', at: 95, w: 8, label: 'South Road: Whisperwood' }, { to: 'saltglass', side: 's', at: 150, w: 8, label: 'Coast Road: Saltglass', tag: 'road' }, { to: 'stonehollow_1', side: 'p', at: [190, 60], w: 4, label: 'Stonehollow Mines' }],
    hub: { name: "Harrow's Rest", at: [100, 90], r: 12, tier: 3, b: ['inn', 'goods', 'magic', 'forge', 'guild', 'temple', 'cottage', 'cottage'], npcs: [] }, shrine: [100, 88], shrineName: "Harrow's Rest Ember Shrine",
    lm: [{ id: 'belltower', k: 'ruin', at: [110, 40], label: 'Bell Tower' }, { id: 'mills', k: 'ruin', at: [60, 70], label: 'Mill Row' }, { id: 'scarecrows', k: 'banner', at: [150, 110], label: 'Scarecrow Maze' }],
    mobs: [{ kind: 'harvest_sprite' }, { kind: 'downs_boar' }, { kind: 'road_reaver' }, { kind: 'scarecrow_hulk', w: 0.7 }], nm: [{ kind: 'scarecrow_king', at: [150, 112] }], gather: [{ item: 'cotton', label: 'Cotton bolls', n: 6, respawn: 100 }, { item: 'iron_ore', label: 'Surface iron', n: 4, respawn: 150 }] });
  D({ id: 'ashen', name: 'Ashen Wastes', biome: 'desert', size: [260, 160], lv: [22, 29], music: 'field', weather: ['clear', 'heat', 'sandstorm'],
    exits: [{ to: 'scorch', side: 'n', at: 130, w: 8, label: 'North Road: Scorched Pass' }, { to: 'duskroot', side: 's', at: 130, w: 8, label: 'South Road: Duskroot Jungle' }, { to: 'mirrorsalt', side: 'e', at: 80, w: 8, label: 'Salt Road: Mirrorsalt Flats' }],
    hub: { name: 'Kilnreach', at: [120, 84], r: 10, tier: 3, b: ['inn', 'goods', 'magic', 'cottage', 'cottage'], npcs: [] }, shrine: [120, 82], shrineName: 'Kilnreach Ember Shrine',
    lm: [{ id: 'glassforest', k: 'pillar', at: [60, 60], label: 'Glass Forest' }, { id: 'obelisk', k: 'standing', at: [200, 50], label: 'Ember Obelisk' }, { id: 'bonebridge', k: 'bones', at: [190, 120], label: 'Bone Bridge' }],
    mobs: [{ kind: 'dune_stalker' }, { kind: 'glass_scorpion' }, { kind: 'heat_wisp', w: 0.8 }, { kind: 'sand_burrower', w: 0.8 }], nm: [{ kind: 'old_hollowhorn', at: [210, 120] }], gather: [{ item: 'bloom_ore', label: 'Bloomsteel vein', n: 6, respawn: 150 }, { item: 'dusk_orchid', label: 'Dusk orchid', n: 4, respawn: 120, night: 1 }] });
  D({ id: 'duskroot', name: 'Duskroot Jungle', biome: 'jungle', size: [240, 180], lv: [28, 34], music: 'field', weather: ['clear', 'mist', 'rain'],
    exits: [{ to: 'ashen', side: 'n', at: 120, w: 8, label: 'North Road: Ashen Wastes' }, { to: 'skyreach', side: 'e', at: 90, w: 8, label: 'Rope Bridge: Skyreach Crags' }, { to: 'mirewatch', side: 'n', at: 40, w: 6, label: 'Trail: Mirewatch Fen', tag: 'trail' }],
    hub: { name: 'Vinetop', at: [120, 95], r: 11, tier: 4, b: ['inn', 'goods', 'magic', 'cottage', 'cottage'], npcs: [] }, shrine: [120, 93], shrineName: 'Vinetop Ember Shrine',
    lm: [{ id: 'nightgrove', k: 'standing', at: [170, 130], label: 'Night-bloom Grove' }, { id: 'ropes', k: 'ruin', at: [80, 60], label: 'Rope Bridges' }],
    mobs: [{ kind: 'vine_strangler' }, { kind: 'night_bloomer', w: 0.8 }, { kind: 'canopy_panther' }, { kind: 'sporecap', w: 0.8 }], nm: [{ kind: 'queen_nightbloom', at: [175, 135] }], gather: [{ item: 'dusk_orchid', label: 'Dusk orchid', n: 6, respawn: 120 }, { item: 'moonpetal', label: 'Moonpetal', n: 4, respawn: 150, night: 1 }] });
  D({ id: 'skyreach', name: 'Skyreach Crags', biome: 'snow', size: [200, 200], lv: [34, 40], music: 'field', weather: ['clear', 'wind', 'cloud'],
    exits: [{ to: 'duskroot', side: 'w', at: 100, w: 8, label: 'Rope Bridge: Duskroot Jungle' }, { to: 'hoarspire', side: 'n', at: 100, w: 8, label: 'High Pass: Hoarspire Peaks', tag: 'skyreach' }],
    hub: { name: 'Gale Perch', at: [100, 120], r: 6, tier: 4, b: ['goods', 'cottage'], npcs: [] }, shrine: [100, 118], shrineName: 'Gale Perch Ember Shrine',
    lm: [{ id: 'windgap', k: 'cairn', at: [60, 80], label: 'Wind Gap' }, { id: 'eyrie', k: 'ruin', at: [150, 60], label: 'The Eyrie' }],
    mobs: [{ kind: 'ledge_goat' }, { kind: 'gale_spirit', w: 0.8 }, { kind: 'stonewing_raptor', w: 0.8 }, { kind: 'crag_roc', w: 0.6 }], nm: [{ kind: 'stormtalon', at: [150, 60] }], gather: [{ item: 'frost_lichen', label: 'Frost lichen', n: 6, respawn: 120 }, { item: 'frost_ore', label: 'Frostsilver vein', n: 4, respawn: 160 }] });
  D({ id: 'hoarspire', name: 'Hoarspire Peaks', biome: 'snow', size: [240, 160], lv: [34, 42], music: 'field', weather: ['flurry', 'blizzard', 'clear'],
    exits: [{ to: 'saltglass', side: 's', at: 60, w: 8, label: 'Cliff Pass: Saltglass Coast', tag: 'pass' }, { to: 'skyreach', side: 's', at: 160, w: 8, label: 'High Pass: Skyreach Crags', tag: 'skyreach' }, { to: 'hollow', side: 'e', at: 80, w: 8, label: 'East Road: Hollow Approach' }, { to: 'vaults_1', side: 'p', at: [30, 140], w: 4, label: 'Glacier Stair: Sunken Vaults' }],
    lakes: [[150, 60, 14, 8]], hub: { name: 'Deepforge Karn', at: [120, 84], r: 12, tier: 4, b: ['forge', 'forge', 'inn', 'goods', 'magic', 'guild', 'cottage'], npcs: [] }, shrine: [120, 82], shrineName: 'Deepforge Karn Ember Shrine',
    lm: [{ id: 'ribs', k: 'bones', at: [190, 40], label: "The Giant's Ribs" }, { id: 'beacon', k: 'ruin', at: [60, 50], label: 'Beacon Tower' }, { id: 'forges', k: 'ruin', at: [140, 100], label: 'The Three Great Forges' }],
    mobs: [{ kind: 'rime_wolf' }, { kind: 'ice_gnawer' }, { kind: 'frost_brute', w: 0.8 }, { kind: 'hoarwisp', w: 0.7 }], nm: [{ kind: 'hoarfang_pale', at: [195, 50] }, { kind: 'harrow_rime', at: [200, 130] }], gather: [{ item: 'frost_ore', label: 'Frostsilver vein', n: 6, respawn: 160 }, { item: 'frost_lichen', label: 'Frost lichen', n: 5, respawn: 120 }] });
  D({ id: 'mirrorsalt', name: 'Mirrorsalt Flats', biome: 'salt', size: [300, 150], lv: [38, 44], music: 'field', weather: ['clear', 'heat', 'sandstorm'],
    exits: [{ to: 'ashen', side: 'w', at: 75, w: 8, label: 'Salt Road: Ashen Wastes' }, { to: 'hollow', side: 'e', at: 75, w: 8, label: 'Salt Road: Hollow Approach', tag: 'salt' }],
    hub: { name: 'Saltwell Waystation', at: [150, 78], r: 6, tier: 5, b: ['goods', 'cottage'], npcs: [] }, shrine: [150, 76], shrineName: 'Saltwell Ember Shrine',
    lm: [{ id: 'mirror', k: 'cairn', at: [220, 50], label: 'The Mirror Lake' }, { id: 'whalebones', k: 'bones', at: [80, 100], label: 'Whale Bones' }],
    mobs: [{ kind: 'salt_crawler' }, { kind: 'mirage_double', w: 0.7 }, { kind: 'brine_wraith', w: 0.8 }, { kind: 'glare_beetle' }], nm: [{ kind: 'mirage_lord', at: [230, 60] }], gather: [{ item: 'salt_sage', label: 'Salt sage', n: 6, respawn: 120 }, { item: 'glass_ore', label: 'Saltglass seam', n: 4, respawn: 170 }] });
  D({ id: 'drowned', name: 'Drowned Reach', biome: 'swamp', size: [220, 140], lv: [38, 45], music: 'field', weather: ['clear', 'wind', 'storm'],
    exits: [{ to: 'saltglass', side: 'p', at: [20, 110], w: 4, label: 'Ferry: Gullhaven' }],
    lakes: [[120, 70, 20, 10]], hub: { name: 'Pearl Anchorage', at: [40, 110], r: 6, tier: 5, b: ['goods', 'cottage'], npcs: [] }, shrine: [40, 106], shrineName: 'Pearl Anchorage Ember Shrine',
    lm: [{ id: 'causeway', k: 'ruin', at: [100, 60], label: 'Tide Causeway' }, { id: 'undbell', k: 'cairn', at: [170, 90], label: 'Bell Under the Water' }],
    mobs: [{ kind: 'drowned_sailor' }, { kind: 'kelp_horror', w: 0.8 }, { kind: 'pearl_crab' }, { kind: 'tide_wraith', w: 0.7 }], nm: [{ kind: 'tidecaller_morwen', at: [175, 95] }], gather: [{ item: 'tidecloth', label: 'Tidecloth weed', n: 5, respawn: 120 }, { item: 'fish_reef', label: 'Fishing spot', n: 3, respawn: 90 }] });
  D({ id: 'hollow', name: 'Hollow Approach', biome: 'crown', size: [200, 200], lv: [42, 47], music: 'boss', weather: ['clear', 'ashfall', 'haze'],
    exits: [{ to: 'hoarspire', side: 'w', at: 100, w: 8, label: 'West Road: Hoarspire Peaks' }, { to: 'mirrorsalt', side: 'w', at: 150, w: 8, label: 'Salt Road: Mirrorsalt Flats', tag: 'salt' }, { to: 'citadel_1', side: 'p', at: [185, 100], w: 4, label: 'Gate of the Citadel', req: 'M34', block: 'The citadel gate is shut. The Approach must be held first (story, chapter 8).' }],
    hub: { name: 'Last Hearth', at: [40, 100], r: 9, tier: 6, b: ['inn', 'forge', 'goods', 'barracks'], npcs: [] }, shrine: [40, 98], shrineName: 'Last Hearth Ember Shrine',
    lm: [{ id: 'lavabridge', k: 'banner', at: [100, 100], label: 'Lava Bridges' }, { id: 'crownrim', k: 'ruin', at: [150, 60], label: 'The Crown Rim' }],
    mobs: [{ kind: 'magma_hound' }, { kind: 'crown_guard' }, { kind: 'ember_drake', w: 0.7 }, { kind: 'lava_slime' }], nm: [{ kind: 'magmor', at: [150, 70] }], gather: [{ item: 'ember_ore', label: 'Emberheart vein', n: 6, respawn: 170 }, { item: 'ember_blossom', label: 'Ember blossom', n: 4, respawn: 130 }] });
  D({ id: 'moonwell', name: 'Moonwell Hollow', biome: 'moon', size: [40, 40], lv: [25, 50], music: 'camp', weather: ['clear'], start: [20, 30], exits: [{ to: 'whisper', side: 'p', at: [20, 36], w: 3, label: 'Back to Whisperwood' }], shrine: [20, 18], shrineName: 'Moonwell Ember Shrine', lm: [{ id: 'well', k: 'standing', at: [20, 20], label: 'The Moonwell' }], mobs: [{ kind: 'echo_warrior', n: 6 }], gather: [{ item: 'moonpetal', label: 'Moonpetal', n: 5, respawn: 100, night: 1 }] });
  /* dungeons: several floors each (id_1 ... id_n) */
  ED.defDungeon({ id: 'stonehollow', name: 'Stonehollow Mines', biome: 'cave', size: [80, 60], floors: 3, lv: [17, 24], entrances: [{ to: 'brindle' }], exitsLast: [{ to: 'scorch', label: 'Up to the Dark Cave' }], mobs: [{ kind: 'cave_bat' }, { kind: 'quarry_sapper' }, { kind: 'crystal_beetle' }, { kind: 'lamp_ghoul' }], nm: [{ kind: 'deepvein_tyrant', at: [60, 20] }], shrine: [10, 30], shrineName: "Lamplighter's Hut Shrine", gather: [{ item: 'iron_ore', label: 'Iron seam', n: 4, respawn: 150 }], lm: [{ id: 'gallery', k: 'pillar', at: [40, 30], label: 'The Flooded Gallery' }] });
  ED.defDungeon({ id: 'vaults', name: 'Sunken Vaults', biome: 'vault', size: [90, 70], floors: 4, lv: [30, 37], entrances: [{ to: 'hoarspire' }], mobs: [{ kind: 'stone_sentinel' }, { kind: 'relic_moth' }, { kind: 'vault_shade' }, { kind: 'clockwork_warden' }], nm: [{ kind: 'vault_warden_ixen', at: [70, 35] }], shrine: [10, 35], shrineName: 'Vault Door Shrine', gather: [{ item: 'glass_ore', label: 'Old relic metal', n: 3, respawn: 170 }], lm: [{ id: 'library', k: 'pillar', at: [45, 35], label: 'The Sunken Library' }] });
  ED.defDungeon({ id: 'citadel', name: 'Citadel of Hush', biome: 'citadel', size: [70, 70], floors: 6, lv: [46, 50], entrances: [{ to: 'hollow' }], music: 'boss', mobs: [{ kind: 'hush_knight' }, { kind: 'whisper_shade' }, { kind: 'silent_bell', w: 0.6 }, { kind: 'quiet_hound' }], nm: [{ kind: 'vesper', at: [50, 35] }, { kind: 'the_hush', at: [58, 35] }], shrine: [10, 35], shrineName: 'Citadel Door Shrine', gather: [], lm: [{ id: 'court', k: 'pillar', at: [35, 35], label: 'The Quiet Court' }] });
  /* the gates of the town lead to the zones above: set the arrival spots from their definitions */
  ED.zones.town.lines.forEach(function (l) { var a = ED.arrival(l.to, 'town'); if (a) { l.sx = Math.round(a.x); l.sy = Math.round(a.y); } });
  ED.lmPos = function (zone, id) { var Z = ED.zones[zone], L = Z && Z.landmarks.filter(function (l) { return l.id === id; })[0]; return L ? { x: L.x, y: L.y } : null; };
})();
