/* ============ PLACES À QUAI ET COLLISIONS ENTRE BATEAUX ============
   Chaque bateau reçoit une place libre près du quai, selon ses vraies dimensions : eau assez profonde, rien dessous, rien dessus. */
const qaD={};let qaS=null,qaT=0,qaC=0,qaB=['',0],qaBruit=0,qaG=null,qaO=null;
function qaDim(id){ // boîte du modèle entier (t) et de la coque jusqu'à 2,5 m (c) : [x min, x max, z min, z max]
  if(qaD[id])return qaD[id];const t=[-.5,.5,-1,1],c=[-.4,.4,-.8,.8];try{const m=boatMesh(id),p=new V3();m.updateMatrixWorld(true);
    m.traverse(o=>{const P=o.isMesh&&o.geometry.attributes.position;if(!P)return;for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);for(const b of p.y<2.5&&p.y>-1?[t,c]:[t]){b[0]=Math.min(b[0],p.x);b[1]=Math.max(b[1],p.x);b[2]=Math.min(b[2],p.z);b[3]=Math.max(b[3],p.z)}}});m.traverse(o=>o.geometry&&o.geometry.dispose())}catch(e){}
  return qaD[id]={t,c}}
const qaBox=(b,x,z,h)=>{const c=Math.cos(h),s=Math.sin(h),a=(b[0]+b[1])/2,d=(b[2]+b[3])/2;return{x:x+a*c+d*s,z:z-a*s+d*c,c,s,w:(b[1]-b[0])/2,l:(b[3]-b[2])/2}};
function qaSep(A,B,m=0){ // null si les deux boîtes sont à plus de m ; sinon la plus courte poussée qui écarte A de B
  const X=A.x-B.x,Z=A.z-B.z;if(Math.hypot(X,Z)>Math.hypot(A.w,A.l)+Math.hypot(B.w,B.l)+m)return null;let b=null;
  for(const[u,v]of[[A.c,-A.s],[A.s,A.c],[B.c,-B.s],[B.s,B.c]]){const r=q=>q.w*Math.abs(u*q.c-v*q.s)+q.l*Math.abs(u*q.s+v*q.c),d=X*u+Z*v,p=r(A)+r(B)+m-Math.abs(d);if(p<=0)return null;if(!b||p<b.p){const k=d<0?-1:1;b={p,x:u*k,z:v*k}}}return b}
/* décor au ras de l'eau autour des quais (barques, bouées, pilotis, rochers), relevé une fois par carte sur les vrais modèles */
const qaCell=(x,z)=>Math.round(x/.8)*8192+Math.round(z/.8);
function qaDecor(){
  if(qaG===w_grp&&qaO)return qaO;qaG=w_grp;const O=qaO=new Set(),R=105,D=W.docks,near=(x,z,r)=>{for(const d of D)if(Math.abs(x-d.ex)<R+r&&Math.abs(z-d.ez)<R+r)return true;return false},c=new V3(),M=new THREE.Matrix4(),put=(x,z)=>{for(const d of D)if(onDock(d,x,z,.7))return;O.add(qaCell(x,z))};
  const scan=(P,I,e)=>{const N=I?I.count:P.count,v=[0,0,0,0,0,0,0,0,0];for(let t=0;t<N;t+=3){for(let k=0;k<3;k++){const i=I?I.getX(t+k):t+k,x=P.getX(i),y=P.getY(i),z=P.getZ(i);v[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12];v[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];v[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];if(!k&&!near(v[0],v[2],0))break;if(k<2)continue;
      const hi=Math.max(v[1],v[4],v[7]),lo=Math.min(v[1],v[4],v[7]);if(hi<-.3||lo>7||hi-lo<.12&&hi<.25)continue; // fond, ciel, nappe d'eau et feuilles à plat
      const n=Math.min(70,Math.max(1,Math.ceil(Math.max(Math.hypot(v[3]-v[0],v[5]-v[2]),Math.hypot(v[6]-v[0],v[8]-v[2]),Math.hypot(v[6]-v[3],v[8]-v[5]))/.7)));for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const f=a/n,g=b/n,y=v[1]+(v[4]-v[1])*f+(v[7]-v[1])*g;if(y>-.3&&y<7)put(v[0]+(v[3]-v[0])*f+(v[6]-v[0])*g,v[2]+(v[5]-v[2])*f+(v[8]-v[2])*g)}}}};
  w_grp.updateMatrixWorld(true);w_grp.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry.attributes.position)return;for(let p=o;p&&p!==w_grp;p=p.parent)if(p.userData.keep)return;const g=o.geometry,P=g.attributes.position;
    if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);const e=M.elements;if(near(e[12],e[14],0)&&height(e[12],e[14])<.1)scan(P,g.index,e)}return}
    if(!g.boundingSphere)g.computeBoundingSphere();c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(near(c.x,c.z,g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()))scan(P,g.index,o.matrixWorld.elements)});
  return O}
