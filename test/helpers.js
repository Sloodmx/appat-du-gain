const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), net = require('node:net');
const ROOT = path.resolve(__dirname, '..');

function freePort() {
  return new Promise((ok, no) => {
    const s = net.createServer();
    s.once('error', no);
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); });
  });
}

async function startServer(opts = {}) {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'appat-test-'));
  const port = await freePort();
  const env = {
    ...process.env,
    PORT: String(port), DATA_DIR: data, TRUST_PROXY: '1',
    INSCRIPTIONS: opts.inscriptions || 'ouvertes',
    ADMIN_UTILISATEUR: opts.adminUser || 'admin',
    ADMIN_MOT_DE_PASSE: opts.adminPass || 'adminpass123',
    TZ_JEU: opts.tz || 'America/Toronto',
  };
  const proc = spawn(process.execPath, [path.join(ROOT, 'server/server.js')], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = '';
  proc.stdout.on('data', d => { out += d; });
  proc.stderr.on('data', d => { err += d; });
  const base = `http://127.0.0.1:${port}`;
  let up = false;
  for (let i = 0; i < 160; i++) {
    if (proc.exitCode !== null) throw new Error('server exited early: ' + err + out);
    try { const r = await fetch(base + '/health'); if (r.ok) { up = true; break; } } catch { }
    await new Promise(r => setTimeout(r, 50));
  }
  if (!up) { proc.kill('SIGKILL'); throw new Error('server not ready: ' + err + out); }
  return {
    base, data, proc,
    errors: () => err,
    async stop() {
      try { proc.kill('SIGTERM'); } catch { }
      await new Promise(r => setTimeout(r, 150));
      try { proc.kill('SIGKILL'); } catch { }
      try { fs.rmSync(data, { recursive: true, force: true }); } catch { }
    },
  };
}

function makeClient(base) {
  const c = {
    cookie: '',
    async req(p, { method = 'GET', body, headers = {}, ip, raw = false } = {}) {
      const h = { ...headers };
      if (body !== undefined) h['content-type'] = 'application/json';
      if (method !== 'GET' && method !== 'HEAD') h.origin = base;
      if (c.cookie) h.cookie = c.cookie;
      if (ip) h['x-forwarded-for'] = ip;
      const r = await fetch(base + p, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
      const sc = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : (r.headers.get('set-cookie') ? [r.headers.get('set-cookie')] : []);
      for (const s of sc) {
        const m = /peche=([^;]+)/.exec(s);
        if (m) c.cookie = m[1] === 'x' ? '' : 'peche=' + m[1];
      }
      if (raw) return { status: r.status, headers: r.headers, text: await r.text(), buffer: null };
      const text = await r.text();
      let data = null; try { data = JSON.parse(text); } catch { }
      return { status: r.status, headers: r.headers, body: data, text };
    },
    get(p, o) { return c.req(p, o); },
    post(p, body, o = {}) { return c.req(p, { ...o, method: 'POST', body }); },
    put(p, body, o = {}) { return c.req(p, { ...o, method: 'PUT', body }); },
  };
  return c;
}

function freshSave(over = {}) {
  const s = {
    v: 1, pv: 1, bonus: {}, money: 60, xp: 0, lv: 1,
    rod: 'r0', reel: 'm0', line: 'l0', lure: 'ver', plomb: null, sac: null, boite: null, carry: [], leader: null, hamecon: null,
    own: { r0: 1, m0: 1, l0: 1, p0: 1 }, qty: { ver: -1 }, sup: {},
    boat: null, riding: null, last: null, lastVeh: null, dock: 0,
    place: 'lac', day: 1, hour: 6.5, weather: 'Ensoleillé', nextW: 12,
    cooler: [], log: {}, orders: [], oday: 0, trophies: 0, fav: [],
    opt: { sens: 1, vol: .6, mus: .35, q: 1, dif: 1, adm: 0 },
  };
  return { ...s, ...over };
}

async function register(client, nom, mdp = 'motdepasse1', ip) {
  const r = await client.post('/api/inscription', { nom, mdp }, ip ? { ip } : {});
  if (r.status !== 200) throw new Error('register failed ' + r.status + ' ' + r.text);
  return r;
}
async function login(client, nom, mdp, ip) {
  return client.post('/api/connexion', { nom, mdp }, ip ? { ip } : {});
}

module.exports = { ROOT, startServer, makeClient, freshSave, register, login };
