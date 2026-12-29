const $ = (q) => document.querySelector(q);
const el = (tag, props = {}, ...kids) => {
  const { data, aria, ...rest } = props, e = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(aria ?? {})) e.setAttribute(k === 'role' ? k : `aria-${k}`, v);
  Object.assign(e.dataset, data);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return e;
};
const icon = (d) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild; };
const ICONS = { reset: 'M4 4v6h6M4.500 10a8 8 0 1 1-.500 5', down: 'm6 9 6 6 6-6', up: 'm6 15 6-6 6 6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', pen: 'M4 20l1-4L16 5l3 3L8 19z', grip: 'M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01', left: 'M15 6l-6 6 6 6' };
const button = (label, onclick, props = {}) => el('button', { type: 'button', textContent: label, onclick, ...props });
const iconButton = (name, label, onclick, cls = 'icon bare') => el('button', { type: 'button', className: cls, title: label, onclick, aria: { label } }, icon(ICONS[name]));
const ACCENTS = { '#5b8cff': 'Blue', '#8b7bff': 'Violet', '#c86bfa': 'Purple', '#ee5d9a': 'Pink', '#ee4d4d': 'Red', '#f07f2e': 'Orange', '#e0a81e': 'Yellow', '#22b07d': 'Green', '#17a5b8': 'Teal', '#e5e5e5': 'White' };

// `now` is everything Undo covers: settings, edits to single parts, own CSS, and the preset they started from
let now, mine, picture, off, seen = {}, open = 'Layout', query = '', timer, writing, holding = false, picking = false, editing = null, parts = null;
const more = new Set(), past = [], future = [];

const say = (text) => { $('#say').textContent = text; clearTimeout(timer); timer = setTimeout(() => { $('#say').textContent = ''; }, 4000); };
const store = (data) => chrome.storage.local.set(data).catch(() => say('Could not save. Try again.'));

// live = still dragging: the page follows, but it counts as one step for Undo and the panel isn't rebuilt under the mouse
function change(part, live = false) {
  if (!holding) { past.push(now); future.length = 0; if (past.length > 100) past.shift(); }
  holding = live;
  now = { ...now, ...part };
  off = false;
  clearTimeout(writing);
  if (live) { writing = setTimeout(() => store({ ...now, off }), 40); return; }
  store({ ...now, off });
  draw();
}
function step(from, to) {
  if (!from.length) return;
  to.push(now);
  now = from.pop();
  if (editing !== null && !now.edits[editing]) editing = null;
  holding = false;
  store({ ...now, off });
  draw();
}
const set = (patch, live) => change({ settings: EDG.clean({ ...now.settings, ...patch }) }, live);
// The loading screen is a personal choice, not part of a look, so switching looks leaves it alone
const keep = (s) => ({ ...s, splash: now.settings.splash });
const baseline = () => keep(EDG.clean(now.base));

