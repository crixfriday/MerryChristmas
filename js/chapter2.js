(function () {
  const ch2Scene = document.getElementById('ch-2');
  const stage = document.getElementById('ch2-stage');
  const fxLayer = document.getElementById('ch2-fx-layer');
  const flashEl = document.getElementById('salon-flash');
  const bgImg = document.getElementById('salon-bg-img');

  const sthBox = document.getElementById('ch2-sth');
  const idleImg = document.getElementById('ch2-idle-img');
  const blowImg = document.getElementById('ch2-blow-img');
  const cutImg = document.getElementById('ch2-cut-img');
  const dyeImg = document.getElementById('ch2-dye-img');
  const poseImg = document.getElementById('ch2-pose-img');

  const speechEl = document.getElementById('ch2-speech');
  const billEl = document.getElementById('salon-bill');
  const toolBtns = document.querySelectorAll('.tool-btn');
  const ch2Banana = document.getElementById('ch2-banana');
  const nextCh3Btn = document.getElementById('to-ch3-btn');

  const IDLE_QUOTES = [
    "Today's appointment: Financial damage.",
    'Bad hair day? Not my problem.',
    'Your stylist is currently sleeping.',
    'Do I need this? No. Am I paying? Yes.'
  ];

  const TOOL_DATA = {
    blow: {
      pose: 'blow',
      fxClass: 'fx-blow',
      cost: 65,
      quote: 'MY GLASSES!! TURN IT DOWN!! 💨',
      sound: 'dryer'
    },
    cut: {
      pose: 'cut',
      fxClass: 'fx-cut',
      cost: 145,
      quote: 'I SAID JUST A TINY TRIM!! ✂️😱',
      sound: 'snip'
    },
    dye: {
      pose: 'dye',
      fxClass: 'fx-dye',
      cost: 220,
      quote: 'Expensive? Yes. Worth it? 100%. 🌈',
      sound: 'dye'
    },
    pose: {
      pose: 'pose',
      fxClass: 'fx-pose',
      cost: 0,
      quote: 'Bad hair day? Not my problem. ✨📸',
      sound: 'camera'
    },
    brush: {
      pose: 'idle',
      fxClass: 'fx-brush',
      cost: 40,
      quote: 'Okay, silky perfection restored. 💅',
      sound: 'brush'
    }
  };

  let billTotal = 0;
  let idleQuoteIndex = 0;
  let speechTimer = null;
  let blowTimer = null;

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      onReady();
    } else {
      imgEl.addEventListener('load', () => {
        if (imgEl.naturalWidth > 0) onReady();
      });
    }
  }

  bindImage(bgImg, () => bgImg.classList.add('loaded'));
  bindImage(idleImg, () => sthBox.classList.add('idle-loaded'));
  bindImage(blowImg, () => sthBox.classList.add('blow-loaded'));
  bindImage(cutImg, () => sthBox.classList.add('cut-loaded'));
  bindImage(dyeImg, () => sthBox.classList.add('dye-loaded'));
  bindImage(poseImg, () => sthBox.classList.add('pose-loaded'));

  function showSpeech(text, duration = 3200) {
    if (speechTimer) clearTimeout(speechTimer);
    speechEl.textContent = text;
    speechEl.classList.add('show');
    speechTimer = setTimeout(() => {
      speechEl.classList.remove('show');
    }, duration);
  }

  function clearFxClasses() {
    sthBox.classList.remove('fx-blow', 'fx-cut', 'fx-dye', 'fx-pose', 'fx-brush');
    stage.classList.remove('diva-glow');
    if (blowTimer) {
      clearInterval(blowTimer);
      blowTimer = null;
    }
  }

  function spawnWindStreaks() {
    let bursts = 0;
    const emit = () => {
      for (let i = 0; i < 3; i++) {
        const line = document.createElement('span');
        line.className = 'salon-wind';
        line.style.left = `${10 + Math.random() * 35}px`;
        line.style.top = `${65 + Math.random() * 120}px`;
        line.style.width = `${55 + Math.random() * 55}px`;
        fxLayer.appendChild(line);
        setTimeout(() => line.remove(), 550);
      }
      bursts += 1;
      if (bursts >= 6 && blowTimer) {
        clearInterval(blowTimer);
        blowTimer = null;
      }
    };
    emit();
    blowTimer = setInterval(emit, 220);
  }

  function spawnHairSnips() {
    for (let i = 0; i < 12; i++) {
      const snip = document.createElement('span');
      snip.className = 'salon-hair-snip';
      snip.style.left = `${120 + Math.random() * 140}px`;
      snip.style.top = `${80 + Math.random() * 60}px`;
      snip.style.setProperty('--hx', `${(Math.random() - 0.5) * 90}px`);
      fxLayer.appendChild(snip);
      setTimeout(() => snip.remove(), 950);
    }
  }

  function spawnSparkles(icons, count = 10) {
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'salon-sparkle';
      sp.textContent = icons[i % icons.length];
      sp.style.left = `${95 + Math.random() * 190}px`;
      sp.style.top = `${70 + Math.random() * 140}px`;
      sp.style.setProperty('--sx', `${(Math.random() - 0.5) * 85}px`);
      sp.style.setProperty('--sy', `${-35 - Math.random() * 65}px`);
      fxLayer.appendChild(sp);
      setTimeout(() => sp.remove(), 900);
    }
  }

  function triggerCameraFlash() {
    flashEl.classList.remove('boom');
    void flashEl.offsetWidth;
    flashEl.classList.add('boom');
  }

  function activateTool(toolKey, btnEl) {
    const data = TOOL_DATA[toolKey];
    if (!data) return;

    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    window.STH.audio.play(data.sound);

    toolBtns.forEach((b) => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    clearFxClasses();
    sthBox.setAttribute('data-pose', data.pose);
    void sthBox.offsetWidth;
    sthBox.classList.add(data.fxClass);

    if (data.cost > 0) {
      billTotal += data.cost;
      billEl.textContent = `$${billTotal}`;
    }

    showSpeech(data.quote, 3400);

    // Custom per-tool visual effects
    if (toolKey === 'blow') {
      spawnWindStreaks();
      window.STH.app.shakeScreen();
    } else if (toolKey === 'cut') {
      spawnHairSnips();
      window.STH.app.shakeScreen();
    } else if (toolKey === 'dye') {
      spawnSparkles(['🌈', '✨', '💖', '💙', '⭐'], 12);
    } else if (toolKey === 'pose') {
      stage.classList.add('diva-glow');
      triggerCameraFlash();
      spawnSparkles(['📸', '✨', '⭐', '💅'], 10);
    } else if (toolKey === 'brush') {
      spawnSparkles(['✨', '💛', '🌟'], 8);
    }
  }

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTool(btn.getAttribute('data-tool'), btn);
    });
  });

  // Tapping STH cycles salon banter & does a quick pose wiggle
  sthBox.addEventListener('click', () => {
    window.STH.audio.play('peek');
    const quote = IDLE_QUOTES[idleQuoteIndex % IDLE_QUOTES.length];
    idleQuoteIndex += 1;
    showSpeech(quote, 2800);
    spawnSparkles(['✨', '💇‍♀️'], 5);
  });

  // Show welcome quip when arriving at Chapter 2
  let welcomed = false;
  const ch2Observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !welcomed) {
          welcomed = true;
          setTimeout(() => showSpeech("Today's appointment: Financial damage.", 3200), 450);
        }
      });
    },
    { threshold: 0.5 }
  );
  ch2Observer.observe(ch2Scene);

  // Hidden Banana #3
  ch2Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch2', ch2Banana);
  });

  // Go to Chapter 3
  nextCh3Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-3', true);
  });
})();