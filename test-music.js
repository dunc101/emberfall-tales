/* Music check: node test-music.js
   1) every melody bar adds up to 8 eighths, chords parse, loops are 60-120 s
   2) runs the sequencer against a fake Web Audio and counts the nodes it makes */
var TR = require('./tracks.js'), assert = require('assert');
var Q = 'mMsnkp', report = [];
Object.keys(TR).forEach(function (name) {
  var sp = TR[name], bars = 0;
  (sp.intro ? [sp.intro] : []).concat(sp.order).forEach(function (sn) {
    var s = sp.secs[sn], ch = s.chords.split(/\s+/);
    ch.forEach(function (c) { assert(/^-?\d+[mMsnkp]$/.test(c), name + ' ' + sn + ' bad chord ' + c); });
    ['mel', 'horn'].forEach(function (key) { if (!s[key]) return; var hb = s[key].split('|').map(function (b) { return b.trim(); }); assert.strictEqual(hb.length, ch.length, name + ' ' + sn + ' ' + key + ' bars'); hb.forEach(function (b, i) { var sum = 0; b.split(/\s+/).forEach(function (t) { assert(/^(-?\d+\+?|r):\d+$/.test(t), name + ' ' + sn + ' bad token ' + t); sum += +t.split(':')[1]; }); assert.strictEqual(sum, 8, name + ' ' + sn + ' ' + key + ' bar ' + (i + 1) + ' sums to ' + sum); }); });
    if (s.ost16) assert.strictEqual(s.ost16.length, 16, name + ' ' + sn + ' ost16'); if (s.bassp) assert.strictEqual(s.bassp.length, 8); if (s.stab) assert.strictEqual(s.stab.length, 8);
    var bs = s.mel.split('|').map(function (b) { return b.trim(); });
    assert.strictEqual(bs.length, ch.length, name + ' ' + sn + ' bars ' + bs.length + ' vs chords ' + ch.length);
    bs.forEach(function (b, i) { var sum = 0; b.split(/\s+/).forEach(function (t) { assert(/^(-?\d+\+?|r):\d+$/.test(t), name + ' ' + sn + ' bad token ' + t); sum += +t.split(':')[1]; }); assert.strictEqual(sum, 8, name + ' ' + sn + ' bar ' + (i + 1) + ' sums to ' + sum); });
    bars += ch.length;
  });
  var introBars = sp.intro ? sp.secs[sp.intro].chords.split(/\s+/).length : 0, secs = (bars - introBars) * 4 * 60 / sp.tempo;
  if (!sp.once) assert(secs >= 60 && secs <= 120, name + ' loop is ' + secs.toFixed(1) + 's');
  report.push(name + ': ' + bars + ' bars, ' + secs.toFixed(1) + 's, tempo ' + sp.tempo + ', ' + sp.mode);
});
console.log(report.join('\n'));

/* fake Web Audio */
var made = 0, now = 0;
function node() {
  var o = { connect: function (x) { return x; }, disconnect: function () { }, start: function () { }, stop: function () { } };
  made++;
  ['gain', 'frequency', 'detune', 'delayTime', 'Q', 'threshold', 'ratio'].forEach(function (k) { o[k] = { value: 0, setValueAtTime: function () { }, linearRampToValueAtTime: function () { }, exponentialRampToValueAtTime: function () { }, setTargetAtTime: function () { }, cancelScheduledValues: function () { } }; });
  return o;
}
function FakeCtx() { this.sampleRate = 44100; this.destination = node(); this.state = 'running'; Object.defineProperty(this, 'currentTime', { get: function () { return now; } }); }
['createGain', 'createOscillator', 'createBiquadFilter', 'createDelay', 'createConvolver', 'createBufferSource', 'createDynamicsCompressor'].forEach(function (k) { FakeCtx.prototype[k] = node; });
FakeCtx.prototype.createBuffer = function (c, n) { var d = new Float32Array(n); return { getChannelData: function () { return d; } }; };
FakeCtx.prototype.resume = function () { };
global.window = { AudioContext: FakeCtx, TRACKS: TR }; global.document = { hidden: false }; global.localStorage = { getItem: function () { return null; }, setItem: function () { } };
var timers = []; global.setInterval = function (f) { timers.push(f); return 1; }; global.setTimeout = function () { return 1; };
var A = require('./audio.js'), Snd = window.Snd;
Snd.start();
['field', 'camp', 'battle', 'boss'].forEach(function (name) {
  Snd.music(name); var before = made, t0 = now, loop = ((TR[name].intro ? 1 : 0) + TR[name].order.reduce(function (a, s) { return a + TR[name].secs[s].chords.split(/\s+/).length; }, 0)) * 4 * 60 / TR[name].tempo + 4;
  while (now < t0 + loop) { now += 0.1; A.tick(); }
  assert.strictEqual(A.getCur().name, name);
  console.log(name + ': ran ' + loop.toFixed(0) + 's of music, ' + Math.round((made - before) / loop) + ' audio nodes/s');
});
Snd.victory(); var vs = now; while (now < vs + 20 && Snd.current() === 'victory') { now += 0.1; A.tick(); }
assert.strictEqual(Snd.current(), 'boss', 'victory should hand back to the wanted track, got ' + Snd.current());
console.log('victory: played, then returned to ' + Snd.current() + ' after ' + (now - vs).toFixed(1) + 's');
['hit', 'miss', 'ws', 'fire', 'blizzard', 'cure', 'protect', 'sleep', 'provoke', 'berserk', 'sneak', 'steal', 'chain', 'burst', 'level', 'death', 'monmove', 'step', 'click'].forEach(function (n) { now += 0.2; Snd.play(n); });
console.log('music tests passed');
