/* Emberfall Tales v5 - character slots: 6 slots, an index, a checksum, a previous copy, export and import.
   One save system: G.persist writes the active slot. The old single key (emberfall_save_v4) is migrated into slot 1 and kept as a backup. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, Game = C.Game;
  var IDX = 'emberfall_slots_v1', PFX = 'emberfall_slot_', MAX = 6, FMT = 1, DATA_V = 7;
  var S = ED.Slots = { MAX: MAX, notice: '' };
  function ls() { try { return typeof localStorage !== 'undefined' && localStorage ? localStorage : null; } catch (e) { return null; } }
  S.ok = function () { var l = ls(); if (!l) return false; try { l.setItem('emberfall_probe', '1'); l.removeItem('emberfall_probe'); return true; } catch (e) { return false; } };
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
  S.fnv = fnv;
  S.index = function () { var l = ls(), ix = null; try { ix = JSON.parse(l.getItem(IDX)); } catch (e) { } if (!ix || !Array.isArray(ix.order)) ix = { fmt: FMT, order: [], last: null, meta: {} }; ix.meta = ix.meta || {}; return ix; };
  function saveIndex(ix) { try { ls().setItem(IDX, JSON.stringify(ix)); return true; } catch (e) { return false; } }
  S.newId = function () { var ix = S.index(), id; do { id = Math.random().toString(36).slice(2, 8); } while (id.length < 6 || ix.order.indexOf(id) >= 0); return id; };
  /* what a card needs, so the title screen never parses a whole save */
  S.metaOf = function (sv, id) {
    var ch = ED.chNorm(sv.ch), mj = sv.jobs && sv.jobs[sv.main], Z = ED.zones[sv.zone] || ED.zones.town, q = sv.quests || {}, ch5 = 1; Object.keys(q).forEach(function (k) { if (q[k] && q[k].done && ED.quests[k] && ED.quests[k].ch) ch5 = Math.max(ch5, +ED.quests[k].ch || 1); });
    return { name: ch.name, race: ED.races[ch.race].n, pron: ch.pron, look: ch, main: sv.main, sub: sv.sub, level: mj ? mj.lv : 1, zone: Z ? Z.name : 'Emberfall', playSec: Math.round(sv.playSec || 0), savedAt: Date.now(), chapter: ch5 };
  };
  function envelope(id, sv, created) { var text = JSON.stringify(sv); return { fmt: FMT, v: DATA_V, id: id, createdAt: created || Date.now(), savedAt: Date.now(), playSec: Math.round(sv.playSec || 0), meta: S.metaOf(sv, id), home: sv.home || 'town', shrines: Object.keys(sv.shrines || {}), sv: sv, sum: fnv(text) }; }
  function verify(env) { return env && env.fmt === FMT && env.sv && env.sum === fnv(JSON.stringify(env.sv)); }
  function get(key) { try { return JSON.parse(ls().getItem(key)); } catch (e) { return null; } }
  /* two-step write: the old good copy moves to _prev, the new text is written and read back; a failed write puts the old copy back */
  S.write = function (id, sv) {
    var l = ls(); if (!l) return false; var key = PFX + id, old = null, ix = S.index();
    try { old = l.getItem(key); } catch (e) { }
    var prevEnv = old ? (function () { try { return JSON.parse(old); } catch (e) { return null; } })() : null, created = prevEnv && prevEnv.createdAt;
    var env = envelope(id, sv, created), text = JSON.stringify(env);
    try {
      if (old && verify(prevEnv)) l.setItem(key + '_prev', old);
      l.setItem(key, text); if (l.getItem(key) !== text) throw new Error('verify');
    } catch (e) { try { if (old) l.setItem(key, old); } catch (e2) { } S.lastError = 'Could not save'; return false; }
    S.lastError = ''; if (ix.order.indexOf(id) < 0) ix.order.push(id); ix.meta[id] = env.meta; ix.last = id; saveIndex(ix); return true;
  };
  /* -> { sv, env, prev: true if the newest copy was damaged } or null */
  S.read = function (id) { var e = get(PFX + id); if (verify(e)) return { sv: e.sv, env: e, prev: false }; var p = get(PFX + id + '_prev'); if (verify(p)) return { sv: p.sv, env: p, prev: true }; return null; };
  S.list = function () { var ix = S.index(); return ix.order.map(function (id) { var r = S.read(id); return { id: id, meta: r ? r.env.meta : ix.meta[id], damaged: !r, savedAt: r ? r.env.savedAt : 0 }; }); };
  S.remove = function (id) { var l = ls(), ix = S.index(); try { l.removeItem(PFX + id); l.removeItem(PFX + id + '_prev'); } catch (e) { } ix.order = ix.order.filter(function (x) { return x !== id; }); delete ix.meta[id]; if (ix.last === id) ix.last = ix.order[ix.order.length - 1] || null; saveIndex(ix); };
  S.full = function () { return S.index().order.length >= MAX; };
  S.create = function (sv) { if (S.full()) return null; var id = S.newId(); return S.write(id, sv) ? id : null; };
  S.copy = function (id) { var r = S.read(id); if (!r || S.full()) return null; var sv = JSON.parse(JSON.stringify(r.sv)); sv.ch = ED.chNorm(sv.ch); sv.ch.name = (sv.ch.name + ' (copy)').slice(0, 16); return S.create(sv); };
  S.exportText = function (id) { var r = S.read(id); return r ? JSON.stringify(r.env) : null; };
  S.exportAll = function () { return JSON.stringify({ fmt: FMT, all: S.index().order.map(function (id) { return S.read(id); }).filter(Boolean).map(function (r) { return r.env; }) }); };
  /* -> { ok, ids } or { ok: false, why } ; never overwrites: every import gets a new id */
  S.importText = function (text) {
    if (typeof text !== 'string' || text.length > 1e6 * 3) return { ok: false, why: 'The file is too big or not text.' };
    var o; try { o = JSON.parse(text); } catch (e) { return { ok: false, why: 'That is not a saved character.' }; }
    var list = o && Array.isArray(o.all) ? o.all : [o], ids = [];
    for (var i = 0; i < list.length; i++) {
      var env = list[i]; if (!verify(env)) return { ok: false, why: 'That file is damaged or edited.' };
      if (env.v > DATA_V) return { ok: false, why: 'Saved by a newer version of the game.' };
      if (!env.sv.jobs || !ED.jobs[env.sv.main] || !ED.jobs[env.sv.sub]) return { ok: false, why: 'That is not a character from this game.' };
      if (S.full()) return { ok: false, why: 'All six slots are used. Delete one first.', ids: ids };
      env.sv.ch = ED.chNorm(env.sv.ch); var id = S.create(Game.migrate(env.sv)); if (!id) return { ok: false, why: 'Could not save (storage full?).', ids: ids }; ids.push(id);
    }
    return { ok: true, ids: ids };
  };
  /* first run of the new build: the old single save becomes slot 1; the old key stays as a backup */
  S.migrateOld = function () {
    var l = ls(); if (!l || l.getItem(IDX) !== null) return null; var o = Game.load(); if (!o) return null;
    var sv = Game.migrate(o); sv.ch = ED.chNorm(sv.ch || { name: 'Adventurer' }); var id = S.newId(); if (!S.write(id, sv)) return null; S.notice = 'Your old character is in slot 1.'; return id;
  };
  /* the active character for this tab: kept in sessionStorage, so two tabs can play two characters */
  S.active = function () { try { return sessionStorage.getItem('emberfall_active'); } catch (e) { return null; } };
  S.setActive = function (id) { try { if (id) sessionStorage.setItem('emberfall_active', id); else sessionStorage.removeItem('emberfall_active'); } catch (e) { } };
  S.fmtTime = function (sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return h + 'h ' + (m < 10 ? '0' : '') + m + 'm'; };
  S.ago = function (t) { var s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' days ago'; };
  /* the game writes the active slot; with no slot (tests, ?autotest) it keeps the old key */
  var legacy = Game.prototype.persist;
  Game.prototype.persist = function () {
    if (this.noSave) return; if (!this.slotId) return legacy.call(this);
    if (this.noSave) return; this.sv.v = DATA_V; this.saveAt = Date.now(); var ok = S.write(this.slotId, this.sv); this.savedFlash = ok ? 1.2 : 0; if (!ok && S.lastError) this.log(S.lastError + '. Use Export on the title screen to keep a copy.', 'bad');
  };
})();
