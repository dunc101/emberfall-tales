/* one-off patch used while building v3.3 (trust summon is a 5 second magic cast); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('data.js', function (s) {
  return must(s, "  steal: { n: 'Steal'", "  summon: { n: 'Summon Trust', job: 'SUMMON', lvl: 99, kind: 'spell', cd: 0, mp: 0, cast: 5, t: 'self', d: 'Calls a Trust to your side. Takes 5 seconds; moving cancels it.' },\n  steal: { n: 'Steal'");
});

ed('core.js', function (s) {
  var i = s.indexOf("G.summon = function (id) {"), j = s.indexOf("G.dismissAll");
  if (i < 0 || j < 0) { console.log('NO SUMMON REGION'); return s; }
  var N = "G.summon = function (id, instant) {\n" +
"    var def = this.tdef(id), ex = this.trusts.filter(function (t) { return t.tid === id; })[0], p = this.p;\n" +
"    if (ex) { this.trusts.splice(this.trusts.indexOf(ex), 1); this.log(ex.name + ' leaves your side.', 'sys'); return; }\n" +
"    if (this.trusts.length >= 3) { this.log('Your party is full: 3 Trusts at most. Dismiss one first.', 'sys'); return; }\n" +
"    if (instant) { this.doSummon(id); return; }\n" +
"    if (p.cast) {\n" +
"      if (p.cast.id === 'summon' && p.cast.tid !== id && this.summonQ.indexOf(id) < 0 && this.trusts.length + this.summonQ.length + 1 < 3) { this.summonQ.push(id); this.log(def.n + ' will be summoned next.', 'sys'); } else this.log('You are busy casting.', 'sys');\n" +
"      return;\n" +
"    }\n" +
"    /* summoning is a 5 second magic cast: stand still, moving cancels it */\n" +
"    p.cast = { id: 'summon', tid: id, dst: null, end: this.t + 5, lv: 1, sx: p.x, sy: p.y, label: 'Summon: ' + def.n.split(' ')[0] };\n" +
"    this.log('You begin to summon ' + def.n + '. Stand still for 5 seconds.', 'magic'); this.emit('summonstart', p, null, 'Summon: ' + def.n.split(' ')[0]);\n" +
"  };\n" +
"  G.doSummon = function (id) {\n" +
"    var def = this.tdef(id); if (this.trusts.length >= 3 || this.trusts.some(function (t) { return t.tid === id; })) return;\n" +
"    var t = this.mk({ name: def.n, tid: id, job: def.job, team: 'p', x: this.p.x - 30, y: this.p.y + 20, r: 10, sr: 14, spd: 130, delay: def.delay, wdmg: def.wdmg, hm: id === 'tank' ? 1.7 : 1, ranged: !!def.ranged, selfOnly: id === 'tank' });\n" +
"    this.setTrustLevel(t, def, this.main().lv); this.trusts.push(t);\n" +
"    this.log(def.n + ' (' + ED.jobName(def.job) + ') joins the party.', 'sys'); this.emit('summon', t, null, 'Summon');\n" +
"    var nx = this.summonQ.shift(); if (nx) this.summon(nx);\n" +
"  };\n  ";
  s = s.slice(0, i) + N + s.slice(j);
  s = must(s, "this.trusts = []; this.mons = [];", "this.trusts = []; this.mons = []; this.summonQ = [];");
  s = must(s, "var c = e.cast; e.cast = null;", "var c = e.cast; e.cast = null; if (c.id === 'summon') { self.doSummon(c.tid); return; }");
  s = must(s, "    var all = this.party();\n    all.forEach", "    if (!p.cast && this.summonQ.length) this.summonQ.length = 0;\n    var all = this.party();\n    all.forEach");
  s = must(s, "this.trusts = []; this.chain = null; this.burst = null;", "this.trusts = []; this.summonQ = []; this.p.cast = null; this.chain = null; this.burst = null;");
  return s;
});

