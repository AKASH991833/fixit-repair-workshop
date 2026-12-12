/* FIX IT - small helper library (no dependencies) */
(function (global) {
  'use strict';
  var U = {};
  U.TAU = Math.PI * 2;
  U.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.inv = function (a, b, v) { return b === a ? 0 : (v - a) / (b - a); };
  U.smooth = function (t) { t = U.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  U.easeOut = function (t) { t = U.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  U.easeIn = function (t) { t = U.clamp(t, 0, 1); return t * t * t; };
  U.easeInOut = function (t) { t = U.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  U.easeOutBack = function (t, s) { t = U.clamp(t, 0, 1); s = s === undefined ? 1.70158 : s; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
  U.easeOutElastic = function (t) {
    t = U.clamp(t, 0, 1);
    if (t === 0 || t === 1) return t;
    var c = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c) + 1;
  };
  U.rand = function (a, b) { if (a === undefined) a = 1; if (b === undefined) return Math.random() * a; return a + Math.random() * (b - a); };
  U.randInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  U.rng = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  U.dist = function (x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); };
  U.angDiff = function (a, b) {
    var d = (b - a) % U.TAU;
    if (d > Math.PI) d -= U.TAU;
    if (d < -Math.PI) d += U.TAU;
    return d;
  };
  U.ang = function (x1, y1, x2, y2) { return Math.atan2(y2 - y1, x2 - x1); };
  U.segDist = function (px, py, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    if (l2 === 0) return U.dist(px, py, x1, y1);
    var t = U.clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    return U.dist(px, py, x1 + t * dx, y1 + t * dy);
  };

  /* ---------- colour ---------- */
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  U.hex2rgb = hex2rgb;
  U.rgba = function (hex, a) { var c = hex2rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  U.mix = function (h1, h2, t) {
    var a = hex2rgb(h1), b = hex2rgb(h2);
    return 'rgb(' + Math.round(U.lerp(a[0], b[0], t)) + ',' + Math.round(U.lerp(a[1], b[1], t)) + ',' + Math.round(U.lerp(a[2], b[2], t)) + ')';
  };
  U.shade = function (hex, amt) {
    var c = hex2rgb(hex), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return 'rgb(' + Math.round(U.lerp(c[0], t, p)) + ',' + Math.round(U.lerp(c[1], t, p)) + ',' + Math.round(U.lerp(c[2], t, p)) + ')';
  };

  /* ---------- shapes ---------- */
  U.roundRect = function (ctx, x, y, w, h, r) {
    var rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  };
  U.circle = function (ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, U.TAU); };
  U.ellipse = function (ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, U.TAU); };
  U.poly = function (ctx, pts, close) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); }
    if (close !== false) ctx.closePath();
  };
  U.lin = function (ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  };
  U.rad = function (ctx, x0, y0, r0, x1, y1, r1, stops) {
    var g = ctx.createRadialGradient(x0, y0, Math.max(0, r0), x1, y1, Math.max(0.01, r1));
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  };
  U.fill = function (ctx, style) { ctx.fillStyle = style; ctx.fill(); };
  U.stroke = function (ctx, style, w) { ctx.strokeStyle = style; ctx.lineWidth = w === undefined ? 2 : w; ctx.stroke(); };
  U.shadow = function (ctx, blur, color, dx, dy) {
    ctx.shadowColor = color || 'rgba(0,0,0,.35)';
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = dx || 0;
    ctx.shadowOffsetY = dy || 0;
  };
  U.noShadow = function (ctx) { ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; };

  /* soft elliptical ground shadow */
  U.groundShadow = function (ctx, x, y, rx, ry, a) {
    ctx.save();
    var g = U.rad(ctx, x, y, 0, x, y, rx, [[0, 'rgba(0,0,0,' + (a || 0.45) + ')'], [0.6, 'rgba(0,0,0,' + (a || 0.45) * 0.45 + ')'], [1, 'rgba(0,0,0,0)']]);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, U.TAU); ctx.fill();
    ctx.restore(); ctx.restore();
  };

  /* ---------- grain texture (built once) ---------- */
  var grainCanvas = null;
  U.grain = function () {
    if (grainCanvas) return grainCanvas;
    var s = 220;
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = s; grainCanvas.height = s;
    var g = grainCanvas.getContext('2d');
    var img = g.createImageData(s, s);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = 128 + (Math.random() - 0.5) * 90;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return grainCanvas;
  };
  U.grainPattern = function (ctx) {
    if (!U._gp) U._gp = ctx.createPattern(U.grain(), 'repeat');
    return U._gp;
  };

  /* ---------- particles (screen space) ---------- */
  function Particles() { this.list = []; this.cap = 900; }
  Particles.prototype.spawn = function (o) {
    if (this.list.length > this.cap) this.list.shift();
    this.list.push({
      x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0,
      life: o.life || 0.6, max: o.life || 0.6,
      size: o.size || 3, color: o.color || '#fff',
      grav: o.grav === undefined ? 900 : o.grav,
      drag: o.drag === undefined ? 0.9 : o.drag,
      rot: o.rot || 0, vr: o.vr || 0,
      shape: o.shape || 'dot', glow: o.glow || 0, fade: o.fade === undefined ? 1 : o.fade
    });
  };
  Particles.prototype.update = function (dt) {
    var l = this.list, i, p;
    for (i = l.length - 1; i >= 0; i--) {
      p = l[i];
      p.life -= dt;
      if (p.life <= 0) { l.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
  };
  Particles.prototype.draw = function (ctx) {
    var l = this.list, i, p, a;
    ctx.save();
    for (i = 0; i < l.length; i++) {
      p = l[i];
      a = U.clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = p.fade ? a : 1;
      if (p.glow) { ctx.shadowColor = p.color; ctx.shadowBlur = p.glow; }
      else { ctx.shadowBlur = 0; }
      ctx.fillStyle = p.color;
      if (p.shape === 'dot') {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, U.TAU); ctx.fill();
      } else if (p.shape === 'flake') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.5); ctx.lineTo(p.size, -p.size * 0.3);
        ctx.lineTo(p.size * 0.6, p.size * 0.7); ctx.lineTo(-p.size * 0.8, p.size * 0.4);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (p.shape === 'spark') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.size * 2, -p.size * 0.35, p.size * 4, p.size * 0.7);
        ctx.restore();
      } else if (p.shape === 'ring') {
        ctx.globalAlpha = a * 0.7;
        ctx.strokeStyle = p.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - a), 0, U.TAU); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  };
  Particles.prototype.clear = function () { this.list.length = 0; };
  U.Particles = Particles;

  /* simple text helper */
  U.text = function (ctx, str, x, y, opt) {
    opt = opt || {};
    ctx.save();
    ctx.font = (opt.weight || 600) + ' ' + (opt.size || 16) + 'px ' + (opt.font || 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif');
    ctx.textAlign = opt.align || 'left';
    ctx.textBaseline = opt.baseline || 'alphabetic';
    if (opt.letter) ctx.letterSpacing = opt.letter;
    if (opt.alpha !== undefined) ctx.globalAlpha = opt.alpha;
    if (opt.shadow) { ctx.shadowColor = opt.shadow; ctx.shadowBlur = opt.shadowBlur || 8; }
    ctx.fillStyle = opt.color || '#fff';
    ctx.fillText(str, x, y);
    ctx.restore();
  };
  U.wrap = function (ctx, str, maxW, font) {
    ctx.save(); ctx.font = font;
    var words = str.split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    ctx.restore();
    return lines;
  };

  global.U = U;
})(window);
