/* one-off patch used while building v3.3 (trust roles, spacing, level-up); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }
function region(s, from, to, repl) { var i = s.indexOf(from), j = s.indexOf(to); if (i < 0 || j < 0) { console.log('NO REGION', from); return s; } return s.slice(0, i) + repl + s.slice(j); }

ed('data.js', function (s) {
  s = must(s, "  bash: { n: 'Shield Bash', lvl: 1, prop: 'stone', mod: 1.2 }", "  bash: { n: 'Shield Strike', lvl: 1, prop: 'stone', mod: 1.2 },\n  pierce: { n: 'Piercing Shot', lvl: 1, prop: 'frost', mod: 1.4 }");
  s = must(s, "  steal: { n: 'Steal'", "  flash: { n: 'Flash', job: 'PLD', lvl: 1, kind: 'ability', cd: 18, mp: 5, cast: 0, t: 'enemy', d: 'Dazzling light: take top enmity.' },\n  shieldbash: { n: 'Shield Bash', job: 'PLD', lvl: 1, kind: 'ability', cd: 30, mp: 0, cast: 0, t: 'enemy', d: 'Stuns the target for 3s.' },\n  sentinel: { n: 'Sentinel', job: 'PLD', lvl: 1, kind: 'ability', cd: 90, mp: 0, cast: 0, t: 'self', d: 'Halves damage taken for 10s.' },\n  steal: { n: 'Steal'");
  var i = s.indexOf('ED.trusts = ['), j = s.indexOf('];', i) + 2;
  var tr = "ED.extraJobs = { PLD: { n: 'Paladin' }, RNG: { n: 'Ranger' } };\nED.jobName = function (id) { return (ED.jobs[id] || ED.extraJobs[id]).n; };\nED.trusts = [\n" +
    "  { id: 'tank', n: 'Orsa Wallbreaker', job: 'PLD', role: 'Tank', tip: \"Tank: holds the monster's attention so it hits her and not you. Uses Flash, Shield Bash, Sentinel and a small Cure.\", hp: [90, 30], mp: [10, 7], atk: [3, 1.2], def: [5, 1.5], delay: 3.2, wdmg: 6, col: '#8a8a9a' },\n" +
    "  { id: 'healer', n: 'Lissel Dawnhand', job: 'WHM', role: 'Healer', tip: \"Healer: keeps everyone's HP up with Cure and casts Protect.\", hp: [45, 14], mp: [40, 12], atk: [1, 0.6], def: [1, 0.6], delay: 3.6, wdmg: 3, col: '#f0e8a0' },\n" +
    "  { id: 'mage', n: 'Corvin Ashe', job: 'BLM', role: 'Mage', tip: 'Mage: big magic damage. Casts Fire and Blizzard, and bursts after skillchains.', hp: [40, 12], mp: [45, 12], atk: [1, 0.6], def: [1, 0.5], delay: 3.6, wdmg: 3, col: '#a070e0' },\n" +
    "  { id: 'ranger', n: 'Rook Ashgrove', job: 'RNG', role: 'Damage', tip: 'Damage dealer: shoots arrows from a distance and uses Piercing Shot.', hp: [50, 16], mp: [0, 0], atk: [3, 1.3], def: [2, 0.8], delay: 3.0, wdmg: 7, ranged: true, col: '#7fa86a' }\n];";
  return s.slice(0, i) + tr + s.slice(j);
});

var SUMMON = "G.tdef = function (id) { return ED.trusts.filter(function (t) { return t.id === id; })[0]; };\n" +
"  G.setTrustLevel = function (t, def, lv) { t.lvl = lv; t.mhp = Math.round(lin(def.hp, lv)); t.mmp = Math.round(lin(def.mp, lv)); t.hp = t.mhp; t.mp = t.mmp; t.atk = lin(def.atk, lv); t.def = lin(def.def, lv); };\n" +
"  G.summon = function (id) {\n" +
"    var def = this.tdef(id), ex = this.trusts.filter(function (t) { return t.tid === id; })[0];\n" +
"    if (ex) { this.trusts.splice(this.trusts.indexOf(ex), 1); this.log(ex.name + ' leaves your side.', 'sys'); return; }\n" +
"    if (this.p.cast) return;\n" +
"    if (this.trusts.length >= 3) { this.log('Your party is full: 3 Trusts at most. Dismiss one first.', 'sys'); return; }\n" +
"    var t = this.mk({ name: def.n, tid: id, job: def.job, team: 'p', x: this.p.x - 30, y: this.p.y + 20, r: 10, spd: 130, delay: def.delay, wdmg: def.wdmg, hm: id === 'tank' ? 1.7 : 1, ranged: !!def.ranged, selfOnly: id === 'tank' });\n" +
"    this.setTrustLevel(t, def, this.main().lv);\n" +
"    this.trusts.push(t); this.log(def.n + ' (' + ED.jobName(def.job) + ') joins the party.', 'sys');\n" +
"  };\n  ";

var TAI = "/* trusts stand in spread-out spots around the target: tank in front, ranged ones in an arc on the party's side */\n" +
"  var SLOT = { tank: [-0.6, 0], ranger: [0.85, 150], mage: [-0.4, 165], healer: [0.35, 190] };\n" +
"  G.slot = function (e, tg, dt) {\n" +
"    var p = this.p, ua = Math.atan2(p.y - tg.y, p.x - tg.x);\n" +
"    if (e.ua == null) e.ua = ua; else if (Math.hypot(p.x - tg.x, p.y - tg.y) > 3) e.ua += Math.atan2(Math.sin(ua - e.ua), Math.cos(ua - e.ua)) * Math.min(1, dt * 2.5);\n" +
"    var s = SLOT[e.tid] || [0, 150], d = s[1] === 0 ? tg.r + e.r + 4 : s[1], a = e.ua + s[0];\n" +
"    return { x: tg.x + Math.cos(a) * d, y: tg.y + Math.sin(a) * d };\n" +
"  };\n" +
"  G.followSlot = function (e) {\n" +
"    var i = Math.max(0, this.trusts.indexOf(e)), o = [[-0.7, 54], [0.7, 54], [-1.7, 74], [1.7, 74]][i % 4], a = (this.fa || 0) + Math.PI + o[0];\n" +
"    return { x: this.p.x + Math.cos(a) * o[1], y: this.p.y + Math.sin(a) * o[1] };\n" +
"  };\n" +
"  /* move to a spot; start only when far (trig) and stop when close, so they do not jitter */\n" +
"  G.goTo = function (e, pos, dt, stop, trig) {\n" +
"    var d = dist(e, pos); if (d > trig || (e.sm && d > stop)) { this.moveTo(e, pos.x, pos.y, stop, dt); e.sm = dist(e, pos) > stop; } else e.sm = false;\n" +
"  };\n" +
"  G.trustAI = function (e, dt) {\n" +
"    var p = this.p, tg = this.partyTarget(), t = this.t, id = e.tid;\n" +
"    if (e.dead) return;\n" +
"    e.tgtv = tg; var mdt = e.cast ? 0 : dt;\n" +
"    if (id === 'healer') {\n" +
"      if (!e.cast) {\n" +
"        var low = this.lowest();\n" +
"        if (low && low.hp / low.mhp < (tg ? 0.65 : 0.85) && this.canUse(e, 'cure', null, 0, true)) this.useAbil(e, 'cure', null);\n" +
"        else if (tg && !(p.buffs.protect > t) && this.canUse(e, 'protect', null, 0, true)) this.useAbil(e, 'protect', null);\n" +
"      }\n" +
"      this.goTo(e, tg ? this.slot(e, tg, dt) : this.followSlot(e), mdt, 6, tg ? 20 : 34); return;\n" +
"    }\n" +
"    if (!tg) { this.goTo(e, this.followSlot(e), dt, 6, 34); e.engaged = false; return; }\n" +
"    if (id === 'mage') {\n" +
"      if (!e.cast) {\n" +
"        var b = this.burst, burst = b && b.mon === tg.id, w = ED.mons[tg.kind].weak || {};\n" +
"        var pick = (w.blizzard || 1) > (w.fire || 1) ? 'blizzard' : 'fire';\n" +
"        if (!(e.mp < ED.abil[pick].mp) && (burst || e.mp > 18) && this.canUse(e, pick, tg, 0, true)) this.useAbil(e, pick, tg);\n" +
"      }\n" +
"      this.goTo(e, this.slot(e, tg, dt), mdt, 6, 20); return;\n" +
"    }\n" +
"    var c = this.chain, can = c && c.mon === tg.id && t - c.t > 1.2;\n" +
"    if (id === 'ranger') {\n" +
"      this.goTo(e, this.slot(e, tg, dt), dt, 6, 20);\n" +
"      if (dist(e, tg) <= 200) {\n" +
"        e.sw -= dt; if (e.sw <= 0) { e.sw = e.delay; this.swing(e, tg); }\n" +
"        if (e.tp >= 1000 && !tg.dead && (can || e.tp >= 2000)) this.useWS(e, 'pierce', tg);\n" +
"      }\n" +
"      return;\n" +
"    }\n" +
"    /* tank (Paladin) */\n" +
"    var top = 0; for (var k in tg.hate) top = Math.max(top, tg.hate[k]);\n" +
"    if ((tg.hate[e.id] || 0) < top * 0.9 + 1 && this.canUse(e, 'flash', tg, 0, true)) this.useAbil(e, 'flash', tg);\n" +
"    if (e.hp < e.mhp * 0.55 && this.canUse(e, 'sentinel', null, 0, true)) this.useAbil(e, 'sentinel', null);\n" +
"    if (e.hp < e.mhp * 0.5 && this.canUse(e, 'cure', null, 0, true)) this.useAbil(e, 'cure', null);\n" +
"    if (tg.tp >= 800 && ED.mons[tg.kind].tpMove && dist(e, tg) <= e.r + tg.r + 14 && this.canUse(e, 'shieldbash', tg, 0, true)) this.useAbil(e, 'shieldbash', tg);\n" +
"    this.goTo(e, this.slot(e, tg, dt), mdt, 4, 12);\n" +
"    if (dist(e, tg) <= e.r + tg.r + 8) {\n" +
"      e.sw -= dt; if (e.sw <= 0) { e.sw = e.delay; this.swing(e, tg); }\n" +
"      if (e.tp >= 1000 && !tg.dead && (can || e.tp >= 2000)) this.useWS(e, 'bash', tg);\n" +
"    }\n" +
"  };\n  ";

