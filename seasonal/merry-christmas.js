/*
  RameshVerse — Merry Christmas greeting (seasonal)
  -------------------------------------------------
  Full-screen Christmas greeting. It does NOT open by itself: the visitor
  taps the GREETING button, and a button lets them return to the site.

  What they see: Santa's sleigh flies over snowy rooftops and drops a gift down
  every chimney by itself; each house lights up after its gift (windows and
  roof lights). Snow falls, with gentle fireworks in the sky. It is a
  greeting, not a game: there is nothing to play or click except the button.

  Add ONE line to the homepage, just before the closing body tag:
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

  var year = now.getFullYear();

  // The whole greeting lives in play(). It opens only for the preview link, and
  // the 'replay' button on the homepage calls it (ignoring the day and 'already seen').
  function play(replay) {
    if (document.getElementById('rvXM')) return;     // already on screen
    if (!replay) {
      if (!isChristmasDay && !isPreview) return;
      if (!isPreview) {
        try {
          if (localStorage.getItem(STORAGE_KEY) === String(year)) return; // already seen this year
        } catch (e) { /* storage blocked: just show it */ }
      }
    }

    // ---- 2. Build the overlay ------------------------------------------------
    var style = document.createElement('style');
    style.textContent =
      '#rvXM{position:fixed;inset:0;z-index:2147483600;background:#050818;display:flex;flex-direction:column;' +
      'align-items:center;justify-content:center;text-align:center;padding:20px;' +
      'font-family:"Space Mono","Space Mono Fallback","Courier New",monospace;color:#fff;' +
      'opacity:0;transition:opacity .8s ease}' +
      '#rvXM.show{opacity:1}' +
      '#rvXM.hide{opacity:0;pointer-events:none}' +
      '#rvXM canvas{pointer-events:none;position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '#rvXM .ny-text{position:relative;z-index:1;pointer-events:none}' +
      '#rvXM .ny-small{font-size:clamp(11px,2.2vw,16px);letter-spacing:.45em;color:#ff4b52;margin:0 0 14px;text-transform:uppercase;' +
      'text-shadow:0 0 8px #050818,0 0 14px #050818}' +
      '#rvXM .ny-big{font-size:clamp(34px,9vw,96px);font-weight:700;letter-spacing:.08em;margin:0;line-height:1.05;' +
      'text-shadow:0 0 24px rgba(255,43,43,.55),0 2px 10px #050818}' +
      '#rvXM .ny-year{font-size:clamp(46px,14vw,150px);font-weight:700;color:#ff2b2b;margin:8px 0 0;line-height:1;' +
      'letter-spacing:.06em;text-shadow:0 0 36px rgba(255,43,43,.7),0 2px 10px #050818}' +
      '#rvXM .ny-sub{font-size:clamp(12px,2.4vw,18px);color:#c4d0ee;margin:22px 0 0;letter-spacing:.08em;' +
      'text-shadow:0 0 8px #050818,0 0 14px #050818}' +
      '#rvXM button{position:relative;z-index:2;margin-top:34px;padding:14px 30px;font:inherit;font-size:15px;' +
      'letter-spacing:.2em;text-transform:uppercase;color:#fff;background:rgba(60,6,12,.88);' +
      'border:1px solid #ff2b2b;border-radius:4px;cursor:pointer;transition:background .2s,box-shadow .2s}' +
      '#rvXM button:hover,#rvXM button:focus-visible{background:#ff2b2b;box-shadow:0 0 22px rgba(255,43,43,.7);outline:none}';
    document.head.appendChild(style);

    var overlay = document.createElement('div');
    overlay.id = 'rvXM';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Merry Christmas ' + year);

    var sceneCanvas = document.createElement('canvas');   // bottom layer: sky, houses, Santa, snow
    overlay.appendChild(sceneCanvas);
    var fwCanvas = document.createElement('canvas');      // top layer: gentle fireworks (transparent)
    fwCanvas.style.opacity = '0.5';
    overlay.appendChild(fwCanvas);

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

    // ---- 3. Helpers ----------------------------------------------------------
    var ctx = sceneCanvas.getContext('2d');   // scene (logical units, scaled)
    var fx = fwCanvas.getContext('2d');       // fireworks (real pixels)
    var running = true;
    var dpr = 1, scale = 1;
    var W = 1000, H = 640, groundY = 580;   // scene size in logical units
    var FW = 0, FH = 0;                      // fireworks size in real pixels

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function mix(c1, c2, t) {
      return 'rgb(' + Math.round(lerp(c1[0], c2[0], t)) + ',' + Math.round(lerp(c1[1], c2[1], t)) + ',' + Math.round(lerp(c1[2], c2[2], t)) + ')';
    }

    // ---- 4. The scene: Santa delivers gifts over snowy rooftops ---------------
    var GRAVITY = 900;
    var SPEED = 120;               // how fast the village scrolls past (logical px / s)
    var DROP_COOLDOWN = 0.28;
    var BULB_COLORS = ['#ff4b52', '#ffd25a', '#6fb8ff', '#6fe3a0', '#ffffff'];
    var PALETTE = {
      walls: ['#b5523b', '#6f8fb5', '#c9a86a', '#7a9a6a', '#a56fa5', '#d98c5f'],
      roofs: ['#5a2d2d', '#2d3f5a', '#3b3b4f', '#4a3a2a'],
      gifts: [['#e8212b', '#ffd25a'], ['#2b7de8', '#ffffff'], ['#2fbf6b', '#ffe27a'], ['#a64bd6', '#ffd25a'], ['#ff8c1a', '#ffffff']]
    };

    var anim = 0, world = 0;
    var santa = { x: 240, y: 130, cel: 0, cd: 0 };
    var houses = [], drops = [], parts = [], snow = [], stars = [];
    var nextHouseX = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var iw = overlay.clientWidth, ih = overlay.clientHeight;
      FW = iw; FH = ih;
      fwCanvas.width = iw * dpr; fwCanvas.height = ih * dpr;
      fx.setTransform(dpr, 0, 0, dpr, 0, 0);

      scale = clamp(Math.min(iw / 1000, ih / 640) * 0.85, 0.5, 1);
      W = iw / scale; H = ih / scale;
      groundY = H - 50;
      sceneCanvas.width = Math.round(iw * dpr); sceneCanvas.height = Math.round(ih * dpr);
      santa.x = clamp(W * 0.2, 90, 260);
      santa.y = Math.max(115, H * 0.16);
      makeStars();
    }

    function makeStars() {
      stars = [];
      var n = Math.round(W * H / 5000);
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * groundY * 0.8, r: rnd(0.5, 1.6), tw: rnd(0, 6) });
      if (!snow.length) {
        for (var j = 0; j < 130; j++) snow.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(1, 3), vy: rnd(25, 70), ph: rnd(0, 6) });
      }
    }

    function chimney(h) {
      var cx = h.x + h.w * h.side;
      var roofAt = groundY - h.wallH - h.roofH * (1 - Math.abs(h.side - 0.5) / 0.5);
      return { cx: cx, top: roofAt - 32, base: roofAt + 6, w: 34 };
    }

    function spawnHouse() {
      var w = rnd(110, 170);
      var gap = rnd(190, 290);
      var h = {
        x: nextHouseX, w: w, wallH: rnd(52, 82), roofH: rnd(34, 54),
        wall: pick(PALETTE.walls), roof: pick(PALETTE.roofs),
        side: Math.random() < 0.5 ? rnd(0.2, 0.32) : rnd(0.68, 0.8),
        gap: gap, done: false, targeted: false, glow: 0, lit: 0, seed: Math.random(),
        treeAt: Math.random() < 0.85 ? w + gap * rnd(0.3, 0.7) : -1, treeS: rnd(0.8, 1.25)
      };
      houses.push(h);
      nextHouseX += w + gap;
    }

    function burst(x, y, n, colors, spd, life) {
      for (var i = 0; i < n; i++) {
        var a = rnd(0, Math.PI * 2), s = rnd(0.3, 1) * spd;
        parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * 0.3, life: rnd(0.5, 1) * life, max: life, size: rnd(2, 4.5), color: pick(colors), g: 260 });
      }
    }

    function dropGift() {
      santa.cd = DROP_COOLDOWN;
      var col = pick(PALETTE.gifts);
      drops.push({ x: santa.x - 48, y: santa.y - 8, vy: 40, rot: 0, vr: rnd(-4, 4), c1: col[0], c2: col[1] });
    }

    function deliver(h, c) {
      h.done = true; h.glow = 1;
      santa.cel = 1.3;
      burst(c.cx, c.top, 26, ['#ffd25a', '#fff', '#ff4b52', '#6fe3a0', '#6fb8ff'], 190, 1);
    }

    function update(dt) {
      anim += dt;
      world += SPEED * dt;
      if (santa.cd > 0) santa.cd -= dt;
      if (santa.cel > 0) santa.cel -= dt;

      // houses scroll left; new ones appear on the right
      for (var i = houses.length - 1; i >= 0; i--) {
        var h = houses[i];
        h.x -= SPEED * dt;
        if (h.glow > 0) h.glow -= dt * 0.5;
        if (h.done && h.lit < 1) h.lit = Math.min(1, h.lit + dt * 2.5);
        if (h.x + h.w + h.gap < -60) houses.splice(i, 1);
      }
      nextHouseX -= SPEED * dt;
      while (nextHouseX < W + 260) spawnHouse();

      // autopilot: drop a gift at the exact moment the chimney is in the perfect spot
      if (santa.cd <= 0) {
        var relX = santa.x - 48, relY = santa.y - 8;
        for (var k = 0; k < houses.length; k++) {
          var hh = houses[k];
          if (hh.done || hh.targeted) continue;
          var c = chimney(hh);
          var dy = c.top - relY;
          if (dy <= 0) continue;
          var ft = (-40 + Math.sqrt(1600 + 2 * GRAVITY * dy)) / GRAVITY;   // fall time
          var chimneyX = c.cx - SPEED * ft;                                 // where the chimney will be then
          if (chimneyX - relX <= 0 && chimneyX - relX > -14) {
            hh.targeted = true;
            dropGift();
            break;
          }
        }
      }

      // falling gifts
      for (var gI = drops.length - 1; gI >= 0; gI--) {
        var g = drops[gI];
        var py = g.y;
        g.vy += GRAVITY * dt;
        g.y += g.vy * dt;
        g.rot += g.vr * dt;
        var gone = false;
        for (var m = 0; m < houses.length && !gone; m++) {
          var hz = houses[m];
          if (g.x < hz.x - 20 || g.x > hz.x + hz.w + 20) continue;
          var cc = chimney(hz);
          if (py < cc.top && g.y >= cc.top && Math.abs(g.x - cc.cx) < 14 && !hz.done) {
            deliver(hz, cc); gone = true;
          }
        }
        if (gone || g.y > groundY + 10) drops.splice(gI, 1);
      }

      // sparkle trail behind the sleigh
      if (Math.random() < dt * 40) {
        parts.push({ x: santa.x - 62, y: santa.y + rnd(-6, 26), vx: -SPEED * 0.6 - rnd(0, 40), vy: rnd(-12, 12), life: 0.6, max: 0.6, size: rnd(1.5, 3.2), color: pick(['#fff', '#ffd25a', '#ffe9a8']), g: 0 });
      }
      for (var p = parts.length - 1; p >= 0; p--) {
        var q = parts[p];
        q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.life <= 0) parts.splice(p, 1);
      }

      // snow
      for (var s = 0; s < snow.length; s++) {
        var f = snow[s];
        f.y += f.vy * dt;
        f.x += (-SPEED * 0.25 + Math.sin(anim + f.ph) * 14) * dt;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        if (f.x < -4) f.x = W + 4;
      }
    }

    // ---- 5. Drawing the scene --------------------------------------------------
    function drawSky() {
      var g = ctx.createLinearGradient(0, 0, 0, groundY);
      g.addColorStop(0, 'rgb(4,8,30)');
      g.addColorStop(1, 'rgb(18,30,92)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#fff';
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(anim * 1.6 + s.tw);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // moon
      var mx = W * 0.88, my = 95;
      var mg = ctx.createRadialGradient(mx, my, 10, mx, my, 70);
      mg.addColorStop(0, 'rgba(255,250,220,.5)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - 80, my - 80, 160, 160);
      ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(mx, my, 24, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(200,190,150,.45)';
      ctx.beginPath(); ctx.arc(mx - 8, my - 6, 5, 0, 7); ctx.arc(mx + 9, my + 8, 4, 0, 7); ctx.fill();
    }

    function hills(offset, baseY, amp, freq, col) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W + 10; x += 10) {
        var wx = x + offset;
        ctx.lineTo(x, baseY - (Math.sin(wx * freq) * 0.6 + Math.sin(wx * freq * 2.3 + 1.3) * 0.4) * amp);
      }
      ctx.lineTo(W + 10, H); ctx.closePath(); ctx.fill();
    }

    function drawGround() {
      hills(world * 0.08, groundY - 28, 50, 0.006, 'rgb(22,34,88)');
      hills(world * 0.25, groundY - 6, 28, 0.01, 'rgb(34,52,110)');
      var g = ctx.createLinearGradient(0, groundY, 0, H);
      g.addColorStop(0, 'rgb(170,192,235)');
      g.addColorStop(1, 'rgb(110,134,190)');
      ctx.fillStyle = g; ctx.fillRect(0, groundY, W, H - groundY);
    }

    function drawTree(x, s) {
      ctx.save(); ctx.translate(x, groundY + 2); ctx.scale(s, s);
      ctx.fillStyle = '#4a2f1d'; ctx.fillRect(-4, -14, 8, 14);
      var cols = ['#1d5a3a', '#236b44', '#2a7d50'];
      for (var i = 0; i < 3; i++) {
        var by = -12 - i * 24, hw = 28 - i * 6;
        ctx.fillStyle = cols[i];
        ctx.beginPath(); ctx.moveTo(-hw, by); ctx.lineTo(0, by - 38); ctx.lineTo(hw, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.moveTo(-hw * 0.55, by - 16); ctx.lineTo(0, by - 38); ctx.lineTo(hw * 0.55, by - 16);
        ctx.quadraticCurveTo(0, by - 10, -hw * 0.55, by - 16); ctx.fill();
      }
      var lc = ['#ff4b52', '#ffd25a', '#6fb8ff', '#6fe3a0'];
      for (var j = 0; j < 6; j++) {
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(anim * 2 + j * 1.7));
        ctx.fillStyle = lc[j % 4];
        ctx.beginPath(); ctx.arc(-12 + (j % 3) * 12, -22 - j * 9, 2.4, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // little gold star on top
      ctx.fillStyle = '#ffd25a';
      ctx.beginPath();
      for (var k = 0; k < 10; k++) {
        var rad = k % 2 === 0 ? 7 : 3;
        var ang = -Math.PI / 2 + k * Math.PI / 5;
        var px = Math.cos(ang) * rad, py = -88 + Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function drawHouse(h) {
      var x = h.x, w = h.w, gy = groundY;
      // wall
      ctx.fillStyle = h.wall; ctx.fillRect(x, gy - h.wallH, w, h.wallH);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, gy - 8, w, 8);
      // roof
      ctx.fillStyle = h.roof;
      ctx.beginPath(); ctx.moveTo(x - 8, gy - h.wallH); ctx.lineTo(x + w / 2, gy - h.wallH - h.roofH); ctx.lineTo(x + w + 8, gy - h.wallH); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 6, gy - h.wallH - 2); ctx.lineTo(x + w / 2, gy - h.wallH - h.roofH + 1); ctx.lineTo(x + w + 6, gy - h.wallH - 2); ctx.stroke();

      // windows: dark until Santa delivers, then they light up
      var wy = gy - h.wallH + 12, ws = 20;
      [0.18, 0.62].forEach(function (f) {
        var wx = x + w * f;
        ctx.fillStyle = '#26346a'; ctx.fillRect(wx, wy, ws, ws);
        if (h.lit > 0) {
          ctx.globalAlpha = h.lit * 0.35; ctx.fillStyle = 'rgb(255,210,100)'; ctx.fillRect(wx - 6, wy - 6, ws + 12, ws + 12);
          ctx.globalAlpha = h.lit; ctx.fillStyle = '#ffd36b'; ctx.fillRect(wx, wy, ws, ws);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(wx + ws / 2 - 1, wy, 2, ws); ctx.fillRect(wx, wy + ws / 2 - 1, ws, 2);
      });
      // door
      ctx.fillStyle = '#4a2f1d'; ctx.fillRect(x + w * 0.42, gy - 36, 20, 36);

      // chimney
      var c = chimney(h);
      ctx.fillStyle = '#8a4b3a'; ctx.fillRect(c.cx - c.w / 2, c.top, c.w, c.base - c.top);
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      for (var yy = c.top + 8; yy < c.base; yy += 9) ctx.fillRect(c.cx - c.w / 2, yy, c.w, 1.5);
      ctx.fillStyle = '#5e2f26'; ctx.fillRect(c.cx - c.w / 2 - 3, c.top - 5, c.w + 6, 8);
      ctx.fillStyle = '#10050a'; ctx.fillRect(c.cx - c.w / 2 + 4, c.top - 4, c.w - 8, 5);
      ctx.fillStyle = '#fff'; ctx.fillRect(c.cx - c.w / 2 - 3, c.top - 8, c.w + 6, 4);
      // smoke
      for (var i = 0; i < 4; i++) {
        var ph = (anim * 0.45 + i * 0.25 + h.seed) % 1;
        ctx.globalAlpha = (1 - ph) * 0.45;
        ctx.fillStyle = '#e6ecff';
        ctx.beginPath(); ctx.arc(c.cx - ph * 20 + Math.sin(ph * 6 + h.seed * 9) * 3, c.top - 10 - ph * 52, 4 + ph * 9, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Christmas lights along the roof once the gift has arrived
      if (h.lit > 0) {
        var ax = x - 8, bx = x + w / 2, cx2 = x + w + 8, ey = gy - h.wallH, ay = gy - h.wallH - h.roofH;
        for (var b = 0; b <= 8; b++) {
          var tt = b / 8;
          var pts = [[lerp(ax, bx, tt), lerp(ey, ay, tt) + 3], [lerp(bx, cx2, tt), lerp(ay, ey, tt) + 3]];
          for (var q = 0; q < 2; q++) {
            if (q === 1 && b === 0) continue;
            var tw = 0.5 + 0.5 * Math.sin(anim * 4 + b * 1.3 + q * 2 + h.seed * 9);
            var col = BULB_COLORS[(b + q * 2) % BULB_COLORS.length];
            ctx.globalAlpha = h.lit * (0.35 + 0.65 * tw) * 0.25;
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pts[q][0], pts[q][1], 7, 0, 7); ctx.fill();
            ctx.globalAlpha = h.lit * (0.4 + 0.6 * tw);
            ctx.beginPath(); ctx.arc(pts[q][0], pts[q][1], 2.6, 0, 7); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // delivery glow
      if (h.glow > 0) {
        var gg = ctx.createRadialGradient(c.cx, c.top, 4, c.cx, c.top, 70);
        gg.addColorStop(0, 'rgba(255,230,140,' + (0.6 * h.glow) + ')'); gg.addColorStop(1, 'rgba(255,230,140,0)');
        ctx.fillStyle = gg; ctx.fillRect(c.cx - 70, c.top - 70, 140, 140);
      }
      if (h.treeAt > 0) drawTree(x + h.treeAt, h.treeS);
    }

    function drawReindeer(px, py, ph, rudolph) {
      ctx.save(); ctx.translate(px, py);
      var sw = Math.sin(ph) * 0.55;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 4;
      [[-14, -sw], [-8, sw], [10, sw], [16, -sw]].forEach(function (L) {
        ctx.beginPath(); ctx.moveTo(L[0], 8);
        ctx.lineTo(L[0] + Math.sin(L[1]) * 16, 8 + Math.cos(L[1]) * 16); ctx.stroke();
      });
      ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.ellipse(0, 0, 23, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9a070'; ctx.beginPath(); ctx.ellipse(2, 5, 15, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(15, -4); ctx.lineTo(27, -16); ctx.stroke();
      ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.ellipse(31, -18, 10, 6.5, -0.25, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-23, -4, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(30, -21, 1.8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3e2a18'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(28, -23); ctx.lineTo(24, -37); ctx.moveTo(26, -30); ctx.lineTo(32, -34);
      ctx.moveTo(32, -23); ctx.lineTo(33, -38); ctx.moveTo(33, -30); ctx.lineTo(39, -33); ctx.stroke();
      ctx.save();
      if (rudolph) { ctx.shadowColor = '#ff2b2b'; ctx.shadowBlur = 16 + 6 * Math.sin(anim * 8); ctx.fillStyle = '#ff3b3b'; }
      else ctx.fillStyle = '#2a1a10';
      ctx.beginPath(); ctx.arc(40, -17, 3.6, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(8, 10); ctx.stroke();
      ctx.restore();
    }

    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function drawSleigh(x, y) {
      var bob = Math.sin(anim * 3.2) * 4;
      ctx.save();
      ctx.translate(x, y + bob);

      // reins and reindeer
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(34, -14); ctx.quadraticCurveTo(70, -2, 108, 0); ctx.lineTo(178, -2); ctx.stroke();
      drawReindeer(108, 6 + Math.sin(anim * 6) * 2, anim * 11, false);
      drawReindeer(178, 0 + Math.sin(anim * 6 + 1.2) * 2, anim * 11 + 1.5, true);

      // runners
      ctx.lineCap = 'round'; ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-58, 36); ctx.lineTo(52, 36); ctx.quadraticCurveTo(76, 36, 70, 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-34, 36); ctx.lineTo(-34, 18); ctx.moveTo(22, 36); ctx.lineTo(22, 18); ctx.stroke();
      // body
      ctx.fillStyle = '#c0171d';
      ctx.beginPath(); ctx.moveTo(-62, -8); ctx.quadraticCurveTo(-66, 16, -40, 22); ctx.lineTo(48, 22);
      ctx.quadraticCurveTo(72, 20, 68, -14); ctx.lineTo(50, -2); ctx.lineTo(-48, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-62, -8); ctx.lineTo(-48, -2); ctx.lineTo(50, -2); ctx.lineTo(68, -14); ctx.stroke();

      // gift sack
      ctx.save(); ctx.translate(-48, -4); ctx.scale(0.95, 0.95);
      ctx.fillStyle = '#b98b52'; ctx.beginPath(); ctx.ellipse(0, -16, 19, 22, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8f6a3a'; ctx.beginPath(); ctx.ellipse(6, -12, 9, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8212b'; ctx.fillRect(-9, -40, 18, 6);
      ctx.fillStyle = '#2fbf6b'; ctx.fillRect(-12, -46, 9, 8); ctx.fillStyle = '#2b7de8'; ctx.fillRect(1, -48, 10, 10);
      ctx.restore();

      // Santa
      ctx.fillStyle = '#d8141b'; rr(-20, -40, 36, 40, 10); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(-20, -16, 36, 6);
      ctx.fillStyle = '#ffd25a'; ctx.fillRect(-5, -17, 9, 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(-20, -1, 36, 4);
      // arm (waves when a gift is delivered)
      ctx.lineCap = 'round'; ctx.strokeStyle = '#d8141b'; ctx.lineWidth = 9;
      var hx, hy;
      if (santa.cel > 0) { hx = 26 + Math.sin(anim * 18) * 5; hy = -64; } else { hx = 34; hy = -14; }
      ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, 7); ctx.fill();

      // head
      ctx.fillStyle = '#f6c9a0'; ctx.beginPath(); ctx.ellipse(-4, -52, 14, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-9, -55, 1.8, 0, 7); ctx.arc(2, -55, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,120,120,.5)'; ctx.beginPath(); ctx.arc(-12, -50, 3.2, 0, 7); ctx.arc(5, -50, 3.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#f09a80'; ctx.beginPath(); ctx.arc(-4, -50, 3, 0, 7); ctx.fill();
      // beard + moustache
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(-19, -50);
      ctx.bezierCurveTo(-24, -24, -4, -14, -4, -14);
      ctx.bezierCurveTo(-4, -14, 16, -24, 11, -50);
      ctx.quadraticCurveTo(4, -44, -4, -46); ctx.quadraticCurveTo(-12, -44, -19, -50); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-4, -45, 9, 3.4, 0, 0, 7); ctx.fill();
      // hat
      ctx.fillStyle = '#d8141b';
      ctx.beginPath(); ctx.moveTo(12, -60); ctx.quadraticCurveTo(8, -92, -26, -78); ctx.lineTo(-20, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; rr(-21, -66, 36, 9, 4.5); ctx.fill();
      ctx.beginPath(); ctx.arc(-27, -77, 5.5, 0, 7); ctx.fill();
      ctx.restore();
    }

    function drawGiftBox(x, y, s, rot, c1, c2) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = c1; ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.fillStyle = c2; ctx.fillRect(-s * 0.09, -s / 2, s * 0.18, s); ctx.fillRect(-s / 2, -s * 0.09, s, s * 0.18);
      ctx.beginPath(); ctx.arc(-s * 0.15, -s / 2 - 2, s * 0.17, 0, 7); ctx.arc(s * 0.15, -s / 2 - 2, s * 0.17, 0, 7); ctx.fill();
      ctx.restore();
    }

    function render() {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      drawSky();
      drawGround();
      for (var i = 0; i < houses.length; i++) {
        var h = houses[i];
        if (h.x < W + 80 && h.x + h.w + h.gap > -60) drawHouse(h);
      }
      for (var d = 0; d < drops.length; d++) {
        var g = drops[d];
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(g.x, g.y - 30); ctx.lineTo(g.x, g.y); ctx.stroke();
        drawGiftBox(g.x, g.y, 17, g.rot, g.c1, g.c2);
      }
      for (var p = 0; p < parts.length; p++) {
        var q = parts[p];
        ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
        ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawSleigh(santa.x, santa.y);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (var s = 0; s < snow.length; s++) {
        ctx.beginPath(); ctx.arc(snow[s].x, snow[s].y, snow[s].r, 0, 7); ctx.fill();
      }
    }

    // ---- 6. Gentle fireworks (transparent layer on top, kept soft) -------------
    var rockets = [], sparks = [];
    var lastLaunch = 0;
    var MAX_SPARKS = 1500;
    var COLORS = ['#ff2b2b', '#ffd24a', '#ffffff', '#3ddc84', '#ff7a2b', '#ffb3b3', '#5dff8a', '#ffe9a8'];

    function launch(wait) {
      rockets.push({
        x: FW * (0.1 + Math.random() * 0.8), y: FH,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(FH * 0.0085 + Math.random() * FH * 0.004),
        targetY: FH * (0.12 + Math.random() * 0.4),
        color: pick(COLORS), wait: wait || 0
      });
    }

    function addSpark(x, y, vx, vy, color, decay, crackle) {
      if (sparks.length >= MAX_SPARKS) return;
      if (Math.random() > 0.45) return;                 // keep ~45% of sparks: lighter bursts
      sparks.push({ x: x, y: y, vx: vx * 0.65, vy: vy * 0.65, life: 1, decay: decay * 0.8, color: color, crackle: !!crackle });
    }

    function explode(x, y, color) {
      var kind = Math.random(), i, a, s, second = pick(COLORS);
      if (kind < 0.40) {
        var n = 90 + ((Math.random() * 60) | 0);
        for (i = 0; i < n; i++) {
          a = Math.random() * Math.PI * 2; s = 0.8 + Math.random() * 4.6;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < 0.6 ? color : second, 0.010 + Math.random() * 0.012);
        }
      } else if (kind < 0.62) {
        var speed = 3.2 + Math.random() * 1.6;
        for (i = 0; i < 60; i++) { a = (i / 60) * Math.PI * 2; addSpark(x, y, Math.cos(a) * speed, Math.sin(a) * speed, color, 0.009 + Math.random() * 0.004); }
        for (i = 0; i < 28; i++) { a = (i / 28) * Math.PI * 2; addSpark(x, y, Math.cos(a) * speed * 0.5, Math.sin(a) * speed * 0.5, second, 0.012); }
      } else if (kind < 0.82) {
        var c = 55 + ((Math.random() * 25) | 0);
        for (i = 0; i < c; i++) {
          a = Math.random() * Math.PI * 2; s = 1 + Math.random() * 4;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 0.010 + Math.random() * 0.008, true);
        }
      } else {
        for (i = 0; i < 80; i++) { a = Math.random() * Math.PI * 2; s = 3.4 + Math.random() * 0.8; addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 0.009); }
        for (i = 0; i < 60; i++) { a = Math.random() * Math.PI * 2; s = 0.5 + Math.random() * 2; addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, '#ffffff', 0.014); }
      }
    }

    function fireworks(ts) {
      // fade old frames toward transparent (leaves soft trails)
      fx.globalCompositeOperation = 'destination-out';
      fx.fillStyle = 'rgba(0,0,0,0.16)';
      fx.fillRect(0, 0, FW, FH);
      fx.globalCompositeOperation = 'lighter';

      if (ts - lastLaunch > 2600) {                     // one rocket every ~2.6 s
        launch(0);
        if (Math.random() < 0.2) launch(18);
        lastLaunch = ts;
      }
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i];
        if (r.wait > 0) { r.wait--; continue; }
        r.x += r.vx; r.y += r.vy; r.vy *= 0.985;
        fx.globalAlpha = 0.9; fx.fillStyle = r.color; fx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);
        fx.globalAlpha = 0.35; fx.fillRect(r.x - 1, r.y + 3, 2, 6);
        if (r.y <= r.targetY || Math.abs(r.vy) < 1.2) { explode(r.x, r.y, r.color); rockets.splice(i, 1); }
      }
      for (var j = sparks.length - 1; j >= 0; j--) {
        var p = sparks[j];
        p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045;
        p.life -= p.decay;
        if (p.life <= 0) {
          if (p.crackle) {
            for (var k = 0; k < 4; k++) addSpark(p.x, p.y, (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2, '#ffffff', 0.05 + Math.random() * 0.03);
          }
          sparks.splice(j, 1); continue;
        }
        fx.globalAlpha = p.life; fx.fillStyle = p.color; fx.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
      }
      fx.globalAlpha = 1;
    }

    // ---- 7. Start the loops -----------------------------------------------------
    resize();
    window.addEventListener('resize', resize);
    nextHouseX = W * 0.55;
    while (nextHouseX < W + 260) spawnHouse();

    var last = 0;
    function frame(ts) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (!last) last = ts;
      var dt = (ts - last) / 1000; last = ts;
      if (dt > 0.05) dt = 0.05;
      if (dt < 0) dt = 0;
      update(dt);
      render();
      fireworks(ts);
    }
    requestAnimationFrame(frame);

    // ---- 8. Close ----------------------------------------------------------------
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

  window.rvPlayChristmasGreeting = function () { play(true); };
  // No automatic pop-up: only the GREETING button (or ?christmas=preview) opens it.
  if (isPreview) play(false);
})();
