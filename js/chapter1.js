(function () {
  const ch1Scene = document.getElementById('ch-1');
  const ch1Stage = document.querySelector('.ch1-stage');
  const fxLayer = document.getElementById('ch1-fx-layer');
  const villageBg = document.getElementById('village-bg-img');
  const sthBox = document.getElementById('ch1-sth');
  const walkImg = document.getElementById('ch1-walk-img');
  const bonkImg = document.getElementById('ch1-bonk-img');
  const speech = document.getElementById('ch1-speech');
  const targetDisplay = document.getElementById('ch1-target-display');
  const bonkBurst = document.getElementById('bonk-burst');
  const bonkCountEl = document.getElementById('bonk-count');
  const ch1Banana = document.getElementById('ch1-banana');
  const nextCh2Btn = document.getElementById('to-ch2-btn');

  const ENEMIES = {
    tree: { emoji: '🎄', quote: 'That tree jumped in front of me!' },
    lamp: { emoji: '🏮', quote: 'Who put a lamp post HERE?!' },
    snowman: { emoji: '☃️', quote: 'Nobody saw that. Keep walking.' },
    gifts: { emoji: '🎁', quote: 'I meant to sit down anyway.' }
  };

  let bonkTotal = 0;
  let busy = false;
  let autoPlayed = false;
  let timers = [];
  let stepDustTimer = null;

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

  bindImage(villageBg, () => villageBg.classList.add('loaded'));
  bindImage(walkImg, () => sthBox.classList.add('walk-loaded'));
  bindImage(bonkImg, () => sthBox.classList.add('bonk-loaded'));

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (stepDustTimer) {
      clearInterval(stepDustTimer);
      stepDustTimer = null;
    }
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function startWalkDust() {
    if (stepDustTimer) clearInterval(stepDustTimer);
    stepDustTimer = setInterval(() => {
      const sRect = ch1Stage.getBoundingClientRect();
      const mRect = sthBox.getBoundingClientRect();
      window.STH.app.spawnDust(
        fxLayer,
        mRect.left - sRect.left + 48,
        mRect.bottom - sRect.top - 16,
        2
      );
    }, 180);
  }

  function stopWalkDust() {
    if (stepDustTimer) {
      clearInterval(stepDustTimer);
      stepDustTimer = null;
    }
  }

  function showSpeech(text) {
    speech.textContent = text;
    speech.classList.add('show');
  }

  function hideSpeech() {
    speech.classList.remove('show');
  }

  // Full Cartoon Collision Sequence with Dust, Anticipation, Stars & Sweat Drop
  function triggerBonk(enemyKey) {
    if (busy) return;
    busy = true;
    clearTimers();

    const enemy = ENEMIES[enemyKey] || ENEMIES.tree;
    targetDisplay.textContent = enemy.emoji;

    // Step 1: Confident walk toward object + snow dust under boots
    hideSpeech();
    sthBox.classList.remove('is-bonked', 'looking', 'anticipation', 'poked');
    sthBox.style.left = '14px';
    void sthBox.offsetWidth;

    sthBox.classList.add('walking');
    startWalkDust();
    window.STH.audio.play('steps');
    later(() => {
      sthBox.style.left = 'calc(100% - 205px)';
    }, 40);

    // Step 2: Pull-back anticipation right before impact
    later(() => {
      stopWalkDust();
      sthBox.classList.remove('walking');
      sthBox.classList.add('anticipation');
    }, 710);

    // Step 3: BONK! Impact Ring + Flying Stars + Camera Shake + Dizzy Fall
    later(() => {
      sthBox.classList.remove('anticipation');
      sthBox.classList.add('is-bonked');
      targetDisplay.classList.add('hit');
      bonkBurst.classList.add('pop');

      const sRect = ch1Stage.getBoundingClientRect();
      const tRect = targetDisplay.getBoundingClientRect();
      window.STH.app.spawnImpactBurst(
        fxLayer,
        tRect.left - sRect.left + 20,
        tRect.top - sRect.top + 38
      );

      window.STH.audio.play('bonk');
      window.STH.audio.play('fall');
      window.STH.app.shakeScreen();

      bonkTotal += 1;
      bonkCountEl.textContent = bonkTotal;
    }, 840);

    later(() => {
      bonkBurst.classList.remove('pop');
      targetDisplay.classList.remove('hit');
    }, 1350);

    // Step 4: Comedic pause -> Get back up, drop sweat & look around
    later(() => {
      sthBox.classList.remove('is-bonked');
      sthBox.classList.add('looking');
      window.STH.audio.play('look');
      showSpeech(enemy.quote);
    }, 2150);

    // Step 5: Walk back pretending nothing happened
    later(() => {
      sthBox.classList.remove('looking');
      sthBox.classList.add('walking');
      startWalkDust();
      sthBox.style.left = '16px';
    }, 3300);

    later(() => {
      stopWalkDust();
      sthBox.classList.remove('walking');
      busy = false;
    }, 4050);
  }

  // Wire up enemy buttons
  document.querySelectorAll('.enemy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerBonk(btn.getAttribute('data-enemy'));
    });
  });

  targetDisplay.addEventListener('click', () => triggerBonk('tree'));

  // Tap STH directly for a cute squish poke + random bonk
  sthBox.addEventListener('click', () => {
    if (busy) return;
    sthBox.classList.remove('poked');
    void sthBox.offsetWidth;
    sthBox.classList.add('poked');
    window.STH.audio.play('peek');
    setTimeout(() => {
      const keys = Object.keys(ENEMIES);
      triggerBonk(keys[bonkTotal % keys.length]);
    }, 260);
  });

  // Auto-trigger first bonk when visitor arrives at Chapter 1 (after loader)
  window.STH.app.onExperienceStart(() => {
    const ch1Observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !autoPlayed) {
            autoPlayed = true;
            later(() => triggerBonk('tree'), 650);
          }
        });
      },
      { threshold: 0.55 }
    );
    ch1Observer.observe(ch1Scene);
  });

  // Hidden Banana #2
  ch1Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch1', ch1Banana);
  });

  // Go to Chapter 2
  nextCh2Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-2', true);
  });

  // ==========================================
  // STH PARKOUR FAIL MINI-GAME
  // ==========================================
  const modal = document.getElementById('parkour-modal');
  const openBtn = document.getElementById('parkour-open-btn');
  const closeBtn = document.getElementById('parkour-close-btn');
  const startBtn = document.getElementById('parkour-start-btn');
  const overlay = document.getElementById('parkour-overlay');
  const overlayTitle = document.getElementById('parkour-overlay-title');
  const overlaySub = document.getElementById('parkour-overlay-sub');
  const scoreEl = document.getElementById('parkour-score');
  const failsEl = document.getElementById('parkour-fails');
  const arena = document.getElementById('parkour-arena');
  const canvas = document.getElementById('parkour-canvas');
  const ctx = canvas.getContext('2d');

  const FAIL_LINES = [
    'PARKOUR LEVEL: -999',
    'Gravity: 1 — STH: 0',
    'She tried to jump over snow and lost.',
    'Scientists are still taking notes.'
  ];

  let running = false;
  let rafId = null;
  let score = 0;
  let fails = 0;
  let speed = 3.4;
  let frame = 0;

  const player = { x: 48, y: 0, vy: 0, size: 46, jumps: 0 };
  let obstacles = [];
  let groundY = 152;

  function resizeParkour() {
    canvas.width = arena.clientWidth || 340;
    canvas.height = arena.clientHeight || 210;
    groundY = Math.floor(canvas.height * 0.72);
    if (!running) player.y = groundY - player.size;
  }

  function resetGame() {
    resizeParkour();
    score = 0;
    speed = 3.5;
    frame = 0;
    player.y = groundY - player.size;
    player.vy = 0;
    player.jumps = 0;
    obstacles = [];
    scoreEl.textContent = '0';
  }

  function jumpSTH() {
    if (!running) return;
    if (player.jumps < 2) {
      player.vy = player.jumps === 0 ? -9.8 : -7.8;
      player.jumps += 1;
      window.STH.audio.play('jump');
    }
  }

  function spawnObstacle() {
    const icons = ['🎄', '🎁', '☃️', '🏮'];
    obstacles.push({
      x: canvas.width + 20,
      w: 28,
      h: 34,
      icon: icons[Math.floor(Math.random() * icons.length)],
      passed: false
    });
  }

  function endGame() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    fails += 1;
    failsEl.textContent = fails;

    window.STH.audio.play('bonk');
    window.STH.audio.play('fail');

    overlayTitle.textContent = 'BONK! 💥';
    overlaySub.textContent = `${FAIL_LINES[fails % FAIL_LINES.length]} (Score: ${score})`;
    startBtn.textContent = 'TRY AGAIN 🐵';
    overlay.classList.remove('hidden');
  }

  function loop() {
    if (!running) return;
    frame += 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, groundY, canvas.width, 2);

    player.vy += 0.52;
    player.y += player.vy;
    if (player.y >= groundY - player.size) {
      player.y = groundY - player.size;
      player.vy = 0;
      player.jumps = 0;
    }

    if (frame % 76 === 0) {
      spawnObstacle();
      speed = Math.min(6.2, speed + 0.12);
    }

    if (walkImg && walkImg.complete && walkImg.naturalWidth > 0) {
      ctx.drawImage(walkImg, player.x - 4, player.y - 4, player.size + 10, player.size + 10);
    } else {
      ctx.font = '38px serif';
      ctx.fillText('🐵', player.x, player.y + 36);
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed;

      ctx.font = '30px serif';
      ctx.fillText(ob.icon, ob.x, groundY - 4);

      if (!ob.passed && ob.x + ob.w < player.x) {
        ob.passed = true;
        score += 1;
        scoreEl.textContent = score;
        window.STH.audio.play('chime');
      }

      const hitX = player.x + 10 < ob.x + ob.w - 4 && player.x + player.size - 12 > ob.x + 4;
      const hitY = player.y + player.size - 8 > groundY - ob.h + 6;
      if (hitX && hitY) {
        endGame();
        return;
      }

      if (ob.x < -50) obstacles.splice(i, 1);
    }

    rafId = requestAnimationFrame(loop);
  }

  openBtn.addEventListener('click', () => {
    modal.classList.add('open');
    resetGame();
    overlayTitle.textContent = 'STH PARKOUR CHALLENGE';
    overlaySub.textContent = 'Tap anywhere to jump over stationary objects. Good luck.';
    startBtn.textContent = 'START PARKOUR 🏃‍♀️';
    overlay.classList.remove('hidden');
  });

  closeBtn.addEventListener('click', () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    modal.classList.remove('open');
  });

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    resetGame();
    overlay.classList.add('hidden');
    running = true;
    loop();
  });

  arena.addEventListener('pointerdown', () => {
    if (running) jumpSTH();
  });
})();