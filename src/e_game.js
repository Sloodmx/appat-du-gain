/* ============ JEU : DÉPLACEMENT, PÊCHE, BOUCLE ============ */
const V3=THREE.Vector3, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const key={}, pl={x:0,z:0,y:1.7,yaw:0,pitch:-.08,bob:0}, bt={x:0,z:0,h:0,v:0,g:null,id:null,t:0};
let playing=false, act=false, clock=0, locked=false, lockWorks=null, rlV=0, turbo=false;
// État de la pêche. st: idle | charge | fly | water | fight | catch   ph (dans l'eau): app | nib | bite
const FS={st:'idle',pw:0,pt:0,ph:null,x:0,y:0,z:0,out:0,t:0,leader:1.5,fish:null,drag:.7,strain:0,slack:0,sp:0,still:0,flip:9,swing:0,ten:0,pull:0,bite:null,tw:0,twT:0,rubT:0,toothT:0,toothMax:10,toothWarn:0,netReady:0,netT:0};
const gl=$('gl');

/* ---- canne, ligne, leurre ---- */
const rig=new THREE.Group(), grip=new THREE.Group(), RS=20, RR=7;
const rodGeo=new THREE.BufferGeometry(); rodGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((RS+1)*RR*3),3)); rodGeo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((RS+1)*RR*3),3));
{const ix=[];for(let i=0;i<RS;i++)for(let j=0;j<RR;j++){const a=i*RR+j,b=i*RR+(j+1)%RR;ix.push(a,b,a+RR,b,b+RR,a+RR)}rodGeo.setIndex(ix)}
const rodMesh=new THREE.Mesh(rodGeo); rodMesh.frustumCulled=false;
const guides=[.3,.5,.67,.82,.93,1].map((s,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.013-.0016*i,.0018,5,10));m.userData.s=s;return m});
const lineGeo=new THREE.BufferGeometry(), LN=30; lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(LN*3),3));
const fline=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.75})); fline.frustumCulled=false;
let reelM=null, lureM=null, floatM=null, lureId='', rodId='', reelId='', lineId='', fishM=null, lamp=null;
const tip=new V3(), tmp=new V3(), tmp2=new V3(), up=new V3(0,1,0), rd=new V3(), bd=new V3(), base=new V3(.27,-.29,-.56);
const layer1=o=>o.traverse(c=>c.layers.set(1));

function refreshGear(){
  const g=gear();
  if(rodId!==S.rod){rodId=S.rod;const m=rodMats(S.rod);rodMesh.material=m.blank;guides.forEach(q=>q.material=m.metal);
    grip.clear();
    const c=(r1,r2,h,y,mat)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,14),mat);q.position.y=y;grip.add(q)};
    c(.013,.0155,.2,.17,m.handle);c(.0105,.0105,.13,.01,m.metal);c(.0155,.0145,.2,-.15,m.handle);c(.017,.017,.022,-.26,m.metal);reelId=''}
  if(reelId!==S.reel){reelId=S.reel;if(reelM)grip.remove(reelM);reelM=reelMesh(S.reel);reelM.position.set(0,.01,-.062);reelM.scale.setScalar(.85);grip.add(reelM);layer1(grip)}
  if(lineId!==S.line){lineId=S.line;fline.material.color.set(g.line.col)}
  const k=[S.rod,S.reel,S.line].join();if(k!==FS.gk){FS.gk=k;FS.drag=clamp((S.opt.frein??.78)*maxLoad()/g.reel.kg,.1,1)}
  if(lureId!==S.lure){lureId=S.lure;if(lureM)W.scene.remove(lureM);lureM=lureMesh(S.lure);W.scene.add(lureM)}
}
const maxLoad=()=>{const g=gear(),ld=activeLeader();return Math.min(g.rod.kg,g.line.kg,ld?ld.leader.kg:Infinity)*(S.own.gants?1.12:1)*(1+modStat('force'))}, dragKg=()=>gear().reel.kg*FS.drag;
const lineOut=()=>Math.hypot(FS.x-pl.x,FS.z-pl.z,Math.max(0,-FS.y));
const castDist=(pw=FS.pw,g=gear())=>Math.max((S.boat||G.ride)?20:3,pw*g.rod.cast*(g.lure.m==='flotteur'?.8:g.lure.id==='mouche'?.7:1)*lineMat(g.line).cast);
function lestRun(run,p){return Math.max(.2,(+run||0)+(p&&p.lest?+p.lest.run||0:0))}
function lestSink(base,p){return (+base||1)*(1+(p&&p.lest?+p.lest.sink||0:0))}
function brake(delta){
  const cur=clamp(S.opt.frein??.78,.35,1),nxt=clamp(Math.round((cur+delta*.05)*100)/100,.35,1);
  if(nxt===cur){toast(delta>0?'Frein déjà serré au maximum':'Frein déjà relâché au minimum',1100);return}
  S.opt.frein=nxt;FS.drag=clamp(nxt*maxLoad()/gear().reel.kg,.1,1);sfx('brake');
  const dl=Math.round(dragKg()*10)/10;toast('Frein : '+dl+' kg / '+gear().reel.kg+' kg',1300);save();
  if(FS.st==='fight'){const el=$('fbrake');if(el)el.textContent=dl+' / '+gear().reel.kg+' kg'}
}
function twitch(){
  if(!playing||panelOpen||IN.on||FS.st!=='water'||FS.rapid||FS.hole||FS.ph==='bite')return;
  if(clock<(FS.twT||0))return;
  FS.twT=clock+1.8;FS.tw=1.25;FS.flip=0;sfx('twitch');ring(FS.x,FS.z,.28);
  if(gear().lure.m==='surface')splash(FS.x,FS.z,.22);
}
/* pression locale : un coin trop pêché se calme quelques minutes, il faut bouger */
const PRESS={};
const pressKey=(x,z)=>{const p=spotAt(x,z);return S.place+'|'+(p?'s:'+p.n:'c:'+Math.round(x/25)+','+Math.round(z/25))};
function pressAt(k){const p=PRESS[k];if(!p)return 0;const d=Math.max(0,clock-p.t);p.v*=Math.exp(-d/120);p.t=clock;if(p.v<.08){delete PRESS[k];return 0}return p.v}
function pressAdd(k,n=.5){const v=pressAt(k)+n;PRESS[k]={v,t:clock};return v}
const pressFactor=(x,z)=>Math.max(.38,1/(1+pressAt(pressKey(x,z))*.22));

function poseRod(dt){
  base.x=.27*clamp(W.cam.aspect*.85,.35,1);
  const L=/*GL:canne*/glRodL(), fight=FS.st==='fight', sw=FS.swing;
  const a=(FS.hole?.3:.9)+sw+(fight?.12+.38*(FS.heave||0):0)+(calm?0:Math.sin(clock*1.3)*.006); // angle au-dessus de l'horizon
  rd.set(-.1,Math.sin(a),-Math.cos(a)).normalize();
  // direction de flexion : vers le leurre, en repère caméra
  let b=.045; bd.set(0,-1,-.2);
  if(FS.st==='water'||fight){W.cam.worldToLocal(tmp.set(FS.x,FS.y,FS.z)).normalize();bd.lerp(tmp,.85);
    b=fight?.1+.62*clamp(FS.ten/gear().rod.kg*1.15,0,1):FS.ph==='bite'?.2+.08*Math.sin(clock*30):FS.ph==='nib'?.07+.04*Math.sin(clock*24):.05+(FS.sp>.2?.05:0)}
  bd.addScaledVector(rd,-bd.dot(rd));if(bd.lengthSq()>1e-4)bd.normalize();
  FS.bend=lerp(FS.bend||0,b,Math.min(1,dt*12));
  const P=rodGeo.attributes.position.array,N=rodGeo.attributes.normal.array;
  const at=(s,o)=>o.copy(base).addScaledVector(rd,s*L*(1-.25*FS.bend*s)).addScaledVector(bd,FS.bend*L*.62*Math.pow(s,2.3));
  const p=new V3(),q=new V3(),t=new V3(),n=new V3(),m=new V3();let k=0;
  for(let i=0;i<=RS;i++){const s=i/RS;at(s,p);at(s+.02,q);t.subVectors(q,p).normalize();n.crossVectors(t,up).normalize();m.crossVectors(n,t);
    const r=.0098*Math.pow(1-s,1.15)+.0019;
    for(let j=0;j<RR;j++){const A=j/RR*6.283,c=Math.cos(A),d=Math.sin(A);for(const ax of['x','y','z']){const v=n[ax]*c+m[ax]*d;N[k]=v;P[k++]=p[ax]+v*r}}}
  rodGeo.attributes.position.needsUpdate=rodGeo.attributes.normal.needsUpdate=true;
  for(const g of guides){const s=g.userData.s;at(s,p);at(s+.02,q);t.subVectors(q,p).normalize();g.position.copy(p).addScaledVector(bd,.012);g.quaternion.setFromUnitVectors(tmp2.set(0,0,1),t)}
  grip.position.copy(base).addScaledVector(rd,-.02);grip.quaternion.setFromUnitVectors(up,rd);
  if(reelM&&reelM.userData.handle)reelM.userData.handle.rotation.x+=rlV*dt*9;
  at(1,tip);W.cam.localToWorld(tip);
}
function poseLine(){
  const A=lineGeo.attributes.position.array;let ex,ey,ez,sag;
  if(FS.st==='idle'||FS.st==='charge'||FS.st==='catch'){ex=tip.x+Math.sin(clock*1.7)*.02;ey=tip.y-.42;ez=tip.z+Math.cos(clock*1.4)*.02;sag=0;
    lureM.position.set(ex,ey,ez);lureM.rotation.set(0,clock*.4,0);lureM.visible=FS.st!=='catch';fline.visible=lureM.visible;floatM.visible=false}
  else{fline.visible=true;const l=gear().lure,fl=l.m==='flotteur';
    lureM.visible=FS.st!=='fight';
    const d=Math.hypot(FS.x-tip.x,FS.z-tip.z);
    if(FS.st==='fly'){ex=FS.x;ey=FS.y;ez=FS.z;sag=d*.03;lureM.position.set(ex,ey,ez)}
    else if(FS.st==='fight'){ex=FS.x;ey=Math.min(FS.y,0.02);ez=FS.z;if(FS.y>.05)ey=FS.y;sag=FS.slack>.2?d*.1:.01*d}
    else{const kt=FS.tw>0?Math.sin((1-FS.tw/1.25)*Math.PI):0,y=(l.m==='surface')?.02:FS.y;lureM.position.set(FS.x,y+kt*.32,FS.z);lureM.rotation.set(kt*.55,Math.atan2(tip.x-FS.x,tip.z-FS.z),0);
      ex=FS.x;ez=FS.z;ey=fl?.08:l.m==='surface'?.03:0;sag=d*(FS.sp>.15?.03:.09)}
    floatM.visible=fl&&FS.st!=='fight';
    if(floatM.visible){const fs=clamp(d/3,1.6,10);floatM.scale.setScalar(fs);let fy=FS.st==='fly'?FS.y+.15:Math.sin(clock*2.2+FS.x)*.015;if(FS.tw>0)fy+=Math.sin((1-FS.tw/1.25)*Math.PI)*.16;
      if(FS.ph==='nib')fy-=Math.max(0,Math.sin(clock*13))*.07*fs;if(FS.ph==='bite')fy=-.3*fs;
      floatM.position.set(FS.x,fy,FS.z);floatM.rotation.set(FS.ph==='bite'?.5:Math.sin(clock*1.6)*.08,0,FS.sp>.2?.5:Math.cos(clock*1.9)*.08);fy+=waveAt(FS.x,FS.z);floatM.position.y=fy;ey=fy+.1*fs}}
    if(FS.st==='water'&&gear().lure.m!=='flotteur')lureM.scale.setScalar(clamp(FS.out/6,1,3.5));else lureM.scale.setScalar(1)
/*GL:ligne*/  if(FS.hole){[ex,ey,ez]=glLine();sag=0}
  for(let i=0;i<LN;i++){const t=i/(LN-1),j=i*3;A[j]=lerp(tip.x,ex,t);A[j+1]=Math.max(lerp(tip.y,ey,t)-4*sag*t*(1-t)*.5,Math.min(ey,.01));A[j+2]=lerp(tip.z,ez,t)}
  lineGeo.attributes.position.needsUpdate=true;
}

/* ---- lancer ---- */
function press(){if(phIn('press'))return;
  if(FS.netReady&&!panelOpen){tryNet();return}
  if(playing&&S.riding&&!panelOpen&&!key.Space)toast('Descends du véhicule pour pêcher ('+kl('KeyT')+').',1400);
  if(!playing||panelOpen||FS.st==='catch'||S.riding||IN.on)return;
  act=true;{const t=TOOL.get();if(t){if(t.m.press)modTry(t.m,'press',[t.id]);return}}
  /*GL:press*/if(FS.st==='idle'&&w_ice&&glDrop())return;
  if(FS.st==='idle'){FS.st='charge';FS.pt=0}
  else if(FS.st==='water'&&FS.ph==='bite')strike();
}
function quickBack(){if(phIn('alt'))return;
  if(IN.on||panelOpen)return;{const t=TOOL.get();if(t){if(t.m.alt)modTry(t.m,'alt',[t.id]);return}}if(FS.st==='charge'){act=false;FS.st='idle';return}
  if(FS.st==='water'){if(FS.rapid)return;FS.rapid=true;FS.ph=null;FS.bite=null;act=false;if(fishM){disposeFish(fishM);fishM=null}setReelSound(4);toast('Ligne ramenée',900)}
  else if(FS.st==='fly')recall();
  else if(FS.st==='fight'){if(clock<(FS.cutT||0)){FS.cutT=0;sfx('snap');recall('Tu as lâché le poisson.')}else{FS.cutT=clock+2.5;toast((PAD.on?PAD.hint('back'):'Clic droit')+' encore une fois pour lâcher le poisson',2300)}}}
function release(){act=false;{const t=TOOL.get();if(t){if(t.m.release)modTry(t.m,'release',[t.id]);return}}if(FS.st==='charge')cast()}
function cast(){
  const g=gear(),d=castDist(FS.pw,g),px=pl.x,pz=pl.z,dx=-Math.sin(pl.yaw),dz=-Math.cos(pl.yaw);
  FS.st='fly';FS.t=0;FS.from=tip.clone();FS.tx=px+dx*d+rnd(-.02,.02)*d;FS.tz=pz+dz*d+rnd(-.02,.02)*d;FS.dur=.5+d/36;FS.arc=1+d*.2;sfx('cast')
}
function recall(m){/*GL:recall*/FS.hole=null;FS.gy=0;FS.rapid=false;FS.cutT=0;FS.need=null;FS.tw=0;FS.twT=0;FS.rubT=0;FS.pull=0;FS.toothT=0;FS.toothMax=10;FS.toothWarn=0;FS.netReady=0;FS.netT=0;FS.perfect=0;if(IN.on)inLeave();FS.st='idle';FS.ph=null;FS.fish=null;FS.bite=null;FS.ten=0;FS.strain=0;rlV=0;setReelSound(0);if(fishM){disposeFish(fishM);fishM=null}if(m)toast(m,2600);
  if(!S.qty[S.lure]){S.lure='ver';hotbar()}}
