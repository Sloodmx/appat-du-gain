// Serveur de « L'appât du gain » : comptes, rôles, sauvegardes, classement et relais multijoueur.
// Toutes les permissions sont vérifiées ici ; l'interface du jeu ne fait que les refléter.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), vm = require('vm');
const { WebSocketServer } = require('ws');

/* ---- réglages ---- */
const E = process.env, int = (v, d) => Number.isFinite(+v) && v !== undefined && v !== '' ? +v : d;
const PORT = int(E.PORT, 8420), DATA = path.resolve(E.DATA_DIR || '/data');
const PUB = [path.join(__dirname, 'public'), path.join(__dirname, '..', 'public')].find(p => fs.existsSync(p));
const MAX_ROOM = int(E.MAX_JOUEURS, 12), MAX_CLIENTS = int(E.MAX_CONNEXIONS, 100), MAX_COMPTES = int(E.MAX_COMPTES, 500);
const PROXIES = int(E.TRUST_PROXY, 0);                       // nombre de proxys devant le serveur ; 0 = ignorer X-Forwarded-For
const ORIGINES = (E.ORIGINES || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
const TZ = E.TZ_JEU || 'America/Toronto', DECAL = int(E.HORLOGE_DECALAGE_MS, 0); // décalage : pour les tests
const now = () => Date.now() + DECAL;
const DAY = 864e5, SESSION = 30 * DAY, MAX_SAVE = 256 * 1024, HZ = 20;
const ROLES = ['joueur', 'moderateur', 'admin'], INS = ['ouvertes', 'code', 'fermees'];

/* ---- fichiers : écriture atomique, secours si le fichier est abîmé ---- */
fs.mkdirSync(path.join(DATA, 'saves'), { recursive: true, mode: 0o700 });
const file = n => path.join(DATA, n);
function writeAtomic(f, text) {
  const tmp = f + '.' + crypto.randomBytes(4).toString('hex') + '.tmp', fd = fs.openSync(tmp, 'wx', 0o600);
  try { fs.writeSync(fd, text); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
  try { const d = fs.openSync(path.dirname(f), 'r'); fs.fsyncSync(d); fs.closeSync(d); } catch { }
}
function readJson(f, bak) {
  for (const p of [f, bak].filter(Boolean)) {
    let t; try { t = fs.readFileSync(p, 'utf8'); } catch (e) { if (e.code === 'ENOENT') continue; throw e; }
    try { const o = JSON.parse(t); if (o && typeof o === 'object') return o; } catch { }
    const bad = p + '.abime-' + Date.now(); try { fs.renameSync(p, bad); } catch { }
    console.error('Fichier abîmé mis de côté :', path.basename(bad));
  }
  return null;
}
// petit magasin JSON : garde toujours la version précédente en .bak
function store(name, def) {
  const f = file(name + '.json'), b = file(name + '.bak.json'), had = fs.existsSync(f) || fs.existsSync(b), d = readJson(f, b);
  if (had && !d && name === 'comptes') { console.error('Les comptes sont illisibles. Restaure comptes.json avant de redémarrer.'); process.exit(1); }
  let t = null;
  const s = { d: { ...def, ...(d || {}) }, save() { clearTimeout(t); t = null; try { if (fs.existsSync(f)) { fs.copyFileSync(f, b); fs.chmodSync(b, 0o600); } } catch { } writeAtomic(f, JSON.stringify(s.d)); }, soon(ms = 2000) { if (!t) t = setTimeout(() => s.save(), ms); }, flush() { if (t) s.save(); } };
  return s;
}
for (const f of fs.readdirSync(DATA).concat(fs.readdirSync(path.join(DATA, 'saves')).map(f => 'saves/' + f))) if (f.endsWith('.tmp')) fs.rmSync(file(f), { force: true });
const comptes = store('comptes', { users: {} }), sessions = store('sessions', { s: {} }), reglages = store('reglages', {}), scores = store('scores', { u: {} }), concours = store('concours', { sem: null, hist: [], boite: {}, tro: {} });
const users = comptes.d.users, byKey = new Map(Object.values(users).map(u => [u.key, u]));
if (!INS.includes(reglages.d.ins)) { reglages.d.ins = INS.includes(E.INSCRIPTIONS) ? E.INSCRIPTIONS : 'ouvertes'; reglages.d.code = String(E.CODE_INSCRIPTION || ''); }
if (reglages.d.ins === 'code' && !reglages.d.code) { console.error('INSCRIPTIONS=code sans CODE_INSCRIPTION : inscriptions fermées.'); reglages.d.ins = 'fermees'; }
if (!Array.isArray(reglages.d.prix)) reglages.d.prix = [25000, 10000, 5000];
reglages.save();

function audit(qui, quoi, cible = '', plus = '') {
  const f = file('journal.log');
  try { if (fs.existsSync(f) && fs.statSync(f).size > 1e6) fs.renameSync(f, f + '.1'); fs.appendFileSync(f, JSON.stringify({ t: new Date(now()).toISOString(), qui, quoi, cible, plus }) + '\n', { mode: 0o600 }); } catch (e) { console.error('journal', e.code); }
}

/* ---- mots de passe ---- */
const SC = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
let busy = 0; const wait = [];
async function scrypt(pw, salt) { // deux à la fois au maximum, pour ne pas vider la mémoire
  if (busy >= 2) { if (wait.length > 24) throw http503(); await new Promise(r => wait.push(r)); } else busy++;
  try { return await new Promise((ok, no) => crypto.scrypt(pw.normalize('NFKC'), salt, 32, SC, (e, k) => e ? no(e) : ok(k))); }
  finally { const n = wait.shift(); n ? n() : busy--; }
}
const http503 = () => Object.assign(new Error('occupé'), { http: 503 });
const hashPw = async pw => { const salt = crypto.randomBytes(16); return { salt: salt.toString('base64'), hash: (await scrypt(pw, salt)).toString('base64') }; };
const FAUX = { salt: crypto.randomBytes(16).toString('base64'), hash: crypto.randomBytes(32).toString('base64') };
const checkPw = async (u, pw) => { const c = u || FAUX, k = await scrypt(pw, Buffer.from(c.salt, 'base64')); return crypto.timingSafeEqual(k, Buffer.from(c.hash, 'base64')) && !!u; };
const pwOk = p => typeof p === 'string' && p.length >= 8 && p.length <= 128;

/* ---- comptes ---- */
const NOM = /^[\p{Script=Latin}\p{Nd}][\p{Script=Latin}\p{Nd}_-]{2,15}$/u;
const nameOf = n => typeof n === 'string' ? n.normalize('NFKC').trim() : '';
const keyOf = n => nameOf(n).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
async function addUser(nom, pw, role, must = false) {
  const h = await hashPw(pw), key = keyOf(nom); if (byKey.has(key)) return null;
  const u = { id: crypto.randomBytes(8).toString('hex'), nom: nameOf(nom), key, role, ...h, cree: now(), vu: 0, sus: false, must };
  users[u.id] = u; byKey.set(key, u); comptes.save(); return u;
}
const admins = () => Object.values(users).filter(u => u.role === 'admin' && !u.sus);

/* ---- sessions ---- */
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
function newSession(u, req) { const t = crypto.randomBytes(32).toString('base64url'); sessions.d.s[sha(t)] = { u: u.id, c: now(), v: now(), a: String(req.headers['user-agent'] || '').slice(0, 120) }; sessions.save(); return t; }
function cookieTok(req) { const m = /(?:^|;\s*)peche=([\w-]{43})(?:;|$)/.exec(req.headers.cookie || ''); return m ? m[1] : null; }
function auth(req) {
  const t = cookieTok(req); if (!t) return null; const h = sha(t), s = sessions.d.s[h]; if (!s) return null;
  const u = users[s.u]; if (!u || u.sus || now() - s.v > SESSION) { delete sessions.d.s[h]; sessions.soon(); return null; }
  if (now() - s.v > 3600e3) { s.v = now(); sessions.soon(); s.renew = 1; } u.vu = now(); return { u, h, t, s };
}
function revoke(uid, keep) { let n = 0; for (const [h, s] of Object.entries(sessions.d.s)) if (s.u === uid && h !== keep) { delete sessions.d.s[h]; n++; } if (n) sessions.save(); return n; }
setInterval(() => { let n = 0; for (const [h, s] of Object.entries(sessions.d.s)) if (now() - s.v > SESSION || !users[s.u]) { delete sessions.d.s[h]; n++; } if (n) sessions.save(); }, 3600e3).unref();

/* ---- anti-force brute ---- */
const hits = new Map(); // clé -> {n, t (fin de fenêtre), b (bloqué jusqu'à)}
const blocked = k => { const h = hits.get(k); return h && h.b > Date.now() ? Math.ceil((h.b - Date.now()) / 1000) : 0; };
function hit(k, max, win) { const t = Date.now(); let h = hits.get(k); if (!h || (h.t < t && h.b < t)) hits.set(k, h = { n: 0, t: t + win, b: 0, k: h && t - h.t < win ? h.k || 0 : 0 }); if (++h.n >= max) { h.k = (h.k || 0) + 1; h.b = t + Math.min(900e3, 30e3 * 2 ** (h.k - 1)); h.t = h.b; h.n = 0; } }
setInterval(() => { const t = Date.now(); for (const [k, h] of hits) if (h.t < t - 1800e3 && h.b < t) hits.delete(k); }, 300e3).unref();
function ipOf(req) { if (PROXIES > 0) { const l = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean), v = l[l.length - PROXIES]; if (v) return v.slice(0, 64); } return req.socket.remoteAddress || '?'; }

/* ---- espèces : lues dans le jeu lui-même ---- */
const HTML = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
function lit(name, close) { const i = HTML.indexOf('\nconst ' + name + '='); if (i < 0) return null; const j = HTML.indexOf('\n' + close + ';', i), k = HTML.indexOf(close + ';\n', i), e = Math.min(j < 0 ? 1e9 : j + 1, k < 0 ? 1e9 : k); try { return vm.runInNewContext('(' + HTML.slice(i + 8 + name.length, e + 1) + ')', {}, { timeout: 500 }); } catch { return null; } }
const FISH = lit('FISH', ']'), PLACES = lit('PLACES', '}');
if (!Array.isArray(FISH) || !FISH.length || !PLACES) { console.error('Impossible de lire les espèces dans public/index.html'); process.exit(1); }
const F = new Map(FISH.map(f => [f.id, f]));
const EXG = lit('EXG', '}') || {};                            // poisson légendaire de chaque lieu : plus lourd que le maximum de son espèce
const legende = (sp, w, place) => { const g = Object.hasOwn(EXG, String(place)) ? EXG[place] : null; return !!g && g.sp === sp && g.w === w; };

/* ---- objets et ajustements : produits par build.js à partir du jeu ---- */
const AJUSTE = require(path.join(PUB, 'ajuste.js')), CATALOGUE = JSON.parse(fs.readFileSync(path.join(PUB, 'catalogue.json'), 'utf8')), OBJETS = new Map(CATALOGUE.map(o => [o.t + ':' + o.id, o]));

/* ---- sauvegardes ---- */
const savF = id => path.join(DATA, 'saves', id + '.json'), savB = id => path.join(DATA, 'saves', id + '.bak.json');
const getSave = id => { const r = readJson(savF(id), savB(id)); return r && Number.isInteger(r.rev) && r.data ? r : { rev: 0, at: 0, data: null, prix: [] }; };
function putSave(id, rec) { try { if (fs.existsSync(savF(id))) { fs.copyFileSync(savF(id), savB(id)); fs.chmodSync(savB(id), 0o600); } } catch { } writeAtomic(savF(id), JSON.stringify(rec)); }
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
// structure générale : clés sûres, textes courts, nombres finis, profondeur limitée
function sane(v, d = 0) {
  if (v === null || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) <= 1e13;
  if (typeof v === 'string') return v.length <= 400;
  if (typeof v !== 'object' || d > 8) return false;
  if (Array.isArray(v)) return v.length <= 3000 && v.every(x => sane(x, d + 1));
  const k = Object.keys(v); return k.length <= 2000 && k.every(x => x.length <= 80 && !['__proto__', 'constructor', 'prototype'].includes(x) && sane(v[x], d + 1));
}
const inR = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
function saveOk(s) {
  if (!isObj(s) || s.v !== 1 || !sane(s)) return false;
  if (!inR(s.money, 0, 1e12) || !inR(s.lv, 1, 100) || !Number.isInteger(s.lv) || !inR(s.xp, 0, 1e9) || !inR(s.day, 1, 1e7) || !isObj(s.own) || !isObj(s.qty) || !isObj(s.log) || !isObj(s.opt) || !Array.isArray(s.cooler)) return false;
  for (const f of s.cooler) if (!isObj(f) || !F.has(f.sp) || !inR(f.w, 0, F.get(f.sp).w[1] * 1.25)) return false;
  for (const [k, g] of Object.entries(s.log)) if (F.has(k) && (!isObj(g) || !inR(g.max, 0, F.get(k).w[1] * 1.25) || !inR(g.n, 0, 1e7))) return false;
  if (s.bonus !== undefined && (!isObj(s.bonus) || (s.bonus.chance !== undefined && !inR(s.bonus.chance, 0, 500)))) return false;
  return Object.values(s.qty).every(n => inR(n, -1, 1e6));
}
// Garde-fou contre les bonds évidents. Le jeu tourne chez le joueur : ça ne remplace pas un vrai serveur de jeu.
function jump(old, s, sec) { // bond de niveau invraisemblable ; l'argent gagné trop vite est retiré par gainExcess
  if (!old) return s.money > 5e6 || s.lv > 30;
  return s.lv - old.lv > 6 + sec / 15;
}
// gain d'argent jugé honnête : une réserve (pour une grosse vente de glacière) qui se recharge avec le temps
const GAIN_BASE = 600000, gainRate = lv => 30 + 15 * lv;
function gainExcess(r, money, lv) {
  const t = now(), a = isObj(r.aud) && Number.isFinite(r.aud.t) && Number.isFinite(r.aud.m) && Number.isFinite(r.aud.b) ? r.aud : { t, m: r.data ? r.data.money : 0, b: GAIN_BASE };
  const dt = Math.min(3600, Math.max(0, (t - a.t) / 1000));
  let b = Math.min(GAIN_BASE, a.b + gainRate(lv) * dt), ret = 0; const g = money - a.m;
  if (g > b) { ret = Math.ceil(g - b); b = 0; } else if (g > 0) b -= g;
  r.aud = { t, m: Math.round(money - ret), b: Math.round(b) };
  return ret;
}
function summary(u, s) { const q = scores.d.u[u.id] || (scores.d.u[u.id] = { pr: {} }); q.argent = Math.round(s.money); q.lv = s.lv; q.esp = Object.keys(s.log).filter(k => F.has(k)).length; scores.soon(); }

/* ---- concours de la semaine, du lundi 0 h au dimanche 23 h 59, heure de TZ ---- */
const dtf = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const parts = t => Object.fromEntries(dtf.formatToParts(t).map(p => [p.type, +p.value]));
const offs = t => { const p = parts(t); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; };
const midnight = (y, m, d) => { const g = Date.UTC(y, m, d); let t = g - offs(g); t = g - offs(t); return t; };
function weekOf(t) { const p = parts(t), wd = (new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() + 6) % 7, a = midnight(p.year, p.month - 1, p.day - wd), b = midnight(p.year, p.month - 1, p.day - wd + 7), q = parts(a); return { id: `${q.year}-${String(q.month).padStart(2, '0')}-${String(q.day).padStart(2, '0')}`, deb: a, fin: b, e: {} }; }
const better = (a, b) => b.w - a.w || a.at - b.at;           // le plus lourd gagne ; à poids égal, le premier arrivé
const eligible = (id, sem) => { const u = users[id]; return u && !u.sus; };
const rankWeek = sem => Object.entries(sem.e).filter(([id]) => eligible(id, sem)).map(([id, f]) => ({ id, ...f })).sort(better);
// La clôture, l'historique, les prix et les trophées tiennent dans un seul fichier : une écriture, donc tout ou rien.
function weekTick() {
  const c = concours.d;
  if (c.sem && now() < c.sem.fin) return;
  if (c.sem) {
    const top = rankWeek(c.sem).slice(0, 3), id = c.sem.id;
    if (!c.hist.some(h => h.id === id)) {
      top.forEach((f, i) => {
        const p = { id: id + ':' + (i + 1), rang: i + 1, argent: reglages.d.prix[i], sp: f.sp, w: f.w, cm: f.cm, sem: id };
        (c.boite[f.id] || (c.boite[f.id] = [])).push(p); (c.tro[f.id] || (c.tro[f.id] = [])).push({ rang: i + 1, sem: id, sp: f.sp, w: f.w });
      });
      c.hist.unshift({ id, g: top.map((f, i) => ({ u: f.id, nom: users[f.id].nom, sp: f.sp, w: f.w, cm: f.cm, argent: reglages.d.prix[i] })) }); c.hist = c.hist.slice(0, 12);
      audit('serveur', 'clôture du concours', id, top.map(f => users[f.id].nom).join(', '));
    }
  }
  c.sem = weekOf(now()); concours.save();
}
// Remet d'accord les anciens résultats avec la règle du poids. Sans effet la deuxième fois : on garde toujours le meilleur des deux.
function garder(uid, sp, w, cm, at) { // record personnel et concours de la semaine en cours
  const q = scores.d.u[uid] || (scores.d.u[uid] = { pr: {} }), pr = q.pr || (q.pr = {}), p = pr[sp], s = concours.d.sem, e = { sp, w, cm, at }, r = { rec: false, sem: false };
  if (!p || w > p[0] || (w === p[0] && at < p[2])) { pr[sp] = [w, cm, at]; r.rec = !p || w > p[0]; scores.soon(); }
  if (s && at >= s.deb && at < s.fin && (!s.e[uid] || better(e, s.e[uid]) < 0)) { s.e[uid] = e; r.sem = true; }
  return r;
}
function migrer() {
  if (!concours.d.sem) return; let n = 0;
  for (const [id, q] of Object.entries(scores.d.u)) if (users[id]) for (const [sp, v] of Object.entries(q.pr || {})) if (F.has(sp) && Array.isArray(v) && v.every(Number.isFinite) && garder(id, sp, ...v).sem) n++;
  // les légendes étaient refusées à tort (plus lourdes que le maximum de l'espèce) : le journal les a gardées
  for (const f of ['journal.log.1', 'journal.log']) { let t = ''; try { t = fs.readFileSync(file(f), 'utf8'); } catch { continue; }
    for (const l of t.split('\n')) { if (!l.includes('"prise refusée"')) continue; let j; try { j = JSON.parse(l); } catch { continue; }
      const u = byKey.get(keyOf(j.qui)), g = Object.values(EXG).find(g => g.sp === j.cible && String(g.w) === j.plus), at = Date.parse(j.t);
      if (u && g && F.has(g.sp) && at >= u.cree && garder(u.id, g.sp, g.w, Math.round(F.get(g.sp).k * Math.cbrt(g.w)), at).sem) n++; } }
  if (n) { concours.save(); audit('serveur', 'concours recalculé au poids', concours.d.sem.id, String(n)); }
}
migrer(); weekTick(); setInterval(weekTick, 10e3).unref();

/* ---- HTTP ---- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const index = HTML.replace(/<script src="reseau\.js"><\/script>/, '<script src="session.js"></script>\n<script src="reseau.js"></script>');
if (index === HTML) { console.error('public/index.html ne charge pas reseau.js'); process.exit(1); }
const files = new Map();
for (const f of fs.readdirSync(PUB)) { const t = TYPES[path.extname(f)]; if (!t) continue; const body = f === 'index.html' ? Buffer.from(index) : fs.readFileSync(path.join(PUB, f)); files.set('/' + f, { body, gz: zlib.gzipSync(body), type: t }); }
const inline = [...index.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
const OPEN = new Set(['/connexion.html', '/connexion.js']), ADMIN = new Set(['/admin.html', '/admin.js']);
function heads(req) {
  const h = /^[\w.:[\]-]{1,255}$/.test(req.headers.host || '') ? req.headers.host : '';
  return {
    'content-security-policy': `default-src 'none'; script-src 'self' ${inline}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' data: blob:; worker-src blob:; connect-src 'self'${h ? ` ws://${h} wss://${h}` : ''}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
    'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin', 'cross-origin-resource-policy': 'same-origin', 'cross-origin-opener-policy': 'same-origin',
    'permissions-policy': 'camera=(), microphone=(self), geolocation=(), payment=()', ...(isHttps(req) ? { 'strict-transport-security': 'max-age=15552000' } : {})
  };
}
const isHttps = req => String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
const cookie = (req, t, age) => `peche=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${isHttps(req) ? '; Secure' : ''}`;
function sameOrigin(req) {
  const o = req.headers.origin; if (!o || o === 'null') return false; if (ORIGINES.includes(o)) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}
function body(req, max) {
  return new Promise((ok, no) => {
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return no(Object.assign(new Error('type'), { http: 415 }));
    if (+req.headers['content-length'] > max) return no(Object.assign(new Error('taille'), { http: 413 }));
    let n = 0; const c = [];
    req.on('data', d => { n += d.length; if (n > max) { no(Object.assign(new Error('taille'), { http: 413 })); req.removeAllListeners('data'); req.resume(); } else c.push(d); });
    req.on('end', () => { try { const o = JSON.parse(Buffer.concat(c).toString('utf8')); isObj(o) ? ok(o) : no(Object.assign(new Error('json'), { http: 400 })); } catch { no(Object.assign(new Error('json'), { http: 400 })); } });
    req.on('error', no);
  });
}
const pub = u => ({ id: u.id, nom: u.nom, role: u.role, must: !!u.must });
const GENERIC = "Nom d'utilisateur ou mot de passe incorrect.";
const err = (http, m, plus) => Object.assign(new Error(m), { http, m, plus });

const server = http.createServer(async (req, res) => {
  const send = (code, o, h = {}) => { if (res.headersSent) return; const b = Buffer.from(JSON.stringify(o)); res.writeHead(code, { ...heads(req), 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'content-length': b.length, ...(code === 413 ? { connection: 'close' } : {}), ...h }); res.end(b); };
  const go = to => { res.writeHead(302, { ...heads(req), location: to, 'cache-control': 'no-store' }); res.end(); };
  try {
    const p = req.url.split('?')[0], M = req.method;
    if (p === '/health') return send(200, { ok: true, joueurs: wss.clients.size });
    if (p === '/api/photos' || p.startsWith('/api/photos/')) return await photos(p.slice(12), M, req, res, send);
    if (p.startsWith('/api/')) return await api(p.slice(5), M, req, send);
    if (M !== 'GET' && M !== 'HEAD') return send(405, { erreur: 'Méthode refusée' });
    const a = auth(req);
    const static_ = f => { const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), b = gz ? f.gz : f.body; res.writeHead(200, { ...heads(req), 'content-type': f.type, 'content-length': b.length, 'cache-control': 'private, no-cache', vary: 'accept-encoding', ...(gz ? { 'content-encoding': 'gzip' } : {}), ...(a && a.s.renew ? { 'set-cookie': cookie(req, a.t, SESSION / 1000) } : {}) }); if (a) delete a.s.renew; res.end(M === 'HEAD' ? undefined : b); };
    if (p === '/connexion') return a && !a.u.must ? go('/') : static_(files.get('/connexion.html'));
    if (p === '/' || p === '/index.html') return a && !a.u.must ? static_(files.get('/index.html')) : go('/connexion');
    if (p === '/admin') return !a || a.u.must ? go('/connexion') : a.u.role === 'admin' ? static_(files.get('/admin.html')) : go('/');
    if (p === '/session.js') {
      if (!a || a.u.must) return send(401, { erreur: 'Connexion requise' });
      const r = getSave(a.u.id), o = { moi: pub(a.u), rev: r.rev, adj: r.adj || [], data: r.data, prix: concours.d.boite[a.u.id] || [] };
      const b = Buffer.from('self.PECHE_SRV=' + JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';');
      res.writeHead(200, { ...heads(req), 'content-type': TYPES['.js'], 'content-length': b.length, 'cache-control': 'no-store' }); return res.end(b);
    }
    const f = files.get(p); if (!f) return send(404, { erreur: 'Introuvable' });
    if (!OPEN.has(p) && (!a || a.u.must)) return send(401, { erreur: 'Connexion requise' });
    if (ADMIN.has(p) && a.u.role !== 'admin') return send(403, { erreur: "Tu n'as pas la permission" });
    static_(f);
  } catch (e) {
    if (!e.http) console.error('erreur', req.method, req.url.split('?')[0], e.message);
    send(e.http || 500, { erreur: e.m || { 400: 'Demande illisible', 413: 'Trop gros', 415: 'Type refusé', 503: 'Serveur occupé, réessaie dans un instant' }[e.http] || 'Erreur du serveur', ...(e.plus || {}) });
  }
});
server.requestTimeout = 30e3; server.headersTimeout = 15e3; server.maxHeadersCount = 60;

const need = (a, role) => { if (!a) throw err(401, 'Connexion requise'); if (a.u.must) throw err(403, 'Change ton mot de passe avant de continuer'); if (role && ROLES.indexOf(a.u.role) < ROLES.indexOf(role)) { audit(a.u.nom, 'accès refusé', role); throw err(403, "Tu n'as pas la permission"); } return a.u; };
const topN = (l, id, f) => { const t = l.map((x, i) => ({ rang: i + 1, ...f(x), ...(x.id === id ? { moi: 1 } : {}) })); return { top: t.slice(0, 20), moi: t.find(x => x.moi) || null, total: t.length }; };

async function api(p, M, req, send) {
  const wr = M !== 'GET' && M !== 'HEAD'; if (wr && !sameOrigin(req)) throw err(403, 'Origine refusée');
  const ip = ipOf(req), a = auth(req), R = M + ' ' + p;
  if (M === 'GET' && p.startsWith('admin/partie/')) { need(a, 'admin'); return send(200, partie(joueur(p.slice(13)))); }
  switch (R) {
    case 'GET etat': return send(200, { inscriptions: reglages.d.ins, must: !!(a && a.u.must) });
    case 'GET moi': if (!a) throw err(401, 'Connexion requise'); return send(200, { ...pub(a.u), sessions: Object.entries(sessions.d.s).filter(([, s]) => s.u === a.u.id).map(([h, s]) => ({ ici: h === a.h, cree: s.c, vu: s.v, appareil: s.a })), trophees: concours.d.tro[a.u.id] || [] });
    case 'POST connexion': {
      const b = await body(req, 4096), key = keyOf(b.nom).slice(0, 32), kc = 'c:' + key + '|' + ip, kg = 'g:' + key, ki = 'i:' + ip, w = Math.max(blocked(kc), blocked(kg), blocked(ki));
      if (w) throw err(429, `Trop d'essais. Réessaie dans ${w < 90 ? w + ' secondes' : Math.ceil(w / 60) + ' minutes'}.`);
      hit(kc, 5, 900e3); hit(kg, 25, 900e3); hit(ki, 40, 900e3);   // compté avant la vérification : des essais simultanés ne passent pas
      const u = byKey.get(key), ok = typeof b.mdp === 'string' && b.mdp.length <= 128 && await checkPw(u, b.mdp);
      if (!ok || u.sus) { audit(key, 'connexion refusée', '', ip); if (ok) throw err(403, 'Ce compte est suspendu.'); throw err(401, GENERIC); }
      hits.delete(kc); if (a) { delete sessions.d.s[a.h]; } const t = newSession(u, req); audit(u.nom, 'connexion', '', ip);
      return send(200, { ok: true, must: !!u.must }, { 'set-cookie': cookie(req, t, SESSION / 1000) });
    }
    case 'POST inscription': {
      const b = await body(req, 4096), ki = 'n:' + ip, w = blocked(ki); if (w) throw err(429, 'Trop de comptes créés ou de codes essayés. Réessaie plus tard.');
      if (reglages.d.ins === 'fermees') throw err(403, 'Les inscriptions sont fermées. Demande à la personne qui gère le serveur.');
      if (reglages.d.ins === 'code') { const x = sha(String(b.code || '')), y = sha(reglages.d.code); if (!crypto.timingSafeEqual(Buffer.from(x), Buffer.from(y))) { hit(ki, 10, 3600e3); throw err(403, "Le code d'inscription n'est pas bon."); } }
      const nom = nameOf(b.nom); if (!NOM.test(nom)) throw err(422, 'Le nom doit avoir de 3 à 16 lettres, chiffres, tirets ou soulignés.');
      if (!pwOk(b.mdp)) throw err(422, 'Le mot de passe doit avoir au moins 8 caractères.');
      if (keyOf(b.mdp) === keyOf(nom)) throw err(422, 'Le mot de passe ne peut pas être ton nom.');
      hit(ki, 10, 3600e3);
      if (byKey.has(keyOf(nom))) throw err(409, 'Ce nom est déjà pris.'); if (Object.keys(users).length >= MAX_COMPTES) throw err(403, 'Le serveur est plein.');
      const u = await addUser(nom, b.mdp, 'joueur'); if (!u) throw err(409, 'Ce nom est déjà pris.');
      const t = newSession(u, req); audit(u.nom, 'inscription', '', ip); return send(200, { ok: true }, { 'set-cookie': cookie(req, t, SESSION / 1000) });
    }
    case 'POST deconnexion': if (a) { delete sessions.d.s[a.h]; sessions.save(); drop(a.u.id, 4003, a.h); } return send(200, { ok: true }, { 'set-cookie': cookie(req, 'x', 0) });
    case 'POST deconnexion-partout': if (!a) throw err(401, 'Connexion requise'); revoke(a.u.id); drop(a.u.id, 4003); audit(a.u.nom, 'déconnexion partout'); return send(200, { ok: true }, { 'set-cookie': cookie(req, 'x', 0) });
    case 'POST mot-de-passe': {
      if (!a) throw err(401, 'Connexion requise'); const b = await body(req, 4096), k = 'p:' + a.u.id; if (blocked(k)) throw err(429, "Trop d'essais. Réessaie plus tard.");
      hit(k, 6, 900e3); if (typeof b.actuel !== 'string' || b.actuel.length > 128 || !await checkPw(a.u, b.actuel)) throw err(403, "Le mot de passe actuel n'est pas bon.");
      if (!pwOk(b.nouveau)) throw err(422, 'Le nouveau mot de passe doit avoir au moins 8 caractères.'); if (b.nouveau === b.actuel) throw err(422, "Choisis un mot de passe différent de l'ancien.");
      Object.assign(a.u, await hashPw(b.nouveau), { must: false }); comptes.save(); hits.delete(k); revoke(a.u.id, a.h); audit(a.u.nom, 'mot de passe changé'); return send(200, { ok: true });
    }
    case 'GET sauvegarde': { const u = need(a), r = getSave(u.id); return send(200, { rev: r.rev, data: r.data }); }
    case 'PUT sauvegarde': case 'POST sauvegarde': {
      const u = need(a), b = await body(req, MAX_SAVE + 512), r = getSave(u.id);
      if (!Number.isInteger(b.rev) || b.rev !== r.rev) { const adj = Number.isInteger(b.rev) && AJUSTE.suite(r.adj, b.rev, r.rev); return send(409, { erreur: 'Ta partie a été sauvegardée ailleurs.', rev: r.rev, ...(adj ? { adj } : {}) }); }
      const s = b.data; if (!saveOk(s)) throw err(422, "Cette sauvegarde n'est pas valide.");
      if (Buffer.byteLength(JSON.stringify(s)) > MAX_SAVE) throw err(413, 'Sauvegarde trop grosse');
      const sec = r.at ? (now() - r.at) / 1000 : 0, big = jump(r.data, s, sec), neuf = s.lv === 1 && s.money <= 60 && !Object.keys(s.log).length;
      if (big && u.role !== 'admin') { audit(u.nom, 'sauvegarde refusée', '', `${r.data ? r.data.money : 0} -> ${s.money}, niveau ${r.data ? r.data.lv : 1} -> ${s.lv}`); throw err(422, 'Progression impossible : sauvegarde refusée.', { refuse: 1 }); }
      s.opt.adm = 0;
      // un guichet a peut-être été trouvé : l'argent gagné trop vite est retiré tout de suite
      if (r.data && u.role !== 'admin') {
        const ex = gainExcess(r, s.money, Math.max(r.data.lv, s.lv));
        if (ex > 0) {
          const ops = [{ k: 'argent', n: -ex, nom: 'Retrait' }];
          r.rev++; r.adj = [...(r.adj || []), { r: r.rev, ops }].slice(-200); putSave(u.id, r);
          audit(u.nom, 'argent retiré', 'gain invraisemblable', `+${Math.round(s.money - r.data.money)} $ en ${Math.round(sec)} s : ${ex} $ retirés`);
          return send(409, { erreur: 'Un gain d\'argent invraisemblable a été retiré.', rev: r.rev, adj: ops });
        }
      }
      const rec = { rev: r.rev + 1, at: now(), prix: r.prix || [], data: s, aud: r.aud }; putSave(u.id, rec); summary(u, s); return send(200, { rev: rec.rev });
    }
    case 'POST prise': {
      const u = need(a), b = await body(req, 1024), f = F.get(b.sp); weekTick();
      if (!f || !(inR(b.w, f.w[0] * .99, f.w[1] * 1.001) || legende(b.sp, b.w, b.place)) || !inR(b.cm, f.k * Math.cbrt(b.w) * .94 - 1, f.k * Math.cbrt(b.w) * 1.06 + 1) || !Object.hasOwn(PLACES, String(b.place)) || !f.pl.includes(b.place)) { audit(u.nom, 'prise refusée', String(b.sp).slice(0, 20), String(b.w).slice(0, 12) + ' ' + String(b.place).slice(0, 20)); throw err(422, 'Prise impossible'); }
      const t = now(), k = rate.get(u.id) || { n: 5, t }; k.n = Math.min(5, k.n + (t - k.t) / 5000); k.t = t; rate.set(u.id, k); if (k.n < 1) throw err(429, 'Trop de prises'); k.n--;
      const g = garder(u.id, f.id, Math.round(b.w * 1000) / 1000, Math.round(b.cm), t - (inR(b.age, 0, 7 * DAY) ? Math.floor(b.age) : 0)); if (g.sem) concours.save(); // age : prise renvoyée après une panne
      const l = rankWeek(concours.d.sem); return send(200, { ok: true, compte: true, record: g.rec, semaine: g.sem, rang: l.findIndex(x => x.id === u.id) + 1, total: l.length });
    }
    case 'GET classement': {
      const u = need(a); weekTick(); const L = Object.entries(scores.d.u).filter(([id]) => users[id] && !users[id].sus).map(([id, q]) => ({ id, nom: users[id].nom, ...q })), H = L.filter(q => q.argent !== undefined), c = concours.d;
      const big = L.map(q => { const e = Object.entries(q.pr || {}).sort((x, y) => y[1][0] - x[1][0] || x[1][2] - y[1][2])[0]; return e && { id: q.id, nom: q.nom, sp: e[0], w: e[1][0], cm: e[1][1], at: e[1][2] }; }).filter(Boolean).sort(better);
      const esp = FISH.map(f => { let b = null; for (const q of L) { const v = q.pr && q.pr[f.id]; if (v && (!b || better({ w: v[0], at: v[2] }, b) < 0)) b = { sp: f.id, nom: q.nom, w: v[0], cm: v[1], at: v[2], ...(q.id === u.id ? { moi: 1 } : {}) }; } return b; }).filter(Boolean), sem = rankWeek(c.sem);
      return send(200, {
        argent: topN(H.slice().sort((x, y) => y.argent - x.argent), u.id, q => ({ nom: q.nom, v: q.argent })), niveau: topN(H.slice().sort((x, y) => y.lv - x.lv || y.argent - x.argent), u.id, q => ({ nom: q.nom, v: q.lv })), especes: topN(H.slice().sort((x, y) => y.esp - x.esp), u.id, q => ({ nom: q.nom, v: q.esp })),
        gros: topN(big, u.id, q => ({ nom: q.nom, sp: q.sp, w: q.w, cm: q.cm })), parEspece: esp, semaine: { ...topN(sem, u.id, q => ({ nom: users[q.id].nom, sp: q.sp, w: q.w, cm: q.cm })), id: c.sem.id, reste: Math.max(0, c.sem.fin - now()), prix: reglages.d.prix },
        historique: c.hist.map(h => ({ id: h.id, g: h.g.map(({ u: _, ...g }) => g) })), trophees: c.tro[u.id] || [], boite: c.boite[u.id] || []
      });
    }
    case 'POST prix': { // l'identifiant du prix est noté dans la sauvegarde avant d'être retiré de la boîte : jamais crédité deux fois
      const u = need(a), b = await body(req, 1024), box = concours.d.boite[u.id] || [], x = box.find(q => q.id === b.id); if (!x) throw err(404, 'Ce prix a déjà été réclamé.');
      const r = getSave(u.id); if (!r.data) throw err(409, "Commence d'abord une partie."); if (b.rev !== r.rev) return send(409, { erreur: 'Ta partie a changé, réessaie.', rev: r.rev });
      let argent = 0; r.prix = r.prix || []; if (!r.prix.includes(x.id)) { r.data.money = Math.min(1e12, Math.round(r.data.money + x.argent)); if (r.aud) r.aud.m = Math.round(r.data.money); r.prix.push(x.id); r.rev++; delete r.adj; r.at = now(); putSave(u.id, r); summary(u, r.data); argent = x.argent; }
      concours.d.boite[u.id] = box.filter(q => q.id !== x.id); if (!concours.d.boite[u.id].length) delete concours.d.boite[u.id]; concours.save(); audit(u.nom, 'prix réclamé', x.id, String(argent)); return send(200, { ok: true, argent, rev: r.rev, money: r.data.money });
    }
    /* ---- gestion ---- */
    case 'GET admin/joueurs': { const u = need(a, 'moderateur'), ad = u.role === 'admin', on = new Set([...wss.clients].map(w => w.uid));
      return send(200, { moi: u.id, joueurs: Object.values(users).map(x => { const q = scores.d.u[x.id] || {}; return { id: x.id, nom: x.nom, role: x.role, sus: x.sus, cree: x.cree, vu: x.vu, enLigne: on.has(x.id), ...(ad ? { argent: q.argent ?? null, lv: q.lv ?? null } : {}) }; }).sort((x, y) => y.enLigne - x.enLigne || y.vu - x.vu), ...(ad ? { ins: reglages.d.ins, code: reglages.d.code, prix: reglages.d.prix } : {}) }); }
    case 'GET admin/journal': { need(a, 'admin'); let l = []; try { l = fs.readFileSync(file('journal.log'), 'utf8').trim().split('\n').slice(-100).reverse().map(x => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean); } catch { } return send(200, { journal: l }); }
    case 'POST admin/expulser': case 'POST admin/rafraichir': case 'POST admin/suspendre': case 'POST admin/role': case 'POST admin/mot-de-passe': case 'POST admin/supprimer': {
      const what = p.slice(6), u = need(a, ['expulser', 'rafraichir', 'suspendre'].includes(what) ? 'moderateur' : 'admin'), b = await body(req, 4096), x = typeof b.id === 'string' && Object.hasOwn(users, b.id) ? users[b.id] : null;
      if (!x) throw err(404, 'Compte introuvable'); if (u.role === 'moderateur' && x.role !== 'joueur') throw err(403, "Un modérateur ne peut agir que sur les joueurs."); if (x === u && what !== 'role' && what !== 'rafraichir') throw err(422, 'Tu ne peux pas faire ça sur ton propre compte.');
      const last = x.role === 'admin' && !x.sus && admins().length <= 1;
      if (what === 'rafraichir') { let n = 0, k = 0; for (const w of wss.clients) if (w.uid === x.id) { say(w, { t: 'reload' }); n++; } if (n) { const iv = setInterval(() => { let still = 0; for (const w of wss.clients) if (w.uid === x.id) { say(w, { t: 'reload' }); still++; } if (!still || ++k > 8) clearInterval(iv); }, 1500); iv.unref(); } audit(u.nom, 'rafraîchir la page', x.nom); return send(200, { ok: true, enLigne: n > 0 }); }
      else if (what === 'expulser') { revoke(x.id); drop(x.id, 4003); }
      else if (what === 'suspendre') { const v = b.oui !== false; if (v && last) throw err(422, 'Impossible : c\'est le dernier admin.'); x.sus = v; comptes.save(); if (v) { revoke(x.id); drop(x.id, 4003); } audit(u.nom, v ? 'suspension' : 'réactivation', x.nom); return send(200, { ok: true }); }
      else if (what === 'role') { if (!ROLES.includes(b.role)) throw err(422, 'Rôle inconnu'); if (last && b.role !== 'admin') throw err(422, 'Impossible : c\'est le dernier admin.'); if (x.role !== b.role) { const old = x.role; x.role = b.role; comptes.save(); revoke(x.id, x === u ? a.h : undefined); drop(x.id, 4003); audit(u.nom, 'rôle', x.nom, old + ' -> ' + b.role); } return send(200, { ok: true }); }
      else if (what === 'mot-de-passe') { const n = crypto.randomBytes(9).toString('base64url'); Object.assign(x, await hashPw(n), { must: true }); comptes.save(); revoke(x.id); drop(x.id, 4003); audit(u.nom, 'mot de passe réinitialisé', x.nom); return send(200, { ok: true, temporaire: n }); }
      else { if (last) throw err(422, 'Impossible : c\'est le dernier admin.'); revoke(x.id); drop(x.id, 4003); delete users[x.id]; byKey.delete(x.key); comptes.save(); delete scores.d.u[x.id]; scores.save(); for (const k of ['boite', 'tro']) delete concours.d[k][x.id]; delete concours.d.sem.e[x.id]; concours.save(); for (const f of [savF(x.id), savB(x.id)]) fs.rmSync(f, { force: true }); }
      audit(u.nom, what, x.nom); return send(200, { ok: true });
    }
    case 'GET admin/catalogue': need(a, 'admin'); return send(200, { objets: CATALOGUE, fixes: AJUSTE.FIXES });
    case 'POST admin/ajuster': {
      const u = need(a, 'admin'), b = await body(req, 8192), x = joueur(b.id), r = getSave(x.id); if (!r.data) throw err(409, `${x.nom} n'a pas encore commencé de partie.`);
      if (!Array.isArray(b.ops) || !b.ops.length || b.ops.length > 50) throw err(422, 'Rien à changer');
      const fait = [], av = r.data.money;
      for (const o of b.ops) {
        if (!isObj(o) || !Number.isInteger(o.n) || Math.abs(o.n) > AJUSTE.MAX) throw err(422, 'Quantité invalide');
        const c = o.k === 'objet' ? OBJETS.get(o.t + ':' + o.id) : null; if (!c && o.k !== 'argent' && o.k !== 'chance') throw err(422, 'Objet inconnu');
        const q = c ? { k: 'objet', id: c.id, t: c.t, n: o.n, nom: c.n } : o.k === 'chance' ? { k: 'chance', n: o.n, nom: 'Chance' } : { k: 'argent', n: o.n }; q.n = AJUSTE.faire(r.data, q); if (q.n) fait.push(q);
      }
      if (!fait.length) return send(200, { ...partie(x), fait });
      if (!saveOk(r.data)) throw err(422, "Cette sauvegarde n'est pas valide.");
      if (r.aud) r.aud.m = Math.round(r.data.money);
      r.rev++; r.adj = [...(r.adj || []), { r: r.rev, ops: fait }].slice(-200); putSave(x.id, r); summary(x, r.data);
      for (const q of fait) audit(u.nom, (q.k === 'argent' ? 'argent ' : q.k === 'chance' ? 'chance ' : 'objet ') + (q.n > 0 ? 'donné' : 'retiré'), x.nom, q.k === 'argent' ? `${Math.abs(q.n)} $ (${av} -> ${r.data.money})` : q.k === 'chance' ? `${Math.abs(q.n)} % (total ${Math.round(+((r.data.bonus || {}).chance) || 0)} %)` : `${q.nom} x${Math.abs(q.n)}`);
      for (const w of wss.clients) if (w.uid === x.id) say(w, { t: 'ajust' });
      return send(200, { ...partie(x), fait });
    }
    case 'POST admin/reglages': { const u = need(a, 'admin'), b = await body(req, 4096), d = reglages.d;
      if (b.ins !== undefined) { if (!INS.includes(b.ins)) throw err(422, 'Réglage inconnu'); const code = b.code === undefined ? d.code : String(b.code).trim(); if (b.ins === 'code' && (code.length < 4 || code.length > 64)) throw err(422, "Le code d'inscription doit avoir de 4 à 64 caractères."); d.ins = b.ins; d.code = code; }
      if (b.prix !== undefined) { if (!Array.isArray(b.prix) || b.prix.length !== 3 || !b.prix.every(n => Number.isInteger(n) && n >= 0 && n <= 1e7)) throw err(422, 'Les prix doivent être entre 0 et 10 000 000 $.'); d.prix = b.prix; }
      reglages.save(); audit(u.nom, 'réglages', d.ins, d.prix.join('/')); return send(200, { ok: true, ins: d.ins, code: d.code, prix: d.prix }); }
  }
  throw err(404, 'Introuvable');
}
const rate = new Map();
const joueur = id => { if (typeof id !== 'string' || !Object.hasOwn(users, id)) throw err(404, 'Compte introuvable'); return users[id]; };
function partie(x) { // ce qu'un admin voit de la partie d'un joueur
  const r = getSave(x.id), d = r.data; if (!d) return { id: x.id, nom: x.nom, vide: true };
  return { id: x.id, nom: x.nom, rev: r.rev, at: r.at, argent: d.money, lv: d.lv, chance: Math.round(+((d.bonus || {}).chance) || 0), objets: CATALOGUE.map(o => [o.t, o.id, AJUSTE.combien(d, o)]).filter(q => q[2]) };
}

