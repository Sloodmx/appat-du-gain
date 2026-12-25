const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.resolve(__dirname, '../src/e_game.js'), 'utf8');

test('un poisson ferré part au large, plus il est gros plus il s’éloigne (jamais à 7 m)', () => {
  const m = /function hookDist\(k\)\{[^}]+\}/.exec(src);
  assert.ok(m, 'hookDist doit exister dans e_game.js');
  const sandbox = { clamp: (v, a, b) => v < a ? a : v > b ? b : v, gear: () => ({ line: { len: 120 } }) };
  vm.createContext(sandbox);
  vm.runInContext(m[0], sandbox);
  const dSmall = sandbox.hookDist({ w: .2, cm: 25 });
  const dBig = sandbox.hookDist({ w: 12, cm: 85 });
  const dHuge = sandbox.hookDist({ w: 120, cm: 190 });
  assert.ok(dSmall >= 18 && dSmall > 7, 'distance minimale au moins 18 m');
  assert.ok(dBig > dSmall, 'un poisson plus gros part plus loin');
  assert.ok(dHuge >= dBig, 'distance croissante avec la taille');
  assert.ok(dHuge <= 102, 'distance plafonnée par la ligne de 120 m');
  assert.match(src, /hookEscape\(FS\.fish\)/, 'le ferrage déplace bien le poisson');
  assert.match(src, /height\(x,z\)<-.5/, 'la fuite cherche de l’eau libre');
});

test('la chance de pêche est plafonnée dans modStat', () => {
  const s = fs.readFileSync(path.resolve(__dirname, '../src/a2_mods.js'), 'utf8');
  assert.match(s, /modStat=n=>\{const v=modSum\('stat',n\);return n==='chance'\?Math\.max\(0,Math\.min\(1,v\)\):v\}/);
});
