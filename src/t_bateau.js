/* ============ VIE À BORD ============
   Marcher sur le pont, débarquer n'importe où, remonter à bord, cannes à la traîne, régulateur d'allure, s'accroupir. */
const BK={on:0,x:0,y:0,z:0,cru:0,mv:0},bkDecks={};
const bkMast=()=>{ // le bateau où je suis : le mien, ou celui de l'ami qui conduit
  if(S.boat&&bt.g)return{g:bt.g,id:S.boat,me:1};
  if(G.ride){const h=ntDriverOf(G.ride),q=h&&h.q;if(q&&q.s.b&&q.view&&q.view.eng)return{g:q.view.eng,id:q.s.b[0]}}return null};
const BKC=.28,bkK=(x,z)=>Math.round(x/BKC)+','+Math.round(z/BKC);
// plancher praticable, calculé une fois à partir du modèle : surfaces plates reliées au poste de pilotage, sans obstacle à hauteur du corps
function bkDeck(id){
  if(bkDecks[id])return bkDecks[id];const s=new Map(),o=new Map(),put=(M,k,y)=>{let a=M.get(k);a||M.set(k,a=[]);a.push(y)};
  const R={c:new Map(),n:0,top:s,w:1,l:2,gun:()=>.6};bkDecks[id]=R;let m;try{m=boatMesh(id)}catch(e){return R}
  m.position.set(0,0,0);m.rotation.set(0,0,0);m.updateMatrixWorld(true);const A=new V3(),B=new V3(),C=new V3(),n=new V3(),e1=new V3(),e2=new V3();let mx=.4,mz=.8;
  m.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||!q.geometry.attributes.position||q.visible===false)return;const P=q.geometry.attributes.position,I=q.geometry.index,N=I?I.count:P.count,mt=[].concat(q.material)[0];if(mt&&mt.transparent&&mt.opacity<.2)return;
    for(let t=0;t<N;t+=3){const g=i=>I?I.getX(t+i):t+i;A.fromBufferAttribute(P,g(0)).applyMatrix4(q.matrixWorld);B.fromBufferAttribute(P,g(1)).applyMatrix4(q.matrixWorld);C.fromBufferAttribute(P,g(2)).applyMatrix4(q.matrixWorld);
      n.crossVectors(e1.subVectors(B,A),e2.subVectors(C,A));const a=n.length();if(a<1e-6)continue;const ny=Math.abs(n.y/a);if(A.y>-.2&&A.y<3){mx=Math.max(mx,Math.abs(A.x));mz=Math.max(mz,Math.abs(A.z))}
      if(ny>.6){const x0=Math.ceil(Math.min(A.x,B.x,C.x)/BKC),x1=Math.floor(Math.max(A.x,B.x,C.x)/BKC),z0=Math.ceil(Math.min(A.z,B.z,C.z)/BKC),z1=Math.floor(Math.max(A.z,B.z,C.z)/BKC),D=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z);if(Math.abs(D)<1e-9)continue;
        for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const x=i*BKC,z=j*BKC,u=((B.z-C.z)*(x-C.x)+(C.x-B.x)*(z-C.z))/D,v=((C.z-A.z)*(x-C.x)+(A.x-C.x)*(z-C.z))/D;if(u<-.001||v<-.001||u+v>1.001)continue;put(s,i+','+j,u*A.y+v*B.y+(1-u-v)*C.y)}}
      else{const k=Math.min(60,Math.ceil(Math.max(e1.length(),e2.length(),B.distanceTo(C))/.22));for(let i=0;i<=k;i++)for(let j=0;j<=k-i;j++){const u=i/k,v=j/k;put(o,bkK(A.x+e1.x*u+e2.x*v,A.z+e1.z*u+e2.z*v),A.y+e1.y*u+e2.y*v)}}}});
  m.traverse(q=>q.geometry&&q.geometry.dispose());
  const st=(boatSeats(id)[0]||[0,.4,0]),hit=(k,h)=>[s,o].some(M=>(M.get(k)||[]).some(y=>y>h+.42&&y<h+1.5)),fl=(k,h,d)=>{let b=null;for(const y of s.get(k)||[])if(Math.abs(y-h)<=d&&(b===null||y>b))b=y;return b};
  let S0=null,bd=9;for(const k of s.keys()){const[i,j]=k.split(',').map(Number),d=Math.hypot(i*BKC-st[0],j*BKC-st[2]);if(d<bd&&d<2.4){const y=fl(k,st[1],.45);if(y!==null&&!hit(k,y)){bd=d;S0=[k,y]}}}
  const N4=[[1,0],[-1,0],[0,1],[0,-1]],flood=(k0,h0)=>{const c=new Map([[k0,h0]]),Q=[[k0,h0]];while(Q.length){const[k,h]=Q.pop(),[i,j]=k.split(',').map(Number);for(const[a,b]of N4){const q=(i+a)+','+(j+b);if(c.has(q)||R.c.has(q))continue;const y=fl(q,h,.46);if(y===null||hit(q,y))continue;c.set(q,y);Q.push([q,y])}}return c};
  if(S0){R.c=flood(...S0);
    // les autres ponts assez grands se rejoignent par une échelle là où ils touchent le premier
    if(byId(BOATS,id).big)for(let t=0;t<4;t++){let add=0;const vu=new Set();for(const[k,h]of[...R.c]){const[i,j]=k.split(',').map(Number);for(const[a,b]of N4)for(const e of[1,2]){const q=(i+a*e)+','+(j+b*e);if(R.c.has(q))continue;for(const y of s.get(q)||[]){const z=q+'/'+y.toFixed(1);if(y<.15||Math.abs(y-h)>2.7||vu.has(z)||hit(q,y))continue;vu.add(z);const c=flood(q,y);for(const u of c.keys())vu.add(u+'/'+c.get(u).toFixed(1));if(c.size*BKC*BKC<2.6)continue;for(const[u,v]of c)R.c.set(u,v);if(e===2)R.c.set((i+a)+','+(j+b),(y+h)/2);add=1}}}if(!add)break}}
  R.n=R.c.size*BKC*BKC;R.w=mx;R.l=mz;R.st=st;
  // hauteur du plat-bord près d'un point, en rentrant vers le centre
  R.gun=(x,z)=>{for(let k=1;k>.2;k-=.06){let b=null;for(const M of[s,o])for(const y of M.get(bkK(x*k,z*k))||[])if(y<st[1]+1.25&&y>-.1&&(b===null||y>b))b=y;if(b!==null)return[x*k,b,z*k]}return[x*.5,.6,z*.5]};
  return R}