let qaHm=null,qaHk=null;const qaH=(x,z)=>{if(qaHk!==w_grp){qaHk=w_grp;qaHm=new Map()}const k=qaCell(x,z);let h=qaHm.get(k);if(h===undefined)qaHm.set(k,h=height(Math.round(x/.8)*.8,Math.round(z/.8)*.8));return h}; // profondeur mémorisée
/* les autres bateaux de la carte, là où on les voit */
function qaAutres(sauf){const l=[];for(const[id,q]of NET.peers){if(id===sauf||q.s.p!==S.place)continue;const b=q.s.b,p=!b&&q.s.pb,e=b?(q.pose&&q.pose.e&&q.pose.e[0]===b[0]?q.pose.e:b):p?q.qo?[p[0],q.qo[0],q.qo[1],p[3],0]:p:null;if(e)l.push({id,q,e,p:!!p,r:q.s.r})}return l}
const qaMarge=(a,b)=>byId(BOATS,a).big||byId(BOATS,b).big?1.6:.9;
function qaLibre(id,x,z,h,A,strict){ // la coque entière tient-elle ici ?
  const b=byId(BOATS,id),D=qaDim(id).t,B=qaBox(D,x,z,h),sn=Math.sin(h),cs=Math.cos(h),bow=b.big?5:1.6;
  if(Math.hypot(x,z)>W.limB-6||qaH(x,z)>-b.dr-.15)return false;
  for(const k of[-bow,bow])if(qaH(x+sn*k,z+cs*k)>-b.dr*.75)return false;
  for(const o of A)if(qaSep(B,o.B||(o.B=qaBox(qaDim(o.e[0]).t,o.e[1],o.e[2],o.e[3])),qaMarge(id,o.e[0])))return false;
  for(const d of W.docks)if(qaSep(B,{x:d.x+d.dx*(d.len-2)/2,z:d.z+d.dz*(d.len-2)/2,c:d.dz,s:d.dx,w:d.w/2,l:d.len/2+1},.3))return false;
  const O=qaDecor(),nx=Math.ceil((D[1]-D[0])/.75),nz=Math.ceil((D[3]-D[2])/.75);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const u=D[0]+(D[1]-D[0])*i/nx,v=D[2]+(D[3]-D[2])*j/nz,X=x+u*cs+v*sn,Z=z-u*sn+v*cs;if(O.has(qaCell(X,Z)))return false;if((i===0||i===nx||j===0||j===nz)&&(j%2===0||j===nz)&&(qaH(X,Z)>-Math.max(.35,b.dr*.45)||solid(X,Z,.4)))return false}
  if(strict)for(let k=2;k<=16;k+=2){const v=D[2]-k;if(qaH(x+v*sn,z+v*cs)>-b.dr*.85)return false;for(const u of[D[0]*.8,0,D[1]*.8])if(O.has(qaCell(x+u*cs+v*sn,z-u*sn+v*cs)))return false}
  return true}
