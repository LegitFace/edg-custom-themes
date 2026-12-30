// Marks <html> with the chosen settings; the style sheets do the rest. It never clicks, plays or sends anything to the game.
const root = document.documentElement;
const style = document.createElement('style');
const photo = document.createElement('style');
const own = document.createElement('style');
const lightDevice = matchMedia('(prefers-color-scheme: light)');
const ALL = `html:not(${'#x'.repeat(24)})`;
let latest = {};

// Black or white text, whichever reads better on the chosen accent
const inkOn = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#000' : '#fff';
};
const mark = (key, value) => { root.dataset[`edg${key[0].toUpperCase()}${key.slice(1)}`] = value; };
const page = () => location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
const put = (el, css) => { if (el.textContent !== css) el.textContent = css; if (!el.isConnected) root.append(el); };

// Order, visibility and width of the menu items and home page sections
const PLACES = { packs: '.home > .hero', collection: '#homeRest > .sec', trades: '.home .split > .sec:first-child', pulls: '#homePulls' };
function listCss(s) {
  const menu = EDG.list('menu', s.menu).map((m, i) => `nav.main a[href="#/${m.id === 'home' ? '' : m.id}"]{order:${i};${m.on ? '' : 'display:none;'}}`);
  const blocks = EDG.list('blocks', s.blocks), shown = blocks.filter((b) => b.on);
  // A half-width section only stays half if the next one can sit beside it
  const half = new Set();
  for (let i = 0; i < shown.length - 1; i++) if (shown[i].half && shown[i + 1].half) { half.add(shown[i].id).add(shown[i + 1].id); i++; }
  mark('packs', !shown.some((b) => b.id === 'packs') ? 'off' : shown[0].id === 'packs' ? 'first' : 'later');
  return [...menu, ...blocks.map((b, i) => `${PLACES[b.id]}{order:${i};${half.has(b.id) ? '--edg-span:span 1;' : ''}${b.on || s.home === 'focus' ? '' : 'display:none;'}}`)].map((r) => `${ALL} ${r}`).join('');
}

function apply({ settings, picture, off, edits, css }) {
  for (const k of Object.keys(root.dataset)) if (k.startsWith('edg')) delete root.dataset[k];
  if (off) { for (const e of [style, photo, own]) e.remove(); if (document.body) { Glass(null); Scroll(null); } return; }
  const s = EDG.clean(settings);
  if (s.mode === 'auto') s.mode = lightDevice.matches ? 'light' : 'dark';
  // A white accent would vanish on a white page, and a black one on a black page
  const rgb = s.accent.match(/[\da-f]{2}/gi).map((x) => parseInt(x, 16));
  if (s.mode === 'light' && Math.min(...rgb) > 215) s.accent = '#1c1c1e'; else if (s.mode === 'dark' && Math.max(...rgb) < 40) s.accent = '#f2f2f7';
  const mine = typeof picture === 'string' && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(picture);
  if (s.backdrop === 'own' && !mine) s.backdrop = 'plain';
  root.dataset.edg = '';
  mark('page', page());
  let vars = `--edg-tint-user:${s.tint}%;--edg-accent:${s.accent};--edg-ink:${inkOn(s.accent)};--body:${EDG.face(s.font, s.fontName)};--display:${s.headFont === 'same' ? 'var(--body)' : EDG.face(s.headFont, s.headName)};`;
  for (const [k, option] of Object.entries(EDG.options)) {
    const kind = option[1];
    if (kind === true) mark(k, s[k] ? 'on' : 'off');
    else if (typeof kind === 'object' && !Array.isArray(kind) && !kind.items) mark(k, s[k]);
    if (!/^c\d$/.test(k) || s.rarity === 'custom') vars += EDG.value(option, s[k]);
  }
  put(style, `${ALL}{${vars}}${listCss(s)}${EDG.cleanEdits(edits).map((e) => EDG.editCss(e, ALL)).join('')}`);
  put(photo, s.backdrop === 'own' ? `${ALL}{--picture:url(${picture})}` : '');
  const glass = () => Glass(s.glass === 'off' ? null : { all: s.glass === 'all', hero: s.hero + s.home, picture: s.backdrop === 'own' || s.backdrop === 'game', motion: s.motion, bend: s.bend / 100, edge: s.edge, frost: s.frost, fringe: s.fringe / 100, shine: s.shine / 100, corner: s.corners });
  if (document.body) { glass(); Scroll(s.wheel ? { pull: 26 - s.glide * 2, distance: s.wheelStep / 100 } : null); } else addEventListener('DOMContentLoaded', () => apply(latest), { once: true });
  // Nested, so a plain ".btn { }" is strong enough to win
  put(own, typeof css === 'string' && css.trim() ? `${ALL}{${css}\n}` : '');
}

