window.STH = window.STH || {};

window.STH.audio = (function () {
  let ctx = null;
  let enabled = false;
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

  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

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
    if (enabled) {
      initCtx();
      play('chime');
    } else {
      stopChristmasSong();
    }
    return enabled;
  }

  function unlock() {
    if (!enabled) enabled = true;
    initCtx();
    return enabled;
  }

  function tone(freq, endFreq, duration, type = 'sine', vol = 0.14, delay = 0) {
    if (!enabled) return;
    initCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration = 0.7, filterFreq = 900, vol = 0.12, delay = 0) {
    if (!enabled) return;
    initCtx();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
    filter.Q.value = 1.0;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  function play(name) {
    if (!enabled) return;

    switch (name) {
      case 'chime':
        tone(880, 880, 0.14, 'sine', 0.09, 0);
        tone(1320, 1320, 0.18, 'sine', 0.08, 0.06);
        break;
      case 'peek':
        tone(340, 620, 0.14, 'triangle', 0.12);
        break;
      case 'snatch':
        tone(520, 180, 0.16, 'sawtooth', 0.08, 0);
        tone(420, 920, 0.18, 'triangle', 0.12, 0.08);
        break;
      case 'steps':
        for (let i = 0; i < 6; i++) {
          tone(220 + (i % 2) * 80, 140, 0.06, 'triangle', 0.09, i * 0.09);
        }
        break;
      case 'banana':
        tone(587, 587, 0.09, 'sine', 0.12, 0);
        tone(784, 784, 0.09, 'sine', 0.12, 0.08);
        tone(1174, 1174, 0.22, 'sine', 0.14, 0.16);
        break;
      case 'bonk':
        tone(280, 70, 0.2, 'sawtooth', 0.16);
        break;
      case 'fall':
        tone(560, 140, 0.34, 'sine', 0.11, 0.08);
        break;
      case 'look':
        tone(380, 480, 0.1, 'triangle', 0.08, 0);
        tone(480, 360, 0.1, 'triangle', 0.08, 0.18);
        break;
      case 'fail':
        tone(310, 260, 0.16, 'square', 0.07, 0.04);
        tone(250, 150, 0.28, 'square', 0.08, 0.22);
        break;
      case 'light':
        tone(1046 + Math.random() * 400, 1480, 0.16, 'sine', 0.08);
        break;
      case 'pxJump':
        tone(240, 580, 0.11, 'square', 0.07);
        break;
      case 'pxDoubleJump':
        tone(420, 880, 0.09, 'square', 0.07, 0);
        tone(660, 1180, 0.1, 'square', 0.06, 0.06);
        break;
      case 'pxBanana':
        tone(660, 660, 0.06, 'square', 0.07, 0);
        tone(990, 990, 0.06, 'square', 0.07, 0.055);
        tone(1320, 1320, 0.14, 'square', 0.08, 0.11);
        break;
      case 'pxBonk':
        tone(190, 55, 0.18, 'sawtooth', 0.14);
        break;
      case 'pxSpeedUp':
        tone(523, 523, 0.07, 'square', 0.06, 0);
        tone(659, 659, 0.07, 'square', 0.06, 0.07);
        tone(784, 784, 0.07, 'square', 0.06, 0.14);
        tone(1046, 1046, 0.16, 'square', 0.07, 0.21);
        break;
      case 'dryer':
        noiseBurst(0.95, 780, 0.16);
        tone(160, 210, 0.9, 'sawtooth', 0.04, 0);
        break;
      case 'snip':
        tone(1800, 650, 0.06, 'triangle', 0.11, 0);
        tone(2100, 720, 0.07, 'triangle', 0.12, 0.11);
        break;
      case 'dye':
        tone(520, 780, 0.12, 'sine', 0.1, 0);
        tone(780, 1170, 0.14, 'sine', 0.1, 0.09);
        tone(1170, 1560, 0.2, 'sine', 0.1, 0.18);
        break;
      case 'camera':
        noiseBurst(0.08, 2200, 0.18);
        tone(1200, 1800, 0.16, 'sine', 0.08, 0.07);
        break;
      case 'brush':
        noiseBurst(0.32, 1600, 0.07);
        tone(660, 990, 0.22, 'sine', 0.08, 0.05);
        break;
      case 'shower':
        noiseBurst(1.15, 1350, 0.14, 0);
        break;
      case 'bubble':
        tone(420 + Math.random() * 260, 1180, 0.09, 'sine', 0.11, 0);
        break;
      case 'duck':
        tone(820, 1360, 0.09, 'triangle', 0.15, 0);
        tone(1320, 680, 0.12, 'triangle', 0.14, 0.08);
        break;
      case 'knock':
        tone(190, 95, 0.07, 'triangle', 0.18, 0);
        tone(205, 98, 0.07, 'triangle', 0.18, 0.14);
        tone(185, 92, 0.08, 'triangle', 0.18, 0.28);
        break;
      case 'towel':
        noiseBurst(0.35, 1100, 0.09, 0);
        tone(740, 1120, 0.18, 'sine', 0.09, 0.08);
        break;
      case 'slip':
        tone(340, 1450, 0.28, 'sine', 0.14, 0);
        tone(1200, 260, 0.22, 'sine', 0.12, 0.28);
        noiseBurst(0.55, 950, 0.22, 0.42);
        tone(180, 52, 0.24, 'sawtooth', 0.16, 0.44);
        break;
      case 'alarmRing':
        for (let i = 0; i < 8; i++) {
          tone(i % 2 === 0 ? 1180 : 1480, i % 2 === 0 ? 1240 : 1540, 0.06, 'square', 0.075, i * 0.065);
        }
        break;
      case 'yeet':
        tone(240, 980, 0.24, 'triangle', 0.14, 0);
        noiseBurst(0.22, 1200, 0.1, 0.04);
        break;
      case 'crash':
        noiseBurst(0.32, 850, 0.22, 0);
        tone(240, 55, 0.22, 'sawtooth', 0.15, 0);
        tone(920, 420, 0.14, 'square', 0.06, 0.05);
        break;
      case 'snore':
        tone(115, 145, 0.36, 'sine', 0.055, 0);
        tone(142, 96, 0.44, 'sine', 0.045, 0.38);
        break;
      case 'lightSwitch':
        tone(1500, 700, 0.035, 'square', 0.08, 0);
        tone(900, 1800, 0.04, 'square', 0.06, 0.04);
        break;
      case 'pillowPoof':
        noiseBurst(0.28, 620, 0.14, 0);
        tone(180, 110, 0.12, 'sine', 0.1, 0);
        break;
      case 'burrito':
        noiseBurst(0.36, 900, 0.12, 0);
        tone(320, 520, 0.18, 'triangle', 0.1, 0.05);
        tone(520, 420, 0.2, 'triangle', 0.09, 0.22);
        break;
      case 'windChime':
        tone(659, 659, 0.22, 'sine', 0.08, 0);
        tone(784, 784, 0.24, 'sine', 0.08, 0.09);
        tone(988, 988, 0.26, 'sine', 0.08, 0.18);
        tone(1318, 1318, 0.35, 'sine', 0.09, 0.27);
        break;
      case 'trainWhistle':
        tone(392, 392, 0.36, 'triangle', 0.09, 0);
        tone(494, 494, 0.36, 'triangle', 0.08, 0);
        tone(392, 392, 0.48, 'triangle', 0.09, 0.44);
        tone(494, 494, 0.48, 'triangle', 0.08, 0.44);
        noiseBurst(0.42, 1600, 0.06, 0.12);
        break;
      case 'snowToss':
        noiseBurst(0.42, 2200, 0.12, 0);
        tone(520, 1080, 0.18, 'sine', 0.08, 0.04);
        tone(880, 1420, 0.2, 'sine', 0.07, 0.14);
        break;
      case 'cocoaSip':
        tone(360, 540, 0.16, 'sine', 0.08, 0);
        tone(660, 880, 0.24, 'sine', 0.08, 0.16);
        break;
      case 'yawn':
        tone(440, 290, 0.48, 'sine', 0.08, 0);
        tone(290, 185, 0.42, 'sine', 0.06, 0.46);
        break;
      case 'cardTap':
        tone(1174, 1174, 0.07, 'sine', 0.1, 0);
        tone(1760, 1760, 0.12, 'sine', 0.1, 0.07);
        break;
      case 'chaChing':
        noiseBurst(0.08, 2600, 0.09, 0.04);
        tone(1318, 1318, 0.14, 'triangle', 0.11, 0.08);
        tone(2093, 2093, 0.28, 'sine', 0.12, 0.14);
        break;
      case 'cardDeclined':
        tone(220, 195, 0.16, 'sawtooth', 0.12, 0);
        tone(165, 130, 0.26, 'sawtooth', 0.13, 0.18);
        break;
      case 'bagRustle':
        noiseBurst(0.24, 1950, 0.1, 0);
        break;
      case 'confettiPop':
        noiseBurst(0.14, 1600, 0.18, 0);
        tone(523, 523, 0.09, 'sine', 0.1, 0.04);
        tone(659, 659, 0.09, 'sine', 0.1, 0.11);
        tone(784, 784, 0.12, 'sine', 0.11, 0.18);
        tone(1046, 1046, 0.26, 'sine', 0.12, 0.26);
        break;
      case 'wishChime':
        tone(784, 784, 0.18, 'sine', 0.08, 0);
        tone(988, 988, 0.2, 'sine', 0.08, 0.08);
        tone(1175, 1175, 0.22, 'sine', 0.08, 0.16);
        tone(1568, 1568, 0.42, 'sine', 0.09, 0.24);
        break;
      case 'pageFlip':
        noiseBurst(0.18, 2400, 0.09, 0);
        tone(520, 740, 0.1, 'sine', 0.05, 0.04);
        break;
      case 'waxSeal':
        noiseBurst(0.12, 1300, 0.14, 0);
        tone(660, 990, 0.18, 'sine', 0.09, 0.06);
        tone(990, 1320, 0.3, 'sine', 0.09, 0.16);
        break;
      case 'snowGlobe':
        noiseBurst(0.32, 3200, 0.08, 0);
        tone(1175, 1568, 0.18, 'sine', 0.07, 0.03);
        tone(1568, 2093, 0.24, 'sine', 0.07, 0.14);
        break;
      // Chapter 8 Grand Finale Fireworks SFX
      case 'countTick':
        tone(523.25, 523.25, 0.14, 'triangle', 0.14, 0);
        tone(1046.5, 1046.5, 0.24, 'sine', 0.09, 0.03);
        break;
      case 'fwLaunch':
        tone(280, 1280, 0.32, 'sine', 0.055, 0);
        noiseBurst(0.28, 2400, 0.05, 0);
        break;
      case 'fwBoom':
        tone(130, 36, 0.38, 'sine', 0.2, 0);
        noiseBurst(0.45, 520, 0.22, 0);
        noiseBurst(0.32, 2600, 0.09, 0.08);
        break;
      case 'finaleFanfare':
        tone(120, 34, 0.5, 'sine', 0.22, 0);
        noiseBurst(0.55, 560, 0.24, 0);
        tone(523.25, 523.25, 0.16, 'triangle', 0.12, 0.06);
        tone(659.25, 659.25, 0.16, 'triangle', 0.12, 0.18);
        tone(783.99, 783.99, 0.2, 'triangle', 0.13, 0.3);
        tone(1046.5, 1046.5, 0.55, 'sine', 0.15, 0.44);
        tone(1318.5, 1318.5, 0.55, 'sine', 0.1, 0.44);
        break;
    }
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