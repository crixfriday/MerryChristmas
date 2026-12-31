window.STH = window.STH || {};

window.STH.app = (function () {
  const SCENE_ORDER = ['ch-0', 'ch-1', 'ch-2', 'ch-3', 'ch-4', 'ch-5', 'ch-6', 'ch-7', 'ch-8'];
  const BG_QUEUE_ORDER = ['ch-1', 'ch-2', 'ch-3', 'ch-4', 'ch-5', 'ch-6', 'ch-7', 'ch-8'];
  const collectedBananas = new Set();
  const BANANA_SAVE_KEY = 'sth_story_bananas_v1';
  const BANANA_BTN_IDS = {
    intro: 'intro-banana',
    ch1: 'ch1-banana',
    ch2: 'ch2-banana',
    ch3: 'ch3-banana',
    ch4: 'ch4-banana',
    ch5: 'ch5-banana',
    ch6: 'ch6-banana',
    ch7: 'ch7-banana'
  };
  const TOTAL_BANANAS = 8;

  let reducedMotion = false;
  try {
    reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (_) {}
  let experienceStarted = false;
  let preloaderStarted = false;
  let currentSceneId = 'ch-0';
  let transitioning = false;
  let didWarmup3D = false;

  const startListeners = [];
  const enterListeners = {};
  const leaveListeners = {};

  // Smart Chapter Asset Loader State
  const loadedChapters = new Set();
  const chapterPromises = {};
  let bgQueueStarted = false;
  let priorityActive = false;

  const appStage = document.getElementById('app-stage');
  const loaderScreen = document.getElementById('loader-screen');
  const loaderGlobe = document.getElementById('loader-globe');
  const loaderRing = document.getElementById('loader-ring-fill');
  const loaderFill = document.getElementById('loader-bar-fill');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderStatus = document.getElementById('loader-status');
  const loaderEnterBtn = document.getElementById('loader-enter-btn');
  const loaderSoundNote = document.getElementById('loader-sound-note');

  const chipArt = document.getElementById('task-art');
  const chipFonts = document.getElementById('task-fonts');
  const chip3D = document.getElementById('task-3d');

  const backBtn = document.getElementById('back-btn');
  const audioBtn = document.getElementById('audio-btn');
  const motionBtn = document.getElementById('motion-btn');
  const menuBtn = document.getElementById('menu-btn');
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const chapterLabel = document.getElementById('chapter-label');
  const bananaCount = document.getElementById('banana-count');
  const bananaPill = document.getElementById('banana-pill');
  const snowWipe = document.getElementById('snow-wipe');
  const wipeLoader = document.getElementById('wipe-loader');
  const wipeLoaderText = document.getElementById('wipe-loader-text');
  const drawerButtons = document.querySelectorAll('#drawer-list button');

  if (loaderScreen) {
    loaderScreen.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  function setBtnIcon(btn, iconName) {
    if (btn && window.STH.icons && typeof window.STH.icons.get === 'function') {
      btn.innerHTML = `<i data-icon="${iconName}">${window.STH.icons.get(iconName)}</i>`;
    }
  }

  // ==========================================
  // SMART ON-DEMAND + BACKGROUND ASSET ENGINE
  // ==========================================
  function hydrateImageEl(img, shouldDecode) {
    return new Promise((resolve) => {
      if (!img) { resolve(); return; }

      const targetSrc = img.getAttribute('data-src');
      if (!targetSrc && img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };

      const safetyTimer = setTimeout(done, 10000);
      const finish = () => {
        clearTimeout(safetyTimer);
        if (shouldDecode && img.decode) {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };

      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', () => { clearTimeout(safetyTimer); done(); }, { once: true });

      img.decoding = 'async';
      if (targetSrc) {
        img.src = targetSrc;
        img.removeAttribute('data-src');
      } else if (img.complete) {
        finish();
      }
    });
  }

  function warmup3DOnce() {
    if (didWarmup3D) return;
    didWarmup3D = true;
    if (typeof window.STH.warmup3D === 'function') {
      try { window.STH.warmup3D(); } catch (e) {}
    }
  }

  function loadChapterAssets(sceneId, opts = {}) {
    if (loadedChapters.has(sceneId)) return Promise.resolve();
    if (chapterPromises[sceneId]) return chapterPromises[sceneId];

    const section = document.getElementById(sceneId);
    if (!section) {
      loadedChapters.add(sceneId);
      return Promise.resolve();
    }

    const { concurrency = 2, decode = false, onProgress = null, pauseForPriority = false } = opts;
    const imgs = Array.from(section.querySelectorAll('img[data-src], img[src]')).filter(
      (img) => img.hasAttribute('data-src') || !(img.complete && img.naturalWidth > 0)
    );

    if (imgs.length === 0) {
      if (sceneId === 'ch-2') warmup3DOnce();
      loadedChapters.add(sceneId);
      return Promise.resolve();
    }

    let index = 0;
    let finished = 0;

    const waitIfPaused = () =>
      new Promise((resolve) => {
        if (!pauseForPriority || !priorityActive) { resolve(); return; }
        const check = setInterval(() => {
          if (!priorityActive) {
            clearInterval(check);
            resolve();
          }
        }, 120);
      });

    const worker = async () => {
      while (index < imgs.length) {
        await waitIfPaused();
        const myIndex = index++;
        if (myIndex >= imgs.length) break;
        await hydrateImageEl(imgs[myIndex], decode);
        finished += 1;
        if (onProgress) onProgress(finished, imgs.length);
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, imgs.length) }, () => worker());
    chapterPromises[sceneId] = Promise.all(workers).then(() => {
      if (sceneId === 'ch-2') warmup3DOnce();
      loadedChapters.add(sceneId);
      delete chapterPromises[sceneId];
    });

    return chapterPromises[sceneId];
  }

  // Quietly streams upcoming chapters in order while she plays
  async function startBackgroundQueue() {
    if (bgQueueStarted) return;
    bgQueueStarted = true;

    await new Promise((r) => setTimeout(r, 450));

    for (const sceneId of BG_QUEUE_ORDER) {
      if (loadedChapters.has(sceneId)) continue;

      while (priorityActive) {
        await new Promise((r) => setTimeout(r, 180));
      }

      if (sceneId === 'ch-2') {
        warmup3DOnce();
        loadedChapters.add('ch-2');
      } else {
        await loadChapterAssets(sceneId, {
          concurrency: 2,
          decode: false,
          pauseForPriority: true
        });
      }

      // Short breather so animations stay smooth at 60fps
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  // ==========================================
  // ULTRA-FAST STARTUP PRELOADER (CH 0 ONLY!)
  // ==========================================
  function setLoaderProgress(pct, statusText) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (loaderFill) loaderFill.style.width = `${clamped}%`;
    if (loaderPercent) loaderPercent.textContent = `${clamped}%`;
    if (loaderRing) {
      const circumference = 289;
      loaderRing.style.strokeDashoffset = circumference - (clamped / 100) * circumference;
    }
    if (statusText && loaderStatus) loaderStatus.textContent = statusText;
  }

  const loaderMessages = [
    'Hiding everything breakable... you are coming 🙈',
    'Cleaning your glasses so you can see your gift 👓',
    'Waking you up... still a blanket burrito 🌯',
    'Hiding your wallet before you see the mall 🛍️'
  ];
  let loaderTicker = null;
  let loaderStartedAt = 0;

  async function runPreloader() {
    if (preloaderStarted) return;
    preloaderStarted = true;
    // Rotate funny messages while the gift loads
    if (!loaderTicker) {
      let next = 0;
      loaderStartedAt = Date.now();
      if (loaderStatus) loaderStatus.textContent = loaderMessages[0];
      loaderTicker = setInterval(() => {
        next = (next + 1) % loaderMessages.length;
        if (loaderStatus) loaderStatus.textContent = loaderMessages[next];
      }, 1600);
    }

    setLoaderProgress(12);

    await loadChapterAssets('ch-0', {
      concurrency: 3,
      decode: true,
      onProgress: (done, total) => {
        const pct = 12 + (done / total) * 63;
        setLoaderProgress(pct);
      }
    });
    if (chipArt) chipArt.classList.add('done');

    setLoaderProgress(82);
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 1200))
      ]);
    }
    if (chipFonts) chipFonts.classList.add('done');

    setLoaderProgress(94);
    await new Promise((r) => setTimeout(r, 120));
    if (chip3D) chip3D.classList.add('done');

    // Stay long enough for the messages to be read
    await new Promise((r) => setTimeout(r, Math.max(0, 6000 - (Date.now() - loaderStartedAt))));
    clearInterval(loaderTicker);
    setLoaderProgress(100, 'Your gift is ready! 🎄');
    if (loaderGlobe) loaderGlobe.classList.add('complete');
    if (loaderEnterBtn) loaderEnterBtn.classList.add('ready');
    if (loaderSoundNote) loaderSoundNote.classList.add('ready');
  }

  if (loaderEnterBtn) {
    loaderEnterBtn.addEventListener('click', () => {
      if (experienceStarted) return;
      experienceStarted = true;

      if (window.STH.audio) {
        if (typeof window.STH.audio.unlock === 'function') window.STH.audio.unlock();
        updateAudioIcon();
        if (typeof window.STH.audio.play === 'function') window.STH.audio.play('chime');
      }

      if (document.body) document.body.classList.remove('is-loading');
      if (appStage) appStage.classList.remove('stage-hidden');
      activateSceneImmediate('ch-0');

      loaderEnterBtn.disabled = true;
      if (loaderScreen) {
        loaderScreen.classList.add('done');
        setTimeout(() => { loaderScreen.style.display = 'none'; }, 620);
      }

      startListeners.forEach((fn) => fn());

      // Start quiet background loading for Chapters 1 -> 7 right away
      startBackgroundQueue();
    });
  }

  function onExperienceStart(fn) {
    if (experienceStarted) fn();
    else startListeners.push(fn);
  }

  function onSceneEnter(sceneId, fn) {
    if (!enterListeners[sceneId]) enterListeners[sceneId] = [];
    enterListeners[sceneId].push(fn);
  }

  function onSceneLeave(sceneId, fn) {
    if (!leaveListeners[sceneId]) leaveListeners[sceneId] = [];
    leaveListeners[sceneId].push(fn);
  }

  function updateHUDForScene(sceneId) {
    const el = document.getElementById(sceneId);
    const label = el ? el.getAttribute('data-chapter') : 'CH 0 · INTRO';
    if (label) chapterLabel.textContent = label;

    const idx = SCENE_ORDER.indexOf(sceneId);
    if (backBtn) backBtn.classList.toggle('hidden', idx <= 0);

    drawerButtons.forEach((btn) => {
      btn.classList.toggle('current', btn.getAttribute('data-target') === sceneId);
    });
  }

  function activateSceneImmediate(targetId) {
    const oldId = currentSceneId;
    if (oldId && oldId !== targetId && leaveListeners[oldId]) {
      leaveListeners[oldId].forEach((fn) => fn());
    }

    document.querySelectorAll('.scene').forEach((sec) => {
      sec.classList.toggle('active', sec.id === targetId);
    });

    currentSceneId = targetId;
    updateHUDForScene(targetId);

    if (enterListeners[targetId]) {
      enterListeners[targetId].forEach((fn) => fn());
    }
  }

  async function goToScene(sectionId, withWipe = true) {
    const target = document.getElementById(sectionId);
    if (!target || transitioning) return;
    if (sectionId === currentSceneId) return;

    transitioning = true;
    const needsLoad = !loadedChapters.has(sectionId);
    const showWipe = withWipe && !reducedMotion;

    if (showWipe || needsLoad) {
      snowWipe.classList.add('active');
    }

    // If she jumped ahead before background queue reached this chapter, load it at top priority!
    if (needsLoad) {
      priorityActive = true;
      const niceLabel = target.getAttribute('data-chapter') || 'CHAPTER';
      if (wipeLoader && wipeLoaderText) {
        wipeLoaderText.textContent = `Loading ${niceLabel}...`;
        wipeLoader.classList.add('show');
      }

      if (sectionId === 'ch-2') {
        warmup3DOnce();
        loadedChapters.add('ch-2');
      } else {
        await loadChapterAssets(sectionId, {
          concurrency: 4,
          decode: true,
          onProgress: (done, total) => {
            if (wipeLoaderText) {
              const pct = Math.round((done / total) * 100);
              wipeLoaderText.textContent = `Loading ${niceLabel}... ${pct}%`;
            }
          }
        });
      }

      priorityActive = false;
      if (wipeLoader) wipeLoader.classList.remove('show');
      activateSceneImmediate(sectionId);
      setTimeout(() => {
        snowWipe.classList.remove('active');
        transitioning = false;
      }, 160);
      return;
    }

    if (!showWipe) {
      activateSceneImmediate(sectionId);
      transitioning = false;
      return;
    }

    setTimeout(() => {
      activateSceneImmediate(sectionId);
      setTimeout(() => {
        if (snowWipe) snowWipe.classList.remove('active');
        transitioning = false;
      }, 150);
    }, 340);
  }

  function goBack() {
    const idx = SCENE_ORDER.indexOf(currentSceneId);
    if (idx > 0) {
      if (window.STH.audio && typeof window.STH.audio.play === 'function') {
        window.STH.audio.play('chime');
      }
      goToScene(SCENE_ORDER[idx - 1], true);
    }
  }

  if (backBtn) backBtn.addEventListener('click', goBack);

  function spawnDust(container, x, y, count = 3) {
    if (!container || reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'fx-dust';
      el.style.left = `${x + (Math.random() * 18 - 9)}px`;
      el.style.top = `${y + (Math.random() * 10 - 5)}px`;
      el.style.setProperty('--dx', `${-20 - Math.random() * 30}px`);
      el.style.setProperty('--dy', `${-10 - Math.random() * 24}px`);
      container.appendChild(el);
      setTimeout(() => el.remove(), 700);
    }
  }

  function spawnImpactBurst(container, x, y) {
    if (!container || reducedMotion) return;

    const ring = document.createElement('span');
    ring.className = 'fx-ring';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    container.appendChild(ring);
    setTimeout(() => ring.remove(), 500);

    const starSvg = window.STH.icons ? window.STH.icons.get('starBurst') : '';
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.4 - 0.2);
      const dist = 48 + Math.random() * 34;
      const star = document.createElement('span');
      star.className = 'fx-star';
      star.innerHTML = starSvg;
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      star.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      container.appendChild(star);
      setTimeout(() => star.remove(), 800);
    }
  }

  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  let flakes = [];
  let animId = null;

  function resizeSnow() {
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor(window.innerWidth / 6));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 1.1 + 0.4,
      speedX: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.5 + 0.22
    }));
  }

  function drawSnow() {
    if (!canvas || !ctx) {
      animId = null;
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (reducedMotion || document.hidden) {
      animId = null;
      return;
    }

    for (const f of flakes) {
      f.y += f.speedY;
      f.x += f.speedX;
      if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(234, 244, 244, ${f.alpha})`;
      ctx.fill();
    }
    animId = requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (canvas && ctx && !animId && !reducedMotion) animId = requestAnimationFrame(drawSnow);
  }

  function updateAudioIcon() {
    const enabled = !!(window.STH.audio && typeof window.STH.audio.isEnabled === 'function' && window.STH.audio.isEnabled());
    setBtnIcon(audioBtn, enabled ? 'soundOn' : 'soundOff');
  }

  function updateMotionIcon() {
    setBtnIcon(motionBtn, reducedMotion ? 'pause' : 'sparkles');
  }

  function setDrawer(open) {
    if (drawer) drawer.classList.toggle('open', open);
    if (backdrop) backdrop.classList.toggle('open', open);
  }

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      if (window.STH.audio && typeof window.STH.audio.toggle === 'function') {
        window.STH.audio.toggle();
      }
      updateAudioIcon();
    });
  }

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      reducedMotion = !reducedMotion;
      if (document.body) document.body.classList.toggle('reduced-motion', reducedMotion);
      updateMotionIcon();
      if (reducedMotion && canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      else startSnow();
    });
  }

  if (menuBtn) menuBtn.addEventListener('click', () => setDrawer(true));
  if (backdrop) backdrop.addEventListener('click', () => setDrawer(false));

  drawerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      setDrawer(false);
      goToScene(targetId, true);
    });
  });

  function persistBananas() {
    try {
      localStorage.setItem(BANANA_SAVE_KEY, JSON.stringify(Array.from(collectedBananas)));
    } catch (_) {}
  }

  function applyBananaUI() {
    if (bananaCount) bananaCount.textContent = `${collectedBananas.size}/${TOTAL_BANANAS}`;
    Object.keys(BANANA_BTN_IDS).forEach((id) => {
      if (collectedBananas.has(id)) {
        const el = document.getElementById(BANANA_BTN_IDS[id]);
        if (el) el.classList.add('collected');
      }
    });
  }

  function restoreBananas(ids) {
    if (!Array.isArray(ids)) return;
    let changed = false;
    ids.forEach((id) => {
      if (Object.prototype.hasOwnProperty.call(BANANA_BTN_IDS, id) && !collectedBananas.has(id)) {
        collectedBananas.add(id);
        changed = true;
      }
    });
    if (changed) {
      persistBananas();
      applyBananaUI();
    }
  }

  function getBananas() {
    return Array.from(collectedBananas);
  }

  function loadSavedBananas() {
    try {
      const raw = JSON.parse(localStorage.getItem(BANANA_SAVE_KEY) || '[]');
      if (Array.isArray(raw)) {
        raw.forEach((id) => {
          if (Object.prototype.hasOwnProperty.call(BANANA_BTN_IDS, id)) collectedBananas.add(id);
        });
      }
    } catch (_) {}
    applyBananaUI();
  }

  function collectBanana(id, btnEl) {
    if (collectedBananas.has(id)) return;
    collectedBananas.add(id);
    persistBananas();
    if (btnEl) btnEl.classList.add('collected');
    if (bananaCount) bananaCount.textContent = `${collectedBananas.size}/${TOTAL_BANANAS}`;
    if (bananaPill) {
      bananaPill.classList.add('pop');
      setTimeout(() => bananaPill.classList.remove('pop'), 350);
    }
    if (window.STH.audio && typeof window.STH.audio.play === 'function') {
      window.STH.audio.play('banana');
    }
    if (window.STHSiteCloud && typeof window.STHSiteCloud.markDirty === 'function') {
      window.STHSiteCloud.markDirty();
    }
  }

  function shakeScreen(targetEl) {
    if (!targetEl || reducedMotion) return;
    targetEl.classList.remove('shaking');
    void targetEl.offsetWidth;
    targetEl.classList.add('shaking');
    setTimeout(() => targetEl.classList.remove('shaking'), 380);
  }

  try {
    if (reducedMotion && document.body) document.body.classList.add('reduced-motion');
    loadSavedBananas();
    updateAudioIcon();
    updateMotionIcon();
    resizeSnow();
    startSnow();
  } catch (_) {}

  window.addEventListener('resize', resizeSnow);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startSnow();
  });

  // Drain any lifecycle registrations queued before app.js finished loading (e.g. after a retry)
  if (window.STH._appQueue) {
    const q = window.STH._appQueue;
    if (Array.isArray(q.start)) q.start.forEach((fn) => onExperienceStart(fn));
    if (Array.isArray(q.enter)) q.enter.forEach(([id, fn]) => onSceneEnter(id, fn));
    if (Array.isArray(q.leave)) q.leave.forEach(([id, fn]) => onSceneLeave(id, fn));
    q.start = [];
    q.enter = [];
    q.leave = [];
  }

  window.addEventListener('DOMContentLoaded', () => runPreloader());
  if (document.readyState !== 'loading') setTimeout(runPreloader, 50);

  return {
    collectBanana,
    getBananas,
    restoreBananas,
    shakeScreen,
    goToScene,
    goBack,
    updateAudioIcon,
    onExperienceStart,
    onSceneEnter,
    onSceneLeave,
    ensureChapterLoaded: loadChapterAssets,
    spawnDust,
    spawnImpactBurst,
    lockIntroScroll: () => {},
    unlockIntroScroll: () => {}
  };
})();