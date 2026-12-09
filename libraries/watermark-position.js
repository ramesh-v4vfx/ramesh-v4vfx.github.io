/*
 * watermark-position.js  -  RameshVerse
 *
 * Keeps the "rameshverse.com" watermark (#watermark) just above the
 * "DRAG TO ROTATE / SCROLL / PINCH TO ZOOM" line (#hint), on desktop and mobile.
 * When the hint is hidden (intro, surface view, flight, HIDE HUD) the watermark
 * drops back to wherever the page's own CSS puts it (the bottom edge).
 *
 * USE: add one line to a moon app, anywhere before </body>:
 *
 *     <script src="/libraries/watermark-position.js"></script>
 *
 * Needs nothing else. The page just has to have #watermark and #hint.
 * To change the gap between watermark and hint, edit GAP below.
 */
(function () {
  'use strict';

  var GAP = 8;   // px between the watermark and the top of the hint line
  var HIDE_CLASSES = ['intro', 'surf', 'flying', 'hud-hidden'];

  function update() {
    var wm = document.getElementById('watermark');
    var hint = document.getElementById('hint');
    if (!wm || !hint) return;

    var hidden = HIDE_CLASSES.some(function (c) { return document.body.classList.contains(c); });
    var cs = getComputedStyle(hint);
    if (cs.display === 'none' || cs.visibility === 'hidden') hidden = true;

    if (hidden) {
      wm.style.removeProperty('bottom');            // back to the page's own CSS
    } else {
      var r = hint.getBoundingClientRect();
      wm.style.bottom = Math.max(0, window.innerHeight - r.top + GAP) + 'px';
    }
  }

  function start() {
    var wm = document.getElementById('watermark');
    if (!wm) return;
    wm.style.transition = 'bottom .3s';

    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.addEventListener('load', update);

    // hint shown/hidden by a body class (intro, surf, flying, hud-hidden)
    new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // hint changes size (e.g. its text is swapped for the shorter mobile version)
    var hint = document.getElementById('hint');
    if (hint && window.ResizeObserver) new ResizeObserver(update).observe(hint);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