// ---- Small drawings of a setup, so a layout can be recognised before it is chosen
function sketch(s, part) {
  const dark = s.mode !== 'light';
  const [bg, box, ink] = dark ? (s.palette === 'slate' ? ['#0d1218', '#1d2631', '#5d6b7b'] : s.palette === 'stone' ? ['#171513', '#2a2623', '#75695e'] : s.palette === 'pure' ? ['#000', '#1c1c1f', '#6d6d75'] : ['#111113', '#26262b', '#6a6a74']) : ['#eeeef1', '#fff', '#b4b4bd'];
  const r = (x, y, w, h, f, o = 1, rx = 1.2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
  const art = ['#7c5cc4', '#2f9e72', '#3c78d8', '#c2503f', '#c08a2c', '#2b98a3'];
  let o = '', x = 0, y = 0, w = 80, h = 50;
  if (part === 'face') {
    const [bx, by, bw] = [26, 6, 28], full = s.face === 'cover', bare = s.face === 'minimal';
    if (!bare) o += r(bx, by, bw, 38, s.face === 'framed' ? '#c08a2c' : box, 1, 2.5) + (s.face === 'framed' ? r(bx + 1.5, by + 1.5, bw - 3, 35, box, 1, 1.5) : '');
    const i = s.face === 'framed' ? 1.5 : 0;
    if (s.face === 'game') o += r(bx, by, bw, 38, '#3c78d8', 1, 2.5) + r(bx + 1.5, by + 1.5, bw - 3, 35, '#1d1c22') + r(bx + 3, by + 8, bw - 6, 12, art[0]) + r(bx + 3, by + 4, 8, 2, '#ddd') + r(bx + 3, by + 23, 14, 2.5, '#ddd');
    else o += r(bx + i, by + i, bw - 2 * i, full ? 38 : 20, art[0], 1, full || bare ? 2.5 : 1.5) + r(bx + 3, full ? 33 : 30, 16, 2.6, full ? '#fff' : ink) + r(bx + 3, full ? 38 : 35, 10, 2, full ? '#ddd' : ink, .6);
  } else {
    if (part !== 'view' && part !== 'home') {
      if (s.nav === 'top') { o += r(0, 0, 80, 6, box, 1, 0) + r(3, 2, 5, 2, s.accent) + [11, 18, 25].map((a) => r(a, 2, 5, 2, ink)).join(''); y = 6; h = 44; }
      if (s.nav === 'side') { o += r(0, 0, 18, 50, box, 1, 0) + r(3, 4, 12, 2.4, s.accent) + [10, 15, 20, 25].map((a) => r(3, a, 11, 2, ink)).join(''); x = 18; w = 62; }
      if (s.nav === 'rail') { o += r(0, 0, 8, 50, box, 1, 0) + r(2.5, 4, 3, 3, s.accent) + [11, 17, 23, 29].map((a) => r(2.5, a, 3, 3, ink)).join(''); x = 8; w = 72; }
      if (s.nav === 'bottom') { o += r(0, 43, 80, 7, box, 1, 0) + [18, 29, 40, 51, 62].map((a, i) => r(a - 2, 45, 4, 3, i ? ink : s.accent)).join(''); h = 43; }
    }
    if (part === 'nav') o += r(x + 6, y + 6, w - 12, h - 12, box, .7);
    else if (part !== 'home' && s.view === 'list') for (let i = 0; i < 5; i++) o += r(x + 5, y + 5 + i * 8, 9, 5.5, art[i]) + r(x + 17, y + 7 + i * 8, w * .35, 2, ink) + r(x + w - 14, y + 7 + i * 8, 9, 2, art[i]);
    else if (part === 'view') for (let i = 0; i < 8; i++) o += r(6 + (i % 4) * 17.5, 6 + (i >> 2) * 20, 15, 11, art[i % 6]) + r(6 + (i % 4) * 17.5, 19 + (i >> 2) * 20, 9, 2, ink);
    else {
      const m = x + w / 2, tiles = (tx, ty, tw, th) => { const n = Math.max(3, Math.round(tw / (s.size / 13))), c = (tw - (n - 1) * 2) / n; return Array.from({ length: n }, (_, i) => r(tx + i * (c + 2), ty, c, th, art[i % 6])).join(''); };
      const pack = (px, py, k) => r(px - 5 * k, py, 10 * k, 15 * k, s.accent);
      if (s.home === 'standard') o += pack(m, y + 4, 1) + r(x + 6, y + 23, w - 12, h - 27, box) + tiles(x + 9, y + 27, w - 18, h - 35);
      if (s.home === 'dashboard') o += r(x + 4, y + 4, 17, h - 8, box) + pack(x + 12.5, y + 8, .9) + r(x + 24, y + 4, w - 28, 22, box) + tiles(x + 27, y + 9, w - 34, 12) + r(x + 24, y + 29, (w - 31) / 2, h - 33, box) + r(x + 27 + (w - 31) / 2, y + 29, (w - 31) / 2, h - 33, box);
      if (s.home === 'slim') o += r(x + 4, y + 4, w - 8, 8, box) + r(x + 7, y + 6.5, 9, 3, s.accent) + r(x + 4, y + 15, w - 8, h - 19, box) + tiles(x + 7, y + 19, w - 14, h - 27);
      if (s.home === 'focus') o += pack(m, y + h / 2 - 12, 1.6);
    }
  }
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 80 50" aria-hidden="true"><rect width="80" height="50" fill="${bg}"/>${o}</svg>`;
  return t.content.firstChild;
}
function tile(name, s, current, use, remove) {
  return el('div', { className: 'tile' }, el('button', { type: 'button', title: name, onclick: use, aria: { pressed: current } }, sketch(s), el('span', { textContent: name })),
    remove && button('×', remove, { className: 'del', aria: { label: `Delete ${name}` } }));
}

// ---- One control for any kind of option. `at` says where the value lives, so settings and page edits share the same controls.
const SKETCHED = ['nav', 'home', 'face', 'view'];
function control(key, option, at) {
  const [label, kind] = option, v = at.value, name = at.prefix + key;
  const reset = at.changed && iconButton('reset', `Reset ${label.toLowerCase()}`, () => at.set(at.normal), 'reset bare');
  const line = (...kids) => el('div', { className: 'opt line', data: { key: name } }, ...kids);
  if (kind === true) return line(el('label', { textContent: label, htmlFor: name }), reset, el('input', { type: 'checkbox', id: name, name, checked: v === true, onchange: (e) => at.set(e.target.checked) }));
  if (kind === 'text') {
    const input = el('input', { type: 'text', id: name, name, value: v, maxLength: 40, placeholder: 'For example: Verdana', spellcheck: false, onchange: () => { if (EDG.fits('text', input.value)) at.set(input.value.trim()); else say('Use only letters, numbers, spaces, dots and dashes.'); } });
    return el('div', { className: 'opt', data: { key: name } }, el('div', { className: 'head' }, el('label', { textContent: label, htmlFor: name }), reset), input);
  }
  const color = () => el('input', { type: 'color', id: name, name, value: EDG.isColor(v) ? v : at.start || '#808080', title: 'Any colour', aria: { label }, oninput: (e) => at.set(e.target.value, true), onchange: (e) => at.set(e.target.value) });
  if (kind === 'tint') return line(el('label', { textContent: label, htmlFor: name }), v ? reset || null : el('span', { className: 'theme', textContent: at.unset ?? "Theme's own" }), color());
  if (kind === 'color' && key !== 'accent') return line(el('label', { textContent: label, htmlFor: name }), reset, color());
  if (kind === 'color') {
    const dots = Object.entries(ACCENTS).map(([c, n]) => { const b = button('', () => at.set(c), { title: n, name: c, aria: { label: n, pressed: c === v } }); b.style.setProperty('--c', c); return b; });
    return el('div', { className: 'opt', data: { key: name } }, el('div', { className: 'head' }, el('span', { textContent: label }), reset), el('div', { className: 'swatches' }, color(), ...dots));
  }
  if (Array.isArray(kind)) {
    const [min, max, by, unit] = kind, start = v ?? at.start ?? min;
    const slide = el('input', { type: 'range', id: name, name, min, max, step: by, value: start, className: v === undefined ? 'unset' : '', aria: { label } });
    const type = el('input', { type: 'number', name: `${name}#`, min, max, step: by, value: v ?? '', placeholder: '–', aria: { label: `${label}, exact` } });
    slide.oninput = () => { type.value = slide.value; slide.className = ''; at.set(Number(slide.value), true); };
    slide.onchange = () => at.set(Number(slide.value));
    type.onchange = () => { if (type.value !== '') at.set(Math.min(max, Math.max(min, Number(type.value)))); };
    return el('div', { className: 'opt', data: { key: name } }, el('div', { className: 'head' }, el('span', { textContent: label }), reset, type, el('i', { textContent: unit })), slide);
  }
  if (kind.items) return el('div', { className: 'opt', data: { key: name } }, el('div', { className: 'head' }, el('span', { textContent: label }), reset), sorter(key, kind, v, at.set));
  const all = Object.entries(kind).sort(([a], [b]) => (a === 'auto' ? -1 : b === 'auto' ? 1 : 0));
  if (all.length > 5) return line(el('label', { textContent: label, htmlFor: name }), reset, el('select', { id: name, name, onchange: (e) => at.set(e.target.value) }, ...all.map(([id, n]) => new Option(n, id, false, id === v))));
  const drawn = SKETCHED.includes(key);
  const picks = all.map(([id, n]) => el('label', drawn ? { className: 'choice' } : {}, el('input', { type: 'radio', name, value: id, checked: id === v, onchange: () => at.set(id) }), drawn && sketch({ ...now.settings, view: 'grid', [key]: id }, key), n));
  const box = el('div', { className: 'opt', data: { key: name }, aria: { role: 'radiogroup', label } }, el('div', { className: 'head' }, el('span', { textContent: label }), reset), el('div', { className: drawn ? 'choices' : 'seg' }, ...picks));
  if (key === 'backdrop' && v === 'own') box.append(el('div', { className: 'rowed', style: 'margin-top:10px' }, button(picture ? 'Change picture' : 'Choose picture', () => $('#file').click()),
    picture && button('Remove', async () => { picture = undefined; await chrome.storage.local.remove('picture'); set({ backdrop: 'plain' }); })));
  return box;
}

// Drag to reorder, or use the arrow buttons
function sorter(key, kind, v, save) {
  const list = EDG.list(key, v), done = () => save(EDG.unlist(list));
  const move = (from, to) => { list.splice(to, 0, ...list.splice(from, 1)); done(); };
  return el('ul', { className: 'list' }, ...list.map((item, i) => {
    const name = kind.items[item.id];
    const li = el('li', { className: item.on ? '' : 'off', draggable: true },
      el('label', {}, el('span', { className: 'grip' }, icon(ICONS.grip)), el('input', { type: 'checkbox', name: `${key}:${item.id}`, checked: item.on, onchange: (e) => { item.on = e.target.checked; done(); } }), name),
      kind.half?.includes(item.id) && button(item.half ? 'Half' : 'Full', () => { item.half = !item.half; done(); }, { className: 'half', name: `${key}:${item.id}:width`, title: 'Switch between full and half width', aria: { label: `${name} width: ${item.half ? 'half' : 'full'}` } }),
      Object.assign(iconButton('up', `Move ${name} up`, () => move(i, i - 1)), { disabled: i === 0, name: `${key}:${item.id}:up` }),
      Object.assign(iconButton('down', `Move ${name} down`, () => move(i, i + 1)), { disabled: i === list.length - 1, name: `${key}:${item.id}:down` }));
    li.ondragstart = (e) => { e.dataTransfer.setData('text/plain', i); e.dataTransfer.effectAllowed = 'move'; };
    li.ondragover = (e) => { e.preventDefault(); li.classList.add('over'); };
    li.ondragleave = () => li.classList.remove('over');
    li.ondrop = (e) => { e.preventDefault(); const from = Number(e.dataTransfer.getData('text/plain')); if (list[from] && from !== i) move(from, i); else li.classList.remove('over'); };
    return li;
  }));
}

const setting = (key) => {
  const normal = baseline()[key], value = now.settings[key];
  return control(key, EDG.options[key], { prefix: '', value, normal, changed: value !== normal, start: seen[key], set: (v, live) => set({ [key]: v }, live) });
};
const applies = (key) => !EDG.when[key] || EDG.when[key](now.settings);

// ---- Folding sections
function fold(name, note, ...body) {
  const on = open === name;
  const head = el('button', { type: 'button', name: `fold:${name}`, aria: { expanded: on }, onclick: () => { open = on ? '' : name; draw(); $(`[name="fold:${name}"]`)?.focus(); } }, name, el('span', { textContent: note }), icon(ICONS.down));
  return el('section', { className: 'fold' }, el('h2', {}, head), on && el('div', { className: 'body' }, ...body));
}
function settingsFold([name, main, extra]) {
  const keys = Object.keys({ ...main, ...extra }), base = baseline(), changed = keys.filter((k) => now.settings[k] !== base[k]);
  if (open !== name) return fold(name, changed.length ? `${changed.length} changed` : '');
  const all = more.has(name);
  return fold(name, changed.length ? `${changed.length} changed` : '', ...Object.keys(main).filter(applies).map(setting), ...(all ? Object.keys(extra ?? {}).filter(applies).map(setting) : []),
    el('div', { className: 'tools' }, extra && button(all ? 'Fewer options' : 'More options', () => { if (all) more.delete(name); else more.add(name); draw(); $(`[name="more:${name}"]`)?.focus(); }, { name: `more:${name}` }),
      changed.length > 0 && button('Reset section', () => set(Object.fromEntries(keys.map((k) => [k, base[k]]))), { className: 'bare' })));
}
function editsFold() {
  const n = now.edits.length;
  const rows = now.edits.map((e, i) => el('li', { className: e.off ? 'off' : '' },
    el('label', {}, el('input', { type: 'checkbox', name: `edit:${i}`, checked: !e.off, title: 'Use this change', aria: { label: `Use the change to ${e.name}` }, onchange: (x) => change({ edits: now.edits.map((o, j) => (j === i ? { ...o, off: !x.target.checked } : o)) }) }), el('span', {}, e.name, ' ', el('small', { textContent: e.hide ? 'hidden' : e.page ? `only on ${e.page}` : '' }))),
    iconButton('pen', `Edit ${e.name}`, () => { editing = i; parts = null; draw(); }), iconButton('trash', `Remove the change to ${e.name}`, () => change({ edits: now.edits.filter((_, j) => j !== i) }))));
  return fold('Changes to single parts', n ? `${n}` : '', n ? el('ul', { className: 'list' }, ...rows) : el('p', { className: 'hint', textContent: 'Nothing yet. Use the button at the top to pick a part of the page, then hide it, recolour it or resize it.' }));
}
function cssFold() {
  const box = el('textarea', { name: 'css', value: now.css, spellcheck: false, placeholder: '.pack-count { color: gold; }', aria: { label: 'Your own CSS' } });
  const hint = el('p', { className: 'hint', textContent: 'For anything the settings can’t do. Only paste CSS you trust.' });
  box.oninput = () => {
    const count = (c) => box.value.split(c).length;
    const whole = count('{') === count('}');
    hint.textContent = whole ? 'For anything the settings can’t do. Only paste CSS you trust.' : 'A { or } is missing, so this isn’t used yet.';
    if (whole) change({ css: box.value.slice(0, 50000) }, true);
  };
  box.onchange = () => { if (holding) change({ css: now.css }); };
  return fold('Own CSS', now.css.trim() ? 'in use' : '', box, hint);
}
function saveFold() {
  const code = el('input', { type: 'text', name: 'code', placeholder: 'Paste a code', required: true, autocomplete: 'off', spellcheck: false, aria: { label: 'Theme code' } });
  const name = el('input', { type: 'text', name: 'theme', placeholder: 'Name this theme', maxLength: 24, required: true, autocomplete: 'off', aria: { label: 'Name for your theme' } });
  const gap = 'margin-top:10px';
  return fold('Save and share', '',
    el('form', { id: 'save', onsubmit: (e) => {
      e.preventDefault();
      const n = name.value.trim();
      if (!n) return;
      mine = [...mine.filter((m) => m.name !== n), { name: n, settings: now.settings, edits: now.edits, css: now.css }];
      store({ mine }); draw(); say(`${n} saved to My themes.`);
    } }, name, el('button', { textContent: 'Save' })),
    el('div', { className: 'rowed', style: gap }, button('Copy theme code', async () => {
      await navigator.clipboard.writeText(EDG.encode(now.settings));
      say(now.edits.length || now.css.trim() || now.settings.backdrop === 'own' ? 'Code copied. Single-part changes, your CSS and your picture aren’t in it.' : 'Code copied.');
    }, { id: 'copy' })),
    el('form', { id: 'paste', style: gap, onsubmit: (e) => {
      e.preventDefault();
      const got = EDG.decode(code.value);
      if (!got) return say("That code isn't valid. Copy the whole code and try again.");
      change({ settings: keep(got), base: got }); say('Theme applied.');
    } }, code, el('button', { textContent: 'Use code' })),
    el('div', { className: 'rowed', style: gap }, button('Save backup file', () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify({ edg: 1, ...now, mine, picture })], { type: 'application/json' }));
      el('a', { href: url, download: 'edg-themes-backup.json' }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, { id: 'export' }), button('Restore backup', () => $('#backup').click())),
    el('p', { className: 'hint', style: gap, textContent: 'A backup holds everything, including your picture and My themes. Only restore files you made yourself.' }),
    el('div', { className: 'rowed', style: gap }, button('Start over', () => { change({ settings: keep(EDG.defaults), edits: [], css: '', base: EDG.defaults }); say('Everything is back to Standard. Undo brings it back.'); }, { id: 'fresh' })));
}

