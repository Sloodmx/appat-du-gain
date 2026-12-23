/* ============ ROULETTE EN DIRECT ============
   Quand deux joueurs ou plus sont à la table, la manche est commune. Tout passe par la présence : chacun publie son état, jamais d'ordre.
   Un des joueurs tient la table (h) : phase 0 attente de la première mise, 1 mises ouvertes, 2 mises fermées, 3 numéro dévoilé.
   Tirage : l'hôte publie d'abord l'empreinte d'un secret. Une fois les mises fermées, chaque joueur publie un nombre au hasard, puis l'hôte dévoile
   le secret. Le numéro sort du mélange, donc personne ne peut le connaître avant la fermeture, même pas l'hôte.
   Argent : chacun règle seulement le sien. La mise engagée vit dans S.cs.rt (sauvegardée) jusqu'au règlement ou au remboursement. */
const RT_BET=20,RT_SHUT=5,RT_SHOW=9.5,RT_D=6.2;
const RT_K=[...Array(37).keys()].map(n=>'n'+n).concat('c1','c2','c3','d1','d2','d3','manque','pair','rouge','noir','impair','passe');
const RT_C=['#ffb020','#39b6ff','#ff7ac0','#b08bff','#2fe0c0','#ff7f4a','#f4f1e6','#c3e64a'];
const rtG={h:null,cur:null,eng:null,spin:null,v3:null,a3:0,k:0,ready:'',w:null,o:null,oSeq:0,seen:new Map(),bad:new Map(),done:[],tl:0,live:false,lock:false,sig:'',keep:0,solo:new Map()};
/* ---- empreinte SHA-256, sans crypto.subtle (absent hors https) ---- */
const rtSha=(()=>{const K=[],H0=[],fr=x=>(x-Math.floor(x))*4294967296|0;for(let n=2;K.length<64;n++){let p=1;for(let i=2;i*i<=n;i++)if(n%i===0){p=0;break}if(p){if(H0.length<8)H0.push(fr(Math.sqrt(n)));K.push(fr(Math.cbrt(n)))}}
  return s=>{const b=[...new TextEncoder().encode(s)],L=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:L>>>i*8&255);const H=H0.slice(),w=new Int32Array(64),r=(x,n)=>x>>>n|x<<32-n;
    for(let o=0;o<b.length;o+=64){for(let i=0;i<64;i++)if(i<16){const j=o+i*4;w[i]=b[j]<<24|b[j+1]<<16|b[j+2]<<8|b[j+3]}else{const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10)}
      let[A,B,C,D,E,F0,G0,Z]=H;for(let i=0;i<64;i++){const t=Z+(r(E,6)^r(E,11)^r(E,25))+(E&F0^~E&G0)+K[i]+w[i]|0,u=(r(A,2)^r(A,13)^r(A,22))+(A&B^A&C^B&C)|0;Z=G0;G0=F0;F0=E;E=D+t|0;D=C;C=B;B=A;A=t+u|0}
      [A,B,C,D,E,F0,G0,Z].forEach((v,i)=>H[i]=H[i]+v|0)}
    return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')}})();
const rtHex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>v.toString(16).padStart(2,'0')).join('');
const rtHash=s=>rtSha('roulette|'+s).slice(0,32);
const rtMix=(s,r,x)=>rtSha(s+'|'+r+'|'+x);
function rtNum(s,r,x){const d=rtMix(s,r,x),lim=Math.floor(4294967296/37)*37;for(let i=0;i<8;i++){const v=parseInt(d.substr(i*8,8),16);if(v<lim)return v%37}return 0}
/* ---- sauvegarde de la mise engagée ---- */
function rtSave(o,fish){if(!o||typeof o!=='object'||!Array.isArray(o.b))return undefined;const b=[],u=new Set();
  for(const q of o.b.slice(0,49))if(q&&RT_K.includes(q.k)&&!u.has(q.k)){u.add(q.k);const c=Math.round(+q.c),f=Array.isArray(q.f)?q.f.slice(0,200).map(fish).filter(Boolean):[];for(const x of f)if(x.m===1)delete x.m;b.push({k:q.k,c:c>0&&c<1e9?c:0,f})}
  return b.length?{r:String(o.r).slice(0,12),b,n:Number.isInteger(o.n)&&o.n>=0&&o.n<37?o.n:null}:undefined}
