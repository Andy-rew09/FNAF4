# FNAF 4 radar — play-test steps (for Ralph)

Run this when you're up. Takes ~5 minutes. No Fusion, no re-export —
this tests the bridge that pokes the live game directly.

## 1. Run the port locally

```cmd
cd FNAF4
python -m http.server 8000
```

Open http://localhost:8000 in Chrome. (Opening index.html straight from
the folder won't work — the game fetches its files over HTTP.)
Pull the latest first if you cloned it earlier: `git pull`.

## 2. Start a night

Click through to a night (Night 1 is fine). Wait until you're in the
bedroom with the radar panel visible on the right.

## 3. Probe — paste me the report

Open the console (F12 → Console) and run:

```js
__fnaf4RadarBridge.probe()
```

Copy the whole `PROBE REPORT` it prints and paste it to Muse. This tells
me whether the game objects the bridge needs (Bonnie, Chica, foxy,
Fredbear, `in closet`, `on bed`, hall anchors, `Freddy counter`,
`force turn`) actually exist on a live night frame, and their positions.

If it says `PROBE FAILED: window.__fnaf4Runtime is not set`, the bridge
didn't load — tell me and I'll fix the wiring.

## 4. Drag a tile

- Drag **Nightmare Bonnie** to **Left Door**. Bonnie should appear at
  the left door (flash the light / check the door — he should be there).
- Drag **Nightmare Freddy** to **Bedroom (you)**. Expect the black flash
  and a game over — that's the attack working.
- Try any other tile/drop you like; the console logs every move
  (`[radar-bridge] move ...`).

Tell me what happened for each drag (moved / nothing / error in console).
If a drag does nothing, paste any red console errors too.

## What this proves

If the probe finds the objects and a drag moves one, the hook is done —
no Fusion edit, no Developer re-export needed. If the probe comes back
empty or a drag no-ops, the fallback is the .mfa edit in HOOK.md
(Fusion Free can view the events; HTML5 re-export still needs Developer).
