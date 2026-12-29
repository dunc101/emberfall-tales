/* Emberfall Tales - all sound is synthesized with the Web Audio API. No audio files.
   Sound effects (S) + a small music sequencer that plays the tracks in tracks.js. */
(function () {
  var TR = (typeof module !== 'undefined' && typeof require !== 'undefined') ? require('./tracks.js') : window.TRACKS;
  var ctx = null, master, sfx, mus, revIn, lfoG, nbuf, lastPlay = {}, cur = null, want = 'field', timer = null;
  var st = { vol: 0.6, mus: 0.7, fx: 0.8, muted: false };
  try { var sv = JSON.parse(localStorage.getItem('emberfall_audio') || '{}'); ['vol', 'mus', 'fx'].forEach(function (k) { if (typeof sv[k] === 'number') st[k] = Math.max(0, Math.min(1, sv[k])); }); st.muted = !!sv.muted; } catch (e) { }
  function save() { try { localStorage.setItem('emberfall_audio', JSON.stringify(st)); } catch (e) { } }
  function apply() { if (!master) return; master.gain.value = st.muted ? 0 : st.vol * st.vol; sfx.gain.value = st.fx; mus.gain.value = st.mus * 0.6; }

  /* ---------- basic voices ---------- */
  function tone(f, t, d, type, g, to, dest) {
    var o = ctx.createOscillator(), a = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(dest || sfx); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(t, d, g, ft, f0, f1, dest) {
    var n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = nbuf; f.type = ft; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = 1.2;
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.015); a.gain.exponentialRampToValueAtTime(0.0001, t + d); n.connect(f); f.connect(a); a.connect(dest || sfx); n.start(t, Math.random() * 0.5); n.stop(t + d + 0.03);
  }
  var S = {
    hit: function (t) { noise(t, 0.08, 0.35, 'bandpass', 1800, 600); tone(150, t, 0.1, 'sine', 0.3, 60); },
    miss: function (t) { noise(t, 0.14, 0.13, 'highpass', 2500, 1200); },
    ws: function (t) { noise(t, 0.35, 0.35, 'bandpass', 400, 3200); tone(300, t, 0.3, 'sawtooth', 0.08, 900); S.hit(t + 0.2); },
    fire: function (t) { noise(t, 0.55, 0.4, 'lowpass', 3200, 300); for (var i = 0; i < 7; i++) noise(t + 0.1 + Math.random() * 0.5, 0.03, 0.2, 'highpass', 3500); },
    blizzard: function (t) { [1568, 2093, 2637, 3136].forEach(function (f, i) { tone(f, t + i * 0.06, 0.55, 'sine', 0.11); }); noise(t, 0.3, 0.06, 'highpass', 6000); },
    cure: function (t) { [659, 784, 988].forEach(function (f, i) { tone(f, t + i * 0.11, 1.0, 'sine', 0.14); tone(f * 2, t + i * 0.11, 0.6, 'sine', 0.04); }); },
    protect: function (t) { tone(220, t, 1.1, 'triangle', 0.14); tone(330, t + 0.05, 1.05, 'triangle', 0.1); tone(440, t + 0.1, 1, 'sine', 0.05); },
    sleep: function (t) { tone(140, t, 1.3, 'sine', 0.25, 90); tone(210, t + 0.1, 1.2, 'sine', 0.08, 140); },
    /* Provoke: two chest thumps, a deep synth shout, an orb whoosh, then the impact (timed to the animation) */
    provoke: function (t) {
      [0.08, 0.26, 0.44].forEach(function (d) { tone(88, t + d, 0.16, 'sine', 0.6, 48); noise(t + d, 0.07, 0.2, 'lowpass', 380); });
      shout(t + 0.58); for (var i = 0; i < 9; i++) noise(t + 0.6 + i * 0.033, 0.03, 0.1, 'highpass', 4500);
      tone(160, t + 0.58, 0.3, 'sine', 0.1, 420); noise(t + 0.86, 0.36, 0.26, 'bandpass', 400, 2800);
      tone(70, t + 1.2, 0.95, 'sine', 0.75, 28); noise(t + 1.2, 0.6, 0.4, 'lowpass', 320, 90); noise(t + 1.2, 0.25, 0.24, 'bandpass', 1500, 300); tone(1400, t + 1.21, 0.12, 'square', 0.05, 500);
    },
    flash: function (t) { tone(1400, t + 0.2, 0.3, 'triangle', 0.08, 2800); noise(t + 0.2, 0.3, 0.22, 'highpass', 3000, 8000); tone(2093, t + 0.5, 0.5, 'sine', 0.06); tone(2637, t + 0.55, 0.5, 'sine', 0.04); },
    berserk: function (t) { tone(90, t, 0.6, 'sawtooth', 0.16, 190); noise(t, 0.4, 0.12, 'lowpass', 500, 1500); },
    sneak: function (t) { noise(t, 0.3, 0.05, 'highpass', 4000); },
    steal: function (t) { tone(1318, t, 0.12, 'square', 0.07); tone(1760, t + 0.09, 0.2, 'square', 0.07); },
    chain: function (t) { [262, 330, 392, 523].forEach(function (f) { tone(f, t, 1.4, 'sawtooth', 0.07); tone(f * 2, t, 1.2, 'triangle', 0.07); }); tone(65, t, 1.2, 'sine', 0.3); noise(t, 0.5, 0.2, 'bandpass', 300, 5000); },
    burst: function (t) { for (var i = 0; i < 9; i++) tone(1500 + Math.random() * 2600, t + i * 0.045, 0.18, 'sine', 0.09); },
    level: function (t) { levelJingle(t); },
    death: function (t) { tone(320, t, 0.5, 'sawtooth', 0.18, 60); noise(t, 0.4, 0.2, 'lowpass', 1500, 200); },
    monmove: function (t) { tone(70, t, 0.8, 'sine', 0.5, 35); noise(t, 0.7, 0.3, 'lowpass', 900, 150); },
    step: function (t) { noise(t, 0.05, 0.06, 'lowpass', 600); },
    click: function (t) { tone(820, t, 0.05, 'sine', 0.1); },
    drawblade: function (t) { noise(t, 0.34, 0.26, 'highpass', 3500, 9500); tone(2600, t, 0.28, 'triangle', 0.08, 4300); tone(900, t, 0.03, 'square', 0.06); },
    drawstaff: function (t) { tone(262, t, 0.7, 'triangle', 0.09, 392); tone(392, t + 0.05, 0.65, 'sine', 0.07, 523); tone(1568, t + 0.3, 0.3, 'sine', 0.035); },
    drawbow: function (t) { tone(110, t, 0.34, 'sawtooth', 0.045, 165); noise(t, 0.32, 0.07, 'bandpass', 700, 1400); tone(330, t + 0.3, 0.16, 'triangle', 0.05, 240); },
    sheathe: function (t) { noise(t, 0.2, 0.13, 'highpass', 5200, 2400); tone(1800, t + 0.12, 0.09, 'sine', 0.05, 1200); tone(700, t + 0.2, 0.03, 'square', 0.05); },
    summonstart: function (t) { tone(130, t, 4.6, 'sine', 0.08, 260); tone(196, t, 4.6, 'triangle', 0.05, 392); for (var i = 0; i < 10; i++) tone(1200 + Math.random() * 1500, t + 0.4 + i * 0.42, 0.5, 'sine', 0.03); },
    summon: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.06, 1.2, 'sine', 0.09); tone(f * 2, t + i * 0.06, 0.7, 'triangle', 0.03); }); noise(t, 0.5, 0.2, 'bandpass', 500, 4000); tone(98, t, 0.9, 'sine', 0.35); },
    arrow: function (t) { noise(t, 0.12, 0.14, 'bandpass', 2500, 900); tone(900, t, 0.1, 'triangle', 0.04, 400); },
    shieldbash: function (t) { tone(180, t, 0.18, 'square', 0.1, 70); noise(t, 0.12, 0.2, 'bandpass', 1500, 500); }
  };
  S.sentinel = S.protect; S.fire2 = S.fire; S.cure2 = S.cure; S.cure3 = S.cure;
  S.stone = function (t) { tone(120, t, 0.25, 'sine', 0.35, 55); noise(t, 0.2, 0.25, 'lowpass', 900, 200); };
  S.gale = function (t) { noise(t, 0.5, 0.3, 'bandpass', 600, 3500); tone(500, t, 0.4, 'sine', 0.05, 1200); };
  S.thunder = function (t) { noise(t, 0.12, 0.4, 'highpass', 3000, 8000); noise(t + 0.1, 0.5, 0.25, 'lowpass', 1200, 150); tone(80, t + 0.1, 0.4, 'sine', 0.3, 40); };
  S.smite = function (t) { [1175, 1568, 2093].forEach(function (f, i) { tone(f, t + i * 0.05, 0.6, 'sine', 0.1); }); noise(t, 0.2, 0.12, 'highpass', 5000); };
  S.quest = function (t) { [659, 784, 988].forEach(function (f, i) { tone(f, t + i * 0.1, 0.6, 'triangle', 0.09); }); tone(1319, t + 0.35, 0.8, 'sine', 0.06); };
  S.wardlight = function (t) { [523, 784, 1047, 1568].forEach(function (f, i) { tone(f, t + i * 0.12, 1.2, 'sine', 0.09); }); noise(t, 0.8, 0.18, 'bandpass', 400, 5000); tone(80, t, 0.8, 'sine', 0.3, 40); };
  S.learn = function (t) { [784, 988, 1319, 1568].forEach(function (f, i) { tone(f, t + i * 0.09, 0.5, 'triangle', 0.09); }); };
  function shout(t) {
    var o = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.4); f1.type = 'bandpass'; f1.frequency.value = 700; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.5); noise(t, 0.35, 0.12, 'bandpass', 900, 0);
  }
    function brass(f, t, d, g, dest) {
    var fl = ctx.createBiquadFilter(), a = ctx.createGain(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(2800, t + 0.12); fl.frequency.linearRampToValueAtTime(1500, t + d);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.04); a.gain.setValueAtTime(g, t + d * 0.7); a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35);
    [-7, 7].forEach(function (dt) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + d + 0.4); }); fl.connect(a); a.connect(dest);
  }
  /* level-up chime (original): a quick celesta rise over Ab maj9 with a small falling flourish, then a held Abmaj9 under a warm brass and string swell, twinkling highs and a long airy tail */
  function swell(f, t, d, g, dest) {
    var fl = ctx.createBiquadFilter(), a = ctx.createGain(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(380, t); fl.frequency.linearRampToValueAtTime(2200, t + 0.5); fl.frequency.linearRampToValueAtTime(1100, t + d);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.38); a.gain.setValueAtTime(g, t + d * 0.55); a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6);
    [-9, 0, 9].forEach(function (dt) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + d + 0.65); }); fl.connect(a); a.connect(dest);
  }
  function celesta(f, t, g, dest) { tone(f, t, 1.0, 'sine', g, 0, dest); tone(f * 4, t, 0.28, 'sine', g * 0.3, 0, dest); tone(f * 2, t, 0.5, 'triangle', g * 0.25, 0, dest); }
  function levelJingle(t) {
    var jb = ctx.createGain(), rv = ctx.createGain(); jb.connect(sfx); rv.gain.value = 0.85; jb.connect(rv); rv.connect(revIn);
    [[311.13, 0], [415.3, 0.085], [523.25, 0.17], [622.25, 0.25], [783.99, 0.33]].forEach(function (n) { celesta(n[0], t + n[1], 0.11, jb); });
    celesta(932.33, t + 0.44, 0.09, jb); celesta(830.61, t + 0.5, 0.08, jb);
    var c = t + 0.62; [207.65, 311.13, 523.25, 783.99].forEach(function (f) { swell(f, c, 1.3, 0.035, jb); }); swell(932.33, c + 0.05, 1.2, 0.02, jb);
    tone(103.83, c, 1.6, 'sine', 0.26, 0, jb); [415.3, 523.25, 622.25, 783.99, 932.33].forEach(function (f) { celesta(f, c, 0.05, jb); });
    [1661, 2093, 2489, 3136, 2093, 3322].forEach(function (f, i) { tone(f, c + 0.12 + i * 0.13, 0.7, 'sine', 0.032, 0, jb); tone(f * 2.76, c + 0.12 + i * 0.13, 0.25, 'sine', 0.008, 0, jb); });
    noise(c, 0.5, 0.05, 'highpass', 5000, 9000, jb);
  }

  /* ---------- music voices (all go to a track's gain node; trk.dl is its delay send) ---------- */
  function fq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function nt(trk, type, f, t, dur, peak, o) {
    o = o || {}; var a = o.a == null ? 0.01 : o.a, r = o.r == null ? 0.1 : o.r, g = ctx.createGain(), inn = g; dur = Math.max(dur, a + 0.03);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    if (o.lp) { var fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; fl.Q.value = o.q || 0.7; fl.connect(g); inn = fl; }
    (o.det ? [-o.det, o.det] : [0]).forEach(function (d) { var os = ctx.createOscillator(); os.type = type; os.frequency.value = f; os.detune.value = d; if (o.vib) lfoG.connect(os.detune); os.connect(inn); os.start(t); os.stop(t + dur + r + 0.05); });
    g.connect(trk.tg); if (o.send) { var s = ctx.createGain(); s.gain.value = o.send; g.connect(s); s.connect(trk.dl); }
  }
  function pluck(trk, f, t, peak, send) {
    var g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.004); g.gain.setTargetAtTime(0.0001, t + 0.01, 0.2);
    o1.type = 'triangle'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = 0.35; o1.connect(g); o2.connect(g2); g2.connect(g);
    o1.start(t); o2.start(t); o1.stop(t + 1.5); o2.stop(t + 1.5); g.connect(trk.tg); var s = ctx.createGain(); s.gain.value = send || 0.25; g.connect(s); s.connect(trk.dl);
  }
  function bell(trk, f, t, peak) {
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * p[0]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * p[1], t + 0.004); g.gain.setTargetAtTime(0.0001, t + 0.01, 0.45); o.connect(g); g.connect(trk.tg); o.start(t); o.stop(t + 2.4); });
  }
  function choir(trk, f, t, dur, peak) {
    dur = Math.max(dur, 0.8); var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.7); g.gain.setValueAtTime(peak, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.9);
    [700, 1150].forEach(function (cf) { var b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = cf; b.Q.value = 4; b.connect(g); [-9, 9].forEach(function (d) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(b); o.start(t); o.stop(t + dur + 1); }); });
    g.connect(trk.tg);
  }
  function taiko(trk, t, v) { tone(96, t, 0.42, 'sine', 0.6 * v, 42, trk.tg); noise(t, 0.12, 0.22 * v, 'lowpass', 420, 120, trk.tg); }
  function timp(trk, t, v, f) { tone(f, t, 0.7, 'sine', 0.5 * v, f * 0.82, trk.tg); noise(t, 0.08, 0.14 * v, 'bandpass', 200, 0, trk.tg); }
  function snare(trk, t, v) { noise(t, 0.14, 0.2 * v, 'highpass', 1500, 0, trk.tg); tone(190, t, 0.08, 'triangle', 0.15 * v, 120, trk.tg); }
  function hat(trk, t, v) { noise(t, 0.04, 0.07 * v, 'highpass', 7000, 0, trk.tg); }

  /* ---------- sequencer ---------- */
  var QUAL = { m: [0, 3, 7], M: [0, 4, 7], s: [0, 2, 7], n: [0, 4, 7, 11], k: [0, 3, 7, 10], p: [0, 7, 12] };
  var MODE = { dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10], lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10] };
  function parseMel(str) {
    var m = {}, pos = 0; str.replace(/\|/g, ' ').split(/\s+/).filter(Boolean).forEach(function (tk) { var p = tk.split(':'); if (p[0] !== 'r') m[pos] = [parseInt(p[0], 10), +p[1], /\+$/.test(p[0]) ? 1 : 0]; pos += +p[1]; });
    return m;
  }
  function prep(spec) {
    if (spec._ok) return; spec._ok = true; spec._bars = [];
    var names = (spec.intro ? [spec.intro] : []).concat(spec.order); spec._intro = spec.intro ? spec.secs[spec.intro].chords.split(/\s+/).length : 0;
    names.forEach(function (name) {
      var s = spec.secs[name];
      if (!s._ch) { s._ch = s.chords.split(/\s+/).map(function (c) { var m = /^(-?\d+)([mMsnkp])$/.exec(c); return { r: +m[1], n: QUAL[m[2]] }; }); s._m = parseMel(s.mel); if (s.horn) s._h = parseMel(s.horn); }
      for (var b = 0; b < s._ch.length; b++) spec._bars.push({ s: s, b: b, nb: s._ch.length });
    });
  }
  function deg(spec, d, oct, acc) { var m = MODE[spec.mode]; return spec.root + m[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) + 12 * oct + (acc || 0); }
  function cym(trk, t, v) { noise(t, 1.3, 0.16 * v, 'highpass', 5200, 0, trk.tg); noise(t, 0.5, 0.1 * v, 'bandpass', 9000, 0, trk.tg); }
  function tom(trk, t, v, f) { tone(f, t, 0.22, 'sine', 0.45 * v, f * 0.6, trk.tg); noise(t, 0.05, 0.1 * v, 'bandpass', 500, 0, trk.tg); }
  function organ(trk, f, t, d, p) { var o = { a: 0.02, r: 0.12 }; nt(trk, 'sine', f, t, d, p, o); nt(trk, 'sine', f * 2, t, d, p * 0.5, o); nt(trk, 'sine', f * 3, t, d, p * 0.25, o); nt(trk, 'square', f, t, d, p * 0.18, { a: 0.02, r: 0.12, lp: 900 }); }
  /* drum grids, 16 sixteenths per bar: k = timpani/taiko, t = taiko pickups, sn = snare, hat = hats */
  var DR = {
    march: { k: [0, 8], t: [6, 14], sn: [4, 7, 10, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    drive: { k: [0, 6, 8, 14], sn: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    build: { k: [0, 8], sn: [4, 12], hat: [] },
    bossdt: { k: [0, 3, 6, 11, 14], sn: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14], hv: 0.5 },
    intro: { troll: 1, k: [], sn: [], hat: [] }
  };
  function sub16(trk, s, b, q, t, root, nb) {
    var st = DR[s.drums], sd = trk.sd;
    if (s.ost16 && s.ost16[q]) { var o = s.ost16[q], n = root - 12 + (o === 2 ? 7 : o === 3 ? 12 : 0); nt(trk, 'sawtooth', fq(n), t, sd * 0.42, 0.09, { a: 0.004, r: 0.04, lp: o > 1 ? 1700 : 1150 }); }
    if (!st) return;
    if (st.troll) timp(trk, t, 0.25 + 0.75 * q / 15, fq(root - 12));
    var inRoll = s.roll && b >= nb - s.roll, rp = inRoll ? ((b - (nb - s.roll)) * 16 + q) / (s.roll * 16) : 0;
    if (st.k.indexOf(q) >= 0) { if (q === 0) timp(trk, t, 0.95, fq(root - 12)); else taiko(trk, t, 0.8); }
    if (st.t && st.t.indexOf(q) >= 0) taiko(trk, t, 0.6);
    if (inRoll) snare(trk, t, 0.25 + 0.75 * rp);
    else if (b % 4 === 3 && q >= 12 && st.sn.length) tom(trk, t, 0.8, [210, 175, 140, 110][q - 12]);
    else if (st.sn.indexOf(q) >= 0) snare(trk, t, q % 4 === 0 ? 0.9 : 0.55);
    if (st.hat.length && st.hat.indexOf(q) >= 0) hat(trk, t, (st.hv || 1) * (q % 4 === 0 ? 1 : 0.6));
    if (b === 0 && q === 0) cym(trk, t, s.drums === 'intro' ? 1.3 : 1);
  }
  function playStep(trk, t) {
    var spec = trk.spec, i = trk.i, nbt = spec._bars.length, gb = Math.floor(i / 8);
    if (gb >= nbt) gb = spec._intro + (gb - spec._intro) % (nbt - spec._intro);
    var bar = spec._bars[gb], s = bar.s, b = bar.b, nb = bar.nb, k = i % 8, sd = trk.sd, ch = s._ch[b % nb], root = spec.root + ch.r;
    if (k === 0) {
      if (s.pad) ch.n.forEach(function (n) { nt(trk, 'sawtooth', fq(root + 12 + n), t, sd * 7.8, 0.03, { a: 0.5, r: 0.7, det: 6, lp: 1100 }); });
      if (s.choir) ch.n.slice(0, 3).forEach(function (n) { choir(trk, fq(root + 12 + n), t, sd * 7.5, 0.05); });
      if (s.bell && b % s.bell === 0) bell(trk, fq(root + 36 + (b % 2 ? 7 : 0)), t, 0.07);
    }
    if (s.bass && (k === 0 || (s.bass === 2 && k === 4))) nt(trk, 'triangle', fq(root - 12 + (k === 4 && b % 2 ? 7 : 0)), t, sd * 3.6, 0.17, { a: 0.01, r: 0.25, lp: 520 });
    if (s.bassp && s.bassp[k]) { var v = s.bassp[k], bn = root - 12 + (v === 2 ? 7 : v === 3 ? 12 : 0); nt(trk, 'triangle', fq(bn), t, sd * 0.85, 0.17, { a: 0.004, r: 0.05, lp: 650 }); nt(trk, 'sawtooth', fq(bn), t, sd * 0.85, 0.05, { a: 0.004, r: 0.05, lp: 450 }); }
    if (s.harp && s.hg) { var idx = s.harp[k]; if (idx >= 0) { var arp = ch.n.concat(ch.n.map(function (n) { return n + 12; })); pluck(trk, fq(root + 12 + arp[idx % arp.length]), t, s.hg, 0.3); } }
    if (s.ost && s.ost[k]) nt(trk, 'sawtooth', fq(root + (k % 4 === 2 ? 7 : 0)), t, sd * 0.8, 0.055, { a: 0.005, r: 0.05, lp: 1500 });
    if (s.organ && (k === 0 || k === 4)) ch.n.forEach(function (n) { organ(trk, fq(root + 12 + n), t, sd * 3.9, 0.035); });
    var se = s.se || 1;
    if (s.stab && s.stab[k] && b % se === se - 1) { var sl = (s.drums === 'intro' && k === 0) ? sd * 3.4 : sd * 0.9; ch.n.forEach(function (n) { nt(trk, 'sawtooth', fq(root + 12 + n), t, sl, 0.045, { a: 0.006, r: 0.07, det: 9, lp: 3600 }); }); nt(trk, 'triangle', fq(root + 24 + ch.n[0]), t, sl, 0.06, { a: 0.006, r: 0.07 }); }
    if (s.rise) { var prog = (b * 8 + k) / (nb * 8); nt(trk, 'sawtooth', fq(spec.root + 24 + Math.floor(prog * s.rise)), t, sd * 0.9, 0.02 + 0.05 * prog, { a: 0.01, r: 0.05, det: 9, lp: 2600 }); }
    var ev = s._m[b * 8 + k];
    if (ev) {
      var f = fq(deg(spec, ev[0], s.oct == null ? 1 : s.oct, ev[2])), dur = ev[1] * sd * 0.94;
      if (s.lead === 'flute') { nt(trk, 'sine', f, t, dur, 0.15, { a: 0.05, r: 0.14, vib: 1, lp: 5200, send: 0.35 }); nt(trk, 'triangle', f, t, dur, 0.05, { a: 0.05, r: 0.14, vib: 1 }); }
      else if (s.lead === 'bow') { nt(trk, 'sawtooth', f, t, dur, 0.06, { a: 0.03, r: 0.1, det: 7, lp: 2600, vib: 1, send: 0.2 }); nt(trk, 'sine', f * 2, t, dur, 0.04, { a: 0.03, r: 0.1, vib: 1 }); }
      else if (s.lead === 'soar') { nt(trk, 'sawtooth', f, t, dur, 0.075, { a: 0.02, r: 0.1, det: 8, lp: 3400, vib: 1, send: 0.12 }); nt(trk, 'triangle', f * 2, t, dur, 0.04, { a: 0.02, r: 0.1, vib: 1 }); nt(trk, 'sine', f, t, dur, 0.05, { a: 0.02, r: 0.1, vib: 1 }); }
      else if (s.lead === 'choir') choir(trk, f, t, dur, 0.09);
    }
    var hv = s._h && s._h[b * 8 + k];
    if (hv) { var hf = fq(deg(spec, hv[0], 0, hv[2])), hd = hv[1] * sd * 0.96; nt(trk, 'sawtooth', hf, t, hd, 0.06, { a: 0.04, r: 0.12, lp: 1250, vib: 1 }); nt(trk, 'triangle', hf, t, hd, 0.06, { a: 0.04, r: 0.12 }); }
    if (s.ost16 || DR[s.drums]) { sub16(trk, s, b, k * 2, t, root, nb); sub16(trk, s, b, k * 2 + 1, t + sd / 2, root, nb); }
    var dr = s.drums;
    if (dr === 'soft') { if (k === 0 && b % 2 === 0) timp(trk, t, 0.5, fq(root - 12)); }
    else if (dr === 'epic') { if (k === 0) timp(trk, t, 0.8, fq(root - 12)); if (k === 4) timp(trk, t, 0.5, fq(root - 5)); if (b === nb - 1 && k >= 6) timp(trk, t, 0.6, fq(root - 12)); if (k === 0 && b === 0) taiko(trk, t, 0.7); }
  }
  function startTrack(name, fade) {
    var spec = TR[name]; prep(spec); var now = ctx.currentTime, tg = ctx.createGain(), dl = ctx.createGain(), dn = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    tg.gain.setValueAtTime(0.0001, now); tg.gain.linearRampToValueAtTime(spec.gain || 1, now + fade); tg.connect(mus);
    var rs = ctx.createGain(); rs.gain.value = spec.rev == null ? 0.4 : spec.rev; tg.connect(rs); rs.connect(revIn);
    dn.delayTime.value = 60 / spec.tempo * 0.75; fb.gain.value = 0.34; lp.type = 'lowpass'; lp.frequency.value = 2400; dl.connect(dn); dn.connect(lp); lp.connect(fb); fb.connect(dn); lp.connect(tg);
    return { name: name, spec: spec, tg: tg, dl: dl, nodes: [dl, dn, fb, lp, rs], i: 0, next: now + 0.06, sd: 60 / spec.tempo / 2, total: spec._bars.length * 8, once: !!spec.once, endAt: 0 };
  }
  function drop(trk, fade) {
    var now = ctx.currentTime; trk.dead = true; trk.tg.gain.cancelScheduledValues(now); trk.tg.gain.setValueAtTime(Math.max(trk.tg.gain.value, 0.0001), now); trk.tg.gain.linearRampToValueAtTime(0.0001, now + fade);
    setTimeout(function () { try { trk.tg.disconnect(); trk.nodes.forEach(function (n) { n.disconnect(); }); } catch (e) { } }, (fade + 3) * 1000);
  }
  function switchTo(name) { if (!ctx) return; var fade = TR[name].fade; if (cur) drop(cur, Math.min(fade * 1.3 + 0.1, 2.4)); cur = startTrack(name, fade); }
  function tick() {
    if (amb.on && ctx && !st.muted && Math.random() < 0.012) chirp();
    if (!ctx || !cur || document.hidden) return;
    var now = ctx.currentTime;
    if (st.muted || st.mus <= 0.001) { cur.next = Math.max(cur.next, now + 0.1); if (cur.once) switchTo(want); return; }
    while (cur.next < now + 0.5 && !(cur.once && cur.i >= cur.total)) { playStep(cur, cur.next); cur.i++; cur.next += cur.sd; }
    if (cur.once && cur.i >= cur.total) { if (!cur.endAt) cur.endAt = cur.next + 1.2; if (now >= cur.endAt) switchTo(want); }
  }

  /* town ambience, very soft under the music: fountain burble, market murmur, the odd bird */
  var amb = { on: false, nodes: null };
  function ambInit() {
    if (amb.nodes || !ctx) return;
    function loop(ft, f0, q) { var s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true; var fl = ctx.createBiquadFilter(); fl.type = ft; fl.frequency.value = f0; fl.Q.value = q; var gn = ctx.createGain(); gn.gain.value = 0; s.connect(fl); fl.connect(gn); gn.connect(sfx); s.start(); return gn; }
    amb.nodes = { f: loop('bandpass', 2400, 0.5), m: loop('bandpass', 520, 0.9) };
  }
  function chirp() { var t = ctx.currentTime, f = 3000 + Math.random() * 1800, n = 2 + (Math.random() * 3 | 0); for (var i = 0; i < n; i++) tone(f * (1 + i * 0.1), t + i * 0.1, 0.07, 'sine', 0.03, f * 1.3); }
  window.Snd = {
    amb: function (town, nearF, nearM) { if (!ctx) return; ambInit(); var n = ctx.currentTime; amb.on = !!town; amb.nodes.f.gain.setTargetAtTime(town ? 0.05 * nearF : 0, n, 0.4); amb.nodes.m.gain.setTargetAtTime(town ? 0.03 * nearM * (0.65 + 0.35 * Math.sin(n * 0.9)) : 0, n, 0.5); },
    start: function () {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(ctx.destination);
      master = ctx.createGain(); master.connect(comp); sfx = ctx.createGain(); sfx.connect(master); mus = ctx.createGain(); mus.connect(master);
      var cv = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 2.4), ib = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = ib.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      cv.buffer = ib; revIn = ctx.createGain(); revIn.gain.value = 1; revIn.connect(cv); var ro = ctx.createGain(); ro.gain.value = 0.75; cv.connect(ro); ro.connect(master);
      var fs = ctx.createGain(); fs.gain.value = 0.12; sfx.connect(fs); fs.connect(revIn);
      var lfo = ctx.createOscillator(); lfo.frequency.value = 5.2; lfoG = ctx.createGain(); lfoG.gain.value = 13; lfo.connect(lfoG); lfo.start();
      nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var nd = nbuf.getChannelData(0); for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
      apply(); switchTo(want); timer = setInterval(tick, 100);
    },
    play: function (n) { if (!ctx || st.muted || !S[n]) return; var t = ctx.currentTime; if (lastPlay[n] && t - lastPlay[n] < 0.05) return; lastPlay[n] = t; S[n](t + 0.005); },
    /* music: field | camp | battle | boss. A pending victory fanfare finishes first. */
    music: function (name) { if (!TR[name]) return; want = name; if (!ctx) return; if (cur && cur.once && !(cur.dead)) return; if (cur && cur.name === name && !cur.dead) return; switchTo(name); },
    victory: function () { if (!ctx) return; if (cur && cur.name === 'victory') return; switchTo('victory'); },
    setVol: function (v) { st.vol = Math.max(0, Math.min(1, v)); apply(); save(); },
    setMus: function (v) { st.mus = Math.max(0, Math.min(1, v)); apply(); save(); },
    setFx: function (v) { st.fx = Math.max(0, Math.min(1, v)); apply(); save(); },
    /* lower the music while a jingle plays */
    duck: function (sec) { if (!ctx) return; var n = ctx.currentTime, base = st.mus * 0.6; mus.gain.cancelScheduledValues(n); mus.gain.setValueAtTime(mus.gain.value, n); mus.gain.linearRampToValueAtTime(base * 0.2, n + 0.1); mus.gain.setValueAtTime(base * 0.2, n + sec - 0.4); mus.gain.linearRampToValueAtTime(base, n + sec + 0.5); },
    toggleMute: function () { st.muted = !st.muted; apply(); save(); return st.muted; },
    vol: function () { return st.vol; }, mus: function () { return st.mus; }, fx: function () { return st.fx; }, muted: function () { return st.muted; },
    current: function () { return cur && cur.name; }
  };
  if (typeof module !== 'undefined') module.exports = { tick: tick, getCtx: function () { return ctx; }, getCur: function () { return cur; } };
})();