// ---- Search looks through every option, including the fine-tuning ones and the names of choices
function results() {
  const q = query.toLowerCase().trim().split(/\s+/);
  const out = [];
  for (const [name, main, extra] of EDG.groups) {
    const hits = Object.entries({ ...main, ...extra }).filter(([k, [label, kind]]) => {
      const text = `${name} ${label} ${typeof kind === 'object' && !Array.isArray(kind) ? Object.values(kind.items ?? kind).join(' ') : ''} ${kind === 'color' || kind === 'tint' ? 'color colour' : ''}`.toLowerCase();
      return applies(k) && q.every((w) => text.includes(w));
    });
    if (hits.length) out.push(el('p', { className: 'found', textContent: name }), ...hits.map(([k]) => setting(k)));
  }
  return out.length ? out : [el('p', { className: 'hint', textContent: 'No setting matches that. You can also pick the part directly on the page.' })];
}

// ---- Pick on page
async function gameTab() {
  const tabs = await chrome.tabs.query({ url: 'https://demongacha.com/*' });
  return tabs.sort((a, b) => b.active - a.active || (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0))[0];
}
async function ask(message) {
  const tab = await gameTab();
  if (!tab) return undefined;
  return chrome.tabs.sendMessage(tab.id, message).catch(() => undefined);
}
$('#pick').onclick = async () => {
  if (picking) { picking = false; draw(); ask({ edg: 'stop' }); return; }
  const tab = await gameTab();
  if (!tab) return say('Open demongacha.com first, then try again.');
  if (!(await ask({ edg: 'pick' }))) return say('Refresh the game page once, then try again.');
  if (!tab.active) chrome.tabs.update(tab.id, { active: true });
  picking = true; draw();
};
chrome.runtime.onMessage.addListener((m) => {
  if (m?.edg !== 'picked' || !picking) return;
  picking = false;
  if (!m.chain?.length) return draw();
  parts = { chain: m.chain, page: m.page, at: 0, scope: m.chain[0].count > 1 ? 'all' : 'one' };
  aim();
});
// Point the editor at the chosen part: an existing change to it, or a fresh one
function aim() {
  const part = parts.chain[parts.at], sel = part[parts.scope];
  editing = now.edits.findIndex((e) => e.sel === sel);
  if (editing < 0) { editing = now.edits.length; parts.draft = { sel, name: part.name, page: '', off: false }; }
  draw();
}
function editor() {
  const edit = now.edits[editing] ?? parts?.draft;
  const isNew = !now.edits[editing];
  const write = (patch, live) => {
    const next = Object.fromEntries(Object.entries({ ...edit, ...(now.edits[editing] ?? {}), ...patch }).filter(([, v]) => v !== undefined && v !== ''));
    const list = [...now.edits];
    list[editing] = { page: '', ...next };
    change({ edits: list }, live);
  };
  const back = () => { editing = null; parts = null; open = 'Changes to single parts'; draw(); };
  const seg = (name, options, value, onpick) => el('div', { className: 'seg', aria: { role: 'radiogroup', label: name } }, ...options.map(([id, text]) => el('label', {}, el('input', { type: 'radio', name, value: id, checked: id === value, onchange: () => onpick(id) }), text)));
  const part = parts?.chain[parts.at];
  return [
    el('div', { className: 'edit-top' }, iconButton('left', 'Back', back, 'icon'), el('strong', { textContent: edit.name }), !isNew && iconButton('trash', 'Remove this change', () => { const i = editing; editing = null; parts = null; change({ edits: now.edits.filter((_, j) => j !== i) }); })),
    parts && el('div', {}, el('div', { className: 'opt line' }, el('label', { textContent: 'Part', htmlFor: 'part' }), el('select', { id: 'part', name: 'part', onchange: (e) => { parts.at = Number(e.target.value); parts.scope = parts.chain[parts.at].count > 1 ? parts.scope : 'one'; aim(); } }, ...parts.chain.map((p, i) => new Option(`${'  '.repeat(i ? 1 : 0)}${i ? 'Around it: ' : ''}${p.name}`, i, false, i === parts.at)))),
      part.count > 1 && part.one !== part.all && el('div', { className: 'opt' }, el('div', { className: 'head' }, el('span', { textContent: 'Change' })), seg('scope', [['all', `All ${part.count} like it`], ['one', 'Just this one']], parts.scope, (v) => { parts.scope = v; aim(); }))),
    el('div', {}, ...Object.entries(EDG.editProps).map(([k, option]) => control(k, option, { prefix: 'edit-', value: edit[k] ?? (option[1] === 'tint' ? '' : undefined), normal: undefined, changed: edit[k] !== undefined && option[1] !== true, unset: 'Unchanged', start: part?.look[k] ?? { size: 100, weight: 400, pad: 12, corner: 10, opacity: 100 }[k], set: (v, live) => write({ [k]: v === false ? undefined : v }, live) })),
      el('div', { className: 'opt' }, el('div', { className: 'head' }, el('span', { textContent: 'Where' })), seg('where', [['', 'Every page'], [edit.page || parts?.page || 'home', `Only on ${edit.page || parts?.page || 'home'}`]], edit.page, (v) => write({ page: v })))),
    button('Done', back, { className: 'big', id: 'done' }),
  ];
}

