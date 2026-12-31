/* ==========================================================
   STH CHRISTMAS ADVENTURE — Whole-Site Save Schema & Merge
   Pure UMD module (zero DOM). Collects, validates, merges,
   applies, and backs up progress across the entire website:
   - Story hidden bananas (8 total)
   - Boxing invitation unlock
   - Pixel Parkour (best score + full v2 save)
   - 3D Hair Studio (3 saved look slots + legacy look)
   - Chapter 7 Memory Room (wishes + personal letter)
   - Monkey Crush (save mirror + audio/music preferences)
   ========================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.STHSiteSave = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const SITE_SCHEMA_VERSION = 1;
  const VALID_BANANAS = ['intro', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];
  const BANANA_SET = new Set(VALID_BANANAS);

  const KEYS = {
    bananas: 'sth_story_bananas_v1',
    invite: 'sth-invite',
    parkourBest: 'sth_pixel_parkour_best_v1',
    parkourSave: 'sth_pixel_parkour_save_v2',
    salonSlots: 'sth_salon_slots_v2',
    salonLegacy: 'sth_salon_look_v1',
    ch7Wishes: 'sth_ch7_wishes',
    ch7Letter: 'sth_ch7_letter_v2',
    mcSound: 'sth_mc_sound',
    mcMusic: 'sth_mc_music',
    mcSave: 'sth_monkey_crush_v1',
    metaUpdatedAt: 'sth_site_save_updated_ms'
  };

  const TRACKED_LOCAL_KEYS = new Set(Object.values(KEYS));
  // Keys whose consumers read localStorage at page boot (so a cloud restore warrants a reload prompt)
  const RELOAD_KEYS = new Set([
    KEYS.invite,
    KEYS.parkourBest,
    KEYS.parkourSave,
    KEYS.salonSlots,
    KEYS.salonLegacy,
    KEYS.ch7Wishes,
    KEYS.ch7Letter
  ]);

  const LIMITS = {
    parkourBest: 100000000,
    parkourSaveJson: 32000,
    salonSlotsJson: 64000,
    salonLegacyJson: 16000,
    ch7WishesJson: 16000,
    ch7LetterJson: 8000,
    mcSaveJson: 128000,
    maxWishes: 50,
    maxWishLen: 120,
    maxEpochMs: 4102444800000
  };

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(n)));
  }

  function safeStr(val, maxLen) {
    if (typeof val !== 'string') return '';
    return val.length <= maxLen ? val : val.slice(0, maxLen);
  }

  function safeJsonParse(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function sanitizeBananas(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    for (const item of list) {
      const id = String(item || '').trim();
      if (BANANA_SET.has(id)) seen.add(id);
    }
    return VALID_BANANAS.filter(id => seen.has(id));
  }

  function sanitizePref(val) {
    return val === '0' || val === '1' ? val : '';
  }

  function sanitizeBoundedJson(raw, maxLen) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    if (raw.length <= maxLen) {
      const parsed = safeJsonParse(raw, undefined);
      return parsed !== undefined ? raw : '';
    }
    return '';
  }

  function sanitizeSalonSlotsJson(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    const parsed = safeJsonParse(raw, null);
    if (!Array.isArray(parsed)) return '';
    const normalized = [0, 1, 2].map(i => {
      const slot = parsed[i];
      if (!slot || typeof slot !== 'object' || !slot.look || typeof slot.look !== 'object') return null;
      const img = typeof slot.img === 'string' && slot.img.startsWith('data:image/') ? slot.img : '';
      return { look: slot.look, img };
    });
    const full = JSON.stringify(normalized);
    if (full.length <= LIMITS.salonSlotsJson) return full;
    // Strip embedded thumbnails only if total JSON exceeds Firestore field limit.
    const slim = JSON.stringify(normalized.map(s => (s ? { look: s.look, img: '' } : null)));
    return slim.length <= LIMITS.salonSlotsJson ? slim : '';
  }

  function sanitizeWishesJson(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    const parsed = safeJsonParse(raw, null);
    if (!Array.isArray(parsed)) return '';
    const seen = new Set();
    const out = [];
    for (const item of parsed) {
      const text = String(item || '').trim().slice(0, LIMITS.maxWishLen);
      if (!text) continue;
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(text);
      if (out.length >= LIMITS.maxWishes) break;
    }
    const json = JSON.stringify(out);
    return json.length <= LIMITS.ch7WishesJson ? json : '';
  }

  function sanitizeLetterJson(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    const parsed = safeJsonParse(raw, null);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return '';
    const out = {
      title: safeStr(typeof parsed.title === 'string' ? parsed.title : '', 200),
      body: safeStr(typeof parsed.body === 'string' ? parsed.body : '', 5000),
      sign: safeStr(typeof parsed.sign === 'string' ? parsed.sign : '', 200)
    };
    const json = JSON.stringify(out);
    return json.length <= LIMITS.ch7LetterJson ? json : '';
  }

  function createEmptySiteData() {
    return {
      schemaVersion: SITE_SCHEMA_VERSION,
      bananas: [],
      inviteUnlocked: false,
      parkourBest: 0,
      parkourSaveJson: '',
      salonSlotsJson: '',
      salonLegacyJson: '',
      ch7WishesJson: '',
      ch7LetterJson: '',
      mcSound: '',
      mcMusic: '',
      mcSaveJson: '',
      updatedAtMs: 0
    };
  }

  function normalizeSiteData(raw) {
    const base = createEmptySiteData();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    return {
      schemaVersion: Math.max(SITE_SCHEMA_VERSION, clampInt(raw.schemaVersion, 1, 100, 1)),
      bananas: sanitizeBananas(raw.bananas),
      inviteUnlocked: !!raw.inviteUnlocked,
      parkourBest: clampInt(raw.parkourBest, 0, LIMITS.parkourBest, 0),
      parkourSaveJson: sanitizeBoundedJson(raw.parkourSaveJson, LIMITS.parkourSaveJson),
      salonSlotsJson: sanitizeSalonSlotsJson(raw.salonSlotsJson),
      salonLegacyJson: sanitizeBoundedJson(raw.salonLegacyJson, LIMITS.salonLegacyJson),
      ch7WishesJson: sanitizeWishesJson(raw.ch7WishesJson),
      ch7LetterJson: sanitizeLetterJson(raw.ch7LetterJson),
      mcSound: sanitizePref(raw.mcSound),
      mcMusic: sanitizePref(raw.mcMusic),
      mcSaveJson: sanitizeBoundedJson(raw.mcSaveJson, LIMITS.mcSaveJson),
      updatedAtMs: clampInt(raw.updatedAtMs, 0, LIMITS.maxEpochMs, 0)
    };
  }

  function collectLocalSiteData(storage, opts) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const options = opts || {};
    if (!store) return createEmptySiteData();
    const get = (k) => {
      try { return store.getItem(k) || ''; } catch (_) { return ''; }
    };

    const rawBananas = safeJsonParse(get(KEYS.bananas), []);
    const liveBananas = Array.isArray(options.liveBananas) ? options.liveBananas : [];
    const bananas = sanitizeBananas([...(Array.isArray(rawBananas) ? rawBananas : []), ...liveBananas]);

    const inviteUnlocked = get(KEYS.invite) === '1';
    const parkourBest = clampInt(get(KEYS.parkourBest), 0, LIMITS.parkourBest, 0);
    const parkourSaveJson = sanitizeBoundedJson(get(KEYS.parkourSave), LIMITS.parkourSaveJson);
    const salonSlotsJson = sanitizeSalonSlotsJson(get(KEYS.salonSlots));
    const salonLegacyJson = sanitizeBoundedJson(get(KEYS.salonLegacy), LIMITS.salonLegacyJson);
    const ch7WishesJson = sanitizeWishesJson(get(KEYS.ch7Wishes));
    const ch7LetterJson = sanitizeLetterJson(get(KEYS.ch7Letter));
    const mcSound = sanitizePref(get(KEYS.mcSound));
    const mcMusic = sanitizePref(get(KEYS.mcMusic));

    let mcSaveJson = '';
    if (!options.skipMatchSave) {
      const rawMc = get(KEYS.mcSave);
      if (rawMc) {
        const parsedMc = safeJsonParse(rawMc, null);
        if (parsedMc && typeof parsedMc === 'object') {
          const clean = options.matchSaveLib && typeof options.matchSaveLib.migrateSave === 'function'
            ? options.matchSaveLib.migrateSave(parsedMc, options.totalLevels || 100)
            : parsedMc;
          mcSaveJson = sanitizeBoundedJson(JSON.stringify(clean), LIMITS.mcSaveJson);
        }
      }
    }

    const updatedAtMs = clampInt(get(KEYS.metaUpdatedAt), 0, LIMITS.maxEpochMs, 0);

    return normalizeSiteData({
      schemaVersion: SITE_SCHEMA_VERSION,
      bananas,
      inviteUnlocked,
      parkourBest,
      parkourSaveJson,
      salonSlotsJson,
      salonLegacyJson,
      ch7WishesJson,
      ch7LetterJson,
      mcSound,
      mcMusic,
      mcSaveJson,
      updatedAtMs
    });
  }

  function parkourScoreHint(rawJson) {
    const obj = safeJsonParse(rawJson, null);
    if (!obj || typeof obj !== 'object') return -1;
    const best = Number(obj.best) || 0;
    const coins = Number(obj.coins || obj.bananas || obj.totalBananas) || 0;
    const runs = Number(obj.runs || obj.plays) || 0;
    const unlockedCount = Array.isArray(obj.hats) ? obj.hats.length : 0;
    return best * 10 + coins + runs * 2 + unlockedCount * 50;
  }

  function mergeParkourSave(aJson, bJson, aMs, bMs) {
    if (!aJson) return bJson;
    if (!bJson) return aJson;
    if (aJson === bJson) return aJson;
    const aObj = safeJsonParse(aJson, null);
    const bObj = safeJsonParse(bJson, null);
    if (!aObj) return bJson;
    if (!bObj) return aJson;
    const aScore = parkourScoreHint(aJson);
    const bScore = parkourScoreHint(bJson);
    if (bScore > aScore) return bJson;
    if (aScore > bScore) return aJson;
    return bMs > aMs ? bJson : aJson;
  }

  function mergeSalonSlots(aJson, bJson, aMs, bMs) {
    if (!aJson) return bJson;
    if (!bJson) return aJson;
    const aArr = safeJsonParse(aJson, null);
    const bArr = safeJsonParse(bJson, null);
    if (!Array.isArray(aArr)) return bJson;
    if (!Array.isArray(bArr)) return aJson;
    const newerFirst = bMs > aMs;
    const merged = [0, 1, 2].map(i => {
      const sa = aArr[i] && aArr[i].look ? aArr[i] : null;
      const sb = bArr[i] && bArr[i].look ? bArr[i] : null;
      if (!sa && !sb) return null;
      if (sa && !sb) return sa;
      if (!sa && sb) return sb;
      const primary = newerFirst ? sb : sa;
      const secondary = newerFirst ? sa : sb;
      const img = primary.img || (JSON.stringify(primary.look) === JSON.stringify(secondary.look) ? secondary.img : '');
      return { look: primary.look, img: typeof img === 'string' && img.startsWith('data:image/') ? img : '' };
    });
    return sanitizeSalonSlotsJson(JSON.stringify(merged));
  }

  function mergeWishes(aJson, bJson) {
    const aArr = safeJsonParse(aJson, []);
    const bArr = safeJsonParse(bJson, []);
    const combined = [
      ...(Array.isArray(aArr) ? aArr : []),
      ...(Array.isArray(bArr) ? bArr : [])
    ];
    return combined.length ? sanitizeWishesJson(JSON.stringify(combined)) : '';
  }

  function pickNonEmptyNewer(aVal, bVal, aMs, bMs) {
    if (!aVal) return bVal;
    if (!bVal) return aVal;
    if (aVal === bVal) return aVal;
    return bMs > aMs ? bVal : aVal;
  }

  function mergeMatchSaveJson(aJson, bJson, matchSaveLib, totalLevels) {
    if (!aJson) return bJson;
    if (!bJson) return aJson;
    const aObj = safeJsonParse(aJson, null);
    const bObj = safeJsonParse(bJson, null);
    if (!aObj) return bJson;
    if (!bObj) return aJson;
    if (matchSaveLib && typeof matchSaveLib.mergeSaves === 'function') {
      const merged = matchSaveLib.mergeSaves(aObj, bObj, totalLevels || 100);
      return sanitizeBoundedJson(JSON.stringify(merged), LIMITS.mcSaveJson);
    }
    const aMs = Number(aObj.updatedAtMs) || 0;
    const bMs = Number(bObj.updatedAtMs) || 0;
    return bMs > aMs ? bJson : aJson;
  }

  function mergeSiteSaves(localRaw, cloudRaw, opts) {
    const options = opts || {};
    const a = normalizeSiteData(localRaw);
    const b = normalizeSiteData(cloudRaw);
    const aMs = a.updatedAtMs;
    const bMs = b.updatedAtMs;

    return normalizeSiteData({
      schemaVersion: Math.max(SITE_SCHEMA_VERSION, a.schemaVersion, b.schemaVersion),
      bananas: sanitizeBananas([...a.bananas, ...b.bananas]),
      inviteUnlocked: a.inviteUnlocked || b.inviteUnlocked,
      parkourBest: Math.max(a.parkourBest, b.parkourBest),
      parkourSaveJson: mergeParkourSave(a.parkourSaveJson, b.parkourSaveJson, aMs, bMs),
      salonSlotsJson: mergeSalonSlots(a.salonSlotsJson, b.salonSlotsJson, aMs, bMs),
      salonLegacyJson: pickNonEmptyNewer(a.salonLegacyJson, b.salonLegacyJson, aMs, bMs),
      ch7WishesJson: mergeWishes(a.ch7WishesJson, b.ch7WishesJson),
      ch7LetterJson: pickNonEmptyNewer(a.ch7LetterJson, b.ch7LetterJson, aMs, bMs),
      mcSound: pickNonEmptyNewer(a.mcSound, b.mcSound, aMs, bMs),
      mcMusic: pickNonEmptyNewer(a.mcMusic, b.mcMusic, aMs, bMs),
      mcSaveJson: mergeMatchSaveJson(a.mcSaveJson, b.mcSaveJson, options.matchSaveLib, options.totalLevels),
      updatedAtMs: Math.max(aMs, bMs)
    });
  }

  function applySiteDataToLocal(dataRaw, storage, opts) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const options = opts || {};
    const changedKeys = [];
    if (!store) return { changedKeys, needsReload: false };

    const data = normalizeSiteData(dataRaw);
    const writeIfChanged = (key, nextVal) => {
      if (nextVal === '' || nextVal === null || nextVal === undefined) return;
      let prev = '';
      try { prev = store.getItem(key) || ''; } catch (_) {}
      if (prev !== String(nextVal)) {
        try {
          store.setItem(key, String(nextVal));
          changedKeys.push(key);
        } catch (_) {}
      }
    };

    if (data.bananas.length > 0) {
      writeIfChanged(KEYS.bananas, JSON.stringify(data.bananas));
    }
    if (data.inviteUnlocked) {
      writeIfChanged(KEYS.invite, '1');
    }
    if (data.parkourBest > 0) {
      let curBest = 0;
      try { curBest = clampInt(store.getItem(KEYS.parkourBest), 0, LIMITS.parkourBest, 0); } catch (_) {}
      if (data.parkourBest > curBest) {
        writeIfChanged(KEYS.parkourBest, String(data.parkourBest));
      }
    }
    writeIfChanged(KEYS.parkourSave, data.parkourSaveJson);
    writeIfChanged(KEYS.salonSlots, data.salonSlotsJson);
    writeIfChanged(KEYS.salonLegacy, data.salonLegacyJson);
    writeIfChanged(KEYS.ch7Wishes, data.ch7WishesJson);
    writeIfChanged(KEYS.ch7Letter, data.ch7LetterJson);
    writeIfChanged(KEYS.mcSound, data.mcSound);
    writeIfChanged(KEYS.mcMusic, data.mcMusic);
    if (!options.skipMatchSave && data.mcSaveJson) {
      writeIfChanged(KEYS.mcSave, data.mcSaveJson);
    }
    if (data.updatedAtMs > 0) {
      let prevMs = 0;
      try { prevMs = Number(store.getItem(KEYS.metaUpdatedAt)) || 0; } catch (_) {}
      if (data.updatedAtMs > prevMs) {
        try { store.setItem(KEYS.metaUpdatedAt, String(data.updatedAtMs)); } catch (_) {}
      }
    }

    const needsReload = changedKeys.some(k => RELOAD_KEYS.has(k));
    return { changedKeys, needsReload };
  }

  function toFirestoreSitePayload(dataRaw, ownerId) {
    const clean = normalizeSiteData(dataRaw);
    return {
      ownerId: String(ownerId),
      schemaVersion: clean.schemaVersion,
      bananas: clean.bananas,
      inviteUnlocked: clean.inviteUnlocked,
      parkourBest: clean.parkourBest,
      parkourSaveJson: clean.parkourSaveJson,
      salonSlotsJson: clean.salonSlotsJson,
      salonLegacyJson: clean.salonLegacyJson,
      ch7WishesJson: clean.ch7WishesJson,
      ch7LetterJson: clean.ch7LetterJson,
      mcSound: clean.mcSound,
      mcMusic: clean.mcMusic,
      mcSaveJson: clean.mcSaveJson,
      updatedAtMs: clampInt(clean.updatedAtMs || Date.now(), 0, LIMITS.maxEpochMs, 0)
    };
  }

  function summarizeSiteData(dataRaw, matchSaveLib) {
    const d = normalizeSiteData(dataRaw);
    const salonArr = safeJsonParse(d.salonSlotsJson, []);
    const salonSlotsCount = Array.isArray(salonArr)
      ? salonArr.filter(s => s && typeof s === 'object' && s.look).length
      : (d.salonLegacyJson ? 1 : 0);
    const wishesArr = safeJsonParse(d.ch7WishesJson, []);
    const wishesCount = Array.isArray(wishesArr) ? wishesArr.length : 0;
    const letterObj = safeJsonParse(d.ch7LetterJson, null);
    const hasLetter = !!(letterObj && (letterObj.body || letterObj.title || letterObj.sign));
    const mcObj = safeJsonParse(d.mcSaveJson, null);
    const mcLevel = mcObj ? clampInt(mcObj.unlockedLevel, 1, 5000, 1) : 1;
    const mcStars = mcObj && mcObj.stars
      ? (matchSaveLib && typeof matchSaveLib.sumStars === 'function'
          ? matchSaveLib.sumStars(mcObj.stars)
          : Object.values(mcObj.stars).reduce((acc, v) => acc + (Number(v) || 0), 0))
      : 0;
    const mcCoins = mcObj ? clampInt(mcObj.coins, 0, 100000000, 0) : 0;

    return {
      bananasCount: d.bananas.length,
      bananasTotal: VALID_BANANAS.length,
      inviteUnlocked: d.inviteUnlocked,
      parkourBest: d.parkourBest,
      salonSlotsCount,
      wishesCount,
      hasLetter,
      mcLevel,
      mcStars,
      mcCoins
    };
  }

  function exportSiteBackup(dataRaw) {
    const clean = normalizeSiteData(dataRaw);
    return {
      app: 'sth-christmas-site',
      exportedAt: new Date().toISOString(),
      ...clean
    };
  }

  function parseSiteBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid backup file format.');
    }
    if (parsed.app && parsed.app !== 'sth-christmas-site' && parsed.app !== 'monkey-crush') {
      throw new Error('This backup file is not for this website.');
    }
    // Also allow restoring an older Monkey Crush-only backup cleanly!
    if (parsed.app === 'monkey-crush') {
      return normalizeSiteData({ mcSaveJson: JSON.stringify(parsed), updatedAtMs: Date.now() });
    }
    return normalizeSiteData(parsed);
  }

  return {
    SITE_SCHEMA_VERSION,
    VALID_BANANAS,
    KEYS,
    TRACKED_LOCAL_KEYS,
    RELOAD_KEYS,
    LIMITS,
    createEmptySiteData,
    normalizeSiteData,
    collectLocalSiteData,
    mergeSiteSaves,
    applySiteDataToLocal,
    toFirestoreSitePayload,
    summarizeSiteData,
    exportSiteBackup,
    parseSiteBackup
  };
});
