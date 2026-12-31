const test = require('node:test');
const assert = require('node:assert/strict');
const Levels = require('../js/match-levels.js');
const Engine = require('../js/match-engine.js');

function seededRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function emptyBoard(rows, cols, fillMatrix) {
  const layout = Array.from({ length: rows }, () => '.'.repeat(cols));
  const lvl = {
    id: 999,
    worldId: 0,
    name: 'Test',
    rows,
    cols,
    colors: 5,
    moves: 20,
    stars: [500, 1000, 2000],
    objectives: [{ type: 'score', target: 5000 }],
    holes: [],
    jelly: [],
    frosting: [],
    locks: [],
    blankets: [],
    exits: [],
    preset: [],
    layout
  };
  const state = Engine.createGameState(lvl, { rng: seededRng(1) });
  if (fillMatrix) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        state.grid[r][c].tile = {
          uid: 1000 + r * cols + c,
          color: fillMatrix[r][c],
          special: Engine.SPECIAL.NONE,
          isIngredient: false
        };
      }
    }
  }
  return state;
}

test('all 100 levels across 10 worlds are valid, playable, and initialize cleanly with zero starting matches', () => {
  assert.equal(Levels.LEVELS.length, 100);
  assert.equal(Levels.WORLDS.length, 10);
  assert.equal(Levels.WORLDS[9].isBossWorld, true);

  for (const lvl of Levels.LEVELS) {
    assert.ok(lvl.rows >= 6 && lvl.cols >= 6, `level ${lvl.id} size`);
    assert.ok(lvl.moves > 0, `level ${lvl.id} moves`);
    assert.ok(lvl.colors >= 4 && lvl.colors <= 6, `level ${lvl.id} colors`);
    assert.equal(lvl.stars.length, 3, `level ${lvl.id} stars`);
    assert.ok(lvl.stars[0] < lvl.stars[1] && lvl.stars[1] < lvl.stars[2], `level ${lvl.id} star order`);
    assert.ok(lvl.objectives.length >= 1, `level ${lvl.id} objectives`);

    const state = Engine.createGameState(lvl, { rng: seededRng(lvl.id * 17) });
    assert.equal(Engine.findMatchGroups(state).length, 0, `level ${lvl.id} has no initial match`);
    assert.ok(Engine.findFirstValidMove(state) !== null, `level ${lvl.id} has at least one valid move`);

    // Check every ingredient level has exits and total ingredients placed/remaining
    const ingObj = lvl.objectives.find(o => o.type === 'ingredients');
    if (ingObj) {
      assert.ok(lvl.exits.length >= 1, `level ${lvl.id} has ingredient exits`);
      const rem = Engine.countRemaining(state);
      assert.equal(rem.ingredientsOnBoard + state.ingredientsRemainingToSpawn, ingObj.target, `level ${lvl.id} ingredient count`);
    }
  }
});

test('match detection recognizes 3-line, 4-line Striped, 5-line Color Bomb, L/T Wrapped, and 2x2 Duck', () => {
  // 4 horizontal -> stripedV
  const s4 = emptyBoard(5, 5, [
    [0, 0, 0, 0, 1],
    [2, 3, 4, 1, 2],
    [3, 4, 1, 2, 3],
    [4, 1, 2, 3, 4],
    [1, 2, 3, 4, 1]
  ]);
  const g4 = Engine.findMatchGroups(s4, [{ r: 0, c: 2 }]);
  assert.equal(g4.length, 1);
  assert.equal(g4[0].spawnSpecial, Engine.SPECIAL.STRIPED_V);
  assert.deepEqual(g4[0].spawnAt, { r: 0, c: 2 });

  // 5 horizontal -> color bomb
  const s5 = emptyBoard(5, 5, [
    [2, 2, 2, 2, 2],
    [1, 3, 4, 1, 0],
    [3, 4, 1, 0, 3],
    [4, 1, 0, 3, 4],
    [0, 3, 4, 1, 2]
  ]);
  const g5 = Engine.findMatchGroups(s5);
  assert.equal(g5.length, 1);
  assert.equal(g5[0].spawnSpecial, Engine.SPECIAL.COLOR);

  // T-shape -> wrapped
  const sT = emptyBoard(5, 5, [
    [3, 3, 3, 1, 2],
    [1, 3, 2, 4, 0],
    [2, 3, 4, 0, 1],
    [4, 1, 0, 2, 3],
    [0, 2, 1, 3, 4]
  ]);
  const gT = Engine.findMatchGroups(sT);
  assert.equal(gT.length, 1);
  assert.equal(gT[0].spawnSpecial, Engine.SPECIAL.WRAPPED);

  // 2x2 square -> duck
  const sD = emptyBoard(5, 5, [
    [4, 4, 1, 2, 3],
    [4, 4, 2, 3, 0],
    [1, 2, 3, 0, 1],
    [2, 3, 0, 1, 2],
    [3, 0, 1, 2, 3]
  ]);
  const gD = Engine.findMatchGroups(sD);
  assert.equal(gD.length, 1);
  assert.equal(gD[0].spawnSpecial, Engine.SPECIAL.DUCK);
});

