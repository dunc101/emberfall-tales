/* Emberfall Tales v5 - the quest engine additions: choices, waves, night and day steps, repeatable hunts, job and trust unlocks, NPCs that appear and leave,
   and the helpers the story files use. Loads after quests.js and world5.js, before story5.js and side5.js. */
(function () {
  var C = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./core.js') : window.Emberfall, ED = C.ED, G = C.Game.prototype, I = ED.items, Q = ED.quests;
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------- helpers for the story files ---------- */
  var H = ED.qh = {};
  H.K = function (kind, n, txt) { return { t: 'kill', kind: kind, n: n, txt: txt || ('Defeat ' + (ED.mons[kind] ? ED.mons[kind].n : kind) + (n > 1 ? ' (x' + n + ')' : '')) }; };
  H.Co = function (item, n, txt) { return { t: 'collect', item: item, n: n, txt: txt || ('Collect ' + (I[item] ? I[item].n : item)) }; };
  H.De = function (npc, item, n, txt, say) { return { t: 'deliver', npc: npc, item: item, n: n, txt: txt, say: say }; };
  H.Ta = function (npc, txt, say, choices) { var s = { t: 'talk', npc: npc, txt: txt, say: say }; if (choices) s.choices = choices; return s; };
  H.Ex = function (zone, lm, txt, o) { var s = { t: 'explore', zone: zone, lm: lm, r: 150, txt: txt }; for (var k in (o || {})) s[k] = o[k]; return s; };
  H.Us = function (item, zone, lm, txt) { return { t: 'use', item: item, zone: zone, lm: lm, r: 150, txt: txt }; };
  /* hold a place against waves: waves = [[ [kind, n], ... ], ...] */
  H.Wv = function (zone, lm, waves, txt, o) { var s = { t: 'wave', zone: zone, lm: lm, r: 260, waves: waves, txt: txt }; for (var k in (o || {})) s[k] = o[k]; return s; };
  /* scale of rewards with the level of the quest */
  H.RW = function (lv, m, extra) { var r = { embers: Math.round((20 + lv * lv * 1.5) * (m || 1)), xp: Math.round(ED.xpNeed(Math.max(1, lv)) * 0.22 * (m || 1)) }; for (var k in (extra || {})) r[k] = extra[k]; return r; };
  H.item = function (id, name, desc, keyItem) { I[id] = { n: name, key: !!keyItem, ty: keyItem ? 'Key Item' : 'Quest Item', d: desc || '' }; return id; };
  /* quest items come off the monsters of a zone */
  H.drop = function (kinds, item, p) { kinds.forEach(function (k) { var m = ED.mons[k]; if (m) { m.drops = (m.drops || []).filter(function (d) { return d[0] !== item; }); m.drops.push([item, p || 0.4]); } }); };
  /* people standing in a hub (they ring the plaza) */
  H.npc = function (zone, n) { var d = ED.zoneDefs[zone]; if (!d || !d.hub) throw new Error('no hub in ' + zone); (d.hub.npcs = d.hub.npcs || []).push(n); };
  H.townNpc = function (n) { ED.zones.town.npcs.push(n); };
  H.Q = function (id, q) { q.kind = q.kind || 'Side'; Q[id] = q; return q; };

  /* ---------- steps: positions from landmarks (with offsets), the middle of a zone, or a person ---------- */
  var baseStep = G.qStep;
  G.qStep = function (id) {
    var s = this.sv.quests[id], q = Q[id], st = s && !s.done && q ? q.steps[s.s] : null;
    if (q && q.dyn && s && s.k && !s.done) { q.steps = ED.dynSteps[q.dyn](s.k); st = q.steps[s.s]; }
    if (st && st.x == null) {
      if (st.lm) { var p = ED.lmPos(st.zone, st.lm); if (p) { st.x = p.x + (st.ox || 0); st.y = p.y + (st.oy || 0); } }
      else if (st.c) { var Z = ED.zones[st.zone]; st.x = Z.W / 2 + (st.ox || 0); st.y = Z.H / 2 + (st.oy || 0); }
      else if (st.at) { var h = ED.npcHome(st.at); if (h) { st.x = h.x; st.y = h.y; st.zone = st.zone || h.zone; } }
    }
    return st;
  };

  /* ---------- who can offer what: flags, repeats, late people ---------- */
  G.qAvailable = function (npcId) {
    var self = this, fl = this.sv.flags || {};
    return Object.keys(Q).filter(function (k) {
      var q = Q[k]; if (q.giver !== npcId) return false; var s = self.sv.quests[k];
      if (s && !(q.rep && s.done && (self.sv.playSec || 0) - (s.at || 0) >= q.rep)) return false;
      if (self.topLv() < q.lv) return false; if (q.pre && !self.qDone(q.pre)) return false;
      if (q.flag && !fl[q.flag]) return false; if (q.noflag && fl[q.noflag]) return false;
      if (q.pre2 && !self.qDone(q.pre2)) return false; return true;
    });
  };
  var baseStart = G.qStart;
  G.qStart = function (id) {
    var q = Q[id]; if (q.rep && this.sv.quests[id]) delete this.sv.quests[id];
    baseStart.call(this, id); if (q.dyn) { var k = ED.dynPick[q.dyn](this); this.sv.quests[id].k = k; q.steps = ED.dynSteps[q.dyn](k); }
    if (q.onStart) q.onStart(this);
  };
  /* people who appear after a quest, leave after one, or only walk at night */
  var baseSpawn = G.spawnNpcs;
  G.spawnNpcs = function () {
    var self = this, Zn = this.Z.npcs, keep = (Zn || []).filter(function (n) { return !((n.appear && !self.qDone(n.appear)) || (n.gone && self.qDone(n.gone)) || (n.night && !self.isNight())); });
    var all = this.Z.npcs; this.Z.npcs = keep; try { baseSpawn.call(this); } finally { this.Z.npcs = all; }
  };

  /* ---------- talking: choices inside a talk step ---------- */
  var baseTalk = G.questTalk;
  G.questTalk = function (n, conv) {
    var self = this, nid = n.npcId, d = n.npc, ids = this.qActiveIds();
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], st = this.qStep(id), q = Q[id];
      if (st && st.t === 'talk' && st.npc === nid && st.choices) {
        conv.pages = (st.say || ['...']).slice();
        conv.choices = st.choices.map(function (c) {
          return { t: c.t, run: function () {
            var fl = self.sv.flags = self.sv.flags || {}; if (c.cost && !self.spend(c.cost)) return { name: d.name, pages: ['You cannot afford that. Come back with ' + c.cost + ' Embers.'], choices: [{ t: 'Goodbye' }] }; if (c.flag) fl[c.flag] = 1; var last = self.sv.quests[id].s === q.steps.length - 1; self.qAdvance(id);
            return { name: d.name, pages: (c.say || ['...']).concat(last ? (q.done || []) : []), choices: [{ t: 'Goodbye' }] };
          } };
        });
        return true;
      }
    }
    return baseTalk.call(this, n, conv);
  };

  /* ---------- per frame: waves, night and day steps ---------- */
  var baseTick = G.questTick;
  G.questTick = function () {
    var self = this, p = this.p, ids = this.qActiveIds(), held = {};
    ids.forEach(function (id) { var st = self.qStep(id); if (st && st.t === 'explore' && ((st.night && !self.isNight()) || (st.day && self.isNight()))) held[id] = st; });
    /* a step that needs night or day waits: hide it from the base tick by swapping the step for a moment */
    Object.keys(held).forEach(function (id) { held[id]._zone = held[id].zone; held[id].zone = '__wait__'; });
    try { baseTick.call(this); } finally { Object.keys(held).forEach(function (id) { held[id].zone = held[id]._zone; }); }
    ids.forEach(function (id) {
      var st = self.qStep(id), s = self.sv.quests[id]; if (!st || st.t !== 'wave' || !s) return;
      if (self.zoneId !== st.zone || st.x == null) return; var near = dist(p, st) < st.r;
      if (!s.wv) { if (near && !p.dead) { s.wv = 1; self.spawnWave(id, st, 0); } return; }
      if (self.waveFor !== id) { if (near) self.spawnWave(id, st, s.wv - 1); return; }
      if (self.waveMons.every(function (m) { return m.dead; })) { if (s.wv >= st.waves.length) { self.waveFor = null; self.waveMons = null; self.log('The last wave falls.', 'quest'); self.qAdvance(id); } else { s.wv++; self.spawnWave(id, st, s.wv - 1); } }
    });
  };
  G.spawnWave = function (id, st, wi) {
    var self = this, p = this.p, list = []; this.waveFor = id;
    st.waves[wi].forEach(function (w) { for (var i = 0; i < w[1]; i++) { var a = Math.random() * 6.28, m = self.newMon(w[0], p.x + Math.cos(a) * 260, p.y + Math.sin(a) * 200, st.mlv ? [st.mlv, st.mlv] : null); m.x = Math.max(60, Math.min(self.Z.W - 60, m.x)); m.y = Math.max(60, Math.min(self.Z.H - 60, m.y)); m.hx = m.x; m.hy = m.y; m.wave = 1; self.mons.push(m); list.push(m); self.addHate(m, p, 40); } });
    this.waveMons = list; this.log('Wave ' + (wi + 1) + ' of ' + st.waves.length + ' arrives!', 'bad');
  };
  G.qText = (function (base) { return function (id) { var st = this.qStep(id); if (st && st.t === 'wave') { var s = this.sv.quests[id]; return st.txt + ' (wave ' + Math.max(1, s.wv || 1) + '/' + st.waves.length + ')'; } return base.call(this, id); }; })(G.qText);

  /* ---------- rewards that unlock things ---------- */
  var baseComplete = G.qComplete;
  G.qComplete = function (id) {
    var q = Q[id], r = q.rw || {}, fl = this.sv.flags = this.sv.flags || {}; baseComplete.call(this, id); var rows = this.questBanner && this.questBanner.rows || [], self = this;
    if (r.job) { this.unlockJob(r.job); rows.push({ k: 'item', t: 'Job: ' + ED.jobs[r.job].n }); }
    if (r.sub) { fl.subjob = 1; this.log('You can now choose any sub job.', 'quest'); rows.push({ k: 'item', t: 'Sub job unlocked' }); }
    (r.flags || []).forEach(function (f) { fl[f] = 1; });
    if (r.title) { (this.sv.titles = this.sv.titles || {})[r.title] = 1; this.log('Title earned: ' + r.title + '.', 'quest'); rows.push({ k: 'item', t: 'Title: ' + r.title }); }
    Object.keys(r.keys || {}).forEach(function (k) { if (!self.count(k)) self.addItem(k, 1); });
    if (q.rep) this.sv.quests[id] = { done: 1, at: this.sv.playSec || 0 };
  };
  /* a second sub job needs Brenn's quest; the first (White Mage, or Warrior for a White Mage) is always free */
  var baseChange = G.changeJob;
  G.changeJob = function (main, sub) {
    var def = main === 'WHM' ? 'WAR' : 'WHM'; if (sub && sub !== def && sub !== this.sv.sub && !(this.sv.flags && this.sv.flags.subjob)) { this.log('Choosing another sub job needs Guildmaster Brenn\'s blessing (quest: A Second Calling).', 'sys'); sub = this.sv.sub === main ? def : this.sv.sub; }
    return baseChange.call(this, main, sub);
  };

  /* ---------- the five new Trusts (they fight like the four we have; the look is shared until new art arrives) ---------- */
  ED.trusts.push(
    { id: 'wren', n: 'Wren Mossfoot', job: 'RNG', role: 'Support', as: 'ranger', tip: 'Support: shoots from the trees, slows and weakens the enemy. Whisperwood spirit.', hp: [46, 15], mp: [0, 0], atk: [3, 1.3], def: [2, 0.8], delay: 2.6, wdmg: 7, ranged: true, col: '#6fd08a', questHint: 'Wren\'s Hide and Seek' },
    { id: 'dessa', n: 'Dessa Quill', job: 'THF', role: 'Damage', as: 'ranger', tip: 'Damage dealer: a caravan master with a quick hand. Hits hard from close by.', hp: [56, 18], mp: [0, 0], atk: [4, 1.6], def: [2, 0.9], delay: 2.4, wdmg: 8, col: '#e0a060', questHint: 'The Trade Road and The Last Caravan' },
    { id: 'bram', n: 'Bram Tidewhistle', job: 'MIN', role: 'Support', as: 'healer', tip: 'Support: sings and mends. Keeps everyone on their feet.', hp: [44, 13], mp: [42, 12], atk: [1, 0.6], def: [1, 0.6], delay: 3.4, wdmg: 3, col: '#d05a9a', questHint: 'Bram\'s Ballad' },
    { id: 'ilsa', n: 'Ilsa Forgehand', job: 'PLD', role: 'Tank', as: 'tank', tip: 'Tank and damage: a smith with a hammer and a loud voice.', hp: [95, 32], mp: [10, 7], atk: [4, 1.5], def: [5, 1.6], delay: 3.2, wdmg: 8, col: '#b07a50', questHint: 'Forge Trials' },
    { id: 'maren', n: 'Elder Maren', job: 'WHM', role: 'Mage', as: 'mage', tip: 'Ember-caller: fire and light in equal parts.', hp: [50, 15], mp: [60, 15], atk: [2, 0.8], def: [2, 0.7], delay: 3.4, wdmg: 4, col: '#ffb060', questHint: 'Embers Rekindled II' }
  );
})();
