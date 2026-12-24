/* ==========================================
   CHAPTER 6 — VIP LUXURY CHRISTMAS MALL (v23)
   3 Switchable Stores + 10 Poses/Outfits + 3 VIP Card Skins
   + 50% Flash Sale + Mystery VIP Box + Pro Camera Mode + PNG Magazine Export
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-6');
  const bgAtrium = document.getElementById('mall-bg-img');
  const bgBoutique = document.getElementById('mall-boutique-img');
  const bgCafe = document.getElementById('mall-cafe-img');
  const flashEl = document.getElementById('ch6-flash');
  const canvas = document.getElementById('ch6-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch6-stage');

  const walletCardEl = document.getElementById('ch6-wallet-card');
  const cardKickerLabel = document.getElementById('ch6-card-label');
  const balanceEl = document.getElementById('ch6-balance');
  const bagsCountEl = document.getElementById('ch6-bags-count');
  const walletStatusEl = document.getElementById('ch6-wallet-status');
  const walletBarEl = document.getElementById('ch6-wallet-bar');

  const declinedBanner = document.getElementById('ch6-declined-banner');
  const verdictCard = document.getElementById('ch6-verdict-card');
  const sthEl = document.getElementById('ch6-sth');
  const poseImgs = {
    ready: document.getElementById('ch6-ready-img'),
    stars: document.getElementById('ch6-stars-img'),
    swipe: document.getElementById('ch6-swipe-img'),
    bags: document.getElementById('ch6-bags-img'),
    buried: document.getElementById('ch6-buried-img'),
    broke: document.getElementById('ch6-broke-img'),
    proud: document.getElementById('ch6-proud-img'),
    glam: document.getElementById('ch6-glam-img'),
    cozy: document.getElementById('ch6-cozy-img'),
    vip: document.getElementById('ch6-vip-img')
  };

  const speechEl = document.getElementById('ch6-speech');
  const storeBtns = document.querySelectorAll('.store-pill-btn');
  const mallTabs = document.querySelectorAll('.mall-tab');
  const mallPanels = document.querySelectorAll('.mall-tab-panel');
  const itemBtns = document.querySelectorAll('.shop-item-btn');
  const outfitBtns = document.querySelectorAll('[data-shop-outfit]');
  const cardSkinBtns = document.querySelectorAll('[data-card-skin]');
  const perkSaleBtn = document.getElementById('ch6-perk-sale');
  const perkBoxBtn = document.getElementById('ch6-perk-box');
  const perkCamBtn = document.getElementById('ch6-perk-cam');
  const perkRefillBtn = document.getElementById('ch6-perk-refill');
  const spreeBtn = document.getElementById('ch6-spree-btn');
  const receiptBtn = document.getElementById('ch6-receipt-btn');
  const quickSnapBtn = document.getElementById('ch6-quick-snap-btn');
  const ch6Banana = document.getElementById('ch6-banana');
  const nextCh7Btn = document.getElementById('to-ch7-btn');

  // Camera Mode UI
  const vfMetaEl = document.getElementById('ch6-vf-meta');
  const camPosePills = document.querySelectorAll('.mall-cam-pill');
  const shutterBtn = document.getElementById('ch6-shutter-btn');
  const camExitBtn = document.getElementById('ch6-cam-exit-btn');
  const camRandBtn = document.getElementById('ch6-cam-rand-btn');

  // Holiday Magazine Photo Modal
  const magModal = document.getElementById('mall-photo-modal');
  const magBg = document.getElementById('mag-bg');
  const magSth = document.getElementById('mag-sth');
  const magIssue = document.getElementById('mag-issue-tag');
  const magCaption = document.getElementById('mag-caption');
  const magSub = document.getElementById('mag-sub');
  const magSaveBtn = document.getElementById('mag-save-btn');
  const magCloseBtn = document.getElementById('mag-close-btn');

  // Receipt Modal
  const receiptModal = document.getElementById('receipt-modal');
  const receiptListEl = document.getElementById('receipt-list');
  const receiptSpentEl = document.getElementById('receipt-spent');
  const receiptLeftEl = document.getElementById('receipt-left');
  const receiptResetBtn = document.getElementById('receipt-reset-btn');
  const receiptCloseBtn = document.getElementById('receipt-close-btn');

  const STORES = {
    atrium: { label: 'ATRIUM', bg: 'assets/mall.webp?v=22', el: bgAtrium, title: 'Grand Christmas Atrium' },
    boutique: { label: 'BOUTIQUE', bg: 'assets/mall-boutique.webp?v=23', el: bgBoutique, title: 'Luxury Designer Boutique' },
    cafe: { label: 'CAFE', bg: 'assets/mall-cafe.webp?v=23', el: bgCafe, title: 'Parisian Holiday Cafe' }
  };

  const CARD_SKINS = {
    gold: { label: 'STH GOLD CARD', ringA: '#ffd966', ringB: '#6bb9e8' },
    rose: { label: 'STH ROSE PLATINUM', ringA: '#ff85c0', ringB: '#ffd97d' },
    black: { label: 'STH OBSIDIAN VIP', ringA: '#8fd6ff', ringB: '#ffffff' }
  };

  const POSE_META = {
    ready: { label: 'READY', caption: 'Gold Card Unlocked', outfitKey: 'ready' },
    stars: { label: 'STARS', caption: 'I Need Everything Here!', outfitKey: 'ready' },
    swipe: { label: 'SWIPE', caption: 'Contactless Damage Activated', outfitKey: 'ready' },
    bags: { label: 'BAGS', caption: 'Retail Therapy Champion', outfitKey: 'ready' },
    buried: { label: 'BURIED', caption: 'Send Help (And A Bigger Car)', outfitKey: 'ready' },
    broke: { label: 'BROKE', caption: 'Balance: $0.00 (Oops)', outfitKey: 'ready' },
    proud: { label: 'PROUD', caption: 'Zero Regrets Holiday Haul', outfitKey: 'ready' },
    glam: { label: 'GLAM', caption: 'Crimson Velvet Runway Look', outfitKey: 'glam' },
    cozy: { label: 'COZY', caption: 'Teddy Coat & Snow-Bear Bestie', outfitKey: 'cozy' },
    vip: { label: 'VIP', caption: 'VIP Holiday Cape Edition', outfitKey: 'vip' }
  };

  const CATALOG = {
    bag: {
      name: 'Designer Mini Bag',
      price: 280,
      store: 'boutique',
      resultPose: 'glam',
      quote: 'STH: "Tried on the Crimson Coat + Designer Bag! Instant icon."'
    },
    plush: {
      name: 'Snow-Bear & Teddy',
      price: 140,
      store: 'atrium',
      resultPose: 'cozy',
      quote: 'STH: "Fluffy pink teddy + snow-bear plushie = pure happiness!"'
    },
    boots: {
      name: 'VIP Holiday Cape',
      price: 220,
      store: 'boutique',
      resultPose: 'vip',
      quote: 'STH: "Icy-blue velvet cape secured. Bow down to VIP STH!"'
    },
    boba: {
      name: 'Parisian Macarons',
      price: 60,
      store: 'cafe',
      resultPose: 'bags',
      quote: 'STH: "Shopping is cardio. I deserve warm cocoa and macarons!"'
    },
    ring: {
      name: 'Snowflake Crown Set',
      price: 300,
      store: 'boutique',
      resultPose: 'glam',
      quote: 'STH: "Sparkly crown + diamond pendant? Swipe immediately!"'
    }
  };

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgAtrium, () => bgAtrium.classList.add('loaded'));
  bindImage(bgBoutique, () => bgBoutique.classList.add('loaded'));
  bindImage(bgCafe, () => bgCafe.classList.add('loaded'));

  Object.keys(poseImgs).forEach((k) => {
    bindImage(poseImgs[k], () => sthEl.classList.add(`${k}-loaded`));
  });

  // ==========================================
  // STATE
  // ==========================================
  const START_BUDGET = 1000;
  let balance = START_BUDGET;
  let displayBalance = START_BUDGET;
  let cart = [];
  let currentStore = 'atrium';
  let currentPose = 'ready';
  let currentCardSkin = 'gold';
  let flashSale = false;
  let cameraMode = false;
  let busy = false;
  let spreePlaying = false;
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let lastShot = { pose: 'ready', store: 'atrium', caption: '', sub: '' };
  let timers = [];

  let W = 390;
  let H = 700;
  let coins = [];
  let floatTags = [];
  let tapRings = [];
  let confetti = [];
  let sparkles = [];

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

  function setSpreeButton(iconName, label) {
    const ic = window.STH.icons ? window.STH.icons.get(iconName) : '';
    spreeBtn.innerHTML = `<i data-icon="${iconName}">${ic}</i><span>${label}</span>`;
  }

  function getEffectivePrice(basePrice) {
    return flashSale ? Math.round(basePrice * 0.5) : basePrice;
  }

  function formatMoney(num) {
    const safe = Math.max(0, num);
    return `$${safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function updateViewfinderHud() {
    if (!vfMetaEl) return;
    const sLabel = (STORES[currentStore] && STORES[currentStore].label) || 'ATRIUM';
    const pLabel = (POSE_META[currentPose] && POSE_META[currentPose].label) || 'READY';
    vfMetaEl.textContent = `STH VOGUE • ${sLabel} · ${pLabel}`;
  }

  function setStore(storeKey, announce = false) {
    if (!STORES[storeKey]) return;
    currentStore = storeKey;
    sceneEl.setAttribute('data-store', storeKey);
    storeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-mall-store') === storeKey));
    updateViewfinderHud();

    if (announce) {
      window.STH.audio.play('chime');
      if (!cameraMode) {
        if (storeKey === 'atrium') setSpeech('Grand Christmas Atrium — giant tree & glittering mall lights.');
        else if (storeKey === 'boutique') setSpeech('Luxury Designer Boutique — marble floors & VIP handbags.');
        else setSpeech('Parisian Holiday Cafe — pastel macarons & warm espresso.');
      }
    }
  }

  function setCardSkin(skinKey) {
    const skin = CARD_SKINS[skinKey] || CARD_SKINS.gold;
    currentCardSkin = skinKey;
    walletCardEl.setAttribute('data-card-theme', skinKey);
    if (cardKickerLabel) cardKickerLabel.textContent = skin.label;
    cardSkinBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-card-skin') === skinKey));
  }

  function setPose(poseName) {
    currentPose = poseName;
    sthEl.setAttribute('data-pose', poseName);
    verdictCard.classList.toggle('show', poseName === 'proud' && !cameraMode);
    camPosePills.forEach((p) => p.classList.toggle('active', p.getAttribute('data-mall-pose') === poseName));

    const outfitKey = (POSE_META[poseName] && POSE_META[poseName].outfitKey) || 'ready';
    outfitBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-shop-outfit') === outfitKey));
    updateViewfinderHud();
  }

  function setCameraMode(on) {
    cameraMode = on;
    sceneEl.classList.toggle('cam-active', on);
    if (on) {
      clearTimers();
      busy = false;
      spreePlaying = false;
      sceneEl.classList.remove('spree-zoom', 'declined-flash');
      updateViewfinderHud();
    } else {
      verdictCard.classList.toggle('show', currentPose === 'proud');
    }
  }

  function refreshWalletUI() {
    bagsCountEl.textContent = `${cart.length} ${cart.length === 1 ? 'BAG' : 'BAGS'}`;
    const pct = Math.max(0, Math.min(100, (balance / START_BUDGET) * 100));
    walletBarEl.style.width = `${pct}%`;

    walletCardEl.classList.toggle('low', balance > 0 && balance <= 300);
    walletCardEl.classList.toggle('broke', balance <= 0);
    sceneEl.classList.toggle('flash-sale', flashSale);
    if (perkSaleBtn) perkSaleBtn.classList.toggle('active', flashSale);

    if (balance <= 0) {
      walletStatusEl.textContent = 'CARD DECLINED';
      setSpreeButton('refresh', 'REFILL WALLET ($1,000)');
    } else if (flashSale) {
      walletStatusEl.textContent = '50% VIP SALE ON';
      if (!spreePlaying) setSpreeButton('card', 'AUTO SHOPPING SPREE');
    } else if (balance <= 300) {
      walletStatusEl.textContent = 'DANGER ZONE';
      if (!spreePlaying) setSpreeButton('card', 'AUTO SHOPPING SPREE');
    } else {
      walletStatusEl.textContent = 'VIP LIMIT ACTIVE';
      if (!spreePlaying) setSpreeButton('card', 'AUTO SHOPPING SPREE');
    }

    itemBtns.forEach((btn) => {
      const key = btn.getAttribute('data-shop-item');
      const item = CATALOG[key];
      if (!item) return;
      const eff = getEffectivePrice(item.price);
      const priceEl = btn.querySelector('.shop-price');
      if (priceEl) priceEl.textContent = `$${eff}`;
      btn.classList.toggle('too-expensive', eff > balance);
    });
  }

  // ==========================================
  // 60FPS MALL VFX CANVAS ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sparkles = Array.from({ length: 20 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.78,
      r: 1.4 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function spawnCardTapWave() {
    const skin = CARD_SKINS[currentCardSkin] || CARD_SKINS.gold;
    tapRings.push({ x: W * 0.44, y: H * 0.56, r: 16, maxR: 120, life: 0.48, maxLife: 0.48, color: skin.ringA });
    tapRings.push({ x: W * 0.44, y: H * 0.56, r: 10, maxR: 88, life: 0.36, maxLife: 0.36, color: skin.ringB });
  }

  function spawnFloatTag(text, color = '#ff9c8a') {
    floatTags.push({
      x: W * 0.5 + (Math.random() - 0.5) * 44,
      y: H * 0.48,
      text,
      color,
      life: 1.25,
      maxLife: 1.25
    });
  }

  function spawnSpendBurst(price) {
    spawnFloatTag(`-$${price}`, '#ff9c8a');

    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 110 + Math.random() * 170;
      coins.push({
        x: W * 0.48,
        y: H * 0.56,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 50,
        r: 4 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        life: 0.9 + Math.random() * 0.45,
        maxLife: 1.35
      });
    }
  }

  function spawnDivaConfetti(count = 40) {
    const colors = ['#ffd966', '#6bb9e8', '#ff85b3', '#fff8eb', '#d94545'];
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: W * 0.5 + (Math.random() - 0.5) * 80,
        y: H * 0.44 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 200,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 1.6 + Math.random() * 0.9,
        maxLife: 2.5
      });
    }
  }

  function updateCanvas(dt) {
    if (Math.abs(displayBalance - balance) > 0.25) {
      displayBalance += (balance - displayBalance) * Math.min(1, dt * 11);
      balanceEl.textContent = formatMoney(displayBalance);
    } else if (displayBalance !== balance) {
      displayBalance = balance;
      balanceEl.textContent = formatMoney(balance);
    }

    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    // 1. Store-Themed Ambient Sparkles
    for (const sp of sparkles) {
      const glow = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + sp.phase));
      ctx.fillStyle =
        currentStore === 'boutique'
          ? `rgba(255, 212, 232, ${glow})`
          : currentStore === 'cafe'
          ? `rgba(255, 234, 186, ${glow})`
          : `rgba(255, 224, 146, ${glow})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Contactless Card Ripple Rings
    for (let i = tapRings.length - 1; i >= 0; i--) {
      const tr = tapRings[i];
      tr.life -= dt;
      const t = 1 - tr.life / tr.maxLife;
      tr.r = 14 + t * (tr.maxR - 14);
      if (tr.life <= 0) { tapRings.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = 3.5 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Flying Gold Coins
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.life -= dt;
      c.vy += 520 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      if (c.life <= 0) { coins.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life / 0.4);
      ctx.translate(c.x, c.y);
      ctx.scale(Math.cos(c.rot), 1);
      ctx.fillStyle = '#ffd966';
      ctx.strokeStyle = '#a66e12';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. Floating Price / Bonus Tags
    for (let i = floatTags.length - 1; i >= 0; i--) {
      const ft = floatTags[i];
      ft.life -= dt;
      ft.y -= 48 * dt;
      if (ft.life <= 0) { floatTags.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 0.4);
      ctx.font = '800 18px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1a1008';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 5. Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.life -= dt;
      cf.vy += 260 * dt;
      cf.vx *= 0.99;
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vRot * dt;
      if (cf.life <= 0) { confetti.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, cf.life / 0.5);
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
  // PRO MALL PHOTO CAPTURE + SAVEABLE MAGAZINE PNG!
  // ==========================================
  function captureMallPhoto() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    triggerFlash();
    window.STH.audio.play('camera');

    const storeInfo = STORES[currentStore] || STORES.atrium;
    const poseInfo = POSE_META[currentPose] || POSE_META.ready;
    const activePoseImg = poseImgs[currentPose] || poseImgs.ready;

    lastShot = {
      pose: currentPose,
      store: currentStore,
      caption: poseInfo.caption,
      sub: `${storeInfo.title} • Balance: ${formatMoney(balance)}`
    };

    magBg.src = storeInfo.bg;
    magSth.src = activePoseImg ? activePoseImg.src : 'assets/sth-shop-ready.webp?v=22';
    magIssue.textContent = `DEC 25 • ${storeInfo.label}`;
    magCaption.textContent = lastShot.caption;
    magSub.textContent = lastShot.sub;
    magSaveBtn.textContent = 'Save Photo';

    later(() => {
      magModal.classList.add('open');
    }, 220);
  }

  async function saveMallPhotoPng() {
    const out = document.createElement('canvas');
    const cw = 900;
    const ch = 1220;
    out.width = cw;
    out.height = ch;
    const octx = out.getContext('2d');

    octx.fillStyle = '#fffdf8';
    octx.fillRect(0, 0, cw, ch);

    const pad = 42;
    const frameW = cw - pad * 2;
    const frameH = Math.round(frameW * 1.25);

    const storeInfo = STORES[lastShot.store] || STORES.atrium;
    const bgEl = storeInfo.el;
    const sthImgEl = poseImgs[lastShot.pose] || poseImgs.ready;

    octx.save();
    octx.beginPath();
    octx.rect(pad, pad, frameW, frameH);
    octx.clip();

    if (bgEl && bgEl.complete && bgEl.naturalWidth > 0) {
      const scale = Math.max(frameW / bgEl.naturalWidth, frameH / bgEl.naturalHeight);
      const dw = bgEl.naturalWidth * scale;
      const dh = bgEl.naturalHeight * scale;
      const dx = pad + (frameW - dw) / 2;
      const dy = pad + (frameH - dh) * 0.44;
      octx.drawImage(bgEl, dx, dy, dw, dh);
    } else {
      octx.fillStyle = '#22170e';
      octx.fillRect(pad, pad, frameW, frameH);
    }

    // Magazine masthead
    octx.fillStyle = 'rgba(255, 248, 232, 0.94)';
    octx.font = '800 64px "Fraunces", Georgia, serif';
    octx.textAlign = 'center';
    octx.shadowColor = 'rgba(0,0,0,0.6)';
    octx.shadowBlur = 18;
    octx.fillText('STH VOGUE', cw / 2, pad + 78);
    octx.shadowColor = 'transparent';

    if (sthImgEl && sthImgEl.complete && sthImgEl.naturalWidth > 0) {
      const sw = frameW * 0.78;
      const sh = sw * (sthImgEl.naturalHeight / sthImgEl.naturalWidth);
      const sx = pad + (frameW - sw) / 2;
      const sy = pad + frameH - sh + 12;
      octx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      octx.shadowBlur = 24;
      octx.shadowOffsetY = 12;
      octx.drawImage(sthImgEl, sx, sy, sw, sh);
      octx.shadowColor = 'transparent';
    }

    // Issue badge
    octx.fillStyle = 'rgba(20, 14, 9, 0.85)';
    octx.fillRect(pad + frameW - 230, pad + frameH - 64, 210, 44);
    octx.strokeStyle = 'rgba(244, 201, 122, 0.75)';
    octx.lineWidth = 2;
    octx.strokeRect(pad + frameW - 230, pad + frameH - 64, 210, 44);
    octx.fillStyle = '#f4c97a';
    octx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    octx.textAlign = 'center';
    octx.fillText(`DEC 25 • ${storeInfo.label}`, pad + frameW - 125, pad + frameH - 35);
    octx.restore();

    octx.fillStyle = '#241911';
    octx.font = '700 38px "Fredoka", sans-serif';
    octx.textAlign = 'center';
    octx.fillText(lastShot.caption, cw / 2, pad + frameH + 66);

    octx.fillStyle = '#62564c';
    octx.font = '600 23px "Plus Jakarta Sans", sans-serif';
    octx.fillText(lastShot.sub, cw / 2, pad + frameH + 106);

    try {
      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], `sth-mall-${lastShot.pose}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'STH Holiday Shopping' });
          magSaveBtn.textContent = 'Saved!';
          return;
        }
      }
      const link = document.createElement('a');
      link.download = `sth-mall-${lastShot.pose}.png`;
      link.href = out.toDataURL('image/png');
      link.click();
      magSaveBtn.textContent = 'Saved!';
    } catch (e) {
      magSaveBtn.textContent = 'Take Screenshot';
    }
  }

  magSaveBtn.addEventListener('click', () => {
    window.STH.audio.play('chime');
    saveMallPhotoPng();
  });

  magCloseBtn.addEventListener('click', () => magModal.classList.remove('open'));
  magModal.addEventListener('click', (e) => {
    if (e.target === magModal) magModal.classList.remove('open');
  });

  // ==========================================
  // SHOPPING, WARDROBE & VIP PERKS LOGIC
  // ==========================================
  function resetMall() {
    clearTimers();
    busy = false;
    spreePlaying = false;
    flashSale = false;
    balance = START_BUDGET;
    displayBalance = START_BUDGET;
    balanceEl.textContent = formatMoney(START_BUDGET);
    cart = [];
    sceneEl.classList.remove('spree-zoom', 'declined-flash');
    declinedBanner.classList.remove('pop');
    setCameraMode(false);
    setStore('atrium', false);
    setPose('ready');
    refreshWalletUI();
    setSpeech('Switch stores, try on luxury outfits, shop, or snap magazine photos!');
  }

  function triggerBrokeToProudClimax() {
    busy = true;
    balance = 0;
    refreshWalletUI();

    sceneEl.classList.add('declined-flash');
    declinedBanner.classList.add('pop');
    setPose('broke');
    window.STH.audio.play('cardDeclined');
    window.STH.app.shakeScreen(stageEl);
    setSpeech('BALANCE: $0.00! Even dust puffs came out of her wallet...');

    later(() => {
      sceneEl.classList.remove('declined-flash', 'spree-zoom');
      declinedBanner.classList.remove('pop');
      setPose('proud');
      spawnDivaConfetti(48);
      window.STH.audio.play('confettiPop');
      setSpeech('STH: "Financially irresponsible, emotionally satisfied. Zero regrets!"');
      busy = false;
      spreePlaying = false;
      refreshWalletUI();
    }, 1750);
  }

  function buyItem(itemKey) {
    const item = CATALOG[itemKey];
    if (!item || busy) return;

    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (balance <= 0) {
      triggerBrokeToProudClimax();
      return;
    }

    const effPrice = getEffectivePrice(item.price);
    if (effPrice > balance) {
      declinedBanner.classList.add('pop');
      setPose('broke');
      window.STH.audio.play('cardDeclined');
      window.STH.app.shakeScreen(stageEl);
      setSpeech(`Not enough for ${item.name} ($${effPrice})! Turn on 50% Sale or open Mystery Box in Perks!`);
      later(() => {
        declinedBanner.classList.remove('pop');
        if (balance > 0) setPose(cart.length >= 3 ? 'buried' : 'bags');
      }, 1450);
      return;
    }

    busy = true;
    clearTimers();

    // Auto-walk to the matching mall room for extra immersion!
    if (item.store && item.store !== currentStore) {
      setStore(item.store, false);
    }

    // Frame 1: Starry-eyed excitement!
    setPose('stars');
    window.STH.audio.play('peek');
    setSpeech(`STH spotted ${item.name} ($${effPrice})!`);

    // Frame 2: Gold card swipe + contactless wave + cha-ching!
    later(() => {
      balance = Math.max(0, balance - effPrice);
      cart.push({ name: item.name, price: effPrice, sale: flashSale });
      refreshWalletUI();

      setPose('swipe');
      spawnCardTapWave();
      spawnSpendBurst(effPrice);
      window.STH.audio.play('cardTap');
      window.STH.audio.play('chaChing');
      setSpeech(item.quote);
    }, 430);

    // Frame 3: Try on the matching outfit OR buried under bags OR $0.00 climax!
    later(() => {
      if (balance <= 0) {
        triggerBrokeToProudClimax();
      } else if (cart.length >= 4 && cart.length % 2 === 0) {
        setPose('buried');
        window.STH.audio.play('bagRustle');
        window.STH.app.shakeScreen(stageEl);
        setSpeech('Too many bags! She can barely see over the shopping mountain!');
        busy = false;
      } else {
        setPose(item.resultPose || 'bags');
        if (item.resultPose === 'glam' || item.resultPose === 'vip') spawnDivaConfetti(22);
        window.STH.audio.play('bagRustle');
        busy = false;
      }
    }, 1020);
  }

  // Mystery VIP Gift Box Perk!
  function openMysteryBox() {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    const roll = Math.floor(Math.random() * 4);
    spawnDivaConfetti(28);
    window.STH.audio.play('confettiPop');

    if (roll === 0) {
      balance += 250;
      refreshWalletUI();
      spawnFloatTag('+$250 VIP', '#9be8b8');
      setPose('stars');
      setSpeech('MYSTERY BOX: +$250 VIP Christmas Cashback added to your card!');
    } else if (roll === 1) {
      flashSale = true;
      refreshWalletUI();
      spawnFloatTag('50% OFF!', '#ffd966');
      setPose('vip');
      setSpeech('MYSTERY BOX: Instant 50% OFF VIP Flash Sale unlocked!');
    } else if (roll === 2) {
      setStore('boutique', false);
      setPose('glam');
      spawnFloatTag('FREE GLAM', '#ff85c0');
      setSpeech('MYSTERY BOX: Free Crimson Velvet Runway Makeover unlocked!');
    } else {
      setStore('cafe', false);
      setPose('cozy');
      spawnFloatTag('COZY BEAR', '#bde3fa');
      setSpeech('MYSTERY BOX: Free Fluffy Pink Teddy + Snow-Bear Plushie!');
    }
  }

  // 1-Tap Full 10-Pose Multi-Store Auto Shopping Spree!
  function runAutoSpree() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (balance <= 0 && !spreePlaying) {
      resetMall();
      window.STH.audio.play('chime');
      setSpeech('Wallet refilled to $1,000.00! Ready for round two.');
      return;
    }

    if (spreePlaying || busy) return;

    resetMall();
    spreePlaying = true;
    busy = true;
    sceneEl.classList.add('spree-zoom');
    setSpreeButton('sparkles', 'VIP SPREE LIVE...');

    const sequence = [
      { key: 'bag', store: 'boutique', pose: 'glam' },
      { key: 'plush', store: 'atrium', pose: 'cozy' },
      { key: 'boots', store: 'boutique', pose: 'vip' },
      { key: 'boba', store: 'cafe', pose: 'buried' },
      { key: 'ring', store: 'atrium', pose: 'bags' }
    ];

    sequence.forEach((step, idx) => {
      const item = CATALOG[step.key];
      const baseTime = idx * 1450;

      later(() => {
        setStore(step.store, false);
        setPose('stars');
        setSpeech(`Spotted ${item.name} ($${item.price})!`);
      }, baseTime);

      later(() => {
        balance = Math.max(0, balance - item.price);
        cart.push({ name: item.name, price: item.price, sale: false });
        refreshWalletUI();
        setPose('swipe');
        spawnCardTapWave();
        spawnSpendBurst(item.price);
        window.STH.audio.play('cardTap');
        window.STH.audio.play('chaChing');
        setSpeech(item.quote);
      }, baseTime + 420);

      later(() => {
        setPose(step.pose);
        window.STH.audio.play('bagRustle');
        if (step.pose === 'buried') window.STH.app.shakeScreen(stageEl);
        if (step.pose === 'glam' || step.pose === 'vip') spawnDivaConfetti(18);
      }, baseTime + 900);
    });

    later(() => {
      setStore('atrium', false);
      triggerBrokeToProudClimax();
    }, sequence.length * 1450 + 250);
  }

  // ==========================================
  // LIVE PAPER RECEIPT MODAL
  // ==========================================
  function openReceipt() {
    window.STH.audio.play('bagRustle');
    receiptListEl.innerHTML = '';

    if (cart.length === 0) {
      const li = document.createElement('li');
      li.innerHTML = '<span>No damage yet...</span><span>$0.00</span>';
      receiptListEl.appendChild(li);
    } else {
      cart.forEach((item, idx) => {
        const li = document.createElement('li');
        const tag = item.sale ? ' (50%)' : '';
        li.innerHTML = `<span>${idx + 1}. ${item.name}${tag}</span><span>$${item.price}.00</span>`;
        receiptListEl.appendChild(li);
      });
    }

    const totalSpent = cart.reduce((acc, it) => acc + it.price, 0);
    receiptSpentEl.textContent = formatMoney(totalSpent);
    receiptLeftEl.textContent = formatMoney(balance);
    receiptModal.classList.add('open');
  }

  receiptBtn.addEventListener('click', openReceipt);
  receiptCloseBtn.addEventListener('click', () => receiptModal.classList.remove('open'));
  receiptModal.addEventListener('click', (e) => {
    if (e.target === receiptModal) receiptModal.classList.remove('open');
  });

  receiptResetBtn.addEventListener('click', () => {
    receiptModal.classList.remove('open');
    resetMall();
    window.STH.audio.play('chime');
    setSpeech('Fresh $1,000.00 loaded onto STH’s VIP card!');
  });

  // ==========================================
  // EVENT BINDINGS
  // ==========================================
  storeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      setStore(btn.getAttribute('data-mall-store'), true);
    });
  });

  mallTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.getAttribute('data-mall-tab');
      mallTabs.forEach((b) => b.classList.remove('active'));
      mallPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      const targetPanel = document.getElementById(`mall-tab-${t}`);
      if (targetPanel) targetPanel.classList.add('active');
      window.STH.audio.play('chime');
    });
  });

  itemBtns.forEach((btn) => {
    btn.addEventListener('click', () => buyItem(btn.getAttribute('data-shop-item')));
  });

  outfitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (busy) return;
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      const outfit = btn.getAttribute('data-shop-outfit');
      setPose(outfit);
      spawnDivaConfetti(18);
      window.STH.audio.play('dye');
      const lines = {
        ready: 'Classic sky-blue shopping coat with gold card ready!',
        glam: 'Crimson velvet coat + snowflake crown — pure runway energy!',
        cozy: 'Fluffy pastel-pink teddy jacket + snow-bear bestie!',
        vip: 'Icy-blue embroidered VIP cape — main character unlocked!'
      };
      setSpeech(lines[outfit] || 'New look equipped!');
    });
  });

  cardSkinBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();
      const skin = btn.getAttribute('data-card-skin');
      setCardSkin(skin);
      spawnCardTapWave();
      window.STH.audio.play('cardTap');
      setSpeech(`Upgraded card skin to ${CARD_SKINS[skin].label}!`);
    });
  });

  perkSaleBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    flashSale = !flashSale;
    refreshWalletUI();
    window.STH.audio.play('chaChing');
    if (flashSale) {
      spawnFloatTag('50% OFF!', '#ffd966');
      setSpeech('VIP 50% FLASH SALE ACTIVATED! Everything is half price!');
    } else {
      setSpeech('Flash Sale ended — back to luxury full prices.');
    }
  });

  perkBoxBtn.addEventListener('click', openMysteryBox);

  perkCamBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    setCameraMode(true);
    window.STH.audio.play('chime');
  });

  perkRefillBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    balance = START_BUDGET;
    refreshWalletUI();
    spawnFloatTag('+$1,000', '#9be8b8');
    window.STH.audio.play('chaChing');
    setSpeech('Card refilled back to $1,000.00! Keep shopping!');
  });

  // Camera Mode Controls
  camPosePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const p = pill.getAttribute('data-mall-pose');
      setPose(p);
      window.STH.audio.play('peek');
    });
  });

  shutterBtn.addEventListener('click', captureMallPhoto);
  quickSnapBtn.addEventListener('click', captureMallPhoto);

  camExitBtn.addEventListener('click', () => {
    setCameraMode(false);
    window.STH.audio.play('chime');
    setSpeech('Exited Camera Mode. Tap the floating shutter anytime!');
  });

  camRandBtn.addEventListener('click', () => {
    const poses = Object.keys(POSE_META);
    const storeKeys = Object.keys(STORES);
    setStore(storeKeys[Math.floor(Math.random() * storeKeys.length)], false);
    setPose(poses[Math.floor(Math.random() * poses.length)]);
    spawnDivaConfetti(14);
    window.STH.audio.play('dye');
  });

  spreeBtn.addEventListener('click', runAutoSpree);

  // Tap STH directly to cycle outfits/poses!
  sthEl.addEventListener('click', () => {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    const cycle = ['ready', 'glam', 'cozy', 'vip', 'bags', 'buried', 'proud'];
    const next = cycle[(cycle.indexOf(currentPose) + 1) % cycle.length];
    setPose(next);
    window.STH.audio.play('peek');
    if (!cameraMode && POSE_META[next]) {
      setSpeech(`Pose: ${POSE_META[next].caption} — tap the camera to snap!`);
    }
  });

  ch6Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch6', ch6Banana);
  });

  nextCh7Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-7', true);
  });

  window.STH.app.onSceneEnter('ch-6', () => {
    isActive = true;
    resetMall();
    requestAnimationFrame(() => {
      resizeCanvas();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
  });

  window.STH.app.onSceneLeave('ch-6', () => {
    isActive = false;
    clearTimers();
    setCameraMode(false);
    receiptModal.classList.remove('open');
    magModal.classList.remove('open');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();