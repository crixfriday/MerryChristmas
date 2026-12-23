(function () {
  const ch1Stage = document.querySelector('.ch1-stage');
  const fxLayer = document.getElementById('ch1-fx-layer');
  const villageBg = document.getElementById('village-bg-img');
  const sthBox = document.getElementById('ch1-sth');
  const walkImg = document.getElementById('ch1-walk-img');
  const tripImg = document.getElementById('ch1-trip-img');
  const bonkImg = document.getElementById('ch1-bonk-img');
  const shyImg = document.getElementById('ch1-shy-img');
  const speech = document.getElementById('ch1-speech');
  const targetDisplay = document.getElementById('ch1-target-display');
  const bonkBurst = document.getElementById('bonk-burst');
  const bonkCountEl = document.getElementById('bonk-count');
  const ch1Banana = document.getElementById('ch1-banana');
  const nextCh2Btn = document.getElementById('to-ch2-btn');

  const ENEMIES = {
    tree: { prop: 'propTree', quote: 'That tree jumped in front of me!' },
    lamp: { prop: 'propLamp', quote: 'Who put a lamp post HERE?!' },
    snowman: { prop: 'propSnowman', quote: 'Nobody saw that. Keep walking.' },
    gifts: { prop: 'propGift', quote: 'I meant to sit down anyway.' }
  };

  let bonkTotal = 0;
  let busy = false;
  let autoPlayed = false;
  let timers = [];
  let stepDustTimer = null;

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(villageBg, () => villageBg.classList.add('loaded'));
  bindImage(walkImg, () => sthBox.classList.add('walk-loaded'));
  bindImage(tripImg, () => sthBox.classList.add('trip-loaded'));
  bindImage(bonkImg, () => sthBox.classList.add('bonk-loaded'));
  bindImage(shyImg, () => sthBox.classList.add('shy-loaded'));

  function setTargetProp(propName) {
    if (window.STH.icons) {
      targetDisplay.innerHTML = window.STH.icons.get(propName);
    }
  }

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    stopWalkDust();
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function startWalkDust() {
    stopWalkDust();
    stepDustTimer = setInterval(() => {
      const sRect = ch1Stage.getBoundingClientRect();
      const mRect = sthBox.getBoundingClientRect();
      window.STH.app.spawnDust(
        fxLayer,
        mRect.left - sRect.left + 48,
        mRect.bottom - sRect.top - 16,
        2
      );
    }, 170);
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

  function triggerBonk(enemyKey) {
    if (busy) return;
    busy = true;
    clearTimers();

    const enemy = ENEMIES[enemyKey] || ENEMIES.tree;
    setTargetProp(enemy.prop);

    hideSpeech();
    sthBox.classList.remove('is-tripping', 'is-bonked', 'is-shy', 'looking', 'anticipation', 'poked');
    sthBox.style.left = '14px';
    void sthBox.offsetWidth;

    sthBox.classList.add('walking');
    startWalkDust();
    window.STH.audio.play('steps');
    later(() => {
      sthBox.style.left = 'calc(100% - 200px)';
    }, 40);

    later(() => {
      stopWalkDust();
      sthBox.classList.remove('walking');
      sthBox.classList.add('anticipation');
    }, 700);

    later(() => {
      sthBox.classList.remove('anticipation');
      sthBox.classList.add('is-tripping');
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
      window.STH.app.shakeScreen(ch1Stage);

      bonkTotal += 1;
      bonkCountEl.textContent = bonkTotal;
    }, 820);

    later(() => {
      sthBox.classList.remove('is-tripping');
      sthBox.classList.add('is-bonked');
      bonkBurst.classList.remove('pop');
      targetDisplay.classList.remove('hit');

      const sRect = ch1Stage.getBoundingClientRect();
      const mRect = sthBox.getBoundingClientRect();
      window.STH.app.spawnDust(fxLayer, mRect.left - sRect.left + 60, mRect.bottom - sRect.top - 16, 4);
    }, 1280);

    later(() => {
      sthBox.classList.remove('is-bonked');
      sthBox.classList.add('is-shy', 'looking');
      window.STH.audio.play('look');
      showSpeech(enemy.quote);
    }, 2350);

    later(() => {
      sthBox.classList.remove('is-shy', 'looking');
      sthBox.classList.add('walking');
      startWalkDust();
      sthBox.style.left = '16px';
    }, 3650);

    later(() => {
      stopWalkDust();
      sthBox.classList.remove('walking');
      busy = false;
    }, 4400);
  }

  document.querySelectorAll('.enemy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerBonk(btn.getAttribute('data-enemy'));
    });
  });

  targetDisplay.addEventListener('click', () => triggerBonk('tree'));

  sthBox.addEventListener('click', () => {
    if (busy) return;
    sthBox.classList.remove('poked');
    void sthBox.offsetWidth;
    sthBox.classList.add('poked');
    window.STH.audio.play('peek');
    setTimeout(() => {
      const keys = Object.keys(ENEMIES);
      triggerBonk(keys[bonkTotal % keys.length]);
    }, 240);
  });

  window.STH.app.onSceneEnter('ch-1', () => {
    if (!autoPlayed) {
      autoPlayed = true;
      later(() => triggerBonk('tree'), 550);
    }
  });

  window.STH.app.onSceneLeave('ch-1', () => {
    clearTimers();
    busy = false;
    sthBox.classList.remove('walking', 'is-tripping', 'is-bonked', 'is-shy', 'looking', 'anticipation');
    sthBox.style.left = '16px';
  });

  ch1Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch1', ch1Banana);
  });

  nextCh2Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-2', true);
  });
})();