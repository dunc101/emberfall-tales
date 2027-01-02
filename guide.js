/* Emberfall Tales - the guide: which quest is tracked, where its target is, and which exit leads there. Extends the Game from core.js. Loads after gear.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, Q = ED.quests, I = ED.items;

  /* ---------- the world map: where each area sits on the parchment (x, y, w, h on a 1000x600 sheet) and how it is drawn ---------- */
  ED.world = {
    whisper: { x: 250, y: 30, w: 330, h: 170, shape: 'forest' },
    scorch: { x: 640, y: 50, w: 320, h: 190, shape: 'ash' },
    town: { x: 330, y: 250, w: 250, h: 190, shape: 'town' },
    ashfield: { x: 190, y: 470, w: 480, h: 110, shape: 'plain' }
  };
  /* the zone graph: every exit is an edge (from a zone, through a line, to another zone) */
  ED.exitsOf = function (zid) { return (ED.zones[zid].lines || []).map(function (l) { return { from: zid, to: l.to, line: l }; }); };
  /* fewest exits from one zone to another: a list of { from, to, line } steps, [] if already there, null if no way */
  ED.zonePath = function (from, to) {
    if (from === to) return []; var seen = {}, q = [[from, []]]; seen[from] = 1;
    while (q.length) { var c = q.shift(); var ex = ED.exitsOf(c[0]); for (var i = 0; i < ex.length; i++) { var e = ex[i]; if (seen[e.to]) continue; if (e.line && e.line.tag === 'short' && e.line.req && ED.curGame && !(ED.curGame.sv.quests[e.line.req] && ED.curGame.sv.quests[e.line.req].done)) continue; seen[e.to] = 1; var p = c[1].concat([e]); if (e.to === to) return p; q.push([e.to, p]); } }
    return null;
  };

  /* ---------- where things are ---------- */
  function npcHome(id) { var out = null; Object.keys(ED.zones).forEach(function (z) { (ED.zones[z].npcs || []).forEach(function (n) { if (n.id === id) out = { zone: z, x: n.x, y: n.y, name: n.name }; }); }); return out; }
  ED.npcHome = npcHome;
  /* zones (and spots) where a monster lives */
  function monSpots(kind) { var out = []; Object.keys(ED.zones).forEach(function (z) { (ED.zones[z].mobs || []).forEach(function (mb) { if (mb.kind === kind) out.push({ zone: z, spots: mb.spots || [] }); }); }); return out; }
  /* where an item can be had: gather spots, monster drops, or a shop */
  function itemSources(item) {
    var out = [];
    Object.keys(ED.zones).forEach(function (z) {
      (ED.zones[z].gather || []).forEach(function (s) { if (s.item === item) out.push({ zone: z, x: s.x, y: s.y, label: s.label || I[item].n }); });
      (ED.zones[z].mobs || []).forEach(function (mb) { var d = ED.mons[mb.kind]; if (!d) return; var has = (d.mats || []).concat(d.drops || []).some(function (m) { return m[0] === item; }); if (has && mb.spots && mb.spots.length) out.push({ zone: z, spots: mb.spots, label: d.n }); });
    });
    Object.keys(ED.shops).forEach(function (sid) { if (ED.shops[sid].items[item]) Object.keys(ED.zones).forEach(function (z) { (ED.zones[z].npcs || []).forEach(function (n) { if (n.shop === sid) out.push({ zone: z, x: n.x, y: n.y, label: n.name }); }); }); });
    return out;
  }
  function nearestSpot(spots, from) { var best = null, bd = 1e9; spots.forEach(function (s) { var d = Math.hypot(s[0] - from.x, s[1] - from.y); if (d < bd) { bd = d; best = s; } }); return best || spots[0]; }

  /* ---------- tracking ---------- */
  G.trackedId = function () { var id = this.sv.track; return id && Q[id] && this.sv.quests[id] && !this.sv.quests[id].done ? id : null; };
  G.setTrack = function (id) {
    if (id && (!Q[id] || !this.sv.quests[id] || this.sv.quests[id].done)) return false;
    this.sv.track = id || null; this.log(id ? 'Now tracking: ' + Q[id].n : 'Stopped tracking.', 'quest'); this.persist(); return true;
  };
  /* the step's target as { zone, x, y, r, label } (x, y may be the middle of a monster area) */
  G.stepTarget = function (id) {
    var st = this.qStep(id); if (!st) return null; var from = { x: this.p.x, y: this.p.y }, here = this.zoneId, self = this;
    function cand(list) { var best = null, bp = 1e9; list.forEach(function (c) { var path = ED.zonePath(here, c.zone); if (!path) return; var cost = path.length * 10000 + (c.zone === here ? Math.hypot((c.x != null ? c.x : c.spots[0][0]) - from.x, (c.y != null ? c.y : c.spots[0][1]) - from.y) : 0); if (cost < bp) { bp = cost; best = c; } }); return best; }
    if (st.t === 'talk' || st.t === 'deliver') {
      var h = npcHome(st.npc); if (!h) return null; if (h.zone === here) { var live = this.npcs.filter(function (n) { return n.npcId === st.npc; })[0]; if (live) { h.x = live.x; h.y = live.y; } } return { zone: h.zone, x: h.x, y: h.y, r: 50, label: h.name };
    }
    if (st.t === 'explore' || st.t === 'use' || st.t === 'wave') return { zone: st.zone, x: st.x, y: st.y, r: st.r || 60, label: st.txt };
    if (st.t === 'kill') {
      var ms = monSpots(st.kind), c = cand(ms.map(function (m) { return { zone: m.zone, spots: m.spots, x: m.spots[0] ? m.spots[0][0] : null, y: m.spots[0] ? m.spots[0][1] : null }; })); if (!c) return null;
      if (c.zone === here) { var live2 = this.mons.filter(function (m) { return !m.dead && m.kind === st.kind; }).sort(function (a, b) { return Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y); })[0]; if (live2) return { zone: here, x: live2.x, y: live2.y, r: 70, label: ED.mons[st.kind].n }; }
      var sp = nearestSpot(c.spots, from); return { zone: c.zone, x: sp[0], y: sp[1], r: 90, label: ED.mons[st.kind].n };
    }
    if (st.t === 'collect') {
      var src = itemSources(st.item), c2 = cand(src.map(function (s) { var sp0 = s.spots ? nearestSpot(s.spots, from) : [s.x, s.y]; return { zone: s.zone, x: sp0[0], y: sp0[1], label: s.label }; })); if (!c2) return null;
      return { zone: c2.zone, x: c2.x, y: c2.y, r: 80, label: c2.label };
    }
    return null;
  };
  /* the guide: where to walk right now. Same zone: the target itself. Another zone: the exit that leads toward it. */
  G.waypoint = function () {
    var id = this.trackedId(); if (!id) return null; var t = this.stepTarget(id); if (!t) return null;
    var wp = { quest: id, target: t, zone: this.zoneId, final: t.zone === this.zoneId, label: t.label, path: [], exit: null, sealed: false };
    if (wp.final) { wp.x = t.x; wp.y = t.y; wp.r = t.r; }
    else {
      var path = ED.zonePath(this.zoneId, t.zone); if (!path || !path.length) return null; var ex = path[0]; wp.path = path; wp.exit = ex.line;
      wp.x = ex.line.x + ex.line.w / 2; wp.y = ex.line.y + ex.line.h / 2; wp.r = 50; wp.label = 'Exit to ' + ED.zones[ex.to].name + ' (' + t.label + ')'; wp.sealed = !!(ex.line.req && !this.qDone(ex.line.req));
    }
    wp.dist = Math.hypot(wp.x - this.p.x, wp.y - this.p.y); return wp;
  };

  /* a main quest being marked on the way: tracking the story by default */
  var baseStart = G.qStart, baseComplete = G.qComplete;
  G.qStart = function (id) {
    baseStart.call(this, id); var q = Q[id];
    if (!this.trackedId() || q.kind === 'Story') this.sv.track = id;
    if (q.chT) this.chapterCard = { t: this.t, n: q.ch, title: q.chT };
  };
  G.qComplete = function (id) {
    baseComplete.call(this, id); if (this.sv.track === id) { this.sv.track = null; var self = this, nxt = this.qActiveIds().filter(function (k) { return Q[k].kind === 'Story'; })[0] || this.qActiveIds()[0]; if (nxt) this.sv.track = nxt; }
  };
  /* old saves: the story grew from five quests to twelve. Old M3 (Webs) is now M5, old M4 (Lantern) is M8, old M5 (the boss) is M11, and the quests before them count as done. */
  var prevMigrate = C.Game.migrate;
  C.Game.migrate = function (sv) {
    var v0 = sv.v, fresh = sv.fresh; sv = prevMigrate(sv);
    if (!fresh && (!v0 || v0 < 6) && sv.quests) {
      var o = sv.quests, n = {}, chain = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11'], upTo = function (id) { chain.slice(0, chain.indexOf(id)).forEach(function (k) { if (!n[k]) n[k] = { done: 1 }; }); };
      Object.keys(o).forEach(function (k) { if (!/^M\d+$/.test(k)) n[k] = o[k]; });
      if (o.M1) n.M1 = o.M1; if (o.M2) n.M2 = o.M2;
      if (o.M3) { n.M5 = o.M3; upTo('M5'); } if (o.M4) { n.M8 = o.M4; upTo('M8'); } if (o.M5) { n.M11 = o.M5; upTo('M11'); }
      if (o.M3 && !o.M4 && o.M3.done) { n.M6 = n.M6 || undefined; delete n.M6; }
      sv.quests = n;
    }
    /* v7 (the big world): new fields with safe defaults; level-up XP is re-based to the new curve so nobody loses or gains a level */
    if (!v0 || v0 < 7) {
      sv.ch = ED.chNorm(sv.ch); sv.playSec = sv.playSec || 0; sv.shrines = sv.shrines || {}; sv.found = sv.found || {}; sv.flags = sv.flags || {}; sv.visited = sv.visited || {}; sv.bestiary = sv.bestiary || {}; sv.sparks = sv.sparks || {}; sv.mount = sv.mount || 0; sv.clock = sv.clock == null ? 8 * 60 : sv.clock; sv.home = sv.home || 'town'; sv.recipes = sv.recipes || {}; sv.titles = sv.titles || {};
      if (ED.oldXpNeed && !fresh) Object.keys(sv.jobs || {}).forEach(function (k) { var j = sv.jobs[k], o = ED.oldXpNeed(j.lv || 1); if (o > 0 && j.xp > 0) j.xp = Math.round(Math.min(0.99, j.xp / o) * ED.xpNeed(j.lv || 1)); });
      sv.shrines.town = 1; if (sv.zone && !ED.zones[sv.zone]) sv.zone = 'town';
    }
    sv.v = Math.max(sv.v || 0, 7); return sv;
  };  /* the zones you have been to (fog on the world map) */
  var baseEnter = G.enterZone;
  G.enterZone = function (id, sx, sy) { baseEnter.call(this, id, sx, sy); (this.sv.visited = this.sv.visited || {})[id] = 1; };
  G.mainStory = function () { return Object.keys(Q).filter(function (k) { return Q[k].kind === 'Story'; }); };
})();
