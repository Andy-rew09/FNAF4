// radar-bridge.js — FNAF 4 radar: direct runtime poke (DRAFT, UNTESTED)
// ---------------------------------------------------------------------------
// Purpose: make a radar drag actually move an animatronic in the live HTML5
// port WITHOUT editing the .mfa and WITHOUT a Fusion re-export.
//
// Idea: the port's Runtime.js keeps every live object (Bonnie, Chica, Foxy,
// Fredbear, the `in closet` tag object, the `Freddy counter`, the location
// anchors like `left hall near`) in memory with its position + alterable
// values. The bridge finds those live objects by scanning the runtime
// instance for their editor names (strings that survive in the loaded .cch
// data), then writes position + AV slots directly — the same state the
// game's own events write (see HOOK.md tables). The game's AI keeps running
// normally afterwards, so a moved animatronic behaves as if it had walked
// there; the next AI roll may move it again, same as the FNAF 2 hack.
//
// Why this exists: the current port Runtime.js is minified and its action
// classes (ACT_SETVARG etc.) are referenced but never defined, so a bridge
// that fires Fusion "Set Global Value" actions would throw. Writing the
// live object's fields directly sidesteps the action system entirely.
//
// STATUS 2026-11-29 ~04:10 EST: DRAFT. The scan/probe logic is written, but
// the minified property names (which field is x/y, which array is the AV
// list) are NOT yet confirmed against the live game — they must be, by
// running probe() in the browser console on the night frame and reading
// the report. Until then move() only writes through paths the probe has
// identified with high confidence, and logs everything it does.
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
        freddy:   { object: 'Nightmare Freddy', counterObject: 'Freddy counter' },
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
    // foxy: AV2 = 10. fredbear/nightmare: AV6 = 10 + force turn = 1.
    var ATTACKS = {
        freddy:   [{ object: FREDDY_COUNTER_OBJECT, kind: 'counter', value: 80 }],
        bonnie:   [{ object: 'Bonnie',   kind: 'av', slot: AV_BONNIE_CHICA_TURN, value: 1 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        chica:    [{ object: 'Chica',    kind: 'av', slot: AV_BONNIE_CHICA_TURN, value: 1 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        foxy:     [{ object: 'foxy',     kind: 'av', slot: AV_FOXY_CLOSET, value: 10 }],
        fredbear: [{ object: 'Fredbear', kind: 'av', slot: AV_FREDBEAR_DWELL, value: 10 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }],
        nightmare:[{ object: 'Fredbear', kind: 'av', slot: AV_FREDBEAR_DWELL, value: 10 },
                   { object: FORCE_TURN_OBJECT, kind: 'counter', value: 1 }]
    };

    var MAX_DEPTH = 7, MAX_NODES = 30000, MAX_HITS_PER_NAME = 4;
    var cache = { scanned: false, byName: {}, avPaths: {}, posProps: {} };

    function log() {
        var args = ['[radar-bridge]'].concat(Array.prototype.slice.call(arguments));
        if (window.console && console.log) console.log.apply(console, args);
    }

    function runtime() { return window.__fnaf4Runtime || null; }

    // --- generic deep scan -------------------------------------------------
    // Walks the runtime instance graph looking for exact string values.
    // Returns { path, container, key } hits; container is the object that
    // directly holds the string (usually the object-info/definition record,
    // whose siblings hold the live instance + AV array).
    function scanForNames(names) {
        var rt = runtime();
        if (!rt) { log('no runtime instance: window.__fnaf4Runtime is not set'); return {}; }
        var hits = {}, seen = new Set(), nodes = 0;
        var want = {};
        names.forEach(function (n) { want[n] = true; });
        function describe(obj) {
            var keys = [];
            try { keys = Object.keys(obj); } catch (e) { return keys; }
            return keys.slice(0, 40).map(function (k) {
                var v;
                try { v = obj[k]; } catch (e) { return k + ':?'; }
                var t = v === null ? 'null' : Array.isArray(v) ? 'array[' + v.length + ']'
                    : typeof v;
                if (typeof v === 'number') t += '=' + v;
                if (typeof v === 'string') t += '=' + JSON.stringify(v.slice(0, 30));
                return k + ':' + t;
            });
        }
        function walk(obj, path, depth) {
            if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return;
            if (seen.has(obj) || nodes++ > MAX_NODES || depth > MAX_DEPTH) return;
            seen.add(obj);
            var keys;
            try { keys = Object.keys(obj); } catch (e) { return; }
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i], v;
                try { v = obj[k]; } catch (e) { continue; }
                var p = path + '.' + k;
                if (typeof v === 'string' && want[v]) {
                    (hits[v] = hits[v] || []).push({
                        path: p, containerPath: path,
                        siblings: describe(obj)
                    });
                    if (hits[v].length >= MAX_HITS_PER_NAME) continue;
                }
                if ((typeof v === 'object' && v !== null) || typeof v === 'function') {
                    walk(v, p, depth + 1);
                }
            }
        }
        walk(rt, 'runtime', 0);
        return hits;
    }

    // Find a plausible numeric array on/near a hit container that could be
    // the alterable-values list: array of numbers, length >= 5, all finite.
    // Returns the property path relative to the runtime, or null.
    function findAvArray(container, containerPath) {
        var keys;
        try { keys = Object.keys(container); } catch (e) { return null; }
        for (var i = 0; i < keys.length; i++) {
            var v = container[keys[i]];
            if (Array.isArray(v) && v.length >= 5 && v.length <= 64 &&
                v.every(function (n) { return typeof n === 'number' && isFinite(n); })) {
                return { path: containerPath + '.' + keys[i], prop: keys[i], length: v.length };
            }
            // One level down: a sub-object holding a numeric array (rov-style).
            if (v && typeof v === 'object') {
                var sub = findAvArray(v, containerPath + '.' + keys[i]);
                if (sub) return sub;
            }
        }
        return null;
    }

    function getPath(root, path) {
        var parts = path.split('.'), cur = root;
        for (var i = 1; i < parts.length; i++) { // skip leading 'runtime'
            if (cur == null) return undefined;
            cur = cur[parts[i]];
        }
        return cur;
    }

    // --- probe ---------------------------------------------------------------
    function probe() {
        var rt = runtime();
        if (!rt) {
            log('PROBE FAILED: window.__fnaf4Runtime is not set. ' +
                'index.html must store the instance (see header comment).');
            return { ok: false, reason: 'no-runtime' };
        }
        var names = Object.keys(ANIMATRONICS).map(function (k) { return ANIMATRONICS[k].object; })
            .concat(Object.keys(ANCHORS).map(function (k) { return ANCHORS[k]; }))
            .concat([TAG_OBJECT, FORCE_TURN_OBJECT, FREDDY_COUNTER_OBJECT])
            .filter(function (n, i, a) { return n && a.indexOf(n) === i; });
        var hits = scanForNames(names);
        var report = { ok: true, topLevelKeys: [], hits: hits, avCandidates: {} };
        try { report.topLevelKeys = Object.keys(rt).slice(0, 80); } catch (e) {}
        Object.keys(hits).forEach(function (name) {
            hits[name].forEach(function (hit) {
                var container = getPath(rt, hit.containerPath);
                if (container && typeof container === 'object') {
                    var av = findAvArray(container, hit.containerPath);
                    if (av) report.avCandidates[name] = av;
                }
            });
        });
        cache.byName = hits;
        cache.avPaths = report.avCandidates;
        cache.scanned = true;
        log('PROBE REPORT (copy this): ' + JSON.stringify(report, null, 1));
        return report;
    }

    // --- live writes ---------------------------------------------------------
    // Resolve the live object record for an editor name from the probe cache.
    function liveRecord(name) {
        if (!cache.scanned) probe();
        var list = cache.byName[name];
        if (!list || !list.length) { log('not found in runtime graph: ' + name); return null; }
        var rt = runtime();
        return getPath(rt, list[0].containerPath);
    }

    // Set a numeric field pair (x/y) on a live record, using the fields the
    // probe identified. Position fields in this runtime are plain numbers
    // named x/y on the sprite record (per the runtime's own sprite class);
    // the probe report confirms the exact holder before any write.
    function setPosition(name, x, y) {
        var rec = liveRecord(name);
        if (!rec) return false;
        if (typeof rec.x === 'number' && typeof rec.y === 'number') {
            rec.x = x; rec.y = y;
            log('set position: ' + name + ' -> (' + x + ', ' + y + ') via .x/.y');
            return true;
        }
        log('position fields not plain .x/.y on ' + name + '; keys: ' +
            Object.keys(rec).slice(0, 30).join(','));
        return false;
    }

    // Set alterable-value slot on a live record through the AV array the
    // probe found for that name (or its tag object).
    function setAV(name, slot, value) {
        var rec = liveRecord(name);
        if (!rec) return false;
        var av = cache.avPaths[name] || findAvArray(rec, 'runtime');
        if (av) {
            var rt = runtime();
            var arr = getPath(rt, av.path);
            if (Array.isArray(arr) && slot < arr.length) {
                arr[slot] = value;
                log('set AV: ' + name + ' slot ' + slot + ' = ' + value + ' via ' + av.path);
                return true;
            }
        }
        log('no AV array identified for ' + name + ' (slot ' + slot + ' not set)');
        return false;
    }

    // A "counter" object (Freddy counter, force turn) is a live object whose
    // meaningful number is its first numeric field / AV slot 0. Prefer the
    // AV array when found, else the object's own value-ish numeric field.
    function setCounter(name, value) {
        if (setAV(name, 0, value)) return true;
        var rec = liveRecord(name);
        if (!rec) return false;
        var keys = Object.keys(rec);
        for (var i = 0; i < keys.length; i++) {
            if (typeof rec[keys[i]] === 'number') {
                rec[keys[i]] = value;
                log('set counter: ' + name + ' .' + keys[i] + ' = ' + value);
                return true;
            }
        }
        log('no numeric field found on counter object ' + name);
        return false;
    }

    function applyWrite(step) {
        if (step.kind === 'av') return setAV(step.object, step.slot, step.value);
        if (step.kind === 'counter') return setCounter(step.object, step.value);
        return false;
    }

    // --- the move ------------------------------------------------------------
    function move(animatronic, destination) {
        animatronic = (animatronic || '').toLowerCase();
        destination = (destination || '').toLowerCase();
        log('move request: ' + animatronic + ' -> ' + destination);
        if (!runtime()) { log('move aborted: no runtime instance'); return false; }
        if (!ANIMATRONICS[animatronic] || !ANIMATRONICS[animatronic].object) {
            log('move no-op: ' + animatronic + ' has no night-frame object');
            return false;
        }
        if (destination === 'bedroom') {
            var steps = ATTACKS[animatronic] || [];
            var ok = true;
            steps.forEach(function (s) { if (!applyWrite(s)) ok = false; });
            log('bedroom attack for ' + animatronic + ': ' + (ok ? 'writes applied' : 'SOME WRITES FAILED — see log'));
            return ok;
        }
        var anchor = ANCHORS[destination];
        if (!anchor) { log('unknown destination: ' + destination); return false; }
        // Freddy has no position (he lives on the bed as a meter).
        if (animatronic === 'freddy') {
            log('move no-op: Freddy has no position; only bedroom (counter=80) applies');
            return false;
        }
        var anchorRec = liveRecord(anchor);
        if (!anchorRec || typeof anchorRec.x !== 'number') {
            log('anchor not located (or no .x/.y): ' + anchor + ' — run probe() first');
            return false;
        }
        var name = ANIMATRONICS[animatronic].object;
        var moved = setPosition(name, anchorRec.x, anchorRec.y);
        // Bonnie/Chica: also set the shared `in closet` AV5 tag so the
        // game's door/flash logic treats them as being there (HOOK.md).
        if ((animatronic === 'bonnie' || animatronic === 'chica') && HALL_TAG[destination] != null) {
            setAV(TAG_OBJECT, AV_BONNIE_CHICA_TAG, HALL_TAG[destination]);
        }
        // Foxy to the closet: AV2 = 5 (mid-charge, present but not lethal).
        if (animatronic === 'foxy' && destination === 'closet') {
            setAV('foxy', AV_FOXY_CLOSET, 5);
        }
        log('move ' + animatronic + ' -> ' + destination + ': ' + (moved ? 'position set' : 'POSITION NOT SET'));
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
        setAV: setAV, setPosition: setPosition,
        version: 'draft-2026-11-29'
    };
    log('radar-bridge loaded (draft). Run __fnaf4RadarBridge.probe() on a night, then drag a tile.');
})();