function landLure(){
  FS.x=FS.tx;FS.z=FS.tz;FS.y=-.05;
  /*GL:bord*/if(w_ice&&w_ice.at(FS.x,FS.z)>0){recall("Ton leurre glisse sur la glace. Vise un trou ou l'eau libre.");return}
  const h=height(FS.x,FS.z),on=W.docks.some(k=>onDock(k,FS.x,FS.z,.1));
  if(h>-.12||on){recall(on?'Sur le quai. Vise plus loin.':"Dans les branches ! Vise l'eau.");return}
  FS.st='water';FS.ph=null;FS.out=Math.hypot(FS.x-pl.x,FS.z-pl.z);FS.still=0;FS.flip=9;FS.sp=0;FS.wasMoving=false;FS.tw=0;FS.twT=0;FS.rubT=0;splash(FS.x,FS.z,.5);sfx('plop')
}

/* ---- touches ---- */
const reelK=()=>self.padReel>0?.35+.65*self.padReel:1;
// Les géants vivent dans leur creux : il faut lancer dans la bonne fosse, souvent en bateau.
const noirOk=()=>MODS.some(m=>m.id==='noir');
const dnC={};function deepNeed(f){const m=dnC[S.place]||(dnC[S.place]=(()=>{const o={};for(const q of PLACES[S.place].spots)for(const id of q.sp){const f=F[id];if(f&&!o[id]&&(f.w[1]>=30||f.r<.3))o[id]=q.n}return o})());return(f.cx&&f.cx[S.place])||m[f.id]}
function hookMatch(f,h){if(!h)return 1;const mid=(f.w[0]+f.w[1])*.5;let m=1;if(h.maxW&&mid>h.maxW*1.5)m*=.25;if(h.minW&&mid<h.minW*.5)m*=.25;return m}
function odds(){ // poids de chaque espèce au leurre actuel
  const l=gear().lure,wd=-height(FS.x,FS.z),dep=-FS.y,out=[];let sum=0,no=0,bw=0,bp=null;
  const sz=spotAt(FS.x,FS.z);
  const h=S.hour,per=h>20.5||h<5?'nuit':(h<8.5||h>17.5)?'aube':'jour';
  for(const f of FISH){if(!f.pl.includes(S.place))continue;const aff=lureAff(f,l);if(!aff)continue;
    let w=f.r*aff*((f.pr&&f.pr[S.place])||1);w*=hookMatch(f,activeHook()?.hook);const lic=hasP(f.id);
    const gap=Math.max(f.d[0]-dep,dep-f.d[1],0)/(1+.1*f.d[1]);w*=Math.exp(-gap*gap/2);
    if(f.bot&&wd-dep>1.2+.1*wd)w*=.3;
    if(wd<f.wd)w*=Math.max(0,1-(f.wd-wd)/(1+f.wd*.12));
    if(f.t!=='tous')w*=f.t===per?1.4:.6;
    const need=deepNeed(f);if(need){if(!sz||sz.n!==need)continue;w*=2.6}else if(sz&&sz.sp.includes(f.id))w*=2.4;if(f.r<.35)w*=1+2*modStat('chance');for(const m of MODS)if(m.odds)w*=m.odds(f,dep,wd,l)??1;
    if(w>.004){if(!lic){if(!noirOk()){no+=w;if(w>bw){bw=w;bp=P_OF[f.id]}continue}w*=.55;no+=w;if(w>bw){bw=w;bp=P_OF[f.id]}}out.push([f,w]);sum+=w}}
  FS.need=bp&&no>sum*.5?bp:null;return{out,sum}
}
function newFish(){
  {const g=modOne('legend',S.place,FS.x,FS.z)||EX.legend(S.place,FS.x,FS.z);if(g)return{sp:g.sp,w:g.w,cm:Math.round(F[g.sp].k*Math.cbrt(g.w)),...(g.ou?{ou:g.ou}:{}),...(hasP(g.sp)?{}:{ill:1})}}
  const {out,sum}=odds();if(!out.length)return null;let r=Math.random()*sum,f=out[0][0];for(const[o,w]of out){r-=w;if(r<=0){f=o;break}}
  const hk=activeHook()?.hook,s=gear().lure.s+(hk?.size||0),t=Math.pow(Math.random(),(2.7-1.35*s)/(1+modStat('chance'))),w=f.w[0]+(f.w[1]-f.w[0])*t;
  const fish={sp:f.id,w:Math.round(w*1000)/1000,cm:Math.round(f.k*Math.cbrt(w)*rnd(.96,1.04))};if(!hasP(f.id))fish.ill=1;modAll('fish',fish,f);return fish
}
function autoDepth(dt){ // cherche la profondeur où ça mord le mieux
  FS.adT=(FS.adT||0)-dt;if(FS.adT>0)return;FS.adT=2;const y=FS.y,wd=-height(FS.x,FS.z);let b=0,bd=FS.leader;for(const d of[.6,1.2,2,3,4.5,6.5,9,12]){if(d>wd-.15)break;FS.y=-d;const s=odds().sum;if(s>b){b=s;bd=d}}FS.y=y;FS.leader=bd}
/* profil du leurre : profondeur, fond, contact. Fonction pure pour les tests et l'affichage. */
function lureDepth(wd,y,m,st,sp,act){wd=Math.max(.05,+wd||0);const depth=Math.min(wd,Math.max(0,-y)),gap=Math.max(0,wd-depth),fight=st==='fight',contact=!fight&&gap<=.14,scrape=contact&&(m==='fond'||m==='leurre')&&(sp>.3||!!act);const state=fight?'fight':(depth<=.14&&m==='surface')?'surface':scrape?'scrape':contact?'bottom':depth<=.14?'surface':gap<=.8?'near':'mid';return{wd,depth,gap,contact,scrape,state}}
function lureInfo(){return lureDepth(-height(FS.x,FS.z),FS.y,gear().lure.m,FS.st,FS.sp,act)}
function scrapeTick(li){if(li.scrape&&clock>(FS.rubT||0)){FS.rubT=clock+(FS.sp>.9?.26:.42);sfx('rub')}}
function waterTick(dt){/*GL:eau*/if(FS.hole){glWater(dt);return}
  if(FS.tw>0)FS.tw=Math.max(0,FS.tw-dt);
  const g=gear(),l=g.lure,px=pl.x,pz=pl.z;let dx=FS.x-px,dz=FS.z-pz,d=Math.hypot(dx,dz);const ox=FS.x,oz=FS.z;
  if(FS.rapid){const o=Math.max(1,d-Math.max(28,FS.out*2.2)*dt);FS.x=px+dx/d*o;FS.z=pz+dz/d*o;FS.y=0;FS.sp=9;rlV=6;if(Math.random()<dt*20)ring(FS.x,FS.z,.5);if(o<2.3)recall();return}
  if(act&&FS.ph!=='bite'){FS.out=Math.min(FS.out,d);const v=g.reel.sp*reelK()*(turbo?1.55:1);FS.out-=v*dt;rlV=v}else rlV=0;
  setReelSound(rlV);
  const cur=PLACES[S.place].cur;if(cur&&l.m!=='fond'&&!act&&FS.out>d-.1){FS.x+=cur*dt;FS.out=Math.max(FS.out,Math.min(Math.hypot(FS.x-px,FS.z-pz),g.rod.cast*1.4))}
  dx=FS.x-px;dz=FS.z-pz;d=Math.hypot(dx,dz);
  if(d>FS.out){FS.x=px+dx/d*FS.out;FS.z=pz+dz/d*FS.out}
  const inst=Math.hypot(FS.x-ox,FS.z-oz)/dt;FS.sp=lerp(FS.sp,inst,Math.min(1,dt*6));
  const mv=FS.sp>.25;if(mv!==FS.wasMoving){FS.wasMoving=mv;FS.flip=0}FS.flip+=dt;
  if(mv&&Math.random()<dt*3&&FS.y>-.4)ring(FS.x,FS.z,.35);
  const wd=-height(FS.x,FS.z),lp=activePlomb(),lw=lp&&(l.m==='leurre'||l.m==='fond')?lp:null;
  if(l.m==='flotteur'&&!FS.man)autoDepth(dt);
  let ty;if(l.m==='flotteur')ty=-Math.min(FS.leader,wd-.12);else if(l.m==='fond')ty=-(wd-.06);else if(l.m==='surface')ty=0;
  else ty=mv?-Math.min(lw?lestRun(l.run,lw):l.run,Math.max(.2,wd-.06)):-(wd-.1);
  const vs=(l.m==='flotteur'?1.6:l.m==='fond'?2.4:mv?1.3:(l.sink||1))*(lw?lestSink(1,lw):1)*/*GL:coule*/(wd>90?4+Math.max(0,-FS.y-10)*.06:1);FS.y+=clamp(ty-FS.y,-vs*dt,vs*dt);
  const li=lureInfo();scrapeTick(li);
  if(FS.out<2.3||wd<.1){recall();return}
  // phases de la touche
  if(FS.ph){FS.pt-=dt;const b=FS.bite;
    if(FS.ph==='app'){showFish(b,FS.pt);if(FS.pt<=0){const lur=l.m==='leurre'||l.m==='surface';if(lur)bite();else{FS.ph='nib';FS.pt=rnd(1,2.6);sfx('plop')}}}
    else if(FS.ph==='nib'){if(FS.pt<=0)bite()}
    else if(FS.pt<=0){const lucky=act&&l.m!=='fond'&&Math.random()<dif().luck;if(lucky)strike();else{useBait();loseFish('Trop tard, il a recraché.')}}
    return}
  // probabilité de touche
  let a;if(l.m==='flotteur'||l.m==='fond')a=FS.sp<.3?1:.2;
  else{const[v0,v1]=l.v;a=FS.sp<v0*.8?.15:FS.sp>v1*1.3?.35:1;if(l.stop&&FS.flip<2.4)a=1.35;else if(!mv&&FS.flip<2.4)a=Math.max(a,1.12);if(l.v[0]===0&&FS.sp<.7)a=1}
  if(l.m==='fond'&&rodType(g.rod)==='feeder')a*=1.15;
  const wx={'Pluie':1.2,'Nuageux':1.1,'Brume':1.15}[S.weather]||1;
  const twF=FS.tw>0?(l.m==='flotteur'||l.m==='fond'?1.25:1.85):1;
  if(Math.random()<dt*.07*(1+modStat('touche'))*Math.min(1.6,odds().sum)*spot(FS.x,FS.z)*a*wx*rigVis()*(S.own.casque?1.1:1)*(S.own.thermos&&(S.hour>=20||S.hour<8)?1.12:1)*(g.rod.bo&&(g.rod.bo[0]==='*'||g.rod.bo.includes(l.id)||g.rod.bo.includes(l.as))?1.35:1)*twF*pressFactor(FS.x,FS.z)*(li.scrape?1.1:1)){const f=newFish();if(f){FS.bite=f;FS.ph='app';FS.pt=rnd(.9,2.2);FS.fa=rnd(6.28)}}
}
function showFish(b,t){if(!fishM){fishM=fishShadowMesh();fishM.traverse(o=>o.layers.set(0));W.scene.add(fishM)}
  fishM.scale.setScalar(b.cm/100);fishM.userData.swim?.(clock*11,FS.st==='fight'&&FS.fish.mode==='run'?1.4:.8);const r=.3+Math.max(0,t)*2.2;fishM.position.set(FS.x+Math.cos(FS.fa)*r,Math.min(-.12,FS.y+.02),FS.z+Math.sin(FS.fa)*r);fishM.rotation.set(0,Math.atan2(Math.sin(FS.fa),-Math.cos(FS.fa))+Math.sin(clock*9)*.12,0)}
function bite(){FS.ph='bite';FS.pt=(gear().lure.m==='leurre'||gear().lure.m==='surface'?1.35:1.8)*dif().win*(S.opt.assist?1.35:1)*(rodType(gear().rod)==='float'?1.12:1);FS.pm=FS.pt;splash(FS.x,FS.z,gear().lure.m==='surface'?1:.35);sfx('bite');try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}
function useBait(){const l=gear().lure;if(l.q&&S.qty[l.id]>0){S.qty[l.id]--;hotbar();save()}}
function loseFish(m){FS.ph=null;FS.bite=null;if(fishM){disposeFish(fishM);fishM=null}toast(m,2200);if(!S.qty[S.lure])recall(m+' Plus de '+gear().lure.n.toLowerCase()+'.')}
// à ferrage, le poisson file au large : plus il est gros, plus il s'éloigne du bord
function hookDist(k){const w=Math.max(.05,k.w),cm=Math.max(0,k.cm||0),maxD=Math.max(13,Math.min(140,gear().line.len*.75));return clamp(13+Math.pow(w,.38)*4.5+cm*.03,13,maxD)}
function hookEscape(k){
  if(FS.hole)return;
  const px=pl.x,pz=pl.z,ox=FS.x,oz=FS.z,dx=ox-px,dz=oz-pz,d0=Math.max(.01,Math.hypot(dx,dz)),target=hookDist(k),a0=Math.atan2(dz,dx);
  if(d0<target){
    let ok=false,bx=ox,bz=oz,bd=d0;
    /* cherche la direction d'eau libre la plus proche de la trajectoire du lancer */
    for(let r=target;r>=Math.min(target,d0+2);r-=1){
      for(let i=0;i<18&&!ok;i++)for(const sg of(i?[-1,1]:[0])){
        const a=a0+sg*i*.18,x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;
        if(height(x,z)<-.5){bx=x;bz=z;bd=r;ok=true;break}
      }
      if(ok)break
    }
    if(ok){FS.x=bx;FS.z=bz;FS.out=Math.max(FS.out,bd);FS.y=Math.min(FS.y,-.25);ring(ox,oz,.7);splash(bx,bz,Math.min(2.2,.8+k.w*.02));k.mode='run';k.mt=rnd(2.2,3.2)+Math.min(2,k.w*.05);if(k.w>8)toast('Il file au large !',1300),sfx('splash')}
  }
}
function strike(){
  if(FS.netReady){tryNet();return}
  if(FS.st!=='water')return;FS.swing=.35;
  if(FS.ph==='bite'){if(FS.noBait)FS.noBait=false;else useBait();const perfect=FS.pt>FS.pm*.55;if(perfect)sfx('hookStrong');else sfx('hook');FS.perfect=perfect?1:0;const b=FS.bite;FS.st='fight';FS.ph=null;FS.fish={...b,f:F[b.sp],st:perfect?.86:1,mode:'run',mt:rnd(1.2,2.4),lat:Math.random()<.5?1:-1,hx:0,hz:0,jy:0,vy:0,t:0};FS.slack=0;FS.strain=0;FS.tear=0;FS.runT=0;FS.toothT=0;FS.toothMax=rnd(7,13);FS.toothWarn=0;FS.netReady=0;FS.netT=0;FS.y=-.3;act=false;$('fname').textContent=perfect?'Plein fer !':'Ça tire !';FS.okT=clock+(perfect?1.25:.9);hookEscape(FS.fish)}
  else if(FS.ph==='app'){toast("Pas encore, il n'a rien touché.",1200)}
  else if(FS.ph){FS.ph='app';FS.pt=rnd(1.6,3);toast('Trop tôt ! Il a reculé, il va revenir.',1700)}
  else{FS.out-=.6}
}

