/* ==========================================================
   MONKEY CRUSH — 100 Escalating Levels Across 10 Unique Worlds
   Worlds 0–5: STH's 6 Storybook Worlds (Lv 1–60)
   World 6:    Winter Symphony — Music Note & Snowflake + Conveyors (Lv 61–70)
   World 7:    Portal Arcade   — Teleporter Portals & Timed Blitz (Lv 71–80)
   World 8:    Neon Rooftop    — Jungle CEO Icon & Ticking Bombs (Lv 81–90)
   World 9:    Jungle CEO's Tower — 10-Level Final Boss Stage! (Lv 91–100)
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
      fx: 'jungle',
      start: 1,
      end: 10,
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
      fx: 'village',
      start: 11,
      end: 20,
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
      fx: 'salon',
      start: 21,
      end: 30,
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
      fx: 'bath',
      start: 31,
      end: 40,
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
      subtitle: 'Crescent moon hammocks & midnight burritos',
      bg: 'assets/mc-bg-dream.jpg?v=1',
      accent: '#ffb3c6',
      tint: 'rgba(22, 18, 48, 0.38)',
      mascot: 'assets/sth-sleep.webp?v=9',
      pixelMood: 'sleep',
      fx: 'dream',
      start: 41,
      end: 50,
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
      subtitle: 'Celestial skies, glowing ribbons & steep climbs',
      bg: 'assets/mc-bg-aurora.jpg?v=1',
      accent: '#ffe47a',
      tint: 'rgba(8, 16, 38, 0.34)',
      mascot: 'assets/sth-fin-jump.webp?v=9',
      pixelMood: 'crown',
      fx: 'aurora',
      start: 51,
      end: 60,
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
        note: 'You topped Aurora Peak! The northern lights bow down—and four tougher realms still await.'
      },
      postcard: {
        title: 'Aurora Crown Champion',
        img: 'assets/sth-mem-star.webp?v=9',
        note: 'You topped Aurora Peak! The northern lights bow down—and four tougher realms still await.'
      }
    },
    {
      id: 6,
      name: 'Winter Symphony',
      subtitle: 'Music notes, snowflakes & moving conveyors',
      bg: 'assets/mc-bg-winter.jpg?v=1',
      accent: '#7ce8ff',
      tint: 'rgba(8, 22, 42, 0.36)',
      mascot: 'assets/sth-swiss-snow.webp?v=9',
      pixelMood: 'cheer',
      fx: 'winter',
      start: 61,
      end: 70,
      companions: [
        { src: 'assets/mc-comp/fin-lantern.webp?v=1', quip: 'Music notes!' },
        { src: 'assets/mc-comp/peek.webp?v=1', quip: 'Watch the belt!' }
      ],
      ornament: {
        title: 'Crystal Snow Note',
        short: 'Frost Note',
        color: '#63d8ff',
        perkKey: 'score10',
        perkLabel: '+10% bonus score from Winter Symphony',
        img: 'assets/sth-mem-globe.webp?v=9',
        note: 'Music notes and snowflakes danced right to your rhythm across every shifting conveyor!'
      },
      postcard: {
        title: 'Maestro of Snow',
        img: 'assets/sth-mem-globe.webp?v=9',
        note: 'Music notes and snowflakes danced right to your rhythm across every shifting conveyor!'
      }
    },
    {
      id: 7,
      name: 'Portal Arcade',
      subtitle: 'Linked warp gates & fast timed blitzes',
      bg: 'assets/mc-bg-portal.jpg?v=1',
      accent: '#ffba52',
      tint: 'rgba(12, 18, 30, 0.36)',
      mascot: 'assets/sth-swiss-camera.webp?v=9',
      pixelMood: 'wave',
      fx: 'portal',
      start: 71,
      end: 80,
      companions: [
        { src: 'assets/mc-comp/run.webp?v=1', quip: 'Warp jump!' },
        { src: 'assets/mc-comp/trip.webp?v=1', quip: 'Tick tock!' }
      ],
      ornament: {
        title: 'Chrono Portal Key',
        short: 'Portal Key',
        color: '#f5b041',
        perkKey: 'coins15',
        perkLabel: '+15 extra Banana Coins after every win',
        img: 'assets/sth-mem-album.webp?v=9',
        note: 'Warp portals and ticking clocks couldn’t slow you down—pure arcade reflexes!'
      },
      postcard: {
        title: 'Warp Arcade Ace',
        img: 'assets/sth-mem-album.webp?v=9',
        note: 'Warp portals and ticking clocks couldn’t slow you down—pure arcade reflexes!'
      }
    },
    {
      id: 8,
      name: 'Neon Rooftop',
      subtitle: 'Midnight skyline, CEO tiles & ticking bombs',
      bg: 'assets/mc-bg-neon.jpg?v=1',
      accent: '#c898ff',
      tint: 'rgba(18, 10, 38, 0.42)',
      mascot: 'assets/sth-shop-glam.webp?v=9',
      pixelMood: 'crown',
      fx: 'neon',
      start: 81,
      end: 90,
      companions: [
        { src: 'assets/mc-comp/shy.webp?v=1', quip: 'Defuse bombs!' },
        { src: 'assets/mc-comp/fin-jump.webp?v=1', quip: 'CEO ahead!' }
      ],
      ornament: {
        title: 'Midnight Lens Crest',
        short: 'Neon Crest',
        color: '#b47cff',
        perkKey: 'combo20',
        perkLabel: '+20% cascade combo bonus points',
        img: 'assets/sth-mem-star.webp?v=9',
        note: 'You survived the rooftops and defused every bomb. One elevator ride left… straight to his tower.'
      },
      postcard: {
        title: 'Rooftop Survivor',
        img: 'assets/sth-mem-star.webp?v=9',
        note: 'You survived the rooftops and defused every bomb. One elevator ride left… straight to his tower.'
      }
    },
    {
      id: 9,
      name: "Jungle CEO's Tower",
      subtitle: 'Boss Stage · He won’t help here—he sabotages!',
      bg: 'assets/mc-bg-ceo.jpg?v=1',
      accent: '#d09cff',
      tint: 'rgba(16, 8, 34, 0.44)',
      mascot: 'assets/sth-grumpy.webp?v=9',
      pixelMood: 'bonk',
      fx: 'boss',
      isBossWorld: true,
      start: 91,
      end: 100,
      companions: [
        { src: 'assets/mc-comp/bonk.webp?v=1', quip: 'No free gifts!' },
        { src: 'assets/mc-comp/burrito.webp?v=1', quip: 'Final Boss!' }
      ],
      ornament: {
        title: 'Shattered CEO Crown',
        short: 'CEO Crown',
        color: '#e5a93c',
        perkKey: 'score25',
        perkLabel: '+25% legendary score mastery',
        img: 'assets/sth-mem-heart.webp?v=9',
        note: 'IMPOSSIBLE! You beat all 100 levels AND survived Jungle CEO’s sabotage! Alright… maybe you really are the Monkey Queen.'
      },
      postcard: {
        title: 'Conquered the CEO!',
        img: 'assets/sth-mem-heart.webp?v=9',
        note: 'IMPOSSIBLE! You beat all 100 levels AND survived Jungle CEO’s sabotage! Alright… maybe you really are the Monkey Queen.'
      }
    }
  ];

  // Parse compact ASCII layout grids into cell feature maps.
  //   '.' normal | '#' hole | 'j'/'J' suds 1/2 | 'f'/'F' foam 1/2
  //   'l' lock | 'L' lock+suds | 'b' blanket | 'E' exit | 'G' gift
  //   'S'/'V' striped H/V | 'C' color bomb | 'W' wrapped | 'B' bomb
  function parseLayout(rows) {
    const h = rows.length;
    const w = rows[0].length;
    const holes = [], jelly = [], frosting = [], locks = [], blankets = [], exits = [], preset = [];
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
        else if (ch === 'B') preset.push([r, c, 'bomb']);
      }
    }
    return { rows: h, cols: w, holes, jelly, frosting, locks, blankets, exits, preset };
  }

  function makeLevel(cfg) {
    const layout = parseLayout(cfg.layout);
    const exits = cfg.exits ? cfg.exits : (layout.exits.length ? layout.exits : []);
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
      isBossWorld: !!world.isBossWorld,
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
      conveyors: cfg.conveyors || [],
      portals: cfg.portals || [],
      timeLimit: cfg.timeLimit || 0,
      bombStart: cfg.bombStart || 0,
      sabotageEvery: cfg.sabotageEvery || 0,
      blanketCap: cfg.blanketCap || 12,
      rewardBooster: cfg.id % 5 === 0
    };
  }

  // Hand-curated opening 10 levels (World 0: Banana Jungle — tighter real-game challenge!)
  const HANDCRAFTED_1_10 = [
    makeLevel({
      id: 1, name: 'First Bananas', tip: 'Swap two neighboring tiles to match 3 or more.',
      colors: 4, moves: 13, stars: [4500, 6800, 9600],
      objectives: [{ type: 'score', target: 4500 }],
      layout: ['........','........','...S....','........','........','........','........','........']
    }),
    makeLevel({
      id: 2, name: 'Fairy Light Pop', tip: 'Match 4 in a line to forge a Striped Ribbon blaster!',
      colors: 4, moves: 14, stars: [3800, 6400, 9600],
      objectives: [{ type: 'color', color: 0, target: 32 }, { type: 'color', color: 1, target: 32 }],
      layout: ['#......#','........','........','........','........','........','........','#......#']
    }),
    makeLevel({
      id: 3, name: 'Suds on Snow', tip: 'Match tiles sitting on glowing suds to scrub them away.',
      colors: 5, moves: 16, stars: [3800, 6400, 9800],
      objectives: [{ type: 'jelly' }],
      layout: ['........','........','..jJJj..','.jjJJjj.','..jJJj..','........','........','........']
    }),
    makeLevel({
      id: 4, name: 'Duck & Cover', tip: 'Match a 2x2 square to summon a flying Rubber Duck!',
      colors: 5, moves: 17, stars: [4600, 7600, 11200],
      objectives: [{ type: 'jelly' }, { type: 'color', color: 2, target: 28 }],
      layout: ['##....##','#..jj..#','..jJJj..','..j..j..','..j..j..','..jJJj..','#..jj..#','##....##']
    }),
    makeLevel({
      id: 5, name: 'Rainbow Banana', tip: 'Match 5 in a straight line to forge a Disco Color Bomb!',
      colors: 5, moves: 16, stars: [10000, 14500, 20000],
      objectives: [{ type: 'score', target: 10000 }, { type: 'special', target: 5 }],
      layout: ['........','........','...S....','........','..j..j..','..j..j..','........','........']
    }),
    makeLevel({
      id: 6, name: 'Vine Canopy', tip: 'Pine Trees join the board! Clear double suds carefully.',
      tileTypes: [0, 1, 2, 3, 6], moves: 18, stars: [5000, 8200, 12000],
      objectives: [{ type: 'jelly' }, { type: 'color', color: 6, target: 24 }],
      layout: ['........','.j.jj.j.','..jJJj..','...##...','...##...','..jJJj..','.j.jj.j.','........']
    }),
    makeLevel({
      id: 7, name: 'Canopy Sprint', tip: 'Beat the clock! Match fast before time runs out.',
      colors: 4, moves: 99, timeLimit: 55, stars: [6500, 10500, 15000],
      objectives: [{ type: 'score', target: 6500 }],
      layout: ['#......#','..jjjj..','........','...S....','........','..jjjj..','........','#......#']
    }),
    makeLevel({
      id: 8, name: 'River Drop', tip: 'Guide both gifts cleanly to the glowing bottom arrows!',
      colors: 5, moves: 18, stars: [5400, 8800, 13000],
      objectives: [{ type: 'ingredients', target: 2 }, { type: 'jelly' }],
      layout: ['..G..G..','........','.f.jj.f.','..f..f..','..jJJj..','...ff...','........','EEEEEEEE']
    }),
    makeLevel({
      id: 9, name: 'Shifting Branch', tip: 'The conveyor row shifts one step every turn—plan ahead!',
      colors: 5, moves: 18, stars: [5800, 9400, 13800],
      conveyors: [{ row: 3, dir: 1 }],
      objectives: [{ type: 'color', color: 0, target: 28 }, { type: 'color', color: 1, target: 28 }],
      layout: ['........','..jJJj..','........','........','........','..jJJj..','........','........']
    }),
    makeLevel({
      id: 10, name: 'Jungle Gatekeeper', tip: 'Clear suds & foam together to earn the Starlight Banana!',
      tileTypes: [0, 1, 2, 3, 6], moves: 18, stars: [7600, 11800, 17200],
      objectives: [{ type: 'jelly' }, { type: 'frosting' }],
      layout: ['#..FF..#','..fJJf..','.f.jj.f.','..S..W..','..jJJj..','.f.jj.f.','..fJJf..','#..FF..#']
    })
  ];

  // Symmetric 8x8 board architecture archetypes for Levels 11–100
  const LAYOUT_TEMPLATES = [
    // 0: Open Diamond
    ['##....##','#......#','........','........','........','........','#......#','##....##'],
    // 1: Center Pillars
    ['........','........','...##...','...##...','........','........','........','........'],
    // 2: Corner Cuts
    ['#......#','........','........','........','........','........','........','#......#'],
    // 3: Split Bridge
    ['........','........','.#....#.','.#....#.','.#....#.','.#....#.','........','........'],
    // 4: Arena Ring
    ['###..###','##....##','#......#','........','........','#......#','##....##','###..###'],
    // 5: Hourglass
    ['........','#......#','##....##','##....##','##....##','##....##','#......#','........'],
    // 6: Twin Towers
    ['........','..#..#..','..#..#..','........','........','..#..#..','..#..#..','........'],
    // 7: Penthouse Vault
    ['#......#','..####..','........','........','........','........','..####..','#......#']
  ];

  // Unique evocative level titles per world (10 each for worlds 1–9)
  const WORLD_NAMES = {
    1: ['Pine Tree Parade','Foam Fence','Lantern Crossing','Slippery Stairs','Gift Delivery','Acorn Bridge','Bonk Boulevard','Branch Sprint','Twilight Foam','Village Gatekeeper'],
    2: ['Fresh Trim','Mirror Sparkle','Blowout Blitz','Petal Breeze','Ribbon Scissors','Sweet Treats','VIP Styling','Curtain Call','Blossom Rush','Studio Showdown'],
    3: ['Bubble Bath','Rubber Duck Bay','Tide Pool','Waterfall Warp','Steam & Foam','Floating Gifts','Soap Rapids','Lagoon Sprint','Splash Vortex','Tidal Scrub'],
    4: ['Snooze Button','Burrito Siege','Midnight Alarms','Pillow Drop','Cloud Drift','Blanket Fort','Seven Alarms','Dream Sprint','Moonlit Wool','Dream Queen'],
    5: ['Aurora Arc','Frozen Ridge','Starlight Locks','Slip & Slide','Northern Gale','Glacier Maze','Prism Storm','Apex Sprint','Burrito Blizzard','Aurora Finale'],
    6: ['Carol Bells','Frost Note','Candy Conveyor','Sleigh Track','Ice Symphony','Chime Express','Winter Waltz','Tempo Rush','Silver Belt','Symphony Crown'],
    7: ['Warp Gate','Pixel Tunnel','Arcade Hop','Split Stream','Portal Chain','Clockwork Rush','Echo Drop','Neon Warp','Twin Vortex','Arcade Master'],
    8: ['Rooftop Glow','Violet Dusk','Fuse Check','Skyline Belt','CEO Sighting','City Countdown','Neon Crossfire','Midnight Fuse','Overdrive','Rooftop Finale'],
    9: ['Tower Lobby','Smug Greeting','Glass Elevator','CEO Prank Floor','Locked Ledger','Bomb Blueprint','Boardroom Trap','Sabotage Suite','Executive Chaos','CEO Showdown']
  };

  function generateLevel(id) {
    const world = WORLDS.find(w => id >= w.start && id <= w.end) || WORLDS[0];
    const wid = world.id;
    const localIdx = id - world.start; // 0..9
    const isBoss = !!world.isBossWorld;
    const isWorldEnd = localIdx === 9;

    const names = WORLD_NAMES[wid] || [];
    const name = names[localIdx] || `${world.name} ${localIdx + 1}`;

    // Pick progressive tile set (new icons unlock cleanly by world!)
    let tileTypes;
    if (wid === 1) tileTypes = [0, 1, 2, 3, 5, 6];
    else if (wid === 2) tileTypes = [0, 1, 2, 4, 6, 7];
    else if (wid === 3) tileTypes = [0, 1, 2, 4, 5, 7];
    else if (wid === 4) tileTypes = [0, 1, 3, 5, 6, 7];
    else if (wid === 5) tileTypes = [0, 1, 2, 4, 6, 7];
    else if (wid === 6) tileTypes = [0, 1, 2, 6, 8, 9];         // Music Note + Snowflake!
    else if (wid === 7) tileTypes = [0, 2, 4, 7, 8, 9];         // Arcade + Music + Snow!
    else if (wid === 8) tileTypes = [0, 1, 4, 8, 9, 10];        // Jungle CEO tile arrives!
    else tileTypes = [0, 1, 2, 7, 8, 10];                       // Final boss tower w/ CEO!

    // Choose 5 or 6 colors for sharp escalating difficulty (world bosses & late levels use 6)
    const wantFive = (localIdx === 0 && wid <= 3) || (localIdx === 4 && wid <= 2);
    if (wantFive && tileTypes.length > 5) tileTypes = tileTypes.slice(0, 5);

    // Pick template layout deterministically
    const tplIdx = (wid * 3 + localIdx) % LAYOUT_TEMPLATES.length;
    const grid = LAYOUT_TEMPLATES[tplIdx].map(row => row.split(''));
    const H = 8, W = 8;

    // Determine level flavor / mechanics
    const isTimed = (localIdx === 7 && wid >= 1) || (isBoss && localIdx === 5);
    const hasConveyor = wid >= 6 || (wid >= 3 && (localIdx === 3 || localIdx === 8));
    const hasPortal = wid >= 7 && (localIdx === 0 || localIdx === 2 || localIdx === 4 || localIdx === 6 || localIdx === 9);
    const hasBombs = (wid === 8 && localIdx >= 2) || (isBoss && (localIdx === 2 || localIdx === 5 || localIdx === 7 || localIdx === 9));
    const hasIngredients = !isTimed && ((localIdx === 4 && wid <= 7) || (wid === 5 && localIdx === 3) || (isBoss && localIdx === 4));
    const hasBlankets = (wid === 4 && localIdx >= 0) || (wid === 5 && localIdx >= 6) || (isBoss && (localIdx === 3 || localIdx === 8 || localIdx === 9));
    const hasLocks = wid >= 2 && (localIdx === 1 || localIdx === 2 || localIdx === 5 || localIdx === 6 || isWorldEnd || isBoss);
    const hasFrost = wid >= 1 && (localIdx === 1 || localIdx === 3 || localIdx === 6 || isWorldEnd || isBoss);

    // Place symmetrical obstacles cleanly inside playable cells
    const placeSym = (r, c, ch) => {
      if (grid[r] && grid[r][c] === '.') grid[r][c] = ch;
      const mc = W - 1 - c;
      if (grid[r] && grid[r][mc] === '.') grid[r][mc] = ch;
    };

    const jellyAmt = Math.min(2, 1 + Math.floor((wid + localIdx) / 5));
    const jellyCh = jellyAmt >= 2 ? 'J' : 'j';
    const foamCh = (wid >= 3 || isWorldEnd || isBoss) ? 'F' : 'f';

    // Core jelly / suds pattern
    const jellyRows = (localIdx % 2 === 0 || isWorldEnd || isBoss) ? [2, 3, 4, 5] : [2, 3, 4];
    for (const r of jellyRows) {
      const startC = isBoss ? 1 : 2;
      for (let c = startC; c < W / 2; c++) {
        if ((r + c + localIdx) % 2 === 0 || isWorldEnd || (isBoss && r >= 3 && r <= 4)) {
          placeSym(r, c, (wid >= 4 && (r === 3 || r === 4)) ? 'J' : jellyCh);
        }
      }
    }

    if (hasFrost) {
      placeSym(2, 1, foamCh);
      placeSym(5, 1, foamCh);
      if (isWorldEnd || isBoss) {
        placeSym(1, 2, 'F');
        placeSym(6, 2, 'F');
      }
    }

    if (hasLocks) {
      placeSym(3, 2, 'L');
      if (wid >= 5 || isWorldEnd || isBoss) placeSym(4, 2, 'l');
      if (isBoss) placeSym(1, 1, 'l');
    }

    if (hasBlankets) {
      placeSym(3, 3, 'b');
      if (isBoss || localIdx >= 6) placeSym(4, 3, 'b');
    }

    // Ingredients placement + guaranteed wide bottom exits
    if (hasIngredients) {
      const targetG = isBoss ? 3 : 2;
      const gCols = targetG === 3 ? [1, 3, 6] : [2, 5];
      gCols.forEach(c => {
        if (grid[0][c] === '#') grid[1][c] = 'G';
        else grid[0][c] = 'G';
      });
      for (let c = 0; c < W; c++) {
        if (grid[H - 1][c] !== '#') grid[H - 1][c] = 'E';
      }
    }

    // Bombs (ticking countdown!)
    let bombStart = 0;
    if (hasBombs) {
      bombStart = isBoss ? Math.max(8, 12 - Math.floor(localIdx / 3)) : 12;
      placeSym(1, 3, 'B');
    }

    // Helpful occasional starter special (never instant-win pairs!)
    if (localIdx === 9 && !isBoss) {
      if (grid[4][3] !== '#' && grid[4][3] !== 'b') grid[4][3] = 'W';
    } else if (localIdx === 0 && wid <= 5) {
      if (grid[4][3] !== '#') grid[4][3] = 'S';
    }

    // Build conveyors (moving rows!)
    const conveyors = [];
    if (hasConveyor) {
      conveyors.push({ row: 3, dir: localIdx % 2 === 0 ? 1 : -1 });
      if (wid >= 8 || isWorldEnd || isBoss) {
        conveyors.push({ row: 5, dir: localIdx % 2 === 0 ? -1 : 1 });
      }
    }

    // Build portals (bottom of col 1/6 -> top of opposite col!)
    const portals = [];
    if (hasPortal) {
      if (grid[6][1] !== '#' && grid[1][6] !== '#') {
        portals.push({ fromR: 6, fromC: 1, toR: 1, toC: 6 });
      }
      if (grid[6][6] !== '#' && grid[1][1] !== '#') {
        portals.push({ fromR: 6, fromC: 6, toR: 1, toC: 1 });
      }
    }

    // Assemble objectives
    const jellyCount = grid.flat().filter(ch => ch === 'j' || ch === 'J' || ch === 'L').length;
    const frostCount = grid.flat().filter(ch => ch === 'f' || ch === 'F').length;
    const lockCount = grid.flat().filter(ch => ch === 'l' || ch === 'L').length;
    const objectives = [];

    if (isTimed) {
      const targetScore = 7000 + wid * 1100 + localIdx * 350;
      objectives.push({ type: 'score', target: targetScore });
      if (jellyCount > 0 && !isBoss) objectives.push({ type: 'jelly' });
    } else if (hasIngredients) {
      objectives.push({ type: 'ingredients', target: isBoss ? 3 : 2 });
      if (frostCount > 0) objectives.push({ type: 'frosting' });
      else if (jellyCount > 0) objectives.push({ type: 'jelly' });
    } else if (isBoss) {
      if (jellyCount > 0) objectives.push({ type: 'jelly' });
      if (localIdx % 2 === 0 && frostCount > 0) objectives.push({ type: 'frosting' });
      else if (lockCount > 0) objectives.push({ type: 'locks' });
      else objectives.push({ type: 'special', target: 4 + Math.floor(localIdx / 3) });
      if (localIdx === 9) objectives.push({ type: 'color', color: 10, target: 28 }); // Match Jungle CEO himself to beat Lv 100!
    } else if (localIdx % 3 === 0) {
      const cA = tileTypes[localIdx % tileTypes.length];
      const cB = tileTypes[(localIdx + 2) % tileTypes.length];
      const qty = Math.min(36, 22 + wid * 2);
      objectives.push({ type: 'color', color: cA, target: qty });
      objectives.push({ type: 'color', color: cB, target: Math.max(18, qty - 4) });
    } else if (localIdx % 3 === 1) {
      if (jellyCount > 0) objectives.push({ type: 'jelly' });
      if (frostCount > 0) objectives.push({ type: 'frosting' });
      else if (lockCount > 0) objectives.push({ type: 'locks' });
    } else {
      objectives.push({ type: 'score', target: 5800 + wid * 1200 + localIdx * 420 });
      if (localIdx === 5 || localIdx === 8) objectives.push({ type: 'special', target: 3 + Math.floor(wid / 3) });
      else if (lockCount > 0) objectives.push({ type: 'locks' });
      else if (jellyCount > 0) objectives.push({ type: 'jelly' });
    }
    if (objectives.length === 0) objectives.push({ type: 'score', target: 8000 + wid * 900 });

    // Tighter, truly challenging move budgets as you climb to Level 100
    let moves = Math.max(16, Math.min(28, 22 + Math.floor(wid * 0.45) - Math.floor(localIdx / 4)));
    if (hasIngredients) moves += 2;
    if (isBoss) moves = Math.max(18, 24 - Math.floor(localIdx / 4));
    if (isWorldEnd && !isBoss) moves += 1;

    const timeLimit = isTimed ? Math.max(48, 72 - wid * 2) : 0;
    const baseStar1 = Math.max(4800 + wid * 950 + localIdx * 320, objectives.find(o => o.type === 'score')?.target || 0);
    const stars = [
      baseStar1,
      Math.round(baseStar1 * 1.55 / 100) * 100,
      Math.round(baseStar1 * 2.25 / 100) * 100
    ];

    // Boss sabotage frequency: every 4 turns early in Tower, every 3 turns on Lv 95–100!
    const sabotageEvery = isBoss ? (localIdx >= 4 ? 3 : 4) : 0;

    // Craft short specific tip based on active mechanics
    let tip = 'Match near the bottom first for free cascades!';
    if (isBoss && localIdx === 9) tip = 'FINAL BOSS! Match Jungle CEO tiles & dodge his sabotage!';
    else if (isBoss) tip = `Boss alert: Jungle CEO sabotages the board every ${sabotageEvery} moves!`;
    else if (isTimed) tip = `Timed Blitz — score fast before ${timeLimit}s runs out!`;
    else if (hasBombs) tip = 'Match ticking bombs immediately before their fuse hits 0!';
    else if (hasPortal && hasConveyor) tip = 'Watch both the moving belt and glowing warp portals!';
    else if (hasPortal) tip = 'Tiles falling into blue portals emerge from golden portals!';
    else if (hasConveyor) tip = 'Rows on conveyor tracks slide one spot after every turn.';
    else if (wid === 6 && localIdx === 0) tip = 'Music Notes & Snowflakes unlocked! Clear them for combos.';
    else if (wid === 8 && localIdx === 0) tip = 'Jungle CEO icon unlocked! Match him on his home rooftop.';

    return makeLevel({
      id,
      name,
      tip,
      tileTypes,
      moves: isTimed ? 99 : moves,
      stars,
      objectives,
      conveyors,
      portals,
      timeLimit,
      bombStart,
      sabotageEvery,
      blanketCap: isBoss ? 14 : 12,
      layout: grid.map(r => r.join(''))
    });
  }

  const LEVELS = [...HANDCRAFTED_1_10];
  for (let id = 11; id <= 100; id++) {
    LEVELS.push(generateLevel(id));
  }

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

  // Reward unlocks across all 100 levels (including the new Cross Zap power!)
  const LEVEL_REWARDS = {
    2:   { label: '+1 Snip', snip: 1, coins: 25 },
    4:   { label: '+1 Switch', swap: 1, coins: 30 },
    5:   { label: '+1 Cross Zap', zap: 1, preStriped: 1, coins: 40 },
    8:   { label: '+1 Blow', blow: 1, coins: 35 },
    10:  { label: 'Jungle Chest', snip: 1, swap: 1, zap: 1, preColor: 1, coins: 90, postcard: 0 },
    15:  { label: '+1 Cross Zap', zap: 1, preWrapped: 1, coins: 45 },
    20:  { label: 'Village Chest', snip: 1, swap: 1, blow: 1, preStriped: 1, coins: 110, postcard: 1 },
    25:  { label: '+1 Snip & Zap', snip: 1, zap: 1, coins: 50 },
    30:  { label: 'Salon Chest', snip: 2, swap: 1, zap: 1, preColor: 1, coins: 130, postcard: 2 },
    35:  { label: '+1 Wrapped Start', preWrapped: 1, coins: 55 },
    40:  { label: 'Lagoon Chest', snip: 1, swap: 2, zap: 1, preStriped: 1, coins: 150, postcard: 3 },
    45:  { label: '+1 Disco Start', preColor: 1, coins: 60 },
    50:  { label: 'Dream Chest', snip: 2, blow: 2, zap: 1, preWrapped: 1, coins: 170, postcard: 4 },
    55:  { label: '+1 Cross Zap', zap: 1, coins: 65 },
    60:  { label: 'Aurora Chest', snip: 2, swap: 2, zap: 2, preColor: 1, coins: 200, postcard: 5 },
    65:  { label: '+1 Wrapped & Zap', zap: 1, preWrapped: 1, coins: 70 },
    70:  { label: 'Winter Chest', snip: 2, swap: 2, zap: 2, preStriped: 2, coins: 220, postcard: 6 },
    75:  { label: '+1 Disco Start', preColor: 1, coins: 75 },
    80:  { label: 'Arcade Chest', snip: 2, blow: 2, zap: 2, preColor: 1, coins: 240, postcard: 7 },
    85:  { label: '+2 Cross Zaps', zap: 2, coins: 85 },
    90:  { label: 'Rooftop Chest', snip: 3, swap: 2, zap: 2, preColor: 2, coins: 280, postcard: 8 },
    95:  { label: 'Mid-Tower Stash', snip: 2, zap: 2, preWrapped: 2, coins: 150 },
    100: { label: 'CEO Crown!', snip: 5, swap: 5, blow: 5, zap: 5, preStriped: 3, preWrapped: 3, preColor: 3, coins: 600, postcard: 9 }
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
