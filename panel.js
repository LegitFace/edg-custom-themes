const $ = (q) => document.querySelector(q);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const ACCENTS = { '#5b8cff': 'Blue', '#8b7bff': 'Violet', '#c86bfa': 'Purple', '#ee5d9a': 'Pink', '#ee4d4d': 'Red', '#f07f2e': 'Orange', '#e0a81e': 'Yellow', '#22b07d': 'Green', '#17a5b8': 'Teal', '#e5e5e5': 'White' };
let settings, mine, picture, off, tab = 0, timer;
const past = [];

const say = (text) => { $('#say').textContent = text; clearTimeout(timer); timer = setTimeout(() => { $('#say').textContent = ''; }, 3500); };
const store = (data) => chrome.storage.local.set(data).catch(() => say('Could not save. Try again.'));
function save(change, keep = true) {
  if (keep) { past.push(settings); if (past.length > 50) past.shift(); }
  settings = EDG.clean({ ...settings, ...change });
  off = false;
  draw();
  return store({ settings, off });
}

// Small drawings of a setup, so a layout can be recognised before it is chosen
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
    else if (part === 'view' || (part !== 'home' && s.view === 'list')) for (let i = 0; i < 5; i++) o += s.view === 'list' ? r(x + 5, y + 5 + i * 8, 9, 5.5, art[i]) + r(x + 17, y + 7 + i * 8, w * .35, 2, ink) + r(x + w - 14, y + 7 + i * 8, 9, 2, art[i]) : '';
    if (part === 'view' && s.view === 'grid') for (let i = 0; i < 8; i++) o += r(6 + (i % 4) * 17.5, 6 + (i >> 2) * 20, 15, 11, art[i % 6]) + r(6 + (i % 4) * 17.5, 19 + (i >> 2) * 20, 9, 2, ink);
    if (part !== 'nav' && part !== 'view' && s.view !== 'list' || part === 'home') {
      const m = x + w / 2, tiles = (tx, ty, tw, th) => { const n = Math.max(3, Math.round(tw / (s.size / 13))); const c = (tw - (n - 1) * 2) / n; return Array.from({ length: n }, (_, i) => r(tx + i * (c + 2), ty, c, th, art[i % 6])).join(''); };
      const pack = (px, py, k) => r(px - 5 * k, py, 10 * k, 15 * k, s.accent) ;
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

function tile(name, s, current, remove) {
  const b = el('button', { type: 'button', title: name, onclick: () => save(s) }, sketch(s), el('span', { textContent: name }));
  b.setAttribute('aria-pressed', current);
  const box = el('div', { className: 'tile' }, b);
  if (remove) box.append(el('button', { type: 'button', className: 'del', textContent: '×', ariaLabel: `Delete ${name}`, onclick: remove }));
  return box;
}

const SKETCHED = ['nav', 'home', 'face', 'view'];
function control(key, [label, kind]) {
  const v = settings[key];
  if (kind === true) return el('label', { className: 'opt line' }, label, el('input', { type: 'checkbox', name: key, checked: v, onchange: (e) => save({ [key]: e.target.checked }) }));
  if (kind === 'color') {
    const sw = Object.entries(ACCENTS).map(([c, n]) => { const b = el('button', { type: 'button', title: n, ariaLabel: n, name: c, onclick: () => save({ [key]: c }) }); b.style.setProperty('--c', c); b.setAttribute('aria-pressed', c === v); return b; });
    return el('fieldset', { className: 'opt' }, el('legend', { textContent: label }), el('div', { className: 'swatches' }, ...sw, el('input', { type: 'color', name: key, value: v, title: 'Any colour', ariaLabel: 'Any accent colour', onchange: (e) => save({ [key]: e.target.value }) })));
  }
  if (Array.isArray(kind)) {
    const out = el('output', { textContent: v + kind[3] });
    let before;
    const input = el('input', { type: 'range', name: key, min: kind[0], max: kind[1], step: kind[2], value: v, ariaLabel: label });
    // Dragging shows the change live but counts as one step for Undo
    input.oninput = () => { before ??= settings; settings = EDG.clean({ ...settings, [key]: Number(input.value) }); out.textContent = input.value + kind[3]; clearTimeout(input.t); input.t = setTimeout(() => store({ settings }), 60); };
    input.onchange = () => { clearTimeout(input.t); if (before) past.push(before); before = undefined; save({ [key]: Number(input.value) }, false); };
    return el('div', { className: 'opt' }, el('div', { className: 'label' }, label, out), input);
  }
  const all = Object.entries(kind);
  if (all.length > 5) return el('label', { className: 'opt line' }, label, el('select', { name: key, onchange: (e) => save({ [key]: e.target.value }) }, ...all.map(([id, n]) => new Option(n, id, false, id === v))));
  const drawn = SKETCHED.includes(key);
  const picks = all.map(([id, n]) => el('label', drawn ? { className: 'choice' } : {}, el('input', { type: 'radio', name: key, value: id, checked: id === v, onchange: () => save({ [key]: id }) }), ...(drawn ? [sketch({ ...settings, view: 'grid', [key]: id }, key)] : []), n));
  const box = el('fieldset', { className: 'opt' }, el('legend', { textContent: label }), el('div', { className: drawn ? 'choices' : 'seg' }, ...picks));
  if (key === 'backdrop' && v === 'own') box.append(el('div', { className: 'picture' }, el('button', { type: 'button', textContent: picture ? 'Change picture' : 'Choose picture', onclick: () => $('#file').click() }), ...(picture ? [el('button', { type: 'button', textContent: 'Remove', onclick: async () => { picture = undefined; await chrome.storage.local.remove('picture'); save({ backdrop: 'plain' }); } })] : [])));
  return box;
}

function draw() {
  // Rebuilding is simple and quick; focus is put back on the same control afterwards
  const a = document.activeElement, held = a?.name && [a.name, a.type === 'radio' ? settings[a.name] : null];
  $('#on').checked = !off;
  $('main').classList.toggle('off', off);
  $('#undo').disabled = !past.length;
  // The loading screen is a personal choice, not part of a look, so switching looks leaves it alone
  const mineToo = (s) => ({ ...s, splash: settings.splash });
  $('#presets').replaceChildren(...Object.entries(EDG.presets).map(([id, [name]]) => tile(name, mineToo(EDG.preset(id)), !off && EDG.same(mineToo(EDG.preset(id)), settings))));
  $('#mineBox').hidden = !mine.length;
  $('#mine').replaceChildren(...mine.map((m, i) => tile(m.name, mineToo(m.settings), !off && EDG.same(mineToo(m.settings), settings), () => { mine = mine.filter((_, j) => j !== i); store({ mine }); draw(); say(`${m.name} deleted.`); })));
  $('#tabs').replaceChildren(...EDG.groups.map(([name], i) => { const b = el('button', { type: 'button', textContent: name, id: `tab${i}`, tabIndex: i === tab ? 0 : -1, onclick: () => { tab = i; draw(); $(`#tab${i}`).focus(); } }); b.role = 'tab'; b.ariaSelected = i === tab; b.setAttribute('aria-controls', 'panel'); return b; }));
  const panel = el('div', { className: 'group', id: 'panel' }, ...Object.entries(EDG.groups[tab][1]).filter(([k]) => (k !== 'dim' || settings.backdrop !== 'plain') && (k !== 'sticky' || ['top', 'bottom'].includes(settings.nav))).map(([k, o]) => control(k, o)));
  panel.role = 'tabpanel'; panel.setAttribute('aria-labelledby', `tab${tab}`);
  $('#groups').replaceChildren(panel);
  if (held) [...document.getElementsByName(held[0])].find((e) => held[1] === null || e.value === held[1])?.focus({ preventScroll: true });
}

$('#tabs').onkeydown = (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) { tab = (tab + step + EDG.groups.length) % EDG.groups.length; draw(); $(`#tab${tab}`).focus(); } };
$('#on').onchange = (e) => { off = !e.target.checked; draw(); store({ off }); };
$('#undo').onclick = () => { if (past.length) save(past.pop(), false); };
$('#save').onsubmit = (e) => {
  e.preventDefault();
  const name = e.target.elements.name.value.trim();
  if (!name) return;
  mine = [...mine.filter((m) => m.name !== name), { name, settings }];
  store({ mine }); e.target.reset(); draw(); say(`${name} saved to My themes.`);
};
$('#copy').onclick = async () => { await navigator.clipboard.writeText(EDG.encode(settings)); say(settings.backdrop === 'own' ? "Code copied. Your picture isn't included." : 'Code copied.'); };
$('#paste').onsubmit = (e) => {
  e.preventDefault();
  const got = EDG.decode(e.target.elements.code.value);
  if (!got) return say("That code isn't valid. Copy the whole code and try again.");
  save({ ...got, splash: settings.splash }); e.target.reset(); say('Theme applied.');
};
// Pictures are redrawn at screen size, which also drops any location data stored in the photo
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    picture = c.toDataURL('image/jpeg', 0.85);
    await chrome.storage.local.set({ picture });
    say('Picture set.');
  } catch { say("That picture couldn't be opened. Try a PNG, JPG or WebP file."); }
  draw();
};

chrome.storage.local.get(['settings', 'mine', 'picture', 'off']).then((s) => {
  settings = EDG.clean(s.settings);
  mine = (Array.isArray(s.mine) ? s.mine : []).map((m) => ({ name: String(m.name).slice(0, 24), settings: EDG.clean(m.settings) }));
  picture = s.picture; off = s.off === true;
  draw();
});