function qaPlace(id,d,A){ // la place libre la plus proche du bout du quai : le long du quai d'abord, puis de plus en plus loin sur les côtés
  const D=qaDim(id).t,h=Math.atan2(-d.dx,-d.dz),hw=Math.max(-D[0],D[1]),big=byId(BOATS,id).big,L=[];
  for(let j=0;j<75;j++)for(let u=Math.max(2,d.len-(big?14:7));u<d.len+75;u+=1.5)for(const s of[1,-1]){const o=d.w/2+(big?.9:.55)+hw+j,st=Math.max(0,u-D[3]-d.len),q=Math.max(0,d.len-(u-D[2]));L.push([Math.hypot(o-hw,st*1.15)+j*.12+q*.8+(s<0?.4:0)+(big?0:Math.abs(u-d.len+2.5)*.05),d.x+d.dx*u-d.dz*s*o,d.z+d.dz*u+d.dx*s*o])}
  const eau=(x,z)=>{const n=Math.ceil(Math.hypot(x-d.ex,z-d.ez)/2.5);for(let i=1;i<n;i++)if(qaH(d.ex+(x-d.ex)*i/n,d.ez+(z-d.ez)*i/n)>-.15)return false;return true},dr=byId(BOATS,id).dr+.15; // pas de l'autre bord d'une île
  const av=b=>[b[0],b[1],b[2]-8,b[3]],sort=(x,z)=>{const m=qaBox(D,x,z,h),M=qaBox(av(D),x,z,h);return!A.some(o=>{const t=qaDim(o.e[0]).t;return qaSep(M,qaBox(t,o.e[1],o.e[2],o.e[3]))||o.p&&qaSep(m,qaBox(av(t),o.e[1],o.e[2],o.e[3]))})}; // personne devant ma proue, et je ne bouche la sortie de personne
  L.sort((a,b)=>a[0]-b[0]);let P=null,pc=0;for(const[c,x,z]of L){if(P&&c>pc+10)break;if(qaH(x,z)>-dr||!eau(x,z)||!qaLibre(id,x,z,h,A,0))continue;if(qaLibre(id,x,z,h,[],1)&&sort(x,z))return[x,z,h];if(!P){P=[x,z,h];pc=c}} // on préfère une sortie dégagée devant la proue
  if(P)return P;
  for(const w of[1,0])for(let r=5;r<(w?90:240);r+=r<60?3:6)for(let i=0,n=Math.ceil(r*.5)+8;i<n;i++){const a=i/n*6.2832,x=d.ex+Math.cos(a)*r,z=d.ez+Math.sin(a)*r;if(qaH(x,z)<-dr&&(!w||eau(x,z)))for(let e=0;e<8;e++)if(qaLibre(id,x,z,h+e*.7854,A,0))return[x,z,h+e*.7854]} // anse trop petite : au mouillage, dans n'importe quel sens
  return null}
function qaMoor(id,d){ // appelé par moor() ; faux si rien ne convient (l'ancien calcul prend le relais)
  if(!d)return false;const A=qaAutres(),o=qaS;let p=o&&o.g===w_grp&&o.id===id&&o.i===d.i&&qaLibre(id,o.x,o.z,o.h,A,0)?[o.x,o.z,o.h]:null;
  p=p||qaPlace(id,d,A);if(!p){qaS=null;return false}[bt.x,bt.z,bt.h]=p;qaS={g:w_grp,id,i:d.i,x:p[0],z:p[1],h:p[2],c:0};return true}
