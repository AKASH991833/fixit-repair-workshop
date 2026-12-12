/* FIX IT - tiny synthesised sound engine (WebAudio, no asset files) */
(function (global) {
  'use strict';
  var A = {
    ctx: null, master: null, noiseBuf: null, muted: false, ready: false,
    sizzleNode: null, lastScrub: 0, lastPolish: 0
  };

  function makeNoise(ctx, seconds) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  A.init = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    var C = global.AudioContext || global.webkitAudioContext;
    if (!C) return;
    try { A.ctx = new C(); } catch (e) { return; }
    A.master = A.ctx.createGain();
    A.master.gain.value = A.muted ? 0 : 0.85;
    A.master.connect(A.ctx.destination);
    A.noiseBuf = makeNoise(A.ctx, 2);
    A.ready = true;
  };

  A.setMuted = function (m) {
    A.muted = !!m;
    if (A.master) A.master.gain.setTargetAtTime(m ? 0 : 0.85, A.ctx.currentTime, 0.02);
  };
  A.toggleMute = function () { A.setMuted(!A.muted); return A.muted; };

  function now() { return A.ctx.currentTime; }

  function noise(dur, opt) {
    if (!A.ready) return;
    opt = opt || {};
    var src = A.ctx.createBufferSource();
    src.buffer = A.noiseBuf;
    src.loop = true;
    var f = A.ctx.createBiquadFilter();
    f.type = opt.type || 'bandpass';
    f.frequency.value = opt.freq || 1800;
    f.Q.value = opt.q === undefined ? 1.1 : opt.q;
    if (opt.sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(60, opt.sweepTo), now() + dur);
    var g = A.ctx.createGain();
    var peak = opt.gain === undefined ? 0.14 : opt.gain;
    var atk = opt.attack === undefined ? 0.006 : opt.attack;
    g.gain.setValueAtTime(0.0001, now());
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now() + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, now() + dur);
    src.connect(f); f.connect(g); g.connect(A.master);
    src.start(now());
    src.stop(now() + dur + 0.05);
  }

  function tone(freq, dur, opt) {
    if (!A.ready) return;
    opt = opt || {};
    var o = A.ctx.createOscillator();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(freq, now());
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), now() + dur);
    var g = A.ctx.createGain();
    var peak = opt.gain === undefined ? 0.12 : opt.gain;
    g.gain.setValueAtTime(0.0001, now());
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now() + (opt.attack || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, now() + dur);
    var out = g;
    if (opt.filter) {
      var f = A.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = opt.filter;
      g.connect(f); out = f;
    }
    o.connect(g); out.connect(A.master);
    o.start(now());
    o.stop(now() + dur + 0.05);
  }

  /* --- one-shots --- */
  A.tick = function (p) {
    p = p || 1;
    noise(0.035, { freq: 2600 * p, q: 2.4, gain: 0.1, attack: 0.002 });
    tone(1500 * p, 0.03, { type: 'square', gain: 0.035, to: 1200 * p });
  };
  A.ratchet = function (i) {
    var p = 0.9 + (i % 6) * 0.05;
    noise(0.05, { freq: 2100 * p, q: 3.2, gain: 0.12, attack: 0.002 });
    tone(900 * p, 0.045, { type: 'triangle', gain: 0.05, to: 640 * p });
  };
  A.scrub = function (speed) {
    var t = A.ctx ? now() : 0;
    if (!A.ready || t - A.lastScrub < 0.055) return;
    A.lastScrub = t;
    var g = U.clamp(0.05 + speed * 0.11, 0.05, 0.19);
    noise(0.07, { freq: 1500 + Math.random() * 900, q: 0.9, gain: g, attack: 0.004, sweepTo: 2400 });
  };
  A.polish = function (speed) {
    var t = A.ctx ? now() : 0;
    if (!A.ready || t - A.lastPolish < 0.07) return;
    A.lastPolish = t;
    noise(0.1, { freq: 900 + Math.random() * 300, q: 0.7, gain: 0.045 + speed * 0.05, attack: 0.02, sweepTo: 1500 });
  };
  A.spark = function () {
    noise(0.09, { type: 'highpass', freq: 3200, q: 0.7, gain: 0.075, attack: 0.002 });
    tone(2600, 0.06, { type: 'square', gain: 0.03, to: 1800 });
  };
  A.sizzleOn = function () {
    if (!A.ready || A.sizzleNode) return;
    var src = A.ctx.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
    var f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2400;
    var g = A.ctx.createGain(); g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.05, now() + 0.06);
    src.connect(f); f.connect(g); g.connect(A.master);
    src.start();
    A.sizzleNode = { src: src, g: g };
  };
  A.sizzleOff = function () {
    if (!A.sizzleNode) return;
    var n = A.sizzleNode; A.sizzleNode = null;
    try {
      n.g.gain.exponentialRampToValueAtTime(0.0001, now() + 0.08);
      n.src.stop(now() + 0.12);
    } catch (e) {}
  };
  A.clack = function () {
    tone(200, 0.1, { type: 'sine', gain: 0.16, to: 95 });
    noise(0.06, { type: 'lowpass', freq: 900, gain: 0.1, attack: 0.002 });
  };
  A.snap = function () {
    tone(620, 0.07, { type: 'triangle', gain: 0.1, to: 420 });
    noise(0.04, { freq: 1800, q: 1.6, gain: 0.08, attack: 0.002 });
  };
  A.squish = function () {
    noise(0.26, { type: 'lowpass', freq: 620, q: 0.8, gain: 0.09, attack: 0.05, sweepTo: 240 });
    tone(180, 0.24, { type: 'sine', gain: 0.05, to: 90 });
  };
  A.drop = function () {
    tone(320, 0.09, { type: 'sine', gain: 0.09, to: 180 });
  };
  A.pop = function () {
    tone(420, 0.09, { type: 'sine', gain: 0.09, to: 780 });
  };
  A.fail = function () {
    tone(150, 0.16, { type: 'sawtooth', gain: 0.05, to: 96, filter: 900 });
  };
  A.chime = function () {
    var notes = [659.25, 830.61, 987.77, 1318.5];
    for (var i = 0; i < notes.length; i++) {
      (function (n, i) {
        setTimeout(function () {
          tone(n, 1.1, { type: 'triangle', gain: 0.075, attack: 0.01, filter: 4200 });
          tone(n * 2, 0.7, { type: 'sine', gain: 0.022, attack: 0.01 });
        }, i * 85);
      })(notes[i], i);
    }
  };
  A.upgrade = function () {
    var notes = [392, 523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      (function (n, i) {
        setTimeout(function () { tone(n, 0.9, { type: 'triangle', gain: 0.07, attack: 0.01, filter: 3600 }); }, i * 110);
      })(notes[i], i);
    }
    noise(0.5, { freq: 3000, q: 0.5, gain: 0.04, attack: 0.15, sweepTo: 600 });
  };
  A.whoosh = function () {
    noise(0.4, { freq: 500, q: 0.6, gain: 0.06, attack: 0.08, sweepTo: 2400 });
  };
  A.tock = function (high) {
    tone(high ? 1400 : 900, 0.05, { type: 'square', gain: 0.03, to: high ? 900 : 620 });
    noise(0.03, { freq: 3200, q: 3, gain: 0.05, attack: 0.001 });
  };
  A.note = function (i) {
    var scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    tone(scale[i % scale.length], 0.6, { type: 'triangle', gain: 0.05, filter: 3000 });
  };

  global.A = A;
})(window);
