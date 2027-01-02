/* Emberfall Tales v5 - monsters, notorious monsters, bosses and materials for the whole world, built from small tables.
   Stats come from one curve per stat, so every zone is tuned by its level band (see the balance notes in docs/design/v5-build-report.md). */
(function () {
  var ED = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./data.js') : window.ED;
  ED.maxLv = 50;
  ED.xpNeed = function (lv) { return Math.round(24 * Math.pow(lv, 1.7)); };
  /* stat curves by monster level */
  var BA = +(typeof process !== 'undefined' && process.env.BAL_HP || 0.07), BB = +(typeof process !== 'undefined' && process.env.BAL_ATK || 0.02); /* balance knobs: see test-balance.js */
  function fHP(L) { return (22 + 9 * L + 0.3 * L * L) * (1 + BA * L); } function fAtk(L) { return (3 + 1.55 * L + 0.018 * L * L) * (1 + BB * L); } function fDef(L) { return 0.4 * L + 0.008 * L * L; }
  function lin2(f, a, b, k) { var s = a === b ? (f(a + 1) - f(a - 1)) / 2 : (f(b) - f(a)) / (b - a); return [Math.round((f(a) - s * a) * k * 10) / 10, Math.round(s * k * 100) / 100]; }
  ED.monCurve = { hp: fHP, atk: fAtk, def: fDef };
  /* tiers of material (B's table): ore, hide, cloth, herb */
  ED.tiers = [
    { n: 'Tin', ore: 'tin_ore', hide: 'hide', cloth: 'linen', herb: 'sun_petal', lv: 1 }, { n: 'Iron', ore: 'iron_ore', hide: 'boar_hide', cloth: 'cotton', herb: 'whisper_moss', lv: 10 },
    { n: 'Bloomsteel', ore: 'bloom_ore', hide: 'drake_leather', cloth: 'silk', herb: 'fen_reed', lv: 20 }, { n: 'Frostsilver', ore: 'frost_ore', hide: 'rime_fur', cloth: 'moon_weave', herb: 'frost_lichen', lv: 30 },
    { n: 'Saltglass', ore: 'glass_ore', hide: 'roc_feather', cloth: 'tidecloth', herb: 'salt_sage', lv: 38 }, { n: 'Emberheart', ore: 'ember_ore', hide: 'crown_scale', cloth: 'ember_thread', herb: 'ember_blossom', lv: 44 }
  ];
  var MATS = { tin_ore: ['Tin Ore', 10], iron_ore: ['Iron Ore', 22], bloom_ore: ['Bloomsteel Ore', 48], frost_ore: ['Frostsilver Ore', 90], glass_ore: ['Saltglass Shard', 150], ember_ore: ['Emberheart Ore', 240],
    hide: ['Tough Hide', 8], boar_hide: ['Boar Hide', 20], drake_leather: ['Drake Leather', 46], rime_fur: ['Rime Fur', 86], roc_feather: ['Roc Feather', 140], crown_scale: ['Crown Scale', 230],
    linen: ['Linen Cloth', 8], cotton: ['Cotton Cloth', 20], silk: ['Silk Cloth', 46], moon_weave: ['Moon Weave', 86], tidecloth: ['Tidecloth', 140], ember_thread: ['Ember Thread', 230],
    fen_reed: ['Fen Reed', 30], frost_lichen: ['Frost Lichen', 60], salt_sage: ['Salt Sage', 100], ember_blossom: ['Ember Blossom', 160], moonpetal: ['Moonpetal', 70], glowcap: ['Glowcap', 70], dusk_orchid: ['Dusk Orchid', 64], sea_kelp: ['Sea Kelp', 56], fish_silver: ['Silverfin', 40], fish_reef: ['Reef Bass', 90], fish_deep: ['Deepwater Eel', 150],
    ember_flux: ['Ember Flux', 120], spark_dust: ['Spark Dust', 80], tempering_shard: ['Tempering Shard', 200] };
  Object.keys(MATS).forEach(function (k) { ED.items[k] = { n: MATS[k][0], ty: 'Material', sell: MATS[k][1], d: 'A crafting material.' }; });
  /* id, name, Lv from, Lv to, shape, tint, scale, weak, material name, extra */
  var ROWS = [
    /* Whisperwood and Scorched Pass: the three old zones retuned to the new level bands */
    /* Mirewatch Fen 22-28 */
    ['bogfly', 'Bogfly Swarm', 22, 25, 'bug', '#5a8a3a', 1, { fire: 1.5 }, 'Bogfly Wing', { psn: 1 }], ['mudhopper', 'Mudhopper', 22, 26, 'frog', '#6a7a3a', 1, { thunder: 1.4 }, 'Mudhopper Leg'], ['reed_lurker', 'Reed Lurker', 23, 27, 'serpent', '#4a6a3a', 1, { fire: 1.5 }, 'Lurker Fang'], ['fen_wisp', 'Fen Wisp', 24, 28, 'wisp', '#8ad8a0', 0.9, { blizzard: 1.3 }, 'Wisp Glow', { night: 1 }],
    /* Saltglass Coast 28-34 */
    ['shell_scuttler', 'Shell Scuttler', 28, 31, 'crab', '#c8a880', 1, { thunder: 1.4 }, 'Scuttler Shell'], ['gull_harrier', 'Gull Harrier', 28, 32, 'bird', '#e8e8f0', 1, { gale: 0.7, stone: 1.3 }, 'Harrier Feather', { day: 1 }], ['brine_imp', 'Brine Imp', 29, 33, 'imp', '#4a8ad0', 1, { thunder: 1.4 }, 'Brine Horn'], ['tide_serpent', 'Tide Serpent', 30, 34, 'serpent', '#3a8ad8', 1.2, { thunder: 1.4 }, 'Serpent Scale'],
    /* Brindle Downs 18-24 */
    ['harvest_sprite', 'Harvest Sprite', 18, 21, 'imp', '#e8c840', 0.9, { fire: 1.4 }, 'Sprite Dust', { day: 1 }], ['downs_boar', 'Downs Boar', 18, 22, 'boar', '#7a5a3a', 1, { fire: 1.2 }, 'Boar Tusk'], ['road_reaver', 'Road Reaver', 19, 23, 'humanoid', '#7a5a4a', 1, { gale: 1.2 }, 'Reaver Badge', { thief: 1 }], ['scarecrow_hulk', 'Scarecrow Hulk', 21, 24, 'golem', '#c8a848', 1.1, { fire: 1.6 }, 'Straw Heart'],
    /* Stonehollow Mines 17-24 */
    ['cave_bat', 'Cave Bat', 17, 20, 'bird', '#4a4058', 0.8, { thunder: 1.3 }, 'Bat Wing'], ['quarry_sapper', 'Quarry Sapper', 18, 22, 'humanoid', '#8a7a5a', 1, { gale: 1.3 }, 'Sapper Fuse'], ['crystal_beetle', 'Crystal Beetle', 19, 23, 'bug', '#60c8e8', 1.1, { stone: 0.5, gale: 1.4 }, 'Crystal Fragment'], ['lamp_ghoul', 'Lamp Ghoul', 20, 24, 'wraith', '#8ad870', 1, { light: 1.6 }, 'Ghoul Wick'],
    /* Ashen Wastes 22-29 */
    ['dune_stalker', 'Dune Stalker', 22, 26, 'jackal', '#d8b070', 1.1, { blizzard: 1.4 }, 'Stalker Pelt'], ['glass_scorpion', 'Glass Scorpion', 23, 27, 'scorpion', '#a8d8e8', 1, { stone: 1.4 }, 'Glass Stinger'], ['heat_wisp', 'Heat Wisp', 24, 28, 'wisp', '#ff8a30', 0.9, { blizzard: 1.6 }, 'Heat Mote'], ['sand_burrower', 'Sand Burrower', 25, 29, 'crawler', '#c8a060', 1.1, { gale: 1.4 }, 'Burrower Claw'],
    /* Hoarspire Peaks 34-42 */
    ['rime_wolf', 'Rime Wolf', 34, 38, 'jackal', '#e8f0ff', 1.2, { fire: 1.5 }, 'Wolf Fang'], ['ice_gnawer', 'Ice Gnawer', 34, 38, 'hare', '#b8e8ff', 1.2, { fire: 1.6 }, 'Gnawer Tooth'], ['frost_brute', 'Frost Brute', 36, 41, 'golem', '#9ad8f0', 1.1, { fire: 1.6 }, 'Brute Knuckle'], ['hoarwisp', 'Hoarwisp', 37, 42, 'wisp', '#c8e8ff', 1, { fire: 1.6 }, 'Hoar Crystal'],
    /* Sunken Vaults 30-37 */
    ['stone_sentinel', 'Stone Sentinel', 30, 34, 'golem', '#8a9aa8', 1.05, { gale: 1.4 }, 'Sentinel Core'], ['relic_moth', 'Relic Moth', 30, 34, 'bird', '#c8c0a0', 0.8, { fire: 1.5 }, 'Moth Dust'], ['vault_shade', 'Vault Shade', 32, 36, 'wraith', '#6a8ad0', 1, { light: 1.6 }, 'Shade Residue', { night: 1 }], ['clockwork_warden', 'Clockwork Warden', 33, 37, 'golem', '#c89a50', 1.1, { thunder: 1.5 }, 'Warden Gear'],
    /* Duskroot Jungle 28-34 */
    ['vine_strangler', 'Vine Strangler', 28, 32, 'mush', '#3a8a3a', 1.2, { fire: 1.6 }, 'Strangler Vine'], ['night_bloomer', 'Night Bloomer', 29, 33, 'mush', '#c860a8', 1, { fire: 1.5 }, 'Bloom Pollen', { night: 1 }], ['canopy_panther', 'Canopy Panther', 30, 34, 'jackal', '#3a3a4a', 1.2, { thunder: 1.3 }, 'Panther Claw'], ['sporecap', 'Sporecap', 30, 34, 'mush', '#a8a868', 1.1, { fire: 1.5 }, 'Spore Pod'],
    /* Skyreach Crags 34-40 */
    ['ledge_goat', 'Ledge Goat', 34, 37, 'stag', '#b8b0a0', 1, { thunder: 1.3 }, 'Goat Horn'], ['gale_spirit', 'Gale Spirit', 35, 39, 'wraith', '#d8f0ff', 1, { stone: 1.6 }, 'Spirit Breath'], ['stonewing_raptor', 'Stonewing Raptor', 36, 40, 'bird', '#8a8a98', 1.2, { thunder: 1.4 }, 'Raptor Talon'], ['crag_roc', 'Crag Roc', 37, 40, 'bird', '#d8b078', 1.6, { thunder: 1.4 }, 'Roc Quill'],
    /* Mirrorsalt Flats 38-44 */
    ['salt_crawler', 'Salt Crawler', 38, 41, 'crawler', '#f0f0e8', 1, { thunder: 1.4 }, 'Crawler Crystal'], ['mirage_double', 'Mirage Double', 39, 43, 'humanoid', '#a8d8f0', 1, { gale: 1.3 }, 'Mirage Shard'], ['brine_wraith', 'Brine Wraith', 40, 44, 'wraith', '#7ac8d8', 1, { light: 1.5 }, 'Brine Wisp'], ['glare_beetle', 'Glare Beetle', 40, 44, 'bug', '#f8f8c8', 1.2, { stone: 1.4 }, 'Glare Lens'],
    /* Drowned Reach 38-45 */
    ['drowned_sailor', 'Drowned Sailor', 38, 42, 'humanoid', '#5a7a7a', 1, { fire: 1.4 }, 'Sailor Button'], ['kelp_horror', 'Kelp Horror', 39, 43, 'mush', '#2a6a4a', 1.3, { fire: 1.6 }, 'Kelp Tangle'], ['pearl_crab', 'Pearl Crab', 40, 44, 'crab', '#f0e0f0', 1.2, { thunder: 1.4 }, 'Pearl Chip'], ['tide_wraith', 'Tide Wraith', 41, 45, 'wraith', '#4a8ad8', 1, { light: 1.5 }, 'Tide Wisp'],
    /* Hollow Approach 42-47 */
    ['magma_hound', 'Magma Hound', 42, 45, 'jackal', '#e84a20', 1.2, { blizzard: 1.5 }, 'Hound Ember'], ['crown_guard', 'Fallen Crown Guard', 43, 46, 'humanoid', '#6a2a2a', 1.15, { light: 1.3 }, 'Guard Insignia'], ['ember_drake', 'Ember Drake', 44, 47, 'drake', '#ff6a30', 1, { blizzard: 1.5 }, 'Drake Scale'], ['lava_slime', 'Lava Slime', 42, 46, 'slime', '#ff7a20', 1.1, { blizzard: 1.6 }, 'Slime Core'],
    /* Citadel of Hush 46-50 (and Moonwell echoes) */
    ['hush_knight', 'Hush Knight', 46, 49, 'humanoid', '#3a2a5a', 1.2, { light: 1.5 }, 'Hush Plate'], ['whisper_shade', 'Whisper Shade', 46, 50, 'wraith', '#4a3a6a', 1.1, { light: 1.6 }, 'Whisper Thread'], ['silent_bell', 'Silent Bell', 47, 50, 'golem', '#6a6a8a', 1, { thunder: 1.4 }, 'Bell Clapper'], ['quiet_hound', 'Quiet Hound', 47, 50, 'jackal', '#2a2a3a', 1.3, { light: 1.5 }, 'Hound Hush'],
    ['echo_warrior', 'Echo of the Warrior', 25, 50, 'humanoid', '#c8d0ff', 1.2, {}, 'Echo Shard', { night: 1 }]
  ];
  /* notorious monsters and bosses: id, name, Lv, shape, tint, scale, weak, drop material, flags */
  var NMS = [
    ['mother_bogbell', 'Mother Bogbell', 25, 'frog', '#8a6a3a', 1.9, { fire: 1.4 }, 'Bogbell Crown'], ['captain_brinefang', 'Captain Brinefang', 32, 'humanoid', '#3a6a9a', 1.5, { thunder: 1.3 }, 'Brinefang Hook'], ['scarecrow_king', 'The Scarecrow King', 23, 'golem', '#d8b040', 1.5, { fire: 1.7 }, 'Crown of Straw'],
    ['deepvein_tyrant', 'Deepvein Tyrant', 24, 'crawler', '#40a8d8', 1.7, { gale: 1.4 }, 'Tyrant Gem'], ['old_hollowhorn', 'Old Hollowhorn', 29, 'stag', '#d8c090', 1.6, { blizzard: 1.4 }, 'Hollowhorn Antler'], ['hoarfang_pale', 'Hoarfang the Pale', 40, 'jackal', '#ffffff', 1.7, { fire: 1.6 }, 'Hoarfang Tooth'],
    ['vault_warden_ixen', 'Vault Warden Ixen', 37, 'golem', '#7a9ad8', 1.6, { thunder: 1.5 }, 'Ixen Core'], ['queen_nightbloom', 'Queen Nightbloom', 34, 'mush', '#e060c8', 1.8, { fire: 1.6 }, 'Nightbloom Petal'], ['stormtalon', 'Stormtalon', 40, 'bird', '#8ac8f8', 2, { stone: 1.4 }, 'Storm Quill'],
    ['mirage_lord', 'The Mirage Lord', 44, 'humanoid', '#f0d8a0', 1.5, { gale: 1.3 }, 'Mirage Crown'], ['tidecaller_morwen', 'Tidecaller Morwen', 45, 'wraith', '#3a8ac8', 1.6, { light: 1.5 }, 'Morwen Pearl'], ['magmor', 'Magmor the Unquenched', 47, 'drake', '#ff4a10', 1.5, { blizzard: 1.6 }, 'Magmor Heart']
  ];
  var BOSSES = [
    ['calder', 'Calder the Unbell', 28, 'golem', '#8a8aa8', 1.7, { thunder: 1.4 }, 'Unbell Clapper'], ['yssa', 'Yssa Saltbone', 34, 'humanoid', '#d8e8f0', 1.6, { fire: 1.3 }, 'Saltbone Charm'], ['harrow_rime', 'Harrow Rime', 42, 'humanoid', '#a8e0ff', 1.7, { fire: 1.6 }, 'Rime Lance'],
    ['vesper', 'Vesper Nhal, the Quiet Regent', 50, 'humanoid', '#9a7ac8', 1.6, { light: 1.3 }, 'Quiet Crown'], ['the_hush', 'The Hush', 50, 'wraith', '#2a2040', 2.6, { light: 1.5 }, 'Heart of Silence']
  ];
  function put(id, o) { ED.mons[id] = o; }
  ROWS.forEach(function (r) {
    var mat = id2(r[0]); ED.items[mat] = { n: r[8], ty: 'Material', sell: Math.round(6 + fHP(r[2]) / 22), d: 'Dropped by ' + r[1] + '.' };
    var ex = r[9] || {}; put(r[0], { n: r[1], lv: [r[2], r[3]], hp: lin2(fHP, r[2], r[3], 1), atk: lin2(fAtk, r[2], r[3], 1), def: lin2(fDef, r[2], r[3], 1), delay: 2.8 + (r[0].length % 5) * 0.2, xp: 0, spd: 60 + (r[0].length * 7) % 40, r: Math.round(11 * r[6]), aggro: 120, weak: r[7], col: r[5], spr: r[4], tint: r[5], scale: r[6], hh: Math.round(30 + 8 * r[6]), drops: [['tonic', 0.08], ['ether', 0.05]], mats: [[mat, 0.5]], night: ex.night, day: ex.day, n2: 1 });
    if (ex.thief) ED.mons[r[0]].embSteal = 1;
  });
  function id2(k) { return k + '_mat'; }
  NMS.forEach(function (r) { var mat = id2(r[0]); ED.items[mat] = { n: r[7], ty: 'Material', sell: Math.round(30 + fHP(r[2]) / 6), d: 'A trophy from ' + r[1] + '.' }; put(r[0], { n: r[1], nm: 1, xpm: 3, emb: 4, lv: [r[2], r[2]], hp: lin2(fHP, r[2], r[2], 1.7), atk: lin2(fAtk, r[2], r[2], 1.25), def: lin2(fDef, r[2], r[2], 1.2), delay: 3.2, spd: 56, r: Math.round(14 * r[5]), aggro: 150, weak: r[6], col: r[4], spr: r[3], tint: r[4], scale: r[5], hh: Math.round(34 + 12 * r[5]), drops: [], mats: [[mat, 1]], tpMove: { n: 'Crushing Blow', mult: 1.9 }, n2: 1 }); });
  BOSSES.forEach(function (r) { var mat = id2(r[0]); ED.items[mat] = { n: r[7], ty: 'Material', sell: 200, d: 'A relic of ' + r[1] + '.' }; put(r[0], { n: r[1], boss: 1, xpm: 6, emb: 8, lv: [r[2], r[2]], hp: lin2(fHP, r[2], r[2], 3.2), atk: lin2(fAtk, r[2], r[2], 1.3), def: lin2(fDef, r[2], r[2], 1.3), delay: 3.5, spd: 50, r: Math.round(20 * r[5]), aggro: 160, weak: r[6], col: r[4], spr: r[3], tint: r[4], scale: r[5], hh: Math.round(40 + 14 * r[5]), drops: [], mats: [[mat, 1]], tpMove: { n: 'Hush Nova', mult: 1.5, aoe: 240 }, n2: 1 }); });
  /* the old monsters move to the new level bands and the same curves */
  var OLD = { hare: [1, 3], jackal: [2, 5], gnasher: [3, 6], thornjaw: [7, 7], moss_imp: [6, 8], gloomcap: [6, 9], hollow_stag: [8, 11], webspinner: [9, 12], weaveclaw: [12, 12], ash_wraith: [12, 15], magma_crawler: [14, 17], slag_golem: [16, 20], slagmaw: [19, 19], boss: [22, 22] };
  Object.keys(OLD).forEach(function (k) { var m = ED.mons[k], a = OLD[k][0], b = OLD[k][1], big = m.boss ? 3.2 : m.nm ? 1.7 : 1, ak = m.boss ? 1.3 : m.nm ? 1.25 : 1; m.lv = [a, b]; m.hp = lin2(fHP, a, b, big); m.atk = lin2(fAtk, a, b, ak); m.def = lin2(fDef, a, b, m.boss || m.nm ? 1.25 : 1); });
  if (typeof module !== 'undefined') module.exports = ED;
})();
