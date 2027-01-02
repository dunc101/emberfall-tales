/* Emberfall Tales - items: the bag (30 slots), equipment slots, key items, food, selling, gathering spots. Extends the Game from core.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, I = ED.items;
  ED.slots = ['weapon', 'sub', 'head', 'body', 'hands', 'legs', 'feet', 'ring', 'charm'];
  ED.slotNames = { weapon: 'Main', sub: 'Sub', head: 'Head', body: 'Body', hands: 'Hands', legs: 'Legs', feet: 'Feet', ring: 'Ring', charm: 'Charm' };
  ED.bagSize = 30; ED.stackMax = 99;

  /* ---------- item data ---------- */
  function add(id, o) { I[id] = o; }
  I.tonic.ty = 'Consumable'; I.tonic.sell = 8; I.ether.ty = 'Consumable'; I.ether.sell = 20;
  add('hot_pie', { n: 'Hot Pie', use: true, food: 1, hp: 50, sell: 12, ty: 'Food', d: 'Restores 50 HP and gives +3 attack for 5 minutes.' });
  add('hare_pelt', { n: 'Hare Pelt', ty: 'Material', sell: 6, d: 'Soft orange fur from a Cinder Hare.' });
  add('gnasher_fang', { n: 'Gnasher Fang', ty: 'Material', sell: 10, d: 'A curved fang from a Thornback Gnasher.' });
  [['jackal_tooth', 'Jackal Tooth', 6, 'A yellowed tooth from a Rustfang Jackal.'], ['imp_horn', 'Imp Horn', 9, 'A small green horn.'], ['cap_spore', 'Cap Spore', 8, 'A pouch of purple spores.'], ['stag_antler', 'Stag Antler', 14, 'A pale antler, hollow and light.'], ['web_silk', 'Web Silk', 12, 'Strong, sticky silk.'], ['whisper_moss', 'Whisper Moss', 7, 'Soft grey-green moss from the deep wood.'], ['wraith_ash', 'Wraith Ash', 20, 'Cold ash that never settles.'], ['slag_chunk', 'Slag Chunk', 24, 'A hot lump of slag.'], ['ember_core', 'Ember Core', 40, 'The glowing heart of a golem.']].forEach(function (m) { add(m[0], { n: m[1], ty: 'Material', sell: m[2], d: m[3] }); });
  add('sun_petal', { n: 'Sunpetal', ty: 'Material', sell: 5, d: 'A warm yellow flower. Healers love it.' });
  add('ember_shard', { n: 'Ember Shard', ty: 'Material', sell: 14, d: 'A crystal that glows like a coal.' });
  /* key items: quest items, cannot be dropped or sold; keyUse ones are used at a place */
  [['ward_stone', 'Warding Stone', 'Carved with a ward sigil. Use it at the old shrine in Ashfield Plains.', 1], ['old_lantern', 'Old Lantern', 'A lantern that burns without oil. Use it in a dark cave.', 1], ['lost_spellbook', 'Lost Spellbook', 'A battered book of spells. It belongs in the Mage Tower.', 0], ['captain_seal', "Captain's Seal", 'A wax seal stamped with the guard crest.', 0], ['elder_letter', "Elder's Letter", 'A sealed letter in the Elder\'s handwriting.', 0], ['hunter_token', "Hunter's Token", 'A carved token the Hunters give to those they trust.', 0]].forEach(function (k) { add(k[0], { n: k[1], key: true, ty: 'Key Item', d: k[2], keyUse: !!k[3] }); });
  /* more gear for the Forge */
  var GEAR = {
    bronze_shield: { n: 'Bronze Shield', slot: 'sub', def: 3, price: 150 }, iron_shield: { n: 'Iron Shield', slot: 'sub', def: 6, price: 450 },
    leather_cap: { n: 'Leather Cap', slot: 'head', def: 2, price: 80 }, iron_helm: { n: 'Iron Helm', slot: 'head', def: 4, price: 300 },
    leather_gloves: { n: 'Leather Gloves', slot: 'hands', def: 1, price: 70 }, iron_gauntlets: { n: 'Iron Gauntlets', slot: 'hands', def: 3, price: 280 },
    leather_pants: { n: 'Leather Pants', slot: 'legs', def: 2, price: 90 }, chain_greaves: { n: 'Chain Greaves', slot: 'legs', def: 4, price: 350 },
    leather_boots: { n: 'Leather Boots', slot: 'feet', def: 1, price: 60 }, iron_boots: { n: 'Iron Boots', slot: 'feet', def: 3, price: 250 }
  };
  Object.keys(GEAR).forEach(function (k) { I[k] = GEAR[k]; });
  Object.keys(I).forEach(function (k) { var it = I[k]; if (it.sell == null) it.sell = it.price ? Math.floor(it.price / 3) : it.learn ? 20 : it.slot ? 15 : 1; if (!it.ty) it.ty = it.slot ? 'Equipment' : it.learn ? (it.learn && ED.abil[it.learn] && ED.abil[it.learn].kind === 'spell' ? 'Scroll' : 'Manual') : 'Item'; });
  var F = ED.shops.forge.items; Object.keys(GEAR).forEach(function (k) { F[k] = GEAR[k].price; }); ED.shops.goods.items.hot_pie = 18;

  /* ---------- the bag ---------- */
  G.invIds = function () { var inv = this.sv.inv; return Object.keys(inv).filter(function (k) { return inv[k] > 0 && I[k]; }); };
  G.slotsUsed = function () { var inv = this.sv.inv, n = 0; this.invIds().forEach(function (k) { n += Math.ceil(inv[k] / ED.stackMax); }); return n; };
  G.count = function (id) { return I[id] && I[id].key ? (this.sv.keys[id] || 0) : (this.sv.inv[id] || 0); };
  G.addItem = function (id, n) {
    n = n || 1; var it = I[id]; if (!it) return false; if (it.key) { this.sv.keys[id] = (this.sv.keys[id] || 0) + n; return true; }
    var cur = this.sv.inv[id] || 0, after = this.slotsUsed() - Math.ceil(cur / ED.stackMax) + Math.ceil((cur + n) / ED.stackMax); if (after > ED.bagSize) return false;
    this.sv.inv[id] = cur + n; return true;
  };
  G.removeItem = function (id, n) { n = n || 1; var box = I[id].key ? this.sv.keys : this.sv.inv; if ((box[id] || 0) < n) return false; box[id] -= n; if (box[id] <= 0) delete box[id]; return true; };
  /* something you pick up or are rewarded: goes into the bag (a free slot gets auto-equipped) */
  G.give = function (id) {
    var it = I[id]; if (!it) return;
    if (!this.addItem(id, 1)) { this.log('Your bag is full! The ' + it.n + ' is lost.', 'bad'); return; }
    this.log('You obtain ' + (/^[aeiou]/i.test(it.n) ? 'an ' : 'a ') + it.n + '.', 'loot'); this.text(this.p, '+' + it.n, '#e0a8ff');
    if (it.slot && !this.sv.gear[it.slot]) this.equip(id, true);
  };
  G.sortBag = function () {
    var inv = this.sv.inv, order = { Consumable: 0, Food: 1, Scroll: 2, Manual: 3, Equipment: 4, Material: 5, Item: 6 }, self = this, ids = this.invIds().sort(function (a, b) { return (order[I[a].ty] || 9) - (order[I[b].ty] || 9) || I[a].n.localeCompare(I[b].n); }), out = {};
    ids.forEach(function (k) { out[k] = inv[k]; }); this.sv.inv = out;
  };
  /* ---------- equipment ---------- */
  G.equip = function (id, quiet) {
    var it = I[id]; if (!it || !it.slot || this.count(id) < 1) return false; var old = this.sv.gear[it.slot];
    this.removeItem(id, 1); if (old) { if (!this.addItem(old, 1)) { this.addItem(id, 1); this.log('Your bag is full: cannot swap gear.', 'sys'); return false; } }
    this.sv.gear[it.slot] = id; this.recalc(false); if (!quiet) this.log('You equip ' + it.n + '.', 'sys'); return true;
  };
  G.unequip = function (slot) {
    var id = this.sv.gear[slot]; if (!id) return false; if (!this.addItem(id, 1)) { this.log('Your bag is full.', 'sys'); return false; }
    delete this.sv.gear[slot]; this.recalc(false); this.log('You remove ' + I[id].n + '.', 'sys'); return true;
  };
  G.dropItem = function (id) { var it = I[id]; if (!it || it.key) { this.log('You cannot drop that.', 'sys'); return false; } var n = this.count(id); if (n < 1) return false; this.removeItem(id, n); this.log('You drop ' + (n > 1 ? n + ' ' : '') + it.n + '.', 'sys'); return true; };
  G.sellItem = function (id, n) { var it = I[id]; if (!it || it.key || this.count(id) < 1) return false; n = Math.min(n || 1, this.count(id)); this.removeItem(id, n); this.addEmbers(it.sell * n); this.log('You sell ' + n + ' ' + it.n + ' for ' + it.sell * n + ' Embers.', 'loot'); return true; };

  /* ---------- using things ---------- */
  var baseUse = G.useItem;
  G.useItem = function (id) {
    var it = I[id], p = this.p; if (!it || this.count(id) < 1) return false;
    if (it.slot) return this.equip(id);
    if (it.food) { if (p.hp >= p.mhp && p.buffs.pie > this.t) { this.log('You are already full.', 'sys'); return false; } var h = Math.min(it.hp, p.mhp - p.hp); p.hp += h; p.buffs.pie = this.t + 300; this.removeItem(id, 1); this.text(p, '+' + h, '#7f7'); this.log('You eat a ' + it.n + ': +' + h + ' HP, attack up for 5 minutes.', 'heal'); return true; }
    if (it.keyUse) return this.useKeyItem(id);
    return baseUse.call(this, id);
  };
  G.useTonic = function () {
    var p = this.p; if (p.dead || this.count('tonic') < 1 || p.hp >= p.mhp) return;
    this.removeItem('tonic', 1); var h = Math.min(80, p.mhp - p.hp); p.hp += h; this.text(p, '+' + h, '#7f7'); this.log('You use a Herb Tonic and recover ' + h + ' HP.', 'heal');
  };
  /* key items are used where they matter: quests hook questUse(id) */
  G.useKeyItem = function (id) { if (this.questUse && this.questUse(id)) return true; this.log('Nothing happens here.', 'sys'); return false; };

  /* ---------- gathering spots (glowing places in a zone, press E) ---------- */
  G.gatherNear = function () {
    var p = this.p, t = this.t, gs = this.gstate || (this.gstate = {}), best = null, bd = 56, found = this.sv.found || (this.sv.found = {});
    (this.Z.gather || []).forEach(function (s) { var d = Math.hypot(p.x - s.x, p.y - s.y); if (d < bd && !(gs[s.id] > t) && !(s.night && ED.isDay && ED.isDay())) { bd = d; best = s; } });
    (this.Z.finds || []).forEach(function (f) { var d = Math.hypot(p.x - f.x, p.y - f.y); if (d < bd && !found[f.id]) { bd = d; best = { id: f.id, x: f.x, y: f.y, find: f, label: f.k === 'chest' ? 'Open the chest' : 'Search the glint' }; } });
    return best;
  };
  G.gatherSpotReady = function (s) { return !((this.gstate || {})[s.id] > this.t); };
  /* a chest or glint found while exploring: Embers and a useful item, once */
  G.openFind = function (s) {
    var f = s.find, lv = (this.Z.lvRange ? (this.Z.lvRange[0] + this.Z.lvRange[1]) / 2 : 5), em = Math.round((12 + lv * 5) * (f.k === 'chest' ? 2 : 1) * (0.8 + Math.random() * 0.5)), pool = f.k === 'chest' ? ['tonic', 'ether', 'hot_pie', 'ember_shard'] : ['tonic', 'sun_petal', 'hare_pelt'], it = pool[Math.floor(Math.random() * pool.length)];
    (this.sv.found || (this.sv.found = {}))[f.id] = 1; this.addEmbers(em); this.addItem(it, 1); this.log((f.k === 'chest' ? 'You open the chest: ' : 'You find something in the grass: ') + em + ' Embers and ' + ED.items[it].n + '.', 'loot'); this.text(this.p, '+' + em + ' Embers', '#ffb040'); this.emit('gather', this.p, null, null, { id: f.id }); this.sv.nFound = (this.sv.nFound || 0) + 1; return true;
  };
  G.gather = function (s) {
    s = s || this.gatherNear(); if (!s) return false; if (s.find) return this.openFind(s); var n = s.n ? s.n[0] + Math.floor(Math.random() * (s.n[1] - s.n[0] + 1)) : 1; if (this.raceIs('cinder') && Math.random() < 0.1) n++; /* Coal-sense */
    if (!this.addItem(s.item, n)) { this.log('Your bag is full!', 'bad'); return false; }
    (this.gstate || (this.gstate = {}))[s.id] = this.t + (s.respawn || 120);
    this.log('You gather ' + n + ' ' + I[s.item].n + '.', 'loot'); this.text(this.p, '+' + n + ' ' + I[s.item].n, '#e0a8ff'); this.emit('gather', this.p, null, null, { id: s.id }); if (this.questEvent) this.questEvent('gather', s.item); return true;
  };})();