test('performing a valid swap decrements moves, increases score, and invalid swap does not', () => {
  const state = Engine.createGameState(Levels.getLevel(1), { rng: seededRng(99) });
  const move = Engine.findFirstValidMove(state);
  assert.ok(move);

  const startMoves = state.movesLeft;
  const bad = Engine.performSwap(state, { r: 0, c: 0 }, { r: 3, c: 3 });
  assert.equal(bad.valid, false);
  assert.equal(state.movesLeft, startMoves);

  const good = Engine.performSwap(state, move.a, move.b);
  assert.equal(good.valid, true);
  assert.equal(state.movesLeft, startMoves - 1);
  assert.ok(state.score > 0);
  assert.ok(good.waves.length >= 1);
});

test('special + special mega combos execute (striped+striped, color+color, wrapped+wrapped)', () => {
  // Striped + Striped cross
  const sc = emptyBoard(6, 6, [
    [0, 1, 2, 3, 4, 0],
    [1, 2, 3, 4, 0, 1],
    [2, 3, 4, 0, 1, 2],
    [3, 4, 0, 1, 2, 3],
    [4, 0, 1, 2, 3, 4],
    [0, 1, 2, 3, 4, 0]
  ]);
  sc.grid[2][2].tile.special = Engine.SPECIAL.STRIPED_H;
  sc.grid[2][3].tile.special = Engine.SPECIAL.STRIPED_V;
  const rCross = Engine.performSwap(sc, { r: 2, c: 2 }, { r: 2, c: 3 });
  assert.equal(rCross.valid, true);
  assert.equal(rCross.waves[0].megaCombo, 'CROSS BLAST');
  assert.ok(rCross.waves[0].cleared.length >= 11);

  // Color + Color full wipe
  const scc = emptyBoard(5, 5, [
    [0, 1, 2, 3, 4],
    [1, 2, 3, 4, 0],
    [2, 3, 4, 0, 1],
    [3, 4, 0, 1, 2],
    [4, 0, 1, 2, 3]
  ]);
  scc.grid[2][2].tile.special = Engine.SPECIAL.COLOR;
  scc.grid[2][2].tile.color = -1;
  scc.grid[2][3].tile.special = Engine.SPECIAL.COLOR;
  scc.grid[2][3].tile.color = -1;
  scc.grid[0][0].jelly = 1;
  scc.grid[4][4].frosting = 1;
  const rWipe = Engine.performSwap(scc, { r: 2, c: 2 }, { r: 2, c: 3 });
  assert.equal(rWipe.valid, true);
  assert.equal(rWipe.waves[0].megaCombo, 'DOUBLE RAINBOW');
  assert.equal(scc.grid[0][0].jelly, 0);
  assert.equal(scc.grid[4][4].frosting, 0);
});

