/* ============ APPAREIL PHOTO, ALBUM ET TABLEAUX ============
   Outil « ph_app » : viseur, zoom, égoportrait avec poses. L'album vit dans IndexedDB (repli en mémoire), jamais dans S.
   Tableaux de liège : un par carte près du quai principal, un au casino. Version hébergée : photos sur le serveur, communes à tous.
   Sur claude.ai : tableau gardé dans le navigateur, et miniatures envoyées aux amis par la présence quand quelqu'un regarde le tableau. */
const PH_W=480,PH_H=320,PH_MAX=40,PH_N=12,PH_COL=4,PH_ID='ph_app',phHeb=!!acP;
const PH_POSE=[['Naturel','ph_ego0'],['Salut','ph_ego1'],['Victoire','ph_ego2'],['Mains sur les hanches','hanches'],['Ma prise','ph_prise']];
const phE=t=>ntEsc(t),phNm=t=>chClean(t).slice(0,90),phBid=b=>b==='casino'||typeof b==='string'&&Object.hasOwn(PLACES,b),phBn=b=>b==='casino'?'Casino du Vieux Quai':PLACES[b].n;
let phZ=1,phD=1.6,phEgo=false,phPo=0,phSeq=0,phCd=0,phFl=0,phAv=null,phLk=-1,phDrT=0,phOnS=false,phLastY=[0,0],phBest=null;

/* ---- poses du corps ---- */
Object.assign(PP_POSE,{
  ph_tient:t=>[-.01,.02,0,0,.055,.03,.27,.055,.03,.27,.12,0,.1,.12,0,-.08,.8,0],
  ph_ego0:t=>[0,.02+Math.sin(t*1.7)*.01,-.12,0,.265,-.5,.05,.27,-.13,.44,.1,0,.04,.1,0,-.03,.6,0],
  ph_ego1:t=>[0,.02,-.12,0,.34+Math.sin(t*8)*.1,.3,.17,.27,-.13,.44,.1,0,.04,.1,0,-.03,.15,.04],
  ph_ego2:t=>[-.01,-.05,0,0,.3,.44+Math.sin(t*3)*.02,.1,.3,.44+Math.sin(t*3)*.02,.1,.14,0,.02,.14,0,-.02,1,0],
  ph_prise:t=>[-.01,-.04,0,0,.19,-.2+Math.sin(t*1.7)*.008,.4,.19,-.2+Math.sin(t*1.7)*.008,.4,.13,0,.05,.13,0,-.03,.7,0]});
SFX.ph_clic=()=>{auHiss(.03,4200,2600,{v:.4,q:1.6,a:.001});auClick(AC.currentTime,1.3,.5);auClick(AC.currentTime+.075,.95,.4);auTone(5200,8200,.5,{v:.012,at:.12,a:.1})};

/* ---- modèle de l'appareil (géométrie partagée, jamais libérée) ---- */
let phMod=null;
function phModel(){
  if(!phMod){const L=[{g:w_box(.135,.082,.05),c:'#24282b'},{g:w_box(.137,.03,.052),c:'#b9824a',m:w_M(0,-.004,0)},{g:w_box(.05,.022,.042),c:'#34393d',m:w_M(0,.05,0)},{g:w_cyl(.034,.036,.05,22),c:'#17191b',m:w_M(0,0,-.045,Math.PI/2)},{g:w_cyl(.037,.037,.01,22),c:'#d9dde0',m:w_M(0,0,-.03,Math.PI/2)},{g:w_cyl(.027,.027,.004,20),c:'#4c7fa6',m:w_M(0,0,-.071,Math.PI/2)},{g:w_box(.03,.014,.006),c:'#fff6d8',m:w_M(0,.05,-.022)},{g:w_cyl(.009,.009,.014,12),c:'#d3222f',m:w_M(.048,.047,0)},{g:w_cyl(.013,.013,.01,14),c:'#cfd4d7',m:w_M(-.048,.045,0)}];
    phMod=new THREE.Mesh(w_merge(L),new THREE.MeshLambertMaterial({vertexColors:true}));phMod.castShadow=true}
  return phMod.clone()}

/* ---- magasin : IndexedDB, sinon la mémoire ---- */
let phDb=null,phMem=false,phAl=[],phLo={},phPret=false,phMsg='';
const phReq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function phPut(k,v){if(!phDb){phMem=true;return}try{const t=phDb.transaction('x','readwrite').objectStore('x'),r=v===undefined?t.delete(k):t.put(v,k);r.transaction.onabort=r.onerror=()=>{if(!phMem){phMem=true;toast("Ton navigateur manque de place : tes photos resteront seulement jusqu'à la fermeture.",3600)}}}catch(e){phMem=true}}
const phJpg=j=>typeof j==='string'&&j.length<140000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(j);
const phOkP=o=>o&&typeof o==='object'&&phJpg(o.j)&&typeof o.id==='string'&&/^[\w-]{4,40}$/.test(o.id)?{id:o.id,j:o.j,n:phNm(o.n)||'Sans titre',d:num(o.d,0,0,9e15),p:phBid(o.p)?o.p:'lac'}:null;
(async()=>{try{
    const r=indexedDB.open('appat-photos'+(acP?'-'+acP.moi.id:''),1);r.onupgradeneeded=()=>r.result.createObjectStore('x');
    phDb=await Promise.race([phReq(r),new Promise((_,no)=>setTimeout(()=>no(new Error('délai')),6000))]);
    const s=phDb.transaction('x').objectStore('x'),[k,v]=await Promise.all([phReq(s.getAllKeys()),phReq(s.getAll())]);
    k.forEach((q,i)=>{if(q==='b'){if(v[i]&&typeof v[i]==='object')for(const b in v[i])if(phBid(b)&&Array.isArray(v[i][b]))phLo[b]=v[i][b].map(o=>{const p=phOkP(o),s=p&&ntInt(o.s,0,PH_N-1);return p&&s!==null?{...p,s}:null}).filter(Boolean).slice(0,PH_N)}else{const p=phOkP(v[i]);if(p&&!phAl.some(o=>o.id===p.id))phAl.push(p)}});
    phAl.sort((a,b)=>b.d-a.d)}catch(e){phDb=null;phMem=true}
  phPret=true;phRe();phMaj()})();