// ---- Everything is rebuilt after each change, which is simple and quick. Focus goes back to the same control.
function draw() {
  const a = document.activeElement, held = a?.name && [a.name, a.type === 'radio'];
  $('#on').checked = !off;
  $('#undo').disabled = !past.length;
  $('#redo').disabled = !future.length;
  const busy = editing !== null;
  $('#editor').hidden = !busy;
  $('#home').hidden = busy;
  $('#editor').replaceChildren(...(busy ? editor().filter(Boolean) : []));
  $('#pick').classList.toggle('stop', picking);
  $('#pick').lastChild.textContent = picking ? 'Picking… press here or Esc to stop' : 'Pick something on the page to change';
  const s = now.settings;
  $('#presets').replaceChildren(...Object.entries(EDG.presets).map(([id, [name]]) => tile(name, EDG.preset(id), !off && EDG.same(keep(EDG.preset(id)), s), () => change({ settings: keep(EDG.preset(id)), base: EDG.preset(id) }))));
  $('#mineBox').hidden = !mine.length;
  $('#mine').replaceChildren(...mine.map((m, i) => tile(m.name, m.settings, !off && EDG.same(keep(m.settings), s), () => change({ settings: keep(m.settings), edits: m.edits ?? now.edits, css: m.css ?? now.css, base: m.settings }),
    () => { mine = mine.filter((_, j) => j !== i); store({ mine }); draw(); say(`${m.name} deleted.`); })));
  $('#groups').replaceChildren(...(query.trim() ? results() : [...EDG.groups.map(settingsFold), editsFold(), cssFold(), saveFold()]));
  if (held) {
    const same = [...document.getElementsByName(held[0])];
    (held[1] ? same.find((e) => e.checked) : same[0])?.focus({ preventScroll: true });
  }
  clearTimeout(draw.t);
  draw.t = setTimeout(readable, 350);
}
async function readable() {
  const c = off ? null : await ask({ edg: 'colours' });
  if (c) {
    seen = c.seen;
    for (const [k, v] of Object.entries(seen)) { const input = document.getElementById(k); if (input && !now.settings[k] && v) input.value = v; }
  }
  $('#warn').hidden = !c || c.ratio >= 3.5;
  if (c && c.ratio < 3.5) $('#warn').textContent = `${c.name} is hard to read with these colours. Pick a lighter or darker one.`;
}

