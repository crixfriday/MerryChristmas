window.STH = window.STH || {};

window.STH.audio = (function () {
  let ctx = null;
  let enabled = false;

  function initCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) {
      initCtx();
      play('chime');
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
      // Crisp 8-bit Pixel Arcade SFX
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
    }
  }

  return {
    toggle,
    unlock,
    play,
    isEnabled: () => enabled
  };
})();