/* ---- qui est à la table ---- */
const rtNear=()=>IN.on&&Math.hypot(IN.x-5.6,IN.z-.2)<4;
const rtOpen=()=>IN.on&&panelOpen&&tab==='casino'&&csU.game==='ro';
const rtAt=()=>!!IN.on&&playing&&!(csU.busy&&csU.game==='ro')&&(rtOpen()||rtNear()&&(csU.ro.size>0||!!rtG.eng));
const rtOf=q=>q.s.xm&&q.s.p===S.place&&q.s.xm.rt||null;
const rtDead=(id,v)=>(rtG.bad.get(id)||0)>1||!!(v.h&&rtG.seen.get(id)?.dead);
const rtPeers=()=>{const l=[];if(NET.on)for(const[id,q]of NET.peers){const v=rtOf(q);if(v&&v.t&&q.s.in)l.push({id,n:q.s.n,v})}return l.sort((a,b)=>a.id<b.id?-1:1)};
const rtLive=()=>rtG.live;
const rtLock=()=>!!rtG.spin||!!rtG.eng||rtG.live&&!!rtG.cur&&(rtG.cur.p===2||rtG.cur.p===1&&ntNow()>rtG.cur.dl);
const rtShown=()=>rtG.eng?new Map(rtG.eng.b.map(q=>[q.k,q])):null;
const rtMine=()=>[...(csU.busy&&csU.shown||rtShown()||csU.ro)].map(([k,b])=>[RT_K.indexOf(k),Math.round(csStakeVal(b)),b.f.length?1:0]).filter(a=>a[1]>0);
/* ---- argent : une seule fois par manche, retirer S.cs.rt et payer vont toujours ensemble ---- */
function rtEngage(r){
  const all={c:csRoCash(),f:csRoFish()};if(!csU.ro.size)return;
  if(!csStakeVal(all)||all.c>S.money||all.c>csMax()||!csOk(all.f,all.c)||!all.f.every(f=>S.cooler.includes(f))){csU.ro.clear();csU.msg="Ta mise n'est plus valide, elle est retirée";return}
  const e={r,b:[...csU.ro].map(([k,b])=>({k,c:b.c,f:b.f})),n:null};csU.roLast=all.c?e.b.filter(q=>q.c).map(q=>[q.k,q.c]):csU.roLast;csU.ro.clear();csU.sel.clear();
  csS().rt=rtG.eng=e;rtG.engT=ntNow();csTake(all);hud()}
function rtRefund(back,why){const e=S.cs&&S.cs.rt;if(!e)return;delete S.cs.rt;rtG.eng=null;const keep=back&&!csU.ro.size;
  for(const q of e.b){csPay(q,1);if(keep)csU.ro.set(q.k,{c:q.c,f:q.f})}saveNow();hud();if(why){csU.msg=`<span>Mises rendues<small>${why}</small></span>`;if(!rtOpen())toast('Roulette : mises rendues. '+why,3200)}rtRedraw()}
function rtSettle(n){const e=S.cs&&S.cs.rt;if(!e)return null;delete S.cs.rt;rtG.eng=null;const cost=e.b.reduce((t,q)=>t+csStakeVal(q),0),win=[];let got=0;
  for(const q of e.b)if(csHit(q.k,n)){got+=csPay(q,csRet(q.k));win.push(q.k)}S.cs.net+=got-cost;saveNow();hud();return{n,got,cost,win}}
/* ---- roue ---- */
function rtSpinMk(n,el,A){const T=Math.PI*2,a0=csU.ang%T,i=csWheel.indexOf(n),a1=a0+T*2+(((A-a0)%T)+T)%T;return{n,a0,a1,pock:i*T/37,t0:ntNow()-el,D:csCalm()?.05:RT_D,tick:0}}
const rtAtU=(s,u)=>csWheelAt(u,s.a0,s.a1,s.pock);
function rtFrame(){const s=rtG.spin;if(!s)return;const el=ntNow()-s.t0,u=Math.min(1,el/s.D),q=rtAtU(s,u);if(rtOpen()){csU.ang=q.ang;csWheelDraw(q.ang,q.ball,q.rad)}
  if(u<.9&&el-s.tick>.04+u*u*.26&&(rtOpen()||rtNear())){s.tick=el;sfx('click')}if(u<1)requestAnimationFrame(rtFrame);else rtEnd()}
function rtEnd(){const s=rtG.spin;if(!s)return;rtG.spin=null;csU.ang=s.a1;const n=s.n,r=rtG.eng&&rtG.eng.n===n?rtSettle(n):null;
  if(r){csShow(r);rtG.w=[s.r,r.got-r.cost];sfx(r.got>r.cost?'cash':r.got?'plop':'snap');if(!rtOpen())toast(`Roulette : ${rtNom(n)}, ${csSg(r.got-r.cost)}`,3200)}
  else{csU.num=n;csU.hist=[n,...csU.hist].slice(0,10);csU.msg=`<span>${rtNom(n)}<small>Tu n'avais pas de mise sur cette bille</small></span>`}
  rtG.last=s.r;rtG.ready='';rtRedraw()}
