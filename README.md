# <img src="icon-512.png" width="48" height="48" align="absmiddle" alt="Emberfall Tales emblem"> Emberfall Tales

> **This repository is public.** Never commit credentials, tokens, keys, `.env` files, cookies or personal data. Run `node tools/scan-secrets.js` before every commit and push.

![Emberfall Tales gameplay](docs/gameplay.gif)

A single-player browser RPG in a 16-bit pixel style: a walled town, shops, quests, three outdoor zones and a boss. Combat has engage, auto-attack, TP, weapon skills, skillchains, magic bursts, enmity and Trust allies. Everything (names, art, text) is original. The currency is **Embers**.

| | |
|---|---|
| ![Town](docs/still-town.jpg) | ![Shop](docs/still-shop.jpg) |
| ![Inventory](docs/still-inventory.jpg) | ![Map](docs/still-map.jpg) |
| ![Fight](docs/still-fight.jpg) | ![Level up](docs/still-levelup.jpg) |
| ![Equipment](docs/still-equipment.jpg) | ![Gear looks](docs/still-gear-looks.jpg) |
| ![Quest tracker and guide arrow](docs/still-tracker.jpg) | ![World map](docs/still-worldmap.jpg) |

## New in v5: the big expansion

A multi-hour game: start screen and six character slots, five races, 28 map areas (18 places, three dungeons with 13 floors), day and night, weather, Ember Shrines you can warp between, a mount, eight jobs to level 50, 38 main quests in 8 chapters, 52 side quests, crafting, a Bestiary and a New Game+.

| | |
|---|---|
| ![Title](docs/still-v5-title.png) | ![Character slots](docs/still-v5-slots.png) |
| ![Character creator](docs/still-v5-creator.png) | ![World of Emberfall](docs/still-v5-worldmap.png) |

