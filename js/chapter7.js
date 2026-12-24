/* ==========================================
   CHAPTER 7 — THE CHRISTMAS MEMORY ROOM (v24)
   3 Room Moods + 7 Poses + 5 Memory Frames + Wax-Sealed Editable Letter
   + Floating Wish Stars + Music Box Lullaby + Pro Keepsake Camera
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-7');
  const bgFire = document.getElementById('mem-fire-img');
  const bgMagic = document.getElementById('mem-magic-img');
  const bgMoon = document.getElementById('mem-moon-img');
  const flashEl = document.getElementById('ch7-flash');
  const canvas = document.getElementById('ch7-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch7-stage');

  const sthEl = document.getElementById('ch7-sth');
  const poseImgs = {
    wave: document.getElementById('ch7-wave-img'),
    album: document.getElementById('ch7-album-img'),
    letter: document.getElementById('ch7-letter-img'),
    globe: document.getElementById('ch7-globe-img'),
    heart: document.getElementById('ch7-heart-img'),
    star: document.getElementById('ch7-star-img'),
    hug: document.getElementById('ch7-hug-img')
  };

  const speechEl = document.getElementById('ch7-speech');
  const moodBtns = document.querySelectorAll('.mood-pill-btn');
  const memTabs = document.querySelectorAll('.mem-tab');
  const memPanels = document.querySelectorAll('.mem-tab-panel');
  const memCardBtns = document.querySelectorAll('.mem-card-btn');
  const frameStyleBtns = document.querySelectorAll('[data-frame-style]');

  const musicBtn = document.getElementById('ch7-music-btn');
  const quickSnapBtn = document.getElementById('ch7-quick-snap-btn');
  const wishPillBtn = document.getElementById('ch7-wish-pill');
  const wishCountEl = document.getElementById('ch7-wish-count');
  const ch7Banana = document.getElementById('ch7-banana');
  const storyBtn = document.getElementById('ch7-story-btn');
  const nextCh8Btn = document.getElementById('to-ch8-btn');

  // Action & Customize Buttons
  const actLetterBtn = document.getElementById('ch7-act-letter');
  const actWishBtn = document.getElementById('ch7-act-wish');
  const actGlobeBtn = document.getElementById('ch7-act-globe');
  const actHugBtn = document.getElementById('ch7-act-hug');
  const fxFireBtn = document.getElementById('ch7-fx-fire');
  const fxSnowBtn = document.getElementById('ch7-fx-snow');
  const openCamBtn = document.getElementById('ch7-open-cam');

  // Camera Mode UI
  const vfMetaEl = document.getElementById('ch7-vf-meta');
  const camPosePills = document.querySelectorAll('.mem-cam-pill');
  const shutterBtn = document.getElementById('ch7-shutter-btn');
  const camExitBtn = document.getElementById('ch7-cam-exit-btn');
  const camRandBtn = document.getElementById('ch7-cam-rand-btn');

  // Modals
  const frameModal = document.getElementById('mem-frame-modal');
  const frameImg = document.getElementById('mem-frame-img');
  const frameTag = document.getElementById('mem-frame-tag');
  const frameTitle = document.getElementById('mem-frame-title');
  const frameDesc = document.getElementById('mem-frame-desc');
  const framePrev = document.getElementById('mem-frame-prev');
  const frameNext = document.getElementById('mem-frame-next');
  const frameClose = document.getElementById('mem-frame-close');

  const letterModal = document.getElementById('mem-letter-modal');
  const letterSealWrap = document.getElementById('letter-seal-wrap');
  const letterOpenSealBtn = document.getElementById('letter-open-seal-btn');
  const letterPaperWrap = document.getElementById('letter-paper-wrap');
  const letterTitleDisp = document.getElementById('letter-title-display');
  const letterBodyDisp = document.getElementById('letter-body-display');
  const letterSignDisp = document.getElementById('letter-sign-display');
  const letterEditToggle = document.getElementById('letter-edit-toggle');
  const letterEditor = document.getElementById('letter-editor');
  const letterTitleInput = document.getElementById('letter-title-input');
  const letterBodyInput = document.getElementById('letter-body-input');
  const letterSignInput = document.getElementById('letter-sign-input');
  const letterSaveBtn = document.getElementById('letter-save-btn');
  const letterCloseBtn = document.getElementById('letter-close-btn');

  const wishModal = document.getElementById('mem-wish-modal');
  const wishInput = document.getElementById('wish-input');
  const wishLaunchBtn = document.getElementById('wish-launch-btn');
  const wishListPills = document.getElementById('wish-list-pills');
  const wishCloseBtn = document.getElementById('wish-close-btn');

  const photoModal = document.getElementById('mem-photo-modal');
  const keepsakeCard = document.getElementById('mem-card-preview');
  const photoBg = document.getElementById('mem-photo-bg');
  const photoSth = document.getElementById('mem-photo-sth');
  const photoBadge = document.getElementById('mem-photo-badge');
  const photoCaption = document.getElementById('mem-photo-caption');
  const photoSub = document.getElementById('mem-photo-sub');
  const photoSaveBtn = document.getElementById('mem-photo-save');
  const photoCloseBtn = document.getElementById('mem-photo-close');

  const MOODS = {
    fire: { label: 'FIRESIDE', bg: 'assets/memory-fire.jpg?v=24', el: bgFire, title: 'Warm Fireside Memory Room' },
    magic: { label: 'CANDLES', bg: 'assets/memory-magic.jpg?v=24', el: bgMagic, title: 'Floating Candles & Aurora' },
    moon: { label: 'MOONLIGHT', bg: 'assets/memory-moon.jpg?v=24', el: bgMoon, title: 'Midnight Winter Moonlight' }
  };

  const POSE_META = {
    wave: { label: 'WAVE', caption: 'Welcome to Our Memory Room' },
    album: { label: 'ALBUM', caption: 'Every Laugh Saved Forever' },
    letter: { label: 'LETTER', caption: 'A Special Christmas Note' },
    globe: { label: 'GLOBE', caption: 'Little World of Winter Magic' },
    heart: { label: 'HEART', caption: 'Thank You For Being You' },
    star: { label: 'WISH', caption: 'Make a Christmas Wish' },
    hug: { label: 'HUG', caption: 'Big Warm Christmas Hug!' }
  };

  const MEMORIES = [
    {
      tag: 'MEMORY #1 · THE START',
      title: 'The Sneaky Gift Thief',
      img: 'assets/forest.jpg?v=9',
      desc: 'It all started in a snowy forest where one clumsy little monkey stole the Christmas gift and ran for it.'
    },
    {
      tag: 'MEMORY #2 · VILLAGE',
      title: 'STH vs. Stationary Objects',
      img: 'assets/village.jpg?v=9',
      desc: 'Trees, lamps, snowmen, and slippery bathroom floors — somehow you still made every chaos moment hilarious.'
    },
    {
      tag: 'MEMORY #3 · BEDROOM',
      title: 'Five More Minutes Forever',
      img: 'assets/bedroom.jpg?v=17',
      desc: 'Three smashed alarm clocks, one 999% Blanket Burrito shield, and still the cutest sleeper in the kingdom.'
    },
    {
      tag: 'MEMORY #4 · SWITZERLAND',
      title: 'The Dream Alps Trip',
      img: 'assets/swiss-sunset.jpg?v=20',
      desc: 'Snowy peaks, golden sunsets, hot cocoa by the lake — may every dream destination on your list come true.'
    },
    {
      tag: 'MEMORY #5 · VIP MALL',
      title: '$1,000 to $0.00 In Style',
      img: 'assets/mall.jpg?v=22',
      desc: 'Financially irresponsible, emotionally satisfied, and always bringing main-character energy everywhere you go.'
    }
  ];

  const DEFAULT_LETTER = {
    title: 'Dear STH,',
    body: 'We teased you about tripping over trees, taking 3-hour showers, smashing alarm clocks, and emptying your wallet in 5 minutes...\n\nBut honestly, all those little quirks are what make you completely one of a kind. Thank you for bringing so much laughter, warmth, and chaos into this year.\n\nMay your Christmas be cozy, your sleep be 999% peaceful, and your Switzerland dream come true soon.',
    sign: 'Merry Christmas — Always cheering for you'
  };

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgFire, () => bgFire.classList.add('loaded'));
  bindImage(bgMagic, () => bgMagic.classList.add('loaded'));
  bindImage(bgMoon, () => bgMoon.classList.add('loaded'));
  Object.keys(poseImgs).forEach((k) => {
    bindImage(poseImgs[k], () => sthEl.classList.add(`${k}-loaded`));
  });

  // ==========================================
  // STATE & SAVED PERSONALIZATION
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let timers = [];

  let currentMood = 'fire';
  let currentPose = 'wave';
  let currentFrameStyle = 'gold';
  let extraFireEmbers = true;
  let globeSnowActive = false;
  let cameraMode = false;
  let storyPlaying = false;
  let musicPlaying = false;
  let musicInterval = null;
  let musicStep = 0;
  let currentMemoryIdx = 0;
  let letterOpened = false;
  let lastShot = { pose: 'wave', mood: 'fire', frame: 'gold', caption: '', sub: '' };

  let savedWishes = [];
  let savedLetter = { ...DEFAULT_LETTER };

  try {
    const rawWishes = localStorage.getItem('sth_ch7_wishes');
    if (rawWishes) savedWishes = JSON.parse(rawWishes);
    const rawLetter = localStorage.getItem('sth_ch7_letter');
    if (rawLetter) savedLetter = { ...DEFAULT_LETTER, ...JSON.parse(rawLetter) };
  } catch (e) {}

  let W = 390;
  let H = 700;
  let embers = [];
  let wishOrbs = [];
  let snowSwirl = [];
  let heartPuffs = [];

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
    const m = (MOODS[currentMood] && MOODS[currentMood].label) || 'FIRESIDE';
    const p = (POSE_META[currentPose] && POSE_META[currentPose].label) || 'WAVE';
    vfMetaEl.textContent = `MEMORY CAM • ${m} · ${p}`;
  }

  function setMood(moodKey, announce = false) {
    if (!MOODS[moodKey]) return;
    currentMood = moodKey;
    sceneEl.setAttribute('data-mood', moodKey);
    moodBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-mem-mood') === moodKey));
    updateViewfinderHud();

    if (announce) {
      window.STH.audio.play('wishChime');
      if (!cameraMode) {
        if (moodKey === 'fire') setSpeech('Warm fireplace crackling — cozy Christmas Eve vibes.');
        else if (moodKey === 'magic') setSpeech('Floating golden candles & Northern Lights outside the window!');
        else setSpeech('Quiet winter moonlight — peaceful midnight memories.');
      }
    }
  }

  function setPose(poseName) {
    currentPose = poseName;
    sthEl.setAttribute('data-pose', poseName);
    camPosePills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-mem-pose') === poseName));
    updateViewfinderHud();
  }

  function setCameraMode(on) {
    cameraMode = on;
    sceneEl.classList.toggle('cam-active', on);
    if (on) {
      if (storyPlaying) stopStory();
      updateViewfinderHud();
    }
  }

  // ==========================================
  // SOFT CHRISTMAS MUSIC BOX LULLABY
  // ==========================================
  function stopMusicBox() {
    musicPlaying = false;
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
    if (musicBtn) musicBtn.classList.remove('playing');
  }

  function toggleMusicBox() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (musicPlaying) {
      stopMusicBox();
      setSpeech('Music box paused.');
      return;
    }

    musicPlaying = true;
    musicStep = 0;
    musicBtn.classList.add('playing');
    setSpeech('Playing cozy Christmas music box lullaby...');

    const playNext = () => {
      if (!isActive || !musicPlaying) return;
      window.STH.audio.play('musicBoxNote');
      musicStep += 1;
    };
    playNext();
    musicInterval = setInterval(playNext, 1050);
  }

  // ==========================================
  // 60FPS COZY MEMORY CANVAS ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    embers = Array.from({ length: 24 }, () => ({
      x: Math.random() * W * 0.45,
      y: H * (0.45 + Math.random() * 0.4),
      r: 1.3 + Math.random() * 2.2,
      vx: 8 + Math.random() * 14,
      vy: -16 - Math.random() * 22,
      phase: Math.random() * Math.PI * 2
    }));

    seedWishOrbs();
  }

  function seedWishOrbs() {
    wishOrbs = savedWishes.map((text, idx) => ({
      text,
      x: W * (0.18 + ((idx * 0.21) % 0.66)),
      y: H * (0.24 + ((idx * 0.13) % 0.24)),
      phase: idx * 1.4,
      r: 6 + (idx % 3) * 1.5
    }));
    if (wishCountEl) wishCountEl.textContent = `${savedWishes.length} ${savedWishes.length === 1 ? 'WISH' : 'WISHES'}`;
  }

  function spawnGlobeSwirl(count = 36) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 20 + Math.random() * 90;
      snowSwirl.push({
        x: W * 0.5 + Math.cos(a) * dist,
        y: H * 0.56 + Math.sin(a) * (dist * 0.6),
        vx: (Math.random() - 0.5) * 90,
        vy: -55 - Math.random() * 85,
        r: 2 + Math.random() * 3.5,
        gold: i % 3 === 0,
        life: 1.8 + Math.random() * 1.1,
        maxLife: 2.9
      });
    }
  }

  function spawnWarmHearts(count = 14) {
    for (let i = 0; i < count; i++) {
      heartPuffs.push({
        x: W * 0.5 + (Math.random() - 0.5) * 100,
        y: H * 0.58 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 34,
        vy: -42 - Math.random() * 44,
        size: 8 + Math.random() * 7,
        color: i % 2 === 0 ? '#ff85b3' : '#ffd966',
        life: 1.5 + Math.random() * 0.8,
        maxLife: 2.3
      });
    }
  }

  function drawMiniHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.5, -size * 0.5, -size * 1.1, 0, -size * 0.35);
    ctx.bezierCurveTo(size * 0.5, -size * 1.1, size, -size * 0.5, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function updateCanvas(dt) {
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    // 1. Warm Fireplace Embers / Magic Motes
    if (extraFireEmbers) {
      for (const e of embers) {
        e.phase += dt * 3;
        e.x += (e.vx + Math.sin(e.phase) * 9) * dt;
        e.y += e.vy * dt;
        if (e.y < H * 0.14 || e.x > W + 10) {
          e.x = currentMood === 'fire' ? Math.random() * W * 0.32 : Math.random() * W;
          e.y = H * (0.58 + Math.random() * 0.28);
        }
        const alpha = 0.35 + 0.5 * Math.sin(e.phase * 1.3);
        ctx.fillStyle =
          currentMood === 'moon'
            ? `rgba(180, 224, 255, ${alpha})`
            : currentMood === 'magic'
            ? `rgba(255, 232, 146, ${alpha})`
            : `rgba(255, 168, 88, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. User's Floating Wish Stars!
    for (const w of wishOrbs) {
      w.phase += dt * 1.9;
      const wx = w.x + Math.sin(w.phase) * 14;
      const wy = w.y + Math.cos(w.phase * 0.8) * 10;
      const pulse = 0.72 + 0.28 * Math.sin(w.phase * 2.2);

      const g = ctx.createRadialGradient(wx, wy, 1, wx, wy, w.r * 3.2);
      g.addColorStop(0, `rgba(255, 245, 198, ${pulse})`);
      g.addColorStop(0.5, `rgba(244, 201, 122, ${pulse * 0.45})`);
      g.addColorStop(1, 'rgba(244, 201, 122, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(wx, wy, w.r * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffdf0';
      ctx.beginPath();
      ctx.arc(wx, wy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Snow Globe Swirl Particles
    if (globeSnowActive && Math.random() < 0.25) spawnGlobeSwirl(1);
    for (let i = snowSwirl.length - 1; i >= 0; i--) {
      const s = snowSwirl[i];
      s.life -= dt;
      s.vy += 65 * dt;
      s.x += (s.vx + Math.sin(elapsed * 4 + i) * 24) * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) { snowSwirl.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life / 0.6);
      ctx.fillStyle = s.gold ? '#ffd966' : '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Floating Warm Hearts
    for (let i = heartPuffs.length - 1; i >= 0; i--) {
      const h = heartPuffs[i];
      h.life -= dt;
      h.x += (h.vx + Math.sin(elapsed * 3 + i) * 14) * dt;
      h.y += h.vy * dt;
      if (h.life <= 0) { heartPuffs.splice(i, 1); continue; }
      drawMiniHeart(h.x, h.y, h.size, h.color, Math.min(1, h.life / 0.55));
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
  // MEMORY FRAME GALLERY MODAL
  // ==========================================
  function renderMemoryFrame(idx) {
    currentMemoryIdx = (idx + MEMORIES.length) % MEMORIES.length;
    const item = MEMORIES[currentMemoryIdx];
    frameImg.src = item.img;
    frameTag.textContent = item.tag;
    frameTitle.textContent = item.title;
    frameDesc.textContent = item.desc;

    memCardBtns.forEach((btn) => {
      if (Number(btn.getAttribute('data-mem-idx')) === currentMemoryIdx) {
        btn.classList.add('seen');
      }
    });
  }

  function openMemoryFrame(idx) {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('album');
    window.STH.audio.play('pageFlip');
    renderMemoryFrame(idx);
    frameModal.classList.add('open');
  }

  framePrev.addEventListener('click', () => {
    window.STH.audio.play('pageFlip');
    renderMemoryFrame(currentMemoryIdx - 1);
  });

  frameNext.addEventListener('click', () => {
    window.STH.audio.play('pageFlip');
    renderMemoryFrame(currentMemoryIdx + 1);
  });

  frameClose.addEventListener('click', () => frameModal.classList.remove('open'));
  frameModal.addEventListener('click', (e) => { if (e.target === frameModal) frameModal.classList.remove('open'); });

  // ==========================================
  // WAX-SEALED EDITABLE CHRISTMAS LETTER MODAL
  // ==========================================
  function renderLetterDisplay() {
    letterTitleDisp.textContent = savedLetter.title;
    letterBodyDisp.textContent = savedLetter.body;
    letterSignDisp.textContent = savedLetter.sign;
    letterTitleInput.value = savedLetter.title;
    letterBodyInput.value = savedLetter.body;
    letterSignInput.value = savedLetter.sign;
  }

  function openLetterModal() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('letter');
    renderLetterDisplay();
    letterEditor.classList.add('hidden');

    if (letterOpened) {
      letterSealWrap.classList.add('hidden');
      letterPaperWrap.classList.remove('hidden');
    } else {
      letterSealWrap.classList.remove('hidden');
      letterPaperWrap.classList.add('hidden');
    }
    letterModal.classList.add('open');
  }

  letterOpenSealBtn.addEventListener('click', () => {
    letterOpened = true;
    window.STH.audio.play('waxSeal');
    spawnWarmHearts(14);
    letterSealWrap.classList.add('hidden');
    letterPaperWrap.classList.remove('hidden');
    setSpeech('You opened the Christmas letter! You can even customize the message.');
  });

  letterEditToggle.addEventListener('click', () => {
    letterEditor.classList.toggle('hidden');
  });

  letterSaveBtn.addEventListener('click', () => {
    savedLetter = {
      title: letterTitleInput.value.trim() || DEFAULT_LETTER.title,
      body: letterBodyInput.value.trim() || DEFAULT_LETTER.body,
      sign: letterSignInput.value.trim() || DEFAULT_LETTER.sign
    };
    try { localStorage.setItem('sth_ch7_letter', JSON.stringify(savedLetter)); } catch (e) {}
    renderLetterDisplay();
    letterEditor.classList.add('hidden');
    window.STH.audio.play('wishChime');
    spawnWarmHearts(10);
    setSpeech('Personal Christmas letter saved!');
  });

  letterCloseBtn.addEventListener('click', () => letterModal.classList.remove('open'));
  letterModal.addEventListener('click', (e) => { if (e.target === letterModal) letterModal.classList.remove('open'); });

  // ==========================================
  // CHRISTMAS WISH STAR MODAL
  // ==========================================
  function renderWishChips() {
    wishListPills.innerHTML = '';
    if (savedWishes.length === 0) {
      wishListPills.innerHTML = '<span class="wish-chip">No wishes launched yet — make the first one!</span>';
      return;
    }
    savedWishes.forEach((w) => {
      const sp = document.createElement('span');
      sp.className = 'wish-chip';
      sp.textContent = `★ ${w}`;
      wishListPills.appendChild(sp);
    });
  }

  function openWishModal() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('star');
    renderWishChips();
    wishModal.classList.add('open');
  }

  wishLaunchBtn.addEventListener('click', () => {
    const val = wishInput.value.trim();
    if (!val) return;
    savedWishes.push(val);
    if (savedWishes.length > 10) savedWishes.shift();
    try { localStorage.setItem('sth_ch7_wishes', JSON.stringify(savedWishes)); } catch (e) {}
    wishInput.value = '';
    seedWishOrbs();
    renderWishChips();
    window.STH.audio.play('wishChime');
    spawnGlobeSwirl(24);
    wishModal.classList.remove('open');
    setSpeech(`Wish "${val}" is now glowing in the Memory Room!`);
  });

  wishCloseBtn.addEventListener('click', () => wishModal.classList.remove('open'));
  wishModal.addEventListener('click', (e) => { if (e.target === wishModal) wishModal.classList.remove('open'); });

  // ==========================================
  // PRO KEEPSAKE CHRISTMAS CARD CAMERA & PNG EXPORT
  // ==========================================
  function captureKeepsakePhoto() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    triggerFlash();
    window.STH.audio.play('camera');

    const moodInfo = MOODS[currentMood] || MOODS.fire;
    const poseInfo = POSE_META[currentPose] || POSE_META.wave;
    const activePoseImg = poseImgs[currentPose] || poseImgs.wave;

    lastShot = {
      pose: currentPose,
      mood: currentMood,
      frame: currentFrameStyle,
      caption: poseInfo.caption,
      sub: `${moodInfo.title} • Christmas Memory Room`
    };

    keepsakeCard.setAttribute('data-frame', currentFrameStyle);
    photoBg.src = moodInfo.bg;
    photoSth.src = activePoseImg ? activePoseImg.src : 'assets/sth-mem-wave.png?v=24';
    photoBadge.textContent = `MERRY CHRISTMAS • ${moodInfo.label}`;
    photoCaption.textContent = lastShot.caption;
    photoSub.textContent = lastShot.sub;
    photoSaveBtn.textContent = 'Save Card';

    later(() => photoModal.classList.add('open'), 220);
  }

  async function saveKeepsakePng() {
    const out = document.createElement('canvas');
    const cw = 900;
    const ch = 1220;
    out.width = cw;
    out.height = ch;
    const octx = out.getContext('2d');

    const isMid = lastShot.frame === 'midnight';
    octx.fillStyle = isMid ? '#101726' : lastShot.frame === 'cream' ? '#fdf6e9' : '#fffdf7';
    octx.fillRect(0, 0, cw, ch);

    octx.strokeStyle = isMid ? '#6bb9e8' : lastShot.frame === 'cream' ? '#d7b78a' : '#f4c97a';
    octx.lineWidth = 14;
    octx.strokeRect(7, 7, cw - 14, ch - 14);

    const pad = 46;
    const frameW = cw - pad * 2;
    const frameH = Math.round(frameW * 1.25);

    const moodInfo = MOODS[lastShot.mood] || MOODS.fire;
    const bgEl = moodInfo.el;
    const sthImgEl = poseImgs[lastShot.pose] || poseImgs.wave;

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

    if (sthImgEl && sthImgEl.complete && sthImgEl.naturalWidth > 0) {
      const sw = frameW * 0.76;
      const sh = sw * (sthImgEl.naturalHeight / sthImgEl.naturalWidth);
      octx.shadowColor = 'rgba(0,0,0,0.52)';
      octx.shadowBlur = 24;
      octx.shadowOffsetY = 12;
      octx.drawImage(sthImgEl, pad + (frameW - sw) / 2, pad + frameH - sh + 10, sw, sh);
      octx.shadowColor = 'transparent';
    }
    octx.restore();

    octx.fillStyle = isMid ? '#f4c97a' : '#241810';
    octx.font = '800 38px "Fraunces", Georgia, serif';
    octx.textAlign = 'center';
    octx.fillText(lastShot.caption, cw / 2, pad + frameH + 66);

    octx.fillStyle = isMid ? '#c7d9ea' : '#635447';
    octx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    octx.fillText(lastShot.sub, cw / 2, pad + frameH + 106);

    try {
      const blob = await new Promise((r) => out.toBlob(r, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], `sth-memory-${lastShot.pose}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'STH Christmas Memory' });
          photoSaveBtn.textContent = 'Saved!';
          return;
        }
      }
      const link = document.createElement('a');
      link.download = `sth-memory-${lastShot.pose}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      photoSaveBtn.textContent = 'Saved!';
    } catch (e) {
      photoSaveBtn.textContent = 'Take Screenshot';
    }
  }

  photoSaveBtn.addEventListener('click', () => {
    window.STH.audio.play('chime');
    saveKeepsakePng();
  });
  photoCloseBtn.addEventListener('click', () => photoModal.classList.remove('open'));
  photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.remove('open'); });

  // ==========================================
  // AUTO-PLAY HEARTWARMING MEMORY REEL
  // ==========================================
  function stopStory() {
    clearTimers();
    storyPlaying = false;
    sceneEl.classList.remove('story-zoom');
    setStoryBtn('sparkles', 'PLAY MEMORY REEL');
  }

  function playMemoryReel() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (storyPlaying) {
      stopStory();
      setSpeech('Free explore mode — open memories, letters, or make a wish!');
      return;
    }

    setCameraMode(false);
    clearTimers();
    storyPlaying = true;
    sceneEl.classList.add('story-zoom');
    setStoryBtn('pause', 'STOP REEL');

    const beats = [
      { mood: 'fire', pose: 'wave', fx: null, msg: 'Welcome to the Christmas Memory Room. Take a breath by the fire.' },
      { mood: 'fire', pose: 'album', fx: 'page', msg: 'Every trip, every bonk, every 3-hour shower... all saved right here.' },
      { mood: 'magic', pose: 'globe', fx: 'snow', msg: 'Floating candles & winter magic just for you.' },
      { mood: 'magic', pose: 'star', fx: 'wish', msg: 'Make a wish — may your Switzerland dream come true soon.' },
      { mood: 'moon', pose: 'letter', fx: 'hearts', msg: 'A personal Christmas note sealed with a heart...' },
      { mood: 'fire', pose: 'hug', fx: 'hearts', msg: 'Thank you for being you, STH. Ready for the Grand Finale in Ch 8?' }
    ];

    beats.forEach((b, i) => {
      later(() => {
        setMood(b.mood, false);
        setPose(b.pose);
        setSpeech(b.msg);
        if (b.fx === 'page') window.STH.audio.play('pageFlip');
        else if (b.fx === 'snow') { spawnGlobeSwirl(28); window.STH.audio.play('snowGlobe'); }
        else if (b.fx === 'wish') window.STH.audio.play('wishChime');
        else if (b.fx === 'hearts') { spawnWarmHearts(16); window.STH.audio.play('chime'); }
      }, i * 2400);
    });

    later(() => {
      sceneEl.classList.remove('story-zoom');
      storyPlaying = false;
      setStoryBtn('refresh', 'REPLAY MEMORY REEL');
    }, beats.length * 2400);
  }

  // ==========================================
  // EVENT BINDINGS & LIFECYCLE
  // ==========================================
  moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      if (storyPlaying) stopStory();
      setMood(btn.getAttribute('data-mem-mood'), true);
    });
  });

  memTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.getAttribute('data-mem-tab');
      memTabs.forEach((b) => b.classList.remove('active'));
      memPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = document.getElementById(`mem-tab-${t}`);
      if (panel) panel.classList.add('active');
      window.STH.audio.play('chime');
    });
  });

  memCardBtns.forEach((btn) => {
    btn.addEventListener('click', () => openMemoryFrame(Number(btn.getAttribute('data-mem-idx'))));
  });

  actLetterBtn.addEventListener('click', openLetterModal);
  actWishBtn.addEventListener('click', openWishModal);
  wishPillBtn.addEventListener('click', openWishModal);

  actGlobeBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose('globe');
    spawnGlobeSwirl(36);
    window.STH.audio.play('snowGlobe');
    window.STH.app.shakeScreen(stageEl);
    setSpeech('You shook the Christmas snow globe! Golden snow is swirling everywhere.');
  });

  actHugBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setPose(currentPose === 'hug' ? 'heart' : 'hug');
    spawnWarmHearts(18);
    window.STH.audio.play('wishChime');
    setSpeech('STH sent you a giant warm Christmas hug!');
  });

  frameStyleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFrameStyle = btn.getAttribute('data-frame-style');
      frameStyleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      window.STH.audio.play('chime');
      setSpeech(`Keepsake card style set to: ${currentFrameStyle.toUpperCase()}`);
    });
  });

  fxFireBtn.addEventListener('click', () => {
    extraFireEmbers = !extraFireEmbers;
    fxFireBtn.classList.toggle('active', extraFireEmbers);
    window.STH.audio.play('chime');
  });

  fxSnowBtn.addEventListener('click', () => {
    globeSnowActive = !globeSnowActive;
    fxSnowBtn.classList.toggle('active', globeSnowActive);
    if (globeSnowActive) spawnGlobeSwirl(26);
    window.STH.audio.play('snowGlobe');
  });

  openCamBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setCameraMode(true);
    window.STH.audio.play('chime');
  });

  camPosePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const p = pill.getAttribute('data-mem-pose');
      setPose(p);
      if (p === 'globe') spawnGlobeSwirl(20);
      else if (p === 'heart' || p === 'hug') spawnWarmHearts(10);
      window.STH.audio.play('peek');
    });
  });

  shutterBtn.addEventListener('click', captureKeepsakePhoto);
  quickSnapBtn.addEventListener('click', captureKeepsakePhoto);

  camExitBtn.addEventListener('click', () => {
    setCameraMode(false);
    window.STH.audio.play('chime');
  });

  camRandBtn.addEventListener('click', () => {
    const poses = Object.keys(POSE_META);
    const moods = Object.keys(MOODS);
    setMood(moods[Math.floor(Math.random() * moods.length)], false);
    setPose(poses[Math.floor(Math.random() * poses.length)]);
    spawnGlobeSwirl(16);
    window.STH.audio.play('wishChime');
  });

  sthEl.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (storyPlaying) stopStory();
    const cycle = ['wave', 'album', 'letter', 'globe', 'heart', 'star', 'hug'];
    const next = cycle[(cycle.indexOf(currentPose) + 1) % cycle.length];
    setPose(next);
    if (next === 'globe') { spawnGlobeSwirl(26); window.STH.audio.play('snowGlobe'); }
    else if (next === 'heart' || next === 'hug') { spawnWarmHearts(14); window.STH.audio.play('wishChime'); }
    else window.STH.audio.play('peek');
    if (!cameraMode) setSpeech(`${POSE_META[next].caption} — tap the camera anytime to save a card!`);
  });

  musicBtn.addEventListener('click', toggleMusicBox);
  storyBtn.addEventListener('click', playMemoryReel);
  ch7Banana.addEventListener('click', () => window.STH.app.collectBanana('ch7', ch7Banana));
  nextCh8Btn.addEventListener('click', () => window.STH.app.goToScene('ch-8', true));

  window.STH.app.onSceneEnter('ch-7', () => {
    isActive = true;
    stopStory();
    setCameraMode(false);
    setMood('fire', false);
    setPose('wave');
    setSpeech('Cozy fireside memories — open frames, read the letter, or make a wish.');
    requestAnimationFrame(() => {
      resizeCanvas();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
  });

  window.STH.app.onSceneLeave('ch-7', () => {
    isActive = false;
    stopStory();
    stopMusicBox();
    setCameraMode(false);
    frameModal.classList.remove('open');
    letterModal.classList.remove('open');
    wishModal.classList.remove('open');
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