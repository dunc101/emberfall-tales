/* Emberfall Tales - all sound is synthesized with the Web Audio API. No audio files. */
(function () {
  var ctx = null, master, sfx, mus, vol = 0.6, muted = false, nbuf, lastPlay = {}, nextNote = 0, step = 0, timer = null;
  try { var s = JSON.parse(localStorage.getItem('emberfall_audio') || '{}'); if (typeof s.vol === 'number') vol = Math.max(0, Math.min(1, s.vol)); muted = !!s.muted; } catch (e) { }
  function save() { try { localStorage.setItem('emberfall_audio', JSON.stringify({ vol: vol, muted: muted })); } catch (e) { } }
  function apply() { if (master) master.gain.value = muted ? 0 : vol * vol; }
  function tone(f, t, d, type, g, to, dest) {
    var o = ctx.createOscillator(), a = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(dest || sfx); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(t, d, g, ft, f0, f1) {
    var n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = nbuf; f.type = ft; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = 1.2;
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.015); a.gain.exponentialRampToValueAtTime(0.0001, t + d); n.connect(f); f.connect(a); a.connect(sfx); n.start(t, Math.random() * 0.5); n.stop(t + d + 0.03);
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
    provoke: function (t) { tone(110, t, 0.28, 'sine', 0.45, 50); tone(220, t + 0.2, 0.35, 'sawtooth', 0.12, 150); tone(110, t + 0.22, 0.28, 'sine', 0.4, 50); noise(t, 0.2, 0.15, 'lowpass', 700); },
    berserk: function (t) { tone(90, t, 0.6, 'sawtooth', 0.16, 190); noise(t, 0.4, 0.12, 'lowpass', 500, 1500); },
    sneak: function (t) { noise(t, 0.3, 0.05, 'highpass', 4000); },
    steal: function (t) { tone(1318, t, 0.12, 'square', 0.07); tone(1760, t + 0.09, 0.2, 'square', 0.07); },
    chain: function (t) { [262, 330, 392, 523].forEach(function (f) { tone(f, t, 1.4, 'sawtooth', 0.07); tone(f * 2, t, 1.2, 'triangle', 0.07); }); tone(65, t, 1.2, 'sine', 0.3); noise(t, 0.5, 0.2, 'bandpass', 300, 5000); },
    burst: function (t) { for (var i = 0; i < 9; i++) tone(1500 + Math.random() * 2600, t + i * 0.045, 0.18, 'sine', 0.09); },
    level: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.12, 0.2, 'square', 0.1); }); tone(1047, t + 0.48, 0.7, 'triangle', 0.14); tone(1319, t + 0.48, 0.7, 'sine', 0.08); },
    death: function (t) { tone(320, t, 0.5, 'sawtooth', 0.18, 60); noise(t, 0.4, 0.2, 'lowpass', 1500, 200); },
    monmove: function (t) { tone(70, t, 0.8, 'sine', 0.5, 35); noise(t, 0.7, 0.3, 'lowpass', 900, 150); },
    step: function (t) { noise(t, 0.05, 0.06, 'lowpass', 600); },
    click: function (t) { tone(820, t, 0.05, 'sine', 0.1); }
  };
  var MEL = [0, null, 3, null, 7, null, 5, 3, 2, null, null, 0, null, 3, null, null, 7, null, 10, null, 12, null, 10, 7, 5, null, 3, null, 2, null, 0, null];
  var PAD = [[220, 262, 330], [175, 220, 262], [196, 262, 330], [196, 247, 294]], SP = 0.43;
  function music() {
    if (!ctx || document.hidden) return;
    while (nextNote < ctx.currentTime + 0.7) {
      var i = step % 32, m = MEL[i];
      if (m != null) tone(220 * Math.pow(2, m / 12), nextNote, 0.9, 'triangle', 0.5, null, mus);
      if (i % 8 === 0) PAD[(i / 8) | 0].forEach(function (f) { tone(f / 2, nextNote, SP * 8, 'sine', 0.35, null, mus); });
      step++; nextNote += SP;
    }
  }
  window.Snd = {
    start: function () {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); sfx = ctx.createGain(); sfx.gain.value = 0.8; sfx.connect(master); mus = ctx.createGain(); mus.gain.value = 0.16; mus.connect(master);
      nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      apply(); nextNote = ctx.currentTime + 0.2; timer = setInterval(music, 250);
    },
    play: function (n) {
      if (!ctx || muted || !S[n]) return; var t = ctx.currentTime; if (lastPlay[n] && t - lastPlay[n] < 0.05) return; lastPlay[n] = t; S[n](t + 0.005);
    },
    setVol: function (v) { vol = Math.max(0, Math.min(1, v)); apply(); save(); },
    toggleMute: function () { muted = !muted; apply(); save(); return muted; },
    vol: function () { return vol; }, muted: function () { return muted; }
  };
})();
