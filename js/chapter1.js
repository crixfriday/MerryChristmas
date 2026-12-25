/* ==========================================
   CHAPTER 1 — THE WALKING DISASTER (v30 PRO)
   Smooth No-Rotation Bonk, Dizzy Sway & Springy Get-Up
   ========================================== */
(function () {
  const villageBg = document.getElementById('village-bg-img');
  const stageEl = document.querySelector('#ch-1 .ch1-stage');
  const fxLayer = document.getElementById('ch1-fx-layer');
  const bonkCountEl = document.getElementById('bonk-count');
  const bonkPillEl = document.querySelector('#ch-1 .bonk-score-pill');
  const ch1Banana = document.getElementById('ch1-banana');

  const sthEl = document.getElementById('ch1-sth');
  const speechEl = document.getElementById('ch1-speech');
  const bonkBurstEl = document.getElementById('bonk-burst');
  const targetEl = document.getElementById('ch1-target-display');

  const walkImg = document.getElementById('ch1-walk-img');
  const tripImg = document.getElementById('ch1-trip-img');
  const bonkImg = document.getElementById('ch1-bonk-img');
  const shyImg = document.getElementById('ch1-shy-img');

  const enemyBtns = document.querySelectorAll('#ch-1 .enemy-btn');
  const nextCh2Btn = document.getElementById('to-ch2-btn');

  const ENEMIES = {
    tree: {
      icon: 'propTree',
      quote: 'That tree jumped right in front of me!'
    },
    lamp: {
      icon: 'propLamp',
      quote: 'Who put a lamp post in the middle of the road?!'
    },
    snowman: {
      icon: 'propSnowman',
      quote: 'Okay, the snowman definitely started it.'
    },
    gifts: {
      icon: 'propGift',
      quote: 'Nobody saw that. I meant to do that.'
    }
  };

  function bindReady(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindReady(villageBg, () => villageBg.classList.add('loaded'));
  bindReady(walkImg, () => sthEl.classList.add('walk-loaded'));
  bindReady(tripImg, () => sthEl.classList.add('trip-loaded'));
  bindReady(bonkImg, () => sthEl.classList.add('bonk-loaded'));
  bindReady(shyImg, () => sthEl.classList.add('shy-loaded'));

  let currentEnemy = 'tree';
  let bonks = 0;
  let busy = false;
  let timers = [];

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function setState(state) {
    sthEl.setAttribute('data-state', state);
  }

  function setTarget(enemyKey) {
    const info = ENEMIES[enemyKey] || ENEMIES.tree;
    currentEnemy = enemyKey;
    if (targetEl && window.STH.icons) {
      targetEl.innerHTML = `<i data-icon="${info.icon}">${window.STH.icons.get(info.icon)}</i>`;
    }
    enemyBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-enemy') === enemyKey));
  }

  function showSpeech(text) {
    speechEl.textContent = text;
    speechEl.classList.add('show');
  }

  function hideSpeech() {
    speechEl.classList.remove('show');
  }

  function resetStage() {
    clearTimers();
    busy = false;
    sthEl.classList.remove('at-target', 'recoil', 'return-home');
    bonkBurstEl.classList.remove('pop');
    targetEl.classList.remove('hit');
    hideSpeech();
    setState('idle');
  }

  function triggerBonk(enemyKey) {
    if (busy) return;
    busy = true;
    clearTimers();

    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    setTarget(enemyKey);
    const info = ENEMIES[enemyKey] || ENEMIES.tree;

    hideSpeech();
    bonkBurstEl.classList.remove('pop');
    sthEl.classList.remove('recoil', 'return-home');

    // 1. Confident bouncy walk toward obstacle
    setState('walk');
    window.STH.audio.play('steps');
    sthEl.classList.add('at-target');

    // Little snow puffs while walking
    later(() => {
      const sRect = stageEl.getBoundingClientRect();
      const cRect = sthEl.getBoundingClientRect();
      window.STH.app.spawnDust(fxLayer, cRect.left - sRect.left + 40, cRect.bottom - sRect.top - 16, 3);
    }, 240);

    // 2. BONK Impact! (Clean recoil hop — zero spin)
    later(() => {
      bonks += 1;
      bonkCountEl.textContent = String(bonks);
      if (bonkPillEl) {
        bonkPillEl.classList.add('pop');
        setTimeout(() => bonkPillEl.classList.remove('pop'), 260);
      }

      setState('trip');
      sthEl.classList.remove('at-target');
      sthEl.classList.add('recoil');

      targetEl.classList.remove('hit');
      void targetEl.offsetWidth;
      targetEl.classList.add('hit');

      bonkBurstEl.classList.add('pop');
      window.STH.audio.play('bonk');
      window.STH.app.shakeScreen(stageEl);

      // Star burst right where she hits the obstacle
      const sRect = stageEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      window.STH.app.spawnImpactBurst(
        fxLayer,
        tRect.left - sRect.left + 14,
        tRect.top - sRect.top + 38
      );
    }, 600);

    // 3. Soft squash landing into dizzy sit (gentle side sway, zero rotation)
    later(() => {
      setState('bonk');
      window.STH.audio.play('fall');
      const sRect = stageEl.getBoundingClientRect();
      const cRect = sthEl.getBoundingClientRect();
      window.STH.app.spawnDust(fxLayer, cRect.left - sRect.left + cRect.width * 0.5, cRect.bottom - sRect.top - 14, 5);
    }, 1020);

    // 4. Spring straight back up cleanly (NO photo rotation!) + shy quote
    later(() => {
      bonkBurstEl.classList.remove('pop');
      setState('getup');
      window.STH.audio.play('look');
      showSpeech(info.quote);
    }, 1950);

    // 5. Shy trot back to starting spot
    later(() => {
      setState('shy');
      sthEl.classList.remove('recoil');
      sthEl.classList.add('return-home');
      window.STH.audio.play('steps');
    }, 2550);

    // 6. Back to confident idle ready for next obstacle
    later(() => {
      sthEl.classList.remove('return-home');
      setState('idle');
      busy = false;
    }, 3250);

    later(() => {
      if (!busy) hideSpeech();
    }, 4500);
  }

  enemyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerBonk(btn.getAttribute('data-enemy'));
    });
  });

  if (targetEl) {
    targetEl.addEventListener('click', () => triggerBonk(currentEnemy));
  }

  if (sthEl) {
    sthEl.addEventListener('click', () => {
      if (busy) return;
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      window.STH.audio.play('peek');
      setState('getup');
      showSpeech('I am totally fine. Totally.');
      later(() => setState('idle'), 580);
      later(() => { if (!busy) hideSpeech(); }, 2100);
    });
  }

  if (ch1Banana) {
    ch1Banana.addEventListener('click', () => {
      window.STH.app.collectBanana('ch1', ch1Banana);
    });
  }

  if (nextCh2Btn) {
    nextCh2Btn.addEventListener('click', () => {
      window.STH.app.goToScene('ch-2', true);
    });
  }

  setTarget('tree');
  setState('idle');

  window.STH.app.onSceneEnter('ch-1', () => {
    resetStage();
  });

  window.STH.app.onSceneLeave('ch-1', () => {
    resetStage();
  });
})();