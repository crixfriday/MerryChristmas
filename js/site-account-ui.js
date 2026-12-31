/* ==========================================================
   STH CHRISTMAS ADVENTURE — Account Pill & Modal UI
   Wires #account-btn and #account-modal to window.STHSiteCloud
   for whole-site login, signup, sync summary, and backups.
   ========================================================== */
(function () {
  const USER_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.8-4 14.2-4 16 0"/></svg>';
  const CLOSE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const CLOUD_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.2 9.4 3.5 3.5 0 0 1 17.5 19z"/></svg>';

  const acctBtn = document.getElementById('account-btn');
  const modal = document.getElementById('account-modal');
  if (!acctBtn || !modal) return;

  const closeBtn = document.getElementById('acct-close-btn');
  const signedOutView = document.getElementById('acct-signed-out');
  const signedInView = document.getElementById('acct-signed-in');
  const tabLogin = document.getElementById('acct-tab-login');
  const tabSignup = document.getElementById('acct-tab-signup');
  const form = document.getElementById('acct-form');
  const usernameInput = document.getElementById('acct-username');
  const passwordInput = document.getElementById('acct-password');
  const submitBtn = document.getElementById('acct-submit-btn');
  const googleBtn = document.getElementById('acct-google-btn');
  const msgEl = document.getElementById('acct-msg');
  const msgInEl = document.getElementById('acct-msg-in');

  const welcomeName = document.getElementById('acct-welcome-name');
  const syncDot = document.getElementById('acct-sync-dot');
  const syncText = document.getElementById('acct-sync-text');
  const reloadBanner = document.getElementById('acct-reload-banner');
  const reloadBtn = document.getElementById('acct-reload-btn');
  const syncNowBtn = document.getElementById('acct-sync-now-btn');
  const logoutBtn = document.getElementById('acct-logout-btn');
  const backupDownloadBtns = document.querySelectorAll('[data-acct-export]');
  const backupImportBtns = document.querySelectorAll('[data-acct-import]');
  const fileInput = document.getElementById('acct-import-input');

  const statBananas = document.getElementById('acct-stat-bananas');
  const statParkour = document.getElementById('acct-stat-parkour');
  const statSalon = document.getElementById('acct-stat-salon');
  const statMemory = document.getElementById('acct-stat-memory');
  const statMemorySub = document.getElementById('acct-stat-memory-sub');
  const statMc = document.getElementById('acct-stat-mc');
  const statMcSub = document.getElementById('acct-stat-mc-sub');
  const statInvite = document.getElementById('acct-stat-invite');

  let authMode = 'login'; // 'login' | 'signup'
  let busy = false;

  if (closeBtn) closeBtn.innerHTML = CLOSE_ICON;
  document.querySelectorAll('[data-acct-cloud-icon]').forEach((el) => { el.innerHTML = CLOUD_ICON; });

  function showMsg(el, text, kind) {
    if (!el) return;
    if (!text) {
      el.textContent = '';
      el.className = 'acct-msg';
      return;
    }
    el.textContent = text;
    el.className = `acct-msg show ${kind || 'ok'}`;
  }

  function clearMsgs() {
    showMsg(msgEl, '', '');
    showMsg(msgInEl, '', '');
  }

  function formatSyncTime(ts) {
    if (!ts) return 'Synced with cloud';
    const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 10) return 'Synced just now';
    if (diff < 60) return `Synced ${diff}s ago`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `Synced ${mins}m ago`;
    return 'Synced today';
  }

  function setAuthMode(mode) {
    authMode = mode === 'signup' ? 'signup' : 'login';
    if (tabLogin) tabLogin.classList.toggle('active', authMode === 'login');
    if (tabSignup) tabSignup.classList.toggle('active', authMode === 'signup');
    if (submitBtn) submitBtn.textContent = authMode === 'signup' ? 'Create Account' : 'Log In';
    if (passwordInput) {
      passwordInput.setAttribute('autocomplete', authMode === 'signup' ? 'new-password' : 'current-password');
    }
    clearMsgs();
  }

  function renderPill(snap) {
    if (snap && snap.user) {
      const name = snap.user.username || snap.user.displayName || 'Saved';
      const dotClass = snap.status === 'syncing' ? 'syncing' : (snap.status === 'error' ? 'error' : '');
      acctBtn.classList.add('is-signed-in');
      acctBtn.setAttribute('aria-label', `Account: ${name}`);
      acctBtn.innerHTML = `<span class="hud-account-dot ${dotClass}" aria-hidden="true"></span><span class="hud-account-label"></span>`;
      const lbl = acctBtn.querySelector('.hud-account-label');
      if (lbl) lbl.textContent = name;
    } else {
      acctBtn.classList.remove('is-signed-in');
      acctBtn.setAttribute('aria-label', 'Sign in to save progress');
      acctBtn.innerHTML = `<span class="hud-account-icon" aria-hidden="true">${USER_ICON}</span><span class="hud-account-label">Sign In</span>`;
    }
  }

  function renderSummary(summary) {
    if (!summary) return;
    if (statBananas) statBananas.textContent = `${summary.bananasCount}/${summary.bananasTotal}`;
    if (statParkour) statParkour.textContent = `Best ${summary.parkourBest}`;
    if (statSalon) statSalon.textContent = `${summary.salonSlotsCount}/3 looks`;
    if (statMemory) statMemory.textContent = `${summary.wishesCount} ${summary.wishesCount === 1 ? 'wish' : 'wishes'}`;
    if (statMemorySub) statMemorySub.textContent = summary.hasLetter ? 'Letter saved' : 'No custom letter yet';
    if (statMc) statMc.textContent = `Lv ${summary.mcLevel}`;
    if (statMcSub) statMcSub.textContent = `${summary.mcStars} stars`;
    if (statInvite) statInvite.textContent = summary.inviteUnlocked ? 'Unlocked' : 'Locked';
  }

  function render() {
    const cloud = window.STHSiteCloud;
    const snap = cloud ? cloud.getStatus() : { user: null, status: 'local', summary: null, needsReload: false };
    renderPill(snap);

    const signedIn = !!snap.user;
    if (signedOutView) signedOutView.classList.toggle('acct-hidden', signedIn);
    if (signedInView) signedInView.classList.toggle('acct-hidden', !signedIn);

    if (signedIn) {
      if (welcomeName) welcomeName.textContent = `Welcome, ${snap.user.username || snap.user.displayName || 'friend'}`;
      if (syncDot) {
        syncDot.className = 'hud-account-dot' + (snap.status === 'syncing' ? ' syncing' : (snap.status === 'error' ? ' error' : ''));
      }
      if (syncText) {
        if (snap.status === 'syncing') syncText.textContent = 'Syncing your whole site...';
        else if (snap.status === 'error') syncText.textContent = snap.lastError || 'Sync issue — saved locally.';
        else if (snap.status === 'offline') syncText.textContent = 'Offline — saved locally.';
        else syncText.textContent = formatSyncTime(snap.lastSyncedAt);
      }
      if (reloadBanner) reloadBanner.classList.toggle('acct-hidden', !snap.needsReload);
      renderSummary(snap.summary);
    }
  }

  function openModal() {
    clearMsgs();
    render();
    modal.classList.add('open');
    const cloud = window.STHSiteCloud;
    if (cloud && typeof cloud.getStatus === 'function' && !cloud.getStatus().user && usernameInput) {
      setTimeout(() => usernameInput.focus(), 120);
    }
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  function setBusy(next) {
    busy = next;
    if (submitBtn) submitBtn.disabled = next;
    if (googleBtn) googleBtn.disabled = next;
    if (syncNowBtn) syncNowBtn.disabled = next;
    if (logoutBtn) logoutBtn.disabled = next;
  }

  acctBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  if (tabLogin) tabLogin.addEventListener('click', () => setAuthMode('login'));
  if (tabSignup) tabSignup.addEventListener('click', () => setAuthMode('signup'));

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const cloud = window.STHSiteCloud;
      if (!cloud) {
        showMsg(msgEl, 'Cloud save is still loading — try again in a second.', 'error');
        return;
      }
      const userVal = usernameInput ? usernameInput.value.trim() : '';
      const passVal = passwordInput ? passwordInput.value : '';
      clearMsgs();
      setBusy(true);
      if (submitBtn) submitBtn.textContent = authMode === 'signup' ? 'Creating...' : 'Signing in...';
      try {
        if (authMode === 'signup') {
          await cloud.createAccountWithUsername(userVal, passVal);
        } else {
          await cloud.signInWithUsername(userVal, passVal);
        }
        if (passwordInput) passwordInput.value = '';
        render();
        showMsg(msgInEl, 'All saved progress synced to your account.', 'ok');
      } catch (err) {
        showMsg(msgEl, err?.message || 'Could not sign in right now.', 'error');
      } finally {
        setBusy(false);
        if (submitBtn) submitBtn.textContent = authMode === 'signup' ? 'Create Account' : 'Log In';
      }
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      if (busy) return;
      const cloud = window.STHSiteCloud;
      if (!cloud) {
        showMsg(msgEl, 'Cloud save is still loading — try again in a second.', 'error');
        return;
      }
      clearMsgs();
      setBusy(true);
      try {
        const user = await cloud.signInWithGoogle();
        if (user) {
          render();
          showMsg(msgInEl, 'All saved progress synced to your account.', 'ok');
        }
      } catch (err) {
        showMsg(msgEl, err?.message || 'Could not sign in with Google.', 'error');
      } finally {
        setBusy(false);
      }
    });
  }

  if (syncNowBtn) {
    syncNowBtn.addEventListener('click', async () => {
      if (busy || !window.STHSiteCloud) return;
      setBusy(true);
      clearMsgs();
      try {
        const ok = await window.STHSiteCloud.syncNow();
        render();
        showMsg(msgInEl, ok ? 'Everything is up to date.' : 'Could not sync right now — local save is safe.', ok ? 'ok' : 'error');
      } finally {
        setBusy(false);
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      if (busy || !window.STHSiteCloud) return;
      setBusy(true);
      clearMsgs();
      try {
        await window.STHSiteCloud.signOut();
        render();
      } finally {
        setBusy(false);
      }
    });
  }

  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => window.location.reload());
  }

  backupDownloadBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const payload = window.STHSiteCloud
        ? window.STHSiteCloud.exportBackup()
        : (window.STHSiteSave ? window.STHSiteSave.exportSiteBackup(window.STHSiteSave.collectLocalSiteData(localStorage)) : null);
      if (!payload) return;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const day = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `sth-christmas-backup-${day}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      const target = window.STHSiteCloud?.getStatus().user ? msgInEl : msgEl;
      showMsg(target, 'Backup downloaded.', 'ok');
    });
  });

  backupImportBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    });
  });

  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const target = window.STHSiteCloud?.getStatus().user ? msgInEl : msgEl;
      try {
        const text = await file.text();
        let res = { needsReload: false };
        if (window.STHSiteCloud) {
          res = await window.STHSiteCloud.importBackup(text);
        } else if (window.STHSiteSave) {
          const incoming = window.STHSiteSave.parseSiteBackup(text);
          const merged = window.STHSiteSave.mergeSiteSaves(window.STHSiteSave.collectLocalSiteData(localStorage), incoming);
          res = window.STHSiteSave.applySiteDataToLocal(merged, localStorage);
          if (merged.bananas?.length && window.STH?.app?.restoreBananas) {
            window.STH.app.restoreBananas(merged.bananas);
          }
        }
        render();
        showMsg(target, res.needsReload ? 'Backup restored. Refresh page to see updated mini-game data.' : 'Backup restored.', 'ok');
      } catch (err) {
        showMsg(target, err?.message || 'Could not read that backup file.', 'error');
      }
    });
  }

  function bindCloud() {
    if (window.STHSiteCloud && typeof window.STHSiteCloud.onChange === 'function') {
      window.STHSiteCloud.onChange(() => render());
      render();
      return true;
    }
    return false;
  }

  render();
  if (!bindCloud()) {
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (bindCloud() || tries >= 40) clearInterval(timer);
    }, 150);
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('account') === '1') {
      params.delete('account');
      const qs = params.toString();
      const nextUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
      window.history.replaceState({}, '', nextUrl);
      setTimeout(openModal, 180);
    }
  } catch (_) {}
})();
