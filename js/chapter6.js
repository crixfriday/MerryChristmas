/* ==========================================
   CHAPTER 6 — MONKEY'S CHRISTMAS SHOPPING (8-ASSET PRO)
   $1,000.00 -> $0.00 Interactive Spree + 7 Poses + Live Receipt
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-6');
  const bgImg = document.getElementById('mall-bg-img');
  const canvas = document.getElementById('ch6-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch6-stage');

  const walletCardEl = document.getElementById('ch6-wallet-card');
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
    proud: document.getElementById('ch6-proud-img')
  };

  const speechEl = document.getElementById('ch6-speech');
  const itemBtns = document.querySelectorAll('.shop-item-btn');
  const spreeBtn = document.getElementById('ch6-spree-btn');
  const receiptBtn = document.getElementById('ch6-receipt-btn');
  const ch6Banana = document.getElementById('ch6-banana');
  const nextCh7Btn = document.getElementById('to-ch7-btn');

  // Receipt Modal Elements
  const receiptModal = document.getElementById('receipt-modal');
  const receiptListEl = document.getElementById('receipt-list');
  const receiptSpentEl = document.getElementById('receipt-spent');
  const receiptLeftEl = document.getElementById('receipt-left');
  const receiptResetBtn = document.getElementById('receipt-reset-btn');
  const receiptCloseBtn = document.getElementById('receipt-close-btn');

  const CATALOG = {
    bag: { name: 'Designer Mini Bag', price: 280, quote: 'STH: "It matches my coat, so it is basically an investment!"' },
    plush: { name: 'Giant Snow Plushie', price: 140, quote: 'STH: "Emergency emotional support plushie secured."' },
    boots: { name: 'Cozy Winter Boots', price: 220, quote: 'STH: "My feet deserve VIP treatment too!"' },
    boba: { name: 'Matcha & Hot Cocoa', price: 60, quote: 'STH: "Shopping is cardio. I need fuel."' },
    ring: { name: 'Snowflake Ring', price: 300, quote: 'STH: "Sparkly! Add to bag immediately!"' }
  };

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgImg, () => bgImg.classList.add('loaded'));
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
  let currentPose = 'ready';
  let busy = false;
  let spreePlaying = false;
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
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

  function setPose(poseName) {
    currentPose = poseName;
    sthEl.setAttribute('data-pose', poseName);
    verdictCard.classList.toggle('show', poseName === 'proud');
  }

  function formatMoney(num) {
    const safe = Math.max(0, num);
    return `$${safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function refreshWalletUI() {
    bagsCountEl.textContent = `${cart.length} ${cart.length === 1 ? 'BAG' : 'BAGS'}`;
    const pct = Math.max(0, (balance / START_BUDGET) * 100);
    walletBarEl.style.width = `${pct}%`;

    walletCardEl.classList.toggle('low', balance > 0 && balance <= 300);
    walletCardEl.classList.toggle('broke', balance <= 0);

    if (balance <= 0) {
      walletStatusEl.textContent = 'CARD DECLINED';
      setSpreeButton('refresh', 'REFILL WALLET ($1,000)');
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
      btn.classList.toggle('too-expensive', Boolean(item && item.price > balance));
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

    sparkles = Array.from({ length: 18 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H * 0.78,
      r: 1.4 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function spawnCardTapWave() {
    tapRings.push({ x: W * 0.42, y: H * 0.56, r: 16, maxR: 115, life: 0.48, maxLife: 0.48, color: '#ffd966' });
    tapRings.push({ x: W * 0.42, y: H * 0.56, r: 10, maxR: 85, life: 0.36, maxLife: 0.36, color: '#6bb9e8' });
  }

  function spawnSpendBurst(price) {
    floatTags.push({
      x: W * 0.5 + (Math.random() - 0.5) * 44,
      y: H * 0.5,
      text: `-$${price}`,
      color: '#ff9c8a',
      life: 1.15,
      maxLife: 1.15
    });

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

  function spawnDivaConfetti() {
    const colors = ['#ffd966', '#6bb9e8', '#ff85b3', '#fff8eb', '#d94545'];
    for (let i = 0; i < 42; i++) {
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
    // Smoothly roll bank balance numbers down!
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

    // 1. Subtle Golden Atrium Twinkle Motes
    for (const sp of sparkles) {
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.6 + sp.phase));
      ctx.fillStyle = `rgba(255, 224, 146, ${glow})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Contactless Gold Card Ripple Rings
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

    // 4. Floating -$XXX Price Tags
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

    // 5. Diva Celebration Confetti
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
  // SHOPPING LOGIC & 7-POSE COMBO SEQUENCES
  // ==========================================
  function resetMall() {
    clearTimers();
    busy = false;
    spreePlaying = false;
    balance = START_BUDGET;
    displayBalance = START_BUDGET;
    balanceEl.textContent = formatMoney(START_BUDGET);
    cart = [];
    sceneEl.classList.remove('spree-zoom', 'declined-flash');
    declinedBanner.classList.remove('pop');
    setPose('ready');
    refreshWalletUI();
    setSpeech('Gold card ready ($1,000 limit). Tap any boutique item to start!');
  }

  function triggerBrokeToProudClimax() {
    busy = true;
    balance = 0;
    refreshWalletUI();

    // Beat 1: Shocked Empty Wallet + CARD DECLINED!
    sceneEl.classList.add('declined-flash');
    declinedBanner.classList.add('pop');
    setPose('broke');
    window.STH.audio.play('cardDeclined');
    window.STH.app.shakeScreen(stageEl);
    setSpeech('BALANCE: $0.00! Even dust puffs came out of her wallet...');

    // Beat 2: Wait 1.6s -> Proud Diva Peace Sign + Confetti!
    later(() => {
      sceneEl.classList.remove('declined-flash', 'spree-zoom');
      declinedBanner.classList.remove('pop');
      setPose('proud');
      spawnDivaConfetti();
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

    // If not enough funds, trigger dramatic CARD DECLINED!
    if (balance <= 0) {
      triggerBrokeToProudClimax();
      return;
    }

    if (item.price > balance) {
      declinedBanner.classList.add('pop');
      setPose('broke');
      window.STH.audio.play('cardDeclined');
      window.STH.app.shakeScreen(stageEl);
      setSpeech(`Not enough for ${item.name}! Only ${formatMoney(balance)} left — buy something smaller or tap Auto Spree!`);
      later(() => {
        declinedBanner.classList.remove('pop');
        if (balance > 0) setPose(cart.length >= 3 ? 'buried' : 'bags');
      }, 1350);
      return;
    }

    busy = true;
    clearTimers();

    // Frame 1: Starry-eyed excitement!
    setPose('stars');
    window.STH.audio.play('peek');
    setSpeech(`STH spotted ${item.name} ($${item.price})!`);

    // Frame 2: Mischievous gold card swipe + contactless wave + cha-ching!
    later(() => {
      balance = Math.max(0, balance - item.price);
      cart.push(item);
      refreshWalletUI();

      setPose('swipe');
      spawnCardTapWave();
      spawnSpendBurst(item.price);
      window.STH.audio.play('cardTap');
      window.STH.audio.play('chaChing');
      setSpeech(item.quote);
    }, 440);

    // Frame 3: Bags Strut OR Buried Under Mountain OR $0.00 Climax!
    later(() => {
      if (balance <= 0) {
        triggerBrokeToProudClimax();
      } else if (cart.length >= 3) {
        setPose('buried');
        window.STH.audio.play('bagRustle');
        window.STH.app.shakeScreen(stageEl);
        setSpeech('Too many bags!! She can barely see over the mountain!');
        busy = false;
      } else {
        setPose('bags');
        window.STH.audio.play('bagRustle');
        busy = false;
      }
    }, 1050);
  }

  // 1-Tap Full 7-Pose Auto Shopping Spree ($1,000 -> $0.00!)
  function runAutoSpree() {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (balance <= 0 && !spreePlaying) {
      resetMall();
      window.STH.audio.play('chime');
      setSpeech('Wallet refilled to $1,000.00! Let the damage begin again.');
      return;
    }

    if (spreePlaying || busy) return;

    resetMall();
    spreePlaying = true;
    busy = true;
    sceneEl.classList.add('spree-zoom');
    setSpreeButton('sparkles', 'SPENDING FAST...');

    const sequence = ['bag', 'plush', 'boots', 'boba', 'ring']; // Exact total = $1,000!

    sequence.forEach((key, idx) => {
      const item = CATALOG[key];
      const baseTime = idx * 1350;

      later(() => {
        setPose('stars');
        setSpeech(`Spotted ${item.name} ($${item.price})!`);
      }, baseTime);

      later(() => {
        balance = Math.max(0, balance - item.price);
        cart.push(item);
        refreshWalletUI();
        setPose('swipe');
        spawnCardTapWave();
        spawnSpendBurst(item.price);
        window.STH.audio.play('cardTap');
        window.STH.audio.play('chaChing');
        setSpeech(item.quote);
      }, baseTime + 420);

      later(() => {
        if (idx === 1) {
          setPose('bags');
          window.STH.audio.play('bagRustle');
        } else if (idx === 3) {
          setPose('buried');
          window.STH.audio.play('bagRustle');
          window.STH.app.shakeScreen(stageEl);
          setSpeech('Balancing a whole mountain of Christmas bags!');
        }
      }, baseTime + 880);
    });

    // Final $0.00 Climax!
    later(() => {
      triggerBrokeToProudClimax();
    }, sequence.length * 1350 + 250);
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
        li.innerHTML = `<span>${idx + 1}. ${item.name}</span><span>$${item.price}.00</span>`;
        receiptListEl.appendChild(li);
      });
    }

    const totalSpent = START_BUDGET - balance;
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
    setSpeech('Fresh $1,000.00 loaded onto STH’s gold card!');
  });

  // ==========================================
  // EVENT BINDINGS & LIFECYCLE
  // ==========================================
  itemBtns.forEach((btn) => {
    btn.addEventListener('click', () => buyItem(btn.getAttribute('data-shop-item')));
  });

  spreeBtn.addEventListener('click', runAutoSpree);

  sthEl.addEventListener('click', () => {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (balance <= 0) {
      spawnDivaConfetti();
      window.STH.audio.play('confettiPop');
      setSpeech('STH: "Worth every single dollar! Check my receipt!"');
    } else {
      window.STH.audio.play('peek');
      setSpeech('STH: "Don’t just stare — tap a boutique item below!"');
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
    receiptModal.classList.remove('open');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();