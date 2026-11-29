// FNAF 4 radar hack — clean overlay, written from scratch.
// Right-side constant radar. Hold a tile, drag to a house location, release.
// Works with mouse and touch (pointer events), not just HTML5 drag.
// On drop it sets window.__fnaf4RadarMove and fires a 'fnaf4-radar-move' event,
// and shows the move in the panel. See MAP.md for the .cch hook limit:
// the Clickteam game data (.cch inside resources.zip) holds the real
// animatronic location variables — this overlay alone cannot change them.
(function () {
  var ANIMATRONICS = [
    'Nightmare Freddy', 'Nightmare Bonnie', 'Nightmare Chica',
    'Nightmare Foxy', 'Nightmare Fredbear', 'Nightmare', 'Plushtrap'
  ];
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
      t.textContent = name;
      t.dataset.animatronic = name;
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
  window.FNAF4Radar = { ANIMATRONICS: ANIMATRONICS, LOCATIONS: LOCATIONS, moveAnimatronic: moveAnimatronic, buildRadar: buildRadar };
})();
