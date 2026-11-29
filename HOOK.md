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
(offsets 546,156,246–546,156,897; Freddy's own object is the `Nightmare
Freddy` sprite named elsewhere in the frame).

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

**What string inspection cannot give:** which alterable value / counter
index inside each `* AI` object holds its current location. That number
lives in the binary event chunk, not in any string. Two ways to read it:
1. Open the .mfa in Clickteam Fusion 2.5 (Free edition can view events)
   and look at the events for each `* AI` object — the condition that
   compares its value to a stage number is the variable. This is the
   practical route.
2. An MFA event parser (e.g. mmfparser — not on PyPI, would need its
   GitHub source; not attempted this run).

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

## Exact Fusion edit (in Clickteam Fusion 2.5, open FiveNights4-90.mfa)
1. Open the `.mfa`, go to the main night frame, open the **Event Editor**.
2. Find the events for each `* AI` object (`Freddy AI`, `Bonnie AI`,
   `Chica AI`, `Foxy AI`, `Fredbear AI`). Note which counter / alterable
   value holds its current location / stage — that is the variable the
   radar must set.
3. Add one new event group, "Radar Move", with one event per animatronic:
   - Condition: a new global value / counter `RadarMove` equals that
     animatronic's code, AND `RadarTarget` equals that destination's code.
     (Set those two values from the HTML side — see below.)
   - Action: set that animatronic's AI location value to the destination
     in the table above; for `bedroom`, instead trigger its
     `* bedroom attack` event / set its danger value so it attacks.
   - Action: clear `RadarMove` / `RadarTarget` back to 0 so it only fires once.
4. For Plushtrap, the minigame is separate (`plushtrap game` frame) —
   do not route Plushtrap drags through the night AI; map them to the
   Plushtrap minigame position if that frame is open, otherwise ignore.
5. Save, then re-export **HTML5** (needs Fusion 2.5 Developer + HTML5
   exporter — the Free edition can open and edit, but cannot export HTML5).

## HTML side (already in this repo)
`radar.js` already fires, on drop:
`window.__fnaf4RadarMove = { animatronic, location, time }`
and a `fnaf4-radar-move` CustomEvent. The Fusion HTML5 export needs a
small JS bridge that reads that event and writes the two numbers into
the Fusion game's global values (`RadarMove` / `RadarTarget` above).
That bridge is the last piece after the .mfa edit + HTML5 re-export.
It cannot be done from the overlay alone — the game data must be edited
first, which is what this file documents.

## What is NOT the hook
- ASCII strings in the .mfa are mostly sound-file metadata
  ("Bathroom Door, Moves", "Copyright 2000, Sounddogs.com",
  "Clocks Chimes Gr_02481504", "FLASHLIG_7_GEN-HDF11244", etc.).
  Those are sounds, not animatronic locations.
- `Runtime.js` has no radar / hack strings — the hack is in the game
  data (.mfa / .cch), not the engine.
