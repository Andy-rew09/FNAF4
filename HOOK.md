# FNAF 4 radar hook — findings from FiveNights4-90.mfa

Source: Ralph's NebulaFD decompile, `FiveNights4-90.mfa`, 522 MB (546,476,544 bytes).
Inspected 2026-11-29 ~02:15 EST by plain-text string extraction only
(`inspect_mfa.py` in this repo). Nothing was run or executed.

## Night-frame object inventory (added 2026-11-29 ~02:20 EST)

The night frame's objects sit as one contiguous run of
`name` + `Movement #0` pairs at offsets 546,145,080–546,170,635
(full list in `mfa-inspection/object-name-movement-pairs.txt`, 418 pairs
across all frames). Every object in the frame has a movement named
`Movement #0`, so each pair is one object. The night frame contains:

**AI controllers** — `Freddy AI`, `Bonnie AI`, `Chica AI`, `Foxy AI`,
`Fredbear AI` (offsets 546,157,120–546,158,318).

**Animatronic objects** — `foxy`, `Bonnie`, `Chica`, `Fredbear`
(offsets 546,156,246–546,156,897). Freddy has NO sprite object on the
night frame: `Nightmare Freddy` occurs exactly once in the whole .mfa,
in the challenge-menu frame (offset 546,334,401, beside `select3` /
`beat 8` / `any cheats?`), not the night frame. His night-frame state
is the `Freddy counter` object. (Corrected 2026-11-29 ~04:50 EST;
bridge v2.2 sets Freddy's object to null accordingly.)

**Location anchor objects** (the game moves animatronics between these):
`living room left`, `living room center`, `living room right`, `kitchen`,
`left hall far`, `right hall far`, `left hall near`, `right hall near`,
`in closet`, `on bed`, `dark left`, `dark center`, `dark right`,
`left start`, `right start`, `viewing left hall`, `viewing right hall`,
`viewing bed`, `viewing closet`, `left door shut`, `right door shut`.

**State counters / flags** (these hold the AI's current stage):
`Freddy counter`, `what side`, `fredcheck`, `force turn`,
`listening mode`, `hour`, `random`, `bonnie danger`, `chica danger`,
`foxy danger`, `freddy danger`, `fredbear danger`, `total danger`,
`force Bonnie`, `force Chica`.

**Attack triggers** — `freddy bedroom attack`, `bonnie bedroom attack`,
`foxy bite`, `cupcake attack`, `fredbear scare`, `foxy got you`,
`got you`, plus `bonnie hide`, `Chica hide`, `1leave` / `2leave` /
`3leave`, `follow`, `run to left` / `run to right` / `run to center` /
`run back`, `reset`, `anchor create 1`.

**What string inspection cannot give — SOLVED 2026-11-29 ~02:35 EST:**
the alterable-value slot per animatronic is now identified from the
published reverse-engineered event sheet (ppvaz/fnaf-solver, mobile
v2.0.4, frame 03-04-level): Bonnie/Chica position = object X/Y +
`in closet` AV5 tag (0/1/2 = not-in-hall/far/near); Foxy = zones +
AV2 closet aggression; Fredbear = zones + AV6 dwell; Freddy = the
`Freddy counter` meter. Full per-animatronic × destination edit with
group numbers is in "Exact Fusion edit" below. Every object name was
verified present in OUR .mfa's night frame; only the mobile-build group
numbers still need confirming in Fusion's Event Editor.

## Key result
Animatronic names are NOT plain ASCII in the .mfa — they are UTF-16LE.
ASCII scan: Nightmare / Freddy / Bonnie / Chica / Foxy / Fredbear /
Plushtrap = 0 hits. UTF-16LE scan: Nightmare 17, Freddy 24, Bonnie 14,
Chica 11, Foxy 31, Fredbear 14, Plushtrap 16 hits, all clustered at
offset ~546,100,000–546,475,000 — the frame / event section at the end
of the file. That is where the hook lives.

Original build path in the file:
`C:\Users\Scott\Desktop\sdk\tools\ContentBuilder\content\windows_content\FiveNightsatFreddys4.exe`

## Object names (UTF-16LE, in the .mfa)
- `Nightmare Freddy`
- `Nightmare Bonnie`
- `Nightmare Chica`
- `Nightmare Foxy`
- `Nightmare Fredbear`
- `Plushtrap`
- `Nightmare` (the Nightmare animatronic / Nightmare mode)

Note (2026-11-29 ~04:50 EST): the `Nightmare *` names above live in the
challenge-menu frame (offsets ~546,334,401–546,335,071), NOT the night
frame — only `Bonnie`, `Chica`, `foxy`, `Fredbear` are animatronic
objects on a night. The bridge probes only night-frame names (v2.2).

## AI controller objects
- `Freddy AI`
- `Bonnie AI`
- `Chica AI`
- `Foxy AI`
- `Fredbear AI`

These are the objects that decide where each animatronic is / moves next.
To move an animatronic, change its AI object's state — do not just move
the visible sprite.

## Built-in flags / counters (UTF-16LE, same section)
These look like the game's own cheat / debug toggles, in the title screen:
- `house map on`
- `fast nights on`
- `indicator on`
- `blind mode on`
- `mad freddy on`
- `insta foxy on`
- `all nightmare on`
- `cheat mode`

And per-animatronic triggers:
- `bonnie hide`, `Chica hide`
- `foxy bite`
- `freddy bedroom attack`, `bonnie bedroom attack`
- `fredbear scare`
- `Freddy counter`
- `foxy got you`, `bonnie danger`, `chica danger`, `foxy danger`, `freddy danger`, `fredbear danger`
- `force Bonnie`, `force Chica`

`force Bonnie` / `force Chica` and the `* bedroom attack` strings are
the closest thing to a built-in "move this animatronic to the bedroom"
trigger already in the game.

## Location / frame names (UTF-16LE, same section)
These are the game's own location names — use these, not invented ones:
- `left zone slow`, `right zone slow`, `left zone fast`, `right zone fast`
- `peek left`, `peek right`, `closet peek`
- `bed view`, `in closet`, `on bed`
- `dark left`, `dark right`, `dark center`
- `left start`, `right start`
- `run to left`, `run to right`
- `living room left`, `living room center`, `living room right`
- `left hall far`, `left hall near`, `right hall far`, `right hall near`
- `viewing left hall`, `viewing right hall`, `viewing bed`, `viewing closet`
- `left door shut`, `right door shut`
- `left door click`, `right door click`, `closet click`
- `door warning`, `doorcreak1-4`, `door2a/b/c`
- `far left room`, `far right room`, `close left room`, `close right room`
- `hall stage 1`, `hall stage 2`, `hall stage 3`
- `left/right`, `max left right`, `right pos 1`, `right pos 2`

Plushtrap minigame:
- `intro to plushtrap`, `plushtrap game`, `plushtrap`, `plushtrap 2`
- `Use flashlight to stop Plushtrap on the "X" to skip 1 hour on your next night.`
- `Fun with Plushtrap`, `fun with plushtrap`

## Radar drag -> game location mapping
Use the game's own location names above for the Fusion edit:

| Radar drop (radar.js) | Game location to set |
|---|---|
| left-door | `left door shut` / left zone — set that AI to left door |
| right-door | `right door shut` / right zone |
| closet | `in closet` |
| bed | `on bed` |
| left-hall | `left hall near` (or far, then near) |
| right-hall | `right hall near` (or far, then near) |
| bedroom (you) | `freddy bedroom attack` / `bonnie bedroom attack` — trigger the bedroom attack / jumpscare for that animatronic |

## Exact Fusion edit — per animatronic × destination (group-cited)

Source: the event sheet of FNAF 4's night frame (frame `03-04-level`,
937 groups), as reverse-engineered and published by
[ppvaz/fnaf-solver](https://github.com/ppvaz/fnaf-solver) (MIT; model in
`packages/source/src/games/fnaf4/fnaf4.ts` + `sim-fnaf4.ts`, from the
mobile v2.0.4 event dump; control surface in
`docs/research/FNAF4-CONTROL-SURFACE.md`). Copies kept at
`~/workspace/goals/fnaf-4-radar-hack-port/hidden_files/reference-fnaf-solver/`.
Verified against OUR .mfa: every object name below (`follow`, `in closet`,
`Freddy counter`, `force turn`, `foxy got you`, `fredbear scare`,
`fredcheck`, `listening mode`, `left/right hall near`, `on bed`, all five
`* AI` controllers) is present in FiveNights4-90.mfa's night frame (checked
2026-11-29 ~02:35 EST). Caveat: **group numbers are from the mobile
build** — confirm each group number in Fusion's Event Editor against the
PC .mfa before applying; the object / alterable-value names are the same.

