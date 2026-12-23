/* ============ PERSONNAGES, BOUTIQUE, ÉTAL ============ */
// Corps : « Ultimate Modular Men / Women » de Quaternius (CC0 1.0), convertis dans people_data.js. Poses et accessoires faits ici.
const PP_CREDITS=['Personnages : Quaternius (quaternius.com), Ultimate Modular Men et Women Packs, licence CC0 1.0'];
const ppV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),ppCl=(v,a,b)=>v<a?a:v>b?b:v,ppMix=(a,b,t)=>a+(b-a)*t;
const ppSkin=['#e9b48f','#c98a62','#8c5a3b','#f0c3a2'];
// base = corps, c = couleurs par matériau d'origine, hide = matériaux retirés, x = accessoires
const PP_LOOK={
  marcel:{b:'menWorker',top:['Worker_Yellow',1.6],c:{Worker_Yellow:'#f4f1e8',Worker_Vest:'#f4f1e8',LightBrown:'#2d5f8e',Skin:'#dfa07c',Black:'#23303a',Grey:'#3a4650',Eyebrows:'#8f8a82',Eye:'#2a1a10',Moustache:'#a39c92',Brown2:'#41362c',Brown:'#5a4636'},x:['casquette','tablier','moustache'],fat:1.13},
  josee:{b:'womenAdventurer',c:{Green:'#38596b',LightGreen:'#b8322f',Gold:'#e0a83a',Skin:'#edb894',White:'#f4f1e8',Brown_02:'#7a5230',Brown2:'#4b3a2c',Hair_Brown:'#8a3f1d',Brown:'#33231a'},x:['tuque']},
  gardien:{b:'menFarmer',c:{LightBlue:'#4a6b52',Brown:'#6d4a2c',Skin:'#c98a62',Beige:'#d8c79c',Brown2:'#4a3524',Eyebrows:'#3a2a20',Red:'#b8322f',Eye:'#20140c'},x:[]},
  0:{b:'menCasual',c:{Purple:'#c8322f',Skin:'#e9b48f',White:'#f1efe8',Eyebrows:'#5a3a22',Eye:'#2a1a10',Hair:'#6b4122',LightBlue:'#35506b'},x:['gilet','casquette'],cap:'#1f4f63'},
  1:{b:'womenCasual',c:{White:'#f0b53a',Skin:'#8c5a3b',Grey:'#2f3d46',Hair_Blond:'#2a1b14',Hair_Brown:'#1d120d',Brown:'#22150f',Orange:'#1f7a78'},x:[]},
  2:{b:'menAdventurer',c:{Green:'#4d6240',LightGreen:'#74895a',Skin:'#c98a62',Black:'#22272a',Grey:'#4b5358',Eyebrows:'#1d140e',Eye:'#1d140e',Hair:'#21160f',Brown2:'#4c3826',Brown:'#7a5936',Gold:'#d9a531'},x:[]},
  3:{b:'womenWorker',c:{Skin:'#f0c3a2',Worker_Vest:'#e4572e',Worker_Yellow:'#f4f1e8',White:'#dfe6e4',Black:'#26323a',DarkBrown:'#3a2418',Brown:'#4a2c1a',Brown_02:'#6d5138',Brown2:'#453426'},x:[]},
  4:{b:'menBeach',c:{LightBrown:'#1f7a8c',Skin:'#d49a70',Red_Dark:'#f2c230',Eyebrows:'#7a5a30',Eye:'#2a1a10',Hair:'#c99a4a',Earrings:'#e0b040',White:'#f4f1e8'},x:['paille']},
  5:{b:'womenAdventurer',c:{Green:'#6a3d7a',LightGreen:'#9a63ad',Gold:'#e0c23a',Skin:'#c98a62',White:'#efe9dd',Brown_02:'#5c4630',Brown2:'#3b2f26',Hair_Brown:'#17100c',Brown:'#17100c'},x:[]},
  6:{b:'menFarmer',c:{LightBlue:'#3d5f8f',Brown:'#8a6a3c',Skin:'#e9b48f',Beige:'#e9dcb4',Brown2:'#5a4028',Eyebrows:'#8a5a2c',Red:'#e07a2a',Eye:'#20140c'},x:[]},
  7:{b:'menCasual2',c:{LightBrown:'#e8c22e',Skin:'#8c5a3b',White:'#2b3a44',Red_Dark:'#e8c22e',Skin_Darker:'#7a4c30',Eyebrows:'#120c08',Eye:'#120c08',Hair:'#120c08',LightBlue:'#2b3a44'},x:['tuque'],cap:'#c8322f'}};
const ppB64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},ppGeo={};
const ppHave=()=>!!self.PEOPLE_DATA;
const peopleReady=Promise.resolve(ppHave());
function ppBody(look){ // géométrie colorée, en cache par tenue
  const o=PP_LOOK[look],D=self.PEOPLE_DATA[o.b];if(ppGeo[look])return ppGeo[look];
  const q=ppB64(D.p,Int16Array),n=ppB64(D.n,Int8Array),m=ppB64(D.c,Uint8Array),N=m.length,p=new Float32Array(N*3),c=new Float32Array(N*3),pal=D.m.map(k=>new THREE.Color(o.c[k]||'#888888'));
  for(let i=0;i<N*3;i++)p[i]=q[i]/32767*2.5;
  const lo=1.05;for(let i=0;i<N;i++){const y=p[i*3+1],k=pal[m[i]],a=.86+.16*Math.min(1,y/lo);c[i*3]=k.r*a;c[i*3+1]=k.g*a;c[i*3+2]=k.b*a;
    if(o.fat&&y>.8&&y<1.5&&Math.abs(p[i*3])<.28){const f=1+(o.fat-1)*Math.sin((y-.8)/.7*Math.PI);p[i*3]*=f;p[i*3+2]=p[i*3+2]*f+(p[i*3+2]>.02?.05*(f-1)/(o.fat-1):0)}}
  let ix=ppB64(D.i,Uint16Array);if(o.top){const h=D.m.indexOf(o.top[0]),r=[];for(let i=0;i<ix.length;i+=3)if(!(m[ix[i]]===h&&p[ix[i]*3+1]>o.top[1]))r.push(ix[i],ix[i+1],ix[i+2]);ix=new Uint16Array(r)}if(o.hide){const h=o.hide.map(k=>D.m.indexOf(k)),r=[];for(let i=0;i<ix.length;i+=3)if(!h.includes(m[ix[i]]))r.push(ix[i],ix[i+1],ix[i+2]);ix=new Uint16Array(r)}
  const g=new THREE.BufferGeometry(),A=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));
  A('position',p,3);A('normal',n,3,true);A('color',c,3);A('skinIndex',ppB64(D.s,Uint8Array),4);A('skinWeight',ppB64(D.w,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(ix,1));
  return ppGeo[look]=g}
