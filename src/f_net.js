/* ============ RÉSEAU : JOUER ENTRE AMIS ============
   Seule la « présence » de la salle est utilisée : chacun publie son propre état complet, jamais d'ordres.
   Un état perdu est donc remplacé par le suivant. Tout ce qui arrive des autres passe par ntClean. */
const ntPH=['Ça mord-tu ?','Attache ta tuque !','Belle prise !','Embarque !','Attends-moi !','On change de spot ?','Lâche pas la patate !','Y fait frette en titi !'];
const ntSET='appat-net-1',ntMAX=12,ntST=['idle','charge','fly','water','fight','catch'],ntWX=['Ensoleillé','Nuageux','Pluie','Brume'];
const ntHAS=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const ntNum=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b?v:null; // refuse aussi NaN et Infinity
const ntInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:null;
const ntName=s=>(typeof s==='string'?s.slice(0,64):'').normalize('NFC').replace(/[^\p{L}\p{N} '._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);
const ntCode=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);
const ntEsc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ntId=v=>typeof v==='string'&&v.length>0&&v.length<=80?v:null;
function ntVeh(a,list){if(!Array.isArray(a)||!list.some(o=>o.id===a[0]))return null;const n=[ntNum(a[1],-3e3,3e3),ntNum(a[2],-3e3,3e3),ntNum(a[3],-1e5,1e5),ntNum(a[4],-60,60)];return n.includes(null)?null:[a[0],...n]}
function ntClean(o){ // null si l'état est inutilisable
  if(!o||typeof o!=='object'||!ntHAS(PLACES,o.p))return null;
  const x=ntNum(o.x,-3e3,3e3),y=ntNum(o.y,-30,600),z=ntNum(o.z,-3e3,3e3);if(x===null||y===null||z===null)return null;
  const s={n:ntName(o.n)||'Pêcheur',look:ntInt(o.look,0,7)??0,p:o.p,x,y,z,w:ntNum(o.w,-1e5,1e5)??0,st:ntST.includes(o.st)?o.st:'idle',b:ntVeh(o.b,BOATS),v:ntVeh(o.v,VEHICLES),r:ntId(o.r),s:ntInt(o.s,0,8)??0,l:null,c:null,t:null,q:null,ask:null,give:null,took:null,in:o.in===1,m:CHAT.clean(o.m)};
  if(s.in){s.b=s.v=s.r=s.l=null;if(Math.abs(x)>9||Math.abs(z)>7)return null}
  if(Array.isArray(o.l)){const l=[ntNum(o.l[0],-3100,3100),ntNum(o.l[1],-250,60),ntNum(o.l[2],-3100,3100)];if(!l.includes(null))s.l=l}
  if(Array.isArray(o.c)&&ntHAS(F,o.c[0])){const f=F[o.c[0]],w=ntNum(o.c[1],0,f.w[1]*1.2),cm=ntNum(o.c[2],0,2000),k=ntInt(o.c[3],0,1e9);if(w!==null&&cm!==null&&k!==null)s.c=[f.id,w,cm,k]}
  if(Array.isArray(o.t)){const d=ntInt(o.t[0],1,1e6),h=ntNum(o.t[1],0,24);const e=ntInt(o.t[3],0,1e11);if(d!==null&&h!==null&&e!==null&&ntWX.includes(o.t[2]))s.t=[d,h,o.t[2],e]}
  if(Array.isArray(o.q)){const i=ntInt(o.q[0],0,ntPH.length-1),k=ntInt(o.q[1],0,1e9);if(i!==null&&k!==null)s.q=[i,k]}
  for(const k of['ask','give','took'])if(Array.isArray(o[k])&&ntId(o[k][0])&&ntInt(o[k][1],0,1e9)!==null)s[k]=[o[k][0],o[k][1]];
  // embarcation amarrée, véhicule garé et cannes sur support : visibles même quand le propriétaire est ailleurs sur la carte
  s.pb=ntVeh(o.pb,BOATS);s.pv=ntVeh(o.pv,VEHICLES);s.sp=[];
  if(Array.isArray(o.sp))for(const a of o.sp.slice(0,4))if(Array.isArray(a)){const n=[ntNum(a[0],-3e3,3e3),ntNum(a[1],-30,600),ntNum(a[2],-3e3,3e3),ntNum(a[3],-1e5,1e5),ntNum(a[4],-3e3,3e3),ntNum(a[5],-3e3,3e3)];if(!n.includes(null))s.sp.push([...n,a[6]===1?1:0,byId(RODS,a[7])?a[7]:'r0'])}
  s.ev=Array.isArray(o.ev)&&ntInt(o.ev[0],0,1e6)!==null&&typeof o.ev[1]==='string'?[o.ev[0],chClean(o.ev[1]).slice(0,110)]:null;
  s.rd=byId(RODS,o.rd)?o.rd:'r0';s.re=byId(REELS,o.re)?o.re:'m0';s.lu=typeof o.lu==='string'&&Object.hasOwn(L,o.lu)?o.lu:'ver';
  s.dk=Array.isArray(o.dk)&&[0,1,2].every(i=>ntNum(o.dk[i],-60,60)!==null)?o.dk.slice(0,3):null;s.tr=[];if(Array.isArray(o.tr))for(const a of o.tr.slice(0,6))if(Array.isArray(a)&&ntInt(a[0],0,5)!==null&&byId(RODS,a[1]))s.tr.push([a[0],a[1],a[2]===1?1:0,ntNum(a[3],5,80)??25]);
  s.tl=typeof o.tl==='string'?o.tl.slice(0,20):null;s.xm={};if(o.xm&&typeof o.xm==='object')for(const m of MODS)if(m.netClean&&Object.hasOwn(o.xm,m.id)){let v=null;try{v=m.netClean(o.xm[m.id])}catch(e){}if(v!=null)s.xm[m.id]=v}
  // horloge de l'expéditeur (ms), vitesse réelle [vx,vz,lacet] et hauteur au-dessus du sol : servent à l'interpolation
  s.ts=ntNum(o.ts,0,1e10);s.u=null;if(o.u===0)s.u=[0,0,0,0];else if(Array.isArray(o.u)){const u=[ntNum(o.u[0],-90,90),ntNum(o.u[1],-90,90),ntNum(o.u[2],-25,25),ntNum(o.u[3]??0,0,40)];if(!u.includes(null))s.u=u}
  return s;
}
const ntCfg={n:'',look:0,code:''};
try{const o=JSON.parse(localStorage.getItem(ntSET))||{};ntCfg.n=ntName(o.n);ntCfg.look=ntInt(o.look,0,7)??0;ntCfg.code=ntCode(o.code)}catch(e){}
if(!ntCfg.n)ntCfg.n='Pêcheur '+(10+Math.floor(Math.random()*90));
const ntKeep=()=>{try{localStorage.setItem(ntSET,JSON.stringify(ntCfg))}catch(e){}};
let ntBase=null,ntRoom=null,ntOff=[],ntStat='Connexion en cours…',ntSent='',ntSentT=0,ntSeq=0,ntMine={ask:null,give:null,took:null,q:null},ntGiveT=0,ntAskT=0,ntPrev=null,ntLastGive=null,ntLost=0,ntBusy=0;
const ntNow=()=>performance.now()/1000;
const ntFT=()=>{const n=ntNow(),a=document.timeline&&document.timeline.currentTime;return typeof a==='number'&&Math.abs(n-a/1000)<.1?a/1000:n}; // heure de l'image en cours : la même pendant tout le calcul de l'image

/* ---- salle ---- */
function ntDrop(){ntOff.forEach(f=>{try{f()}catch(e){}});ntOff=[];NET.peers.forEach(ntGone);NET.peers.clear();NET.on=false;NET.me=null;ntPrev=null;ntLastGive=null;ntSent='';ntMine={ask:null,give:null,took:null,q:ntMine.q}}
function ntEnd(e){const c=e&&e.code;ntDrop();ntStat=c==='upstream_error'||c==='limit_reached'?'Salon perdu, nouvel essai…':"Le multijoueur n'est pas offert dans cette fenêtre.";
  if(c==='upstream_error'||c==='limit_reached')setTimeout(ntEnter,4000);else NET.ready=false;ntRefresh()}
async function ntEnter(){
  if(!ntBase)return;const turn=++ntBusy,old=ntRoom;ntDrop();ntRoom=null;ntStat='Connexion au salon…';ntRefresh();
  if(old&&old!==ntBase&&old.leave)try{await old.leave()}catch(e){}
  let r=ntBase;
  if(ntCfg.code)try{r=await ntBase.join('peche-'+ntCfg.code)}catch(e){if(turn!==ntBusy)return;const c=e&&e.code;
    if(c==='upstream_error'||c==='limit_reached'){ntStat='Le salon ne répond pas, nouvel essai…';setTimeout(()=>turn===ntBusy&&ntEnter(),5000)}else ntStat=c==='not_permitted'?"Les salons privés ne sont pas offerts ici. Efface le code pour jouer dans le salon commun.":"Impossible d'entrer dans ce salon.";ntRefresh();return}
  if(turn!==ntBusy){if(r!==ntBase&&r.leave)r.leave().catch(()=>{});return}
  if(r!==ntBase)ntBase.presence({p:null,b:null,v:null,l:null}).catch(()=>{}); // plus visible dans le salon commun
  ntRoom=r;ntOff=[r.onPeers(ntPeers,ntEnd),r.onConnection(ok=>{NET.on=ok;ntStat=ok?'En ligne':'Reconnexion…';if(ok)ntSent='';ntRefresh()},()=>{})];
}
function ntPeers(ch){
  const t=ntNow(),seen=new Set();let k=0,chg=0;
  for(const p of ch.peers){if(!p||p.kind==='agent')continue;if(p.sameTab){NET.me=p.peer;continue}
    if(k>=40)break;const id=ntId(p.peer);if(!id)continue;let q=NET.peers.get(id);
    if(q&&q.raw===p.presence){seen.add(id);k++;continue}
    const s=ntClean(p.presence);if(!s)continue;seen.add(id);k++;
    if(!q){q={id,raw:null,s,snaps:[],first:true};NET.peers.set(id,q);chg=1;if(ntPrev)CHAT.sys(s.n+' est arrivé dans le salon')}
    const o=q.s;if(o.p!==s.p||o.n!==s.n||!!o.b!==!!s.b||!!o.v!==!!s.v||o.r!==s.r)chg=1;
    if(!q.first){if(s.c&&(!o.c||o.c[3]!==s.c[3])&&t-(q.cT||-9)>1.5){q.cT=t;CHAT.sys(`${s.n} a pris : ${F[s.c[0]].n}, ${kg(s.c[1])}`)}
      if(s.q&&(!o.q||o.q[1]!==s.q[1])&&t-(q.qT||-9)>.8){q.qT=t;toast(`${s.n} : ${ntPH[s.q[0]]}`,2600);q.say=ntPH[s.q[0]];q.sayT=t+4.5}}
    if(!q.first&&s.ev&&(!o.ev||o.ev[0]!==s.ev[0])&&t-(q.eT||-9)>.6){q.eT=t;CHAT.sys(s.n+' '+s.ev[1])}
    if(s.t)q.tT=t;
    q.raw=p.presence;q.s=s;q.first=false;for(const k of['id','n','look','p','b','v','r'])if(k!=='id')q[k]=s[k];
    ntSnap(q,s,t);
  }
  for(const[id,q]of NET.peers)if(!seen.has(id)){CHAT.sys(q.s.n+' est parti');ntGone(q);NET.peers.delete(id);chg=1}
  ntPrev=1;if(chg)ntRefresh();
}
const ntAng=(a,b,k)=>{let d=(b-a)%6.283185;if(d>3.141593)d-=6.283185;if(d<-3.141593)d+=6.283185;return a+d*k};
/* Interpolation : chaque état porte l'heure de l'expéditeur. On estime le décalage d'horloge (plus petit retard vu) et la gigue,
   puis on affiche un peu dans le passé, avec un délai qui s'ajuste doucement. */
function ntSnap(q,s,t){
  const L=q.snaps,K=q.k||(q.k={d:[],iv:.1,off:null,goal:0,n:0}),e=s.b||s.v,old=s.ts===null;let a=L[L.length-1],T=old?t:s.ts/1000;
  const u=s.u||(e?[-Math.sin(e[3])*e[4],-Math.cos(e[3])*e[4],0,0]:null),n={t:T,x:s.x,y:s.y,z:s.z,w:s.w,e:e?e.slice():null,l:s.l,dk:s.dk,u,p:s.p+(s.in?'*':'')};
  if(a&&a.p===n.p){if(!old&&T<=a.t&&a.t-T<2)return; // déjà reçu, ou en retard
    if(old&&a.x===n.x&&a.z===n.z&&a.w===n.w&&!e===!a.e&&(!e||e.every((v,i)=>v===a.e[i])))return}
  const d=t-T,D=K.d;if(D.length&&Math.abs(d-D[D.length-1])>2.5){D.length=L.length=0;K.off=null;a=null} // horloge repartie (page rechargée, onglet endormi)
  D.push(d);if(D.length>60)D.shift();
  if(a&&T-a.t<.4)K.iv+=(T-a.t-K.iv)*.1;
  {const m=Math.min(...D),r=D.slice(-40).map(v=>v-m).sort((x,y)=>y-x),J=old?.06:r.length<8?Math.max(.05,r[0]):r[1];K.goal=m+Math.min(.35,Math.max(.12,K.iv+J+.015))}
  const raw=a&&K.pt!==undefined?ntRaw(q,K.pt):null;
  if(a&&(a.p!==n.p||Math.hypot(a.x-n.x,a.z-n.z)>40+Math.min(2,T-a.t)*35||(a.e&&a.e[0])!==(n.e&&n.e[0]))){L.length=0;q.er=null} // téléporté : pas de glissade
  else if(a&&T-a.t>(old?.45:.3)&&(old||!a.u||Math.hypot(a.u[0],a.u[1])<.2))L.push({...a,t:T-Math.min(.12,K.iv),u:[0,0,0,0]}); // il était arrêté : le mouvement commence maintenant
  L.push(n);while(L.length>14)L.shift();
  if(raw&&L.length>1){const r=ntRaw(q,K.pt),A=raw.e?[raw.e[1],raw.e[2],raw.e[3]]:[raw.x,raw.z,raw.w],B=r.e?[r.e[1],r.e[2],r.e[3]]:[r.x,r.z,r.w],E=q.er||(q.er=[0,0,0]);E[0]+=A[0]-B[0];E[1]+=A[1]-B[1];E[2]+=ntAng(0,A[2]-B[2],1);if(Math.hypot(E[0],E[1])>8)q.er=null} // l'écart de prédiction se résorbe en douceur
}
const ntHer=(p,q,m,n,D,s)=>{const c=(q-p)/D,f=v=>Math.abs(v-c)>Math.abs(c)*.9+2?c:v,s2=s*s,s3=s2*s;return p+(q-p)*(3*s2-2*s3)+(f(m)*(s3-2*s2+s)+f(n)*(s3-s2))*D};
function ntRaw(q,T){ // état au temps T de l'expéditeur : courbe d'Hermite entre deux états, courte prolongation après le dernier
  const L=q.snaps;if(!L.length)return null;let i=L.length-1;while(i>0&&L[i].t>T)i--;const a=L[i],b=L[i+1],E=a.e,o={x:a.x,y:a.y,z:a.z,w:a.w,e:E&&E.slice(),l:a.l,dk:a.dk,a:a.u?a.u[3]:0};
  if(b){const D=Math.max(.001,b.t-a.t),k=Math.min(1,Math.max(0,(T-a.t)/D)),m=(u,v)=>u+(v-u)*k,B=b.e,c=[(b.x-a.x)/D,(b.z-a.z)/D],U=a.u||c,V=b.u||c;o.y=m(a.y,b.y);o.w=ntAng(a.w,b.w,k);
    if(E&&B){o.x=m(a.x,b.x);o.z=m(a.z,b.z);o.e[1]=ntHer(E[1],B[1],U[0],V[0],D,k);o.e[2]=ntHer(E[2],B[2],U[1],V[1],D,k);o.e[3]=a.u[2]||b.u[2]?ntHer(E[3],E[3]+ntAng(0,B[3]-E[3],1),a.u[2],b.u[2],D,k):ntAng(E[3],B[3],k);o.e[4]=m(E[4],B[4])}
    else{o.x=ntHer(a.x,b.x,U[0],V[0],D,k);o.z=ntHer(a.z,b.z,U[1],V[1],D,k)}
    o.a=m(o.a,b.u?b.u[3]:0);if(a.l&&b.l)o.l=a.l.map((v,i)=>m(v,b.l[i]));if(a.dk&&b.dk)o.dk=a.dk.map((v,i)=>m(v,b.dk[i]))}
  else if(a.u&&(a.u[0]||a.u[1]||a.u[2])){let d=Math.max(0,T-a.t);d=d<.2?d:.2+.15*(1-Math.exp((.2-d)/.15));const h=E?a.u[2]*d:0,c=Math.cos(h/2),s=Math.sin(h/2),x=(a.u[0]*c+a.u[1]*s)*d,z=(a.u[1]*c-a.u[0]*s)*d;o.x+=x;o.z+=z;if(E){o.e[1]+=x;o.e[2]+=z;o.e[3]+=h}}
  return o}
function ntPose(q){ // position affichée, calculée une seule fois par image
  const K=q.k,now=ntFT();if(!K||!q.snaps.length)return null;if(q.po&&K.n===now&&q.poL===q.snaps[q.snaps.length-1])return q.po;
  const dt=Math.min(.25,Math.max(0,now-K.n)),g=K.goal-(K.off??1e9);if(K.off===null||Math.abs(g)>.6)K.off=K.goal;else K.off+=Math.min(Math.abs(g),dt*Math.min(g>0?.1:.05,Math.abs(g)*2))*Math.sign(g);K.n=now;K.pt=now-K.off;
  const o=ntRaw(q,K.pt),E=q.er;if(E){const c=Math.exp(-dt/.16);for(let i=0;i<3;i++)E[i]*=c;if(o.e){o.e[1]+=E[0];o.e[2]+=E[1];o.e[3]+=E[2]}else{o.x+=E[0];o.z+=E[1];o.w+=E[2]}}
  q.poL=q.snaps[q.snaps.length-1];return q.po=o}

/* ---- envoi ---- */
const ntHost=()=>{let m=NET.me;if(!m)return null;let s=WM.since;const n=ntNow();for(const[id,q]of NET.peers){const t=q.s.t;if(q.s.p!==S.place||!t||n-(q.tT||0)>10)continue;if(t[3]<s||t[3]===s&&id<m){m=id;s=t[3]}}return m}; // celui qui est sur la carte depuis le plus longtemps donne l'heure
function ntX(){const x={};let k=0;for(const m of MODS)if(m.net){const v=modTry(m,'net',[]);if(v!==undefined&&v!==null){x[m.id]=v;k=1}}return k?x:undefined}
let ntRep=0,ntTk=null;
function ntTrack(){ // vitesse réelle de ce que je conduis (ou de mes pas), mesurée d'une image à l'autre
  const t=ntFT(),B=S.boat&&bt.g?['b'+S.boat,bt.x,bt.z,bt.h,0]:S.riding?['v'+S.riding,vh.x,vh.z,vh.h,Math.max(0,vh.y-Math.max(ground(vh.x,vh.z),walkHeight(vh.x,vh.z)??-9))]:IN.on?['i',IN.x,IN.z,pl.yaw,0]:['p',pl.x,pl.z,pl.yaw,jumpY()],o=ntTk;if(o&&t<=o.t)return;
  const D=o?t-o.t:1,ok=o&&o.B[0]===B[0]&&D<.3&&Math.hypot(B[1]-o.B[1],B[2]-o.B[2])<20,u=ok?[1,2,3].map(i=>(B[i]-o.B[i])/D):[0,0,0];ntTk={t,B,u:ok?u.map((v,i)=>o.u[i]+(v-o.u[i])*.75):u}}
function ntSend(){
  const t=ntNow();if(!ntRoom||!NET.on||!NET.me||t-ntSentT<.095)return;let g;try{g=G.net()}catch(e){return}if(!g)return;
  const r=(v,k)=>Math.round((+v||0)*k)/k,en=a=>a?[a[0],r(a[1],1e3),r(a[2],1e3),r(a[3],1e3),r(a[4],100)]:null,fo=!g.b&&!g.v&&!g.r&&!g.in;
  if(g.b)g.b=[g.b[0],bt.x,bt.z,bt.h,bt.v];if(g.v)g.v=[g.v[0],vh.x,vh.z,vh.h,vh.v];
  const s={n:ntCfg.n,look:ntCfg.look,p:g.p,x:r(fo?pl.x:g.x,fo?1e3:100),y:r(g.y,100),z:r(fo?pl.z:g.z,fo?1e3:100),w:r(fo?pl.yaw:g.w,500),st:g.st||'idle',b:en(g.b),v:en(g.v),r:g.r||null,s:g.r?NET.seat:0,l:g.l?g.l.map(v=>r(v,20)):null,c:g.c||null,q:ntMine.q,ask:ntMine.ask,give:ntMine.give,took:ntMine.took,
    in:g.in?1:0,m:CHAT.out(),pb:en(g.pb),pv:en(g.pv),sp:g.sp,ev:anLast||undefined,tl:TOOL.cur||undefined,xm:ntX(),rd:g.rd,re:g.re,lu:g.lu,dk:g.dk,tr:g.tr&&g.tr.length?g.tr:undefined,t:[g.d,r(g.h,20),g.we,WM.since]};
  const j=JSON.stringify(s);if(j!==ntSent)ntRep=0;else if(++ntRep>2&&!((ntMine.ask||ntMine.give)&&t-ntSentT>.35))return;ntSent=j;ntSentT=t; // répété deux fois à l'arrêt : les amis savent que je ne bouge plus
  if(ntTk){s.ts=Math.round(ntTk.t*1000);const u=ntTk.u.map(v=>r(Math.max(-24,Math.min(24,v/4))*4,100)),a=r(Math.min(39,ntTk.B[4]),100);u[2]=Math.max(-24,Math.min(24,u[2]));s.u=u[0]||u[1]||u[2]||a?(a?[...u,a]:u):0}
  ntRoom.presence(s).catch(()=>{ntSent=''});
}

/* ---- rendu des amis ---- */
function ntFree(m){if(!m)return;m.parent&&m.parent.remove(m);m.traverse(o=>o.geometry&&o.geometry.dispose())}
function ntGone(q){ntStuffOff(q);modAll('netGone',q);const v=q.view;if(!v)return;q.view=null;for(const m of[v.rod,v.lur])m&&m.traverse(o=>o.geometry&&o.geometry.dispose());if(q.chH){for(const s of[q.chH.b,q.chH.i]){if(s===q.chH.b&&s.material.map)s.material.map.dispose();s.material.dispose()}q.chH=null}v.g.parent&&v.g.parent.remove(v.g);if(v.av)v.av.parent&&v.av.parent.remove(v.av);ntFree(v.eng);v.line.geometry.dispose();v.tag.material.map&&v.tag.material.map.dispose();v.tag.material.dispose()}
const ntRodG=new THREE.CylinderGeometry(.004,.014,2.1,6).translate(0,1.05,0),ntRodM=new THREE.MeshLambertMaterial({color:'#4a2f1c'}),ntLineM=new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.6}),ntBobG=new THREE.SphereGeometry(.1,10,8),ntBobM=new THREE.MeshLambertMaterial({color:'#d3222f'});
function ntTag(sp,n,say){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=160;k.textAlign='center';k.lineJoin='round';
  const w=(t,y,f,mx)=>{k.font=f;k.lineWidth=8;k.strokeStyle='#0b2f36';k.strokeText(t,256,y,mx);k.fillStyle='#fff';k.fillText(t,256,y,mx)};
  if(say){k.fillStyle='#ffffffee';k.beginPath();k.roundRect?k.roundRect(16,4,480,70,18):k.rect(16,4,480,70);k.fill();k.fillStyle='#0b2f36';k.font='700 38px Barlow,sans-serif';k.fillText(say,256,52,450)}
  w(n,130,"700 50px 'Barlow Condensed',Arial,sans-serif",490);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(sp.material.map)sp.material.map.dispose();sp.material.map=t;sp.material.needsUpdate=true}
