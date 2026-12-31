/* ==========================================================
   MONKEY CRUSH — Upgrade-Safe Save Schema, Migration & Merge
   Pure UMD module (zero DOM). Preserves progress across level
   expansions (e.g. 100 -> 200+ levels) and merges local + cloud
   saves deterministically without resetting stars, coins, or
   rewards.
   ========================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.STHMatchSave = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const SCHEMA_VERSION = 2;
  const BOOSTER_KEYS = ['snip', 'swap', 'blow', 'zap'];
  const PRE_KEYS = ['preStriped', 'preWrapped', 'preColor'];
  const MAX_LEVEL_ID = 5000;
  const MAX_MAP_KEYS = 1000;
  const MAX_POSTCARDS = 50;
  const DATE_RE = /^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
  const LEVEL_KEY_RE = /^[1-9][0-9]{0,3}$/;

  function createDefaultSave(totalLevels) {
    return {
      schemaVersion: SCHEMA_VERSION,
      unlockedLevel: 1,
      maxLevelSeen: Math.max(1, Number(totalLevels) || 100),
      stars: {},
      best: {},
      boosters: { snip: 3, swap: 2, blow: 2, zap: 2 },
      coins: 100,
      preBoosters: { preStriped: 1, preWrapped: 1, preColor: 0 },
      streak: 0,
      lastSpinDate: '',
      claimedRewards: {},
      unlockedPostcards: [],
      updatedAtMs: 0
    };
  }

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(n)));
  }

  function sanitizeIntMap(rawMap, maxVal) {
    const out = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    const keys = Object.keys(rawMap).filter(k => LEVEL_KEY_RE.test(k)).slice(0, MAX_MAP_KEYS);
    for (const k of keys) {
      const v = clampInt(rawMap[k], 0, maxVal, 0);
      if (v > 0) out[k] = v;
    }
    return out;
  }

  function sanitizeBoolMap(rawMap) {
    const out = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    const keys = Object.keys(rawMap).filter(k => LEVEL_KEY_RE.test(k)).slice(0, MAX_MAP_KEYS);
    for (const k of keys) {
      if (rawMap[k]) out[k] = true;
    }
    return out;
  }

  function sanitizePostcards(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set();
    for (const item of rawList) {
      const id = clampInt(item, 0, 99, -1);
      if (id >= 0) seen.add(id);
      if (seen.size >= MAX_POSTCARDS) break;
    }
    return Array.from(seen).sort((a, b) => a - b);
  }

  function migrateSave(raw, totalLevels) {
    const def = createDefaultSave(totalLevels);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return def;

    const rawBoosters = raw.boosters && typeof raw.boosters === 'object' ? raw.boosters : {};
    const rawPre = raw.preBoosters && typeof raw.preBoosters === 'object' ? raw.preBoosters : {};
    const spinStr = typeof raw.lastSpinDate === 'string' && DATE_RE.test(raw.lastSpinDate) ? raw.lastSpinDate : '';

    // Never clamp unlockedLevel down to current TOTAL_LEVELS so saves from a 200-level build survive!
    const unlockedLevel = clampInt(raw.unlockedLevel, 1, MAX_LEVEL_ID, 1);
    const stars = sanitizeIntMap(raw.stars, 3);
    const best = sanitizeIntMap(raw.best, 999999999);
    const claimedRewards = sanitizeBoolMap(raw.claimedRewards);

    // Infer highest unlocked level if stars prove further progress (protects against partial restores)
    let highestStarred = 0;
    for (const k of Object.keys(stars)) {
      if (stars[k] > 0) highestStarred = Math.max(highestStarred, Number(k) || 0);
    }
    const safeUnlocked = Math.max(unlockedLevel, Math.min(MAX_LEVEL_ID, highestStarred + 1));

    const maxLevelSeen = Math.max(
      def.maxLevelSeen,
      clampInt(raw.maxLevelSeen, 1, MAX_LEVEL_ID, def.maxLevelSeen),
      safeUnlocked
    );

    return {
      schemaVersion: Math.max(SCHEMA_VERSION, clampInt(raw.schemaVersion, 1, 100, 1)),
      unlockedLevel: safeUnlocked,
      maxLevelSeen,
      stars,
      best,
      boosters: {
        snip: clampInt(rawBoosters.snip, 0, 99999, def.boosters.snip),
        swap: clampInt(rawBoosters.swap, 0, 99999, def.boosters.swap),
        blow: clampInt(rawBoosters.blow, 0, 99999, def.boosters.blow),
        zap: clampInt(rawBoosters.zap, 0, 99999, def.boosters.zap)
      },
      coins: clampInt(raw.coins, 0, 100000000, def.coins),
      preBoosters: {
        preStriped: clampInt(rawPre.preStriped, 0, 99999, def.preBoosters.preStriped),
        preWrapped: clampInt(rawPre.preWrapped, 0, 99999, def.preBoosters.preWrapped),
        preColor: clampInt(rawPre.preColor, 0, 99999, def.preBoosters.preColor)
      },
      streak: clampInt(raw.streak, 0, 100000, 0),
      lastSpinDate: spinStr,
      claimedRewards,
      unlockedPostcards: sanitizePostcards(raw.unlockedPostcards),
      updatedAtMs: clampInt(raw.updatedAtMs, 0, 4102444800000, 0)
    };
  }

  function sumStars(starsMap) {
    let total = 0;
    for (const k of Object.keys(starsMap || {})) {
      total += clampInt(starsMap[k], 0, 3, 0);
    }
    return clampInt(total, 0, 15000, 0);
  }

  // Deterministic loss-proof merge: union of all progress, never drops future level IDs.
  function mergeSaves(localRaw, cloudRaw, totalLevels) {
    const a = migrateSave(localRaw, totalLevels);
    const b = migrateSave(cloudRaw, totalLevels);

    const stars = {};
    const starKeys = new Set([...Object.keys(a.stars), ...Object.keys(b.stars)]);
    for (const k of starKeys) {
      const v = Math.max(a.stars[k] || 0, b.stars[k] || 0);
      if (v > 0 && LEVEL_KEY_RE.test(k) && Object.keys(stars).length < MAX_MAP_KEYS) stars[k] = Math.min(3, v);
    }

    const best = {};
    const bestKeys = new Set([...Object.keys(a.best), ...Object.keys(b.best)]);
    for (const k of bestKeys) {
      const v = Math.max(a.best[k] || 0, b.best[k] || 0);
      if (v > 0 && LEVEL_KEY_RE.test(k) && Object.keys(best).length < MAX_MAP_KEYS) best[k] = v;
    }

    const claimedRewards = {};
    for (const k of [...Object.keys(a.claimedRewards), ...Object.keys(b.claimedRewards)]) {
      if ((a.claimedRewards[k] || b.claimedRewards[k]) && LEVEL_KEY_RE.test(k) && Object.keys(claimedRewards).length < MAX_MAP_KEYS) {
        claimedRewards[k] = true;
      }
    }

    const unlockedPostcards = sanitizePostcards([...a.unlockedPostcards, ...b.unlockedPostcards]);
    const lastSpinDate = a.lastSpinDate >= b.lastSpinDate ? a.lastSpinDate : b.lastSpinDate;

    // For spendable inventories (coins/boosters/streak), prefer the newer save when timestamps differ.
    const newer = (b.updatedAtMs > a.updatedAtMs) ? b : a;
    const sameAge = a.updatedAtMs === b.updatedAtMs;
    const pickQty = (av, bv, nv) => (sameAge ? Math.max(av, bv) : nv);

    const boosters = {};
    for (const k of BOOSTER_KEYS) {
      boosters[k] = pickQty(a.boosters[k], b.boosters[k], newer.boosters[k]);
    }
    const preBoosters = {};
    for (const k of PRE_KEYS) {
      preBoosters[k] = pickQty(a.preBoosters[k], b.preBoosters[k], newer.preBoosters[k]);
    }

    const unlockedLevel = Math.max(a.unlockedLevel, b.unlockedLevel);
    const maxLevelSeen = Math.max(a.maxLevelSeen, b.maxLevelSeen, unlockedLevel, Number(totalLevels) || 100);

    return {
      schemaVersion: Math.max(SCHEMA_VERSION, a.schemaVersion, b.schemaVersion),
      unlockedLevel,
      maxLevelSeen,
      stars,
      best,
      boosters,
      coins: pickQty(a.coins, b.coins, newer.coins),
      preBoosters,
      streak: pickQty(a.streak, b.streak, newer.streak),
      lastSpinDate,
      claimedRewards,
      unlockedPostcards,
      updatedAtMs: Math.max(a.updatedAtMs, b.updatedAtMs)
    };
  }

  function toFirestorePayload(saveRaw, ownerId, totalLevels) {
    const clean = migrateSave(saveRaw, totalLevels);
    return {
      ownerId: String(ownerId),
      schemaVersion: clean.schemaVersion,
      unlockedLevel: clean.unlockedLevel,
      maxLevelSeen: clean.maxLevelSeen,
      coins: clean.coins,
      streak: clean.streak,
      lastSpinDate: clean.lastSpinDate,
      totalStars: sumStars(clean.stars),
      boosters: {
        snip: clean.boosters.snip,
        swap: clean.boosters.swap,
        blow: clean.boosters.blow,
        zap: clean.boosters.zap
      },
      preBoosters: {
        preStriped: clean.preBoosters.preStriped,
        preWrapped: clean.preBoosters.preWrapped,
        preColor: clean.preBoosters.preColor
      },
      stars: clean.stars,
      best: clean.best,
      claimedRewards: clean.claimedRewards,
      unlockedPostcards: clean.unlockedPostcards,
      updatedAtMs: clampInt(clean.updatedAtMs || Date.now(), 0, 4102444800000, 0)
    };
  }

  function exportBackupPayload(saveRaw, totalLevels) {
    const clean = migrateSave(saveRaw, totalLevels);
    return {
      app: 'monkey-crush',
      exportedAt: new Date().toISOString(),
      ...clean,
      totalStars: sumStars(clean.stars)
    };
  }

  function parseBackupJson(jsonText, totalLevels) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid backup file format.');
    }
    if (parsed.app && parsed.app !== 'monkey-crush') {
      throw new Error('Backup file is not for Monkey Crush.');
    }
    if (typeof parsed.unlockedLevel === 'undefined' && typeof parsed.stars === 'undefined') {
      throw new Error('Backup file is missing game progress fields.');
    }
    return migrateSave(parsed, totalLevels);
  }

  return {
    SCHEMA_VERSION,
    createDefaultSave,
    migrateSave,
    mergeSaves,
    sumStars,
    toFirestorePayload,
    exportBackupPayload,
    parseBackupJson
  };
});
