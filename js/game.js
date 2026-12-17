// Shooting game: hold Space (or press and hold on the court) to charge, release to shoot.
// The longer you hold, the stronger the throw. The angle is fixed.
(function () {
  var canvas = document.getElementById('court');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Logical size; the canvas is scaled to fit its container
  var W = 800, H = 450, GROUND = 400;
  var G = 1400;                                  // gravity, px/s^2
  var ANGLE = 55 * Math.PI / 180;                // fixed launch angle
  var V_MIN = 600, V_RANGE = 500;                // launch speed = V_MIN + power * V_RANGE
  var CHARGE_RATE = 0.5;                         // power per second (full at 2 s)
  var BALL_R = 12, RIM_R = 4, RIM_HALF = 30, RIM_Y = 200;
  var START = { x: 150, y: 330 };                // ball start (hand)
  var HOOPS = [540, 610, 680];                   // possible rim center x positions

  var meterFill = document.getElementById('meter-fill');
  var meter = document.getElementById('meter');
  var elScore = document.getElementById('score');
  var elStreak = document.getElementById('streak');
  var elBest = document.getElementById('best');
  var elStatus = document.getElementById('status');

  var best = 0;
  try { best = parseInt(localStorage.getItem('bestStreak'), 10) || 0; } catch (e) {}

  var s = {
    mode: 'idle',          // idle | charging | flying | result
    power: 0,
    hoopIndex: 0,
    ball: { x: START.x, y: START.y, vx: 0, vy: 0 },
    touched: false,        // ball touched rim or backboard this shot
    scored: false,
    floorHits: 0,
    timer: 0,
    score: 0, streak: 0,
    flash: 0, netSway: 0,
    msg: '', msgTime: 0
  };

  function hx() { return HOOPS[s.hoopIndex]; }

  // ---- Sizing for crisp rendering on any screen ----
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || W;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * dpr * H / W);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- UI helpers ----
  function updateHud() {
    elScore.textContent = s.score;
    elStreak.textContent = s.streak;
    elBest.textContent = best;
    var pct = Math.round(s.power * 100);
    meterFill.style.width = pct + '%';
    meter.setAttribute('aria-valuenow', pct);
  }
  function say(text) {
    s.msg = text; s.msgTime = 1;
    elStatus.textContent = text;
  }

  // ---- Input ----
  function startCharge() {
    if (s.mode !== 'idle') return;
    s.mode = 'charging';
    s.power = 0;
  }
  function shoot() {
    if (s.mode !== 'charging') return;
    var v = V_MIN + s.power * V_RANGE;
    s.ball.x = START.x; s.ball.y = START.y;
    s.ball.vx = v * Math.cos(ANGLE);
    s.ball.vy = -v * Math.sin(ANGLE);
    s.touched = false; s.scored = false; s.floorHits = 0; s.timer = 0;
    s.mode = 'flying';
  }
  function isTyping(t) {
    return t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  }
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || isTyping(e.target)) return;
    e.preventDefault();               // no page scroll, no button click
    if (!e.repeat) startCharge();
  });
  document.addEventListener('keyup', function (e) {
    if (e.code !== 'Space' || isTyping(e.target)) return;
    e.preventDefault();
    shoot();
  });
  function pointerDown(e) { e.preventDefault(); startCharge(); }
  canvas.addEventListener('pointerdown', pointerDown);
  var holdBtn = document.getElementById('hold-btn');
  if (holdBtn) holdBtn.addEventListener('pointerdown', pointerDown);
  window.addEventListener('pointerup', shoot);
  window.addEventListener('pointercancel', shoot);
  window.addEventListener('blur', function () { if (s.mode === 'charging') { s.mode = 'idle'; s.power = 0; updateHud(); } });

  // ---- Physics ----
  function bounceOffPoint(px, py) {
    var b = s.ball;
    var dx = b.x - px, dy = b.y - py;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var min = BALL_R + RIM_R;
    if (dist >= min || dist === 0) return;
    var nx = dx / dist, ny = dy / dist;
    b.x = px + nx * min; b.y = py + ny * min;
    var vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= 1.6 * vn * nx;
      b.vy -= 1.6 * vn * ny;
    }
    s.touched = true;
  }

  function step(dt) {
    var b = s.ball, prevY = b.y;
    b.vy += G * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Rim points and backboard
    var h = hx();
    bounceOffPoint(h - RIM_HALF, RIM_Y);
    bounceOffPoint(h + RIM_HALF, RIM_Y);
    var bx = h + 36;
    if (b.vx > 0 && b.x + BALL_R > bx && b.x - BALL_R < bx + 6 && b.y > RIM_Y - 95 && b.y < RIM_Y + 12) {
      b.x = bx - BALL_R;
      b.vx = -b.vx * 0.55;
      s.touched = true;
    }

    // Floor
    if (b.y + BALL_R > GROUND) {
      b.y = GROUND - BALL_R;
      if (Math.abs(b.vy) > 60) { b.vy = -b.vy * 0.6; } else { b.vy = 0; }
      b.vx *= 0.9;
      s.floorHits++;
    }

    // Made basket: center passes down through the rim opening
    if (!s.scored && b.vy > 0 && prevY < RIM_Y && b.y >= RIM_Y && Math.abs(b.x - h) < RIM_HALF - 4) {
      s.scored = true;
      s.score++; s.streak++;
      if (s.streak > best) {
        best = s.streak;
        try { localStorage.setItem('bestStreak', String(best)); } catch (e) {}
      }
      say(s.touched ? 'Bucket!' : 'SPLASH!');
      s.netSway = 1; s.flash = reduce ? 0 : 1;
      s.timer = 0; s.resultAt = 1.0;
    }
  }

  function finishShot() {
    if (!s.scored) { s.streak = 0; say('Miss. Try again.'); }
    else { s.hoopIndex = (s.hoopIndex + 1 + Math.floor(Math.random() * (HOOPS.length - 1))) % HOOPS.length; }
    s.mode = 'result'; s.timer = 0;
    updateHud();
  }

  function update(dt) {
    if (s.mode === 'charging') {
      s.power = Math.min(1, s.power + CHARGE_RATE * dt);
      updateHud();
    } else if (s.mode === 'flying') {
      var sub = 4;
      for (var i = 0; i < sub; i++) step(dt / sub);
      s.timer += dt;
      var b = s.ball;
      var out = b.x > W + 40 || b.x < -40 || b.y > H + 40;
      if (s.scored) {
        if (s.timer >= s.resultAt) finishShot();
      } else if (out || s.floorHits >= 1 && s.timer > 0.6 || s.timer > 4) {
        finishShot();
      }
      updateHud();
    } else if (s.mode === 'result') {
      s.timer += dt;
      if (s.timer > 0.9) {
        s.mode = 'idle'; s.power = 0;
        s.ball.x = START.x; s.ball.y = START.y; s.ball.vx = s.ball.vy = 0;
        updateHud();
      }
    }
    if (s.netSway > 0) s.netSway = Math.max(0, s.netSway - dt * 1.5);
    if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 2.5);
    if (s.msgTime > 0) s.msgTime = Math.max(0, s.msgTime - dt * 0.8);
  }

  // ---- Drawing ----
  var CYAN = '#19e3ff', PINK = '#ff3ea5';

  function glowLine(x1, y1, x2, y2, color, w) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function drawPlayer() {
    var charging = s.mode === 'charging';
    var lift = charging ? s.power * 14 : 0;
    var x = 112;
    ctx.fillStyle = '#07080f';
    // head
    ctx.strokeStyle = CYAN; ctx.shadowColor = CYAN; ctx.shadowBlur = 12; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, 292, 12, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
    // body, legs (knees bend while charging)
    var knee = charging ? s.power * 8 : 0;
    glowLine(x, 306, x, 352, CYAN, 5);
    glowLine(x, 352, x - 14 - knee, 378, CYAN, 5); glowLine(x - 14 - knee, 378, x - 18, GROUND, CYAN, 5);
    glowLine(x, 352, x + 14 + knee, 378, CYAN, 5); glowLine(x + 14 + knee, 378, x + 18, GROUND, CYAN, 5);
    // arms hold the ball low; rise as power builds
    var hand = { x: s.mode === 'idle' || s.mode === 'charging' ? s.ball.x : START.x, y: START.y - lift };
    glowLine(x, 320, hand.x - BALL_R, hand.y + 2, CYAN, 4);
    glowLine(x, 322, hand.x - BALL_R + 2, hand.y + 8, CYAN, 4);
  }

  function drawHoop() {
    var h = hx();
    // pole + backboard
    glowLine(h + 39, RIM_Y + 12, h + 39, GROUND, '#2a2f4a', 6);
    ctx.fillStyle = 'rgba(25, 227, 255, 0.14)';
    ctx.strokeStyle = CYAN; ctx.shadowColor = CYAN; ctx.shadowBlur = 14; ctx.lineWidth = 3;
    ctx.fillRect(h + 36, RIM_Y - 95, 6, 107); ctx.strokeRect(h + 36, RIM_Y - 95, 6, 107);
    ctx.shadowBlur = 0;
    // net
    var sway = s.netSway * Math.sin(s.netSway * 18) * 6;
    ctx.strokeStyle = 'rgba(242, 245, 255, 0.55)'; ctx.lineWidth = 1.5;
    for (var i = 0; i <= 4; i++) {
      var tx = h - RIM_HALF + i * (RIM_HALF * 2 / 4);
      var bx = h - 18 + i * 9 + sway;
      ctx.beginPath(); ctx.moveTo(tx, RIM_Y); ctx.lineTo(bx, RIM_Y + 46); ctx.stroke();
    }
    for (var j = 1; j <= 3; j++) {
      var yy = RIM_Y + j * 12, inset = j * 3;
      ctx.beginPath(); ctx.moveTo(h - RIM_HALF + inset + sway * j / 4, yy); ctx.lineTo(h + RIM_HALF - inset + sway * j / 4, yy); ctx.stroke();
    }
    // rim
    glowLine(h - RIM_HALF, RIM_Y, h + RIM_HALF, RIM_Y, PINK, 5);
  }

  function drawBall() {
    var b = s.ball;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate((b.x + b.y) / 30);
    ctx.shadowColor = PINK; ctx.shadowBlur = 14;
    ctx.fillStyle = PINK;
    ctx.beginPath(); ctx.arc(0, 0, BALL_R, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#07080f'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-BALL_R, 0); ctx.lineTo(BALL_R, 0); ctx.moveTo(0, -BALL_R); ctx.lineTo(0, BALL_R);
    ctx.arc(-BALL_R * 1.2, 0, BALL_R * 0.9, -0.9, 0.9); ctx.arc(BALL_R * 1.2, 0, BALL_R * 0.9, Math.PI - 0.9, Math.PI + 0.9);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    // backdrop
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0c1a'); g.addColorStop(1, '#10132a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // spotlights
    var sp = ctx.createRadialGradient(W * 0.7, 0, 10, W * 0.7, 0, 420);
    sp.addColorStop(0, 'rgba(25, 227, 255, 0.22)'); sp.addColorStop(1, 'rgba(25, 227, 255, 0)');
    ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
    var sp2 = ctx.createRadialGradient(W * 0.15, 0, 10, W * 0.15, 0, 360);
    sp2.addColorStop(0, 'rgba(255, 62, 165, 0.18)'); sp2.addColorStop(1, 'rgba(255, 62, 165, 0)');
    ctx.fillStyle = sp2; ctx.fillRect(0, 0, W, H);
    // floor
    ctx.fillStyle = '#0d0f1d'; ctx.fillRect(0, GROUND, W, H - GROUND);
    glowLine(0, GROUND, W, GROUND, CYAN, 2);
    ctx.strokeStyle = 'rgba(255, 62, 165, 0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(START.x - 40, GROUND + 30, 70, Math.PI, 0); ctx.stroke();
    // make flash
    if (s.flash > 0) { ctx.fillStyle = 'rgba(255, 62, 165, ' + (s.flash * 0.18) + ')'; ctx.fillRect(0, 0, W, H); }

    drawHoop();
    drawPlayer();
    drawBall();

    // result text
    if (s.msgTime > 0 && s.mode !== 'charging') {
      ctx.globalAlpha = Math.min(1, s.msgTime * 1.5);
      ctx.font = '900 44px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = s.scored ? CYAN : '#f2f5ff';
      ctx.shadowColor = s.scored ? CYAN : PINK; ctx.shadowBlur = 18;
      ctx.fillText(s.msg.toUpperCase(), W / 2, 90 - (1 - s.msgTime) * 20);
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
  }

  // ---- Loop ----
  var last = 0;
  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  updateHud();
  requestAnimationFrame(function (t) { last = t; frame(t); });
})();
