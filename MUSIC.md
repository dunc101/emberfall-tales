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
| Battle | a monster has enmity on you, or you are engaged | E Aeolian | 156 bpm | 48 bars, 74 s | Strings ostinato, bowed lead, taiko and snare. i - i - bVI - bVII; B section climbs, C is a tense bridge. |
| Boss | the boss has enmity, or is your target | C Phrygian | 112 bpm | 40 bars, 86 s | Low taiko and timpani, choir lead, bells, heavy strings. Cm - Db - Cm - Bb; Ab - G; Fm - Db bridge. Dark, tense. |
| Victory | after you win a fight | G Mixolydian | 132 bpm | one 4-bar pass, 7 s | Short bowed fanfare with timpani, bells and harp. Returns to Field or Camp. |
| Level up | on level up | D Lydian | - | 2 s | Rising harp-like run and bell chord (a sound effect). |

## Behavior
- Tracks crossfade (0.5 s into a fight, about 2 s back to the field). Leaving a fight waits 1.4 s so it does not flicker.
- Sliders in the Menu (C): Master, Music, Effects. M mutes everything. All are saved.
- Light on CPU: notes are scheduled 0.5 s ahead from a 100 ms timer, about 25-75 audio nodes per second, and the sequencer stops while muted or while the tab is hidden.

## Check
`node test-music.js` checks every melody bar (8 eighths each), chord names, loop lengths (60-120 s), and runs the sequencer on a fake audio engine.
