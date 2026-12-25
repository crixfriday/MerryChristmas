/* ==========================================
   STH CHRISTMAS SOUND ENGINE — SOFT EDITION
   One gentle music-box voice, notes from the song's own key,
   and every effect volume-matched so nothing jumps out.
   ========================================== */
window.STH = window.STH || {};

window.STH.audio = (function () {
  let ctx = null;
  let bus = null;
  let dest = null; // where the current sound is sent
  let enabled = false;
  let userMuted = false;
  let songBus = null;
  let songTimer = null;
  let songStep = 0;
  let songTime = 0;
  const lastPlayed = {};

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

  // Volume of each effect, measured so they sit evenly together
  const LEVEL = {chime: 1.32, peek: 1.96, look: 1.32, cardTap: 0.96, lightSwitch: 2.15, steps: 3.66, banana: 0.88, dye: 0.8, windChime: 0.75, wishChime: 0.77, snowGlobe: 0.79, chaChing: 0.91, confettiPop: 1.2, waxSeal: 0.91, light: 1.1, countTick: 1.11, snatch: 1.72, bonk: 1.57, fall: 1.25, fail: 1.19, slip: 1.98, yeet: 2.26, crash: 1.7, duck: 2.59, knock: 1.56, alarmRing: 1.92, cardDeclined: 1.62, dryer: 1.26, shower: 1.25, brush: 2.01, towel: 2.07, snip: 2.9, camera: 4.84, pageFlip: 3.49, bagRustle: 3.93, pillowPoof: 3.57, burrito: 1.7, bubble: 2.1, snore: 1.4, yawn: 0.84, cocoaSip: 1.29, snowToss: 1.03, trainWhistle: 1.39, pxJump: 3.02, pxDoubleJump: 2.84, pxBanana: 2.3, pxBonk: 1.93, pxSpeedUp: 1.92, fwLaunch: 3.42, fwBoom: 2.49, finaleFanfare: 0.75};

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function build(context) {
    ctx = context;
    const master = ctx.createDynamicsCompressor();
    master.threshold.value = -16;
    master.ratio.value = 3;
    master.connect(ctx.destination);

    // small warm room
    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.4);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last += ((Math.random() * 2 - 1) - last) * 0.35;
        d[i] = last * Math.pow(1 - i / len, 3);
      }
    }
    reverb.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = 0.2;
    reverb.connect(wet);
    wet.connect(master);

    // everything passes a soft filter so nothing sounds sharp
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 4200;
    soft.Q.value = 0.5;
    soft.connect(master);
    soft.connect(reverb);

    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    bus = { soft, noise };
    dest = soft;
  }

  // ---------- Instruments ----------
  function note(f, t, dur, vol, type = 'sine', attack = 0.012, glide = 0) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.03));
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + Math.max(dur, attack + 0.03) + 0.05);
  }

  // Soft filtered air: brushes, wind, rustles
  function air(t, dur, vol, freq, attack = 0.02, sweep = 0) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = bus.noise;
    src.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(freq, t);
    if (sweep) filter.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  // Music-box / marimba voice
  function bell(m, t, vol = 0.1, dur = 0.6) {
    note(hz(m), t, dur, vol, 'sine', 0.008);
    note(hz(m) * 2, t, dur * 0.4, vol * 0.12, 'sine', 0.008);
  }
  const run = (t, notes, gap, dur = 0.6) => notes.forEach((m, i) => bell(m, t + i * gap, 0.1, dur));
  const slide = (t, from, to, dur, vol = 0.1) => note(hz(from), t, dur, vol, 'sine', 0.02, hz(to));
  const thud = (t, vol = 0.16) => note(190, t, 0.16, vol, 'sine', 0.008, 90);
  const hop = (t, from, to, dur = 0.11) => note(hz(from), t, dur, 0.1, 'triangle', 0.012, hz(to));

  // ---------- Sound effects (F major pentatonic: F G A C D) ----------
  const SFX = {
    // taps
    chime: (t) => bell(81, t, 0.1, 0.35),
    peek: (t) => slide(t, 69, 72, 0.14),
    look: (t) => { slide(t, 67, 69, 0.12); slide(t + 0.16, 69, 65, 0.14); },
    cardTap: (t) => run(t, [81, 84], 0.08, 0.3),
    lightSwitch: (t) => { thud(t, 0.08); bell(77, t + 0.02, 0.06, 0.18); },
    steps: (t) => { for (let i = 0; i < 5; i++) air(t + i * 0.12, 0.08, 0.2, i % 2 ? 620 : 480, 0.012); },
    // little rewards
    banana: (t) => run(t, [72, 77, 81], 0.08),
    dye: (t) => run(t, [72, 74, 77, 81], 0.07),
    windChime: (t) => run(t, [77, 81, 84, 86], 0.12, 1.1),
    wishChime: (t) => run(t, [77, 79, 81, 84], 0.11, 1),
    snowGlobe: (t) => run(t, [81, 86, 84], 0.13, 1),
    chaChing: (t) => run(t, [81, 86], 0.09, 0.7),
    confettiPop: (t) => { air(t, 0.14, 0.14, 1300, 0.01); run(t + 0.05, [72, 77, 81, 84], 0.08); },
    waxSeal: (t) => { thud(t, 0.1); run(t + 0.1, [72, 77], 0.12, 0.8); },
    light: (t) => bell([77, 79, 81, 84][Math.floor(Math.random() * 4)], t, 0.1, 0.5),
    countTick: (t) => bell(72, t, 0.14, 0.3),
    // cartoon moments, kept round and gentle
    snatch: (t) => { slide(t, 72, 65, 0.14); slide(t + 0.12, 69, 77, 0.16); },
    bonk: (t) => { thud(t, 0.2); slide(t + 0.02, 69, 62, 0.18); },
    fall: (t) => slide(t + 0.08, 77, 60, 0.4),
    fail: (t) => run(t, [72, 69, 65], 0.18, 0.5),
    slip: (t) => { slide(t, 65, 84, 0.28); slide(t + 0.28, 81, 62, 0.24); air(t + 0.46, 0.4, 0.14, 800); thud(t + 0.48, 0.18); },
    yeet: (t) => { slide(t, 60, 79, 0.24); air(t, 0.3, 0.07, 700, 0.08, 1800); },
    crash: (t) => { thud(t, 0.2); air(t, 0.3, 0.14, 800, 0.01); run(t + 0.05, [74, 69, 65], 0.06, 0.25); },
    duck: (t) => { hop(t, 74, 81, 0.09); hop(t + 0.1, 79, 72, 0.12); },
    knock: (t) => [0, 0.17, 0.34].forEach((d) => thud(t + d, 0.18)),
    alarmRing: (t) => { for (let i = 0; i < 6; i++) bell(i % 2 ? 84 : 81, t + i * 0.1, 0.09, 0.16); },
    cardDeclined: (t) => run(t, [65, 62], 0.18, 0.3),
    // everyday noises
    dryer: (t) => air(t, 1.1, 0.12, 700, 0.3),
    shower: (t) => air(t, 1.2, 0.08, 1800, 0.35),
    brush: (t) => { air(t, 0.32, 0.12, 1200, 0.12, 2200); bell(81, t + 0.12, 0.05, 0.4); },
    towel: (t) => { air(t, 0.36, 0.14, 750, 0.14); bell(77, t + 0.14, 0.05, 0.4); },
    snip: (t) => [0, 0.14].forEach((d) => { air(t + d, 0.06, 0.2, 2800, 0.006); bell(84, t + d, 0.04, 0.08); }),
    camera: (t) => { air(t, 0.05, 0.22, 2200, 0.006); air(t + 0.09, 0.06, 0.16, 1500, 0.006); },
    pageFlip: (t) => air(t, 0.22, 0.14, 1200, 0.06, 2600),
    bagRustle: (t) => [0, 0.08, 0.16].forEach((d) => air(t + d, 0.09, 0.11, 1900, 0.02)),
    pillowPoof: (t) => { air(t, 0.3, 0.18, 500, 0.03); thud(t, 0.08); },
    burrito: (t) => { air(t, 0.36, 0.1, 650, 0.12); slide(t + 0.08, 65, 72, 0.2); },
    bubble: (t) => { const m = 65 + Math.floor(Math.random() * 6); slide(t, m, m + 12, 0.1); },
    snore: (t) => { note(110, t, 0.55, 0.09, 'triangle', 0.22, 135); note(135, t + 0.62, 0.55, 0.06, 'sine', 0.18, 95); },
    yawn: (t) => { slide(t, 69, 62, 0.55, 0.08); slide(t + 0.5, 62, 55, 0.45, 0.06); },
    cocoaSip: (t) => { air(t, 0.2, 0.06, 1100, 0.08, 1700); run(t + 0.2, [69, 74], 0.14, 0.4); },
    snowToss: (t) => { air(t, 0.4, 0.11, 2000, 0.06, 800); run(t + 0.08, [81, 86], 0.1, 0.5); },
    trainWhistle: (t) => [0, 0.5].forEach((d) => { note(hz(65), t + d, 0.45, 0.07, 'triangle', 0.1); note(hz(69), t + d, 0.45, 0.05, 'sine', 0.1); }),
    // mini game: soft 8-bit
    pxJump: (t) => hop(t, 65, 77),
    pxDoubleJump: (t) => hop(t, 72, 84),
    pxBanana: (t) => { note(hz(81), t, 0.08, 0.09, 'triangle'); note(hz(86), t + 0.07, 0.16, 0.09, 'triangle'); },
    pxBonk: (t) => { thud(t, 0.2); hop(t, 62, 50, 0.16); },
    pxSpeedUp: (t) => [65, 69, 72, 77].forEach((m, i) => note(hz(m), t + i * 0.07, 0.13, 0.09, 'triangle')),
    // finale
    fwLaunch: (t) => { slide(t, 65, 81, 0.35, 0.05); air(t, 0.35, 0.05, 900, 0.15, 2400); },
    fwBoom: (t) => {
      note(120, t, 0.45, 0.18, 'sine', 0.01, 55);
      air(t, 0.5, 0.11, 500);
      [81, 86, 84, 89].forEach((m, i) => bell(m, t + 0.16 + i * 0.09, 0.035, 0.5));
    },
    finaleFanfare: (t) => { SFX.fwBoom(t); run(t + 0.1, [65, 69, 72, 77], 0.14, 0.9); [77, 81, 84].forEach((m) => bell(m, t + 0.68, 0.08, 1.8)); }
  };

  function sound(name, t) {
    const out = ctx.createGain();
    out.gain.value = LEVEL[name] || 1;
    out.connect(bus.soft);
    dest = out;
    SFX[name](t);
    dest = bus.soft;
  }

  // ---------- Christmas song: same tune, played softly ----------
  const BEAT = 0.52;

  function songNote([freq, beats, chord], t) {
    dest = songBus;
    const dur = beats * BEAT;
    note(freq, t, Math.max(1.1, dur * 1.3), 0.11, 'sine', 0.025);
    note(freq * 2, t, 0.5, 0.012, 'sine', 0.025);
    if (chord) chord.forEach((f, i) => note(f, t + i * 0.07, Math.max(2, dur * 1.3), 0.028, 'triangle', 0.25));
    dest = bus.soft;
    return dur;
  }

  function feedSong() {
    if (!songBus || ctx.state !== 'running') return;
    if (songTime < ctx.currentTime) songTime = ctx.currentTime + 0.1;
    while (songTime < ctx.currentTime + 0.5) {
      songTime += songNote(CHRISTMAS_SONG[songStep], songTime);
      songStep = (songStep + 1) % CHRISTMAS_SONG.length;
      if (songStep === 0) songTime += BEAT * 3; // breathe before repeating
    }
  }

  function newSongBus() {
    songBus = ctx.createGain();
    songBus.gain.value = 0.65;
    songBus.connect(bus.soft);
  }

  function startChristmasSong() {
    if (songTimer) return;
    unlock();
    if (!enabled || !ctx) return;
    newSongBus();
    songStep = 0;
    songTime = 0;
    songTimer = setInterval(feedSong, 100);
    feedSong();
  }

  function stopChristmasSong() {
    if (!songTimer) return;
    clearInterval(songTimer);
    songTimer = null;
    const old = songBus;
    songBus = null;
    old.gain.setValueAtTime(old.gain.value, ctx.currentTime);
    old.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    setTimeout(() => old.disconnect(), 800);
  }

  // ---------- On / off ----------
  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) build(new AudioCtx());
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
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

  function play(name) {
    if (!enabled || !SFX[name]) return;
    initCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - (lastPlayed[name] ?? -1) < 0.12) return; // no pile-ups from fast tapping
    lastPlayed[name] = now;
    sound(name, now + 0.005);
  }

  // Used to measure and sample sounds outside the page
  function preview(context, name, at = 0.05) {
    if (ctx !== context) build(context);
    if (name === 'song') {
      newSongBus();
      let t = at;
      for (let i = 0; i < 14; i++) t += songNote(CHRISTMAS_SONG[i], t);
    } else sound(name, at);
    return Object.keys(SFX);
  }

  return {
    toggle,
    unlock,
    play,
    startChristmasSong,
    stopChristmasSong,
    preview,
    isEnabled: () => enabled
  };
})();
