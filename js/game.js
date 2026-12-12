/* FIX IT - game shell: layout, loop, HUD, progression */
(function (global) {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;
  var L = {};
  var particles = new U.Particles();

  var ORDER = ['wrench', 'mug', 'torch', 'phone', 'bell', 'headphones', 'radio', 'clock',
    'antenna', 'bag', 'kettle', 'robot', 'musicbox', 'frame', 'chair'];

  var G = {
    mode: 'title',
    t: 0,
    idx: 0,
    d: null,
    repaired: [],
    muted: false,
    idleT: 0,
    lastPtr: null,
    stageFlash: 0,
    doneT: 0,
    upgradeFlash: 0,
    toast: null,
    started: false,
    shake: 0
  };

  /* ---------------- persistence ---------------- */
  function save() {
    try {
      localStorage.setItem('fixit.v1', JSON.stringify({ done: G.repaired, muted: G.muted, idx: G.idx }));
    } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem('fixit.v1');
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && o.done instanceof Array) G.repaired = o.done.filter(function (id) { return ORDER.indexOf(id) >= 0; });
      G.muted = !!o.muted;
      if (typeof o.idx === 'number') G.idx = U.clamp(o.idx, 0, ORDER.length - 1);
    } catch (e) {}
  }

  /* ---------------- layout ---------------- */
  function resize() {
    DPR = Math.min(2.5, global.devicePixelRatio || 1);
    W = canvas.clientWidth || global.innerWidth;
    H = canvas.clientHeight || global.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    computeLayout();
  }

  function computeLayout() {
    var portrait = H > W * 1.08;
    L.W = W; L.H = H; L.portrait = portrait;
    L.benchY = H * (portrait ? 0.665 : 0.655);
    L.k = U.clamp(Math.min(W * 0.80 / 380, H * 0.42 / 270), 0.40, 2.4);
    L.baseY = L.benchY + (H - L.benchY) * 0.10;
    L.objX = portrait ? W * 0.5 : W * 0.55;
    L.objY = L.baseY - 104 * L.k;
    /* customer + bubble */
    if (portrait) {
      L.cust = { x: W * 0.10, y: H * 0.165, s: 0.52 };
      L.bubble = { x: W * 0.17, y: H * 0.092, w: Math.min(W * 0.78, 330) };
    } else {
      L.cust = { x: W * 0.10, y: L.benchY - 14, s: 0.95 };
      L.bubble = { x: W * 0.035, y: Math.max(64, L.benchY - 250), w: Math.min(W * 0.30, 330) };
    }
    L.hud = { pipY: portrait ? 22 : 24, btnY: portrait ? 58 : 34 };
  }

  function objToScreen(x, y) {
    return { x: L.objX + x * L.k, y: L.objY + y * L.k };
  }
  function screenToObj(x, y) {
    return { x: (x - L.objX) / L.k, y: (y - L.objY) / L.k };
  }

  /* ---------------- object lifecycle ---------------- */
  function loadObject(i) {
    G.idx = i;
    var def = OBJ[ORDER[i]];
    G.d = Play.create(def, 1000 + i * 37);
    G.idleT = 0;
    G.doneT = 0;
    G.stageFlash = 0.6;
    computeLayout();
    L.objY = L.baseY - def.base * L.k;
    particles.clear();
  }

  function startGame() {
    A.init();
    A.setMuted(G.muted);
    G.started = true;
    G.mode = 'play';
    var firstUndone = 0;
    for (var i = 0; i < ORDER.length; i++) {
      if (G.repaired.indexOf(ORDER[i]) < 0) { firstUndone = i; break; }
    }
    loadObject(firstUndone);
    save();
  }

  function completeObject() {
    var def = G.d.def;
    if (G.repaired.indexOf(def.id) < 0) G.repaired.push(def.id);
    G.mode = 'celebrate';
    G.doneT = 0;
    A.chime();
    var c = objToScreen(0, 0);
    for (var i = 0; i < 46; i++) {
      var a = U.rand(U.TAU), sp = U.rand(90, 340);
      particles.spawn({
        x: c.x + U.rand(-70, 70) * L.k, y: c.y + U.rand(-60, 60) * L.k,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: U.rand(0.7, 1.5), size: U.rand(2, 5.5),
        color: U.pick(['#ffe9a8', '#ffc963', '#fff6dc', '#ffd07a']),
        grav: 520, drag: 0.93, shape: U.pick(['dot', 'spark', 'dot']), glow: 10
      });
    }
    G.upgradeFlash = 1;
    save();
    checkUpgrade();
  }

  function checkUpgrade() {
    var n = G.repaired.length;
    if (n === 5 || n === 8 || n === 11 || n === 15) {
      setTimeout(function () { A.upgrade(); }, 380);
    }
  }

  function nextObject() {
    var next = -1;
    for (var i = G.idx + 1; i < ORDER.length; i++) {
      if (G.repaired.indexOf(ORDER[i]) < 0) { next = i; break; }
    }
    if (next < 0) {
      for (var j = 0; j < ORDER.length; j++) {
        if (G.repaired.indexOf(ORDER[j]) < 0) { next = j; break; }
      }
    }
    if (next < 0) { G.mode = 'finished'; return; }
    loadObject(next);
    G.mode = 'play';
    A.whoosh();
  }

  /* ---------------- fx bridge for Play ---------------- */
  var fx = {
    stroke: function (moved, kind, p) {
      if (kind === 'polish') A.polish(U.clamp(moved / 22, 0, 1));
      else A.scrub(U.clamp(moved / 20, 0, 1));
    },
    bit: function (pa, p, kind) {
      if (Math.random() > 0.34) return;
      var s = objToScreen(pa.x + U.rand(-8, 8), pa.y + U.rand(-8, 8));
      particles.spawn({
        x: s.x, y: s.y,
        vx: U.rand(-90, 90), vy: U.rand(-160, -30),
        life: U.rand(0.35, 0.8), size: U.rand(1.6, 3.4) * L.k,
        color: kind === 'polish' ? '#f4f0e4' : U.pick(['#a8642c', '#8a4c22', '#c88a4a']),
        grav: 700, drag: 0.9, shape: kind === 'polish' ? 'dot' : 'flake', vr: U.rand(-8, 8)
      });
    },
    offTarget: function () { },
    ratchet: function (da, it) {
      G.ratchetAcc = (G.ratchetAcc || 0) + da;
      if (G.ratchetAcc > 0.42) { G.ratchetAcc = 0; A.ratchet(Math.random() * 4 | 0); G.shake = Math.min(0.6, G.shake + 0.12); }
    },
    snap: function (it) {
      A.clack();
      G.shake = 0.5;
      var s = objToScreen(it.x, it.y);
      for (var i = 0; i < 10; i++) {
        particles.spawn({
          x: s.x, y: s.y, vx: U.rand(-120, 120), vy: U.rand(-140, -20),
          life: U.rand(0.3, 0.6), size: U.rand(1.5, 3), color: '#ffe3a0', grav: 600, shape: 'dot', glow: 8
        });
      }
    },
    trace: function (p, s) {
      if (Math.random() > 0.5) return;
      var sp = objToScreen(p.x, p.y);
      if (s.style === 'solder') {
        particles.spawn({
          x: sp.x + U.rand(-4, 4), y: sp.y + U.rand(-4, 4),
          vx: U.rand(-60, 60), vy: U.rand(-120, -20), life: U.rand(0.2, 0.5),
          size: U.rand(1, 2.4) * L.k, color: '#ffd27a', grav: 240, shape: 'spark', glow: 12
        });
        A.spark();
      } else if (s.style === 'zip') {
        A.tick(0.8 + Math.random() * 0.2);
      } else {
        particles.spawn({
          x: sp.x, y: sp.y, vx: U.rand(-40, 40), vy: U.rand(-60, -10),
          life: U.rand(0.3, 0.7), size: U.rand(1.4, 2.8) * L.k,
          color: 'rgba(248,246,236,.9)', grav: 200, shape: 'dot'
        });
      }
    },
    holdStart: function () { A.squish(); },
    holding: function (d) {
      var s = Play.current(d);
      if (Math.random() < 0.25) A.tick(1.6);
      var last = s.pts[s.pts.length - 1];
      var sp = objToScreen(last[0], last[1]);
      particles.spawn({
        x: sp.x + U.rand(-10, 10), y: sp.y + U.rand(-10, 10),
        vx: U.rand(-30, 30), vy: U.rand(-70, -10), life: U.rand(0.3, 0.6),
        size: U.rand(1.5, 3) * L.k, color: '#fff4d6', grav: 120, shape: 'dot', glow: 6
      });
    },
    holdDone: function () { },
    traceDone: function () { },
    drag: function (g) { },
    dropPart: function (g) { A.drop(); }
  };

  /* ---------------- update ---------------- */
  function update(dt) {
    G.t += dt;
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3.2);
    if (G.stageFlash > 0) G.stageFlash = Math.max(0, G.stageFlash - dt * 2);
    if (G.upgradeFlash > 0) G.upgradeFlash = Math.max(0, G.upgradeFlash - dt * 0.6);
    particles.update(dt);

    if (G.mode === 'play' || G.mode === 'celebrate') {
      G.idleT += dt;
      if (G.mode === 'play' && G.d) {
        Play.update(G.d, dt, fx);
        if (Play.stageDone(G.d)) {
          var s = Play.current(G.d);
          if (G.d.stage < G.d.stages.length - 1) {
            G.d.stage++;
            G.d.phase = 'work';
            G.d.holdT = 0;
            G.stageFlash = 1;
            A.clack();
            G.shake = 0.35;
          } else {
            completeObject();
          }
        }
      }
      if (G.mode === 'celebrate') {
        G.doneT += dt;
        if (G.doneT > 2.3) nextObject();
      }
    }
  }

  /* ---------------- draw ---------------- */
  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var sh = G.shake * 3;
    ctx.save();
    if (sh > 0.05) ctx.translate(U.rand(-sh, sh), U.rand(-sh, sh));

    Art.wall(ctx, L, G.t);
    if (!L.portrait) Art.window(ctx, L, G.t);
    Art.lamp(ctx, L, G.repaired.length, G.t);
    Art.hangingTools(ctx, L, Math.min(6, 1 + Math.floor(G.repaired.length / 2)), G.t);
    drawProps();
    Art.bench(ctx, L, G.t);

    if (G.mode === 'play' || G.mode === 'celebrate') {
      drawCustomer();
      drawObject();
    }
    particles.draw(ctx);
    ctx.restore();

    Art.vignette(ctx, L);
    Art.grainOverlay(ctx, L, 0.055);

    if (G.mode !== 'title') drawHUD();
    if (G.mode === 'play') drawHint();

    if (G.mode === 'title') drawTitle();
    if (G.mode === 'celebrate') drawCelebrate();
    if (G.mode === 'collection') drawCollection();
    if (G.mode === 'finished') drawFinished();
  }

  function drawProps() {
    var n = G.repaired.length;
    var benchBack = L.benchY - 4;
    var s = Math.min(W, H) / 800;
    if (n >= 5) {
      Art.drawPlant(ctx, L.W * 0.055, benchBack - 6, 0.9 * (0.8 + s), G.t);
      Art.drawPoster(ctx, L.W * 0.70, L.H * 0.14, 96 * s + 40, 72 * s + 30, G.t);
    }
    if (n >= 8) {
      Art.drawStringLights(ctx, L, G.t);
      if (!L.portrait) Art.drawCat(ctx, L.W * 0.88, benchBack + 22, 0.85, G.t);
    }
    if (n >= 11) {
      Art.drawPlant(ctx, L.W * 0.93, benchBack - 4, 0.7 * (0.8 + s), G.t + 2);
    }
    if (n >= 15) {
      Art.drawTrophy(ctx, L.W * 0.5, L.H * 0.115, 1.0, G.t);
    }
    if (G.upgradeFlash > 0) {
      ctx.save();
      ctx.globalAlpha = G.upgradeFlash * 0.25;
      ctx.fillStyle = '#ffd79a';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function drawCustomer() {
    var d = G.d;
    if (!d) return;
    var who = d.def.who;
    Art.drawCustomer(ctx, L.cust.x, L.cust.y, L.cust.s, who, G.t);
    var b = L.bubble;
    var h = Art.speechBubble(ctx, b.x, b.y, b.w, d.def.line, { size: L.portrait ? 14 : 15, tailX: 30 });
    L._bubbleH = h;
  }

  function drawObject() {
    var d = G.d;
    if (!d) return;
    var scale = 1;
    var dy = 0;
    if (G.mode === 'celebrate') {
      var e = U.clamp(G.doneT / 0.6, 0, 1);
      scale = 1 + 0.05 * Math.sin(e * Math.PI);
      dy = -U.easeOut(e) * 26 * L.k;
    }
    /* stage entrance */
    var enter = U.clamp(1 - (G.stageFlash - 0.6) / 0.6, 0, 1);
    ctx.save();
    ctx.translate(L.objX, L.objY + dy);
    ctx.scale(L.k * scale, L.k * scale);
    if (G.mode === 'celebrate') {
      ctx.globalAlpha = U.clamp(1 - Math.max(0, (G.doneT - 1.5) / 0.7), 0, 1);
    }
    d.def.draw(ctx, d, G.t);
    ctx.restore();

    /* the tool follows the pointer while working */
    if (G.mode === 'play' && G.lastPtr && G.down) {
      var s = Play.current(d);
      if (s) {
        var tool = Art.toolForStage(s.kind === 'trace' ? (s.style === 'solder' ? 'trace' : (s.style === 'zip' ? 'zip' : 'glue')) : s.kind);
        var ang = -0.35 + Math.sin(G.t * 3) * 0.05;
        ctx.save();
        ctx.translate(G.lastPtr.x + 12, G.lastPtr.y + 10);
        Art.drawTool(ctx, tool, ang, 0.9 * L.k);
        ctx.restore();
      }
    }
  }

  /* ---------------- HUD ---------------- */
  function roundBtn(x, y, r, icon, active) {
    ctx.save();
    U.shadow(ctx, 10, 'rgba(0,0,0,.45)', 0, 4);
    U.circle(ctx, x, y, r);
    ctx.fillStyle = active ? 'rgba(255,205,130,.22)' : 'rgba(28,20,16,.55)';
    ctx.fill();
    U.noShadow(ctx);
    U.circle(ctx, x, y, r);
    ctx.strokeStyle = 'rgba(255,215,160,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.translate(x, y);
    ctx.strokeStyle = '#f0dcbc'; ctx.fillStyle = '#f0dcbc'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    if (icon === 'mute' || icon === 'sound') {
      ctx.beginPath();
      ctx.moveTo(-7, -3); ctx.lineTo(-3, -3); ctx.lineTo(2, -7); ctx.lineTo(2, 7); ctx.lineTo(-3, 3); ctx.lineTo(-7, 3);
      ctx.closePath(); ctx.fill();
      if (icon === 'sound') {
        ctx.beginPath(); ctx.arc(3, 0, 5, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(3, 0, 9, -0.8, 0.8); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(5, -5); ctx.lineTo(10, 5); ctx.moveTo(10, -5); ctx.lineTo(5, 5); ctx.stroke();
      }
    } else if (icon === 'grid') {
      for (var i = 0; i < 4; i++) {
        var gx = (i % 2) * 8 - 6, gy = Math.floor(i / 2) * 8 - 6;
        ctx.fillRect(gx, gy, 5, 5);
      }
    } else if (icon === 'back') {
      ctx.beginPath(); ctx.moveTo(4, -7); ctx.lineTo(-4, 0); ctx.lineTo(4, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHUD() {
    var n = ORDER.length;
    var pipW = Math.min(14, (W * 0.5) / n);
    var total = pipW * n;
    var x0 = (W - total) / 2;
    ctx.save();
    for (var i = 0; i < n; i++) {
      var done = G.repaired.indexOf(ORDER[i]) >= 0;
      var cur = (G.mode === 'play' || G.mode === 'celebrate') && i === G.idx;
      U.circle(ctx, x0 + i * pipW + pipW / 2, L.hud.pipY, cur ? 4.4 : 3.1);
      ctx.fillStyle = done ? '#ffc963' : (cur ? 'rgba(255,225,180,.9)' : 'rgba(240,220,190,.28)');
      ctx.fill();
      if (cur) {
        ctx.strokeStyle = 'rgba(255,205,130,.6)'; ctx.lineWidth = 1.2;
        U.circle(ctx, x0 + i * pipW + pipW / 2, L.hud.pipY, 7.5); ctx.stroke();
      }
    }
    ctx.restore();
    var by = L.hud.btnY;
    roundBtn(W - 30, by, 18, G.muted ? 'mute' : 'sound', false);
    roundBtn(W - 76, by, 18, 'grid', G.mode === 'collection');
    /* tool chip with progress */
    if ((G.mode === 'play' || G.mode === 'celebrate') && G.d) {
      var s = Play.current(G.d);
      var pr = Play.stageProgress(G.d);
      var cx = W / 2, cy = H - Math.max(46, H * 0.075);
      var r = Math.max(26, Math.min(W, H) * 0.052);
      ctx.save();
      U.circle(ctx, cx, cy, r);
      ctx.fillStyle = 'rgba(24,17,13,.6)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,160,.18)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + U.TAU * U.clamp(pr, 0, 1));
      ctx.strokeStyle = pr >= 0.999 ? '#8ff2c0' : '#ffc963';
      ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
      var tool = Art.toolForStage(s ? (s.kind === 'trace' ? (s.style === 'solder' ? 'trace' : (s.style === 'zip' ? 'zip' : 'glue')) : s.kind) : 'hand');
      ctx.save();
      ctx.translate(cx - 4, cy + 8);
      ctx.rotate(-0.5);
      Art.drawTool(ctx, tool, 0, 0.62);
      ctx.restore();
      ctx.restore();
    }
  }

  /* ---------------- hint ---------------- */
  function drawHint() {
    var d = G.d;
    if (!d || !d.stages[d.stage]) return;
    var s = Play.current(d);
    var pr = Play.stageProgress(d);
    var a = U.clamp((G.idleT - 1.4) / 0.7, 0, 1) * U.clamp(1 - pr * 2.2, 0, 1);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    var c;
    if (s.kind === 'scrub' || s.kind === 'polish') {
      c = objToScreen(s.region.x, s.region.y);
      var rr = s.region.rx * L.k * 0.8;
      if (s.kind === 'polish') {
        ctx.strokeStyle = 'rgba(255,225,170,.85)'; ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, rr, -0.4, Math.PI * 1.4);
        ctx.stroke();
        ctx.setLineDash([]);
        var ang = G.t * 2.2;
        drawArrowHead(c.x + Math.cos(-0.4) * rr, c.y + Math.sin(-0.4) * rr, -0.4 - Math.PI / 2);
      } else {
        var off = Math.sin(G.t * 2.4) * rr * 0.55;
        ctx.strokeStyle = 'rgba(255,225,170,.8)'; ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.moveTo(c.x - rr, c.y); ctx.lineTo(c.x + rr, c.y); ctx.stroke();
        ctx.setLineDash([]);
        drawArrowHead(c.x - rr, c.y, Math.PI);
        drawArrowHead(c.x + rr, c.y, 0);
        ctx.save();
        ctx.translate(c.x + off, c.y - 4);
        Art.drawTool(ctx, Art.toolForStage(s.kind), -0.35, 0.72);
        ctx.restore();
      }
    } else if (s.kind === 'rotate') {
      for (var i = 0; i < s.items.length; i++) {
        var it = s.items[i];
        if (it.amt >= 1) continue;
        c = objToScreen(it.x, it.y);
        var rad = it.r * L.k * 2.1;
        ctx.strokeStyle = 'rgba(255,225,170,.85)'; ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.arc(c.x, c.y, rad, -0.2 + Math.sin(G.t) * 0.1, Math.PI * 1.5); ctx.stroke();
        ctx.setLineDash([]);
        drawArrowHead(c.x + Math.cos(Math.PI * 1.5) * rad, c.y + Math.sin(Math.PI * 1.5) * rad, Math.PI * 1.5 - Math.PI / 2);
        ctx.save();
        ctx.translate(c.x + rad * 0.7, c.y + rad * 0.7);
        Art.drawTool(ctx, Art.toolForStage('rotate'), -0.5, 0.62);
        ctx.restore();
      }
    } else if (s.kind === 'trace') {
      ctx.strokeStyle = 'rgba(255,225,170,.55)'; ctx.lineWidth = 3;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      for (var k = 0; k < s.pts.length; k++) {
        var sp = objToScreen(s.pts[k][0], s.pts[k][1]);
        if (k === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      var tt = (G.t * 0.55) % 1;
      var idx = tt * (s.pts.length - 1);
      var i0 = Math.floor(idx), i1 = Math.min(s.pts.length - 1, i0 + 1), ft = idx - i0;
      var p0 = objToScreen(s.pts[i0][0], s.pts[i0][1]), p1 = objToScreen(s.pts[i1][0], s.pts[i1][1]);
      var hx = U.lerp(p0.x, p1.x, ft), hy = U.lerp(p0.y, p1.y, ft);
      ctx.save();
      ctx.translate(hx, hy);
      Art.drawTool(ctx, Art.toolForStage('glue'), -0.4, 0.6);
      ctx.restore();
    } else if (s.kind === 'drag') {
      for (var j = 0; j < s.items.length; j++) {
        var di = s.items[j];
        if (di.amt >= 1) continue;
        var from = objToScreen(di.x, di.y), to = objToScreen(di.tx, di.ty);
        ctx.strokeStyle = 'rgba(255,225,170,.6)'; ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
        ctx.setLineDash([]);
        var ang2 = Math.atan2(to.y - from.y, to.x - from.x);
        drawArrowHead(to.x, to.y, ang2);
        var k2 = 0.5 + 0.5 * Math.sin(G.t * 2.6);
        ctx.save();
        ctx.translate(U.lerp(from.x, to.x, k2), U.lerp(from.y, to.y, k2));
        Art.drawTool(ctx, 'hand', -0.3, 0.6);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawArrowHead(x, y, ang) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-11, -6); ctx.lineTo(-11, 6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,225,170,.9)'; ctx.fill();
    ctx.restore();
  }

  /* ---------------- screens ---------------- */
  function drawTitle() {
    ctx.save();
    ctx.fillStyle = 'rgba(16,11,9,.72)';
    ctx.fillRect(0, 0, W, H);
    var cy = H * 0.42;
    ctx.textAlign = 'center';
    U.text(ctx, 'FIX IT', W / 2, cy, { size: Math.min(W * 0.20, H * 0.15, 132), weight: 800, color: '#ffe6bb', align: 'center', shadow: 'rgba(255,180,80,.55)', shadowBlur: 26, letter: '4px' });
    U.text(ctx, 'A quiet workshop. Fifteen broken things.', W / 2, cy + Math.min(W, H) * 0.085, {
      size: Math.min(W * 0.036, 19), weight: 500, color: 'rgba(240,225,205,.75)', align: 'center'
    });
    /* play button */
    var r = Math.min(W, H) * 0.085;
    var by = cy + Math.min(W, H) * 0.20;
    var pulse = 1 + Math.sin(G.t * 2.2) * 0.03;
    ctx.save();
    U.shadow(ctx, 26, 'rgba(255,170,70,.5)', 0, 8);
    U.circle(ctx, W / 2, by, r * pulse);
    ctx.fillStyle = U.rad(ctx, W / 2 - r * 0.3, by - r * 0.3, 0, W / 2, by, r, [[0, '#ffd88f'], [1, '#d98f3a']]);
    ctx.fill();
    U.noShadow(ctx);
    ctx.beginPath();
    ctx.moveTo(W / 2 - r * 0.22, by - r * 0.32);
    ctx.lineTo(W / 2 + r * 0.34, by);
    ctx.lineTo(W / 2 - r * 0.22, by + r * 0.32);
    ctx.closePath();
    ctx.fillStyle = '#2b1a0e'; ctx.fill();
    ctx.restore();
    U.text(ctx, 'PLAY', W / 2, by + r * 1.42, { size: Math.min(W * 0.030, 16), weight: 700, color: 'rgba(255,228,195,.88)', align: 'center', letter: '3px' });
    if (G.repaired.length > 0) {
      U.text(ctx, G.repaired.length + ' / ' + ORDER.length + ' repaired', W / 2, by + r * 1.9, {
        size: 14, weight: 600, color: 'rgba(255,220,175,.7)', align: 'center'
      });
    }
    roundBtn(W - 30, 34, 18, G.muted ? 'mute' : 'sound', false);
    ctx.restore();
  }

  function drawCelebrate() {
    var e = U.clamp(G.doneT / 0.5, 0, 1);
    ctx.save();
    ctx.globalAlpha = U.clamp(G.doneT / 0.35, 0, 1) * (1 - U.clamp((G.doneT - 1.9) / 0.5, 0, 1));
    var c = objToScreen(0, -60);
    var r = Math.min(W, H) * 0.075;
    U.shadow(ctx, 22, 'rgba(140,255,190,.45)', 0, 6);
    U.circle(ctx, c.x, c.y - 40 * L.k, r * U.easeOutBack(e));
    ctx.fillStyle = U.rad(ctx, c.x, c.y - 40 * L.k, 0, c.x, c.y - 40 * L.k, r, [[0, '#b7f5d0'], [1, '#5fc98d']]);
    ctx.fill();
    U.noShadow(ctx);
    ctx.save();
    ctx.translate(c.x, c.y - 40 * L.k);
    ctx.strokeStyle = '#1d3a29'; ctx.lineWidth = Math.max(3, r * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, 0); ctx.lineTo(-r * 0.08, r * 0.28); ctx.lineTo(r * 0.36, -r * 0.3);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawCollection() {
    ctx.save();
    ctx.fillStyle = 'rgba(14,10,8,.86)';
    ctx.fillRect(0, 0, W, H);
    var cols = L.portrait ? 3 : 5;
    var rows = Math.ceil(ORDER.length / cols);
    var pad = Math.min(W, H) * 0.045;
    var cw = (W - pad * 2) / cols;
    var ch = Math.min(cw * 1.05, (H - pad * 2 - 60) / rows);
    var x0 = pad, y0 = H * 0.16;
    for (var i = 0; i < ORDER.length; i++) {
      var col = i % cols, row = Math.floor(i / cols);
      var x = x0 + col * cw + cw / 2;
      var y = y0 + row * ch + ch / 2;
      var def = OBJ[ORDER[i]];
      var done = G.repaired.indexOf(ORDER[i]) >= 0;
      ctx.save();
      U.roundRect(ctx, x - cw * 0.44, y - ch * 0.44, cw * 0.88, ch * 0.88, 10);
      ctx.fillStyle = done ? 'rgba(255,205,130,.10)' : 'rgba(255,255,255,.04)';
      ctx.fill();
      ctx.strokeStyle = done ? 'rgba(255,205,130,.35)' : 'rgba(255,255,255,.09)';
      ctx.lineWidth = 1.2; ctx.stroke();
      if (done) {
        var mini = G._mini || (G._mini = {});
        var dd = mini[def.id];
        if (!dd) { dd = Play.create(def, 1000 + i * 37); mini[def.id] = dd; }
        var sc = Math.min(cw / 400, ch / 300) * 0.78;
        ctx.save();
        ctx.translate(x, y + ch * 0.06);
        ctx.scale(sc, sc);
        def.draw(ctx, dd, G.t);
        ctx.restore();
      } else {
        U.text(ctx, '?', x, y + ch * 0.10, { size: Math.min(cw, ch) * 0.3, weight: 700, color: 'rgba(240,220,190,.18)', align: 'center' });
      }
      ctx.restore();
    }
    U.text(ctx, G.repaired.length + ' / ' + ORDER.length, W / 2, H * 0.10, {
      size: 16, weight: 700, color: 'rgba(255,225,180,.85)', align: 'center', letter: '2px'
    });
    ctx.restore();
  }

  function drawFinished() {
    ctx.save();
    ctx.fillStyle = 'rgba(14,10,8,.8)';
    ctx.fillRect(0, 0, W, H);
    U.text(ctx, 'SHOP COMPLETE', W / 2, H * 0.42, { size: Math.min(W * 0.09, 46), weight: 800, color: '#ffe6bb', align: 'center', letter: '3px' });
    U.text(ctx, 'All fifteen things are working again.', W / 2, H * 0.50, { size: 16, weight: 500, color: 'rgba(240,225,205,.8)', align: 'center' });
    var by = H * 0.62, r = Math.min(W, H) * 0.07;
    U.circle(ctx, W / 2, by, r);
    ctx.fillStyle = U.rad(ctx, W / 2, by, 0, W / 2, by, r, [[0, '#ffd88f'], [1, '#d98f3a']]);
    ctx.fill();
    ctx.save();
    ctx.translate(W / 2, by);
    ctx.strokeStyle = '#2b1a0e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.42, -0.4, Math.PI * 1.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.30, -r * 0.42); ctx.lineTo(r * 0.46, -r * 0.02); ctx.lineTo(r * 0.06, -r * 0.06); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  /* ---------------- input ---------------- */
  var down = false;
  G.down = false;

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onDown(e) {
    A.init();
    var p = pos(e);
    G.lastPtr = p;
    G.idleT = 0;
    if (G.mode === 'title') {
      var by = H * 0.42 + Math.min(W, H) * 0.20;
      if (U.dist(p.x, p.y, W / 2, by) < Math.min(W, H) * 0.14) { startGame(); return; }
      if (U.dist(p.x, p.y, W - 30, 34) < 30) { toggleMute(); return; }
      return;
    }
    if (U.dist(p.x, p.y, W - 30, L.hud.btnY) < 28) { toggleMute(); return; }
    if (U.dist(p.x, p.y, W - 76, L.hud.btnY) < 28) {
      G.mode = G.mode === 'collection' ? 'play' : 'collection';
      return;
    }
    if (G.mode === 'collection') { G.mode = 'play'; return; }
    if (G.mode === 'celebrate') { if (G.doneT > 0.7) nextObject(); return; }
    if (G.mode === 'finished') { G.mode = 'collection'; return; }
    if (G.mode !== 'play') return;
    var lp = screenToObj(p.x, p.y);
    down = true; G.down = true;
    Play.onDown(G.d, lp, fx);
  }

  function onMove(e) {
    var p = pos(e);
    G.idleT = 0;
    G.lastPtr = p;
    if (!down || G.mode !== 'play') return;
    var lp = screenToObj(p.x, p.y);
    Play.onMove(G.d, lp, 1 / 60, fx);
  }

  function onUp(e) {
    if (!down) return;
    down = false; G.down = false;
    if (G.mode !== 'play') return;
    var p = G.lastPtr || pos(e);
    var lp = screenToObj(p.x, p.y);
    Play.onUp(G.d, lp, fx);
    if (G.d) { G.d.phase = 'work'; if (G.d.stages[G.d.stage]) G.d.holdT = 0; }
  }

  function toggleMute() {
    A.init();
    G.muted = A.toggleMute();
    save();
  }

  canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); onDown(e); }, { passive: false });
  canvas.addEventListener('pointermove', function (e) { e.preventDefault(); onMove(e); }, { passive: false });
  canvas.addEventListener('pointerup', function (e) { e.preventDefault(); onUp(e); }, { passive: false });
  canvas.addEventListener('pointercancel', function (e) { onUp(e); });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  global.addEventListener('resize', resize);
  global.addEventListener('orientationchange', function () { setTimeout(resize, 120); });

  /* ---------------- loop ---------------- */
  var last = 0;
  var lastPlaying = null;

  function frame(ts) {
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    update(dt);
    draw();
    if (window.CG) {
      var playing = (G.mode === 'play' || G.mode === 'celebrate');
      if (playing !== lastPlaying) { lastPlaying = playing; if (playing) CG.gameplayStart(); else CG.gameplayStop(); }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- boot ---------------- */
  if (window.CG) CG.loadingStart();
  load();
  resize();
  A.setMuted(G.muted);
  var boot = document.getElementById('boot');
  if (boot) { boot.classList.add('gone'); setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 600); }
  if (window.CG) CG.loadingStop();
  requestAnimationFrame(frame);

  /* ---------------- test hooks ---------------- */
  global.__fixit = {
    G: G,
    L: L,
    ORDER: ORDER,
    start: startGame,
    next: nextObject,
    toScreen: objToScreen,
    toLocal: screenToObj,
    stage: function () {
      if (!G.d) return null;
      var s = Play.current(G.d);
      return {
        index: G.d.stage, total: G.d.stages.length, kind: s.kind,
        progress: Play.stageProgress(G.d), need: Play.stageNeed(G.d),
        mode: G.mode, obj: G.d.def.id, done: G.repaired.slice()
      };
    },
    geometry: function () {
      if (!G.d) return null;
      var s = Play.current(G.d);
      var out = { kind: s.kind, k: L.k };
      if (s.region) {
        var c = objToScreen(s.region.x, s.region.y);
        out.region = { x: c.x, y: c.y, rx: s.region.rx * L.k, ry: s.region.ry * L.k };
      }
      if (s.items) {
        out.items = s.items.map(function (it) {
          var a = objToScreen(it.x, it.y);
          return { x: a.x, y: a.y, r: it.r * L.k, tx: it.tx !== undefined ? objToScreen(it.tx, it.ty).x : undefined, ty: it.tx !== undefined ? objToScreen(it.tx, it.ty).y : undefined, amt: it.amt, snap: it.snap };
        });
      }
      if (s.pts) out.pts = s.pts.map(function (p) { var a = objToScreen(p[0], p[1]); return [a.x, a.y]; });
      if (s.tol) out.tol = s.tol * L.k;
      if (s.hold) out.hold = s.hold;
      if (s.need) out.need = s.need;
      return out;
    },
    mode: function (m) { if (m) G.mode = m; return G.mode; },
    objectAt: function (i) { loadObject(i); G.mode = 'play'; }
  };
})(window);
