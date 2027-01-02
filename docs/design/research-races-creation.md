# Emberfall Tales: races and character creation (designer D)

Design only. No code was changed. Date: 2027-01-02. Fits the New Game flow in `research-saves-start.md` (designer C, read on 2027-01-02).

## 0. Short answer

- 5 original races, one look-only **Build** and **Face** choice, skin, hair, eyes, start job. One screen, a live preview you can turn, a Random button. Every choice has a default, so Start is always one click.
- Race gives small stat leanings (net +2 for every race), one small trait, and a home town. It never locks a job.
- The game already draws a body, head, hair and eyes in layers. Today the files only offer: 2 bodies (male, female), 2 heads, 2 hair styles, brown eyes, one skin tone. Most of the variety has to come from **tinting in code** plus about 40 new layer files copied from the LPC generator (free, same licence).
- Two finds in the current art: the male body and head have **no `shoot` sheet** (Ranger bow), and plate armour, pants and shirt exist only as **male** files. Both need fixing before a female or mixed build can wear every job's gear.

## 1. Research

Read in full: UESP Skyrim races page; the LPC generator readme. The other pages below returned 403 or 404 to my fetch tool (FFXI Clopedia, Wowpedia, FFXIV Lodestone) or only a stub (GW2 wiki). For those, the notes come from my own memory of the games and are marked *(memory)*. Treat them as leads to check, not quotes.

### 1.1 What each game does