const bkCan=id=>bkDeck(id).n>4.4;
function bkSet(on){const m=bkMast();if(!m)return;if(on){const d=bkDeck(m.id);let b=null,q=99;const s=G.ride?boatSeats(m.id)[NET.seat]||d.st:d.st;for(const[k,y]of d.c){const[i,j]=k.split(',').map(Number),e=Math.hypot(i*BKC-s[0],j*BKC-s[2]);if(e<q){q=e;b=[i*BKC,y,j*BKC]}}if(!b)return;[BK.x,BK.y,BK.z]=b;BK.on=1}else BK.on=0}
function bkOff(){BK.on=0;BK.cru=0;for(const o of ST.list.filter(o=>o.b!==undefined))stRemove(o)}
function bkMove(dt,f,s){ // marche sur le pont, dans le repère du bateau
  const m=bkMast();if(!m){BK.on=0;return}const d=bkDeck(m.id),h=m.g.rotation.y;BK.mv=0;if(!f&&!s||FS.st==='catch')return;
  const v=(key.ShiftLeft||PAD.fast?4.6:2.7)*(FS.st==='fight'?.35:1)*(NR.cr?.5:1)*dt/Math.max(1,Math.hypot(f,s)),a=pl.yaw-h,dx=(-Math.sin(a)*f+Math.cos(a)*s)*v,dz=(-Math.cos(a)*f-Math.sin(a)*s)*v,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
  const ok=(x,z)=>{const y=d.c.get(bkK(x,z));return y!==undefined&&Math.abs(y-BK.y)<2.8?y:null};
  for(let i=0;i<n;i++)for(const[a,b]of[[dx/n,dz/n],[dx/n,0],[0,dz/n]]){const y=ok(BK.x+a,BK.z+b);if(y===null)continue;BK.x+=a;BK.z+=b;BK.y=lerp(BK.y,y,.35);break}
  BK.mv=v/dt;const o=pl.bob;pl.bob+=v*2.6;if(Math.floor(o/6.28)!==Math.floor(pl.bob/6.28))sfx('step')}
