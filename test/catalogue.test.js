'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const catalogue = require('../catalogue.js');

const EXPECTED_COUNTS = {
  'Cannes': 55,
  'Moulinets': 31,
  'Lignes': 30,
  'Leurres et appâts': 88,
  'Permis': 32,
  'Embarcations': 18,
  'Véhicules': 8,
  'Équipement': 119,
  'Fournitures': 20,
  'Vêtements': 47,
  'Apparences': 43,
};
const EXPECTED_TOTAL = 491;

test('catalogue extraction produces all expected items, groups and known ids', () => {
  const catalog = catalogue.buildCatalog();
  assert.equal(catalog.length, EXPECTED_TOTAL);
  const counts = {};
  for (const item of catalog) counts[item.g] = (counts[item.g] || 0) + 1;
  assert.deepEqual(counts, EXPECTED_COUNTS);
  assert.equal(new Set(catalog.map(i => i.id)).size, catalog.length);
  for (const item of catalog) {
    assert.deepEqual(Object.keys(item).sort(), ['g', 'id', 'n', 'prix', 't']);
    assert.equal(typeof item.prix, 'number');
    assert.ok(Number.isFinite(item.prix) && item.prix >= 0);
  }

  const byId = new Map(catalog.map(i => [i.id, i]));
  const expected = [
    ['r0', 'Cannes', 'c', 'Canne de grand-papa', 0],
    ['o_asticot', 'Leurres et appâts', 'l', 'Asticots teints', 16],
    ['o_boussole', 'Équipement', 'u', 'Boussole des creux', 190000],
    ['pgl1', 'Permis', 'u', 'Pêche blanche', 300],
    ['rg1', 'Cannes', 'c', 'Dandinette du lac', 310],
    ['motoneige', 'Véhicules', 'u', 'Motoneige Boréale 600', 15500],
    ['gl_tar1', 'Équipement', 'u', 'Tarière à main', 240],
    ['gl_prop', 'Fournitures', 's', 'Bonbonnes de propane', 42],
    ['ht_410', 'Équipement', 'u', 'Fusil .410 à un coup', 1100],
    ['hm_410', 'Fournitures', 's', 'Cartouches .410, plomb', 60],
    ['hb_casq', 'Vêtements', 'u', 'Casquette de la coop', 120],
    ['hb_cuir', 'Vêtements', 'u', 'Veste du Grand Sec', 40200],
    ['nr_poivre', 'Fournitures', 's', 'Poivre de Cayenne', 55],
    ['nr_sifflet', 'Équipement', 'u', 'Sifflet de garde', 650],
    ['vqcle', 'Équipement', 'u', 'Clé du Cratère', 0],
    ['vqr1', 'Cannes', 'c', 'La Rélienne', 0],
    ['vqfollet', 'Leurres et appâts', 'l', 'Feu follet en bocal', 0],
    ['bousso', 'Équipement', 'u', 'Boussole de poche', 75],
    ['rouille', 'Apparences', 'a', 'Rouille honnête', 0],
    ['diable', 'Apparences', 'a', 'Chasse-galerie', 0],
  ];
  for (const [id, g, t, n, prix] of expected) {
    const item = byId.get(id);
    assert.ok(item, `missing catalogue item ${id}`);
    assert.equal(item.g, g, id);
    assert.equal(item.t, t, id);
    assert.equal(item.n, n, id);
    assert.equal(item.prix, prix, id);
  }
  assert.equal(catalog.filter(i => i.g === 'Apparences').length, 43);
  assert.ok(catalog.some(i => i.id.startsWith('o_')));
  assert.ok(catalog.some(i => i.id.startsWith('vq')));
});

test('missing, empty or malformed EXG fails with a clear catalogue error', () => {
  const data = catalogue.extractGameData();
  const { EXG, ...withoutExg } = data;
  assert.throws(() => catalogue.checkGameData(withoutExg), /catalogue:.*EXG.*missing/i);
  assert.throws(() => catalogue.checkGameData({ ...data, EXG: {} }), /catalogue:.*EXG.*empty/i);
  assert.throws(
    () => catalogue.checkGameData({ ...data, EXG: { ...data.EXG, lac: { ...data.EXG.lac, w: undefined } } }),
    /catalogue:.*EXG\["lac"\].*w/
  );
  assert.throws(
    () => catalogue.buildCatalog({ sources: { 'm_explore.js': '' } }),
    /catalogue:.*EXG/
  );
});

test('validateCatalog rejects duplicate ids and invalid prices', () => {
  const catalog = catalogue.buildCatalog();
  assert.throws(
    () => catalogue.validateCatalog(catalog.concat([{ ...catalog[0] }])),
    /catalogue:.*duplicate/i
  );
  const neg = catalog.map((item, i) => (i === 0 ? { ...item, prix: -5 } : item));
  assert.throws(() => catalogue.validateCatalog(neg), /catalogue:.*invalid price/i);
  const nan = catalog.map((item, i) => (i === 0 ? { ...item, prix: NaN } : item));
  assert.throws(() => catalogue.validateCatalog(nan), /catalogue:.*invalid price/i);
  assert.throws(() => catalogue.validateCatalog(catalog, { minItems: catalog.length + 1 }), /catalogue:.*incomplete/i);
});

test('CLI requires an ORDER argument and --check validates without writing', () => {
  const script = path.join(__dirname, '..', 'catalogue.js');
  const missing = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /catalogue:.*ORDER/);

  const check = spawnSync(process.execPath, [script, JSON.stringify(['m_explore']), '--check'], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
  assert.match(check.stdout, /491 items/);
});