const rtNom=n=>n+(n?csRed.has(n)?' rouge':' noir':' vert');
// appelé par la roulette en solo : les amis dans le casino voient aussi rouler la bille
function rtSolo(n,a0,a1,pock){rtG.oSeq=(rtG.oSeq+1)%1e6;rtG.o=[rtG.oSeq,n];rtG.v3={n,a0,a1,pock,t0:ntNow(),D:csCalm()?.05:RT_D}}
/* ---- table tenue par ce joueur ---- */
function rtNew(){const s=rtHex(8);return{r:rtHex(4),p:0,dl:0,s,c:rtHash(s),x:'',e:0}}
function rtHost(t,at,ps,first){
  const h=rtG.h,bets=l=>l.filter(q=>q.v.b.length);
  if(h.p<2&&(!at||!ps.length||!first)){rtG.h=null;return}
  const on=bets(ps),mine=at&&csU.ro.size>0;
  if(h.p===0){if(on.length||mine){h.p=1;h.dl=Math.max(t+RT_BET*(h.cont?.3:1),h.cont||0);h.t1=t}}
  else if(h.p===1){
    if(!on.length&&!mine)h.p=0,h.cont=0;
    else{const rdy=on.every(q=>q.v.y===h.r)&&(!mine||rtG.ready===h.r),idle=ps.length-on.length+(mine?0:1);
      if(t>=h.dl||rdy&&(!idle||t-h.t1>10)){h.p=2;h.t2=t;h.dl=t+RT_SHUT}}}
  else if(h.p===2){const x=ps.filter(q=>q.v.x&&q.v.x[0]===h.r).map(q=>q.v.x[1]);
    if(t>=h.dl||t-h.t2>1.1&&ps.every(q=>rtDead(q.id,q.v)||q.v.x&&q.v.x[0]===h.r)){h.x=x.sort().slice(0,16).join('');h.p=3;h.dl=t+RT_SHOW}}
  else if(t>=h.dl)rtG.h=at&&ps.length&&first?rtNew():null;
  if(rtG.h)rtG.h.e=rtG.h.p?Math.max(0,Math.ceil(rtG.h.dl-t)):0}
/* ---- suivre la manche publiée, la mienne ou celle d'un ami ---- */
function rtFollow(t,h,id,at){
  let c=rtG.cur;
  if(!c||c.r!==h.r){
    if(rtG.eng&&rtG.eng.n===null){rtRefund(true,'La manche a changé.');if(id)rtG.bad.set(id,(rtG.bad.get(id)||0)+.5)}
    c=rtG.cur={r:h.r,c:h.c,p:h.p,dl:t+h.e,ok:h.p<2&&!rtG.done.includes(h.r),x:'',seen:0};if(h.p<3&&at&&h.z&&!rtG.spin)csU.hist=h.z.slice();c.new=1}
  if(h.p!==c.p){c.p=h.p;c.dl=t+h.e;c.new=1}else if(h.p)c.dl=Math.min(c.dl,t+h.e);
  if(!c.new)return;c.new=0;
  if(h.p===1&&at)sfx('ui');
  if(h.p===2&&c.ok&&at&&!c.x){c.x=rtHex(4);rtG.done.push(h.r);if(rtG.done.length>40)rtG.done.shift();rtG.w=null;csU.num=null;csU.msg='Rien ne va plus';rtEngage(h.r);sfx('bell')}
  if(h.p===3&&!c.seen){c.seen=1;const l=h.x.match(/.{8}/g)||[],e=rtG.eng&&rtG.eng.r===h.r&&rtG.eng.n===null;
    const ok=rtHash(h.s)===c.c&&l.every((v,i)=>!i||l[i-1]<=v)&&(!e||!id||l.includes(c.x)||l.length>=16);
    if(!ok){if(e)rtRefund(true,rtHash(h.s)===c.c?'Ta connexion a pris du retard.':"Le tirage n'a pas pu être vérifié.");if(id&&rtHash(h.s)!==c.c)rtG.bad.set(id,(rtG.bad.get(id)||0)+1);return}
    const n=rtNum(h.s,h.r,h.x),el=RT_SHOW-h.e;if(e){rtG.eng.n=n;saveNow()}
    const s=rtSpinMk(n,el>1.2?el:0,parseInt(rtMix(h.s,h.r,h.x).slice(-6),16)/16777216*6.283185);s.r=h.r;rtG.v3=s;
    if(at||e){rtG.spin=s;csU.num=null;csU.msg='La bille roule';requestAnimationFrame(rtFrame)}
    else{csU.ang=s.a1}
  }
  rtRedraw()}
