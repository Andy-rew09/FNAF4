// radar-bridge.js — FNAF 4 radar: direct runtime poke (v2.10)
// STATUS 2026-11-29 ~13:15 EST: v2.10. TIMED PINS (Ralph's call): the
// v2.8 pin held a dragged animatronic at its destination FOREVER —
// re-asserting every 100 ms — so the AI could never move it again and
// it looked stuck there. Correct diagnosis by Ralph: the pin IS a force
// override. Now every pin expires 10 s after the drag (PIN_MS): long
// enough to be seen at the door and for the forced bed-turn to resolve
// (~667 ms), then the AI resumes and the animatronic wanders off on its
// own cycle like the FNAF 2 hack. A new drag re-pins (fresh 10 s).
// setPinDuration(ms) in the console tunes it live. Honest limit: the
// pin never changed the animatronic's zone — only its sprite + tag — so
// when a pin expires while the player is still staring at that hall,
// the game may hide it once (same reset as v2.7) until the AI's next
// roll puts it somewhere real. The tracker shows all of this live.
// STATUS 2026-11-29 ~12:51 EST: v2.9. LIVE RADAR TRACKER (Ralph asked
// for it): the panel now shows where each animatronic actually is, live.
// getLocations() reads every animatronic's live position and matches it
// to the nearest room anchor (read live each time — the anchors drift
// with the view, so a fixed lookup would lie). Freddy has no position
// object, so his tile shows his meter (Freddy counter / 80). Plushtrap
// is not in the night frame, so his tile says "minigame". The 100 ms
// pin loop dispatches a `fnaf4-radar-locations` event every 5th tick
// (~500 ms); radar.js listens and updates the small label under each
// tile. v2.8 pinning below is unchanged.
// STATUS 2026-11-29 ~12:47 EST: v2.8. LIVE BUG — a one-shot position
// poke does NOT stick. Ralph's live watch proved it: drag Bonnie to
// left-door, she holds at the anchor (813,155) for 10 s at the hub —
// but the moment he opens the door, the game clears the tag (tag5 2->0)
// and snaps her back to the hidden spot (592,-98) in the same tick.
// Root cause, from the solver model (fnaf4.ts, FORCED_DOOR): g631/g632
// DERIVE the `in closet` AV5 tag from OVERLAP with the hall markers —
// tag=1 when the character overlaps the far marker, 2 at near — and
// the game re-derives position/tag from the zone whenever the hall is
// viewed. Worse, the anchors themselves MOVE with the player's view:
// `left hall near` read (915,155), then (1089,155), then (813,155)
// across three live probes/drags. A one-time copy of the anchor's
// position is stale as soon as the view shifts, Bonnie stops overlapping
// the marker, and the game hides her again.
// Fix: PINNING. After a drag, the bridge re-applies the move every
// 100 ms (tickPins), always reading the anchor's CURRENT position, so
// Bonnie tracks the marker and keeps overlapping it — the tag stays 2
// and the game keeps treating her as at the door. Bedroom attacks pin
// their park spot the same way (left-door / right-door / bed) so the
// kill flags survive until the forced bed-turn resolves. A new drag
// replaces the pin; unpin()/clearPins() stop it. v2.7 below unchanged.
// STATUS 2026-11-29 ~12:28 EST: v2.7. LIVE BUG — the bridge looked for
// the frame at `runtime.G`, but `new Runtime()` never puts the app there.
// In src/Runtime.js, `Sd(a,b)` does `ma.Pc = new l(a,c,b)` where
// `ma` is the Runtime instance itself (`var ma=this`), so the app is
// `__fnaf4Runtime.Pc`, the frame is `Pc.G` (app.G = new h(this) on frame
// load, h.Kt() fills frame.H), and names live at `Pc.Oc.nk(Se).Qv`.
// That is why the live probe said "runtime.G.H missing" on a running
// night (1 AM, confirmed by Ralph). Fix: app() = rt.Pc || rt (fallback
// keeps the stubbed harnesses, which model the app directly, passing).
// v2.6 below is unchanged otherwise.
// STATUS 2026-11-29 ~11:05 EST: v2.6. Foxy bedroom attack now ALSO sets
// `force turn` = 1, like Bonnie/Chica/Fredbear. Reason, read verbatim
// from the solver sim (sim-fnaf4.ts): AV2=10 alone only sets
// `foxy got you` (g282/g283); the kill then waits for the player's next
// move — g439 raises the forced turn only when the player is at the bed,
// and g101-g103 kill on arrival at any non-hub station. A player camped
// at a door could stand still indefinitely and never trigger it (the
// only other exits are the ~1 s closet-shut bleed, g273, and whatever
// the other animatronics do). g589's forced turn fires "from anywhere"
// (stepForcedTurn: any forceTurn with turning===0 begins the bed turn),
// and resolveBedTurn reads `foxy got you` at the turn's finish (g438),
// so writing force turn = 1 makes the Foxy bedroom kill immediate and
// unconditional — same one-write shape as the other four attacks. No
// park step needed for Foxy (unchanged: AV2-derived flag, no clear).
// Also verified this run: Freddy counter=80's rising-edge arm has no
// already->=80 hole — if the counter is already >= 80 the black flash
// is already burning (50-149 frames, g464/g467, BLACK_FLASH armAt=80,
// framesMin=50, framesRandom=100, fnaf4.ts:196-198) or already resolved
// (player dead); the only defuse (g465) needs the counter < 80, which
// resets the edge, so a re-arm always works. Harness: E2E +1 check.
// ---------------------------------------------------------------------------
// Purpose: make a radar drag actually move an animatronic in the live HTML5
// port WITHOUT editing the .mfa and WITHOUT a Fusion re-export.
//
// Idea: the port's Runtime.js keeps every live object (Bonnie, Chica, Foxy,
// Fredbear, the `in closet` tag object, the `Freddy counter`, the location
// anchors like `left hall near`) in memory with its position + alterable
// values. The bridge finds those live objects and writes position + AV
// slots directly — the same state the game's own events write (see HOOK.md
// tables). The game's AI keeps running normally afterwards, so a moved
// animatronic behaves as if it had walked there; the next AI roll may move
// it again, same as the FNAF 2 hack.
//
// Why this exists: the current port Runtime.js is minified and its action
// classes (ACT_SETVARG etc.) are referenced but never defined, so a bridge
// that fires Fusion "Set Global Value" actions would throw. Writing the
// live object's fields directly sidesteps the action system entirely.
//
// STATUS 2026-11-29 ~10:05 EST: v2.5. Bedroom-attack hardening — the
// "AI fightback" question, answered from the published solver model
// (ppvaz/fnaf-solver, mobile v2.0.4 event dump, groups cited):
//   - g447 clears Bonnie AV6+AV7 every frame while she is NOT in a hall;
//     g554/g555 clear Fredbear AV6 while he is NOT on bed/in closet.
//     The v2.4 bedroom attack set only AV7/AV6 + force turn, so if the
//     animatronic's zone was elsewhere (e.g. centre), the flag would be
//     cleared before the forced bed-turn resolved and the kill would
//     fizzle. v2.5 parks the sprite first — Bonnie -> left hall near +
//     tag AV5=2, Chica -> right hall near + tag AV5=2, Fredbear/Nightmare
//     -> on bed — i.e. the exact pre-kill state the game's own events
//     produce, so no clear can fire. Foxy needs none (foxyGotYou is
//     derived from AV2 every frame, g282/g283, no clear); Freddy needs
//     none (counter=80 arms the black flash on the rising edge, g464).
//   - Same model also settles persistence: nothing re-asserts sprite
//     position per frame — zone advances happen only on a passed AI
//     roll (g284/g285, every 5 s vs Random(20)) or the 10 s retreat
//     tick at near (g295/g301). A poke lasts until the next successful
//     roll, same as the FNAF 2 hack. The park step is gated like v2.4:
//     a failed position write aborts the whole attack (no partial
//     force-turn/AV writes). Harness-verified, see scratch/.
// STATUS 2026-11-29 ~09:35 EST: v2.4. Desync fix — the Bonnie/Chica hall
// tag (`in closet` AV5) and Foxy's closet AV2 now only fire when the
// position write succeeded. Harness-proven bug in v2.3: with Bonnie's
// live object absent from the frame, a left-door drag still set AV5=2,
// so the game's door logic would think Bonnie was at the door while her
// sprite never moved. Robustness harness 12/12 PASS (missing animatronic
// / missing anchor / no runtime / no frame all clean no-ops, no throws).
// STATUS 2026-11-29 ~07:20 EST: v2.3. Persistence proof + moved-flag fix.
//   - PROVEN: every animatronic/anchor object in the night frame is
//     Movement #0 in the .mfa (418-pair inventory), and in the port's
//     Runtime.js movement type 0 = `Wa` (the static movement, Ea.Y
//     switch case 0). Wa.move() never writes u/o — it only clears the
//     dirty flag and calls Gf() — so a poked position is NOT overwritten
//     by the per-frame movement step. Wa.bc/cc write u/o directly, the
//     same as the bridge's setPosition.
//   - FIX: Wa.bc/cc also set `obj.A.P = true` (the movement manager's
//     "moved this frame" flag, read by the collision pass and reset by
//     Gf). setPosition() previously skipped it. Now sets rec.A.P when a
//     movement manager exists, so the poke is byte-equivalent to the
//     game's own Set-Position action. Harness-verified 19/19.
// STATUS 2026-11-29 ~04:50 EST: v2.2. Freddy's object was 'Nightmare
// Freddy', but that name exists ONLY in the challenge-menu frame
// (.mfa offset 546,334,401, next to 'select3' / 'beat 8' / 'any
// cheats?') — the night frame has no 'Nightmare Freddy' object at all
// (0 hits in the night-frame object inventory). probe() would always
// list it missing, and with object: null the bedroom branch had to move
// before the no-object guard or Freddy's counter=80 attack would no-op.
// Freddy now has object: null; his only night-frame handle is the
// 'Freddy counter' object, which is already probed separately.
// STATUS 2026-11-29 ~04:35 EST: v2.1. Fixes a v2 wiring bug — radar.js
// fires drops with display names ('Nightmare Bonnie') but move() looked
// up short keys ('bonnie'), so every drag no-op'd. v2.1 normalizes names
// (NAME_ALIASES) and is harness-verified 8/8 on a stubbed runtime
// (scratch/test-bridge-v2.1.js). Still untested in the live game.
// STATUS 2026-11-29 ~04:20 EST: v2. The field paths below are NO LONGER
// GUESSED — they were verified by static analysis of the port's own
// src/Runtime.js (324,336 B, Clickteam Fusion HTML5 Exporter Build 291.2),
// the same file the port ships. Proof points (all in that file):
//   - Live objects: the current frame is `app.G`; its object list is
//     `G.H` (array, nulls possible; `G.yb` = live count). Creation is
//     `h.ru(...)`, which fills `H[m] = k`.
//   - Names: each live object carries `Se` (its OI index). The name is
//     `app.Oc.nk(Se).Qv` — `ed.nk` maps OI -> definition record, and
//     `Qv` is the editor name string read by `Lb()` (chunk 17477).
//   - Position: `obj.u` = X, `obj.o` = Y. Proven by the expression
//     evaluators (`Rc` reads `b.u`, `Qc` reads `b.o`) and the game's own
//     Set-Position actions (`h.bc` writes `a.u`, `h.cc` writes `a.o`,
//     then sets `a.b.L = a.b.Pa = true`). The active-object draw method
//     (`kd.Bb`) renders the sprite at `this.u` / `this.o`, so writing
//     them moves the sprite on screen. For static-movement (type 0)
//     objects the actions route through `Wa.bc/cc`, which additionally
//     set the movement manager's moved-flag (`a.A.P = true`, read by
//     the collision pass); setPosition() mirrors that too (v2.3).
//     Wa.move() never writes u/o, so a poked position persists across
//     frames — proven 2026-11-29 ~07:20 EST, see v2.3 status above.
//   - Alterable values: `obj.S` is a `Ca` instance; values live in
//     `obj.S.Sa[N]` (getter `Dq(N)`, strings in `obj.S.re`). Proven by
//     `Ca.prototype` (`Y` allocates `Sa`/`re`, `Dq`/`dA` read them) and
//     the AV expression (`Cc` evaluates `b.S.Dq(slot)`).
//     NOTE: `Ca.BC` (the set-AV method) reads `this.S.Sa`, but a `Ca`
//     instance has no `.S` field — calling it would throw. The bridge
//     therefore writes `Sa[slot]` directly (growing with `Ki()` first),
//     which is what the game's own initial-values loader (`h.gv`) does.
//   - Counters (`Freddy counter`, `force turn`): value is `obj.pa`.
//     Proven by the counter expression (`Pc` evaluates `b.pa`) and the
//     save/load code (`h.gv`: `a.pa = f.value`). Direct write mirrors
//     the game's own restore path and bypasses the min/max clamp in
//     `kn` — intentional: the radar attack needs counter = 80 even if
//     the counter's max is lower.
// What is STILL untested (needs a live play-test): that `G.H` is
// populated with these names on the night frame, the anchors' `u`/`o`,
// and each target's `S.Sa` length. Run `__fnaf4RadarBridge.probe()` in
// the console on a night and paste the report. Then drag a tile.
//
// Setup (index.html): the Runtime instance must be kept:
//   window.__fnaf4Runtime = new Runtime("MMFCanvas", runtimecanvas);
// and this file loaded after Runtime.js. radar.js already fires the
// `fnaf4-radar-move` CustomEvent on drop; this file listens for it.
//
// Play-test: open the port, reach a night, open the console and run:
//   __fnaf4RadarBridge.probe()
// Paste the report back. Then drag a tile and watch the console log.
(function () {
    'use strict';

    // Object names in the night frame (verified present in FiveNights4-90.mfa).
    var ANIMATRONICS = {
        // v2.2: freddy has NO position object on the night frame — the
        // string 'Nightmare Freddy' occurs once in the whole .mfa, in the
        // challenge-menu frame (offset 546,334,401). His night-frame
        // state is the 'Freddy counter' object (see ATTACKS); keep
        // object: null so probe() stops reporting a name that can never
        // be found on a night, and move() routes him via the counter.
        freddy:   { object: null, counterObject: 'Freddy counter' },
        bonnie:   { object: 'Bonnie' },
        chica:    { object: 'Chica' },
        foxy:     { object: 'foxy' },
        fredbear: { object: 'Fredbear' },
        nightmare:{ object: 'Fredbear' },   // Night 7 runs on Fredbear's path
        plushtrap:{ object: null }          // minigame frame only: no-op
    };
    // Shared state objects / tags (HOOK.md: "Exact Fusion edit").
    var TAG_OBJECT = 'in closet';      // AV5: 0 not-in-hall / 1 far / 2 near
    var AV_BONNIE_CHICA_TAG = 5;       // slot on the `in closet` object
    var AV_FOXY_CLOSET = 2;            // Foxy AV2: closet aggression
    var AV_FREDBEAR_DWELL = 6;         // Fredbear AV6: seconds on bed/in closet
    var AV_BONNIE_CHICA_TURN = 7;      // AV7: bedroom-attack turn flag
    var FORCE_TURN_OBJECT = 'force turn';
    var FREDDY_COUNTER_OBJECT = 'Freddy counter';

    // Radar destination -> anchor object name in the night frame.
    var ANCHORS = {
        'left-door':  'left hall near',
        'right-door': 'right hall near',
        'closet':     'in closet',
        'bed':        'on bed',
        'left-hall':  'left hall far',
        'right-hall': 'right hall far'
        // 'bedroom' is an attack, not a position (see ATTACKS below)
    };
    // AV tag value for hall destinations (Bonnie/Chica only).
    var HALL_TAG = { 'left-door': 2, 'right-door': 2, 'left-hall': 1, 'right-hall': 1 };

    // Bedroom attacks (HOOK.md "Bedroom = attack").
    // freddy: set Freddy counter = 80. bonnie/chica: AV7 = 1 + force turn = 1.
    // foxy: AV2 = 10 + force turn = 1. fredbear/nightmare: AV6 = 10 + force turn = 1.
    // v2.5: the attacks below ALSO park the sprite first (see
    // ATTACK_POSITIONS) — g447/g554 would otherwise clear the flag
    // before the forced bed-turn resolves (see header status).
    var ATTACKS = {
        freddy:   [{ object: FREDDY_COUNTER_OBJECT, kind: 'counter', value: 80 }],
        bonnie:   [{ object: 'Bonnie',   kind: 'av', slot: AV_BONNIE_CHICA_TURN, value: 1 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        chica:    [{ object: 'Chica',    kind: 'av', slot: AV_BONNIE_CHICA_TURN, value: 1 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        foxy:     [{ object: 'foxy',     kind: 'av', slot: AV_FOXY_CLOSET, value: 10 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        fredbear: [{ object: 'Fredbear', kind: 'av', slot: AV_FREDBEAR_DWELL, value: 10 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        nightmare:[{ object: 'Fredbear', kind: 'av', slot: AV_FREDBEAR_DWELL, value: 10 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }]
    };

    // v2.5: where the bedroom attack parks the sprite BEFORE setting the
    // kill flag, so the game's own "not in the halls / not on bed" clears
    // (g447 Bonnie, g554/g555 Fredbear) cannot wipe the flag before the
    // forced bed-turn resolves. Bonnie/Chica park at their door-side
    // hall-near anchor with the hall tag set (the exact state the game's
    // own events produce before a bedroom kill); Fredbear parks on the
    // bed. Foxy/Freddy have no park step (AV2-derived flag / counter arm).
    var ATTACK_POSITIONS = {
        bonnie:   { anchor: 'left hall near', tag: 2 },
        chica:    { anchor: 'right hall near', tag: 2 },
        fredbear: { anchor: 'on bed' },
        nightmare:{ anchor: 'on bed' }
    };

    // radar.js fires the drop event with the tile's display name
    // ('Nightmare Bonnie', 'Nightmare', 'Plushtrap', ...); the bridge's
    // tables use short keys ('bonnie', 'nightmare', ...). Normalize here
    // so a real drag and a console call move('bonnie', ...) both work.
    // BUGFIX 2026-11-29 ~04:35 EST: before this map, every drag no-op'd —
    // ANIMATRONICS['nightmare bonnie'] is undefined, so move() returned
    // false on every tile drop. Caught by cross-checking radar.js event
    // payloads against move()'s lookup (no live test yet).
    var NAME_ALIASES = {
        'nightmare freddy': 'freddy', 'nightmare bonnie': 'bonnie',
        'nightmare chica': 'chica', 'nightmare foxy': 'foxy',
        'nightmare fredbear': 'fredbear', 'nightmare': 'nightmare',
        'plushtrap': 'plushtrap',
        'freddy': 'freddy', 'bonnie': 'bonnie', 'chica': 'chica',
        'foxy': 'foxy', 'fredbear': 'fredbear'
    };
    function normalizeName(name) {
        var n = (name || '').toLowerCase().replace(/\s+/g, ' ').trim();
        return NAME_ALIASES[n] || n;
    }

    var cache = { byName: {}, scannedFrame: null };

    function log() {
        var args = ['[radar-bridge]'].concat(Array.prototype.slice.call(arguments));
        if (window.console && console.log) console.log.apply(console, args);
    }

    function runtime() { return window.__fnaf4Runtime || null; }
    // v2.7: the app is NOT the Runtime instance — it is rt.Pc
    // (Sd(): ma.Pc = new l(...), ma === the Runtime instance).
    // The frame is app.G, names are app.Oc.nk(Se).Qv. Fall back to rt
    // itself so stubbed harnesses (which model the app directly) keep
    // working unchanged.
    function app() {
        var rt = runtime();
        return rt ? (rt.Pc || rt) : null;
    }
    function frame() {
        var a = app();
        return a && a.G ? a.G : null;
    }

    // Editor name of a live object: app.Oc.nk(obj.Se).Qv (see header).
    function objectName(rt, obj) {
        try {
            var a = app();
            if (!a || !a.Oc || typeof a.Oc.nk !== 'function') return null;
            if (typeof obj.Se !== 'number') return null;
            var def = a.Oc.nk(obj.Se);
            return def && typeof def.Qv === 'string' ? def.Qv : null;
        } catch (e) { return null; }
    }

    // Enumerate the current frame's live objects by editor name.
    // Returns { name: [obj, ...] }. Cheap (one pass over G.H); re-run per
    // move so frame changes / respawns never leave stale references.
    function liveObjects() {
        var rt = runtime(), fr = frame();
        var map = {};
        if (!fr || !fr.H) return map;
        for (var i = 0; i < fr.H.length; i++) {
            var o = fr.H[i];
            if (!o) continue;
            var name = objectName(rt, o);
            if (name) (map[name] = map[name] || []).push(o);
        }
        cache.byName = map;
        cache.scannedFrame = fr;
        return map;
    }

    function liveRecord(name) {
        var map = liveObjects();
        var list = map[name];
        if (!list || !list.length) { log('not found in current frame: ' + name); return null; }
        if (list.length > 1) log('note: ' + list.length + ' live objects named ' + name + ' — using the first');
        return list[0];
    }

    // --- probe ---------------------------------------------------------------
    // Dumps, for every animatronic / anchor / tag / counter the bridge
    // needs: whether it exists in the current frame, its OI index + type,
    // its position (u/o), its AV array (Sa length + values) and, for
    // counters, its pa value + min/max. Paste the whole report back.
    function probe() {
        var rt = runtime();
        if (!rt) {
            log('PROBE FAILED: window.__fnaf4Runtime is not set. ' +
                'index.html must store the instance (see header comment).');
            return { ok: false, reason: 'no-runtime' };
        }
        var fr = frame();
        if (!fr || !fr.H) {
            log('PROBE FAILED: no current frame (app.G.H missing). ' +
                'Start a night first, then run probe() again.');
            return { ok: false, reason: 'no-frame' };
        }
        var names = [];
        Object.keys(ANIMATRONICS).forEach(function (k) {
            var o = ANIMATRONICS[k].object;
            if (o && names.indexOf(o) < 0) names.push(o);
        });
        Object.keys(ANCHORS).forEach(function (k) {
            if (names.indexOf(ANCHORS[k]) < 0) names.push(ANCHORS[k]);
        });
        [TAG_OBJECT, FORCE_TURN_OBJECT, FREDDY_COUNTER_OBJECT].forEach(function (n) {
            if (names.indexOf(n) < 0) names.push(n);
        });
        var map = liveObjects();
        var report = {
            ok: true, version: 'v2.10-2026-11-29',
            frameObjects: fr.H.length, liveCount: fr.yb,
            found: {}, missing: []
        };
        names.forEach(function (name) {
            var list = map[name];
            if (!list || !list.length) { report.missing.push(name); return; }
            var o = list[0];
            var info = {
                count: list.length, Se: o.Se, type: o.Ca,
                x: o.u, y: o.o,
                hasAV: !!(o.S && o.S.Sa),
                avLength: o.S && o.S.Sa ? o.S.Sa.length : null,
                avValues: o.S && o.S.Sa ? Array.prototype.slice.call(o.S.Sa) : null,
                counter: typeof o.pa === 'number' ? { pa: o.pa, min: o.nb, max: o.Kc } : null,
                hasMovement: !!o.b
            };
            report.found[name] = info;
        });
        log('PROBE REPORT (copy this): ' + JSON.stringify(report, null, 1));
        return report;
    }

    // --- live writes ---------------------------------------------------------
    // Set position exactly the way the game's own Set-Position actions do
    // (h.bc / h.cc -> Wa.bc/cc for static-movement objects): write u/o,
    // mark the movement dirty so the sprite redraws at the new spot, and
    // set the movement manager's moved-flag (A.P) the collision pass reads.
    function setPosition(name, x, y) {
        var rec = liveRecord(name);
        if (!rec) return false;
        if (typeof rec.u !== 'number' || typeof rec.o !== 'number') {
            log('position fields not numeric .u/.o on ' + name);
            return false;
        }
        rec.u = x; rec.o = y;
        if (rec.b) { rec.b.L = true; rec.b.Pa = true; }
        if (rec.A) rec.A.P = true;
        log('set position: ' + name + ' -> (' + x + ', ' + y + ') via .u/.o');
        return true;
    }

    // Set alterable-value slot. Writes Sa[slot] directly (growing with Ki
    // first) — do NOT use S.BC, it reads this.S.Sa on a Ca that has no .S
    // and would throw. Mirrors the game's own initial-values loader.
    function setAV(name, slot, value) {
        var rec = liveRecord(name);
        if (!rec) return false;
        if (!rec.S || !rec.S.Sa) {
            log('no AV array on ' + name + ' (S missing) — slot ' + slot + ' not set');
            return false;
        }
        if (slot >= rec.S.Sa.length && typeof rec.S.Ki === 'function') rec.S.Ki(slot + 1);
        if (slot >= rec.S.Sa.length) {
            log('AV slot ' + slot + ' out of range on ' + name + ' (len ' + rec.S.Sa.length + ')');
            return false;
        }
        rec.S.Sa[slot] = value;
        log('set AV: ' + name + ' slot ' + slot + ' = ' + value + ' via .S.Sa');
        return true;
    }

    // A "counter" object's value is its .pa field (see header). Direct
    // write mirrors the game's own save/load restore (h.gv).
    function setCounter(name, value) {
        var rec = liveRecord(name);
        if (!rec) return false;
        if (typeof rec.pa !== 'number') {
            log('no .pa counter field on ' + name);
            return false;
        }
        rec.pa = value;
        if (rec.b) { rec.b.L = true; }
        log('set counter: ' + name + ' .pa = ' + value +
            (typeof rec.Kc === 'number' ? ' (min ' + rec.nb + ', max ' + rec.Kc + ')' : ''));
        return true;
    }

    function getAV(name, slot) {
        var rec = liveRecord(name);
        if (!rec || !rec.S || !rec.S.Sa) return null;
        if (typeof rec.S.Dq === 'function') return rec.S.Dq(slot);
        return slot < rec.S.Sa.length ? rec.S.Sa[slot] : null;
    }

    function applyWrite(step) {
        if (step.kind === 'av') return setAV(step.object, step.slot, step.value);
        if (step.kind === 'counter') return setCounter(step.object, step.value);
        return false;
    }

    // --- pinning (v2.8, timed in v2.10) --------------------------------------
    // A drag pins the animatronic to its destination: tickPins() re-applies
    // the move every 100 ms, always from the anchor's CURRENT position.
    // The game derives the AV5 tag from overlap with the hall markers
    // (g631/g632) and the markers drift with the player's view, so a
    // one-shot poke goes stale and the game hides the animatronic again.
    // Re-asserting keeps the sprite overlapping the marker, so the tag
    // and the door/flash logic keep seeing it there.
    // v2.10: pins EXPIRE. A forever-pin froze the AI out entirely — the
    // animatronic could never leave the dragged spot. Each pin now lives
    // PIN_MS after the drag, then the AI resumes its own cycle.
    var PIN_MS = 10000;
    var pins = {}; // animatronic short key -> { dest, until }
    var PARK_DEST = { bonnie: 'left-door', chica: 'right-door', fredbear: 'bed', nightmare: 'bed' };

    function pinFor(animatronic, destination) {
        pins[animatronic] = { dest: destination, until: Date.now() + PIN_MS };
    }
    function setPinDuration(ms) {
        PIN_MS = ms;
        log('pin duration set to ' + ms + ' ms');
        return PIN_MS;
    }

    // Position + side effects for one destination, read fresh from the
    // live anchor. Used by move() and by tickPins(). Quiet on success
    // (a log line every 100 ms would flood the console); logs failures.
    function applyPositionMove(animatronic, destination) {
        var anchor = ANCHORS[destination];
        if (!anchor) return false;
        var anchorRec = liveRecord(anchor);
        if (!anchorRec || typeof anchorRec.u !== 'number') return false;
        var name = ANIMATRONICS[animatronic].object;
        if (!name) return false;
        var moved = setPosition(name, anchorRec.u, anchorRec.o);
        if (!moved) return false;
        if ((animatronic === 'bonnie' || animatronic === 'chica') && HALL_TAG[destination] != null) {
            setAV(TAG_OBJECT, AV_BONNIE_CHICA_TAG, HALL_TAG[destination]);
        }
        if (animatronic === 'foxy' && destination === 'closet') {
            setAV('foxy', AV_FOXY_CLOSET, 5);
        }
        return true;
    }

    var tickCount = 0;
    function tickPins() {
        if (!runtime() || !frame()) return;
        var now = Date.now();
        Object.keys(pins).forEach(function (animatronic) {
            var pin = pins[animatronic];
            if (now > pin.until) {
                delete pins[animatronic];
                log('pin expired, AI resumes: ' + animatronic + ' was pinned at ' + pin.dest);
                return;
            }
            if (!applyPositionMove(animatronic, pin.dest)) {
                log('pin re-apply failed (kept): ' + animatronic + ' -> ' + pin.dest);
            }
        });
        // v2.9 tracker: every 5th tick (~500 ms) broadcast live locations
        // so the radar panel can show where everyone actually is.
        tickCount++;
        if (tickCount % 5 === 0) broadcastLocations();
    }

    // --- live tracker (v2.9) -------------------------------------------------
    // Anchor object name -> radar location id. The six drag destinations
    // plus the living-room / kitchen spots the game itself walks Bonnie
    // and Chica through (no drag target there, tracker-only).
    var TRACK_ANCHORS = {
        'left hall near': 'left-door', 'right hall near': 'right-door',
        'in closet': 'closet', 'on bed': 'bed',
        'left hall far': 'left-hall', 'right hall far': 'right-hall',
        'living room left': 'living-room', 'living room center': 'living-room',
        'living room right': 'living-room', 'kitchen': 'kitchen'
    };
    var TRACK_LABELS = {
        'left-door': 'Left Door', 'right-door': 'Right Door',
        'closet': 'Closet', 'bed': 'Bed',
        'left-hall': 'Left Hall', 'right-hall': 'Right Hall',
        'living-room': 'Living Room', 'kitchen': 'Kitchen',
        'hidden': 'Hidden', 'minigame': 'Minigame only'
    };
    // Nearest anchor within this distance (px) counts as "there".
    // Dragged animatronics sit exactly on their anchor (distance 0);
    // hall near/far anchors are 55 px apart, so 60 px cannot confuse them.
    var TRACK_RADIUS = 60;

    // Short key -> { location: id, label: string, detail: string|null }.
    // freddy: no position object — location is always 'bed' (he lives on
    // it as a meter) with the counter as the detail. plushtrap: no
    // night-frame object — 'minigame'. nightmare shares Fredbear's object.
    function getLocations() {
        var out = {};
        var map = liveObjects();
        Object.keys(ANIMATRONICS).forEach(function (key) {
            var spec = ANIMATRONICS[key];
            if (key === 'plushtrap') {
                out[key] = { location: 'minigame', label: TRACK_LABELS.minigame, detail: null };
                return;
            }
            if (key === 'freddy') {
                var c = map[FREDDY_COUNTER_OBJECT] && map[FREDDY_COUNTER_OBJECT][0];
                var val = (c && typeof c.pa === 'number') ? c.pa : null;
                out[key] = { location: 'bed', label: TRACK_LABELS.bed,
                    detail: val === null ? null : ('meter ' + val + '/80') };
                return;
            }
            var rec = spec.object && map[spec.object] && map[spec.object][0];
            if (!rec || typeof rec.u !== 'number') {
                out[key] = { location: 'hidden', label: TRACK_LABELS.hidden, detail: null };
                return;
            }
            var best = null, bestD = TRACK_RADIUS;
            Object.keys(TRACK_ANCHORS).forEach(function (anchorName) {
                var a = map[anchorName] && map[anchorName][0];
                if (!a || typeof a.u !== 'number') return;
                var dx = rec.u - a.u, dy = rec.o - a.o;
                var d = Math.sqrt(dx * dx + dy * dy);
                if (d < bestD) { bestD = d; best = TRACK_ANCHORS[anchorName]; }
            });
            var loc = best || 'hidden';
            out[key] = { location: loc, label: TRACK_LABELS[loc], detail: null };
        });
        return out;
    }

    function broadcastLocations() {
        if (typeof window.dispatchEvent !== 'function' || typeof CustomEvent !== 'function') return;
        try {
            window.dispatchEvent(new CustomEvent('fnaf4-radar-locations', { detail: getLocations() }));
        } catch (e) { /* tracker is best-effort; never break the pin loop */ }
    }

    function unpin(animatronic) {
        animatronic = normalizeName(animatronic);
        if (pins[animatronic]) { delete pins[animatronic]; log('unpinned ' + animatronic); }
    }

    function clearPins() {
        // Delete keys in place (do NOT reassign `pins = {}` — the exported
        // __fnaf4RadarBridge.pins reference must stay the same object).
        Object.keys(pins).forEach(function (k) { delete pins[k]; });
        log('all pins cleared');
    }

    // Start the 100 ms pin loop in a real browser. Guarded: the stubbed
    // harnesses have no setInterval on their window stub, so they drive
    // tickPins() manually instead (see scratch/test-pinning.js).
    if (typeof window.setInterval === 'function') {
        window.setInterval(tickPins, 100);
    }

    // --- the move ------------------------------------------------------------
    function move(animatronic, destination) {
        animatronic = normalizeName(animatronic);
        destination = (destination || '').toLowerCase();
        log('move request: ' + animatronic + ' -> ' + destination);
        if (!runtime()) { log('move aborted: no runtime instance'); return false; }
        if (!frame()) { log('move aborted: no current frame — start a night first'); return false; }
        if (!ANIMATRONICS[animatronic]) {
            log('move no-op: unknown animatronic ' + animatronic);
            return false;
        }
        // v2.2: bedroom attacks run BEFORE the no-object guard — Freddy
        // has no position object (object: null) but his counter=80
        // attack must still fire; Plushtrap has no attack either way.
        if (destination === 'bedroom') {
            var steps = ATTACKS[animatronic] || [];
            if (!steps.length) {
                log('move no-op: ' + animatronic + ' has no bedroom attack');
                return false;
            }
            // v2.5: park the sprite where the kill logic expects it
            // first (g447/g554 clears, see header). Gated like v2.4: a
            // failed position write aborts the whole attack — no partial
            // force-turn or AV writes left behind.
            var park = ATTACK_POSITIONS[animatronic];
            if (park) {
                var parkAnchor = liveRecord(park.anchor);
                if (!parkAnchor || typeof parkAnchor.u !== 'number') {
                    log('bedroom attack aborted: anchor not located: ' + park.anchor);
                    return false;
                }
                var parkName = ANIMATRONICS[animatronic].object;
                if (!setPosition(parkName, parkAnchor.u, parkAnchor.o)) {
                    log('bedroom attack aborted: position not set (no side effects applied)');
                    return false;
                }
                if (park.tag != null) setAV(TAG_OBJECT, AV_BONNIE_CHICA_TAG, park.tag);
                // v2.8: pin the park spot so the sprite keeps overlapping
                // the marker until the forced bed-turn resolves.
                if (PARK_DEST[animatronic]) pinFor(animatronic, PARK_DEST[animatronic]);
            }
            var ok = true;
            steps.forEach(function (s) { if (!applyWrite(s)) ok = false; });
            log('bedroom attack for ' + animatronic + ': ' + (ok ? 'writes applied' : 'SOME WRITES FAILED — see log'));
            return ok;
        }
        if (!ANIMATRONICS[animatronic].object) {
            log('move no-op: ' + animatronic + ' has no night-frame object');
            return false;
        }
        var anchor = ANCHORS[destination];
        if (!anchor) { log('unknown destination: ' + destination); return false; }
        // Freddy has no position (he lives on the bed as a meter).
        if (animatronic === 'freddy') {
            log('move no-op: Freddy has no position; only bedroom (counter=80) applies');
            return false;
        }
        // v2.8: one application now, then pin it so the sprite tracks the
        // drifting anchor and keeps overlapping the hall marker (g631/g632).
        var moved = applyPositionMove(animatronic, destination);
        if (!moved) {
            log('move ' + animatronic + ' -> ' + destination + ': POSITION NOT SET (no side effects applied)');
            return false;
        }
        pinFor(animatronic, destination);
        log('move ' + animatronic + ' -> ' + destination + ': position set + pinned for ' + (PIN_MS / 1000) + 's');
        return moved;
    }

    // --- wire to the radar overlay -------------------------------------------
    function onRadarMove(ev) {
        var d = (ev && ev.detail) || window.__fnaf4RadarMove || {};
        if (d.animatronic && d.location) move(d.animatronic, d.location);
    }
    window.addEventListener('fnaf4-radar-move', onRadarMove);

    window.__fnaf4RadarBridge = {
        probe: probe, move: move, liveRecord: liveRecord,
        liveObjects: liveObjects, setAV: setAV, getAV: getAV,
        setPosition: setPosition, setCounter: setCounter,
        tickPins: tickPins, unpin: unpin, clearPins: clearPins,
        setPinDuration: setPinDuration,
        getLocations: getLocations, broadcastLocations: broadcastLocations,
        pins: pins,
        version: 'v2.10-2026-11-29'
    };
    log('radar-bridge loaded (v2.10). Run __fnaf4RadarBridge.probe() on a night, then drag a tile.');
})();
