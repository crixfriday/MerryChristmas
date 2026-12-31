/* ==========================================================
   MONKEY CRUSH — 60fps Candy Crush–Grade Canvas2D Engine
   Decoupled displayGrid choreography with:
     - True drag-follow, smooth swap slides & invalid elastic bump-back
     - Pre-pop anticipation, swell-pop, special-forge converge tweens
     - Dual striped laser comets, wrapped double-boom, color lightning
     - Parabolic rubber duck flight, gravity fall + velocity stretch +
       column wave stagger + elastic landing squash
     - Swirl shuffle, snip scissor flash, Sugar Crush golden move arcs
     - World-matched ambient particles & adaptive background music
   ========================================================== */
(function () {
  const Levels = window.STHMatchLevels;
  const Engine = window.STHMatchEngine;
  const Art = window.STHMatchArt;
  const Audio = window.STHMatchAudio;
  const Pixel = window.STHPixelMonkey;
  const PixelCEO = window.STHPixelCEO;

  // Guard against transient Safari/mobile script-load drops (e.g. stale cache or interrupted fetch)
  if (!Levels || !Engine || !Array.isArray(Engine.TILE_META) || !Art || !Audio) {
    const missing = [];
    if (!Levels) missing.push('js/match-levels.js');
    if (!Engine || !Array.isArray(Engine.TILE_META)) missing.push('js/match-engine.js');
    if (!Art) missing.push('js/match-art.js');
    if (!Audio) missing.push('js/match-audio.js');
    if (!window.__mcRetriedBoot && missing.length) {
      window.__mcRetriedBoot = true;
      const stamp = Date.now();
      let left = missing.length;
      const onDone = () => {
        left -= 1;
        if (left > 0) return;
        const s = document.createElement('script');
        s.src = 'js/match.js?v=24&retry=' + stamp;
        document.body.appendChild(s);
      };
      missing.forEach((src) => {
        const s = document.createElement('script');
        s.src = src + '?retry=' + stamp;
        s.onload = onDone;
        s.onerror = onDone;
        document.body.appendChild(s);
      });
    } else {
      document.documentElement.classList.remove('mc-preload-active');
      const ls = document.getElementById('mc-loading-screen');
      if (ls) ls.hidden = true;
    }
    return;
  }

  const SaveLib = window.STHMatchSave;
  const DEV_MODE_KEY = 'sth_mc_dev_mode';
  const DEV_MODE = (() => {
    try { return sessionStorage.getItem(DEV_MODE_KEY) === '1'; } catch (_) { return false; }
  })();

  const SAVE_KEY = 'sth_monkey_crush_v1';
  const DEFAULT_SAVE = SaveLib ? SaveLib.createDefaultSave(Levels.TOTAL_LEVELS) : {
    schemaVersion: 2,
    unlockedLevel: 1,
    maxLevelSeen: Levels.TOTAL_LEVELS,
    stars: {},
    best: {},
    boosters: { snip: 3, swap: 2, blow: 2, zap: 2 },
    coins: 100,
    preBoosters: { preStriped: 1, preWrapped: 1, preColor: 0 },
    streak: 0,
    lastSpinDate: '',
    claimedRewards: {},
    unlockedPostcards: [],
    updatedAtMs: 0
  };

  function makeDevSave() {
    return {
      schemaVersion: SaveLib ? SaveLib.SCHEMA_VERSION : 2,
      unlockedLevel: Levels.TOTAL_LEVELS,
      maxLevelSeen: Levels.TOTAL_LEVELS,
      stars: {},
      best: {},
      boosters: { snip: 999, swap: 999, blow: 999, zap: 999 },
      coins: 99999,
      preBoosters: { preStriped: 999, preWrapped: 999, preColor: 999 },
      streak: 3,
      lastSpinDate: '',
      claimedRewards: {},
      unlockedPostcards: Levels.WORLDS.map(w => w.id),
      updatedAtMs: 0
    };
  }

  function loadSave() {
    if (DEV_MODE) return makeDevSave();
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (SaveLib) return SaveLib.migrateSave(raw, Levels.TOTAL_LEVELS);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_SAVE));
      return {
        ...DEFAULT_SAVE,
        ...raw,
        unlockedLevel: Math.max(1, Number(raw.unlockedLevel) || 1),
        boosters: { ...DEFAULT_SAVE.boosters, ...(raw.boosters || {}) },
        preBoosters: { ...DEFAULT_SAVE.preBoosters, ...(raw.preBoosters || {}) }
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_SAVE));
    }
  }

  let save = loadSave();
  function persistSave() {
    if (DEV_MODE) return;
    save.updatedAtMs = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {}
    if (window.STHCloudSave && typeof window.STHCloudSave.scheduleSave === 'function') {
      window.STHCloudSave.scheduleSave(save);
    }
  }

  function effectiveUnlockedLevel() {
    return DEV_MODE ? Levels.TOTAL_LEVELS : save.unlockedLevel;
  }

  function totalStars() {
    return Object.values(save.stars).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getStreakBonusSpecials(streak) {
    if (streak >= 3) return ['wrapped', 'color'];
    if (streak === 2) return ['striped', 'duck'];
    if (streak === 1) return ['striped'];
    return [];
  }

  function getStreakBonusLabel(streak) {
    if (streak >= 3) return 'Monkey Crown (3+): +1 Wrapped & +1 Disco Bomb';
    if (streak === 2) return 'Win Streak 2: +1 Striped & +1 Rubber Duck';
    if (streak === 1) return 'Win Streak 1: +1 Striped Ribbon';
    return '';
  }

  function hasUnlockedPostcard(world) {
    return save.unlockedPostcards.includes(world.id) || save.unlockedLevel > world.end || (save.stars[world.end] || 0) > 0;
  }

  function getActivePerks() {
    const perks = {
      unlockedIds: [],
      bonusMoves: 0,
      scoreMult: 1.0,
      comboMult: 1.0,
      bonusCoins: 0,
      hintDelay: 4.2,
      hasTopper: false
    };
    for (const w of Levels.WORLDS) {
      if (!hasUnlockedPostcard(w)) continue;
      perks.unlockedIds.push(w.id);
      const pk = w.ornament?.perkKey;
      if (pk === 'score10') perks.scoreMult += 0.10;
      else if (pk === 'moves1') perks.bonusMoves += 1;
      else if (pk === 'combo20') perks.comboMult += 0.20;
      else if (pk === 'coins15') perks.bonusCoins += 15;
      else if (pk === 'hintFast') { perks.hintDelay = 2.6; perks.bonusMoves += 1; }
      else if (pk === 'score25') { perks.scoreMult += 0.25; perks.hasTopper = true; }
    }
    return perks;
  }

  // Easing functions for Candy Crush tactile game feel
  const easeInQuad = t => t * t;
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // DOM References
  const bgImg = document.getElementById('mc-bg-img');
  const worldFxCanvas = document.getElementById('mc-world-fx');
  const worldFxCtx = worldFxCanvas ? worldFxCanvas.getContext('2d') : null;
  const loadScreen = document.getElementById('mc-loading-screen');
  const loadBar = document.getElementById('mc-load-bar');
  const loadPct = document.getElementById('mc-load-pct');
  const loadStatus = document.getElementById('mc-load-status');
  const loadMonkey = document.getElementById('mc-load-monkey');
  const titleScreen = document.getElementById('mc-title-screen');
  const mapScreen = document.getElementById('mc-map-screen');
  const mapStars = document.getElementById('mc-map-stars');
  const sagaScroll = document.getElementById('mc-saga-scroll');
  const sagaWrap = document.getElementById('mc-saga-canvas-wrap');
  const worldJumpsEl = document.getElementById('mc-world-jumps');
  const playShell = document.getElementById('mc-play-shell');
  const boardWrap = document.getElementById('mc-board-wrap');
  const canvas = document.getElementById('mc-canvas');
  const ctx = canvas.getContext('2d');
  const introBanner = document.getElementById('mc-intro-banner');
  const bannerLvl = document.getElementById('mc-banner-lvl');
  const bannerName = document.getElementById('mc-banner-name');
  const hudLevel = document.getElementById('mc-hud-level');
  const hudWorld = document.getElementById('mc-hud-world');
  const hudMoves = document.getElementById('mc-hud-moves');
  const movesKicker = document.getElementById('mc-moves-kicker');
  const timerWrap = document.getElementById('mc-timer-wrap');
  const hudTimer = document.getElementById('mc-hud-timer');
  const bossMeter = document.getElementById('mc-boss-meter');
  const bossMeterVal = document.getElementById('mc-boss-meter-val');
  const hudScore = document.getElementById('mc-hud-score');
  const hudStarFill = document.getElementById('mc-star-fill');
  const hudGoals = document.getElementById('mc-goals');
  const hudTip = document.getElementById('mc-tip');
  const comboBadge = document.getElementById('mc-combo-badge');
  const mascotImg = document.getElementById('mc-mascot-img');
  const mascotLine = document.getElementById('mc-mascot-line');
  const muteBtn = document.getElementById('mc-mute-btn');
  const musicBtn = document.getElementById('mc-music-btn');
  const titleMuteBtn = document.getElementById('mc-title-mute-btn');
  const titleMusicBtn = document.getElementById('mc-title-music-btn');
  const playLabel = document.getElementById('mc-play-label');
  const boosterSnip = document.getElementById('mc-boost-snip');
  const boosterSwap = document.getElementById('mc-boost-swap');
  const boosterBlow = document.getElementById('mc-boost-blow');
  const boosterZap = document.getElementById('mc-boost-zap');
  const boostCountSnip = document.getElementById('mc-count-snip');
  const boostCountSwap = document.getElementById('mc-count-swap');
  const boostCountBlow = document.getElementById('mc-count-blow');
  const boostCountZap = document.getElementById('mc-count-zap');
  const biconSnip = document.getElementById('mc-bicon-snip');
  const biconSwap = document.getElementById('mc-bicon-swap');
  const biconBlow = document.getElementById('mc-bicon-blow');
  const biconZap = document.getElementById('mc-bicon-zap');
  const boostHint = document.getElementById('mc-boost-hint');

  const pauseModal = document.getElementById('mc-pause-modal');
  const winModal = document.getElementById('mc-win-modal');
  const winStarsEl = document.getElementById('mc-win-stars');
  const winTitle = document.getElementById('mc-win-title');
  const winScore = document.getElementById('mc-win-score');
  const winBest = document.getElementById('mc-win-best');
  const winMoves = document.getElementById('mc-win-moves');
  const winMascot = document.getElementById('mc-win-mascot');
  const winReward = document.getElementById('mc-win-reward');
  const winNextBtn = document.getElementById('mc-win-next');

  const loseModal = document.getElementById('mc-lose-modal');
  const loseTitle = document.getElementById('mc-lose-title');
  const loseScore = document.getElementById('mc-lose-score');
  const loseGoalText = document.getElementById('mc-lose-goal');
  const loseMascot = document.getElementById('mc-lose-mascot');
  const loseCeoTag = document.querySelector('.mc-lose-ceo-tag');

  const guideModal = document.getElementById('mc-guide-modal');
  const guideBody = document.getElementById('mc-guide-body');
  const titleLegend = document.getElementById('mc-title-legend');
  const titleStars = document.getElementById('mc-title-stars');
  const titleCoins = document.getElementById('mc-title-coins');
  const titleCoinsBtn = document.getElementById('mc-title-coins-btn');
  const titleStreak = document.getElementById('mc-title-streak');
  const titleStreakVal = document.getElementById('mc-title-streak-val');
  const titlePixelLeft = document.getElementById('mc-title-pixel-left');
  const titlePixelRight = document.getElementById('mc-title-pixel-right');
  const wheelBtn = document.getElementById('mc-wheel-btn');
  const wheelDot = document.getElementById('mc-wheel-dot');
  const shopBtn = document.getElementById('mc-shop-btn');
  const albumBtn = document.getElementById('mc-album-btn');
  const mapWheelBtn = document.getElementById('mc-map-wheel-btn');
  const hudPixel = document.getElementById('mc-hud-pixel');
  const ceoBtn = document.getElementById('mc-ceo-btn');
  const ceoSprite = document.getElementById('mc-ceo-sprite');
  const ceoBubble = document.getElementById('mc-ceo-bubble');
  const loseCeoEl = document.getElementById('mc-lose-ceo');
  const fxCanvas = document.getElementById('mc-fx-overlay');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const streakHud = document.getElementById('mc-streak-hud');
  const streakHudVal = document.getElementById('mc-streak-hud-val');
  const winCoins = document.getElementById('mc-win-coins');
  const trackBtn = document.getElementById('mc-track-btn');
  const trackLabel = document.getElementById('mc-track-label');
  const pauseTrackBtn = document.getElementById('mc-pause-track-btn');
  const pauseTrackLabel = document.getElementById('mc-pause-track-label');

  // Shared 1.8px-stroke inline SVG icon helpers (zero emojis as UI icons)
  const SVG_STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6 6.8 19.4l1-5.9-4.3-4.1 5.9-.8L12 3.2z" fill="currentColor"/></svg>`;
  const SVG_GIFT = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 9h19M12 9v11M12 9c-1.8 0-3.5-1.2-3.5-2.6S9.8 4 12 6.8M12 9c1.8 0 3.5-1.2 3.5-2.6S14.2 4 12 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const SVG_LOCK_SM = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor"/></svg>`;
  const SVG_SUDS_SM = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="3" fill="rgba(126,221,247,0.34)" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="6" r="1.4" fill="currentColor"/></svg>`;
  const SVG_FOAM_SM = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="5.5" cy="9.5" r="3" fill="currentColor"/><circle cx="10.5" cy="9.5" r="3" fill="currentColor"/><circle cx="8" cy="6.2" r="3" fill="currentColor"/></svg>`;

  const jukeboxModal = document.getElementById('mc-jukebox-modal');
  const jukeboxList = document.getElementById('mc-jukebox-list');
  const jukeboxClose = document.getElementById('mc-jukebox-close');
  const jukeboxNext = document.getElementById('mc-jukebox-next');
  const jukeboxDone = document.getElementById('mc-jukebox-done');

  function updateTrackLabel() {
    if (!Audio.getTrackInfo) return;
    const info = Audio.getTrackInfo();
    const txt = `${info.title} · ${info.composer}`;
    if (trackLabel) trackLabel.textContent = txt;
    if (pauseTrackLabel) pauseTrackLabel.textContent = txt;
    if (jukeboxModal && !jukeboxModal.hidden) renderJukeboxList();
  }

  function renderJukeboxList() {
    if (!jukeboxList || !Audio.getAllTracks) return;
    const cur = Audio.getTrackInfo ? Audio.getTrackInfo().key : '';
    const tracks = Audio.getAllTracks();
    jukeboxList.innerHTML = tracks.map((t, i) => {
      const active = t.key === cur;
      return `
        <button type="button" class="mc-jk-row ${active ? 'active' : ''}" data-track-key="${t.key}">
          <span class="mc-jk-num">${active ? '♪' : String(i + 1).padStart(2, '0')}</span>
          <span class="mc-jk-meta">
            <strong>${t.title}</strong>
            <span>${t.composer}</span>
          </span>
          <span class="mc-jk-tag">${active ? 'Playing' : 'Play'}</span>
        </button>`;
    }).join('');
    jukeboxList.querySelectorAll('.mc-jk-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-track-key');
        Audio.unlock();
        if (Audio.playTrack) Audio.playTrack(key);
        else Audio.setMusic(key);
        Audio.play('select');
        updateTrackLabel();
        updateMuteUI();
      });
    });
  }

  function openJukeboxModal() {
    if (!jukeboxModal) return;
    renderJukeboxList();
    jukeboxModal.hidden = false;
    requestAnimationFrame(() => {
      const active = jukeboxList && jukeboxList.querySelector('.mc-jk-row.active');
      if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  // New Feature Modals
  const preLevelModal = document.getElementById('mc-prelevel-modal');
  const plPixel = document.getElementById('mc-pl-pixel');
  const plWorld = document.getElementById('mc-pl-world');
  const plTitle = document.getElementById('mc-pl-title');
  const plName = document.getElementById('mc-pl-name');
  const plGoals = document.getElementById('mc-pl-goals');
  const plReward = document.getElementById('mc-pl-reward');
  const plStreak = document.getElementById('mc-pl-streak');
  const plStartBtn = document.getElementById('mc-pl-start');
  const preStripedBtn = document.getElementById('mc-pre-striped');
  const preWrappedBtn = document.getElementById('mc-pre-wrapped');
  const preColorBtn = document.getElementById('mc-pre-color');
  const preImgStriped = document.getElementById('mc-pre-img-striped');
  const preImgWrapped = document.getElementById('mc-pre-img-wrapped');
  const preImgColor = document.getElementById('mc-pre-img-color');
  const preCntStriped = document.getElementById('mc-pre-cnt-striped');
  const preCntWrapped = document.getElementById('mc-pre-cnt-wrapped');
  const preCntColor = document.getElementById('mc-pre-cnt-color');

  const wheelModal = document.getElementById('mc-wheel-modal');
  const wheelSub = document.getElementById('mc-wheel-sub');
  const wheelCanvas = document.getElementById('mc-wheel-canvas');
  const wheelCtx = wheelCanvas ? wheelCanvas.getContext('2d') : null;
  const wheelResult = document.getElementById('mc-wheel-result');
  const wheelSpinBtn = document.getElementById('mc-wheel-spin');

  const shopModal = document.getElementById('mc-shop-modal');
  const shopCoins = document.getElementById('mc-shop-coins');
  const shopGrid = document.getElementById('mc-shop-grid');

  const mapTreeBtn = document.getElementById('mc-map-tree-btn');
  const albumModal = document.getElementById('mc-album-modal');
  const treeOrnamentsEl = document.getElementById('mc-tree-ornaments');
  const treeDetailEl = document.getElementById('mc-tree-detail');
  const treeStripEl = document.getElementById('mc-tree-strip');
  const treeProgressEl = document.getElementById('mc-tree-progress');
  let selectedOrnamentId = 0;

  const titleFloatCanvas = document.getElementById('mc-title-float');
  const titleFloatCtx = titleFloatCanvas ? titleFloatCanvas.getContext('2d') : null;

  let hudPixelImg = null;
  let hudPixelMood = 'idle';
  let plPixelImg = null;
  let ceoImg = null;
  let loseCeoImg = null;
  let hudPixelRevertTimer = null;
  let ceoRevertTimer = null;
  let ceoBubbleTimer = null;
  let ceoTapCount = 0;
  let ceoGiftGiven = false;
  let ceoGiftCount = 0;
  let ceoLastMockMove = -1;
  let ceoLastIdleBanter = 0;
  let ceoLastBombWarnMove = -1;
  let ceoLastTimedWarn = false;
  let lastTimeWarnSec = -1;
  let activeWorldFx = 'jungle';
  let loadingState = { done: false, pct: 0, status: 'Idle' };
  let ceoMood = 'idle';
  let ceoPos = { x: 0, y: 0 };
  let ceoHasMoved = false;
  let ceoIsPicked = false;
  let ceoDrag = null;
  let ceoTilt = 0;
  let ceoTiltTimer = null;
  let ceoJustDragged = false;
  let preLevelTargetId = 1;
  let preSelected = { preStriped: false, preWrapped: false, preColor: false };
  let wheelAngle = 0;
  let wheelSpinning = false;

  // Game State
  let mode = 'title'; // 'title' | 'map' | 'playing' | 'paused' | 'gameover'
  let state = null;
  let displayGrid = null; // Decoupled visual grid so animations never teleport!
  let displayScore = 0;
  let displayMoves = 0;
  let displayObjectives = [];
  let currentLevelId = 1;
  let currentWorldId = 0;
  let selected = null;
  let kbdCursor = { r: 0, c: 0 };
  let kbdActive = false;
  let activeBooster = null;
  let busy = false;
  let idleTimer = 0;
  let hintPair = null;
  let sugarCrushActive = false;

  // Visual board metrics
  let viewW = 500;
  let viewH = 500;
  let dpr = 1;
  let cellSize = 54;
  let boardX = 0;
  let boardY = 0;

  // Animation state
  let animTime = 0;
  let lastTs = 0;
  let hitstop = 0;
  let trauma = 0;
  let anims = [];
  let tileVisuals = new Map(); // uid -> visual state & active tweens
  let swapAnim = null;         // { uidA, uidB, fromA, toA, fromB, toB, t, dur, invalid }
  let popAnims = new Map();    // uid -> { t, dur, targetPos, color }
  let shuffleAnim = null;      // { t, dur }
  let boardFlash = 0;          // subtle gold flash on mega combos
  let trayGlow = 0;            // dynamic golden rim aura responding to combos
  let hoverCell = null;        // hovered board cell for armed booster reticle
  let pointerDrag = null;      // { r, c, startX, startY, dx, dy, fired }
  let mascotRevertTimer = null;
  let animCountDebug = 0;
  let fxEventsDebug = { orb: 0, starburst: 0, frameWave: 0 };

  // Zero-GC Pooled Particle Ring Buffer (240 slots)
  const MAX_PARTICLES = 240;
  const particles = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 4, color: '#fff', shape: 0, rot: 0, vrot: 0, grav: 320
  }));
  let particleIdx = 0;

  function spawnParticle(x, y, vx, vy, size, color, life = 0.55, shape = 0, grav = 320) {
    const p = particles[particleIdx];
    particleIdx = (particleIdx + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x; p.y = y;
    p.vx = vx; p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = life;
    p.maxLife = life;
    p.shape = shape; // 0=circle, 1=star/diamond, 2=ring bubble, 3=ribbon shard
    p.rot = Math.random() * Math.PI * 2;
    p.vrot = (Math.random() - 0.5) * 10;
    p.grav = grav;
  }

  function burstParticles(x, y, color, count = 14, speed = 185, shape = -1) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.72);
      const shp = shape >= 0 ? shape : (i % 3 === 0 ? 1 : (i % 3 === 1 ? 3 : 0));
      spawnParticle(
        x, y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 45,
        3.5 + Math.random() * 5,
        i % 3 === 0 ? '#FFFBE0' : color,
        0.42 + Math.random() * 0.38,
        shp,
        shp === 2 ? -60 : 340
      );
    }
  }

  // World-matched ambient motes drifting across the canvas
  const ambientMotes = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 2 + Math.random() * 4.5,
    spd: 0.02 + Math.random() * 0.045,
    drift: Math.random() * Math.PI * 2,
    alpha: 0.16 + Math.random() * 0.32
  }));

  function spawnFloatingText(text, x, y, color = '#FFE38A', scale = 1, dur = 1.05, sub = false) {
    anims.push({ kind: 'text', text, x, y, color, scale, t: 0, dur, sub });
  }

  function spawnRing(x, y, maxR, color, dur = 0.38, lineW = 6) {
    anims.push({ kind: 'ring', x, y, maxR, color, t: 0, dur, lineW });
  }

  function spawnLaser(r, c, horiz, color) {
    anims.push({ kind: 'laser', r, c, horiz, color, t: 0, dur: 0.34 });
  }

  function spawnBeam(from, targets, color) {
    anims.push({ kind: 'beam', from, targets, color, t: 0, dur: 0.48 });
  }

  function spawnDuckFlight(from, to, color) {
    anims.push({ kind: 'duck', from, to, color, t: 0, dur: 0.56 });
  }

  function spawnSnipFlash(r, c) {
    anims.push({ kind: 'snip', r, c, t: 0, dur: 0.32 });
  }

  function spawnSugarArc(to) {
    anims.push({ kind: 'sugarArc', to, t: 0, dur: 0.3 });
  }

  // ==================== FULL-VIEWPORT FX OVERLAY ENGINE ====================
  // Real screen-space light orbs flying into #mc-star-fill, goal icons,
  // CEO gift arcs, plus celebratory victory confetti & fireworks!
  const fxOrbs = [];
  const fxSparks = [];
  const fxConfetti = [];
  let fxW = 0;
  let fxH = 0;
  let fxDpr = 1;
  let lastStarMask = 0;

  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    fxDpr = Math.min(window.devicePixelRatio || 1, 2);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    fxCanvas.width = Math.round(fxW * fxDpr);
    fxCanvas.height = Math.round(fxH * fxDpr);
  }
  resizeFxCanvas();
  window.addEventListener('resize', resizeFxCanvas);

  function getScoreBarTipViewport() {
    const track = document.querySelector('.mc-star-track');
    if (track) {
      const r = track.getBoundingClientRect();
      if (r.width > 0) {
        const s3 = state ? state.level.stars[2] : 1000;
        const pct = Math.max(0.06, Math.min(0.98, displayScore / Math.max(1, s3)));
        return { x: r.left + r.width * pct, y: r.top + r.height * 0.5 };
      }
    }
    if (hudScore) {
      const r = hudScore.getBoundingClientRect();
      if (r.width > 0) return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    }
    return { x: Math.max(40, fxW * 0.14), y: 64 };
  }

  function spawnFxSparks(x, y, color = '#FFE88A', count = 10, speed = 150) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.8);
      fxSparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 3.4,
        color: i % 2 === 0 ? '#FFFFFF' : color,
        life: 0,
        dur: 0.34 + Math.random() * 0.25
      });
    }
  }

  function spawnConfettiBurst(x, y, count = 42, spread = 320) {
    const cols = ['#FFE46B', '#FF6B85', '#6BE8FF', '#8BFFB6', '#C898FF', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
      const spd = spread * (0.45 + Math.random() * 0.78);
      fxConfetti.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        color: cols[i % cols.length],
        life: 0,
        dur: 1.5 + Math.random() * 1.1
      });
    }
  }

  function pulseScoreBar() {
    if (!hudStarFill) return;
    hudStarFill.classList.remove('mc-bar-surge');
    void hudStarFill.offsetWidth;
    hudStarFill.classList.add('mc-bar-surge');
  }

  function checkStarPopups() {
    if (!state) return;
    const markers = document.querySelectorAll('.mc-star-mark');
    state.level.stars.forEach((target, idx) => {
      const bit = 1 << idx;
      if (displayScore >= target && !(lastStarMask & bit)) {
        lastStarMask |= bit;
        const m = markers[idx];
        if (m) {
          m.classList.remove('mc-star-pop');
          void m.offsetWidth;
          m.classList.add('mc-star-pop');
          const r = m.getBoundingClientRect();
          if (r.width > 0) spawnFxSparks(r.left + r.width / 2, r.top + r.height / 2, '#FFE880', 14, 155);
        }
      }
    });
  }

  function spawnScreenOrb(fromX, fromY, toX, toY, color, dur = 0.54, onHit = null) {
    fxOrbs.push({
      fromX, fromY, toX, toY,
      ctrlX: (fromX + toX) * 0.5 + (Math.random() - 0.5) * 120,
      ctrlY: Math.min(fromY, toY) - 48 - Math.random() * 58,
      color, t: 0, dur, r: 6.2 + Math.random() * 3.0, onHit
    });
  }

  function spawnOrb(fromX, fromY, color, dur = 0.56, scoreBump = 0) {
    // Convert board canvas coords into viewport coords and fly straight INTO the score bar fill tip!
    const rect = canvas.getBoundingClientRect();
    const sx = rect.left + fromX;
    const sy = rect.top + fromY;
    const tip = getScoreBarTipViewport();
    spawnScreenOrb(sx, sy, tip.x, tip.y, color, dur, () => {
      spawnFxSparks(tip.x, tip.y, color, 6, 95);
      pulseScoreBar();
      pulseHudEl(hudScore);
      if (scoreBump > 0 && state) {
        displayScore = Math.min(state.score, displayScore + scoreBump);
        hudScore.textContent = Math.round(displayScore).toLocaleString();
        const s3 = state.level.stars[2];
        if (hudStarFill) hudStarFill.style.width = `${Math.max(0, Math.min(100, (displayScore / s3) * 100))}%`;
        checkStarPopups();
      }
    });
    fxEventsDebug.orb++;
  }

  function spawnStarburstAnim(x, y, maxR, color = '#FFE98A', dur = 0.54) {
    anims.push({ kind: 'starburst', x, y, maxR, color, t: 0, dur, rot: Math.random() * Math.PI });
    fxEventsDebug.starburst++;
  }

  function spawnFrameWave(color = '#FFE68A', dur = 0.52) {
    anims.push({ kind: 'frameWave', color, t: 0, dur });
    fxEventsDebug.frameWave++;
  }

  function updateAndRenderFxOverlay(dt) {
    if (!fxCtx || !fxCanvas) return;
    if (!fxOrbs.length && !fxSparks.length && !fxConfetti.length) {
      fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      fxCtx.clearRect(0, 0, fxW, fxH);
      return;
    }
    fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
    fxCtx.clearRect(0, 0, fxW, fxH);

    // 1. Flying score / goal / CEO gift comet orbs
    for (let i = fxOrbs.length - 1; i >= 0; i--) {
      const o = fxOrbs[i];
      o.t += dt;
      const p = Math.min(1, o.t / o.dur);
      const e = easeInOutCubic(p);
      const inv = 1 - e;
      const ox = inv * inv * o.fromX + 2 * inv * e * o.ctrlX + e * e * o.toX;
      const oy = inv * inv * o.fromY + 2 * inv * e * o.ctrlY + e * e * o.toY;
      // Soft luminous tail dot
      if (Math.random() < 0.72) {
        fxSparks.push({
          x: ox, y: oy,
          vx: (Math.random() - 0.5) * 28,
          vy: (Math.random() - 0.5) * 28,
          r: 2.5 + Math.random() * 2,
          color: o.color,
          life: 0, dur: 0.24
        });
      }
      const g = fxCtx.createRadialGradient(ox, oy, 1, ox, oy, o.r * 2.5);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.4, o.color);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      fxCtx.fillStyle = g;
      fxCtx.beginPath(); fxCtx.arc(ox, oy, o.r * 2.5, 0, Math.PI * 2); fxCtx.fill();
      if (p >= 1) {
        if (o.onHit) o.onHit();
        fxOrbs.splice(i, 1);
      }
    }

    // 2. Crisp glowing sparks
    for (let i = fxSparks.length - 1; i >= 0; i--) {
      const s = fxSparks[i];
      s.life += dt;
      if (s.life >= s.dur) { fxSparks.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      const a = 1 - s.life / s.dur;
      fxCtx.save();
      fxCtx.globalAlpha = a;
      fxCtx.fillStyle = s.color;
      fxCtx.beginPath(); fxCtx.arc(s.x, s.y, s.r * a + 0.8, 0, Math.PI * 2); fxCtx.fill();
      fxCtx.restore();
    }

    // 3. Tumbling victory & gift confetti ribbons
    for (let i = fxConfetti.length - 1; i >= 0; i--) {
      const cf = fxConfetti[i];
      cf.life += dt;
      if (cf.life >= cf.dur) { fxConfetti.splice(i, 1); continue; }
      cf.vy += 420 * dt;
      cf.vx *= 0.985;
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vrot * dt;
      const a = cf.life < cf.dur * 0.72 ? 1 : 1 - (cf.life - cf.dur * 0.72) / (cf.dur * 0.28);
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, a);
      fxCtx.translate(cf.x, cf.y);
      fxCtx.rotate(cf.rot);
      fxCtx.fillStyle = cf.color;
      fxCtx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      fxCtx.restore();
    }
  }

  function pulseHudEl(el) {
    if (!el) return;
    el.classList.remove('mc-hud-pulse');
    void el.offsetWidth;
    el.classList.add('mc-hud-pulse');
  }

  function renderBoosterIcons() {
    if (biconSnip) biconSnip.src = Art.getDataUrl('power_snip', 80);
    if (biconSwap) biconSwap.src = Art.getDataUrl('power_swap', 80);
    if (biconBlow) biconBlow.src = Art.getDataUrl('power_blow', 80);
    if (biconZap) biconZap.src = Art.getDataUrl('power_zap', 80);
  }

  // Title Screen floating ambient icons + sparkles (all 8 icons!)
  const floaters = Array.from({ length: 16 }, (_, i) => ({
    type: i % Engine.TILE_META.length,
    x: Math.random(),
    y: Math.random(),
    size: 30 + Math.random() * 28,
    speed: 0.015 + Math.random() * 0.02,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.22 + Math.random() * 0.24
  }));

  function renderLegendIcons() {
    if (!titleLegend) return;
    titleLegend.innerHTML = Engine.TILE_META.map(meta => {
      const src = Art.getDataUrl(`tile_${meta.id}`, 96);
      return `<div class="mc-legend-item">
        <img src="${src}" alt="${meta.name}" />
        <span>${meta.name}</span>
      </div>`;
    }).join('');
  }

  function setMode(nextMode) {
    mode = nextMode;
    document.body.dataset.mode = nextMode;
    document.body.dataset.state =
      nextMode === 'title' || nextMode === 'map' ? 'title' :
      nextMode === 'playing' ? 'playing' :
      nextMode === 'paused' ? 'paused' : 'gameover';

    titleScreen.hidden = nextMode !== 'title';
    mapScreen.hidden = nextMode !== 'map';
    playShell.hidden = !(nextMode === 'playing' || nextMode === 'paused' || nextMode === 'gameover');
    pauseModal.hidden = nextMode !== 'paused';
    if (nextMode !== 'gameover') {
      winModal.hidden = true;
      loseModal.hidden = true;
    }

    const showCeo = nextMode === 'playing' || nextMode === 'gameover';
    if (ceoBtn) ceoBtn.hidden = !showCeo;

    if (nextMode === 'title' || nextMode === 'map') {
      updateMetaCounters();
      if (nextMode === 'title') {
        updateWorldTheme(Levels.WORLDS[0]);
        requestAnimationFrame(resizeTitleFloat);
      }
      Audio.setMusic('title');
      Audio.setUrgent(false);
      Audio.duckMusic(false);
      updateTrackLabel();
      if (nextMode === 'map') renderMap();
    } else if (nextMode === 'paused') {
      Audio.duckMusic(true);
      updateTrackLabel();
    } else if (nextMode === 'playing') {
      Audio.duckMusic(false);
      Audio.setMusic(`world${currentWorldId}`);
      Audio.setUrgent(state && state.movesLeft <= 5 && state.status === 'playing');
      updateTrackLabel();
      resizeBoard();
      requestAnimationFrame(() => {
        if (!ceoHasMoved) placeCeoDefaultRight();
        else clampCeoToViewport();
      });
    } else if (nextMode === 'gameover') {
      Audio.setUrgent(false);
      Audio.duckMusic(true);
      requestAnimationFrame(clampCeoToViewport);
    }
  }

  function updateMetaCounters() {
    const starsStr = `${totalStars()} / ${Levels.TOTAL_LEVELS * 3}`;
    if (mapStars) mapStars.textContent = starsStr;
    if (titleStars) titleStars.textContent = starsStr;
    if (titleCoins) titleCoins.textContent = save.coins.toLocaleString();
    if (shopCoins) shopCoins.textContent = save.coins.toLocaleString();
    if (titleStreak && titleStreakVal) {
      titleStreak.hidden = save.streak <= 0;
      titleStreakVal.textContent = save.streak;
    }
    if (streakHud && streakHudVal) {
      streakHud.hidden = save.streak <= 0;
      streakHudVal.textContent = save.streak >= 3 ? `Crown ${save.streak}` : `Streak ${save.streak}`;
    }
    const wheelReady = save.lastSpinDate !== todayStr();
    if (wheelDot) wheelDot.hidden = !wheelReady;
    if (playLabel) {
      playLabel.textContent = save.unlockedLevel > 1 ? `Play Level ${save.unlockedLevel}` : 'Play';
    }
  }

  function setHudPixelMood(mood, revertMs = 0) {
    if (!Pixel) return;
    if (hudPixelRevertTimer) { clearTimeout(hudPixelRevertTimer); hudPixelRevertTimer = null; }
    hudPixelMood = mood;
    if (hudPixelImg) Pixel.setImgMood(hudPixelImg, mood, 48);
    if (hudPixel) {
      hudPixel.classList.remove('is-cheer', 'is-love', 'is-sweat', 'is-bonk', 'is-crown');
      void hudPixel.offsetWidth;
      if (mood === 'cheer') hudPixel.classList.add('is-cheer');
      else if (mood === 'love') hudPixel.classList.add('is-love');
      else if (mood === 'sweat') hudPixel.classList.add('is-sweat');
      else if (mood === 'bonk') hudPixel.classList.add('is-bonk');
      else if (mood === 'crown') hudPixel.classList.add('is-crown');
    }
    if (revertMs > 0 && state) {
      const world = Levels.getWorldForLevel(state.level.id);
      hudPixelRevertTimer = setTimeout(() => {
        if (!state || state.status !== 'playing') return;
        const baseMood = state.movesLeft <= 5 ? 'sweat' : (save.streak >= 3 ? 'crown' : (world.pixelMood || 'idle'));
        setHudPixelMood(baseMood, 0);
      }, revertMs);
    }
  }

  // ==================== INTERACTIVE PICKABLE PIXEL JUNGLE CEO ("CRIX") ====================
  const CEO_MOCK_LINES = [
    'HAHA! {m} moves left? Good luck!',
    'Uh oh, Monkey is sweating bullets!',
    'Even a banana plays better than this.',
    'Plot twist: the tiles are winning.',
    '{m} left? Bold strategy, boss!',
    'My glasses are fogging from this.',
    'Should I call Monkey Tech Support?',
    'Classic. {m} left — rip streak!',
    'Need a miracle? Lol nope!',
    'Told you I’m the CEO around here!',
    'Wait… are you playing with your eyes shut?',
    'My grandma clears faster than that.',
    '{m} moves left. Shall I prep the confetti? Just kidding.',
    'I’m sipping cocoa watching this crumble.',
    'Ooh, tension! Let me get popcorn.',
    'You’ve got {m} moves. I’ve got all day.',
    'Fun fact: losing is free here.',
    'That face you’re making? Priceless.',
    'Only {m} left? Maybe try matching stuff!',
    'I checked the math. Odds say: oof.',
    'Should I lower the difficulty? Never.',
    'Remember when you had moves? Good times.'
  ];
  const CEO_INVALID_LINES = [
    'Nope! Even my glasses saw that.',
    'Nice try, Monkey! Not a match.',
    'That move was pure chaos.',
    'Bro what even was that swipe?',
    'Swing and a miss! Try again.',
    'You know tiles need to be 3 in a row, right?',
    'Bold! Wrong, but definitely bold.',
    'Did you slip on a banana peel?',
    'That’s illegal in 10 worlds.',
    'My eyes!! Make a real match!',
    'A for effort. F for geometry.',
    'Even the rubber duck said no.',
    'Almost! By “almost” I mean not at all.',
    'Was that modern art or a misclick?'
  ];
  const CEO_IMPRESSED_LINES = [
    'Okay fine… no way you did that.',
    'Pure luck! Definitely not skill.',
    'Wait, did you actually plan that?',
    'Don’t get cocky, Monkey!',
    'Hmph… lucky cascade. Won’t happen again.',
    'WHOA okay maybe you know what a combo is.',
    'Alright, that was kinda sick. Don’t tell anyone.',
    'Lag! That combo shouldn’t have counted!',
    'Hold on, who’s playing on your phone right now?',
    'Stop showing off in front of my interns.',
    'Respectful slow clap. Very slow.',
    'Okay okay, I see you cooking!',
    'My board! Stop breaking my precious tiles!',
    'Wait, that actually looked professional.'
  ];
  const CEO_COMBO_BIG_LINES = [
    'STOP!! My frame rate can’t handle this!',
    'EXCUSE ME?! That cascade just ruined my budget!',
    'Alright, who installed aimbot on a match-3?',
    'My purple hoodie is shaking right now.',
    'Whoa!! Even I felt that shockwave!',
    'NO WAY. Call the replay board!',
    'Save some combos for the rest of the planet!',
    'Okay, I admit it… that was legendary.'
  ];
  const CEO_SPECIAL_LINES = [
    'Ooh shiny! Definitely don’t explode that.',
    'Hey! Who authorized heavy artillery?',
    'Fancy tile! Be a shame if it missed.',
    'Look at that glow… very illegal.',
    'You forged a special? I’m taking notes.',
    'Disco Bomb? Wait—is there a party without me?!',
    'Wrapped candy? Save me one please.',
    'Nice striped tile! Aim it somewhere else.'
  ];
  const CEO_STREAK_LINES = [
    'Streak of {s}? Okay, someone’s caffeinated.',
    '{s} wins in a row?! Let me check the rules…',
    'Okay chill, Streak {s} is getting spooky.',
    'I’m raising the rent on your streak of {s}.',
    'Whoa {s} straight wins? Don’t blink now!',
    'My HR team says you’re intimidating the board.'
  ];
  const CEO_WORLD_LINES = {
    0: [
      'Welcome to Banana Jungle! Try not to eat the pieces.',
      'Warm-up island! Even I smile here sometimes.',
      'Fresh bananas, easy wins. Enjoy it while it lasts!',
      'World 1! Smells like ripe bananas and confidence.',
      'Consider this your CEO orientation.'
    ],
    1: [
      'Treehouse Village! Mind the acorns and my ego.',
      'Cozy heights! Watch your step around the frosting.',
      'Oh, you made it to the treehouses? Cute.',
      'World 2 vibes: pine needles and mild chaos.',
      'Still smiling? Give it a few levels.'
    ],
    2: [
      'Blossom Salon! Try not to mess up my spiky hair.',
      'Petals, sparkles, and locked tiles. Very chic.',
      'Welcome to the salon! No bad swipes allowed.',
      'Smells like cherry blossoms and overconfidence.',
      'World 3! Even the matches have good aesthetics.'
    ],
    3: [
      'Duck Lagoon! Quack once if you’re panicking.',
      'Look at those rubber ducks judging your strategy.',
      'World 4! Splash zone for messy combos.',
      'The ducks work for me, by the way.',
      'Watch out for bubbles and sneaky frosting!'
    ],
    4: [
      'Dreamy Clouds! Don’t fall asleep mid-swap.',
      'Floating high in World 5. Cloud nine looks neat.',
      'Soft clouds, sneaky blankets. Stay sharp!',
      'Even my glasses look dreamy up here.',
      'Nap later, match bananas now.'
    ],
    5: [
      'Aurora Peak! Brrr—my hoodie wasn’t built for this.',
      'Pretty lights, chilly boards. Keep moving!',
      'World 6! Watch the ticking icicle energy.',
      'Northern lights and zero excuses, Monkey.',
      'Freeze! Actually don’t—match faster!'
    ],
    6: [
      'Winter Symphony! Jingle all the way to victory?',
      'Festive music, serious puzzles. My favorite combo.',
      'World 7! Santa checked my list—you’re sweeping.',
      'Warm cocoa break? Nope, keep clearing!',
      'Look at those ornaments shining!'
    ],
    7: [
      'Portal Arcade! Things are warping now!',
      'Quarter inserted! Let’s see your high score.',
      'World 8! Portals send tiles straight to chaos.',
      'Press Start to panic! Just kidding, you got this.',
      'Beep boop—my arcade, my rules.'
    ],
    8: [
      'Neon Rooftop! Almost at my skyscraper… gulp.',
      'City lights, late-night lo-fi, tough boards!',
      'World 9 vibe: velvet skies and crisp combos.',
      'You’re really climbing toward MY tower, huh?',
      'Okay, respect for making it this high.'
    ],
    9: [
      'Welcome to MY tower. Zero free gifts here!',
      'Top floor! Hope you brought extra courage.',
      'BOSS STAGE. I’m officially taking off the gloves.',
      'My penthouse, my puzzles, my mischievous tricks!',
      'Beat me here and I might actually admit you rule.'
    ]
  };
  const CEO_MILESTONE_LINES = {
    1: 'First level ever! I’ll go easy… maybe.',
    10: 'Level 10! First Keepsake Ornament waiting!',
    20: 'Level 20! Ready for the Treehouse finale?',
    25: 'A quarter of the way to 100! Not bad!',
    30: 'Level 30! Salon VIP coming right up.',
    40: 'Level 40! Quack quack, milestone unlocked!',
    50: 'HALFWAY!! Level 50?! Okay, I’m impressed.',
    60: 'Level 60! Auroras love a good comeback.',
    70: 'Level 70! Big festive boss-ish board!',
    75: 'Three quarters done! Do you ever sleep?',
    80: 'Level 80! Arcade final boss vibes!',
    90: 'Level 90! Next stop: MY Penthouse Tower!',
    99: 'Level 99!! One step from history… no pressure!',
    100: 'LEVEL 100!! The grand finale! Bring your A-game!'
  };
  const CEO_IDLE_LINES = [
    'Earth to Monkey… the board is right there.',
    'Still thinking? Take your time, I’m billing hourly.',
    'Psst… try matching three of the same thing.',
    'My coffee’s getting cold watching you ponder.',
    'Calculating a 12-step genius combo, I see?',
    'Don’t mind me, just vibing to the music box.',
    'This song slaps, doesn’t it?',
    'Tap me 5 times if you want… wait, forget I said that.',
    'You can drag me around if I’m in your way!',
    'Fun tip: 4 in a row makes a Striped tile!',
    'An L or T shape makes a Wrapped boom!',
    '5 in a line? Disco Bomb time!',
    'No rush. I’m totally not secretly plotting.',
    'Blink twice if the board outsmarted you.',
    'Pretty sure there’s a match right under your nose.'
  ];
  const CEO_WIN_LINES = [
    'Nah you cheated. No way you’re that good!',
    'Pure RNG carried you, admit it!',
    'Okay… fine… respect. Just a little.',
    'Must be a bug in my level code.',
    'Wait you actually beat it? Rematch!',
    'Not bad for a banana addict.',
    'Lucky board! Next level will wreck you.',
    'Fine, take your stars. I’m still cooler.',
    'I let you win for morale. Obviously.',
    'Alright, that victory lap was earned.',
    'Standing ovation! (Sitting down, actually.)',
    'Put that win in a golden frame!',
    'Even my glasses are clapping right now.',
    'GG! My accountants are crying softly.'
  ];
  const CEO_LOSE_LINES = [
    'HAHAHA! Told you I’d win!',
    'L + ratio + out of moves!',
    'Need another nap, Monkey?',
    'Even my tower laughs at you!',
    'Almost had it! (Just kidding, not even close.)',
    'Try again — I love free entertainment!',
    'Oof! Better luck on attempt #2.',
    'So close I could taste the banana!',
    'You’ve got it next run, I pinky-promise.',
    'Gravity didn’t cooperate today, huh?',
    'My board wins this round! Rematch?',
    'Dust off the paws and go again!'
  ];
  const CEO_TIMED_LINES = [
    'Tick tock, Monkey! Clock’s laughing!',
    'Faster! The timer hates slowpokes!',
    '10 seconds? Panic mode looks cute on you!',
    'Hurry up before it hits zero!',
    'Zoom zoom! Match like the wind!',
    'Clock’s sweating louder than you!',
    'No thinking — just dazzling speed!'
  ];
  const CEO_BOMB_LINES = [
    'Uh oh… hear that ticking? BOOM soon!',
    'Maybe defuse that bomb instead of staring?',
    'That fuse is shorter than your patience!',
    'Tick… tick… better match that bomb!',
    'Red wire or banana wire? Just match it!',
    'I didn’t insure this board for explosions!'
  ];
  const CEO_BOSS_SABOTAGE_LINES = [
    'MWAHAHA! Enjoy my little upgrade!',
    'CEO privilege: I just broke your board!',
    'Oh, you wanted to win? Cute. Denied.',
    'Here’s a surprise straight from the top floor!',
    'Oops, my hand slipped onto your tiles!',
    'Executive order: extra chaos!',
    'Special delivery from the penthouse!',
    'Just keeping things spicy up here!'
  ];
  const CEO_BOSS_REFUSE_LINES = [
    'Nice try! No freebies in MY tower!',
    'Gifts? Haha, read the sign: BOSS STAGE.',
    'Keep tapping all day — I’m sabotaging you!',
    'My pockets are locked in World 9!',
    'You only get charity downstairs, Monkey!',
    'Security! Someone’s poking the boss!'
  ];
  const CEO_TAP_LINES = [
    'Hey! Watch the glasses!',
    'Rude! Match some bananas.',
    'Bro stop poking the CEO!',
    'My hoodie isn’t a button!',
    'One more poke and I’m charging rent!',
    'Does my forehead say “tap here”?!',
    'Ouch! Okay that kinda tickled.',
    'Busy supervising! …kinda.',
    'Keep poking and you’ll wake my smug side.'
  ];
  const CEO_REFUSE_GIFT_LINES = [
    'I already gave you one gift!!',
    'Nope! One per level, read the contract!',
    'Stop poking me, I’m not an ATM!',
    'Do I look like Santa Claus to you?',
    'Only one gift, Monkey. Focus!',
    'Bro seriously… stop tapping my glasses!',
    'My budget committee is glaring at me.'
  ];
  const CEO_GIFT2_LINES = [
    'Yeah yeah whatever, JUST ONE MORE okay?!',
    'Ugh fine! Stop poking me — take this!',
    'My wallet is crying… here, last one!!',
    'Fine! Tell no one the CEO is soft.'
  ];
  const CEO_GIFT3_LINES = [
    'UNBELIEVABLE. Take a secret Snip & leave me alone!'
  ];
  const CEO_AFTER_LINES = [
    'I’m literally broke now…',
    'No more gifts left in the budget!',
    'Okay focus, don’t waste what I gave you!',
    'My accountant is going to fire me.',
    'I’m paying you in moral support now.'
  ];
  const CEO_PICKED_LINES = [
    'HEY! Put me down!',
    'NOT THE HOODIE!!',
    'Whoa whoa I’m the CEO!',
    'Abducted by a Monkey!!',
    'My glasses are slipping!',
    'I have meetings! Let go!',
    'Is this OSHA approved?!',
    'Weeee—I mean, STOP THAT!'
  ];
  const CEO_DROP_LINES = [
    'Ow! That wasn’t gentle.',
    'Okay I’m supervising from here.',
    'Fine, nice view over here.',
    'Do I get hazard pay for this?',
    'Ten out of ten landing. Mostly.',
    'Okay I actually like this corner.'
  ];

  // Non-repeating shuffle-bag picker so every line cycles freshly!
  const ceoBags = {};
  function pickCeoLine(poolKey, arr, vars = null) {
    if (!arr || !arr.length) return '';
    let bag = ceoBags[poolKey];
    if (!bag || bag.length === 0) {
      bag = arr.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
      }
      ceoBags[poolKey] = bag;
    }
    let msg = arr[bag.pop()];
    if (vars) {
      Object.keys(vars).forEach(k => { msg = msg.replaceAll(`{${k}}`, String(vars[k])); });
    }
    return msg;
  }

  function updateCeoBubblePlacement() {
    if (!ceoBtn || !ceoBubble) return;
    const rect = ceoBtn.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const below = rect.top < 86;
    ceoBubble.classList.toggle('bubble-below', below);
    ceoBubble.classList.remove('bubble-left', 'bubble-right');
    const centerX = rect.left + rect.width * 0.5;
    if (centerX > vw - 122) ceoBubble.classList.add('bubble-right');
    else if (centerX < 122) ceoBubble.classList.add('bubble-left');
  }

  function setCeoPosition(x, y, tiltDeg = 0) {
    if (!ceoBtn) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const w = ceoBtn.offsetWidth || 62;
    const h = ceoBtn.offsetHeight || 60;
    const pad = 8;
    const nx = Math.max(pad, Math.min(vw - w - pad, x));
    const ny = Math.max(pad + 4, Math.min(vh - h - pad, y));
    ceoPos.x = nx;
    ceoPos.y = ny;
    ceoBtn.style.left = `${Math.round(nx)}px`;
    ceoBtn.style.top = `${Math.round(ny)}px`;
    ceoBtn.style.transform = Math.abs(tiltDeg) > 0.2 ? `rotate(${tiltDeg.toFixed(1)}deg)` : '';
    updateCeoBubblePlacement();
  }

  function placeCeoDefaultRight() {
    if (!ceoBtn) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const w = ceoBtn.offsetWidth || 62;
    const h = ceoBtn.offsetHeight || 60;
    if (vw <= 960) {
      // Mobile: cleanly tucked on the right side above the booster dock!
      const dockEl = document.querySelector('.mc-dock');
      const dockTop = dockEl ? dockEl.getBoundingClientRect().top : vh - 72;
      setCeoPosition(vw - w - 12, dockTop - h - 6, 0);
    } else {
      // Desktop: right edge of the right sidebar, comfortably below the mascot caption!
      const sideRight = document.querySelector('.mc-side-right');
      const mascotLineEl = document.getElementById('mc-mascot-line');
      const rightX = sideRight ? sideRight.getBoundingClientRect().right - w - 14 : vw - w - 34;
      const underY = mascotLineEl ? mascotLineEl.getBoundingClientRect().bottom + 54 : vh * 0.62;
      setCeoPosition(rightX, Math.min(vh - h - 22, underY), 0);
    }
  }

  function clampCeoToViewport() {
    if (!ceoBtn || ceoBtn.hidden) return;
    setCeoPosition(ceoPos.x, ceoPos.y, 0);
  }

  function setCeoSpeech(msg, holdMs = 3000) {
    if (!ceoBubble) return;
    if (ceoBubbleTimer) { clearTimeout(ceoBubbleTimer); ceoBubbleTimer = null; }
    ceoBubble.textContent = msg;
    ceoBubble.hidden = false;
    updateCeoBubblePlacement();
    ceoBubble.style.animation = 'none';
    void ceoBubble.offsetWidth;
    ceoBubble.style.animation = '';
    if (holdMs > 0) {
      ceoBubbleTimer = setTimeout(() => {
        if (ceoBubble) ceoBubble.hidden = true;
      }, holdMs);
    }
  }

  const CEO_ALL_CLASSES = [
    'is-mock', 'is-smug', 'is-tapped', 'is-tap-bonk', 'is-tap-spin', 'is-tap-shake', 'is-tap-hop',
    'is-gift', 'is-picked', 'is-dropped',
    'is-dance', 'is-sip', 'is-scheme', 'is-clap', 'is-panic', 'is-cool'
  ];
  const CEO_TAP_VARIANTS = [
    { cls: 'is-tap-bonk', mood: 'tap', color: '#C898FF', count: 10 },
    { cls: 'is-tap-spin', mood: 'tap_dizzy', color: '#FFE87A', count: 14 },
    { cls: 'is-tap-shake', mood: 'tap_annoyed', color: '#FF6B7F', count: 10 },
    { cls: 'is-tap-hop', mood: 'picked', color: '#7DE8FF', count: 12 },
    { cls: 'is-dance', mood: 'dance', color: '#FFE87A', count: 12 },
    { cls: 'is-cool', mood: 'cool', color: '#C898FF', count: 10 }
  ];
  let ceoLastTapAnim = '';

  function setCeoMood(mood, cls = '', revertMs = 0) {
    if (!PixelCEO) return;
    if (ceoRevertTimer) { clearTimeout(ceoRevertTimer); ceoRevertTimer = null; }
    ceoMood = mood;
    if (ceoImg) PixelCEO.setImgMood(ceoImg, mood, 58);
    if (ceoBtn) {
      ceoBtn.classList.remove(...CEO_ALL_CLASSES);
      void ceoBtn.offsetWidth;
      if (cls) ceoBtn.classList.add(cls);
    }
    if (revertMs > 0) {
      ceoRevertTimer = setTimeout(() => {
        if (ceoIsPicked) return;
        if (state && state.status === 'playing' && state.movesLeft <= 5) {
          ceoMood = 'mock';
          if (ceoImg) PixelCEO.setImgMood(ceoImg, 'mock', 58);
          if (ceoBtn) { ceoBtn.classList.remove(...CEO_ALL_CLASSES); ceoBtn.classList.add('is-mock'); }
        } else {
          ceoMood = 'idle';
          if (ceoImg) PixelCEO.setImgMood(ceoImg, 'idle', 58);
          if (ceoBtn) ceoBtn.classList.remove(...CEO_ALL_CLASSES);
        }
      }, revertMs);
    }
  }

  function checkCeoMock() {
    if (!state || state.status !== 'playing') return;
    // Check urgent ticking bombs first
    let minBomb = 99;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const b = state.grid[r][c].tile?.bomb;
        if (typeof b === 'number' && b < minBomb) minBomb = b;
      }
    }
    if (minBomb <= 3 && ceoLastBombWarnMove !== state.movesUsed) {
      ceoLastBombWarnMove = state.movesUsed;
      if (!ceoIsPicked) setCeoMood('panic', 'is-panic', 2400);
      setCeoSpeech(pickCeoLine('bomb', CEO_BOMB_LINES), 3200);
      return;
    }
    if (!state.timeLimit && state.movesLeft <= 5 && state.movesLeft > 0) {
      if (!ceoIsPicked) setCeoMood('mock', 'is-mock', 0);
      setHudPixelMood('sweat', 0);
      if (ceoLastMockMove !== state.movesLeft) {
        ceoLastMockMove = state.movesLeft;
        setCeoSpeech(pickCeoLine('mock', CEO_MOCK_LINES, { m: state.movesLeft }), 3600);
      }
    } else if (state.movesLeft > 5 && ceoBtn && ceoBtn.classList.contains('is-mock')) {
      setCeoMood('idle', '', 0);
      const world = Levels.getWorldForLevel(state.level.id);
      setHudPixelMood(save.streak >= 3 ? 'crown' : (world.pixelMood || 'idle'), 0);
    }
  }

  function triggerCeoSmug(lines, holdMs = 2200, poolKey = 'smug') {
    if (ceoIsPicked || !state || state.status !== 'playing') return;
    if (!state.timeLimit && state.movesLeft <= 5) return;
    setCeoMood('smug', 'is-smug', 1800);
    setCeoSpeech(pickCeoLine(poolKey, lines), holdMs);
  }

  function grantCeoGift(tier = 1) {
    if (!state || state.status !== 'playing') return;
    ceoGiftGiven = true;
    ceoGiftCount = Math.max(ceoGiftCount, tier);
    const ceoRect = ceoBtn ? ceoBtn.getBoundingClientRect() : { left: fxW * 0.8, top: fxH * 0.7, width: 72, height: 72 };
    const fromX = ceoRect.left + ceoRect.width * 0.5;
    const fromY = ceoRect.top + ceoRect.height * 0.3;

    if (tier === 3) {
      save.boosters.snip += 1;
      persistSave();
      updateBoostersUI();
      spawnConfettiBurst(fromX, fromY, 36, 250);
      setHudPixelMood('love', 2200);
      Audio.play('reward');
      setCeoMood('gift', 'is-gift', 3000);
      setCeoSpeech(pickCeoLine('gift3', CEO_GIFT3_LINES), 3800);
      const cx = boardX + (state.cols * cellSize) / 2;
      const cy = boardY + (state.rows * cellSize) * 0.36;
      spawnFloatingText('SECRET CEO GIFT: +1 SNIP!', cx, cy, '#FFE88A', 1.0, 1.55);
      return;
    }

    const extraMoves = tier === 2 ? 3 : 2;
    const numSpecials = tier === 2 ? 1 : (state.movesLeft <= 6 ? 2 : 1);
    if (state.timeLimit) {
      state.timeLeft += tier === 2 ? 15 : 10;
    } else {
      state.movesLeft += extraMoves;
      displayMoves = state.movesLeft;
      Audio.setUrgent(state.movesLeft <= 5);
    }

    const specialPool = tier === 2 ? ['color', 'wrapped', 'stripedH'] : ['stripedH', 'stripedV', 'wrapped', 'duck'];
    const candidates = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (!cell.isHole && !cell.frosting && !cell.blanket && !cell.lock && cell.tile && !cell.tile.special && !cell.tile.isIngredient && typeof cell.tile.bomb !== 'number') {
          candidates.push({ r, c });
        }
      }
    }
    const giftedNames = [];

    if (hudMoves) {
      const mr = hudMoves.getBoundingClientRect();
      if (mr.width > 0) {
        spawnScreenOrb(fromX, fromY, mr.left + mr.width / 2, mr.top + mr.height / 2, '#FFE880', 0.52, () => {
          pulseHudEl(hudMoves);
          spawnFxSparks(mr.left + mr.width / 2, mr.top + mr.height / 2, '#FFE880', 14, 130);
        });
      }
    }

    const canvasRect = canvas.getBoundingClientRect();
    for (let i = 0; i < numSpecials && candidates.length > 0; i++) {
      const pickIdx = Math.floor(Math.random() * candidates.length);
      const { r, c } = candidates.splice(pickIdx, 1)[0];
      const sp = specialPool[i === 0 && tier === 2 ? 0 : Math.floor(Math.random() * specialPool.length)];
      state.grid[r][c].tile.special = sp;
      if (sp === 'color') state.grid[r][c].tile.color = -1;
      if (displayGrid && displayGrid[r]?.[c]?.tile) {
        displayGrid[r][c].tile.special = sp;
        if (sp === 'color') displayGrid[r][c].tile.color = -1;
      }
      giftedNames.push(sp === 'color' ? 'Disco Bomb' : sp.startsWith('striped') ? 'Striped' : sp === 'wrapped' ? 'Wrapped' : 'Duck');
      const pt = cellCenter(r, c);
      spawnScreenOrb(fromX, fromY, canvasRect.left + pt.x, canvasRect.top + pt.y, '#B884FF', 0.58 + i * 0.1, () => {
        spawnStarburstAnim(pt.x, pt.y, cellSize * 1.5, '#FFE88A', 0.62);
        spawnRing(pt.x, pt.y, cellSize * 1.25, '#B884FF', 0.48, 6);
        burstParticles(pt.x, pt.y, '#FFE88A', 22, 185, 1);
      });
    }

    spawnConfettiBurst(fromX, fromY, 34, 240);
    setHudPixelMood('love', 2200);
    Audio.play('reward');
    setCeoMood('gift', 'is-gift', 3200);
    const timeOrMove = state.timeLimit ? `+${tier === 2 ? 15 : 10}s` : `+${extraMoves} Moves`;
    const label = giftedNames.length ? `${timeOrMove} & ${giftedNames.join(' + ')}!` : `${timeOrMove}!`;
    if (tier === 2) {
      setCeoSpeech(pickCeoLine('gift2', CEO_GIFT2_LINES), 3900);
    } else {
      setCeoSpeech(`Alright, alright! Here’s your gift: ${label}`, 3800);
    }
    const cx = boardX + (state.cols * cellSize) / 2;
    const cy = boardY + (state.rows * cellSize) * 0.36;
    spawnFloatingText(`${tier === 2 ? 'ONE MORE GIFT' : 'CEO GIFT'}: ${label}`, cx, cy, '#FFE88A', 1.0, 1.55);
    updateHUD();
  }

  function handleTapCeo() {
    if (!state || state.status !== 'playing' || !PixelCEO) return;
    Audio.unlock();
    ceoTapCount++;
    const variant = CEO_TAP_VARIANTS[(ceoTapCount - 1) % CEO_TAP_VARIANTS.length];
    ceoLastTapAnim = variant.cls;
    const cr = ceoBtn ? ceoBtn.getBoundingClientRect() : { left: fxW * 0.8, top: fxH * 0.7, width: 58, height: 58 };
    spawnFxSparks(cr.left + cr.width * 0.5, cr.top + cr.height * 0.3, variant.color, variant.count, 118);

    const world = Levels.getWorldForLevel(state.level.id);
    if (world && world.isBossWorld) {
      Audio.play('bossSabotage');
      setCeoMood('mock', variant.cls, 1100);
      setCeoSpeech(pickCeoLine('bossRefuse', CEO_BOSS_REFUSE_LINES), 2600);
      return;
    }

    if (ceoGiftCount === 0 && ceoTapCount >= 5) {
      grantCeoGift(1);
      return;
    }
    if (ceoGiftCount === 1 && ceoTapCount >= 15) {
      grantCeoGift(2);
      return;
    }
    if (ceoGiftCount === 2 && ceoTapCount >= 28) {
      grantCeoGift(3);
      return;
    }

    Audio.play('quip');
    setCeoMood(variant.mood, variant.cls, 1100);
    if (ceoGiftCount === 0) {
      setCeoSpeech(pickCeoLine('tap', CEO_TAP_LINES), 2200);
    } else if (ceoGiftCount === 1) {
      setCeoSpeech(pickCeoLine('refuseGift', CEO_REFUSE_GIFT_LINES), 2400);
    } else {
      setCeoSpeech(pickCeoLine('after', CEO_AFTER_LINES), 2200);
    }
  }

  function updateWorldTheme(world) {
    if (!world) return;
    currentWorldId = world.id;
    activeWorldFx = world.fx || 'jungle';
    document.body.dataset.boss = world.isBossWorld ? 'true' : 'false';
    document.documentElement.style.setProperty('--world-accent', world.accent);
    document.documentElement.style.setProperty('--world-tint', world.tint);
    if (bgImg && bgImg.getAttribute('src') !== world.bg) {
      bgImg.src = world.bg;
    }
  }

  function setMascot(src, line, holdMs = 2400) {
    if (mascotRevertTimer) { clearTimeout(mascotRevertTimer); mascotRevertTimer = null; }
    if (mascotImg && src) mascotImg.src = src;
    if (mascotLine && line) mascotLine.textContent = line;
    if (mascotImg) {
      mascotImg.classList.remove('pop');
      void mascotImg.offsetWidth;
      mascotImg.classList.add('pop');
    }
    if (holdMs > 0 && state) {
      const world = Levels.getWorldForLevel(state.level.id);
      mascotRevertTimer = setTimeout(() => {
        if (mascotImg && state && state.status === 'playing') {
          mascotImg.src = world.mascot;
        }
      }, holdMs);
    }
  }

  const PRAISE_QUIPS = [
    ['assets/sth-fin-jump.webp?v=9', 'That combo was SO clean!'],
    ['assets/sth-shop-stars.webp?v=9', 'Okay wait—she is locked in!'],
    ['assets/sth-hair-pose.webp?v=9', 'Flawless. Absolute icon.'],
    ['assets/sth-mem-heart.webp?v=9', 'Monkey magic unlocked!']
  ];

  function updateMuteUI() {
    const on = Audio.isEnabled();
    const mon = Audio.isMusicEnabled() && on;
    const sfxSvg = on
      ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 010 7M19 5a9.5 9.5 0 010 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`
      : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    const musicSvg = mon
      ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/></svg>`
      : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor" opacity="0.45"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor" opacity="0.45"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

    [muteBtn, titleMuteBtn].forEach(btn => {
      if (!btn) return;
      btn.setAttribute('aria-label', on ? 'Mute sound' : 'Unmute sound');
      btn.title = on ? 'Mute All (M)' : 'Unmute All (M)';
      btn.classList.toggle('off', !on);
      btn.innerHTML = sfxSvg;
    });
    [musicBtn, titleMusicBtn].forEach(btn => {
      if (!btn) return;
      btn.setAttribute('aria-label', mon ? 'Turn off music' : 'Turn on music');
      btn.title = mon ? 'Music On' : 'Music Off';
      btn.classList.toggle('off', !mon);
      btn.innerHTML = musicSvg;
    });
  }

  function updateBoostersUI() {
    boostCountSnip.textContent = DEV_MODE ? '∞' : save.boosters.snip;
    boostCountSwap.textContent = DEV_MODE ? '∞' : save.boosters.swap;
    boostCountBlow.textContent = DEV_MODE ? '∞' : save.boosters.blow;
    if (boostCountZap) boostCountZap.textContent = DEV_MODE ? '∞' : save.boosters.zap;
    boosterSnip.disabled = !DEV_MODE && save.boosters.snip <= 0;
    boosterSwap.disabled = !DEV_MODE && save.boosters.swap <= 0;
    boosterBlow.disabled = !DEV_MODE && save.boosters.blow <= 0;
    if (boosterZap) boosterZap.disabled = !DEV_MODE && save.boosters.zap <= 0;
    boosterSnip.classList.toggle('active', activeBooster === 'snip');
    boosterSwap.classList.toggle('active', activeBooster === 'swap');
    if (boosterZap) boosterZap.classList.toggle('active', activeBooster === 'zap');
    if (activeBooster === 'snip') boostHint.textContent = 'Tap any tile or blocker to snip it!';
    else if (activeBooster === 'swap') boostHint.textContent = 'Tap two neighboring tiles to swap freely!';
    else if (activeBooster === 'zap') boostHint.textContent = 'Tap any tile to Cross Zap its row & column!';
    else boostHint.textContent = '';
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function setComboBadge(combo) {
    if (!comboBadge) return;
    if (combo >= 2) {
      comboBadge.hidden = false;
      comboBadge.textContent = `×${combo} Combo`;
      comboBadge.style.animation = 'none';
      void comboBadge.offsetWidth;
      comboBadge.style.animation = '';
    } else {
      comboBadge.hidden = true;
    }
  }

  function updateHUD() {
    if (!state) return;
    const world = Levels.getWorldForLevel(state.level.id);
    hudLevel.textContent = `Level ${state.level.id}`;
    hudWorld.textContent = world.name;
    if (movesKicker) movesKicker.textContent = state.timeLimit ? 'Used' : 'Moves';
    hudMoves.textContent = state.timeLimit ? state.movesUsed : Math.round(displayMoves);
    hudMoves.parentElement.classList.toggle('low', !state.timeLimit && displayMoves <= 5 && state.status === 'playing');
    if (timerWrap && hudTimer) {
      timerWrap.hidden = !state.timeLimit;
      if (state.timeLimit) {
        hudTimer.textContent = formatTimer(state.timeLeft);
        timerWrap.classList.toggle('is-urgent', state.timeLeft <= 10 && state.status === 'playing');
      }
    }
    if (bossMeter && bossMeterVal) {
      const showBoss = state.sabotageEvery > 0;
      bossMeter.hidden = !showBoss;
      if (showBoss) {
        const left = Math.max(1, state.sabotageEvery - state.turnsSinceSabotage);
        bossMeterVal.textContent = left === 1 ? 'NEXT MOVE!' : `in ${left} moves`;
        bossMeter.classList.toggle('is-imminent', left === 1);
      }
    }
    hudScore.textContent = Math.round(displayScore).toLocaleString();
    hudTip.textContent = state.level.tip || '';

    const s3 = state.level.stars[2];
    const pct = Math.max(0, Math.min(100, (displayScore / s3) * 100));
    hudStarFill.style.width = `${pct}%`;

    const markers = document.querySelectorAll('.mc-star-mark');
    markers.forEach((m, i) => {
      const target = state.level.stars[i];
      const pos = Math.min(97, Math.max(8, (target / s3) * 100));
      m.style.left = `${pos}%`;
      m.classList.toggle('earned', displayScore >= target);
    });

    const objs = displayObjectives.length ? displayObjectives : state.objectives;
    hudGoals.innerHTML = objs.map(obj => {
      const rem = Math.max(0, obj.total - obj.done);
      const done = rem === 0;
      let imgSrc = '';
      let label = '';
      if (obj.type === 'color') {
        imgSrc = Art.getDataUrl(`tile_${obj.color}`, 64);
        label = Engine.TILE_META[obj.color].name;
      } else if (obj.type === 'jelly') label = 'Suds';
      else if (obj.type === 'frosting') label = 'Foam';
      else if (obj.type === 'locks') label = 'Locks';
      else if (obj.type === 'ingredients') {
        imgSrc = Art.getDataUrl('ingredient', 64);
        label = 'Gifts';
      } else if (obj.type === 'special') {
        imgSrc = Art.getDataUrl('color', 64);
        label = 'Specials';
      } else label = 'Score';

      const badge = imgSrc
        ? `<img src="${imgSrc}" alt="${label}" />`
        : `<span class="mc-goal-glyph mc-goal-${obj.type}">${obj.type === 'jelly' ? SVG_SUDS_SM : obj.type === 'frosting' ? SVG_FOAM_SM : obj.type === 'locks' ? SVG_LOCK_SM : SVG_STAR}</span>`;
      return `<div class="mc-goal ${done ? 'done' : ''}" title="${label}">
        ${badge}
        <span class="mc-goal-val">${done ? '✓' : rem}</span>
      </div>`;
    }).join('');
  }

  function cloneDisplayGrid(grid) {
    return grid.map(row => row.map(c => ({ ...c, tile: c.tile ? { ...c.tile } : null })));
  }

  function syncVisualPositionsInstant(grid = displayGrid) {
    tileVisuals.clear();
    if (!grid) return;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        const t = grid[r][c].tile;
        if (!t) continue;
        tileVisuals.set(t.uid, {
          x: boardX + c * cellSize,
          y: boardY + r * cellSize,
          sx: 1, sy: 1, alpha: 1, scale: 1, rot: 0,
          tween: null, bounceT: 0
        });
      }
    }
  }

  function startLevel(levelId, opts = {}) {
    const id = Math.max(1, Math.min(Levels.TOTAL_LEVELS, levelId));
    currentLevelId = id;
    const lvl = Levels.getLevel(id);
    const world = Levels.getWorldForLevel(id);
    updateWorldTheme(world);

    const startSpecials = Array.isArray(opts.startingSpecials) ? opts.startingSpecials : [];
    const perks = getActivePerks();
    state = Engine.createGameState(lvl, {
      startingSpecials: startSpecials,
      bonusMoves: perks.bonusMoves,
      scoreMult: perks.scoreMult,
      comboMult: perks.comboMult
    });
    displayGrid = cloneDisplayGrid(state.grid);
    displayScore = 0;
    displayMoves = state.movesLeft;
    displayObjectives = state.objectives.map(o => ({ ...o }));

    selected = null;
    activeBooster = null;
    busy = false;
    sugarCrushActive = false;
    idleTimer = 0;
    hintPair = null;
    swapAnim = null;
    popAnims.clear();
    shuffleAnim = null;
    anims = [];
    trauma = 0;
    hitstop = 0;
    boardFlash = 0;
    trayGlow = 0;
    hoverCell = null;
    lastStarMask = 0;
    ceoTapCount = 0;
    ceoGiftGiven = false;
    ceoGiftCount = 0;
    ceoLastMockMove = -1;
    ceoLastIdleBanter = 0;
    ceoLastBombWarnMove = -1;
    ceoLastTimedWarn = false;
    lastTimeWarnSec = -1;
    if (ceoBubble) ceoBubble.hidden = true;
    const wLines = CEO_WORLD_LINES[world.id] || CEO_WORLD_LINES[0];
    if (world.isBossWorld) {
      setCeoMood('scheme', 'is-scheme', 2600);
      setCeoSpeech(CEO_MILESTONE_LINES[lvl.id] || pickCeoLine('world_' + world.id, wLines), 3600);
    } else if (CEO_MILESTONE_LINES[lvl.id]) {
      setCeoMood('cool', 'is-cool', 2600);
      setCeoSpeech(CEO_MILESTONE_LINES[lvl.id], 3600);
    } else if (save.streak >= 3) {
      setCeoMood('panic', 'is-panic', 2400);
      setCeoSpeech(pickCeoLine('streak', CEO_STREAK_LINES, { s: save.streak }), 3200);
    } else {
      setCeoMood(world.id % 2 === 0 ? 'cool' : 'sip', world.id % 2 === 0 ? 'is-cool' : 'is-sip', 2400);
      setCeoSpeech(pickCeoLine('world_' + world.id, wLines), 3200);
    }
    kbdCursor = { r: Math.floor(lvl.rows / 2), c: Math.floor(lvl.cols / 2) };

    if (!opts.silent) {
      Audio.unlock();
      Audio.setMusic(`world${world.id}`);
      Audio.play('levelStart');
    }
    Audio.setUrgent(false);
    setComboBadge(0);

    setMode('playing');
    resizeBoard();
    resizeFxCanvas();
    syncVisualPositionsInstant(displayGrid);
    updateHUD();
    updateBoostersUI();
    updateMetaCounters();

    if (Pixel) {
      const mood = save.streak >= 3 ? 'crown' : (world.pixelMood || 'idle');
      setHudPixelMood(mood, 0);
    }

    const introMsg = state.bonusSpecialsPlaced > 0
      ? `+${state.bonusSpecialsPlaced} bonus power${state.bonusSpecialsPlaced > 1 ? 's' : ''} ready!`
      : `${lvl.name} — let's go!`;
    setMascot(world.mascot, introMsg, 0);

    // Show Candy Crush level intro fly-in banner
    if (introBanner && bannerLvl && bannerName) {
      bannerLvl.textContent = `Level ${lvl.id}`;
      bannerName.textContent = lvl.name;
      introBanner.hidden = false;
      introBanner.classList.remove('show');
      void introBanner.offsetWidth;
      introBanner.classList.add('show');
      clearTimeout(startLevel._bannerTimer);
      startLevel._bannerTimer = setTimeout(() => {
        if (introBanner) introBanner.hidden = true;
      }, 1400);
    }

    // Choreographed Candy Crush entrance cascade!
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const t = displayGrid[r][c].tile;
        if (!t) continue;
        const v = tileVisuals.get(t.uid);
        if (v) {
          const fromY = boardY - cellSize * (1.2 + (state.rows - r) * 0.42);
          const toY = boardY + r * cellSize;
          v.y = fromY;
          v.scale = 0.88;
          v.tween = {
            kind: 'fall',
            fromX: boardX + c * cellSize,
            fromY,
            toX: boardX + c * cellSize,
            toY,
            t: 0,
            delay: (state.rows - 1 - r) * 0.022 + c * 0.022,
            dur: 0.34,
            landed: false,
            silent: true
          };
        }
      }
    }
  }

  function cellCenter(r, c) {
    return {
      x: boardX + (c + 0.5) * cellSize,
      y: boardY + (r + 0.5) * cellSize
    };
  }

  function pointerToCell(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const c = Math.floor((x - boardX) / cellSize);
    const r = Math.floor((y - boardY) / cellSize);
    if (!state || r < 0 || r >= state.rows || c < 0 || c >= state.cols) return null;
    return { r, c };
  }

  function resizeBoard() {
    if (!boardWrap || !state) return;
    const rect = boardWrap.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = rect.width;
    viewH = rect.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;

    const pad = 16;
    const availW = Math.max(180, viewW - pad * 2);
    const availH = Math.max(180, viewH - pad * 2);
    cellSize = Math.floor(Math.min(availW / state.cols, availH / state.rows));
    const totalW = cellSize * state.cols;
    const totalH = cellSize * state.rows;
    boardX = Math.floor((viewW - totalW) / 2);
    boardY = Math.floor((viewH - totalH) / 2);
  }

  const ro = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => {
        if (mode === 'playing' || mode === 'paused') {
          resizeBoard();
          if (!busy) syncVisualPositionsInstant(displayGrid);
        }
      })
    : null;
  if (ro && boardWrap) ro.observe(boardWrap);
  window.addEventListener('resize', () => {
    if (mode === 'playing' || mode === 'paused') resizeBoard();
    resizeTitleFloat();
    if (!ceoHasMoved) placeCeoDefaultRight();
    else clampCeoToViewport();
  });

  function resizeTitleFloat() {
    if (!titleFloatCanvas) return;
    const r = titleFloatCanvas.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    titleFloatCanvas.width = Math.round(r.width * d);
    titleFloatCanvas.height = Math.round(r.height * d);
    if (titleFloatCtx) titleFloatCtx.setTransform(d, 0, 0, d, 0, 0);
  }

  function delay(ms) {
    return new Promise(resolve => {
      const start = performance.now();
      function step() {
        if (mode === 'paused') {
          setTimeout(step, 80);
          return;
        }
        if (performance.now() - start >= ms) resolve();
        else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Build map of uid -> { r, c } inside a grid snapshot
  function mapTilePositions(grid) {
    const map = new Map();
    if (!grid) return map;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        const t = grid[r][c].tile;
        if (t) map.set(t.uid, { r, c });
      }
    }
    return map;
  }

  // Run one smooth visual wave: anticipation -> pop/converge -> special FX -> gravity bounce!
  async function playAnimatedWave(wave) {
    const colorMap = Engine.TILE_META.map(m => m.color);
    const hasBigFX = wave.beams.length > 0 || !!wave.megaCombo || wave.specials.length > 0;

    // Show pre-pop board snapshot clearly
    if (wave.gridBefore) {
      displayGrid = cloneDisplayGrid(wave.gridBefore);
    }

    // 1. Register pop / converge animations for cleared tiles
    popAnims.clear();
    const spawnByCleared = new Map();
    if (wave.matchGroups) {
      for (const g of wave.matchGroups) {
        if (g.spawnSpecial && g.spawnAt) {
          for (const cell of g.cells) {
            if (cell.r !== g.spawnAt.r || cell.c !== g.spawnAt.c) {
              spawnByCleared.set(`${cell.r},${cell.c}`, g.spawnAt);
            }
          }
        }
      }
    }

    const popDur = hasBigFX ? 0.28 : 0.23;
    for (const cl of wave.cleared) {
      const targetPos = spawnByCleared.get(`${cl.r},${cl.c}`) || null;
      popAnims.set(cl.uid, {
        t: 0,
        dur: popDur,
        targetPos,
        color: cl.color >= 0 ? colorMap[cl.color] : '#FFE57F'
      });
    }

    // Trigger special beams/lasers/ducks right at anticipation peak
    if (wave.beams.length > 0) {
      Audio.play('colorBomb');
      for (const bm of wave.beams) {
        const col = bm.color >= 0 ? colorMap[bm.color] : '#FFE38A';
        spawnBeam(bm.from, bm.targets, col);
      }
      trauma = Math.min(1, trauma + 0.58);
      boardFlash = Math.max(boardFlash, 0.45);
      hitstop = Math.max(hitstop, 0.055);
    }
    for (const sp of wave.specials) {
      const pt = cellCenter(sp.r, sp.c);
      const col = sp.color >= 0 ? colorMap[sp.color] : '#FFE38A';
      if (sp.special === 'stripedH' || sp.special === 'stripedV') {
        Audio.play('striped');
        spawnLaser(sp.r, sp.c, sp.special === 'stripedH', col);
        trauma = Math.min(1, trauma + 0.28);
        hitstop = Math.max(hitstop, 0.032);
      } else if (sp.special === 'wrapped') {
        Audio.play('wrapped');
        spawnRing(pt.x, pt.y, cellSize * (sp.big ? 3.5 : 2.2), '#FFE38A', 0.48, 8);
        spawnRing(pt.x, pt.y, cellSize * (sp.big ? 2.4 : 1.5), '#FFFFFF', 0.3, 5);
        burstParticles(pt.x, pt.y, '#FFB84D', sp.big ? 30 : 20, 260, 1);
        trauma = Math.min(1, trauma + (sp.big ? 0.72 : 0.48));
        boardFlash = Math.max(boardFlash, sp.big ? 0.5 : 0.28);
        hitstop = Math.max(hitstop, 0.06);
      }
    }
    for (const dk of wave.ducks) {
      Audio.play('duck');
      spawnDuckFlight(dk.from, dk.to, '#FFCF2E');
    }

    if (wave.cleared.length > 0 && !wave.specials.length && !wave.beams.length) {
      Audio.play('match', wave.combo);
    }

    // Play per-match cluster score popups
    if (wave.matchGroups && wave.matchGroups.length) {
      for (const g of wave.matchGroups) {
        let ar = 0, ac = 0;
        for (const p of g.cells) { ar += p.r; ac += p.c; }
        const pt = cellCenter(ar / g.cells.length, ac / g.cells.length);
        const pts = Math.round(g.cells.length * 60 * Math.max(1, wave.combo));
        spawnFloatingText(`+${pts}`, pt.x, pt.y, '#FFFFFF', 0.68, 0.78, true);
      }
    }

    // Wait for pop climax
    await delay(Math.round(popDur * 820));

    // Burst particles cleanly when tiles pop + launch glowing reward orbs!
    trayGlow = Math.min(1, trayGlow + 0.32 + Math.min(0.45, (wave.combo || 1) * 0.14));
    if ((wave.combo || 0) >= 2 || hasBigFX) {
      spawnFrameWave(hasBigFX ? '#FFE88A' : 'rgba(244, 201, 122, 0.9)', hasBigFX ? 0.58 : 0.44);
    }
    const maxOrbs = Math.min(10, Math.max(3, Math.ceil(wave.cleared.length / 1.5)));
    const totalDelta = typeof wave.scoreAfter === 'number' ? Math.max(0, wave.scoreAfter - displayScore) : 0;
    const perOrbScore = maxOrbs > 0 ? totalDelta / maxOrbs : 0;
    let orbsSent = 0;
    for (const cl of wave.cleared) {
      const pt = cellCenter(cl.r, cl.c);
      const col = cl.color >= 0 ? colorMap[cl.color] : '#FFE57F';
      burstParticles(pt.x, pt.y, col, wave.cleared.length > 10 ? 11 : 16, 225);
      if ((wave.combo || 0) >= 2 && Math.random() < 0.45) {
        spawnRing(pt.x, pt.y, cellSize * 0.68, col, 0.3, 4);
      }
      if (orbsSent < maxOrbs) {
        spawnOrb(pt.x, pt.y, col, 0.46 + orbsSent * 0.045, perOrbScore);
        orbsSent++;
      }
    }
    // Fly goal orbs to the Goals counter when clearing objectives/gifts
    if (hudGoals && (wave.jellyHits.length > 0 || wave.frostingHits.length > 0 || wave.ingredientsExited.length > 0)) {
      const gr = hudGoals.getBoundingClientRect();
      const cr = canvas.getBoundingClientRect();
      if (gr.width > 0) {
        const hitList = [...wave.ingredientsExited, ...wave.jellyHits.slice(0, 2), ...wave.frostingHits.slice(0, 2)];
        hitList.forEach((h, hi) => {
          const pt = cellCenter(h.r, h.c);
          spawnScreenOrb(cr.left + pt.x, cr.top + pt.y, gr.left + gr.width * 0.5, gr.top + gr.height * 0.5, '#7DE8FF', 0.44 + hi * 0.06);
        });
      }
    }
    if (wave.jellyHits.length > 0) {
      Audio.play('jelly');
      for (const j of wave.jellyHits) {
        const pt = cellCenter(j.r, j.c);
        spawnRing(pt.x, pt.y, cellSize * 0.72, '#89EAFF', 0.32, 5);
        burstParticles(pt.x, pt.y, '#7CEBFF', 6, 125, 2);
      }
    }
    if (wave.frostingHits.length > 0) {
      Audio.play('frosting');
      for (const f of wave.frostingHits) {
        const pt = cellCenter(f.r, f.c);
        burstParticles(pt.x, pt.y, '#FFFFFF', 11, 155, 0);
      }
    }
    if (wave.lockHits.length > 0) {
      Audio.play('lock');
      for (const l of wave.lockHits) {
        const pt = cellCenter(l.r, l.c);
        burstParticles(pt.x, pt.y, '#F4C979', 10, 180, 3);
      }
    }
    if (wave.blanketHits.length > 0) {
      Audio.play('blanket');
      for (const b of wave.blanketHits) {
        const pt = cellCenter(b.r, b.c);
        burstParticles(pt.x, pt.y, '#CC3A54', 11, 145, 3);
      }
    }
    if (wave.ingredientsExited.length > 0) {
      Audio.play('ingredient');
      for (const ex of wave.ingredientsExited) {
        const pt = cellCenter(ex.r, ex.c);
        burstParticles(pt.x, pt.y, '#FFD666', 22, 230, 1);
        spawnStarburstAnim(pt.x, pt.y, cellSize * 1.4, '#FFE98A', 0.6);
        spawnFloatingText('GIFT +1000', pt.x, pt.y - 16, '#FFE38A', 1.1, 1.2);
      }
    }
    for (const dk of wave.ducks) {
      const tpt = cellCenter(dk.to.r, dk.to.c);
      burstParticles(tpt.x, tpt.y, '#7CE6FF', 12, 165, 2);
      spawnRing(tpt.x, tpt.y, cellSize * 0.85, '#FFE88A', 0.34, 5);
    }

    // Bounce mascot & mini pixel monkey on combos or specials
    if (mascotImg && (wave.cleared.length > 0)) {
      mascotImg.classList.remove('pop');
      void mascotImg.offsetWidth;
      mascotImg.classList.add('pop');
    }

    // Update combo badge & praise banner
    setComboBadge(wave.combo);
    if (wave.comboName) {
      const cx = boardX + (state.cols * cellSize) / 2;
      const cy = boardY + (state.rows * cellSize) * 0.45;
      const big = wave.combo >= 4 || !!wave.megaCombo;
      spawnFloatingText(wave.comboName, cx, cy, big ? '#FFE67A' : '#FFFFFF', big ? 1.35 : 1.05, big ? 1.25 : 0.92);
      if (wave.combo >= 2 || wave.megaCombo) {
        setHudPixelMood(wave.combo >= 4 || wave.megaCombo ? 'love' : 'cheer', 1800);
        if (hudPixel) {
          const hr = hudPixel.getBoundingClientRect();
          if (hr.width > 0) spawnFxSparks(hr.left + hr.width / 2, hr.top + hr.height / 2, '#FFE88A', 10, 95);
        }
      }
      if (wave.combo >= 3 || wave.megaCombo) {
        Audio.play('praise', wave.combo);
        const [mSrc, mLine] = PRAISE_QUIPS[(wave.combo + Math.floor(Math.random() * 2)) % PRAISE_QUIPS.length];
        setMascot(mSrc, wave.megaCombo ? `${wave.megaCombo}!` : mLine, 2200);
        if (wave.combo >= 5 || wave.megaCombo) {
          if (!ceoIsPicked) {
            setCeoMood('panic', 'is-panic', 2200);
            setCeoSpeech(pickCeoLine('comboBig', CEO_COMBO_BIG_LINES), 2800);
          }
        } else if (Math.random() < 0.78) {
          if (!ceoIsPicked) {
            setCeoMood(Math.random() < 0.5 ? 'clap' : 'smug', Math.random() < 0.5 ? 'is-clap' : 'is-smug', 2000);
            setCeoSpeech(pickCeoLine('impressed', CEO_IMPRESSED_LINES), 2400);
          }
        }
      }
    }

    // 2. Materialize newly forged specials on gridAfterPop!
    popAnims.clear();
    if (wave.gridAfterPop) {
      displayGrid = cloneDisplayGrid(wave.gridAfterPop);
    }
    if (wave.spawned && wave.spawned.length > 0) {
      Audio.play('specialCreate');
      if (!ceoIsPicked && Math.random() < 0.45 && (!state.timeLimit && state.movesLeft > 5)) {
        setCeoMood('cool', 'is-cool', 1900);
        setCeoSpeech(pickCeoLine('special', CEO_SPECIAL_LINES), 2400);
      }
      for (const sp of wave.spawned) {
        const pt = cellCenter(sp.r, sp.c);
        spawnRing(pt.x, pt.y, cellSize * 1.15, '#FFE680', 0.46, 6);
        spawnStarburstAnim(pt.x, pt.y, cellSize * 1.35, '#FFE98A', 0.56);
        burstParticles(pt.x, pt.y, '#FFF2A6', 16, 165, 1);
        trayGlow = Math.min(1, trayGlow + 0.35);
        tileVisuals.set(sp.tile.uid, {
          x: boardX + sp.c * cellSize,
          y: boardY + sp.r * cellSize,
          sx: 0.4, sy: 0.4, alpha: 1, scale: 1.38, rot: 0,
          tween: null, bounceT: 0.28
        });
      }
      await delay(145);
    }

    // 3. Smooth Gravity Fall & Elastic Settle into gridAfterFall!
    const preFallPos = mapTilePositions(wave.gridAfterPop || displayGrid);
    if (wave.gridAfterFall) {
      displayGrid = cloneDisplayGrid(wave.gridAfterFall);
    }

    // Count how many refilled tiles spawn per column so they stack neatly above top!
    const refillByCol = new Map();
    if (wave.refilled) {
      for (const rf of wave.refilled) {
        if (!refillByCol.has(rf.c)) refillByCol.set(rf.c, []);
        refillByCol.get(rf.c).push(rf);
      }
    }
    const refillOffsetMap = new Map();
    refillByCol.forEach((arr) => {
      arr.sort((a, b) => b.r - a.r); // lowest slot drops first!
      arr.forEach((rf, idx) => {
        refillOffsetMap.set(rf.tile.uid, idx + 1);
      });
    });

    let maxFallMs = 130;
    let fallCount = 0;
    for (let r = 0; r < displayGrid.length; r++) {
      for (let c = 0; c < displayGrid[0].length; c++) {
        const t = displayGrid[r][c].tile;
        if (!t) continue;
        const toX = boardX + c * cellSize;
        const toY = boardY + r * cellSize;
        const old = preFallPos.get(t.uid);
        const mvInfo = wave.moved ? wave.moved.find(m => m.uid === t.uid && m.teleport) : null;
        if (old && (old.r !== r || old.c !== c)) {
          const fromX = boardX + old.c * cellSize;
          const fromY = boardY + old.r * cellSize;
          if (mvInfo) {
            Audio.play('portal');
            spawnRing(fromX + cellSize / 2, fromY + cellSize / 2, cellSize * 0.9, '#62D8FF', 0.36, 5);
            spawnRing(toX + cellSize / 2, toY + cellSize / 2, cellSize * 0.9, '#FFE066', 0.36, 5);
          }
          const dist = Math.hypot(r - old.r, c - old.c);
          const delaySec = c * 0.012;
          const durSec = mvInfo ? 0.22 : (0.14 + Math.min(0.28, dist * 0.042));
          tileVisuals.set(t.uid, {
            x: fromX, y: fromY, sx: mvInfo ? 0.35 : 1, sy: mvInfo ? 0.35 : 1, alpha: 1, scale: mvInfo ? 0.6 : 1, rot: 0,
            tween: { kind: 'fall', fromX: mvInfo ? toX : fromX, fromY: mvInfo ? toY - cellSize * 0.35 : fromY, toX, toY, t: 0, delay: delaySec, dur: durSec, landed: false, silent: false },
            bounceT: 0
          });
          maxFallMs = Math.max(maxFallMs, (delaySec + durSec) * 1000 + 85);
          fallCount++;
        } else if (!old && refillOffsetMap.has(t.uid)) {
          const stack = refillOffsetMap.get(t.uid);
          const fromY = boardY - cellSize * (stack + 0.35);
          const dist = (toY - fromY) / Math.max(1, cellSize);
          const delaySec = c * 0.014;
          const durSec = 0.16 + Math.min(0.32, dist * 0.04);
          tileVisuals.set(t.uid, {
            x: toX, y: fromY, sx: 1, sy: 1, alpha: 1, scale: 1, rot: 0,
            tween: { kind: 'fall', fromX: toX, fromY, toX, toY, t: 0, delay: delaySec, dur: durSec, landed: false, silent: false },
            bounceT: 0
          });
          maxFallMs = Math.max(maxFallMs, (delaySec + durSec) * 1000 + 85);
          fallCount++;
        }
      }
    }

    // Update live HUD metrics cleanly after this wave settles
    if (typeof wave.scoreAfter === 'number') {
      const gained = wave.scoreAfter > displayScore;
      displayScore = wave.scoreAfter;
      if (gained) pulseHudEl(hudScore);
    }
    if (wave.objectivesAfter) displayObjectives = wave.objectivesAfter;
    updateHUD();

    if (fallCount > 0) {
      await delay(Math.min(480, maxFallMs));
    } else {
      await delay(100);
    }
  }

  async function trySwap(a, b) {
    if (busy || !state || state.status !== 'playing') return;
    if (!Engine.isAdjacent(a, b)) return;

    const freeSwap = activeBooster === 'swap' && save.boosters.swap > 0;
    const check = Engine.canMakeSwap(state, a, b, freeSwap);

    busy = true;
    selected = null;
    hintPair = null;
    idleTimer = 0;
    pointerDrag = null;

    const tileA = displayGrid[a.r][a.c].tile;
    const tileB = displayGrid[b.r][b.c].tile;
    const ptA = { x: boardX + a.c * cellSize, y: boardY + a.r * cellSize };
    const ptB = { x: boardX + b.c * cellSize, y: boardY + b.r * cellSize };

    if (!check.valid) {
      Audio.play('invalid');
      setHudPixelMood('bonk', 900);
      if (Math.random() < 0.55) triggerCeoSmug(CEO_INVALID_LINES, 1900);
      // Authentic Candy Crush glide -> bump -> elastic bounce-back!
      if (tileA && tileB) {
        swapAnim = {
          uidA: tileA.uid, uidB: tileB.uid,
          fromA: ptA, toA: ptB,
          fromB: ptB, toB: ptA,
          t: 0, dur: 0.34,
          invalid: true
        };
        await delay(350);
        swapAnim = null;
      }
      busy = false;
      return;
    }

    Audio.play('swap');
    // Execute logical swap & get full animation timeline
    const result = Engine.performSwap(state, a, b, { freeSwap });
    displayMoves = state.movesLeft;
    Audio.setUrgent(state.movesLeft <= 5 && state.status === 'playing');
    updateHUD();

    if (freeSwap) {
      if (!DEV_MODE) save.boosters.swap = Math.max(0, save.boosters.swap - 1);
      activeBooster = null;
      persistSave();
      updateBoostersUI();
    }

    // 1. TRUE Smooth Swap Slide Animation!
    if (tileA && tileB) {
      displayGrid = cloneDisplayGrid(result.gridBeforeSwap);
      swapAnim = {
        uidA: tileA.uid, uidB: tileB.uid,
        fromA: ptA, toA: ptB,
        fromB: ptB, toB: ptA,
        t: 0, dur: 0.175,
        invalid: false
      };
      await delay(185);
      swapAnim = null;
    }

    // Lock tiles into post-swap grid cleanly with zero teleport!
    displayGrid = cloneDisplayGrid(result.gridAfterSwap);
    syncVisualPositionsInstant(displayGrid);

    // 2. Play every wave smoothly with anticipation, pops, special FX & gravity bounce
    for (let i = 0; i < result.waves.length; i++) {
      await playAnimatedWave(result.waves[i]);
    }

    setComboBadge(0);

    // 3. Conveyor belt shift FX
    if (result.conveyorMoved && result.conveyorMoved.length > 0) {
      Audio.play('conveyor');
      await delay(140);
    }

    // 4. Blanket spread visual
    if (result.blanketSpawn) {
      Audio.play('blanket');
      displayGrid = cloneDisplayGrid(result.finalGrid);
      const pt = cellCenter(result.blanketSpawn.r, result.blanketSpawn.c);
      burstParticles(pt.x, pt.y, '#CC3A54', 12, 125, 3);
      spawnFloatingText('BURRITO SPREAD!', pt.x, pt.y - 12, '#FFA0AE', 0.85, 0.95);
      await delay(220);
    }

    // 5. World 9 Jungle CEO Sabotage event!
    if (result.bossEvent) {
      Audio.play('bossSabotage');
      document.body.classList.remove('is-sabotage');
      void document.body.offsetWidth;
      document.body.classList.add('is-sabotage');
      trauma = Math.min(1, trauma + 0.65);
      displayGrid = cloneDisplayGrid(result.finalGrid);
      const pt = cellCenter(result.bossEvent.r, result.bossEvent.c);
      const lbl = result.bossEvent.kind === 'bomb' ? 'CEO BOMB!' : result.bossEvent.kind === 'lock' ? 'CEO LOCK!' : 'CEO BURRITO!';
      spawnRing(pt.x, pt.y, cellSize * 1.4, '#C878FF', 0.52, 7);
      burstParticles(pt.x, pt.y, '#B46CFF', 18, 195, 1);
      spawnFloatingText(lbl, pt.x, pt.y - 14, '#E2B8FF', 1.05, 1.35);
      setCeoMood('scheme', 'is-scheme', 2400);
      setCeoSpeech(pickCeoLine('bossSabotage', CEO_BOSS_SABOTAGE_LINES), 3200);
      await delay(300);
    }

    // 6. Ticking Bomb explosion!
    if (result.bombExploded) {
      Audio.play('bombBoom');
      trauma = 1;
      const pt = cellCenter(result.bombExploded.r, result.bombExploded.c);
      spawnRing(pt.x, pt.y, cellSize * 2.8, '#FF5C74', 0.6, 10);
      burstParticles(pt.x, pt.y, '#FF884D', 32, 260, 1);
      spawnFloatingText('BOOM!', pt.x, pt.y - 12, '#FF8894', 1.5, 1.4);
      await delay(460);
    }

    // 7. Dead-board Swirl Shuffle!
    if (result.shuffled) {
      await playShuffleAnim(result.finalGrid);
    } else if (result.finalGrid) {
      displayGrid = cloneDisplayGrid(result.finalGrid);
    }

    displayScore = state.score;
    displayMoves = state.movesLeft;
    displayObjectives = state.objectives.map(o => ({ ...o }));
    updateHUD();

    if (state.status === 'won') {
      await runSugarCrushAndWin();
    } else if (state.status === 'lost') {
      await showLoseModal();
    } else {
      checkCeoMock();
    }

    busy = false;
  }

  async function playShuffleAnim(targetGrid) {
    Audio.play('shuffle');
    const cx = boardX + (state.cols * cellSize) / 2;
    const cy = boardY + (state.rows * cellSize) / 2;
    spawnFloatingText('SHUFFLING!', cx, cy, '#FFE38A', 1.2, 1.0);
    shuffleAnim = { t: 0, dur: 0.42 };
    await delay(210);
    if (targetGrid) {
      displayGrid = cloneDisplayGrid(targetGrid);
      syncVisualPositionsInstant(displayGrid);
    }
    await delay(230);
    shuffleAnim = null;
  }

  async function trySnipCell(r, c) {
    if (busy || !state || state.status !== 'playing') return;
    if (!DEV_MODE && save.boosters.snip <= 0) return;

    busy = true;
    const res = Engine.applySnipBooster(state, r, c);
    if (!res.valid) {
      Audio.play('invalid');
      busy = false;
      return;
    }

    spawnSnipFlash(r, c);
    Audio.play('snip');
    if (!DEV_MODE) save.boosters.snip = Math.max(0, save.boosters.snip - 1);
    activeBooster = null;
    persistSave();
    updateBoostersUI();
    await delay(210);

    for (const w of res.waves) {
      await playAnimatedWave(w);
    }
    if (res.shuffled) await playShuffleAnim(res.finalGrid);
    else if (res.finalGrid) displayGrid = cloneDisplayGrid(res.finalGrid);

    displayScore = state.score;
    displayObjectives = state.objectives.map(o => ({ ...o }));
    updateHUD();
    if (state.status === 'won') await runSugarCrushAndWin();
    busy = false;
  }

  async function tryZapCell(r, c) {
    if (busy || !state || state.status !== 'playing') return;
    if (!DEV_MODE && save.boosters.zap <= 0) return;

    busy = true;
    const res = Engine.applyZapBooster(state, r, c);
    if (!res.valid) {
      Audio.play('invalid');
      busy = false;
      return;
    }

    Audio.play('zap');
    if (!DEV_MODE) save.boosters.zap = Math.max(0, save.boosters.zap - 1);
    activeBooster = null;
    persistSave();
    updateBoostersUI();
    trauma = Math.min(1, trauma + 0.55);

    for (const w of res.waves) {
      await playAnimatedWave(w);
    }
    if (res.shuffled) await playShuffleAnim(res.finalGrid);
    else if (res.finalGrid) displayGrid = cloneDisplayGrid(res.finalGrid);

    displayScore = state.score;
    displayObjectives = state.objectives.map(o => ({ ...o }));
    updateHUD();
    if (state.status === 'won') await runSugarCrushAndWin();
    busy = false;
  }

  async function runSugarCrushAndWin() {
    sugarCrushActive = true;
    Audio.setUrgent(false);
    const cx = boardX + (state.cols * cellSize) / 2;
    const cy = boardY + (state.rows * cellSize) * 0.45;
    if (state.movesLeft > 0) {
      Audio.play('sugarCrush');
      spawnFloatingText('SUGAR CRUSH!', cx, cy, '#FFE880', 1.45, 1.25);
      setMascot('assets/sth-fin-sparkler.webp?v=9', 'Bonus Sugar Crush!!', 0);
      await delay(650);

      let steps = 0;
      while (state.movesLeft > 0 && steps < 10) {
        steps++;
        const ev = Engine.triggerSugarCrushStep(state);
        if (!ev) break;
        displayMoves = state.movesLeft;
        updateHUD();
        if (ev.sugarPick) {
          Audio.play('sugarArc');
          spawnSugarArc(ev.sugarPick);
          await delay(140);
        }
        await playAnimatedWave(ev);
      }
      if (state.movesLeft > 0) {
        state.score += state.movesLeft * 500;
        state.movesLeft = 0;
        displayMoves = 0;
        displayScore = state.score;
        updateHUD();
      }
      await delay(300);
    }

    const starsEarned = Engine.calculateStars(state);
    const prevStars = save.stars[state.level.id] || 0;
    const prevBest = save.best[state.level.id] || 0;
    if (starsEarned > prevStars) save.stars[state.level.id] = starsEarned;
    if (state.score > prevBest) save.best[state.level.id] = state.score;

    // Increment win streak & earn Banana Coins based on stars + Keepsake Tree perk!
    save.streak = (save.streak || 0) + 1;
    const coinMap = { 1: 20, 2: 35, 3: 60 };
    const perks = getActivePerks();
    const coinsEarned = (coinMap[starsEarned] || 20) + perks.bonusCoins;
    save.coins += coinsEarned;

    let rewardParts = [];
    if (!DEV_MODE && state.level.id >= save.unlockedLevel && state.level.id < Levels.TOTAL_LEVELS) {
      save.unlockedLevel = Math.max(save.unlockedLevel, state.level.id + 1);
    }

    const lvlReward = Levels.getRewardForLevel ? Levels.getRewardForLevel(state.level.id) : null;
    let claimedNow = false;
    if (lvlReward && !save.claimedRewards[state.level.id]) {
      save.claimedRewards[state.level.id] = true;
      claimedNow = true;
      if (lvlReward.snip) { save.boosters.snip += lvlReward.snip; rewardParts.push(`+${lvlReward.snip} Snip`); }
      if (lvlReward.swap) { save.boosters.swap += lvlReward.swap; rewardParts.push(`+${lvlReward.swap} Switch`); }
      if (lvlReward.blow) { save.boosters.blow += lvlReward.blow; rewardParts.push(`+${lvlReward.blow} Blow`); }
      if (lvlReward.zap) { save.boosters.zap += lvlReward.zap; rewardParts.push(`+${lvlReward.zap} Cross Zap`); }
      if (lvlReward.preStriped) { save.preBoosters.preStriped += lvlReward.preStriped; rewardParts.push(`+${lvlReward.preStriped} Striped Start`); }
      if (lvlReward.preWrapped) { save.preBoosters.preWrapped += lvlReward.preWrapped; rewardParts.push(`+${lvlReward.preWrapped} Wrapped Start`); }
      if (lvlReward.preColor) { save.preBoosters.preColor += lvlReward.preColor; rewardParts.push(`+${lvlReward.preColor} Disco Start`); }
      if (lvlReward.coins) { save.coins += lvlReward.coins; rewardParts.push(`+${lvlReward.coins} bonus coins`); }
      if (typeof lvlReward.postcard === 'number' && !save.unlockedPostcards.includes(lvlReward.postcard)) {
        save.unlockedPostcards.push(lvlReward.postcard);
        const pw = Levels.getWorld(lvlReward.postcard);
        const ornTitle = pw.ornament ? pw.ornament.title : pw.postcard.title;
        rewardParts.push(`Keepsake Tree Ornament: "${ornTitle}"`);
      }
    }
    const rewardText = rewardParts.length ? `Reward unlocked: ${rewardParts.join(', ')}!` : '';

    persistSave();
    updateBoostersUI();
    updateMetaCounters();

    Audio.play('win');
    if (claimedNow) setTimeout(() => Audio.play('reward'), 360);
    setHudPixelMood(save.streak >= 3 ? 'crown' : 'cheer', 0);
    setCeoMood(save.streak >= 2 ? 'dance' : 'clap', save.streak >= 2 ? 'is-dance' : 'is-clap', 4200);
    setCeoSpeech(pickCeoLine('win', CEO_WIN_LINES), 4200);
    // Grand full-viewport victory confetti & fireworks spectacle!
    spawnConfettiBurst(fxW * 0.28, fxH * 0.34, 48, 360);
    spawnConfettiBurst(fxW * 0.72, fxH * 0.34, 48, 360);
    setTimeout(() => spawnConfettiBurst(fxW * 0.5, fxH * 0.24, 52, 420), 280);
    setTimeout(() => spawnFxSparks(fxW * 0.5, fxH * 0.28, '#FFE880', 22, 240), 420);

    winTitle.textContent = state.level.id === Levels.TOTAL_LEVELS ? 'Champion of Bananas!' : `Level ${state.level.id} Cleared!`;
    winScore.textContent = state.score.toLocaleString();
    winBest.textContent = save.best[state.level.id].toLocaleString();
    winMoves.textContent = state.maxCombo + '×';
    if (winCoins) {
      const perkTag = perks.bonusCoins > 0 ? ` (incl. +${perks.bonusCoins} Tree bonus)` : '';
      winCoins.textContent = `+${coinsEarned} Banana Coins${perkTag} · Streak ${save.streak}`;
      winCoins.hidden = false;
    }
    winReward.textContent = rewardText;
    winReward.hidden = !rewardText;
    winMascot.src = starsEarned === 3 ? 'assets/sth-fin-jump.webp?v=9' : 'assets/sth-shop-stars.webp?v=9';
    winNextBtn.textContent = state.level.id < Levels.TOTAL_LEVELS ? 'Next Level' : 'Level Map';

    winStarsEl.innerHTML = [1, 2, 3].map(n => `<span class="mc-mstar" data-idx="${n}">${SVG_STAR}</span>`).join('');
    setMode('gameover');
    winModal.hidden = false;
    loseModal.hidden = true;
    sugarCrushActive = false;

    for (let n = 1; n <= starsEarned; n++) {
      setTimeout(() => {
        const el = winStarsEl.querySelector(`[data-idx="${n}"]`);
        if (el) {
          el.classList.add('lit');
          const r = el.getBoundingClientRect();
          if (r.width > 0) spawnFxSparks(r.left + r.width / 2, r.top + r.height / 2, '#FFE880', 16, 175);
        }
        Audio.play('star', n);
      }, 240 * n);
    }
  }

  async function showLoseModal() {
    save.streak = 0;
    persistSave();
    updateMetaCounters();
    Audio.setUrgent(false);
    Audio.play('lose');
    const reason = state.lossReason || 'moves';
    const loseHeadline = reason === 'bomb' ? 'Bomb Exploded!' : reason === 'timeout' ? 'Time’s Up!' : 'Out of Moves';
    const loseSub = reason === 'bomb' ? 'Boom… defuse ticking bombs first!' : reason === 'timeout' ? 'Clock hit zero!' : 'Bonk… out of moves!';
    const ceoBurn = pickCeoLine('lose', CEO_LOSE_LINES);
    if (loseTitle) loseTitle.textContent = loseHeadline;
    if (loseCeoTag) loseCeoTag.textContent = `Jungle CEO: "${ceoBurn}"`;
    setMascot('assets/sth-bonk.webp?v=9', loseSub, 0);
    setHudPixelMood('bonk', 0);
    setCeoMood('mock', 'is-mock', 0);
    setCeoSpeech(ceoBurn, 0);
    await delay(400);

    const remaining = state.objectives
      .filter(o => o.done < o.total)
      .map(o => {
        const left = o.total - o.done;
        if (o.type === 'color') return `${left} ${Engine.TILE_META[o.color].name}`;
        if (o.type === 'jelly') return `${left} Suds`;
        if (o.type === 'frosting') return `${left} Foam`;
        if (o.type === 'locks') return `${left} Locks`;
        if (o.type === 'ingredients') return `${left} Gifts`;
        if (o.type === 'special') return `${left} Specials`;
        return `${left.toLocaleString()} pts`;
      });

    loseScore.textContent = state.score.toLocaleString();
    loseGoalText.textContent = remaining.length ? `Still needed: ${remaining.join(' · ')}` : 'So close!';
    loseMascot.src = 'assets/sth-bonk.webp?v=9';

    setMode('gameover');
    loseModal.hidden = false;
    winModal.hidden = true;
  }

  // ==================== LIVE AMBIENT WORLD FX CANVAS ====================
  const worldFxParticles = Array.from({ length: 44 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    s: 0.4 + Math.random() * 1.15,
    spd: 0.025 + Math.random() * 0.06,
    phase: Math.random() * Math.PI * 2,
    idx: i
  }));
  let worldFxW = 0;
  let worldFxH = 0;
  function resizeWorldFx() {
    if (!worldFxCanvas || !worldFxCtx) return;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    worldFxW = window.innerWidth;
    worldFxH = window.innerHeight;
    worldFxCanvas.width = Math.round(worldFxW * d);
    worldFxCanvas.height = Math.round(worldFxH * d);
    worldFxCtx.setTransform(d, 0, 0, d, 0, 0);
  }
  resizeWorldFx();
  window.addEventListener('resize', resizeWorldFx);

  function renderWorldFx(dt) {
    if (!worldFxCtx || !worldFxCanvas || mode === 'map') return;
    worldFxCtx.clearRect(0, 0, worldFxW, worldFxH);
    const fx = activeWorldFx;
    const t = animTime;
    for (const p of worldFxParticles) {
      if (fx === 'winter' || fx === 'salon' || fx === 'dream' || fx === 'boss') {
        p.y += p.spd * dt * (fx === 'winter' ? 1.15 : fx === 'boss' ? 0.55 : 0.72);
        if (p.y > 1.06) { p.y = -0.06; p.x = Math.random(); }
      } else {
        p.y -= p.spd * dt * (fx === 'bath' ? 0.95 : 0.65);
        if (p.y < -0.06) { p.y = 1.06; p.x = Math.random(); }
      }
      const x = p.x * worldFxW + Math.sin(t * 1.2 + p.phase) * (fx === 'winter' ? 24 : 18);
      const y = p.y * worldFxH;
      const pulse = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);

      worldFxCtx.save();
      if (fx === 'winter') {
        worldFxCtx.globalAlpha = 0.25 + 0.45 * pulse;
        worldFxCtx.fillStyle = p.idx % 3 === 0 ? '#9beaff' : '#FFFFFF';
        worldFxCtx.beginPath(); worldFxCtx.arc(x, y, 2 + p.s * 2.6, 0, Math.PI * 2); worldFxCtx.fill();
      } else if (fx === 'portal') {
        worldFxCtx.globalAlpha = 0.28 + 0.35 * pulse;
        worldFxCtx.strokeStyle = p.idx % 2 === 0 ? '#62d8ff' : '#ffba52';
        worldFxCtx.lineWidth = 1.6;
        worldFxCtx.beginPath(); worldFxCtx.arc(x, y, 3 + p.s * 4.2, 0, Math.PI * 2); worldFxCtx.stroke();
      } else if (fx === 'neon' || fx === 'boss') {
        worldFxCtx.globalAlpha = (fx === 'boss' ? 0.22 : 0.16) + 0.26 * pulse;
        worldFxCtx.fillStyle = p.idx % 3 === 0 ? '#c87cff' : (p.idx % 3 === 1 ? '#ff72c6' : '#ffd870');
        worldFxCtx.beginPath(); worldFxCtx.arc(x, y, 2.5 + p.s * 3.8, 0, Math.PI * 2); worldFxCtx.fill();
      } else if (fx === 'salon') {
        worldFxCtx.globalAlpha = 0.38;
        worldFxCtx.translate(x, y); worldFxCtx.rotate(t + p.phase);
        worldFxCtx.fillStyle = '#ffc2dc';
        worldFxCtx.beginPath(); worldFxCtx.ellipse(0, 0, 4 * p.s, 2.2 * p.s, 0, 0, Math.PI * 2); worldFxCtx.fill();
      } else if (fx === 'bath') {
        worldFxCtx.globalAlpha = 0.28;
        worldFxCtx.strokeStyle = '#b4f5ff';
        worldFxCtx.lineWidth = 1.3;
        worldFxCtx.beginPath(); worldFxCtx.arc(x, y, 3 + p.s * 5, 0, Math.PI * 2); worldFxCtx.stroke();
      } else {
        worldFxCtx.globalAlpha = 0.18 + 0.34 * pulse;
        worldFxCtx.fillStyle = fx === 'aurora' ? '#7bfbd0' : '#ffe894';
        worldFxCtx.beginPath(); worldFxCtx.arc(x, y, 1.8 + p.s * 2.4, 0, Math.PI * 2); worldFxCtx.fill();
      }
      worldFxCtx.restore();
    }
    if (fx === 'boss') {
      worldFxCtx.save();
      const beamX = worldFxW * (0.5 + Math.sin(t * 0.55) * 0.32);
      const bg = worldFxCtx.createRadialGradient(beamX, 0, 10, beamX, worldFxH * 0.45, worldFxW * 0.5);
      bg.addColorStop(0, 'rgba(186, 104, 255, 0.22)');
      bg.addColorStop(1, 'rgba(186, 104, 255, 0)');
      worldFxCtx.fillStyle = bg;
      worldFxCtx.fillRect(0, 0, worldFxW, worldFxH);
      worldFxCtx.restore();
    }
  }

  // Render Loop
  function updateAndRender(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(rawDt, 0.05);

    if (mode === 'title' && titleFloatCtx && titleFloatCanvas) {
      drawTitleFloaters(dt);
    }

    if ((mode === 'playing' || mode === 'gameover') && state && displayGrid) {
      if (hitstop > 0) {
        hitstop = Math.max(0, hitstop - dt);
      } else if (mode === 'playing') {
        animTime += dt;
        // Timed Blitz live countdown
        if (state.timeLimit > 0 && !sugarCrushActive && state.status === 'playing') {
          const expired = Engine.tickTimer(state, dt);
          if (hudTimer) {
            hudTimer.textContent = formatTimer(state.timeLeft);
            if (timerWrap) timerWrap.classList.toggle('is-urgent', state.timeLeft <= 10);
          }
          const secInt = Math.ceil(state.timeLeft);
          if (secInt <= 10 && secInt > 0 && secInt !== lastTimeWarnSec) {
            lastTimeWarnSec = secInt;
            Audio.play('timeWarn');
            Audio.setUrgent(true);
            if (!ceoLastTimedWarn) {
              ceoLastTimedWarn = true;
              setCeoMood('mock', 'is-mock', 2800);
              setCeoSpeech(pickCeoLine('timed', CEO_TIMED_LINES), 3200);
            }
          }
          if (expired && !busy) {
            busy = true;
            showLoseModal().finally(() => { busy = false; });
          }
        }
        if (!busy) {
          idleTimer += dt;
          const hintWait = getActivePerks().hintDelay;
          if (idleTimer >= hintWait && !hintPair && state.status === 'playing') {
            hintPair = Engine.findFirstValidMove(state);
          }
          // Gentle alive CEO banter while player ponders a move!
          if (state.status === 'playing' && !ceoIsPicked && idleTimer - ceoLastIdleBanter >= 22) {
            ceoLastIdleBanter = idleTimer;
            if (!state.timeLimit && state.movesLeft > 5) {
              const mPick = Math.random() < 0.55 ? 'sip' : 'dance';
              setCeoMood(mPick, mPick === 'sip' ? 'is-sip' : 'is-dance', 2600);
              setCeoSpeech(pickCeoLine('idle', CEO_IDLE_LINES), 3400);
            }
          }
        }
      }
      trauma = Math.max(0, trauma - dt * 1.85);
      boardFlash = Math.max(0, boardFlash - dt * 1.4);
      trayGlow = Math.max(0, trayGlow - dt * 1.15);
      renderBoard(dt);
    }
    if (mode === 'playing' || mode === 'title') {
      renderWorldFx(dt);
    }
    updateAndRenderFxOverlay(dt);

    requestAnimationFrame(updateAndRender);
  }

  function drawTitleFloaters(dt) {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = titleFloatCanvas.width / d;
    const h = titleFloatCanvas.height / d;
    if (w === 0 || h === 0) return;
    titleFloatCtx.clearRect(0, 0, w, h);
    animTime += dt;
    for (const f of floaters) {
      f.y -= f.speed * dt;
      if (f.y < -0.14) { f.y = 1.14; f.x = Math.random(); }
      const px = f.x * w + Math.sin(animTime * 1.3 + f.sway) * 20;
      const py = f.y * h;
      const spr = Art.getSprite(`tile_${f.type}`, 128);
      titleFloatCtx.save();
      titleFloatCtx.globalAlpha = f.alpha;
      titleFloatCtx.translate(px, py);
      titleFloatCtx.rotate(Math.sin(animTime * 1.0 + f.sway) * 0.22);
      titleFloatCtx.drawImage(spr, -f.size / 2, -f.size / 2, f.size, f.size);
      titleFloatCtx.restore();
    }
  }

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function renderAmbientMotes(dt) {
    // Gentle swaying diagonal light shafts for atmospheric depth
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const swayX = Math.sin(animTime * 0.35 + s * 2.1) * 42;
      const sx = viewW * (0.2 + s * 0.3) + swayX;
      const sg = ctx.createLinearGradient(sx, 0, sx + 120, viewH);
      sg.addColorStop(0, 'rgba(255, 240, 190, 0.055)');
      sg.addColorStop(0.55, 'rgba(255, 232, 165, 0.025)');
      sg.addColorStop(1, 'rgba(255, 232, 165, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx - 44, 0);
      ctx.lineTo(sx + 48, 0);
      ctx.lineTo(sx + 190, viewH);
      ctx.lineTo(sx + 68, viewH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Shimmering aurora ribbons on Aurora Peak!
    if (currentWorldId === 5) {
      ctx.save();
      for (let b = 0; b < 2; b++) {
        ctx.beginPath();
        const baseY = viewH * (0.14 + b * 0.14);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= viewW; x += 28) {
          const wave = Math.sin(x * 0.006 + animTime * (0.7 + b * 0.35) + b * 2) * 26;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.strokeStyle = b === 0 ? 'rgba(110, 255, 200, 0.16)' : 'rgba(186, 148, 255, 0.14)';
        ctx.lineWidth = 28;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const m of ambientMotes) {
      if (currentWorldId === 3 || currentWorldId === 5 || currentWorldId === 0 || currentWorldId === 1) {
        m.y -= m.spd * dt * (currentWorldId === 3 ? 1.1 : 0.72);
        if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
      } else {
        m.y += m.spd * dt * (currentWorldId === 2 ? 0.95 : 0.55);
        if (m.y > 1.05) { m.y = -0.05; m.x = Math.random(); }
      }
      const mx = m.x * viewW + Math.sin(animTime * (currentWorldId === 2 ? 1.6 : 1.1) + m.drift) * (currentWorldId === 2 ? 26 : 15);
      const my = m.y * viewH;
      const pulse = 0.62 + 0.38 * Math.sin(animTime * 2.2 + m.drift);

      ctx.save();
      ctx.globalAlpha = m.alpha * pulse;
      if (currentWorldId === 3) {
        // Glossy iridescent soap bubbles
        const rad = m.r * 1.85;
        ctx.strokeStyle = '#C8F7FF';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(mx, my, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(mx - rad * 0.34, my - rad * 0.34, Math.max(1.2, rad * 0.24), 0, Math.PI * 2); ctx.fill();
      } else if (currentWorldId === 2) {
        // Spinning cherry blossom petals
        ctx.translate(mx, my);
        ctx.rotate(animTime * 1.4 + m.drift);
        ctx.fillStyle = Math.sin(m.drift) > 0 ? '#FFB8D2' : '#FFE0EC';
        ctx.beginPath();
        ctx.ellipse(0, 0, m.r * 1.6, m.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (currentWorldId === 5) {
        // Rising golden lanterns & emerald aurora sparks
        if (m.r > 4.2) {
          ctx.fillStyle = '#FFD97A';
          drawRoundedRect(mx - m.r * 0.9, my - m.r * 1.1, m.r * 1.8, m.r * 2.2, 3);
          ctx.fill();
          ctx.fillStyle = '#FFFCE0';
          ctx.beginPath(); ctx.arc(mx, my + m.r * 0.2, m.r * 0.45, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = Math.sin(m.drift) > 0 ? '#FFE68A' : '#7BFBD0';
          ctx.beginPath(); ctx.arc(mx, my, m.r * 0.85, 0, Math.PI * 2); ctx.fill();
        }
      } else if (currentWorldId === 4) {
        // Twinkling twilight diamond stars
        const s = m.r * 1.4 * pulse;
        ctx.fillStyle = '#FFF5CC';
        ctx.beginPath();
        ctx.moveTo(mx, my - s); ctx.lineTo(mx + s * 0.35, my - s * 0.35);
        ctx.lineTo(mx + s, my); ctx.lineTo(mx + s * 0.35, my + s * 0.35);
        ctx.lineTo(mx, my + s); ctx.lineTo(mx - s * 0.35, my + s * 0.35);
        ctx.lineTo(mx - s, my); ctx.lineTo(mx - s * 0.35, my - s * 0.35);
        ctx.closePath(); ctx.fill();
      } else if (currentWorldId === 1) {
        // Warm glowing village embers / fireflies
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 2.6);
        g.addColorStop(0, '#FFF2B0');
        g.addColorStop(0.45, 'rgba(255, 198, 72, 0.55)');
        g.addColorStop(1, 'rgba(255, 170, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(mx, my, m.r * 2.6, 0, Math.PI * 2); ctx.fill();
      } else {
        // Banana Jungle golden fireflies
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 2.4);
        g.addColorStop(0, '#FFFFC8');
        g.addColorStop(0.5, 'rgba(220, 255, 120, 0.45)');
        g.addColorStop(1, 'rgba(180, 240, 90, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(mx, my, m.r * 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function renderBoard(dt) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // Subtle world-matched floating atmosphere motes
    renderAmbientMotes(dt);

    // Advance swap & shuffle timers
    if (swapAnim) {
      swapAnim.t += dt;
      animCountDebug++;
    }
    if (shuffleAnim) shuffleAnim.t += dt;

    // Camera trauma shake
    const shake = trauma * trauma * 11;
    if (shake > 0.15) {
      ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    }

    const totalW = state.cols * cellSize;
    const totalH = state.rows * cellSize;
    const boardCX = boardX + totalW / 2;
    const boardCY = boardY + totalH / 2;

    // Outer mahogany & warm gold bevelled storybook tray backing (dynamic combo glow!)
    ctx.save();
    if (trayGlow > 0.02) {
      ctx.shadowColor = `rgba(255, 214, 110, ${Math.min(0.85, trayGlow * 0.85)})`;
      ctx.shadowBlur = 18 + trayGlow * 28;
    }
    drawRoundedRect(boardX - 12, boardY - 12, totalW + 24, totalH + 24, 22);
    const trayG = ctx.createLinearGradient(0, boardY - 12, 0, boardY + totalH + 12);
    trayG.addColorStop(0, 'rgba(38, 25, 22, 0.92)');
    trayG.addColorStop(1, 'rgba(13, 9, 15, 0.95)');
    ctx.fillStyle = trayG;
    ctx.fill();
    ctx.lineWidth = 3 + trayGlow * 1.8;
    ctx.strokeStyle = `rgba(250, 216, 134, ${0.68 + trayGlow * 0.32})`;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inner gold hairline pinstripe
    drawRoundedRect(boardX - 6, boardY - 6, totalW + 12, totalH + 12, 16);
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(255, 238, 186, ${0.25 + trayGlow * 0.42})`;
    ctx.stroke();
    ctx.restore();

    // 1. Draw recessed glass board cells + suds (jelly) + exit arrows + blockers
    for (let r = 0; r < displayGrid.length; r++) {
      for (let c = 0; c < displayGrid[0].length; c++) {
        const cell = displayGrid[r][c];
        if (cell.isHole) continue;
        const x = boardX + c * cellSize;
        const y = boardY + r * cellSize;
        const isDark = (r + c) % 2 === 0;

        drawRoundedRect(x + 2, y + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
        ctx.fillStyle = isDark ? 'rgba(255, 245, 228, 0.11)' : 'rgba(255, 245, 228, 0.055)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 245, 228, 0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Single or Double Suds (Jelly) with shimmering gloss
        if (cell.jelly === 1) {
          drawRoundedRect(x + 2, y + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
          const jg = ctx.createLinearGradient(x, y, x + cellSize, y + cellSize);
          jg.addColorStop(0, 'rgba(110, 226, 255, 0.56)');
          jg.addColorStop(1, 'rgba(30, 164, 235, 0.38)');
          ctx.fillStyle = jg;
          ctx.fill();
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = 'rgba(195, 248, 255, 0.9)';
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.68)';
          ctx.beginPath(); ctx.arc(x + cellSize * 0.24, y + cellSize * 0.24, cellSize * 0.085, 0, Math.PI * 2); ctx.fill();
        } else if (cell.jelly >= 2) {
          drawRoundedRect(x + 2, y + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
          const jg2 = ctx.createLinearGradient(x, y, x + cellSize, y + cellSize);
          jg2.addColorStop(0, 'rgba(255, 178, 218, 0.72)');
          jg2.addColorStop(1, 'rgba(222, 108, 178, 0.54)');
          ctx.fillStyle = jg2;
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = 'rgba(255, 236, 170, 0.96)';
          ctx.stroke();
          drawRoundedRect(x + 6, y + 6, cellSize - 12, cellSize - 12, Math.max(4, cellSize * 0.12));
          ctx.strokeStyle = 'rgba(190, 248, 255, 0.88)';
          ctx.lineWidth = 1.7;
          ctx.stroke();
        }

        // Golden Exit Arrow for Ingredient Levels
        if (cell.isExit) {
          const pulse = Math.sin(animTime * 4.5) * 3.5;
          ctx.save();
          ctx.fillStyle = '#FFE078';
          ctx.strokeStyle = '#6E4000';
          ctx.lineWidth = 1.6;
          const ax = x + cellSize / 2;
          const ay = y + cellSize + 3 + pulse;
          ctx.beginPath();
          ctx.moveTo(ax - 8, ay - 6);
          ctx.lineTo(ax + 8, ay - 6);
          ctx.lineTo(ax, ay + 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Conveyor belt animated track beneath tile
        if (cell.conveyor && Art.drawConveyorCell) {
          Art.drawConveyorCell(ctx, x, y, cellSize, cell.conveyor, animTime);
        }

        // Teleporter portal rim indicator (blue IN / gold OUT)
        if (cell.portalIn && Art.drawPortalEdge) {
          Art.drawPortalEdge(ctx, x, y, cellSize, 'in', animTime);
        } else if (cell.portalOut && Art.drawPortalEdge) {
          Art.drawPortalEdge(ctx, x, y, cellSize, 'out', animTime);
        }

        // Hair Foam (Frosting) & Blanket Burrito
        if (cell.frosting > 0) {
          Art.drawFrostingCell(ctx, x, y, cellSize, cell.frosting);
        } else if (cell.blanket) {
          Art.drawBlanketCell(ctx, x, y, cellSize, animTime);
        }
      }
    }

    // 2. Render tiles (swaps layered cleanly so arcing tile floats on top!)
    const spritePx = cellSize >= 48 ? 160 : 128;
    const activeUids = new Set();
    const drawQueue = [];

    for (let r = 0; r < displayGrid.length; r++) {
      for (let c = 0; c < displayGrid[0].length; c++) {
        const cell = displayGrid[r][c];
        if (!cell.tile) continue;
        const tile = cell.tile;
        activeUids.add(tile.uid);

        const targetX = boardX + c * cellSize;
        const targetY = boardY + r * cellSize;
        let vis = tileVisuals.get(tile.uid);
        if (!vis) {
          vis = { x: targetX, y: targetY, sx: 1, sy: 1, alpha: 1, scale: 1, rot: 0, tween: null, bounceT: 0 };
          tileVisuals.set(tile.uid, vis);
        }

        let drawX = targetX;
        let drawY = targetY;
        let sx = vis.sx;
        let sy = vis.sy;
        let scale = vis.scale;
        let rot = vis.rot || 0;
        let alpha = 1;
        let z = 0;

        // A. Active gravity fall tween (accelerating + stretch + elastic landing squash!)
        if (vis.tween && vis.tween.kind === 'fall') {
          const tw = vis.tween;
          tw.t += dt;
          if (tw.t < tw.delay) {
            drawX = tw.fromX;
            drawY = tw.fromY;
            vis.x = drawX;
            vis.y = drawY;
          } else {
            const p = Math.min(1, (tw.t - tw.delay) / tw.dur);
            const e = easeInQuad(p);
            drawX = tw.fromX + (tw.toX - tw.fromX) * easeOutCubic(p);
            drawY = tw.fromY + (tw.toY - tw.fromY) * e;
            vis.x = drawX;
            vis.y = drawY;
            // Velocity stretch while dropping fast!
            const stretch = Math.sin(p * Math.PI) * 0.14;
            sx = 1 - stretch * 0.65;
            sy = 1 + stretch;
            if (p >= 1) {
              vis.tween = null;
              vis.sx = 1.22;
              vis.sy = 0.80;
              vis.bounceT = 0.22;
              if (!tw.silent && Math.random() < 0.25) Audio.play('land', 0.45);
            }
          }
        } else {
          // Smooth settle back to cell home
          const lerp = Math.min(1, dt * 18);
          vis.x += (targetX - vis.x) * lerp;
          vis.y += (targetY - vis.y) * lerp;
          drawX = vis.x;
          drawY = vis.y;
        }

        // Elastic squash-stretch recovery
        const recov = Math.min(1, dt * 14);
        vis.sx += (1 - vis.sx) * recov;
        vis.sy += (1 - vis.sy) * recov;
        vis.scale += (1 - vis.scale) * recov;
        if (!vis.tween) {
          sx = vis.sx;
          sy = vis.sy;
          scale = vis.scale;
        }

        // B. Active Swap Slide or Invalid Bump-Back!
        if (swapAnim && (tile.uid === swapAnim.uidA || tile.uid === swapAnim.uidB)) {
          const isA = tile.uid === swapAnim.uidA;
          const p = Math.min(1, swapAnim.t / swapAnim.dur);
          if (swapAnim.invalid) {
            // Glide 62% toward each other -> bump squash -> elastic snap-back!
            let k;
            if (p < 0.36) k = easeOutCubic(p / 0.36) * 0.62;
            else if (p < 0.5) k = 0.62;
            else k = 0.62 * (1 - easeOutBack(Math.min(1, (p - 0.5) / 0.5)));
            const from = isA ? swapAnim.fromA : swapAnim.fromB;
            const to = isA ? swapAnim.toA : swapAnim.toB;
            drawX = from.x + (to.x - from.x) * k;
            drawY = from.y + (to.y - from.y) * k;
            if (p >= 0.34 && p <= 0.54) {
              sx *= 0.88; sy *= 1.12;
            }
            z = isA ? 20 : 10;
          } else {
            const e = easeInOutCubic(p);
            const from = isA ? swapAnim.fromA : swapAnim.fromB;
            const to = isA ? swapAnim.toA : swapAnim.toB;
            drawX = from.x + (to.x - from.x) * e;
            drawY = from.y + (to.y - from.y) * e;
            const arc = Math.sin(p * Math.PI);
            scale *= isA ? (1 + arc * 0.16) : (1 - arc * 0.08);
            z = isA ? 20 : 10;
          }
          vis.x = drawX;
          vis.y = drawY;
        }

        // C. Drag-Follow Preview while finger moves before threshold!
        if (pointerDrag && !pointerDrag.fired && pointerDrag.r === r && pointerDrag.c === c) {
          drawX += pointerDrag.dx;
          drawY += pointerDrag.dy;
          scale *= 1.1;
          z = 15;
        }

        // D. Pop / Special-Forge Converge Animation!
        const pop = popAnims.get(tile.uid);
        if (pop) {
          pop.t += dt;
          const p = Math.min(1, pop.t / pop.dur);
          if (pop.targetPos) {
            const tp = { x: boardX + pop.targetPos.c * cellSize, y: boardY + pop.targetPos.r * cellSize };
            const e = easeInQuad(p);
            drawX = targetX + (tp.x - targetX) * e;
            drawY = targetY + (tp.y - targetY) * e;
            scale *= 1.12 * (1 - p * 0.65);
            alpha = 1 - Math.max(0, (p - 0.65) / 0.35);
            z = 18;
          } else {
            if (p < 0.38) {
              const up = p / 0.38;
              scale *= 1 + up * 0.28;
              rot += Math.sin(up * Math.PI * 2) * 0.12;
            } else {
              const dn = (p - 0.38) / 0.62;
              scale *= 1.28 * (1 - easeInQuad(dn));
              alpha = 1 - dn;
            }
            z = 16;
          }
        }

        // E. Swirl Shuffle Animation!
        if (shuffleAnim) {
          const sp = Math.min(1, shuffleAnim.t / shuffleAnim.dur);
          const pull = Math.sin(sp * Math.PI);
          drawX = drawX + (boardCX - cellSize / 2 - drawX) * pull * 0.72;
          drawY = drawY + (boardCY - cellSize / 2 - drawY) * pull * 0.72;
          rot += pull * Math.PI * 0.9;
          scale *= 1 - pull * 0.28;
        }

        // F. Live Hint Nudge Choreography (slides gently toward partner!)
        const isSel = selected && selected.r === r && selected.c === c;
        const isHintA = hintPair && hintPair.a.r === r && hintPair.a.c === c;
        const isHintB = hintPair && hintPair.b.r === r && hintPair.b.c === c;
        if ((isHintA || isHintB) && !busy) {
          const partner = isHintA ? hintPair.b : hintPair.a;
          const nudge = Math.max(0, Math.sin(animTime * 5.2)) * cellSize * 0.11;
          drawX += (partner.c - c) * nudge;
          drawY += (partner.r - r) * nudge;
          scale *= 1.05 + 0.05 * Math.sin(animTime * 5.2);
          rot += Math.sin(animTime * 5.2) * 0.06;
        }

        drawQueue.push({ r, c, cell, tile, drawX, drawY, targetX, targetY, sx, sy, scale, rot, alpha, z, isSel, isHint: isHintA || isHintB });
      }
    }

    drawQueue.sort((a, b) => a.z - b.z);

    for (const item of drawQueue) {
      const { r, c, cell, tile, drawX, drawY, targetX, targetY, sx, sy, scale, rot, alpha, isSel, isHint } = item;
      const cx = drawX + cellSize / 2;
      const cy = drawY + cellSize / 2;

      if (isSel) {
        drawRoundedRect(targetX + 3, targetY + 3, cellSize - 6, cellSize - 6, Math.max(7, cellSize * 0.18));
        ctx.fillStyle = 'rgba(255, 226, 128, 0.30)';
        ctx.fill();
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = '#FFE88A';
        ctx.stroke();
      } else if (isHint && !busy) {
        const glow = 0.4 + 0.55 * Math.sin(animTime * 5.2);
        drawRoundedRect(targetX + 3, targetY + 3, cellSize - 6, cellSize - 6, Math.max(7, cellSize * 0.18));
        ctx.strokeStyle = `rgba(255, 234, 132, ${glow})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }

      if (kbdActive && kbdCursor.r === r && kbdCursor.c === c) {
        drawRoundedRect(targetX + 2, targetY + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (scale <= 0.02 || alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      let finalScale = scale;
      if (isSel) finalScale *= 1.11 + 0.04 * Math.sin(animTime * 9);
      ctx.rotate(rot);
      ctx.scale(sx * finalScale, sy * finalScale);

      const drawSize = cellSize * 0.92;
      if (tile.isIngredient) {
        const bob = Math.sin(animTime * 4.2 + c) * 2.5;
        ctx.drawImage(Art.getSprite('ingredient', spritePx), -drawSize / 2, -drawSize / 2 + bob, drawSize, drawSize);
      } else if (tile.special === 'color') {
        ctx.rotate(animTime * 1.45);
        ctx.drawImage(Art.getSprite('color', spritePx), -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      } else if (tile.special === 'duck') {
        const bob = Math.sin(animTime * 5.6 + r + c) * 2.2;
        ctx.drawImage(Art.getSprite(`duck_${tile.color}`, spritePx), -drawSize / 2, -drawSize / 2 + bob, drawSize, drawSize);
      } else {
        // Subtle lively personality breathing motion across idle tiles!
        let idleY = 0;
        let idleRot = 0;
        if (tile.color === 1) { // Monkey cute bounce
          idleY = Math.sin(animTime * 3.1 + r * 0.9 + c * 1.3) * 1.1;
        } else if (tile.color === 6) { // Pine Tree gentle festive sway
          idleRot = Math.sin(animTime * 2.2 + r + c * 0.7) * 0.035;
        } else if (tile.color === 3) { // Alarm Clock energetic micro-tick
          idleRot = Math.sin(animTime * 8 + r * 2 + c) * 0.016;
        } else if (tile.color === 2) { // Bath Drop float
          idleY = Math.sin(animTime * 2.8 + r + c * 1.1) * 1.25;
        }
        if (idleRot) ctx.rotate(idleRot);
        ctx.drawImage(Art.getSprite(`tile_${tile.color}`, spritePx), -drawSize / 2, -drawSize / 2 + idleY, drawSize, drawSize);
        if (tile.special) {
          Art.drawSpecialBadge(ctx, 0, idleY, drawSize, tile.special, animTime);
        }
      }

      // Ambient orbiting sparkle dots around every special tile & gift!
      if (tile.special || tile.isIngredient) {
        const orbCount = tile.special === 'color' ? 3 : 2;
        const orbR = drawSize * 0.45;
        for (let oi = 0; oi < orbCount; oi++) {
          const ang = animTime * (tile.special === 'color' ? 3.2 : 2.1) + oi * ((Math.PI * 2) / orbCount) + r + c;
          const ox = Math.cos(ang) * orbR;
          const oy = Math.sin(ang) * orbR;
          const sr = 2.6 + 1.2 * Math.sin(animTime * 7 + oi);
          ctx.fillStyle = oi % 2 === 0 ? '#FFFFFF' : '#FFE88A';
          ctx.beginPath();
          ctx.moveTo(ox, oy - sr); ctx.lineTo(ox + sr * 0.4, oy - sr * 0.4);
          ctx.lineTo(ox + sr, oy); ctx.lineTo(ox + sr * 0.4, oy + sr * 0.4);
          ctx.lineTo(ox, oy + sr); ctx.lineTo(ox - sr * 0.4, oy + sr * 0.4);
          ctx.lineTo(ox - sr, oy); ctx.lineTo(ox - sr * 0.4, oy - sr * 0.4);
          ctx.closePath();
          ctx.fill();
        }
      }

      const pop = popAnims.get(tile.uid);

      // Periodic diagonal candy gloss glint sweep on idle tiles!
      if (!pop && !tile.isIngredient) {
        const wavePhase = ((animTime * 0.55) % 4.6) - ((r * 0.14 + c * 0.11));
        if (wavePhase > 0 && wavePhase < 0.24) {
          const gp = Math.sin((wavePhase / 0.24) * Math.PI);
          ctx.save();
          ctx.globalAlpha = 0.26 * gp;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(-drawSize * 0.14 + (wavePhase / 0.24) * drawSize * 0.28, -drawSize * 0.16, drawSize * 0.18, drawSize * 0.08, -0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Soft highlight flash during anticipation swell!
      if (pop && !pop.targetPos && pop.t / pop.dur < 0.42) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(255,255,255,${0.48 * Math.sin((pop.t / pop.dur) / 0.42 * Math.PI)})`;
        ctx.fillRect(-drawSize / 2, -drawSize / 2, drawSize, drawSize);
      }
      ctx.restore();

      if (typeof tile.bomb === 'number' && Art.drawBombOverlay) {
        Art.drawBombOverlay(ctx, targetX, targetY, cellSize, tile.bomb, animTime);
      }

      if (cell.lock > 0) {
        Art.drawLockOverlay(ctx, targetX, targetY, cellSize);
      }
    }

    for (const uid of tileVisuals.keys()) {
      if (!activeUids.has(uid)) tileVisuals.delete(uid);
    }

    // 2b. Animated pulsing directional hint chevron gliding between hintPair.a & hintPair.b
    if (hintPair && !busy && mode === 'playing') {
      const pa = cellCenter(hintPair.a.r, hintPair.a.c);
      const pb = cellCenter(hintPair.b.r, hintPair.b.c);
      const mx = (pa.x + pb.x) * 0.5;
      const my = (pa.y + pb.y) * 0.5;
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const ang = Math.atan2(dy, dx);
      const slide = Math.sin(animTime * 5.2) * (cellSize * 0.14);
      ctx.save();
      ctx.translate(mx + Math.cos(ang) * slide, my + Math.sin(ang) * slide);
      ctx.rotate(ang);
      const pulse = 0.8 + 0.22 * Math.sin(animTime * 6.5);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#FFE98A';
      ctx.strokeStyle = '#4A2B00';
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, -8);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 2c. Hovered cell & armed booster preview reticle (Snip / Switch)
    if (hoverCell && !busy && mode === 'playing' && !sugarCrushActive) {
      const hx = boardX + hoverCell.c * cellSize;
      const hy = boardY + hoverCell.r * cellSize;
      const hcx = hx + cellSize * 0.5;
      const hcy = hy + cellSize * 0.5;
      if (activeBooster === 'snip') {
        const pulse = 0.92 + 0.1 * Math.sin(animTime * 9);
        ctx.save();
        ctx.translate(hcx, hcy);
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = '#FFE88A';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(0, 0, cellSize * 0.48, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.88;
        ctx.rotate(Math.sin(animTime * 11) * 0.18);
        const isz = cellSize * 0.58;
        ctx.drawImage(Art.getSprite('power_snip', 96), -isz / 2, -isz / 2, isz, isz);
        ctx.restore();
      } else if (activeBooster === 'swap') {
        ctx.save();
        drawRoundedRect(hx + 2, hy + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
        ctx.strokeStyle = '#6DF5B8';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (activeBooster === 'zap') {
        ctx.save();
        ctx.fillStyle = 'rgba(186, 124, 255, 0.22)';
        ctx.fillRect(boardX, hy + 2, totalW, cellSize - 4);
        ctx.fillRect(hx + 2, boardY, cellSize - 4, totalH);
        ctx.strokeStyle = '#E0B8FF';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(boardX + 1, hy + 2, totalW - 2, cellSize - 4);
        ctx.strokeRect(hx + 2, boardY + 1, cellSize - 4, totalH - 2);
        const isz = cellSize * 0.62;
        ctx.drawImage(Art.getSprite('power_zap', 96), hcx - isz / 2, hcy - isz / 2, isz, isz);
        ctx.restore();
      } else {
        ctx.save();
        drawRoundedRect(hx + 2, hy + 2, cellSize - 4, cellSize - 4, Math.max(7, cellSize * 0.18));
        ctx.strokeStyle = 'rgba(255, 244, 210, 0.36)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Draw active beam, laser comet, duck flight, snip, sugar arc, ring, text animations
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i];
      a.t += dt;
      const p = Math.min(1, a.t / a.dur);

      if (a.kind === 'ring') {
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = Math.max(1.5, (a.lineW || 6) * (1 - p));
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.maxR * (0.18 + 0.82 * easeOutCubic(p)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (a.kind === 'laser') {
        const pt = cellCenter(a.r, a.c);
        const reach = easeOutCubic(Math.min(1, p * 1.45));
        ctx.save();
        ctx.globalAlpha = 1 - Math.max(0, (p - 0.35) / 0.65);
        if (a.horiz) {
          const halfW = totalW * reach;
          const x0 = Math.max(boardX, pt.x - halfW);
          const x1 = Math.min(boardX + totalW, pt.x + halfW);
          const h = cellSize * 0.58 * (1 - p * 0.58);
          ctx.fillStyle = 'rgba(255, 251, 224, 0.94)';
          ctx.fillRect(x0, pt.y - h / 2, x1 - x0, h);
          ctx.fillStyle = a.color;
          ctx.fillRect(x0, pt.y - h * 0.28, x1 - x0, h * 0.56);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x0, pt.y - h * 0.1, x1 - x0, h * 0.2);
          // Travelling dual rocket comet heads + trailing sparks!
          if (Math.random() < 0.85) {
            spawnParticle(x0, pt.y, 40, (Math.random() - 0.5) * 90, 3.5, '#FFE98A', 0.28, 1, 80);
            spawnParticle(x1, pt.y, -40, (Math.random() - 0.5) * 90, 3.5, '#FFE98A', 0.28, 1, 80);
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(x0, pt.y, h * 0.72, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x1, pt.y, h * 0.72, 0, Math.PI * 2); ctx.fill();
        } else {
          const halfH = totalH * reach;
          const y0 = Math.max(boardY, pt.y - halfH);
          const y1 = Math.min(boardY + totalH, pt.y + halfH);
          const w = cellSize * 0.58 * (1 - p * 0.58);
          ctx.fillStyle = 'rgba(255, 251, 224, 0.94)';
          ctx.fillRect(pt.x - w / 2, y0, w, y1 - y0);
          ctx.fillStyle = a.color;
          ctx.fillRect(pt.x - w * 0.28, y0, w * 0.56, y1 - y0);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(pt.x - w * 0.1, y0, w * 0.2, y1 - y0);
          if (Math.random() < 0.85) {
            spawnParticle(pt.x, y0, (Math.random() - 0.5) * 90, 40, 3.5, '#FFE98A', 0.28, 1, 80);
            spawnParticle(pt.x, y1, (Math.random() - 0.5) * 90, -40, 3.5, '#FFE98A', 0.28, 1, 80);
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(pt.x, y0, w * 0.72, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(pt.x, y1, w * 0.72, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      } else if (a.kind === 'beam') {
        const fp = cellCenter(a.from.r, a.from.c);
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.88;
        // Expanding prism halo around Disco Color Bomb core
        const hr = cellSize * (0.65 + easeOutCubic(p) * 1.4);
        const hg = ctx.createRadialGradient(fp.x, fp.y, 4, fp.x, fp.y, hr);
        hg.addColorStop(0, 'rgba(255,255,255,0.9)');
        hg.addColorStop(0.5, a.color);
        hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(fp.x, fp.y, hr, 0, Math.PI * 2); ctx.fill();

        const rainbow = ['#FFCF2E', '#34BAF5', '#FF4D62', '#B26EFF', '#3CE296', '#FF993E'];
        a.targets.forEach((tgt, idx) => {
          const tp = cellCenter(tgt.r, tgt.c);
          const localP = Math.max(0, Math.min(1, (p - idx * 0.02) / 0.62));
          if (localP <= 0) return;
          const ex = fp.x + (tp.x - fp.x) * localP;
          const ey = fp.y + (tp.y - fp.y) * localP;
          const m1x = fp.x + (ex - fp.x) * 0.35 + (Math.random() - 0.5) * 26;
          const m1y = fp.y + (ey - fp.y) * 0.35 + (Math.random() - 0.5) * 26;
          const m2x = fp.x + (ex - fp.x) * 0.72 + (Math.random() - 0.5) * 26;
          const m2y = fp.y + (ey - fp.y) * 0.72 + (Math.random() - 0.5) * 26;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = rainbow[idx % rainbow.length];
          ctx.lineWidth = 6.2 * (1 - p * 0.5);
          ctx.beginPath(); ctx.moveTo(fp.x, fp.y); ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.4 * (1 - p * 0.45);
          ctx.stroke();
        });
        ctx.restore();
      } else if (a.kind === 'duck') {
        const fp = cellCenter(a.from.r, a.from.c);
        const tp = cellCenter(a.to.r, a.to.c);
        const ease = easeInOutCubic(p);
        const dx = fp.x + (tp.x - fp.x) * ease;
        const dy = fp.y + (tp.y - fp.y) * ease - Math.sin(p * Math.PI) * 72;
        if (Math.random() < 0.65) {
          spawnParticle(dx, dy + 6, (Math.random() - 0.5) * 35, 25, 3 + Math.random() * 3, '#A8F0FF', 0.32, 2, -40);
        }
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(Math.sin(p * Math.PI * 5) * 0.16);
        const s = 1.18 - Math.abs(p - 0.5) * 0.28;
        ctx.scale(s, s);
        ctx.drawImage(Art.getSprite('duck_2', 128), -cellSize * 0.46, -cellSize * 0.46, cellSize * 0.92, cellSize * 0.92);
        ctx.restore();
      } else if (a.kind === 'snip') {
        const pt = cellCenter(a.r, a.c);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.scale(0.85 + Math.sin(p * Math.PI) * 0.42, 0.85 + Math.sin(p * Math.PI) * 0.42);
        ctx.rotate(-0.6 + p * 1.1);
        ctx.globalAlpha = 1 - p * 0.7;
        ctx.drawImage(Art.getSprite('tile_4', 128), -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize);
        ctx.restore();
      } else if (a.kind === 'sugarArc') {
        const startX = boardX - 30;
        const startY = boardY;
        const tp = cellCenter(a.to.r, a.to.c);
        const e = easeOutCubic(p);
        const sx = startX + (tp.x - startX) * e;
        const sy = startY + (tp.y - startY) * e - Math.sin(p * Math.PI) * 85;
        ctx.save();
        ctx.fillStyle = '#FFE98A';
        ctx.beginPath(); ctx.arc(sx, sy, 9 * (1 - p * 0.35), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (a.kind === 'text') {
        ctx.save();
        const alpha = p < 0.68 ? 1 : 1 - (p - 0.68) / 0.32;
        const bounce = p < 0.16 ? 0.48 + (p / 0.16) * 0.7 : (p < 0.3 ? 1.18 - ((p - 0.16) / 0.14) * 0.18 : 1);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(a.x, a.y - p * (a.sub ? 26 : 42));
        ctx.scale(bounce * a.scale, bounce * a.scale);
        const pxSize = a.sub ? Math.max(14, Math.round(cellSize * 0.34)) : Math.max(20, Math.round(cellSize * 0.52));
        ctx.font = `${a.sub ? 800 : 700} ${pxSize}px ${a.sub ? '"STH Sans", sans-serif' : '"STH Serif", Georgia, serif'}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = a.sub ? 4 : 7;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(20, 11, 8, 0.94)';
        ctx.strokeText(a.text, 0, 0);
        ctx.fillStyle = a.color;
        ctx.fillText(a.text, 0, 0);
        ctx.restore();
      } else if (a.kind === 'orb') {
        // Quadratic Bezier arc toward HUD score corner with glowing tail
        const inv = 1 - p;
        const e = easeInOutCubic(p);
        const ox = inv * inv * a.fromX + 2 * inv * e * a.ctrlX + e * e * a.toX;
        const oy = inv * inv * a.fromY + 2 * inv * e * a.ctrlY + e * e * a.toY;
        if (Math.random() < 0.65) {
          spawnParticle(ox, oy, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, 2.4, a.color, 0.24, 0, 0);
        }
        ctx.save();
        ctx.globalAlpha = 1 - Math.max(0, (p - 0.72) / 0.28);
        const g = ctx.createRadialGradient(ox, oy, 1, ox, oy, a.r * 2.1);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.45, a.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(ox, oy, a.r * 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (a.kind === 'starburst') {
        // Rotating golden multi-ray burst behind newly forged specials & gifts
        const rad = a.maxR * (0.25 + 0.75 * easeOutCubic(p));
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot + p * 0.9);
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.fillStyle = a.color;
        const rays = 10;
        ctx.beginPath();
        for (let ri = 0; ri < rays * 2; ri++) {
          const ang = (ri * Math.PI) / rays;
          const rr = ri % 2 === 0 ? rad : rad * 0.34;
          const px = Math.cos(ang) * rr;
          const py = Math.sin(ang) * rr;
          if (ri === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (a.kind === 'frameWave') {
        // Expanding golden shockwave hugging the board tray perimeter
        const grow = easeOutCubic(p) * 24;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.75;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = Math.max(1.5, 5 * (1 - p));
        drawRoundedRect(boardX - 12 - grow, boardY - 12 - grow, totalW + 24 + grow * 2, totalH + 24 + grow * 2, 22 + grow * 0.6);
        ctx.stroke();
        ctx.restore();
      }
      if (a.t >= a.dur) anims.splice(i, 1);
    }

    // 4. Pooled particle ring buffer (circles, diamonds, rising soap bubbles, shards!)
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.shape === 1) {
        const s = p.size * (0.4 + 0.6 * alpha) + 1;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 2) {
        const r = p.size * (0.6 + 0.4 * (1 - alpha));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      } else if (p.shape === 3) {
        const w = p.size * 1.4;
        const h = p.size * 0.55;
        ctx.fillStyle = p.color;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle golden flash pulse on mega combos
    if (boardFlash > 0.01) {
      ctx.save();
      ctx.globalAlpha = boardFlash * 0.25;
      ctx.fillStyle = '#FFF2A8';
      drawRoundedRect(boardX - 8, boardY - 8, totalW + 16, totalH + 16, 18);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Pointer Controls (tap-to-select + tactile drag-follow swipe!)
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing' || busy || sugarCrushActive) return;
    Audio.unlock();
    kbdActive = false;
    const pt = pointerToCell(e.clientX, e.clientY);
    if (!pt) return;

    if (activeBooster === 'snip') {
      trySnipCell(pt.r, pt.c);
      return;
    }
    if (activeBooster === 'zap') {
      tryZapCell(pt.r, pt.c);
      return;
    }

    const cell = displayGrid[pt.r][pt.c];
    if (!Engine.canSwapTile(cell)) {
      selected = null;
      return;
    }

    if (selected) {
      if (selected.r === pt.r && selected.c === pt.c) {
        selected = null;
        return;
      }
      if (Engine.isAdjacent(selected, pt)) {
        trySwap(selected, pt);
        return;
      }
    }

    selected = pt;
    Audio.play('select');
    pointerDrag = { r: pt.r, c: pt.c, startX: e.clientX, startY: e.clientY, dx: 0, dy: 0, fired: false };
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (mode === 'playing') {
      hoverCell = pointerToCell(e.clientX, e.clientY);
    }
    if (!pointerDrag || pointerDrag.fired || busy || mode !== 'playing') return;
    const dx = e.clientX - pointerDrag.startX;
    const dy = e.clientY - pointerDrag.startY;
    // Tactile springy drag follow preview before threshold
    const clamp = cellSize * 0.42;
    if (Math.abs(dx) >= Math.abs(dy)) {
      pointerDrag.dx = Math.max(-clamp, Math.min(clamp, dx));
      pointerDrag.dy = 0;
    } else {
      pointerDrag.dx = 0;
      pointerDrag.dy = Math.max(-clamp, Math.min(clamp, dy));
    }

    const thresh = Math.max(18, cellSize * 0.34);
    if (Math.abs(dx) < thresh && Math.abs(dy) < thresh) return;
    pointerDrag.fired = true;
    let nr = pointerDrag.r;
    let nc = pointerDrag.c;
    if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
    else nr += dy > 0 ? 1 : -1;
    const origin = { r: pointerDrag.r, c: pointerDrag.c };
    pointerDrag = null;
    if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols) {
      trySwap(origin, { r: nr, c: nc });
    }
  });

  canvas.addEventListener('pointerleave', () => { hoverCell = null; });
  canvas.addEventListener('pointerup', () => { pointerDrag = null; });
  canvas.addEventListener('pointercancel', () => { pointerDrag = null; });

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    if (mode === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      if (preLevelModal && !preLevelModal.hidden) return;
      if (guideModal && !guideModal.hidden) return;
      if (wheelModal && !wheelModal.hidden) return;
      if (shopModal && !shopModal.hidden) return;
      if (albumModal && !albumModal.hidden) return;
      if (jukeboxModal && !jukeboxModal.hidden) return;
      e.preventDefault();
      openPreLevel(save.unlockedLevel);
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      Audio.toggle();
      updateMuteUI();
      return;
    }
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (preLevelModal && !preLevelModal.hidden) { preLevelModal.hidden = true; return; }
      if (wheelModal && !wheelModal.hidden) { wheelModal.hidden = true; return; }
      if (shopModal && !shopModal.hidden) { shopModal.hidden = true; return; }
      if (albumModal && !albumModal.hidden) { albumModal.hidden = true; return; }
      if (guideModal && !guideModal.hidden) { guideModal.hidden = true; return; }
      if (jukeboxModal && !jukeboxModal.hidden) { jukeboxModal.hidden = true; return; }
      if (mode === 'playing') setMode('paused');
      else if (mode === 'paused') setMode('playing');
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && (mode === 'playing' || mode === 'paused')) {
      startLevel(currentLevelId);
      return;
    }
    if (mode !== 'playing' || busy || !state) return;

    const dirs = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (dirs[e.key]) {
      e.preventDefault();
      kbdActive = true;
      const [dr, dc] = dirs[e.key];
      if (selected) {
        const nr = selected.r + dr;
        const nc = selected.c + dc;
        if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols) {
          kbdCursor = { r: nr, c: nc };
          trySwap(selected, { r: nr, c: nc });
        }
      } else {
        kbdCursor.r = Math.max(0, Math.min(state.rows - 1, kbdCursor.r + dr));
        kbdCursor.c = Math.max(0, Math.min(state.cols - 1, kbdCursor.c + dc));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      kbdActive = true;
      if (activeBooster === 'snip') {
        trySnipCell(kbdCursor.r, kbdCursor.c);
      } else if (selected && selected.r === kbdCursor.r && selected.c === kbdCursor.c) {
        selected = null;
      } else {
        selected = { r: kbdCursor.r, c: kbdCursor.c };
        Audio.play('select');
      }
    }
  });

  // Winding S-Curve Saga Map Builder (Bottom Level 1 -> Top Level 100!)
  const SAGA_BAND_H = 820;
  const SAGA_PAD_TOP = 90;
  const SAGA_PAD_BOT = 100;
  const SAGA_W = 780; // Logical SVG coordinate width (scales responsively)

  function buildSmoothPathD(pts) {
    if (!pts.length) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  function renderMap() {
    updateMetaCounters();
    if (!sagaWrap) return;

    const totalWorlds = Levels.WORLDS.length;
    const totalH = totalWorlds * SAGA_BAND_H + SAGA_PAD_TOP + SAGA_PAD_BOT;
    sagaWrap.style.height = `${totalH}px`;

    // 1. Compute bottom-to-top serpentine coordinates kept cleanly inside 34%-66%
    //    so edge pockets on LEFT and RIGHT stay 100% open even on 320px phones!
    const nodeCoords = [];
    const xPattern = [34, 48, 64, 52, 36, 46, 66, 54, 36, 50];
    for (let i = 0; i < Levels.LEVELS.length; i++) {
      const lvl = Levels.LEVELS[i];
      const wIdx = lvl.worldId; // 0 = bottom band, 9 = top boss band
      const world = Levels.WORLDS[wIdx];
      const localIdx = lvl.id - world.start; // 0..9 within each 10-level world
      const bandBottom = totalH - SAGA_PAD_BOT - wIdx * SAGA_BAND_H;
      // Generous top breathing room for chapter banner & 10 evenly spaced pins
      const y = bandBottom - 68 - localIdx * 68;
      const xPct = xPattern[(localIdx + (wIdx % 2 === 1 ? 3 : 0)) % xPattern.length];
      const x = (xPct / 100) * SAGA_W;
      nodeCoords.push({ lvl, xPct, x, y, wIdx, localIdx });
    }

    // 2. Full-bleed illustrated world bands blended vertically
    const bandsHtml = Levels.WORLDS.map(w => {
      const topPx = totalH - SAGA_PAD_BOT - (w.id + 1) * SAGA_BAND_H - (w.id === totalWorlds - 1 ? SAGA_PAD_TOP : 0);
      const heightPx = SAGA_BAND_H + (w.id === 0 ? SAGA_PAD_BOT : 0) + (w.id === totalWorlds - 1 ? SAGA_PAD_TOP : 0);
      return `<div class="mc-saga-band" data-world-band="${w.id}" style="top:${topPx}px;height:${heightPx}px;background-image:url('${w.bg}');"></div>`;
    }).join('');

    // 3. Winding SVG road: outer dark-cocoa rim + golden roadbed + cream dashed stones + lit cleared path!
    const allPathD = buildSmoothPathD(nodeCoords);
    const unlockedCoords = nodeCoords.filter(n => n.lvl.id <= save.unlockedLevel);
    const litPathD = unlockedCoords.length > 1 ? buildSmoothPathD(unlockedCoords) : '';

    const svgHtml = `<svg class="mc-saga-path-svg" viewBox="0 0 ${SAGA_W} ${totalH}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${allPathD}" transform="translate(0, 6)" fill="none" stroke="rgba(12,5,2,0.52)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${allPathD}" fill="none" stroke="rgba(34,15,6,0.92)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${allPathD}" fill="none" stroke="#c89e64" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity="0.90" />
      <path d="${allPathD}" fill="none" stroke="#fff3cf" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 14" opacity="0.78" />
      ${litPathD ? `<path d="${litPathD}" fill="none" stroke="#ffe066" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.94" />
      <path d="${litPathD}" fill="none" stroke="#fffbe8" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 14" />` : ''}
    </svg>`;

    // 4. Ornate world ribbon banners + mathematically clear STH companions + pixel buddies
    const pickClearSide = (worldNodes, yPx) => {
      // Find average X of any pin vertically close to yPx (within 80px)
      const near = worldNodes.filter(n => Math.abs(n.y - yPx) < 85);
      if (!near.length) return 'right';
      const avgX = near.reduce((s, n) => s + n.xPct, 0) / near.length;
      return avgX >= 50 ? 'left' : 'right';
    };

    const bannersHtml = Levels.WORLDS.map(w => {
      const bandTop = totalH - SAGA_PAD_BOT - (w.id + 1) * SAGA_BAND_H;
      const bandBottom = bandTop + SAGA_BAND_H;
      const bannerY = bandTop + 16;
      const worldNodes = nodeCoords.filter(n => n.wIdx === w.id);

      // Anchor companion 0 beside the extreme-side pin at localIdx=2 (y ~ bandBottom - 262)
      // Anchor companion 1 beside the extreme-side pin at localIdx=0 (y ~ bandBottom - 78)
      // Anchor pixel buddy cleanly at localIdx=4 (y ~ bandBottom - 446) on opposite edge!
      const anchorIdxs = [6, 2];
      const comps = (w.companions || []).map((cp, idx) => {
        const anchorNode = worldNodes[anchorIdxs[idx % anchorIdxs.length]] || worldNodes[0];
        const yPx = anchorNode ? anchorNode.y : (bandBottom - 220 - idx * 240);
        const side = anchorNode ? (anchorNode.xPct >= 50 ? 'left' : 'right') : pickClearSide(worldNodes, yPx);
        const sideStyle = side === 'right' ? 'right:4px;' : 'left:4px;';
        return `<button type="button" class="mc-saga-companion ${side}" style="top:${yPx}px;${sideStyle}" data-comp-world="${w.id}" data-comp-idx="${idx}" aria-label="${w.name} buddy says ${cp.quip}">
          <span class="mc-comp-bubble">${cp.quip}</span>
          <img class="mc-comp-img" src="${cp.src}" alt="" />
        </button>`;
      }).join('');

      const pixSrc = Pixel ? Pixel.renderDataUrl(w.pixelMood || 'idle', 0, 64) : '';
      const pixAnchor = worldNodes[9] || worldNodes[8];
      const pixY = pixAnchor ? pixAnchor.y : (bandTop + 152);
      const pixSideName = pixAnchor ? (pixAnchor.xPct >= 50 ? 'left' : 'right') : 'right';
      const pixSide = pixSideName === 'right' ? 'right:8px;' : 'left:8px;';
      const pixHtml = pixSrc
        ? `<div class="mc-saga-pixel-buddy" style="top:${pixY}px;${pixSide}" aria-hidden="true"><img class="mc-pixel-monkey" src="${pixSrc}" data-pix-mood="${w.pixelMood || 'idle'}" alt="" /></div>`
        : '';
      return `<div class="mc-world-banner" style="top:${bannerY}px;--w-accent:${w.accent}">
        <strong>${w.name}</strong>
        <span>Levels ${w.start}–${w.end} · ${w.subtitle}</span>
      </div>${pixHtml}${comps}`;
    }).join('');

    // 5. 3D Candy Crush level pins with crowns, reward chips, padlocks, stars, and bouncing PLAY pointer
    const lockSvg = `<svg class="mc-lock-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="3.5" y="7" width="9" height="6.5" rx="1.6" fill="currentColor"/></svg>`;
    const crownSvg = `<svg class="mc-pin-crown" viewBox="0 0 28 22" aria-hidden="true"><path d="M2 18L4 6l6 5 4-8 4 8 6-5 2 12H2z" fill="#FFE46B" stroke="#6E3B00" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="4" r="2" fill="#FFFDF0"/></svg>`;

    const pinsHtml = nodeCoords.map(({ lvl, xPct, y }) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const isCurrent = lvl.id === save.unlockedLevel;
      const isMilestone = lvl.id % 5 === 0;
      const earned = save.stars[lvl.id] || 0;
      const reward = Levels.getRewardForLevel ? Levels.getRewardForLevel(lvl.id) : null;
      const showRewardChip = reward && !save.claimedRewards[lvl.id];
      const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">${SVG_STAR}</span>`).join('');
      const cls = [
        'mc-saga-pin',
        unlocked ? (isCurrent ? 'current' : 'cleared') : 'locked',
        isMilestone ? 'milestone' : ''
      ].filter(Boolean).join(' ');

      return `<div class="mc-saga-pin-slot" data-lvl-slot="${lvl.id}" style="left:${xPct}%;top:${y}px">
        ${isCurrent ? `<div class="mc-pin-pointer">Play</div>` : ''}
        ${showRewardChip ? `<div class="mc-pin-reward-chip">${isMilestone ? SVG_GIFT : ''}${reward.label}</div>` : ''}
        <button class="${cls}" data-lvl="${lvl.id}" ${unlocked ? '' : 'disabled'} aria-label="Level ${lvl.id}: ${lvl.name}${unlocked ? '' : ' (Locked)'}">
          ${isMilestone ? crownSvg : ''}
          <span class="mc-pin-num">${lvl.id}</span>
          ${!unlocked ? lockSvg : ''}
        </button>
        ${unlocked ? `<div class="mc-pin-stars" aria-label="${earned} of 3 stars">${starsHtml}</div>` : ''}
      </div>`;
    }).join('');

    sagaWrap.innerHTML = `${bandsHtml}<div class="mc-saga-track">${svgHtml}${bannersHtml}${pinsHtml}</div>`;

    // Animate all pixel buddies on the map via STHPixelMonkey ticker
    if (Pixel) {
      sagaWrap.querySelectorAll('.mc-saga-pixel-buddy img[data-pix-mood]').forEach(img => {
        Pixel.setImgMood(img, img.getAttribute('data-pix-mood') || 'idle', 64);
      });
    }

    // Wire clickable STH companion standees with speech bubble bounce + alternate quips!
    const ALT_QUIPS = ['You got this!', 'Banana power!', 'So proud of u!', 'Match 4 for lasers!', 'Cute & unstoppable!'];
    sagaWrap.querySelectorAll('.mc-saga-companion').forEach(btn => {
      btn.addEventListener('click', () => {
        Audio.unlock();
        Audio.play('quip');
        const bubble = btn.querySelector('.mc-comp-bubble');
        const wId = Number(btn.getAttribute('data-comp-world'));
        const cIdx = Number(btn.getAttribute('data-comp-idx'));
        const orig = Levels.getWorld(wId).companions?.[cIdx]?.quip || 'Hey!';
        if (bubble) {
          bubble.textContent = bubble.textContent === orig
            ? ALT_QUIPS[(wId + cIdx + Math.floor(Math.random() * 3)) % ALT_QUIPS.length]
            : orig;
        }
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
        setTimeout(() => btn.classList.remove('pop'), 360);
      });
    });

    // Wire pin clicks -> open Candy Crush Pre-Level Loadout modal!
    sagaWrap.querySelectorAll('.mc-saga-pin:not(:disabled)').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-lvl'));
        Audio.unlock();
        Audio.play('pinPop');
        btn.blur();
        openPreLevel(id);
      });
    });

    // Populate world quick-jump ribbon in 2-row sticky map header
    if (worldJumpsEl) {
      const curWorld = Levels.getWorldForLevel(save.unlockedLevel).id;
      worldJumpsEl.innerHTML = Levels.WORLDS.map(w => {
        const lbl = w.isBossWorld ? 'Boss' : `W${w.id + 1}`;
        return `<button class="mc-wjump-btn ${w.isBossWorld ? 'is-boss' : ''} ${w.id === curWorld ? 'active' : ''}" data-jump-world="${w.id}" style="--w-accent:${w.accent}" title="${w.name}">${lbl}</button>`;
      }).join('');
      worldJumpsEl.querySelectorAll('.mc-wjump-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const wId = Number(btn.getAttribute('data-jump-world'));
          const band = sagaWrap.querySelector(`[data-world-band="${wId}"]`);
          if (band && sagaScroll) {
            const top = parseFloat(band.style.top) || 0;
            sagaScroll.scrollTo({ top: Math.max(0, top - 24), behavior: 'smooth' });
            worldJumpsEl.querySelectorAll('.mc-wjump-btn').forEach(b => b.classList.toggle('active', b === btn));
            btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
          }
        });
      });
    }

    // Auto-scroll smoothly to center the player's current unlocked level!
    requestAnimationFrame(() => {
      if (!sagaScroll) return;
      const curSlot = nodeCoords.find(n => n.lvl.id === save.unlockedLevel) || nodeCoords[0];
      if (curSlot) {
        const targetTop = Math.max(0, curSlot.y - sagaScroll.clientHeight * 0.56);
        sagaScroll.scrollTo({ top: targetTop, behavior: 'auto' });
      }
    });
  }

  // Helper to composite real in-game Striped / Wrapped overlays onto icons!
  const specialIconCache = new Map();
  function getSpecialDataUrl(tileId, kind, size = 96) {
    const key = `${tileId}_${kind}_${size}`;
    if (specialIconCache.has(key)) return specialIconCache.get(key);
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const x = c.getContext('2d');
    const base = Art.getSprite(`tile_${tileId}`, size);
    x.save();
    x.translate(size / 2, size / 2);
    const ds = size * 0.88;
    x.drawImage(base, -ds / 2, -ds / 2, ds, ds);
    Art.drawSpecialBadge(x, 0, 0, ds, kind, 0);
    x.restore();
    const url = c.toDataURL('image/png');
    specialIconCache.set(key, url);
    return url;
  }

  // ==================== PRE-LEVEL LOADOUT MODAL ====================
  function renderPreLevelIcons() {
    if (preImgStriped) preImgStriped.src = Art.getDataUrl('power_striped', 96);
    if (preImgWrapped) preImgWrapped.src = Art.getDataUrl('power_wrapped', 96);
    if (preImgColor) preImgColor.src = Art.getDataUrl('power_color', 96);
  }

  function updatePreLevelBoosterUI() {
    if (preCntStriped) preCntStriped.textContent = DEV_MODE ? '∞' : save.preBoosters.preStriped;
    if (preCntWrapped) preCntWrapped.textContent = DEV_MODE ? '∞' : save.preBoosters.preWrapped;
    if (preCntColor) preCntColor.textContent = DEV_MODE ? '∞' : save.preBoosters.preColor;
    if (preStripedBtn) {
      preStripedBtn.disabled = !DEV_MODE && save.preBoosters.preStriped <= 0;
      preStripedBtn.classList.toggle('active', preSelected.preStriped && (DEV_MODE || save.preBoosters.preStriped > 0));
    }
    if (preWrappedBtn) {
      preWrappedBtn.disabled = !DEV_MODE && save.preBoosters.preWrapped <= 0;
      preWrappedBtn.classList.toggle('active', preSelected.preWrapped && (DEV_MODE || save.preBoosters.preWrapped > 0));
    }
    if (preColorBtn) {
      preColorBtn.disabled = !DEV_MODE && save.preBoosters.preColor <= 0;
      preColorBtn.classList.toggle('active', preSelected.preColor && (DEV_MODE || save.preBoosters.preColor > 0));
    }
  }

  function openPreLevel(levelId) {
    preLevelTargetId = Math.max(1, Math.min(Levels.TOTAL_LEVELS, levelId));
    preSelected = { preStriped: false, preWrapped: false, preColor: false };
    const lvl = Levels.getLevel(preLevelTargetId);
    const world = Levels.getWorldForLevel(preLevelTargetId);
    if (plWorld) plWorld.textContent = world.name;
    if (plTitle) plTitle.textContent = `Level ${lvl.id}`;
    if (plName) plName.textContent = `${lvl.name} · ${lvl.moves} moves`;
    if (plPixel && Pixel) {
      if (!plPixelImg) {
        plPixelImg = Pixel.createImg(world.pixelMood || 'idle', 64, 'mc-pixel-monkey');
        plPixel.innerHTML = '';
        plPixel.appendChild(plPixelImg);
      } else {
        Pixel.setImgMood(plPixelImg, save.streak >= 3 ? 'crown' : (world.pixelMood || 'idle'), 64);
      }
    }

    if (plGoals) {
      plGoals.innerHTML = lvl.objectives.map(obj => {
        let icon = '';
        let txt = '';
        if (obj.type === 'color') {
          icon = `<img src="${Art.getDataUrl(`tile_${obj.color}`, 64)}" alt="" />`;
          txt = `${obj.target} ${Engine.TILE_META[obj.color].name}`;
        } else if (obj.type === 'jelly') { icon = SVG_SUDS_SM; txt = 'Clear Suds'; }
        else if (obj.type === 'frosting') { icon = SVG_FOAM_SM; txt = 'Clear Foam'; }
        else if (obj.type === 'locks') { icon = SVG_LOCK_SM; txt = 'Unlock All'; }
        else if (obj.type === 'ingredients') {
          icon = `<img src="${Art.getDataUrl('ingredient', 64)}" alt="" />`;
          txt = `${obj.target || 1} Gift${(obj.target || 1) > 1 ? 's' : ''}`;
        } else if (obj.type === 'special') {
          icon = `<img src="${Art.getDataUrl('color', 64)}" alt="" />`;
          txt = `${obj.target || 2} Specials`;
        } else { icon = SVG_STAR; txt = `${(obj.target || lvl.stars[0]).toLocaleString()} pts`; }
        return `<div class="mc-goal">${icon.startsWith('<img') ? icon : `<span class="mc-goal-glyph mc-goal-${obj.type}">${icon}</span>`}<span class="mc-goal-val">${txt}</span></div>`;
      }).join('');
    }

    const rew = Levels.getRewardForLevel ? Levels.getRewardForLevel(lvl.id) : null;
    if (plReward) {
      if (rew && !save.claimedRewards[lvl.id]) {
        plReward.textContent = `Clear reward: ${rew.label}${rew.coins ? ` + ${rew.coins} Coins` : ''}${typeof rew.postcard === 'number' ? ' + Keepsake Ornament!' : ''}`;
        plReward.hidden = false;
      } else {
        plReward.hidden = true;
      }
    }

    const sLbl = getStreakBonusLabel(save.streak);
    if (plStreak) {
      plStreak.textContent = sLbl;
      plStreak.hidden = !sLbl;
    }

    renderPreLevelIcons();
    updatePreLevelBoosterUI();
    if (preLevelModal) preLevelModal.hidden = false;
  }

  // ==================== HEIRLOOM DAILY BANANA WHEEL (with custom icons!) ====================
  const WHEEL_PRIZES = [
    { label: 'Zap!', icon: 'power_zap', full: '+1 Cross Zap', color: '#47227a', ink: '#fff6e0', apply: () => { save.boosters.zap += 1; } },
    { label: 'Snip', icon: 'power_snip', full: '+1 Salon Snip', color: '#f4e6c8', ink: '#23170d', apply: () => { save.boosters.snip += 1; } },
    { label: 'Striped', icon: 'power_striped', full: '+1 Striped Start', color: '#96292f', ink: '#fff6e0', apply: () => { save.preBoosters.preStriped += 1; } },
    { label: 'Switch', icon: 'power_swap', full: '+1 Free Switch', color: '#d49a35', ink: '#23170d', apply: () => { save.boosters.swap += 1; } },
    { label: '+100', icon: 'power_coin', full: '+100 Banana Coins', color: '#1b4636', ink: '#fff6e0', apply: () => { save.coins += 100; } },
    { label: 'Wrapped', icon: 'power_wrapped', full: '+1 Wrapped Start', color: '#f4e6c8', ink: '#23170d', apply: () => { save.preBoosters.preWrapped += 1; } },
    { label: 'Blow', icon: 'power_blow', full: '+1 Hair Blow', color: '#96292f', ink: '#fff6e0', apply: () => { save.boosters.blow += 1; } },
    { label: 'Disco!', icon: 'power_color', full: '+1 Disco Color Bomb', color: '#d49a35', ink: '#23170d', apply: () => { save.preBoosters.preColor += 1; } }
  ];

  function drawWheel(angleRad) {
    if (!wheelCtx || !wheelCanvas) return;
    const w = wheelCanvas.width;
    const h = wheelCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = cx - 10;
    const slice = (Math.PI * 2) / WHEEL_PRIZES.length;

    wheelCtx.clearRect(0, 0, w, h);
    wheelCtx.save();
    wheelCtx.translate(cx, cy);
    wheelCtx.rotate(angleRad);

    WHEEL_PRIZES.forEach((p, i) => {
      const a0 = i * slice;
      const a1 = a0 + slice;
      wheelCtx.beginPath();
      wheelCtx.moveTo(0, 0);
      wheelCtx.arc(0, 0, r, a0, a1);
      wheelCtx.closePath();
      wheelCtx.fillStyle = p.color;
      wheelCtx.fill();
      wheelCtx.lineWidth = 2;
      wheelCtx.strokeStyle = '#c89c4e';
      wheelCtx.stroke();

      wheelCtx.save();
      wheelCtx.rotate(a0 + slice / 2);
      // Draw crisp custom illustrated power icon near outer rim!
      const spr = Art.getSprite(p.icon, 72);
      const isz = Math.round(r * 0.27);
      const ix = r - isz - 14;
      wheelCtx.save();
      wheelCtx.translate(ix + isz / 2, 0);
      wheelCtx.rotate(Math.PI / 2);
      // Contrast backing disc so warm-gold icons (Wrapped) pop crisply on cream slices
      if (p.ink && p.ink !== '#fff5e0' && p.ink !== '#fff8e8' && p.icon !== 'power_snip') {
        wheelCtx.beginPath();
        wheelCtx.arc(0, 0, isz * 0.54, 0, Math.PI * 2);
        wheelCtx.fillStyle = 'rgba(42, 22, 12, 0.78)';
        wheelCtx.fill();
        wheelCtx.lineWidth = 1.5;
        wheelCtx.strokeStyle = 'rgba(229, 193, 108, 0.85)';
        wheelCtx.stroke();
      }
      wheelCtx.drawImage(spr, -isz / 2, -isz / 2, isz, isz);
      wheelCtx.restore();

      // Concise crisp label inward from icon
      wheelCtx.textAlign = 'right';
      wheelCtx.textBaseline = 'middle';
      wheelCtx.fillStyle = p.ink;
      wheelCtx.font = '700 12px "STH Sans", sans-serif';
      wheelCtx.fillText(p.label, ix - 5, 0);
      wheelCtx.restore();
    });

    // Outer brass bezel & alternating stud pegs
    wheelCtx.beginPath();
    wheelCtx.arc(0, 0, r, 0, Math.PI * 2);
    wheelCtx.lineWidth = 7;
    wheelCtx.strokeStyle = '#b5893d';
    wheelCtx.stroke();
    wheelCtx.beginPath();
    wheelCtx.arc(0, 0, r + 3.5, 0, Math.PI * 2);
    wheelCtx.lineWidth = 1.5;
    wheelCtx.strokeStyle = '#f5deaa';
    wheelCtx.stroke();

    for (let s = 0; s < WHEEL_PRIZES.length; s++) {
      const ang = s * slice;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      wheelCtx.beginPath();
      wheelCtx.arc(px, py, 3.8, 0, Math.PI * 2);
      wheelCtx.fillStyle = '#fff3cf';
      wheelCtx.fill();
      wheelCtx.lineWidth = 1;
      wheelCtx.strokeStyle = '#5c3f14';
      wheelCtx.stroke();
    }

    // Crimson wax-seal center hub
    wheelCtx.beginPath();
    wheelCtx.arc(0, 0, 26, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#8f262c';
    wheelCtx.fill();
    wheelCtx.lineWidth = 3;
    wheelCtx.strokeStyle = '#f0ca7d';
    wheelCtx.stroke();
    wheelCtx.fillStyle = '#fff6e0';
    wheelCtx.font = '700 16px Georgia, serif';
    wheelCtx.textAlign = 'center';
    wheelCtx.textBaseline = 'middle';
    wheelCtx.fillText('★', 0, 1);

    wheelCtx.restore();
  }

  function openWheelModal() {
    if (!wheelModal) return;
    const ready = save.lastSpinDate !== todayStr();
    if (wheelSpinBtn) {
      wheelSpinBtn.disabled = !ready || wheelSpinning;
      wheelSpinBtn.textContent = ready ? 'Spin Free' : 'Come back tomorrow';
    }
    if (wheelSub) {
      wheelSub.textContent = ready
        ? 'One free spin every day for bonus powers & coins!'
        : 'Already spun today — next free spin unlocks tomorrow!';
    }
    if (wheelResult) wheelResult.hidden = true;
    drawWheel(wheelAngle);
    wheelModal.hidden = false;
  }

  function spinWheel() {
    if (wheelSpinning || save.lastSpinDate === todayStr()) return;
    wheelSpinning = true;
    if (wheelSpinBtn) wheelSpinBtn.disabled = true;
    if (wheelResult) wheelResult.hidden = true;
    Audio.unlock();

    const winIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const slice = (Math.PI * 2) / WHEEL_PRIZES.length;
    const targetMod = ((-Math.PI / 2) - (winIdx + 0.5) * slice) % (Math.PI * 2);
    const startAngle = wheelAngle;
    const delta = (Math.PI * 2) * 5 + ((targetMod - startAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const dur = 3200;
    const t0 = performance.now();
    let lastTickIdx = -1;

    function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3.2);
      wheelAngle = startAngle + delta * ease;
      drawWheel(wheelAngle);
      const curTick = Math.floor(wheelAngle / slice);
      if (curTick !== lastTickIdx) {
        lastTickIdx = curTick;
        Audio.play('wheelTick');
      }
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        wheelSpinning = false;
        const prize = WHEEL_PRIZES[winIdx];
        prize.apply();
        save.lastSpinDate = todayStr();
        persistSave();
        updateBoostersUI();
        updateMetaCounters();
        Audio.play('wheelWin');
        if (wheelResult) {
          wheelResult.innerHTML = `<img src="${Art.getDataUrl(prize.icon, 64)}" alt="" /><span>You won ${prize.full}!</span>`;
          wheelResult.hidden = false;
        }
        if (wheelCanvas) {
          const wr = wheelCanvas.getBoundingClientRect();
          spawnConfettiBurst(wr.left + wr.width * 0.5, wr.top + wr.height * 0.25, 30, 220);
        }
        if (wheelSpinBtn) wheelSpinBtn.textContent = 'Come back tomorrow!';
        if (wheelSub) wheelSub.textContent = 'Saved straight to your Monkey pouch!';
      }
    }
    requestAnimationFrame(tick);
  }

  // ==================== GOLDEN BANANA SHOP (IN-GAME COINS) ====================
  const SHOP_ITEMS = [
    { key: 'snip', name: 'Salon Snip', desc: 'Clears any single tile or blocker', cost: 60, img: () => Art.getDataUrl('power_snip', 96), getOwned: () => save.boosters.snip, buy: () => { save.boosters.snip += 1; } },
    { key: 'swap', name: 'Free Switch', desc: 'Swap two neighbors for 0 moves', cost: 70, img: () => Art.getDataUrl('power_swap', 96), getOwned: () => save.boosters.swap, buy: () => { save.boosters.swap += 1; } },
    { key: 'blow', name: 'Hair Blow', desc: 'Reshuffles the board cleanly', cost: 50, img: () => Art.getDataUrl('power_blow', 96), getOwned: () => save.boosters.blow, buy: () => { save.boosters.blow += 1; } },
    { key: 'zap', name: 'Cross Zap', desc: 'Blasts an entire row AND column instantly', cost: 85, img: () => Art.getDataUrl('power_zap', 96), getOwned: () => save.boosters.zap, buy: () => { save.boosters.zap += 1; } },
    { key: 'preStriped', name: 'Striped Start', desc: 'Begin a level with a line blaster', cost: 45, img: () => Art.getDataUrl('power_striped', 96), getOwned: () => save.preBoosters.preStriped, buy: () => { save.preBoosters.preStriped += 1; } },
    { key: 'preWrapped', name: 'Wrapped Start', desc: 'Begin a level with a double bomb', cost: 65, img: () => Art.getDataUrl('power_wrapped', 96), getOwned: () => save.preBoosters.preWrapped, buy: () => { save.preBoosters.preWrapped += 1; } },
    { key: 'preColor', name: 'Disco Bomb', desc: 'Start with a rainbow color zapper', cost: 95, img: () => Art.getDataUrl('power_color', 96), getOwned: () => save.preBoosters.preColor, buy: () => { save.preBoosters.preColor += 1; } }
  ];

  function renderShop() {
    if (!shopGrid) return;
    if (shopCoins) shopCoins.textContent = save.coins.toLocaleString();
    shopGrid.innerHTML = SHOP_ITEMS.map(item => `
      <div class="mc-shop-item">
        <img src="${item.img()}" alt="${item.name}" />
        <div class="mc-shop-info">
          <strong>${item.name}</strong>
          <span class="mc-shop-desc">${item.desc}</span>
          <span class="mc-shop-owned">Owned: ${item.getOwned()}</span>
        </div>
        <button class="mc-buy-btn" data-shop-key="${item.key}" ${save.coins < item.cost ? 'disabled' : ''}>
          <span class="mc-coin-dot" aria-hidden="true"></span> ${item.cost}
        </button>
      </div>`).join('');
    shopGrid.querySelectorAll('.mc-buy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-shop-key');
        const it = SHOP_ITEMS.find(x => x.key === key);
        if (!it || save.coins < it.cost) return;
        save.coins -= it.cost;
        it.buy();
        persistSave();
        Audio.unlock();
        Audio.play('coin');
        updateBoostersUI();
        updateMetaCounters();
        renderShop();
      });
    });
  }

  function openShopModal() {
    if (!shopModal) return;
    renderShop();
    shopModal.hidden = false;
  }

  // ==================== STH'S INTERACTIVE KEEPSAKE TREE (10 Ornaments!) ====================
  const TREE_SPOTS = [
    { x: 96,  y: 238, r: 13 }, // World 0: Banana Jungle (Lv 10)
    { x: 140, y: 244, r: 13 }, // World 1: Treehouse Village (Lv 20)
    { x: 184, y: 238, r: 13 }, // World 2: Blossom Salon (Lv 30)
    { x: 108, y: 194, r: 13 }, // World 3: Duck Lagoon (Lv 40)
    { x: 172, y: 194, r: 13 }, // World 4: Dreamy Clouds (Lv 50)
    { x: 140, y: 162, r: 13 }, // World 5: Aurora Peak (Lv 60)
    { x: 112, y: 130, r: 12 }, // World 6: Winter Symphony (Lv 70)
    { x: 168, y: 130, r: 12 }, // World 7: Portal Arcade (Lv 80)
    { x: 140, y: 96,  r: 12 }, // World 8: Neon Rooftop (Lv 90)
    { x: 140, y: 38,  r: 19, isStar: true } // World 9: Jungle CEO's Tower (Lv 100!)
  ];

  function renderKeepsakeTree(pickId) {
    if (typeof pickId === 'number') selectedOrnamentId = pickId;
    const unlockedCount = Levels.WORLDS.filter(w => hasUnlockedPostcard(w)).length;
    if (treeProgressEl) treeProgressEl.textContent = `${unlockedCount} / ${Levels.WORLDS.length} hung`;

    if (treeOrnamentsEl) {
      treeOrnamentsEl.innerHTML = Levels.WORLDS.map((w, idx) => {
        const spot = TREE_SPOTS[idx];
        const unlocked = hasUnlockedPostcard(w);
        const orn = w.ornament || { title: w.name, short: w.name, color: '#e6b44c' };
        const isSel = selectedOrnamentId === w.id;
        const fillCol = unlocked ? orn.color : '#2c4a3f';
        const haloOpacity = unlocked ? (isSel ? 0.52 : 0.24) : 0;
        const strokeCol = isSel ? '#fff6d1' : (unlocked ? '#f4c97a' : 'rgba(244,201,122,0.34)');

        if (spot.isStar) {
          return `<g class="mc-tree-orn ${unlocked ? 'unlocked' : 'locked'} ${isSel ? 'selected' : ''}" data-orn-id="${w.id}" transform="translate(${spot.x}, ${spot.y})" role="button" tabindex="0" aria-label="${orn.title}">
            <circle class="mc-orn-halo" cx="0" cy="0" r="24" fill="${fillCol}" opacity="${haloOpacity}" />
            <path class="mc-orn-ring" d="M0 -18 L4.8 -6 L17.6 -5.2 L7.6 3.1 L10.8 15.8 L0 8.8 L-10.8 15.8 L-7.6 3.1 L-17.6 -5.2 L-4.8 -6 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${isSel ? 2.6 : 1.6}" stroke-linejoin="round" />
            ${unlocked ? '<circle cx="-3" cy="-4" r="2.6" fill="#fffdf2" opacity="0.85" />' : ''}
          </g>`;
        }

        return `<g class="mc-tree-orn ${unlocked ? 'unlocked' : 'locked'} ${isSel ? 'selected' : ''}" data-orn-id="${w.id}" transform="translate(${spot.x}, ${spot.y})" role="button" tabindex="0" aria-label="${orn.title}">
          <line x1="0" y1="${-spot.r - 8}" x2="0" y2="${-spot.r + 1}" stroke="#d9a84e" stroke-width="1.5" />
          <rect x="-4" y="${-spot.r - 3}" width="8" height="5" rx="1" fill="#c89c4e" />
          <circle class="mc-orn-halo" cx="0" cy="0" r="${spot.r + 7}" fill="${fillCol}" opacity="${haloOpacity}" />
          <circle class="mc-orn-ring" cx="0" cy="0" r="${spot.r}" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${isSel ? 2.6 : 1.6}" />
          ${unlocked
            ? `<ellipse cx="${-spot.r * 0.32}" cy="${-spot.r * 0.32}" rx="${spot.r * 0.24}" ry="${spot.r * 0.16}" fill="#fffdf5" opacity="0.72" transform="rotate(-30 ${-spot.r * 0.32} ${-spot.r * 0.32})" />`
            : `<text x="0" y="4" text-anchor="middle" fill="#a8c0b6" font-size="11" font-weight="700" font-family="STH Sans, sans-serif">${w.end}</text>`}
        </g>`;
      }).join('');

      treeOrnamentsEl.querySelectorAll('.mc-tree-orn').forEach(g => {
        const pick = () => {
          const id = Number(g.getAttribute('data-orn-id'));
          Audio.unlock();
          Audio.play('select');
          renderKeepsakeTree(id);
        };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
        });
      });
    }

    const w = Levels.getWorld(selectedOrnamentId) || Levels.WORLDS[0];
    const unlocked = hasUnlockedPostcard(w);
    const orn = w.ornament || { title: w.name, short: w.name, color: '#e6b44c', perkLabel: '', img: w.mascot, note: '' };

    if (treeDetailEl) {
      treeDetailEl.innerHTML = `
        <span class="mc-tree-detail-badge ${unlocked ? 'unlocked' : 'locked'}">${unlocked ? 'Hung on Tree · Active Perk' : `Clear Level ${w.end} to Hang`}</span>
        <img class="${unlocked ? '' : 'locked'}" src="${orn.img}" alt="${unlocked ? orn.title : 'Locked keepsake'}" />
        <h3>${orn.title}</h3>
        <p>${unlocked ? orn.note : `Reach and beat ${w.name}'s crowned boss level (Lv ${w.end}) to hang this ornament on the tree and activate its gift perk.`}</p>
        <div class="mc-tree-perk">
          <small>Permanent Game Perk</small>
          <strong>${orn.perkLabel}</strong>
        </div>`;
    }

    if (treeStripEl) {
      treeStripEl.innerHTML = Levels.WORLDS.map(item => {
        const isUn = hasUnlockedPostcard(item);
        const o = item.ornament || { short: item.name, color: '#e6b44c' };
        return `<button type="button" class="mc-tree-chip ${isUn ? '' : 'locked'} ${selectedOrnamentId === item.id ? 'selected' : ''}" data-chip-id="${item.id}" role="tab" aria-selected="${selectedOrnamentId === item.id}">
          <span class="mc-tree-chip-dot" style="background:${o.color}"></span>
          <span>Lv ${item.end}</span>
        </button>`;
      }).join('');
      treeStripEl.querySelectorAll('.mc-tree-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          Audio.unlock();
          Audio.play('select');
          renderKeepsakeTree(Number(btn.getAttribute('data-chip-id')));
        });
      });
    }
  }

  function openAlbumModal() {
    if (!albumModal) return;
    renderKeepsakeTree(selectedOrnamentId);
    albumModal.hidden = false;
  }

  // ==================== TABBED GUIDE & POWERS ENCYCLOPEDIA ====================
  function renderGuideTab(tab = 'pieces') {
    if (!guideBody) return;
    document.querySelectorAll('.mc-gtab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    guideBody.scrollTop = 0;

    if (tab === 'pieces') {
      const notes = [
        'Starter · Her golden obsession — match 3+ to score!',
        'Starter · STH herself — round glasses & bow icon.',
        'Starter · Long luxury bath lover — crystal aqua drop.',
        'Starter · Sleeps past all 7 morning alarms!',
        'Unlocks Lv 3 · Hair salon pro — chrome snip shears.',
        'Unlocks Lv 11 · Oops! Daily slip & bonk band-aid.',
        'Unlocks Lv 6 · Frosted spruce from Treehouse Village.',
        'Unlocks Lv 22 · Strawberry frosted ring from Blossom Salon.',
        'Unlocks Lv 61 · Winter Symphony — shimmering double beam note!',
        'Unlocks Lv 61 · Winter Symphony — glacier crystal snowflake.',
        'Unlocks Lv 81 · Neon Rooftop & CEO Tower — CRIX tile!'
      ];
      guideBody.innerHTML = `<div class="mc-guide-tiles">${Engine.TILE_META.map((m, i) => `
        <div class="mc-guide-tile">
          <img src="${Art.getDataUrl(`tile_${m.id}`, 96)}" alt="${m.name}" />
          <div><strong>${m.name}</strong><span>${notes[i] || ''}</span></div>
        </div>`).join('')}</div>`;
    } else if (tab === 'powers') {
      const pSnip = Art.getDataUrl('power_snip', 72);
      const pSwap = Art.getDataUrl('power_swap', 72);
      const pBlow = Art.getDataUrl('power_blow', 72);
      const pZap = Art.getDataUrl('power_zap', 72);
      const s0 = Art.getDataUrl('power_striped', 72);
      const s3 = Art.getDataUrl('power_wrapped', 72);
      const dc = Art.getDataUrl('power_duck', 72);
      const cb = Art.getDataUrl('power_color', 72);
      guideBody.innerHTML = `
        <div class="mc-guide-specials">
          <p class="mc-guide-section-h">In-Level Boosters</p>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${pSnip}" alt="Salon Snip" /></div><div><strong>Salon Snip</strong><span>Tap any single tile, lock, foam, or burrito to snip it away for 0 moves.</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${pSwap}" alt="Free Switch" /></div><div><strong>Free Switch</strong><span>Swap any two neighboring tiles without spending a move!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${pBlow}" alt="Hair Blow" /></div><div><strong>Hair Blow</strong><span>Swirls a fresh breeze to reshuffle the entire board cleanly.</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${pZap}" alt="Cross Zap" /></div><div><strong>Cross Zap</strong><span>Fires twin violet &amp; gold lasers to wipe an entire row AND column for 0 moves!</span></div></div>
          <p class="mc-guide-section-h">Match-Created Specials &amp; Combos</p>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${s0}" alt="Striped Ribbon" /></div><div><strong>4 in a Line → Striped Ribbon</strong><span>Blasts an entire row or column with a laser comet!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${dc}" alt="Rubber Duck" /></div><div><strong>2×2 Square → Rubber Duck</strong><span>Flies straight to the trickiest goal tile or blocker!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${s3}" alt="Wrapped Bomb" /></div><div><strong>L or T Shape → Wrapped Bomb</strong><span>Explodes TWICE in a massive 3×3 ring!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${cb}" alt="Disco Bomb" /></div><div><strong>5 in a Line → Disco Color Bomb</strong><span>Zaps every single tile of the swapped color!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${s0}" alt="" />+<img src="${s0}" alt="" /></div><div><strong>Striped + Striped</strong><span>Instant cross laser wiping a full row AND column.</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${s0}" alt="" />+<img src="${s3}" alt="" /></div><div><strong>Striped + Wrapped</strong><span>GIANT 3-row &amp; 3-column mega cross blast!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${s3}" alt="" />+<img src="${s3}" alt="" /></div><div><strong>Wrapped + Wrapped</strong><span>Double 5×5 super boom!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${cb}" alt="" />+<img src="${s0}" alt="" /></div><div><strong>Disco + Striped / Wrapped</strong><span>Turns EVERY tile of that color into live blasts!</span></div></div>
          <div class="mc-combo-row"><div class="mc-combo-icons"><img src="${cb}" alt="" />+<img src="${cb}" alt="" /></div><div><strong>Disco + Disco</strong><span>FULL BOARD wipeout! Ultimate spectacle!</span></div></div>
        </div>`;
    } else if (tab === 'blockers') {
      guideBody.innerHTML = `
        <div class="mc-guide-specials">
          <div class="mc-guide-spec"><strong>Suds (Single &amp; Double)</strong><span>Match tiles on top of aqua/pink suds to scrub them shiny clean!</span></div>
          <div class="mc-guide-spec"><strong>Hair Foam (1–2 Layers)</strong><span>Match directly next to foam puffs—or hit with specials—to pop them.</span></div>
          <div class="mc-guide-spec"><strong>Bubble Locks</strong><span>Tiles inside locks can't move until you match them in place or snip them.</span></div>
          <div class="mc-guide-spec"><strong>Blanket Burrito</strong><span>Cozy sleeper! If you don't clear one this turn, it spreads to a neighbor.</span></div>
          <div class="mc-guide-spec"><strong>Gift Drops</strong><span>Guide wrapped gifts down to the glowing golden arrows at the bottom!</span></div>
          <div class="mc-guide-spec"><strong>Conveyor Belts</strong><span>Introduced in Lv 9 &amp; Winter Symphony — every turn shifts the entire belt row sideways!</span></div>
          <div class="mc-guide-spec"><strong>Warp Portals</strong><span>From Portal Arcade onward, tiles falling into blue gates teleport straight out of golden gates.</span></div>
          <div class="mc-guide-spec"><strong>Ticking Sugar Bombs</strong><span>Each turn reduces their fuse by 1. Match or Zap them before hitting 0 or BOOM!</span></div>
          <div class="mc-guide-spec"><strong>Timed Blitz Stages</strong><span>Race the countdown clock instead of moves — fast cascades beat the buzzer!</span></div>
          <div class="mc-guide-spec"><strong>Jungle CEO's Tower (Lv 91–100)</strong><span>Final Boss stage! He refuses ALL free gifts on tap and sabotages your board every 3–4 moves.</span></div>
        </div>`;
    } else {
      guideBody.innerHTML = `
        <div class="mc-guide-specials">
          <div class="mc-guide-spec"><strong>10 Keepsake Tree Ornaments &amp; Perks</strong><span>Beat every world's boss level (10, 20, 30… up to the CEO Crown at Lv 100!) to hang glowing ornaments and unlock permanent score, move, hint, and coin perks.</span></div>
          <div class="mc-guide-spec"><strong>Level Clear Rewards</strong><span>Beating key levels awards free Snips, Switches, Blows, Cross Zaps, starting powers &amp; bonus Banana Coins. Look for gift tags on the Saga Map.</span></div>
          <div class="mc-guide-spec"><strong>Win-Streak Monkey Crown</strong><span>Win levels in a row to start your next level with FREE pre-placed specials (Streak 1: Striped · 2: Striped + Duck · 3+: Wrapped + Disco).</span></div>
          <div class="mc-guide-spec"><strong>Secret Jungle CEO Taps</strong><span>Outside World 9, tap Jungle CEO 5 times for a rescue gift… and keep pestering him (15 taps!) for “just one more!”</span></div>
          <div class="mc-guide-spec"><strong>Daily Banana Wheel</strong><span>One free spin every day on the heirloom carousel for Cross Zaps, coins, boosters &amp; starting bombs.</span></div>
          <div class="mc-guide-spec"><strong>Banana Coin Shop</strong><span>Spend coins earned from stars &amp; milestones to stock up anytime — 100% free in-game!</span></div>
        </div>`;
    }
  }

  // Wire Buttons
  document.getElementById('mc-play-btn').addEventListener('click', (e) => {
    e.currentTarget.blur();
    Audio.unlock();
    Audio.play('pinPop');
    openPreLevel(save.unlockedLevel);
  });
  document.getElementById('mc-levels-btn').addEventListener('click', () => {
    Audio.unlock();
    Audio.play('pinPop');
    setMode('map');
  });
  if (wheelBtn) wheelBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openWheelModal(); });
  if (mapWheelBtn) mapWheelBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openWheelModal(); });
  if (shopBtn) shopBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openShopModal(); });
  if (titleCoinsBtn) titleCoinsBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openShopModal(); });
  if (albumBtn) albumBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openAlbumModal(); });
  if (mapTreeBtn) mapTreeBtn.addEventListener('click', () => { Audio.unlock(); Audio.play('pinPop'); openAlbumModal(); });
  document.getElementById('mc-guide-btn').addEventListener('click', () => {
    Audio.unlock();
    Audio.play('pinPop');
    renderGuideTab('pieces');
    guideModal.hidden = false;
  });
  document.getElementById('mc-guide-close').addEventListener('click', () => { guideModal.hidden = true; });
  const guideX = document.getElementById('mc-guide-x');
  if (guideX) guideX.addEventListener('click', () => { guideModal.hidden = true; });
  document.querySelectorAll('.mc-gtab').forEach(btn => {
    btn.addEventListener('click', () => renderGuideTab(btn.getAttribute('data-tab')));
  });

  // Pre-Level Modal wiring
  const plClose = document.getElementById('mc-pl-close');
  if (plClose) plClose.addEventListener('click', () => { preLevelModal.hidden = true; });
  [['preStriped', preStripedBtn], ['preWrapped', preWrappedBtn], ['preColor', preColorBtn]].forEach(([k, btn]) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (!DEV_MODE && save.preBoosters[k] <= 0) return;
      preSelected[k] = !preSelected[k];
      Audio.play('select');
      updatePreLevelBoosterUI();
    });
  });
  if (plStartBtn) plStartBtn.addEventListener('click', () => {
    const chosen = [];
    if (preSelected.preStriped && (DEV_MODE || save.preBoosters.preStriped > 0)) {
      if (!DEV_MODE) save.preBoosters.preStriped -= 1;
      chosen.push('striped');
    }
    if (preSelected.preWrapped && (DEV_MODE || save.preBoosters.preWrapped > 0)) {
      if (!DEV_MODE) save.preBoosters.preWrapped -= 1;
      chosen.push('wrapped');
    }
    if (preSelected.preColor && (DEV_MODE || save.preBoosters.preColor > 0)) {
      if (!DEV_MODE) save.preBoosters.preColor -= 1;
      chosen.push('color');
    }
    if (chosen.length && !DEV_MODE) persistSave();
    const streakBonus = getStreakBonusSpecials(save.streak);
    preLevelModal.hidden = true;
    startLevel(preLevelTargetId, { startingSpecials: [...streakBonus, ...chosen] });
  });

  // Wheel, Shop, Album close/spin wiring
  const wheelClose = document.getElementById('mc-wheel-close');
  if (wheelClose) wheelClose.addEventListener('click', () => { wheelModal.hidden = true; });
  if (wheelSpinBtn) wheelSpinBtn.addEventListener('click', spinWheel);
  const shopClose = document.getElementById('mc-shop-close');
  if (shopClose) shopClose.addEventListener('click', () => { shopModal.hidden = true; });
  const albumClose = document.getElementById('mc-album-close');
  if (albumClose) albumClose.addEventListener('click', () => { albumModal.hidden = true; });

  document.getElementById('mc-map-back').addEventListener('click', () => setMode('title'));
  document.getElementById('mc-hud-map').addEventListener('click', (e) => { e.currentTarget.blur(); setMode('map'); });
  document.getElementById('mc-hud-pause').addEventListener('click', (e) => { e.currentTarget.blur(); setMode('paused'); });
  document.getElementById('mc-hud-restart').addEventListener('click', (e) => { e.currentTarget.blur(); startLevel(currentLevelId); });

  const handleToggleMute = (e) => {
    e.currentTarget.blur();
    Audio.toggle();
    updateMuteUI();
  };
  const handleToggleMusic = (e) => {
    e.currentTarget.blur();
    Audio.unlock();
    Audio.toggleMusic();
    updateMuteUI();
  };
  muteBtn.addEventListener('click', handleToggleMute);
  if (titleMuteBtn) titleMuteBtn.addEventListener('click', handleToggleMute);
  if (musicBtn) musicBtn.addEventListener('click', handleToggleMusic);
  if (titleMusicBtn) titleMusicBtn.addEventListener('click', handleToggleMusic);

  const handleOpenJukebox = (e) => {
    e.currentTarget.blur();
    Audio.unlock();
    Audio.play('pinPop');
    openJukeboxModal();
  };
  if (trackBtn) trackBtn.addEventListener('click', handleOpenJukebox);
  if (pauseTrackBtn) pauseTrackBtn.addEventListener('click', handleOpenJukebox);
  if (jukeboxClose) jukeboxClose.addEventListener('click', () => { jukeboxModal.hidden = true; });
  if (jukeboxDone) jukeboxDone.addEventListener('click', () => { jukeboxModal.hidden = true; });
  if (jukeboxNext) jukeboxNext.addEventListener('click', () => {
    if (Audio.cycleTrack) {
      Audio.cycleTrack();
      updateTrackLabel();
      updateMuteUI();
    }
  });

  // Boosters
  boosterSnip.addEventListener('click', (e) => {
    e.currentTarget.blur();
    if ((!DEV_MODE && save.boosters.snip <= 0) || busy) return;
    activeBooster = activeBooster === 'snip' ? null : 'snip';
    selected = null;
    updateBoostersUI();
  });
  boosterSwap.addEventListener('click', (e) => {
    e.currentTarget.blur();
    if ((!DEV_MODE && save.boosters.swap <= 0) || busy) return;
    activeBooster = activeBooster === 'swap' ? null : 'swap';
    selected = null;
    updateBoostersUI();
  });
  boosterBlow.addEventListener('click', async (e) => {
    e.currentTarget.blur();
    if ((!DEV_MODE && save.boosters.blow <= 0) || busy || !state || state.status !== 'playing') return;
    busy = true;
    if (!DEV_MODE) save.boosters.blow = Math.max(0, save.boosters.blow - 1);
    persistSave();
    updateBoostersUI();
    Engine.shuffleBoard(state, false);
    await playShuffleAnim(state.grid);
    busy = false;
  });
  if (boosterZap) {
    boosterZap.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if ((!DEV_MODE && save.boosters.zap <= 0) || busy) return;
      activeBooster = activeBooster === 'zap' ? null : 'zap';
      selected = null;
      updateBoostersUI();
    });
  }

  // Modal Actions
  document.getElementById('mc-pause-resume').addEventListener('click', () => setMode('playing'));
  document.getElementById('mc-pause-restart').addEventListener('click', () => startLevel(currentLevelId));
  document.getElementById('mc-pause-map').addEventListener('click', () => setMode('map'));
  document.getElementById('mc-pause-home').addEventListener('click', () => setMode('title'));

  winNextBtn.addEventListener('click', () => {
    if (currentLevelId < Levels.TOTAL_LEVELS) {
      winModal.hidden = true;
      openPreLevel(currentLevelId + 1);
    } else {
      setMode('map');
    }
  });
  document.getElementById('mc-win-replay').addEventListener('click', () => startLevel(currentLevelId));
  document.getElementById('mc-win-map').addEventListener('click', () => setMode('map'));

  document.getElementById('mc-lose-retry').addEventListener('click', () => startLevel(currentLevelId));
  document.getElementById('mc-lose-map').addEventListener('click', () => setMode('map'));

  // Cute interactive tap on top-left Pixel Monkey!
  if (hudPixel) {
    hudPixel.addEventListener('click', () => {
      Audio.unlock();
      Audio.play('quip');
      setHudPixelMood('love', 1600);
      const hr = hudPixel.getBoundingClientRect();
      if (hr.width > 0) spawnFxSparks(hr.left + hr.width / 2, hr.top + hr.height / 2, '#FF78A0', 12, 95);
    });
  }

  // Wire interactive + freely draggable ("pickable") Jungle CEO!
  if (ceoBtn) {
    ceoBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      ceoBtn.setPointerCapture?.(e.pointerId);
      const rect = ceoBtn.getBoundingClientRect();
      ceoDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        lastX: e.clientX,
        lastT: performance.now(),
        moved: false
      };
      ceoJustDragged = false;
      if (ceoTiltTimer) { clearTimeout(ceoTiltTimer); ceoTiltTimer = null; }
    });

    ceoBtn.addEventListener('pointermove', (e) => {
      if (!ceoDrag || e.pointerId !== ceoDrag.pointerId) return;
      const dx = e.clientX - ceoDrag.startX;
      const dy = e.clientY - ceoDrag.startY;
      if (!ceoDrag.moved && Math.hypot(dx, dy) >= 9) {
        ceoDrag.moved = true;
        ceoHasMoved = true;
        ceoIsPicked = true;
        setCeoMood('picked', 'is-picked', 0);
        const line = CEO_PICKED_LINES[Math.floor(Math.random() * CEO_PICKED_LINES.length)];
        setCeoSpeech(line, 0);
        Audio.play('quip');
      }
      if (ceoDrag.moved) {
        const now = performance.now();
        const dtMs = Math.max(8, now - ceoDrag.lastT);
        const vx = ((e.clientX - ceoDrag.lastX) / dtMs) * 16;
        ceoDrag.lastX = e.clientX;
        ceoDrag.lastT = now;
        ceoTilt = Math.max(-26, Math.min(26, ceoTilt * 0.65 + vx * 0.72));
        setCeoPosition(e.clientX - ceoDrag.offsetX, e.clientY - ceoDrag.offsetY, ceoTilt);
        if (Math.abs(vx) > 7 && Math.random() < 0.4) {
          spawnFxSparks(e.clientX, e.clientY + 24, '#C898FF', 3, 60);
        }
      }
    });

    const endCeoDrag = (e) => {
      if (!ceoDrag || e.pointerId !== ceoDrag.pointerId) return;
      const wasMoved = ceoDrag.moved;
      ceoBtn.releasePointerCapture?.(e.pointerId);
      ceoDrag = null;
      if (wasMoved) {
        ceoIsPicked = false;
        ceoJustDragged = true;
        ceoTilt = 0;
        setCeoPosition(ceoPos.x, ceoPos.y, 0);
        const cr = ceoBtn.getBoundingClientRect();
        spawnFxSparks(cr.left + cr.width * 0.5, cr.bottom - 12, '#FFE8A8', 10, 90);
        Audio.play('swap');
        const msg = CEO_DROP_LINES[Math.floor(Math.random() * CEO_DROP_LINES.length)];
        setCeoMood(state && state.movesLeft <= 5 ? 'mock' : 'idle', 'is-dropped', 550);
        setCeoSpeech(msg, 2400);
        setTimeout(() => { ceoJustDragged = false; }, 120);
      }
    };
    ceoBtn.addEventListener('pointerup', endCeoDrag);
    ceoBtn.addEventListener('pointercancel', endCeoDrag);

    ceoBtn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (ceoJustDragged) return;
      handleTapCeo();
    });
  }

  // Mount animated 8-frame pixel mini-monkeys & Jungle CEO ("CRIX")
  function mountPixelMonkeys() {
    if (Pixel) {
      if (titlePixelLeft) titlePixelLeft.appendChild(Pixel.createImg('wave', 64, 'mc-pixel-monkey'));
      if (titlePixelRight) titlePixelRight.appendChild(Pixel.createImg('cheer', 64, 'mc-pixel-monkey'));
      if (hudPixel) {
        hudPixelImg = Pixel.createImg('idle', 48, 'mc-pixel-monkey');
        hudPixel.appendChild(hudPixelImg);
      }
    }
    if (PixelCEO) {
      if (ceoSprite) {
        ceoImg = PixelCEO.createImg('idle', 58, 'mc-pixel-ceo');
        ceoSprite.appendChild(ceoImg);
      }
      if (loseCeoEl) {
        loseCeoImg = PixelCEO.createImg('mock', 68, 'mc-pixel-ceo');
        loseCeoEl.appendChild(loseCeoImg);
      }
    }
    if (ceoBtn) ceoBtn.hidden = !(mode === 'playing' || mode === 'gameover');
  }

  // Expose lightweight state hook for automated verification
  window.STHMatchGame = {
    getState: () => state,
    getSave: () => save,
    getMode: () => mode,
    getActivePerks,
    isAnimating: () => busy || !!swapAnim || popAnims.size > 0 || !!shuffleAnim,
    getAnimStats: () => ({
      busy,
      swapActive: !!swapAnim,
      popCount: popAnims.size,
      animCount: anims.length,
      framesWithSwap: animCountDebug,
      trayGlow,
      fx: { ...fxEventsDebug, liveOrbs: fxOrbs.length, liveConfetti: fxConfetti.length }
    }),
    getHudMonkeyMood: () => hudPixelMood,
    getCEOState: () => ({
      taps: ceoTapCount,
      giftGiven: ceoGiftGiven,
      giftCount: ceoGiftCount,
      isBossWorld: !!(state && Levels.getWorldForLevel(state.level.id)?.isBossWorld),
      mood: ceoMood,
      tapAnim: ceoLastTapAnim,
      isPicked: ceoIsPicked,
      isMock: !!(ceoBtn && ceoBtn.classList.contains('is-mock')),
      x: Math.round(ceoPos.x),
      y: Math.round(ceoPos.y),
      bubble: ceoBubble && !ceoBubble.hidden ? ceoBubble.textContent : ''
    }),
    getLoadingState: () => ({ ...loadingState }),
    getWorldFx: () => activeWorldFx,
    getLevelMeta: () => ({ worlds: Levels.WORLDS.length, levels: Levels.TOTAL_LEVELS, tileTypes: Engine.TILE_META.length }),
    tapCEO: handleTapCeo,
    dragCEOTo: (x, y, keepPicked = false) => {
      ceoHasMoved = true;
      ceoIsPicked = keepPicked;
      setCeoPosition(x, y, keepPicked ? 14 : 0);
      setCeoMood(keepPicked ? 'picked' : 'idle', keepPicked ? 'is-picked' : 'is-dropped', keepPicked ? 0 : 500);
      setCeoSpeech(keepPicked ? CEO_PICKED_LINES[0] : CEO_DROP_LINES[0], keepPicked ? 0 : 2400);
    },
    setMovesLeftForTest: (n) => {
      if (!state) return;
      state.movesLeft = n;
      displayMoves = n;
      updateHUD();
      checkCeoMock();
    },
    setTimeLeftForTest: (sec) => {
      if (!state) return;
      state.timeLeft = sec;
      updateHUD();
    },
    getAudioStats: () => Audio.getDebugStats ? Audio.getDebugStats() : null,
    cycleTrack: () => Audio.cycleTrack ? Audio.cycleTrack() : null,
    openPreLevel,
    openWheelModal,
    openShopModal,
    openAlbumModal,
    openKeepsakeTree: openAlbumModal,
    selectOrnament: (id) => renderKeepsakeTree(id),
    openGuideTab: (tab) => { renderGuideTab(tab); guideModal.hidden = false; },
    openSaveModal: () => openSaveModal(),
    isDevMode: () => DEV_MODE,
    getSaveSummary: () => ({
      devMode: DEV_MODE,
      schemaVersion: save.schemaVersion,
      unlockedLevel: effectiveUnlockedLevel(),
      totalStars: totalStars(),
      coins: save.coins,
      boosters: { ...save.boosters },
      preBoosters: { ...save.preBoosters },
      cloudStatus: window.STHCloudSave ? window.STHCloudSave.getStatus().status : 'unavailable'
    }),
    getHintCoords: () => {
      if (!state) return null;
      const mv = Engine.findFirstValidMove(state);
      if (!mv) return null;
      const rect = canvas.getBoundingClientRect();
      return {
        a: { r: mv.a.r, c: mv.a.c, x: rect.left + boardX + (mv.a.c + 0.5) * cellSize, y: rect.top + boardY + (mv.a.r + 0.5) * cellSize },
        b: { r: mv.b.r, c: mv.b.c, x: rect.left + boardX + (mv.b.c + 0.5) * cellSize, y: rect.top + boardY + (mv.b.r + 0.5) * cellSize }
      };
    }
  };

  // ==================== CLOUD SAVE, BACKUP & DEV MODE UI ====================
  const saveModal = document.getElementById('mc-save-modal');
  const saveCloseBtn = document.getElementById('mc-save-close');
  const saveDot = document.getElementById('mc-save-dot');
  const saveStatusText = document.getElementById('mc-save-status-text');
  const saveAccount = document.getElementById('mc-save-account');
  const saveSignedOutNote = document.getElementById('mc-save-signedout-note');
  const saveMsg = document.getElementById('mc-save-msg');
  const saveUnlockedEl = document.getElementById('mc-save-unlocked');
  const saveStarsEl = document.getElementById('mc-save-stars');
  const saveCoinsEl = document.getElementById('mc-save-coins');
  const saveSyncBtn = document.getElementById('mc-save-sync');
  const saveAccountLink = document.getElementById('mc-save-account-link');
  const saveExportBtn = document.getElementById('mc-save-export');
  const saveImportInput = document.getElementById('mc-save-import');
  const devExitBtn = document.getElementById('mc-dev-exit-btn');
  const hudDevBtn = document.getElementById('mc-hud-dev-btn');

  function showSaveMessage(text, isErr = false) {
    if (!saveMsg) return;
    saveMsg.textContent = text;
    saveMsg.classList.toggle('is-err', !!isErr);
    saveMsg.hidden = !text;
  }

  function renderSaveStatus(snap) {
    const st = DEV_MODE ? 'dev' : (snap?.status || 'local');
    if (saveDot) saveDot.setAttribute('data-status', st);
    if (saveUnlockedEl) saveUnlockedEl.textContent = `Lv ${Math.min(Levels.TOTAL_LEVELS, effectiveUnlockedLevel())}`;
    if (saveStarsEl) saveStarsEl.textContent = String(totalStars());
    if (saveCoinsEl) saveCoinsEl.textContent = DEV_MODE ? '∞' : String(save.coins);

    const user = snap?.user || null;
    if (DEV_MODE) {
      if (saveStatusText) saveStatusText.textContent = 'Dev mode active — real save is protected';
      if (saveAccount) saveAccount.hidden = true;
      if (saveSignedOutNote) saveSignedOutNote.hidden = true;
      if (saveSyncBtn) saveSyncBtn.hidden = true;
      if (saveAccountLink) saveAccountLink.hidden = true;
      return;
    }

    if (st === 'saved') {
      const timeStr = snap?.lastSyncedAt ? new Date(snap.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'just now';
      if (saveStatusText) saveStatusText.textContent = `Synced to cloud · ${timeStr}`;
    } else if (st === 'syncing') {
      if (saveStatusText) saveStatusText.textContent = 'Syncing with cloud…';
    } else if (st === 'offline') {
      if (saveStatusText) saveStatusText.textContent = 'Offline — saved safely on this device';
    } else if (st === 'error') {
      if (saveStatusText) saveStatusText.textContent = snap?.lastError || 'Sync error — still saved locally';
    } else {
      if (saveStatusText) saveStatusText.textContent = 'Saving automatically on this device';
    }

    if (user) {
      const label = user.username || user.displayName || user.email || 'player';
      if (saveAccount) { saveAccount.textContent = `Signed in as ${label}`; saveAccount.hidden = false; }
      if (saveSignedOutNote) saveSignedOutNote.hidden = true;
      if (saveSyncBtn) saveSyncBtn.hidden = false;
      if (saveAccountLink) {
        saveAccountLink.hidden = false;
        saveAccountLink.textContent = 'Manage Story Account';
        saveAccountLink.className = 'mc-folio-btn-secondary';
      }
    } else {
      if (saveAccount) saveAccount.hidden = true;
      if (saveSignedOutNote) saveSignedOutNote.hidden = false;
      if (saveSyncBtn) saveSyncBtn.hidden = true;
      if (saveAccountLink) {
        saveAccountLink.hidden = false;
        saveAccountLink.textContent = 'Sign In on Story Page';
        saveAccountLink.className = 'mc-folio-btn-primary';
      }
    }
  }

  function openSaveModal() {
    if (!saveModal) return;
    showSaveMessage('');
    renderSaveStatus(window.STHCloudSave ? window.STHCloudSave.getStatus() : null);
    saveModal.hidden = false;
  }

  function applyMergedCloudSave(cloudData) {
    if (DEV_MODE || !SaveLib) return save;
    save = SaveLib.mergeSaves(save, cloudData, Levels.TOTAL_LEVELS);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {}
    updateMetaCounters();
    updateBoostersUI();
    updatePreLevelBoosterUI();
    if (mode === 'map') renderMap();
    renderSaveStatus(window.STHCloudSave ? window.STHCloudSave.getStatus() : null);
    return save;
  }

  function bindCloudSaveBridge() {
    const cloud = window.STHCloudSave;
    if (!cloud) return;
    cloud.bind({
      getSave: () => save,
      onCloudMerge: applyMergedCloudSave,
      isDevMode: DEV_MODE
    });
    cloud.onChange(renderSaveStatus);
  }
  bindCloudSaveBridge();
  window.addEventListener('load', bindCloudSaveBridge);

  if (DEV_MODE) {
    if (devExitBtn) devExitBtn.hidden = false;
    if (hudDevBtn) hudDevBtn.hidden = false;
    const exitDev = () => {
      try { sessionStorage.removeItem(DEV_MODE_KEY); } catch (_) {}
      window.location.href = 'match.html';
    };
    if (devExitBtn) devExitBtn.addEventListener('click', exitDev);
    if (hudDevBtn) hudDevBtn.addEventListener('click', exitDev);
  }

  if (saveCloseBtn) saveCloseBtn.addEventListener('click', () => { saveModal.hidden = true; });
  if (saveModal) saveModal.addEventListener('click', (e) => { if (e.target === saveModal) saveModal.hidden = true; });

  if (saveSyncBtn) saveSyncBtn.addEventListener('click', async () => {
    if (!window.STHCloudSave) return;
    showSaveMessage('Syncing...');
    const ok = await window.STHCloudSave.flushNow(save);
    showSaveMessage(ok ? 'Progress synced safely!' : 'Sync failed — local save kept.', !ok);
  });

  if (saveExportBtn) saveExportBtn.addEventListener('click', () => {
    if (!SaveLib) return;
    const data = SaveLib.exportBackupPayload(save, Levels.TOTAL_LEVELS);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monkey-crush-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showSaveMessage('Backup file downloaded.');
  });

  if (saveImportInput) saveImportInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file || !SaveLib) return;
    if (DEV_MODE) {
      showSaveMessage('Exit dev mode before restoring a backup.', true);
      return;
    }
    try {
      const text = await file.text();
      const imported = SaveLib.parseBackupJson(text, Levels.TOTAL_LEVELS);
      save = SaveLib.mergeSaves(save, imported, Levels.TOTAL_LEVELS);
      persistSave();
      updateMetaCounters();
      updateBoostersUI();
      updatePreLevelBoosterUI();
      if (mode === 'map') renderMap();
      renderSaveStatus(window.STHCloudSave ? window.STHCloudSave.getStatus() : null);
      showSaveMessage('Backup merged safely — nothing was lost!');
    } catch (err) {
      showSaveMessage(err?.message || 'Could not read that backup file.', true);
    }
  });

  // ==================== REAL ASSET PRELOADER ====================
  function setLoadProgress(pct, status) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    loadingState = { done: clamped >= 100, pct: clamped, status };
    if (loadBar) loadBar.style.width = `${clamped}%`;
    if (loadPct) loadPct.textContent = `${clamped}%`;
    if (loadMonkey) loadMonkey.style.left = `${clamped}%`;
    if (loadStatus) loadStatus.textContent = status;
  }

  async function runPreloader() {
    if (!loadScreen) {
      document.documentElement.classList.remove('mc-preload-active');
      loadingState = { done: true, pct: 100, status: 'Ready' };
      return;
    }
    if (Pixel && loadMonkey && !loadMonkey.firstChild) {
      loadMonkey.appendChild(Pixel.createImg('cheer', 44, 'mc-pixel-monkey'));
    }
    document.documentElement.classList.add('mc-preload-active');
    loadScreen.hidden = false;
    loadScreen.classList.add('is-active');
    loadScreen.classList.remove('is-done');
    setLoadProgress(5, 'Opening the storybook…');

    const bgs = Levels.WORLDS.map(w => w.bg);
    const spriteKeys = [
      ...Engine.TILE_META.map(m => `tile_${m.id}`),
      'power_snip', 'power_swap', 'power_blow', 'power_zap',
      'power_striped', 'power_wrapped', 'power_color', 'power_duck', 'ingredient'
    ];
    const totalTasks = bgs.length + spriteKeys.length + 1;
    let done = 0;
    const bump = (label) => {
      done++;
      setLoadProgress(5 + (done / totalTasks) * 90, label);
    };

    // Load all 10 illustrated world backdrops in parallel
    await Promise.all(bgs.map((src, i) => new Promise(resolve => {
      const img = new Image();
      const finish = () => { bump(`Loading world ${i + 1} of ${bgs.length}…`); resolve(); };
      img.onload = finish;
      img.onerror = finish;
      img.src = src;
    })));

    // Warm illustrated tile & power sprites in short slices so the monkey moves smoothly
    for (let i = 0; i < spriteKeys.length; i++) {
      Art.getSprite(spriteKeys[i], 128);
      if (i % 4 === 0) await new Promise(r => requestAnimationFrame(r));
      bump('Painting tiles & powers…');
    }

    // Warm audio context silently
    Audio.unlock();
    bump('Tuning the music box…');
    setLoadProgress(100, 'Ready to play!');
    try { sessionStorage.setItem('mc_loaded_v1', '1'); } catch (_) {}
    await new Promise(r => setTimeout(r, 260));
    loadScreen.classList.add('is-active');
    document.documentElement.classList.remove('mc-preload-active');
    loadScreen.classList.add('is-done');
    setTimeout(() => {
      loadScreen.classList.remove('is-active');
      loadScreen.hidden = true;
    }, 520);
  }

  // Boot — wire auto-advancing playlist callback & run real preloader when requested!
  if (Audio.setOnTrackChange) {
    Audio.setOnTrackChange(() => updateTrackLabel());
  }
  mountPixelMonkeys();
  renderBoosterIcons();
  renderPreLevelIcons();
  renderLegendIcons();
  renderGuideTab('pieces');
  updateMuteUI();
  updateBoostersUI();
  updateMetaCounters();
  resizeTitleFloat();

  const params = new URLSearchParams(window.location.search);
  const startLvl = Number(params.get('level')) || save.unlockedLevel || 1;
  const wantLoad = params.get('load') === '1' || (() => {
    try { return !sessionStorage.getItem('mc_loaded_v1'); } catch (_) { return false; }
  })();

  if (params.get('autostart') === '1') {
    document.documentElement.classList.remove('mc-preload-active');
    if (loadScreen) loadScreen.hidden = true;
    startLevel(startLvl, { silent: true });
    Audio.setMusic(`world${currentWorldId}`);
    Audio.unlock();
    loadingState = { done: true, pct: 100, status: 'Ready' };
  } else {
    setMode('title');
    if (wantLoad) {
      runPreloader();
    } else {
      document.documentElement.classList.remove('mc-preload-active');
      if (loadScreen) loadScreen.hidden = true;
      Audio.unlock();
    }
  }
  updateTrackLabel();
  requestAnimationFrame(updateAndRender);
})();
