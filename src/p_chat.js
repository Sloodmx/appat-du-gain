/* ============ CHAT ÉCRIT ET VOCAL ============
   Hébergé : self.PECHE_CHAT (reseau.js). Le serveur impose le nom, le rôle et les droits, et relaie la signalisation WebRTC ;
   le son va directement d'un joueur à l'autre. Sur claude.ai : le dernier message voyage dans la présence, sans vocal.
   Tout texte reçu est hostile : chClean, puis textContent ou canvas, jamais innerHTML. */
const chSrv=self.PECHE_CHAT||null,chLS='peche-chat-1';
const chClean=s=>Array.from((typeof s==='string'?s.slice(0,1000):'').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}\u2028\u2029]/gu,c=>c==='\u200d'?c:' ').replace(/\p{M}{4,}/gu,'').replace(/\s+/g,' ').trim()).slice(0,200).join('');
const chNum=(v,a,b,d)=>typeof v==='number'&&v>=a&&v<=b?v:d,chKey=n=>String(n).toLowerCase().slice(0,40);
const chCfg=(()=>{let o={};try{o=JSON.parse(localStorage.getItem(chLS))||{}}catch(e){}const vol=new Map();if(o.vol&&typeof o.vol==='object')for(const[k,v]of Object.entries(o.vol).slice(0,200))vol.set(chKey(k),chNum(v,0,2,1));
  return{hide:new Set(Array.isArray(o.hide)?o.hide.slice(0,300).map(chKey):[]),filter:!!o.filter,hud:o.hud!==false,v2:1,v3:1,auto:o.auto!==false,vu:o.vu?1:0,open:o.v3?!!o.open:false,near:o.v2?o.near!==false:false,master:chNum(o.master,0,2,1),chan:o.chan==='prox'?'prox':'salon',vol}})();
function chSave(){try{localStorage.setItem(chLS,JSON.stringify({...chCfg,hide:[...chCfg.hide],vol:Object.fromEntries(chCfg.vol)}))}catch(e){}}
const chBAD=/(?<!\p{L})(tabarnak|t[aâ]barnac|c[aâ]lisse?|ostie|osti|estie|criss?e?|cibo[iî]re|merde|marde|put(?:ain|e)|encul[ée]e?s?|connard|conne|connasse|salope|b[aâ]tard|fuck(?:er|ing)?|shit|bitch|asshole|cunt)(?!\p{L})/giu;
const chShow=t=>chCfg.filter?t.replace(chBAD,w=>w[0]+'*'.repeat(w.length-1)):t;
const chNow=()=>performance.now()/1000;
let chMsgs=[],chVer=1,chSub='joueurs',chDraft='',chPick=null,chMuted=new Set(),chOut=[0,'','salon'],chLast=-9,chSeen=new Map(),chLocal=0,chNote='',chBar=null,chLog=null,chPill=null,chBtn=null,chPtt=null,chHudV=0,chPttDown=false;
const chBub=new Map(); // id -> {t,until}
const chMe=()=>{try{return CPT.me||null}catch(e){return null}},chMod=()=>{const m=chMe();return!!(chSrv&&m&&(m.role==='admin'||m.role==='moderateur'))};
const chMyId=()=>chSrv?chSrv.me:NET.me,chMyName=()=>{const m=chSrv&&chMe();return m&&m.nom||NET.name||'Toi'};
const chName=id=>{const q=NET.peers.get(id);return q?q.s.n:id===chMyId()?chMyName():'Joueur'};

/* ---- messages ---- */
function chAdd(o,old){
  const m=chClean(o.m);if(!m)return;const q={id:Number.isSafeInteger(o.id)?o.id:null,from:typeof o.from==='string'?o.from.slice(0,80):'',n:ntName(o.n)||'Joueur',role:o.role==='admin'||o.role==='moderateur'?o.role:'',c:o.c==='prox'?'prox':'salon',m,at:chNum(o.at,1,9e15,Date.now()),t:old?-99:chNow(),me:!!o.me};
  q.me=q.me||q.from===chMyId();q.k=++chLocal;chMsgs.push(q);if(chMsgs.length>60)chMsgs.shift();chVer++;
  if(!old&&!q.me&&!chCfg.hide.has(chKey(q.n))){chBub.set(q.from,{t:chShow(m),until:chNow()+Math.min(11,4.5+m.length*.04)});if(playing&&!chOpen())sfx('ui')}
}
function chSend(text,chan){
  const m=chClean(text),t=chNow();if(!m)return false;
  if(!NET.on){chSay('Tu es hors ligne. Le message n\'est pas parti.');return false}
  if(t-chLast<.8){chSay('Doucement, un message à la fois.');return false}
  if(chSrv){if(!chSrv.send({t:'chat',c:chan,m})){chSay('La connexion est coupée. Réessaie dans un instant.');return false}}
  else{chOut=[(chOut[0]+1)%1e6,m,chan];chAdd({m,n:chMyName(),from:NET.me,c:chan,me:true})}
  chLast=t;return true;
}
function chSay(t){chNote=t;const e=$('chnote');if(e)e.textContent=t;if(!panelOpen)toast(t,2200)}
const chWhy={muet:'Un modérateur t\'a rendu muet pour un moment.',parole:'Tu peux de nouveau parler.',vite:'Trop de messages d\'un coup. Attends quelques secondes.',droit:'Tu n\'as pas le droit de faire ça.',plein:'Le vocal est plein, 8 personnes au maximum.',voixvite:'Trop d\'essais du vocal. Attends quelques secondes, puis réessaie.'};
function chOn(m){
  if(!m||typeof m!=='object')return;const ids=l=>new Set(Array.isArray(l)?l.filter(i=>typeof i==='string').slice(0,64):[]);
  switch(m.t){
    case'chat':chAdd(m);break;
    case'hist':chMsgs=chMsgs.filter(q=>q.sys);chVer++;if(Array.isArray(m.l))for(const q of m.l.slice(-50))q&&chAdd(q,true);break;
    case'chatdel':{const i=chMsgs.findIndex(q=>q.id===m.id);if(i>=0){chBub.delete(chMsgs[i].from);chMsgs.splice(i,1);chVer++}break}
    case'chatno':chSay(Object.hasOwn(chWhy,m.c)?chWhy[m.c]:'Refusé par le serveur.');if((m.c==='muet'||m.c==='plein'||m.c==='voixvite')&&chV.on)chVStop();break;
    case'muets':chMuted=ids(m.l);chVer++;chPanel();break;
    case'relais':chV.rn=chNum(m.n,0,20,0);break;
    case'glace':chV.ice=Array.isArray(m.ice)?m.ice.slice(0,4).filter(o=>o&&typeof o==='object'):[];break;
    case'voix':chV.list=ids(m.l);chVSync();chPanel();break;
    case'rtc':chVSig(m.from,m.d);break;
    case'joined':chVClose();chV.list=new Set();if(chV.on)chSrv.send({t:'voix',on:true});break;
    case'coupe':chVClose();chV.list=new Set();chPanel();break;
  }
}
if(chSrv)chSrv.on=chOn;
function chPresence(){ // claude.ai : un message par changement de compteur, débit limité aussi à la réception
  const t=chNow();for(const[id,q]of NET.peers){const m=q.s.m;let s=chSeen.get(id);if(!s){chSeen.set(id,s={n:m?m[0]:0,k:4,t});continue}
    s.k=Math.min(4,s.k+(t-s.t)*.7);s.t=t;if(!m||m[0]===s.n)continue;s.n=m[0];if(s.k<1)continue;s.k--;
    if(m[2]==='prox'&&!chNear(q,60))continue;chAdd({m:m[1],n:q.s.n,from:id,c:m[2]})}
  if(chSeen.size>64)for(const k of chSeen.keys())if(!NET.peers.has(k))chSeen.delete(k);
}
const chP=new THREE.Vector3();
const chNear=(q,d)=>q.s.p===S.place&&!!q.s.in===IN.on&&Math.hypot(q.s.x-(IN.on?IN.x:pl.x),q.s.z-(IN.on?IN.z:pl.z))<d;

