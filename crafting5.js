/* Emberfall Tales v5 - crafting at the forges, material drops, Lost Sparks and the Hearth Tree, the Bestiary, New Game+ (Hearth Tier). Loads after side5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, I = ED.items, T = ED.tiers;
  function hs(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function tierOf(lv) { var t = 0; for (var i = 0; i < T.length; i++) if (lv >= T[i].lv - 2) t = i; return t; }

  /* ---------- materials come off the monsters of the band (hide from beasts, cloth from the rest, ore from anything) ---------- */
  Object.keys(ED.mons).forEach(function (k) {
    var m = ED.mons[k]; if (!m.lv || m.boss) return; var ti = tierOf((m.lv[0] + m.lv[1]) / 2); if (ti < 1) return; var tr = T[ti]; m.mats = m.mats || [];
    var beast = /wolf|boar|panther|goat|roc|raptor|crab|drake|hound|stag|harrier|scorpion|stalker|gnawer|brute|beetle|crawler|serpent/.test(k);
    [[tr.ore, 0.22], [beast ? tr.hide : tr.cloth, 0.3]].forEach(function (d) { if (I[d[0]] && !m.mats.some(function (x) { return x[0] === d[0]; })) m.mats.push(d); });
  });

  /* ---------- recipes: one for every piece of tier gear, plus a few consumables ---------- */
  var R = ED.recipes = {}, FAM = { hv: 'ore', lt: 'hide', rb: 'cloth' }, QTY = { weapon: 6, sub: 4, head: 3, body: 6, hands: 3, legs: 4, feet: 3, neck: 3, ring: 3 };
  for (var ti = 1; ti < T.length; ti++) {
    ED.gearIds[ti].forEach(function (id) {
      var it = I[id], fam = /_hv_|_sword|_shield/.test(id) ? 'hv' : /_lt_|_dagger|_knife|_fists/.test(id) ? 'lt' : /_rb_|_staff|_lute|_orb/.test(id) ? 'rb' : 'all', tr = T[ti], q = QTY[it.slot] || 3, need = {};
      if (fam === 'all') { need[tr.ore] = 3; need[tr.cloth] = 2; } else { need[tr[FAM[fam]]] = q; if (FAM[fam] !== 'ore') need[tr.ore] = Math.ceil(q / 3); else need[tr.hide] = Math.ceil(q / 3); need[tr.herb] = 1; }
      R[id] = { out: id, n: 1, need: need, fee: Math.round(it.price * 0.25), lv: it.lv, tier: ti };
    });
  }
  R.tonic = { out: 'tonic', n: 3, need: { sun_petal: 2, whisper_moss: 1 }, fee: 5, lv: 1, tier: 0 }; R.hi_ether = { out: 'hi_ether', n: 1, need: { fen_reed: 3, frost_lichen: 2 }, fee: 60, lv: 20, tier: 2 };
  G.recipeList = function () { var self = this, lv = this.topLv(); return Object.keys(R).filter(function (k) { return R[k].lv <= lv + 3; }).sort(function (a, b) { return R[a].lv - R[b].lv || (R[a].out < R[b].out ? -1 : 1); }).map(function (k) { var r = R[k], ok = Object.keys(r.need).every(function (m) { return self.count(m) >= r.need[m]; }) && self.sv.embers >= r.fee && R[k].lv <= lv; return { id: k, r: r, ok: ok }; }); };
  G.craft = function (id) {
    var r = R[id], self = this; if (!r) return false; if (!this.inCamp() && !this.Z.safe) { this.log('Crafting needs a forge or a camp.', 'sys'); return false; }
    if (this.topLv() < r.lv) { this.log('You need level ' + r.lv + '.', 'sys'); return false; }
    if (!Object.keys(r.need).every(function (m) { return self.count(m) >= r.need[m]; })) { this.log('You are missing materials.', 'sys'); return false; }
    if (this.sv.embers < r.fee) { this.log('The smith wants ' + r.fee + ' Embers.', 'sys'); return false; }
    if (!this.addItem(r.out, r.n)) { this.log('Your bag is full.', 'bad'); return false; }
    Object.keys(r.need).forEach(function (m) { self.removeItem(m, r.need[m]); }); this.spend(r.fee); this.log('You craft ' + (r.n > 1 ? r.n + ' ' : '') + I[r.out].n + '.', 'quest'); this.emit('learn', this.p, null, 'Crafted ' + I[r.out].n); this.sv.crafted = (this.sv.crafted || 0) + 1; this.persist(); return true;
  };
  /* forge people get a Craft button */
  var baseTalkG = G.talk;
  G.talk = function (n) { var c = baseTalkG.call(this, n); if (n && n.npc && n.npc.role === 'shop' && /forge/.test(n.npc.shop || '') && c.choices && !c.choices.some(function (x) { return x.act === 'craft'; })) c.choices.unshift({ t: 'Craft', act: 'craft' }); return c; };

  /* ---------- Lost Sparks and the Hearth Tree ---------- */
  ED.sparkOf = function (id) { return hs(id) % 20 < 9; };
  ED.treeSteps = [15, 30, 45, 60];
  G.sparkCount = function () { return Object.keys(this.sv.sparks || {}).length; };
  G.treeLevel = function () { if (!(this.sv.flags && this.sv.flags.hearthtree)) return 0; var n = this.sparkCount(), L = 0; ED.treeSteps.forEach(function (s) { if (n >= s) L++; }); return L; };
  var baseFind = G.openFind;
  G.openFind = function (s) {
    var ok = baseFind.call(this, s), f = s.find; if (ok && f && f.k === 'glint' && ED.sparkOf(f.id)) { var sp = this.sv.sparks = this.sv.sparks || {}; if (!sp[f.id]) { sp[f.id] = 1; var n = this.sparkCount(); this.log('A Lost Spark! (' + n + ' found)' + (ED.treeSteps.indexOf(n) >= 0 ? ' The Hearth Tree in Emberfall grows.' : ''), 'quest'); } }
    return ok;
  };
  var baseSums = G.gearSums;
  G.gearSums = function (gear) { var g = baseSums.call(this, gear), L = this.treeLevel(); if (L) { g.hp += 40 * L; g.mp += 20 * L; g.atk += 2 * L; g.def += 2 * L; } return g; };

  /* ---------- the Bestiary: kills are counted, and 10, 30 and 100 kills pay out once ---------- */
  var baseDied = G.monDied;
  G.monDied = function (e) {
    var k = e.kind, b = this.sv.bestiary = this.sv.bestiary || {}, n = b[k] = (b[k] || 0) + 1, at = [10, 30, 100].indexOf(n); baseDied.call(this, e);
    if (at >= 0 && ED.mons[k] && !e.wave) { var em = Math.round((30 + (e.lvl || 1) * 8) * (at + 1)); this.addEmbers(em); this.log('Bestiary: ' + n + ' ' + ED.mons[k].n + ' defeated. +' + em + ' Embers.', 'quest'); }
  };

  /* ---------- New Game+: the Hearth Tier ---------- */
  G.tierOn = function () { return !!(this.sv.flags && this.sv.flags.newgameplus); };
  G.beginTier = function () {
    if (!this.tierOn()) { this.log('Finish the story first.', 'sys'); return false; } if (!this.inCamp() || this.inCombat()) { this.log('Begin a new Hearth Tier in town.', 'sys'); return false; }
    var sv = this.sv, keep = {}; Object.keys(sv.flags || {}).forEach(function (k) { if (/^job_|^subjob$|^maprevealed$|^hearthtree$|^newgameplus$|^postgame$|^lanternposts$|^hut$|^bridge_fixed$|^boat$|^ferry$/.test(k)) keep[k] = 1; });
    sv.flags = keep; sv.quests = {}; sv.track = null; sv.tier = (sv.tier || 0) + 1; this.log('Hearth Tier ' + sv.tier + ' begins. The world is harder. Your levels, gear and skills stay.', 'quest'); this.setZone('town'); this.persist(); return true;
  };
  G.tierMul = function () { return 1 + 0.4 * (this.sv.tier || 0); };
  var baseNew = G.newMon;
  G.newMon = function (k, x, y, lvr) { var m = baseNew.call(this, k, x, y, lvr), t = this.sv.tier || 0; if (t && m) { m.mhp = Math.round(m.mhp * this.tierMul()); m.hp = m.mhp; m.atk = m.atk * (1 + 0.25 * t); } return m; };
})();
