/*
  RameshVerse — subtle New Year sparkle for the front page (seasonal)
  --------------------------------------------------------------------
  Soft gold and white confetti drifting down the homepage, with small sparkles
  that twinkle on and off, tiny soft fireworks, rising golden champagne bubbles
  and the new year number floating by, from 1 to 7 January
  (visitor's local date), the same period as the Happy New Year greeting.
  It never blocks clicks, stays quiet behind pop-ups, and switches itself off
  for visitors who asked their device to reduce motion. A small switch in the
  bottom-left corner lets any visitor turn it off for the rest of that visit. It comes back
  on the next visit, as a little reminder of the season.

  Add ONE line to the homepage, just before the closing body tag:
      <script src="/seasonal/newyear-effect.js" defer></script>

  Test it any time:  https://rameshverse.com/?newyear=preview
*/
(function () {
  'use strict';

  // ---- When to show ----------------------------------------------------------
  var FIRST_DAY = 1, LAST_DAY = 7;            // January window. Change to widen or narrow.
  var now = new Date();
  var inSeason = now.getMonth() === 0 && now.getDate() >= FIRST_DAY && now.getDate() <= LAST_DAY;
  var isPreview = /[?&]newyear=preview\b/.test(location.search);
  if (!inSeason && !isPreview) return;

  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch (e) { /* ignore */ }

  // ---- Look (all the "subtle" knobs are here) ---------------------------------
  var PIECES_PER_MILLION_PX = 60;   // density: about 55 pieces on a 1280x720 screen
  var MAX_PIECES = 100;
  var MIN_SIZE = 3, MAX_SIZE = 7;   // confetti size in px
  var MIN_SPEED = 22, MAX_SPEED = 50;   // fall speed in px per second (slow)
  var OPACITY = 0.6;                // overall brightness
  var COLORS = ['#ffd24a', '#ffe9a8', '#ffffff', '#ff4b52', '#ffb347', '#9fd4ff'];

  // Twinkling sparkles (four-point glints that fade in and out in random places)
  var SPARKLES_PER_MILLION_PX = 22;   // density: about 20 on a 1280x720 screen
  var MAX_SPARKLES = 36;
  var SPARKLE_MIN = 5, SPARKLE_MAX = 11;                 // glint size in px (centre to tip)
  var SPARKLE_MIN_LIFE = 1.4, SPARKLE_MAX_LIFE = 3.2;    // seconds for one twinkle
  var SPARKLE_COLORS = ['#fff2b8', '#ffffff', '#ffd24a', '#ffe9a8'];

  // Tiny soft fireworks (small, faint bursts in the upper part of the screen)
  var BURST_EVERY_MIN = 3.0, BURST_EVERY_MAX = 6.0;   // seconds between bursts
  var BURST_PARTICLES = 30;
  var BURST_SPEED_MIN = 40, BURST_SPEED_MAX = 105;    // px per second
  var BURST_OPACITY = 0.95;
  var BURST_COLORS = ['#ffd24a', '#fff2b8', '#ffffff', '#ff6b6b', '#9fd4ff', '#ffb347'];

  // Champagne bubbles rising from the bottom
  var BUBBLES_PER_MILLION_PX = 16;    // about 15 on a 1280x720 screen
  var MAX_BUBBLES = 28;
  var BUBBLE_MIN_R = 1.6, BUBBLE_MAX_R = 4.2;
  var BUBBLE_MIN_SPEED = 20, BUBBLE_MAX_SPEED = 48;   // px per second, upward

  // The new year number, floating up and twinkling now and then
  var YEAR_COUNT = 3;                 // how many are on screen at once
  var YEAR_MAX_ALPHA = 0.34;
  var YEAR_MIN_SIZE = 26, YEAR_MAX_SIZE = 46;

  // ---- Canvas on top of the page, click-through -------------------------------
  var canvas = document.createElement('canvas');
  canvas.id = 'rvNewYearSparkle';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;' +
    'z-index:2147482000;';     // above page content, below pop-ups and the greeting
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var pieces = [];
  var sparkles = [];
  var bursts = [];          // fireworks particles
  var flashes = [];         // short glow where a firework opens
  var bubbles = [];
  var years = [];
  var nextBurst = 1.2;      // seconds until the first tiny firework
  // the number shown: this year on 1-7 January (in preview before January: next year)
  var YEAR_TEXT = String(now.getFullYear() + (now.getMonth() === 0 ? 0 : 1));

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function makePiece(anywhere) {
    var round = Math.random() < 0.35;   // some round glitter, some paper strips
    var size = MIN_SIZE + Math.random() * (MAX_SIZE - MIN_SIZE);
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      w: round ? size * 0.6 : size,
      h: round ? size * 0.6 : size * 0.45,
      round: round,
      color: pick(COLORS),
      vy: MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED),
      ph: Math.random() * 6.28,
      sway: 8 + Math.random() * 16,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 2.2,       // spin
      flip: Math.random() * 6.28,             // flutter (fake 3D flip)
      vf: 1.5 + Math.random() * 2.5
    };
  }

  function makeSparkle(anywhere) {
    var life = SPARKLE_MIN_LIFE + Math.random() * (SPARKLE_MAX_LIFE - SPARKLE_MIN_LIFE);
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      size: SPARKLE_MIN + Math.random() * (SPARKLE_MAX - SPARKLE_MIN),
      color: pick(SPARKLE_COLORS),
      life: anywhere ? Math.random() * life : 0,   // spread start times so they don't all pulse together
      dur: life,
      rot: (Math.random() - 0.5) * 0.5
    };
  }

  function drawGlint(x, y, size, rot) {
    // four-point star: long thin points up, down, left and right
    var inner = size * 0.16;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(size, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, size);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-size, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function makeBubble(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 10,
      r: BUBBLE_MIN_R + Math.random() * (BUBBLE_MAX_R - BUBBLE_MIN_R),
      vy: BUBBLE_MIN_SPEED + Math.random() * (BUBBLE_MAX_SPEED - BUBBLE_MIN_SPEED),
      ph: Math.random() * 6.28,
      sway: 4 + Math.random() * 8
    };
  }

  function makeYear(anywhere) {
    var dur = 7 + Math.random() * 3;
    return {
      x: W * (0.08 + Math.random() * 0.84),
      y: H * (0.2 + Math.random() * 0.7),
      size: YEAR_MIN_SIZE + Math.random() * (YEAR_MAX_SIZE - YEAR_MIN_SIZE),
      rot: (Math.random() - 0.5) * 0.35,
      vy: -(5 + Math.random() * 7),
      life: anywhere ? Math.random() * dur : 0,
      dur: dur
    };
  }

  function launchBurst() {
    var cx = W * (0.08 + Math.random() * 0.84);
    var cy = H * (0.1 + Math.random() * 0.5);
    var base = pick(BURST_COLORS), alt = pick(BURST_COLORS);
    flashes.push({ x: cx, y: cy, life: 0, dur: 0.35, color: base });
    for (var i = 0; i < BURST_PARTICLES; i++) {
      var a = (i / BURST_PARTICLES) * Math.PI * 2 + Math.random() * 0.2;
      var sp = BURST_SPEED_MIN + Math.random() * (BURST_SPEED_MAX - BURST_SPEED_MIN);
      bursts.push({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0, dur: 1.2 + Math.random() * 0.9,
        color: Math.random() < 0.7 ? base : alt, r: 1.5 + Math.random() * 1.3
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(MAX_PIECES, Math.max(25, Math.round(W * H / 1e6 * PIECES_PER_MILLION_PX)));
    while (pieces.length < want) pieces.push(makePiece(true));
    if (pieces.length > want) pieces.length = want;
    var wantS = Math.min(MAX_SPARKLES, Math.max(8, Math.round(W * H / 1e6 * SPARKLES_PER_MILLION_PX)));
    while (sparkles.length < wantS) sparkles.push(makeSparkle(true));
    if (sparkles.length > wantS) sparkles.length = wantS;
    var wantB = Math.min(MAX_BUBBLES, Math.max(6, Math.round(W * H / 1e6 * BUBBLES_PER_MILLION_PX)));
    while (bubbles.length < wantB) bubbles.push(makeBubble(true));
    if (bubbles.length > wantB) bubbles.length = wantB;
    while (years.length < YEAR_COUNT) years.push(makeYear(true));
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

    // the new year number, floating up, fading in and out
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var yi = 0; yi < years.length; yi++) {
      var yr = years[yi];
      yr.life += dt;
      yr.y += yr.vy * dt;
      if (yr.life >= yr.dur) { years[yi] = makeYear(false); continue; }
      var ya = Math.sin(Math.PI * yr.life / yr.dur);
      ctx.save();
      ctx.translate(yr.x, yr.y);
      ctx.rotate(yr.rot);
      ctx.font = '700 ' + Math.round(yr.size) + 'px "Space Mono",ui-monospace,Menlo,Consolas,monospace';
      ctx.globalCompositeOperation = 'lighter';          // add light, so it glows gold on the dark page
      ctx.shadowColor = 'rgba(255,200,60,1)';
      ctx.shadowBlur = 18;
      ctx.globalAlpha = YEAR_MAX_ALPHA * ya * ya;
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(YEAR_TEXT, 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // champagne bubbles
    for (var bi = 0; bi < bubbles.length; bi++) {
      var bb = bubbles[bi];
      bb.y -= bb.vy * dt;
      if (bb.y < -10) { bubbles[bi] = makeBubble(false); continue; }
      var bx = bb.x + Math.sin(t * 1.1 + bb.ph) * bb.sway;
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, bb.y, bb.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath(); ctx.arc(bx, bb.y, bb.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.6;                                   // tiny highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bx - bb.r * 0.35, bb.y - bb.r * 0.35, Math.max(0.6, bb.r * 0.22), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // tiny soft fireworks
    nextBurst -= dt;
    if (nextBurst <= 0) {
      launchBurst();
      nextBurst = BURST_EVERY_MIN + Math.random() * (BURST_EVERY_MAX - BURST_EVERY_MIN);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (var ki = bursts.length - 1; ki >= 0; ki--) {
      var bp = bursts[ki];
      bp.life += dt;
      if (bp.life >= bp.dur) { bursts.splice(ki, 1); continue; }
      bp.vx *= 1 - 1.4 * dt;                // slow down like a real burst
      bp.vy = bp.vy * (1 - 1.4 * dt) + 38 * dt;   // gentle gravity
      bp.x += bp.vx * dt; bp.y += bp.vy * dt;
      var fa = 1 - bp.life / bp.dur;
      ctx.globalAlpha = BURST_OPACITY * fa * fa;
      ctx.fillStyle = bp.color;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2); ctx.fill();
    }
    for (var fi = flashes.length - 1; fi >= 0; fi--) {
      var fl = flashes[fi];
      fl.life += dt;
      if (fl.life >= fl.dur) { flashes.splice(fi, 1); continue; }
      var fk = 1 - fl.life / fl.dur;
      var fr = 26 + 30 * (1 - fk);
      var fg = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fr);
      fg.addColorStop(0, 'rgba(255,240,200,' + (0.55 * fk) + ')');
      fg.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(fl.x - fr, fl.y - fr, fr * 2, fr * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += p.vf * dt;
      if (p.y > H + 12) { pieces[i] = makePiece(false); continue; }
      var x = p.x + Math.sin(t * 0.7 + p.ph) * p.sway;
      var shimmer = 0.55 + 0.45 * Math.abs(Math.sin(p.flip));   // catches the light as it flips
      ctx.globalAlpha = OPACITY * shimmer;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(x, p.y);
      if (p.round) {
        ctx.beginPath(); ctx.arc(0, 0, p.w, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    // twinkling sparkles
    for (var k = 0; k < sparkles.length; k++) {
      var sp = sparkles[k];
      sp.life += dt;
      if (sp.life >= sp.dur) { sparkles[k] = makeSparkle(false); continue; }
      var glow = Math.sin(Math.PI * sp.life / sp.dur);     // fades in, then out
      glow *= glow;
      var sz = sp.size * (0.45 + 0.55 * glow);              // grows as it brightens
      var hr = sz * 2;                                      // soft glow (fades smoothly to nothing)
      var grad = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, hr);
      grad.addColorStop(0, 'rgba(255,236,170,0.35)');
      grad.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.globalAlpha = glow;
      ctx.fillStyle = grad;
      ctx.fillRect(sp.x - hr, sp.y - hr, hr * 2, hr * 2);
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.min(1, 0.95 * glow);           // sharp glint
      drawGlint(sp.x, sp.y, sz, sp.rot);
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
    'padding:5px 9px;' +
    'font:700 10px "Space Mono",ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;' +
    'color:#ffb3b3;background:rgba(10,4,6,.65);border:1px solid rgba(255,107,107,.45);' +
    'border-radius:3px;cursor:pointer;opacity:.55;transition:opacity .2s;';
  toggle.addEventListener('mouseenter', function () { toggle.style.opacity = '1'; });
  toggle.addEventListener('mouseleave', function () { toggle.style.opacity = '.55'; });
  toggle.addEventListener('focus', function () { toggle.style.opacity = '1'; });
  toggle.addEventListener('blur', function () { toggle.style.opacity = '.55'; });

  // Small row in the bottom-left corner: [ON/OFF switch] [replay the greeting]
  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147482001;display:flex;gap:6px;';
  bar.appendChild(toggle);

  var replay = document.createElement('button');
  replay.type = 'button';
  replay.textContent = '▶ GREETING';
  replay.title = 'Watch the New Year greeting again';
  replay.setAttribute('aria-label', 'Watch the New Year greeting again');
  replay.style.cssText = toggle.style.cssText;
  replay.addEventListener('mouseenter', function () { replay.style.opacity = '1'; });
  replay.addEventListener('mouseleave', function () { replay.style.opacity = '.55'; });
  replay.addEventListener('focus', function () { replay.style.opacity = '1'; });
  replay.addEventListener('blur', function () { replay.style.opacity = '.55'; });
  replay.addEventListener('click', function () { if (window.rvPlayNewYearGreeting) window.rvPlayNewYearGreeting(); });
  bar.appendChild(replay);
  document.body.appendChild(bar);
  // Only show the replay button if the greeting script is on this page
  function syncReplay() { replay.style.display = window.rvPlayNewYearGreeting ? '' : 'none'; }
  if (document.readyState === 'complete') syncReplay(); else window.addEventListener('load', syncReplay);

  function apply() {
    toggle.textContent = off ? 'SPARKLE: OFF' : 'SPARKLE: ON';
    toggle.setAttribute('aria-label', off ? 'Turn the sparkle on' : 'Turn the sparkle off');
    toggle.title = off ? 'Turn the sparkle on' : 'Turn the sparkle off';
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

