# Emberfall Tales: story and quest research and proposal

Author: researcher A (story and quests). Status: design only, no code changed. All names, plot and text below are original.
Scope note: researcher B covers world size, zones, travel, jobs, spells and the level curve. I could not reach B's session from my tools (no `session_send`), so the zone list and level bands in section 3 are MY proposal. Section 3.1 lists what B must confirm or change; the story only needs the zone order and the boss order to hold.

## 0. What the game has now

- 12 main quests (M1-M12) in 4 chapters: The Dimming Ember, The Silent Wood, Ash and Iron, The Cinderlord. Giver is mostly Elder Maren. Steps are kill, collect, deliver, talk, explore and use-item (`quests.js`).
- 4 Trust quests (Orsa, Lissel, Corvin, Rook) and 5 errands (S1-S5). All are fetch or kill.
- 3 outdoor zones, level cap 20, one boss (Cinderlord Orrath, Lv 17), 16 town NPCs, fixed quest kinds `Story`, `Trust`, `Errand`.
- Existing lore to keep: the Ember under Emberfall, dimming; wards on iron pins; the warden Slagmaw forged by Garrow's ancestor; the Ember "turned cruel" into Cinderlord Orrath; Maren, Brenn, Hale, Aldis, Pim, Kestrel, Garrow, Tobin, the innkeeper.
- Weak spots seen in the current arc: every main quest is "go, kill N or fetch N, come back to Maren". Maren gives 9 of 12. There is no mystery, no choice, no twist, no reason to visit places twice, and the last quest (stand by the fountain) is the only scene with a payoff for the town.

## 1. Research

Method: web search and reading, January 2027. Forum posts are opinions, not data; I use them to find patterns that repeat across many games. Where a point comes from my own knowledge of a game and I found no page to cite, it is marked (unsourced). Quotes are paraphrased.

### 1.1 What counts as a quest, and the known failure modes
- Wikipedia's overview lists the standard types: kill, delivery, gather, escort, and hybrids, plus chains that reveal one plotline in steps and "breadcrumb" openers that send you to a new area. It says questing exists to avoid pure grinding, and that escort quests are widely disliked because NPC AI misbehaves. [Quest (video games), Wikipedia](https://en.wikipedia.org/wiki/Quest_(video_games))
- Lesson: keep kill and gather as the base, but wrap each in a reason, a place and a person. Never write a bare escort. Our Trusts are the fix: they already fight beside you, so "travel with X" is safe.

