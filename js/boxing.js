/* Christmas Fight Night. A pixel boxing game: three bosses, the last of whom
   cannot be beaten. Bodies are painted here pixel by pixel; her face and the
   Jungle CEO's are pixel sprites made from their own art (assets/box). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('ring'), ctx = canvas.getContext('2d');
  const H = 400, FLOOR = 342;
  let W = 800;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };

  /* ---------- head sprites: [chin x, chin y] ---------- */
  const HEADS = { sth: [33, 72], 'sth-happy': [49, 66], 'sth-hurt': [51, 73], 'sth-ko': [31, 71], ceo: [38, 81] };
  const IMG = {};
  Object.keys(HEADS).forEach(k => { IMG[k] = new Image(); IMG[k].src = 'assets/box/' + k + '.png?v=6'; });

  /* ---------- pixel painter ---------- */
  const SW = 320, SH = 300, CX = 140, BASE = 290;
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;
  const cache = {};
  function tones(hex) {
    if (cache[hex]) return cache[hex];
    const [r, g, b] = rgb(hex);
    return (cache[hex] = {
      base: pack(r, g, b),
      lit: pack(Math.min(255, r * 1.14 + 22), Math.min(255, g * 1.14 + 22), Math.min(255, b * 1.14 + 24)),
      dark: pack(r * .68 | 0, g * .64 | 0, b * .74 | 0),
      line: pack(r * .24 | 0, g * .18 | 0, b * .3 + 8 | 0)
    });
  }

  function Painter() {
    const layer = mkCanvas(SW, SH), data = layer.g.createImageData(SW, SH), px = new Uint32Array(data.data.buffer);
    const mask = new Uint8Array(SW * SH);
    function shape(test, x0, y0, x1, y1, color, opt) {
      opt = opt || {};
      x0 = clamp(Math.floor(x0) - 3, 0, SW - 1); y0 = clamp(Math.floor(y0) - 3, 0, SH - 1);
      x1 = clamp(Math.ceil(x1) + 3, 0, SW - 1); y1 = clamp(Math.ceil(y1) + 3, 0, SH - 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) mask[y * SW + x] = test(x, y) ? 1 : 0;
      const c = tones(color), has = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && mask[y * SW + x];
      const s = opt.shade === undefined ? 4 : opt.shade, line = opt.line !== false;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SW + x;
        if (mask[i]) px[i] = !s ? c.base : !has(x + s, y + s) ? c.dark : !has(x - 2, y - 3) ? c.lit : c.base;
        else if (line && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1) || has(x - 2, y) || has(x + 2, y) || has(x, y - 2) || has(x, y + 2))) px[i] = c.line;
      }
    }
    return {
      clear() { px.fill(0); },
      flush(g) { layer.g.putImageData(data, 0, 0); g.drawImage(layer.c, 0, 0); px.fill(0); },
      oval(cx, cy, rx, ry, color, opt) {
        shape((x, y) => ((x - cx) / (rx + .4)) ** 2 + ((y - cy) / (ry + .4)) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry, color, opt);
      },
      // tapered capsule from a (radius r1) to b (radius r2)
      limb(ax, ay, bx, by, r1, r2, color, opt) {
        const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, m = Math.max(r1, r2);
        shape((x, y) => {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len, 0, 1), r = r1 + (r2 - r1) * t;
          return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= r * r;
        }, Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, color, opt);
      },
      poly(pts, color, opt) {
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        shape((x, y) => {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
          }
          return inside;
        }, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), color, opt);
      },
      line(ax, ay, bx, by, w, color) { this.limb(ax, ay, bx, by, w / 2, w / 2, color, { shade: 0, line: false }); },
      rect(x, y, w, h, color) { this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, { shade: 0, line: false }); }
    };
  }
  const P = Painter();
  const flat = { shade: 0, line: false };

  /* ---------- outfits ---------- */
  const LOOKS = {
    sth:  { fur: '#8f5a38', skin: '#c98d66', sleeve: '#8cc4ee', top: '#9fd0f4', pants: '#34436e', belt: '#c99a5b', glove: '#e2323e', cuff: '#f6f0e4', shoe: '#caa06d', sole: '#6d4a2c', big: 1, chest: 21 },
    snow: { fur: '#eef5ff', skin: '#eef5ff', sleeve: '#e6efff', top: '#eef5ff', pants: '#3f8f5a', belt: '#2b5f3d', glove: '#2f74d8', cuff: '#f6f0e4', shoe: '#383447', sole: '#17141f', big: 1.02, chest: 29 },
    deer: { fur: '#a0704a', skin: '#a0704a', sleeve: '#a0704a', top: '#a0704a', pants: '#c01e38', belt: '#f6f0e4', glove: '#2f9a55', cuff: '#f6f0e4', shoe: '#41312a', sole: '#1d1512', big: 1.05, chest: 24 },
    ceo:  { fur: '#d99a78', skin: '#d99a78', sleeve: '#2a2638', top: '#f2f0ea', pants: '#545a82', belt: '#e8b73c', glove: '#7b3fe4', cuff: '#e8b73c', shoe: '#f2f0ea', sole: '#7b3fe4', big: 1.12, chest: 24 }
  };

  const GLYPH = { C: '111100100100111', R: '110101110101101', I: '111010010010111', X: '101101010101101' };
  function lettering(x, y, word, color) {
    [...word].forEach((ch, k) => [...GLYPH[ch]].forEach((bit, i) => { if (bit === '1') P.rect(x + k * 8 + (i % 3) * 2, y + (i / 3 | 0) * 2, 2, 2, color); }));
  }

  function glove(L, hx, hy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle), at = (u, v) => [hx + u * c - v * s, hy + u * s + v * c];
    P.limb(...at(-17, 0), ...at(-8, 0), 10, 11, L.cuff);
    P.oval(...at(3, 0), 18, 16, L.glove);
    P.limb(...at(-4, 8), ...at(9, 9), 7, 6, L.glove);                // thumb
    P.line(...at(-6, -9), ...at(-6, 9), 2, '#00000055');
    P.oval(...at(5, -8), 6, 3, '#ffffff', flat);
    P.line(...at(-14, -5), ...at(-14, 5), 2, '#00000040');
  }

  function arm(L, sx, sy, hx, hy, near) {
    const d = Math.hypot(hx - sx, hy - sy), bend = Math.max(0, 62 - d) * .45 + 6;
    const ex = (sx + hx) / 2 - bend * .55, ey = (sy + hy) / 2 + bend;
    const sleeve = near ? L.sleeve : shadeHex(L.sleeve);
    P.limb(sx, sy, ex, ey, 12, 9, sleeve);
    P.limb(ex, ey, hx, hy, 9, 8, sleeve);
    if (L === LOOKS.sth) { P.line(sx - 3, sy + 7, ex, ey + 4, 2, '#5f98c6'); P.oval(ex + (hx - ex) * .55, ey + (hy - ey) * .55, 7, 7, '#f0e4ca'); }
    if (L === LOOKS.ceo) { P.line(sx, sy - 6, ex, ey - 3, 3, '#8d58ee'); P.oval(ex + (hx - ex) * .55, ey + (hy - ey) * .55, 7, 7, '#e8b73c'); }
    glove(L, hx, hy, Math.atan2(hy - ey, hx - ex) * .6);
  }
  const shadeHex = hex => '#' + rgb(hex).map(v => (v * .72 | 0).toString(16).padStart(2, '0')).join('');

  function leg(id, L, hx, hy, fx, fy, near) {
    const kx = (hx + fx) / 2 + 9, ky = (hy + fy) / 2 - 2;
    const pants = near ? L.pants : shadeHex(L.pants);
    P.limb(hx, hy, kx, ky, 14, 11, pants);
    P.limb(kx, ky, fx, fy - 12, 11, 8.5, pants);
    if (id === 'sth') {                    // jeans seam and fur boots
      P.line(hx - 4, hy + 4, kx - 4, ky, 2, '#5f72a8');
      P.line(kx - 4, ky, fx - 3, fy - 18, 2, '#5f72a8');
      P.limb(fx - 1, fy - 20, fx, fy - 7, 10, 10, L.shoe);
      P.limb(fx, fy - 7, fx + 13, fy - 6, 8, 7, L.shoe);
      P.line(fx - 9, fy - 1, fx + 19, fy - 1, 3, L.sole);
      [-8, -2, 4, 9].forEach((o, i) => P.oval(fx + o - 1, fy - 22 + (i % 2), 5, 5, '#f3e7cf', { shade: 2 }));
      P.line(fx - 4, fy - 13, fx + 4, fy - 10, 2, L.sole);
    } else if (id === 'deer') {            // hooves
      P.poly([[fx - 9, fy - 14], [fx + 11, fy - 14], [fx + 18, fy], [fx - 11, fy]], L.shoe);
      P.line(fx + 5, fy - 7, fx + 7, fy - 1, 2, '#000000');
      P.line(fx - 9, fy - 15, fx + 10, fy - 15, 4, '#e8cf9a');
    } else {                               // sneakers and boots
      P.limb(fx - 3, fy - 10, fx + 2, fy - 8, 9, 9, L.shoe);
      P.limb(fx, fy - 8, fx + 15, fy - 6, 8, 7, L.shoe);
      P.line(fx - 10, fy - 2, fx + 20, fy - 2, 4, L.sole);
      P.line(fx + 2, fy - 13, fx + 9, fy - 10, 2, '#8a86a0');
      P.line(fx - 1, fy - 10, fx + 6, fy - 7, 2, '#8a86a0');
      if (id === 'ceo') { P.line(fx - 8, fy - 9, fx + 4, fy - 4, 3, '#7b3fe4'); P.oval(fx - 6, fy - 12, 3, 3, '#e8b73c', flat); }
    }
    if (id === 'ceo') {                    // cargo pocket and side stripe
      P.line(hx - 6, hy + 2, kx - 5, ky, 3, '#8d58ee');
      P.line(kx - 5, ky, fx - 4, fy - 20, 3, '#8d58ee');
      P.poly([[kx - 2, ky - 17], [kx + 9, ky - 15], [kx + 8, ky - 3], [kx - 3, ky - 5]], '#444a70', { shade: 2 });
      P.line(kx - 2, ky - 13, kx + 9, ky - 11, 2, '#e8b73c');
    }
  }

  function torso(id, L, cx, cy, hx, hy, t) {
    const w = L.chest;
    if (id === 'sth') {
      P.limb(cx, cy, hx, hy - 8, w, 17, L.top);
      P.line(cx + 7, cy - 6, hx + 5, hy - 6, 2, '#5f98c6');                       // zip
      [0, 8, 16].forEach(d => P.rect(cx + 5, cy + d, 4, 2, '#f6f0e4'));
      P.line(cx - 14, cy + 14, cx - 5, cy + 18, 2, '#5f98c6'); P.line(cx + 12, cy + 18, cx + 20, cy + 13, 2, '#5f98c6');
      P.line(hx - 17, hy - 3, hx + 17, hy - 3, 7, L.belt); P.rect(hx + 3, hy - 6, 7, 6, '#ffe08a');
      [[-18, -15], [-10, -19], [-1, -20], [8, -19], [16, -15]].forEach(([ox, oy]) => P.oval(cx + ox, cy + oy, 8, 7, '#f3e7cf', { shade: 3 }));
    } else if (id === 'ceo') {
      P.limb(cx, cy, hx, hy - 8, w, 18, L.top);
      lettering(cx - 6, cy - 2, 'CRIX', '#5b2bb8');
      P.poly([[cx - 25, cy - 18], [cx - 6, cy - 20], [cx - 10, cy + 2], [hx - 7, hy - 3], [hx - 22, hy - 2]], L.sleeve);
      P.poly([[cx + 14, cy - 20], [cx + 27, cy - 12], [hx + 20, hy - 3], [hx + 12, hy - 3], [cx + 24, cy]], L.sleeve);
      P.line(cx - 8, cy - 18, cx - 12, cy + 2, 4, '#8d58ee'); P.line(cx + 16, cy - 19, cx + 25, cy, 4, '#8d58ee');
      P.line(cx - 4, cy - 17, cx + 4, cy - 7, 2, '#cfd6ee'); P.line(cx + 4, cy - 7, cx + 13, cy - 17, 2, '#cfd6ee'); P.oval(cx + 4, cy - 6, 3, 3, '#e8b73c', flat);
      P.line(hx - 18, hy - 3, hx + 18, hy - 3, 6, '#0f0d18'); P.rect(hx - 1, hy - 7, 10, 8, L.belt);
      P.oval(cx - 22, cy - 15, 10, 6, '#e8b73c', { shade: 3 });
    } else if (id === 'snow') {
      P.oval((cx + hx) / 2, (cy + hy) / 2 - 2, 31, 34, L.top, { shade: 7 });
      [-8, 8, 23].forEach(d => { P.oval(cx + 11, cy + d, 4, 4, '#2a2436'); P.rect(cx + 9, cy + d - 2, 2, 2, '#ffffff'); });
      P.line(hx - 22, hy - 2, hx + 22, hy - 2, 7, L.pants);
    } else {
      P.limb(cx, cy, hx, hy - 8, w, 18, L.top);
      P.oval(cx + 8, cy + 8, 12, 24, '#e6c49c', flat);
      [[-12, -4], [-16, 10], [-9, 22]].forEach(([ox, oy]) => P.line(cx + ox, cy + oy, cx + ox + 5, cy + oy + 4, 2, '#7d5436'));
      P.line(hx - 18, hy - 3, hx + 18, hy - 3, 8, L.pants); P.line(hx - 18, hy - 6, hx + 18, hy - 6, 3, L.belt);
    }
  }

  // the CEO's long coat and her tail, behind everything else
  function behind(id, cx, cy, hx, hy, t, flare) {
    if (id === 'ceo') {
      const w = Math.sin(t * 3.2) * 4, f = flare * 1.1;
      P.poly([[cx - 20, cy - 16], [cx + 4, cy - 10], [hx - 2, hy + 6], [hx - 18 - f, hy + 56 + w], [hx - 34 - f, hy + 42 - w], [hx - 44 - f, hy + 52 + w], [cx - 34 - f * .5, cy + 24]], '#1b1828', { shade: 6 });
      P.poly([[hx - 4, hy + 8], [hx - 19 - f, hy + 52 + w], [hx - 25 - f, hy + 40], [hx - 12, hy + 6]], '#7b3fe4', { shade: 3 });
    } else if (id === 'sth') {
      const w = Math.sin(t * 4) * 5;
      const pts = [[hx - 12, hy - 4], [hx - 34, hy + 6], [hx - 54, hy - 4 + w * .4], [hx - 62, hy - 26 + w], [hx - 52, hy - 40 + w], [hx - 40, hy - 34 + w], [hx - 44, hy - 26 + w]];
      for (let i = 0; i < pts.length - 1; i++) P.limb(...pts[i], ...pts[i + 1], 7 - i * .5, 6.5 - i * .5, '#8f5a38', { shade: 3 });
    }
  }

  /* procedural heads for the first two bosses; (x, y) is the middle */
  function beastHead(id, x, y, mood) {
    const dead = mood === 'ko', ouch = mood === 'hurt' || dead, joy = mood === 'happy';
    const eye = (ex, ey) => {
      if (dead) { P.line(ex - 5, ey - 5, ex + 5, ey + 5, 3, '#1b1024'); P.line(ex - 5, ey + 5, ex + 5, ey - 5, 3, '#1b1024'); }
      else if (ouch) { P.line(ex - 5, ey - 4, ex + 3, ey, 3, '#1b1024'); P.line(ex - 5, ey + 4, ex + 3, ey, 3, '#1b1024'); }
      else if (joy) { P.line(ex - 5, ey + 2, ex, ey - 3, 3, '#1b1024'); P.line(ex, ey - 3, ex + 5, ey + 2, 3, '#1b1024'); }
      else { P.oval(ex, ey, 6, 7, '#ffffff', { shade: 2 }); P.oval(ex + 2, ey + 1, 3, 4, '#1b1024', flat); P.rect(ex + 2, ey - 2, 2, 2, '#ffffff'); }
    };
    if (id === 'snow') {
      P.oval(x, y, 33, 32, '#eef5ff', { shade: 8 });
      P.poly([[x - 30, y - 20], [x + 24, y - 24], [x + 4, y - 46], [x - 24, y - 52], [x - 40, y - 40]], '#d0303c');
      P.line(x - 30, y - 22, x + 24, y - 27, 11, '#f6f0e4');
      P.oval(x - 40, y - 37, 8, 8, '#f6f0e4');
      eye(x + 5, y - 8); eye(x + 23, y - 9);
      P.line(x, y - 19, x + 11, y - 17, 3, '#6b7390'); P.line(x + 30, y - 20, x + 19, y - 17, 3, '#6b7390');
      P.poly([[x + 17, y - 1], [x + 49, y + 6], [x + 17, y + 10]], '#ff8c20');
      P.line(x + 24, y + 2, x + 26, y + 8, 2, '#c85f08'); P.line(x + 33, y + 4, x + 34, y + 7, 2, '#c85f08');
      if (ouch) P.oval(x + 15, y + 19, 6, 6, '#3a2234');
      else [[2, 16], [9, 20], [17, 21], [25, 18]].forEach(([a, b]) => P.oval(x + a, y + b, 3, 3, '#2a2436', flat));
      P.oval(x - 4, y + 10, 6, 4, '#ffb3c0', flat);
    } else {
      [[-17, -1], [9, 1]].forEach(([ox, s]) => {
        P.limb(x + ox, y - 22, x + ox - 9 * -s, y - 48, 4.5, 3.5, '#e8cf9a');
        P.limb(x + ox - 5 * -s, y - 36, x + ox - 21 * -s, y - 46, 3.5, 2.5, '#e8cf9a');
        P.limb(x + ox - 9 * -s, y - 46, x + ox - 3 * -s, y - 60, 3.5, 2, '#e8cf9a');
      });
      P.limb(x - 24, y - 8, x - 42, y - 18, 8, 4, '#a0704a'); P.line(x - 28, y - 10, x - 38, y - 16, 5, '#e8a9a0');
      P.oval(x - 2, y, 29, 28, '#a0704a', { shade: 7 });
      P.oval(x + 20, y + 13, 21, 16, '#e6c49c', { shade: 5 });
      P.oval(x + 39, y + 6, 8, 7, '#ff3b3b', { shade: 3 }); P.rect(x + 36, y + 2, 4, 3, '#ffd0d0');
      eye(x + 3, y - 7); eye(x + 21, y - 7);
      P.line(x - 5, y - 20, x + 9, y - 14, 4, '#4a2a18'); P.line(x + 31, y - 20, x + 17, y - 14, 4, '#4a2a18');
      if (ouch) P.oval(x + 24, y + 22, 6, 5, '#5a1f28'); else P.line(x + 15, y + 23, x + 33, y + 20, 3, '#5a2a20');
    }
  }

  /* ---------- poses (distances from the middle of the feet) ---------- */
  const base = () => ({ lean: 0, bob: 0, lift: 0, front: [52, -74], back: [40, -86], feet: [-26, 22], tilt: 0, mood: 'normal' });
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
    cool:     Q({ lean: -4, front: [40, -66], back: [-26, -62], tilt: -.07 }),
    dizzy:    Q({ lean: 6, bob: 8, front: [32, -46], back: [-22, -44], mood: 'hurt' }),
    charge:   Q({ lean: 42, bob: 16, front: [20, -54], back: [-30, -60], tilt: .3 }),
    throwW:   Q({ lean: -16, back: [-40, -150], tilt: -.1 })
  };

  /* draws one fighter into its own canvas */
  function drawFighter(f, o, t) {
    const id = f.id, L = LOOKS[id], g = f.s.g;
    g.clearRect(0, 0, SW, SH); P.clear();
    const hipX = CX + o.lean * .35, hipY = BASE - 56 + o.bob;
    const cx = CX + o.lean, cy = BASE - 94 + o.bob;
    const chinX = CX + o.lean * 1.35 + 8, chinY = BASE - 122 + o.bob * 1.15;
    const fx = i => CX + o.feet[i], fy = i => BASE - (i === 0 ? o.lift : o.lift * .3);
    behind(id, cx, cy, hipX, hipY, t, Math.max(0, o.lean) + o.lift);
    arm(L, cx - 8, cy - 8, CX + o.back[0], BASE + o.back[1] + o.bob * .4, false);
    leg(id, L, hipX - 10, hipY, fx(0), fy(0), false);
    leg(id, L, hipX + 10, hipY, fx(1), fy(1), true);
    torso(id, L, cx, cy, hipX, hipY, t);
    if (id === 'snow') { P.line(cx - 20, chinY + 4, cx + 26, chinY + 4, 12, '#2e8b47'); P.limb(cx - 16, chinY + 6, cx - 30 - Math.sin(t * 5) * 3, chinY + 32, 7, 6, '#2e8b47'); }
    if (id === 'deer') { P.line(cx - 16, chinY + 4, cx + 22, chinY + 4, 8, '#2e8b47'); P.oval(cx + 6, chinY + 11, 6, 6, '#e8b73c', { shade: 2 }); }
    P.flush(g);

    // head
    const hx = chinX, hy = chinY - 30;
    g.save();
    g.translate(Math.round(chinX), Math.round(chinY)); g.rotate(o.tilt); g.translate(-Math.round(chinX), -Math.round(chinY));
    if (id === 'sth' || id === 'ceo') {
      const key = id === 'ceo' ? 'ceo' : o.mood === 'ko' ? 'sth-ko' : o.mood === 'hurt' ? 'sth-hurt' : o.mood === 'happy' ? 'sth-happy' : 'sth';
      const im = IMG[key], a = HEADS[key];
      if (im.complete && im.naturalWidth) {
        g.translate(Math.round(chinX), Math.round(chinY + 8));
        if (id === 'ceo') g.scale(-1, 1);                       // he looks at her
        g.drawImage(im, -a[0], -a[1]);
      }
    } else { beastHead(id, chinX, chinY - 28, o.mood); P.flush(g); }
    g.restore();

    // battle damage
    if (f.hp !== undefined && f.max && f.hp / f.max < .45 && id !== 'ceo') {
      P.line(hx + 14, hy - 4, hx + 28, hy + 4, 7, '#f0d2a8'); P.rect(hx + 19, hy - 2, 4, 4, '#c99a70');
    }
    arm(L, cx + 8, cy + 6, CX + o.front[0], BASE + o.front[1] + o.bob * .4, true);
    P.flush(g);
  }

  /* ---------- the bosses ---------- */
  const BOSSES = [
    { id: 'snow', name: 'SLEEPY SNOWMAN', hp: 290, dmg: 10, wait: [.8, 1.4],  warn: .72, block: .14,  speed: 56,  chain: .15, chainMax: 2, special: 'ball',   every: [6, 9],   hook: .3,  title: 'ROUND 1', text: 'He has been standing outside all December and would like a nap. He still throws snowballs.' },
    { id: 'deer', name: 'GRUMPY REINDEER', hp: 380, dmg: 9,  wait: [.7, 1.3],  warn: .6,  block: .22,  speed: 78,  chain: .45, chainMax: 2, special: 'charge', every: [6, 8],   hook: .45, title: 'ROUND 2', text: 'Santa gave the lead sleigh spot to someone else. He is not taking it well.' },
    { id: 'ceo',  name: 'JUNGLE CEO',      hp: 420, dmg: 11, wait: [.5, 1.0],  warn: .52, block: .3,  speed: 100, chain: .65, chainMax: 3, special: 'salary', every: [5, 7.5], hook: .5,  title: 'FINAL ROUND', text: 'Owner of the jungle. Undefeated. Very handsome. Do not say he was not fair.' }
  ];
  const ATTACK = {
    jab:    { wind: .08, hit: .09, rest: .14, dmg: 7,  cost: 7,  reach: 136, a: 'jabWind',   b: 'jabHit' },
    hook:   { wind: .2,  hit: .11, rest: .25, dmg: 15, cost: 16, reach: 142, a: 'hookWind',  b: 'hookHit' },
    upper:  { wind: .26, hit: .11, rest: .34, dmg: 19, cost: 24, reach: 124, a: 'upWind',    b: 'upHit' },
    super:  { wind: .42, hit: .18, rest: .36, dmg: 44, cost: 0,  reach: 180, a: 'superWind', b: 'superHit' },
    charge: { wind: 0,   hit: .5,  rest: .6,  dmg: 0,  cost: 0,  reach: 110, a: 'charge',    b: 'charge' },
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
  const me = { id: 'sth', dir: 1, s: mkCanvas(SW, SH) }, foe = { id: 'snow', dir: -1, s: mkCanvas(SW, SH) };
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

  const lane = () => [W * .5 - 110, W * .5 + 110];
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

  /* portraits: the two faces are images, the first two bosses are painted once */
  const PORTRAITS = { sth: 'assets/box/p-sth.png?v=6', ceo: 'assets/box/p-ceo.png?v=6' };
  function portraitFor(id) {
    if (PORTRAITS[id]) return PORTRAITS[id];
    const tmp = mkCanvas(SW, SH); P.clear(); beastHead(id, 150, 120, 'normal'); P.flush(tmp.g);
    const d = tmp.g.getImageData(0, 0, SW, SH).data;
    let x0 = SW, y0 = SH, x1 = 0, y1 = 0;
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (d[(y * SW + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const N = 144, v = mkCanvas(N, N), g = v.g;
    const [c1, c2] = id === 'snow' ? ['#3f8f6a', '#2a6b50'] : ['#c2495a', '#9c2f44'];
    g.fillStyle = c2; g.fillRect(0, 0, N, N); g.fillStyle = c1;
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; g.beginPath(); g.moveTo(N / 2, N / 2); g.lineTo(N / 2 + 160 * Math.cos(a), N / 2 + 160 * Math.sin(a)); g.lineTo(N / 2 + 160 * Math.cos(a + .2), N / 2 + 160 * Math.sin(a + .2)); g.fill(); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(1.4, (N - 14) / Math.max(w, h));
    g.drawImage(tmp.c, x0, y0, w, h, Math.round((N - w * s) / 2), Math.round((N - h * s) / 2), Math.round(w * s), Math.round(h * s));
    return (PORTRAITS[id] = v.c.toDataURL());
  }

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
    if (mode !== 'fight' || me.state === 'hurt' || me.state === 'down' || me.state === 'dizzy') return;
    const busy = me.state === 'attack' || me.state === 'dodge';
    if (k === 'jab' || k === 'hook' || k === 'upper') {
      // a punch pressed near the end of another is remembered, so combos flow
      if (busy) { if (me.state === 'attack' && me.t > ATTACK[me.atk].wind) me.queued = k; return; }
      if (me.st < ATTACK[k].cost * .6) { shout('BREATHE!', 500); return; }
      attack(me, k);
    } else if (k === 'dodge' && me.state !== 'dodge' && me.st >= 10 && !(me.state === 'attack' && !me.landed)) {
      me.state = 'dodge'; me.t = 0; me.st -= 10; me.queued = null; me.perfected = false; SFX.dodge();
    } else if (k === 'special' && !busy && me.sp >= 100) {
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
    to.hp -= dmg;
    if (to === foe && foe.id === 'ceo') {
      if (!ceoMode && foe.hp < foe.max * .35) enterCeoMode();
      foe.hp = Math.max(foe.max * .08, foe.hp);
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
    stop = heavy ? .1 : .06; shake = heavy ? 12 : 6;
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
    stop = from.atk === 'super' ? .22 : power ? .1 : .05; shake = from.atk === 'super' ? 18 : power ? 9 : 4;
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
    ceoMode = true; foe.hp = foe.max; foe.state = 'idle'; foe.next = 1; foe.blocking = false; specialT = 2.2;
    shout('CEO MODE! Lunch break is over.', 1800); SFX.super(); shake = 14; flash = .3; slow = .6;
    burst(foe.x, FLOOR - 110, '#b98cff', 46, 1.6); burst(foe.x, FLOOR - 110, '#ffd45a', 20, 1.3);
    call('ceo', true); cheer(.09);
  }

  /* knockdowns: she gets one chance to climb back up each round */
  function fall(f) {
    f.hp = 0; f.state = 'down'; f.t = 0; f.blocking = false; shake = 16; stop = .2; slow = .6;
    held.block = false;
    if (f === me && !me.fell) {
      me.fell = true; mode = 'count'; $('pad').classList.add('counting'); me.x = Math.max(me.x, W * .36); foe.x = Math.max(foe.x, me.x + 150); down = { t: 0, n: 0, taps: 0, need: 9 + round * 2 };
      SFX.fall(); shout('KNOCKDOWN!', 900); cheer(.08); shots = [];
    } else {
      mode = 'ko'; endT = 0; SFX.ko(); SFX.bell(); shout('K.O.!', 1600); cheer(.1); shots = [];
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
      card({ title: 'YOU WIN!', text: b.name + ' is down.' + line + (round === 2 ? ' Only one is left. He is waiting for you.' : ''), button: 'NEXT ROUND', faces: [PORTRAITS.sth] });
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
    if (gap > 122) { foe.x -= b.speed * fast * dt; foe.walking = true; return; }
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

  /* ---------- update ---------- */
  function step(f, other, dt) {
    f.t += dt; f.flash = Math.max(0, f.flash - dt);
    let target = base(), speed = 16;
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
        if (f.t > hit || f.x - other.x < 90) { f.landed = true; f.state = 'rest'; f.t = 0; }
      } else if (f.t < wind) { target = POSE[a.a]; speed = 24; }
      else if (f.t < wind + hit) {
        target = POSE[a.b]; speed = 38;
        if (!f.landed && f.t > wind + hit * .4) { f.landed = true; if (f.atk === 'ball') throwShot(); else land(f, other); }
      } else if (f.t > wind + hit + a.rest * s) {
        if (f.state === 'attack') {
          f.state = 'idle';
          if (f === me) { const q = f.queued; f.queued = null; if (q) press(q); }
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
      me.blocking = !!held.block && me.state === 'idle' && me.st > 0;
      let dx = 0;
      if (me.state === 'idle' && !me.blocking) dx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      me.walking = dx !== 0;
      me.x += dx * 180 * dt;
      think(dt);
      hud();
    } else if (mode === 'count') {
      down.t += real;
      const n = Math.min(10, Math.floor(down.t / .75));
      if (n > down.n) { down.n = n; SFX.count(); if (n >= 10) { mode = 'ko'; endT = 1; down = null; SFX.ko(); SFX.bell(); shout('K.O.!', 1500); } }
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
    me.x = clamp(me.x, 170, W - 290);
    foe.x = clamp(foe.x, me.x + 96, W - 160);
    step(me, foe, dt); step(foe, me, dt);
    if (mode === 'ko') { endT += real; if (endT > 2.6) finish(false); }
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
  function drawArena(t) {
    const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    ctx.drawImage(backdrop, 0, 0);
    const hype = mode === 'ko' || mode === 'between' ? 7 : 2.2;
    let row = 0;
    crowd.forEach(p => {
      if (p.row !== row) { row = p.row; R('rgba(20,13,36,.28)', 0, 92 + (row - 1) * 30, W, 60); }
      ctx.drawImage(p.c, p.x, Math.round(p.y - Math.max(0, Math.sin(t * (hype > 3 ? 9 : 2.4) + p.phase)) * hype));
    });
    R('rgba(13,10,26,.45)', 0, 92, W, 130);
    if (Math.random() < .06) { const x = rand(0, W), y = rand(100, 190); R('#ffffff', x - 1, y - 5, 3, 11); R('#ffffff', x - 5, y - 1, 11, 3); }
    R('#1d2a63', 0, 214, W, 30); R('#ffd45a', 0, 214, W, 3); R('#ffd45a', 0, 241, W, 3);
    ctx.font = '13px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3e6b4';
    for (let x = W * .2; x < W; x += W * .6) ctx.fillText('MERRY FIGHTMAS', x, 236);
    ctx.fillText('STH x CRIX', W * .5, 236);
    // ropes and posts
    ['#e8434f', '#f4efe6', '#e8434f'].forEach((c, i) => { R('rgba(0,0,0,.4)', 14, 253 + i * 11, W - 28, 3); R(c, 14, 250 + i * 11, W - 28, 3); });
    [10, W - 28].forEach(x => { R('#1b1024', x - 2, 208, 22, 90); R('#8b8fb8', x, 210, 18, 86); R('#c6c9e8', x + 2, 210, 4, 86); [222, 244, 266].forEach((y, i) => R(i === 1 ? '#2e8b47' : '#c8323c', x, y, 18, 12)); });
    // canvas floor
    R('#c99c66', 0, 284, W, H - 284); R('#e2bd84', 30, 298, W - 60, 90); R('#1b1024', 0, 282, W, 3);
    for (let i = 0; i < 220; i++) R(i % 2 ? '#d3ad75' : '#eecb94', (i * 97.3) % W, 300 + (i * 53.7) % 86, 2, 2);
    ctx.fillStyle = 'rgba(190,70,70,.28)'; ctx.font = '30px "Press Start 2P", monospace'; ctx.fillText('STH x CEO', W / 2, 376);
    // referee keeps an eye on things
    const rx = Math.round(clamp((me.x + foe.x) / 2 + Math.sin(t * .7) * 70, 60, W - 60)), ry = 314;
    const count = mode === 'count';
    R('#22202e', rx - 11, ry - 24, 9, 26); R('#22202e', rx + 3, ry - 24, 9, 26); R('#0d0b14', rx - 13, ry, 12, 5); R('#0d0b14', rx + 3, ry, 12, 5);
    R('#f2f0ea', rx - 15, ry - 54, 30, 31); [-11, -1, 9].forEach(o => R('#2a2638', rx + o, ry - 54, 4, 31));
    R('#a9714e', rx - 10, ry - 74, 20, 20); R('#1b1024', rx - 11, ry - 77, 22, 8); R('#1b1024', rx - 5, ry - 65, 3, 3); R('#1b1024', rx + 4, ry - 65, 3, 3); R('#b5122b', rx - 6, ry - 54, 12, 5);
    if (count) { R('#f2f0ea', rx + 13, ry - 80, 7, 30); R('#a9714e', rx + 12, ry - 90, 9, 10); R('#f2f0ea', rx - 20, ry - 52, 7, 22); }
    else { R('#f2f0ea', rx - 21, ry - 52, 7, 24); R('#f2f0ea', rx + 14, ry - 52, 7, 24); R('#a9714e', rx - 21, ry - 28, 7, 7); R('#a9714e', rx + 14, ry - 28, 7, 7); }
  }

  function resize() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    W = Math.round(clamp(H * aspect, 640, 920));
    canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = false;
    paintBackdrop();
  }

  const tint = mkCanvas(SW, SH);
  function drawOne(f) {
    drawFighter(f, f.pose, now);
    let img = f.s.c;
    if (f.flash > 0) {                       // iOS has no canvas filter, so tint a copy
      const g = tint.g; g.clearRect(0, 0, SW, SH); g.globalCompositeOperation = 'source-over'; g.drawImage(f.s.c, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, SW, SH);
      g.globalCompositeOperation = 'source-over'; img = tint.c;
    }
    const big = LOOKS[f.id].big;
    ctx.save();
    ctx.translate(Math.round(f.x), FLOOR + 10);
    ctx.fillStyle = 'rgba(40,20,30,.28)'; ctx.beginPath(); ctx.ellipse(0, -1, 54 * big, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (f === foe && ceoMode) {              // boss aura
      for (let i = 0; i < 16; i++) {
        const k = (now * 1.4 + i / 16) % 1, x = Math.sin(i * 2.4) * 62, h = 14 + (i % 3) * 8;
        ctx.globalAlpha = (1 - k) * .75; ctx.fillStyle = i % 2 ? '#a56bff' : '#ffd45a'; ctx.fillRect(x, -k * 210 - h, 5, h);
      }
      ctx.globalAlpha = 1;
    }
    if (f.state === 'down') { const k = Math.min(1, f.t / .45); ctx.translate(-f.dir * 40 * k, -26 * k); ctx.rotate(-f.dir * k * Math.PI / 2 * .96); }
    ctx.scale(f.dir * big, big);
    if (f.state === 'dodge') { ctx.globalAlpha = .28; ctx.drawImage(img, -CX + 30, -BASE); ctx.globalAlpha = .85; }
    if (f.state === 'attack' && f.atk === 'charge') { ctx.globalAlpha = .25; ctx.drawImage(img, -CX - 44, -BASE); ctx.globalAlpha = 1; }
    ctx.drawImage(img, -CX, -BASE);
    ctx.globalAlpha = 1;
    // swoosh behind a fast glove
    if (f.state === 'attack' && !['ball', 'charge'].includes(f.atk) && f.t > (f === foe ? 0 : ATTACK[f.atk].wind) && f.t < (f === foe ? 0 : ATTACK[f.atk].wind) + .12) {
      ctx.strokeStyle = f.atk === 'super' ? '#ffd45a' : 'rgba(255,255,255,.7)'; ctx.lineWidth = f.atk === 'super' ? 10 : 5; ctx.beginPath();
      if (f.atk === 'upper' || f.atk === 'super') ctx.arc(14, -110, 72, .5, -1.1, true); else ctx.arc(34, -110, 66, f.atk === 'hook' ? -2.2 : -.7, .5);
      ctx.stroke();
    }
    ctx.restore();
    if (f.state === 'dizzy') for (let i = 0; i < 4; i++) {
      const a = now * 6 + i * Math.PI / 2;
      drawStar(f.x + f.dir * 8 + Math.cos(a) * 46, FLOOR - 206 * big + Math.sin(a) * 13, 8, '#ffe23b');
    }
    if (f.state === 'warn') {
      const y = FLOOR - 246 * big + Math.sin(now * 24) * 3, big2 = f.atk === 'charge' || f.atk === 'ball';
      drawStar(f.x, y + 14, big2 ? 30 : 23, big2 ? '#ff5a4f' : '#ffe23b');
      ctx.fillStyle = big2 ? '#fff' : '#b5122b'; ctx.fillRect(f.x - 4, y + 1, 8, 16); ctx.fillRect(f.x - 4, y + 21, 8, 6);
    }
  }
  function drawStar(x, y, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .5 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1024'; ctx.stroke();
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
    if (chain > 1 && mode === 'fight') label(chain + ' HITS', me.x - 30, FLOOR - 236, '#ffd45a', 14);
    if (me.counter > 0 && mode === 'fight') label('HIT NOW!', me.x, FLOOR + 36, '#7ff2ff', 12);
    if (mode === 'count' && down) {
      ctx.fillStyle = 'rgba(13,10,26,.55)'; ctx.fillRect(-20, 100, W + 40, 150);
      label(String(Math.max(1, down.n)), W / 2, 150, '#fff', 40);
      label('TAP ANY BUTTON FAST TO GET UP!', W / 2, 190, '#ffd45a', 14);
      ctx.fillStyle = '#1b1024'; ctx.fillRect(W / 2 - 124, 206, 248, 26); ctx.fillStyle = '#4fe06a'; ctx.fillRect(W / 2 - 120, 210, 240 * down.taps / down.need, 18);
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
  document.querySelectorAll('#pad button').forEach(btn => {
    const k = btn.dataset.k;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* older Safari */ }
      held[k] = true; btn.classList.add('down'); press(k);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
      btn.addEventListener(type, () => { held[k] = false; btn.classList.remove('down'); }));
  });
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

  for (let i = 0; i < 46; i++) flakes.push({ x: Math.random(), y: Math.random() * H, v: rand(.25, .7) });
  resize();
  reset(me, lane()[0], 100); reset(foe, lane()[1], BOSSES[0].hp);
  if (document.fonts) document.fonts.ready.then(paintBackdrop);
  requestAnimationFrame(frame);

  // used by automated tests
  window.__box = { me, foe, press, held, update, tap: tapUp, jump: r => { round = r; losses = 0; startRound(); mode = 'fight'; }, portraitFor, state: () => ({ mode, round, ceoMode, losses }) };
})();