/* ---- dents des carnassiers ---- */
const toothyFish=f=>['pike','shark','barracuda','gar','wahoo','needle','payara','piranha'].includes(f.sh)||/maski|brochet|requin|barracuda|lepisoste|wahoo|payara|piranha/.test(f.id);
function toothyTick(k,dt){
  if(!toothyFish(k.f)||activeLeader()?.leader.kind==='acier'||k.w<=6){FS.toothT=Math.max(0,(FS.toothT||0)-dt*2);return false}
  FS.toothT=(FS.toothT||0)+dt*(k.mode==='run'?1:.12)*clamp(k.w/18,.5,3);
  if(FS.toothT>3&&!FS.toothWarn){FS.toothWarn=1;toast('Il mord la ligne ! Un bas de ligne en acier empêche la coupure.',2600)}
  if(FS.toothT>FS.toothMax){sfx('snap');breakLine('Le poisson a coupé le bas de ligne !');return true}
  return false
}
function netReach(k){const ns=netStat(),gaf=S.own.gaffe&&k.w>25;return ns.reach+(gaf?2.5:0)+(boat()&&S.boat&&boat().big?4:0)}
function tryNet(){
  if(!FS.netReady)return false;
  if(FS.hole){if(FS.fish.len>1.8){toast('Le poisson est encore trop profond pour l’épuisette.',1400);return false}FS.netReady=0;FS.netT=0;FS.fish.up=0;return true}
  const d=Math.hypot(FS.x-pl.x,FS.z-pl.z);if(d>netReach(FS.fish)+1){toast('Le poisson est trop loin pour l’épuisette.',1500);return false}
  FS.netReady=0;FS.netT=0;landFish();return true
}
/* ---- combat ---- */
function fightTick(dt){/*GL:combat*/if(FS.hole){glFight(dt);return}
  const k=FS.fish,f=k.f,g=gear(),drag=dragKg(),px=pl.x,pz=pl.z;k.t+=dt;
  let dx=FS.x-px,dz=FS.z-pz,d=Math.max(.1,Math.hypot(dx,dz));dx/=d;dz/=d;
  k.mt-=dt;
  if(k.mt<=0){const r=Math.random();
    if(r<.18+.42*k.st){k.mode='run';k.mt=rnd(1.4,3.6)}
    else if(r<.3+.42*k.st&&d>9){k.mode='charge';k.mt=rnd(.8,1.9)}
    else{k.mode='rest';k.mt=rnd(1.2,3)}
    if(Math.random()<.5)k.lat*=-1;
    if(['bass','bass2','trout','tuna','pike','shark'].includes(f.sh)&&k.st>.3&&Math.random()<.3&&k.jy<=0){k.vy=rnd(2.2,3.6);splash(FS.x,FS.z,1+k.w*.03);sfx('splash')}}
  const pullBack=clamp(-axis()[0],0,1);FS.heave=lerp(FS.heave||0,pullBack,Math.min(1,dt*5));
  FS.drag=clamp((S.opt.frein??.78)*maxLoad()/g.reel.kg,.1,1);
  const P=f.f*Math.pow(k.w,.92)+.15,sz=clamp(Math.pow(k.w,.35),.6,6);
  let pull=k.mode==='run'?P*(.9+.15*Math.sin(clock*5))*(.28+.72*k.st):k.mode==='charge'?0:P*.26+k.w*.05;FS.pull=pull;
  let rad=0,T;
  const vmax=1.8+sz*1.1;
  if(k.mode==='charge'){rad=-vmax*.7}
  if(k.mode==='run')rad+=Math.min(vmax*.35,.35+sz*.22)*(.35+.65*k.st);
  if(pull>drag){T=drag;rad+=Math.min(vmax,.6+(pull-drag)/pull*vmax*1.5);FS.dragging=true}else{T=pull;FS.dragging=false}
  if(act){const v=g.reel.sp*reelK()*(turbo?1.5:1),eff=clamp(1-pull/(drag*1.25+.01),.04,1);rlV=v;
    if(k.mode==='charge'){rad=-Math.max(v,vmax*.7);if(v>=vmax*.7)T=drag*.2;FS.slack=Math.max(0,FS.slack-dt*2)}
    else{rad-=v*eff*(FS.dragging?.15:1);T=T+pull*.38+(turbo?pull*.15:0)+.1}}
  else{rlV=0;if(k.mode==='charge')FS.slack+=dt;else FS.slack=Math.max(0,FS.slack-dt)}
  if(FS.heave>.05&&k.mode!=='run'&&!FS.dragging){rad-=dif().heave*FS.heave*(1.5+g.reel.sp*.5)*clamp(1.15-pull/(drag*1.3),.15,1);T+=pull*.22*FS.heave;k.st=Math.max(0,k.st-dt*.012*FS.heave);FS.slack=Math.max(0,FS.slack-dt*1.5)}
  else if(FS.heave>.05&&k.mode==='run')T+=pull*.3*FS.heave;
  setReelSound(act?rlV:FS.dragging?2.5:0);if(FS.dragging&&Math.random()<dt*14)sfx('drag');
  if(k.jy>0||k.vy>0){k.vy-=9.8*dt*.6;k.jy+=k.vy*dt;if(k.jy<=0){k.jy=0;k.vy=0;splash(FS.x,FS.z,1.2+k.w*.03);sfx('splash')}T*=1.15}
  FS.ten=lerp(FS.ten,T,Math.min(1,dt*7));
  // fatigue
  const endu=(5.5+Math.pow(k.w,.62)*3.4)*dif().endu*(S.own.ceinture?.85:1);k.st=clamp(k.st-dt*(.12+1.05*Math.min(1.2,FS.ten/P))/endu+(k.mode==='rest'&&!act?dt*.012:0),0,1);
  // déplacement
  const lat=k.lat*(k.mode==='run'?.65:.25)*vmax*(.3+.7*k.st)*(d<6?.4:1),ox=FS.x,oz=FS.z;
  let nx=FS.x+(dx*rad-dz*lat)*dt,nz=FS.z+(dz*rad+dx*lat)*dt;
  if(height(nx,nz)>-.3&&d>3){k.lat*=-1;nx=FS.x+dx*Math.min(0,rad)*dt;nz=FS.z+dz*Math.min(0,rad)*dt;if(height(nx,nz)>-.12&&rad>0){nx=FS.x;nz=FS.z}}
  {const X=nx-px,Z=nz-pz,D=Math.hypot(X,Z)||.01,mn=Math.min(3.2,1.7+Math.min(3,k.cm/100)*.45);if(D<mn){nx=px+(D>.3?X/D:-Math.sin(pl.yaw))*mn;nz=pz+(D>.3?Z/D:-Math.cos(pl.yaw))*mn}} // jamais sous les pieds
  FS.x=nx;FS.z=nz;k.hx=lerp(k.hx,(nx-ox)/dt,.1);k.hz=lerp(k.hz,(nz-oz)/dt,.1);
  const wd=-height(FS.x,FS.z),ty=d<9||k.st<.25?-.12:-Math.min(wd-.3,.5+d*.05+k.st*1.5);FS.y=k.jy>0?k.jy:lerp(Math.min(FS.y,-.05),ty,Math.min(1,dt*1.5));
  if(Math.random()<dt*(FS.y>-.5?5:1.5)){ring(FS.x,FS.z,.5+sz*.2);if(FS.y>-.4&&Math.random()<.4)splash(FS.x,FS.z,.3+sz*.12)}
  // l'embarcation est tirée
  if(S.boat){const b=boat(),q=FS.ten*2.2/(b.mass)*dt;bt.px=(bt.px||0)+dx*q;bt.pz=(bt.pz||0)+dz*q}
  showFight();
  // forcer pendant une course déchire la prise ; un court délai laisse le temps de réagir
  if(k.mode==='run'){FS.runT+=dt;if(FS.runT>.45&&(act||FS.heave>.35))FS.tear+=dt*dif().tear*(act&&FS.heave>.35?1.6:1)*lineMat(g.line).tear}else{FS.runT=0;FS.tear=Math.max(0,FS.tear-dt*.035)}
  if(FS.tear>=1){sfx('snap');recall("Décroché ! Lâche quand il court.");return}
  // second souffle près du quai
  if(!k.wind&&dif().wind&&d<9&&k.st<.45&&k.w>.35){k.wind=1;if(Math.random()<.7){k.st=Math.min(1,k.st+dif().wind);k.mode='run';k.mt=rnd(1.6,3);sfx('splash');splash(FS.x,FS.z,1.5);toast('Second souffle !',1100)}}
  if(toothyTick(k,dt))return;
  // ruptures
  const load=FS.ten/maxLoad();if(load>1)FS.strain+=((load-1)*2+.14)*dt*dif().strain*lineMat(g.line).strain;else FS.strain=Math.max(0,FS.strain-dt*.5);
  if(lineOut()>g.line.len){sfx('snap');breakLine('Bobine vide, la ligne a cassé !');return}
  if(FS.strain>1){sfx('snap');breakLine('La ligne a cassé ! Lâche quand il tire.');return}
  if(FS.slack>dif().slack){k.st=0;recall("Décroché ! Mouline quand il fonce vers toi.");return}
  const ns=netStat(),gaf=S.own.gaffe&&k.w>25,reach=netReach(k);
  if(FS.netReady){
    FS.netT-=dt;
    if(k.mode==='run'||d>reach+1.5||FS.netT<=0){FS.netReady=0;FS.netT=0;k.mode='run';k.mt=rnd(1.2,2);k.st*=.85;k.nb=(k.nb||0)+1;toast('Il repart ! Ramène-le encore.',1400)}
  }else if(d<reach){
    k.near=(k.near||0)+dt;
    const tired=k.st<(gaf?.5:ns.ease)||k.w<.7||k.near>2.2+Math.min(3,k.w*.02)||(k.nb||0)>=2&&k.near>.8;
    if(k.w<2)landFish();
    else if(tired){FS.netReady=1;FS.netT=2.4+ns.ease*2;toast('Épuisette prête : clique, F ou E pour sortir le poisson.',2200);sfx('ui')}
    else if(k.mode!=='run'&&(k.nb||0)<2){k.nb=(k.nb||0)+1;k.mode='run';k.mt=rnd(1.2,2);k.st*=.8;k.surge=k.mt}
  }
  if(k.surge>0){k.surge-=dt;if(d<reach+6){const v=(1.6+sz*.5)*dt,X=FS.x+dx*v,Z=FS.z+dz*v;if(height(X,Z)<-.3){FS.x=X;FS.z=Z}}}
}
function showFight(){const k=FS.fish;showFish(k,0);const s=Math.hypot(k.hx,k.hz);fishM.position.set(FS.x,FS.y-(k.jy>0?0:.05),FS.z);
  if(s>.1)k.yaw=Math.atan2(-k.hz,k.hx);fishM.rotation.set(k.st<.15?.9:0,(k.yaw||0)+Math.sin(clock*(k.mode==='run'?16:7))*.16,k.jy>0?clamp(k.vy*.35,-.9,.9):0)}
function breakLine(m){const l=gear().lure;if(!l.q&&l.price&&!(S.own.coffre&&Math.random()<.5)){S.qty[l.id]=Math.max(0,S.qty[l.id]-1);m+=' Leurre perdu.'}recall(m);hotbar();save()}
function landFish(){
  pressAdd(pressKey(FS.x,FS.z),.5);
  const k=FS.fish,fish={sp:k.sp,w:k.w,cm:k.cm,o:S.place,...(k.ill?{ill:1}:{}),...(k.ou?{ou:k.ou}:{})};if(!k.ill)CPT.prise(fish,k.adm);FS.st='catch';FS.ten=0;rlV=0;setReelSound(0);sfx(FS.perfect?'catchPerfect':'catch');splash(FS.x,FS.z,1);CHAT.sys(`Tu as pris : ${F[k.sp].n}, ${kg(k.w)}`);G.last=[k.sp,k.w,k.cm,((G.last&&G.last[3])||0)+1];
  disposeFish(fishM);fishM=fishMesh(k.sp);/*VQ:habit*/if(k.ou)modAll('habille',fishM,k.ou,k.sp);W.cam.add(fishM);fishM.traverse(o=>o.layers.set(1));act=false;exitLock();
  const xp=Math.round((k.f.x*(.6+k.w/k.f.w[1]*2)+(PLACES[S.place].lv>2?6*PLACES[S.place].lv**1.05:0))*(S.own.guide?1.25:1)*(1+modStat('xp'))),done=fn=>{disposeFish(fishM);fishM=null;$('catch').classList.add('hide');fn();
    const r=S.log[fish.sp]||(S.log[fish.sp]={n:0,max:0,cm:0});r.n++;if(fish.w>r.max){r.max=fish.w;r.cm=fish.cm}if(isTrophy(fish.sp,fish.w))S.trophies++;recall();save();wantLock()};
  const ev=rel=>{let exEv;const z=spotAt(FS.x,FS.z);exEv={sp:fish.sp,w:fish.w,cm:fish.cm,trophy:isTrophy(fish.sp,fish.w),place:S.place,spot:z?z.n:null,dock:S.boat?null:S.dock,lure:S.lure,hour:S.hour,weather:S.weather,boat:S.boat,release:!!rel,ill:!!fish.ill,ou:fish.ou||null,fish,friends:NET.peers?NET.peers.size:0};QUESTS.on('catch',exEv);EX.on('catch',exEv);EV('catch',exEv)};
  catchCard(fish,{keep(){if(coolerKg()+fish.w>coolerCap())return;done(()=>{S.cooler.push(fish);addXp(xp);ev(0)})},release(){done(()=>{addXp(Math.round(xp*releaseXpMult()));ev(1)})}});
  setTimeout(()=>{const b=$('ckeep');(b&&!b.disabled?b:$('crel'))?.focus()},350);
}