- **Characters:** New Game opens a creator (race, Male/Female body, face, pronouns, skin, hair, eyes, start job, live preview, Random). Six slots with export, import, copy and delete. Every save has a checksum and a backup copy. Your old single save moves into slot 1 on first run.
- **World:** 18 places plus Stonehollow Mines, the Sunken Vaults and the Citadel of Hush. Ember Shrines save, heal, set your home point and warp (fee by distance). Hearth Recall (L) is a free trip home. A stridebird (R) appears at level 10. A day is 24 minutes. Rain, fog, snow and ash change the fight.
- **Jobs:** Warrior, White Mage, Black Mage, Thief, plus Paladin, Ranger, Brawler (Focus combos) and Minstrel (song slots), won in quests. About 80 new skills to level 48. Six tiers of gear for every job.
- **Story:** 38 main quests (the twelve v4 ones keep their ids), 52 side quests, five new Trusts (Wren, Dessa, Bram, Ilsa, Maren), choices that change a few lines, wave fights, repeatable hunts (Brenn's Board, Hush Rifts).
- **After the story:** 127 crafting recipes at forges, 69 Lost Sparks that grow the Hearth Tree, a Bestiary (B), and the Hearth Tier (New Game+).
- **Keys added:** R ride, L Hearth Recall, B Bestiary, E at a shrine opens the shrine menu.
- **Tests:** `node test.js`, `test-world.js` (every place reachable on foot), `test-slots.js`, `test-jobs.js`, `test-balance.js`, `test-quests.js` (plays all 105 quests through the real engine) and `test-craft.js`. Details and limits: `docs/design/v5-build-report.md`.
## Run
Double-click `index.html`. No server, no network, no install (art is in `assets/`, see CREDITS.md). Works from `file://` in any current browser. Progress auto-saves to localStorage (older v1-v3 saves migrate and keep what they can use, plus some Embers). "New game" erases it.

## Controls
| Input | Action |
|---|---|
| Left-click ground | Walk there |
| WASD / arrows | Walk. Cancels click-move |
| Click a monster or NPC / Tab | Target. Tab picks the nearest target (monsters first when engaged), Shift+Tab goes back |
| F8 / F9 | Target the nearest NPC / the nearest monster |
| Enter or E | Talk to the targeted NPC (you walk up to them first if they are far). Esc clears the target |
| Double-click monster / F | Engage and walk to it (monsters only). F again disengages |
| Click an NPC / T | Talk (name plate, pages, choices). You can also target an NPC and press Enter |
| E or click a glowing spot | Gather |
| Space | Strongest weapon skill (needs 1000+ TP) |
| 1-9 | Hotbar (also clickable) |
| H | Herb Tonic |
| I | Inventory: 30-slot bag, Key Items tab, Use / Equip / Drop / Sort |
| Q | Equipment: paper doll, 10 slots, stats with previews (also a button in the Menu and a tab in the Inventory) |
| J | Quest log (`!` = quest to start, `?` = ready to turn in) |
| M | Map of the current area (a minimap is always on screen) |
| O | World map: every area on parchment, with fog until you visit (also the World button under the minimap) |
| G | Guide arrow on / off |
| C | Menu (jobs, sound, buttons) |
| N | Mute / unmute |
| Esc | Close windows, or disengage and stop walking |

## Town, Embers and shops
You start in **Emberfall**, a walled safe town laid out in districts: a winding cobbled road from the south gate to the north gate past a fountain plaza, dirt lanes to a market square, a quiet west lane of cottages with gardens, a river with two bridges, a temple on a raised terrace, the barracks by the north gate, the Hunters' Lodge in the woods, and the Mage Tower with its courtyard beside a pond and dock. Houses face different ways (front doors, side doors), with thatch, slate, tile and shingle roofs, chimney smoke, market stalls, wells, fences, laundry lines, lamps that flicker, hens, a cat and sparrows that fly off when you come close. Soft fountain, market and bird sounds play under the music. The town has 16 NPCs (some walk routes, some stand still). Monsters and quests pay Embers; a floating "+12 Embers" and a log line show each drop, and the wallet sits in the Party window. Shops sell magic scrolls (Cure II, Stone, Gale, Thunder and more), guild manuals, weapons and armor, and items. You can sell from the inventory. The inn restores HP/MP and saves. A new character knows only auto-attack and one skill per job; the rest is bought and learned from scrolls and manuals.

## Equipment
Press **Q**. The window shows a paper doll in the middle and ten slots around it: Main, Sub, Ranged, Head, Body, Hands, Legs, Feet, Neck, Ring. Click a slot to list the gear in your bag that fits it. Gear your job or level cannot use is greyed and shows its requirement (for example Lv 5 WAR/PLD). Click or drag to equip or remove. Hover an item to preview the stat changes in green and red.
- **Stats in combat:** weapon damage and delay, Defense, STR/DEX/VIT/AGI/INT/MND, Attack, Accuracy, Evasion, Haste, Enmity (+ or -), Cure potency, Magic Attack and Refresh all feed the combat math.
- **Job rules:** heavy plate for WAR and PLD, robes and staves for WHM and BLM, leather and daggers for THF, bows for THF and RNG. Changing main job puts gear the new job cannot wear back in your bag. Each job remembers its own gear, and a job you try for the first time gives you its starter weapon.
- **Sets:** Ironwarden (WAR/PLD), Sage's Mantle (WHM/BLM), Nightstalker (THF) and Windrunner (THF/RNG). Set bonuses at 2, 3 and 5 pieces show in the tooltip. Pieces come from shops, monster drops, notorious monsters and quest rewards.
- **Looks:** head, body, legs, feet, weapon and shield change how your character looks, with walk, slash and cast animations in step. Sets have their own colors. Trusts keep their own outfits. Hands, neck, ring and ranged gear have no visible layer yet.
- **Starter gear:** a new character wears a starter set. Old saves get one too.
- **Shops** sort gear by slot, show the requirement, and ask Equip now? after a purchase.

## Zones
Zone lines fade between zones. Level cap is 20.
| Zone | Level | Notes |
|---|---|---|
| Emberfall (town) | safe | Shops, inn, quests, job change |
| Ashfield Plains | 1-5 | 3 monster types, NM Thornjaw, shrine and standing stone |
| Whisperwood | 5-10 | Forest, 4 monster types, NM Weaveclaw. Gate needs quest M2 |
| Scorched Pass | 10-15 | 3 monster types, NM Slagmaw, the Dark Cave and the boss. Gate needs quest M3 |
The boss (Lv 17) still needs a party: solo you lose, with three Trusts you win.

## Quests and the story
**Main story:** 12 quests (M1-M12, marked with a gold star over NPC heads and in the quest log) in four chapters, each with a title card: *The Dimming Ember* (town and Ashfield), *The Silent Wood* (Whisperwood and Weaveclaw), *Ash and Iron* (the Scorched Pass, the Dark Cave and Old Slagmaw), *The Cinderlord* (the four banners, the boss, and the fountain). Story scenes are short dialogs with a name plate per speaker. Chapter 1 opens the north gate, and finishing Whisperwood (M6) opens the Scorched Pass. Rewards grow with each chapter.
**Side quests:** errands (S1-S5) and four Trust quests that unlock Orsa, Lissel, Corvin and Rook.
**Tracking:** open the quest log (J) and press Track on one quest (a new main quest is tracked for you). The tracker under the minimap shows its name, the current step and the distance. A guide arrow beside your character points at the target, with a glowing ring and light beam on the exact spot, and fades as you arrive. If the target is in another area, the arrow points to the nearest exit that leads there. The target and route also show on the minimap, the area map (M) and the world map (O). Press G to hide the arrow.
**World map (O):** every area drawn with its name and level range, the roads between them, you, and the tracked target and route. Areas you have not visited are greyed out. Click an area to see its shops, quest givers, monsters, notorious monsters, landmarks and exits. Quests can ask for items. The tracker shows the active quest. Accepting, progress and turn-in write gold lines in the Battle Log, a QUEST COMPLETE banner lists the Embers, XP and items, and a short jingle plays.

## Jobs, levels and items
Switching main job rebuilds the hotbar from the new jobs. Each job keeps its own level and XP. The sub job level is floor(main / 2), capped by the sub job's own level. Monsters drop items, and gear goes into the bag (a free slot auto-equips).
## Look and animation
Characters are LPC pixel sprites with 4-direction walk cycles, a sword/mace/dagger slash on every auto-attack and weapon skill, a spellcast pose for spells and abilities, a hurt flash and a death fade. Each job and Trust has its own outfit: Warrior (plate and sword), White Mage (white robe, staff), Black Mage (purple robe, wizard hat), Thief (leather, hood, dagger). The camera follows you.

## Skill bars
Every hotbar skill has a bar. It fills as the skill recharges and shows the seconds left. Green border means ready. A blue tint means not enough MP. Weapon skills show a TP bar that turns gold and says READY at 1000 TP.

## Engaging
Press F or the Engage button (Skills window; it turns into a glowing Disengage button). Your character draws their weapon (blade and shield, staff glow, or bow) and stands ready. Your name tag turns red-orange with crossed swords, the monster gets a red lock-on ring and arrow, and a banner says Engaged / Disengaged. Disengage, or kill the target, and the weapon is put away. Trusts do the same when they join a fight.

## XP, levels, enmity
The Target window sits just above the Skills bar (drag it anywhere; hover it for the target keys). A person shows a blue ring and their role and quest, a monster a red ring with HP and enmity. A purple XP bar sits under your name in the Party window (numbers show XP to the next level). A "+XP" number floats when a monster dies. On level up you flash gold, a pillar of light rises with a ring burst, a LEVEL UP! banner shows, HP and MP refill, and the log lists your stat gains. Provoke and Flash (Paladin) give a big burst of enmity that fades plus a small lasting part, so the user jumps to the top of the monster's list at once. The Target window shows who holds enmity.

## Skill tooltips
Hover any hotbar skill, a skill in the Menu (C), or a Trust: a panel shows the type, a short blurb, cost, cast, recast, range, enmity and numbers. Locked skills say "Learn at Lv X"; sub job skills are marked.

## Seeing skills
Every ability, spell and weapon skill (yours and your Trusts') shows its name over the caster, a floating number, and a pixel effect on the target. Spells show a cast bar and a glowing ring at the caster's feet.
Fire: orange fireball and burst. Blizzard: blue ice shards. Cure: green rising sparkles. Protect: shield ring on the party. Sleep: floating Z. Provoke: red pulse. Steal: gold sparkle. Weapon skill: white slash arc. Skillchain: big colored flash and the chain name. Magic burst: extra purple ring.

## Sound and music
All sound and music are made in code (Web Audio), see MUSIC.md. Sound effects cover hits, misses, every spell, skillchain, burst, level-up, death, footsteps and clicks. Music changes by situation with crossfades: Field, Town and camp, Battle, Boss, and a short Victory fanfare after a win. Audio starts on your first click or key press. In the Menu (C) set Master, Music and Effects volume; N mutes. All are saved.

## Jobs table
The sub job lends its abilities up to that level, plus a little HP/MP. Change jobs in town (or at the camp ring) with no monster chasing you.

| Job | Lv1 | Later | Weapon skills |
|---|---|---|---|
| Warrior | Provoke | Berserk (3) | Cleaving Arc, Skullcrusher (4) |
| White Mage | Cure (heals lowest HP%) | Protect (3) | Staff Crack |
| Black Mage | Fire | Blizzard (3), Sleep (5) | Spark Rap |
| Thief | Sneak Attack | Steal (3) | Dagger Flurry, Shade Slash (4) |

## Trusts
A Trust is locked until you finish its quest in Emberfall (the button says "Locked - see quest"). Then click its button in the Party window to summon or dismiss. Summoning is a magic cast: it takes **5 seconds per Trust**, you must stand still (moving cancels it), and a cast bar and golden light show it. You can queue the next one while casting. Pick any 3 of 4:
- **Orsa Wallbreaker - Paladin** (tank): holds the monster's attention. Uses Flash (enmity), Shield Bash (stun), Sentinel (half damage) and a small Cure.
- **Lissel Dawnhand - White Mage** (healer): Cure and Protect.
- **Corvin Ashe - Black Mage** (mage): Fire and Blizzard, and magic bursts.
- **Rook Ashgrove - Ranger** (damage): shoots arrows from a distance, uses Piercing Shot.
Hover a Trust button or row to read what each does. Trusts match your main job level and level up with you. They spread out around the target (tank in front, ranged ones behind) and never stand on top of each other or you.

## Demo and tools
`?demo` runs a scripted playthrough. `tools/record-gif.js` steps it frame by frame over the Chrome DevTools protocol (headless Edge or Chrome) and `ffmpeg` builds `docs/gameplay.gif`. `?shot=<mode>` and `?autotest` are used for headless screenshots and checks.

## Files
`index.html`, `style.css`, `data.js` (jobs, monsters, items, quests), `world.js` (zones), `core.js` (engine, no DOM), `town.js`, `items.js`, `quests.js`, `gear.js` (equipment, sets, looks), `guide.js` (tracked quest, waypoints, zone routes, world map layout), `sprites.js`, `render2d.js`, `audio.js`, `tracks.js` (music), `game.js` (input, panels, HUD), `assets/` (LPC layers), `tools/` (patch, asset and scan scripts), `test.js` (`node test.js`), `test-music.js`, `MUSIC.md`, `CREDITS.md` (art licenses: CC-BY-SA 3.0 / GPL 3.0).
## Security
This repository is public. Do not commit credentials, API keys, tokens, `.env*`, `*.pem`/`*.key` files, cookies, logs or local paths that contain a user name. `.gitignore` blocks the common ones. `node tools/scan-secrets.js` scans tracked, staged and new files (exit code 1 means stop); run it before every commit and push. Keep `CREDITS.md`: the LPC art requires attribution.

