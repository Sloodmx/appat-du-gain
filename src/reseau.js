// Branche le multijoueur du jeu sur ce serveur (même interface que la salle de claude.ai).
self.PECHE_WS = async () => {
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  let ws = null, room = 'commun', last = null, tries = 0, me = null, up = false, turn = 0;
  const subs = { peers: new Set(), conn: new Set() };
  // chat et vocal : p_chat.js s'y branche. Le nom, le rôle et les droits sont imposés par le serveur.
  const tell = m => { try { self.PECHE_CHAT.on && self.PECHE_CHAT.on(m); } catch (e) { console.warn('chat', e); } };
  const CH = new Set(['chat', 'hist', 'chatdel', 'chatno', 'muets', 'voix', 'glace', 'rtc', 'relais']);
  self.PECHE_CHAT = { on: null, get me() { return me; }, send(o) { if (!ws || ws.readyState !== 1 || !me) return false; ws.send(JSON.stringify(o)); return true; }, son: null, bin(b) { if (ws && ws.readyState === 1 && me && ws.bufferedAmount < 60000) ws.send(b); } };
  const conn = v => { up = v; subs.conn.forEach(f => f(v)); };
  const seen = new Map(); // dernier état de chacun : le serveur n'envoie que ce qui a changé
  const join = () => { me = null; seen.clear(); ws.send(JSON.stringify({ t: 'join', room, d: 1 })); };
  function open() {
    ws = new WebSocket(url); ws.binaryType = 'arraybuffer';
    ws.onopen = () => { tries = 0; join(); };
    ws.onmessage = e => {
      if (typeof e.data !== 'string') { try { if (me && self.PECHE_CHAT.son) self.PECHE_CHAT.son(e.data); } catch (x) { } return; }
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (CH.has(m.t)) { if (me) tell(m); }
      else if (m.t === 'joined') { me = m.id; conn(true); tell(m); if (last) ws.send(JSON.stringify({ t: 'state', s: last })); }
      else if (m.t === 'photos') { try { me && self.PECHE_PHOTOS && self.PECHE_PHOTOS(m); } catch (x) { console.warn('photos', x); } }
      else if (m.t === 'ajust') { self.PECHE_AJUST && self.PECHE_AJUST(); }
      else if (m.t === 'reload') { self.PECHE_RELOAD && self.PECHE_RELOAD(); }
      else if (m.t === 'alerte') { try { if (typeof toast === 'function') toast('Alerte admin : ' + m.m + (m.cible ? ' — ' + m.cible : ''), 4800); else self.PECHE_CHAT && self.PECHE_CHAT.on && self.PECHE_CHAT.on({ t: 'sys', m: 'Alerte admin : ' + m.m }); } catch (x) { } }
      else if (m.t === 'full') { conn(false); setTimeout(() => ws.readyState === 1 && join(), 4000); }
      else if (m.t === 'peers' && me) {
        const peers = m.p.map(a => { if (a.length > 1) seen.set(a[0], a[1] || {}); return { peer: a[0], presence: seen.get(a[0]) || {}, kind: 'user', sameTab: a[0] === me }; });
        if (seen.size > peers.length) { const ids = new Set(m.p.map(a => a[0])); for (const id of seen.keys()) if (!ids.has(id)) seen.delete(id); }
        subs.peers.forEach(f => f({ peers }));
      }
    };
    ws.onclose = e => {
      if (up) conn(false);
      me = null; tell({ t: 'coupe' });
      // 4001 : compte ouvert dans une autre fenêtre ; 4003 : déconnecté, expulsé ou suspendu
      if (e.code === 4001 || e.code === 4003) { self.PECHE_FIN && self.PECHE_FIN(e.code); return; }
      if (++tries % 4 === 0) fetch('/api/moi').then(r => { if (r.status === 401) self.PECHE_FIN && self.PECHE_FIN(4003); }, () => { });
      setTimeout(open, Math.min(10000, 800 * 1.6 ** tries));
    };
  }
  open();
  const make = name => {
    const t = ++turn;
    const go = () => { if (room !== name) { room = name; last = null; if (ws.readyState === 1) { conn(false); join(); } } };
    return {
      go, presence: async s => { if (t !== api.cur) return; last = { ...(last || {}), ...s }; if (ws.readyState === 1 && me) ws.send(JSON.stringify({ t: 'state', s: last })); },
      onPeers(f) { subs.peers.add(f); return () => subs.peers.delete(f); },
      onConnection(f) { subs.conn.add(f); if (up) setTimeout(() => subs.conn.has(f) && f(up), 0); return () => subs.conn.delete(f); },
      join: async n => { const r = make(n); api.cur = turn; r.go(); r.leave = async () => { api.cur = t; go(); }; return r; }
    };
  };
  const api = { cur: 1 };
  return make('commun');
};
