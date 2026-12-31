/* ==========================================================
   MONKEY CRUSH — 30 Handcrafted Levels Across 6 Worlds
   Each world matches one of STH's real storybook chapters.
   Works in both Browser (window.STHMatchLevels) and Node.
   ========================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.STHMatchLevels = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const WORLDS = [
    {
      id: 0,
      name: 'Banana Jungle',
      subtitle: 'Sunlit vines, ripe bananas & swinging monkeys',
      bg: 'assets/mc-bg-jungle.jpg?v=1',
      accent: '#ffe066',
      tint: 'rgba(10, 32, 22, 0.34)',
      mascot: 'assets/sth-peek.webp?v=9',
      pixelMood: 'idle',
      start: 1,
      end: 5,
      companions: [
        { src: 'assets/mc-comp/run.webp?v=1', quip: 'Bananas ahead!' },
        { src: 'assets/mc-comp/peek.webp?v=1', quip: 'Match 4!' }
      ],
      ornament: {
        title: 'Starlight Banana',
        short: 'Banana Star',
        color: '#e6b44c',
        perkKey: 'score10',
        perkLabel: '+10% match score on every level',
        img: 'assets/sth-mem-wave.webp?v=9',
        note: 'First world cleared! Nobody spots ripe bananas—or makes everyone smile—quite like you, Monkey.'
      },
      postcard: {
        title: 'Jungle Monkey Unlocked!',
        img: 'assets/sth-mem-wave.webp?v=9',
        note: 'First world cleared! Nobody spots ripe bananas—or makes everyone smile—quite like you, Monkey.'
      }
    },
    {
      id: 1,
      name: 'Treehouse Village',
      subtitle: 'Lantern bridges, pine trees & playful chaos',
      bg: 'assets/mc-bg-village.jpg?v=1',
      accent: '#ffcf70',
      tint: 'rgba(26, 22, 12, 0.34)',
      mascot: 'assets/sth-trip.webp?v=9',
      pixelMood: 'bonk',
      start: 6,
      end: 10,
      companions: [
        { src: 'assets/mc-comp/trip.webp?v=1', quip: 'Whoops—tripped!' },
        { src: 'assets/mc-comp/bonk.webp?v=1', quip: 'Band-Aid pls!' }
      ],
      ornament: {
        title: 'Treehouse Bell',
        short: 'Village Bell',
        color: '#c84b4b',
        perkKey: 'moves1',
        perkLabel: '+1 extra move at the start of every level',
        img: 'assets/sth-mem-hug.webp?v=9',
        note: 'Even after a thousand tiny trips & bonks, you bounce right back laughing. That is your superpower.'
      },
      postcard: {
        title: 'Clumsy Legend Badge',
        img: 'assets/sth-mem-hug.webp?v=9',
        note: 'Even after a thousand tiny trips & bonks, you bounce right back laughing. That is your superpower.'
      }
    },
    {
      id: 2,
      name: 'Blossom Salon',
      subtitle: 'Cherry petals, sweet snacks & golden snips',
      bg: 'assets/mc-bg-salon.jpg?v=1',
      accent: '#f0b6d4',
      tint: 'rgba(34, 18, 42, 0.34)',
      mascot: 'assets/sth-hair-pose.webp?v=9',
      pixelMood: 'salon',
      start: 11,
      end: 15,
      companions: [
        { src: 'assets/mc-comp/hair-pose.webp?v=1', quip: 'Blowout time!' },
        { src: 'assets/mc-comp/hair-blow.webp?v=1', quip: 'Snip snip!' }
      ],
      ornament: {
        title: 'Blossom Bauble',
        short: 'Salon Bauble',
        color: '#e57aa6',
        perkKey: 'combo20',
        perkLabel: '+20% bonus points on cascade combos',
        img: 'assets/sth-mem-letter.webp?v=9',
        note: 'You turn ordinary days into glowing salon transformations. Thank you for always bringing your sparkle.'
      },
      postcard: {
        title: 'VIP Stylist Award',
        img: 'assets/sth-mem-letter.webp?v=9',
        note: 'You turn ordinary days into glowing salon transformations. Thank you for always bringing your sparkle.'
      }
    },
    {
      id: 3,
      name: 'Duck Lagoon',
      subtitle: 'Rainbow waterfalls, bubbles & rubber ducks',
      bg: 'assets/mc-bg-bath.jpg?v=1',
      accent: '#7bf1ff',
      tint: 'rgba(6, 36, 48, 0.32)',
      mascot: 'assets/sth-robe.webp?v=9',
      pixelMood: 'bath',
      start: 16,
      end: 20,
      companions: [
        { src: 'assets/mc-comp/robe.webp?v=1', quip: '5 more min!' },
        { src: 'assets/mc-comp/shy.webp?v=1', quip: 'Quack quack!' }
      ],
      ornament: {
        title: 'Lagoon Drop Globe',
        short: 'Bath Globe',
        color: '#4fc3e8',
        perkKey: 'coins15',
        perkLabel: '+15 extra Banana Coins after every win',
        img: 'assets/sth-mem-globe.webp?v=9',
        note: 'Extra bubbles, rubber ducks, and zero rushing—you officially earned a forever luxury bath pass.'
      },
      postcard: {
        title: 'Bath Queen Certificate',
        img: 'assets/sth-mem-globe.webp?v=9',
        note: 'Extra bubbles, rubber ducks, and zero rushing—you officially earned a forever luxury bath pass.'
      }
    },
    {
      id: 4,
      name: 'Dreamy Clouds',
      subtitle: 'Crescent moon hammocks & midnight snacks',
      bg: 'assets/mc-bg-dream.jpg?v=1',
      accent: '#ffb3c6',
      tint: 'rgba(22, 18, 48, 0.38)',
      mascot: 'assets/sth-sleep.webp?v=9',
      pixelMood: 'sleep',
      start: 21,
      end: 25,
      companions: [
        { src: 'assets/mc-comp/sleep.webp?v=1', quip: 'Zzz… 7 alarms!' },
        { src: 'assets/mc-comp/burrito.webp?v=1', quip: 'Burrito mode!' }
      ],
      ornament: {
        title: 'Crescent Lullaby',
        short: 'Dream Moon',
        color: '#f2ead4',
        perkKey: 'hintFast',
        perkLabel: 'Faster hints & +1 extra move on every level',
        img: 'assets/sth-mem-heart.webp?v=9',
        note: 'May every nap be cozy, every blanket warm, and every dream soft as clouds under the moon.'
      },
      postcard: {
        title: 'Champion of Snooze',
        img: 'assets/sth-mem-heart.webp?v=9',
        note: 'May every nap be cozy, every blanket warm, and every dream soft as clouds under the moon.'
      }
    },
    {
      id: 5,
      name: 'Aurora Peak',
      subtitle: 'Celestial banana shrine under glowing skies',
      bg: 'assets/mc-bg-aurora.jpg?v=1',
      accent: '#ffe47a',
      tint: 'rgba(8, 16, 38, 0.34)',
      mascot: 'assets/sth-fin-jump.webp?v=9',
      pixelMood: 'crown',
      start: 26,
      end: 30,
      companions: [
        { src: 'assets/mc-comp/fin-lantern.webp?v=1', quip: 'Aurora sky!' },
        { src: 'assets/mc-comp/fin-jump.webp?v=1', quip: 'Crown time!' }
      ],
      ornament: {
        title: 'Aurora Crown Star',
        short: 'Crown Topper',
        color: '#ffd966',
        perkKey: 'score25',
        perkLabel: '+25% grand score & golden tree topper',
        img: 'assets/sth-mem-star.webp?v=9',
        note: 'You conquered all 30 levels! Hope this little game makes you grin anytime you miss Christmas magic.'
      },
      postcard: {
        title: 'Aurora Crown Champion',
        img: 'assets/sth-mem-star.webp?v=9',
        note: 'You conquered all 30 levels! Hope this little game makes you grin anytime you miss Christmas magic.'
      }
    }
  ];

  // Parse compact ASCII layout grids into cell feature maps.
  // Legend:
  //   '.' = normal cell
  //   '#' = hole (void / unplayable)
  //   'j' = single suds (jelly 1)
  //   'J' = double suds (jelly 2)
  //   'f' = frosting 1 (hair foam)
  //   'F' = frosting 2 (thick foam)
  //   'l' = bubble lock (1)
  //   'L' = bubble lock + single suds
  //   'b' = blanket burrito (chocolate spreader)
  //   'E' = ingredient exit arrow at bottom of column (normal cell)
  //   'G' = starting gift ingredient on cell
  //   'S' = starting horizontal striped
  //   'V' = starting vertical striped
  //   'C' = starting color bomb
  //   'W' = starting wrapped bomb
  function parseLayout(rows) {
    const h = rows.length;
    const w = rows[0].length;
    const holes = [];
    const jelly = [];
    const frosting = [];
    const locks = [];
    const blankets = [];
    const exits = [];
    const preset = [];

    for (let r = 0; r < h; r++) {
      const line = rows[r];
      for (let c = 0; c < w; c++) {
        const ch = line[c] || '.';
        if (ch === '#') holes.push([r, c]);
        else if (ch === 'j') jelly.push([r, c, 1]);
        else if (ch === 'J') jelly.push([r, c, 2]);
        else if (ch === 'f') frosting.push([r, c, 1]);
        else if (ch === 'F') frosting.push([r, c, 2]);
        else if (ch === 'l') locks.push([r, c, 1]);
        else if (ch === 'L') { locks.push([r, c, 1]); jelly.push([r, c, 1]); }
        else if (ch === 'b') blankets.push([r, c]);
        else if (ch === 'E') exits.push([r, c]);
        else if (ch === 'G') preset.push([r, c, 'ingredient']);
        else if (ch === 'S') preset.push([r, c, 'stripedH']);
        else if (ch === 'V') preset.push([r, c, 'stripedV']);
        else if (ch === 'C') preset.push([r, c, 'color']);
        else if (ch === 'W') preset.push([r, c, 'wrapped']);
      }
    }
    return { rows: h, cols: w, holes, jelly, frosting, locks, blankets, exits, preset };
  }

  function makeLevel(cfg) {
    const layout = parseLayout(cfg.layout);
    const exits = cfg.exits ? cfg.exits : (layout.exits.length ? layout.exits : []);
    // Auto-place bottom exits for ingredient levels if none marked
    const finalExits = (cfg.objectives.some(o => o.type === 'ingredients') && exits.length === 0)
      ? Array.from({ length: layout.cols }, (_, c) => [layout.rows - 1, c]).filter(([r, c]) =>
          !layout.holes.some(([hr, hc]) => hr === r && hc === c)
        )
      : exits;

    const world = WORLDS.find(w => cfg.id >= w.start && cfg.id <= w.end) || WORLDS[0];
    const tileTypes = (Array.isArray(cfg.tileTypes) && cfg.tileTypes.length >= 3)
      ? cfg.tileTypes.slice()
      : Array.from({ length: cfg.colors || 5 }, (_, i) => i);
    return {
      id: cfg.id,
      worldId: world.id,
      name: cfg.name,
      tip: cfg.tip || '',
      rows: layout.rows,
      cols: layout.cols,
      colors: tileTypes.length,
      tileTypes,
      moves: cfg.moves,
      stars: cfg.stars,
      objectives: cfg.objectives,
      holes: layout.holes,
      jelly: layout.jelly,
      frosting: layout.frosting,
      locks: layout.locks,
      blankets: layout.blankets,
      exits: finalExits,
      preset: layout.preset,
      blanketCap: cfg.blanketCap || 10,
      rewardBooster: cfg.id % 5 === 0
    };
  }

  // Tile type ids:
  // 0: banana (Golden Banana)
  // 1: monkey (Monkey Face)
  // 2: drop   (Bath Drop)
  // 3: alarm  (Alarm Clock)
  // 4: scissors (Salon Scissors)
  // 5: slip   (Oops Band-Aid)
  // 6: tree   (Pine Tree — unlocks Level 6!)
  // 7: snack  (Strawberry Snack — unlocks Level 11!)
  const LEVELS = [
    // ================= WORLD 1: SNOWY FOREST (1-5) =================
    makeLevel({
      id: 1,
      name: 'First Bananas',
      tip: 'Swap two neighboring tiles to match 3 or more.',
      colors: 4,
      moves: 20,
      stars: [1200, 2600, 4400],
      objectives: [{ type: 'score', target: 1200 }],
      layout: [
        '........',
        '........',
        '...S....',
        '........',
        '........',
        '........',
        '........',
        '........'
      ]
    }),
    makeLevel({
      id: 2,
      name: 'Fairy Light Pop',
      tip: 'Match 4 in a line to forge a Striped Ribbon blaster!',
      colors: 4,
      moves: 22,
      stars: [1800, 3600, 6000],
      objectives: [
        { type: 'color', color: 0, target: 16 },
        { type: 'color', color: 1, target: 16 }
      ],
      layout: [
        '#......#',
        '........',
        '........',
        '........',
        '........',
        '........',
        '........',
        '#......#'
      ]
    }),
    makeLevel({
      id: 3,
      name: 'Suds on Snow',
      tip: 'Match tiles sitting on glowing suds to scrub them away.',
      colors: 5,
      moves: 22,
      stars: [2200, 4200, 6800],
      objectives: [{ type: 'jelly' }],
      layout: [
        '........',
        '........',
        '..jjjj..',
        '..jjjj..',
        '..jjjj..',
        '........',
        '........',
        '........'
      ]
    }),
    makeLevel({
      id: 4,
      name: 'Duck & Cover',
      tip: 'Match a 2x2 square to summon a flying Rubber Duck!',
      colors: 5,
      moves: 24,
      stars: [2800, 5200, 8200],
      objectives: [{ type: 'jelly' }, { type: 'color', color: 2, target: 18 }],
      layout: [
        '##....##',
        '#..jj..#',
        '..jjjj..',
        '..j..j..',
        '..j..j..',
        '..jjjj..',
        '#..jj..#',
        '##....##'
      ]
    }),
    makeLevel({
      id: 5,
      name: 'Rainbow Banana',
      tip: 'Match 5 in a straight line to create a Disco Color Bomb!',
      colors: 5,
      moves: 24,
      stars: [3800, 6800, 10500],
      objectives: [
        { type: 'score', target: 3800 },
        { type: 'special', target: 3 }
      ],
      layout: [
        '........',
        '........',
        '...C....',
        '........',
        '..j..j..',
        '..j..j..',
        '........',
        '........'
      ]
    }),

    // ================= WORLD 2: CLUMSY VILLAGE (6-10) =================
    makeLevel({
      id: 6,
      name: 'Pine Tree Parade',
      tip: 'Pine Trees have arrived! Match 3+ evergreens & band-aids.',
      tileTypes: [0, 1, 2, 3, 5, 6],
      moves: 24,
      stars: [3000, 5600, 8800],
      objectives: [
        { type: 'color', color: 6, target: 18 },
        { type: 'color', color: 0, target: 18 }
      ],
      layout: [
        '........',
        '.j....j.',
        '..j..j..',
        '...##...',
        '...##...',
        '..j..j..',
        '.j....j.',
        '........'
      ]
    }),
    makeLevel({
      id: 7,
      name: 'Foam Fence',
      tip: 'Match right beside Hair Foam to pop it open.',
      tileTypes: [0, 1, 2, 3, 6],
      moves: 25,
      stars: [3400, 6200, 9600],
      objectives: [{ type: 'frosting' }],
      layout: [
        '........',
        '........',
        '.ff..ff.',
        '.f....f.',
        '.f.jj.f.',
        '.ff..ff.',
        '........',
        '........'
      ]
    }),
    makeLevel({
      id: 8,
      name: 'Slippery Crossing',
      tip: 'Double suds take two matches (or one mega blast) to clear.',
      colors: 5,
      moves: 26,
      stars: [4200, 7400, 11200],
      objectives: [{ type: 'jelly' }],
      layout: [
        '........',
        '...jj...',
        '..jJJj..',
        '.jJ..Jj.',
        '.jJ..Jj.',
        '..jJJj..',
        '...jj...',
        '........'
      ]
    }),
    makeLevel({
      id: 9,
      name: 'Gift Delivery',
      tip: 'Drop the Gift Box all the way down to the golden arrow!',
      colors: 5,
      moves: 26,
      stars: [3600, 6500, 10200],
      objectives: [{ type: 'ingredients', target: 2 }],
      layout: [
        '..G..G..',
        '........',
        '.f....f.',
        '..f..f..',
        '........',
        '........',
        '........',
        '..E..E..'
      ]
    }),
    makeLevel({
      id: 10,
      name: 'Bonk Boulevard',
      tip: 'Combine Striped + Wrapped for a giant 3x3 cross blast!',
      tileTypes: [0, 1, 3, 5, 6],
      moves: 25,
      stars: [5000, 8600, 13000],
      objectives: [{ type: 'jelly' }, { type: 'frosting' }],
      layout: [
        '#..ff..#',
        '..fJJf..',
        '.f.jj.f.',
        '..SW....',
        '..jjjj..',
        '.f.jj.f.',
        '..fJJf..',
        '#..ff..#'
      ]
    }),

    // ================= WORLD 3: HAIR STUDIO (11-15) =================
    makeLevel({
      id: 11,
      name: 'Fresh Trim & Treats',
      tip: 'New Snack tile unlocked! Match it while clearing bubble locks.',
      tileTypes: [0, 1, 2, 4, 7],
      moves: 24,
      stars: [3600, 6800, 10500],
      objectives: [
        { type: 'locks' },
        { type: 'color', color: 7, target: 20 }
      ],
      layout: [
        '........',
        '.l....l.',
        '..l..l..',
        '...ll...',
        '...ll...',
        '..l..l..',
        '.l....l.',
        '........'
      ]
    }),
    makeLevel({
      id: 12,
      name: 'Salon Mirror',
      tip: 'Use Ducks or Striped ribbons to snip locked center tiles.',
      colors: 5,
      moves: 26,
      stars: [4200, 7600, 11800],
      objectives: [{ type: 'jelly' }, { type: 'locks' }],
      layout: [
        '##....##',
        '#.jjjj.#',
        '..jLLj..',
        '..jLLj..',
        '..jLLj..',
        '..jLLj..',
        '#.jjjj.#',
        '##....##'
      ]
    }),
    makeLevel({
      id: 13,
      name: 'Blowout Blitz',
      tip: 'Thick 2-layer foam takes two hits from adjacent matches.',
      tileTypes: [0, 1, 4, 6, 7],
      moves: 26,
      stars: [4600, 8200, 12600],
      objectives: [{ type: 'frosting' }, { type: 'color', color: 4, target: 20 }],
      layout: [
        '........',
        '.F.ff.F.',
        '..f..f..',
        '.F.VV.F.',
        '..f..f..',
        '.F.ff.F.',
        '........',
        '........'
      ]
    }),
    makeLevel({
      id: 14,
      name: 'VIP Styling',
      tip: 'Special + Color Bomb turns every matching tile into blasters!',
      tileTypes: [0, 1, 2, 4, 6, 7],
      moves: 26,
      stars: [5400, 9200, 14000],
      objectives: [
        { type: 'special', target: 4 },
        { type: 'locks' }
      ],
      layout: [
        '........',
        '..l..l..',
        '.l.C..l.',
        '........',
        '..fFFf..',
        '.l....l.',
        '..l..l..',
        '........'
      ]
    }),
    makeLevel({
      id: 15,
      name: 'Studio Showdown',
      tip: 'Clear the foam, deliver the gifts, claim the salon crown!',
      colors: 5,
      moves: 28,
      stars: [5800, 10000, 15200],
      objectives: [
        { type: 'ingredients', target: 3 },
        { type: 'frosting' }
      ],
      layout: [
        '.G..G..G',
        '........',
        '.FF..FF.',
        '........',
        '..F..F..',
        'l..ff..l',
        '........',
        '.E..E..E'
      ]
    }),

    // ================= WORLD 4: BATH & BUBBLES (16-20) =================
    makeLevel({
      id: 16,
      name: 'Bubble Bath',
      tip: '2x2 squares summon Ducks that dive right onto suds!',
      colors: 5,
      moves: 26,
      stars: [4800, 8600, 13400],
      objectives: [{ type: 'jelly' }],
      layout: [
        '.j.jj.j.',
        'j.jjjj.j',
        '.jJJJJj.',
        'jjJ..Jjj',
        'jjJ..Jjj',
        '.jJJJJj.',
        'j.jjjj.j',
        '.j.jj.j.'
      ]
    }),
    makeLevel({
      id: 17,
      name: 'Rubber Duck Bay',
      tip: 'Match Bath Drops and Snacks around the island gaps.',
      tileTypes: [0, 1, 2, 6, 7],
      moves: 25,
      stars: [4800, 8800, 13200],
      objectives: [
        { type: 'color', color: 2, target: 24 },
        { type: 'color', color: 7, target: 20 }
      ],
      layout: [
        '...##...',
        '..j..j..',
        '.j.ff.j.',
        '#..##..#',
        '#..##..#',
        '.j.ff.j.',
        '..j..j..',
        '...##...'
      ]
    }),
    makeLevel({
      id: 18,
      name: 'Steam & Foam',
      tip: 'Break the locked corners before your moves run dry.',
      colors: 5,
      moves: 27,
      stars: [5200, 9400, 14600],
      objectives: [{ type: 'frosting' }, { type: 'locks' }],
      layout: [
        'l..ff..l',
        '..fFFf..',
        '.f.jj.f.',
        'fF.ll.Ff',
        'fF.ll.Ff',
        '.f.jj.f.',
        '..fFFf..',
        'l..ff..l'
      ]
    }),
    makeLevel({
      id: 19,
      name: 'Floating Gifts',
      tip: 'Vertical Striped blasts drop Gifts cleanly to the bottom!',
      colors: 5,
      moves: 28,
      stars: [5400, 9600, 15000],
      objectives: [
        { type: 'ingredients', target: 3 },
        { type: 'color', color: 2, target: 24 }
      ],
      layout: [
        '.G.G.G..',
        '........',
        '.l.l.l..',
        '..f.f...',
        '.f...f..',
        '..F.F...',
        '........',
        '.E.E.E..'
      ]
    }),
    makeLevel({
      id: 20,
      name: 'Tidal Scrub',
      tip: 'Double-suds diamond! Chain Wrapped bombs in the middle.',
      colors: 5,
      moves: 28,
      stars: [6400, 11400, 17500],
      objectives: [{ type: 'jelly' }, { type: 'score', target: 6400 }],
      layout: [
        '###..###',
        '##.JJ.##',
        '#.JjjJ.#',
        '.JjWWjJ.',
        '.JjJJjJ.',
        '#.JjjJ.#',
        '##.JJ.##',
        '###..###'
      ]
    }),

    // ================= WORLD 5: SLEEPING KINGDOM (21-25) =================
    makeLevel({
      id: 21,
      name: 'Snooze Button',
      tip: 'Blanket Burritos spread each turn you do not clear one!',
      tileTypes: [0, 1, 3, 6, 7],
      moves: 26,
      stars: [5000, 9200, 14200],
      objectives: [
        { type: 'color', color: 3, target: 24 },
        { type: 'color', color: 7, target: 20 }
      ],
      blanketCap: 12,
      layout: [
        '........',
        '........',
        '........',
        '...bb...',
        '...bb...',
        '........',
        '........',
        '........'
      ]
    }),
    makeLevel({
      id: 22,
      name: 'Burrito Siege',
      tip: 'Keep trimming the Blanket Burritos before they hug the board!',
      colors: 5,
      moves: 28,
      stars: [5600, 10000, 15600],
      objectives: [{ type: 'jelly' }, { type: 'color', color: 3, target: 20 }],
      blanketCap: 14,
      layout: [
        '........',
        '.jj..jj.',
        '.jJ..Jj.',
        '..b..b..',
        '..b..b..',
        '.jJ..Jj.',
        '.jj..jj.',
        '........'
      ]
    }),
    makeLevel({
      id: 23,
      name: 'Midnight Alarms',
      tip: 'Wrapped + Wrapped blasts clear a huge 5x5 area.',
      colors: 6,
      moves: 28,
      stars: [6000, 10800, 16500],
      objectives: [
        { type: 'locks' },
        { type: 'frosting' }
      ],
      layout: [
        '........',
        '.l.FF.l.',
        '.f.WW.f.',
        '.l.FF.l.',
        '.l.ff.l.',
        '.f.jj.f.',
        '.l.ff.l.',
        '........'
      ]
    }),
    makeLevel({
      id: 24,
      name: 'Pillow Drop',
      tip: 'Drop the Gifts while holding the Blanket Burritos back!',
      colors: 5,
      moves: 28,
      stars: [5800, 10400, 16200],
      objectives: [
        { type: 'ingredients', target: 3 },
        { type: 'locks' }
      ],
      blanketCap: 12,
      layout: [
        '.G..G..G',
        '........',
        '.l..l..l',
        '..bb....',
        '....bb..',
        '.f..f..f',
        '........',
        '.E..E..E'
      ]
    }),
    makeLevel({
      id: 25,
      name: 'Dream Queen',
      tip: 'Clear every suds & foam tile to wake STH up for the finale!',
      colors: 5,
      moves: 30,
      stars: [7200, 12500, 19000],
      objectives: [{ type: 'jelly' }, { type: 'frosting' }],
      layout: [
        '##JJJJ##',
        '#J.ff.J#',
        'J.lCC lJ'.replace(/ /g, '.'),
        'J.fJJf.J',
        'J.fJJf.J',
        'J.l..l.J',
        '#J.ff.J#',
        '##JJJJ##'
      ]
    }),

    // ================= WORLD 6: GRAND FINALE (26-30) =================
    makeLevel({
      id: 26,
      name: 'Aurora Arc',
      tip: 'Pine Trees, Snacks & Specials — trigger cascades for Color Bombs!',
      tileTypes: [0, 2, 4, 5, 6, 7],
      moves: 28,
      stars: [6800, 12000, 18500],
      objectives: [
        { type: 'color', color: 6, target: 22 },
        { type: 'color', color: 7, target: 22 },
        { type: 'color', color: 0, target: 22 }
      ],
      layout: [
        '#..jj..#',
        '.j.JJ.j.',
        'j..##..j',
        '........',
        '........',
        'j..##..j',
        '.j.JJ.j.',
        '#..jj..#'
      ]
    }),
    makeLevel({
      id: 27,
      name: 'Firework Locks',
      tip: 'Match two Color Bombs together for a full-board wipe!',
      colors: 6,
      moves: 28,
      stars: [7800, 13600, 21000],
      objectives: [{ type: 'locks' }, { type: 'special', target: 5 }],
      layout: [
        'l..CC..l',
        '.l.ff.l.',
        '..lFFl..',
        '.j.LL.j.',
        '.j.LL.j.',
        '..lFFl..',
        '.l.ff.l.',
        'l..jj..l'
      ]
    }),
    makeLevel({
      id: 28,
      name: 'Slip & Slide Express',
      tip: 'Guide 4 Gifts past thick foam & bubble locks!',
      colors: 5,
      moves: 30,
      stars: [7000, 12600, 19600],
      objectives: [
        { type: 'ingredients', target: 4 },
        { type: 'jelly' }
      ],
      layout: [
        'G.G..G.G',
        '........',
        '.j.FF.j.',
        '..j..j..',
        '.l.jj.l.',
        '..f..f..',
        '.j.jj.j.',
        'E.E..E.E'
      ]
    }),
    makeLevel({
      id: 29,
      name: 'Burrito Apocalypse',
      tip: 'Keep clearing Blanket Burritos while crushing Double Suds!',
      colors: 5,
      moves: 30,
      stars: [8000, 14200, 22000],
      objectives: [
        { type: 'jelly' },
        { type: 'color', color: 1, target: 28 }
      ],
      blanketCap: 16,
      layout: [
        'JJ.bb.JJ',
        'J.f..f.J',
        '..J..J..',
        'b.jSSj.b',
        'b.jWWj.b',
        '..J..J..',
        'J.f..f.J',
        'JJ.bb.JJ'
      ]
    }),
    makeLevel({
      id: 30,
      name: 'Crown of Bananas',
      tip: 'The Grand Finale! Combine specials to win the crown ornament!',
      tileTypes: [0, 1, 2, 3, 6, 7],
      moves: 32,
      stars: [10000, 17500, 26000],
      objectives: [
        { type: 'jelly' },
        { type: 'frosting' },
        { type: 'ingredients', target: 2 }
      ],
      blanketCap: 12,
      layout: [
        '#G.jj.G#',
        'j.lFFl.j',
        '.J.CC.J.',
        'j.fJJf.j',
        'j.fJJf.j',
        '.J.bb.J.',
        'j.lFFl.j',
        '#E.jj.E#'
      ]
    })
  ];

  // Validate layout widths stay clean.
  LEVELS.forEach(lvl => {
    lvl.exits = lvl.exits.filter(([r, c]) => r >= 0 && r < lvl.rows && c >= 0 && c < lvl.cols);
  });

  function getLevel(id) {
    return LEVELS.find(l => l.id === id) || LEVELS[0];
  }

  function getWorld(worldId) {
    return WORLDS.find(w => w.id === worldId) || WORLDS[0];
  }

  function getWorldForLevel(id) {
    return WORLDS.find(w => id >= w.start && id <= w.end) || WORLDS[0];
  }

  // Candy Crush–style reward unlocks tied to specific levels & world milestones
  const LEVEL_REWARDS = {
    2:  { label: '+1 Snip', snip: 1, coins: 25 },
    3:  { label: '+1 Striped Start', preStriped: 1, coins: 25 },
    4:  { label: '+1 Switch', swap: 1, coins: 30 },
    5:  { label: 'Jungle Chest', snip: 1, swap: 1, blow: 1, preColor: 1, coins: 80, postcard: 0 },
    7:  { label: '+1 Blow', blow: 1, coins: 30 },
    8:  { label: '+1 Wrapped Start', preWrapped: 1, coins: 35 },
    10: { label: 'Village Chest', snip: 1, swap: 1, preStriped: 1, preWrapped: 1, coins: 100, postcard: 1 },
    12: { label: '+1 Snip', snip: 1, coins: 35 },
    14: { label: '+1 Switch', swap: 1, coins: 40 },
    15: { label: 'Salon Chest', snip: 2, swap: 1, preColor: 1, coins: 120, postcard: 2 },
    17: { label: '+1 Blow', blow: 1, coins: 40 },
    18: { label: '+1 Wrapped Start', preWrapped: 1, coins: 45 },
    20: { label: 'Lagoon Chest', snip: 1, swap: 2, preStriped: 1, preColor: 1, coins: 140, postcard: 3 },
    22: { label: '+1 Disco Start', preColor: 1, coins: 50 },
    24: { label: '+1 Snip & Switch', snip: 1, swap: 1, coins: 50 },
    25: { label: 'Dream Chest', snip: 2, blow: 2, preWrapped: 1, preColor: 1, coins: 160, postcard: 4 },
    27: { label: '+1 Striped Start', preStriped: 1, coins: 55 },
    29: { label: '+1 Disco Start', preColor: 1, coins: 65 },
    30: { label: 'Aurora Crown!', snip: 3, swap: 3, blow: 3, preStriped: 2, preWrapped: 2, preColor: 2, coins: 300, postcard: 5 }
  };

  function getRewardForLevel(id) {
    return LEVEL_REWARDS[id] || null;
  }

  return {
    WORLDS,
    LEVELS,
    LEVEL_REWARDS,
    TOTAL_LEVELS: LEVELS.length,
    getLevel,
    getWorld,
    getWorldForLevel,
    getRewardForLevel
  };
});
