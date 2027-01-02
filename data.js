/* Emberfall Tales - static data. All names original. */
var ED = {};
ED.K = 1.5; /* map scale: v3 was 1500x900 */
ED.W = 1500 * ED.K; ED.H = 900 * ED.K;
ED.camp = { x: 110 * ED.K, y: 450 * ED.K, r: 70 };
ED.maxLv = 20;
/* a new character knows auto-attack plus one skill per job; everything else is bought (scrolls and manuals) */
ED.starter = ['provoke', 'cure', 'fire', 'sneak', 'cleave', 'crack', 'spark', 'flurry'];
ED.pond = { x: 1000 * ED.K, y: 790 * ED.K, rx: 120 * ED.K, ry: 60 * ED.K };
ED.spots = (function () {
  var raw = {
    hare: [[420, 200], [480, 520], [350, 700], [560, 330], [650, 760], [300, 300], [700, 180], [520, 650], [200, 560], [240, 180], [600, 520], [330, 830], [480, 860], [760, 300], [820, 110], [150, 300]],
    gnasher: [[900, 250], [980, 600], [850, 780], [1050, 380], [780, 480], [1100, 150], [1150, 700], [700, 860], [900, 420], [1080, 560]],
    boss: [[1330, 450]]
  }, out = {};
  Object.keys(raw).forEach(function (k) { out[k] = raw[k].map(function (p) { return [Math.round(p[0] * ED.K), Math.round(p[1] * ED.K)]; }); });
  return out;
})();
ED.jobs = {
  WAR: { n: 'Warrior', hp: [60, 22], mp: [0, 0], atk: [4, 1.7], def: [2, 0.9], wep: { n: 'Iron Axe', dmg: 8, delay: 3.2 }, ws: ['cleave', 'skull'], col: '#c0563a' },
  WHM: { n: 'White Mage', hp: [45, 14], mp: [30, 9], atk: [2, 0.9], def: [1, 0.6], wep: { n: 'Oak Staff', dmg: 5, delay: 3.6 }, ws: ['crack'], col: '#e8e8f0' },
  BLM: { n: 'Black Mage', hp: [40, 12], mp: [40, 11], atk: [2, 0.8], def: [1, 0.5], wep: { n: 'Ash Rod', dmg: 4, delay: 3.6 }, ws: ['spark'], col: '#6a5acd' },
  THF: { n: 'Thief', hp: [50, 17], mp: [0, 0], atk: [3, 1.4], def: [2, 0.7], wep: { n: 'Bone Dagger', dmg: 5, delay: 2.0 }, ws: ['flurry', 'shade'], col: '#4a9a6a' }
};
/* abilities: job, lvl needed, kind (ability|spell), cd seconds, mp, cast seconds, t = target type */
ED.abil = {
  provoke: { n: 'Provoke', job: 'WAR', lvl: 1, kind: 'ability', cd: 20, mp: 0, cast: 0, t: 'enemy', d: 'Take top enmity from the target.' },
  berserk: { n: 'Berserk', job: 'WAR', lvl: 3, kind: 'ability', cd: 60, mp: 0, cast: 0, t: 'self', d: '+30% attack, -20% defense for 30s.' },
  cure: { n: 'Cure', job: 'WHM', lvl: 1, kind: 'spell', cd: 3, mp: 8, cast: 1.5, t: 'ally', d: 'Heals the party member with the lowest HP%.' },
  protect: { n: 'Protect', job: 'WHM', lvl: 3, kind: 'spell', cd: 8, mp: 12, cast: 1.5, t: 'party', d: '+defense to the whole party for 3 min.' },
  fire: { n: 'Fire', job: 'BLM', lvl: 1, kind: 'spell', cd: 4, mp: 8, cast: 1.8, t: 'enemy', d: 'Fire damage. Magic burst after a skillchain.' },
  blizzard: { n: 'Blizzard', job: 'BLM', lvl: 3, kind: 'spell', cd: 4, mp: 6, cast: 1.8, t: 'enemy', d: 'Ice damage. Magic burst after a skillchain.' },
  sleep: { n: 'Sleep', job: 'BLM', lvl: 5, kind: 'spell', cd: 25, mp: 15, cast: 2.2, t: 'enemy', d: 'Target sleeps for 20s. Damage wakes it.' },
  sneak: { n: 'Sneak Attack', job: 'THF', lvl: 1, kind: 'ability', cd: 45, mp: 0, cast: 0, t: 'self', d: 'Next hit or weapon skill is a double-damage crit and adds enmity.' },
  flash: { n: 'Flash', job: 'PLD', lvl: 1, kind: 'ability', cd: 18, mp: 5, cast: 0, t: 'enemy', d: 'Dazzling light: take top enmity.' },
  shieldbash: { n: 'Shield Bash', job: 'PLD', lvl: 1, kind: 'ability', cd: 30, mp: 0, cast: 0, t: 'enemy', d: 'Stuns the target for 3s.' },
  sentinel: { n: 'Sentinel', job: 'PLD', lvl: 1, kind: 'ability', cd: 90, mp: 0, cast: 0, t: 'self', d: 'Halves damage taken for 10s.' },
  smite: { n: 'Smite', job: 'WHM', lvl: 3, kind: 'spell', cd: 4, mp: 6, cast: 1.6, t: 'enemy', nuke: 0.8, el: 'light', d: 'Light damage.' },
  cure2: { n: 'Cure II', job: 'WHM', lvl: 7, kind: 'spell', cd: 4, mp: 18, cast: 2.0, t: 'ally', heal: [50, 11], d: 'A stronger Cure.' },
  cure3: { n: 'Cure III', job: 'WHM', lvl: 14, kind: 'spell', cd: 5, mp: 36, cast: 2.4, t: 'ally', heal: [110, 17], d: 'The strongest Cure.' },
  stone: { n: 'Stone', job: 'BLM', lvl: 4, kind: 'spell', cd: 4, mp: 7, cast: 1.8, t: 'enemy', nuke: 0.95, el: 'stone', d: 'Earth damage.' },
  gale: { n: 'Gale', job: 'BLM', lvl: 6, kind: 'spell', cd: 4, mp: 8, cast: 1.8, t: 'enemy', nuke: 0.9, el: 'gale', d: 'Wind damage.' },
  thunder: { n: 'Thunder', job: 'BLM', lvl: 8, kind: 'spell', cd: 4, mp: 10, cast: 1.8, t: 'enemy', nuke: 1.05, el: 'thunder', d: 'Lightning damage.' },
  fire2: { n: 'Fire II', job: 'BLM', lvl: 12, kind: 'spell', cd: 6, mp: 20, cast: 2.4, t: 'enemy', nuke: 1.9, el: 'fire', d: 'A big fireball.' },
  summon: { n: 'Summon Trust', job: 'SUMMON', lvl: 99, kind: 'spell', cd: 0, mp: 0, cast: 5, t: 'self', d: 'Calls a Trust to your side. Takes 5 seconds; moving cancels it.' },
  steal: { n: 'Steal', job: 'THF', lvl: 3, kind: 'ability', cd: 60, mp: 0, cast: 0, t: 'enemy', d: 'Try to take an item. Once per monster.' }
};
/* weapon skills: prop is the skillchain property */
ED.ws = {
  cleave: { n: 'Cleaving Arc', lvl: 1, prop: 'gale', mod: 1.3 },
  skull: { n: 'Skullcrusher', lvl: 4, prop: 'stone', mod: 1.6 },
  crack: { n: 'Staff Crack', lvl: 1, prop: 'stone', mod: 1.2 },
  spark: { n: 'Spark Rap', lvl: 1, prop: 'ember', mod: 1.1 },
  flurry: { n: 'Dagger Flurry', lvl: 1, prop: 'ember', mod: 1.3 },
  shade: { n: 'Shade Slash', lvl: 4, prop: 'frost', mod: 1.5 },
  bash: { n: 'Shield Strike', lvl: 1, prop: 'stone', mod: 1.2 },
  pierce: { n: 'Piercing Shot', lvl: 1, prop: 'frost', mod: 1.4 }
};
ED.chain = {
  'ember+gale': 'Inferno Bloom', 'ember+frost': 'Steam Burst', 'ember+stone': 'Molten Crush',
  'frost+gale': 'Razor Squall', 'gale+stone': 'Dust Scour', 'frost+stone': 'Glacial Rift',
  'ember+ember': 'Resonant Flare', 'gale+gale': 'Resonant Gust', 'frost+frost': 'Resonant Chill', 'stone+stone': 'Resonant Quake'
};
ED.mons = {
  hare: { n: 'Cinder Hare', lv: [1, 3], hp: [18, 10], atk: [3, 1.6], def: [0, 0.4], delay: 3, xp: 14, spd: 75, r: 11, aggro: 110, weak: { blizzard: 1.5, fire: 0.5 }, col: '#e0803a',
    drops: [['tonic', 0.12], ['pelt', 0.05], ['leather_cap', 0.04]], mats: [['hare_pelt', 0.55], ['sun_petal', 0.12]], n2: 8 },
  gnasher: { n: 'Thornback Gnasher', lv: [3, 6], hp: [30, 18], atk: [4, 2.0], def: [1, 0.7], delay: 3.2, xp: 22, spd: 60, r: 15, aggro: 130, weak: { fire: 1.5, blizzard: 0.75 }, col: '#5a7a3a',
    tpMove: { n: 'Thorn Rush', mult: 1.8 }, drops: [['tonic', 0.1], ['fang', 0.08], ['charm', 0.08], ['leather_boots', 0.04]], mats: [['gnasher_fang', 0.5], ['ember_shard', 0.14]], n2: 5 },
  boss: { n: 'Cinderlord Orrath', lv: [10, 10], hp: [350, 100], atk: [18, 4.0], def: [4, 1.3], delay: 3.5, xp: 300, spd: 50, r: 26, aggro: 150, weak: { blizzard: 1.4 }, col: '#b02818',
    tpMove: { n: 'Emberfall Nova', mult: 1.2, aoe: 230 }, drops: [['ring', 1], ['plate', 0.6]], n2: 1, boss: true, emb: 8 }
};
/* items. slot: weapon|body|charm|ring. Equip if its power beats the current one. */
ED.items = {
  tonic: { n: 'Herb Tonic', use: true, d: 'Restores 80 HP. Press H.' },
  ether: { n: 'Ether', use: true, mp: 40, d: 'Restores 40 MP.' },
  pelt: { n: 'Hare Pelt Vest', slot: 'body', def: 2 },
  fang: { n: 'Gnasher Fang Blade', slot: 'weapon', dmg: 3 },
  charm: { n: 'Thornback Charm', slot: 'charm', atk: 3 },
  plate: { n: 'Warden Plate', slot: 'body', def: 6 },
  ring: { n: 'Orrath Ember Ring', slot: 'ring', hp: 30, mp: 15 }
};
ED.extraJobs = { PLD: { n: 'Paladin' }, RNG: { n: 'Ranger' } };
ED.jobName = function (id) { return (ED.jobs[id] || ED.extraJobs[id]).n; };
ED.trusts = [
  { id: 'tank', n: 'Orsa Wallbreaker', job: 'PLD', role: 'Tank', tip: "Tank: holds the monster's attention so it hits her and not you. Uses Flash, Shield Bash, Sentinel and a small Cure.", hp: [90, 30], mp: [10, 7], atk: [3, 1.2], def: [5, 1.5], delay: 3.2, wdmg: 6, col: '#8a8a9a' },
  { id: 'healer', n: 'Lissel Dawnhand', job: 'WHM', role: 'Healer', tip: "Healer: keeps everyone's HP up with Cure and casts Protect.", hp: [45, 14], mp: [40, 12], atk: [1, 0.6], def: [1, 0.6], delay: 3.6, wdmg: 3, col: '#f0e8a0' },
  { id: 'mage', n: 'Corvin Ashe', job: 'BLM', role: 'Mage', tip: 'Mage: big magic damage. Casts Fire and Blizzard, and bursts after skillchains.', hp: [40, 12], mp: [45, 12], atk: [1, 0.6], def: [1, 0.5], delay: 3.6, wdmg: 3, col: '#a070e0' },
  { id: 'ranger', n: 'Rook Ashgrove', job: 'RNG', role: 'Damage', tip: 'Damage dealer: shoots arrows from a distance and uses Piercing Shot.', hp: [50, 16], mp: [0, 0], atk: [3, 1.3], def: [2, 0.8], delay: 3.0, wdmg: 7, ranged: true, col: '#7fa86a' }
];
ED.oldXpNeed = function (lv) { return Math.round(30 * Math.pow(lv, 1.55)); };
ED.xpNeed = function (lv) { return Math.round(30 * Math.pow(lv, 1.55)); };
/* ---- monsters of the new zones. spr = sprite, scale = size, nm = notorious monster, xpm/emb = XP and Ember multipliers, hh = height of the name tag ---- */
(function () {
  var M = {
    jackal: { n: 'Rustfang Jackal', lv: [2, 5], hp: [22, 12], atk: [4, 1.8], def: [1, 0.5], delay: 2.6, spd: 88, r: 12, aggro: 120, weak: { blizzard: 1.25 }, col: '#b8884a', hh: 30, drops: [['tonic', 0.1]], mats: [['jackal_tooth', 0.5]] },
    thornjaw: { n: 'Old Thornjaw', nm: 1, xpm: 3, emb: 4, lv: [7, 7], hp: [60, 24], atk: [6, 2.2], def: [3, 0.9], delay: 3.2, spd: 62, r: 20, aggro: 140, weak: { fire: 1.5 }, col: '#6a8a4a', spr: 'gnasher', scale: 1.35, hh: 50, tpMove: { n: 'Thorn Rush', mult: 1.8 }, drops: [['silver_charm', 0.5]], mats: [['gnasher_fang', 1]] },
    moss_imp: { n: 'Moss Imp', lv: [5, 7], hp: [34, 16], atk: [5, 2.1], def: [2, 0.8], delay: 2.8, spd: 80, r: 12, aggro: 130, weak: { fire: 1.5 }, col: '#4a8a4a', spr: 'imp', hh: 38, drops: [['tonic', 0.1], ['ether', 0.06]], mats: [['imp_horn', 0.5]] },
    gloomcap: { n: 'Gloomcap', lv: [5, 8], hp: [40, 18], atk: [5, 2], def: [3, 1], delay: 3.4, spd: 40, r: 14, aggro: 90, weak: { fire: 1.5, blizzard: 0.8 }, col: '#8a5a9a', spr: 'mush', hh: 36, tpMove: { n: 'Spore Puff', mult: 1.5 }, drops: [['ether', 0.08]], mats: [['cap_spore', 0.55]] },
    hollow_stag: { n: 'Hollow Stag', lv: [7, 9], hp: [48, 20], atk: [6, 2.4], def: [3, 1], delay: 3, spd: 78, r: 18, aggro: 140, weak: { thunder: 1.4 }, col: '#8a7a6a', spr: 'stag', hh: 50, drops: [['tonic', 0.1], ['leather_pants', 0.04]], mats: [['stag_antler', 0.45]] },
    webspinner: { n: 'Webspinner', lv: [8, 10], hp: [50, 21], atk: [7, 2.6], def: [2, 0.9], delay: 2.7, spd: 70, r: 16, aggro: 140, weak: { fire: 1.5 }, col: '#4a3a5a', spr: 'spider', hh: 32, tpMove: { n: 'Web Bite', mult: 1.7 }, drops: [['ether', 0.08], ['iron_boots', 0.03]], mats: [['web_silk', 0.55]] },
    weaveclaw: { n: 'Grandmother Weaveclaw', nm: 1, xpm: 3, emb: 4, lv: [11, 11], hp: [80, 30], atk: [8, 2.8], def: [4, 1.1], delay: 3, spd: 66, r: 24, aggro: 160, weak: { fire: 1.5 }, col: '#6a2a6a', spr: 'spider', scale: 1.6, hh: 56, tpMove: { n: 'Silken Snare', mult: 2 }, drops: [['iron_gauntlets', 0.6]], mats: [['web_silk', 1]] },
    ash_wraith: { n: 'Ash Wraith', lv: [10, 12], hp: [60, 24], atk: [9, 3], def: [2, 1], delay: 3, spd: 66, r: 14, aggro: 150, weak: { light: 1.6, blizzard: 1.3 }, col: '#8a8ab8', spr: 'wraith', hh: 52, drops: [['ether', 0.1]], mats: [['wraith_ash', 0.5]] },
    magma_crawler: { n: 'Magma Crawler', lv: [11, 13], hp: [68, 26], atk: [10, 3.2], def: [6, 1.6], delay: 3.3, spd: 55, r: 18, aggro: 140, weak: { blizzard: 1.6 }, col: '#c05a20', spr: 'crawler', hh: 30, drops: [['tonic', 0.1], ['chain_greaves', 0.03]], mats: [['slag_chunk', 0.5]] },
    slag_golem: { n: 'Slag Golem', lv: [13, 15], hp: [90, 32], atk: [12, 3.6], def: [9, 2], delay: 3.8, spd: 40, r: 22, aggro: 120, weak: { gale: 1.5 }, col: '#6a5a5a', spr: 'golem', hh: 64, tpMove: { n: 'Slag Slam', mult: 1.8 }, drops: [['ether', 0.12], ['iron_helm', 0.04]], mats: [['ember_core', 0.35]] },
    slagmaw: { n: 'Old Slagmaw', nm: 1, xpm: 3, emb: 4, lv: [16, 16], hp: [130, 40], atk: [13, 3.8], def: [10, 2.2], delay: 3.6, spd: 44, r: 28, aggro: 150, weak: { gale: 1.5 }, col: '#8a4a3a', spr: 'golem', scale: 1.35, hh: 84, tpMove: { n: 'Slag Slam', mult: 2 }, drops: [['steel_sword', 0.5]], mats: [['ember_core', 1]] }
  };
  Object.keys(M).forEach(function (k) { M[k].n2 = 1; ED.mons[k] = M[k]; });
  ED.mons.hare.hh = 28; ED.mons.gnasher.hh = 36; ED.mons.boss.hh = 78; ED.mons.boss.xpm = 6; ED.mons.boss.lv = [17, 17]; ED.mons.boss.hp = [350, 100];
})();
/* ---- skill blurbs for the hover tooltips (ty = tag, rng = range, enm = enmity, fx = effect; damage and heal numbers are worked out in the game) ---- */
(function () {
  var A = {
    provoke: { ty: 'Ability', rng: 'Ranged', enm: 'High: big burst that fades, small part stays', fx: 'You jump to the top of its hate list at once', blurb: 'Taunts the enemy so it attacks you. Big burst of enmity.' },
    berserk: { ty: 'Ability', rng: 'Self', enm: 'None', fx: '+30% attack, -20% defense for 30s', blurb: 'Fly into a rage: you hit harder but take more damage for a short time.' },
    smite: { ty: 'White Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A bolt of holy light. Cheap, and never resisted by beasts.' },
    cure2: { ty: 'White Magic', rng: 'Party member with the lowest HP%', enm: 'Medium (healing adds enmity)', fx: 'heal', blurb: 'A stronger Cure for bigger wounds.' },
    cure3: { ty: 'White Magic', rng: 'Party member with the lowest HP%', enm: 'High (healing adds enmity)', fx: 'heal', blurb: 'The strongest healing spell. Costs a lot of MP.' },
    stone: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'Hurls a rock. Hits wind creatures and plants hard.' },
    gale: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A slicing blast of wind. Hits stone creatures hard.' },
    thunder: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A crack of lightning. Hits flying and watery creatures hard.' },
    fire2: { ty: 'Black Magic', rng: 'Ranged', enm: 'High', fx: 'nuke', blurb: 'A huge fireball for twice the punch of Fire.' },
    cure: { ty: 'White Magic', heal: [20, 7], rng: 'Party member with the lowest HP%', enm: 'Medium (healing adds enmity)', fx: 'heal', blurb: 'Restores HP to the party member who needs it most.' },
    protect: { ty: 'White Magic', rng: 'Whole party', enm: 'Low', fx: '+25% defense (+6) for 3 min', blurb: 'Wraps the whole party in a ward that raises defense.' },
    fire: { ty: 'Black Magic', nuke: 1, rng: 'Ranged', enm: 'Medium', fx: 'nuke', el: 'fire', blurb: 'Hurls a ball of fire. Hits fire-weak monsters hard, and can magic burst right after a skillchain.' },
    blizzard: { ty: 'Black Magic', nuke: 0.85, rng: 'Ranged', enm: 'Medium', fx: 'nuke', el: 'blizzard', blurb: 'Hurls ice shards. Cheaper than Fire. Hits ice-weak monsters hard, and can magic burst after a skillchain.' },
    sleep: { ty: 'Black Magic', rng: 'Ranged', enm: 'Low', fx: 'Sleeps the target for 20s. Any damage wakes it', el: 'sleep', blurb: 'Puts the target to sleep so you can rest, run or pick another fight.' },
    sneak: { ty: 'Ability', rng: 'Self', enm: 'Medium, on the hit', fx: 'Next hit or weapon skill: double-damage critical', blurb: 'Slip into the shadows. Your next strike hits for double and adds enmity.' },
    steal: { ty: 'Ability', rng: 'Melee', enm: 'Low', fx: '65% to take a Herb Tonic, once per monster', blurb: 'Try to lift an item from the enemy.' },
    flash: { ty: 'Ability', rng: 'Ranged', enm: 'High: big burst that fades, small part stays', fx: 'Blinds the target with light', blurb: "A dazzling flash from the shield. Pulls the monster's attention onto the Paladin." },
    shieldbash: { ty: 'Ability', rng: 'Melee', enm: 'Medium', fx: 'Stuns for 3s', blurb: 'Slams the shield into the target and stuns it.' },
    sentinel: { ty: 'Ability', rng: 'Self', enm: 'None', fx: 'Damage taken is halved for 10s', blurb: 'Braces behind the shield and takes half damage.' }
  }, W = {
    cleave: 'A wide sweeping axe cut.', skull: 'A crushing overhead smash.', crack: 'A sharp staff strike to the head.', spark: 'A crackling rap with the rod.',
    flurry: 'A quick flurry of dagger stabs.', shade: 'A slash out of the shadows.', bash: 'A heavy shield strike (Paladin Trust).', pierce: 'An arrow that punches through armor (Ranger Trust).'
  };
  Object.keys(A).forEach(function (k) { for (var f in A[k]) ED.abil[k][f] = A[k][f]; });
  Object.keys(W).forEach(function (k) { ED.ws[k].blurb = W[k]; });
  var SK = { tank: ['flash', 'shieldbash', 'sentinel', 'cure', 'bash'], healer: ['cure', 'protect'], mage: ['fire', 'blizzard'], ranger: ['pierce'] };
  ED.trusts.forEach(function (t) { t.skills = SK[t.id]; });
})();
/* scrolls (spells) and manuals (abilities, weapon skills): reading one teaches the skill if one of your jobs can use it */
Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (!ED.jobs[a.job]) return; ED.items[(a.kind === 'spell' ? 'scroll_' : 'manual_') + k] = { n: (a.kind === 'spell' ? 'Scroll: ' : 'Manual: ') + a.n, learn: k, book: 1 }; });
Object.keys(ED.ws).forEach(function (k) { var w = ED.ws[k]; if (k === 'bash' || k === 'pierce') return; ED.items['manual_' + k] = { n: 'Manual: ' + w.n, learn: k, book: 1 }; });
/* which way a walker faces: 0 up, 1 left, 2 down, 3 right. Starting to walk, horizontal wins on a diagonal; while walking, the facing only changes
   when the other axis clearly dominates (35% more), so a diagonal never flips between two sprites frame to frame */
ED.faceHys = function (dx, dy, cur, wasMoving) {
  var ax = Math.abs(dx), ay = Math.abs(dy), horiz = ax >= ay * (wasMoving ? (cur === 1 || cur === 3 ? 0.74 : 1.35) : 0.9);
  if (!horiz && wasMoving && (cur === 0 || cur === 2)) return dy < 0 ? 0 : 2;
  return horiz ? (dx < 0 ? 1 : 3) : (dy < 0 ? 0 : 2);
};
if (typeof module !== 'undefined') module.exports = ED;
