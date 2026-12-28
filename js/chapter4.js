/* ==========================================
   CHAPTER 4 — THE SLEEPING KINGDOM (v19 6-POSE PRO)
   Poses: sleep | blinded | grumpy | throw | burrito | burrito-hide
   Turning lights ON while in blanket makes STH yank it completely over her head!
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-4');
  const bgImg = document.getElementById('bedroom-bg-img');
  const flashEl = document.getElementById('ch4-flash');
  const canvas = document.getElementById('ch4-fx-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('ch4-stage');

  const statusTextEl = document.getElementById('ch4-status-text');
  const sleepBarEl = document.getElementById('ch4-sleep-bar');
  const sleepValEl = document.getElementById('ch4-sleep-val');
  const alarmPropBtn = document.getElementById('ch4-alarm-prop');
  const alarmCountTag = document.getElementById('ch4-alarm-tag');
  const wakeBannerEl = document.getElementById('ch4-wake-banner');
  const burritoBadgeEl = document.getElementById('ch4-burrito-badge');
  const burritoBadgeSub = burritoBadgeEl.querySelector('.burrito-badge-sub');

  const sthEl = document.getElementById('ch4-sth');
  const sleepImg = document.getElementById('ch4-sleep-img');
  const blindedImg = document.getElementById('ch4-blinded-img');
  const grumpyImg = document.getElementById('ch4-grumpy-img');
  const throwImg = document.getElementById('ch4-throw-img');
  const burritoImg = document.getElementById('ch4-burrito-img');
  const burritoHideImg = document.getElementById('ch4-burrito-hide-img');

  const speechEl = document.getElementById('ch4-speech');
  const wakeUpBtn = document.getElementById('ch4-wakeup-btn');
  const lightsBtn = document.getElementById('ch4-lights-btn');
  const ch4Banana = document.getElementById('ch4-banana');
  const nextCh5Btn = document.getElementById('to-ch5-btn');

  function bindImage(imgEl, onReady) {
    if (!imgEl) return;
    if (imgEl.complete && imgEl.naturalWidth > 0) onReady();
    else imgEl.addEventListener('load', () => { if (imgEl.naturalWidth > 0) onReady(); });
  }

  bindImage(bgImg, () => bgImg.classList.add('loaded'));
  bindImage(sleepImg, () => sthEl.classList.add('sleep-loaded'));
  bindImage(blindedImg, () => sthEl.classList.add('blinded-loaded'));
  bindImage(grumpyImg, () => sthEl.classList.add('grumpy-loaded'));
  bindImage(throwImg, () => sthEl.classList.add('throw-loaded'));
  bindImage(burritoImg, () => sthEl.classList.add('burrito-loaded'));
  bindImage(burritoHideImg, () => sthEl.classList.add('burrito-hide-loaded'));

  // ==========================================
  // STATE
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;
  let hitstop = 0;

  let pose = 'sleep'; // sleep | blinded | grumpy | throw | burrito | burrito-hide
  let busy = false;
  let lightsOn = false;
  let alarmsThrown = 0;
  let pokeCount = 0;
  let zzzTimer = 0;
  let sizzleTimer = 0;
  let ringPulseTimer = 0;
  let isAlarmRinging = false;
  let snoreInterval = null;
  let timers = [];

  let W = 390;
  let H = 700;
  let zzzList = [];
  let feathers = [];
  let sizzlePuffs = [];
  let sonicRings = [];
  let speedLines = [];
  let flyingClocks = [];
  let clockDebris = [];
  let wallCracks = [];
  let smashPopups = [];

  function isBurrito() {
    return pose === 'burrito' || pose === 'burrito-hide';
  }

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function triggerWhiteFlash() {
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

  function setWakeButton(iconName, label) {
    const ic = window.STH.icons ? window.STH.icons.get(iconName) : '';
    wakeUpBtn.innerHTML = `<i data-icon="${iconName}">${ic}</i><span>${label}</span>`;
  }

  function setPose(nextPose) {
    pose = nextPose;
    sthEl.setAttribute('data-pose', nextPose);
  }

  function updateSleepMeter(value, isShield = false) {
    sleepBarEl.style.width = `${Math.min(100, Math.max(8, value))}%`;
    sleepBarEl.classList.toggle('shield', isShield);
    sleepValEl.textContent = `${value}%`;
  }

  function triggerNudge() {
    sthEl.classList.remove('nudged');
    void sthEl.offsetWidth;
    sthEl.classList.add('nudged');
    setTimeout(() => sthEl.classList.remove('nudged'), 440);
  }

  function triggerBedFlop() {
    setPose('sleep');
    sthEl.classList.remove('flopping');
    void sthEl.offsetWidth;
    sthEl.classList.add('flopping');
    spawnFeathers(8);
    setTimeout(() => sthEl.classList.remove('flopping'), 480);
  }

  // ==========================================
  // 60FPS PRO ANIME VFX ENGINE
  // ==========================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = sceneEl.clientWidth || window.innerWidth;
    H = sceneEl.clientHeight || window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnZzz() {
    zzzList.push({
      x: W * 0.54 + (Math.random() - 0.5) * 34,
      y: H * 0.54,
      size: 13 + Math.random() * 11,
      vx: 10 + Math.random() * 14,
      vy: -26 - Math.random() * 16,
      wobble: Math.random() * Math.PI * 2,
      life: 2.3,
      maxLife: 2.3
    });
  }

  function spawnSizzleSteam(count = 2) {
    for (let i = 0; i < count; i++) {
      sizzlePuffs.push({
        x: W * 0.5 + (Math.random() - 0.5) * 110,
        y: H * 0.58 + (Math.random() - 0.5) * 55,
        r: 7 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 24,
        vy: -42 - Math.random() * 35,
        life: 0.75 + Math.random() * 0.45,
        maxLife: 1.2
      });
    }
  }

  function spawnSonicRing() {
    const rect = alarmPropBtn.getBoundingClientRect();
    const sRect = sceneEl.getBoundingClientRect();
    const cx = rect.width ? rect.left - sRect.left + rect.width / 2 : 42;
    const cy = rect.height ? rect.top - sRect.top + rect.height / 2 : H * 0.62;
    sonicRings.push({ x: cx, y: cy, r: 24, maxR: 135, life: 0.55, maxLife: 0.55 });
  }

  function spawnAnimeSpeedLines() {
    for (let i = 0; i < 16; i++) {
      speedLines.push({
        x: W * 0.1 + Math.random() * W * 0.45,
        y: H * 0.34 + Math.random() * H * 0.4,
        len: 45 + Math.random() * 85,
        vx: 780 + Math.random() * 480,
        width: 1.5 + Math.random() * 2.5,
        life: 0.28 + Math.random() * 0.16,
        maxLife: 0.44
      });
    }
  }

  function spawnFeathers(count = 16) {
    for (let i = 0; i < count; i++) {
      feathers.push({
        x: W * 0.5 + (Math.random() - 0.5) * 90,
        y: H * 0.62 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 145,
        vy: -80 - Math.random() * 110,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5,
        len: 8 + Math.random() * 7,
        life: 1.5 + Math.random() * 0.9,
        maxLife: 2.4
      });
    }
  }

  function launchFlyingAlarm() {
    flyingClocks.push({
      x: W * 0.58,
      y: H * 0.57,
      vx: W * 1.48,
      vy: -260,
      rot: 0,
      vRot: 22,
      trail: [],
      life: 1.1
    });
  }

  function shatterClockAtWall(x, y) {
    hitstop = 0.068;
    wallCracks.push({ x, y, life: 2.4, maxLife: 2.4 });
    smashPopups.push({ x: x - 46, y: y - 18, scale: 0.3, life: 0.72, maxLife: 0.72 });

    const parts = [
      { kind: 'bell', color: '#f4c97a', size: 7 },
      { kind: 'bell', color: '#f4c97a', size: 7 },
      { kind: 'cog', color: '#ffd966', size: 6 },
      { kind: 'cog', color: '#d9c49e', size: 5 },
      { kind: 'shard', color: '#d94545', size: 7 },
      { kind: 'shard', color: '#d94545', size: 6 },
      { kind: 'shard', color: '#fff8eb', size: 5 },
      { kind: 'spring', color: '#bde3fa', size: 8 }
    ];

    parts.forEach((p) => {
      clockDebris.push({
        kind: p.kind,
        color: p.color,
        size: p.size,
        x: x - 6,
        y,
        vx: -(95 + Math.random() * 195),
        vy: -(110 + Math.random() * 190),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 18,
        life: 1.05 + Math.random() * 0.55,
        maxLife: 1.6
      });
    });

    for (let i = 0; i < 14; i++) {
      clockDebris.push({
        kind: 'spark',
        color: i % 2 === 0 ? '#ffd966' : '#ffffff',
        size: 3 + Math.random() * 2.5,
        x: x - 4,
        y,
        vx: -(70 + Math.random() * 220),
        vy: (Math.random() - 0.5) * 260,
        rot: 0,
        vRot: 0,
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
  }

  function drawClockSprite(x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.fillStyle = '#f4c97a';
    ctx.beginPath();
    ctx.arc(-11, -13, 6, 0, Math.PI * 2);
    ctx.arc(11, -13, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d94545';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd97d';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#fff8eb';
    ctx.beginPath();
    ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#181c24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -6.5);
    ctx.moveTo(0, 0);
    ctx.lineTo(5, 2.5);
    ctx.stroke();

    ctx.restore();
  }

  function updateCanvas(dt) {
    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    if (pose === 'sleep' || isBurrito()) {
      zzzTimer -= dt;
      if (zzzTimer <= 0) {
        spawnZzz();
        zzzTimer = isBurrito() ? 0.55 : 0.82;
      }
    }

    if ((pose === 'blinded' || pose === 'burrito-hide') && lightsOn) {
      sizzleTimer -= dt;
      if (sizzleTimer <= 0) {
        spawnSizzleSteam(pose === 'burrito-hide' ? 1 : 2);
        sizzleTimer = pose === 'burrito-hide' ? 0.35 : 0.22;
      }
    }

    if (isAlarmRinging) {
      ringPulseTimer -= dt;
      if (ringPulseTimer <= 0) {
        spawnSonicRing();
        ringPulseTimer = 0.16;
      }
    }

    for (let i = speedLines.length - 1; i >= 0; i--) {
      const sl = speedLines[i];
      sl.life -= dt;
      sl.x += sl.vx * dt;
      if (sl.life <= 0) { speedLines.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = (sl.life / sl.maxLife) * 0.72;
      ctx.strokeStyle = '#fff8eb';
      ctx.lineWidth = sl.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.x - sl.len, sl.y + 8);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = sonicRings.length - 1; i >= 0; i--) {
      const sr = sonicRings[i];
      sr.life -= dt;
      const t = 1 - sr.life / sr.maxLife;
      sr.r = 24 + t * (sr.maxR - 24);
      if (sr.life <= 0) { sonicRings.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.strokeStyle = '#ff6b5e';
      ctx.lineWidth = 3 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = wallCracks.length - 1; i >= 0; i--) {
      const cr = wallCracks[i];
      cr.life -= dt;
      if (cr.life <= 0) { wallCracks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, cr.life / 0.8) * 0.85;
      ctx.strokeStyle = '#101520';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      const branches = [[-36, -24], [-42, 4], [-32, 28], [-18, -36], [-20, 38]];
      branches.forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.moveTo(cr.x, cr.y);
        ctx.lineTo(cr.x + bx * 0.5, cr.y + by * 0.35);
        ctx.lineTo(cr.x + bx, cr.y + by);
        ctx.stroke();
      });
      ctx.restore();
    }

    for (let i = sizzlePuffs.length - 1; i >= 0; i--) {
      const sp = sizzlePuffs[i];
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.r += 16 * dt;
      if (sp.life <= 0) { sizzlePuffs.splice(i, 1); continue; }
      const alpha = (sp.life / sp.maxLife) * 0.52;
      const g = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, sp.r);
      g.addColorStop(0, `rgba(255, 252, 232, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 252, 232, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = zzzList.length - 1; i >= 0; i--) {
      const z = zzzList[i];
      z.life -= dt;
      z.wobble += dt * 3;
      z.x += (z.vx + Math.sin(z.wobble) * 12) * dt;
      z.y += z.vy * dt;
      if (z.life <= 0) { zzzList.splice(i, 1); continue; }
      const alpha = Math.min(1, z.life / 0.7) * Math.min(1, (z.maxLife - z.life) * 3);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.font = `700 ${Math.round(z.size)}px "STH Sans", sans-serif`;
      ctx.fillStyle = '#091120';
      ctx.fillText('Z', z.x + 1.5, z.y + 1.5);
      ctx.fillStyle = isBurrito() ? '#6bb9e8' : '#f4c97a';
      ctx.fillText('Z', z.x, z.y);
      ctx.restore();
    }

    for (let i = feathers.length - 1; i >= 0; i--) {
      const f = feathers[i];
      f.life -= dt;
      f.vy += 155 * dt;
      f.vx *= 0.985;
      f.x += (f.vx + Math.sin(elapsed * 4 + i) * 18) * dt;
      f.y += f.vy * dt;
      f.rot += f.vRot * dt;
      if (f.life <= 0) { feathers.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life / 0.6);
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.len, f.len * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = flyingClocks.length - 1; i >= 0; i--) {
      const cl = flyingClocks[i];
      cl.life -= dt;
      cl.trail.push({ x: cl.x, y: cl.y });
      if (cl.trail.length > 7) cl.trail.shift();

      cl.vy += 520 * dt;
      cl.x += cl.vx * dt;
      cl.y += cl.vy * dt;
      cl.rot += cl.vRot * dt;

      for (let t = 0; t < cl.trail.length; t++) {
        const pt = cl.trail[t];
        const ratio = (t + 1) / cl.trail.length;
        ctx.fillStyle = `rgba(255, 217, 102, ${ratio * 0.38})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 12 * ratio, 0, Math.PI * 2);
        ctx.fill();
      }

      if (cl.x >= W - 16) {
        shatterClockAtWall(W - 10, cl.y);
        window.STH.audio.play('crash');
        window.STH.app.shakeScreen(stageEl);
        flyingClocks.splice(i, 1);
        continue;
      }

      drawClockSprite(cl.x, cl.y, cl.rot);
      if (cl.life <= 0) flyingClocks.splice(i, 1);
    }

    for (let i = clockDebris.length - 1; i >= 0; i--) {
      const d = clockDebris[i];
      d.life -= dt;
      d.vy += 520 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vRot * dt;
      if (d.life <= 0 || d.y > H + 30) { clockDebris.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, d.life / 0.45);
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = d.color;
      ctx.strokeStyle = d.color;

      if (d.kind === 'bell') {
        ctx.beginPath();
        ctx.arc(0, 0, d.size, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
      } else if (d.kind === 'cog') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, d.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.kind === 'spring') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -3);
        ctx.lineTo(-4, 3);
        ctx.lineTo(0, -3);
        ctx.lineTo(4, 3);
        ctx.lineTo(8, -3);
        ctx.stroke();
      } else if (d.kind === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -d.size);
        ctx.lineTo(d.size * 0.8, d.size * 0.6);
        ctx.lineTo(-d.size * 0.8, d.size * 0.4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = smashPopups.length - 1; i >= 0; i--) {
      const sm = smashPopups[i];
      sm.life -= dt;
      sm.scale += (1.08 - sm.scale) * Math.min(1, dt * 18);
      if (sm.life <= 0) { smashPopups.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.min(1, sm.life / 0.25);
      ctx.translate(sm.x, sm.y);
      ctx.rotate(-0.14);
      ctx.scale(sm.scale, sm.scale);
      ctx.font = '800 20px "STH Sans", sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#1b1106';
      ctx.strokeText('SMASH!', -34, 6);
      ctx.fillStyle = '#ffd966';
      ctx.fillText('SMASH!', -34, 6);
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
  // CORE STORY & INTERACTION SEQUENCES
  // ==========================================
  function resetBedroom() {
    clearTimers();
    busy = false;
    isAlarmRinging = false;
    alarmsThrown = 0;
    pokeCount = 0;
    lightsOn = false;
    sceneEl.classList.remove('lights-on', 'action-zoom');
    lightsBtn.classList.remove('active');
    alarmPropBtn.classList.remove('ringing', 'thrown');
    alarmCountTag.textContent = 'ALARM #1';
    wakeBannerEl.classList.remove('pop');
    burritoBadgeEl.classList.remove('show');
    if (burritoBadgeSub) burritoBadgeSub.textContent = 'BLANKET SHIELD: 999%';
    statusTextEl.textContent = "She's not dead. She's just sleeping.";
    setPose('sleep');
    updateSleepMeter(100, false);
    setWakeButton('alarm', "WAKE UP! IT'S CHRISTMAS");
    setSpeech("She's not dead. She's just sleeping. Tap the alarm or poke STH.");
  }

  function activateBurritoMode(reasonText) {
    clearTimers();
    busy = false;
    isAlarmRinging = false;
    sceneEl.classList.remove('action-zoom');
    wakeBannerEl.classList.remove('pop');
    burritoBadgeEl.classList.add('show');
    updateSleepMeter(999, true);
    window.STH.audio.play('burrito');
    window.STH.app.shakeScreen(stageEl);
    spawnFeathers(10);
    setWakeButton('refresh', 'UNWRAP BLANKET (RESET)');

    if (lightsOn) {
      setPose('burrito-hide');
      if (burritoBadgeSub) burritoBadgeSub.textContent = 'FULL TURTLE SHIELD: 1000%';
      statusTextEl.textContent = 'FULL COCOON: 100% LIGHT BLOCKED.';
      setSpeech('Too bright! STH yanked the whole blanket over her head!');
    } else {
      setPose('burrito');
      if (burritoBadgeSub) burritoBadgeSub.textContent = 'BLANKET SHIELD: 999%';
      statusTextEl.textContent = 'SECRET SLEEPING MODE ACTIVATED.';
      setSpeech(reasonText || 'STH pulled the blanket over her head and refuses to wake up.');
    }
  }

  function settleAfterThrow() {
    sceneEl.classList.remove('action-zoom');
    if (lightsOn) {
      setPose('blinded');
      updateSleepMeter(40, false);
      statusTextEl.textContent = 'BLINDED BY BRIGHT LIGHTS.';
      setSpeech('STH: "AND TURN OFF THE SUN WHILE YOU ARE AT IT!!"');
    } else {
      triggerBedFlop();
      updateSleepMeter(100, false);
      statusTextEl.textContent = alarmsThrown >= 2 ? 'STH replied: "5 more minutes."' : "She's not dead. She's just sleeping.";
    }
  }

  function triggerAlarmSequence() {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (isBurrito()) {
      triggerNudge();
      window.STH.audio.play('alarmRing');
      setSpeech('Burrito Defense blocked the alarm! Tap UNWRAP BLANKET to try again.');
      return;
    }

    busy = true;
    clearTimers();
    alarmsThrown += 1;
    isAlarmRinging = true;
    alarmPropBtn.classList.remove('thrown');
    alarmPropBtn.classList.add('ringing');
    window.STH.audio.play('alarmRing');
    updateSleepMeter(35, false);
    setSpeech(`ALARM #${alarmsThrown} RINGING AT MAXIMUM VOLUME!`);

    later(() => {
      sceneEl.classList.add('action-zoom');
      setPose('grumpy');
      statusTextEl.textContent = 'WARNING: MORNING RAGE DETECTED.';
      if (alarmsThrown === 1) {
        setSpeech('STH: "WHO SET AN ALARM ON CHRISTMAS?!"');
      } else if (alarmsThrown === 2) {
        setSpeech('STH: "ANOTHER ONE?! THROWING IT AT THE WALL!"');
      } else {
        setSpeech('STH: "I SAID 5 MORE MINUTES!!"');
      }
    }, 560);

    later(() => {
      isAlarmRinging = false;
      alarmPropBtn.classList.remove('ringing');
      alarmPropBtn.classList.add('thrown');
      setPose('throw');
      spawnAnimeSpeedLines();
      window.STH.audio.play('yeet');
      launchFlyingAlarm();
    }, 1060);

    if (alarmsThrown === 1) {
      later(() => {
        settleAfterThrow();
        alarmCountTag.textContent = 'ALARM #2';
        alarmPropBtn.classList.remove('thrown');
        if (!lightsOn) setSpeech('Alarm #1 smashed! A backup Alarm #2 just appeared.');
        busy = false;
      }, 2150);
    } else if (alarmsThrown === 2) {
      later(() => {
        sceneEl.classList.remove('action-zoom');
        wakeBannerEl.classList.add('pop');
        window.STH.audio.play('chime');
        setSpeech('WAKE UP. IT’S CHRISTMAS.');
      }, 1950);

      later(() => {
        settleAfterThrow();
        if (!lightsOn) setSpeech('STH: "5 more minutes..." (went straight back to sleep)');
        alarmCountTag.textContent = 'ALARM #3';
        alarmPropBtn.classList.remove('thrown');
        busy = false;
      }, 3050);

      later(() => {
        wakeBannerEl.classList.remove('pop');
      }, 4200);
    } else {
      later(() => {
        alarmPropBtn.classList.remove('thrown');
        activateBurritoMode('STH: "5 more minutes... until next Christmas."');
      }, 2000);
    }
  }

  // ==========================================
  // BUTTONS & EASTER EGG #4
  // ==========================================
  alarmPropBtn.addEventListener('click', triggerAlarmSequence);

  wakeUpBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (isBurrito()) {
      resetBedroom();
      window.STH.audio.play('chime');
      setSpeech('Blanket unwrapped! STH is peacefully snoring again.');
    } else {
      triggerAlarmSequence();
    }
  });

  document.querySelectorAll('.sleep-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-sleep');
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();

      if (action === 'alarm') {
        triggerAlarmSequence();
      } else if (action === 'pillow') {
        if (busy) return;
        spawnFeathers(20);
        triggerNudge();
        window.STH.audio.play('pillowPoof');
        window.STH.app.shakeScreen(stageEl);
        setSpeech(
          isBurrito()
            ? 'Pillow bounce had zero effect on the Blanket Burrito.'
            : 'Feather explosion! She just hugged the pillow tighter.'
        );
      } else if (action === 'blanket') {
        if (busy) return;
        triggerNudge();
        window.STH.audio.play('burrito');
        if (isBurrito()) {
          setSpeech('Grip strength: 1000%. You cannot steal this blanket.');
        } else {
          activateBurritoMode('You tugged the blanket — STH rolled into a defensive Blanket Burrito!');
        }
      } else if (action === 'lights') {
        lightsOn = !lightsOn;
        sceneEl.classList.toggle('lights-on', lightsOn);
        lightsBtn.classList.toggle('active', lightsOn);
        window.STH.audio.play('lightSwitch');

        if (lightsOn) {
          triggerWhiteFlash();
          window.STH.app.shakeScreen(stageEl);

          if (isBurrito()) {
            // Instant Turtle Tuck! Pulls the entire blanket over her head!
            setPose('burrito-hide');
            window.STH.audio.play('burrito');
            spawnSizzleSteam(4);
            if (burritoBadgeSub) burritoBadgeSub.textContent = 'FULL TURTLE SHIELD: 1000%';
            statusTextEl.textContent = 'FULL COCOON: 100% LIGHT BLOCKED.';
            setSpeech('STH yanked the blanket completely over her head! Nice try.');
          } else if (!busy) {
            setPose('blinded');
            spawnSizzleSteam(5);
            updateSleepMeter(40, false);
            statusTextEl.textContent = 'VAMPIRE ALERT: BLINDED BY LIGHT!';
            setSpeech('STH: "MY EYES!! TURN OFF THE SUN!!"');
          }
        } else {
          if (pose === 'burrito-hide') {
            // Pokes her head back out when it's dark again!
            setPose('burrito');
            window.STH.audio.play('peek');
            if (burritoBadgeSub) burritoBadgeSub.textContent = 'BLANKET SHIELD: 999%';
            statusTextEl.textContent = 'SECRET SLEEPING MODE ACTIVATED.';
            setSpeech('Lights off! STH poked her head back out of the cocoon.');
          } else if (pose === 'blinded' && !busy) {
            triggerBedFlop();
            updateSleepMeter(100, false);
            statusTextEl.textContent = "She's not dead. She's just sleeping.";
            setSpeech('Cozy darkness restored. Snoring resumed in 0.2 seconds.');
          } else {
            setSpeech('Night lights restored.');
          }
        }
      }
    });
  });

  sthEl.addEventListener('click', () => {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (pose === 'burrito-hide') {
      triggerNudge();
      window.STH.audio.play('snore');
      setSpeech('STH (muffled): "Not coming out until you turn off the sun!"');
      return;
    }

    if (pose === 'burrito') {
      triggerNudge();
      window.STH.audio.play('snore');
      setSpeech('STH: "Do not disturb. Come back in 2027."');
      return;
    }

    if (pose === 'blinded') {
      triggerNudge();
      spawnSizzleSteam(4);
      window.STH.audio.play('peek');
      setSpeech('STH: "I CANNOT SEE! TURN THE LIGHTS OFF FIRST!"');
      return;
    }

    pokeCount += 1;
    triggerNudge();

    if (pokeCount === 1) {
      window.STH.audio.play('snore');
      updateSleepMeter(85, false);
      setSpeech('Poke 1/3: STH groaned and rolled over... (tap again)');
    } else if (pokeCount === 2) {
      window.STH.audio.play('peek');
      setPose('grumpy');
      updateSleepMeter(50, false);
      setSpeech('Poke 2/3: STH glared at you... one more poke and she hides!');
      later(() => {
        if (pose === 'grumpy' && !busy) {
          triggerBedFlop();
          updateSleepMeter(95, false);
        }
      }, 1450);
    } else {
      activateBurritoMode('SECRET SLEEPING MODE! Tapped 3 times — she refuses to wake up.');
    }
  });

  ch4Banana.addEventListener('click', () => {
    window.STH.app.collectBanana('ch4', ch4Banana);
  });

  nextCh5Btn.addEventListener('click', () => {
    window.STH.app.goToScene('ch-5', true);
  });

  window.STH.app.onSceneEnter('ch-4', () => {
    isActive = true;
    resetBedroom();
    requestAnimationFrame(() => {
      resizeCanvas();
      spawnZzz();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });

    if (snoreInterval) clearInterval(snoreInterval);
    snoreInterval = setInterval(() => {
      if (isActive && !busy && (pose === 'sleep' || isBurrito())) {
        window.STH.audio.play('snore');
      }
    }, 5200);
  });

  window.STH.app.onSceneLeave('ch-4', () => {
    isActive = false;
    isAlarmRinging = false;
    clearTimers();
    if (snoreInterval) {
      clearInterval(snoreInterval);
      snoreInterval = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  window.addEventListener('resize', () => {
    if (isActive) resizeCanvas();
  });
})();