import test from 'node:test';
import assert from 'node:assert/strict';
import siteSave from '../js/site-save.js';
import matchSave from '../js/match-save.js';

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    dump() { return Object.fromEntries(map.entries()); }
  };
}

test('collectLocalSiteData reads all tracked keys and filters invalid bananas', () => {
  const storage = makeStorage({
    sth_story_bananas_v1: JSON.stringify(['ch3', 'bogus', 'intro', 'ch3']),
    'sth-invite': '1',
    sth_pixel_parkour_best_v1: '420',
    sth_ch7_wishes: JSON.stringify(['Snow in Alps', 'snow in alps', 'Warm cocoa']),
    sth_ch7_letter_v2: JSON.stringify({ title: 'Hi', body: 'Merry Xmas', sign: 'CEO' }),
    sth_mc_sound: '1',
    sth_mc_music: '0',
    sth_monkey_crush_v1: JSON.stringify({ unlockedLevel: 14, stars: { 1: 3, 2: 2 }, coins: 350 })
  });

  const data = siteSave.collectLocalSiteData(storage, { matchSaveLib: matchSave, totalLevels: 100 });
  assert.deepEqual(data.bananas, ['intro', 'ch3']);
  assert.equal(data.inviteUnlocked, true);
  assert.equal(data.parkourBest, 420);
  assert.deepEqual(JSON.parse(data.ch7WishesJson), ['Snow in Alps', 'Warm cocoa']);
  assert.equal(data.mcSound, '1');
  assert.equal(data.mcMusic, '0');
  const mc = JSON.parse(data.mcSaveJson);
  assert.equal(mc.unlockedLevel, 14);
  assert.equal(mc.coins, 350);
});

test('mergeSiteSaves unions bananas, wishes, invite, max parkour best, and merges Monkey Crush losslessly', () => {
  const local = {
    bananas: ['intro', 'ch1'],
    inviteUnlocked: false,
    parkourBest: 150,
    ch7WishesJson: JSON.stringify(['Peace']),
    salonSlotsJson: JSON.stringify([{ look: { style: 'bob' }, img: 'data:image/png;base64,AAA' }, null, null]),
    mcSaveJson: JSON.stringify({ unlockedLevel: 12, stars: { 1: 3, 10: 2 }, best: { 10: 1000 }, coins: 200, updatedAtMs: 100 }),
    updatedAtMs: 100
  };
  const cloud = {
    bananas: ['ch1', 'ch5', 'ch7'],
    inviteUnlocked: true,
    parkourBest: 99,
    ch7WishesJson: JSON.stringify(['Peace', 'Travel']),
    salonSlotsJson: JSON.stringify([{ look: { style: 'bob' }, img: '' }, { look: { style: 'buns' }, img: '' }, null]),
    mcSaveJson: JSON.stringify({ unlockedLevel: 18, stars: { 10: 3, 17: 1 }, best: { 10: 1500 }, coins: 500, updatedAtMs: 200 }),
    updatedAtMs: 200
  };

  const merged = siteSave.mergeSiteSaves(local, cloud, { matchSaveLib: matchSave, totalLevels: 100 });
  assert.deepEqual(merged.bananas, ['intro', 'ch1', 'ch5', 'ch7']);
  assert.equal(merged.inviteUnlocked, true);
  assert.equal(merged.parkourBest, 150);
  assert.deepEqual(JSON.parse(merged.ch7WishesJson), ['Peace', 'Travel']);
  const slots = JSON.parse(merged.salonSlotsJson);
  assert.equal(slots[0].img, 'data:image/png;base64,AAA');
  assert.equal(slots[1].look.style, 'buns');
  const mc = JSON.parse(merged.mcSaveJson);
  assert.equal(mc.unlockedLevel, 18);
  assert.equal(mc.stars['1'], 3);
  assert.equal(mc.stars['10'], 3);
  assert.equal(mc.stars['17'], 1);
  assert.equal(mc.best['10'], 1500);
  assert.equal(mc.coins, 500);
});