// canne complète d'un ami : poignée, moulinet, brin qui plie, anneaux, et le leurre qu'il a vraiment choisi
function ntRodMk(rod,reel){const g=new THREE.Group(),m=rodMats(rod),cy=(a,b,h,mt,y,p)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,10),mt);q.position.y=y;p.add(q);return q};
  cy(.019,.022,.26,m.handle,-.17,g);cy(.014,.014,.14,m.metal,.02,g);cy(.017,.02,.2,m.handle,.18,g);cy(.024,.024,.025,m.metal,-.31,g);
  let r=null;try{r=reelMesh(reel);r.position.set(0,.02,-.065);r.scale.setScalar(1);g.add(r)}catch(e){}
  const J=[];let p=g,y=.28;for(let i=0;i<5;i++){const j=new THREE.Group();j.position.y=y;p.add(j);const a=.0125*(1-i/5.6)+.0015,b=.0125*(1-(i+1)/5.6)+.0015;cy(b,a,.43,m.blank,.215,j);const t=new THREE.Mesh(new THREE.TorusGeometry(.017-.0022*i,.0025,5,12),m.metal);t.position.set(0,.42,-.016);t.rotation.x=Math.PI/2;j.add(t);J.push(j);p=j;y=.43}
  const end=new THREE.Object3D();end.position.y=.43;p.add(end);g.userData={J,end,reel:r};return g}
