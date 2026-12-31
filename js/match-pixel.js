/* ==========================================================
   MONKEY CRUSH — Ultra-Expressive Pixel-Art Buddy Engine
   1) STHPixelMonkey: 8-frame animated cute Mini STH Monkey
      (fluffy ears, round rose-gold glasses, red bow, tail wag,
       banana bounce, blinking, winking heart, cheer jump,
       nervous sweat wobble, dizzy stars & victory crown!)
      Moods: idle | cheer | love | sweat | wave | sleep | bonk | salon | bath | crown
   2) STHPixelCEO: 8-frame animated pickable Jungle CEO ("CRIX")
      Hand-crafted from the user's portrait:
      spiky dark-indigo hair, wide rectangular dark-rimmed glasses
      with lavender reflection sheen, cheeky grin, silver chain,
      white CRIX tee & dark obsidian/purple hoodie!
      Moods: idle | mock | smug | tap | picked | gift
   ========================================================== */
window.STHPixelMonkey = (function () {
  const cache = new Map();

  const PAL = {
    '.': null,
    'k': '#2a140c', // deep outline
    'b': '#7b4827', // warm fur
    'B': '#a86b3e', // light fur highlight
    'd': '#593018', // fur shadow
    'c': '#f7dec0', // muzzle cream
    'C': '#ffeed9', // muzzle light
    'p': '#f58ca3', // blush / inner ear
    'r': '#d92642', // signature red bow
    'R': '#ff6a80', // bow highlight
    'g': '#ffd859', // gold glasses / banana / crown
    'G': '#fff4b0', // bright gold glint
    'o': '#c97e08', // gold shadow
    'w': '#ffffff', // eye shine / Zzz / sweat highlight
    'e': '#241008', // eyes
    'a': '#7de8ff', // bath bubble / sweat drop
    'm': '#c880ff'  // salon sparkle lavender
  };

  function makeGrid(mood, frame) {
    const f = frame % 8;
    const bob =
      mood === 'cheer' ? ([0, -1, -2, -1, 0, -1, -2, -1][f]) :
      mood === 'love' ? (f % 4 === 1 || f % 4 === 2 ? -1 : 0) :
      mood === 'crown' ? (f % 2 === 1 ? -1 : 0) :
      mood === 'idle' ? (f === 2 || f === 6 ? -1 : 0) :
      0;

    const rows = [
      '........................',
      '........................',
      '....kkkk........kkkk....',
      '...kBbbbk..rr..kBbbbk...',
      '...kBppBk.rRRr.kBppBk...',
      '...kBbbBkkrrrrkkBbbBk...',
      '....kkBBBBBBBBBBBBkk....',
      '...kBBBBBBBBBBBBBBBBk...',
      '..kBBBBBBBBBBBBBBBBBBk..',
      '..kBBkkkkkkkkkkkkkkBBk..',
      '..kBkggggkBBBBkggggkBk..',
      '..kBkgwwgkcccckgwwgkBk..',
      '..kBkgwwgkcccckgwwgkBk..',
      '..kBkgppgkcecckgppgkBk..',
      '..kBBkkkkkcccckkkkkBBk..',
      '...kBBccckkcckkcccBBk...',
      '....kkCCCCCCCCCCCCkk....',
      '.....kddddrrrrddddk..k..',
      '....kBBBBBrRRrBBBBBk.kb.',
      '....kBBcBBBBBBBBcBBkkbk.',
      '....kBBcBBBBBBBBcBBkdk..',
      '.....kddkBBBBBBkddkk....',
      '......kk..kkkk..kk......',
      '........................'
    ];

    const grid = Array.from({ length: 24 }, () => Array(24).fill('.'));
    for (let y = 0; y < 24; y++) {
      const ny = y + bob;
      if (ny < 0 || ny >= 24) continue;
      for (let x = 0; x < 24; x++) {
        grid[ny][x] = rows[y][x];
      }
    }

    const set = (x, y, ch) => {
      if (y >= 0 && y < 24 && x >= 0 && x < 24) grid[y][x] = ch;
    };

    const drawTailWag = () => {
      const phase = f % 4;
      if (phase === 1 || phase === 2) {
        set(21, 16, 'k'); set(22, 16, 'b'); set(22, 15, 'k'); set(23, 15, 'k');
      }
      if (phase === 2) {
        set(21, 14, 'b'); set(22, 14, 'k');
      } else if (phase === 3) {
        set(22, 18, 'b'); set(23, 17, 'k');
      }
    };

    const drawTinyHeart = (hx, hy) => {
      set(hx, hy, 'R'); set(hx + 2, hy, 'R');
      set(hx, hy + 1, 'r'); set(hx + 1, hy + 1, 'r'); set(hx + 2, hy + 1, 'r');
      set(hx + 1, hy + 2, 'r');
    };

    const drawSparkle = (sx, sy, big = false) => {
      set(sx, sy, 'G');
      if (big) {
        set(sx - 1, sy, 'g'); set(sx + 1, sy, 'g');
        set(sx, sy - 1, 'g'); set(sx, sy + 1, 'g');
      }
    };

    if (mood === 'idle') {
      drawTailWag();
      // Cute bow twinkle on frames 0, 4
      if (f === 0 || f === 4) { set(11, 3 + bob, 'w'); }
      // Natural blink on frame 3, adorable wink + tiny heart on frames 6-7!
      if (f === 3) {
        set(6, 11 + bob, 'g'); set(7, 11 + bob, 'e'); set(8, 11 + bob, 'e'); set(9, 11 + bob, 'g');
        set(14, 11 + bob, 'g'); set(15, 11 + bob, 'e'); set(16, 11 + bob, 'e'); set(17, 11 + bob, 'g');
      } else if (f === 6 || f === 7) {
        // Right eye winks shut happily!
        set(14, 11 + bob, 'g'); set(15, 11 + bob, 'e'); set(16, 11 + bob, 'e'); set(17, 11 + bob, 'g');
        set(10, 14 + bob, 'k'); set(11, 15 + bob, 'p'); set(12, 15 + bob, 'p'); set(13, 14 + bob, 'k');
        drawTinyHeart(19, f === 6 ? 2 : 1);
      }
      // Ear wiggle on frame 2 & 5
      if (f === 2) { set(4, 1 + bob, 'k'); set(5, 1 + bob, 'k'); }
      if (f === 5) { set(18, 1 + bob, 'k'); set(19, 1 + bob, 'k'); }
      // Golden banana bobbing in left paw
      const by = (f % 4 === 1 || f % 4 === 2) ? 15 : 17;
      set(2, by, 'k'); set(2, by + 1, 'g'); set(3, by + 1, 'g');
      set(2, by + 2, 'G'); set(3, by + 2, 'o'); set(3, by + 3, 'k');
      if (f % 4 === 1) set(1, by + 1, 'G');
    } else if (mood === 'cheer') {
      drawTailWag();
      // Jumping cheer arms + open laugh + rotating gold sparkles!
      const ay = (f % 2 === 0) ? 14 : 11;
      set(2, ay, 'k'); set(2, ay + 1, 'b'); set(3, ay + 1, 'c'); set(3, ay + 2, 'k');
      set(21, ay, 'k'); set(20, ay + 1, 'c'); set(21, ay + 1, 'b'); set(20, ay + 2, 'k');
      // Big happy laughing mouth + rosy cheeks
      set(6, 13 + bob, 'R'); set(17, 13 + bob, 'R');
      set(10, 14 + bob, 'k'); set(11, 15 + bob, 'p'); set(12, 15 + bob, 'p'); set(13, 14 + bob, 'k');
      // Rotating confetti/sparkles!
      const spPos = [[2, 4], [21, 3], [11, 0], [2, 8], [22, 7], [4, 1], [19, 1], [1, 5]];
      drawSparkle(spPos[f][0], spPos[f][1], true);
      drawSparkle(spPos[(f + 4) % 8][0], spPos[(f + 4) % 8][1], false);
      if (f === 2 || f === 6) drawTinyHeart(19, 2);
    } else if (mood === 'love') {
      drawTailWag();
      // Sparkling heart eyes + twin floating hearts!
      set(7, 11 + bob, 'R'); set(8, 11 + bob, 'r'); set(7, 12 + bob, 'r'); set(8, 12 + bob, 'r');
      set(15, 11 + bob, 'R'); set(16, 11 + bob, 'r'); set(15, 12 + bob, 'r'); set(16, 12 + bob, 'r');
      set(10, 14 + bob, 'k'); set(11, 15 + bob, 'p'); set(12, 15 + bob, 'p'); set(13, 14 + bob, 'k');
      const h1y = 4 - (f % 4);
      const h2y = 5 - ((f + 2) % 4);
      drawTinyHeart(1, h1y);
      drawTinyHeart(19, h2y);
      if (f % 2 === 0) drawSparkle(12, 0, false);
    } else if (mood === 'sweat') {
      // Worried wide eyes + shaky bobbing blue sweat drop!
      set(7, 11, 'w'); set(8, 11, 'e'); set(7, 12, 'w'); set(8, 12, 'w');
      set(15, 11, 'w'); set(16, 11, 'e'); set(15, 12, 'w'); set(16, 12, 'w');
      // Nervous squiggly mouth
      set(10, 15, 'k'); set(11, 14, 'k'); set(12, 15, 'k'); set(13, 14, 'k');
      // Big animated blue sweat drop on forehead
      const sy = 5 + (f % 4);
      set(19, sy, 'w'); set(19, sy + 1, 'a'); set(20, sy + 1, 'a');
      set(19, sy + 2, 'a'); set(20, sy + 2, 'a');
      if (f % 2 === 0) set(2, 14, 'k');
    } else if (mood === 'wave') {
      drawTailWag();
      const wy = f % 2 === 0 ? 12 : 10;
      set(21, wy, 'c'); set(22, wy, 'k');
      set(21, wy + 1, 'b'); set(20, 13, 'b');
      drawTinyHeart(19, 4 - (f % 3));
      if (f % 4 === 1) drawSparkle(3, 3, true);
    } else if (mood === 'sleep') {
      set(6, 11, 'g'); set(7, 11, 'e'); set(8, 11, 'e'); set(9, 11, 'g');
      set(6, 12, 'g'); set(7, 12, 'g'); set(8, 12, 'g'); set(9, 12, 'g');
      set(14, 11, 'g'); set(15, 11, 'e'); set(16, 11, 'e'); set(17, 11, 'g');
      set(14, 12, 'g'); set(15, 12, 'g'); set(16, 12, 'g'); set(17, 12, 'g');
      const zy = 4 - (f % 4);
      set(19, zy, 'w'); set(20, zy, 'w'); set(21, zy, 'w');
      set(20, zy + 1, 'a');
      set(19, zy + 2, 'w'); set(20, zy + 2, 'w'); set(21, zy + 2, 'w');
    } else if (mood === 'bonk') {
      // Dizzy spinning X eyes + orbiting stars!
      set(7, 11, 'e'); set(8, 12, 'e'); set(8, 11, 'w'); set(7, 12, 'w');
      set(15, 11, 'e'); set(16, 12, 'e'); set(16, 11, 'w'); set(15, 12, 'w');
      const orbit = [[6, 1], [10, 0], [15, 0], [18, 1], [16, 2], [11, 3], [7, 2], [5, 1]];
      drawSparkle(orbit[f][0], orbit[f][1], true);
      drawSparkle(orbit[(f + 4) % 8][0], orbit[(f + 4) % 8][1], false);
      set(10, 15, 'k'); set(11, 14, 'k'); set(12, 14, 'k'); set(13, 15, 'k');
    } else if (mood === 'salon') {
      drawTailWag();
      drawSparkle(2, 5 + (f % 2), true);
      drawSparkle(21, 7 - (f % 2), true);
      set(2, 4 + (f % 2), 'm'); set(2, 6 + (f % 2), 'm');
    } else if (mood === 'bath') {
      drawTailWag();
      set(10, 1, 'g'); set(11, 1, 'g'); set(12, 1, 'G');
      set(9, 2, 'g'); set(10, 2, 'g'); set(11, 2, 'g'); set(12, 2, 'g'); set(13, 2, 'r');
      set(10, 3, 'o'); set(11, 3, 'g'); set(12, 3, 'o');
      set(2, 7 - (f % 4), 'a'); set(3, 6 - (f % 4), 'w');
      set(21, 3 + (f % 4), 'a'); set(22, 4 + (f % 4), 'w');
    } else if (mood === 'crown') {
      drawTailWag();
      for (let x = 8; x <= 15; x++) set(x, 4 + bob, 'k');
      for (let x = 9; x <= 14; x++) set(x, 3 + bob, 'g');
      set(9, 2 + bob, 'g'); set(11, 1 + bob, 'G'); set(12, 1 + bob, 'G'); set(14, 2 + bob, 'g');
      set(11, 2 + bob, 'r'); set(12, 2 + bob, 'r');
      set(9, 1 + bob, 'w'); set(14, 1 + bob, 'w');
      if (f % 2 === 0) { drawSparkle(2, 5, true); drawSparkle(21, 5, true); }
      else { drawSparkle(11, 0, true); drawTinyHeart(19, 2); }
    }

    return grid;
  }

  function renderDataUrl(mood = 'idle', frame = 0, outSize = 64) {
    const fi = frame % 8;
    const key = `${mood}_${fi}_${outSize}`;
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = outSize;
    c.height = outSize;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const grid = makeGrid(mood, fi);
    const scale = outSize / 24;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const col = PAL[grid[y][x]];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x * scale), Math.floor(y * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
    const url = c.toDataURL('image/png');
    cache.set(key, url);
    return url;
  }

  const animatedEls = [];
  let tickerStarted = false;
  let globalFrame = 0;

  function startTicker() {
    if (tickerStarted) return;
    tickerStarted = true;
    setInterval(() => {
      globalFrame = (globalFrame + 1) % 8;
      for (let i = animatedEls.length - 1; i >= 0; i--) {
        const item = animatedEls[i];
        if (!item.el.isConnected) {
          animatedEls.splice(i, 1);
          continue;
        }
        item.el.src = renderDataUrl(item.mood, globalFrame, item.size);
      }
    }, 220);
  }

  function createImg(mood = 'idle', size = 64, className = 'mc-pixel-monkey') {
    const img = document.createElement('img');
    img.src = renderDataUrl(mood, 0, size);
    img.width = size;
    img.height = size;
    img.alt = '';
    img.className = className;
    img.style.imageRendering = 'pixelated';
    animatedEls.push({ el: img, mood, size });
    startTicker();
    return img;
  }

  function setImgMood(img, mood, size = 64) {
    if (!img) return;
    const found = animatedEls.find(x => x.el === img);
    if (found) {
      found.mood = mood;
      found.size = size;
    } else {
      animatedEls.push({ el: img, mood, size });
      startTicker();
    }
    img.src = renderDataUrl(mood, globalFrame, size);
  }

  return { renderDataUrl, createImg, setImgMood };
})();

