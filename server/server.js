// Serveur de « L'appât du gain » : fichiers du jeu et relais multijoueur (WebSocket).
// Le relais ne garde rien : il redonne à chaque joueur l'état des autres joueurs du même salon.
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8420;
const MAX_ROOM = +process.env.MAX_JOUEURS || 12;   // joueurs par salon
const MAX_CLIENTS = +process.env.MAX_CONNEXIONS || 100;
const MAX_IP = +process.env.MAX_PAR_IP || 100;     // derrière un proxy, tous ont la même IP
const HZ = 12, MAX_MSG = 4096;

const PUB = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const files = new Map(fs.readdirSync(PUB).filter(f => TYPES[path.extname(f)]).map(f => ['/' + f, { body: fs.readFileSync(path.join(PUB, f)), type: TYPES[path.extname(f)] }]));
const zlib = require('zlib');
for (const f of files.values()) f.gz = zlib.gzipSync(f.body);

const server = http.createServer((req, res) => {
  const p = req.url.split('?')[0];
  if (p === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, joueurs: wss.clients.size })); }
  const f = files.get(p === '/' ? '/index.html' : p);
  if (!f || (req.method !== 'GET' && req.method !== 'HEAD')) { res.writeHead(f ? 405 : 404); return res.end(); }
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), body = gz ? f.gz : f.body;
  res.writeHead(200, { 'content-type': f.type, 'content-length': body.length, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', vary: 'accept-encoding', ...(gz ? { 'content-encoding': 'gzip' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : body);
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG });
const rooms = new Map(), perIp = new Map();
let seq = 0;

wss.on('connection', (ws, req) => {
  // Même origine seulement : un autre site ne peut pas se brancher sur ton serveur.
  const o = req.headers.origin, host = req.headers['x-forwarded-host'] || req.headers.host;
  let same = !o; try { same = same || new URL(o).host === host; } catch { }
  const ip = req.socket.remoteAddress, n = perIp.get(ip) || 0;
  if (!same || wss.clients.size > MAX_CLIENTS || n >= MAX_IP) return ws.close(1008);
  perIp.set(ip, n + 1);
  ws.id = (++seq).toString(36).padStart(6, '0') + Math.random().toString(36).slice(2, 8);
  ws.room = null; ws.state = null; ws.alive = true; ws.tokens = 60; ws.last = Date.now();
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => { });
  ws.on('message', raw => {
    const t = Date.now(); ws.tokens = Math.min(60, ws.tokens + (t - ws.last) * .03); ws.last = t;
    if (--ws.tokens < 0) return ws.tokens < -200 ? ws.close(1008) : undefined;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join') {
      const name = String(m.room || '').slice(0, 40).replace(/[^\w-]/g, '') || 'commun';
      leave(ws);
      const r = rooms.get(name) || new Set();
      if (r.size >= MAX_ROOM) return send(ws, { t: 'full' });
      rooms.set(name, r); r.add(ws); r.dirty = true; ws.room = name; ws.state = null;
      send(ws, { t: 'joined', id: ws.id });
    } else if (m.t === 'state' && ws.room && m.s && typeof m.s === 'object' && !Array.isArray(m.s)) {
      ws.state = m.s; rooms.get(ws.room).dirty = true;
    }
  });
  ws.on('close', () => { leave(ws); const k = (perIp.get(ip) || 1) - 1; k > 0 ? perIp.set(ip, k) : perIp.delete(ip); });
});
const send = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 262144) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
function leave(ws) { const r = rooms.get(ws.room); if (!r) return; r.delete(ws); r.dirty = true; ws.room = null; if (!r.size) for (const [k, v] of rooms) if (v === r) rooms.delete(k); }

setInterval(() => {
  for (const r of rooms.values()) if (r.dirty) { r.dirty = false; const msg = JSON.stringify({ t: 'peers', p: [...r].map(w => [w.id, w.state]) }); for (const w of r) send(w, msg); }
}, 1000 / HZ);
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 25000);

server.listen(PORT, () => console.log(`L'appât du gain : http://0.0.0.0:${PORT}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