function bkCam(dt){if(!BK.on)return;const m=bkMast();if(!m){BK.on=0;return}m.g.updateMatrixWorld();_e.set(BK.x,BK.y+1.66,BK.z).applyMatrix4(m.g.matrixWorld);pl.x=_e.x;pl.y=_e.y;pl.z=_e.z;pl.mv=BK.mv}
const bkHelm=()=>BK.on&&S.boat&&Math.hypot(BK.x-bkDeck(S.boat).st[0],BK.z-bkDeck(S.boat).st[2])<1.9;
/* ---- descendre et remonter ---- */
function bkShore(R,c){const m=c?0:bkMast();if(!c&&!m)return null;const X=c?c[0]:m.g.position.x,Z=c?c[1]:m.g.position.z;let b=null,q=1e9;
  for(let r=1;r<=R;r+=.7)for(let i=0;i<28;i++){const a=i/28*6.283,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,h=walkHeight(x,z);if(h===null||h<.05||solid(x,z,.4))continue;const e=Math.hypot(x-pl.x,z-pl.z);if(e<q){q=e;b=[x,z,h]}}return b}
const bkReach=id=>byId(BOATS,id).big?Math.max(12,Math.min(30,bkDeck(id).l+9)):7;
function bkAshore(){const m=bkMast();if(!m)return false;const p=bkShore(bkReach(m.id));if(!p)return false;
  recall();if(m.me){bt.v=0;bt.px=bt.pz=0;BK.on=0;BK.cru=0;S.boat=null}else{BK.on=0;G.ride=null}pl.x=p[0];pl.z=p[1];pl.y=p[2]+1.68;const d=nearDock(p[0],p[1],60);if(d)S.dock=d.i;sfx('step');toast(m.me?'Ton bateau reste ici. '+kl('KeyB')+' pour remonter à bord.':'Tu débarques.',2200);save();return true}
