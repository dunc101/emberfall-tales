# Start screen, characters and saves: research and spec (designer C)

Status: design only, no code changed. Source links were **not fetched this session** (low memory). Facts about other games are background knowledge; open the link to confirm before quoting. Every name below is original.

Today: one save in `localStorage` key `emberfall_save_v4` (payload field `sv.v = 6`), written by `G.persist`, read by `Game.load`, which also reads old keys `emberfall_save_v3`, `_v2`, `_v1`. The inn saves. "New game" erases the only save. The game opens straight into the world.

## 1. Research

| Game | How it saves | Players like | Players dislike | Link |
|---|---|---|---|---|
| FFXI | Autosave to server. Home Point crystal: touch to attune, sets where you wake after a KO, paid jumps between points. | Warp network turns walking into a choice. | Death costs XP, and walking back is slow. Fee grows with distance. | [Home Point](https://www.bg-wiki.com/ffxi/Homepoint) |
| FFXIV | Aetheryte: attune to add a destination. Free Return to one home, paid Teleport. | Free Return plus paid Teleport. | Teleport fees add up early. | [Aetheryte](https://ffxiv.consolegameswiki.com/wiki/Aetheryte) |
| Dark Souls | Bonfire: rest to heal, refill flasks, save, but enemies respawn. Death drops your souls at the death spot. | Every rest point is a small win. Risk and reward are clear. | Losing souls on a second death. Far bonfires. One save slot only. | [Bonfire](https://darksouls.fandom.com/wiki/Bonfires) |
| Zelda (classic) | Save on quit or at a fairy spot. 3 file slots on the title screen, copy and erase menu. | 3 slots with a hero name on each card. Copy and erase are easy to find. | Old games: quit to save, lose progress on a crash. | [Zelda saves](https://zelda.fandom.com/wiki/Save) |
| Zelda (BotW) | Autosave plus manual save. Shrines and towers warp. | Autosave never loses much. Warp points feel earned. | Autosave overwrote old files for some players. | [BotW](https://en.wikipedia.org/wiki/The_Legend_of_Zelda:_Breath_of_the_Wild) |
| Dragon Quest | Save at a church (priest). Death: half gold lost, wake at last church. | Mild death cost. Church also revives and cures. | Gold loss hurts when you carry a lot. | [Dragon Quest](https://en.wikipedia.org/wiki/Dragon_Quest) |
| FF6 / Chrono Trigger | Glowing save point (FF6 also saves on the world map). Chrono has many save points. | Save points also mark "a boss is near". | Long gaps between points. Death sends you to the last save: lost hours. | [Save point](https://en.wikipedia.org/wiki/Save_point) |
| Hollow Knight | Bench: sit to save and heal. Death drops your currency as a shade at the death spot. | Bench is a landmark and a rest. Shade gives one more chance. | Long runs back to the shade. | [Benches](https://hollowknight.fandom.com/wiki/Benches) |
| Stardew Valley | Save only by sleeping. Up to many farm slots on the load screen. Passing out costs some gold. | Each farm is its own slot with name, farm and playtime. | Losing a day of play on a crash. | [Saving](https://stardewvalleywiki.com/Saving) |
| Browser games | localStorage autosave. Some offer a text or file export. | Continue works at once. Export protects against cleared data. | Clearing the browser loses all. No warning. One slot. | [Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) |

### What to take
1. **Autosave plus save points.** Autosave cheaply often. Save points are rest stops, not the only save. This avoids "lost hours" (FF6, Chrono) and "overwritten" complaints (BotW).
2. **Mild death penalty.** Lose a little (DQ, FFXI). Never lose items or levels. Wake at the home point.
3. **Slots with cards.** Name, look, job, level, zone, play time on each card (Zelda, Stardew).
4. **Backup file.** Browser data can vanish. Export and import as a file.
5. **Waypoints and save points are one object.** One crystal-like shrine does save, heal, home point and warp (FFXI, FFXIV, Hollow Knight).
6. **Never trap the player.** Writes are safe. One bad write must not destroy the last good save.

## 2. Spec

### 2.1 Title screen

```
+--------------------------------------------------+
|                                                  |
|        (pixel art: ember sparks over the town)   |
|                                                  |
|              E M B E R F A L L                   |
|                   T A L E S                      |
|                                                  |
|                 > New Game                       |
|                   Continue                       |
|                   Options                        |
|                   Credits                        |
|                                                  |
|  v5.0                  (c) Emberfall Tales       |
+--------------------------------------------------+
```
- Shown on load. Music: a new quiet title theme (fits `tracks.js`), starts on the first key or click (browsers block sound before input).
- Keys: Up/Down or W/S, Enter or click, Esc goes back. Mouse hover moves the cursor.
- **Continue** is greyed when no character exists. If a save exists, the cursor starts on Continue.
- **New Game** opens character creation (designer D). If all slots are full it opens the slot list with "Choose a slot to replace".
- **Options:** music volume, effects volume, mute, UI scale, "autosave notice" on or off. Reuses `emberfall_audio` and `emberfall_ui`.
- **Credits:** reads `CREDITS.md` text (CC-BY-SA LPC art must stay listed).
- Footer shows game version and a small "Export all saves" link.

### 2.2 Character select (Continue)

6 slots, 3 per row, in a 3 x 2 grid. Empty slots show "New character" and open creation.

```
+------------------------------------------------------------------+
|  CHOOSE YOUR CHARACTER                                  [Back]   |
|                                                                  |
| +---------------+  +---------------+  +---------------+          |
| | [portrait]    |  | [portrait]    |  | [portrait]    |          |
| | Mira          |  | Tobb          |  |   + New       |          |
| | Fenfolk  F    |  | Hearthkin  M  |  |   character   |          |
| | WAR/WHM  L14  |  | BLM/THF  L9   |  |               |          |
| | Whisperwood   |  | Emberfall     |  |               |          |
| | 6h 12m        |  | 1h 40m        |  |               |          |
| | Saved 2 min   |  | Saved 3 days  |  |               |          |
| +---------------+  +---------------+  +---------------+          |
| +---------------+  +---------------+  +---------------+          |
| |     empty     |  |     empty     |  |     empty     |          |
| +---------------+  +---------------+  +---------------+          |
|                                                                  |
|  Selected: Mira   [Play]  [Copy]  [Export]  [Delete]  [Import]   |
+------------------------------------------------------------------+
```
Card fields (each is read from the slot's `meta`, so the screen never parses the whole save):
`name`, `race`, `sex`, `look` (for the portrait), `main`/`sub` job, `level`, `zone` (display name), `playSec`, `savedAt`, `chapter`.

- **Portrait:** the existing sprite renderer draws the character's layered look (skin, hair, gear) from `meta.look` to a 64 x 64 canvas. Head-and-shoulders crop.
- **Play:** loads the slot and enters the world at the last save point or zone entry (see 2.6).
- **Delete:** confirm window: "Delete Mira? This cannot be undone." The player must type the character name, or hold Enter for 2 seconds. Undo line: export first; the window offers [Export first].
- **Copy:** duplicates a slot into an empty slot with name "Mira (copy)". Good for trying a risky build.
- **Export:** downloads `emberfall-<name>-<date>.json` (one character). "Export all" downloads every slot in one file.
- **Import:** file picker. Checks: valid JSON, known `fmt`, size under 1 MB, a checksum (see 2.5), then puts it in the first empty slot or asks which to replace. Never overwrites without a confirm.
- Slot order is the order created. Drag to reorder is not needed.

### 2.3 Save points: Ember Shrines

One object type, **Ember Shrine**: a stone pedestal with a floating ember flame (two-frame glow, same palette as the logo). Small and cheap to draw.

Touch (E or click within 48 px):
1. Heals HP and MP, removes bad effects.
2. **Saves** the game (manual save, writes the slot now).
3. **Attunes** the shrine the first time: "Shrine attuned: Kettle Camp". It joins the waypoint list from the world design.
4. Menu: **Rest** (save and heal) / **Set Home Point** / **Travel** (list of attuned shrines, Ember fee) / Leave.

Rules:
- Resting respawns normal monsters in the near zone (Dark Souls rule). Bosses stay down. This stops shrine-farming for free.
- Shrines sit in safe spots: zone hubs, camps, dungeon doors, about one per 10 to 15 seconds of walking at most in the big zones.
- Only one **home point** at a time. Setting it is free.

Which points are also waypoints (from the world design in `research-world-systems.md`): every hub shrine is both. Those are Emberfall town (home shrine in the plaza), Tobin's gate camp, Hunters' Lodge, Kettle Camp, Lanternrest, Deepforge Karn, Last Hearth, and the door shrine at the Citadel of Hush. Smaller **Wayside Shrines** (half-size, save and heal and set home only, no travel) sit in the open fields and inside dungeons so a long route is never far from a save. Hidden areas such as Moonwell get a waypoint shrine that appears once found.

| Type | Save | Heal | Home | Travel | Where |
|---|---|---|---|---|---|
| Hub Shrine (waypoint) | yes | yes | yes | yes | Towns, camps, dungeon doors |
| Wayside Shrine | yes | yes | yes | no | Field midpoints, dungeon halls |
| Inn bed | yes | yes | no | no | Inns (existing) |

The existing inn save keeps working.

### 2.4 Death and home point

1. HP 0: screen greys, "You fall..." for 1.5 s.
2. Wake at the **home point** (at the shrine, full HP, no MP). Quest progress stays.
3. **Penalty (mild):** lose 10% of carried Embers (cap 200), and gain "Weakened" for 60 s (-10% damage). No item loss, no XP loss, no level loss.
4. A relief: if the player carried under 20 Embers, no loss. No penalty in Emberfall town, so new players never feel it.
5. Boss fights: if you die, you wake at the home point and the boss resets.
6. Free **Return**: from the menu, once per 10 minutes, jump to the home point while not in combat. (This matches the world design.)

Why this size: DQ takes half the gold and players accept it. FFXI takes XP, and players hate it. Hollow Knight gives the loss back if you return. Ten percent with a cap is a mild reminder.

### 2.5 Autosave and safe exit

- **Autosave triggers:** zone change (after the fade ends), level up, quest accept and complete, shop close, shrine or inn use, job change, every 60 seconds of play while out of combat.
- **Never autosave:** during combat, while dead, or in a cutscene. The autosave waits until 5 seconds after combat ends.
- **Two-file write** per slot (`current` and `prev`): write the new data to `prev` key, verify by reading it back and comparing the checksum, then swap. If a write fails, keep the old one. Guards against a crash or a full quota in the middle of a write.
- **Safe exit:** "Save and Quit to Title" in the Menu. Closing the tab is also safe because `visibilitychange` (hidden) and `pagehide` trigger a quick save if not in combat. In combat the last autosave stands, and the exit costs at most 60 seconds of progress. Show a small "Saved" icon (ember flicker, 1 s) in the corner on every write, so the player can see it.
- **Load position:** a slot stores the last zone entry point and the last shrine. `Play` puts the player at the **last zone entry or shrine touched, whichever came later**, not in the middle of a monster pack. That means a crash never drops the player into a fight.

### 2.6 Data format

localStorage keys (all prefixed, none shared with audio or UI keys):

| Key | Content | Size |
|---|---|---|
| `emberfall_slots_v1` | index: `{ fmt:1, order:["a1","b2"], last:"a1", meta:{ a1:{...card fields} } }` | under 3 KB |
| `emberfall_slot_<id>` | full save for one character (see below) | about 20 to 60 KB |
| `emberfall_slot_<id>_prev` | the previous good copy | same |
| `emberfall_save_v4` | old single save, **kept**, see migration | as before |
| `emberfall_audio`, `emberfall_ui` | unchanged | small |

`<id>` is 6 random base-36 characters made at creation, so imports never collide.

Slot payload:
```
{
  fmt: 1,                   // slot envelope version
  v: 7,                     // game data version (existing sv.v was 6)
  id, createdAt, savedAt, playSec,
  meta: { name, race, sex, look:{skin,hair,hairColor,face,...}, main, sub, level, zone, chapter },
  home: { zone, shrine },   // home point
  shrines: ["emberfall", "tobin", ...],   // attuned ids
  sv: { ...existing save object... },
  sum: "<checksum of the JSON text of sv>"
}
```
- `meta` is duplicated into the index so the card list reads one small key.
- `sum`: a simple 32-bit hash (FNV-1a) of the `sv` text. It detects a half-written or edited file. It is not security; a player can edit their own offline game.
- **Size:** browsers allow about 5 MB per origin (shared by all keys). 6 slots x 60 KB x 2 copies = about 720 KB, well under. The big v5 world adds fog-of-war and quest flags: keep fog as a bit array in a base64 string (about 1 to 2 KB per zone, 18 zones is under 40 KB). Before each write, check `navigator.storage.estimate()` when it exists; if free space is under 1 MB, show "Storage almost full, export your saves".
- **Version rule:** `fmt` changes only when the envelope changes; `v` changes when `sv` changes. Migrations are one function per step (`v6 -> v7` ...), run in order on load, never on save. Unknown higher `v`: refuse to load and show "Saved by a newer version". Never write back an older `v`.
- `file://` note: some browsers give each local file its own storage or clear it. That is why Export is in the design, and why the title screen shows a reminder after the first 30 minutes of play: "Back up your characters (Export)". Once only.

### 2.7 Migrating the current save

On first run of the new build (index key missing):
1. Read `emberfall_save_v4`, else `_v3`, `_v2`, `_v1` (same order as today's `Game.load`).
2. Run existing migrations to the newest `sv`. If it fails validation (`jobs`, `main`, `sub`), skip it and leave the old key alone.
3. Build slot **1** (`id` new): `meta.name = "Adventurer"` if no name, `race = "Human-like default"` chosen by designer D's list (a neutral default), `sex` neutral/default look, `home = emberfall`, `shrines = ["emberfall"]`.
4. Write the slot, write the index, and **keep the old key** for one version as a backup. A later release may remove it. Never delete it in the same run.
5. Show a one-line notice on the title screen: "Your old character is in slot 1."
The old `resetbtn` ("Erase your save") becomes "Delete character", per slot, with the confirm in 2.2.

### 2.8 Edge cases

| Case | Behaviour |
|---|---|
| `localStorage` blocked (private mode) | Warn on title: "Saving is off". Game still runs, Export works. |
| Quota exceeded on write | Keep old copy, show "Could not save", offer Export. |
| Two tabs open | Each write stamps `savedAt`. On focus, if the stored copy is newer than memory, show "Another tab saved this character. Load it or keep this one?". |
| Corrupt slot | Try `_prev`. If that fails, card shows "Damaged" with [Export raw] and [Delete]. |
| Import of a newer `v` | Refuse with the message above. |
| 6 slots full | New Game asks which slot to replace, with the delete confirm. |

### 2.9 How the card shows designer D's data

`research-races-creation.md` did not exist when this was written (checked 2027-01-02), so the field names here are proposals. The card and the slot `meta` need these from D, exactly: `name`, `race` (display name), `sex`, `look` (every value the sprite renderer needs to draw the portrait), `main`/`sub` job, plus from the game: `level`, `zone`, `playSec`. If D's look data is larger than about 300 bytes, store it only in `sv` and build `meta.look` from it at save time. If D changes a field name, only the `meta` builder function changes.

## 3. Build order (for the later implementer)
1. Slot storage layer: index, read/write with checksum, prev copy, migration from `emberfall_save_v4`. Test with old-save fixtures (`tools/dom-test.js` already seeds old saves).
2. Title screen and slot grid, with Export, Import, Copy, Delete.
3. Ember Shrine object, home point, Return, death penalty.
4. Autosave triggers and the exit hooks.
5. Shrine placement per zone, after the v5 zone files land.

Not checked: live page text of the linked sources, and the v5 code on branch `v5-expansion`.