/* ---- vocal : maillage WebRTC, la plus petite identité appelle ---- */
const chV={on:false,busy:false,stream:null,ctx:null,mine:null,list:new Set(),ice:[],peers:new Map(),cut:false,listen:false,talk:false,rn:0,q:[],qt:0,err:'',tk:0};
const chVocalWhy=()=>!chSrv?'claude':!self.isSecureContext||!navigator.mediaDevices?'https':'';
const chVErr=e=>({NotAllowedError:'Le navigateur a refusé le micro. Autorise-le dans les réglages du site, à côté de l\'adresse, puis réessaie.',NotFoundError:'Aucun micro trouvé. Branche-en un, ou écoute sans micro.',NotReadableError:'Le micro est déjà utilisé par un autre programme.'})[e&&e.name]||'Le micro n\'a pas démarré. Réessaie.';
async function chVStart(listen){
  if(chV.on||chV.busy||chVocalWhy())return;if(!NET.on||!chSrv.me){chV.err='Connecte-toi à un salon d\'abord.';chPanel();return}
  if(chMuted.has(chSrv.me)){chV.err=chWhy.muet;chPanel();return}
  chV.busy=true;chV.err='';chPanel();
  try{
    if(!chV.ctx){chV.ctx=new(self.AudioContext||self.webkitAudioContext)()}chV.ctx.resume().catch(()=>{});
    if(!listen){const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
      if(!chV.busy){s.getTracks().forEach(t=>t.stop());return}
      chV.stream=s;const tr=s.getAudioTracks()[0];tr.enabled=false;tr.onended=()=>{if(chV.stream===s){chVStop();chV.err='Le micro a été débranché.';chPanel()}};
      const an=chV.ctx.createAnalyser();an.fftSize=512;const src=chV.ctx.createMediaStreamSource(s);src.connect(an);chV.mine={an,src,t:-9};chVCapt(src)}
    chV.on=true;chV.listen=!!listen;chV.cut=false;if(!chSrv.send({t:'voix',on:true}))throw Error('ws');
  }catch(e){chVStop();chV.err=e.message==='ws'?'La connexion est coupée. Réessaie.':chVErr(e)}
  chV.busy=false;chPanel();
}
function chVStop(){ // coupe tout : pistes, connexions, liste
  const was=chV.on;chV.on=chV.busy=chV.talk=false;chVClose();if(chV.stream){const s=chV.stream;chV.stream=null;s.getTracks().forEach(t=>t.stop())}
  if(chV.mine){chV.mine.src.disconnect();if(chV.mine.pr){chV.mine.pr.onaudioprocess=null;chV.mine.pr.disconnect()}chV.mine=null}if(was)chSrv.send({t:'voix',on:false});if(chV.ctx)chV.ctx.suspend().catch(()=>{});chPanel();
}
function chVDrop(p){p.dead=true;if(p.rel)chSrv.send({t:'relais',to:p.id,on:false});chV.peers.delete(p.id);if(p.pc)try{p.pc.onicecandidate=p.pc.ontrack=p.pc.onconnectionstatechange=null;p.pc.close()}catch(e){}for(const n of p.nodes)try{n.disconnect()}catch(e){}if(p.el){p.el.srcObject=null;p.el=null}}
function chVClose(){for(const p of[...chV.peers.values()])chVDrop(p);chV.q.length=0;chV.rn=0}
const chVPut=(to,d)=>{if(chV.q.length<400)chV.q.push({t:'rtc',to,d})};
/* Secours : si la connexion directe entre deux joueurs échoue (pare-feu, VPN, réseau mobile), la voix passe par le serveur.
   16 kHz, un octet par échantillon (loi mu), seulement quand on parle. */