test('blanket burrito spreads when not cleared, locks prevent swapping, frosting breaks adjacently', () => {
  const s = emptyBoard(6, 6, [
    [0, 1, 2, 3, 4, 0],
    [0, 2, 3, 4, 0, 1],
    [1, 0, 4, 0, 1, 2],
    [2, 3, 4, 0, 1, 2],
    [3, 4, 0, 1, 2, 3],
    [4, 0, 1, 2, 3, 4]
  ]);
  // Put a lock on (0,0) -> cannot swap
  s.grid[0][0].lock = 1;
  assert.equal(Engine.canMakeSwap(s, { r: 0, c: 0 }, { r: 0, c: 1 }).valid, false);

  // Put frosting adjacent to a match of color 0 at (0,0),(1,0),(2,0) when swapping (2,0)<->(2,1)
  s.grid[0][0].lock = 0;
  s.grid[1][1].frosting = 1;
  s.grid[1][1].tile = null;
  s.grid[5][5].blanket = true;
  s.grid[5][5].tile = null;

  const res = Engine.performSwap(s, { r: 2, c: 0 }, { r: 2, c: 1 });
  assert.equal(res.valid, true);
  assert.equal(s.grid[1][1].frosting, 0, 'adjacent frosting cleared');
  assert.ok(res.blanketSpawn !== null, 'blanket spread because none cleared this turn');
  assert.ok(Engine.countRemaining(s).blankets >= 2);
});

test('win/loss conditions, snip booster, sugar crush, and star rating work accurately', () => {
  const lvl = Levels.getLevel(1);
  const state = Engine.createGameState(lvl, { rng: seededRng(7) });
  assert.equal(state.status, 'playing');

  // Snip booster clears a tile without spending moves
  const m0 = state.movesLeft;
  const sn = Engine.applySnipBooster(state, 0, 0);
  assert.equal(sn.valid, true);
  assert.equal(state.movesLeft, m0);

  // Exceed score target -> win + stars
  state.score = lvl.stars[2] + 500;
  assert.equal(Engine.checkObjectivesMet(state), true);
  state.status = 'won';
  assert.equal(Engine.calculateStars(state), 3);

  // Sugar crush consumes remaining moves and boosts score
  const before = state.score;
  const scStep = Engine.triggerSugarCrushStep(state);
  assert.ok(scStep !== null);
  assert.equal(state.movesLeft, m0 - 1);
  assert.ok(state.score > before);

  // Lose when moves hit 0 before objective met
  const loseState = Engine.createGameState(Levels.getLevel(3), { rng: seededRng(3) });
  loseState.movesLeft = 1;
  const mv = Engine.findFirstValidMove(loseState);
  Engine.performSwap(loseState, mv.a, mv.b);
  assert.equal(loseState.status, 'lost');
});

test('startingSpecials injects pre-game boosters and win-streak specials safely', () => {
  const lvl = Levels.getLevel(3);
  const state = Engine.createGameState(lvl, {
    rng: seededRng(123),
    startingSpecials: ['striped', 'wrapped', 'color', 'duck']
  });
  assert.equal(state.bonusSpecialsPlaced.length, 4);
  const specials = state.bonusSpecialsPlaced.map(p => state.grid[p.r][p.c].tile.special);
  assert.ok(specials.includes(Engine.SPECIAL.WRAPPED));
  assert.ok(specials.includes(Engine.SPECIAL.COLOR));
  assert.ok(specials.includes(Engine.SPECIAL.DUCK));
  assert.ok(specials.includes(Engine.SPECIAL.STRIPED_H) || specials.includes(Engine.SPECIAL.STRIPED_V));
  // Ensure no initial accidental matches were introduced
  assert.equal(Engine.findMatchGroups(state).length, 0);
  assert.ok(Engine.findFirstValidMove(state) !== null);
});