function ntHand(v){if(v.hand===undefined){v.hand=null;v.av.traverse(o=>{if(!v.hand&&o.isBone&&/^Hand[._]?R$/i.test(o.name))v.hand=o});}return v.hand}
function ntRodPose(v,s,o,p,yaw,t,dt,fish,q){ // tient la canne dans la main, plie vers le poisson, laisse pendre le leurre
  const k=s.rd+'/'+s.re+'/'+wmSkK(q);if(v.rk!==k){v.rk=k;if(v.rod){v.g.remove(v.rod);v.rod.traverse(q=>q.geometry&&q.geometry.dispose())}v.rod=ntRodMk(s.rd,s.re);wmRod(v.rod,v.rod.userData.reel,s.rd,s.re,wmSk(q));v.g.add(v.rod)}
  if(v.lk!==s.lu){v.lk=s.lu;if(v.lur){v.g.remove(v.lur);v.lur.traverse(q=>q.geometry&&q.geometry.dispose())}v.lur=lureMesh(s.lu);v.g.add(v.lur)}
  const sn=Math.sin(yaw),cs=Math.cos(yaw),h=ntHand(v),R=v.rod;v.rod.visible=v.lur.visible=v.line.visible=true;
  const fx=-sn,fz=-cs,rx=cs,rz=-sn;R.position.set(p.x+rx*.2+fx*.36,p.y+1.08,p.z+rz*.2+fz*.36);if(h){v.av.updateMatrixWorld();const w=h.getWorldPosition(ntQ),d=w.distanceTo(R.position);if(d<.9)R.position.set(w.x+fx*.1-rx*.02,w.y-.02,w.z+fz*.1-rz*.02)}
  const up=s.st==='fight'?1.15+Math.sin(t*2.3)*.06:s.st==='charge'?2.3:s.st==='fly'?.6:s.st==='water'?.62:.95;v.ru=v.ru===undefined?up:v.ru+(up-v.ru)*Math.min(1,dt*9);
  let a=yaw;if(o.l&&fish){const w=Math.atan2(-(o.l[0]-R.position.x),-(o.l[2]-R.position.z)),d=Math.atan2(Math.sin(w-yaw),Math.cos(w-yaw));a=yaw+Math.max(-1.1,Math.min(1.1,d))}
  R.rotation.set(v.ru-Math.PI/2,a,0,'YXZ');const bd=s.st==='fight'?.2+.05*Math.sin(t*9):s.st==='water'?.03:.012;v.rb=v.rb===undefined?bd:v.rb+(bd-v.rb)*Math.min(1,dt*8);R.userData.J.forEach((j,i)=>j.rotation.x=-v.rb*(.5+i*.32));
  if(R.userData.reel&&R.userData.reel.userData.handle&&s.st==='fight')R.userData.reel.userData.handle.rotation.x+=dt*8;
  R.updateMatrixWorld(true);const tip=R.userData.end.getWorldPosition(ntQ),A=v.line.geometry.attributes.position.array,out=!!(o.l&&fish),fl=out&&s.st!=='fight'&&L[s.lu].m==='flotteur';
  let ex=tip.x+Math.sin(t*1.7)*.03,ey=tip.y-.5,ez=tip.z+Math.cos(t*1.4)*.03,sg=0;if(out){ex=o.l[0];ez=o.l[2];ey=s.st==='fly'?o.l[1]:Math.max(o.l[1],.03);sg=s.st==='fight'?.02:.07}
  const D=Math.hypot(ex-tip.x,ez-tip.z);for(let i=0;i<12;i++){const k=i/11;A[i*3]=tip.x+(ex-tip.x)*k;A[i*3+1]=out?Math.max(tip.y+(ey-tip.y)*k-D*sg*2*k*(1-k),Math.min(ey,.02)):tip.y+(ey-tip.y)*k;A[i*3+2]=tip.z+(ez-tip.z)*k}v.line.geometry.attributes.position.needsUpdate=true;
  const far=Math.min(3,1+W.cam.position.distanceTo(R.position)*.04);v.lur.visible=s.st!=='fight'&&!(fl);v.lur.position.set(ex,out&&s.st==='water'?Math.max(-.25,Math.min(o.l[1],0)):ey,ez);v.lur.scale.setScalar(out?far*1.4:1.25);v.lur.rotation.y=out?Math.atan2(tip.x-ex,tip.z-ez):t*.4;
  v.bob.visible=fl;if(fl){v.bob.position.set(ex,ey+Math.sin(t*2+ex)*.02,ez);v.bob.scale.setScalar(far*.6)}
  if(s.st==='fight'&&Math.random()<dt*3)ring(ex,ez,1)}