const chMu=x=>{const s=x<0?128:0;x=Math.min(32635,Math.abs(x)*32767)+132;let e=7;for(let m=16384;e>0&&!(x&m);m>>=1)e--;return~(s|e<<4|(x>>e+3)&15)&255};
const chMuT=new Float32Array(256);for(let i=0;i<256;i++){const u=~i&255,e=u>>4&7,v=(((u&15)<<3)+132<<e)-132;chMuT[i]=(u&128?-v:v)/32768}
function chVCapt(src){const c=chV.ctx,pr=c.createScriptProcessor(2048,1,1),z=c.createGain();z.gain.value=0;let acc=0,n=0,ph=0,out=[];const st=16000/c.sampleRate;
  pr.onaudioprocess=e=>{if(!chV.on||!chV.talk||!(chV.rn>0)){out=[];return}const d=e.inputBuffer.getChannelData(0);for(let i=0;i<d.length;i++){acc+=d[i];n++;ph+=st;if(ph>=1){ph-=1;out.push(chMu(acc/n));acc=n=0}}while(out.length>=960)chSrv.bin&&chSrv.bin(new Uint8Array(out.splice(0,960)))};
  src.connect(pr);pr.connect(z);z.connect(c.destination);chV.mine.pr=pr}
function chVSon(b){ // [longueur de l'identité][identité][son]
  if(!chV.on||!(b instanceof ArrayBuffer)||b.byteLength<4||b.byteLength>2300)return;const u=new Uint8Array(b),k=u[0];if(k>40||k+1>=u.length)return;const p=chV.peers.get(String.fromCharCode(...u.subarray(1,1+k)));if(!p||!p.rel)return;
  const c=chV.ctx,s=u.subarray(1+k),B=c.createBuffer(1,s.length,16000),f=B.getChannelData(0);for(let i=0;i<s.length;i++)f[i]=chMuT[s[i]];const now=c.currentTime;if(!(p.nt>now))p.nt=now+.14;else if(p.nt>now+.7)return;const q=c.createBufferSource();q.buffer=B;q.connect(p.inn);q.start(p.nt);p.nt+=B.duration;p.heard=(p.heard||0)+1}
function chVRelay(p){if(p.rel)return;p.rel=true;if(!p.nodes.length)chVChain(p);chSrv.send({t:'relais',to:p.id,on:true});chVer++}
if(chSrv)chSrv.son=chVSon;
function chVPeer(id,n,tries){
  const old=chV.peers.get(id);if(old)chVDrop(old);
  let pc;try{pc=new RTCPeerConnection({iceServers:chV.ice})}catch(e){try{pc=new RTCPeerConnection()}catch(x){pc=null}}
  const p={id,n,pc,wait:[],nodes:[],tries:tries||0,born:chNow(),bad:0,t:-9,ok:false,ready:false};chV.peers.set(id,p);
  if(!pc){chVRelay(p);return p}
  const tr=chV.stream&&chV.stream.getAudioTracks()[0];if(tr)pc.addTrack(tr,chV.stream);else if(chSrv.me<id)pc.addTransceiver('audio',{direction:'recvonly'});
  pc.onicecandidate=e=>{if(e.candidate&&e.candidate.candidate)chVPut(id,{k:'ice',n,c:e.candidate.candidate,mid:e.candidate.sdpMid,li:e.candidate.sdpMLineIndex})};
  pc.ontrack=e=>chVSound(p,e.track);
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;p.ok=s==='connected';if(p.ok){p.bad=0;p.tries=0;if(p.rel){p.rel=false;chSrv.send({t:'relais',to:p.id,on:false})}}else if(s==='failed')p.bad=1;else if(s==='disconnected')p.bad=chNow()+5;chVer++};
  return p;
}
function chVSound(p,track){
  if(p.src||track.kind!=='audio')return;const c=chV.ctx,s=new MediaStream([track]);p.el=new Audio();p.el.muted=true;p.el.srcObject=s;p.el.play().catch(()=>{}); // Chrome ne remplit la source que si un élément lit le flux
  if(!p.nodes.length)chVChain(p);p.src=c.createMediaStreamSource(s);p.src.connect(p.inn);p.nodes.push(p.src)}
