/* ==========================================
   CHAPTER 0 — THE CINEMATIC INTRO (v29 FIXED)
   Full Peek -> Gift Snatch -> Running Sprint + Sound + Dust
   ========================================== */
(function () {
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

    // 1. Fade in snowy forest
    later(() => {
      if (introDark) introDark.classList.add('clear');
      if (whisper) whisper.classList.add('show');
    }, 120);

    // 2. "WAIT… IS THAT YOU?" + STH peeks out
    later(() => {
      if (title1) title1.classList.add('show');
      if (peeker) peeker.classList.add('peek');
      window.STH.audio.play('peek');
    }, 650);

    // 3. "MONKEY HAS ENTERED THE BUILDING."
    later(() => {
      if (title2) title2.classList.add('show');
      window.STH.audio.play('chime');
    }, 1550);

    // 4. Snatch the gift & sprint across the snow with footsteps + snow dust!
    later(() => {
      if (peeker) {
        peeker.classList.remove('peek');
        peeker.classList.add('hide');
      }
      if (giftBox) giftBox.classList.add('snatched');
      window.STH.audio.play('snatch');

      if (runner) {
        runner.classList.remove('running');
        void runner.offsetWidth;
        runner.classList.add('running');
      }

      window.STH.audio.play('steps');
      later(() => window.STH.audio.play('steps'), 540);
      later(() => window.STH.audio.play('steps'), 1080);

      // Trail snow dust behind STH while she runs
      let stepCount = 0;
      dustTimer = setInterval(() => {
        stepCount += 1;
        const rect = runner.getBoundingClientRect();
        const x = rect.left + rect.width * 0.3;
        const y = rect.bottom - 18;
        if (x > 0 && x < window.innerWidth) {
          window.STH.app.spawnDust(fxLayer, x, y, 3);
        }
        if (stepCount >= 14) {
          clearInterval(dustTimer);
          dustTimer = null;
        }
      }, 120);
    }, 2650);

    // 5. Show "CATCH THAT LITTLE IDIOT" button
    later(() => {
      if (actions) actions.classList.add('show');
    }, 4300);
  }

  // Interactive Props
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