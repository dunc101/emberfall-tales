# Emberfall Tales

A single-player browser RPG in a 16-bit pixel style, with a party-combat feel: engage, auto-attack, TP, weapon skills, skillchains, magic bursts, enmity and Trust allies. Everything (names, art, text) is original.

## Run
Double-click `index.html`. No server, no network, no install (art is in `assets/`, see CREDITS.md). Works from `file://` in any current browser.
Progress auto-saves (v1 and v2 saves are picked up automatically) to your browser's localStorage (every 10 s, on level-up, drops and kills, and on close). "New game" erases it.

## Controls
| Input | Action |
|---|---|
| Left-click ground | Walk there (marker shows the spot) |
| WASD / arrows | Walk (relative to camera). Cancels click-move |
| Click a monster / Tab | Target |
| Double-click monster / F | Engage and walk to it. F again disengages |
| Space | Strongest weapon skill (needs 1000+ TP) |
| 1-9 | Hotbar: weapon skills, then abilities/spells (also clickable) |
| H | Herb Tonic (+80 HP) |
| Esc | Close the menu, or disengage and stop walking |
| C | Open / close the Menu window (jobs, gear, sound, buttons) |
| M | Mute / unmute sound |

## Screen
The game fills the whole browser window and resizes with it (2x pixel scale, 3x on very wide screens), so a bigger window shows more map. The map is 2250x1350. All panels are translucent windows over the play area: Target (top center), Battle Log (bottom left, use - and + for size), Skills (bottom center), Party with Trust buttons (bottom right), and Menu (C or the button, top right). Drag any window by its title bar. Positions and log size are saved. Clicks pass through to the world except on the windows themselves.

## Look and animation
Characters are LPC pixel sprites with 4-direction walk cycles, a sword/mace/dagger slash on every auto-attack and weapon skill, a spellcast pose for spells and abilities, a hurt flash and a death fade. Each job and Trust has its own outfit: Warrior (plate and sword), White Mage (white robe, staff), Black Mage (purple robe, wizard hat), Thief (leather, hood, dagger). The camera follows you.

## Skill bars
Every hotbar skill has a bar. It fills as the skill recharges and shows the seconds left. Green border means ready. A blue tint means not enough MP. Weapon skills show a TP bar that turns gold and says READY at 1000 TP.

## Seeing skills
Every ability, spell and weapon skill (yours and your Trusts') shows its name over the caster, a floating number, and a pixel effect on the target. Spells show a cast bar and a glowing ring at the caster's feet.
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
`index.html`, `style.css`, `data.js` (jobs, monsters, items), `core.js` (engine, no DOM), `sprites.js` (sprite sheets, terrain, monsters), `render2d.js` (drawing and effects), `audio.js` (sound), `game.js` (input, panels, HUD), `assets/` (LPC layers), `tools/` (one-time asset gatherer), `CREDITS.md` (art licenses: CC-BY-SA 3.0 / GPL 3.0). `test.js`: headless balance check (`node test.js`).