/* ---- embarcations et déplacement ---- */
const onDock=(d,x,z,m=0)=>{const a=(x-d.x)*d.dx+(z-d.z)*d.dz,b=Math.abs((x-d.x)*d.dz-(z-d.z)*d.dx);return a>-1&&a<d.len+m&&b<d.w/2+m};
const theDock=()=>W.docks[S.dock]||W.docks[0];
const nearDock=(x,z,R=45)=>{let b=null,q=R;for(const d of W.docks){const l=Math.min(Math.hypot(x-d.ex,z-d.ez),Math.hypot(x-d.x,z-d.z));if(l<q){q=l;b=d}}return b};
const nearQuay=()=>S.boat?!!nearDock(bt.x,bt.z):G.ride?!!nearDock(pl.x,pl.z):true;
function toDock(i=S.dock){BK.on=0;for(const o of ST.list.filter(o=>o.b!==undefined))stRemove(o);const od=S.dock;S.dock=W.docks[i]?i:0;S.boat=null;S.riding=null;G.ride=null;const d=theDock();if(playing)QUESTS.on('dock',{place:S.place,i:S.dock,n:od!==S.dock});pl.x=d.x+d.dx*d.len*.72;pl.z=d.z+d.dz*d.len*.72;pl.yaw=Math.atan2(-d.dx,-d.dz);pl.pitch=-.08;moor();if(vh.g)vh.g.visible=!!vh.id}
function moor(){ // amarre la dernière embarcation utilisée au quai courant
  /*GL:amarre*/if(w_ice){if(bt.g)W.scene.remove(bt.g);bt.g=null;bt.id=null;return}
  let id=S.last;if(!id||!S.own[id])id=BOATS.filter(b=>S.own[b.id]&&(!b.big||PLACES[S.place].big)).pop()?.id;const b=BOATS.find(q=>q.id===id);
  if(!b||(b.big&&!PLACES[S.place].big)){if(bt.g)W.scene.remove(bt.g);bt.g=null;bt.id=null;return}
  setBoat(id);bt.v=0;bt.px=bt.pz=0;/*QA:place*/if(qaMoor(id,theDock()))return;const d=theDock(),off=d.w/2+(b.big?({hauturier:2.6,yacht:3,cata:4.4,chalutier:4,mega:5}[id]||/*OB:ecart*/b.off||3.4):1.5);
  bt.h=Math.atan2(-d.dx,-d.dz);const sx=-d.dz,sz=d.dx;let t=d.len-(b.big?-3:2.5)+/*OB:avance*/(b.quai||0);
  const at=k=>{bt.x=d.x+d.dx*k+sx*off;bt.z=d.z+d.dz*k+sz*off};at(t);while(height(bt.x,bt.z)>-b.dr-.2&&t<d.len+60)at(++t)}
function setBoat(id){if(bt.id===id&&bt.g&&bt.g.parent===W.scene)return;if(bt.g)W.scene.remove(bt.g);bt.id=id;bt.g=boatMesh(id);modAll('dress',bt.g,'boat',id,null);W.scene.add(bt.g)}
/* véhicules : vh.x,z position, h cap, v vitesse, y hauteur, vy vitesse verticale */
const vh={x:0,z:0,y:0,vy:0,h:0,v:0,st:0,id:null,g:null,lean:0,rx:0,rz:0};
const veh=()=>byId(VEHICLES,S.riding);
const vDef=()=>byId(VEHICLES,vh.id);
function setVeh(id){if(vh.g)W.scene.remove(vh.g);vh.id=id;vh.g=id?vehicleMesh(id):null;if(id)modAll('dress',vh.g,'veh',id,null);if(vh.g)W.scene.add(vh.g)}
function freeSpot(x,z,yaw){for(let r=2.2;r<16;r+=1.2)for(let i=0;i<12;i++){const a=yaw+i*.524,X=x-Math.sin(a)*r,Z=z-Math.cos(a)*r,h=/*GL:place1*/glH(X,Z);if(h>.25&&h<30&&!solid(X,Z,1.1)&&!W.docks.some(d=>onDock(d,X,Z,.8)))return[X,Z]}return null}
// place libre la plus proche d'un sentier, et cap qui le suit
function roadSpot(x,z){let b=null,bs=-1e9;for(let R=2;R<26;R+=1.6)for(let i=0;i<20;i++){const a=i*.314,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R,h=/*GL:place2*/glH(X,Z);if(h<.3||h>30||solid(X,Z,1.5)||W.docks.some(d=>onDock(d,X,Z,1)))continue;const s=trail(X,Z)*14-R;if(s>bs){bs=s;b=[X,Z]}}
  if(!b)return null;let H=0,hs=-1e9;for(let i=0;i<24;i++){const h=i*.2618;let s=0;for(let d=3;d<34;d+=3){const X=b[0]-Math.sin(h)*d,Z=b[1]-Math.cos(h)*d;if(/*GL:place3*/glH(X,Z)<.1||solid(X,Z,1)){s-=(34-d)*.12;break}s+=trail(X,Z)}if(s>hs){hs=s;H=h}}return[b[0],b[1],H]}
const vehNear=()=>vh.id&&!S.riding&&!S.boat&&!G.ride&&!IN.on&&Math.hypot(vh.x-pl.x,vh.z-pl.z)<4.5;
const lineBusy=()=>{if(FS.st==='fight'||FS.st==='catch'){toast("Finis d'abord ton combat !",1500);return true}if(FS.st!=='idle')recall();return false};
function vehKey(id){
  if(lineBusy())return;
  if(S.riding){const s=freeSpot(vh.x,vh.z,vh.h+1.57);if(!s)return;S.riding=null;vh.v=0;pl.x=s[0];pl.z=s[1];pl.y=ground(s[0],s[1])+1.7;pl.yaw=vh.h;setMotor(0);save();return}
  if(S.boat||G.ride){toast("Débarque d'abord sur la terre ferme.",1600);return}
  if(IN.on)inLeave();
  if(!id&&vh.id&&Math.hypot(vh.x-pl.x,vh.z-pl.z)<7)id=vh.id;
  id=id||S.lastVeh;if(!id||!S.own[id])id=VEHICLES.filter(v=>S.own[v.id]).pop()?.id;
  if(!id){openT('shop');shopTab='vehicles';renderPanel();return}
  if(vh.id!==id||Math.hypot(vh.x-pl.x,vh.z-pl.z)>7){let s=roadSpot(pl.x,pl.z);if(!s){const d=nearDock(pl.x,pl.z,1e4)||theDock();s=roadSpot(d.x-d.dx*4,d.z-d.dz*4)}if(!s){toast("Pas assez de place ici.",1500);return}setVeh(id);vh.x=s[0];vh.z=s[1];vh.h=s[2];vh.st=vh.rx=vh.rz=0;vh.y=ground(vh.x,vh.z)}
  S.riding=S.lastVeh=id;vh.v=0;vh.vy=0;pl.yaw=vh.h;pl.pitch=-.12;toast(veh().n,1300);save()}
