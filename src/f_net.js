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
  if(Array.isArray(o.t)){const d=ntInt(o.t[0],1,1e6),h=ntNum(o.t[1],0,24);if(d!==null&&h!==null&&ntWX.includes(o.t[2]))s.t=[d,h,o.t[2]]}
  if(Array.isArray(o.q)){const i=ntInt(o.q[0],0,ntPH.length-1),k=ntInt(o.q[1],0,1e9);if(i!==null&&k!==null)s.q=[i,k]}
  for(const k of['ask','give','took'])if(Array.isArray(o[k])&&ntId(o[k][0])&&ntInt(o[k][1],0,1e9)!==null)s[k]=[o[k][0],o[k][1]];
  // embarcation amarrée, véhicule garé et cannes sur support : visibles même quand le propriétaire est ailleurs sur la carte
  s.pb=ntVeh(o.pb,BOATS);s.pv=ntVeh(o.pv,VEHICLES);s.sp=[];
  if(Array.isArray(o.sp))for(const a of o.sp.slice(0,4))if(Array.isArray(a)){const n=[ntNum(a[0],-3e3,3e3),ntNum(a[1],-30,600),ntNum(a[2],-3e3,3e3),ntNum(a[3],-1e5,1e5),ntNum(a[4],-3e3,3e3),ntNum(a[5],-3e3,3e3)];if(!n.includes(null))s.sp.push([...n,a[6]===1?1:0,byId(RODS,a[7])?a[7]:'r0'])}
  s.ev=Array.isArray(o.ev)&&ntInt(o.ev[0],0,1e6)!==null&&typeof o.ev[1]==='string'?[o.ev[0],chClean(o.ev[1]).slice(0,110)]:null;
  s.tl=typeof o.tl==='string'?o.tl.slice(0,20):null;s.xm={};if(o.xm&&typeof o.xm==='object')for(const m of MODS)if(m.netClean&&Object.hasOwn(o.xm,m.id)){let v=null;try{v=m.netClean(o.xm[m.id])}catch(e){}if(v!=null)s.xm[m.id]=v}
  s.eq=null;if(Array.isArray(o.eq)){const e=[byId(RODS,o.eq[0])?o.eq[0]:null,byId(REELS,o.eq[1])?o.eq[1]:null,byId(LURES,o.eq[2])?o.eq[2]:null];if(e[0]||e[1]||e[2])s.eq=e} // équipement distant : canne, moulinet, leurre
  return s;
}
const ntCfg={n:'',look:0,code:''};
try{const o=JSON.parse(localStorage.getItem(ntSET))||{};ntCfg.n=ntName(o.n);ntCfg.look=ntInt(o.look,0,7)??0;ntCfg.code=ntCode(o.code)}catch(e){}
if(!ntCfg.n)ntCfg.n='Pêcheur '+(10+Math.floor(Math.random()*90));
const ntKeep=()=>{try{localStorage.setItem(ntSET,JSON.stringify(ntCfg))}catch(e){}};
let ntBase=null,ntRoom=null,ntOff=[],ntStat='Connexion en cours…',ntSent='',ntSentT=0,ntSeq=0,ntMine={ask:null,give:null,took:null,q:null},ntGiveT=0,ntAskT=0,ntPrev=null,ntLastGive=null,ntLost=0,ntBusy=0;
const ntNow=()=>performance.now()/1000;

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
    const e=s.b||s.v,L=q.snaps,a=L[L.length-1],n={t,x:s.x,y:s.y,z:s.z,w:s.w,e:e?e.slice():null,l:s.l,p:s.p+(s.in?'*':'')};
    if(a&&(a.p!==n.p||Math.hypot(a.x-n.x,a.z-n.z)>40||(a.e&&a.e[0])!==(n.e&&n.e[0])))L.length=0; // téléporté : pas de glissade
    else if(a&&t-a.t>.45)a.t=t-.12;
    L.push(n);if(L.length>8)L.shift();
  }
  for(const[id,q]of NET.peers)if(!seen.has(id)){CHAT.sys(q.s.n+' est parti');ntGone(q);NET.peers.delete(id);chg=1}
  ntPrev=1;if(chg)ntRefresh();
}
const ntAng=(a,b,k)=>{let d=(b-a)%6.283185;if(d>3.141593)d-=6.283185;if(d<-3.141593)d+=6.283185;return a+d*k};
function ntPose(q){ // position affichée, 0,16 s en arrière, prolongée au plus 0,5 s
  const L=q.snaps,t=ntNow()-.16;if(!L.length)return null;let a=L[0],b=a;for(let i=0;i<L.length;i++){if(L[i].t<=t){a=L[i];b=L[i+1]||a}}
  const o={x:b.x,y:b.y,z:b.z,w:b.w,e:b.e&&b.e.slice(),l:b.l};
  if(a!==b){const k=Math.min(1,Math.max(0,(t-a.t)/Math.max(.001,b.t-a.t))),m=(u,v)=>u+(v-u)*k;o.x=m(a.x,b.x);o.y=m(a.y,b.y);o.z=m(a.z,b.z);o.w=ntAng(a.w,b.w,k);
    if(a.e&&b.e){o.e[1]=m(a.e[1],b.e[1]);o.e[2]=m(a.e[2],b.e[2]);o.e[3]=ntAng(a.e[3],b.e[3],k);o.e[4]=m(a.e[4],b.e[4])}
    if(a.l&&b.l)o.l=a.l.map((v,i)=>m(v,b.l[i]))}
  else if(o.e){const d=Math.min(.5,Math.max(0,t-a.t))*o.e[4];o.e[1]-=Math.sin(o.e[3])*d;o.e[2]-=Math.cos(o.e[3])*d}
  return o;
}