/* ---- viseur ---- */
let phDom=null;
function phUi(){if(phDom)return phDom;const d=document.createElement('div');d.id='phv';d.className='hide';
  d.innerHTML=`<style>
#phv{position:fixed;inset:0;z-index:5;pointer-events:none;color:#fff;font-weight:600}
#phf{position:absolute;box-shadow:0 0 0 200vmax #0609099e;border-radius:3px}
#phf i{position:absolute;width:26px;height:26px;border:3px solid #fff}#phf i:nth-child(1){left:-2px;top:-2px;border-right:0;border-bottom:0}#phf i:nth-child(2){right:-2px;top:-2px;border-left:0;border-bottom:0}#phf i:nth-child(3){left:-2px;bottom:-2px;border-right:0;border-top:0}#phf i:nth-child(4){right:-2px;bottom:-2px;border-left:0;border-top:0}
#phf u{position:absolute;background:#ffffff38}#phf u:nth-of-type(1){left:33.33%;top:0;bottom:0;width:1px}#phf u:nth-of-type(2){left:66.66%;top:0;bottom:0;width:1px}#phf u:nth-of-type(3){top:33.33%;left:0;right:0;height:1px}#phf u:nth-of-type(4){top:66.66%;left:0;right:0;height:1px}
#phi{position:absolute;left:12px;right:12px;top:9px;display:flex;justify-content:space-between;gap:12px;font:700 17px/1.15 var(--head);text-shadow:0 1px 3px #000c}
#phb{position:absolute;display:flex;justify-content:center;flex-wrap:wrap;gap:6px 18px;font-size:15px;text-shadow:0 1px 3px #000c;left:0;right:0;padding:0 12px}
#phb kbd{font:700 14px Barlow,sans-serif;background:#fff;color:#0b2f36;border-radius:4px;padding:1px 7px;text-shadow:none;margin-right:3px}#phb button{display:none;background:#0b2f36d9;color:#fff}#phb button.go{background:var(--red)}
body.touch #phb button{display:block;pointer-events:auto}body.touch #phb span{display:none}
#phw{position:absolute;inset:0;background:#fff;opacity:0}
#php{position:absolute;right:18px;bottom:18px;width:min(210px,42vw);background:#fff;color:#22282b;padding:8px 8px 9px;border-radius:3px;box-shadow:0 10px 34px #000a;transform:rotate(-3deg);transition:opacity .4s,translate .4s;font:600 14px/1.2 var(--head);opacity:0;translate:0 30px}
#php.on{opacity:1;translate:0 0}#php img{width:100%;display:block;margin-bottom:6px}
body.phon #hot,body.phon #goal,body.phon #mm,body.phon #cross,body.phon #sonar,body.phon #nav,body.phon #tact,body.phon #chhud,body.phon #tst,body.phon #tjp,body.phon #ttl,body.phon #tcr,body.phon #tcu,body.phon #zone,body.phon #tl,body.phon #tr,body.phon #hint,body.phon #mhint{display:none!important}
</style><div id="phf"><i></i><i></i><i></i><i></i><u></u><u></u><u></u><u></u><div id="phi"><span></span><span></span></div></div><div id="phb"></div><div id="phw"></div><div id="php" role="status"></div>`;
  document.body.append(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(!b)return;b.blur();const a=b.dataset.ph;a==='clic'?phSnap():a==='ego'?phSelfie():a==='pose'?phNext():a==='album'?openT('photo'):TOOL.set(null)});
  return phDom=d}
const phOn=()=>TOOL.cur===PH_ID&&playing&&!panelOpen&&!S.riding&&FS.st==='idle';
function phRect(){const W0=innerWidth,H0=innerHeight,w=Math.min(W0*.94,H0*.74*PH_W/PH_H),h=w*PH_H/PH_W;return{x:(W0-w)/2,y:Math.max(8,(H0-h)*(W0<H0?.36:.42)),w,h}}
let phHk='';
function phHud(on){const d=phUi();if(on!==phOnS){phOnS=on;d.classList.toggle('hide',!on);document.body.classList.toggle('phon',on);if(!on)phHk=''}if(!on)return;
  const r=phRect(),P=PH_POSE[phPo][0],k=[innerWidth,innerHeight,phZ,phD,phEgo,phPo,phAl.length,touch,PAD.on].join();if(k===phHk)return;phHk=k;
  const f=d.querySelector('#phf').style;f.left=r.x+'px';f.top=r.y+'px';f.width=r.w+'px';f.height=r.h+'px';
  const[a,b]=d.querySelectorAll('#phi span');a.textContent=phEgo?'Égoportrait : '+P:'Zoom ×'+nf(phZ,1);b.textContent=`${phAl.length} / ${PH_MAX}`;
  const H=PAD.on,q=d.querySelector('#phb');q.style.top=r.y+r.h+12+'px';
  q.innerHTML=touch?`<button data-ph="clic" class="go">Photo</button><button data-ph="ego">${phEgo?'Vers l\'avant':'Égoportrait'}</button>${phEgo?'<button data-ph="pose">Pose</button>':''}<button data-ph="album">Album</button><button data-ph="fin">Ranger</button>`
    :[[H?PAD.hint('cast'):'Clic','photo'],[H?PAD.hint('back'):'Clic droit',phEgo?'vers l\'avant':'égoportrait'],[H?'Haut et bas':'Molette',phEgo?'distance':'zoom'],...(phEgo?[[kl('KeyN'),'pose']]:[]),[kl('Period'),'ranger']].map(([x,y])=>`<span><kbd>${phE(x)}</kbd> ${y}</span>`).join('')}
function phSelfie(v=!phEgo){phEgo=v;if(v&&phPo===4&&!phPrise())phPo=0;sfx('ui');if(v)phDrT=0}
function phNext(){do phPo=(phPo+1)%PH_POSE.length;while(phPo===4&&!phPrise());sfx('ui')}
const phPrise=()=>G.last&&F[G.last[0]]?G.last:null;

/* ---- mon personnage en égoportrait ---- */
// poisson tenu à deux mains, à l'horizontale ; h = groupe qui suit le personnage
function phFish(h,sp,cm,on){const k=on?sp+cm:'';if(h.fk===k)return;h.fk=k;if(h.f){h.g.remove(h.f);disposeFish(h.f);h.f=null}if(!on)return;
  const s=clamp(cm/100,.22,1.5);h.f=fishMesh(sp);h.f.scale.setScalar(s);h.f.position.set(0,1.22+s*.06,-.43-s*.05);h.f.rotation.set(0,Math.PI,0);h.g.add(h.f)}
