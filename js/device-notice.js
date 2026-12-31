/* Displays a dismissible parchment notice when opened on non-phone devices
   (iPad, tablet, laptop, desktop, TV) where some illustrated backgrounds
   are not fully responsive. */
(function () {
  'use strict';

  var DISMISS_KEY = 'sth_device_notice_dismissed';
  var noticeEl = null;

  function isDismissed() {
    try {
      return window.sessionStorage && window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function setDismissed() {
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch (_) {
      // Ignore storage errors (private mode / restricted iframe)
    }
  }

  function isPhoneDevice() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    // Standard phone viewports and DevTools mobile emulation
    if (vw <= 540) return true;

    // Real phones rotated sideways into landscape
    var minScreen = Math.min(window.screen.width || vw, window.screen.height || window.innerHeight || vw);
    var coarse = false;
    try {
      coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    } catch (_) {
      coarse = false;
    }
    if (coarse && minScreen <= 520) return true;

    return false;
  }

  function shouldShow() {
    return !isDismissed() && !isPhoneDevice();
  }

  function buildNotice() {
    if (noticeEl) return noticeEl;

    var el = document.createElement('aside');
    el.id = 'sth-device-notice';
    el.className = 'sth-device-notice';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-label', 'Mobile experience recommendation');
    el.hidden = true;

    el.innerHTML =
      '<div class="sth-dn-icon" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
          '<rect x="7" y="2.5" width="10" height="19" rx="2.2"></rect>' +
          '<line x1="10.5" y1="18.2" x2="13.5" y2="18.2"></line>' +
        '</svg>' +
      '</div>' +
      '<div class="sth-dn-copy">' +
        '<p class="sth-dn-title">Better on a phone</p>' +
        '<p class="sth-dn-text">Some illustrated backgrounds aren’t fully responsive on tablets, laptops, desktops, or TVs. Open this gift on your phone for the best experience.</p>' +
      '</div>' +
      '<div class="sth-dn-actions">' +
        '<button type="button" class="sth-dn-btn" id="sth-dn-continue">Continue anyway</button>' +
        '<button type="button" class="sth-dn-close" id="sth-dn-close" aria-label="Dismiss notice">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            '<line x1="18" y1="6" x2="6" y2="18"></line>' +
            '<line x1="6" y1="6" x2="18" y2="18"></line>' +
          '</svg>' +
        '</button>' +
      '</div>';

    document.body.appendChild(el);

    var btnContinue = el.querySelector('#sth-dn-continue');
    var btnClose = el.querySelector('#sth-dn-close');
    if (btnContinue) btnContinue.addEventListener('click', dismiss);
    if (btnClose) btnClose.addEventListener('click', dismiss);

    noticeEl = el;
    return el;
  }

  function show() {
    var el = buildNotice();
    if (!el.hidden && el.classList.contains('is-visible')) return;
    el.hidden = false;
    window.requestAnimationFrame(function () {
      el.classList.add('is-visible');
    });
  }

  function hide() {
    if (!noticeEl) return;
    noticeEl.classList.remove('is-visible');
    noticeEl.hidden = true;
  }

  function dismiss() {
    setDismissed();
    hide();
  }

  function sync() {
    if (shouldShow()) {
      show();
    } else {
      hide();
    }
  }

  window.STHDeviceNotice = {
    shouldShow: shouldShow,
    isPhoneDevice: isPhoneDevice,
    show: show,
    hide: hide,
    dismiss: dismiss,
    sync: sync
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }

  var resizeTimer = null;
  function handleResize() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(sync, 120);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', handleResize);
})();
