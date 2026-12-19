/*
  RameshVerse — Happy New Year greeting (seasonal)
  -------------------------------------------------
  Shows a full-screen fireworks greeting on 1 January (visitor's local date),
  once per visitor per year, then lets them press a button to enter the site.
  Works for any year automatically: on 01/01/2027 it says "2027".

  Add ONE line to the homepage, just before </body>:
      <script src="/seasonal/happy-new-year.js" defer></script>

  Test it any time:  https://rameshverse.com/?newyear=preview
  Reset "already seen": open the browser console and run
      localStorage.removeItem('rv-newyear-seen')
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'rv-newyear-seen';

  // ---- 1. Decide whether to show -------------------------------------------
  var now = new Date();
  var isNewYearDay = now.getMonth() === 0 && now.getDate() === 1;
  var isPreview = /[?&]newyear=preview\b/.test(location.search);

  if (!isNewYearDay && !isPreview) return;

  var year = now.getFullYear();

  if (!isPreview) {
    try {
      if (localStorage.getItem(STORAGE_KEY) === String(year)) return; // already seen this year
    } catch (e) { /* storage blocked: just show it */ }
  }

  // ---- 2. Build the overlay ------------------------------------------------
  var style = document.createElement('style');
  style.textContent =
    '#rvNY{position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;text-align:center;padding:20px;' +
    'font-family:"Space Mono","Space Mono Fallback","Courier New",monospace;color:#fff;' +
    'opacity:0;transition:opacity .8s ease}' +
    '#rvNY.show{opacity:1}' +
    '#rvNY.hide{opacity:0;pointer-events:none}' +
    '#rvNY canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#rvNY .ny-text{position:relative;z-index:1;pointer-events:none}' +
    '#rvNY .ny-small{font-size:clamp(11px,2.2vw,16px);letter-spacing:.45em;color:#ff2b2b;margin:0 0 14px;text-transform:uppercase}' +
    '#rvNY .ny-big{font-size:clamp(34px,9vw,96px);font-weight:700;letter-spacing:.08em;margin:0;line-height:1.05;' +
    'text-shadow:0 0 24px rgba(255,43,43,.55)}' +
    '#rvNY .ny-year{font-size:clamp(46px,14vw,150px);font-weight:700;color:#ff2b2b;margin:8px 0 0;line-height:1;' +
    'letter-spacing:.06em;text-shadow:0 0 36px rgba(255,43,43,.7)}' +
    '#rvNY .ny-sub{font-size:clamp(12px,2.4vw,18px);color:#9aa;margin:22px 0 0;letter-spacing:.08em}' +
    '#rvNY button{position:relative;z-index:2;margin-top:34px;padding:14px 30px;font:inherit;font-size:15px;' +
    'letter-spacing:.2em;text-transform:uppercase;color:#fff;background:rgba(255,43,43,.12);' +
    'border:1px solid #ff2b2b;border-radius:4px;cursor:pointer;transition:background .2s,box-shadow .2s}' +
    '#rvNY button:hover,#rvNY button:focus-visible{background:#ff2b2b;box-shadow:0 0 22px rgba(255,43,43,.7);outline:none}';
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.id = 'rvNY';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Happy New Year ' + year);

  var canvas = document.createElement('canvas');
  overlay.appendChild(canvas);

  var text = document.createElement('div');
  text.className = 'ny-text';
  text.innerHTML =
    '<p class="ny-small">RameshVerse wishes you</p>' +
    '<h1 class="ny-big">HAPPY NEW YEAR</h1>' +
    '<p class="ny-year">' + year + '</p>' +
    '<p class="ny-sub">May this year be full of curiosity, discoveries and clear skies.</p>';
  overlay.appendChild(text);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Enter RameshVerse';
  overlay.appendChild(btn);

  document.body.appendChild(overlay);
  var prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(function () { overlay.classList.add('show'); });
  btn.focus({ preventScroll: true });

  // ---- 3. Fireworks --------------------------------------------------------
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var rockets = [];
  var sparks = [];
  var running = true;
  var lastLaunch = 0;
  var COLORS = ['#ff2b2b', '#ffd24a', '#ffffff', '#4ad1ff', '#ff7a2b', '#b36bff'];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = overlay.clientWidth;
    H = overlay.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function launch() {
    rockets.push({
      x: W * (0.15 + Math.random() * 0.7),
      y: H,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -(H * 0.011 + Math.random() * H * 0.006),
      targetY: H * (0.15 + Math.random() * 0.35),
      color: COLORS[(Math.random() * COLORS.length) | 0]
    });
  }

  function explode(x, y, color) {
    var count = 70 + ((Math.random() * 40) | 0);
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 1 + Math.random() * 4.2;
      sparks.push({
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: Math.random() < 0.7 ? color : '#ffffff'
      });
    }
  }

  function frame(t) {
    if (!running) return;

    // fade the previous frame to leave trails
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    if (t - lastLaunch > 650) {
      launch();
      if (Math.random() < 0.35) launch();
      lastLaunch = t;
    }

    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy *= 0.985;
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
      if (r.y <= r.targetY || Math.abs(r.vy) < 1.2) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (var j = sparks.length - 1; j >= 0; j--) {
      var p = sparks[j];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.045; // gravity
      p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(j, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- 4. Close ------------------------------------------------------------
  function close() {
    if (!isPreview) {
      try { localStorage.setItem(STORAGE_KEY, String(year)); } catch (e) { /* ignore */ }
    }
    overlay.classList.add('hide');
    document.body.style.overflow = prevOverflow;
    window.removeEventListener('resize', resize);
    document.removeEventListener('keydown', onKey);
    setTimeout(function () {
      running = false;
      overlay.remove();
      style.remove();
    }, 900);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  btn.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
})();
