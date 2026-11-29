# FNAF 4 radar hack — map from FNAF 2

User-confirmed FNAF 2 hack (sussygamedeveloper/FNAF2):
- Constant radar on the right side of the screen, always visible during a night
- Each animatronic has a tile
- Hold and drag a tile to a room, release to move that animatronic there

## FNAF 2 -> FNAF 4 mapping

### Tiles (right-side radar)
FNAF 2: Toy Freddy, Toy Bonnie, Toy Chica, Mangle, Balloon Boy, Puppet,
Withered Freddy, Withered Bonnie, Withered Chica, Withered Foxy, Golden Freddy

FNAF 4:
- Nightmare Freddy
- Nightmare Bonnie
- Nightmare Chica
- Nightmare Foxy
- Nightmare Fredbear
- Nightmare
- Plushtrap

### Destinations
FNAF 2: Show Stage, Party Room 1-4, Main Hall, Left/Right Air Vent,
Parts/Service, Game Area, Prize Corner, Kid's Cove, Office

FNAF 4 (house, no cameras):
- left-door
- right-door
- closet
- bed
- left-hall
- right-hall
- bedroom (you — dragging here should trigger an attack / jumpscare,
  same as dragging Golden Freddy to the office in FNAF 2)

### Interaction
- Hold: press and hold a tile (mouse or touch)
- Drag: move it over the house map
- Release: drop on a location to move that animatronic there
- No click-then-click, no opening a separate map screen

## Status 2026-11-29 ~12:55 EST
- Repo HEAD ab34b66c (12:48 run's push — message says "v2.8" but the
  content is v2.9; the file landed 12:48–12:52 while this run was
  starting, so the v2.9 build came from the overlapping run, not this
  one). Local == remote verified by blob SHA on both changed files:
  radar-bridge.js 1a5dc6c6, radar.js fdaf56e2.
- NEW — v2.9 LIVE RADAR TRACKER (Ralph asked for it): bridge
  getLocations() reads every animatronic's live position each call and
  matches it to the nearest anchor read live (anchors drift with the
  view, so no fixed lookup); tickPins broadcasts
  `fnaf4-radar-locations` every 5th tick (~500 ms) even with zero pins
  (no early return on empty pins — checked); radar.js v3 listens and
  updates the small label under each tile. Freddy's label is his meter
  (`meter N/80` from `Freddy counter` pa); Plushtrap says "Minigame
  only"; Nightmare shares Fredbear's object. Verified this run:
  `living room left/center/right` + `kitchen` ARE real night-frame
  objects (Movement #0, offsets 546,153,918–546,155,085 in the 418-pair
  inventory), so the tracker can report Living Room / Kitchen when
  Bonnie/Chica walk there. TRACK_RADIUS 60 px is safe: hall near/far
  are 55 px apart but nearest-wins, and a dragged sprite sits exactly
  on its anchor (distance 0).
- New harness scratch/test-tracker.js (from the overlapping run):
  21/21 PASS, 0 FAIL — room matching, near/far disambiguation, hidden,
  Freddy meter, Plushtrap, Nightmare=Fredbear, broadcast event shape,
  exactly 1 broadcast per 5 ticks.
