/* No accidental zoom, text selection or long-press menus while tapping fast.
   iPhone Safari ignores user-scalable=no, so this is done by hand.
   Text boxes stay normal so letters and wishes can still be typed. */
(function () {
  const css = document.createElement('style');
  css.textContent =
    'html,body{touch-action:manipulation;overscroll-behavior:none}' +
    '*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}' +
    'button,a,canvas,img{touch-action:manipulation}' +
    'input,textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default;font-size:16px!important}';
  document.head.appendChild(css);
  const typing = e => e.target && e.target.closest && e.target.closest('input,textarea');
  const stop = e => { if (!typing(e)) e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']
    .forEach(type => document.addEventListener(type, stop, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
})();
