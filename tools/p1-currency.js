/* v4 phase 1: Embers, bought skills (known table), inventory, new spells, save v4 + migration */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('data.js', function (s) {
  /* new spells (scrolls are sold in town) */
  s = must(s, "  summon: { n: 'Summon Trust'",
"  smite: { n: 'Smite', job: 'WHM', lvl: 3, kind: 'spell', cd: 4, mp: 6, cast: 1.6, t: 'enemy', nuke: 0.8, el: 'light', d: 'Light damage.' },\n" +
"  cure2: { n: 'Cure II', job: 'WHM', lvl: 7, kind: 'spell', cd: 4, mp: 18, cast: 2.0, t: 'ally', heal: [50, 11], d: 'A stronger Cure.' },\n" +
"  cure3: { n: 'Cure III', job: 'WHM', lvl: 14, kind: 'spell', cd: 5, mp: 36, cast: 2.4, t: 'ally', heal: [110, 17], d: 'The strongest Cure.' },\n" +
"  stone: { n: 'Stone', job: 'BLM', lvl: 4, kind: 'spell', cd: 4, mp: 7, cast: 1.8, t: 'enemy', nuke: 0.95, el: 'stone', d: 'Earth damage.' },\n" +
"  gale: { n: 'Gale', job: 'BLM', lvl: 6, kind: 'spell', cd: 4, mp: 8, cast: 1.8, t: 'enemy', nuke: 0.9, el: 'gale', d: 'Wind damage.' },\n" +
"  thunder: { n: 'Thunder', job: 'BLM', lvl: 8, kind: 'spell', cd: 4, mp: 10, cast: 1.8, t: 'enemy', nuke: 1.05, el: 'thunder', d: 'Lightning damage.' },\n" +
"  fire2: { n: 'Fire II', job: 'BLM', lvl: 12, kind: 'spell', cd: 6, mp: 20, cast: 2.4, t: 'enemy', nuke: 1.9, el: 'fire', d: 'A big fireball.' },\n" +
"  summon: { n: 'Summon Trust'");
  s = must(s, "ED.maxLv = 10;", "ED.maxLv = 10;\n/* a new character knows auto-attack plus one skill per job; everything else is bought (scrolls and manuals) */\nED.starter = ['provoke', 'cure', 'fire', 'sneak', 'cleave', 'crack', 'spark', 'flurry'];");
  s = must(s, "  tonic: { n: 'Herb Tonic', use: true, d: 'Restores 80 HP. Press H.' },", "  tonic: { n: 'Herb Tonic', use: true, d: 'Restores 80 HP. Press H.' },\n  ether: { n: 'Ether', use: true, mp: 40, d: 'Restores 40 MP.' },");
  s = must(s, "    cure: { ty: 'White Magic',", "    smite: { ty: 'White Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A bolt of holy light. Cheap, and never resisted by beasts.' },\n" +
"    cure2: { ty: 'White Magic', rng: 'Party member with the lowest HP%', enm: 'Medium (healing adds enmity)', fx: 'heal', blurb: 'A stronger Cure for bigger wounds.' },\n" +
"    cure3: { ty: 'White Magic', rng: 'Party member with the lowest HP%', enm: 'High (healing adds enmity)', fx: 'heal', blurb: 'The strongest healing spell. Costs a lot of MP.' },\n" +
"    stone: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'Hurls a rock. Hits wind creatures and plants hard.' },\n" +
"    gale: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A slicing blast of wind. Hits stone creatures hard.' },\n" +
"    thunder: { ty: 'Black Magic', rng: 'Ranged', enm: 'Medium', fx: 'nuke', blurb: 'A crack of lightning. Hits flying and watery creatures hard.' },\n" +
"    fire2: { ty: 'Black Magic', rng: 'Ranged', enm: 'High', fx: 'nuke', blurb: 'A huge fireball for twice the punch of Fire.' },\n" +
"    cure: { ty: 'White Magic', heal: [20, 7],");
  s = must(s, "    fire: { ty: 'Black Magic',", "    fire: { ty: 'Black Magic', nuke: 1,");
  s = must(s, "    blizzard: { ty: 'Black Magic',", "    blizzard: { ty: 'Black Magic', nuke: 0.85,");
  /* generated scroll / manual items */
  var i = s.indexOf('if (typeof module');
  s = s.slice(0, i) +
"/* scrolls (spells) and manuals (abilities, weapon skills): reading one teaches the skill if one of your jobs can use it */\n" +
"Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (!ED.jobs[a.job]) return; ED.items[(a.kind === 'spell' ? 'scroll_' : 'manual_') + k] = { n: (a.kind === 'spell' ? 'Scroll: ' : 'Manual: ') + a.n, learn: k, book: 1 }; });\n" +
"Object.keys(ED.ws).forEach(function (k) { var w = ED.ws[k]; if (k === 'bash' || k === 'pierce') return; ED.items['manual_' + k] = { n: 'Manual: ' + w.n, learn: k, book: 1 }; });\n" + s.slice(i);
  s = must(s, "tpMove: { n: 'Emberfall Nova', mult: 1.2, aoe: 230 }, drops: [['ring', 1], ['plate', 0.6]], n2: 1, boss: true", "tpMove: { n: 'Emberfall Nova', mult: 1.2, aoe: 230 }, drops: [['ring', 1], ['plate', 0.6]], n2: 1, boss: true, emb: 8");
  return s;
});

