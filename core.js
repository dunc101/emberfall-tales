/* Emberfall Tales - game engine (no DOM). Runs in a browser or in node. */
(function () {
  var ED = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./data.js') : window.ED;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function lin(arr, lv) { return arr[0] + arr[1] * lv; }
  var JOBLIST = ED.jobList = Object.keys(ED.jobs);

  function Game(save) {
    ED.curGame = this;
    this.t = 0; this.logs = []; this.fx = []; this.ev = []; this.fxN = 0; this.nid = 1; this.chain = null; this.burst = null;
    this.sv = Game.migrate(save || { jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, inv: { tonic: 1 }, bossKills: 0, fresh: true });
    var sv = this.sv;
    JOBLIST.forEach(function (j) { if (!sv.jobs[j]) sv.jobs[j] = { lv: 1, xp: 0 }; });
    sv.gear = sv.gear || {};
    this.p = this.mk({ name: 'You', team: 'p', x: 0, y: 0, r: 10, sr: 14, spd: 140, isPlayer: true, hm: 1 });
    if (this.fixGear) this.fixGear();
    this.recalc(true);
    this.trusts = []; this.mons = []; this.summonQ = [];
    this.saveT = 0;
    this.npcs = []; this.enterZone(this.sv.zone && ED.zones[this.sv.zone] ? this.sv.zone : ED.startZone);
    this.log('Welcome to Emberfall. Talk to the townsfolk: skills must be bought.', 'sys');
  }
  var G = Game.prototype;
  /* save v4: Embers, known skills, inventory, quests, trust unlocks. Older saves keep everything they could use and get some Embers. */
  Game.migrate = function (sv) {
    var fresh = sv.fresh; delete sv.fresh; sv.jobs = sv.jobs || {}; sv.gear = sv.gear || {}; sv.inv = sv.inv || {}; sv.quests = sv.quests || {}; sv.tr = sv.tr || {}; sv.known = sv.known || {}; sv.keys = sv.keys || {};
    if (sv.tonics) { sv.inv.tonic = (sv.inv.tonic || 0) + sv.tonics; } delete sv.tonics; if (!sv.v && !fresh && !sv.inv.tonic) sv.inv.tonic = 1;
    if (!sv.v || sv.v < 4) {
      if (fresh) { ED.starter.forEach(function (k) { sv.known[k] = 1; }); sv.embers = 40; }
      else {
        Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k], j = sv.jobs[a.job]; if (j && j.lv >= a.lvl) sv.known[k] = 1; });
        Object.keys(ED.ws).forEach(function (k) { Object.keys(ED.jobs).forEach(function (jn) { var j = sv.jobs[jn]; if (j && ED.jobs[jn].ws.indexOf(k) >= 0 && j.lv >= ED.ws[k].lvl) sv.known[k] = 1; }); });
        ED.starter.forEach(function (k) { sv.known[k] = 1; }); sv.embers = 250; ED.trusts.forEach(function (t) { sv.tr[t.id] = 1; });
      }
    }
    if (typeof sv.embers !== 'number') sv.embers = 0; sv.v = 4; return sv;
  };
  G.mk = function (o) {
    var e = { id: this.nid++, hp: 1, mhp: 1, mp: 0, mmp: 0, tp: 0, lvl: 1, atk: 1, def: 0, wdmg: 0, delay: 3, hate: {}, cds: {}, buffs: {}, tgt: null, engaged: false, sw: 1, cast: null, dead: false, asleep: 0, hm: 1, face: 0 };
    for (var k in o) e[k] = o[k];
    return e;
  };
  G.log = function (msg, type) { this.logN = (this.logN || 0) + 1; this.logs.push({ t: this.t, msg: msg, type: type || 'info' }); if (this.logs.length > 200) this.logs.shift(); };
  G.text = function (e, txt, col) { this.fx.push({ id: ++this.fxN, x: e.x, y: e.y, txt: String(txt), col: col || '#fff', t: this.t }); };
  /* visual events for the front end: kind, source, target, display name, extra */
  G.emit = function (k, s, d, name, x) { this.ev.push({ k: k, s: s, d: d, name: name, x: x, t: this.t }); if (this.ev.length > 200) this.ev.shift(); };
  G.main = function () { return this.sv.jobs[this.sv.main]; };
  /* sub job level: half the main level, but never above the sub job's own level */
  G.subLv = function () { return Math.min(Math.floor(this.main().lv / 2), this.sv.jobs[this.sv.sub].lv); };

  /* ---------- player stats ---------- */
  G.recalc = function (full) {
    if (this.sv.gearJob !== this.sv.main && this.swapGear) this.swapGear();
    var p = this.p, S = this.calcStats(this.sv.gear), rh = p.mhp ? p.hp / p.mhp : 1, rm = p.mmp ? p.mp / p.mmp : 1;
    p.lvl = this.main().lv; p.mhp = S.hp; p.mmp = S.mp; p.atk = S.atkB; p.def = S.defB; p.wdmg = S.dmg; p.delay = S.delay;
    p.hitB = S.hitB; p.evaB = S.evaB; p.mabPct = S.mabPct; p.curePct = S.curePct; p.refresh = S.refresh; p.hm = Math.max(0.2, 1 + S.enm / 100); p.stats = S;
    if (full) { p.hp = p.mhp; p.mp = p.mmp; } else { p.hp = Math.max(1, Math.round(p.mhp * rh)); p.mp = Math.round(p.mmp * rm); }
  };
  G.ea = function (e) { var a = e.atk; if (e.buffs.berserk > this.t) a *= 1.3; if (e.buffs.pie > this.t) a += 3; return a; };
  G.ed = function (e) { var d = e.def; if (e.buffs.berserk > this.t) d *= 0.8; if (e.buffs.protect > this.t) d = d * 1.25 + 6; return d; };
  /* level at which player can use an ability/ws (0 if not available) */
  G.abilLv = function (id) {
    var a = ED.abil[id]; if (!a || !this.sv.known[id]) return 0;
    var lv = a.job === this.sv.main ? this.main().lv : (a.job === this.sv.sub ? this.subLv() : 0);
    return lv >= a.lvl ? lv : 0;
  };
  G.availAbils = function () { var s = this; return Object.keys(ED.abil).filter(function (k) { return s.abilLv(k); }); };
  G.availWS = function () { var lv = this.main().lv, kn = this.sv.known; return ED.jobs[this.sv.main].ws.filter(function (k) { return lv >= ED.ws[k].lvl && kn[k]; }); };

  /* ---------- spawning ---------- */
  G.newMon = function (k, x, y, lvr) {
    var d = ED.mons[k], lr = lvr || d.lv, lv = lr[0] + Math.floor(Math.random() * (lr[1] - lr[0] + 1));
    var m = this.mk({ name: d.n, kind: k, team: 'm', x: x, y: y, hx: x, hy: y, r: d.r, spd: d.spd, lvl: lv, delay: d.delay, wdmg: 0, resp: 0, stolen: false });
    m.mhp = Math.round(lin(d.hp, lv)); m.hp = m.mhp; m.atk = lin(d.atk, lv); m.def = lin(d.def, lv); m.sw = rnd(1, d.delay);
    return m;
  };
  G.resetMon = function (m) { m.hp = m.mhp; m.hate = {}; m.tp = 0; m.asleep = 0; m.tgt = null; m.cast = null; m.x = m.hx; m.y = m.hy; m.stolen = false; m.stun = 0; m.vol = {}; m.tgt = null; m.dead = false; };

  /* ---------- party ---------- */
  G.party = function () { return [this.p].concat(this.trusts).filter(function (e) { return !e.dead; }); };
  G.tdef = function (id) { return ED.trusts.filter(function (t) { return t.id === id; })[0]; };
  G.setTrustLevel = function (t, def, lv) { t.lvl = lv; t.mhp = Math.round(lin(def.hp, lv)); t.mmp = Math.round(lin(def.mp, lv)); t.hp = t.mhp; t.mp = t.mmp; t.atk = lin(def.atk, lv); t.def = lin(def.def, lv); };
  G.summon = function (id, instant) {
    var def = this.tdef(id), ex = this.trusts.filter(function (t) { return t.tid === id; })[0], p = this.p;
    if (ex) { this.trusts.splice(this.trusts.indexOf(ex), 1); this.log(ex.name + ' leaves your side.', 'sys'); return; }
    if (!this.sv.tr[id]) { this.log(def.n + ' is not with you yet. Finish ' + (def.questHint || 'their quest') + ' in town.', 'sys'); return; }
    if (this.trusts.length >= 3) { this.log('Your party is full: 3 Trusts at most. Dismiss one first.', 'sys'); return; }
    if (instant) { this.doSummon(id); return; }
    if (p.cast) {
      if (p.cast.id === 'summon' && p.cast.tid !== id && this.summonQ.indexOf(id) < 0 && this.trusts.length + this.summonQ.length + 1 < 3) { this.summonQ.push(id); this.log(def.n + ' will be summoned next.', 'sys'); } else this.log('You are busy casting.', 'sys');
      return;
    }
    /* summoning is a 5 second magic cast: stand still, moving cancels it */
    p.cast = { id: 'summon', tid: id, dst: null, end: this.t + 5, lv: 1, sx: p.x, sy: p.y, label: 'Summon: ' + def.n.split(' ')[0] };
    this.log('You begin to summon ' + def.n + '. Stand still for 5 seconds.', 'magic'); this.emit('summonstart', p, null, 'Summon: ' + def.n.split(' ')[0]);
  };
  G.doSummon = function (id) {
    var def = this.tdef(id); if (this.trusts.length >= 3 || this.trusts.some(function (t) { return t.tid === id; })) return;
    var t = this.mk({ name: def.n, tid: id, ai: def.as || id, job: def.job, team: 'p', x: this.p.x - 30, y: this.p.y + 20, r: 10, sr: 14, spd: 130, delay: def.delay, wdmg: def.wdmg, hm: (def.as || id) === 'tank' ? 1.7 : 1, ranged: !!def.ranged, selfOnly: (def.as || id) === 'tank' });
    this.setTrustLevel(t, def, this.main().lv); this.trusts.push(t);
    this.log(def.n + ' (' + ED.jobName(def.job) + ') joins the party.', 'sys'); this.emit('summon', t, null, null);
    var nx = this.summonQ.shift(); if (nx) this.summon(nx);
  };
  G.dismissAll = function () { this.trusts = []; };

  /* ---------- commands from the player ---------- */
  G.setTarget = function (m) { if (m && !m.dead) { this.p.tgt = m; } };
  /* targets: monsters and townsfolk. Tab goes nearest first (back = Shift+Tab); engaged, monsters come first. F8 picks the nearest NPC, F9 the nearest monster. */
  G.targets = function (kind) {
    var p = this.p, near = function (e) { return dist(e, p) < 450; }, by = function (a, b) { return dist(a, p) - dist(b, p); };
    var mons = kind === 'npc' ? [] : this.mons.filter(function (m) { return !m.dead && near(m); }).sort(by), npcs = kind === 'mon' ? [] : this.npcs.filter(near).sort(by);
    return p.engaged && !kind ? mons.concat(npcs) : mons.concat(npcs).sort(by);
  };
  G.tab = function (back) {
    var list = this.targets(); if (!list.length) return; var i = list.indexOf(this.p.tgt);
    this.p.tgt = list[back ? (i <= 0 ? list.length - 1 : i - 1) : (i + 1) % list.length];
  };
  G.targetNearest = function (kind) { var list = this.targets(kind); if (!list.length) { this.log(kind === 'npc' ? 'No one is nearby to target.' : 'No monster is nearby to target.', 'sys'); return null; } this.p.tgt = list[0]; return list[0]; };  G.engage = function () {
    var p = this.p;
    if (p.engaged) { p.engaged = false; this.log('You disengage.', 'sys'); return; }
    if (!p.tgt || p.tgt.dead) { this.log('No target selected.', 'sys'); return; }
    if (p.tgt.team !== 'm') { this.log('You can only engage monsters. Press Enter to talk to ' + p.tgt.name + '.', 'sys'); return; }
    p.engaged = true; this.addHate(p.tgt, p, 1); this.log('You engage the ' + p.tgt.name + '.', 'sys');
  };
  G.useTonic = function () {
    var p = this.p; if (p.dead || this.sv.tonics < 1 || p.hp >= p.mhp) return;
    this.sv.tonics--; var h = Math.min(80, p.mhp - p.hp); p.hp += h; this.text(p, '+' + h, '#7f7'); this.log('You use a Herb Tonic and recover ' + h + ' HP.', 'heal');
  };
  G.inCamp = function () { var Z = this.Z; return !!Z.safe || !!(Z.hub && dist(this.p, Z.hub) < Z.hub.r * 1.2); };
  G.inCombat = function () { return this.mons.some(function (m) { return !m.dead && Object.keys(m.hate).length > 0; }); };
  G.changeJob = function (main, sub) {
    if (!this.inCamp()) { this.log('You can only change jobs inside the town.', 'sys'); return false; }
    if (this.inCombat()) { this.log('Not while enemies are chasing you.', 'sys'); return false; }
    if (main === this.sv.main && sub === this.sv.sub) return true;
    if (main === sub) { sub = this.sv.main !== main ? this.sv.main : Object.keys(ED.jobs).filter(function (j) { return j !== main; })[0]; }
    this.sv.main = main; this.sv.sub = sub; this.p.engaged = false; this.p.cast = null; this.p.tp = 0; this.recalc(true); this.trusts.forEach(function (t) { var d = this.tdef(t.tid); this.setTrustLevel(t, d, this.main().lv); }, this);
    this.log('Job set: ' + ED.jobs[main].n + ' ' + this.main().lv + ' / ' + ED.jobs[sub].n + ' ' + this.subLv() + '.', 'sys'); this.persist(); return true;
  };

  /* ---------- enmity and damage ---------- */
  /* effective enmity = lasting hate + volatile burst (the burst from Provoke/Flash decays) */
  G.eh = function (m, id) { return (m.hate[id] || 0) + ((m.vol && m.vol[id]) || 0); };
  G.addHate = function (m, src, n) {
    if (m.team !== 'm' || m.dead) return;
    m.hate[src.id] = (m.hate[src.id] || 0) + n * (src.hm || 1);
  };
  G.hit = function (src, dst, amt, tpGain) {
    if (src.team === 'm' && dst.buffs && dst.buffs.sentinel > this.t) amt *= 0.5;
    if (src.team === 'm' && dst.isPlayer && this.raceIs('anvil')) amt *= 0.96; /* Forge-hardened */
    if (src.isPlayer && src.buffs && src.buffs.weak > this.t) amt *= 0.9; /* Weakened after a defeat */
    amt = Math.max(1, Math.round(amt)); dst.hp -= amt;
    if (dst.asleep > this.t) { dst.asleep = 0; this.log(dst.name + ' wakes up.', 'info'); }
    if (dst.team === 'm') this.addHate(dst, src, amt); else dst.hate = {};
    if (tpGain) { src.tp = Math.min(3000, src.tp + Math.round(tpGain)); dst.tp = Math.min(3000, dst.tp + 30); }
    this.text(dst, amt, dst.team === 'm' ? '#fff' : '#f66'); this.emit('hit', src, dst);
    if (dst.hp <= 0) this.die(dst, src);
    return amt;
  };
  G.die = function (e, killer) {
    e.hp = 0; e.dead = true; e.hate = {}; e.engaged = false; e.cast = null;
    if (e.team === 'm') { this.monDied(e); return; }
    this.log(e.name + ' falls.', 'bad');
    if (e.isPlayer) { this.defeat(); }
  };
  G.defeat = function () {
    var pen = this.sv.embers >= 20 && this.zoneId !== 'town' ? Math.min(200, Math.floor(this.sv.embers * 0.1)) : 0; if (pen) this.sv.embers -= pen; this.log('You black out... and wake at your home point.' + (pen ? ' You lose ' + pen + ' Embers.' : ''), 'bad');
    var self = this; this.mons.forEach(function (m) { if (!m.dead) self.resetMon(m); });
    var p = this.p; p.dead = false; p.hp = p.mhp; p.mp = p.mmp; p.tp = 0; this.goHome(); p.tgt = null; p.engaged = false; p.buffs = { weak: this.t + (pen ? 60 : 0) }; p.cds = {};
    this.trusts = []; this.summonQ = []; this.p.cast = null; this.chain = null; this.burst = null;
  };
  G.monDied = function (m) {
    var d = ED.mons[m.kind], plv = this.main().lv, self = this;
    m.resp = this.t + (d.boss ? 150 : d.nm ? 300 : 45); this.chain = null;
    if (this.p.tgt === m) this.p.engaged = false;
    this.log('The ' + m.name + ' is defeated.', 'win');
    if (plv < ED.maxLv) { var df = m.lvl - plv, fx = df <= -8 ? 0 : df <= -5 ? 0.3 + (df + 7) * 0.1 : df < 0 ? 1 + df * 0.1 : df === 0 ? 1 : Math.min(1.6, 1 + df * 0.2); if (fx > 0) this.gainXp(Math.max(1, Math.round(13 * Math.pow(m.lvl, 0.85) * (d.xpm || 1) * fx))); }
    if (this.questEvent) this.questEvent('kill', m.kind);
    d.drops.forEach(function (dr) { if (Math.random() < dr[1]) self.give(dr[0]); });
    if (d.mats) d.mats.forEach(function (dr) { if (Math.random() < dr[1]) self.give(dr[0]); });
    var emb = Math.max(1, Math.round((3 + m.lvl * 2.4) * (d.emb || 1) * rnd(0.8, 1.25) * (this.raceIs('hearth') ? 1.05 : 1))); this.addEmbers(emb); this.text(m, '+' + emb + ' Embers', '#ffd040'); this.log('You find ' + emb + ' Embers.', 'loot');
    if (d.boss) { this.sv.bossKills++; this.log('Cinderlord Orrath crumbles to embers. Emberfall is quiet.', 'level'); }
    this.persist();
  };
  /* experience goes to the current main job; each job keeps its own level and XP */
  G.gainXp = function (xp) {
    var self = this, j = this.main(); if (j.lv >= ED.maxLv) return;
    j.xp += xp; this.text(this.p, '+' + xp + ' XP', '#c9a0ff'); this.log('You gain ' + xp + ' experience points.', this._lt || 'win');
    while (j.lv < ED.maxLv && j.xp >= ED.xpNeed(j.lv)) {
      var p0 = this.p, o = { hp: p0.mhp, mp: p0.mmp, atk: p0.atk, def: p0.def };
      j.xp -= ED.xpNeed(j.lv); j.lv++; this.recalc(true);
      this.log('You reach level ' + j.lv + '!', 'level');
      this.log('HP +' + (p0.mhp - o.hp) + '   MP +' + (p0.mmp - o.mp) + '   Attack +' + Math.round(p0.atk - o.atk) + '   Defense +' + Math.round(p0.def - o.def) + '   (HP and MP restored)', 'level');
      this.emit('levelup', p0, null, 'LEVEL UP!', { lv: j.lv });
      this.trusts.forEach(function (tr) { self.setTrustLevel(tr, self.tdef(tr.tid), j.lv); self.emit('levelup', tr, null, '', { small: 1 }); });
      Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === self.sv.main && a.lvl === j.lv) self.log('You can now use ' + a.n + (self.sv.known[k] ? '.' : ' once you learn it (buy it in town).'), 'level'); });
    }
    if (j.lv >= ED.maxLv) j.xp = 0;
  };
  G.addEmbers = function (n) { this.sv.embers += n; };
  G.spend = function (n) { if (this.sv.embers < n) return false; this.sv.embers -= n; return true; };
  G.addItem = function (id, n) { if (id === 'tonic') this.sv.tonics += n || 1; else this.sv.inv[id] = (this.sv.inv[id] || 0) + (n || 1); };
  G.count = function (id) { return id === 'tonic' ? this.sv.tonics : (this.sv.inv[id] || 0); };
  /* reading a scroll or manual: needs one of your jobs to be able to use the skill (the level gate is applied when you use it) */
  G.learn = function (id) {
    var a = ED.abil[id], w = ED.ws[id], name = (a || w).n;
    if (this.sv.known[id]) { this.log('You already know ' + name + '.', 'sys'); return false; }
    var ok = a ? (a.job === this.sv.main || a.job === this.sv.sub) : ED.jobs[this.sv.main].ws.indexOf(id) >= 0;
    if (!ok) { this.log('Your jobs cannot use ' + name + ' (' + (a ? ED.jobs[a.job].n : 'a ' + ED.jobs[this.sv.main].n + ' skill') + ' needed).', 'sys'); return false; }
    this.sv.known[id] = 1; this.log('You learn ' + name + '!', 'level'); this.emit('learn', this.p, null, 'Learned ' + name); this.persist(); return true;
  };
  G.useItem = function (id) {
    var it = ED.items[id], p = this.p; if (!it || this.count(id) < 1) return false;
    if (id === 'tonic') { this.useTonic(); return true; }
    if (it.learn) { if (!this.learn(it.learn)) return false; this.sv.inv[id]--; return true; }
    if (it.mp) { if (p.mp >= p.mmp) { this.log('Your MP is already full.', 'sys'); return false; } var m = Math.min(it.mp, p.mmp - p.mp); p.mp += m; this.sv.inv[id]--; this.text(p, '+' + m + ' MP', '#7ab4ff'); this.log('You use an ' + it.n + ' and recover ' + m + ' MP.', 'heal'); return true; }
    return false;
  };
  G.learnAll = function () { var k = this.sv.known; Object.keys(ED.abil).forEach(function (i) { k[i] = 1; }); Object.keys(ED.ws).forEach(function (i) { k[i] = 1; }); };
  G.unlockAll = function () { var tr = this.sv.tr; ED.trusts.forEach(function (t) { tr[t.id] = 1; }); };
  G.give = function (id) {
    var it = ED.items[id], gear = this.sv.gear;
    if (it.use) { this.sv.tonics++; this.log('You find a ' + it.n + '.', 'loot'); return; }
    var pw = function (x) { return x ? (x.def || 0) + (x.atk || 0) + (x.dmg || 0) + (x.hp || 0) / 10 + (x.mp || 0) / 10 : -1; };
    if (pw(it) > pw(ED.items[gear[it.slot]])) { gear[it.slot] = id; this.log('You find ' + it.n + ' and equip it!', 'loot'); this.recalc(false); }
    else this.log('You find ' + it.n + ' (worse than your gear, discarded).', 'loot');
  };

  /* ---------- melee ---------- */
  G.swing = function (a, b) {
    this.emit('swing', a, b); if (a.ranged) this.emit('arrow', a, b);
    if (Math.random() > Math.min(0.99, 0.92 + (a.hitB || 0))) { this.emit('miss', a, b); this.log(a.name + ' misses the ' + b.name + '.', 'info'); this.text(b, 'miss', '#aaa'); a.tp = Math.min(3000, a.tp + 15); return; }
    var base = (a.wdmg + this.ea(a)) * rnd(0.85, 1.15) - this.ed(b) * 0.5, crit = Math.random() < 0.08, sneak = a.buffs.sneak;
    if (sneak) { a.buffs.sneak = 0; crit = true; this.addHate(b, a, 80); }
    if (crit) base *= (sneak ? 2 : 1.5);
    var dmg = this.hit(a, b, base, 33 * a.delay), who = a.isPlayer ? 'You hit' : a.name + ' hits';
    this.log(who + ' the ' + b.name + ' for ' + dmg + (crit ? ' (critical!)' : '') + '.', a.team === 'p' ? 'hit' : 'dmg');
  };
  G.monSwing = function (m, b) {
    this.emit('swing', m, b);
    var d = ED.mons[m.kind], dmg;
    if (Math.random() > Math.max(0.6, 0.9 - (b.evaB || 0))) { this.emit('miss', m, b); this.log('The ' + m.name + ' misses ' + b.name + '.', 'info'); this.text(b, 'miss', '#aaa'); return; }
    if (d.tpMove && m.tp >= 1000) {
      m.tp = 0; var mv = d.tpMove, targets = mv.aoe ? this.party().filter(function (e) { return dist(e, m) < mv.aoe; }) : [b], self = this;
      this.log('The ' + m.name + ' uses ' + mv.n + '!', 'bad'); this.emit('monmove', m, b, mv.n, { aoe: mv.aoe });
      targets.forEach(function (e) {
        var x = (self.ea(m) * mv.mult) * rnd(0.9, 1.1) - self.ed(e) * 0.5; var r = self.hit(m, e, x, 0);
        self.log(e.name + ' takes ' + r + ' damage.', 'dmg');
      });
      return;
    }
    dmg = this.hit(m, b, this.ea(m) * rnd(0.85, 1.15) - this.ed(b) * 0.5, 33 * m.delay);
    b.tp = Math.min(3000, b.tp + 25);
    this.log('The ' + m.name + ' hits ' + (b.isPlayer ? 'you' : b.name) + ' for ' + dmg + '.', b.isPlayer ? 'bad' : 'dmg');
  };

  /* ---------- weapon skills and skillchains ---------- */
  G.useWS = function (src, id, dst) {
    var w = ED.ws[id];
    if (dst && dst.team === 'n') { if (src.isPlayer) this.log('That is not an enemy.', 'sys'); return false; }
    if (src.tp < 1000 || !dst || dst.dead) { if (src.isPlayer) this.log(src.tp < 1000 ? 'Not enough TP.' : 'No target.', 'sys'); return false; }
    if (dist(src, dst) > (src.ranged ? 210 : src.r + dst.r + 14)) { if (src.isPlayer) this.log('Target is too far away.', 'sys'); return false; }
    var tpm = 1 + (src.tp - 1000) / 2000, sneak = src.buffs.sneak, base = (src.wdmg + this.ea(src)) * w.mod * tpm * rnd(0.9, 1.1) - this.ed(dst) * 0.5;
    if (sneak) { src.buffs.sneak = 0; base *= 2; this.addHate(dst, src, 80); }
    var used = src.tp; src.tp = 0;
    var dmg = this.hit(src, dst, base, 0);
    this.log((src.isPlayer ? 'You use ' : src.name + ' uses ') + w.n + ' (' + used + ' TP) on the ' + dst.name + ' for ' + dmg + '.', 'ws');
    this.emit('ws', src, dst, w.n, { prop: w.prop });
    if (dst.dead) return true;
    var c = this.chain;
    if (c && c.mon === dst.id && this.t - c.t <= 5 && this.t - c.t >= 0.4) {
      var key = [c.prop, w.prop].sort().join('+'), nm = ED.chain[key], bonus = Math.round((c.dmg + dmg) * 0.5 + 8 * src.lvl);
      this.hit(src, dst, bonus, 0);
      this.log('SKILLCHAIN: ' + nm + '! ' + bonus + ' bonus damage.', 'chain');
      this.text(dst, nm + ' +' + bonus, '#ffd060'); this.emit('chain', src, dst, nm, { props: [c.prop, w.prop] });
      this.chain = null; this.burst = { mon: dst.id, until: this.t + 6, name: nm };
      if (!dst.dead) this.log('Magic burst window open!', 'chain');
    } else { this.chain = { t: this.t, prop: w.prop, dmg: dmg, mon: dst.id }; }
    return true;
  };

  /* ---------- abilities and spells ---------- */
  G.canUse = function (src, id, dst, lv, quiet) {
    var a = ED.abil[id], self = this, say = function (m) { if (!quiet && src.isPlayer) self.log(m, 'sys'); return false; };
    if (src.dead) return false;
    if (src.cds[id] > this.t) return say(a.n + ' is not ready (' + Math.ceil(src.cds[id] - this.t) + 's).');
    if (src.mp < a.mp) return say('Not enough MP.');
    if (src.cast) return say('Already casting.');
    if (a.t === 'enemy') {
      if (!dst || dst.dead) return say('No target.');
      if (dst.team !== 'm') return say('That is not an enemy.');
      var rng = (a.kind === 'spell') ? 240 : (id === 'steal' || id === 'shieldbash' ? src.r + dst.r + 14 : 260);
      if (dist(src, dst) > rng) return say('Target is out of range.');
    }
    return true;
  };
  G.useAbil = function (src, id, dst) {
    var a = ED.abil[id], lv = src.isPlayer ? this.abilLv(id) : src.lvl;
    if (!lv || !this.canUse(src, id, dst, lv)) return false;
    if (a.t === 'ally') dst = src.selfOnly ? src : this.lowest();
    if (a.cast > 0) { src.cast = { id: id, dst: dst, end: this.t + a.cast, lv: lv, sx: src.x, sy: src.y }; if (src.isPlayer) this.log('You begin casting ' + a.n + '.', 'info'); return true; }
    this.finish(src, id, dst, lv); return true;
  };
  G.lowest = function () { var l = this.party().sort(function (a, b) { return a.hp / a.mhp - b.hp / b.mhp; }); return l[0]; };
  G.finish = function (src, id, dst, lv) {
    var a = ED.abil[id], self = this, nm = src.isPlayer ? 'You' : src.name;
    src.mp -= a.mp; src.cds[id] = this.t + a.cd; this.emit(id, src, dst, a.n);
    if (id === 'provoke' || id === 'flash') {
      var top = 0; for (var k in dst.hate) top = Math.max(top, dst.hate[k]);
      var topEh = 0; for (var k2 in dst.hate) topEh = Math.max(topEh, this.eh(dst, +k2));
      dst.hate[src.id] = Math.max(dst.hate[src.id] || 0, top) + 120; dst.vol = dst.vol || {}; dst.vol[src.id] = Math.max(500, topEh + 100 - dst.hate[src.id]); this.log(nm + ' ' + (id === 'flash' ? (src.isPlayer ? 'flash' : 'flashes') : (src.isPlayer ? 'provoke' : 'provokes')) + ' the ' + dst.name + '!', 'prov'); this.log('The ' + dst.name + ' turns on ' + (src.isPlayer ? 'you' : src.name) + '!', 'prov');
    } else if (id === 'berserk') { src.buffs.berserk = this.t + 30; this.log(nm + ' go' + (src.isPlayer ? '' : 'es') + ' berserk!', 'ws'); this.text(src, 'Berserk', '#f84'); }
    else if (id === 'shieldbash') { dst.stun = this.t + 3; this.addHate(dst, src, 80); this.log(nm + ' slam' + (src.isPlayer ? '' : 's') + ' a shield into the ' + dst.name + '. It is stunned!', 'ws'); this.text(dst, 'Stun', '#ffe060'); }
    else if (id === 'sentinel') { src.buffs.sentinel = this.t + 10; this.log(nm + (src.isPlayer ? ' raise' : ' raises') + ' a guard: damage taken is halved for 10s.', 'ws'); this.text(src, 'Sentinel', '#9fd0ff'); }
    else if (id === 'sneak') { src.buffs.sneak = 1; this.log('Your steps fall silent. Next strike is a sneak attack.', 'ws'); }
    else if (id === 'steal') {
      this.addHate(dst, src, 60);
      if (dst.stolen) this.log('The ' + dst.name + ' has nothing left to steal.', 'info');
      else { dst.stolen = true; if (Math.random() < 0.65) { this.addItem('tonic'); this.log('You steal a Herb Tonic from the ' + dst.name + '!', 'loot'); } else this.log('You fail to steal anything.', 'info'); }
    } else if (a.heal) {
      var amt = Math.min(dst.mhp - dst.hp, Math.round((a.heal[0] + a.heal[1] * lv) * rnd(0.92, 1.08) * ((src.ai || src.tid) === 'tank' ? 0.6 : 1) * (1 + (src.curePct || 0) / 100)));
      dst.hp += amt; this.text(dst, '+' + amt, '#7f7'); this.log(nm + ' cast' + (src.isPlayer ? '' : 's') + ' ' + a.n + ' on ' + (dst.isPlayer ? 'you' : dst.name) + ': +' + amt + ' HP.', 'heal');
      this.mons.forEach(function (m) { if (!m.dead && Object.keys(m.hate).length) self.addHate(m, src, amt * 0.6); });
    } else if (id === 'protect') {
      this.party().forEach(function (e) { e.buffs.protect = self.t + 180; }); this.log(nm + ' cast' + (src.isPlayer ? '' : 's') + ' Protect on the party.', 'heal');
    } else if (a.nuke) {
      if (!dst || dst.dead) return;
      var w = (ED.mons[dst.kind].weak || {})[a.el || id] || 1, b = this.burst, burst = b && b.mon === dst.id && b.until > this.t;
      var d = (12 + 3.5 * lv) * a.nuke * w * rnd(0.92, 1.08) * (1 + (src.mabPct || 0) / 100);
      if (burst) { d *= 1.7; this.burst = null; }
      var r = this.hit(src, dst, d, 0);
      this.log(nm + ' cast' + (src.isPlayer ? '' : 's') + ' ' + a.n + ' on the ' + dst.name + ' for ' + r + (w > 1 ? ' (weak!)' : w < 1 ? ' (resisted)' : '') + '.', 'magic');
      if (burst) { this.emit('burst', src, dst, 'Magic Burst'); this.log('MAGIC BURST! ' + b.name + ' empowers the spell.', 'chain'); this.text(dst, 'BURST', '#ff9040'); }
    } else if (id === 'sleep') {
      dst.asleep = this.t + 20; dst.hate[src.id] = (dst.hate[src.id] || 0) + 20; this.log('The ' + dst.name + ' falls asleep.', 'magic'); this.text(dst, 'Zzz', '#9cf');
    }
  };

  /* ---------- per-frame update ---------- */
  G.step = function (dt, input) {
    this.t += dt; var t = this.t, p = this.p, self = this;
    this.fx = this.fx.filter(function (f) { return t - f.t < 1.1; });
    if (this.burst && this.burst.until < t) this.burst = null;
    var combat = this.inCombat();
    /* player movement */
    if (input && (input.dx || input.dy) && !p.dead) {
      var l = Math.hypot(input.dx, input.dy); p.face = Math.atan2(input.dy, input.dx);
      /* the diagonal is normalised (same speed as a straight walk); each axis is moved and pushed out of walls on its own, so you slide along a wall without jitter */
      p.x += input.dx / l * p.spd * dt; p.x = Math.max(12, Math.min(this.Z.W - 12, p.x)); this.block(p);
      p.y += input.dy / l * p.spd * dt; p.y = Math.max(40, Math.min(this.Z.H - 12, p.y)); this.block(p);
      if (p.cast) { p.cast = null; this.log('Casting interrupted by movement.', 'sys'); }
    }
    if (p.dest && !p.dead) {
      if (input && (input.dx || input.dy)) p.dest = null;
      else if (p.engaged && p.tgt && !p.tgt.dead && dist(p, p.tgt) <= p.r + p.tgt.r + 8) p.dest = null;
      else if (dist(p, p.dest) < 5) p.dest = null;
      else { if (p.cast) { p.cast = null; this.log('Casting interrupted by movement.', 'sys'); } p.face = Math.atan2(p.dest.y - p.y, p.dest.x - p.x); this.moveTo(p, p.dest.x, p.dest.y, 0, dt); }
    }
    if (!p.cast && this.summonQ.length) this.summonQ.length = 0;
    var all = this.party();
    all.forEach(function (e) {
      if (e.hp <= 0) return;
      if (!combat) { e.hp = Math.min(e.mhp, e.hp + e.mhp * 0.025 * dt); e.mp = Math.min(e.mmp, e.mp + e.mmp * 0.025 * dt); if (e.hp > e.mhp - 0.5) e.hp = e.mhp; }
      else e.mp = Math.min(e.mmp, e.mp + 0.4 * dt);
      if (e.refresh) e.mp = Math.min(e.mmp, e.mp + e.refresh * 0.33 * dt);
      for (var b in e.buffs) if (typeof e.buffs[b] === 'number' && e.buffs[b] > 1 && e.buffs[b] < t) e.buffs[b] = 0;
      if (e.cast && t >= e.cast.end) { var c = e.cast; e.cast = null; if (c.id === 'summon') { self.doSummon(c.tid); return; } if (!c.dst || !c.dst.dead || c.id === 'cure') self.finish(e, c.id, c.dst && c.dst.dead && c.id === 'cure' ? self.lowest() : c.dst, c.lv); }
    });
    /* player auto attack */
    if (p.engaged && p.tgt && !p.tgt.dead && !p.dead) {
      if (dist(p, p.tgt) <= p.r + p.tgt.r + 8) {
        p.face = Math.atan2(p.tgt.y - p.y, p.tgt.x - p.x);
        if (!p.cast) { p.sw -= dt; if (p.sw <= 0) { p.sw = p.delay; this.swing(p, p.tgt); } }
      }
    } else if (p.engaged) p.engaged = false;
    this.trusts.forEach(function (tr) { self.trustAI(tr, dt); });
    this.mons.forEach(function (m) { self.monAI(m, dt); });
    this.separate(); this.zoneStep(dt);
    var dfa = Math.atan2(Math.sin(p.face - (this.fa || 0)), Math.cos(p.face - (this.fa || 0))); this.fa = (this.fa || 0) + dfa * Math.min(1, dt * 1.5);
    this.saveT += dt; if (this.saveT > 10) { this.saveT = 0; this.persist(); }
  };
  G.partyTarget = function () {
    var p = this.p; if (p.engaged && p.tgt && !p.tgt.dead) return p.tgt;
    var self = this, best = null;
    this.mons.forEach(function (m) { if (!m.dead && Object.keys(m.hate).length && (!best || dist(m, p) < dist(best, p))) best = m; });
    return best;
  };
  /* keep everyone out of the pond */
  G.block = function (e) {
    var Z = this.Z, rr = 8, i;
    var lk = Z.lakes || (Z.pond ? [Z.pond] : []); for (var q = 0; q < lk.length; q++) { var P = lk[q], a = (e.x - P.x) / P.rx, b = (e.y - P.y) / P.ry, l = Math.hypot(a, b); if (l < 1.0) { if (l < 0.001) { a = 0; b = 1; l = 1; } e.x = P.x + a / l * P.rx * 1.01; e.y = P.y + b / l * P.ry * 1.01; } }
    if (Z.sea && e.isPlayer !== undefined) { var s = Z.sea, lim = s.side === 's' ? e.y - (Z.H - s.depth + 20) : s.side === 'n' ? (s.depth - 20) - e.y : s.side === 'e' ? e.x - (Z.W - s.depth + 20) : (s.depth - 20) - e.x; if (lim > 0) { if (s.side === 's') e.y -= lim; else if (s.side === 'n') e.y += lim; else if (s.side === 'e') e.x -= lim; else e.x += lim; } }
    var S = Z.solids || [];
    for (i = 0; i < S.length; i++) {
      var s = S[i];
      if (s.r !== undefined) { var dx = e.x - s.cx, dy = e.y - s.cy, d = Math.hypot(dx, dy), min = s.r + rr; if (d < min) { if (d < 0.01) { dx = 0; dy = 1; d = 1; } e.x = s.cx + dx / d * min; e.y = s.cy + dy / d * min; } continue; }
      if (e.x > s.x - rr && e.x < s.x + s.w + rr && e.y > s.y - 4 && e.y < s.y + s.h + 4) {
        var l1 = e.x - (s.x - rr), r1 = s.x + s.w + rr - e.x, t1 = e.y - (s.y - 4), b1 = s.y + s.h + 4 - e.y, m = Math.min(l1, r1, t1, b1);
        if (m === l1) e.x = s.x - rr; else if (m === r1) e.x = s.x + s.w + rr; else if (m === t1) e.y = s.y - 4; else e.y = s.y + s.h + 4;
      }
    }
  };
  G.moveTo = function (e, x, y, stop, dt) {
    var d = Math.hypot(x - e.x, y - e.y); if (d <= stop) return;
    var s = Math.min(e.spd * dt, d - stop + 0.01), ox = e.x, oy = e.y, ux = (x - ox) / d, uy = (y - oy) / d;
    e.x = ox + ux * s; e.y = oy + uy * s; this.block(e);
    /* blocked by a wall, a fountain or a pond: slide around it (remember which way worked) */
    if (s > 0.3 && Math.hypot(e.x - ox, e.y - oy) < s * 0.45) { var tries = e.slide ? [e.slide, -e.slide] : [1, -1], k, c, sn, vx, vy; for (k = 0; k < tries.length; k++) for (var a = 0.8; a <= 1.6; a += 0.4) { c = Math.cos(a * tries[k]); sn = Math.sin(a * tries[k]); vx = ux * c - uy * sn; vy = ux * sn + uy * c; e.x = ox + vx * s; e.y = oy + vy * s; this.block(e); if (Math.hypot(e.x - ox, e.y - oy) >= s * 0.6) { e.slide = tries[k]; return; } } e.x = ox; e.y = oy; }
  };
  /* nobody stands inside anybody else: push overlapping bodies apart (the player gives way least) */
  G.separate = function () {
    var self = this, p = this.p, list = this.party().concat(this.npcs, this.mons.filter(function (m) { return !m.dead && Math.abs(m.x - p.x) < 700 && Math.abs(m.y - p.y) < 500; }));
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
      var a = list[i], b = list[j], min = ((a.sr || a.r) + (b.sr || b.r)) * 0.95, dx = a.x - b.x, dy = a.y - b.y;
      if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue;
      var d = Math.hypot(dx, dy); if (d >= min) continue;
      if (d < 0.01) { var an = a.id * 2.399 + b.id; dx = Math.cos(an); dy = Math.sin(an); d = 1; }
      var push = (min - d) * 0.5, ia = a.isPlayer || a.kind === 'boss' ? 0.3 : a.team === 'n' ? 0.1 : 1, ib = b.isPlayer || b.kind === 'boss' ? 0.3 : b.team === 'n' ? 0.1 : 1, ka = push * ia / (ia + ib), kb = push * ib / (ia + ib);
      a.x += dx / d * ka; a.y += dy / d * ka; b.x -= dx / d * kb; b.y -= dy / d * kb;
      [a, b].forEach(function (e) { e.x = Math.max(12, Math.min(self.Z.W - 12, e.x)); e.y = Math.max(40, Math.min(self.Z.H - 12, e.y)); });
    }
    for (var k = 0; k < list.length; k++) this.block(list[k]);
  };
  /* trusts stand in spread-out spots around the target: tank in front, ranged ones in an arc on the party's side */
  var SLOT = { tank: [-0.6, 0], ranger: [0.85, 150], mage: [-0.4, 165], healer: [0.35, 190] };
  G.slot = function (e, tg, dt) {
    var p = this.p, ua = Math.atan2(p.y - tg.y, p.x - tg.x);
    if (e.ua == null) e.ua = ua; else if (Math.hypot(p.x - tg.x, p.y - tg.y) > 3) e.ua += Math.atan2(Math.sin(ua - e.ua), Math.cos(ua - e.ua)) * Math.min(1, dt * 2.5);
    var s = SLOT[e.ai || e.tid] || [0, 150], d = s[1] === 0 ? tg.r + e.r + 4 : s[1], a = e.ua + s[0];
    return { x: tg.x + Math.cos(a) * d, y: tg.y + Math.sin(a) * d };
  };
  G.followSlot = function (e) {
    var i = Math.max(0, this.trusts.indexOf(e)), o = [[-0.7, 54], [0.7, 54], [-1.7, 74], [1.7, 74]][i % 4], a = (this.fa || 0) + Math.PI + o[0];
    return { x: this.p.x + Math.cos(a) * o[1], y: this.p.y + Math.sin(a) * o[1] };
  };
  /* move to a spot; start only when far (trig) and stop when close, so they do not jitter */
  G.goTo = function (e, pos, dt, stop, trig) {
    var d = dist(e, pos); if (d > trig || (e.sm && d > stop)) { this.moveTo(e, pos.x, pos.y, stop, dt); e.sm = dist(e, pos) > stop; } else e.sm = false;
  };
  G.trustAI = function (e, dt) {
    var p = this.p, tg = this.partyTarget(), t = this.t, id = e.ai || e.tid;
    if (e.dead) return;
    e.tgtv = tg; var mdt = e.cast ? 0 : dt;
    if (id === 'healer') {
      if (!e.cast) {
        var low = this.lowest();
        if (low && low.hp / low.mhp < (tg ? 0.65 : 0.85) && this.canUse(e, 'cure', null, 0, true)) this.useAbil(e, 'cure', null);
        else if (tg && !(p.buffs.protect > t) && this.canUse(e, 'protect', null, 0, true)) this.useAbil(e, 'protect', null);
      }
      this.goTo(e, tg ? this.slot(e, tg, dt) : this.followSlot(e), mdt, 6, tg ? 20 : 34); return;
    }
    if (!tg) { this.goTo(e, this.followSlot(e), dt, 6, 34); e.engaged = false; return; }
    if (id === 'mage') {
      if (!e.cast) {
        var b = this.burst, burst = b && b.mon === tg.id, w = ED.mons[tg.kind].weak || {};
        var pick = (w.blizzard || 1) > (w.fire || 1) ? 'blizzard' : 'fire';
        if (!(e.mp < ED.abil[pick].mp) && (burst || e.mp > 18) && this.canUse(e, pick, tg, 0, true)) this.useAbil(e, pick, tg);
      }
      this.goTo(e, this.slot(e, tg, dt), mdt, 6, 20); return;
    }
    var c = this.chain, can = c && c.mon === tg.id && t - c.t > 1.2;
    if (id === 'ranger') {
      this.goTo(e, this.slot(e, tg, dt), dt, 6, 20);
      if (dist(e, tg) <= 200) {
        e.sw -= dt; if (e.sw <= 0) { e.sw = e.delay; this.swing(e, tg); }
        if (e.tp >= 1000 && !tg.dead && (can || e.tp >= 2000)) this.useWS(e, 'pierce', tg);
      }
      return;
    }
    /* tank (Paladin) */
    var top = 0; for (var k in tg.hate) top = Math.max(top, this.eh(tg, +k));
    var vtop = 0; if (tg.vol) for (var vk in tg.vol) vtop = Math.max(vtop, tg.vol[vk]);
    if (this.eh(tg, e.id) < top * 0.9 + 1 && vtop < 60 && this.canUse(e, 'flash', tg, 0, true)) this.useAbil(e, 'flash', tg);
    if (e.hp < e.mhp * 0.55 && this.canUse(e, 'sentinel', null, 0, true)) this.useAbil(e, 'sentinel', null);
    if (e.hp < e.mhp * 0.5 && this.canUse(e, 'cure', null, 0, true)) this.useAbil(e, 'cure', null);
    if (tg.tp >= 800 && ED.mons[tg.kind].tpMove && dist(e, tg) <= e.r + tg.r + 14 && this.canUse(e, 'shieldbash', tg, 0, true)) this.useAbil(e, 'shieldbash', tg);
    this.goTo(e, this.slot(e, tg, dt), mdt, 4, 12);
    if (dist(e, tg) <= e.r + tg.r + 8) {
      e.sw -= dt; if (e.sw <= 0) { e.sw = e.delay; this.swing(e, tg); }
      if (e.tp >= 1000 && !tg.dead && (can || e.tp >= 2000)) this.useWS(e, 'bash', tg);
    }
  };
  G.monAI = function (m, dt) {
    var t = this.t, d = ED.mons[m.kind], self = this;
    if (m.dead) { if (t >= m.resp) { this.resetMon(m); m.lvl = m.lvl; } return; }
    /* far from you and not fighting: asleep (the world is big, so only what is near is simulated) */
    if (!m.hate || !Object.keys(m.hate).length) { if (Math.abs(m.x - this.p.x) > 1700 || Math.abs(m.y - this.p.y) > 1200) return; }
    if (m.asleep > t || m.stun > t) return;
    var party = this.party(), tgt = null, top = 0;
    if (m.vol) Object.keys(m.vol).forEach(function (k) { m.vol[k] = Math.max(0, m.vol[k] - 70 * dt); });
    party.forEach(function (e) { var h = self.eh(m, e.id); if (h > top) { top = h; tgt = e; } });
    m.tgt = tgt;
    Object.keys(m.hate).forEach(function (k) { if (!party.some(function (e) { return e.id == k; })) delete m.hate[k]; });
    if (!tgt) {
      if (m.hp < m.mhp) m.hp = Math.min(m.mhp, m.hp + m.mhp * 0.05 * dt);
      var pl = this.p;
      if (!pl.dead && dist(pl, m) < d.aggro * (this.aggroMul ? this.aggroMul() : 1)) { this.addHate(m, pl, 1); this.log('The ' + m.name + ' notices you!', 'bad'); }
      else if (dist(m, { x: m.hx, y: m.hy }) > 4) this.moveTo(m, m.hx, m.hy, 2, dt);
      return;
    }
    if (dist(m, { x: m.hx, y: m.hy }) > 800) { this.resetMon(m); this.log('The ' + m.name + ' loses interest.', 'info'); return; }
    var rng = m.r + tgt.r + 6;
    if (dist(m, tgt) > rng) this.moveTo(m, tgt.x, tgt.y, rng - 2, dt);
    else { m.sw -= dt; if (m.sw <= 0) { m.sw = m.delay; this.monSwing(m, tgt); } }
  };

  /* ---------- save ---------- */
  G.persist = function () { try { if (typeof localStorage !== 'undefined') this.sv.v = 7; localStorage.setItem('emberfall_save_v4', JSON.stringify(this.sv)); } catch (e) { } };
  /* v1 and v2 saves have the same shape; read once, written back as v3 on the next autosave */
  Game.load = function () { try { var s = localStorage.getItem('emberfall_save_v4') || localStorage.getItem('emberfall_save_v3') || localStorage.getItem('emberfall_save_v2') || localStorage.getItem('emberfall_save_v1'); var o = s ? JSON.parse(s) : null; if (o && (!o.jobs || !ED.jobs[o.main] || !ED.jobs[o.sub])) return null; return o; } catch (e) { return null; } };

  var out = { Game: Game, ED: ED };
  if (typeof module !== 'undefined') { module.exports = out; require('./world.js'); require('./data5.js'); require('./jobs5.js'); require('./races.js'); require('./zones.js'); require('./zonedefs.js'); require('./town.js'); require('./items.js'); require('./quests.js'); require('./gear.js'); require('./guide.js'); require('./world5.js'); require('./combat5.js'); require('./gear5.js'); require('./slots.js'); require('./quests5.js'); require('./story5.js'); require('./side5.js'); require('./crafting5.js'); } else window.Emberfall = out;
})();
