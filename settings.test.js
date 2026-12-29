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
assert.deepEqual(EDG.clean({ nav: 'toString', accent: 'red;}', dim: 1e9, size: '200', winter: 'yes', junk: 1 }), d);
for (const bad of ['', 'EDG2-nope!', 'EDG1-e30', '{}']) assert.equal(EDG.decode(bad), null);
assert.equal(new Set(Object.keys(EDG.presets).map((id) => EDG.encode(EDG.preset(id)))).size, Object.keys(EDG.presets).length);
console.log('settings ok');
