// node settings.test.js
const assert = require('node:assert');
const EDG = require('./settings.js');
const d = EDG.defaults;
assert.deepEqual(EDG.clean(), d);
assert.deepEqual(EDG.clean(d), d, 'every default is itself a valid value');
for (const id of Object.keys(EDG.presets)) {
  const p = EDG.preset(id);
  assert.deepEqual(EDG.clean(p), p, `preset ${id} only uses valid options`);
  assert.deepEqual(EDG.decode(` ${EDG.encode(p)}\n`), p, `preset ${id} survives a share code`);
}
assert.equal(new Set(Object.keys(EDG.presets).map((id) => EDG.encode(EDG.preset(id)))).size, Object.keys(EDG.presets).length);
for (const k of Object.keys(EDG.when)) assert.ok(k in d, `"when" names a real option: ${k}`);

// Bad values fall back to the defaults
assert.deepEqual(EDG.clean({ nav: 'toString', accent: 'red;}', dim: 1e9, size: '200', winter: 'yes', junk: 1, fontName: 'x";}', cBg: 'url(x)' }), d);
for (const bad of ['', 'EDG2-nope!', 'EDG1-e30', '{}']) assert.equal(EDG.decode(bad), null);
assert.equal(EDG.decode(EDG.encode({ ...d, font: 'own', fontName: 'Štokholm' })).fontName, 'Štokholm');

// Lists keep their order, drop what they don't know and add what is missing
assert.equal(EDG.clean({ blocks: 'pulls,-packs~,evil}' }).blocks, 'pulls,-packs,collection,trades~');
assert.equal(EDG.clean({ blocks: 5 }).blocks, d.blocks);
// Settings saved by 0.2 still count
assert.match(EDG.clean({ support: false }).menu, /,-support,/);
assert.equal(EDG.clean({ trades: false }).blocks, 'packs,collection,-trades~,pulls~');

assert.equal(EDG.value(EDG.options.text, 110), '--scale:1.1;');
assert.equal(EDG.value(EDG.options.gradAngle, 90), '--edg-angle:90deg;');
assert.equal(EDG.value(EDG.options.cBg, ''), '');

// Page edits: only plain selectors and known values get through
const [edit, ...none] = EDG.cleanEdits([{ sel: '.hero-count', page: 'home', color: '#ff0000', size: 120, corner: 0, opacity: 900, junk: 1 }, { sel: 'a{}' }, { sel: 'a, b' }, null, { sel: 5 }]);
assert.deepEqual(edit, { sel: '.hero-count', name: '.hero-count', page: 'home', off: false, color: '#ff0000', size: 120, corner: 0 });
assert.equal(none.length, 0);
assert.equal(EDG.editCss(edit, 'html'), 'html[data-edg-page="home"] .hero-count{color:#ff0000;zoom:1.2;border-radius:0px}');
assert.equal(EDG.editCss({ ...edit, off: true }, 'html'), '');
console.log('settings ok');
