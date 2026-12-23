/* ==========================================
   CHAPTER 3 — THE SHOWER DEPARTMENT
   Real-time 60FPS Rain, Steam, Poppable Bubbles & Cartoon SLIIIIIP!
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-3');
  const bgImg = document.getElementById('bathroom-bg-img');
  const canvas = document.getElementById('ch3-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch3-stage');

  const timerClockEl = document.getElementById('ch3-timer-clock');
  const timerSubEl = document.getElementById('ch3-timer-sub');
  const notesEl = document.getElementById('shower-notes');
  const puddleEl = document.getElementById('slip-puddle');
  const sthEl = document.getElementById('ch3-sth');
  const robeImg = document.getElementById('ch3-robe-img');
  const flyingDuck = document.getElementById('flying-duck');
  const slipBanner = document.getElementById('slip-banner');
  const scoreboardEl = document.getElementById('floor-scoreboard');
  const speechEl = document.getElementById('ch3-speech');
  const stepOutBtn = document.getElementById('ch3-step-out-btn');
  const ch3Banana = document.getElementById('ch3-banana');
  const nextCh4Btn = document.getElementById('to-ch4-btn');

  // Bind real 3D images cleanly
  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }
  bindImage(bgImg, () => bgImg.classList.add('loaded'));
  bindImage(robeImg, () => sthEl.classList.add('robe-loaded'));

  // ==========================================
  // STATE
  // ==========================================
  const DOOR_EXCUSES = [
    'STH: “I JUST GOT IN!! Give me 5 minutes!” 🚿',
    'STH: “Wait! I am doing my 3rd shampoo concert!” 🎤',
    'STH: “The hot water is too good, leave me alone!” ☁️',
    'STH: “Okay fine, coming out now…” (she lied) 🐵'
  ];

  // Start at iconic 03:47:29!
  let timerSeconds = 3 * 3600 + 47 * 60 + 29;
  let clockInterval = null;
  let isActive = false;
  let rafId = null;
  let lastTs = 0;

  let phase = 'shower'; // shower | stepping | slipped
  let waterPower = 1;   // 1 = gentle, 2.5 = waterfall blast
  let knockCount = 0;
  let bubblesPopped = 0;
  let timers = [];

  // Live Canvas Particle Pools
  let W = 390;
  let H = 700;
  let raindrops = [];
  let steamPuffs = [];
  let bubbles = [];
  let splashes = [];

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

  function formatClock(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  function startClock() {
    if (clockInterval) clearInterval(clockInterval);
    timerClockEl.textContent = formatClock(timerSeconds);
    clockInterval = setInterval(() => {
      if (phase === 'shower') {
        timerSeconds += 1;
        timerClockEl.textContent = formatClock(timerSeconds);
      }
    }, 1000);
  }

  function stopClock() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  }

  // ==========================================
  // 60FPS WATER, STEAM, BUBBLES & SPLASH ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Seed gentle rain drops inside the left glass shower stall
    raindrops = Array.from({ length: 46 }, () => ({
      x: W * (0.06 + Math.random() * 0.34),
      y: H * (0.2 + Math.random() * 0.52),
      len: 10 + Math.random() * 14,
      speed: 260 + Math.random() * 180,
      alpha: 0.25 + Math.random() * 0.45
    }));

    // Seed rising translucent steam puffs
    steamPuffs = Array.from({ length: 12 }, () => ({
      x: W * (0.08 + Math.random() * 0.34),
      y: H * (0.35 + Math.random() * 0.38),
      r: 22 + Math.random() * 28,
      vy: -16 - Math.random() * 14,
      vx: (Math.random() - 0.5) * 10,
      alpha: 0.08 + Math.random() * 0.1
    }));
  }

  function spawnBubbles(count = 7, originX = W * 0.72, originY = H * 0.56) {
    for (let i = 0; i < count; i++) {
      if (bubbles.length > 34) bubbles.shift();
      bubbles.push({
        x: originX + (Math.random() - 0.5) * 110,
        y: originY + (Math.random() - 0.5) * 45,
        r: 12 + Math.random() * 16,
        vx: (Math.random() - 0.5) * 32,
        vy: -34 - Math.random() * 44,
        wobble: Math.random() * Math.PI * 2,
        hue: 190 + Math.random() * 60
      });
    }
  }

  function spawnSplashBurst(x, y, count = 28, power = 1) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * Math.random();
      const speed = (95 + Math.random() * 220) * power;
      splashes.push({
        x,
        y,
        vx: Math.cos(angle) * speed * 1.15,
        vy: Math.sin(angle) * speed - 65 * power,
        r: (3 + Math.random() * 5.5) * Math.min(1.4, power),
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#bde3fa' : '#6bb9e8'
      });
    }
  }

  function updateCanvas(dt) {
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    // 1. Rain Shower Stream (left stall)
    const showerActive = phase === 'shower' || waterPower > 1.1;
    if (showerActive) {
      waterPower = Math.max(1, waterPower - dt * 0.35);
      ctx.lineCap = 'round';
      for (const d of raindrops) {
        d.y += d.speed * waterPower * dt;
        if (d.y > H * 0.72) {
          d.y = H * 0.19;
          d.x = W * (0.06 + Math.random() * 0.34);
        }
        ctx.strokeStyle = `rgba(195, 236, 255, ${Math.min(0.85, d.alpha * waterPower)})`;
        ctx.lineWidth = waterPower > 1.3 ? 2 : 1.3;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1, d.y + d.len * waterPower);
        ctx.stroke();
      }
    }

    // 2. Soft Drifting Steam Clouds
    for (const s of steamPuffs) {
      s.y += s.vy * dt;
      s.x += s.vx * dt;
      if (s.y < H * 0.18) {
        s.y = H * 0.68;
        s.x = W * (0.08 + Math.random() * 0.34);
      }
      const grad = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r);
      grad.addColorStop(0, `rgba(220, 245, 255, ${s.alpha * (phase === 'shower' ? 1.2 : 0.6)})`);
      grad.addColorStop(1, 'rgba(220, 245, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Iridescent Poppable Soap Bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.wobble += dt * 3;
      b.x += (b.vx + Math.sin(b.wobble) * 18) * dt;
      b.y += b.vy * dt;

      if (b.y < -30 || b.x < -30 || b.x > W + 30) {
        bubbles.splice(i, 1);
        continue;
      }

      const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      g.addColorStop(0.55, `hsla(${b.hue}, 85%, 78%, 0.24)`);
      g.addColorStop(1, 'rgba(189, 227, 250, 0.65)');

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Glossy highlight dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, Math.max(2, b.r * 0.2), 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Water Splash Droplets (on Slip or Bubble Pop!)
    for (let i = splashes.length - 1; i >= 0; i--) {
      const p = splashes[i];
      p.life -= dt;
      p.vy += 580 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) {
        splashes.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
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

  // Tap Directly on Any Floating Bubble to Pop It!
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = e.clientY - rect.top;

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      const dist = Math.hypot(tx - b.x, ty - b.y);
      if (dist <= b.r + 14) {
        bubbles.splice(i, 1);
        bubblesPopped += 1;
        spawnSplashBurst(b.x, b.y, 7, 0.45);
        window.STH.audio.play('bubble');
        if (bubblesPopped === 5) {
          setSpeech('Popping bubbles while waiting for STH… still waiting 🫧');
        }
        return;
      }
    }
  });

  // ==========================================
  // CLIMAX SEQUENCE: STEP OUT -> PUDDLE -> SLIIIIIP!
  // ==========================================
  function resetToShower() {
    clearTimers();
    phase = 'shower';
    sthEl.classList.remove('stepping-out', 'slipping', 'floored', 'towel-glow');
    sthEl.classList.add('in-shower');
    puddleEl.classList.remove('show');
    slipBanner.classList.remove('pop');
    scoreboardEl.classList.remove('show');
    notesEl.classList.remove('hidden');
    flyingDuck.classList.remove('launch', 'bounce');
    timerSubEl.textContent = '“And she’s still not finished…”';
    stepOutBtn.textContent = '🚪 STEP OUT OF SHOWER';
    setSpeech('Tap objects or pop bubbles while STH vacations in the shower! 🚿');
  }

  function triggerSlipSequence() {
    if (phase === 'stepping' || phase === 'slipped') {
      resetToShower();
      window.STH.audio.play('shower');
      return;
    }

    phase = 'stepping';
    clearTimers();
    notesEl.classList.add('hidden');
    timerSubEl.textContent = 'Finally stepping out… watch the floor!';
    stepOutBtn.textContent = '⏳ WATCH OUT!!';

    // Step 1: STH steps out confidently & puddle appears
    sthEl.classList.remove('in-shower');
    sthEl.classList.add('stepping-out');
    puddleEl.classList.add('show');
    window.STH.audio.play('steps');
    setSpeech('STH: “Aaah, fresh and clean! Only took 3 hours!” ✨');

    // Step 2: SLIIIIIP! Mid-air cartoon spin + flying duck + giant splash + shake!
    later(() => {
      phase = 'slipped';
      sthEl.classList.remove('stepping-out');
      sthEl.classList.add('slipping');
      slipBanner.classList.add('pop');

      flyingDuck.classList.remove('bounce', 'launch');
      void flyingDuck.offsetWidth;
      flyingDuck.classList.add('launch');

      window.STH.audio.play('slip');
      window.STH.audio.play('duck');
      window.STH.app.shakeScreen(stageEl);

      // Giant Canvas 2D Water Splash right at the puddle!
      spawnSplashBurst(W * 0.52, H * 0.68, 42, 1.35);
      spawnBubbles(10, W * 0.52, H * 0.65);
    }, 1050);

    // Step 3: Land dazed + Show STH: 0 — FLOOR: 999 Scoreboard
    later(() => {
      sthEl.classList.remove('slipping');
      sthEl.classList.add('floored');
      slipBanner.classList.remove('pop');
      scoreboardEl.classList.add('show');
      setSpeech('“Some people take showers. STH takes vacations in the bathroom.” 💦');
      stepOutBtn.textContent = '↻ BACK IN SHOWER (REPLAY SLIP)';
    }, 1950);
  }

  // ==========================================
  // 5 INTERACTIVE BATHROOM OBJECT BUTTONS
  // ==========================================
  document.querySelectorAll('.bath-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-bath');
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();

      if (action === 'shower') {
        waterPower = 2.4;
        timerSeconds += 600; // Adds +10 comedic minutes!
        timerClockEl.textContent = formatClock(timerSeconds);
        spawnSplashBurst(W * 0.24, H * 0.64, 16, 0.75);
        window.STH.audio.play('shower');
        setSpeech('Water pressure MAXED! (+10 more minutes added to shower) 🚿💦');
      } else if (action === 'bubbles') {
        spawnBubbles(10, W * 0.65, H * 0.55);
        window.STH.audio.play('bubble');
        setSpeech('Bubble storm! Tap the floating bubbles to pop them! 🫧');
      } else if (action === 'duck') {
        flyingDuck.classList.remove('bounce', 'launch');
        void flyingDuck.offsetWidth;
        flyingDuck.classList.add('bounce');
        spawnBubbles(4, W * 0.5, H * 0.58);
        window.STH.audio.play('duck');
        setSpeech('SQUEAK! 🦆 STH refuses to bathe without emotional support ducky.');
      } else if (action === 'door') {
        window.STH.audio.play('knock');
        window.STH.app.shakeScreen(stageEl);
        const excuse = DOOR_EXCUSES[knockCount % DOOR_EXCUSES.length];
        knockCount += 1;
        setSpeech(excuse);
      } else if (action === 'towel') {
        sthEl.classList.remove('towel-glow');
        void sthEl.offsetWidth;
        sthEl.classList.add('towel-glow');
        setTimeout(() => sthEl.classList.remove('towel-glow'), 1100);
        spawnBubbles(5, W * 0.45, H * 0.52);
        window.STH.audio.play('towel');
        setSpeech('Fluffy warm towel ready… if she EVER leaves the bathroom 🧖‍♀️');
      }
    });
  });

  stepOutBtn.addEventListener('click', triggerSlipSequence);
  puddleEl.addEventListener('click', () => {
    if (phase === 'shower') triggerSlipSequence();
    else {
      spawnSplashBurst(W * 0.52, H * 0.68, 20, 0.8);
      window.STH.audio.play('bubble');
    }
  });

  sthEl.addEventListener('click', () => {
    if (phase === 'shower') {
      window.STH.audio.play('knock');
      setSpeech('STH: “Hey!! Stop peeking, I need 30 more minutes!” 🚿');
    } else if (phase === 'slipped') {
      window.STH.audio.play('duck');
      setSpeech('STH: “The floor attacked me first!!” 💢🐵');
    }
  });

  ch3Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch3', ch3Banana);
  });

  nextCh4Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-4', true);
  });

  // ==========================================
  // CLEAN SCENE LIFECYCLE (ZERO CPU LEAKS)
  // ==========================================
  window.STH.app.onSceneEnter('ch-3', () => {
    isActive = true;
    resetToShower();
    requestAnimationFrame(() => {
      resizeCanvas();
      spawnBubbles(8, W * 0.72, H * 0.55);
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
    startClock();
  });

  window.STH.app.onSceneLeave('ch-3', () => {
    isActive = false;
    stopClock();
    clearTimers();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();