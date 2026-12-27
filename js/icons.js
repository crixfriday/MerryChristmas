/* ==========================================
   CUSTOM LUXURY SVG ICON & PROP SYSTEM
   ========================================== */
window.STH = window.STH || {};

window.STH.icons = (function () {
  const UI_OPEN = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const PROP_OPEN = '<svg class="prop-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">';

  const MAP = {
    menu: `${UI_OPEN}<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>`,
    arrowLeft: `${UI_OPEN}<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    arrowRight: `${UI_OPEN}<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    close: `${UI_OPEN}<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    refresh: `${UI_OPEN}<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
    soundOn: `${UI_OPEN}<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`,
    soundOff: `${UI_OPEN}<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    sparkles: `${UI_OPEN}<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>`,
    pause: `${UI_OPEN}<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    gift: `${UI_OPEN}<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8"/><path d="M16.5 8a2.5 2.5 0 0 0 0-5C14 3 12 8 12 8"/></svg>`,
    palette: `${UI_OPEN}<circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4c3 0 5.6-2.4 5.6-5.4C23 5.5 18 2 12 2z"/></svg>`,
    type: `${UI_OPEN}<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
    cube: `${UI_OPEN}<path d="M12 2l8.5 5v10L12 22l-8.5-5V7L12 2z"/><polyline points="3.5 7 12 12 20.5 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>`,
    zap: `${UI_OPEN}<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    gamepad: `${UI_OPEN}<rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
    tree: `${UI_OPEN}<polygon points="12 3 5 12 9 12 4 19 20 19 15 12 19 12 12 3"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
    lamp: `${UI_OPEN}<path d="M9 5h6l1 7H8l1-7z"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="12" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>`,
    snowman: `${UI_OPEN}<circle cx="12" cy="7.5" r="3.2"/><circle cx="12" cy="15.8" r="5"/><line x1="8.5" y1="11" x2="15.5" y2="11"/></svg>`,
    card: `${UI_OPEN}<rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    rotate: `${UI_OPEN}<path d="M21 12a9 9 0 0 1-15.5 6.3"/><path d="M3 12a9 9 0 0 1 15.5-6.3"/><polyline points="17 2 19 6 15 6"/><polyline points="7 22 5 18 9 18"/></svg>`,
    scissors: `${UI_OPEN}<circle cx="6" cy="6" r="2.8"/><circle cx="6" cy="18" r="2.8"/><line x1="20" y1="4" x2="8.2" y2="15.8"/><line x1="14.5" y1="14.5" x2="20" y2="20"/><line x1="8.2" y1="8.2" x2="12" y2="12"/></svg>`,
    wind: `${UI_OPEN}<path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/><path d="M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2"/></svg>`,
    dice: `${UI_OPEN}<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/></svg>`,
    crown: `${UI_OPEN}<path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/></svg>`,
    camera: `${UI_OPEN}<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    edit: `${UI_OPEN}<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>`,
    smile: `${UI_OPEN}<circle cx="12" cy="12" r="9.5"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><path d="M13.8 10.2c.6-.7 1.8-.7 2.4 0"/></svg>`,
    heart: `${UI_OPEN}<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    hairClassic: `${UI_OPEN}<path d="M6 19c-1.5-2-2-6-1.5-9.5C5 5.5 8 3 12 3s7 2.5 7.5 6.5C20 13 19.5 17 18 19"/><path d="M8.5 19c-.8-2-.5-6.5.5-9.5L12 6.5l3 3c1 3 1.3 7.5.5 9.5"/></svg>`,
    hairBob: `${UI_OPEN}<path d="M5 15c-.8-6.5 2.5-11 7-11s7.8 4.5 7 11c-.3 1.6-2 2.5-3.5 2h-7C7 17.5 5.3 16.6 5 15z"/><path d="M9 12c1.5-.8 4.5-.8 6 0"/></svg>`,
    hairBuns: `${UI_OPEN}<circle cx="6.2" cy="6.5" r="3"/><circle cx="17.8" cy="6.5" r="3"/><path d="M6.5 14a5.5 5.5 0 0 1 11 0v4.5H6.5V14z"/></svg>`,
    hairWavy: `${UI_OPEN}<path d="M5 20c1-2.5-.5-4.5.5-7s-1-4.5 1-7C8 4 10 3 12 3s4 1 5.5 3c2 2.5 0 4.5 1 7s-.5 4.5.5 7"/><path d="M9 10c1-2 5-2 6 0"/></svg>`,
    hairWild: `${UI_OPEN}<path d="M4 13l3-3-2-4 4.5 1.5L12 3l2.5 4.5L19 6l-2 4 3 3-3.5 2 1 4-5.5-2-5.5 2 1-4L4 13z"/></svg>`,
    shower: `${UI_OPEN}<path d="M4 4h4a5 5 0 0 1 5 5v1"/><path d="M8 10h10a1 1 0 0 1 0 2H8a1 1 0 0 1 0-2z"/><line x1="9" y1="15.5" x2="8.5" y2="18"/><line x1="13" y1="15.5" x2="13" y2="19.5"/><line x1="17" y1="15.5" x2="17.5" y2="18"/></svg>`,
    bubbles: `${UI_OPEN}<circle cx="9.5" cy="14.5" r="5"/><circle cx="17" cy="8" r="3.2"/><circle cx="17.5" cy="16.5" r="1.8"/></svg>`,
    duck: `${UI_OPEN}<path d="M6 15.5C6 12.5 8.5 11 11 11h3.5c2.2 0 4.5 1.5 4.5 4.2 0 2.5-2 3.8-5 3.8H9.5C7 19 6 17.5 6 15.5z"/><circle cx="10.2" cy="8" r="2.8"/><path d="M7.5 8.2L5 9l2.6.8"/></svg>`,
    door: `${UI_OPEN}<rect x="5" y="3" width="14" height="18" rx="1.5"/><circle cx="15.5" cy="12" r="1" fill="currentColor"/></svg>`,
    towel: `${UI_OPEN}<line x1="3" y1="6" x2="21" y2="6"/><path d="M6 6v13a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V6"/><line x1="6" y1="16" x2="18" y2="16"/></svg>`,
    alert: `${UI_OPEN}<path d="M10.3 3.8L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="16.5" r=".7" fill="currentColor"/></svg>`,
    musicNotes: `${UI_OPEN}<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    moon: `${UI_OPEN}<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
    alarm: `${UI_OPEN}<circle cx="12" cy="13" r="7.5"/><polyline points="12 9.5 12 13 14.5 14.5"/><path d="M5 3L2 6"/><path d="M22 6l-3-3"/><line x1="6.5" y1="19" x2="5" y2="21"/><line x1="17.5" y1="19" x2="19" y2="21"/></svg>`,
    pillow: `${UI_OPEN}<path d="M4 9c0-2 2-3.5 8-3.5s8 1.5 8 3.5c1 2 1 4 0 6 0 2-2 3.5-8 3.5s-8-1.5-8-3.5c-1-2-1-4 0-6z"/><path d="M7.5 12c2.5 1 6.5 1 9 0"/></svg>`,
    blanket: `${UI_OPEN}<path d="M3 16V9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7"/><path d="M3 14h18"/><path d="M6 11h12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    sun: `${UI_OPEN}<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.9" y1="19.1" x2="7.1" y2="16.9"/><line x1="16.9" y1="7.1" x2="19.1" y2="4.9"/></svg>`,
    sunset: `${UI_OPEN}<path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.2" y1="10.2" x2="5.6" y2="11.6"/><line x1="18.4" y1="11.6" x2="19.8" y2="10.2"/><line x1="2" y1="18" x2="22" y2="18"/><line x1="6" y1="21" x2="18" y2="21"/></svg>`,
    snowflake: `${UI_OPEN}<line x1="12" y1="2" x2="12" y2="22"/><line x1="3.3" y1="7" x2="20.7" y2="17"/><line x1="20.7" y1="7" x2="3.3" y2="17"/><polyline points="9.5 4.5 12 7 14.5 4.5"/><polyline points="9.5 19.5 12 17 14.5 19.5"/></svg>`,
    mug: `${UI_OPEN}<path d="M17 8h1.5a3.5 3.5 0 0 1 0 7H17"/><path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z"/><line x1="8" y1="2" x2="8" y2="5"/><line x1="12" y1="2" x2="12" y2="5"/></svg>`,
    train: `${UI_OPEN}<rect x="4" y="4" width="16" height="13" rx="3"/><line x1="4" y1="11" x2="20" y2="11"/><circle cx="8.5" cy="14" r="1" fill="currentColor"/><circle cx="15.5" cy="14" r="1" fill="currentColor"/><line x1="8" y1="17" x2="6" y2="21"/><line x1="16" y1="17" x2="18" y2="21"/></svg>`,
    bag: `${UI_OPEN}<path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
    receipt: `${UI_OPEN}<path d="M5 3v18l2.5-1.5L10 21l2-1.5L14 21l2.5-1.5L19 21V3H5z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>`,
    wallet: `${UI_OPEN}<path d="M3 7a2 2 0 0 1 2-2h14v14H5a2 2 0 0 1-2-2V7z"/><path d="M15 11h6v4h-6a2 2 0 0 1 0-4z"/></svg>`,
    diamond: `${UI_OPEN}<polygon points="6 4 18 4 22 9 12 20 2 9 6 4"/><line x1="2" y1="9" x2="22" y2="9"/><polyline points="12 20 8.5 9 12 4 15.5 9 12 20"/></svg>`,
    boot: `${UI_OPEN}<path d="M7 4h6v9l5 2a2 2 0 0 1 1 1.7V20H6V5a1 1 0 0 1 1-1z"/><line x1="6" y1="17" x2="19" y2="17"/></svg>`,
    hanger: `${UI_OPEN}<path d="M12 6a2 2 0 1 0-2-2"/><path d="M12 6v2l8.5 5.5A1.5 1.5 0 0 1 19.7 16H4.3a1.5 1.5 0 0 1-.8-2.5L12 8"/></svg>`,
    tag: `${UI_OPEN}<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/></svg>`,
    flame: `${UI_OPEN}<path d="M12 22c4 0 7-3 7-7 0-4.5-3.5-7.5-5-11-.5 2.5-2 4-3.5 4C9.5 6 8.5 4.5 9 2.5 6 5.5 5 10 5 15c0 4 3 7 7 7z"/></svg>`,
    book: `${UI_OPEN}<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 0 2 19.5v-14z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5.5a2.5 2.5 0 0 1 2.5 2.5v-14z"/></svg>`,
    mail: `${UI_OPEN}<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>`,
    star: `${UI_OPEN}<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`,
    globe: `${UI_OPEN}<circle cx="12" cy="11" r="7.5"/><path d="M7 20.5h10"/><path d="M9 18.5l-1 2h8l-1-2"/><circle cx="9.5" cy="9.5" r=".7" fill="currentColor"/><circle cx="14.5" cy="8.5" r=".7" fill="currentColor"/><circle cx="12.5" cy="12" r=".7" fill="currentColor"/></svg>`,
    // Chapter 8 Grand Finale Icons
    firework: `${UI_OPEN}<line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="7.8" y2="7.8"/><line x1="16.2" y1="16.2" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="16.2" y2="7.8"/><line x1="7.8" y1="16.2" x2="4.9" y2="19.1"/><circle cx="12" cy="12" r="2.2"/></svg>`,
    lantern: `${UI_OPEN}<path d="M7 7c0-2.5 2.2-4 5-4s5 1.5 5 4l-1.5 11h-7L7 7z"/><line x1="8.5" y1="18" x2="15.5" y2="18"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`,
    trophy: `${UI_OPEN}<path d="M6 4h12v5a6 6 0 0 1-12 0V4z"/><path d="M6 6H3.5a1.5 1.5 0 0 0-1.5 1.5V9a3 3 0 0 0 3 3h1"/><path d="M18 6h2.5A1.5 1.5 0 0 1 22 7.5V9a3 3 0 0 1-3 3h-1"/><line x1="12" y1="15" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/></svg>`,

    banana: `${PROP_OPEN}
      <path d="M43 14c1 9-3 17-10 22-6 4-13 6-21 5-6-.5-8.5 6-4.5 10.5C14 59 27 62 39 57c14-6 21-20 19-33-.5-4-2-8-5-11z" fill="#FFD83D" stroke="#8A5A0C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M10 50c10 8 25 8 35 0 8-6 12-15 12-24 3 13-3 25-16 31-12 5-24 2-31-7z" fill="#F2AE1C"/>
      <path d="M48 20c2 13-5 25-17 29-5 1.700-10 2-15 1" stroke="#C98C0E" stroke-width="2" stroke-linecap="round"/>
      <path d="M45 22c-1 8-6 14-12 18" stroke="#FFF6B8" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M43 15l1-10c2-1.500 5-1.500 7 0l2 8c-3 2.500-7 3-10 2z" fill="#9BAA2F" stroke="#6B4423" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M7.500 43c-3 1-3.500 5-1.500 7.500l4-2z" fill="#6B4423" stroke="#6B4423" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,

    monkeyBadge: `${PROP_OPEN}
      <circle cx="14" cy="30" r="8" fill="#8C5636"/><circle cx="14" cy="30" r="4.8" fill="#F4C7A6"/>
      <circle cx="50" cy="30" r="8" fill="#8C5636"/><circle cx="50" cy="30" r="4.8" fill="#F4C7A6"/>
      <circle cx="32" cy="32" r="20" fill="#7A482C"/>
      <path d="M16 25c0-10 8-15 16-15s16 5 16 15c-4-4-11-6-16-6s-12 2-16 6z" fill="#2A1D19"/>
      <ellipse cx="32" cy="37" rx="14" ry="11" fill="#F4C7A6"/>
      <circle cx="24.5" cy="31" r="6.5" fill="#171923" fill-opacity=".16" stroke="#171923" stroke-width="2.6"/>
      <circle cx="39.5" cy="31" r="6.5" fill="#171923" fill-opacity=".16" stroke="#171923" stroke-width="2.6"/>
      <line x1="31" y1="31" x2="33" y2="31" stroke="#171923" stroke-width="2.6"/>
      <circle cx="24.5" cy="31" r="2.6" fill="#21120B"/><circle cx="25.5" cy="30" r=".9" fill="#FFF"/>
      <circle cx="39.5" cy="31" r="2.6" fill="#21120B"/><circle cx="40.5" cy="30" r=".9" fill="#FFF"/>
      <path d="M27.5 41c2 2.2 7 2.2 9 0" stroke="#7A3E30" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    propGift: `${PROP_OPEN}
      <rect x="11" y="25" width="42" height="31" rx="5" fill="#D94545" stroke="#8C1F1F" stroke-width="2"/>
      <rect x="8" y="19" width="48" height="10" rx="3" fill="#E85A5A" stroke="#8C1F1F" stroke-width="2"/>
      <rect x="27" y="19" width="10" height="37" fill="#F4C97A"/>
      <rect x="11" y="36" width="42" height="8" fill="#F4C97A"/>
      <path d="M32 19c-4-9-15-10-14-2 1 5 9 2 14 2z" fill="#FFD97D" stroke="#B57E22" stroke-width="1.8"/>
      <path d="M32 19c4-9 15-10 14-2-1 5-9 2-14 2z" fill="#FFD97D" stroke="#B57E22" stroke-width="1.8"/>
      <circle cx="32" cy="19" r="3.5" fill="#FFF2C2"/>
    </svg>`,

    propTree: `${PROP_OPEN}
      <rect x="27" y="48" width="10" height="11" rx="2" fill="#6E4427"/>
      <polygon points="32,12 12,35 52,35" fill="#216346"/>
      <polygon points="32,21 9,45 55,45" fill="#1B523A"/>
      <polygon points="32,30 7,52 57,52" fill="#15422E"/>
      <polygon points="32,4 34.4,9.2 40,9.8 35.8,13.6 37,19 32,16.2 27,19 28.2,13.6 24,9.8 29.6,9.2" fill="#FFD966"/>
      <circle cx="25" cy="30" r="3" fill="#FF6B6B"/>
      <circle cx="39" cy="36" r="3" fill="#6BB9E8"/>
      <circle cx="23" cy="45" r="3.2" fill="#FFD966"/>
      <circle cx="42" cy="46" r="3" fill="#FF85B3"/>
      <circle cx="32" cy="41" r="2.6" fill="#EAF4F4"/>
    </svg>`,

    propLamp: `${PROP_OPEN}
      <circle cx="32" cy="20" r="15" fill="#FFD97D" fill-opacity=".22"/>
      <rect x="29" y="28" width="6" height="29" rx="2" fill="#343D4B"/>
      <rect x="22" y="54" width="20" height="5" rx="2.5" fill="#252C38"/>
      <path d="M23 13h18l-2 15H25l-2-15z" fill="#FFE699" stroke="#2D3542" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M21 13l11-7 11 7H21z" fill="#2D3542"/>
      <line x1="32" y1="13" x2="32" y2="28" stroke="#D99B38" stroke-width="1.8"/>
    </svg>`,

    propSnowman: `${PROP_OPEN}
      <circle cx="32" cy="44" r="14" fill="#EAF4F4" stroke="#9AC6DE" stroke-width="2"/>
      <circle cx="32" cy="24" r="10" fill="#F5FCFC" stroke="#9AC6DE" stroke-width="2"/>
      <rect x="23" y="13" width="18" height="3" rx="1.5" fill="#262C36"/>
      <rect x="26" y="5" width="12" height="9" rx="1.5" fill="#262C36"/>
      <rect x="26" y="11" width="12" height="2.4" fill="#D94545"/>
      <path d="M23 32h18v4.5H23z" fill="#6BB9E8"/>
      <path d="M36 34l4 8-4 1-3-8z" fill="#4799CC"/>
      <circle cx="29" cy="22" r="1.6" fill="#1F242D"/>
      <circle cx="35" cy="22" r="1.6" fill="#1F242D"/>
      <polygon points="32,24 41,26 32,28" fill="#F2852C"/>
      <circle cx="32" cy="42" r="1.8" fill="#262C36"/>
      <circle cx="32" cy="48" r="1.8" fill="#262C36"/>
    </svg>`,

    propDuck: `${PROP_OPEN}
      <path d="M13 39c0-8 7-13 17-13h12c7 0 11 4.5 11 11.5 0 7.5-6 12.5-15 12.5H25c-8 0-12-4.5-12-11z" fill="#FFD43B" stroke="#C98A00" stroke-width="2"/>
      <circle cx="26" cy="21" r="10.5" fill="#FFE052" stroke="#C98A00" stroke-width="2"/>
      <path d="M16 21l-8 2.5c-1.2.4-1.2 2.4 0 2.8l8.5 1.7" fill="#FF7B29" stroke="#B84B00" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="23.5" cy="19.5" r="2.2" fill="#1A1410"/>
      <circle cx="24.2" cy="18.7" r=".8" fill="#FFFFFF"/>
      <path d="M29 36c5-2 12-1 15 3.5-4 4-11 4.5-15-3.5z" fill="#F5B800"/>
    </svg>`,

    propAlarm: `${PROP_OPEN}
      <circle cx="17" cy="17" r="8" fill="#F4C97A" stroke="#A6741D" stroke-width="2"/>
      <circle cx="47" cy="17" r="8" fill="#F4C97A" stroke="#A6741D" stroke-width="2"/>
      <line x1="17" y1="53" x2="22" y2="46" stroke="#F4C97A" stroke-width="4" stroke-linecap="round"/>
      <line x1="47" y1="53" x2="42" y2="46" stroke="#F4C97A" stroke-width="4" stroke-linecap="round"/>
      <circle cx="32" cy="34" r="19" fill="#D94545" stroke="#8C1F1F" stroke-width="2.4"/>
      <circle cx="32" cy="34" r="14.2" fill="#FFF8EB"/>
      <line x1="32" y1="34" x2="32" y2="24" stroke="#1E222B" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="32" y1="34" x2="40" y2="37" stroke="#D94545" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="32" cy="34" r="2.2" fill="#1E222B"/>
    </svg>`,

    sweat: `${PROP_OPEN}
      <path d="M32 8C32 8 15 29 15 41a17 17 0 0 0 34 0C49 29 32 8 32 8z" fill="#7FD3FF" stroke="#FFFFFF" stroke-width="3"/>
      <path d="M24 38c0 5 3 8 6 9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    starBurst: `${PROP_OPEN}
      <polygon points="32,4 39,23 59,25 43,38 48,58 32,46 16,58 21,38 5,25 25,23" fill="#FFD966" stroke="#FFF8EB" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`
  };

  function get(name) {
    return MAP[name] || '';
  }

  function hydrate(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      const svg = MAP[name];
      if (svg) el.innerHTML = svg;
    });
  }

  hydrate();

  return { get, hydrate };
})();