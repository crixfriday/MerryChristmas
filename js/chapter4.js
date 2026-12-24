/* ==========================================
   CHAPTER 4 — THE SLEEPING KINGDOM
   3-Pose Sleep Rig + Flying Alarm Clock Physics + Feather Bursts
   + Easter Egg #4 (Tap STH 3x -> Secret Blanket Burrito Mode!)
   ========================================== */
(function () {
  const sceneEl = document.getElementById('ch-4');
  const bgImg = document.getElementById('bedroom-bg-img');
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

  const sthEl = document.getElementById('ch4-sth');
  const sleepImg = document.getElementById('ch4-sleep-img');
  const grumpyImg = document.getElementById('ch4-grumpy-img');
  const burritoImg = document.getElementById('ch4-burrito-img');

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
  bindImage(grumpyImg, () => sthEl.classList.add('grumpy-loaded'));
  bindImage(burritoImg, () => sthEl.classList.add('burrito-loaded'));

  // ==========================================
  // STATE
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;
  let elapsed = 0;

  let pose = 'sleep'; // sleep | grumpy | burrito
  let busy = false;
  let lightsOn = false;
  let alarmsThrown = 0;
  let pokeCount = 0;
  let sleepDepth = 100;
  let zzzTimer = 0;
  let snoreInterval = null;
  let timers = [];

  // Canvas Particle Pools
  let W = 390;
  let H = 700;
  let zzzList = [];
  let feathers = [];
  let sparks = [];
  let flyingClocks = [];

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

  function setWakeButton(iconName, label) {
    const ic = window.STH.icons ? window.STH.icons.get(iconName) : '';
    wakeUpBtn.innerHTML = `<i data-icon="${iconName}">${ic}</i><span>${label}</span>`;
  }

  function setPose(nextPose) {
    pose = nextPose;
    sthEl.setAttribute('data-pose', nextPose);
  }

  function updateSleepMeter(value, isShield = false) {
    sleepDepth = value;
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

  // ==========================================
  // 60FPS CANVAS ENGINE: ZZZs, FEATHERS & FLYING ALARMS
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
      y: H * 0.55,
      size: 13 + Math.random() * 11,
      vx: 10 + Math.random() * 14,
      vy: -26 - Math.random() * 16,
      wobble: Math.random() * Math.PI * 2,
      life: 2.3,
      maxLife: 2.3
    });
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

  function spawnCrashSparks(x, y) {
    const colors = ['#ffd966', '#ff7b6b', '#ffffff', '#6bb9e8'];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 180;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        r: 2.5 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function launchFlyingAlarm() {
    flyingClocks.push({
      x: W * 0.46,
      y: H * 0.6,
      vx: W * 1.15,
      vy: -310,
      rot: 0,
      vRot: 14,
      crashed: false,
      life: 1.4
    });
  }

  function drawClockSprite(x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Twin brass bells
    ctx.fillStyle = '#f4c97a';
    ctx.beginPath();
    ctx.arc(-11, -13, 6, 0, Math.PI * 2);
    ctx.arc(11, -13, 6, 0, Math.PI * 2);
    ctx.fill();

    // Red body
    ctx.fillStyle = '#d94545';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd97d';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // White clock face + hands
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
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('reduced-motion')) return;

    elapsed += dt;

    // Auto-spawn floating Zzzs while sleeping or burritoed
    if (pose === 'sleep' || pose === 'burrito') {
      zzzTimer -= dt;
      if (zzzTimer <= 0) {
        spawnZzz();
        zzzTimer = pose === 'burrito' ? 0.55 : 0.82;
      }
    }

    // 1. Floating Golden Zzzs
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
      ctx.font = `700 ${Math.round(z.size)}px "Fredoka", sans-serif`;
      ctx.fillStyle = '#091120';
      ctx.fillText('Z', z.x + 1.5, z.y + 1.5);
      ctx.fillStyle = pose === 'burrito' ? '#6bb9e8' : '#f4c97a';
      ctx.fillText('Z', z.x, z.y);
      ctx.restore();
    }

    // 2. Soft Pillow Feathers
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

    // 3. Flying Spinning Alarm Clock Projectile!
    for (let i = flyingClocks.length - 1; i >= 0; i--) {
      const cl = flyingClocks[i];
      cl.life -= dt;
      cl.vy += 580 * dt;
      cl.x += cl.vx * dt;
      cl.y += cl.vy * dt;
      cl.rot += cl.vRot * dt;

      if (!cl.crashed && cl.x >= W - 18) {
        cl.crashed = true;
        cl.x = W - 18;
        cl.vx = -cl.vx * 0.32;
        cl.vy = -120;
        spawnCrashSparks(W - 18, cl.y);
        window.STH.audio.play('crash');
        window.STH.app.shakeScreen(stageEl);
      }

      drawClockSprite(cl.x, cl.y, cl.rot);
      if (cl.life <= 0 || cl.y > H + 40) flyingClocks.splice(i, 1);
    }

    // 4. Crash Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      s.vy += 380 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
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

  // ==========================================
  // CORE STORY & INTERACTION SEQUENCES
  // ==========================================
  function resetBedroom() {
    clearTimers();
    busy = false;
    alarmsThrown = 0;
    pokeCount = 0;
    lightsOn = false;
    sceneEl.classList.remove('lights-on');
    lightsBtn.classList.remove('active');
    alarmPropBtn.classList.remove('ringing', 'thrown');
    alarmCountTag.textContent = 'ALARM #1';
    wakeBannerEl.classList.remove('pop');
    burritoBadgeEl.classList.remove('show');
    statusTextEl.textContent = "She's not dead. She's just sleeping.";
    setPose('sleep');
    updateSleepMeter(100, false);
    setWakeButton('alarm', "WAKE UP! IT'S CHRISTMAS");
    setSpeech("She's not dead. She's just sleeping. Tap the alarm or poke STH.");
  }

  function activateBurritoMode(reasonText) {
    clearTimers();
    busy = false;
    setPose('burrito');
    wakeBannerEl.classList.remove('pop');
    burritoBadgeEl.classList.add('show');
    updateSleepMeter(999, true);
    statusTextEl.textContent = 'SECRET SLEEPING MODE ACTIVATED.';
    window.STH.audio.play('burrito');
    window.STH.app.shakeScreen(stageEl);
    spawnFeathers(10);
    setWakeButton('refresh', 'UNWRAP BLANKET (RESET)');
    setSpeech(reasonText || 'STH pulled the blanket over her head and refuses to wake up.');
  }

  function triggerAlarmSequence() {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (pose === 'burrito') {
      triggerNudge();
      window.STH.audio.play('alarmRing');
      setSpeech('Burrito Defense blocked the alarm! Tap UNWRAP BLANKET to try again.');
      return;
    }

    busy = true;
    clearTimers();
    alarmsThrown += 1;
    alarmPropBtn.classList.remove('thrown');
    alarmPropBtn.classList.add('ringing');
    window.STH.audio.play('alarmRing');
    updateSleepMeter(35, false);
    setSpeech(`ALARM #${alarmsThrown} RINGING AT MAXIMUM VOLUME!`);

    // Beat 1: STH shoots up furious with bedhead
    later(() => {
      setPose('grumpy');
      statusTextEl.textContent = 'WARNING: MORNING RAGE DETECTED.';
      if (alarmsThrown === 1) {
        setSpeech('STH: "WHO SET AN ALARM ON CHRISTMAS?!"');
      } else if (alarmsThrown === 2) {
        setSpeech('STH: "ANOTHER ONE?! THROWING IT OUT THE WINDOW!"');
      } else {
        setSpeech('STH: "I SAID 5 MORE MINUTES!!"');
      }
    }, 680);

    // Beat 2: YEET the spinning alarm clock across the bedroom!
    later(() => {
      alarmPropBtn.classList.remove('ringing');
      alarmPropBtn.classList.add('thrown');
      sthEl.classList.add('yeeting');
      window.STH.audio.play('yeet');
      launchFlyingAlarm();
      setTimeout(() => sthEl.classList.remove('yeeting'), 380);
    }, 1300);

    // Beat 3: Aftermath
    if (alarmsThrown === 1) {
      later(() => {
        setPose('sleep');
        updateSleepMeter(100, false);
        statusTextEl.textContent = "She's not dead. She's just sleeping.";
        alarmCountTag.textContent = 'ALARM #2';
        alarmPropBtn.classList.remove('thrown');
        setSpeech('Alarm #1 destroyed. A backup Alarm #2 just appeared.');
        busy = false;
      }, 2450);
    } else if (alarmsThrown === 2) {
      later(() => {
        wakeBannerEl.classList.add('pop');
        window.STH.audio.play('chime');
        setSpeech('WAKE UP. IT’S CHRISTMAS.');
      }, 2250);

      later(() => {
        setPose('sleep');
        updateSleepMeter(100, false);
        statusTextEl.textContent = 'STH replied: "5 more minutes."';
        setSpeech('STH: "5 more minutes..." (went straight back to sleep)');
        alarmCountTag.textContent = 'ALARM #3';
        alarmPropBtn.classList.remove('thrown');
        busy = false;
      }, 3350);

      later(() => {
        wakeBannerEl.classList.remove('pop');
      }, 4500);
    } else {
      // Alarm #3 pushes her straight into Blanket Burrito Fortress!
      later(() => {
        alarmPropBtn.classList.remove('thrown');
        activateBurritoMode('STH: "5 more minutes... until next Christmas."');
      }, 2200);
    }
  }

  // ==========================================
  // BUTTONS & EASTER EGG #4 (TAP STH 3 TIMES!)
  // ==========================================
  alarmPropBtn.addEventListener('click', triggerAlarmSequence);

  wakeUpBtn.addEventListener('click', () => {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (pose === 'burrito') {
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
        spawnFeathers(18);
        triggerNudge();
        window.STH.audio.play('pillowPoof');
        window.STH.app.shakeScreen(stageEl);
        setSpeech(
          pose === 'burrito'
            ? 'Pillow bounce had zero effect on the Blanket Burrito.'
            : 'Feather explosion! She just hugged the pillow tighter.'
        );
      } else if (action === 'blanket') {
        if (busy) return;
        triggerNudge();
        window.STH.audio.play('burrito');
        if (pose === 'burrito') {
          setSpeech('Grip strength: 1000%. You cannot steal this blanket.');
        } else {
          activateBurritoMode('You tugged the blanket — STH rolled into a defensive Blanket Burrito!');
        }
      } else if (action === 'lights') {
        lightsOn = !lightsOn;
        sceneEl.classList.toggle('lights-on', lightsOn);
        lightsBtn.classList.toggle('active', lightsOn);
        window.STH.audio.play('lightSwitch');
        triggerNudge();
        if (lightsOn) {
          setSpeech('STH: "TURN OFF THE SUN!! MY EYES!!"');
        } else {
          setSpeech('Cozy night lighting restored. Snoring resumes immediately.');
        }
      }
    });
  });

  // Easter Egg #4: Tap STH 3 times -> Secret Sleeping Mode (Blanket Burrito!)
  sthEl.addEventListener('click', () => {
    if (busy) return;
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();

    if (pose === 'burrito') {
      triggerNudge();
      window.STH.audio.play('snore');
      setSpeech('STH: "Do not disturb. Come back in 2027."');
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
          setPose('sleep');
          updateSleepMeter(95, false);
        }
      }, 1500);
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

  // ==========================================
  // CLEAN SCENE LIFECYCLE
  // ==========================================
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
      if (isActive && !busy && (pose === 'sleep' || pose === 'burrito')) {
        window.STH.audio.play('snore');
      }
    }, 5200);
  });

  window.STH.app.onSceneLeave('ch-4', () => {
    isActive = false;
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