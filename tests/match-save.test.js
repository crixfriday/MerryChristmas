const test = require('node:test');
const assert = require('node:assert/strict');
const Save = require('../js/match-save.js');

test('migrateSave upgrades v1 save cleanly without resetting future level progress (100 -> 200+)', () => {
  const legacyV1 = {
    unlockedLevel: 165,
    stars: { '1': 3, '95': 2, '150': 3, '164': 1 },
    best: { '1': 8400, '150': 55000 },
    boosters: { snip: 7, swap: 4, blow: 5 }, // missing zap
    coins: 640,
    preBoosters: { preStriped: 3, preWrapped: 2, preColor: 1 },
    streak: 4,
    lastSpinDate: '2026-12-30',
    claimedRewards: { '10': true, '150': true },
    unlockedPostcards: [0, 1, 9]
  };
  const m = Save.migrateSave(legacyV1, 100);
  assert.equal(m.schemaVersion, Save.SCHEMA_VERSION);
  assert.equal(m.unlockedLevel, 165, 'never clamped down to current 100 levels');
  assert.equal(m.stars['150'], 3, 'future level stars preserved');
  assert.equal(m.best['150'], 55000, 'future level best score preserved');
  assert.equal(m.claimedRewards['150'], true, 'future claimed reward preserved');
  assert.equal(m.boosters.snip, 7);
  assert.equal(m.boosters.zap, 2, 'missing zap booster gets default without wiping others');
  assert.equal(m.coins, 640);
  assert.equal(m.maxLevelSeen, 165);
});

test('mergeSaves unions progress losslessly and keeps newer spendable inventory', () => {
  const local = {
    unlockedLevel: 42,
    stars: { '1': 3, '20': 2, '41': 1 },
    best: { '1': 10000, '41': 12000 },
    boosters: { snip: 1, swap: 0, blow: 1, zap: 3 },
    coins: 50,
    preBoosters: { preStriped: 0, preWrapped: 1, preColor: 2 },
    streak: 1,
    lastSpinDate: '2026-12-29',
    claimedRewards: { '10': true, '40': true },
    unlockedPostcards: [0, 2],
    updatedAtMs: 2000
  };
  const cloud = {
    unlockedLevel: 120,
    stars: { '1': 2, '20': 3, '119': 3 },
    best: { '1': 8000, '119': 70000 },
    boosters: { snip: 5, swap: 4, blow: 2, zap: 1 },
    coins: 300,
    preBoosters: { preStriped: 2, preWrapped: 0, preColor: 0 },
    streak: 5,
    lastSpinDate: '2026-12-31',
    claimedRewards: { '10': true, '100': true },
    unlockedPostcards: [1, 2, 9],
    updatedAtMs: 1000
  };

  const merged = Save.mergeSaves(local, cloud, 100);
  assert.equal(merged.unlockedLevel, 120);
  assert.equal(merged.stars['1'], 3);
  assert.equal(merged.stars['20'], 3);
  assert.equal(merged.stars['41'], 1);
  assert.equal(merged.stars['119'], 3);
  assert.equal(merged.best['1'], 10000);
  assert.equal(merged.best['119'], 70000);
  assert.deepEqual(merged.unlockedPostcards, [0, 1, 2, 9]);
  assert.equal(merged.claimedRewards['40'], true);
  assert.equal(merged.claimedRewards['100'], true);
  assert.equal(merged.lastSpinDate, '2026-12-31');
  // local updatedAtMs (2000) > cloud (1000) -> local inventory kept
  assert.equal(merged.coins, 50);
  assert.equal(merged.boosters.zap, 3);
});

test('toFirestorePayload produces schema-compliant bounded save document', () => {
  const payload = Save.toFirestorePayload({
    unlockedLevel: 99,
    stars: { '1': 3, '98': 2, badKey: 3 },
    best: { '1': 5000 },
    boosters: { snip: 4, swap: 2, blow: -5, zap: 1 },
    coins: -100,
    lastSpinDate: 'not-a-date',
    claimedRewards: { '5': true },
    unlockedPostcards: [0, 1, 'bad']
  }, 'uid_abc123', 100);

  assert.equal(payload.ownerId, 'uid_abc123');
  assert.equal(payload.totalStars, 5);
  assert.equal(payload.boosters.blow, 0);
  assert.equal(payload.coins, 0);
  assert.equal(payload.lastSpinDate, '');
  assert.equal('badKey' in payload.stars, false);
  assert.deepEqual(payload.unlockedPostcards, [0, 1]);
  assert.equal(payload.schemaVersion, Save.SCHEMA_VERSION);
});

test('exportBackupPayload and parseBackupJson round-trip safely and reject junk', () => {
  const exported = Save.exportBackupPayload({
    unlockedLevel: 145,
    stars: { '144': 2 },
    coins: 250
  }, 100);
  const text = JSON.stringify(exported);
  const restored = Save.parseBackupJson(text, 100);
  assert.equal(restored.unlockedLevel, 145);
  assert.equal(restored.stars['144'], 2);
  assert.equal(restored.coins, 250);

  assert.throws(() => Save.parseBackupJson('{"app":"other-game"}', 100));
  assert.throws(() => Save.parseBackupJson('not json', 100));
});