const ppMatC={};const ppMat=(c,s=THREE.FrontSide)=>ppMatC[c+s]||(ppMatC[c+s]=new THREE.MeshLambertMaterial({color:c,side:s}));
let ppBM;
/* ---- squelette : toutes les rotations de repos sont nulles, on oriente chaque os vers une direction ---- */
const ppQ=new THREE.Quaternion(),ppQ2=new THREE.Quaternion(),ppA=ppV(),ppB=ppV(),ppC=ppV(),ppD=ppV(),ppE2=new THREE.Euler();
function ppRig(look){
  const o=PP_LOOK[look],D=self.PEOPLE_DATA[o.b],G=new THREE.Group(),inn=new THREE.Group();inn.rotation.y=Math.PI;G.add(inn);
  const bones=D.b.map(b=>{const k=new THREE.Bone();k.name=b[0];return k}),B={},R={},inv=[];
  D.b.forEach((b,i)=>{const p=ppV(b[2],b[3],b[4]);B[b[0]]=bones[i];R[b[0]]=p;const q=b[1]>=0?D.b[b[1]]:null;bones[i].position.set(b[2]-(q?q[2]:0),b[3]-(q?q[3]:0),b[4]-(q?q[4]:0));if(q)bones[b[1]].add(bones[i]);inv.push(new THREE.Matrix4().makeTranslation(-b[2],-b[3],-b[4]))});
  const m=new THREE.SkinnedMesh(ppBody(look),ppBM||(ppBM=new THREE.MeshLambertMaterial({vertexColors:true})));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  D.b.forEach((b,i)=>{if(b[1]<0)inn.add(bones[i])});inn.add(m);m.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
  const att=(bn,geo,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const e=new THREE.Mesh(geo,mat),r=R[bn];e.position.set(x-r.x,y-r.y,z-r.z);e.rotation.set(rx,ry,rz);e.scale.set(sx,sy,sz);e.castShadow=true;B[bn].add(e);return e};
  return{G,inn,B,R,o,att,D}}
const ppIn={L:1,R:-1};
function ppApply(r,P,yaw,pit){
  const {B,R}=r,hip=B.Hips,q0=new THREE.Quaternion().setFromEuler(ppE2.set(P[1],P[2],0,'YXZ'));
  hip.position.copy(R.Hips);if(hip.parent.isBone)hip.position.sub(R[hip.parent.name]);hip.position.y+=P[0];hip.position.z+=P[3];
  hip.quaternion.setFromEuler(ppE2.set(P[1]*.35,P[2]*.4,P[17],'YXZ'));
  const sp=['Abdomen','Torso','Chest'];for(const b of sp)B[b].quaternion.setFromEuler(ppE2.set(P[1]*.22,P[2]*.2,-P[17]/3,'YXZ'));
  B.Neck.quaternion.setFromEuler(ppE2.set((pit-P[1])*.4,yaw*.4,0,'YXZ'));B.Head.quaternion.setFromEuler(ppE2.set((pit-P[1])*.6,yaw*.6,0,'YXZ'));
  hip.parent.updateWorldMatrix(false,false);r.inn.updateWorldMatrix(true,true);
  const iw=ppIW.copy(r.inn.matrixWorld).invert(),sc=1;
  const pos=(b,o)=>o.setFromMatrixPosition(B[b].matrixWorld).applyMatrix4(iw),mq=(b,q)=>{q.identity();let k=B[b];while(k&&k.isBone){q.premultiply(k.quaternion);k=k.parent}return q};
  const limb=(a,b,c,tx,ty,tz,px,py,pz)=>{ // IK à deux os
    const s=pos(a,ppA),l1=R[a].distanceTo(R[b]),l2=R[b].distanceTo(R[c]),d=ppB.set(tx,ty,tz).sub(s);let L=d.length();const m=(l1+l2)*.995;if(L>m){d.multiplyScalar(m/L);L=m}
    const u=ppC.copy(d).divideScalar(L||1),k=(l1*l1-l2*l2+L*L)/(2*L||1),h=Math.sqrt(Math.max(0,l1*l1-k*k)),pl=ppD.set(px,py,pz);pl.addScaledVector(u,-pl.dot(u)).normalize();
    const d1=ppV().copy(u).multiplyScalar(k).addScaledVector(pl,h),d2=d.clone().sub(d1);
    const aim=(bo,ch,dir)=>{const q=new THREE.Quaternion().setFromUnitVectors(ppV().subVectors(R[ch],R[bo]).normalize(),dir.normalize());const pq=mq(B[bo].parent.name,ppQ2).invert();B[bo].quaternion.copy(pq.multiply(q))};
    aim(a,b,d1);aim(b,c,d2)};
  for(const s of['L','R']){const g=ppIn[s],i=s==='L'?4:7,j=s==='L'?10:13,sh=R['UpperArm.'+s].y;
    limb('UpperArm.'+s,'LowerArm.'+s,'Hand.'+s,P[i]*g,P[i+1]+sh+P[0],P[i+2]+P[3],g*(.55),-.6,-.7);
    limb('UpperLeg.'+s,'LowerLeg.'+s,'Foot.'+s,P[j]*g,P[j+1]+R['Foot.'+s].y,P[j+2]+R['Foot.'+s].z,g*.12,.1,1);
    {const pq=mq('LowerLeg.'+s,ppQ2).invert();B['Foot.'+s].quaternion.copy(pq).multiply(ppQ.setFromEuler(ppE2.set(P[j+1]*1.6,g*.12,0)))}
    const f=P[16];for(const n of['Index','Middle','Ring','Pinky'])for(const e of[1,2,3,4]){const k=B[n+e+'.'+s];if(k)k.quaternion.setFromAxisAngle(ppA.set(0,0,1),-g*f*.95)}
  }}
const ppIW=new THREE.Matrix4();
// P : 0 hanche y, 1 inclinaison, 2 torsion, 3 hanche z, 4-6 main G, 7-9 main D (relatives aux épaules), 10-12 pied G, 13-15 pied D, 16 doigts, 17 roulis
const PP_POSE={}; // poses ajoutées par les modules : nom -> (t,T) => tableau P
function ppPose(n,t,T){if(Object.hasOwn(PP_POSE,n))return PP_POSE[n](t,T);const s=Math.sin,b=s(t*1.7);
  switch(n){/*NR:poses*/
    case'accroupi':case'accroupi2':{const m=n==='accroupi2'?s(t*7.5):0;return[-.4+Math.abs(m)*.02,.62,m*.1,-.1,.2,-.38,.3+m*.06,.2,-.38,.3-m*.06,.14,Math.max(0,m)*.07,.16+m*.1,.13,Math.max(0,-m)*.07,-.14-m*.1,.6,0]}
    case'toux':return[-.05,.42+s(t*11)*.07,s(t*5)*.14,0,.07,-.02+s(t*11)*.02,.2,.07,-.03+s(t*11)*.02,.21,.15,0,.05,.14,0,-.07,.8,0];
    case'lampe':case'lampe2':{const r=n==='lampe2',w=t*(r?10.5:6.6),a=r?.38:.24,c=Math.cos(w),q=s(w);return[-.03+Math.abs(c)*.025,r?.2:.05,q*.1,0,.27,-.45,-q*.22,.17,-.2,.34,.1,Math.max(0,c)*(r?.22:.11),q*a,.1,Math.max(0,-c)*(r?.22:.11),-q*a,.75,0]}
    case'walk':case'run':{const r=n==='run',w=t*(r?11:7.2),a=r?.42:.27,h=r?.24:.11,c=Math.cos(w),q=s(w);
      return[-.03+Math.abs(c)*(r?.05:.025),r?.24:.05,q*.16,0,.27,r?-.3:-.5,-q*(r?.36:.24)+(r?.1:.04),.27,r?-.3:-.5,q*(r?.36:.24)+(r?.1:.04),.1,Math.max(0,c)*h,q*a,.1,Math.max(0,-c)*h,-q*a,r?.9:.5,0]}
    case'sit':return[-.44,.04+b*.01,0,-.05,.19,-.42,.3,.19,-.42,.3,.13,0,.46,.13,0,.46,.35,0];
    case'drive':return[-.44,.08+b*.008,0,-.05,.2,-.2+s(t*9)*.004,.44,.2,-.2+s(t*9+1)*.004,.44,.15,0,.42,.15,0,.42,.95,0];
    case'cast':{const u=ppCl(T/.95,0,1),k=u<.45?u/.45:1-(u-.45)/.2;const e=ppCl(k,0,1);return[0,-.1*e+(u>.45?.12*(1-u):0),-.35*e,0,.14,-.2+.15*e,.36-.1*e,.16,-.22+.55*e,.4-.52*e,.12,0,.16,.12,0,-.12,1,0]}
    case'reel':{const w=t*9;return[-.01,.03+b*.01,-.12,0,.1+s(w)*.045,-.33+Math.cos(w)*.045,.3,.06,-.24,.38,.12,0,.12,.12,0,-.08,1,0]}
    case'cheer':{const j=Math.abs(s(t*6));return[j*.09-.03,-.06,s(t*3)*.12,0,.3,.42+j*.08,.1,.3,.42+j*.08,.1,.13,j*.1,0,.13,j*.1,0,1,0]}
    case'wave':return[0,.03,0,0,.26,-.5+b*.006,.05,.34+s(t*9)*.11,.3,.17,.1,0,.03,.1,0,-.02,0,0];
    case'comptoir':return[0,.1+b*.012,s(t*.4)*.06,0,.3,-.4,.4,.3,-.4,.4,.13,0,0,.13,0,0,.1,0];
    case'hanches':return[0,.0+b*.01,s(t*.5)*.05,0,.29,-.43,.03,.24,-.5+b*.006,.06,.13,0,.02,.09,0,.03,.55,-.03];
    default:return[0,.02+b*.01,s(t*.45)*.05,0,.265,-.5+b*.006,.05,.265,-.5+b*.006,.05,.1,0,.03,.1,0,-.02,.45,0]}}
