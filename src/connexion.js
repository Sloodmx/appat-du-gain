const $ = i => document.getElementById(i), show = (i, v) => $(i).classList.toggle('hide', !v);
let mode = 'connexion', ins = 'fermees';
function set(m) {
  mode = m; const n = m === 'inscription', c = m === 'changer';
  $('titre').textContent = n ? 'Créer un compte' : c ? 'Nouveau mot de passe' : 'Connexion';
  $('intro').textContent = n ? 'Ta partie sera gardée sur ce serveur.' : c ? 'Le mot de passe reçu est temporaire. Choisis le tien avant de jouer.' : 'Entre dans ton chalet pour retrouver ta partie.';
  $('go').textContent = n ? 'Créer mon compte' : c ? 'Changer et jouer' : 'Se connecter'; $('tmdp').textContent = c ? 'Nouveau mot de passe' : 'Mot de passe';
  show('lnom', !c); show('lact', c); show('lmdp2', n || c); show('aide', n || c); show('lcode', n && ins === 'code');
  $('mdp').autocomplete = n || c ? 'new-password' : 'current-password'; $('msg').textContent = '';
  $('bascule').textContent = c ? 'Se déconnecter' : n ? "J'ai déjà un compte" : 'Pas encore de compte ? Créer un compte';
  show('bascule', c || n || ins !== 'fermees'); show('ferme', !c && !n && ins === 'fermees'); $(c ? 'act' : 'nom').focus();
}
async function post(u, b) { const r = await fetch('/api/' + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erreur || 'Le serveur ne répond pas bien. Réessaie.'); return j; }
$('bascule').onclick = async () => { if (mode === 'changer') { await post('deconnexion', {}).catch(() => { }); set('connexion'); } else set(mode === 'connexion' ? 'inscription' : 'connexion'); };
$('f').onsubmit = async e => {
  e.preventDefault(); const nom = $('nom').value.trim(), mdp = $('mdp').value, say = t => { $('msg').textContent = t; };
  if (mode !== 'changer' && !nom) { say("Entre ton nom d'utilisateur."); return $('nom').focus(); }
  if (!mdp) { say('Entre ton mot de passe.'); return $('mdp').focus(); }
  if (mode !== 'connexion') { if (mdp.length < 8) { say('Le mot de passe doit avoir au moins 8 caractères.'); return $('mdp').focus(); } if (mdp !== $('mdp2').value) { say('Les deux mots de passe ne sont pas pareils.'); return $('mdp2').focus(); } }
  $('go').disabled = true; say('');
  try {
    if (mode === 'connexion') { const r = await post('connexion', { nom, mdp }); if (r.must) { $('act').value = mdp; $('mdp').value = ''; set('changer'); $('mdp').focus(); return; } }
    else if (mode === 'inscription') await post('inscription', { nom, mdp, code: $('code').value.trim() });
    else await post('mot-de-passe', { actuel: $('act').value, nouveau: mdp });
    location.replace('/');
  } catch (x) { say(x instanceof TypeError ? 'Le serveur ne répond pas. Vérifie ta connexion.' : x.message); } finally { $('go').disabled = false; }
};
fetch('/api/etat').then(r => r.json()).then(j => { ins = j.inscriptions; set(j.must ? 'changer' : 'connexion'); const q = new URLSearchParams(location.search).get('m'); if (q === 'fin') $('msg').textContent = 'Tu as été déconnecté. Connecte-toi de nouveau.'; }, () => set('connexion'));