function chVChain(p){
  const c=chV.ctx,src=c.createGain(),an=c.createAnalyser(),g=c.createGain(),pn=c.createPanner(),dir=c.createGain(),spa=c.createGain();an.fftSize=512;g.gain.value=0;
  pn.panningModel='HRTF';pn.distanceModel='linear';pn.refDistance=3;pn.maxDistance=60;pn.rolloffFactor=1;
  src.connect(an);src.connect(g);g.connect(dir);dir.connect(c.destination);g.connect(pn);pn.connect(spa);spa.connect(c.destination);dir.gain.value=spa.gain.value=0;Object.assign(p,{inn:src,an,g,pn,dir,spa,nodes:[src,an,g,pn,dir,spa]});
}
async function chVCall(id,tries){const p=chVPeer(id,crypto.getRandomValues(new Uint32Array(1))[0]%1e9,tries);if(!p.pc)return;try{const o=await p.pc.createOffer();if(p.dead)return;await p.pc.setLocalDescription(o);if(!p.dead)chVPut(id,{k:'offer',n:p.n,sdp:p.pc.localDescription.sdp})}catch(e){if(!p.dead)p.bad=1}}
function chVSync(){
  const me=chSrv.me;for(const p of[...chV.peers.values()])if(!chV.on||!chV.list.has(p.id))chVDrop(p);
  if(!chV.on||!chV.list.has(me))return;for(const id of chV.list)if(id!==me&&me<id&&!chV.peers.has(id)&&chV.peers.size<7)chVCall(id);
}
async function chVSig(id,d){
  if(!chV.on||typeof id!=='string'||!chV.list.has(id)||!d||typeof d!=='object')return;let p=chV.peers.get(id);const first=chSrv.me<id;
  try{
    if(d.k==='offer'&&!first&&typeof d.sdp==='string'){if(!p&&chV.peers.size>=7)return;p=chVPeer(id,d.n,p?Math.max(p.tries,p.rel?1:0):0);if(!p.pc)return;await p.pc.setRemoteDescription({type:'offer',sdp:d.sdp});if(p.dead)return;const a=await p.pc.createAnswer();if(p.dead)return;await p.pc.setLocalDescription(a);if(p.dead)return;chVPut(id,{k:'answer',n:p.n,sdp:p.pc.localDescription.sdp});await chVIce(p)}
    else if(d.k==='again'&&first){if(!p||!p.rel&&chNow()-p.born>2.5)chVCall(id,p?p.tries+1:0)}
    else if(!p||d.n!==p.n)return;
    else if(d.k==='answer'&&first&&p.pc.signalingState==='have-local-offer'){await p.pc.setRemoteDescription({type:'answer',sdp:d.sdp});if(!p.dead)await chVIce(p)}
    else if(d.k==='ice'){const c={candidate:String(d.c),sdpMid:String(d.mid),sdpMLineIndex:d.li|0};if(p.ready)await p.pc.addIceCandidate(c).catch(()=>{});else if(p.wait.length<60)p.wait.push(c)}
  }catch(e){if(p&&!p.dead)p.bad=1;console.warn('vocal',e.message)}
}
async function chVIce(p){p.ready=true;for(const c of p.wait.splice(0))await p.pc.addIceCandidate(c).catch(()=>{})}
const chBuf=new Float32Array(512);
function chLoud(an){an.getFloatTimeDomainData(chBuf);let s=0;for(let i=0;i<512;i+=2)s+=chBuf[i]*chBuf[i];return Math.sqrt(s/256)>.012}
const chTalks=id=>{if(id===chMyId())return!!(chV.mine&&chV.talk&&chNow()-chV.mine.t<.35);const p=chV.peers.get(id);return!!p&&chNow()-p.t<.35};
const chAt=(a,v,t)=>a.setTargetAtTime(v,t,.05);
function chVTick(){
  const t=chNow();if(!chV.on)return;
  if(t-chV.qt>.07&&chV.q.length){chV.qt=t;chSrv.send(chV.q.shift())}
  chV.talk=!!chV.stream&&!chV.cut&&!chMuted.has(chSrv.me)&&(chCfg.open||!!key.KeyZ||chPttDown)&&!(chOpen()&&!chCfg.open);
  const tr=chV.stream&&chV.stream.getAudioTracks()[0];if(tr&&tr.enabled!==chV.talk)tr.enabled=chV.talk;
  if(t<chV.tk)return;chV.tk=t+.05;const c=chV.ctx,ct=c.currentTime;if(c.state==='suspended')c.resume().catch(()=>{});
  if(chV.talk&&chLoud(chV.mine.an))chV.mine.t=t;
  const L=c.listener,cam=W.cam;cam.getWorldPosition(chP);const e=cam.matrixWorld.elements;
  if(L.positionX){chAt(L.positionX,chP.x,ct);chAt(L.positionY,chP.y,ct);chAt(L.positionZ,chP.z,ct);chAt(L.forwardX,-e[8],ct);chAt(L.forwardY,-e[9],ct);chAt(L.forwardZ,-e[10],ct);chAt(L.upX,e[4],ct);chAt(L.upY,e[5],ct);chAt(L.upZ,e[6],ct)}
  else{L.setPosition(chP.x,chP.y,chP.z);L.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6])}
  for(const p of[...chV.peers.values()]){
    const q=NET.peers.get(p.id),k=q?chKey(q.s.n):'',hid=!q||chCfg.hide.has(k)||chMuted.has(p.id);
    if(p.g){const vol=hid?0:(chCfg.vol.get(k)??1)*chCfg.master,near=q&&chNear(q,60);chAt(p.g.gain,vol,ct);chAt(p.dir.gain,chCfg.near?0:1,ct);chAt(p.spa.gain,chCfg.near&&near?1:0,ct);
      if(near){const o=q.pose||q.s;if(p.pn.positionX){chAt(p.pn.positionX,o.x,ct);chAt(p.pn.positionY,(o.y||0)+1.6,ct);chAt(p.pn.positionZ,o.z,ct)}else p.pn.setPosition(o.x,(o.y||0)+1.6,o.z)}
      if(!hid&&(near||!chCfg.near)&&chLoud(p.an))p.t=t}
    if(!p.ok&&!p.rel&&(t-p.born>5||p.tries>0||p.bad===1))chVRelay(p);if(p.rel){if(t-p.born>90&&chSrv.me<p.id&&p.pc)chVCall(p.id,1);continue}
    const late=!p.ok&&t-p.born>15;
    if((p.bad&&t>p.bad||late)&&t-p.born>Math.min(20,2+p.tries*4)){if(chSrv.me<p.id)chVCall(p.id,p.tries+1);else{p.born=t;p.tries++;p.bad=0;chVPut(p.id,{k:'again',n:p.n})}}
  }
}
addEventListener('pagehide',()=>{if(chV.on||chV.busy)chVStop()});
setInterval(()=>{if(document.hidden&&chV.on)try{chVTick()}catch(e){}},100);

/* ---- au-dessus de la tête ---- */
let chIcoT=null;
function chIco(){if(chIcoT)return chIcoT;const c=document.createElement('canvas');c.width=c.height=96;const k=c.getContext('2d');k.lineCap='round';k.fillStyle='#0b2f36';k.beginPath();k.arc(48,48,44,0,7);k.fill();k.fillStyle=k.strokeStyle='#fff';k.lineWidth=6;k.beginPath();k.moveTo(22,40);k.lineTo(32,40);k.lineTo(46,27);k.lineTo(46,69);k.lineTo(32,56);k.lineTo(22,56);k.fill();for(const r of[12,23]){k.beginPath();k.arc(50,48,r,-.8,.8);k.stroke()}
  chIcoT=new THREE.CanvasTexture(c);chIcoT.colorSpace=THREE.SRGBColorSpace;return chIcoT}