/* ---- accessoires ---- */
const ppCy=(a,b,h,s=20,o=false,t0=0,tl=Math.PI*2)=>new THREE.CylinderGeometry(a,b,h,s,1,o,t0,tl),ppBx=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
function ppDress(r,look){
  const o=r.o,has=k=>o.x.includes(k),hd=r.R.Head.y,z=.045,cap=o.cap||'#1d3a4c';
  if(has('casquette')){const m=ppMat(cap),y=hd+.165;
    r.att('Head',new THREE.SphereGeometry(.122,24,12,0,6.283,0,Math.PI*.5),m,0,y,z,-.06,0,0,1,.95,1.13);
    r.att('Head',ppCy(.123,.121,.035,24),ppMat('#f4f1e8'),0,y,z,-.06,0,0,1,1,1.13);
    const v=new THREE.Shape();v.absarc(0,0,.118,0,Math.PI,false);v.absellipse(0,0,.118,.02,Math.PI,0,true);
    r.att('Head',new THREE.ExtrudeGeometry(v,{depth:.012,bevelEnabled:false,curveSegments:16}),m,0,y-.012,z+.11,Math.PI/2+.16,0,0,1,.95,1);
    r.att('Head',new THREE.SphereGeometry(.014,8,6),ppMat('#f4f1e8'),0,y+.117,z)}
  if(has('tuque')){const m=ppMat(o.cap||'#1f5a63'),y=hd+.15;
    r.att('Head',new THREE.SphereGeometry(.127,24,14,0,6.283,0,Math.PI*.52),m,0,y,z-.012,-.18,0,0,1,1.12,1.12);
    r.att('Head',new THREE.TorusGeometry(.12,.021,10,28),ppMat('#f4f1e8'),0,y+.012,z-.012,Math.PI/2-.18,0,0,1,1.12,1.5);
    r.att('Head',new THREE.IcosahedronGeometry(.036,2),ppMat('#f4f1e8'),0,y+.165,z-.045)}
  if(has('paille')){const m=ppMat('#e2c77e',THREE.DoubleSide),y=hd+.232;
    r.att('Head',new THREE.LatheGeometry([[0,.12],[.07,.115],[.108,.085],[.122,0],[.17,-.012],[.235,.008]].map(p=>new THREE.Vector2(...p)),28),m,0,y,z,-.1,0,0,1,1,1.12);
    r.att('Head',ppCy(.121,.125,.03,24,true),ppMat('#b8322f'),0,y+.018,z,-.1,0,0,1,1,1.12)}
  if(has('moustache')){const m=ppMat('#b5aea3');for(const s of[1,-1])r.att('Head',new THREE.SphereGeometry(.03,14,10),m,s*.022,hd+.037,.17,.1,s*.5,-s*.42,1.05,.5,.55);
    for(const s of[1,-1])r.att('Head',new THREE.SphereGeometry(.03,10,8),m,s*.092,hd+.1,.045,0,0,0,.45,1.15,.9)}
  if(has('tablier')){const m=ppMat('#e9e3d3',THREE.DoubleSide),d=ppMat('#c9bfa8'),R='#b8322f';
    r.att('Chest',ppCy(.18,.225,.3,16,true,-.72,1.44),m,0,1.24,.055,0,0,0,1.02,1,1.12);
    r.att('Hips',ppCy(.24,.272,.62,18,true,-1.15,2.3),m,0,.79,.045,0,0,0,1,1,1.03);
    r.att('Hips',ppCy(.245,.245,.035,24,true),ppMat(R,THREE.DoubleSide),0,1.085,.05,0,0,0,1,1,1.03);
    r.att('Hips',ppCy(.262,.266,.17,12,true,-.42,.84),d,0,.86,.049,0,0,0,1,1,1.03);
    for(const s of[1,-1])r.att('Chest',ppBx(.028,.2,.012),ppMat(R),s*.1,1.46,.17,-.55,0,s*.12)}
  if(has('gilet')){const m=ppMat('#a88d58',THREE.DoubleSide),p=ppMat('#8f7646');
    r.att('Chest',ppCy(.185,.195,.42,20,true,.32,5.64),m,0,1.24,.05,0,0,0,1.1,1,.86);
    for(const s of[1,-1]){r.att('Chest',ppBx(.085,.075,.03),p,s*.115,1.31,.205,0,s*.35,0);r.att('Chest',ppBx(.095,.09,.035),p,s*.12,1.14,.21,0,s*.35,0)}}}
/* ---- secours sans people_data.js : mêmes os, corps en volumes simples ---- */
const PP_STD=[['Root',-1,0,0,0],['Hips',0,0,.898,.06],['Abdomen',1,0,1.0,.05],['Torso',2,0,1.12,.05],['Chest',3,0,1.28,.05],['Neck',4,0,1.515,.043],['Head',5,0,1.592,.043],
 ...['L','R'].flatMap((s,i)=>{const g=i?-1:1;return[['UpperArm.'+s,4,g*.18,1.436,.06],['LowerArm.'+s,7+i*6,g*.38,1.436,.06],['Hand.'+s,8+i*6,g*.568,1.436,.07],['UpperLeg.'+s,1,g*.1,.88,.06],['LowerLeg.'+s,10+i*6,g*.12,.46,.07],['Foot.'+s,11+i*6,g*.12,.06,.06]]})];