### How position is stored
- **Bonnie**: zones `center → left → farL → nearL` (g291–g295). Position =
  Bonnie object's X/Y + `in closet` AV5 tag (0 = not in hall, 1 = far,
  2 = near; g631/g632). Rolls every 5 s vs `Random(20)` (g284).
- **Chica**: mirrors Bonnie through the kitchen:
  `center → right → farR → nearR` (g296–g301). Same shared `in closet`
  AV5 tag (g343/g344 use the same object/slot — only one character's tag
  value is tracked at a time).
- **Foxy**: zones `away → centre → living → hall → closet` (g230–g235,
  g261/g262). Roll every 5 s vs `Random(10)` (g236). Closet aggression =
  Foxy AV2 (+1 per pulse in closet unviewed, g264; −1/s while the closet
  is held shut, g273). `foxy got you` sets at AV2 ≥ 10 (g282/g283).
- **Fredbear**: `off → centre → livingL/R → hallL/R` (g490–g496); drops
  to closet/bed on listen (g508–g511); teleports to closet on a coin
  every 30 s (g639–g642). Dwell counters: AV6 seconds on bed/in closet
  (g556/g557), AV8/AV9 frames viewed in a hall (g514/g515), AV19 seconds
  at hall-far (g644/g645).
- **Freddy**: no zones — a meter, `Freddy counter` (g397 fills +AI per
  4 s while the bed is unwatched; g401 drains 1 per 50 ms while the bed
  is viewed; g399 floors at 0).
- **Player**: `follow` AV0 — hub 0, left door 10, right door 17,
  closet 29, bed 43.
