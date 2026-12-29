# Emberfall Tales

> **This repository is public.** Never commit credentials, tokens, keys, `.env` files, cookies or personal data. Run `node tools/scan-secrets.js` before every commit and push.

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

## Engaging
Press F or the Engage button (Skills window; it turns into a glowing Disengage button). Your character draws their weapon (blade and shield, staff glow, or bow) and stands ready. Your name tag turns red-orange with crossed swords, the monster gets a red lock-on ring and arrow, and a banner says Engaged / Disengaged. Disengage, or kill the target, and the weapon is put away. Trusts do the same when they join a fight.

## XP, levels, enmity
A purple XP bar sits under your name in the Party window (numbers show XP to the next level). A "+XP" number floats when a monster dies. On level up you flash gold, a pillar of light rises with a ring burst, a LEVEL UP! banner shows, HP and MP refill, and the log lists your stat gains. Provoke and Flash (Paladin) give a big burst of enmity that fades plus a small lasting part, so the user jumps to the top of the monster's list at once. The Target window shows who holds enmity.

## Skill tooltips
Hover any hotbar skill, a skill in the Menu (C), or a Trust: a panel shows the type, a short blurb, cost, cast, recast, range, enmity and numbers. Locked skills say "Learn at Lv X"; sub job skills are marked.

## Seeing skills
Every ability, spell and weapon skill (yours and your Trusts') shows its name over the caster, a floating number, and a pixel effect on the target. Spells show a cast bar and a glowing ring at the caster's feet.
Fire: orange fireball and burst. Blizzard: blue ice shards. Cure: green rising sparkles. Protect: shield ring on the party. Sleep: floating Z. Provoke: red pulse. Steal: gold sparkle. Weapon skill: white slash arc. Skillchain: big colored flash and the chain name. Magic burst: extra purple ring.

## Sound and music
All sound and music are made in code (Web Audio), see MUSIC.md. Sound effects cover hits, misses, every spell, skillchain, burst, level-up, death, footsteps and clicks. Music changes by situation with crossfades: Field, Camp (inside the ring), Battle, Boss, and a short Victory fanfare after a win. Audio starts on your first click or key press. In the Menu (C) set Master, Music and Effects volume; M mutes. All are saved.

## Jobs (main + sub)
Your sub job runs at half the sub job's level and lends its abilities up to that level, plus a little HP/MP. Each job levels on its own, cap 10. Change jobs only in the dashed Home Camp ring, with no monster chasing you.

| Job | Lv1 | Later | Weapon skills |
|---|---|---|---|
| Warrior | Provoke | Berserk (3) | Cleaving Arc, Skullcrusher (4) |
| White Mage | Cure (heals lowest HP%) | Protect (3) | Staff Crack |
| Black Mage | Fire | Blizzard (3), Sleep (5) | Spark Rap |
| Thief | Sneak Attack | Steal (3) | Dagger Flurry, Shade Slash (4) |

## Trusts
Click a Trust button in the Party window to summon or dismiss. Summoning is a magic cast: it takes **5 seconds per Trust**, you must stand still (moving cancels it), and a cast bar and golden light show it. You can queue the next one while casting. Pick any 3 of 4:
- **Orsa Wallbreaker - Paladin** (tank): holds the monster's attention. Uses Flash (enmity), Shield Bash (stun), Sentinel (half damage) and a small Cure.
- **Lissel Dawnhand - White Mage** (healer): Cure and Protect.
- **Corvin Ashe - Black Mage** (mage): Fire and Blizzard, and magic bursts.
- **Rook Ashgrove - Ranger** (damage): shoots arrows from a distance, uses Piercing Shot.
Hover a Trust button or row to read what each does. Trusts match your main job level and level up with you. They spread out around the target (tank in front, ranged ones behind) and never stand on top of each other or you.

## World
West: Home Camp. Cinder Hares (Lv 1-3) nearby. Thornback Gnashers (Lv 3-6) in the middle. In the scorched ground to the east waits **Cinderlord Orrath** (Lv 10, boss). Solo, he wins. With all three Trusts, a Lv 10 player wins. Losing sends you back to camp.

## Drops
Herb Tonics, Hare Pelt Vest, Gnasher Fang Blade, Thornback Charm, Warden Plate, Orrath Ember Ring. Better gear equips itself.

## Files
`index.html`, `style.css`, `data.js` (jobs, monsters, items), `core.js` (engine, no DOM), `sprites.js` (sprite sheets, terrain, monsters), `render2d.js` (drawing and effects), `audio.js` (sound), `game.js` (input, panels, HUD), `assets/` (LPC layers), `tools/` (one-time asset gatherer), `CREDITS.md` (art licenses: CC-BY-SA 3.0 / GPL 3.0). `tracks.js` (the music), `test.js` (balance, spacing, enmity and summon checks: `node test.js`), `test-music.js` (music check), `MUSIC.md`, `tools/` (one-off patch and asset scripts, `strip.html` sprite contact sheet).

## Security
This repository is public. Do not commit credentials, API keys, tokens, `.env*`, `*.pem`/`*.key` files, cookies, logs or local paths that contain a user name. `.gitignore` blocks the common ones. `node tools/scan-secrets.js` scans tracked, staged and new files (exit code 1 means stop); run it before every commit and push. Keep `CREDITS.md`: the LPC art requires attribution.