function ppFallback(look){
  const o=PP_LOOK[look],G=new THREE.Group(),inn=new THREE.Group();inn.rotation.y=Math.PI;G.add(inn);const B={},R={},bones=PP_STD.map(b=>{const k=new THREE.Bone();k.name=b[0];B[b[0]]=k;R[b[0]]=ppV(b[2],b[3],b[4]);return k});
  PP_STD.forEach((b,i)=>{const q=b[1]>=0?PP_STD[b[1]]:[0,0,0,0,0];bones[i].position.set(b[2]-q[2],b[3]-q[3],b[4]-q[4]);(b[1]>=0?bones[b[1]]:inn).add(bones[i])});
  const att=(bn,geo,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const e=new THREE.Mesh(geo,mat),r=R[bn];e.position.set(x-r.x,y-r.y,z-r.z);e.rotation.set(rx,ry,rz);e.scale.set(sx,sy,sz);e.castShadow=true;B[bn].add(e);return e};
  const c=Object.values(o.c),sk=ppMat(o.c.Skin),sh=ppMat(o.c.LightBrown||o.c.Purple||o.c.LightGreen||c[0]),pt=ppMat(o.c.LightBlue||o.c.Black||'#33475e'),hr=ppMat(o.c.Hair||o.c.Hair_Brown||'#5a3a22'),bk=ppMat('#2a201a'),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14);
  att('Chest',cap(.15,.18),sh,0,1.33,.05,0,0,0,1.15,1,.8);att('Hips',cap(.14,.12),sh,0,1.03,.05,0,0,0,1.1,1,.85);att('Head',new THREE.SphereGeometry(.115,22,16),sk,0,1.72,.055,0,0,0,.92,1.12,1);att('Neck',ppCy(.05,.06,.12),sk,0,1.55,.045);
  att('Head',new THREE.SphereGeometry(.119,22,12,0,6.283,0,1.5),hr,0,1.74,.045,-.25,0,0,.95,1.05,1.05);
  for(const s of['L','R']){const g=ppIn[s];att('Head',new THREE.SphereGeometry(.012,8,6),bk,g*.042,1.715,.158);att('UpperArm.'+s,cap(.05,.17),sh,g*.28,1.436,.06,0,0,1.571);att('LowerArm.'+s,cap(.04,.15),sk,g*.47,1.436,.065,0,0,1.571);att('Hand.'+s,new THREE.SphereGeometry(.045,10,8),sk,g*.62,1.436,.07,0,0,0,1.2,.6,.9);
    att('UpperLeg.'+s,cap(.075,.3),pt,g*.11,.67,.065);att('LowerLeg.'+s,cap(.06,.3),pt,g*.12,.27,.065);att('Foot.'+s,cap(.05,.14),bk,g*.12,.05,.12,1.571)}
  return{G,inn,B,R,o,att}}
function ppMake(look){let r;if(ppHave())try{r=ppRig(look)}catch(e){console.warn('Personnage simplifié',e)}r=r||ppFallback(look);ppDress(r,look);return r}

/* ---- animation ---- */
function ppAnim(r,def){
  const G=r.G,u=G.userData;let nm=def,t=Math.random()*9,T=0,yaw=0,pit=0,P=null;
  u.rig=r;u.play=n=>{if(n!==nm||n==='cast'){nm=n;T=0}};u.yaw=0;u.pitch=0;
  u.tick=(dt=.016)=>{dt=Math.min(dt,.1);t+=dt;T+=dt;if(nm==='cast'&&T>1.05){nm='reel';T=0}
    const q=ppPose(nm,nm==='walk'||nm==='run'||nm==='reel'?T+.0001:t,T);if(!P)P=q.slice();const k=1-Math.exp(-dt*(nm==='cast'?22:nm==='run'||nm==='walk'?18:9));for(let i=0;i<q.length;i++)P[i]+=(q[i]-P[i])*k;
    yaw+=(ppCl(u.yaw,-1.15,1.15)-yaw)*Math.min(1,dt*5);pit+=(ppCl(u.pitch,-.5,.5)-pit)*Math.min(1,dt*5);
    ppApply(r,P,yaw,pit)};
  u.tick(.05);return G}
const avatarMesh=look=>ppAnim(ppMake(Math.abs(look|0)%8),'idle');
const ppRest={marcel:'comptoir',josee:'hanches',gardien:'comptoir'};
function personMesh(who){
  const G=ppAnim(ppMake(who),ppRest[who]||'idle'),u=G.userData,base=u.tick;if(who==='josee')G.scale.setScalar(.93);
  let gr=0,said=false;const w=ppV();
  u.tick=(dt=.016,pp)=>{if(pp){G.updateWorldMatrix(true,false);w.set(pp.x,pp.y??1.6,pp.z);const y=w.y;G.worldToLocal(w);const d=Math.hypot(w.x,w.z),a=Math.atan2(-w.x,-w.z);
      if(d<16&&Math.abs(a)<1.9){u.yaw=a;u.pitch=ppCl(Math.atan2(1.65-w.y,Math.max(1,d)),-.35,.35)}else{u.yaw=Math.sin(performance.now()*.0004)*.5;u.pitch=0}
      if(d<8&&!said){said=true;gr=2.2}if(d>22)said=false}
    if(gr>0){gr-=dt;u.play('wave')}else u.play(ppRest[who]||'idle');base(dt)};
  return G}
/* ---- portrait ---- */
const ppImgC={};
function npcImg(who){
  if(ppImgC[who])return ppImgC[who];
  try{const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(400,400,false);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
    const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(17.5,1,.1,20),g=personMesh(who);g.scale.setScalar(1);s.add(g,new THREE.HemisphereLight('#eaf4ff','#8a7560',2.1));const k=new THREE.DirectionalLight('#fff0d8',2.9);k.position.set(-2,3.2,-4);const f=new THREE.DirectionalLight('#9fd0ff',1.3);f.position.set(3,2,2.5);s.add(k,f);
    g.userData.yaw=-.12;g.userData.pitch=.02;const P=ppPose(who==='marcel'?'comptoir':'hanches',1,1);for(let i=0;i<3;i++)ppApply(g.userData.rig,P,-.18,.02);g.rotation.y=.28;
    c.position.set(0,1.62,-3.05);c.lookAt(0,1.56,0);R.render(s,c);ppImgC[who]=R.domElement.toDataURL('image/png');R.dispose();R.forceContextLoss?.()}catch(e){return''}
  return ppImgC[who]}