const bkNear=()=>!!(bt.g&&bt.id&&!S.boat&&!S.riding&&!G.ride&&!IN.on&&(S.own[bt.id]||G.guestBoat)&&(Math.hypot(bt.x-pl.x,bt.z-pl.z)<bkReach(bt.id)+1||/*QA:quai*/qaProche()));
function bkBoard(){if(!bkNear())return false;if(lineBusy())return true;recall();S.last=S.boat=bt.id;bt.v=0;BK.on=0;pl.yaw=bt.h;pl.pitch=-.1;sfx('splash');toast(byId(BOATS,bt.id).n,1500);save();return true}
/* ---- allure de traîne ---- */
function bkCru(){if(!S.boat)return;const b=boat(),L=[0,1.3,2.4,Math.max(3.2,b.sp*.6)].filter(v=>v<=b.sp),i=L.findIndex(v=>Math.abs(v-BK.cru)<.01);BK.cru=L[(i+1)%L.length]||0;toast(BK.cru?`${BK.cru<3?'Traîne':'Croisière'} : ${nf(BK.cru*3.6,0)} km/h. Le bateau garde son cap.`:'Allure relâchée',1900);sfx('click')}
const bkMax=id=>/kayak|canot|pedalo|jet/.test(id)?2:byId(BOATS,id).big?6:4;
function bkHold(id,i){const d=bkDeck(id),n=bkMax(id),s=i%2?-1:1,r=Math.floor(i/2),z=d.l*(n===2?.45:.8-r*.34),g=d.gun(d.w*.92*s,z);return[...g,Math.PI-s*(.5+r*.42)]}
function bkPlace(rid=S.rod){ // pose la canne en main dans un porte-canne du bateau, ligne à la traîne
  if(G.ride&&!S.boat){toast("C'est au capitaine de garnir les porte-cannes.",1800);return}
  if(!['idle','water'].includes(FS.st))return;if(rodsOut()>=rodCap()){const b=activeSac();toast(`Ton ${b?b.n:'sac de base'} transporte ${rodCap()} cannes en pêche, celle en main comprise. Achète un plus grand sac dans Équipement.`,3400);return}const used=ST.list.filter(o=>o.b!==undefined),mx=bkMax(S.boat);if(used.length>=mx){toast(`Tes ${mx} porte-cannes sont pleins. ${kl('KeyE')} pour reprendre une canne.`,2200);return}
  const l=gear().lure;if(l.q&&!(S.qty[l.id]>0)){toast('Il te faut un leurre ou un appât.',1600);return}
  const left=RODS.filter(r=>rodFree(r.id)-(r.id===rid?1:0)>0);if(!left.length){toast("Il te faut une canne de plus pour laisser celle-ci à la traîne. Josée en vend.",3000);return}
  let i=0;while(used.some(o=>o.b===i))i++;const h=bkHold(S.boat,i),id=rid,g=wmMien(stModel(id),id),L=20+i*6,sx=Math.sin(bt.h),cz=Math.cos(bt.h);
  g.position.set(h[0],h[1]-.86,h[2]);g.rotation.y=h[3];bt.g.add(g);
  const o={place:S.place,b:i,x:bt.x,z:bt.z,y:0,h:0,reel:S.reel,line:S.line,plomb:S.plomb,leader:S.leader,hamecon:S.hamecon,L,sp:0,lx:FS.st==='water'?FS.x:bt.x+sx*L*.6+cz*(i%2?-3:3),ly:-.3,lz:FS.st==='water'?FS.z:bt.z+cz*L*.6-sx*(i%2?-3:3),lure:S.lure,rod:id,g,fish:null,ft:0,n:i+1};
  o.fl=l.m==='flotteur'?floatMesh():lureMesh(S.lure);o.fl.scale.setScalar(2);W.scene.add(o.fl);o.ln=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(48),3)),fline.material);o.ln.frustumCulled=false;W.scene.add(o.ln);
  ST.list.push(o);recall();if(rodFree(S.rod)<1){S.rod=left[left.length-1].id;refreshGear()}sfx('click');toast(`Canne ${i+1} à la traîne.${BK.cru?'':' '+kl('KeyT')+' pour régler l\'allure.'}`,2300)}
function bkTroll(dt){ // la ligne suit le bateau
  for(const o of ST.list){if(o.b===undefined)continue;if(!bt.g||o.g.parent!==bt.g){stRemove(o);continue}
    o.g.userData.end.getWorldPosition(tmp);o.x=bt.x;o.z=bt.z;let dx=o.lx-tmp.x,dz=o.lz-tmp.z,d=Math.hypot(dx,dz)||1,ox=o.lx,oz=o.lz;const L=o.L-(o.fish?Math.min(8,(o.fa=(o.fa||0)+dt)*.4):0);
    if(d>L){o.lx=tmp.x+dx/d*L;o.lz=tmp.z+dz/d*L}if(!o.fish)o.fa=0;const v=Math.hypot(o.lx-ox,o.lz-oz)/Math.max(dt,.001);o.sp=lerp(o.sp,Math.min(20,v),Math.min(1,dt*3));
    const l=bkL(o),lp=plombOf(o.plomb),lw=lp&&(l.m==='leurre'||l.m==='fond')?lp:null,wd=Math.max(.15,-height(o.lx,o.lz)),mv=o.sp>.4,ty=l.m==='surface'?0:l.m==='flotteur'?-Math.min(2.5,wd-.1):l.m==='fond'&&!mv?-(wd-.1):mv?-Math.min(lw?lestRun(l.run||(l.sink?3+l.sink*2:3),lw):(l.run||(l.sink?3+l.sink*2:3)),wd-(lw?.06:.15)):-Math.min(wd-.1,8);o.ly+=clamp(ty-o.ly,-1.5*dt,1.5*dt*(lw?lestSink(1,lw):1));
    if(mv&&Math.random()<dt*2)ring(o.lx,o.lz,.4)}}
