window.STH = window.STH || {};

window.STH.app = (function () {
  const collectedBananas = new Set();
  const TOTAL_BANANAS = 8;
  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Snow Canvas ---
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let animId = null;

  function resizeSnow() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(75, Math.floor(window.innerWidth / 6));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 1.1 + 0.4,
      speedX: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.55 + 0.25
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
  const appStage = document.getElementById('app-stage');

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
      goToScene(targetId, true);
    });
  });

  // --- Track Current Chapter on Scroll ---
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

  // --- Shared Helpers ---
  function collectBanana(id, btnEl) {
    if (collectedBananas.has(id)) return;
    collectedBananas.add(id);
    if (btnEl) btnEl.classList.add('collected');
    bananaCount.textContent = `${collectedBananas.size}/${TOTAL_BANANAS}`;
    bananaPill.classList.add('pop');
    setTimeout(() => bananaPill.classList.remove('pop'), 350);
    window.STH.audio.play('banana');
  }

  function shakeScreen() {
    appStage.classList.remove('shaking');
    void appStage.offsetWidth;
    appStage.classList.add('shaking');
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

  // Init
  if (reducedMotion) {
    document.body.classList.add('reduced-motion');
    motionBtn.textContent = '⏸️';
  }
  resizeSnow();
  startSnow();
  window.addEventListener('resize', resizeSnow);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startSnow();
  });

  return {
    collectBanana,
    shakeScreen,
    goToScene,
    updateAudioIcon
  };
})();