/* ---- envoi ---- */
const ntHost=()=>{let m=NET.me;if(!m)return null;for(const id of NET.peers.keys())if(id<m)m=id;return m};
function ntX(){const x={};let k=0;for(const m of MODS)if(m.net){const v=modTry(m,'net',[]);if(v!==undefined&&v!==null){x[m.id]=v;k=1}}return k?x:undefined}
function ntSend(){
  const t=ntNow();if(!ntRoom||!NET.on||!NET.me||t-ntSentT<.1)return;let g;try{g=G.net()}catch(e){return}if(!g)return;
  const r=(v,k)=>Math.round((+v||0)*k)/k,en=a=>a?[a[0],r(a[1],100),r(a[2],100),r(a[3],1000),r(a[4],10)]:null;
  const s={n:ntCfg.n,look:ntCfg.look,p:g.p,x:r(g.x,100),y:r(g.y,100),z:r(g.z,100),w:r(g.w,50),st:g.st||'idle',b:en(g.b),v:en(g.v),r:g.r||null,s:g.r?NET.seat:0,l:g.l?g.l.map(v=>r(v,20)):null,c:g.c||null,q:ntMine.q,ask:ntMine.ask,give:ntMine.give,took:ntMine.took,
    in:g.in?1:0,m:CHAT.out(),pb:en(g.pb),pv:en(g.pv),sp:g.sp,ev:anLast||undefined,tl:TOOL.cur||undefined,eq:g.eq||null,xm:ntX(),t:ntHost()===NET.me?[g.d,r(g.h,20),g.we]:null};
  const j=JSON.stringify(s);if(j===ntSent&&!((ntMine.ask||ntMine.give)&&t-ntSentT>.35))return;ntSent=j;ntSentT=t;
  ntRoom.presence(s).catch(()=>{ntSent=''});
}

