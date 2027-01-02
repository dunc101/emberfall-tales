/* Emberfall Tales v5 - races and the character record (sv.ch). Data only, plus a few small helpers. Loads after data5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED;
  /* every race has the same net lean of +2 at level 1 (a flat add to base stats); the trait is one small, situational thing */
  ED.races = {
    hearth: { n: 'Hearthfolk', lean: { vit: 1, mnd: 1 }, trait: 'Warm Welcome: 5% more Embers from monsters.', home: 'Emberfall', suits: 'Warrior, White Mage', lore: 'They lit the first Ember and built Emberfall around it. They are good at staying put and at being glad of company.', hairNat: '#6a4a2a',
      skins: ['#f3d2b3', '#e8b890', '#d49a70', '#b87850', '#985c3c', '#7a4428', '#5a3220', '#3e2418'] },
    anvil: { n: 'Anvilborn', lean: { vit: 2, str: 1, agi: -1 }, trait: 'Forge-hardened: 4% less damage from monster hits.', home: 'Deepforge Karn', suits: 'Warrior, Thief', lore: 'Keepers of Deepforge Karn. They forged the Ember-cases, and they do not trust anything that cannot be mended.', hairNat: '#8a4a22',
      skins: ['#dcd8d4', '#c8c0bc', '#d8a890', '#b87a58', '#8c5a40', '#70503c', '#6c7480', '#4c5260'] },
    bracken: { n: 'Brackenfolk', lean: { dex: 2, agi: 1, vit: -1 }, trait: 'Leaf-foot: 8% faster walk in forests, jungles and farmland.', home: 'Vinetop', suits: 'Thief, White Mage', lore: 'Wood wardens. They say a wood remembers. They are quiet in speech and loud with songs at night.', hairNat: '#6a9a3a',
      skins: ['#e6dcc0', '#c8c890', '#9aa060', '#708848', '#5e7a50', '#a88a58', '#7a5e3c', '#4a5a38'] },
    cinder: { n: 'Cindertails', lean: { int: 2, agi: 1, vit: -1 }, trait: 'Coal-sense: a 10% chance of one extra item when you gather.', home: 'Kilnreach', suits: 'Black Mage, Thief', lore: 'Caravan folk of the ash roads. They carry coals from one campfire to the next so none is ever started cold.', hairNat: '#d87a28',
      skins: ['#f0c070', '#d88a40', '#b8582a', '#8c4020', '#6a6a72', '#464650', '#f0dcc0', '#cc9a60'] },
    gullen: { n: 'Gullen', lean: { mnd: 2, agi: 1, str: -1 }, trait: 'Tide-calm: regain MP faster near water.', home: 'Gullhaven', suits: 'White Mage, Black Mage', lore: 'Harbor and stilt-village people. They hum to keep their nerve, and they were the first to see the Hush as a silence in the surf.', hairNat: '#58a8c8',
      skins: ['#a8b8d0', '#70a8b8', '#48a098', '#58b890', '#d8c8a0', '#e8e8e0', '#8890b8', '#5878a0'] }
  };
  ED.raceIds = ['hearth', 'anvil', 'bracken', 'cinder', 'gullen'];
  ED.hairColors = ['#1e1a1a', '#4a3020', '#7a4a2a', '#a8702e', '#d8b050', '#f0e0a0', '#e8e8f0', '#b8b8c0', '#c83c2c', '#d8602a', '#3c7a48', '#3c5ab8'];
  ED.eyeColors = ['#6a4a2a', '#3c5ab8', '#3c8a58', '#8a8a3c', '#787880', '#8a3cb8', '#c83c2c', '#28b8c8'];
  ED.hairStyles = [{ id: 'plain', n: 'Short' }, { id: 'crop', n: 'Cropped' }, { id: 'bald', n: 'Bald' }];
  ED.startJobs = ['WAR', 'THF', 'WHM', 'BLM'];
  ED.raceNames = { hearth: ['Mira', 'Tobb', 'Hale', 'Wenna', 'Corin', 'Pell'], anvil: ['Brok', 'Ilsa', 'Durn', 'Hilde', 'Garrek', 'Tove'], bracken: ['Sylva', 'Fenn', 'Ashlin', 'Rowan', 'Isk', 'Lark'], cinder: ['Dessa', 'Cass', 'Emberly', 'Ruk', 'Vale', 'Tamsin'], gullen: ['Bram', 'Nerys', 'Coral', 'Tide', 'Marn', 'Pearl'] };
  ED.defaultCh = function () { return { v: 1, name: 'You', race: 'hearth', body: 'male', face: 'sharp', pron: 'they', skin: 1, hair: { s: 'plain', c: 1 }, eyes: 0 }; };
  /* a record from a save or an import: anything odd falls back to a default, and the name is trimmed to 16 letters */
  ED.chNorm = function (ch) {
    var d = ED.defaultCh(), o = ch && typeof ch === 'object' ? ch : {};
    var r = ED.races[o.race] ? o.race : d.race, name = String(o.name == null ? d.name : o.name).replace(/[^\w '\-]/g, '').trim().slice(0, 16) || d.name;
    function idx(v, n, def) { v = +v; return v >= 0 && v < n && v === Math.floor(v) ? v : def; }
    var h = o.hair && typeof o.hair === 'object' ? o.hair : {};
    return { v: 1, name: name, race: r, body: o.body === 'female' ? 'female' : 'male', face: o.face === 'soft' ? 'soft' : 'sharp', pron: ['he', 'she', 'they'].indexOf(o.pron) >= 0 ? o.pron : d.pron,
      skin: idx(o.skin, 8, 1), hair: { s: ED.hairStyles.some(function (s) { return s.id === h.s; }) ? h.s : 'plain', c: idx(h.c, 13, 1) }, eyes: idx(o.eyes, 8, 0) };
  };
  ED.skinColor = function (ch) { return ED.races[ch.race].skins[ch.skin]; };
  ED.hairColor = function (ch) { return ch.hair.c < 12 ? ED.hairColors[ch.hair.c] : ED.races[ch.race].hairNat; };
  /* a colour target -> [hue colour for the 'color' blend, multiply grey for darkness]; the pale base art keeps its shading */
  ED.tintOf = function (hex) { var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16), lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255, k = Math.max(0.25, Math.min(1, lum / 0.72)), v = Math.round(255 * k); return [hex, 'rgb(' + v + ',' + v + ',' + v + ')']; };
  ED.randomCh = function (race) {
    var r = race || ED.raceIds[Math.floor(Math.random() * 5)], R = ED.races[r], pick = function (n) { return Math.floor(Math.random() * n); }, body = Math.random() < 0.5 ? 'male' : 'female', names = ED.raceNames[r];
    return { v: 1, name: names[pick(names.length)], race: r, body: body, face: Math.random() < 0.5 ? 'sharp' : 'soft', pron: body === 'male' ? 'he' : 'she', skin: pick(8), hair: { s: ED.hairStyles[pick(3)].id, c: pick(13) }, eyes: pick(8) };
  };
  /* race effects in play: the lean feeds gearSums; traits are small hooks */
  ED.raceOf = function (g) { return ED.races[(g.sv.ch || {}).race] || null; };
})();
