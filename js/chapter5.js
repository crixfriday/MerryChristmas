/* ==========================================
   CHAPTER 5 — THE SWITZERLAND DREAM (v21 PRO CAMERA MODE)
   - Quick Snap captures ANY active pose + ANY sky anytime
   - Camera Mode opens a viewfinder + 7-pose picker + Shutter button
   - Save Photo renders a real downloadable PNG postcard
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-5');
  const bgWrap = document.getElementById('ch5-bg-wrap');
  const bgDay = document.getElementById('swiss-day-img');
  const bgSunset = document.getElementById('swiss-sunset-img');
  const bgNight = document.getElementById('swiss-night-img');
  const flashEl = document.getElementById('ch5-flash');
  const canvas = document.getElementById('ch5-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch5-stage');

  const sthEl = document.getElementById('ch5-sth');
  const poseImgs = {
    awe: document.getElementById('ch5-awe-img'),
    twirl: document.getElementById('ch5-twirl-img'),
    snow: document.getElementById('ch5-snow-img'),
    camera: document.getElementById('ch5-camera-img'),
    cocoa: document.getElementById('ch5-cocoa-img'),
    yawn: document.getElementById('ch5-yawn-img'),
    nap: document.getElementById('ch5-nap-img')
  };

  const badgeEl = document.getElementById('ch5-badge');
  const speechEl = document.getElementById('ch5-speech');
  const storyBtn = document.getElementById('ch5-story-btn');
  const trainBtn = document.getElementById('ch5-train-btn');
  const quickSnapBtn = document.getElementById('ch5-quick-snap-btn');
  const ch5Banana = document.getElementById('ch5-banana');
  const nextCh6Btn = document.getElementById('to-ch6-btn');
  const timeBtns = document.querySelectorAll('.time-pill-btn');
  const swissBtns = document.querySelectorAll('.swiss-btn');

  // Camera Mode UI
  const vfMetaEl = document.getElementById('ch5-vf-meta');
  const camPosePills = document.querySelectorAll('.cam-pose-pill');
  const shutterBtn = document.getElementById('ch5-shutter-btn');
  const camExitBtn = document.getElementById('ch5-cam-exit-btn');
  const camRandBtn = document.getElementById('ch5-cam-rand-btn');

  // Swiss Postcard Modal
  const postcardModal = document.getElementById('postcard-modal');
  const postcardFrame = document.getElementById('postcard-frame');
  const postcardBg = document.getElementById('postcard-bg');
  const postcardSth = document.getElementById('postcard-sth');
  const postcardCaption = document.getElementById('postcard-caption');
  const postcardSub = document.getElementById('postcard-sub');
  const postcardSave = document.getElementById('postcard-save');
  const postcardClose = document.getElementById('postcard-close');

  const POSE_META = {
    awe: {
      label: 'AWE',
      caption: 'Dream Come True in the Alps!',
      line: 'STH: "I am never leaving Switzerland!"'
    },
    twirl: {
      label: 'TWIRL',
      caption: 'Main Character Spin!',
      line: 'The hills are alive! STH refuses to stop spinning.'
    },
    snow: {
      label: 'SNOW',
      caption: 'Swiss Snow Celebration!',
      line: 'Fresh Swiss snow! 10/10 would throw again.'
    },
    camera: {
      label: 'SELFIE',
      caption: 'Greetings from Switzerland!',
      line: 'Peace sign ready! Tap the shutter whenever you want.'
    },
    cocoa: {
      label: 'COCOA',
      caption: 'Hot Chocolate & Mountain Views',
      line: 'Swiss hot chocolate + marshmallows = maximum cozy.'
    },
    yawn: {
      label: 'YAWN',
      caption: 'Fresh Mountain Air = Sleepy',
      line: 'Too much fresh mountain air... getting sleepy...'
    },
    nap: {
      label: 'NAP',
      caption: 'Professional Sleeper Abroad',
      line: '"She travelled halfway across the world just to sleep in another country."'
    }
  };

  const TIME_META = {
    day: { label: 'DAY', bg: 'assets/swiss-day.webp?v=20', sub: 'Sunny Matterhorn' },
    sunset: { label: 'SUNSET', bg: 'assets/swiss-sunset.webp?v=20', sub: 'Golden Hour Alps' },
    night: { label: 'AURORA', bg: 'assets/swiss-night.webp?v=20', sub: 'Starry Northern Lights' }
  };

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgDay, () => bgDay.classList.add('loaded'));
  bindImage(bgSunset, () => bgSunset.classList.add('loaded'));
  bindImage(bgNight, () => bgNight.classList.add('loaded'));

  Object.keys(poseImgs).forEach((key) => {
    bindImage(poseImgs[key], () => sthEl.classList.add(`${key}-loaded`));
  });

  // ==========================================
  // STATE
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;

  let currentTime = 'day';
  let currentPose = 'awe';
  let storyPlaying = false;
  let cameraMode = false;
  let lastShot = { pose: 'awe', time: 'day', caption: '', sub: '' };
  let timers = [];

  let W = 390;
  let H = 700;
  let ambientParticles = [];
  let trainSteam = [];
  let actionParticles = [];
  let cocoaSteam = [];
  let zzzList = [];

  let steamTimer = 0;
  let cocoaTimer = 0;
  let zzzTimer = 0;
  let petalTimer = 0;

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

  function setStoryBtn(iconName, label) {
    const ic = window.STH.icons ? window.STH.icons.get(iconName) : '';
    storyBtn.innerHTML = `<i data-icon="${iconName}">${ic}</i><span>${label}</span>`;
  }

  function updateViewfinderHud() {
    if (!vfMetaEl) return;
    const tLabel = (TIME_META[currentTime] && TIME_META[currentTime].label) || 'DAY';
    const pLabel = (POSE_META[currentPose] && POSE_META[currentPose].label) || 'AWE';
    vfMetaEl.textContent = `SWISS CAM • ${tLabel} · ${pLabel}`;
  }

  function setCameraMode(on) {
    cameraMode = on;
    sceneEl.classList.toggle('cam-active', on);
    if (on) {
      if (storyPlaying) stopStory();
      updateViewfinderHud();
    }
  }

  function setTimeOfDay(mode, announce = false) {
    currentTime = mode;
    sceneEl.setAttribute('data-time', mode);
    timeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-swiss-time') === mode));
    seedAmbientParticles();
    updateViewfinderHud();

    if (announce && !cameraMode) {
      window.STH.audio.play('windChime');
      if (mode === 'day') setSpeech('Crisp Swiss Alps midday — fresh snow & emerald hills.');
      else if (mode === 'sunset') setSpeech('Golden-hour alpenglow over the Matterhorn.');
      else setSpeech('Starry alpine night with dancing Northern Lights.');
    } else if (announce) {
      window.STH.audio.play('windChime');
    }
  }

  function triggerPoseFx(poseName) {
    if (poseName === 'snow') { spawnSnowTossBurst(); window.STH.audio.play('snowToss'); }
    else if (poseName === 'twirl') { spawnTwirlPetals(14); window.STH.audio.play('windChime'); }
    else if (poseName === 'cocoa') { spawnCocoaSteam(); window.STH.audio.play('cocoaSip'); }
    else if (poseName === 'yawn') { window.STH.audio.play('yawn'); }
    else if (poseName === 'nap') { spawnZzz(); window.STH.audio.play('snore'); }
    else { window.STH.audio.play('peek'); }
  }

  function setPose(poseName) {
    currentPose = poseName;
    sthEl.setAttribute('data-pose', poseName);
    swissBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-swiss-pose') === poseName));
    camPosePills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-cam-pose') === poseName));
    updateViewfinderHud();

    if (poseName === 'nap' && !cameraMode) {
      badgeEl.classList.add('show');
    } else {
      badgeEl.classList.remove('show');
    }
  }

  // ==========================================
  // CAPTURE ANY CURRENT POSE + ANY CURRENT SKY!
  // ==========================================
  function captureCurrentMoment() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (storyPlaying) stopStory();

    triggerFlash();
    window.STH.audio.play('camera');

    const pInfo = POSE_META[currentPose] || POSE_META.awe;
    const tInfo = TIME_META[currentTime] || TIME_META.day;
    const activePoseImg = poseImgs[currentPose] || poseImgs.awe;

    lastShot = {
      pose: currentPose,
      time: currentTime,
      caption: pInfo.caption,
      sub: `${tInfo.sub} • Pose: ${pInfo.label}`
    };

    postcardFrame.setAttribute('data-time', currentTime);
    postcardBg.src = tInfo.bg;
    postcardSth.src = activePoseImg ? activePoseImg.src : 'assets/sth-swiss-awe.webp?v=20';
    postcardSth.classList.toggle('is-nap', currentPose === 'nap');
    postcardCaption.textContent = lastShot.caption;
    postcardSub.textContent = lastShot.sub;
    postcardSave.textContent = 'Save Photo';

    later(() => {
      postcardModal.classList.add('open');
    }, 220);
  }

  // Export real high-res PNG postcard (uses iPhone Share/Save sheet or download)
  async function savePostcardPng() {
    const out = document.createElement('canvas');
    const cw = 900;
    const ch = 1220;
    out.width = cw;
    out.height = ch;
    const octx = out.getContext('2d');

    // White postcard paper background
    octx.fillStyle = '#fffdf7';
    octx.fillRect(0, 0, cw, ch);

    const pad = 42;
    const frameW = cw - pad * 2;
    const frameH = Math.round(frameW * 1.25);

    const bgEl = currentTime === 'sunset' ? bgSunset : currentTime === 'night' ? bgNight : bgDay;
    const sthImgEl = poseImgs[lastShot.pose] || poseImgs.awe;

    // Draw cropped Swiss Alps backdrop (object-fit: cover)
    octx.save();
    octx.beginPath();
    octx.rect(pad, pad, frameW, frameH);
    octx.clip();

    if (bgEl && bgEl.complete && bgEl.naturalWidth > 0) {
      const scale = Math.max(frameW / bgEl.naturalWidth, frameH / bgEl.naturalHeight);
      const dw = bgEl.naturalWidth * scale;
      const dh = bgEl.naturalHeight * scale;
      const dx = pad + (frameW - dw) / 2;
      const dy = pad + (frameH - dh) * 0.45;
      octx.drawImage(bgEl, dx, dy, dw, dh);
    } else {
      octx.fillStyle = '#143642';
      octx.fillRect(pad, pad, frameW, frameH);
    }

    // Draw STH in her exact captured pose
    if (sthImgEl && sthImgEl.complete && sthImgEl.naturalWidth > 0) {
      const isNap = lastShot.pose === 'nap';
      const sw = frameW * (isNap ? 0.78 : 0.74);
      const sh = sw * (sthImgEl.naturalHeight / sthImgEl.naturalWidth);
      const sx = pad + (frameW - sw) / 2;
      const sy = pad + frameH - sh - (isNap ? 24 : -10);
      octx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      octx.shadowBlur = 24;
      octx.shadowOffsetY = 12;
      octx.drawImage(sthImgEl, sx, sy, sw, sh);
      octx.shadowColor = 'transparent';
    }

    // Red SWISS ALPS postal stamp
    octx.save();
    octx.translate(pad + frameW - 110, pad + 56);
    octx.rotate(0.1);
    octx.fillStyle = 'rgba(217, 69, 69, 0.92)';
    octx.fillRect(-74, -22, 148, 44);
    octx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    octx.lineWidth = 3;
    octx.setLineDash([6, 4]);
    octx.strokeRect(-70, -18, 140, 36);
    octx.fillStyle = '#ffffff';
    octx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText('SWISS ALPS', 0, 1);
    octx.restore();
    octx.restore();

    // Postcard bottom caption
    octx.fillStyle = '#173d31';
    octx.font = '700 38px "Fredoka", sans-serif';
    octx.textAlign = 'center';
    octx.fillText(lastShot.caption, cw / 2, pad + frameH + 66);

    octx.fillStyle = '#556266';
    octx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    octx.fillText(lastShot.sub, cw / 2, pad + frameH + 106);

    try {
      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], `sth-switzerland-${lastShot.pose}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'STH in Switzerland' });
          postcardSave.textContent = 'Saved!';
          return;
        }
      }
      const link = document.createElement('a');
      link.download = `sth-switzerland-${lastShot.pose}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      postcardSave.textContent = 'Saved!';
    } catch (err) {
      postcardSave.textContent = 'Take Screenshot';
    }
  }

  postcardSave.addEventListener('click', () => {
    window.STH.audio.play('chime');
    savePostcardPng();
  });

  postcardClose.addEventListener('click', () => postcardModal.classList.remove('open'));
  postcardModal.addEventListener('click', (e) => {
    if (e.target === postcardModal) postcardModal.classList.remove('open');
  });

  // ==========================================
  // 60FPS ALPINE ATMOSPHERE CANVAS ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedAmbientParticles();
  }

  function seedAmbientParticles() {
    const count = currentTime === 'night' ? 32 : 24;
    ambientParticles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.85,
      r: currentTime === 'night' ? 1.5 + Math.random() * 2.5 : 2 + Math.random() * 3.2,
      vx: currentTime === 'night' ? (Math.random() - 0.5) * 16 : 12 + Math.random() * 22,
      vy: currentTime === 'night' ? -6 - Math.random() * 10 : 12 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5
    }));
  }

  function spawnTrainSteamPuff(extra = 1) {
    for (let i = 0; i < extra; i++) {
      trainSteam.push({
        x: W * 0.72 + (Math.random() - 0.5) * 28,
        y: H * 0.375 + (Math.random() - 0.5) * 8,
        r: 6 + Math.random() * 6,
        vx: -18 - Math.random() * 16,
        vy: -14 - Math.random() * 12,
        life: 1.5 + Math.random() * 0.7,
        maxLife: 2.2
      });
    }
  }

  function spawnSnowTossBurst() {
    for (let i = 0; i < 36; i++) {
      actionParticles.push({
        kind: 'snow',
        x: W * 0.5 + (Math.random() - 0.5) * 90,
        y: H * 0.57 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 165,
        vy: -155 - Math.random() * 160,
        r: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        life: 1.3 + Math.random() * 0.7,
        maxLife: 2.0,
        color: i % 3 === 0 ? '#bde3fa' : '#ffffff'
      });
    }
  }

  function spawnTwirlPetals(count = 10) {
    const colors = ['#ffffff', '#ffe57f', '#bde3fa', '#fff8eb'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      actionParticles.push({
        kind: 'petal',
        x: W * 0.5 + Math.cos(a) * 55,
        y: H * 0.62 + Math.sin(a) * 25,
        vx: Math.cos(a) * (45 + Math.random() * 55),
        vy: -45 - Math.random() * 55,
        r: 4 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        life: 1.2 + Math.random() * 0.6,
        maxLife: 1.8,
        color: colors[i % colors.length]
      });
    }
  }

  function spawnCocoaSteam() {
    cocoaSteam.push({
      x: W * 0.45 + (Math.random() - 0.5) * 16,
      y: H * 0.61,
      r: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 10,
      vy: -28 - Math.random() * 16,
      wobble: Math.random() * Math.PI * 2,
      life: 1.35,
      maxLife: 1.35
    });
  }

  function spawnZzz() {
    zzzList.push({
      x: W * 0.55 + (Math.random() - 0.5) * 26,
      y: H * 0.63,
      size: 13 + Math.random() * 10,
      vx: 10 + Math.random() * 12,
      vy: -26 - Math.random() * 14,
      wobble: Math.random() * Math.PI * 2,
      life: 2.2,
      maxLife: 2.2
    });
  }

  function updateCanvas(dt) {
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    steamTimer -= dt;
    if (steamTimer <= 0) {
      spawnTrainSteamPuff(1);
      steamTimer = 0.48;
    }

    if (currentPose === 'cocoa') {
      cocoaTimer -= dt;
      if (cocoaTimer <= 0) {
        spawnCocoaSteam();
        cocoaTimer = 0.28;
      }
    } else if (currentPose === 'nap') {
      zzzTimer -= dt;
      if (zzzTimer <= 0) {
        spawnZzz();
        zzzTimer = 0.72;
      }
    } else if (currentPose === 'twirl') {
      petalTimer -= dt;
      if (petalTimer <= 0) {
        spawnTwirlPetals(2);
        petalTimer = 0.24;
      }
    }

    for (let i = 0; i < 6; i++) {
      const shimmer = Math.sin(elapsed * 3.2 + i * 1.4);
      if (shimmer > 0.35) {
        const sx = W * (0.28 + ((i * 0.11) % 0.48));
        const sy = H * (0.51 + (i % 3) * 0.032);
        ctx.fillStyle =
          currentTime === 'sunset'
            ? `rgba(255, 224, 150, ${(shimmer - 0.35) * 0.9})`
            : currentTime === 'night'
            ? `rgba(140, 240, 225, ${(shimmer - 0.35) * 0.75})`
            : `rgba(255, 255, 255, ${(shimmer - 0.35) * 0.9})`;
        ctx.fillRect(sx, sy, 9 + shimmer * 8, 1.8);
      }
    }

    for (let i = trainSteam.length - 1; i >= 0; i--) {
      const st = trainSteam[i];
      st.life -= dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.r += 7 * dt;
      if (st.life <= 0) { trainSteam.splice(i, 1); continue; }
      const alpha = (st.life / st.maxLife) * 0.42;
      const g = ctx.createRadialGradient(st.x, st.y, 1, st.x, st.y, st.r);
      g.addColorStop(0, `rgba(255, 252, 244, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 252, 244, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of ambientParticles) {
      p.phase += dt * 2.4;
      p.x += (p.vx + Math.sin(p.phase) * 10) * dt;
      p.y += p.vy * dt;
      if (p.x > W + 10) p.x = -10;
      if (p.x < -10) p.x = W + 10;
      if (p.y > H * 0.88) { p.y = -10; p.x = Math.random() * W; }
      if (p.y < -10) { p.y = H * 0.85; p.x = Math.random() * W; }

      ctx.save();
      if (currentTime === 'night') {
        const glow = 0.45 + 0.55 * Math.sin(p.phase * 1.8);
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(255, 232, 138, ${glow * 0.95})`);
        g.addColorStop(1, 'rgba(114, 239, 221, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (currentTime === 'sunset') {
        ctx.globalAlpha = p.alpha * 0.72;
        ctx.fillStyle = '#ffe1a0';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = p.alpha * 0.78;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = actionParticles.length - 1; i >= 0; i--) {
      const a = actionParticles[i];
      a.life -= dt;
      a.vy += (a.kind === 'snow' ? 235 : 95) * dt;
      a.vx *= 0.985;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.vRot * dt;
      if (a.life <= 0) { actionParticles.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, a.life / 0.55);
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.fillStyle = a.color;
      if (a.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, a.r, a.r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = cocoaSteam.length - 1; i >= 0; i--) {
      const cs = cocoaSteam[i];
      cs.life -= dt;
      cs.wobble += dt * 4;
      cs.x += (cs.vx + Math.sin(cs.wobble) * 10) * dt;
      cs.y += cs.vy * dt;
      cs.r += 7 * dt;
      if (cs.life <= 0) { cocoaSteam.splice(i, 1); continue; }
      const alpha = (cs.life / cs.maxLife) * 0.46;
      const g = ctx.createRadialGradient(cs.x, cs.y, 1, cs.x, cs.y, cs.r);
      g.addColorStop(0, `rgba(255, 248, 235, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 248, 235, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cs.x, cs.y, cs.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = zzzList.length - 1; i >= 0; i--) {
      const z = zzzList[i];
      z.life -= dt;
      z.wobble += dt * 3;
      z.x += (z.vx + Math.sin(z.wobble) * 12) * dt;
      z.y += z.vy * dt;
      if (z.life <= 0) { zzzList.splice(i, 1); continue; }
      const alpha = Math.min(1, z.life / 0.65) * Math.min(1, (z.maxLife - z.life) * 3);
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.font = `700 ${Math.round(z.size)}px "Fredoka", sans-serif`;
      ctx.fillStyle = '#081a1c';
      ctx.fillText('Z', z.x + 1.5, z.y + 1.5);
      ctx.fillStyle = currentTime === 'night' ? '#72efdd' : '#f4c97a';
      ctx.fillText('Z', z.x, z.y);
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

  // Subtle Touch Parallax
  let dragStartX = null;
  stageEl.addEventListener('pointerdown', (e) => { dragStartX = e.clientX; });
  stageEl.addEventListener('pointermove', (e) => {
    if (dragStartX === null || storyPlaying) return;
    const dx = Math.max(-12, Math.min(12, (e.clientX - dragStartX) * 0.08));
    bgWrap.style.transform = `translate3d(${dx}px, 0, 0) scale(1.03)`;
  });
  const resetParallax = () => {
    dragStartX = null;
    if (!storyPlaying) bgWrap.style.transform = '';
  };
  stageEl.addEventListener('pointerup', resetParallax);
  stageEl.addEventListener('pointercancel', resetParallax);

  // ==========================================
  // 7-POSE AUTO-PLAY CINEMATIC SWISS STORY
  // ==========================================
  function stopStory() {
    clearTimers();
    storyPlaying = false;
    sceneEl.classList.remove('story-zoom');
    setStoryBtn('sparkles', 'LIVE THE SWISS DREAM');
  }

  function playFullSwissStory() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (storyPlaying) {
      stopStory();
      setSpeech('Free explore mode! Tap any pose, sky, or Quick Snap.');
      return;
    }

    setCameraMode(false);
    clearTimers();
    storyPlaying = true;
    setStoryBtn('pause', 'STOP MOVIE');

    setTimeOfDay('day');
    setPose('awe');
    sceneEl.classList.add('story-zoom');
    window.STH.audio.play('windChime');
    setSpeech('STH finally arrives in Switzerland. Pure dream come true.');

    later(() => {
      setPose('twirl');
      spawnTwirlPetals(16);
      window.STH.audio.play('chime');
      setSpeech('Twirling across the green hills like a movie character!');
    }, 2200);

    later(() => {
      setPose('snow');
      spawnSnowTossBurst();
      window.STH.audio.play('snowToss');
      window.STH.app.shakeScreen(stageEl);
      setSpeech('Throwing Swiss mountain snow in the air!');
    }, 4500);

    later(() => {
      setTimeOfDay('sunset');
      setPose('camera');
      triggerFlash();
      window.STH.audio.play('camera');
      setSpeech('Golden hour at the Matterhorn! 400 photos in 3 minutes.');
    }, 6900);

    later(() => {
      setPose('cocoa');
      spawnCocoaSteam();
      window.STH.audio.play('cocoaSip');
      setSpeech('Warm Swiss hot chocolate by the lake... getting super cozy.');
    }, 9300);

    later(() => {
      setTimeOfDay('night');
      setPose('yawn');
      spawnTrainSteamPuff(4);
      window.STH.audio.play('yawn');
      setSpeech('The Northern Lights are out... wait, why is she yawning?!');
    }, 11800);

    later(() => {
      sceneEl.classList.remove('story-zoom');
      setPose('nap');
      spawnZzz();
      window.STH.audio.play('snore');
      setSpeech('"She travelled halfway across the world just to sleep in another country."');
      storyPlaying = false;
      setStoryBtn('refresh', 'REPLAY SWISS DREAM');
    }, 14300);
  }

  // ==========================================
  // INTERACTIVE CONTROLS & CAMERA MODE
  // ==========================================
  timeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      if (storyPlaying) stopStory();
      setTimeOfDay(btn.getAttribute('data-swiss-time'), true);
    });
  });

  swissBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-swiss-pose');
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      if (storyPlaying) stopStory();

      if (action === 'camera') {
        // Enter Pro Camera Mode keeping the user's current pose!
        setCameraMode(true);
        window.STH.audio.play('chime');
        return;
      }

      if (action === 'twirl') {
        setPose('twirl');
        spawnTwirlPetals(16);
        window.STH.audio.play('windChime');
        setSpeech(POSE_META.twirl.line);
      } else if (action === 'snow') {
        setPose('snow');
        spawnSnowTossBurst();
        window.STH.audio.play('snowToss');
        window.STH.app.shakeScreen(stageEl);
        setSpeech(POSE_META.snow.line);
      } else if (action === 'cocoa') {
        setPose('cocoa');
        spawnCocoaSteam();
        window.STH.audio.play('cocoaSip');
        setSpeech(POSE_META.cocoa.line);
      } else if (action === 'nap') {
        setPose('yawn');
        window.STH.audio.play('yawn');
        setSpeech('STH: "Mountains are pretty... time for a quick nap."');
        later(() => {
          setPose('nap');
          spawnZzz();
          window.STH.audio.play('snore');
          setSpeech(POSE_META.nap.line);
        }, 1250);
      }
    });
  });

  // Camera Mode 7-Pose Strip
  camPosePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const p = pill.getAttribute('data-cam-pose');
      setPose(p);
      triggerPoseFx(p);
    });
  });

  // Camera Mode Big Shutter + Floating Quick-Snap Button
  shutterBtn.addEventListener('click', captureCurrentMoment);
  quickSnapBtn.addEventListener('click', captureCurrentMoment);

  camExitBtn.addEventListener('click', () => {
    setCameraMode(false);
    window.STH.audio.play('chime');
    if (currentPose === 'nap') badgeEl.classList.add('show');
    setSpeech('Exited Camera Mode. Tap the floating shutter anytime to snap!');
  });

  camRandBtn.addEventListener('click', () => {
    const poses = ['awe', 'twirl', 'snow', 'camera', 'cocoa', 'yawn', 'nap'];
    const times = ['day', 'sunset', 'night'];
    const nextPose = poses[Math.floor(Math.random() * poses.length)];
    const nextTime = times[Math.floor(Math.random() * times.length)];
    setTimeOfDay(nextTime, false);
    setPose(nextPose);
    triggerPoseFx(nextPose);
  });

  // Tap STH directly to cycle poses (works in BOTH Explore & Camera Mode!)
  sthEl.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (storyPlaying) stopStory();

    sthEl.classList.remove('tapped');
    void sthEl.offsetWidth;
    sthEl.classList.add('tapped');
    setTimeout(() => sthEl.classList.remove('tapped'), 380);

    const cycle = ['awe', 'twirl', 'snow', 'camera', 'cocoa', 'yawn', 'nap'];
    const next = cycle[(cycle.indexOf(currentPose) + 1) % cycle.length];
    setPose(next);
    triggerPoseFx(next);
    if (!cameraMode && POSE_META[next]) {
      setSpeech(POSE_META[next].line);
    }
  });

  trainBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    window.STH.audio.play('trainWhistle');
    spawnTrainSteamPuff(6);
    setSpeech('CHOO CHOO! The Glacier Express waves from the stone viaduct.');
  });

  storyBtn.addEventListener('click', playFullSwissStory);

  ch5Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch5', ch5Banana);
  });

  nextCh6Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-6', true);
  });

  // ==========================================
  // CLEAN SCENE LIFECYCLE
  // ==========================================
  window.STH.app.onSceneEnter('ch-5', () => {
    isActive = true;
    stopStory();
    setCameraMode(false);
    setTimeOfDay('day');
    setPose('awe');
    setSpeech('Welcome to Switzerland! Pick any pose & tap Camera or Quick Snap.');
    requestAnimationFrame(() => {
      resizeCanvas();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
  });

  window.STH.app.onSceneLeave('ch-5', () => {
    isActive = false;
    stopStory();
    setCameraMode(false);
    postcardModal.classList.remove('open');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();