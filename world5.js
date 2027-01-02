/* Emberfall Tales v5 - the living world: day and night, weather, Ember Shrines (attune, rest, home, warp), Hearth Recall, the stridebird mount.
   Extends the Game from core.js. Loads after zones and quests; works in node (for the tests) and in the browser. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype;
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------- the world map: where each area sits on the parchment (1000 x 620) ---------- */
  ED.world = {
    brindle: { x: 200, y: 16, w: 180, h: 84, shape: 'farm' }, stonehollow: { x: 410, y: 16, w: 100, h: 60, shape: 'cave', zone: 'stonehollow_1', floors: 3 }, vaults: { x: 545, y: 16, w: 100, h: 60, shape: 'vault', zone: 'vaults_1', floors: 4 }, hoarspire: { x: 790, y: 16, w: 190, h: 118, shape: 'snow' },
    whisper: { x: 190, y: 124, w: 190, h: 88, shape: 'forest' }, scorch: { x: 410, y: 124, w: 190, h: 88, shape: 'ash' }, mirewatch: { x: 630, y: 124, w: 150, h: 88, shape: 'swamp' }, moonwell: { x: 60, y: 130, w: 70, h: 56, shape: 'moon' },
    town: { x: 250, y: 236, w: 110, h: 80, shape: 'town' }, ashen: { x: 410, y: 236, w: 190, h: 88, shape: 'desert' }, saltglass: { x: 630, y: 236, w: 150, h: 70, shape: 'coast' }, hollow: { x: 800, y: 150, w: 180, h: 100, shape: 'crown' },
    ashfield: { x: 100, y: 340, w: 270, h: 76, shape: 'plain' }, duskroot: { x: 410, y: 340, w: 190, h: 88, shape: 'jungle' }, mirrorsalt: { x: 630, y: 322, w: 150, h: 70, shape: 'salt' }, citadel: { x: 805, y: 268, w: 170, h: 84, shape: 'citadel', zone: 'citadel_1', floors: 6 },
    skyreach: { x: 410, y: 444, w: 190, h: 88, shape: 'snow' }, drowned: { x: 630, y: 408, w: 150, h: 76, shape: 'swamp' }
  };
  /* the world-map key of a zone (dungeon floors belong to their dungeon) */
  ED.worldOf = function (zid) { var d = ED.zoneDefs[zid]; return d && d.parent ? d.parent : zid; };
  ED.zoneOfWorld = function (w) { return ED.world[w] && ED.world[w].zone ? ED.world[w].zone : w; };

  /* ---------- day and night: 24 minutes of play is one day ---------- */
  ED.phase = function (clock) { var h = clock / 60; return h >= 20 || h < 5 ? 'night' : h < 7 ? 'dawn' : h < 18 ? 'day' : 'dusk'; };
  ED.clockText = function (clock) { var h = Math.floor(clock / 60) % 24, m = Math.floor(clock % 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };
  G.isNight = function () { return ED.phase(this.sv.clock) === 'night'; };
  ED.isDay = function () { return ED.curGame ? !ED.curGame.isNight() : true; };
  G.clockTick = function (dt) {
    if (this.clockPause || this.Z.dungeon) return; var before = ED.phase(this.sv.clock), night = before === 'night';
    this.sv.clock = (this.sv.clock + dt * 1) % 1440; var ph = ED.phase(this.sv.clock); this.phase = ph;
    if ((ph === 'night') !== night && !this.inCombat()) this.spawnAll(); /* night and day monsters swap at dusk and dawn */
    if (ph !== before && !this.inCombat()) this.log(ph === 'night' ? 'Night falls over ' + this.Z.name + '.' : ph === 'dawn' ? 'The sky grows pale: dawn.' : ph === 'dusk' ? 'The light turns gold: dusk.' : 'Morning has come.', 'sys');
  };
  /* sleeping at an inn skips to morning */
  G.sleepToMorning = function () { this.sv.clock = 6 * 60; this.phase = ED.phase(this.sv.clock); };
  var baseSpawn = G.spawnAll;
  G.spawnAll = function () {
    var self = this, night = this.isNight(); this.mons = [];
    (this.Z.mobs || []).forEach(function (mb) { var d = ED.mons[mb.kind]; if (!d || (d.night && !night) || (d.day && night && !self.Z.dungeon)) return; (mb.spots || []).forEach(function (s) { var m = self.newMon(mb.kind, s[0], s[1], mb.lv); if (mb.nm) m.nm = 1; self.mons.push(m); }); });
  };

  /* ---------- weather: each zone has a short list; it changes every 4 to 8 minutes ---------- */
  var WEL = { rain: 'thunder', drizzle: 'thunder', storm: 'thunder', ashfall: 'fire', heat: 'fire', haze: 'fire', blizzard: 'blizzard', flurry: 'blizzard', sandstorm: 'stone', wind: 'gale' };
  ED.weatherElement = function (k) { return WEL[k] || null; };
  G.weatherTick = function () {
    var Z = this.Z, w = this.weather; if (w && w.zone === Z.id && this.t < w.until) return; var list = Z.weather && Z.weather.length ? Z.weather : ['clear'];
    this.weather = { zone: Z.id, kind: Z.dungeon ? 'none' : list[Math.floor(Math.random() * list.length)], until: this.t + 240 + Math.random() * 240 };
  };
  /* rain, fog and mist make monsters notice you from less far away */
  G.aggroMul = function () { var k = this.weather && this.weather.kind; return k === 'fog' || k === 'mist' || k === 'rain' || k === 'drizzle' || k === 'sandstorm' || k === 'blizzard' ? 0.66 : 1; };

  /* ---------- Ember Shrines: touch to attune; then rest and save, set home, warp ---------- */
  G.shrineNear = function () { var s = this.Z.shrine; return s && dist(this.p, s) < 90 ? s : null; };
  G.attune = function (s) { s = s || this.shrineNear(); if (!s) return false; if (this.sv.shrines[s.id]) return false; this.sv.shrines[s.id] = 1; this.log('Ember Shrine attuned: ' + s.name + '. You can warp here from any shrine.', 'quest'); this.emit('shrine', this.p, null, s.name); this.persist(); return true; };
  G.shrineList = function () { var self = this; return Object.keys(this.sv.shrines).filter(function (k) { return self.sv.shrines[k] && ED.zones[k] && ED.zones[k].shrine; }).map(function (k) { var Z = ED.zones[k]; return { id: k, name: Z.shrine.name, zone: Z.name, fee: self.warpFee(self.zoneId, k) }; }); };
  G.warpFee = function (from, to) { if (from === to) return 0; var path = ED.zonePath ? ED.zonePath(from, to) : null; return 20 + 10 * (path ? path.length : 6); };
  /* rest at the shrine: full HP and MP, the game is saved, the night can be slept through */
  G.shrineRest = function (skipNight) { var s = this.shrineNear(); if (!s) return false; var p = this.p; p.hp = p.mhp; p.mp = p.mmp; this.trusts.forEach(function (t) { t.hp = t.mhp; t.mp = t.mmp; }); if (skipNight && this.isNight()) this.sleepToMorning(); this.log('You rest by the Ember Shrine. HP and MP are restored, and your game is saved.', 'heal'); this.persist(); return true; };
  G.setHome = function () { var s = this.shrineNear(); if (!s) return false; this.sv.home = s.id; this.log('Home point set: ' + s.name + '. If you fall in battle, you wake here.', 'quest'); this.persist(); return true; };
  /* warping and recall take a 3 to 5 second channel that moving, fighting or being hit cancels */
  G.startWarp = function (to, fee, secs, free) {
    var p = this.p; if (p.dead) return false; if (this.inCombat()) { this.log('You cannot do that while enemies are chasing you.', 'sys'); return false; }
    if (!ED.zones[to] || !ED.zones[to].shrine) return false; if (!free && this.sv.embers < fee) { this.log('Not enough Embers (' + fee + ').', 'sys'); return false; }
    this.warping = { to: to, fee: free ? 0 : fee, end: this.t + secs, x: p.x, y: p.y, zone: this.zoneId }; this.log('The Ember Shrine light gathers around you...', 'sys'); return true;
  };
  G.warp = function (to) { if (!this.shrineNear() && !this.Z.safe) { this.log('Warping works from an Ember Shrine.', 'sys'); return false; } if (!this.sv.shrines[to]) return false; return this.startWarp(to, this.warpFee(this.zoneId, to), 3, false); };
  /* Hearth Recall: free trip to your home point, 5 s channel, 10 minute recharge (from level 5) */
  G.recall = function () {
    if (this.main().lv < 5) { this.log('Hearth Recall is learned at level 5.', 'sys'); return false; }
    if ((this.sv.recallAt || 0) > this.t) { this.log('Hearth Recall is not ready (' + Math.ceil(this.sv.recallAt - this.t) + 's).', 'sys'); return false; }
    var home = this.sv.home && ED.zones[this.sv.home] && ED.zones[this.sv.home].shrine ? this.sv.home : 'town'; return this.startWarp(home, 0, 5, true) ? (this.warping.recall = 1, true) : false;
  };
  G.warpTick = function () {
    var w = this.warping, p = this.p; if (!w) return;
    if (p.dead || this.inCombat() || Math.hypot(p.x - w.x, p.y - w.y) > 14 || this.zoneId !== w.zone) { this.warping = null; this.log('The warp fades.', 'sys'); return; }
    if (this.t >= w.end) {
      this.warping = null; if (w.fee && !this.spend(w.fee)) return; if (w.recall) this.sv.recallAt = this.t + 600;
      var Z = ED.zones[w.to], sx = Z.shrine.x, sy = Z.shrine.y + 70; this.setZone(w.to, sx, sy); this.sv.shrines[w.to] = 1; this.p.tgt = null; this.emit('warp', this.p, null, Z.name);
    }
  };
  /* where you wake after a defeat: your home point */
  G.goHome = function () { var id = this.sv.home && ED.zones[this.sv.home] && ED.zones[this.sv.home].shrine ? this.sv.home : 'town', Z = ED.zones[id]; this.setZone(id, Z.shrine.x, Z.shrine.y + 70); };

  /* ---------- the stridebird: +40% on foot outdoors, +15% more on roads ---------- */
  ED.onRoad = function (Z, x, y) { var P = Z.paths || []; for (var k = 0; k < P.length; k++) for (var i = 0; i < P[k].length - 1; i++) { var a = P[k][i], b = P[k][i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < (k === 0 ? 17 : 13)) return true; } return false; };
  G.toggleMount = function () {
    var p = this.p; if (p.mounted) { p.mounted = false; this.log('You dismount.', 'sys'); return true; }
    if (!this.sv.mount) { this.log('You do not have a stridebird yet. Ask Tinker at Tobin\'s Camp.', 'sys'); return false; }
    if (this.Z.safe || this.Z.dungeon || this.inCombat() || p.engaged) { this.log('You cannot ride here.', 'sys'); return false; }
    p.mounted = true; this.log('You climb onto your stridebird.', 'sys'); return true;
  };
  G.raceIs = function (id) { return (this.sv.ch || {}).race === id; };
  G.speedTick = function () { var p = this.p; if (!this.sv.mount && this.main().lv >= 10) { this.sv.mount = 1; this.log('A stridebird has taken to you. Press R to ride (outdoors only).', 'quest'); } if (p.mounted && (this.Z.safe || this.Z.dungeon || p.engaged || this.inCombat())) p.mounted = false; var base = 140 * (p.mounted ? 1.4 : 1) * (this.Z.paths && this.Z.paths.length && !this.Z.dungeon && ED.onRoad(this.Z, p.x, p.y) ? 1.15 : 1); p.spd = base * (p.buffs && p.buffs.flee > this.t ? 1.3 : 1) * (this.raceIs('bracken') && /forest|jungle|farm|wood/.test(this.Z.biome || '') ? 1.08 : 1); };
  /* the town's own shrine, beside the plaza well */
  if (!ED.zones.town.shrine) { ED.zones.town.shrine = { id: 'town', x: 840, y: 805, name: 'Emberfall Ember Shrine' }; (ED.zones.town.landmarks = ED.zones.town.landmarks || []).push({ k: 'shrine2', x: 840, y: 805, label: 'Emberfall Ember Shrine', id: 'shrine' }); }
  /* Gullen: Tide-calm, a little extra MP while resting near water */
  G.tideCalm = function (dt) { var p = this.p, Z = this.Z; if (!this.raceIs('gullen') || p.dead || p.engaged || this.inCombat() || p.mp >= p.mmp) return; var near = (Z.lakes || []).some(function (L) { return Math.hypot((p.x - L.x) / (L.rx + 250), (p.y - L.y) / (L.ry + 250)) < 1; }) || (Z.sea && true && (Z.sea.side === 's' ? p.y > Z.H - Z.sea.depth - 250 : Z.sea.side === 'n' ? p.y < Z.sea.depth + 250 : Z.sea.side === 'e' ? p.x > Z.W - Z.sea.depth - 250 : p.x < Z.sea.depth + 250)); if (near) p.mp = Math.min(p.mmp, p.mp + 0.6 * dt); };
  var baseStep = G.step;
  G.step = function (dt, input) { ED.curGame = this; if (!this.clockPause && !this.noSave) this.sv.playSec = (this.sv.playSec || 0) + dt; if (this.savedFlash > 0) this.savedFlash -= dt; if (!this.sv.shrines) this.sv.shrines = {}; this.clockTick(dt); this.weatherTick(); this.speedTick(); baseStep.call(this, dt, input); this.warpTick(); this.tideCalm(dt); if (this.Z.shrine && !this.sv.shrines[this.Z.shrine.id] && dist(this.p, this.Z.shrine) < 90) this.attune(this.Z.shrine); };
  /* the bird and the clock and the weather are part of the save already (sv.clock, sv.mount); nothing else to migrate */
})();