ed('core.js', function (s) {
  s = must(s, "this.sv = save || { jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, tonics: 1, bossKills: 0 };", "this.sv = Game.migrate(save || { jobs: {}, main: 'WAR', sub: 'WHM', gear: {}, tonics: 1, bossKills: 0, fresh: true });");
  s = must(s, "  var G = Game.prototype;", "  var G = Game.prototype;\n" +
"  /* save v4: Embers, known skills, inventory, quests, trust unlocks. Older saves keep everything they could use and get some Embers. */\n" +
"  Game.migrate = function (sv) {\n" +
"    var fresh = sv.fresh; delete sv.fresh; sv.jobs = sv.jobs || {}; sv.gear = sv.gear || {}; sv.inv = sv.inv || {}; sv.quests = sv.quests || {}; sv.tr = sv.tr || {}; sv.known = sv.known || {};\n" +
"    if (!sv.v || sv.v < 4) {\n" +
"      if (fresh) { ED.starter.forEach(function (k) { sv.known[k] = 1; }); sv.embers = 40; }\n" +
"      else {\n" +
"        Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k], j = sv.jobs[a.job]; if (j && j.lv >= a.lvl) sv.known[k] = 1; });\n" +
"        Object.keys(ED.ws).forEach(function (k) { Object.keys(ED.jobs).forEach(function (jn) { var j = sv.jobs[jn]; if (j && ED.jobs[jn].ws.indexOf(k) >= 0 && j.lv >= ED.ws[k].lvl) sv.known[k] = 1; }); });\n" +
"        ED.starter.forEach(function (k) { sv.known[k] = 1; }); sv.embers = 250; ED.trusts.forEach(function (t) { sv.tr[t.id] = 1; });\n" +
"      }\n" +
"    }\n" +
"    if (typeof sv.embers !== 'number') sv.embers = 0; sv.v = 4; return sv;\n" +
"  };");
  /* skills must be learned */
  s = must(s, "    var a = ED.abil[id]; if (!a) return 0;\n    var lv =", "    var a = ED.abil[id]; if (!a || !this.sv.known[id]) return 0;\n    var lv =");
  s = must(s, "G.availWS = function () { var lv = this.main().lv; return ED.jobs[this.sv.main].ws.filter(function (k) { return lv >= ED.ws[k].lvl; }); };", "G.availWS = function () { var lv = this.main().lv, kn = this.sv.known; return ED.jobs[this.sv.main].ws.filter(function (k) { return lv >= ED.ws[k].lvl && kn[k]; }); };");
  /* spells: generic heal / nuke */
  s = must(s, "} else if (id === 'cure') {", "} else if (a.heal) {");
  s = must(s, "Math.round((20 + 7 * lv) * rnd(0.92, 1.08) * (src.tid === 'tank' ? 0.6 : 1))", "Math.round((a.heal[0] + a.heal[1] * lv) * rnd(0.92, 1.08) * (src.tid === 'tank' ? 0.6 : 1))");
  s = must(s, "' Cure on ' + (dst.isPlayer", "' ' + a.n + ' on ' + (dst.isPlayer");
  s = must(s, "} else if (id === 'fire' || id === 'blizzard') {", "} else if (a.nuke) {");
  s = must(s, "var w = (ED.mons[dst.kind].weak || {})[id] || 1,", "var w = (ED.mons[dst.kind].weak || {})[a.el || id] || 1,");
  s = must(s, "var d = (12 + 3.5 * lv) * (id === 'blizzard' ? 0.85 : 1) * w", "var d = (12 + 3.5 * lv) * a.nuke * w");
  /* Embers on every kill */
  s = must(s, "    d.drops.forEach(function (dr) { if (Math.random() < dr[1]) self.give(dr[0]); });", "    d.drops.forEach(function (dr) { if (Math.random() < dr[1]) self.give(dr[0]); });\n    var emb = Math.max(1, Math.round((3 + m.lvl * 2.4) * (d.emb || 1) * rnd(0.8, 1.25))); this.addEmbers(emb); this.text(m, '+' + emb + ' Embers', '#ffd040'); this.log('You find ' + emb + ' Embers.', 'loot');");
  /* wallet, learning, items */
  s = must(s, "  G.give = function (id) {", "  G.addEmbers = function (n) { this.sv.embers += n; };\n" +
"  G.spend = function (n) { if (this.sv.embers < n) return false; this.sv.embers -= n; return true; };\n" +
"  G.addItem = function (id, n) { if (id === 'tonic') this.sv.tonics += n || 1; else this.sv.inv[id] = (this.sv.inv[id] || 0) + (n || 1); };\n" +
"  G.count = function (id) { return id === 'tonic' ? this.sv.tonics : (this.sv.inv[id] || 0); };\n" +
"  /* reading a scroll or manual: needs one of your jobs to be able to use the skill (the level gate is applied when you use it) */\n" +
"  G.learn = function (id) {\n" +
"    var a = ED.abil[id], w = ED.ws[id], name = (a || w).n;\n" +
"    if (this.sv.known[id]) { this.log('You already know ' + name + '.', 'sys'); return false; }\n" +
"    var ok = a ? (a.job === this.sv.main || a.job === this.sv.sub) : ED.jobs[this.sv.main].ws.indexOf(id) >= 0;\n" +
"    if (!ok) { this.log('Your jobs cannot use ' + name + ' (' + (a ? ED.jobs[a.job].n : 'a ' + ED.jobs[this.sv.main].n + ' skill') + ' needed).', 'sys'); return false; }\n" +
"    this.sv.known[id] = 1; this.log('You learn ' + name + '!', 'level'); this.emit('learn', this.p, null, 'Learned ' + name); this.persist(); return true;\n" +
"  };\n" +
"  G.useItem = function (id) {\n" +
"    var it = ED.items[id], p = this.p; if (!it || this.count(id) < 1) return false;\n" +
"    if (id === 'tonic') { this.useTonic(); return true; }\n" +
"    if (it.learn) { if (!this.learn(it.learn)) return false; this.sv.inv[id]--; return true; }\n" +
"    if (it.mp) { if (p.mp >= p.mmp) { this.log('Your MP is already full.', 'sys'); return false; } var m = Math.min(it.mp, p.mmp - p.mp); p.mp += m; this.sv.inv[id]--; this.text(p, '+' + m + ' MP', '#7ab4ff'); this.log('You use an ' + it.n + ' and recover ' + m + ' MP.', 'heal'); return true; }\n" +
"    return false;\n" +
"  };\n" +
"  G.learnAll = function () { var k = this.sv.known; Object.keys(ED.abil).forEach(function (i) { k[i] = 1; }); Object.keys(ED.ws).forEach(function (i) { k[i] = 1; }); };\n" +
"  G.unlockAll = function () { var tr = this.sv.tr; ED.trusts.forEach(function (t) { tr[t.id] = 1; }); };\n" +
"  G.give = function (id) {");
  /* save key v4 */
  s = must(s, "this.sv.v = 3; localStorage.setItem('emberfall_save_v3',", "this.sv.v = 4; localStorage.setItem('emberfall_save_v4',");
  s = must(s, "localStorage.getItem('emberfall_save_v3') || localStorage.getItem('emberfall_save_v2')", "localStorage.getItem('emberfall_save_v4') || localStorage.getItem('emberfall_save_v3') || localStorage.getItem('emberfall_save_v2')");
  /* trusts need to be unlocked */
  s = must(s, "    if (ex) { this.trusts.splice(this.trusts.indexOf(ex), 1); this.log(ex.name + ' leaves your side.', 'sys'); return; }\n    if (this.trusts.length >= 3)", "    if (ex) { this.trusts.splice(this.trusts.indexOf(ex), 1); this.log(ex.name + ' leaves your side.', 'sys'); return; }\n    if (!this.sv.tr[id]) { this.log(def.n + ' is not with you yet. Finish ' + (def.questHint || 'their quest') + ' in town.', 'sys'); return; }\n    if (this.trusts.length >= 3)");
  return s;
});