- **Nightmare** (Night 7, shadow = 1): the same four animatronics at
  AI 15 + Fredbear from 4 AM (g600/g601) — no separate Nightmare-object
  logic. The Nightmare tile drives the same paths as the others (bedroom
  attack uses Fredbear's path).
- **Plushtrap**: separate minigame frame (`plushtrap game`) — no
  night-frame presence. Radar drags for Plushtrap during a night do
  nothing; do not route through night AI.

### The Radar Move event group (add in the Event Editor, night frame)
Create two global values: `RadarMove` (animatronic code) and `RadarTarget`
(destination code). The HTML bridge writes them; the events below consume
and clear them.

Codes — animatronic: 1 Freddy, 2 Bonnie, 3 Chica, 4 Foxy, 5 Fredbear,
6 Nightmare, 7 Plushtrap. Destination: 1 left-door, 2 right-door,
3 closet, 4 bed, 5 left-hall, 6 right-hall, 7 bedroom.

Each event: condition `RadarMove = N AND RadarTarget = M`; actions =
set position + set AV per the tables below; then
`Set RadarMove = 0, RadarTarget = 0` so it fires once.

### Position moves (set the object's X/Y to the anchor object, then the tag)
Anchor objects (all exist in the night frame): `left hall far`,
`left hall near`, `right hall far`, `right hall near`, `in closet`,
`on bed`, `living room left/center/right`.

| Radar drop | Bonnie | Chica | Foxy | Fredbear | Freddy | Nightmare |
|---|---|---|---|---|---|---|
| left-door | pos = `left hall near`, `in closet` AV5 = 2 | pos = `left hall near`, AV5 = 2* | pos = `left hall near` | pos = `left hall near` | — (meter; bedroom only) | pos = `left hall near` |
| right-door | pos = `right hall near`, AV5 = 2 | pos = `right hall near`, AV5 = 2 | pos = `right hall near` | pos = `right hall near` | — | pos = `right hall near` |
| closet | pos = `in closet` (visual only; Bonnie/Chica have no closet state) | same | pos = `in closet`, Foxy AV2 = 5 | pos = `in closet` (AV6 then counts up, g556) | — | pos = `in closet` |
| bed | pos = `on bed` | pos = `on bed` | pos = `on bed` | pos = `on bed` (AV6 counts up) | — | pos = `on bed` |
| left-hall | pos = `left hall far`, AV5 = 1 | pos = `left hall far`, AV5 = 1* | pos = `left hall far` | pos = `left hall far` | — | pos = `left hall far` |
| right-hall | pos = `right hall far`, AV5 = 1 | pos = `right hall far`, AV5 = 1 | pos = `right hall far` | pos = `right hall far` | — | pos = `right hall far` |

\* AV5 is ONE shared tag (the `in closet` object); Bonnie and Chica
can't both hold a tag value at once — last write wins for the
summon/dismiss logic (g341–g344). Positions are per-object, so the
visuals are unaffected.

Notes:
- Setting position alone is enough for the sprite to appear there; the
  tag is what makes the game's own door/flash logic treat them as being
  there (flash at near = death, g345/g346; summon/dismiss g341/g342 key
  off the tag).
- Bonnie/Chica placed at hall-near will dwell on their own: AV6 +1/s
  (g484/g479) and can set AV7 by themselves — normal game behavior,
  not a bug.
- Foxy in the closet: AV2 = 5 puts him mid-charge (attack pose at ≥ 6,
  g279; `foxy got you` at ≥ 10, g282). Use AV2 = 5 for "present in
  closet"; the bedroom row uses 10.
- Freddy has no position (he lives on the bed as Freddles). Non-bedroom
  Freddy drops are a no-op — keep the tile draggable, map them to
  nothing.

### Bedroom = attack (drag to Bedroom (you))
| Tile | Actions (in the Radar Move group) | Why it kills (group) |
|---|---|---|
| Bonnie | Park Bonnie at `left hall near` + `in closet` AV5 = 2, then set Bonnie AV7 = 1; set `force turn` = 1 | g589 force-turns from anywhere; bed-turn finishes with AV7 set → g375 kills |
| Chica | Park Chica at `right hall near` + `in closet` AV5 = 2, then set Chica AV7 = 1; set `force turn` = 1 | g376, same |
| Foxy | Set Foxy AV2 = 10 (`foxy got you` sets via g282); set `force turn` = 1 (v2.6) | g589 force-turns from anywhere; bed-turn finishes with `foxy got you` → g438 kills. (v2.6: AV2 = 10 alone only armed the trap — the kill waited for the player's next move via g439/g101–g103, so a player camped at a door could stand still and never trigger it. The force-turn write makes it immediate and unconditional, like the other four attacks.) |
| Fredbear | Park Fredbear on `on bed`, then set Fredbear AV6 = 10; set `force turn` = 1 | bed-turn finishes, g374 arms `fredcheck`, g558 kills with AV6 ≥ 10 |
| Freddy | Set `Freddy counter` = 80 | g464 arms the black flash (50–150 frames) → g468/g469 gameover from anywhere, no player state needed |
| Nightmare | Park Fredbear on `on bed`, then same as Fredbear (AV6 = 10 + `force turn` = 1) | Night 7 runs on Fredbear from 4 AM (g601); same kill path |
| Plushtrap | No-op (no night-frame presence) | Minigame frame only |

Note on Freddy: 60 kills only while the player is at the bed
(`follow` = 43, g427/g428) — the radar can't move the player, so 80
(black flash) is the reliable attack. Defuse caveat: g465 clears the
flash only if the counter drops under 80 AND Fredbear AI = 0 — on
Fredbear nights it can't be defused. Rising-edge check (2026-11-29):
no already-≥80 hole — if the counter is already ≥ 80 the black flash
is already burning (50–149 frames, armAt = 80, framesMin = 50,
framesRandom = 100) or already resolved (player dead); the only defuse
(g465) needs the counter < 80, which resets the edge, so setting 80
always re-arms. Verified verbatim against sim-fnaf4.ts / fnaf4.ts.

### Steps in Fusion (replaces the generic steps that were here)
1. Open FiveNights4-90.mfa, night frame, Event Editor. Confirm the
   group numbers above against the PC .mfa (mobile-build numbers may
   shift; object/AV names are verified matching).
2. Add global values `RadarMove` and `RadarTarget` (both 0).
3. Add the "Radar Move" event group with one event per
   animatronic × destination from the tables above (42 position events
   + 6 attack events; Freddy non-bedroom and Plushtrap rows are no-ops
   and need no event).
4. Save, then re-export **HTML5** (needs Fusion 2.5 Developer + HTML5
   exporter — the Free edition can open and edit, but cannot export
   HTML5).

### HTML side (already in this repo)
`radar.js` already fires, on drop:
`window.__fnaf4RadarMove = { animatronic, location, time }`
and a `fnaf4-radar-move` CustomEvent. The Fusion HTML5 export needs a
small JS bridge that reads that event, maps the strings to the numeric
codes above, and writes the two numbers into the game's global values
(`RadarMove` / `RadarTarget`). The exact JS call for writing a Fusion
HTML5 global value depends on the exported runtime — determine it from
the re-exported files, not guessed here. That bridge is the last piece
after the .mfa edit + HTML5 re-export. It cannot be done from the
overlay alone — the game data must be edited first, which is what this
file documents.

### What still blocks the verified hook
1. **Poke path (new, preferred):** run `__fnaf4RadarBridge.probe()` in
   the console on a night frame, paste the report, then drag a tile and
   confirm the animatronic moves. If it works, no Fusion work is needed
   at all — the hook ships as overlay + bridge. See "Direct runtime
   poke" above; v2's field paths are statically verified against the
   port's own Runtime.js.
2. **Fallback (.mfa edit path):** only if the poke fails. Ralph opens
   FiveNights4-90.mfa in Fusion 2.5 Free, confirms the group numbers
   above in the night-frame Event Editor, and adds the Radar Move group.
3. Re-export HTML5 needs Fusion 2.5 Developer + HTML5 exporter (Free
   cannot export). No legitimate re-export path exists without it —
   the .cch in the repo is compiled game data and can't be hand-edited.
4. Then the HTML bridge + a play-test in the port verifies a drag
   actually moves the animatronic.

## How the FNAF 2 hack actually works — verified from its shipped files (2026-11-29 ~03:40 EST)

The reference hack is sussygamedeveloper/FNAF2 (the repo Ralph
confirmed). Its shipped files were pulled and inspected (plain-text
string inspection only, nothing run):

- **index.html: stock Clickteam HTML5 template, no radar code.** It
  just loads `src/Runtime.js` and starts
  `new Runtime("MMFCanvas", "resources/FNAF2HTML5.cch")`.
- **src/Runtime.js (337,252 B) vs the no-hack runtime (332,409 B):
  no hack code in either.** Neither contains "radar", "hack", or any
  animatronic string. The two files differ the way two Fusion runtime
  builds differ (different minified identifiers / action sets). The
  `dragdrop` identifier is the standard `clickteam-dragdrop` movement,
  not hack code. The hack is NOT in the runtime or the HTML.
- **resources/FNAF2HTML5.cch is a 6-byte stub**
  (`01 00 69 ef bb bf 00 00`). The real game data is
  **resources/FNAF2HTML5.cc1** — a ZIP containing one file,
  `Application.ccj` (461,125 B, header `PAMU`), which embeds its
  source path: `D:\fnaf shit\FNAF2MAPDECOMPILED\fnaf.mfa`. The author
  decompiled FNAF 2, edited the .mfa, and re-exported HTML5 — exactly
  the path this file prescribes for FNAF 4.
- **Application.ccj string inventory (513 clean UTF-16LE strings):
  no "radar" string anywhere.** The hack's radar is in-game Fusion
  objects + events, not named strings: per-animatronic `* icon`
  objects (`freddy icon`, `bonnie icon`, `chica icon`, `foxy icon`,
  `BB icon`, `gold freddy icon`, `toy freddy/bonnie/chica icon`),
  a `map` object, `click and hold text`, `drop button`,
  `drop everything`, `check and move`, `decide path`,
  `move up/down/left/right`, plus the `clickteam-dragdrop.mvx`
  movement. That is the drag-drop radar: draggable icon tiles + a map
  + drop-resolution events, with the move logic as Fusion events in
  the game data.
- Caveat: the no-hack repo (sussygamedeveloper/FNAF2-NOHACKS, now
  renamed `shit-bugged-ong`) currently contains only a README — its
  game files are gone, so no clean-vs-hack .ccj diff is possible. The
  list above is the hack .ccj's inventory; base FNAF 2 has no
  draggable icons / map / drop button, so the attribution is strong
  but not diff-proven.
- **Consequence for FNAF 4:** this confirms the plan above — the ONLY
  path is .mfa edit + HTML5 re-export. Our HTML overlay +
  RadarMove/RadarTarget global-value bridge is the equivalent of the
  FNAF 2 in-game approach, adapted to the overlay already built. The
  in-game icon approach (tiles as Fusion objects with the dragdrop
  movement, a `map` object, `check and move` events) is the proven
  alternative if the bridge ever proves awkward.
- **Deployment detail, verified in our repo:** the FNAF 4 port does
  NOT ship a loose .cch. The game data rides inside
  `src/resources.zip.part1`–`.part20` (20 × ~17.8 MB, ~357 MB total),
  merged and unzipped in-browser by index.html, and Runtime.js loads
  `resources/fnaf 4.cch` from inside that zip. After re-export, the
  new .cch goes back into resources.zip, re-split into 20 parts, and
  pushed via GitHub Desktop (not the API). Note: the FNAF 2 hack's
  export splits game data into a stub .cch + a .cc1 — if Ralph's
  FNAF 4 re-export also produces a .cc1 next to the .cch, copy BOTH
  into resources.zip and check the port still boots before pushing.

## Correction 2026-11-29 ~03:20 EST — Runtime.js DOES support global values
A 03:05 EST run claimed the port's `src/Runtime.js` "lacks Set Global
Value support (no ACT_SETVARG, no globalValues)", so the overlay bridge
could not work with this runtime. That is wrong — checked directly
against `src/Runtime.js` in Andy-rew09/FNAF4 (324,336 bytes):
- `ACT_SETVARG` appears 5 times in the action dispatcher, plus
  `ACT_SETVARGCONST`, `ACT_ADDVARG`, `ACT_SUBVARG`.
- `ACT_CCASETGLOBALVALUE` and `EXP_CCAGETGLOBALVALUE` are also present.
The literal string `globalValues` does not appear — the runtime is
minified/obfuscated, so the variable name is not a reliable test.
Global-value actions ARE in this runtime. The bridge is NOT blocked by
Runtime.js; the remaining block is still the .mfa edit + HTML5 re-export
(Fusion Developer + exporter), as above.

## Direct runtime poke — the no-re-export path (v2, paths STATICALLY VERIFIED 2026-11-29 ~04:20 EST)

New idea this run: the bridge may not need the .mfa edit or the HTML5
re-export at all. The port's Runtime.js keeps every live object in memory
with its position + alterable values. A page script that can reach the
runtime instance can write those fields directly — the same state the
game's own events write — so a drag could move Bonnie/Chica/Foxy/Fredbear
and set the AV5/AV2/AV6/`Freddy counter` slots without any game-data edit.

Why it might work:
- `window.Runtime` is the app constructor; `new Runtime(...)` returns the
  app instance. index.html previously discarded it — now stores it as
  `window.__fnaf4Runtime` (one-line change) and loads `radar-bridge.js`.
- The sprite class keeps plain numeric `x`/`y` (DeepWiki on the
  irv77/FnafLauncher runtime: class `h`, `x`, `y`, `A` = parent app).
  Alterable values live in a numeric array on/near each object record.
- The bridge finds objects by scanning the runtime graph for their editor
  names (`Bonnie`, `Chica`, `foxy`, `Fredbear`, `in closet`,
  `left hall near`, `Freddy counter`, `force turn` — strings that survive
  in the loaded .cch data), so it does not depend on the minified field
  names. `probe()` dumps the paths + sibling structure for each hit.

### E2E: full drop path verified (05:05 EST, 18/18 pass, still untested live)
The v2.1/v2.2 harnesses called `move()` directly, so the radar.js ->
CustomEvent -> bridge listener leg was never exercised. New harness
(`scratch/test-e2e-radar-bridge.js`, node `vm`, stubbed window/document/
Fusion runtime) loads the REAL radar.js + radar-bridge.js and simulates a
real drop via `window.FNAF4Radar.moveAnimatronic(...)`. 18/18 pass:
Bonnie left-door (pos + AV5=2 + dirty flags b.L/b.Pa), Foxy closet (pos +
AV2=5), Freddy bedroom (counter=80), Bonnie bedroom (AV7=1 + force turn=1),
Nightmare drives Fredbear, Plushtrap bedroom no-op (zero writes), Chica
bed, probe() finds all 12 names with Freddy counter pa=80. The event
wiring, name normalization through the real event path, and the
`window.__fnaf4RadarMove` record are all proven — only the live game
remains: Ralph runs `__fnaf4RadarBridge.probe()` on a night frame, then
drags a tile.

### v2.5: bedroom attacks park the sprite first (2026-11-29 ~10:05 EST, harness-verified, still untested live)
The solver model (ppvaz/fnaf-solver, `sim-fnaf4.ts` + `fnaf4.ts`, from
the mobile v2.0.4 event dump) closes the "does the AI fight the poke"
question two ways:

**Persistence — nothing re-asserts position per frame.** Zone advances
happen only on a passed AI roll (Bonnie/Chica g284/g285, every 5 s vs
`Random(20)`; Foxy g236 every 5 s vs `Random(10)`) or the 10 s retreat
tick at hall-near (g295/g301). Combined with the engine proof (Wa.move
never writes u/o), a poked position lasts until the next successful AI
roll — expected ~5–10 s depending on the night's AI level — exactly the
FNAF 2 hack's behaviour. The tag follows the position: g631/g632 set
`in closet` AV5 from overlap with the far/near markers, and the bridge
sets both together anyway.

**The bedroom-attack hole it exposed — now fixed.** g447 clears Bonnie
AV6+AV7 *every frame* while she is not in a hall; g554/g555 clear
Fredbear AV6 while he is not on bed/in closet. The v2.4 bedroom attack
set only the flag + force turn, so if the animatronic's zone was
elsewhere (e.g. centre), the flag would be wiped before the forced
bed-turn resolved and the kill would fizzle. v2.5 parks the sprite
first — Bonnie to `left hall near` + AV5=2, Chica to `right hall near`
+ AV5=2, Fredbear/Nightmare to `on bed` — the exact pre-kill state the
game's own events produce, so no clear can fire. Foxy needs no park
(`foxy got you` is re-derived from AV2 every frame, g282/g283, with no
clear); Freddy needs none (counter=80 arms the black flash on the
rising edge, g464). The park is gated like v2.4: a failed position
write aborts the whole attack (no lone force-turn left behind).
Harnesses: E2E 41/41, sequential 26/26, population 19/19, robustness
19/19 (new: bedroom with missing animatronic / missing park anchor
both clean no-ops). Still untested in the live game.

**v2.6 (2026-11-29 ~11:05 EST): Foxy bedroom now also sets `force turn`
= 1.** AV2 = 10 alone only armed the trap — the kill waited for the
player's next move (g439 at the bed, g101–g103 on arrival elsewhere),
so a player camped at a door could stand still and never trigger it.
g589's forced turn fires "from anywhere" and resolveBedTurn reads
`foxy got you` at the turn's finish (g438), so the added write makes
the Foxy bedroom kill immediate and unconditional, matching the other
four attacks. Harnesses: E2E 42/42, sequential 27/27, population
19/19, robustness 19/19 (107/107 total). Still untested live.

**v2.6 follow-up — mid-turn drop + `force turn` value semantics
(2026-11-29 ~11:20 EST): no hole, no bridge change.** Two things the
v2.6 fix left open, both read verbatim from `sim-fnaf4.ts` and proven
by a new frame-order harness (`scratch/test-midturn-drop.js`, local
only, 11/11 PASS). (1) `stepForcedTurn` (g589) consumes `force turn`
even when the player is mid-turn (`if (this.forceTurn) {
this.forceTurn = 0; if (this.turning === 0) { ...beginBedTurn(); } }`),
so a drop landing mid-turn eats the flag without starting a new turn —
but the kill still fires: `turning` is set only by `beginBedTurn()`,
and the sim's frame order runs `stepBedTurn()` (which decrements the
turn and calls `resolveBedTurn()` at 0) BEFORE `stepForcedTurn()`, so
the in-progress turn's finish reads the bridge's just-set flags
(Bonnie/Chica AV7, `foxy got you`, or the g374 clean exit arming
`fredcheck` for Fredbear's g558/g560 kill). Idle drop → forced turn
begins and kills at its finish; mid-turn drop → current turn kills at
its finish; even a drop one frame before the turn ends kills. A
control (force turn alone, no flags) arms `fredcheck` only and kills
nobody, proving the kills come from the flags. (2) Value semantics:
every game write to `force turn` is an assignment `= 1` (g439, g590/
g591, bed-watch g595), never an increment, and the consumer is a
truthy test (`if (this.forceTurn)`), never `=== 1` — so the bridge's
`= 1` is exactly the game's own value, with no stale-accumulation or
exact-match risk, and the flag is zeroed on consumption so no stale
turn can fire later. No bridge change; the documented counter-play
windows (hall flash / bed view during the turn) stand as before.

### v2.5 citations verified verbatim + counter-play windows (2026-11-29 ~10:20 EST)
Every group cited for v2.5 was re-checked word-for-word against the
local solver copy (`reference-fnaf-solver/fnaf4.ts` + `sim-fnaf4.ts`) —
g447, g478, g485/g481, g554/g555, g556/g557, g558, g374, g375/g376,
g589, g590/g591, g282/g283, g464/g465/g467/g468/g469, g101–g103, g438,
g439, g397/g401. All match; no citation error found. The check also
turned up three genuine counter-play windows — the game's own rules,
not bridge bugs, so no code change; the bridge already does the best
possible thing (park + flag + force turn in one synchronous write):

- **Chica's AV7 can never be wiped.** `chicaAV7` is written in exactly
  three places in the sim: init 0, set by g480, read by the bed-turn
  kill. g478 clears only her AV6 (and only below 20); g481 clears only
  her AV6. No group touches her AV7. Once the bridge sets it, the
  Chica bedroom attack cannot be countered by leaving the halls or
  flashing the hall — the most robust of the three bedroom attacks.
- **Bonnie, ~40-frame window (CORRECTED 2026-11-29 ~10:35 EST — the
  10:20 run's "one-frame" claim was wrong):** the kill flag is NOT read
  at drop time. `resolveBedTurn()` (sim-fnaf4.ts:289-298) reads
  `bonnieAV7` only when the turn finishes, and the turn lasts
  `TURN_MS = WALK_MS.fromBed = 667 ms` → 40 frames at 60 fps. `step()`
  runs `stepBedroom` every frame of those 40, and g485 clears AV7 on
  ANY frame the left hall is flashed — so the counter-play window is
  the whole turn, not one frame. (Practical caveat: in the real game
  the turn animation likely locks flashlight input, which would shrink
  the usable window back toward the first frame — untestable
  statically, flagged for the live play-test.)
- **Fredbear, ~40-frame window (CORRECTED same run, same reason):**
  the fredcheck resolves in `stepFredbear` g558/g560 in the frame
  AFTER `resolveBedTurn` sets it, and it reads `fbAv6 >= 10`
  (`fredcheckAt`, fnaf4.ts:297). A bed view on ANY frame during the
  40-frame turn bounces him off the bed via g526/g527, and g554/g555
  clears AV6 the next frame — clean exit. Same input-lock caveat as
  Bonnie.
- **Residual AI-roll risk — CORRECTED 2026-11-29 ~10:50 EST (the
  10:35 run's "low probability, nonzero" claim was wrong; the risk is
  ZERO for all three parked animatronics):**
  - Bonnie/Chica: a passed roll during the turn cannot leave the
    halls. The pulse code consumes a standing pulse at `nearL` only
    on the 10 s retreat tick (g295/g301), moving them to `farL` — and
    at `farL` a pulse moves them back to `nearL` (g294/g300). There is
    no roll path out of the halls from `nearL`/`farL`. And g447's
    clear is `bonnie !== 'nearL' && bonnie !== 'farL'`
    (sim-fnaf4.ts:583-585) — `farL` still counts as a hall, so AV7
    survives even a mid-turn retreat. The only hall-exit paths (flash
    g68/g84, door dismiss g342) need the player at a door, impossible
    mid bed-turn. So no AI roll during the turn can clear Bonnie's
    AV7. (Side note: the fnaf4.ts ROLLS doc lists `in closet AV5 <>
    2` as a Bonnie/Chica roll gate, but the sim's implemented gate is
    listening/door-shut/interlock only — the conclusion holds under
    either reading, since even an ungated roll can't leave the halls.)
  - Fredbear: the roll action is hard-gated on position —
    `fbPulse = draw <= level && fredbear !== 'closet' &&
    fredbear !== 'bed' && fredbear !== 'hallL' &&
    fredbear !== 'hallR'` (sim-fnaf4.ts:613-616), and the g639-g642
    teleport coin carries the same gates. Parked on the bed, no roll
    or teleport can move him. Only the bed-view bounce g526/g527
    (already documented above) can counter him.
  - Chica: immune as before (no AV7 clear exists).
  - Net: the bedroom attack is GUARANTEED against AI interference
    during the turn; the only counters are the player's own inputs
    (hall flash / bed view), which the turn animation likely locks.
    The 10:35 "highly likely, not guaranteed" is upgraded to
    "guaranteed vs AI, counterable only by player input during the
    turn". No bridge change.
- **Foxy, ~1 s window — QUANTIFIED same run:** the bleed is
  `foxyDecay: new Every(1000)` (sim-fnaf4.ts:220) — exactly 1 AV2 per
  1000 ms, only while `atCloset && closetShut`. The turn is 667 ms,
  so at most ONE bleed tick can land inside it, and only if the
  player is already at the closet holding it shut at drop time
  (tick-phase chance ≈ 667/1000 ≈ 67% in that case, 0% otherwise).
  `foxyGotYou` is re-derived every frame from AV2 >= 10 (g282/g283),
  so the turn-end read sees the bled value. No per-frame "standing
  anywhere with `foxy got you`" kill — it fires only on arrival at a
  non-hub station or a bed-turn finish, so a player parked at the hub
  survives until they move.
- Freddy's defuse (g465: counter < 80 AND Fredbear AI = 0) was already
  documented above and re-confirmed verbatim.

### v2.2: Freddy has no night-frame object (04:50 EST, harness-verified, still untested live)
Cross-checking every name the bridge looks up against the night-frame
object inventory (`mfa-inspection/object-name-movement-pairs.txt`, 418
pairs) found one bad assumption: `Nightmare Freddy` has 0 hits in the
night frame. It occurs exactly once in the whole .mfa, at offset
546,334,401 in the challenge-menu frame (next to `Nightmare Bonnie` /
`Chica` / `Foxy` / `Fredbear` / `Plushtrap` selectable icons, `select3`,
`beat 8`, `any cheats?`). So probe() would always report it missing on
a night, and — worse — with `object: null` the old move() order (guard
before bedroom branch) would have made Freddy's bedroom attack a no-op.
v2.2 sets Freddy's `object` to null (his only night-frame handle is the
`Freddy counter` object, already probed separately) and moves the
bedroom-attack branch before the no-object guard, with an explicit
no-attack no-op for Plushtrap so the reorder can't report a false
"writes applied". All other bridge names verified present in the night
frame (1 hit each): `Bonnie`, `Chica`, `foxy`, `Fredbear`, `in closet`,
`on bed`, `left hall near`, `right hall near`, `left hall far`,
`right hall far`, `force turn`, `Freddy counter`. Verified with the
stubbed-runtime harness (`scratch/test-bridge-v2.2.js`): 11/11 pass —
the v2.1 8 plus probe() never looks for `Nightmare Freddy`, Plushtrap
bedroom no-op, Freddy positional no-op. Still untested in the live game.

### v2.1: drag-name bugfix (04:35 EST, harness-verified, still untested live)
v2 had a wiring bug that would have made every drag a no-op: radar.js
fires the drop event with the tile's display name (`Nightmare Bonnie`,
`Nightmare`, `Plushtrap`), but `move()` looked up short keys
(`bonnie`, `nightmare`) — `ANIMATRONICS['nightmare bonnie']` is
undefined, so `move()` returned false on every tile drop. Found by
cross-checking radar.js's event payload against `move()`'s lookup.
v2.1 adds `NAME_ALIASES` normalization inside `move()` (both full and
short names now work). Verified with a stubbed-runtime harness
(`scratch/test-bridge-v2.1.js`, node, fake `G.H`/`Oc.nk`): 8/8 checks
pass — Bonnie left-door (position + `in closet` AV5=2), Foxy closet
(AV2=5), Freddy bedroom (counter=80), Bonnie bedroom (AV7=1 +
`force turn`=1), Nightmare drives Fredbear, Plushtrap no-op, probe()
report shape. This proves the wiring logic, not the live game — the
play-test below is still the remaining step.

### v2: field paths verified against the port's own Runtime.js (04:20 EST)
The v1 bridge guessed at field paths with a generic deep scan. v2 was
rewritten after reading the port's shipped `src/Runtime.js` (324,336 B,
`ma.FusionVersion = "Clickteam Fusion HTML5 Exporter Build 291.2"`).
Every path below is proven by code in that file — not by analogy:

- **Live objects:** current frame = `app.G`; its object list is `G.H`
  (array, nulls possible; `G.yb` = live count). Creation is `h.ru(...)`,
  which fills `H[m] = k`.
- **Names:** each live object carries `Se` (its OI index). The editor
  name is `app.Oc.nk(Se).Qv` — `ed.nk` maps OI -> definition record,
  and `Qv` is the name string read by `Lb()` (chunk 17477 in `ed.Th`).
- **Position:** `obj.u` = X, `obj.o` = Y. Proven three ways: the
  position expressions (`Rc` evaluates `b.u`, `Qc` evaluates `b.o`),
  the game's own Set-Position actions (`h.bc` writes `a.u`, `h.cc`
  writes `a.o`, then sets `a.b.L = a.b.Pa = true`), and the
  active-object draw method (`kd.Bb` renders the sprite at
  `this.u` / `this.o`). Writing `u`/`o` + the dirty flags is exactly
  what the game's own position action does.