test('applySiteDataToLocal flags reload only when boot-read keys change', () => {
  const storage = makeStorage();
  const res1 = siteSave.applySiteDataToLocal({ bananas: ['intro'] }, storage);
  assert.equal(res1.needsReload, false);
  assert.deepEqual(res1.changedKeys, ['sth_story_bananas_v1']);

  const res2 = siteSave.applySiteDataToLocal({ bananas: ['intro'], parkourBest: 300 }, storage);
  assert.equal(res2.needsReload, true);
  assert.ok(res2.changedKeys.includes('sth_pixel_parkour_best_v1'));
});

test('normalizeSiteData strips oversized salon thumbnails while keeping look data', () => {
  const hugeImg = 'data:image/png;base64,' + 'A'.repeat(70000);
  const normalized = siteSave.normalizeSiteData({
    salonSlotsJson: JSON.stringify([{ look: { style: 'wavy', color: 'pink' }, img: hugeImg }, null, null])
  });
  assert.ok(normalized.salonSlotsJson.length < siteSave.LIMITS.salonSlotsJson);
  const slots = JSON.parse(normalized.salonSlotsJson);
  assert.equal(slots[0].look.style, 'wavy');
  assert.equal(slots[0].img, '');
});

test('toFirestoreSitePayload matches exact blueprint keys and bounds', () => {
  const payload = siteSave.toFirestoreSitePayload({
    bananas: ['intro', 'ch2'],
    inviteUnlocked: true,
    parkourBest: 999999999999,
    mcSound: 'bad'
  }, 'user_123');
  assert.equal(payload.ownerId, 'user_123');
  assert.equal(payload.parkourBest, siteSave.LIMITS.parkourBest);
  assert.equal(payload.mcSound, '');
  assert.equal(typeof payload.updatedAtMs, 'number');
  assert.equal(Object.keys(payload).sort().join(','), [
    'bananas', 'ch7LetterJson', 'ch7WishesJson', 'inviteUnlocked',
    'mcMusic', 'mcSaveJson', 'mcSound', 'ownerId', 'parkourBest',
    'parkourSaveJson', 'salonLegacyJson', 'salonSlotsJson', 'schemaVersion', 'updatedAtMs'
  ].join(','));
});

test('exportSiteBackup and parseSiteBackup round-trip and accept legacy Monkey Crush backups', () => {
  const original = { bananas: ['intro'], parkourBest: 77, inviteUnlocked: true };
  const text = JSON.stringify(siteSave.exportSiteBackup(original));
  const parsed = siteSave.parseSiteBackup(text);
  assert.deepEqual(parsed.bananas, ['intro']);
  assert.equal(parsed.parkourBest, 77);
  assert.equal(parsed.inviteUnlocked, true);

  const legacy = JSON.stringify({ app: 'monkey-crush', unlockedLevel: 9, coins: 222, stars: { 1: 3 } });
  const fromLegacy = siteSave.parseSiteBackup(legacy);
  assert.equal(JSON.parse(fromLegacy.mcSaveJson).unlockedLevel, 9);
});

test('summarizeSiteData counts saved progress accurately across sections', () => {
  const summary = siteSave.summarizeSiteData({
    bananas: ['intro', 'ch1', 'ch2'],
    inviteUnlocked: true,
    parkourBest: 540,
    salonSlotsJson: JSON.stringify([{ look: { style: 'bob' }, img: '' }, null, { look: { style: 'wild' }, img: '' }]),
    ch7WishesJson: JSON.stringify(['Wish 1', 'Wish 2']),
    ch7LetterJson: JSON.stringify({ title: 'Dear STH', body: 'Happy holidays!', sign: 'Me' }),
    mcSaveJson: JSON.stringify({ unlockedLevel: 21, stars: { 1: 3, 2: 2 }, coins: 600 })
  }, matchSave);
  assert.equal(summary.bananasCount, 3);
  assert.equal(summary.bananasTotal, 8);
  assert.equal(summary.parkourBest, 540);
  assert.equal(summary.salonSlotsCount, 2);
  assert.equal(summary.wishesCount, 2);
  assert.equal(summary.hasLetter, true);
  assert.equal(summary.mcLevel, 21);
  assert.equal(summary.mcStars, 5);
  assert.equal(summary.mcCoins, 600);
});
