/* one-off patch used while building v3.3 (new battle/boss tracks and engine features); kept for reference */
var fs = require('fs');
function ed(f, fn) { var s = fs.readFileSync(f, 'utf8'); s = fn(s); fs.writeFileSync(f, s); }
function must(s, a, b) { if (!s.includes(a)) { console.log('MISSING', a.slice(0, 80)); return s; } return s.split(a).join(b); }

ed('tracks.js', function (s) {
  var i = s.indexOf('  /* BATTLE:'), j = s.indexOf('  /* VICTORY');
  if (i < 0 || j < 0) { console.log('NO BATTLE REGION'); return s; }
  s = s.slice(0, i) + fs.readFileSync('tools/new-battle-tracks.txt', 'utf8') + s.slice(j);
  s = must(s, "TRACKS.field = { tempo: 84, root: 50, mode: 'dor', fade: 2.2,", "TRACKS.field = { tempo: 84, root: 50, mode: 'dor', fade: 1.5,");
  s = must(s, "quality m minor,", "quality m minor,");
  return s;
});

var NEW = "  function parseMel(str) {\n" +
"    var m = {}, pos = 0; str.replace(/\\|/g, ' ').split(/\\s+/).filter(Boolean).forEach(function (tk) { var p = tk.split(':'); if (p[0] !== 'r') m[pos] = [parseInt(p[0], 10), +p[1], /\\+$/.test(p[0]) ? 1 : 0]; pos += +p[1]; });\n" +
"    return m;\n  }\n" +
"  function prep(spec) {\n" +
"    if (spec._ok) return; spec._ok = true; spec._bars = [];\n" +
"    var names = (spec.intro ? [spec.intro] : []).concat(spec.order); spec._intro = spec.intro ? spec.secs[spec.intro].chords.split(/\\s+/).length : 0;\n" +
"    names.forEach(function (name) {\n" +
"      var s = spec.secs[name];\n" +
"      if (!s._ch) { s._ch = s.chords.split(/\\s+/).map(function (c) { var m = /^(-?\\d+)([mMsnkp])$/.exec(c); return { r: +m[1], n: QUAL[m[2]] }; }); s._m = parseMel(s.mel); if (s.horn) s._h = parseMel(s.horn); }\n" +
"      for (var b = 0; b < s._ch.length; b++) spec._bars.push({ s: s, b: b, nb: s._ch.length });\n" +
"    });\n" +
"  }\n" +
"  function deg(spec, d, oct, acc) { var m = MODE[spec.mode]; return spec.root + m[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) + 12 * oct + (acc || 0); }\n" +
"  function cym(trk, t, v) { noise(t, 1.3, 0.16 * v, 'highpass', 5200, 0, trk.tg); noise(t, 0.5, 0.1 * v, 'bandpass', 9000, 0, trk.tg); }\n" +
"  function tom(trk, t, v, f) { tone(f, t, 0.22, 'sine', 0.45 * v, f * 0.6, trk.tg); noise(t, 0.05, 0.1 * v, 'bandpass', 500, 0, trk.tg); }\n" +
"  function organ(trk, f, t, d, p) { var o = { a: 0.02, r: 0.12 }; nt(trk, 'sine', f, t, d, p, o); nt(trk, 'sine', f * 2, t, d, p * 0.5, o); nt(trk, 'sine', f * 3, t, d, p * 0.25, o); nt(trk, 'square', f, t, d, p * 0.18, { a: 0.02, r: 0.12, lp: 900 }); }\n" +
"  /* drum grids, 16 sixteenths per bar: k = timpani/taiko, t = taiko pickups, sn = snare, hat = hats */\n" +
"  var DR = {\n" +
"    march: { k: [0, 8], t: [6, 14], sn: [4, 7, 10, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14] },\n" +
"    drive: { k: [0, 6, 8, 14], sn: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },\n" +
"    build: { k: [0, 8], sn: [4, 12], hat: [] },\n" +
"    bossdt: { k: [0, 3, 6, 11, 14], sn: [8], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], hv: 0.4 },\n" +
"    intro: { troll: 1, k: [], sn: [], hat: [] }\n" +
"  };\n" +
"  function sub16(trk, s, b, q, t, root, nb) {\n" +
"    var st = DR[s.drums], sd = trk.sd;\n" +
"    if (s.ost16 && s.ost16[q]) { var o = s.ost16[q], n = root - 12 + (o === 2 ? 7 : o === 3 ? 12 : 0); nt(trk, 'sawtooth', fq(n), t, sd * 0.42, 0.065, { a: 0.004, r: 0.04, lp: o > 1 ? 1700 : 1150 }); nt(trk, 'triangle', fq(n - 12), t, sd * 0.42, 0.08, { a: 0.004, r: 0.04 }); }\n" +
"    if (!st) return;\n" +
"    if (st.troll) timp(trk, t, 0.25 + 0.75 * q / 15, fq(root - 12));\n" +
"    var inRoll = s.roll && b >= nb - s.roll, rp = inRoll ? ((b - (nb - s.roll)) * 16 + q) / (s.roll * 16) : 0;\n" +
"    if (st.k.indexOf(q) >= 0) { if (q === 0) timp(trk, t, 0.95, fq(root - 12)); else taiko(trk, t, 0.8); }\n" +
"    if (st.t && st.t.indexOf(q) >= 0) taiko(trk, t, 0.6);\n" +
"    if (inRoll) snare(trk, t, 0.25 + 0.75 * rp);\n" +
"    else if (b % 4 === 3 && q >= 12 && st.sn.length) tom(trk, t, 0.8, [210, 175, 140, 110][q - 12]);\n" +
"    else if (st.sn.indexOf(q) >= 0) snare(trk, t, q % 4 === 0 ? 0.9 : 0.55);\n" +
"    if (st.hat.length && st.hat.indexOf(q) >= 0) hat(trk, t, (st.hv || 1) * (q % 4 === 0 ? 1 : 0.6));\n" +
"    if (b === 0 && q === 0) cym(trk, t, s.drums === 'intro' ? 1.3 : 1);\n" +
"  }\n" +
"  function playStep(trk, t) {\n" +
"    var spec = trk.spec, i = trk.i, nbt = spec._bars.length, gb = Math.floor(i / 8);\n" +
"    if (gb >= nbt) gb = spec._intro + (gb - spec._intro) % (nbt - spec._intro);\n" +
"    var bar = spec._bars[gb], s = bar.s, b = bar.b, nb = bar.nb, k = i % 8, sd = trk.sd, ch = s._ch[b % nb], root = spec.root + ch.r;\n" +
"    if (k === 0) {\n" +
"      if (s.pad) ch.n.forEach(function (n) { nt(trk, 'sawtooth', fq(root + 12 + n), t, sd * 7.8, 0.03, { a: 0.5, r: 0.7, det: 6, lp: 1100 }); });\n" +
"      if (s.choir) ch.n.slice(0, 3).forEach(function (n) { choir(trk, fq(root + 12 + n), t, sd * 7.5, 0.05); });\n" +
"      if (s.bell && b % s.bell === 0) bell(trk, fq(root + 36 + (b % 2 ? 7 : 0)), t, 0.07);\n" +
"    }\n" +
"    if (s.bass && (k === 0 || (s.bass === 2 && k === 4))) nt(trk, 'triangle', fq(root - 12 + (k === 4 && b % 2 ? 7 : 0)), t, sd * 3.6, 0.17, { a: 0.01, r: 0.25, lp: 520 });\n" +
"    if (s.bassp && s.bassp[k]) { var v = s.bassp[k], bn = root - 12 + (v === 2 ? 7 : v === 3 ? 12 : 0); nt(trk, 'triangle', fq(bn), t, sd * 0.85, 0.17, { a: 0.004, r: 0.05, lp: 650 }); nt(trk, 'sawtooth', fq(bn), t, sd * 0.85, 0.05, { a: 0.004, r: 0.05, lp: 450 }); }\n" +
"    if (s.harp && s.hg) { var idx = s.harp[k]; if (idx >= 0) { var arp = ch.n.concat(ch.n.map(function (n) { return n + 12; })); pluck(trk, fq(root + 12 + arp[idx % arp.length]), t, s.hg, 0.3); } }\n" +
"    if (s.ost && s.ost[k]) nt(trk, 'sawtooth', fq(root + (k % 4 === 2 ? 7 : 0)), t, sd * 0.8, 0.055, { a: 0.005, r: 0.05, lp: 1500 });\n" +
"    if (s.organ && (k === 0 || k === 4)) ch.n.forEach(function (n) { organ(trk, fq(root + 12 + n), t, sd * 3.9, 0.035); });\n" +
"    var se = s.se || 1;\n" +
"    if (s.stab && s.stab[k] && b % se === se - 1) { var sl = (s.drums === 'intro' && k === 0) ? sd * 3.4 : sd * 0.9; ch.n.forEach(function (n) { nt(trk, 'sawtooth', fq(root + 12 + n), t, sl, 0.045, { a: 0.006, r: 0.07, det: 9, lp: 3600 }); }); nt(trk, 'triangle', fq(root + 24 + ch.n[0]), t, sl, 0.06, { a: 0.006, r: 0.07 }); }\n" +
"    if (s.rise) { var prog = (b * 8 + k) / (nb * 8); nt(trk, 'sawtooth', fq(spec.root + 24 + Math.floor(prog * s.rise)), t, sd * 0.9, 0.02 + 0.05 * prog, { a: 0.01, r: 0.05, det: 9, lp: 2600 }); }\n" +
"    var ev = s._m[b * 8 + k];\n" +
"    if (ev) {\n" +
"      var f = fq(deg(spec, ev[0], s.oct == null ? 1 : s.oct, ev[2])), dur = ev[1] * sd * 0.94;\n" +
"      if (s.lead === 'flute') { nt(trk, 'sine', f, t, dur, 0.15, { a: 0.05, r: 0.14, vib: 1, lp: 5200, send: 0.35 }); nt(trk, 'triangle', f, t, dur, 0.05, { a: 0.05, r: 0.14, vib: 1 }); }\n" +
"      else if (s.lead === 'bow') { nt(trk, 'sawtooth', f, t, dur, 0.06, { a: 0.03, r: 0.1, det: 7, lp: 2600, vib: 1, send: 0.2 }); nt(trk, 'sine', f * 2, t, dur, 0.04, { a: 0.03, r: 0.1, vib: 1 }); }\n" +
"      else if (s.lead === 'soar') { nt(trk, 'sawtooth', f, t, dur, 0.075, { a: 0.02, r: 0.1, det: 8, lp: 3400, vib: 1, send: 0.12 }); nt(trk, 'triangle', f * 2, t, dur, 0.04, { a: 0.02, r: 0.1, vib: 1 }); nt(trk, 'sine', f, t, dur, 0.05, { a: 0.02, r: 0.1, vib: 1 }); }\n" +
"      else if (s.lead === 'choir') choir(trk, f, t, dur, 0.09);\n" +
"    }\n" +
"    var hv = s._h && s._h[b * 8 + k];\n" +
"    if (hv) { var hf = fq(deg(spec, hv[0], 0, hv[2])), hd = hv[1] * sd * 0.96; nt(trk, 'sawtooth', hf, t, hd, 0.06, { a: 0.04, r: 0.12, lp: 1250, vib: 1 }); nt(trk, 'triangle', hf, t, hd, 0.06, { a: 0.04, r: 0.12 }); }\n" +
"    if (s.ost16 || DR[s.drums]) { sub16(trk, s, b, k * 2, t, root, nb); sub16(trk, s, b, k * 2 + 1, t + sd / 2, root, nb); }\n" +
"    var dr = s.drums;\n" +
"    if (dr === 'soft') { if (k === 0 && b % 2 === 0) timp(trk, t, 0.5, fq(root - 12)); }\n" +
"    else if (dr === 'epic') { if (k === 0) timp(trk, t, 0.8, fq(root - 12)); if (k === 4) timp(trk, t, 0.5, fq(root - 5)); if (b === nb - 1 && k >= 6) timp(trk, t, 0.6, fq(root - 12)); if (k === 0 && b === 0) taiko(trk, t, 0.7); }\n" +
"  }\n";

