/* ==========================================================
   STH CHRISTMAS ADVENTURE — Whole-Site Firebase Cloud Save
   Zero-build ESM adapter sharing the exact same Firebase Auth
   account (@monkeycrush.local or Google Sign-In) with Monkey Crush.
   Stores unified progress at /siteSaves/{uid} and bridges legacy
   /saves/{uid} automatically so zero progress is ever lost.
   ========================================================== */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
});

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let authReady = false;
let initPromise = null;
let initError = '';
let currentUser = null;
let hasSiteDoc = false;
let status = 'local'; // 'local' | 'syncing' | 'saved' | 'offline' | 'error'
let lastSyncedAt = null;
let lastError = '';
let needsReload = false;
let debounceTimer = null;
let writeChain = Promise.resolve();
let internalWriteDepth = 0;
let listeners = [];
let setItemPatched = false;

function isDevModeActive() {
  try { return sessionStorage.getItem('sth_mc_dev_mode') === '1'; } catch (_) { return false; }
}

function getLiveBananas() {
  try {
    if (window.STH?.app && typeof window.STH.app.getBananas === 'function') {
      return window.STH.app.getBananas();
    }
  } catch (_) {}
  return [];
}

function getMatchSaveLib() {
  return window.STHMatchSave || null;
}

function collectCurrent() {
  if (!window.STHSiteSave) return null;
  return window.STHSiteSave.collectLocalSiteData(localStorage, {
    liveBananas: getLiveBananas(),
    skipMatchSave: isDevModeActive(),
    matchSaveLib: getMatchSaveLib(),
    totalLevels: 100
  });
}

function getSummary() {
  if (!window.STHSiteSave) return null;
  const cur = collectCurrent();
  return window.STHSiteSave.summarizeSiteData(cur, getMatchSaveLib());
}

function notify() {
  const snap = getStatus();
  for (const fn of listeners) {
    try { fn(snap); } catch (_) {}
  }
}

function setStatus(next, errMsg = '') {
  status = next;
  lastError = errMsg;
  notify();
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      setStatus('offline', 'Cloud save is offline — using local save.');
    }
  }
}

function usernameToEmail(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(clean)) {
    throw new Error('Username must be 3–24 characters (letters, numbers, dots, underscores, or dashes).');
  }
  return { username: clean, email: `${clean}@monkeycrush.local` };
}

function emailToDisplay(user) {
  if (!user) return '';
  const em = String(user.email || '');
  if (em.endsWith('@monkeycrush.local')) return em.slice(0, -'@monkeycrush.local'.length);
  return user.displayName || user.email || '';
}

function friendlyAuthError(err) {
  const code = err && err.code ? String(err.code) : '';
  if (code === 'auth/operation-not-allowed') {
    return 'Enable Email/Password in Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'That username is already taken — try Log In instead.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Wrong username or password.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many tries — wait a minute and try again.';
  }
  return err?.message || 'Could not sign in right now. Local progress is safe.';
}

function getStatus() {
  return {
    authReady,
    initialized: !!auth,
    initError,
    status,
    lastSyncedAt,
    lastError,
    needsReload,
    summary: getSummary(),
    user: currentUser ? {
      uid: currentUser.uid,
      email: currentUser.email || '',
      username: emailToDisplay(currentUser),
      displayName: currentUser.displayName || emailToDisplay(currentUser),
      photoURL: currentUser.photoURL || ''
    } : null
  };
}

function applyMergedLocally(merged) {
  if (!window.STHSiteSave || !merged) return { changedKeys: [], needsReload: false };
  internalWriteDepth += 1;
  try {
    const res = window.STHSiteSave.applySiteDataToLocal(merged, localStorage, {
      skipMatchSave: isDevModeActive()
    });
    if (merged.bananas && merged.bananas.length && window.STH?.app && typeof window.STH.app.restoreBananas === 'function') {
      window.STH.app.restoreBananas(merged.bananas);
    }
    if (res.needsReload) needsReload = true;
    return res;
  } finally {
    internalWriteDepth -= 1;
  }
}