- **Alterable values:** `obj.S` is a `Ca` instance; values are
  `obj.S.Sa[N]` (getter `Dq(N)`, strings in `obj.S.re`). Proven by
  `Ca.prototype` (`Y` allocates `Sa`/`re`; `Dq`/`dA` read them), the AV
  expression (`Cc` evaluates `b.S.Dq(slot)`), and the initial-values
  loader (`h.gv`: `a.S.gs = f.Ua; a.S.Ki(...); a.S.Sa[g] = f.values[g]`).
- **Quirk — do NOT call `S.BC`:** the set-AV method reads
  `this.S.Sa`, but a `Ca` instance has no `.S` field, so calling it
  would throw. v2 writes `Sa[slot]` directly (growing with `Ki()`
  first), which is what `h.gv` does.
- **Counters (`Freddy counter`, `force turn`):** value is `obj.pa`.
  Proven by the counter expression (`Pc` evaluates `b.pa`) and
  save/load (`h.gv`: `a.pa = f.value`). Direct write mirrors the
  game's own restore path and bypasses the min/max clamp in `kn` —
  intentional, so the radar attack can set the counter to 80 even if
  the counter's max is lower.

What is NOT yet known (needs a live play-test, Ralph or a future run):
- That `G.H` is populated with these names on the night frame, the
  anchors' `u`/`o`, and each target's `S.Sa` length. `probe()` now
  reports all of that deterministically (no more 30k-node scan):
  per name — OI index, type, x/y, AV length + values, counter pa/min/max.