/* ---- rendu des amis ---- */
function ntFree(m){if(!m)return;m.parent&&m.parent.remove(m);m.traverse(o=>o.geometry&&o.geometry.dispose())}
function ntGone(q){ntStuffOff(q);modAll('netGone',q);const v=q.view;if(!v)return;q.view=null;v.g.parent&&v.g.parent.remove(v.g);if(v.av)v.av.parent&&v.av.parent.remove(v.av);ntFree(v.eng);v.rod&&ntFree(v.rod);v.lure&&ntFree(v.lure);v.line.geometry.dispose();v.tag.material.map&&v.tag.material.map.dispose();v.tag.material.dispose()}
const ntRodG=new THREE.CylinderGeometry(.004,.014,2.1,6).translate(0,1.05,0),ntRodM=new THREE.MeshLambertMaterial({color:'#4a2f1c'}),ntLineM=new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.6}),ntBobG=new THREE.SphereGeometry(.1,10,8),ntBobM=new THREE.MeshLambertMaterial({color:'#d3222f'}),ntGuideG=new THREE.TorusGeometry(.011,.0022,4,8);
// canne distante complète : tube conique aux couleurs de la vraie canne, poignée, guides, moulinet
function ntRodBuild(rodId,reelId){const g=new THREE.Group();let m=null;try{m=rodMats(rodId)}catch(e){}
  const blank=new THREE.Mesh(new THREE.CylinderGeometry(.004,.014,2.1,6).translate(0,1.05,0),m?m.blank:ntRodM);g.add(blank);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.017,.019,.3,8),m?m.handle:new THREE.MeshLambertMaterial({color:'#2c2018'}));grip.position.y=.15;g.add(grip);
  const gm=m?m.metal:new THREE.MeshLambertMaterial({color:'#9aa4a8'});
  for(const y of[.62,1.05,1.5,1.92]){const r2=new THREE.Mesh(ntGuideG,gm);r2.position.y=y;r2.rotation.x=Math.PI/2;g.add(r2)}
  if(reelId)try{const rl=reelMesh(reelId);rl.scale.setScalar(.62);rl.position.set(0,.33,-.06);g.add(rl)}catch(e){}
  return g}
function ntTag(sp,n,say){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=160;k.textAlign='center';k.lineJoin='round';
  const w=(t,y,f,mx)=>{k.font=f;k.lineWidth=8;k.strokeStyle='#0b2f36';k.strokeText(t,256,y,mx);k.fillStyle='#fff';k.fillText(t,256,y,mx)};
  if(say){k.fillStyle='#ffffffee';k.beginPath();k.roundRect?k.roundRect(16,4,480,70,18):k.rect(16,4,480,70);k.fill();k.fillStyle='#0b2f36';k.font='700 38px Barlow,sans-serif';k.fillText(say,256,52,450)}
  w(n,130,"700 50px 'Barlow Condensed',Arial,sans-serif",490);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(sp.material.map)sp.material.map.dispose();sp.material.map=t;sp.material.needsUpdate=true}
function ntView(q){
  const g=new THREE.Group(),v={g,look:-1,av:null,eng:null,ek:'',tk:'',anim:''};
  v.rod=ntRodBuild(null,null);v.gk='';v.lure=null;v.lureId='';v.line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3)),ntLineM);v.line.frustumCulled=false;
  v.bob=new THREE.Mesh(ntBobG,ntBobM);v.tag=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));v.tag.scale.set(1.6,.5,1);
  g.add(v.rod,v.line,v.bob,v.tag);W.scene.add(g);return q.view=v}
