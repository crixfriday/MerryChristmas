/* ==========================================
   CHAPTER 8 — THE GRAND CHRISTMAS FINALE (v27 WEBP)
   3... 2... 1... BOOOOOOM! Countdown + Tap-Anywhere 60FPS Fireworks
   + Floating Sky Lanterns + Adventure Certificate + Keepsake Camera
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-8');
  const bgNight = document.getElementById('fin-night-img');
  const bgAurora = document.getElementById('fin-aurora-img');
  const flashEl = document.getElementById('ch8-flash');
  const canvas = document.getElementById('ch8-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch8-stage');

  const sthEl = document.getElementById('ch8-sth');
  const poseImgs = {
    count: document.getElementById('ch8-count-img'),
    jump: document.getElementById('ch8-jump-img'),
    awe: document.getElementById('ch8-awe-img'),
    sparkler: document.getElementById('ch8-sparkler-img'),
    lantern: document.getElementById('ch8-lantern-img'),
    heart: document.getElementById('ch8-heart-img')
  };

  const countdownEl = document.getElementById('ch8-countdown');
  const merryBannerEl = document.getElementById('ch8-merry-banner');
  const speechEl = document.getElementById('ch8-speech');
  const fwCountEl = document.getElementById('ch8-fw-count');

  const skyBtns = document.querySelectorAll('.fin-sky-btn');
  const finTabs = document.querySelectorAll('.fin-tab');
  const finPanels = document.querySelectorAll('.fin-tab-panel');
  const fwThemeBtns = document.querySelectorAll('[data-fw-theme]');
  const poseBtns = document.querySelectorAll('.fin-pose-btn');

  const actSalvoBtn = document.getElementById('ch8-act-salvo');
  const actLanternBtn = document.getElementById('ch8-act-lantern');
  const actSparklerBtn = document.getElementById('ch8-act-sparkler');
  const actCamBtn = document.getElementById('ch8-act-cam');
  const toggleAutoBtn = document.getElementById('ch8-toggle-auto');
  const toggleConfettiBtn = document.getElementById('ch8-toggle-confetti');
  const openTrophyCustomBtn = document.getElementById('ch8-open-trophy');

  const trophyBtn = document.getElementById('ch8-trophy-btn');
  const musicBtn = document.getElementById('ch8-music-btn');
  const quickSnapBtn = document.getElementById('ch8-quick-snap-btn');
  const boomBtn = document.getElementById('ch8-boom-btn');
  const restartBtn = document.getElementById('ch8-restart-btn');

  // Camera Mode UI
  const vfMetaEl = document.getElementById('ch8-vf-meta');
  const camPosePills = document.querySelectorAll('.fin-cam-pill');
  const shutterBtn = document.getElementById('ch8-shutter-btn');
  const camExitBtn = document.getElementById('ch8-cam-exit-btn');
  const camRandBtn = document.getElementById('ch8-cam-rand-btn');

  // Modals
  const trophyModal = document.getElementById('fin-trophy-modal');
  const bananaStatEl = document.getElementById('fin-banana-stat');
  const fwStatEl = document.getElementById('fin-fw-stat');
  const secretRankEl = document.getElementById('fin-secret-rank');
  const replayAllBtn = document.getElementById('fin-replay-all');
  const trophyCloseBtn = document.getElementById('fin-trophy-close');

  const photoModal = document.getElementById('fin-photo-modal');
  const photoBg = document.getElementById('fin-photo-bg');
  const photoSth = document.getElementById('fin-photo-sth');
  const photoBadge = document.getElementById('fin-photo-badge');
  const photoCaption = document.getElementById('fin-photo-caption');
  const photoSub = document.getElementById('fin-photo-sub');
  const photoSaveBtn = document.getElementById('fin-photo-save');
  const photoCloseBtn = document.getElementById('fin-photo-close');

  const SKIES = {
    night: { label: 'STARRY NIGHT', bg: 'assets/finale-night.webp?v=27', el: bgNight },
    aurora: { label: 'AURORA SKY', bg: 'assets/finale-aurora.webp?v=27', el: bgAurora }
  };

  const POSE_META = {
    count: { label: 'COUNTDOWN', caption: '3… 2… 1… Christmas Time!' },
    jump: { label: 'BOOOOM!', caption: 'Merry Christmas, STH!' },
    awe: { label: 'WONDER', caption: 'Fireworks Over the Plaza' },
    sparkler: { label: 'SPARKLER', caption: 'Shining Bright Tonight' },
    lantern: { label: 'LANTERN', caption: 'Wishes Floating Into the Sky' },
    heart: { label: 'HEART', caption: 'From Your Jungle CEO' }
  };

  const FW_PALETTES = {
    gold: ['#ffd966', '#fff5cc', '#ffae42', '#ffffff'],
    rainbow: ['#ffd966', '#6bb9e8', '#ff7eb6', '#72efdd', '#ff6b6b', '#b48cff'],
    heart: ['#ff6b8b', '#ffb3c6', '#ffd966', '#ffffff'],
    ice: ['#6bb9e8', '#bdf4ff', '#ffffff', '#a0c4ff']
  };

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgNight, () => bgNight.classList.add('loaded'));
  bindImage(bgAurora, () => bgAurora.classList.add('loaded'));
  Object.keys(poseImgs).forEach((k) => {
    bindImage(poseImgs[k], () => sthEl.classList.add(`${k}-loaded`));
  });

  // ==========================================
  // STATE
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let timers = [];

  let currentSky = 'night';
  let currentPose = 'count';
  let fwTheme = 'gold';
  let autoShow = false;
  let autoShowTimer = 0;
  let cameraMode = false;
  let finaleRunning = false;
  let musicPlaying = false;
  let totalFireworks = 0;
  let lastShot = { pose: 'jump', sky: 'aurora', caption: '', sub: '' };

  let W = 390;
  let H = 700;
  let rockets = [];
  let sparks = [];
  let lanterns = [];
  let confetti = [];
  let sparklerBits = [];

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function triggerFlash() {
    if (!flashEl) return;
    flashEl.classList.remove('boom');
    void flashEl.offsetWidth;
    flashEl.classList.add('boom');
  }

  function setSpeech(text) {
    speechEl.textContent = text;
    speechEl.classList.remove('pop');
    void speechEl.offsetWidth;
    speechEl.classList.add('pop');
    setTimeout(() => speechEl.classList.remove('pop'), 260);
  }

  function updateViewfinderHud() {
    if (!vfMetaEl) return;
    const s = (SKIES[currentSky] && SKIES[currentSky].label) || 'STARRY NIGHT';
    const p = (POSE_META[currentPose] && POSE_META[currentPose].label) || 'COUNTDOWN';
    vfMetaEl.textContent = `FINALE CAM • ${s} · ${p}`;
  }

  function setSky(skyKey, announce = false) {
    if (!SKIES[skyKey]) return;
    currentSky = skyKey;
    sceneEl.setAttribute('data-sky', skyKey);
    skyBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-fin-sky') === skyKey));
    updateViewfinderHud();

    if (announce) {
      window.STH.audio.play('wishChime');
      if (!cameraMode) {
        setSpeech(
          skyKey === 'aurora'
            ? 'Aurora Borealis & floating lanterns lit up the Christmas square!'
            : 'Clear midnight starry sky — tap anywhere up high to launch fireworks!'
        );
      }
    }
  }

  function setPose(poseName) {
    currentPose = poseName;
    sthEl.setAttribute('data-pose', poseName);
    poseBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-fin-pose') === poseName));
    camPosePills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-fin-cam-pose') === poseName));
    updateViewfinderHud();
  }

  function setCameraMode(on) {
    cameraMode = on;
    sceneEl.classList.toggle('cam-active', on);
    if (on) updateViewfinderHud();
  }

  function startSong() {
    if (musicPlaying) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    musicPlaying = true;
    if (musicBtn) musicBtn.classList.add('playing');
    window.STH.audio.startChristmasSong();
  }

  function stopSong() {
    musicPlaying = false;
    window.STH.audio.stopChristmasSong();
    if (musicBtn) musicBtn.classList.remove('playing');
  }

  // ==========================================
  // 60FPS FIREWORKS, SKY LANTERNS & CONFETTI ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function launchRocket(targetX, targetY, themeOverride = null) {
    const tx = typeof targetX === 'number' ? targetX : W * (0.16 + Math.random() * 0.68);
    const ty = typeof targetY === 'number' ? targetY : H * (0.14 + Math.random() * 0.28);
    const startX = W * (0.32 + Math.random() * 0.36);
    const startY = H * 0.66;
    const travelTime = 0.42 + Math.random() * 0.2;

    rockets.push({
      x: startX,
      y: startY,
      vx: (tx - startX) / travelTime,
      vy: (ty - startY) / travelTime,
      t: 0,
      dur: travelTime,
      theme: themeOverride || fwTheme,
      trail: []
    });

    totalFireworks += 1;
    if (fwCountEl) fwCountEl.textContent = `${totalFireworks} LAUNCHED`;
    window.STH.audio.play('fwLaunch');
  }

  function explodeFirework(x, y, theme) {
    const palette = FW_PALETTES[theme] || FW_PALETTES.gold;
    const isHeart = theme === 'heart';
    const count = isHeart ? 44 : 52;

    for (let i = 0; i < count; i++) {
      let vx, vy;
      if (isHeart) {
        const a = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const spd = 7.5 + Math.random() * 2.2;
        vx = hx * spd;
        vy = hy * spd;
      } else {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const ring = i % 3 === 0 ? 0.55 : 1;
        const spd = (95 + Math.random() * 145) * ring;
        vx = Math.cos(a) * spd;
        vy = Math.sin(a) * spd;
      }

      sparks.push({
        x,
        y,
        vx,
        vy,
        r: 1.8 + Math.random() * 2.4,
        color: palette[i % palette.length],
        life: 0.95 + Math.random() * 0.65,
        maxLife: 1.6,
        twinkle: Math.random() > 0.45
      });
    }

    window.STH.audio.play('fwBoom');
  }

  function releaseSkyLanterns(count = 5) {
    for (let i = 0; i < count; i++) {
      lanterns.push({
        x: W * (0.12 + Math.random() * 0.76),
        y: H * (0.64 + Math.random() * 0.16),
        vx: (Math.random() - 0.5) * 14,
        vy: -24 - Math.random() * 22,
        w: 12 + Math.random() * 8,
        h: 16 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        life: 6.5 + Math.random() * 3
      });
    }
  }

  function spawnGrandConfetti(count = 46) {
    const colors = ['#ffd966', '#6bb9e8', '#ff7eb6', '#ffffff', '#72efdd', '#ff6b6b'];
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: W * (0.1 + Math.random() * 0.8),
        y: H * 0.25 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 240,
        vy: -110 - Math.random() * 190,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 2.0 + Math.random() * 1.1,
        maxLife: 3.1
      });
    }
  }

  function updateCanvas(dt) {
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    // Auto fireworks show mode
    if (autoShow) {
      autoShowTimer -= dt;
      if (autoShowTimer <= 0) {
        launchRocket();
        autoShowTimer = 0.75 + Math.random() * 0.7;
      }
    }

    // Extra live sparks around STH's sparkler pose
    if (currentPose === 'sparkler' && Math.random() < 0.55) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 55;
      sparklerBits.push({
        x: W * 0.34 + (Math.random() - 0.5) * 14,
        y: H * 0.55 + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 15,
        r: 1.5 + Math.random() * 2,
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }

    // 1. Floating Golden Sky Lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.life -= dt;
      l.phase += dt * 2.1;
      l.x += (l.vx + Math.sin(l.phase) * 12) * dt;
      l.y += l.vy * dt;
      if (l.life <= 0 || l.y < -35) { lanterns.splice(i, 1); continue; }

      const alpha = Math.min(1, l.life / 1.2);
      const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.h * 1.6);
      glow.addColorStop(0, `rgba(255, 224, 130, ${alpha * 0.65})`);
      glow.addColorStop(1, 'rgba(255, 168, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.h * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath();
      ctx.roundRect(l.x - l.w / 2, l.y - l.h / 2, l.w, l.h, 4);
      ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(l.x - l.w * 0.25, l.y, l.w * 0.5, l.h * 0.35);
      ctx.restore();
    }

    // 2. Rising Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const ratio = (t + 1) / r.trail.length;
        ctx.fillStyle = `rgba(255, 224, 140, ${ratio * 0.7})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2 * ratio, 0, Math.PI * 2);
        ctx.fill();
      }

      if (r.t >= r.dur) {
        explodeFirework(r.x, r.y, r.theme);
        rockets.splice(i, 1);
      }
    }

    // 3. Firework Explosion Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      s.vx *= 0.965;
      s.vy = s.vy * 0.965 + 98 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }

      const fade = Math.max(0, s.life / s.maxLife);
      if (s.twinkle && Math.random() < 0.25) continue;

      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (0.4 + fade * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Sparkler Bits
    for (let i = sparklerBits.length - 1; i >= 0; i--) {
      const b = sparklerBits[i];
      b.life -= dt;
      b.vy += 120 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0) { sparklerBits.splice(i, 1); continue; }
      ctx.globalAlpha = b.life / b.maxLife;
      ctx.fillStyle = '#fff3b8';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 5. Celebration Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.life -= dt;
      cf.vy += 210 * dt;
      cf.vx *= 0.99;
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vRot * dt;
      if (cf.life <= 0) { confetti.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, cf.life / 0.55);
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.restore();
    }
  }

  function loop(ts) {
    if (!isActive) { rafId = null; return; }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    updateCanvas(dt);
    rafId = requestAnimationFrame(loop);
  }

  // ==========================================
  // THE GRAND 3... 2... 1... BOOOOOOM! SHOW
  // ==========================================
  function showCountdownText(text, isBoom = false) {
    countdownEl.textContent = text;
    countdownEl.classList.toggle('boom-text', isBoom);
    countdownEl.classList.remove('pop');
    void countdownEl.offsetWidth;
    countdownEl.classList.add('pop');
  }

  function playGrandFinale() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (finaleRunning) return;

    setCameraMode(false);
    clearTimers();
    finaleRunning = true;
    merryBannerEl.classList.remove('show');
    setSky('night', false);
    setPose('count');
    setSpeech('Get ready, STH... the grand Christmas countdown starts now!');

    // 3...
    later(() => {
      showCountdownText('3');
      window.STH.audio.play('countTick');
    }, 250);

    // 2...
    later(() => {
      showCountdownText('2');
      window.STH.audio.play('countTick');
    }, 1200);

    // 1...
    later(() => {
      showCountdownText('1');
      window.STH.audio.play('countTick');
    }, 2150);

    // BOOOOOOM!
    later(() => {
      showCountdownText('BOOOOOOM!', true);
      triggerFlash();
      sceneEl.classList.add('boom-zoom');
      window.STH.app.shakeScreen(stageEl);
      window.STH.audio.play('finaleFanfare');
      setPose('jump');
      spawnGrandConfetti(60);
      merryBannerEl.classList.add('show');
      setSpeech('MERRY CHRISTMAS, STH! Tap anywhere in the sky to launch more fireworks!');

      // Synchronized 5-rocket grand salvo!
      launchRocket(W * 0.25, H * 0.22, 'gold');
      later(() => launchRocket(W * 0.75, H * 0.2, 'rainbow'), 180);
      later(() => launchRocket(W * 0.5, H * 0.16, 'heart'), 360);
      later(() => launchRocket(W * 0.34, H * 0.28, 'ice'), 620);
      later(() => launchRocket(W * 0.68, H * 0.26, 'gold'), 860);
    }, 3100);

    // Aurora & Floating Sky Lanterns Reveal!
    later(() => {
      sceneEl.classList.remove('boom-zoom');
      setSky('aurora', false);
      setPose('lantern');
      releaseSkyLanterns(9);
      startSong();
      setSpeech('Sending warm Christmas wishes & lanterns into the sky...');
    }, 5700);

    // Final Heartfelt Wave
    later(() => {
      setPose('heart');
      launchRocket(W * 0.5, H * 0.2, 'heart');
      setSpeech('Merry Christmas, Monkey! Open Finale Card to see your adventure trophy.');
      finaleRunning = false;
    }, 8400);
  }

  // ==========================================
  // ADVENTURE COMPLETION CERTIFICATE MODAL
  // ==========================================
  function openTrophyModal() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    window.STH.audio.play('wishChime');

    const bananaTxt = (document.getElementById('banana-count') && document.getElementById('banana-count').textContent) || '0/8';
    const found = parseInt(bananaTxt.split('/')[0], 10) || 0;

    bananaStatEl.textContent = bananaTxt;
    fwStatEl.textContent = String(totalFireworks);

    if (found >= 8) {
      secretRankEl.textContent = 'SECRET RANK: GOLDEN BANANA QUEEN (8/8!)';
    } else if (found >= 5) {
      secretRankEl.textContent = 'RANK: CHRISTMAS CHAOS CHAMPION';
    } else {
      secretRankEl.textContent = 'RANK: VIP CHRISTMAS MONKEY';
    }

    trophyModal.classList.add('open');
  }

  trophyBtn.addEventListener('click', openTrophyModal);
  openTrophyCustomBtn.addEventListener('click', openTrophyModal);
  trophyCloseBtn.addEventListener('click', () => trophyModal.classList.remove('open'));
  trophyModal.addEventListener('click', (e) => { if (e.target === trophyModal) trophyModal.classList.remove('open'); });

  replayAllBtn.addEventListener('click', () => {
    trophyModal.classList.remove('open');
    window.STH.app.goToScene('ch-0', true);
  });

  // ==========================================
  // PRO FINALE CAMERA + SAVEABLE FIREWORKS PNG CARD
  // ==========================================
  function captureFinalePhoto() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    triggerFlash();
    window.STH.audio.play('camera');

    const skyInfo = SKIES[currentSky] || SKIES.night;
    const poseInfo = POSE_META[currentPose] || POSE_META.jump;
    const activeImg = poseImgs[currentPose] || poseImgs.jump;

    lastShot = {
      pose: currentPose,
      sky: currentSky,
      caption: poseInfo.caption,
      sub: `Merry Christmas, STH • ${skyInfo.label}`
    };

    photoBg.src = skyInfo.bg;
    photoSth.src = activeImg ? activeImg.src : 'assets/sth-fin-jump.webp?v=27';
    photoBadge.textContent = `MERRY CHRISTMAS • 2026`;
    photoCaption.textContent = lastShot.caption;
    photoSub.textContent = lastShot.sub;
    photoSaveBtn.textContent = 'Save Photo';

    later(() => photoModal.classList.add('open'), 220);
  }

  async function saveFinalePng() {
    const out = document.createElement('canvas');
    const cw = 900;
    const ch = 1220;
    out.width = cw;
    out.height = ch;
    const octx = out.getContext('2d');

    octx.fillStyle = '#0d1629';
    octx.fillRect(0, 0, cw, ch);
    octx.strokeStyle = '#f4c97a';
    octx.lineWidth = 14;
    octx.strokeRect(7, 7, cw - 14, ch - 14);

    const pad = 44;
    const frameW = cw - pad * 2;
    const frameH = Math.round(frameW * 1.25);

    const skyInfo = SKIES[lastShot.sky] || SKIES.night;
    const bgEl = skyInfo.el;
    const sthImgEl = poseImgs[lastShot.pose] || poseImgs.jump;

    octx.save();
    octx.beginPath();
    octx.rect(pad, pad, frameW, frameH);
    octx.clip();

    if (bgEl && bgEl.complete && bgEl.naturalWidth > 0) {
      const scale = Math.max(frameW / bgEl.naturalWidth, frameH / bgEl.naturalHeight);
      const dw = bgEl.naturalWidth * scale;
      const dh = bgEl.naturalHeight * scale;
      octx.drawImage(bgEl, pad + (frameW - dw) / 2, pad + (frameH - dh) * 0.46, dw, dh);
    }

    // Paint celebratory golden & blue fireworks directly onto the exported PNG sky!
    const bursts = [
      { x: pad + frameW * 0.24, y: pad + frameH * 0.2, c: '#ffd966' },
      { x: pad + frameW * 0.76, y: pad + frameH * 0.24, c: '#6bb9e8' },
      { x: pad + frameW * 0.52, y: pad + frameH * 0.14, c: '#ff85b3' }
    ];
    bursts.forEach((b) => {
      for (let i = 0; i < 24; i++) {
        const a = (Math.PI * 2 * i) / 24;
        const len = 42 + (i % 3) * 26;
        octx.strokeStyle = b.c;
        octx.lineWidth = 3;
        octx.beginPath();
        octx.moveTo(b.x, b.y);
        octx.lineTo(b.x + Math.cos(a) * len, b.y + Math.sin(a) * len);
        octx.stroke();
      }
    });

    if (sthImgEl && sthImgEl.complete && sthImgEl.naturalWidth > 0) {
      const sw = frameW * 0.76;
      const sh = sw * (sthImgEl.naturalHeight / sthImgEl.naturalWidth);
      octx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      octx.shadowBlur = 24;
      octx.shadowOffsetY = 12;
      octx.drawImage(sthImgEl, pad + (frameW - sw) / 2, pad + frameH - sh + 10, sw, sh);
      octx.shadowColor = 'transparent';
    }
    octx.restore();

    octx.fillStyle = '#f4c97a';
    octx.font = '800 38px "Fraunces", Georgia, serif';
    octx.textAlign = 'center';
    octx.fillText(lastShot.caption, cw / 2, pad + frameH + 66);

    octx.fillStyle = '#c7d9ea';
    octx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    octx.fillText(lastShot.sub, cw / 2, pad + frameH + 106);

    try {
      const blob = await new Promise((r) => out.toBlob(r, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], `sth-christmas-finale.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Merry Christmas STH!' });
          photoSaveBtn.textContent = 'Saved!';
          return;
        }
      }
      const link = document.createElement('a');
      link.download = `sth-christmas-finale.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      photoSaveBtn.textContent = 'Saved!';
    } catch (e) {
      photoSaveBtn.textContent = 'Take Screenshot';
    }
  }

  photoSaveBtn.addEventListener('click', () => {
    window.STH.audio.play('chime');
    saveFinalePng();
  });
  photoCloseBtn.addEventListener('click', () => photoModal.classList.remove('open'));
  photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.remove('open'); });

  // ==========================================
  // TAP-ANYWHERE SKY FIREWORKS & CONTROLS
  // ==========================================
  stageEl.addEventListener('click', (e) => {
    if (e.target.closest('button') || e.target.closest('#ch8-sth')) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    const rect = sceneEl.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = Math.min(H * 0.44, Math.max(H * 0.12, e.clientY - rect.top));
    launchRocket(tx, ty);
    if (currentPose === 'count') setPose('awe');
  });

  skyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      setSky(btn.getAttribute('data-fin-sky'), true);
    });
  });

  finTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.getAttribute('data-fin-tab');
      finTabs.forEach((b) => b.classList.remove('active'));
      finPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.getElementById(`fin-tab-${t}`);
      if (panel) panel.classList.add('active');
      window.STH.audio.play('chime');
    });
  });

  actSalvoBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('jump');
    for (let i = 0; i < 4; i++) {
      later(() => launchRocket(), i * 210);
    }
    setSpeech('Fireworks barrage launched! Tap anywhere in the sky for more!');
  });

  actLanternBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('lantern');
    releaseSkyLanterns(6);
    window.STH.audio.play('wishChime');
    setSpeech('Six golden Christmas lanterns drifting up into the stars.');
  });

  actSparklerBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('sparkler');
    window.STH.audio.play('snowGlobe');
    setSpeech('Sparkler lit! Strike a pose and tap the camera anytime.');
  });

  actCamBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setCameraMode(true);
    window.STH.audio.play('chime');
  });

  fwThemeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      fwTheme = btn.getAttribute('data-fw-theme');
      fwThemeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      launchRocket(W * 0.5, H * 0.22, fwTheme);
      setSpeech(`Firework style set to: ${fwTheme.toUpperCase()}!`);
    });
  });

  toggleAutoBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    autoShow = !autoShow;
    toggleAutoBtn.classList.toggle('active', autoShow);
    if (autoShow) launchRocket();
    setSpeech(autoShow ? 'Non-stop fireworks show ON!' : 'Auto fireworks paused.');
  });

  toggleConfettiBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    spawnGrandConfetti(50);
    window.STH.audio.play('confettiPop');
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      const p = btn.getAttribute('data-fin-pose');
      setPose(p);
      window.STH.audio.play('peek');
    });
  });

  camPosePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      setPose(pill.getAttribute('data-fin-cam-pose'));
      window.STH.audio.play('peek');
    });
  });

  shutterBtn.addEventListener('click', captureFinalePhoto);
  quickSnapBtn.addEventListener('click', captureFinalePhoto);

  camExitBtn.addEventListener('click', () => {
    setCameraMode(false);
    window.STH.audio.play('chime');
  });

  camRandBtn.addEventListener('click', () => {
    const poses = Object.keys(POSE_META);
    const skies = Object.keys(SKIES);
    setSky(skies[Math.floor(Math.random() * skies.length)], false);
    setPose(poses[Math.floor(Math.random() * poses.length)]);
    launchRocket();
  });

  sthEl.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    const cycle = ['count', 'jump', 'awe', 'sparkler', 'lantern', 'heart'];
    const next = cycle[(cycle.indexOf(currentPose) + 1) % cycle.length];
    setPose(next);
    if (next === 'lantern') releaseSkyLanterns(3);
    else if (next === 'jump') launchRocket();
    window.STH.audio.play('peek');
    if (!cameraMode && POSE_META[next]) setSpeech(POSE_META[next].caption);
  });

  musicBtn.addEventListener('click', () => {
    if (musicPlaying) stopSong();
    else startSong();
  });

  boomBtn.addEventListener('click', playGrandFinale);
  restartBtn.addEventListener('click', () => window.STH.app.goToScene('ch-0', true));

  // ==========================================
  // CLEAN SCENE LIFECYCLE
  // ==========================================
  window.STH.app.onSceneEnter('ch-8', () => {
    isActive = true;
    clearTimers();
    finaleRunning = false;
    setCameraMode(false);
    setSky('night', false);
    setPose('count');
    merryBannerEl.classList.remove('show');
    setSpeech('Tap 3… 2… 1… BOOOOOOM! or tap anywhere in the sky for fireworks!');
    requestAnimationFrame(() => {
      resizeCanvas();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
  });

  window.STH.app.onSceneLeave('ch-8', () => {
    isActive = false;
    clearTimers();
    finaleRunning = false;
    autoShow = false;
    if (toggleAutoBtn) toggleAutoBtn.classList.remove('active');
    stopSong();
    setCameraMode(false);
    trophyModal.classList.remove('open');
    photoModal.classList.remove('open');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();