/* ==========================================
   CHAPTER 0 — THE CINEMATIC INTRO (v30 PRO)
   Faster Sprint + Mid-Run Gift Snatch Burst + Steps + Snow Kicks
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-0');
  const forestImg = document.getElementById('forest-bg-img');
  const peekImg = document.getElementById('sth-peek-img');
  const runImg = document.getElementById('sth-run-img');
  const fxLayer = document.getElementById('intro-fx-layer');

  const whisper = document.getElementById('sound-whisper');
  const title1 = document.getElementById('intro-title-1');
  const title2 = document.getElementById('intro-title-2');
  const fairyLights = document.getElementById('fairy-lights');
  const leftTree = document.getElementById('left-tree');
  const peeker = document.getElementById('sth-peeker');
  const giftBox = document.getElementById('gift-box');
  const runner = document.getElementById('sth-runner');
  const actions = document.getElementById('intro-actions');
  const catchBtn = document.getElementById('catch-btn');
  const replayBtn = document.getElementById('replay-btn');
  const introBanana = document.getElementById('intro-banana');
  const introDark = document.getElementById('intro-dark');

  let timers = [];
  let dustTimer = null;

  function bindReady(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindReady(forestImg, () => forestImg.classList.add('loaded'));
  bindReady(peekImg, () => peeker.classList.add('img-ready'));
  bindReady(runImg, () => runner.classList.add('img-ready'));

  function clearAllTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (dustTimer) {
      clearInterval(dustTimer);
      dustTimer = null;
    }
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function resetIntroVisuals() {
    clearAllTimers();
    if (introDark) introDark.classList.remove('clear');
    if (whisper) whisper.classList.remove('show');
    if (title1) title1.classList.remove('show');
    if (title2) title2.classList.remove('show');
    if (peeker) peeker.classList.remove('peek', 'hide');
    if (giftBox) giftBox.classList.remove('snatched');
    if (runner) {
      runner.classList.remove('running');
      void runner.offsetWidth;
    }
    if (actions) actions.classList.remove('show');
  }

  function runIntroSequence() {
    resetIntroVisuals();

    // 1. Reveal snowy forest
    later(() => {
      if (introDark) introDark.classList.add('clear');
      if (whisper) whisper.classList.add('show');
    }, 120);

    // 2. "WAIT… IS THAT YOU?" + STH peeks out
    later(() => {
      if (title1) title1.classList.add('show');
      if (peeker) peeker.classList.add('peek');
      window.STH.audio.play('peek');
    }, 620);

    // 3. "MONKEY HAS ENTERED THE BUILDING."
    later(() => {
      if (title2) title2.classList.add('show');
      window.STH.audio.play('chime');
    }, 1450);

    // 4. Launch fast sprint from left
    later(() => {
      if (peeker) {
        peeker.classList.remove('peek');
        peeker.classList.add('hide');
      }

      if (runner) {
        runner.classList.remove('running');
        void runner.offsetWidth;
        runner.classList.add('running');
      }

      window.STH.audio.play('steps');
      later(() => window.STH.audio.play('steps'), 420);
      later(() => window.STH.audio.play('steps'), 860);

      // Kick up lively snow dust behind STH on every stride
      let ticks = 0;
      dustTimer = setInterval(() => {
        ticks += 1;
        const rRect = runner.getBoundingClientRect();
        const sRect = sceneEl.getBoundingClientRect();
        const x = rRect.left - sRect.left + rRect.width * 0.25;
        const y = rRect.bottom - sRect.top - 16;
        if (x > -10 && x < sRect.width + 10) {
          window.STH.app.spawnDust(fxLayer, x, y, 4);
        }
        if (ticks >= 16) {
          clearInterval(dustTimer);
          dustTimer = null;
        }
      }, 85);

      // Right as STH reaches center screen (~460ms into sprint), snatch the gift with sparkle!
      later(() => {
        if (giftBox) {
          const gRect = giftBox.getBoundingClientRect();
          const sRect = sceneEl.getBoundingClientRect();
          giftBox.classList.add('snatched');
          window.STH.audio.play('snatch');
          window.STH.app.spawnImpactBurst(
            fxLayer,
            gRect.left - sRect.left + gRect.width / 2,
            gRect.top - sRect.top + gRect.height / 2
          );
          window.STH.app.shakeScreen(sceneEl);
        }
      }, 460);
    }, 2400);

    // 5. Show CTA buttons right after she zooms off screen
    later(() => {
      if (actions) actions.classList.add('show');
    }, 3750);
  }

  if (fairyLights) {
    fairyLights.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      window.STH.audio.play('light');
      fairyLights.classList.add('flash');
      setTimeout(() => fairyLights.classList.remove('flash'), 260);
    });
  }

  if (leftTree) {
    leftTree.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      window.STH.audio.play('peek');
      leftTree.classList.remove('shake');
      void leftTree.offsetWidth;
      leftTree.classList.add('shake');
      const rect = leftTree.getBoundingClientRect();
      window.STH.app.spawnDust(fxLayer, rect.right - 20, rect.top + 80, 5);
    });
  }

  if (introBanana) {
    introBanana.addEventListener('click', () => {
      window.STH.app.collectBanana('intro', introBanana);
    });
  }

  if (catchBtn) {
    catchBtn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      window.STH.audio.play('chime');
      window.STH.app.goToScene('ch-1', true);
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      runIntroSequence();
    });
  }

  window.STH.app.onExperienceStart(() => {
    runIntroSequence();
  });

  window.STH.app.onSceneLeave('ch-0', () => {
    clearAllTimers();
  });
})();