const phMe={g:new THREE.Group(),f:null,fk:''};
function phCam(dt){
  const on=phOn();if(!on){if(phAv&&phAv.visible){phAv.visible=phMe.g.visible=false;phFish(phMe,'',0,0)}if(phOnS)W.cam.fov=fov,W.cam.updateProjectionMatrix();phHud(false);return}
  const sc=IN.on?IN.scene:W.scene;if(meAv)meAv.visible=false;
  const r0=phRect(),f=Math.min(120,Math.atan((phEgo?.41:Math.tan(S.opt.fov*Math.PI/360)*.74/phZ)*innerHeight/r0.h)*360/Math.PI);if(Math.abs(W.cam.fov-f)>.01){W.cam.fov=f;W.cam.updateProjectionMatrix()}
  if(phEgo){
    if(!phAv||phLk!==NET.look){if(phAv&&phAv.parent)phAv.parent.remove(phAv);phLk=NET.look;phAv=avatarMesh(+(phLk??0));phDrT=0}
    if((phDrT-=dt)<=0){phDrT=.6;modAll('dress',phAv,'avatar',null,null)}
    if(phAv.parent!==sc)sc.add(phAv);if(phMe.g.parent!==sc)sc.add(phMe.g);phAv.visible=phMe.g.visible=true;
    const x=IN.on?IN.x:pl.x,z=IN.on?IN.z:pl.z,sit=S.boat&&!BK.on&&!boat().big,y=IN.on?jumpY():pl.y-(sit?1.15:1.68)+jumpY(),sn=Math.sin(pl.yaw),cs=Math.cos(pl.yaw);
    phAv.position.set(x,y,z);phAv.rotation.y=pl.yaw;phAv.userData.play(sit?'sit':(pl.mv||0)>.3?'walk':PH_POSE[phPo][1]);phAv.userData.tick(dt);
    const L=phPrise();phMe.g.position.copy(phAv.position);phMe.g.rotation.y=pl.yaw;phFish(phMe,L?L[0]:'',L?L[2]:0,phPo===4&&L&&!sit);
    const e=clamp(.1-pl.pitch,-.35,.75),D=phD,ce=Math.cos(e)*D,o=.13*D;let X=x-sn*ce+cs*o,Z=z-cs*ce-sn*o,Y=y+(sit?1.05:1.42)+Math.sin(e)*D;
    if(IN.on){X=clamp(X,-8.75,8.75);Z=clamp(Z,-6.4,6.75)}else Y=Math.max(Y,Math.max(ground(X,Z),0)+.3);
    W.cam.position.set(X,Y,Z);W.cam.rotation.set(-e,pl.yaw+Math.PI,0,'YXZ')}
  else if(phAv&&phAv.visible){phAv.visible=phMe.g.visible=false;phFish(phMe,'',0,0)}
  W.cam.updateMatrixWorld();phHud(true)}

/* ---- la photo ---- */
function phQui(r){ // amis visibles dans le cadre
  const o=[],v=new THREE.Vector3(),A=(r.x/innerWidth)*2-1,B=((r.x+r.w)/innerWidth)*2-1,C=1-(r.y+r.h)/innerHeight*2,D=1-r.y/innerHeight*2;
  for(const q of NET.peers.values()){const a=q.view&&q.view.av;if(!a||!q.view.g.visible||q.s.p!==S.place||!!q.s.in!==!!IN.on)continue;v.copy(a.position);v.y+=1.2;if(v.distanceTo(W.cam.position)>45)continue;v.project(W.cam);if(v.z<1&&v.x>A&&v.x<B&&v.y>C&&v.y<D)o.push(q.s.n)}
  return o.slice(0,4)}
const phListe=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
function phLegende(qui){
  const z=!IN.on&&spotAt(pl.x,pl.z),l=IN.on?'Casino du Vieux Quai':PLACES[S.place].n+(z&&z.n?', '+z.n:''),b=phEgo&&phPo===4&&phPrise()?{sp:G.last[0],w:G.last[1]}:phBest&&phBest.d===S.day?phBest:null,q=phListe(qui);
  return phNm(`${q?q+'. ':''}${l}, jour ${S.day}${b?`. ${phEgo&&phPo===4?'':'Prise du jour : '}${F[b.sp].n}, ${kg(b.w)}`:''}`)}
function phImage(){ // rend la scène et lit le canevas dans la même tâche, sans interface ni étiquettes de noms
  const r=phRect(),hid=[],cache=o=>{if(o&&o.visible){o.visible=false;hid.push(o)}},li=lamp.intensity;
  for(const q of NET.peers.values()){if(q.view)cache(q.view.tag);if(q.chH){cache(q.chH.b);cache(q.chH.i)}}
  if(!IN.on&&(S.hour>19.4||S.hour<6))lamp.intensity=phEgo?26:60;
  if(IN.on)W.renderer.render(IN.scene,W.cam);else renderFrame();
  const c=document.createElement('canvas');c.width=PH_W;c.height=PH_H;const k=c.getContext('2d'),sx=gl.width/innerWidth,sy=gl.height/innerHeight;k.imageSmoothingQuality='high';k.drawImage(gl,r.x*sx,r.y*sy,r.w*sx,r.h*sy,0,0,PH_W,PH_H);
  lamp.intensity=li;hid.forEach(o=>o.visible=true);return c}
function phSnap(){
  if(!phOn()||phCd>0)return;if(!phPret)return;if(phAl.length>=PH_MAX){toast(`Ton album est plein (${PH_MAX} photos). Supprimes-en une.`,2600);return}
  phCd=.9;const qui=phQui(phRect());if(phEgo)qui.unshift(acP?acP.moi.nom:NET.on?NET.name:'Moi');
  let j='';try{const c=phImage();for(const q of[.84,.74,.6,.45]){j=c.toDataURL('image/jpeg',q);if(j.length<88000)break}}catch(e){}
  phFl=1;phSeq=(phSeq+1)%1e6;sfx('ph_clic');PAD.rumble?.(.3,.5,90);
  if(!phJpg(j)){toast('La photo est ratée. Réessaie.',1800);return}
  const p={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),j,n:phLegende(qui),d:Date.now(),p:IN.on?'casino':S.place};phAl.unshift(p);phPut('p:'+p.id,p);EV('photo',{ego:phEgo,qui:qui.length});
  const b=phUi().querySelector('#php');b.innerHTML='<img alt=""><span></span>';b.firstChild.src=j;b.lastChild.textContent=p.n;b.classList.add('on');clearTimeout(phSnap.t);phSnap.t=setTimeout(()=>b.classList.remove('on'),2600)}
// dans le casino, press() et quickBack() s'arrêtent d'habitude : l'appareil y marche quand même
function phIn(k){if(!IN.on||!phOn())return false;k==='press'?phSnap():phSelfie();return true}

/* ---- tableaux : contenu ---- */
const phB={},phFr=new Map(),phIm=new Map();let phBo=null,phSl=-1,phVu=null,phSel=null,phAsk='',phBusy=false,phT=0;
function phItems(b){const o=Array(PH_N).fill(null);
  if(phHeb){for(const q of phB[b]&&phB[b].l||[])o[q.s]=q;return o}
  for(const q of phLo[b]||[])o[q.s]={id:q.id,s:q.s,n:q.n,u:'Toi',src:q.j,moi:1,del:1};
  for(const q of phFr.values())if(q.b===b){const i=o[q.s]?o.indexOf(null):q.s;if(i>=0)o[i]={id:q.id,s:i,n:q.n,u:q.u,src:q.j}}return o}
async function phLoad(b,force){if(!phHeb||!phBid(b))return;const c=phB[b]||(phB[b]={l:[],at:0,busy:0});if(c.busy){c.enc=c.enc||force;return}if(!force&&Date.now()-c.at<45000)return;c.busy=1;
  try{phServ(b,await acApi('photos/'+b));c.err=''}catch(e){c.err=e.message;c.at=Date.now()-30000}c.busy=0;if(c.enc){c.enc=0;phLoad(b,1)}phRe();phMaj()}