/* ============ BOUTIQUE ET POISSONNERIE ============ */
// Façades vers +z, sol à y=0. Une seule géométrie fusionnée par bâtiment, plus enseignes, vitres et poissons.
const ppRnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function ppTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const ppBM2=(o={})=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
function ppMesh(par,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;par.add(m);return m}
const ppSignMat=(t,w,h,bg,fg)=>{const m=new THREE.MeshLambertMaterial({map:w_sign(t,w,h,bg,fg)});m.userData.own=1;return m};
const ppGlow=(c,i)=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:i});
function ppLamps(G,list){G.userData.lamps=list}
function ppLit(G,dt){const h=typeof S!=='undefined'&&S?S.hour:12,n=h<6.5||h>18.8?1:0;for(const m of G.userData.lamps||[])m.emissiveIntensity+=((n?m.userData.hi:m.userData.lo)-m.emissiveIntensity)*Math.min(1,(dt||.016)*2)}
function shopMesh(){
  const G=new THREE.Group(),L=[],r=ppRnd(77),A=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,k=1)=>L.push({g,c,m:w_M(x,y,z,rx,ry,rz,k)}),HP=Math.PI/2;
  const lg=['#9a6a3c','#8c5e34','#a5754a','#925f33'],end='#d3a873',W2=2.75,D2=2,F=.34; // demi-largeur, demi-profondeur, plancher
  const wood=c=>(v,k)=>{k.set(c).multiplyScalar(.84+.3*noise(v.x*5+v.y*2,v.z*5+v.y*9))};
  // plancher, pilotis, véranda
  A(w_box(5.9,.16,4.5),'#6f5236',0,F-.1,0);for(let i=0;i<14;i++)A(w_box(5.86,.05,.115),i%2?'#a8835a':'#9b764e',0,F,2.16+i*.122);A(w_box(5.9,.2,.07),'#5f4630',0,F-.12,3.86);
  for(const x of[-2.7,-.9,.9,2.7])for(const z of[-1.9,2.2,3.7])A(w_cyl(.1,.12,.5,9),'#74706a',x,.08,z);
  for(let i=0;i<2;i++)A(w_box(1.5,.07,.34),'#a8835a',0,.22-i*.13,4.02+i*.3),A(w_box(1.44,.13,.04),'#5f4630',0,.14-i*.13,3.9+i*.3);
  // murs en rondins, ouvertures : porte (x -.75..0.2), vitrine (x .75..2.35)
  const n=11,rr=.118;const seg=(a,b,y,z,c)=>{const l=b-a;A(w_cyl(rr,rr,l,10),wood(c),(a+b)/2,y,z,0,0,HP)};
  for(let i=0;i<n;i++){const y=F+.14+i*.222,c=lg[i%4],c2=lg[(i+2)%4];
    A(w_cyl(rr,rr,2*W2+.5,10),wood(c),0,y,-D2,0,0,HP);for(const x of[-W2,W2])A(w_cyl(rr,rr,2*D2+.5,10),wood(c2),x,y+.11,0,HP,0,0);
    if(y>F+2.15)seg(-W2-.25,W2+.25,y,D2,c);else{seg(-W2-.25,-1.05,y,D2,c);if(y<F+.85||y>F+1.95)seg(.1,W2+.25,y,D2,c);else{seg(.1,.62,y,D2,c);seg(2.4,W2+.25,y,D2,c)}}
    for(const x of[-W2-.255,W2+.255])for(const z of[-D2,D2])A(w_cyl(rr*.9,rr*.9,.012,12),end,x,y,z,0,0,HP);for(const x of[-W2,W2])for(const z of[-D2-.255,D2+.255])A(w_cyl(rr*.9,rr*.9,.012,12),end,x,y+.11,z,HP,0,0)}
  // pignons
  const top=F+.14+n*.222,ap=1.55;for(const z of[-D2+.02,D2-.02]){const s=new THREE.Shape([[-W2-.1,0],[W2+.1,0],[0,ap]].map(p=>new THREE.Vector2(...p)));A(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),(v,k)=>k.set(Math.floor((v.x+9)/.24)%2?'#8a5c34':'#99683d'),0,top-.08,z-.04)}
  // toit de tôle rouge, prolongé sur la véranda
  const rl=3.35,ang=Math.atan2(ap,W2+.1);for(const s of[1,-1]){const cx=s*rl*Math.cos(ang)/2,cy=top+ap+.02-rl*Math.sin(ang)/2;A(w_box(rl,.07,6.55),'#b3262b',cx,cy,.72,0,0,-s*ang);for(let i=0;i<16;i++)A(w_box(rl,.05,.045),'#8f1c21',cx+s*Math.sin(ang)*.05,cy+.05,-2.45+i*.424,0,0,-s*ang);A(w_box(.12,.05,6.6),'#f1ece0',s*rl*Math.cos(ang),top+ap+.02-rl*Math.sin(ang)-.02,.72,0,0,-s*ang)}
  A(w_box(.3,.09,6.6),'#8f1c21',0,top+ap+.07,.72);
  for(const s of[1,-1])A(w_box(rl,.22,.06),'#f1ece0',s*rl*Math.cos(ang)/2,top+ap-.05-rl*Math.sin(ang)/2,3.99,0,0,-s*ang);
  for(const x of[-2.7,-1.15,1.15,2.7])A(w_cyl(.075,.085,top-F+.12,10),wood('#a5754a'),x,(top+F)/2,3.72);A(w_box(5.75,.17,.15),wood('#8c5e34'),0,top-.02,3.72);
  // garde-corps
  for(const [a,b] of[[-2.7,-1.15],[1.15,2.7]]){A(w_box(b-a,.07,.09),'#b98a58',(a+b)/2,F+.92,3.72);A(w_box(b-a,.05,.05),'#b98a58',(a+b)/2,F+.16,3.72);for(let x=a+.17;x<b-.05;x+=.17)A(w_box(.035,.72,.035),'#d8b98a',x,F+.54,3.72)}
  for(const x of[-2.7,2.7]){A(w_box(.09,.07,1.6),'#b98a58',x,F+.92,2.95);for(let z=2.35;z<3.65;z+=.17)A(w_box(.035,.72,.035),'#d8b98a',x,F+.54,z)}
  // porte
  A(w_box(1.12,2.2,.1),'#e9e2d0',-.48,F+1.1,2.05);A(w_box(.94,2.08,.08),'#1f5a63',-.48,F+1.06,2.1);for(const y of[.45,1])A(w_box(.68,.38,.03),'#2f7480',-.48,F+y-.02,2.15);A(w_box(.05,.16,.05),'#d9a531',-.12,F+1,2.17);
  // vitrine et étagères garnies
  A(w_box(1.98,.1,.3),'#e9e2d0',1.51,F+.88,2.1);A(w_box(1.98,.09,.2),'#e9e2d0',1.51,F+2.0,2.08);for(const x of[.56,1.51,2.46])A(w_box(.075,1.15,.16),'#e9e2d0',x,F+1.44,2.08);
  A(w_box(1.9,1.2,.04),'#c79a63',1.51,F+1.43,1.45);for(const y of[.98,1.42])A(w_box(1.8,.035,.34),'#8a5c34',1.51,F+y,1.66);
  const pc=['#d3222f','#f2c230','#1f7a8c','#f4f1e8','#4f9a35','#e4572e'];for(let i=0;i<9;i++){const x=.72+i*.2;A(w_box(.13,.12+r()*.13,.1),pc[i%6],x,F+1.08,1.66);if(i%2)A(w_cyl(.055,.055,.16,12),pc[(i+3)%6],x,F+1.53,1.66);else A(w_sph(.07,12,8),pc[(i+2)%6],x,F+1.51,1.66)}
  // râtelier de cannes à gauche de la porte
  A(w_box(1.35,.09,.12),'#5f4630',-1.95,F+.32,2.24);A(w_box(1.35,.09,.08),'#5f4630',-1.95,F+1.5,2.2);['#2f7d4f','#1d5fa8','#b3202c','#d8792b','#20262b','#c79a2e'].forEach((c,i)=>{const x=-2.48+i*.21;A(w_cyl(.006,.013,2.05,6),c,x,F+1.36,2.27,-.03,0,0);A(w_cyl(.02,.022,.34,8),'#d0a673',x,F+.52,2.3,-.03);A(w_cyl(.045,.045,.05,12),'#8d979c',x,F+.62,2.36,0,0,HP)});
  // bouées, bouée de sauvetage, filet, casiers
  ['#d3222f','#f2c230','#1f7a8c','#f4f1e8','#e4572e'].forEach((c,i)=>{const x=1.35+i*.27,y=top-.38-(i%2)*.16;A(w_cyl(.006,.006,.4+(i%2)*.16,5),'#d9c9a0',x,y+.3,3.72);A(w_cyl(.075,.05,.26,12),c,x,y,3.72);A(w_cyl(.077,.073,.07,12),'#ffffff',x,y+.03,3.72)});
  A(new THREE.TorusGeometry(.26,.075,12,28),(v,k)=>k.set((Math.floor((Math.atan2(v.y,v.x)+6.6728)/(Math.PI/2)*2)%2)?'#f7f4ec':'#d3222f'),-1.93,F+2.0,2.22);
  // tonneau, banc, caisses, rames croisées, bac à fleurs, bois de chauffage
  A(w_cyl(.24,.24,.62,16),(v,k)=>k.set(Math.abs(Math.abs(v.y)-.2)<.035?'#4b5257':'#8a5c34'),2.3,F+.31,3.2);A(w_cyl(.2,.2,.02,16),'#6b8f9a',2.3,F+.6,3.2);
  A(w_box(1.15,.06,.36),'#a5754a',1.3,F+.45,2.62);for(const x of[.82,1.78])A(w_box(.07,.42,.32),'#7a5230',x,F+.22,2.62);
  A(w_box(.46,.3,.34),'#c79a63',-2.35,F+.15,3.3,0,.2,0);A(w_box(.4,.26,.3),'#b98a58',-2.33,F+.43,3.3,0,-.15,0);A(w_box(.36,.18,.24),'#1f7a4f',-1.75,F+.09,3.35,0,.3,0);
  for(const s of[1,-1]){A(w_cyl(.022,.022,1.7,8),'#d0a673',s*.02,top+.62,3.98+s*.03,0,0,s*.95);A(w_box(.16,.46,.025),'#d3222f',-s*.7,top+.62+.5,3.98+s*.03,0,0,s*.95)}
  A(w_box(1.7,.2,.24),'#7a5230',1.51,F+.72,2.34);for(let i=0;i<34;i++)A(w_sph(.045+r()*.02,7,5),['#d3222f','#f2c230','#f4f1e8','#4f7f2e','#5f8f38','#4f7f2e'][i%6],.72+r()*1.58,F+.85+r()*.07,2.28+r()*.13);
  for(let i=0;i<22;i++){const x=3.15+(i%5)*.0,z=-1.5+(i%6)*.21,y=.12+Math.floor(i/6)*.19;A(w_cyl(.095,.095,.5,9),(v,k)=>k.set(Math.abs(v.y)>.249?'#e0bd88':'#6f4f33'),x+.05,y,z+(Math.floor(i/6)%2)*.1,0,0,HP)}
  // cheminée
  A(w_box(.55,1.7,.5),(v,k)=>k.set('#8d8780').multiplyScalar(.75+.45*w_hash(Math.floor(v.x*6+9),Math.floor(v.y*6+Math.floor(v.z*6)*7+40))),-1.55,top+1.3,-1);A(w_box(.66,.1,.6),'#6d6862',-1.55,top+2.17,-1);
  ppMesh(G,w_merge(L),ppBM2({side:THREE.DoubleSide}));
  const gl=new THREE.MeshPhongMaterial({color:'#cfe9ee',transparent:true,opacity:.2,shininess:140,specular:0xffffff});ppMesh(G,new THREE.PlaneGeometry(1.86,1.1),gl,1.51,F+1.44,2.16).castShadow=false;
  ppMesh(G,w_box(3.5,.7,.08),ppSignMat('BOUTIQUE',1024,205,'#0e4a54','#ffffff'),0,top+.36,4.04);
  ppMesh(G,w_box(.62,.2,.02),ppSignMat('OUVERT',320,104,'#f7f4ec','#1f7a4f'),-.48,F+1.62,2.16);
  const la=[],hang=(x,y,z)=>{const m=ppGlow('#ffd891',.5);m.userData={hi:2.2,lo:.35};la.push(m);ppMesh(G,w_sph(.075,14,10),m,x,y-.09,z).castShadow=false;ppMesh(G,new THREE.LatheGeometry([[.02,.1],[.05,.07],[.15,0]].map(p=>new THREE.Vector2(...p)),18),ppMat('#23454c',THREE.DoubleSide),x,y-.06,z)};hang(-1.95,top-.12,2.75);hang(.35,top-.12,2.75);
  const bk=ppGlow('#ffcf8a',.12);bk.userData={hi:.75,lo:.12};la.push(bk);ppMesh(G,new THREE.PlaneGeometry(1.84,.34),bk,1.51,F+1.82,1.48);ppLamps(G,la);
  const jo=personMesh('josee');jo.position.set(.32,F+.02,3.12);jo.rotation.y=Math.PI;G.add(jo);
  G.userData.npc=jo;G.userData.tick=(dt,p)=>{jo.userData.tick(dt,p);ppLit(G,dt)};return G}