/* ---- tableaux de photos : un par carte et un au casino, communs à tous. Images dans photos/<id>.jpg, index dans photos.json ---- */
const PH = { max: 90 * 1024, places: 12, parTableau: 3, total: 20, duree: 60 * DAY }, phDir = path.join(DATA, 'photos');
fs.mkdirSync(phDir, { recursive: true, mode: 0o700 });
const phIdx = store('photos', { b: {} }), phFile = id => path.join(phDir, id + '.jpg'), phBoard = b => b === 'casino' || Object.hasOwn(PLACES, b);
if (!isObj(phIdx.d.b)) phIdx.d.b = {};
for (const b of Object.keys(phIdx.d.b)) { const l = phIdx.d.b[b]; if (!phBoard(b) || !Array.isArray(l)) delete phIdx.d.b[b]; else phIdx.d.b[b] = l.filter(q => isObj(q) && /^[0-9a-f]{16}$/.test(q.id) && Number.isInteger(q.s) && q.s >= 0 && q.s < PH.places && typeof q.u === 'string' && typeof q.n === 'string' && Number.isFinite(q.at)); }
const phOf = b => (Object.hasOwn(phIdx.d.b, b) ? phIdx.d.b[b] : []).filter(q => Object.hasOwn(users, q.u) && now() - q.at < PH.duree);
const phCan = (u, q) => q.u === u.id || u.role === 'admin' || (u.role === 'moderateur' && (users[q.u] || { role: 'joueur' }).role === 'joueur');
const phList = (u, b) => ({ max: PH.parTableau, l: phOf(b).map(q => ({ id: q.id, s: q.s, n: q.n, u: users[q.u].nom, at: q.at, moi: q.u === u.id, del: phCan(u, q) })) });
const phTell = b => { for (const w of wss.clients) if (w.room) say(w, { t: 'photos', b }); };
// vérifie la structure du JPEG et enlève les métadonnées ; null si ce n'est pas une image acceptable
function jpeg(b) {
  const n = b.length; if (n < 200 || n > PH.max || b[0] !== 0xff || b[1] !== 0xd8 || b[n - 2] !== 0xff || b[n - 1] !== 0xd9) return null;
  const out = [b.subarray(0, 2)]; let i = 2, sof = false;
  while (i + 4 <= n) {
    if (b[i] !== 0xff) return null; const m = b[i + 1], l = b.readUInt16BE(i + 2);
    if (m < 0xc0 || (m >= 0xd0 && m <= 0xd9) || l < 2 || i + 2 + l > n) return null;
    if (m === 0xc0 || m === 0xc1 || m === 0xc2) { if (sof || l < 11 || b[i + 4] !== 8) return null; const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7); if (h < 16 || w < 16 || h > 640 || w > 640) return null; sof = true; }
    if (m === 0xda) { out.push(b.subarray(i)); return sof ? Buffer.concat(out) : null; }
    if (!(m >= 0xe1 && m <= 0xef) && m !== 0xfe) out.push(b.subarray(i, i + 2 + l)); i += 2 + l;
  }
  return null;
}
// photos expirées, comptes supprimés et fichiers orphelins
function phClean() {
  let n = 0; const keep = new Set();
  for (const b of Object.keys(phIdx.d.b)) { const l = phOf(b).filter(q => fs.existsSync(phFile(q.id))); if (l.length !== phIdx.d.b[b].length) { phIdx.d.b[b] = l; n++; } for (const q of l) keep.add(q.id + '.jpg'); }
  if (n) phIdx.save(); for (const f of fs.readdirSync(phDir)) if (!keep.has(f)) fs.rmSync(path.join(phDir, f), { force: true });
}
phClean(); setInterval(() => { try { phClean(); } catch (e) { console.error('photos', e.message); } }, 600e3).unref();
async function photos(p, M, req, res, send) {
  const wr = M !== 'GET' && M !== 'HEAD'; if (wr && !sameOrigin(req)) throw err(403, 'Origine refusée');
  const u = need(auth(req)); p = p.replace(/^\//, ''); if (!take('pg' + u.id, 150, 5)) throw err(429, 'Trop de demandes. Attends un peu.');
  if (!wr) {
    const m = /^img\/([0-9a-f]{16})\.jpg$/.exec(p);
    if (m) {
      if (!Object.keys(phIdx.d.b).some(b => phOf(b).some(q => q.id === m[1]))) throw err(404, 'Photo introuvable');
      let f; try { f = await fs.promises.readFile(phFile(m[1])); } catch { throw err(404, 'Photo introuvable'); }
      res.writeHead(200, { ...heads(req), 'content-type': 'image/jpeg', 'content-length': f.length, 'content-disposition': 'inline; filename="photo.jpg"', 'cache-control': 'private, max-age=3600' }); return res.end(M === 'HEAD' ? undefined : f);
    }
    if (phBoard(p)) return send(200, phList(u, p));
  } else if (M === 'POST' && p === '') {
    if (isMuted(u.id)) throw err(403, 'Tu es en sourdine : tu ne peux pas accrocher de photo.');
    if (!take('pp' + u.id, 6, 1 / 20)) throw err(429, 'Trop de photos en peu de temps. Attends une minute.');
    const b = await body(req, Math.ceil(PH.max * 4 / 3) + 2048), n = cleanMsg(b.n).slice(0, 90) || 'Sans titre';
    if (typeof b.b !== 'string' || !phBoard(b.b) || !Number.isInteger(b.s) || b.s < 0 || b.s >= PH.places) throw err(422, 'Tableau inconnu');
    const img = typeof b.j === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(b.j) ? jpeg(Buffer.from(b.j, 'base64')) : null; if (!img) throw err(422, "Cette image n'est pas acceptée.");
    const l = phOf(b.b); if (l.some(q => q.s === b.s)) throw err(409, 'Cette place vient d\'être prise.');
    if (l.filter(q => q.u === u.id).length >= PH.parTableau) throw err(422, `Tu as déjà ${PH.parTableau} photos sur ce tableau. Retires-en une.`);
    if (Object.keys(phIdx.d.b).reduce((a, k) => a + phOf(k).filter(q => q.u === u.id).length, 0) >= PH.total) throw err(422, `Tu as déjà ${PH.total} photos accrochées en tout. Retires-en une.`);
    const id = crypto.randomBytes(8).toString('hex'); writeAtomic(phFile(id), img); // l'image d'abord : un arrêt entre les deux laisse un orphelin, effacé au nettoyage
    phIdx.d.b[b.b] = [...l, { id, s: b.s, u: u.id, n, at: now() }]; phIdx.save(); phTell(b.b); return send(200, phList(u, b.b));
  } else if (M === 'POST' && p === 'retirer') {
    const b = await body(req, 1024), k = Object.keys(phIdx.d.b).find(k => phOf(k).some(q => q.id === b.id)); if (!k) throw err(404, 'Cette photo a déjà été retirée.');
    const q = phIdx.d.b[k].find(q => q.id === b.id); if (!phCan(u, q)) throw err(403, "Tu peux retirer seulement tes photos.");
    phIdx.d.b[k] = phIdx.d.b[k].filter(x => x !== q); phIdx.save(); fs.rmSync(phFile(q.id), { force: true }); if (q.u !== u.id) audit(u.nom, 'photo retirée', users[q.u].nom, k); phTell(k); return send(200, phList(u, k));
  }
  throw err(404, 'Introuvable');
}

/* ---- relais multijoueur : le nom et le rôle viennent du compte, jamais du client ---- */
const wss = new WebSocketServer({ noServer: true, maxPayload: 16384 }); // 16 Ko seulement pour la signalisation vocale, 4 Ko pour le reste
const rooms = new Map(); let seq = 0;
server.on('upgrade', (req, sock, head) => {
  const no = c => { sock.write(`HTTP/1.1 ${c} Refused\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); sock.destroy(); };
  sock.on('error', () => { });
  if (req.url.split('?')[0] !== '/ws') return no(404); if (!sameOrigin(req)) return no(403);
  const a = auth(req); if (!a || a.u.must) return no(401); if (wss.clients.size >= MAX_CLIENTS) return no(503);
  drop(a.u.id, 4001); // un seul personnage par compte : la nouvelle fenêtre prend la place
  wss.handleUpgrade(req, sock, head, ws => {
    ws.uid = a.u.id; ws.sh = a.h; ws.id = (++seq).toString(36).padStart(6, '0') + crypto.randomBytes(3).toString('hex'); ws.room = null; ws.state = null; ws.alive = true; ws.tokens = 60; ws.last = Date.now();
    ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => { }); ws.on('close', () => leave(ws));
    ws.on('message', (raw, bin) => { try {
      if (bin) return son(ws, raw);
      const t = Date.now(); ws.tokens = Math.min(60, ws.tokens + (t - ws.last) * .03); ws.last = t; if (--ws.tokens < 0) return ws.tokens < -200 ? ws.close(1008) : undefined;
      let m; try { m = JSON.parse(raw); } catch { return; } if (!isObj(m) || ws.readyState !== 1) return;
      if (raw.length > 4096 && m.t !== 'rtc') return ws.close(1009);
      if (m.t === 'join') { const name = String(m.room || '').slice(0, 40).replace(/[^\w-]/g, '') || 'commun'; leave(ws); const r = rooms.get(name) || new Set(); if (r.size >= MAX_ROOM) return say(ws, { t: 'full' }); rooms.set(name, r); r.add(ws); r.dirty = true; ws.room = name; ws.state = null; ws.delta = m.d === 1; ws.neuf = ws.chg = true; say(ws, { t: 'joined', id: ws.id }); chatHello(ws); }
      else if (m.t === 'state' && ws.room && isObj(m.s)) { const u = users[ws.uid]; ws.state = { ...m.s, n: u.nom, role: u.role, m: undefined }; ws.chg = true; rooms.get(ws.room).dirty = true; }
      else if (ws.room && Object.hasOwn(CHAT, m.t)) CHAT[m.t](ws, m, rooms.get(ws.room));
    } catch (e) { console.error('message ws', e.message); ws.close(1008); } });
  });
});
const say = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 262144) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
function leave(ws) { const r = rooms.get(ws.room); if (!r) return; r.delete(ws); if (ws.voix) { ws.voix = false; voixList(r); } ws.rel = null; r.dirty = true; if (!r.size) rooms.delete(ws.room); ws.room = null; }
/* ---- chat écrit : en mémoire seulement, 50 messages par salon, jamais sur disque ---- */
const STUN = E.STUN_URL === undefined ? 'stun:stun.l.google.com:19302' : E.STUN_URL, TURN = E.TURN_URL || '', TSEC = E.TURN_SECRET || '', MAX_VOIX = Math.min(8, int(E.MAX_VOCAL, 8));
if (TURN && !TSEC) console.error('TURN_URL sans TURN_SECRET : relais TURN ignoré.');
const buckets = new Map(); // débit par compte, pour qu'une reconnexion ne remette pas le compteur à zéro
function take(k, max, perSec, cost = 1) { const t = Date.now(), b = buckets.get(k) || { n: max, t }; b.n = Math.min(max, b.n + (t - b.t) / 1000 * perSec); b.t = t; buckets.set(k, b); if (b.n < cost) return false; b.n -= cost; return true; }
setInterval(() => { const t = Date.now(); for (const [k, b] of buckets) if (t - b.t > 6e5) buckets.delete(k); }, 6e5).unref();
const cleanMsg = s => Array.from((typeof s === 'string' ? s.slice(0, 1000) : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u2028\u2029]/gu, m => m === '\u200d' ? m : ' ').replace(/\p{M}{4,}/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 200).join('');
const isMuted = uid => (users[uid] && users[uid].muet || 0) > now();
const isMod = ws => ['moderateur', 'admin'].includes((users[ws.uid] || {}).role);
const near = (a, b) => { const x = a.state, y = b.state; return !!(x && y && [x.x, x.z, y.x, y.z].every(Number.isFinite) && typeof x.p === 'string' && x.p === y.p && !x.in === !y.in && Math.hypot(x.x - y.x, x.z - y.z) < 60); };
const cast = (r, o) => { const t = JSON.stringify(o); for (const w of r) say(w, t); };
const inRoom = (r, id) => { if (typeof id === 'string') for (const w of r) if (w.id === id) return w; return null; };
let mseq = 0;
function muets(r) { cast(r, { t: 'muets', l: [...r].filter(w => isMuted(w.uid)).map(w => w.id) }); }
// voix relayée : seulement vers les joueurs du vocal qui l'ont demandée, jamais enregistrée
function son(ws, raw) {
  const r = rooms.get(ws.room); if (!r || !ws.voix || !ws.rel || !ws.rel.size || raw.length > 2048 || isMuted(ws.uid) || !take('s' + ws.uid, 64000, 24000, Math.max(960, raw.length))) return;
  const f = Buffer.concat([Buffer.from([ws.id.length]), Buffer.from(ws.id), raw]); for (const w of r) if (w.voix && ws.rel.has(w.id) && w.readyState === 1 && w.bufferedAmount < 65536) w.send(f, { binary: true });
}
function voixList(r) {
  const on = new Set([...r].filter(w => w.voix).map(w => w.id)); for (const w of r) if (w.rel) { const n = w.rel.size; for (const id of w.rel) if (!w.voix || !on.has(id)) w.rel.delete(id); if (n !== w.rel.size) say(w, { t: 'relais', n: w.rel.size }); } const l = [...r].filter(w => w.voix).map(w => w.id); for (const w of r) say(w, { t: 'voix', l }); }
function chatHello(ws) { const r = rooms.get(ws.room); say(ws, { t: 'hist', l: (r.hist || []).filter(q => q.c === 'salon').map(({ uid, ...q }) => q) }); muets(r); voixList(r); }
function ice(uid) {
  const l = []; if (STUN) l.push({ urls: STUN.split(',').map(s => s.trim()) });
  if (TURN && TSEC) { const username = Math.floor(Date.now() / 1000 + 6 * 3600) + ':' + uid; l.push({ urls: TURN.split(',').map(s => s.trim()), username, credential: crypto.createHmac('sha1', TSEC).update(username).digest('base64') }); }
  return l;
}
const CHAT = {
  chat(ws, m, r) {
    if (isMuted(ws.uid)) return say(ws, { t: 'chatno', c: 'muet' });
    const txt = cleanMsg(m.m); if (!txt) return; if (!take('m' + ws.uid, 5, .5)) return say(ws, { t: 'chatno', c: 'vite' });
    const u = users[ws.uid], q = { id: ++mseq, from: ws.id, n: u.nom, role: u.role, c: m.c === 'prox' ? 'prox' : 'salon', m: txt, at: now() };
    (r.hist = r.hist || []).push({ ...q, uid: ws.uid }); if (r.hist.length > 50) r.hist.shift();
    const t = JSON.stringify({ t: 'chat', ...q }); for (const w of r) if (q.c === 'salon' || w === ws || near(ws, w)) say(w, t);
  },
  chatdel(ws, m, r) { // son propre message, ou n'importe lequel d'un joueur pour un modérateur
    const i = (r.hist || []).findIndex(q => q.id === m.id); if (i < 0) return; const q = r.hist[i], own = q.uid === ws.uid;
    if (!own && !(isMod(ws) && (users[ws.uid].role === 'admin' || (users[q.uid] || { role: 'joueur' }).role === 'joueur'))) return say(ws, { t: 'chatno', c: 'droit' });
    r.hist.splice(i, 1); cast(r, { t: 'chatdel', id: q.id }); if (!own) audit(users[ws.uid].nom, 'message supprimé', q.n);
  },
  muet(ws, m, r) { // minutes = 0 : redonne la parole
    const w = inRoom(r, m.id), x = w && users[w.uid], u = users[ws.uid]; if (!x) return; if (!isMod(ws) || w === ws || (u.role === 'moderateur' && x.role !== 'joueur')) return say(ws, { t: 'chatno', c: 'droit' });
    const min = Number.isFinite(m.min) ? Math.min(43200, Math.max(0, m.min)) : 60; if (min) x.muet = now() + min * 6e4; else delete x.muet; comptes.save(); audit(u.nom, min ? 'muet' : 'parole redonnée', x.nom, min ? min + ' min' : '');
    if (min) { for (const [, q] of rooms) for (const y of q) if (y.uid === w.uid && y.voix) { y.voix = false; voixList(q); } } muets(r); say(w, { t: 'chatno', c: min ? 'muet' : 'parole' });
  },
  /* ---- vocal : signalisation entre joueurs, et relais du son quand la connexion directe est bloquée ---- */
  relais(ws, m, r) { const w = inRoom(r, m.to); if (!w || w === ws || !w.voix || !ws.voix || !take('q' + ws.uid, 30, .5)) return; w.rel = w.rel || new Set(); if (m.on === true) w.rel.add(ws.id); else w.rel.delete(ws.id); say(w, { t: 'relais', n: w.rel.size }); },
  voix(ws, m, r) {
    if (m.on !== true) { if (ws.voix) { ws.voix = false; voixList(r); } return; }
    if (isMuted(ws.uid)) return say(ws, { t: 'chatno', c: 'muet' }); if (!ws.voix && [...r].filter(w => w.voix).length >= MAX_VOIX) return say(ws, { t: 'chatno', c: 'plein' });
    if (!take('v' + ws.uid, 8, .2)) return say(ws, { t: 'chatno', c: 'voixvite' });
    ws.voix = true; say(ws, { t: 'glace', ice: ice(ws.uid) }); voixList(r);
  },
  rtc(ws, m, r) {
    const w = inRoom(r, m.to), d = m.d; if (!w || w === ws || !ws.voix || !w.voix || !isObj(d) || isMuted(ws.uid)) return;
    if (!take('r' + ws.uid, 200, 15, d.k === 'ice' ? 1 : 4)) return;
    const n = Number.isInteger(d.n) && d.n >= 0 && d.n < 1e9 ? d.n : 0; let o;
    if ((d.k === 'offer' || d.k === 'answer') && typeof d.sdp === 'string' && d.sdp.length < 12000 && d.sdp.startsWith('v=0')) o = { k: d.k, n, sdp: d.sdp };
    else if (d.k === 'ice' && typeof d.c === 'string' && d.c.length < 600) o = { k: 'ice', n, c: d.c, mid: String(d.mid ?? '').slice(0, 16), li: Number.isInteger(d.li) ? d.li : 0 };
    else if (d.k === 'again') o = { k: 'again', n }; else return;
    say(w, { t: 'rtc', from: ws.id, d: o });
  }
};
function drop(uid, code, h) { for (const w of wss.clients) if (w.uid === uid && (!h || w.sh === h)) { leave(w); w.close(code); setTimeout(() => w.terminate(), 2000).unref(); } }
setInterval(() => { for (const r of rooms.values()) if (r.dirty) { r.dirty = false; const l = [...r], all = () => full ||= JSON.stringify({ t: 'peers', p: l.map(w => [w.id, w.state]) }); let full, dif; // un nouveau venu reçoit tout, les autres seulement ce qui a changé
  for (const w of l) if (w.bufferedAmount >= 262144) w.neuf = true; else if (w.neuf || !w.delta) { say(w, all()); w.neuf = false; } else say(w, dif ||= JSON.stringify({ t: 'peers', p: l.map(q => q.chg ? [q.id, q.state] : [q.id]) }));
  for (const w of l) w.chg = false; } }, 1000 / HZ);
setInterval(() => { for (const w of wss.clients) { const s = sessions.d.s[w.sh]; if (!s) { w.close(4003); continue; } s.v = now(); if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } sessions.soon(30e3); }, 25e3);

/* ---- démarrage ---- */
const flush = () => { for (const s of [comptes, sessions, scores, concours]) try { s.flush(); } catch { } };
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { flush(); process.exit(0); });
setInterval(() => comptes.soon(), 300e3).unref();
(async () => {
  if (!admins().length) {
    const nom = E.ADMIN_UTILISATEUR || 'admin', given = pwOk(E.ADMIN_MOT_DE_PASSE), pw = given ? E.ADMIN_MOT_DE_PASSE : crypto.randomBytes(12).toString('base64url');
    if (!NOM.test(nameOf(nom))) { console.error('ADMIN_UTILISATEUR invalide : 3 à 16 lettres, chiffres, tirets ou soulignés.'); process.exit(1); }
    if (E.ADMIN_MOT_DE_PASSE && !given) console.error('ADMIN_MOT_DE_PASSE ignoré : il faut au moins 8 caractères.');
    if (byKey.has(keyOf(nom))) { console.error(`Aucun admin actif et le compte « ${nom} » existe déjà. Choisis un autre ADMIN_UTILISATEUR.`); process.exit(1); }
    const u = await addUser(nom, pw, 'admin', !given); audit('serveur', 'premier admin', u.nom);
    console.log(given ? `Compte admin « ${u.nom} » créé.` : `\n==================================================\n Compte admin créé\n Nom : ${u.nom}\n Mot de passe temporaire : ${pw}\n Affiché une seule fois. À changer à la connexion.\n==================================================\n`);
  }
  server.listen(PORT, () => console.log(`L'appât du gain : http://0.0.0.0:${PORT}`));
})();
