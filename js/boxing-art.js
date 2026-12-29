/* Pixel art for Christmas Fight Night. Everything, faces included, is painted
   pixel by pixel into one small buffer per fighter, which the game shows at
   twice the size. One buffer and one putImageData per frame: iPhone Safari lost
   parts of the fighters when they were layered through a shared canvas. */
(function () {
  'use strict';
  const SW = 180, SH = 156, CX = 78, BASE = 150;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const cache = {};
  function tones(h) {
    if (cache[h]) return cache[h];
    const [r, g, b] = rgb(h);
    return (cache[h] = {
      base: pack(r, g, b),
      lit: pack(Math.min(255, r * 1.12 + 26), Math.min(255, g * 1.12 + 24), Math.min(255, b * 1.1 + 22)),
      dark: pack(r * .7 | 0, g * .62 | 0, b * .72 | 0),
      line: pack(r * .2 + 10 | 0, g * .14 + 6 | 0, b * .26 + 18 | 0)
    });
  }

  function Painter(w, h) {
    const px = new Uint32Array(w * h), mask = new Uint8Array(w * h);
    function shape(test, x0, y0, x1, y1, color, o) {
      o = o || {};
      x0 = clamp(Math.floor(x0) - 2, 0, w - 1); y0 = clamp(Math.floor(y0) - 2, 0, h - 1);
      x1 = clamp(Math.ceil(x1) + 2, 0, w - 1); y1 = clamp(Math.ceil(y1) + 2, 0, h - 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) mask[y * w + x] = test(x, y) ? 1 : 0;
      const c = tones(color), has = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && mask[y * w + x] === 1;
      const s = o.shade === undefined ? 2 : o.shade, line = o.line !== false;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * w + x;
        if (mask[i]) px[i] = !s ? c.base : !has(x + s, y + s) ? c.dark : !has(x - 1, y - 2) ? c.lit : c.base;
        else if (line && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) px[i] = c.line;
      }
    }
    const P = {
      px,
      oval(cx, cy, rx, ry, c, o) { shape((x, y) => ((x - cx) / (rx + .35)) ** 2 + ((y - cy) / (ry + .35)) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry, c, o); },
      limb(ax, ay, bx, by, r1, r2, c, o) {
        const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, m = Math.max(r1, r2);
        shape((x, y) => { const t = clamp(((x - ax) * dx + (y - ay) * dy) / len, 0, 1), r = r1 + (r2 - r1) * t; return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= r * r + .4; },
          Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, c, o);
      },
      poly(pts, c, o) {
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        shape((x, y) => {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
          }
          return inside;
        }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), c, o);
      },
      dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = tones(c).base; },
      rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.dot(x + i, y + j, c); },
      line(ax, ay, bx, by, c) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let i = 0; i <= n; i++) P.dot(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c); },
      // little pictures written as text: each letter is a colour in `map`
      stamp(x, y, rows, map) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) P.dot(x + i, y + j, map[ch]); })); }
    };
    return P;
  }
  const flat = { shade: 0, line: false };

  /* ---------- heads, 60 x 58, facing right; the chin is at (30, 50) ---------- */
  const HW = 60, HH = 58, CHIN = [30, 50], INK = '#1d1020';

  function eyes(P, mood, lx, rx, y, iris) {
    [lx, rx].forEach(x => {
      if (mood === 'hurt') P.stamp(x - 2, y - 2, ['k....', '.kk..', '...kk', '.kk..', 'k....'], { k: INK });
      else if (mood === 'ko') P.stamp(x - 2, y - 2, ['k...k', '.k.k.', '..k..', '.k.k.', 'k...k'], { k: INK });
      else if (mood === 'happy') P.stamp(x - 2, y - 1, ['.kkk.', 'k...k'], { k: INK });
      else P.stamp(x - 3, y - 3, ['..kkk..', '.wggkk.', 'wkggkkw', 'wkkkkkw', '.wiiiw.', '..www..'], { w: '#ffffff', i: iris, k: INK, g: '#ffffff' });
    });
  }
  function mouth(P, mood, x, y) {
    if (mood === 'hurt') P.stamp(x, y - 1, ['.kkk.', 'kmmmk', 'kmmmk', '.kkk.'], { k: INK, m: '#7a2433' });
    else if (mood === 'ko') P.stamp(x - 1, y, ['kkkkkkk', '....tt.', '....tt.'], { k: INK, t: '#e2687a' });
    else if (mood === 'happy') P.stamp(x - 2, y - 1, ['kkkkkkkkk', 'kwwwwwwwk', '.kmmmmmk.', '..kkkkk..'], { k: INK, w: '#ffffff', m: '#b23a4a' });
    else return false;
    return true;
  }

  const HEAD = {
    // her, three-quarter view so she looks at whoever is in front of her
    sth(P, mood) {
      const hair = '#2b1c2a', mid = '#4a3046', shine = '#7d5570', fur = '#96592f', face = '#f2bf93';
      P.poly([[9, 30], [10, 17], [19, 7], [33, 3], [46, 7], [52, 15], [52, 22], [40, 18], [30, 30], [27, 44], [30, 53], [20, 57], [8, 54], [5, 45], [9, 38]], hair);   // hair down the back
      P.oval(34, 28, 17, 19, fur);
      P.oval(37, 27, 9, 11, face, flat); P.oval(48, 27, 6, 9, face, flat);
      P.oval(45, 39, 11, 8, face, { shade: 2 }); P.oval(39, 36, 8, 7, face, flat);                        // muzzle, pushed forward
      P.poly([[13, 27], [13, 15], [21, 6], [34, 3], [46, 7], [52, 16], [52, 21], [46, 15], [40, 13], [33, 16], [29, 22], [28, 33], [25, 44], [27, 52], [19, 49], [15, 38]], hair);
      P.oval(19, 31, 7, 8, fur); P.oval(19, 31, 4, 5, face, { shade: 1, line: false }); P.line(18, 29, 21, 31, '#c47a55'); P.line(21, 31, 20, 34, '#c47a55');   // ear
      P.line(27, 17, 25, 30, hair); P.line(28, 17, 26, 30, hair); P.line(25, 31, 23, 47, mid);
      P.line(20, 11, 28, 7, mid); P.line(22, 12, 33, 7, shine); P.line(35, 7, 41, 8, shine); P.line(12, 19, 11, 27, mid); P.line(10, 42, 12, 51, mid); P.line(17, 40, 20, 50, mid);
      P.poly([[18, 9], [11, 4], [10, 13]], '#e8343f', { shade: 1 }); P.poly([[19, 9], [25, 3], [27, 11]], '#e8343f', { shade: 1 }); P.oval(19, 9, 2, 2, '#ffd45a', { shade: 1 });   // Christmas bow
      P.line(33, 19, 40, 18, '#3a2028'); P.line(46, 18, 50, 19, '#3a2028');
      if (mood === 'normal') {                                  // big eyes looking ahead
        P.stamp(34, 23, ['.kkkk.', 'kkkkkk', 'wwnkgk', 'wnkkkk', 'wnkkkk', 'wwnnkw', '.wwww.'], { k: INK, w: '#ffffff', n: '#8a4a22', g: '#ffffff' });
        P.stamp(46, 23, ['.kkk.', 'kkkkk', 'wnkgk', 'wkkkk', 'wnkkk', 'wnnkw', '.www.'], { k: INK, w: '#ffffff', n: '#8a4a22', g: '#ffffff' });
      } else eyes(P, mood, 37, 48, 27, '#6b3418');
      for (let a = 0; a < 80; a++) { const t = a / 80 * Math.PI * 2; P.dot(37 + Math.cos(t) * 6.4, 27 + Math.sin(t) * 6.2, INK); P.dot(48.5 + Math.cos(t) * 4.4, 27 + Math.sin(t) * 6, INK); }
      P.line(43, 25, 44, 25, INK); P.line(31, 26, 25, 29, INK); P.dot(33, 23, '#ffffff'); P.dot(34, 22, '#ffffff');
      P.stamp(52, 35, ['n.n', '...'], { n: '#8a4a34' });
      if (!mouth(P, mood, 44, 40)) { P.stamp(43, 40, ['k........k', '.kk....kk.', '...kkkk...'], { k: '#8a2f38' }); P.stamp(46, 43, ['llll'], { l: '#e8707a' }); }
      P.stamp(31, 36, ['pppp', 'pppp'], { p: '#ee8b7d' });
    },
    // the Jungle CEO: side-swept black hair, aviators, clean jaw, one-sided smile
    ceo(P, mood) {
      const hair = '#1b1929', mid = '#353761', shine = '#6d7ac0', skin = '#f3c29c', shadow = '#d29270';
      P.poly([[14, 22], [20, 8], [34, 4], [47, 8], [40, 16], [26, 26], [24, 43], [19, 41], [14, 33]], hair);          // back of the hair
      P.poly([[22, 18], [46, 14], [50, 24], [50, 34], [48, 41], [44, 47], [40, 50], [34, 49], [27, 44], [23, 36]], skin);
      P.line(27, 43, 34, 48, shadow); P.line(46, 36, 47, 38, shadow); P.line(44, 39, 46, 39, shadow);                  // jaw and nose
      P.oval(23, 32, 3, 5, skin, { shade: 1 }); P.line(22, 31, 24, 33, shadow); P.dot(23, 37, '#ffd45a'); P.dot(23, 38, '#f0a81c');
      P.poly([[15, 30], [13, 18], [18, 9], [27, 3], [39, 1], [49, 5], [55, 13], [55, 22], [52, 27], [50, 19], [46, 15], [44, 21], [38, 24], [40, 17], [33, 22], [27, 24], [29, 19], [26, 23], [27, 34], [25, 39], [22, 27], [19, 28], [19, 37]], hair);
      P.line(20, 14, 28, 7, mid); P.line(23, 13, 33, 6, shine); P.line(34, 6, 44, 5, shine); P.line(45, 6, 52, 12, mid); P.line(47, 10, 36, 19, mid); P.line(48, 12, 41, 19, shine); P.line(17, 19, 17, 27, mid); P.line(41, 10, 30, 19, mid);
      const d = mood === 'hurt' ? 5 : mood === 'ko' ? 7 : 0;
      if (d) eyes(P, mood, 35, 46, 27, '#3a2a5c');
      P.line(31, 23, 34, 22, hair); P.line(34, 22, 40, 22, hair); P.line(44, 22, 49, 22, hair);                        // brows
      P.poly([[29, 25 + d], [41, 25 + d], [41, 29 + d], [38, 33 + d], [33, 33 + d], [30, 30 + d]], '#15121f', { shade: 0 });
      P.poly([[43, 25 + d], [52, 25 + d], [51, 30 + d], [49, 32 + d], [45, 32 + d], [43, 29 + d]], '#15121f', { shade: 0 });
      P.line(29, 24 + d, 41, 24 + d, '#ffd45a'); P.line(41, 25 + d, 43, 25 + d, '#ffd45a'); P.line(43, 24 + d, 52, 24 + d, '#ffd45a'); P.line(29, 25 + d, 25, 30, '#c99a2e');
      P.line(31, 30 + d, 35, 26 + d, '#5b64b4'); P.line(33, 31 + d, 37, 27 + d, '#8f9ae8'); P.dot(38, 27 + d, '#ffffff'); P.line(45, 29 + d, 48, 26 + d, '#8f9ae8'); P.dot(49, 26 + d, '#ffffff');
      if (!mouth(P, mood, 37, 40)) { P.line(38, 43, 42, 44, '#8c3b3a'); P.line(42, 44, 46, 42, '#8c3b3a'); P.dot(47, 41, '#8c3b3a'); P.line(41, 43, 44, 43, '#ffffff'); P.line(41, 46, 43, 46, shadow); }
    },
    snow(P, mood) {
      P.oval(30, 31, 20, 19, '#eef4ff', { shade: 4 });
      P.poly([[10, 19], [46, 16], [33, 5], [15, 2], [4, 9]], '#d8313f'); P.poly([[10, 17], [47, 14], [48, 20], [11, 24]], '#f8f3e8'); P.oval(5, 11, 5, 5, '#f8f3e8');
      eyes(P, mood, 34, 45, 28, '#1d1020');
      P.line(29, 22, 36, 24, '#6b7390'); P.line(50, 21, 43, 24, '#6b7390');
      P.poly([[40, 32], [58, 36], [40, 39]], '#ff8c20'); P.line(45, 34, 46, 37, '#c85f08'); P.line(51, 35, 51, 37, '#c85f08');
      if (!mouth(P, mood, 37, 43)) [[33, 43], [37, 45], [41, 45], [45, 43]].forEach(([x, y]) => P.rect(x, y, 2, 2, '#2a2436'));
      P.oval(25, 38, 4, 2, '#ffb3c0', flat);
    },
    deer(P, mood) {
      [[18, -1], [36, 1]].forEach(([x, s]) => { P.limb(x, 18, x + 4 * s, 5, 2.4, 2, '#e8cf9a'); P.limb(x + 2 * s, 11, x + 10 * s, 6, 2, 1.4, '#e8cf9a'); P.limb(x + 4 * s, 5, x + 1 * s, 1, 2, 1.2, '#e8cf9a'); });
      P.limb(14, 24, 4, 17, 5, 2, '#a86f48'); P.line(12, 23, 6, 19, '#e8a9a0');
      P.oval(29, 30, 17, 18, '#a86f48', { shade: 4 });
      P.oval(41, 39, 13, 10, '#ecc9a0', { shade: 3 });
      P.oval(52, 35, 5, 4, '#ff3b3b'); P.rect(50, 33, 2, 2, '#ffd0d0');
      eyes(P, mood, 31, 43, 26, '#3a2010');
      P.line(26, 19, 35, 22, '#4a2a18'); P.line(26, 18, 35, 21, '#4a2a18'); P.line(48, 19, 40, 22, '#4a2a18'); P.line(48, 18, 40, 21, '#4a2a18');
      if (!mouth(P, mood, 41, 43)) P.line(38, 45, 49, 43, '#5a2a20');
    }
  };

  const heads = {};
  function head(id, mood) {
    if (mood !== 'hurt' && mood !== 'ko' && mood !== 'happy') mood = 'normal';
    const key = id + mood;
    if (!heads[key]) { const P = Painter(HW, HH); HEAD[id](P, mood); heads[key] = P.px; }
    return heads[key];
  }

  /* ---------- bodies ---------- */
  const LOOKS = {
    sth:  { sleeve: '#8ec6f0', top: '#a3d2f5', pants: '#3a4a7c', belt: '#c99a5b', glove: '#e8343f', cuff: '#f7f1e4', tall: 0 },
    snow: { sleeve: '#e6efff', top: '#eef5ff', pants: '#3f8f5a', belt: '#2b5f3d', glove: '#2f74d8', cuff: '#f7f1e4', tall: 2 },
    deer: { sleeve: '#a86f48', top: '#a86f48', pants: '#c81f3a', belt: '#f7f1e4', glove: '#2f9a55', cuff: '#f7f1e4', tall: 3 },
    ceo:  { sleeve: '#2c2842', top: '#f4f2ec', pants: '#4d5482', belt: '#f0bd3a', glove: '#8a47f0', cuff: '#f0bd3a', tall: 11 }
  };
  const shade = h => '#' + rgb(h).map(v => (v * .74 | 0).toString(16).padStart(2, '0')).join('');
  const P = Painter(SW, SH);

  function glove(L, x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    P.limb(...at(-10, 0), ...at(-6, 0), 5, 5.5, L.cuff);
    P.oval(x + c, y + s, 9, 8, L.glove);
    P.limb(...at(-2, 4), ...at(4, 5), 3.5, 3, L.glove);
    P.line(...at(-3, -5), ...at(-3, 2), shade(L.glove));
    P.rect(Math.round(x + 2), Math.round(y - 5), 3, 2, '#ffffff');
  }
  function arm(id, L, sx, sy, hx, hy, near) {
    const d = Math.hypot(hx - sx, hy - sy), bend = Math.max(0, 31 - d) * .3 + 5;
    const ex = (sx + hx) / 2 - bend * .5, ey = (sy + hy) / 2 + bend, c = near ? L.sleeve : shade(L.sleeve);
    P.limb(sx, sy, ex, ey, 6, 4.8, c); P.limb(ex, ey, hx, hy, 4.8, 4, c);
    if (id === 'sth') P.line(sx - 1, sy + 3, ex, ey + 2, '#5f98c8');
    if (id === 'ceo') P.line(sx, sy - 3, ex, ey - 2, '#a577ff');
    glove(L, hx, hy, Math.atan2(hy - ey, hx - ex) * .6);
  }

  function leg(id, L, hx, hy, fx, fy, near) {
    const kx = (hx + fx) / 2 + 4, ky = (hy + fy) / 2 - 1, c = near ? L.pants : shade(L.pants);
    P.limb(hx, hy, kx, ky, 7, 5.5, c);
    P.limb(kx, ky, fx, fy - 7, 5.5, 4.2, c);
    if (id === 'sth') {                       // jeans and beige fur boots
      P.line(hx - 2, hy + 2, kx - 2, ky, '#6478ae'); P.line(kx - 2, ky, fx - 2, fy - 10, '#6478ae');
      P.limb(fx - 1, fy - 9, fx, fy - 3, 5, 5, '#d0a674'); P.limb(fx, fy - 3, fx + 7, fy - 3, 3.6, 3.2, '#d0a674');
      P.line(fx - 5, fy, fx + 10, fy, '#5d3f26');
      [-4, 0, 4].forEach(o => P.oval(fx + o - 1, fy - 11, 3, 2.6, '#f6ecd6', { shade: 1 }));
      P.line(fx - 2, fy - 6, fx + 2, fy - 5, '#5d3f26'); P.dot(fx + 2, fy - 3, '#f6ecd6');
    } else if (id === 'deer') {
      P.poly([[fx - 5, fy - 7], [fx + 5, fy - 7], [fx + 9, fy], [fx - 6, fy]], '#4a372d');
      P.line(fx + 3, fy - 3, fx + 3, fy, INK); P.line(fx - 5, fy - 8, fx + 5, fy - 8, '#ecd3a0');
    } else {                                  // boots, or the CEO's sneakers
      const shoe = id === 'ceo' ? '#f7f5f0' : '#3d384c';
      P.limb(fx - 2, fy - 5, fx + 1, fy - 4, 4.6, 4.6, shoe); P.limb(fx, fy - 4, fx + 8, fy - 3, 4, 3.4, shoe);
      P.line(fx - 5, fy, fx + 11, fy, id === 'ceo' ? '#8a47f0' : '#17141f');
      P.line(fx + 1, fy - 7, fx + 4, fy - 5, '#8a86a0');
      if (id === 'ceo') { P.line(fx - 4, fy - 4, fx + 3, fy - 2, '#8a47f0'); P.rect(Math.round(fx - 4), Math.round(fy - 7), 2, 2, '#f0bd3a'); }
    }
    if (id === 'ceo') {                       // cargo pocket and purple stripe
      P.line(hx - 3, hy + 1, kx - 3, ky, '#a577ff'); P.line(kx - 3, ky, fx - 2, fy - 10, '#a577ff');
      P.poly([[kx - 1, ky - 8], [kx + 4, ky - 7], [kx + 4, ky - 2], [kx - 1, ky - 3]], '#474e78', { shade: 1 });
      P.line(kx - 1, ky - 7, kx + 4, ky - 6, '#f0bd3a');
    }
  }

  function torso(id, L, cx, cy, hx, hy) {
    if (id === 'sth') {
      P.limb(cx, cy, hx, hy - 4, 11, 8.5, L.top);
      P.line(cx + 3, cy - 3, hx + 2, hy - 4, '#4f86b8'); [0, 4, 8].forEach(d => P.dot(cx + 4, cy + d, '#ffffff'));
      P.line(cx - 8, cy + 7, cx - 3, cy + 9, '#4f86b8'); P.line(cx + 6, cy + 9, cx + 10, cy + 6, '#4f86b8');
      P.rect(Math.round(hx - 9), Math.round(hy - 3), 18, 3, L.belt); P.rect(Math.round(hx + 1), Math.round(hy - 3), 4, 3, '#ffe08a');
      [[-9, -8], [-4, -10], [1, -10], [6, -9]].forEach(([x, y]) => P.oval(cx + x, cy + y, 4, 3.6, '#f6ecd6', { shade: 1 }));
    } else if (id === 'ceo') {
      P.limb(cx, cy, hx, hy - 4, 11.5, 9, L.top);
      P.stamp(Math.round(cx - 4), Math.round(cy - 1), ['ppp.pp..p.p.p', 'p...p.p.p.p.p', 'p...pp..p..p.', 'p...p.p.p.p.p', 'ppp.p.p.p.p.p'], { p: '#5b2bb8' });
      P.poly([[cx - 13, cy - 9], [cx - 4, cy - 10], [cx - 6, cy + 1], [hx - 4, hy - 1], [hx - 11, hy]], L.sleeve);
      P.poly([[cx + 7, cy - 10], [cx + 14, cy - 6], [hx + 10, hy - 1], [hx + 8, hy - 1], [cx + 11, cy]], L.sleeve);
      P.line(cx - 4, cy - 9, cx - 6, cy + 1, '#a577ff'); P.line(cx + 8, cy - 9, cx + 12, cy, '#a577ff');
      P.line(cx - 2, cy - 8, cx + 2, cy - 4, '#e6e9f8'); P.line(cx + 2, cy - 4, cx + 7, cy - 8, '#e6e9f8'); P.rect(Math.round(cx + 1), Math.round(cy - 4), 3, 3, '#f0bd3a');
      P.rect(Math.round(hx - 9), Math.round(hy - 3), 19, 4, '#14111f'); P.rect(Math.round(hx), Math.round(hy - 3), 5, 4, L.belt);
      P.poly([[cx - 11, cy - 8], [cx - 9, cy - 17], [cx - 2, cy - 9]], '#2c2842', { shade: 1 }); P.poly([[cx + 6, cy - 9], [cx + 13, cy - 16], [cx + 13, cy - 7]], '#2c2842', { shade: 1 });
      P.line(cx - 9, cy - 16, cx - 3, cy - 9, '#a577ff'); P.line(cx + 12, cy - 15, cx + 7, cy - 9, '#a577ff');
    } else if (id === 'snow') {
      P.oval((cx + hx) / 2, (cy + hy) / 2 - 1, 16, 17, L.top, { shade: 4 });
      [-3, 4, 11].forEach(d => { P.oval(cx + 6, cy + d, 2, 2, '#2a2436'); P.dot(cx + 5, cy + d - 1, '#ffffff'); });
      P.rect(Math.round(hx - 11), Math.round(hy - 2), 23, 3, L.pants);
    } else {
      P.limb(cx, cy, hx, hy - 4, 12, 9, L.top);
      P.oval(cx + 4, cy + 4, 6, 12, '#ecc9a0', flat);
      P.line(cx - 7, cy - 2, cx - 4, cy, '#7d5436'); P.line(cx - 8, cy + 5, cx - 5, cy + 7, '#7d5436');
      P.rect(Math.round(hx - 9), Math.round(hy - 3), 19, 4, L.pants); P.rect(Math.round(hx - 9), Math.round(hy - 3), 19, 1, L.belt);
    }
  }

  // her tail and his long coat go behind everything
  function behind(id, cx, cy, hx, hy, t, flare) {
    if (id === 'ceo') {
      const w = Math.sin(t * 3.2) * 2, f = flare * .55;
      P.poly([[cx - 10, cy - 8], [cx + 2, cy - 5], [hx - 1, hy + 3], [hx - 9 - f, hy + 30 + w], [hx - 16 - f, hy + 22 - w], [hx - 23 - f, hy + 28 + w], [cx - 18 - f * .5, cy + 12]], '#211d35', { shade: 3 });
      P.poly([[hx - 2, hy + 4], [hx - 9 - f, hy + 28 + w], [hx - 13 - f, hy + 21], [hx - 6, hy + 3]], '#8a47f0', { shade: 1 });
    } else if (id === 'sth') {
      const w = Math.sin(t * 4) * 2.5;
      const pts = [[hx - 6, hy - 2], [hx - 18, hy + 4], [hx - 28, hy - 2 + w * .4], [hx - 32, hy - 13 + w], [hx - 27, hy - 20 + w], [hx - 20, hy - 17 + w], [hx - 23, hy - 13 + w]];
      for (let i = 0; i < pts.length - 1; i++) P.limb(...pts[i], ...pts[i + 1], 3.6 - i * .25, 3.3 - i * .25, '#9a5c36', { shade: 1 });
    }
  }

  function blit(src, x0, y0) {
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
      const v = src[y * HW + x], X = x0 + x, Y = y0 + y;
      if (v && X >= 0 && Y >= 0 && X < SW && Y < SH) P.px[Y * SW + X] = v;
    }
  }

  /* pose values arrive in the game's units, which are two to a sprite pixel */
  function draw(id, o, t, hurtBadly, out, flash) {
    const L = LOOKS[id]; P.px.fill(0);
    const lean = o.lean / 2, bob = Math.round(o.bob / 2), lift = o.lift / 2, tall = L.tall;
    const hipX = CX + lean * .35, hipY = BASE - 30 - tall + bob;
    const cx = CX + lean, cy = BASE - 48 - tall + bob;
    const chinX = Math.round(CX + lean * 1.3 + 3), chinY = Math.round(BASE - 60 - tall + bob + o.tilt * 4);
    const glx = a => CX + a[0] / 2, gly = a => BASE + a[1] / 2 - tall * .7 + bob * .5;
    behind(id, cx, cy, hipX, hipY, t, Math.max(0, lean) + lift);
    arm(id, L, cx - 7, cy - 1, glx(o.back), gly(o.back), false);
    leg(id, L, hipX - 5, hipY, CX + o.feet[0] / 2, BASE - lift, false);
    leg(id, L, hipX + 5, hipY, CX + o.feet[1] / 2, BASE - lift * .3, true);
    torso(id, L, cx, cy, hipX, hipY);
    if (id === 'snow') { P.limb(cx - 10, chinY + 2, cx + 12, chinY + 2, 3.5, 3.5, '#2e8b47'); P.limb(cx - 8, chinY + 3, cx - 15 - Math.sin(t * 5) * 2, chinY + 16, 3.5, 3, '#2e8b47'); }
    if (id === 'deer') { P.limb(cx - 8, chinY + 2, cx + 10, chinY + 2, 2.5, 2.5, '#2e8b47'); P.oval(cx + 3, chinY + 6, 3, 3, '#f0bd3a', { shade: 1 }); }
    blit(head(id, o.mood), chinX - CHIN[0], chinY - CHIN[1] + 3);
    if (hurtBadly && id !== 'ceo') { P.rect(chinX + 9, chinY - 14, 8, 4, '#f2d6ae'); P.rect(chinX + 12, chinY - 14, 2, 4, '#c99a70'); }
    arm(id, L, cx + 4, cy + 1, glx(o.front), gly(o.front), true);
    if (flash) for (let i = 0; i < P.px.length; i++) { const v = P.px[i]; if (v) P.px[i] = ((v >>> 1) & 0x7f7f7f) + 0xff808080 >>> 0; }
    new Uint32Array(out.data.buffer).set(P.px);
  }

  /* a centred, square portrait of a head on a sunburst */
  const BURST = { mystery: ['#3a2f5e', '#251d40'], sth: ['#4a86b8', '#2f5f8f'], ceo: ['#7c46c4', '#44227c'], snow: ['#3f8f6a', '#2a6b50'], deer: ['#c2495a', '#9c2f44'] };
  function mystery() {
    const q = Painter(HW, HH);
    q.oval(30, 30, 19, 21, '#171230', { shade: 0 }); q.poly([[8, 57], [16, 46], [44, 46], [52, 57]], '#171230', { shade: 0 });
    q.stamp(25, 20, ['.yyyyyyyy.', 'yyyyyyyyyy', 'yyy....yyy', 'yyy....yyy', '......yyy.', '.....yyy..', '....yyy...', '....yyy...', '..........', '....yyy...', '....yyy...'], { y: '#ffd45a' });
    return q.px;
  }
  function portrait(id) {
    const src = id === 'mystery' ? mystery() : head(id, 'normal');
    let x0 = HW, y0 = HH, x1 = 0, y1 = 0;
    for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) if (src[y * HW + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const N = 68, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), px = new Uint32Array(img.data.buffer);
    const [a, b] = BURST[id].map(h => tones(h).base);
    const ox = Math.floor((N - (x1 - x0 + 1)) / 2) - x0, oy = Math.floor((N - (y1 - y0 + 1)) / 2) - y0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const sx = x - ox, sy = y - oy;
      const v = sx >= 0 && sy >= 0 && sx < HW && sy < HH ? src[sy * HW + sx] : 0;
      px[y * N + x] = v || (Math.floor((Math.atan2(y - N / 2, x - N / 2) + Math.PI) / (Math.PI / 8)) % 2 ? a : b);
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  window.BoxArt = { SW, SH, CX, BASE, draw, portrait };
})();
