/* ============ COMPTE, SAUVEGARDE SERVEUR, CLASSEMENT ============
   Actif seulement sur la version hébergée (self.PECHE_SRV vient de /session.js). Sur claude.ai, tout reste local. */
const acP=self.PECHE_SRV||null,acE=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const acROLE={joueur:'Joueur',moderateur:'Modérateur',admin:'Admin'},acDate=t=>t?new Date(t).toLocaleDateString('fr-CA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'jamais';
let acRev=acP?acP.rev:0,acDirty=false,acBusy=false,acT=0,acStop=false,acInfo=null,acJ=null,acLog=null,acMsg='',acAsk='',acB=null,acBt='semaine',acBAt=0,acBErr=null,acPrix=acP?acP.prix:[],acReload=false;
const acKey=acP?'appat-srv-'+acP.moi.id:'';
const acJson=()=>JSON.stringify(S);
function acLocal(refus){
  try{const o={rev:acRev,dirty:acDirty,data:S};if(refus)o.refus=refus;localStorage.setItem(acKey,JSON.stringify(o))}catch(e){}
}
function acArchive(tag,msg){
  // garde une copie de secours du navigateur ; ne supprime jamais la sauvegarde locale avant confirmation serveur
  try{localStorage.setItem(acKey+'-'+tag,JSON.stringify({rev:acRev,dirty:true,data:S,at:Date.now(),msg:msg||''}))}catch(e){}
}
async function acApi(u,b,o={}){
  const r=await fetch('/api/'+u,b===undefined?{cache:'no-store'}:{method:o.m||'POST',headers:{'content-type':'application/json'},body:typeof b==='string'?b:JSON.stringify(b),keepalive:!!o.k}),j=await r.json().catch(()=>({}));
  if(r.status===401){
    if(o.keepAuth)throw Object.assign(new Error(j.erreur||'Session expirée'),{http:401,j});
    acEnd(4003);throw new Error('Session terminée');
  }
  if(!r.ok)throw Object.assign(new Error(j.erreur||'Le serveur ne répond pas bien.'),{http:r.status,j});return j}
// envoie la partie ; une seule requête à la fois, la version locale sert de secours
let acAuthWarn=0;
async function acPush(){
  clearTimeout(acT);acT=0;if(acStop||acBusy||!acDirty)return;acBusy=true;acDirty=false;
  try{const r=await acApi('sauvegarde',`{"rev":${acRev},"data":${acJson()}}`,{m:'PUT',keepAuth:1});acRev=r.rev;acLocal()}
  catch(e){acDirty=true;
    if(e.http===409&&e.j.adj){acAjust(e.j.adj);acRev=e.j.rev;acLocal();acT=setTimeout(acPush,60)}
    else if(e.http===409){acArchive('conflit',e.message);acOver('Ta partie a été sauvegardée ailleurs','Une autre fenêtre ou un autre appareil a une version plus récente. Ta copie locale est conservée. Recharge pour reprendre la dernière partie acceptée.');}
    else if(e.http===422||e.http===413){acDirty=false;acArchive('refusee',e.message);acLocal({at:Date.now(),msg:e.message});acOver('Sauvegarde refusée',e.message+' Ta partie est conservée dans ce navigateur (copie refusée). Recharge pour reprendre la dernière partie acceptée.')}
    else if(e.http===401){
      if(!acAuthWarn||Date.now()-acAuthWarn>60000){acAuthWarn=Date.now();try{toast('Session expirée : synchronisation en pause, ta partie reste dans ce navigateur.',3600)}catch(x){}}
      if(!acStop)acT=setTimeout(acPush,30000);
    }
    else if(!acStop)acT=setTimeout(acPush,15000)}
  finally{acBusy=false;if(acDirty&&!acT&&!acStop)acT=setTimeout(acPush,8000)}}
/* un admin a donné ou retiré quelque chose : on l'applique à la partie en cours, sans perdre ce qui n'est pas encore sauvegardé */
function acAjust(l){
  const nom=[];
  for(const o of l){
    if(o.k==='objet'&&o.n<0){const n=AJUSTE.combien(S,o)+o.n;
      if(n<=0&&(S.boat===o.id&&!G.guestBoat||S.riding===o.id)){recall();S.boat=S.riding=null;toDock()}
      if(n<=0&&[S.rod,S.reel,S.line,S.lure].includes(o.id)&&FS.st!=='idle')recall();
      if(o.t==='c')for(const q of ST.list.filter(q=>q.rod===o.id).slice(Math.max(0,n)))stRemove(q)}
    const d=AJUSTE.faire(S,o);if(!d)continue;
    if(o.k==='argent'){nom.push((d>0?'+':'−')+fmt(Math.abs(d)));continue}
    if(o.k==='chance'){nom.push((d>0?'+':'−')+Math.abs(d)+' % de chance');continue}
    if(d<0&&o.t==='u'&&!S.own[o.id])G.sold(o.id);if(o.t==='a')skMine();
    nom.push((d>0?'+':'−')+(Math.abs(d)>1?Math.abs(d)+' ':'')+(o.nom||o.id))}
  refreshGear();hud();hotbar();if(panelOpen)renderPanel(1);
  if(nom.length)toast('Un admin a changé ta partie : '+nom.slice(0,4).join(', ')+(nom.length>4?'…':''),5000)}
async function acFlush(){for(let i=0;i<40&&acBusy;i++)await new Promise(r=>setTimeout(r,100));if(acDirty)await acPush();if(acDirty||acStop)throw new Error("Ta partie n'a pas pu être sauvegardée. Réessaie dans un instant.")}
function acSave(){if(acStop)return;acDirty=true;acLocal();if(!acT&&!acBusy)acT=setTimeout(acPush,6000)}
function acOver(t,p,b='Recharger',go=()=>location.reload()){if(acStop)return;acStop=true;clearTimeout(acT);const d=acDlg(t,p,[[b,go,1]]);return d}
function acDlg(t,p,bs,html=''){const d=document.createElement('div');d.className='acd';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',t);
  d.innerHTML=`<div><h2>${acE(t)}</h2><p>${acE(p)}</p>${html}<p role="status" class="dn"></p><div class="row"></div></div>`;
  for(const[n,f,g]of bs){const b=document.createElement('button');b.textContent=n;if(g)b.className='go';b.onclick=()=>f(d);d.querySelector('.row').append(b)}
  for(const k of['keydown','keyup'])d.addEventListener(k,e=>e.stopPropagation());if(document.pointerLockElement)document.exitPointerLock();document.body.append(d);d.querySelector('button').focus();return d}
/* prises à envoyer : gardées dans le navigateur jusqu'à la réponse du serveur, une à la fois, sans jamais en évincer par poids */
const acQK=acKey+'-prises';let acQT=0,acQB=false,acQW=0,acQL=null,acCpt=null;
const acQOk=q=>q&&typeof q==='object'&&F[q.sp]&&q.w>0&&q.t>0;
const acQGet=()=>{
  if(acQL)return acQL;
  try{const l=JSON.parse(localStorage.getItem(acQK));if(Array.isArray(l))return acQL=l.filter(acQOk).map((q,i)=>q.uid?q:{...q,uid:'old'+i+'-'+String(q.t)});}catch(e){}
  return acQL=[];
};
let acQWarned=0;
const acQSet=l=>{
  acQL=l;
  try{l.length?localStorage.setItem(acQK,JSON.stringify(l)):localStorage.removeItem(acQK)}
  catch(e){if(Date.now()-acQWarned>60000){acQWarned=Date.now();try{toast('Mémoire du navigateur pleine : les prises non envoyées restent en attente dans cet onglet.',3600)}catch(x){}}}
};
function acQAdd(q){
  const l=acQGet(),uid=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  l.push({...q,uid});acQSet(l);acQSend();
}
async function acQSend(){
  clearTimeout(acQT);acQT=0;if(acQB||acStop)return;const q=acQGet()[0];if(!q)return;acQB=true;let ok=true;
  try{const r=await acApi('prise',{sp:q.sp,w:q.w,cm:q.cm,place:q.place,age:Math.min(60*60e3,Math.max(0,Date.now()-q.t)),...(q.adm?{adm:1}:{})},{keepAuth:1});acQW=0;
    if(r.compte)acBAt=0;
    if(r.compte&&r.semaine)setTimeout(()=>toast(`Concours de la semaine : ${r.rang===1?'tu es premier !':r.rang?'tu es '+r.rang+'e sur '+r.total:'prise inscrite'}`,3000),2600)}
  catch(e){ok=[400,404,413,415,422].includes(e.http);acQW=e.http===429?5000:Math.min(60000,(acQW||2500)*2)} // refus définitif : on retire ; panne ou trop vite : on réessaie
  finally{acQB=false;if(ok){acQSet(acQGet().filter(a=>a.uid!==q.uid));acQW=0}if(acQGet().length&&!acStop)acQT=setTimeout(acQSend,acQW||400)}}
function acReward(kind,id,m,x){
  // mode hébergé : la récompense n'est appliquée qu'après confirmation idempotente du serveur
  if(!acP)return Promise.resolve(true);
  if(acStop)return Promise.resolve(false);
  return acApi('recompense',{k:kind,id:String(id),m:Math.max(0,Math.round(+m||0)),x:Math.max(0,Math.round(+x||0))},{keepAuth:1}).then(r=>!r.deja).catch(e=>{
    try{toast('Récompense refusée : '+e.message,3400)}catch(x2){}
    return false;
  });
}
function acEnd(c){if(c===4001)try{chVStop()}catch(e){}if(c===4001)acOver('Ton compte est ouvert ailleurs','Un seul personnage par compte. Ta partie continue dans l\'autre fenêtre.','Jouer ici');else if(!acStop){acStop=true;acLocal();location.replace('/connexion?m=fin')}}
const acAsk2=k=>{if(acAsk===k){acAsk='';return true}acAsk=k;return false},acDraw=()=>{if(panelOpen&&(tab==='compte'||tab==='rang'))renderPanel(1)};
const acBtn=(sub,id,t,go,dis)=>`<button data-act="compte" data-sub="${sub}" data-id="${acE(id)}"${go?' class="go"':''}${dis?' disabled':''}>${t}</button>`,acSure=(sub,id,t,t2)=>acAsk===sub+id?acBtn(sub,id,t2,1):acBtn(sub,id,t);
const acIn=(id,t,o='')=>`<label for="${id}">${t}<input id="${id}" class="aci" ${o}></label>`;
const acIll=' Un poisson pris sans permis ne compte pas.';
const acPods=[['#e2b23a','Or'],['#aeb9bd','Argent'],['#c07f4c','Bronze']];
const acTro=l=>l.length?`<div class="act">${l.map(q=>`<span><i style="background:${acPods[q.rang-1][0]}">${q.rang}</i>${F[q.sp]?acE(F[q.sp].n):''}, ${kg(q.w)}, semaine du ${acE(q.sem)}</span>`).join('')}</div>`:'<p>Aucun trophée de concours pour le moment.</p>';
function acOldLocal(){
  try{const raw=localStorage.getItem(SAVE);if(!raw)return null;const old=clean(JSON.parse(raw));return old&&(old.xp>0||old.lv>1||Object.keys(old.log).length)?old:null}catch(e){return null}
}
async function acImportLocal(d){
  const old=acOldLocal();if(!old){if(d)d.remove();return false}
  const o=S;S=old;acDirty=true;await acPush();
  if(acDirty||acStop){S=o;if(d)d.remove();try{toast('Import impossible pour le moment : ta partie locale est conservée.',3600)}catch(e){}return false}
  try{localStorage.setItem(SAVE+'-importee',localStorage.getItem(SAVE));localStorage.removeItem(SAVE)}catch(e){}
  acLocal();location.reload();return true;
}
function acQueueSection(){
  const l=acQGet();if(!l.length)return '';
  const rows=l.slice(0,20).map(q=>{const f=F[q.sp],d=q.t?new Date(q.t):null;return `<li><span><b>${f?f.n:q.sp}</b>, ${kg(q.w)} · ${PLACES[q.place]?PLACES[q.place].n:q.place}${d?' · '+acE(d.toLocaleString('fr-CA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})):''}</span>${acSure('qdel',q.uid,'Retirer','Confirmer')}</li>`}).join('');
  return `<h3 class="sec">Prises en attente d'envoi (${l.length})</h3><p>Elles sont gardées dans ce navigateur jusqu'à confirmation du serveur et ne sont plus évincées automatiquement.</p><ul class="acl">${rows}${l.length>20?`<li><span>… et ${l.length-20} autres</span></li>`:''}</ul><div class="row">${acBtn('qretry','','Réessayer maintenant',1)}${acSure('qclear','','Tout retirer','Confirmer : tout retirer')}</div>`;
}
function acLocalSection(){
  const old=acOldLocal();if(!old)return '';
  return `<h3 class="sec">Partie locale de ce navigateur</h3><p>Une partie jouée sans compte est encore dans ce navigateur (niveau ${old.lv}, ${fmt(old.money)}). Tu peux l'importer une seule fois dans ton compte, ou l'ignorer sans la supprimer.</p><div class="row">${acBtn('imp','','Importer cette partie',1)}${acBtn('impcode','','Copier son code')}${acSure('impdel','','Supprimer la partie locale','Confirmer : supprimer')}</div>`;
}
const CPT={on:!!acP,me:acP?acP.moi:null,
  save:acSave,flush:acFlush,
  initial(){ // partie à charger au démarrage
    if(!acP)return null;try{const l=JSON.parse(localStorage.getItem(acKey));if(l&&l.refus)return acP.data;const A=l&&l.dirty&&l.data&&AJUSTE.suite(acP.adj,l.rev,acP.rev);if(A){for(const o of A)AJUSTE.faire(l.data,o);l.rev=acP.rev}if(l&&l.dirty&&l.rev===acP.rev&&l.data){acDirty=true;acT=setTimeout(acPush,3000);return l.data}}catch(e){}return acP.data},
  // appelé par le jeu à chaque prise réelle ; adm=1 si le mode admin a fourni le poisson
  prise(f,adm){if(!acP||acStop||!f||f.ill)return;acQAdd({sp:f.sp,w:f.w,cm:f.cm,place:f.o||S.place,t:Date.now(),...(adm?{adm:1}:{})})},
  view(){
    if(!acP)return '<p>Les comptes existent seulement sur la version hébergée du jeu.</p>';
    if(!acInfo){acInfo={};acApi('moi').then(r=>{acInfo=r;acDraw()},()=>{acInfo=null})}
    const m=acP.moi,i=acInfo||{};
    return `${acMsg?`<p role="status" class="acm">${acE(acMsg)}</p>`:''}<div class="tot"><span><b style="font:800 30px/1 var(--head);display:block">${acE(m.nom)}</b>${acROLE[m.role]}</span>${acBtn('out','','Se déconnecter')}</div>
    <h3 class="sec">Mes trophées</h3>${acTro(i.trophees||[])}
    ${acLocalSection()}
    ${acQueueSection()}
    ${m.role!=='joueur'?CPT.adminView():''}
    <h3 class="sec">Changer mon mot de passe</h3><div class="acf">${acIn('acp1','Mot de passe actuel','type="password" autocomplete="current-password" maxlength="128"')}${acIn('acp2','Nouveau mot de passe, 8 caractères ou plus','type="password" autocomplete="new-password" maxlength="128"')}</div>${acBtn('pw','','Changer le mot de passe')}
    <h3 class="sec">Codes de récupération</h3><p>Génère huit codes à usage unique pour récupérer ton compte sans mot de passe (page Connexion, « Mot de passe oublié ? »). Les anciens codes sont remplacés ; garde-les hors de ce navigateur.</p><div class="acf">${acIn('acp3','Mot de passe actuel','type="password" autocomplete="current-password" maxlength="128"')}</div>${acBtn('codes','','Générer des codes de récupération')}
    <h3 class="sec">Appareils connectés</h3><ul class="acl">${(i.sessions||[]).map(s=>`<li><span>${acE(/Firefox/.test(s.appareil)?'Firefox':/Edg/.test(s.appareil)?'Edge':/Chrome/.test(s.appareil)?'Chrome':/Safari/.test(s.appareil)?'Safari':'Navigateur')}${/Mobile/.test(s.appareil)?', mobile':''}${s.ici?' (ici)':''}</span><span>Vu ${acE(acDate(s.vu))}</span></li>`).join('')||'<li>Chargement…</li>'}</ul>${acSure('outall','','Se déconnecter partout','Confirmer : partout')}`},
  adminView(){
    const m=acP&&acP.moi;if(!m||m.role==='joueur')return '';const ad=m.role==='admin';
    if(!acJ){acJ={joueurs:[]};CPT.reload()}
    return `<h3 class="sec">Joueurs</h3>${ad?'<p style="margin-bottom:12px"><a href="/admin" target="_blank" rel="noopener" style="display:inline-block;padding:12px 0;font-weight:700;color:inherit">Donner ou retirer de l\'argent et des objets</a></p>':''}<div class="act2">${acJ.joueurs.map(q=>{const me=q.id===acJ.moi,can=!me&&(ad||q.role==='joueur');
      return `<div class="acu"><div><b>${acE(q.nom)}</b><span>${acROLE[q.role]||''}${q.sus?', suspendu':q.enLigne?', en ligne':', vu '+acE(acDate(q.vu))}${ad&&q.lv!==null?`<br>Niveau ${+q.lv}, ${fmt(+q.argent)}`:''}</span></div>
      <div class="row">${ad?`<select class="aci" data-role="${acE(q.id)}" aria-label="Rôle de ${acE(q.nom)}">${Object.entries(acROLE).map(([k,n])=>`<option value="${k}"${k===q.role?' selected':''}>${n}</option>`).join('')}</select>`:''}${q.enLigne?acBtn('reload',q.id,'Rafraîchir la page'):''}${can?`${acBtn('kick',q.id,'Expulser',0,!q.enLigne)}${q.sus?acBtn('unsus',q.id,'Réactiver'):acSure('sus',q.id,'Suspendre','Confirmer : suspendre')}${ad?acSure('reset',q.id,'Nouveau mot de passe','Confirmer : réinitialiser')+acSure('del',q.id,'Supprimer','Confirmer : tout effacer'):''}`:''}</div></div>`}).join('')||'<p>Chargement…</p>'}</div>
    ${ad&&acJ.ins?`<h3 class="sec">Inscriptions</h3><div class="acf"><label for="acins">Qui peut créer un compte<select id="acins" class="aci">${[['ouvertes','Tout le monde'],['code','Avec un code'],['fermees','Personne']].map(([k,n])=>`<option value="${k}"${k===acJ.ins?' selected':''}>${n}</option>`).join('')}</select></label>${acIn('accode',"Code d'inscription",`value="${acE(acJ.code)}" maxlength="64" autocomplete="off"`)}</div>${acBtn('ins','','Enregistrer')}
    <h3 class="sec">Prix du concours de la semaine</h3><div class="acf">${[0,1,2].map(i=>acIn('acx'+i,acPods[i][1]+', en $',`type="number" min="0" max="10000000" value="${+acJ.prix[i]}"`)).join('')}</div>${acBtn('prix','','Enregistrer les prix')}
    <h3 class="sec">Journal</h3>${acLog?`<ul class="acl">${acLog.map(l=>`<li><span>${acE(l.qui)} : ${acE(l.quoi)} ${acE(l.cible)} ${acE(l.plus)}</span><span>${acE(acDate(l.t))}</span></li>`).join('')}</ul>`:acBtn('log','','Voir les 100 dernières actions')}`:''}`},
  reload(){acApi('admin/joueurs').then(r=>{acJ=r;acDraw()},e=>{acMsg=e.message;acDraw()})},
  boardView(){
    if(!acP)return '<p style="max-width:44em">Le classement et le concours de la semaine existent sur la version hébergée du jeu, celle où chaque joueur a son compte.</p>';
    if(Date.now()-acBAt>20000){acBAt=Date.now();acApi('classement').then(r=>{acB={...r,at:Date.now()};acPrix=r.boite;if(acMsg===acBErr)acMsg='';acBErr=null;acDraw()},e=>{acMsg=acBErr=e.message;acDraw()})}
    const T=[['semaine','Concours de la semaine'],['gros','Plus gros poisson'],['argent','Argent'],['niveau','Niveau'],['especes','Espèces'],['parEspece','Records par espèce']],tabs=`<div class="row seg" style="margin-bottom:18px">${T.map(([k,n])=>`<button data-act="compte" data-sub="bt" data-id="${k}" class="${k===acBt?'on':''}" aria-pressed="${k===acBt}">${n}</button>`).join('')}</div>`;
    const b=acB;if(!b)return tabs+'<p>Chargement du classement…</p>';const nm=sp=>F[sp]?F[sp].n:'',fi=sp=>F[sp]?`<img src="${fishImg(sp)}" alt="">`:'';
    const val={semaine:q=>kg(q.w),gros:q=>kg(q.w),argent:q=>fmt(q.v),niveau:q=>'Niveau '+q.v,especes:q=>`${q.v} sur ${FISH.length}`}[acBt],sub=q=>q.sp?`${nm(q.sp)}, ${q.cm} cm`:'';
    if(acBt==='parEspece')return tabs+(b.parEspece.length?`<ul class="acr">${b.parEspece.map(q=>`<li class="${q.moi?'me':''}">${fi(q.sp)}<div><b>${nm(q.sp)}</b>${acE(q.nom)}</div><span class="v">${kg(q.w)}</span></li>`).join('')}</ul>`:'<p>Aucun record encore. Le premier est à prendre.</p>');
    const d=b[acBt],pod=[1,0,2].map(i=>{const q=d.top[i];return `<div class="p${i+1}">${q?`${q.sp?fi(q.sp):''}<b>${acE(q.nom)}</b><span>${val(q)}</span><small>${sub(q)}</small>`:'<b>Libre</b>'}<i style="background:${acPods[i][0]}">${i+1}${acBt==='semaine'?`<em>${fmt(b.semaine.prix[i])}</em>`:''}</i></div>`}).join('');
    const left=Math.max(0,b.semaine.reste-(Date.now()-b.at)),h=Math.floor(left/36e5),rest=h>=24?`${Math.floor(h/24)} j ${h%24} h`:h?`${h} h ${Math.floor(left/6e4)%60} min`:`${Math.ceil(left/6e4)} min`;
    let o=tabs+(acMsg?`<p role="status" class="acm">${acE(acMsg)}</p>`:'');
    if(acPrix.length)o+=`<div class="tot">${acPrix.map(p=>`<span>${p.rang===1?'1re':p.rang+'e'} place, semaine du ${acE(p.sem)} : ${fmt(p.argent)}</span>${acBtn('claim',p.id,'Réclamer',1)}`).join('')}</div>`;
    if(acBt==='semaine')o+=`<div class="tot"><span>Il reste ${rest}</span><span>${d.moi?`Tu es ${d.moi.rang===1?'premier':d.moi.rang+'e'} sur ${d.total}`:'Attrape un poisson pour participer'}</span></div><p style="max-width:46em;margin-bottom:16px">Le poisson le plus lourd gagne, peu importe l'espèce. Seule ta plus grosse prise de la semaine compte. À poids égal, le premier arrivé garde sa place.${acIll}</p>`;
    else if(acBt==='gros')o+=`<p style="max-width:46em;margin-bottom:16px">Ta prise la plus lourde depuis le début. À poids égal, le premier arrivé garde sa place.${acIll}</p>`;
    o+=`<div class="pod">${pod}</div>`;const L=d.top.slice(3);if(d.moi&&d.moi.rang>20)L.push(d.moi);
    o+=L.length?`<ol class="acr">${L.map(q=>`<li class="${q.moi?'me':''}"><strong>${q.rang}</strong><div><b>${acE(q.nom)}</b>${sub(q)}</div><span class="v">${val(q)}</span></li>`).join('')}</ol>`:'';
    if(acBt==='semaine'){if(d.moi)o+=`<h3 class="sec">Mon poisson de la semaine</h3><div class="acmy">${fi(d.moi.sp)}<div><b>${nm(d.moi.sp)}</b>${kg(d.moi.w)}, ${d.moi.cm} cm</div></div>`;
      o+=`<h3 class="sec">Gagnants des dernières semaines</h3>`+(b.historique.some(q=>q.g.length)?`<ul class="acr">${b.historique.filter(q=>q.g.length).map(q=>`<li><div><b>Semaine du ${acE(q.id)}</b>${q.g.map((g,i)=>`${i+1}. ${acE(g.nom)}, ${nm(g.sp)} de ${kg(g.w)}`).join('<br>')}</div></li>`).join('')}</ul>`:'<p>La première semaine se joue en ce moment.</p>')}
    return o},
  async act(sub,id){
    if(!acP)return;const v=k=>$(k)?$(k).value:'',say=t=>{acMsg=t;acDraw()};if(acAsk&&acAsk!==sub+id)acAsk='';
    try{
      if(sub==='bt'){acBt=id;acMsg='';acDraw()}
      else if(sub==='qretry'){acQW=0;acQSend();say('Envoi des prises en attente…')}
      else if(sub==='qdel'){if(!acAsk2(sub+id)){acDraw();return}acQSet(acQGet().filter(a=>a.uid!==id));say('Prise retirée de la file.');acDraw()}
      else if(sub==='qclear'){if(!acAsk2(sub+id)){acDraw();return}acQSet([]);say('File de prises vidée.');acDraw()}
      else if(sub==='imp'){acMsg='Import en cours…';acDraw();await acImportLocal(null)}
      else if(sub==='impcode'){const old=acOldLocal();if(!old)return;const t=btoa(JSON.stringify({...old,opt:{...old.opt,adm:0}}));try{await navigator.clipboard.writeText(t);say('Code de la partie locale copié.')}catch(e){const d=acDlg('Code de la partie locale','Copie ce code pour retrouver la partie locale.',[['Fermer',x=>x.remove(),1]],`<textarea readonly style="width:100%;min-height:120px">${acE(t)}</textarea>`);const ta=d.querySelector('textarea');if(ta){ta.focus();ta.select()}}}
      else if(sub==='impdel'){if(!acAsk2(sub+id)){acDraw();return}try{localStorage.removeItem(SAVE)}catch(e){}say('Partie locale supprimée.');acDraw()}
      else if(sub==='codes'){const r=await acApi('codes-recuperation',{mdp:v('acp3')});acDlg('Codes de récupération',"Note ces huit codes hors de ce navigateur. Chacun ne fonctionne qu'une seule fois.",[['Fermer',d=>d.remove(),1]],`<pre style="white-space:pre-wrap;user-select:all;font:700 18px/1.5 monospace;background:#eef5f4;padding:12px;border-radius:8px">${acE(r.codes.join('\n'))}</pre>`);const ep=$('acp3');if(ep)ep.value='';}
      else if(sub==='claim'){await acFlush();const r=await acApi('prix',{id,rev:acRev});acRev=r.rev;S.money=r.money;acPrix=acPrix.filter(p=>p.id!==id);acBAt=0;acLocal();hud();sfx('cash');$('pcash').textContent=fmt(S.money);say(r.argent?`${fmt(r.argent)} ajoutés à ton argent.`:'Ce prix était déjà dans ton argent.')}
      else if(sub==='out'||sub==='outall'){if(sub==='outall'&&!acAsk2(sub+id)){acDraw();return}try{await acFlush()}catch(e){}acStop=true;await acApi(sub==='out'?'deconnexion':'deconnexion-partout',{});location.replace('/connexion')}
      else if(sub==='pw'){await acApi('mot-de-passe',{actuel:v('acp1'),nouveau:v('acp2')});acInfo=null;say('Mot de passe changé. Les autres appareils sont déconnectés.')}
      else if(sub==='kick'){await acApi('admin/expulser',{id});acMsg='Joueur expulsé.';CPT.reload()}
      else if(sub==='reload'){const r=await acApi('admin/rafraichir',{id});acMsg=r.enLigne?'Rechargement forcé envoyé.':'Ce joueur n\'est pas en ligne.';CPT.reload()}
      else if(sub==='unsus'){await acApi('admin/suspendre',{id,oui:false});acMsg='Compte réactivé.';CPT.reload()}
      else if(sub==='ins'){const r=await acApi('admin/reglages',{ins:v('acins'),code:v('accode')});Object.assign(acJ,r);say('Inscriptions enregistrées.')}
      else if(sub==='prix'){const r=await acApi('admin/reglages',{prix:[0,1,2].map(i=>Math.round(+v('acx'+i)))});Object.assign(acJ,r);acBAt=0;say('Prix enregistrés.')}
      else if(sub==='log'){acLog=(await acApi('admin/journal')).journal;acDraw()}
      else if(['sus','reset','del'].includes(sub)){if(!acAsk2(sub+id)){acDraw();return}
        const r=await acApi('admin/'+{sus:'suspendre',reset:'mot-de-passe',del:'supprimer'}[sub],{id});acMsg=sub==='reset'?`Mot de passe temporaire : ${r.temporaire}. Donne-le à la personne, il ne sera plus affiché.`:sub==='sus'?'Compte suspendu et déconnecté.':'Compte supprimé.';CPT.reload()}
    }catch(e){say(e.message)}},
};
if(acP){
  ntCfg.n=acP.moi.nom;self.PECHE_FIN=acEnd;self.PECHE_AJUST=()=>{if(!acStop){acDirty=true;acPush()}}; // l'envoi revient avec les ajustements à appliquer
  self.PECHE_RELOAD=()=>{if(acReload)return;acReload=true;toast('Mise à jour : la page se recharge…',1400);const go=()=>location.reload(),hard=setTimeout(go,1200);Promise.resolve().then(()=>acDirty?acFlush():null).then(()=>{clearTimeout(hard);go()},()=>{clearTimeout(hard);go()})}; // un admin force le rechargement de la page
  TITLES.compte='Mon compte';TNAME.compte='Compte';
  addEventListener('pagehide',()=>{
    if(acStop||!acDirty)return;
    acLocal();
    const b=`{"rev":${acRev},"data":${acJson()}}`;
    let n=0;try{n=new TextEncoder().encode(b).length}catch(e){n=b.length}
    if(n<=262144)try{fetch('/api/sauvegarde',{method:'PUT',headers:{'content-type':'application/json'},body:b,keepalive:n<=60000})}catch(e){}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)acPush()});
  acQT=setTimeout(acQSend,4000);addEventListener('online',()=>{acQW=0;acQSend()});
  setInterval(()=>{if(panelOpen&&tab==='rang'&&!document.hidden&&Date.now()-acBAt>20000)acDraw()},5000); // le classement reste à jour quand il est ouvert
  document.addEventListener('change',async e=>{const id=e.target.dataset&&e.target.dataset.role;if(!id)return;const r=e.target.value;try{await acApi('admin/role',{id,role:r});acMsg='Rôle changé. La personne doit se reconnecter.';if(id===acJ.moi)location.reload()}catch(x){acMsg=x.message}CPT.reload()});
  // première connexion : une partie jouée sans compte dans ce navigateur peut être importée une fois
  setTimeout(()=>{let old=null;try{old=acOldLocal()}catch(e){}
    if(acP.rev===0&&!acP.data&&old){
      acDlg('Reprendre ta partie de ce navigateur ?',`On a trouvé une partie de niveau ${old.lv} avec ${fmt(old.money)}. Tu peux l'importer dans ton compte une seule fois, ou la garder sans rien supprimer.`,[['Importer ma partie',async d=>{await acImportLocal(d)},1],['Pas maintenant',d=>d.remove()]]);
    }
    else if(acPrix.length)acDlg('Tu as gagné au concours !',acPrix.map(p=>`${p.rang===1?'1re':p.rang+'e'} place avec ${F[p.sp]?F[p.sp].n:'ton poisson'} de ${kg(p.w)} : ${fmt(p.argent)}.`).join(' ')+' Réclame ton prix dans le Classement.',[['Parfait',d=>d.remove(),1]]);
  },900);
}
{const s=document.createElement('style');s.textContent=`.acd{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:#062a33d9}.acd>div{background:#fff;border-radius:12px;padding:26px;max-width:480px;width:100%}.acd h2{font-size:34px;font-weight:800;margin-bottom:8px}.acd p{margin-bottom:16px}.acd .dn:empty{display:none}
.aci{display:block;width:100%;min-height:44px;margin-top:4px;padding:6px 12px;font:600 16px Barlow,sans-serif;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)}select.aci{width:auto;margin:0}label select.aci{width:100%;margin-top:4px}.acf{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:0 16px;max-width:820px}.acm{font-weight:700;background:#fff2c9;padding:10px 14px;border-radius:8px;margin-bottom:14px;overflow-wrap:anywhere;user-select:text}
.acl{list-style:none;margin:0 0 12px;padding:0}.acl li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;padding:8px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.acu{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}.acu b{font:700 23px/1.1 var(--head);display:block}
.act{display:grid;gap:8px}.act span{display:flex;align-items:center;gap:10px}.act i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;font:800 19px/1 var(--head);font-style:normal;flex:none}
.pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end;max-width:760px;margin:0 auto 22px;text-align:center}.pod>div{display:grid;justify-items:center;gap:2px}.pod img{width:100%;max-width:190px;height:auto}.pod b{font:700 25px/1.1 var(--head);overflow-wrap:anywhere}.pod span{font-weight:700}.pod small{font-size:14px;color:var(--mute)}.pod i{width:100%;border-radius:8px 8px 0 0;display:grid;align-content:center;font:800 40px/1 var(--head);font-style:normal;margin-top:6px}.pod em{font:600 15px Barlow,sans-serif;font-style:normal}.pod .p1 i{height:128px}.pod .p2 i{height:92px}.pod .p3 i{height:70px}
.acr{list-style:none;margin:0;padding:0}.acr li{display:flex;align-items:center;gap:14px;padding:9px 10px;border-bottom:1px solid var(--line)}.acr li>div{flex:1}.acr b{font:700 21px/1.1 var(--head);display:block}.acr strong{font:800 24px/1 var(--head);width:34px;text-align:right}.acr img{width:96px;height:48px;object-fit:contain}.acr .v{font:800 22px/1 var(--head)}.acr .me{background:#fff2c9;border-radius:6px}.acmy{display:flex;align-items:center;gap:18px;background:var(--mist);border-radius:10px;padding:14px}.acmy img{width:min(220px,40%)}.acmy b{font:700 26px/1.1 var(--head);display:block}
${acP?'label[for=ntname]{display:none!important}':''}`;document.head.append(s)}
