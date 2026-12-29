/* Christmas Fight Night. A pixel boxing game: three bosses, the last of whom
   cannot be beaten. The pixel art, her face and the
   Jungle CEO's are drawn in js/boxing-art.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('ring'), ctx = canvas.getContext('2d');
  const H = 400, FLOOR = 342;
  let W = 800;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };

  const { SW, SH, CX, BASE } = window.BoxArt;

  /* ---------- poses (distances from the middle of the feet) ---------- */
  const base = () => ({ lean: 0, bob: 0, lift: 0, front: [54, -88], back: [32, -100], feet: [-26, 22], tilt: 0, mood: 'normal' });
  const mix = (a, b, t) => {
    const o = {};
    for (const k in a) o[k] = typeof a[k] === 'string' ? b[k] : Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t;
    return o;
  };
  const Q = patch => Object.assign(base(), patch);
  const POSE = {
    jabWind:  Q({ lean: -5, front: [28, -92] }),
    jabHit:   Q({ lean: 20, front: [106, -112], feet: [-26, 38], tilt: .08 }),
    hookWind: Q({ lean: -20, bob: 8, back: [-44, -88], feet: [-34, 18], tilt: -.12 }),
    hookHit:  Q({ lean: 28, bob: 2, back: [102, -114], front: [26, -88], feet: [-20, 42], tilt: .16 }),
    upWind:   Q({ lean: 2, bob: 20, front: [28, -40], tilt: .08 }),
    upHit:    Q({ lean: 16, bob: -8, front: [70, -154], lift: 8, tilt: -.14 }),
    superWind:Q({ lean: -18, bob: 20, back: [-28, -46], front: [30, -76], tilt: -.1 }),
    superHit: Q({ lean: 24, bob: -14, back: [96, -168], mood: 'happy', lift: 18, tilt: .1 }),
    block:    Q({ lean: -8, bob: 8, front: [40, -126], back: [22, -122], tilt: .06 }),
    dodge:    Q({ lean: -40, bob: 22, front: [6, -74], back: [-20, -86], tilt: -.28 }),
    hurt:     Q({ lean: -26, front: [18, -66], back: [-30, -82], tilt: -.3, mood: 'hurt' }),
    win:      Q({ front: [52, -186], back: [-52, -180], mood: 'happy' }),
    cool:     Q({ lean: -4, front: [56, -80], back: [36, -94], tilt: -.07 }),
    disco:    Q({ lean: -14, front: [62, -178], back: [-30, -56], feet: [-34, 30], mood: 'happy', tilt: -.2 }),
    disco2:   Q({ lean: 14, front: [34, -56], back: [-52, -176], feet: [-30, 34], mood: 'happy', tilt: .2 }),
    swayL:    Q({ lean: -28, bob: 12, front: [42, -70], back: [-58, -74], feet: [-40, 36], mood: 'happy', tilt: -.3 }),
    swayR:    Q({ lean: 28, bob: 12, front: [70, -74], back: [-30, -70], feet: [-40, 36], mood: 'happy', tilt: .3 }),
    jump:     Q({ lift: 34, bob: -14, front: [56, -184], back: [-52, -180], feet: [-34, 30], mood: 'happy' }),
    laugh:    Q({ lean: -26, bob: 4, front: [30, -62], back: [-8, -70], mood: 'happy', tilt: -.5 }),
    dizzy:    Q({ lean: 6, bob: 8, front: [32, -46], back: [-22, -44], mood: 'hurt' }),
    charge:   Q({ lean: 42, bob: 16, front: [20, -54], back: [-30, -60], tilt: .3 }),
    throwW:   Q({ lean: -16, back: [-40, -150], tilt: -.1 })
  };

  /* ---------- the bosses ---------- */
  const BOSSES = [
    { id: 'snow', name: 'SLEEPY SNOWMAN', hp: 470, dmg: 11, wait: [.8, 1.4],  warn: .72, block: .14,  speed: 56,  chain: .15, chainMax: 2, special: 'ball',   every: [6, 9],   hook: .3,  title: 'ROUND 1', text: 'He has been standing outside all December and would like a nap. He still throws snowballs.' },
    { id: 'deer', name: 'GRUMPY REINDEER', hp: 560, dmg: 9,  wait: [.8, 1.45], warn: .66, block: .18,  speed: 76,  chain: .36, chainMax: 2, special: 'charge', every: [6, 8],   hook: .45, title: 'ROUND 2', text: 'Santa gave the lead sleigh spot to someone else. He is not taking it well.' },
    { id: 'ceo',  name: 'JUNGLE CEO',      hp: 600, dmg: 12, wait: [.5, 1.0],  warn: .52, block: .3,  speed: 100, chain: .65, chainMax: 3, special: 'salary', every: [5, 7.5], hook: .5,  title: 'FINAL ROUND', text: 'Surprise. He sent the invitation. Owner of the jungle, undefeated and very handsome.' }
  ];
  const ATTACK = {
    jab:    { wind: .04, hit: .08, rest: .09, dmg: 7,  cost: 7,  reach: 170, a: 'jabWind',   b: 'jabHit' },
    hook:   { wind: .12, hit: .1,  rest: .17, dmg: 15, cost: 16, reach: 176, a: 'hookWind',  b: 'hookHit' },
    upper:  { wind: .16, hit: .1,  rest: .23, dmg: 19, cost: 24, reach: 160, a: 'upWind',    b: 'upHit' },
    super:  { wind: .42, hit: .18, rest: .36, dmg: 44, cost: 0,  reach: 214, a: 'superWind', b: 'superHit' },
    charge: { wind: 0,   hit: .5,  rest: .6,  dmg: 0,  cost: 0,  reach: 144, a: 'charge',    b: 'charge' },
    ball:   { wind: 0,   hit: .12, rest: .5,  dmg: 0,  cost: 0,  reach: 0,   a: 'throwW',    b: 'jabHit' }
  };

  /* ---------- sound ---------- */
  let ac = null, soundOn = true, out = null, noiseBuf = null, crowdGain = null;
  function audio() {
    if (ac) { ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(); crowdGain = ac.createGain();
      src.buffer = noiseBuf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .6; crowdGain.gain.value = .014;
      src.connect(f).connect(crowdGain).connect(out); src.start();
      ac.resume();
    } catch (_) { ac = null; }
  }
  function tone(from, to, dur, type, vol, delay) {
    if (!soundOn || !ac) return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, freq, to, vol, type, delay) {
    if (!soundOn || !ac) return;
    const t = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  function cheer(v) {
    if (!crowdGain) return;
    const t = ac.currentTime; crowdGain.gain.cancelScheduledValues(t);
    crowdGain.gain.setValueAtTime(crowdGain.gain.value, t);
    crowdGain.gain.linearRampToValueAtTime(soundOn ? v : 0, t + .15);
    crowdGain.gain.linearRampToValueAtTime(soundOn ? .014 : 0, t + 1.6);
  }
  const SFX = {
    swing: heavy => noise(heavy ? .2 : .11, 500, heavy ? 2400 : 3200, heavy ? .09 : .05, 'bandpass'),
    jab:   () => { noise(.06, 3400, 900, .17); tone(170, 60, .1, 'sine', .22); },
    hook:  () => { noise(.11, 2600, 300, .24); tone(120, 38, .22, 'sine', .34); tone(260, 80, .06, 'square', .05); },
    block: () => { noise(.07, 900, 300, .14); tone(240, 150, .07, 'triangle', .12); },
    dodge: () => noise(.18, 2600, 500, .09, 'bandpass'),
    perfect: () => [880, 1175, 1568].forEach((f, i) => tone(f, f, .12, 'triangle', .07, i * .05)),
    warn:  () => tone(940, 940, .09, 'square', .03),
    charge:() => tone(90, 420, .5, 'sawtooth', .05),
    super: () => { [392, 523, 659, 1046].forEach((f, i) => tone(f, f * 1.02, .14, 'square', .06, i * .07)); noise(.5, 300, 4000, .08, 'bandpass'); },
    ball:  () => noise(.12, 1400, 400, .15),
    crush: () => { noise(.3, 1800, 200, .22); [220, 165].forEach((f, i) => tone(f, f * .7, .2, 'sawtooth', .07, i * .08)); },
    fall:  () => { tone(110, 35, .35, 'sine', .4); noise(.25, 600, 120, .2); },
    count: () => tone(520, 500, .12, 'triangle', .1),
    tap:   () => tone(400 + Math.random() * 200, 700, .05, 'triangle', .06),
    bell:  () => [0, .22].forEach(d => { tone(1320, 1300, .6, 'triangle', .08, d); tone(1975, 1955, .4, 'sine', .05, d); }),
    ko:    () => { SFX.fall(); [330, 262, 196, 130].forEach((f, i) => tone(f, f * .9, .22, 'triangle', .1, .2 + i * .16)); },
    win:   () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .1, i * .12))
  };

  /* ---------- state ---------- */
  const sprite = () => { const s = mkCanvas(SW, SH); s.img = s.g.createImageData(SW, SH); return s; };
  const me = { id: 'sth', dir: 1, s: sprite() }, foe = { id: 'snow', dir: -1, s: sprite() };
  let round = 0, mode = 'menu', timeLeft = 90, fightTime = 0, stop = 0, slow = 0, shake = 0, losses = 0,
      chain = 0, chainT = 0, ceoMode = false, endT = 0, specialT = 8, now = 0, flash = 0, down = null, stats = { hits: 0, best: 0, perfect: 0 };
  let parts = [], texts = [], shots = [], flakes = [], rings = [];
  const held = {};

  function reset(f, x, hp) {
    Object.assign(f, { x, hp, max: hp, st: 100, sp: 0, poise: 0, state: 'idle', t: 0, atk: null, landed: false, blocking: false, pose: base(), next: 1.4, flash: 0, queued: null, chainLeft: 0, hitsTaken: 0, counter: 0, fell: false, walking: false });
  }

  function shout(msg, ms) {
    const el = $('shout');
    el.textContent = msg; el.classList.add('on');
    el.classList.toggle('high', gloat >= 0);
    clearTimeout(shout.t); shout.t = setTimeout(() => el.classList.remove('on'), ms || 900);
  }
  const CALLS = {
    combo: ['WHAT A COMBINATION!', 'SHE IS ON FIRE!', 'THE CROWD GOES BANANAS!'],
    big:   ['A HUGE SHOT!', 'THAT ONE HURT!', 'OH, RIGHT ON THE NOSE!'],
    taken: ['KEEP THOSE HANDS UP!', 'BLOCK WHEN YOU SEE THE !', 'SHE FELT THAT ONE.'],
    dodge: ['SLIPPERY MONKEY!', 'NOT EVEN CLOSE!'],
    ceo:   ['THE CEO ADJUSTS HIS GLASSES.', 'HE IS NOT EVEN SWEATING.', 'MANAGEMENT STAYS CALM.']
  };
  let callT = 0;
  function call(kind, force) {
    if (!force && now - callT < 2.2) return;
    callT = now;
    const list = CALLS[kind] || [kind];
    const el = $('ticker');
    el.textContent = list[Math.random() * list.length | 0]; el.classList.add('on');
    clearTimeout(call.t); call.t = setTimeout(() => el.classList.remove('on'), 2000);
  }

  const lane = () => [W * .5 - 120, W * .5 + 120];
  function startRound() {
    const b = BOSSES[round];
    foe.id = b.id;
    reset(me, lane()[0], 100);
    reset(foe, lane()[1], Math.round(b.hp * (b.id === 'ceo' ? 1 : Math.max(.7, 1 - losses * .1))));
    parts = []; texts = []; shots = []; rings = []; fightTime = 0; chain = 0; ceoMode = false; down = null; slow = 0; stop = 0;
    timeLeft = 90; specialT = rand(...b.every);
    stats = { hits: 0, best: 0, perfect: 0 };
    mode = 'intro';
    $('screen').hidden = true; $('pad').classList.remove('counting'); $('hud').hidden = false; $('pad').hidden = false;
    $('round-tag').textContent = b.title; $('f-name').textContent = b.name;
    $('f-face').src = portraitFor(foe.id);
    hud();
    shout(b.title, 1100);
    setTimeout(() => { if (mode === 'intro') { mode = 'fight'; shout('FIGHT!', 700); SFX.bell(); cheer(.06); } }, 1700);
  }

  /* portraits are painted from the same pixel heads */
  const PORTRAITS = {};
  ['sth', 'ceo', 'snow', 'deer', 'mystery'].forEach(id => { PORTRAITS[id] = window.BoxArt.portrait(id); });
  const portraitFor = id => PORTRAITS[id];
  $('p-face').src = PORTRAITS.sth; $('s-face').src = PORTRAITS.sth; $('s-face2').src = PORTRAITS.mystery;

  /* cards: who = one portrait or two (a face off) */
  function card(o) {
    $('s-title').textContent = o.title; $('s-text').textContent = o.text; $('s-go').textContent = o.button;
    const faces = o.faces || [];
    $('s-faces').hidden = !faces.length;
    $('s-face').src = faces[0] || PORTRAITS.sth;
    $('s-vs').hidden = $('s-face2').hidden = faces.length < 2;
    if (faces[1]) $('s-face2').src = faces[1];
    $('s-back').hidden = !o.back; $('s-help').hidden = !o.help;
    $('screen').hidden = false; $('pad').hidden = true;
  }

  function nextCard() {
    const b = BOSSES[round];
    mode = 'menu';
    card({ title: b.name, text: b.text, button: 'FIGHT', faces: [PORTRAITS.sth, portraitFor(b.id)], help: true });
  }

  /* ---------- fighting ---------- */
  function attack(f, kind) {
    const a = ATTACK[kind];
    f.state = 'attack'; f.atk = kind; f.t = 0; f.landed = false; f.blocking = false;
    f.slowArm = f === me && f.st < 25 ? 1.5 : 1;
    if (f === me) f.st = Math.max(0, f.st - a.cost);
    SFX.swing(kind !== 'jab');
  }

  function press(k) {
    if (mode === 'count') { tapUp(); return; }
    if (mode !== 'fight' || me.state === 'down') return;
    const later = () => { me.buffer = k; me.bufferT = .35; };
    if (me.state === 'hurt' || me.state === 'dizzy') { if (k !== 'left' && k !== 'right' && k !== 'block') later(); return; }
    const busy = me.state === 'attack' || me.state === 'dodge';
    if (k === 'jab' || k === 'hook' || k === 'upper') {
      // a punch pressed near the end of another is remembered, so combos flow
      if (busy) { later(); return; }
      if (me.st < ATTACK[k].cost * .6) { shout('BREATHE!', 500); return; }
      attack(me, k);
    } else if (k === 'dodge' && me.state !== 'dodge' && me.st >= 10) {
      me.state = 'dodge'; me.t = 0; me.st -= 10; me.buffer = null; me.perfected = false; SFX.dodge();
    } else if (k === 'special' && me.sp >= 100) {
      if (busy) { later(); return; }
      me.sp = 0; attack(me, 'super'); SFX.super(); shout('MONKEY SUPER PUNCH!', 900); slow = .35; flash = .25;
    }
  }

  function burst(x, y, color, n, power) {
    const s = power || 1;
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: rand(-150, 150) * s, vy: rand(-170, 70) * s, t: rand(.25, .55), color, r: Math.random() < .3 ? 6 : 4 });
  }
  const word = (x, y, s, color, size) => texts.push({ x, y, s, color, t: .85, size: size || 12 });
  const star = (x, y, r, color) => rings.push({ x, y, r, color, t: .18 });

  /* all damage goes through here, so the CEO's floor cannot be skipped */
  function hurt(to, dmg) {
    // the closer the CEO gets to empty, the less each hit takes: the bar keeps
    // moving but never reaches the bottom, and it never refills
    if (to === foe && foe.id === 'ceo') dmg *= clamp((foe.hp / foe.max - .05) / .45, 0, 1);
    to.hp -= dmg;
    if (to === foe && foe.id === 'ceo') {
      if (!ceoMode && foe.hp < foe.max * .35) enterCeoMode();
      foe.hp = Math.max(foe.max * .05, foe.hp);
    }
    if (to.hp <= 0) fall(to);
    hud();
  }

  function damageFromBoss(mult) {
    return BOSSES[round].dmg * mult * (ceoMode ? 1.35 : Math.max(.5, 1 - losses * .18));
  }

  // an enemy blow arriving: dodge, block or take it
  function strike(mult, heavy, x, y) {
    if (mode !== 'fight' || me.state === 'down') return;
    if (me.state === 'dodge') {
      if (!me.perfected && me.t < .24) {
        me.perfected = true; me.counter = 2.2; me.sp = Math.min(100, me.sp + 26); stats.perfect++; slow = .7;
        word(me.x, FLOOR - 220, 'PERFECT!', '#7ff2ff', 16); SFX.perfect(); cheer(.05); call('dodge');
      } else word(me.x, FLOOR - 210, 'MISS', '#9fd6ff');
      return;
    }
    let dmg = damageFromBoss(mult);
    if (me.blocking) {
      SFX.block(); burst(x, y, '#cfd8ff', 6); star(x, y, 18, '#cfd8ff');
      me.sp = Math.min(100, me.sp + 8); me.st -= heavy ? 20 : 11; me.x -= 8;
      if (me.st <= 0) { me.st = 0; me.blocking = false; me.state = 'dizzy'; me.t = 0; shout('GUARD BROKEN!', 800); SFX.crush(); }
      else word(me.x, FLOOR - 210, 'BLOCK', '#cfd8ff');
      me.hp = Math.max(1, me.hp - dmg * .12); hud(); return;
    }
    chain = 0;
    me.flash = .12; me.state = 'hurt'; me.t = 0; me.queued = null; me.blocking = false; me.x -= heavy ? 20 : 9;
    heavy ? SFX.hook() : SFX.jab();
    stop = heavy ? .07 : .035; shake = heavy ? 12 : 6;
    burst(x, y, '#ffffff', heavy ? 16 : 9); star(x, y, heavy ? 42 : 28, '#ff7a6b');
    word(me.x, FLOOR - 220, String(Math.ceil(dmg)), '#ff7a6b', heavy ? 16 : 12);
    if (heavy) call(ceoMode ? 'ceo' : 'taken');
    if (navigator.vibrate) navigator.vibrate(heavy ? 70 : 30);
    hurt(me, dmg);
  }

  function land(from, to) {
    const a = ATTACK[from.atk], gap = Math.abs(to.x - from.x);
    if (gap > a.reach || to.state === 'down') return;
    const x = from.x + from.dir * Math.min(gap * .62, 90), y = FLOOR - (from.atk === 'upper' || from.atk === 'super' ? 140 : 112);
    if (from === foe) {
      const heavy = from.atk === 'hook' || from.atk === 'super';
      strike(heavy ? 1.6 : 1, heavy, x, y);
      return;
    }
    const b = BOSSES[round], power = from.atk !== 'jab';
    let dmg = a.dmg;
    const winding = to.state === 'warn', open = to.state === 'attack' && to.landed, dizzy = to.state === 'dizzy';
    // a boss who keeps getting hit puts a guard up, so mashing does not work
    const wary = to.state === 'idle' || to.state === 'hurt';
    if (from.atk !== 'super' && wary && !ceoMode && (Math.random() < b.block || (to.hitsTaken >= 3 && Math.random() < .75))) {
      to.blocking = true; to.state = 'guard'; to.t = 0; to.hitsTaken = 0;
    }
    if (to.state === 'guard' && from.atk === 'upper') {
      to.blocking = false; dizzyFoe('GUARD BREAK!'); SFX.crush(); dmg *= .7;
    } else if (to.blocking && from.atk !== 'super') {
      dmg *= .15; SFX.block(); burst(x, y, '#cfd8ff', 6); star(x, y, 18, '#cfd8ff'); word(to.x, FLOOR - 220, 'BLOCK', '#cfd8ff');
      to.poise += power ? 16 : 7;
      if (to.poise >= 100 && !ceoMode) dizzyFoe('GUARD CRUSHED!');
      chain = 0;
      if (ceoMode) dmg *= .3;
      hurt(to, dmg); return;
    }
    let tag = null;
    if (me.counter > 0) { dmg *= 2; tag = 'COUNTER x2'; me.counter = 0; }
    else if (open) { dmg *= 1.4; tag = 'PUNISH!'; }
    if (dizzy) dmg *= 1.35;
    chain++; chainT = 1.2; stats.hits++; stats.best = Math.max(stats.best, chain);
    if (chain >= 3 && from.atk === 'hook') { dmg *= 1.5; tag = 'BANANA COMBO!'; call('combo'); cheer(.07); }
    if (chain >= 3 && from.atk === 'upper') { dmg *= 1.5; tag = 'JUNGLE LAUNCHER!'; call('combo'); cheer(.07); }
    me.sp = Math.min(100, me.sp + (power ? 14 : 9));
    if (ceoMode) dmg *= .3;
    to.flash = .12; to.hitsTaken++;
    // a boss winding up shrugs off small punches; only the big ones stop him
    const armour = ceoMode || (winding && from.atk !== 'super' && from.atk !== 'upper');
    if (!armour && to.state !== 'dizzy') {
      to.state = 'hurt'; to.t = 0; to.blocking = false; to.chainLeft = 0;
    }
    if (!ceoMode) to.x += from.atk === 'jab' ? 5 : 14;
    if (!ceoMode && to.state !== 'dizzy') { to.poise += power ? 9 : 4; if (to.poise >= 100) dizzyFoe('DIZZY!'); }
    power ? SFX.hook() : SFX.jab();
    stop = from.atk === 'super' ? .18 : power ? .06 : .025; shake = from.atk === 'super' ? 18 : power ? 9 : 4;
    burst(x, y, power ? '#ffd23b' : '#ffffff', power ? 18 : 9);
    burst(x + 14, y - 30, '#9fd6ff', power ? 5 : 2, .6);
    star(x, y, from.atk === 'super' ? 70 : power ? 44 : 28, power ? '#ffd23b' : '#ffffff');
    if (from.atk === 'super') { flash = .3; call('big', true); cheer(.09); }
    else if (dmg >= 20) { call('big'); cheer(.06); }
    if (tag) word(to.x, FLOOR - 244, tag, '#ffd45a', 14);
    word(to.x + rand(-14, 14), FLOOR - 218, String(Math.ceil(dmg)), '#ffe36b', power ? 16 : 12);
    hurt(to, dmg);
  }

  function dizzyFoe(msg) {
    if (ceoMode || foe.state === 'down') return;
    foe.state = 'dizzy'; foe.t = 0; foe.poise = 0; foe.blocking = false; foe.chainLeft = 0; foe.hitsTaken = 0;
    shout(msg, 800); SFX.crush(); cheer(.06);
  }

  function enterCeoMode() {
    ceoMode = true; foe.state = 'idle'; foe.next = 1; foe.blocking = false; specialT = 2.2;
    shout('CEO MODE! Lunch break is over.', 1800); SFX.super(); shake = 14; flash = .3; slow = .6;
    burst(foe.x, FLOOR - 110, '#b98cff', 46, 1.6); burst(foe.x, FLOOR - 110, '#ffd45a', 20, 1.3);
    call('ceo', true); cheer(.09);
  }

  /* knockdowns: she gets one chance to climb back up each round */
  function fall(f) {
    f.hp = 0; f.state = 'down'; f.t = 0; f.blocking = false; shake = 16; stop = .2; slow = .6;
    held.block = false;
    if (f === me && !me.fell) {
      me.fell = true; mode = 'count'; $('pad').classList.add('counting'); me.x = Math.max(me.x, W * .46); foe.x = Math.max(foe.x, me.x + 170); down = { t: 0, n: 0, taps: 0, need: 9 + round * 2 };
      SFX.fall(); shout('KNOCKDOWN!', 900); cheer(.08); shots = [];
    } else {
      mode = 'ko'; endT = 0; gloat = f === me && foe.id === 'ceo' ? 0 : -1; SFX.ko(); SFX.bell(); shout('K.O.!', 1600); cheer(.1); shots = [];
    }
  }
  function tapUp() {
    if (mode !== 'count' || down.t < .5) return;
    down.taps++; SFX.tap();
    if (down.taps >= down.need) {
      me.state = 'idle'; me.t = 0; me.hp = 45; me.st = 100; me.x = lane()[0]; foe.x = lane()[1];
      foe.state = 'idle'; foe.next = 1.8; foe.chainLeft = 0;
      mode = 'fight'; down = null; $('pad').classList.remove('counting'); hud(); shout('SHE IS UP!', 900); SFX.bell(); cheer(.09);
    }
  }

  function finish(timeUp) {
    const b = BOSSES[round];
    const won = timeUp ? me.hp / me.max >= foe.hp / foe.max : me.hp > 0;
    const line = ' Best combo ' + stats.best + ', perfect dodges ' + stats.perfect + '.';
    if (won) {
      losses = 0; round++;
      SFX.win(); mode = 'between';
      card({ title: 'YOU WIN!', text: b.name + ' is down.' + line + (round === 2 ? ' Only one is left, and nobody has ever seen them lose.' : ''), button: 'NEXT ROUND', faces: [PORTRAITS.sth] });
    } else if (b.id === 'ceo') {
      losses++; mode = 'menu';
      const lines = [
        'Jungle CEO wins. As expected. Good try, Monkey. Merry Christmas anyway!',
        'Still undefeated. You did hit me a few times, I will give you that.',
        'You can press rematch all night. The result is already signed by the CEO.'
      ];
      card({ title: 'JUNGLE CEO WINS', text: lines[(losses - 1) % lines.length], button: 'REMATCH', faces: [PORTRAITS.ceo], back: true });
    } else {
      losses++; mode = 'menu';
      card({ title: timeUp ? 'TIME UP!' : 'SO CLOSE!', text: 'Catch your breath. ' + b.name + ' is a little more tired now.', button: 'TRY AGAIN', faces: [portraitFor(b.id)], help: true });
    }
  }

  /* ---------- the boss brain ---------- */
  function warnFoe(kind, time) {
    foe.state = 'warn'; foe.atk = kind; foe.t = 0; foe.warnFor = time; SFX.warn();
    if (kind === 'charge' || kind === 'ball') SFX.charge();
  }
  function think(dt) {
    const b = BOSSES[round], gap = foe.x - me.x, fast = ceoMode ? 1.5 : 1;
    foe.walking = false;
    specialT -= dt;
    if (foe.state !== 'idle') return;
    if (specialT <= 0) {
      specialT = rand(...b.every) / fast;
      if (b.special === 'ball') { warnFoe('ball', .7); shout('SNOWBALL!', 600); }
      else if (b.special === 'charge') { if (gap < 180) foe.x = Math.min(W - 70, me.x + 250); warnFoe('charge', .75); shout('ANTLER CHARGE!', 700); }
      else if (Math.random() < .5) { foe.chainLeft = 2; warnFoe('jab', .55); shout('SALARY CUT!', 700); }
      else { warnFoe('ball', .6); shout('BONUS DENIED!', 700); }
      return;
    }
    if (gap > 154) { foe.x -= b.speed * fast * dt; foe.walking = true; return; }
    foe.next -= dt;
    if (foe.next <= 0) {
      foe.chainLeft = Math.random() < b.chain ? 1 + (Math.random() * (b.chainMax - 1) | 0) : 0;
      warnFoe(Math.random() < b.hook ? 'hook' : 'jab', b.warn * (ceoMode ? .72 : 1));
      foe.next = rand(...b.wait) / fast;
    }
  }

  function throwShot() {
    const ceo = foe.id === 'ceo';
    shots.push({ x: foe.x - 70, y: FLOOR - 112, v: ceo ? -440 : -280, ceo, spin: 0 });
    SFX.ball();
  }

  /* when she goes down to the CEO, he makes sure she knows about it */
  const MOVES = ['disco', 'disco2', 'disco', 'disco2', 'swayL', 'swayR', 'swayL', 'swayR', 'jump', 'cool', 'jump', 'cool', 'laugh', 'laugh'];
  const TAUNTS = [[1.3, 'TOO EASY, MONKEY!'], [3.2, 'LOOK AT THESE MOVES!'], [5.2, 'HA HA HA HA!']];
  let gloat = -1;
  function dance(dt) {
    const before = gloat; gloat += dt;
    TAUNTS.forEach(([at, words]) => { if (before < at && gloat >= at) shout(words, 1500); });
    $('pad').hidden = true;
    if (gloat < 1) return;
    const beat = Math.floor((gloat - 1) / .3);
    if (beat !== Math.floor((before - 1) / .3)) {
      // a little tune to dance to, with a laugh at the end
      if (gloat < 5.2) tone([523, 659, 784, 659, 587, 740, 880, 740][beat & 7], 500, .16, 'square', .05);
      else tone(420 - (beat % 2) * 90, 260, .14, 'sawtooth', .06);
      noise(.05, 4000, 2000, .05, 'highpass');
      if (MOVES[beat % MOVES.length] === 'jump') burst(foe.x, FLOOR - 200, beat % 2 ? '#ffd45a' : '#a56bff', 16);
    }
    foe.dir = gloat > 3.4 && gloat < 4.6 && beat % 2 ? 1 : -1;            // spins
    foe.x = clamp(foe.x + Math.sin(gloat * 4) * 110 * dt, me.x + 150, W - 90);
  }

  /* ---------- update ---------- */
  function step(f, other, dt) {
    f.t += dt; f.flash = Math.max(0, f.flash - dt);
    let target = base(), speed = 22;
    target.bob = Math.sin(now * (f === me ? 5.6 : 4.6)) * 3;
    target.front[1] += Math.sin(now * 5.6 + 1) * 3; target.back[1] += Math.sin(now * 5.6 + 2) * 3;
    if (f.state === 'attack') {
      const a = ATTACK[f.atk], s = f === foe ? 1.3 : f.slowArm || 1;
      const wind = f === foe ? 0 : a.wind * s, hit = a.hit * s;
      if (f.atk === 'charge') {
        target = POSE.charge; speed = 28;
        f.x -= 560 * dt;
        if (Math.random() < .5) burst(f.x + 40, FLOOR - 4, '#e9dcae', 1, .4);
        if (!f.landed && f.x - other.x < a.reach) { f.landed = true; strike(2, true, other.x + 40, FLOOR - 100); }
        if (f.t > hit || f.x - other.x < 134) { f.landed = true; f.state = 'rest'; f.t = 0; }
      } else if (f.t < wind) { target = POSE[a.a]; speed = 40; }
      else if (f.t < wind + hit) {
        target = POSE[a.b]; speed = 55;
        if (!f.landed && f.t > wind + hit * .4) { f.landed = true; if (f.atk === 'ball') throwShot(); else land(f, other); }
      } else if (f.t > wind + hit + a.rest * s) {
        if (f.state === 'attack') {
          f.state = 'idle';
          if (f === me) { /* the buffer picks up the next punch */ }
          else if (f.chainLeft > 0 && other.state !== 'down') { f.chainLeft--; warnFoe(f.atk === 'jab' ? 'hook' : 'jab', ceoMode ? .26 : .34); }
        }
      } else speed = 12;
    } else if (f.state === 'rest') {                        // out of breath: hit him now
      target = POSE.dizzy; speed = 10;
      if (f.t > (ceoMode ? .3 : .9)) f.state = 'idle';
    } else if (f.state === 'warn') {
      target = POSE[ATTACK[f.atk].a]; speed = 13;
      if (f.t > f.warnFor) { f.state = 'attack'; f.t = 0; f.landed = false; SFX.swing(f.atk !== 'jab'); }
    } else if (f.state === 'hurt') {
      target = POSE.hurt; speed = 30;
      if (f.t > (f === foe ? .26 : .28)) f.state = 'idle';
    } else if (f.state === 'dodge') {
      target = POSE.dodge; speed = 28;
      if (f.t > .42) f.state = 'idle';
    } else if (f.state === 'guard') {
      target = POSE.block; speed = 28;
      if (f.t > .5) { f.state = 'idle'; f.blocking = false; }
    } else if (f.state === 'dizzy') {
      target = Object.assign({}, POSE.dizzy, { lean: Math.sin(now * 6) * 14 }); speed = 10;
      if (f.t > (f === foe ? 2 : 1.1)) { f.state = 'idle'; f.st = Math.max(f.st, 40); f.hitsTaken = 0; }
    } else if (f.state === 'down') {
      target = Object.assign({}, POSE.hurt, { mood: 'ko' });
    } else if (f === foe && mode === 'ko' && gloat >= 1) {
      target = POSE[MOVES[Math.floor((gloat - 1) / .3) % MOVES.length]]; speed = 26;
    } else if (mode === 'ko' || mode === 'between' || mode === 'count' || (mode === 'menu' && other.state === 'down')) {
      target = f.id === 'ceo' ? POSE.cool : POSE.win;
    } else if (f === foe && f.id === 'ceo' && mode !== 'fight') target = POSE.cool;
    else if (f.blocking) target = POSE.block;
    else if (f.walking) {
      const s = Math.sin(now * 13);
      target.feet = [-26 + s * 15, 22 - s * 15]; target.lift = Math.max(0, s * 9);
    }
    f.pose = mix(f.pose, target, Math.min(1, dt * speed));
    f.pose.mood = target.mood;
  }

  function update(dt) {
    now += dt;
    shake = Math.max(0, shake - dt * 40); flash = Math.max(0, flash - dt);
    parts = parts.filter(p => (p.t -= dt) > 0); parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; });
    texts = texts.filter(t => (t.t -= dt) > 0); texts.forEach(t => { t.y -= 30 * dt; });
    rings = rings.filter(r => (r.t -= dt) > 0);
    if (stop > 0) { stop -= dt; return; }
    const real = dt;
    if (slow > 0) { slow -= real; dt *= .4; }
    if (mode === 'fight') {
      const b = BOSSES[round];
      fightTime += dt;
      chainT -= dt; if (chainT <= 0) chain = 0;
      me.counter = Math.max(0, me.counter - real);
      foe.poise = Math.max(0, foe.poise - dt * 5);
      if (b.id === 'ceo' && !ceoMode && fightTime > 30) enterCeoMode();
      if (b.id !== 'ceo') { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; SFX.bell(); hud(); finish(true); return; } }
      me.st = Math.min(100, me.st + dt * (me.blocking ? 8 : 30));
      if (held.block && me.state === 'attack' && me.atk !== 'super') me.state = 'idle';     // block cuts a punch short
      me.blocking = !!held.block && me.state === 'idle' && me.st > 0;
      if (me.buffer) {
        me.bufferT -= real;
        if (me.bufferT <= 0) me.buffer = null;
        else if (me.state === 'idle') { const k = me.buffer; me.buffer = null; press(k); }
      }
      // she can keep walking while she punches
      let dx = 0;
      if ((me.state === 'idle' && !me.blocking) || (me.state === 'attack' && me.atk !== 'super')) dx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      me.walking = dx !== 0 && me.state === 'idle';
      me.x += dx * (me.state === 'attack' ? 230 : 340) * dt;
      think(dt);
      hud();
    } else if (mode === 'count') {
      down.t += real;
      const n = Math.min(10, Math.floor(down.t / .75));
      if (n > down.n) { down.n = n; SFX.count(); if (n >= 10) { mode = 'ko'; endT = 0; gloat = foe.id === 'ceo' ? 0 : -1; down = null; SFX.ko(); SFX.bell(); shout('K.O.!', 1500); } }
    }
    shots = shots.filter(s => {
      s.x += s.v * dt; s.spin += dt * 9;
      if (mode === 'fight' && s.x - me.x < 30) {
        if (me.state === 'dodge') { if (s.x > me.x - 40) { if (!s.missed) { s.missed = true; strike(1, false, s.x, s.y); } return true; } return false; }
        if (s.missed) return s.x > -30;
        strike(s.ceo ? 1.5 : 1.2, true, s.x, s.y);
        burst(s.x, s.y, s.ceo ? '#8d58ee' : '#ffffff', 18);
        return false;
      }
      return s.x > -30;
    });
    me.x = clamp(me.x, 120, W - 270);
    foe.x = clamp(foe.x, me.x + 132, W - 160);
    step(me, foe, dt); step(foe, me, dt);
    if (mode === 'ko') {
      endT += real;
      if (gloat >= 0) dance(real);
      if (endT > (gloat >= 0 ? 7.6 : 2.6)) { gloat = -1; foe.dir = -1; finish(false); }
    }
  }

  function hud() {
    const set = (id, v) => { $(id).style.width = clamp(v, 0, 100) + '%'; };
    set('p-hp', me.hp / me.max * 100); set('p-st', me.st); set('p-sp', me.sp); set('f-hp', foe.hp / foe.max * 100); set('f-poise', foe.poise);
    $('p-hp').classList.toggle('low', me.hp < 35); $('f-hp').classList.toggle('low', foe.hp / foe.max < .35);
    const clock = BOSSES[round].id === 'ceo' ? '--' : String(Math.ceil(timeLeft));
    if ($('timer').textContent !== clock) $('timer').textContent = clock;
    document.querySelector('[data-k="special"]').classList.toggle('ready', me.sp >= 100);
  }

  /* ---------- the ring ---------- */
  let backdrop = null, crowd = [];
  function paintBackdrop() {
    const bg = mkCanvas(W, H), g = bg.g; backdrop = bg.c;
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const grad = g.createLinearGradient(0, 0, 0, 210); grad.addColorStop(0, '#0b0718'); grad.addColorStop(1, '#2a1b45');
    R(grad, 0, 0, W, H);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // ceiling lamps and their cones of light
    [W * .28, W * .72].forEach(x => {
      g.fillStyle = 'rgba(255,230,170,.07)'; g.beginPath(); g.moveTo(x - 14, 20); g.lineTo(x + 14, 20); g.lineTo(x + 130, 300); g.lineTo(x - 130, 300); g.fill();
      R('#3a3358', x - 2, 0, 4, 14); R('#ffe9ac', x - 16, 14, 32, 8); R('#fff8e0', x - 10, 18, 20, 4);
    });
    // the crowd is kept apart so it can bounce
    crowd = [];
    const shirts = ['#8c2f45', '#2f6b4f', '#394a8c', '#8a6a2a', '#5b3a7d', '#2f6e7d'], skins = ['#d9a47c', '#b57a52', '#8a5a3c', '#e8c0a0'];
    for (let row = 0; row < 3; row++) for (let x = 4 + (row % 2) * 16; x < W; x += 33) {
      const v = mkCanvas(30, 50), c = v.g, skin = skins[rnd() * 4 | 0], shirt = shirts[rnd() * 6 | 0], hair = rnd() < .5 ? '#1b1024' : '#4a2c1c';
      const r = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
      r(shirt, 3, 24, 24, 26); r(shirt, 6, 21, 18, 4); r('#00000040', 19, 24, 8, 26);
      r(skin, 7, 7, 16, 15); r(skin, 5, 12, 2, 5); r(skin, 23, 12, 2, 5);
      r(hair, 6, 4, 18, 6); r(hair, 6, 8, 3, 6); r('#1b1024', 11, 13, 2, 3); r('#1b1024', 17, 13, 2, 3); r('#6b2f33', 12, 18, 6, 2);
      const extra = rnd();
      if (extra < .2) { r('#d0303c', 6, 1, 18, 7); r('#f6f0e4', 5, 7, 20, 3); r('#f6f0e4', 23, 0, 5, 5); }
      else if (extra < .3) { r(skin, 0, 8, 4, 16); r(skin, 26, 8, 4, 16); }
      else if (extra < .36) { r('#f2d94a', 0, 2, 22, 12); r('#1b1024', 4, 6, 13, 2); r('#1b1024', 4, 10, 9, 2); }
      crowd.push({ c: v.c, x, y: 92 + row * 30 + rnd() * 6, phase: rnd() * 7, row });
    }
  }
  /* the ring never changes, so it is painted once; the crowd is repainted
     eight times a second rather than sixty */
  let ringLayer = null, crowdLayer = null, crowdTick = -1;
  function paintRing() {
    const v = mkCanvas(W, H), g = v.g; ringLayer = v.c;
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    R('#1d2a63', 0, 214, W, 30); R('#ffd45a', 0, 214, W, 3); R('#ffd45a', 0, 241, W, 3);
    g.font = '13px "Press Start 2P", monospace'; g.textAlign = 'center'; g.fillStyle = '#f3e6b4';
    for (let x = W * .2; x < W; x += W * .6) g.fillText('MERRY FIGHTMAS', x, 236);
    g.fillText('WHO IS LAST?', W * .5, 236);
    // ropes and posts
    ['#e8434f', '#f4efe6', '#e8434f'].forEach((c, i) => { R('rgba(0,0,0,.4)', 14, 253 + i * 11, W - 28, 3); R(c, 14, 250 + i * 11, W - 28, 3); });
    [10, W - 28].forEach(x => { R('#1b1024', x - 2, 208, 22, 90); R('#8b8fb8', x, 210, 18, 86); R('#c6c9e8', x + 2, 210, 4, 86); [222, 244, 266].forEach((y, i) => R(i === 1 ? '#2e8b47' : '#c8323c', x, y, 18, 12)); });
    // canvas floor
    R('#c99c66', 0, 284, W, H - 284); R('#e2bd84', 30, 298, W - 60, 90); R('#1b1024', 0, 282, W, 3);
    for (let i = 0; i < 220; i++) R(i % 2 ? '#d3ad75' : '#eecb94', (i * 97.3) % W, 300 + (i * 53.7) % 86, 2, 2);
    g.fillStyle = 'rgba(190,70,70,.28)'; g.font = '30px "Press Start 2P", monospace'; g.fillText('STH x ???', W / 2, 376);
  }
  function paintCrowd(t) {
    const g = crowdLayer.g;
    g.drawImage(backdrop, 0, 0);
    const hype = mode === 'ko' || mode === 'between' ? 7 : 2.2;
    let row = 0;
    crowd.forEach(p => {
      if (p.row !== row) { row = p.row; g.fillStyle = 'rgba(20,13,36,.28)'; g.fillRect(0, 92 + (row - 1) * 30, W, 60); }
      g.drawImage(p.c, p.x, Math.round(p.y - Math.max(0, Math.sin(t * (hype > 3 ? 9 : 2.4) + p.phase)) * hype));
    });
    g.fillStyle = 'rgba(13,10,26,.45)'; g.fillRect(0, 92, W, 130);
  }
  function drawArena(t) {
    const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const tick = Math.floor(t * 8);
    if (tick !== crowdTick) { crowdTick = tick; paintCrowd(tick / 8); }
    ctx.drawImage(crowdLayer.c, 0, 0);
    if (Math.random() < .06) { const x = rand(0, W), y = rand(100, 190); R('#ffffff', x - 1, y - 5, 3, 11); R('#ffffff', x - 5, y - 1, 11, 3); }
    ctx.drawImage(ringLayer, 0, 0);
    // referee keeps an eye on things
    if (mode !== 'count' && (mode !== 'ko' || gloat >= 0)) return;
    const rx = Math.round(clamp((me.x + foe.x) / 2, 60, W - 60)), ry = 314;
    const count = mode === 'count';
    ctx.save(); ctx.translate(rx, ry + 5); ctx.scale(1.5, 1.5); ctx.translate(-rx, -ry - 5);
    R('#22202e', rx - 11, ry - 24, 9, 26); R('#22202e', rx + 3, ry - 24, 9, 26); R('#0d0b14', rx - 13, ry, 12, 5); R('#0d0b14', rx + 3, ry, 12, 5);
    R('#f2f0ea', rx - 15, ry - 54, 30, 31); [-11, -1, 9].forEach(o => R('#2a2638', rx + o, ry - 54, 4, 31));
    R('#a9714e', rx - 10, ry - 74, 20, 20); R('#1b1024', rx - 11, ry - 77, 22, 8); R('#1b1024', rx - 5, ry - 65, 3, 3); R('#1b1024', rx + 4, ry - 65, 3, 3); R('#b5122b', rx - 6, ry - 54, 12, 5);
    if (count) { R('#f2f0ea', rx + 13, ry - 80, 7, 30); R('#a9714e', rx + 12, ry - 90, 9, 10); R('#f2f0ea', rx - 20, ry - 52, 7, 22); }
    else { R('#f2f0ea', rx - 21, ry - 52, 7, 24); R('#f2f0ea', rx + 14, ry - 52, 7, 24); R('#a9714e', rx - 21, ry - 28, 7, 7); R('#a9714e', rx + 14, ry - 28, 7, 7); }
    ctx.restore();
  }

  function resize() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    W = Math.round(clamp(H * aspect, 640, 920));
    // Safari counts vh with its toolbars hidden, so measure what can really be seen
    document.documentElement.style.setProperty('--vh', window.innerHeight / 100 + 'px');
    if (canvas.width !== W || !backdrop) { canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false; paintBackdrop(); crowdLayer = mkCanvas(W, H); crowdTick = -1; paintRing(); }
  }

  /* everything in the ring sits on the same two-unit pixel grid */
  const snap = v => Math.round(v / 2) * 2;
  const block = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), snap(w), snap(h)); };
  function drawOne(f) {
    // poses move in steps, like hand-drawn frames
    const tick = Math.floor(now * 24), p = f.pose, hurtBadly = f.hp / f.max < .45, lit = f.flash > 0;
    const px = v => Math.round(v / 2);
    const key = [f.id, px(p.lean), px(p.bob), px(p.lift), px(p.front[0]), px(p.front[1]), px(p.back[0]), px(p.back[1]), px(p.feet[0]), px(p.feet[1]), px(p.tilt * 8), p.mood, tick >> 2, hurtBadly, lit].join();
    if (key !== f.s.key) {
      f.s.key = key;
      window.BoxArt.draw(f.id, p, tick / 24, hurtBadly, f.s.img, lit);
      f.s.g.putImageData(f.s.img, 0, 0);
    }
    const x = snap(f.x), y = FLOOR + 10, img = f.s.c;
    block(x - 46, y - 8, 92, 8, 'rgba(60,30,30,.3)'); block(x - 34, y - 12, 68, 16, 'rgba(60,30,30,.18)');
    if (f === foe && ceoMode) {              // boss aura
      for (let i = 0; i < 16; i++) {
        const k = (now * 1.4 + i / 16) % 1;
        ctx.globalAlpha = (1 - k) * .8; block(x + Math.sin(i * 2.4) * 66, y - k * 210 - 14, 6, 14 + (i % 3) * 8, i % 2 ? '#a56bff' : '#ffd45a');
      }
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(x, y);
    if (f.state === 'down') { const k = Math.min(1, f.t / .45); ctx.translate(-f.dir * snap(50 * k), -snap(34 * k)); ctx.rotate(-f.dir * Math.round(k * 4) / 4 * Math.PI / 2); }
    ctx.scale(f.dir * 2, 2);
    if (f.state === 'dodge') { ctx.globalAlpha = .3; ctx.drawImage(img, -CX + 15, -BASE); ctx.globalAlpha = .9; }
    if (f.state === 'attack' && f.atk === 'charge') { ctx.globalAlpha = .3; ctx.drawImage(img, -CX - 22, -BASE); ctx.globalAlpha = 1; }
    ctx.drawImage(img, -CX, -BASE);
    ctx.restore();
    // swoosh behind a fast glove
    const start = f.state === 'attack' && f !== foe ? ATTACK[f.atk].wind : 0;
    if (f.state === 'attack' && !['ball', 'charge'].includes(f.atk) && f.t > start && f.t < start + .13) {
      const up = f.atk === 'upper' || f.atk === 'super', from = up ? .7 : f.atk === 'hook' ? -2.3 : -.8, to = up ? -1.2 : .5;
      for (let i = 0; i <= 12; i++) {
        const a = from + (to - from) * i / 12, rr = up ? 74 : 68, w = f.atk === 'super' ? 12 : 4 + (i / 3 | 0) * 2;
        block(x + f.dir * (32 + Math.cos(a) * rr), y - 118 + Math.sin(a) * rr, w, w, f.atk === 'super' ? '#ffd45a' : '#ffffff');
      }
    }
    if (f.state === 'dizzy') for (let i = 0; i < 4; i++) {
      const a = now * 6 + i * Math.PI / 2;
      drawStar(x + f.dir * 8 + Math.cos(a) * 48, y - 232 + Math.sin(a) * 12, 10, '#ffe23b');
    }
    if (f.state === 'warn') {
      const big = f.atk === 'charge' || f.atk === 'ball', top = y - 270 + Math.sin(now * 24) * 3;
      drawStar(x, top + 14, big ? 30 : 24, big ? '#ff5a4f' : '#ffe23b');
      block(x - 4, top + 2, 8, 14, big ? '#ffffff' : '#b5122b'); block(x - 4, top + 20, 8, 6, big ? '#ffffff' : '#b5122b');
    }
  }
  // a chunky eight-point spark
  function drawStar(x, y, r, color) {
    const q = Math.max(2, snap(r / 4));
    const spark = (c, g) => {
      block(x - q / 2 - g, y - r - g, q + g * 2, r * 2 + g * 2, c); block(x - r - g, y - q / 2 - g, r * 2 + g * 2, q + g * 2, c);
      block(x - r * .5 - g, y - r * .5 - g, r + g * 2, r + g * 2, c);
    };
    spark('#1b1024', 2); spark(color, 0);
  }
  function label(s, x, y, color, size) {
    ctx.font = size + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = '#1b1024'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y);
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate(rand(-.5, .5) * shake, rand(-.5, .5) * shake);
    drawArena(now);
    if (ceoMode && mode === 'fight') { ctx.fillStyle = 'rgba(123,63,228,.16)'; ctx.fillRect(-20, -20, W + 40, H + 40); }
    (me.state === 'attack' ? [foe, me] : [me, foe]).forEach(drawOne);
    shots.forEach(s => {
      if (s.ceo) {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.sin(s.spin) * .3);
        ctx.fillStyle = '#1b1024'; ctx.fillRect(-18, -23, 36, 46); ctx.fillStyle = '#f2f0ea'; ctx.fillRect(-15, -20, 30, 40);
        ctx.fillStyle = '#8d58ee'; [-12, -5, 2].forEach(y => ctx.fillRect(-10, y, 20, 3)); ctx.fillStyle = '#d0303c'; ctx.fillRect(-9, 9, 18, 7);
        ctx.restore();
      } else {
        ctx.fillStyle = '#1b1024'; ctx.beginPath(); ctx.arc(s.x, s.y, 19, 0, 7); ctx.fill();
        ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.arc(s.x, s.y, 16, 0, 7); ctx.fill();
        ctx.fillStyle = '#c3d4f0'; ctx.fillRect(s.x + Math.cos(s.spin) * 7 - 3, s.y + Math.sin(s.spin) * 7 - 3, 7, 7);
      }
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(s.x + 20, s.y - 6, 30, 3); ctx.fillRect(s.x + 24, s.y + 5, 20, 3);
    });
    rings.forEach(r => drawStar(r.x, r.y, r.r * (1.2 - r.t * 2), r.color));
    parts.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x | 0, p.y | 0, p.r, p.r); });
    texts.forEach(t => label(t.s, clamp(t.x, 80, W - 80), t.y, t.color, t.size));
    if (chain > 1 && mode === 'fight') label(chain + ' HITS', me.x - 30, FLOOR - 268, '#ffd45a', 14);
    if (me.counter > 0 && mode === 'fight') label('HIT NOW!', me.x, FLOOR + 36, '#7ff2ff', 12);
    if (mode === 'count' && down) {
      ctx.fillStyle = 'rgba(13,10,26,.55)'; ctx.fillRect(-20, 76, W + 40, 62);
      label(String(Math.max(1, down.n)), W / 2, 112, '#fff', 32);
      label('TAP ANY BUTTON FAST TO GET UP!', W / 2, 132, '#ffd45a', 12);
      ctx.fillStyle = '#1b1024'; ctx.fillRect(W / 2 - 124, 364, 248, 26); ctx.fillStyle = '#4fe06a'; ctx.fillRect(W / 2 - 120, 368, 240 * down.taps / down.need, 18);
    }
    flakes.forEach(s => { s.y = (s.y + s.v) % H; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect((s.x * W + Math.sin(now + s.x * 9) * 8) | 0, s.y | 0, 2, 2); });
    // red edges when she is nearly out
    if (mode === 'fight' && me.hp < 30) {
      ctx.strokeStyle = 'rgba(220,30,50,' + (.25 + .2 * Math.sin(now * 8)) + ')'; ctx.lineWidth = 28; ctx.strokeRect(0, 0, W, H);
    }
    if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(.6, flash * 2) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); }
    ctx.restore();
  }

  const portrait = () => window.matchMedia('(orientation: portrait)').matches;
  let last = 0;
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!portrait()) { if (!window.__boxPaused) update(dt); draw(); }
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  const acts = document.querySelectorAll('#pad .acts button');
  acts.forEach(btn => {
    const k = btn.dataset.k;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* older Safari */ }
      held[k] = true; btn.classList.add('down'); press(k);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
      btn.addEventListener(type, () => { held[k] = false; btn.classList.remove('down'); }));
  });

  // the joystick: put a thumb anywhere in the lower left and slide
  const zone = $('stick-zone'), stick = $('stick'), knob = $('knob');
  let thumb = null, originX = 0;
  function steer(dx) {
    const reach = 40, x = clamp(dx, -reach, reach);
    knob.style.transform = 'translateX(' + x + 'px)';
    held.left = x < -9; held.right = x > 9;
  }
  zone.addEventListener('pointerdown', e => {
    e.preventDefault(); if (mode === 'count') tapUp();
    thumb = e.pointerId;
    try { zone.setPointerCapture(thumb); } catch (_) { /* older Safari */ }
    const r = stick.getBoundingClientRect(), mid = r.left + r.width / 2;
    // touching left or right of the stick moves that way at once
    originX = Math.abs(e.clientX - mid) < 90 ? mid : e.clientX;
    stick.classList.add('on'); steer(e.clientX - originX);
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== thumb) return;
    // the centre follows a far thumb, so turning back is instant
    if (e.clientX - originX > 46) originX = e.clientX - 46;
    if (originX - e.clientX > 46) originX = e.clientX + 46;
    steer(e.clientX - originX);
  });
  const release = e => { if (e.pointerId === thumb) { thumb = null; steer(0); stick.classList.remove('on'); } };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => zone.addEventListener(type, release));
  $('pad').addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  canvas.addEventListener('pointerdown', () => tapUp());
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right', j: 'jab', k: 'hook', u: 'upper', l: 'block', s: 'block', ' ': 'dodge', i: 'special' };
  addEventListener('keydown', e => { const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!held[k]) press(k); held[k] = true; } });
  addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) held[k] = false; });
  addEventListener('blur', () => { for (const k in held) held[k] = false; });

  $('s-go').addEventListener('click', () => {
    audio();
    if (mode === 'between') nextCard(); else startRound();
  });
  $('sound').addEventListener('click', () => {
    soundOn = !soundOn; $('sound').textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
    if (crowdGain) crowdGain.gain.value = soundOn ? .014 : 0;
  });
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 350));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

  for (let i = 0; i < 46; i++) flakes.push({ x: Math.random(), y: Math.random() * H, v: rand(.25, .7) });
  resize();
  reset(me, lane()[0], 100); reset(foe, lane()[1], BOSSES[0].hp);
  if (document.fonts) document.fonts.ready.then(() => { paintBackdrop(); paintRing(); crowdTick = -1; });
  requestAnimationFrame(frame);

  // used by automated tests
  window.__box = { me, foe, press, held, update, tap: tapUp, jump: r => { round = r; losses = 0; startRound(); mode = 'fight'; }, portraitFor, state: () => ({ mode, round, ceoMode, losses }) };
})();
