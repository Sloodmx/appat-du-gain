// Writes public/catalogue.json: every item an admin can give or take, read from the game sources themselves.
// The game scripts run once in an isolated context where the browser and three.js are stubbed out.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ORDER = JSON.parse(process.argv[2]), src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const stub = () => { const p = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () { } : k === 'length' ? 0 : k === 'then' ? undefined : p, set: () => true, apply: () => p, construct: () => p, has: () => true }); return p; };
const quiet = { log() { }, warn() { }, error() { } }, c = { console: quiet, performance, URL, atob, btoa, devicePixelRatio: 1, innerWidth: 800, innerHeight: 600 };
for (const k of ['THREE', 'document', 'localStorage', 'navigator', 'location', 'crypto', 'screen', 'matchMedia', 'Image', 'AudioContext', 'fetch', 'Path2D', 'getComputedStyle']) c[k] = stub();
for (const k of ['addEventListener', 'setTimeout', 'setInterval', 'clearTimeout', 'requestAnimationFrame', 'queueMicrotask']) c[k] = () => 0;
c.self = c.window = c; vm.createContext(c);
const run = (name, code) => { try { vm.runInContext(code, c, { filename: name, timeout: 30000 }); } catch (e) { throw new Error(`catalogue: ${name}: ${e.message}`); } };
const head = src('index.head.html');
run('index.head.html', head.slice(head.lastIndexOf('<script>') + 8).replace(/^\s*\{/, '')); // the block opened here is closed in e_game.js
for (const f of ORDER) if (f !== 'e_game') run(f, src(f + '.js'));                          // e_game only starts the game
run('liste', `self.LISTE = JSON.stringify([
  ...[['Cannes', 'c', RODS], ['Moulinets', 'u', REELS], ['Lignes', 'u', LINES], ['Leurres et appâts', 'l', LURES], ['Permis', 'u', PERMITS], ['Embarcations', 'u', BOATS], ['Véhicules', 'u', VEHICLES]].flatMap(([g, t, a]) => a.map(o => ({ id: o.id, n: o.n, g, t, prix: o.price || 0 }))),
  ...EXTRAS.map(o => ({ id: o.id, n: o.n, g: o.q ? 'Fournitures' : o.g === 'habit' ? 'Vêtements' : 'Équipement', t: o.q ? 's' : 'u', prix: o.price || 0 })),
  ...SKID.map(id => ({ id, n: SKINS[id].n, g: 'Apparences', t: 'a', prix: 0 }))])`);
const l = JSON.parse(c.LISTE), ids = new Set(l.map(o => o.t + o.id));
if (l.length < 400 || ids.size !== l.length || l.some(o => !o.id || !o.n)) throw new Error('catalogue: incomplete or duplicate items (' + l.length + ')');
fs.writeFileSync(path.join(__dirname, 'public', 'catalogue.json'), JSON.stringify(l));
console.log('catalogue.json:', l.length, 'items');
process.exit(0); // now, before the async code of the stubbed game gets a chance to run
