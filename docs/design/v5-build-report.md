# Emberfall Tales v5: build report

Branch `v5-expansion`. Master was not touched. One commit and push per phase: P1 `6a5779d`/`8c8de82`, P2 `302ff30`, P7 `96e9177`, P3 `c1713f6`, P4 `66e5d2c`, P5 `ed2e59f`, P6 (this commit).

## What is in

| Area | What v5 has |
|---|---|
| Engine | Zone data format and a compiler (`zones.js`, `zonedefs.js`). Zone definitions load at start and compile on first visit. Terrain draws in 512 px chunks with an LRU cache. Monsters far from the player sleep. Save v7 with migration from v1-v6 saves. |
| World | 18 places, 28 zone ids (3 dungeons: Stonehollow 3 floors, Sunken Vaults 4, Citadel of Hush 6). Hubs with shops, Ember Shrines, landmarks, roads, chests and glints. Zone size 2x the design doc (`ED.ZS = 2`): about 2 to 3 minutes to cross on foot. |
| Travel | Shrines warp (fee 20 + 10 per zone hop, 3 s channel), Hearth Recall (free, level 5, 10 min recharge), stridebird (+40%, +15% on roads, level 10). World map for 18 places, minimap for big zones. |
| Time and weather | 24 minutes per day. Night monsters and night-only exits. Per-zone weather, 10% more damage for a matching spell element, fog and rain lower aggro range. |
| Start and saves | Title screen, six slots (export, import, copy, delete with typed name), per-slot checksum and previous copy, autosave (zone change, level, quests, job, 60 s, tab hidden), old save moved to slot 1. |
| Characters | Five races (Hearthfolk, Anvilborn, Brackenfolk, Cindertails, Gullen), each +2 net lean and one small trait. Male/Female body, Sharp/Soft face, pronouns, 8 skins per race, 3 hair styles, 13 hair colours, 8 eye colours, live preview, Random. |
| Jobs | 8: WAR, WHM, BLM, THF plus PLD, RNG, BRL (Focus), MIN (songs, 2 to 4 slots). About 80 new skills to level 48 run by one effect engine (`combat5.js`). Weapon skills to level 46. XP to level 50 (`round(24 * lv^1.7)`). |
| Gear | Six tiers (Tin, Iron, Bloomsteel, Frostsilver, Saltglass, Emberheart), about 125 generated pieces, tier gear drops, tiered hub shops (goods, forge, magic, guild). |
| Story | 38 main quests in 8 chapters with chapter cards (M1-M12 keep their ids), choices that set flags, 52 side quests (S6-S57), four job quests, a sub-job quest, five new Trusts, 29 named hub NPCs, waves, repeatable hunts. |
| After | 127 crafting recipes, material drops, 69 Lost Sparks and the Hearth Tree (+40 HP, +20 MP, +2 attack and defense per level, 4 levels), Bestiary with payouts at 10/30/100 kills, Hearth Tier (New Game+, +40% monster HP and +25% attack per tier). |

## Play time (estimate, not measured by playing)

From the design doc's chapter times (14.5 h of main story at normal fighting), 52 side quests at about 10 to 15 minutes, travel between places, and grinding for the level bands: about **30 to 35 hours** for one full first play, about 20 hours for the main story alone. Crafting, Sparks, Bestiary and Hearth Tiers add time after that. Nobody has played the whole game yet.

## Tests (all pass)

- `node test.js`: old combat, equipment, town, gates, zone-line audit (every exit has a return, a walkable arrival and a working walk-in).
- `node test-world.js`: every exit, shrine, NPC, monster spawn and gather spot in all 28 zones can be reached on foot (flood fill, 2190 places). Clock, shrines, warp fees, defeat, save migration.
- `node test-slots.js`: races, slot write/read/verify, damaged copy falls back, six slots, import and export, old save to slot 1, death penalty.
- `node test-jobs.js`: all 80 new effects run, songs and Focus, weather boost, job unlock, gear tiers, shops.
- `node test-balance.js [print]`: each job solo against ordinary monsters at six level bands.
- `node test-quests.js`: data checks on every quest, then a bot plays all 105 quests through the real talk, deliver, explore, kill, wave and choice code, with the guide arrow checked at each step.
- `node test-craft.js`: recipes, every material can be found, Sparks, tree, Bestiary, Hearth Tier.
- Headless Edge: autotest fight passes, title, creator, slots, world map, Mirewatch and Hoarspire zone shots render with no script error.

## Balance notes

Monster stats come from one curve per stat (`data5.js`): HP `(22 + 9L + 0.3L^2) * (1 + 0.07L)`, attack `(3 + 1.55L + 0.018L^2) * (1 + 0.02L)`. With tier gear a solo job kills an ordinary monster of its band in about 15 to 50 seconds and loses 25 to 45% HP. Black Mage is the most fragile at the top bands (18% HP left at level 46). Brawler strikes were trimmed 30% after the first run. The sim uses a simple autopilot, so real play will differ. The old v4 boss test lines still print but assert nothing about the new curve.

## What is not in (cut or reduced)

- **Caravan travel:** shrine warps do the same job.
- **Cold meter** in chapter 7: the climb is a walk with fights.
- **Puzzles:** the braziers, drums, lamps and rooms are ordered walk-to-point steps. No push-block puzzle. The harbor ledger is a walk, not a stealth section. The mass battle is three waves.
- **Hammer minigame, cooking timer, pets:** the quests give items and flags instead.
- **Race art:** no ears, tails, beards or new hair styles. They need LPC parts I did not add, so no new assets and no new credits are needed. Races differ by skin tint, stat lean and trait. Hair has Short, Cropped and Bald. Female gear uses the female file when the art exists and the male file otherwise, so some pieces sit a little off on the Female body.
- **Title screen music, an Options screen, the inn Mirror makeover, Homecoming quests, race-specific NPC looks.**
- **New Trust sprites:** Wren, Dessa, Bram, Ilsa and Maren share the four old Trust sprites.
- **Sub jobs:** the quest only unlocks choosing a sub job other than White Mage (or Warrior).
- **Hearth Tier** resets quests and makes monsters stronger; it does not change the story.
- **Not checked by eye:** the shrine window, craft window, Bestiary window and the night and weather overlays in a real session. The logic is tested; the look was not reviewed in a browser.
- **`docs/gameplay.gif`** was not recorded again: free memory stayed under 2 GB and the recorder runs for 30 seconds. It still shows v4. New stills are `docs/still-v5-*.png`.
- **Credits used:** about 700 of the 1000 credit budget by my own count. The harness has no meter, so this is an estimate.

## Bugs found on the way

- The first P4 commit left `quests5.js`, `story5.js`, `side5.js`, `races.js` and `gear5.js` out of `index.html` (a PowerShell argument mistake). Node tests passed while the browser failed. Fixed in the P5 commit, and a headless autotest now passes. A check that every `require` in `core.js` has a script tag would catch this; it was done by hand.
- The provoke test in `test.js` failed about one run in six: the test monster died during the wait. The monster now has a million HP in that test.