function ntRodHide(v){if(v.rod)v.rod.visible=false;if(v.lur)v.lur.visible=false;v.line.visible=v.bob.visible=false}
// cannes à la traîne sur le bateau d'un ami
function ntTroll(v,s,id,q){const k=v.eng&&s.tr.length?s.tr.map(a=>a.join()).join('|')+wmSkK(q):'';if(v.trk===k)return;v.trk=k;if(v.trg){v.trg.parent&&v.trg.parent.remove(v.trg);v.trg.traverse(o=>o.geometry&&o.geometry.dispose());v.trg=null}if(!k)return;
  const G0=v.trg=new THREE.Group();v.eng.add(G0);for(const[i,rod,f,len]of s.tr){const h=bkHold(id,i),m=stModel(rod,0,{k:'porte1',t:0,g:0});m.position.set(h[0],h[1]-.86,h[2]);m.rotation.y=h[3];wmRod(m,null,rod,'m0',{R:wmSk(q).R});G0.add(m);if(f)m.userData.arm.rotation.x=-1.25;G0.updateMatrixWorld(true);const e=v.eng.worldToLocal(m.userData.end.getWorldPosition(new V3())),l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([e,new V3(h[0]*1.6,.02,h[2]+len)]),ntLineM);l.frustumCulled=false;G0.add(l)}}