// ce que l'ami a laissé sur la carte : bateau au quai, véhicule garé, cannes sur support
function ntStuffOff(q){const u=q.stuff;if(!u)return;q.stuff=null;for(const k in u)ntFree(u[k].m)}
function ntStuff(q,t){
  const u=q.stuff||(q.stuff={}),s=q.s,want={};if(s.pb&&!s.b)want.pb=['b'+s.pb[0],s.pb];if(s.pv&&!s.v)want.pv=['v'+s.pv[0],s.pv];s.sp.forEach((a,i)=>/*OB:cle*/want['s'+i]=['s'+a[7]+Object.values(obKit(q,i)).join(),a]);
  for(const k in u)if(!want[k]||want[k][0]!==u[k].k){ntFree(u[k].m);delete u[k]}
  for(const k in want){const[id,a]=want[k];let o=u[k];
    if(!o){let m;try{m=k==='pb'?boatMesh(a[0]):k==='pv'?vehicleMesh(a[0]):/*OB:support*/ntStand(a,obKit(q,+k.slice(1)))}catch(e){continue}if(k[0]!=='s')modAll('dress',m,k==='pb'?'boat':'veh',a[0],q);o=u[k]={k:id,m};W.scene.add(m)}
    if(o.m.parent!==W.scene)W.scene.add(o.m);
    if(k==='pb')o.m.position.set(a[1],Math.sin(t*1.1+a[1])*.04,a[2]),o.m.rotation.set(Math.sin(t*.9)*.015,a[3],Math.sin(t*1.3+1)*.018);
    else if(k==='pv')o.m.position.set(a[1],ground(a[1],a[2]),a[2]),o.m.rotation.y=a[3];
    else{o.m.position.set(a[0],a[1],a[2]);const c=o.m.userData;c.top.rotation.y=a[3];c.arm.rotation.x=-.95+(a[6]?Math.sin(t*28)*.05:0);c.bob.position.set(a[4]-a[0],-a[1]+.03+(a[6]?-.15:Math.sin(t*2)*.02),a[5]-a[2]);
      const p=c.line.geometry.attributes.position,e=c.end.getWorldPosition(ntQ);p.setXYZ(0,e.x-a[0],e.y-a[1],e.z-a[2]);p.setXYZ(1,c.bob.position.x,c.bob.position.y,c.bob.position.z);p.needsUpdate=true}}
}
function ntStand(a,kit){/*OB:modele*/const g=new THREE.Group(),top=stModel(a[7],0,kit||{k:'porte1',t:0,g:0}),line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)),ntLineM),bob=new THREE.Mesh(ntBobG,ntBobM);line.frustumCulled=false;g.add(top,line,bob);g.userData={top,arm:top.userData.arm,end:top.userData.end,line,bob};return g}
const ntP=new THREE.Vector3(),ntQ=new THREE.Vector3(),ntE=new THREE.Euler();
const ntSeats=(kind,id,eng)=>{let a=null;try{a=kind==='b'?boatSeats(id):eng&&eng.userData.seats}catch(e){}return Array.isArray(a)&&a.length?a:[[0,.2,.3,0]]};
function ntFeet(eng,kind,id,seat,out){const a=ntSeats(kind,id,eng),s=a[Math.min(seat,a.length-1)];eng.updateMatrixWorld(true);return eng.localToWorld(out.set(s[0],s[1],s[2]))}
function ntDraw(q,dt,t){
  const v=q.view||ntView(q),s=q.s,o=ntPose(q);if(!o)return;q.pose=o;
  {const sc=s.in?IN.scene:W.scene;if(!sc||s.in!==IN.on){v.g.visible=false;if(v.eng)v.eng.visible=false;v.lx=undefined;return}v.g.visible=true;if(v.eng)v.eng.visible=true;if(v.g.parent!==sc)sc.add(v.g)}
  if(v.look!==s.look){v.look=s.look;if(v.av)v.g.remove(v.av);try{v.av=avatarMesh(s.look)}catch(e){v.av=new THREE.Mesh(new THREE.CapsuleGeometry(.25,1.1,4,10).translate(0,.8,0),ntBobM)}v.g.add(v.av);v.anim=''}
  const e=o.e,kind=s.b?'b':s.v?'v':'',ek=e?kind+e[0]:'';
  if(v.ek!==ek){ntFree(v.eng);v.eng=null;v.ek=ek;if(ek)try{v.eng=kind==='b'?boatMesh(e[0]):vehicleMesh(e[0]);modAll('dress',v.eng,kind==='b'?'boat':'veh',e[0],q);W.scene.add(v.eng)}catch(x){v.eng=null}}
  if(v.eng){const m=v.eng;m.rotation.order='YXZ';
    if(kind==='b'){const big=BOATS.find(b=>b.id===e[0]).big?.35:1,k=W.calm?0:big;m.position.set(e[1],Math.sin(t*1.1)*.045*k,e[2]);m.rotation.set(Math.sin(t*.9)*.018*k,e[3],Math.sin(t*1.3+1)*.022*k);
      const u=m.userData;if(u.paddle&&Math.abs(e[4])>.15){u.paddle.rotation.z=Math.sin(t*3.2)*.42;u.paddle.rotation.y=Math.cos(t*3.2)*.3}
      if(Math.abs(e[4])>2&&Math.random()<dt*8)ring(e[1]+Math.sin(e[3])*2,e[2]+Math.cos(e[3])*2,1.2+Math.abs(e[4])*.08)}
    else{const wb=VEHICLES.find(b=>b.id===e[0]).wb/2,G=typeof ground==='function'?ground:height,sn=Math.sin(e[3]),cs=Math.cos(e[3]),a=G(e[1]-sn*wb,e[2]-cs*wb),b=G(e[1]+sn*wb,e[2]+cs*wb);m.position.set(e[1],(a+b)/2,e[2]);m.rotation.set(Math.atan2(a-b,wb*2),e[3],0);
      const r=o.e[4]*dt/.35;(m.userData.wheels||[]).forEach(w=>w.rotation.x-=r)}}
  // où se tient l'ami : siège de pilote, siège de passager ou sol
  const p=ntP.set(o.x,o.y,o.z);let yaw=o.w,ride=null;
  if(v.eng)ntFeet(v.eng,kind,e[0],0,p);
  else if(s.r){const h=ntDriver(s.r);if(h&&h.id===NET.me){let w=null;try{w=G.seatWorld&&G.seatWorld(s.s)}catch(x){}if(w)p.set(w.x,w.y,w.z)}
    else if(h&&h.q&&h.q.view&&h.q.view.eng)ntFeet(h.q.view.eng,h.q.s.b?'b':'v',(h.q.s.b||h.q.s.v)[0],s.s,p);ride=1}
  const seated=kind==='v';if(seated)yaw=e[3];
  v.sp=v.sp||0;if(v.lx!==undefined)v.sp+=(Math.min(9,Math.hypot(p.x-v.lx,p.z-v.lz)/Math.max(dt,.001))-v.sp)*Math.min(1,dt*7);v.lx=p.x;v.lz=p.z;
  if(v.av){v.av.position.copy(p);v.av.rotation.y=yaw;
    const fish=s.st==='water'||s.st==='fight'||s.st==='fly',an=/*NR:ami*/s.xm&&s.xm.noir&&s.xm.noir.c&&!v.eng?(v.sp>.3?'accroupi2':'accroupi'):s.st==='catch'?'cheer':s.st==='charge'||s.st==='fly'?'cast':s.st==='fight'||s.st==='water'?'reel':q.sayT>t?'wave':v.eng&&Math.abs(e[4])>.3||seated?'drive':ride?'sit':v.eng?'idle':v.sp>4.6?'run':v.sp>.4?'walk':'idle';
    const u=v.av.userData;if(an!==v.anim){v.anim=an;u.play&&u.play(an)}u.tick&&u.tick(dt);
    const gk=s.eq?s.eq.join():'';
    if(v.gk!==gk){v.gk=gk;v.g.remove(v.rod);ntFree(v.rod);v.rod=ntRodBuild(s.eq&&s.eq[0],s.eq&&s.eq[1]);v.rod.castShadow=false;v.g.add(v.rod)}
    v.rod.visible=!s.tl&&!s.in&&!seated&&!(v.eng&&an==='drive');
    if(v.rod.visible){const sn=Math.sin(yaw),cs=Math.cos(yaw),up=s.st==='fight'?.75:s.st==='charge'?1.9:1.05;
      v.rod.position.set(p.x+cs*.24-sn*.34,p.y+1.08,p.z-sn*.24-cs*.34);v.rod.rotation.set(up-Math.PI/2,yaw,0,'YXZ');
      const tip=ntQ.set(0,2.1,0).applyEuler(v.rod.rotation).add(v.rod.position);
      const hasL=!!(o.l&&fish);let lDef=null;const lId=s.eq?s.eq[2]:'';try{lDef=lId?LURES.find(x=>x.id===lId):null}catch(x){}
      const isFloat=!lDef||lDef.m==='flotteur';
      if(lId&&v.lureId!==lId){if(v.lure)ntFree(v.lure);v.lure=null;v.lureId=lId;try{v.lure=lureMesh(lId)}catch(x){}if(v.lure)v.g.add(v.lure)}
      v.line.visible=hasL;v.bob.visible=hasL&&isFloat;
      if(v.lure){v.lure.visible=hasL&&!isFloat;if(v.lure.visible){v.lure.position.set(o.l[0],o.l[1]+(s.st==='water'?Math.sin(t*2+o.l[0])*.02:0),o.l[2]);v.lure.rotation.y=t*.8;v.lure.scale.setScalar(Math.min(2.4,.8+W.cam.position.distanceTo(v.lure.position)*.04))}}
      if(v.line.visible){const A=v.line.geometry.attributes.position.array,y=s.st==='fly'?o.l[1]:Math.max(o.l[1],.03),sg=s.st==='fight'?.02:.07,d=Math.hypot(o.l[0]-tip.x,o.l[2]-tip.z);
        for(let i=0;i<12;i++){const k=i/11;A[i*3]=tip.x+(o.l[0]-tip.x)*k;A[i*3+1]=Math.max(tip.y+(y-tip.y)*k-d*sg*2*k*(1-k),Math.min(y,.02));A[i*3+2]=tip.z+(o.l[2]-tip.z)*k}
        v.line.geometry.attributes.position.needsUpdate=true;v.bob.position.set(o.l[0],y+(s.st==='water'?Math.sin(t*2+o.l[0])*.02:0),o.l[2]);v.bob.scale.setScalar(Math.min(3,1+W.cam.position.distanceTo(v.bob.position)*.05));
        if(s.st==='fight'&&Math.random()<dt*3)ring(o.l[0],o.l[2],1)}
    }else{v.line.visible=v.bob.visible=false;if(v.lure)v.lure.visible=false}}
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
  tick(dt){const t=ntNow();if(!ntRoom)return;try{ntHelm(t);ntRide(t)}catch(e){console.warn('réseau',e)}
    let k=0;for(const q of NET.peers.values()){if(q.s.p===S.place&&k<ntMAX){k++;try{ntDraw(q,dt,t);if(IN.on||(q.stT||0)<t){q.stT=t;ntStuff(q,t)}modAll('netDraw',q,q.s.xm,dt,t)}catch(e){if(!q.err){q.err=1;console.warn('ami',e)}}}else if(q.view||q.stuff)ntGone(q)}
    ntSend()},
  nearBoat(x,z){let best=null,bd=1e9;for(const[id,q]of NET.peers){const e=q.s.b||q.s.v;if(!e||q.s.p!==S.place)continue;const o=q.pose&&q.pose.e||e,b=q.s.b&&BOATS.find(v=>v.id===e[0]),d=Math.hypot(o[1]-x,o[2]-z);if(d<(b&&b.big?14:7)&&d<bd&&ntFreeSeat(id)){bd=d;best={id,n:q.s.n,veh:!q.s.b}}}return best},
  freeSeat:ntFreeSeat,
  pickSeat(id){return NET.seat=ntFreeSeat(id)},
  rideAt(id){const h=ntDriverOf(id);if(!h)return null;const q=h.q,e=(q.pose||ntPose(q)||{}).e||q.s.b||q.s.v,m=q.view&&q.view.eng,kind=q.s.b?'b':'v',r={id:h.id,x:e[1],y:m?m.position.y:0,z:e[2],h:e[3],v:e[4],pitch:m?m.rotation.x:0,roll:m?m.rotation.z:0,boat:q.s.b?e[0]:null,veh:q.s.v?e[0]:null,seat:NET.seat,foot:null};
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
<h3 class="sec">Joueurs</h3>${list.length?`<ul class="fl">${list.map(q=>{const s=q.s,e=s.b||s.v,o=e&&(byId(BOATS,e[0])||byId(VEHICLES,e[0]));return `<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${ntEsc(s.n)}</b>${PLACES[s.p].n}${o?', '+o.n:s.r?', passager':''}</div><div class="row">${b('join',q.id,'Rejoindre',1)}${e&&s.p===S.place&&G.ride!==q.id?b('board',q.id,'Monter à bord'):''}</div></li>`}).join('')}</ul>`:'<p>Dès que tes amis arrivent, ils apparaissent ici.</p>'}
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
