/* Small close buttons so popup texts can be cleared to see the scene */
(function () {
  const app = window.STH.app;

  // [selector, chapter, type]
  // fixed: stays closed until the chapter is opened again
  // toggle: returns the next time it pops up
  // bar: returns when there is a new message
  const POPUPS = [
    ['.ch1-enemy-banner', 'ch-1', 'fixed'],
    ['#ch2-speech', 'ch-2', 'bar'],
    ['.shower-timer-card', 'ch-3', 'fixed'],
    ['#floor-scoreboard', 'ch-3', 'toggle'],
    ['#ch3-speech', 'ch-3', 'bar'],
    ['.sleep-status-card', 'ch-4', 'fixed'],
    ['#ch4-burrito-badge', 'ch-4', 'toggle'],
    ['#ch4-speech', 'ch-4', 'bar'],
    ['#ch5-speech', 'ch-5', 'bar'],
    ['#ch6-verdict-card', 'ch-6', 'toggle'],
    ['#ch6-speech', 'ch-6', 'bar'],
    ['#ch7-speech', 'ch-7', 'bar'],
    ['#ch8-merry-banner', 'ch-8', 'toggle'],
    ['#ch8-speech', 'ch-8', 'bar']
  ];

  POPUPS.forEach(([selector, chapter, type]) => {
    const el = document.querySelector(selector);
    if (!el) return;

    el.classList.add('popup-host', `popup-${type}`);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'popup-x';
    btn.setAttribute('aria-label', 'Close message');
    btn.appendChild(document.createElement('span'));

    // Don't let the tap reach the scene behind (e.g. launching a firework)
    ['pointerdown', 'pointerup', 'mousedown', 'touchstart'].forEach((type) =>
      btn.addEventListener(type, (e) => e.stopPropagation(), { passive: true })
    );
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      el.classList.add('user-closed');
    });
    el.appendChild(btn);

    if (type === 'bar') {
      // A new message replaces the bar's content, so add the button back
      new MutationObserver(() => {
        if (btn.parentNode === el) return;
        el.classList.remove('user-closed');
        el.appendChild(btn);
      }).observe(el, { childList: true });
    }

    if (type === 'toggle') {
      new MutationObserver(() => {
        if (!el.classList.contains('show') && el.classList.contains('user-closed')) {
          el.classList.remove('user-closed');
        }
      }).observe(el, { attributes: true, attributeFilter: ['class'] });
    }

    app.onSceneEnter(chapter, () => el.classList.remove('user-closed'));
  });
})();
