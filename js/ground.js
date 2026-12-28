/* Keeps STH standing (or sleeping) on the floor painted in each backdrop.
   The backdrops are cover-cropped, so where the floor lands depends on the
   screen size. This measures it and lowers the character to meet it.
   It only sets the CSS `translate` property, so poses and animations are
   left as they are. */
(function () {
  const ART_W = 1512, ART_H = 2688;          // every backdrop is this size
  const DOCK_OVERLAP = 2;                     // feet may just touch the controls

  // floor: how far down the artwork the floor or bed is (0 = top, 1 = bottom)
  const CHAPTERS = [
    { n: 1, bg: () => '.village-bg-img',  floor: () => 0.74,  props: ['.ch1-target-display'] },
    { n: 3, bg: () => '.bathroom-bg-img', floor: () => 0.715, props: ['.slip-puddle', '.ch3-ground-shadow'] },
    { n: 4, bg: () => '.bedroom-bg-img',  floor: () => 0.715, props: ['.ch4-bed-shadow'] },
    { n: 5, bg: s => '.swiss-bg-img.bg-' + (s.dataset.time || 'day'),   floor: () => 0.73 },
    { n: 6, bg: s => '.mall-bg-img.bg-' + (s.dataset.store || 'atrium'),
      floor: s => (!s.dataset.store || s.dataset.store === 'atrium') ? 0.755 : 0.70 },
    { n: 7, bg: s => '.mem-bg-img.bg-' + (s.dataset.mood || 'fire'),    floor: () => 0.75 },
    { n: 8, bg: s => '.fin-bg-img.bg-' + (s.dataset.sky || 'night'),    floor: () => 0.755 }
  ];

  // Empty space under the lowest point of each picture, as a share of its box.
  // Poses that are meant to be in the air use the standing value.
  const PAD = {
    1: { base: 0.050, 'is-bonked': 0.074, 'is-shy': 0.052 },
    3: { base: 0.040, 'in-shower': 0.095, 'is-splat': 0.054 },
    4: { base: 0.053, sleep: 0.145, throw: 0.062, burrito: 0.084, 'burrito-hide': 0.071 },
    5: { base: 0.038, nap: 0.068 },
    6: { base: 0.048, bags: 0.063, buried: 0.042, swipe: 0.051 },
    7: { base: 0.047 },
    8: { base: 0.049, sparkler: 0.055 }
  };

  function padFor(n, sth) {
    const table = PAD[n];
    if (sth.dataset.pose && table[sth.dataset.pose] !== undefined) return table[sth.dataset.pose];
    for (const key in table) if (sth.classList.contains(key)) return table[key];
    return table.base;
  }

  function lower(el, px) {
    const value = px > 0.5 ? '0 ' + px.toFixed(1) + 'px' : '';
    if (el.style.translate !== value) el.style.translate = value;
  }

  function place(cfg) {
    const scene = document.getElementById('ch-' + cfg.n);
    const sth = document.getElementById('ch' + cfg.n + '-sth');
    if (!scene || !sth) return;
    if (scene.classList.contains('action-zoom')) return;   // brief camera punch-in

    const stage = sth.parentElement;
    const bg = scene.querySelector(cfg.bg(scene));
    if (!bg) return;
    const art = bg.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    if (!art.height || !box.height || !sth.offsetHeight) return;

    const scale = Math.max(art.width / ART_W, art.height / ART_H);
    const posY = parseFloat((getComputedStyle(bg).objectPosition.split(' ')[1]) || '50') / 100;
    let floorY = art.top + (art.height - ART_H * scale) * posY + cfg.floor(scene) * ART_H * scale;

    // Never slide her underneath the control bar.
    const dock = scene.querySelector('.ch' + cfg.n + '-bottom, .ch' + cfg.n + '-controls');
    const dockBox = dock && dock.getBoundingClientRect();
    const limit = (dockBox && dockBox.height) ? dockBox.top + DOCK_OVERLAP : box.bottom + 8;
    floorY = Math.min(floorY, limit);

    const cssBottom = parseFloat(getComputedStyle(sth).bottom) || 0;
    const restY = box.bottom - cssBottom;    // bottom edge of her box, untouched
    const size = sth.offsetHeight;

    lower(sth, floorY - (restY - size * padFor(cfg.n, sth)));

    // Shadows and props follow her standing position.
    const standing = Math.max(0, floorY - (restY - size * PAD[cfg.n].base));
    (cfg.props || []).forEach(sel => {
      const el = stage.querySelector(sel);
      if (el && !sth.contains(el)) lower(el, standing);
    });
  }

  let queued = false;
  function placeAll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; CHAPTERS.forEach(place); });
  }

  // Run again once CSS transitions and scene slides have settled.
  let late = [];
  function settle() {
    placeAll();
    late.forEach(clearTimeout);
    late = [120, 500, 1100].map(ms => setTimeout(placeAll, ms));
  }

  function start() {
    const watch = new MutationObserver(settle);
    const sizes = window.ResizeObserver ? new ResizeObserver(settle) : null;
    CHAPTERS.forEach(cfg => {
      const scene = document.getElementById('ch-' + cfg.n);
      const sth = document.getElementById('ch' + cfg.n + '-sth');
      if (!scene || !sth) return;
      const only = { attributes: true, attributeFilter: ['class', 'data-pose', 'data-time', 'data-store', 'data-mood', 'data-sky'] };
      watch.observe(scene, only);
      watch.observe(sth, only);
      if (sizes) sizes.observe(sth.parentElement);
    });
    window.addEventListener('resize', settle);
    window.addEventListener('orientationchange', settle);
    document.addEventListener('load', settle, true);   // backdrops load lazily
    settle();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
