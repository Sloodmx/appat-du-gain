const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, makeClient, freshSave, register, login } = require('./helpers');

test('serveur : sauvegardes, économie, prises, auth, casino, récompenses, audit', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());

  // ---- sauvegarde : validation, écarts, débit ----
  const p1 = makeClient(srv.base);
  await register(p1, 'joueur1', 'motdepasse1');
  let r = await p1.put('/api/sauvegarde', { rev: 0, data: freshSave() });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.rev, 1);
  r = await p1.get('/api/sauvegarde'); assert.equal(r.status, 200); assert.equal(r.body.rev, 1);

  // gains / états invraisemblables refusés
  for (const [label, data] of [
    ['argent énorme', freshSave({ money: 1e9 })],
    ['niveau 60', freshSave({ lv: 60 })],
    ['chance 101', freshSave({ bonus: { chance: 101 } })],
    ['poisson trop lourd', freshSave({ cooler: [{ sp: 'perchaude', w: 999, cm: 300 }] })],
    ['objet inconnu', freshSave({ own: { r0: 1, m0: 1, l0: 1, p0: 1, bidon: 1 } })],
    ['plomb inconnu', freshSave({ plomb: 'bidon' })],
    ['sac inconnu', freshSave({ sac: 'bidon' })],
    ['boîte inconnue', freshSave({ boite: 'bidon' })],
    ['leurres en boîte invalides', freshSave({ carry: ['bidon'] })],
    ['bas de ligne inconnu', freshSave({ leader: 'bidon' })],
    ['hameçon inconnu', freshSave({ hamecon: 'bidon' })],
    ['sous-état invalide', freshSave({ qt: { v: 2 } })],
  ]) {
    const x = await p1.put('/api/sauvegarde', { rev: 1, data });
    assert.equal(x.status, 422, label + ' devrait être refusé: ' + x.text);
  }
  r = await p1.put('/api/sauvegarde', { rev: 1, data: freshSave({ money: 100 }) });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.rev, 2);
  const spam = await Promise.all(Array.from({ length: 30 }, () => p1.put('/api/sauvegarde', { rev: 999, data: freshSave({ money: 100 }) })));
  assert.ok(spam.some(x => x.status === 429), 'limite de fréquence des sauvegardes');

  // ---- prises ----
  const good = { sp: 'perchaude', w: .5, cm: 33, place: 'lac', age: 0 };
  r = await p1.post('/api/prise', good); assert.equal(r.status, 200, r.text); assert.equal(r.body.compte, true);
  for (const [label, body] of [
    ['permis manquant', { sp: 'grande', w: 1, cm: 38, place: 'lac', age: 0 }],
    ['lieu incompatible', { sp: 'saumon', w: 5, cm: 74, place: 'lac', age: 0 }],
    ['poids hors espèce', { sp: 'perchaude', w: 99, cm: 300, place: 'lac', age: 0 }],
    ['longueur incohérente', { sp: 'perchaude', w: .5, cm: 250, place: 'lac', age: 0 }],
    ['antidatage', { sp: 'perchaude', w: .5, cm: 33, place: 'lac', age: 7 * 864e5 }],
  ]) {
    const x = await p1.post('/api/prise', body);
    assert.equal(x.status, 422, label + ': ' + x.text);
  }
  const prSpam = await Promise.all(Array.from({ length: 14 }, () => p1.post('/api/prise', { sp: 'perchaude', w: .5, cm: 33, place: 'lac', age: 0 })));
  assert.ok(prSpam.some(x => x.status === 429), 'limite de débit des prises');
  const l = await p1.get('/api/classement'); assert.equal(l.status, 200);

  // ---- casino / chance / sous-états ----
  const cco = makeClient(srv.base); await register(cco, 'chanceok', 'motdepasse1');
  r = await cco.put('/api/sauvegarde', { rev: 0, data: freshSave({ bonus: { chance: 100 } }) });
  assert.equal(r.status, 200, 'chance 100 acceptée: ' + r.text);
  const cbad = makeClient(srv.base); await register(cbad, 'chancebad', 'motdepasse1');
  r = await cbad.put('/api/sauvegarde', { rev: 0, data: freshSave({ bonus: { chance: 101 } }) });
  assert.equal(r.status, 422, 'chance 101 refusée');
  const cas = makeClient(srv.base); await register(cas, 'casino1', 'motdepasse1');
  const csOk = { day: 1, net: 0, shoe: '6'.repeat(52), bj: null };
  const bjtOk = { k: 'abc123', q: 1, v: 10, b: { c: 10, f: [] }, x: 0, dl: 0, h: null, d: null };
  r = await cas.put('/api/sauvegarde', { rev: 0, data: freshSave({ cs: csOk, bjt: bjtOk }) });
  assert.equal(r.status, 200, 'état casino conforme accepté: ' + r.text);
  const cas2 = makeClient(srv.base); await register(cas2, 'casino2', 'motdepasse1');
  r = await cas2.put('/api/sauvegarde', { rev: 0, data: freshSave({ cs: { ...csOk, shoe: 'triche' } }) });
  assert.equal(r.status, 422, 'sabot de cartes invalide refusé');
  const cas3 = makeClient(srv.base); await register(cas3, 'casino3', 'motdepasse1');
  r = await cas3.put('/api/sauvegarde', { rev: 0, data: freshSave({ bjt: { k: 'bad' } }) });
  assert.equal(r.status, 422, 'mise blackjack invalide refusée');

  // ---- auth : pas de verrouillage ciblé par compte, codes de récupération ----
  const vReg = makeClient(srv.base); await register(vReg, 'victime', 'motdepasse1');
  const attacker = makeClient(srv.base);
  for (let i = 0; i < 30; i++) {
    const ip = `203.0.113.${1 + Math.floor(i / 5)}`;
    await login(attacker, 'victime', 'mauvais-mdp', ip);
  }
  const goodLogin = makeClient(srv.base);
  r = await login(goodLogin, 'victime', 'motdepasse1', '198.51.100.77');
  assert.equal(r.status, 200, 'le bon mot de passe depuis une autre IP passe encore: ' + r.text);

  const rc = makeClient(srv.base);
  r = await login(rc, 'victime', 'motdepasse1');
  assert.equal(r.status, 200);
  r = await rc.post('/api/codes-recuperation', { mdp: 'motdepasse1' });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.codes.length, 8);
  const code = r.body.codes[0];
  const rec = makeClient(srv.base);
  r = await rec.post('/api/recuperation', { nom: 'victime', code: 'AAAA-BBBB-CCCC', nouveau: 'nouveaumdp1' });
  assert.equal(r.status, 401);
  r = await rec.post('/api/recuperation', { nom: 'victime', code, nouveau: 'nouveaumdp1' });
  assert.equal(r.status, 200, r.text);
  r = await login(rec, 'victime', 'motdepasse1'); assert.equal(r.status, 401);
  r = await login(rec, 'victime', 'nouveaumdp1'); assert.equal(r.status, 200);
  const rec2 = makeClient(srv.base);
  r = await rec2.post('/api/recuperation', { nom: 'victime', code, nouveau: 'encoreunmdp1' });
  assert.equal(r.status, 401, 'un code de récupération est à usage unique');

  // ---- admin, récompenses idempotentes, journal exportable ----
  const adm = makeClient(srv.base);
  r = await login(adm, 'admin', 'adminpass123'); assert.equal(r.status, 200, r.text);
  r = await adm.get('/api/admin/journal/export', { raw: true });
  assert.equal(r.status, 200); assert.match(r.headers.get('content-type') || '', /ndjson/);
  assert.match(r.headers.get('content-disposition') || '', /attachment/);
  r = await p1.get('/api/admin/journal/export'); assert.equal(r.status, 403);

  const pl = await p1.get('/api/moi'); const pid = pl.body.id;
  r = await adm.post('/api/admin/ajuster', { id: pid, ops: [{ k: 'chance', n: 500 }] });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.chance, 100, 'bonus de chance plafonné côté serveur');
  const part = await adm.get('/api/admin/partie/' + pid);
  assert.equal(part.body.chance, 100);

  r = await p1.post('/api/recompense', { k: 'mission', id: 'essai_1', m: 100, x: 10 });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.deja, false);
  r = await p1.post('/api/recompense', { k: 'mission', id: 'essai_1', m: 100, x: 10 });
  assert.equal(r.status, 200, r.text); assert.equal(r.body.deja, true);
  r = await p1.post('/api/recompense', { k: 'mission', id: 'trop', m: 999999999, x: 10 });
  assert.equal(r.status, 422);
});
