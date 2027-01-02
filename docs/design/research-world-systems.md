# Emberfall Tales: World and Systems research and proposal

Researcher B (world and systems). Date: 2027-01-02. Design only. No game code was changed.
Companion document: researcher A covers story, main and side quests and script (`research-story-quests.md`).

> **Status of the talk with researcher A.** Neither of us had a session_send tool, so we did not message each other. I read A's document (esearch-story-quests.md, sections 2.4 and 3.1) and aligned this map to it in section 13: same zone names, hubs and boss order, with two disagreements (cap 40 instead of 50, and shorter zone crossing times). A has not yet seen those.

> **Name check.** Every name here is original. Where a skill, spell or zone name sounded too close to an FFXI or other game name while drafting, I replaced it (Benediction, Invincible, Barrage, Trick Attack, Perfect Dodge and similar are not used). Plain words like Cure, Protect, Fire and Sleep are generic and already exist in the game.

---

## 1. Summary

1. The game today is small. Three outdoor zones of about 2000 x 1200 px. The player walks 140 px/s, so a zone takes 14 to 16 seconds to cross. A full level-20 run is a few hours at most.
2. Goal: 15 to 25 hours. Do it with a bigger world (18 zones, 3 to 5 times wider each), a level cap of **40**, eight jobs, a fast-travel network the player earns, and a light crafting and gathering loop.
3. Walking must stay a feature, not a tax. Rules used below: landmark every 10 to 15 s of walking, roads that are 15% faster, a mount at Lv 10 to 12 (+40%), attune-on-touch waypoints with a small Ember fee, and a free once-per-10-minutes return to town.
4. XP curve changes from `30 * lv^1.55` to `36 * lv^1.7`. About 1,350 equal-level kills reach Lv 40. With quests giving about 30% of XP, that is about 950 kills, about 10 hours of fighting inside a 20 to 25 hour game.
5. Browser fit: zone files load lazily, zone art is drawn in 1024 px chunks to off-screen canvases, and only the chunks and monsters near the camera are live.

---

## 2. What the game has today (read from the code)