const saved = () => chrome.storage.local.get(['settings', 'picture', 'off', 'edits', 'css']);
saved().then((s) => apply((latest = s)));
chrome.storage.onChanged.addListener(async () => apply((latest = await saved())));
lightDevice.addEventListener('change', () => apply(latest));
addEventListener('hashchange', () => { if ('edg' in root.dataset) mark('page', page()); });

// The game keeps the old page up, marked "leaving", until the next one is ready, then swaps them in one frame. Ease the new one in.
// A page that only refreshes its data is swapped too, but without that mark, so it stays still.
const pages = new MutationObserver((changes) => {
  if (root.dataset.edgTurn !== 'on' || root.dataset.edgMotion !== 'on' || calm()) return;
  const old = changes.flatMap((c) => [...c.addedNodes]).some((n) => n.className === 'building') && document.querySelector('main.leaving');
  if (old) Glass.fade(old, [1, 0.35], { duration: 160, easing: 'ease-out', fill: 'forwards' });
  if (!changes.some((c) => [...c.removedNodes].some((n) => n.className === 'leaving'))) return;
  const page = document.getElementById('main');
  if (!page) return;
  Glass.fade(page, [0.3, 1], { duration: 280, easing: 'ease-out' });
  page.animate({ transform: ['translateY(12px)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
});
const watchPages = () => { const app = document.getElementById('app'); if (app) pages.observe(app, { childList: true }); };
if (document.body) watchPages(); else addEventListener('DOMContentLoaded', watchPages, { once: true });

// ---- Pick on page: point at something, click it, and the panel gets a way to describe it. The game never sees the click.
const NAMES = { '.hero': 'Packs area', '.hero-count': 'Pack count', '.hero-pack': 'Packs', '.more-packs': 'Timer and codes', '.ring': 'Next pack timer', '.redeem-form': 'Code box', '#homePulls': 'Community pulls', '.tier-bar': 'Rarity bar', '.tier-counts': 'Rarity counts',
  '.progress-stats': 'Stats', '.progress-stat': 'Stat', '.home-row': 'Recently collected', '.sec': 'Section', '.sec-head': 'Section title bar', '.sec-body': 'Section content', '.split': 'Trades and pulls', '#homeRest': 'Everything below the packs', '.card': 'Card', '.card-wrap': 'Card and star', '.card-grid': 'Card grid', '.card-name': 'Card name',
  '.copies-chip': 'Copy count', '.fav-star': 'Favourite star', '.page-head': 'Page title', '.filter-bar': 'Filters', '.filter-head': 'Results bar', '.filter-search': 'Search box', '.btn.primary': 'Main button', '.btn': 'Button', '#header': 'Menu bar', '#nav': 'Menu', '.logo': 'Logo', '.pack-chip': 'Pack counter', '#bell': 'Notifications',
  '#userBtn': 'Account picture', '.discord-link': 'Discord button', '.dm-btn': 'Messages button', '.top-right': 'Account corner', '.rank-card': 'Ranking row', '.rank-list': 'Ranking', '.list-row': 'Row', '.idx-row': 'Table row', '.table-wrap': 'Table', '.profile-head': 'Profile header', '.profile-banner': 'Banner', '.badge-grid': 'Badges', '.badge': 'Badge', '.site': 'Footer', '.attribution': 'Last synced note' };
// Layout helpers and passing states say nothing about what an element is
const VAGUE = /^(flex|inline|grid|block|row|col|contents|relative|absolute|sticky|fixed|static|items|justify|self|place|gap|p|m|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr|w|h|min|max|size|text|font|leading|tracking|whitespace|truncate|overflow|break|opacity|border|rounded|bg|shadow|z|order|grow|shrink|basis|small|muted|wide|ground|section|on|open|active|selected|holo|none|you|new|nowrap|t|p1|p2|p3)(-|$)|[^\w-]|\d{3}/;
const words = (el) => [...el.classList].filter((c) => !VAGUE.test(c)).slice(0, 2);

function selfSelector(el) {
  if (el.id && /^[a-zA-Z][\w-]*$/.test(el.id) && !/\d/.test(el.id)) return `#${el.id}`;
  const link = el.matches('nav.main a') && el.getAttribute('href');
  if (link && /^#\/[\w-]*$/.test(link)) return `nav.main a[href="${link}"]`;
  const w = words(el);
  return w.length ? `.${w.join('.')}` : '';
}
function describe(el) {
  const self = selfSelector(el), tag = el.localName;
  const parent = el.parentElement && el.parentElement !== document.body ? el.parentElement : null;
  const twins = parent ? [...parent.children].filter((c) => c.localName === tag) : [];
  const nth = twins.length > 1 ? `:nth-of-type(${twins.indexOf(el) + 1})` : '';
  let holder = parent;
  while (holder && !selfSelector(holder)) holder = holder.parentElement;
  const near = holder && selfSelector(holder);
  const all = self || (near ? `${near} ${tag}` : tag);
  // "This one": the nearest named part around it, then its place inside
  const up = parent && selfSelector(parent);
  const one = self.startsWith('#') || self.startsWith('nav') ? self : up ? `${up} > ${self || tag}${nth}` : near ? `${near} ${self || tag}${nth}` : all;
  const known = NAMES[self] ?? NAMES[`.${words(el)[0]}`];
  const text = el.children.length ? '' : el.textContent.trim().slice(0, 24);
  const plain = (words(el)[0] ?? { a: 'Link', b: 'Bold text', p: 'Text', span: 'Text', img: 'Picture', button: 'Button', h1: 'Title', h2: 'Title', h3: 'Title', input: 'Text box', svg: 'Icon' }[tag] ?? 'Box').replace(/[-_]/g, ' ');
  return { name: known ?? (text ? `“${text}”` : plain[0].toUpperCase() + plain.slice(1)), one, all, count: document.querySelectorAll(all).length };
}

// Any css colour as numbers, or as #rrggbb ('' when it is see-through)
const pixel = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
function rgba(color) {
  pixel.clearRect(0, 0, 1, 1); pixel.fillStyle = '#0000'; pixel.fillStyle = color; pixel.fillRect(0, 0, 1, 1);
  return [...pixel.getImageData(0, 0, 1, 1).data];
}
const hex = (color) => { const [r, g, b, a] = rgba(color); return a < 128 ? '' : `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`; };
// What a part looks like now, so its sliders start from there
function look(el) {
  const s = getComputedStyle(el), px = (v) => Math.round(parseFloat(v)) || 0;
  return { color: hex(s.color), bg: hex(s.backgroundColor), border: px(s.borderTopWidth) ? hex(s.borderTopColor) : '', weight: Number(s.fontWeight), pad: px(s.paddingTop), corner: px(s.borderTopLeftRadius), opacity: Math.round(s.opacity * 100), size: Math.round((parseFloat(s.zoom) || 1) * 100) };
}

let stopPicking = null;
function pick() {
  stopPicking?.();
  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none';
  const shade = host.attachShadow({ mode: 'closed' });
  shade.innerHTML = `<style>
    #box { position: fixed; border: 2px solid #4c8dff; background: #4c8dff26; border-radius: 4px; box-shadow: 0 0 0 1px #fffa; display: none; }
    #tag, #bar { position: fixed; font: 600 13px/1.3 system-ui, sans-serif; color: #fff; background: #1b1b1f; border-radius: 7px; padding: 6px 10px; box-shadow: 0 6px 20px #0008; }
    #tag { display: none; white-space: nowrap; } #bar { left: 50%; top: 14px; translate: -50%; padding: 10px 16px; }
  </style><div id="box"></div><div id="tag"></div><div id="bar" role="status">Click the part you want to change. Press Esc to cancel.</div>`;
  const box = shade.getElementById('box'), tag = shade.getElementById('tag');
  const cursor = document.createElement('style');
  cursor.textContent = '*{cursor:crosshair!important}';
  root.append(host, cursor);
  let target = null, done = false;
  const skip = 'html, body, #app, #main, .backdrop';
  // A nameless layer that exactly covers something is almost never what was meant, so take the thing under it
  const meant = (el) => {
    const up = el.parentElement, a = el.getBoundingClientRect(), b = up?.getBoundingClientRect();
    const covers = b && !up.matches(skip) && [a.left - b.left, a.top - b.top, a.right - b.right, a.bottom - b.bottom].every((d) => Math.abs(d) < 2);
    return covers && !NAMES[selfSelector(el)] ? meant(up) : el;
  };
  const show = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    target = el && !el.matches(skip) ? meant(el.closest('svg') ?? el) : null;
    box.style.display = tag.style.display = target ? 'block' : 'none';
    if (!target) return;
    const r = target.getBoundingClientRect();
    Object.assign(box.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width}px`, height: `${r.height}px` });
    tag.textContent = describe(target).name;
    Object.assign(tag.style, { left: `${Math.max(6, Math.min(r.left, innerWidth - 180))}px`, top: `${r.top > 90 ? r.top - 36 : Math.min(r.bottom + 6, innerHeight - 40)}px` });
  };
  const send = (chain) => chrome.runtime.sendMessage({ edg: 'picked', chain, page: page() }).catch(() => {});
  const eat = (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'pointermove' && !done) show(e);
    if (e.type !== 'pointerdown' || done) return;
    show(e);
    if (!target) return;
    done = true;
    host.style.pointerEvents = 'auto'; // covers the page, so nothing is hovered and the real colours can be read
    setTimeout(() => {
      const chain = [];
      for (let el = target; el && !el.matches('body, #app, #main') && chain.length < 8; el = el.parentElement) chain.push({ ...describe(el), look: look(el) });
      send(chain);
      stopPicking?.();
    }, 350); // also long enough to swallow the click that follows
  };
  const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); stopPicking(); send(null); } };
  const events = ['pointermove', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend'];
  for (const n of events) addEventListener(n, eat, { capture: true, passive: false });
  addEventListener('keydown', key, true);
  stopPicking = () => {
    for (const n of events) removeEventListener(n, eat, { capture: true });
    removeEventListener('keydown', key, true);
    host.remove(); cursor.remove();
    stopPicking = null;
  };
}

// The theme's own colours, so the panel can show them, and the pair that is hardest to read, so it can warn
function colours() {
  const css = getComputedStyle(root), value = (name) => css.getPropertyValue(name).trim();
  const light = (name) => {
    const [r, g, b] = rgba(value(name)).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const seen = {};
  for (const [k, [, kind, , name]] of Object.entries(EDG.options)) if (kind === 'tint') seen[k] = hex(value(name) || value({ menuBg: '--surface', menuInk: '--muted' }[k]));
  const pairs = [['Text', '--text', '--surface'], ['Text', '--text', '--bg'], ['Quiet text', '--muted', '--surface'], ['Links', '--accent', '--surface'], ['Button text', '--text', '--raised']];
  if (root.dataset.edgBackdrop === 'gradient') pairs.push(['Text', '--text', '--edg-grad1'], ['Text', '--text', '--edg-grad2']);
  return { seen, ...pairs.map(([name, a, b]) => { const [x, y] = [light(a), light(b)]; return { name, ratio: (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }; }).sort((a, b) => a.ratio - b.ratio)[0] };
}

chrome.runtime.onMessage.addListener((m, _, reply) => {
  if (m?.edg === 'pick') { pick(); reply(true); }
  if (m?.edg === 'stop') { stopPicking?.(); reply(true); }
  if (m?.edg === 'colours') reply('edg' in root.dataset ? colours() : null);
});
