/* FIX IT - artwork: damage generators, tools, workshop scene */
(function (global) {
  'use strict';
  var Art = {};

  /* =================== DAMAGE =================== */

  Art.makeRust = function (region, count, rng, opts) {
    opts = opts || {};
    var patches = [];
    var rr = region.r || 100;
    for (var i = 0; i < count; i++) {
      var a = rng() * U.TAU, d = Math.sqrt(rng()) * rr;
      var x = region.x + Math.cos(a) * d * (region.sx || 1);
      var y = region.y + Math.sin(a) * d * (region.sy || 1);
      var r = (opts.min || 10) + rng() * (opts.max || 26);
      var poly = [], n = 9;
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * U.TAU;
        var rad = r * (0.62 + rng() * 0.55);
        poly.push([Math.cos(ang) * rad, Math.sin(ang) * rad]);
      }
      patches.push({ x: x, y: y, r: r, poly: poly, amt: 1, seed: rng() * 1000, tone: rng() });
    }
    return patches;
  };

  Art.drawRust = function (ctx, patches, alphaMul) {
    if (!patches) return;
    alphaMul = alphaMul === undefined ? 1 : alphaMul;
    for (var i = 0; i < patches.length; i++) {
      var p = patches[i];
      var a = p.amt * alphaMul;
      if (a <= 0.02) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      /* soft corrosion halo, then a grainier core so it reads as rust, not paint */
      ctx.save();
      ctx.scale(1.18, 1.18);
      U.poly(ctx, p.poly);
      ctx.fillStyle = U.rgba('#6b3a17', 0.28 * a);
      ctx.fill();
      ctx.restore();
      U.poly(ctx, p.poly);
      ctx.fillStyle = U.rgba(p.tone > 0.5 ? '#8f5124' : '#74401a', 0.66 * a);
      ctx.fill();
      ctx.save();
      ctx.clip();
      var g = U.rad(ctx, -p.r * 0.3, -p.r * 0.35, 0, 0, 0, p.r * 1.1, [
        [0, U.rgba('#b06a30', 0.55 * a)],
        [0.55, U.rgba('#6f3a17', 0.10 * a)],
        [1, U.rgba('#38200e', 0.5 * a)]
      ]);
      ctx.fillStyle = g;
      ctx.fillRect(-p.r * 1.3, -p.r * 1.3, p.r * 2.6, p.r * 2.6);
      ctx.restore();
      /* speckles */
      var rnd = U.rng(p.seed | 0);
      ctx.fillStyle = U.rgba('#3f220f', 0.42 * a);
      for (var k = 0; k < 9; k++) {
        var ang = rnd() * U.TAU, d = rnd() * p.r * 0.8;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * d, Math.sin(ang) * d, 0.5 + rnd() * 1.4, 0, U.TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  Art.makeScratches = function (region, count, rng) {
    var segs = [];
    for (var i = 0; i < count; i++) {
      var a = rng() * U.TAU;
      var len = (region.len || 40) * (0.5 + rng());
      var cx = region.x + (rng() - 0.5) * 2 * (region.rx || 60);
      var cy = region.y + (rng() - 0.5) * 2 * (region.ry || 60);
      var bend = (rng() - 0.5) * 12;
      segs.push({
        x1: cx - Math.cos(a) * len / 2, y1: cy - Math.sin(a) * len / 2,
        x2: cx + Math.cos(a) * len / 2, y2: cy + Math.sin(a) * len / 2,
        bend: bend, w: 0.8 + rng() * 1.6, amt: 1,
        x: cx, y: cy, r: len * 0.5 + 8
      });
    }
    return segs;
  };

  Art.drawScratches = function (ctx, segs, alphaMul) {
    if (!segs) return;
    alphaMul = alphaMul === undefined ? 1 : alphaMul;
    ctx.save();
    ctx.lineCap = 'round';
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i], a = s.amt * alphaMul;
      if (a <= 0.02) continue;
      var mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2 + s.bend;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(mx, my, s.x2, s.y2);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * a) + ')';
      ctx.lineWidth = s.w;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s.x1 + 0.6, s.y1 + 0.6);
      ctx.quadraticCurveTo(mx + 0.6, my + 0.6, s.x2 + 0.6, s.y2 + 0.6);
      ctx.strokeStyle = 'rgba(0,0,0,' + (0.22 * a) + ')';
      ctx.lineWidth = s.w * 0.8;
      ctx.stroke();
    }
    ctx.restore();
  };

  Art.makeCrack = function (x1, y1, x2, y2, seed, jag) {
    var rnd = U.rng(seed || 7);
    var pts = [[x1, y1]];
    var steps = 7;
    jag = jag === undefined ? 9 : jag;
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      var bx = U.lerp(x1, x2, t) + (rnd() - 0.5) * jag;
      var by = U.lerp(y1, y2, t) + (rnd() - 0.5) * jag;
      pts.push([bx, by]);
    }
    pts.push([x2, y2]);
    return pts;
  };

  Art.crackLen = function (pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) L += U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    return L;
  };

  Art.drawCrack = function (ctx, pts, fill, opt) {
    opt = opt || {};
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    U.poly(ctx, pts, false);
    ctx.strokeStyle = 'rgba(0,0,0,.55)';
    ctx.lineWidth = opt.w || 3.2;
    ctx.stroke();
    U.poly(ctx, pts, false);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = (opt.w || 3.2) * 0.5;
    ctx.stroke();
    if (fill > 0.001) {
      var total = Art.crackLen(pts), want = total * U.clamp(fill, 0, 1), acc = 0;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        var seg = U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
        if (acc + seg <= want) { ctx.lineTo(pts[i][0], pts[i][1]); acc += seg; }
        else {
          var t = (want - acc) / seg;
          ctx.lineTo(U.lerp(pts[i - 1][0], pts[i][0], t), U.lerp(pts[i - 1][1], pts[i][1], t));
          acc = want; break;
        }
      }
      ctx.strokeStyle = opt.glue || 'rgba(240,238,225,.92)';
      ctx.lineWidth = (opt.w || 3.2) * 0.95;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = Math.max(0.6, (opt.w || 3.2) * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* =================== TOOLS =================== */
  /* drawn with the working tip at (0,0), tool extending up-right */
  Art.drawTool = function (ctx, kind, rot, scale) {
    ctx.save();
    ctx.rotate(rot || 0);
    ctx.scale(scale || 1, scale || 1);
    if (kind === 'brush') {
      /* wire brush */
      ctx.save();
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, -2, -52, 22, 30, 6);
      ctx.fillStyle = U.lin(ctx, 0, -52, 0, -22, [[0, '#8a6a4a'], [1, '#5c422c']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -2, -26, 22, 8, 3);
      ctx.fillStyle = '#b9c2c9'; ctx.fill();
      ctx.strokeStyle = '#c9d3da'; ctx.lineWidth = 1.1;
      for (var i = 0; i < 9; i++) {
        var x = 0 + i * 2.4;
        ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x - 1.5, -1); ctx.stroke();
      }
      ctx.restore();
    } else if (kind === 'cloth') {
      U.shadow(ctx, 7, 'rgba(0,0,0,.3)', 2, 4);
      ctx.beginPath();
      ctx.moveTo(-6, -6); ctx.lineTo(30, -16); ctx.lineTo(44, 6); ctx.lineTo(6, 16);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -6, -16, 44, 16, [[0, '#f2e6cf'], [0.5, '#e3d2b4'], [1, '#cdb894']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(20, 6);
      ctx.strokeStyle = 'rgba(160,135,100,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -14); ctx.lineTo(32, 2);
      ctx.stroke();
    } else if (kind === 'screwdriver') {
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, 3, -60, 15, 34, 6);
      ctx.fillStyle = U.lin(ctx, 3, 0, 18, 0, [[0, '#d3543f'], [0.5, '#b8402e'], [1, '#8d2f21']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, 6, -30, 9, 26, 3);
      ctx.fillStyle = '#b7c0c7'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -6); ctx.lineTo(13, -6); ctx.lineTo(12, 0); ctx.lineTo(9, 0);
      ctx.closePath(); ctx.fillStyle = '#8f9aa2'; ctx.fill();
    } else if (kind === 'iron') {
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, 4, -64, 16, 40, 7);
      ctx.fillStyle = U.lin(ctx, 4, 0, 20, 0, [[0, '#2f4f63'], [1, '#1d3341']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, 9, -30, 6, 24, 2);
      ctx.fillStyle = '#9aa6ad'; ctx.fill();
      /* tip */
      ctx.beginPath();
      ctx.moveTo(9, -8); ctx.lineTo(15, -8); ctx.lineTo(13, 0); ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fillStyle = '#c9d3d9'; ctx.fill();
      var g = U.rad(ctx, 11, -2, 0, 11, -2, 16, [[0, 'rgba(255,190,90,.95)'], [0.5, 'rgba(255,140,40,.35)'], [1, 'rgba(255,120,20,0)']]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(11, -2, 16, 0, U.TAU); ctx.fill();
    } else if (kind === 'glue') {
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, 2, -58, 22, 34, 8);
      ctx.fillStyle = U.lin(ctx, 2, 0, 24, 0, [[0, '#f0efe6'], [1, '#cfcbb8']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.fillStyle = '#7fb3c8';
      U.roundRect(ctx, 4, -44, 18, 14, 3); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -24); ctx.lineTo(17, -24); ctx.lineTo(13, -6); ctx.closePath();
      ctx.fillStyle = '#e8e4d4'; ctx.fill();
      ctx.beginPath(); ctx.arc(13, -4, 3.2, 0, U.TAU);
      ctx.fillStyle = 'rgba(240,240,225,.9)'; ctx.fill();
    } else if (kind === 'hand') {
      ctx.save();
      U.shadow(ctx, 8, 'rgba(0,0,0,.3)', 2, 4);
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.quadraticCurveTo(-12, -22, -2, -34);
      ctx.quadraticCurveTo(8, -44, 20, -36);
      ctx.quadraticCurveTo(34, -26, 30, -6);
      ctx.quadraticCurveTo(26, 6, 8, 6);
      ctx.quadraticCurveTo(-2, 4, -4, -4);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -10, -30, 30, 6, [[0, '#f0c9a4'], [1, '#d8a276']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.strokeStyle = 'rgba(160,110,70,.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(2, -18); ctx.quadraticCurveTo(14, -22, 24, -16); ctx.stroke();
      ctx.restore();
    } else if (kind === 'crank') {
      ctx.save();
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, 2, -6, 34, 9, 4);
      ctx.fillStyle = '#8a6a4a'; ctx.fill();
      U.noShadow(ctx);
      U.circle(ctx, 34, -1, 8);
      ctx.fillStyle = U.lin(ctx, 26, -9, 42, 7, [[0, '#c9a06a'], [1, '#8a6a42']]);
      ctx.fill();
      ctx.restore();
    } else if (kind === 'zipper') {
      U.shadow(ctx, 6, 'rgba(0,0,0,.35)', 2, 4);
      U.roundRect(ctx, -4, -30, 16, 30, 5);
      ctx.fillStyle = U.lin(ctx, -4, 0, 12, 0, [[0, '#c9b06a'], [1, '#8d7433']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -1, -20, 10, 6, 2);
      ctx.fillStyle = '#e7d9a8'; ctx.fill();
    }
    ctx.restore();
  };

  Art.toolForStage = function (kind) {
    if (kind === 'scrub') return 'brush';
    if (kind === 'polish') return 'cloth';
    if (kind === 'rotate') return 'screwdriver';
    if (kind === 'trace') return 'iron';
    if (kind === 'glue') return 'glue';
    if (kind === 'zip') return 'zipper';
    if (kind === 'drag') return 'hand';
    return 'hand';
  };

  /* =================== SCENE =================== */

  Art.wall = function (ctx, L, t) {
    var g = U.lin(ctx, 0, 0, 0, L.benchY, [[0, '#1d1613'], [0.55, '#2a201a'], [1, '#33261d']]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, L.W, L.benchY + 2);
    /* pegboard holes */
    var step = Math.max(26, L.W / 34);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    for (var y = step; y < L.benchY - 10; y += step) {
      for (var x = (Math.round(y / step) % 2) * step / 2; x < L.W; x += step) {
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, U.TAU); ctx.fill();
      }
    }
    ctx.restore();
  };

  Art.hangingTools = function (ctx, L, count, t) {
    /* silhouettes on the pegboard, revealed as the workshop grows */
    var items = ['hammer', 'saw', 'wrench', 'pliers', 'spanner', 'tape'];
    var n = Math.min(items.length, count);
    var baseY = L.benchY * 0.22;
    var span = L.W * 0.62;
    var x0 = L.W * 0.34;
    for (var i = 0; i < n; i++) {
      var x = x0 + (i / Math.max(1, items.length - 1)) * span;
      var y = baseY + ((i % 2) ? 14 : -8);
      var s = Math.min(L.W, L.H) * 0.0009 + 0.55;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = 'rgba(20,14,11,.9)';
      ctx.fillStyle = 'rgba(24,17,13,.85)';
      ctx.lineWidth = 5;
      var it = items[i];
      if (it === 'hammer') {
        U.roundRect(ctx, -3, -6, 6, 56, 3); ctx.fill();
        U.roundRect(ctx, -20, -18, 40, 16, 4); ctx.fill();
      } else if (it === 'saw') {
        U.poly(ctx, [[-6, -20], [6, -20], [10, 44], [-2, 44]]); ctx.fill();
        U.roundRect(ctx, 2, 40, 16, 26, 5); ctx.fill();
      } else if (it === 'wrench') {
        U.roundRect(ctx, -4, -24, 8, 70, 4); ctx.fill();
        U.circle(ctx, 0, -26, 11); ctx.stroke();
      } else if (it === 'pliers') {
        ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(-12, 30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(12, 30); ctx.stroke();
        U.circle(ctx, 0, -4, 6); ctx.fill();
      } else if (it === 'spanner') {
        U.roundRect(ctx, -4, -26, 8, 62, 4); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 40, 11, 0.4, Math.PI - 0.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -28, 11, Math.PI + 0.4, -0.4); ctx.stroke();
      } else {
        U.roundRect(ctx, -16, -12, 32, 24, 8); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, U.TAU); ctx.fillStyle = 'rgba(50,36,26,.95)'; ctx.fill();
      }
      ctx.restore();
    }
  };

  Art.window = function (ctx, L, t) {
    var w = L.W * (L.portrait ? 0.3 : 0.16), h = w * 1.35;
    var x = L.W - w - L.W * 0.06, y = L.H * 0.06;
    if (L.portrait) { x = L.W - w - L.W * 0.07; }
    ctx.save();
    U.shadow(ctx, 26, 'rgba(0,0,0,.5)', 0, 8);
    U.roundRect(ctx, x, y, w, h, w * 0.5);
    ctx.fillStyle = '#0d1b26';
    ctx.fill();
    U.noShadow(ctx);
    /* night sky */
    ctx.save();
    U.roundRect(ctx, x, y, w, h, w * 0.5);
    ctx.clip();
    var g = U.lin(ctx, x, y, x, y + h, [[0, '#0a1622'], [0.6, '#122438'], [1, '#1b3149']]);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    /* stars */
    var rnd = U.rng(31);
    ctx.fillStyle = 'rgba(200,225,255,.75)';
    for (var i = 0; i < 22; i++) {
      var sx = x + rnd() * w, sy = y + rnd() * h * 0.7;
      var tw = 0.5 + 0.5 * Math.sin(t * 1.6 + i);
      ctx.globalAlpha = 0.25 + 0.55 * tw;
      ctx.beginPath(); ctx.arc(sx, sy, 0.9 + rnd() * 0.9, 0, U.TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    /* moon */
    var mx = x + w * 0.66, my = y + h * 0.24, mr = w * 0.13;
    var mg = U.rad(ctx, mx, my, 0, mx, my, mr * 3.2, [[0, 'rgba(220,235,255,.5)'], [0.4, 'rgba(180,210,240,.14)'], [1, 'rgba(180,210,240,0)']]);
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 3.2, 0, U.TAU); ctx.fill();
    ctx.fillStyle = '#e8f0ff';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, U.TAU); ctx.fill();
    ctx.fillStyle = 'rgba(190,205,225,.55)';
    ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.22, 0, U.TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.15, 0, U.TAU); ctx.fill();
    /* rooftop skyline */
    ctx.fillStyle = '#060d15';
    var by = y + h * 0.86;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, by);
    var rnd2 = U.rng(77);
    var cx = x;
    while (cx < x + w) {
      var bw = w * (0.1 + rnd2() * 0.16);
      var bh = h * (0.05 + rnd2() * 0.13);
      ctx.lineTo(cx, by - bh);
      ctx.lineTo(cx + bw, by - bh);
      ctx.lineTo(cx + bw, by);
      cx += bw;
    }
    ctx.lineTo(x + w, by);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    /* a couple of warm windows */
    var rnd3 = U.rng(12);
    ctx.fillStyle = 'rgba(255,190,110,.75)';
    for (var k = 0; k < 9; k++) {
      var wx = x + rnd3() * w, wy = by - h * (0.02 + rnd3() * 0.1);
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.4 + k));
      ctx.fillRect(wx, wy, 1.6, 2.2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    /* frame */
    U.roundRect(ctx, x, y, w, h, w * 0.5);
    ctx.strokeStyle = 'rgba(60,42,30,.95)'; ctx.lineWidth = Math.max(4, w * 0.045); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h * 0.42); ctx.lineTo(x + w, y + h * 0.42);
    ctx.strokeStyle = 'rgba(60,42,30,.85)'; ctx.lineWidth = Math.max(3, w * 0.03); ctx.stroke();
    ctx.restore();
  };

  Art.lamp = function (ctx, L, n, t) {
    var cx = L.W * (L.portrait ? 0.5 : 0.46);
    var top = 0;
    var cord = L.H * 0.055;
    var shadeW = Math.min(L.W, L.H) * (L.portrait ? 0.26 : 0.2);
    var shadeY = cord;
    var warmth = U.clamp(n / 15, 0, 1);
    /* cord */
    ctx.save();
    ctx.strokeStyle = '#120d0a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, shadeY); ctx.stroke();
    /* light pool on wall */
    var poolR = Math.min(L.W, L.H) * (0.55 + 0.15 * warmth);
    var g = U.rad(ctx, cx, shadeY + poolR * 0.35, 0, cx, shadeY + poolR * 0.3, poolR, [
      [0, 'rgba(255,186,102,' + (0.16 + 0.14 * warmth) + ')'],
      [0.45, 'rgba(255,160,80,' + (0.06 + 0.06 * warmth) + ')'],
      [1, 'rgba(255,150,70,0)']
    ]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, shadeY + poolR * 0.3, poolR, 0, U.TAU); ctx.fill();
    /* shade */
    U.shadow(ctx, 20, 'rgba(0,0,0,.5)', 0, 10);
    ctx.beginPath();
    ctx.moveTo(cx - shadeW * 0.16, shadeY);
    ctx.quadraticCurveTo(cx, shadeY - shadeW * 0.1, cx + shadeW * 0.16, shadeY);
    ctx.lineTo(cx + shadeW * 0.5, shadeY + shadeW * 0.42);
    ctx.quadraticCurveTo(cx, shadeY + shadeW * 0.55, cx - shadeW * 0.5, shadeY + shadeW * 0.42);
    ctx.closePath();
    var sg = U.lin(ctx, cx - shadeW * 0.5, 0, cx + shadeW * 0.5, 0, [[0, '#3b2a1d'], [0.35, '#6b4c2f'], [0.6, '#7d5a38'], [1, '#2e2116']]);
    ctx.fillStyle = sg; ctx.fill();
    U.noShadow(ctx);
    /* bulb glow */
    var bg = U.rad(ctx, cx, shadeY + shadeW * 0.42, 0, cx, shadeY + shadeW * 0.42, shadeW * 0.5, [
      [0, 'rgba(255,240,200,' + (0.85 + 0.1 * warmth) + ')'],
      [0.35, 'rgba(255,200,120,.5)'],
      [1, 'rgba(255,180,90,0)']
    ]);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(cx, shadeY + shadeW * 0.42, shadeW * 0.5, 0, U.TAU); ctx.fill();
    ctx.restore();
    L._lampX = cx;
    L._lampY = shadeY + shadeW * 0.5;
    L._lampR = shadeW;
  };

  Art.bench = function (ctx, L, t) {
    var y = L.benchY, h = L.H - y;
    /* front edge */
    ctx.save();
    var g = U.lin(ctx, 0, y, 0, L.H, [[0, '#6b4526'], [0.06, '#5a3820'], [0.5, '#422814'], [1, '#2a1a0e']]);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, L.W, h);
    /* top surface sheen */
    var sg = U.lin(ctx, 0, y, 0, y + h * 0.22, [[0, 'rgba(255,206,150,.22)'], [1, 'rgba(255,206,150,0)']]);
    ctx.fillStyle = sg;
    ctx.fillRect(0, y, L.W, h * 0.22);
    /* wood grain */
    ctx.strokeStyle = 'rgba(30,18,10,.35)';
    ctx.lineWidth = 1;
    for (var i = 0; i < 16; i++) {
      var gy = y + (i + 0.5) * (h / 16);
      ctx.beginPath();
      for (var x = 0; x <= L.W; x += 12) {
        var wob = Math.sin((x / L.W) * 9 + i * 2.3) * (2 + i % 3);
        if (x === 0) ctx.moveTo(x, gy + wob); else ctx.lineTo(x, gy + wob);
      }
      ctx.strokeStyle = 'rgba(30,18,10,' + (0.12 + (i % 3) * 0.06) + ')';
      ctx.stroke();
    }
    /* edge highlight */
    ctx.fillStyle = 'rgba(255,214,160,.30)';
    ctx.fillRect(0, y - 2, L.W, 3);
    /* warm light pool on the bench */
    var lx = L._lampX || L.W / 2, ly = y + h * 0.16, lr = Math.min(L.W, L.H) * 0.6;
    var pg = U.rad(ctx, lx, ly, 0, lx, ly, lr, [[0, 'rgba(255,190,120,.20)'], [0.5, 'rgba(255,170,90,.07)'], [1, 'rgba(255,160,80,0)']]);
    ctx.fillStyle = pg;
    ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 0.42); ctx.translate(-lx, -ly);
    ctx.beginPath(); ctx.arc(lx, ly, lr, 0, U.TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  Art.vignette = function (ctx, L) {
    var g = U.rad(ctx, L.W / 2, L.H * 0.48, Math.min(L.W, L.H) * 0.35, L.W / 2, L.H * 0.5, Math.max(L.W, L.H) * 0.78, [
      [0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,.18)'], [1, 'rgba(0,0,0,.55)']
    ]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, L.W, L.H);
  };

  Art.grainOverlay = function (ctx, L, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.05 : alpha;
    ctx.globalCompositeOperation = 'overlay';
    var p = U.grainPattern(ctx);
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, L.W, L.H);
    ctx.restore();
  };

  /* --- props that appear as the workshop grows --- */
  Art.drawPlant = function (ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    U.shadow(ctx, 10, 'rgba(0,0,0,.35)', 0, 4);
    ctx.beginPath();
    ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(12, 26); ctx.lineTo(-12, 26);
    ctx.closePath();
    ctx.fillStyle = U.lin(ctx, -16, 0, 16, 0, [[0, '#8d5a3a'], [1, '#6b4028']]);
    ctx.fill();
    U.noShadow(ctx);
    ctx.fillStyle = '#3f6b45';
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + (i - 2.5) * 0.42 + Math.sin(t * 0.9 + i) * 0.03;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -26 - i * 1.2, 7, 18, 0, 0, U.TAU);
      ctx.fillStyle = i % 2 ? '#4d7d52' : '#3c6642';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  Art.drawCat = function (ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    var breathe = 1 + Math.sin(t * 1.6) * 0.02;
    ctx.scale(1, breathe);
    U.groundShadow(ctx, 0, 16, 46, 9, 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 17, 0, 0, U.TAU);
    ctx.fillStyle = '#4a4038'; ctx.fill();
    ctx.beginPath();
    ctx.ellipse(26, -6, 15, 13, 0, 0, U.TAU);
    ctx.fill();
    /* ears */
    ctx.beginPath();
    ctx.moveTo(20, -16); ctx.lineTo(24, -26); ctx.lineTo(30, -15); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(33, -15); ctx.lineTo(39, -24); ctx.lineTo(41, -12); ctx.closePath(); ctx.fill();
    /* tail */
    ctx.beginPath();
    ctx.moveTo(-30, 2);
    ctx.quadraticCurveTo(-52, 4 + Math.sin(t * 1.2) * 4, -46, -12 + Math.sin(t * 1.2) * 3);
    ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    /* closed eyes */
    ctx.strokeStyle = '#2a231e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(24, -6, 3, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(33, -7, 3, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  };

  Art.drawStringLights = function (ctx, L, t) {
    var y0 = L.H * 0.055;
    var n = 9;
    ctx.save();
    ctx.strokeStyle = 'rgba(20,14,10,.8)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y0 - 6);
    ctx.quadraticCurveTo(L.W / 2, y0 + 34, L.W, y0 - 2);
    ctx.stroke();
    for (var i = 1; i < n; i++) {
      var tt = i / n;
      var x = U.lerp(0, L.W, tt);
      var y = (1 - tt) * (1 - tt) * (y0 - 6) + 2 * (1 - tt) * tt * (y0 + 34) + tt * tt * (y0 - 2);
      var glow = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.3);
      ctx.fillStyle = 'rgba(255,200,120,' + (0.25 * glow) + ')';
      ctx.beginPath(); ctx.arc(x, y + 4, 9, 0, U.TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,170,' + (0.75 + 0.25 * glow) + ')';
      ctx.beginPath(); ctx.arc(x, y + 4, 2.6, 0, U.TAU); ctx.fill();
    }
    ctx.restore();
  };

  Art.drawPoster = function (ctx, x, y, w, h, t) {
    ctx.save();
    U.shadow(ctx, 14, 'rgba(0,0,0,.45)', 0, 6);
    U.roundRect(ctx, x, y, w, h, 4);
    ctx.fillStyle = '#e8dcc0'; ctx.fill();
    U.noShadow(ctx);
    ctx.save();
    U.roundRect(ctx, x, y, w, h, 4); ctx.clip();
    /* a little blueprint drawing */
    ctx.strokeStyle = 'rgba(40,60,90,.55)'; ctx.lineWidth = 1;
    for (var i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(x + 6, y + 10 + i * (h - 20) / 8); ctx.lineTo(x + w - 6, y + 10 + i * (h - 20) / 8); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(30,50,80,.75)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.28, 0, U.TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5 - 12, y + h * 0.5); ctx.lineTo(x + w * 0.5 + 12, y + h * 0.5);
    ctx.moveTo(x + w * 0.5, y + h * 0.5 - 12); ctx.lineTo(x + w * 0.5, y + h * 0.5 + 12);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  Art.drawTrophy = function (ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    var shine = 0.6 + 0.4 * Math.sin(t * 2);
    var g = U.lin(ctx, -18, -40, 18, 0, [[0, '#ffe9a8'], [0.5, '#e0b356'], [1, '#a67c2e']]);
    U.shadow(ctx, 18, 'rgba(255,200,90,' + (0.35 * shine) + ')', 0, 0);
    ctx.beginPath();
    ctx.moveTo(-16, -34); ctx.quadraticCurveTo(-14, -4, 0, 2);
    ctx.quadraticCurveTo(14, -4, 16, -34);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    U.noShadow(ctx);
    U.roundRect(ctx, -5, 0, 10, 12, 2); ctx.fillStyle = '#c99a44'; ctx.fill();
    U.roundRect(ctx, -15, 11, 30, 7, 3); ctx.fillStyle = '#b98c3c'; ctx.fill();
    ctx.restore();
  };

  /* =================== CUSTOMER =================== */
  var SKIN = ['#e8b48c', '#d79b70', '#c98a5f', '#a97247', '#8a5a38'];
  var HAIR = ['#2b211c', '#3d2a1d', '#191514', '#5a3a22', '#2f2a2a'];
  var CLOTH = ['#5c7a8c', '#7c6a52', '#6d5b7c', '#4f7361', '#8a5a52'];

  Art.drawCustomer = function (ctx, x, y, s, who, t) {
    who = who || {};
    var skin = SKIN[who.skin % SKIN.length];
    var hair = HAIR[who.hair % HAIR.length];
    var cloth = CLOTH[who.cloth % CLOTH.length];
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    /* body / shoulders */
    ctx.beginPath();
    ctx.moveTo(-46, 60);
    ctx.quadraticCurveTo(-42, 6, -18, -2);
    ctx.lineTo(18, -2);
    ctx.quadraticCurveTo(42, 6, 46, 60);
    ctx.closePath();
    ctx.fillStyle = cloth; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.beginPath();
    ctx.moveTo(-46, 60); ctx.quadraticCurveTo(-42, 6, -18, -2);
    ctx.lineTo(-6, -2); ctx.quadraticCurveTo(-24, 12, -26, 60);
    ctx.closePath(); ctx.fill();
    /* neck */
    ctx.fillStyle = U.shade(skin, -0.08);
    U.roundRect(ctx, -10, -14, 20, 20, 6); ctx.fill();
    /* head */
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, -34, 25, 28, 0, 0, U.TAU);
    ctx.fill();
    /* hair */
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(0, -44, 26, 21, 0, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    if (who.hair % 3 === 1) {
      ctx.beginPath(); ctx.ellipse(-24, -38, 8, 14, 0.2, 0, U.TAU); ctx.fill();
    }
    if (who.hair % 3 === 2) {
      ctx.beginPath(); ctx.ellipse(24, -38, 8, 14, -0.2, 0, U.TAU); ctx.fill();
    }
    /* eyes */
    var blink = (Math.sin(t * 1.3 + (who.skin || 0)) > 0.985) ? 0.15 : 1;
    ctx.fillStyle = '#241a15';
    ctx.beginPath(); ctx.ellipse(-8, -34, 2.6, 3.2 * blink, 0, 0, U.TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -34, 2.6, 3.2 * blink, 0, 0, U.TAU); ctx.fill();
    /* brow + smile */
    ctx.strokeStyle = 'rgba(40,28,20,.6)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, -41); ctx.lineTo(-4, -42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -42); ctx.lineTo(12, -41); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -26, 7, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  };

  Art.speechBubble = function (ctx, x, y, w, text, opt) {
    opt = opt || {};
    var pad = opt.pad || 14;
    var font = (opt.weight || 500) + ' ' + (opt.size || 15) + 'px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    var lines = U.wrap(ctx, text, w - pad * 2, font);
    var lh = (opt.size || 15) * 1.38;
    var h = lines.length * lh + pad * 2;
    ctx.save();
    U.shadow(ctx, 18, 'rgba(0,0,0,.35)', 0, 6);
    U.roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = opt.bg || 'rgba(248,240,226,.96)';
    ctx.fill();
    U.noShadow(ctx);
    /* tail */
    ctx.beginPath();
    ctx.moveTo(x + (opt.tailX === undefined ? 26 : opt.tailX), y + h - 2);
    ctx.lineTo(x + (opt.tailX === undefined ? 12 : opt.tailX - 6), y + h + 16);
    ctx.lineTo(x + (opt.tailX === undefined ? 42 : opt.tailX + 16), y + h - 2);
    ctx.closePath();
    ctx.fillStyle = opt.bg || 'rgba(248,240,226,.96)';
    ctx.fill();
    ctx.fillStyle = opt.color || '#3a2c22';
    ctx.font = font;
    ctx.textBaseline = 'middle';
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x + pad, y + pad + lh * (i + 0.5));
    }
    ctx.restore();
    return h;
  };

  global.Art = Art;
})(window);