/* ---- boucle : tourne aussi quand le panneau est ouvert ou l'onglet caché ---- */
function rtLoop(){
  if(typeof S==='undefined'||!S||!playing)return;const t=ntNow(),gap=t-rtG.tl;rtG.tl=t;
  if(rtG.eng&&(!S.cs||S.cs.rt!==rtG.eng))rtG.eng=null; // partie remplacée
  if(S.cs&&S.cs.rt&&S.cs.rt!==rtG.eng){ // mise engagée avant un rechargement
    const n=S.cs.rt.n;if(n===null)rtRefund(false,"La manche d'avant n'était pas finie.");else{const r=rtSettle(n);csSay(r.got-r.cost,'à la roulette');toast(`Roulette, ta dernière mise : ${rtNom(n)}, ${csSg(r.got-r.cost)}`,4000)}}
  if(rtG.spin&&t-rtG.spin.t0>rtG.spin.D+.1)rtEnd();
  if(!IN.on&&!rtG.eng&&!rtG.h){rtG.cur=null;rtG.live=rtG.lock=false;rtG.w=null;rtG.seen.clear();return}
  if(gap>3)rtG.h=null; // l'onglet dormait : un autre a pris la table
  const at=rtAt(),ps=rtPeers(),me=NET.me;
  // couleur libre
  if(at)for(const q of ps)if(q.v.k===rtG.k&&q.id<me){const u=new Set(ps.map(p=>p.v.k));for(let i=0;i<8;i++)if(!u.has(i)){rtG.k=i;break}break}
  const any=csU.ro.size>0||ps.some(q=>q.v.b.length),pubs=[];
  if(NET.on)for(const[id,q]of NET.peers){const v=rtOf(q),h=v&&v.h;if(!h){rtG.seen.delete(id);continue}
    const sig=h.r+h.p+h.e;let o=rtG.seen.get(id);if(!o||o.sig!==sig||!h.p&&!any)rtG.seen.set(id,o={sig,t,dead:0});if(t-o.t>(h.p===2?7:5))o.dead=1;
    if(!rtDead(id,v))pubs.push({id,h})}
  if(rtG.h&&me)pubs.push({id:me,h:rtG.h,own:1});pubs.sort((a,b)=>a.id<b.id?-1:1);
  if(rtG.h){rtHost(t,at,ps,!!me&&!!pubs.length&&!!pubs[0].own);if(rtG.h){rtG.h.z=csU.hist.slice(0,10);const o=pubs.find(p=>p.own);if(o)o.h=rtG.h}}
  else if(at&&ps.length&&!pubs.length&&me&&!rtG.spin&&!(rtG.eng&&t-rtG.engT<2.5)&&!ps.some(q=>q.id<me&&!rtDead(q.id,q.v))){rtG.h=rtNew();rtG.h.z=csU.hist.slice(0,10);if(rtG.cur&&rtG.cur.p===1&&rtG.cur.dl>t)rtG.h.cont=rtG.cur.dl;pubs.push({id:me,h:rtG.h,own:1})}
  const list=pubs.filter(p=>!p.own||rtG.h),wait=rtG.eng&&rtG.eng.n===null,H=wait?list.find(p=>p.h.r===rtG.eng.r):list[0];
  if(H&&!rtG.spin){rtG.lost=0;rtFollow(t,H.h,H.own?null:H.id,at)}
  else if(wait){rtG.lost=rtG.lost||t;if(t-rtG.lost>(NET.on?2.5:8)){rtG.lost=0;rtG.cur=null;rtRefund(true,'Celui qui tenait la table est parti.')}}
  else if(!H&&!rtG.spin)rtG.cur=null;
  if(rtG.eng&&rtG.eng.n===null&&t-rtG.engT>14){rtG.cur=null;rtRefund(true,'La bille ne partait pas.')}
  const live=at&&ps.length>0||!!rtG.spin||!!rtG.eng,lock=rtLock();
  if(live!==rtG.live||lock!==rtG.lock){if(live&&!rtG.live)csU.msg=csU.msg||'';rtG.live=live;rtG.lock=lock;rtRedraw()}
  // bille d'un joueur seul, vue par les autres
  for(const[id,q]of NET.peers){const v=rtOf(q);if(!v){rtG.solo.delete(id);continue}const l=rtG.solo.get(id),k=v.o?v.o[0]:0;rtG.solo.set(id,k);if(k&&l!==k&&l!==undefined&&!rtG.spin&&!csU.busy)rtG.v3=rtSpinMk(v.o[1],0,k*2.4)}
  rtPaint(ps);if(document.hidden&&NET.on)ntSend()}
