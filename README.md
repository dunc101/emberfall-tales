# Emberfall Tales

A single-player 3D browser RPG (Three.js, bundled locally) with a party-combat feel: engage, auto-attack, TP, weapon skills, skillchains, magic bursts, enmity and Trust allies. Everything (names, art, text) is original.

## Run
Double-click `index.html`. No server, no network, no install (Three.js r149 is in `vendor/`, MIT license kept). Works from `file://` in any current browser.
Progress auto-saves (v1 saves are picked up automatically) to your browser's localStorage (every 10 s, on level-up, drops and kills, and on close). "New game" erases it.

## Controls
| Input | Action |
|---|---|
| Left-click ground | Walk there (marker shows the spot) |
| WASD / arrows | Walk (relative to camera). Cancels click-move |
| Click a monster / Tab | Target |
| Double-click monster / F | Engage and walk to it. F again disengages |
| Drag mouse (or Q / E) | Rotate camera. Wheel zooms |
| Space | Strongest weapon skill (needs 1000+ TP) |
| 1-9 | Hotbar: weapon skills, then abilities/spells (also clickable) |
| H | Herb Tonic (+80 HP) |
| Esc | Disengage and stop walking |
| M | Mute / unmute sound |

## Seeing skills
Every ability, spell and weapon skill (yours and your Trusts') shows its name over the caster, a floating number, and an effect on the target. Spells show a cast bar and a glowing ring at the caster's feet.
Fire: orange fireball and burst. Blizzard: blue ice shards. Cure: green rising sparkles. Protect: shield ring on the party. Sleep: floating Z. Provoke: red pulse. Steal: gold sparkle. Weapon skill: white slash arc. Skillchain: big colored flash and the chain name. Magic burst: extra purple ring.

## Sound
All sound is made in code (Web Audio): hits, misses, one sound per spell, skillchain chord, burst sparkle, level-up jingle, monster death, footsteps, UI clicks and a soft looping field tune. Audio starts on your first click or key press. Use the Sound slider or M to mute. Volume and mute are saved.
## Combat
- **Engage** a target and walk into melee range. You swing on your weapon's delay timer. Spells and Provoke work at range.
- **TP** (0-3000) grows when you hit and when you are hit. A weapon skill costs all TP; 1000 = base damage, 3000 = double.
- **Enmity**: monsters attack whoever has the most. Damage, Cure and Provoke add enmity. Orsa (tank Trust) holds it for you. The target panel shows your share.
- **Skillchain**: use a weapon skill, then another on the same target within 5 s (after 0.4 s). Properties are ember, gale, frost, stone. The pair names the effect (e.g. ember + gale = Inferno Bloom) and adds bonus damage. Trust weapon skills count.
- **Magic burst**: after a skillchain, Fire or Blizzard on that target within 6 s hits for +70%.
- Casting takes time. Moving cancels the cast.
- Monsters have weaknesses (Fire vs Thornback Gnasher, Blizzard vs Cinder Hare and Cinderlord Orrath).

## Jobs (main + sub)
Your sub job runs at half the sub job's level and lends its abilities up to that level, plus a little HP/MP. Each job levels on its own, cap 10. Change jobs only in the dashed Home Camp ring, with no monster chasing you.

| Job | Lv1 | Later | Weapon skills |
|---|---|---|---|
| Warrior | Provoke | Berserk (3) | Cleaving Arc, Skullcrusher (4) |
| White Mage | Cure (heals lowest HP%) | Protect (3) | Staff Crack |
| Black Mage | Fire | Blizzard (3), Sleep (5) | Spark Rap |
| Thief | Sneak Attack | Steal (3) | Dagger Flurry, Shade Slash (4) |

## Trusts
Click a name in the Trusts box to summon or dismiss: **Orsa Wallbreaker** (tank), **Lissel Dawnhand** (healer), **Corvin Ashe** (mage). They match your main job level, follow you, fight what you fight, and do not take XP. They vanish if you are defeated.

## World
West: Home Camp. Cinder Hares (Lv 1-3) nearby. Thornback Gnashers (Lv 3-6) in the middle. In the scorched ground to the east waits **Cinderlord Orrath** (Lv 10, boss). Solo, he wins. With all three Trusts, a Lv 10 player wins. Losing sends you back to camp.

## Drops
Herb Tonics, Hare Pelt Vest, Gnasher Fang Blade, Thornback Charm, Warden Plate, Orrath Ember Ring. Better gear equips itself.

## Files
`index.html`, `style.css`, `data.js` (jobs, monsters, items), `core.js` (engine, no DOM), `render3d.js` (3D scene and effects), `audio.js` (sound), `game.js` (input, panels, HUD), `vendor/three.min.js`. `test.js`: headless balance check (`node test.js`).