function ntView(q){
  const g=new THREE.Group(),v={g,look:-1,av:null,eng:null,ek:'',tk:'',anim:''};
  v.line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3)),ntLineM);v.line.frustumCulled=false;
  v.bob=new THREE.Mesh(ntBobG,ntBobM);v.tag=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));v.tag.scale.set(1.6,.5,1);
  g.add(v.line,v.bob,v.tag);W.scene.add(g);return q.view=v}
// ce que l'ami a laissé sur la carte : bateau au quai, véhicule garé, cannes sur support
function ntStuffOff(q){const u=q.stuff;if(!u)return;q.stuff=null;for(const k in u)ntFree(u[k].m)}
function ntStuff(q,t){
  const u=q.stuff||(q.stuff={}),s=q.s,want={};if(s.pb&&!s.b)want.pb=['b'+s.pb[0],s.pb];if(s.pv&&!s.v)want.pv=['v'+s.pv[0],s.pv];s.sp.forEach((a,i)=>/*OB:cle*/want['s'+i]=['s'+a[7]+(wmSk(q).R||'')+Object.values(obKit(q,i)).join(),a]);
  for(const k in u)if(!want[k]||want[k][0]!==u[k].k){ntFree(u[k].m);delete u[k]}
  for(const k in want){const[id,a]=want[k];let o=u[k];
    if(!o){let m;try{m=k==='pb'?boatMesh(a[0]):k==='pv'?vehicleMesh(a[0]):/*OB:support*/ntStand(a,obKit(q,+k.slice(1)));if(k[0]==='s')wmRod(m,null,a[7],'m0',{R:wmSk(q).R})}catch(e){continue}if(k[0]!=='s')modAll('dress',m,k==='pb'?'boat':'veh',a[0],q);o=u[k]={k:id,m};W.scene.add(m)}
    if(o.m.parent!==W.scene)W.scene.add(o.m);
    if(k==='pb'){const P=/*QA:montre*/qaMontre(q,a,t);o.m.position.set(P[0],Math.sin(t*1.1+a[1])*.04,P[1]);o.m.rotation.set(Math.sin(t*.9)*.015,a[3],Math.sin(t*1.3+1)*.018)}
    else if(k==='pv')o.m.position.set(a[1],ground(a[1],a[2]),a[2]),o.m.rotation.y=a[3];
    else{o.m.position.set(a[0],a[1],a[2]);const c=o.m.userData;c.top.rotation.y=a[3];c.arm.rotation.x=-.95+(a[6]?Math.sin(t*28)*.05:0);c.bob.position.set(a[4]-a[0],-a[1]+.03+(a[6]?-.15:Math.sin(t*2)*.02),a[5]-a[2]);
      const p=c.line.geometry.attributes.position,e=c.end.getWorldPosition(ntQ);p.setXYZ(0,e.x-a[0],e.y-a[1],e.z-a[2]);p.setXYZ(1,c.bob.position.x,c.bob.position.y,c.bob.position.z);p.needsUpdate=true}}
}
function ntStand(a,kit){/*OB:modele*/const g=new THREE.Group(),top=stModel(a[7],0,kit||{k:'porte1',t:0,g:0}),line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),ntLineM),bob=new THREE.Mesh(ntBobG,ntBobM);line.frustumCulled=false;g.add(top,line,bob);g.userData={top,arm:top.userData.arm,end:top.userData.end,line,bob};return g}
const ntP=new THREE.Vector3(),ntQ=new THREE.Vector3(),ntE=new THREE.Euler();
const ntSeats=(kind,id,eng)=>{let a=null;try{a=kind==='b'?boatSeats(id):eng&&eng.userData.seats}catch(e){}return Array.isArray(a)&&a.length?a:[[0,.2,.3,0]]};
function ntFeet(eng,kind,id,seat,out){const a=ntSeats(kind,id,eng),s=a[Math.min(seat,a.length-1)];eng.updateMatrixWorld(true);return eng.localToWorld(out.set(s[0],s[1],s[2]))}
const ntDkW=(v,s,t)=>{const k=s.dk.join();if(v.dkk!==k){v.dkk=k;v.dkt=t}return t-v.dkt<.35};
// bateau ou véhicule d'un ami : posé une fois par image, avant ses passagers et avant ma caméra si je suis à bord
function ntEng(q){
  const s=q.s,o=ntPose(q),t=ntFT();if(!o)return;const v=q.view||ntView(q),e=o.e,kind=s.b?'b':s.v?'v':'',ek=e&&kind?kind+e[0]:'';
  if(v.ek!==ek){ntFree(v.eng);v.eng=null;v.ek=ek;v.gy=v.wy=v.eh=undefined;if(ek)try{v.eng=kind==='b'?boatMesh(e[0]):vehicleMesh(e[0]);modAll('dress',v.eng,kind==='b'?'boat':'veh',e[0],q);W.scene.add(v.eng)}catch(x){v.eng=null}}
  const m=v.eng;if(!m||v.ep===o)return;const dt=Math.min(.1,Math.max(0,t-(v.et||t)));v.et=t;v.ep=o;const X=e[1],Z=e[2],h=e[3],sn=Math.sin(h),cs=Math.cos(h),V=e[4],mix=(a,b,k)=>a===undefined?b:a+(b-a)*(1-Math.exp(-dt*k));
  if(dt>0){const w=v.eh===undefined?0:ntAng(0,h-v.eh,1)/dt;v.wr=mix(v.wr,Math.max(-4,Math.min(4,w)),8)}v.eh=h;m.rotation.order='YXZ';
  if(kind==='b'){const b=byId(BOATS,e[0]),k=still()?0:1,l=b.big?5:1.4,A=waveAt(X-sn*l,Z-cs*l),C=waveAt(X+sn*l,Z+cs*l),D=waveAt(X+cs*l*.5,Z-sn*l*.5),E=waveAt(X-cs*l*.5,Z+sn*l*.5),f=b.big?.55:.85,big=b.big?.35:1;
    v.wy=mix(v.wy,((A+C+D+E)/4*f+Math.sin(t*1.1)*.02)*k,5);v.wp=mix(v.wp,(Math.atan2(A-C,2*l)*f+Math.sin(t*.9)*.01*big)*k,5);v.wl=mix(v.wl,(Math.atan2(D-E,l)*f*.7+Math.sin(t*1.3+1)*.014*big)*k,5);
    m.position.set(X,v.wy,Z);m.rotation.set(v.wp+V/b.sp*(b.sp>6?.06:.01),h,v.wl);
    const u=m.userData,st=Math.max(-1,Math.min(1,-(v.wr||0)/(b.turn*Math.min(1,.35+Math.abs(V)/b.sp))));if(u.paddle&&Math.abs(V)>.15){u.paddle.rotation.z=Math.sin(t*3.2)*.42;u.paddle.rotation.y=Math.cos(t*3.2)*.3}
    if(u.motor)u.motor.rotation.y=st*.45;if(u.crank)u.crank.rotation.x-=V*dt*2;if(u.steer)u.steer.rotation.y=-st*.5;
    if(Math.abs(V)>2&&Math.random()<dt*8)ring(X+sn*2,Z+cs*2,1.2+Math.abs(V)*.08)}
  else{const c=byId(VEHICLES,e[0]),l=c.wb/2,G1=(x,z)=>Math.max(ground(x,z),walkHeight(x,z)??-9),g=G1(X,Z),a=G1(X-sn*l,Z-cs*l),b=G1(X+sn*l,Z+cs*l),d=G1(X+cs*.5,Z-sn*.5),f=G1(X-cs*.5,Z+sn*.5),two=/^(velo|ebike|moto)/.test(c.id),air=o.a>.15;
    const j=v.gy===undefined?0:g-v.gy;v.yo=(v.yo||0)*Math.exp(-dt*10);if(Math.abs(j)>Math.max(.25,Math.abs(V)*dt*1.3))v.yo-=j;v.gy=g; // marche de quai ou de pont : montée douce
    const k=V/c.sp,st=Math.max(-1,Math.min(1,-(v.wr||0)*Math.sign(V)/(c.turn*Math.max(.3,Math.min(1,Math.abs(V)/1.8))*(1-.45*Math.min(1,Math.abs(k)))))),ln=two?-st*Math.max(0,Math.min(.5,k*1.4)):st*k*.05;
    v.rx=mix(v.rx,air?0:Math.atan2(a-b,c.wb),air?2:9);v.rz=mix(v.rz,two?ln:Math.atan2(d-f,1)+ln,8);m.position.set(X,g+Math.max(-1.5,Math.min(1.5,v.yo))+o.a,Z);m.rotation.set(v.rx,h,v.rz);vehTick(m,dt,V,st,t)}
}
function ntDraw(q,dt,t){
  const v=q.view||ntView(q),s=q.s,o=ntPose(q);if(!o)return;q.pose=o;
  {const sc=s.in?IN.scene:W.scene;if(!sc||s.in!==IN.on){v.g.visible=false;if(v.eng)v.eng.visible=false;v.lx=undefined;return}v.g.visible=true;if(v.g.parent!==sc)sc.add(v.g)}
  if(v.look!==s.look){v.look=s.look;if(v.av)v.g.remove(v.av);try{v.hand=undefined;v.av=avatarMesh(s.look)}catch(e){v.av=new THREE.Mesh(new THREE.CapsuleGeometry(.25,1.1,4,10).translate(0,.8,0),ntBobM)}v.g.add(v.av);v.anim=''}
  ntEng(q);if(v.eng)v.eng.visible=true;const e=o.e,kind=s.b?'b':s.v?'v':'';
  // où se tient l'ami : siège de pilote, siège de passager, pont ou sol. À bord, sa place est calculée dans le repère du bateau affiché.
  const p=ntP.set(o.x,o.y,o.z);let yaw=o.w,ride=null,H=null;
  ntTroll(v,s,e&&e[0],q);
  if(v.eng)H={g:v.eng,k:kind,id:e[0],i:0};
  else if(s.r){const h=ntDriver(s.r);if(h&&h.id===NET.me){const g=S.boat?bt.g:S.riding?vh.g:null;if(g)H={g,k:S.boat?'b':'v',id:S.boat||S.riding,i:s.s}}
    else if(h&&h.q){ntEng(h.q);const g=h.q.view&&h.q.view.eng,c=h.q.s.b||h.q.s.v;if(g&&c)H={g,k:h.q.s.b?'b':'v',id:c[0],i:s.s}}ride=1}
  if(H){const k=H.k+H.id+(ride?s.r:''),a=ntSeats(H.k,H.id,H.g),c=H.k==='b'&&s.dk?o.dk||s.dk:a[Math.min(H.i,a.length-1)],l=v.lo||(v.lo=[0,0,0]),f=v.lk0===k?1-Math.exp(-dt*11):1;v.lk0=k;for(let i=0;i<3;i++)l[i]+=(c[i]-l[i])*f;H.g.updateMatrixWorld(true);H.g.localToWorld(p.set(l[0],l[1],l[2]))}
  else{v.lk0='';if(!s.in&&!ride){const g=walkHeight(o.x,o.z),y=g!==null&&Math.abs(g-o.y)<.9?g:o.y;v.fy=v.fy===undefined||Math.abs(v.fy-y)>2.5?y:v.fy+(y-v.fy)*(1-Math.exp(-dt*12));p.y=v.fy+o.a}else v.fy=undefined}
  const seated=kind==='v';if(seated)yaw=e[3];
  v.sp=v.sp||0;if(v.lx!==undefined)v.sp+=(Math.min(9,Math.hypot(p.x-v.lx,p.z-v.lz)/Math.max(dt,.001))-v.sp)*Math.min(1,dt*7);v.lx=p.x;v.lz=p.z;
  if(v.av){v.av.position.copy(p);v.av.rotation.y=yaw;
    const fish=s.st==='water'||s.st==='fight'||s.st==='fly',an=/*NR:ami*/s.xm&&s.xm.noir&&s.xm.noir.c&&!v.eng?(v.sp>.3?'accroupi2':'accroupi'):s.st==='catch'?'cheer':s.st==='charge'||s.st==='fly'?'cast':s.st==='fight'||s.st==='water'?'reel':q.sayT>t?'wave':s.dk?ntDkW(v,s,t)?'walk':'idle':v.eng&&Math.abs(e[4])>.3||seated?'drive':ride?'sit':v.eng?'idle':v.sp>4.6?'run':v.sp>.4?'walk':!s.tl&&!s.in?'reel':'idle';
    const u=v.av.userData;if(an!==v.anim){v.anim=an;u.play&&u.play(an)}u.tick&&u.tick(dt);
    if(!s.tl&&!s.in&&!seated&&!(v.eng&&an==='drive'&&!s.dk)&&s.st!=='catch')ntRodPose(v,s,o,p,yaw,t,dt,fish,q);else ntRodHide(v)}
  const say=q.sayT>t?q.say:'',tk=s.n+'|'+say;if(tk!==v.tk){v.tk=tk;ntTag(v.tag,s.n,say)}
  const D=Math.max(3,W.cam.position.distanceTo(p));v.tag.position.set(p.x,p.y+(seated||ride?2:2.15)+D*.018,p.z);v.tag.scale.set(D*.16,D*.05,1);v.tag.visible=D>1.4&&D<260;
}
// remonte jusqu'à la personne qui conduit vraiment (la barre peut avoir changé de main)
function ntDriver(id){for(let i=0;i<4;i++){if(id===NET.me){return G.ride?(id=G.ride,ntDriverOf(id)):{id:NET.me}}const q=NET.peers.get(id);if(!q)return null;if(q.s.b||q.s.v)return{id,q};if(!q.s.r||q.s.r===id)return null;id=q.s.r}return null}
function ntDriverOf(id){for(let i=0;i<4;i++){const q=NET.peers.get(id);if(!q)return null;if(q.s.b||q.s.v)return{id,q};if(!q.s.r)return null;id=q.s.r}return null}