const bkL=o=>L[o.lure];
const bkPas=(o,l)=>{const v=o.sp,art=l.m!=='flotteur'&&l.m!=='fond';return (v>6?0:art?v<.6?.04:v<4?.14:.06:v<.6?.12:v<2.6?.09:.03)*(rodType(byId(RODS,o.rod))==='trolling'?1.15:1)};
/* ---- s'accroupir ---- */
function bkCrouch(){if(!nrFoot()){toast("Debout sur la terre ferme seulement.",1200);return}if(FS.st==='fight')return;NR.cr=NR.cr?0:1;sfx('step')}
function bkHint(){const E=(touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyE'));
  if(S.boat){const f=ST.list.some(o=>o.b!==undefined&&o.fish);if(f)return E+' pour prendre la canne, ça mord !';if(bkHelm())return E+' pour reprendre la barre';if(BK.on)return(touch?'Allure':PAD.on?PAD.hint('veh'):kl('KeyT'))+' : allure du bateau. '+(touch?'Quai':PAD.on?PAD.hint('boat'):kl('KeyB'))+' : débarquer si la rive est proche.'+(ST.list.some(o=>o.b!==undefined)?' '+E+' : reprendre la canne.':'');if(PAD.on&&FS.st==='idle')return PAD.hint('veh')+' : allure de traîne, '+PAD.hint('helm')+' : canne au porte-canne, '+(ST.list.some(o=>o.b!==undefined)&&!bkCan(S.boat)?E+' : reprendre la canne, ':'')+PAD.hint('boat')+' : débarquer';
    if(FS.st==='idle'&&!PAD.on&&!touch)return`Tiens le clic pour lancer. ${kl('KeyT')} : allure de traîne${BK.cru?' ('+nf(BK.cru*3.6,0)+' km/h)':''}, ${kl('KeyO')} : canne au porte-canne${bkCan(S.boat)?', '+kl('KeyE')+' : marcher à bord':ST.list.some(o=>o.b!==undefined)?', '+kl('KeyE')+' : reprendre la canne':''}, ${kl('KeyB')} : débarquer`}
  else if(G.ride&&!S.riding){const m=bkMast();if(m&&bkCan(m.id)&&!BK.on)return E+' pour marcher à bord. '+kl('KeyB')+' pour débarquer.'}
  else if(bkNear()&&!near()&&!SPOT.at()&&!stNear())return(touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyB'))+' pour monter à bord';return null}
function bkUse(){const m=bkMast();if(!m)return false;if(m.me&&ST.list.some(o=>o.b!==undefined&&o.fish)&&FS.st==='idle')return stTake();if(m.me&&FS.st==='idle'&&modOne('use'))return true;if(bkHelm()){bkSet(0);pl.yaw=bt.h;toast('À la barre',900);return true}
  if(BK.on){if(!m.me){bkSet(0);return true}return stTake()}if(bkCan(m.id)&&FS.st==='idle'){bkSet(1);toast(m.me?'Tu quittes la barre. Reviens-y et fais '+kl('KeyE')+' pour la reprendre.':'Promène-toi à bord.',2200);return true}return m.me?stTake():false}
MOD({id:'bord',tick(dt){if(!S.boat&&!G.ride)BK.on=0;if(!S.boat)BK.cru=0;bkTroll(dt)},leave(){BK.on=0;BK.cru=0},hint:bkHint});
