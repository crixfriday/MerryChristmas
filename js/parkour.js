/* ==========================================
   STH 16-BIT PIXEL PARKOUR ENGINE (v8)
   Worlds, slide, stomp, gaps, platforms, fever, bosses, missions, hats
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

  // ---------- Worlds: a new one every WORLD_TIME seconds or WORLD_SCORE points ----------
  const WORLD_TIME = 30;
  const WORLD_SCORE = 80;
  const WORLDS = [
    { name: 'SNOWY VILLAGE', sky: ['#091322', '#0d1d33', '#132a46', '#1b3b5c', '#254e6e'], far: '#1b384e', cap: '#cbe7f5', mid: '#113029', tip: '#79b8dc', ground: ['#eaf4f4', '#c2e3f2', '#89bdd9'], orb: '#fff3c4', stars: true, decor: 'houses', weather: 'snow' },
    { name: 'AURORA FOREST', sky: ['#050b1a', '#08162a', '#0b2236', '#103040', '#164048'], far: '#122c3a', cap: '#7be0a0', mid: '#0b231f', tip: '#9cf0c4', ground: ['#dff7ee', '#a9ddd0', '#5fa59f'], orb: '#d8fff0', stars: true, decor: 'aurora', weather: 'fireflies' },
    { name: 'CHRISTMAS CITY', sky: ['#0a0f26', '#151a3d', '#252458', '#43306b', '#6d3f70'], far: '#26284f', cap: '#3a3d6e', mid: '#14162f', tip: '#ffd94a', ground: ['#e8ecf6', '#b9c3dc', '#4a5170'], orb: '#fff3c4', stars: true, decor: 'city', weather: 'snow' },
    { name: 'SUNSET PEAKS', sky: ['#2b1a4a', '#5a2c63', '#9c426a', '#e06b5c', '#f7a35f'], far: '#4a2a55', cap: '#ffd3c4', mid: '#2e1b3d', tip: '#ff9d8a', ground: ['#ffe9e0', '#f2bfc0', '#a9798f'], orb: '#ffd94a', stars: false, decor: 'none', weather: 'snow' },
    { name: 'TOY WORKSHOP', sky: ['#4a2618', '#57301d', '#633922', '#6f4228', '#7b4b2e'], far: '#3b1d12', cap: '#99603f', mid: '#5a321f', tip: '#ffd94a', ground: ['#d9a86c', '#b47f4a', '#7a5030'], orb: null, stars: false, decor: 'workshop', weather: 'confetti' },
    { name: 'CANDY CANE LANE', sky: ['#3a1638', '#5b2150', '#83306a', '#b04683', '#d96a9c'], far: '#7a2f63', cap: '#ffd6ea', mid: '#1f6b50', tip: '#ffffff', ground: ['#fff4f8', '#ffc4d8', '#d94545'], orb: '#ffe0f0', stars: true, decor: 'candy', weather: 'confetti' },
    { name: 'CRYSTAL CAVE', sky: ['#07141c', '#0a1f2b', '#0e2b3a', '#12384a', '#17465a'], far: '#1c5a70', cap: '#9ff0ff', mid: '#0b222d', tip: '#c9a6ff', ground: ['#d8fbff', '#86d3e0', '#2f6f86'], orb: null, stars: false, decor: 'cave', weather: 'fireflies' },
    { name: 'GINGERBREAD DAY', sky: ['#5fb4ea', '#78c3ef', '#93d1f3', '#b2e0f7', '#d4eefb'], far: '#8fb8d8', cap: '#ffffff', mid: '#2b7a57', tip: '#eaf4f4', ground: ['#ffffff', '#d8ecf6', '#99603f'], orb: '#ffd94a', stars: false, decor: 'gingerbread', weather: 'snow' },
    { name: 'NEW YEAR FIREWORKS', sky: ['#03040d', '#080a1c', '#0e1130', '#161a42', '#222657'], far: '#141a3a', cap: '#8fa0d8', mid: '#0a0d20', tip: '#ff9d8a', ground: ['#e6e9ff', '#aab2e0', '#4b5390'], orb: null, stars: true, decor: 'fireworks', weather: 'confetti' },
    { name: 'NORTH POLE BLIZZARD', sky: ['#1a2533', '#28374a', '#3b4c62', '#54667c', '#718397'], far: '#8296ab', cap: '#eef6fb', mid: '#53677d', tip: '#ffffff', ground: ['#f5fbff', '#bcd8ea', '#6f9dbd'], orb: '#c9d8e6', stars: false, decor: 'ice', weather: 'blizzard' },
    { name: 'MOONLIGHT SLEIGH', sky: ['#02030a', '#050714', '#090c20', '#0e122c', '#141a3a'], far: '#5c6488', cap: '#8a93b8', mid: '#3c4262', tip: '#c9d0ee', ground: ['#d7dbea', '#a7adc6', '#666d8c'], orb: null, stars: true, decor: 'moon', weather: 'none' }
  ];

  // ---------- Saved progress ----------
  const SAVE_KEY = 'sth_pixel_parkour_save_v2';
  const HATS = [
    { name: 'NO HAT', need: 0 },
    { name: 'SANTA HAT', need: 30 },
    { name: 'ELF HAT', need: 120 },
    { name: 'ANTLERS', need: 250 },
    { name: 'CROWN', need: 450 }
  ];
  // `run: true` goals must be reached within one run, the others add up across runs.
  const MISSIONS = {
    bananas: { text: 'Grab # bananas', base: 15, step: 15 },
    stomps: { text: 'Stomp # things', base: 3, step: 3 },
    slides: { text: 'Slide # times', base: 8, step: 6 },
    close: { text: '# close calls', base: 4, step: 3 },
    powers: { text: 'Use # power-ups', base: 3, step: 2 },
    score: { text: 'Score # in one run', base: 60, step: 50, run: true },
    worlds: { text: 'Reach world #', base: 3, step: 1, run: true },
    yeti: { text: 'Beat # boss fights', base: 1, step: 1 }
  };

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { /* private mode: progress just isn't kept */ }
    return null;
  }

  function loadSave() {
    const fresh = {
      bananas: 0, hat: 0,
      missions: ['bananas', 'stomps', 'score'].map((id) => ({ id, tier: 0, have: 0 }))
    };
    try {
      const s = JSON.parse(store(SAVE_KEY));
      if (s && Array.isArray(s.missions) && s.missions.length === 3 && s.missions.every((m) => MISSIONS[m.id])) return s;
    } catch (e) { /* corrupted save: start over */ }
    return fresh;
  }

  let save = loadSave();
  let bestScore = parseInt(store(BEST_KEY) || '0', 10) || 0;
  if (bestEl) bestEl.textContent = bestScore;
  const persist = () => store(SAVE_KEY, JSON.stringify(save));
  const goalOf = (m) => MISSIONS[m.id].base + MISSIONS[m.id].step * m.tier;

  // ---------- State ----------
  const SPEED0 = 115;
  const SPEED_MAX = 275;
  const GRAVITY = 840;
  let running = false, paused = false, rafId = null, lastTime = 0, accumulator = 0, runId = 0, fails = 0;
  let elapsed, scroll, score, speed, spawnTimer, bananaTimer, powerTimer, rainTimer, hitstop, shakeTime;
  let speedMilestone, hearts, invuln, combo, bananaCount, cheered, fx, fever, shield;
  let worldIndex, worldCount, worldAge, worldScore, prevWorld, fade, bannerTime;
  let boss, bossWorldIndex, nextBossScore, runMissions;
  let jumpHeld = false, slideHeld = false, lastTouchTime = 0;
  let obstacles, bananas, particles, popups, trails, speedLines, powers, platforms;

  const player = { x: 40, y: 0, w: 32, h: 40 };
  const floorY = GROUND_Y - player.h;

  const stars = Array.from({ length: 28 }, () => ({
    x: Math.random() * W, y: Math.random() * 124,
    phase: Math.random() * Math.PI * 2, size: Math.random() > 0.75 ? 2 : 1
  }));
  const snow = Array.from({ length: 70 }, () => ({
    x: Math.random() * W, y: Math.random() * GROUND_Y,
    s: Math.random() > 0.7 ? 2 : 1, vx: -18 - Math.random() * 24, vy: 20 + Math.random() * 25,
    c: Math.floor(Math.random() * 4)
  }));

  const sfx = (name) => window.STH.audio.play(name);
  const buzz = (ms) => { if (navigator.vibrate && window.STH.audio.isEnabled()) navigator.vibrate(ms); };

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
    // keep popups on screen and stop them printing on top of each other
    const px = Math.max(4, Math.min(W - text.length * 9 - 4, x));
    let py = Math.max(40, y);
    while (popups.some((p) => Math.abs(p.y - py) < 10 && Math.abs(p.x - px) < 70)) py += 11;
    popups.push({ x: px, y: py, text, color, life: 0.85 });
  }

  function resetGame() {
    elapsed = 0; scroll = 0; score = 0; speed = SPEED0;
    spawnTimer = 1.0; bananaTimer = 1.8; powerTimer = 8; rainTimer = 0; hitstop = 0; shakeTime = 0;
    speedMilestone = 1; hearts = 3; invuln = 0; combo = 0; bananaCount = 0; cheered = false;
    fx = { star: 0, magnet: 0, double: 0, sleigh: 0, slow: 0 };
    fever = { meter: 0, time: 0 }; shield = false;
    worldIndex = 0; worldCount = 1; worldAge = 0; worldScore = 0; prevWorld = 0; fade = 0; bannerTime = 2;
    boss = null; bossWorldIndex = null; nextBossScore = 90;
    Object.assign(player, {
      y: floorY, vy: 0, jumps: 0, coyote: 0.1, jumpBuffer: 0, grounded: true,
      sliding: 0, slideAge: 0, diving: false, drop: 0,
      runTimer: 0, spinAngle: 0, squashX: 1, squashY: 1, crashed: false
    });
    accumulator = 0; runId += 1; paused = false; jumpHeld = false; slideHeld = false;
    obstacles = []; bananas = []; particles = []; popups = []; trails = []; speedLines = []; powers = []; platforms = [];
    runMissions = 0;
    save.missions.forEach((m) => { if (MISSIONS[m.id].run) m.have = 0; });
    scoreEl.textContent = '0';
    if (speedEl) speedEl.textContent = '1.0x';
  }

  // ---------- Missions ----------
  function progress(id, amount = 1, absolute = false) {
    for (let i = 0; i < save.missions.length; i++) {
      const m = save.missions[i];
      if (m.id !== id) continue;
      m.have = absolute ? Math.max(m.have, amount) : m.have + amount;
      if (m.have < goalOf(m)) continue;
      // done: swap in a goal that isn't already on the board
      save.tiers = save.tiers || {};
      save.tiers[id] = m.tier + 1;
      const free = Object.keys(MISSIONS).filter((k) => !save.missions.some((o) => o.id === k));
      const next = free[Math.floor(Math.random() * free.length)];
      save.missions[i] = { id: next, tier: save.tiers[next] || 0, have: 0 };
      runMissions += 1;
      addPopup(W / 2 - 70, 58, 'MISSION DONE! +15', '#7be0a0');
      sfx('pxSpeedUp');
      addScore(15, true);
      persist();
    }
  }

  function addScore(points, flat = false) {
    const gained = flat ? points : points * (fx.double > 0 ? 2 : 1) * (fever.time > 0 ? 2 : 1);
    score += gained;
    worldScore += gained;
    scoreEl.textContent = score;
    if (!cheered && score >= 100) {
      cheered = true;
      addPopup(W / 2 - 68, 70, 'MERRY XMAS, STH!', '#ffd94a');
      sfx('pxSpeedUp');
    }
    progress('score', score, true);
    return gained;
  }

  function addFever(amount) {
    if (fever.time > 0) return;
    fever.meter = Math.min(100, fever.meter + amount);
    if (fever.meter >= 100) {
      fever.time = 7; fever.meter = 0; rainTimer = 0;
      addPopup(W / 2 - 58, 84, 'XMAS FEVER!', '#ffd94a');
      sfx('pxSpeedUp');
    }
  }

  // ---------- Controls ----------
  function performJump() {
    if (fx.sleigh > 0) return true;
    if ((player.grounded || player.coyote > 0) && player.jumps === 0) {
      player.vy = -305; player.jumps = 1; player.coyote = 0; player.jumpBuffer = 0;
      player.grounded = false; player.sliding = 0;
      player.squashX = 0.84; player.squashY = 1.2;
      spawnParticles(player.x + 18, player.y + 38, 7, ['#ffffff', '#b8e1f5', '#dceef2'], 55, 58);
      sfx('pxJump');
      return true;
    }
    if (player.jumps < 2) {
      player.vy = -260; player.jumps = 2; player.jumpBuffer = 0; player.spinAngle = 0.01;
      player.diving = false; player.coyote = 0;
      player.squashX = 0.86; player.squashY = 1.16;
      spawnParticles(player.x + 18, player.y + 34, 10, ['#6bb9e8', '#ffffff', '#ffd94a'], 75, 62);
      sfx('pxDoubleJump');
      return true;
    }
    return false;
  }

  const active = () => running && !paused && !player.crashed;

  function requestJump() {
    if (!active()) return;
    jumpHeld = true;
    if (!performJump()) player.jumpBuffer = 0.14;
  }

  function startSlide() {
    player.sliding = 0.6; player.slideAge = 0;
    spawnParticles(player.x + 8, player.y + 38, 8, ['#ffffff', '#c2e3f2'], 60, 40);
    sfx('pageFlip');
    progress('slides');
  }

  function requestSlide() {
    if (!active()) return;
    slideHeld = true;
    if (fx.sleigh > 0) return;
    if (player.grounded) {
      if (player.y < floorY - 2) player.drop = 0.22; // drop through a ledge
      else if (player.sliding <= 0) startSlide();
    } else {
      player.diving = true; player.spinAngle = 0;
      player.vy = Math.max(player.vy, 380);
    }
  }

  // ---------- Spawning ----------
  const HAZARDS = {
    tree: { w: 28, h: 36, padX: 7, padY: 8 },
    snowman: { w: 24, h: 30, padX: 5, padY: 6, stomp: true },
    gifts: { w: 24, h: 26, padX: 4, padY: 4, stomp: true },
    lamp: { w: 20, h: 40, padX: 6, padY: 6 }
  };

  function hazard(kind, extra) {
    const t = HAZARDS[kind] || {};
    const o = Object.assign({ kind, x: W + 16, y: GROUND_Y - t.h, passed: false, clear: 99 }, t, extra);
    obstacles.push(o);
    return o;
  }

  function addBanana(x, y) {
    bananas.push({ x, y, baseY: y, w: 20, h: 16, phase: x * 0.05 });
  }

  // Picks the next thing on the track and returns the extra breathing room it needs.
  function spawnObstacle() {
    const table = [['ground', 10]];
    if (score >= 4) table.push(['icicles', 3]);
    if (score >= 8) table.push(['fly', 2.5]);
    if (score >= 10) table.push(['ledge', 2]);
    if (score >= 14) table.push(['gap', 2.5]);
    if (score >= 22) table.push(['spring', 1.2]);
    let roll = Math.random() * table.reduce((a, b) => a + b[1], 0);
    let pick = 'ground';
    for (const [name, weight] of table) {
      roll -= weight;
      if (roll <= 0) { pick = name; break; }
    }

    if (pick === 'icicles') {
      hazard('icicles', { y: 124, w: 24, h: 64, padX: 3, padY: 0 });
      return 0.45;
    }
    if (pick === 'fly') {
      hazard('fly', { y: GROUND_Y - 66, w: 32, h: 18, padX: 7, padY: 4, stomp: true });
      return 0.6;
    }
    if (pick === 'gap') {
      hazard('gap', { y: GROUND_Y, w: 40 + Math.floor(Math.random() * 18), h: H - GROUND_Y, padX: 0, padY: 0 });
      return 0.55;
    }
    if (pick === 'spring') {
      hazard('spring', { y: GROUND_Y - 10, w: 24, h: 10, padX: 0, padY: 0 });
      for (let i = 0; i < 5; i++) addBanana(W + 56 + i * 20, 96 + Math.abs(i - 2) * 9);
      return 1.1;
    }
    if (pick === 'ledge') {
      const w = 96 + Math.floor(Math.random() * 56);
      platforms.push({ x: W + 16, y: GROUND_Y - 46, w });
      for (let i = 0; i < Math.floor((w - 20) / 24); i++) addBanana(W + 32 + i * 24, GROUND_Y - 68);
      if (score >= 14 && Math.random() < 0.5) hazard(Math.random() < 0.5 ? 'gifts' : 'snowman', { x: W + 16 + w / 2 });
      return w / speed + 0.3;
    }
    const kinds = Object.keys(HAZARDS);
    hazard(kinds[Math.floor(Math.random() * kinds.length)]);
    return 0;
  }

  const POWERS = {
    star: { label: 'SUPER STH!', color: '#ffd94a', time: 6 },
    magnet: { label: 'MAGNET!', color: '#ff6b6b', time: 8 },
    double: { label: 'DOUBLE POINTS!', color: '#7be0a0', time: 8 },
    sleigh: { label: 'SLEIGH RIDE!', color: '#ff8a8a', time: 6 },
    slow: { label: 'SLOW-MO!', color: '#9cd4f5', time: 5 },
    shield: { label: 'SHIELD!', color: '#6bb9e8' },
    heart: { label: '+1 LIFE', color: '#ff8a8a' }
  };

  function spawnPower() {
    const kinds = ['star', 'magnet', 'double', 'sleigh', 'slow', 'shield'];
    if (hearts < 3) kinds.push('heart', 'heart');
    powers.push({ kind: kinds[Math.floor(Math.random() * kinds.length)], x: W + 24, y: GROUND_Y - 68 });
  }

  function takePower(pw) {
    const info = POWERS[pw.kind];
    if (info.time) fx[pw.kind] = info.time;
    else if (pw.kind === 'shield') shield = true;
    else hearts = Math.min(3, hearts + 1);
    if (pw.kind === 'sleigh') { player.sliding = 0; player.diving = false; player.spinAngle = 0; player.vy = -150; }
    addPopup(pw.x - 30, pw.y - 6, info.label, info.color);
    sfx('pxSpeedUp');
    progress('powers');
  }

  // ---------- Bosses ----------
  // Low shots are jumped (or stomped), high shots are slid under. A gold gift every
  // third attack can be caught in mid-air to hit the boss; three hits beat it early.
  const BOSS_TIME = 20;
  const low = (shot, extra) => hazard('ball', Object.assign({ shot, x: W - 46, y: GROUND_Y - 16, w: 16, h: 16, padX: 2, padY: 2, stomp: true }, extra));
  const high = (shot, extra) => low(shot, Object.assign({ y: GROUND_Y - 36, stomp: false }, extra));

  // Each boss gets a dedicated world. Normal world rotation pauses during the fight.
  // Snow Yeti: North Pole Blizzard; Nutcracker: Toy Workshop;
  // King Penguin: New Year Fireworks; Frost Dragon: Moonlight Sleigh.
  const BOSS_WORLD_INDEX = [9, 4, 8, 10];

  const BOSSES = [
    { name: 'SNOW YETI', attack() { if (Math.random() < 0.4) high('snow'); else low('snow'); return 1.25; } },
    {
      // walnuts bounce: the bounce is timed so it is either down or up when it reaches you
      name: 'NUTCRACKER',
      attack() { const up = Math.random() < 0.45; low('nut', { phase: up ? Math.PI / 2 : 0 }); return 1.4; }
    },
    {
      name: 'KING PENGUIN',
      attack(b) {
        low('penguin', { w: 22, h: 14, y: GROUND_Y - 14, rate: 1.45 });
        if (Math.random() < 0.4) b.queued = { wait: 0.7, fire: () => low('penguin', { w: 22, h: 14, y: GROUND_Y - 14, rate: 1.45 }) };
        return 1.55;
      }
    },
    {
      name: 'FROST DRAGON',
      attack(b) {
        const fireFirst = Math.random() < 0.5;
        const fire = () => high('fire', { w: 20, rate: 1.35 });
        const ice = () => low('ice', { rate: 1.35 });
        (fireFirst ? fire : ice)();
        b.queued = { wait: 0.8, fire: fireFirst ? ice : fire };
        return 1.9;
      }
    }
  ];

  function startBoss() {
    // every fight brings the next boss, carried over between runs
    const kind = (save.boss || 0) % BOSSES.length;
    save.boss = kind + 1;
    // Lock one arena before the intro starts. Clear any in-progress world fade
    // and accumulated world timer/score so the regular world cycle cannot flash.
    bossWorldIndex = BOSS_WORLD_INDEX[kind];
    fade = 0; prevWorld = worldIndex; worldAge = 0; worldScore = 0; bannerTime = 0;
    boss = { kind, time: BOSS_TIME, throwTimer: 1.8, x: W + 50, throws: 0, hits: 0, flash: 0, queued: null, returns: [], beaten: false };
    addPopup(W / 2 - 62, 62, BOSSES[kind].name + '!', '#ff8a8a');
    addPopup(W / 2 - 80, 78, 'CATCH GOLD GIFTS!', '#ffd94a');
    sfx('pxBonk');
  }

  function updateBoss(dt) {
    boss.flash = Math.max(0, boss.flash - dt);
    boss.time -= dt;
    boss.x += ((boss.time > 0 ? W - 50 : W + 70) - boss.x) * Math.min(1, dt * 3);
    for (let i = boss.returns.length - 1; i >= 0; i--) {
      const g = boss.returns[i];
      g.x += 340 * dt;
      g.y += (GROUND_Y - 40 - g.y) * Math.min(1, dt * 8);
      if (g.x < boss.x) continue;
      boss.returns.splice(i, 1);
      boss.hits += 1; boss.flash = 0.35; shakeTime = 0.2;
      spawnParticles(boss.x + 20, GROUND_Y - 36, 16, ['#ffd94a', '#ffffff', '#d94545'], 110, 120);
      addPopup(boss.x - 40, GROUND_Y - 80, 'HIT ' + boss.hits + '/3', '#ffd94a');
      sfx('pxSpeedUp');
      if (boss.hits >= 3) { boss.beaten = true; boss.time = 0; boss.queued = null; }
    }
    if (boss.time > 0) {
      if (boss.queued) {
        boss.queued.wait -= dt;
        if (boss.queued.wait <= 0) { boss.queued.fire(); boss.queued = null; }
      }
      boss.throwTimer -= dt;
      if (boss.throwTimer <= 0 && boss.time > 1.8) {
        boss.throws += 1;
        if (boss.throws % 3 === 0) {
          hazard('ball', { shot: 'gift', x: W - 46, y: GROUND_Y - 74, w: 18, h: 18, padX: -3, padY: -3, rate: 0.9 });
          boss.throwTimer = 1.3;
        } else {
          boss.throwTimer = BOSSES[boss.kind].attack(boss) + Math.random() * 0.35;
        }
      }
    } else if (boss.x > W + 55) {
      const reward = boss.beaten ? 50 : 25;
      addPopup(W / 2 - 70, 62, (boss.beaten ? 'BOSS BEATEN +' : 'SURVIVED +') + reward, '#7be0a0');
      boss = null;
      bossWorldIndex = null;
      // Resume ordinary world progression from a clean timer/score baseline.
      worldAge = 0; worldScore = 0; fade = 0; prevWorld = worldIndex;
      nextBossScore = score + reward + 150;
      hearts = Math.min(3, hearts + 1);
      addScore(reward, true);
      progress('yeti');
    }
  }

  // ---------- Damage ----------
  function loseHeart() {
    if (shield) {
      shield = false; invuln = 1.2;
      addPopup(player.x + 6, player.y - 8, 'BLOCKED!', '#9cd4f5');
      sfx('pxBanana');
      return false;
    }
    hearts -= 1; combo = 0; fever.meter = Math.floor(fever.meter / 2);
    buzz(80);
    if (hearts <= 0) { triggerCrash(); return true; }
    invuln = 1.4; shakeTime = 0.3; hitstop = 0.08;
    addPopup(player.x + 6, player.y - 8, 'OUCH!', '#ff8a8a');
    sfx('pxBonk');
    return false;
  }

  function takeHit(index) {
    const ob = obstacles[index];
    obstacles.splice(index, 1);
    spawnParticles(ob.x + ob.w / 2, ob.y + ob.h / 2, 14, ['#ffffff', '#b8e1f5', '#d94545'], 100, 110);
    if (fx.star > 0) {
      addPopup(ob.x, ob.y - 4, 'SMASH +' + addScore(2), '#ffd94a');
      sfx('pxBanana');
      return false;
    }
    return loseHeart();
  }

  function triggerCrash() {
    if (player.crashed) return;
    player.crashed = true;
    player.sliding = 0;
    hitstop = 0.11; shakeTime = 0.35;
    fails += 1;
    failsEl.textContent = fails;

    const isNewBest = score > bestScore;
    if (isNewBest) {
      bestScore = score;
      store(BEST_KEY, String(bestScore));
      if (bestEl) bestEl.textContent = bestScore;
    }
    persist();

    spawnParticles(player.x + 22, player.y + 18, 18, ['#ffd94a', '#ffffff', '#6bb9e8', '#d94545'], 110, 120);
    sfx('pxBonk');
    sfx('fail');

    const myRun = runId;
    setTimeout(() => {
      if (myRun !== runId || !running) return;
      running = false;
      showGameOver(isNewBest);
    }, 700);
  }

  // ---------- Menus ----------
  const button = (id, text, cls) => {
    const b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = cls; b.textContent = text;
    return b;
  };
  const hatBtn = button('parkour-hat-btn', '', 'parkour-hat-btn');
  overlay.appendChild(hatBtn);
  const pauseBtn = button('parkour-pause-btn', 'II', 'parkour-close parkour-pause');
  pauseBtn.setAttribute('aria-label', 'Pause');
  closeBtn.parentNode.insertBefore(pauseBtn, closeBtn);
  const pad = document.createElement('div');
  pad.className = 'parkour-pad';
  const slideBtn = button('parkour-slide-btn', 'SLIDE ▼', 'parkour-pad-btn');
  const jumpBtn = button('parkour-jump-btn', 'JUMP ▲', 'parkour-pad-btn');
  pad.append(slideBtn, jumpBtn);
  document.getElementById('parkour-arena').insertAdjacentElement('afterend', pad);

  const missionRows = () => save.missions.map((m) =>
    '<span class="pk-row pk-mission"><span>' + MISSIONS[m.id].text.replace('#', goalOf(m)) + '</span><span>' +
    Math.min(m.have, goalOf(m)) + '/' + goalOf(m) + '</span></span>').join('');

  function updateHatButton() {
    const locked = HATS.find((h) => h.need > save.bananas);
    hatBtn.textContent = HATS[save.hat].name + (locked ? ' · next at ' + locked.need + ' bananas' : ' · tap to swap');
  }

  function showOverlay(mode, title, html, startText) {
    overlay.classList.toggle('over', mode === 'over');
    overlayTitle.textContent = title;
    overlaySub.innerHTML = html;
    startBtn.textContent = startText;
    hatBtn.hidden = mode !== 'menu';
    updateHatButton();
    overlay.classList.remove('hidden');
  }

  function showGameOver(isNewBest) {
    const rank = score >= 600 ? 'XMAS LEGEND' : score >= 300 ? 'REINDEER' : score >= 150 ? 'SUPER ELF' : score >= 50 ? 'LITTLE ELF' : 'SNOWFLAKE';
    showOverlay('over', 'GAME OVER',
      (isNewBest ? '<span class="pk-new">* NEW BEST! *</span>' : '') +
      '<span class="pk-row"><span>SCORE</span><span>' + score + '</span></span>' +
      '<span class="pk-row"><span>BEST</span><span>' + bestScore + '</span></span>' +
      '<span class="pk-row"><span>BANANAS</span><span>' + bananaCount + '</span></span>' +
      '<span class="pk-row"><span>MISSIONS</span><span>' + runMissions + '</span></span>' +
      '<span class="pk-rank">RANK: ' + rank + '</span>' +
      '<span class="pk-line">' + FAIL_LINES[fails % FAIL_LINES.length] + '</span>',
      'RETRY');
  }

  function setPaused(value) {
    if (!running || player.crashed || paused === value) return;
    paused = value;
    jumpHeld = false; slideHeld = false;
    if (paused) {
      persist();
      showOverlay('pause', 'PAUSED', missionRows(), 'RESUME');
    } else {
      overlay.classList.add('hidden');
      lastTime = 0;
    }
  }

  // ---------- Drawing ----------
  const buffer = document.createElement('canvas');
  buffer.width = W * RES; buffer.height = H * RES;
  const bufferCtx = buffer.getContext('2d');
  bufferCtx.setTransform(RES, 0, 0, RES, 0, 0);

  // Each scene is a far layer and a near layer that scroll at different speeds.
  const layer = (speedRatio, spacing, draw) => {
    const travel = scroll * speedRatio;
    const first = Math.floor(travel / spacing);
    for (let i = -1; i <= Math.ceil(W / spacing) + 1; i++) draw(snap(i * spacing - (travel % spacing)), first + i);
  };
  const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
  const disc = (R, c, cx, cy, r) => {
    for (let dy = -r; dy < r; dy += 2) {
      const half = Math.round(Math.sqrt(r * r - (dy + 1) * (dy + 1)));
      R(c, cx - half, cy + dy, half * 2, 2);
    }
  };

  const SCENES = {
    city(R, wd) {
      layer(0.12, 36, (x, n) => {
        const h = pick([62, 88, 54, 104, 72], n);
        R(wd.far, x, GROUND_Y - h, 30, h); R(wd.cap, x, GROUND_Y - h, 30, 3);
        for (let y = 8; y < h - 8; y += 10) for (let c = 5; c < 26; c += 9) if ((n + y + c) % 3) R('#e9c96a', x + c, GROUND_Y - h + y, 3, 4);
      });
      layer(0.34, 70, (x, n) => {
        const h = pick([34, 46, 28], n);
        R(wd.mid, x, GROUND_Y - h, 48, h); R('#eaf4f4', x - 2, GROUND_Y - h, 52, 3);
        for (let c = 6; c < 44; c += 12) R(pick(['#ff6b6b', '#ffd94a', '#7be0a0', '#9cd4f5'], n + c), x + c, GROUND_Y - h + 9, 6, 7);
      });
    },
    workshop(R, wd) {
      layer(0.14, 110, (x, n) => {
        R('#1b3b5c', x + 20, 34, 44, 42); R('#eaf4f4', x + 20, 68, 44, 8);
        R(wd.cap, x + 17, 31, 50, 4); R(wd.cap, x + 17, 76, 50, 4); R(wd.cap, x + 40, 34, 4, 42);
        R(wd.cap, x, 124, 96, 5);
        for (let t = 0; t < 4; t++) {
          const tx = x + 6 + t * 23, c = pick(['#d94545', '#2b7a57', '#6bb9e8', '#ffd94a'], n + t);
          R(c, tx, 110, 14, 14); R('#fff5df', tx + 5, 110, 3, 14); R(c, tx + 3, 106, 8, 4);
        }
      });
      layer(0.4, 96, (x) => {
        R(wd.far, x, GROUND_Y - 30, 56, 6); R(wd.far, x + 6, GROUND_Y - 24, 5, 24); R(wd.far, x + 45, GROUND_Y - 24, 5, 24);
        R('#d94545', x + 10, GROUND_Y - 42, 18, 12); R('#2b7a57', x + 30, GROUND_Y - 38, 12, 8); R('#ffd94a', x + 13, GROUND_Y - 46, 6, 4);
      });
    },
    cave(R, wd) {
      layer(0.12, 44, (x, n) => {
        const len = pick([42, 24, 58, 32], n);
        for (let r = 0; r < len; r += 2) { const half = Math.ceil((len - r) / len * 13); R(wd.far, x + 20 - half, r, half * 2, 2); }
      });
      layer(0.3, 62, (x, n) => {
        const h = pick([46, 30, 60], n), c = pick([wd.cap, wd.tip, '#7be0c8'], n);
        for (let r = 0; r < h; r += 2) { const half = Math.ceil(Math.min(1, r / 14) * 8); R(c, x + 14 - half, GROUND_Y - h + r, half, 2); R(wd.far, x + 14, GROUND_Y - h + r, half, 2); }
        R(c, x + 26, GROUND_Y - 18, 6, 18); R(wd.mid, x + 34, GROUND_Y - 10, 16, 10);
      });
    },
    fireworks(R, wd) {
      const colors = ['#ff6b6b', '#ffd94a', '#7be0a0', '#9cd4f5', '#f28593'];
      for (let i = 0; i < 3; i++) {
        const t = elapsed * 0.55 + i * 0.37, age = t % 1, n = Math.floor(t) * 3 + i;
        const cx = 40 + ((n * 97) % 230), cy = 62 + ((n * 41) % 50), r = 6 + age * 30;
        const c = pick(colors, n);
        if (age < 0.8) for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6;
          R(c, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r + age * age * 14), age < 0.5 ? 3 : 2, age < 0.5 ? 3 : 2);
        }
      }
      layer(0.2, 52, (x, n) => {
        const h = pick([30, 48, 36], n);
        R(wd.far, x, GROUND_Y - h, 40, h);
        for (let r = 0; r < 14; r += 2) R(wd.mid, x + 20 - r, GROUND_Y - h - 14 + r, r * 2, 2);
        R('#ffd94a', x + 8, GROUND_Y - h + 10, 6, 6); R('#ffd94a', x + 25, GROUND_Y - h + 10, 6, 6);
      });
    },
    moon(R, wd) {
      disc(R, '#f4f1d8', 236, 76, 40);
      disc(R, '#d9d5b8', 222, 66, 8); disc(R, '#d9d5b8', 248, 90, 11); disc(R, '#d9d5b8', 252, 58, 5);
      disc(R, '#2f6fb0', 46, 70, 15); R('#2b7a57', 39, 63, 10, 7); R('#2b7a57', 49, 74, 8, 6); R('#ffffff', 40, 56, 12, 2);
      layer(0.25, 130, (x) => {
        for (let r = 0; r < 26; r += 2) { const half = 20 + r * 2; R(r < 6 ? wd.cap : wd.far, x + 65 - half, GROUND_Y - 26 + r, half * 2, 2); }
        R(wd.mid, x + 30, GROUND_Y - 12, 22, 5); R(wd.mid, x + 88, GROUND_Y - 8, 14, 4);
      });
    }
  };

  function drawScenery(g, wd) {
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const bandH = Math.ceil(GROUND_Y / wd.sky.length);
    wd.sky.forEach((c, i) => R(c, 0, i * bandH, W, bandH));

    if (wd.orb) { R(wd.orb, 268, 16, 14, 14); R(wd.orb, 266, 18, 18, 10); R(wd.orb, 270, 14, 10, 18); }

    if (wd.stars) {
      for (const st of stars) {
        R(Math.sin(elapsed * 3.5 + st.phase) > 0 ? '#fff8eb' : '#6bb9e8', Math.round(st.x), Math.round(st.y), st.size, st.size);
      }
    }
    if (wd.decor === 'aurora') {
      for (let x = 0; x < W; x += 4) {
        const y = 34 + Math.sin(x * 0.03 + elapsed * 0.8) * 14;
        R('rgba(123,224,160,0.20)', x, y, 4, 34);
        R('rgba(156,212,245,0.16)', x, y + 18 + Math.sin(x * 0.05 - elapsed) * 6, 4, 26);
      }
    }

    if (SCENES[wd.decor]) SCENES[wd.decor](R, wd);
    else {
    const mtnOffset = (scroll * 0.12) % 160;
    for (let i = -1; i < 4; i++) {
      const mx = snap(i * 160 - mtnOffset);
      for (let row = 0; row < 48; row += 2) {
        const half = Math.round(row * 1.45);
        R(row < 16 ? wd.cap : wd.far, mx + 80 - half, GROUND_Y - 48 + row, half * 2, 2);
      }
    }

    const pineOffset = (scroll * 0.28) % 88;
    for (let i = -1; i < 10; i++) {
      const px = snap(i * 44 - pineOffset);
      const h = i % 2 === 0 ? 28 : 22;
      for (let r = 0; r < h; r += 2) {
        const half = Math.round(r * 0.55) + 2;
        R(wd.mid, px + 20 - half, GROUND_Y - h + r, half * 2, 2);
      }
      R(wd.tip, px + 18, GROUND_Y - h, 4, 3);
    }
    }

    const off = (scroll * 0.45) % 140;
    for (let i = -1; i < 4; i++) {
      const x = snap(i * 140 - off) + 18;
      const y = GROUND_Y - 26;
      if (wd.decor === 'houses' || wd.decor === 'gingerbread') {
        const ginger = wd.decor === 'gingerbread';
        R(ginger ? '#99603f' : '#4c3224', x, y + 8, 30, 18);
        R('#eaf4f4', x - 3, y + 4, 36, 5); R('#eaf4f4', x + 2, y, 26, 4);
        R('#343638', x + 21, y - 5, 5, 8);
        const smokeY = Math.round((elapsed * 14 + i * 7 + 14) % 14);
        R('rgba(234,244,244,0.5)', x + 22 + (smokeY > 7 ? 2 : 0), y - 8 - smokeY, 3, 3);
        R(ginger ? '#f28593' : '#ffd94a', x + 5, y + 13, 6, 6); R(ginger ? '#7be0a0' : '#ffd94a', x + 18, y + 13, 6, 6);
        R('#2c1b12', x + 12, y + 16, 5, 10);
      } else if (wd.decor === 'candy') {
        for (let s = 0; s < 8; s++) R(s % 2 ? '#d94545' : '#ffffff', x, y - 6 + s * 4, 5, 4);
        R('#ffffff', x, y - 10, 14, 4); R('#d94545', x + 10, y - 6, 4, 5);
        R('#7be0a0', x + 50, y + 8, 14, 12); R('#ffffff', x + 56, y + 20, 2, 6);
      } else if (wd.decor === 'ice') {
        R('#dff1fb', x, y + 14, 34, 12); R('#dff1fb', x + 6, y + 8, 22, 6); R('#53677d', x + 13, y + 17, 8, 9);
        R('#d94545', x + 58, y - 6, 3, 32); R('#ffffff', x + 58, y, 3, 4); R('#ffd94a', x + 56, y - 10, 7, 5);
      }
    }

    R(wd.ground[0], 0, GROUND_Y, W, 6);
    R(wd.ground[1], 0, GROUND_Y + 6, W, 8);
    R(wd.ground[2], 0, GROUND_Y + 14, W, H - GROUND_Y - 14);
    const gOffset = scroll % 32;
    for (let i = -1; i < 12; i++) {
      const gx = snap(i * 32 - gOffset);
      R('#ffffff', gx + 4, GROUND_Y + 2, 8, 2);
      R('rgba(255,255,255,0.35)', gx + 14, GROUND_Y + 10, 6, 2); R('rgba(9,19,34,0.18)', gx + 2, GROUND_Y + 20, 10, 2);
    }
  }

  function drawBackground() {
    // Boss arenas stay on their assigned world for the entire encounter.
    if (bossWorldIndex !== null) {
      drawScenery(ctx, WORLDS[bossWorldIndex]);
      return;
    }
    drawScenery(ctx, WORLDS[fade > 0 ? prevWorld : worldIndex]);
    if (fade > 0) {
      drawScenery(bufferCtx, WORLDS[worldIndex]);
      ctx.globalAlpha = 1 - fade;
      ctx.drawImage(buffer, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  function box(color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(snap(x), snap(y), w, h); }

  function drawWeather() {
    const kind = (bossWorldIndex !== null ? WORLDS[bossWorldIndex] : WORLDS[worldIndex]).weather;
    if (kind === 'none') return;
    const count = kind === 'blizzard' ? snow.length : 34;
    for (let i = 0; i < count; i++) {
      const f = snow[i];
      if (kind === 'fireflies') {
        if (Math.sin(elapsed * 4 + i) > -0.2) box('#e8ff9a', f.x, 80 + (f.y % 110) + Math.sin(elapsed * 2 + i) * 6, 2, 2);
      } else if (kind === 'confetti') box(['#ffffff', '#ffd94a', '#7be0a0', '#9cd4f5'][f.c], f.x, f.y, 2, 3);
      else box('#eaf4f4', f.x, f.y, kind === 'blizzard' ? f.s + 2 : f.s, f.s);
    }
  }

  function drawHat(x, y) {
    if (save.hat === 1) {
      box('#d94545', x + 12, y - 4, 12, 7); box('#d94545', x + 8, y - 2, 6, 4);
      box('#ffffff', x + 11, y + 2, 15, 3); box('#ffffff', x + 6, y - 2, 4, 4);
    } else if (save.hat === 2) {
      box('#2b7a57', x + 12, y - 2, 12, 5); box('#2b7a57', x + 10, y - 6, 7, 4); box('#2b7a57', x + 7, y - 8, 5, 3);
      box('#d94545', x + 11, y + 2, 15, 3); box('#ffd94a', x + 5, y - 9, 3, 3);
    } else if (save.hat === 3) {
      for (const dx of [10, 24]) {
        box('#99603f', x + dx, y - 8, 2, 11); box('#99603f', x + dx - 3, y - 7, 3, 2); box('#99603f', x + dx + 2, y - 4, 3, 2);
      }
    } else if (save.hat === 4) {
      box('#ffd94a', x + 12, y - 1, 13, 4);
      for (const dx of [12, 17, 22]) box('#ffd94a', x + dx, y - 5, 3, 4);
      box('#d94545', x + 17, y, 3, 2);
    }
  }

  function playerSprite() {
    if (player.crashed) return STH_BONK;
    if (fx.sleigh > 0) return STH_RUN_2;
    if (player.sliding > 0 || player.grounded) {
      const cycle = [STH_RUN_1, STH_RUN_2, STH_RUN_3, STH_RUN_2];
      return cycle[Math.floor(player.runTimer) % cycle.length];
    }
    return STH_JUMP;
  }

  function drawPlayer() {
    if (player.y <= floorY + 2 && !obstacles.some((o) => o.kind === 'gap' && player.x + 18 > o.x && player.x + 18 < o.x + o.w)) {
      const shadowW = Math.max(10, Math.round(24 - Math.max(0, floorY - player.y) * 0.16));
      box('rgba(15, 38, 56, 0.35)', player.x + 18 - shadowW / 2, GROUND_Y - 2, shadowW, 3);
    }
    for (const tr of trails) {
      ctx.save(); ctx.globalAlpha = Math.max(0, tr.alpha) * 0.4;
      drawSprite(tr.sprite, tr.x, tr.y, 1); ctx.restore();
    }

    if (shield) {
      ctx.strokeStyle = '#9cd4f5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(player.x + 18, player.y + (player.sliding > 0 ? 30 : 20), player.sliding > 0 ? 17 : 25, 0, Math.PI * 2); ctx.stroke();
    }
    if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) return;
    if (fx.star > 0) {
      box(Math.floor(elapsed * 10) % 2 ? 'rgba(255,217,74,0.35)' : 'rgba(255,255,255,0.25)', player.x + 4, player.y - 2, player.w - 4, player.h + 2);
    }

    ctx.save();
    ctx.translate(snap(player.x + player.w / 2), snap(player.y + player.h));
    if (player.spinAngle > 0 && !player.crashed) {
      ctx.translate(0, -player.h / 2); ctx.rotate(player.spinAngle); ctx.translate(0, player.h / 2);
    }
    if (player.sliding > 0) ctx.scale(1.2, 0.5);
    else ctx.scale(player.squashX, player.squashY);
    drawSprite(playerSprite(), -player.w / 2, -player.h, 1);
    drawHat(-player.w / 2, -player.h);
    ctx.restore();

    if (fx.sleigh > 0) {
      const sx = player.x, sy = player.y + 28;
      box('#d94545', sx - 4, sy, 44, 11); box('#992626', sx - 4, sy + 8, 44, 3); box('#d94545', sx + 34, sy - 7, 8, 8);
      box('#ffd94a', sx - 6, sy + 14, 50, 2); box('#ffd94a', sx + 2, sy + 11, 2, 3); box('#ffd94a', sx + 30, sy + 11, 2, 3);
      box('#ffd94a', sx + 43, sy + 9, 2, 5);
    }
  }

  // All bosses stand in a 40 x 58 space; `wind` is true just before a throw.
  const BOSS_ART = [
    function yeti(x, y, wind) {
      box('#eef6fb', x, y + 16, 40, 34); box('#eef6fb', x + 6, y, 28, 20);
      box('#bcd8ea', x + 6, y + 46, 11, 12); box('#bcd8ea', x + 25, y + 46, 11, 12);
      box('#6f9dbd', x + 10, y + 5, 20, 12); box('#091322', x + 13, y + 8, 4, 3); box('#091322', x + 23, y + 8, 4, 3);
      box('#d94545', x + 14, y + 14, 12, 3); box('#d94545', x + 4, y + 20, 32, 5);
      box('#bcd8ea', x - 8, wind ? y + 2 : y + 24, 9, 20); box('#bcd8ea', x + 39, y + 24, 9, 20);
      if (wind) box('#ffffff', x - 10, y - 8, 13, 13);
    },
    function nutcracker(x, y, wind) {
      box('#181b26', x + 8, y - 14, 24, 18); box('#ffd94a', x + 8, y, 24, 4); box('#ffd94a', x + 17, y - 10, 6, 6);
      box('#f5c9aa', x + 9, y + 4, 22, 18); box('#091322', x + 13, y + 8, 4, 4); box('#091322', x + 23, y + 8, 4, 4);
      box('#ffffff', x + 7, y + 14, 26, 5); box('#ffffff', x + 12, y + 19, 16, wind ? 10 : 4); box('#992626', x + 14, y + 19, 12, 2);
      box('#d94545', x + 4, y + 23, 32, 22); box('#ffd94a', x + 4, y + 38, 32, 4);
      for (const dy of [25, 31]) { box('#ffd94a', x + 14, y + dy, 3, 3); box('#ffd94a', x + 23, y + dy, 3, 3); }
      box('#d94545', x - 3, wind ? y + 8 : y + 24, 7, 17); box('#d94545', x + 36, y + 24, 7, 17);
      box('#f5f5f5', x + 9, y + 45, 9, 9); box('#f5f5f5', x + 22, y + 45, 9, 9);
      box('#181b26', x + 6, y + 52, 13, 6); box('#181b26', x + 21, y + 52, 13, 6);
    },
    function penguin(x, y, wind) {
      box('#1d2538', x + 4, y + 8, 32, 44); box('#1d2538', x + 9, y + 2, 22, 8);
      box('#ffffff', x + 9, y + 24, 22, 28); box('#ffffff', x + 8, y + 9, 10, 10); box('#ffffff', x + 21, y + 9, 10, 10);
      box('#091322', x + 11, y + 12, 4, 5); box('#091322', x + 22, y + 12, 4, 5);
      box('#f2852c', x + 9, y + 20, 17, wind ? 8 : 5); box('#f2852c', x + 6, y + 52, 12, 6); box('#f2852c', x + 23, y + 52, 12, 6);
      box('#1d2538', x - 4, wind ? y + 10 : y + 26, 9, 18); box('#1d2538', x + 35, y + 26, 9, 18);
      box('#ffd94a', x + 10, y - 3, 20, 6);
      for (const dx of [10, 18, 26]) box('#ffd94a', x + dx, y - 9, 4, 6);
      box('#d94545', x + 18, y - 1, 4, 3);
    },
    function dragon(x, y, wind) {
      const flap = Math.sin(elapsed * 9) > 0 ? -12 : 2;
      box('#3d6fa8', x + 24, y + 6 + flap, 22, 10); box('#6bb9e8', x + 30, y + 16 + flap, 18, 6);
      box('#6bb9e8', x + 8, y + 22, 32, 22); box('#dff1fb', x + 12, y + 32, 20, 12);
      box('#6bb9e8', x + 36, y + 36, 14, 8); box('#dff1fb', x + 48, y + 30, 6, 8);
      box('#6bb9e8', x + 4, y + 12, 16, 16); box('#6bb9e8', x - 10, y + 8, 24, 16);
      box('#ffffff', x + 2, y, 4, 9); box('#ffffff', x + 10, y + 1, 4, 8);
      box('#ffd94a', x - 2, y + 11, 5, 4); box('#091322', x - 1, y + 12, 2, 3);
      box('#091322', x - 10, y + 20, 14, wind ? 6 : 2);
      if (wind) box(Math.floor(elapsed * 14) % 2 ? '#ffd94a' : '#f2852c', x - 16, y + 18, 8, 9);
      box('#3d6fa8', x + 12, y + 44, 7, 8); box('#3d6fa8', x + 28, y + 44, 7, 8);
    }
  ];

  function drawBoss() {
    const hover = BOSSES[boss.kind].name === 'FROST DRAGON' ? Math.sin(elapsed * 3) * 7 - 10 : Math.sin(elapsed * 6) * 2;
    const y = GROUND_Y - 58 + hover;
    const wind = boss.time > 1.8 && boss.throwTimer < 0.4;
    if (boss.flash > 0 && Math.floor(boss.flash * 20) % 2) ctx.globalAlpha = 0.35;
    BOSS_ART[boss.kind](boss.x, y, wind);
    ctx.globalAlpha = 1;
    for (const g of boss.returns) drawGift(g.x, g.y);
  }

  function drawGift(x, y) {
    box(Math.floor(elapsed * 8) % 2 ? 'rgba(255,255,255,0.45)' : 'rgba(255,217,74,0.45)', x - 3, y - 3, 24, 24);
    box('#ffd94a', x, y + 4, 18, 14); box('#e0a619', x - 1, y + 3, 20, 4);
    box('#d94545', x + 7, y + 3, 4, 15); box('#d94545', x + 3, y - 1, 5, 4); box('#d94545', x + 10, y - 1, 5, 4);
  }

  function drawShot(ob) {
    const x = ob.x, y = ob.y;
    if (ob.shot === 'gift') drawGift(x, y);
    else if (ob.shot === 'nut') {
      box('#593622', x + 3, y, 10, 16); box('#593622', x, y + 3, 16, 10);
      box('#99603f', x + 3, y + 3, 10, 10); box('#593622', x + 7, y + 3, 2, 10); box('#d9c5a7', x + 4, y + 4, 2, 3);
    } else if (ob.shot === 'penguin') {
      box('#1d2538', x + 3, y + 1, 19, 10); box('#1d2538', x, y + 4, 8, 7); box('#ffffff', x + 4, y + 9, 16, 4);
      box('#f2852c', x - 4, y + 6, 5, 3); box('#ffffff', x + 3, y + 4, 3, 3); box('#f2852c', x + 20, y + 10, 5, 4);
    } else if (ob.shot === 'fire') {
      const f = Math.floor(elapsed * 14) % 2;
      box('#d94545', x + 8, y + 2 + f * 2, 16, 10); box('#f2852c', x + 2, y + 1, 14, 14); box('#ffd94a', x + 1, y + 4, 9, 8); box('#ffffff', x + 2, y + 6, 4, 4);
    } else if (ob.shot === 'ice') {
      box('#dff1fb', x + 5, y + 2, 7, 14); box('#6bb9e8', x, y + 7, 7, 9); box('#b8e1f5', x + 10, y + 5, 6, 11); box('#ffffff', x + 7, y, 3, 8);
    } else {
      box('#ffffff', x + 3, y, 10, 16); box('#ffffff', x, y + 3, 16, 10); box('#bcd8ea', x + 4, y + 10, 8, 3);
    }
  }

  function drawObstacle(ob) {
    const blink = Math.floor(elapsed * 4) % 2 === 0;
    if (ob.kind === 'tree') drawSprite(blink ? SPR_TREE_A : SPR_TREE_B, ob.x, ob.y, 2);
    else if (ob.kind === 'snowman') drawSprite(SPR_SNOWMAN, ob.x, ob.y, 2);
    else if (ob.kind === 'gifts') drawSprite(SPR_GIFTS, ob.x, ob.y, 2);
    else if (ob.kind === 'fly') drawSprite(Math.floor(elapsed * 8) % 2 ? SPR_FLY_A : SPR_FLY_B, ob.x, ob.y, 2);
    else if (ob.kind === 'lamp') {
      box(blink ? 'rgba(255, 217, 74, 0.24)' : 'rgba(255, 217, 74, 0.14)', ob.x - 4, ob.y - 2, 28, 22);
      drawSprite(SPR_LAMP, ob.x, ob.y, 2);
    } else if (ob.kind === 'icicles') {
      box('#5c6678', ob.x + 3, 0, 2, ob.y); box('#5c6678', ob.x + 19, 0, 2, ob.y);
      box('#593622', ob.x, ob.y, 24, 34); box('#eaf4f4', ob.x - 2, ob.y - 3, 28, 6);
      box('#ffd94a', ob.x + 9, ob.y + 10, 6, 6); box('#ffd94a', ob.x + 11, ob.y + 18, 2, 10);
      for (let i = 0; i < 4; i++) {
        const len = i % 2 ? 30 : 22;
        box('#b8e1f5', ob.x + i * 6, ob.y + 34, 6, len * 0.45);
        box('#dff1fb', ob.x + i * 6 + 1, ob.y + 34, 3, len);
      }
    } else if (ob.kind === 'spring') {
      box('#d94545', ob.x, ob.y, 24, 4); box('#ffffff', ob.x + 3, ob.y + 4, 18, 2);
      box('#9aa3b5', ob.x + 6, ob.y + 6, 12, 2); box('#ffd94a', ob.x + 2, ob.y + 8, 20, 2);
    } else if (ob.kind === 'ball') {
      drawShot(ob);
    }
  }

  function drawPower(pw) {
    const y = pw.y + Math.sin(elapsed * 5) * 3, x = pw.x;
    box('rgba(9,19,34,0.55)', x - 3, y - 3, 26, 26);
    box(POWERS[pw.kind].color, x - 3, y + 21, 26, 2);
    if (pw.kind === 'star') drawSprite(SPR_STAR, x, y, 2);
    else if (pw.kind === 'magnet') drawSprite(SPR_CANE, x, y, 2);
    else if (pw.kind === 'heart') drawSprite(SPR_HEART, x + 1, y + 2, 2);
    else if (pw.kind === 'shield') {
      box('#6bb9e8', x + 2, y + 1, 16, 11); box('#6bb9e8', x + 5, y + 12, 10, 4); box('#6bb9e8', x + 8, y + 16, 4, 3);
      box('#ffffff', x + 9, y + 3, 2, 11); box('#ffffff', x + 5, y + 7, 10, 2);
    } else if (pw.kind === 'slow') {
      box('#ffffff', x + 3, y + 3, 14, 14); box('#9cd4f5', x + 5, y + 5, 10, 10);
      box('#091322', x + 9, y + 6, 2, 5); box('#091322', x + 9, y + 9, 5, 2); box('#ffffff', x + 8, y, 4, 3);
    } else if (pw.kind === 'sleigh') {
      box('#d94545', x + 2, y + 6, 16, 8); box('#d94545', x + 14, y + 2, 4, 4);
      box('#ffd94a', x, y + 17, 21, 2); box('#ffd94a', x + 5, y + 14, 2, 3); box('#ffd94a', x + 13, y + 14, 2, 3);
    } else {
      ctx.fillStyle = '#7be0a0';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText('x2', Math.round(x), Math.round(y + 15));
    }
  }

  function text(str, x, y, color, size = 9) {
    ctx.font = 'bold ' + size + 'px "Press Start 2P", monospace';
    ctx.fillStyle = '#091322';
    ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1);
    ctx.fillStyle = color;
    ctx.fillText(str, Math.round(x), Math.round(y));
  }

  function render() {
    ctx.save();
    if (shakeTime > 0 && !paused) {
      const mag = shakeTime * 14;
      ctx.translate(Math.round((Math.random() - 0.5) * mag), Math.round((Math.random() - 0.5) * mag));
    }

    drawBackground();
    for (const sl of speedLines) box(`rgba(189, 227, 250, ${sl.alpha})`, sl.x, sl.y, sl.len, 2);

    for (const ob of obstacles) {
      if (ob.kind !== 'gap') continue;
      box('#06101d', ob.x, GROUND_Y, ob.w, H - GROUND_Y);
      box('#2b6f9e', ob.x, H - 10, ob.w, 10);
      box('#ffffff', ob.x - 3, GROUND_Y, 3, 8); box('#ffffff', ob.x + ob.w, GROUND_Y, 3, 8);
    }
    for (const pf of platforms) {
      box('#eaf4f4', pf.x, pf.y, pf.w, 4); box('#6bb9e8', pf.x, pf.y + 4, pf.w, 5);
      for (let i = 6; i < pf.w - 4; i += 18) box('#b8e1f5', pf.x + i, pf.y + 9, 3, 6);
    }
    for (const ob of obstacles) if (ob.kind !== 'gap') drawObstacle(ob);
    if (boss) drawBoss();

    for (const bn of bananas) {
      box('rgba(255, 217, 74, 0.22)', bn.x + 2, bn.y + 2, 14, 14);
      drawSprite(SPR_BANANA, bn.x, bn.y, 2);
    }
    for (const pw of powers) drawPower(pw);

    drawPlayer();
    for (const p of particles) box(p.color, p.x, p.y, p.size, p.size);
    drawWeather();
    for (const pp of popups) text(pp.text, pp.x, pp.y, pp.color);
    ctx.restore();

    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < hearts ? 1 : 0.22;
      drawSprite(SPR_HEART, 8 + i * 22, 8, 2);
    }
    ctx.globalAlpha = 1;
    let barY = 30;
    for (const [key, left] of Object.entries(fx)) {
      if (left <= 0) continue;
      box('#091322', 8, barY, 62, 6);
      box(POWERS[key].color, 9, barY + 1, snap(60 * (left / POWERS[key].time)), 4);
      barY += 9;
    }
    // fever meter
    box('#091322', 180, 10, 76, 10);
    const fill = fever.time > 0 ? fever.time / 7 : fever.meter / 100;
    box(fever.time > 0 && Math.floor(elapsed * 8) % 2 ? '#ffffff' : '#f2852c', 182, 12, snap(72 * fill), 6);
    text('FEVER', 196, 29, '#fff8eb', 7);
    if (boss && boss.time > 0) {
      text('SURVIVE ' + Math.ceil(boss.time), W / 2 - 40, 44, '#ff8a8a', 8);
      for (let i = 0; i < 3; i++) {
        box('#091322', W / 2 - 24 + i * 16, 50, 12, 7);
        box(i < 3 - boss.hits ? '#d94545' : '#4c5775', W / 2 - 22 + i * 16, 52, 8, 3);
      }
    }
    if (bannerTime > 0) {
      const name = WORLDS[worldIndex].name;
      ctx.globalAlpha = Math.min(1, bannerTime * 2);
      box('rgba(9,19,34,0.8)', 0, 97, W, 24);
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      text(name, (W - ctx.measureText(name).width) / 2, 113, '#ffd94a');
      ctx.globalAlpha = 1;
    }
  }

  // ---------- Simulation ----------
  function nextWorld() {
    prevWorld = worldIndex;
    worldIndex = (worldIndex + 1) % WORLDS.length;
    worldCount += 1; worldAge = 0; worldScore = 0; fade = 1; bannerTime = 2.2;
    progress('worlds', worldCount, true);
    sfx('windChime');
  }

  function overGap() {
    const cx = player.x + 18;
    return obstacles.some((o) => o.kind === 'gap' && cx > o.x + 3 && cx < o.x + o.w - 3);
  }

  function land(y) {
    const wasInAir = !player.grounded;
    player.y = y; player.vy = 0; player.jumps = 0; player.grounded = true;
    player.coyote = 0.09; player.spinAngle = 0;
    if (wasInAir) {
      player.squashX = 1.18; player.squashY = 0.84;
      spawnParticles(player.x + 16, y + 38, 5, ['#ffffff', '#c2e3f2'], 45, 35);
      if (player.diving) { player.diving = false; startSlide(); shakeTime = 0.12; }
    }
  }

  function movePlayer(dt, mult) {
    player.drop = Math.max(0, player.drop - dt);
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.jumpBuffer > 0) performJump();

    if (player.sliding > 0) {
      player.slideAge += dt;
      player.sliding -= dt;
      // holding the button keeps sliding, up to a limit
      if (slideHeld && player.slideAge < 1.3) player.sliding = Math.max(player.sliding, 0.05);
      // never stand up into the icicles
      const blocked = obstacles.some((o) => o.kind === 'icicles' && o.x < player.x + player.w - 6 && o.x + o.w > player.x + 11);
      if (blocked && player.grounded) player.sliding = Math.max(player.sliding, 0.05);
    }

    if (fx.sleigh > 0) {
      const target = jumpHeld ? -130 : slideHeld ? 160 : 45;
      player.vy += (target - player.vy) * Math.min(1, dt * 8);
      player.y = Math.max(44, Math.min(floorY - 8, player.y + player.vy * dt));
      player.grounded = false; player.jumps = 1;
    } else {
      const prevFeet = player.y + player.h;
      player.vy += GRAVITY * dt;
      player.y += player.vy * dt;
      const feet = player.y + player.h;
      const ledge = player.drop <= 0 && player.vy >= 0 && platforms.find((p) =>
        player.x + 24 > p.x && player.x + 12 < p.x + p.w && prevFeet <= p.y + 1 && feet >= p.y);
      if (ledge) land(ledge.y - player.h);
      else if (player.vy >= 0 && player.y >= floorY && player.y < floorY + 10 && !overGap()) land(floorY);
      else {
        player.grounded = false;
        player.coyote = Math.max(0, player.coyote - dt);
        if (player.coyote <= 0 && player.jumps === 0) player.jumps = 1; // walked off an edge
        if (player.coyote <= 0) player.sliding = 0;
      }
      if (player.spinAngle > 0 && !player.grounded) {
        player.spinAngle += dt * 16;
        if (player.spinAngle >= Math.PI * 2) player.spinAngle = 0;
      }
    }

    if (player.grounded) {
      player.runTimer += dt * (8.5 * mult);
      if (Math.random() < (player.sliding > 0 ? 40 : 15) * dt) spawnParticles(player.x + 10, player.y + 38, 1, ['#ffffff'], 18, 22);
    }

    // fell into a gap
    if (player.y > floorY + 16) {
      const safe = fx.star > 0 || invuln > 0;
      if (!safe && loseHeart()) return;
      player.y = floorY - 30; player.vy = -260; player.jumps = 1; player.diving = false;
      invuln = Math.max(invuln, 1.4);
    }
  }

  function update(dt) {
    if (hitstop > 0) { hitstop -= dt; return; }
    elapsed += dt;
    invuln = Math.max(0, invuln - dt);
    bannerTime = Math.max(0, bannerTime - dt);
    fade = Math.max(0, fade - dt / 1.6);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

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

    const hadSleigh = fx.sleigh > 0;
    for (const key of Object.keys(fx)) fx[key] = Math.max(0, fx[key] - dt);
    if (hadSleigh && fx.sleigh === 0) invuln = 1.6; // soft landing
    fever.time = Math.max(0, fever.time - dt);

    const base = Math.min(SPEED_MAX, SPEED0 + elapsed * 2.6);
    const slowed = fx.slow > 0 ? 0.68 : 1;
    speed = base * slowed;
    const sdt = dt * slowed; // spawn clocks follow the track, so spacing survives slow-mo
    const mult = base / SPEED0;
    scroll += speed * dt;
    if (speedEl) speedEl.textContent = `${(speed / SPEED0).toFixed(1)}x`;

    // Do not rotate the regular worlds while a boss arena is active.
    if (bossWorldIndex === null) {
      worldAge += dt;
      if (worldAge >= WORLD_TIME || worldScore >= WORLD_SCORE) nextWorld();
    }

    const nextMilestone = Math.floor((mult - 1) / 0.5) + 1;
    if (nextMilestone > speedMilestone) {
      speedMilestone = nextMilestone;
      addPopup(player.x + 12, player.y - 8, 'SPEED UP!', '#ffd94a');
      sfx('pxSpeedUp');
    }

    const activeWorld = bossWorldIndex !== null ? WORLDS[bossWorldIndex] : WORLDS[worldIndex];
    const windy = activeWorld.weather === 'blizzard' ? 4 : 1;
    for (const f of snow) {
      f.x += (f.vx * windy - speed * 0.25) * dt; f.y += f.vy * dt;
      if (f.y > GROUND_Y) { f.y = -2; f.x = Math.random() * W; }
      if (f.x < 0) f.x += W;
    }
    if (mult >= 1.35 && Math.random() < 21 * dt) {
      speedLines.push({ x: W + 10, y: 18 + Math.random() * (GROUND_Y - 26), len: 16 + Math.random() * 24, alpha: 0.22 + Math.random() * 0.22 });
    }
    for (let i = speedLines.length - 1; i >= 0; i--) {
      speedLines[i].x -= speed * 2.1 * dt;
      if (speedLines[i].x < -40) speedLines.splice(i, 1);
    }
    if ((mult >= 1.55 || player.jumps === 2 || fever.time > 0) && Math.floor(elapsed * 30) % 2 === 0) {
      trails.push({ x: player.x, y: player.y, sprite: playerSprite(), alpha: 0.7 });
    }

    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);
    movePlayer(dt, mult);
    if (player.crashed) return;

    // track: a boss fight replaces the normal obstacles
    if (!boss && score >= nextBossScore) { startBoss(); }
    if (boss) {
      updateBoss(dt);
      spawnTimer = 1.2;
    } else {
      spawnTimer -= sdt;
      if (spawnTimer <= 0) {
        const extra = spawnObstacle();
        const minGap = Math.max(0.82, 1.32 - (mult - 1) * 0.34);
        spawnTimer = minGap + Math.random() * 0.55 + extra;
      }
    }

    powerTimer -= dt;
    if (powerTimer <= 0) { spawnPower(); powerTimer = 9 + Math.random() * 5; }
    bananaTimer -= sdt;
    if (bananaTimer <= 0) {
      addBanana(W + 24, Math.random() > 0.45 ? GROUND_Y - 78 : GROUND_Y - 46);
      bananaTimer = 2.2 + Math.random() * 2;
    }
    if (fever.time > 0) {
      rainTimer -= dt;
      if (rainTimer <= 0) { addBanana(W + 8, 110 + Math.sin(elapsed * 4) * 34 + 30); rainTimer = 0.18; }
    }

    for (let i = powers.length - 1; i >= 0; i--) {
      const pw = powers[i];
      pw.x -= speed * dt;
      const top = player.y + (player.sliding > 0 ? 22 : 0);
      if (player.x + 6 < pw.x + 20 && player.x + player.w > pw.x && top < pw.y + 20 && player.y + player.h > pw.y) {
        powers.splice(i, 1);
        takePower(pw);
      } else if (pw.x < -30) powers.splice(i, 1);
    }

    for (let i = platforms.length - 1; i >= 0; i--) {
      platforms[i].x -= speed * dt;
      if (platforms[i].x + platforms[i].w < -10) platforms.splice(i, 1);
    }

    const px1 = player.x + 11, px2 = player.x + player.w - 6;
    const py1 = player.y + (player.sliding > 0 ? 24 : 8), py2 = player.y + player.h - 4;
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * (ob.kind === 'ball' ? ob.rate || 1.25 : 1) * dt;
      if (ob.shot === 'nut') ob.y = GROUND_Y - 16 - Math.abs(Math.sin((ob.x - player.x) / 46 + ob.phase)) * 34;
      if (ob.kind === 'fly') ob.y = GROUND_Y - 66 + Math.sin(elapsed * 5) * 2;

      const ox1 = ob.x + ob.padX, oy1 = ob.y + ob.padY, ox2 = ob.x + ob.w - ob.padX;
      const oy2 = ob.y + ob.h - (ob.kind === 'fly' ? ob.padY : 0);

      if (ob.shot === 'gift') {
        if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
          obstacles.splice(i, 1);
          if (boss && boss.time > 0) boss.returns.push({ x: ob.x, y: ob.y });
          sfx('pxBanana');
        } else if (ob.x < -30) obstacles.splice(i, 1);
        continue;
      }

      if (ob.kind === 'spring') {
        if (px1 < ox2 && px2 > ox1 && player.y + player.h >= ob.y && player.vy >= 0 && fx.sleigh <= 0) {
          player.vy = -420; player.jumps = 1; player.grounded = false; player.coyote = 0;
          player.sliding = 0; player.diving = false; player.spinAngle = 0.01;
          addPopup(player.x, player.y - 6, 'BOING!', '#ff8a8a');
          sfx('pxDoubleJump');
        }
      } else if (ob.kind !== 'gap') {
        const overlapX = px1 < ox2 && px2 > ox1;
        const hit = overlapX && py1 < oy2 && py2 > oy1;
        if (overlapX && !hit) ob.clear = Math.min(ob.clear, py2 <= oy1 ? oy1 - py2 : py1 - oy2);
        if (hit) {
          const stomping = ob.stomp && !(ob.shot === 'nut' && ob.y < GROUND_Y - 30) && player.vy > 40 && py2 - oy1 < 14 && fx.sleigh <= 0;
          if (stomping) {
            obstacles.splice(i, 1);
            player.vy = -250; player.jumps = 1; player.diving = false; player.spinAngle = 0;
            spawnParticles(ob.x + ob.w / 2, ob.y + 6, 14, ['#ffffff', '#b8e1f5', '#ffd94a'], 100, 110);
            addPopup(ob.x, ob.y - 4, 'STOMP +' + addScore(3), '#7be0a0');
            sfx('pxBanana');
            addFever(12);
            progress('stomps');
            continue;
          }
          if (invuln <= 0 && fx.sleigh <= 0) {
            if (takeHit(i)) return;
            continue;
          }
          ob.clear = -1; // passed through while protected: no reward for a close call
        }
      }

      if (!ob.passed && ob.x + ob.w < player.x + 6) {
        ob.passed = true;
        if (ob.kind !== 'spring') {
          const close = ob.kind !== 'icicles' && ob.clear >= 0 && ob.clear < 7 && invuln <= 0;
          const got = addScore(close ? 3 : 1);
          addPopup(player.x + 14, player.y - 4, close ? 'CLOSE! +' + got : '+' + got, close ? '#ffd94a' : '#bdf4ff');
          if (close) { addFever(10); progress('close'); } else sfx('chime');
        }
      }
      if (ob.x + ob.w < -20) obstacles.splice(i, 1);
    }

    const pulling = fx.magnet > 0 || fever.time > 0;
    for (let i = bananas.length - 1; i >= 0; i--) {
      const bn = bananas[i];
      bn.x -= speed * dt;
      if (pulling && bn.x < player.x + 130) {
        const pull = Math.min(1, dt * 9);
        bn.x += (player.x + 8 - bn.x) * pull;
        bn.baseY += (player.y + 12 - bn.baseY) * pull;
      }
      bn.y = bn.baseY + Math.sin(elapsed * 6 + bn.phase) * 4;
      const top = player.y + (player.sliding > 0 ? 22 : 4);
      if (player.x + 8 < bn.x + bn.w && player.x + player.w - 4 > bn.x && top < bn.y + bn.h && player.y + player.h > bn.y) {
        bananas.splice(i, 1);
        combo += 1; bananaCount += 1; save.bananas += 1;
        const got = addScore(Math.min(3, combo));
        addPopup(bn.x, bn.y - 6, combo > 1 ? '+' + got + ' COMBO' : '+' + got, '#ffd94a');
        spawnParticles(bn.x + 8, bn.y + 8, 9, ['#ffd94a', '#ffffff', '#e0a619'], 65, 65);
        sfx('pxBanana');
        addFever(7);
        progress('bananas');
        continue;
      }
      if (bn.x < -30) { combo = 0; bananas.splice(i, 1); }
    }
  }

  function frameLoop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts - 16;
    const rawDt = (ts - lastTime) / 1000;
    lastTime = ts;
    if (!paused) {
      accumulator += Math.min(0.05, Math.max(0, rawDt));
      while (accumulator >= STEP) {
        update(STEP);
        accumulator -= STEP;
      }
    }
    render();
    rafId = requestAnimationFrame(frameLoop);
  }

  function drawPreview() {
    resetGame();
    bannerTime = 0;
    hazard('tree', { x: 250 });
    addBanana(165, GROUND_Y - 64);
    render();
  }

  function stopGame() {
    running = false;
    paused = false;
    runId += 1;
    if (rafId) cancelAnimationFrame(rafId);
    persist();
  }

  // ---------- Events ----------
  openBtn.addEventListener('click', () => {
    stopGame();
    modal.classList.add('open');
    drawPreview();
    showOverlay('menu', 'STH PIXEL PARKOUR',
      '<span class="pk-line">Tap: jump, tap again: flip. SLIDE: duck / dive. Land on snowmen to stomp!</span>' + missionRows(),
      'START GAME');
  });

  closeBtn.addEventListener('click', () => {
    stopGame();
    modal.classList.remove('open');
  });

  pauseBtn.addEventListener('click', () => { pauseBtn.blur(); setPaused(!paused); });

  hatBtn.addEventListener('click', () => {
    do { save.hat = (save.hat + 1) % HATS.length; } while (HATS[save.hat].need > save.bananas);
    persist();
    updateHatButton();
    drawPreview();
  });

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startBtn.blur();
    if (paused) { setPaused(false); return; }
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (rafId) cancelAnimationFrame(rafId);
    resetGame();
    overlay.classList.add('hidden');
    running = true;
    lastTime = 0;
    rafId = requestAnimationFrame(frameLoop);
  });

  const isButton = (target) => Boolean(target && target.closest && target.closest('button'));
  const releaseJump = () => { jumpHeld = false; };
  const releaseSlide = () => { slideHeld = false; };

  function bindPad(el, press, release) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindPad(slideBtn, requestSlide, releaseSlide);
  bindPad(jumpBtn, requestJump, releaseJump);

  modal.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  modal.addEventListener('touchstart', (e) => {
    if (!active() || isButton(e.target)) return;
    e.preventDefault();
    lastTouchTime = Date.now();
    requestJump();
  }, { passive: false });
  modal.addEventListener('touchend', (e) => {
    if (!running || isButton(e.target)) return;
    e.preventDefault();
    releaseJump();
  }, { passive: false });
  modal.addEventListener('touchcancel', releaseJump);
  modal.addEventListener('mousedown', (e) => {
    if (isButton(e.target) || Date.now() - lastTouchTime < 500) return;
    requestJump();
  });
  window.addEventListener('mouseup', releaseJump);
  modal.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
  const SLIDE_KEYS = ['ArrowDown', 'KeyS'];
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open') || !running) return;
    if (JUMP_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) requestJump();
    } else if (SLIDE_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) requestSlide();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      setPaused(!paused);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (JUMP_KEYS.includes(e.code)) releaseJump();
    else if (SLIDE_KEYS.includes(e.code)) releaseSlide();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
  window.addEventListener('blur', () => { releaseJump(); releaseSlide(); });
})();
