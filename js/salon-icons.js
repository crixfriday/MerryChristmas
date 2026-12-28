/* ==========================================
   Full-colour icons for the Chapter 2 salon
   (drawn in SVG so they look the same on every phone)
   ========================================== */
(function () {
  const PROP_OPEN = '<svg class="prop-svg salon-ico" viewBox="0 0 64 64" fill="none" aria-hidden="true">';
  const salon = (body) => `${PROP_OPEN}${body}</svg>`;
  // STH's face (with her glasses) wearing a given hairstyle
  const salonHead = (back, front) => salon(back +
    '<ellipse cx="32" cy="34" rx="18" ry="20" fill="#f5c9aa"/>' + front +
    '<circle cx="24" cy="35" r="6.500" fill="#fff" stroke="#171923" stroke-width="2.600"/><circle cx="40" cy="35" r="6.500" fill="#fff" stroke="#171923" stroke-width="2.600"/><path d="M30.500 34h3" stroke="#171923" stroke-width="2.600"/>' +
    '<circle cx="24.500" cy="35.500" r="3" fill="#2a1d19"/><circle cx="39.500" cy="35.500" r="3" fill="#2a1d19"/>' +
    '<circle cx="19" cy="44" r="3" fill="#f28593"/><circle cx="45" cy="44" r="3" fill="#f28593"/><path d="M28 46c2.500 2.500 5.500 2.500 8 0" stroke="#a8324a" stroke-width="2.200" stroke-linecap="round"/>');

  const c = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  const p = (d, f, s = '', w = 2.5) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
  const l = (d, s, w = 4) => p(d, 'none', s, w);
  const r = (x, y, w, h, f, rx = 4, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;

  const HAIR = '#252a3c', SHINE = '#6b7599';
  const HEART = 'M32 55C15 43 7 33 7 23c0-8 6-13 13-13 6 0 10 4 12 8 2-4 6-8 12-8 7 0 13 5 13 13 0 10-8 20-25 32z';
  const STAR = 'M32 6l7.500 16 17.500 2-13 12 3.500 18L32 45 16.500 54 20 36 7 24l17.500-2z';
  const heart = (f = '#ff5c7a', s = '#a82844') => p(HEART, f, s);
  const star = (f = '#ffd24a', s = '#a8730f') => p(STAR, f, s);
  const flake = (col) => l('M32 6v52M9.500 19l45 26M54.500 19l-45 26M25 9l7 6 7-6M25 55l7-6 7 6M10 28l8-3-1-9M54 36l-8 3 1 9M10 36l8 3-1 9M54 28l-8-3 1-9', col, 3.5);
  const twinkle = (x, y, s, f) => p(`M${x} ${y - s}q${s * 0.2} ${s * 0.8} ${s} ${s}q-${s * 0.8} ${s * 0.2}-${s} ${s}q-${s * 0.2}-${s * 0.8}-${s}-${s}q${s * 0.8}-${s * 0.2} ${s}-${s}z`, f);
  const shine = l('M20 17c3-4 7-6 11-6', SHINE, 2.4);
  const cap = p('M15 29c0-12 8-18 17-18s17 6 17 18c-6-1-12-5-17-11-5 6-11 10-17 11z', HAIR) + shine;
  const braid = (x) => [34, 43, 52].map((y) => c(x, y, 6, HAIR, `stroke="${SHINE}" stroke-width="1.5"`)).join('') + c(x, 59, 3.5, '#ff7eb6');
  const curls = [[14,20],[22,11],[33,8],[44,11],[51,20],[53,32],[11,32],[12,44],[52,44]].map(([x, y]) => c(x, y, 9, HAIR)).join('');
  const specs = (shape, col) => salon(shape(17) + shape(47) + l('M29 31q3-3 6 0', col, 4) + l('M5 29l-2-3M59 29l2-3', col, 4));
  const glass = '#bfe6fb';
  const tee = (fill, deco) => salon(p('M21 8l-17 11 7 13 7-4v28h28V28l7 4 7-13L43 8c-2 8-20 8-22 0z', fill, '#8b96ab') + deco);
  const drop = (f, s) => p('M32 6C24 19 14 29 14 40a18 18 0 0 0 36 0C50 29 40 19 32 6z', f, s);
  const room = (wall, floor, deco) => salon(r(6, 8, 52, 48, wall, 9) + p('M6 43h52v4a9 9 0 0 1-9 9H15a9 9 0 0 1-9-9z', floor) + deco);
  const sofa = (f) => r(14, 27, 36, 17, f, 6) + r(10, 35, 10, 14, f, 4) + r(44, 35, 10, 14, f, 4) + r(17, 39, 30, 9, '#ffffff55', 3);
  const tree = p('M32 13l12 16h-6l10 14H16l10-14h-6z', '#2b9a5f', '#145236') + r(28, 43, 8, 8, '#8a5a2b', 1) + twinkle(32, 12, 6, '#ffd24a');
  const bubble = (x, y, rad) => c(x, y, rad, '#cfeeff55', 'stroke="#9cd4f5" stroke-width="3"') + c(x - rad / 3, y - rad / 3, rad / 5, '#fff');
  const banana = '<path d="M43 14c1 9-3 17-10 22-6 4-13 6-21 5-6-.5-8.5 6-4.5 10.5C14 59 27 62 39 57c14-6 21-20 19-33-.5-4-2-8-5-11z" fill="#FFD83D" stroke="#8A5A0C" stroke-width="3" stroke-linejoin="round"/> <path d="M10 50c10 8 25 8 35 0 8-6 12-15 12-24 3 13-3 25-16 31-12 5-24 2-31-7z" fill="#F2AE1C"/> <path d="M48 20c2 13-5 25-17 29-5 1.700-10 2-15 1" stroke="#C98C0E" stroke-width="2" stroke-linecap="round"/> <path d="M45 22c-1 8-6 14-12 18" stroke="#FFF6B8" stroke-width="3.5" stroke-linecap="round"/> <path d="M43 15l1-10c2-1.500 5-1.500 7 0l2 8c-3 2.500-7 3-10 2z" fill="#9BAA2F" stroke="#6B4423" stroke-width="2.5" stroke-linejoin="round"/> <path d="M7.500 43c-3 1-3.500 5-1.500 7.500l4-2z" fill="#6B4423" stroke="#6B4423" stroke-width="2" stroke-linejoin="round"/>';
  const none = c(32, 32, 22, 'none', 'stroke="#aeb8cc" stroke-width="6"') + l('M17 47l30-30', '#aeb8cc', 6);

  const ICONS = {
    'none': salon(none),

    'tab:hair': salonHead(
      '<path d="M32 5C16 5 9 17 9 31c0 10-2 17-3 22 5 3 11 3 15 0h22c4 3 10 3 15 0-1-5-3-12-3-22C55 17 48 5 32 5z" fill="#252a3c"/>',
      '<path d="M15 29c0-13 8-19 17-19s17 6 17 19c-7-2-13-7-17-14-4 7-10 12-17 14z" fill="#252a3c"/><path d="M20 17c3-4 7-6 11-6" stroke="#6b7599" stroke-width="2.4" stroke-linecap="round"/>'),
    'tab:color': salon('<path d="M32 6C17 6 5 17 5 31s12 26 27 26c6 0 7-4 5-7-2-4 0-8 5-8h7c7 0 10-5 10-11C59 17 47 6 32 6z" fill="#f2cf98" stroke="#9a6a32" stroke-width="2.5"/><circle cx="18" cy="26" r="5.5" fill="#ff6b7d"/><circle cx="29" cy="17" r="5.5" fill="#ffd24a"/><circle cx="43" cy="19" r="5.5" fill="#5ab8f0"/><circle cx="17" cy="40" r="5.5" fill="#72d6a0"/><circle cx="49" cy="30" r="4.5" fill="#b48cff"/>'),
    'tab:dress': salon('<path d="M22 6h6c1 4 7 4 8 0h6l2 14-5 7 15 29c-12 6-32 6-44 0l15-29-5-7z" fill="#6bb9e8" stroke="#2f6f9c" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 27h14" stroke="#fff5df" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="27" r="3.5" fill="#f4c97a"/><path d="M26 34l-7 17M38 34l7 17" stroke="#bfe3f7" stroke-width="2.5" stroke-linecap="round"/>'),
    'tab:face': salon(r(23, 32, 18, 26, '#c9d2e0', 3, 'stroke="#8b96ab" stroke-width="2.5"') + r(25, 24, 14, 10, '#f4c97a', 2) + p('M26 24V12q0-7 12-7v19z', '#ff5c7a', '#a82844')),
    'tab:specs': specs((x) => c(x, 33, 12, glass, 'stroke="#f4c97a" stroke-width="5"'), '#f4c97a'),
    'tab:hats': salon(p('M17 40c0-18 6-28 15-28s15 10 15 28z', '#f2cf98', '#9a6a32') + p('M4 43c8-8 48-8 56 0-8 11-48 11-56 0z', '#f2cf98', '#9a6a32') + l('M17 36q15 6 30 0', '#ff5c8a', 6)),
    'tab:extras': salon(l('M24 16q0-10 8-10t8 10', '#8c2f52', 5) + r(12, 14, 40, 44, '#ff7eb6', 14, 'stroke="#8c2f52" stroke-width="2.5"') + r(19, 36, 26, 16, '#ffb1d2', 6) + l('M22 24h20', '#fff5df', 4)),
    'tab:room': room('#f2cf98', '#9a6a32', sofa('#e2404f')),
    'tab:play': salon('<path d="M20 40L50 8c3 6 0 14-6 19L28 44z" fill="#e8edf5" stroke="#8b96ab" stroke-width="2" stroke-linejoin="round"/><path d="M44 40L14 8c-3 6 0 14 6 19l16 17z" fill="#c9d2e0" stroke="#8b96ab" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="49" r="8" stroke="#ff7eb6" stroke-width="6"/><circle cx="48" cy="49" r="8" stroke="#ff7eb6" stroke-width="6"/><circle cx="32" cy="32" r="3" fill="#f4c97a"/>'),
    'tab:looks': salon(heart() + twinkle(48, 14, 10, '#ffd24a')),

    'style:signature': salonHead(
      '<path d="M32 5C16 5 9 17 9 31c0 10-2 17-3 22 5 3 11 3 15 0h22c4 3 10 3 15 0-1-5-3-12-3-22C55 17 48 5 32 5z" fill="#252a3c"/>',
      '<path d="M15 29c0-13 8-19 17-19s17 6 17 19c-7-2-13-7-17-14-4 7-10 12-17 14z" fill="#252a3c"/><path d="M20 17c3-4 7-6 11-6" stroke="#6b7599" stroke-width="2.4" stroke-linecap="round"/>'),
    'style:bob': salonHead(
      '<path d="M32 6C17 6 10 17 10 30c0 8 1 13 4 17 3 2 8 1 9-3h18c1 4 6 5 9 3 3-4 4-9 4-17C54 17 47 6 32 6z" fill="#252a3c"/>',
      '<path d="M15 27c0-11 7-17 17-17s17 6 17 17c-11 1-23 1-34 0z" fill="#252a3c"/><path d="M20 17c3-4 7-5 11-5" stroke="#6b7599" stroke-width="2.4" stroke-linecap="round"/>'),
    'style:buns': salonHead(
      '<circle cx="14" cy="13" r="10" fill="#252a3c"/><circle cx="50" cy="13" r="10" fill="#252a3c"/><path d="M32 9C18 9 12 19 12 32v6h40v-6C52 19 46 9 32 9z" fill="#252a3c"/>',
      '<path d="M15 29c0-12 8-18 17-18s17 6 17 18c-6-1-12-5-17-11-5 6-11 10-17 11z" fill="#252a3c"/><path d="M13 20l8-7M51 20l-8-7" stroke="#ff7eb6" stroke-width="3.5" stroke-linecap="round"/>'),
    'style:wavy': salonHead(
      '<path d="M32 5C15 5 9 17 10 28c-6 5 2 9-3 15-4 6 2 8 0 13 6 4 11 0 14-4h22c3 4 8 8 14 4-2-5 4-7 0-13-5-6 3-10-3-15C55 17 49 5 32 5z" fill="#252a3c"/>',
      '<path d="M15 30c-1-13 7-20 17-20s18 7 17 20c-5 0-6-6-11-6s-6-6-10-9c-1 8-7 14-13 15z" fill="#252a3c"/><path d="M12 36c4 4-2 8 1 12M52 36c-4 4 2 8-1 12" stroke="#6b7599" stroke-width="2.2" stroke-linecap="round"/>'),
    'style:wild': salonHead(
      '<path d="M32 2l6 8 10-6-1 11 12 1-7 9 10 7-10 4 7 11-12-1 2 12-11-7H26l-11 7 2-12-12 1 7-11-10-4 10-7-7-9 12-1-1-11 10 6z" fill="#252a3c" stroke="#252a3c" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M15 28l3-13 6 5 3-10 7 8 7-8 1 11 7-2-0 9c-6 0-11-3-17-8-4 5-10 8-17 8z" fill="#252a3c"/>'),
    'style:long': salonHead(p('M32 5C15 5 9 18 9 32v30h14V44h18v18h14V32C55 18 49 5 32 5z', HAIR), cap),
    'style:pony': salonHead(p('M46 12c16 2 18 22 10 42-2 5-9 2-7-3 4-10 3-18-5-22z', HAIR) + c(32, 29, 21, HAIR), cap + c(49, 16, 4.5, '#ff7eb6')),
    'style:twin': salonHead(p('M16 14C1 17 0 38 7 56c2 5 9 3 8-2-3-12-1-20 7-26zM48 14c15 3 16 24 9 42-2 5-9 3-8-2 3-12 1-20-7-26z', HAIR) + c(32, 29, 21, HAIR), cap + c(14, 19, 4, '#ff7eb6') + c(50, 19, 4, '#ff7eb6')),
    'style:braids': salonHead(c(32, 29, 22, HAIR), cap + braid(10) + braid(54)),
    'style:topknot': salonHead(c(32, 9, 10, HAIR, `stroke="${SHINE}" stroke-width="1.5"`) + c(32, 31, 20, HAIR), cap + l('M25 15h14', '#ff7eb6', 4)),
    'style:curly': salonHead(curls, [[20,19],[28,15],[37,15],[45,20]].map(([x, y]) => c(x, y, 6.5, HAIR)).join('')),
    'style:sweep': salonHead(p('M32 6C16 6 10 18 10 32c0 10-2 14-3 18 8 5 16 0 16-6h18c0 8 10 9 15 4-1-4-2-9-2-18C54 17 48 6 32 6z', HAIR), p('M15 33c-2-15 6-22 17-22 10 0 17 7 17 17-12 0-22-4-27-10 0 7-2 12-7 15z', HAIR) + shine),

    'finish:soft': salon(p('M18 48a12 12 0 0 1-1-24 16 16 0 0 1 30-2 13 13 0 0 1 0 26z', '#eef4fb', '#8b96ab')),
    'finish:glossy': salon(drop('#5ab8f0', '#2f6f9c') + l('M22 41q1 8 8 10', '#dff1fb', 4)),
    'finish:glow': salon(c(32, 32, 27, '#ffd24a33') + star() + twinkle(52, 12, 9, '#fff5df')),

    'pattern:plain': tee('#eef4fb', ''),
    'pattern:snow': tee('#6bb9e8', [[25,28],[39,36],[26,46]].map(([x, y]) => twinkle(x, y, 6, '#fff')).join('')),
    'pattern:hearts': tee('#fff5df', [[25,28],[39,37],[27,46]].map(([x, y]) => `<g transform="translate(${x - 7} ${y - 7}) scale(.22)">${heart()}</g>`).join('')),
    'pattern:stars': tee('#34508f', [[25,28],[39,37],[27,46]].map(([x, y]) => `<g transform="translate(${x - 7} ${y - 7}) scale(.22)">${star()}</g>`).join('')),
    'pattern:dots': tee('#ff8fc0', [[25,27],[39,27],[32,37],[25,47],[39,47]].map(([x, y]) => c(x, y, 3.5, '#fff')).join('')),
    'pattern:stripes': tee('#fff5df', l('M19 30h26M19 39h26M19 48h26', '#e2404f', 5)),
    'pattern:plaid': tee('#d93845', l('M26 18v36M38 18v36', '#2b7a57', 5) + l('M19 31h26M19 45h26', '#2b7a57', 5) + l('M32 18v36M19 38h26', '#ffd24a', 1.5)),
    'pattern:banana': salon(banana),

    'sticker:none': salon(none),
    'sticker:heart': salon(heart()),
    'sticker:star': salon(star()),
    'sticker:snow': salon(flake('#9cd4f5')),

    'gShape:round': specs((x) => c(x, 33, 12, glass, 'stroke="#e8edf5" stroke-width="4.5"'), '#e8edf5'),
    'gShape:square': specs((x) => r(x - 12, 22, 24, 21, glass, 4, 'stroke="#e8edf5" stroke-width="4.5"'), '#e8edf5'),
    'gShape:cat': specs((x) => p(x < 32 ? 'M3 19l26 8c1 22-23 22-23 4z' : 'M61 19l-26 8c-1 22 23 22 23 4z', glass, '#ff7eb6', 4.5), '#ff7eb6'),
    'gShape:heart': specs((x) => `<g transform="translate(${x - 15} 18) scale(.47)">${p(HEART, glass, '#ff5c7a', 9)}</g>`, '#ff5c7a'),
    'gShape:star': specs((x) => `<g transform="translate(${x - 17} 16) scale(.53)">${p(STAR, glass, '#ffd24a', 8)}</g>`, '#ffd24a'),
    'gShape:none': salon(none),

    'hat:none': salon('<circle cx="32" cy="32" r="22" stroke="#aeb8cc" stroke-width="6"/><path d="M17 47l30-30" stroke="#aeb8cc" stroke-width="6" stroke-linecap="round"/>'),
    'hat:santa': salon('<path d="M10 46C14 24 28 8 44 12c8 3 11 11 11 20l-9-8 3 22z" fill="#e2404f" stroke="#8f1f2c" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="43" width="48" height="14" rx="7" fill="#fff" stroke="#aeb8cc" stroke-width="2"/><circle cx="55" cy="35" r="7" fill="#fff" stroke="#aeb8cc" stroke-width="2"/>'),
    'hat:elf': salon(p('M12 47C16 25 28 8 40 8c10 0 17 10 17 22l-9-6 4 23z', '#2b9a5f', '#145236') + r(8, 43, 48, 13, '#e2404f', 6) + c(57, 34, 6, '#ffd24a')),
    'hat:beanie': salon(c(32, 11, 8, '#fff5df') + p('M9 46c0-22 10-32 23-32s23 10 23 32z', '#5ab8f0', '#2f6f9c') + r(7, 40, 50, 17, '#3d86bd', 6) + l('M17 45v8M27 45v8M37 45v8M47 45v8', '#9cd4f5', 3)),
    'hat:party': salon(p('M32 8l20 46H12z', '#b48cff', '#6a45a8') + l('M24 27l19 8M18 41l27 11', '#ffd24a', 5) + c(32, 9, 7, '#ff7eb6')),
    'hat:crown': salon('<path d="M7 20l13 11 12-21 12 21 13-11-6 30H13z" fill="#ffd24a" stroke="#a8730f" stroke-width="2.5" stroke-linejoin="round"/><rect x="12" y="48" width="40" height="9" rx="3" fill="#f2ae1c" stroke="#a8730f" stroke-width="2.5"/><circle cx="32" cy="36" r="5" fill="#ff5c7a"/><circle cx="19" cy="40" r="3" fill="#5ab8f0"/><circle cx="45" cy="40" r="3" fill="#5ab8f0"/><circle cx="7" cy="19" r="3.5" fill="#fff5df"/><circle cx="32" cy="9" r="3.5" fill="#fff5df"/><circle cx="57" cy="19" r="3.5" fill="#fff5df"/>'),
    'hat:tiara': salon('<path d="M5 48c4-4 7-14 9-22l9 12 9-24 9 24 9-12c2 8 5 18 9 22-18-7-36-7-54 0z" fill="#e8edf5" stroke="#8b96ab" stroke-width="2.500" stroke-linejoin="round"/><circle cx="32" cy="33" r="5" fill="#5ab8f0"/><circle cx="17" cy="39" r="2.500" fill="#ff7eb6"/><circle cx="47" cy="39" r="2.500" fill="#ff7eb6"/><circle cx="32" cy="12" r="3.500" fill="#9cd4f5"/>'),
    'hat:bow': salon('<path d="M27 32C18 18 5 13 5 24v16c0 11 13 6 22-8zM37 32c9-14 22-19 22-8v16c0 11-13 6-22-8z" fill="#ff5c8a" stroke="#a82850" stroke-width="2.5" stroke-linejoin="round"/><rect x="25" y="24" width="14" height="16" rx="5" fill="#ff86ab" stroke="#a82850" stroke-width="2.500"/>'),
    'hat:flowers': salon('<g fill="#ff9ec8"><circle cx="22" cy="17" r="10"/><circle cx="10" cy="27" r="10"/><circle cx="15" cy="42" r="10"/><circle cx="31" cy="42" r="10"/><circle cx="35" cy="27" r="10"/></g><circle cx="23" cy="30" r="8" fill="#ffd24a"/><g fill="#fff5df"><circle cx="48" cy="38" r="7"/><circle cx="56" cy="47" r="7"/><circle cx="48" cy="55" r="7"/><circle cx="40" cy="47" r="7"/></g><circle cx="48" cy="47" r="5" fill="#f2ae1c"/>'),
    'hat:antlers': salon('<path d="M26 54C24 40 14 36 12 10M15 27L4 21M19 37L7 37M38 54c2-14 12-18 14-44M49 27l11-6M45 37h12" stroke="#b9854f" stroke-width="6" stroke-linecap="round"/><path d="M19 55c8-6 18-6 26 0" stroke="#e2404f" stroke-width="6" stroke-linecap="round"/>'),
    'hat:cat': salon(p('M6 45L9 9l21 18zM58 45L55 9 34 27z', '#2e354a', '#8b96ab') + p('M13 33l1-15 10 9zM51 33l-1-15-10 9z', '#ff9ec8') + l('M6 49q26-20 52 0', '#8b96ab', 6)),
    'hat:halo': salon(`<ellipse cx="32" cy="25" rx="24" ry="9" stroke="#ffd24a" stroke-width="8"/>` + twinkle(16, 47, 8, '#fff5df') + twinkle(46, 50, 11, '#fff5df')),
    'hat:music': salon('<path d="M10 38v-8C10 16 20 8 32 8s22 8 22 22v8" stroke="#b48cff" stroke-width="6" stroke-linecap="round"/><rect x="5" y="34" width="15" height="21" rx="7" fill="#ff7eb6" stroke="#8c2f52" stroke-width="2.500"/><rect x="44" y="34" width="15" height="21" rx="7" fill="#ff7eb6" stroke="#8c2f52" stroke-width="2.500"/>'),

    'extras:earrings': salon([18, 46].map((x) => c(x, 14, 5, '#f4c97a') + l(`M${x} 19v10`, '#f4c97a', 3) + p(`M${x} 27q-11 16 0 23 11-7 0-23z`, '#5ab8f0', '#2f6f9c')).join('')),
    'extras:necklace': salon([[9,12],[11,23],[16,32],[23,39],[41,39],[48,32],[53,23],[55,12]].map(([x, y]) => c(x, y, 5, '#fff5df', 'stroke="#c9a46a" stroke-width="1.5"')).join('') + p('M32 37l10 10-10 12-10-12z', '#ff5c7a', '#a82844')),
    'extras:scarf': salon(p('M36 24h15l3 32H40z', '#e2404f', '#8f1f2c') + p('M10 15q22-12 44 0v12q-22 12-44 0z', '#e2404f', '#8f1f2c') + l('M14 22q18 9 36 0M42 37h11M43 46h11', '#fff5df', 3)),
    'extras:wings': salon(['', ' transform="matrix(-1 0 0 1 64 0)"'].map((t) => `<g${t}>${p('M30 42C20 56 3 50 3 40c5 1 7-1 8-3-6-2-8-6-8-10 5 2 8 0 9-1-6-4-6-10-5-14 14 3 23 14 23 30z', '#eef4fb', '#8b96ab')}</g>`).join('')),
    'extras:cocoa': salon(l('M45 33q13-1 11 9t-13 8', '#e2404f', 6) + r(11, 27, 36, 30, '#e2404f', 8, 'stroke="#8f1f2c" stroke-width="2.5"') + r(14, 24, 30, 9, '#8a5a3b', 4) + r(20, 21, 8, 7, '#fff', 2) + r(31, 22, 8, 7, '#fff', 2) + l('M22 15q-5-5 0-10M34 15q-5-5 0-10', '#cfd8e6', 3)),
    'extras:banana': salon(banana),
    'extras:gift': salon(r(10, 28, 44, 28, '#e2404f', 4) + r(6, 19, 52, 13, '#ff5c6c', 4) + r(27, 19, 10, 37, '#ffd24a', 1) + p('M32 19C20 2 8 12 19 19zM32 19c12-17 24-7 13 0z', '#ffd24a', '#a8730f')),
    'extras:wand': salon(l('M11 55l23-23', '#8b5cf6', 7) + `<g transform="translate(20 2) scale(.68)">${star()}</g>` + twinkle(15, 20, 8, '#9cd4f5') + twinkle(52, 50, 7, '#ff9ec8')),

    'room:cozy': room('#d9c6b0', '#5c473a', sofa('#c8694a')),
    'room:xmas': room('#3d7a5e', '#7a1f2b', tree),
    'room:pink': room('#f6c9d6', '#b96a82', l('M32 30v20', '#2b7a57', 4) + p('M20 17l7 6 5-8 5 8 7-6c2 15-4 19-12 19s-14-4-12-19z', '#ff5c8a', '#a82850')),
    'room:night': room('#3d5485', '#1d2745', p('M35 13a15 15 0 1 0 14 22c-13 3-22-9-14-22z', '#ffe58a') + twinkle(48, 18, 6, '#fff') + twinkle(17, 22, 4, '#fff')),
    'room:ocean': room('#8fd0d8', '#2b6f80', p('M10 30q4-14 22-14 16 0 16 14 6-2 8-10 6 6 1 13 0 14-25 14-22 0-22-17z', '#3d7fc4', '#1f4d80') + c(20, 29, 3, '#fff')),
    'room:royal': room('#6b4a9c', '#3a2260', p('M14 52V22h6v6h5v-6h6v12h2V22h6v6h5v-6h6v30z', '#e8edf5', '#8b96ab') + p('M27 52V42a5 5 0 0 1 10 0v10z', '#8a5a2b')),
    'room:sunset': room('#f4b08a', '#a34e54', c(32, 43, 15, '#ffd24a') + p('M6 43h52v4a9 9 0 0 1-9 9H15a9 9 0 0 1-9-9z', '#a34e54') + l('M15 49h34M23 54h18', '#ffd24a', 2.5)),
    'room:ice': room('#e8f3fb', '#8fb3cf', p('M12 46l8-24 8 24zM25 46l10-32 9 32zM42 46l7-19 6 19z', '#9cd4f5', '#4f86ad')),

    'fx:none': salon(r(24, 27, 16, 30, '#fff5df', 4, 'stroke="#c9a46a" stroke-width="2.5"') + l('M32 27v-6', '#6b4423', 3) + p('M32 4q11 12 0 19-11-7 0-19z', '#ff9a2f') + c(32, 17, 3.5, '#ffd24a')),
    'fx:snow': salon(flake('#e8f6ff')),
    'fx:hearts': salon(`<g transform="translate(-2 14) scale(.75)">${heart()}</g><g transform="translate(34 2) scale(.45)">${heart('#ff9ec4')}</g>`),
    'fx:bubbles': salon(bubble(24, 38, 18) + bubble(46, 18, 12) + bubble(50, 48, 7)),
    'fx:confetti': salon(p('M6 58l13-34 21 21z', '#f4c97a', '#9a6a32') + l('M30 25q0-12 11-16M39 34q9-9 18-5', '#ff7eb6', 4) + c(52, 15, 4, '#5ab8f0') + c(23, 10, 4, '#72d6a0') + c(55, 45, 4, '#ffd24a') + r(43, 20, 7, 7, '#b48cff', 1)),
    'fx:sparkle': salon('<path d="M28 6l6 19 19 7-19 7-6 19-6-19-19-7 19-7z" fill="#ffd24a" stroke="#c98c0e" stroke-width="2" stroke-linejoin="round"/><path d="M50 4l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#9cd4f5"/><path d="M50 42l2.500 6.500 6.500 2.500-6.500 2.500-2.500 6.500-2.500-6.500-6.500-2.500 6.500-2.500z" fill="#ff9ec8"/>'),

    'buddy:none': salon(none),
    'buddy:snowman': salon(c(32, 46, 16, '#fff', 'stroke="#aeb8cc" stroke-width="2"') + c(32, 24, 12, '#fff', 'stroke="#aeb8cc" stroke-width="2"') + r(23, 4, 18, 12, HAIR, 2) + r(18, 13, 28, 4, HAIR, 2) + c(27, 22, 2, HAIR) + c(37, 22, 2, HAIR) + p('M31 26l13 3-12 3z', '#ff9a2f') + l('M21 34q11 6 22 0', '#e2404f', 5)),
    'buddy:penguin': salon(p('M32 5c13 0 19 14 19 30s-7 23-19 23-19-7-19-23S19 5 32 5z', HAIR, SHINE) + `<ellipse cx="32" cy="40" rx="12" ry="16" fill="#fff"/>` + c(25, 20, 5, '#fff') + c(39, 20, 5, '#fff') + c(25, 21, 2.5, HAIR) + c(39, 21, 2.5, HAIR) + p('M25 27h14l-7 8z', '#ff9a2f') + p('M16 55h13v6H16zM35 55h13v6H35z', '#ff9a2f')),
    'buddy:duck': salon(p('M10 36c3 0 8 4 14 3-6-6-8-28 12-30 16 0 20 20 9 26 12 2 14 7 13 12-3 16-46 16-48-11z', '#ffd84a', '#b8860b') + c(39, 20, 3, HAIR) + p('M48 22q14-1 11 6-5 4-13 1z', '#ff9a2f') + l('M24 46q9 6 18-1', '#e0a619', 3)),

    'tool:random': salon('<g transform="rotate(-12 32 32)"><rect x="11" y="11" width="42" height="42" rx="10" fill="#fff5df" stroke="#b48cff" stroke-width="4"/><circle cx="22" cy="22" r="4.500" fill="#ff5c7a"/><circle cx="42" cy="22" r="4.500" fill="#5ab8f0"/><circle cx="32" cy="32" r="4.500" fill="#f2ae1c"/><circle cx="22" cy="42" r="4.500" fill="#72d6a0"/><circle cx="42" cy="42" r="4.500" fill="#b48cff"/></g>'),
    'tool:blow': salon('<path d="M26 34l5 22c1 4 11 3 10-2l-3-22z" fill="#d9577f" stroke="#8c2f52" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 14l24-4c10-1 16 6 16 13s-7 14-16 13l-24-4z" fill="#ff7eb6" stroke="#8c2f52" stroke-width="2.5" stroke-linejoin="round"/><rect x="13" y="13" width="9" height="20" rx="2" fill="#e8edf5" stroke="#8b96ab" stroke-width="2"/><circle cx="44" cy="23" r="6" fill="#fff5df"/><path d="M9 16H3M9 23H2M9 30H3" stroke="#9cd4f5" stroke-width="3" stroke-linecap="round"/>'),
    'tool:cut': salon('<path d="M20 40L50 8c3 6 0 14-6 19L28 44z" fill="#e8edf5" stroke="#8b96ab" stroke-width="2" stroke-linejoin="round"/><path d="M44 40L14 8c-3 6 0 14 6 19l16 17z" fill="#c9d2e0" stroke="#8b96ab" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="49" r="8" stroke="#ff7eb6" stroke-width="6"/><circle cx="48" cy="49" r="8" stroke="#ff7eb6" stroke-width="6"/><circle cx="32" cy="32" r="3" fill="#f4c97a"/>'),
    'tool:wash': salon(bubble(25, 36, 17) + bubble(46, 22, 11) + bubble(47, 49, 8) + twinkle(16, 12, 8, '#fff')),
    'tool:shine': salon('<path d="M28 6l6 19 19 7-19 7-6 19-6-19-19-7 19-7z" fill="#ffd24a" stroke="#c98c0e" stroke-width="2" stroke-linejoin="round"/><path d="M50 4l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#9cd4f5"/><path d="M50 42l2.500 6.500 6.500 2.500-6.500 2.500-2.500 6.500-2.500-6.500-6.500-2.500 6.500-2.500z" fill="#ff9ec8"/>'),
    'tool:undo': salon(l('M14 26h25a14 14 0 0 1 0 28H24', '#9cd4f5', 8) + p('M24 10L6 26l18 16z', '#9cd4f5')),
    'tool:reset': salon(l('M52 33a20 20 0 1 1-7-15', '#72d6a0', 8) + p('M38 4l18 14-20 8z', '#72d6a0')),
    'tool:rate': salon(p('M20 40L12 60l12-4 5 9 8-22zM44 40l8 20-12-4-5 9-8-22z', '#e2404f') + c(32, 26, 21, '#ffd24a', 'stroke="#a8730f" stroke-width="2.5"') + `<g transform="translate(16 9) scale(.5)">${star('#fff5df')}</g>`),

    'pose:wink': salon('<circle cx="32" cy="32" r="27" fill="#ffd9a8" stroke="#b9774a" stroke-width="2.5"/><circle cx="22" cy="27" r="4.500" fill="#2a1d19"/><circle cx="23.500" cy="25.500" r="1.500" fill="#fff"/><path d="M37 28c3-4 8-4 11 0" stroke="#2a1d19" stroke-width="3.500" stroke-linecap="round"/><path d="M21 40c5 10 17 10 22 0z" fill="#a8324a"/><circle cx="14" cy="38" r="4.500" fill="#ff9aa8"/><circle cx="50" cy="38" r="4.500" fill="#ff9aa8"/>'),
    'pose:flip': salon('<path d="M12 56C6 36 14 10 36 8c14-1 23 9 22 20-6-8-15-9-21-5 10 1 18 9 17 20-4-7-11-10-18-8-10 3-13 12-24 21z" fill="#252a3c" stroke="#6b7599" stroke-width="2" stroke-linejoin="round"/><path d="M19 37c1-11 8-19 19-20" stroke="#6b7599" stroke-width="3" stroke-linecap="round"/><path d="M52 46l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd24a"/>'),
    'pose:spin': salon('<path d="M32 16a5 5 0 1 0 .1 0zM26 29h12l12 24c-10 6-26 6-36 0z" fill="#ff7eb6" stroke="#8c2f52" stroke-width="2.500" stroke-linejoin="round"/><path d="M11 27C5 33 5 39 11 44M53 27c6 6 6 12 0 17" stroke="#9cd4f5" stroke-width="4" stroke-linecap="round"/><path d="M6 43h7v-7M58 28h-7v7" stroke="#9cd4f5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
    'pose:shy': salon('<circle cx="32" cy="32" r="27" fill="#ffd9a8" stroke="#b9774a" stroke-width="2.5"/><path d="M18 26c3 4 7 4 10 0M36 26c3 4 7 4 10 0" stroke="#2a1d19" stroke-width="3" stroke-linecap="round"/><ellipse cx="17" cy="37" rx="7" ry="4.500" fill="#ff8496"/><ellipse cx="47" cy="37" rx="7" ry="4.500" fill="#ff8496"/><path d="M28 43c2 2 6 2 8 0" stroke="#a8324a" stroke-width="3" stroke-linecap="round"/>'),
    'pose:dance': salon(l('M22 46V14l28-7v32', '#b48cff', 6) + `<ellipse cx="15" cy="47" rx="10" ry="8" fill="#ff7eb6"/><ellipse cx="43" cy="40" rx="10" ry="8" fill="#5ab8f0"/>` + twinkle(55, 54, 8, '#ffd24a')),
    'pose:jump': salon(c(38, 12, 7, '#ffd9a8') + l('M34 22l-7 15M33 25L18 18M33 25l17-4M27 37l-13 6M27 37l12 6-2 12', '#ff7eb6', 6) + l('M7 56h14M46 57h12', '#9cd4f5', 3)),
    'pose:wave': salon(p('M20 58c-6-6-13-18-13-22 3-4 7-1 11 5V15c0-6 8-6 8 0v14-21c0-6 8-6 8 0v21-18c0-6 8-6 8 0v20-12c0-6 8-6 8 0v23c0 11-7 19-18 19-6 0-9-1-12-3z', '#ffd9a8', '#b9774a') + l('M52 6q7 4 8 12', '#9cd4f5', 3)),
    'pose:heart': salon(heart('#ff7eb6', '#a82850') + l('M17 23q1-6 7-6', '#ffe0ec', 4) + twinkle(52, 48, 9, '#ffd24a')),

    'frame:xmas': salon(tree),
    'frame:hearts': salon(heart()),
    'frame:gold': salon('<path d="M7 20l13 11 12-21 12 21 13-11-6 30H13z" fill="#ffd24a" stroke="#a8730f" stroke-width="2.5" stroke-linejoin="round"/><rect x="12" y="48" width="40" height="9" rx="3" fill="#f2ae1c" stroke="#a8730f" stroke-width="2.5"/><circle cx="32" cy="36" r="5" fill="#ff5c7a"/><circle cx="19" cy="40" r="3" fill="#5ab8f0"/><circle cx="45" cy="40" r="3" fill="#5ab8f0"/><circle cx="7" cy="19" r="3.5" fill="#fff5df"/><circle cx="32" cy="9" r="3.5" fill="#fff5df"/><circle cx="57" cy="19" r="3.5" fill="#fff5df"/>'),
    'frame:jungle': salon(banana),
    'frame:rate': salon(star())
  };

  window.STH = window.STH || {};
  // falls back to whatever was there before if a name is missing
  window.STH.salonIcon = (name, fallback = '') => ICONS[name] || fallback;
  document.querySelectorAll('[data-salon-icon]').forEach((el) => {
    el.innerHTML = window.STH.salonIcon(el.getAttribute('data-salon-icon'), el.innerHTML);
  });
})();
