/* ==========================================================
   MONKEY CRUSH — Jewel-Glossy 2.5D Offscreen Sprite Library
   Renders ultra-crisp Candy Crush / Royal Match grade icons:
     0: Golden Banana       (Luminous amber-gold crescent)
     1: Monkey Face         (Plush STH mascot w/ rose-gold glasses)
     2: Bath Drop           (Crystal aqua jelly droplet + caustics)
     3: Sleepy Alarm Clock  (Brushed gold bells + glassy dial)
     4: Salon Scissors      (Chrome shears + amethyst rings)
     5: Oops Band-Aid       (Pillowy mint cushion + ruby heart)
     6: Pine Tree           (Frosted evergreen spruce + gold star)
     7: Strawberry Snack    (Glossy pink glazed donut biscuit)
   Plus: Gift Ingredient, Disco Color Bomb, Rubber Duck,
         Striped energy ribbons, Wrapped cellophane frame,
         Hair Foam, Blanket Burrito, Bubble Lock.
   ========================================================== */
window.STHMatchArt = (function () {
  const spriteCache = new Map();

  function mkCanvas(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawStarburst(ctx, cx, cy, outerR, innerR, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * i) / 4;
      const rad = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function softHalo(ctx, cx, cy, r, rgba) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    g.addColorStop(0, rgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------- 0: Golden Banana ----------
  function drawBanana(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 2, 4, 44, 'rgba(255, 212, 64, 0.28)');

    // Grounded drop shadow
    ctx.save();
    ctx.translate(2, 7);
    ctx.fillStyle = 'rgba(20, 10, 0, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-30, 22);
    ctx.bezierCurveTo(-18, 39, 23, 38, 34, -12);
    ctx.bezierCurveTo(37, -24, 31, -33, 22, -29);
    ctx.bezierCurveTo(14, -26, 13, -16, 10, -7);
    ctx.bezierCurveTo(3, 13, -16, 15, -26, 11);
    ctx.bezierCurveTo(-34, 8, -36, 16, -30, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rich multi-stop banana gradient
    const g = ctx.createLinearGradient(-28, -24, 30, 34);
    g.addColorStop(0, '#FFFBA0');
    g.addColorStop(0.28, '#FFE14D');
    g.addColorStop(0.65, '#FFC117');
    g.addColorStop(1, '#D68100');

    const traceBody = () => {
      ctx.beginPath();
      ctx.moveTo(-31, 22);
      ctx.bezierCurveTo(-17, 40, 25, 39, 35, -12);
      ctx.bezierCurveTo(38, -25, 31, -35, 22, -31);
      ctx.bezierCurveTo(13, -27, 13, -16, 10, -7);
      ctx.bezierCurveTo(3, 12, -16, 14, -27, 10);
      ctx.bezierCurveTo(-35, 7, -37, 16, -31, 22);
      ctx.closePath();
    };

    traceBody();
    ctx.fillStyle = g;
    ctx.fill();

    // Subtle peel ridge shading clipped inside body
    ctx.save();
    traceBody();
    ctx.clip();
    ctx.strokeStyle = 'rgba(182, 100, 0, 0.36)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 27);
    ctx.bezierCurveTo(4, 33, 25, 18, 29, -19);
    ctx.stroke();

    // Warm inner belly glow
    ctx.strokeStyle = 'rgba(255, 253, 210, 0.72)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-16, 16);
    ctx.bezierCurveTo(3, 17, 17, 4, 22, -17);
    ctx.stroke();
    ctx.restore();

    // Bold dark caramel outline
    traceBody();
    ctx.lineWidth = 4.6;
    ctx.strokeStyle = '#623500';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crisp brown stem + tiny fresh leaf accent
    ctx.fillStyle = '#6F4019';
    ctx.strokeStyle = '#381C08';
    ctx.lineWidth = 2.6;
    rr(ctx, 21, -39, 12, 12, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B87A40';
    ctx.fillRect(23.5, -37, 4, 6);

    // Bottom dark nib
    ctx.beginPath();
    ctx.arc(-30, 17, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#4B280D';
    ctx.fill();

    // Glossy jelly highlight + sparkle
    ctx.beginPath();
    ctx.moveTo(-13, 16);
    ctx.bezierCurveTo(4, 15, 15, 4, 20, -14);
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,245,0.9)';
    ctx.stroke();

    // Sweet kawaii face
    ctx.fillStyle = '#4D2606';
    ctx.beginPath();
    ctx.arc(3, 15, 2.9, 0, Math.PI * 2);
    ctx.arc(14, 5, 2.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(2.2, 14, 1.0, 0, Math.PI * 2);
    ctx.arc(13.2, 4, 1.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 96, 86, 0.62)';
    ctx.beginPath();
    ctx.ellipse(1, 21, 4.0, 2.3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(19, 9, 4.0, 2.3, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#592B07';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(11, 13, 4.2, 0.15, Math.PI * 0.85);
    ctx.stroke();

    drawStarburst(ctx, 18, -22, 7.6, 2.3, '#FFFFFF');
    drawStarburst(ctx, -20, 4, 4.8, 1.5, '#FFF8B8');
    // Subtle crisp top-right peel rim highlight & tiny gem dot
    ctx.strokeStyle = 'rgba(255, 255, 210, 0.84)';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(27, -23);
    ctx.quadraticCurveTo(32, -8, 22, 11);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(22, -26, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---------- 1: Monkey Face (STH!) ----------
  function drawMonkey(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 2, 45, 'rgba(232, 148, 86, 0.25)');

    // Shadow
    ctx.fillStyle = 'rgba(20, 8, 2, 0.34)';
    ctx.beginPath();
    ctx.ellipse(1, 34, 27, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Plush ears
    [-32, 32].forEach((ex) => {
      const eg = ctx.createRadialGradient(ex - 3, -8, 2, ex, -4, 14);
      eg.addColorStop(0, '#C97F4D');
      eg.addColorStop(1, '#6C3618');
      ctx.beginPath();
      ctx.arc(ex, -4, 13.5, 0, Math.PI * 2);
      ctx.fillStyle = eg;
      ctx.fill();
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = '#361909';
      ctx.stroke();

      const ig = ctx.createRadialGradient(ex - 1, -6, 1, ex, -4, 8);
      ig.addColorStop(0, '#FFDFC4');
      ig.addColorStop(1, '#E6A078');
      ctx.beginPath();
      ctx.arc(ex, -4, 7.6, 0, Math.PI * 2);
      ctx.fillStyle = ig;
      ctx.fill();
    });

    // Head base with warm lighting
    const hg = ctx.createRadialGradient(-9, -15, 5, 0, 3, 38);
    hg.addColorStop(0, '#DC925E');
    hg.addColorStop(0.55, '#A65B2F');
    hg.addColorStop(1, '#632F14');
    ctx.beginPath();
    ctx.ellipse(0, 1, 32, 30.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = '#361909';
    ctx.stroke();

    // Forehead gloss arc
    ctx.strokeStyle = 'rgba(255, 224, 192, 0.36)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 25, Math.PI * 1.18, Math.PI * 1.52);
    ctx.stroke();

    // Heart-shaped inner cream face mask
    const fg = ctx.createLinearGradient(0, -16, 0, 26);
    fg.addColorStop(0, '#FFE8CE');
    fg.addColorStop(1, '#F2BE92');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(-11.5, -3, 13.5, 0, Math.PI * 2);
    ctx.arc(11.5, -3, 13.5, 0, Math.PI * 2);
    ctx.ellipse(0, 12.5, 22.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute hair tuft
    ctx.fillStyle = '#8F4D26';
    ctx.strokeStyle = '#361909';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8, -27);
    ctx.quadraticCurveTo(0, -43, 9, -27);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glossy crimson ribbon bow with gold knot!
    const bowG = ctx.createLinearGradient(-14, -32, 14, -20);
    bowG.addColorStop(0, '#FF6B7B');
    bowG.addColorStop(0.55, '#E22E45');
    bowG.addColorStop(1, '#9E1226');
    ctx.fillStyle = bowG;
    ctx.strokeStyle = '#580915';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-8.5, -26.5, 7.8, 5, -0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(8.5, -26.5, 7.8, 5, 0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -26.5, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE074';
    ctx.fill(); ctx.stroke();

    // Signature round rose-gold glasses with sparkling lens sheen
    ctx.fillStyle = 'rgba(255, 248, 255, 0.36)';
    ctx.strokeStyle = '#381C12';
    ctx.lineWidth = 3.2;
    [-11.8, 11.8].forEach(gx => {
      ctx.beginPath(); ctx.arc(gx, -1.5, 9.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#F4C97A';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(gx, -1.5, 9.4, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(gx - 5.2, -5.2); ctx.lineTo(gx - 1.2, -1.2); ctx.stroke();
      ctx.strokeStyle = '#381C12';
      ctx.lineWidth = 3.2;
    });
    ctx.beginPath(); ctx.moveTo(-2.4, -1.5); ctx.lineTo(2.4, -1.5); ctx.stroke();

    // Big sparkling eyes
    ctx.fillStyle = '#22120B';
    ctx.beginPath(); ctx.arc(-11.8, -1.2, 4.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11.8, -1.2, 4.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(-10.1, -3.0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13.5, -3.0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-13.2, 0.4, 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10.4, 0.4, 0.95, 0, Math.PI * 2); ctx.fill();

    // Rosy plush cheeks
    ctx.fillStyle = 'rgba(248, 102, 118, 0.68)';
    ctx.beginPath(); ctx.ellipse(-18.8, 11.2, 5.8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18.8, 11.2, 5.8, 3.4, 0, 0, Math.PI * 2); ctx.fill();

    // Cute heart nose & wide warm smile
    ctx.fillStyle = '#582C17';
    ctx.beginPath(); ctx.ellipse(0, 9.2, 4.8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,195,0.52)';
    ctx.beginPath(); ctx.ellipse(-1.4, 8.2, 1.7, 0.95, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 12.2, 8.0, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#5A2815';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Tiny glossy rosy cheek dots + sparkles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.arc(-20.5, 9.6, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(17.1, 9.6, 1.3, 0, Math.PI * 2); ctx.fill();
    drawStarburst(ctx, 24, -22, 6.2, 1.8, '#FFF8D0');
    drawStarburst(ctx, -26, -18, 4.2, 1.3, '#FFEEC0');
    ctx.restore();
  }

  // ---------- 2: Bath Drop (Crystal Jelly Water!) ----------
  function drawDrop(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 6, 44, 'rgba(56, 198, 255, 0.34)');

    // Grounded shadow
    ctx.fillStyle = 'rgba(4, 24, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 36, 23, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const traceDrop = () => {
      ctx.beginPath();
      ctx.moveTo(0, -39);
      ctx.bezierCurveTo(10, -19, 31, -2, 31, 14);
      ctx.arc(0, 14, 31, 0, Math.PI, false);
      ctx.bezierCurveTo(-31, -2, -10, -19, 0, -39);
      ctx.closePath();
    };

    // Deep glossy crystal water body
    const g = ctx.createRadialGradient(-10, -6, 3, 0, 10, 42);
    g.addColorStop(0, '#E4FBFF');
    g.addColorStop(0.28, '#6CE0FF');
    g.addColorStop(0.7, '#169CE6');
    g.addColorStop(1, '#065599');
    traceDrop();
    ctx.fillStyle = g;
    ctx.fill();

    // Inner bottom caustic refraction glow!
    ctx.save();
    traceDrop();
    ctx.clip();
    const cg = ctx.createRadialGradient(4, 36, 4, 2, 30, 28);
    cg.addColorStop(0, 'rgba(190, 252, 255, 0.9)');
    cg.addColorStop(0.6, 'rgba(104, 232, 255, 0.32)');
    cg.addColorStop(1, 'rgba(0, 120, 200, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(2, 32, 28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    traceDrop();
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = '#063C6B';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crisp curved jelly-glass specular highlights
    ctx.beginPath();
    ctx.moveTo(-15, 7);
    ctx.quadraticCurveTo(-19, -5, -8, -19);
    ctx.lineWidth = 5.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-11.5, 19, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();

    // Twin iridescent floating soap bubbles
    [[24, -19, 9.5], [14, -31, 4.8]].forEach(([bx, by, br]) => {
      const bg = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.35, br * 0.1, bx, by, br);
      bg.addColorStop(0, 'rgba(255,255,255,0.95)');
      bg.addColorStop(0.55, 'rgba(170,242,255,0.62)');
      bg.addColorStop(1, 'rgba(120,210,255,0.85)');
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = bg; ctx.fill();
      ctx.lineWidth = br > 6 ? 2.2 : 1.5;
      ctx.strokeStyle = '#0B6399';
      ctx.stroke();
      ctx.beginPath(); ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill();
    });

    // Cute bubbly smile
    ctx.fillStyle = '#043254';
    ctx.beginPath(); ctx.arc(-7.5, 13.5, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9.5, 13.5, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(-8.5, 12.2, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8.5, 12.2, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1, 16.5, 5.4, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#043254'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();

    // Pearlescent bubble crest glint + starburst
    ctx.strokeStyle = 'rgba(255, 240, 255, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(24, -19, 6.2, 0.3, 1.45); ctx.stroke();
    drawStarburst(ctx, -18, -22, 6.4, 1.9, '#FFFFFF');
    drawStarburst(ctx, 16, 22, 3.8, 1.2, '#C8F6FF');
    ctx.restore();
  }

  // ---------- 3: Retro Cherry-Red Alarm Clock (distinct silhouette & cool dial vs Monkey!) ----------
  function drawAlarm(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);
    // Playful ringing tilt so silhouette immediately pops apart from round face icons
    ctx.rotate(-0.11);

    softHalo(ctx, 0, 2, 46, 'rgba(255, 52, 86, 0.36)');

    // Grounded shadow
    ctx.fillStyle = 'rgba(40, 4, 12, 0.36)';
    ctx.beginPath();
    ctx.ellipse(2, 36, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chunky metallic chrome feet
    ctx.strokeStyle = '#2B060F';
    ctx.lineWidth = 7.6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-19, 24); ctx.lineTo(-27, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, 24); ctx.lineTo(27, 34); ctx.stroke();
    ctx.strokeStyle = '#E0ECFF';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-19, 24); ctx.lineTo(-26, 33); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, 24); ctx.lineTo(26, 33); ctx.stroke();

    // Twin cool SILVER-CHROME ringing bells (high contrast vs Monkey's brown ears!)
    [[-25, -24, -0.58], [25, -24, 0.58]].forEach(([bx, by, rot]) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      const bellG = ctx.createLinearGradient(-13, -12, 13, 4);
      bellG.addColorStop(0, '#FFFFFF');
      bellG.addColorStop(0.45, '#BFD4EE');
      bellG.addColorStop(1, '#5A7194');
      ctx.beginPath();
      ctx.arc(0, 0, 12.6, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = bellG;
      ctx.fill();
      ctx.lineWidth = 3.8;
      ctx.strokeStyle = '#1D2940';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, -1, 8, Math.PI * 1.15, Math.PI * 1.52); ctx.stroke();
      ctx.restore();
    });

    // Top chrome hammer
    ctx.strokeStyle = '#1D2940';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -35); ctx.stroke();
    const hmG = ctx.createRadialGradient(-2, -37, 1, 0, -35, 5.5);
    hmG.addColorStop(0, '#FFFFFF');
    hmG.addColorStop(1, '#6D88AD');
    ctx.beginPath(); ctx.arc(0, -35, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = hmG; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#1D2940'; ctx.stroke();

    // Energetic ringing chime zig-zag arcs (bright sky-cyan!)
    ctx.strokeStyle = '#FFF07A';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-36, -29, 8.2, 2.1, 3.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(-41, -33, 5.4, 2.2, 3.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(36, -29, 8.2, -0.55, 0.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(41, -33, 5.4, -0.45, 0.85); ctx.stroke();

    // Bold SQUARED-CUSHION vivid cherry-crimson casing (instant silhouette separation!)
    const bg = ctx.createRadialGradient(-10, -10, 4, 0, 4, 38);
    bg.addColorStop(0, '#FF8AA2');
    bg.addColorStop(0.4, '#FF274A');
    bg.addColorStop(0.82, '#C80D2B');
    bg.addColorStop(1, '#78041A');
    rr(ctx, -31, -24, 62, 54, 22);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 4.6;
    ctx.strokeStyle = '#400412';
    ctx.stroke();

    // Cool crisp ice-white rounded-square clock dial
    const dg = ctx.createLinearGradient(0, -18, 0, 26);
    dg.addColorStop(0, '#FFFFFF');
    dg.addColorStop(1, '#DDF1FF');
    rr(ctx, -22, -15, 44, 38, 15);
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#33527A';
    ctx.stroke();

    // Bold high-contrast navy 12/3/6/9 dial ticks
    ctx.strokeStyle = '#182D4F';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, 19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, 4); ctx.lineTo(-14, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 4); ctx.lineTo(18, 4); ctx.stroke();

    // Bold hands (10:15 — unmistakable clock face!)
    ctx.strokeStyle = '#101F3B';
    ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-8.5, -5.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(11.5, -2.5); ctx.stroke();
    // Bright crimson second hand
    ctx.strokeStyle = '#FF274A';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(5, 13.5); ctx.stroke();
    // Center pin
    ctx.beginPath(); ctx.arc(0, 4, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FF274A'; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#101F3B'; ctx.stroke();

    // Glossy curved watch-glass sheen
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.ellipse(-7, -8, 12, 4.8, -0.35, 0, Math.PI * 2);
    ctx.fill();

    drawStarburst(ctx, 21, -28, 6.2, 1.9, '#FFFFFF');
    ctx.restore();
  }

  // ---------- 4: Salon Scissors ----------
  function drawScissors(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);
    ctx.rotate(-0.18);

    softHalo(ctx, 0, 2, 46, 'rgba(176, 108, 255, 0.34)');

    // Grounded badge shadow glow for instant board readability
    ctx.fillStyle = 'rgba(102, 42, 186, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 2, 34, 0, Math.PI * 2);
    ctx.fill();

    // Blade 1 (gleaming chrome)
    const bl1 = ctx.createLinearGradient(-10, 12, 30, -30);
    bl1.addColorStop(0, '#D4C7F2');
    bl1.addColorStop(0.55, '#FFFFFF');
    bl1.addColorStop(1, '#E2D6FF');
    ctx.fillStyle = bl1;
    ctx.strokeStyle = '#3B166A';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(29, -30);
    ctx.quadraticCurveTo(33, -34, 27, -21);
    ctx.lineTo(2, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Blade 2
    const bl2 = ctx.createLinearGradient(10, 12, -30, -30);
    bl2.addColorStop(0, '#BEB0E6');
    bl2.addColorStop(0.55, '#F5EEFF');
    bl2.addColorStop(1, '#CFC0F7');
    ctx.fillStyle = bl2;
    ctx.beginPath();
    ctx.moveTo(6, 10);
    ctx.lineTo(-29, -30);
    ctx.quadraticCurveTo(-33, -34, -27, -21);
    ctx.lineTo(-2, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glossy handle stems
    ctx.strokeStyle = '#3B166A';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3, 4); ctx.lineTo(-15, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 4); ctx.lineTo(15, 22); ctx.stroke();
    ctx.strokeStyle = '#A862F7';
    ctx.lineWidth = 6.8;
    ctx.beginPath(); ctx.moveTo(-3, 4); ctx.lineTo(-15, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 4); ctx.lineTo(15, 22); ctx.stroke();

    // Jewel-toned amethyst finger rings
    [[-18, 25], [18, 25]].forEach(([rx, ry]) => {
      const rg = ctx.createRadialGradient(rx - 4, ry - 4, 2, rx, ry, 14);
      rg.addColorStop(0, '#E2B8FF');
      rg.addColorStop(0.55, '#B268FF');
      rg.addColorStop(1, '#6828BA');
      ctx.beginPath();
      ctx.arc(rx, ry, 13.2, 0, Math.PI * 2);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#3B166A';
      ctx.stroke();

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(rx, ry, 6.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(rx, ry, 6.2, 0, Math.PI * 2);
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = '#3B166A';
      ctx.stroke();

      // Ring specular dot
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(rx, ry, 10, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
    });

    // Ornate golden pivot screw
    const sg = ctx.createRadialGradient(-2, 0, 1, 0, 2, 6);
    sg.addColorStop(0, '#FFF8BA');
    sg.addColorStop(0.6, '#FFD04D');
    sg.addColorStop(1, '#B37200');
    ctx.beginPath();
    ctx.arc(0, 2, 5.8, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#5B3600';
    ctx.stroke();

    drawStarburst(ctx, 23, -23, 9.6, 2.6, '#FFFFFF');
    drawStarburst(ctx, -20, -18, 5.4, 1.6, '#F4D4FF');
    ctx.restore();
  }

  // ---------- 5: Oops Band-Aid ----------
  function drawSlip(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);
    ctx.rotate(-0.62);

    softHalo(ctx, 0, 2, 44, 'rgba(64, 224, 148, 0.30)');

    // Grounded shadow
    ctx.fillStyle = 'rgba(4, 28, 16, 0.34)';
    rr(ctx, -39, -14, 78, 38, 18);
    ctx.fill();

    // Pillowy mint-emerald cushion
    const g = ctx.createLinearGradient(0, -21, 0, 21);
    g.addColorStop(0, '#9AFFCB');
    g.addColorStop(0.32, '#4AE098');
    g.addColorStop(0.75, '#19B56B');
    g.addColorStop(1, '#0C7543');
    rr(ctx, -40, -20, 80, 40, 20);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = '#064526';
    ctx.stroke();

    // Soft stitched cream gauze pad
    const pg = ctx.createLinearGradient(0, -16, 0, 16);
    pg.addColorStop(0, '#FFFFFF');
    pg.addColorStop(1, '#DCF7E8');
    rr(ctx, -16.5, -15.5, 33, 31, 7);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#127847';
    ctx.stroke();

    // Glossy ruby heart emblem
    const hg = ctx.createRadialGradient(-2, -4, 1, 0, 0, 10);
    hg.addColorStop(0, '#FF9DA8');
    hg.addColorStop(0.55, '#F24662');
    hg.addColorStop(1, '#B31531');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-10, 1, -10, -8, -4.4, -8);
    ctx.bezierCurveTo(-1, -8, 0, -4.5, 0, -4.5);
    ctx.bezierCurveTo(0, -4.5, 1, -8, 4.4, -8);
    ctx.bezierCurveTo(10, -8, 10, 1, 0, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(-4.2, -4.5, 1.4, 0, Math.PI * 2); ctx.fill();

    // Breathable bandage dimples
    ctx.fillStyle = '#095932';
    [[-29, -7], [-29, 7], [-22.5, 0], [29, -7], [29, 7], [22.5, 0]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx, dy, 2.35, 0, Math.PI * 2); ctx.fill();
    });

    // Crisp glossy top rim sheens
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-29, -13); ctx.lineTo(-19, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, -13); ctx.lineTo(29, -13); ctx.stroke();

    // Delicate stitched gauze cross-hatch + glossy spark
    ctx.strokeStyle = 'rgba(18, 120, 71, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, -11); ctx.lineTo(-12, 11);
    ctx.moveTo(12, -11); ctx.lineTo(12, 11);
    ctx.stroke();
    drawStarburst(ctx, 27, -14, 6.8, 2.0, '#FFFFFF');
    drawStarburst(ctx, -26, 14, 4.6, 1.4, '#B8FFE0');
    ctx.restore();
  }

  // ---------- 6: Festive Pine Tree ----------
  function drawTree(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 4, 46, 'rgba(42, 168, 94, 0.34)');

    // Ground shadow
    ctx.fillStyle = 'rgba(4, 24, 14, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 38, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm walnut trunk
    const tg = ctx.createLinearGradient(-7, 24, 7, 36);
    tg.addColorStop(0, '#9B6135');
    tg.addColorStop(1, '#542D12');
    rr(ctx, -7, 22, 14, 17, 3);
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = '#331A09';
    ctx.stroke();

    // Three layered frosted evergreen boughs
    const tiers = [
      { topY: -6, botY: 27, hw: 34 },
      { topY: -22, botY: 10, hw: 27 },
      { topY: -36, botY: -5, hw: 20 }
    ];
    tiers.forEach((tr) => {
      const g = ctx.createLinearGradient(-tr.hw, tr.topY, tr.hw * 0.7, tr.botY);
      g.addColorStop(0, '#5AD488');
      g.addColorStop(0.45, '#1F8E52');
      g.addColorStop(1, '#0C4F2C');
      ctx.beginPath();
      ctx.moveTo(0, tr.topY);
      ctx.quadraticCurveTo(tr.hw * 0.55, (tr.topY + tr.botY) * 0.48, tr.hw, tr.botY - 3);
      ctx.quadraticCurveTo(0, tr.botY + 5, -tr.hw, tr.botY - 3);
      ctx.quadraticCurveTo(-tr.hw * 0.55, (tr.topY + tr.botY) * 0.48, 0, tr.topY);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 3.8;
      ctx.strokeStyle = '#07301A';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Subtle snowy frosted rim on upper left edge
      ctx.strokeStyle = 'rgba(242, 252, 248, 0.78)';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-tr.hw * 0.68, tr.botY - 5);
      ctx.quadraticCurveTo(-tr.hw * 0.25, (tr.topY + tr.botY) * 0.42, -2, tr.topY + 4);
      ctx.stroke();
    });

    // Tiny crimson & cream gift baubles
    const baubles = [
      [-11, 16, '#E84A58'], [12, 18, '#FFE078'],
      [0, 14, '#FFFFFF'], [-9, -1, '#FFE078'],
      [10, 1, '#E84A58'], [3, -15, '#FFFFFF']
    ];
    baubles.forEach(([bx, by, col]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 4.1, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#33160A';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx - 1.2, by - 1.2, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    });

    // Gleaming antique gold star topper
    ctx.save();
    ctx.translate(0, -37);
    ctx.fillStyle = '#FFE478';
    ctx.strokeStyle = '#734500';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 11.5 : 4.8;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Festive golden garland drapes
    ctx.strokeStyle = '#FFE478';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -7); ctx.quadraticCurveTo(0, 1, 14, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-21, 9); ctx.quadraticCurveTo(0, 19, 21, 9); ctx.stroke();
    // Little crimson ribbon bow at trunk top
    ctx.fillStyle = '#E83B52';
    ctx.beginPath(); ctx.ellipse(-5, 25, 4.5, 2.8, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 25, 4.5, 2.8, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE078';
    ctx.beginPath(); ctx.arc(0, 25, 2.2, 0, Math.PI * 2); ctx.fill();

    drawStarburst(ctx, 13, -34, 6.6, 2.0, '#FFFFFF');
    drawStarburst(ctx, -18, 8, 4.8, 1.4, '#FFF8BA');
    ctx.restore();
  }

  // ---------- 7: Strawberry Frosted Snack Donut ----------
  function drawSnack(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 3, 46, 'rgba(255, 126, 179, 0.36)');

    // Grounded shadow
    ctx.fillStyle = 'rgba(42, 8, 22, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 35, 29, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden toasted biscuit ring base
    const doughG = ctx.createRadialGradient(-8, -8, 12, 0, 6, 36);
    doughG.addColorStop(0, '#F5C98E');
    doughG.addColorStop(0.65, '#DA934A');
    doughG.addColorStop(1, '#9E581E');
    ctx.beginPath();
    ctx.arc(0, 3, 33, 0, Math.PI * 2);
    ctx.fillStyle = doughG;
    ctx.fill();
    ctx.lineWidth = 4.4;
    ctx.strokeStyle = '#52280B';
    ctx.stroke();

    // Scalloped strawberry cream glaze frosting
    const icG = ctx.createRadialGradient(-10, -14, 4, 0, -2, 34);
    icG.addColorStop(0, '#FFD4E6');
    icG.addColorStop(0.45, '#FF80B5');
    icG.addColorStop(1, '#C93874');
    ctx.beginPath();
    const lobes = 10;
    for (let i = 0; i <= lobes * 8; i++) {
      const a = (i / (lobes * 8)) * Math.PI * 2;
      const rrWave = 29 + Math.sin(a * lobes) * 2.8;
      const px = Math.cos(a) * rrWave;
      const py = Math.sin(a) * rrWave - 1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = icG;
    ctx.fill();
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = '#73173E';
    ctx.stroke();

    // TRUE cut-out center donut hole so background shows right through!
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(0, 2, 10.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Inner toasted ring depth rim
    ctx.beginPath();
    ctx.arc(0, 2, 10.8, 0, Math.PI * 2);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#73173E';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 2.5, 13.0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 2.0;
    ctx.strokeStyle = 'rgba(255, 224, 240, 0.65)';
    ctx.stroke();

    // Crisp glossy icing highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -1, 21.5, Math.PI * 1.12, Math.PI * 1.54);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -14, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Colorful confectionery sprinkles
    const sprinkles = [
      [-17, -10, 0.6, '#FFF5A6'], [16, -9, -0.5, '#7DEEFF'],
      [-19, 10, -0.4, '#FFFFFF'], [18, 10, 0.7, '#FFE066'],
      [0, -21, 0.15, '#7CF7C4'], [-2, 22, -0.25, '#FFF5A6'],
      [-12, 19, 0.85, '#7DEEFF'], [11, 18, -0.8, '#FFFFFF']
    ];
    sprinkles.forEach(([sx, sy, rot, col]) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      rr(ctx, -4.6, -2.1, 9.2, 4.2, 2.1);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(92, 16, 48, 0.45)';
      ctx.stroke();
      ctx.restore();
    });

    drawStarburst(ctx, 22, -22, 6.6, 1.9, '#FFFFFF');
    drawStarburst(ctx, -21, -20, 4.2, 1.2, '#FFE0F0');
    ctx.restore();
  }

  // ---------- Ingredient: Golden Christmas Gift ----------
  function drawIngredient(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 2, 46, 'rgba(255, 224, 115, 0.72)');

    // Box base
    const bx = ctx.createLinearGradient(-28, -10, 28, 34);
    bx.addColorStop(0, '#FF5C6C');
    bx.addColorStop(0.5, '#DC283C');
    bx.addColorStop(1, '#9E1122');
    rr(ctx, -29, -10, 58, 45, 7);
    ctx.fillStyle = bx;
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = '#5B0B15';
    ctx.stroke();

    // Vertical gold ribbon
    const rg = ctx.createLinearGradient(-7, 0, 7, 0);
    rg.addColorStop(0, '#FFE994');
    rg.addColorStop(0.5, '#FFCC42');
    rg.addColorStop(1, '#D68E10');
    ctx.fillStyle = rg;
    ctx.fillRect(-7.5, -10, 15, 45);

    // Lid
    rr(ctx, -34, -25, 68, 18, 5.5);
    ctx.fillStyle = '#F7485A';
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = '#5B0B15';
    ctx.stroke();
    ctx.fillStyle = '#FFE994';
    ctx.fillRect(-7.5, -25, 15, 18);

    // Big glossy bow loops
    ctx.fillStyle = '#FFD35C';
    ctx.strokeStyle = '#7A4700';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(-13, -32, 13, 8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(13, -32, 13, 8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -29, 6.6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF4B8'; ctx.fill(); ctx.stroke();

    drawStarburst(ctx, -22, -26, 6.5, 1.8, '#FFFFFF');
    drawStarburst(ctx, 24, 16, 5.5, 1.5, '#FFF5C2');
    ctx.restore();
  }

  // ---------- Special: Disco Color Bomb ----------
  function drawColorBomb(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 0, 48, 'rgba(255, 226, 128, 0.72)');

    // Rich glossy cocoa truffle core
    const cg = ctx.createRadialGradient(-11, -13, 3, 0, 0, 36);
    cg.addColorStop(0, '#8A5648');
    cg.addColorStop(0.5, '#42211C');
    cg.addColorStop(1, '#1A0B0A');
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = '#FFE488';
    ctx.stroke();

    // Jewel-faceted rainbow gems
    const gems = [
      [-15, -14, '#FFCF2E'], [10, -18, '#34BAF5'], [21, -2, '#FF4D62'],
      [14, 16, '#BC7CFF'], [-4, 21, '#3CE296'], [-21, 9, '#FF993E'],
      [0, 0, '#FFFFFF'], [-6, -24, '#FF72BE'], [22, -13, '#7BFBD0'],
      [-18, -2, '#FFE87A']
    ];
    gems.forEach(([gx, gy, col]) => {
      const r = gx === 0 && gy === 0 ? 7.8 : 5.4;
      ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.stroke();
      ctx.beginPath(); ctx.arc(gx - r * 0.3, gy - r * 0.3, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF'; ctx.fill();
    });

    // Specular curve
    ctx.beginPath();
    ctx.arc(-11, -14, 9, 2.3, 4.1);
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  // ---------- Special: Flying Rubber Duck ----------
  function drawDuckOverlay(ctx, s, baseColorHex) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    // Glowing color-coded halo ring
    softHalo(ctx, 0, 2, 46, 'rgba(255, 224, 90, 0.38)');
    ctx.beginPath();
    ctx.arc(0, 2, 37.5, 0, Math.PI * 2);
    ctx.fillStyle = baseColorHex || '#34BAF5';
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = baseColorHex || '#34BAF5';
    ctx.stroke();

    // Rubber duck body
    const g = ctx.createRadialGradient(-8, -8, 4, 0, 6, 32);
    g.addColorStop(0, '#FFF8A6');
    g.addColorStop(0.55, '#FFD026');
    g.addColorStop(1, '#D98E00');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#633800';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.ellipse(2, 12, 24.5, 17.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Fluffy tail flip
    ctx.beginPath();
    ctx.moveTo(20, 4); ctx.quadraticCurveTo(32, -4, 26, 13);
    ctx.fill(); ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(-8, -11, 16.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Wing curl
    ctx.beginPath();
    ctx.arc(6, 12, 10.5, 0.2, Math.PI - 0.1);
    ctx.strokeStyle = '#B06A00';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Glossy orange beak
    ctx.fillStyle = '#FF7226';
    ctx.strokeStyle = '#872B00';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-25.5, -9, 9.5, 5.5, -0.1, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Sparkling eye
    ctx.fillStyle = '#241307';
    ctx.beginPath(); ctx.arc(-11.5, -13, 3.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(-12.6, -14.3, 1.25, 0, Math.PI * 2); ctx.fill();

    // Specular head highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-8, -11, 11.5, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();

    // Floating halo crown
    ctx.strokeStyle = 'rgba(255,255,220,0.95)';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(-7, -30, 9.5, 3, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Salon Snip ----------
  function drawPowerSnip(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    // Warm jewel badge backing
    const bg = ctx.createRadialGradient(-8, -10, 4, 0, 2, 46);
    bg.addColorStop(0, '#5A2D87');
    bg.addColorStop(0.65, '#2E154D');
    bg.addColorStop(1, '#1A0B2E');
    ctx.beginPath(); ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#F4C97A'; ctx.stroke();

    // Dashed snip target arc across top
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(255, 232, 148, 0.88)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-26, -18); ctx.quadraticCurveTo(0, -34, 26, -18); ctx.stroke();
    ctx.restore();

    // Gleaming angled shears
    ctx.save();
    ctx.rotate(-0.32);
    const bladeG = ctx.createLinearGradient(-16, 12, 26, -24);
    bladeG.addColorStop(0, '#D7CCF5');
    bladeG.addColorStop(0.55, '#FFFFFF');
    bladeG.addColorStop(1, '#E2D4FF');
    ctx.fillStyle = bladeG;
    ctx.strokeStyle = '#240E42';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 6); ctx.lineTo(24, -22); ctx.quadraticCurveTo(27, -26, 20, -13); ctx.lineTo(2, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5, 6); ctx.lineTo(-24, -22); ctx.quadraticCurveTo(-27, -26, -20, -13); ctx.lineTo(-2, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Gold handles
    [[-14, 20], [14, 20]].forEach(([rx, ry]) => {
      ctx.strokeStyle = '#2A1405'; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.moveTo(rx * 0.25, 4); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.strokeStyle = '#F4C97A'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(rx * 0.25, 4); ctx.lineTo(rx, ry); ctx.stroke();

      ctx.beginPath(); ctx.arc(rx, ry, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#B87BFF'; ctx.fill();
      ctx.lineWidth = 2.8; ctx.strokeStyle = '#240E42'; ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = '#2E154D'; ctx.fill();
    });

    ctx.beginPath(); ctx.arc(0, 2, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE484'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#5C3800'; ctx.stroke();
    ctx.restore();

    drawStarburst(ctx, 24, -22, 8.2, 2.2, '#FFFFFF');
    drawStarburst(ctx, -24, -12, 5.2, 1.5, '#FFE88A');
    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Free Switch (Swap) ----------
  function drawPowerSwap(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    const bg = ctx.createRadialGradient(-8, -10, 4, 0, 2, 46);
    bg.addColorStop(0, '#1E614B');
    bg.addColorStop(0.7, '#0F3629');
    bg.addColorStop(1, '#092018');
    ctx.beginPath(); ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#F4C97A'; ctx.stroke();

    // Left mini gold jewel tile
    const lg = ctx.createLinearGradient(-34, -14, -8, 14);
    lg.addColorStop(0, '#FFF5A0'); lg.addColorStop(0.55, '#F8B922'); lg.addColorStop(1, '#C47300');
    rr(ctx, -32, -13, 25, 26, 7);
    ctx.fillStyle = lg; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#4F2800'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(-25, -6, 3.2, 0, Math.PI * 2); ctx.fill();

    // Right mini aqua jewel tile
    const rg = ctx.createLinearGradient(8, -14, 34, 14);
    rg.addColorStop(0, '#C8FAFF'); rg.addColorStop(0.55, '#2AC2F5'); rg.addColorStop(1, '#086BA6');
    rr(ctx, 7, -13, 25, 26, 7);
    ctx.fillStyle = rg; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#063254'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath(); ctx.arc(14, -6, 3.2, 0, Math.PI * 2); ctx.fill();

    // Bold top curved swap arrow (left -> right)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2B1703'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-18, -21); ctx.quadraticCurveTo(0, -34, 16, -21); ctx.stroke();
    ctx.strokeStyle = '#FFE482'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-18, -21); ctx.quadraticCurveTo(0, -34, 16, -21); ctx.stroke();
    ctx.fillStyle = '#FFE482'; ctx.strokeStyle = '#2B1703'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(22, -17); ctx.lineTo(9, -19); ctx.lineTo(18, -29); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bold bottom curved swap arrow (right -> left)
    ctx.strokeStyle = '#2B1703'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(18, 21); ctx.quadraticCurveTo(0, 34, -16, 21); ctx.stroke();
    ctx.strokeStyle = '#FFE482'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(18, 21); ctx.quadraticCurveTo(0, 34, -16, 21); ctx.stroke();
    ctx.fillStyle = '#FFE482'; ctx.strokeStyle = '#2B1703'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, 17); ctx.lineTo(-9, 19); ctx.lineTo(-18, 29); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Hair Blow (Reshuffle Breeze) ----------
  function drawPowerBlow(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    const bg = ctx.createRadialGradient(-8, -10, 4, 0, 2, 46);
    bg.addColorStop(0, '#1B5E78');
    bg.addColorStop(0.68, '#0D3347');
    bg.addColorStop(1, '#081E2B');
    ctx.beginPath(); ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#F4C97A'; ctx.stroke();

    // Swirling luminous wind ribbons shooting right
    const gusts = [
      { y: -14, x0: -2, x1: 28, c: '#B8F6FF', curl: -9 },
      { y: 0, x0: -2, x1: 32, c: '#FFE994', curl: -8 },
      { y: 14, x0: -2, x1: 24, c: '#7EE8FF', curl: 8 }
    ];
    gusts.forEach(g => {
      ctx.strokeStyle = g.c;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(g.x0, g.y - 2);
      ctx.quadraticCurveTo((g.x0 + g.x1) * 0.52, g.y + g.curl * 0.45, g.x1, g.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(g.x1 - 1, g.y + (g.curl < 0 ? -4.5 : 4.5), 4.5, g.curl < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, g.curl < 0 ? Math.PI * 1.9 : Math.PI * 0.9, g.curl < 0);
      ctx.stroke();
    });

    // Stylized salon hair dryer on left
    ctx.save();
    ctx.translate(-16, -2);
    ctx.rotate(-0.12);
    // Handle
    rr(ctx, -10, 8, 12, 22, 5);
    const hg = ctx.createLinearGradient(-10, 8, 2, 30);
    hg.addColorStop(0, '#F5A5B8'); hg.addColorStop(1, '#B33B59');
    ctx.fillStyle = hg; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#3B101D'; ctx.stroke();

    // Barrel + brass nozzle
    const barG = ctx.createLinearGradient(-18, -14, 14, 10);
    barG.addColorStop(0, '#FFF8E8'); barG.addColorStop(0.55, '#F2D6B3'); barG.addColorStop(1, '#C99862');
    ctx.beginPath();
    ctx.moveTo(-18, -11); ctx.quadraticCurveTo(-24, 0, -18, 11);
    ctx.lineTo(12, 7); ctx.lineTo(12, -7); ctx.closePath();
    ctx.fillStyle = barG; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#3B240E'; ctx.stroke();

    // Gold vent ring & tip nozzle
    rr(ctx, 10, -8.5, 6, 17, 2);
    ctx.fillStyle = '#F4C97A'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#D94B63';
    ctx.beginPath(); ctx.arc(-11, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    drawStarburst(ctx, 25, -20, 6.4, 1.8, '#FFFFFF');
    drawStarburst(ctx, 22, 22, 4.8, 1.4, '#FFE88A');
    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Striped Line Blaster ----------
  function drawPowerStriped(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 0, 46, 'rgba(255, 212, 82, 0.55)');

    // Center candy orb
    const og = ctx.createRadialGradient(-8, -10, 4, 0, 0, 30);
    og.addColorStop(0, '#FFFBE0');
    og.addColorStop(0.45, '#FFD33B');
    og.addColorStop(1, '#CC7400');
    ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.fillStyle = og; ctx.fill();
    ctx.lineWidth = 3.6; ctx.strokeStyle = '#593000'; ctx.stroke();

    // Diagonal luminous candy stripes clipped inside orb
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    [-16, -2, 12].forEach(yy => {
      rr(ctx, -32, yy - 3, 64, 6.5, 3);
      ctx.fill();
    });
    ctx.restore();

    // Bold crimson-gold horizontal laser arrows shooting past both rims
    [-1, 1].forEach(dir => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = '#FFE880';
      ctx.strokeStyle = '#731A22';
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(14, -7); ctx.lineTo(29, -7); ctx.lineTo(29, -15);
      ctx.lineTo(46, 0);
      ctx.lineTo(29, 15); ctx.lineTo(29, 7); ctx.lineTo(14, 7);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    drawStarburst(ctx, 0, -24, 6, 1.8, '#FFFFFF');
    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Wrapped Double Bomb ----------
  function drawPowerWrapped(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 0, 46, 'rgba(255, 112, 92, 0.52)');

    // Outer 3x3 blast shock rings
    ctx.strokeStyle = 'rgba(255, 224, 128, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    rr(ctx, -39, -39, 78, 78, 16);
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner glossy ruby parcel
    const pg = ctx.createLinearGradient(-24, -24, 24, 26);
    pg.addColorStop(0, '#FF7A88');
    pg.addColorStop(0.5, '#D82E42');
    pg.addColorStop(1, '#851020');
    rr(ctx, -26, -26, 52, 52, 12);
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 3.8; ctx.strokeStyle = '#FFE48A'; ctx.stroke();

    // Cross gold wrapping ribbons
    ctx.fillStyle = '#FFE17A';
    ctx.fillRect(-6, -26, 12, 52);
    ctx.fillRect(-26, -6, 52, 12);

    // Center bomb-star knot
    ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF5B8'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = '#733D00'; ctx.stroke();
    drawStarburst(ctx, 0, 0, 7.6, 2.4, '#D82E42');

    // Outward corner burst sparks
    [[-33, -33], [33, -33], [-33, 33], [33, 33]].forEach(([sx, sy]) => {
      drawStarburst(ctx, sx, sy, 6.2, 1.8, '#FFFFFF');
    });
    ctx.restore();
  }

  // ---------- Dedicated Power Icon: Radiant Disco Color Bomb ----------
  function drawPowerColor(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);
    // Prism starburst rays behind the truffle core
    const rayCols = ['#FFCF2E', '#34BAF5', '#FF4D62', '#B26EFF', '#3CE296', '#FF993E'];
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.strokeStyle = rayCols[i];
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -35); ctx.lineTo(0, -44); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    drawColorBomb(ctx, s);
  }

  // ---------- Dedicated Power Icon: Target-Guided Rubber Duck ----------
  function drawPowerDuck(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);
    ctx.strokeStyle = 'rgba(255, 224, 128, 0.88)';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, 2, 43, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawDuckOverlay(ctx, s, '#34BAF5');
  }

  // ---------- Dedicated Power Icon: Golden Banana Coin ----------
  function drawPowerCoin(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 2, 46, 'rgba(255, 214, 84, 0.45)');

    // Deep outer gold rim
    const rg = ctx.createLinearGradient(-32, -32, 32, 34);
    rg.addColorStop(0, '#FFF8BE');
    rg.addColorStop(0.38, '#FFD23F');
    rg.addColorStop(0.75, '#D98E04');
    rg.addColorStop(1, '#8C5200');
    ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.fillStyle = rg; ctx.fill();
    ctx.lineWidth = 3.6; ctx.strokeStyle = '#5C3200'; ctx.stroke();

    // Inner minted recess
    const ig = ctx.createRadialGradient(-8, -10, 4, 0, 4, 34);
    ig.addColorStop(0, '#FFF09E');
    ig.addColorStop(0.55, '#F5B822');
    ig.addColorStop(1, '#B86E00');
    ctx.beginPath(); ctx.arc(0, 0, 31.5, 0, Math.PI * 2);
    ctx.fillStyle = ig; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#8C5200'; ctx.stroke();

    // Crisp embossed banana emblem in center
    ctx.fillStyle = '#FFFCE0';
    ctx.strokeStyle = '#8A4F00';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.bezierCurveTo(-5, 22, 16, 19, 19, -8);
    ctx.bezierCurveTo(20, -15, 16, -19, 11, -16);
    ctx.bezierCurveTo(8, -14, 7, -8, 5, -3);
    ctx.bezierCurveTo(1, 8, -9, 9, -14, 6);
    ctx.bezierCurveTo(-18, 4, -18, 8, -14, 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Gloss sheen arc
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 35.5, Math.PI * 1.15, Math.PI * 1.48); ctx.stroke();
    drawStarburst(ctx, 20, -22, 7.6, 2.2, '#FFFFFF');
    drawStarburst(ctx, -20, 4, 4.8, 1.5, '#FFF8B8');
    ctx.restore();
  }

  // ---------- 8: Music Note (Double Beamed Eighth Note — Winter Symphony) ----------
  function drawNote(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 2, 46, 'rgba(98, 224, 210, 0.34)');

    // Grounded cushion shadow
    ctx.fillStyle = 'rgba(8, 22, 24, 0.36)';
    ctx.beginPath(); ctx.ellipse(-18, 30, 14, 7, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22, 24, 14, 7, -0.2, 0, Math.PI * 2); ctx.fill();

    // Rich teal-emerald gradient
    const ng = ctx.createLinearGradient(-26, -34, 30, 32);
    ng.addColorStop(0, '#D4FFF7');
    ng.addColorStop(0.28, '#4EEAD5');
    ng.addColorStop(0.68, '#14B8A6');
    ng.addColorStop(1, '#0A5E56');

    // Note stems + angled top beam
    ctx.fillStyle = ng;
    ctx.strokeStyle = '#063230';
    ctx.lineWidth = 4.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 20); ctx.lineTo(-12, -26);
    ctx.lineTo(30, -35); ctx.lineTo(30, 14);
    ctx.lineTo(20, 14); ctx.lineTo(20, -18);
    ctx.lineTo(-2, -13); ctx.lineTo(-2, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden inlay stripe along beam
    ctx.strokeStyle = '#FFE88A';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -21);
    ctx.lineTo(25, -28);
    ctx.stroke();

    // Plump oval note heads
    [[-20, 21], [20, 15]].forEach(([hx, hy]) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-0.3);
      const hg = ctx.createRadialGradient(-4, -5, 1, 0, 0, 16);
      hg.addColorStop(0, '#E4FFFA');
      hg.addColorStop(0.45, '#3EE0CC');
      hg.addColorStop(1, '#0B635A');
      ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 11.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = hg; ctx.fill();
      ctx.lineWidth = 4.0; ctx.strokeStyle = '#063230'; ctx.stroke();
      // Gloss arc
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.ellipse(-4.5, -3.6, 5.2, 2.7, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    drawStarburst(ctx, 29, -32, 7.2, 2.0, '#FFF8BE');
    drawStarburst(ctx, -22, -12, 4.8, 1.4, '#FFFFFF');
    ctx.restore();
  }

  // ---------- 9: Snowflake (Faceted Crystal Star — Winter Symphony) ----------
  function drawSnowflake(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 0, 47, 'rgba(180, 232, 255, 0.44)');

    // Faceted glacier medallion behind arms so contrast is ultra-crisp
    const bg = ctx.createRadialGradient(-8, -10, 4, 0, 0, 38);
    bg.addColorStop(0, '#5FAEE8');
    bg.addColorStop(0.6, '#215E9E');
    bg.addColorStop(1, '#102F58');
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.8; ctx.strokeStyle = '#0B1E38'; ctx.stroke();

    // Inner ice ring shimmer
    ctx.strokeStyle = 'rgba(205, 240, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();

    // 6 crisp crystal snowflake arms
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      // Dark under-stroke for separation
      ctx.strokeStyle = '#0F2E52';
      ctx.lineWidth = 8.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -18); ctx.lineTo(0, -12); ctx.lineTo(9, -18); ctx.stroke();

      // White-cyan crystal foreground
      ctx.strokeStyle = '#F2FAFF';
      ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8.5, -18); ctx.lineTo(0, -12); ctx.lineTo(8.5, -18); ctx.stroke();

      // Diamond tip
      ctx.fillStyle = '#B8F0FF';
      ctx.beginPath();
      ctx.moveTo(0, -33.5); ctx.lineTo(4.2, -28); ctx.lineTo(0, -23.5); ctx.lineTo(-4.2, -28);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Glowing ice gem center
    const cg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(1, '#7CD8FF');
    ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
    ctx.fillStyle = cg; ctx.fill();
    ctx.lineWidth = 2.0; ctx.strokeStyle = '#113A66'; ctx.stroke();
    drawStarburst(ctx, 18, -22, 6.2, 1.8, '#FFFFFF');
    ctx.restore();
  }

  // ---------- 10: Jungle CEO (Crix Stylized Portrait Badge) ----------
  function drawCeoIcon(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 2, 46, 'rgba(155, 88, 255, 0.44)');

    // Sleek dark-indigo medallion matching his neon rooftop photo
    const mg = ctx.createRadialGradient(-8, -14, 4, 0, 4, 40);
    mg.addColorStop(0, '#4F3280');
    mg.addColorStop(0.55, '#261844');
    mg.addColorStop(1, '#120A24');
    ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2);
    ctx.fillStyle = mg; ctx.fill();
    ctx.lineWidth = 3.8; ctx.strokeStyle = '#C898FF'; ctx.stroke();

    // Clip character inside medallion
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 36.2, 0, Math.PI * 2); ctx.clip();

    // Purple-lined hoodie jacket shoulders + white tee
    ctx.fillStyle = '#1C1D30';
    ctx.beginPath(); ctx.ellipse(0, 38, 30, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6D35B8';
    ctx.beginPath(); ctx.moveTo(-19, 40); ctx.lineTo(-10, 18); ctx.lineTo(10, 18); ctx.lineTo(19, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#EAE6F2';
    ctx.beginPath(); ctx.moveTo(-11, 40); ctx.lineTo(-7, 21); ctx.lineTo(7, 21); ctx.lineTo(11, 40); ctx.closePath(); ctx.fill();
    // Little crimson "C" hint on shirt
    ctx.fillStyle = '#9E1B3A';
    ctx.font = '800 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRIX', 0, 34);

    // Warm neck & face
    ctx.fillStyle = '#D99E80';
    ctx.fillRect(-6.5, 13, 13, 11);
    const fg = ctx.createRadialGradient(-6, -6, 3, 0, 0, 24);
    fg.addColorStop(0, '#FAD0B6');
    fg.addColorStop(1, '#CE9070');
    ctx.beginPath(); ctx.ellipse(0, -1, 20, 19.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = fg; ctx.fill();
    ctx.lineWidth = 2.8; ctx.strokeStyle = '#1B1126'; ctx.stroke();

    // Spiky dark hair silhouette matching photo
    ctx.fillStyle = '#171326';
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.lineTo(-24, -15); ctx.lineTo(-17, -14);
    ctx.lineTo(-19, -27); ctx.lineTo(-10, -21);
    ctx.lineTo(-6, -34); ctx.lineTo(1, -24);
    ctx.lineTo(8, -33); ctx.lineTo(11, -22);
    ctx.lineTo(20, -27); ctx.lineTo(17, -14);
    ctx.lineTo(25, -13); ctx.lineTo(21, -2);
    ctx.quadraticCurveTo(10, -14, 0, -12);
    ctx.quadraticCurveTo(-12, -14, -22, -4);
    ctx.closePath();
    ctx.fill();

    // Iconic thick-frame dark glasses w/ soft violet-rose lens glint
    const drawLens = (lx) => {
      rr(ctx, lx - 9.5, -8.5, 19, 13.5, 4);
      const lg = ctx.createLinearGradient(lx - 8, -8, lx + 8, 5);
      lg.addColorStop(0, '#F5DBFF');
      lg.addColorStop(0.5, '#C4B3DF');
      lg.addColorStop(1, '#7F68AD');
      ctx.fillStyle = lg; ctx.fill();
      ctx.lineWidth = 3.2; ctx.strokeStyle = '#120E1E'; ctx.stroke();
      // Pupil
      ctx.fillStyle = '#1D1438';
      ctx.beginPath(); ctx.ellipse(lx + 0.5, -1.6, 3.3, 4.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(lx - 1.0, -3.5, 1.4, 0, Math.PI * 2); ctx.fill();
    };
    drawLens(-10.5);
    drawLens(10.5);
    ctx.strokeStyle = '#120E1E'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(2, -3); ctx.stroke();

    // Cheeky confident CEO grin
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2B151D';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-8, 8.5);
    ctx.quadraticCurveTo(0, 16, 9, 7.5);
    ctx.quadraticCurveTo(0, 9.5, -8, 8.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.restore();
    drawStarburst(ctx, 25, -24, 6.8, 1.8, '#FFE88A');
    ctx.restore();
  }

  // ---------- Dedicated Power Icon: CEO Cross Zap (Row + Col Laser) ----------
  function drawPowerZap(ctx, s) {
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.scale(s / 100, s / 100);

    softHalo(ctx, 0, 0, 47, 'rgba(182, 118, 255, 0.52)');

    const bg = ctx.createRadialGradient(-8, -10, 4, 0, 0, 42);
    bg.addColorStop(0, '#4E2A8A');
    bg.addColorStop(0.65, '#241247');
    bg.addColorStop(1, '#120726');
    ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#F4C97A'; ctx.stroke();

    // Glowing cross beam bars
    ctx.fillStyle = 'rgba(255, 224, 102, 0.9)';
    rr(ctx, -31, -6, 62, 12, 6); ctx.fill();
    rr(ctx, -6, -31, 12, 62, 6); ctx.fill();

    // Crisp violet-white inner energy lightning cross
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, -26, -2.5, 52, 5, 2.5); ctx.fill();
    rr(ctx, -2.5, -26, 5, 52, 2.5); ctx.fill();

    // Central star gem
    drawStarburst(ctx, 0, 0, 19, 7, '#FFE87A');
    drawStarburst(ctx, 0, 0, 12, 4.2, '#FFFFFF');
    // Outer spark dots
    ctx.fillStyle = '#C898FF';
    [[-22, -22], [22, -22], [-22, 22], [22, 22]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function getSprite(key, size = 160) {
    const ck = `${key}_${size}`;
    if (spriteCache.has(ck)) return spriteCache.get(ck);
    const c = mkCanvas(size);
    const ctx = c.getContext('2d');
    switch (key) {
      case 'tile_0': drawBanana(ctx, size); break;
      case 'tile_1': drawMonkey(ctx, size); break;
      case 'tile_2': drawDrop(ctx, size); break;
      case 'tile_3': drawAlarm(ctx, size); break;
      case 'tile_4': drawScissors(ctx, size); break;
      case 'tile_5': drawSlip(ctx, size); break;
      case 'tile_6': drawTree(ctx, size); break;
      case 'tile_7': drawSnack(ctx, size); break;
      case 'tile_8': drawNote(ctx, size); break;
      case 'tile_9': drawSnowflake(ctx, size); break;
      case 'tile_10': drawCeoIcon(ctx, size); break;
      case 'ingredient': drawIngredient(ctx, size); break;
      case 'color': drawColorBomb(ctx, size); break;
      case 'power_snip': drawPowerSnip(ctx, size); break;
      case 'power_swap': drawPowerSwap(ctx, size); break;
      case 'power_blow': drawPowerBlow(ctx, size); break;
      case 'power_zap': drawPowerZap(ctx, size); break;
      case 'power_striped': drawPowerStriped(ctx, size); break;
      case 'power_wrapped': drawPowerWrapped(ctx, size); break;
      case 'power_color': drawPowerColor(ctx, size); break;
      case 'power_duck': drawPowerDuck(ctx, size); break;
      case 'power_coin': drawPowerCoin(ctx, size); break;
      case 'duck_0': drawDuckOverlay(ctx, size, '#FFCF2E'); break;
      case 'duck_1': drawDuckOverlay(ctx, size, '#B86E3E'); break;
      case 'duck_2': drawDuckOverlay(ctx, size, '#34BAF5'); break;
      case 'duck_3': drawDuckOverlay(ctx, size, '#FF4D62'); break;
      case 'duck_4': drawDuckOverlay(ctx, size, '#B26EFF'); break;
      case 'duck_5': drawDuckOverlay(ctx, size, '#37DB8E'); break;
      case 'duck_6': drawDuckOverlay(ctx, size, '#2A9D5C'); break;
      case 'duck_7': drawDuckOverlay(ctx, size, '#FF7EB3'); break;
      case 'duck_8': drawDuckOverlay(ctx, size, '#14B8A6'); break;
      case 'duck_9': drawDuckOverlay(ctx, size, '#5FAEE8'); break;
      case 'duck_10': drawDuckOverlay(ctx, size, '#9D5CFF'); break;
      default: drawBanana(ctx, size);
    }
    spriteCache.set(ck, c);
    return c;
  }

  function getDataUrl(key, size = 96) {
    return getSprite(key, size).toDataURL();
  }

  function drawSpecialBadge(ctx, cx, cy, sz, special, t) {
    if (!special) return;
    ctx.save();
    ctx.translate(cx, cy);
    const r = sz * 0.44;
    if (special === 'stripedH' || special === 'stripedV') {
      const horiz = special === 'stripedH';
      if (!horiz) ctx.rotate(Math.PI / 2);
      const pulse = 0.8 + 0.2 * Math.sin(t * 7);
      const shimmer = ((t * 1.4) % 1) * 2 - 1;
      ctx.globalAlpha = pulse;
      [-0.58, 0.58].forEach(off => {
        const bx = -r * 0.88;
        const by = off * r - sz * 0.048;
        const bw = r * 1.76;
        const bh = sz * 0.096;
        const g = ctx.createLinearGradient(bx + shimmer * bw * 0.5, 0, bx + bw + shimmer * bw * 0.5, 0);
        g.addColorStop(0, 'rgba(255, 224, 128, 0.86)');
        g.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
        g.addColorStop(1, 'rgba(255, 224, 128, 0.86)');
        ctx.fillStyle = g;
        ctx.strokeStyle = 'rgba(110, 62, 0, 0.65)';
        ctx.lineWidth = 1.2;
        rr(ctx, bx, by, bw, bh, 4);
        ctx.fill();
        ctx.stroke();
      });
      // Pulsing directional chevrons
      const bounce = Math.sin(t * 8) * sz * 0.025;
      ctx.fillStyle = '#FFE98A';
      ctx.strokeStyle = '#5E3400';
      ctx.lineWidth = 1.8;
      [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.moveTo(side * (r * 1.08 + bounce), 0);
        ctx.lineTo(side * (r * 0.72 + bounce), -sz * 0.14);
        ctx.lineTo(side * (r * 0.72 + bounce), sz * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (special === 'wrapped') {
      const pulse = 1 + 0.06 * Math.sin(t * 8);
      ctx.scale(pulse, pulse);
      // Warm cellophane glow frame + animated corner sparkles
      ctx.strokeStyle = '#FFE88A';
      ctx.lineWidth = Math.max(2.8, sz * 0.072);
      rr(ctx, -r * 0.96, -r * 0.96, r * 1.92, r * 1.92, sz * 0.24);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = Math.max(1.3, sz * 0.03);
      rr(ctx, -r * 0.84, -r * 0.84, r * 1.68, r * 1.68, sz * 0.18);
      ctx.stroke();
      const sp = 0.55 + 0.45 * Math.sin(t * 10);
      drawStarburst(ctx, r * 0.82, -r * 0.82, sz * 0.11 * sp, sz * 0.03 * sp, '#FFFFFF');
      drawStarburst(ctx, -r * 0.82, r * 0.82, sz * 0.09 * (1.15 - sp * 0.5), sz * 0.025, '#FFE88A');
    }
    ctx.restore();
  }

  function drawFrostingCell(ctx, x, y, sz, layers) {
    const pad = sz * 0.055;
    const w = sz - pad * 2;
    ctx.save();
    rr(ctx, x + pad, y + pad, w, w, sz * 0.22);
    const g = ctx.createLinearGradient(x, y, x, y + sz);
    if (layers >= 2) {
      g.addColorStop(0, '#FFFDF8');
      g.addColorStop(0.5, '#E9D9FF');
      g.addColorStop(1, '#AE94CF');
    } else {
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(1, '#D5E4F2');
    }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(2, sz * 0.045);
    ctx.strokeStyle = layers >= 2 ? '#704E99' : '#8BA7C4';
    ctx.stroke();

    // Swirled glossy foam puffs
    ctx.fillStyle = layers >= 2 ? '#FFE7A3' : 'rgba(255,255,255,0.94)';
    ctx.beginPath(); ctx.arc(x + sz * 0.36, y + sz * 0.42, sz * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + sz * 0.64, y + sz * 0.42, sz * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + sz * 0.5, y + sz * 0.6, sz * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + sz * 0.5, y + sz * 0.33, sz * 0.15, 0, Math.PI * 2); ctx.fill();

    if (layers >= 2) {
      ctx.strokeStyle = '#D99E2B';
      ctx.lineWidth = Math.max(2.2, sz * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + sz * 0.24, y + sz * 0.5);
      ctx.quadraticCurveTo(x + sz * 0.5, y + sz * 0.3, x + sz * 0.76, y + sz * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBlanketCell(ctx, x, y, sz, t) {
    const pad = sz * 0.05;
    const w = sz - pad * 2;
    ctx.save();
    rr(ctx, x + pad, y + pad, w, w, sz * 0.2);
    const g = ctx.createLinearGradient(x, y, x + sz, y + sz);
    g.addColorStop(0, '#CC3A54');
    g.addColorStop(1, '#681427');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(2, sz * 0.045);
    ctx.strokeStyle = '#400A16';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(248, 208, 128, 0.56)';
    ctx.lineWidth = Math.max(1.5, sz * 0.04);
    ctx.beginPath();
    ctx.moveTo(x + sz * 0.18, y + sz * 0.36); ctx.lineTo(x + sz * 0.82, y + sz * 0.36);
    ctx.moveTo(x + sz * 0.18, y + sz * 0.64); ctx.lineTo(x + sz * 0.82, y + sz * 0.64);
    ctx.moveTo(x + sz * 0.36, y + sz * 0.18); ctx.lineTo(x + sz * 0.36, y + sz * 0.82);
    ctx.moveTo(x + sz * 0.64, y + sz * 0.18); ctx.lineTo(x + sz * 0.64, y + sz * 0.82);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,242,205,0.95)';
    ctx.font = `800 ${Math.round(sz * 0.24)}px "STH Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bob = Math.sin(t * 2.8 + x * 0.05) * sz * 0.032;
    ctx.fillText('Zzz', x + sz * 0.5, y + sz * 0.5 + bob);
    ctx.restore();
  }

  function drawLockOverlay(ctx, x, y, sz) {
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 244, 255, 0.92)';
    ctx.lineWidth = Math.max(2.8, sz * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + sz * 0.14, y + sz * 0.14);
    ctx.lineTo(x + sz * 0.86, y + sz * 0.86);
    ctx.moveTo(x + sz * 0.86, y + sz * 0.14);
    ctx.lineTo(x + sz * 0.14, y + sz * 0.86);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(35, 50, 78, 0.58)';
    ctx.lineWidth = Math.max(1, sz * 0.025);
    ctx.stroke();

    const cx = x + sz * 0.5;
    const cy = y + sz * 0.52;
    const bw = sz * 0.27;
    const bh = sz * 0.22;
    ctx.strokeStyle = '#FFF7D6';
    ctx.lineWidth = Math.max(2.1, sz * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy - bh * 0.42, bw * 0.34, Math.PI, 0);
    ctx.stroke();
    rr(ctx, cx - bw / 2, cy - bh / 2, bw, bh, 3.5);
    ctx.fillStyle = '#F0BE4F';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#5E3B00';
    ctx.stroke();
    ctx.restore();
  }

  // ---------- Conveyor Belt Track (under tiles) ----------
  function drawConveyorCell(ctx, x, y, sz, dir, t) {
    ctx.save();
    const pad = sz * 0.04;
    const h = sz * 0.34;
    const cy = y + sz * 0.5;
    rr(ctx, x + pad * 0.5, cy - h * 0.5, sz - pad, h, h * 0.35);
    ctx.fillStyle = 'rgba(28, 36, 48, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 201, 122, 0.65)';
    ctx.lineWidth = Math.max(1.2, sz * 0.025);
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(x + 2, y + 2, sz - 4, sz - 4);
    ctx.clip();
    const phase = ((t * 28 * dir) % (sz * 0.5) + sz * 0.5) % (sz * 0.5);
    ctx.strokeStyle = 'rgba(255, 224, 128, 0.78)';
    ctx.lineWidth = Math.max(2, sz * 0.048);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let ox = -sz * 0.5; ox < sz * 1.5; ox += sz * 0.5) {
      const cx = x + ox + phase;
      ctx.beginPath();
      ctx.moveTo(cx - dir * sz * 0.08, cy - sz * 0.09);
      ctx.lineTo(cx + dir * sz * 0.08, cy);
      ctx.lineTo(cx - dir * sz * 0.08, cy + sz * 0.09);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Teleporter Portal Ring (in/out) ----------
  function drawPortalEdge(ctx, x, y, sz, kind, t) {
    ctx.save();
    const isIn = kind === 'in';
    const px = x + sz * 0.5;
    const py = isIn ? y + sz - 4 : y + 4;
    const col = isIn ? '#3AC9FF' : '#FFB940';
    const glow = 0.65 + 0.35 * Math.sin(t * 5.2 + (isIn ? 0 : 1.7));
    ctx.globalAlpha = glow;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(px, py, sz * 0.38, Math.max(3.5, sz * 0.09), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(px, py, sz * 0.25, Math.max(2, sz * 0.055), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ---------- Ticking Bomb Countdown Overlay ----------
  function drawBombOverlay(ctx, x, y, sz, turns, t) {
    ctx.save();
    const urgent = turns <= 3;
    const pulse = urgent ? 1 + 0.14 * Math.abs(Math.sin(t * 10)) : 1 + 0.05 * Math.sin(t * 4);
    const bx = x + sz * 0.78;
    const by = y + sz * 0.22;
    const r = sz * 0.21;
    ctx.translate(bx, by);
    ctx.scale(pulse, pulse);

    // Fuse spark
    ctx.strokeStyle = '#F2D091';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.7);
    ctx.quadraticCurveTo(r * 0.5, -r * 1.25, r * 0.9, -r * 1.0);
    ctx.stroke();
    ctx.fillStyle = urgent ? '#FF4757' : '#FFE87A';
    ctx.beginPath();
    ctx.arc(r * 0.9, -r * 1.0, 2.8 + (Math.sin(t * 18) > 0 ? 1.2 : 0), 0, Math.PI * 2);
    ctx.fill();

    // Bomb badge
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = urgent ? '#B8142C' : '#26192E';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = urgent ? '#FFE066' : '#F4C97A';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.max(10, Math.round(sz * 0.24))}px "STH Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, turns)), 0, 1);
    ctx.restore();
  }

  return {
    getSprite,
    getDataUrl,
    drawSpecialBadge,
    drawFrostingCell,
    drawBlanketCell,
    drawLockOverlay,
    drawConveyorCell,
    drawPortalEdge,
    drawBombOverlay
  };
})();