ed('test.js', function (s) {
  s = must(s, "if (party) party.forEach(function (id) { g.summon(id); });", "if (party) party.forEach(function (id) { g.summon(id, true); });");
  var i = s.indexOf("console.log('bodies closer than");
  var T = "/* summoning a Trust is a 5 second cast; moving cancels it */\n" +
"(function () {\n" +
"  var g = mkGame('WAR', 'WHM', 5, null); g.log = function () { }; g.summon('tank'); assert(g.p.cast && g.p.cast.id === 'summon', 'summon starts a cast');\n" +
"  for (var i = 0; i < 48; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 0, 'not there before 5s');\n" +
"  for (i = 0; i < 4; i++) g.step(0.1, { dx: 0, dy: 0 }); assert.strictEqual(g.trusts.length, 1, 'arrives after 5s');\n" +
"  g.summon('mage'); g.step(0.1, { dx: 1, dy: 0 }); assert(!g.p.cast && g.trusts.length === 1, 'moving cancels the summon');\n" +
"  console.log('summon test OK');\n" +
"})();\n";
  return s.slice(0, i) + T + s.slice(i);
});

ed('game.js', function (s) {
  s = s.replace(/g\.summon\('(\w+)'\)/g, "g.summon('$1', true)");
  s = must(s, "var pr = 1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast;", "var pr = 1 - (e.cast.end - g.t) / ED.abil[e.cast.id].cast;");
  s = must(s, "ox.fillText(ED.abil[e.cast.id].n, x, y + 24);", "ox.fillText(e.cast.label || ED.abil[e.cast.id].n, x, y + 24);");
  s = must(s, "sleep: '#b0a0ff', provoke:", "sleep: '#b0a0ff', summonstart: '#ffd890', summon: '#ffe8a8', provoke:");
  s = must(s, "return '<div class=\"tt-h\"><b>' + d.n + '</b><span>' + ED.jobName(d.job) + ' - ' + d.role + '</span></div><div class=\"tt-b\">' + d.tip + '</div>' + list;", "return '<div class=\"tt-h\"><b>' + d.n + '</b><span>' + ED.jobName(d.job) + ' - ' + d.role + '</span></div><div class=\"tt-b\">' + d.tip + '</div>' + list + row('Summon time', '5 seconds (stand still)');");
  return s;
});

ed('render2d.js', function (s) {
  s = must(s, "var CAST_COL = {", "var CAST_COL = { summon: '#ffd890',");
  s = must(s, "mode: 'sheathed', mt: 0,", "born: (e.team === 'p' && !e.isPlayer && R3.ready) ? 0.6 : 0, mode: 'sheathed', mt: 0,");
  s = must(s, "o.oflash = Math.max(0, o.oflash - dt);", "o.oflash = Math.max(0, o.oflash - dt); o.born = Math.max(0, o.born - dt);");
  s = must(s, "    var psx = 1, psy = 1, fist = 0;", "    if (o.born > 0) ctx.globalAlpha = 1 - o.born / 0.6;\n    var psx = 1, psy = 1, fist = 0;");
  s = must(s, "    else if (k === 'arrow')", "    else if (k === 'summonstart') { ring(s.x, s.y, 0, 34, 34, 4.8, '#ffd890'); ring(s.x, s.y, 0, 22, 22, 4.8, '#fff0c0'); }\n    else if (k === 'summon') { lvs.push({ e: s, t: 0, life: 1.5, small: true, ring: false }); ring(s.x, s.y, 0, 6, 60, 0.9, '#ffd890'); ring(s.x, s.y, 0, 4, 42, 0.8, '#fff4c8'); blob(s.x, s.y, 22, 26, 0.5, ['#ffffff', '#ffe8a8']); burst(s.x, s.y, 20, 26, ['#ffe8a8', '#ffffff', '#ffd060'], { sp: 90, up: 80, life: 0.9, s: 2, sh: 'star' }); }\n    else if (k === 'arrow')");
  return s;
});

ed('audio.js', function (s) {
  return must(s, "    arrow: function (t) {", "    summonstart: function (t) { tone(130, t, 4.6, 'sine', 0.08, 260); tone(196, t, 4.6, 'triangle', 0.05, 392); for (var i = 0; i < 10; i++) tone(1200 + Math.random() * 1500, t + 0.4 + i * 0.42, 0.5, 'sine', 0.03); },\n    summon: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.06, 1.2, 'sine', 0.09); tone(f * 2, t + i * 0.06, 0.7, 'triangle', 0.03); }); noise(t, 0.5, 0.2, 'bandpass', 500, 4000); tone(98, t, 0.9, 'sine', 0.35); },\n    arrow: function (t) {");
});
console.log('summon patched');
