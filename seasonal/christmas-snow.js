/*
  RameshVerse — subtle Christmas snowfall for the front page (seasonal)
  ----------------------------------------------------------------------
  A light, slow snowfall over the homepage from 24 to 31 December
  (visitor's local date), the same period as the Merry Christmas greeting.
  It never blocks clicks, stays quiet behind pop-ups, and switches itself off
  for visitors who asked their device to reduce motion. A small switch in the
  bottom-left corner lets any visitor turn it off for the rest of that visit. It comes back
  on the next visit, as a little reminder of the season.

  Add ONE line to the homepage, just before the closing body tag:
      <script src="/seasonal/christmas-snow.js" defer></script>

  Test it any time:  https://rameshverse.com/?christmas=preview
*/
(function () {
  'use strict';

  // ---- When to show ----------------------------------------------------------
  var FIRST_DAY = 24, LAST_DAY = 31;          // December window. Change to widen or narrow.
  var now = new Date();
  var inSeason = now.getMonth() === 11 && now.getDate() >= FIRST_DAY && now.getDate() <= LAST_DAY;
  var isPreview = /[?&]christmas=preview\b/.test(location.search);
  if (!inSeason && !isPreview) return;

  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch (e) { /* ignore */ }

  // ---- Look (all the "subtle" knobs are here) ---------------------------------
  var FLAKES_PER_MILLION_PX = 85;   // density: about 80 flakes on a 1280x720 screen
  var MAX_FLAKES = 140;
  var MIN_R = 0.8, MAX_R = 2.2;     // flake size in px
  var MIN_SPEED = 18, MAX_SPEED = 45;   // fall speed in px per second (slow)
  var OPACITY = 0.7;                // overall brightness of the snow
  var GLOW = 0.45;                  // strength of the soft glow around each flake (0 = none)
  var GLOW_SIZE = 5;                // glow radius, as a multiple of the flake size
  var TWINKLE = 0.25;               // how much flakes gently brighten and dim (0 = steady)

  // ---- Canvas on top of the page, click-through -------------------------------
  var canvas = document.createElement('canvas');
  canvas.id = 'rvChristmasSnow';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;' +
    'z-index:2147482000;';     // above page content, below pop-ups and the greeting
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');

  // One soft glow image, drawn once and reused for every flake (keeps it light on the CPU)
  var glowSprite = document.createElement('canvas');
  glowSprite.width = glowSprite.height = 64;
  (function () {
    var g = glowSprite.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(220,235,255,1)');
    grad.addColorStop(0.25, 'rgba(200,222,255,0.55)');
    grad.addColorStop(1, 'rgba(180,210,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  })();
  var W = 0, H = 0, dpr = 1;
  var flakes = [];

  function makeFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -5,
      r: MIN_R + Math.random() * (MAX_R - MIN_R),
      vy: MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED),
      ph: Math.random() * 6.28,
      sway: 6 + Math.random() * 12
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(MAX_FLAKES, Math.max(25, Math.round(W * H / 1e6 * FLAKES_PER_MILLION_PX)));
    while (flakes.length < want) flakes.push(makeFlake(true));
    if (flakes.length > want) flakes.length = want;
  }
  resize();
  window.addEventListener('resize', resize);

  var last = 0, t = 0, raf = 0;
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!last) last = ts;
    var dt = (ts - last) / 1000; last = ts;
    if (dt > 0.05) dt = 0.05;
    t += dt;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt;
      var x = f.x + Math.sin(t * 0.8 + f.ph) * f.sway;
      if (f.y > H + 5) { flakes[i] = makeFlake(false); continue; }
      var size = 0.45 + 0.55 * (f.r / MAX_R);                       // bigger flakes slightly brighter
      var tw = 1 - TWINKLE + TWINKLE * (0.5 + 0.5 * Math.sin(t * 2.2 + f.ph * 3));
      var a = OPACITY * size * tw;
      // soft glow
      var gs = f.r * GLOW_SIZE;
      ctx.globalAlpha = Math.min(1, a * GLOW);
      ctx.drawImage(glowSprite, x - gs, f.y - gs, gs * 2, gs * 2);
      // bright core
      ctx.globalAlpha = Math.min(1, a * 1.25);
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---- On/off switch for visitors (lasts for this visit only: it is back on next time) --
  var PREF_KEY = 'rv-seasonal-effects';      // kept only while this browser tab stays open
  function readOff() { try { return sessionStorage.getItem(PREF_KEY) === 'off'; } catch (e) { return false; } }
  function saveOff(v) { try { sessionStorage.setItem(PREF_KEY, v ? 'off' : 'on'); } catch (e) { /* ignore */ } }

  var off = readOff();
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.style.cssText =
    'position:fixed;left:12px;bottom:12px;z-index:2147482001;padding:5px 9px;' +
    'font:700 10px "Space Mono",ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;' +
    'color:#ffb3b3;background:rgba(10,4,6,.65);border:1px solid rgba(255,107,107,.45);' +
    'border-radius:3px;cursor:pointer;opacity:.55;transition:opacity .2s;';
  toggle.addEventListener('mouseenter', function () { toggle.style.opacity = '1'; });
  toggle.addEventListener('mouseleave', function () { toggle.style.opacity = '.55'; });
  toggle.addEventListener('focus', function () { toggle.style.opacity = '1'; });
  toggle.addEventListener('blur', function () { toggle.style.opacity = '.55'; });
  document.body.appendChild(toggle);

  function apply() {
    toggle.textContent = off ? 'SNOW: OFF' : 'SNOW: ON';
    toggle.setAttribute('aria-label', off ? 'Turn snowfall on' : 'Turn snowfall off');
    toggle.title = off ? 'Turn snowfall on' : 'Turn snowfall off';
    canvas.style.display = off ? 'none' : 'block';
    if (off) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      ctx.clearRect(0, 0, W, H);
    } else if (!raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  toggle.addEventListener('click', function () { off = !off; saveOff(off); apply(); });
  apply();
})();

