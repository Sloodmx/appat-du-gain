const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const AJUSTE = require(path.resolve(__dirname, '../src/ajuste.js'));

test('les ajustements plafonnent le bonus de chance à 100 %', () => {
  const s = { bonus: {} };
  const d = AJUSTE.faire(s, { k: 'chance', n: 500 });
  assert.equal(d, 100);
  assert.equal(s.bonus.chance, 100);
  assert.equal(AJUSTE.faire(s, { k: 'chance', n: 50 }), 0);
  assert.equal(AJUSTE.faire(s, { k: 'chance', n: -250 }), -100);
  assert.equal(s.bonus.chance, undefined);
});

test('les ajustements d’argent restent bornés et renvoient l’écart réel', () => {
  const s = { money: 100 };
  assert.equal(AJUSTE.faire(s, { k: 'argent', n: 50 }), 50);
  assert.equal(s.money, 150);
  assert.equal(AJUSTE.faire(s, { k: 'argent', n: -500 }), -150);
  assert.equal(s.money, 0);
});

test('suite refuse un trou dans la file de révisions', () => {
  const adj = [{ r: 2, ops: [{ k: 'argent', n: 5 }] }, { r: 3, ops: [{ k: 'argent', n: 7 }] }];
  assert.deepEqual(AJUSTE.suite(adj, 1, 3), [{ k: 'argent', n: 5 }, { k: 'argent', n: 7 }]);
  assert.equal(AJUSTE.suite(adj, 0, 3), null);
  assert.equal(AJUSTE.suite(adj, 1, 4), null);
});