function vehTickMove(dt,f,s,brake){
  const q=veh(),sx=Math.sin(vh.h),cz=Math.cos(vh.h),air=vh.y>ground(vh.x,vh.z)+.12,off=/*GL:adherence*/q.neige?(w_ice?1:.3):(w_ice?.72:1)*(1-.28*(1-trail(vh.x,vh.z))*(q.id==='vtt'||q.id==='sxs'?.3:1));
  const gA=ground(vh.x-sx,vh.z-cz),gB=ground(vh.x+sx,vh.z+cz),slope=(gA-gB)/2;
  if(!air){const boost=key.ShiftLeft||key.ShiftRight?1:.72,tv=f>0?q.sp*off*boost*f:f<0?(vh.v>.6?0:-q.sp*.22):0,ac=f<0&&vh.v>.6?q.acc*2.2:f?q.acc:q.acc*.45;
    vh.v+=clamp(tv-vh.v,-ac*dt,ac*dt)-slope*6*dt;if(brake)vh.v-=clamp(vh.v,-q.acc*3*dt,q.acc*3*dt);if(!f&&Math.abs(vh.v)<.15&&Math.abs(slope)<.25)vh.v=0}
  vh.st=lerp(vh.st,s,Math.min(1,dt*7));
  const k=vh.v/q.sp,dh=-vh.st*q.turn*dt*clamp(Math.abs(vh.v)/1.8,0,1)*(vh.v<0?-1:1)*(1-.45*Math.abs(k))*(air?.3:1);vh.h+=dh;pl.yaw+=dh;
  const nx=vh.x-Math.sin(vh.h)*vh.v*dt,nz=vh.z-Math.cos(vh.h)*vh.v*dt,hn=height(nx,nz),wide=q.id==='pickup'||q.id==='sxs'?1.1:.55;
  const wet=hn<-.25&&walkHeight(nx,nz)===null,tree=solid(nx,nz,wide),steep=(ground(nx,nz)-ground(vh.x,vh.z))/Math.max(.02,Math.hypot(nx-vh.x,nz-vh.z))>1.1&&vh.v>0;
  const free=(x,z)=>!(height(x,z)<-.25&&walkHeight(x,z)===null)&&!solid(x,z,wide)&&Math.hypot(x,z)<W.lim&&(ground(x,z)-ground(vh.x,vh.z))/Math.max(.02,Math.hypot(x-vh.x,z-vh.z))<1.1;
  let slid=false;
  if(!wet&&!tree&&!steep&&Math.hypot(nx,nz)<W.lim){vh.x=nx;vh.z=nz}
  else if(vh.v>0&&f>=0){ // glisse le long de l'obstacle au lieu de rester collé
    const side=vh.st>.1?-1:vh.st<-.1?1:0;for(const a of side?[side*.5,side*1,side*1.5,-side*.7,-side*1.4]:[.5,-.5,1,-1,1.5,-1.5]){const h=vh.h+a,d=Math.max(.05,vh.v*dt),X=vh.x-Math.sin(h)*d,Z=vh.z-Math.cos(h)*d;if(free(X,Z)){vh.x=X;vh.z=Z;const t=Math.sign(a)*Math.min(Math.abs(a),dt*2.6);vh.h+=t;pl.yaw+=t;if(vh.v>q.sp*.45)PAD.rumble?.(.5,.4,120);vh.v*=1-Math.min(.9,dt*(1.2+Math.abs(a)*1.6));slid=true;break}}}
  if(!slid&&(wet||tree||steep||Math.hypot(nx,nz)>=W.lim)){if(Math.abs(vh.v)>4){sfx(wet?'splash':'plop');toast(wet?"Dans l'eau ? Mauvaise idée.":tree?'Ouch !':'Trop à pic !',1100);PAD.rumble?.(.8,.6,250)}vh.v*=-.3;
    if(tree){for(let i=0;i<8;i++){const a=i*.785;const X=vh.x+Math.cos(a)*.4,Z=vh.z+Math.sin(a)*.4;if(!solid(X,Z,wide)){vh.x=X;vh.z=Z;break}}}}
  const w=walkHeight(vh.x,vh.z),g=Math.max(ground(vh.x,vh.z),w??-9);vh.vy-=9.8*dt;const py=vh.y;vh.y+=vh.vy*dt;
  if(vh.y<=g){if(vh.air>.6)QUESTS.on('jump',{air:vh.air});vh.air=0;vh.vy=Math.max(0,Math.min(7,(g-py)/dt))*(Math.abs(vh.v)>6?.92:0);vh.y=g}else if(vh.y<g+.06&&vh.vy<1)vh.y=g;else vh.air=(vh.air||0)+dt;
  vh.lean=lerp(vh.lean,(q.id.startsWith('velo')||q.id==='ebike'||q.id.startsWith('moto'))?-vh.st*clamp(k*1.4,0,.5):vh.st*k*.05,Math.min(1,dt*5));
  setMotor(q.mot?.1+.9*Math.min(1,Math.abs(k)*.85+(f>0?.15:0)):0,q.id.startsWith('moto')?'moto':q.id==='pickup'?'auto':'vtt')
}
const G={
  nearQuay,
  ride:null,last:null,seat:1,
  gearChanged(){},
  sold(id){if(vh.id===id)setVeh(null);if(bt.id===id&&!S.boat)moor();if(/^porte/.test(id)){const l=ST.list.filter(o=>o.b===undefined);if(l.length>stMax())stRemove(l[l.length-1])}},
  selectLure(id){if(FS.st!=='idle'&&FS.st!=='charge'){toast("Ramène ta ligne avant de changer.",1600);return}if(!S.qty[id])return;if(id!=='ver'&&!(S.carry||[]).includes(id)){toast("Ce leurre est au coffre. Ouvre Équipement pour le mettre dans ta boîte.",2200);return}S.lure=id;FS.st='idle';hotbar();save();const l=gear().lure;toast(l.n,1100)},
  launch(id){/*GL:lance*/if(w_ice){toast("C'est gelé dur. Ici, on marche sur l'eau.",2200);return}const b=BOATS.find(q=>q.id===id);if(b.big&&!PLACES[S.place].big){toast("Trop gros pour ce plan d'eau.",2200);return}
    if(!nearQuay()){toast("Reviens d'abord près d'un quai.",2000);return}const d=nearDock(pl.x,pl.z,90)||theDock();recall();bkOff();S.dock=d.i;S.riding=null;G.ride=null;S.last=id;S.boat=null;if(bt.g)W.scene.remove(bt.g);bt.id=null;moor();S.boat=id;pl.yaw=bt.h;pl.pitch=-.12;closePanel();sfx('splash');toast(b.n,1600);save()},
  toQuay(i){recall();if(i===undefined){let q=1e9;for(const d of W.docks){const l=Math.hypot(pl.x-d.ex,pl.z-d.ez);if(l<q){q=l;i=d.i}}}S.hour=(S.hour+.5)%24;toDock(i);closePanel();toast(theDock().n,1700);save()},
  travel(id,free){stClear();const c=free?0:travCost(id);if(S.money<c)return;S.money-=c;recall();S.boat=null;S.riding=null;G.ride=null;S.dock=0;setVeh(null);W.guest=!!free&&S.lv<PLACES[id].lv;S.place=id;if(!free){(S.vus=S.vus||{})[id]=1}S.hour+=1;bt.g&&W.scene.remove(bt.g);bt.g=null;bt.id=null;worldBuild(id);QUESTS.on('travel',{id});EV('travel',{id});toDock();closePanel();FS.leader=1.5;toast(PLACES[id].n,2400);save()},
  sleep(){closePanel();wmSleep()},
  reload(){recall();stClear();S.boat=null;if(W.place!==S.place)worldBuild(S.place);else{modAll('leave',S.place);SPOT.clear();EX.build();modAll('enter',S.place)}toDock();refreshGear();hotbar();hud()},
  board(id){if(lineBusy())return;NET.pickSeat?.(id);const t=NET.rideAt(id);if(!t){toast('Trop loin, rapproche-toi.',1500);return}S.boat=null;S.riding=null;G.ride=id;G.lost=0;pl.yaw=t.h;pl.pitch=-.1;closePanel();toast('À bord avec '+(NET.nameOf?.(id)||'ton ami'),1800)},
  unboard(){if(!G.ride)return;recall();const v=NET.rideAt(G.ride);G.ride=null;if(v&&v.veh){const s=freeSpot(pl.x,pl.z,pl.yaw);if(s){pl.x=s[0];pl.z=s[1];return}}const d=nearDock(pl.x,pl.z,1e4);toDock(d.i);toast(d.n,1200)},
  takeHelm(id,x,z,h){recall();G.ride=null;S.riding=null;setBoat(id);S.boat=id;bt.x=x;bt.z=z;bt.h=h;bt.v=0;bt.px=bt.pz=0;pl.yaw=h;G.guestBoat=!S.own[id];toast('Tu as la barre !',2000)},
  giveHelm(peer){recall();S.boat=null;G.ride=peer;G.lost=0;if(bt.g){W.scene.remove(bt.g);bt.g=null;bt.id=null}toast('Tu passes la barre.',1800)},
  nextLure(n){const o=hotLures(),i=o.findIndex(l=>l.id===S.lure);G.selectLure(o[(i+n+o.length)%o.length].id)},
  left(){const n=v=>Math.round(v*100)/100;return{pb:bt.g&&!S.boat&&bt.id&&(S.own[bt.id]||G.guestBoat)?[bt.id,n(bt.x),n(bt.z),n(bt.h),0]:null,pv:vh.g&&vh.id&&!S.riding?[vh.id,n(vh.x),n(vh.z),n(vh.h),0]:null,sp:ST.list.filter(o=>o.b===undefined).map(o=>[n(o.x),n(o.y),n(o.z),n(o.h),n(o.lx),n(o.lz),o.fish?1:0,o.rod])}},
  net(){if(IN.on)return{p:S.place,x:Math.round(IN.x*100)/100,y:0,z:Math.round(IN.z*100)/100,w:Math.round(pl.yaw*100)/100,st:'idle',b:null,v:null,r:null,s:0,l:null,c:G.last,d:S.day,h:S.hour,we:S.weather,in:1,...G.left()};const l=FS.st==='water'||FS.st==='fight'||FS.st==='fly';const n=v=>Math.round(v*100)/100;return{p:S.place,x:n(pl.x),y:n(S.boat?pl.y-(boat().big?1.68:1.15):S.riding?pl.y-1.32:pl.y-1.68),z:n(pl.z),w:n(pl.yaw),st:FS.st,b:S.boat?[S.boat,n(bt.x),n(bt.z),n(bt.h),n(bt.v)]:null,v:S.riding?[S.riding,n(vh.x),n(vh.z),n(vh.h),n(vh.v)]:null,r:G.ride||null,s:G.seat,l:l?[n(FS.x),n(FS.y),n(FS.z)]:null,c:G.last,d:S.day,h:n(S.hour),we:S.weather,mv:pl.mv||0,...G.left(),rd:S.rod,re:S.reel,lu:S.lure,dk:BK.on&&bkMast()?[BK.x,BK.y,BK.z].map(v=>Math.round(v*50)/50):undefined,tr:S.boat?ST.list.filter(o=>o.b!==undefined).map(o=>[o.b,o.rod,o.fish?1:0,Math.round(o.L)]):undefined}},
  setLook(i){if(meAv){W.scene.remove(meAv);meAv=null}},
  visit(place,x,z,inside){const P=PLACES[place];if(!P)return;if(place!==S.place){const c=travCost(place);if(P.lock&&!S.own[P.lock]){toast("Tu ne connais pas encore le chemin pour aller là.",2600);return}if(S.lv<P.lv){toast(`${P.n} : il te faut le niveau ${P.lv}.`,2600);return}if(S.money<c){toast(`Le voyage vers ${P.n} coûte ${fmt(c)}. Il te manque ${fmt(c-S.money)}.`,3200);return}G.travel(place);if(S.place!==place)return}if(inside){recall();S.boat=null;S.riding=null;G.ride=null;inEnter();return}const d=nearDock(x,z,1e4);if(d)toDock(d.i)},
  seatWorld(i){const g=S.boat?bt.g:S.riding?vh.g:null;if(!g)return null;const q=S.boat?boatSeats(S.boat):g.userData.seats,s=q[i]||q[q.length-1];_e.set(s[0],s[1],s[2]).applyMatrix4(g.matrixWorld);return{x:_e.x,y:_e.y,z:_e.z}},
  restart(){toDock();recall()}
};
function rollWeather(){S.weather=wmRoll();S.nextW=rnd(4,9)}
function boatKey(){if((FS.st==='fight'||FS.st==='catch')&&lineBusy())return;
  if(BK.on||S.boat||G.ride){const m=bkMast();if(m){if(bkAshore())return;const R=bkReach(m.id)+6;if(m.me&&S.boat&&!BK.on&&bkCan(S.boat)&&!nearDock(bt.x,bt.z,R)){bkUse();return}if(!nearDock(m.g.position.x,m.g.position.z,R)){toast('Approche de la rive ou d\'un quai pour débarquer. La carte ramène au quai.',2600);return}bkOff()}}
  else if(bkBoard())return;if(IN.on||lineBusy())return;
  if(G.ride){G.unboard();return}
  if(S.riding)vehKey();if(S.riding)return;
  if(S.boat){const d=nearDock(bt.x,bt.z);if(d){toDock(d.i);toast(d.n,1300);save()}else openPanel('map');return}
  const f=NET.nearBoat?.(pl.x,pl.z);if(f){G.board(f.id);return}
  /*GL:bateau*/if(w_ice){toast("Pas de bateau sur la glace. Une motoneige, par contre…",2200);return}
  if(bt.id&&S.own[bt.id]){if(nearDock(pl.x,pl.z,60))G.launch(bt.id);else toast(`Ton bateau est à ${Math.round(Math.hypot(bt.x-pl.x,bt.z-pl.z))} m d'ici. À un quai, tu peux le faire venir.`,2600)}else toast("Tu n'as pas de bateau. Josée en vend au quai principal.",2200)
}
function useKey(){if(FS.netReady){tryNet();return}if(IN.on){inUse();return}if(S.riding){vehKey();return}if((S.boat||G.ride)&&bkUse())return;if(stTake())return;if(modOne('use'))return;{const p=!S.boat&&!G.ride&&SPOT.at();if(p){p.go();return}}if(EX.use())return;if(vehNear()){vehKey(vh.id);return}if(near()==='casino'){inEnter();return}const f=NET.nearBoat?.(pl.x,pl.z);const n=near();if(n)openT(n);else if(bkBoard())return;else if(!S.boat&&!G.ride&&f)G.board(f.id)}
const axis=()=>{const m=PAD.move||{x:0,y:0},f=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0),s=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0);return[clamp(f+(PAD.on?m.y:0),-1,1),clamp(s+(PAD.on?m.x:0),-1,1)]};
let tp=false; // vue à la troisième personne
function moveTick(dt){
  let[f,s]=axis();bt.t+=dt;pl.mv=0;
  if(BK.on){bkMove(dt,f,s);f=s=0}
  if(S.boat){
    const b=boat(),h0=bt.h;const fight=FS.st==='fight';if(f<-.2)BK.cru=0;if(BK.cru&&f<=.05)f=BK.cru/b.sp;
    if(fight)f=0; // a fish on the line: no throttle forward or reverse, steering still works
    if(fight&&f<0)f*=.4;bt.v+=(f*(f<0?.4:1)*b.sp*(fight?.4:1)-bt.v)*Math.min(1,dt*b.acc/b.sp*1.4);bt.h-=s*b.turn*dt*clamp(.35+Math.abs(bt.v)/b.sp,0,1)*(bt.v<-.2?-1:1);
    bt.px=(bt.px||0)*(1-dt*.5);bt.pz=(bt.pz||0)*(1-dt*.5);
    const nx=bt.x-Math.sin(bt.h)*bt.v*dt+bt.px*dt,nz=bt.z-Math.cos(bt.h)*bt.v*dt+bt.pz*dt,bow=Math.sign(bt.v||1)*(b.big?5:1.6);
    const hit=W.docks.some(d=>onDock(d,nx-Math.sin(bt.h)*bow*.7,nz-Math.cos(bt.h)*bow*.7,.5))&&!W.docks.some(d=>onDock(d,bt.x-Math.sin(bt.h)*bow*.7,bt.z-Math.cos(bt.h)*bow*.7,.5));
    const ok=!hit&&height(nx,nz)<-b.dr*.8&&height(nx-Math.sin(bt.h)*bow,nz-Math.cos(bt.h)*bow)<-b.dr*.6,lim=Math.hypot(nx,nz)<W.limB;
    if(ok&&lim){bt.x=nx;bt.z=nz}else{if(Math.abs(bt.v)>1)toast(!lim?"C'est assez loin pour aujourd'hui":hit?'Attention au quai !':'Trop peu profond',1500);bt.v*=-.25;bt.px=bt.pz=0;BK.cru=0;
      if(!ok&&!hit&&height(bt.x,bt.z)>-b.dr*.8){const e=2,gx=height(bt.x+e,bt.z)-height(bt.x-e,bt.z),gz=height(bt.x,bt.z+e)-height(bt.x,bt.z-e),q=Math.hypot(gx,gz)||1;bt.x-=gx/q*dt*3;bt.z-=gz/q*dt*3}}
    pl.yaw+=bt.h-h0;
    if(typeof wake==='function'){if(Math.abs(bt.v)>.6)wake(bt.x,bt.z,bt.h,bt.v,b.big?2.4:b.id.startsWith('kayak')||b.id==='canot'?.5:1)}
    else if(Math.abs(bt.v)>2&&Math.random()<dt*14){const L=b.big?5:2;ring(bt.x+Math.sin(bt.h)*L,bt.z+Math.cos(bt.h)*L,1.2+bt.v*.09)}
    const u=bt.g.userData;if(u.paddle){u.py??=u.paddle.position.y;u.paddle.position.y=lerp(u.paddle.position.y,u.py-(Math.abs(bt.v)>.15?0:.2),.1);if(Math.abs(bt.v)>.15){u.paddle.rotation.z=Math.sin(bt.t*3.2)*.42;u.paddle.rotation.y=Math.cos(bt.t*3.2)*.3}}
    if(u.motor)u.motor.rotation.y=lerp(u.motor.rotation.y,s*.45,.15);if(u.crank)u.crank.rotation.x-=bt.v*dt*2;if(u.steer)u.steer.rotation.y=lerp(u.steer.rotation.y,-s*.5,.15);
    setMotor(['kayak','kayak2','canot','pedalo'].includes(b.id)?0:.12+.88*Math.abs(bt.v)/b.sp,b.id==='jet'?'jet':'bateau');
  }else if(S.riding){if(PAD.on&&PAD.throttle)f=clamp(f+PAD.throttle,-1,1);vehTickMove(dt,f,s,key.Space);pl.mv=Math.abs(vh.v)}
  else if(G.ride){setMotor(0)}
  else{
    setMotor(0);
    if(f||s){const v=(key.ShiftLeft||key.ShiftRight||PAD.fast?6.5:3.6)*(S.own.bottes?1.25:1)*(1+modStat('vitesse'))*dt/Math.max(1,Math.hypot(f,s)),sy=Math.sin(pl.yaw),cy=Math.cos(pl.yaw);let dx=(-sy*f+cy*s)*v,dz=(-cy*f-sy*s)*v;const slow=FS.st==='fight'?.28:1;dx*=slow;dz*=slow;
      if(FS.st!=='catch'){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
        for(let i=0;i<n;i++){const h0=walkHeight(pl.x,pl.z),okp=(x,z)=>{if(Math.hypot(x,z)>W.lim)return false;const h=walkHeight(x,z);return h!==null&&(h0===null||h-h0<.5+JP.y)};
          const go=(a,b)=>{const p=pushOut(pl.x+a,pl.z+b,.3);if(!okp(p[0],p[1]))return false;pl.x=p[0];pl.z=p[1];return true};
          if(!go(dx/n,dz/n)&&!go(dx/n,0)&&!go(0,dz/n)&&h0===null){pl.x+=dx/n;pl.z+=dz/n}}
        {const o=pl.bob;pl.bob+=v*2.6*slow;if(Math.floor(o/6.28)!==Math.floor(pl.bob/6.28))sfx('step')}pl.mv=v/dt;const c=W.casinoF;if(c&&f>0&&FS.st==='idle'){const a=pl.x-c.x,b=pl.z-c.z,u=a*c.c-b*c.q,w=a*c.q+b*c.c;if(Math.abs(u)<.9&&w>1&&w<1.95&&(-Math.sin(pl.yaw)*c.q-Math.cos(pl.yaw)*c.c)<-.5)inEnter()}}}
  }
  const dv=S.riding?Math.abs(vh.v):S.boat?Math.abs(bt.v):0;G.dist=(G.dist||0)+dv*dt;if(G.dist>25){QUESTS.on(S.riding?'ride':'sail',{id:S.riding||S.boat,dist:G.dist});G.dist=0}
  
  if(!locked&&edge.x&&!panelOpen&&FS.st!=='catch')pl.yaw-=edge.x*dt*1.7;
  pl.pitch=clamp(pl.pitch,-1.2,1.1);
}
const _e=new V3();
const waveAt=(x,z)=>typeof waveY==='function'?waveY(x,z):0;
let meAv=null,fov=65;
const still=()=>calm||!S.opt.sway;
function placeCam(dt){
  if(bt.g){const b=byId(BOATS,bt.id),k=still()?0:1,t=bt.t,v=S.boat?bt.v:0,L=b.big?5:1.4,sx=Math.sin(bt.h),cz=Math.cos(bt.h);
    const a=waveAt(bt.x-sx*L,bt.z-cz*L),c=waveAt(bt.x+sx*L,bt.z+cz*L),d=waveAt(bt.x+cz*L*.5,bt.z-sx*L*.5),e=waveAt(bt.x-cz*L*.5,bt.z+sx*L*.5),damp=b.big?.55:.85,sm=Math.min(1,dt*5);
    bt.wy=lerp(bt.wy||0,((a+c+d+e)/4*damp+Math.sin(t*1.1)*.02)*k,sm);bt.wp=lerp(bt.wp||0,(Math.atan2(a-c,2*L)*damp+Math.sin(t*.9)*.008)*k,sm);bt.wr=lerp(bt.wr||0,(Math.atan2(d-e,L)*damp*.7+Math.sin(t*1.3+1)*.012)*k,sm);
    W.masks=['chaloupe','canot','zodiac','bass','kayak','kayak2'].includes(bt.id)?[{x:bt.x,z:bt.z,h:bt.h,l:{kayak:.6,kayak2:.6,canot:1.9,chaloupe:1.7,zodiac:1.5,bass:2}[bt.id],w:{kayak:.24,kayak2:.28,canot:.34,chaloupe:.62,zodiac:.5,bass:.8}[bt.id]}]:[];bt.g.position.set(bt.x,bt.wy,bt.z);bt.g.rotation.set(bt.wp+v/b.sp*(b.sp>6?.06:.01),bt.h,bt.wr,'YXZ')}
  if(vh.g){const q=vDef(),l=q.wb/2,sx=Math.sin(vh.h),cz=Math.cos(vh.h),G1=(x,z)=>Math.max(ground(x,z),walkHeight(x,z)??-9),air=vh.y>G1(vh.x,vh.z)+.15;
    const a=G1(vh.x-sx*l,vh.z-cz*l),c=G1(vh.x+sx*l,vh.z+cz*l),d=G1(vh.x+cz*.5,vh.z-sx*.5),e=G1(vh.x-cz*.5,vh.z+sx*.5),two=q.id.startsWith('velo')||q.id==='ebike'||q.id.startsWith('moto');
    vh.rx=lerp(vh.rx,air?clamp(vh.vy*.04,-.35,.35):Math.atan2(a-c,q.wb),Math.min(1,dt*(air?2:9)));vh.rz=lerp(vh.rz,two?(S.riding?vh.lean:.16):Math.atan2(d-e,1)+vh.lean,Math.min(1,dt*8));
    vh.g.position.set(vh.x,vh.y,vh.z);vh.g.rotation.set(vh.rx,vh.h,vh.rz,'YXZ');if(typeof vehTick==='function')vehTick(vh.g,dt,vh.v,vh.st,clock)}
  let ox=pl.x,oz=pl.z;
  if(S.boat){bt.g.updateMatrixWorld();_e.set(...boat().eye).applyMatrix4(bt.g.matrixWorld);pl.x=_e.x;pl.z=_e.z;pl.y=_e.y}
  else if(S.riding){vh.g.updateMatrixWorld();_e.set(...veh().eye).applyMatrix4(vh.g.matrixWorld);pl.x=_e.x;pl.z=_e.z;pl.y=_e.y}
  else if(G.ride){const t=NET.rideAt(G.ride);if(!t){if((G.lost=(G.lost||0)+dt)>4){toast("Le pilote n'est plus à la barre.",2500);const p=bkShore(30,[pl.x,pl.z]);if(p){recall();G.ride=null;BK.on=0;pl.x=p[0];pl.z=p[1];pl.y=p[2]+1.68}else G.unboard()}}
    else{G.lost=0;if(G.rh!==undefined)pl.yaw+=Math.atan2(Math.sin(t.h-G.rh),Math.cos(t.h-G.rh));G.rh=t.h;
      const p=t.foot||t;pl.x=p.x;pl.z=p.z;pl.y=p.y+(t.boat&&!byId(BOATS,t.boat).big?1.1:t.veh?1.25:1.62)}}
  else{const g=walkHeight(pl.x,pl.z)??ground(pl.x,pl.z);pl.y=lerp(pl.y,Math.max(g,.05)+1.68,Math.min(1,dt*10))}
  if(!G.ride)G.rh=undefined;bkCam(dt);
  // personnage visible en troisième personne
  const show=tp&&FS.st==='idle'&&playing;
  if(show&&!meAv&&typeof avatarMesh==='function'){meAv=avatarMesh(+(NET.look??0));W.scene.add(meAv)}
  if(meAv){meAv.visible=show;if(show){const sit=!BK.on&&(S.boat&&!boat().big||S.riding);meAv.position.set(pl.x,pl.y-(sit?1.15:1.68),pl.z);meAv.rotation.y=BK.on?pl.yaw:S.boat?bt.h:S.riding?vh.h:pl.yaw;if(sit&&S.riding)meAv.position.y=pl.y-1.32;meAv.userData.play?.(sit?'drive':/*NR:pose*/typeof nrCrOn==='function'&&nrCrOn()?(pl.mv>.3?'accroupi2':'accroupi'):pl.mv>4.5?'run':pl.mv>.3?'walk':'idle');meAv.userData.tick?.(dt)}}
  if(show){const D=S.boat?(boat().big?17:7.5):S.riding?6.2:4.2,cp=Math.cos(pl.pitch-.12);let x=pl.x+Math.sin(pl.yaw)*D*cp,z=pl.z+Math.cos(pl.yaw)*D*cp,y=pl.y+(S.boat&&boat().big?2.2:.5)-Math.sin(pl.pitch-.12)*D;y=Math.max(y,Math.max(ground(x,z),.1)+.6);W.cam.position.set(x,y,z)}
  else W.cam.position.set(pl.x,/*NR:camera*/(typeof nrCrY==='function'?-nrCrY():0)+pl.y+jumpY()+(still()||S.boat||S.riding||G.ride?0:Math.sin(pl.bob)*.03),pl.z);
  const F=S.opt.fov+(S.riding&&!still()?clamp(Math.abs(vh.v)/33,0,1)*16:S.boat&&!still()?clamp(Math.abs(bt.v)/22,0,1)*9:0);if(Math.abs(F-fov)>.05){fov=lerp(fov,F,Math.min(1,dt*3));W.cam.fov=fov;W.cam.updateProjectionMatrix()}
  W.cam.rotation.set(pl.pitch,pl.yaw,still()||show?0:S.boat?bt.g.rotation.z*.5:S.riding?vh.lean*.45:0,'YXZ');W.cam.updateMatrixWorld();
}

