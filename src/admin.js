// Page /admin : argent et objets des joueurs. Le serveur vérifie le rôle et les limites à chaque demande.
const $ = i => document.getElementById(i), show = (e, v) => e.classList.toggle('hide', !v);
const argent = n => Number(n).toLocaleString('fr-CA') + '\u00a0$', nu = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const quand = t => t ? new Date(t).toLocaleString('fr-CA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'jamais';
const el = (n, p = {}, ...k) => { const e = Object.assign(document.createElement(n), p); e.append(...k); return e; };
let liste = [], cat = [], fixes = new Set(), choisi = '', P = null, tous = false, occupe = false, defaire = null, tAvis = 0, signe = '';

async function api(u, b) {
  const r = await fetch('/api/admin/' + u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : { cache: 'no-store' }).catch(() => { throw new Error('Le serveur ne répond pas. Vérifie ta connexion.'); }), j = await r.json().catch(() => ({}));
  if (r.status === 401) location.replace('/connexion'); if (!r.ok) throw new Error(j.erreur || 'Le serveur ne répond pas bien. Réessaie.'); return j;
}
function avis(t, mal, inverse) { defaire = inverse || null; $('avis').firstElementChild.textContent = t; $('avis').classList.toggle('mal', !!mal); show($('annuler'), inverse); show($('avis'), true); clearTimeout(tAvis); tAvis = setTimeout(() => show($('avis'), false), inverse ? 12000 : 6000); }

/* ---- joueurs ---- */
function dessineListe() {
  const q = nu($('cherche').value.trim()), l = liste.filter(x => nu(x.nom).includes(q)), f = document.activeElement && document.activeElement.dataset.j;
  $('joueurs').replaceChildren(...l.map(x => {
    const b = el('button', { type: 'button', onclick: () => ouvrir(x.id) }, el('span', {}, el('b', { textContent: x.nom, className: x.enLigne ? 'on' : '' }), el('small', { textContent: x.enLigne ? 'En ligne' : 'Vu ' + quand(x.vu) })), el('span', { textContent: x.argent === null ? '' : argent(x.argent) }));
    b.dataset.j = x.id; if (x.id === choisi) b.setAttribute('aria-current', 'true'); return el('li', {}, b);
  }));
  if (!l.length) $('joueurs').append(el('li', { textContent: liste.length ? 'Aucun joueur de ce nom.' : 'Chargement…' }));
  if (f) { const b = [...$('joueurs').querySelectorAll('button')].find(b => b.dataset.j === f); if (b) b.focus({ preventScroll: true }); }
}
const chargeListe = async () => { liste = (await api('joueurs')).joueurs; dessineListe(); };
async function ouvrir(id) {
  choisi = id; dessineListe();
  try { const p = await api('partie/' + id); if (choisi !== id) return; P = p; signe = ''; $('montant').value = ''; dessine(); if (innerWidth <= 820) $('entete').scrollIntoView({ block: 'start' }); } catch (e) { avis(e.message, 1); }
}

/* ---- fiche ---- */
function dessine() {
  show($('intro'), false); show($('fiche'), true); $('nom').textContent = P.nom; show($('partie'), !P.vide); show($('vide-partie'), P.vide); $('solde').textContent = P.vide ? '' : argent(P.argent);
  const x = liste.find(q => q.id === P.id) || {}; $('etat').textContent = (P.vide ? '' : `Niveau ${P.lv}. `) + (x.enLigne ? 'En train de jouer : les changements arrivent tout de suite.' : `Pas en ligne, vu ${quand(x.vu)}.`);
  $('chance-actuelle').textContent = P.vide ? '' : P.chance ? `Bonus actuel : ${P.chance.toLocaleString('fr-CA')} %` : 'Aucun bonus de chance.';
  show($('rafraichir'), !P.vide);
  if (!P.vide) dessineObjets();
}
function dessineObjets() {
  const a = new Map(P.objets.map(([t, i, n]) => [t + i, n])), q = nu($('quoi').value.trim()), g = $('genre').value, l = cat.filter(o => (tous || a.has(o.t + o.id)) && (!g || o.g === g) && nu(o.n).includes(q));
  const s = [P.id, tous, q, g, JSON.stringify(P.objets)].join('|'); if (s === signe) return; signe = s;   // rien de neuf : on ne touche pas aux quantités en cours de saisie
  $('objets').replaceChildren(...l.map(o => {
    const n = a.get(o.t + o.id) || 0, max = o.t === 'c' ? 9 : 'ls'.includes(o.t) ? 9999 : 1, fixe = fixes.has(o.id), infini = o.id === 'ver';
    const nb = max > 1 && !infini ? el('input', { type: 'number', min: 1, max, value: 1, inputMode: 'numeric', ariaLabel: 'Quantité, ' + o.n }) : el('span');
    const bt = (t, c, sens, non) => el('button', { type: 'button', textContent: t, className: c, disabled: !!non, ariaLabel: `${t}, ${o.n}`, onclick: () => { const v = nb.value === undefined ? 1 : Math.floor(+nb.value); if (!(v >= 1)) return nb.focus(); ajuster([{ k: 'objet', t: o.t, id: o.id, n: sens * v }]); } });
    const b = el('div'), min = fixe ? 1 : 0;
    if (!infini && n < max && (tous || max > 1)) b.append(bt('Donner', '', 1)); if (n > min && !infini) b.append(bt('Retirer', 'ote', -1));
    return el('li', {}, el('div', {}, el('b', { textContent: o.n }), el('small', { textContent: [o.g, infini ? 'illimité' : n ? (max > 1 ? 'il en a ' + n.toLocaleString('fr-CA') : 'il l\'a') : "il n'en a pas", fixe ? 'objet de départ' : ''].filter(Boolean).join(', ') })), nb, b);
  }));
  show($('vide'), !l.length); $('vide').textContent = q || g ? 'Aucun objet ne correspond à cette recherche.' : "Ce joueur n'a aucun objet.";
}
async function ajuster(ops, retour) {
  if (occupe || !P) return; occupe = true; const id = P.id;
  try {
    const r = await api('ajuster', { id, ops }), f = r.fait; if (choisi === id) { P = r; dessine(); } chargeListe().catch(() => { });
    if (!f.length) avis('Rien à changer : la limite est déjà atteinte.');
    else { const q = f[0], n = Math.abs(q.n), quoi = q.k === 'argent' ? argent(n) : q.k === 'chance' ? n.toLocaleString('fr-CA') + ' % de chance' : (n > 1 ? n.toLocaleString('fr-CA') + ' × ' : '') + q.nom; avis(`${quoi} ${q.n > 0 ? 'donné à' : 'retiré à'} ${r.nom}.`, 0, retour ? null : { id, ops: f.map(o => ({ k: o.k, t: o.t, id: o.id, n: -o.n })) }); }
  } catch (e) { avis(e.message, 1); } finally { occupe = false; }
}

$('argent').onsubmit = e => {
  e.preventDefault(); const s = +(e.submitter ? e.submitter.dataset.sens : 1), t = $('montant').value.trim(), v = Math.round(+t);
  if (!t || !(v >= (s ? 1 : 0)) || v > 1e9) { avis(s ? 'Entre un montant entre 1 et 1 000 000 000 $.' : 'Entre un montant entre 0 et 1 000 000 000 $.', 1); return $('montant').focus(); }
  const n = s ? s * v : v - P.argent; if (!n) return avis('Ce joueur a déjà ce montant.'); ajuster([{ k: 'argent', n }]);
};
$('chance').onsubmit = e => {
  e.preventDefault(); const s = +(e.submitter ? e.submitter.dataset.sens : 1), t = $('chance-val').value.trim(), v = Math.round(+t);
  if (!t || !(v >= (s ? 1 : 0)) || v > 100) { avis(s ? 'Entre un bonus entre 1 et 100 %.' : 'Entre un bonus entre 0 et 100 %.', 1); return $('chance-val').focus(); }
  const n = s ? s * v : v - (P.chance || 0); if (!n) return avis('Ce joueur a déjà ce bonus de chance.'); ajuster([{ k: 'chance', n }]);
};
$('rafraichir').onclick = async () => {
  if (!P || P.vide) return;
  try { const r = await api('rafraichir', { id: P.id }); avis(r.enLigne ? `Rechargement forcé envoyé à ${P.nom}.` : `${P.nom} n'est pas en ligne : sa page se rechargera à sa prochaine connexion.`); } catch (e) { avis(e.message, 1); }
};
$('annuler').onclick = async () => { const d = defaire; if (!d) return; show($('avis'), false); if (!P || P.id !== d.id) await ouvrir(d.id); if (P && P.id === d.id) ajuster(d.ops, 1); };
$('export-journal').onclick = async e => {
  e.preventDefault();
  try {
    const r = await fetch('/api/admin/journal/export', { cache: 'no-store' }).catch(() => { throw new Error('Le serveur ne répond pas. Vérifie ta connexion.'); });
    if (r.status === 401) { location.replace('/connexion'); return; }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.erreur || 'Le serveur ne répond pas bien. Réessaie.'); }
    const m = /filename="?([^";]+)"?/i.exec(r.headers.get('content-disposition') || ''), nom = m ? m[1] : 'journal-appat-du-gain.ndjson';
    const u = URL.createObjectURL(await r.blob()), a = el('a', { href: u, download: nom });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    avis('Journal d\'audit exporté.');
  } catch (x) { avis(x.message, 1); }
};
$('cherche').oninput = dessineListe; $('quoi').oninput = $('genre').onchange = () => dessineObjets();
for (const [i, v] of [['a-lui', false], ['tout', true]]) $(i).onclick = () => { tous = v; $('a-lui').setAttribute('aria-pressed', !v); $('tout').setAttribute('aria-pressed', v); dessineObjets(); };
setInterval(async () => { // la fiche suit le joueur pendant qu'il joue
  if (document.hidden || occupe) return;
  try { await chargeListe(); const id = choisi; if (id) { const p = await api('partie/' + id); if (choisi === id && !occupe) { P = p; dessine(); } } } catch { }
}, 10000);
dessineListe();
Promise.all([api('catalogue'), api('joueurs')]).then(([c, j]) => { cat = c.objets; fixes = new Set(c.fixes); liste = j.joueurs; $('genre').append(el('option', { value: '', textContent: 'Toutes les catégories' }), ...[...new Set(cat.map(o => o.g))].map(g => el('option', { value: g, textContent: g }))); dessineListe(); }).catch(e => avis(e.message, 1));