setInterval(()=>{try{rtLoop()}catch(e){if(!rtG.err){rtG.err=1;console.error('roulette',e)}}},100);
/* ---- réseau ---- */
MOD({id:'rt',
  net(){const at=rtAt(),solo=csU.busy&&csU.game==='ro',c=rtG.cur;if(!at&&!rtG.h&&!rtG.eng&&!solo)return null;const v={t:at?1:0,k:rtG.k},b=rtMine();
    if(b.length)v.b=b;if(c&&c.x&&c.p<3)v.x=[c.r,c.x];if(rtG.ready)v.y=rtG.ready;if(rtG.w)v.w=rtG.w;if(rtG.o)v.o=rtG.o;
    const h=rtG.h;if(h){v.h={r:h.r,p:h.p,e:h.e,c:h.c,z:h.z};if(h.p===3){v.h.s=h.s;v.h.x=h.x}}return v},
  netClean(v){if(!v||typeof v!=='object')return null;const id=r=>typeof r==='string'&&/^[0-9a-f]{8}$/.test(r),num1=n=>Number.isInteger(n)&&n>=0&&n<37;
    const o={t:v.t===1?1:0,k:ntInt(v.k,0,7)??0,b:[],x:null,y:id(v.y)?v.y:'',w:null,o:null,h:null},u=new Set();
    if(Array.isArray(v.b))for(const a of v.b.slice(0,49))if(Array.isArray(a)&&ntInt(a[0],0,48)!==null&&ntInt(a[1],1,1e9)!==null&&!u.has(a[0])){u.add(a[0]);o.b.push([a[0],a[1],a[2]===1?1:0])}
    if(Array.isArray(v.x)&&id(v.x[0])&&id(v.x[1]))o.x=[v.x[0],v.x[1]];
    if(Array.isArray(v.w)&&id(v.w[0])&&ntInt(v.w[1],-1e11,1e11)!==null)o.w=[v.w[0],v.w[1]];
    if(Array.isArray(v.o)&&ntInt(v.o[0],0,1e6)!==null&&num1(v.o[1]))o.o=[v.o[0],v.o[1]];
    const h=v.h;if(h&&typeof h==='object'&&id(h.r)&&ntInt(h.p,0,3)!==null&&ntInt(h.e,0,30)!==null&&typeof h.c==='string'&&/^[0-9a-f]{32}$/.test(h.c)){
      const q={r:h.r,p:h.p,e:h.e,c:h.c,z:Array.isArray(h.z)?h.z.slice(0,10).filter(num1):[],s:'',x:''};
      if(h.p<3)o.h=q;else if(typeof h.s==='string'&&/^[0-9a-f]{16}$/.test(h.s)&&typeof h.x==='string'&&/^([0-9a-f]{8}){0,16}$/.test(h.x)){q.s=h.s;q.x=h.x;o.h=q}}
    return o},
  netGone(q){rtG.seen.delete(q.id);rtG.solo.delete(q.id)}});
