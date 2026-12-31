/* ==========================================================
   MONKEY CRUSH — Firebase Cloud Save Adapter (Zero-Build ESM)
   Uses Google Sign-In (signInWithPopup) + Firestore /saves/{uid}
   Explicitly passes firestoreDatabaseId and wraps all operations
   with canonical structured Firestore error handling.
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
  deleteDoc,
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
let hasCloudDoc = false;
let status = 'local'; // 'local' | 'syncing' | 'saved' | 'offline' | 'error' | 'dev'
let lastSyncedAt = null;
let lastError = '';
let debounceTimer = null;
let writeChain = Promise.resolve();
let listeners = [];
let pendingSaveGetter = null;
let onCloudLoadedCallback = null;
let devModeLocked = false;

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
      setStatus('offline', 'Cloud save is offline — playing with local save.');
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
  return user.email || user.displayName || '';
}

function friendlyAuthError(err) {
  const code = err && err.code ? String(err.code) : '';
  if (code === 'auth/operation-not-allowed') {
    return 'Enable Email/Password in Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'That username is already taken — try Sign In instead.';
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
  return err?.message || 'Could not sign in right now. Local save is safe.';
}

function getStatus() {
  return {
    authReady,
    initialized: !!auth,
    initError,
    status: devModeLocked ? 'dev' : status,
    lastSyncedAt,
    lastError,
    user: currentUser ? {
      uid: currentUser.uid,
      email: currentUser.email || '',
      username: emailToDisplay(currentUser),
      displayName: currentUser.displayName || emailToDisplay(currentUser),
      photoURL: currentUser.photoURL || ''
    } : null
  };
}

async function pullFromCloud() {
  if (!authReady || !currentUser || !db || devModeLocked) return null;
  const uid = currentUser.uid;
  const path = `saves/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'saves', uid));
    if (snap.exists()) {
      hasCloudDoc = true;
      return snap.data();
    }
    hasCloudDoc = false;
    return null;
  } catch (error) {
    setStatus('error', 'Could not read cloud save.');
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function writeToCloud(saveObj) {
  const run = async () => {
    if (!authReady || !currentUser || !db || devModeLocked) return false;
    if (!window.STHMatchSave) return false;
    const uid = currentUser.uid;
    const path = `saves/${uid}`;
    const totalLevels = window.STHMatchLevels?.TOTAL_LEVELS || 100;
    const payload = window.STHMatchSave.toFirestorePayload(saveObj, uid, totalLevels);
    setStatus('syncing');
    try {
      const ref = doc(db, 'saves', uid);
      if (!hasCloudDoc) {
        const check = await getDoc(ref);
        hasCloudDoc = check.exists();
      }
      if (hasCloudDoc) {
        const updateFields = { ...payload, updatedAt: serverTimestamp() };
        delete updateFields.ownerId;
        await updateDoc(ref, updateFields);
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        hasCloudDoc = true;
      }
      lastSyncedAt = Date.now();
      setStatus('saved');
      return true;
    } catch (error) {
      const op = hasCloudDoc ? OperationType.UPDATE : OperationType.CREATE;
      setStatus('error', 'Could not sync save to cloud.');
      if (op === OperationType.UPDATE && error && String(error.message || '').includes('permissions')) {
        console.error('Cloud update payload summary:', {
          keys: Object.keys(payload),
          schemaVersion: payload.schemaVersion,
          unlockedLevel: payload.unlockedLevel,
          maxLevelSeen: payload.maxLevelSeen,
          coins: payload.coins,
          lastSpinDate: payload.lastSpinDate,
          postcardsLen: Array.isArray(payload.unlockedPostcards) ? payload.unlockedPostcards.length : -1
        });
      }
      handleFirestoreError(error, op, path);
    }
  };
  const next = writeChain.then(run, run);
  writeChain = next.catch(() => {});
  return next;
}

function scheduleSave(saveObj) {
  if (devModeLocked || !currentUser) return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    const latest = pendingSaveGetter ? pendingSaveGetter() : saveObj;
    writeToCloud(latest).catch(() => {});
  }, 1500);
}

async function flushNow(saveObj) {
  if (devModeLocked) return false;
  if (!currentUser) {
    setStatus('local');
    return false;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  const cloudData = await pullFromCloud().catch(() => null);
  let target = saveObj || (pendingSaveGetter ? pendingSaveGetter() : null);
  if (cloudData && onCloudLoadedCallback) {
    target = onCloudLoadedCallback(cloudData) || target;
  }
  if (!target) return false;
  return writeToCloud(target).catch(() => false);
}

async function ensureReady() {
  if (auth && db) return true;
  await init();
  if (!auth) {
    throw new Error(initError || 'Could not connect to Firebase. Refresh the page and try again.');
  }
  return true;
}

async function signIn() {
  if (devModeLocked) throw new Error('Exit dev mode before syncing your real save.');
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await signInWithPopup(auth, googleProvider);
    currentUser = res.user;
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

async function signInWithUsername(rawUser, password) {
  if (devModeLocked) throw new Error('Exit dev mode before syncing your real save.');
  const { email } = usernameToEmail(rawUser);
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await signInWithEmailAndPassword(auth, email, String(password));
    currentUser = res.user;
    return res.user;
  } catch (error) {
    const msg = friendlyAuthError(error);
    setStatus('local');
    throw new Error(msg);
  }
}

async function createAccountWithUsername(rawUser, password) {
  if (devModeLocked) throw new Error('Exit dev mode before syncing your real save.');
  const { email } = usernameToEmail(rawUser);
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  await ensureReady();
  setStatus('syncing');
  try {
    const res = await createUserWithEmailAndPassword(auth, email, String(password));
    currentUser = res.user;
    return res.user;
  } catch (error) {
    const msg = friendlyAuthError(error);
    setStatus('local');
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
  hasCloudDoc = false;
  lastSyncedAt = null;
  setStatus('local');
}

async function deleteCloudSave() {
  if (!authReady || !currentUser || !db || devModeLocked) return false;
  const uid = currentUser.uid;
  const path = `saves/${uid}`;
  try {
    await deleteDoc(doc(db, 'saves', uid));
    hasCloudDoc = false;
    lastSyncedAt = null;
    setStatus('local');
    return true;
  } catch (error) {
    setStatus('error', 'Could not delete cloud save.');
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function fetchFirebaseConfig() {
  const candidates = ['/firebase-applet-config.json', 'firebase-applet-config.json'];
  let lastErr = null;
  for (const url of candidates) {
    try {
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) {
        lastErr = new Error(`Could not load Firebase config (${resp.status}) from ${url}.`);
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
    try {
      const cfg = await fetchFirebaseConfig();
      app = getApps().length ? getApp() : initializeApp(cfg);
      // CRITICAL: Explicitly pass cfg.firestoreDatabaseId
      db = getFirestore(app, cfg.firestoreDatabaseId);
      auth = getAuth(app);
      googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      if (typeof window !== 'undefined') {
        testConnection();
      }

      onAuthStateChanged(auth, async (user) => {
        authReady = true;
        currentUser = user || null;
        if (!user || devModeLocked) {
          hasCloudDoc = false;
          setStatus(devModeLocked ? 'dev' : 'local');
          return;
        }
        setStatus('syncing');
        try {
          const cloudData = await pullFromCloud();
          let merged = pendingSaveGetter ? pendingSaveGetter() : null;
          if (cloudData && onCloudLoadedCallback) {
            merged = onCloudLoadedCallback(cloudData) || merged;
          }
          if (merged) {
            await writeToCloud(merged);
          } else {
            setStatus('saved');
          }
        } catch (_) {
          // Status already updated in pull/write error handler
        }
      });
      notify();
    } catch (err) {
      authReady = true;
      initPromise = null; // allow retry on next user action
      initError = err?.message || 'Cloud save unavailable — check connection and refresh.';
      console.warn('Cloud save unavailable; using local storage.', err);
      setStatus('offline', 'Cloud save unavailable — playing locally.');
    }
  })();
  return initPromise;
}

window.STHCloudSave = {
  init,
  getStatus,
  onChange(fn) {
    listeners.push(fn);
    return () => { listeners = listeners.filter(x => x !== fn); };
  },
  bind({ getSave, onCloudMerge, isDevMode }) {
    pendingSaveGetter = getSave;
    onCloudLoadedCallback = onCloudMerge;
    devModeLocked = !!isDevMode;
    notify();
  },
  setDevMode(flag) {
    devModeLocked = !!flag;
    if (devModeLocked && debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    notify();
  },
  signIn,
  signInWithUsername,
  createAccountWithUsername,
  signOut,
  pullFromCloud,
  scheduleSave,
  flushNow,
  deleteCloudSave
};

init();