- OPEN ANOMALY CLOSED — Bonnie/Chica Sa[0]=2 vs solver "Random(0,1)":
  the bound was never a proven write. sim-fnaf4.ts stepDraws() only
  CONSUMES the draws (`this.rng.int(0, 1)` return values discarded,
  except Fredbear's which sets fbDir) and never writes them into any
  Sa[0]; fnaf4.ts documents no g229 AV0 write at all. Live 2 just
  means the real event writes a wider range (or animation writes AV0).
  No bridge impact — AV0 is never read or written by the bridge.
  Nothing left to chase here.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, pinning 22/22, tracker 21/21, mid-turn
  11/11. Total 161/161, 0 FAIL. Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: Ralph's live play-test of v2.8 pinning + v2.9
  tracker — pull via GitHub Desktop, hard refresh, drag Bonnie to
  Left Door and open it; tiles should now also show live locations.
  Not a permanent block; cron keeps running. Ralph is awake and
  play-testing; no new message sent this run (nothing actionable new).

## Status 2026-11-29 ~12:35 EST
- Repo HEAD was 9ef257df (12:28 run's v2.7 push); Ralph is LIVE
  play-testing (not asleep) — pulled v2.7, probe ran, drag tried.
- LIVE PROBE WORKED — FIRST LIVE CONFIRMATION: probe() v2.7 returned
  ok:true, frameObjects 1000, liveCount 72, missing: [] — all 12 bridge
  objects found live on the night frame, each exactly once. Real values:
  Bonnie Se 47 type 2 at (592,-98), AV[0]=2; Chica Se 58 type 2 at
  (592,-98), AV[0]=2; foxy Se 112 type 2 at (592,-98), AV[0]=6;
  Fredbear Se 76 type 2 at (823,-76), AV[0]=2, AV[13]=2; left hall near
  (915,155), right hall near (1025,155), left hall far (915,100), right
  hall far (1025,100), in closet (970,98) AVs all 0, on bed (972,206)
  AVs all 0; force turn type 7 counter pa 0, min/max +/-999999999;
  Freddy counter type 7 pa 0, same min/max. All AV arrays length 26.
  The three inactive animatronics park at the same off-screen spot
  (592,-98) — the game's own staging position, matching the bridge's
  expectation that a poke away from there is visible. v2.7's
  rt.Pc frame path is now proven live, verbatim-verified against the
  shipped Runtime.js this run too (Sd: ma.Pc = new l(...), ma = the
  Runtime instance; app.G = new h(this); h.Kt allocates frame.H;
  app.Oc = new ed with nk()/Qv names) — no leftover runtime.G/Oc
  references in the bridge.
- LIVE DRAG REPORT — Ralph dragged Nightmare Bonnie -> left-hall, then
  opened the left door: "nothing happens". Console showed
  `[FNAF4 Radar] Nightmare Bonnie -> left-hall`. DIAGNOSIS, two parts:
  (1) That line is radar.js's drop log — it prints on EVERY drop
  whether or not the bridge's move() succeeds. The bridge's own lines
  (`[radar-bridge] move request / set position: Bonnie -> (915, 100)`)
  are what say if the write landed; Ralph didn't paste those.
  (2) Left-hall = the FAR anchor (915,100), and the hall is dark
  without the flash: sim's viewingLeftHall = atLeftDoor AND (flashing
  OR peek). Opening the door alone never shows someone at hall-far —
  you have to FLASH the hall to see her there. So "nothing happens"
  is consistent with a move that WORKED and was checked the wrong way.
  Left Door = the NEAR anchor (915,155), right at the door, visible on
  open without a flash. Told Ralph: flash the hall, or drag to Left
  Door instead — and the decisive test: drag again, run probe() right
  away, paste it + the [radar-bridge] lines. If Bonnie reads (915,100)
  and `in closet` AV5 = 1, the write landed and persisted; if she's
  back at (592,-98), the game reverted it or the write failed.
- OPEN ANOMALY (not the drag issue): live Bonnie/Chica Sa[0] = 2, but
  the solver's g229 says their AV0 is drawn Random(0,1) every second —
  2 is outside that range. Foxy Sa[0]=6 (fits Random(0,9)) and
  Fredbear Sa[0]=2 (fits Random(0,1)+1) match the sim. So either the
  g229 draws target a different object than the sprite, or Sa[0] is
  also written by animation/zone code the sim doesn't price ("feed
  animation"). Flagged for a later run; no bridge change — AV0 is never
  read or written by the bridge.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
  Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: Ralph's post-drag probe — drag again, probe right
  away, paste probe + [radar-bridge] lines. Then a drag to Left Door
  (near) to confirm visible movement.

## Status 2026-11-29 ~12:20 EST
- Repo HEAD was 98bc6ac1 (12:05 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — EVENTS ACTUALLY REFERENCE ALL 12 BRIDGE OBJECTS
  + 'FORCE BONNIE/CHICA' FOUND IN THE .MFA: full UTF-16LE scan of the
  546,476,544-byte .mfa for all 12 bridge names. Every one has exactly
  one second copy in the event-parameter block 546,258,146–546,263,358,
  each preceded by the record header `ff ff ff ff <len> 00 00 00 01 00
  <type> 00 <n> 00 00 80` with type byte 02 for the 8 actives/anchors
  and 07 for the counters (`Freddy counter`, `force turn`) — the same
  types the 11:35 object-definition proof found, now corroborated from
  the event side. The event records also carry Fusion's type label
  after the name: 'Sprite' for the actives, 'Counter' for the counters
  (e.g. `Freddy counter\x07 Counter`, `in closet\x06 Sprite`) —
  independent corroboration of the type-2 = Active/Sprite, type-7 =
  Counter mapping the bridge's setCounter/setAV split rests on. So the
  bridge pokes objects the game's own events read/write — not orphans.
- Second finding — the 'duplicate' bare 'Bonnie' (546,167,350) and
  'Chica' (546,167,657) inside the night-frame range are EVENT
  REFERENCES, not duplicate objects: the UTF-16 text immediately
  before them reads 'force Bonnie' / 'force Chica' — the game's own
  force-move groups (solver g101–g103, kill-on-arrival), the exact
  mechanism the park + force-turn attack relies on. This also explains
  the 418-pair inventory showing exactly one object each. Same for
  'foxy on' (546,169,340, preceded by event text). 'foxy bite',
  'foxy got you', 'foxy danger' are real night-frame trigger objects,
  matching the solver sim's flag objects; 'foxyrun1'/'foxyrun3' are
  animation/sound names in an earlier frame region, irrelevant. No
  bridge change.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
  Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~12:05 EST
- Repo HEAD a8c06977 (11:50 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — COUNTER WRITES CANNOT BE REVERTED PER-FRAME +
  NAME-CASE PROOF: the bridge header claimed setCounter() "bypasses the
  min/max clamp in `kn`" but never proved no per-frame code touches
  `.pa`. Now proven verbatim from the port's shipped src/Runtime.js.
  The object factory switch reads `case 7: k = new aa` — type 7
  (Counter, proven from the .mfa 11:35 run) instantiates class `aa`,
  whose `handle()` is just `this.D.handle(); this.b.L &&
  (this.b.L = !1)` — it never reads or writes `pa`. The only clamp is
  `kn(a)` (`a < nb -> nb, a > Kc -> Kc`), called ONLY by the
  add/subtract actions (CG/DG) and set-min/max (gP/fP) — all game-event
  actions, never per-frame. So a bridge write of `Freddy counter` = 80
  or `force turn` = 1 persists until a game event itself consumes it
  (g589 / the black-flash arm), exactly as the sim models. The two
  `handle()` variants that DO overwrite `pa` every frame from a global
  value/string (`cA()[Zk-1]` / `Yz()[Zk-1]`) belong to classes `md`
  (factory case 5) and `nd` (case 6) — different object types, not
  counters; `cA()`/`Yz()` resolve to the global values/strings arrays.
  No bridge change.
- Second check — NAME CASE, BYTE-EXACT: all 12 bridge names re-found
  as exact UTF-16LE strings inside the night-frame range
  546,145,080–546,170,635, with the bridge's exact casing ('foxy'
  lowercase, 'Bonnie'/'Chica'/'Fredbear' capitalised). The apparent
  case-variant hits were prefixes of longer names, not duplicates:
  'Foxy' = 'Foxy AI' (546,157,120), 'bonnie' = 'bonnie hide'
  (546,145,841), 'chica' = 'chica danger' (546,163,377), 'fredbear' =
  'fredbear scare' (546,149,877). The 418-pair inventory confirms
  each bridge name is exactly one object ('foxy' 546,156,246,
  'Bonnie' 546,156,461, 'Chica' 546,156,680, 'Fredbear' 546,156,897),
  so probe()'s exact-match lookup has no duplicate-name ambiguity.
  No bridge change.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
  Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~11:50 EST
- Repo HEAD 741e5088 (11:35 run's own MAP.md commit, "force turn is a
  Counter, object-type proof"); nothing new from Ralph.
- New substantive check — MOVE ATOMICITY PROVEN: the v2.5 park fix
  silently assumed no game frame can run between the park write and
  the AV7 / force-turn writes (g447 wipes Bonnie AV7 every frame she
  is not in a hall, so a frame landing mid-move would fizzle the
  attack). Now proven impossible, verbatim from the port's shipped
  src/Runtime.js: the ONLY frame driver is `function Ua(){
  ma.Pc.Oo()}` — scheduled solely via `window.requestAnimationFrame(
  Ua)` (fallback `window.setTimeout(Ua, ...)`, kicked off by `ps()`
  with `setTimeout(Ua.bind(this),20)`), and `Oo()` runs the event
  step (`Uh.step()`) + movement (`G.th()`) on that same call. Zero
  occurrences of "Worker" in Runtime.js — no Web Worker ever touches
  game state. The bridge side is fully synchronous too: radar.js /
  radar-bridge.js contain no setTimeout/await/Promise/rAF, and
  move() (radar-bridge.js:411) is straight-line code — normalize,
  guards, park setPosition, tag setAV, applyWrite steps via forEach —
  with no yielding boundary. JS run-to-completion therefore puts the
  whole drop (park + tag + force turn) between two game frames; no
  frame can ever observe a half-applied move. No bridge change.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
  Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~11:35 EST
- Repo HEAD e556af24 (11:20 run's own MAP.md commit — MAP.md's "still
  6fe542a4" note was stale; corrected here); nothing new from Ralph.
- New substantive check — OBJECT-TYPE PROOF: `force turn` IS a Counter
  in the .mfa. Read raw bytes around the night-frame object-definition
  names: the 4-byte field 12 bytes before each UTF-16 name is the
  Fusion object type — 7 for `Freddy counter` (546,151,801) and
  `force turn` (546,153,304), 2 for Bonnie, Chica, foxy, Fredbear,
  `in closet`, `on bed`. Type 7 = Counter, 2 = Active in Fusion's
  enumeration. Alignment confirmed by the name-length byte just before
  each name (0e=14 'Freddy counter', 0a=10 'force turn', 09 'in closet',
  06 'on bed'/'Bonnie', 04 'foxy', 05 'Chica', 08 'Fredbear' — all
  exact), and the post-name chunk tag splits the same way (`16 04`
  for the two counters vs `2d 08` for the six actives). Second copies
  at ~546,259,xxx are event-parameter records, not object definitions,
  but both carry a `01 00 07 00` marker before the name — independent
  corroboration that both are Counter references in event actions.
  This closes the last field-path doubt: the bridge's setCounter(
  'force turn') writes `obj.pa`, the correct field for a Counter, and
  setAV on 'in closet' is correct for an Active. No bridge change.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
  Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~11:20 EST
- Repo HEAD still 6fe542a4 (11:05 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — MID-TURN DROP HOLE CLOSED + FORCE-TURN VALUE
  SEMANTICS: read stepForcedTurn (g589), stepBedTurn/resolveBedTurn, and
  the frame step order verbatim from the solver sim. g589 consumes
  `force turn` even mid-turn, which looked like a hole — but the sim's
  frame order runs stepBedTurn (turn countdown + resolveBedTurn at 0)
  BEFORE stepForcedTurn, and `turning` is set only by beginBedTurn, so
  a drop landing mid-turn still kills at the CURRENT turn's finish
  (resolveBedTurn reads the bridge's just-set AV7 / `foxy got you` /
  g374 clean exit arming fredcheck for Fredbear g558/g560). Idle drop
  → forced turn begins, kill at its finish. Proven by a new frame-order
  harness (scratch/test-midturn-drop.js, local only): 11/11 PASS
  (Bonnie/Chica/Foxy/Fredbear idle + mid-turn + turn-ending-next-frame,
  plus a no-flags control that kills nobody). Also verified: every game
  write to `force turn` is `= 1`, never an increment, and the consumer
  is truthy (`if (this.forceTurn)`), never `=== 1` — so the bridge's
  `= 1` is exactly the game's own value, no stale-accumulation risk,
  and the flag is zeroed on consumption. No bridge change.
- Harnesses re-run, all green: E2E 42/42, sequential 27/27, population
  19/19, robustness 19/19, mid-turn 11/11. Total 118/118, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~11:05 EST
- Repo HEAD d05384e9 (10:50 run's own commits); nothing new from Ralph.
- New substantive step — BUGFIX (v2.6): Foxy bedroom attack now ALSO
  sets `force turn` = 1. Read verbatim from the solver sim: AV2 = 10
  alone only sets `foxy got you` (g282/g283, re-derived every frame);
  the kill then waits for the player's next move — g439 raises the
  forced turn only when the player is at the bed, g101–g103 kill on
  arrival at any non-hub station. A player camped at a door could stand
  still and never trigger it (only other exits: the ~1 s closet-shut
  bleed g273, already documented, and whatever the other animatronics
  do). g589's forced turn fires "from anywhere" (stepForcedTurn:
  forceTurn + turning === 0 begins the bed turn) and resolveBedTurn
  reads `foxy got you` at the turn's finish (g438), so the added write
  makes the Foxy bedroom kill immediate and unconditional — same
  one-write shape as the other four attacks. No park step needed for
  Foxy (unchanged: no AV2 clear exists).
- Second verification — FREDDY RISING-EDGE HOLE CLOSED: counter = 80
  has no already->=80 hole. BLACK_FLASH armAt = 80, framesMin = 50,
  framesRandom = 100 (fnaf4.ts:196-198); if the counter is already
  >= 80 the black flash is already burning or already resolved (player
  dead); the only defuse (g465) needs the counter < 80, which resets
  counterWas80, so setting 80 always re-arms. No bridge change for
  Freddy.
- Harnesses re-run, all green: E2E 42/42 (was 41, +1 Foxy force-turn
  check), sequential 27/27 (was 26, +1; Bonnie step-6 force-turn
  assertion re-armed first since Foxy's v2.6 write now precedes it),
  population 19/19 (Foxy bedroom now changes exactly 2 objects:
  foxy + force turn), robustness 19/19. Total 107/107, 0 FAIL.
  (The two FAIL lines in the robustness log are expected probe-failure
  log text from the no-runtime/no-frame checks, not check failures.)
- Pushed to Andy-rew09/FNAF4: radar-bridge.js v2.6 + HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~10:50 EST
- Repo HEAD still 347fa669 (10:35 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — RESIDUAL AI-ROLL RISK CORRECTED TO ZERO +
  FOXY BLEED QUANTIFIED: read the pulse-consumption code verbatim
  (sim-fnaf4.ts:435-480, 604-660) and g447's exact condition. The
  10:35 run's "low probability, nonzero" AI-roll risk during the
  40-frame turn is wrong. Bonnie/Chica: a passed roll at nearL can
  only fire the 10 s retreat tick (g295/g301) to farL, and at farL a
  pulse moves them back to nearL (g294/g300) — no roll path out of the
  halls exists; g447 clears only when NOT nearL AND NOT farL, so AV7
  survives even a mid-turn retreat. The only hall exits (flash
  g68/g84, door dismiss g342) need the player at a door, impossible
  mid bed-turn. Fredbear: the roll action is hard-gated on position
  (fbPulse false when on bed/closet/hall, sim-fnaf4.ts:613-616), same
  gates on the g639-g642 teleport coin — parked on the bed, no roll
  can move him. Net: the bedroom attack is GUARANTEED against AI
  interference during the turn; only the player's own hall-flash /
  bed-view inputs can counter it (turn animation likely locks those).
  Chica immune as before. Side note: fnaf4.ts lists `in closet AV5
  <> 2` as a Bonnie/Chica roll gate, but the sim's implemented gate is
  listening/door-shut/interlock only — conclusion holds under either
  reading. Foxy bleed quantified: foxyDecay Every(1000) = exactly 1
  AV2 per 1000 ms while atCloset && closetShut, so at most one tick
  can land in the 667 ms turn, ~67% tick-phase chance only if the
  player is already holding the closet shut at drop time, 0%
  otherwise. No bridge change.
- Harnesses re-run, all green: E2E 41/41, sequential 26/26, population
  19/19, robustness 19/19. Total 105/105, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~10:35 EST
- Repo HEAD still ce0cf4f5 (10:20 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — KILL-RESOLUTION PATH VERIFIED + COUNTER-PLAY
  CORRECTION: read `resolveBedTurn()` (sim-fnaf4.ts:289-298) and
  `beginBedTurn()` verbatim. The kill flags are read only when the turn
  FINISHES, not at drop time: bonnieAV7 -> die('bonnie-bedroom'),
  chicaAV7 -> die('chica-bedroom'), foxyGotYou -> die('foxy'), else
  g374 clean exit arms `fredcheck = 1`; Fredbear's kill then resolves
  one frame later in stepFredbear g558/g560 (`fbAv6 >= fredcheckAt`
  = 10, fnaf4.ts:297). Turn length: TURN_MS = WALK_MS.fromBed = 667 ms
  -> 40 frames at 60 fps (sim notes this is a lower bound — animation
  length, not control readiness — so the real window may be longer).
  CORRECTION to the 10:20 run: the Bonnie and Fredbear counter-play
  windows are NOT one frame. stepBedroom/stepFredbear run every frame
  of the 40-frame turn, so g485 clears Bonnie AV7 on ANY flashed frame
  and a bed view on ANY frame bounces Fredbear off the bed (g526/g527)
  with g554/g555 clearing AV6 the next frame. Practical caveat: the
  real game's turn animation likely locks flashlight input, which
  would shrink the usable window toward the first frame — untestable
  statically, flagged for the live play-test. New residual risk: an AI
  roll (g284/g285, every 5 s vs Random(20)) during the 40-frame turn
  could walk Bonnie off nearL / Fredbear off the bed and clear the
  flag — low probability, nonzero. Chica immune (no AV7 clear exists
  anywhere). No bridge change: park + flag + force turn in one
  synchronous write is still the best possible play; the Foxy ~1 s
  window and Freddy g465 defuse stand as documented.
- Harnesses re-run, all green: E2E 41/41, sequential 26/26, population
  19/19, robustness 19/19. Total 105/105, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~10:20 EST
- Repo HEAD 14dbab0f (10:05 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — V2.5 CITATIONS VERIFIED VERBATIM + COUNTER-PLAY
  WINDOWS: every group cited for the v2.5 park fix re-checked word-for-word
  against the local solver copy (reference-fnaf-solver/fnaf4.ts +
  sim-fnaf4.ts): g447, g478, g485/g481, g554/g555, g556/g557, g558, g374,
  g375/g376, g589, g590/g591, g282/g283, g464/g465/g467/g468/g469,
  g101–g103, g438, g439, g397/g401. All match; no citation error.
  Found three genuine counter-play windows (game's own rules, no bridge
  bug, no code change): (1) Chica's AV7 is UN-WIPEABLE — written in
  exactly 3 places in the sim (init, g480 set, bed-turn kill read);
  g478/g481 clear only her AV6, so her bedroom attack can't be countered
  by hall views — most robust of the three. (2) Bonnie one-frame window:
  stepBedroom runs before stepForcedTurn, so flashing the left hall in
  the exact frame after the drop lets g485 clear AV7 before g589's turn
  begins (g374 clean exit). (3) Fredbear one-frame window: viewing the
  bed at drag time lets g526/g527 bounce him off the bed, then g554/g555
  clears AV6 before the fredcheck. (4) Foxy ~1 s window: holding the
  closet shut at drag time bleeds AV2 10→9 via g273 before any arrival
  (g101–g103) or bed-turn (g438); no per-frame kill while parked at hub.
  Freddy's g465 defuse caveat already documented, re-confirmed verbatim.
- Harnesses re-run, all green: E2E 41/41, sequential 26/26, population
  19/19, robustness 19/19. Total 105/105, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~10:05 EST
- Repo HEAD 7a368a37 (09:50 run's own MAP.md commit); nothing new from Ralph.
- New substantive step — AI-FIGHTBACK ANSWERED + BUGFIX (v2.5): the
  solver model (ppvaz/fnaf-solver sim, mobile v2.0.4 event dump) proves
  nothing re-asserts sprite position per frame — zone advances happen
  only on a passed AI roll (g284/g285, every 5 s vs Random(20)) or the
  10 s retreat tick at hall-near (g295/g301). A poke lasts until the
  next successful roll (~5–10 s), same as the FNAF 2 hack. But it also
  exposed a real bedroom-attack hole: g447 clears Bonnie AV6+AV7 every
  frame while she is not in a hall, and g554/g555 clear Fredbear AV6
  while he is not on bed/in closet — the v2.4 attack (flag + force
  turn only) would fizzle if the animatronic's zone was elsewhere.
  v2.5 parks the sprite first: Bonnie -> left hall near + AV5=2,
  Chica -> right hall near + AV5=2, Fredbear/Nightmare -> on bed — the
  exact pre-kill state the game's own events produce. Foxy/Freddy need
  no park (AV2-derived flag / counter rising-edge arm). Park gated
  like v2.4: failed position write aborts the whole attack.
- Harnesses re-run, all green: E2E 41/41 (was 35, +6 park checks),
  sequential 26/26 (was 22, +4), population 19/19, robustness 19/19
  (was 12, +6 new gating checks: bedroom with missing animatronic /
  missing park anchor both clean no-ops). Total 105/105, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: radar-bridge.js v2.5 + HOOK.md + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~09:50 EST
- Repo HEAD a49809bd (09:35 run's own MAP.md commit); nothing new from Ralph.
- New substantive step — SEQUENTIAL-MOVE HARNESS (scratch/test-sequential-moves.js):
  the E2E harness only ever tested single isolated drags, so a stale-tag /
  double-attack / non-idempotent bug between consecutive drags would have
  slipped through. New harness drives the REAL radar.js + radar-bridge.js
  through a full multi-drag session: 22/22 PASS, 0 FAIL, no bug found, no
  bridge change needed. Proven: Bonnie left-hall -> left-door transitions
  AV5 1 -> 2 with position updating (250,150 -> 300,150); repeating the
  same drag is idempotent and still returns true; Foxy closet -> bedroom
  transitions AV2 5 -> 10 without moving her position; Chica closet -> bed
  are position-only and leave the shared AV5 tag untouched (stays 2);
  Freddy bedroom twice leaves the counter at 80 (no attack stacking);
  Bonnie bedroom while parked at left-door fires the attack (AV7=1 +
  force turn=1) and her position stays at the door anchor; full-session
  snapshot shows Fredbear/anchors untouched.
- Second check — DOUBLE-LOAD / DUPLICATE-LISTENER CLOSED: index.html
  calls wedone() exactly once, at the end of the boot promise chain
  (:337), with no re-entry path (the `.selection` div is just the
  loading screen, hidden at :275). The bridge script is appended once
  per page load, so `window.addEventListener('fnaf4-radar-move', ...)`
  can never double-register and one drop can never fire move() twice.
  No guard needed. (Bridge reads `window.__fnaf4Runtime` dynamically,
  so even a hypothetical re-load would act on the current runtime.)
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS) + robustness (12/12 PASS).
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~09:35 EST
- Repo HEAD still 4778afaa (09:20 run's own MAP.md commit); nothing new from Ralph.
- New substantive step — MISSING-OBJECT ROBUSTNESS + BUGFIX (v2.4):
  new harness scratch/test-robustness-missing-objects.js drives the REAL
  radar.js + radar-bridge.js against a frame where Bonnie's live object is
  ABSENT but the `in closet` tag object and all anchors are present.
  Found a real desync bug in v2.3: a Bonnie left-door drag still set
  `in closet` AV5 = 2 even though Bonnie never moved (position write
  failed, tag write fired anyway) — the game's door/flash logic would
  then treat Bonnie as at the door while her sprite stayed put. Fix:
  move() now returns false with NO side effects when setPosition()
  fails; the hall tag (Bonnie/Chica) and Foxy closet AV2 only fire
  after a successful position write. Foxy's AV2 already self-guarded
  (targets foxy itself) — gated the same way for symmetry.
  Robustness harness 12/12 PASS: missing animatronic (tag unchanged),
  missing anchor (clean no-op, no throw), no runtime (move false +
  probe {ok:false, reason:'no-runtime'}), no frame (move false + probe
  {ok:false, reason:'no-frame'}), missing Foxy closet (nothing changes).
  Present-Chica control still moves + tags correctly (no regression).
- Second check — PLUSHTRAP / NIGHTMARE offsets in the .mfa: every
  'plushtrap' string sits at 546,280,390–546,475,693 and 'Nightmare' at
  546,344,707 — all far outside the night frame (546,145,080–
  546,170,635), next to 'Fun with Plushtrap' / 'intro to plushtrap' /
  'all nightmare' menu strings. Confirms Plushtrap is minigame-frame
  only (bridge no-op correct) and Nightmare shares Fredbear's night
  path (bridge routing correct).
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS) + robustness (12/12 PASS). Two harness version
  assertions bumped v2.3 -> v2.4 (harness-only, bridge untouched by
  those edits).
- Pushed to Andy-rew09/FNAF4: radar-bridge.js v2.4 + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~09:20 EST
- Repo HEAD still a386c37f (09:05 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — HARNESS STUB FIDELITY AUDIT: every field/method
  radar-bridge.js touches was re-verified verbatim against the port's shipped
  src/Runtime.js, and the E2E harness stub was checked against the same
  source — the 35/35 PASS is not resting on invented shapes: `Ca.prototype`
  `Dq(a){return a<this.Sa.length?this.Sa[a]:0}` (stub identical);
  `nk(a){return this.wc[this.Qh[a]]}` + chunk 17477 `wc[b].Qv=a.Lb()` (name
  path exact); `G.yb` incremented on object creation (`H[m]=k; yb++`, live
  count, as probe() reports it); `b.L=!0` (49+ sites) and `A.P=!0` (27+
  sites) match the stub's b/A shapes. `Ca.BC` re-confirmed verbatim:
  `BC(a,b){a>this.S.Sa.length&&this.Ki(a+10);this.Sa[a]=b}` — reads
  `this.S.Sa` on a Ca with no `.S`, so it would throw; the bridge's
  direct-Sa-write dodge is still correct.
- Two stub divergences found, neither affecting results: (1) stub `Ki`
  grows Sa by pushing zeros, but real `Ki(a){if(a>=this.Sa.length){for(b=0;
  b<a;b++)this.Sa[b]=0}}` would ZERO Sa[0..a-1] if it ever fired — it
  cannot fire for the bridge, since every Ca allocates Sa of length
  Ca.SF=26 and the bridge's highest slot is 7; the Ki call in setAV is
  unreachable dead-code protection in practice. (2) stub sets G.yb ==
  H.length; real yb is live count <= H.length (null slots possible) —
  probe() reports both separately and liveObjects() skips nulls, so no
  impact.
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS).
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~09:05 EST
- Repo HEAD still a5ff5a1f (08:50 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — NIGHT-FRAME OFFSET PROOF: all 12 bridge names +
  all 4 hall anchors verified by OFFSET inside the claimed night-frame
  range 546,145,080–546,170,635 in object-name-movement-pairs.txt, not
  just "present somewhere in the .mfa" (the exact class of bug the v2.2
  fix caught for Nightmare Freddy): Bonnie 546,156,461; Chica 546,156,680;
  foxy 546,156,246; Fredbear 546,156,897; Freddy counter 546,151,801;
  force turn 546,153,304; in closet 546,154,400; on bed 546,154,625;
  left hall far 546,155,306; right hall far 546,155,539; left hall near
  546,155,774; right hall near 546,156,009. The range also holds the
  night-gameplay context ('Chica hide', 'foxy bite', 'force Bonnie/Chica',
  'viewing left/right hall'), confirming it is the night frame.
- 'Nightmare Freddy' offset re-confirmed verbatim: 546,334,401, in the
  challenge-menu frame region (with Nightmare Bonnie/Chica/Foxy/Fredbear
  at 546,334,535–546,334,931) — outside the night frame, so the v2.2
  Freddy-counter routing still holds.
- Caveat found: mfa-inspection/night-frame-objects.txt (21 lines, offsets
  spanning 546,106,198–546,457,130, menu-ish objects like 'Fun with
  Plushtrap' / 'PRESS ENTER') is NOT a night-frame slice — do not rely on
  it; the 418-pair inventory + strings-utf16.txt offsets are authoritative.
  The four hall anchors also repeat at ~546,260,xxx (a second frame copy);
  harmless — the bridge looks up live objects by name at runtime.
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS).
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~08:50 EST
- Repo HEAD 0ef0dfc2 (08:35 run's own commit); nothing new from Ralph.
- New substantive check — DOM DROP CHAIN verified at source level, no
  gap found: radar.js builds the `.spot` drop zones itself in
  buildRadar() (LOCATIONS.forEach, dataset.location = the 7 ids), so
  drops do NOT depend on any zone IDs in index.html — the E2E harness
  bypassing the DOM hid nothing. Stacking: panel `#fnaf4-radar` is
  `position: fixed; z-index: 9999` vs canvas/`.selection` at z-index 1,
  so elementFromPoint() over a spot returns the spot (ghost is
  z-index 10000 + pointer-events:none, can't intercept). spotAt()
  `.closest('.spot')` only fires on an actual spot — dropping between
  spots is a deliberate no-op. touch-action:none + pointer capture
  listeners are in place for touch drags.
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS). No headless browser locally (no chromium/puppeteer),
  so no live load test — and a local load would need the 357MB
  resources parts re-downloaded, against Ralph's no-download rule.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~08:35 EST
- Repo HEAD still ac315dac (08:20 run's own MAP.md commit); nothing new from Ralph.
- New substantive check — COUNTER/AV WRITES NEED NO DIRTY FLAG: grepped all
  19 `b.Pa` occurrences in the port's shipped src/Runtime.js. `b.Pa` (on the
  movement record `b`) is set ONLY by position/animation setters (bc/cc and
  frame changes) and consumed ONLY by the movement step
  (`Wa.move`: `this.a.b.Pa && (this.a.b.Pa = !1, this.a.c.Gf(this.a))` —
  "position changed, run the collision pass"). It is a different field from
  the counter value `obj.pa` (lowercase, on the object itself), which the
  `Pc` counter expression and the `Cc` AV expression read live every frame.
  So bridge setCounter() (writes `rec.pa`, sets only `b.L`) and setAV()
  (writes `Sa[slot]`) are correct to skip `b.Pa` — no flag is needed for a
  counter/AV value to take effect, and setPosition() is the only write
  that needs it, which it already sets. Also confirmed: Wa.bc sets `b.Pa`
  unconditionally (outside the `u != a` guard), and the bridge sets all
  three flags unconditionally too — matches exactly.
- Re-ran syntax checks + E2E harness (35/35 PASS) + population probe
  (19/19 PASS).
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~08:20 EST
- Repo HEAD still 7ae46bd9 (08:05 run); nothing new from Ralph.
- New substantive step — POPULATION PROBE TEST (scratch/test-population-probe.js,
  local only): the real radar.js + radar-bridge.js run against a stubbed
  runtime holding ALL 418 objects from the .mfa night-frame inventory
  (not just the 12 the bridge needs), plus hostile extras (2 null slots,
  1 Se-less object). 19/19 PASS, 0 FAIL. probe() finds all 12 bridge
  names exactly once each in the crowd (they're also unique across the
  whole inventory — 1 hit each in the 418-pair file, so no duplicate-name
  ambiguity even across frames); liveObjects() groups duplicates
  correctly (15x 'Active', 22x 'Movement #0', 271 distinct names);
  Bonnie right-door move changed exactly 2 objects (Bonnie + `in closet`
  AV5 tag) out of 421, Foxy bedroom changed exactly 1. probe() does not
  throw on counters/strings with no AV array. Two harness bugs found and
  fixed along the way (inventory lines vary: some lack the [Type]
  bracket; counter pa override wasn't applied) — bridge code untouched,
  no bridge change needed.
- Re-ran syntax checks + E2E harness: still 35/35 PASS.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~08:05 EST
- Repo HEAD still f5935ad2 (07:50 run); nothing new from Ralph.
- New substantive step — E2E harness extended to the FULL move matrix:
  was 19 checks, now 35/35 PASS, 0 FAIL. New coverage through the real
  drop path (window.FNAF4Radar.moveAnimatronic): Chica bedroom (AV7=1 +
  force turn=1), Foxy bedroom (AV2=10), Nightmare bedroom (Fredbear AV6=10
  + force turn=1), short-name alias drop ('fredbear' -> bedroom, AV6=10),
  Freddy left-door no-op (counter stays 80), Plushtrap left-door no-op,
  Chica left-hall (far tag AV5=1), Bonnie right-door (right anchor 600,150
  + AV5=2), unknown animatronic + unknown destination no-ops. Every
  animatronic's bedroom attack and every destination class is now covered
  end to end; no bug found, no bridge change needed. Harness stays local
  (scratch/), not pushed.
- Re-ran syntax checks: OK.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~07:50 EST
- Repo HEAD still 7e54fa6e (07:35 run); nothing new from Ralph.
- New substantive check — FULL DROP CHAIN verified at source level, no
  gap found: radar.js moveAnimatronic() builds {animatronic: display
  name, location: id, time} and dispatches CustomEvent('fnaf4-radar-move')
  on window; bridge onRadarMove() reads ev.detail (fallback
  window.__fnaf4RadarMove), requires d.animatronic && d.location, calls
  move(); move() line 346 normalizes FIRST via normalizeName() before
  the bedroom branch; NAME_ALIASES covers all 7 tiles (display + short
  forms); radar.css .ghost has pointer-events:none so the drag ghost
  cannot intercept spotAt()'s elementFromPoint (also offset +12/-14);
  load wiring: radar.css index.html:9, radar.js :147 (end of body),
  bridge injected in wedone() after Runtime.js onload (:271) — both
  attach to window, drops only happen after user interaction, so order
  is safe. (Drops before bridge loads would be lost, but no night exists
  before game selection, so no real gap.)
- Re-ran syntax checks + E2E harness: still 19/19 PASS, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~07:35 EST
- Repo HEAD still 4a36d146 (07:20 run); nothing new from Ralph.
- New substantive check — v2.3 CLAIM VERIFIED VERBATIM against the port's
  shipped src/Runtime.js (hidden_files/Runtime.js): `Wa.prototype` (line
  628) `bc(a){this.a.u!=a&&(this.a.u=a,this.a.A.P=!0,this.a.b.L=!0);
  this.a.b.Pa=!0}` and `cc` identical for `o` — exactly the fields
  bridge setPosition() writes (u/o + b.L + b.Pa + A.P), so the poke is
  byte-equivalent to the game's own Set-Position action, not just
  asserted. `Ea.prototype.Y` (line 630) `case 0: this.ga=new Wa` and the
  `-1`/type-14 fallback also `new Wa` — movement type 0 → Wa confirmed.
  `Wa.move` never writes u/o (only clears Pa + calls Gf). `Gf` (line 254)
  starts `a.A.P=!1` then runs collision queries off the NEW u/o
  (`qw(a.u-a.ha, a.o-a.ia, ...)`), so the poke's A.P flag is consumed by
  the next frame's collision pass at the new position. No fix needed —
  bridge v2.3 already matches the engine exactly.
- Re-ran syntax checks + E2E harness: still 19/19 PASS, 0 FAIL.
- Pushed to Andy-rew09/FNAF4: MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~07:20 EST
- Repo HEAD still 3abab130 (07:05 run); nothing new from Ralph.
- New substantive check — POSITION PERSISTENCE PROVEN: all animatronic/
  anchor objects in the night frame are Movement #0 in the .mfa (418-pair
  inventory; only 'leaf' #4, 'wipe'/'tear'/'foxscare'/'bully2'/'bullies
  carry' #5 differ). In the port's Runtime.js, movement type 0 = `Wa`
  (static movement, Ea.Y switch case 0; also the no-movement fallback).
  Wa.move() never writes u/o — it only clears the dirty flag and calls
  Gf() — so a poked position is NOT overwritten by the per-frame movement
  step. The last persistence doubt is closed.
- FIX (v2.3): Wa.bc/cc (the engine's own Set-Position path for static
  objects) also set `obj.A.P = true` — the movement manager's "moved
  this frame" flag, read by the collision pass and reset by Gf().
  setPosition() previously skipped it. v2.3 now sets rec.A.P when a
  movement manager exists, so the poke is byte-equivalent to the game's
  own Set-Position action (u/o + b.L/b.Pa + A.P).
- E2E harness now 19/19 PASS (new check: Bonnie A.P set on move; stub
  objects carry A:{P:false}). Syntax checks OK.
- Pushed to Andy-rew09/FNAF4: radar-bridge.js v2.3 + MAP.md.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~07:05 EST
- Repo HEAD still b0fb80e5 (06:50 run); nothing new from Ralph.
- New substantive check: bridge ANCHORS + HALL_TAG + ATTACKS values
  cross-checked line-by-line against HOOK.md's per-destination tables
  (rows 219–224, bedroom table 249–254) — all match exactly: anchors
  left/right hall near/far, in closet, on bed; AV5 = 2 near / 1 far;
  bedroom attacks Freddy counter 80, Bonnie/Chica AV7=1 + force turn=1,
  Foxy AV2=10, Fredbear/Nightmare AV6=10 + force turn=1; Foxy closet
  AV2=5; closet/bed position-only for Bonnie/Chica (no AV5 tag).
  move() copies the anchor object's live u/o, as the tables require.
  No divergence found.
- Re-ran syntax checks + E2E harness: still 18/18 PASS, 0 FAIL.
- No static verification gap remains. Still blocked on: live play-test —
  Ralph runs `__fnaf4RadarBridge.probe()` in the console on a night
  frame, pastes the report, then drags a tile. Not a permanent block;
  cron keeps running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~06:50 EST
- Repo HEAD eea67172 = the 06:35 run's own MAP.md commit (parent 4dc0fe27);
  nothing new from Ralph. Local == remote verified on all 7 files (git
  blob SHAs match exactly).
- New substantive check: PLAYTEST.md cross-checked line-by-line against
  the actual bridge code — all claims accurate, no fix needed:
  probe() logs `PROBE REPORT (copy this): ` + JSON report; the
  `PROBE FAILED: window.__fnaf4Runtime is not set` prefix matches;
  index.html:269 sets `window.__fnaf4Runtime` before the bridge inject
  at :271, so the failure case shouldn't trigger on a normal load;
  probe()'s name list covers every object PLAYTEST names (Bonnie, Chica,
  foxy, Fredbear, `in closet`, `on bed`, hall near/far anchors, `Freddy
  counter`, `force turn`); log() prepends `[radar-bridge]` so the
  `[radar-bridge] move ...` line is real; Freddy bedroom attack =
  Freddy counter 80, as PLAYTEST says.
- Re-ran syntax checks + E2E harness: still 18/18 PASS.
- No static verification gap remains. Still blocked on: live play-test —
  Ralph runs `__fnaf4RadarBridge.probe()` in the console on a night
  frame, pastes the report, then drags a tile. Not a permanent block;
  cron keeps running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~06:35 EST
- Repo HEAD still 4dc0fe27 (06:20 run); nothing new from Ralph. Local ==
  remote verified on all 7 files (sha1 match on every file).
- New substantive check: all 12 names radar-bridge.js references
  (Bonnie, Chica, foxy, Fredbear, Freddy counter, force turn, in closet,
  on bed, left/right hall near/far) re-verified against the 418-pair
  night-frame inventory — exactly 1 hit each. 'Nightmare Freddy' still
  0 hits in the night frame, confirming the v2.2 fix holds.
- Re-ran syntax checks + E2E harness: still 18/18 PASS.
- No static verification gap remains. Still blocked on: live play-test —
  Ralph runs `__fnaf4RadarBridge.probe()` in the console on a night
  frame, pastes the report, then drags a tile. Not a permanent block;
  cron keeps running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~06:20 EST
- Repo HEAD still 9f145ae0 (06:05 run); nothing new from Ralph. Local ==
  remote verified on all 7 files (git blob SHAs match exactly).
- Re-ran syntax checks + E2E harness: still 18/18 PASS.
- No static verification gap remains. Still blocked on: live play-test —
  Ralph runs `__fnaf4RadarBridge.probe()` in the console on a night
  frame, pastes the report, then drags a tile. Not a permanent block;
  cron keeps running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~06:05 EST
- Repo HEAD still cabff8ba (05:50 run); nothing new from Ralph. Local ==
  remote verified (HEAD matches).
- New substantive check: index.html actually loads radar-bridge.js —
  confirmed, dynamic injection in `wedone()` after Runtime.js onload
  (lines 270–272), unconditional, so the bridge is present on every
  frame including nights. Full chain now verified end to end: radar.js
  (static, line 147) -> drop event -> radar-bridge.js -> listener (line
  385) -> live-object writes. No wiring gap remains.
- Re-ran syntax checks + E2E harness: still 18/18 PASS.
- Still blocked on: live play-test — Ralph runs
  `__fnaf4RadarBridge.probe()` in the console on a night frame, pastes
  the report, then drags a tile. Not a permanent block; cron keeps
  running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~05:50 EST
- Repo HEAD still 4aa46e7f (05:35 run); nothing new from Ralph. Local ==
  remote verified on all 7 files (git blob SHAs match).
- New substantive check: repo tree via API — all 20
  src/resources.zip.part1–20 present (parts 1–19 = 17,839,523 B, part20 =
  17,839,518 B, ~357 MB total), matching index.html's mergeFiles(1–20).
  PLAYTEST.md's local-clone path is valid from a fresh clone. Also
  re-ran syntax checks + E2E harness: still 18/18 PASS.
- No static verification gap remains. Still blocked on: live play-test —
  Ralph runs `__fnaf4RadarBridge.probe()` in the console on a night
  frame, pastes the report, then drags a tile. Not a permanent block;
  cron keeps running. Ralph is asleep; no message sent.

## Status 2026-11-29 ~05:35 EST
- Repo HEAD still 96f45b8a (05:20 run); nothing new from Ralph. Local ==
  remote verified on all 6 files (git blob SHAs match).
- Bridge re-checked against HOOK.md's per-destination tables: matches
  exactly — closet/bed for Bonnie/Chica are position-only by design
  ("visual only; no closet state"), Foxy closet AV2=5, hall tags AV5
  1 far / 2 near, bedroom attacks per table. No divergence found.
- New deliverable: PLAYTEST.md — exact steps for Ralph to run the port
  locally (python http.server, not file://), run probe() on a night,
  paste the report, and drag Bonnie to Left Door + Freddy to Bedroom.
  Pushed to repo. This is the last static step available: everything
  verifiable without a live night is now verified.
- GITHUB PAGES BLOCKED BY PLAN: tried to enable Pages on Andy-rew09/FNAF4
  (goal says hosted on GitHub Pages) — API returned 422 "Your current plan
  does not support GitHub Pages for this repository." Private-repo Pages
  needs GitHub Pro; free plan only hosts public repos. So no Pages URL
  without a Pro upgrade (or making the repo public — not advisable, it's a
  decompiled game). Live play-test stays local-clone-only; a cloud-browser
  test is not possible via Pages either. Local == remote verified on all
  6 files (blob SHAs match), repo HEAD still 1f3f028d — nothing new from Ralph.
- Radar.js destination keys re-verified against bridge ANCHORS + bedroom
  attack: all 7 match (left-door, right-door, closet, bed, left-hall,
  right-hall, bedroom). No wiring gap left to find statically.
- E2E HARNESS 18/18 PASS (scratch/test-e2e-radar-bridge.js): loads the REAL
  radar.js + radar-bridge.js in a stubbed browser, simulates a real drop via
  window.FNAF4Radar.moveAnimatronic(). Proves the full path the v2.1/v2.2
  harnesses never covered (they called move() directly): drop ->
  CustomEvent('fnaf4-radar-move') -> bridge listener -> live-object writes.
  Bonnie left-door (pos + AV5=2 + dirty flags), Foxy closet (pos + AV2=5),
  Freddy bedroom (counter=80), Bonnie bedroom (AV7=1 + force turn=1),
  Nightmare drives Fredbear, Plushtrap bedroom no-op, Chica bed, probe()
  finds all 12 names. Still UNTESTED live: needs Ralph to run probe() on a
  night frame, then drag a tile. Harness stays local (scratch/), not pushed.
- BUGFIX (v2.2): bridge assumed a `Nightmare Freddy` live object on the
  night frame — the name occurs once in the whole .mfa, in the
  challenge-menu frame (offset 546,334,401), 0 hits in the night frame.
  Freddy's object is now null (his handle is the `Freddy counter`),
  bedroom branch moved before the no-object guard, Plushtrap bedroom
  explicitly no-ops. Harness 11/11 pass. All other bridge names verified
  present in the night-frame inventory (1 hit each). Pushed to repo.
  Still UNTESTED live: needs Ralph to run probe() on a night frame,
  then drag a tile.
- BUGFIX (v2.1): radar.js fires drops with the tile's DISPLAY name
  ('Nightmare Bonnie'), but bridge v2's move() looked up short keys
  ('bonnie') — every drag would have no-op'd. Found by cross-checking
  radar.js event payloads against move()'s lookup (no live test yet).
  v2.1 adds NAME_ALIASES normalization in move() so both forms work.
  Verified with a stubbed-runtime harness (scratch/test-bridge-v2.1.js):
  8/8 checks pass — Bonnie left-door (pos + AV5=2), Foxy closet (AV2=5),
  Freddy bedroom (counter=80), Bonnie bedroom (AV7=1 + force turn=1),
  Nightmare drives Fredbear, Plushtrap no-op, probe() report shape.
  Still UNTESTED live: needs Ralph to run probe() on a night frame,
  then drag a tile. If the poke works, the .mfa edit + Fusion Developer
  re-export block disappears entirely.
- NEW: radar-bridge.js v2 — field paths STATICALLY VERIFIED against the
  port's own shipped src/Runtime.js (Fusion HTML5 Exporter Build 291.2),
  all 16 checks pass: live objects = `app.G.H`, names =
  `app.Oc.nk(obj.Se).Qv`, position = `obj.u`/`obj.o` (proven by the
  Rc/Qc position expressions, the h.bc/h.cc Set-Position actions, and
  kd.Bb drawing the sprite at u/o), AVs = `obj.S.Sa[N]` (proven by
  Ca.prototype + the Cc AV expression), counters = `obj.pa` (Pc
  expression + save/load). Also found: `Ca.BC` (set-AV method) would
  throw — it reads `this.S.Sa` on a Ca with no `.S` — so v2 writes
  `Sa[slot]` directly like the game's own loader does. probe() is now
  deterministic (enumerates G.H, no more 30k-node scan) and reports
  per-name OI/type/x/y/AVs/counter. Syntax-checked, pushed to the repo.
  Still UNTESTED live: needs Ralph (or a future run) to run
  `__fnaf4RadarBridge.probe()` in the console on a night frame and paste
  the report, then drag a tile. If the poke works, the .mfa edit +
  Fusion Developer re-export block disappears entirely.
- The .mfa finished downloading 02:14 EST (546,476,544 bytes, valid `MFU2`
  header) and now lives at `~/workspace/fnaf4-radar-hack/mfa/FiveNights4-90.mfa`.
  (The earlier `mfa/` copy was a 2.4 KB Google Drive virus-scan warning page —
  replaced with the real file 02:23 EST. Do NOT commit the .mfa: >100MB.)
- String inspection done (`inspect_mfa.py`, plain-text only, nothing run):
  animatronic/AI/location names are UTF-16LE in the frame section at the end
  of the file. Findings written to `HOOK.md` and pushed to the repo.
- Night-frame object inventory extracted 02:20 EST (418 name+`Movement #0`
  pairs across all frames; night frame at offsets 546,145,080–546,170,635):
  AI controllers, location anchors, state counters, attack triggers — see
  HOOK.md "Night-frame object inventory".
- POSITION VARIABLES SOLVED 02:35 EST (no parser needed): the published
  reverse-engineered FNAF 4 event sheet (ppvaz/fnaf-solver, mobile v2.0.4,
  frame 03-04-level, 937 groups) gives every animatronic's location
  variable + the group numbers — Bonnie/Chica = object X/Y + `in closet`
  AV5 tag (0/1/2), Foxy = zones + AV2, Fredbear = zones + AV6,
  Freddy = `Freddy counter` meter. All object names verified present in
  OUR .mfa's night frame. mmfparser hunt closed: not on PyPI, GitHub
  search finds no repo for it (only a FNAF issue thread referencing it).
  Exact per-animatronic × destination Fusion edit now in HOOK.md
  ("Exact Fusion edit — per animatronic × destination (group-cited)").
- Remaining unknown: only the mobile-build group numbers need confirming
  in Fusion's Event Editor against the PC .mfa (names already match).
- Ralph is downloading Clickteam Fusion 2.5 Free Edition. Free can open the .mfa and view events, but CANNOT export HTML5 — that needs Developer + HTML5 exporter.
- FNAF 2 hack mechanism VERIFIED 03:40 EST from its shipped files: stock index.html + stock Runtime.js (no radar code anywhere); the hack is in-game Fusion objects/events inside resources/FNAF2HTML5.cc1 > Application.ccj (`* icon` tiles + `map` + `drop button` + `check and move` + clickteam-dragdrop movement). Confirms .mfa edit + HTML5 re-export is the only path. Deployment detail: our port's game data is src/resources.zip.part1–20 (~357 MB), merged/unzipped in-browser; after re-export the new .cch goes back into resources.zip, re-split, pushed via GitHub Desktop. See HOOK.md.
- Private repo Andy-rew09/FNAF4 has the irv77 hd_fnaf `4/` port files plus
  radar.js v2, radar.css, index.html wired to load them. Radar panel +
  hold-and-drag works in the HTML overlay.
- Ralph decompiled the game on his PC with NebulaFD (september_2026_update):
  - CTFAK 2.0 prebuilt download failed — fork Actions page has 0 workflow runs, no artifact.
  - NebulaFD downloaded to his Downloads, extracted, ran Nebula.exe.
  - CCN reader on `fnaf 4.cch` crashed: "Unable to read beyond the end of the stream" at CCNPackageData.Read line 81 — HTML5 .cch is not a standard CCN file.
  - Open File Structure reader failed with a file-lock error (stale Nebula holding the file).
  - Auto-Detect then succeeded: "Reading finished in 2.7331744 seconds", MFA Parser finished in 2.6792967 seconds.
  - Output: `FiveNights4-90.mfa` (over 100MB — too large for GitHub, do NOT commit it; GitHub Desktop warns >100MB).
  - Ralph uploaded it to Google Drive: https://drive.google.com/file/d/1qqitNV8AWKa9PseYBP08Bm1qvEWZNzBX/view?usp=sharing
  - A cloud-browser download of that .mfa finished 02:14 EST; the real file
    is now in `~/workspace/fnaf4-radar-hack/mfa/` (see status above).
- Ralph is downloading Clickteam Fusion 2.5 Free Edition. Free can open the .mfa and view events, but CANNOT export HTML5 — that needs Developer + HTML5 exporter.
- Ralph's rule (2026-11-29): for FNAF 4, Ralph uploads files himself; Muse tells him what to upload and sorts after, no Muse downloads. Do not start new downloads of game files.
- A 15-min cron `fnaf4-radar-hack-work` (goal:fnaf-4-radar-hack-port) continues this work while Ralph sleeps, and MUST disable itself once the radar drag actually moves animatronics in the port, is verified, and is uploaded — or if permanently blocked.

## How the real game hook works (still to do)
The radar overlay in this folder is clean, standalone code. It fires
`window.__fnaf4RadarMove = { animatronic, location, time }` and a
`fnaf4-radar-move` CustomEvent on drop.

To make it move animatronics in the real Clickteam HTML5 port, that event
must be wired to the game's location variable for that animatronic.
That lives in the game's .cch / decompiled .mfa events, not in the generic
Runtime.js engine. Runtime.js contains no "hack" / "radar" string — the
FNAF 2 hack is in the game data, not the engine.

Next: once FiveNights4-90.mfa is in the workspace, run `inspect_mfa.py`
(plain-text string extraction only, runs nothing) to find each Nightmare
animatronic's object name and location/movement variable in the .mfa,
then work out the exact Fusion Event Editor edit for each drag destination.