/* ---- affichage ---- */
let hudT=0;
// repère posé sur le flotteur ou le poisson : dit quand attendre et quand ferrer
function marker(st){
  const m=$('mk'),ph=st==='water'?FS.ph:st==='fight'?(clock<FS.okT?'ok':'far'):null;const off=!ph||panelOpen||(!S.opt.mk&&ph!=='ok');m.classList.toggle('hide',off);if(off)return;
  tmp.set(FS.x,Math.max(FS.y,0)+.35,FS.z).project(W.cam);let x=(tmp.x*.5+.5)*innerWidth,y=(-tmp.y*.5+.5)*innerHeight;if(tmp.z>1){x=innerWidth-x;y=innerHeight*.6}
  x=clamp(x,90,innerWidth-90);y=clamp(y,150,innerHeight-(ph==='far'||ph==='ok'?250:210));m.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  if(m.dataset.p!==ph){m.dataset.p=ph;m.className=ph;const how=touch?'Touche le bouton rouge':PAD.on?PAD.hint('strike'):'Clique, ou '+kl('KeyF');
    $('mkt').textContent={app:'Un poisson approche',nib:'Attends…',bite:'Ferre !',ok:'Ferré !',far:''}[ph];$('mks').textContent=ph==='nib'?'Il goûte':ph==='bite'?how:''}
  if(ph==='bite')m.style.setProperty('--p',clamp(FS.pt/FS.pm,0,1)*100+'%');else m.style.setProperty('--p','100%');
  if(ph==='far')$('mkt').textContent=Math.round(/*GL:repere*/FS.hole?-FS.y:Math.hypot(FS.x-pl.x,FS.z-pl.z))+' m'}
