/*
  RameshVerse — Merry Christmas greeting (seasonal)
  -------------------------------------------------
  Shows a full-screen snow-and-fireworks greeting from 24 to 31 December (visitor's local date),
  once per visitor per year, then lets them press a button to enter the site.
  Works for any year automatically.

  Add ONE line to the homepage, just before </body>:
      <script src="/seasonal/merry-christmas.js" defer></script>

  Test it any time:  https://rameshverse.com/?christmas=preview
  Reset "already seen": open the browser console and run
      localStorage.removeItem('rv-christmas-seen')
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'rv-christmas-seen';

  // ---- 1. Decide whether to show -------------------------------------------
  var now = new Date();
  // Shows 24-31 December. Change FIRST_DAY / LAST_DAY to widen or narrow the window.
  var FIRST_DAY = 24, LAST_DAY = 31;
  var isChristmasDay = now.getMonth() === 11 && now.getDate() >= FIRST_DAY && now.getDate() <= LAST_DAY;
  var isPreview = /[?&]christmas=preview\b/.test(location.search);

  if (!isChristmasDay && !isPreview) return;

  var year = now.getFullYear();

  if (!isPreview) {
    try {
      if (localStorage.getItem(STORAGE_KEY) === String(year)) return; // already seen this year
    } catch (e) { /* storage blocked: just show it */ }
  }

  // ---- 2. Build the overlay ------------------------------------------------
  var style = document.createElement('style');
  style.textContent =
    '#rvXM{position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;text-align:center;padding:20px;' +
    'font-family:"Space Mono","Space Mono Fallback","Courier New",monospace;color:#fff;' +
    'opacity:0;transition:opacity .8s ease}' +
    '#rvXM.show{opacity:1}' +
    '#rvXM.hide{opacity:0;pointer-events:none}' +
    '#rvXM canvas{pointer-events:none;position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#rvXM .ny-text{position:relative;z-index:1;pointer-events:none}' +
    '#rvXM .ny-small{font-size:clamp(11px,2.2vw,16px);letter-spacing:.45em;color:#ff2b2b;margin:0 0 14px;text-transform:uppercase}' +
    '#rvXM .ny-big{font-size:clamp(34px,9vw,96px);font-weight:700;letter-spacing:.08em;margin:0;line-height:1.05;' +
    'text-shadow:0 0 24px rgba(255,43,43,.55)}' +
    '#rvXM .ny-year{font-size:clamp(46px,14vw,150px);font-weight:700;color:#ff2b2b;margin:8px 0 0;line-height:1;' +
    'letter-spacing:.06em;text-shadow:0 0 36px rgba(255,43,43,.7)}' +
    '#rvXM .ny-sub{font-size:clamp(12px,2.4vw,18px);color:#9aa;margin:22px 0 0;letter-spacing:.08em}' +
    '#rvXM button{position:relative;z-index:2;margin-top:34px;padding:14px 30px;font:inherit;font-size:15px;' +
    'letter-spacing:.2em;text-transform:uppercase;color:#fff;background:rgba(255,43,43,.12);' +
    'border:1px solid #ff2b2b;border-radius:4px;cursor:pointer;transition:background .2s,box-shadow .2s}' +
    '#rvXM button:hover,#rvXM button:focus-visible{background:#ff2b2b;box-shadow:0 0 22px rgba(255,43,43,.7);outline:none}';
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.id = 'rvXM';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Merry Christmas ' + year);

  var snowCanvas = document.createElement('canvas');
  overlay.appendChild(snowCanvas);
  var canvas = document.createElement('canvas');
  overlay.appendChild(canvas);

  var text = document.createElement('div');
  text.className = 'ny-text';
  text.innerHTML =
    '<p class="ny-small">RameshVerse wishes you</p>' +
    '<h1 class="ny-big">MERRY CHRISTMAS</h1>' +
    '<p class="ny-year">' + year + '</p>' +
    '<p class="ny-sub">Wishing you a warm and joyful Christmas. - Ramesh Singh</p>';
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
  var sctx = snowCanvas.getContext('2d');
  var flakes = [];
  for (var q = 0; q < 140; q++) {
    flakes.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.4,
                  vy: 0.25 + Math.random() * 0.9, drift: Math.random() * Math.PI * 2 });
  }
  var W = 0, H = 0, dpr = 1;
  var rockets = [];
  var sparks = [];
  var running = true;
  var lastLaunch = 0;
  var lastVolley = -1e9;
  var MAX_SPARKS = 2200;   // safety cap so slow phones don't struggle
  var COLORS = ['#ff2b2b', '#ffd24a', '#ffffff', '#3ddc84', '#ff7a2b', '#ffb3b3', '#5dff8a', '#ffe9a8'];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = overlay.clientWidth;
    H = overlay.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowCanvas.width = W * dpr;
    snowCanvas.height = H * dpr;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  // wait = frames to wait before the rocket lifts off (used to stagger volleys)
  function launch(wait) {
    rockets.push({
      x: W * (0.1 + Math.random() * 0.8),
      y: H,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(H * 0.011 + Math.random() * H * 0.007),
      targetY: H * (0.12 + Math.random() * 0.4),
      color: pick(COLORS),
      wait: wait || 0
    });
  }

  // Big opening / periodic volley: many rockets, staggered
  function volley(n) {
    for (var i = 0; i < n; i++) launch(i * 7 + ((Math.random() * 6) | 0));
  }

  function addSpark(x, y, vx, vy, color, decay, crackle) {
    if (sparks.length >= MAX_SPARKS) return;
    sparks.push({ x: x, y: y, vx: vx, vy: vy, life: 1, decay: decay, color: color, crackle: !!crackle });
  }

  function explode(x, y, color) {
    var kind = Math.random();
    var i, a, s;
    var second = pick(COLORS);

    if (kind < 0.40) {
      // round burst, sometimes two-colour
      var n = 90 + ((Math.random() * 60) | 0);
      for (i = 0; i < n; i++) {
        a = Math.random() * Math.PI * 2;
        s = 0.8 + Math.random() * 4.6;
        addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s,
          Math.random() < 0.6 ? color : second, 0.010 + Math.random() * 0.012);
      }
    } else if (kind < 0.62) {
      // perfect ring
      var m = 60;
      var speed = 3.2 + Math.random() * 1.6;
      for (i = 0; i < m; i++) {
        a = (i / m) * Math.PI * 2;
        addSpark(x, y, Math.cos(a) * speed, Math.sin(a) * speed, color, 0.009 + Math.random() * 0.004);
      }
      // small inner ring in a second colour
      for (i = 0; i < 28; i++) {
        a = (i / 28) * Math.PI * 2;
        addSpark(x, y, Math.cos(a) * speed * 0.5, Math.sin(a) * speed * 0.5, second, 0.012);
      }
    } else if (kind < 0.82) {
      // crackle: sparks that pop into tiny white flashes as they die
      var c = 55 + ((Math.random() * 25) | 0);
      for (i = 0; i < c; i++) {
        a = Math.random() * Math.PI * 2;
        s = 1 + Math.random() * 4;
        addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 0.010 + Math.random() * 0.008, true);
      }
    } else {
      // heart-ish / double shell: big slow shell plus fast core
      for (i = 0; i < 80; i++) {
        a = Math.random() * Math.PI * 2;
        s = 3.4 + Math.random() * 0.8;
        addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 0.009);
      }
      for (i = 0; i < 60; i++) {
        a = Math.random() * Math.PI * 2;
        s = 0.5 + Math.random() * 2;
        addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, '#ffffff', 0.014);
      }
    }
  }

  function frame(t) {
    if (!running) return;

    // snow (own canvas, redrawn every frame so it never streaks)
    sctx.clearRect(0, 0, W, H);
    sctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var f = 0; f < flakes.length; f++) {
      var fl = flakes[f];
      fl.y += fl.vy / H * 1.6;
      fl.drift += 0.012;
      if (fl.y > 1.02) { fl.y = -0.02; fl.x = Math.random(); }
      sctx.globalAlpha = 0.35 + fl.r / 4;
      sctx.beginPath();
      sctx.arc(fl.x * W + Math.sin(fl.drift) * 14, fl.y * H, fl.r, 0, Math.PI * 2);
      sctx.fill();
    }
    sctx.globalAlpha = 1;

    // fade the previous frame (low alpha = longer trails)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // opening volley, then another every ~7 seconds
    if (t - lastVolley > 7000) {
      volley(lastVolley < 0 ? 8 : 6);
      lastVolley = t;
    }

    // steady stream: faster than before, often 2-3 at once
    if (t - lastLaunch > 320) {
      launch(0);
      if (Math.random() < 0.55) launch(4);
      if (Math.random() < 0.20) launch(9);
      lastLaunch = t;
    }

    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      if (r.wait > 0) { r.wait--; continue; }
      r.x += r.vx;
      r.y += r.vy;
      r.vy *= 0.985;
      // little rocket trail
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
      ctx.globalAlpha = 0.35;
      ctx.fillRect(r.x - 1, r.y + 3, 2, 6);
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
      if (p.life <= 0) {
        if (p.crackle) {
          for (var k = 0; k < 4; k++) {
            addSpark(p.x, p.y, (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2, '#ffffff', 0.05 + Math.random() * 0.03);
          }
        }
        sparks.splice(j, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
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