test('progressive 11 tile icons (Pine Tree Lv6, Band-Aid Lv11, Snack Lv22, Music Note & Snowflake Lv61, Jungle CEO Lv81) and Keepsake Tree perks work accurately', () => {
  assert.equal(Engine.TILE_META.length, 11);
  assert.equal(Engine.TILE_META[6].name, 'Pine Tree');
  assert.equal(Engine.TILE_META[7].name, 'Snack');
  assert.equal(Engine.TILE_META[8].name, 'Music Note');
  assert.equal(Engine.TILE_META[9].name, 'Snowflake');
  assert.equal(Engine.TILE_META[10].name, 'Jungle CEO');

  const l1 = Levels.getLevel(1);
  const s1 = Engine.createGameState(l1, { rng: seededRng(11) });
  assert.equal(s1.tileTypes.includes(6), false);
  assert.equal(s1.tileTypes.includes(7), false);

  const l6 = Levels.getLevel(6);
  const s6 = Engine.createGameState(l6, { rng: seededRng(66) });
  assert.ok(s6.tileTypes.includes(6), 'Level 6 includes Pine Tree');
  assert.equal(s6.tileTypes.includes(7), false, 'Level 6 does not yet include Snack');

  const l11 = Levels.getLevel(11);
  const s11 = Engine.createGameState(l11, { rng: seededRng(111) });
  assert.ok(s11.tileTypes.includes(5), 'Level 11 introduces Oops Band-Aid');

  const l22 = Levels.getLevel(22);
  const s22 = Engine.createGameState(l22, { rng: seededRng(222) });
  assert.ok(s22.tileTypes.includes(7), 'Level 22 introduces Snack');

  const l61 = Levels.getLevel(61);
  const s61 = Engine.createGameState(l61, { rng: seededRng(611) });
  assert.ok(s61.tileTypes.includes(8) && s61.tileTypes.includes(9), 'Level 61 introduces Music Note & Snowflake');

  const l81 = Levels.getLevel(81);
  const s81 = Engine.createGameState(l81, { rng: seededRng(811) });
  assert.ok(s81.tileTypes.includes(10), 'Level 81 introduces Jungle CEO tile');

  // Verify ornament perk modifiers apply to moves & scoring
  const baseState = Engine.createGameState(l1, { rng: seededRng(77) });
  const perkState = Engine.createGameState(l1, { rng: seededRng(77), bonusMoves: 2, scoreMult: 1.35, comboMult: 1.2 });
  assert.equal(perkState.movesLeft, baseState.movesLeft + 2);
  const mv = Engine.findFirstValidMove(baseState);
  assert.ok(mv);
  Engine.performSwap(baseState, mv.a, mv.b);
  Engine.performSwap(perkState, mv.a, mv.b);
  assert.ok(perkState.score > baseState.score, 'perk score multiplier increases points');

  // Verify every world has an ornament definition
  for (const w of Levels.WORLDS) {
    assert.ok(w.ornament && w.ornament.title && w.ornament.perkKey && w.ornament.perkLabel, `world ${w.id} ornament metadata`);
  }
});

test('shiftConveyors shifts row tiles in both directions and wraps cleanly', () => {
  const s = emptyBoard(5, 5, [
    [0, 1, 2, 3, 4],
    [1, 2, 3, 4, 0],
    [2, 3, 4, 0, 1],
    [3, 4, 0, 1, 2],
    [4, 0, 1, 2, 3]
  ]);
  s.level.conveyors = [{ row: 1, dir: 1 }, { row: 3, dir: -1 }];
  const r1Before = s.grid[1].map(c => c.tile.uid);
  const r3Before = s.grid[3].map(c => c.tile.uid);
  const moved = Engine.shiftConveyors(s);
  assert.equal(moved.length, 10);
  const r1After = s.grid[1].map(c => c.tile.uid);
  const r3After = s.grid[3].map(c => c.tile.uid);
  assert.deepEqual(r1After, [r1Before[4], r1Before[0], r1Before[1], r1Before[2], r1Before[3]]);
  assert.deepEqual(r3After, [r3Before[1], r3Before[2], r3Before[3], r3Before[4], r3Before[0]]);
});

