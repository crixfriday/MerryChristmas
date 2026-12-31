/* ==========================================================
   MONKEY CRUSH — Lush Stereo Orchestral Web Audio Engine (v5)
   Fixes:
     - Never resets nextNoteTime on moves/taps (zero stutter/restart!)
     - Reliable auto-resume + Promise .then() start on first gesture
       so music plays immediately on fast navigation with zero toggling
     - Smooth setTargetAtTime on delay/gains (no zipper clicks)
     - 25ms tick / 0.28s lookahead for rock-solid cascade playback
   Enhancements:
     - StereoPannerNode spatial mix (L/R harp, spread harmony, wide bells)
     - Warm low-shelf body EQ + Concert Hall Convolver + Echo Send
     - Subtle breathy vibrato on flute & aurora leads
     - Alternating Phrase-B octave sparkle chimes on even loops
     - SFX for Daily Spin Wheel, Coins, Rewards & Character Quips
   ========================================================== */
window.STHMatchAudio = (function () {
  let ctx = null;
  let masterComp = null;
  let sfxGain = null;
  let sfxReverbSend = null;
  let musicGain = null;
  let musicFilter = null;
  let musicWarmEq = null;
  let reverbNode = null;
  let reverbGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let delayGain = null;
  let hasStereoPan = false;
  let resumePending = false;
  let gestureBound = false;

  // Debug telemetry for verifying zero clock glitches during gameplay
  let debugResetCount = 0;
  let debugScheduledCount = 0;

  let enabled = true;
  let musicEnabled = true;
  try {
    const saved = localStorage.getItem('sth_mc_sound');
    if (saved === '0') enabled = false;
    const savedM = localStorage.getItem('sth_mc_music');
    if (savedM === '0') musicEnabled = false;
  } catch (_) {}

  const SCALE = [
    523.25, 587.33, 659.25, 783.99, 880.0,
    1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0
  ];

  const NOTE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4,
    F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9,
    'A#': 10, Bb: 10, B: 11
  };

  function hz(note) {
    if (!note || note === '.') return 0;
    const m = /^([A-G][#b]?)(-?\d)$/.exec(note);
    if (!m) return 0;
    const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_MAP[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function buildReverbBuffer(ac, seconds = 2.2, decay = 2.6) {
    const rate = ac.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ac.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const white = (Math.random() * 2 - 1) * env;
        lp = lp * 0.56 + white * 0.44;
        data[i] = lp * (i < rate * 0.018 ? i / (rate * 0.018) : 1);
      }
    }
    return buf;
  }

  const TRACK_ORDER = [
    'title', 'world0', 'nutcracker', 'world1', 'korobeiniki',
    'world2', 'wewish', 'world3', 'spring', 'world4',
    'bluedanube', 'world5', 'joy', 'world6', 'minuet',
    'world7', 'hungarian', 'world8', 'brahms', 'silent',
    'world9'
  ];

  const TRACKS = {
    title: {
      title: 'Dance of the Sugar Plum Fairy',
      composer: 'Tchaikovsky',
      bpm: 112,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'flute',
      arpVoice: 'harp',
      // 8 bars in E minor (classic music-box celesta motif)
      chords: [
        ['E3', 'G3', 'B3', 'E4'], ['E3', 'G3', 'B3', 'D#4'],
        ['E3', 'G3', 'C4', 'E4'], ['F#3', 'A3', 'C4', 'E4'],
        ['G3', 'B3', 'D4', 'G4'], ['B2', 'D#3', 'F#3', 'A3'],
        ['C3', 'E3', 'G3', 'B3'], ['B2', 'E3', 'G3', 'B3']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
      bassRoots: ['E2', 'E2', 'C2', 'F#2', 'G2', 'B1', 'C2', 'E2'],
      lead: [
        'G5', 'E5', 'G5', '.', 'F#5', '.', 'D#5', '.',
        'E5', '.', 'D5', 'D5', 'D5', '.', 'C#5', 'C#5',
        'C5', 'E5', 'C5', 'G5', 'F#5', '.', 'E5', '.',
        'F#5', 'A5', 'F#5', 'E5', 'D#5', '.', 'B4', '.',
        'G5', 'B5', 'G5', 'E6', 'D#6', '.', 'B5', '.',
        'C6', 'B5', 'A5', 'G5', 'F#5', '.', 'D#5', '.',
        'E5', 'G5', 'B5', 'A5', 'G5', 'F#5', 'E5', 'D#5',
        'E5', '.', 'B4', '.', 'E5', '.', '.', '.'
      ],
      harmony: [
        'B4', '.', 'E5', '.', 'D#5', '.', 'B4', '.',
        'B4', '.', 'B4', '.', 'A#4', '.', 'A4', '.',
        'G4', '.', 'C5', '.', 'B4', '.', 'G4', '.',
        'C5', '.', 'C5', '.', 'B4', '.', 'F#4', '.',
        'B4', '.', 'E5', '.', 'F#5', '.', 'D#5', '.',
        'E5', '.', 'C5', '.', 'B4', '.', 'F#4', '.',
        'G4', '.', 'E5', '.', 'B4', '.', 'B4', '.',
        'G4', '.', 'E4', '.', 'B4', '.', '.', '.'
      ],
      perc: [0, 3, 0, 3, 0, 3, 4, 0, 0, 3, 0, 3, 2, 0, 4, 0]
    },
    world0: { // Banana Jungle — Ode to Joy
      title: 'Ode to Joy',
      composer: 'Beethoven',
      bpm: 118,
      stepsPerBar: 8,
      swing: 0.04,
      leadVoice: 'steel',
      harmVoice: 'marimba',
      arpVoice: 'kalimba',
      // 8 bars (full iconic A + A' phrase in C major)
      chords: [
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4']
      ],
      arpPattern: [0, 2, 1, 3, 0, 2, 3, 1],
      bassRoots: ['C3', 'G2', 'C3', 'G2', 'C3', 'F2', 'C3', 'G2'],
      lead: [
        'E5', '.', 'E5', '.', 'F5', '.', 'G5', '.',
        'G5', '.', 'F5', '.', 'E5', '.', 'D5', '.',
        'C5', '.', 'C5', '.', 'D5', '.', 'E5', '.',
        'E5', '.', '.', 'D5', 'D5', '.', '.', '.',
        'E5', '.', 'E5', '.', 'F5', '.', 'G5', '.',
        'G5', '.', 'F5', '.', 'E5', '.', 'D5', '.',
        'C5', '.', 'C5', '.', 'D5', '.', 'E5', '.',
        'D5', '.', '.', 'C5', 'C5', '.', '.', '.'
      ],
      harmony: [
        'C5', '.', 'C5', '.', 'D5', '.', 'E5', '.',
        'D5', '.', 'D5', '.', 'C5', '.', 'B4', '.',
        'G4', '.', 'G4', '.', 'B4', '.', 'C5', '.',
        'C5', '.', '.', 'B4', 'B4', '.', '.', '.',
        'C5', '.', 'C5', '.', 'D5', '.', 'E5', '.',
        'E5', '.', 'D5', '.', 'C5', '.', 'A4', '.',
        'G4', '.', 'G4', '.', 'B4', '.', 'C5', '.',
        'B4', '.', '.', 'G4', 'G4', '.', '.', '.'
      ],
      perc: [1, 0, 4, 2, 1, 4, 2, 0, 1, 2, 4, 2, 1, 4, 4, 2]
    },
    world1: { // Treehouse Village — Deck the Halls
      title: 'Deck the Halls',
      composer: 'Traditional',
      bpm: 120,
      stepsPerBar: 8,
      swing: 0.06,
      leadVoice: 'marimba',
      harmVoice: 'celesta',
      arpVoice: 'harp',
      // 8 bars in F major (fa la la la la!)
      chords: [
        ['F3', 'A3', 'C4', 'F4'], ['Bb3', 'D4', 'F4', 'Bb4'],
        ['F3', 'A3', 'C4', 'F4'], ['C4', 'E4', 'G4', 'C5'],
        ['F3', 'A3', 'C4', 'F4'], ['D3', 'F3', 'A3', 'D4'],
        ['G3', 'Bb3', 'D4', 'F4'], ['C4', 'E4', 'G4', 'C5']
      ],
      arpPattern: [0, 1, 3, 2, 1, 2, 3, 1],
      bassRoots: ['F2', 'Bb2', 'F2', 'C3', 'F2', 'D2', 'G2', 'C3'],
      lead: [
        'C6', '.', '.', 'Bb5', 'A5', '.', 'G5', '.',
        'F5', '.', 'G5', '.', 'A5', '.', 'F5', '.',
        'G5', 'A5', 'Bb5', 'G5', 'A5', '.', '.', 'G5',
        'F5', '.', 'E5', '.', 'F5', '.', '.', '.',
        'C6', '.', '.', 'Bb5', 'A5', '.', 'G5', '.',
        'F5', '.', 'G5', '.', 'A5', '.', 'F5', '.',
        'G5', 'A5', 'Bb5', 'G5', 'A5', '.', '.', 'G5',
        'F5', '.', 'E5', '.', 'F5', '.', '.', '.'
      ],
      harmony: [
        'A5', '.', '.', 'G5', 'F5', '.', 'E5', '.',
        'D5', '.', 'D5', '.', 'F5', '.', 'D5', '.',
        'C5', '.', 'D5', '.', 'F5', '.', 'E5', '.',
        'C5', '.', 'C5', '.', 'A4', '.', '.', '.',
        'A5', '.', '.', 'G5', 'F5', '.', 'E5', '.',
        'D5', '.', 'E5', '.', 'F5', '.', 'D5', '.',
        'D5', '.', 'D5', '.', 'C5', '.', 'E5', '.',
        'C5', '.', 'C5', '.', 'A4', '.', '.', '.'
      ],
      perc: [1, 3, 4, 3, 1, 2, 4, 3, 1, 3, 4, 2, 1, 4, 2, 4]
    },
    world2: { // Blossom Salon — Für Elise
      title: 'Für Elise',
      composer: 'Beethoven',
      bpm: 112,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'epiano',
      harmVoice: 'flute',
      arpVoice: 'harp',
      // 12 bars in 3/8-style graceful waltz feel (A minor)
      chords: [
        ['A3', 'C4', 'E4', 'A4'], ['E3', 'G#3', 'B3', 'E4'],
        ['A3', 'C4', 'E4', 'A4'], ['E3', 'G#3', 'B3', 'E4'],
        ['A3', 'C4', 'E4', 'A4'], ['C4', 'E4', 'G4', 'C5'],
        ['G3', 'B3', 'D4', 'G4'], ['A3', 'C4', 'E4', 'A4'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['A2', 'E2', 'A2', 'E2', 'A2', 'C3', 'G2', 'A2', 'E2', 'A2', 'E2', 'A2'],
      lead: [
        'E6', 'D#6', 'E6', 'D#6', 'E6', 'B5',
        'D6', 'C6', 'A5', '.', 'C5', 'E5',
        'A5', 'B5', '.', 'E5', 'G#5', 'B5',
        'C6', '.', 'E5', 'E6', 'D#6', 'E6',
        'D#6', 'E6', 'B5', 'D6', 'C6', 'A5',
        '.', 'C5', 'E5', 'A5', 'B5', '.',
        'E5', 'C6', 'B5', 'A5', '.', '.',
        'B5', 'C6', 'D6', 'E6', '.', 'G5',
        'F6', 'E6', 'D6', '.', 'F5', 'E6',
        'D6', 'C6', '.', 'E5', 'D6', 'C6',
        'B5', '.', 'E5', 'E6', 'D#6', 'E6',
        'D#6', 'E6', 'B5', 'D6', 'C6', 'A5'
      ],
      harmony: [
        '.', '.', '.', '.', 'C5', '.',
        'B4', '.', 'E5', '.', '.', '.',
        'C5', 'D5', '.', '.', 'B4', '.',
        'E5', '.', '.', '.', '.', '.',
        '.', '.', 'G#4', 'B4', 'A4', '.',
        '.', '.', '.', 'C5', 'D5', '.',
        'G#4', 'A5', 'G#5', 'E5', '.', '.',
        'D5', 'E5', 'F5', 'G5', '.', 'B4',
        'A5', 'G5', 'F5', '.', 'G4', 'G5',
        'F5', 'E5', '.', 'C5', 'F5', 'E5',
        'G#4', '.', '.', '.', '.', '.',
        '.', '.', 'G#4', 'B4', 'A4', '.'
      ],
      perc: [3, 0, 0, 4, 0, 0]
    },
    world3: { // Duck Lagoon — The Entertainer
      title: 'The Entertainer',
      composer: 'Scott Joplin',
      bpm: 118,
      stepsPerBar: 8,
      swing: 0.14,
      leadVoice: 'bubble',
      harmVoice: 'marimba',
      arpVoice: 'kalimba',
      // 8 bars in C major (playful ragtime bounce!)
      chords: [
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4'],
        ['D3', 'F#3', 'A3', 'C4'], ['G3', 'B3', 'D4', 'G4']
      ],
      arpPattern: [0, 2, 1, 3, 0, 2, 3, 1],
      bassRoots: ['C3', 'F2', 'C3', 'G2', 'C3', 'F2', 'D2', 'G2'],
      lead: [
        'D5', 'D#5', 'E5', 'C6', '.', 'E5', 'C6', '.',
        'E5', 'C6', '.', '.', 'C6', 'D6', 'D#6', 'E6',
        'C6', 'D6', 'E6', 'B5', '.', 'D6', 'C6', '.',
        '.', 'D5', 'D#5', 'E5', 'C6', '.', 'E5', 'C6',
        '.', 'E5', 'C6', '.', '.', 'A5', 'G5', 'F#5',
        'A5', 'C6', 'E6', 'D6', 'C6', 'A5', 'D6', '.',
        '.', 'D5', 'D#5', 'E5', 'C6', '.', 'E5', 'C6',
        '.', 'E5', 'C6', '.', 'C6', 'G5', 'C5', '.'
      ],
      harmony: [
        '.', '.', 'C5', 'E5', '.', 'C5', 'E5', '.',
        'C5', 'F5', '.', '.', 'F5', '.', 'F5', 'G5',
        'E5', '.', 'G5', 'D5', '.', 'F5', 'E5', '.',
        '.', '.', '.', 'C5', 'E5', '.', 'C5', 'E5',
        '.', 'C5', 'F5', '.', '.', 'C5', 'C5', 'C5',
        'D5', 'F5', 'A5', 'G5', 'F5', 'D5', 'F#5', '.',
        '.', '.', '.', 'C5', 'E5', '.', 'C5', 'E5',
        '.', 'B4', 'D5', '.', 'E5', 'D5', 'C5', '.'
      ],
      perc: [1, 3, 2, 3, 4, 3, 2, 3, 1, 2, 4, 2, 1, 3, 4, 3]
    },
    world4: { // Dreamy Clouds — Greensleeves (What Child Is This?)
      title: 'Greensleeves',
      composer: 'Traditional',
      bpm: 102,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'flute',
      harmVoice: 'celesta',
      arpVoice: 'harp',
      // 12 bars in 3/4 waltz time (A minor lullaby)
      chords: [
        ['A3', 'C4', 'E4', 'A4'], ['G3', 'B3', 'D4', 'G4'],
        ['F3', 'A3', 'C4', 'F4'], ['E3', 'G#3', 'B3', 'E4'],
        ['A3', 'C4', 'E4', 'A4'], ['G3', 'B3', 'D4', 'G4'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['F3', 'A3', 'C4', 'F4'], ['E3', 'G#3', 'B3', 'E4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['A2', 'G2', 'F2', 'E2', 'A2', 'G2', 'E2', 'A2', 'C3', 'G2', 'F2', 'E2'],
      lead: [
        'A4', 'C5', '.', 'D5', 'E5', 'F5',
        'E5', 'D5', '.', 'B4', 'G4', 'A4',
        'B4', 'C5', '.', 'A4', 'A4', 'G#4',
        'A4', 'B4', '.', 'G#4', 'E4', '.',
        'A4', 'C5', '.', 'D5', 'E5', 'F5',
        'E5', 'D5', '.', 'B4', 'G4', 'A4',
        'B4', 'C5', 'B4', 'A4', 'G#4', 'F#4',
        'G#4', 'A4', '.', '.', '.', '.',
        'G5', '.', '.', 'G5', 'F#5', 'E5',
        'D5', '.', 'B4', 'G4', 'A4', 'B4',
        'C5', '.', 'A4', 'A4', 'G#4', 'A4',
        'B4', '.', 'G#4', 'E4', '.', '.'
      ],
      harmony: [
        'E4', 'A4', '.', 'A4', 'C5', 'D5',
        'B4', 'B4', '.', 'G4', 'D4', 'G4',
        'F4', 'A4', '.', 'F4', 'E4', 'E4',
        'E4', 'G#4', '.', 'E4', 'B3', '.',
        'E4', 'A4', '.', 'A4', 'C5', 'D5',
        'B4', 'B4', '.', 'G4', 'D4', 'G4',
        'G#4', 'A4', 'G#4', 'E4', 'E4', 'D#4',
        'E4', 'E4', '.', '.', '.', '.',
        'E5', '.', '.', 'E5', 'D5', 'C5',
        'B4', '.', 'G4', 'D4', 'G4', 'G4',
        'A4', '.', 'F4', 'F4', 'E4', 'F4',
        'G#4', '.', 'E4', 'B3', '.', '.'
      ],
      perc: [3, 0, 0, 2, 0, 0]
    },
    world5: { // Aurora Peak — Carol of the Bells (Shchedryk)
      title: 'Carol of the Bells',
      composer: 'M. Leontovych',
      bpm: 138,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'aurora',
      harmVoice: 'celesta',
      arpVoice: 'harp',
      // Iconic ostinato & climbing climax in G minor (3/4 feel)
      chords: [
        ['G3', 'Bb3', 'D4', 'G4'], ['F3', 'A3', 'C4', 'F4'],
        ['Eb3', 'G3', 'Bb3', 'D4'], ['D3', 'F#3', 'A3', 'D4'],
        ['G3', 'Bb3', 'D4', 'G4'], ['F3', 'A3', 'C4', 'F4'],
        ['Eb3', 'G3', 'Bb3', 'D4'], ['D3', 'F#3', 'A3', 'D4'],
        ['G3', 'Bb3', 'D4', 'G4'], ['G3', 'Bb3', 'D4', 'G4'],
        ['Eb3', 'G3', 'Bb3', 'D4'], ['D3', 'F#3', 'A3', 'D4']
      ],
      arpPattern: [0, 2, 1, 3, 2, 1],
      bassRoots: ['G2', 'F2', 'Eb2', 'D2', 'G2', 'F2', 'Eb2', 'D2', 'G2', 'G2', 'Eb2', 'D2'],
      lead: [
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'D6', '.', 'C6', 'D6', 'Bb5', '.',
        'D6', '.', 'C6', 'D6', 'Bb5', '.',
        'G6', '.', 'F6', 'Eb6', 'D6', '.',
        'C6', '.', 'D6', 'Eb6', 'D6', '.',
        'Bb5', 'C6', 'D6', 'Eb6', 'F6', 'G6',
        'F6', '.', 'Eb6', 'D6', 'C6', 'Bb5',
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'A5', '.', 'F#5', 'G5', '.', '.'
      ],
      harmony: [
        'G5', '.', '.', 'D5', '.', '.',
        'F5', '.', '.', 'C5', '.', '.',
        'Eb5', '.', '.', 'Bb4', '.', '.',
        'D5', '.', '.', 'A4', '.', '.',
        'Bb5', '.', 'A5', 'Bb5', 'G5', '.',
        'A5', '.', 'G5', 'A5', 'F5', '.',
        'Bb5', '.', 'A5', 'G5', 'F5', '.',
        'F#5', '.', 'A5', 'C6', 'A5', '.',
        'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5',
        'A5', '.', 'G5', 'F5', 'Eb5', 'D5',
        'G5', '.', 'F#5', 'G5', 'D5', '.',
        'F#5', '.', 'D5', 'D5', '.', '.'
      ],
      perc: [1, 0, 3, 2, 0, 3]
    },
    world6: { // Winter Symphony — Jingle Bells (G major celesta + sleigh sparkle)
      title: 'Jingle Bells',
      composer: 'J. L. Pierpont',
      bpm: 132,
      stepsPerBar: 8,
      swing: 0.04,
      leadVoice: 'celesta',
      harmVoice: 'flute',
      arpVoice: 'harp',
      chords: [
        ['G3', 'B3', 'D4', 'G4'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['A3', 'C#4', 'E4', 'A4'], ['D4', 'F#4', 'A4', 'D5']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1, 0, 2],
      bassRoots: ['G2', 'G2', 'C3', 'G2', 'C3', 'G2', 'A2', 'D3'],
      lead: [
        'B5', '.', 'B5', '.', 'B5', '.', '.', '.',
        'B5', '.', 'B5', '.', 'B5', '.', '.', '.',
        'B5', '.', 'D6', '.', 'G5', '.', 'A5', '.',
        'B5', '.', '.', '.', '.', '.', '.', '.',
        'C6', '.', 'C6', '.', 'C6', '.', 'C6', '.',
        'C6', '.', 'B5', '.', 'B5', '.', 'B5', 'B5',
        'B5', '.', 'A5', '.', 'A5', '.', 'B5', '.',
        'A5', '.', '.', '.', 'D6', '.', '.', '.'
      ],
      harmony: [
        'G5', '.', 'G5', '.', 'G5', '.', '.', '.',
        'G5', '.', 'G5', '.', 'G5', '.', '.', '.',
        'G5', '.', 'B5', '.', 'E5', '.', 'F#5', '.',
        'G5', '.', '.', '.', '.', '.', '.', '.',
        'A5', '.', 'A5', '.', 'A5', '.', 'A5', '.',
        'A5', '.', 'G5', '.', 'G5', '.', 'G5', 'G5',
        'G5', '.', 'E5', '.', 'E5', '.', 'G5', '.',
        'F#5', '.', '.', '.', 'A5', '.', '.', '.'
      ],
      perc: [1, 3, 2, 3, 1, 3, 4, 3]
    },
    world7: { // Portal Arcade — Turkish March (Rondo Alla Turca, Mozart)
      title: 'Turkish March',
      composer: 'W. A. Mozart',
      bpm: 136,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'marimba',
      harmVoice: 'steel',
      arpVoice: 'kalimba',
      chords: [
        ['A3', 'C4', 'E4', 'A4'], ['E3', 'G#3', 'B3', 'E4'],
        ['A3', 'C4', 'E4', 'A4'], ['C4', 'E4', 'G4', 'C5'],
        ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'C5'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4']
      ],
      arpPattern: [0, 2, 1, 3, 2, 0, 3, 1],
      bassRoots: ['A2', 'E2', 'A2', 'C3', 'G2', 'C3', 'E2', 'A2'],
      lead: [
        'B5', 'A5', 'G#5', 'A5', 'C6', '.', '.', '.',
        'D6', 'C6', 'B5', 'C6', 'E6', '.', '.', '.',
        'F6', 'E6', 'D#6', 'E6', 'B6', 'A6', 'G#6', 'A6',
        'B6', 'A6', 'G#6', 'A6', 'C7', '.', '.', '.',
        'A6', 'G6', 'F6', 'G6', 'A6', 'G6', 'F6', 'E6',
        'G6', 'F6', 'E6', 'F6', 'G6', 'F6', 'E6', 'D6',
        'E6', 'D6', 'C6', 'B5', 'C6', 'A5', 'G#5', 'B5',
        'A5', '.', 'E5', '.', 'A5', '.', '.', '.'
      ],
      harmony: [
        'E5', '.', '.', '.', 'A5', '.', '.', '.',
        'G#5', '.', '.', '.', 'C6', '.', '.', '.',
        'C6', '.', '.', '.', 'E6', '.', '.', '.',
        'E6', '.', '.', '.', 'E6', '.', '.', '.',
        'F5', '.', '.', '.', 'D6', '.', '.', '.',
        'E5', '.', '.', '.', 'C6', '.', '.', '.',
        'B5', '.', '.', '.', 'E5', '.', 'E5', '.',
        'C5', '.', 'C5', '.', 'E5', '.', '.', '.'
      ],
      perc: [1, 4, 2, 4, 1, 2, 4, 2]
    },
    world8: { // Neon Rooftop — Canon in D (Dreamy Midnight Chime Mix)
      title: 'Canon in D (Night Mix)',
      composer: 'J. Pachelbel',
      bpm: 108,
      stepsPerBar: 8,
      swing: 0.02,
      leadVoice: 'epiano',
      harmVoice: 'aurora',
      arpVoice: 'harp',
      chords: [
        ['D3', 'F#3', 'A3', 'D4'], ['A2', 'C#3', 'E3', 'A3'],
        ['B2', 'D3', 'F#3', 'B3'], ['F#2', 'A2', 'C#3', 'F#3'],
        ['G2', 'B2', 'D3', 'G3'], ['D3', 'F#3', 'A3', 'D4'],
        ['G2', 'B2', 'D3', 'G3'], ['A2', 'C#3', 'E3', 'A3']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
      bassRoots: ['D2', 'A1', 'B1', 'F#1', 'G1', 'D2', 'G1', 'A1'],
      lead: [
        'F#5', '.', '.', '.', 'E5', '.', '.', '.',
        'D5', '.', '.', '.', 'C#5', '.', '.', '.',
        'B4', '.', '.', '.', 'A4', '.', '.', '.',
        'B4', '.', '.', '.', 'C#5', '.', '.', '.',
        'A5', '.', 'F#5', 'G5', 'A5', '.', 'F#5', 'G5',
        'A5', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5',
        'F#5', '.', 'D5', 'E5', 'F#5', '.', 'F#4', 'G4',
        'A4', 'B4', 'A4', 'G4', 'A4', 'D5', 'C#5', 'E5'
      ],
      harmony: [
        'D5', '.', '.', '.', 'C#5', '.', '.', '.',
        'B4', '.', '.', '.', 'A4', '.', '.', '.',
        'G4', '.', '.', '.', 'F#4', '.', '.', '.',
        'G4', '.', '.', '.', 'A4', '.', '.', '.',
        'D5', '.', '.', '.', 'E5', '.', '.', '.',
        'F#5', '.', '.', '.', 'D5', '.', '.', '.',
        'B4', '.', '.', '.', 'D5', '.', '.', '.',
        'C#5', '.', 'E5', '.', 'E5', '.', '.', '.'
      ],
      perc: [1, 0, 3, 0, 2, 0, 4, 3]
    },
    world9: { // Jungle CEO's Tower — In the Hall of the Mountain King (Boss Theme!)
      title: 'Hall of the Mountain King',
      composer: 'E. Grieg',
      bpm: 138,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'steel',
      harmVoice: 'marimba',
      arpVoice: 'kalimba',
      chords: [
        ['B2', 'D3', 'F#3', 'B3'], ['B2', 'D3', 'F#3', 'B3'],
        ['E3', 'G3', 'B3', 'E4'], ['B2', 'D3', 'F#3', 'B3'],
        ['C#3', 'E3', 'G3', 'B3'], ['F#3', 'A#3', 'C#4', 'F#4'],
        ['B2', 'D3', 'F#3', 'B3'], ['F#2', 'A#2', 'C#3', 'F#3']
      ],
      arpPattern: [0, 2, 1, 3, 0, 2, 1, 2],
      bassRoots: ['B1', 'B1', 'E2', 'B1', 'C#2', 'F#2', 'B1', 'F#1'],
      lead: [
        'B4', 'C#5', 'D5', 'E5', 'F#5', 'D5', 'F#5', '.',
        'F5', 'C#5', 'F5', '.', 'E5', 'C5', 'E5', '.',
        'B4', 'C#5', 'D5', 'E5', 'F#5', 'D5', 'F#5', 'B5',
        'A5', 'F#5', 'D5', 'F#5', 'A5', '.', '.', '.',
        'B4', 'C#5', 'D5', 'E5', 'F#5', 'D5', 'F#5', '.',
        'F5', 'C#5', 'F5', '.', 'E5', 'C5', 'E5', '.',
        'B5', 'A5', 'G5', 'F#5', 'D5', 'B4', 'D5', 'F#5',
        'B5', '.', 'F#5', '.', 'B4', '.', '.', '.'
      ],
      harmony: [
        'F#4', '.', 'B4', '.', 'D5', '.', 'D5', '.',
        'C#5', '.', 'C#5', '.', 'C5', '.', 'C5', '.',
        'F#4', '.', 'B4', '.', 'D5', '.', 'F#5', '.',
        'F#5', '.', 'D5', '.', 'C#5', '.', '.', '.',
        'B4', '.', 'F#4', '.', 'B4', '.', 'D5', '.',
        'C#5', '.', 'C#5', '.', 'C5', '.', 'C5', '.',
        'F#5', '.', 'E5', '.', 'D5', '.', 'B4', '.',
        'F#5', '.', 'D5', '.', 'F#4', '.', '.', '.'
      ],
      perc: [1, 4, 1, 2, 1, 4, 2, 4]
    },
    nutcracker: { // March of the Toy Soldiers (Tchaikovsky)
      title: 'March of the Toy Soldiers',
      composer: 'Tchaikovsky',
      bpm: 130,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'steel',
      harmVoice: 'celesta',
      arpVoice: 'kalimba',
      chords: [
        ['G3', 'B3', 'D4', 'G4'], ['D3', 'F#3', 'A3', 'D4'],
        ['E3', 'G3', 'B3', 'E4'], ['B2', 'D3', 'F#3', 'B3'],
        ['C3', 'E3', 'G3', 'C4'], ['G3', 'B3', 'D4', 'G4'],
        ['A3', 'C4', 'E4', 'A4'], ['D3', 'F#3', 'A3', 'D4']
      ],
      arpPattern: [0, 2, 1, 3, 2, 1, 3, 0],
      bassRoots: ['G2', 'D2', 'E2', 'B1', 'C2', 'G2', 'A2', 'D2'],
      lead: [
        'G5', '.', 'B5', 'D6', 'G5', '.', 'D6', '.',
        'F#5', '.', 'A5', 'D6', 'F#5', '.', 'D6', '.',
        'E5', '.', 'G5', 'B5', 'E6', 'D6', 'C6', 'B5',
        'D6', 'C6', 'B5', 'A5', 'B5', '.', 'F#5', '.',
        'E5', 'G5', 'C6', '.', 'E5', 'G5', 'C6', '.',
        'D5', 'G5', 'B5', '.', 'D5', 'G5', 'B5', '.',
        'C6', 'B5', 'A5', 'G5', 'A5', 'B5', 'C6', 'E6',
        'D6', '.', 'A5', '.', 'D6', '.', '.', '.'
      ],
      harmony: [
        'B4', '.', 'D5', '.', 'G5', '.', 'B5', '.',
        'A4', '.', 'D5', '.', 'F#5', '.', 'A5', '.',
        'G4', '.', 'B4', '.', 'G5', '.', 'E5', '.',
        'F#5', '.', 'D5', '.', 'D5', '.', 'B4', '.',
        'C5', '.', 'E5', '.', 'G5', '.', 'E5', '.',
        'B4', '.', 'D5', '.', 'G5', '.', 'D5', '.',
        'E5', '.', 'C5', '.', 'E5', '.', 'A5', '.',
        'F#5', '.', 'F#5', '.', 'F#5', '.', '.', '.'
      ],
      perc: [1, 4, 2, 4, 1, 3, 2, 4]
    },
    korobeiniki: { // Classic Puzzle Folk Dance (Tetris-style favorite!)
      title: 'Korobeiniki (Puzzle Dance)',
      composer: 'Traditional Folk',
      bpm: 136,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'marimba',
      harmVoice: 'steel',
      arpVoice: 'kalimba',
      chords: [
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4'],
        ['D3', 'F3', 'A3', 'D4'], ['A3', 'C4', 'E4', 'A4'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C4', 'E4', 'A4']
      ],
      arpPattern: [0, 2, 1, 3, 0, 2, 3, 1],
      bassRoots: ['E2', 'A2', 'D2', 'A2', 'E2', 'A2', 'E2', 'A2'],
      lead: [
        'E6', '.', 'B5', 'C6', 'D6', '.', 'C6', 'B5',
        'A5', '.', 'A5', 'C6', 'E6', '.', 'D6', 'C6',
        'B5', '.', '.', 'C6', 'D6', '.', 'E6', '.',
        'C6', '.', 'A5', '.', 'A5', '.', '.', '.',
        '.', 'D6', '.', 'F6', 'A6', '.', 'G6', 'F6',
        'E6', '.', '.', 'C6', 'E6', '.', 'D6', 'C6',
        'B5', '.', 'B5', 'C6', 'D6', '.', 'E6', '.',
        'C6', '.', 'A5', '.', 'A5', '.', '.', '.'
      ],
      harmony: [
        'G#5', '.', 'E5', '.', 'G#5', '.', 'E5', '.',
        'E5', '.', 'C5', '.', 'A5', '.', 'E5', '.',
        'F5', '.', '.', 'F5', 'F5', '.', 'G#5', '.',
        'E5', '.', 'C5', '.', 'C5', '.', '.', '.',
        '.', 'F5', '.', 'A5', 'D6', '.', 'B5', 'A5',
        'A5', '.', '.', 'E5', 'A5', '.', 'G5', 'E5',
        'G#5', '.', 'E5', '.', 'G#5', '.', 'B5', '.',
        'E5', '.', 'C5', '.', 'C5', '.', '.', '.'
      ],
      perc: [1, 3, 2, 3, 1, 3, 2, 4]
    },
    wewish: { // We Wish You a Merry Christmas (3/4 festive waltz!)
      title: 'We Wish You a Merry Christmas',
      composer: 'Traditional',
      bpm: 134,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'flute',
      arpVoice: 'harp',
      chords: [
        ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'C5'],
        ['A3', 'C4', 'E4', 'A4'], ['D3', 'F#3', 'A3', 'D4'],
        ['B2', 'D3', 'F#3', 'B3'], ['C4', 'E4', 'G4', 'C5'],
        ['A3', 'C4', 'E4', 'A4'], ['G3', 'B3', 'D4', 'G4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['G2', 'C3', 'A2', 'D2', 'B1', 'C3', 'D2', 'G2'],
      lead: [
        'D5', '.', 'G5', 'G5', 'A5', 'G5',
        'F#5', '.', 'E5', '.', 'E5', '.',
        'E5', '.', 'A5', 'A5', 'B5', 'A5',
        'G5', '.', 'F#5', '.', 'D5', '.',
        'D5', '.', 'B5', 'B5', 'C6', 'B5',
        'A5', '.', 'G5', '.', 'E5', '.',
        'D5', 'D5', 'E5', '.', 'A5', '.',
        'F#5', '.', 'G5', '.', '.', '.'
      ],
      harmony: [
        'B4', '.', 'D5', '.', 'D5', '.',
        'C5', '.', 'C5', '.', 'C5', '.',
        'C5', '.', 'E5', '.', 'E5', '.',
        'D5', '.', 'D5', '.', 'A4', '.',
        'B4', '.', 'D5', '.', 'D5', '.',
        'C5', '.', 'C5', '.', 'C5', '.',
        'A4', '.', 'C5', '.', 'C5', '.',
        'C5', '.', 'B4', '.', '.', '.'
      ],
      perc: [1, 3, 3, 2, 3, 3]
    },
    joy: { // Joy to the World (Festive Holiday Bell Fanfare)
      title: 'Joy to the World',
      composer: 'G. F. Handel / L. Mason',
      bpm: 118,
      stepsPerBar: 8,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'steel',
      arpVoice: 'harp',
      chords: [
        ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4'],
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4'],
        ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'C5'],
        ['F3', 'A3', 'C4', 'F4'], ['G3', 'B3', 'D4', 'G4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
      bassRoots: ['C3', 'G2', 'C3', 'F2', 'G2', 'C3', 'F2', 'G2'],
      lead: [
        'C6', '.', '.', 'B5', 'A5', '.', '.', '.',
        'G5', '.', '.', 'F5', 'E5', '.', 'D5', '.',
        'C5', '.', '.', '.', 'G5', '.', 'A5', '.',
        'A5', '.', 'B5', '.', 'B5', '.', 'C6', '.',
        'C6', 'C6', 'B5', 'A5', 'G5', '.', 'F5', 'E5',
        'C6', 'C6', 'B5', 'A5', 'G5', '.', 'F5', 'E5',
        'E5', 'E5', 'E5', 'E5', 'F5', 'G5', '.', 'F5',
        'E5', '.', 'D5', '.', 'C5', '.', '.', '.'
      ],
      harmony: [
        'E5', '.', '.', 'D5', 'C5', '.', '.', '.',
        'D5', '.', '.', 'B4', 'C5', '.', 'B4', '.',
        'G4', '.', '.', '.', 'D5', '.', 'F5', '.',
        'F5', '.', 'G5', '.', 'G5', '.', 'E5', '.',
        'E5', '.', 'D5', 'C5', 'D5', '.', 'B4', 'C5',
        'E5', '.', 'D5', 'C5', 'D5', '.', 'B4', 'C5',
        'C5', 'C5', 'C5', 'C5', 'D5', 'E5', '.', 'D5',
        'C5', '.', 'B4', '.', 'G4', '.', '.', '.'
      ],
      perc: [1, 0, 3, 2, 1, 3, 4, 2]
    },
    spring: { // Vivaldi's Spring (The Four Seasons)
      title: 'Spring (Four Seasons)',
      composer: 'A. Vivaldi',
      bpm: 122,
      stepsPerBar: 8,
      swing: 0.02,
      leadVoice: 'flute',
      harmVoice: 'celesta',
      arpVoice: 'harp',
      chords: [
        ['E3', 'G#3', 'B3', 'E4'], ['B2', 'D#3', 'F#3', 'B3'],
        ['E3', 'G#3', 'B3', 'E4'], ['A3', 'C#4', 'E4', 'A4'],
        ['E3', 'G#3', 'B3', 'E4'], ['B2', 'D#3', 'F#3', 'B3'],
        ['A3', 'C#4', 'E4', 'A4'], ['E3', 'G#3', 'B3', 'E4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1, 0, 2],
      bassRoots: ['E2', 'B1', 'E2', 'A2', 'E2', 'B1', 'A2', 'E2'],
      lead: [
        'E5', 'G#5', 'G#5', 'G#5', 'F#5', 'E5', 'B5', '.',
        'B5', 'A5', 'G#5', 'G#5', 'G#5', 'F#5', 'E5', 'B5',
        '.', 'B5', 'A5', 'G#5', 'A5', 'B5', 'A5', 'G#5',
        'F#5', '.', '.', '.', 'E5', 'G#5', 'G#5', 'G#5',
        'F#5', 'E5', 'B5', '.', 'B5', 'A5', 'G#5', 'G#5',
        'G#5', 'F#5', 'E5', 'B5', '.', 'B5', 'A5', 'G#5',
        'A5', 'B5', 'A5', 'G#5', 'F#5', '.', 'B5', 'A5',
        'G#5', '.', 'F#5', '.', 'E5', '.', '.', '.'
      ],
      harmony: [
        'B4', 'E5', 'E5', 'E5', 'D#5', 'B4', 'G#5', '.',
        'F#5', 'F#5', 'E5', 'E5', 'E5', 'D#5', 'B4', 'G#5',
        '.', 'G#5', 'F#5', 'E5', 'F#5', 'G#5', 'F#5', 'E5',
        'D#5', '.', '.', '.', 'B4', 'E5', 'E5', 'E5',
        'D#5', 'B4', 'G#5', '.', 'F#5', 'F#5', 'E5', 'E5',
        'E5', 'D#5', 'B4', 'G#5', '.', 'G#5', 'F#5', 'E5',
        'E5', 'G#5', 'F#5', 'E5', 'D#5', '.', 'F#5', 'F#5',
        'E5', '.', 'D#5', '.', 'B4', '.', '.', '.'
      ],
      perc: [1, 3, 4, 3, 2, 3, 4, 3]
    },
    bluedanube: { // The Blue Danube Waltz (Johann Strauss II)
      title: 'The Blue Danube Waltz',
      composer: 'J. Strauss II',
      bpm: 132,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'epiano',
      harmVoice: 'flute',
      arpVoice: 'harp',
      chords: [
        ['C4', 'E4', 'G4', 'C5'], ['C4', 'E4', 'G4', 'C5'],
        ['G3', 'B3', 'D4', 'G4'], ['G3', 'B3', 'D4', 'G4'],
        ['G3', 'B3', 'D4', 'F4'], ['G3', 'B3', 'D4', 'F4'],
        ['C4', 'E4', 'G4', 'C5'], ['C4', 'E4', 'G4', 'C5']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['C3', 'C3', 'G2', 'G2', 'G2', 'G2', 'C3', 'C3'],
      lead: [
        'C5', '.', 'E5', '.', 'G5', '.',
        'G5', '.', '.', 'E6', 'E6', '.',
        'C6', 'C6', '.', 'B5', 'B5', '.',
        'D5', '.', 'F5', '.', 'A5', '.',
        'A5', '.', '.', 'F6', 'F6', '.',
        'D6', 'D6', '.', 'B5', 'B5', '.',
        'E5', '.', 'G5', '.', 'C6', '.',
        'E6', '.', '.', 'C6', '.', '.'
      ],
      harmony: [
        'G4', '.', 'C5', '.', 'E5', '.',
        'E5', '.', '.', 'C6', 'C6', '.',
        'G5', 'G5', '.', 'G5', 'G5', '.',
        'B4', '.', 'D5', '.', 'F5', '.',
        'F5', '.', '.', 'D6', 'D6', '.',
        'B5', 'B5', '.', 'G5', 'G5', '.',
        'C5', '.', 'E5', '.', 'G5', '.',
        'C6', '.', '.', 'G5', '.', '.'
      ],
      perc: [1, 0, 3, 0, 3, 0]
    },
    minuet: { // Minuet in G (J. S. Bach / Christian Petzold)
      title: 'Minuet in G',
      composer: 'J. S. Bach',
      bpm: 120,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'epiano',
      arpVoice: 'harp',
      chords: [
        ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'C5'],
        ['G3', 'B3', 'D4', 'G4'], ['D3', 'F#3', 'A3', 'D4'],
        ['G3', 'B3', 'D4', 'G4'], ['A3', 'C4', 'E4', 'A4'],
        ['D3', 'F#3', 'A3', 'D4'], ['G3', 'B3', 'D4', 'G4']
      ],
      arpPattern: [0, 2, 1, 3, 2, 1],
      bassRoots: ['G2', 'C3', 'G2', 'D2', 'G2', 'A2', 'D2', 'G2'],
      lead: [
        'D6', '.', 'G5', 'A5', 'B5', 'C6',
        'D6', '.', 'G5', '.', 'G5', '.',
        'E6', '.', 'C6', 'D6', 'E6', 'F#6',
        'G6', '.', 'G5', '.', 'G5', '.',
        'C6', '.', 'D6', 'C6', 'B5', 'A5',
        'B5', '.', 'C6', 'B5', 'A5', 'G5',
        'F#5', '.', 'G5', 'A5', 'B5', 'G5',
        'A5', '.', '.', 'G5', '.', '.'
      ],
      harmony: [
        'B5', '.', 'D5', '.', 'G5', '.',
        'G5', '.', 'E5', '.', 'E5', '.',
        'C6', '.', 'G5', '.', 'C6', '.',
        'B5', '.', 'D5', '.', 'D5', '.',
        'G5', '.', 'B5', '.', 'G5', '.',
        'E5', '.', 'A5', '.', 'C5', '.',
        'D5', '.', 'D5', '.', 'D5', '.',
        'F#5', '.', '.', 'D5', '.', '.'
      ],
      perc: [3, 0, 0, 4, 0, 0]
    },
    brahms: { // Brahms' Lullaby (Cozy Night Music-Box)
      title: "Brahms' Lullaby",
      composer: 'J. Brahms',
      bpm: 96,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'flute',
      arpVoice: 'harp',
      chords: [
        ['F3', 'A3', 'C4', 'F4'], ['F3', 'A3', 'C4', 'F4'],
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4'],
        ['Bb3', 'D4', 'F4', 'Bb4'], ['F3', 'A3', 'C4', 'F4'],
        ['C4', 'E4', 'G4', 'C5'], ['F3', 'A3', 'C4', 'F4']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['F2', 'F2', 'C3', 'F2', 'Bb2', 'F2', 'C3', 'F2'],
      lead: [
        'A4', 'A4', 'C5', '.', 'A4', 'A4',
        'C5', '.', 'A4', 'C5', 'F5', 'E5',
        'D5', 'D5', 'C5', 'G4', 'A4', 'Bb4',
        'G4', 'G4', 'A4', 'Bb4', 'G4', 'G4',
        'Bb4', 'F5', 'E5', 'D5', 'F5', '.',
        'F5', '.', 'F4', 'F4', 'F5', '.',
        'D5', 'Bb4', 'C5', 'A4', 'F4', 'Bb4',
        'C5', 'A4', 'F4', '.', '.', '.'
      ],
      harmony: [
        'F4', '.', 'A4', '.', 'F4', '.',
        'A4', '.', 'F4', 'A4', 'C5', 'Bb4',
        'G4', '.', 'G4', 'E4', 'E4', 'G4',
        'F4', '.', 'F4', '.', 'E4', '.',
        'F4', 'D5', 'C5', 'Bb4', 'D5', '.',
        'C5', '.', 'A4', '.', 'C5', '.',
        'Bb4', 'F4', 'G4', 'F4', 'C4', 'G4',
        'G4', 'F4', 'C4', '.', '.', '.'
      ],
      perc: [0, 0, 3, 0, 0, 0]
    },
    hungarian: { // Hungarian Dance No. 5 (Dramatic Cozy Gypsy Strings Vibe!)
      title: 'Hungarian Dance No. 5',
      composer: 'J. Brahms',
      bpm: 132,
      stepsPerBar: 8,
      swing: 0.04,
      leadVoice: 'aurora',
      harmVoice: 'marimba',
      arpVoice: 'kalimba',
      chords: [
        ['G3', 'Bb3', 'D4', 'G4'], ['D3', 'F#3', 'A3', 'D4'],
        ['G3', 'Bb3', 'D4', 'G4'], ['C3', 'Eb3', 'G3', 'C4'],
        ['D3', 'F#3', 'A3', 'D4'], ['G3', 'Bb3', 'D4', 'G4'],
        ['D3', 'F#3', 'A3', 'D4'], ['G3', 'Bb3', 'D4', 'G4']
      ],
      arpPattern: [0, 2, 1, 3, 2, 0, 3, 1],
      bassRoots: ['G2', 'D2', 'G2', 'C2', 'D2', 'G2', 'D2', 'G2'],
      lead: [
        'D5', '.', 'G5', '.', 'Bb5', '.', 'G5', '.',
        'F#5', '.', 'G5', 'A5', 'G5', '.', 'D5', '.',
        'Eb5', '.', 'G5', '.', 'C6', '.', 'Bb5', '.',
        'A5', '.', 'G5', 'F#5', 'G5', '.', '.', '.',
        'D6', 'D6', 'C6', 'Bb5', 'A5', 'Bb5', 'C6', 'A5',
        'Bb5', 'Bb5', 'A5', 'G5', 'F#5', 'G5', 'A5', 'D5',
        'Eb5', 'F5', 'G5', 'Eb5', 'D5', 'F#5', 'A5', 'C6',
        'Bb5', '.', 'F#5', '.', 'G5', '.', '.', '.'
      ],
      harmony: [
        'Bb4', '.', 'D5', '.', 'G5', '.', 'D5', '.',
        'D5', '.', 'D5', 'F#5', 'D5', '.', 'A4', '.',
        'C5', '.', 'Eb5', '.', 'G5', '.', 'G5', '.',
        'F#5', '.', 'D5', 'D5', 'D5', '.', '.', '.',
        'F#5', '.', 'A5', 'G5', 'F#5', 'G5', 'A5', 'F#5',
        'G5', '.', 'F5', 'D5', 'D5', 'D5', 'F#5', 'A4',
        'C5', '.', 'Eb5', 'C5', 'A4', 'D5', 'F#5', 'A5',
        'G5', '.', 'D5', '.', 'D5', '.', '.', '.'
      ],
      perc: [1, 4, 2, 4, 1, 2, 4, 2]
    },
    silent: { // Silent Night (Heirloom Music Box)
      title: 'Silent Night (Music Box)',
      composer: 'F. X. Gruber',
      bpm: 88,
      stepsPerBar: 6,
      swing: 0.0,
      leadVoice: 'celesta',
      harmVoice: 'aurora',
      arpVoice: 'harp',
      chords: [
        ['C4', 'E4', 'G4', 'C5'], ['C4', 'E4', 'G4', 'C5'],
        ['G3', 'B3', 'D4', 'G4'], ['C4', 'E4', 'G4', 'C5'],
        ['F3', 'A3', 'C4', 'F4'], ['C4', 'E4', 'G4', 'C5'],
        ['F3', 'A3', 'C4', 'F4'], ['C4', 'E4', 'G4', 'C5']
      ],
      arpPattern: [0, 1, 2, 3, 2, 1],
      bassRoots: ['C3', 'C3', 'G2', 'C3', 'F2', 'C3', 'F2', 'C3'],
      lead: [
        'G5', '.', 'A5', 'G5', 'E5', '.',
        'G5', '.', 'A5', 'G5', 'E5', '.',
        'D6', '.', 'D6', 'B5', '.', '.',
        'C6', '.', 'C6', 'G5', '.', '.',
        'A5', '.', 'A5', 'C6', 'B5', 'A5',
        'G5', '.', 'A5', 'G5', 'E5', '.',
        'A5', '.', 'A5', 'C6', 'B5', 'A5',
        'G5', '.', 'A5', 'G5', 'E5', '.'
      ],
      harmony: [
        'E5', '.', 'F5', 'E5', 'C5', '.',
        'E5', '.', 'F5', 'E5', 'C5', '.',
        'G5', '.', 'G5', 'F5', '.', '.',
        'E5', '.', 'E5', 'E5', '.', '.',
        'F5', '.', 'F5', 'A5', 'G5', 'F5',
        'E5', '.', 'F5', 'E5', 'C5', '.',
        'F5', '.', 'F5', 'A5', 'G5', 'F5',
        'E5', '.', 'F5', 'E5', 'C5', '.'
      ],
      perc: [0, 0, 0, 0, 3, 0]
    }
  };

  let currentTrackKey = null;
  let urgent = false;
  let ducked = false;
  let seqTimer = null;
  let stepIdx = 0;
  let nextNoteTime = 0;
  let lastDelayTarget = 0;
  let autoAdvance = true;
  let onTrackChangeCb = null;
  let debugAdvanceCount = 0;

  function getLoopsForTrack(track) {
    // 8-bar songs loop twice (~26-30s); 12-bar songs play once (~26-36s)
    return (track.chords && track.chords.length >= 12) ? 1 : 2;
  }

  function notifyTrackChange() {
    if (typeof onTrackChangeCb === 'function') {
      try { onTrackChangeCb(getTrackInfo()); } catch (_) {}
    }
  }

  function routePan(node, panValue, dest) {
    if (hasStereoPan && Math.abs(panValue) > 0.01) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, panValue));
      node.connect(p);
      p.connect(dest);
    } else {
      node.connect(dest);
    }
  }

  function kickPlaybackAfterResume() {
    if (!ctx) return;
    if (ctx.state === 'running' && enabled && musicEnabled && currentTrackKey) {
      if (!seqTimer || nextNoteTime < ctx.currentTime - 0.14) {
        nextNoteTime = ctx.currentTime + 0.05;
        debugResetCount++;
      }
      startSequencer();
      updateGainTargets();
    }
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      hasStereoPan = typeof ctx.createStereoPanner === 'function';

      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -15;
      masterComp.knee.value = 18;
      masterComp.ratio.value = 3.2;
      masterComp.attack.value = 0.008;
      masterComp.release.value = 0.18;
      masterComp.connect(ctx.destination);

      // Dry SFX bus + subtle shared hall shimmer send
      sfxGain = ctx.createGain();
      sfxGain.gain.value = enabled ? 0.92 : 0.0001;
      sfxGain.connect(masterComp);

      // Warm Music EQ (gentle cozy low body)
      musicWarmEq = ctx.createBiquadFilter();
      musicWarmEq.type = 'lowshelf';
      musicWarmEq.frequency.value = 135;
      musicWarmEq.gain.value = 3.0;

      musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = ducked ? 1150 : 8200;
      musicFilter.Q.value = 0.6;

      musicGain = ctx.createGain();
      musicGain.gain.value = (enabled && musicEnabled) ? (ducked ? 0.22 : 0.60) : 0.0001;

      musicFilter.connect(musicWarmEq);
      musicWarmEq.connect(musicGain);
      musicGain.connect(masterComp);

      // Lush Stereo Hall Reverb Send
      reverbNode = ctx.createConvolver();
      reverbNode.buffer = buildReverbBuffer(ctx, 2.2, 2.6);
      reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.30;
      musicFilter.connect(reverbNode);
      reverbNode.connect(reverbGain);
      reverbGain.connect(musicGain);

      sfxReverbSend = ctx.createGain();
      sfxReverbSend.gain.value = 0.16;
      sfxReverbSend.connect(reverbNode);

      // Dotted-Eighth Warm Echo Send
      delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.375;
      lastDelayTarget = 0.375;
      delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.25;
      const delayLp = ctx.createBiquadFilter();
      delayLp.type = 'lowpass';
      delayLp.frequency.value = 2800;
      delayGain = ctx.createGain();
      delayGain.gain.value = 0.18;

      musicFilter.connect(delayNode);
      delayNode.connect(delayLp);
      delayLp.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayLp.connect(delayGain);
      delayGain.connect(musicGain);

      ctx.addEventListener?.('statechange', () => {
        if (ctx.state === 'running') kickPlaybackAfterResume();
      });
    }

    if (ctx && ctx.state === 'suspended' && !resumePending) {
      resumePending = true;
      ctx.resume()
        .then(() => {
          resumePending = false;
          kickPlaybackAfterResume();
        })
        .catch(() => {
          resumePending = false;
        });
    }
    return ctx;
  }

  function bindAutoGestureResume() {
    if (gestureBound || typeof window === 'undefined') return;
    gestureBound = true;
    const wake = () => {
      if (!enabled && !musicEnabled) return;
      // Only initialize/resume — NEVER reset a healthy running clock!
      const ac = ensureCtx();
      if (ac && ac.state === 'suspended') {
        ac.resume().then(() => kickPlaybackAfterResume()).catch(() => {});
      } else if (ac && ac.state === 'running' && enabled && musicEnabled && currentTrackKey) {
        if (!seqTimer || nextNoteTime < ac.currentTime - 0.14) {
          nextNoteTime = ac.currentTime + 0.05;
          debugResetCount++;
        }
        startSequencer();
        updateGainTargets();
      }
    };
    window.addEventListener('pointerdown', wake, { capture: true, passive: true });
    window.addEventListener('pointerup', wake, { capture: true, passive: true });
    window.addEventListener('touchstart', wake, { capture: true, passive: true });
    window.addEventListener('click', wake, { capture: true, passive: true });
    window.addEventListener('keydown', wake, { capture: true, passive: true });
  }
  bindAutoGestureResume();

  function updateGainTargets() {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (sfxGain) sfxGain.gain.setTargetAtTime(enabled ? 0.92 : 0.0001, now, 0.03);
    if (musicGain) {
      const target = (enabled && musicEnabled) ? (ducked ? 0.22 : 0.60) : 0.0001;
      musicGain.gain.setTargetAtTime(target, now, 0.08);
    }
    if (musicFilter) {
      musicFilter.frequency.setTargetAtTime(ducked ? 1150 : 8200, now, 0.12);
    }
  }

  function tone(freq, endFreq, dur, type = 'sine', vol = 0.12, delay = 0, useReverb = false) {
    const ac = ensureCtx();
    if (!ac || ac.state === 'closed') return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq), now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.014, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(sfxGain || ac.destination);
    if (useReverb && sfxReverbSend) gain.connect(sfxReverbSend);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function noise(dur = 0.15, filterFreq = 1200, q = 1.1, vol = 0.09, delay = 0) {
    const ac = ensureCtx();
    if (!ac || ac.state === 'closed') return;
    const count = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, count, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ac.currentTime + delay);
    filter.Q.value = q;
    const gain = ac.createGain();
    const now = ac.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter); filter.connect(gain); gain.connect(sfxGain || ac.destination);
    src.start(now);
  }

  // ---- Rich Stereo Multi-Oscillator Voices ----
  function playLead(freq, time, dur, voice, volScale = 1, pan = 0) {
    if (!ctx || !musicFilter || freq <= 0) return;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    const og = ctx.createGain();

    if (voice === 'marimba') {
      o1.type = 'triangle';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 4, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.135 * volScale, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur * 1.45, 0.38));
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.032 * volScale, time + 0.004);
      og.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
    } else if (voice === 'steel') {
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq * 0.992, time);
      o1.frequency.exponentialRampToValueAtTime(freq, time + 0.02);
      o2.frequency.setValueAtTime(freq * 2.004, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.13 * volScale, time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.9);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.046 * volScale, time + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.1);
    } else if (voice === 'epiano') {
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2.005, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.118 * volScale, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 2.15);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.035 * volScale, time + 0.01);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.95);
    } else if (voice === 'bubble') {
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq * 0.955, time);
      o1.frequency.exponentialRampToValueAtTime(freq, time + 0.024);
      o2.frequency.setValueAtTime(freq * 3, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.125 * volScale, time + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.55);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.024 * volScale, time + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    } else if (voice === 'flute') {
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2, time);
      // Gentle expressive vibrato LFO
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 5.2;
      lfoG.gain.value = freq * 0.0045;
      lfo.connect(lfoG);
      lfoG.connect(o1.frequency);
      lfo.start(time);
      lfo.stop(time + dur * 2.2);

      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.072 * volScale, time + 0.036);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.95);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.017 * volScale, time + 0.04);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.2);
    } else if (voice === 'aurora') {
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2.003, time);
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(freq * 3.8, time);
      flt.frequency.exponentialRampToValueAtTime(freq * 1.4, time + dur * 1.8);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.065 * volScale, time + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 2.0);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.04 * volScale, time + 0.014);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.4);
      o1.connect(flt); flt.connect(g);
      o2.connect(og);
      routePan(g, pan, musicFilter);
      routePan(og, -pan * 0.6, musicFilter);
      o1.start(time); o2.start(time);
      o1.stop(time + dur * 2.2); o2.stop(time + dur * 2.2);
      return;
    } else { // celesta / music-box bell
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2.002, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.11 * volScale, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 2.4);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.04 * volScale, time + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.15);
    }

    o1.connect(g);
    o2.connect(og);
    routePan(g, pan, musicFilter);
    routePan(og, pan * 0.5, musicFilter);
    o1.start(time);
    o2.start(time);
    const stopAt = time + Math.max(0.18, dur * 2.6);
    o1.stop(stopAt);
    o2.stop(stopAt);
  }

  function playArp(freq, time, dur, voice, pan = 0) {
    if (!ctx || !musicFilter || freq <= 0) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = voice === 'kalimba' ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(freq * (voice === 'harp' ? 2 : 1), time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(voice === 'kalimba' ? 0.062 : 0.044, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 2.15);
    o.connect(g);
    routePan(g, pan, musicFilter);
    o.start(time);
    o.stop(time + dur * 2.25);
  }

  function playSparkleChime(freq, time, dur, pan = 0) {
    if (!ctx || !musicFilter || freq <= 0) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 2, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.028, time + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 2.8);
    o.connect(g);
    routePan(g, pan, musicFilter);
    o.start(time);
    o.stop(time + dur * 3.0);
  }

  function playPadChord(notes, time, dur) {
    if (!ctx || !musicFilter || !notes) return;
    notes.forEach((n, idx) => {
      const f = hz(n);
      if (!f) return;
      const panSpread = (idx - 1.5) * 0.28;
      [-5, 5].forEach((cents, ci) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = idx % 2 === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, time);
        o.detune.value = cents;
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(0.020, time + 0.16);
        g.gain.linearRampToValueAtTime(0.016, time + dur * 5.4);
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 8.25);
        o.connect(g);
        routePan(g, panSpread + (ci === 0 ? -0.1 : 0.1), musicFilter);
        o.start(time);
        o.stop(time + dur * 8.4);
      });
    });
  }

  function playBass(freq, time, dur, isOffbeat) {
    if (!ctx || !musicFilter || freq <= 0) return;
    const o = ctx.createOscillator();
    const oSub = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    oSub.type = 'sine';
    o.frequency.setValueAtTime(freq, time);
    oSub.frequency.setValueAtTime(freq * 0.5, time);
    const peak = isOffbeat ? 0.088 : 0.14;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.9);
    o.connect(g); oSub.connect(g);
    g.connect(musicFilter);
    o.start(time); oSub.start(time);
    o.stop(time + dur * 2.1); oSub.stop(time + dur * 2.1);
  }

  function playPerc(kind, time, pan = 0) {
    if (!ctx || !musicFilter || !kind) return;
    if (kind === 1) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(145, time);
      o.frequency.exponentialRampToValueAtTime(46, time + 0.1);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.155, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
      o.connect(g); g.connect(musicFilter);
      o.start(time); o.stop(time + 0.17);
    } else if (kind === 2 || kind === 3) {
      const dur = kind === 3 ? 0.085 : 0.042;
      const count = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, count, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < count; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = kind === 3 ? 6400 : 4800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(kind === 3 ? 0.032 : 0.02, time + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      src.connect(filter); filter.connect(g);
      routePan(g, pan, musicFilter);
      src.start(time);
    } else if (kind === 4) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(760, time);
      o.frequency.exponentialRampToValueAtTime(340, time + 0.048);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.072, time + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
      o.connect(g);
      routePan(g, 0.14, musicFilter);
      o.start(time); o.stop(time + 0.07);
    }
  }

  function schedulerTick() {
    if (!ctx || !enabled || !musicEnabled || !currentTrackKey) return;
    if (ctx.state !== 'running') return;
    const track = TRACKS[currentTrackKey] || TRACKS.title;
    const effBpm = track.bpm * (urgent ? 1.11 : 1.0);
    const stepDur = 60 / effBpm / 2; // eighth note
    const targetDelay = Math.min(0.65, stepDur * 1.5);
    if (delayNode && Math.abs(targetDelay - lastDelayTarget) > 0.005) {
      lastDelayTarget = targetDelay;
      delayNode.delayTime.setTargetAtTime(targetDelay, ctx.currentTime, 0.18);
    }
    const horizon = 0.28;

    // Only recover if timer truly fell behind (e.g., background tab sleep)
    if (nextNoteTime < ctx.currentTime - 0.18) {
      nextNoteTime = ctx.currentTime + 0.06;
      debugResetCount++;
    }

    while (nextNoteTime < ctx.currentTime + horizon) {
      const len = track.lead.length;
      const i = stepIdx % len;
      const loopNum = Math.floor(stepIdx / len);
      const isPhraseB = loopNum % 2 === 1;
      const spb = track.stepsPerBar || 8;
      const barIdx = Math.floor(i / spb) % track.chords.length;
      const beatInBar = i % spb;
      const swingOffset = (i % 2 === 1) ? stepDur * (track.swing || 0) : 0;
      const t = nextNoteTime + swingOffset;

      const chord = track.chords[barIdx];
      if (beatInBar === 0) playPadChord(chord, t, stepDur * (spb / 8));

      const arpIdx = track.arpPattern[beatInBar % track.arpPattern.length] % chord.length;
      const arpPan = Math.sin(beatInBar * 0.9) * 0.48;
      playArp(hz(chord[arpIdx]), t, stepDur, track.arpVoice, arpPan);

      const leadF = hz(track.lead[i]);
      if (leadF > 0) playLead(leadF, t, stepDur, track.leadVoice, 1.0, -0.06);

      const harmF = hz(track.harmony[i]);
      if (harmF > 0) playLead(harmF, t, stepDur, track.harmVoice, 0.52, 0.28);

      // Phrase-B gentle celestial octave chime for evolving loop richness!
      if (isPhraseB && (beatInBar === 0 || (spb === 8 && beatInBar === 4) || (spb === 6 && beatInBar === 3)) && barIdx % 2 === 0) {
        playSparkleChime(hz(chord[beatInBar === 0 ? 3 : 2]), t, stepDur, beatInBar === 0 ? -0.45 : 0.45);
      }

      const rootF = hz(track.bassRoots[barIdx]);
      if (beatInBar === 0 || (spb === 8 && beatInBar === 4)) {
        playBass(rootF, t, stepDur, false);
      } else if ((spb === 8 && (beatInBar === 2 || beatInBar === 6)) || (spb === 6 && beatInBar === 3)) {
        playBass(rootF * 1.5, t, stepDur, true);
      }

      const p = track.perc[i % track.perc.length];
      if (p) playPerc(p, t, (beatInBar % 2 === 0 ? -0.22 : 0.24));

      if (urgent && beatInBar % 2 === 0) {
        const tick = ctx.createOscillator();
        const tg = ctx.createGain();
        tick.type = 'sine';
        tick.frequency.setValueAtTime(beatInBar % 4 === 0 ? 1480 : 1175, t);
        tg.gain.setValueAtTime(0.0001, t);
        tg.gain.linearRampToValueAtTime(0.028, t + 0.003);
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        tick.connect(tg); tg.connect(musicFilter);
        tick.start(t); tick.stop(t + 0.05);
      }

      nextNoteTime += stepDur;
      stepIdx++;
      debugScheduledCount++;

      // Smoothly auto-advance to the next song in the playlist at the end of the phrase!
      const totalSteps = len * getLoopsForTrack(track);
      if (autoAdvance && stepIdx >= totalSteps) {
        const curIdx = TRACK_ORDER.indexOf(currentTrackKey);
        const nextKey = TRACK_ORDER[(curIdx + 1) % TRACK_ORDER.length];
        currentTrackKey = nextKey;
        stepIdx = 0;
        debugAdvanceCount++;
        notifyTrackChange();
        break;
      }
    }
  }

  function startSequencer() {
    if (seqTimer) return;
    seqTimer = setInterval(schedulerTick, 25);
  }
  function stopSequencer() {
    if (seqTimer) { clearInterval(seqTimer); seqTimer = null; }
  }

  function setMusic(trackKey) {
    const nextKey = TRACKS[trackKey] ? trackKey : 'title';
    if (nextKey === currentTrackKey) {
      // Same track — NEVER reset stepIdx or nextNoteTime!
      if (enabled && musicEnabled && ctx && ctx.state === 'running') {
        if (!seqTimer || nextNoteTime < ctx.currentTime - 0.18) {
          nextNoteTime = ctx.currentTime + 0.06;
          debugResetCount++;
        }
        startSequencer();
        updateGainTargets();
      }
      return;
    }
    currentTrackKey = nextKey;
    stepIdx = 0;
    if (ctx && ctx.state === 'running') {
      nextNoteTime = ctx.currentTime + 0.06;
    }
    if (enabled && musicEnabled && ctx) startSequencer();
    notifyTrackChange();
  }

  function setUrgent(isUrgent) { urgent = !!isUrgent; }
  function duckMusic(isDucked) { ducked = !!isDucked; updateGainTargets(); }

  function setEnabled(val) {
    enabled = !!val;
    try { localStorage.setItem('sth_mc_sound', enabled ? '1' : '0'); } catch (_) {}
    if (enabled) {
      const ac = ensureCtx();
      play('select');
      if (musicEnabled && currentTrackKey) {
        if (ac && (!seqTimer || nextNoteTime < ac.currentTime - 0.14)) {
          nextNoteTime = ac.currentTime + 0.06;
        }
        startSequencer();
      }
    } else {
      stopSequencer();
    }
    updateGainTargets();
    return enabled;
  }

  function setMusicEnabled(val) {
    musicEnabled = !!val;
    try { localStorage.setItem('sth_mc_music', musicEnabled ? '1' : '0'); } catch (_) {}
    if (musicEnabled && enabled) {
      const ac = ensureCtx();
      if (currentTrackKey) {
        if (ac && (!seqTimer || nextNoteTime < ac.currentTime - 0.14)) {
          nextNoteTime = ac.currentTime + 0.06;
        }
        startSequencer();
      }
    } else {
      stopSequencer();
    }
    updateGainTargets();
    return musicEnabled;
  }

  function toggle() { return setEnabled(!enabled); }
  function toggleMusic() { return setMusicEnabled(!musicEnabled); }

  // Safe idempotent unlock: NEVER resets a running healthy sequencer clock!
  function unlock() {
    const ac = ensureCtx();
    if (!ac) return;
    if (enabled && musicEnabled && currentTrackKey) {
      if (ac.state === 'running' && (!seqTimer || nextNoteTime < ac.currentTime - 0.14)) {
        nextNoteTime = ac.currentTime + 0.06;
        debugResetCount++;
      }
      startSequencer();
    }
    updateGainTargets();
  }

  function play(name, param = 1) {
    if (!enabled) return;
    switch (name) {
      case 'select': {
        const j = 0.94 + Math.random() * 0.12;
        tone(660 * j, 860 * j, 0.065, 'triangle', 0.105);
        break;
      }
      case 'pinPop': {
        tone(523.25, 783.99, 0.09, 'sine', 0.105);
        tone(1046.5, 1318.5, 0.12, 'triangle', 0.055, 0.03, true);
        break;
      }
      case 'quip': {
        const j = 0.96 + Math.random() * 0.08;
        tone(680 * j, 920 * j, 0.075, 'sine', 0.08);
        tone(960 * j, 1240 * j, 0.09, 'triangle', 0.05, 0.045, true);
        break;
      }
      case 'coin': {
        tone(987.77, 987.77, 0.09, 'sine', 0.11, 0, true);
        tone(1318.51, 1318.51, 0.22, 'sine', 0.09, 0.07, true);
        break;
      }
      case 'wheelTick': {
        const p = 1 + Math.random() * 0.08;
        tone(820 * p, 520, 0.035, 'triangle', 0.075);
        break;
      }
      case 'wheelWin':
      case 'reward': {
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          tone(f, f * 1.01, 0.28, 'triangle', 0.095, i * 0.055, true);
        });
        break;
      }
      case 'levelStart': {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f * 1.01, 0.22, 'triangle', 0.09, i * 0.048, true));
        break;
      }
      case 'swap': {
        tone(340, 640, 0.09, 'sine', 0.085);
        noise(0.08, 1850, 1.4, 0.048);
        break;
      }
      case 'invalid': {
        tone(240, 175, 0.1, 'triangle', 0.115, 0);
        tone(185, 125, 0.14, 'triangle', 0.105, 0.11);
        noise(0.05, 600, 1.2, 0.045, 0.07);
        break;
      }
      case 'land': {
        const v = Math.min(1, Math.max(0.2, param || 0.5));
        tone(190 + v * 60, 95, 0.065, 'sine', 0.04 * v);
        break;
      }
      case 'match': {
        const idx = Math.min(SCALE.length - 1, Math.max(0, (param || 1) - 1));
        const base = SCALE[idx];
        tone(base, base * 1.02, 0.2, 'triangle', 0.125, 0, true);
        tone(base * 1.5, base * 1.5, 0.17, 'sine', 0.075, 0.025, true);
        tone(base * 2, base * 2, 0.26, 'sine', 0.06, 0.05, true);
        noise(0.06, 2600 + idx * 140, 2.0, 0.032, 0.01);
        break;
      }
      case 'praise': {
        const shift = param >= 6 ? 1.26 : param >= 4 ? 1.12 : 1.0;
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          tone(f * shift, f * shift, 0.36, 'sine', 0.078, i * 0.042, true);
        });
        break;
      }
      case 'specialCreate': {
        tone(523.25, 783.99, 0.14, 'triangle', 0.115, 0, true);
        tone(783.99, 1174.66, 0.18, 'sine', 0.115, 0.075, true);
        tone(1567.98, 2093.0, 0.34, 'sine', 0.095, 0.14, true);
        noise(0.18, 3400, 1.8, 0.042, 0.1);
        break;
      }
      case 'striped': {
        tone(1500, 240, 0.24, 'sawtooth', 0.06, 0);
        tone(720, 1780, 0.18, 'triangle', 0.09, 0.02);
        noise(0.26, 2500, 0.9, 0.105);
        break;
      }
      case 'wrapped': {
        tone(195, 48, 0.28, 'sine', 0.20, 0);
        noise(0.24, 720, 0.8, 0.135, 0);
        tone(290, 62, 0.32, 'triangle', 0.145, 0.17);
        noise(0.28, 1040, 0.9, 0.125, 0.17);
        break;
      }
      case 'colorBomb': {
        [523, 659, 784, 988, 1175, 1319, 1568, 1976, 2349].forEach((f, i) => {
          tone(f, f * 1.04, 0.26, 'sine', 0.072, i * 0.03, true);
        });
        noise(0.36, 3600, 1.5, 0.068, 0.04);
        break;
      }
      case 'duck': {
        tone(760, 1420, 0.08, 'triangle', 0.135, 0);
        tone(1340, 650, 0.11, 'triangle', 0.115, 0.08);
        tone(980, 1620, 0.12, 'sine', 0.082, 0.22);
        break;
      }
      case 'jelly': {
        const j = 0.9 + Math.random() * 0.28;
        tone(500 * j, 1080 * j, 0.09, 'sine', 0.095);
        break;
      }
      case 'frosting': {
        noise(0.12, 1550, 1.0, 0.115);
        tone(360, 175, 0.09, 'triangle', 0.08);
        break;
      }
      case 'lock': {
        tone(1160, 560, 0.075, 'square', 0.05, 0);
        tone(1520, 980, 0.11, 'triangle', 0.09, 0.04);
        break;
      }
      case 'blanket': {
        noise(0.18, 920, 1.2, 0.09);
        tone(290, 440, 0.12, 'sine', 0.07);
        break;
      }
      case 'ingredient': {
        tone(659.25, 659.25, 0.1, 'triangle', 0.115, 0, true);
        tone(880, 880, 0.1, 'triangle', 0.115, 0.08, true);
        tone(1318.51, 1318.51, 0.32, 'sine', 0.125, 0.16, true);
        tone(1567.98, 1567.98, 0.36, 'sine', 0.085, 0.22, true);
        break;
      }
      case 'snip': {
        tone(1950, 680, 0.05, 'triangle', 0.125, 0);
        tone(2350, 720, 0.065, 'triangle', 0.125, 0.085);
        break;
      }
      case 'shuffle': {
        noise(0.28, 1800, 0.9, 0.09);
        [440, 554, 659, 880, 1108].forEach((f, i) => {
          tone(f, f * 1.06, 0.085, 'triangle', 0.072, i * 0.05);
        });
        break;
      }
      case 'sugarCrush': {
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          tone(f, f, 0.32, 'triangle', 0.11, i * 0.07, true);
        });
        break;
      }
      case 'sugarArc': {
        tone(880, 1568, 0.09, 'sine', 0.078, 0, true);
        break;
      }
      case 'win': {
        [
          [523.25, 0, 0.2], [659.25, 0.1, 0.2], [783.99, 0.2, 0.22],
          [1046.5, 0.34, 0.65], [1318.51, 0.34, 0.65], [1567.98, 0.42, 0.58]
        ].forEach(([f, d, len]) => tone(f, f, len, 'triangle', 0.115, d, true));
        noise(0.2, 2400, 1.0, 0.08, 0.34);
        break;
      }
      case 'star': {
        const idx = Math.min(2, Math.max(0, (param || 1) - 1));
        const freqs = [783.99, 1046.5, 1318.51];
        tone(freqs[idx], freqs[idx] * 1.02, 0.36, 'sine', 0.125, 0, true);
        tone(freqs[idx] * 1.5, freqs[idx] * 1.5, 0.3, 'triangle', 0.072, 0.04, true);
        break;
      }
      case 'lose': {
        tone(392, 370, 0.22, 'triangle', 0.105, 0);
        tone(349.23, 330, 0.24, 'triangle', 0.105, 0.22);
        tone(293.66, 220, 0.48, 'triangle', 0.105, 0.46, true);
        break;
      }
      case 'zap': {
        tone(1600, 320, 0.22, 'sawtooth', 0.085, 0);
        tone(920, 2100, 0.18, 'triangle', 0.11, 0.04, true);
        noise(0.28, 3200, 1.1, 0.11, 0);
        break;
      }
      case 'portal': {
        tone(440, 1180, 0.16, 'sine', 0.08, 0, true);
        tone(880, 1620, 0.18, 'triangle', 0.06, 0.05, true);
        break;
      }
      case 'conveyor': {
        tone(220, 260, 0.08, 'triangle', 0.04, 0);
        break;
      }
      case 'bombTick': {
        tone(1320, 880, 0.06, 'square', 0.05, 0);
        break;
      }
      case 'bombBoom': {
        tone(160, 42, 0.48, 'sawtooth', 0.18, 0);
        noise(0.45, 620, 0.7, 0.16, 0);
        break;
      }
      case 'bossSabotage': {
        // Cheeky mischievous descending chuckle chord
        tone(440, 330, 0.12, 'square', 0.055, 0);
        tone(392, 294, 0.12, 'square', 0.055, 0.11);
        tone(330, 220, 0.22, 'sawtooth', 0.06, 0.22);
        break;
      }
      case 'timeWarn': {
        tone(1046.5, 1046.5, 0.055, 'sine', 0.075, 0);
        break;
      }
    }
  }

  function getTrackInfo(key) {
    const k = key || currentTrackKey || 'title';
    const t = TRACKS[k] || TRACKS.title;
    return { key: k, title: t.title, composer: t.composer };
  }

  function getAllTracks() {
    return TRACK_ORDER.map(k => ({ key: k, title: TRACKS[k].title, composer: TRACKS[k].composer }));
  }

  function cycleTrack() {
    const idx = TRACK_ORDER.indexOf(currentTrackKey || 'title');
    const nextKey = TRACK_ORDER[(idx + 1) % TRACK_ORDER.length];
    unlock();
    setMusic(nextKey);
    return getTrackInfo(nextKey);
  }

  function playTrack(key) {
    if (!TRACKS[key]) return getTrackInfo();
    unlock();
    setMusic(key);
    return getTrackInfo(key);
  }

  function setOnTrackChange(fn) {
    onTrackChangeCb = typeof fn === 'function' ? fn : null;
  }

  function setAutoAdvance(val) {
    autoAdvance = !!val;
  }

  return {
    play, toggle, toggleMusic, setEnabled, setMusicEnabled,
    setMusic, setUrgent, duckMusic, unlock,
    setOnTrackChange, setAutoAdvance,
    getTrackInfo, getAllTracks, cycleTrack, playTrack,
    isEnabled: () => enabled,
    isMusicEnabled: () => musicEnabled,
    getDebugStats: () => {
      const tr = TRACKS[currentTrackKey] || TRACKS.title;
      const len = tr.lead.length;
      const loopLengthSteps = len * getLoopsForTrack(tr);
      return {
        state: ctx ? ctx.state : 'uncreated',
        track: currentTrackKey,
        trackTitle: tr.title,
        stepIdx,
        loopsDone: Math.floor(stepIdx / len),
        loopLengthSteps,
        autoAdvance,
        advanceCount: debugAdvanceCount,
        running: !!seqTimer,
        resetCount: debugResetCount,
        scheduledCount: debugScheduledCount
      };
    }
  };
})();