const modHint=()=>{if(!S.boat&&stNear())return null;const m=modOne('hint');if(m)return m;const p=!S.boat&&!G.ride&&SPOT.at();if(p)return(touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyE'))+' pour '+(typeof p.t==='function'?p.t():p.t);return null};
function uiTick(dt){
  hudT-=dt;const st=FS.st,g=gear();
  $('pow').classList.toggle('hide',st!=='charge');if(st==='charge'){$('powb').style.width=FS.pw*100+'%';$('powd').textContent='Lancer : '+Math.round(castDist(FS.pw))+' m'}
  const fi=st==='fight';$('fight').classList.toggle('hide',!fi);$('fight').classList.toggle('netready',!!FS.netReady);if(!fi)$('fight').classList.remove('hot','pull','slack');
  if(fi){const m=maxLoad(),r=clamp(FS.ten/m,0,1.05);$('tenb').style.left=Math.min(99,Math.max(1,r*95))+'%';$('stab').style.width=FS.fish.st*100+'%';$('hokb').style.width=(1-FS.tear)*100+'%';$('fight').classList.toggle('hot',r>=.86);$('fight').classList.toggle('pull',(FS.pull||0)>dragKg());$('fight').classList.toggle('slack',r<.16);const fe=$('fbrake');if(fe)fe.textContent=Math.round(dragKg()*10)/10+' / '+gear().reel.kg+' kg';const pu=$('fpull');if(pu)pu.textContent=Math.round((FS.pull||0)*10)/10+' / '+Math.round(dragKg()*10)/10+' kg'}
  marker(st);if(S.opt.mini&&!IN.on&&!panelOpen)minimap(dt);profileTick();
  $('cross').classList.toggle('hide',st==='water'||fi||st==='catch');
  if(hudT>0)return;hudT=.12;hud();
  const d=/*GL:dist*/FS.hole?-FS.y:Math.hypot(FS.x-pl.x,FS.z-pl.z),nf=(n,p=1)=>n.toLocaleString('fr-CA',{minimumFractionDigits:p,maximumFractionDigits:p});
  let h='',ta=modOne('actT')||'Lancer';
  if(st==='idle'){h=IN.on?(inSpot()?(touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyE'))+' pour '+inSpot().n:'Approche une table ou une machine. La porte est derrière toi.'):S.riding?(PAD.on?'':kl('KeyW')+' et '+kl('KeyS')+' accélérer et freiner, '+kl('KeyA')+' et '+kl('KeyD')+' tourner, '+kl('ShiftLeft')+' à fond, '+kl('KeyE')+' descendre, '+kl('KeyP')+' changer de vue'):G.ride?'Tu es passager : pêche tranquille. '+kl('KeyB')+' pour débarquer.':modHint()||(EX.hint()&&!stNear()?EX.hint():vehNear()&&!stNear()?(touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyE'))+' pour monter sur ton véhicule':stNear()?(stNear().fish?(touch?'Agir':kl('KeyE'))+' pour prendre la canne, il y a un poisson !':(touch?'Agir':kl('KeyE'))+' pour reprendre ta canne'):near()?near()==='casino'?(touch?'Touche Agir':kl('KeyE'))+' pour entrer au casino':(touch?'Touche Agir pour jaser':kl('KeyE')+' pour parler à '+({shop:'Josée, boutique',market:'Sylvain, marché aux poissons',casino:'Réal, casino'}[near()])):'Tiens le clic gauche pour charger ton lancer, relâche pour lancer.');if(touch&&!near()&&!modHint())h='Tiens le bouton rouge, relâche pour lancer.'}
  else if(st==='charge')h='Relâche au bon moment';
  else if(st==='water'){const l=g.lure;ta='Mouliner';/*GL:aide*/if(FS.hole&&!FS.ph)h=glHint();else if(FS.ph){h='';if(FS.ph==='bite')ta='FERRER'}
    else{h=(l.m==='flotteur'?'Profondeur '+nf(Math.min(FS.leader,-height(FS.x,FS.z)))+' m (molette). Attends que le flotteur cale.':l.m==='fond'?'Appât au fond. Attends la touche.':l.v&&l.v[0]>=2?'Avance en bateau pour traîner le leurre.':l.m==='surface'&&l.id==='mouche'?'Laisse dériver la mouche.':l.stop?'Mouline par petits coups, avec des pauses.':'Mouline pour faire nager le leurre.')+'  à '+nf(d,0)+' m de toi';
      if(!touch)h+=' · '+kl('KeyN')+' : animer';
      if(pressAt(pressKey(FS.x,FS.z))>1.2)h+=' · ce coin ralentit';
    }}
  else if(fi){ta='Mouliner';const k=FS.fish;h=k.mode==='run'?'Il part au large':k.mode==='charge'?'Il fonce vers toi':'Il se repose';
    $('fdist').textContent=nf(d,0)+' m · ligne '+nf(lineOut(),0)+'/'+g.line.len+' m';$('ften').textContent=nf(FS.ten)+' / '+nf(maxLoad())+' kg';}
  if(fi){if(FS.netReady){$('fname').textContent='Épuisette !';ta='Épuisette';h='Clique / F / E pour sortir le poisson ('+Math.ceil(FS.netT)+' s)'}else if(FS.fish.t>2.5)$('fname').textContent=h;h=''}
  if(st==='water'&&!FS.ph&&!FS.rapid&&FS.need)h=noirOk()?'Sans le permis « '+FS.need.n+' », ta prise sera illégale.':'Ici, ça prend le permis « '+FS.need.n+' ». Il est à la boutique.';
  $('hint').textContent=st==='catch'?'':h;$('mm').classList.toggle('hide',!S.opt.mini||IN.on);$('goal').classList.toggle('hide',!S.opt.goal);$('tact').textContent=ta;
  $('boatb').firstChild.textContent=S.boat?'Débarquer':G.ride?'Débarquer':bt.id?'Embarquer':'Bateaux';$('vehb').firstChild.textContent=S.boat?'Allure':S.riding?'Descendre':vehNear()?'Monter':'Véhicule';$('goal').textContent=EX.hud()||/*VQ:hud*/modOne('hud')||QUESTS.hud()||'';if(NET.askFrom)h=NET.askFrom.n+' demande la barre. '+(PAD.on?PAD.hint('helm'):kl('KeyL'))+' pour accepter';
  if(PAD.on&&!NET.askFrom){const H=PAD.hint;if(S.riding)h=H('cast')+' accélérer, '+H('brake')+' freiner, '+H('veh')+' descendre';else if(st==='idle')h=modHint()||(stNear()||near()?H('use')+' pour interagir':'Tiens '+H('cast')+' pour charger, relâche pour lancer');}
  if(st==='water'&&!FS.ph&&/*GL:aide2*/!FS.hole&&!touch&&!PAD.on&&!S.boat&&!G.ride&&ST.list.length<stMax()&&rodsOut()<rodCap())h+='  '+kl('KeyO')+' : poser la canne sur un support';
  $('hint').textContent=st==='catch'?'':h;
  $('paused').classList.toggle('hide',!(playing&&!touch&&!locked&&!PAD.on&&lockWorks===true&&!panelOpen&&st!=='catch'));$('mhint').textContent=touch||PAD.on||menuOpen?'':'Échap : menu';
  sonar();
}
const mmc=$('mini'),mmq=mmc.getContext('2d');let mmI=null,mmP='';
const MMV={x:0,z:0,w:0,k:'',t:0};
function mmStyle(){const o=S.opt,m=$('mm'),t=touch&&innerWidth<900?Math.min(o.mms,130):o.mms,r=Math.min(2,devicePixelRatio||1);if(!touch){m.className=(m.classList.contains('hide')?'hide ':'')+(o.mmp?'p'+o.mmp:'');m.style.width=mmc.style.width=mmc.style.height=t+'px';$('zone').style.bottom=o.mmp===1||o.mmp===2?'':t+8+'px'}else{m.style.width=mmc.style.width=mmc.style.height=t+'px'}
  const n=Math.round(t*r);if(mmc.width!==n)mmc.width=mmc.height=n;MMV.k=[o.mmp,o.mms,o.mmz,touch,innerWidth].join();const c=$('chhud');if(c&&!touch)c.style.bottom=o.mmp===0&&o.mini?t+44+'px':'24px'}
function minimap(dt=.12){ // redessinée à chaque image, avec une position lissée : plus de saccades
  if(MMV.k!==[S.opt.mmp,S.opt.mms,S.opt.mmz,touch,innerWidth].join())mmStyle();
  const nd=(exS().d[S.place]||[]).length;if(mmP!==S.place+nd){mmP=S.place+nd;delete mapC[S.place];mmI=mapCanvas(S.place)}
  const far=Math.hypot(pl.x-MMV.x,pl.z-MMV.z)>30,e=far?1:1-Math.exp(-dt*14);MMV.x+=(pl.x-MMV.x)*e;MMV.z+=(pl.z-MMV.z)*e;MMV.w=pl.yaw;
  const N=mmc.width,C=N/2,R=S.opt.mmz,k=C/R,u=N/150,q=mmq,H=wSize(S.place),px=1/k*u,rot=S.opt.mmr?MMV.w:0;q.save();q.clearRect(0,0,N,N);q.beginPath();q.arc(C,C,C-2*u,0,7);q.clip();q.fillStyle='#4c6b3a';q.fillRect(0,0,N,N);
  q.translate(C,C);q.rotate(rot);q.scale(k,k);q.translate(-MMV.x,-MMV.z);q.imageSmoothingEnabled=true;q.drawImage(mmI,-H,-H,H*2,H*2);
  const dot=(x,z,c,r)=>{q.fillStyle=c;q.strokeStyle='#0b2f36';q.lineWidth=1.1*px;q.beginPath();q.arc(x,z,r*px*.8,0,7);q.fill();q.stroke()};
  for(const s of W.spots){q.strokeStyle='#ffd23f';q.lineWidth=1.6*px;q.setLineDash([4*px,3*px]);q.beginPath();q.arc(s.x,s.z,s.r,0,7);q.stroke();q.setLineDash([])}
  for(const d of W.docks){q.strokeStyle='#fff';q.lineWidth=3*px;q.beginPath();q.moveTo(d.x,d.z);q.lineTo(d.ex,d.ez);q.stroke();dot(d.x,d.z,d.main?'#d3222f':'#fff',4.5)}
  const marks=[...EX.mapMarks()];for(const m of MODS)if(m.marks)marks.push(...(modTry(m,'marks',[])||[]));
  for(const m of marks){if(m.t==='zone'){q.strokeStyle=m.c;q.lineWidth=2*px;q.beginPath();q.arc(m.x,m.z,m.r,0,7);q.stroke()}else dot(m.x,m.z,m.c,m.t==='but'?6:4)}
  if(vh.g&&!S.riding)dot(vh.x,vh.z,'#e2a42f',4);if(bt.g&&!S.boat)dot(bt.x,bt.z,'#7fe0d0',4);
  if(NET.peers)for(const p of NET.peers.values()){const o=p.s.in?W.casinoPos:p.pose||p.s;if(p.p===S.place&&o)dot(o.x,o.z,'#b06bff',6)}
  q.restore();q.save();q.translate(C,C);q.rotate(rot-MMV.w);q.scale(u,u);q.fillStyle='#fff';q.strokeStyle='#0b2f36';q.lineWidth=1.5;q.beginPath();q.moveTo(0,-9);q.lineTo(6,7);q.lineTo(0,3);q.lineTo(-6,7);q.closePath();q.fill();q.stroke();q.restore();
  if((MMV.t-=dt)<0){MMV.t=.25;const z=spotAt(FS.st==='water'?FS.x:pl.x,FS.st==='water'?FS.z:pl.z),n=z?z.n:'';if($('zone').textContent!==n)$('zone').textContent=n}
}
let soT=0;const soH=[];
function sonar(){
  const has=S.own.sonar1||S.own.sonar2;$('sonar').classList.toggle('hide',!has);if(!has)return;
  const w=FS.st==='water'||FS.st==='fight',x=w?FS.x:S.boat?bt.x:pl.x,z=w?FS.z:S.boat?bt.z:pl.z,dep=Math.max(0,-height(x,z)),sp=spot(x,z);
  soH.push([dep,dep>.6&&Math.random()<sp*.07?rnd(.25,.95):0,rnd(2,5)]);if(soH.length>95)soH.shift();
  const c=$('sonc'),q=c.getContext('2d'),mx=Math.max(4,...soH.map(o=>o[0]))*1.15;q.fillStyle='#04222b';q.fillRect(0,0,190,96);
  soH.forEach((o,i)=>{const X=190-(soH.length-i)*2,y=o[0]/mx*96;q.fillStyle='#b98a45';q.fillRect(X,y,2,3);q.fillStyle='#5e4726';q.fillRect(X,y+3,2,96);if(o[1]){q.strokeStyle='#7fffd8';q.lineWidth=2;q.beginPath();q.arc(X,o[1]*y+3,o[2],Math.PI*1.1,Math.PI*1.9);q.stroke()}});
  let t=dep.toFixed(1).replace('.',',')+' m, activité '+(sp>1.25?'forte':sp>.8?'moyenne':'faible');
  if(w){const li=lureInfo(),d1=v=>v.toFixed(1).replace('.',',');t+=' · '+(FS.st==='fight'?'poisson':'leurre')+' '+d1(li.depth)+' m ('+(li.scrape?'gratte le fond':li.gap<=.16?'au fond':d1(li.gap)+' m du fond')+')'}
  if(S.own.sonar2)t+='. '+FISH.filter(f=>f.pl.includes(S.place)&&dep>=Math.max(f.wd,f.d[0])).sort((a,b)=>b.r*((b.pr||{})[S.place]||1)-a.r*((a.pr||{})[S.place]||1)).slice(0,3).map(f=>f.n).join(', ');
  $('sont').textContent=dep?t:"Hors de l'eau";
}
/* ---- sonde du leurre : coupe d'eau toujours visible en pêche ---- */
const PFV={};
const pfSet=(id,t)=>{if(PFV[id]!==t){PFV[id]=t;const e=$(id);if(e)e.textContent=t}};
function drawProfil(p){
  const c=$('profc');if(!c)return;const q=c.getContext('2d'),W=c.width,H=c.height,y0=9,y1=H-13,cx=W/2;
  q.clearRect(0,0,W,H);
  const gr=q.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#2a8ba3');gr.addColorStop(.55,'#0b4b60');gr.addColorStop(1,'#052634');q.fillStyle=gr;q.fillRect(2,y0,W-5,y1-y0);
  q.strokeStyle='#ffffff1e';q.lineWidth=1;for(let i=1;i<4;i++){const yy=y0+(y1-y0)*i/4;q.beginPath();q.moveTo(2,yy);q.lineTo(W-3,yy);q.stroke()}
  q.beginPath();q.moveTo(2,H);q.lineTo(2,y1+2);for(let x=2;x<=W-3;x+=4)q.lineTo(x,y1+Math.sin(x*.2+p.wd*1.4)*1.5);q.lineTo(W-3,H);q.closePath();q.fillStyle='#5b4a32';q.fill();
  q.strokeStyle='#c7ad78';q.lineWidth=1.5;q.beginPath();for(let x=2;x<=W-3;x+=4){const yy=y1+2+Math.sin(x*.2+p.wd*1.4)*1.5;if(x===2)q.moveTo(x,yy);else q.lineTo(x,yy)}q.stroke();
  q.strokeStyle='#2b201599';q.lineWidth=1;for(let x=2;x<W;x+=9){q.beginPath();q.moveTo(x+2,y1+5);q.lineTo(x-3,H-1);q.stroke()}
  q.strokeStyle='#e4fcff';q.lineWidth=2;q.beginPath();for(let x=2;x<=W-3;x+=2){const yy=y0+Math.sin(x*.2+clock*2.2)*1.3;if(x===2)q.moveTo(x,yy);else q.lineTo(x,yy)}q.stroke();
  const frac=clamp(p.depth/Math.max(.05,p.wd),0,1),yl=y0+(y1-y0)*frac;
  q.strokeStyle='#e9fbffc0';q.lineWidth=1.4;q.beginPath();q.moveTo(cx,y0+1);q.quadraticCurveTo(cx+Math.sin(clock*2.4)*2.2,(y0+yl)/2,cx,yl);q.stroke();
  const col=p.scrape?'#ff8a5c':p.state==='bottom'?'#ffd23f':p.state==='near'?'#f7e17d':p.state==='fight'?'#ffb347':'#7ff0c0';
  if(p.scrape){q.strokeStyle='#ff8a5c99';q.lineWidth=1.5;q.beginPath();q.arc(cx,yl,7+Math.sin(clock*18)*2.2,0,7);q.stroke()}
  q.fillStyle=col;q.strokeStyle='#04222b';q.lineWidth=2;
  if(p.state==='fight'){q.beginPath();q.ellipse(cx,yl,8,4.5,0,0,7);q.fill();q.stroke();q.beginPath();q.moveTo(cx+6.5,yl);q.lineTo(cx+13,yl-5);q.lineTo(cx+13,yl+5);q.closePath();q.fill();q.stroke()}
  else{q.beginPath();q.ellipse(cx,yl,7,4.2,.35,0,7);q.fill();q.stroke();q.beginPath();q.moveTo(cx-6,yl-2);q.lineTo(cx-11,yl-5);q.moveTo(cx-6,yl+2);q.lineTo(cx-11,yl+5);q.stroke();q.beginPath();q.arc(cx+5,yl+3,2.4,.2,Math.PI*1.4);q.stroke()}
  if(p.scrape){q.fillStyle='#ffd9a0';for(let i=0;i<5;i++){const t=clock*7+i*1.3;q.globalAlpha=.35+.55*Math.abs(Math.sin(t*1.7));q.beginPath();q.arc(cx+Math.sin(t)*12,y1-Math.abs(Math.cos(t))*7,1.4,0,7);q.fill()}q.globalAlpha=1}
}
function retrieveTech(){
  if(FS.st==='fight')return FS.fish.mode==='run'?'Rush · lâche / ne mouline pas':FS.fish.mode==='charge'?'Charge · mouline pour garder la tension':'Récupère / pompe';
  if(FS.st!=='water')return '';
  const l=gear().lure;
  if(FS.hole)return act?'Lift · remontée':'Dandine / pause';
  if(FS.tw>0)return 'Twitch';
  if(l.m==='flotteur')return 'Flotteur · dérive';
  if(l.m==='fond')return act?'Fond · récupération':'Posé au fond';
  if(l.m==='surface')return act?(turbo?'Surface · rapide':'Surface · linéaire'):'Surface · pause / stop & go';
  if(act)return (turbo?'Linéaire · rapide ':'Linéaire · lent ')+FS.sp.toFixed(1).replace('.',',')+' m/s';
  return l.stop?'Lift & drop · pause':'Stop & go · pause';
}
function profileTick(){
  const el=$('profil');if(!el)return;
  const on=S.opt.sonde!==0&&!IN.on&&(FS.st==='water'||FS.st==='fight');
  el.classList.toggle('hide',!on);if(!on){PFV.on=0;return}
  const p=lureInfo(),fight=FS.st==='fight';PFV.on=1;
  el.classList.toggle('scrape',p.scrape);el.classList.toggle('bottom',p.state==='bottom');el.classList.toggle('near',p.state==='near');
  drawProfil(p);
  const f1=n=>n.toLocaleString('fr-CA',{minimumFractionDigits:1,maximumFractionDigits:1});
  pfSet('pft',fight?'Poisson':'Leurre');
  pfSet('pfst',fight?(p.gap<=.14?'Au fond':p.depth<=.15?'En surface':'À '+f1(p.gap)+' m du fond'):p.scrape?'Gratte le fond':p.state==='bottom'?'Au fond':p.state==='surface'?'En surface':p.state==='near'?'Près du fond':'En pleine eau');
  pfSet('pftech',retrieveTech());
  pfSet('pfdep',f1(p.depth)+' m');pfSet('pfbottom',f1(p.wd)+' m');pfSet('pfgap',f1(p.gap)+' m');pfSet('pfdist',f1(Math.hypot(FS.x-pl.x,FS.z-pl.z))+' m');
  const wt=activePlomb(),row=$('pfplrow'),m=gear().lure.m;
  if(row){row.classList.toggle('hide',!wt);if(wt){const act=wt.lest&&(m==='leurre'||m==='fond');pfSet('pfpl',act?wt.short:wt.short+' · inactif');row.title=act?wt.n+' : '+wt.st.join(', '):'Ce leurre ne coule pas : le plomb est sans effet.'}}
}
const near=()=>{if(IN.on||S.boat||S.riding||G.ride)return null;const n=p=>p&&Math.hypot(p.x-pl.x,p.z-pl.z)<5.2;return n(W.shopPos)?'shop':(W.markets||[]).some(n)?'market':W.casinoF&&(n(W.casinoPos)||Math.hypot(W.casinoF.x+1.8*W.casinoF.q-pl.x,W.casinoF.z+1.8*W.casinoF.c-pl.z)<3)?'casino':null};

/* ---- entrées ---- */
let touch=matchMedia('(pointer:coarse)').matches;const edge={x:0};let drag=null;
if(touch)document.body.classList.add('touch');
function wantLock(){if(touch||lockWorks===false||!playing||panelOpen)return;try{const p=gl.requestPointerLock();if(p&&p.catch)p.catch(()=>{if(lockWorks===null)lockWorks=false})}catch(e){if(lockWorks===null)lockWorks=false}}
let menuOpen=false,ownExit=false;
function setMenu(v){menuOpen=!!v;document.body.classList.toggle('menu',menuOpen);if(menuOpen)navLabels()}
function navLabels(){document.querySelectorAll('#nav kbd').forEach(k=>k.textContent=kl(k.dataset.c))}
function exitLock(){if(document.pointerLockElement){ownExit=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===gl;document.body.classList.toggle('lock',locked);if(locked){lockWorks=true;ownExit=false;setMenu(false)}else{release0();if(!ownExit&&playing&&!panelOpen&&FS.st!=='catch')setMenu(true);ownExit=false}});
document.addEventListener('pointerlockerror',()=>{if(lockWorks===null)lockWorks=false});
function release0(){if(act||FS.st==='charge'){act=false;if(FS.st==='charge')FS.st='idle'}}
function look(dx,dy,k=1){if(FS.st==='catch')return;const s=.0021*S.opt.sens*k;pl.yaw-=dx*s;pl.pitch=clamp(pl.pitch-dy*s*(S.opt.inv?-1:1),-1.2,1.1)}
gl.addEventListener('pointerdown',e=>{if(!playing||panelOpen)return;gl.focus({preventScroll:true});if(menuOpen&&(lockWorks===false||e.pointerType==='touch')){setMenu(false);return}
  if(e.pointerType==='touch'){if(!touch){touch=true;document.body.classList.add('touch')}drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  if(!locked&&lockWorks!==false&&FS.st!=='catch'){const first=lockWorks;wantLock();if(first===true)return}
  if(e.button===2){if(FS.st==='water'&&FS.ph==='bite')strike();else quickBack()}else if(e.button===0)press()});
addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null;if(e.pointerType!=='touch'&&e.button===0)release()});
addEventListener('pointercancel',()=>{drag=null});
addEventListener('pointermove',e=>{if(!playing||panelOpen)return;
  if(drag&&e.pointerId===drag.id){look(e.clientX-drag.x,e.clientY-drag.y,2.3);drag.x=e.clientX;drag.y=e.clientY;return}
  if(e.pointerType==='touch')return;
  if(locked){if(Math.abs(e.movementX)+Math.abs(e.movementY)<320)look(e.movementX,e.movementY)}
  else if(lockWorks===false&&e.target===gl){look(e.movementX,e.movementY,1.6);const u=e.clientX/innerWidth;edge.x=u<.07?-1:u>.93?1:0}else edge.x=0});