function phServ(b,r){const c=phB[b]||(phB[b]={l:[],busy:0});c.at=Date.now();c.max=r.max;c.l=(Array.isArray(r.l)?r.l:[]).filter(q=>q&&/^[0-9a-f]{16}$/.test(q.id)&&ntInt(q.s,0,PH_N-1)!==null).map(q=>({id:q.id,s:q.s,n:phNm(q.n),u:chClean(q.u).slice(0,24),d:num(q.at,0,0,9e15),src:'/api/photos/img/'+q.id+'.jpg',moi:!!q.moi,del:!!q.del}))}
self.PECHE_PHOTOS=m=>{if(m&&phBid(m.b)&&(m.b===S.place||m.b==='casino'&&IN.on||m.b===phBo))phLoad(m.b,1);else if(m&&phB[m.b])phB[m.b].at=0};
function phImg(q){let o=phIm.get(q.id);if(o)return o.ok?o.im:null;if(phIm.size>70)phIm.delete(phIm.keys().next().value);o={im:new Image(),ok:false};phIm.set(q.id,o);o.im.onload=()=>{o.ok=o.im.naturalWidth>0&&o.im.naturalWidth<=640&&o.im.naturalHeight<=640;phMaj()};o.im.onerror=()=>setTimeout(()=>{if(phIm.get(q.id)===o)phIm.delete(q.id)},8000);o.im.src=q.src;return null}

/* ---- tableaux : objet 3D ---- */
const PH_CW=1536,PH_CH=960,PH_LW=2.56,PH_LH=1.6;let phCork=null,phBd=[],phPos=null;
const phRot=i=>(w_hash(i,77)-.5)*.13;
function phFond(){if(phCork)return phCork;const c=phCork=document.createElement('canvas');c.width=PH_CW;c.height=PH_CH;const k=c.getContext('2d');k.fillStyle='#b98a55';k.fillRect(0,0,PH_CW,PH_CH);
  const T=['#a37443','#cda26b','#8f6237','#d8b27c','#b07f4a'];for(let i=0;i<15000;i++){k.fillStyle=T[i%5];k.globalAlpha=.3+.4*w_hash(i,3);const x=w_hash(i,1)*PH_CW,y=w_hash(i,2)*PH_CH,r=1+w_hash(i,4)*4;k.fillRect(x,y,r*1.6,r)}
  k.globalAlpha=1;const g=k.createLinearGradient(0,0,0,110);g.addColorStop(0,'#3a220f99');g.addColorStop(1,'#3a220f00');k.fillStyle=g;k.fillRect(0,0,PH_CW,110);return c}
function phFit(k,t,w){if(k.measureText(t).width<=w)return t;while(t&&k.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trim()+'…'}
const phAt=i=>[(i%PH_COL+.5)*PH_CW/PH_COL,((i/PH_COL|0)+.5)*PH_CH/3+6];
function phDraw(o){
  const it=phItems(o.b),key=it.map(q=>q?q.id+q.n+q.u+(phImg(q)?1:0):'').join('|');if(o.k===key)return;o.k=key;const k=o.c;k.drawImage(phFond(),0,0);const HD="'Barlow Condensed','Arial Narrow',sans-serif";
  if(!it.some(Boolean)){k.save();k.translate(PH_CW/2,PH_CH/2);k.rotate(-.025);k.shadowColor='#0007';k.shadowBlur=16;k.shadowOffsetY=8;k.fillStyle='#fbf3cf';k.fillRect(-400,-125,800,250);k.shadowColor='transparent';k.fillStyle='#33475e';k.textAlign='center';k.font='700 74px '+HD;k.fillText('Accroche ta photo ici',0,-8,720);k.font='600 42px '+HD;k.fillStyle='#8a3a2a';k.fillText('La première a la meilleure place !',0,62,720);k.restore()}
  it.forEach((q,i)=>{if(!q)return;const[x,y]=phAt(i);k.save();k.translate(x,y);k.rotate(phRot(i));k.shadowColor='#1a0d04aa';k.shadowBlur=14;k.shadowOffsetX=4;k.shadowOffsetY=8;k.fillStyle='#fdfcf7';k.fillRect(-172,-142,344,284);k.shadowColor='transparent';k.shadowBlur=k.shadowOffsetX=k.shadowOffsetY=0;
    const im=phImg(q);k.fillStyle='#8fa7a8';k.fillRect(-160,-130,320,213);if(im)k.drawImage(im,-160,-130,320,213);k.textAlign='center';k.fillStyle='#22282b';k.font='700 27px '+HD;k.fillText(phFit(k,q.n,318),0,110);k.fillStyle='#8a3a2a';k.font='600 21px '+HD;k.fillText(phFit(k,q.u,318),0,133);k.restore()});
  o.tex.needsUpdate=true;const M=new THREE.Matrix4();it.forEach((q,i)=>{const[x,y]=phAt(i),r=phRot(i),e=q?1:0;M.makeScale(e,e,e).setPosition(((x+Math.sin(r)*128)/PH_CW-.5)*PH_LW,(.5-(y-Math.cos(r)*128)/PH_CH)*PH_LH,.03);o.pin.setMatrixAt(i,M)});o.pin.instanceMatrix.needsUpdate=true;
  if(!it.some(Boolean)){M.makeScale(1,1,1).setPosition(0,PH_LH*.105,.03);o.pin.setMatrixAt(0,M)}o.pin.computeBoundingSphere()}
const phMaj=()=>{for(const o of phBd)phDraw(o)};
function phBuild(b,mur){ // face vers +z, origine au sol
  const G0=new THREE.Group(),L=[],bx=(w,h,d,x,y,z,c,rx=0,rz=0)=>L.push({g:w_box(w,h,d),c:(v,k)=>k.set(c).multiplyScalar(.82+.36*noise(v.x*3+x*5+9,v.y*3+y*7+v.z*9)),m:w_M(x,y,z,rx,0,rz)}),cy=mur?1.95:1.72,a='#a87748',d='#8a5c36',hw=PH_LW/2,hh=PH_LH/2;
  for(const s of[-1,1]){bx(PH_LW+.24,.12,.1,0,cy+s*(hh+.05),.03,mur?'#a8772f':a);bx(.12,PH_LH+.2,.1,s*(hw+.06),cy,.03,mur?'#a8772f':a)}
  bx(PH_LW+.1,PH_LH+.1,.05,0,cy,-.05,d);
  if(!mur){for(const s of[-1,1]){bx(.15,3.35,.15,s*(hw+.2),1.32,-.06,d);bx(.1,.62,.1,s*(hw+.02),.42,-.06,a,0,s*.75)}bx(PH_LW+.4,.12,.1,0,.72,-.06,d);bx(PH_LW+.5,.1,.12,0,2.82,-.06,d);
    for(const s of[-1,1])for(let r=0;r<4;r++)for(let i=0;i<14;i++)L.push({g:w_box(.232,.028,.2),c:(v,k)=>k.set('#6d4a31').multiplyScalar(.7+.55*w_hash(i*7+r,s+4)),m:w_M(-1.6+i*.246+(r%2?.06:0),3.2-r*.098,-.06+s*(.07+r*.14),s*.6)});
    bx(3.42,.07,.1,0,3.25,-.06,d);bx(.3,.05,.07,0,2.68,.3,'#2b3033')}
  const wood=new THREE.Mesh(w_merge(L),new THREE.MeshLambertMaterial({vertexColors:true}));wood.castShadow=wood.receiveShadow=true;G0.add(wood);
  const cv=document.createElement('canvas');cv.width=PH_CW;cv.height=PH_CH;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const mt=new THREE.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:'#fff',emissiveIntensity:.18});
  const li=new THREE.Mesh(new THREE.PlaneGeometry(PH_LW,PH_LH),mt);li.position.set(0,cy,.025);li.receiveShadow=!mur;G0.add(li);
  const pin=new THREE.InstancedMesh(new THREE.SphereGeometry(.021,12,9),new THREE.MeshLambertMaterial(),PH_N),C=new THREE.Color();for(let i=0;i<PH_N;i++)pin.setColorAt(i,C.set(['#d3222f','#2f7fc4','#f0b429','#2f9a55'][(i*5+(i>>2))%4]));pin.position.set(0,cy,0);G0.add(pin);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.25),new THREE.MeshLambertMaterial({map:w_canvas(1024,150,k=>{k.fillStyle='#23463f';k.fillRect(0,0,1024,150);k.strokeStyle='#e8d29a';k.lineWidth=7;k.strokeRect(10,10,1004,130);k.fillStyle='#f6f1e2';k.textAlign='center';k.font="800 88px 'Barlow Condensed','Arial Narrow',sans-serif";k.fillText('PHOTOS DES PÊCHEURS',512,107,960)})}));sg.material.emissive.set('#fff');sg.material.emissiveMap=sg.material.map;sg.material.emissiveIntensity=.4;sg.position.set(0,cy+hh+(mur?.26:.14),mur?.02:.09);G0.add(sg);
  let lum=null;if(!mur){lum=new THREE.Mesh(w_box(.24,.02,.05),new THREE.MeshLambertMaterial({color:'#e8e2cc',emissive:'#ffc46a',emissiveIntensity:0}));lum.position.set(0,2.65,.3);G0.add(lum)}
  const o={b,g:G0,c:cv.getContext('2d'),tex,mt,sg,lum,pin,k:null};phBd.push(o);phDraw(o);return o}