### 1.2 FFXI (the model for this game's combat and feel)
- Players split into mission people and quest people. Some play for the rank missions and expansion stories and ask for more of them; others say the missions have filler and the story "has not gone anywhere". [SE forum: The Future of Missions](https://forum.square-enix.com/ffxi/archive/index.php/t-15318.html?s=88ce558a860290a63c3a511ad8ed858d), [SE forum: March 2021 Digest thread](https://forum.square-enix.com/ffxi/threads/57930-March-2021-FINAL-FANTASY-XI-Digest/page2)
- Players praise the many small stories inside optional quests, for example a Bastok quest chain that uncovers a hidden history of two peoples. [SE forum: what you like](https://forum.square-enix.com/ffxi/archive/index.php/t-60713.html?s=a9c2bcbcb06de7067af577dbe4a4b690), [FFXIAH thread](https://www.ffxiah.com/forum/topic/56338/new-character-development-system-master-level/6/)
- Players like quests as a break from grinding monsters. [SE forum: NEEDZ MOAR QUESTS](https://forum.square-enix.com/ffxi/archive/index.php/t-2748.html?s=30f132773059e702ea91763e74282b86)
- A complaint from a new player: a mission paid nothing while a quest gave a better sword. [SE forum: Complete Noob](https://forum.square-enix.com/ffxi/archive/index.php/t-35988.html?s=44f4313059f67e49c18ed99f9cc308c6). A mission that is "too short for a grand finale" also drew criticism. [SE forum: RoV missions](https://forum.square-enix.com/ffxi/archive/index.php/t-47086.html?s=4d9266b80adb77aac6166ef0a571d86d)
- Lessons: (1) main missions must pay as well as side quests; (2) a finale needs a long build; (3) put real stories in optional chains; (4) quests that unlock things (trusts, jobs, gear) are the FFXI signature and fit our Trust system.

### 1.3 FFXIV
- The A Realm Reborn story is called a slow burn with filler and many fetch quests. Players say they spend dozens of hours in exposition "with seemingly no point". Others say trash fights in story quests are boring, and that being over-levelled for story content helps. [GameFAQs ARR board](https://gamefaqs.gamespot.com/boards/678050-final-fantasy-xiv-online-a-realm-reborn/79044258?page=14), [Steam discussion](https://steamcommunity.com/app/39210/discussions/0/3195866557258158630/?ctp=2), [SE forum: ARR leveling](https://forum.square-enix.com/ffxiv/threads/472174-A-Realm-Reborn-Leveling-and-Endwalker-s-Stat-Squish/page2)
- Lessons: cap the talk between fights (at most 6-8 dialog lines in a row, then something to do); do not run the player through long "go talk to X, then Y, then Z" chains without a fight or choice; never make the player re-walk the same road for talk only.

### 1.4 World of Warcraft (Classic and modern)
- Classic-era questing is described as mostly "kill 10-30 of X or gather 10-30 of Y". Later revamps moved to on-rails hubs where players out-level a zone before finishing it; some players dislike the lost breadcrumb and travel feel, others love the quality of those quests. [Blizzard forum: Cataclysm discussion](https://us.forums.blizzard.com/en/wow/t/cataclysm-with-changes/1458713?page=3), [Blizzard forum: Classic questing](https://eu.forums.blizzard.com/en/wow/t/are-you-ready-for-cataclysm-classic/468723?page=15), [Blizzard forum: Cata quests](https://eu.forums.blizzard.com/en/wow/t/is-cataclysm-classic/510328?page=2)
- Lessons: a hub town per zone with 4-6 linked quests is good, but do not let the whole zone be finished before its boss level. Quests should overlap in space (one trip, several quests) so players feel efficient, not marched.

### 1.5 Old School RuneScape
- The wiki describes quests as groups of linked tasks with a story, from minutes to hours, with rewards that include XP, items, and access to new areas, minigames and miniquests. Miniquests have no map icon and no quest points. A community "optimal quest guide" exists because players plan quest order around skill needs, travel time and early useful unlocks. [OSRS Wiki: Quests](https://oldschool.runescape.wiki/w/Quests), [Miniquests](https://oldschool.runescape.wiki/w/Miniquest), [Optimal quest guide](https://oldschool.runescape.wiki/w/Quest_to_start)
- A designer essay on OSRS quests argues for weaving quests into the world like treasure hunts: hints, a reward, and freedom in how to finish. [Tales from the Lamp](https://talesfromthelamp.substack.com/p/theory-old-school-runescape-and-tabletop)
- Lessons: rewards that unlock shortcuts, areas and tools make quests feel worth doing; add miniquests with no marker, found by listening to NPCs; let a few quests have two valid solutions.

### 1.6 Zelda (BotW and the older games)
- Breath of the Wild shrines are short, self-contained challenges that split a big world into small sessions; each gives one orb toward health or stamina. Korok seeds (900) are a collection loop whose useful reward stops near 441 seeds, and the director's answer for the last ones is mostly a joke. [Now Loading: shrines](https://nowloading.co/zelda-breath-wild-shrines), [Zelda Cavern: Koroks](https://www.zeldacavern.net/breath-of-the-wild/koroks), [Giant Bomb essay on Korok seeds](https://www.giantbomb.com/profile/gamer_152/blog/korok-seeds-meaningful-play-in-the-legend-of-zelda/264957/)
- (unsourced) A Link to the Past: each dungeon gives one tool that changes how you see the overworld, and the overworld itself hides heart pieces that reward looking.
- Lessons: a small, repeatable "micro-challenge" with a steady reward (our Lost Sparks and Lantern Trials) keeps a player moving between story beats. Cap a collection's useful reward well below the total.

### 1.7 Dragon Quest
- The mini medal loop: a hidden collectible, a fixed collector in the first town, and prizes handed out at thresholds, with unclaimed prizes granted on the next visit. Players can return any time. [Mini medals, DQ Wiki](https://dragonquest.fandom.com/wiki/Mini_medal), [DQIII remake medal guide](https://nerdburglars.net/gameguides/dragon-quest-iii-hd-2d-remake-mini-medal-locations/)
- (unsourced) Dragon Quest towns each carry a small self-contained story (a cursed king, a missing bride) that the hero fixes before moving on. This is the best template for our zone arcs.
- Lessons: each zone gets a mini-story with a clear start and end; collect-and-return loops should pay at thresholds and keep unclaimed prizes.

### 1.8 Chrono Trigger and FF6
- Chrono Trigger: each era opens short, purposeful quests; a first run takes about 20-25 hours; optional personal quests for each party member unlock after a travel tool (the Epoch) arrives, which also fast-travels. [Chrono Trigger length and pacing](https://delayedrespawnse.com/games/chrono-trigger/), [Gamasutra design secrets (archive)](https://web.archive.org/web/20120629034715/http:/www.gamasutra.com/view/feature/172993/Chrono_Triggers_Design_Secrets.php), [GameFAQs: first run length](https://gamefaqs.gamespot.com/boards/563538-chrono-trigger/78894870?page=6)
- (unsourced) FF6: the world breaks in the middle, and the second half lets you gather the party in any order through a personal story each. Each character's story teaches a mechanic (their job) and gives a set piece.
- Lessons: our target of 15-25 hours matches Chrono Trigger. Put a "world breaks open" midpoint (the Orrath twist) and then a second half with a free hub plus one personal quest per Trust. Tie a travel unlock to that midpoint.

### 1.9 Skyrim
- Players say the Thieves Guild and Dark Brotherhood had good starts, then felt rushed, with no time between big events, and that endless radiant (procedurally repeated) quests wore them down. Players wanted longer chains, rank gating and more variety. [Nexus: Skyrim guild quests](https://forums.nexusmods.com/topic/529361-skyrim-guild-quests-are-dissapoint/page/2/), [Nexus: faction quests dull](https://forums.nexusmods.com/topic/570909-faction-quests-feel-quite-dull-dont-they/page/2/), [Quora: Thieves Guild](https://www.quora.com/What-about-the-thieves-guild-questline-in-Skyrim-was-so-disappointing)
- Lessons: repeatable bounties are fine as a side dish, never the main course; give a chain breathing room (a quiet quest between two big ones).

### 1.10 Stardew Valley
- Short loops (daily chores, foraging) give instant reward; long loops (rebuilding the Community Center, friendships) give purpose. The 30 bundles in 6 rooms each unlock a visible change: a bridge, greenhouse, minecart fast travel, desert access. The UI flags items you need for a bundle. [Quora: why addictive](https://www.quora.com/What-makes-Stardew-Valley-such-an-addictive-game), [Community Center guide](https://xgamingserver.com/blog/how-to-complete-every-community-center-bundle-in-stardew-valley/)
- Lessons: a visible town-rebuild meter is a strong hours-long goal. Emberfall should get better as you succeed (shops, lights, new NPCs). Mark quest items in the bag.

### 1.11 Recent RPGs (2025-2026)
- Clair Obscur: Expedition 33 runs about 30 hours of story with a comparable amount of optional content; its designers said optional content was far more popular than expected; its side quests tie into the main themes and have story consequences, and it works in short play sessions. [PCGamesN](https://www.pcgamesn.com/clair-obscur-expedition-33/narrative-rpgs), [GameSpot on optional content](https://www.gamespot.com/articles/this-part-of-clair-obscur-expedition-33-really-surprised-sandfall-interactive/1100-6537246/), [GamesRadar on short sessions](https://www.gamesradar.com/games/rpg/folks-clair-obscur-expedition-33-might-be-prestige-television-i-was-surprised-to-find-this-rpg-is-perfect-to-play-in-shorter-bursts/), [Medium essay](https://raymondsrants.medium.com/clair-obscur-to-undertale-why-difficulty-driven-rpgs-are-so-rewarding-b4d46bc18450)
- Lists of RPGs "where every quest matters" name Baldur's Gate 3 and The Witcher 3: chapters with big explorable regions, and side stories that matter. [Game Rant list](https://gamerant.com/role-playing-games-where-every-quest-is-meaningful/)
- Lessons: side quests should echo the main theme (fear, warmth, silence, memory). Every side quest needs one thing the player remembers: a person, a choice, a twist, or a view.

### 1.12 Summary of patterns (what to do and avoid)
| Pattern | Evidence | Rule for Emberfall |
|---|---|---|
| Fetch/kill "N of X" with no reason | WoW Classic, FFXIV ARR, Skyrim radiants | Allowed only as a step inside a story; at most 2 of 3 steps |
| Quests as break from grind | FFXI | Side quests pay XP and Embers on par with monster grinding |
| Main story pays less than side | FFXI noob thread | Main pays the best, always |
| Long exposition strings | FFXIV | Max 2 consecutive talk steps; every 2nd step must be action |
| Finale too short | FFXI RoV | Each act ends with a 3-quest build, a set piece and a 2-3 step wind-down |
| Rushed guild chain | Skyrim | A quiet "breather" quest between big beats |
| Unlocks (areas, shortcuts, trust, jobs) as rewards | FFXI, OSRS, Stardew | Main reward slot is an unlock more than a number |
| Mini-stories per town | DQ, FFXI | One 3-5 quest arc per zone |
| Collection with thresholds | DQ, Zelda, Stardew | Lost Sparks, Bestiary, Lantern Posts; useful reward caps early |
| Escort quests | Wikipedia | None. Use Trusts |
| World opens in the middle | Chrono Trigger, FF6 | Orrath twist at chapter 4, then hub |
| 15-25 hours | Chrono Trigger | See section 5 |

## 2. Story proposal

### 2.1 Premise
Aurelen is a small world of cold edges. Long ago the Hearthwrights kindled seven **Embers**, living fires set under seven towns, to hold back **the Hush**, a creeping silence that puts out fire, sound and memory. Six towns fell long ago. Only **Emberfall** is still lit, and its Ember is dimming. You are a traveler with no past, carrying a faint warmth that the town's Ember answers to. Elder Maren says you came by chance. You did not.

Tone: warm, a little lonely, wry. The enemy is not evil with a laugh; it is quiet. Fire means people gathering, so the theme is **warmth and what it costs to keep it**.

### 2.2 Cast
| Name | Role | Note |
|---|---|---|
| The Traveler (player) | Hero | A "Kindling": a spark the Ember cast out long ago to find the other Embers. Twist 3 |
| Elder Maren | Mentor | Last living Hearthwright. Hides that Vesper is her twin. Carries guilt |
| Vesper Nhal, the Quiet Regent | Main villain | Maren's twin. Lost a child to a winter fire-sickness and decided the Hush is mercy: no fire, no loss, no grief. Speaks softly, never shouts |
| Cinderlord Orrath | Act I boss | The Ember's own fear given a body by Vesper's whispers. Tragic. Twist 1 |
| Wren | Forest spirit girl, Trust | Whisperwood warden, plays tricks. Loses her wood when the Hush reaches it |
| Dessa Quill | Caravan master, Trust | Tough, funny, opens the trade road |
| Bram Tidewhistle | Harbor bard, Trust | Lies well; sings the player's deeds |
| Ilsa Forgehand | Mountain dwarf smith, Trust | Garrow's cousin; carries the next Ember's key |
| Hollow Choir | Vesper's three generals | Calder the Unbell, Yssa Saltbone, Harrow Rime |
| Brenn, Hale, Aldis, Pim, Kestrel, Garrow | Town cast | Each gets one personal arc (section 4) |

### 2.3 Story spine (three acts, 8 chapters, 38 main quests)
- **Act I: The Lit Town (chapters 1-4, about 6.5 h).** The Ember dims. You light the wards, clean the woods, break the warden, and kill Orrath. Emberfall blazes. Twist 1: Vesper's letter is found in Orrath's hall; it proves Orrath was a tool and the Hush is behind him.
- **Act II: The Road of Embers (chapters 5-7, about 6 h).** The trade road opens. Three fallen towns, three Embers to relight or find. Each chapter has a zone, a hub town, a boss and one Trust. Twist 2: Maren is Vesper's sister (ch. 6). Twist 3: you are a Kindling (ch. 7).
- **Act III: The Quiet Crown (chapter 8, about 2 h).** The Citadel of Hush. Vesper. The last choice: relight by sacrificing the Traveler's spark, or share the flame across all seven towns.

### 2.4 Chapter guide
Level bands are proposed for a cap of 50 and must match B's curve (section 3.1). Times are target first-play time for main quests only, with normal fighting between them.

| Ch | Title | Zones | Levels | Time | Boss | Beat |
|---|---|---|---|---|---|---|
| 1 | The Dimming Ember | Emberfall, Ashfield Plains | 1-6 | 1.0 h | Old Thornjaw (optional) | Call to action; wards; meet Maren's cellar |
| 2 | The Silent Wood | Whisperwood, Hunters' Lodge | 6-12 | 2.0 h | Grandmother Weaveclaw | Wren; first sign of Vesper's sigil |
| 3 | Ash and Iron | Scorched Pass, Dark Cave | 12-18 | 2.0 h | Old Slagmaw | The Ember's memory; Garrow's debt |
| 4 | The Cinderlord | Scorched Pass east, Emberfall | 18-22 | 1.5 h | Cinderlord Orrath | Four banners, Trust party, victory, Twist 1 |
| 5 | The Drowned Road | Mirewatch Fen, Lanternrest | 22-28 | 2.0 h | Calder the Unbell | Second Ember; Dessa; first Ember relit away from home |
| 6 | Saltglass Coast | Gullhaven, Saltglass Coast | 28-34 | 2.0 h | Yssa Saltbone | Bram; harbor heist; Twist 2 |
| 7 | The Frozen Forge | Hoarspire Peaks, Deepforge Karn | 34-42 | 2.0 h | Harrow Rime | Ilsa; Twist 3; the Kindling |
| 8 | The Quiet Crown | Hollow Approach, Citadel of Hush | 42-50 | 2.0 h | Vesper Nhal, then the Hush | Final choice |

### 2.5 Main quests (38)
Format: `#. Name (id) - giver - what happens - reward`. "Was M#" marks an existing quest that keeps its id and text, so saves stay valid. New quests take ids M13 and up. Boss quests give a unique unlock.

**Chapter 1: The Dimming Ember (4)**
1. A Spark in the Ashes (M1, existing) - Maren. Letter to Brenn, kill 4 jackals. Reward: manual.
2. Light the Ward (M2, existing) - Maren. Ward stone at the shrine.
3. Pins for the Ward (M3, existing) - Maren, Garrow.
4. **The Cellar Below (M13, new)** - Maren. Maren takes you to the Hearthstone cellar under the fountain. The Ember is a small flame in a bowl of stone. It flickers toward you. Maren hides her surprise. Gives the **Hearth-mark** (key item; unlocks the lantern post system, section 6.3). Opens the north gate.
   Sample scene:
   > **Maren:** Three hundred years, and it has never once leaned toward a stranger.
   > **Traveler:** Is that bad?
   > **Maren:** It is... unexpected. Sit. Let it look at you. (She turns away to hide her face.)

**Chapter 2: The Silent Wood (5)**
5. The Silent Wood (M4, existing) - Maren, Kestrel.
6. **The Dancing Lights (M14, new)** - Wren. Lights lead you off the trail to Wren, a forest spirit who teases you into a three-stop "follow the lights" walk (explore steps with a small fight each). She asks you to save her tree-sisters from the webs. Unlocks Wren Trust later.
7. Webs in the Whisperwood (M5, existing, moved here) - Maren. Kill webspinners and Weaveclaw.
8. Horns and Memory (M6, existing) - Aldis.
9. **The Mark in the Roots (M15, new)** - Aldis/Wren. After Weaveclaw, a root-cage holds a broken pin stamped with a sigil of a closed hand: Vesper's mark. Wren says "someone whispered to the wood before the webs came". Aldis recognizes the mark but will not say. Choice: tell Maren now, or keep it (affects one line in ch. 6, nothing else).

**Chapter 3: Ash and Iron (5)**
10. Ash on the Wind (M7, existing) - Hale.
11. The Lantern in the Dark (M8, existing) - Maren.
12. **Below the Cinder Vault (M16, new)** - Maren. A cave puzzle: light four braziers in order, using hints in the murals; fights in between. The vault shows the Hearthwrights' seven Embers on a map (this is the world map reveal). Maren dodges a question about her old order.
13. Old Slagmaw (M9, existing) - Garrow.
14. Four Banners (M10, existing) - Maren. Talk to Hale, Aldis, Pim, Kestrel. Add one action step per visit (Hale wants a patrol cleared; Pim needs a spell test; Kestrel asks for a sparring match).

**Chapter 4: The Cinderlord (4)**
15. The Cinderlord (M11, existing) - boss. A three-phase fight: (1) Orrath calls fire columns, (2) he summons ash wraiths, (3) he stops and speaks, then fights on.
    Sample scene:
    > **Orrath:** I was kindled to warm a town. Then I was told what the cold costs. I kept every fear for you.
    > **Traveler:** By whose word?
    > **Orrath:** ...A soft one. Quiet as snow.
16. Embers Rekindled (M12, existing) - festival. Add a town party with a mini-game (lantern float) and every Trust speaks one line.
17. **The Letter Not Sent (M17, new)** - innkeeper/Brenn. A wagon arrives at the inn with a sealed letter found in Orrath's hall. It is addressed to "My sister M." and signed with the closed-hand sigil. Maren reads it and leaves the room. Twist 1 (Vesper exists and knows Maren). Maren admits only "an old student". This lie is paid off in ch. 6.
18. **The Trade Road (M18, new)** - Dessa Quill arrives, asks you to clear a bandit camp that blocks her caravan. She opens the Caravan Road, the east exit to Mirewatch. Unlocks **Caravan travel** (section 6.3). End of Act I title card.

**Chapter 5: The Drowned Road (5)**
19. Mud and Mist (M19) - Dessa. Travel to Lanternrest, a stilt town in Mirewatch Fen. The mayor is a boy, age 14, because the adults are missing.
20. The Bell Under the Water (M20) - Lanternrest keeper, Mirewatch Fen. Hear a bell at night; every time it rings a villager walks into the fen. Find three bell-shard markers.
21. The Will-o-Wisp Bargain (M21) - a swamp merchant-ghost. Trade memories for guidance; a choice whether to give up a "memory" (a flavor item) for a shortcut.
22. The Second Ember (M22) - Lanternrest. The Ember here is buried under a drowned chapel. A dive-like path: fight through the flooded crypt by pushing floor plates (simple push-block puzzle).
23. Calder the Unbell (M23, boss) - Calder rings the Hush bell to pull people down. Fight: silence zones that disable spells. Reward: the Ember relit. **Rewards: a unique healer spell scroll and the Lanternrest lamp (light radius larger in dark zones).**
    Sample:
    > **Calder:** Shh. Do you hear it? No. That is the mercy.

**Chapter 6: Saltglass Coast (5)**
24. Gulls and Gales (M24) - Bram Tidewhistle. Gullhaven harbor. Bram promises a ship, but the harbor master is missing.
25. The Tide Ledger (M25) - stealth-lite: sneak into a warehouse, no kills allowed (you may fight if seen). Learn the harbor master is held on a wrecked ship.
26. The Hollow Ship (M26) - sea cave dungeon. Rescue the harbor master; fight skeleton deckhands. He hands over a sea-chart.
27. The Sister's Name (M27) - Maren arrives in person at Gullhaven (first time she leaves Emberfall). In a quiet scene she admits: Vesper is her twin. If you took the ch. 2 choice to hide the mark, she says so gently; if you told her, she thanks you. **Twist 2.**
    Sample:
    > **Maren:** She taught me to hold fire without burning. Then her daughter died in a fever winter, and she learned to hold it without feeling.
28. Yssa Saltbone (M28, boss) - Yssa was a pirate queen who took Vesper's whisper. Fight on the deck of a ship, with tide hazards. Reward: a ship-pass that lets you use the boat travel between two ports, and the third Ember's location.

**Chapter 7: The Frozen Forge (5)**
29. Up the Hoarspire (M29) - Ilsa Forgehand. A long snowy climb. Cold meter: stand by campfires to warm up (a light survival rule).
30. The Forge Remembers (M30) - Deepforge Karn. A dwarf hold whose forges went out. Light the three great forges in order (combat between). Good for a crafting unlock.
31. The Key That Was You (M31) - The Ember here rejects Ilsa's key and accepts the Traveler's hand. The Ember tells the truth: the Hearthwrights cast out sparks, not people, long ago, and one became you. **Twist 3.** The player can ask questions; each answer gives a different short line.
32. Harrow Rime (M32, boss) - Harrow, the ice-knight, Vesper's first student. A hard fight with an ice trap phase. Reward: **the Karn Key** and a unique weapon.
33. Three Embers Warm (M33) - return to Emberfall with all three relit Embers. A "home" scene: the fountain lights up, the shops get new stock, Hale's guards wear new armor. Breather quest. Unlocks the **Hearth Tree** (section 6.3).

**Chapter 8: The Quiet Crown (5)**
34. The Approach (M34) - Hale. A big convoy to the Hollow Approach. A mass battle sequence: hold three lanes for a timed wave each, with Trusts assigned as your lane holders. Reward: the citadel gate opens.
35. The Quiet Court (M35) - inside the Citadel of Hush, all sound fades, spells get silenced in turn. Three rooms, one for each fear: loss, fire, regret. Each room is a combat plus a choice.
36. Vesper Nhal (M36, boss) - phases: (1) she stands still and speaks; (2) the court shatters; (3) the Hush takes the room. She never attacks while you talk. Sample:
    > **Vesper:** Everyone who ever loved a fire has cried over the ash. I only made it stop.
    > **Maren:** You made it stop for everyone, Ves. Even the ones who wanted to cry.
37. The Last Ember (M37) - final choice. **Relight** (the Traveler gives the spark to Emberfall's Ember; the Traveler stays, warm and quiet; Maren and town remain safe) or **Share** (the spark splits into seven, the Traveler becomes mortal and leaves to walk to each fallen town; the Hush is contained, not ended). Both end the main story. Each gives a different epilogue card and title.
38. Embers Rekindled II: Home (M38) - epilogue. Every Trust, Brenn, Hale, Aldis, Pim, Kestrel, Garrow gets a line. Unlocks **New Game+** ("Hearth Tier") and the endgame hunts.

### 2.6 Villains and twists (short)
- **Vesper Nhal** wants to end pain by ending fire. She does not lie and never hurts the innocent. She is right about the cost of loss, wrong about the cure. Her arc is mirrored by Maren's.
- **Orrath** is pitiable. His dialog in the fight (phase 3) should make players hesitate.
- **Hollow Choir**: Calder (bell, silence), Yssa (sea, greed), Harrow (ice, pride). Each is a fallen student who took Vesper's whisper for a reason the zone shows.
- **Twist 1** (ch. 4): a letter shows Orrath was a puppet. **Twist 2** (ch. 6): Maren is Vesper's twin. **Twist 3** (ch. 7): the Traveler is a Kindling.

### 2.7 Ending
One main ending with two epilogue variants (Relight or Share). Cost to build: one flag, two end cards, two title rewards, one epilogue line per Trust. After the credits the game unlocks a postgame: the Hush Rifts (section 6.4).

## 3. World layout assumed by the story

### 3.1 Zone list and what B must confirm
| Zone | Story use | Assumed level | Hub |
|---|---|---|---|
| Emberfall | Home, festivals, Hearth Tree | safe | yes |
| Ashfield Plains | Ch. 1 | 1-6 | Tobin's gate camp |
| Whisperwood | Ch. 2 | 6-12 | Hunters' Lodge |
| Scorched Pass, Dark Cave | Ch. 3-4 | 12-22 | Pass camp (new, a camp with inn-lite) |
| Mirewatch Fen | Ch. 5 | 22-28 | Lanternrest |
| Saltglass Coast | Ch. 6 | 28-34 | Gullhaven |
| Hoarspire Peaks | Ch. 7 | 34-42 | Deepforge Karn |
| Hollow Approach, Citadel of Hush | Ch. 8 | 42-50 | War camp |
| Side zones (B to place) | Optional dungeons and hunts | any | - |
Need from B: (a) level cap and curve; (b) whether one more optional zone fits between ch. 4 and ch. 5 (I propose "Brindle Downs", a farmland zone at 18-24 for a relaxed side-quest region); (c) travel time per zone (story assumes 3-6 minutes one way from hub to far end of a zone, and 10-15 minutes between hub towns before shortcuts); (d) new job names for the unlock quests in section 5; (e) spell names for ch. 5 and ch. 6 rewards. If B moves a zone, keep the order of bosses.

## 4. Side quests (52)

Types: **M** = mystery, **H** = hunt, **C** = collection, **E** = errand with twist, **T** = Trust/job chain, **R** = relationship, **X** = exploration/secret, **B** = boss hunt.
Giver in parentheses. Rewards abbreviated: Em = Embers, XP scale with zone, G = gear, Sp = spell/ability, Ti = title, Tr = trust, Sh = shortcut/unlock.

### 4.1 Emberfall (9)
| # | Name | Type | Giver | Steps | Reward |
|---|---|---|---|---|---|
| S6 | The Cat on the Roof | E | Tobin | Find the cat, follow it to a hidden stash, return | Em, Ti "Cat Whisperer" |
| S7 | Forge Fire Lesson | R | Garrow | Hammer minigame-lite (time three presses), craft a plain blade | G blade, forging recipe |
| S8 | Pim's Homework | R | Pim | Three tiny tests: cast, fetch, read a rune | Sp scroll |
| S9 | The Innkeeper's Recipe | E | Innkeeper | Gather 3 herbs, cook stew (timed), hand out to 3 NPCs | Tonic recipe, Ti |
| S10 | Hale's Lost Patrol | M | Hale | Find three patrol tags across Ashfield | G helm |
| S11 | Aldis's Dawn Song | C | Aldis | Listen to four bird choirs at dawn (time of day) | Sp Cure buff |
| S12 | Brenn's Board | H | Brenn | Repeatable: guild hunt board, 3 rotating hunts | Em, Guild Rank |
| S13 | The Night Market | X | A masked stranger | Only at night: find the stall, buy rare item | Rare item |
| S14 | Lantern Festival | R | Mayor | After ch. 4: build lanterns from zone items | Ti, dye |

### 4.2 Ashfield Plains (6)
| S15 | Hare Thief | E | Farmer Pell | Catch a hare that steals crops; choose to kill or tame | Em, pet |
| S16 | The Stone Speaks | M | Standing Stone | Touch four runes in order; clue on Stone | Sp Stone, Ti |
| S17 | Jackal Den | H | Tobin | Clear a den; pups remain (mercy choice) | G boots |
| S18 | Old Road Toll | E | Ghost tax man | Pay 100 Em, or fight | Ti |
| S19 | Thornjaw the Elder | B | Kestrel | Optional boss; see Rook quest | G bow |
| S20 | Wind Chimes | C | Aldis | Hang 5 chimes at shrines (walking tour) | Sh lantern post |

### 4.3 Whisperwood (8)
| S21 | Wren's Hide and Seek | X | Wren | Find Wren 5 times in the forest | Tr Wren, Ti |
| S22 | The Lost Lodge Hound | E | Kestrel | Track a dog by footprints | pet |
| S23 | Mushroom Rings | C | Herbalist | Gather 5 ring types | Sp, G |
| S24 | The Weeping Tree | M | Tree | Three sad stories from animals | G charm |
| S25 | Poacher's Camp | H | Kestrel | Clear camp, free caged animals | Em, G |
| S26 | The Widow's Lantern | E | Old woman | Carry a lantern to a grave through spiders | G cloak |
| S27 | Moth Queen | B | Hidden | Light 3 lamps to wake her | Sp, Ti |
| S28 | Crooked Bridge | X | Carpenter | Repair bridge with 6 logs; opens a shortcut | Sh |

### 4.4 Scorched Pass and Dark Cave (7)
| S29 | Smith's Dozen | C | Garrow | Find 12 slag fragments in the pass | G sword |
| S30 | The Miner's Song | M | Ghost miner | Follow echoes to a buried crew | G pick, Ti |
| S31 | Wraith Lantern | H | Hale | Collect wraith lamps | Em |
| S32 | Ashen Chapel | X | Aldis | Light 3 candles; a hidden room | Sp |
| S33 | The Last Caravan | E | Dessa (early) | Rescue a lost driver | Sh road |
| S34 | Firefly Jars | C | Pim | Catch 10 fireflies in the cave | G staff |
| S35 | Slagmaw's Heart | R | Garrow | Quench the heart (after M9) | G hammer |

### 4.5 Mirewatch Fen (7)
| S36 | Frog Choir | E | Lanternrest child | Return 6 frogs to pond | Em, Ti |
| S37 | The Boy Mayor | R | Mayor Tilo | Three tasks to help a child mayor | G |
| S38 | Bog Bargains | M | Will-o-wisp | Solve three riddles | Sp |
| S39 | Lamp Lighters | C | Keeper | Relight 8 fen lamps | Sh lantern posts |
| S40 | The Drowned Bride | M | Ghost | Find a wedding ring | G ring |
| S41 | Leech Lord | B | Healer | Kill the giant leech | G |
| S42 | Rain Walkers | X | Dessa | Follow a hidden path | Sh |

### 4.6 Saltglass Coast (7)
| S43 | Bram's Ballad | T | Bram | Three true stories for a song | Tr Bram |
| S44 | Crab Trap Turf | H | Fisher | 6 crabs, 2 giant | Em |
| S45 | The Lighthouse Keeper | M | Keeper | Relight lighthouse, 3 steps | Sh boat |
| S46 | Captain's Lost Hat | E | Sea dog | Comic fetch chain | Ti |
| S47 | Saltglass Shards | C | Glassmaker | 10 glass shards | G |
| S48 | Tidewalker's Drum | X | Old drummer | Find four drums | Sp |
| S49 | Kraken Rumor | B | Tavern | Optional boss | G, Ti |

### 4.7 Hoarspire Peaks (6)
| S50 | Frostbite Rescue | E | Ilsa | Carry supplies through a blizzard | Em |
| S51 | The Silent Bell | M | Hermit | Hear lost song, find his name | G |
| S52 | Ice Wyrm Egg | B | Miner | Boss hunt, choose to smash egg or return | G |
| S53 | Forge Trials | T | Ilsa | Three smithing trials (time-press) | Tr Ilsa, recipe |
| S54 | Snowy Pilgrim | R | Pilgrim | Walk with her to shrine | Ti |
| S55 | The Last Hearth Hut | X | Map | Find hut for shortcut | Sh |

### 4.8 Endgame/Hollow Approach (2)
| S56 | Hush Rift (repeatable) | H | War camp | Timed rift with modifiers | Em, G |
| S57 | The Unsent Letters | C | Maren | Find 7 letters (one per Ember) | Ti "Letterkeeper" |

Total: 52. 

## 5. Trust and job unlock quests

### 5.1 Trusts (existing four plus five)
| Trust | Role | Unlock quest | Level | Where | Story tie |
|---|---|---|---|---|---|
| Orsa, Lissel, Corvin, Rook | Tank, healer, mage, ranger | existing tr_* | 1-5 | Ashfield | M10 banners |
| Wren | Support (debuffs, haste) | S21 | 8 | Whisperwood | ch. 2 |
| Dessa Quill | Thief/DPS | M18 + S33 | 20 | Emberfall road | ch. 4 |
| Bram Tidewhistle | Bard-type buffs | S43 | 30 | Gullhaven | ch. 6 |
| Ilsa Forgehand | Tank/DPS hybrid | S53 | 36 | Deepforge Karn | ch. 7 |
| Maren | Final trust: Ember-caller | M38 | 50 | Emberfall | Epilogue |

Rules: Trust quests are 2-3 steps, one fight, one story beat about the Trust. Each Trust gets one new line in ch. 8 and one in the epilogue. Each Trust unlock gives a short skill the player can also use (a scroll, a buff).

### 5.2 Job unlock quests (names left for B)
Template, 4 steps, 20-30 minutes, with a story mini-scene:
1. **Summon**: a guild master (new NPC in the matching town) sets a trial.
2. **Trial**: a fight and a skill test that shows the core job idea (for example, a dodge test for a light-armor job).
3. **Relic**: find a training item in an optional dungeon.
4. **Oath**: return, choose a "creed" (one line, flavor), get the job scroll, weapon skill and starter gear.

Suggested slots (the job names come from B): Job slot 1 at level 15 (Emberfall Guild), slot 2 at level 20 (Lanternrest), slot 3 at level 28 (Gullhaven), slot 4 at level 35 (Deepforge Karn). Each slot's town matches its chapter, so new jobs arrive with new zones.

## 6. Rules for quests in Emberfall

### 6.1 Use
1. Every quest has a reason ("because X is stuck"), a person, a place and a payoff you can see.
2. At most two of three steps are kill or collect; at least one step is a scene, a choice, a discovery or a puzzle.
3. Main story pays more than any side quest of the same level; side quests still beat grinding for XP per minute.
4. Every chapter has: a hub, 4-6 main quests, 8-10 side quests, a boss, a breather quest, a Trust beat.
5. Rewards rotate: gear, spell, trust, shortcut, title, recipe. No more than two numbers-only rewards in a row.
6. Gate with story, not with grind: the gate must say why ("the bridge is out") and the fix is a quest.
7. Every quest text shows where to go (the guide arrow already does).
8. Make a quiet quest after each boss (a home visit, a talk, a festival).
9. Add one hidden "miniquest" per zone (no `!`), hinted by NPC chatter.
10. Use the time of day for 4-5 quests (night market, dawn song).

### 6.2 Avoid
- Bare "kill 10 of X" with no person or reason, and any kill count above 8 in a story quest.
- Escort quests (use Trusts).
- More than 2 consecutive talk steps; long walks just to talk.
- Quests that punish the player for not reading (missable story items). Side quests may be missable but never locked for good if they give a Trust or a job.
- Radiant repeats as the main content.
- Fake urgency: no timers on side quests (night-only ones can simply wait).
- Choices with no consequence at all. Small consequences are fine (one line of dialog, a title).

### 6.3 Unlocks and shortcuts (travel rewards)
- **Hearth-mark (ch. 1):** lets you place a Lantern Post at certain spots, and return to Emberfall from any post for a small fee.
- **Lantern Posts:** 3-5 per zone, found or bought by quest. Step on one, and you can jump to any post you have lit. Fast travel is a reward, so it arrives after exploring on foot.
- **Caravan travel (M18):** hub-to-hub moves for Embers, one minute of screen fade.
- **Ship-pass (M28):** use a boat between two coastal ports.
- **Hearth Tree (M33):** a town upgrade board, 8 nodes (new shop stock, a second inn room, a repair stall, a cook, a trainer, a board of hunts, a lamp upgrade, a garden). Each node costs Embers and a quest item. This is the Stardew-style rebuild meter.

### 6.4 Repeatable content and postgame
- **Brenn's Board:** 3 rotating guild hunts per visit, with a ladder of ranks and a title each rank.
- **Bestiary:** kill counts per monster; thresholds give small rewards (Dragon Quest medal style, prizes kept if you miss them).
- **Lost Sparks:** 60 hidden sparks across zones (one per 2-3 minutes of exploration); turn in at Pim for a reward at 10, 20, 30, 40, 50, 60. Useful rewards stop at 40.
- **Hush Rifts:** timed fights with 1-2 modifiers after the credits (no story, good for gear).
- **New Game+ (Hearth Tier):** keeps gear and spells, raises monsters, changes some quest text, adds one new side quest per zone.

## 7. Pacing and play time

| Layer | Time |
|---|---|
| Main story, ch. 1-8 | 14.5 h |
| Extra leveling/walking between beats | 2-4 h |
| Side quests (all 52) | 6-8 h |
| Collections and Bestiary (partial) | 1-2 h |
| Total first playthrough, most content | 22-25 h |
| Main story only, brisk | 12-15 h |
| Postgame and NG+ | open |

Act timing: Act I ends at about 6.5 h, Act II at about 12.5 h, Act III at about 14.5 h.
Boss cadence: one boss per chapter, plus 1-2 optional bosses per zone. Boss fight target length 2-4 minutes.
Scene cadence: no more than 90 seconds of scene text without input; 8 lines of dialog max in a row.
First 30 minutes: a fight (1 min), a letter (2 min), a shop (3 min), a quest reward (10 min), the first level-up (15 min), the first surprise (25 min). The current first ten minutes already do this; M13 is the first surprise.
Side quest size: 5-15 minutes. Unlock quests: 15-30 minutes. Hub quest groups: 4-6 quests one trip.
The game must also save mid-chapter and resume: the quest log already handles this.

## 8. Build order (if the owner approves)
1. Add M13 and a reworded M12-M18 (Act I end). Small, ships the twist.
2. Lantern posts + Hearth-mark + Lost Sparks (works with the current zones).
3. Side quests S6-S35 for the three existing zones (about 30, all with existing monsters).
4. Each new zone from B, with its chapter, hub, boss and side quests.
5. Trust and job unlocks as B's jobs and spells land.

Cost note: most quests need only the existing step types (kill, collect, deliver, talk, explore, use). New types worth adding: `choice` (two options, sets a flag), `timed-press` (simple timing test), `hold` (survive a wave), `lightorder` (ordered braziers). All four are small.

## 9. Open questions
- Confirm B's level cap and zone list (section 3.1). The story only depends on boss order and the hub names.
- Confirm the final choice (Relight or Share), or pick one.
- Existing quest ids M10-M12 move from chapter 4's current text; their text does not change.
- Research gaps: the forum quotes are small samples, and FF6 and ALttP are unsourced.

