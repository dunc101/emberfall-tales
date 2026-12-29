/* Emberfall Tales - original music, as data. Melodies are scale degrees (0 = key root) with lengths in eighth notes.
   Token "deg:len"; "r:len" is a rest; "|" marks a bar (8 eighths per bar). Chords: "<semitones from key root><quality>"
   quality m minor, M major, s sus2, n major7, k minor7, p power. See MUSIC.md. */
var TRACKS = {};
(function () {
  function sec(base, o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }

  /* FIELD: D Dorian, 84 bpm, 4 sections x 8 bars = 32 bars = ~91 s */
  var fA = { chords: '0m -2M -4M -2M 0m -2M 5m 7M', lead: 'flute', oct: 1, pad: 1, bass: 1, harp: [0, 1, 2, 3, 4, 3, 2, 1], hg: 0.09, drums: 'none',
    mel: '4:3 2:1 4:2 7:2 | 6:3 4:1 2:2 r:2 | 2:3 4:1 7:2 4:2 | 6:4 4:2 2:2 | 4:3 2:1 4:2 8:2 | 7:3 6:1 4:2 2:2 | 3:3 4:1 7:2 4:2 | 5:2 4:2 3:2 4:2' };
  var fB = { chords: '-4n -2M 0m 0m -4n -2M 7M 7M', lead: 'flute', oct: 1, pad: 1, bass: 2, harp: [0, 1, 2, 3, 4, 3, 2, 1], hg: 0.1, drums: 'soft', choir: 1, bell: 2,
    mel: '7:3 6:1 7:2 9:2 | 8:3 7:1 6:2 4:2 | 7:2 9:2 11:4 | 9:2 8:2 7:2 4:2 | 7:3 6:1 7:2 9:2 | 11:3 9:1 8:2 6:2 | 8:2 7:2 5:2 4:2 | 4:6 r:2' };
  TRACKS.field = { tempo: 84, root: 50, mode: 'dor', fade: 1.5, order: ['A', 'B', 'A2', 'B2'], secs: {
    A: fA,
    B: fB,
    A2: sec(fA, { drums: 'soft', bell: 4, choir: 1, mel: '4:3 2:1 4:2 7:2 | 6:3 4:1 2:2 r:2 | 2:3 4:1 7:2 4:2 | 6:4 4:2 2:2 | 7:2 8:1 7:1 4:2 2:2 | 6:3 7:1 8:2 6:2 | 7:2 9:1 7:1 4:4 | 5:1 4:1 3:1 4:1 0:4' }),
    B2: sec(fB, { drums: 'epic', mel: '7:3 6:1 7:2 9:2 | 8:3 7:1 6:2 4:2 | 7:2 9:2 11:4 | 9:2 8:2 7:2 4:2 | 9:3 7:1 6:2 7:2 | 8:2 9:2 11:2 8:2 | 12:2 11:2 8:2 7:2 | 8:4 4:4' })
  } };

  /* CAMP: F Lydian, 66 bpm, 3 sections x 8 bars = 24 bars = ~87 s */
  var cA = { chords: '0n 2M 4m 5n 0n 2M 7M 0n', lead: 'flute', oct: 1, pad: 1, bass: 1, harp: [0, 2, 1, 3, 2, 4, 3, 1], hg: 0.1, drums: 'none', bell: 4,
    mel: '4:4 2:2 4:2 | 5:4 4:2 1:2 | 2:3 4:1 6:4 | 5:4 4:2 2:2 | 4:3 5:1 7:4 | 6:2 5:2 4:4 | 4:2 6:2 8:4 | 7:4 r:4' };
  var cB = { chords: '9m 5n 0n 7M 9m 5n 2M 0n', lead: 'flute', oct: 1, pad: 1, bass: 1, harp: [0, 2, 1, 3, 2, 4, 3, 1], hg: 0.1, drums: 'none', bell: 2, choir: 1,
    mel: '9:4 7:2 5:2 | 7:3 5:1 4:4 | 4:2 5:2 7:4 | 8:4 6:2 4:2 | 9:3 7:1 5:4 | 7:2 5:2 4:2 2:2 | 5:2 6:2 8:4 | 7:6 r:2' };
  TRACKS.camp = { tempo: 66, root: 53, mode: 'lyd', fade: 2.5, order: ['A', 'B', 'A2'], secs: { A: cA, B: cB, A2: sec(cA, { bell: 2, choir: 1 }) } };

  /* BATTLE: E Aeolian (raised 7th, D#, on the V chord), 166 bpm. 1-bar intro hit, then 6 sections x 8 bars = 48 bars = ~69 s loop.
     Extra token syntax: "6+" = degree 6 raised a semitone. ost16 = 16 sixteenths: 1 root, 2 fifth, 3 octave. bassp = 8 eighths. stab = brass chord on those eighths (every `se` bars, last bar of the group). */
  var bOstA = [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 3], bOstB = [1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 2, 0, 3, 0], bOstA2 = [1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 3, 2], bOstC = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  var bA = { chords: '0m 0m 8M 10M 0m 0m 5m 7M', lead: 'soar', oct: 1, pad: 0, drums: 'march', ost16: bOstA, bassp: [1, 0, 1, 1, 0, 1, 2, 0], stab: [0, 0, 0, 0, 1, 0, 1, 1], se: 4,
    mel: 'r:1 0:1 4:2 7:1 4:1 2:2 | 4:3 2:1 0:2 2:2 | r:1 5:1 7:2 9:1 7:1 5:2 | 6:3 5:1 4:2 6:2 | r:1 0:1 4:2 7:1 9:1 11:2 | 9:3 7:1 4:2 2:2 | 3:2 5:2 7:2 5:2 | 6+:2 4:2 6+:1 7:1 4:2',
    horn: '4:4 2:4 | 0:4 2:4 | 5:4 4:4 | 6:4 4:4 | 4:4 2:4 | 0:4 2:4 | 3:4 5:4 | 4:2 6+:2 4:4' };
  var bB = { chords: '8M 10M 0m 0m 8M 10M 7M 7M', lead: 'soar', oct: 1, pad: 1, drums: 'drive', ost16: bOstB, bassp: [1, 0, 1, 0, 2, 0, 1, 0], stab: [1, 0, 0, 1, 0, 0, 1, 0], se: 2,
    mel: '7:2 9:2 11:1 9:1 7:2 | 10:3 8:1 6:2 8:2 | 11:2 14:2 13:2 11:2 | 11:3 9:1 7:2 4:2 | 7:2 9:2 12:1 11:1 9:2 | 13:3 12:1 10:2 8:2 | 11:2 13+:2 15:2 13+:2 | 14:4 13+:2 11:2',
    horn: '7:4 9:4 | 8:4 6:4 | 7:4 4:4 | 7:2 4:2 2:4 | 7:4 9:4 | 8:4 6:4 | 6+:4 4:4 | 4:8' };
  var bC = { chords: '5m 5m 7M 7M 5m 5m 7M 7M', lead: 'soar', oct: 1, pad: 1, drums: 'build', roll: 2, rise: 24, ost16: bOstC, bassp: [1, 0, 0, 0, 1, 0, 0, 0], stab: [0, 0, 0, 0, 0, 0, 1, 1], se: 2,
    mel: 'r:2 7:2 6:2 7:2 | 9:4 8:2 7:2 | 6+:2 4:2 6+:2 4:2 | 6+:4 r:4 | r:2 7:2 6:2 7:2 | 9:4 10:2 11:2 | 11:2 13+:2 14:2 15:2 | 14:6 r:2',
    horn: '3:8 | 3:8 | 4:8 | 4:8 | 3:8 | 5:8 | 6+:8 | 6+:8' };
  var bD = { chords: '8M 10M 8M 10M 5m 5m 7M 7M', lead: 'soar', oct: 1, pad: 1, drums: 'build', roll: 2, rise: 14, ost16: bOstA2, bassp: [1, 0, 1, 0, 1, 0, 1, 0], stab: [1, 0, 0, 0, 0, 0, 1, 1], se: 2,
    mel: '7:4 9:4 | 8:4 6:4 | 7:4 9:4 | 8:4 10:4 | 11:2 11:2 11:2 11:2 | 12:2 12:2 12:2 12:2 | 13+:2 13+:2 13+:2 13+:2 | 14:4 r:4',
    horn: '4:8 | 5:8 | 4:8 | 5:8 | 3:8 | 3:8 | 6+:8 | 6+:8' };
  var bI = { chords: '0m', lead: 'soar', oct: 1, pad: 1, drums: 'intro', stab: [1, 0, 0, 0, 0, 0, 1, 1], se: 1, mel: 'r:8' };
  TRACKS.battle = { tempo: 166, root: 52, mode: 'aeo', fade: 0.2, gain: 1.35, rev: 0.12, intro: 'I', order: ['A', 'B', 'A2', 'C', 'B2', 'D'], secs: {
    I: bI, A: bA, B: bB, C: bC, D: bD,
    A2: sec(bA, { ost16: bOstA2, stab: [0, 0, 1, 0, 0, 0, 1, 1], se: 2, mel: 'r:1 0:1 4:2 7:1 4:1 2:2 | 4:3 2:1 0:2 2:2 | r:1 5:1 7:2 9:1 7:1 5:2 | 6:3 5:1 4:2 6:2 | 7:2 9:1 11:1 9:2 7:2 | 9:2 7:1 5:1 7:4 | 6:2 8:2 10:2 8:2 | 6+:1 6+:1 4:2 11:2 7:2' }),
    B2: sec(bB, { pad: 1, choir: 1, mel: '7:2 9:2 11:1 9:1 7:2 | 10:3 8:1 6:2 8:2 | 11:2 14:2 13:2 11:2 | 14:3 13:1 11:2 9:2 | 7:2 9:2 12:1 11:1 9:2 | 13:3 12:1 10:2 8:2 | 11:2 13+:2 15:2 17:2 | 18:4 15:2 13+:2' })
  } };

  /* BOSS: C Phrygian, 146 bpm, half-time snare with double-time hats and kicks. Intro hit, then 6 sections x 8 bars = 48 bars = ~79 s loop. */
  var oOstA = [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 2, 1], oOstB = [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 3, 2], oOstC = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 0];
  var oA = { chords: '0m 1M 0m 10M 0m 1M 8M 7M', lead: 'choir', oct: 1, pad: 1, choir: 1, organ: 1, drums: 'bossdt', ost16: oOstA, bassp: [1, 0, 0, 1, 0, 0, 1, 0], stab: [0, 0, 0, 0, 0, 0, 1, 0], se: 4, bell: 2,
    mel: '0:4 1:2 0:2 | 1:4 3:2 1:2 | 2:3 1:1 0:4 | 6:4 5:2 3:2 | 7:3 6:1 4:4 | 8:4 7:2 5:2 | 5:2 7:2 8:2 7:2 | 4:3 5:1 4:4',
    horn: '0:8 | 1:8 | 0:8 | -1:8 | 0:8 | 1:8 | 5:8 | 4:8' };
  var oB = { chords: '8M 7M 0m 0m 8M 1M 10M 7M', lead: 'soar', oct: 1, pad: 1, choir: 1, organ: 1, drums: 'bossdt', ost16: oOstB, bassp: [1, 0, 1, 1, 0, 1, 2, 0], stab: [1, 0, 0, 1, 0, 0, 1, 0], se: 2,
    mel: '5:1 5:1 7:2 8:2 7:2 | 4:1 4:1 7:2 4:2 7:2 | 7:1 7:1 9:2 10:2 9:2 | 11:4 9:2 7:2 | 5:1 5:1 7:2 9:2 7:2 | 8:2 10:2 12:4 | 13:2 12:2 10:2 6:2 | 11:4 10:2 11:2',
    horn: '5:4 7:4 | 4:4 6:4 | 0:4 2:4 | 0:4 -1:4 | 5:4 7:4 | 1:4 3:4 | 6:4 4:4 | 4:8' };
  var oC = { chords: '5m 5m 1M 1M 5m 5m 7M 7M', lead: 'choir', oct: 1, pad: 1, choir: 1, organ: 1, drums: 'build', roll: 0, ost16: oOstC, bassp: [1, 0, 0, 0, 1, 0, 0, 0], stab: [0, 0, 0, 0, 0, 0, 1, 1], se: 4, bell: 1,
    mel: '3:4 5:2 3:2 | 3:2 5:2 7:4 | 1:4 3:4 | 5:4 3:2 1:2 | 3:4 5:2 7:2 | 8:4 7:2 5:2 | 4:2 4:2 7:4 | 4:6 r:2',
    horn: '3:8 | 3:8 | 1:8 | 1:8 | 3:8 | 3:8 | 4:8 | 4:8' };
  var oD = { chords: '8M 7M 8M 7M 5m 5m 1M 7M', lead: 'soar', oct: 1, pad: 1, choir: 1, organ: 1, drums: 'build', roll: 2, rise: 16, ost16: oOstB, bassp: [1, 0, 1, 0, 1, 0, 1, 0], stab: [1, 0, 0, 0, 0, 0, 1, 1], se: 2,
    mel: '5:4 7:4 | 4:4 6:4 | 5:4 7:4 | 4:4 6:4 | 8:2 8:2 8:2 8:2 | 9:2 9:2 9:2 9:2 | 10:2 10:2 10:2 10:2 | 11:4 r:4',
    horn: '5:8 | 4:8 | 5:8 | 4:8 | 3:8 | 3:8 | 1:8 | 4:8' };
  var oI = { chords: '0m', lead: 'choir', oct: 1, pad: 1, choir: 1, organ: 1, drums: 'intro', stab: [1, 0, 0, 0, 0, 0, 1, 1], se: 1, mel: 'r:8' };
  TRACKS.boss = { tempo: 146, root: 48, mode: 'phr', fade: 0.25, gain: 1.3, rev: 0.2, intro: 'I', order: ['A', 'B', 'A2', 'C', 'B2', 'D'], secs: {
    I: oI, A: oA, B: oB, C: oC, D: oD,
    A2: sec(oA, { lead: 'soar', bell: 0 }),
    B2: sec(oB, { bell: 2 })
  } };

  /* VICTORY: G Mixolydian, 132 bpm, one 4-bar pass (~7 s) */
  TRACKS.victory = { tempo: 132, root: 55, mode: 'mix', fade: 0.12, once: true, order: ['A'], secs: { A: { chords: '0M 5M 7M 0M', lead: 'bow', oct: 1, pad: 1, bass: 2, drums: 'epic', bell: 1, harp: [0, 1, 2, 3, 4, 3, 4, 2], hg: 0.1,
    mel: '0:1 2:1 4:2 7:1 r:1 4:1 7:1 | 7:1 9:1 11:2 9:1 r:1 7:1 9:1 | 8:2 7:2 5:2 4:2 | 7:6 r:2' } } };
})();
if (typeof module !== 'undefined') module.exports = TRACKS;