/* ---- interface ---- */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.cs .cstab button:disabled{opacity:.88}#rtbar{background:#083a2c;border:1px solid #c99b4177;border-radius:12px;padding:8px 12px 10px;margin-bottom:10px;position:sticky;top:0;z-index:4;outline:none;box-shadow:0 3px 10px #0006}.cs{overflow:clip}.rth{display:flex;align-items:center;justify-content:space-between;gap:12px;font:800 23px/1.1 var(--head);color:#ffe3a0;min-height:34px}.rth b{font-size:34px;line-height:1;min-width:1.3em;text-align:right;font-variant-numeric:tabular-nums}.rth b.hot{color:#ff8f7a}
.rtb{height:6px;border-radius:3px;background:#0006;overflow:hidden;margin-top:4px}.rtb i{display:block;height:100%;background:#e0b65a;transform-origin:left;transition:transform .2s linear}
.rtp{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0 0 14px;padding:0}.rtp li{display:flex;align-items:center;gap:7px;background:#0b4a38;border-radius:16px;padding:4px 12px 4px 5px;font-size:15px;font-weight:600;max-width:100%}.rtp li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rtp li em{font:700 17px/1 var(--head);color:#d4dfd3;white-space:nowrap}.rtp li em.up{color:#8df0a8}.rtp li em.dn{color:#ffab9c}
.rtd,.rtc i{display:grid;place-items:center;border-radius:50%;color:#1c1408;font-style:normal;flex:none;border:2px dashed #0007}.rtd{width:24px;height:24px;font:800 13px/1 var(--head)}
.rtc{position:absolute;left:1px;bottom:1px;right:1px;display:flex;gap:1px;pointer-events:none;text-decoration:none;z-index:1}.rtc i{width:17px;height:17px;font:800 10px/1 var(--head);border-width:1px;box-shadow:0 1px 2px #0009}.rtc small{font:700 11px/17px var(--head);color:#fff;text-shadow:0 1px 2px #000}`}));
// garde le doigt ou la manette sur la même case quand la table se redessine toute seule
function rtRedraw(){rtG.sig=rtG.sigL='';if(!rtOpen())return;const a=document.activeElement,k=a&&a.id==='rtbar'?rtG.fid:a&&a.dataset&&a.dataset.act==='casino'?a.dataset.id:null,b=$('pbody'),c=rtG.cur;csRedraw();
  if(k!=null){rtG.fid=k;([...b.querySelectorAll('[data-act=casino]')].find(x=>x.dataset.id===k&&!x.disabled)||$('rtbar')||a).focus({preventScroll:true})}
  if(rtG.spin&&!rtG.spin.sc){rtG.spin.sc=1;const y=b.scrollTop;$('csw')?.scrollIntoView({block:'center'});rtG.scr=[y,b.scrollTop]}
  else if(rtG.scr&&c&&c.p<2){if(Math.abs(b.scrollTop-rtG.scr[1])<4)b.scrollTop=rtG.scr[0];rtG.scr=null}}
const rtDot=(q)=>`<i class="rtd" style="background:${RT_C[q.k]}">${ntEsc([...q.n][0]||'?').toUpperCase()}</i>`;
function rtWho(ps){return[{me:1,n:NET.name||'Toi',k:rtG.k,b:rtMine(),w:rtG.w,y:rtG.ready},...ps.map(q=>({n:q.n,k:q.v.k,b:q.v.b,w:q.v.w,y:q.v.y}))]}
function rtHead(){const c=rtG.cur,t=ntNow();if(rtG.spin)return['La bille roule','',0];if(!c)return['On prépare la table','',0];
  if(c.p===1){const s=Math.max(0,Math.ceil(c.dl-t));return s?['Faites vos jeux',s,Math.min(1,(c.dl-t)/RT_BET)]:['Rien ne va plus','',0]}
  return[c.p===0?'La première mise lance le compte à rebours':c.p===2?'Rien ne va plus':(rtG.last===c.r&&csU.hist.length?rtNom(csU.hist[0])+'. ':'')+'Prochaine manche bientôt','',0]}
function rtBarIn(){const[a,s,f]=rtHead();return`<div class="rth"><span>${a}</span><b class="${s&&s<6?'hot':''}">${s}</b></div><div class="rtb"><i style="transform:scaleX(${f.toFixed(3)})"></i></div>`}
function rtListIn(ps){const c=rtG.cur;return rtWho(ps).map(q=>{const v=q.b.reduce((x,y)=>x+y[1],0),w=q.w&&q.w[0]===rtG.last?q.w[1]:null;
    return`<li>${rtDot(q)}<span>${q.me?'Toi':ntEsc(q.n)}</span><em${w!==null&&!v?` class="${w>0?'up':w<0?'dn':''}"`:''}>${v?fmt(v):w!==null?csSg(w):'pas de mise'}${v&&c&&c.p===1&&q.y===c.r?', prêt':''}</em></li>`}).join('')}
const rtBar=()=>{if(!rtG.live)return NET.on?`<p class="csnote" style="margin:0 0 12px">Quand un ami s'assoit ici, vous misez ensemble sur la même bille.</p>`:'';const p=rtPeers();return`<div id="rtbar" tabindex="-1">${rtBarIn()}</div><ul class="rtp" id="rtlist" aria-label="Joueurs à la table">${rtListIn(p)}</ul>`};
function rtActs(){const u=csU,l=rtLock(),any=u.ro.size>0,c=rtG.cur,y=c&&rtG.ready===c.r;return`${csB('rt','ready',y?'Prêt, on attend les autres':'Je suis prêt',{c:'go',d:l||!any||y||!c||c.p!==1})}${csB('clear','clear2','Retirer les mises',{d:l||!any})}${csB('again','again','Même mise',{d:l||any||!u.roLast})}`}
// renvoie vrai quand la commande est réglée ici
function rtAct(sub,id){if(csU.game!=='ro'||sub==='game')return false;
  if(sub==='rt'){const c=rtG.cur;if(rtG.live&&c&&c.p===1&&csU.ro.size&&!rtLock()){rtG.ready=c.r;sfx('click');csRedraw()}return true}
  if(!rtG.live&&!rtG.eng)return false;if(sub==='spin')return true;if(rtLock())return true;
  if(['cell','clear','again'].includes(sub))rtG.ready='';return false}
const rtMark=ps=>{const m={};for(const q of ps)for(const[i,v,f]of q.v.b)(m[RT_K[i]]=m[RT_K[i]]||[]).push([q,v,f]);return m};
function rtPaint(ps){if(!rtOpen())return;const bar=$('rtbar');if(!bar)return;const h=rtBarIn(),l0=rtListIn(ps);if(h!==rtG.sig){rtG.sig=h;bar.innerHTML=h}if(l0!==rtG.sigL){rtG.sigL=l0;$('rtlist').innerHTML=l0}
  const b=$('pbody').querySelector('[data-id=ready]'),c=rtG.cur,y=!!c&&rtG.ready===c.r;if(b){b.disabled=rtLock()||!csU.ro.size||y||!c||c.p!==1}
  const m=rtMark(ps);for(const e of $('pbody').querySelectorAll('.cstab button')){const l=m[e.dataset.id],k=l?l.map(a=>a[0].id+a[1]).join():'';if((e.dataset.rt||'')===k)continue;e.dataset.rt=k;e.querySelector('.rtc')?.remove();if(!l){e.removeAttribute('title');continue}
    const s=document.createElement('s');s.className='rtc';s.innerHTML=l.slice(0,2).map(([q])=>`<i style="background:${RT_C[q.v.k]}">${ntEsc([...q.n][0]||'?').toUpperCase()}</i>`).join('')+(l.length>2?`<small>+${l.length-2}</small>`:'');e.append(s);e.title=l.map(([q,v,f])=>`${q.n} : ${fmt(v)}${f?' en poissons':''}`).join(', ')}}
/* ---- table 3D ---- */
function rtXY(k){if(k==='n0')return[70,180];if(csNum(k)){const i=+k.slice(1)-1;return[143+(i/3|0)*66,80+(2-i%3)*100]}if(k[0]==='c'&&k.length===2)return[946,80+(3-k[1])*100];if(k[0]==='d')return[242+(k[1]-1)*264,367];return[176+['manque','pair','rouge','noir','impair','passe'].indexOf(k)*132,443]}
function rtFelt(g){g.fillStyle='#12573f';g.fillRect(0,0,1024,512);g.strokeStyle='#f3e3b5';g.lineWidth=5;g.textAlign='center';g.textBaseline='middle';
  const c=(k,w,h,f,t,s)=>{const[x,y]=rtXY(k);if(f){g.fillStyle=f;g.fillRect(x-w/2,y-h/2,w,h)}g.strokeRect(x-w/2,y-h/2,w,h);g.fillStyle='#fff';g.font=`700 ${s}px "Barlow Condensed",Arial Narrow,sans-serif`;g.fillText(t,x,y+2)};
  c('n0',80,300,'#23804a','0',56);for(let n=1;n<37;n++)c('n'+n,66,100,csRed.has(n)?'#b3202c':'#15181a',n,46);for(const i of[1,2,3]){c('c'+i,88,100,'','2:1',38);c('d'+i,264,74,'',['1 à 12','13 à 24','25 à 36'][i-1],40)}
  [['manque','1-18'],['pair','Pair'],['rouge','Rouge','#b3202c'],['noir','Noir','#15181a'],['impair','Impair'],['passe','19-36']].forEach(([k,t,f])=>c(k,132,78,f||'',t,38))}
function rtWheelTex(g){const T=Math.PI*2,st=T/37;g.translate(256,256);csWheel.forEach((n,i)=>{const a=i*st-Math.PI/2;g.fillStyle=n?csRed.has(n)?'#b3202c':'#15181a':'#23804a';g.beginPath();g.moveTo(0,0);g.arc(0,0,254,a-st/2,a+st/2);g.fill();g.strokeStyle='#d9b766';g.lineWidth=2;g.stroke();g.save();g.rotate(i*st);g.fillStyle='#fff';g.font='700 27px "Barlow Condensed",Arial Narrow,sans-serif';g.textAlign='center';g.fillText(n,0,-224);g.restore()});
  g.fillStyle='#7a4a2c';g.beginPath();g.arc(0,0,164,0,T);g.fill();g.strokeStyle='#d9a441';g.lineWidth=10;g.stroke();for(let i=0;i<4;i++){g.rotate(T/8);g.beginPath();g.moveTo(-104,0);g.lineTo(104,0);g.stroke()}}
const rtT={wh:null,chips:null,n:0,sig:'',st:'',next:0};
function rtBuild(sc,wh,ball,x,z){ // roue au point (x,z), tapis centré à z+2.05
  Object.assign(rtT,{wh,ball,x,z,sig:'',st:''});const g=w_cyl(.036,.036,.014,12),m=rtT.chips=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:'#fff'}),240);m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color('#fff'));sc.add(m);
  const c=rtT.cv=document.createElement('canvas');c.width=384;c.height=192;const t=rtT.tx=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.55),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));s.position.set(x+.86,1.95,z);s.rotation.y=-Math.PI/2;sc.add(s);
  const f=new THREE.Mesh(w_box(.05,.63,1.18),new THREE.MeshLambertMaterial({color:'#5b3420'}));f.position.set(x+.9,1.95,z);const p=new THREE.Mesh(w_cyl(.03,.04,1.7,8),new THREE.MeshLambertMaterial({color:'#d9a441'}));p.position.set(x+.92,.85,z);sc.add(f,p)}
