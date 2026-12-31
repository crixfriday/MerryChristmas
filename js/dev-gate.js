/* ==========================================================
   Hidden creator entry gate on Chapter 0 middle Christmas light.
   5 taps on the center bulb (.bulb.b4) opens a quiet passcode
   prompt; entering 1515 enables isolated Monkey Crush dev mode.
   ========================================================== */
(function () {
  const DEV_KEY = 'sth_mc_dev_mode';
  const CODE = '1515';
  const NEEDED_TAPS = 5;
  const RESET_MS = 3500;

  let taps = 0;
  let lastTap = 0;
  let modal = null;

  function ensureModal() {
    if (modal) return modal;
    const style = document.createElement('style');
    style.textContent = `
      .mc-gate-backdrop {
        position: fixed; inset: 0; z-index: 99999;
        display: flex; align-items: center; justify-content: center;
        background: rgba(8, 12, 18, 0.72);
        backdrop-filter: blur(6px);
        padding: 20px;
      }
      .mc-gate-backdrop[hidden] { display: none; }
      .mc-gate-card {
        width: min(300px, 100%);
        background: #141c24;
        border: 1px solid rgba(244, 201, 122, 0.28);
        border-radius: 14px;
        padding: 20px 18px 18px;
        color: #f6efe2;
        font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.55);
      }
      .mc-gate-card.is-shake {
        animation: mcGateShake 0.34s ease;
      }
      @keyframes mcGateShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-8px); }
        55% { transform: translateX(8px); }
        80% { transform: translateX(-4px); }
      }
      .mc-gate-title {
        margin: 0 0 12px;
        font-size: 15px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: #f4c97a;
      }
      .mc-gate-input {
        width: 100%;
        box-sizing: border-box;
        padding: 11px 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(0, 0, 0, 0.35);
        color: #fff6df;
        font-size: 20px;
        letter-spacing: 0.35em;
        text-align: center;
        outline: none;
      }
      .mc-gate-input:focus {
        border-color: rgba(244, 201, 122, 0.65);
      }
      .mc-gate-err {
        min-height: 16px;
        margin: 8px 0 10px;
        font-size: 12px;
        color: #ff8e8e;
        text-align: center;
      }
      .mc-gate-actions {
        display: flex;
        gap: 8px;
      }
      .mc-gate-actions button {
        flex: 1;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #f6efe2;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }
      .mc-gate-actions .mc-gate-ok {
        border-color: rgba(244, 201, 122, 0.55);
        background: #a5343f;
        color: #fffaf0;
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'mc-gate-backdrop';
    wrap.className = 'mc-gate-backdrop';
    wrap.hidden = true;
    wrap.innerHTML = `
      <form class="mc-gate-card" id="mc-gate-form" autocomplete="off">
        <h3 class="mc-gate-title">Enter passcode</h3>
        <input id="mc-gate-input" class="mc-gate-input" type="password" inputmode="numeric" maxlength="6" aria-label="Passcode" placeholder="••••" />
        <p id="mc-gate-err" class="mc-gate-err" aria-live="polite"></p>
        <div class="mc-gate-actions">
          <button type="button" id="mc-gate-cancel">Cancel</button>
          <button type="submit" class="mc-gate-ok">Enter</button>
        </div>
      </form>
    `;
    document.body.appendChild(wrap);

    const form = wrap.querySelector('#mc-gate-form');
    const input = wrap.querySelector('#mc-gate-input');
    const err = wrap.querySelector('#mc-gate-err');
    const cancel = wrap.querySelector('#mc-gate-cancel');

    function close() {
      wrap.hidden = true;
      input.value = '';
      err.textContent = '';
    }

    cancel.addEventListener('click', close);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) close();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (input.value || '').trim();
      if (val === CODE) {
        try { sessionStorage.setItem(DEV_KEY, '1'); } catch (_) {}
        close();
        window.location.href = 'match.html?load=1';
      } else {
        err.textContent = 'Incorrect code';
        input.value = '';
        form.classList.remove('is-shake');
        void form.offsetWidth;
        form.classList.add('is-shake');
        input.focus();
      }
    });

    modal = { wrap, input, err };
    return modal;
  }

  function openGate() {
    const m = ensureModal();
    m.err.textContent = '';
    m.input.value = '';
    m.wrap.hidden = false;
    setTimeout(() => m.input.focus(), 40);
  }

  function bindBulb() {
    const midBulb = document.querySelector('#fairy-lights .bulb.b4');
    if (!midBulb) return;
    midBulb.addEventListener('click', () => {
      const now = Date.now();
      if (now - lastTap > RESET_MS) taps = 0;
      lastTap = now;
      taps += 1;
      if (taps >= NEEDED_TAPS) {
        taps = 0;
        openGate();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindBulb);
  } else {
    bindBulb();
  }
})();