/* ==========================================================
   STHPixelCEO — Pickable Mini Pixel Jungle CEO ("CRIX")
   Matches attached photo: spiky jet-black/indigo hair,
   wide rectangular dark glasses w/ lavender glint, cheeky grin,
   silver chain necklace, white tee w/ burgundy "CRIX" mark,
   and dark hoodie lined in violet-purple!
   Moods: idle | mock | smug | tap | picked | gift
   ========================================================== */
window.STHPixelCEO = (function () {
  const cache = new Map();

  const PAL = {
    '.': null,
    'k': '#110f1b', // deep ink outline
    'h': '#1e1b2f', // jet-indigo hair
    'H': '#3f3868', // hair highlight sheen
    's': '#f4c6a4', // warm skin tone
    'S': '#d99e77', // skin shadow
    'b': '#f08a9e', // rosy cheek
    'g': '#201e30', // wide glasses frame
    'l': '#c6b0ff', // lavender city lens tint
    'L': '#f4eeff', // bright lens reflection
    'e': '#181022', // dark eyes
    'w': '#ffffff', // teeth / sparkle white
    'm': '#7c2032', // open laugh mouth / CRIX logo
    'j': '#221f36', // dark jacket/hoodie
    'J': '#3a345c', // jacket fold highlight
    'p': '#7c3fb8', // signature purple hood lining
    'P': '#b876ff', // bright purple hood rim
    't': '#f4f2f7', // white CRIX tee
    'n': '#c5cbe0', // silver chain necklace
    'y': '#ffd859', // gold gift ribbon / star
    'Y': '#fff5b0', // bright star glint
    'r': '#d92e46', // crimson gift box / alert !
    'R': '#ff6f85', // pink-red highlight
    'a': '#7de8ff'  // panic sweat drop
  };

  function makeGrid(mood, frame) {
    const f = frame % 8;
    const bounce =
      mood === 'mock' ? (f % 2 === 0 ? 0 : -1) :
      mood === 'tap' ? (f % 2 === 0 ? 1 : 0) :
      mood === 'picked' ? (f % 2 === 0 ? 1 : 0) :
      mood === 'idle' ? (f === 2 || f === 6 ? -1 : 0) :
      0;

    // Base 24x24 chibi Jungle CEO
    const rows = [
      '........k..k...k........',
      '......khkkhhkkkhk.......',
      '.....khHHhHHHHhhhk......',
      '....khhHHHHHHHHHHhk.....',
      '...khHHHhhhhhhhhHHhk....',
      '..khhHhhkkkkkkkkhhHhk...',
      '..khhhksssssssssskhk....',
      '...kkksgssssssssgskk....',
      '....ksggggkssggggksk....',
      '....ksgLlgeksgLlgksk....',
      '....ksglLeeksgleeksk....',
      '....ksggggkssggggksk....',
      '....ksbsssSSSSsssbk.....',
      '.....kssskwwwwksssk.....',
      '......kssSssssSssk......',
      '.....kpPkkSSnnSSkPpk....',
      '...kjPpjjktntntkjjpPjk..',
      '..kjJppjjktttttkjjppJjk.',
      '..kjjJjjktmmmmtkjjJjjk..',
      '..kjjjjjkttttttkjJjjjk..',
      '..kjjjjjkttttttkjjjjjk..',
      '...kjjjkkttttttkkjjjk...',
      '....kkk..kkkkkk..kkk....',
      '........................'
    ];

    const grid = Array.from({ length: 24 }, () => Array(24).fill('.'));
    for (let y = 0; y < 24; y++) {
      const ny = y + bounce;
      if (ny < 0 || ny >= 24) continue;
      for (let x = 0; x < 24; x++) {
        grid[ny][x] = rows[y][x];
      }
    }

    const set = (x, y, ch) => {
      if (y >= 0 && y < 24 && x >= 0 && x < 24) grid[y][x] = ch;
    };

    if (mood === 'idle') {
      // Natural blink on frame 3, diagonal lavender lens gleam on frames 1 & 5, cute finger wave on frames 6-7
      if (f === 3) {
        set(8, 9 + bounce, 'g'); set(9, 9 + bounce, 'e'); set(10, 9 + bounce, 'e');
        set(14, 9 + bounce, 'g'); set(15, 9 + bounce, 'e'); set(16, 9 + bounce, 'e');
      } else if (f === 1 || f === 5) {
        set(7, 9 + bounce, 'L'); set(8, 10 + bounce, 'l');
        set(14, 9 + bounce, 'L'); set(15, 10 + bounce, 'l');
      }
      if (f === 6 || f === 7) {
        // Cool little wave
        const wy = f === 6 ? 14 : 13;
        set(21, wy, 'k'); set(22, wy, 's'); set(22, wy + 1, 's'); set(21, wy + 2, 'j');
      }
    } else if (mood === 'smug') {
      // Anime glasses glint sweep + raised smug eyebrow + tiny sparkle!
      const gl = f % 4;
      for (let x = 7; x <= 10; x++) {
        set(x, 9, (x - 7 === gl || x - 7 === gl - 1) ? 'w' : 'L');
        set(x, 10, 'l');
      }
      for (let x = 14; x <= 17; x++) {
        set(x, 9, (x - 14 === gl || x - 14 === gl - 1) ? 'w' : 'L');
        set(x, 10, 'l');
      }
      // Cheeky lopsided smirk
      set(9, 13, 'k'); set(10, 13, 'w'); set(11, 13, 'w'); set(12, 12, 'k');
      // Hand pushing up glasses
      set(3, 12, 's'); set(4, 11, 's'); set(5, 10, 's'); set(2, 13, 'j');
      if (f % 2 === 0) {
        set(20, 4, 'w'); set(21, 3, 'Y'); set(22, 4, 'w'); set(21, 5, 'Y');
      } else {
        set(21, 3, 'w'); set(20, 2, 'y');
      }
    } else if (mood === 'mock') {
      // Smug bouncing > < laugh + wide HAHA mouth + pointing teasing finger + laugh sparkles!
      const dy = bounce;
      set(7, 9 + dy, 'l'); set(8, 9 + dy, 'e'); set(9, 10 + dy, 'e'); set(10, 9 + dy, 'e');
      set(7, 10 + dy, 'l'); set(8, 10 + dy, 'l'); set(9, 9 + dy, 'l');
      set(14, 9 + dy, 'e'); set(15, 10 + dy, 'e'); set(16, 9 + dy, 'e'); set(17, 9 + dy, 'l');
      set(14, 10 + dy, 'l'); set(15, 9 + dy, 'l'); set(16, 10 + dy, 'l');
      set(9, 13 + dy, 'k'); set(10, 13 + dy, 'w'); set(11, 13 + dy, 'w'); set(12, 13 + dy, 'w'); set(13, 13 + dy, 'k');
      set(10, 14 + dy, 'm'); set(11, 14 + dy, 'm'); set(12, 14 + dy, 'm');
      // Floating laugh marks & cheeky sparkles
      if (f % 2 === 0) {
        set(2, 7, 'Y'); set(3, 6, 'y'); set(1, 6, 'y');
        set(21, 5, 'w'); set(22, 4, 'y');
        set(22, 7, 'a'); // laughing tear drop!
      } else {
        set(2, 5, 'y'); set(3, 4, 'Y');
        set(21, 7, 'w'); set(22, 6, 'R');
        set(1, 8, 'a');
      }
      // Teasing pointing hand bobbing fast
      const py = f % 2 === 0 ? 15 : 14;
      set(0, py, 'k'); set(1, py, 's'); set(2, py, 's'); set(1, py + 1, 'k');
      set(22, 17 - (f % 2), 's'); set(23, 16 - (f % 2), 'k');
    } else if (mood === 'tap') {
      // Surprised bonked reaction! Wide O O eyes + red "!" + star pop!
      const dy = bounce;
      set(7, 9 + dy, 'w'); set(8, 9 + dy, 'e'); set(9, 9 + dy, 'w'); set(10, 9 + dy, 'L');
      set(7, 10 + dy, 'w'); set(8, 10 + dy, 'w'); set(9, 10 + dy, 'w');
      set(14, 9 + dy, 'L'); set(15, 9 + dy, 'w'); set(16, 9 + dy, 'e'); set(17, 9 + dy, 'w');
      set(14, 10 + dy, 'w'); set(15, 10 + dy, 'w'); set(16, 10 + dy, 'w');
      set(10, 13 + dy, 'k'); set(11, 13 + dy, 'm'); set(12, 13 + dy, 'k');
      set(20, 2, 'r'); set(20, 3, 'r'); set(20, 4, 'r'); set(20, 6, 'r');
      set(21, 2, 'R');
      if (f % 2 === 0) {
        set(2, 3, 'Y'); set(3, 2, 'y'); set(3, 4, 'y');
      } else {
        set(4, 1, 'Y'); set(1, 5, 'y');
      }
    } else if (mood === 'tap_dizzy') {
      // Dizzy spinning eyes + orbiting golden stars!
      set(7, 9, 'e'); set(8, 10, 'e'); set(9, 9, 'e'); set(10, 10, 'e');
      set(7, 10, 'w'); set(9, 10, 'w');
      set(14, 9, 'e'); set(15, 10, 'e'); set(16, 9, 'e'); set(17, 10, 'e');
      set(14, 10, 'w'); set(16, 10, 'w');
      // Wavy dizzy mouth
      set(9, 13, 'k'); set(10, 14, 'k'); set(11, 13, 'k'); set(12, 14, 'k'); set(13, 13, 'k');
      const orbit = [[6, 0], [12, 0], [18, 1], [20, 3], [16, 2], [11, 1], [7, 2], [3, 2]];
      const s1 = orbit[f];
      const s2 = orbit[(f + 4) % 8];
      set(s1[0], s1[1], 'Y'); set(s1[0] + 1, s1[1], 'y');
      set(s2[0], s2[1], 'w'); set(s2[0], s2[1] + 1, 'y');
    } else if (mood === 'tap_annoyed') {
      // Furrowed angry brows + squinted eyes + grumbling pout + pulsing comic vein mark!
      set(7, 8, 'k'); set(8, 8, 'k'); set(9, 9, 'k'); set(10, 9, 'k');
      set(14, 9, 'k'); set(15, 9, 'k'); set(16, 8, 'k'); set(17, 8, 'k');
      set(8, 10, 'e'); set(9, 10, 'e'); set(15, 10, 'e'); set(16, 10, 'e');
      set(9, 13, 'k'); set(10, 13, 'k'); set(11, 13, 'k'); set(12, 13, 'k');
      // Comic anger cross mark pulsing in corner
      const vx = f % 2 === 0 ? 19 : 20;
      set(vx, 3, 'r'); set(vx + 2, 3, 'r');
      set(vx + 1, 4, 'R');
      set(vx, 5, 'r'); set(vx + 2, 5, 'r');
      // Little steam puff on alternating frames
      if (f % 2 === 0) { set(2, 6, 'w'); set(3, 5, 'w'); }
      else { set(1, 4, 'w'); set(2, 3, 'w'); }
    } else if (mood === 'picked') {
      // BEING PICKED UP! Wide startled eyes, waving flailing arms, kicking little legs, pinch-lift sparkle above hair & sweat drop!
      const dy = bounce;
      // Startled wide eyes looking up/sideways!
      set(7, 9 + dy, 'w'); set(8, 9 + dy, 'w'); set(9, 9 + dy, 'e'); set(10, 9 + dy, 'L');
      set(7, 10 + dy, 'w'); set(8, 10 + dy, 'w'); set(9, 10 + dy, 'w');
      set(14, 9 + dy, 'L'); set(15, 9 + dy, 'w'); set(16, 9 + dy, 'e'); set(17, 9 + dy, 'w');
      set(14, 10 + dy, 'w'); set(15, 10 + dy, 'w'); set(16, 10 + dy, 'w');
      // Screaming open "O" mouth!
      set(10, 13 + dy, 'k'); set(11, 13 + dy, 'm'); set(12, 13 + dy, 'k');
      set(10, 14 + dy, 'k'); set(11, 14 + dy, 'm'); set(12, 14 + dy, 'k');
      // Flailing arms raised up high alternating!
      if (f % 2 === 0) {
        set(1, 13, 'k'); set(1, 14, 's'); set(2, 14, 's'); set(2, 15, 'j');
        set(22, 11, 'k'); set(21, 12, 's'); set(22, 12, 's'); set(21, 13, 'j');
      } else {
        set(1, 11, 'k'); set(1, 12, 's'); set(2, 12, 's'); set(2, 13, 'j');
        set(22, 14, 'k'); set(21, 14, 's'); set(22, 15, 's'); set(21, 16, 'j');
      }
      // Cute dangling kicking shoes at the bottom!
      const lx = f % 2 === 0 ? 8 : 7;
      const rx = f % 2 === 0 ? 15 : 16;
      set(lx, 22, 'j'); set(lx + 1, 22, 'j'); set(lx, 23, 'k'); set(lx + 1, 23, 'w');
      set(rx, 22, 'j'); set(rx + 1, 22, 'j'); set(rx, 23, 'w'); set(rx + 1, 23, 'k');
      // Cartoon pinch-lift stress marks above spiky hair!
      set(10, 0, 'w'); set(13, 0, 'w');
      if (f % 2 === 0) { set(11, 0, 'Y'); set(12, 0, 'Y'); }
      // Frantic blue sweat drops flying off sides!
      set(20 + (f % 2), 6 + (f % 2), 'a');
      set(20 + (f % 2), 5 + (f % 2), 'w');
      set(2 - (f % 2), 8, 'a');
    } else if (mood === 'gift') {
      // Warm sheepish smile + holding out a gleaming golden-crimson gift box!
      set(9, 13, 'k'); set(10, 13, 'w'); set(11, 13, 'w'); set(12, 13, 'w'); set(13, 13, 'k');
      const gx = 16;
      const gy = (f % 2 === 0) ? 14 : 13;
      for (let x = 0; x <= 6; x++) {
        set(gx + x, gy, 'k');
        set(gx + x, gy + 6, 'k');
      }
      for (let y = 1; y <= 5; y++) {
        set(gx, gy + y, 'k');
        set(gx + 6, gy + y, 'k');
        for (let x = 1; x <= 5; x++) {
          set(gx + x, gy + y, (x === 3 || y === 3) ? 'y' : 'r');
        }
      }
      set(gx + 2, gy - 1, 'y'); set(gx + 4, gy - 1, 'y'); set(gx + 3, gy, 'Y');
      if (f % 2 === 0) {
        set(22, gy - 2, 'Y'); set(20, gy - 3, 'y');
      } else {
        set(23, gy, 'w'); set(19, gy - 2, 'Y');
      }
    } else if (mood === 'dance') {
      // Grooving victory/banter dance! Happy ^ ^ eyes, big grin, swaying arms & floating musical notes!
      const sway = f % 2 === 0 ? 0 : 1;
      set(7, 9 + sway, 'l'); set(8, 8 + sway, 'e'); set(9, 9 + sway, 'e'); set(10, 9 + sway, 'l');
      set(14, 9 + sway, 'l'); set(15, 8 + sway, 'e'); set(16, 9 + sway, 'e'); set(17, 9 + sway, 'l');
      set(9, 13 + sway, 'k'); set(10, 13 + sway, 'w'); set(11, 13 + sway, 'w'); set(12, 13 + sway, 'w'); set(13, 13 + sway, 'k');
      // Alternating raised disco arms!
      if (f % 2 === 0) {
        set(1, 11, 'k'); set(1, 12, 's'); set(2, 13, 'j'); set(2, 14, 'j');
        set(21, 15, 'j'); set(22, 14, 's'); set(22, 13, 'k');
        set(2, 4, 'Y'); set(2, 5, 'y'); set(3, 5, 'y');
        set(20, 2, 'P'); set(21, 2, 'P'); set(20, 3, 'p');
      } else {
        set(2, 15, 'j'); set(1, 14, 's'); set(1, 13, 'k');
        set(22, 11, 'k'); set(22, 12, 's'); set(21, 13, 'j'); set(21, 14, 'j');
        set(2, 2, 'P'); set(3, 2, 'P'); set(2, 3, 'p');
        set(20, 4, 'Y'); set(20, 5, 'y'); set(21, 5, 'y');
      }
    } else if (mood === 'sip') {
      // Chill coffee/cocoa sip while judging your moves!
      set(8, 9, 'g'); set(9, 9, 'e'); set(10, 9, 'e');
      set(14, 9, 'g'); set(15, 9, 'e'); set(16, 9, 'e');
      // Little ceramic mug held up near mouth
      const my = (f === 2 || f === 3 || f === 6) ? 12 : 14;
      set(14, my, 'w'); set(15, my, 'w'); set(16, my, 'w'); set(17, my, 'w');
      set(14, my + 1, 'w'); set(15, my + 1, 'm'); set(16, my + 1, 'm'); set(17, my + 1, 'w');
      set(14, my + 2, 'w'); set(15, my + 2, 'w'); set(16, my + 2, 'w'); set(18, my + 1, 'n');
      set(14, my + 3, 'k'); set(15, my + 3, 'k'); set(16, my + 3, 'k'); set(17, my + 3, 'k');
      // Cozy rising steam curl!
      const sx = f % 2 === 0 ? 15 : 16;
      set(sx, my - 2, 'w'); set(sx + (f % 2 === 0 ? 1 : -1), my - 4, 'L');
      if (f % 4 < 2) set(16, my - 3, 'w');
    } else if (mood === 'scheme') {
      // Villainous rubbing-hands smirk + purple glow aura + lightning glint!
      set(7, 8, 'k'); set(8, 9, 'k'); set(9, 9, 'k');
      set(14, 9, 'k'); set(15, 9, 'k'); set(16, 8, 'k');
      set(8, 10, 'P'); set(9, 10, 'p'); set(15, 10, 'P'); set(16, 10, 'p');
      // Evil mischievous grin
      set(9, 13, 'k'); set(10, 14, 'w'); set(11, 14, 'w'); set(12, 14, 'w'); set(13, 13, 'k');
      // Rubbing hands together in front of chest
      const hx = f % 2 === 0 ? 11 : 12;
      set(hx - 1, 16, 's'); set(hx, 16, 's'); set(hx + 1, 16, 's');
      set(hx - 1, 17, 'S'); set(hx, 17, 's'); set(hx + 1, 17, 'S');
      // Floating purple sabotage sparks
      if (f % 2 === 0) {
        set(2, 5, 'P'); set(3, 6, 'p'); set(21, 5, 'P'); set(22, 4, 'w');
      } else {
        set(1, 6, 'w'); set(2, 7, 'P'); set(20, 4, 'p'); set(21, 6, 'P');
      }
    } else if (mood === 'clap') {
      // Slow impressed clap!
      const open = f % 2 === 0;
      set(7, 9, 'L'); set(8, 9, 'e'); set(9, 9, 'l');
      set(14, 9, 'L'); set(15, 9, 'e'); set(16, 9, 'l');
      set(9, 13, 'k'); set(10, 13, 'w'); set(11, 13, 'w'); set(12, 13, 'k');
      if (open) {
        set(8, 16, 's'); set(9, 16, 's'); set(14, 16, 's'); set(15, 16, 's');
      } else {
        set(11, 15, 's'); set(12, 15, 's'); set(11, 16, 'S'); set(12, 16, 'S');
        set(10, 14, 'Y'); set(13, 14, 'Y'); set(11, 13, 'w');
      }
      if (f % 2 === 1) { set(20, 4, 'y'); set(3, 4, 'y'); }
    } else if (mood === 'panic') {
      // Sweating panicked CEO when you pull a huge combo or beat his boss stage!
      const sh = f % 2 === 0 ? 0 : 1;
      set(7, 9, 'w'); set(8, 9, 'e'); set(9, 9, 'w'); set(10, 9, 'w');
      set(14, 9, 'w'); set(15, 9, 'e'); set(16, 9, 'w'); set(17, 9, 'w');
      set(7, 10, 'w'); set(8, 10, 'w'); set(9, 10, 'w');
      set(14, 10, 'w'); set(15, 10, 'w'); set(16, 10, 'w');
      // Screaming zigzag mouth
      set(9, 13, 'k'); set(10, 14, 'm'); set(11, 13, 'w'); set(12, 14, 'm'); set(13, 13, 'k');
      // Double sweat drops flying!
      set(20, 6 + sh, 'a'); set(21, 5 + sh, 'w'); set(2, 7 + (1 - sh), 'a'); set(1, 6 + (1 - sh), 'w');
      // Hands holding spiky hair in disbelief!
      set(3, 8 + sh, 's'); set(4, 7 + sh, 's'); set(19, 7 + (1 - sh), 's'); set(20, 8 + (1 - sh), 's');
      set(20, 2, 'r'); set(20, 3, 'r'); set(20, 5, 'r');
    } else if (mood === 'cool') {
      // Extra slick tinted lavender sunglasses gleam + thumbs up!
      const gl = (f % 6);
      for (let x = 7; x <= 10; x++) {
        set(x, 9, x - 7 === gl ? 'w' : 'g');
        set(x, 10, x - 7 === gl - 1 ? 'L' : 'g');
      }
      for (let x = 14; x <= 17; x++) {
        set(x, 9, x - 14 === gl ? 'w' : 'g');
        set(x, 10, x - 14 === gl - 1 ? 'L' : 'g');
      }
      // Subtle confident grin
      set(10, 13, 'w'); set(11, 13, 'w'); set(12, 13, 'w'); set(13, 12, 'k');
      // Thumbs-up hand
      const ty = f % 2 === 0 ? 15 : 14;
      set(21, ty - 1, 's'); set(21, ty, 's'); set(22, ty, 's'); set(22, ty + 1, 'S'); set(20, ty + 1, 'j');
      if (f % 3 === 0) { set(20, 3, 'Y'); set(21, 4, 'w'); set(2, 4, 'P'); }
    }

    return grid;
  }

  function renderDataUrl(mood = 'idle', frame = 0, outSize = 72) {
    const fi = frame % 8;
    const key = `ceo_${mood}_${fi}_${outSize}`;
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = outSize;
    c.height = outSize;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const grid = makeGrid(mood, fi);
    const scale = outSize / 24;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const col = PAL[grid[y][x]];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x * scale), Math.floor(y * scale), Math.ceil(scale), Math.ceil(scale));
      }
    }
    const url = c.toDataURL('image/png');
    cache.set(key, url);
    return url;
  }

  const animatedEls = [];
  let tickerStarted = false;
  let globalFrame = 0;

  function startTicker() {
    if (tickerStarted) return;
    tickerStarted = true;
    setInterval(() => {
      globalFrame = (globalFrame + 1) % 8;
      for (let i = animatedEls.length - 1; i >= 0; i--) {
        const item = animatedEls[i];
        if (!item.el.isConnected) {
          animatedEls.splice(i, 1);
          continue;
        }
        item.el.src = renderDataUrl(item.mood, globalFrame, item.size);
      }
    }, 210);
  }

  function createImg(mood = 'idle', size = 72, className = 'mc-pixel-ceo') {
    const img = document.createElement('img');
    img.src = renderDataUrl(mood, 0, size);
    img.width = size;
    img.height = size;
    img.alt = 'Jungle CEO';
    img.className = className;
    img.style.imageRendering = 'pixelated';
    img.draggable = false;
    animatedEls.push({ el: img, mood, size });
    startTicker();
    return img;
  }

  function setImgMood(img, mood, size = 72) {
    if (!img) return;
    const found = animatedEls.find(x => x.el === img);
    if (found) {
      found.mood = mood;
      found.size = size;
    } else {
      animatedEls.push({ el: img, mood, size });
      startTicker();
    }
    img.src = renderDataUrl(mood, globalFrame, size);
  }

  return { renderDataUrl, createImg, setImgMood };
})();