/* emplacement : sol plat et sec près du quai principal, loin des portes, des sentiers et des personnages */
function phSite(){
  const d=W.docks[0],bx=d.x-d.dx*4,bz=d.z-d.dz*4,av=[[W.shopPos,6.8],...(W.markets||[]).map(m=>[m,6.6]),[W.casinoPos,8.6],[W.htArm,7],[W.htBou,7],...SPOT.l.map(o=>[o,5.5]),...(typeof exNp!=='undefined'?exNp.map(o=>[o,5]):[])].filter(q=>q[0]&&Number.isFinite(q[0].x));
  const sol=(x,z)=>{const h=walkHeight(x,z);return h===null||h<.35||Math.abs(h-ground(x,z))>.04?null:h};let best=null;
  for(const lache of[0,1,2]){
    for(let r=5;r<(lache?46:26);r+=1)for(let i=0;i<48;i++){const a=i*.1309,x=bx+Math.cos(a)*r,z=bz+Math.sin(a)*r,u=(x-d.x)*d.dx+(z-d.z)*d.dz,v=Math.abs((x-d.x)*d.dz-(z-d.z)*d.dx);
      if(u>-1||v<3.4&&u>-9||av.some(([o,m])=>Math.hypot(o.x-x,o.z-z)<m*(lache>1?.75:1)))continue;
      for(const tour of[0,.5,-.5]){const ry=Math.atan2(bx-x,bz-z)+tour,c=Math.cos(ry),s=Math.sin(ry);let lo=1e9,hi=-1e9,ok=true,tr=0;
        for(let k=-3;k<=3&&ok;k++){const X=x+c*k*.52,Z=z-s*k*.52,h=sol(X,Z);if(h===null||solid(X,Z,.85)||trail(X,Z)>.12){ok=false;break}lo=Math.min(lo,h);hi=Math.max(hi,h)}
        if(!ok||hi-lo>(lache?.55:.3))continue;let ph=0;
        for(let f=.9;f<=3.4&&ok;f+=.8)for(const k of[-1.2,0,1.2]){const X=x+s*f+c*k,Z=z+c*f-s*k,h=sol(X,Z);if(h===null||Math.abs(h-lo)>1||solid(X,Z,.35)){ok=false;break}ph+=Math.abs(h-lo)}
        if(!ok)continue;const n=Math.ceil(r/.7);let mur=0;for(let k=3;k<n;k++){const t=k/n,X=x+(bx-x)*t,Z=z+(bz-z)*t;if(walkHeight(X,Z)===null||solid(X,Z,.35))mur++}
        const sc=Math.abs(r-9)*.35+(hi-lo)*8+ph*.35+mur*3+Math.abs(tour);if(!best||sc<best.sc)best={x,z,ry,y:lo,sc,dh:hi-lo}}}
    if(best)return best}
  return null}
function phEnter(){phPos=null;const p=phSite();if(!p)return;phPos=p;const o=phBuild(S.place);o.g.position.set(p.x,p.y-.02,p.z);o.g.rotation.y=p.ry;W.scene.add(o.g);w_addBox(p.x,p.z,Math.cos(p.ry),Math.sin(p.ry),-1.62,-.24,1.62,.16);
  SPOT.add({x:p.x+Math.sin(p.ry)*1.3,z:p.z+Math.cos(p.ry)*1.3,r:2.7,t:'voir le tableau de photos',go(){phOuvre(S.place)}});phLoad(S.place)}
function phLeave(){for(const o of phBd)if(o.b!=='casino'){W.scene.remove(o.g);o.g.traverse(m=>{if(m.isInstancedMesh)m.dispose();m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()});o.tex.dispose();o.sg.material.map.dispose()}phBd=phBd.filter(o=>o.b==='casino');phFr.clear();phPos=null}
function phCasino(){if(phBd.some(o=>o.b==='casino')||!IN.scene)return;const o=phBuild('casino',1);o.g.position.set(-5.2,0,6.86);o.g.rotation.y=Math.PI;IN.scene.add(o.g);IN.spots.push({x:-5.2,z:5.7,n:'voir le tableau de photos',go(){phOuvre('casino')}});phLoad('casino')}