function chPaint(sp,t){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=224;const F='600 32px Barlow,Arial,sans-serif';k.font=F;const L=[];let l='';
  for(let w of t.split(' ')){while(k.measureText(w).width>450){let i=w.length;while(i>1&&k.measureText(w.slice(0,i)).width>450)i--;if(l){L.push(l);l=''}L.push(w.slice(0,i));w=w.slice(i)}const n=l?l+' '+w:w;if(k.measureText(n).width>450){L.push(l);l=w}else l=n}if(l)L.push(l);
  if(L.length>5){L.length=5;L[4]=L[4].slice(0,-1)+'…'}
  const w=Math.max(...L.map(s=>k.measureText(s).width))+44,h=L.length*39+20,y=222-h;k.fillStyle='#fffffff2';k.beginPath();k.roundRect?k.roundRect(256-w/2,y,w,h,18):k.rect(256-w/2,y,w,h);k.fill();k.font=F;k.textAlign='center';k.fillStyle='#0b2f36';L.forEach((s,i)=>k.fillText(s,256,y+40+i*39));
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;if(sp.material.map)sp.material.map.dispose();sp.material.map=x;sp.material.needsUpdate=true;return h/224}
const chSpr=()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.center.set(.5,0);return s};
function chHeads(){
  const t=chNow();for(const[id,b]of chBub)if(t>b.until)chBub.delete(id);
  for(const[id,q]of NET.peers){const v=q.view;let h=q.chH;if(h&&h.v!==v){for(const s of[h.b,h.i]){s.parent&&s.parent.remove(s);if(s===h.b&&s.material.map)s.material.map.dispose();s.material.dispose()}h=q.chH=null}
    if(!v)continue;const b=chBub.get(id),talk=chTalks(id);if(!b&&!talk&&!h)continue;
    if(!h){h=q.chH={v,b:chSpr(),i:chSpr(),t:''};h.i.material.map=chIco();v.g.add(h.b,h.i)}
    const T=v.tag.position,vis=v.tag.visible,D=Math.max(3,W.cam.getWorldPosition(chP).distanceTo(T));
    h.b.visible=vis&&!!b;h.i.visible=vis&&talk;if(b&&h.t!==b.t){h.t=b.t;h.h=chPaint(h.b,b.t)}
    if(b){h.b.position.set(T.x,T.y+D*.027,T.z);h.b.scale.set(D*.36,D*.1575,1)}
    if(talk){h.i.position.set(T.x,T.y+D*(b?.036+.1575*h.h:.03),T.z);h.i.scale.set(D*.045,D*.045,1)}}
}