var SEP = "/* nobody stands inside anybody else: push overlapping bodies apart (the player gives way least) */\n" +
"  G.separate = function () {\n" +
"    var p = this.p, list = this.party().concat(this.mons.filter(function (m) { return !m.dead && Math.abs(m.x - p.x) < 700 && Math.abs(m.y - p.y) < 500; }));\n" +
"    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {\n" +
"      var a = list[i], b = list[j], min = (a.r + b.r) * 0.92, dx = a.x - b.x, dy = a.y - b.y;\n" +
"      if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue;\n" +
"      var d = Math.hypot(dx, dy); if (d >= min) continue;\n" +
"      if (d < 0.01) { var an = a.id * 2.399 + b.id; dx = Math.cos(an); dy = Math.sin(an); d = 1; }\n" +
"      var push = (min - d) * 0.5, ia = a.isPlayer || a.kind === 'boss' ? 0.3 : 1, ib = b.isPlayer || b.kind === 'boss' ? 0.3 : 1, ka = push * ia / (ia + ib), kb = push * ib / (ia + ib);\n" +
"      a.x += dx / d * ka; a.y += dy / d * ka; b.x -= dx / d * kb; b.y -= dy / d * kb;\n" +
"      [a, b].forEach(function (e) { e.x = Math.max(12, Math.min(ED.W - 12, e.x)); e.y = Math.max(40, Math.min(ED.H - 12, e.y)); });\n" +
"    }\n" +
"    for (var k = 0; k < list.length; k++) this.block(list[k]);\n" +
"  };\n  ";

