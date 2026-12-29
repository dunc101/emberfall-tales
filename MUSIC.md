# Music

All music in Emberfall Tales is original. It was written for this game as data (`tracks.js`) and is played by a small synthesizer built on the Web Audio API (`audio.js`). No audio files, no samples, no copied melodies. Nothing comes from Final Fantasy or any other game; only the mood (16-bit mythical fantasy) is similar.

## How it sounds
- **Harp:** plucked triangle + octave sine, quick decay, with a soft echo.
- **Strings:** detuned saw waves through a low-pass filter. Slow pads, or short staccato pulses in battle.
- **Flute / ocarina lead:** sine + triangle with a slow vibrato and breath-soft attack.
- **Choir pad:** saw waves through two vowel-like band-pass filters, slow swell.
- **Bells and chimes:** sine partials at 1x, 2.76x and 5.4x for a metallic ring.
- **Timpani, taiko, snare, hat:** pitched sine drops plus filtered noise.
- **Space:** a generated-noise reverb (convolver, 2.4 s), a dotted-eighth echo per track, and detuned pairs for a chorus feel. A light compressor sits on the master.

## Tracks
Each loop has an A and a B section (plus variations) so it does not repeat too soon.

| Track | When | Key / mode | Tempo | Loop | Sound |
|---|---|---|---|---|---|
| Field | walking the map | D Dorian | 84 bpm | 32 bars, 91 s | Flute over harp arpeggios and pads. i - bVII - bVI - bVII, then Bbmaj7 - C - Dm - A. Choir and timpani join in B. Wistful, adventurous. |
| Camp | inside the camp ring | F Lydian | 66 bpm | 24 bars, 87 s | Slow harp, sparse flute, warm strings, bells. Fmaj7 - G - Am - Bbmaj7. Calm. |
| Battle | a monster has enmity on you, or you are engaged | E Aeolian (raised D# on the V chord), 166 bpm | 1-bar intro hit, then 48 bars, 69 s | Hard start: timpani roll, brass stab and cymbal, then straight into the groove (0.2 s crossfade). Driving 16th-note low-string ostinato, pulsing bass on roots and fifths, snare march with rolls, timpani on downbeats, tom fills every 4 bars, crash on each section. French-horn counter-line and brass stab answers between phrases. Soaring syncopated string-brass lead. A tense (bVI-bVII-iv-V), B heroic lift (bVI-bVII-i), bridge with rising chromatic strings and a snare roll, then a build back into A. Brighter and louder than the field track, only light reverb. |
| Boss | the boss has enmity on you, or is your target | C Phrygian, 146 bpm (half-time snare, double-time hats and kicks) | 1-bar intro hit, then 48 bars, 79 s | Darker and heavier: low register, organ-like chords, choir pad, choir lead in A and C, low ostinato, bells, taiko and timpani. Same structure as Battle: A, B, A, bridge, B, build. |
| Victory | after you win a fight | G Mixolydian | 132 bpm | one 4-bar pass, 7 s | Short bowed fanfare with timpani, bells and harp. Returns to Field or Camp. |
| Quest complete | on quest turn-in | E minor | - | 1.5 s | Three soft triangle notes climbing E, G, B with a bell on top. Kept short and plain so it never sounds like the level-up chime. |
| Level up | on level up | A-flat major | - | 2.4 s | Original chime: quick celesta rise (E-flat, A-flat, C, E-flat, G), a small falling flourish, then a held A-flat maj9 under a warm brass and string swell with twinkling highs and a long reverb tail. Written for this game; it does not use the notes or rhythm of any other game's jingle. The music ducks while it plays, in step with the gold flash and light pillar. |

## Behavior
- Tracks crossfade (0.2 s into a fight, about 1.5 s back to the field after the victory fanfare). Leaving a fight waits 1.4 s so it does not flicker.
- Sliders in the Menu (C): Master, Music, Effects. M mutes everything. All are saved.
- Light on CPU: notes are scheduled 0.5 s ahead from a 100 ms timer, about 25-150 audio nodes per second (battle and boss are the busiest), and the sequencer stops while muted or while the tab is hidden.

## Check
`node test-music.js` checks every melody bar (8 eighths each), chord names, loop lengths (60-120 s), and runs the sequencer on a fake audio engine.