const qaAmarre=()=>!!(qaS&&!S.boat&&bt.g&&qaS.g===w_grp&&bt.id===qaS.id&&bt.x===qaS.x&&bt.z===qaS.z);
// depuis son quai, on embarque même si la place est un peu plus loin
const qaProche=()=>qaAmarre()&&W.docks[qaS.i]&&onDock(W.docks[qaS.i],pl.x,pl.z,1)&&!NET.nearBoat(pl.x,pl.z);
/* bateaux garés d'amis encore superposés (vieille version, onglet endormi) : on les montre côte à côte */
function qaMontre(q,a,t){const k=a.slice(0,4).join();if(q.qk!==k){q.qk=k;q.qt=t;q.qo=null}
  if(!q.qo&&t-q.qt>5&&t-(q.qc||0)>1.5){q.qc=t;const A=qaAutres(q.id).filter(o=>o.p&&o.id<q.id),me=bt.g&&bt.id&&!S.boat?[{e:[bt.id,bt.x,bt.z,bt.h]}]:[],B=qaBox(qaDim(a[0]).c,a[1],a[2],a[3]);
    if([...A,...me].some(o=>qaSep(B,qaBox(qaDim(o.e[0]).c,o.e[1],o.e[2],o.e[3])))){const T=[...qaAutres(q.id),...me];l:for(let r=2;r<45;r+=1.5)for(let i=0;i<16;i++){const x=a[1]+Math.cos(i*.3927)*r,z=a[2]+Math.sin(i*.3927)*r;if(qaLibre(a[0],x,z,a[3],T,0)){q.qo=[x,z];break l}}}}
  return q.qo||[a[1],a[2]]}
function qaChoc(dt){ // les coques se repoussent doucement, chacun ne déplace que son bateau
  const b=boat(),D=qaDim(S.boat).c;let hit=0;
  for(const o of qaAutres()){if(o.r===NET.me)continue;const loin=Math.hypot(o.e[1]-bt.x,o.e[2]-bt.z);if(loin>70||clock<qaB[1]&&loin<3)continue;
    const n=qaSep(qaBox(D,bt.x,bt.z,bt.h),qaBox(qaDim(o.e[0]).c,o.e[1],o.e[2],o.e[3]),.12);if(!n)continue;
    const into=(Math.sin(bt.h)*n.x+Math.cos(bt.h)*n.z)*bt.v,k=Math.min(n.p,dt*(Math.max(0,into)+Math.min(3,.4+n.p*3))),x=bt.x+n.x*k,z=bt.z+n.z*k; // into > 0 : on fonce dedans
    if(into>0){if(into>1.5&&clock>qaBruit){qaBruit=clock+1.2;sfx('plop');toast('Attention au bateau !',1200);PAD.rumble?.(.4,.3,150)}bt.v*=Math.exp(-dt*7*Math.min(1,into/Math.max(.1,Math.abs(bt.v))));BK.cru=0}
    if(height(x,z)<-b.dr*.8&&!W.docks.some(d=>onDock(d,x,z,.3))){bt.x=x;bt.z=z}hit=1}
  return hit}
MOD({id:'quai',tick(dt){
  if(qaB[0]!==(S.boat||''))qaB=[S.boat||'',clock+4]; // passage de barre : l'ancien pilote publie encore son bateau un instant
  if(S.boat){if(bt.g)qaChoc(dt);return}
  if((qaT-=dt)>0)return;qaT=.5;if(w_ice||!qaAmarre())return;
  const B=qaBox(qaDim(bt.id).c,bt.x,bt.z,bt.h),A=qaAutres(),o=A.find(o=>Math.abs(o.e[4]||0)<.3&&qaSep(B,qaBox(qaDim(o.e[0]).c,o.e[1],o.e[2],o.e[3]),.3));
  if(!o){qaS.c=0;return}qaS.c+=.5; // arrivés en même temps à la même place : le dernier entré dans le salon se tasse, l'autre attend
  if(NET.me>o.id||qaS.c>3){const p=qaPlace(bt.id,W.docks[qaS.i]||theDock(),A);if(p){[bt.x,bt.z,bt.h]=p;Object.assign(qaS,{x:p[0],z:p[1],h:p[2],c:0})}}}});
