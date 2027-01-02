/* Emberfall Tales - zones, the town and its people: zone changes, NPC movement, talking, shops, the inn. Extends the Game from core.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype;
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function faceDir(dx, dy) { return Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 2) : (dx < 0 ? 1 : 3); }

  /* ---------- zones ---------- */
  G.spawnAll = function () {
    var self = this; this.mons = [];
    (this.Z.mobs || []).forEach(function (mb) { (mb.spots || []).forEach(function (s) { var m = self.newMon(mb.kind, s[0], s[1], mb.lv); if (mb.nm) m.nm = 1; self.mons.push(m); }); });
  };
  G.spawnNpcs = function () {
    var self = this;
    this.npcs = (this.Z.npcs || []).map(function (n) { var e = self.mk({ name: n.name, team: 'n', npc: n, npcId: n.id, spr: n.spr, x: n.x, y: n.y, hx: n.x, hy: n.y, r: 10, sr: 14, spd: 40, fdir: n.dir }); e.ri = 0; e.wait = 1 + Math.random() * 2; return e; });
  };
  G.enterZone = function (id, sx, sy) {
    var p = this.p; this.zoneId = id; this.Z = ED.zones[id]; this.sv.zone = id;
    p.x = sx != null ? sx : this.Z.start.x; p.y = sy != null ? sy : this.Z.start.y; p.dest = null; p.tgt = null; p.engaged = false; p.cast = null; this.chain = null; this.burst = null;
    this.spawnAll(); this.spawnNpcs(); this.lineCd = 1.2;
    this.trusts.forEach(function (t, i) { t.x = p.x - 30 + i * 22; t.y = p.y + 26; t.sm = false; t.ua = null; });
  };
  G.setZone = function (id, sx, sy) {
    if (!ED.zones[id]) return; var from = this.zoneId; this.enterZone(id, sx, sy);
    /* face away from the gate you came through */
    var back = (this.Z.lines || []).filter(function (l) { return l.to === from; })[0]; this.p.arrive = back ? faceDir(this.p.x - (back.x + back.w / 2), this.p.y - (back.y + back.h / 2)) : null; this.emit('zone', this.p, null, this.Z.name, { id: id });
    this.log('You enter ' + this.Z.name + '.', 'sys'); this.persist();
  };
  G.zoneStep = function (dt) {
    var self = this, p = this.p;
    this.npcs.forEach(function (n) {
      if (n.talkT > 0) { n.talkT -= dt; n.fdir = faceDir(p.x - n.x, p.y - n.y); return; }
      var r = n.npc.route; if (!r) return; if (n.wait > 0) { n.wait -= dt; return; }
      var w = r[n.ri]; if (dist(n, { x: w[0], y: w[1] }) < 4) { n.ri = (n.ri + 1) % r.length; n.wait = 1.5 + Math.random() * 2.5; return; }
      self.moveTo(n, w[0], w[1], 2, dt); n.fdir = faceDir(w[0] - n.x, w[1] - n.y);
    });
    if (this.lineCd > 0) this.lineCd -= dt;
    else if (!p.dead) { var L = this.Z.lines || []; for (var i = 0; i < L.length; i++) { var l = L[i]; if (p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) { if ((l.req && !this.qDone(l.req)) || (l.night && !this.isNight())) { if (!(this.blockCd > 0)) { this.log(l.block || 'The way is blocked.', 'sys'); this.blockCd = 5; } p.dest = null; var Z = this.Z, dx = Z.W / 2 - p.x, dy = Z.H / 2 - p.y, dl = Math.hypot(dx, dy) || 1; p.x += dx / dl * 70; p.y += dy / dl * 70; this.lineCd = 0.6; break; } this.setZone(l.to, l.sx, l.sy); break; } } }
    if (this.blockCd > 0) this.blockCd -= dt;
    if (this.questTick) this.questTick(dt);
  };

  /* ---------- talking ---------- */
  /* returns { name, pages: [text...], choices: [{ t, act, arg }] } */
  G.talk = function (n) {
    var d = n.npc, conv = { name: d.name, pages: [], choices: [] }; n.talkT = 8; n.fdir = faceDir(this.p.x - n.x, this.p.y - n.y);
    if (this.questTalk && this.questTalk(n, conv)) return conv;
    if (d.role === 'shop') { conv.pages = [ED.shops[d.shop].greet]; conv.choices = [{ t: 'Shop', act: 'shop', arg: d.shop }, { t: 'Chat', act: 'chat' }, { t: 'Goodbye' }]; }
    else if (d.role === 'inn') { conv.pages = [d.lines[0], 'A bed costs ' + ED.innPrice + ' Embers. Rest and save your game?']; conv.choices = [{ t: 'Rest (' + ED.innPrice + ' Embers)', act: 'rest' }, { t: 'Goodbye' }]; }
    else conv.pages = [this.chat(d)];
    return conv;
  };
  /* what the Target window says about a person: their trade, and their quest if they have one */
  G.npcRole = function (n) {
    var d = n.npc, role = d.role === 'shop' ? ED.shops[d.shop].n : d.role === 'inn' ? 'Inn' : d.role === 'quest' ? 'Quest giver' : /^(Guard|Captain)/.test(d.name) ? 'Guard' : 'Townsperson', q = '', self = this;
    this.qActiveIds().forEach(function (id) { var st = self.qStep(id); if (!q && st && (st.t === 'talk' || st.t === 'deliver') && st.npc === n.npcId) q = ED.quests[id].n; });
    if (!q) { var av = this.qAvailable ? this.qAvailable(n.npcId) : []; if (av.length) q = ED.quests[av[0]].n; }
    return { role: role, quest: q, marker: this.questMarker ? this.questMarker(n) : null };
  };
  G.chat = function (d) { d.ci = ((d.ci || 0) + 1) % d.lines.length; return d.lines[d.ci]; };
  G.rest = function () {
    var p = this.p; if (!this.spend(ED.innPrice)) { this.log('You do not have enough Embers.', 'sys'); return false; }
    p.hp = p.mhp; p.mp = p.mmp; this.trusts.forEach(function (t) { t.hp = t.mhp; t.mp = t.mmp; });
    this.log('You rest at the inn. HP and MP are restored, and your game is saved.', 'heal'); this.persist(); return true;
  };

  /* ---------- shopping ---------- */
  G.gearPower = function (id) { var x = ED.items[id]; return x ? (x.def || 0) + (x.atk || 0) + (x.dmg || 0) + (x.hp || 0) / 10 + (x.mp || 0) / 10 : -1; };
  /* why you cannot buy: '' if you can */
  G.cantBuy = function (id, price) {
    var it = ED.items[id]; if (!it) return 'No such item';
    if (this.sv.embers < price) return 'Not enough Embers';
    if (it.learn && this.sv.known[it.learn]) return 'Already known';
    if (it.slot && this.gearPower(id) <= this.gearPower(this.sv.gear[it.slot])) return 'No better than yours';
    return '';
  };
  G.buy = function (id, price) {
    var why = this.cantBuy(id, price), it = ED.items[id]; if (why) { this.log(why + '.', 'sys'); return false; }
    this.spend(price);
    if (it.slot) { this.sv.gear[it.slot] = id; this.recalc(false); this.log('You buy ' + it.n + ' and equip it.', 'loot'); }
    else { this.addItem(id, 1); this.log('You buy ' + it.n + ' for ' + price + ' Embers.', 'loot'); }
    this.persist(); return true;
  };
})();
