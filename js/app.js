window.STH = window.STH || {};

// Prevent Safari restoring an old mid-page scroll BEFORE the loader
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

window.STH.app = (function () {
  const collectedBananas = new Set();
  const TOTAL_BANANAS = 8;
  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let experienceStarted = false;
  let introUnlocked = false;
  const startListeners = [];

  // Master Asset List (Ch 2 is now live 3D WebGL — fast load!)
  const PRELOAD_IMAGES = [
    'assets/forest.jpg?v=9',
    'assets/sth-peek.png?v=9',
    'assets/sth-run.png?v=9',
    'assets/village.jpg?v=9',
    'assets/sth-walk.png?v=9',
    'assets/sth-trip.png?v=9',
    'assets/sth-bonk.png?v=9',
    'assets/sth-shy.png?v=9'
  ];

  const LOADING_MESSAGES = [
    'Waking STH up (5 more minutes)...',
    'Checking if she is still in the shower...',
    'Hiding stationary objects...',
    'Building the 3D Hair Salon Studio...',
    'Almost ready! 🐵🎄'
  ];

  // --- Preloader Engine ---
  const loaderScreen = document.getElementById('loader-screen');
  const loaderFill = document.getElementById('loader-bar-fill');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderStatus = document.getElementById('loader-status');
  const loaderEnterBtn = document.getElementById('loader-enter-btn');
  const loaderSoundNote = document.getElementById('loader-sound-note');

  function preloadSingleImage(url) {
    return new Promise((resolve) => {
      const img = new Image();
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      setTimeout(done, 7000);
      img.onload = () => {
        if (img.decode) {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = done;
      img.src = url;
    });
  }

  function runPreloader() {
    const totalTasks = PRELOAD_IMAGES.length + 1;
    let finished = 0;

    function updateProgress() {
      finished += 1;
      const pct = Math.min(100, Math.round((finished / totalTasks) * 100));
      loaderFill.style.width = `${pct}%`;
      loaderPercent.textContent = `${pct}%`;

      const msgIndex = Math.min(
        LOADING_MESSAGES.length - 1,
        Math.floor((pct / 100) * LOADING_MESSAGES.length)
      );
      loaderStatus.textContent = LOADING_MESSAGES[msgIndex];

      if (finished >= totalTasks) {
        loaderStatus.textContent = 'Everything is loaded & ready! ✨';
        loaderEnterBtn.classList.add('ready');
        loaderSoundNote.classList.add('ready');
      }
    }

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 2500))
      ]).then(updateProgress);
    } else {
      updateProgress();
    }

    PRELOAD_IMAGES.forEach((url) => {
      preloadSingleImage(url).then(updateProgress);
    });
  }

  function lockIntroScroll() {
    introUnlocked = false;
    window.scrollTo(0, 0);
    document.body.classList.add('intro-locked');
  }

  function unlockIntroScroll() {
    introUnlocked = true;
    document.body.classList.remove('intro-locked');
  }

  // Only reset to Chapter 0 ONCE when user taps OPEN GIFT on the Loading Screen!
  loaderEnterBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    updateAudioIcon();
    window.STH.audio.play('chime');

    window.scrollTo(0, 0);
    document.body.classList.remove('is-loading');
    if (!introUnlocked) {
      document.body.classList.add('intro-locked');
    }
    loaderScreen.classList.add('done');

    experienceStarted = true;
    startListeners.forEach((fn) => fn());
  });

  function onExperienceStart(fn) {
    if (experienceStarted) {
      fn();
    } else {
      startListeners.push(fn);
    }
  }

  // --- Reusable Cartoon FX Spawners ---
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

    const icons = ['⭐', '✨', '💫', '⭐', '💥'];
    icons.forEach((icon, i) => {
      const angle = (Math.PI * 2 * i) / icons.length + (Math.random() * 0.4 - 0.2);
      const dist = 48 + Math.random() * 34;
      const star = document.createElement('span');
      star.className = 'fx-star';
      star.textContent = icon;
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      star.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      star.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      container.appendChild(star);
      setTimeout(() => star.remove(), 800);
    });
  }

  // --- Snow Canvas ---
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
    if (!animId && !reducedMotion) {
      animId = requestAnimationFrame(drawSnow);
    }
  }

  // --- HUD & Drawer Controls ---
  const audioBtn = document.getElementById('audio-btn');
  const motionBtn = document.getElementById('motion-btn');
  const menuBtn = document.getElementById('menu-btn');
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const chapterLabel = document.getElementById('chapter-label');
  const bananaCount = document.getElementById('banana-count');
  const bananaPill = document.getElementById('banana-pill');
  const snowWipe = document.getElementById('snow-wipe');

  function updateAudioIcon() {
    audioBtn.textContent = window.STH.audio.isEnabled() ? '🔊' : '🔇';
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
    motionBtn.textContent = reducedMotion ? '⏸️' : '✨';
    if (reducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      startSnow();
    }
  });

  menuBtn.addEventListener('click', () => setDrawer(true));
  backdrop.addEventListener('click', () => setDrawer(false));

  document.querySelectorAll('#drawer-list button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      setDrawer(false);
      if (targetId !== 'ch-0') unlockIntroScroll();
      goToScene(targetId, true);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const label = entry.target.getAttribute('data-chapter');
          if (label) chapterLabel.textContent = label;
        }
      });
    },
    { threshold: 0.45 }
  );

  document.querySelectorAll('.scene').forEach((sec) => observer.observe(sec));

  function collectBanana(id, btnEl) {
    if (collectedBananas.has(id)) return;
    collectedBananas.add(id);
    if (btnEl) btnEl.classList.add('collected');
    bananaCount.textContent = `${collectedBananas.size}/${TOTAL_BANANAS}`;
    bananaPill.classList.add('pop');
    setTimeout(() => bananaPill.classList.remove('pop'), 350);
    window.STH.audio.play('banana');
  }

  // Safe local shake — shakes ONLY the given stage element, NEVER the whole page!
  function shakeScreen(targetEl) {
    if (!targetEl || reducedMotion) return;
    targetEl.classList.remove('shaking');
    void targetEl.offsetWidth;
    targetEl.classList.add('shaking');
    setTimeout(() => targetEl.classList.remove('shaking'), 380);
  }

  function goToScene(sectionId, withWipe = true) {
    const target = document.getElementById(sectionId);
    if (!target) return;

    if (!withWipe || reducedMotion) {
      target.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    snowWipe.classList.add('active');
    setTimeout(() => {
      target.scrollIntoView({ behavior: 'auto' });
      setTimeout(() => snowWipe.classList.remove('active'), 180);
    }, 420);
  }

  if (reducedMotion) {
    document.body.classList.add('reduced-motion');
    motionBtn.textContent = '⏸️';
  }
  resizeSnow();
  startSnow();
  runPreloader();
  window.addEventListener('resize', resizeSnow);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startSnow();
  });

  return {
    collectBanana,
    shakeScreen,
    goToScene,
    updateAudioIcon,
    onExperienceStart,
    spawnDust,
    spawnImpactBurst,
    lockIntroScroll,
    unlockIntroScroll
  };
})();