ed('audio.js', function (s) {
  var i = s.indexOf("  function prep(spec) {"), j = s.indexOf("  function startTrack(name, fade) {");
  if (i < 0 || j < 0) { console.log('NO ENGINE REGION'); return s; }
  s = s.slice(0, i) + NEW + s.slice(j);
  s = must(s, "tg.gain.linearRampToValueAtTime(1, now + fade); tg.connect(mus);", "tg.gain.linearRampToValueAtTime(spec.gain || 1, now + fade); tg.connect(mus);\n    var rs = ctx.createGain(); rs.gain.value = spec.rev == null ? 0.4 : spec.rev; tg.connect(rs); rs.connect(revIn);");
  s = must(s, "nodes: [dl, dn, fb, lp],", "nodes: [dl, dn, fb, lp, rs],");
  s = must(s, "var ms = ctx.createGain(); ms.gain.value = 0.4; mus.connect(ms); ms.connect(revIn); var fs", "var fs");
  s = must(s, "if (cur) drop(cur, Math.min(fade + 0.6, 2.4));", "if (cur) drop(cur, Math.min(fade * 1.3 + 0.1, 2.4));");
  return s;
});

ed('test-music.js', function (s) {
  s = must(s, "    var bs = s.mel.split('|')", "    ['mel', 'horn'].forEach(function (key) { if (!s[key]) return; var hb = s[key].split('|').map(function (b) { return b.trim(); }); assert.strictEqual(hb.length, ch.length, name + ' ' + sn + ' ' + key + ' bars'); hb.forEach(function (b, i) { var sum = 0; b.split(/\\s+/).forEach(function (t) { assert(/^(-?\\d+\\+?|r):\\d+$/.test(t), name + ' ' + sn + ' bad token ' + t); sum += +t.split(':')[1]; }); assert.strictEqual(sum, 8, name + ' ' + sn + ' ' + key + ' bar ' + (i + 1) + ' sums to ' + sum); }); });\n    if (s.ost16) assert.strictEqual(s.ost16.length, 16, name + ' ' + sn + ' ost16'); if (s.bassp) assert.strictEqual(s.bassp.length, 8); if (s.stab) assert.strictEqual(s.stab.length, 8);\n    var bs = s.mel.split('|')");
  s = must(s, "b.split(/\\s+/).forEach(function (t) { assert(/^(-?\\d+|r):\\d+$/.test(t), name + ' ' + sn + ' bad token ' + t); sum += +t.split(':')[1]; }); assert.strictEqual(sum, 8, name + ' ' + sn + ' bar ' + (i + 1) + ' sums to ' + sum); });\n    bars += ch.length;", "b.split(/\\s+/).forEach(function (t) { assert(/^(-?\\d+\\+?|r):\\d+$/.test(t), name + ' ' + sn + ' bad token ' + t); sum += +t.split(':')[1]; }); assert.strictEqual(sum, 8, name + ' ' + sn + ' bar ' + (i + 1) + ' sums to ' + sum); });\n    bars += ch.length;");
  s = must(s, "  sp.order.forEach(function (sn) {", "  (sp.intro ? [sp.intro] : []).concat(sp.order).forEach(function (sn) {");
  s = must(s, "var secs = bars * 4 * 60 / sp.tempo;", "var introBars = sp.intro ? sp.secs[sp.intro].chords.split(/\\s+/).length : 0, secs = (bars - introBars) * 4 * 60 / sp.tempo;");
  s = must(s, "loop = TR[name].order.reduce(function (a, s) { return a + TR[name].secs[s].chords.split(/\\s+/).length; }, 0) * 4 * 60 / TR[name].tempo;", "loop = ((TR[name].intro ? 1 : 0) + TR[name].order.reduce(function (a, s) { return a + TR[name].secs[s].chords.split(/\\s+/).length; }, 0)) * 4 * 60 / TR[name].tempo + 4;");
  return s;
});
console.log('music patched');
