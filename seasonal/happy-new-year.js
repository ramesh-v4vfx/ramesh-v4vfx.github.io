/*
  RameshVerse — Happy New Year greeting (seasonal)
  -------------------------------------------------
  Full-screen fireworks greeting (with falling confetti, balloons, champagne
  bubbles and party poppers). It does NOT open by itself: the visitor taps the
  GREETING button, and a button lets them return to the site.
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
  // Shows 1-7 January. Change FIRST_DAY / LAST_DAY to widen or narrow the window.
  var FIRST_DAY = 1, LAST_DAY = 7;
  var isNewYearDay = now.getMonth() === 0 && now.getDate() >= FIRST_DAY && now.getDate() <= LAST_DAY;
  var isPreview = /[?&]newyear=preview\b/.test(location.search);

  var year = now.getFullYear();

  // The whole greeting lives in play(). It opens only for the preview link, and
  // the 'replay' button on the homepage calls it (ignoring the day and 'already seen').
  function play(replay) {
    if (document.getElementById('rvNY')) return;     // already on screen
    if (!replay) {
      if (!isNewYearDay && !isPreview) return;
      if (!isPreview) {
        try {
          if (localStorage.getItem(STORAGE_KEY) === String(year)) return; // already seen this year
        } catch (e) { /* storage blocked: just show it */ }
      }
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

    // Second, transparent canvas on top of the fireworks for the party layer
    // (confetti, balloons, bubbles, party poppers). Redrawn clean every frame.
    var pcanvas = document.createElement('canvas');
    pcanvas.style.pointerEvents = 'none';
    overlay.appendChild(pcanvas);

    var text = document.createElement('div');
    text.className = 'ny-text';
    text.innerHTML =
      '<p class="ny-small">RameshVerse wishes you</p>' +
      '<h1 class="ny-big">HAPPY NEW YEAR</h1>' +
      '<p class="ny-year">' + year + '</p>' +
      '<p class="ny-sub">May this year be full of curiosity, discoveries and clear skies. - Ramesh Singh</p>';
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
    var pctx = pcanvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var rockets = [];
    var sparks = [];
    var running = true;
    var lastLaunch = 0;
    var lastVolley = -1e9;
    var MAX_SPARKS = 2200;   // safety cap so slow phones don't struggle
    var COLORS = ['#ff2b2b', '#ffd24a', '#ffffff', '#4ad1ff', '#ff7a2b', '#b36bff', '#5dff8a', '#ff5fb0'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = overlay.clientWidth;
      H = overlay.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pcanvas.width = W * dpr;
      pcanvas.height = H * dpr;
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

      drawParty(t);                 // confetti, balloons, bubbles, poppers (own canvas)

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // ---- 3b. Party layer: confetti, balloons, bubbles, party poppers ------------
    // Knobs: change the numbers to get more or less of each.
    var CONFETTI_RAIN = 70;        // pieces of confetti falling gently at any time
    var BALLOONS = 6;              // balloons floating up
    var BUBBLES = 26;              // champagne bubbles
    var POPPER_EVERY = [3500, 7000];   // ms between party poppers (min, max)
    var PARTY_COLORS = ['#ff2b2b', '#ffd24a', '#ffffff', '#4ad1ff', '#ff7a2b', '#b36bff', '#5dff8a', '#ff5fb0'];
    var confetti = [], balloons = [], bubbles = [], streamers = [];
    var nextPopper = 1800, lastParty = 0;

    function makeConfetti(x, y, vx, vy, burst) {
      return {
        x: x, y: y, vx: vx, vy: vy, burst: !!burst,
        w: 4 + Math.random() * 5, h: 7 + Math.random() * 7,
        round: Math.random() < 0.3,
        color: pick(PARTY_COLORS),
        ang: Math.random() * 6.28, spin: (Math.random() - 0.5) * 8,
        flip: Math.random() * 6.28, flipSpeed: 3 + Math.random() * 5,
        sway: Math.random() * 6.28
      };
    }
    function makeBalloon(anywhere) {
      var r = 16 + Math.random() * 12;
      return {
        x: Math.random() * W, y: anywhere ? H * (0.3 + Math.random() * 0.8) : H + r * 3,
        r: r, vy: 22 + Math.random() * 22, ph: Math.random() * 6.28, sway: 10 + Math.random() * 16,
        color: pick(PARTY_COLORS)
      };
    }
    function makeBubble(anywhere) {
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10,
        r: 1.5 + Math.random() * 3.5, vy: 30 + Math.random() * 50,
        ph: Math.random() * 6.28, sway: 4 + Math.random() * 8
      };
    }
    function popper(fromLeft) {
      // a party popper in a bottom corner: a puff of confetti and curly streamers shot upward
      var x = fromLeft ? W * 0.04 : W * 0.96, y = H * 0.96;
      var dir = fromLeft ? 1 : -1;
      for (var i = 0; i < 46; i++) {
        var a = -Math.PI / 2 + dir * (0.15 + Math.random() * 0.75) * (0.3 + Math.random() * 0.7);
        var sp = 5 + Math.random() * 9;
        confetti.push(makeConfetti(x, y, Math.cos(a) * sp * 60, Math.sin(a) * sp * 60 * (0.8 + Math.random() * 0.5), true));
      }
      for (var k = 0; k < 7; k++) {
        var a2 = -Math.PI / 2 + dir * (0.1 + Math.random() * 0.7);
        var sp2 = 7 + Math.random() * 7;
        streamers.push({ x: x, y: y, vx: Math.cos(a2) * sp2 * 60, vy: Math.sin(a2) * sp2 * 60,
          color: pick(PARTY_COLORS), life: 0, dur: 2.6 + Math.random() * 1.2, trail: [], ph: Math.random() * 6.28 });
      }
    }
    function seedParty() {
      while (balloons.length < BALLOONS) balloons.push(makeBalloon(true));
      while (bubbles.length < BUBBLES) bubbles.push(makeBubble(true));
      for (var i = confetti.length; i < CONFETTI_RAIN; i++) {
        var c = makeConfetti(Math.random() * W, Math.random() * H, 0, 30 + Math.random() * 40, false);
        confetti.push(c);
      }
    }
    seedParty();

    function drawParty(ts) {
      var dt = lastParty ? (ts - lastParty) / 1000 : 0.016;
      lastParty = ts;
      if (dt > 0.05) dt = 0.05;
      var c = pctx, tt = ts / 1000, i;
      c.clearRect(0, 0, W, H);

      // champagne bubbles (behind everything else here)
      c.lineWidth = 1;
      for (i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        b.y -= b.vy * dt;
        if (b.y < -10) { bubbles[i] = makeBubble(false); continue; }
        var bx = b.x + Math.sin(tt * 1.6 + b.ph) * b.sway;
        c.globalAlpha = 0.5;
        c.strokeStyle = 'rgba(255,230,160,.9)';
        c.beginPath(); c.arc(bx, b.y, b.r, 0, 6.3); c.stroke();
        c.globalAlpha = 0.45; c.fillStyle = '#fff6d6';
        c.beginPath(); c.arc(bx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, 6.3); c.fill();
      }

      // balloons rising, with a little string
      for (i = 0; i < balloons.length; i++) {
        var bl = balloons[i];
        bl.y -= bl.vy * dt;
        if (bl.y < -bl.r * 4) { balloons[i] = makeBalloon(false); continue; }
        var x = bl.x + Math.sin(tt * 0.7 + bl.ph) * bl.sway;
        var tilt = Math.sin(tt * 0.7 + bl.ph + 1.2) * 0.12;
        c.save(); c.translate(x, bl.y); c.rotate(tilt);
        c.globalAlpha = 0.72;
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, bl.r * 1.25); c.quadraticCurveTo(7, bl.r * 1.9, -3, bl.r * 2.7); c.stroke();
        var g = c.createRadialGradient(-bl.r * 0.35, -bl.r * 0.4, bl.r * 0.1, 0, 0, bl.r * 1.15);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, bl.color); g.addColorStop(1, 'rgba(0,0,0,.55)');
        c.fillStyle = bl.color;
        c.beginPath(); c.ellipse(0, 0, bl.r * 0.85, bl.r * 1.1, 0, 0, 6.3); c.fill();
        c.fillStyle = g; c.globalAlpha = 0.55; c.fill();
        c.globalAlpha = 0.72; c.fillStyle = bl.color;                          // knot
        c.beginPath(); c.moveTo(0, bl.r * 1.08); c.lineTo(-3.5, bl.r * 1.32); c.lineTo(3.5, bl.r * 1.32); c.closePath(); c.fill();
        c.restore();
      }

      // confetti: gentle rain plus whatever the poppers shot out
      for (i = confetti.length - 1; i >= 0; i--) {
        var p = confetti[i];
        if (p.burst) {
          p.vx *= 0.955; p.vy = p.vy * 0.955 + 220 * dt;          // slows, then drifts down
          if (p.vy > 70) p.vy = 70;
        } else {
          p.vx = Math.sin(tt * 0.9 + p.sway) * 22;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.ang += p.spin * dt; p.flip += p.flipSpeed * dt;
        if (p.y > H + 20 || p.x < -40 || p.x > W + 40) {
          if (p.burst) { confetti.splice(i, 1); continue; }
          p.y = -15; p.x = Math.random() * W;
        }
        c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
        c.scale(1, Math.cos(p.flip));                              // fake 3-D flutter
        c.globalAlpha = 0.9; c.fillStyle = p.color;
        if (p.round) { c.beginPath(); c.arc(0, 0, p.w * 0.5, 0, 6.3); c.fill(); }
        else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.restore();
      }

      // curly streamers from the poppers
      for (i = streamers.length - 1; i >= 0; i--) {
        var s2 = streamers[i];
        s2.life += dt;
        if (s2.life >= s2.dur) { streamers.splice(i, 1); continue; }
        s2.vx *= 0.96; s2.vy = s2.vy * 0.96 + 140 * dt;
        s2.x += s2.vx * dt; s2.y += s2.vy * dt;
        s2.trail.push({ x: s2.x + Math.sin(s2.life * 14 + s2.ph) * 7, y: s2.y });
        if (s2.trail.length > 26) s2.trail.shift();
        c.strokeStyle = s2.color; c.lineWidth = 2.2; c.lineCap = 'round';
        c.globalAlpha = Math.max(0, 1 - s2.life / s2.dur) * 0.9;
        c.beginPath();
        for (var q = 0; q < s2.trail.length; q++) {
          if (q === 0) c.moveTo(s2.trail[q].x, s2.trail[q].y); else c.lineTo(s2.trail[q].x, s2.trail[q].y);
        }
        c.stroke();
      }
      c.globalAlpha = 1;

      // party poppers go off from the corners now and then
      nextPopper -= dt * 1000;
      if (nextPopper <= 0) {
        popper(Math.random() < 0.5);
        if (Math.random() < 0.4) popper(Math.random() < 0.5);
        nextPopper = POPPER_EVERY[0] + Math.random() * (POPPER_EVERY[1] - POPPER_EVERY[0]);
      }
    }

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
  }

  window.rvPlayNewYearGreeting = function () { play(true); };
  // No automatic pop-up: only the GREETING button (or ?newyear=preview) opens it.
  if (isPreview) play(false);
})();
