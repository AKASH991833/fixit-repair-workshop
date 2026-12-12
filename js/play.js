/* FIX IT - the repair mechanics (pointer gestures -> progress) */
(function (global) {
  'use strict';
  var Play = { brushR: 26 };

  Play.create = function (def, seed) {
    var d = def.make(U.rng(seed));
    d.def = def;
    d.stage = 0;
    d.stageT = 0;
    d.grab = null;
    d.tracing = false;
    d.holdT = 0;
    d.phase = 'work';
    d.pops = [];
    for (var i = 0; i < d.stages.length; i++) d.stages[i].amt = d.stages[i].amt || 0;
    return d;
  };

  Play.current = function (d) { return d.stages[d.stage]; };

  Play.stageProgress = function (d) {
    var s = d.stages[d.stage];
    if (!s) return 1;
    var i, sum = 0;
    if (s.kind === 'scrub' || s.kind === 'polish') {
      var arr = d[s.key] || [];
      if (!arr.length) return 1;
      for (i = 0; i < arr.length; i++) sum += arr[i].amt;
      return U.clamp(1 - sum / arr.length, 0, 1);
    }
    if (s.kind === 'rotate' || s.kind === 'drag') {
      var it = s.items || [];
      if (!it.length) return 1;
      for (i = 0; i < it.length; i++) sum += it[i].amt;
      return U.clamp(sum / it.length, 0, 1);
    }
    if (s.kind === 'trace') return U.clamp(s.amt || 0, 0, 1);
    return 0;
  };

  Play.stageNeed = function (d) {
    var s = d.stages[d.stage];
    if (!s) return 1;
    return s.need === undefined ? 1 : s.need;
  };

  Play.stageDone = function (d) {
    var s = d.stages[d.stage];
    if (!s) return true;
    if (s.kind === 'trace' && s.hold && d.phase === 'hold' && d.holdT < s.hold) return false;
    return Play.stageProgress(d) >= Play.stageNeed(d);
  };

  function pathLengths(pts) {
    var lens = [0], total = 0;
    for (var i = 1; i < pts.length; i++) {
      total += U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      lens.push(total);
    }
    return { lens: lens, total: total };
  }

  function projectOnPath(pts, x, y) {
    var best = { d: 1e9, len: 0 };
    var acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var x1 = pts[i - 1][0], y1 = pts[i - 1][1], x2 = pts[i][0], y2 = pts[i][1];
      var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
      var t = l2 ? U.clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1) : 0;
      var px = x1 + t * dx, py = y1 + t * dy;
      var dd = U.dist(x, y, px, py);
      var segLen = Math.sqrt(l2);
      if (dd < best.d) best = { d: dd, len: acc + t * segLen };
      acc += segLen;
    }
    return best;
  }

  /* ---------------- pointer down ---------------- */
  Play.onDown = function (d, p, ctxObj) {
    var s = d.stages[d.stage];
    if (!s || Play.stageDone(d)) return false;
    if (s.kind === 'scrub' || s.kind === 'polish') {
      d.tracing = true;
      d.lastP = { x: p.x, y: p.y };
      return true;
    }
    if (s.kind === 'rotate') {
      var best = null, bd = 1e9;
      for (var i = 0; i < s.items.length; i++) {
        var it = s.items[i];
        var dd = U.dist(p.x, p.y, it.x, it.y);
        if (dd < it.r * 2.4 && dd < bd) { bd = dd; best = it; }
      }
      if (!best) return false;
      d.grab = { item: best, ang: U.ang(best.x, best.y, p.x, p.y) };
      return true;
    }
    if (s.kind === 'trace') {
      var start = s.pts[0], end = s.pts[s.pts.length - 1];
      var nearStart = U.dist(p.x, p.y, start[0], start[1]) < s.tol * 2;
      var nearEnd = U.dist(p.x, p.y, end[0], end[1]) < s.tol * 2;
      if (d.phase === 'hold') { d.holdP = { x: p.x, y: p.y }; return true; }
      if (nearStart || (s.amt > 0.02 && U.dist(p.x, p.y, end[0], end[1]) < 1e9)) {
        d.tracing = true;
        if (s.amt === 0) { d.tracing = nearStart; }
        return d.tracing;
      }
      return false;
    }
    if (s.kind === 'drag') {
      var pick = null, pd = 1e9;
      for (var k = 0; k < s.items.length; k++) {
        var dIt = s.items[k];
        if (dIt.amt >= 1) continue;
        var dist = U.dist(p.x, p.y, dIt.x, dIt.y);
        if (dist < dIt.r * 1.3 && dist < pd) { pd = dist; pick = dIt; }
      }
      if (!pick) return false;
      pick.grabbed = true;
      pick.ox = pick.x - p.x;
      pick.oy = pick.y - p.y;
      pick.returning = false;
      d.grab = { item: pick };
      return true;
    }
    return false;
  };

  /* ---------------- pointer move ---------------- */
  Play.onMove = function (d, p, dt, fx) {
    var s = d.stages[d.stage];
    if (!s) return;
    if (s.kind === 'scrub' || s.kind === 'polish') {
      if (!d.tracing || !d.lastP) { d.lastP = { x: p.x, y: p.y }; return; }
      var moved = U.dist(d.lastP.x, d.lastP.y, p.x, p.y);
      d.lastP.x = p.x; d.lastP.y = p.y;
      if (moved < 0.6) return;
      var arr = d[s.key] || [];
      var region = s.region;
      var inside = ((p.x - region.x) / (region.rx * 1.15)) * ((p.x - region.x) / (region.rx * 1.15)) +
        ((p.y - region.y) / (region.ry * 1.15)) * ((p.y - region.y) / (region.ry * 1.15));
      var factor = s.kind === 'polish' ? 0.0028 : 0.0034;
      for (var i = 0; i < arr.length; i++) {
        var pa = arr[i];
        if (pa.amt <= 0) continue;
        var dd = U.dist(p.x, p.y, pa.x, pa.y);
        var reach = (pa.r || 20) + Play.brushR;
        if (dd > reach) continue;
        var bite = moved * factor * (1 - dd / reach) * (1 - dd / reach) * 3.2;
        if (!isFinite(bite)) continue;
        pa.amt = Math.max(0, pa.amt - bite);
        if (fx && pa.amt > 0) fx.bit(pa, p, s.kind);
      }
      if (inside > 1.4 && fx) fx.offTarget();
      if (fx) fx.stroke(moved, s.kind, p);
      return;
    }
    if (s.kind === 'rotate' && d.grab) {
      var it = d.grab.item;
      var a = U.ang(it.x, it.y, p.x, p.y);
      var da = U.angDiff(d.grab.ang, a);
      d.grab.ang = a;
      if (it.snap !== undefined) {
        it.rot += da;
        if (it.amt < 1 && Math.abs(U.angDiff(it.rot, it.snap)) < 0.30) {
          it.rot = it.snap; it.amt = 1;
          if (fx) fx.snap(it);
        }
      } else {
        it.rot = (it.rot || 0) + da;
        var need = (it.turns || 2) * U.TAU;
        it.amt = U.clamp(it.amt + Math.abs(da) / need, 0, 1);
        if (fx) fx.ratchet(Math.abs(da), it);
      }
      return;
    }
    if (s.kind === 'trace') {
      if (d.phase === 'hold') {
        var moved2 = d.holdP ? U.dist(d.holdP.x, d.holdP.y, p.x, p.y) : 99;
        d.holdP = { x: p.x, y: p.y };
        if (moved2 < 2.2) { d.holdT += dt; if (fx) fx.holding(d); }
        else { d.holdT = Math.max(0, d.holdT - dt * 1.5); }
        return;
      }
      if (!d.tracing) return;
      var pr = projectOnPath(s.pts, p.x, p.y);
      var total = pathLengths(s.pts).total;
      var cur = (s.amt || 0) * total;
      if (pr.d < s.tol * 1.7) {
        if (pr.len > cur) {
          s.amt = U.clamp(pr.len / total, 0, 1);
          if (fx) fx.trace(p, s);
        } else if (pr.len < cur - total * 0.02) {
          s.amt = U.clamp(s.amt - 0.0015, 0, 1);
        }
      } else {
        s.amt = U.clamp(s.amt - 0.0025, 0, 1);
      }
      if (s.amt >= 0.999) {
        s.amt = 1;
        if (s.hold) { d.phase = 'hold'; d.holdT = 0; d.holdP = { x: p.x, y: p.y }; if (fx) fx.holdStart(); }
        else if (fx) fx.traceDone();
      }
      return;
    }
    if (s.kind === 'drag' && d.grab) {
      var g = d.grab.item;
      g.x = p.x + g.ox;
      g.y = p.y + g.oy;
      if (fx) fx.drag(g);
      return;
    }
  };

  /* ---------------- pointer up ---------------- */
  Play.onUp = function (d, p, fx) {
    var s = d.stages[d.stage];
    if (!s) return;
    d.tracing = false;
    d.lastP = null;
    if (s.kind === 'rotate' && d.grab) { d.grab = null; return; }
    if (s.kind === 'drag' && d.grab) {
      var g = d.grab.item;
      g.grabbed = false;
      d.grab = null;
      if (U.dist(g.x, g.y, g.tx, g.ty) < g.r) {
        g.x = g.tx; g.y = g.ty; g.amt = 1;
        if (fx) fx.snap(g);
      } else {
        g.returning = true;
        if (fx) fx.dropPart(g);
      }
    }
  };

  /* ---------------- per-frame ---------------- */
  Play.update = function (d, dt, fx) {
    var s = d.stages[d.stage];
    if (!s) return;
    /* spring parts back to the tray */
    if (s.items) {
      for (var i = 0; i < s.items.length; i++) {
        var it = s.items[i];
        if (it.returning && !it.grabbed) {
          var homeX = it.hx === undefined ? it.hx : it.hx;
          if (it.hx === undefined) { it.hx = it.x; it.hy = it.y; }
          it.x = U.lerp(it.x, it.hx, 1 - Math.pow(0.001, dt));
          it.y = U.lerp(it.y, it.hy, 1 - Math.pow(0.001, dt));
          if (U.dist(it.x, it.y, it.hx, it.hy) < 0.6) { it.returning = false; }
        }
      }
    }
    s.amt = Play.stageProgress(d);
    /* gentle decay on scrub/polish is not needed; trace holds its progress */
    if (s.kind === 'trace' && d.phase === 'hold' && d.holdT >= (s.hold || 0) && fx) fx.holdDone();
  };

  Play.resetHold = function (d) { d.holdT = 0; d.phase = 'work'; };

  global.Play = Play;
})(window);