/* ---- passage de la barre ----
   passager : ask=[pilote,n]   pilote : give=[passager,n] (reste aux commandes)   passager : prend, took=[pilote,n] et publie b
   pilote : voit took ou b → devient passager. Tout est un état répété, donc une perte retarde sans casser. */
function ntHelm(t){
  const me=NET.me;if(!me)return;
  if(ntMine.ask){const q=NET.peers.get(ntMine.ask[0]);
    if(G.ride!==ntMine.ask[0]||!q||t-ntAskT>25)ntMine.ask=null;
    else if(q.s.give&&q.s.give[0]===me&&q.s.give[1]===ntMine.ask[1]&&q.s.b){const o=ntPose(q),e=(o&&o.e)||q.s.b,n=ntMine.ask[1],id=q.s.b[0];ntMine.took=[ntMine.ask[0],n];ntMine.ask=null;G.takeHelm(id,e[1],e[2],e[3]);NET.seat=0;ntSentT=0;toast('Tu as la barre !',1800)}}
  if(ntLastGive){const q=NET.peers.get(ntLastGive[0]);
    if(q&&q.s.took&&q.s.took[0]===me&&q.s.took[1]===ntLastGive[1]&&q.s.b){const to=ntLastGive[0];ntMine.give=ntLastGive=null;NET.seat=ntFreeSeat(to);G.giveHelm(to);toast(q.s.n+' tient la barre',1800)}
    else if(t-ntGiveT>30)ntLastGive=null}
  if(ntMine.give&&t-ntGiveT>6)ntMine.give=null;
  let ask=null;for(const[id,q]of NET.peers)if(q.s.ask&&q.s.ask[0]===me&&q.s.r===me&&(q.denied||-1)<q.s.ask[1]&&!(ntMine.give&&ntMine.give[0]===id)){ask={id,n:q.s.n,k:q.s.ask[1]};break}
  if(ask&&(!NET.askFrom||NET.askFrom.id!==ask.id||NET.askFrom.k!==ask.k))toast(ask.n+' demande la barre',3500);NET.askFrom=ask;
}
const ntFreeSeat=id=>{const h=ntDriverOf(id);if(!h)return 1;const kind=h.q.s.b?'b':'v',n=ntSeats(kind,(h.q.s.b||h.q.s.v)[0],h.q.view&&h.q.view.eng).length,used=new Set();for(const[i,q]of NET.peers)if(q.s.r===h.id)used.add(q.s.s);for(let i=1;i<n;i++)if(!used.has(i))return i;return 0};
function ntRide(t){
  if(!G.ride){ntLost=0;return}
  const h=ntDriverOf(G.ride);
  if(!h){ntLost=ntLost||t;if(t-ntLost>3){ntLost=0;toast("Fin du trajet",1500);G.unboard()}return}
  ntLost=0;if(h.id!==G.ride)G.board(h.id);
  if(h.q.s.p!==S.place){G.unboard();return}
  for(const[id,q]of NET.peers)if(q.s.r===h.id&&q.s.s===NET.seat&&id<NET.me){const f=ntFreeSeat(h.id);if(f)NET.seat=f}
}