| Fact | Value | Source file |
|---|---|---|
| Level cap | 20 (`ED.maxLv`) | `data.js` |
| XP to next level | `round(30 * lv^1.55)`; Lv 20 to 21 needs 3,117; total to Lv 20 about 22,900 | `data.js` |
| Player walk speed | 140 px/s; Trusts 130 px/s | `core.js` |
| Map scale | `ED.K = 1.5`; Ashfield 2250 x 1350 px, Whisperwood 2000 x 1300, Scorched Pass 2000 x 1200, town 1800 x 1300 | `data.js`, `world.js` |
| Cross time today | Ashfield about 16 s, Whisperwood about 14 s, Scorched Pass about 14 s, town about 13 s | computed |
| Zones | Emberfall (town), Ashfield Plains 1-6, Whisperwood 5-10/11, Scorched Pass 10-17; gates need quests M2 and M3 | `world.js`, README |
| Jobs | Playable WAR, WHM, BLM, THF. PLD and RNG exist (`ED.extraJobs`, used by Trusts) but are not playable | `data.js` |
| Abilities now | WAR: Provoke 1, Berserk 3. WHM: Cure 1, Protect 3, Smite 3, Cure II 7, Cure III 14. BLM: Fire 1, Blizzard 3, Stone 4, Sleep 5, Gale 6, Thunder 8, Fire II 12. THF: Sneak Attack 1, Steal 3. PLD: Flash, Shield Bash, Sentinel (all Lv 1). | `data.js` |
| Weapon skills | Cleaving Arc 1, Skullcrusher 4, Staff Crack 1, Spark Rap 1, Dagger Flurry 1, Shade Slash 4, Shield Strike 1, Piercing Shot 1. Properties: ember, frost, gale, stone. Skillchain names for each pair exist (`ED.chain`) | `data.js` |
| Sub job | level = floor(main / 2), capped by the sub job's own level | README |
| Gear | 10 slots, four sets (Ironwarden, Sage's Mantle, Nightstalker, Windrunner), set bonuses at 2/3/5 pieces | README |
| Trusts | Orsa, Lissel, Corvin, Rook (four quests), up to three in the party | README |
| Save | localStorage `emberfall_save_v4`, older saves migrate | `game.js` |

Design consequence: zones are drawn from pixel coordinates (roads, solids, zone lines), not from a tile grid. In this document one **tile = 32 px** is only a unit for size and time. It does not require a tile engine.

---

## 3. Research findings

Sources I read in full or in part in this session are linked. Anything marked *(background knowledge, not fetched)* I did not verify here and it should be treated as an unchecked recollection.

### 3.1 Travel, waypoints and world size

| Game | What I found | Link | Lesson for Emberfall |
|---|---|---|---|
| FFXI | Home Point crystals: touch once to attune, then pay a "nominal" gil fee to jump between them. This was added in the December 2013 version update, long after launch, because walking had become the main complaint. Only one home point at a time sets where you wake after a KO. | [Home Point, FFXI Wiki](https://www.bg-wiki.com/ffxi/Homepoint) | Walking is part of the feel, but give the waypoint network early enough. Attune on touch, small fee, one respawn point. |
| FFXI | A Vana'diel day is 57 min 36 s of real time (1/25 of a day). Day 6:00-18:00, night 18:00-6:00, undead hours 20:00-4:00. | [Vana'diel Time](https://www.bg-wiki.com/ffxi/Vana%27diel_Time) | A day of about 24 real minutes is long enough to notice and short enough that a play session sees both. |
| FFXIV | Aetheryte crystals: attune to add a destination; Return (home point, cheap, short recharge) and Teleport (costs gil). City "aethernet shards" connect points inside a town. | [Aetheryte, FFXIV Console Games Wiki](https://ffxiv.consolegameswiki.com/wiki/Aetheryte) | A free "Return" plus a paid "Teleport" is a proven split. Small in-town shards help big towns. |
| FFXIV | Rested XP: resting in sanctuaries or logging out in an inn builds a bar that gives +50% XP on kills, gathering and crafting; a full bar takes 7 days. | same page | A "rested" bonus rewards stopping at an inn without punishing long sessions. |
| OSRS | Fairy rings: 55 teleport rings, unlocked through a quest chain, entered by three-letter codes, with favourites. | [Fairy ring, OSRS Wiki](https://oldschool.runescape.wiki/w/Fairy_ring) | A transport network that is itself a quest reward makes travel feel like progress. Favourites matter once the list is long. |
| Zelda: Breath of the Wild | Towers reveal map regions and add warp points; shrines are also warp points. Players place their own map pins. Reviewers praised free-form exploration over a map crowded with icons. | [Wikipedia](https://en.wikipedia.org/wiki/The_Legend_of_Zelda:_Breath_of_the_Wild) | Use towers-style "lookout cairns" to reveal fog, let players pin the map, and keep icons sparse. |
| Dragon Quest XI | Enemies are visible on the overworld (no random encounters). The team first planned a fully open world, then dropped it because it conflicted with the story they wanted to tell. | [Wikipedia](https://en.wikipedia.org/wiki/Dragon_Quest_XI) | Emberfall already shows monsters in the field. Keep story-gated regions so the plot has order. Open feel comes from two or three routes between regions, not a free world. |
| WoW Classic, Skyrim, FFXIV zone sizes | Not fetched this session. *(background knowledge, not fetched)*: WoW Classic zones take several minutes to cross on foot and lean on flight paths, graveyards and a hearthstone; Skyrim has fast travel to discovered places and a walk of a few minutes between holds; these match the pattern above (discover, then jump). | none | Treated as supporting colour only. No number in the proposal depends on them. |

### 3.2 Levels, sub jobs and XP

| Game | What I found | Link | Lesson |
|---|---|---|---|
| FFXI sub jobs | Sub job level is capped at half the main job (rounded down). It gives half of that job's stat contribution and most spells and abilities at its level. It unlocks at Lv 18 through a quest. A main job with no MP gets a small base MP when the sub job has MP. Some job-specific "signature" abilities cannot be used from the sub job. Sub jobs gain no XP of their own. | [Support Job, FFXI Wiki](https://www.bg-wiki.com/ffxi/Subjob) | Emberfall's `floor(main / 2)` rule already matches. Add the quest unlock, base MP, and the signature-ability ban. |
| OSRS XP | Each level needs about 10% more XP than the last; at high levels the total doubles every 7 levels; level 92 is half of the XP to 99. | [Experience, OSRS Wiki](https://oldschool.runescape.wiki/w/Experience) | A smooth exponential tail keeps the last levels meaningful. Emberfall's cap is small, so I use a gentler power curve, not a pure exponential. |
| FFXIV | See rested XP above. | link above | Borrowed. |

### 3.3 Other design points I am using without a fetched source

These come from common RPG practice and are my own judgement. They are not cited research.
- Job identity through one shared resource or verb (Brawler combo stacks, Minstrel song slots) beats many small stat tweaks.
- A level roughly every 2 levels for a new spell or ability keeps each level-up meaningful; traits every 10 levels.
- Gear in 6 tiers tied to zones; crafted gear slightly ahead of shop gear.
- Two to three routes between regions.

---

## 4. Scale and pacing rules

| Quantity | Value |
|---|---|
| Tile (design unit) | 32 px |
| Walk speed | 140 px/s = 4.4 tiles/s |
| Road speed | +15% (161 px/s) on road tiles |
| Mount ("stridebird") | +40% (196 px/s) outdoors, Lv 10 quest, 1,200 Embers after the quest |
| Cross time | long side in tiles / 4.4 (on foot, off road) |
| Landmark spacing | something to see, fight or pick up every 10 to 15 s of walking (about 45 to 65 tiles) |
| Zone size | towns 50 to 60 tiles; fields 160 to 300 tiles on the long side; dungeons are several floors of 60 to 100 tiles |
| Time budget target | about 15 to 20% of play time walking, the rest fighting, talking, shopping, crafting |

Walk time to cross a zone is stated on foot, not on road, not mounted.

---

## 5. Proposed world map (18 zones)

### 5.1 Overview

Main line (A's chapter order and boss order are kept). Side zones hang off it so the player always has two or three routes.

```
 MAIN LINE (ch. 1-8)
 Emberfall --S-- Ashfield Plains
     |N (M2)
 Whisperwood --E (M3)-- Scorched Pass + Dark Cave --E (after Cinderlord)-- Mirewatch Fen -- Saltglass Coast
                                                                                              |
                                                       Hollow Approach --- Hoarspire Peaks ---+ (north road)
                                                             |
                                                      Citadel of Hush

 SIDE ZONES (optional)
 Whisperwood --N-- Brindle Downs (Harrow's Rest) --E-- Stonehollow Mines --(cave)-- Scorched Pass
 Brindle Downs --S road-- Saltglass Coast          Saltglass (Gullhaven) ~ferry~ Drowned Reach
 Scorched Pass --S-- Ashen Wastes (Kilnreach) --S-- Duskroot Jungle (Vinetop) --E-- Skyreach Crags --N-- Hoarspire Peaks
 Ashen Wastes --E-- Mirrorsalt Flats --E-- Hollow Approach
 Hoarspire Peaks --foot of glacier-- Sunken Vaults
 Whisperwood --hidden, night only-- Moonwell Hollow
 Shortcut (reward, after ch. 5): Ashfield east road to Mirewatch Fen
```

Existing exits stay: Emberfall south gate to Ashfield, north gate to Whisperwood (quest M2), Whisperwood east to Scorched Pass (quest M3).

### 5.2 Zone table

Size is width x height in tiles (32 px). Cross time is the long side on foot, off road, no fights. "Existing" zones grow; their content stays. Level bands are for a cap of **40** (section 13.2 maps them to A's 50-level bands). "Ch" is researcher A's chapter.

| # | Zone | Biome | Ch | Lv | Size (tiles) | Cross | Connects to | Hub / settlement | Landmarks | NM or boss |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Emberfall** (existing) | walled town | 1-8 | safe | 56 x 41 | 13 s | Ashfield (S gate), Whisperwood (N gate) | Home: shops, inn, guild, temple, forge, tower, barracks, lodge | Fountain plaza, Hearth Tree, Mage Tower | none |
| 2 | **Ashfield Plains** (existing, grown) | plains, ash drifts | 1 | 1-5 | 160 x 96 | 37 s | Emberfall (W), Mirewatch Fen (E shortcut after ch. 5) | Tobin's gate camp (shrine, stable) | Standing stone, shrine, burnt windmill | Old Thornjaw (Lv 7, existing) |
| 3 | **Whisperwood** (existing, grown) | dense forest | 2 | 5-11 | 190 x 120 | 43 s | Emberfall (S), Scorched Pass (E), Brindle Downs (N), Moonwell (hidden) | Hunters' Lodge (A's hub; shrine added) | Hollow oak, spider glade, Crooked Bridge | Grandmother Weaveclaw (Lv 11, existing) |
| 4 | **Scorched Pass + Dark Cave** (existing, grown) | volcanic canyon | 3-4 | 10-18 | 200 x 110 | 46 s | Whisperwood (W), Mirewatch Fen (E, after Cinderlord), Ashen Wastes (S), Stonehollow (cave) | Pass camp = **Kettle Camp** (inn-lite, forge, shrine) | Dark Cave, slag falls, four banners | Old Slagmaw (Lv 16, existing); Cinderlord Orrath (Lv 17) |
| 5 | **Mirewatch Fen** | swamp, boardwalks, fen lamps | 5 | 18-22 | 180 x 140 | 41 s | Scorched Pass (W), Saltglass Coast (S-E) | **Lanternrest** (stilt village: inn, shops, shrine) | Sunken boat, lily field, drowned chapel | Mother Bogbell (Lv 20 NM); Calder the Unbell (Lv 22 boss) |
| 6 | **Saltglass Coast** | cliffs, beach, tide pools | 6 | 22-27 | 220 x 100 | 50 s | Mirewatch (W), Brindle Downs (N road), Hoarspire (N-E pass), Drowned Reach (ferry) | **Gullhaven** (port town: shops, inn, ferry, dock) | Lighthouse, glass dunes, wreck | Captain Brinefang (Lv 25 NM); Yssa Saltbone (Lv 27 boss) |
| 7 | **Hoarspire Peaks** | snow, frozen lake, forge-city | 7 | 27-34 | 240 x 160 | 55 s | Saltglass (S), Hollow Approach (E), Skyreach (S), Sunken Vaults (glacier) | **Deepforge Karn** (mountain forge town: shops, inn, forge, shrine) | Frozen lake (slippery), giant's ribs, beacon tower | Hoarfang the Pale (Lv 31 NM); Harrow Rime (Lv 34 boss) |
| 8 | **Hollow Approach** | volcanic caldera, lava bridges | 8 | 34-38 | 200 x 200 | 46 s | Hoarspire (W), Mirrorsalt (W), Citadel of Hush | War camp = **Last Hearth** (shrine, forge, inn) | Lava bridges, crown rim | Magmor the Unquenched (Lv 38 NM) |
| 9 | **Citadel of Hush** (final dungeon) | silent fortress | 8 | 37-40 (elites 42) | 6 floors, 70 x 70 each | 16 s per floor | Hollow Approach | none (shrine at door) | Quiet halls (music drops out) | Vesper Nhal, then the Hush (A) |
| 10 | **Brindle Downs** (A's proposed optional zone) | farmland, windmills | side, between ch. 4 and 5 | 14-19 | 200 x 160 | 46 s | Whisperwood (S), Saltglass (S road), Stonehollow (E), pass to Hoarspire later | **Harrow's Rest** (second big town: shops, crafting guild, inn, bank) | Bell tower, mill row, scarecrow maze | The Scarecrow King (Lv 19 NM) |
| 11 | **Stonehollow Mines** (dungeon) | tunnels, crystal caves | side | 13-19 | 3 floors, 80 x 60 each | 18 s per floor | Brindle Downs (E), Scorched Pass (cave) | Lamplighter's Hut (shrine, shop) | Flooded gallery, crystal hall | Deepvein Tyrant (Lv 19 NM) |
| 12 | **Ashen Wastes** | ash desert, glass forest | side | 17-23 | 260 x 160 | 59 s | Scorched Pass (N), Duskroot (S), Mirrorsalt (E) | **Kilnreach** (oasis: shops, inn, shrine) | Glass forest, ember obelisk, bone bridge | Old Hollowhorn (Lv 23 NM) |
| 13 | **Duskroot Jungle** | jungle, canopy, night flowers | side | 23-28 | 240 x 180 | 55 s | Ashen Wastes (N), Skyreach (E), Mirewatch (N-W trail) | **Vinetop** (treetop town: shops, inn, shrine) | Rope bridges, night-bloom grove | Queen Nightbloom (Lv 28 NM) |
| 14 | **Sunken Vaults** (dungeon) | flooded ruins of an older city | side | 24-30 | 4 floors, 90 x 70 each | 21 s per floor | Hoarspire (glacier foot) | shrine at entrance | Clockwork hall, sunken library | Vault Warden Ixen (Lv 30 NM) |
| 15 | **Skyreach Crags** | mountains, wind, switchbacks | side | 28-33 | 200 x 200 | 46 s | Duskroot (W), Hoarspire (N) | Gale Perch (shrine, kite-lift down to Duskroot) | Wind gaps that push the player | Stormtalon (Lv 33 NM) |
| 16 | **Mirrorsalt Flats** | salt pan, mirage | side | 30-35 | 300 x 150 | 69 s | Ashen Wastes (W), Hollow Approach (E) | Saltwell Waystation (shrine, water seller) | Mirror lake, whale bones | The Mirage Lord (Lv 35 NM) |
| 17 | **Drowned Reach** | tidal ruins (tide follows day clock) | side | 30-36 | 220 x 140 | 50 s | Gullhaven ferry only | Pearl Anchorage (shrine) | Tide causeway, bell under water | Tidecaller Morwen (Lv 36 NM) |
| 18 | **Moonwell Hollow** (secret) | moonlit glade | side | scales 20-40 | 40 x 40 | 9 s | Whisperwood (night only) | none | Moonwell, standing echoes | Echo NMs, one per job (post-game) |

Level bands overlap on purpose: at Lv 14 the player may choose Brindle Downs, Stonehollow or the Pass. Hard gates: M2, M3, the Cinderlord, and one story gate per later chapter.

### 5.3 Monsters per zone (four to five each, original names)

| Zone | Common monsters | Notes |
|---|---|---|
| Ashfield | Cinder Hare, Rustfang Jackal, Thornback Gnasher | existing |
| Whisperwood | Moss Imp, Gloomcap, Hollow Stag, Webspinner | existing; Ash Wraith-style night ghost added |
| Scorched Pass | Ash Wraith, Magma Crawler, Slag Golem | existing |
| Mirewatch Fen | Bogfly Swarm, Mudhopper, Reed Lurker (hides until close), Fen Wisp (night only) | poison |
| Saltglass Coast | Shell Scuttler, Gull Harrier (flies off when hurt), Brine Imp, Tide Serpent | water element |
| Brindle Downs | Harvest Sprite, Downs Boar, Road Reaver (bandit, steals Embers), Scarecrow Hulk | bandit camps |
| Stonehollow | Cave Bat, Quarry Sapper, Crystal Beetle, Lamp Ghoul | dark floors, light radius |
| Ashen Wastes | Dune Stalker, Glass Scorpion, Heat Wisp, Sand Burrower | heat: slow MP regen by day |
| Hoarspire Peaks | Rime Wolf, Ice Gnawer, Frost Brute, Hoarwisp | cold: slower skill recharge outside towns unless warm gear |
| Sunken Vaults | Stone Sentinel, Relic Moth, Vault Shade, Clockwork Warden | puzzle doors |
| Duskroot | Vine Strangler, Night Bloomer, Canopy Panther, Sporecap | night bloomers, sleep spores |
| Skyreach | Ledge Goat, Gale Spirit, Stonewing Raptor, Crag Roc | wind pushes |
| Mirrorsalt | Salt Crawler, Mirage Double (copies your job skill), Brine Wraith, Glare Beetle | mirage |
| Drowned Reach | Drowned Sailor, Kelp Horror, Pearl Crab, Tide Wraith | tide changes spawns |
| Hollow Approach | Magma Hound, Fallen Crown Guard, Ember Drake, Lava Slime | fire |
| Citadel of Hush | elite versions, Lv 40-42 | |
| Moonwell | Echo of each job | post-game |

### 5.4 Travel-time check

- Main line on foot, once: Emberfall 13 + Whisperwood 43 + Scorched Pass 46 + Mirewatch Fen 41 + Saltglass Coast 50 + Hoarspire Peaks 55 + Hollow Approach 46 = 294 s, about 4.9 minutes. That is the shortest path. Real play includes side trips, quest targets and detours, which is where the 15 to 20% of time goes.
- With a mount from Lv 10 to 12, outdoor time drops by about 30%, so late zones do not feel long.
- Waypoint hops (section 6) cost 3 s of channel time each.

---

## 6. Travel unlocks

| Unlock | Where and when | Rule |
|---|---|---|
| **Ember Shrines** (waypoints) | One in every town and outpost (about 14 in all). Touch once to attune. | Warp from any shrine to any attuned shrine. Fee = 20 + 10 x number of zones apart Embers. 3 s channel. Not in combat. Favourites list of 6. |
| **Hearth Recall** (free return) | Ability from the guild at Lv 5 | Returns to Emberfall. 5 s channel, 10 min recharge. Resets on level-up. |
| **Respawn shrine** | The last shrine you attuned and "set" | After a KO you return there (FFXI and FFXIV both use one respawn point). |
| **Lookout cairns** | 1 per field zone, in a scenic spot | Touch to reveal the zone's fog-of-war map and show quest markers. Taken from the BotW tower idea. |
| **Roads** | All zones | +15% walk speed. Roads connect shrines to zone exits. |
| **Stridebird mount** | Quest at Tinker's Ford stable, Lv 10. Buy 1,200 Embers after. | +40% outdoors, dismounts when you engage. Cannot enter dungeons or towns at speed. |
| **Gullhaven ferry** | Unlocks with A's Saltglass "boat" quest (chapter 6, Lv 22-27) | Only way to Drowned Reach. 15 s loading walk-on ride. Fee 200 Embers. |
| **Gale Perch kite-lift** | Skyreach | One-way quick descent to Duskroot. 8 s. Free. |
| **Harrow's Rest caravan** | From Lv 18 | Cheap walk-free trip along the main road between Emberfall, Harrow's Rest and Kilnreach. Fee 50 Embers. Goes away once both shrines are attuned. |
| **World map (O)** | exists | Add: zone pins (player-placed), attuned shrine icons, click a shrine to warp when standing at a shrine. |

---

## 7. Day, night and weather

**Clock.** One game day = 24 real minutes (1 game minute = 1 s). Dawn 5-7, day 7-18, dusk 18-20, night 20-5. The clock pauses in menus and dialogs. Sleeping at an inn skips to morning and saves.

| Effect | Rule |
|---|---|
| Night monsters | Ghosts (Ash Wraith, Fen Wisp, Vault Shade), Night Bloomers, Moonwell. They do not spawn by day. |
| Day-only monsters | Harvest Sprite, Gull Harrier. |
| Nodes | Some herbs and ores appear at night only (Moonpetal, Glowcap). |
| Shops | Always open (no schedule frustration). Some quest NPCs walk their routes by time. |
| Look | Tinted overlay (dusk orange, night dark blue, lamps and shrines glow). Light radius inside dungeons. |

**Weather** is per zone and switches every 4 to 8 minutes, chosen from the zone's list.

| Biome | Weather list |
|---|---|
| Plains, farmland | clear, cloud, rain, thunder-shower |
| Forest, jungle | clear, mist, rain |
| Swamp | fog, drizzle, clear |
| Coast, reach | clear, sea wind, storm |
| Scorched, crown | clear, ashfall, heat haze |
| Desert, salt flats | clear, heat, sandstorm |
| Snow | flurry, blizzard, clear |
| Mountains | clear, high wind, cloud |

Effects:
- Matching weather gives +10% to that element's spells and monster attacks (rain: thunder, ashfall: ember, blizzard: frost, sandstorm and high wind: gale and stone).
- Sandstorm and blizzard cut the sight radius of aggro and of the minimap.
- Rain and fog cut the range at which monsters notice you by about a third. It helps thieves and rangers.
- None of it blocks movement. The player can always just walk on.

---

## 8. Jobs, spells and abilities up to Lv 40

### 8.1 Job roster (8)

| Job | Role | New? | Identity |
|---|---|---|---|
| Warrior (WAR) | Damage, off-tank | existing | Rage buffs, big weapon skills |
| Paladin (PLD) | Tank | playable now (was Trust-only) | Enmity, Cover, a little white magic |
| Thief (THF) | Damage, utility | existing | Steal, sneak attacks, escapes |
| Ranger (RNG) | Ranged damage | playable now | Bow, marks, arrow abilities |
| White Mage (WHM) | Healer | existing | Cure line, buffs, light nukes |
| Black Mage (BLM) | Caster damage | existing | Elemental tiers, enfeebles, MP drain |
| **Brawler (BRL)** | Melee damage | **new** | Combo stacks on fists, counters |
| **Minstrel (MIN)** | Support | **new** | Songs (party buffs) on a slot system |

A ninth job (Apothecary, a potion-throwing support tied to the crafting loop) is a later option and is not specified here.

### 8.2 Rules shared by all jobs

- Level cap **40**. Each job keeps its own level and XP (as now).
- An ability or spell is gained at its level. Spells and weapon skills above Lv 1 still need the scroll or manual from a shop or a quest (as now). New scrolls appear in town shops by tier: Emberfall (1-12), Harrow's Rest and Lanternrest (13-24), Gullhaven, Kilnreach and Deepforge Karn (25-34), Vinetop (35-40). Quests hand out the signature ones.
- **Traits** (passive): one at Lv 10, 20, 30, 40 per job.
- **Signature abilities** (marked S) are usable only when the job is the main job.
- Hotbar: 9 slots today. Raise to 12 (keys 1-9, 0, -, =) from Lv 20.
- Recharge (cd) in seconds, cost in MP. Numbers are starting points for tuning.

### 8.3 Sub job rules

1. Unlock: a quest from the guild at main job Lv 10 (FFXI uses Lv 18; a shorter game unlocks earlier).
2. Sub job level = floor(main level / 2), capped by the sub job's own level (already the rule).
3. The sub job grants its abilities and spells up to the sub level, and half of its stat growth. Traits: only the Lv 10 trait.
4. Signature abilities (S) cannot be used from the sub job.
5. A main job with no MP gets base MP from a MP-using sub job: `floor(subLv * 2.5)`.
6. The sub job gets no XP. It only counts as a level for those abilities.
7. A sub job slot is free to change in town (inn or guild). Changing in the field is not allowed.
8. Job mastery (post-game): at Lv 40 a job earns one mastery star. Every 5 stars across all jobs adds +1 to the sub-job level cap (FFXI did the same through Master Levels).

### 8.4 Spells and abilities per job

Each table is Lv / name / kind / cost or recharge / effect. Entries marked *existing* already exist in `data.js` at that level. Weapon skills (WS) are listed in their own table per job, with a skillchain property (ember, frost, gale, stone are the four already in the game; **light** and **umbra** are two new ones for Lv 25 and above and need two new `ED.chain` rows each).

#### Warrior (WAR)

| Lv | Name | Kind | Cost / cd | Effect |
|---|---|---|---|---|
| 1 | Provoke | ability | 20 s | top enmity *(existing)* |
| 3 | Berserk | ability | 60 s | +30% attack, -20% defense, 30 s *(existing)* |
| 5 | Warcry | ability | 120 s | party +20% attack, 60 s |
| 8 | Defender | ability | 60 s | +30% defense, -25% attack, 30 s |
| 11 | Tomahawk | ability | 30 s | thrown axe, ranged pull, small damage |
| 14 | Aggressor | ability | 90 s | +15 accuracy, +10% crit, 40 s |
| 18 | Retaliation | ability | 90 s | counter 60% of hits, 20 s |
| 22 | Rampage | ability | 180 s | next 5 swings are critical |
| 26 | Shoutbreaker | ability | 120 s | remove stun or sleep from self, +STR 30 s |
| 30 | Warlord's Roar (S) | ability | 300 s | party haste 10% and Warcry, 45 s |
| 34 | Second Wind | ability | 300 s | heal self 25% HP |
| 38 | Ironheart Stand (S) | ability | 600 s | cannot fall below 1 HP for 10 s |
| 10/20/30/40 | Traits | passive | | Tough Hide (+HP), Counter 10%, Double Attack 10%, Brutal Force (+weapon damage) |

WS: Cleaving Arc 1 (gale) *existing*, Skullcrusher 4 (stone) *existing*, Ashen Split 12 (ember), Hammerfall 20 (stone), Whirl of Blades 28 (gale), Emberfall Cleave 36 (ember, umbra).

#### Paladin (PLD)

| Lv | Name | Kind | Cost / cd | Effect |
|---|---|---|---|---|
| 1 | Flash | ability | 5 MP / 18 s | enmity, blind *(existing)* |
| 1 | Shield Bash | ability | 30 s | stun *(existing)* |
| 1 | Sentinel | ability | 90 s | halves damage taken *(existing)* |
| 5 | Cure | spell | 10 MP | heal, 70% of WHM potency |
| 8 | Rampart | ability | 60 s | +25% defense, 30 s |
| 12 | Cover | ability | 60 s | take damage meant for one ally, 20 s |
| 16 | Protect | spell | 12 MP | party defense |
| 20 | Hallow | ability | 15 MP / 45 s | light damage around you, big enmity |
| 24 | Reprisal | ability | 90 s | reflect 30% of melee damage for 20 s |
| 28 | Cure II | spell | 20 MP | 70% of WHM potency |
| 32 | Bastion (S) | ability | 600 s | invulnerable 10 s |
| 36 | Crusade | ability | 120 s | +enmity, +20% damage, 40 s |
| 40 | Oath of Embers (S) | ability | 900 s | redirect 25% of party damage to you, 30 s |
| 10/20/30/40 | Traits | passive | | Shield Mastery (+block), Resist Stun, Cure Potency +10%, Holy Aura (+MP) |

WS: Shield Strike 1 (stone) *existing*, Radiant Cut 10 (light), Bulwark Crash 20 (stone), Dawnbreaker 30 (light, ember), Aegis Fall 38 (light, umbra).

#### Thief (THF)

| Lv | Name | Kind | Cost / cd | Effect |
|---|---|---|---|---|
| 1 | Sneak Attack | ability | 45 s | next hit or WS from behind hits harder *(existing)* |
| 3 | Steal | ability | 60 s | take an item *(existing)* |
| 5 | Flee | ability | 120 s | +30% move speed, 30 s |
| 8 | Misdirect | ability | 60 s | shift enmity to the nearest ally |
| 12 | Hide | ability | 90 s | drop enmity for 10 s |
| 15 | Mug | ability | 90 s | steal Embers from a monster |
| 19 | Despoil | ability | 120 s | steal an item and lower its defense |
| 23 | Feint | ability | 60 s | enemy evasion down, 20 s |
| 27 | Vanish Step (S) | ability | 180 s | evade all attacks, 15 s |
| 31 | Larceny | ability | 90 s | remove one buff from the enemy and gain it |
| 35 | Ambush | ability | 120 s | double damage from behind after Hide |
| 39 | Shadow Hoard (S) | ability | 600 s | all drops from the next kill doubled |
| 10/20/30/40 | Traits | passive | | Treasure Hunter (more drops), Evasion +, Triple Attack 5%, Gilded Hands (+Embers) |

WS: Dagger Flurry 1 (ember) *existing*, Shade Slash 4 (frost) *existing*, Viper Strike 14 (poison, stone), Eviscerate 24 (gale, crit), Midnight Dance 34 (frost, umbra).

#### Ranger (RNG)

| Lv | Name | Kind | Cost / cd | Effect |
|---|---|---|---|---|
| 1 | Steady Aim | ability | 40 s | next shot +accuracy |
| 3 | Retrieve Arrows | ability | 30 s | get back 1 arrow from the last kill |
| 5 | Hawk Eye | ability | 90 s | +15 accuracy, 60 s |
| 9 | Keen Sights | ability | 90 s | +20% ranged damage, 60 s |
| 13 | Brush Cloak | ability | 120 s | drop enmity, sneak 20 s |
| 17 | Arrow Storm | ability | 120 s | fire 5 arrows quickly |
| 21 | Lure Arrow | ability | 60 s | move enmity to an ally (a Trust) |
| 25 | Fleetfire Stance | ability | 180 s | ranged attack speed +30%, melee down, 30 s |
| 29 | Ranger's Mark | ability | 90 s | marked enemy takes +15% from the whole party, 30 s |
| 33 | Deadeye (S) | ability | 600 s | next shot always hits for critical damage |
| 37 | Eagle's Call | ability | 300 s | see all enemies on the minimap, +eva, 60 s |
| 40 | Volley of Embers (S) | ability | 900 s | 10 arrows, ember damage, 15 s |
| 10/20/30/40 | Traits | passive | | Quiver (more arrows), Snapshot (faster draw), Recycle (save arrows), Keen Eye (+crit) |

WS: Piercing Shot 1 (frost) *existing*, Split Arrow 10 (stone), Rain of Embers 20 (ember), Gale Volley 30 (gale), Sunpiercer 38 (light, gale).

#### White Mage (WHM)

| Lv | Name | Kind | Cost | Effect |
|---|---|---|---|---|
| 1 | Cure | spell | 8 MP | heal *(existing)* |
| 3 | Protect | spell | 12 MP | party defense *(existing)* |
| 3 | Smite | spell | 6 MP | light nuke *(existing)* |
| 5 | Poisona | spell | 8 MP | cure poison |
| 7 | Cure II | spell | 18 MP | *(existing)* |
| 9 | Shell | spell | 12 MP | party magic defense |
| 11 | Blindna | spell | 8 MP | cure blind |
| 12 | Regen | spell | 15 MP | heal over time, 60 s |
| 14 | Cure III | spell | 36 MP | *(existing)* |
| 16 | Protect II | spell | 24 MP | stronger defense |
| 18 | Rekindle | spell | 40 MP, 600 s cd | revive a KO'd Trust |
| 20 | Cure IV | spell | 60 MP | large heal |
| 22 | Smite II | spell | 30 MP | stronger light nuke |
| 24 | Cleanse | spell | 20 MP | remove one debuff |
| 26 | Mending Circle | spell | 50 MP | heal the whole party |
| 28 | Shell II | spell | 28 MP | |
| 30 | Regen II | spell | 40 MP | |
| 32 | Protect III | spell | 48 MP | |
| 34 | Mending Circle II | spell | 80 MP | |
| 36 | Cure V | spell | 100 MP | |
| 38 | Sanctuary Ward | spell | 70 MP, 180 s | party cannot be hit by the next hit |
| 40 | Dawn's Embrace (S) | ability | 1,800 s | full HP and MP to the party |
| 10/20/30/40 | Traits | passive | | Resist Curse, Cure Potency +10%, Refresh (1 MP/tick out of combat), Healing Breath (+MP pool) |

WS: Staff Crack 1 (stone) *existing*, Light Rod 15 (light), Starfall Rod 30 (light, frost).

#### Black Mage (BLM)

| Lv | Name | Kind | Cost | Effect |
|---|---|---|---|---|
| 1 | Fire | spell | 8 MP | *(existing)* |
| 3 | Blizzard | spell | 6 MP | *(existing)* |
| 4 | Stone | spell | 7 MP | *(existing)* |
| 5 | Sleep | spell | 15 MP | *(existing)* |
| 6 | Gale | spell | 8 MP | *(existing)* |
| 8 | Thunder | spell | 10 MP | *(existing)* |
| 9 | Bind | spell | 12 MP | root the enemy 15 s |
| 12 | Fire II | spell | 20 MP | *(existing)* |
| 14 | Blizzard II | spell | 20 MP | |
| 15 | Siphon | spell | 16 MP | steal HP |
| 16 | Stone II | spell | 22 MP | |
| 18 | Gale II | spell | 22 MP | |
| 19 | Mana Siphon | spell | 0 MP | steal MP |
| 20 | Thunder II | spell | 24 MP | |
| 20 | Focus Mind | ability | 180 s | next nuke +50% |
| 22 | Fire III | spell | 45 MP | |
| 24 | Blizzard III | spell | 45 MP | |
| 24 | Sleep II | spell | 30 MP | area sleep |
| 26 | Stone III | spell | 48 MP | |
| 28 | Gale III | spell | 48 MP | |
| 30 | Thunder III | spell | 52 MP | |
| 32 | Ember Nova | spell | 80 MP | area fire nuke |
| 34 | Fire IV | spell | 90 MP | |
| 36 | Starfall | spell | 140 MP, 120 s | big area nuke (umbra) |
| 38 | Wellspring (S) | ability | 1,200 s | spells cost no MP for 30 s |
| 40 | Cataclysm (S) | spell | 200 MP, 180 s | biggest nuke |
| 10/20/30/40 | Traits | passive | | Clear Mind (+MP regen), Magic Attack +, Elemental Surge (+burst), Max MP + |

WS: Spark Rap 1 (ember) *existing*, Rod Lash 15 (frost), Arcane Break 30 (umbra).
Note: existing spells keep their levels. The new nuke tiers are spaced so that a tier 3 arrives roughly when zone monsters gain a second armor step (Lv 22+).

#### Brawler (BRL) (new)

Weapon: knuckles and claws in the Main slot. Light armor (leather and cloth). No spells. **Combo**: every successful melee hit gives one combo point (max 5, lost after 6 s without a hit). Finisher skills spend all points.

| Lv | Name | Kind | Cost / cd | Effect |
|---|---|---|---|---|
| 1 | Focus | ability | 45 s | +accuracy, 30 s |
| 1 | Rising Fist | finisher | spends combo | damage scales with points used |
| 3 | Dodge | ability | 60 s | +30 evasion, 30 s |
| 6 | Counter Stance | ability | 60 s | counters 50% of melee hits, -defense, 30 s |
| 9 | Inner Calm | ability | 120 s | heal self 20% HP, cure poison |
| 12 | Gather Fury | ability | 90 s | +attack, 30 s, stacks with combo |
| 15 | Palm Burst | ability | 20 MP-free / 30 s | ranged palm shot, small damage |
| 18 | Fleetstep | ability | 90 s | +20% move speed and attack speed, 30 s |
| 21 | Ironhide | ability | 120 s | +20% max HP, 40 s |
| 25 | Whirl Kick | finisher | | area damage, 2+ points |
| 30 | Fury of Embers (S) | ability | 600 s | attack speed +50%, 15 s |
| 34 | Mending Breath | ability | 300 s | heal 40% HP, remove one debuff |
| 38 | Undying Spirit (S) | ability | 900 s | survive one lethal hit with 1 HP |
| 10/20/30/40 | Traits | passive | | Martial Arts (+fist speed), Counter, Kick Attacks (extra hit), Second Strike |

WS (finishers use the same property system): Rising Fist 1 (stone), Whirl Kick 8 (gale), Palm of Ashes 16 (ember), Frost Palm 22 (frost), Tempest Fist 32 (gale, stone), Phoenix Rush 40 (ember, light).

#### Minstrel (MIN) (new)

Weapon: lute, horn or flute in the Ranged slot; dagger or light sword in Main. **Song slots**: 2 active songs at once (3 from Lv 25). A new song replaces the oldest. Songs last 90 s and need a 2.0 s cast. No song works on monsters unless marked.

| Lv | Name | Kind | Cost | Effect |
|---|---|---|---|---|
| 1 | Hearth Hymn | song | 10 MP | party HP regen, 2 per tick |
| 4 | Lullwater Ballad | song | 14 MP | party MP regen |
| 7 | Swift Reel | song | 16 MP | party +10% attack speed |
| 10 | Dirge of Dust | song | 16 MP | enemy attack -15% (debuff) |
| 13 | Lullaby | song | 24 MP | area sleep on enemies |
| 16 | Ironwall Anthem | song | 20 MP | party +defense |
| 19 | Hush Verse | song | 20 MP | party +magic defense, less spell interruption |
| 20 | Nightingale | ability | 180 s | song cast time halved, 30 s |
| 22 | Weeping Tune | song | 26 MP | damage over time on enemy |
| 25 | Crescendo | song | 30 MP | party haste 10% |
| 28 | Mending Melody | song | 28 MP | heal a small amount to the party each tick |
| 30 | Soothing Encore (S) | ability | 300 s | next song is cast twice, both slots |
| 31 | Battle Anthem | song | 34 MP | party +attack and +accuracy |
| 34 | Echo Chorus | ability | 240 s | songs last twice as long, 60 s |
| 37 | Final Refrain | song | 60 MP | large party heal and cure, once per fight |
| 40 | Grand Finale (S) | ability | 900 s | every active song at double strength for 20 s |
| 10/20/30/40 | Traits | passive | | Song Duration +, Cast Speed +, Third Slot, Perfect Pitch (songs cannot be resisted) |

WS: Reed Strike 1 (gale), Discordant Chord 15 (umbra), Stargazer Aria 30 (light).

### 8.5 Balance notes

- Every job gets a useful ability in its first 5 levels and a "new toy" every 2 to 4 levels.
- Support jobs (WHM, MIN) should also level fast enough in parties of Trusts. Trusts gain their job's abilities up to the player's level (sync), so the Trust roster needs a level-scaled ability table. Tuning work: see section 12.
- Spell and ability costs assume HP and MP growth continues linearly per level as in `ED.jobs` (`hp: [base, perLevel]`). Extend the growth to Lv 40.

---

## 9. XP curve and pacing

### 9.1 Formulas

| Item | Current | Proposed |
|---|---|---|
| Level cap | 20 | **40** |
| XP to next level | `round(30 * lv^1.55)` | `round(36 * lv^1.7)` |
| Kill XP at equal level | monster-specific `xp` field (14 at Lv 1) | `round(13 * monLv^0.85)`; NMs x3 (as now, `xpm: 3`) |
| Quest XP | per quest | set so quests give about 30% of total XP |

Kill XP modifier by difference (monster level minus player level): <= -8 gives 0, -7 to -5 gives 30-50%, -4 to -1 gives 60-90%, 0 gives 100%, +1 to +3 gives 120-150%, +4 or more gives 160% (capped; these monsters are dangerous).

The new curve gives (computed; equal-level kills, no bonuses):

| Player reaches | Total XP | Kills so far | Kills for this level |
|---|---|---|---|
| Lv 5 | 1,321 | 35 | 11 |
| Lv 10 | 7,609 | 116 | 20 |
| Lv 15 | 21,801 | 238 | 28 |
| Lv 20 | 46,395 | 400 | 35 |
| Lv 25 | 83,649 | 598 | 43 |
| Lv 30 | 135,661 | 834 | 50 |
| Lv 35 | 204,402 | 1,104 | 57 |
| Lv 40 (cap) | about 290,000 | about 1,350 | 62 |

The old curve would reach Lv 40 in about 700 kills, which is too fast for the target.

### 9.2 Time budget (estimate, not measured)

| Activity | Hours |
|---|---|
| Main story (A's chapters, cutscenes and dialog, walking to targets) | 6-8 |
| Side quests and Trust quests | 3-4 |
| Fighting for XP (about 950 kills at 40 s each, including rest and walk) | 8-10 |
| Dungeons (Stonehollow, Sunken Vaults, Spire) | 2-3 |
| Crafting and gathering | 1-2 |
| Shops, inventory, travel not counted above | 1-2 |
| **Total to first clear** | **about 20-25** |
| Post-game | open |

Fighting is fewer kills than hours because quests, dungeons and NMs also give XP. Tune after the first playtest; the proportions matter more than the totals.

### 9.3 Extras that smooth the curve

- **Rested bonus** (FFXIV idea): a night at an inn (or 5 minutes resting at a shrine) fills a rested pool of 30 kills worth of +50% XP. It is a reward for stopping, not a penalty.
- **Catch-up for extra jobs:** a job whose level is under 75% of your highest job earns +100% XP. This keeps eight jobs playable without eight separate 20-hour grinds.
- **Chain bonus (optional):** kills within 60 s of the last kill give +5% XP each, up to +30%. Skip if it feels grindy.
- **Zone-level fit:** each zone's band spans 5 to 7 levels, so one zone holds the player for about 1 to 2 hours. Bands overlap so nobody hits a wall.

---

## 10. Gear tiers

Six tiers tied to zones. Shops sell the tier of their region; higher tiers drop from NMs and crafting.

| Tier | Lv | Material look | Sold in | Notes |
|---|---|---|---|---|
| 1 | 1-9 | tin, hide, linen | Emberfall | starter set and shop basics |
| 2 | 10-19 | iron, boar hide, cotton | Emberfall, Gullhaven | today's Ironwarden, Sage's Mantle, Nightstalker, Windrunner sit here |
| 3 | 20-27 | bloomsteel, drake leather, silk | Harrow's Rest, Kilnreach | set bonuses at 2, 3, 5 pieces as today |
| 4 | 28-34 | frostsilver, rime fur, moon weave | Deepforge Karn, Vinetop | cold and heat resistance pieces |
| 5 | 35-39 | saltglass, skyroc feather, tidecloth | craft or drops only | best non-relic |
| 6 | 40 | emberheart, crown scale | Last Hearth, NMs, crafting | cap gear |

- Each tier has 2 to 3 sets per armor weight (plate, leather, robe) and about 6 weapons per job group.
- **Relic weapons:** one per job, three steps (Lv 20, 30, 40) with quests from A and crafting mats from NMs. They are the mid-game and late goal.
- **NM drops:** every NM drops 1 unique piece or crafting material; repeatable after respawn (10 to 20 minutes).
- Crafted gear is one notch above shop gear of the same tier ("Fine +1").
- No item durability (keeps the bag and Embers loop simple).
- Item level labels show tier in the tooltip so players see progress.

---

## 11. Crafting and gathering (light loop)

Kept small on purpose. No crafting XP, no mini-games for crafting.

**Gathering** (extends the existing glowing spots, key E):
- Herbs (green), ore glints (grey), fishing spots at docks (a short timing bar) in Gullhaven, Lanternrest and Deepforge Karn.
- Node respawn: 5 to 10 minutes. Some appear only at night or in given weather.
- Each zone has 1 to 3 node types and 1 rare node. Materials are the tier's material.

**Crafting** (at stations in towns):
- Smithing at forges (Emberfall, Harrow's Rest, Deepforge Karn, Last Hearth), Tailoring at the Harrow's Rest guild, Apothecary (potions, food) at Harrow's Rest and Vinetop.
- Recipe: 2 to 4 materials, one press, a 3 s progress bar, always succeeds.
- Recipes are learned from shop scrolls, quests and NM drops (not from leveling).
- Outputs: tier gear ("Fine +1"), potions, stews (30-minute buff: +attack, +MP regen, resist), and **Ember Shards** from NMs that add one small stat to any piece ("Tempering").

**Sinks and sources for Embers:** shop gear, scrolls, shrine warps, mount, ferry, caravan, crafting tool upgrades (better tools give rare nodes). Income: monsters, quests, selling materials. Aim: the player can warp often but not free of thought.

---

## 12. Post-game

After the last boss, at Lv 40:
1. **Ember Trials**: ten ranks of boss gauntlets (Trusts allowed) with rewards of tier-6 gear and cosmetics.
2. **NM hunts**: each zone's NM is repeatable; a "hunt board" in the guild lists them with rewards.
3. **Relic weapons** (step 3) and **Mastery stars** (section 8.3).
4. **Moonwell Hollow**: one Echo NM per job; hard.
5. **Hard mode** on a fresh game: monsters +5 levels; keeps jobs, gear and shrines.
Work for all of the above is optional. The base game ends with the Spire.

---

## 13. Alignment with researcher A (`research-story-quests.md`)

I could not message A (neither of us had `session_send`). I read A's section 3.1 and 2.4 and aligned to them here.

### 13.1 Where I agree and changed my map

| A's item | Decision |
|---|---|
| Zone names and hubs: Mirewatch Fen (Lanternrest), Saltglass Coast (Gullhaven), Hoarspire Peaks (Deepforge Karn), Hollow Approach (war camp), Citadel of Hush, Pass camp | Adopted. My Mirewater Fen, Saltglass Shore, Frostmere Highlands, Hollow Crown and Emberheart Spire are renamed to these. Hubs in 5.2. |
| Boss order: Thornjaw (opt.), Weaveclaw, Slagmaw, Cinderlord, Calder the Unbell, Yssa Saltbone, Harrow Rime, Vesper Nhal and the Hush | Kept as the main line. Bosses sit at the top of each zone's band. |
| Optional zone "Brindle Downs" (farmland) | Adopted, between ch. 4 and 5, Lv 14-19 (A wrote 18-24 for a cap of 50). Its town is Harrow's Rest (crafting, bank). |
| Trust levels and unlock towns | Adopted with rescaled levels (13.2). |
| Job unlock quests in 4 slots, each in its chapter's town | Adopted (13.3). |
| Shortcut and unlock rewards (roads, lantern posts, shrines, boats) | Used as the source of my waypoint unlocks: lantern posts are Ember Shrines; "Sh boat" at Saltglass is the ferry; "Sh road" is the caravan. |
| Side zones B places | Done: Stonehollow, Ashen Wastes, Duskroot, Sunken Vaults, Skyreach, Mirrorsalt, Drowned Reach, Moonwell. They are not on A's story path. A's optional dungeons and hunts can go in them. |
| Time of day quests (night market, dawn song) | Supported by the day clock in section 7. |

### 13.2 Where I disagree, and why

1. **Level cap 40, not 50.** A's story depends only on boss order and hub names (A's section 9), so the cap is a free choice. Cap 40 keeps eight jobs with about 16 abilities each (about 130 entries) within reach of writing and tuning. Cap 50 would add about 30 more. Rescale A's levels by 0.8:

| A's level | Mine |
|---|---|
| 1-6 (ch. 1) | 1-5 |
| 6-12 (ch. 2) | 5-10 |
| 12-22 (ch. 3-4) | 10-18 |
| 22-28 (ch. 5) | 18-22 |
| 28-34 (ch. 6) | 22-27 |
| 34-42 (ch. 7) | 27-34 |
| 42-50 (ch. 8) | 34-40 |
| Trust Wren 8 / Dessa 20 / Bram 30 / Ilsa 36 / Maren 50 | 6 / 16 / 24 / 29 / 40 |
| Job slots at 15 / 20 / 28 / 35 | 12 / 16 / 22 / 28 |

If the owner prefers 50, the same curve with 24 in place of 36 (`round(24 * lv^1.7)`) gives about 2,000 equal-level kills. Abilities for Lv 41-50 would then need to be written.

2. **Travel time.** A assumes 3 to 6 minutes one way from hub to the far end of a zone, and 10 to 15 minutes between hub towns. At 140 px/s, 3 to 6 minutes is 25,000 to 50,000 px (about 790 to 1,580 tiles), which is 5 to 15 times the width of my largest field. It would mean zones of 100 times today's area and no way to fill them. My proposal: crossing on foot is 40 to 70 s. Hub to far end with fights, gathering and a quest detour is realistically 1.5 to 3 minutes. Hub to hub on the main line is 2 to 4 minutes before shortcuts. If the owner wants longer, zone sizes can be scaled up by 1.5 (cross 60 to 105 s) with no other change; above that I would add content density first.
3. **Where the Dark Cave sits.** A puts ch. 3 and 4 (Lv 12-22) both in Scorched Pass. The existing boss is Lv 17 and Slagmaw is Lv 16. With the rescale that is Lv 10-18, which matches.
4. **Name clash fixed.** My jungle NM "Queen Vesperbloom" is renamed Queen Nightbloom, since A's villain is Vesper Nhal.

### 13.3 Job unlock quests, names and spells A asked for

A's four slots map to these jobs (job names are mine, A owns the quest text):

| Slot | Town | Unlock at (my scale) | Job | Guild master role |
|---|---|---|---|---|
| 1 | Emberfall Guild | main job Lv 12 | **Paladin** (already a Trust; move to playable) | a barracks captain |
| 2 | Lanternrest | Lv 16 | **Ranger** (already a Trust) | the Hunters' Lodge keeper's contact |
| 3 | Gullhaven | Lv 22 | **Brawler** (new) | a dock-fighting champion |
| 4 | Deepforge Karn | Lv 28 | **Minstrel** (new) | a forge-song leader |

The Sub-job quest (section 8.3) also happens at Lv 10 in the Emberfall Guild.

Spell and ability rewards for A's chapters 5 and 6 (with my levels): Mirewatch (18-22): White Mage Cure IV (20) and Rekindle (18); Black Mage Thunder II (20), Focus Mind (20); Warrior Retaliation (18); Paladin Hallow (20); Ranger Lure Arrow (21). Saltglass (22-27): Black Mage Fire III (22), Blizzard III (24), Sleep II (24); White Mage Mending Circle (26); Brawler unlock Lv 22; Minstrel songs Weeping Tune (22), Crescendo (25).

### 13.4 Still open

- A's 52 side quests name rewards (Sp, G). They need a pass against the spell table in 8.4 so no quest gives an ability the player already has.
- A's Maren (final Trust, "Ember-caller") would be a summoner-type Trust. I have no matching playable job; it stays Trust-only.
- A's postgame and NG+ match my section 12 (hard mode, hunts, trials). Merge the two lists when the owner approves.


---

## 14. Browser performance plan

Goal: 60 fps on a mid laptop, load in under 2 s per zone, no server, works from `file://`.

| Area | Plan |
|---|---|
| Zone data | One script file per zone (`zone-ashfield.js`, ...) that registers itself in `ED.zones`. Load it on demand by inserting a `<script>` tag when the player nears an exit or enters a zone (this works from `file://`; `fetch` of JSON does not). Unload the previous zone's big arrays after the fade. |
| Map art | Draw each zone as **chunks of 1024 x 1024 px** to off-screen canvases on first view. Keep at most 9 chunks alive (about 38 MB of pixels at 4 B/px), evict the farthest. Static tiles and roads draw once per chunk; only animated things (water, smoke, lamps) draw per frame. |
| Big maps | Largest zone is Mirrorsalt: 300 x 150 tiles = 9,600 x 4,800 px = about 10 x 5 chunks. Only 9 are in memory. |
| Entities | A spatial hash with 256 px cells. Simulate and draw only monsters inside 1.5 screens of the player. Far monsters sleep and keep their spawn position. |
| Collision | Solids go in the same hash grid, so checks are local, not the whole list. |
| Spawns | Spawn pools per zone with a cap of about 40 live monsters. Despawn at 2 screens and respawn on timer. |
| Minimap and world map | Pre-render one low-res image per zone (1 px = 16 px of world), saved at first visit. Fog mask is a small bit array. |
| Save | localStorage holds per-zone visited flags and shrine flags only: well under 100 KB. Bump the save key to v5 and add a migration (level cap and new jobs default to Lv 1). |
| Audio | Reuse the existing tracks per biome (`tracks.js`); add two or three new loops. Sounds are generated in code, so memory is small. |
| Dungeons | Floors are separate small zones, so the same loader serves them. |
| Testing | Add a perf check to `test.js`: walk a bot across the largest zone and measure frame time and peak memory. |

**shortcut:** zone art here is pre-drawn from the existing procedural code; an editor or tilemap import can wait until zone count or hand-made art demands it.

---

## 15. Suggested build order (for whoever implements it)

1. Lazy zone loader and chunked renderer; move the three current zones onto it and grow them (sections 5.2 and 14).
2. Raise the cap to 40 and switch the XP formula (section 9), with save migration.
3. Shrines, Hearth Recall, world map updates, stridebird (section 6).
4. PLD and RNG playable; then the missing WAR, WHM, BLM and THF rows up to Lv 20.
5. Zones 5 to 8 with towns, plus crafting and gathering (section 11).
6. Brawler and Minstrel; Lv 20 to 30 abilities; zones 9 to 12.
7. Lv 30 to 40 abilities; zones 13 to 17; gear tiers 4 to 6; relic quests.
8. Day, night and weather (can start as a tint plus night-only spawns any time after step 1).
9. Post-game (section 12).

---

## 16. Risks and unknowns

- I did not fetch WoW Classic, Skyrim or FFXIV zone-size numbers, so no number here depends on them (section 3.1).
- Ability numbers (damage, cost, recharge) are starting values; none have been play-tested.
- Hours in section 9.2 are estimates from kill counts and a guess of 40 s per kill.
- I did not measure the current renderer's memory. The chunk limit in section 14 is a budget, not a benchmark.
- The Trust ability sync (section 8.5) needs a closer look at `ED.trusts` before it is promised.
- Researcher A and I could not message each other. I read A's document and aligned in section 13; A has not seen the disagreements in 13.2 (cap 40 vs 50, travel time).