async function pullSiteDoc() {
  if (!authReady || !currentUser || !db) return null;
  const uid = currentUser.uid;
  const path = `siteSaves/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'siteSaves', uid));
    if (snap.exists()) {
      hasSiteDoc = true;
      return snap.data();
    }
    hasSiteDoc = false;
    return null;
  } catch (error) {
    setStatus('error', 'Could not read cloud save.');
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function pullLegacyMatchSave() {
  if (!authReady || !currentUser || !db || isDevModeActive()) return null;
  try {
    const snap = await getDoc(doc(db, 'saves', currentUser.uid));
    return snap.exists() ? snap.data() : null;
  } catch (_) {
    return null;
  }
}

function writeSiteDoc(dataObj) {
  const run = async () => {
    if (!authReady || !currentUser || !db || !window.STHSiteSave) return false;
    const uid = currentUser.uid;
    const path = `siteSaves/${uid}`;
    const payload = window.STHSiteSave.toFirestoreSitePayload(dataObj, uid);
    setStatus('syncing');
    try {
      const ref = doc(db, 'siteSaves', uid);
      if (!hasSiteDoc) {
        const check = await getDoc(ref);
        hasSiteDoc = check.exists();
      }
      if (hasSiteDoc) {
        const updateFields = { ...payload, updatedAt: serverTimestamp() };
        delete updateFields.ownerId;
        await updateDoc(ref, updateFields);
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        hasSiteDoc = true;
      }
      lastSyncedAt = Date.now();
      setStatus('saved');
      return true;
    } catch (error) {
      const op = hasSiteDoc ? OperationType.UPDATE : OperationType.CREATE;
      setStatus('error', 'Could not sync save to cloud.');
      handleFirestoreError(error, op, path);
    }
  };
  const next = writeChain.then(run, run);
  writeChain = next.catch(() => {});
  return next;
}

async function syncNow() {
  if (!window.STHSiteSave) return false;
  if (!currentUser) {
    setStatus('local');
    return false;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  setStatus('syncing');
  try {
    const [cloudSite, legacyMc] = await Promise.all([pullSiteDoc(), pullLegacyMatchSave()]);
    let merged = collectCurrent();
    if (cloudSite) {
      merged = window.STHSiteSave.mergeSiteSaves(merged, cloudSite, {
        matchSaveLib: getMatchSaveLib(),
        totalLevels: 100
      });
    }
    if (legacyMc && !isDevModeActive()) {
      const legacyWrapper = { mcSaveJson: JSON.stringify(legacyMc), updatedAtMs: Number(legacyMc.updatedAtMs) || 0 };
      merged = window.STHSiteSave.mergeSiteSaves(merged, legacyWrapper, {
        matchSaveLib: getMatchSaveLib(),
        totalLevels: 100
      });
    }
    merged.updatedAtMs = Math.max(merged.updatedAtMs || 0, Date.now());
    applyMergedLocally(merged);
    await writeSiteDoc(merged);
    return true;
  } catch (_) {
    return false;
  }
}

function markDirty() {
  try {
    internalWriteDepth += 1;
    localStorage.setItem(window.STHSiteSave?.KEYS.metaUpdatedAt || 'sth_site_save_updated_ms', String(Date.now()));
  } catch (_) {} finally {
    internalWriteDepth -= 1;
  }
  if (!currentUser) {
    notify();
    return;
  }
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    const latest = collectCurrent();
    if (latest) {
      latest.updatedAtMs = Math.max(latest.updatedAtMs || 0, Date.now());
      writeSiteDoc(latest).catch(() => {});
    }
  }, 1500);
  notify();
}

function patchLocalStorageWatcher() {
  if (setItemPatched || typeof Storage === 'undefined' || !Storage.prototype || !window.STHSiteSave) return;
  setItemPatched = true;
  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function patchedSetItem(key, value) {
    origSetItem.call(this, key, value);
    if (this !== localStorage || internalWriteDepth > 0) return;
    if (!window.STHSiteSave.TRACKED_LOCAL_KEYS.has(key)) return;
    if (key === window.STHSiteSave.KEYS.metaUpdatedAt) return;
    if (key === window.STHSiteSave.KEYS.mcSave && isDevModeActive()) return;
    markDirty();
  };
}

async function ensureReady() {
  if (auth && db) return true;
  await init();
  if (!auth) {
    throw new Error(initError || 'Could not connect to Firebase. Refresh and try again.');
  }
  return true;
}

async function signInWithUsername(rawUser, password) {
  const { email } = usernameToEmail(rawUser);
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await signInWithEmailAndPassword(auth, email, String(password));
    currentUser = res.user;
    await syncNow();
    return res.user;
  } catch (error) {
    const msg = friendlyAuthError(error);
    setStatus('local');
    throw new Error(msg);
  }
}

async function createAccountWithUsername(rawUser, password) {
  const { email } = usernameToEmail(rawUser);
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await createUserWithEmailAndPassword(auth, email, String(password));
    currentUser = res.user;
    await syncNow();
    return res.user;
  } catch (error) {
    const msg = friendlyAuthError(error);
    setStatus('local');
    throw new Error(msg);
  }
}

async function signInWithGoogle() {
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await signInWithPopup(auth, googleProvider);
    currentUser = res.user;
    await syncNow();
    return res.user;
  } catch (error) {
    const code = error && error.code ? String(error.code) : '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      setStatus('local');
      return null;
    }
    const msg = friendlyAuthError(error);
    setStatus('error', msg);
    throw new Error(msg);
  }
}

async function signOut() {
  if (!auth) return;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  await fbSignOut(auth);
  currentUser = null;
  hasSiteDoc = false;
  lastSyncedAt = null;
  needsReload = false;
  setStatus('local');
}

function exportBackup() {
  if (!window.STHSiteSave) return null;
  const data = collectCurrent();
  return window.STHSiteSave.exportSiteBackup(data);
}

async function importBackup(jsonText) {
  if (!window.STHSiteSave) throw new Error('Backup helper unavailable.');
  const incoming = window.STHSiteSave.parseSiteBackup(jsonText);
  const current = collectCurrent();
  const merged = window.STHSiteSave.mergeSiteSaves(current, incoming, {
    matchSaveLib: getMatchSaveLib(),
    totalLevels: 100
  });
  merged.updatedAtMs = Date.now();
  const applied = applyMergedLocally(merged);
  if (currentUser) {
    await writeSiteDoc(merged);
  } else {
    notify();
  }
  return applied;
}

async function fetchFirebaseConfig() {
  const candidates = ['/firebase-applet-config.json', 'firebase-applet-config.json'];
  let lastErr = null;
  for (const url of candidates) {
    try {
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) {
        lastErr = new Error(`Could not load Firebase config (${resp.status}).`);
        continue;
      }
      const cfg = await resp.json();
      if (!cfg || !cfg.apiKey || !cfg.projectId) {
        lastErr = new Error('Firebase config is incomplete.');
        continue;
      }
      return cfg;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Could not reach Firebase config.');
}

function init() {
  if (auth && db) return Promise.resolve();
  if (initPromise) return initPromise;
  initError = '';
  initPromise = (async () => {
    patchLocalStorageWatcher();
    try {
      const cfg = await fetchFirebaseConfig();
      app = getApps().length ? getApp() : initializeApp(cfg);
      db = getFirestore(app, cfg.firestoreDatabaseId);
      auth = getAuth(app);
      googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      testConnection();

      onAuthStateChanged(auth, async (user) => {
        authReady = true;
        currentUser = user || null;
        if (!user) {
          hasSiteDoc = false;
          setStatus('local');
          return;
        }
        await syncNow();
      });
      notify();
    } catch (err) {
      authReady = true;
      initPromise = null;
      initError = err?.message || 'Cloud save unavailable — playing locally.';
      console.warn('Site cloud save unavailable; using local storage.', err);
      setStatus('offline', 'Cloud save unavailable — using local save.');
    }
  })();
  return initPromise;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && debounceTimer && currentUser) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
    const latest = collectCurrent();
    if (latest) {
      latest.updatedAtMs = Math.max(latest.updatedAtMs || 0, Date.now());
      writeSiteDoc(latest).catch(() => {});
    }
  }
});

window.addEventListener('storage', (e) => {
  if (e.key && window.STHSiteSave?.TRACKED_LOCAL_KEYS.has(e.key)) {
    notify();
  }
});

window.STHSiteCloud = {
  init,
  getStatus,
  getSummary,
  onChange(fn) {
    listeners.push(fn);
    return () => { listeners = listeners.filter(x => x !== fn); };
  },
  signInWithUsername,
  createAccountWithUsername,
  signInWithGoogle,
  signOut,
  syncNow,
  markDirty,
  exportBackup,
  importBackup
};

init();