$('#on').onchange = (e) => { off = !e.target.checked; draw(); store({ off }); };
$('#undo').onclick = () => step(past, future);
$('#redo').onclick = () => step(future, past);
$('#search').oninput = (e) => { query = e.target.value; draw(); };
addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.target.matches('textarea, input:is([type=text], [type=search], [type=number])')) return;
  const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(past, future); }
  if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); step(future, past); }
});
// The keyboard shortcut can switch the theme while the panel is open
chrome.storage.onChanged.addListener((c) => { if (c.off && c.off.newValue !== off) { off = c.off.newValue === true; draw(); } });

// Pictures are redrawn at screen size, which also drops any location data stored in the photo
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    picture = c.toDataURL('image/jpeg', 0.86);
    await chrome.storage.local.set({ picture });
    say('Picture set.');
  } catch { say("That picture couldn't be opened. Try a PNG, JPG or WebP file."); }
  draw();
};

const readMine = (list) => (Array.isArray(list) ? list : []).slice(0, 100).map((m) => ({ name: String(m?.name ?? 'Theme').slice(0, 24), settings: EDG.clean(m?.settings), ...(m?.edits && { edits: EDG.cleanEdits(m.edits) }), ...(typeof m?.css === 'string' && { css: m.css.slice(0, 50000) }) }));
const readNow = (s) => ({ settings: EDG.clean(s.settings), edits: EDG.cleanEdits(s.edits), css: typeof s.css === 'string' ? s.css.slice(0, 50000) : '', base: EDG.clean(s.base) });
$('#backup').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const got = JSON.parse(await file.text());
    if (got?.edg !== 1) throw 0;
    mine = readMine(got.mine);
    picture = /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(got.picture) ? got.picture : undefined;
    await (picture ? chrome.storage.local.set({ mine, picture }) : Promise.all([chrome.storage.local.set({ mine }), chrome.storage.local.remove('picture')]));
    change(readNow(got));
    say('Backup restored.');
  } catch { say("That file isn't a backup from this extension."); }
};

chrome.storage.local.get(['settings', 'edits', 'css', 'base', 'mine', 'picture', 'off']).then((s) => {
  now = readNow(s);
  mine = readMine(s.mine);
  picture = s.picture; off = s.off === true;
  draw();
});