/* ---- partage sur claude.ai : miniatures par la présence, au plus ~2,3 Ko, seulement pendant qu'un ami regarde le tableau ---- */
let phQu=[],phEnv=null,phEnT=0,phStop=0;const phVuP=new Map(),phMi=new Map();
async function phMini(q){if(phMi.has(q.id))return phMi.get(q.id);const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=q.j});const c=document.createElement('canvas');let j='';
  for(const[w,h,k]of[[120,80,.5],[108,72,.4],[96,64,.35],[84,56,.25]]){c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);j=c.toDataURL('image/jpeg',k).slice(23);if(j.length<=2300)break}if(j.length>2300)j='';phMi.set(q.id,j);return j}
const phIci=()=>IN.on?'casino':S.place;
const phDevant=()=>phBo&&panelOpen&&tab==='tableau'?phBo:!IN.on&&phPos&&Math.hypot(phPos.x-pl.x,phPos.z-pl.z)<12?S.place:IN.on&&Math.hypot(IN.x+5.2,IN.z-5.7)<5?'casino':null;
function phPartage(dt){if(phHeb)return;const l=phLo[phIci()]||[];
  for(const[id,q]of NET.peers){const x=q.s.xm&&q.s.xm.photo,v=x&&x.v===phIci()&&q.s.p===S.place?x.v:'';if(v&&phVuP.get(id)!==v&&l.length&&!phQu.length)phQu=l.map(q=>({...q,b:v}));if(v)phVuP.set(id,v);else if(!x||!x.v)phVuP.delete(id)}
  phStop=(pl.mv||0)>.2||S.riding||S.boat?0:phStop+dt;if((phEnT-=dt)>0)return;phEnv=null;if(!phQu.length||!NET.peers.size||phStop<.5)return;const q=phQu.shift(),b=q.b;if(b!==phIci()){phQu=[];return}phEnT=2.6;
  phMini(q).then(j=>{if(j&&(phLo[b]||[]).some(o=>o.id===q.id)){let m=0;for(const o of phLo[b])m|=1<<o.s;phEnv=[b,q.s,phNm(q.n).slice(0,60),j,m]}},()=>{})}
function phRecu(q,t){const cle=q.id+'|',i=t[0]+'|'+t[1],o=phFr.get(cle+i);for(const[k,v]of phFr)if(v.pid===q.id&&v.b===t[0]&&!(t[4]>>v.s&1))phFr.delete(k);if(o&&o.r===t[3])return;if(phFr.size>40)return;phFr.set(cle+i,{pid:q.id,b:t[0],s:t[1],n:t[2],u:q.s.n,r:t[3],j:'data:image/jpeg;base64,'+t[3],id:'f'+q.id+i+t[3].length+t[3].slice(-24)});phRe();phMaj()}

/* ---- pages ---- */
const phCSS=`<style>.phg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,190px),1fr));gap:16px}.phc{all:unset;box-sizing:border-box;cursor:pointer;background:#fdfcf7;color:#22282b;padding:9px 9px 11px;border-radius:3px;box-shadow:0 2px 9px #0b2f3640;display:block;position:relative;border:1px solid #e4e2d8;transition:transform .12s}.phc:hover{transform:translateY(-3px)}.phc:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}.phc img,.phx img{width:100%;aspect-ratio:3/2;object-fit:cover;display:block;background:#9fb4b4}.phc b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:700 16px/1.15 var(--head);margin-top:8px;text-align:center}.phc small{display:block;text-align:center;font-size:13px;color:#8a3a2a;font-weight:600}
.phl{background:#b98a55 radial-gradient(#8f623766 1.4px,transparent 2px) 0 0/11px 13px;border:14px solid #7a5230;border-radius:8px;padding:20px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;box-shadow:inset 0 5px 18px #3a220f99}.phl .phc:nth-child(odd){rotate:-1.6deg}.phl .phc:nth-child(3n){rotate:1.8deg}.phl .phc::before{content:'';position:absolute;left:50%;top:-6px;width:15px;height:15px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9d8f,#d3222f 55%,#8d121c);box-shadow:2px 4px 4px #0006;z-index:1}.phv0{border:2px dashed #5a3a20;background:#ffffff1c;color:#3a220f;border-radius:4px;min-height:120px;height:100%;font-size:15px}
.phx{max-width:640px}.phx figure{margin:0 0 14px;background:#fdfcf7;padding:14px 14px 16px;border-radius:4px;box-shadow:0 3px 16px #0b2f3645;border:1px solid #e4e2d8}.phx figcaption{font:700 21px/1.2 var(--head);margin-top:12px;text-align:center;overflow-wrap:anywhere}.phx figcaption small{display:block;font:600 14px Barlow,sans-serif;color:var(--mute);margin-top:4px}.phi{font:600 17px Barlow,sans-serif;width:100%;min-height:44px;border:1px solid var(--line);border-radius:6px;padding:6px 12px;background:#fff;color:var(--ink)}.phm{font-weight:700;margin:0 0 12px}.phk{max-width:46em;margin-bottom:16px}
@media(max-width:760px){.phl{grid-template-columns:repeat(2,1fr);padding:14px;gap:14px;border-width:9px}}</style>`;
const phBt=(m,s,id,t,go,dis)=>`<button data-act="mod" data-mod="${m}" data-sub="${s}" data-id="${phE(id)}"${go?' class="go"':''}${dis?' disabled':''}>${t}</button>`;
const phDt=d=>d?new Date(d).toLocaleDateString('fr-CA',{day:'numeric',month:'long',year:'numeric'}):'';
const phCarte=(m,s,q,sub)=>`<button class="phc" data-act="mod" data-mod="${m}" data-sub="${s}" data-id="${phE(q.id)}"><img data-pi="${phE(q.id)}" alt=""><b>${phE(q.n)}</b>${sub?`<small>${phE(sub)}</small>`:''}</button>`;
let phMap=new Map(); // les images sont posées après coup : le HTML reste léger
function phSrc(l){phMap=new Map(l.filter(Boolean).map(q=>[q.id,q.j||q.src]));queueMicrotask(()=>{for(const i of $('pbody').querySelectorAll('[data-pi]')){const u=phMap.get(i.dataset.pi);if(u)i.src=u}})}
const phRe=()=>{try{const a=document.activeElement;if(panelOpen&&(tab==='photo'||tab==='tableau')&&!(a&&a.id==='phn'))renderPanel(1)}catch(e){}};
let phPg='';const phNote=t=>{if(phPg!==t){phPg=t;phMsg=''}return phMsg?`<p class="phm" role="status">${phE(phMsg)}</p>`:''};
function phVAlbum(){
  const q=phAl.find(p=>p.id===phSel);phSrc(phAl);
  if(q){const i=phAl.indexOf(q);return phCSS+phNote('photo')+`<div class="phx"><figure><img data-pi="${phE(q.id)}" alt="${phE(q.n)}"><figcaption>${phE(q.n)}<small>${phE(phBn(q.p))}, ${phE(phDt(q.d))}</small></figcaption></figure>
    <label for="phn" style="max-width:none">Légende<input id="phn" class="phi" maxlength="90" autocomplete="off" value="${phE(q.n)}"></label>
    <div class="row" style="margin:10px 0">${phBt('photo','nom',q.id,'Renommer',1)}${phBt('photo','dl',q.id,'Télécharger')}${phAsk===q.id?phBt('photo','sup',q.id,'Confirmer : supprimer',1):phBt('photo','sup',q.id,'Supprimer')}</div>
    <div class="row">${phBt('photo','voir',(phAl[i-1]||{}).id||'','Précédente',0,i<1)}${phBt('photo','voir',(phAl[i+1]||{}).id||'','Suivante',0,i>=phAl.length-1)}${phBt('photo','voir','','Retour à l\'album')}</div></div>`}
  return phCSS+phNote('photo')+`<div class="tot"><span>${phAl.length} photo${phAl.length>1?'s':''} sur ${PH_MAX}</span>${phBt('photo','sort','','Sortir l\'appareil photo',1,IN.on&&S.riding)}</div>
  <p class="phk">${phMem?'<b>Ton navigateur ne garde pas les photos : elles disparaîtront à la fermeture. Télécharge celles que tu aimes.</b> ':'Tes photos restent dans ce navigateur, sur cet appareil. '}Pour en montrer une, va au tableau de liège près du quai principal ou au casino.</p>
  ${phAl.length?`<div class="phg">${phAl.map(p=>phCarte('photo','voir',p)).join('')}</div>`:phPret?`<p>Aucune photo pour le moment. ${touch?'Touche Outil':'Appuie sur '+phE(kl('Period'))} pour sortir ton appareil.</p>`:'<p>Chargement…</p>'}`}
