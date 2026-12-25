/* ==========================================
   STH 16-BIT PIXEL PARKOUR ENGINE (v6)
   Hearts, power-ups, combos, flying snowballs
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
  const canvas = document.getElementById('parkour-canvas');
  const ctx = canvas.getContext('2d');

  const W = 320;
  const H = 240;
  const GROUND_Y = 208;
  const RES = 2; // half-pixel steps make scrolling smoother
  const STEP = 1 / 120;
  canvas.width = W * RES;
  canvas.height = H * RES;
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const snap = (v) => Math.round(v * RES) / RES;

  const BEST_KEY = 'sth_pixel_parkour_best_v1';
  let bestScore = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  if (bestEl) bestEl.textContent = bestScore;

  const PAL = {
    o: '#0d0f17',
    h: '#181b26',
    H: '#2e354a',
    a: '#4c5775',
    f: '#6e4129',
    F: '#99603f',
    S: '#d69c7a',
    s: '#f5c9aa',
    p: '#f28593',
    w: '#ffffff',
    e: '#180c07',
    E: '#5e321e',
    b: '#6bb9e8',
    B: '#4287bd',
    v: '#9cd4f5',
    c: '#fff5df',
    C: '#ded0b4',
    d: '#dba046',
    l: '#2e3138',
    L: '#484d57',
    k: '#d9c5a7',
    K: '#8a7156',
    t: '#19543c',
    T: '#2b7a57',
    r: '#d94545',
    R: '#992626',
    y: '#ffd94a',
    Y: '#e0a619',
    i: '#b8e1f5',
    g: '#101218',
    m: '#39404d',
    M: '#5c6678',
    u: '#593622',
    n: '#f2852c'
  };

  const STH_HEAD_NORMAL = [
    '..............hhhh.hhhh.........',
    '............hhHHhhHhhHHhh.......',
    '...........hhHaHhhhhhhHaHh......',
    '..........hhhHHhffssffhHHhh.....',
    '..........hhhffssssssssffhh.....',
    '..........hhhfssssssssssfhh.....',
    '..........hhhfsffssssffsfhh.....',
    '..........hhhoooooosoooooohh....',
    '........FshhhosweeooosweeohhsF..',
    '........FshhhoseeEososeeEohhsF..',
    '.........FhhhosEEsososEEsohhF...',
    '..........hhhoppssoSossppohh....',
    '..........hhhfoooosssoooofhh....',
    '.........hhhhffssssssssffhhh....',
    '.........hhhhffsssSSsssffhhh....',
    '.........hhhhhffffffffffhhh.....'
  ];

  const STH_HEAD_BONK = [
    '........yy.....d.....yy.........',
    '............hhHHhhHhhHHhh.......',
    '...........hhHaHhhhhhhHaHh......',
    '..........hhhHHhffssffhHHhh.....',
    '..........hhhffssssssssffhh.....',
    '..........hhhfssssssssssfhh.....',
    '..........hhhffssssssssffhh.....',
    '..........hhhoooooosoooooohh....',
    '........FshhhowwwwoowwwwwohhF...',
    '........FshhhowwewosowwewohhsF..',
    '.........FhhhowwwwosowwwwohhF...',
    '..........hhhoppssoSossppohh....',
    '..........hhhfoooosssoooofhh....',
    '.........hhhhffssrrrrssffhhh....',
    '.........hhhhffssrrrrssffhhh....',
    '.........hhhhhffffffffffhhh.....'
  ];

  const STH_RUN_1 = [
    ...STH_HEAD_NORMAL,
    '..........hhhhccddccddccchh.....',
    '.....ccddcc.hhddccddccddch......',
    '...ddccddcc...ccddccddccc.......',
    '..cc..........bbbbccddbb........',
    '.............bvbbbbccdbbb.......',
    '............bvvbbbbddcbbbc......',
    '...........BBBBBBBBccBBBBcc.....',
    '...........cbbbbbbbddbbbbCC.....',
    '..ff.......Cbbbbbbbccbbbb.......',
    '.fFf.......BBBBBBBBddBBBB.......',
    '.ff........bbbbbbbbccbbbb.......',
    '..ff.......bbbbbbbbbbbbbb.......',
    '...ff......BBBBBBBBBBBBBB.......',
    '....fff....BbbbbbbbbbbbbB.......',
    '......ffff.lllLllllllLlll.......',
    '.........fflllL......Llll.......',
    '..........lllL........Llll......',
    '.........lllL..........Llll.....',
    '........cccc............cccc....',
    '........cCCc............cCCc....',
    '........kkkk............kkkk....',
    '.......kkkkk............kkkkk...',
    '.......KKKKK............KKKKK...',
    '................................'
  ];

  const STH_RUN_2 = [
    '................................',
    ...STH_HEAD_NORMAL,
    '......ccddhhhhccddccddccchh.....',
    '....ddccdd..hhddccddccddch......',
    '...cc.........ccddccddccc.......',
    '..............bbbbccddbb........',
    '.............bvbbbbccdbbb.......',
    '............bvvbbbbddcbbbc......',
    '...........BBBBBBBBccBBBBc......',
    '...ff......bbbcbbbbddbbbbC......',
    '..fFf......bbbCbbbbccbbbb.......',
    '..ff.......BBBBBBBBddBBBB.......',
    '...ff......bbbbbbbbccbbbb.......',
    '....ff.....bbbbbbbbbbbbbb.......',
    '.....fff...BBBBBBBBBBBBBB.......',
    '.......ffffBbbbbbbbbbbbbB.......',
    '..........f.lllLllllLlll........',
    '.............lllL..Llll.........',
    '.............lllL..Llll.........',
    '............cccc....cccc........',
    '............cCCc....cCCc........',
    '............kkkk....kkkk........',
    '............kkkkk...kkkkk.......',
    '............KKKKK...KKKKK.......'
  ];

  const STH_RUN_3 = [
    ...STH_HEAD_NORMAL,
    '..........hhhhccddccddccchh.....',
    '....ddccdd..hhddccddccddch......',
    '..ccddccdd....ccddccddccc.......',
    '.dd...........bbbbccddbb........',
    '.............bvbbbbccdbbb.......',
    '............bvvbbbbddcbbbc......',
    '..........cBBBBBBBBccBBBB.......',
    '.........CCbbbbbbbbddbbbb.......',
    '...ff......bbbbbbbbccbbbb.......',
    '..fFf......BBBBBBBBddBBBB.......',
    '..ff.......bbbbbbbbccbbbb.......',
    '...ff......bbbbbbbbbbbbbb.......',
    '....ff.....BBBBBBBBBBBBBB.......',
    '.....fff...BbbbbbbbbbbbbB.......',
    '.......ffff.lllLllllLlll........',
    '..........f.lllL....Llll........',
    '............lllL....Llll........',
    '...........cccc......cccc.......',
    '...........cCCc......cCCc.......',
    '...........kkkk......kkkk.......',
    '...........kkkkk.....kkkkk......',
    '...........KKKKK.....KKKKK......',
    '................................',
    '................................'
  ];

  const STH_JUMP = [
    ...STH_HEAD_NORMAL,
    '..........hhhhccddccddccchh..CC.',
    '......ccdd..hhddccddccddch..ccc.',
    '....ddccdd....ccddccddccc..bbb..',
    '...ccdd.......bbbbccddbbbbbbb...',
    '..cc.........bvbbbbccdbbbbbb....',
    '............bvvbbbbddcbbbbb.....',
    '...........cBBBBBBBBccBBBB......',
    '..........CCbbbbbbbbddbbbb......',
    '..ff........bbbbbbbbccbbbb......',
    '.fFf........BBBBBBBBddBBBB......',
    '.ff.........bbbbbbbbbbbbbb......',
    '..ff........BbbbbbbbbbbbbB......',
    '...ffff......lllLllllLlll.......',
    '......ffff..lllL......Llll......',
    '..........ffccc........cccc.....',
    '...........cCCc........cCCc.....',
    '...........kkkk........kkkk.....',
    '...........kkkkk.......kkkkk....',
    '...........KKKKK.......KKKKK....',
    '................................',
    '................................',
    '................................',
    '................................',
    '................................'
  ];

  const STH_BONK = [
    ...STH_HEAD_BONK,
    '..........hhhhccddccddccchh.....',
    '.....ccdd...hhddccddccddch......',
    '....cc........ccddccddccc.......',
    '.......CC.....bbbbccddbb....CC..',
    '........ccc..bvbbbbccdbbb..ccc..',
    '.........bbbbvvbbbbddcbbbbb.....',
    '...........BBBBBBBBccBBBB.......',
    '..ff.......bbbbbbbbddbbbb.......',
    '.fFf.......bbbbbbbbccbbbb.......',
    '.ff........BBBBBBBBddBBBB.......',
    '..ff.......bbbbbbbbbbbbbb.......',
    '...fff.....BBBBBBBBBBBBBB.......',
    '.....ffff..BbbbbbbbbbbbbB.......',
    '........fff.lllL....Llll........',
    '...........lllL......Llll.......',
    '..........cccc........cccc......',
    '..........cCCc........cCCc......',
    '..........kkkk........kkkk......',
    '.........kkkkk........kkkkk.....',
    '.........KKKKK........KKKKK.....',
    '................................',
    '................................',
    '................................',
    '................................'
  ];

  const SPR_TREE_A = [
    '......yy......', '.....yyyy.....', '......TT......', '.....wTTw.....',
    '....TTrTTT....', '....tTTTTt....', '...wTTyTTTw...', '..TTTtTTbTTT..',
    '..ttTTTTTTtt..', '.wTTTrTTTtTTw.', 'TTTTbTTTTyTTTT', 'ttTTTTTTTTTTtt',
    '.wTTrTTTTbTTw.', 'TTTTTTyTTTTTTT', 'tttttttttttttt', '.....uuuu.....',
    '.....uuuu.....', '....uuuuuu....'
  ];

  const SPR_TREE_B = [
    '......dd......', '.....yddy.....', '......TT......', '.....wTTw.....',
    '....TTbTTT....', '....tTTTTt....', '...wTTrTTTw...', '..TTTtTTyTTT..',
    '..ttTTTTTTtt..', '.wTTTbTTTtTTw.', 'TTTTrTTTTbTTTT', 'ttTTTTTTTTTTtt',
    '.wTTyTTTTrTTw.', 'TTTTTTbTTTTTTT', 'tttttttttttttt', '.....uuuu.....',
    '.....uuuu.....', '....uuuuuu....'
  ];

  const SPR_SNOWMAN = [
    '....hhhh....', '....hhhh....', '....rrrr....', '..hhhhhhhh..',
    '...wwwwww...', '..wwgwwgww..', '..wwwwnnnw..', '...iwggwi...',
    '..bbbbbbbb..', '..iwwwwwwbb.', '.iiwwwwwwi..', '.iwwwgwwww..',
    '.iiwwwwwwi..', '..iwwwgwwi..', '...iiiiii...'
  ];

  const SPR_GIFTS = [
    '...y....y...', '..yyy..yyy..', '..rrryyrrr..', '..rrryyrrr..',
    '..yyyyyyyy..', '..RRRyRRRR..', '.c..c..c....', '.bbccbbccbb.',
    '.bbccbbccbb.', '.ccccccccbb.', '.BBccBBBBBB.', '.BBccBBBBBB.',
    '.BBBBBBBBBB.'
  ];

  const SPR_LAMP = [
    '....mm....', '..mmmmmm..', '..mwywwm..', '..myyyym..', '..mwywwm..',
    '..mmmmmm..', '...mMMm...', '....mm....', '....mM....', '....mm....',
    '....mM....', '....mm....', '....mM....', '....mm....', '....mM....',
    '....mm....', '....mM....', '...mmmm...', '..mmmmmm..', '..mmmmmm..'
  ];

  const SPR_BANANA = [
    '......ff..', '.....yy...', '....yyy...', '...yyyY...',
    '..yyyyY...', '.yyyyY....', '.yyyY.....', '..fY......'
  ];

  const SPR_STAR = [
    '....yy....', '....yy....', '...yyyy...', 'yyyywwyyyy', '.yyywwyyy.',
    '..yyyyyy..', '..yyyyyy..', '.yyyYYyyy.', '.yY....Yy.', 'yY......Yy'
  ];
  const SPR_CANE = [
    '...rrrr...', '..wwrrww..', '.rr....rr.', '.ww....ww.', '.......rr.',
    '.......ww.', '.......rr.', '.......ww.', '.......rr.', '.......ww.'
  ];
  const SPR_HEART = [
    '.rr...rr.', 'rwwr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.',
    '..rrrrr..', '...rrr...', '....r....'
  ];
  const SPR_FLY_A = [
    'ii............ii', '.iii........iii.', '..iiiwwwwwwiii..', '....wwwwwwww....',
    '....wgwwwwgw....', '....wwwwwwww....', '....iwwrrwwi....', '.....iwwwwi.....', '......iiii......'
  ];
  const SPR_FLY_B = [
    '................', '................', '.....wwwwww.....', '....wwwwwwww....',
    '....wgwwwwgw....', '..iiwwwwwwwwii..', '.iiiiwwrrwwiiii.', 'ii...iwwwwi...ii', '......iiii......'
  ];

  const spriteCache = new Map();

  function drawSprite(matrix, x, y, scale = 1) {
    let img = spriteCache.get(matrix);
    if (!img) {
      img = document.createElement('canvas');
      img.width = Math.max(...matrix.map((row) => row.length));
      img.height = matrix.length;
      const g = img.getContext('2d');
      matrix.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '.' || !PAL[row[c]]) continue;
          g.fillStyle = PAL[row[c]];
          g.fillRect(c, r, 1, 1);
        }
      });
      spriteCache.set(matrix, img);
    }
    ctx.drawImage(img, snap(x), snap(y), img.width * scale, img.height * scale);
  }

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
  let speed = 115;
  const baseSpeed = 115;
  let spawnTimer = 1.0;
  let bananaTimer = 2.4;
  let hitstop = 0;
  let shakeTime = 0;
  let speedMilestone = 1;
  let lastTouchTime = 0;
  let accumulator = 0;
  let runId = 0;
  let hearts = 3;
  let invuln = 0;
  let starTime = 0;
  let magnetTime = 0;
  let combo = 0;
  let bananaCount = 0;
  let powerTimer = 7;
  let powers = [];
  let cheered = false;

  const player = {
    x: 40, y: GROUND_Y - 40, w: 32, h: 40,
    vy: 0, jumps: 0, coyote: 0, jumpBuffer: 0,
    runTimer: 0, spinAngle: 0, squashX: 1, squashY: 1, crashed: false
  };

  let obstacles = [];
  let bananas = [];
  let particles = [];
  let popups = [];
  let trails = [];
  let speedLines = [];

  const stars = Array.from({ length: 28 }, () => ({
    x: Math.random() * W, y: Math.random() * 124,
    phase: Math.random() * Math.PI * 2, size: Math.random() > 0.75 ? 2 : 1
  }));

  const snow = Array.from({ length: 34 }, () => ({
    x: Math.random() * W, y: Math.random() * GROUND_Y,
    s: Math.random() > 0.7 ? 2 : 1, vx: -18 - Math.random() * 24, vy: 20 + Math.random() * 25
  }));

  function spawnParticles(x, y, count, colors, spreadVx = 70, spreadVy = 90) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y, vx: (Math.random() - 0.5) * spreadVx * 2,
        vy: -Math.random() * spreadVy - 15, size: Math.random() > 0.5 ? 3 : 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.35 + Math.random() * 0.35
      });
    }
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.85 });
  }

  function resetGame() {
    score = 0; speed = baseSpeed; elapsed = 0;
    spawnTimer = 0.9; bananaTimer = 2.0; hitstop = 0; shakeTime = 0; speedMilestone = 1;
    player.y = GROUND_Y - player.h; player.vy = 0; player.jumps = 0;
    player.coyote = 0.1; player.jumpBuffer = 0; player.runTimer = 0;
    player.spinAngle = 0; player.squashX = 1; player.squashY = 1; player.crashed = false;
    accumulator = 0; runId += 1; hearts = 3; invuln = 0; starTime = 0; magnetTime = 0;
    combo = 0; bananaCount = 0; powerTimer = 7; powers = []; cheered = false;
    obstacles = []; bananas = []; particles = []; popups = []; trails = []; speedLines = [];
    scoreEl.textContent = '0';
    if (speedEl) speedEl.textContent = '1.0x';
  }

  function performJump() {
    const onGround = player.y >= GROUND_Y - player.h - 2 || player.coyote > 0;
    if (onGround && player.jumps === 0) {
      player.y = Math.min(player.y, GROUND_Y - player.h - 2);
      player.vy = -305; player.jumps = 1; player.coyote = 0; player.jumpBuffer = 0;
      player.squashX = 0.84; player.squashY = 1.2;
      spawnParticles(player.x + 18, GROUND_Y - 2, 7, ['#ffffff', '#b8e1f5', '#dceef2'], 55, 58);
      window.STH.audio.play('pxJump');
      return true;
    } else if (player.jumps < 2) {
      player.vy = -260; player.jumps = 2; player.jumpBuffer = 0; player.spinAngle = 0.01;
      player.squashX = 0.86; player.squashY = 1.16;
      spawnParticles(player.x + 18, player.y + 34, 10, ['#6bb9e8', '#ffffff', '#ffd94a'], 75, 62);
      window.STH.audio.play('pxDoubleJump');
      return true;
    }
    return false;
  }

  function requestJump() {
    if (!running || player.crashed) return;
    if (!performJump()) player.jumpBuffer = 0.14;
  }

  function spawnObstacle() {
    if (score >= 8 && Math.random() < 0.22) {
      obstacles.push({ kind: 'fly', x: W + 70, y: GROUND_Y - 66, w: 32, h: 18, padX: 7, padY: 4, passed: false });
      return true;
    }
    const types = [
      { kind: 'tree', w: 28, h: 36, padX: 7, padY: 8 },
      { kind: 'snowman', w: 24, h: 30, padX: 5, padY: 6 },
      { kind: 'gifts', w: 24, h: 26, padX: 4, padY: 4 },
      { kind: 'lamp', w: 20, h: 40, padX: 6, padY: 6 }
    ];
    const t = types[Math.floor(Math.random() * types.length)];
    obstacles.push({
      kind: t.kind, x: W + 16, y: GROUND_Y - t.h,
      w: t.w, h: t.h, padX: t.padX, padY: t.padY, passed: false
    });
    return false;
  }

  function spawnPower() {
    const kinds = hearts < 3 ? ['star', 'cane', 'heart', 'heart'] : ['star', 'cane'];
    powers.push({ kind: kinds[Math.floor(Math.random() * kinds.length)], x: W + 24, y: GROUND_Y - 68 });
  }

  function addScore(points) {
    score += points;
    scoreEl.textContent = score;
    if (!cheered && score >= 100) {
      cheered = true;
      addPopup(W / 2 - 68, 70, 'MERRY XMAS, STH!', '#ffd94a');
      window.STH.audio.play('pxSpeedUp');
    }
  }

  function takeHit(index) {
    const ob = obstacles[index];
    obstacles.splice(index, 1);
    spawnParticles(ob.x + ob.w / 2, ob.y + ob.h / 2, 14, ['#ffffff', '#b8e1f5', '#d94545'], 100, 110);
    if (starTime > 0) {
      addScore(2);
      addPopup(ob.x, ob.y - 4, 'SMASH +2', '#ffd94a');
      window.STH.audio.play('pxBanana');
      return false;
    }
    hearts -= 1;
    combo = 0;
    if (hearts <= 0) { triggerCrash(); return true; }
    invuln = 1.4; shakeTime = 0.3; hitstop = 0.08;
    addPopup(player.x + 6, player.y - 8, 'OUCH!', '#ff8a8a');
    window.STH.audio.play('pxBonk');
    return false;
  }

  function spawnBanana() {
    const high = Math.random() > 0.45;
    bananas.push({
      x: W + 24, y: high ? GROUND_Y - 78 : GROUND_Y - 46,
      baseY: high ? GROUND_Y - 78 : GROUND_Y - 46,
      w: 20, h: 16, phase: Math.random() * Math.PI * 2
    });
  }

  function triggerCrash() {
    if (player.crashed) return;
    player.crashed = true;
    hitstop = 0.11; shakeTime = 0.35;
    fails += 1;
    failsEl.textContent = fails;

    const isNewBest = score > bestScore;
    if (isNewBest) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(bestScore));
      if (bestEl) bestEl.textContent = bestScore;
    }

    spawnParticles(player.x + 22, player.y + 18, 18, ['#ffd94a', '#ffffff', '#6bb9e8', '#d94545'], 110, 120);
    window.STH.audio.play('pxBonk');
    window.STH.audio.play('fail');

    const myRun = runId;
    setTimeout(() => {
      if (myRun !== runId || !running) return;
      running = false;
      showGameOver(isNewBest);
    }, 700);
  }

  function showGameOver(isNewBest) {
    const rank = score >= 150 ? 'XMAS LEGEND' : score >= 80 ? 'REINDEER' : score >= 40 ? 'SUPER ELF' : score >= 15 ? 'LITTLE ELF' : 'SNOWFLAKE';
    overlay.classList.add('over');
    overlayTitle.textContent = 'GAME OVER';
    overlaySub.innerHTML =
      (isNewBest ? '<span class="pk-new">* NEW BEST! *</span>' : '') +
      '<span class="pk-row"><span>SCORE</span><span>' + score + '</span></span>' +
      '<span class="pk-row"><span>BEST</span><span>' + bestScore + '</span></span>' +
      '<span class="pk-row"><span>BANANAS</span><span>' + bananaCount + '</span></span>' +
      '<span class="pk-rank">RANK: ' + rank + '</span>' +
      '<span class="pk-line">' + FAIL_LINES[fails % FAIL_LINES.length] + '</span>';
    startBtn.textContent = 'RETRY';
    overlay.classList.remove('hidden');
  }

  function drawBackground() {
    const skyBands = ['#091322', '#0d1d33', '#132a46', '#1b3b5c', '#254e6e'];
    const bandH = Math.ceil(GROUND_Y / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(0, i * bandH, W, bandH);
    }

    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(268, 16, 14, 14); ctx.fillRect(266, 18, 18, 10); ctx.fillRect(270, 14, 10, 18);
    ctx.fillStyle = '#0d1d33'; ctx.fillRect(274, 15, 11, 12);

    for (const st of stars) {
      ctx.fillStyle = Math.sin(elapsed * 3.5 + st.phase) > 0 ? '#fff8eb' : '#6bb9e8';
      ctx.fillRect(Math.round(st.x), Math.round(st.y), st.size, st.size);
    }

    const mtnOffset = (elapsed * speed * 0.12) % 160;
    for (let i = -1; i < 4; i++) {
      const mx = snap(i * 160 - mtnOffset);
      ctx.fillStyle = '#1b384e';
      for (let row = 0; row < 48; row += 2) {
        const half = Math.round(row * 1.45);
        ctx.fillRect(mx + 80 - half, GROUND_Y - 48 + row, half * 2, 2);
      }
      ctx.fillStyle = '#cbe7f5';
      for (let row = 0; row < 16; row += 2) {
        const half = Math.round(row * 1.45);
        ctx.fillRect(mx + 80 - half, GROUND_Y - 48 + row, half * 2, 2);
      }
    }

    const pineOffset = (elapsed * speed * 0.28) % 44;
    for (let i = -1; i < 10; i++) {
      const px = snap(i * 44 - pineOffset);
      const h = i % 2 === 0 ? 28 : 22;
      ctx.fillStyle = '#113029';
      for (let r = 0; r < h; r += 2) {
        const half = Math.round(r * 0.55) + 2;
        ctx.fillRect(px + 20 - half, GROUND_Y - h + r, half * 2, 2);
      }
      ctx.fillStyle = '#79b8dc';
      ctx.fillRect(px + 18, GROUND_Y - h, 4, 3);
    }

    const houseOffset = (elapsed * speed * 0.45) % 140;
    for (let i = -1; i < 4; i++) {
      const hx = snap(i * 140 - houseOffset) + 18;
      const hy = GROUND_Y - 26;
      ctx.fillStyle = '#4c3224'; ctx.fillRect(hx, hy + 8, 30, 18);
      ctx.fillStyle = '#eaf4f4'; ctx.fillRect(hx - 3, hy + 4, 36, 5); ctx.fillRect(hx + 2, hy, 26, 4);
      ctx.fillStyle = '#343638'; ctx.fillRect(hx + 21, hy - 5, 5, 8);
      const smokeY = Math.round((elapsed * 14 + i * 7) % 14);
      ctx.fillStyle = 'rgba(234,244,244,0.5)';
      ctx.fillRect(hx + 22 + (smokeY > 7 ? 2 : 0), hy - 8 - smokeY, 3, 3);
      ctx.fillStyle = '#ffd94a'; ctx.fillRect(hx + 5, hy + 13, 6, 6); ctx.fillRect(hx + 18, hy + 13, 6, 6);
      ctx.fillStyle = '#2c1b12'; ctx.fillRect(hx + 12, hy + 16, 5, 10);
    }

    ctx.fillStyle = '#eaf4f4'; ctx.fillRect(0, GROUND_Y, W, 6);
    ctx.fillStyle = '#c2e3f2'; ctx.fillRect(0, GROUND_Y + 6, W, 8);
    ctx.fillStyle = '#89bdd9'; ctx.fillRect(0, GROUND_Y + 14, W, H - GROUND_Y - 14);

    const gOffset = (elapsed * speed) % 32;
    for (let i = -1; i < 12; i++) {
      const gx = snap(i * 32 - gOffset);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(gx + 4, GROUND_Y + 2, 8, 2);
      ctx.fillStyle = '#6ba6c9'; ctx.fillRect(gx + 14, GROUND_Y + 10, 6, 2); ctx.fillRect(gx + 2, GROUND_Y + 20, 10, 2);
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
    for (const f of snow) ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
  }

  function drawPlayer() {
    const heightAboveGround = Math.max(0, GROUND_Y - player.h - player.y);
    const shadowW = Math.max(10, Math.round(24 - heightAboveGround * 0.16));
    ctx.fillStyle = 'rgba(15, 38, 56, 0.35)';
    ctx.fillRect(Math.round(player.x + 18 - shadowW / 2), GROUND_Y - 2, shadowW, 3);

    for (const tr of trails) {
      ctx.save(); ctx.globalAlpha = tr.alpha * 0.4;
      drawSprite(tr.sprite, tr.x, tr.y, 1); ctx.restore();
    }

    let sprite = STH_RUN_1;
    if (player.crashed) sprite = STH_BONK;
    else if (player.y < GROUND_Y - player.h - 2) sprite = STH_JUMP;
    else {
      const cycle = [STH_RUN_1, STH_RUN_2, STH_RUN_3, STH_RUN_2];
      sprite = cycle[Math.floor(player.runTimer) % cycle.length];
    }

    if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) return;
    if (starTime > 0) {
      ctx.fillStyle = Math.floor(elapsed * 10) % 2 ? 'rgba(255,217,74,0.35)' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(snap(player.x + 4), snap(player.y - 2), player.w - 4, player.h + 2);
    }

    ctx.save();
    ctx.translate(snap(player.x + player.w / 2), snap(player.y + player.h));
    if (player.spinAngle > 0 && !player.crashed) {
      ctx.translate(0, -player.h / 2); ctx.rotate(player.spinAngle); ctx.translate(0, player.h / 2);
    }
    ctx.scale(player.squashX, player.squashY);
    drawSprite(sprite, -player.w / 2, -player.h, 1);
    ctx.restore();
  }

  function update(dt) {
    if (hitstop > 0) { hitstop -= dt; return; }
    elapsed += dt;
    invuln = Math.max(0, invuln - dt);
    starTime = Math.max(0, starTime - dt);
    magnetTime = Math.max(0, magnetTime - dt);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    for (const f of snow) {
      f.x += (f.vx - speed * 0.25) * dt; f.y += f.vy * dt;
      if (f.y > GROUND_Y) { f.y = -2; f.x = Math.random() * W; }
      if (f.x < 0) f.x = W;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= dt; popups[i].y -= 28 * dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].x -= speed * 0.6 * dt; trails[i].alpha -= dt * 3.5;
      if (trails[i].alpha <= 0) trails.splice(i, 1);
    }

    if (player.crashed) return;

    speed = Math.min(295, baseSpeed + elapsed * 5.2);
    const mult = speed / baseSpeed;
    if (speedEl) speedEl.textContent = `${mult.toFixed(1)}x`;

    const nextMilestone = Math.floor((mult - 1) / 0.5) + 1;
    if (nextMilestone > speedMilestone) {
      speedMilestone = nextMilestone;
      addPopup(player.x + 12, player.y - 8, 'SPEED UP!', '#ffd94a');
      window.STH.audio.play('pxSpeedUp');
    }

    if (mult >= 1.35 && Math.random() < 21 * dt) {
      speedLines.push({
        x: W + 10, y: 18 + Math.random() * (GROUND_Y - 26),
        len: 16 + Math.random() * 24, alpha: 0.22 + Math.random() * 0.22
      });
    }
    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].x -= speed * 2.1 * dt;
      if (speedLines[i].x < -40) speedLines.splice(i, 1);
    }

    if ((mult >= 1.55 || player.jumps === 2) && Math.floor(elapsed * 30) % 2 === 0) {
      trails.push({ x: player.x, y: player.y, sprite: player.y < GROUND_Y - player.h - 2 ? STH_JUMP : STH_RUN_1, alpha: 0.7 });
    }

    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

    if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
      performJump();
    }

    const wasInAir = player.y < GROUND_Y - player.h - 1;
    player.vy += 840 * dt;
    player.y += player.vy * dt;

    if (player.y >= GROUND_Y - player.h && player.vy >= 0) {
      player.y = GROUND_Y - player.h; player.vy = 0; player.jumps = 0;
      player.coyote = 0.09; player.spinAngle = 0;
      if (wasInAir) {
        player.squashX = 1.18; player.squashY = 0.84;
        spawnParticles(player.x + 16, GROUND_Y - 2, 5, ['#ffffff', '#c2e3f2'], 45, 35);
      }
      player.runTimer += dt * (8.5 * mult);
      if (Math.random() < 15 * dt) spawnParticles(player.x + 10, GROUND_Y - 2, 1, ['#ffffff'], 18, 22);
    } else {
      player.coyote = Math.max(0, player.coyote - dt);
      if (player.spinAngle > 0) {
        player.spinAngle += dt * 16;
        if (player.spinAngle >= Math.PI * 2) player.spinAngle = 0;
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const flying = spawnObstacle();
      const minGap = Math.max(0.78, 1.32 - (mult - 1) * 0.34);
      spawnTimer = minGap + Math.random() * 0.55 + (flying ? 0.6 : 0);
    }

    powerTimer -= dt;
    if (powerTimer <= 0) {
      spawnPower();
      powerTimer = 9 + Math.random() * 5;
    }
    for (let i = powers.length - 1; i >= 0; i--) {
      const pw = powers[i];
      pw.x -= speed * dt;
      const got = player.x + 6 < pw.x + 20 && player.x + player.w > pw.x && player.y < pw.y + 20 && player.y + player.h > pw.y;
      if (got) {
        if (pw.kind === 'star') { starTime = 6; addPopup(pw.x - 20, pw.y - 6, 'SUPER STH!', '#ffd94a'); }
        else if (pw.kind === 'cane') { magnetTime = 8; addPopup(pw.x - 20, pw.y - 6, 'MAGNET!', '#ffffff'); }
        else { hearts = Math.min(3, hearts + 1); addPopup(pw.x - 10, pw.y - 6, '+1 LIFE', '#ff8a8a'); }
        window.STH.audio.play('pxSpeedUp');
        powers.splice(i, 1);
      } else if (pw.x < -30) powers.splice(i, 1);
    }

    bananaTimer -= dt;
    if (bananaTimer <= 0) {
      spawnBanana();
      bananaTimer = 2.4 + Math.random() * 2.2;
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;
      if (ob.kind === 'fly') ob.y = GROUND_Y - 66 + Math.sin(elapsed * 5) * 2;
      if (!ob.passed && ob.x + ob.w < player.x + 6) {
        ob.passed = true; addScore(1);
        addPopup(player.x + 14, player.y - 4, '+1', '#bdf4ff');
        window.STH.audio.play('chime');
      }

      const px1 = player.x + 11, py1 = player.y + 8, px2 = player.x + player.w - 6, py2 = player.y + player.h - 4;
      const ox1 = ob.x + ob.padX, oy1 = ob.y + ob.padY, ox2 = ob.x + ob.w - ob.padX, oy2 = ob.y + ob.h - (ob.kind === 'fly' ? ob.padY : 0);
      if (invuln <= 0 && px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
        if (takeHit(i)) return;
        continue;
      }
      if (ob.x < -50) obstacles.splice(i, 1);
    }

    for (let i = bananas.length - 1; i >= 0; i--) {
      const bn = bananas[i];
      bn.x -= speed * dt;
      if (magnetTime > 0 && bn.x < player.x + 130) {
        const pull = Math.min(1, dt * 9);
        bn.x += (player.x + 8 - bn.x) * pull;
        bn.baseY += (player.y + 12 - bn.baseY) * pull;
      }
      bn.y = bn.baseY + Math.sin(elapsed * 6 + bn.phase) * 4;
      const hit = player.x + 8 < bn.x + bn.w && player.x + player.w - 4 > bn.x && player.y + 4 < bn.y + bn.h && player.y + player.h > bn.y;
      if (hit) {
        combo += 1; bananaCount += 1;
        const points = 5 * Math.min(3, combo);
        addScore(points);
        addPopup(bn.x, bn.y - 6, combo > 1 ? '+' + points + ' COMBO' : '+5', '#ffd94a');
        spawnParticles(bn.x + 8, bn.y + 8, 9, ['#ffd94a', '#ffffff', '#e0a619'], 65, 65);
        window.STH.audio.play('pxBanana');
        bananas.splice(i, 1); continue;
      }
      if (bn.x < -30) { combo = 0; bananas.splice(i, 1); }
    }
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 14;
      ctx.translate(Math.round((Math.random() - 0.5) * mag), Math.round((Math.random() - 0.5) * mag));
    }

    drawBackground();
    drawSpeedLines();

    const blinkA = Math.floor(elapsed * 4) % 2 === 0;
    for (const ob of obstacles) {
      if (ob.kind === 'tree') drawSprite(blinkA ? SPR_TREE_A : SPR_TREE_B, ob.x, ob.y, 2);
      else if (ob.kind === 'snowman') drawSprite(SPR_SNOWMAN, ob.x, ob.y, 2);
      else if (ob.kind === 'gifts') drawSprite(SPR_GIFTS, ob.x, ob.y, 2);
      else if (ob.kind === 'fly') drawSprite(Math.floor(elapsed * 8) % 2 ? SPR_FLY_A : SPR_FLY_B, ob.x, ob.y, 2);
      else if (ob.kind === 'lamp') {
        ctx.fillStyle = blinkA ? 'rgba(255, 217, 74, 0.24)' : 'rgba(255, 217, 74, 0.14)';
        ctx.fillRect(Math.round(ob.x - 4), Math.round(ob.y - 2), 28, 22);
        drawSprite(SPR_LAMP, ob.x, ob.y, 2);
      }
    }

    for (const bn of bananas) {
      ctx.fillStyle = 'rgba(255, 217, 74, 0.22)';
      ctx.fillRect(Math.round(bn.x + 2), Math.round(bn.y + 2), 14, 14);
      drawSprite(SPR_BANANA, bn.x, bn.y, 2);
    }

    for (const pw of powers) {
      const bob = Math.sin(elapsed * 5) * 3;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(snap(pw.x - 3), snap(pw.y - 3 + bob), 26, 26);
      drawSprite(pw.kind === 'star' ? SPR_STAR : pw.kind === 'cane' ? SPR_CANE : SPR_HEART, pw.x, pw.y + bob, 2);
    }

    drawPlayer();

    for (const p of particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    drawSnowflakes();

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    for (const pp of popups) {
      ctx.fillStyle = '#091322';
      ctx.fillText(pp.text, Math.round(pp.x) + 1, Math.round(pp.y) + 1);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, Math.round(pp.x), Math.round(pp.y));
    }
    ctx.restore();

    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < hearts ? 1 : 0.22;
      drawSprite(SPR_HEART, 8 + i * 22, 8, 2);
    }
    ctx.globalAlpha = 1;
    let barY = 30;
    for (const [left, max, color] of [[starTime, 6, '#ffd94a'], [magnetTime, 8, '#ff6b6b']]) {
      if (left <= 0) continue;
      ctx.fillStyle = '#091322'; ctx.fillRect(8, barY, 62, 6);
      ctx.fillStyle = color; ctx.fillRect(9, barY + 1, snap(60 * (left / max)), 4);
      barY += 9;
    }
  }

  function frameLoop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts - 16;
    const rawDt = (ts - lastTime) / 1000;
    lastTime = ts;
    accumulator += Math.min(0.05, Math.max(0, rawDt));
    while (accumulator >= STEP) {
      update(STEP);
      accumulator -= STEP;
    }
    render();
    rafId = requestAnimationFrame(frameLoop);
  }

  function drawPreview() {
    resetGame();
    obstacles.push({ kind: 'tree', x: 250, y: GROUND_Y - 36, w: 28, h: 36, padX: 7, padY: 8, passed: false });
    bananas.push({ x: 165, y: GROUND_Y - 64, baseY: GROUND_Y - 64, w: 20, h: 16, phase: 0 });
    render();
  }

  openBtn.addEventListener('click', () => {
    modal.classList.add('open');
    drawPreview();
    overlay.classList.remove('over');
    overlayTitle.textContent = 'STH PIXEL PARKOUR';
    overlaySub.innerHTML =
      '<span class="pk-line">Tap to jump. Tap again to flip.</span>' +
      '<span class="pk-key"><b>STAR</b> smash everything</span>' +
      '<span class="pk-key"><b>CANE</b> banana magnet</span>';
    startBtn.textContent = 'START GAME';
    overlay.classList.remove('hidden');
  });

  closeBtn.addEventListener('click', () => {
    running = false;
    runId += 1;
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

  function isExcludedButton(target) {
    return Boolean(
      target &&
      target.closest &&
      (target.closest('#parkour-close-btn') || target.closest('#parkour-start-btn'))
    );
  }

  modal.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  modal.addEventListener(
    'touchstart',
    (e) => {
      if (!running || isExcludedButton(e.target)) return;
      e.preventDefault();
      lastTouchTime = Date.now();
      requestJump();
    },
    { passive: false }
  );

  modal.addEventListener(
    'touchend',
    (e) => {
      if (!running || isExcludedButton(e.target)) return;
      e.preventDefault();
    },
    { passive: false }
  );

  modal.addEventListener('mousedown', (e) => {
    if (!running || isExcludedButton(e.target)) return;
    if (Date.now() - lastTouchTime < 500) return;
    requestJump();
  });

  modal.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && modal.classList.contains('open') && running) {
      e.preventDefault();
      requestJump();
    }
  });
})();