gl.addEventListener('contextmenu',e=>e.preventDefault());
gl.addEventListener('mouseleave',()=>edge.x=0);
function adjust(s){{const t=TOOL.get();if(t&&t.m.wheel){modTry(t.m,'wheel',[s,t.id]);return}}if(FS.st==='fight'){brake(s);return}if(HT_W[TOOL.cur])return;/*GL:regle*/if(FS.hole){glDepth(s);return}if(gear().lure.m==='flotteur'){FS.man=true;FS.leader=clamp(Math.round((FS.leader+s*(FS.leader>=5?1:.25))*4)/4,.25,25);if(FS.st==='idle')toast('Flotteur réglé à '+String(FS.leader).replace('.',',')+' m',900)}}
gl.addEventListener('wheel',e=>{e.preventDefault();if(playing&&!panelOpen)adjust(e.deltaY<0?1:-1)},{passive:false});
const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'');
const openT=t=>{if(FS.st==='catch')return;release0();exitLock();setMenu(false);openPanel(t);key.KeyW=key.KeyS=key.KeyA=key.KeyD=0};
addEventListener('keydown',e=>{
  if(bindWait){bindKey(e);return}
  if(!playing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'){if(panelOpen)closePanel();else if(FS.st!=='catch')setMenu(!menuOpen);return}
  if(typing(e)||panelOpen)return;if(CHAT.key(e))return;
  if(FS.st==='catch'){if(e.code==='KeyG')$('ckeep')?.click();if(e.code==='KeyR')$('crel')?.click();return}
  if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;
  const c=canon(e.code);key[c]=1;if(/Arrow|Space/.test(e.code)||c==='Space')e.preventDefault();if(e.repeat)return;if(modOne('key',c,e)){e.preventDefault();return}
  switch(c){case'Space':if(FS.st==='idle'&&!S.boat&&!S.riding&&!G.ride)jump();else press();break;case'F2':openT('admin');break;case'KeyF':strike();break;case'KeyN':twitch();break;case'BracketLeft':brake(-1);break;case'BracketRight':brake(1);break;case'KeyX':quickBack();break;case'KeyB':boatKey();break;
    case'KeyE':useKey();break;case'KeyV':TOOL.next();break;case'KeyT':S.boat?bkCru():vehKey();break;case'KeyQ':bkCrouch();break;case'KeyP':tp=!tp;break;case'KeyO':wmPose();break;case'KeyL':NET.helm?.();break;case'KeyK':NET.talk?.(true);break;case'KeyU':openT('amis');break;case'KeyJ':openT('quests');break;case'KeyG':openT('rang');break;case'KeyY':openT('missions');break;
    case'KeyI':openT('sac');break;case'KeyM':openT('map');break;case'KeyC':openT('log');break;case'KeyR':openT('set');break;case'KeyH':openT('opt');break;
    case'Equal':case'NumpadAdd':adjust(1);break;case'Minus':case'NumpadSubtract':adjust(-1);break;
    default:{const m=/^Digit([1-9])$/.exec(c);if(m){const o=hotLures()[m[1]-1];if(o)G.selectLure(o.id)}}}
});
addEventListener('keyup',e=>{const c=canon(e.code);key[c]=0;if(c==='Space')release()});
addEventListener('blur',()=>{for(const k in key)key[k]=0;release0()});
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openT(b.dataset.open));
$('mbtn').onclick=e=>{e.currentTarget.blur();setMenu(!menuOpen)};
$('vehb').onclick=e=>{e.currentTarget.blur();setMenu(false);S.boat?bkCru():vehKey();wantLock()};
$('boatb').onclick=e=>{e.currentTarget.blur();setMenu(false);boatKey();wantLock()};
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();key[b.dataset.k]=1;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>key[b.dataset.k]=0});
$('tact').onpointerdown=e=>{e.preventDefault();$('tact').setPointerCapture(e.pointerId);press()};$('tact').onpointerup=release;$('tact').onpointercancel=release0;
$('tuse').onclick=()=>useKey();$('tst').onclick=()=>wmPose();$('tjp').onclick=()=>jump();$('ttl').onclick=()=>TOOL.next();$('tcr').onclick=()=>bkCrouch();$('tcu').onclick=()=>S.boat?bkCru():vehKey();
$('tminus').onclick=()=>adjust(-1);$('tplus').onclick=()=>adjust(1);
for(const[id,fn]of[['bminus',()=>brake(-1)],['bplus',()=>brake(1)],['tanim',()=>twitch()]]){const el=$(id);if(el)el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()})}
document.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});

/* ---- boucle ---- */
let qNow=1,qSet=1;
let lE=null,pE=null,nE=null,last=0,jumpT=2,slow=0,frames=0;
function step(dt){
  clock+=dt;turbo=!!(key.ShiftLeft||key.ShiftRight||PAD.fast);
  if(playing&&!panelOpen){
    if(FS.st!=='catch'){{const k=dt/60*[.5,1,2][S.opt.day];S.hour+=k;S.nextW-=k}if(S.hour>=24){S.hour-=24;S.day++;save()}if(S.nextW<=0)rollWeather()}
    refreshGear();jumpTick(dt);modAll('tick',dt);if(IN.on)inTick(dt);else moveTick(dt);if(tp&&FS.st!=='idle')tp=false;const nt=NET.time?.();if(nt&&nt.h!==undefined&&clock>WM.hold){const dd=(nt.h-S.hour+36)%24-12,x=S.hour+dd;if(Math.abs(dd)>.05&&!(x<0&&dd>-.5)){if(x>=24&&dd<1)S.day++;S.hour=(x+24)%24}S.weather=nt.we||S.weather;S.nextW=Math.max(S.nextW,.5)}
    if(FS.st==='charge'){FS.pt+=dt;const u=FS.pt/1.15%2;FS.pw=u<1?u:2-u;FS.swing=lerp(FS.swing,.75*FS.pw+.15,.2)}
    else FS.swing=lerp(FS.swing,FS.st==='fly'&&FS.t<.25?-.75:FS.st==='idle'?.05:-.12,Math.min(1,dt*(FS.st==='fly'?16:5)));
    if(FS.st==='fly'){FS.t+=dt;const u=Math.min(1,FS.t/FS.dur);FS.x=lerp(FS.from.x,FS.tx,u);FS.z=lerp(FS.from.z,FS.tz,u);FS.y=lerp(FS.from.y,0,u)+FS.arc*4*u*(1-u)*.5;if(u>=1)landLure()}
    else if(FS.st==='water')waterTick(dt);else if(FS.st==='fight')fightTick(dt);
    stTick(dt);
    jumpT-=dt;if(jumpT<0){jumpT=rnd(2,6);for(let i=0;i<8;i++){const a=rnd(6.28),r=rnd(12,60),x=pl.x+Math.cos(a)*r,z=pl.z+Math.sin(a)*r;if(/*GL:saute*/!w_ice&&height(x,z)<-.5&&Math.random()<spot(x,z)-.6){ring(x,z,1);if(Math.random()<.35){splash(x,z,.6);sfx('plop')}break}}}
  }else if(!playing){pl.yaw=calm?0:Math.sin(clock*.09)*.16;pl.pitch=-.03}
  if(IN.on)inCam();else placeCam(dt);modAll('cam',dt);poseRod(dt);poseLine();
  if(FS.st==='catch'&&fishM){const as=W.cam.aspect,s=Math.min(1.25,1.45*as*.8);fishM.scale.setScalar(s*.92);fishM.position.set(0,.2,-1.75);fishM.rotation.set(.05,(calm?0:Math.sin(clock*.8)*.45),Math.sin(clock*1.7)*.02)}
  rig.visible=!TOOL.cur&&!IN.on&&FS.st!=='catch'&&!S.riding&&!(tp&&FS.st==='idle')&&playing;fline.visible=fline.visible&&rig.visible;if(!rig.visible)lureM.visible=false;lamp.intensity=FS.st==='catch'?9:S.riding&&vDef().mot&&(S.hour>19.6||S.hour<6)?70:S.own.lampe&&(S.hour>20||S.hour<5.6)?38:0;W.polar=!!S.own.polar;
  if(playing)uiTick(dt);
}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;if(document.hidden)return;const dt=clamp(raw,.001,.05);
  try{PAD.tick(dt)}catch(e){pE||console.error(pE=e)}
  step(dt);
  try{CHAT.tick(dt)}catch(e){}try{NET.tick(dt)}catch(e){nE||console.error(nE=e)}
  try{npcTick(dt);EX.tick(dt);lifeTick(dt,clock,W.cam.position,S.hour,S.weather);audioTick(dt,{hour:S.hour,weather:/*GL:meteo*/glWx(),biome:PLACES[S.place].biome,speed:S.riding?Math.abs(vh.v):S.boat?Math.abs(bt.v):0,onWater:!!S.boat||!!G.ride,wave:PLACES[S.place].sea?1:.4,tension:FS.st==='fight'?FS.ten/maxLoad():0});if(playing&&!panelOpen)QUESTS.tick(dt)}catch(e){lE||console.error(lE=e)}
/*GL:meteo2*/worldTick(dt,clock,/*WE:nuit*/weHr(S.hour),weWx(glWx()),W.cam.position);
  if(!panelOpen||frames%20===0){if(IN.on)W.renderer.render(IN.scene,W.cam);else renderFrame()}
  if(raw<.5&&!panelOpen){slow=lerp(slow,raw,.03);if(++frames%200===0&&slow>.036){if(S.opt.q!==qSet)qSet=qNow=S.opt.q;if(qNow>0){setQuality(--qNow);slow=.02}else if(W.refl&&slow>.045)W.refl=false}}
}
function worldBuild(id){
  const old=new Set();W.scene.traverse(o=>{if(o.isMesh||o.isSprite)old.add(o)}); // os et étiquettes des PNJ : à libérer une fois la carte changée
  if(typeof qNow!=='undefined'){qNow=qSet=S.opt.q;setQuality(S.opt.q)}
  if(W.place)modAll('leave',W.place);SPOT.clear();buildPlace(id);lifeBuild();EX.build();modAll('enter',id);
  for(const o of old){let r=o;while(r.parent)r=r.parent;if(r===W.scene)continue;if(o.isMesh){o.geometry.dispose();if(o.isSkinnedMesh)o.skeleton.dispose()}else{o.material.map&&o.material.map.dispose();o.material.dispose()}}
}
function boot(){
  load();initWorld(gl);W.calm=calm;worldBuild(S.place);S.boat=null;
  W.scene.add(W.cam,fline);W.cam.layers.enable(1);rig.add(rodMesh,grip,...guides);W.cam.add(rig);floatM=floatMesh();W.scene.add(floatM);
  lamp=new THREE.SpotLight('#fff2d0',0,45,.55,.6,1.2);lamp.position.set(0,.1,0);lamp.target.position.set(0,-.4,-5);W.cam.add(lamp,lamp.target);
  qNow=qSet=S.opt.q;setQuality(S.opt.q);S.riding=null;toDock();refreshGear();layer1(rig);pl.y=2.4;resizeWorld();addEventListener('resize',resizeWorld);
  const old=S.xp>0||Object.keys(S.log).length>0;$('play').textContent=old?'Continuer':'Pêcher';$('play').disabled=false;$('loadmsg').textContent=old?'Jour '+S.day+', '+fmt(S.money)+' en poche':touch?'Mieux en mode paysage':'Souris et clavier. Mets le son.';
  $('reset').classList.toggle('hide',!old);
  $('reset').onclick=()=>{const b=$('reset');if(b.dataset.ok){newGame();worldBuild(S.place);G.restart();begin()}else{b.dataset.ok=1;b.textContent='Effacer ma partie et recommencer ?'}};
  $('play').onclick=begin;requestAnimationFrame(t=>{last=t;frame(t)});pregen(()=>hotbar());
}
function begin(){playing=true;$('start').classList.add('hide');$('hud').classList.remove('hide');pl.pitch=-.08;pl.yaw=Math.atan2(-theDock().dx,-theDock().dz);initAudio();hotbar();hud();gl.focus({preventScroll:true});wantLock();
  if(!S.xp)setTimeout(()=>toast('Regarde vers le lac et tiens le clic',3500),500)}
self.claude?.hot?.snapshot?.(()=>{save();return{}});
setTimeout(()=>{try{boot()}catch(e){console.error(e);$('loadmsg').textContent=/webgl/i.test(e&&e.message)?"La 3D n'a pas démarré. Active l'accélération matérielle (WebGL) de ton navigateur, puis recharge la page.":'Le jeu a planté au démarrage : '+(e&&e.message||e)}},30);
self.__jeu={/*GL:expo*/get GL(){return typeof GL==='undefined'?null:GL},ground:(x,z)=>ground(x,z),height:(x,z)=>height(x,z),get ice(){return w_ice},odds:()=>odds(),ntT:o=>ntClean(o),CHAT,NET,chMsgs:()=>chMsgs,quick:()=>quickBack(),MODS,TOOL,SPOT,OUTF,EV,annonce,sup,addSup,price,ACT,worldBuild,EXTRAS,near:()=>near(),useKey:()=>useKey(),wh:(x,z)=>walkHeight(x,z),hit:(x,z,r)=>solid(x,z,r),setMenu,canon,useK:()=>useKey(),IN,inEnter,inUse,jump,JP,adAct,tr:(x,z)=>trail(x,z),vh,ST,stPlace,stTake,stClear,CASINO,QUESTS,F,L,fishVal,FISH,PLACES,VEHICLES,BOATS,NET,PAD,vehKey,boatKey,toDock,set tp(v){tp=v},get S(){return S},FS,G,W,pl,bt,key,press,release,strike,step,openT,landFish,fishDef:id=>F[id],newFish,dragKg,lineOut,castDist,lureInfo,lureDepth,rodCap,rodsOut,bestNet,netStat,netReach,tryNet,activeLeader,activeHook,rigVis,hookMatch,toothyFish,toothyTick,releaseXpMult,begin};
}
</script>
</body>
</html>
