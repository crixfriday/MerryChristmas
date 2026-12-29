/* All eight bananas collected: a mysterious invitation to the boxing ring.
   Once unlocked it stays in the chapter menu, so she can come back to it. */
(function () {
  const KEY = 'sth-invite';
  const count = document.getElementById('banana-count');
  if (!count) return;
  const remembered = () => { try { return localStorage.getItem(KEY) === '1'; } catch (_) { return false; } };
  const remember = () => { try { localStorage.setItem(KEY, '1'); } catch (_) { /* private mode */ } };

  const css = document.createElement('style');
  css.textContent = `
  #invite{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(10,7,20,.86);padding:22px;animation:inv-in .5s both}
  #invite .letter{max-width:330px;text-align:center;background:#fbf1dc;color:#3a1d1d;padding:30px 22px 22px;border-radius:6px;box-shadow:0 0 0 2px #c9a14a inset,0 20px 60px #000a;font-family:'STH Serif',Georgia,serif;animation:inv-up .6s .1s both}
  #invite .seal{width:62px;height:62px;margin:-60px auto 14px;border-radius:50%;background:#a81e2d;color:#ffe7a8;display:grid;place-items:center;font:700 30px 'STH Serif',Georgia,serif;box-shadow:0 4px 0 #6c0f1a}
  #invite h2{font-size:21px;margin-bottom:12px}
  #invite p{font-size:15px;line-height:1.6;margin-bottom:18px}
  #invite a,#invite button{display:block;width:100%;border:0;font:700 15px 'STH Sans',system-ui,sans-serif;text-decoration:none;cursor:pointer}
  #invite a{background:#a81e2d;color:#fff;padding:14px;border-radius:40px;box-shadow:0 4px 0 #6c0f1a}
  #invite button{background:none;color:#7a5b45;padding:14px 0 0}
  #invite-again{display:block;width:100%;margin-top:14px;padding:12px;background:#a81e2d;color:#fff;border-radius:40px;text-align:center;text-decoration:none;font:700 14px 'STH Sans',system-ui,sans-serif}
  @keyframes inv-in{from{opacity:0}}
  @keyframes inv-up{from{opacity:0;transform:translateY(40px) scale(.9)}}`;
  document.head.appendChild(css);

  function menuLink() {
    const nav = document.querySelector('[data-target]');
    if (!nav || document.getElementById('invite-again')) return;
    const a = document.createElement('a');
    a.id = 'invite-again'; a.href = 'boxing.html?v=10'; a.textContent = 'Secret invitation';
    nav.parentElement.appendChild(a);
  }

  function open() {
    if (document.getElementById('invite')) return;
    remember(); menuLink();
    const box = document.createElement('div');
    box.id = 'invite';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'invite-title');
    box.innerHTML = '<div class="letter"><div class="seal">?</div>' +
      '<h2 id="invite-title">Something is happening&hellip;</h2>' +
      '<p>All 8 bananas are gone, and someone in the jungle has noticed. A sealed invitation has arrived for STH. It does not say who sent it.</p>' +
      '<a href="boxing.html?v=10">Accept the invitation</a>' +
      '<button type="button">Not yet</button></div>';
    box.querySelector('button').addEventListener('click', () => box.remove());
    document.body.appendChild(box);
  }

  if (remembered()) menuLink();
  let shown = false;
  new MutationObserver(() => {
    const [got, all] = count.textContent.split('/').map(Number);
    if (!shown && got >= all) { shown = true; setTimeout(open, 900); }
  }).observe(count, { childList: true, characterData: true, subtree: true });
})();
