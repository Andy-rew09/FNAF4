// FNAF 4 radar hack — clean overlay, written from scratch.
// Right-side constant radar. Hold a tile, drag to a house location, release.
// Works with mouse and touch (pointer events), not just HTML5 drag.
// On drop it sets window.__fnaf4RadarMove and fires a 'fnaf4-radar-move' event,
// and shows the move in the panel. See MAP.md for the .cch hook limit:
// the Clickteam game data (.cch inside resources.zip) holds the real
// animatronic location variables — this overlay alone cannot change them.
// v3 (2026-11-29): LIVE TRACKER — each tile shows a small label with where
// that animatronic actually is right now, from the bridge's getLocations()
// (fired as 'fnaf4-radar-locations' every ~500 ms). Freddy's label is his
// meter (Freddy counter / 80); Plushtrap says "Minigame only".
(function () {
  var ANIMATRONICS = [
    'Nightmare Freddy', 'Nightmare Bonnie', 'Nightmare Chica',
    'Nightmare Foxy', 'Nightmare Fredbear', 'Nightmare', 'Plushtrap'
  ];
  var SHORT_KEY = {
    'Nightmare Freddy': 'freddy', 'Nightmare Bonnie': 'bonnie',
    'Nightmare Chica': 'chica', 'Nightmare Foxy': 'foxy',
    'Nightmare Fredbear': 'fredbear', 'Nightmare': 'nightmare',
    'Plushtrap': 'plushtrap'
  };
  var LOCATIONS = [
    { id: 'left-door', label: 'Left Door' },
    { id: 'right-door', label: 'Right Door' },
    { id: 'closet', label: 'Closet' },
    { id: 'bed', label: 'Bed' },
    { id: 'left-hall', label: 'Left Hall' },
    { id: 'right-hall', label: 'Right Hall' },
    { id: 'bedroom', label: 'Bedroom (you)' }
  ];

  function moveAnimatronic(animatronic, location) {
    var move = { animatronic: animatronic, location: location, time: Date.now() };
    window.__fnaf4RadarMove = move;
    try {
      window.__fnaf4RadarMoves = window.__fnaf4RadarMoves || [];
      window.__fnaf4RadarMoves.push(move);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('fnaf4-radar-move', { detail: move }));
    var last = document.getElementById('fnaf4-radar-last');
    if (last) last.textContent = animatronic + ' -> ' + location;
    console.log('[FNAF4 Radar]', animatronic, '->', location);
    return move;
  }

  function buildRadar() {
    var panel = document.getElementById('fnaf4-radar');
    if (panel) panel.remove();
    panel = document.createElement('div');
    panel.id = 'fnaf4-radar';
    panel.innerHTML =
      '<h2>RADAR</h2>' +
      '<div class="tiles"></div>' +
      '<div class="map"></div>' +
      '<div id="fnaf4-radar-last">Hold a tile, drag it to a room</div>';
    document.body.appendChild(panel);
    var tiles = panel.querySelector('.tiles');
    var map = panel.querySelector('.map');
    var ghost = null, dragName = null, overSpot = null;

    function clearOver() {
      if (overSpot) overSpot.classList.remove('over');
      overSpot = null;
    }
    function spotAt(x, y) {
      var el = document.elementFromPoint(x, y);
      if (!el) return null;
      return el.closest ? el.closest('.spot') : null;
    }
    function endDrag(x, y, cancelled) {
      if (ghost) { ghost.remove(); ghost = null; }
      var spot = (!cancelled && x != null) ? spotAt(x, y) : null;
      if (spot && dragName) moveAnimatronic(dragName, spot.dataset.location);
      clearOver();
      dragName = null;
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onCancel, true);
    }
    function onMove(e) {
      if (!ghost) return;
      e.preventDefault();
      ghost.style.left = (e.clientX + 12) + 'px';
      ghost.style.top = (e.clientY - 14) + 'px';
      var spot = spotAt(e.clientX, e.clientY);
      if (spot !== overSpot) { clearOver(); overSpot = spot; if (spot) spot.classList.add('over'); }
    }
    function onUp(e) { endDrag(e.clientX, e.clientY, false); }
    function onCancel() { endDrag(null, null, true); }

    ANIMATRONICS.forEach(function (name) {
      var t = document.createElement('div');
      t.className = 'tile';
      t.dataset.animatronic = name;
      var nm = document.createElement('div');
      nm.className = 'name';
      nm.textContent = name;
      t.appendChild(nm);
      var loc = document.createElement('div');
      loc.className = 'loc';
      loc.textContent = '—';
      t.appendChild(loc);
      t.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        dragName = name;
        ghost = document.createElement('div');
        ghost.className = 'ghost';
        ghost.textContent = name;
        ghost.style.left = (e.clientX + 12) + 'px';
        ghost.style.top = (e.clientY - 14) + 'px';
        document.body.appendChild(ghost);
        document.addEventListener('pointermove', onMove, true);
        document.addEventListener('pointerup', onUp, true);
        document.addEventListener('pointercancel', onCancel, true);
      });
      tiles.appendChild(t);
    });
    LOCATIONS.forEach(function (loc) {
      var d = document.createElement('div');
      d.className = 'spot';
      d.textContent = loc.label;
      d.dataset.location = loc.id;
      map.appendChild(d);
    });
    return panel;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildRadar);
  } else {
    buildRadar();
  }

  // Live tracker: bridge fires 'fnaf4-radar-locations' every ~500 ms with
  // { shortKey: { location, label, detail } }. Update the small label
  // under each tile; leave tiles alone if the bridge hasn't reported yet.
  window.addEventListener('fnaf4-radar-locations', function (ev) {
    var locs = (ev && ev.detail) || {};
    var tiles = document.querySelectorAll('#fnaf4-radar .tile');
    for (var i = 0; i < tiles.length; i++) {
      var tile = tiles[i];
      var key = SHORT_KEY[tile.dataset.animatronic];
      var info = key && locs[key];
      if (!info) continue;
      var el = tile.querySelector('.loc');
      if (!el) continue;
      var text = info.label || '—';
      if (info.detail) text += ' · ' + info.detail;
      if (el.textContent !== text) el.textContent = text;
    }
  });

  window.FNAF4Radar = { ANIMATRONICS: ANIMATRONICS, LOCATIONS: LOCATIONS, moveAnimatronic: moveAnimatronic, buildRadar: buildRadar };
})();
