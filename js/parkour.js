/* ==========================================
   STH 16-BIT PIXEL ART PARKOUR ENGINE
   Crisp 320x180 pixel buffer, zero emojis!
   ========================================== */
(function () {
  const modal = document.getElementById('parkour-modal');
  const openBtn = document.getElementById('parkour-open-btn');
  const closeBtn = document.getElementById('parkour-close-btn');
  const startBtn = document.getElementById('parkour-start-btn');
  const overlay = document.getElementById('parkour-overlay');
  const overlayTitle = document.getElementById('parkour-overlay-title');
  const overlaySub = document.getElementById('parkour-overlay-sub');
  const scoreEl = document.getElementById('parkour-score');
  const bestEl = document.getElementById('parkour-best');
  const speedEl = document.getElementById('parkour-speed');
  const failsEl = document.getElementById('parkour-fails');
  const arena = document.getElementById('parkour-arena');
  const canvas = document.getElementById('parkour-canvas');
  const ctx = canvas.getContext('2d');

  // Crisp 16-bit internal pixel resolution
  const W = 320;
  const H = 180;
  const GROUND_Y = 146;
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  const BEST_KEY = 'sth_pixel_parkour_best_v1';
  let bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  if (bestEl) bestEl.textContent = bestScore;

  // ==========================================
  // PIXEL PALETTE & HAND-CRAFTED SPRITES
  // ==========================================
  const PAL = {
    h: '#161722', // dark black hair
    H: '#2f3448', // hair shine
    f: '#784930', // monkey brown fur
    F: '#9e6645', // lighter fur / ear rim
    s: '#ebb997', // face skin / inner ear
    g: '#0c0c12', // black glasses frame
    w: '#ffffff', // white snow / glint
    e: '#1d100a', // eye pupil
    p: '#e87d88', // rosy cheeks
    b: '#6bb9e8', // STH sky-blue jacket
    B: '#3e84b8', // jacket shadow
    c: '#fff4dc', // cream fur trim / scarf
    d: '#e0a54a', // gold scarf pattern / star
    l: '#2f3238', // charcoal leggings
    k: '#d8c3a5', // winter boot
    K: '#8e7559', // boot sole
    // Obstacles & items
    t: '#19543c', // dark pine
    T: '#2b7a57', // light pine
    r: '#d94545', // Christmas red
    R: '#992626', // dark red
    y: '#ffd94a', // banana yellow / gold
    Y: '#e0a619', // banana shade
    i: '#b8e1f5', // ice blue
    I: '#79b8dc', // deep ice blue
    o: '#f2852c', // carrot orange
    m: '#39404d', // iron metal
    M: '#5c6678', // iron highlight
    u: '#593622'  // tree trunk
  };

  // STH Run Frame 1 (16x20)
  const STH_RUN_1 = [
    '....hhhhhh......',
    '...hHHhhhhh.....',
    '..hhHhhhhhhh....',
    '..hhffssffhh....',
    '.FhhgggggghhF...',
    '.shgwegwgeghs...',
    '..hhgggggghh....',
    '..hhfssssfhh....',
    '..hhfpsspfhh....',
    '..hhcdcdcdhh....',
    '.cd.bbbbbbh.....',
    'c..bbbbbbbb.....',
    '...bbBbbbBcc....',
    '.f.bbbbbbbs.....',
    'f..BbbbbBB......',
    '.ff.llllll......',
    '...ll....ll.....',
    '..cc......cc....',
    '..kk......kk....',
    '..KK......KK....'
  ];

  // STH Run Frame 2 (mid-stride, scarf floats up)
  const STH_RUN_2 = [
    '................',
    '....hhhhhh......',
    '...hHHhhhhh.....',
    '..hhHhhhhhhh....',
    '..hhffssffhh....',
    '.FhhgggggghhF...',
    '.shgwegwgeghs...',
    '..hhgggggghh....',
    '..hhfssssfhh....',
    '..hhfpsspfhh....',
    'cdhhcdcdcdhh....',
    '...bbbbbbbh.....',
    '..cbbbbbbbb.....',
    '..sbbBbbbBB.....',
    '.f.bbbbbbb......',
    'f..BbbbbBB......',
    '.ff..llll.......',
    '....cc..cc......',
    '....kk..kk......',
    '....KK..KK......'
  ];

  // STH Run Frame 3 (opposite stride)
  const STH_RUN_3 = [
    '....hhhhhh......',
    '...hHHhhhhh.....',
    '..hhHhhhhhhh....',
    '..hhffssffhh....',
    '.FhhgggggghhF...',
    '.shgwegwgeghs...',
    '..hhgggggghh....',
    '..hhfssssfhh....',
    '..hhfpsspfhh....',
    '..hhcdcdcdhh....',
    '.dc.bbbbbbh.....',
    'd..bbbbbbbb.....',
    '...cbbbbbbB.....',
    '.f.sbbbbbbB.....',
    'f..BbbbbBB......',
    '.ff.llllll......',
    '....ll..ll......',
    '....cc..cc......',
    '....kk..kk......',
    '....KK..KK......'
  ];

  // STH Jump Pose (arms up, boots tucked)
  const STH_JUMP = [
    '....hhhhhh......',
    '...hHHhhhhh.....',
    '..hhHhhhhhhh....',
    '..hhffssffhh....',
    '.FhhgggggghhF...',
    '.shgwegwgeghs...',
    '..hhgggggghh....',
    '..hhfssssfhh....',
    '..hhfpsspfhh....',
    '..hhcdcdcdhh.s..',
    '.cd.bbbbbbbc....',
    'c..bbbbbbbb.....',
    '..cbbbbbbbB.....',
    '..sBbbbbBB......',
    '.f..llllll......',
    'f..ll....ll.....',
    '.f.cc....cc.....',
    '...kk....kk.....',
    '...KK....KK.....',
    '................'
  ];

  // STH Bonk / Crash Pose (crooked glasses, shocked mouth, stars)
  const STH_BONK = [
    '..y...d....y....',
    '....hhhhhh......',
    '...hHHhhhhh.....',
    '..hhHhhhhhhh....',
    '..hhffssffhh....',
    '.FhhgggggghhF...',
    '.shgwegwgwghs...',
    '..hhgggggghh....',
    '..hhfsrrsfhh....',
    '..hhcdcdcdhh....',
    '.s.cbbbbbbbc.s..',
    '...bbbbbbbb.....',
    '...bbBbbbBB.....',
    '.f.BbbbbBB......',
    'f..lllllll......',
    '.f.ll...ll......',
    '..cc.....cc.....',
    '..kk.....kk.....',
    '..KK.....KK.....',
    '................'
  ];

  // Obstacles (all crisp pixel grids)
  const SPR_TREE_A = [
    '......yy......',
    '.....yyyy.....',
    '......TT......',
    '.....wTTw.....',
    '....TTrTTT....',
    '....tTTTTt....',
    '...wTTyTTTw...',
    '..TTTtTTbTTT..',
    '..ttTTTTTTtt..',
    '.wTTTrTTTtTTw.',
    'TTTTbTTTTyTTTT',
    'ttTTTTTTTTTTtt',
    '.wTTrTTTTbTTw.',
    'TTTTTTyTTTTTTT',
    'tttttttttttttt',
    '.....uuuu.....',
    '.....uuuu.....',
    '....uuuuuu....'
  ];

  const SPR_TREE_B = [
    '......dd......',
    '.....yddy.....',
    '......TT......',
    '.....wTTw.....',
    '....TTbTTT....',
    '....tTTTTt....',
    '...wTTrTTTw...',
    '..TTTtTTyTTT..',
    '..ttTTTTTTtt..',
    '.wTTTbTTTtTTw.',
    'TTTTrTTTTbTTTT',
    'ttTTTTTTTTTTtt',
    '.wTTyTTTTrTTw.',
    'TTTTTTbTTTTTTT',
    'tttttttttttttt',
    '.....uuuu.....',
    '.....uuuu.....',
    '....uuuuuu....'
  ];

  const SPR_SNOWMAN = [
    '....hhhh....',
    '....hhhh....',
    '....rrrr....',
    '..hhhhhhhh..',
    '...wwwwww...',
    '..wwgwwgww..',
    '..wwwwooow..',
    '...iwggwi...',
    '..bbbbbbbb..',
    '..iwwwwwwbb.',
    '.iiwwwwwwi..',
    '.iwwwgwwww..',
    '.iiwwwwwwi..',
    '..iwwwgwwi..',
    '...iiiiii...'
  ];

  const SPR_GIFTS = [
    '...y....y...',
    '..yyy..yyy..',
    '..rrryyrrr..',
    '..rrryyrrr..',
    '..yyyyyyyy..',
    '..RRRyRRRR..',
    '.c..c..c....',
    '.bbccbbccbb.',
    '.bbccbbccbb.',
    '.ccccccccbb.',
    '.BBccBBBBBB.',
    '.BBccBBBBBB.',
    '.BBBBBBBBBB.'
  ];

  const SPR_LAMP = [
    '....mm....',
    '..mmmmmm..',
    '..mwywwm..',
    '..myyyym..',
    '..mwywwm..',
    '..mmmmmm..',
    '...mMMm...',
    '....mm....',
    '....mM....',
    '....mm....',
    '....mM....',
    '....mm....',
    '....mM....',
    '....mm....',
    '....mM....',
    '....mm....',
    '....mM....',
    '...mmmm...',
    '..mmmmmm..',
    '..mmmmmm..'
  ];

  const SPR_BANANA = [
    '......ff..',
    '.....yy...',
    '....yyy...',
    '...yyyY...',
    '..yyyyY...',
    '.yyyyY....',
    '.yyyY.....',
    '..fY......'
  ];

  function drawSprite(matrix, x, y, scale = 2, flipX = false) {
    const px = Math.round(x);
    const py = Math.round(y);
    const cols = matrix[0].length;
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || !PAL[ch]) continue;
        ctx.fillStyle = PAL[ch];
        const drawX = flipX ? px + (cols - 1 - c) * scale : px + c * scale;
        ctx.fillRect(drawX, py + r * scale, scale, scale);
      }
    }
  }

  // ==========================================
  // GAME STATE & PARALLAX WORLD
  // ==========================================
  const FAIL_LINES = [
    'PARKOUR LEVEL: -999',
    'Gravity: 1 — STH: 0',
    'She tried to jump over snow and lost.',
    'Stationary objects remain undefeated.',
    'Scientists are still taking notes.'
  ];

  let running = false;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let score = 0;
  let fails = 0;
  let speed = 115; // pixels per second
  let baseSpeed = 115;
  let spawnTimer = 1.1;
  let bananaTimer = 2.6;
  let hitstop = 0;
  let shakeTime = 0;
  let speedMilestone = 1;

  // Player physics (virtual pixel coordinates)
  const player = {
    x: 42,
    y: GROUND_Y - 40,
    w: 32,
    h: 40,
    vy: 0,
    jumps: 0,
    coyote: 0,
    jumpBuffer: 0,
    runTimer: 0,
    spinAngle: 0,
    squashX: 1,
    squashY: 1,
    crashed: false
  };

  let obstacles = [];
  let bananas = [];
  let particles = [];
  let popups = [];
  let trails = [];
  let speedLines = [];

  // Background stars & snowflakes
  const stars = Array.from({ length: 28 }, () => ({
    x: Math.random() * W,
    y: Math.random() * 76,
    phase: Math.random() * Math.PI * 2,
    size: Math.random() > 0.75 ? 2 : 1
  }));

  const snow = Array.from({ length: 36 }, () => ({
    x: Math.random() * W,
    y: Math.random() * GROUND_Y,
    s: Math.random() > 0.7 ? 2 : 1,
    vx: -18 - Math.random() * 24,
    vy: 20 + Math.random() * 25
  }));

  // ==========================================
  // JUICY PIXEL PARTICLES & POPUPS
  // ==========================================
  function spawnParticles(x, y, count, colors, spreadVx = 70, spreadVy = 90) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spreadVx * 2,
        vy: -Math.random() * spreadVy - 15,
        size: Math.random() > 0.5 ? 3 : 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7
      });
    }
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.85 });
  }

  // ==========================================
  // RESET & JUMP CONTROLS
  // ==========================================
  function resetGame() {
    score = 0;
    speed = baseSpeed;
    elapsed = 0;
    spawnTimer = 0.9;
    bananaTimer = 2.0;
    hitstop = 0;
    shakeTime = 0;
    speedMilestone = 1;

    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.jumps = 0;
    player.coyote = 0.1;
    player.jumpBuffer = 0;
    player.runTimer = 0;
    player.spinAngle = 0;
    player.squashX = 1;
    player.squashY = 1;
    player.crashed = false;

    obstacles = [];
    bananas = [];
    particles = [];
    popups = [];
    trails = [];
    speedLines = [];

    scoreEl.textContent = '0';
    if (speedEl) speedEl.textContent = '1.0x';
  }

  function requestJump() {
    if (!running || player.crashed) return;
    player.jumpBuffer = 0.12;
  }

  function performJump() {
    const onGround = player.y >= GROUND_Y - player.h - 1 || player.coyote > 0;
    if (onGround) {
      player.vy = -275;
      player.jumps = 1;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.squashX = 0.82;
      player.squashY = 1.2;
      spawnParticles(player.x + 14, GROUND_Y - 2, 7, ['#ffffff', '#b8e1f5', '#dceef2'], 50, 55);
      window.STH.audio.play('pxJump');
    } else if (player.jumps < 2) {
      player.vy = -235;
      player.jumps = 2;
      player.jumpBuffer = 0;
      player.spinAngle = 0.01;
      player.squashX = 0.85;
      player.squashY = 1.15;
      spawnParticles(player.x + 16, player.y + 34, 10, ['#6bb9e8', '#ffffff', '#ffd94a'], 75, 60);
      window.STH.audio.play('pxDoubleJump');
    }
  }

  function spawnObstacle() {
    const types = [
      { kind: 'tree', w: 28, h: 36, padX: 7, padY: 8 },
      { kind: 'snowman', w: 24, h: 30, padX: 5, padY: 6 },
      { kind: 'gifts', w: 24, h: 26, padX: 4, padY: 4 },
      { kind: 'lamp', w: 20, h: 40, padX: 6, padY: 6 }
    ];
    const t = types[Math.floor(Math.random() * types.length)];
    obstacles.push({
      kind: t.kind,
      x: W + 16,
      y: GROUND_Y - t.h,
      w: t.w,
      h: t.h,
      padX: t.padX,
      padY: t.padY,
      passed: false
    });
  }

  function spawnBanana() {
    const high = Math.random() > 0.45;
    bananas.push({
      x: W + 24,
      y: high ? GROUND_Y - 76 : GROUND_Y - 46,
      baseY: high ? GROUND_Y - 76 : GROUND_Y - 46,
      w: 20,
      h: 16,
      phase: Math.random() * Math.PI * 2
    });
  }

  function triggerCrash() {
    if (player.crashed) return;
    player.crashed = true;
    hitstop = 0.11;
    shakeTime = 0.35;
    fails += 1;
    failsEl.textContent = fails;

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(bestScore));
      if (bestEl) bestEl.textContent = bestScore;
    }

    spawnParticles(player.x + 22, player.y + 18, 18, ['#ffd94a', '#ffffff', '#6bb9e8', '#d94545'], 110, 120);
    window.STH.audio.play('pxBonk');
    window.STH.audio.play('fail');

    setTimeout(() => {
      running = false;
      overlayTitle.textContent = 'BONK! 💥';
      overlaySub.textContent = `${FAIL_LINES[fails % FAIL_LINES.length]} • Score: ${score} (Best: ${bestScore})`;
      startBtn.textContent = 'RUN AGAIN 🐵';
      overlay.classList.remove('hidden');
    }, 520);
  }

  // ==========================================
  // PARALLAX PIXEL WORLD RENDERER
  // ==========================================
  function drawBackground() {
    // 1. Night Sky Banded Pixel Gradient
    const skyBands = ['#091322', '#0d1d33', '#132a46', '#1b3b5c', '#254e6e'];
    const bandH = Math.ceil(GROUND_Y / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(0, i * bandH, W, bandH);
    }

    // Crescent Pixel Moon
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(268, 16, 14, 14);
    ctx.fillRect(266, 18, 18, 10);
    ctx.fillRect(270, 14, 10, 18);
    ctx.fillStyle = '#0d1d33';
    ctx.fillRect(274, 15, 11, 12);

    // Twinkling Pixel Stars
    for (const st of stars) {
      const bright = Math.sin(elapsed * 3.5 + st.phase) > 0;
      ctx.fillStyle = bright ? '#fff8eb' : '#6bb9e8';
      ctx.fillRect(Math.round(st.x), Math.round(st.y), st.size, st.size);
    }

    // 2. Distant Snowy Alps (Parallax Layer 1)
    const mtnOffset = (elapsed * speed * 0.12) % 160;
    for (let i = -1; i < 4; i++) {
      const mx = Math.round(i * 160 - mtnOffset);
      // Mountain base
      ctx.fillStyle = '#1b384e';
      for (let row = 0; row < 48; row += 2) {
        const half = Math.round(row * 1.45);
        ctx.fillRect(mx + 80 - half, 98 + row, half * 2, 2);
      }
      // Snow cap
      ctx.fillStyle = '#cbe7f5';
      for (let row = 0; row < 16; row += 2) {
        const half = Math.round(row * 1.45);
        ctx.fillRect(mx + 80 - half, 98 + row, half * 2, 2);
      }
    }

    // 3. Pine Forest Silhouette (Parallax Layer 2)
    const pineOffset = (elapsed * speed * 0.28) % 44;
    for (let i = -1; i < 10; i++) {
      const px = Math.round(i * 44 - pineOffset);
      const h = (i % 2 === 0) ? 28 : 22;
      ctx.fillStyle = '#113029';
      for (let r = 0; r < h; r += 2) {
        const half = Math.round(r * 0.55) + 2;
        ctx.fillRect(px + 20 - half, GROUND_Y - h + r, half * 2, 2);
      }
      ctx.fillStyle = '#79b8dc';
      ctx.fillRect(px + 18, GROUND_Y - h, 4, 3);
    }

    // 4. Cozy Glowing Pixel Village Houses (Parallax Layer 3)
    const houseOffset = (elapsed * speed * 0.45) % 140;
    for (let i = -1; i < 4; i++) {
      const hx = Math.round(i * 140 - houseOffset) + 18;
      const hy = GROUND_Y - 26;
      // Cottage wall
      ctx.fillStyle = '#4c3224';
      ctx.fillRect(hx, hy + 8, 30, 18);
      // Roof
      ctx.fillStyle = '#eaf4f4';
      ctx.fillRect(hx - 3, hy + 4, 36, 5);
      ctx.fillRect(hx + 2, hy, 26, 4);
      // Chimney + rising pixel smoke
      ctx.fillStyle = '#343638';
      ctx.fillRect(hx + 21, hy - 5, 5, 8);
      const smokeY = Math.round((elapsed * 14 + i * 7) % 14);
      ctx.fillStyle = 'rgba(234,244,244,0.5)';
      ctx.fillRect(hx + 22 + (smokeY > 7 ? 2 : 0), hy - 8 - smokeY, 3, 3);
      // Glowing warm windows
      ctx.fillStyle = '#ffd94a';
      ctx.fillRect(hx + 5, hy + 13, 6, 6);
      ctx.fillRect(hx + 18, hy + 13, 6, 6);
      // Door
      ctx.fillStyle = '#2c1b12';
      ctx.fillRect(hx + 12, hy + 16, 5, 10);
    }

    // 5. Pixel Snow Ground + Scrolling Ice Pattern
    ctx.fillStyle = '#eaf4f4';
    ctx.fillRect(0, GROUND_Y, W, 6);
    ctx.fillStyle = '#c2e3f2';
    ctx.fillRect(0, GROUND_Y + 6, W, 8);
    ctx.fillStyle = '#89bdd9';
    ctx.fillRect(0, GROUND_Y + 14, W, H - GROUND_Y - 14);

    // Scrolling snow pebbles & ice chunks
    const gOffset = (elapsed * speed) % 32;
    for (let i = -1; i < 12; i++) {
      const gx = Math.round(i * 32 - gOffset);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx + 4, GROUND_Y + 2, 8, 2);
      ctx.fillStyle = '#6ba6c9';
      ctx.fillRect(gx + 14, GROUND_Y + 10, 6, 2);
      ctx.fillRect(gx + 2, GROUND_Y + 20, 10, 2);
    }
  }

  function drawSpeedLines() {
    for (const sl of speedLines) {
      ctx.fillStyle = `rgba(189, 227, 250, ${sl.alpha})`;
      ctx.fillRect(Math.round(sl.x), Math.round(sl.y), sl.len, 2);
    }
  }

  function drawSnowflakes() {
    ctx.fillStyle = '#eaf4f4';
    for (const f of snow) {
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
  }

  function drawPlayer() {
    // Ground shadow shrinks when STH jumps higher
    const heightAboveGround = Math.max(0, GROUND_Y - player.h - player.y);
    const shadowW = Math.max(10, Math.round(26 - heightAboveGround * 0.16));
    ctx.fillStyle = 'rgba(15, 38, 56, 0.35)';
    ctx.fillRect(Math.round(player.x + 16 - shadowW / 2), GROUND_Y - 2, shadowW, 3);

    // Afterimage trail when running fast or double jumping
    for (const tr of trails) {
      ctx.save();
      ctx.globalAlpha = tr.alpha * 0.45;
      drawSprite(tr.sprite, tr.x, tr.y, 2);
      ctx.restore();
    }

    // Pick exact animation frame
    let sprite = STH_RUN_1;
    if (player.crashed) {
      sprite = STH_BONK;
    } else if (player.y < GROUND_Y - player.h - 2) {
      sprite = STH_JUMP;
    } else {
      const cycle = [STH_RUN_1, STH_RUN_2, STH_RUN_3, STH_RUN_2];
      sprite = cycle[Math.floor(player.runTimer) % cycle.length];
    }

    ctx.save();
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h;
    ctx.translate(Math.round(cx), Math.round(cy));
    if (player.spinAngle > 0 && !player.crashed) {
      ctx.translate(0, -player.h / 2);
      ctx.rotate(player.spinAngle);
      ctx.translate(0, player.h / 2);
    }
    ctx.scale(player.squashX, player.squashY);
    drawSprite(sprite, -player.w / 2, -player.h, 2);
    ctx.restore();
  }

  // ==========================================
  // MAIN 60FPS GAME LOOP
  // ==========================================
  function update(dt) {
    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    elapsed += dt;
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // Update snow
    for (const f of snow) {
      f.x += (f.vx - speed * 0.25) * dt;
      f.y += f.vy * dt;
      if (f.y > GROUND_Y) { f.y = -2; f.x = Math.random() * W; }
      if (f.x < 0) f.x = W;
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating text popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      pp.y -= 28 * dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }

    // Fade trails
    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].x -= speed * 0.6 * dt;
      trails[i].alpha -= dt * 3.5;
      if (trails[i].alpha <= 0) trails.splice(i, 1);
    }

    if (player.crashed) return;

    // Smooth speed ramp up the longer you play!
    speed = Math.min(295, baseSpeed + elapsed * 5.2);
    const mult = (speed / baseSpeed);
    if (speedEl) speedEl.textContent = `${mult.toFixed(1)}x`;

    // Celebrate every +0.5x speed milestone!
    const nextMilestone = Math.floor((mult - 1) / 0.5) + 1;
    if (nextMilestone > speedMilestone) {
      speedMilestone = nextMilestone;
      addPopup(player.x + 12, player.y - 8, 'SPEED UP!', '#ffd94a');
      window.STH.audio.play('pxSpeedUp');
    }

    // Speed lines when moving fast (1.35x+)
    if (mult >= 1.35 && Math.random() < 0.35) {
      speedLines.push({
        x: W + 10,
        y: 18 + Math.random() * (GROUND_Y - 26),
        len: 16 + Math.random() * 24,
        alpha: 0.22 + Math.random() * 0.22
      });
    }
    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].x -= speed * 2.1 * dt;
      if (speedLines[i].x < -40) speedLines.splice(i, 1);
    }

    // Afterimage trail during high speed or double jump
    if ((mult >= 1.55 || player.jumps === 2) && Math.floor(elapsed * 30) % 2 === 0) {
      trails.push({
        x: player.x,
        y: player.y,
        sprite: player.y < GROUND_Y - player.h - 2 ? STH_JUMP : STH_RUN_1,
        alpha: 0.7
      });
    }

    // Squash/stretch spring recovery
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

    // Jump buffer & coyote time
    if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
      performJump();
    }

    const wasInAir = player.y < GROUND_Y - player.h - 1;
    player.vy += 820 * dt;
    player.y += player.vy * dt;

    if (player.y >= GROUND_Y - player.h) {
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.jumps = 0;
      player.coyote = 0.09;
      player.spinAngle = 0;
      if (wasInAir) {
        player.squashX = 1.2;
        player.squashY = 0.82;
        spawnParticles(player.x + 14, GROUND_Y - 2, 5, ['#ffffff', '#c2e3f2'], 45, 35);
      }
      // Run cycle speeds up with movement speed!
      player.runTimer += dt * (8.5 * mult);
      if (Math.random() < 0.25) {
        spawnParticles(player.x + 6, GROUND_Y - 2, 1, ['#ffffff'], 18, 22);
      }
    } else {
      player.coyote = Math.max(0, player.coyote - dt);
      if (player.spinAngle > 0) {
        player.spinAngle += dt * 16;
        if (player.spinAngle >= Math.PI * 2) player.spinAngle = 0;
      }
    }

    // Spawn obstacles (tighter gaps as speed rises, always fair!)
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
      const minGap = Math.max(0.68, 1.32 - (mult - 1) * 0.34);
      spawnTimer = minGap + Math.random() * 0.55;
    }

    // Spawn bonus pixel bananas
    bananaTimer -= dt;
    if (bananaTimer <= 0) {
      spawnBanana();
      bananaTimer = 2.4 + Math.random() * 2.2;
    }

    // Update obstacles + fair hitbox check
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;

      if (!ob.passed && ob.x + ob.w < player.x) {
        ob.passed = true;
        score += 1;
        scoreEl.textContent = score;
        addPopup(player.x + 12, player.y - 4, '+1', '#bdf4ff');
        window.STH.audio.play('chime');
      }

      // Forgiving hitbox so near-misses feel awesome
      const px1 = player.x + 8;
      const py1 = player.y + 8;
      const px2 = player.x + player.w - 8;
      const py2 = player.y + player.h - 4;

      const ox1 = ob.x + ob.padX;
      const oy1 = ob.y + ob.padY;
      const ox2 = ob.x + ob.w - ob.padX;
      const oy2 = ob.y + ob.h;

      if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
        triggerCrash();
        return;
      }

      if (ob.x < -50) obstacles.splice(i, 1);
    }

    // Update bonus pixel bananas
    for (let i = bananas.length - 1; i >= 0; i--) {
      const bn = bananas[i];
      bn.x -= speed * dt;
      bn.y = bn.baseY + Math.sin(elapsed * 6 + bn.phase) * 4;

      const hit =
        player.x + 4 < bn.x + bn.w &&
        player.x + player.w - 4 > bn.x &&
        player.y + 4 < bn.y + bn.h &&
        player.y + player.h > bn.y;

      if (hit) {
        score += 5;
        scoreEl.textContent = score;
        addPopup(bn.x, bn.y - 6, '+5 🍌', '#ffd94a');
        spawnParticles(bn.x + 8, bn.y + 8, 9, ['#ffd94a', '#ffffff', '#e0a619'], 65, 65);
        window.STH.audio.play('pxBanana');
        bananas.splice(i, 1);
        continue;
      }

      if (bn.x < -30) bananas.splice(i, 1);
    }
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 14;
      ctx.translate(
        Math.round((Math.random() - 0.5) * mag),
        Math.round((Math.random() - 0.5) * mag)
      );
    }

    drawBackground();
    drawSpeedLines();

    // Draw obstacles
    const blinkA = Math.floor(elapsed * 4) % 2 === 0;
    for (const ob of obstacles) {
      if (ob.kind === 'tree') {
        drawSprite(blinkA ? SPR_TREE_A : SPR_TREE_B, ob.x, ob.y, 2);
      } else if (ob.kind === 'snowman') {
        drawSprite(SPR_SNOWMAN, ob.x, ob.y, 2);
      } else if (ob.kind === 'gifts') {
        drawSprite(SPR_GIFTS, ob.x, ob.y, 2);
      } else if (ob.kind === 'lamp') {
        // Warm flickering pixel lantern halo
        ctx.fillStyle = blinkA ? 'rgba(255, 217, 74, 0.24)' : 'rgba(255, 217, 74, 0.14)';
        ctx.fillRect(Math.round(ob.x - 4), Math.round(ob.y - 2), 28, 22);
        drawSprite(SPR_LAMP, ob.x, ob.y, 2);
      }
    }

    // Draw spinning pixel bananas
    for (const bn of bananas) {
      ctx.fillStyle = 'rgba(255, 217, 74, 0.22)';
      ctx.fillRect(Math.round(bn.x + 2), Math.round(bn.y + 2), 14, 14);
      drawSprite(SPR_BANANA, bn.x, bn.y, 2);
    }

    drawPlayer();

    // Draw pixel particles
    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    drawSnowflakes();

    // Draw crisp pixel score popups
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    for (const pp of popups) {
      ctx.fillStyle = '#091322';
      ctx.fillText(pp.text, Math.round(pp.x) + 1, Math.round(pp.y) + 1);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
    }

    ctx.restore();
  }

  function frameLoop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;

    update(dt);
    render();
    rafId = requestAnimationFrame(frameLoop);
  }

  // Render an attractive static preview when modal opens
  function drawPreview() {
    resetGame();
    obstacles.push({ kind: 'tree', x: 220, y: GROUND_Y - 36, w: 28, h: 36, padX: 7, padY: 8, passed: false });
    bananas.push({ x: 165, y: GROUND_Y - 64, baseY: GROUND_Y - 64, w: 20, h: 16, phase: 0 });
    render();
  }

  openBtn.addEventListener('click', () => {
    modal.classList.add('open');
    drawPreview();
    overlayTitle.textContent = 'STH PIXEL PARKOUR';
    overlaySub.textContent = 'Jump over obstacles & grab pixel bananas! Speed rises the longer you survive.';
    startBtn.textContent = 'START GAME ▶';
    overlay.classList.remove('hidden');
  });

  closeBtn.addEventListener('click', () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    modal.classList.remove('open');
  });

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    resetGame();
    overlay.classList.add('hidden');
    running = true;
    lastTime = 0;
    rafId = requestAnimationFrame(frameLoop);
  });

  arena.addEventListener('pointerdown', (e) => {
    if (e.target === startBtn) return;
    requestJump();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && modal.classList.contains('open') && running) {
      e.preventDefault();
      requestJump();
    }
  });
})();