ed('core.js', function (s) {
  s = region(s, "G.summon = function (id) {", "G.dismissAll", SUMMON);
  s = region(s, "G.trustAI = function (e, dt) {", "G.monAI = function", SEP + TAI);
  s = must(s, "this.mons.forEach(function (m) { self.monAI(m, dt); });", "this.mons.forEach(function (m) { self.monAI(m, dt); });\n    this.separate();\n    var dfa = Math.atan2(Math.sin(p.face - (this.fa || 0)), Math.cos(p.face - (this.fa || 0))); this.fa = (this.fa || 0) + dfa * Math.min(1, dt * 1.5);");
  s = must(s, "if (m.asleep > t) return;", "if (m.asleep > t || m.stun > t) return;");
  s = must(s, "m.stolen = false; m.dead = false; };", "m.stolen = false; m.stun = 0; m.dead = false; };");
  s = must(s, "amt = Math.max(1, Math.round(amt)); dst.hp -= amt;", "if (src.team === 'm' && dst.buffs && dst.buffs.sentinel > this.t) amt *= 0.5;\n    amt = Math.max(1, Math.round(amt)); dst.hp -= amt;");
  s = must(s, "this.emit('swing', a, b);\n", "this.emit('swing', a, b); if (a.ranged) this.emit('arrow', a, b);\n");
  s = must(s, "if (dist(src, dst) > src.r + dst.r + 14) { if (src.isPlayer)", "if (dist(src, dst) > (src.ranged ? 210 : src.r + dst.r + 14)) { if (src.isPlayer)");
  s = must(s, "(id === 'steal' ? src.r + dst.r + 14 : 260)", "(id === 'steal' || id === 'shieldbash' ? src.r + dst.r + 14 : 260)");
  s = must(s, "if (a.t === 'ally') dst = this.lowest();", "if (a.t === 'ally') dst = src.selfOnly ? src : this.lowest();");
  s = must(s, "if (id === 'provoke') {", "if (id === 'provoke' || id === 'flash') {");
  s = must(s, "    else if (id === 'sneak') { src.buffs.sneak = 1;", "    else if (id === 'shieldbash') { dst.stun = this.t + 3; this.addHate(dst, src, 80); this.log(nm + ' slam' + (src.isPlayer ? '' : 's') + ' a shield into the ' + dst.name + '. It is stunned!', 'ws'); this.text(dst, 'Stun', '#ffe060'); }\n    else if (id === 'sentinel') { src.buffs.sentinel = this.t + 10; this.log(nm + (src.isPlayer ? ' raise' : ' raises') + ' a guard: damage taken is halved for 10s.', 'ws'); this.text(src, 'Sentinel', '#9fd0ff'); }\n    else if (id === 'sneak') { src.buffs.sneak = 1;");
  s = must(s, "Math.round((20 + 7 * lv) * rnd(0.92, 1.08))", "Math.round((20 + 7 * lv) * rnd(0.92, 1.08) * (src.tid === 'tank' ? 0.6 : 1))");
  s = must(s, "this.text(dst, nm, '#ffd060');", "this.text(dst, nm + ' +' + bonus, '#ffd060');");
  /* XP float and level-up moment */
  s = must(s, "j.xp += xp; this.log('You gain '", "j.xp += xp; this.text(this.p, '+' + xp + ' XP', '#c9a0ff'); this.log('You gain '");
  var a = s.indexOf("        j.xp -= ED.xpNeed(j.lv); j.lv++; this.recalc(true);"), b = s.indexOf("        Object.keys(ED.abil).forEach(function (k) { var a = ED.abil[k]; if (a.job === self.sv.main && a.lvl === j.lv)");
  if (a < 0 || b < 0) console.log('NO LEVEL REGION');
  else s = s.slice(0, a) +
    "        var p0 = this.p, o = { hp: p0.mhp, mp: p0.mmp, atk: p0.atk, def: p0.def };\n" +
    "        j.xp -= ED.xpNeed(j.lv); j.lv++; this.recalc(true);\n" +
    "        this.log('You reach level ' + j.lv + '!', 'level');\n" +
    "        this.log('HP +' + (p0.mhp - o.hp) + '   MP +' + (p0.mmp - o.mp) + '   Attack +' + Math.round(p0.atk - o.atk) + '   Defense +' + Math.round(p0.def - o.def) + '   (HP and MP restored)', 'level');\n" +
    "        this.emit('levelup', p0, null, 'LEVEL UP!', { lv: j.lv });\n" +
    "        this.trusts.forEach(function (tr) { self.setTrustLevel(tr, self.tdef(tr.tid), j.lv); self.emit('levelup', tr, null, '', { small: 1 }); });\n" + s.slice(b);
  return s;
});
console.log('patched');