/* ---- phrases rapides ---- */
let ntBox=null;
function ntTalk(show){
  if(!ntBox){ntBox=document.createElement('div');ntBox.id='ntsay';ntBox.className='hide';ntBox.setAttribute('role','dialog');ntBox.setAttribute('aria-label','Phrases rapides');
    ntBox.innerHTML='<style>#ntsay{position:fixed;z-index:11;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 24px));display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;background:#0b2f36e6;padding:12px;border-radius:12px}</style>'+ntPH.map((p,i)=>`<button data-net="say" data-id="${i}">${ntEsc(p)}</button>`).join('');document.body.append(ntBox)}
  const on=show??ntBox.classList.contains('hide');ntBox.classList.toggle('hide',!on);if(on){if(document.pointerLockElement)document.exitPointerLock();ntBox.querySelector('button').focus()}else $('gl').focus({preventScroll:true});return on}
addEventListener('keydown',e=>{if(!NET.talking())return;if(e.code==='Escape')ntTalk(false);else if(/^Digit[1-8]$/.test(e.code))NET.say(+e.code[5]-1);else return;e.preventDefault();e.stopImmediatePropagation()},true);

/* ---- panneau ---- */
let ntMsg='',ntPics={};
function ntPic(i){if(ntPics[i]!==undefined)return ntPics[i];let u='';try{if(typeof avatarImg==='function')u=avatarImg(i)}catch(e){}return ntPics[i]=typeof u==='string'&&u.startsWith('data:')?u:''}
function ntRefresh(){try{if(panelOpen&&tab==='amis'&&!CHAT.busy()&&!(document.activeElement&&/^nt(name|code)$/.test(document.activeElement.id)))renderPanel(1)}catch(e){}}
const NET={ready:false,on:false,peers:new Map(),me:null,seat:1,askFrom:null,phrases:ntPH,
  get name(){return ntCfg.n},get look(){return ntCfg.look},get code(){return ntCfg.code},
  tick(dt){const t=ntFT();if(!ntRoom)return;ntTrack();try{ntHelm(t);ntRide(t)}catch(e){console.warn('réseau',e)}
    let k=0;for(const q of NET.peers.values()){if(q.s.p===S.place&&k<ntMAX){k++;try{ntDraw(q,dt,t);if(IN.on||(q.stT||0)<t){q.stT=t;ntStuff(q,t)}modAll('netDraw',q,q.s.xm,dt,t)}catch(e){if(!q.err){q.err=1;console.warn('ami',e)}}}else if(q.view||q.stuff)ntGone(q)}
    ntSend()},
  nearBoat(x,z){let best=null,bd=1e9;for(const[id,q]of NET.peers){const e=q.s.b||q.s.v;if(!e||q.s.p!==S.place)continue;const o=q.pose&&q.pose.e||e,b=q.s.b&&BOATS.find(v=>v.id===e[0]),d=Math.hypot(o[1]-x,o[2]-z);if(d<(b&&b.big?14:7)&&d<bd&&ntFreeSeat(id)){bd=d;best={id,n:q.s.n,veh:!q.s.b}}}return best},
  freeSeat:ntFreeSeat,
  pickSeat(id){return NET.seat=ntFreeSeat(id)},
  rideAt(id){const h=ntDriverOf(id);if(!h)return null;const q=h.q;ntEng(q);const e=(ntPose(q)||{}).e||q.s.b||q.s.v,m=q.view&&q.view.eng,kind=q.s.b?'b':'v',r={id:h.id,x:e[1],y:m?m.position.y:0,z:e[2],h:e[3],v:e[4],pitch:m?m.rotation.x:0,roll:m?m.rotation.z:0,boat:q.s.b?e[0]:null,veh:q.s.v?e[0]:null,seat:NET.seat,foot:null};
    if(m){const f=ntFeet(m,kind,e[0],NET.seat,new THREE.Vector3());r.foot={x:f.x,y:f.y,z:f.z}}return r},
  time(){const h=ntHost();if(!h||h===NET.me)return null;const q=NET.peers.get(h);if(!q||!q.s.t)return null;const[d,hr,we]=q.s.t,x=hr+Math.min(3,ntNow()-(q.tT||0))/60;return x>=24?{d:d+1,h:x-24,we}:{d,h:x,we}},
  askHelm(){if(!G.ride)return false;const q=NET.peers.get(G.ride);if(!q||!q.s.b){toast('Pas de barre à demander ici',1400);return false}if(!ntMine.ask||ntMine.ask[0]!==G.ride)ntMine.ask=[G.ride,Math.max(++ntSeq,ntSeq=Math.floor(Date.now()/100)%1e9)];ntAskT=ntNow();ntSentT=0;toast('Barre demandée à '+q.s.n,1800);return true},
  acceptHelm(){const a=NET.askFrom;if(!a)return false;ntMine.give=ntLastGive=[a.id,a.k];ntGiveT=ntNow();ntSentT=0;NET.askFrom=null;toast('Tu passes la barre à '+a.n,1600);return true},
  denyHelm(){const a=NET.askFrom;if(!a)return false;const q=NET.peers.get(a.id);if(q)q.denied=a.k;NET.askFrom=null;return true},
  helm(){return NET.askFrom?NET.acceptHelm():NET.askHelm()},
  say(i){i=ntInt(+i,0,ntPH.length-1);if(i===null)return;ntMine.q=[i,((ntMine.q&&ntMine.q[1])||0)+1];ntSentT=0;ntTalk(false);toast('Toi : '+ntPH[i],1500)},
  talk:ntTalk,talking:()=>!!ntBox&&!ntBox.classList.contains('hide'),
  setLook(i){i=ntInt(+i,0,7);if(i===null)return;ntCfg.look=i;ntKeep();try{G.setLook&&G.setLook(i)}catch(e){}},
  setCode(c){c=ntCode(c);if(c===ntCfg.code)return;ntCfg.code=c;ntKeep();ntEnter()},
  view(){
    const list=[...NET.peers.values()],b=(a,id,t,go)=>`<button data-net="${a}" data-id="${ntEsc(id)}"${go?' class="go"':''}>${t}</button>`;
    return `<div class="tot"><span role="status">${ntEsc(ntStat)}${NET.on?`. ${list.length?list.length+' ami'+(list.length>1?'s':'')+' avec toi':"Personne d'autre pour le moment"}`:''}</span></div>
<div class="lead"><p><b>Comment jouer ensemble</b>${self.PECHE_WS?"Donne l'adresse de cette page à tes amis. Aucun compte n'est nécessaire. Entrez le même code de salon, et vous êtes ensemble.":`Tes amis ouvrent la même page que toi. Invite-les avec le bouton Partager de la page, à leur courriel, et ils se connectent à leur compte Claude. Un lien public ne suffit pas : la salle n'accepte que les personnes invitées. Entrez ensuite le même code de salon.`}</p></div>
<h3 class="sec">Salon</h3><p style="margin-bottom:10px">${ntCfg.code?`Tu es dans le salon <b>${ntEsc(ntCfg.code.toUpperCase())}</b>.`:"Tu es dans le salon commun de la page. Tous ceux qui y jouent s'y croisent."}</p>
<label for="ntcode">Code du salon<input id="ntcode" value="${ntEsc(ntCfg.code.toUpperCase())}" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" style="font:600 18px Barlow,sans-serif;min-height:44px;padding:6px 12px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)"></label>
<div class="row" style="margin-bottom:8px">${b('enter','','Entrer',1)}${b('new','','Créer un salon privé')}${ntCfg.code?b('copy','','Copier le code')+b('lobby','','Retour au salon commun'):''}</div><p role="status">${ntEsc(ntMsg)}</p>
<h3 class="sec">Ton personnage</h3>
<label for="ntname">Pseudo<input id="ntname" value="${ntEsc(ntCfg.n)}" maxlength="16" autocomplete="off" style="font:600 18px Barlow,sans-serif;min-height:44px;padding:6px 12px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink)"></label>
<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(112px,1fr));margin-bottom:8px">${[0,1,2,3,4,5,6,7].map(i=>{const u=ntPic(i);return `<button data-net="look" data-id="${i}" aria-pressed="${i===ntCfg.look}" style="padding:4px;border:3px solid ${i===ntCfg.look?'var(--red)':'transparent'}">${u?`<img src="${u}" alt="" style="width:100%;height:104px;object-fit:contain;display:block">`:''}Tenue ${i+1}</button>`}).join('')}</div>
<h3 class="sec">Joueurs</h3>${list.length?`<ul class="fl">${list.map(q=>{const s=q.s,e=s.b||s.v,o=e&&(byId(BOATS,e[0])||byId(VEHICLES,e[0]));return `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${ntEsc(s.n)}</b>${PLACES[s.p].n}${o?', '+o.n:s.r?', passager':''}</div><div class="row">${b('join',q.id,s.p!==S.place&&travCost(s.p)?S.lv<PLACES[s.p].lv?'Niveau '+PLACES[s.p].lv:'Rejoindre ('+fmt(travCost(s.p))+')':'Rejoindre',1)}${e&&s.p===S.place&&G.ride!==q.id?b('board',q.id,'Monter à bord'):''}</div></li>`}).join('')}</ul>`:'<p>Dès que tes amis arrivent, ils apparaissent ici.</p>'}
<h3 class="sec">Phrases rapides</h3><div class="row">${ntPH.map((p,i)=>b('say',i,ntEsc(p))).join('')}</div>`},
  act(a,id){const inp=k=>{const e=$(k);return e?e.value:''};ntMsg='';
    if(a==='say')NET.say(id);else if(a==='look')NET.setLook(id);
    else if(a==='enter')NET.setCode(inp('ntcode'));else if(a==='lobby')NET.setCode('');
    else if(a==='new'){const A='abcdefghjkmnpqrstuvwxyz23456789';let c='';for(const v of crypto.getRandomValues(new Uint8Array(6)))c+=A[v%A.length];NET.setCode(c)}
    else if(a==='copy'){const done=t=>{ntMsg=t;ntRefresh()};try{navigator.clipboard.writeText(ntCfg.code.toUpperCase()).then(()=>done('Code copié.'),()=>done('Copie refusée. Note le code à la main.'))}catch(e){done('Copie refusée. Note le code à la main.')}}
    else if(a==='join'||a==='board'){const q=NET.peers.get(id);if(q){closePanel();if(a==='join')G.visit(q.s.p,q.s.x,q.s.z,q.s.in);else{NET.pickSeat(id);if(NET.seat)G.board(id);else toast("Il n'y a plus de place à bord",1800)}}}
    ntRefresh()}
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-net]');if(b)NET.act(b.dataset.net,b.dataset.id)});
document.addEventListener('change',e=>{if(e.target.id==='ntname'){ntCfg.n=ntName(e.target.value)||ntCfg.n;e.target.value=ntCfg.n;ntKeep()}});
document.addEventListener('keydown',e=>{if(e.target.id==='ntcode'&&e.key==='Enter')NET.act('enter')});
(async()=>{try{ntBase=self.PECHE_WS?await self.PECHE_WS():self.claude&&self.claude.use?await self.claude.use('room'):null}catch(e){ntBase=null}
  if(!ntBase){ntStat="Le multijoueur n'est pas offert dans cette fenêtre. Le jeu en solo fonctionne normalement.";ntRefresh();return}NET.ready=true;ntEnter()})();
