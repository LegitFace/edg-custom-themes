// Every setting lives here once. The page, the panel and share codes are all built from this list.
// Groups are [name, everyday options, fine-tuning options]. An option is id: [label, kind, default, css variable].
// Kinds: true = on/off · 'color' = a colour · 'tint' = a colour or '' for the theme's own · 'text' = a font name ·
//        [min, max, step, shown unit, factor, css unit] = a slider · { items, half } = a list to reorder · other objects = choices
const FONTS = { geist: 'Geist', inter: 'Inter', plex: 'IBM Plex Sans', source: 'Source Sans', atkinson: 'Atkinson (easy to read)', system: 'Device font', game: "Game's font", own: 'Another font' };
const FACES = { geist: '"EDG Geist"', inter: '"EDG Inter"', plex: '"EDG Plex"', source: '"EDG Source"', atkinson: '"EDG Atkinson"', game: '"Exo 2"' };
const PERCENT = (min, max, step = 5) => [min, max, step, '%', 0.01, ''];

const EDG = {
  groups: [
    ['Layout', {
      width: ['Page width', { narrow: 'Narrow', normal: 'Normal', full: 'Full', custom: 'Custom' }, 'normal'],
      pageW: ['Exact page width', [700, 2600, 20, 'px'], 1320, '--edg-page-w'],
      density: ['Spacing', { roomy: 'Roomy', normal: 'Normal', compact: 'Compact', custom: 'Custom' }, 'normal'],
      pad: ['Space inside sections', [0, 48, 1, 'px'], 20, '--edg-pad'],
      secGap: ['Space between sections', [0, 64, 2, 'px'], 24, '--edg-sec-gap'],
      row: ['Row height', [32, 80, 1, 'px'], 52, '--edg-row'],
      btnH: ['Button height', [28, 56, 1, 'px'], 40, '--edg-btn-h'],
      surface: ['Sections', { panels: 'Panels', raised: 'Raised', plain: 'Plain', custom: 'Custom' }, 'panels'],
      borderW: ['Border thickness', [0, 4, 1, 'px'], 1, '--edg-border-w'],
      shadow: ['Shadow', PERCENT(0, 100), 0, '--edg-shadow'],
      panelOp: ['Section opacity', [20, 100, 5, '%'], 100, '--edg-panel-op'],
      panelBlur: ['Blur behind sections', [0, 30, 1, 'px'], 0, '--edg-panel-blur'],
    }],
    ['Menu', {
      nav: ['Position', { top: 'Top bar', side: 'Sidebar', rail: 'Icons', bottom: 'Bottom bar' }, 'top'],
      side: ['Side', { left: 'Left', right: 'Right' }, 'left'],
      menu: ['Menu items', { items: { home: 'Home', collection: 'Collection', index: 'Cards', leaderboard: 'Leaderboard', clans: 'Clans', trading: 'Trading', duels: 'Duels', grading: 'Grading', support: 'Support us', holiday: 'Quests' } }, 'home,collection,index,leaderboard,clans,trading,duels,grading,support,holiday'],
    }, {
      sticky: ['Keep menu in view', true, true],
      icons: ['Icons next to names', true, false],
      menuW: ['Sidebar width', [150, 340, 2, 'px'], 224, '--edg-menu-w'],
      barH: ['Top bar height', [40, 90, 1, 'px'], 56, '--edg-bar-h'],
      menuText: ['Menu text size', PERCENT(70, 150), 100, '--edg-menu-text'],
      menuBg: ['Menu background', 'tint', '', '--edg-menu-bg'],
      menuInk: ['Menu text colour', 'tint', '', '--edg-menu-ink'],
      logo: ['Logo', true, true],
      packchip: ['Pack counter', true, true],
      discord: ['Discord button', true, true],
      beta: ['Beta label', true, true],
    }],
    ['Home page', {
      home: ['Style', { standard: 'Standard', dashboard: 'Dashboard', slim: 'Slim packs', focus: 'Packs only' }, 'standard'],
      blocks: ['Sections', { items: { packs: 'Packs', collection: 'Your collection', trades: 'Recent trades', pulls: 'Community pulls' }, half: ['collection', 'trades', 'pulls'] }, 'packs,collection,trades~,pulls~'],
      hero: ['Panel behind the packs', true, false],
      packSize: ['Pack size', PERCENT(50, 170), 100, '--edg-pack'],
    }, {
      tiers: ['Rarity progress', true, true],
      stats: ['Collection stats', true, true],
      recent: ['Recently collected', true, true],
      timer: ['Next pack timer', true, true],
      extras: ['Invite and code box', true, true],
      synced: ['Last synced note', true, true],
    }],
    ['Colour', {
      mode: ['Brightness', { auto: 'Match device', light: 'Light', dark: 'Dark' }, 'dark'],
      palette: ['Greys', { neutral: 'Neutral', slate: 'Cool', stone: 'Warm', pure: 'High contrast' }, 'neutral'],
      accent: ['Accent', 'color', '#5b8cff'],
      rarity: ['Rarity colours', { standard: 'Standard', soft: 'Soft', safe: 'Colour-blind friendly', custom: 'Custom' }, 'standard'],
      c1: ['Common', 'color', '#9ca3af', '--c1'], c2: ['Uncommon', 'color', '#22c55e', '--c2'], c3: ['Rare', 'color', '#3b82f6', '--c3'], c4: ['Epic', 'color', '#a855f7', '--c4'],
      c5: ['Legendary', 'color', '#fbbf24', '--c5'], c6: ['Mythic', 'color', '#f43f5e', '--c6'], c7: ['Apex', 'color', '#fde68a', '--c7'], c8: ['Limited', 'color', '#2dd4bf', '--c8'],
    }, {
      cBg: ['Page background', 'tint', '', '--bg'],
      cSurface: ['Sections', 'tint', '', '--surface'],
      cRaised: ['Buttons', 'tint', '', '--raised'],
      cText: ['Text', 'tint', '', '--text'],
      cMuted: ['Quiet text', 'tint', '', '--muted'],
      cLine: ['Lines and borders', 'tint', '', '--line'],
      cLink: ['Links', 'tint', '', '--accent'],
    }],
    ['Background', {
      backdrop: ['Background', { plain: 'Plain', glow: 'Soft glow', gradient: 'Gradient', game: "Game's picture", own: 'My picture' }, 'plain'],
      grad1: ['First colour', 'color', '#1b2440', '--edg-grad1'],
      grad2: ['Second colour', 'color', '#0f0f11', '--edg-grad2'],
      gradAngle: ['Direction', [0, 360, 5, '°', 1, 'deg'], 160, '--edg-angle'],
      dim: ['Fade picture', [0, 90, 5, '%'], 60, '--backdrop-dim'],
      fit: ['Picture size', { cover: 'Fill', contain: 'Whole picture', tile: 'Repeat' }, 'cover'],
      picBlur: ['Blur picture', [0, 40, 1, 'px'], 0, '--edg-pic-blur'],
      sheet: ['Cover behind content', [0, 100, 1, '%'], 89, '--edg-sheet'],
    }],
    ['Liquid glass', {
      glass: ['Where', { off: 'Off', bars: 'Menu and pop-ups', all: 'Everything' }, 'off'],
      float: ['Floating menu', true, true],
      bend: ['Bend', PERCENT(0, 100, 1), 60],
      tint: ['Tint', [0, 95, 1, '%'], 34, '--edg-tint'],
      frost: ['Frost', [0, 24, 0.5, 'px'], 9],
    }, {
      edge: ['Width of the curved edge', [4, 60, 1, 'px'], 22],
      fringe: ['Colour fringe', PERCENT(0, 100), 40],
      shine: ['Shine on the rim', PERCENT(0, 150), 100],
    }],
    ['Cards', {
      view: ['Collection view', { grid: 'Grid', list: 'List' }, 'grid'],
      size: ['Card size', [80, 400, 2, 'px'], 170, '--size'],
      cols: ['Cards per row', { auto: 'Automatic', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 12: '12' }, 'auto', '--cols'],
      gap: ['Gap between cards', [0, 48, 1, 'px'], 14, '--gap'],
    }, {
      face: ['Card style', { game: 'Original', clean: 'Clean', cover: 'Full art', framed: 'Framed', minimal: 'Minimal' }, 'game'],
      foil: ['Holo effect', { full: 'Full', subtle: 'Subtle', off: 'Off' }, 'full'],
      tilt: ['Tilt under the mouse', true, true],
      copies: ['Copy counts', true, true],
      stars: ['Favourite stars', true, true],
    }],
    ['Text', {
      font: ['Font', FONTS, 'geist'],
      fontName: ['Name of a font on your device', 'text', ''],
      text: ['Text size', PERCENT(80, 140), 100, '--scale'],
    }, {
      headFont: ['Heading font', { same: 'Same as text', ...FONTS }, 'same'],
      headName: ['Name of the heading font', 'text', ''],
      headSize: ['Heading size', PERCENT(70, 200), 100, '--edg-head'],
      headWeight: ['Heading thickness', [400, 700, 50, ''], 600, '--edg-head-w'],
      weight: ['Text thickness', [400, 700, 50, ''], 400, '--edg-weight'],
      lineH: ['Line height', PERCENT(110, 200), 150, '--edg-line-h'],
      spacing: ['Letter spacing', [-4, 12, 1, '', 0.01, 'em'], 0, '--edg-spacing'],
      caps: ['Capital-letter labels', true, false],
    }],
    ['Buttons and corners', {
      corners: ['Rounded corners', [0, 32, 1, 'px'], 10, '--corner'],
      btnShape: ['Button shape', { match: 'Match corners', square: 'Square', pill: 'Pill' }, 'match'],
      btnStyle: ['Main buttons', { filled: 'Filled', soft: 'Soft', outline: 'Outline' }, 'filled'],
    }],
    ['Extras', {
      splash: ['Loading screen', true, true],
      winter: ['Holiday decorations', true, false],
      motion: ['Animations', true, true],
      turn: ['Smooth page changes', true, true],
      wheel: ['Smooth mouse wheel', true, true],
      glide: ['Scroll softness', [1, 10, 1, ''], 5],
      wheelStep: ['Scroll distance', PERCENT(50, 250), 100],
      messages: ['Messages button', true, true],
      footer: ['Footer', true, true],
    }],
  ],

  // Options that only make sense next to another choice
  when: {
    pageW: (s) => s.width === 'custom',
    pad: (s) => s.density === 'custom', secGap: (s) => s.density === 'custom', row: (s) => s.density === 'custom', btnH: (s) => s.density === 'custom',
    borderW: (s) => s.surface === 'custom', shadow: (s) => s.surface === 'custom', panelOp: (s) => s.surface === 'custom', panelBlur: (s) => s.surface === 'custom' && s.panelOp < 100,
    side: (s) => s.nav === 'side' || s.nav === 'rail', menuW: (s) => s.nav === 'side', sticky: (s) => s.nav === 'top' || s.nav === 'bottom', barH: (s) => s.nav === 'top' || s.nav === 'bottom', icons: (s) => s.nav === 'top',
    blocks: (s) => s.home !== 'focus',
    c1: (s) => s.rarity === 'custom', c2: (s) => s.rarity === 'custom', c3: (s) => s.rarity === 'custom', c4: (s) => s.rarity === 'custom', c5: (s) => s.rarity === 'custom', c6: (s) => s.rarity === 'custom', c7: (s) => s.rarity === 'custom', c8: (s) => s.rarity === 'custom',
    grad1: (s) => /^g(low|rad)/.test(s.backdrop), grad2: (s) => /^g(low|rad)/.test(s.backdrop), gradAngle: (s) => s.backdrop === 'gradient',
    dim: (s) => s.backdrop === 'game' || s.backdrop === 'own', picBlur: (s) => s.backdrop === 'game' || s.backdrop === 'own', sheet: (s) => s.backdrop === 'game' || s.backdrop === 'own', fit: (s) => s.backdrop === 'own',
    hero: (s) => s.home === 'standard' || s.home === 'focus', turn: (s) => s.motion, glide: (s) => s.wheel, wheelStep: (s) => s.wheel, float: (s) => s.glass !== 'off', bend: (s) => s.glass !== 'off', tint: (s) => s.glass !== 'off', frost: (s) => s.glass !== 'off', edge: (s) => s.glass !== 'off', fringe: (s) => s.glass !== 'off', shine: (s) => s.glass !== 'off',
    cols: (s) => s.view === 'grid', size: (s) => s.view === 'list' || s.cols === 'auto', gap: (s) => s.view === 'grid',
    fontName: (s) => s.font === 'own', headName: (s) => s.headFont === 'own',
  },

  // A preset only lists what differs from the defaults above.
  presets: {
    standard: ['Standard', {}],
    workspace: ['Workspace', { nav: 'side', palette: 'slate' }],
    dashboard: ['Dashboard', { nav: 'rail', home: 'dashboard', width: 'full', density: 'compact', size: 150 }],
    daylight: ['Daylight', { mode: 'light', surface: 'raised', accent: '#2563eb', corners: 14 }],
    ledger: ['Ledger', { mode: 'light', nav: 'side', menuW: 208, view: 'list', surface: 'plain', density: 'compact', accent: '#0f766e', corners: 6 }],
    showcase: ['Showcase', { palette: 'pure', size: 250, gap: 20, width: 'full', surface: 'plain', accent: '#e5e5e5', corners: 12 }],
    compact: ['Compact', { nav: 'side', menuW: 208, home: 'slim', density: 'compact', size: 130, gap: 10, width: 'full', accent: '#22b07d', corners: 6 }],
    focus: ['Focus', { palette: 'stone', nav: 'bottom', home: 'focus', width: 'narrow', surface: 'plain', density: 'roomy', accent: '#d08a3c', corners: 12 }],
    glass: ['Glass', { glass: 'all', nav: 'bottom', backdrop: 'glow', grad1: '#3b3b4a', grad2: '#23232e', accent: '#f2f2f7', corners: 18, btnShape: 'pill' }],
  },

  get options() { return Object.assign({}, ...this.groups.flatMap(([, main, more]) => [main, more ?? {}])); },
  get defaults() { return Object.fromEntries(Object.entries(this.options).map(([k, o]) => [k, o[2]])); },
  preset(id) { return { ...this.defaults, ...this.presets[id]?.[1] }; },

  // Lists are saved as text: "home,-clans,trades~" means home shown, clans hidden, trades shown at half width.
  list(key, text) {
    const [, kind, normal] = this.options[key];
    const out = [];
    for (const part of `${text},${normal}`.split(',')) {
      const m = /^(-?)([a-z]+)(~?)$/.exec(part);
      if (m && Object.hasOwn(kind.items, m[2]) && !out.some((i) => i.id === m[2])) out.push({ id: m[2], on: !m[1], half: !!m[3] && !!kind.half?.includes(m[2]) });
    }
    return out;
  },
  unlist: (list) => list.map((i) => `${i.on ? '' : '-'}${i.id}${i.half ? '~' : ''}`).join(','),

  isColor: (v) => /^#[0-9a-f]{6}$/i.test(v),
  fits(kind, v) {
    if (kind === true) return typeof v === 'boolean';
    if (kind === 'color') return this.isColor(v);
    if (kind === 'tint') return v === '' || this.isColor(v);
    if (kind === 'text') return typeof v === 'string' && /^[\p{L}\p{N} ._-]{0,40}$/u.test(v);
    if (Array.isArray(kind)) return Number.isFinite(v) && v >= kind[0] && v <= kind[1];
    return typeof v === 'string' && Object.hasOwn(kind, v);
  },

  // Anything unknown becomes the default, so a bad share code can never put odd values on the page.
  clean(s) {
    s = s && typeof s === 'object' ? { ...s } : {};
    // Three on/off settings became part of the two lists in version 0.3
    if (s.support === false && !s.menu) s.menu = `${this.options.menu[2]}`.replace('support', '-support');
    if ((s.trades === false || s.pulls === false) && !s.blocks) s.blocks = `packs,collection,${s.trades === false ? '-' : ''}trades~,${s.pulls === false ? '-' : ''}pulls~`;
    return Object.fromEntries(Object.entries(this.options).map(([k, [, kind, normal]]) => {
      const v = Object.hasOwn(s, k) ? s[k] : normal;
      if (kind.items) return [k, this.unlist(this.list(k, typeof v === 'string' ? v.slice(0, 300) : ''))];
      return [k, this.fits(kind, v) ? v : normal];
    }));
  },
  same(a, b) { return JSON.stringify(this.clean(a)) === JSON.stringify(this.clean(b)); },
  encode(s) {
    const d = this.defaults;
    return 'EDG2-' + btoa(unescape(encodeURIComponent(JSON.stringify(Object.fromEntries(Object.entries(this.clean(s)).filter(([k, v]) => v !== d[k])))))).replace(/=+$/, '');
  },
  decode(code) {
    if (!/^EDG2-/.test(code.trim())) return null;
    try { return this.clean(JSON.parse(decodeURIComponent(escape(atob(code.trim().slice(5)))))); } catch { return null; }
  },

  // The css for one slider or colour
  value([, kind, , name], v) {
    if (!name || v === '' || v === 'auto') return '';
    if (Array.isArray(kind)) return `${name}:${kind[4] === undefined ? v : Number((v * kind[4]).toFixed(4))}${kind[5] ?? kind[3]};`;
    return `${name}:${v};`;
  },
  face: (id, name) => `${id === 'own' && name ? `"${name}",` : FACES[id] ? `${FACES[id]},` : ''}system-ui,sans-serif`,

  // Changes made to single parts of the page with "Pick on page". An empty value means "leave as it is".
  editProps: {
    hide: ['Hide it', true],
    color: ['Text colour', 'tint'],
    bg: ['Background', 'tint'],
    border: ['Border colour', 'tint'],
    size: ['Size', [30, 300, 5, '%']],
    weight: ['Text thickness', [300, 800, 50, '']],
    pad: ['Space inside', [0, 80, 1, 'px']],
    corner: ['Rounded corners', [0, 80, 1, 'px']],
    opacity: ['Opacity', [5, 100, 5, '%']],
  },
  cleanEdits(list) {
    return (Array.isArray(list) ? list : []).slice(0, 200).flatMap((e) => {
      if (!e || typeof e.sel !== 'string' || !/^[\w\-.#>:()[\]="/ ]{1,240}$/.test(e.sel)) return [];
      const out = { sel: e.sel, name: String(e.name ?? e.sel).slice(0, 40), page: /^[a-z-]{1,20}$/.test(e.page) ? e.page : '', off: e.off === true };
      for (const [k, [, kind]] of Object.entries(this.editProps)) if (e[k] !== undefined && e[k] !== '' && e[k] !== false && this.fits(kind, e[k])) out[k] = e[k];
      return [out];
    });
  },
  editCss(e, prefix) {
    const p = [e.hide && 'display:none', e.color && `color:${e.color}`, e.bg && `background:${e.bg}`, e.border && `border:1px solid ${e.border}`, e.size && `zoom:${e.size / 100}`,
      e.weight && `font-weight:${e.weight}`, e.pad !== undefined && `padding:${e.pad}px`, e.corner !== undefined && `border-radius:${e.corner}px`, e.opacity && `opacity:${e.opacity / 100}`].filter(Boolean);
    return e.off || !p.length ? '' : `${prefix}${e.page ? `[data-edg-page="${e.page}"]` : ''} ${e.sel}{${p.join(';')}}`;
  },
};
if (typeof module !== 'undefined') module.exports = EDG;