- Whether the game's own events fight the poke: the bridge sets position
  AND the tag together (same as the Fusion events would), so the door/flash
  logic should treat the animatronic as being there; the next AI roll may
  move it again, as in the FNAF 2 hack. Unverified until tested.
- `radar-bridge.js` v2: syntax-checked (`node --check` OK), all 16
  static-verification checks pass against the shipped Runtime.js, never
  run in the live game. Play-test: open the port, reach a night, console
  `__fnaf4RadarBridge.probe()`, paste the report, then drag a tile and
  watch the console log.

If the poke works, the .mfa edit + Developer re-export block disappears
entirely and the hook ships as overlay + bridge only. If it doesn't (e.g.
positions are recomputed from zone state every frame, or the AV array
can't be reached), fall back to the .mfa edit + re-export plan above —
that plan stays valid and unchanged.

## Correction to the correction, 2026-11-29 ~03:35 EST
The 03:20 run's follow-up check was right in substance, and the
correction above was too hasty: `ACT_SETVARG` is *referenced* 5 times
in `R.create` (`k=new ACT_SETVARG`), but it is *never defined* in
`src/Runtime.js` — 0× `function ACT_SETVARG`, 0× `ACT_SETVARG =`.
Same for `EXP_VARGLO` (1 reference, 0 definitions) and
`CND_COMPAREGCONST_*` (2 references each, 0 definitions).
158 distinct `ACT_*` names are referenced, none defined; only the dummy
`da` class is defined. So with *this* Runtime.js, instantiating a
Set Global Value action would throw ReferenceError.
Practical consequence: do NOT rely on global values (`RadarMove` /
`RadarTarget`) with the current port runtime. Prefer a bridge that
writes object alterable values / counters directly (the AV5/AV2/AV6 /
`Freddy counter` paths in the tables above), or rely on a fresh
Fusion Developer HTML5 re-export, which ships a full runtime with
those classes defined. The .mfa edit + re-export block remains.