ed('test.js', function (s) {
  s = must(s, "  Object.keys(g.sv.jobs).forEach(function (j) { g.sv.jobs[j].lv = lv; });", "  Object.keys(g.sv.jobs).forEach(function (j) { g.sv.jobs[j].lv = lv; }); g.learnAll(); g.unlockAll();");
  var i = s.indexOf("console.log('bodies closer than");
  s = s.slice(0, i) +
"/* Embers drop; skills are bought; scrolls teach spells only to jobs that can use them */\n" +
"(function () {\n" +
"  var C2 = require('./core.js'), g = new C2.Game(null); g.log = function () { };\n" +
"  assert.deepStrictEqual(g.availAbils().sort(), ['provoke'], 'a new level 1 Warrior knows only the starter skill');\n" +
"  assert.strictEqual(g.abilLv('berserk'), 0, 'Berserk is not known yet');\n" +
"  var e0 = g.sv.embers, m = g.mons.filter(function (x) { return x.kind === 'hare'; })[0]; g.monDied(m); assert(g.sv.embers > e0, 'killing a monster drops Embers');\n" +
"  g.sv.jobs.WAR.lv = 3; g.addItem('manual_berserk'); assert(g.useItem('manual_berserk'), 'manual teaches Berserk'); assert(g.abilLv('berserk') > 0, 'Berserk can be used at level 3');\n" +
"  g.addItem('scroll_stone'); assert(!g.useItem('scroll_stone'), 'a Warrior/White Mage cannot learn a Black Magic scroll'); assert.strictEqual(g.count('scroll_stone'), 1, 'scroll is kept');\n" +
"  g.addItem('scroll_smite'); assert(g.useItem('scroll_smite'), 'sub job White Mage can read Smite'); assert.strictEqual(g.abilLv('smite'), 0, 'but the level gate still applies (sub job at half level)');\n" +
"  var old = C2.Game.migrate({ jobs: { WAR: { lv: 6, xp: 0 }, WHM: { lv: 4, xp: 0 }, BLM: { lv: 1, xp: 0 }, THF: { lv: 1, xp: 0 } }, main: 'WAR', sub: 'WHM', gear: {}, tonics: 2, bossKills: 0, v: 3 });\n" +
"  assert(old.known.berserk && old.known.skull && old.embers >= 200 && old.tr.tank, 'old saves keep what they could use');\n" +
"  console.log('currency test OK');\n" +
"})();\n" + s.slice(i);
  return s;
});
console.log('phase 1 core patched');
