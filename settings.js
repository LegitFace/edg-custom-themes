// Every setting lives here once. The page, the panel and share codes are all built from this list.
// Options are id: [label, choices | range | true/false, default].
const EDG = {
  groups: [
    ['Layout', {
      nav: ['Menu', { top: 'Top bar', side: 'Sidebar', rail: 'Icons', bottom: 'Bottom bar' }, 'top'],
      home: ['Home page', { standard: 'Standard', dashboard: 'Dashboard', slim: 'Slim packs', focus: 'Packs only' }, 'standard'],
      width: ['Page width', { narrow: 'Narrow', normal: 'Normal', full: 'Full' }, 'normal'],
      density: ['Spacing', { roomy: 'Roomy', normal: 'Normal', compact: 'Compact' }, 'normal'],
      surface: ['Sections', { panels: 'Panels', raised: 'Raised', plain: 'Plain' }, 'panels'],
      sticky: ['Keep menu in view', true, true],
    }],
    ['Colour', {
      mode: ['Brightness', { auto: 'Match device', light: 'Light', dark: 'Dark' }, 'dark'],
      palette: ['Greys', { neutral: 'Neutral', slate: 'Cool', stone: 'Warm', pure: 'High contrast' }, 'neutral'],
      accent: ['Accent', 'color', '#5b8cff'],
      rarity: ['Rarity colours', { standard: 'Standard', soft: 'Soft', safe: 'Colour-blind friendly' }, 'standard'],
      backdrop: ['Background', { plain: 'Plain', game: "Game's picture", own: 'My picture' }, 'plain'],
      dim: ['Darken or lighten picture', [0, 90, 5, '%'], 60],
    }],
    ['Cards', {
      face: ['Card style', { game: 'Original', clean: 'Clean', cover: 'Full art', framed: 'Framed', minimal: 'Minimal' }, 'game'],
      view: ['Collection view', { grid: 'Grid', list: 'List' }, 'grid'],
      size: ['Card size', [100, 300, 10, 'px'], 170],
      gap: ['Gap between cards', [4, 32, 2, 'px'], 14],
      foil: ['Holo effect', { full: 'Full', subtle: 'Subtle', off: 'Off' }, 'full'],
      copies: ['Show copy counts', true, true],
    }],
    ['Text and shape', {
      font: ['Font', { geist: 'Geist', inter: 'Inter', plex: 'IBM Plex Sans', source: 'Source Sans', atkinson: 'Atkinson (easy to read)', system: 'Device font', game: "Game's font" }, 'geist'],
      text: ['Text size', [90, 125, 5, '%'], 100],
      corners: ['Rounded corners', [0, 20, 1, 'px'], 10],
      caps: ['Capital-letter labels', true, false],
    }],
    ['Show', {
      stats: ['Collection stats', true, true],
      recent: ['Recently collected', true, true],
      trades: ['Recent trades', true, true],
      pulls: ['Community pulls', true, true],
      extras: ['Invite and code box', true, true],
      discord: ['Discord button', true, true],
      support: ['Support us link', true, true],
      messages: ['Messages button', true, true],
      footer: ['Footer', true, true],
      splash: ['Loading screen', true, true],
      winter: ['Holiday decorations', true, false],
      motion: ['Animations', true, true],
    }],
  ],

  // A preset only lists what differs from the defaults above.
  presets: {
    standard: ['Standard', {}],
    workspace: ['Workspace', { nav: 'side', palette: 'slate' }],
    dashboard: ['Dashboard', { nav: 'rail', home: 'dashboard', width: 'full', density: 'compact', size: 150 }],
    daylight: ['Daylight', { mode: 'light', surface: 'raised', accent: '#2563eb', corners: 14 }],
    ledger: ['Ledger', { mode: 'light', nav: 'side', view: 'list', surface: 'plain', density: 'compact', accent: '#0f766e', corners: 6 }],
    showcase: ['Showcase', { palette: 'pure', size: 250, gap: 20, width: 'full', surface: 'plain', accent: '#e5e5e5', corners: 12 }],
    compact: ['Compact', { nav: 'side', home: 'slim', density: 'compact', size: 130, gap: 10, width: 'full', accent: '#22b07d', corners: 6 }],
    focus: ['Focus', { palette: 'stone', nav: 'bottom', home: 'focus', width: 'narrow', surface: 'plain', density: 'roomy', accent: '#d08a3c', corners: 12 }],
  },

  get options() { return Object.assign({}, ...this.groups.map(([, o]) => o)); },
  get defaults() { return Object.fromEntries(Object.entries(this.options).map(([k, o]) => [k, o[2]])); },
  preset(id) { return { ...this.defaults, ...this.presets[id][1] }; },

  // Anything unknown becomes the default, so a bad share code can never put odd values on the page.
  clean(s) {
    s = s && typeof s === 'object' ? s : {};
    return Object.fromEntries(Object.entries(this.options).map(([k, [, kind, normal]]) => {
      const v = Object.hasOwn(s, k) ? s[k] : normal;
      let ok;
      if (kind === true) ok = typeof v === 'boolean';
      else if (kind === 'color') ok = /^#[0-9a-f]{6}$/i.test(v);
      else if (Array.isArray(kind)) ok = Number.isFinite(v) && v >= kind[0] && v <= kind[1];
      else ok = typeof v === 'string' && Object.hasOwn(kind, v);
      return [k, ok ? v : normal];
    }));
  },
  same(a, b) { return JSON.stringify(this.clean(a)) === JSON.stringify(this.clean(b)); },
  encode(s) {
    const d = this.defaults;
    return 'EDG2-' + btoa(JSON.stringify(Object.fromEntries(Object.entries(this.clean(s)).filter(([k, v]) => v !== d[k])))).replace(/=+$/, '');
  },
  decode(code) {
    if (!/^EDG2-/.test(code.trim())) return null;
    try { return this.clean(JSON.parse(atob(code.trim().slice(5)))); } catch { return null; }
  },
};
if (typeof module !== 'undefined') module.exports = EDG;
