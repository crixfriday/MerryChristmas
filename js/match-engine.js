/* ==========================================================
   MONKEY CRUSH — Pure Match-3 Game Engine
   Zero DOM dependencies. Works in Browser & Node (node:test).
   Supports:
     - Shaped boards with holes
     - 4-match Striped (H/V), L/T Wrapped, 5-line Color Bomb, 2x2 Duck
     - All Special+Special Mega Combos
     - Single & Double Suds (Jelly), 1-2 Layer Hair Foam (Frosting),
       Bubble Locks, Drop-Down Gift Ingredients, Blanket Burrito spread
     - Diagonal gravity slide, Auto-Hint, Dead-board Shuffle
     - Deterministic RNG injection for unit testing
   ========================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.STHMatchEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const TILE_META = [
    { id: 0, key: 'banana',   name: 'Banana',        color: '#FFCF2E', dark: '#B97800', unlockLevel: 1 },
    { id: 1, key: 'monkey',   name: 'Monkey',        color: '#A55E34', dark: '#5C2F16', unlockLevel: 1 },
    { id: 2, key: 'drop',     name: 'Bath Drop',     color: '#34BAF5', dark: '#0B6EA1', unlockLevel: 1 },
    { id: 3, key: 'alarm',    name: 'Alarm Clock',   color: '#F24B5E', dark: '#9B1A2D', unlockLevel: 1 },
    { id: 4, key: 'scissors', name: 'Scissors',      color: '#AA68F0', dark: '#5F2B9D', unlockLevel: 3 },
    { id: 5, key: 'slip',     name: 'Oops Band-Aid', color: '#33C784', dark: '#107948', unlockLevel: 11 },
    { id: 6, key: 'tree',     name: 'Pine Tree',     color: '#2A9D5C', dark: '#124D2C', unlockLevel: 6 },
    { id: 7, key: 'snack',    name: 'Snack',         color: '#FF7EB3', dark: '#A83265', unlockLevel: 22 },
    { id: 8, key: 'note',     name: 'Music Note',    color: '#2AD6C2', dark: '#0B635A', unlockLevel: 61 },
    { id: 9, key: 'snow',     name: 'Snowflake',     color: '#7BD4FF', dark: '#1B5A99', unlockLevel: 61 },
    { id: 10, key: 'ceo',     name: 'Jungle CEO',    color: '#A970FF', dark: '#4B238F', unlockLevel: 81 }
  ];

  const SPECIAL = {
    NONE: null,
    STRIPED_H: 'stripedH',
    STRIPED_V: 'stripedV',
    WRAPPED: 'wrapped',
    COLOR: 'color',
    DUCK: 'duck'
  };

  let nextTileUid = 1;
  function makeTile(color, special = SPECIAL.NONE, extra = {}) {
    return {
      uid: nextTileUid++,
      color, // 0..10 or -1 for color bomb / ingredient
      special,
      isIngredient: !!extra.isIngredient,
      wrappedArmed: false,
      bomb: typeof extra.bomb === 'number' ? extra.bomb : null,
      bornAt: 0
    };
  }

  function makeCell(r, c, isHole = false) {
    return {
      r,
      c,
      isHole,
      jelly: 0,
      frosting: 0,
      lock: 0,
      blanket: false,
      isExit: false,
      conveyor: 0,   // 0 none, 1 right, -1 left
      portalIn: null, // { toR, toC }
      portalOut: false,
      tile: null
    };
  }

  function cloneGrid(grid) {
    return grid.map(row => row.map(cell => ({
      r: cell.r,
      c: cell.c,
      isHole: cell.isHole,
      jelly: cell.jelly,
      frosting: cell.frosting,
      lock: cell.lock,
      blanket: cell.blanket,
      isExit: cell.isExit,
      conveyor: cell.conveyor || 0,
      portalIn: cell.portalIn ? { ...cell.portalIn } : null,
      portalOut: !!cell.portalOut,
      tile: cell.tile ? { ...cell.tile } : null
    })));
  }

  function isPlayable(cell) {
    return !!cell && !cell.isHole;
  }

  function canHoldTile(cell) {
    return isPlayable(cell) && cell.frosting === 0 && !cell.blanket;
  }

  function canSwapTile(cell) {
    return canHoldTile(cell) && cell.lock === 0 && cell.tile !== null;
  }

  function isAdjacent(a, b) {
    if (!a || !b) return false;
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
  }

  function createRng(seed) {
    if (typeof seed === 'function') return seed;
    if (seed === undefined || seed === null) return Math.random;
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function countRemaining(state) {
    let jelly = 0;
    let frosting = 0;
    let locks = 0;
    let blankets = 0;
    let ingredientsOnBoard = 0;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isHole) continue;
        if (cell.jelly > 0) jelly += 1;
        if (cell.frosting > 0) frosting += 1;
        if (cell.lock > 0) locks += 1;
        if (cell.blanket) blankets += 1;
        if (cell.tile && cell.tile.isIngredient) ingredientsOnBoard += 1;
      }
    }
    return { jelly, frosting, locks, blankets, ingredientsOnBoard };
  }

  function createGameState(level, opts = {}) {
    const rng = createRng(opts.rng);
    const rows = level.rows;
    const cols = level.cols;
    const grid = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push(makeCell(r, c, false));
      }
      grid.push(row);
    }

    (level.holes || []).forEach(([r, c]) => {
      if (grid[r] && grid[r][c]) grid[r][c].isHole = true;
    });
    (level.jelly || []).forEach(([r, c, amt]) => {
      if (grid[r] && grid[r][c] && !grid[r][c].isHole) grid[r][c].jelly = amt || 1;
    });
    (level.frosting || []).forEach(([r, c, amt]) => {
      if (grid[r] && grid[r][c] && !grid[r][c].isHole) grid[r][c].frosting = amt || 1;
    });
    (level.locks || []).forEach(([r, c, amt]) => {
      if (grid[r] && grid[r][c] && !grid[r][c].isHole) grid[r][c].lock = amt || 1;
    });
    (level.blankets || []).forEach(([r, c]) => {
      if (grid[r] && grid[r][c] && !grid[r][c].isHole && grid[r][c].frosting === 0) {
        grid[r][c].blanket = true;
      }
    });
    (level.exits || []).forEach(([r, c]) => {
      if (grid[r] && grid[r][c] && !grid[r][c].isHole) grid[r][c].isExit = true;
    });
    (level.conveyors || []).forEach(({ row, dir }) => {
      if (!grid[row]) return;
      for (let c = 0; c < cols; c++) {
        if (!grid[row][c].isHole) grid[row][c].conveyor = dir >= 0 ? 1 : -1;
      }
    });
    (level.portals || []).forEach(({ fromR, fromC, toR, toC }) => {
      if (grid[fromR] && grid[fromR][fromC] && grid[toR] && grid[toR][toC] && !grid[fromR][fromC].isHole && !grid[toR][toC].isHole) {
        grid[fromR][fromC].portalIn = { toR, toC };
        grid[toR][toC].portalOut = true;
      }
    });

    const ingObj = (level.objectives || []).find(o => o.type === 'ingredients');
    const totalIngredients = ingObj ? ingObj.target : 0;
    let ingredientsPlaced = 0;

    const tileTypes = (Array.isArray(level.tileTypes) && level.tileTypes.length >= 3)
      ? level.tileTypes.slice()
      : Array.from({ length: level.colors || 5 }, (_, i) => i);
    const pickRandomType = () => tileTypes[Math.floor(rng() * tileTypes.length)];

    // Place presets first
    (level.preset || []).forEach(([r, c, kind]) => {
      const cell = grid[r] && grid[r][c];
      if (!cell || !canHoldTile(cell)) return;
      if (kind === 'ingredient') {
        cell.tile = makeTile(-1, SPECIAL.NONE, { isIngredient: true });
        ingredientsPlaced += 1;
      } else if (kind === 'color') {
        cell.tile = makeTile(-1, SPECIAL.COLOR);
      } else if (kind === 'bomb') {
        cell.tile = makeTile(pickNonMatchingColor(grid, r, c, tileTypes, rng), SPECIAL.NONE, { bomb: level.bombStart || 10 });
      } else {
        cell.tile = makeTile(pickNonMatchingColor(grid, r, c, tileTypes, rng), kind);
      }
    });

    // Fill remaining tiles without immediate 3-matches
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!canHoldTile(cell) || cell.tile) continue;
        cell.tile = makeTile(pickNonMatchingColor(grid, r, c, tileTypes, rng));
      }
    }

    // Re-roll any tile involved in a preset-adjacent accidental match (up to 8 passes)
    for (let pass = 0; pass < 8; pass++) {
      let fixed = false;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          if (!canHoldTile(cell) || !cell.tile || cell.tile.color < 0) continue;
          const col = cell.tile.color;
          const hLeft = c >= 2 && grid[r][c-1].tile?.color === col && grid[r][c-2].tile?.color === col;
          const hMid = c >= 1 && c + 1 < cols && grid[r][c-1].tile?.color === col && grid[r][c+1].tile?.color === col;
          const vUp = r >= 2 && grid[r-1][c].tile?.color === col && grid[r-2][c].tile?.color === col;
          const vMid = r >= 1 && r + 1 < rows && grid[r-1][c].tile?.color === col && grid[r+1][c].tile?.color === col;
          const sq = (r + 1 < rows && c + 1 < cols && grid[r][c+1].tile?.color === col && grid[r+1][c].tile?.color === col && grid[r+1][c+1].tile?.color === col)
            || (r >= 1 && c >= 1 && grid[r][c-1].tile?.color === col && grid[r-1][c].tile?.color === col && grid[r-1][c-1].tile?.color === col);
          if (hLeft || hMid || vUp || vMid || sq) {
            const alts = tileTypes.filter(t => t !== col);
            if (alts.length) {
              cell.tile.color = alts[Math.floor(rng() * alts.length)];
              fixed = true;
            }
          }
        }
      }
      if (!fixed) break;
    }

    const objectives = (level.objectives || []).map(o => {
      if (o.type === 'jelly') {
        let total = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (grid[r][c].jelly > 0) total++;
        return { ...o, total, done: 0 };
      }
      if (o.type === 'frosting') {
        let total = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (grid[r][c].frosting > 0) total++;
        return { ...o, total, done: 0 };
      }
      if (o.type === 'locks') {
        let total = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (grid[r][c].lock > 0) total++;
        return { ...o, total, done: 0 };
      }
      if (o.type === 'ingredients') {
        return { ...o, total: o.target, done: 0 };
      }
      return { ...o, total: o.target, done: 0 };
    });

    // Inject pre-game booster & win-streak starting specials onto plain unlocked tiles
    const placedBonusSpecials = [];
    if (Array.isArray(opts.startingSpecials) && opts.startingSpecials.length > 0) {
      const candidates = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          if (
            canHoldTile(cell) &&
            cell.lock === 0 &&
            cell.tile &&
            !cell.tile.isIngredient &&
            cell.tile.special === SPECIAL.NONE
          ) {
            candidates.push({ r, c });
          }
        }
      }
      // Fisher-Yates shuffle using state RNG
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = candidates[i]; candidates[i] = candidates[j]; candidates[j] = tmp;
      }
      opts.startingSpecials.forEach((spec, idx) => {
        const pos = candidates[idx];
        if (!pos) return;
        const tile = grid[pos.r][pos.c].tile;
        if (!tile) return;
        if (spec === 'striped') {
          tile.special = rng() < 0.5 ? SPECIAL.STRIPED_H : SPECIAL.STRIPED_V;
        } else if (spec === 'stripedH' || spec === 'stripedV' || spec === 'wrapped' || spec === 'duck') {
          tile.special = spec;
        } else if (spec === 'color') {
          tile.special = SPECIAL.COLOR;
          tile.color = -1;
        } else {
          return;
        }
        placedBonusSpecials.push({ r: pos.r, c: pos.c, special: tile.special });
      });
    }

    const state = {
      level,
      rows,
      cols,
      colors: tileTypes.length,
      tileTypes,
      grid,
      movesLeft: level.moves + (Number(opts.bonusMoves) || 0),
      movesUsed: 0,
      score: 0,
      scoreMult: typeof opts.scoreMult === 'number' && opts.scoreMult > 0 ? opts.scoreMult : 1,
      combo: 0,
      maxCombo: 0,
      objectives,
      collectedByColor: new Array(TILE_META.length).fill(0),
      specialsCreated: 0,
      ingredientsDropped: 0,
      ingredientsRemainingToSpawn: Math.max(0, totalIngredients - ingredientsPlaced),
      blanketClearedThisTurn: false,
      blanketCap: level.blanketCap || 10,
      timeLimit: level.timeLimit || 0,
      timeLeft: level.timeLimit || 0,
      sabotageEvery: level.sabotageEvery || 0,
      turnsSinceSabotage: 0,
      lossReason: '',
      bonusSpecialsPlaced: placedBonusSpecials,
      status: 'playing', // 'playing' | 'won' | 'lost'
      rng
    };

    // Ensure at least one valid move on start
    if (!findFirstValidMove(state)) {
      shuffleBoard(state, true);
    }
    return state;
  }

  function isMatchableTile(tile) {
    return !!tile && !tile.isIngredient && tile.color >= 0 && tile.special !== SPECIAL.COLOR;
  }

  function pickNonMatchingColor(grid, r, c, poolOrCount, rng) {
    const pool = Array.isArray(poolOrCount)
      ? poolOrCount
      : Array.from({ length: poolOrCount }, (_, i) => i);
    const banned = new Set();
    if (c >= 2) {
      const a = grid[r][c - 1].tile;
      const b = grid[r][c - 2].tile;
      if (isMatchableTile(a) && isMatchableTile(b) && a.color === b.color) {
        banned.add(a.color);
      }
    }
    if (r >= 2) {
      const a = grid[r - 1][c].tile;
      const b = grid[r - 2][c].tile;
      if (isMatchableTile(a) && isMatchableTile(b) && a.color === b.color) {
        banned.add(a.color);
      }
    }
    // Avoid immediate 2x2 square on spawn
    if (r >= 1 && c >= 1) {
      const a = grid[r - 1][c].tile;
      const b = grid[r][c - 1].tile;
      const d = grid[r - 1][c - 1].tile;
      if (isMatchableTile(a) && isMatchableTile(b) && isMatchableTile(d) && a.color === b.color && b.color === d.color) {
        banned.add(a.color);
      }
    }
    const choices = pool.filter(k => !banned.has(k));
    if (choices.length === 0) return pool[Math.floor(rng() * pool.length)];
    return choices[Math.floor(rng() * choices.length)];
  }

  function colorAt(state, r, c) {
    if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) return -99;
    const cell = state.grid[r][c];
    if (!canHoldTile(cell) || !isMatchableTile(cell.tile)) return -99;
    return cell.tile.color;
  }

  // Returns match groups: array of { cells: [{r,c}], color, spawnSpecial, spawnAt: {r,c}, kind }
  function findMatchGroups(state, preferredCoords = []) {
    const hRuns = [];
    const vRuns = [];

    // Horizontal runs
    for (let r = 0; r < state.rows; r++) {
      let c = 0;
      while (c < state.cols) {
        const col = colorAt(state, r, c);
        if (col < 0) { c++; continue; }
        let end = c + 1;
        while (end < state.cols && colorAt(state, r, end) === col) end++;
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          hRuns.push({ cells, color: col, dir: 'h' });
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < state.cols; c++) {
      let r = 0;
      while (r < state.rows) {
        const col = colorAt(state, r, c);
        if (col < 0) { r++; continue; }
        let end = r + 1;
        while (end < state.rows && colorAt(state, end, c) === col) end++;
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          vRuns.push({ cells, color: col, dir: 'v' });
        }
        r = end;
      }
    }

    // Merge intersecting runs of the same color into connected groups
    const allRuns = [...hRuns, ...vRuns];
    const used = new Array(allRuns.length).fill(false);
    const groups = [];
    const usedKeys = new Set();

    function key(pt) { return `${pt.r},${pt.c}`; }

    for (let i = 0; i < allRuns.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      const cluster = [allRuns[i]];
      const cellMap = new Map();
      allRuns[i].cells.forEach(p => cellMap.set(key(p), p));
      let hasH = allRuns[i].dir === 'h';
      let hasV = allRuns[i].dir === 'v';
      let maxH = allRuns[i].dir === 'h' ? allRuns[i].cells.length : 0;
      let maxV = allRuns[i].dir === 'v' ? allRuns[i].cells.length : 0;
      const color = allRuns[i].color;

      let expanded = true;
      while (expanded) {
        expanded = false;
        for (let j = 0; j < allRuns.length; j++) {
          if (used[j] || allRuns[j].color !== color) continue;
          const overlaps = allRuns[j].cells.some(p => cellMap.has(key(p)));
          if (overlaps) {
            used[j] = true;
            cluster.push(allRuns[j]);
            allRuns[j].cells.forEach(p => cellMap.set(key(p), p));
            if (allRuns[j].dir === 'h') { hasH = true; maxH = Math.max(maxH, allRuns[j].cells.length); }
            if (allRuns[j].dir === 'v') { hasV = true; maxV = Math.max(maxV, allRuns[j].cells.length); }
            expanded = true;
          }
        }
      }

      const cells = Array.from(cellMap.values());
      cells.forEach(p => usedKeys.add(key(p)));

      // Determine spawned special
      let spawnSpecial = SPECIAL.NONE;
      if (maxH >= 5 || maxV >= 5) {
        spawnSpecial = SPECIAL.COLOR;
      } else if (hasH && hasV) {
        spawnSpecial = SPECIAL.WRAPPED;
      } else if (maxH === 4) {
        spawnSpecial = SPECIAL.STRIPED_V; // horizontal 4 creates vertical stripe blaster
      } else if (maxV === 4) {
        spawnSpecial = SPECIAL.STRIPED_H; // vertical 4 creates horizontal stripe blaster
      }

      // Choose anchor cell (prefer player-swapped tile inside group)
      let spawnAt = null;
      if (spawnSpecial) {
        for (const pref of preferredCoords) {
          if (pref && cellMap.has(key(pref)) && state.grid[pref.r][pref.c].lock === 0) {
            spawnAt = { r: pref.r, c: pref.c };
            break;
          }
        }
        if (!spawnAt) {
          // Prefer intersection for L/T, else middle cell
          if (hasH && hasV) {
            const hSet = new Set();
            cluster.filter(rn => rn.dir === 'h').forEach(rn => rn.cells.forEach(p => hSet.add(key(p))));
            const inter = cluster.filter(rn => rn.dir === 'v').flatMap(rn => rn.cells).find(p => hSet.has(key(p)));
            spawnAt = inter || cells[Math.floor(cells.length / 2)];
          } else {
            spawnAt = cells[Math.floor(cells.length / 2)];
          }
        }
      }

      groups.push({ cells, color, spawnSpecial, spawnAt, kind: hasH && hasV ? 'lt' : 'line' });
    }

    // Check 2x2 square matches (creates Rubber Duck flyer) on cells not already matched
    for (let r = 0; r < state.rows - 1; r++) {
      for (let c = 0; c < state.cols - 1; c++) {
        const col = colorAt(state, r, c);
        if (col < 0) continue;
        if (
          colorAt(state, r, c + 1) === col &&
          colorAt(state, r + 1, c) === col &&
          colorAt(state, r + 1, c + 1) === col
        ) {
          const sq = [{ r, c }, { r, c: c + 1 }, { r: r + 1, c }, { r: r + 1, c: c + 1 }];
          if (sq.some(p => usedKeys.has(key(p)))) continue;
          // Ensure none are locked inside an existing square conflict
          sq.forEach(p => usedKeys.add(key(p)));
          let spawnAt = sq[0];
          for (const pref of preferredCoords) {
            if (pref && sq.some(p => p.r === pref.r && p.c === pref.c)) {
              spawnAt = { r: pref.r, c: pref.c };
              break;
            }
          }
          groups.push({ cells: sq, color: col, spawnSpecial: SPECIAL.DUCK, spawnAt, kind: 'square' });
        }
      }
    }

    return groups;
  }

  function isSpecialCombo(aTile, bTile) {
    if (!aTile || !bTile || aTile.isIngredient || bTile.isIngredient) return false;
    if (aTile.special === SPECIAL.COLOR || bTile.special === SPECIAL.COLOR) return true;
    return !!aTile.special && !!bTile.special;
  }

  function swapCellsRaw(state, a, b) {
    const tmp = state.grid[a.r][a.c].tile;
    state.grid[a.r][a.c].tile = state.grid[b.r][b.c].tile;
    state.grid[b.r][b.c].tile = tmp;
  }

  function canMakeSwap(state, a, b, freeSwap = false) {
    if (!isAdjacent(a, b)) return { valid: false, reason: 'not-adjacent' };
    const ca = state.grid[a.r] && state.grid[a.r][a.c];
    const cb = state.grid[b.r] && state.grid[b.r][b.c];
    if (!canSwapTile(ca) || !canSwapTile(cb)) return { valid: false, reason: 'blocked' };

    if (freeSwap) return { valid: true, isCombo: isSpecialCombo(ca.tile, cb.tile), freeSwap: true };

    if (isSpecialCombo(ca.tile, cb.tile)) {
      return { valid: true, isCombo: true };
    }

    swapCellsRaw(state, a, b);
    const groups = findMatchGroups(state, [a, b]);
    swapCellsRaw(state, a, b);
    if (groups.length > 0) return { valid: true, isCombo: false };
    return { valid: false, reason: 'no-match' };
  }

  function findAllValidMoves(state) {
    const moves = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const a = { r, c };
        if (!canSwapTile(state.grid[r][c])) continue;
        const neighbors = [{ r, c: c + 1 }, { r: r + 1, c }];
        for (const b of neighbors) {
          if (b.r >= state.rows || b.c >= state.cols) continue;
          if (!canSwapTile(state.grid[b.r][b.c])) continue;
          const res = canMakeSwap(state, a, b, false);
          if (res.valid) {
            moves.push({ a, b, isCombo: !!res.isCombo });
          }
        }
      }
    }
    return moves;
  }

  function findFirstValidMove(state) {
    const moves = findAllValidMoves(state);
    if (moves.length === 0) return null;
    // Prefer special combo hints if available
    const combo = moves.find(m => m.isCombo);
    return combo || moves[0];
  }

  function shuffleBoard(state, silent = false) {
    const movableCells = [];
    const colors = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (canSwapTile(cell) && cell.tile && !cell.tile.special && !cell.tile.isIngredient) {
          movableCells.push(cell);
          colors.push(cell.tile.color);
        }
      }
    }

    for (let attempt = 0; attempt < 25; attempt++) {
      // Fisher-Yates shuffle
      for (let i = colors.length - 1; i > 0; i--) {
        const j = Math.floor(state.rng() * (i + 1));
        const t = colors[i]; colors[i] = colors[j]; colors[j] = t;
      }
      for (let i = 0; i < movableCells.length; i++) {
        movableCells[i].tile.color = colors[i];
      }
      if (findMatchGroups(state).length === 0 && findFirstValidMove(state)) {
        return { shuffled: true, silent };
      }
    }

    // Fallback: guarantee a matchable pattern on any 3 playable neighboring tiles
    if (movableCells.length >= 3) {
      const pool = state.tileTypes || Array.from({ length: state.colors }, (_, i) => i);
      const targetColor = pool[Math.floor(state.rng() * pool.length)];
      movableCells[0].tile.color = targetColor;
      movableCells[1].tile.color = targetColor;
      movableCells[2].tile.color = targetColor;
    }
    return { shuffled: true, silent };
  }

  // Pick a smart target cell for a Rubber Duck flyer
  function pickDuckTarget(state, excludeSet = new Set()) {
    const priority = { jelly2: [], lock: [], frosting: [], blanket: [], jelly1: [], ingCol: [], normal: [] };
    const ingCols = new Set();
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        if (state.grid[r][c].tile && state.grid[r][c].tile.isIngredient) ingCols.add(c);
      }
    }

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const k = `${r},${c}`;
        if (excludeSet.has(k)) continue;
        const cell = state.grid[r][c];
        if (cell.isHole) continue;
        if (cell.tile && cell.tile.isIngredient) continue;
        if (cell.lock > 0) priority.lock.push({ r, c });
        else if (cell.jelly >= 2) priority.jelly2.push({ r, c });
        else if (cell.frosting > 0) priority.frosting.push({ r, c });
        else if (cell.blanket) priority.blanket.push({ r, c });
        else if (cell.jelly === 1) priority.jelly1.push({ r, c });
        else if (ingCols.has(c) && cell.tile) priority.ingCol.push({ r, c });
        else if (cell.tile) priority.normal.push({ r, c });
      }
    }
    const buckets = [priority.lock, priority.jelly2, priority.frosting, priority.blanket, priority.jelly1, priority.ingCol, priority.normal];
    for (const b of buckets) {
      if (b.length > 0) {
        return b[Math.floor(state.rng() * b.length)];
      }
    }
    return null;
  }

  function addScore(state, pts) {
    const mult = (state.scoreMult || 1) * (state.combo >= 2 && state.comboMult ? state.comboMult : 1);
    state.score += Math.round(pts * mult);
  }

  function recordObjectiveProgress(state, kind, amount = 1, color = -1) {
    for (const obj of state.objectives) {
      if (obj.type === kind) {
        if (kind === 'color' && obj.color !== color) continue;
        obj.done = Math.min(obj.total, obj.done + amount);
      }
    }
  }

  function updateAbsoluteObjectives(state) {
    const rem = countRemaining(state);
    for (const obj of state.objectives) {
      if (obj.type === 'score') obj.done = Math.min(obj.total, state.score);
      if (obj.type === 'jelly') obj.done = obj.total - rem.jelly;
      if (obj.type === 'frosting') obj.done = obj.total - rem.frosting;
      if (obj.type === 'locks') obj.done = obj.total - rem.locks;
      if (obj.type === 'ingredients') obj.done = Math.min(obj.total, state.ingredientsDropped);
      if (obj.type === 'special') obj.done = Math.min(obj.total, state.specialsCreated);
    }
  }

  function checkObjectivesMet(state) {
    updateAbsoluteObjectives(state);
    return state.objectives.every(o => o.done >= o.total);
  }

  // Hit one cell (from match, blaster, bomb, duck, or hammer booster)
  // Returns list of chain special activations discovered
  function hitCell(state, r, c, events, options = {}) {
    if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) return [];
    const cell = state.grid[r][c];
    if (cell.isHole) return [];
    const chains = [];
    const fromDirectBlast = !!options.blast;
    const hitSet = options.hitSet || new Set();
    const k = `${r},${c}`;
    if (hitSet.has(k) && !options.allowRehit) return [];
    hitSet.add(k);

    if (cell.frosting > 0) {
      cell.frosting -= 1;
      events.frostingHits.push({ r, c, remaining: cell.frosting });
      addScore(state, 90);
      return chains;
    }

    if (cell.blanket) {
      cell.blanket = false;
      state.blanketClearedThisTurn = true;
      events.blanketHits.push({ r, c });
      addScore(state, 120);
      return chains;
    }

    if (cell.lock > 0) {
      cell.lock -= 1;
      events.lockHits.push({ r, c });
      addScore(state, 110);
      // Match unlocks cage without destroying tile underneath (authentic Candy Crush)
      if (!fromDirectBlast) return chains;
    }

    const tile = cell.tile;
    if (!tile) return chains;
    if (tile.isIngredient) return chains; // ingredients are never destroyed

    // Preserve cell if a new special is spawning right here
    const isSpawnAnchor = options.spawnMap && options.spawnMap.has(k);

    // Damage jelly underneath
    if (cell.jelly > 0) {
      cell.jelly -= 1;
      events.jellyHits.push({ r, c, remaining: cell.jelly });
      addScore(state, 150);
    }

    if (isSpawnAnchor) {
      return chains;
    }

    // Trigger special effect if present and not suppressed
    if (tile.special && !options.skipSpecial) {
      chains.push({ r, c, special: tile.special, color: tile.color });
    }

    if (tile.color >= 0 && tile.color < TILE_META.length) {
      state.collectedByColor[tile.color] += 1;
      recordObjectiveProgress(state, 'color', 1, tile.color);
    }

    events.cleared.push({ r, c, color: tile.color, special: tile.special, uid: tile.uid });
    cell.tile = null;
    addScore(state, 60 * Math.max(1, state.combo));
    return chains;
  }

  // Damage frosting & blankets adjacent to a normal match
  function hitAdjacentBlockers(state, matchCoords, events) {
    const visited = new Set();
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const pt of matchCoords) {
      for (const [dr, dc] of dirs) {
        const nr = pt.r + dr;
        const nc = pt.c + dc;
        if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) continue;
        const k = `${nr},${nc}`;
        if (visited.has(k)) continue;
        const cell = state.grid[nr][nc];
        if (cell.isHole) continue;
        if (cell.frosting > 0) {
          visited.add(k);
          cell.frosting -= 1;
          events.frostingHits.push({ r: nr, c: nc, remaining: cell.frosting });
          addScore(state, 90);
        } else if (cell.blanket) {
          visited.add(k);
          cell.blanket = false;
          state.blanketClearedThisTurn = true;
          events.blanketHits.push({ r: nr, c: nc });
          addScore(state, 120);
        }
      }
    }
  }

  function processChainSpecials(state, queue, events, hitSet, opts = {}) {
    const triggeredKeys = new Set();
    let guard = 0;
    while (queue.length > 0 && guard < 180) {
      guard++;
      const item = queue.shift();
      const tk = `${item.r},${item.c},${item.special}`;
      if (triggeredKeys.has(tk)) continue;
      triggeredKeys.add(tk);

      events.specials.push({ ...item });

      if (item.special === SPECIAL.STRIPED_H) {
        for (let c = 0; c < state.cols; c++) {
          queue.push(...hitCell(state, item.r, c, events, { blast: true, hitSet }));
        }
        addScore(state, 180);
      } else if (item.special === SPECIAL.STRIPED_V) {
        for (let r = 0; r < state.rows; r++) {
          queue.push(...hitCell(state, r, item.c, events, { blast: true, hitSet }));
        }
        addScore(state, 180);
      } else if (item.special === SPECIAL.WRAPPED) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            queue.push(...hitCell(state, item.r + dr, item.c + dc, events, { blast: true, hitSet }));
          }
        }
        addScore(state, 260);
      } else if (item.special === SPECIAL.COLOR) {
        const targetColor = (opts.colorTarget >= 0) ? opts.colorTarget : pickMostCommonColor(state);
        const zapped = [];
        for (let r = 0; r < state.rows; r++) {
          for (let c = 0; c < state.cols; c++) {
            const cell = state.grid[r][c];
            if (cell.tile && !cell.tile.isIngredient && cell.tile.color === targetColor) {
              zapped.push({ r, c });
              queue.push(...hitCell(state, r, c, events, { blast: true, hitSet }));
            }
          }
        }
        events.beams.push({ from: { r: item.r, c: item.c }, targets: zapped, color: targetColor });
        addScore(state, 400);
      } else if (item.special === SPECIAL.DUCK) {
        const target = pickDuckTarget(state, hitSet);
        if (target) {
          events.ducks.push({ from: { r: item.r, c: item.c }, to: target });
          queue.push(...hitCell(state, target.r, target.c, events, { blast: true, hitSet, allowRehit: true }));
          addScore(state, 220);
        }
      }
    }
  }

  function pickMostCommonColor(state) {
    const counts = new Array(TILE_META.length).fill(0);
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const t = state.grid[r][c].tile;
        if (t && !t.isIngredient && t.color >= 0 && t.color < TILE_META.length) counts[t.color]++;
      }
    }
    let best = (state.tileTypes && state.tileTypes[0]) || 0;
    for (let i = 0; i < counts.length; i++) if (counts[i] > counts[best]) best = i;
    return best;
  }

  function newEvents() {
    return {
      cleared: [],
      spawned: [],
      specials: [],
      beams: [],
      ducks: [],
      jellyHits: [],
      frostingHits: [],
      lockHits: [],
      blanketHits: [],
      blanketSpawn: null,
      ingredientsExited: [],
      comboName: null,
      combo: 0,
      megaCombo: null
    };
  }

  // Execute a Special + Special swap combo
  function triggerMegaCombo(state, a, b, events) {
    const ta = state.grid[a.r][a.c].tile;
    const tb = state.grid[b.r][b.c].tile;
    const sa = ta.special;
    const sb = tb.special;
    const hitSet = new Set();
    const queue = [];

    // Helper: consume both swapped tiles first so they don't re-trigger cleanly
    const clearPair = () => {
      events.cleared.push({ r: a.r, c: a.c, color: ta.color, special: sa, uid: ta.uid });
      events.cleared.push({ r: b.r, c: b.c, color: tb.color, special: sb, uid: tb.uid });
      if (state.grid[a.r][a.c].jelly > 0) { state.grid[a.r][a.c].jelly--; events.jellyHits.push({ r: a.r, c: a.c, remaining: state.grid[a.r][a.c].jelly }); }
      if (state.grid[b.r][b.c].jelly > 0) { state.grid[b.r][b.c].jelly--; events.jellyHits.push({ r: b.r, c: b.c, remaining: state.grid[b.r][b.c].jelly }); }
      state.grid[a.r][a.c].tile = null;
      state.grid[b.r][b.c].tile = null;
      hitSet.add(`${a.r},${a.c}`);
      hitSet.add(`${b.r},${b.c}`);
    };

    const isStriped = s => s === SPECIAL.STRIPED_H || s === SPECIAL.STRIPED_V;

    // 1. Color Bomb + Color Bomb => FULL BOARD WIPE!
    if (sa === SPECIAL.COLOR && sb === SPECIAL.COLOR) {
      events.megaCombo = 'DOUBLE RAINBOW';
      clearPair();
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          queue.push(...hitCell(state, r, c, events, { blast: true, hitSet, allowRehit: true }));
        }
      }
      addScore(state, 1800);
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 2. Color Bomb + anything
    if (sa === SPECIAL.COLOR || sb === SPECIAL.COLOR) {
      const bombPos = sa === SPECIAL.COLOR ? a : b;
      const otherTile = sa === SPECIAL.COLOR ? tb : ta;
      const otherSpecial = otherTile.special;
      const targetColor = otherTile.color >= 0 ? otherTile.color : pickMostCommonColor(state);
      clearPair();

      const targets = [];
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const cell = state.grid[r][c];
          if (cell.tile && !cell.tile.isIngredient && cell.tile.color === targetColor) {
            targets.push({ r, c });
          }
        }
      }
      events.beams.push({ from: bombPos, targets, color: targetColor });

      if (isStriped(otherSpecial)) {
        events.megaCombo = 'RAINBOW BLAST';
        for (const t of targets) {
          const cell = state.grid[t.r][t.c];
          if (!cell.tile) continue;
          const dir = state.rng() < 0.5 ? SPECIAL.STRIPED_H : SPECIAL.STRIPED_V;
          cell.tile.special = dir;
          queue.push(...hitCell(state, t.r, t.c, events, { blast: true, hitSet }));
        }
        addScore(state, 1100);
      } else if (otherSpecial === SPECIAL.WRAPPED) {
        events.megaCombo = 'RAINBOW BOOM';
        for (const t of targets) {
          const cell = state.grid[t.r][t.c];
          if (!cell.tile) continue;
          cell.tile.special = SPECIAL.WRAPPED;
          queue.push(...hitCell(state, t.r, t.c, events, { blast: true, hitSet }));
        }
        addScore(state, 1250);
      } else if (otherSpecial === SPECIAL.DUCK) {
        events.megaCombo = 'DUCK PARADE';
        for (const t of targets) {
          const cell = state.grid[t.r][t.c];
          if (!cell.tile) continue;
          cell.tile.special = SPECIAL.DUCK;
          queue.push(...hitCell(state, t.r, t.c, events, { blast: true, hitSet }));
        }
        addScore(state, 1100);
      } else {
        events.megaCombo = 'COLOR ZAP';
        for (const t of targets) {
          queue.push(...hitCell(state, t.r, t.c, events, { blast: true, hitSet }));
        }
        addScore(state, 700);
      }
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 3. Striped + Striped => Giant Cross
    if (isStriped(sa) && isStriped(sb)) {
      events.megaCombo = 'CROSS BLAST';
      clearPair();
      events.specials.push({ r: b.r, c: b.c, special: SPECIAL.STRIPED_H, color: tb.color });
      events.specials.push({ r: b.r, c: b.c, special: SPECIAL.STRIPED_V, color: ta.color });
      for (let c = 0; c < state.cols; c++) queue.push(...hitCell(state, b.r, c, events, { blast: true, hitSet }));
      for (let r = 0; r < state.rows; r++) queue.push(...hitCell(state, r, b.c, events, { blast: true, hitSet }));
      addScore(state, 650);
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 4. Striped + Wrapped => Mega 3x3 Cross
    if ((isStriped(sa) && sb === SPECIAL.WRAPPED) || (sa === SPECIAL.WRAPPED && isStriped(sb))) {
      events.megaCombo = 'MEGA CROSS';
      clearPair();
      for (let d = -1; d <= 1; d++) {
        const rr = b.r + d;
        const cc = b.c + d;
        if (rr >= 0 && rr < state.rows) {
          events.specials.push({ r: rr, c: b.c, special: SPECIAL.STRIPED_H, color: ta.color });
          for (let c = 0; c < state.cols; c++) queue.push(...hitCell(state, rr, c, events, { blast: true, hitSet }));
        }
        if (cc >= 0 && cc < state.cols) {
          events.specials.push({ r: b.r, c: cc, special: SPECIAL.STRIPED_V, color: tb.color });
          for (let r = 0; r < state.rows; r++) queue.push(...hitCell(state, r, cc, events, { blast: true, hitSet }));
        }
      }
      addScore(state, 1050);
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 5. Wrapped + Wrapped => Giant 5x5 Explosion
    if (sa === SPECIAL.WRAPPED && sb === SPECIAL.WRAPPED) {
      events.megaCombo = 'SUPER BOOM';
      clearPair();
      events.specials.push({ r: b.r, c: b.c, special: SPECIAL.WRAPPED, color: tb.color, big: true });
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          queue.push(...hitCell(state, b.r + dr, b.c + dc, events, { blast: true, hitSet }));
        }
      }
      addScore(state, 950);
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 6. Duck + Duck => 3 flying Rubber Ducks
    if (sa === SPECIAL.DUCK && sb === SPECIAL.DUCK) {
      events.megaCombo = 'TRIPLE DUCK';
      clearPair();
      const picked = new Set(hitSet);
      for (let i = 0; i < 3; i++) {
        const tgt = pickDuckTarget(state, picked);
        if (!tgt) break;
        picked.add(`${tgt.r},${tgt.c}`);
        events.ducks.push({ from: b, to: tgt });
        queue.push(...hitCell(state, tgt.r, tgt.c, events, { blast: true, hitSet, allowRehit: true }));
      }
      addScore(state, 650);
      processChainSpecials(state, queue, events, hitSet);
      return;
    }

    // 7. Duck + Striped / Wrapped
    if (sa === SPECIAL.DUCK || sb === SPECIAL.DUCK) {
      const otherSpecial = sa === SPECIAL.DUCK ? sb : sa;
      events.megaCombo = otherSpecial === SPECIAL.WRAPPED ? 'DUCK BOMB' : 'DUCK BLAST';
      clearPair();
      const tgt = pickDuckTarget(state, hitSet);
      if (tgt) {
        events.ducks.push({ from: b, to: tgt, carrySpecial: otherSpecial });
        queue.push({ r: tgt.r, c: tgt.c, special: otherSpecial, color: tb.color });
        queue.push(...hitCell(state, tgt.r, tgt.c, events, { blast: true, hitSet, allowRehit: true }));
      }
      addScore(state, 750);
      processChainSpecials(state, queue, events, hitSet);
    }
  }

  // Apply gravity + diagonal slides around holes/frosting/blankets + top refills
  function applyGravityAndRefill(state) {
    const moved = [];
    const spawned = [];
    const exited = [];

    // First, drop ingredients at exit cells
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isExit && cell.tile && cell.tile.isIngredient) {
          exited.push({ r, c, uid: cell.tile.uid });
          cell.tile = null;
          state.ingredientsDropped += 1;
          addScore(state, 1000);
          recordObjectiveProgress(state, 'ingredients', 1);
        }
      }
    }

    // Vertical fall pass + diagonal slide pass until settled
    let changed = true;
    let passes = 0;
    while (changed && passes < state.rows * 2 + 4) {
      changed = false;
      passes++;

      // Straight down
      for (let r = state.rows - 2; r >= 0; r--) {
        for (let c = 0; c < state.cols; c++) {
          const src = state.grid[r][c];
          if (!canHoldTile(src) || !src.tile || src.lock > 0) continue;
          const dst = state.grid[r + 1][c];
          if (canHoldTile(dst) && dst.tile === null && dst.lock === 0) {
            dst.tile = src.tile;
            src.tile = null;
            moved.push({ uid: dst.tile.uid, fromR: r, fromC: c, toR: r + 1, toC: c });
            changed = true;
          }
        }
      }

      // Teleporter portal hops (from portalIn to linked empty portalOut)
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const src = state.grid[r][c];
          if (!src.portalIn || !canHoldTile(src) || !src.tile || src.lock > 0) continue;
          const dst = state.grid[src.portalIn.toR] && state.grid[src.portalIn.toR][src.portalIn.toC];
          if (dst && canHoldTile(dst) && dst.tile === null && dst.lock === 0) {
            dst.tile = src.tile;
            src.tile = null;
            moved.push({ uid: dst.tile.uid, fromR: r, fromC: c, toR: dst.r, toC: dst.c, teleport: true });
            changed = true;
          }
        }
      }

      // Check exit drop mid-fall
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const cell = state.grid[r][c];
          if (cell.isExit && cell.tile && cell.tile.isIngredient) {
            exited.push({ r, c, uid: cell.tile.uid });
            cell.tile = null;
            state.ingredientsDropped += 1;
            addScore(state, 1000);
            recordObjectiveProgress(state, 'ingredients', 1);
            changed = true;
          }
        }
      }

      // Refill topmost playable empty cells in each column (even below holes on row 0)
      for (let c = 0; c < state.cols; c++) {
        let topOpen = -1;
        for (let r = 0; r < state.rows; r++) {
          if (!state.grid[r][c].isHole) {
            topOpen = r;
            break;
          }
        }
        if (topOpen >= 0) {
          const cell = state.grid[topOpen][c];
          if (canHoldTile(cell) && cell.tile === null && cell.lock === 0) {
            let newTile;
            if (state.ingredientsRemainingToSpawn > 0 && state.rng() < 0.22) {
              newTile = makeTile(-1, SPECIAL.NONE, { isIngredient: true });
              state.ingredientsRemainingToSpawn -= 1;
            } else {
              const pool = state.tileTypes || Array.from({ length: state.colors }, (_, i) => i);
              newTile = makeTile(pool[Math.floor(state.rng() * pool.length)]);
            }
            cell.tile = newTile;
            spawned.push({ uid: newTile.uid, r: topOpen, c, tile: newTile });
            changed = true;
          }
        }
      }

      // Diagonal slide around blocked cells (frosting / hole / blanket / lock)
      if (!changed) {
        for (let r = state.rows - 2; r >= 0; r--) {
          for (let c = 0; c < state.cols; c++) {
            const dst = state.grid[r + 1][c];
            if (!canHoldTile(dst) || dst.tile !== null || dst.lock > 0) continue;
            const dirs = state.rng() < 0.5 ? [-1, 1] : [1, -1];
            for (const dc of dirs) {
              const sc = c + dc;
              if (sc < 0 || sc >= state.cols) continue;
              const src = state.grid[r][sc];
              if (canHoldTile(src) && src.tile && src.lock === 0) {
                dst.tile = src.tile;
                src.tile = null;
                moved.push({ uid: dst.tile.uid, fromR: r, fromC: sc, toR: r + 1, toC: c });
                changed = true;
                break;
              }
            }
          }
        }
      }
    }

    // Final guarantee check for exit cells
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isExit && cell.tile && cell.tile.isIngredient) {
          exited.push({ r, c, uid: cell.tile.uid });
          cell.tile = null;
          state.ingredientsDropped += 1;
          addScore(state, 1000);
          recordObjectiveProgress(state, 'ingredients', 1);
        }
      }
    }

    // Guarantee remaining ingredients eventually spawn if board is settled
    if (state.ingredientsRemainingToSpawn > 0) {
      const rem = countRemaining(state);
      if (rem.ingredientsOnBoard === 0) {
        for (let c = 0; c < state.cols && state.ingredientsRemainingToSpawn > 0; c++) {
          for (let r = 0; r < state.rows; r++) {
            const cell = state.grid[r][c];
            if (canHoldTile(cell) && cell.tile && !cell.tile.special && !cell.tile.isIngredient) {
              const newTile = makeTile(-1, SPECIAL.NONE, { isIngredient: true });
              cell.tile = newTile;
              state.ingredientsRemainingToSpawn -= 1;
              spawned.push({ uid: newTile.uid, r, c, tile: newTile });
              break;
            }
          }
        }
      }
    }

    return { moved, spawned, exited };
  }

  function trySpreadBlanket(state) {
    if (state.blanketClearedThisTurn) return null;
    const rem = countRemaining(state);
    if (rem.blankets === 0 || rem.blankets >= state.blanketCap) return null;

    const candidates = [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        if (!state.grid[r][c].blanket) continue;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols) continue;
          const n = state.grid[nr][nc];
          if (canHoldTile(n) && n.lock === 0 && (!n.tile || (!n.tile.isIngredient && !n.tile.special))) {
            candidates.push({ r: nr, c: nc });
          }
        }
      }
    }
    if (candidates.length === 0) return null;
    const pick = candidates[Math.floor(state.rng() * candidates.length)];
    const target = state.grid[pick.r][pick.c];
    target.blanket = true;
    target.tile = null;
    return pick;
  }

  function getComboLabel(combo) {
    if (combo >= 7) return 'MONKEY MAGIC!';
    if (combo === 6) return 'ICONIC!';
    if (combo === 5) return 'SLAY!';
    if (combo === 4) return 'BANANAS!';
    if (combo === 3) return 'SWEET!';
    if (combo === 2) return 'NICE!';
    return null;
  }

  // Resolve one wave of matches + gravity. Returns rich snapshots for step-by-step playback!
  function resolveMatchWave(state, preferredCoords = []) {
    const groups = findMatchGroups(state, preferredCoords);
    if (groups.length === 0) return null;

    const scoreBefore = state.score;
    const gridBefore = cloneGrid(state.grid);

    state.combo += 1;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const events = newEvents();
    events.combo = state.combo;
    events.comboName = getComboLabel(state.combo);
    events.matchGroups = groups.map(g => ({
      cells: g.cells.map(p => ({ r: p.r, c: p.c })),
      color: g.color,
      spawnSpecial: g.spawnSpecial,
      spawnAt: g.spawnAt ? { r: g.spawnAt.r, c: g.spawnAt.c } : null
    }));

    const spawnMap = new Map();
    const allMatchCoords = [];
    for (const g of groups) {
      g.cells.forEach(p => allMatchCoords.push(p));
      if (g.spawnSpecial && g.spawnAt) {
        spawnMap.set(`${g.spawnAt.r},${g.spawnAt.c}`, {
          r: g.spawnAt.r,
          c: g.spawnAt.c,
          color: g.spawnSpecial === SPECIAL.COLOR ? -1 : g.color,
          special: g.spawnSpecial
        });
      }
    }

    const hitSet = new Set();
    const queue = [];
    for (const pt of allMatchCoords) {
      queue.push(...hitCell(state, pt.r, pt.c, events, { spawnMap, hitSet }));
    }

    hitAdjacentBlockers(state, allMatchCoords, events);

    // Spawn newly forged specials
    spawnMap.forEach((sp) => {
      const cell = state.grid[sp.r][sp.c];
      if (!cell.isHole && cell.frosting === 0 && !cell.blanket) {
        const newTile = makeTile(sp.color, sp.special);
        cell.tile = newTile;
        state.specialsCreated += 1;
        recordObjectiveProgress(state, 'special', 1);
        events.spawned.push({ r: sp.r, c: sp.c, tile: { ...newTile } });
      }
    });

    processChainSpecials(state, queue, events, hitSet);
    const gridAfterPop = cloneGrid(state.grid);
    const fall = applyGravityAndRefill(state);
    events.ingredientsExited = fall.exited;
    events.moved = fall.moved;
    events.refilled = fall.spawned;
    events.gridBefore = gridBefore;
    events.gridAfterPop = gridAfterPop;
    events.gridAfterFall = cloneGrid(state.grid);
    updateAbsoluteObjectives(state);
    events.scoreAfter = state.score;
    events.pointsAdded = state.score - scoreBefore;
    events.objectivesAfter = state.objectives.map(o => ({ ...o }));
    return events;
  }

  // Perform a player swap and resolve all resulting waves synchronously (returns timeline)
  function performSwap(state, a, b, opts = {}) {
    if (state.status !== 'playing') return { valid: false, reason: 'ended' };
    const freeSwap = !!opts.freeSwap;
    const check = canMakeSwap(state, a, b, freeSwap);
    if (!check.valid) return { valid: false, reason: check.reason };

    state.combo = 0;
    state.blanketClearedThisTurn = false;
    if (!freeSwap) {
      state.movesLeft = Math.max(0, state.movesLeft - 1);
      state.movesUsed += 1;
    }

    const gridBeforeSwap = cloneGrid(state.grid);
    swapCellsRaw(state, a, b);
    const gridAfterSwap = cloneGrid(state.grid);
    const waves = [];

    if (check.isCombo) {
      state.combo = 1;
      state.maxCombo = Math.max(state.maxCombo, 1);
      const scoreBefore = state.score;
      const comboEvents = newEvents();
      comboEvents.combo = 1;
      comboEvents.comboName = null;
      comboEvents.gridBefore = cloneGrid(state.grid);
      triggerMegaCombo(state, a, b, comboEvents);
      comboEvents.comboName = comboEvents.megaCombo || getComboLabel(1);
      comboEvents.gridAfterPop = cloneGrid(state.grid);
      const fall = applyGravityAndRefill(state);
      comboEvents.ingredientsExited = fall.exited;
      comboEvents.moved = fall.moved;
      comboEvents.refilled = fall.spawned;
      comboEvents.gridAfterFall = cloneGrid(state.grid);
      updateAbsoluteObjectives(state);
      comboEvents.scoreAfter = state.score;
      comboEvents.pointsAdded = state.score - scoreBefore;
      comboEvents.objectivesAfter = state.objectives.map(o => ({ ...o }));
      waves.push(comboEvents);
    } else if (freeSwap) {
      // Even if a free swap creates no match, allow it cleanly!
      const w0 = resolveMatchWave(state, [a, b]);
      if (w0) waves.push(w0);
    }

    let guard = 0;
    while (guard < 40) {
      guard++;
      const w = resolveMatchWave(state, guard === 1 && !check.isCombo ? [a, b] : []);
      if (!w) break;
      waves.push(w);
    }

    // Conveyor belt shift on non-free moves
    let conveyorMoved = [];
    if (!freeSwap && Array.isArray(state.level.conveyors) && state.level.conveyors.length > 0) {
      conveyorMoved = shiftConveyors(state);
      let cGuard = 0;
      while (cGuard < 20) {
        cGuard++;
        const cw = resolveMatchWave(state);
        if (!cw) break;
        waves.push(cw);
      }
    }

    // Blanket Burrito spread if none cleared this turn
    let blanketSpawn = null;
    if (!freeSwap) {
      blanketSpawn = trySpreadBlanket(state);
    }

    // Ticking Bomb countdown
    let bombExploded = null;
    if (!freeSwap) {
      bombExploded = tickBombs(state);
    }

    // World 9 Jungle CEO Boss Sabotage every N turns!
    let bossEvent = null;
    if (!freeSwap && state.sabotageEvery > 0 && !checkObjectivesMet(state) && !bombExploded) {
      state.turnsSinceSabotage += 1;
      if (state.turnsSinceSabotage >= state.sabotageEvery) {
        state.turnsSinceSabotage = 0;
        bossEvent = triggerBossSabotage(state);
      }
    }

    let shuffled = false;
    if (bombExploded) {
      state.status = 'lost';
      state.lossReason = 'bomb';
    } else if (checkObjectivesMet(state)) {
      state.status = 'won';
    } else if (state.movesLeft <= 0 && !state.timeLimit) {
      state.status = 'lost';
      state.lossReason = 'moves';
    } else if (!findFirstValidMove(state)) {
      shuffleBoard(state, false);
      shuffled = true;
    }

    return {
      valid: true,
      isCombo: !!check.isCombo,
      freeSwap,
      gridBeforeSwap,
      gridAfterSwap,
      finalGrid: cloneGrid(state.grid),
      waves,
      blanketSpawn,
      conveyorMoved,
      bombExploded,
      bossEvent,
      shuffled,
      status: state.status
    };
  }

  function shiftConveyors(state) {
    const moved = [];
    for (const { row, dir } of (state.level.conveyors || [])) {
      if (!state.grid[row]) continue;
      const slots = [];
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[row][c];
        if (canHoldTile(cell) && cell.lock === 0 && cell.tile) slots.push(c);
      }
      if (slots.length < 2) continue;
      const d = dir >= 0 ? 1 : -1;
      const snapshot = slots.map(c => state.grid[row][c].tile);
      for (let i = 0; i < slots.length; i++) {
        const dstIdx = (i + d + slots.length) % slots.length;
        const fromC = slots[i];
        const toC = slots[dstIdx];
        state.grid[row][toC].tile = snapshot[i];
        moved.push({ uid: snapshot[i].uid, fromR: row, fromC, toR: row, toC });
      }
    }
    return moved;
  }

  function tickBombs(state) {
    let boom = null;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const t = state.grid[r][c].tile;
        if (t && typeof t.bomb === 'number') {
          t.bomb -= 1;
          if (t.bomb <= 0 && !boom) boom = { r, c, uid: t.uid };
        }
      }
    }
    return boom;
  }

  function countActiveBombs(state) {
    let n = 0;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const t = state.grid[r][c].tile;
        if (t && typeof t.bomb === 'number') n++;
      }
    }
    return n;
  }

  function triggerBossSabotage(state) {
    const plain = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (canSwapTile(cell) && cell.tile && !cell.tile.isIngredient && !cell.tile.special && typeof cell.tile.bomb !== 'number') {
          plain.push({ r, c });
        }
      }
    }
    if (plain.length === 0) return null;
    const pick = plain[Math.floor(state.rng() * plain.length)];
    const roll = state.rng();
    const cell = state.grid[pick.r][pick.c];
    if (roll < 0.42 && countActiveBombs(state) < 3) {
      cell.tile.bomb = Math.max(6, 9 - Math.floor((state.level.id - 90) / 3));
      return { kind: 'bomb', r: pick.r, c: pick.c, turns: cell.tile.bomb };
    } else if (roll < 0.78) {
      cell.lock = 1;
      return { kind: 'lock', r: pick.r, c: pick.c };
    } else {
      cell.blanket = true;
      cell.tile = null;
      return { kind: 'blanket', r: pick.r, c: pick.c };
    }
  }

  function tickTimer(state, dt) {
    if (state.status !== 'playing' || !state.timeLimit) return false;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      state.status = 'lost';
      state.lossReason = 'timeout';
      return true;
    }
    return false;
  }

  // Booster: Salon Snip (Hammer) hits any single playable cell
  function applySnipBooster(state, r, c) {
    if (state.status !== 'playing') return { valid: false };
    const cell = state.grid[r] && state.grid[r][c];
    if (!cell || cell.isHole) return { valid: false };
    if (cell.tile && cell.tile.isIngredient) return { valid: false };
    if (!cell.tile && cell.frosting === 0 && !cell.blanket && cell.lock === 0) return { valid: false };

    const scoreBefore = state.score;
    const gridBefore = cloneGrid(state.grid);
    state.combo = 1;
    const events = newEvents();
    events.combo = 1;
    events.gridBefore = gridBefore;
    const hitSet = new Set();
    const queue = hitCell(state, r, c, events, { blast: true, hitSet });
    processChainSpecials(state, queue, events, hitSet);
    events.gridAfterPop = cloneGrid(state.grid);
    const fall = applyGravityAndRefill(state);
    events.ingredientsExited = fall.exited;
    events.moved = fall.moved;
    events.refilled = fall.spawned;
    events.gridAfterFall = cloneGrid(state.grid);
    updateAbsoluteObjectives(state);
    events.scoreAfter = state.score;
    events.pointsAdded = state.score - scoreBefore;
    events.objectivesAfter = state.objectives.map(o => ({ ...o }));
    const waves = [events];

    let guard = 0;
    while (guard < 30) {
      guard++;
      const w = resolveMatchWave(state);
      if (!w) break;
      waves.push(w);
    }

    let shuffled = false;
    if (checkObjectivesMet(state)) state.status = 'won';
    else if (!findFirstValidMove(state)) { shuffleBoard(state, false); shuffled = true; }

    return { valid: true, waves, shuffled, status: state.status, finalGrid: cloneGrid(state.grid) };
  }

  function calculateStars(state) {
    const [s1, s2, s3] = state.level.stars;
    if (state.score >= s3) return 3;
    if (state.score >= s2) return 2;
    if (state.score >= s1 || state.status === 'won') return 1;
    return 0;
  }

  // Sugar Crush bonus: converts leftover moves into bonus blasts on victory
  function triggerSugarCrushStep(state) {
    if (state.movesLeft <= 0) return null;
    state.movesLeft -= 1;
    const candidates = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (canSwapTile(cell) && cell.tile && !cell.tile.special && !cell.tile.isIngredient) {
          candidates.push({ r, c });
        }
      }
    }
    const scoreBefore = state.score;
    const gridBefore = cloneGrid(state.grid);
    const events = newEvents();
    events.gridBefore = gridBefore;
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(state.rng() * candidates.length)];
      const tile = state.grid[pick.r][pick.c].tile;
      const spec = state.rng() < 0.7 ? (state.rng() < 0.5 ? SPECIAL.STRIPED_H : SPECIAL.STRIPED_V) : SPECIAL.WRAPPED;
      tile.special = spec;
      events.sugarPick = { r: pick.r, c: pick.c, special: spec };
      const hitSet = new Set();
      const queue = hitCell(state, pick.r, pick.c, events, { blast: true, hitSet });
      processChainSpecials(state, queue, events, hitSet);
      events.gridAfterPop = cloneGrid(state.grid);
      const fall = applyGravityAndRefill(state);
      events.ingredientsExited = fall.exited;
      events.moved = fall.moved;
      events.refilled = fall.spawned;
      events.gridAfterFall = cloneGrid(state.grid);
      addScore(state, 500);
    } else {
      addScore(state, 500);
      events.gridAfterPop = cloneGrid(state.grid);
      events.gridAfterFall = cloneGrid(state.grid);
    }
    events.scoreAfter = state.score;
    events.pointsAdded = state.score - scoreBefore;
    events.objectivesAfter = state.objectives.map(o => ({ ...o }));
    return events;
  }

  // Booster: CEO Cross Zap (clears full row + column at target cell!)
  function applyZapBooster(state, r, c) {
    if (state.status !== 'playing') return { valid: false };
    const target = state.grid[r] && state.grid[r][c];
    if (!target || target.isHole) return { valid: false };

    const scoreBefore = state.score;
    const gridBefore = cloneGrid(state.grid);
    state.combo = 1;
    const events = newEvents();
    events.combo = 1;
    events.megaCombo = 'CROSS ZAP!';
    events.gridBefore = gridBefore;
    const hitSet = new Set();
    const queue = [];
    for (let cc = 0; cc < state.cols; cc++) {
      if (!state.grid[r][cc].isHole) queue.push(...hitCell(state, r, cc, events, { blast: true, hitSet }));
    }
    for (let rr = 0; rr < state.rows; rr++) {
      if (!state.grid[rr][c].isHole) queue.push(...hitCell(state, rr, c, events, { blast: true, hitSet }));
    }
    events.specials.push({ r, c, special: SPECIAL.STRIPED_H, color: 10 });
    events.specials.push({ r, c, special: SPECIAL.STRIPED_V, color: 0 });
    processChainSpecials(state, queue, events, hitSet);
    events.gridAfterPop = cloneGrid(state.grid);
    const fall = applyGravityAndRefill(state);
    events.ingredientsExited = fall.exited;
    events.moved = fall.moved;
    events.refilled = fall.spawned;
    events.gridAfterFall = cloneGrid(state.grid);
    updateAbsoluteObjectives(state);
    events.scoreAfter = state.score;
    events.pointsAdded = state.score - scoreBefore;
    events.objectivesAfter = state.objectives.map(o => ({ ...o }));
    const waves = [events];

    let guard = 0;
    while (guard < 30) {
      guard++;
      const w = resolveMatchWave(state);
      if (!w) break;
      waves.push(w);
    }

    let shuffled = false;
    if (checkObjectivesMet(state)) state.status = 'won';
    else if (!findFirstValidMove(state)) { shuffleBoard(state, false); shuffled = true; }

    return { valid: true, waves, shuffled, status: state.status, finalGrid: cloneGrid(state.grid) };
  }

  return {
    TILE_META,
    SPECIAL,
    createGameState,
    canMakeSwap,
    findMatchGroups,
    findAllValidMoves,
    findFirstValidMove,
    performSwap,
    applySnipBooster,
    applyZapBooster,
    shiftConveyors,
    tickBombs,
    tickTimer,
    countActiveBombs,
    triggerBossSabotage,
    shuffleBoard,
    countRemaining,
    checkObjectivesMet,
    calculateStars,
    triggerSugarCrushStep,
    isPlayable,
    canHoldTile,
    canSwapTile,
    isAdjacent
  };
});