function phVTab(){const b=phBo;if(!b)return'<p>Approche un tableau de photos pour le voir.</p>';phLoad(b);const it=phItems(b),c=phB[b]||{},v=it.find(q=>q&&q.id===phVu);
  if(phSl>=0){phSrc(phAl);return phCSS+phNote('tableau')+`<p class="phk">Choisis la photo à accrocher.</p><div class="row" style="margin-bottom:16px">${phBt('tableau','retour','','Annuler')}</div>${phAl.length?`<div class="phg">${phAl.map(p=>phCarte('tableau','mettre',p)).join('')}</div>`:`<p>Ton album est vide. ${touch?'Touche Outil':'Appuie sur '+phE(kl('Period'))} pour sortir ton appareil photo.</p>`}`}
  phSrc(it);
  if(v)return phCSS+phNote('tableau')+`<div class="phx"><figure><img data-pi="${phE(v.id)}" alt="${phE(v.n)}"><figcaption>${phE(v.n)}<small>Accrochée par ${v.moi?'toi':phE(v.u)}${v.d?', '+phE(phDt(v.d)):''}</small></figcaption></figure><div class="row">${v.del?phAsk===v.id?phBt('tableau','oter',v.id,'Confirmer : retirer',1):phBt('tableau','oter',v.id,'Retirer du tableau'):''}${phBt('tableau','retour','','Retour au tableau')}</div></div>`;
  const n=it.filter(q=>q&&q.moi).length;
  return phCSS+phNote('tableau')+`<p class="phk"><b>${phE(phBn(b))}.</b> ${phHeb?`Tous les joueurs voient ce tableau. Tu peux y accrocher ${c.max||3} photos (${n} pour l'instant). Elles y restent 60 jours.`:'Ce tableau est à toi : il reste dans ton navigateur. Tes amis sur la même carte reçoivent une petite version de tes photos quand ils sont devant, tant que tu es en ligne.'}</p>${c.err?`<p class="phm">${phE(c.err)}</p>`:''}
  <div class="phl">${it.map((q,i)=>q?phCarte('tableau','voir',q,q.moi?'Toi':q.u):`<button class="phv0" data-act="mod" data-mod="tableau" data-sub="place" data-id="${i}">Accrocher ici</button>`).join('')}</div>`}
function phOuvre(b){phBo=b;phSl=-1;phVu=null;phAsk='';phMsg='';phPg='tableau';openT('tableau');phLoad(b,1);if(!phHeb&&NET.peers.size&&!phQu.length)phQu=(phLo[b]||[]).map(q=>({...q,b}))}
function phSauveB(){phPut('b',phLo)}
async function phMettre(p){const b=phBo,s=phSl;if(!p||s<0||phBusy)return;phMsg='';
  if(!phHeb){(phLo[b]=(phLo[b]||[]).filter(q=>q.s!==s)).push({...p,id:p.id+'-'+s,s});phSauveB();phSl=-1;phMsg='Photo accrochée !';sfx('step');phMaj();phQu=phLo[b].map(q=>({...q,b}));return}
  phBusy=true;phMsg='Envoi de la photo…';try{phServ(b,await acApi('photos',{b,s,n:p.n,j:p.j.slice(23)}));phSl=-1;phMsg='Photo accrochée ! Tout le monde peut la voir.';sfx('step')}catch(e){phMsg=e.message;if(e.http===409){phSl=-1;phLoad(b,1)}}phBusy=false;phRe();phMaj()}
async function phOter(id){const b=phBo;if(phBusy)return;if(phAsk!==id){phAsk=id;return}phAsk='';
  if(!phHeb){phLo[b]=(phLo[b]||[]).filter(q=>q.id!==id);phSauveB();phVu=null;phMsg='Photo retirée.';phMaj();return}
  phBusy=true;try{phServ(b,await acApi('photos/retirer',{id}));phVu=null;phMsg='Photo retirée.'}catch(e){phMsg=e.message;if(e.http===404){phVu=null;phLoad(b,1)}}phBusy=false;phRe();phMaj()}
function phDl(q){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=1040;c.height=830;const k=c.getContext('2d');k.fillStyle='#fdfcf7';k.fillRect(0,0,1040,830);k.imageSmoothingQuality='high';k.drawImage(im,40,40,960,640);k.textAlign='center';k.fillStyle='#22282b';k.font="700 40px 'Barlow Condensed','Arial Narrow',sans-serif";
    const L=[];let l='';for(const w of q.n.split(' ')){if(l&&k.measureText(l+' '+w).width>940){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);L.slice(0,2).forEach((t,i)=>k.fillText(t,520,(L.length>1?736:758)+i*48,960));
    const a=document.createElement('a');a.download='appat-du-gain-'+q.id+'.jpg';a.href=c.toDataURL('image/jpeg',.92);document.body.append(a);a.click();a.remove()};im.src=q.j}

/* ---- modules ---- */
MOD({id:'photo',tab:{t:'Album photo',name:'Photos'},view:phVAlbum,
  tools:()=>[{id:PH_ID,n:'Appareil photo'}],
  toolChange(n,o){if(n===PH_ID){tp=false;phZ=1;phLastY=[pl.yaw,pl.pitch]}else if(o===PH_ID)phEgo=false},
  press(){phSnap()},alt(){phSelfie()},wheel(s){if(phEgo)phD=clamp(Math.round((phD-s*.15)*100)/100,1,3.4);else phZ=clamp(Math.round((phZ+s*.25)*100)/100,1,5)},
  key(c){if(c==='Period'){if(S.riding)toast("Descends d'abord du véhicule.",1500);else TOOL.set(TOOL.cur===PH_ID?null:PH_ID);return true}if(!phOn())return false;if(c==='KeyN'){phEgo?phNext():phSelfie(true);return true}if(c==='KeyP'){phSelfie();return true}return false},
  tick(dt){if(phCd>0)phCd-=dt;if(phOn()&&!phEgo&&phZ>1){const f=1/phZ;pl.yaw=phLastY[0]+(pl.yaw-phLastY[0])*f;pl.pitch=phLastY[1]+(pl.pitch-phLastY[1])*f}phLastY=[pl.yaw,pl.pitch];
    if(IN.on)phCasino();if((phT-=dt)<0){phT=1;phLoad(phIci());const e=w_lampM?w_lampM.emissiveIntensity/2.2:0;for(const o of phBd)if(o.lum){o.mt.emissiveIntensity=.18+e*.2;o.lum.material.emissiveIntensity=e*2.4}}phPartage(dt)},
  cam:phCam,
  enter:phEnter,leave:phLeave,
  on(t,d){if(t==='catch'&&d&&F[d.sp]&&(!phBest||phBest.d!==S.day||d.w>phBest.w))phBest={sp:d.sp,w:d.w,d:S.day}},
  marks:()=>phPos?[{x:phPos.x,z:phPos.z,c:'#c98a4a',n:'Tableau de photos'}]:[],
  net(){const o=TOOL.cur===PH_ID&&!S.riding?{s:phSeq,m:phEgo?1:0,o:phPo,p:Math.round(pl.pitch*20)/20}:{};if(!phHeb){const v=phDevant();if(v)o.v=v;if(phEnv)o.t=phEnv}return Object.keys(o).length?o:null},
  netClean(v){if(!v||typeof v!=='object')return null;const o={s:ntInt(v.s,0,1e6),m:v.m===1?1:0,o:ntInt(v.o,0,PH_POSE.length-1)??0,p:ntNum(v.p,-1.3,1.3)??0};if(!phHeb){if(phBid(v.v))o.v=v.v;const t=v.t;if(Array.isArray(t)&&phBid(t[0])&&ntInt(t[1],0,PH_N-1)!==null&&typeof t[3]==='string'&&t[3].length<=2400&&/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(t[3])&&ntInt(t[4],0,4095)!==null)o.t=[t[0],t[1],phNm(t[2]).slice(0,60),t[3],t[4]]}return o},
  netDraw(q,xm,dt,t){const x=xm&&xm.photo;if(x&&x.t&&(x.t[0]===S.place||x.t[0]==='casino')&&q.phT!==x.t){q.phT=x.t;phRecu(q,x.t)}
    const vw=q.view,on=x&&x.s!==null&&q.s.tl===PH_ID&&vw&&vw.av&&vw.g.visible&&!q.s.v;let h=q.ph;if(!on){if(h){h.g.visible=h.h.g.visible=false;phFish(h.h,'',0,0);if(h.p){h.p=0;if(vw)vw.anim=''}h.s=undefined}return}
    if(!h||h.vw!==vw){h=q.ph={vw,g:new THREE.Group(),h:{g:new THREE.Group(),f:null,fk:''},s:undefined,p:0};h.g.rotation.order='YXZ';h.g.add(phModel());const f=h.f=new THREE.Sprite(new THREE.SpriteMaterial({map:lfGlowTex(),color:'#ffffff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));f.scale.setScalar(2.2);f.position.set(0,.05,-.09);h.g.add(f);vw.g.add(h.g,h.h.g)}
    const a=vw.av,y=a.rotation.y,sn=Math.sin(y),cs=Math.cos(y),im=vw.sp<.4&&!q.s.r,c=q.s.c,D=x.m?.62:.27;h.g.visible=h.h.g.visible=true;
    if(im){const n=x.m?PH_POSE[x.o][1]:'ph_tient';h.p=1;a.userData.play(n)}else if(h.p){h.p=0;vw.anim=''}
    h.g.position.set(a.position.x-sn*D+cs*(x.m?.13:0),a.position.y+(x.m?1.5:1.545),a.position.z-cs*D-sn*(x.m?.13:0));h.g.rotation.set(x.m?0:x.p,x.m?y+Math.PI:y,0);
    h.h.g.position.copy(a.position);h.h.g.rotation.y=y;phFish(h.h,c?c[0]:'',c?c[2]:0,x.m&&x.o===4&&c&&im);
    h.f.material.opacity=Math.max(0,h.f.material.opacity-dt*3.2);if(h.s!==undefined&&x.s!==h.s){h.f.material.opacity=1;if(a.position.distanceTo(W.cam.position)<25)sfx('ph_clic')}h.s=x.s},
  netGone(q){if(q.ph){phFish(q.ph.h,'',0,0);q.ph.f.material.dispose();q.ph.g.parent&&q.ph.g.parent.remove(q.ph.g,q.ph.h.g);q.ph=null}q.phT=null;let k=0;for(const[i,v]of phFr)if(v.pid===q.id){phFr.delete(i);k=1}if(k)phMaj();phVuP.delete(q.id)},
  act(s,id){phMsg='';if(s==='voir'){phSel=id||null;phAsk='';sfx('ui');$('pbody').scrollTop=0}else if(s==='sort'){closePanel();TOOL.set(PH_ID);wantLock()}
    const q=phAl.find(p=>p.id===id);if(!q)return;
    if(s==='nom'){q.n=phNm($('phn')?$('phn').value:'')||q.n;phPut('p:'+q.id,q);phMsg='Légende enregistrée.';sfx('ui')}else if(s==='dl'){phDl(q);phMsg='Photo téléchargée.'}
    else if(s==='sup'){if(phAsk!==id){phAsk=id;return}phAsk='';phAl=phAl.filter(p=>p!==q);phPut('p:'+id);phSel=null;phMsg='Photo supprimée.';sfx('plop')}}});
MOD({id:'tableau',tab:{t:'Tableau de photos',name:'Tableau',show:()=>false},view:phVTab,
  act(s,id){if(s!=='oter')phAsk='';if(s==='place'){phSl=clamp(+id|0,0,PH_N-1);phMsg='';sfx('ui')}else if(s==='voir'){phVu=id;phMsg='';sfx('ui')}else if(s==='retour'){phSl=-1;phVu=null;phMsg='';sfx('ui')}else if(s==='mettre')phMettre(phAl.find(p=>p.id===id));else if(s==='oter')phOter(id)}});