/* ---- dans le jeu : journal, saisie, boutons tactiles ---- */
const chCss=document.createElement('style');chCss.textContent=`
#chhud{position:fixed;z-index:5;left:14px;bottom:194px;width:min(330px,42vw);display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none}#chlog{display:flex;flex-direction:column;gap:3px;width:100%;color:#fff;font:600 15px/1.3 Barlow,system-ui,sans-serif;text-shadow:0 1px 3px #000c,0 0 2px #000c}
#chlog p{margin:0;overflow-wrap:anywhere;transition:opacity .8s;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}#chlog b{color:#ffe27a}#chlog .chsys{color:#bfeee6}#chlist .chsys{color:var(--mute);font-style:normal}#chlog i{font-style:normal;opacity:.85}
#chpill{max-width:100%;padding:6px 12px;border-radius:6px;background:#0b2f36cc;color:#fff;font:600 14px/1.3 Barlow,system-ui,sans-serif}
#chbar{position:fixed;z-index:9;left:14px;bottom:194px;width:min(560px,calc(100vw - 28px));display:flex;gap:6px;padding:8px;background:#0b2f36f2;border-radius:8px}#chbar.hide,#chlog.hide,#chpill.hide,#chtb.hide,#chptt.hide{display:none}
#chbar input{flex:1;min-width:0;min-height:44px;font:600 17px Barlow,system-ui,sans-serif;padding:6px 12px;border:0;border-radius:6px;background:#fff;color:#0b2f36;-webkit-user-select:text;user-select:text}
#chhud.up{bottom:262px;z-index:9}#chtb,#chptt{display:none;position:fixed;z-index:7;right:16px;background:#0b2f36cc;color:#fff}.touch #chtb{display:block;top:140px}.touch #chptt{display:block;top:192px;touch-action:none}#chptt.on{background:#d3222f}.menu #chtb,.menu #chptt{display:none}
.touch #chhud{bottom:auto;top:218px;width:min(300px,64vw)}.touch #chlog{font-size:14px}.touch #chbar{bottom:auto;top:8px;z-index:12}.touch #chhud.up{bottom:auto;top:78px;padding:8px;background:#0b2f36e6;border-radius:8px}
@media(max-width:700px){.touch #chhud{top:252px}.touch #chhud.up{top:128px}#chbar{flex-wrap:wrap}#chbar input{flex-basis:100%;order:-1}}
@media(max-height:560px){.touch #chhud{top:190px}.touch #chtb{top:8px;right:112px}.touch #chptt{top:140px}}
#chlist{display:flex;flex-direction:column;gap:2px;max-height:min(46vh,430px);overflow:auto;border:1px solid var(--line);border-radius:6px;padding:8px 12px;margin-bottom:10px;-webkit-user-select:text;user-select:text}
#chlist>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:start;padding:5px 0}#chlist p{margin:0;overflow-wrap:anywhere}#chlist small{color:var(--mute);font-size:14px;margin-left:8px}#chlist button{min-height:36px;padding:4px 12px;font-size:14px}#chlist .row{grid-column:1/-1;margin:2px 0 6px}
.chf{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.chf input{flex:1 1 220px;min-height:44px;font:600 17px Barlow,sans-serif;padding:6px 12px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink);-webkit-user-select:text;user-select:text}
.chv{list-style:none;padding:0;margin:0 0 14px}.chv li{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0}.chv div{flex:1 1 150px}.chv b{display:block}.chv label{display:flex;gap:8px;align-items:center;flex:1 1 180px}.chv input,.chr input{flex:1;min-height:32px;accent-color:var(--red)}.chr{display:flex;gap:10px;align-items:center;margin:10px 0;max-width:460px}`;
document.head.append(chCss);
const chEl=(t,id,c)=>{const e=document.createElement(t);if(id)e.id=id;if(c)e.className=c;return e};
const chOpen=()=>!!chBar&&!chBar.classList.contains('hide');
const chChanT=()=>chCfg.chan==='prox'?'Proximité':'Salon';
function chMake(){
  chLog=chEl('div','chlog');chLog.setAttribute('role','log');chLog.setAttribute('aria-label','Chat');chPill=chEl('div','chpill','hide');chPill.setAttribute('role','status');
  chBar=chEl('form','chbar','hide');chBar.setAttribute('aria-label','Écrire un message');const c=chEl('button'),i=chEl('input'),s=chEl('button');c.type='button';c.id='chchan';c.title='Changer de canal (Tab)';i.maxLength=400;i.autocomplete='off';i.enterKeyHint='send';i.setAttribute('aria-label','Message');s.textContent='Envoyer';s.className='go';
  c.onclick=()=>{chChan();i.focus()};chBar.append(c,i,s);
  chBar.onsubmit=e=>{e.preventDefault();if(!i.value.trim()||chSend(i.value,chCfg.chan)){i.value='';chClose()}};
  chBar.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();chClose()}else if(e.key==='Tab'&&e.target===i){e.preventDefault();chChan()}});chBar.addEventListener('keyup',e=>e.stopPropagation());
  chBar.addEventListener('focusout',()=>setTimeout(()=>{if(chOpen()&&!chBar.contains(document.activeElement)&&document.hasFocus())chClose(true)},60));
  chBtn=chEl('button','chtb');chBtn.textContent='Écrire';chBtn.onclick=()=>chOpenBar();
  chPtt=chEl('button','chptt','hide');chPtt.textContent='Parler';chPtt.onpointerdown=e=>{e.preventDefault();chPttDown=true;chPtt.classList.add('on');try{chPtt.setPointerCapture(e.pointerId)}catch(x){}};chPtt.onpointerup=chPtt.onpointercancel=chPtt.onlostpointercapture=()=>{chPttDown=false;chPtt.classList.remove('on')};chPtt.oncontextmenu=e=>e.preventDefault();
  const h=chEl('div','chhud');h.append(chLog,chPill);document.body.append(h,chBar,chBtn,chPtt);
}
function chChan(){chCfg.chan=chCfg.chan==='prox'?'salon':'prox';chSave();if(chBar)chBar.firstChild.textContent=chChanT()}
function chOpenBar(){
  if(!playing||panelOpen||FS.st==='catch'||FS.st==='fight')return false;if(NET.talking&&NET.talking())NET.talk(false);
  for(const k in key)key[k]=0;release0();exitLock();setMenu(false);chBar.firstChild.textContent=chChanT();chBar.classList.remove('hide');const i=chBar.children[1];i.focus({preventScroll:true});chKeyb();chHudV=0;return true;
}
function chClose(soft){chBar.classList.add('hide');chHudV=0;if(!soft){$('gl').focus({preventScroll:true});wantLock()}}
function chKeyb(){try{navigator.virtualKeyboard&&navigator.virtualKeyboard.show()}catch(e){}} // clavier natif (console, tablette) quand le navigateur l'offre
function chLine(m){const p=chEl('p');if(m.sys){p.className='chsys';p.textContent=m.m;return p}const b=chEl('b');b.textContent=(m.me?'Toi':m.n)+' : ';p.append(b);if(m.c==='prox'){const i=chEl('i');i.textContent='(tout près) ';p.append(i)}p.append(document.createTextNode(chShow(m.m)));return p}
function chHud(){
  const t=chNow(),op=chOpen(),show=playing&&!panelOpen&&(chCfg.hud||op);chLog.classList.toggle('hide',!show);chLog.parentNode.classList.toggle('up',op&&chMsgs.length>0);chBtn.classList.toggle('hide',!playing||panelOpen||op);chPtt.classList.toggle('hide',!playing||panelOpen||!chV.on||chV.listen||chCfg.open);
  const l=show?chMsgs.filter(m=>!chCfg.hide.has(chKey(m.n))&&(op||t-m.t<13)).slice(op?-8:-5):[],sig=chVer+'|'+op+'|'+l.map(m=>m.k).join();
  if(sig!==chHudV){chHudV=sig;chLog.replaceChildren(...l.map(m=>{const p=chLine(m);p.chT=m.t;return p}))}
  for(const p of chLog.children)p.style.opacity=!op&&t-p.chT>11?0:1;
  const who=chV.on?[...chV.peers.keys()].filter(chTalks).map(chName).slice(0,4):[];
  const s=!chV.on?'':(chV.listen?'Vocal : écoute seulement':chV.cut?'Vocal : micro coupé':chCfg.open?(chTalks(chMyId())?'Vocal : tu parles':'Vocal : micro ouvert'):chV.talk?'Vocal : tu parles':touch?'Vocal : tiens le bouton Parler':'Vocal : tiens '+kl('KeyZ')+' pour parler')+(who.length?'. Parle : '+who.join(', '):'');
  if(chPill.textContent!==s)chPill.textContent=s;chPill.classList.toggle('hide',!s||!playing||panelOpen);
}

