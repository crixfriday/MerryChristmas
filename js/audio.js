/* ==========================================
   STH CHRISTMAS SOUND ENGINE
   Original Christmas song + gentle sound effects.
   ========================================== */
window.STH = window.STH || {};

window.STH.audio = (function () {
  let ctx = null;
  let bus = null;
  let enabled = false;
  let userMuted = false;
  let songRunning = false;
  let songTimer = null;
  let songStep = 0;

  const CHRISTMAS_SONG = [
    [523.25, 1.5, [174.61, 220.0, 261.63]], [587.33, 0.5, null], [523.25, 1.0, null],
    [440.00, 3.0, [174.61, 261.63, 349.23]],
    [523.25, 1.5, [174.61, 220.0, 261.63]], [587.33, 0.5, null], [523.25, 1.0, null],
    [440.00, 3.0, [174.61, 261.63, 349.23]],
    [783.99, 2.0, [130.81, 196.0, 233.08]], [783.99, 1.0, null],
    [659.25, 3.0, [130.81, 196.0, 261.63]],
    [698.46, 2.0, [174.61, 220.0, 261.63]], [698.46, 1.0, null],
    [523.25, 3.0, [174.61, 220.0, 349.23]],
    [587.33, 2.0, [116.54, 174.61, 233.08]], [587.33, 1.0, null],
    [698.46, 1.5, [116.54, 174.61, 293.66]], [659.25, 0.5, null], [587.33, 1.0, null],
    [523.25, 1.5, [174.61, 220.0, 261.63]], [587.33, 0.5, null], [523.25, 1.0, null],
    [440.00, 3.0, [174.61, 261.63, 349.23]],
    [587.33, 2.0, [116.54, 174.61, 233.08]], [587.33, 1.0, null],
    [698.46, 1.5, [116.54, 174.61, 293.66]], [659.25, 0.5, null], [587.33, 1.0, null],
    [523.25, 1.5, [174.61, 220.0, 261.63]], [587.33, 0.5, null], [523.25, 1.0, null],
    [440.00, 3.0, [174.61, 261.63, 349.23]],
    [783.99, 2.0, [130.81, 196.0, 233.08]], [783.99, 1.0, null],
    [932.33, 1.5, [130.81, 196.0, 233.08]], [783.99, 0.5, null], [659.25, 1.0, null],
    [698.46, 3.0, [174.61, 220.0, 261.63]], [880.00, 3.0, [174.61, 261.63, 349.23]],
    [698.46, 1.5, [174.61, 220.0, 261.63]], [523.25, 0.5, null], [440.00, 1.0, null],
    [523.25, 1.5, [130.81, 196.0, 233.08]], [466.16, 0.5, null], [392.00, 1.0, null],
    [349.23, 5.5, [174.61, 220.0, 261.63, 349.23]]
  ];

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- Mixer ----------
  function build(context) {
    ctx = context;
    const master = ctx.createDynamicsCompressor();
    master.threshold.value = -14;
    master.ratio.value = 4;
    master.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.8);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    reverb.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    reverb.connect(wet);
    wet.connect(master);

    const sfx = ctx.createGain();
    sfx.gain.value = 1.3;
    sfx.connect(master);
    sfx.connect(reverb);

    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    bus = { master, reverb, sfx, noise };
  }

  // ---------- Instruments ----------
  function note(f, t, dur, vol, type = 'sine', out = bus.sfx, attack = 0.012, glide = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, glide), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function hiss(t, dur, vol, freq, type = 'bandpass', q = 0.8, out = bus.sfx, attack = 0.01, sweep = 0) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = bus.noise;
    src.loop = true;
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    filter.Q.value = q;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  // Glassy music-box / celesta bell
  function bell(m, t, vol, dur = 1.2, out = bus.sfx) {
    note(hz(m), t, dur, vol, 'sine', out, 0.006);
    note(hz(m) * 2, t, dur * 0.5, vol * 0.22, 'sine', out, 0.004);
    note(hz(m) * 3.01, t, dur * 0.25, vol * 0.1, 'sine', out, 0.004);
  }

  // Soft electric piano
  function keys(m, t, vol, dur, out) {
    note(hz(m), t, dur, vol, 'triangle', out, 0.02);
    note(hz(m) * 1.003, t, dur * 0.9, vol * 0.6, 'sine', out, 0.02);
    note(hz(m) * 2, t, dur * 0.35, vol * 0.12, 'sine', out, 0.01);
  }

  function pad(m, t, dur, vol, out) {
    note(hz(m) * 0.997, t, dur, vol, 'triangle', out, dur * 0.35);
    note(hz(m) * 1.004, t, dur, vol, 'sine', out, dur * 0.35);
  }

  function sleigh(t, vol, out) {
    [0, 0.035, 0.07].forEach((d, i) => hiss(t + d, 0.09, vol * (1 - i * 0.25), 6800, 'bandpass', 5, out, 0.003));
  }

  // ---------- On / off ----------
  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) build(new AudioCtx());
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  // ---------- Christmas song (original) ----------
  function playSoftBell(freq, duration) {
    if (!enabled) return;
    initCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.072, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(1.2, duration * 1.45));

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(0.016, now + 0.02);
    overGain.gain.exponentialRampToValueAtTime(0.0005, now + Math.max(0.55, duration * 0.65));

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(1.3, duration * 1.55));
    overtone.stop(now + Math.max(0.7, duration * 0.75));
  }

  function playWarmPad(freqs, duration) {
    if (!enabled || !freqs) return;
    initCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const delay = idx * 0.045;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + delay);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(0.028, now + delay + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + delay + Math.max(2.1, duration * 1.35));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + Math.max(2.2, duration * 1.45));
    });
  }

  function stepChristmasSong() {
    if (!songRunning || !enabled) return;
    const [freq, beats, chord] = CHRISTMAS_SONG[songStep % CHRISTMAS_SONG.length];
    const beatMs = 460;
    const durSec = (beats * beatMs) / 1000;

    if (chord) playWarmPad(chord, durSec);
    playSoftBell(freq, durSec);

    songStep = (songStep + 1) % CHRISTMAS_SONG.length;
    songTimer = setTimeout(stepChristmasSong, beats * beatMs);
  }

  function startChristmasSong() {
    if (songRunning) return;
    unlock();
    songRunning = true;
    songStep = 0;
    stepChristmasSong();
  }

  function stopChristmasSong() {
    songRunning = false;
    if (songTimer) {
      clearTimeout(songTimer);
      songTimer = null;
    }
  }

  function toggle() {
    enabled = !enabled;
    userMuted = !enabled;
    if (enabled) {
      initCtx();
      play('chime');
    } else {
      stopChristmasSong();
    }
    return enabled;
  }

  // Turns sound on, unless the visitor has muted it
  function unlock() {
    if (userMuted) return false;
    enabled = true;
    initCtx();
    return enabled;
  }

  // iPhones can pause audio after a call or app switch
  document.addEventListener('pointerdown', () => { if (enabled) initCtx(); });

  // ---------- Sound effects ----------
  // Little run of bells: notes, gap between them, volume
  const run = (t, notes, gap, vol, dur = 0.7) => notes.forEach((m, i) => bell(m, t + i * gap, vol, dur));
  // Sliding tone
  const slide = (t, from, to, dur, vol, type = 'sine') => note(from, t, dur, vol, type, bus.sfx, 0.012, to);
  const thud = (t, vol = 0.16) => note(150, t, 0.18, vol, 'sine', bus.sfx, 0.004, 55);
  const blip = (t, m, dur = 0.09, vol = 0.05) => {
    note(hz(m), t, dur, vol, 'square', bus.sfx, 0.004);
    note(hz(m), t, dur * 1.4, vol, 'triangle', bus.sfx, 0.004);
  };

  const SFX = {
    chime: (t) => run(t, [81, 88], 0.07, 0.06),
    peek: (t) => slide(t, 420, 640, 0.13, 0.08),
    snatch: (t) => { slide(t, 500, 240, 0.14, 0.09, 'triangle'); slide(t + 0.1, 420, 860, 0.16, 0.08); },
    steps: (t) => { for (let i = 0; i < 6; i++) hiss(t + i * 0.11, 0.07, 0.12, i % 2 ? 900 : 650, 'lowpass'); },
    banana: (t) => run(t, [74, 79, 86], 0.08, 0.09),
    bonk: (t) => { thud(t, 0.22); slide(t, 420, 180, 0.18, 0.08, 'triangle'); },
    fall: (t) => slide(t + 0.08, 700, 180, 0.4, 0.09),
    look: (t) => { slide(t, 380, 480, 0.11, 0.07); slide(t + 0.18, 480, 370, 0.12, 0.07); },
    fail: (t) => run(t, [67, 63, 60], 0.17, 0.08, 0.6),
    light: (t) => bell(88 + Math.floor(Math.random() * 6), t, 0.05, 0.5),
    pxJump: (t) => slide(t, 300, 620, 0.1, 0.07, 'triangle'),
    pxDoubleJump: (t) => { slide(t, 440, 880, 0.09, 0.07, 'triangle'); blip(t + 0.06, 86, 0.06, 0.025); },
    pxBanana: (t) => { blip(t, 83, 0.07, 0.035); blip(t + 0.06, 88, 0.18, 0.035); },
    pxBonk: (t) => { thud(t, 0.2); hiss(t, 0.12, 0.1, 500, 'lowpass'); },
    pxSpeedUp: (t) => [72, 76, 79, 84].forEach((m, i) => blip(t + i * 0.065, m, 0.1, 0.032)),
    dryer: (t) => { hiss(t, 1.1, 0.13, 900, 'lowpass', 0.6, bus.sfx, 0.2); note(180, t, 1.1, 0.025, 'triangle', bus.sfx, 0.2, 215); },
    snip: (t) => [0, 0.13].forEach((d) => { hiss(t + d, 0.045, 0.16, 5200, 'bandpass', 3); note(2400, t + d, 0.03, 0.025); }),
    dye: (t) => run(t, [76, 79, 83, 88], 0.07, 0.05),
    camera: (t) => { hiss(t, 0.04, 0.2, 3000); hiss(t + 0.08, 0.05, 0.14, 1800); bell(93, t + 0.12, 0.035, 0.5); },
    brush: (t) => { hiss(t, 0.3, 0.07, 1500, 'bandpass', 0.8, bus.sfx, 0.08, 3200); run(t + 0.08, [84, 91], 0.09, 0.035); },
    shower: (t) => hiss(t, 1.3, 0.09, 2600, 'bandpass', 0.5, bus.sfx, 0.25),
    bubble: (t) => { const f = 420 + Math.random() * 240; slide(t, f, f * 2.2, 0.09, 0.09); },
    duck: (t) => { slide(t, 720, 1150, 0.09, 0.09, 'triangle'); slide(t + 0.09, 1100, 640, 0.12, 0.08, 'triangle'); },
    knock: (t) => [0, 0.16, 0.32].forEach((d) => { note(210, t + d, 0.09, 0.18, 'sine', bus.sfx, 0.003, 110); hiss(t + d, 0.03, 0.07, 1100); }),
    towel: (t) => { hiss(t, 0.35, 0.09, 900, 'lowpass', 0.7, bus.sfx, 0.1); bell(86, t + 0.1, 0.04); },
    slip: (t) => {
      slide(t, 340, 1350, 0.28, 0.1); slide(t + 0.28, 1150, 280, 0.22, 0.09);
      hiss(t + 0.44, 0.5, 0.14, 1200, 'lowpass'); thud(t + 0.46, 0.2);
    },
    alarmRing: (t) => { for (let i = 0; i < 8; i++) bell(i % 2 ? 90 : 86, t + i * 0.075, 0.055, 0.18); },
    yeet: (t) => { slide(t, 260, 920, 0.24, 0.09, 'triangle'); hiss(t, 0.3, 0.07, 700, 'bandpass', 1, bus.sfx, 0.08, 2800); },
    crash: (t) => { thud(t, 0.22); hiss(t, 0.35, 0.16, 1400, 'lowpass'); run(t + 0.04, [79, 74, 70], 0.04, 0.035, 0.3); },
    snore: (t) => { note(105, t, 0.5, 0.07, 'triangle', bus.sfx, 0.2, 135); note(135, t + 0.55, 0.55, 0.045, 'sine', bus.sfx, 0.15, 90); },
    lightSwitch: (t) => { hiss(t, 0.02, 0.18, 2500); note(900, t + 0.03, 0.05, 0.05); },
    pillowPoof: (t) => { hiss(t, 0.3, 0.16, 600, 'lowpass', 0.6, bus.sfx, 0.02); thud(t, 0.09); },
    burrito: (t) => { hiss(t, 0.36, 0.09, 800, 'lowpass', 0.6, bus.sfx, 0.1); slide(t + 0.06, 320, 500, 0.18, 0.07); slide(t + 0.24, 500, 400, 0.2, 0.06); },
    windChime: (t) => run(t, [76, 79, 83, 88], 0.11, 0.055, 1.4),
    trainWhistle: (t) => [0, 0.5].forEach((d) => {
      note(392, t + d, 0.45, 0.06, 'triangle', bus.sfx, 0.08);
      note(494, t + d, 0.45, 0.045, 'triangle', bus.sfx, 0.08);
      hiss(t + d, 0.4, 0.025, 1600, 'bandpass', 1, bus.sfx, 0.08);
    }),
    snowToss: (t) => { hiss(t, 0.4, 0.09, 3200, 'bandpass', 0.6, bus.sfx, 0.04, 900); run(t + 0.05, [84, 91], 0.09, 0.035); },
    cocoaSip: (t) => { hiss(t, 0.18, 0.05, 1200, 'bandpass', 2, bus.sfx, 0.06, 2000); slide(t + 0.18, 420, 640, 0.2, 0.06); },
    yawn: (t) => { note(420, t, 0.55, 0.06, 'sine', bus.sfx, 0.15, 290); note(290, t + 0.5, 0.45, 0.045, 'sine', bus.sfx, 0.1, 190); },
    cardTap: (t) => run(t, [86, 93], 0.07, 0.06, 0.4),
    chaChing: (t) => { hiss(t, 0.06, 0.09, 3500); run(t + 0.06, [88, 95, 100], 0.055, 0.055); },
    cardDeclined: (t) => [0, 0.2].forEach((d, i) => note(i ? 175 : 220, t + d, 0.22, 0.13, 'triangle')),
    bagRustle: (t) => [0, 0.07, 0.15].forEach((d) => hiss(t + d, 0.07, 0.07, 2600 + Math.random() * 900)),
    confettiPop: (t) => { hiss(t, 0.1, 0.18, 1400); run(t + 0.05, [72, 76, 79, 84], 0.07, 0.07); },
    wishChime: (t) => run(t, [79, 83, 86, 91], 0.09, 0.05, 1.3),
    pageFlip: (t) => hiss(t, 0.2, 0.1, 1800, 'bandpass', 0.7, bus.sfx, 0.05, 4200),
    waxSeal: (t) => { thud(t, 0.12); run(t + 0.08, [76, 83], 0.12, 0.06, 1); },
    snowGlobe: (t) => { hiss(t, 0.4, 0.035, 5000, 'highpass', 0.5, bus.sfx, 0.1); run(t + 0.03, [86, 91, 95], 0.1, 0.04, 1.2); },
    countTick: (t) => { bell(72, t, 0.12, 0.35); thud(t, 0.08); },
    fwLaunch: (t) => { slide(t, 320, 1150, 0.34, 0.04); hiss(t, 0.34, 0.04, 1500, 'bandpass', 2, bus.sfx, 0.1, 4500); },
    fwBoom: (t) => {
      note(110, t, 0.45, 0.2, 'sine', bus.sfx, 0.005, 40); hiss(t, 0.55, 0.14, 700, 'lowpass');
      for (let i = 0; i < 14; i++) hiss(t + 0.12 + Math.random() * 0.6, 0.02, 0.06, 4000, 'highpass', 0.5, bus.sfx, 0.002);
    },
    finaleFanfare: (t) => {
      SFX.fwBoom(t);
      run(t + 0.06, [72, 76, 79], 0.13, 0.09, 0.6);
      [84, 88, 91].forEach((m) => bell(m, t + 0.46, 0.07, 1.8));
      for (let i = 0; i < 6; i++) sleigh(t + 0.46 + i * 0.12, 0.04, bus.sfx);
    }
  };

  function play(name) {
    if (!enabled || !SFX[name]) return;
    initCtx();
    if (ctx) SFX[name](ctx.currentTime + 0.005);
  }

  return {
    toggle,
    unlock,
    play,
    startChristmasSong,
    stopChristmasSong,
    isEnabled: () => enabled
  };
})();
