/* Christmas Fight Night: a small pixel boxing game. Three bosses, the last
   of whom cannot be beaten. All art is drawn here, pixel by pixel. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('ring'), ctx = canvas.getContext('2d');
  const H = 200;
  let W = 400, FLOOR = 168;

  /* ---------- pixel painter ---------- */
  const SW = 112, SH = 120, CX = 52, BASE = 116;   // sprite box, feet line
  function painter(g) {
    const dot = (x, y) => g.fillRect(x, y, 1, 1);
    // draws a set of pixels with a one pixel dark outline round it
    function shape(test, x0, y0, x1, y1, color, line) {
      x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
      if (line !== false) {
        g.fillStyle = line || '#1b1024';
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
          if (!test(x, y) && (test(x - 1, y) || test(x + 1, y) || test(x, y - 1) || test(x, y + 1))) dot(x, y);
      }
      g.fillStyle = color;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x, y)) dot(x, y);
    }
    return {
      oval(cx, cy, rx, ry, c, line) {
        shape((x, y) => ((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry, c, line);
      },
      limb(ax, ay, bx, by, r, c, line) {
        const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
        shape((x, y) => {
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len));
          return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= r * r;
        }, Math.min(ax, bx) - r, Math.min(ay, by) - r, Math.max(ax, bx) + r, Math.max(ay, by) + r, c, line);
      },
      rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
    };
  }

  /* ---------- the four fighters ---------- */
  const LOOKS = {
    sth:  { skin: '#a8673f', shade: '#8a4f30', face: '#e3ad85', top: '#8fc6ee', shorts: '#e2607f', glove: '#e0313c', shoe: '#f4efe6', hair: '#241418', big: 1 },
    snow: { skin: '#eef4ff', shade: '#c3d2ee', face: '#eef4ff', top: '#eef4ff', shorts: '#3f8f5a', glove: '#2f6fd0', shoe: '#2b2b36', big: 1 },
    deer: { skin: '#9a6a44', shade: '#7b5034', face: '#d9b48c', top: '#9a6a44', shorts: '#b5122b', glove: '#2e8b47', shoe: '#2b2b36', big: 1.04 },
    ceo:  { skin: '#e0a682', shade: '#c18767', face: '#e0a682', top: '#f1efea', shorts: '#17131f', glove: '#7b3fe4', shoe: '#f4efe6', hair: '#15101c', jacket: '#221c30', trim: '#7b3fe4', big: 1.1 }
  };

  function head(p, id, L, x, y, mood) {
    const eye = (ex, ey) => {
      if (mood === 'hurt') { p.limb(ex - 2, ey - 1, ex + 1, ey + 1, .6, '#1b1024', false); p.limb(ex - 2, ey + 2, ex + 1, ey + 1, .6, '#1b1024', false); }
      else if (mood === 'ko') { p.limb(ex - 2, ey - 2, ex + 2, ey + 2, .5, '#1b1024', false); p.limb(ex - 2, ey + 2, ex + 2, ey - 2, .5, '#1b1024', false); }
      else if (mood === 'happy') { p.limb(ex - 2, ey + 1, ex, ey - 1, .6, '#1b1024', false); p.limb(ex, ey - 1, ex + 2, ey + 1, .6, '#1b1024', false); }
      else { p.rect(ex - 1, ey - 2, 3, 4, '#1b1024'); p.rect(ex, ey - 2, 1, 1, '#fff'); }
    };
    const mouth = (mx, my) => {
      if (mood === 'hurt' || mood === 'ko') p.oval(mx, my + 1, 2, 2, '#6b1f2b');
      else if (mood === 'happy') { p.oval(mx, my, 4, 2, '#fff'); }
      else p.limb(mx - 3, my, mx + 2, my + (id === 'ceo' ? -1 : 0), .6, '#6b2f33', false);
    };
    if (id === 'sth') {
      p.oval(x - 7, y + 3, 11, 17, L.hair);                    // long hair behind
      p.oval(x - 12, y + 1, 6, 7, L.skin); p.oval(x - 12, y + 1, 3, 4, L.face, false);
      p.oval(x, y, 14, 14, L.skin);
      p.oval(x + 4, y + 3, 10, 10, L.face, false);
      p.oval(x - 3, y - 10, 13, 6, L.hair);                    // fringe
      p.limb(x - 11, y - 8, x - 12, y + 12, 4, L.hair, false);
      eye(x + 3, y + 1); eye(x + 11, y + 1);
      [x + 3, x + 11].forEach(gx => { p.limb(gx - 4, y - 3, gx + 3, y - 3, .7, '#3a1f22', false); p.limb(gx - 4, y + 5, gx + 3, y + 5, .7, '#3a1f22', false); p.limb(gx - 4, y - 3, gx - 4, y + 5, .7, '#3a1f22', false); p.limb(gx + 3, y - 3, gx + 3, y + 5, .7, '#3a1f22', false); });
      p.rect(x + 9, y + 7, 2, 1, L.shade);
      mouth(x + 8, y + 10);
      p.rect(x, y + 6, 3, 2, '#e8847c');
    } else if (id === 'snow') {
      p.oval(x, y, 14, 14, L.skin);
      p.oval(x - 5, y + 4, 6, 6, L.shade, false);
      p.oval(x - 2, y - 14, 9, 7, '#c8323c'); p.rect(x - 12, y - 12, 22, 4, '#f4efe6'); p.oval(x - 11, y - 19, 3, 3, '#f4efe6');
      eye(x + 3, y - 1); eye(x + 10, y - 1);
      p.limb(x + 9, y + 3, x + 19, y + 5, 2, '#ff8a1e');
      mouth(x + 6, y + 9);
    } else if (id === 'deer') {
      [[-9, -1], [5, 1]].forEach(([ox, s]) => { p.limb(x + ox, y - 11, x + ox - 4 * -s, y - 24, 1.6, '#e8cf9a'); p.limb(x + ox + 2 * s, y - 18, x + ox + 9 * s, y - 22, 1.3, '#e8cf9a'); });
      p.oval(x - 13, y - 5, 4, 6, L.skin);
      p.oval(x, y, 13, 13, L.skin);
      p.oval(x + 9, y + 6, 9, 7, L.face);
      p.oval(x + 17, y + 3, 3, 3, '#ff3b3b');
      eye(x + 2, y - 3); eye(x + 10, y - 3);
      p.limb(x - 1, y - 8, x + 5, y - 6, .8, '#3a1f12', false); p.limb(x + 13, y - 8, x + 8, y - 6, .8, '#3a1f12', false);
      mouth(x + 11, y + 10);
    } else {                                                    // the Jungle CEO
      p.oval(x - 3, y - 3, 15, 14, L.hair);
      [[-18, -6], [-15, -15], [-7, -20], [3, -20], [11, -16], [16, -9]].forEach(([sx, sy]) => p.limb(x + sx * .55, y + sy * .55, x + sx, y + sy, 2.2, L.hair));
      p.oval(x + 1, y + 1, 12, 13, L.skin);
      p.oval(x - 10, y + 3, 3, 4, L.skin);
      p.oval(x - 2, y - 10, 13, 5, L.hair);
      p.limb(x + 2, y - 11, x + 12, y - 5, 2.4, L.hair, false); p.limb(x - 7, y - 8, x - 9, y + 1, 2.6, L.hair, false);
      eye(x + 2, y + 1); eye(x + 10, y + 1);
      [x + 2, x + 10].forEach(gx => { [-3, 4].forEach(dy => p.limb(gx - 3, y + dy, gx + 3, y + dy, .7, '#3b3358', false)); [-3, 3].forEach(dx => p.limb(gx + dx, y - 3, gx + dx, y + 4, .7, '#3b3358', false)); });
      p.limb(x - 9, y + 1, x - 1, y, .5, '#3b3358', false);
      p.rect(x + 8, y + 6, 2, 1, L.shade);
      mouth(x + 6, y + 10);
    }
  }

  // pose: lean, bob, front glove, back glove, feet, mood
  function drawFighter(g, id, o) {
    const p = painter(g), L = LOOKS[id];
    g.clearRect(0, 0, SW, SH);
    const hipX = CX + o.lean * .35, hipY = BASE - 30 + o.bob;
    const chestX = CX + o.lean, chestY = BASE - 49 + o.bob;
    const headX = CX + o.lean * 1.45 + 2, headY = BASE - 72 + o.bob * 1.3;
    const leg = (fx, side, c) => {
      const kx = (hipX + side * 4 + CX + fx) / 2 + 4, ky = (hipY + BASE - 6) / 2;
      p.limb(hipX + side * 4, hipY, kx, ky, 4.6, c);
      p.limb(kx, ky, CX + fx, BASE - 6 - (side < 0 ? o.lift : 0), 4, c);
      p.oval(CX + fx + 3, BASE - 3 - (side < 0 ? o.lift : 0), 7, 4, L.shoe);
    };
    const arm = (sx, sy, hx, hy, c, glove) => {
      const ex = (sx + hx) / 2 - 3, ey = (sy + hy) / 2 + 7;
      p.limb(sx, sy, ex, ey, 4.4, c); p.limb(ex, ey, hx, hy, 4, c);
      p.oval(hx + 2, hy, 9, 8, glove); p.oval(hx + 4, hy - 3, 4, 2, '#ffffff66', false);
    };
    const sleeve = L.jacket || L.skin;
    if (id === 'sth') p.limb(hipX - 8, hipY, hipX - 24, hipY - 8 + o.bob, 2.6, L.skin), p.limb(hipX - 24, hipY - 8 + o.bob, hipX - 22, hipY - 22 + o.bob, 2.4, L.skin);
    arm(chestX - 6, chestY - 6, CX + o.back[0], BASE + o.back[1] + o.bob, L.jacket ? '#171222' : L.shade, L.glove);
    leg(o.feet[0], -1, L.shade);
    leg(o.feet[1], 1, L.skin);
    p.limb(chestX, chestY - 3, hipX, hipY - 4, id === 'snow' ? 14 : 10.5, L.top);
    if (L.jacket) {
      p.limb(chestX - 8, chestY - 7, hipX - 7, hipY - 4, 5, L.jacket); p.limb(chestX + 9, chestY - 7, hipX + 8, hipY - 4, 3.6, L.jacket);
      p.oval(chestX - 4, chestY - 10, 11, 5, L.trim);
      p.limb(chestX - 1, chestY - 6, chestX + 3, chestY + 1, .7, '#c9d2e8', false); p.limb(chestX + 3, chestY + 1, chestX + 7, chestY - 6, .7, '#c9d2e8', false);
      [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]].forEach(([a, b]) => p.rect(chestX - 1 + a, chestY + 6 + b, 1, 1, '#8b1e3f'));
    }
    if (id === 'snow') [0, 6, 12].forEach(d => p.rect(chestX + 4, chestY - 4 + d, 3, 3, '#1b1024'));
    if (id === 'deer') p.oval(chestX + 3, chestY + 2, 5, 9, L.face, false);
    p.limb(hipX - 4, hipY - 2, hipX + 4, hipY - 2, 8, L.shorts);
    p.rect(hipX - 10, hipY - 8, 20, 2, '#f4efe6');
    head(p, id, L, headX, headY, o.mood);
    if (id === 'snow' || id === 'deer') p.limb(chestX - 7, headY + 14, chestX + 9, headY + 14, 3, '#2e8b47');
    arm(chestX + 4, chestY - 4, CX + o.front[0], BASE + o.front[1] + o.bob, sleeve, L.glove);
  }

  /* ---------- poses ---------- */
  const base = () => ({ lean: 0, bob: 0, lift: 0, front: [22, -54], back: [12, -58], feet: [-13, 11], mood: 'normal' });
  const mix = (a, b, t) => {
    const n = v => Array.isArray(v) ? v : [v];
    const o = {};
    for (const k in a) o[k] = typeof a[k] === 'string' ? b[k] : Array.isArray(a[k]) ? n(a[k]).map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t;
    return o;
  };
  const P = (patch) => Object.assign(base(), patch);
  const POSE = {
    jabWind:  P({ lean: -3, front: [12, -55] }),
    jabHit:   P({ lean: 9, front: [48, -63], feet: [-13, 17] }),
    hookWind: P({ lean: -10, bob: 4, back: [-22, -46], feet: [-17, 9] }),
    hookHit:  P({ lean: 14, bob: 1, back: [46, -68], front: [8, -52], feet: [-10, 20] }),
    superWind:P({ lean: -9, bob: 10, back: [-8, -22], front: [14, -40] }),
    superHit: P({ lean: 10, bob: -8, back: [34, -96], mood: 'happy', lift: 8 }),
    block:    P({ lean: -4, bob: 3, front: [18, -74], back: [10, -68] }),
    dodge:    P({ lean: -20, bob: 9, front: [2, -48], back: [-10, -52] }),
    hurt:     P({ lean: -13, front: [10, -40], back: [-16, -48], mood: 'hurt' }),
    win:      P({ front: [28, -102], back: [-20, -100], mood: 'happy' }),
    tired:    P({ lean: 8, bob: 6, front: [20, -32], back: [2, -34], mood: 'hurt' })
  };
  // attack timings in seconds: wind up, strike, recover
  const ATTACK = {
    jab:   { wind: .09, hit: .08, rest: .14, dmg: 7,  cost: 8,  reach: 62, a: 'jabWind',   b: 'jabHit' },
    hook:  { wind: .22, hit: .10, rest: .26, dmg: 15, cost: 18, reach: 66, a: 'hookWind',  b: 'hookHit' },
    super: { wind: .34, hit: .16, rest: .34, dmg: 34, cost: 0,  reach: 82, a: 'superWind', b: 'superHit' }
  };

  const BOSSES = [
    { id: 'snow', name: 'SLEEPY SNOWMAN', hp: 120, dmg: 4,  wait: [2.0, 3.0], warn: .85, block: .05, speed: 24, title: 'ROUND 1', text: 'He has been standing outside all December and would like a nap.' },
    { id: 'deer', name: 'GRUMPY REINDEER', hp: 170, dmg: 6,  wait: [1.4, 2.3], warn: .65, block: .16, speed: 34, title: 'ROUND 2', text: 'Santa gave the lead sleigh spot to someone else. He is not taking it well.' },
    { id: 'ceo',  name: 'JUNGLE CEO',      hp: 200, dmg: 9,  wait: [1.0, 1.8], warn: .50, block: .28, speed: 46, title: 'FINAL ROUND', text: 'Owner of the jungle. Undefeated. Very handsome. Do not say he was not fair.' }
  ];

  /* ---------- sound ---------- */
  let ac = null, soundOn = true;
  function tone(from, to, dur, type, vol, delay) {
    if (!soundOn || !ac) return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  }
  const SFX = {
    swing: () => tone(420, 180, .07, 'triangle', .035),
    jab: () => tone(190, 70, .09, 'square', .09),
    hook: () => { tone(150, 40, .18, 'sawtooth', .13); tone(90, 40, .2, 'square', .09); },
    block: () => tone(700, 500, .05, 'square', .04),
    dodge: () => tone(300, 800, .12, 'sine', .06),
    warn: () => tone(880, 880, .08, 'square', .035),
    super: () => [392, 523, 659, 1046].forEach((f, i) => tone(f, f * 1.02, .12, 'square', .07, i * .06)),
    bell: () => [0, .22].forEach(d => { tone(1320, 1300, .5, 'triangle', .1, d); tone(1980, 1960, .35, 'sine', .05, d); }),
    ko: () => [330, 262, 196, 130].forEach((f, i) => tone(f, f * .9, .22, 'square', .08, i * .15)),
    win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, .14, 'square', .07, i * .12))
  };

  /* ---------- state ---------- */
  const sprite = () => { const c = document.createElement('canvas'); c.width = SW; c.height = SH; return { c, g: c.getContext('2d') }; };
  const me = { id: 'sth', dir: 1, s: sprite() }, foe = { id: 'snow', dir: -1, s: sprite() };
  let round = 0, mode = 'menu', clock = 0, fightTime = 0, stop = 0, shake = 0, losses = 0, combo = 0, comboT = 0, chain = 0, chainT = 0, ceoMode = false, endT = 0;
  let parts = [], texts = [], flakes = [];
  const held = {};

  function reset(f, x, hp) {
    Object.assign(f, { x, hp, max: hp, st: 100, sp: 0, state: 'idle', t: 0, atk: null, landed: false, blocking: false, pose: base(), next: 1.6, flash: 0 });
  }

  function shout(msg, ms) {
    const el = $('shout');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(shout.t); shout.t = setTimeout(() => el.classList.remove('on'), ms || 900);
  }

  function startRound() {
    const b = BOSSES[round];
    foe.id = b.id;
    reset(me, W * .34, 100);
    reset(foe, W * .66, b.hp);
    parts = []; texts = []; fightTime = 0; combo = chain = 0; ceoMode = false;
    mode = 'intro'; clock = 0;
    $('screen').hidden = true; $('hud').hidden = false; $('pad').hidden = false;
    $('round-tag').textContent = b.title; $('f-name').textContent = b.name;
    paintFace(); hud();
    shout(b.title + '  ' + b.name, 1300);
    setTimeout(() => { if (mode === 'intro') { mode = 'fight'; shout('FIGHT!', 600); SFX.bell(); } }, 1500);
  }

  const ceoImg = new Image(); ceoImg.src = 'assets/box-ceo.png';
  function paintFace() {
    const g = $('f-face').getContext('2d');
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#2b2150'; g.fillRect(0, 0, 72, 72);
    if (foe.id === 'ceo') { if (ceoImg.complete) g.drawImage(ceoImg, 0, 0, 72, 72); else ceoImg.onload = paintFace; return; }
    drawFighter(foe.s.g, foe.id, base());
    g.save(); g.translate(72, 0); g.scale(-1, 1); g.drawImage(foe.s.c, 34, 16, 44, 44, 0, 0, 72, 72); g.restore();
  }

  function card(title, text, button, faceSrc, back, help) {
    $('s-title').textContent = title; $('s-text').textContent = text; $('s-go').textContent = button;
    $('s-face').hidden = !faceSrc; if (faceSrc) $('s-face').src = faceSrc;
    $('s-back').hidden = !back; $('s-help').hidden = !help;
    $('screen').hidden = false; $('pad').hidden = true;
  }

  function faceURL() { return foe.id === 'ceo' ? 'assets/box-ceo.png' : $('f-face').toDataURL(); }

  function nextCard() {
    const b = BOSSES[round];
    foe.id = b.id; paintFace();
    mode = 'menu';
    card(b.name, b.text, 'FIGHT', faceURL(), false, false);
  }

  /* ---------- fighting ---------- */
  function attack(f, kind) {
    const a = ATTACK[kind];
    f.state = 'attack'; f.atk = kind; f.t = 0; f.landed = false; f.st = Math.max(0, f.st - (f === me ? a.cost : 0));
    SFX.swing();
  }

  function press(k) {
    if (mode !== 'fight' || me.state === 'hurt' || me.state === 'down') return;
    const busy = me.state === 'attack' || me.state === 'dodge';
    if (k === 'jab' || k === 'hook') {
      // a punch pressed near the end of another is remembered, so combos flow
      if (busy) { if (me.state === 'attack' && me.t > ATTACK[me.atk].wind) me.queued = k; return; }
      if (me.st < ATTACK[k].cost) { shout('BREATHE!', 500); return; }
      attack(me, k);
    } else if (k === 'dodge' && !busy && me.st >= 12) {
      me.state = 'dodge'; me.t = 0; me.st -= 12; SFX.dodge();
    } else if (k === 'special' && !busy && me.sp >= 100) {
      me.sp = 0; attack(me, 'super'); SFX.super(); shout('MONKEY SUPER PUNCH!', 800);
    }
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 140, vy: (Math.random() - .7) * 120, t: .25 + Math.random() * .25, color });
  }
  const word = (x, y, s, color) => texts.push({ x, y, s, color, t: .8 });

  function land(from, to) {
    const a = ATTACK[from.atk], gap = Math.abs(to.x - from.x);
    if (gap > a.reach) return;
    if (to.state === 'down') return;
    const x = (from.x + to.x) / 2, y = FLOOR - 66;
    if (to.state === 'dodge') { word(to.x, y - 26, 'MISS', '#9fd6ff'); if (to === me) me.sp = Math.min(100, me.sp + 14); return; }
    const b = BOSSES[round];
    let dmg = a.dmg;
    if (from === foe) dmg = b.dmg * (from.atk === 'hook' ? 1.6 : 1) * (ceoMode ? 1.4 : Math.max(.45, 1 - losses * .2));
    // the boss puts a guard up now and then
    if (to === foe && from.atk !== 'super' && foe.state === 'idle' && !ceoMode && Math.random() < b.block) { foe.blocking = true; foe.t = 0; foe.state = 'guard'; }
    if (to === foe && ceoMode) dmg *= .3;
    if (to.blocking && from.atk !== 'super' && !(ceoMode && from === foe)) {
      dmg *= .15; SFX.block(); burst(x, y, '#cfd8ff', 5); word(to.x, y - 26, 'BLOCK', '#cfd8ff');
      if (to === me) { me.sp = Math.min(100, me.sp + 8); me.hp = Math.max(1, me.hp - dmg); hud(); return; }
    } else {
      if (from === me) {
        chain++; chainT = 1.1; combo = chain;
        if (from.atk === 'hook' && chain >= 3) { dmg *= 1.7; shout('COMBO!', 600); }
        me.sp = Math.min(100, me.sp + (from.atk === 'hook' ? 20 : 12));
      } else chain = 0;
      // in CEO mode he no longer flinches, so he cannot be mashed to a standstill
      to.flash = .12;
      if (!(ceoMode && to === foe)) {
        to.state = 'hurt'; to.t = 0; to.queued = null; to.blocking = false;
        to.x += from.dir * (from.atk === 'jab' ? 4 : 11);
      }
      const heavy = from.atk !== 'jab';
      heavy ? SFX.hook() : SFX.jab();
      stop = heavy ? .09 : .045; shake = heavy ? 6 : 2.5;
      burst(x + from.dir * 6, y, heavy ? '#ffd23b' : '#ffffff', heavy ? 16 : 8);
      word(to.x, y - 30, String(Math.ceil(dmg)), from === me ? '#ffe36b' : '#ff7a6b');
      if (navigator.vibrate && to === me) navigator.vibrate(40);
    }
    to.hp -= dmg;
    // the Jungle CEO can be hurt, but never knocked out
    if (to === foe && foe.id === 'ceo') {
      if (!ceoMode && foe.hp < foe.max * .35) enterCeoMode();
      foe.hp = Math.max(foe.max * .08, foe.hp);
    }
    if (to.hp <= 0) knockOut(to);
    hud();
  }

  function enterCeoMode() {
    ceoMode = true; foe.hp = foe.max; foe.next = .6;
    shout('CEO MODE! Lunch break is over.', 1600); SFX.super(); shake = 7;
    burst(foe.x, FLOOR - 60, '#b98cff', 40);
  }

  function knockOut(f) {
    f.hp = 0; f.state = 'down'; f.t = 0; mode = 'ko'; endT = 0; shake = 9; stop = .2;
    SFX.ko(); SFX.bell(); shout('K.O.!', 1500);
  }

  function finish() {
    const b = BOSSES[round];
    if (me.hp > 0) {
      losses = 0; round++;
      SFX.win(); mode = 'menu';
      const beaten = b.name;
      card('YOU WIN!', beaten + ' is down. ' + (round === 2 ? 'Only one is left. He is waiting for you.' : 'Nice hands, Monkey.'), 'NEXT ROUND', 'assets/box-sth.png', false, false);
      mode = 'between';
    } else if (round === 2) {
      losses++; mode = 'menu';
      const lines = [
        'Jungle CEO wins. As expected. Good try, Monkey. Merry Christmas anyway!',
        'Still undefeated. You did hit me a few times, I will give you that.',
        'You can press rematch all night. The result is already signed by the CEO.'
      ];
      card('JUNGLE CEO WINS', lines[Math.min(losses, lines.length) - 1], 'REMATCH', 'assets/box-ceo.png', true, false);
    } else {
      losses++; mode = 'menu';
      card('SO CLOSE!', 'Catch your breath. ' + b.name + ' is a little more tired now.', 'TRY AGAIN', faceURL(), false, true);
    }
  }

  /* ---------- update ---------- */
  function step(f, other, dt) {
    f.t += dt; f.flash = Math.max(0, f.flash - dt);
    let target = base(), speed = 14;
    target.bob = Math.round(Math.sin(performance.now() / (f === me ? 190 : 230)) * 1.6);
    if (f.state === 'attack') {
      const a = ATTACK[f.atk], slow = f === foe ? 1.35 : 1;
      const wind = f === foe ? 0 : a.wind, hit = a.hit * slow;
      if (f.t < wind) { target = POSE[a.a]; speed = 22; }
      else if (f.t < wind + hit) {
        target = POSE[a.b]; speed = 34;
        if (!f.landed && f.t > wind + hit * .45) { f.landed = true; land(f, other); }
      } else if (f.t > wind + hit + a.rest * slow) {
        if (f.state === 'attack') { f.state = 'idle'; const q = f.queued; f.queued = null; if (q && f === me) press(q); }
      } else speed = 11;
    } else if (f.state === 'warn') {
      target = POSE[ATTACK[f.atk].a]; speed = 12;
      if (f.t > BOSSES[round].warn * (ceoMode ? .6 : 1)) { f.state = 'attack'; f.t = 0; f.landed = false; SFX.swing(); }
    } else if (f.state === 'hurt') {
      target = POSE.hurt; speed = 26;
      if (f.t > (f === foe ? (ceoMode ? .1 : .3) : .26)) f.state = 'idle';
    } else if (f.state === 'dodge') {
      target = POSE.dodge; speed = 24;
      if (f.t > .42) f.state = 'idle';
    } else if (f.state === 'guard') {
      target = POSE.block; speed = 24;
      if (f.t > .4) { f.state = 'idle'; f.blocking = false; }
    } else if (f.state === 'down') {
      target = POSE.hurt; target = Object.assign({}, target, { mood: 'ko' });
    } else if (mode === 'ko' || mode === 'between' || (mode === 'menu' && other.state === 'down')) {
      target = POSE.win;
    } else if (f.blocking) target = POSE.block;
    else if (f.walking) {
      const s = Math.sin(performance.now() / 80);
      target.feet = [-13 + s * 7, 11 - s * 7]; target.lift = Math.max(0, s * 4);
    }
    f.pose = mix(f.pose, target, Math.min(1, dt * speed));
    f.pose.mood = target.mood;
  }

  function update(dt) {
    shake = Math.max(0, shake - dt * 22);
    parts = parts.filter(p => (p.t -= dt) > 0); parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
    texts = texts.filter(t => (t.t -= dt) > 0); texts.forEach(t => { t.y -= 22 * dt; });
    if (stop > 0) { stop -= dt; return; }
    if (mode === 'fight') {
      const b = BOSSES[round];
      fightTime += dt;
      chainT -= dt; if (chainT <= 0) chain = 0;
      if (b.id === 'ceo' && !ceoMode && fightTime > 35) enterCeoMode();
      me.st = Math.min(100, me.st + dt * (me.blocking ? 10 : 30));
      me.blocking = !!held.block && me.state === 'idle';
      let dx = 0;
      if (me.state === 'idle' && !me.blocking) dx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      me.walking = dx !== 0;
      me.x += dx * 92 * dt;
      // boss brain: close the gap, warn with "!", swing, rest
      foe.walking = false;
      if (foe.state === 'idle') {
        const gap = foe.x - me.x;
        if (gap > 56) { foe.x -= b.speed * (ceoMode ? 2 : 1) * dt; foe.walking = true; }
        else {
          foe.next -= dt;
          if (foe.next <= 0) {
            foe.state = 'warn'; foe.t = 0;
            foe.atk = Math.random() < (round === 0 ? .25 : .45) ? 'hook' : 'jab';
            foe.next = (b.wait[0] + Math.random() * (b.wait[1] - b.wait[0])) * (ceoMode ? .55 : 1);
            SFX.warn();
          }
        }
      }
      hud();
    }
    me.x = Math.max(34, Math.min(W - 80, me.x));
    foe.x = Math.max(me.x + 44, Math.min(W - 34, foe.x));
    step(me, foe, dt); step(foe, me, dt);
    if (mode === 'ko') { endT += dt; if (endT > 2.2) finish(); }
  }

  function hud() {
    const set = (id, v) => { const el = $(id); el.style.width = Math.max(0, Math.min(100, v)) + '%'; };
    set('p-hp', me.hp / me.max * 100); set('p-st', me.st); set('p-sp', me.sp); set('f-hp', foe.hp / foe.max * 100);
    $('p-hp').classList.toggle('low', me.hp < 35); $('f-hp').classList.toggle('low', foe.hp / foe.max < .35);
    document.querySelector('[data-k="special"]').classList.toggle('ready', me.sp >= 100);
  }

  /* ---------- the ring ---------- */
  let backdrop = null;
  function paintBackdrop() {
    backdrop = document.createElement('canvas'); backdrop.width = W; backdrop.height = H;
    const g = backdrop.getContext('2d');
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    R('#140d24', 0, 0, W, H);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const shirts = ['#8c2f45', '#2f6b4f', '#394a8c', '#8a6a2a', '#5b3a7d'], skins = ['#d9a47c', '#b57a52', '#8a5a3c', '#e8c0a0'];
    for (let row = 0; row < 3; row++) for (let x = 4 + row * 6; x < W; x += 17) {
      const y = 44 + row * 17 + rnd() * 4, skin = skins[rnd() * 4 | 0];
      R(shirts[rnd() * 5 | 0], x, y + 7, 12, 12); R(skin, x + 2, y, 8, 8); R('#1b1024', x + 2, y - 1, 8, 3);
      R('#1b1024', x + 4, y + 3, 1, 2); R('#1b1024', x + 7, y + 3, 1, 2);
      if (rnd() < .18) { R('#c8323c', x + 2, y - 3, 8, 4); R('#fff', x + 9, y - 3, 3, 3); }
    }
    R('#0d0a1a88', 0, 40, W, 60);
    R('#1d2a63', 0, 98, W, 18); R('#ffd45a', 0, 98, W, 1);
    g.fillStyle = '#e9dcae'; g.font = '8px "Press Start 2P", monospace'; g.textAlign = 'center';
    for (let x = W * .25; x < W; x += W * .5) g.fillText('MERRY FIGHTMAS', x, 111);
    R('#d8b27a', 0, 126, W, H - 126); R('#e6c48d', 20, 134, W - 40, 50);
    for (let i = 0; i < W * 1.4; i++) R(rnd() < .5 ? '#cfa76f' : '#efd09c', rnd() * W, 128 + rnd() * 70, 1, 1);
    g.fillStyle = '#c9606066'; g.font = '16px "Press Start 2P", monospace'; g.fillText('STH x CEO', W / 2, 168);
    ['#e8434f', '#f4efe6', '#e8434f'].forEach((c, i) => { R('#0007', 8, 100 + i * 11, W - 16, 3); R(c, 8, 99 + i * 11, W - 16, 2); });
    [6, W - 14].forEach(x => { R('#1b1024', x - 1, 90, 10, 44); R('#8b8fb8', x, 91, 8, 42); R('#2e8b47', x, 96, 8, 7); R('#c8323c', x, 108, 8, 7); R('#2e8b47', x, 120, 8, 7); });
    for (let x = 6; x < W; x += 9) { const y = 30 + Math.sin(x / 24) * 5; R('#2e5c3a', x, y, 9, 2); R(['#ff5a4f', '#ffd45a', '#6fd8ff'][(x / 9 | 0) % 3], x + 3, y + 3, 3, 4); }
  }

  function resize() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    W = Math.round(Math.max(320, Math.min(460, H * aspect)));
    canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false;
    FLOOR = 170; paintBackdrop();
  }

  function drawOne(f) {
    drawFighter(f.s.g, f.id, f.pose);
    const big = LOOKS[f.id].big, w = SW * big, h = SH * big;
    ctx.save();
    ctx.translate(Math.round(f.x), FLOOR);
    ctx.fillStyle = '#0004'; ctx.fillRect(-26, -3, 52, 5); ctx.fillRect(-20, -5, 40, 9);
    if (f.state === 'down') { const k = Math.min(1, f.t / .5); ctx.translate(-f.dir * 26 * k, -10 * k); ctx.rotate(-f.dir * k * Math.PI / 2); }
    if (f.state === 'dodge') ctx.globalAlpha = .65;
    ctx.scale(f.dir, 1);
    if (f.flash > 0) ctx.filter = 'brightness(2.2)';
    ctx.drawImage(f.s.c, -CX * big, -BASE * big, w, h);
    ctx.restore();
    if (f.state === 'warn') {
      ctx.fillStyle = '#ffe23b'; ctx.fillRect(f.x - 9, FLOOR - 122, 18, 18);
      ctx.fillStyle = '#b5122b'; ctx.fillRect(f.x - 2, FLOOR - 119, 4, 8); ctx.fillRect(f.x - 2, FLOOR - 109, 4, 3);
    }
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    ctx.drawImage(backdrop, 0, 0);
    if (ceoMode && mode === 'fight') { ctx.fillStyle = 'rgba(123,63,228,.18)'; ctx.fillRect(-8, -8, W + 16, H + 16); }
    const order = me.state === 'attack' ? [foe, me] : [me, foe];
    order.forEach(drawOne);
    parts.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(p.x | 0, p.y | 0, 3, 3); });
    ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center';
    texts.forEach(t => { ctx.fillStyle = '#1b1024'; ctx.fillText(t.s, t.x + 1, t.y + 1); ctx.fillStyle = t.color; ctx.fillText(t.s, t.x, t.y); });
    if (chain > 1 && mode === 'fight') { ctx.fillStyle = '#ffd45a'; ctx.fillText(chain + ' HITS', me.x, FLOOR - 112); }
    flakes.forEach(s => { s.y = (s.y + s.v) % H; ctx.fillStyle = '#ffffff88'; ctx.fillRect((s.x * W) | 0, s.y | 0, 1, 1); });
    ctx.restore();
  }

  const portrait = () => window.matchMedia('(orientation: portrait)').matches;
  let last = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!portrait()) { if (!window.__boxPaused) update(dt); draw(); }
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  document.querySelectorAll('#pad button').forEach(btn => {
    const k = btn.dataset.k;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* older Safari */ }
      held[k] = true; btn.classList.add('down'); press(k);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
      btn.addEventListener(type, () => { held[k] = false; btn.classList.remove('down'); }));
  });
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right', j: 'jab', k: 'hook', l: 'block', s: 'block', ' ': 'dodge', i: 'special' };
  addEventListener('keydown', e => { const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!held[k]) press(k); held[k] = true; } });
  addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) held[k] = false; });
  addEventListener('blur', () => { for (const k in held) held[k] = false; });

  $('s-go').addEventListener('click', () => {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (_) { ac = null; }
    if (mode === 'between') nextCard();
    else startRound();
  });
  $('sound').addEventListener('click', () => { soundOn = !soundOn; $('sound').textContent = soundOn ? 'SOUND ON' : 'SOUND OFF'; });
  addEventListener('resize', () => { resize(); });

  for (let i = 0; i < 40; i++) flakes.push({ x: Math.random(), y: Math.random() * H, v: .12 + Math.random() * .25 });
  resize();
  reset(me, W * .34, 100); reset(foe, W * .66, BOSSES[0].hp);
  if (document.fonts) document.fonts.ready.then(paintBackdrop);
  requestAnimationFrame(frame);

  // used by automated tests
  window.__box = { me, foe, press, held, update, state: () => ({ mode, round, ceoMode, losses }) };
})();