/* ---- panneau Amis : Joueurs, Discussion, Vocal ---- */
const chB=(sub,id,t,go,on)=>`<button data-act="chat" data-sub="${sub}" data-id="${ntEsc(id===''?sub:id)}"${go?' class="go"':''}${on===undefined?'':` aria-pressed="${!!on}" class="${on?'on':''}"`}>${t}</button>`;
function chPanel(){try{if(panelOpen&&tab==='amis'&&chSub!=='joueurs'){if(CHAT.busy())return;renderPanel(1)}}catch(e){}}
const chTabs=()=>`<div class="row seg" style="margin-bottom:18px">${[['joueurs','Joueurs'],['discussion','Discussion'],['vocal','Vocal']].map(([k,t])=>chB('tab',k,t,0,chSub===k)).join('')}</div>`;
function chVDisc(){
  return `${NET.on?'':'<p style="margin-bottom:10px">Tu es hors ligne. Le chat revient dès que la connexion revient.</p>'}<div id="chlist" role="log" aria-label="Messages"></div>
<form class="chf" id="chform"><input id="chin" maxlength="400" autocomplete="off" enterkeyhint="send" aria-label="Message" placeholder="Ton message"><button class="go">Envoyer</button></form>
<div class="row seg" style="margin-bottom:8px">${chB('chan','salon','Salon',0,chCfg.chan==='salon')}${chB('chan','prox','Proximité',0,chCfg.chan==='prox')}</div>
<p id="chnote" role="status" style="margin-bottom:6px">${ntEsc(chNote)}</p>
<h3 class="sec">Phrases rapides</h3><div class="row" style="margin-bottom:16px">${ntPH.map((p,i)=>chB('ph',i,ntEsc(p))).join('')}</div>
<h3 class="sec">Réglages</h3><p style="margin-bottom:10px">Entrée ouvre la saisie pendant que tu joues. Salon parle à tout le monde, Proximité aux joueurs à moins de 60 m.${chSrv?' Le serveur garde les 50 derniers messages en mémoire, jamais sur disque.':''}</p>
<div class="row seg" style="margin-bottom:14px">${chB('hud','',chCfg.hud?'Messages à l\'écran : oui':'Messages à l\'écran : non',0,chCfg.hud)}${chB('filter','',chCfg.filter?'Filtre de gros mots : oui':'Filtre de gros mots : non',0,chCfg.filter)}</div>
${chCfg.hide.size?`<h3 class="sec">Joueurs masqués</h3><div class="row">${[...chCfg.hide].map(n=>chB('show',n,'Réafficher '+ntEsc(n))).join('')}</div>`:''}`;
}
function chVVoc(){
  const why=chVocalWhy();
  if(why)return `<p>${{claude:'Le chat vocal est réservé à la version hébergée du jeu. Ici, écris dans l\'onglet Discussion.',https:'Le micro exige une adresse sécurisée. Ouvre le jeu avec une adresse qui commence par https, et demande à la personne qui l\'héberge de l\'activer si elle ne marche pas.',nav:'Ce navigateur ne permet pas le vocal. Essaie une version récente de Chrome, Edge, Firefox ou Safari.'}[why]}</p>`;
  const me=chMyId(),v=chV,mod=chMod(),list=[...v.list].filter(i=>i!==me),err=v.err?`<p role="status" style="font-weight:700;margin-bottom:12px">${ntEsc(v.err)}</p>`:'';
  const slider=(k,val,t)=>`<input type="range" min="0" max="200" step="5" value="${Math.round(val*100)}" data-chv="${ntEsc(k)}" aria-label="${ntEsc(t)}">`;
  return `${err}${v.on?`<div class="row" style="margin-bottom:14px">${v.listen?'':chB('cut','',v.cut?'Rétablir le micro':'Couper le micro',v.cut)}${chB('stop','','Quitter le vocal')}</div>
${v.listen?'<p style="margin-bottom:12px">Tu écoutes sans micro. Quitte puis active le micro pour parler.</p>':`<h3 class="sec">Façon de parler</h3><div class="row seg" style="margin-bottom:14px">${chB('ptt','','Appuyer pour parler ('+ntEsc(kl('KeyZ'))+')',0,!chCfg.open)}${chB('open','','Micro ouvert',0,chCfg.open)}</div>`}`
  :`<p style="margin-bottom:12px">Le son va directement d'un joueur à l'autre, ou passe par le serveur si la connexion directe est bloquée. Les participants peuvent donc voir l'adresse IP des autres. N'active le vocal qu'avec des gens de confiance.</p><div class="row" style="margin-bottom:14px">${v.busy?'<p role="status">Le navigateur te demande la permission.</p>':chB('mic','','Activer le micro',1)+chB('ecoute','','Écouter sans micro')}</div>`}
<h3 class="sec">Entendre</h3><div class="row seg">${chB('near','','Selon la distance',0,chCfg.near)}${chB('all','','Salon entier',0,!chCfg.near)}</div><label class="chr">Volume des voix ${slider('*',chCfg.master,'Volume des voix')}</label>
<h3 class="sec">Dans le vocal, ${v.list.size} sur 8</h3>${v.on?`${v.listen?'':'<div style="margin-bottom:12px"><b>Ton micro</b><div class="bar" style="width:220px;height:12px;background:#0b2f3626;border-radius:6px;overflow:hidden"><i id="chlev" style="display:block;height:100%;width:0;background:#0a7050"></i></div><small>La barre doit bouger quand tu parles.</small></div>'}<ul class="chv"><li data-chw="${ntEsc(me)}"><div><b>${ntEsc(chMyName())} (toi)</b><span></span></div></li>${list.map(id=>{const n=chName(id),k=chKey(n);return `<li data-chw="${ntEsc(id)}"><div><b>${ntEsc(n)}</b><span></span></div><label>Volume ${slider(k,chCfg.vol.get(k)??1,'Volume de '+n)}</label>${chB(chCfg.hide.has(k)?'show':'hide',k,chCfg.hide.has(k)?'Réafficher':'Masquer')}${mod?chB('mute',id,'Rendre muet'):''}</li>`}).join('')}</ul>`:`<p>${list.length?ntEsc(list.map(chName).join(', ')):'Personne pour le moment.'}</p>`}
${mod&&chMuted.size?`<h3 class="sec">Joueurs muets</h3><div class="row">${[...chMuted].filter(i=>i!==me).map(i=>chB('unmute',i,'Rendre la parole à '+ntEsc(chName(i)))).join('')}</div>`:''}`;
}
const chRole={admin:'admin',moderateur:'modérateur'};
function chFill(l){ // le texte des autres entre seulement par textContent
  const bas=l.scrollHeight-l.scrollTop-l.clientHeight<60||!l.dataset.v,mod=chMod(),fk=document.activeElement&&l.contains(document.activeElement)?document.activeElement.dataset.sub+'/'+document.activeElement.dataset.id:null;l.dataset.v=chVer+'/'+chPick;
  const rows=chMsgs.filter(m=>!chCfg.hide.has(chKey(m.n))).map(m=>{
    const d=chEl('div'),p=chLine(m),s=chEl('small'),h=new Date(m.at);s.textContent=(chRole[m.role]?chRole[m.role]+', ':'')+String(h.getHours()).padStart(2,'0')+' h '+String(h.getMinutes()).padStart(2,'0');p.append(s);d.append(p);
    const bt=(sub,id,t)=>{const b=chEl('button');b.textContent=t;b.dataset.act='chat';b.dataset.sub=sub;b.dataset.id=id;return b},can=chSrv&&m.id&&(m.me||mod);
    if(!m.me||can){const b=bt('pick',m.k,'Options');b.setAttribute('aria-expanded',chPick===m.k);d.append(b);if(chPick===m.k){const r=chEl('div','','row');if(!m.me)r.append(bt('hide',chKey(m.n),'Masquer ce joueur'));if(can)r.append(bt('del',m.id,'Supprimer le message'));if(mod&&!m.me&&NET.peers.has(m.from))r.append(chMuted.has(m.from)?bt('unmute',m.from,'Rendre la parole'):bt('mute',m.from,'Rendre muet 1 h'));d.append(r)}}
    return d});
  if(!rows.length){const p=chEl('p');p.textContent='Aucun message pour le moment.';rows.push(p)}l.replaceChildren(...rows);if(bas)l.scrollTop=l.scrollHeight;
  if(fk)for(const b of l.querySelectorAll('button'))if(b.dataset.sub+'/'+b.dataset.id===fk){b.focus({preventScroll:true});break}
}
function chLive(){ // appelé pendant que le panneau est ouvert
  if(!panelOpen||tab!=='amis')return;const l=$('chlist');if(l&&l.dataset.v!==chVer+'/'+chPick)chFill(l);
  const i=$('chin');if(i&&!i.chOk){i.chOk=1;i.value=chDraft}
  const lv=$('chlev');if(lv&&chV.mine){chV.mine.an.getFloatTimeDomainData(chBuf);let s=0;for(let i=0;i<512;i+=2)s+=chBuf[i]*chBuf[i];lv.style.width=Math.min(100,Math.sqrt(s/256)*420)+'%'}
  if(chSub==='vocal')for(const e of document.querySelectorAll('[data-chw]')){const id=e.dataset.chw,p=chV.peers.get(id),t=chMuted.has(id)?'Rendu muet':chTalks(id)?'Parle':id===chMyId()?(chV.listen?'Écoute':chV.cut?'Micro coupé':'Silencieux'):!p||!p.ok&&!p.rel?'Connexion':p.rel?'Prêt, par le serveur':'Prêt, en direct',s=e.querySelector('span');if(s&&s.textContent!==t)s.textContent=t}
}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='chin')chDraft=t.value;else if(t.dataset&&t.dataset.chv){const v=clamp(+t.value/100,0,2);if(t.dataset.chv==='*')chCfg.master=v;else chCfg.vol.set(t.dataset.chv,v);chSave()}});
document.addEventListener('submit',e=>{if(e.target.id!=='chform')return;e.preventDefault();const i=$('chin');if(chSend(i.value,chCfg.chan)){i.value=chDraft='';const n=$('chnote');chNote='';if(n)n.textContent=''}i.focus()});

const CHAT={
  // ligne système : prises, arrivées, départs, casino
  sys(t){const m=chClean(t);if(!m)return;chMsgs.push({id:null,from:'',n:'',role:'',c:'salon',sys:1,m,at:Date.now(),t:chNow(),me:true,k:++chLocal});if(chMsgs.length>60)chMsgs.shift();chVer++},
  tick(dt){if(!chBar)chMake();if(!chSrv)chPresence();if(chV.on)chVTick();chHeads();chHud();chLive()},
  key(e){if((canon(e.code)!=='Enter'&&e.code!=='NumpadEnter')||e.repeat||!chBar||chOpen()||panelOpen||/^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test(e.target.tagName||''))return false;if(!chOpenBar())return false;e.preventDefault();return true},
  view(){return chTabs()+(chSub==='discussion'?chVDisc():chSub==='vocal'?chVVoc():NET.view())},
  busy(){if(chSub==='joueurs')return false;const a=document.activeElement;return!!(a&&(a.id==='chin'||a.dataset&&a.dataset.chv))}, // ne pas reconstruire le panneau sous les doigts
  tab(t){if(['joueurs','discussion','vocal'].includes(t))chSub=t},
  act(sub,id){
    switch(sub){
      case'tab':CHAT.tab(id);chPick=null;chNote='';break;
      case'chan':chCfg.chan=id==='prox'?'prox':'salon';break;case'hud':chCfg.hud=!chCfg.hud;break;case'filter':chCfg.filter=!chCfg.filter;chVer++;break;
      case'ph':if(ntPH[+id])chSend(ntPH[+id],chCfg.chan);break;case'pick':chPick=chPick===+id?null:+id;chVer++;chLive();return;
      case'hide':chCfg.hide.add(chKey(id));chPick=null;chVer++;break;case'show':chCfg.hide.delete(chKey(id));chVer++;break;
      case'del':chSrv&&chSrv.send({t:'chatdel',id:+id});return;case'mute':chSrv&&chSrv.send({t:'muet',id,min:60});return;case'unmute':chSrv&&chSrv.send({t:'muet',id,min:0});return;
      case'mic':chCfg.auto=true;chSave();chVStart(false);return;case'ecoute':chCfg.auto=true;chSave();chVStart(true);return;case'stop':chCfg.auto=false;chSave();chVStop();return;
      case'cut':chV.cut=!chV.cut;break;case'ptt':chCfg.open=false;break;case'open':chCfg.open=true;break;case'near':chCfg.near=true;break;case'all':chCfg.near=false;break;
      default:return}
    chSave();renderPanel(1);chLive();
  },
  open:()=>chOpenBar(),out:()=>chSrv?undefined:chOut[0]?chOut:undefined, // pour ntSend
  clean:m=>Array.isArray(m)&&Number.isInteger(m[0])&&m[0]>=0&&m[0]<=1e6&&typeof m[1]==='string'?[m[0],chClean(m[1]),m[2]==='prox'?'prox':'salon']:null, // pour ntClean
  bubble:id=>{const b=chBub.get(id);return b?b.t:''},speaking:id=>chTalks(id),get voice(){return chV}
};
