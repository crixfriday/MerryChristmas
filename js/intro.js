(function () {
  const introScene = document.getElementById('ch-0');
  const fxLayer = document.getElementById('intro-fx-layer');
  const forestBgImg = document.getElementById('forest-bg-img');
  const peekImg = document.getElementById('sth-peek-img');
  const runImg = document.getElementById('sth-run-img');

  const darkCurtain = document.getElementById('intro-dark');
  const whisper = document.getElementById('sound-whisper');
  const line1 = document.getElementById('intro-title-1');
  const line2 = document.getElementById('intro-title-2');
  const actions = document.getElementById('intro-actions');
  const peeker = document.getElementById('sth-peeker');
  const runner = document.getElementById('sth-runner');
  const giftBox = document.getElementById('gift-box');
  const catchBtn = document.getElementById('catch-btn');
  const replayBtn = document.getElementById('replay-btn');
  const fairyLights = document.getElementById('fairy-lights');
  const leftTree = document.getElementById('left-tree');
  const introBanana = document.getElementById('intro-banana');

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

  bindImage(forestBgImg, () => {
    forestBgImg.classList.add('loaded');
    introScene.classList.add('has-forest-photo');
  });

  bindImage(peekImg, () => peeker.classList.add('img-loaded'));
  bindImage(runImg, () => runner.classList.add('img-loaded'));

  let timers = [];
  let dustTimer = null;
  let sequenceFinished = false;

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (dustTimer) {
      clearInterval(dustTimer);
      dustTimer = null;
    }
  }

  function schedule(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function startRunDustTrail() {
    let steps = 0;
    dustTimer = setInterval(() => {
      steps += 1;
      const rect = runner.getBoundingClientRect();
      const sceneRect = introScene.getBoundingClientRect();
      const x = rect.left - sceneRect.left + 45;
      const y = rect.bottom - sceneRect.top - 22;
      window.STH.app.spawnDust(fxLayer, x, y, 2);

      if (steps >= 9) {
        clearInterval(dustTimer);
        dustTimer = null;
      }
    }, 140);
  }

  function resetIntro() {
    clearTimers();
    sequenceFinished = false;

    introScene.classList.remove('chasing');
    darkCurtain.classList.remove('clear');
    whisper.classList.remove('show');
    line1.classList.remove('show');
    line2.classList.remove('show');
    actions.classList.remove('show');
    peeker.classList.remove('show', 'wave');
    giftBox.classList.remove('stolen');
    runner.classList.remove('sprint');
    void runner.offsetWidth;
  }

  function playIntroSequence() {
    resetIntro();

    // Beat 1: Dark curtain opens into snowy forest
    schedule(() => {
      darkCurtain.classList.add('clear');
      whisper.classList.add('show');
    }, 250);

    // Beat 2: STH peeks from left tree & waves excitedly
    schedule(() => {
      peeker.classList.add('show');
      window.STH.audio.play('peek');
    }, 1100);

    schedule(() => {
      peeker.classList.add('wave');
    }, 1650);

    // Beat 3: STH ducks back + First line
    schedule(() => {
      peeker.classList.remove('show', 'wave');
      line1.classList.add('show');
      whisper.classList.remove('show');
    }, 2750);

    // Beat 4: Second line appears
    schedule(() => {
      line2.classList.add('show');
    }, 3750);

    // Beat 5: STH steals gift & sprints with snow puffs!
    schedule(() => {
      const gRect = giftBox.getBoundingClientRect();
      const sRect = introScene.getBoundingClientRect();
      window.STH.app.spawnImpactBurst(
        fxLayer,
        gRect.left - sRect.left + 20,
        gRect.top - sRect.top + 20
      );
      giftBox.classList.add('stolen');
      runner.classList.add('sprint');
      window.STH.audio.play('snatch');
      window.STH.audio.play('steps');
      window.STH.app.shakeScreen();
      startRunDustTrail();
    }, 4600);

    // Beat 6: Big CTA Button appears
    schedule(() => {
      actions.classList.add('show');
      sequenceFinished = true;
    }, 5650);
  }

  // CTA: Catch That Little Idiot -> Chase into Chapter 1
  catchBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    window.STH.audio.play('steps');

    introScene.classList.add('chasing');
    setTimeout(() => {
      window.STH.app.goToScene('ch-1', true);
      setTimeout(() => introScene.classList.remove('chasing'), 600);
    }, 650);
  });

  // Replay Intro
  replayBtn.addEventListener('click', () => {
    window.STH.audio.play('chime');
    playIntroSequence();
  });

  // Tap Fairy Lights
  fairyLights.addEventListener('click', () => {
    window.STH.audio.play('light');
    fairyLights.classList.add('flash');
    setTimeout(() => fairyLights.classList.remove('flash'), 350);
  });

  // Tap Left Tree after intro for a bonus mini-peek
  leftTree.addEventListener('click', () => {
    if (!sequenceFinished) return;
    window.STH.audio.play('peek');
    peeker.classList.add('show', 'wave');
    setTimeout(() => peeker.classList.remove('show', 'wave'), 1350);
  });

  // Hidden Banana #1
  introBanana.addEventListener('click', () => {
    window.STH.app.collectBanana('intro', introBanana);
  });

  // Wait until preloader finishes & user taps OPEN CHRISTMAS GIFT!
  window.STH.app.onExperienceStart(() => {
    playIntroSequence();
  });
})();