| Game | Race choice | What it changes | Lesson for us |
|---|---|---|---|
| FFXI [races](https://ffxiclopedia.fandom.com/wiki/Races) *(memory)* | 5 races, 2 sexes (Galka male only), 8 hair/face slots | Small stat lean per race (each has a strong and weak stat), a home nation at start, no racial skill. Job is free | Small leans plus a home town is the model the owner likes. Same job for every race stays playable |
| FFXIV [races](https://ffxiv.consolegameswiki.com/wiki/Races) *(memory)* | 8 races, each with 2 clans, both sexes | Tiny stat lean, a starting city picked by class (not race), no trait | Clans give 2 looks per race cheaply. A start city picked by job, not race, keeps choice simple |
| WoW [races](https://wowpedia.fandom.com/wiki/Race) *(memory)* | 13+ races plus Allied Races | Racial passives and actives, faction lock, start zone by race | Strong racials made "best race for X" guides and locked friends apart. Later patches softened both (check exact patches). Keep racials tiny |
| Elder Scrolls [Skyrim](https://en.uesp.net/wiki/Skyrim:Races) *(read)* | 10 races, 2 sexes | +10 to one skill, +5 to five more, one resist, one daily power. The page says race is the only creation choice that changes skills. Sex changes height and weight only. NPCs rarely react to race | Sex as look only is a proven pattern. Small skill bonuses never stop any build. Little NPC reaction is a missed chance; we add a few lines |
| Dragon Age: Origins [origins](https://dragonage.fandom.com/wiki/Origin) *(memory)* | Race and class pick an **origin** story | Each origin is a different opening chapter, with lines that come back later | Tie race to a short opening and later callbacks, not to stats |
| Guild Wars 2 [races](https://wiki.guildwars2.com/wiki/Playable_races) *(memory)* | 5 races, 2 sexes, a short personal-story quiz | Race sets a few racial skills and the story's first chapters. Any profession fits any race | Small scope, each race has real lore and its own start. Job-free |
| OSRS [character design](https://oldschool.runescape.wiki/w/Character_Design) *(memory)* | No races. Pick body, hair, beard, skin, colors once, on the first island | Look only. A [Make-over Mage](https://oldschool.runescape.wiki/w/Make-over_Mage) lets you change it later | Look choices are about identity, not power. Offer a later makeover |
| Pixel RPGs *(memory)* | Stardew Valley has a single farmer (skin, hair, eye color, shirt, pants, accessory); Dragon Quest IX has a small face and hair menu; Fantasy Life has a few styles | Look only. Gear often shows on the sprite | A handful of swatches is enough when gear also shows |

### 1.2 What players seem to enjoy, and what tires them

My summary from the games above and the design literature, not a measured result for our game:

- **Identity first.** People want "that is my character", a name and a face they chose. Long stat screens matter less.
- **Few choices with big visible change beat many small sliders.** A swatch of 8 skin tones and 10 hair styles feels rich. 20 face sliders feel like work, and the result looks worse in 32-pixel sprites anyway. The jam-choice study ([Iyengar and Lepper 2000](https://doi.org/10.1037/0022-3514.79.6.995)) found more options can mean fewer decisions made; a default plus Random avoids that.
- **Reversible and low stakes.** Ask players nothing they cannot undo. Look changes later (a makeover) are loved. Race and stat lean should not be a trap.
- **Lore makes race matter.** Each race needs a home, one line of history and one reason NPCs talk to it differently.
- **Rules that hurt:** a race that is the only good pick for a job; faction or job locks; a permanent stat penalty big enough to feel wrong; name rules that reject the name after all the work.

### 1.3 How races tie to stats without one winner

Rules for Emberfall:

1. Every race has the same net sum: **+2 at level 1** (for example +2, +1, -1). No race is better in total.
2. The lean is **level 1 only**. It is a flat add to the base stats. Growth per level is the same for all races, so at level 20 a +2 is small next to gear.
3. The racial trait is one small, situational thing (a few percent, or a comfort). No trait adds damage or healing to a job in a fight.
4. "Suits" lists are a hint badge. They change nothing in the rules. Main and sub job are always free.
5. Every race has a lean toward at least two different jobs, and every job is suited by at least two races.

## 2. The five races

World: Aurelen, seven Embers, the Hush (see `research-story-quests.md` 2.1). The Traveler is a **Kindling**, a spark sent out by the Ember. Twist 3 (ch. 7) says this. So **race is the shape the spark took at the first hearth that warmed it**. No NPC doubts it, and twist 3 is not spoiled: Maren only says, "You were warm when you came in. That is all I ask of anyone." Every race can be a Kindling.

Stats below are the six the game uses: STR, DEX, VIT, AGI, INT, MND. Towns and zones come from `research-world-systems.md` 5.2.

### 2.1 Hearthfolk (the common folk)

- **Look.** Medium height, rounded ears, the widest range of skin and hair. The base art is the LPC human, so this is the easiest race.
- **Lore.** They lit the first Ember and built Emberfall around it. Most of Aurelen's farms and roads are theirs. They are good at staying put and at being glad of company.
- **Home.** Emberfall. Other towns hold many Hearthfolk too.
- **Lean.** +1 VIT, +1 MND.
- **Trait: Warm Welcome.** 5% more Embers from monsters and quest rewards.
- **Suits.** Warrior, Paladin, White Mage.

### 2.2 Anvilborn (the mountain smiths)

- **Look.** Broad shoulders, thick braids and beards on both sexes, a heavy brow. Skin leans pale grey to ruddy brown. No height change (art limit, see section 5).
- **Lore.** Keepers of Deepforge Karn (chapter 7). They forged the Hearthwrights' Ember-cases. Ilsa Forgehand is Anvilborn. They do not trust anything that cannot be mended.
- **Home.** Deepforge Karn (Hoarspire Peaks). Many live in Stonehollow Mines and Kettle Camp.
- **Lean.** +2 VIT, +1 STR, -1 AGI.
- **Trait: Forge-hardened.** 5% less fire damage taken.
- **Suits.** Paladin, Brawler, Warrior.

### 2.3 Brackenfolk (the wood wardens)

- **Look.** Tall and lean, long pointed ears swept back, green-brown to pale birch skin, hair in greens, ambers and whites.
- **Lore.** They follow Wren and the Whisperwood. They say a wood "remembers"; when the Hush took part of it, they moved to the canopy of Vinetop and the Hunters' Lodge. They are quiet in speech, loud with songs at night.
- **Home.** Vinetop (Duskroot Jungle). The Hunters' Lodge is their outpost.
- **Lean.** +2 DEX, +1 AGI, -1 VIT.
- **Trait: Leaf-foot.** 8% faster walk in forest zones (Whisperwood, Duskroot, Brindle Downs).
- **Suits.** Ranger, Thief, White Mage.

### 2.4 Cindertails (the ash-road wanderers)

- **Look.** Fox-like tail and pointed fur-tipped ears, warm amber, rust, ash-grey and soot skin, bright eyes.
- **Lore.** Caravan folk of Ashfield Plains and Ashen Wastes. They carry coals from one campfire to the next so none is ever started cold. Dessa Quill is a Cindertail. They see Ember-light from further than others.
- **Home.** Kilnreach (Ashen Wastes oasis). Tobin's gate camp is their first stop.
- **Lean.** +2 INT, +1 AGI, -1 VIT.
- **Trait: Coal-sense.** Gather spots glow from 50% farther.
- **Suits.** Black Mage, Thief, Minstrel.

### 2.5 Gullen (the tide-singers)

- **Look.** Slim, with small fin-shaped ears, blue-grey, teal, sea-green or sand skin, silver and dark blue hair.
- **Lore.** Harbor and stilt-village people of Gullhaven and Lanternrest. They hum to keep their nerve. Bram Tidewhistle is Gullen. They were the first to see the Hush as a silence in the surf.
- **Home.** Gullhaven (Saltglass Coast). Lanternrest is their swamp cousin town.
- **Lean.** +2 MND, +1 AGI, -1 STR.
- **Trait: Tide-calm.** Regain 1 extra MP per rest tick while sitting or near water.
- **Suits.** White Mage, Minstrel, Ranger.

### 2.6 Balance check

| Race | STR | DEX | VIT | AGI | INT | MND | Net |
|---|---|---|---|---|---|---|---|
| Hearthfolk | | | +1 | | | +1 | +2 |
| Anvilborn | +1 | | +2 | -1 | | | +2 |
| Brackenfolk | | +2 | -1 | +1 | | | +2 |
| Cindertails | | | -1 | +1 | +2 | | +2 |
| Gullen | -1 | | | +1 | | +2 | +2 |

Job coverage (each job has two or more suiting races): Warrior (Hearthfolk, Anvilborn), Paladin (Hearthfolk, Anvilborn), Thief (Brackenfolk, Cindertails), Ranger (Brackenfolk, Gullen), White Mage (Hearthfolk, Brackenfolk, Gullen), Black Mage (Cindertails, Brackenfolk by AGI as a softer pick), Brawler (Anvilborn, Hearthfolk), Minstrel (Cindertails, Gullen). *Assumption:* Black Mage and Brawler get a second soft pick in the UI text; that can be tuned at build time.

Cap check for the implementer: after level 1 no race bonus grows. If playtest shows a "best" race, cut the lean to a single +1 first, before touching traits.

### 2.7 Homes and the start town

Only Emberfall is lit (`research-story-quests.md` 2.1), and the other towns open later. So **all new characters start in Emberfall**, whatever the race. The home town works as **Origin**:

- The creator shows the home on the race card and the world map marks it with the race icon.
- A two-line reaction from a few Emberfall NPCs (Maren, the innkeeper, a guard) that names the race, so the choice is noticed early.
- A short **Homecoming** quest when the player first reaches the home town (ch. 5 to 7, or the side zone): an elder of that race gives a small cosmetic reward (a hair style or scarf color from that culture) and one race-flavored story beat. The quest is there for every race and is not required.
- A later 5% discount at a home-town shop is optional and can be cut.

I recommend **no starting-town choice**. It would drop a player into a fallen or unlit town before the story allows, and that means writing 5 different openings. Tell the owner that this is a deliberate cut, and that it fits C's "home point" shrine (new characters start at the Emberfall shrine).

## 3. Sex and body

- The creator asks **Build** (Broad or Slim) and **Face** (Sharp or Soft) as separate rows, plus a **Pronouns** row (he, she, they) for quest text. That gives four body and face mixes from the two real bodies and two real heads, and no choice is called "sex".
- Build picks the body sheet (`male` or `female`), Face picks the head sheet, and Pronouns changes text only.
- None of these changes stats, jobs, damage, or what items can be worn. Gear must fit either build: see the art gap in section 5.
- C's mock card shows a `sex` field. Use `build` and `face` instead, and show `pron`. If C needs a one-letter badge, derive it from `pron`.

## 4. The creator screen

One screen, in the style C uses for Character select. Everything is pre-filled from a random legal pick, so Start always works.

```
+--------------------------------------------------------------------------------+
| NEW CHARACTER                                              [Random]  [Back]    |
|                                                                                |
|  Name  [ Mira__________ ]  (1-16 letters, spaces ok)                           |
|                                                                                |
|  RACE   [Hearth][Anvil][Bracken][Cinder][Gullen]       +------------------+   |
|  Build  < Broad >   Face  < Soft >   Pronouns < she >  |                  |   |
|  Skin   (o)(o)(o)(o)(o)(o)(o)(o)                       |   live preview   |   |
|  Hair   < style 3/10 >   color (o)(o)(o)(o)(o)(o)...    |   (sprite x3)    |   |
|  Eyes   (o)(o)(o)(o)(o)(o)(o)(o)                       |                  |   |
|  Job    [WAR][PLD][THF][RNG][WHM][BLM]                 +------------------+   |
|                                                         [<Turn] [Turn>] [Walk] |
|  Race card: lore (2 lines), stat leans, trait, home, "suits"    [Slash][Cast]  |
|                                                                                |
|                         [ Start the story ]                                    |
+--------------------------------------------------------------------------------+
```

**Rows and data**

| Row | Options | Notes |
|---|---|---|
| Name | 1 to 16 letters, digits, spaces, `-` `'`. Trim. Default from a name list for the race | No profanity filter: offline, single player. Two slots may share a name |
| Race | 5 cards with a small head icon | Changing race keeps your other picks, and moves skin and hair colour to the nearest legal swatch if the old one is not offered |
| Build | Broad, Slim | Body sheet |
| Face | Sharp, Soft | Head sheet. Race adds ears or tail on top |
| Pronouns | he, she, they | Text only |
| Skin | 8 swatches per race (section 5.3) | Multiply/colour tint on body and head, and on ears/tail |
| Hair style | 10 styles, plus bald | From the pool in section 5.2. Bald has no layer |
| Hair colour | 12 swatches | Tint |
| Eye colour | 8 swatches | Tint |
| Job | Starting main job: Warrior, Paladin, Thief, Ranger, White Mage, Black Mage | Preview shows that job's starter weapon and outfit via the existing `SP.look`. Brawler and Minstrel unlock by their guild quests (`research-world-systems.md` 8, `research-story-quests.md` 5.2) and are greyed with the reason |
| Starting town | none (see 2.7) | Shown as a fixed "Origin" line |

**Preview.** The sheets already hold four directions. Turn buttons step up, left, down, right (or drag, or A/D), and the preview also loops the existing walk, slash and spellcast rows. Compose only the visible animation while editing and the other three on Start, to keep the work small (the composer is `compose` in `sprites.js`). Preview at 3x with nearest-neighbour scaling.

**Random.** One button rolls every row in legal range, then shows a name from the race's list. A small lock icon per row keeps that row while the rest re-roll, so players can hold a hair style and reroll the colours.

**Choice count.** About 10 decisions, all visual, all with defaults. A player who only types a name and presses Start takes under 30 seconds. A tinkerer should need about 3 minutes.

**Later makeover.** A "Mirror" in the Emberfall inn (free, any time) lets the player redo hair, skin, eyes, Build and Face. Race and name stay fixed. It keeps the creator low-stakes.

### 4.1 Flow inside C's New Game

1. Title screen: New Game (or Character select: `+ New character` on an empty slot). C owns the slot choice and "replace a slot" confirm.
2. The creator above.
3. On **Start the story**: write the new slot with `meta` and `sv.ch`, give the job's starter gear (the game already does this), place the player at the Emberfall shrine, start chapter 1.
4. **Back** returns to C's title or slot screen with nothing saved. If the player started editing and presses Back, confirm "Discard this character?".
5. "Copy look from slot..." (optional): a small drop-down on the creator copies only the look fields of an existing character. This is the "save the character" answer for players who want the same hero again.

### 4.2 Saved data

C's slot payload has `meta` (shown on the card) and `sv` (the game). Store the look once, in `sv.ch`, and copy the few fields the card needs into `meta`.

```
sv.ch = {
  v: 1,
  name: "Mira",
  race: "hearth",            // hearth | anvil | bracken | cinder | gullen
  build: "slim",             // body sheet:  slim = female, broad = male
  face: "soft",              // head sheet
  pron: "she",               // he | she | they
  skin: 3,                   // swatch index within the race's list
  hair: { s: "braid", c: 5 },// style id, colour swatch
  eyes: 2                    // swatch index
}
meta (for the card): { name, race (display text), pron, look: sv.ch without v, main, sub, level, zone, chapter }
```

- Short string ids, not file paths, so art can change without breaking saves. Unknown ids fall back to a default (hearth, broad, plain hair).
- Under 200 bytes, so it is well below C's 300-byte note in its 2.9.
- **Old saves** (C's migration v6 to v7): default `ch` = `{ name:"You", race:"hearth", build:"broad", face:"sharp", pron:"they", skin:1, hair:{s:"plain",c:1}, eyes:1 }`, which is today's look, plus the inn Mirror to change it. Nobody's old character changes appearance by surprise.
- C's mock cards use the names "Fenfolk" and "Hearthkin". Replace them with the five above; the card shows `race` display text and `pron`.

### 4.3 Stats and traits in the game

- Bases: at character start and at job change, the game already runs `recalc`. Add the race lean to the level-1 base table once, and the trait as a tagged modifier so the equipment window and tooltips can list it ("Race: Anvilborn, Forge-hardened").
- Tests: `test.js` can cover that all five races have a net of +2, and that no race changes the job list.

## 5. What the art can draw (checked in `assets/lpc/` on 2027-01-02)

### 5.1 What we have

| Part | Files in the game now | Can draw |
|---|---|---|
| Body | `body/bodies/male` (walk, slash, spellcast, hurt), `female` (same + shoot) | 2 builds, **one skin tone**. Male has **no shoot** |
| Head | `head/heads/human/male` and `female`, same anims | 2 faces, human ears only |
| Hair | `hair/plain/adult` (5 anims), `hair/balding/adult` (walk only) | 1 real style and a walk-only bald cap |
| Eyes | `eyes/human/adult/default/<anim>/brown.png` | brown only |
| Torso | leather (male, female), plate (male only), longsleeve (male only), robe (female, colours) | Female cannot wear plate or the base shirt |
| Legs | plate (male), pants (male), pants/thin | `thin` fits female |
| Feet | boots/basic male and thin | `thin` fits female |
| Hats | hood, kettle, barbuta (male), wizard | Barbuta male only |
| Ears, tails, beards, wings | **none** | nothing |

Gear code (`sprites.js`, `PLAYER_BASE` and `SP.look`) builds the base from `body/bodies/male`, `head/heads/human/male`, `eyes/.../default`, and `hair/plain/adult`, then picks clothing by path prefix. The composer already supports a tint per layer (`l[2]`, a multiply fill clipped to the layer's own shape).

### 5.2 Gaps and how to fill them

All gap art comes from the [LPC generator](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) (CC-BY-SA 3.0 / GPL 3.0, same as today), so the licence in `CREDITS.md` stays the same. Each new file must be added to `assets/lpc/CREDITS-lpc.csv` and `tools/credits.js` run. The generator's list changes over time, so **open the generator and confirm each item exists before building**; I could not open it from here. The counts below are my estimate.

| Gap | Fix | Files (est.) | Needed for |
|---|---|---|---|
| Male `shoot` body and head | Copy from generator (`body/bodies/male/shoot`, head male shoot) | 2 | Ranger on a broad build. Today the male Ranger has no bow draw pose |
| Female plate torso and legs, female longsleeve shirt | Copy from generator (female versions of the same sets) | about 16 | Any job on a slim build. **Without these a female build cannot be a Warrior or Paladin** |
| Female barbuta helm | Copy (or use kettle `adult` for both) | 5 | Helmet parity |
| Hair styles | Pick 9 more from `hair/*/adult` (short, long, ponytail, braid, bun, spiky, bangs, curly, mohawk). Use only styles that have every anim | 9 styles x 5 anims = 45 | Hair row |
| Pointed ears | Generator `head/ears` (elven or similar) | 5 | Brackenfolk |
| Fin ears | Generator may lack one. Fallback: use the pointed ear, tinted teal, plus a small **new 4-pixel-wide fin sheet** drawn by hand on the same frame grid (walk, slash, spellcast, hurt, shoot) | 5 | Gullen |
| Fox ears and tail | Generator animal ears and tails (cat, wolf or fox). Tint to amber and rust | about 10 | Cindertails |
| Beard and braid | Generator `facial hair` or `beards` (2 styles) | 10 | Anvilborn (both sexes) |
| Skin tones, eye colours | Code (below), no new files | 0 | Skin, eyes |

About 100 small PNGs in total. That is a few hundred KB, and they are loaded only when the creator opens.

**Anvilborn height.** Don't scale the sprite; it blurs pixels and breaks gear alignment. Show a stocky build with the braid, beard and a darker, wider brow.

### 5.3 Tinting

- **Skin and hair.** Use the existing layer tint. A multiply tint only darkens. It works for mid and dark tones from the pale base and for dark hair. For light hair (white, blond) and for teal or green skin, use the canvas **`color` blend mode** (changes hue and saturation, keeps the shading) on the layer clipped to its own alpha, then a multiply for darkness. Both modes need no pixel reads, which matters because **`getImageData` fails on images loaded from `file://`** (the README says the game runs from `file://`). Test the look of each swatch on the real sheets in a browser before locking the lists.
- **Eyes.** Same blend, applied to the eyes layer only, so it stays a few pixels.
- **Swatch lists.** Skin: 8 per race, picked from its palette (Hearthfolk: pale to deep brown; Anvilborn: pale grey, ruddy, brown, slate; Brackenfolk: birch, olive, moss, brown; Cindertails: amber, rust, ash, soot, cream; Gullen: blue-grey, teal, sea-green, sand, pearl). Hair: 12 shared colours plus one natural-to-race colour per race. Eyes: 8 shared.
- **Cost.** One composed strip set per look, cached by the existing `SP.look` key (a JSON of the spec). Re-composing on every swatch click is a handful of canvas draws. Free the preview strips when the creator closes.
- **Fallback.** If a blend looks wrong for a tone, bake the recoloured PNG at build time in `tools/build-assets.js` (Node can read pixels) and ship it as a file.

### 5.4 Things the art does not cover

- Children or elders. Use hair colour (white) and hats for elders, as needed.
- More than 2 bodies. The generator has muscular, teen, child and pregnant bodies, but all gear would need matching files. Not worth it now.
- Hands, neck and ring gear still have no visible layer (README), so the creator does not depend on them.

## 6. NPCs and trusts from the same parts

The same record as `sv.ch` (without `name` and `pron`, plus a `seed`) draws any character, so every NPC and Trust reuses the parts and the tint code.

- **Town NPCs.** Each NPC keeps a fixed record in `data.js` (hand-picked for the named cast, random-seeded for the rest). Example: the 16 Emberfall NPCs are mostly Hearthfolk, with a few Anvilborn smiths and a Cindertail caravan hand. Other towns use their home race at about 60%, Hearthfolk 30%, others 10%. Use the NPC id as the seed so it never changes between visits.
- **Named cast (proposed).** Maren: Hearthfolk, white hair, slim. **Vesper Nhal: the same record as Maren with a different hair colour, a darker outfit and a different hair style**. They are twins, so the reveal in chapter 6 is visible in the sprites. Dessa Quill: Cindertails. Bram Tidewhistle: Gullen. Ilsa Forgehand: Anvilborn. Wren: Brackenfolk build with a leaf-green tint and a glow, because she is a spirit. The four starter Trusts (Orsa, Lissel, Corvin, Rook): keep their outfits and add race (Orsa Anvilborn, Lissel Gullen, Corvin Cindertails, Rook Brackenfolk) so the party looks mixed.
- **Enemies.** Bandits and cultists can use the same parts with grim hair and skin swatches. Humanoid monsters keep their own art.
- **Portraits.** C's cards need a head-and-shoulders crop. Use the `down` row, frame 0 of the walk strip, cropped to the top 28 px (measure once), at 2x. No new art.
- **Crowds.** Eight-plus unique NPCs in one town multiply composed sheets. Compose on first sight and keep at most about 24 in a cache.

## 7. Build order (for the implementer)

1. Gather art: the generator items in 5.2. Add credits. Confirm the fin ears question.
2. Look record (`sv.ch`), tint helper, and a composer path that reads it (hair, ears, tail, beard, skin, eyes). Make the current look a record so old saves do not change.
3. Race table in `data.js` (leans, traits, homes, names, swatches).
4. Creator screen with preview, Random, and locks, wired to C's New Game and slot meta.
5. Stat leans and traits in `recalc`. Tests: net +2 per race, no job locked.
6. NPC and Trust records, Maren and Vesper twin look.
7. Inn Mirror (makeover).
8. Homecoming quests and the two-line reactions (with designer A's story).

## 8. Open questions for the owner

1. Do you want Brawler and Minstrel to appear in the creator, greyed out until unlocked? (I assumed yes, greyed.)
2. Is it fine that everyone starts in Emberfall, with the home town as flavor and a later Homecoming quest? (I assumed yes.)
3. Five races, or should I add a sixth (for example a rare Hush-touched race unlocked after the ending)? I left it out to keep art cost low.
4. Do you want the inn Mirror free, or cost Embers?

## 9. Not checked

Live generator contents (ears, tails, fin and beard availability, female plate); whether the `color` blend gives good tones on the current hair and skin sheets; the exact race, stat and policy details of FFXI, FFXIV, WoW, Dragon Age, GW2, OSRS and the pixel RPGs (from memory, not fetched); the v5 code on branch `v5-expansion`; the current start-job rule in `core.js`.
