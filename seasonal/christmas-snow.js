/*
  RameshVerse — subtle Christmas snowfall for the front page (seasonal)
  ----------------------------------------------------------------------
  A light, slow snowfall over the homepage from 24 to 31 December
  (visitor's local date), the same period as the Merry Christmas greeting.
  "Merry Christmas <year>" also floats up the page, fading in and out.
  Mixed into the snow are a few tiny drifting Christmas charms (little trees,
  Santas, gifts, candy canes, ornaments, stars) and, now and then, a tiny
  Santa sleigh with reindeer flying across the top of the page.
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

  // ---- Tiny greeting text at the top of the page ------------------------------
  // Scrolls away with the page and never blocks clicks. It is added before the
  // reduced-motion check below, so everyone sees it (it does not move).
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

  // Tiny Christmas charms drifting down with the snow
  var CHARMS_PER_MILLION_PX = 9;    // about 8 on a 1280x720 screen
  var MAX_CHARMS = 12;
  var CHARM_MIN = 15, CHARM_MAX = 24;   // charm size in px
  var CHARM_OPACITY = 0.8;
  var CHARM_MIN_SPEED = 14, CHARM_MAX_SPEED = 30;   // slower than the snow

  // Tiny Santa sleigh that flies across now and then
  var SLEIGH = true;                // false = no sleigh
  var SLEIGH_FIRST_AFTER = 5;       // seconds until the first flight
  var SLEIGH_EVERY_MIN = 22, SLEIGH_EVERY_MAX = 40;   // seconds between flights
  var SLEIGH_SIZE = 1;              // 1 = about 80px wide; 0.7 = smaller, 1.3 = bigger
  var SLEIGH_SPEED = 70;            // px per second

  // "Merry Christmas" floating up and twinkling, like the year in the New Year effect
  var WISH_COUNT = 3;                 // how many can be on screen at once
  var WISH_PAUSE_MIN = 10, WISH_PAUSE_MAX = 10;   // quiet seconds between appearances
  var WISH_MAX_ALPHA = 0.5;
  var WISH_MIN_SIZE = 11, WISH_MAX_SIZE = 17;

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

  var WISH_TEXT = 'Merry Christmas';
  var WISH_YEAR = String(now.getFullYear());     // shown on a second line
  var wishes = [];

  function makeWish(i, anywhere) {
    var dur = 7 + Math.random() * 3;
    var size = WISH_MIN_SIZE + Math.random() * (WISH_MAX_SIZE - WISH_MIN_SIZE);
    var half = size * WISH_TEXT.length * 0.31;        // about half the text width
    var room = Math.max(0, W - half * 2 - 16);
    var band = H * 0.75 / WISH_COUNT;                 // one band each, so they don't overlap
    return {
      x: half + 8 + Math.random() * room,
      y: H * 0.25 + band * i + Math.random() * band * 0.8,
      size: size,
      rot: (Math.random() - 0.5) * 0.2,
      vy: -(5 + Math.random() * 6),
      // negative life = still waiting; the first one shows after a few seconds
      life: anywhere ? -(3 + i * 8) : -(WISH_PAUSE_MIN + Math.random() * (WISH_PAUSE_MAX - WISH_PAUSE_MIN)),
      dur: dur
    };
  }

  function drawWishes(dt) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < wishes.length; i++) {
      var w = wishes[i];
      w.life += dt;
      if (w.life < 0) continue;
      w.y += w.vy * dt;
      if (w.life >= w.dur) { wishes[i] = makeWish(i, false); continue; }
      var a = Math.sin(Math.PI * w.life / w.dur);     // fades in, then out
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.rot);
      ctx.font = '700 ' + Math.round(w.size) + 'px "Space Mono",ui-monospace,Menlo,Consolas,monospace';
      ctx.shadowColor = 'rgba(255,43,43,1)';
      ctx.shadowBlur = 14;
      ctx.globalAlpha = WISH_MAX_ALPHA * a;
      ctx.fillStyle = '#ff6b70';
      ctx.fillText(WISH_TEXT, 0, -w.size * 0.6);
      ctx.fillText(WISH_YEAR, 0, w.size * 0.6);
      ctx.restore();
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(MAX_FLAKES, Math.max(25, Math.round(W * H / 1e6 * FLAKES_PER_MILLION_PX)));
    while (flakes.length < want) flakes.push(makeFlake(true));
    if (flakes.length > want) flakes.length = want;
    var wantCharms = Math.min(MAX_CHARMS, Math.max(3, Math.round(W * H / 1e6 * CHARMS_PER_MILLION_PX)));
    while (charms.length < wantCharms) charms.push(makeCharm(true));
    if (charms.length > wantCharms) charms.length = wantCharms;
  }

  var last = 0, t = 0, raf = 0;

  // ---- Tiny charms: each is drawn in a 20x20 box centred on (0,0) -------------
  function drawTree(c) {
    c.fillStyle = '#6b4423'; c.fillRect(-1.6, 7, 3.2, 3);
    c.fillStyle = '#2f9e5a';
    c.beginPath(); c.moveTo(0, -8); c.lineTo(-5.5, -1.5); c.lineTo(5.5, -1.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, -4); c.lineTo(-7, 3.5);  c.lineTo(7, 3.5);  c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, -1); c.lineTo(-8.5, 8);  c.lineTo(8.5, 8);  c.closePath(); c.fill();
    c.fillStyle = '#ffd24a';                                   // star on top
    c.beginPath();
    for (var k = 0; k < 10; k++) {
      var rr = k % 2 ? 1.6 : 3.8, an = -Math.PI / 2 + k * Math.PI / 5;
      c.lineTo(Math.cos(an) * rr, -9 + Math.sin(an) * rr);
    }
    c.closePath(); c.fill();
    var lights = [[-2, -3, '#ff5b5b'], [2.5, 0.5, '#ffd24a'], [-4, 4.5, '#6bb6ff'], [3, 6, '#ff5b5b'], [-1, 1.5, '#ffd24a']];
    for (var l = 0; l < lights.length; l++) {
      c.fillStyle = lights[l][2]; c.beginPath(); c.arc(lights[l][0], lights[l][1], 1, 0, 6.3); c.fill();
    }
  }
  function drawSanta(c) {
    c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(0, 1.5, 5.2, 0, 6.3); c.fill();          // face
    c.fillStyle = '#ffffff';                                                                 // beard
    c.beginPath(); c.moveTo(-5.2, 2.5); c.quadraticCurveTo(0, 12.5, 5.2, 2.5);
    c.quadraticCurveTo(0, 5, -5.2, 2.5); c.fill();
    c.fillStyle = '#d8232a';                                                                 // hat
    c.beginPath(); c.moveTo(-5.6, -1); c.quadraticCurveTo(-4, -9, 3, -9); c.quadraticCurveTo(6, -6, 5.6, -1); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-6.2, -2.2, 12.4, 2.6);                              // brim
    c.beginPath(); c.arc(3.4, -9, 1.9, 0, 6.3); c.fill();                                    // pom-pom
    c.fillStyle = '#222'; c.beginPath(); c.arc(-1.9, 1.2, 0.7, 0, 6.3); c.arc(1.9, 1.2, 0.7, 0, 6.3); c.fill();
  }
  function drawGift(c) {
    c.fillStyle = '#d8232a'; c.fillRect(-6, -3, 12, 10);
    c.fillStyle = '#b01a20'; c.fillRect(-6.5, -5, 13, 3);
    c.fillStyle = '#ffd24a'; c.fillRect(-1, -5, 2, 12);
    c.beginPath(); c.ellipse(-2.6, -7, 2.6, 1.8, -0.5, 0, 6.3); c.ellipse(2.6, -7, 2.6, 1.8, 0.5, 0, 6.3); c.fill();
  }
  function drawCane(c) {
    c.lineCap = 'round';
    c.lineWidth = 3.2; c.strokeStyle = '#ffffff';
    c.beginPath(); c.moveTo(1, 9); c.lineTo(1, -4); c.arc(-2.5, -4, 3.5, 0, -Math.PI, true); c.stroke();
    c.lineWidth = 3.2; c.strokeStyle = '#d8232a'; c.setLineDash([2.2, 2.6]);
    c.beginPath(); c.moveTo(1, 9); c.lineTo(1, -4); c.arc(-2.5, -4, 3.5, 0, -Math.PI, true); c.stroke();
    c.setLineDash([]);
  }
  function drawBauble(c) {
    c.fillStyle = '#ffd24a'; c.fillRect(-1.6, -9, 3.2, 3);
    var g = c.createRadialGradient(-2, -1, 0.5, 0, 1, 8);
    g.addColorStop(0, '#ff9a9a'); g.addColorStop(0.5, '#d8232a'); g.addColorStop(1, '#8c1218');
    c.fillStyle = g; c.beginPath(); c.arc(0, 1, 7, 0, 6.3); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1;
    c.beginPath(); c.arc(0, 1, 4.2, 3.6, 5.2); c.stroke();
  }
  function drawStar(c) {
    c.fillStyle = '#ffd24a'; c.beginPath();
    for (var k = 0; k < 10; k++) {
      var rr = k % 2 ? 3.6 : 9, an = -Math.PI / 2 + k * Math.PI / 5;
      c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath(); c.fill();
  }
  var CHARM_TYPES = [drawTree, drawTree, drawSanta, drawSanta, drawGift, drawCane, drawBauble, drawStar];
  var charms = [];

  function makeCharm(anywhere) {
    var size = CHARM_MIN + Math.random() * (CHARM_MAX - CHARM_MIN);
    return {
      draw: CHARM_TYPES[Math.floor(Math.random() * CHARM_TYPES.length)],
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -size,
      size: size,
      vy: CHARM_MIN_SPEED + Math.random() * (CHARM_MAX_SPEED - CHARM_MIN_SPEED),
      ph: Math.random() * 6.28,
      sway: 8 + Math.random() * 14,
      rot: (Math.random() - 0.5) * 0.5,        // gentle swing, not a spin
      tw: Math.random() * 6.28
    };
  }
  function drawCharms(dt) {
    for (var i = 0; i < charms.length; i++) {
      var c = charms[i];
      c.y += c.vy * dt;
      if (c.y > H + c.size) { charms[i] = makeCharm(false); continue; }
      var x = c.x + Math.sin(t * 0.6 + c.ph) * c.sway;
      var a = CHARM_OPACITY * (0.85 + 0.15 * Math.sin(t * 1.8 + c.tw));
      var sc = c.size / 20;
      ctx.save();
      ctx.translate(x, c.y);
      ctx.globalAlpha = a * 0.22;                                      // soft glow behind it
      var gs = c.size * 1.1;
      ctx.drawImage(glowSprite, -gs, -gs, gs * 2, gs * 2);
      ctx.rotate(Math.sin(t * 0.9 + c.ph) * c.rot);
      ctx.scale(sc, sc);
      ctx.globalAlpha = a;
      c.draw(ctx);
      ctx.restore();
    }
  }

  // ---- Tiny Santa sleigh flying across the top of the page ---------------------
  var sleigh = null, nextSleigh = SLEIGH_FIRST_AFTER, trail = [];
  function launchSleigh() {
    var dir = Math.random() < 0.5 ? 1 : -1;
    sleigh = {
      dir: dir,
      x: dir > 0 ? -140 * SLEIGH_SIZE : W + 140 * SLEIGH_SIZE,
      baseY: H * (0.1 + Math.random() * 0.22),
      ph: Math.random() * 6.28
    };
  }
  function drawReindeer(c, nose) {
    c.strokeStyle = '#8a5a34'; c.fillStyle = '#8a5a34'; c.lineWidth = 1.3; c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, 6.3); c.fill();                    // body
    c.beginPath(); c.moveTo(4, -1); c.lineTo(7, -5); c.stroke();                   // neck
    c.beginPath(); c.arc(8, -5.5, 2.2, 0, 6.3); c.fill();                          // head
    c.lineWidth = 0.9;                                                             // antlers
    c.beginPath(); c.moveTo(8, -7.5); c.lineTo(7, -10.5); c.moveTo(7.4, -9.3); c.lineTo(5.6, -10);
    c.moveTo(8.6, -7.5); c.lineTo(10, -10.5); c.moveTo(9.7, -9.3); c.lineTo(11.4, -10); c.stroke();
    c.lineWidth = 1.2;                                                             // legs, mid-gallop
    var sw = Math.sin(t * 9) * 2.4;
    c.beginPath(); c.moveTo(-4, 2); c.lineTo(-4 - sw, 6.5); c.moveTo(-2, 2); c.lineTo(-2 + sw, 6.5);
    c.moveTo(3, 2); c.lineTo(3 + sw, 6.5); c.moveTo(5, 2); c.lineTo(5 - sw, 6.5); c.stroke();
    if (nose) {
      c.fillStyle = 'rgba(255,60,60,.35)'; c.beginPath(); c.arc(10.2, -5.2, 3.4, 0, 6.3); c.fill();
      c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(10.2, -5.2, 1.3, 0, 6.3); c.fill();
    }
  }
  function drawSleighShape(c) {
    c.strokeStyle = '#ffd24a'; c.lineWidth = 1.4; c.lineCap = 'round';           // runner
    c.beginPath(); c.moveTo(-11, 9); c.lineTo(11, 9); c.quadraticCurveTo(15, 9, 14, 4); c.stroke();
    c.beginPath(); c.moveTo(-6, 9); c.lineTo(-6, 5); c.moveTo(6, 9); c.lineTo(6, 5); c.stroke();
    c.fillStyle = '#d8232a';                                                       // body
    c.beginPath(); c.moveTo(-12, -2); c.lineTo(13, -2); c.quadraticCurveTo(12, 6, 6, 6); c.lineTo(-10, 6);
    c.quadraticCurveTo(-13, 5, -12, -2); c.closePath(); c.fill();
    c.fillStyle = '#8a5a34'; c.beginPath(); c.arc(-8, -4, 4.4, 0, 6.3); c.fill();   // sack of gifts
    c.fillStyle = '#ffd24a'; c.fillRect(-9, -8.2, 2, 2);
    c.save(); c.translate(1, -5.5); c.scale(0.55, 0.55); drawSanta(c); c.restore(); // Santa
  }
  function drawSleighFlight(dt) {
    if (!SLEIGH) return;
    if (!sleigh) {
      nextSleigh -= dt;
      if (nextSleigh <= 0) launchSleigh();
    } else {
      sleigh.x += sleigh.dir * SLEIGH_SPEED * dt;
      var y = sleigh.baseY + Math.sin(t * 1.4 + sleigh.ph) * 7;
      var sc = SLEIGH_SIZE;
      // little trail of twinkling dust
      if (Math.random() < dt * 22) {
        trail.push({ x: sleigh.x - sleigh.dir * 60 * sc, y: y + (Math.random() - 0.5) * 10, life: 0, dur: 1.3 + Math.random() * 0.8 });
      }
      // reindeer and sleigh, facing the direction of travel
      ctx.save();
      ctx.translate(sleigh.x, y);
      ctx.scale(sc * sleigh.dir, sc);
      ctx.globalAlpha = 0.9;
      ctx.save(); ctx.translate(62, 1);  ctx.scale(0.8, 0.8); drawReindeer(ctx, true);  ctx.restore();
      ctx.save(); ctx.translate(40, 2);  ctx.scale(0.8, 0.8); drawReindeer(ctx, false); ctx.restore();
      ctx.strokeStyle = 'rgba(255,210,74,.8)'; ctx.lineWidth = 0.7;               // reins
      ctx.beginPath(); ctx.moveTo(14, -1); ctx.lineTo(36, 1); ctx.moveTo(46, 1); ctx.lineTo(58, 0); ctx.stroke();
      drawSleighShape(ctx);
      ctx.restore();
      var gone = sleigh.dir > 0 ? sleigh.x > W + 140 * sc : sleigh.x < -140 * sc;
      if (gone) {
        sleigh = null;
        nextSleigh = SLEIGH_EVERY_MIN + Math.random() * (SLEIGH_EVERY_MAX - SLEIGH_EVERY_MIN);
      }
    }
    for (var i = trail.length - 1; i >= 0; i--) {
      var p = trail[i];
      p.life += dt;
      if (p.life >= p.dur) { trail.splice(i, 1); continue; }
      var k = 1 - p.life / p.dur;
      ctx.globalAlpha = 0.7 * k * (0.6 + 0.4 * Math.sin(t * 14 + i));
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(p.x, p.y + p.life * 10, 1.1 + k, 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  resize();
  window.addEventListener('resize', resize);
  for (var wi = 0; wi < WISH_COUNT; wi++) wishes.push(makeWish(wi, true));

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
    drawWishes(dt);
    drawCharms(dt);
    drawSleighFlight(dt);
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
  replay.title = 'Watch the Christmas greeting again';
  replay.setAttribute('aria-label', 'Watch the Christmas greeting again');
  replay.style.cssText = toggle.style.cssText;
  replay.addEventListener('mouseenter', function () { replay.style.opacity = '1'; });
  replay.addEventListener('mouseleave', function () { replay.style.opacity = '.55'; });
  replay.addEventListener('focus', function () { replay.style.opacity = '1'; });
  replay.addEventListener('blur', function () { replay.style.opacity = '.55'; });
  replay.addEventListener('click', function () { if (window.rvPlayChristmasGreeting) window.rvPlayChristmasGreeting(); });
  bar.appendChild(replay);
  document.body.appendChild(bar);
  // Only show the replay button if the greeting script is on this page
  function syncReplay() { replay.style.display = window.rvPlayChristmasGreeting ? '' : 'none'; }
  if (document.readyState === 'complete') syncReplay(); else window.addEventListener('load', syncReplay);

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

