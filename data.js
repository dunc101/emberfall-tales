/* Emberfall Tales - static data. All names original. */
var ED = {};
ED.K = 1.5; /* map scale: v3 was 1500x900 */
ED.W = 1500 * ED.K; ED.H = 900 * ED.K;
ED.camp = { x: 110 * ED.K, y: 450 * ED.K, r: 70 };
ED.maxLv = 10;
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
  bash: { n: 'Shield Bash', lvl: 1, prop: 'stone', mod: 1.2 }
};
ED.chain = {
  'ember+gale': 'Inferno Bloom', 'ember+frost': 'Steam Burst', 'ember+stone': 'Molten Crush',
  'frost+gale': 'Razor Squall', 'gale+stone': 'Dust Scour', 'frost+stone': 'Glacial Rift',
  'ember+ember': 'Resonant Flare', 'gale+gale': 'Resonant Gust', 'frost+frost': 'Resonant Chill', 'stone+stone': 'Resonant Quake'
};
ED.mons = {
  hare: { n: 'Cinder Hare', lv: [1, 3], hp: [18, 10], atk: [3, 1.6], def: [0, 0.4], delay: 3, xp: 14, spd: 75, r: 11, aggro: 110, weak: { blizzard: 1.5, fire: 0.5 }, col: '#e0803a',
    drops: [['tonic', 0.25], ['pelt', 0.1]], n2: 8 },
  gnasher: { n: 'Thornback Gnasher', lv: [3, 6], hp: [30, 18], atk: [4, 2.0], def: [1, 0.7], delay: 3.2, xp: 22, spd: 60, r: 15, aggro: 130, weak: { fire: 1.5, blizzard: 0.75 }, col: '#5a7a3a',
    tpMove: { n: 'Thorn Rush', mult: 1.8 }, drops: [['tonic', 0.25], ['fang', 0.12], ['charm', 0.12]], n2: 5 },
  boss: { n: 'Cinderlord Orrath', lv: [10, 10], hp: [350, 100], atk: [18, 4.0], def: [4, 1.3], delay: 3.5, xp: 300, spd: 50, r: 26, aggro: 150, weak: { blizzard: 1.4 }, col: '#b02818',
    tpMove: { n: 'Emberfall Nova', mult: 1.2, aoe: 230 }, drops: [['ring', 1], ['plate', 0.6]], n2: 1, boss: true }
};
/* items. slot: weapon|body|charm|ring. Equip if its power beats the current one. */
ED.items = {
  tonic: { n: 'Herb Tonic', use: true, d: 'Restores 80 HP. Press H.' },
  pelt: { n: 'Hare Pelt Vest', slot: 'body', def: 2 },
  fang: { n: 'Gnasher Fang Blade', slot: 'weapon', dmg: 3 },
  charm: { n: 'Thornback Charm', slot: 'charm', atk: 3 },
  plate: { n: 'Warden Plate', slot: 'body', def: 6 },
  ring: { n: 'Orrath Ember Ring', slot: 'ring', hp: 30, mp: 15 }
};
ED.trusts = [
  { id: 'tank', n: 'Orsa Wallbreaker', role: 'Tank', hp: [90, 30], mp: [0, 0], atk: [3, 1.2], def: [5, 1.5], delay: 3.2, wdmg: 6, col: '#8a8a9a' },
  { id: 'healer', n: 'Lissel Dawnhand', role: 'Healer', hp: [45, 14], mp: [40, 12], atk: [1, 0.6], def: [1, 0.6], delay: 3.6, wdmg: 3, col: '#f0e8a0' },
  { id: 'mage', n: 'Corvin Ashe', role: 'Mage', hp: [40, 12], mp: [45, 12], atk: [1, 0.6], def: [1, 0.5], delay: 3.6, wdmg: 3, col: '#a070e0' }
];
ED.xpNeed = function (lv) { return Math.round(30 * Math.pow(lv, 1.55)); };
if (typeof module !== 'undefined') module.exports = ED;