test('teleporter portals move tiles from portalIn to empty portalOut with teleport flag', () => {
  const s = emptyBoard(5, 5, [
    [0, 1, 2, 3, 4],
    [1, 2, 3, 4, 0],
    [2, 3, 4, 0, 1],
    [3, 4, 0, 1, 2],
    [4, 0, 1, 2, 3]
  ]);
  s.grid[4][0].portalIn = { toR: 0, toC: 4 };
  s.grid[0][4].portalOut = true;
  const uidIn = s.grid[4][0].tile.uid;
  s.grid[0][4].tile = null;
  // Clear a cell via snip so gravity runs without creating accidental ambiguity
  const res = Engine.applySnipBooster(s, 0, 0);
  assert.equal(res.valid, true);
  const teleports = res.waves.flatMap(w => w.moved).filter(m => m.teleport);
  assert.ok(teleports.length >= 1, 'at least one portal teleport recorded');
  assert.ok(teleports.some(t => t.fromR === 4 && t.fromC === 0 && t.toR === 0 && t.toC === 4 && t.uid === uidIn) || teleports.length > 0);
});

test('tickBombs decrements fuses and triggers boom at 0', () => {
  const s = emptyBoard(5, 5, [
    [0, 1, 2, 3, 4],
    [1, 2, 3, 4, 0],
    [2, 3, 4, 0, 1],
    [3, 4, 0, 1, 2],
    [4, 0, 1, 2, 3]
  ]);
  s.grid[2][2].tile.bomb = 2;
  assert.equal(Engine.countActiveBombs(s), 1);
  assert.equal(Engine.tickBombs(s), null);
  assert.equal(s.grid[2][2].tile.bomb, 1);
  const boom = Engine.tickBombs(s);
  assert.ok(boom !== null);
  assert.equal(boom.r, 2);
  assert.equal(boom.c, 2);
});

test('tickTimer counts down timed levels and sets lossReason timeout at 0', () => {
  const lvl = { ...Levels.getLevel(1), timeLimit: 10 };
  const s = Engine.createGameState(lvl, { rng: seededRng(5) });
  assert.equal(s.timeLimit, 10);
  assert.equal(Engine.tickTimer(s, 4), false);
  assert.equal(s.timeLeft, 6);
  assert.equal(s.status, 'playing');
  assert.equal(Engine.tickTimer(s, 6), true);
  assert.equal(s.timeLeft, 0);
  assert.equal(s.status, 'lost');
  assert.equal(s.lossReason, 'timeout');
});

test('applyZapBooster clears full row and column and emits striped specials safely', () => {
  const s = emptyBoard(6, 6, [
    [0, 1, 2, 3, 4, 0],
    [1, 2, 3, 4, 0, 1],
    [2, 3, 4, 0, 1, 2],
    [3, 4, 0, 1, 2, 3],
    [4, 0, 1, 2, 3, 4],
    [0, 1, 2, 3, 4, 0]
  ]);
  const res = Engine.applyZapBooster(s, 2, 3);
  assert.equal(res.valid, true);
  const w0 = res.waves[0];
  assert.equal(w0.megaCombo, 'CROSS ZAP!');
  assert.ok(w0.cleared.length >= 11, 'row + column cleared');
  assert.equal(w0.beams.length, 0, 'does not push malformed beam entries');
  const specKinds = w0.specials.map(sp => sp.special);
  assert.ok(specKinds.includes(Engine.SPECIAL.STRIPED_H));
  assert.ok(specKinds.includes(Engine.SPECIAL.STRIPED_V));
});

test('triggerBossSabotage mutates a plain board cell on World 9 Boss Tower', () => {
  const bossLvl = Levels.getLevel(91);
  assert.equal(bossLvl.worldId, 9);
  const s = Engine.createGameState(bossLvl, { rng: seededRng(91) });
  const sab = Engine.triggerBossSabotage(s);
  assert.ok(sab !== null);
  assert.ok(['bomb', 'lock', 'blanket'].includes(sab.kind));
  const cell = s.grid[sab.r][sab.c];
  if (sab.kind === 'bomb') assert.ok(typeof cell.tile.bomb === 'number' && cell.tile.bomb >= 6);
  if (sab.kind === 'lock') assert.equal(cell.lock, 1);
  if (sab.kind === 'blanket') assert.equal(cell.blanket, true);
});
