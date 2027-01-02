/* Emberfall Tales v5 - the world: zone definitions (sizes in 32 px tiles before the ED.ZS knob). See zones.js for the format. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, D = ED.defZone;

  /* ---- Act I ---- */
  D({
    id: 'ashfield', name: 'Ashfield Plains', biome: 'plains', size: [160, 96], lv: [1, 6], music: 'field', weather: ['clear', 'cloud', 'rain'],
    exits: [{ to: 'town', side: 'w', at: 48, w: 7, label: 'West Road: Emberfall', sx: 450, sy: 1170 }],
    hub: { name: "Tobin's Camp", at: [17, 52], r: 8, tier: 1, b: ['inn', 'goods', 'cottage', 'cottage'], npcs: [{ id: 'ash_stable', name: 'Tinker the Stablehand', spr: 'villager_f', lines: ['A stridebird is a good bird. Bring Embers and a steady hand.'] }] },
    shrine: [17, 50], shrineName: 'Ashfield Ember Shrine',
    lm: [{ id: 'shrine', k: 'shrine', at: [146, 76], label: 'Old Shrine' }, { id: 'standing', k: 'standing', at: [112, 38], label: 'Standing Stone' }, { id: 'windmill', k: 'ruin', at: [70, 20], label: 'Burnt Windmill' }],
    mobs: [{ kind: 'hare', w: 1.2 }, { kind: 'gnasher', w: 0.8, r: [40, 10, 150, 90] }, { kind: 'jackal', w: 0.9, r: [30, 10, 150, 90] }], nm: [{ kind: 'thornjaw', at: [140, 22] }],
    gather: [{ item: 'sun_petal', label: 'Sunpetal patch', n: 10, respawn: 90 }]
  });
  D({
    id: 'whisper', name: 'Whisperwood Forest', biome: 'forest', size: [190, 120], lv: [5, 11], music: 'field', weather: ['clear', 'mist', 'rain'],
    exits: [{ to: 'town', side: 's', at: 95, w: 8, label: 'South Road: Emberfall', sx: 1300, sy: 112 }, { to: 'scorch', side: 'e', at: 60, w: 7, label: 'East Pass: Scorched Pass', req: 'M6', block: 'A wall of webs and ash blocks the pass. Finish chapter 2 of Elder Maren\'s story (Whisperwood) first.' }],
    lakes: [[40, 30, 9, 5]],
    hub: { name: "Hunters' Lodge", at: [95, 102], r: 9, tier: 1, b: ['lodge', 'goods', 'cottage'], npcs: [] }, shrine: [95, 100], shrineName: 'Whisperwood Ember Shrine',
    lm: [{ id: 'trail', k: 'standing', at: [95, 64], label: "Hunters' Trail" }, { id: 'moonstone', k: 'standing', at: [130, 30], label: 'Moonlit Stone' }, { id: 'hollowoak', k: 'ruin', at: [60, 74], label: 'Hollow Oak' }],
    mobs: [{ kind: 'moss_imp' }, { kind: 'gloomcap' }, { kind: 'hollow_stag', r: [30, 20, 180, 100] }, { kind: 'webspinner', r: [50, 10, 180, 90] }], nm: [{ kind: 'weaveclaw', at: [150, 26] }],
    gather: [{ item: 'whisper_moss', label: 'Whisper moss', n: 9, respawn: 90 }, { item: 'sun_petal', label: 'Sunpetal patch', n: 4, respawn: 90 }]
  });
  D({
    id: 'scorch', name: 'Scorched Pass', biome: 'scorch', size: [200, 110], lv: [10, 18], music: 'field', weather: ['clear', 'ashfall', 'haze'],
    exits: [{ to: 'whisper', side: 'w', at: 58, w: 7, label: 'West Pass: Whisperwood' }],
    hub: { name: 'Kettle Camp', at: [22, 60], r: 8, tier: 2, b: ['inn', 'forge', 'goods'], npcs: [] }, shrine: [22, 58], shrineName: 'Kettle Camp Ember Shrine',
    lm: [{ id: 'darkcave', k: 'cave', at: [140, 24], label: 'Dark Cave' }, { id: 'banners', k: 'banner', at: [185, 62], label: 'Four Banners' }],
    mobs: [{ kind: 'ash_wraith' }, { kind: 'magma_crawler' }, { kind: 'slag_golem', r: [60, 15, 190, 100] }], nm: [{ kind: 'slagmaw', at: [95, 90] }, { kind: 'boss', at: [182, 60] }],
    gather: [{ item: 'ember_shard', label: 'Glowing ember vein', n: 6, respawn: 100 }]
  });
  /* the gates of the town lead to the zones above: set the arrival spots from their definitions */
  ED.zones.town.lines.forEach(function (l) { var a = ED.arrival(l.to, 'town'); if (a) { l.sx = Math.round(a.x); l.sy = Math.round(a.y); } });
  ED.lmPos = function (zone, id) { var Z = ED.zones[zone], L = Z && Z.landmarks.filter(function (l) { return l.id === id; })[0]; return L ? { x: L.x, y: L.y } : null; };
})();
