window.STH = window.STH || {};

window.STH.app = (function () {
  const SCENE_ORDER = ['ch-0', 'ch-1', 'ch-2', 'ch-3', 'ch-4', 'ch-5', 'ch-6', 'ch-7', 'ch-8'];
  const collectedBananas = new Set();
  const TOTAL_BANANAS = 8;

  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let experienceStarted = false;
  let currentSceneId = 'ch-0';
  let transitioning = false;

  const startListeners = [];
  const enterListeners = {};
  const leaveListeners = {};

  const PRELOAD_IMAGES = [
    'assets/forest.jpg?v=9',
    'assets/sth-peek.png?v=9',
    'assets/sth-run.png?v=9',
    'assets/village.jpg?v=9',
    'assets/sth-walk.png?v=9',
    'assets/sth-trip.png?v=9',
    'assets/sth-bonk.png?v=9',
    'assets/sth-shy.png?v=9',
    'assets/bathroom.jpg?v=14',
    'assets/sth-robe.png?v=14',
    'assets/sth-slip.png?v=15',
    'assets/sth-splat.png?v=15',
    'assets/bedroom.jpg?v=17',
    'assets/sth-sleep.png?v=17',
    'assets/sth-blinded.png?v=18',
    'assets/sth-grumpy.png?v=17',
    'assets/sth-throw.png?v=18',
    'assets/sth-burrito.png?v=17',
    'assets/sth-burrito-hide.png?v=19',
    'assets/swiss-day.jpg?v=20',
    'assets/swiss-sunset.jpg?v=20',
    'assets/swiss-night.jpg?v=20',
    'assets/sth-swiss-awe.png?v=20',
    'assets/sth-swiss-twirl.png?v=20',
    'assets/sth-swiss-snow.png?v=20',
    'assets/sth-swiss-camera.png?v=20',
    'assets/sth-swiss-cocoa.png?v=20',
    'assets/sth-swiss-yawn.png?v=20',
    'assets/sth-swiss-nap.png?v=20',
    'assets/mall.jpg?v=22',
    'assets/mall-boutique.jpg?v=23',
    'assets/mall-cafe.jpg?v=23',
    'assets/sth-shop-ready.png?v=22',
    'assets/sth-shop-stars.png?v=22',
    'assets/sth-shop-swipe.png?v=22',
    'assets/sth-shop-bags.png?v=22',
    'assets/sth-shop-buried.png?v=22',
    'assets/sth-shop-broke.png?v=22',
    'assets/sth-shop-proud.png?v=22',
    'assets/sth-shop-glam.png?v=23',
    'assets/sth-shop-cozy.png?v=23',
    'assets/sth-shop-vip.png?v=23'
  ];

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
  const drawerButtons = document.querySelectorAll('#drawer-list button');

  loaderScreen.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  function setBtnIcon(btn, iconName) {
    if (btn && window.STH.icons) {
      btn.innerHTML = `<i data-icon="${iconName}">${window.STH.icons.get(iconName)}</i>`;
    }
  }

  function preloadSingleImage(url) {
    return new Promise((resolve) => {
      const img = new Image();
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      setTimeout(done, 8500);
      img.onload = () => {
        if (img.decode) img.decode().then(done).catch(done);
        else done();
      };
      img.onerror = done;
      img.src = url;
    });
  }

  function setLoaderProgress(pct, statusText) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    loaderFill.style.width = `${clamped}%`;
    loaderPercent.textContent = `${clamped}%`;
    if (loaderRing) {
      const circumference = 289;
      loaderRing.style.strokeDashoffset = circumference - (clamped / 100) * circumference;
    }
    if (statusText) loaderStatus.textContent = statusText;
  }

  async function runPreloader() {
    let loadedImages = 0;
    const imgStatusNames = [
      'Loading snowy forest...',
      'Waking STH up (5 more minutes)...',
      'Packing stolen Christmas gift...',
      'Decorating Christmas village...',
      'Hiding stationary objects...',
      'Tuning cartoon bonk physics...',
      'Hiding golden bananas...',
      'Polishing STH glasses...',
      'Filling the 3-hour luxury shower...',
      'Preparing fluffy bathrobe...',
      'Waxing the slippery bathroom floor...',
      'Balancing the rubber ducky...',
      'Fluffing Christmas pillows...',
      'Checking if STH is still asleep...',
      'Testing blinding morning sunlight...',
      'Setting backup alarm clocks...',
      'Practicing alarm throw form...',
      'Rolling the Blanket Burrito...',
      'Reinforcing the turtle cocoon...',
      'Booking flights to Switzerland...',
      'Painting golden alpine sunset...',
      'Turning on the Northern Lights...',
      'Warming Swiss hot chocolate...',
      'Lighting up the Grand Mall...',
      'Opening the Designer Boutique...',
      'Baking Parisian holiday macarons...',
      'Polishing STH’s VIP credit cards...',
      'Hanging luxury try-on coats...'
    ];

    setLoaderProgress(5, 'Preparing STH Christmas world...');

    await Promise.all(
      PRELOAD_IMAGES.map((url, idx) =>
        preloadSingleImage(url).then(() => {
          loadedImages += 1;
          const pct = 5 + (loadedImages / PRELOAD_IMAGES.length) * 65;
          setLoaderProgress(pct, imgStatusNames[idx % imgStatusNames.length]);
        })
      )
    );
    if (chipArt) chipArt.classList.add('done');

    setLoaderProgress(76, 'Loading festive & Myanmar fonts...');
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 2500))
      ]);
    }
    if (chipFonts) chipFonts.classList.add('done');
    setLoaderProgress(85, 'Warming up 3D Hair Salon engine...');

    await new Promise((r) => setTimeout(r, 180));
    if (typeof window.STH.warmup3D === 'function') {
      try { window.STH.warmup3D(); } catch (e) {}
    }
    if (chip3D) chip3D.classList.add('done');

    setLoaderProgress(100, 'Everything is loaded & ready.');
    if (loaderGlobe) loaderGlobe.classList.add('complete');
    loaderEnterBtn.classList.add('ready');
    loaderSoundNote.classList.add('ready');
  }

  loaderEnterBtn.addEventListener('click', () => {
    if (experienceStarted) return;
    experienceStarted = true;

    window.STH.audio.unlock();
    updateAudioIcon();
    window.STH.audio.play('chime');

    document.body.classList.remove('is-loading');
    appStage.classList.remove('stage-hidden');
    activateSceneImmediate('ch-0');

    loaderEnterBtn.disabled = true;
    loaderScreen.classList.add('done');
    setTimeout(() => { loaderScreen.style.display = 'none'; }, 620);

    startListeners.forEach((fn) => fn());
  });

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

  function goToScene(sectionId, withWipe = true) {
    const target = document.getElementById(sectionId);
    if (!target || transitioning) return;
    if (sectionId === currentSceneId) return;

    if (!withWipe || reducedMotion) {
      activateSceneImmediate(sectionId);
      return;
    }

    transitioning = true;
    snowWipe.classList.add('active');
    setTimeout(() => {
      activateSceneImmediate(sectionId);
      setTimeout(() => {
        snowWipe.classList.remove('active');
        transitioning = false;
      }, 150);
    }, 360);
  }

  function goBack() {
    const idx = SCENE_ORDER.indexOf(currentSceneId);
    if (idx > 0) {
      window.STH.audio.play('chime');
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
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let animId = null;

  function resizeSnow() {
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
    if (!animId && !reducedMotion) animId = requestAnimationFrame(drawSnow);
  }

  function updateAudioIcon() {
    setBtnIcon(audioBtn, window.STH.audio.isEnabled() ? 'soundOn' : 'soundOff');
  }

  function updateMotionIcon() {
    setBtnIcon(motionBtn, reducedMotion ? 'pause' : 'sparkles');
  }

  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  }

  audioBtn.addEventListener('click', () => {
    window.STH.audio.toggle();
    updateAudioIcon();
  });

  motionBtn.addEventListener('click', () => {
    reducedMotion = !reducedMotion;
    document.body.classList.toggle('reduced-motion', reducedMotion);
    updateMotionIcon();
    if (reducedMotion) ctx.clearRect(0, 0, canvas.width, canvas.height);
    else startSnow();
  });

  menuBtn.addEventListener('click', () => setDrawer(true));
  backdrop.addEventListener('click', () => setDrawer(false));

  drawerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      setDrawer(false);
      goToScene(targetId, true);
    });
  });

  function collectBanana(id, btnEl) {
    if (collectedBananas.has(id)) return;
    collectedBananas.add(id);
    if (btnEl) btnEl.classList.add('collected');
    bananaCount.textContent = `${collectedBananas.size}/${TOTAL_BANANAS}`;
    bananaPill.classList.add('pop');
    setTimeout(() => bananaPill.classList.remove('pop'), 350);
    window.STH.audio.play('banana');
  }

  function shakeScreen(targetEl) {
    if (!targetEl || reducedMotion) return;
    targetEl.classList.remove('shaking');
    void targetEl.offsetWidth;
    targetEl.classList.add('shaking');
    setTimeout(() => targetEl.classList.remove('shaking'), 380);
  }

  if (reducedMotion) document.body.classList.add('reduced-motion');
  updateAudioIcon();
  updateMotionIcon();
  resizeSnow();
  startSnow();
  window.addEventListener('resize', resizeSnow);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startSnow();
  });

  window.addEventListener('DOMContentLoaded', () => runPreloader());
  if (document.readyState !== 'loading') setTimeout(runPreloader, 50);

  return {
    collectBanana,
    shakeScreen,
    goToScene,
    goBack,
    updateAudioIcon,
    onExperienceStart,
    onSceneEnter,
    onSceneLeave,
    spawnDust,
    spawnImpactBurst,
    lockIntroScroll: () => {},
    unlockIntroScroll: () => {}
  };
})();