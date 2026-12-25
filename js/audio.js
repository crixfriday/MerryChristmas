/* ==========================================
   STH CHRISTMAS SOUND ENGINE
   Soft lofi background music (made live in the browser) + gentle sound effects.
   Tunes: Jingle Bells and Silent Night (traditional, public domain).
   ========================================== */
window.STH = window.STH || {};

window.STH.audio = (function () {
  let ctx = null;
  let bus = null;
  let enabled = false;
  let userMuted = false;
  let featured = false; // chapter 7 "Music Box" / chapter 8 "Song" button
  let timer = null;
  let track = '';
  let nextBar = 0;
  let barIndex = 0;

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

    bus = { master, reverb, sfx, noise, music: null };
  }

  function newMusicBus() {
    const gain = ctx.createGain();
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = track === 'party' ? 6000 : 3800;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 1.5);
    gain.connect(warm);
    warm.connect(bus.master);
    warm.connect(bus.reverb);
    bus.music = gain;
  }

  function dropMusicBus() {
    if (!bus || !bus.music) return;
    const old = bus.music;
    const now = ctx.currentTime;
    old.gain.cancelScheduledValues(now);
    old.gain.setValueAtTime(old.gain.value, now);
    old.gain.linearRampToValueAtTime(0.0001, now + 0.8);
    setTimeout(() => old.disconnect(), 1200);
    bus.music = null;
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

  const kick = (t, vol, out) => note(115, t, 0.22, vol, 'sine', out, 0.004, 44);
  const brush = (t, vol, out) => hiss(t, 0.16, vol, 1800, 'bandpass', 0.7, out, 0.008);
  const hat = (t, vol, out) => hiss(t, 0.05, vol, 7500, 'highpass', 0.7, out, 0.003);
  function sleigh(t, vol, out) {
    [0, 0.035, 0.07].forEach((d, i) => hiss(t + d, 0.09, vol * (1 - i * 0.25), 6800, 'bandpass', 5, out, 0.003));
  }

  // ---------- Songs ----------
  const C = [48, 52, 55, 59];
  const Am = [45, 52, 55, 60];
  const F = [41, 52, 57, 60];
  const G = [43, 53, 59, 62];
  const D7 = [50, 54, 60, 64];

  // [midi note (0 = rest), beats]
  const JINGLE = [
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
    [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]
  ];
  const JINGLE_CHORDS = [C, C, C, C, F, C, D7, G, C, C, C, C, F, C, G, C];

  const SILENT = [
    [67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
    [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3],
    [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 3], [0, 3]
  ];
  const SILENT_CHORDS = [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G, C, C, C, G, C, C];

  const SONGS = {
    lofi: { bpm: 74, beats: 4, chords: JINGLE_CHORDS, melody: JINGLE },
    warm: { bpm: 72, beats: 3, chords: SILENT_CHORDS, melody: SILENT },
    party: { bpm: 108, beats: 4, chords: JINGLE_CHORDS, melody: JINGLE }
  };

  function melodyInBar(song, bar) {
    const from = bar * song.beats;
    const out = [];
    let at = 0;
    for (const [m, len] of song.melody) {
      if (m && at >= from && at < from + song.beats) out.push([m, at - from, len]);
      at += len;
    }
    return out;
  }

  // Schedules one bar and returns how long it lasts
  function playBar(index, t) {
    const song = SONGS[track];
    const beat = 60 / song.bpm;
    const length = beat * song.beats;
    const bar = index % song.chords.length;
    const pass = Math.floor(index / song.chords.length);
    const chord = song.chords[bar];
    const out = bus.music;

    if (track === 'lofi') {
      // lazy chords, round bass, brushed drums, vinyl crackle
      chord.slice(1).forEach((m, i) => keys(m + 12, t + i * 0.04, 0.035, length * 0.95, out));
      keys(chord[2] + 12, t + beat * 2.5, 0.018, beat * 1.2, out);
      note(hz(chord[0] - 12), t, beat * 1.8, 0.1, 'sine', out, 0.03);
      note(hz(chord[0] - 12), t + beat * 2.5, beat * 1.2, 0.07, 'sine', out, 0.03);
      kick(t, 0.11, out);
      kick(t + beat * 2.6, 0.07, out);
      brush(t + beat, 0.045, out);
      brush(t + beat * 3, 0.045, out);
      for (let i = 0; i < 8; i++) hat(t + beat * (i * 0.5 + (i % 2) * 0.12), 0.012, out);
      for (let i = 0; i < 14; i++) hiss(t + Math.random() * length, 0.012, 0.02 + Math.random() * 0.03, 3000, 'highpass', 0.5, out, 0.001);
      if (pass % 2 === 1 || featured) {
        melodyInBar(song, bar).forEach(([m, at, len]) => bell(m, t + at * beat, 0.04, len * beat + 0.5, out));
      } else if (bar % 2 === 0) {
        bell(chord[3] + 24, t + beat * 1.5, 0.018, 1.6, out);
        bell(chord[2] + 24, t + beat * 2.5, 0.014, 1.6, out);
      }
    } else if (track === 'warm') {
      // slow, tender: piano arpeggio, soft strings, music-box lullaby
      chord.forEach((m) => pad(m + 12, t, length * 1.15, 0.018, out));
      note(hz(chord[0] - 12), t, length, 0.08, 'sine', out, 0.08);
      [0, 1, 2, 3, 2, 1].forEach((n, i) => keys(chord[n] + 12, t + i * beat * 0.5, 0.028, beat * 1.6, out));
      const lead = featured ? 0.085 : 0.05;
      melodyInBar(song, bar).forEach(([m, at, len]) => {
        bell(m, t + at * beat, lead, len * beat + 0.9, out);
        if (featured) keys(m - 12, t + at * beat, 0.025, len * beat + 0.4, out);
      });
    } else {
      // celebration: bouncing bass, claps, sleigh bells
      for (let i = 0; i < 4; i++) {
        note(hz(chord[0] - (i % 2 ? 5 : 12)), t + i * beat, beat * 0.8, 0.085, 'triangle', out, 0.01);
        chord.slice(1).forEach((m) => keys(m + 12, t + (i + 0.5) * beat, 0.022, beat * 0.45, out));
        sleigh(t + i * beat, 0.04, out);
        sleigh(t + (i + 0.5) * beat, 0.022, out);
      }
      kick(t, 0.13, out);
      kick(t + beat * 2, 0.11, out);
      brush(t + beat, 0.07, out);
      brush(t + beat * 3, 0.07, out);
      chord.forEach((m) => pad(m + 12, t, length, 0.01, out));
      melodyInBar(song, bar).forEach(([m, at, len]) => {
        bell(m, t + at * beat, featured ? 0.085 : 0.055, len * beat + 0.3, out);
        if (featured) bell(m + 12, t + at * beat, 0.025, len * beat + 0.2, out);
      });
    }
    return length;
  }

  // ---------- Background music control ----------
  function currentTrack() {
    const scene = document.querySelector('.scene.active');
    if (scene && scene.id === 'ch-7') return 'warm';
    if (scene && scene.id === 'ch-8') return 'party';
    return 'lofi';
  }

  function tick() {
    if (!enabled || !ctx || document.hidden || ctx.state !== 'running') return;
    const wanted = currentTrack();
    if (wanted !== track || !bus.music) {
      dropMusicBus();
      track = wanted;
      newMusicBus();
      barIndex = 0;
      nextBar = ctx.currentTime + 0.15;
    }
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.05;
    while (nextBar < ctx.currentTime + 0.6) {
      nextBar += playBar(barIndex, nextBar);
      barIndex += 1;
    }
  }

  function startMusic() {
    if (!timer) timer = setInterval(tick, 200);
  }

  function stopMusic() {
    clearInterval(timer);
    timer = null;
    if (ctx) dropMusicBus();
  }

  function restartSong() {
    if (ctx) dropMusicBus(); // next tick starts the tune from the top
  }

  function startChristmasSong() {
    if (featured) return;
    unlock();
    featured = true;
    restartSong();
  }

  function stopChristmasSong() {
    if (!featured) return;
    featured = false;
    restartSong();
  }

  // ---------- On / off ----------
  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) build(new AudioCtx());
    }
    if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }

  function toggle() {
    enabled = !enabled;
    userMuted = !enabled;
    if (enabled) {
      initCtx();
      startMusic();
      play('chime');
    } else {
      featured = false;
      stopMusic();
    }
    return enabled;
  }

  // Turns sound on, unless the visitor has muted it
  function unlock() {
    if (userMuted) return false;
    enabled = true;
    initCtx();
    startMusic();
    return enabled;
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (enabled) ctx.resume().catch(() => {});
  });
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

  // Used to render audio samples outside the page
  function preview(context, name, seconds, isFeatured) {
    build(context);
    if (name === 'sfx') {
      ['chime', 'dye', 'snip', 'camera', 'pxJump', 'pxBanana', 'pxSpeedUp', 'pxBonk', 'windChime', 'chaChing', 'wishChime', 'finaleFanfare']
        .forEach((n, i) => SFX[n](0.2 + i * 1.3));
      return;
    }
    track = name;
    featured = isFeatured;
    newMusicBus();
    let t = 0.1;
    for (let i = 0; t < seconds; i++) t += playBar(i, t);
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
