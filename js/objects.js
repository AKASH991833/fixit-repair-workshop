/* FIX IT - the fifteen repair jobs */
(function (global) {
  'use strict';
  var Art = global.Art;
  var OBJ = {};

  /* ---------- shared part helpers ---------- */
  function steel(ctx, x0, y0, x1, y1) {
    return U.lin(ctx, x0, y0, x1, y1, [
      [0, '#c6ced4'], [0.28, '#9fa8af'], [0.5, '#dfe6ea'], [0.62, '#8f989f'], [1, '#b6bfc6']
    ]);
  }
  function brass(ctx, x0, y0, x1, y1) {
    return U.lin(ctx, x0, y0, x1, y1, [
      [0, '#8a6a2e'], [0.3, '#d9ab52'], [0.5, '#ffe8a8'], [0.72, '#c9993f'], [1, '#7d5f28']
    ]);
  }
  function wood(ctx, x0, y0, x1, y1) {
    return U.lin(ctx, x0, y0, x1, y1, [
      [0, '#8a5a33'], [0.4, '#a9713f'], [0.7, '#7d4f2c'], [1, '#5e3a20']
    ]);
  }
  function screw(ctx, x, y, r, amt, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    var g = U.rad(ctx, -r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1, [[0, '#e6edf1'], [0.6, '#aab4bb'], [1, '#6f7a82']]);
    U.circle(ctx, 0, 0, r); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(40,50,58,.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.rotate((amt || 0) * Math.PI * 4);
    var slotW = Math.max(1.6, r * 0.18);
    ctx.fillStyle = 'rgba(30,38,44,.85)';
    ctx.fillRect(-r * 0.72, -slotW / 2, r * 1.44, slotW);
    ctx.fillRect(-slotW / 2, -r * 0.72, slotW, r * 1.44);
    ctx.restore();
  }
  function gearShape(ctx, x, y, r, teeth, rot, col) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    var i, a;
    for (i = 0; i < teeth; i++) {
      a = (i / teeth) * U.TAU;
      var a2 = ((i + 0.5) / teeth) * U.TAU;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a2) * r * 0.84, Math.sin(a2) * r * 0.84);
    }
    ctx.closePath();
    ctx.fillStyle = col || '#c9a24a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,14,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
    U.circle(ctx, 0, 0, r * 0.34);
    ctx.fillStyle = 'rgba(60,44,20,.75)'; ctx.fill();
    U.circle(ctx, 0, 0, r * 0.16);
    ctx.fillStyle = 'rgba(20,14,8,.85)'; ctx.fill();
    ctx.restore();
  }
  function glint(ctx, x, y, s, a) {
    ctx.save();
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.translate(x, y);
    var g = U.rad(ctx, 0, 0, 0, 0, 0, s, [[0, 'rgba(255,255,255,.95)'], [0.4, 'rgba(255,240,200,.35)'], [1, 'rgba(255,240,200,0)']]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s, 0, U.TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0);
    ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.8);
    ctx.stroke();
    ctx.restore();
  }
  function partTray(ctx, x, y, w, h) {
    ctx.save();
    U.shadow(ctx, 12, 'rgba(0,0,0,.35)', 0, 6);
    U.roundRect(ctx, x - w / 2, y - h / 2, w, h, 10);
    ctx.fillStyle = U.lin(ctx, 0, y - h / 2, 0, y + h / 2, [[0, '#3d2c20'], [1, '#2a1d14']]);
    ctx.fill();
    U.noShadow(ctx);
    U.roundRect(ctx, x - w / 2, y - h / 2, w, h, 10);
    ctx.strokeStyle = 'rgba(200,160,110,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  /* ============================================================ 1. OPEN-END WRENCH */
  OBJ.wrench = {
    id: 'wrench', name: 'Steel Wrench', base: 66,
    who: { skin: 1, hair: 0, cloth: 0 },
    line: 'Rusted solid. It was my grandfather\u2019s.',
    make: function (rng) {
      return {
        rust: Art.makeRust({ x: -58, y: 0, r: 66, sx: 1.75, sy: 0.17 }, 22, rng, { min: 5, max: 11 }),
        stages: [{ kind: 'scrub', key: 'rust', region: { x: -50, y: 0, rx: 118, ry: 34 }, need: 0.86 }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt || 0;
      ctx.save();
      ctx.rotate(-0.18);
      var pts = [[-142, 12], [-142, -12], [26, -28], [84, -34], [92, -14], [54, -8], [54, 10], [92, 14], [84, 36], [26, 28]];
      ctx.save();
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      U.poly(ctx, pts);
      ctx.fillStyle = steel(ctx, 0, -30, 0, 32);
      ctx.fill();
      U.noShadow(ctx);
      ctx.save();
      U.poly(ctx, pts); ctx.clip();
      var sh = U.lin(ctx, 0, 4, 0, 40, [[0, 'rgba(40,50,58,0)'], [1, 'rgba(40,50,58,.5)']]);
      ctx.fillStyle = sh; ctx.fillRect(-150, 0, 260, 50);
      var hl = U.lin(ctx, 0, -30, 0, -6, [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
      ctx.fillStyle = hl; ctx.fillRect(-150, -34, 260, 30);
      ctx.globalAlpha = 0.16; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      for (var k = 0; k < 5; k++) {
        var yy = -20 + k * 9;
        ctx.beginPath(); ctx.moveTo(-136, yy); ctx.lineTo(20, yy - 14); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(50,60,68,.55)'; ctx.lineWidth = 2;
      for (var j = 0; j < 4; j++) {
        ctx.beginPath(); ctx.moveTo(58 + j * 8, -8); ctx.lineTo(58 + j * 8, -1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(58 + j * 8, 10); ctx.lineTo(58 + j * 8, 3); ctx.stroke();
      }
      U.circle(ctx, -126, 0, 6.5);
      ctx.fillStyle = 'rgba(28,22,18,.9)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#3a444c';
      ctx.font = 'bold 13px system-ui';
      ctx.fillText('12', -96, 5);
      ctx.restore();
      ctx.save();
      U.poly(ctx, pts); ctx.clip();
      Art.drawRust(ctx, d.rust, 1);
      ctx.restore();
      if (p > 0.35) {
        ctx.save();
        ctx.globalAlpha = (p - 0.35) * 0.7;
        var sg = U.lin(ctx, -140, 0, 40, 0, [[0, 'rgba(255,255,255,0)'], [0.45, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]);
        ctx.fillStyle = sg;
        U.poly(ctx, [[-142, 8], [-142, -10], [26, -26], [40, -26], [40, 26], [26, 26]]);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      if (p > 0.92) glint(ctx, 20, -22, 14, 0.45 + 0.45 * Math.sin(t * 3));
      ctx.restore();
    }
  };

  /* ============================================================ 2. CERAMIC MUG */
  OBJ.mug = {
    id: 'mug', name: 'Ceramic Mug', base: 88,
    who: { skin: 0, hair: 1, cloth: 3 },
    line: 'My morning mug. It cracked in the sink.',
    make: function (rng) {
      var pts = Art.makeCrack(-34, -62, -8, 64, 21, 11);
      return {
        crack: pts,
        stages: [{ kind: 'trace', pts: pts, tol: 26, tool: 'glue', hold: 0.7, width: 6, style: 'glue' }]
      };
    },
    draw: function (ctx, d, t) {
      var fill = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, 6, 92, 96, 16, 0.4);
      U.shadow(ctx, 16, 'rgba(0,0,0,.4)', 6, 10);
      ctx.beginPath();
      ctx.moveTo(-62, -60);
      ctx.lineTo(-56, 62);
      ctx.quadraticCurveTo(-54, 82, -32, 84);
      ctx.lineTo(34, 84);
      ctx.quadraticCurveTo(56, 82, 58, 62);
      ctx.lineTo(64, -60);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -62, 0, 64, 0, [[0, '#f6efe2'], [0.35, '#fffdf6'], [0.75, '#efe4d2'], [1, '#d9c9b2']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.save();
      ctx.strokeStyle = '#f2e9d9'; ctx.lineWidth = 17; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(60, -34);
      ctx.bezierCurveTo(104, -28, 104, 34, 60, 40);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(180,160,132,.55)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, -24);
      ctx.bezierCurveTo(94, -18, 94, 26, 64, 32);
      ctx.stroke();
      ctx.restore();
      U.ellipse(ctx, 1, -60, 62, 15);
      ctx.fillStyle = U.lin(ctx, 0, -74, 0, -46, [[0, '#fffdf6'], [1, '#e6d9c4']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190,172,148,.7)'; ctx.lineWidth = 1.6; ctx.stroke();
      U.ellipse(ctx, 1, -60, 50, 10);
      ctx.fillStyle = 'rgba(90,70,52,.30)'; ctx.fill();
      var sh = U.lin(ctx, -62, 0, -10, 0, [[0, 'rgba(120,96,70,.28)'], [1, 'rgba(120,96,70,0)']]);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-62, -60); ctx.lineTo(-56, 62);
      ctx.quadraticCurveTo(-54, 82, -32, 84); ctx.lineTo(-8, 84);
      ctx.lineTo(-14, -60); ctx.closePath();
      ctx.fillStyle = sh; ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(70,110,120,.22)';
      ctx.fillRect(-60, 20, 122, 16);
      Art.drawCrack(ctx, d.crack, fill, { w: 4, glue: 'rgba(252,250,240,.95)' });
      ctx.restore();
      if (fill > 0.99) glint(ctx, 30, -66, 12, 0.45 + 0.35 * Math.sin(t * 2.4));
    }
  };

  /* ============================================================ 3. FLASHLIGHT */
  OBJ.torch = {
    id: 'torch', name: 'Flashlight', base: 70,
    who: { skin: 3, hair: 2, cloth: 1 },
    line: 'Dead. I changed the batteries. Still dead.',
    make: function (rng) {
      return {
        stages: [
          { kind: 'rotate', tool: 'screwdriver', items: [{ x: -118, y: 0, r: 40, turns: 2.4, amt: 0, label: 'cap' }] },
          { kind: 'drag', tool: 'hand', items: [{ x: 96, y: 96, tx: -26, ty: 2, r: 34, amt: 0, kind: 'battery' }] }
        ]
      };
    },
    draw: function (ctx, d, t) {
      var p1 = d.stages[0].amt, p2 = d.stages[1].amt;
      var capOff = U.easeOut(p1) * 34;
      ctx.save();
      U.groundShadow(ctx, 0, 66, 170, 18, 0.42);
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      U.roundRect(ctx, -104, -34, 190, 68, 20);
      ctx.fillStyle = U.lin(ctx, 0, -34, 0, 34, [[0, '#5d6b74'], [0.25, '#39464e'], [0.55, '#2b353c'], [1, '#151c21']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.save();
      U.roundRect(ctx, -104, -34, 190, 68, 20); ctx.clip();
      for (var i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.18)';
        ctx.fillRect(-70 + i * 13, -34, 7, 68);
      }
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      ctx.fillRect(-104, -32, 190, 9);
      ctx.restore();
      ctx.save();
      ctx.translate(92, 0);
      U.roundRect(ctx, -12, -46, 42, 92, 12);
      ctx.fillStyle = U.lin(ctx, -12, -46, 30, 46, [[0, '#8d9aa3'], [0.5, '#5c6971'], [1, '#2f3a41']]);
      ctx.fill();
      U.ellipse(ctx, 28, 0, 8, 38);
      ctx.fillStyle = p2 > 0.98 ? U.rad(ctx, 26, 0, 0, 26, 0, 38, [[0, '#fff8d8'], [0.6, '#ffd98a'], [1, '#e0a44a']]) : U.lin(ctx, 20, -38, 34, 38, [[0, '#3b4a52'], [1, '#1c252a']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(210,220,226,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
      if (p2 > 0.98) {
        var fl = 0.75 + 0.25 * Math.sin(t * 5);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var lg = U.rad(ctx, 30, 0, 0, 30, 0, 240, [[0, 'rgba(255,236,180,' + 0.5 * fl + ')'], [0.4, 'rgba(255,210,130,.14)'], [1, 'rgba(255,200,120,0)']]);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(30, -26); ctx.lineTo(300, -120); ctx.lineTo(300, 120); ctx.lineTo(30, 26);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(-104 - capOff, 0);
      ctx.rotate(-p1 * Math.PI * 4.8);
      U.shadow(ctx, 12, 'rgba(0,0,0,.4)', 4, 6);
      U.roundRect(ctx, -22, -36, 30, 72, 12);
      ctx.fillStyle = U.lin(ctx, -22, 0, 8, 0, [[0, '#3d4a52'], [0.5, '#6d7a83'], [1, '#333f46']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.4;
      for (var k = 0; k < 9; k++) {
        ctx.beginPath(); ctx.moveTo(-20, -32 + k * 8); ctx.lineTo(6, -30 + k * 8); ctx.stroke();
      }
      ctx.restore();
      if (p1 > 0.55) {
        ctx.save();
        ctx.globalAlpha = U.clamp((p1 - 0.55) / 0.45, 0, 1);
        U.roundRect(ctx, -110, -26, 18, 52, 8);
        ctx.fillStyle = 'rgba(10,14,17,.9)'; ctx.fill();
        if (p2 < 0.5) {
          ctx.strokeStyle = '#c9d3da'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (var s = 0; s < 5; s++) {
            ctx.moveTo(-104, -18 + s * 9); ctx.lineTo(-96, -14 + s * 9);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      var it = d.stages[1].items[0];
      if (p1 > 0.9 && p2 < 1) {
        partTray(ctx, 96, 96, 84, 46);
        ctx.save();
        ctx.translate(it.x, it.y);
        U.roundRect(ctx, -30, -13, 60, 26, 6);
        ctx.fillStyle = U.lin(ctx, 0, -13, 0, 13, [[0, '#4c5a63'], [0.35, '#8d99a2'], [1, '#2f3a41']]);
        ctx.fill();
        ctx.fillStyle = '#d8a44a';
        ctx.fillRect(18, -11, 8, 22);
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.fillRect(-26, -9, 44, 4);
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ============================================================ 4. PHONE */
  OBJ.phone = {
    id: 'phone', name: 'Phone Screen', base: 120,
    who: { skin: 2, hair: 3, cloth: 4 },
    line: 'Scratched to bits. Can you polish it out?',
    make: function (rng) {
      return {
        scratches: Art.makeScratches({ x: 0, y: -6, rx: 52, ry: 92, len: 54 }, 14, rng),
        stages: [{ kind: 'polish', key: 'scratches', region: { x: 0, y: -6, rx: 56, ry: 96 }, need: 0.9 }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 112, 90, 14, 0.4);
      ctx.rotate(-0.05);
      U.shadow(ctx, 20, 'rgba(0,0,0,.5)', 6, 12);
      U.roundRect(ctx, -70, -112, 140, 224, 22);
      ctx.fillStyle = U.lin(ctx, -70, -112, 70, 112, [[0, '#3a3f45'], [0.4, '#22262b'], [1, '#12161a']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -62, -104, 124, 208, 16);
      ctx.fillStyle = U.lin(ctx, 0, -104, 0, 104, [[0, '#1d4a55'], [0.45, '#123c4a'], [1, '#0b2430']]);
      ctx.fill();
      ctx.save();
      U.roundRect(ctx, -62, -104, 124, 208, 16); ctx.clip();
      var wg = U.rad(ctx, -20, -60, 0, -10, -40, 150, [[0, 'rgba(90,200,190,.35)'], [1, 'rgba(10,40,60,0)']]);
      ctx.fillStyle = wg; ctx.fillRect(-62, -104, 124, 208);
      ctx.strokeStyle = 'rgba(120,220,210,.25)'; ctx.lineWidth = 1.4;
      for (var i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-40 + i * 34, 70 - i * 46, 26 + i * 8, Math.PI * 0.15, Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.fillRect(-46, -94, 26, 4);
      ctx.fillRect(30, -94, 16, 4);
      ctx.restore();
      Art.drawScratches(ctx, d.scratches, 1);
      ctx.save();
      U.roundRect(ctx, -62, -104, 124, 208, 16); ctx.clip();
      var sweep = ((t * 0.35) % 1.6) - 0.3;
      var gx = U.lerp(-90, 90, sweep);
      var gg = U.lin(ctx, gx - 40, -110, gx + 40, 110, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,' + (0.10 + 0.18 * (p || 0)) + ')'], [1, 'rgba(255,255,255,0)']]);
      ctx.fillStyle = gg; ctx.fillRect(-62, -104, 124, 208);
      ctx.restore();
      U.roundRect(ctx, -16, 92, 32, 5, 3);
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
      ctx.restore();
      if (p > 0.95) glint(ctx, 34, -66, 14, 0.4 + 0.4 * Math.sin(t * 2.6));
    }
  };

  /* ============================================================ 5. BRASS BELL */
  OBJ.bell = {
    id: 'bell', name: 'Brass Bell', base: 88,
    who: { skin: 4, hair: 1, cloth: 2 },
    line: 'Black with tarnish. It used to shine.',
    make: function (rng) {
      return {
        tarnish: Art.makeRust({ x: 0, y: -12, r: 66, sx: 1.2, sy: 0.9 }, 15, rng, { min: 6, max: 13 }),
        stages: [{ kind: 'polish', key: 'tarnish', region: { x: 0, y: -12, rx: 92, ry: 82 }, need: 0.9 }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 92, 92, 15, 0.42);
      ctx.strokeStyle = '#8a6a2e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -86, 16, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
      ctx.save();
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      ctx.beginPath();
      ctx.moveTo(-74, 54);
      ctx.bezierCurveTo(-70, -6, -44, -58, 0, -62);
      ctx.bezierCurveTo(44, -58, 70, -6, 74, 54);
      ctx.closePath();
      var g = brass(ctx, -74, 0, 74, 0);
      ctx.fillStyle = g; ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -80, 50, 160, 16, 7);
      ctx.fillStyle = U.lin(ctx, -80, 0, 80, 0, [[0, '#8a6a2e'], [0.4, '#e6c374'], [1, '#7d5f28']]);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-74, 54); ctx.bezierCurveTo(-70, -6, -44, -58, 0, -62);
      ctx.bezierCurveTo(44, -58, 70, -6, 74, 54); ctx.closePath(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.ellipse(-26, -14, 12, 46, 0.2, 0, U.TAU); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-74, 54);
      ctx.bezierCurveTo(-70, -6, -44, -58, 0, -62);
      ctx.bezierCurveTo(44, -58, 70, -6, 74, 54);
      ctx.closePath();
      ctx.clip();
      Art.drawRust(ctx, d.tarnish, 0.88);
      ctx.restore();
      ctx.restore();
      U.circle(ctx, 0, 74, 9);
      ctx.fillStyle = '#7d5f28'; ctx.fill();
      if (p > 0.9) glint(ctx, -30, -34, 16, 0.35 + 0.45 * Math.sin(t * 2.2));
      ctx.restore();
    }
  };

  /* ============================================================ 6. HEADPHONES */
  OBJ.headphones = {
    id: 'headphones', name: 'Headphones', base: 120,
    who: { skin: 1, hair: 4, cloth: 3 },
    line: 'One side is silent. The wire snapped.',
    make: function (rng) {
      var pts = [];
      var x0 = 30, y0 = 46, x1 = 96, y1 = 104;
      for (var i = 0; i <= 6; i++) {
        var tt = i / 6;
        pts.push([U.lerp(x0, x1, tt) + Math.sin(tt * Math.PI) * 8, U.lerp(y0, y1, tt)]);
      }
      return { stages: [{ kind: 'trace', pts: pts, tol: 22, tool: 'iron', width: 9, style: 'solder' }] };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, -10, 96, 130, 16, 0.4);
      ctx.save();
      ctx.strokeStyle = '#26292e'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-14, 10, 92, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      ctx.strokeStyle = '#3c4249'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(-14, 10, 92, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
      ctx.restore();
      [-1, 1].forEach(function (s) {
        ctx.save();
        ctx.translate(-14 + s * 88, 30);
        U.shadow(ctx, 16, 'rgba(0,0,0,.45)', 4, 8);
        U.roundRect(ctx, -26, -34, 52, 74, 20);
        ctx.fillStyle = U.lin(ctx, -26, 0, 26, 0, [[0, '#3a4047'], [0.45, '#232830'], [1, '#151a1f']]);
        ctx.fill();
        U.noShadow(ctx);
        U.roundRect(ctx, -18, -26, 36, 58, 14);
        ctx.fillStyle = 'rgba(90,100,110,.35)'; ctx.fill();
        ctx.restore();
      });
      ctx.save();
      ctx.strokeStyle = '#1d2126'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(74, 66);
      ctx.quadraticCurveTo(58, 96, 34, 48);
      ctx.stroke();
      ctx.strokeStyle = '#2b3138'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(74, 66);
      ctx.quadraticCurveTo(58, 96, 34, 48);
      ctx.stroke();
      ctx.strokeStyle = '#1d2126'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(94, 104); ctx.lineTo(150, 116); ctx.stroke();
      ctx.restore();
      var pts = d.stages[0].pts;
      if (p > 0) {
        var total = 0, lens = [0];
        for (var i = 1; i < pts.length; i++) { total += U.dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); lens.push(total); }
        var want = total * p, drawn = [pts[0]];
        for (var k = 1; k < pts.length; k++) {
          if (lens[k] <= want) drawn.push(pts[k]);
          else {
            var tt = (want - lens[k - 1]) / (lens[k] - lens[k - 1]);
            drawn.push([U.lerp(pts[k - 1][0], pts[k][0], tt), U.lerp(pts[k - 1][1], pts[k][1], tt)]);
            break;
          }
        }
        if (drawn.length > 1) {
          ctx.save();
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          U.poly(ctx, drawn, false);
          ctx.strokeStyle = '#9aa4ac'; ctx.lineWidth = 8; ctx.stroke();
          U.poly(ctx, drawn, false);
          ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.stroke();
          ctx.restore();
        }
      }
      if (p > 0 && p < 1) {
        var tip = pts[Math.min(pts.length - 1, Math.floor(p * (pts.length - 1)))];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var g = U.rad(ctx, tip[0], tip[1], 0, tip[0], tip[1], 34, [[0, 'rgba(255,210,140,.55)'], [1, 'rgba(255,160,60,0)']]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tip[0], tip[1], 34, 0, U.TAU); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ============================================================ 7. RADIO */
  OBJ.radio = {
    id: 'radio', name: 'Old Radio', base: 92,
    who: { skin: 2, hair: 0, cloth: 0 },
    line: 'No sound since the storm. Something inside blew.',
    make: function (rng) {
      var items = [];
      var pos = [[-96, -58], [96, -58], [-96, 58], [96, 58]];
      for (var i = 0; i < 4; i++) items.push({ x: pos[i][0], y: pos[i][1], r: 12, turns: 1.8, amt: 0 });
      return {
        stages: [
          { kind: 'rotate', tool: 'screwdriver', items: items },
          { kind: 'drag', tool: 'hand', items: [{ x: 108, y: 96, tx: -24, ty: 4, r: 32, amt: 0, kind: 'fuse' }] }
        ]
      };
    },
    draw: function (ctx, d, t) {
      var p1 = d.stages[0].amt, p2 = d.stages[1].amt;
      var open = U.easeOut(p1);
      ctx.save();
      U.groundShadow(ctx, 0, 92, 150, 18, 0.42);
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      U.roundRect(ctx, -126, -84, 252, 168, 14);
      ctx.fillStyle = U.lin(ctx, -126, -84, 126, 84, [[0, '#6d4a2e'], [0.45, '#4e3320'], [1, '#31200f']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -112, -70, 224, 140, 8);
      ctx.fillStyle = U.lin(ctx, 0, -70, 0, 70, [[0, '#150f0b'], [1, '#241811']]);
      ctx.fill();
      ctx.save();
      ctx.translate(-24, 4);
      U.roundRect(ctx, -34, -14, 68, 28, 6);
      ctx.fillStyle = '#1d1410'; ctx.fill();
      ctx.strokeStyle = 'rgba(190,150,100,.4)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (p2 < 0.9) {
        U.roundRect(ctx, -26, -7, 52, 14, 4);
        ctx.fillStyle = 'rgba(120,130,120,.35)'; ctx.fill();
        ctx.strokeStyle = 'rgba(60,60,55,.9)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-4, -3); ctx.moveTo(4, 3); ctx.lineTo(14, 0); ctx.stroke();
      } else {
        U.roundRect(ctx, -26, -7, 52, 14, 4);
        ctx.fillStyle = 'rgba(200,220,225,.55)'; ctx.fill();
        ctx.strokeStyle = '#e6d6a8'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
        ctx.fillStyle = '#d8b25a';
        U.roundRect(ctx, -28, -8, 6, 16, 2); ctx.fill();
        U.roundRect(ctx, 22, -8, 6, 16, 2); ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(0, open * 14);
      ctx.rotate(-open * 0.04);
      U.roundRect(ctx, -120, -78, 240, 156, 10);
      ctx.fillStyle = U.lin(ctx, 0, -78, 0, 78, [[0, '#3f2a19'], [0.5, '#54381f'], [1, '#33210f']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2.4;
      for (var i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.moveTo(-70, -40 + i * 13); ctx.lineTo(30, -40 + i * 13); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(240,225,200,.5)';
      U.roundRect(ctx, 52, -46, 56, 30, 4); ctx.fill();
      ctx.fillStyle = 'rgba(60,44,26,.85)';
      for (var k = 0; k < 3; k++) ctx.fillRect(58, -40 + k * 9, 44, 2.4);
      for (var s = 0; s < 4; s++) {
        var it = d.stages[0].items[s];
        screw(ctx, it.x, it.y, it.r, it.amt);
        if (it.amt >= 1) {
          ctx.save();
          ctx.globalAlpha = 0.6;
          U.circle(ctx, it.x, it.y, it.r * 0.5);
          ctx.fillStyle = '#0d0906'; ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
      var fi = d.stages[1].items[0];
      if (p1 > 0.9 && p2 < 1) {
        partTray(ctx, 108, 96, 76, 44);
        ctx.save();
        ctx.translate(fi.x, fi.y);
        U.roundRect(ctx, -22, -7, 44, 14, 4);
        ctx.fillStyle = 'rgba(205,220,225,.6)'; ctx.fill();
        ctx.strokeStyle = '#e6d6a8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke();
        ctx.fillStyle = '#d8b25a';
        U.roundRect(ctx, -24, -8, 5, 16, 2); ctx.fill();
        U.roundRect(ctx, 19, -8, 5, 16, 2); ctx.fill();
        ctx.restore();
      }
      if (p2 > 0.98) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var g = U.rad(ctx, 84, -62, 0, 84, -62, 22, [[0, 'rgba(120,255,170,.55)'], [1, 'rgba(90,255,150,0)']]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(84, -62, 22, 0, U.TAU); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ============================================================ 8. CLOCK */
  OBJ.clock = {
    id: 'clock', name: 'Wall Clock', base: 96,
    who: { skin: 0, hair: 2, cloth: 1 },
    line: 'Stopped at ten past four. Glass is cracked.',
    make: function (rng) {
      var pts = Art.makeCrack(-26, -78, 6, 6, 44, 8);
      return {
        crack: pts,
        stages: [
          { kind: 'trace', pts: pts, tol: 24, tool: 'glue', hold: 0.6, width: 5, style: 'glue' },
          { kind: 'rotate', tool: 'crank', items: [{ x: 0, y: -112, r: 26, turns: 3, amt: 0 }] }
        ]
      };
    },
    draw: function (ctx, d, t) {
      var p1 = d.stages[0].amt, p2 = d.stages[1].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 100, 110, 16, 0.42);
      ctx.save();
      ctx.translate(0, -112);
      ctx.rotate(d.stages[1].items[0].amt * Math.PI * 6);
      U.roundRect(ctx, -14, -10, 28, 20, 5);
      ctx.fillStyle = U.lin(ctx, -14, 0, 14, 0, [[0, '#c9a24a'], [0.5, '#e8cd8a'], [1, '#9c7a34']]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,44,14,.5)'; ctx.lineWidth = 1;
      for (var i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-13 + i * 5, -9); ctx.lineTo(-13 + i * 5, 9); ctx.stroke(); }
      ctx.restore();
      U.shadow(ctx, 20, 'rgba(0,0,0,.5)', 6, 10);
      U.circle(ctx, 0, -6, 96);
      ctx.fillStyle = U.lin(ctx, -96, -100, 96, 88, [[0, '#8a5a33'], [0.5, '#a9713f'], [1, '#6b4326']]);
      ctx.fill();
      U.noShadow(ctx);
      U.circle(ctx, 0, -6, 84);
      ctx.fillStyle = U.lin(ctx, 0, -90, 0, 78, [[0, '#fbf3e2'], [1, '#e6d7bd']]);
      ctx.fill();
      ctx.save();
      ctx.translate(0, -6);
      for (var k = 0; k < 12; k++) {
        ctx.save(); ctx.rotate((k / 12) * U.TAU);
        ctx.fillStyle = k % 3 === 0 ? 'rgba(40,30,20,.85)' : 'rgba(60,45,30,.5)';
        ctx.fillRect(-1.6, -74, k % 3 === 0 ? 3.6 : 2.2, k % 3 === 0 ? 13 : 8);
        ctx.restore();
      }
      var sweep = p2 >= 1 ? (t * 0.55) : 0;
      var ha = -Math.PI / 2 + 0.42 + sweep * 0.08;
      var ma = -Math.PI / 2 + 0.9 + sweep * 1.0;
      ctx.strokeStyle = '#2a1f16'; ctx.lineCap = 'round';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha) * 40, Math.sin(ha) * 40); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ma) * 62, Math.sin(ma) * 62); ctx.stroke();
      ctx.fillStyle = '#2a1f16';
      U.circle(ctx, 0, 0, 5); ctx.fill();
      ctx.restore();
      ctx.save();
      U.circle(ctx, 0, -6, 84); ctx.clip();
      var gl = U.lin(ctx, -70, -80, 50, 40, [[0, 'rgba(255,255,255,.22)'], [0.5, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,.12)']]);
      ctx.fillStyle = gl; ctx.fillRect(-96, -102, 192, 192);
      ctx.restore();
      Art.drawCrack(ctx, d.crack, p1, { w: 3.4, glue: 'rgba(250,248,238,.95)' });
      ctx.restore();
    }
  };

  /* ============================================================ 9. ANTENNA */
  OBJ.antenna = {
    id: 'antenna', name: 'Radio Antenna', base: 106,
    who: { skin: 3, hair: 1, cloth: 4 },
    line: 'Bent double when the shelf fell on it.',
    make: function (rng) {
      return {
        stages: [{
          kind: 'drag', tool: 'hand', items: [
            { x: 16, y: 40, tx: 0, ty: 40, r: 30, amt: 0 },
            { x: 58, y: -18, tx: 0, ty: -18, r: 30, amt: 0 },
            { x: 26, y: -96, tx: 0, ty: -96, r: 30, amt: 0 }
          ]
        }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      var items = d.stages[0].items;
      ctx.save();
      U.groundShadow(ctx, 0, 96, 70, 12, 0.4);
      U.shadow(ctx, 14, 'rgba(0,0,0,.4)', 0, 6);
      U.ellipse(ctx, 0, 92, 46, 14);
      ctx.fillStyle = U.lin(ctx, -46, 80, 46, 104, [[0, '#4a4f55'], [1, '#23282d']]);
      ctx.fill();
      U.noShadow(ctx);
      U.ellipse(ctx, 0, 88, 40, 10);
      ctx.fillStyle = '#5c646b'; ctx.fill();
      var pts = [[0, 90], [items[0].x, items[0].y], [items[1].x, items[1].y], [items[2].x, items[2].y]];
      ctx.lineCap = 'round';
      for (var i = 1; i < pts.length; i++) {
        var w = 12 - i * 2.6;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
        ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = U.lin(ctx, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], [[0, '#9aa4ac'], [0.5, '#e2e9ee'], [1, '#7d868d']]);
        ctx.lineWidth = w; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
        ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = 'rgba(40,50,58,.35)'; ctx.lineWidth = w * 0.4; ctx.stroke();
      }
      U.circle(ctx, pts[3][0], pts[3][1], 8);
      ctx.fillStyle = U.rad(ctx, pts[3][0] - 2, pts[3][1] - 3, 0, pts[3][0], pts[3][1], 9, [[0, '#f0f4f7'], [1, '#8d969e']]);
      ctx.fill();
      for (var k = 0; k < items.length; k++) {
        var it = items[k];
        if (it.amt >= 1) continue;
        var pulse = 0.6 + 0.4 * Math.sin(t * 3 + k);
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.3 * pulse;
        U.circle(ctx, it.tx, it.ty, 11);
        ctx.strokeStyle = 'rgba(255,225,170,.9)'; ctx.lineWidth = 2; ctx.stroke();
        U.circle(ctx, it.tx, it.ty, 4);
        ctx.fillStyle = 'rgba(255,235,190,.9)'; ctx.fill();
        ctx.restore();
      }
      if (p > 0.99) {
        ctx.save();
        ctx.strokeStyle = 'rgba(140,220,255,.5)'; ctx.lineWidth = 2;
        for (var w2 = 0; w2 < 3; w2++) {
          var rr = 18 + ((t * 40 + w2 * 26) % 90);
          ctx.globalAlpha = U.clamp(1 - rr / 110, 0, 1) * 0.7;
          ctx.beginPath(); ctx.arc(0, -96, rr, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ============================================================ 10. ZIPPER BAG */
  OBJ.bag = {
    id: 'bag', name: 'Canvas Bag', base: 104,
    who: { skin: 1, hair: 3, cloth: 2 },
    line: 'The zip jumped its track. Can you run it back?',
    make: function (rng) {
      var pts = [];
      for (var i = 0; i <= 8; i++) {
        var tt = i / 8;
        pts.push([U.lerp(-96, 96, tt), -52 + Math.sin(tt * Math.PI * 2) * 3]);
      }
      return { stages: [{ kind: 'trace', pts: pts, tol: 30, tool: 'zipper', width: 14, style: 'zip' }] };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 100, 120, 16, 0.42);
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      ctx.beginPath();
      ctx.moveTo(-106, -66);
      ctx.lineTo(106, -66);
      ctx.quadraticCurveTo(112, 90, 60, 96);
      ctx.lineTo(-60, 96);
      ctx.quadraticCurveTo(-112, 90, -106, -66);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -106, -66, 106, 96, [[0, '#7d8a72'], [0.45, '#5f6d57'], [1, '#46523f']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-106, -66); ctx.lineTo(106, -66);
      ctx.quadraticCurveTo(112, 90, 60, 96); ctx.lineTo(-60, 96);
      ctx.quadraticCurveTo(-112, 90, -106, -66); ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
      for (var i = -120; i < 120; i += 7) {
        ctx.beginPath(); ctx.moveTo(i, -70); ctx.lineTo(i + 30, 100); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, -70); ctx.lineTo(i - 30, 100); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.fillRect(-106, 40, 212, 6);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = '#3c4636'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-98, -52); ctx.lineTo(98, -52); ctx.stroke();
      ctx.strokeStyle = 'rgba(210,220,200,.25)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-98, -58); ctx.lineTo(98, -58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-98, -46); ctx.lineTo(98, -46); ctx.stroke();
      ctx.restore();
      var x0 = -96, x1 = 96, closedX = U.lerp(x0, x1, U.clamp(p, 0, 1));
      ctx.save();
      for (var tx = x0; tx < x1; tx += 7) {
        var closed = tx < closedX;
        ctx.fillStyle = closed ? '#cfd6c4' : '#8d967f';
        var yy = -52 + Math.sin(((tx - x0) / (x1 - x0)) * Math.PI * 2) * 3;
        if (closed) {
          ctx.fillRect(tx, yy - 2.6, 4, 2.2);
          ctx.fillRect(tx, yy + 0.6, 4, 2.2);
        } else {
          ctx.fillRect(tx, yy - 5, 4, 2.2);
          ctx.fillRect(tx, yy + 3, 4, 2.2);
        }
      }
      var sy = -52 + Math.sin(((closedX - x0) / (x1 - x0)) * Math.PI * 2) * 3;
      ctx.save();
      ctx.translate(closedX, sy);
      U.shadow(ctx, 8, 'rgba(0,0,0,.5)', 0, 3);
      U.roundRect(ctx, -8, -9, 16, 18, 4);
      ctx.fillStyle = U.lin(ctx, -8, 0, 8, 0, [[0, '#e3cf94'], [0.5, '#b99a56'], [1, '#8d7433']]);
      ctx.fill();
      U.noShadow(ctx);
      U.circle(ctx, 0, 12, 5);
      ctx.strokeStyle = '#b99a56'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = '#3f4a39'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-40, -66); ctx.quadraticCurveTo(-30, -104, 0, -100); ctx.quadraticCurveTo(30, -104, 40, -66); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
  };

  /* ============================================================ 11. KETTLE */
  OBJ.kettle = {
    id: 'kettle', name: 'Steel Kettle', base: 92,
    who: { skin: 4, hair: 0, cloth: 3 },
    line: 'The handle wobbles. Nearly dropped it.',
    make: function (rng) {
      return {
        stages: [{
          kind: 'rotate', tool: 'screwdriver', items: [
            { x: -58, y: -6, r: 15, turns: 2, amt: 0 },
            { x: 58, y: -6, r: 15, turns: 2, amt: 0 }
          ]
        }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      var wob = (1 - p) * Math.sin(t * 7) * 0.05;
      ctx.save();
      U.groundShadow(ctx, 0, 96, 108, 16, 0.42);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-64, 10);
      ctx.quadraticCurveTo(-108, 4, -112, -30);
      ctx.lineTo(-96, -36);
      ctx.quadraticCurveTo(-92, -6, -60, -6);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -112, 0, -60, 0, [[0, '#b9c2c9'], [1, '#7f888f']]);
      ctx.fill();
      ctx.restore();
      U.shadow(ctx, 20, 'rgba(0,0,0,.45)', 6, 10);
      ctx.beginPath();
      ctx.moveTo(-72, -56);
      ctx.quadraticCurveTo(-80, 60, -46, 88);
      ctx.lineTo(46, 88);
      ctx.quadraticCurveTo(80, 60, 72, -56);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, -72, -56, 72, 88, [[0, '#dfe6ea'], [0.3, '#a8b1b8'], [0.55, '#cfd6db'], [0.8, '#8b949b'], [1, '#6f787f']]);
      ctx.fill();
      U.noShadow(ctx);
      U.ellipse(ctx, 0, -56, 72, 18);
      ctx.fillStyle = U.lin(ctx, 0, -74, 0, -38, [[0, '#e6edf1'], [1, '#9fa8af']]);
      ctx.fill();
      U.circle(ctx, 0, -66, 9);
      ctx.fillStyle = '#3c4249'; ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-72, -56); ctx.quadraticCurveTo(-80, 60, -46, 88);
      ctx.lineTo(-10, 88); ctx.quadraticCurveTo(-24, 10, -18, -56); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.rotate(wob);
      ctx.strokeStyle = '#2f363c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-58, -12);
      ctx.quadraticCurveTo(0, -104, 58, -12);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-52, -18);
      ctx.quadraticCurveTo(0, -98, 52, -18);
      ctx.stroke();
      ctx.restore();
      for (var i = 0; i < 2; i++) {
        var it = d.stages[0].items[i];
        screw(ctx, it.x, it.y, it.r, it.amt);
      }
      ctx.restore();
      if (p > 0.99) {
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 2);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        for (var s = 0; s < 3; s++) {
          ctx.beginPath();
          ctx.moveTo(-108, -34 - s * 14);
          ctx.bezierCurveTo(-120, -50 - s * 16, -96, -56 - s * 16, -106, -74 - s * 16);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  /* ============================================================ 12. TOY ROBOT */
  OBJ.robot = {
    id: 'robot', name: 'Tin Robot', base: 112,
    who: { skin: 2, hair: 1, cloth: 0 },
    line: 'His chest gear fell out. He can\u2019t walk.',
    make: function (rng) {
      return {
        stages: [{
          kind: 'drag', tool: 'hand', items: [
            { x: 116, y: 76, tx: -22, ty: 26, r: 34, amt: 0, kind: 'gear' },
            { x: 116, y: 128, tx: 30, ty: 46, r: 30, amt: 0, kind: 'plug' }
          ]
        }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      var on = p > 0.99;
      ctx.save();
      U.groundShadow(ctx, 0, 108, 90, 14, 0.42);
      U.roundRect(ctx, -40, 76, 26, 34, 6);
      ctx.fillStyle = '#8d9aa3'; ctx.fill();
      U.roundRect(ctx, 14, 76, 26, 34, 6);
      ctx.fill();
      U.roundRect(ctx, -86, 6, 20, 56, 8);
      ctx.fillStyle = U.lin(ctx, -86, 0, -66, 0, [[0, '#b9c2c9'], [1, '#8d9aa3']]); ctx.fill();
      U.roundRect(ctx, 66, 6, 20, 56, 8);
      ctx.fill();
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      U.roundRect(ctx, -68, -18, 136, 96, 14);
      ctx.fillStyle = U.lin(ctx, -68, -18, 68, 78, [[0, '#d9c48a'], [0.5, '#bda05f'], [1, '#8a7136']]);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -50, 0, 100, 64, 10);
      ctx.fillStyle = U.lin(ctx, 0, 0, 0, 64, [[0, '#2a2318'], [1, '#171310']]);
      ctx.fill();
      ctx.save();
      ctx.translate(-22, 26);
      U.circle(ctx, 0, 0, 24);
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill();
      ctx.strokeStyle = 'rgba(220,190,120,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
      if (d.stages[0].items[0].amt >= 1) gearShape(ctx, 0, 0, 24, 10, t * 2.4, '#c9a24a');
      ctx.restore();
      ctx.save();
      ctx.translate(30, 46);
      U.roundRect(ctx, -11, -11, 22, 22, 4);
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fill();
      ctx.strokeStyle = 'rgba(220,190,120,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      if (d.stages[0].items[1].amt >= 1) {
        ctx.fillStyle = '#b9544a';
        U.roundRect(ctx, -7, -7, 14, 14, 3); ctx.fill();
        ctx.strokeStyle = '#3a2b20'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(10, -30, 26, -34); ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(0, -60);
      U.shadow(ctx, 14, 'rgba(0,0,0,.4)', 4, 8);
      U.roundRect(ctx, -42, -34, 84, 62, 14);
      ctx.fillStyle = U.lin(ctx, -42, -34, 42, 28, [[0, '#d9c48a'], [0.5, '#bda05f'], [1, '#8a7136']]);
      ctx.fill();
      U.noShadow(ctx);
      ctx.strokeStyle = '#8d9aa3'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -52); ctx.stroke();
      U.circle(ctx, 0, -55, 6);
      ctx.fillStyle = on ? '#ffd36a' : '#6d6250'; ctx.fill();
      var eyeCol = on ? '#8ff2c0' : '#3a3a34';
      U.circle(ctx, -17, -8, 11);
      ctx.fillStyle = eyeCol; ctx.fill();
      U.circle(ctx, 17, -8, 11);
      ctx.fill();
      if (on) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var eg = U.rad(ctx, -17, -8, 0, -17, -8, 26, [[0, 'rgba(140,255,200,.6)'], [1, 'rgba(140,255,200,0)']]);
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(-17, -8, 26, 0, U.TAU); ctx.fill();
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(17, -8, 26, 0, U.TAU); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(40,30,20,.6)';
      U.roundRect(ctx, -16, 8, 32, 6, 3); ctx.fill();
      ctx.restore();
      if (p < 1) {
        partTray(ctx, 116, 102, 84, 96);
        var it0 = d.stages[0].items[0], it1 = d.stages[0].items[1];
        if (it0.amt < 1) {
          ctx.save();
          ctx.translate(it0.x, it0.y);
          gearShape(ctx, 0, 0, 24, 10, 0.3, '#c9a24a');
          ctx.restore();
        }
        if (it1.amt < 1) {
          ctx.save();
          ctx.translate(it1.x, it1.y);
          ctx.fillStyle = '#b9544a';
          U.roundRect(ctx, -10, -10, 20, 20, 4); ctx.fill();
          ctx.strokeStyle = '#3a2b20'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(8, 22, -2, 26); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }
  };

  /* ============================================================ 13. MUSIC BOX */
  OBJ.musicbox = {
    id: 'musicbox', name: 'Music Box', base: 100,
    who: { skin: 0, hair: 4, cloth: 4 },
    line: 'It stopped playing. The gears are out of line.',
    make: function (rng) {
      return {
        stages: [{
          kind: 'rotate', tool: 'hand', items: [
            { x: -50, y: 14, r: 30, amt: 0, snap: 0.6, rot: 1.9 },
            { x: 14, y: 26, r: 24, amt: 0, snap: -0.3, rot: 2.6 },
            { x: 62, y: 8, r: 19, amt: 0, snap: 1.1, rot: 3.4 }
          ]
        }]
      };
    },
    draw: function (ctx, d, t) {
      var p = d.stages[0].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 100, 120, 16, 0.42);
      U.shadow(ctx, 18, 'rgba(0,0,0,.45)', 6, 10);
      U.roundRect(ctx, -116, -30, 232, 128, 10);
      ctx.fillStyle = wood(ctx, -116, -30, 116, 98);
      ctx.fill();
      U.noShadow(ctx);
      ctx.save();
      ctx.translate(0, -30);
      ctx.beginPath();
      ctx.moveTo(-116, 0); ctx.lineTo(116, 0); ctx.lineTo(104, -46); ctx.lineTo(-104, -46);
      ctx.closePath();
      ctx.fillStyle = U.lin(ctx, 0, -46, 0, 0, [[0, '#6b4326'], [1, '#8a5a33']]);
      ctx.fill();
      ctx.restore();
      U.roundRect(ctx, -106, -24, 212, 108, 6);
      ctx.fillStyle = U.lin(ctx, 0, -24, 0, 84, [[0, '#5c2a34'], [1, '#3d1b23']]);
      ctx.fill();
      ctx.save();
      ctx.translate(-4, -14);
      U.roundRect(ctx, -70, -8, 140, 16, 8);
      ctx.fillStyle = '#c9a24a'; ctx.fill();
      ctx.fillStyle = 'rgba(60,44,20,.55)';
      for (var i = 0; i < 22; i++) ctx.fillRect(-66 + i * 6.2, -8, 2, 16);
      ctx.restore();
      for (var k = 0; k < 3; k++) {
        var it = d.stages[0].items[k];
        var col = it.amt >= 1 ? '#e0c06a' : '#9a8a6a';
        gearShape(ctx, it.x, it.y, it.r, 12, it.rot, col);
        if (it.amt < 1) {
          ctx.save();
          ctx.translate(it.x, it.y);
          ctx.rotate(it.snap);
          ctx.fillStyle = 'rgba(255,235,180,.9)';
          U.circle(ctx, 0, -it.r - 5, 4); ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.translate(96, 60);
      ctx.rotate(p >= 1 ? t * 2 : 0);
      U.roundRect(ctx, -4, -6, 8, 34, 4);
      ctx.fillStyle = '#8a6a42'; ctx.fill();
      U.circle(ctx, 0, 0, 10);
      ctx.fillStyle = '#c9a06a'; ctx.fill();
      ctx.restore();
      if (p >= 1) {
        ctx.save();
        for (var n = 0; n < 5; n++) {
          var tt = (t * 0.6 + n * 0.2) % 1;
          var nx = -30 + Math.sin(tt * 6 + n) * 26;
          var ny = -30 - tt * 90;
          ctx.globalAlpha = (1 - tt) * 0.85;
          ctx.fillStyle = '#ffe9b0';
          ctx.font = 'bold 20px system-ui';
          ctx.fillText(n % 2 ? '\u266b' : '\u266a', nx, ny);
        }
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ============================================================ 14. PICTURE FRAME */
  OBJ.frame = {
    id: 'frame', name: 'Picture Frame', base: 100,
    who: { skin: 3, hair: 0, cloth: 2 },
    line: 'Glass is cloudy and the corner is split.',
    make: function (rng) {
      var pts = Art.makeCrack(46, 62, 96, 84, 91, 5);
      return {
        scratches: Art.makeScratches({ x: 0, y: -8, rx: 74, ry: 60, len: 60 }, 16, rng),
        crack: pts,
        stages: [
          { kind: 'polish', key: 'scratches', region: { x: 0, y: -8, rx: 80, ry: 66 }, need: 0.88 },
          { kind: 'trace', pts: pts, tol: 26, tool: 'glue', hold: 0.6, width: 5, style: 'glue' }
        ]
      };
    },
    draw: function (ctx, d, t) {
      var p1 = d.stages[0].amt, p2 = d.stages[1].amt;
      ctx.save();
      U.groundShadow(ctx, 0, 100, 120, 16, 0.42);
      U.shadow(ctx, 20, 'rgba(0,0,0,.45)', 6, 10);
      U.roundRect(ctx, -112, -92, 224, 188, 8);
      ctx.fillStyle = wood(ctx, -112, -92, 112, 96);
      ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -96, -78, 192, 160, 4);
      ctx.fillStyle = U.lin(ctx, -96, -78, 96, 82, [[0, '#6b4326'], [0.5, '#8a5a33'], [1, '#5a381f']]);
      ctx.fill();
      U.roundRect(ctx, -84, -66, 168, 136, 2);
      ctx.fillStyle = '#dfe6ea'; ctx.fill();
      ctx.save();
      U.roundRect(ctx, -84, -66, 168, 136, 2); ctx.clip();
      ctx.fillStyle = U.lin(ctx, 0, -66, 0, 70, [[0, '#8fb8cf'], [0.6, '#c9d9d2'], [1, '#e8dcc0']]);
      ctx.fillRect(-84, -66, 168, 136);
      var sg = U.rad(ctx, 30, -30, 0, 30, -30, 40, [[0, 'rgba(255,240,190,.9)'], [1, 'rgba(255,240,190,0)']]);
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(30, -30, 40, 0, U.TAU); ctx.fill();
      ctx.fillStyle = '#7c9a7a';
      ctx.beginPath(); ctx.moveTo(-84, 40); ctx.quadraticCurveTo(-30, -6, 10, 30); ctx.quadraticCurveTo(50, 60, 84, 30); ctx.lineTo(84, 70); ctx.lineTo(-84, 70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5c7a5c';
      ctx.beginPath(); ctx.moveTo(-84, 58); ctx.quadraticCurveTo(-20, 26, 30, 56); ctx.quadraticCurveTo(60, 74, 84, 56); ctx.lineTo(84, 70); ctx.lineTo(-84, 70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a3a3a';
      ctx.beginPath(); ctx.arc(-16, 28, 7, 0, U.TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(4, 30, 6, 0, U.TAU); ctx.fill();
      ctx.fillRect(-22, 34, 12, 22);
      ctx.fillRect(-1, 35, 10, 20);
      ctx.restore();
      var cloud = 1 - U.clamp(p1, 0, 1);
      if (cloud > 0.01) {
        ctx.save();
        U.roundRect(ctx, -84, -66, 168, 136, 2); ctx.clip();
        ctx.globalAlpha = 0.82 * cloud;
        ctx.fillStyle = 'rgba(226,228,222,.92)';
        ctx.fillRect(-84, -66, 168, 136);
        var rnd = U.rng(5);
        ctx.fillStyle = 'rgba(180,184,178,.5)';
        for (var i = 0; i < 40; i++) {
          ctx.beginPath();
          ctx.arc(-84 + rnd() * 168, -66 + rnd() * 136, 4 + rnd() * 12, 0, U.TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      Art.drawScratches(ctx, d.scratches, 1);
      ctx.save();
      U.roundRect(ctx, -84, -66, 168, 136, 2); ctx.clip();
      var gl = U.lin(ctx, -84, -66, 40, 70, [[0, 'rgba(255,255,255,.22)'], [0.6, 'rgba(255,255,255,.02)'], [1, 'rgba(255,255,255,.10)']]);
      ctx.fillStyle = gl; ctx.fillRect(-84, -66, 168, 136);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(30,18,10,.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(112, 46); ctx.lineTo(74, 96); ctx.stroke();
      ctx.restore();
      Art.drawCrack(ctx, d.crack, p2, { w: 4, glue: 'rgba(250,246,232,.95)' });
      ctx.restore();
    }
  };

  /* ============================================================ 15. CHAIR */
  OBJ.chair = {
    id: 'chair', name: 'Wooden Chair', base: 110,
    who: { skin: 2, hair: 2, cloth: 1 },
    line: 'The legs are loose. It creaks when I sit.',
    make: function (rng) {
      var items = [];
      var pos = [[-64, 12], [64, 12], [-64, 62], [64, 62]];
      for (var i = 0; i < 4; i++) items.push({ x: pos[i][0], y: pos[i][1], r: 11, turns: 1.6, amt: 0 });
      var pts = Art.makeCrack(-88, -34, -52, -6, 33, 5);
      return {
        crack: pts,
        stages: [
          { kind: 'rotate', tool: 'screwdriver', items: items },
          { kind: 'trace', pts: pts, tol: 26, tool: 'glue', hold: 0.6, width: 5, style: 'glue' }
        ]
      };
    },
    draw: function (ctx, d, t) {
      var p1 = d.stages[0].amt, p2 = d.stages[1].amt;
      var wob = (1 - p1) * Math.sin(t * 5) * 0.02;
      ctx.save();
      ctx.rotate(wob);
      U.groundShadow(ctx, 0, 110, 110, 14, 0.42);
      U.shadow(ctx, 16, 'rgba(0,0,0,.4)', 4, 8);
      U.roundRect(ctx, -96, -110, 20, 130, 6);
      ctx.fillStyle = wood(ctx, -96, 0, -76, 0); ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -96, -96, 84, 18, 6);
      ctx.fillStyle = wood(ctx, 0, -96, 0, -78); ctx.fill();
      U.roundRect(ctx, -96, -60, 84, 18, 6);
      ctx.fill();
      U.shadow(ctx, 14, 'rgba(0,0,0,.4)', 4, 8);
      U.roundRect(ctx, -90, -10, 184, 26, 8);
      ctx.fillStyle = wood(ctx, -90, -10, 94, 16); ctx.fill();
      U.noShadow(ctx);
      U.roundRect(ctx, -84, 14, 18, 92, 6);
      ctx.fillStyle = U.lin(ctx, -84, 0, -66, 0, [[0, '#8a5a33'], [1, '#5e3a20']]); ctx.fill();
      U.roundRect(ctx, 66, 14, 18, 92, 6);
      ctx.fillStyle = U.lin(ctx, 66, 0, 84, 0, [[0, '#5e3a20'], [1, '#8a5a33']]); ctx.fill();
      U.roundRect(ctx, -80, 74, 156, 10, 4);
      ctx.fillStyle = '#6b4326'; ctx.fill();
      Art.drawCrack(ctx, d.crack, p2, { w: 4.4, glue: 'rgba(248,242,226,.95)' });
      for (var i = 0; i < 4; i++) {
        var it = d.stages[0].items[i];
        screw(ctx, it.x, it.y, it.r, it.amt);
      }
      ctx.restore();
    }
  };

  global.OBJ = OBJ;
})(window);