function stallMesh(who='marcel'){
  const G=new THREE.Group(),L=[],r=ppRnd(1313),A=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,k=1)=>L.push({g,c,m:w_M(x,y,z,rx,ry,rz,k)}),HP=Math.PI/2;
  const wood=c=>(v,k)=>k.set(c).multiplyScalar(.84+.3*noise(v.x*6+3,v.y*6+v.z*6)),ino='#c3ccd0';
  // plancher et mur du fond
  for(let i=0;i<14;i++)A(w_box(4.3,.08,.185),wood(i%2?'#a8835a':'#9b764e'),0,.04,-1.45+i*.19);
  for(let i=0;i<20;i++)A(w_box(.214,2.55,.05),wood(['#2c6a78','#2f7280','#296270'][i%3]),-2+i*.2105,1.33,-1.5);
  for(const x of[-2.08,2.08])for(const z of[-1.5,1.02])A(w_box(.12,z<0?3.2:2.6,.12),wood('#efe8d8'),x,z<0?1.6:1.3,z);
  A(w_box(4.3,.12,.12),wood('#efe8d8'),0,3.18,-1.5);A(w_box(4.3,.12,.12),wood('#efe8d8'),0,2.58,1.02);
  // auvent rayé à feston
  const ln=2.95,an=Math.atan2(.62,2.85),ns=13,sw=4.7/ns;for(let i=0;i<ns;i++){const x=-2.35+sw*(i+.5),c=i%2?'#f8f5ec':'#d3222f';A(w_box(sw,.045,ln),c,x,2.94,-.12,an,0,0);A(w_box(sw,.2,.03),c,x,2.53,1.34);A(w_cyl(sw/2,sw/2,.03,16),c,x,2.43,1.34,HP,0,0)}
  // comptoir : façade en bois, plateau inox incliné, bac de glace
  A(w_box(3.7,.84,.7),wood('#a06f42'),0,.5,.42);for(let i=0;i<17;i++)A(w_box(.205,.74,.03),wood(i%2?'#b98451':'#ad7847'),-1.74+i*.2175,.5,.785);A(w_box(3.78,.07,.05),'#efe8d8',0,.9,.8);A(w_box(3.78,.09,.05),'#6d4a2c',0,.13,.8);
  A(w_box(3.84,.045,.98),ino,0,.97,.4,.17,0,0);A(w_box(3.84,.11,.035),'#dfe6e8',0,.93,.89);for(const x of[-1.91,1.91])A(w_box(.035,.14,.98),'#dfe6e8',x,1.0,.4,.17,0,0);A(w_box(3.84,.05,.3),ino,0,1.08,-.14);A(w_box(3.84,.1,.02),'#aab5ba',0,1.05,-.29);
  // glace pilée
  const iy=z=>.995-(z-.4)*.172;for(let i=0;i<460;i++){const x=(r()-.5)*3.66,z=.05+r()*.76,s=.022+r()*.034;A(new THREE.IcosahedronGeometry(s,0),r()<.3?'#ffffff':r()<.5?'#d8edf3':'#eaf6f9',x,iy(z)+.012,z,r()*3,r()*3,r()*3)}
  A(w_box(3.7,.03,.82),'#dceff4',0,1.0,.42,.17,0,0);
  // citrons, persil, étiquettes
  for(let i=0;i<13;i++){const x=-1.72+i*.287;A(w_sph(.034,9,7),'#f4d035',x+(r()-.5)*.1,iy(.78)+.045,.76+r()*.04,0,0,r()*3);for(let k=0;k<5;k++)A(w_sph(.018,5,4),k%2?'#3f8f3a':'#58a848',x+.12+r()*.05,iy(.78)+.035+r()*.02,.75+r()*.06)}
  // étagère, bocaux, couteaux, ardoise encadrée
  A(w_box(1.55,.05,.26),'#b98451',1.05,1.62,-1.34);['#d9a531','#b8322f','#6b8f3a','#e8dcc0','#d9a531','#7a3b1c'].forEach((c,i)=>{const x=.42+i*.25;A(w_cyl(.068,.068,.19,14),c,x,1.745,-1.34);A(w_cyl(.07,.07,.035,14),'#e9e4d6',x,1.855,-1.34)});
  A(w_box(1.3,.05,.05),'#6d4a2c',1.05,2.28,-1.44);for(let i=0;i<4;i++){A(w_box(.045,.26,.008),'#d5dde0',.6+i*.3,2.08,-1.42);A(w_box(.035,.12,.022),'#2a211a',.6+i*.3,2.26,-1.42)}
  A(w_box(1.62,1.02,.05),'#c79a63',-1.05,1.85,-1.455);
  // balance
  A(w_box(.3,.1,.24),'#d3222f',1.45,1.15,-.1);A(w_cyl(.02,.02,.16,8),ino,1.45,1.26,-.1);A(w_cyl(.19,.15,.035,20),'#e6ecee',1.45,1.35,-.1);A(w_cyl(.125,.125,.05,24),'#d3222f',1.45,1.25,.0,HP,0,0);A(w_cyl(.11,.11,.055,24),'#fdfcf7',1.45,1.25,.002,HP,0,0);A(w_box(.008,.08,.006),'#d3222f',1.47,1.27,.034,0,0,-.5);
  // caisses empilées, tonneau, seau, bouées, casier
  const crate=(x,y,z,ry,c,k=1)=>{const q=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),P=(a,b,d,X,Y,Z,cc)=>L.push({g:w_box(a*k,b*k,d*k),c:wood(cc||c),m:q.clone().multiply(w_M(X*k,Y*k,Z*k))});for(const h of[.05,.16,.27])for(const s of[1,-1]){P(.62,.085,.02,0,h,s*.21);P(.02,.085,.42,s*.31,h,0)}P(.6,.02,.4,0,.015,0);for(const s of[1,-1])for(const t of[1,-1])P(.04,.32,.04,s*.29,.16,t*.19,'#7a5230');for(let i=0;i<34;i++)L.push({g:new THREE.IcosahedronGeometry(.045*k,0),c:i%3?'#eaf6f9':'#d8edf3',m:q.clone().multiply(w_M((r()-.5)*.54*k,.27*k+r()*.03,(r()-.5)*.36*k,r()*3,r()*3))})};
  crate(-2.55,.0,1.05,.25,'#c79a63');crate(-2.6,.34,1.02,.05,'#b98a58');crate(2.65,0,.95,-.3,'#c79a63',1.08);crate(-1.55,0,1.35,.08,'#c08f59',1.05);
  A(w_cyl(.27,.23,.66,18),(v,k)=>k.set(Math.abs(Math.abs(v.y)-.2)<.035?'#4b5257':'#8a5c34'),2.62,.33,.05);A(w_cyl(.24,.24,.02,18),'#3f6f80',2.62,.62,.05);
  ['#f2c230','#d3222f','#f4f1e8'].forEach((c,i)=>{A(w_cyl(.005,.005,.9,5),'#d9c9a0',2.2,2.42-i*.07,.7-i*.35);A(w_cyl(.075,.05,.26,12),c,2.2,1.92-i*.14,.7-i*.35);A(w_cyl(.077,.073,.07,12),'#1f7a8c',2.2,1.95-i*.14,.7-i*.35)});
  A(w_box(.05,1.05,.04),'#8a5c34',1.32,.5,1.62,-.16,0,.06);A(w_box(.05,1.05,.04),'#8a5c34',1.86,.5,1.62,-.16,0,-.06);
  ppMesh(G,w_merge(L),ppBM2({side:THREE.DoubleSide}));
  // tôles
  const chalk=(w,h,f)=>{const m=new THREE.MeshLambertMaterial({map:ppTex(w,h,(g)=>{g.fillStyle='#25332f';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.035})`;g.fillRect(Math.random()*w,Math.random()*h,60+Math.random()*160,2+Math.random()*14)}f(g)})});m.userData.own=1;return m},fo="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
  ppMesh(G,w_box(1.5,.9,.02),chalk(720,432,g=>{g.fillStyle='#fff6d8';g.font='800 62px '+fo;g.textAlign='center';g.fillText('Arrivage du matin',360,72);g.font='600 46px '+fo;[['Doré','36 $/kg'],['Omble','46 $/kg'],['Flétan','34 $/kg'],['Morue','26 $/kg'],['Saumon','44 $/kg']].forEach(([a,b],i)=>{const y=142+i*60;g.fillStyle='#f4f1e8';g.textAlign='left';g.fillText(a,60,y);g.fillStyle='#f2c230';g.textAlign='right';g.fillText(b,660,y);g.fillStyle='rgba(255,255,255,.25)';for(let x=250;x<470;x+=16)g.fillRect(x,y-6,5,4)})}),-1.05,1.85,-1.42);
  const eas=ppMesh(G,w_box(.62,.8,.025),chalk(372,480,g=>{g.fillStyle='#fff6d8';g.textAlign='center';g.font='800 58px '+fo;g.fillText('On achète',186,105);g.fillStyle='#f2c230';g.fillText('ton poisson',186,180);g.fillStyle='#f4f1e8';g.font='600 48px '+fo;g.fillText('Bon prix',186,290);g.fillText('payé cash',186,350);g.strokeStyle='#fff6d8';g.lineWidth=5;g.beginPath();g.ellipse(176,415,56,20,0,0,7);g.moveTo(230,415);g.lineTo(268,395);g.lineTo(268,435);g.closePath();g.stroke()}),1.59,.66,1.655,-.16);
  ppMesh(G,w_box(3.9,.5,.07),ppSignMat('MARCHÉ AUX POISSONS',1280,164,'#ffffff','#d3222f'),0,3.02,1.08);
  for(const x of[-1.7,1.7])ppMesh(G,w_box(.05,.5,.05),ppMat('#efe8d8'),x,2.8,1.05);
  // vrais poissons sur la glace
  const fh=(sp,len,x,z,ry)=>{if(typeof fishMesh!=='function'||!F[sp])return;const f=fishMesh(sp),q=f.clone();q.scale.setScalar(len);q.traverse(o=>{o.layers.set(0);o.castShadow=true});const h=new THREE.Group();h.position.set(x,iy(z)+.05,z);h.rotation.y=ry;q.position.set(0,0,0);q.rotation.set(-HP+.28,0,0);h.add(q);G.add(h)};
  [['dore',.52,-1.5],['mouchetee',.42,-.98],['saumon',.7,-.36],['perchaude',.34,.22],['maquereau',.42,.66],['morue',.62,1.24]].forEach(([s,l,x],i)=>{fh(s,l,x,.24,.12);fh(s,l*.92,x+.07,.42,.08);if(l<.6)fh(s,l*.88,x+.02,.59,.14)});fh('bar',.56,-.34,.62,.06);fh('arc',.46,1.3,.62,.05);
  // lampes suspendues
  const la=[];for(const x of[-1.15,0,1.15]){const m=ppGlow('#ffe2a6',.6);m.userData={hi:2.4,lo:.5};la.push(m);ppMesh(G,w_cyl(.006,.006,.55,5),ppMat('#23292c'),x,2.62,.25);ppMesh(G,new THREE.LatheGeometry([[.025,.13],[.06,.1],[.17,0]].map(p=>new THREE.Vector2(...p)),20),ppMat('#d3222f',THREE.DoubleSide),x,2.24,.25);ppMesh(G,w_sph(.06,14,10),m,x,2.24,.25).castShadow=false}
  ppLamps(G,la);
  const ma=personMesh(who);ma.position.set(.12,.08,-.66);ma.rotation.y=Math.PI;G.add(ma);
  G.userData.npc=ma;G.userData.tick=(dt,p)=>{ma.userData.tick(dt,p);ppLit(G,dt)};return G}

/* ============ HABILLAGE DU MARCHÉ ET DE LA BOUTIQUE (HTML) ============ */
const ppEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ppTalk(who,name,line,extra=''){const u=npcImg(who);return `<div class="pp-talk pp-${who}">${u?`<img src="${u}" alt="Portrait de ${ppEsc(name)}">`:''}<div class="pp-say"><b>${ppEsc(name)}</b><p>${line}</p></div>${extra}</div>`}
{const e=document.createElement('style');e.textContent=`
.pp-talk{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:end;gap:0 18px;border-radius:12px;overflow:hidden;margin-bottom:18px;padding:16px 20px 0 12px;background:#c4e0dd}
.pp-talk>img{width:132px;height:132px;display:block;object-fit:cover;object-position:50% 0}
.pp-say{align-self:center;background:#fff;border-radius:12px;padding:12px 16px;margin-bottom:16px;position:relative;max-width:40em;font-size:17px}
.pp-say::before{content:"";position:absolute;left:-10px;top:50%;margin-top:-9px;border:9px solid transparent;border-right-color:#fff;border-left:0}
.pp-say b{font:700 22px/1.1 var(--head);display:block;margin-bottom:3px}
.pp-shop{border-radius:12px;overflow:hidden;background:#286070;color:#fff;margin-bottom:22px;position:relative}
.pp-aw{height:46px;background:repeating-linear-gradient(90deg,#d3222f 0 44px,#f8f5ec 44px 88px);-webkit-mask:radial-gradient(circle 22px at 22px 24px,#000 97%,#0000) 0 0/44px 100%,linear-gradient(#000 0 0) 0 0/100% 25px no-repeat;mask:radial-gradient(circle 22px at 22px 24px,#000 97%,#0000) 0 0/44px 100%,linear-gradient(#000 0 0) 0 0/100% 25px no-repeat;position:absolute;inset:0 0 auto;z-index:2}
.pp-in{display:grid;grid-template-columns:minmax(180px,290px) minmax(0,1fr);gap:24px;align-items:end;padding:44px 24px 0;background:repeating-linear-gradient(90deg,#0000 0 62px,#0b2f3638 62px 64px)}
.pp-in>img{width:100%;aspect-ratio:1;display:block;margin-bottom:-4px}
.pp-r{align-self:center;padding:22px 0 18px;display:grid;gap:14px}
.pp-shop .pp-say{color:var(--ink);margin:0;font-size:19px}
.pp-cap{display:grid;gap:5px;font-weight:600}.pp-cap div{height:14px;border-radius:7px;background:#0b2f3680;overflow:hidden}.pp-cap i{display:block;height:100%;background:#ffd23f}
.pp-shop .go{font-size:20px;padding:13px 24px;justify-self:start}
.pp-ice{position:relative;z-index:1;height:112px;display:flex;justify-content:center;align-items:center;overflow:hidden;background:radial-gradient(circle at 20% 30%,#fff 0 9%,#0000 10%),radial-gradient(circle at 70% 65%,#fff 0 8%,#0000 9%),radial-gradient(circle at 45% 80%,#cfe6ee 0 8%,#0000 9%),#e3f2f6;background-size:46px 38px,58px 44px,37px 41px,auto;border-top:9px solid #b9c4c8;border-bottom:16px solid #a06f42}
.pp-ice img{width:150px;height:75px;object-fit:contain;margin:0 -13px;flex:none;filter:drop-shadow(0 4px 2px #0b2f3655)}.pp-ice p{color:var(--ink);font-weight:600;background:#ffffffd9;border-radius:8px;padding:7px 14px;margin:0 12px}
.pp-fish{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,196px),1fr));gap:12px}
.pp-f{border:1px solid var(--line);border-radius:10px;overflow:hidden;display:grid;grid-template-rows:auto 1fr;background:#fff}
.pp-f .p{background:linear-gradient(#dff0f3,#b9d9de);padding:10px 8px;position:relative}.pp-f .p img{width:100%;height:88px;object-fit:contain;display:block}
.pp-f .p span{position:absolute;left:8px;top:8px;background:var(--red);color:#fff;font-weight:700;font-size:14px;border-radius:5px;padding:2px 8px}
.pp-f .t{padding:10px 12px 12px;display:grid;gap:2px;align-content:start;font-size:15px}.pp-f h4{font:700 21px/1.1 var(--head);margin:0}
.pp-f .b{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:7px}.pp-f .b b{font:800 25px/1 var(--head)}
.pp-ord{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px}
.pp-o{background:#25332f;color:#f4f1e8;border:9px solid #b98451;border-radius:6px;padding:14px 16px 16px;display:grid;gap:5px;align-content:start;box-shadow:inset 0 0 26px #0007}
.pp-o h4{font:700 25px/1.05 var(--head);margin:0;color:#fff6d8}.pp-o img{width:100%;height:78px;object-fit:contain}.pp-o p{font-size:15px}.pp-o .b{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}.pp-o .b b{font:800 30px/1 var(--head);color:#ffd23f}
.pp-o .k{display:flex;gap:5px}.pp-o .k i{width:19px;height:19px;border:2px solid #fff6d8;border-radius:50%}.pp-o .k i.y{background:#ffd23f}.pp-o.ok{border-color:#1f7a4f}
.pp-o button:disabled{opacity:.85;background:#51605b;color:#f4f1e8}
.pp-crs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:0 28px}
.pp-c{display:grid;grid-template-columns:74px minmax(0,1fr) auto 74px;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0;min-height:52px}.pp-c img{width:74px;height:37px;object-fit:contain}.pp-c b{font-weight:600}.pp-c strong{font:800 21px/1 var(--head);white-space:nowrap}
.pp-c em{font-style:normal;font-weight:700;text-align:right;white-space:nowrap}.pp-c em svg{width:12px;height:12px;margin-right:4px;vertical-align:-1px}
@media(max-width:600px){.pp-in{grid-template-columns:112px minmax(0,1fr);gap:12px;padding:44px 12px 0}.pp-in>img{align-self:end}.pp-r{gap:10px;padding:18px 0 12px}.pp-shop .pp-say{font-size:16px;padding:10px 12px}.pp-shop .go{font-size:17px;padding:10px 14px;justify-self:stretch}.pp-ice{height:86px}.pp-ice img{width:112px}.pp-fish{grid-template-columns:1fr 1fr;gap:8px}.pp-f .p img{height:62px}.pp-f .b{flex-wrap:wrap}.pp-talk{padding:10px 12px 0 6px;gap:0 14px}.pp-talk>img{width:88px;height:88px}.pp-talk .pp-say{font-size:15px;margin-bottom:10px;padding:9px 12px}}
`;document.head.append(e)}