function rtSign(){const c=rtG.cur,s=rtG.spin||rtG.v3&&ntNow()-rtG.v3.t0<rtG.v3.D,sh=c&&(c.p===1||c.p===2)&&!s,n=rtG.v3&&!s?rtG.v3.n:null,sec=sh&&c.p===1?Math.max(0,Math.ceil(c.dl-ntNow())):0;
  const a=s?'La bille roule':sh?sec?'Faites vos jeux':'Rien ne va plus':n!==null?'Dernier numéro':'Roulette',b=s?'':sh?sec||'':n!==null?n:'',col=!sh&&n!==null&&!s?n?csRed.has(n)?'#b3202c':'#15181a':'#23804a':'#0b2f28',k=a+b;if(k===rtT.st)return;rtT.st=k;
  const g=rtT.cv.getContext('2d');g.fillStyle=col;g.fillRect(0,0,384,192);g.strokeStyle='#d9a441';g.lineWidth=8;g.strokeRect(4,4,376,184);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe3a0';g.font=`700 ${b===''?54:40}px "Barlow Condensed",Arial Narrow,sans-serif`;g.fillText(a,192,b===''?98:40,350);if(b!==''){g.fillStyle='#fff';g.font='800 118px "Barlow Condensed",Arial Narrow,sans-serif';g.fillText(b,192,124)}rtT.tx.needsUpdate=true}
function rtChips3(){const l=[],add=(b,k)=>{for(const[i,v]of b)l.push([i,k,Math.min(6,1+Math.floor(Math.log10(v)*1.4))])};add(rtMine(),rtG.k);for(const q of NET.peers.values()){const v=rtOf(q);if(v&&q.s.in)add(v.b,v.k)}
  const sig=l.join('|');if(sig===rtT.sig)return;rtT.sig=sig;const m=rtT.chips,M=new THREE.Matrix4(),C=new THREE.Color();let n=0;
  for(const[i,k,h]of l){const[px,py]=rtXY(RT_K[i]),lx=(px/1024-.5)*2.5,lz=(py/512-.5)*1.45,a=k*.785;for(let j=0;j<h&&n<240;j++){M.makeTranslation(rtT.x-lz+Math.cos(a)*.04,.982+j*.0155,rtT.z+1.85+lx+Math.sin(a)*.04);m.setMatrixAt(n,M);m.setColorAt(n++,C.set(j%2?'#fffaf0':RT_C[k]))}}
  m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
function rtTick3(dt){if(!rtT.wh)return;const v=rtG.v3,el=v?ntNow()-v.t0:0;let ang,ball,rad=182;
  if(v&&el<v.D){const q=rtAtU(v,el/v.D);({ang,ball,rad}=q);rtG.a3=ang;v.fin=0}else{if(v&&!v.fin){v.fin=1;rtG.a3=v.a1}rtG.a3+=.35*dt;ang=rtG.a3;ball=v?ang+v.pock:-IN.t*2.3;if(!v)rad=262}
  rtT.wh.rotation.y=-ang;const r=Math.min(.63,rad/245*.58);rtT.ball.position.set(rtT.x+Math.sin(ball)*r,1.125+Math.max(0,rad-182)*.0006,rtT.z-Math.cos(ball)*r);
  if((rtT.next-=dt)<0){rtT.next=.2;rtSign();rtChips3()}}
