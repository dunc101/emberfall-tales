/* Emberfall Tales v5 - the effect engine for the new abilities and spells (jobs5.js), stat mods, song slots, Brawler Focus, damage over time,
   weather-boosted spells, job unlocks. Extends the Game. Loads after world5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------- mods: timed stat changes on any unit; positive p helps the unit, negative p hurts it ---------- */
  G.modv = function (e, s) { var m = e.mods, t = this.t, sum = 0; if (!m) return 0; for (var k in m) { var o = m[k]; if (o.s === s && o.until > t) sum += o.p; } return sum; };
  G.addMod = function (e, key, s, p, d) { (e.mods = e.mods || {})[key] = { s: s, p: p, until: this.t + d }; };
  var baseEa = G.ea, baseEd = G.ed, baseHit = G.hit;
  G.ea = function (e) { var a = baseEa.call(this, e), p = this.modv(e, 'atk'); return p ? a * Math.max(0.2, 1 + p / 100) : a; };
  G.ed = function (e) { var d = baseEd.call(this, e), p = this.modv(e, 'def'); return p ? d * Math.max(0.2, 1 + p / 100) : d; };
  /* damage taken: the dr mod, Hearthborn-style song and the weather boost for the player's spells */
  G.hit = function (src, dst, amt, tp) {
    var dr = this.modv(dst, 'dr'); if (dr) amt *= Math.max(0.2, 1 - dr / 100);
    if (this._wx && src.isPlayer) amt *= this._wx;
    return baseHit.call(this, src, dst, amt, tp);
  };
  /* +10% when the spell's element matches the weather of the zone (rain and thunder, ashfall and fire, ...) */
  G.weatherBoost = function (el) { var w = this.weather && this.weather.kind; return w && el && ED.weatherElement && ED.weatherElement(w) === el ? 1.1 : 1; };
  var baseFinish = G.finish;
  G.finish = function (src, id, dst, lv) {
    var a = ED.abil[id]; if (a && a.eff) return this.runFx(src, id, dst, lv);
    this._wx = a && a.nuke ? this.weatherBoost(a.el || id) : 1; try { return baseFinish.call(this, src, id, dst, lv); } finally { this._wx = 1; }
  };
  G.magicDmg = function (src, lv, m, el, dst) {
    var w = (ED.mons[dst.kind] && ED.mons[dst.kind].weak || {})[el] || 1, b = this.burst, burst = b && b.mon === dst.id && b.until > this.t;
    var d = (12 + 3.5 * lv) * m * w * rnd(0.92, 1.08) * (1 + ((src.mabPct || 0) + this.modv(src, 'mab')) / 100) * this.weatherBoost(el);
    if (burst) { d *= 1.7; this.burst = null; this.emit('burst', src, dst, 'Magic Burst'); this.text(dst, 'BURST', '#ff9040'); }
    return { d: d, w: w, burst: burst };
  };
  G.near = function (c, r) { return this.mons.filter(function (m) { return !m.dead && dist(m, c) <= r; }); };
  G.runFx = function (src, id, dst, lv) {
    var a = ED.abil[id], self = this, nm = src.isPlayer ? 'You' : src.name, log = [], fxs = a.eff, t = this.t;
    src.mp -= a.mp; src.cds[id] = t + a.cd; this.emit(id, src, dst, a.n);
    if (a.t === 'ally') dst = dst && !dst.dead ? dst : this.lowest();
    var tgt = a.t === 'enemy' ? dst : null; if (a.t === 'enemy' && (!dst || dst.dead)) return;
    fxs.forEach(function (f) {
      var list;
      switch (f.k) {
        case 'dmg': list = f.aoe ? self.near(tgt, f.aoe) : [tgt]; list.forEach(function (m) { var r = self.magicDmg(src, lv, f.m, f.el || id, m), n = self.hit(src, m, r.d, 0); log.push(n); self.addHate(m, src, n * 0.4); if (r.burst) self.log('MAGIC BURST!', 'chain'); }); self.log(nm + ' cast' + (src.isPlayer ? '' : 's') + ' ' + a.n + (list.length > 1 ? ' on ' + list.length + ' enemies' : ' on the ' + tgt.name) + ' for ' + log.join('/') + '.', 'magic'); break;
        case 'pdmg': list = f.aoe ? self.near(tgt, f.aoe) : [tgt]; list.forEach(function (m) { var x = ((src.wdmg || 4) + self.ea(src)) * f.m * rnd(0.9, 1.1) - self.ed(m) * 0.5, n = self.hit(src, m, x, 20); log.push(n); self.addHate(m, src, n * 0.3); }); self.log(nm + (src.isPlayer ? ' use ' : ' uses ') + a.n + ' for ' + log.join('/') + '.', 'ws'); break;
        case 'finisher': var st = src.focus || 0, x2 = ((src.wdmg || 4) + self.ea(src)) * (f.m + f.per * st) * rnd(0.9, 1.1) - self.ed(tgt) * 0.5, n2 = self.hit(src, tgt, x2, 30); src.focus = 0; self.addHate(tgt, src, n2 * 0.3); self.log(nm + (src.isPlayer ? ' spend ' : ' spends ') + st + ' Focus on ' + a.n + ': ' + n2 + ' damage.', 'ws'); break;
        case 'focus': src.focus = Math.min(5, (src.focus || 0) + f.n); if (src.isPlayer) self.text(src, 'Focus ' + src.focus, '#ffcf60'); break;
        case 'heal': list = f.party ? self.party() : [f.pct || a.t === 'self' ? src : dst]; list.forEach(function (e) { var amt = f.pct ? Math.round(e.mhp * f.pct / 100) : Math.round((f.v[0] + f.v[1] * lv) * rnd(0.92, 1.08) * (1 + (src.curePct || 0) / 100)); amt = Math.max(0, Math.min(e.mhp - e.hp, amt)); e.hp += amt; self.text(e, '+' + amt, '#7f7'); if (e === list[0]) self.log(nm + (src.isPlayer ? ' cast ' : ' casts ') + a.n + ': +' + amt + ' HP' + (list.length > 1 ? ' to the party' : '') + '.', 'heal'); self.mons.forEach(function (m) { if (!m.dead && Object.keys(m.hate).length) self.addHate(m, src, amt * 0.5); }); }); break;
        case 'buff': list = f.to === 'party' ? self.party() : [src]; list.forEach(function (e) { self.addMod(e, id + ':' + f.s, f.s, f.p, f.d); if (e.isPlayer) self.text(e, a.n, '#9fd0ff'); }); self.log(nm + (src.isPlayer ? ' use ' : ' uses ') + a.n + '.', 'ws'); break;
        case 'debuff': list = f.aoe ? self.near(tgt, f.aoe) : [tgt]; list.forEach(function (m) { self.addMod(m, id + ':' + f.s, f.s, -f.p, f.d); self.addHate(m, src, 20); self.text(m, f.s + ' down', '#c8a0ff'); }); self.log(nm + (src.isPlayer ? ' use ' : ' uses ') + a.n + ' on ' + list.length + ' enemy(ies).', 'ws'); break;
        case 'dot': list = f.aoe ? self.near(tgt, f.aoe) : [tgt]; list.forEach(function (m) { m.dots = (m.dots || []).filter(function (d) { return d.id !== id; }); m.dots.push({ id: id, per: (12 + 3.5 * lv) * f.m, until: t + f.d, next: t + 2, src: src }); self.addHate(m, src, 20); self.text(m, 'Poison', '#9a5'); }); self.log(nm + (src.isPlayer ? ' afflict ' : ' afflicts ') + list.length + ' enemy(ies) with ' + a.n + '.', 'magic'); break;
        case 'stun': tgt.stun = t + f.d; self.addHate(tgt, src, 80); self.text(tgt, 'Stun', '#ffe060'); break;
        case 'sleep': list = f.aoe ? self.near(tgt, f.aoe) : [tgt]; list.forEach(function (m) { m.asleep = t + f.d; m.hate[src.id] = (m.hate[src.id] || 0) + 20; self.text(m, 'Zzz', '#9cf'); }); self.log(list.length + ' enemy(ies) fall asleep.', 'magic'); break;
        case 'hate': if (!tgt) { self.near(src, 320).forEach(function (m) { if (Object.keys(m.hate).length) self.addHate(m, src, f.v); }); } else if (f.v >= 0) self.addHate(tgt, src, f.v); else { tgt.hate[src.id] = (tgt.hate[src.id] || 0) * 0.1; if (tgt.vol) tgt.vol[src.id] = 0; self.log(nm + ' slip' + (src.isPlayer ? '' : 's') + ' out of the ' + tgt.name + '\'s mind.', 'prov'); } break;
        case 'drain': var r3 = self.magicDmg(src, lv, f.m, 'dark', tgt), n3 = self.hit(src, tgt, r3.d, 0); src.hp = Math.min(src.mhp, src.hp + Math.round(n3 * 0.5)); self.log(nm + (src.isPlayer ? ' drain ' : ' drains ') + n3 + ' HP from the ' + tgt.name + '.', 'magic'); break;
        case 'mpdrain': src.mp = Math.min(src.mmp, src.mp + f.v); self.text(src, '+' + f.v + ' MP', '#8cf'); break;
        case 'embers': var em = Math.round((5 + (tgt.lvl || 1) * 1.5) * f.v); self.addEmbers(em); self.text(src, '+' + em + ' Embers', '#ffd040'); break;
        case 'cleanse': self.party().forEach(function (e) { for (var k in (e.mods || {})) if (e.mods[k].p < 0) delete e.mods[k]; }); self.log('The party is cleansed.', 'heal'); break;
        case 'song': src.songs = (src.songs || []).filter(function (s) { return s !== id; }); src.songs.push(id); var slots = ED.songSlots(lv);
          while (src.songs.length > slots) { var old = src.songs.shift(); self.party().forEach(function (e) { for (var k in (e.mods || {})) if (k.indexOf('song:' + old + ':') === 0) delete e.mods[k]; }); self.log('An older song fades (' + slots + ' song slots).', 'sys'); }
          f.mods.forEach(function (m) { self.party().forEach(function (e) { self.addMod(e, 'song:' + id + ':' + m.s, m.s, m.p, f.d); }); }); self.log(nm + (src.isPlayer ? ' sing ' : ' sings ') + a.n + '.', 'ws'); break;
      }
    });
  };
  /* regen, refresh and damage over time tick twice a second */
  var prevStep = G.step;
  G.step = function (dt, input) {
    this.modAcc = (this.modAcc || 0) + dt;
    if (this.modAcc >= 0.5) { var d2 = this.modAcc; this.modAcc = 0; this.modTick(d2); }
    return prevStep.call(this, dt, input);
  };
  G.modTick = function (dt) {
    var self = this, t = this.t;
    this.party().forEach(function (e) { var rg = self.modv(e, 'regen'), rf = self.modv(e, 'refresh'); if (rg > 0 && e.hp < e.mhp) e.hp = Math.min(e.mhp, e.hp + e.mhp * rg / 100 * dt / 3); if (rf > 0 && e.mmp && e.mp < e.mmp) e.mp = Math.min(e.mmp, e.mp + e.mmp * rf / 100 * dt / 3); });
    this.mons.forEach(function (m) { if (m.dead || !m.dots || !m.dots.length) return; m.dots = m.dots.filter(function (d) { if (d.until <= t) return false; if (t >= d.next) { d.next = t + 2; var n = self.hit(d.src, m, d.per * rnd(0.9, 1.1), 0); self.text(m, n, '#9a5'); if (m.hp <= 0 && self.checkDeath) self.checkDeath(m, d.src); } return true; }); });
  };
  /* ---------- jobs won in the story ---------- */
  G.jobOpen = function (j) { return ED.jobOpen(j) || !!(this.sv.flags && this.sv.flags['job_' + j]); };
  G.unlockJob = function (j) {
    if (!ED.jobs[j]) return false; var fl = this.sv.flags = this.sv.flags || {}; if (fl['job_' + j]) return false; fl['job_' + j] = 1; var k = this.sv.known, n = this;
    (ED.jobStarter[j] || []).forEach(function (s) { k[s] = 1; }); ED.jobs[j].ws.forEach(function (w) { if (ED.ws[w] && ED.ws[w].lvl <= 1) k[w] = 1; });
    this.log('You can now take the ' + ED.jobs[j].n + ' job! Change jobs in town.', 'quest'); this.persist(); return true;
  };
  var baseChange = G.changeJob;
  G.changeJob = function (main, sub) {
    if (!this.jobOpen(main)) { this.log('The ' + ED.jobs[main].n + ' job is not yours yet. ' + (ED.jobUnlock[main] || ''), 'sys'); return false; }
    if (sub && !this.jobOpen(sub)) sub = this.sv.sub !== main && this.jobOpen(this.sv.sub) ? this.sv.sub : 'WHM';
    return baseChange.call(this, main, sub);
  };
  var baseUnlock = G.unlockAll;
  G.unlockAll = function () { baseUnlock.call(this); var self = this; Object.keys(ED.jobUnlock).forEach(function (j) { self.unlockJob(j); }); };
  var baseLearn = G.learnAll;
  G.learnAll = function () { baseLearn.call(this); this.sv.known = this.sv.known || {}; var k = this.sv.known; Object.keys(ED.abil).forEach(function (i) { k[i] = 1; }); Object.keys(ED.ws).forEach(function (i) { k[i] = 1; }); };
})();
