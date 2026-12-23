/* ============ BLACKJACK EN DIRECT ============
   Dès que deux joueurs du salon sont à la table de blackjack, elle devient commune (5 places).
   L'hôte de la table brasse et publie l'état complet par la présence ; les autres publient leur mise et leurs actions numérotées.
   Mon argent est réglé chez moi seulement, une fois par mise : S.bjt = {k:jeton de place, q:n° de mise, v:valeur, b:{c,f}, x:argent ajouté (doubler, séparer), dl:distribuée, h,d:dernières cartes vues}.
   Si l'hôte part, le suivant reprend à partir du dernier état. La carte cachée n'est jamais publiée. */
const bjPLACES=5,bjMISE=15,bjTOUR=20,bjSPOTS=[[-5.9,-1.6,.5],[-5.9,2.3,.95]];
let bjTok='',bjT=null,bjHost=false,bjHid=null,bjHole=-1,bjAct1=null,bjRes=null,bjNo=0,bjOrph=0,bjLone=0,bjSoloT=-99,bjSig='',bjMode='',bjPrs=[],bjTurn='',bjStall=['',0],bjWarn=0;
const bjSeen=new Map(),bjBad=new Map(),bjBind=new Map(),bjFirst=new Map();
const bjEnc=a=>a.map(c=>String.fromCharCode(c<26?65+c:71+c)).join(''),bjDec=s=>[...s].map(c=>{const n=c.charCodeAt(0);return n<91?n-65:n-71});
const bjKey=()=>S.bjt?S.bjt.k:bjTok||(bjTok=Array.from({length:6},()=>csRnd(36).toString(36)).join(''));
const bjAt=()=>playing&&panelOpen&&tab==='casino'&&csU.game==='bj'&&IN.on&&NET.on&&!!NET.me;
const bjSolo=()=>{const b=S.cs&&S.cs.bj;return !!b&&(b.ph!=='end'||ntNow()-bjSoloT<4.5)};
const bjOthers=()=>bjPrs.filter(p=>!p.me&&p.o);
const bjOn=()=>!!S.bjt||bjAt()&&bjOthers().length>0&&!bjSolo();
// la main en solitaire est finie et quelqu'un attend : on passe à la table commune
function bjJoin(){if(!bjAt()||!bjOthers().length||S.cs.bj&&S.cs.bj.ph!=='end')return false;S.cs.bj=null;bjSoloT=-99;return true}
const bjSeat=(T,b)=>T&&b?T.s.find(s=>s.k===b.k&&s.q===b.q):null;

/* ---- présence ---- */
function bjPack(){const T=bjT;return[T.r,T.e,T.p,T.t,T.h,bjEnc(T.d),T.i,T.j,T.s.map(s=>[s.k,s.n,s.v,s.q,s.a,s.f,s.h.map(h=>bjEnc(h.k)+h.u+h.dn).join()])]}
function bjMine(){const b=S.bjt,at=bjAt();if(!at&&!b)return null;return{k:bjKey(),o:at?bjSolo()&&!b?2:1:0,b:b?[b.q,b.v,b.b.f.length,b.dl]:undefined,a:bjAct1||undefined,T:bjHost&&bjT?bjPack():undefined}}
function bjCleanT(a){
  if(!Array.isArray(a)||!Array.isArray(a[8])||a[8].length>bjPLACES||typeof a[5]!=='string'||!/^[A-Za-z]{0,22}$/.test(a[5]))return null;
  const T={r:ntInt(a[0],0,1e6),e:ntInt(a[1],0,1e6),p:ntInt(a[2],0,2),t:ntInt(a[3],0,60),h:ntInt(a[4],0,1e5),d:bjDec(a[5]),i:ntInt(a[6],0,bjPLACES),j:ntInt(a[7],0,4),s:[]};
  if([T.r,T.e,T.p,T.t,T.h,T.i,T.j].includes(null))return null;
  for(const s of a[8]){if(!Array.isArray(s)||typeof s[0]!=='string'||!/^[a-z0-9]{6}$/.test(s[0])||typeof s[6]!=='string'||s[6].length>110)return null;
    const o={k:s[0],n:ntName(s[1])||'Pêcheur',v:ntInt(s[2],1,1e9),q:ntInt(s[3],1,2e9),a:ntInt(s[4],0,999),f:ntInt(s[5],0,200),h:[]};if([o.v,o.q,o.a,o.f].includes(null))return null;
    for(const h of s[6].split(',')){const m=/^([A-Za-z]{2,22})([12])([01])$/.exec(h);if(!m||o.h.length>3)return null;o.h.push({k:bjDec(m[1]),u:+m[2],dn:+m[3]})}T.s.push(o)}
  if(T.p&&(!T.s.length||!T.d.length)||T.p===2&&T.d.length<2||T.p===1&&!(T.s[T.i]&&T.s[T.i].h[T.j]))return null;return T;
}
function bjCleanN(o){
  if(!o||typeof o!=='object'||typeof o.k!=='string'||!/^[a-z0-9]{6}$/.test(o.k))return null;const r={k:o.k,o:ntInt(o.o,0,2)||0,b:null,a:null,T:o.T?bjCleanT(o.T):null};
  if(Array.isArray(o.b)&&ntInt(o.b[0],1,2e9)&&ntInt(o.b[1],1,1e9)&&ntInt(o.b[2],0,200)!==null)r.b={q:o.b[0],v:o.b[1],f:o.b[2],dl:o.b[3]?1:0};
  if(Array.isArray(o.a)&&ntInt(o.a[0],1,2e9)&&ntInt(o.a[1],1,999)&&['hit','stand','dbl','split'].includes(o.a[2]))r.a=o.a.slice(0,3);return r;
}
// sauvegarde : tout est revalidé, comme S.cs
function bjCleanS(o){
  if(!o||typeof o!=='object'||typeof o.k!=='string'||!/^[a-z0-9]{6}$/.test(o.k)||!o.b||typeof o.b!=='object')return null;const n=(v,a,b)=>Math.round(num(v,a,a,b)),cs=a=>Array.isArray(a)?a.filter(c=>Number.isInteger(c)&&c>=0&&c<52).slice(0,22):[];
  const f=csClean({bj:{d:[0,1],h:[{k:[0,1],f:o.b.f}]}}).bj.h[0].f,r={k:o.k,q:n(o.q,1,2e9),v:n(o.v,1,1e9),b:{c:n(o.b.c,0,1e9),f},x:n(o.x,0,8e9),dl:o.dl?1:0,h:null,d:null};if(!r.b.c&&!f.length)return null;
  const h=Array.isArray(o.h)?o.h.slice(0,4).map(q=>({k:cs(q&&q.k),u:q&&q.u===2?2:1})):[];if(h.length&&h.every(q=>q.k.length>1)&&cs(o.d).length){r.h=h;r.d=cs(o.d)}return r;
}

/* ---- mon argent ---- */
function bjBet(){if(S.bjt||!bjAt())return;const b=csBet();if(!b)return;const v=csStakeVal(b);csS();S.bjt={k:bjKey(),q:Math.floor(Date.now()/100)%1e9+1,v,b,x:0,dl:0,h:null,d:null};bjAct1=null;csTake(b);csU.sel.clear();csU.bet=Math.min(csU.bet,S.money);sfx('click')}
function bjRefund(m){const b=S.bjt;if(!b)return;S.bjt=null;bjAct1=null;S.money+=b.b.c+b.x;S.cooler.push(...b.b.f);saveNow();if(m)toast(m,2600)}
function bjPay(hs,D){ // règle ma mise d'après les cartes ; appelé une seule fois, S.bjt disparaît dans la même sauvegarde
  const b=S.bjt;if(!b)return;const used=(hs.reduce((a,h)=>a+h.u,0)-1)*b.v;if(used>b.x||used<0||!D.length){bjRefund('Donne annulée, mise rendue');return}
  csS();S.bjt=null;bjAct1=null;S.money+=b.x-used;const cost=b.v+used,dn=csNat(D),d=csTot(D).t;let got=0;
  hs.forEach((h,i)=>{got+=csPay({c:i?h.u*b.v:b.b.c+(h.u-1)*b.v,f:i?[]:b.b.f},bjRet(h,hs,D,dn,d))});
  S.cs.net+=got-cost;bjRes={q:b.q,got,cost};saveNow();csSay(got-cost,'au blackjack');
  const at=bjAt();setTimeout(()=>sfx(got>cost?'cash':got===cost?'plop':'snap'),at?600:0);if(!at)toast(`Blackjack : ${got===cost?'mise rendue':csSg(got-cost)}`,3200);
}
const bjRet=(h,hs,D,dn=csNat(D),d=csTot(D).t)=>{const T=csTot(h.k).t,n=csNat(h.k,{h:hs});return T>21?0:n?dn?1:2.5:dn?0:d>21||T>d?2:T===d?1:0};
const bjDraw=()=>{if(csLeft()<8)csS().shoe='6'.repeat(52);return csDraw1()};
const bjHidden=up=>{let c;do c=bjDraw();while(csNat([up,c]));return c}; // le croupier a déjà vérifié : pas de blackjack
function bjDealer(hs,d,hole){if(d.length<2)d.push(hole>=0?hole:bjHidden(d[0]));if(!csNat(d)&&hs.some(a=>a.some(h=>csTot(h.k).t<=21&&!csNat(h.k,{h:a}))))while(csTot(d).t<17)d.push(bjDraw());return d}
// table disparue (page rechargée, réseau coupé) : je reste sur ma main et le croupier finit tout seul
function bjFinish(){const b=S.bjt;if(!b)return;if(!b.dl||!b.h){bjRefund('Table de blackjack fermée, mise rendue');return}const d=b.d.slice();bjPay(b.h,bjDealer([b.h],d,-1))}

/* ---- hôte de la table ---- */
function bjDeal(rd,t){
  const T=bjT;if(csLeft()<130)csS().shoe='6'.repeat(52);bjBind.clear();
  T.r=(T.r+1)%1e6;T.s=rd.map(p=>{bjBind.set(p.k,p.id);bjFirst.delete(p.k+p.b.q);return{k:p.k,n:p.n,v:p.b.v,q:p.b.q,a:0,f:p.b.f,h:[{k:[bjDraw()],u:1,dn:0}]}});
  T.d=[bjDraw()];for(const s of T.s)s.h[0].k.push(bjDraw());bjHole=bjDraw();T.p=1;T.i=T.j=0;if(csNat([T.d[0],bjHole]))bjEnd(t);else bjNext(t);
}
function bjNext(t){const T=bjT,i=T.i,j=T.j;for(;T.i<T.s.length;T.i++,T.j=0){const h=T.s[T.i].h;for(;T.j<h.length;T.j++)if(!h[T.j].dn&&csTot(h[T.j].k).t<21){T.dl=t+bjTOUR+(T.i!==i||T.j!==j?.5:0);T.t0=t;return}}bjEnd(t)}
function bjEnd(t){const T=bjT;T.i=T.j=0;bjDealer(T.s.map(s=>s.h),T.d,bjHole);bjHole=-1;T.p=2;T.dl=t+6+T.d.length*.4}
function bjDo(s,a){
  const h=s.h[bjT.j],two=h.k.length===2;
  if(a==='stand')h.dn=1;else if(a==='hit')h.k.push(bjDraw());
  else if(a==='dbl'&&two){h.u=2;h.k.push(bjDraw());h.dn=1}
  else if(a==='split'&&two&&s.h.length<4&&csPts(h.k[0])===csPts(h.k[1])){const as=csRank(h.k[0])===0?1:0,n={k:[h.k.pop(),0],u:1,dn:as};h.k.push(bjDraw());n.k[1]=bjDraw();h.dn=as;s.h.splice(bjT.j+1,0,n)}
}
function bjHostTick(t){
  const T=bjT;
  if(T.p===2&&t>T.dl){T.p=0;T.dl=0}
  if(T.p===0){
    const k=new Set(),rd=bjPrs.filter(p=>p.b&&!p.b.dl&&!bjSeat(T,{k:p.k,q:p.b.q})&&!k.has(p.k)&&k.add(p.k));for(const p of rd)if(!bjFirst.has(p.k+p.b.q)){if(bjFirst.size>200)bjFirst.clear();bjFirst.set(p.k+p.b.q,t)}
    if(!rd.length)T.dl=0;else{if(!T.dl)T.dl=t+bjMISE;if(bjOthers().length&&(t>=T.dl||t>=T.dl-bjMISE+1&&!bjPrs.some(p=>p.o===1&&!p.b))){rd.sort((a,b)=>bjFirst.get(a.k+a.b.q)-bjFirst.get(b.k+b.b.q));bjDeal(rd.slice(0,bjPLACES),t)}}
  }else if(T.p===1){
    const s=T.s[T.i],l=bjPrs.filter(p=>p.k===s.k&&p.b&&p.b.q===s.q),p=l.find(p=>p.id===bjBind.get(s.k))||l[0];
    if(p&&p.a&&p.a[0]===s.q&&p.a[1]===s.a+1){s.a++;bjDo(s,p.a[2]);bjNext(t)}
    else if(t>T.dl||t-T.t0>(!p?3:p.o?99:8)){for(const h of s.h)h.dn=1;bjNext(t)}
  }
  const live=T.p===1||T.dl>0;T.t=live?Math.min(60,Math.max(0,Math.ceil(T.dl-t))):0;T.h=Math.floor(live?t:t/2)%1e5;
}

/* ---- boucle : à part du jeu, elle roule aussi panneau ouvert ou onglet caché ---- */
function bjTick(){
  if(!playing)return;const t=ntNow(),on=NET.on&&!!NET.me,at=bjAt();if(S.cs&&S.cs.bj&&S.cs.bj.ph!=='end')bjSoloT=t;
  bjPrs=[];const mine=bjMine();if(on&&mine)bjPrs.push({...mine,b:S.bjt?{q:S.bjt.q,v:S.bjt.v,f:S.bjt.b.f.length,dl:S.bjt.dl}:null,a:bjAct1,T:null,id:NET.me,n:ntName(NET.name)||'Pêcheur',me:1});
  if(on)for(const[id,q]of NET.peers){const x=q.s.xm&&q.s.xm.bj;if(!x)continue;let T=x.T;if(T){let z=bjSeen.get(id);const k=T.r+'.'+T.e+'.'+T.p+'.'+T.t+'.'+T.h;if(!z||z.k!==k)bjSeen.set(id,z={k,t});if(t-z.t>6||(bjBad.get(id)||0)>t)T=null}bjPrs.push({...x,T,id,n:q.s.n})}
  for(const id of bjSeen.keys())if(!NET.peers.has(id))bjSeen.delete(id);
  const oth=bjOthers();
  if(S.bjt&&!S.bjt.dl&&on&&!at&&!bjPrs.some(p=>bjSeat(p.T,S.bjt))&&!(bjHost&&bjSeat(bjT,S.bjt)))bjRefund('Mise retirée de la table');
  if(S.bjt&&!S.bjt.dl&&on&&!oth.length){bjLone=bjLone||t;if(t-bjLone>3){bjRefund('Te voilà seul à la table, mise rendue');if(at)csRedraw()}}else bjLone=0;
  const want=on&&(at&&(oth.length>0||!!S.bjt)||S.bjt&&S.bjt.dl);if(!want)bjHost=false;
  // quelle table suivre : celle où je suis assis, puis une donne en cours, puis la reprise la plus récente, puis le plus petit identifiant
  let best=null;const sc=(T,id)=>[bjSeat(T,S.bjt)?1:0,T.p===1?1:0,T.e,id],up=(a,b)=>{for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];return a[3]<b[3]};
  if(bjHost&&bjT)best={T:bjT,id:NET.me,s:sc(bjT,NET.me)};for(const p of bjPrs)if(p.T){const s=sc(p.T,p.id);if(!best||up(s,best.s))best={T:p.T,id:p.id,s}}
  if(best){bjNo=0;bjHost=best.id===NET.me;bjT=best.T;bjHid=best.id}
  else{bjHost=false;if(!want&&!S.bjt)bjT=null;
    if(want){bjNo=bjNo||t;const seat=p=>bjT&&bjT.s.some(s=>s.k===p.k)?0:1,c=bjPrs.filter(p=>(p.o||p.b)&&(p.me||p.id!==bjHid)).sort((a,b)=>seat(a)-seat(b)||(a.id<b.id?-1:1)),r=c.findIndex(p=>p.me);
      if(t-bjNo>(bjT?1.2:.3)+r*4&&!(S.bjt&&S.bjt.dl&&!bjSeat(bjT,S.bjt))){const o=bjT;bjT=o?{...o,e:Math.min(1e6,o.e+1),d:o.d.slice(),s:o.s.map(s=>({...s,h:s.h.map(h=>({...h,k:h.k.slice()}))}))}:{r:csRnd(9e5),e:0,p:0,t:0,h:0,d:[],i:0,j:0,s:[]};
        bjHost=true;bjHid=NET.me;bjHole=-1;bjBind.clear();bjT.t0=t;bjT.dl=bjT.p===1?t+bjTOUR:bjT.p===2?t+4:0;bjNo=0}}}
  if(bjHost)bjHostTick(t);
  // ma mise suit la table
  const b=S.bjt,s=bjSeat(bjT,b);
  if(b){
    if(s&&(on||bjHost)){bjOrph=0;const c=JSON.stringify([s.h,bjT.d]);if(!b.dl||b._c!==c){b.dl=1;Object.defineProperty(b,'_c',{value:c,writable:true,enumerable:false,configurable:true});b.h=s.h.map(h=>({k:h.k.slice(),u:h.u}));b.d=bjT.d.slice();save()}
      if(bjAct1&&(bjAct1[0]!==b.q||s.a>=bjAct1[1]))bjAct1=null;if(bjT.p!==1)bjPay(s.h,bjT.d)}
    else if(b.dl||!on){bjOrph=bjOrph||t;if(t-bjOrph>(on&&bjT&&best?4:10)){bjOrph=0;bjFinish()}}else bjOrph=0;
    const g=bjT?[bjT.r,bjT.p,bjT.i,bjT.j,bjT.s.map(s=>s.a).join()].join('|'):'';if(bjStall[0]!==g)bjStall=[g,t];else if(!bjHost&&best&&t-bjStall[1]>45){bjBad.set(bjHid,t+90);bjStall[1]=t} // hôte figé ou malveillant
  }else bjOrph=0;
  const mt=s&&bjT.p===1&&bjT.s[bjT.i]===s&&S.bjt?bjT.r+'.'+bjT.j:'';if(mt!==bjTurn){if(mt){sfx('bell');if(!at)toast('C\'est ton tour au blackjack ! Retourne à la table.',3200)}bjTurn=mt;if(mt&&at)setTimeout(()=>$('bja')&&$('bja').scrollIntoView({block:'nearest',behavior:csCalm()?'auto':'smooth'}),250)}
  bjUI(at);bj3D();if(document.hidden&&(want||S.bjt))ntSend();
}
setInterval(()=>{try{bjTick()}catch(e){if(!bjWarn){bjWarn=1;console.error('blackjack',e)}}},150);
MOD({id:'bj',save:'bjt',clean:bjCleanS,net:bjMine,netClean:bjCleanN});

/* ---- panneau ---- */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.bjs .cscards{min-height:92px;padding-left:22px}.bjs .cscards>i{width:66px;margin-left:-22px}.bjs .csarc{font-size:16px;margin:8px 0;padding:5px 0}.bjs .csseat{gap:8px;align-items:stretch}
.bjp{flex:0 1 auto;min-width:132px;border:2px solid #d9b76640;border-radius:12px;padding:7px 8px 8px;text-align:center;background:#0002}.bjp.me{background:#ffffff14;border-color:#d9b766aa}.bjp.on{border-color:#ffd76e;box-shadow:0 0 0 2px #ffd76e55;background:#0004}
.bjp>b{display:block;font:800 18px/1.1 var(--head);color:#f1cf82;width:0;min-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bjp>small{display:block;width:0;min-width:100%;font-size:13.5px;margin:1px 0 5px}.bjp .bjh{display:flex;gap:4px;justify-content:center}.bjp .bjh>div{border-radius:8px;padding:3px}.bjp .bjh>div.on{background:#ffd76e33}
.bjp .cscards{min-height:76px;padding-left:20px}.bjp .cscards>i{width:54px;margin-left:-32px}.bjp .cscards>i:first-child{margin-left:-20px}.bjp .bjt{font:700 16px/1.2 var(--head);margin-top:4px}.bjp .bjg{font:800 17px/1.15 var(--head);margin-top:4px;min-height:20px}.bjg.w{color:#9ff0a8}.bjg.l{color:#ffb3a8}
.bjw{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0 0;font-size:14.5px}.bjw span{background:#0003;border:1px solid #d9b76655;border-radius:99px;padding:3px 11px}.bjw span.ok{border-color:#9ff0a8;color:#c9f7ce}
.bjs .csmsg{margin:8px 0;min-height:40px;font-size:24px}@media(max-width:600px){.bjp{min-width:31%;padding:6px 3px}.bjp>b{font-size:16px}.bjs .csseat{gap:6px}.bjp .cscards>i{width:46px;margin-left:-28px}.bjp .cscards{min-height:65px}.bjp .cscards>i:first-child{margin-left:-20px}}
`}));
const bjTx=(k,hs)=>{const t=csTot(k);return csNat(k,hs&&{h:hs})?'Blackjack':t.t>21?'Saute':t.t+(t.soft&&t.t<21?' souple':'')};
const bjMi=(v,f)=>fmt(v)+(f?` en poisson${f>1?'s':''}`:'');
function bjGain(s,D){let g=0,c=0;for(const h of s.h){c+=h.u*s.v;g+=h.u*s.v*bjRet(h,s.h,D)}return Math.round(g-c)}
function bjVT(){
  const T=bjT,k=bjKey();csU.dl=0;if(!T||!T.s.length)return`<div class="cslab">Réal, croupier</div>${csHand([-1,-1],0,'z')}<div class="csarc">Table commune, ${bjPLACES} places. Le blackjack paie 3 pour 2.</div>${bjWait()}`;
  const pl=T.p===1,r='t'+T.r+'.';let h=`<div class="cslab">Réal <b>${pl?csPts(T.d[0])===1?'As':csPts(T.d[0]):bjTx(T.d)}</b></div>${csHand(pl?[T.d[0],0]:T.d,pl,r+'d')}<div class="csarc">Table commune, ${bjPLACES} places. Le blackjack paie 3 pour 2.</div><div class="csseat">`;
  T.s.forEach((s,i)=>{const on=pl&&i===T.i,me=s.k===k,u=s.h.reduce((a,q)=>a+q.u,0),g=pl?0:me&&bjRes&&bjRes.q===s.q?bjRes.got-bjRes.cost:bjGain(s,T.d);
    h+=`<div class="bjp${me?' me':''}${on?' on':''}"><b>${me?'Toi':ntEsc(s.n)}</b><small>${bjMi(s.v*u,s.f)}</small><div class="bjh">${s.h.map((q,j)=>`<div class="${on&&s.h.length>1&&j===T.j?'on':''}">${csHand(q.k,0,r+s.k+(s.h.length>1?'s'+s.h.length:'')+j+'.')}<div class="bjt">${bjTx(q.k,s.h)}</div></div>`).join('')}</div><div class="bjg ${pl?'':g>0?'w':g<0?'l':''}">${pl?on?'<span data-bjc></span> s':'':g?csSg(g):'Égalité'}</div></div>`});
  return h+'</div>'+bjWait();
}
function bjWait(){const T=bjT,l=bjPrs.filter(p=>!(T&&T.p===1&&p.b&&bjSeat(T,{k:p.k,q:p.b.q}))&&(p.o||p.b));return l.length?`<div class="bjw">${l.slice(0,12).map(p=>{const b=p.b&&!p.b.dl;return`<span class="${b?'ok':''}">${p.me?'Toi':ntEsc(p.n)} : ${b?'mise '+bjMi(p.b.v,p.b.f):p.o===2?'finit sa main':'réfléchit'}</span>`}).join('')}</div>`:''}
function bjVA(){
  const T=bjT,b=S.bjt,s=bjSeat(T,b),B=(id,t,o)=>csB('bjt',id,t,o),c='<span data-bjc></span>';let m='',a='';
  if(T&&T.p===1){const q=T.s[T.i];
    if(q===s){const h=s.h[T.j],two=h.k.length===2,w=!!bjAct1,$=S.money>=b.v;m=`À toi de jouer<small>${c} s, ensuite tu restes</small>`;
      a=B('hit','Tirer',{c:'go',d:w})+B('stand','Rester',{d:w})+B('dbl','Doubler',{d:w||!two||!$})+B('split','Séparer',{d:w||!two||!$||s.h.length>3||csPts(h.k[0])!==csPts(h.k[1])})}
    else m=`Au tour de ${q.k===bjKey()?'ta main':ntEsc(q.n)}<small>${s?'':b?'Ta mise est prête pour la prochaine donne':'Tu peux miser pour la prochaine donne'}</small>`;
  }else{const r=bjRes&&T&&T.s.some(q=>q.q===bjRes.q&&q.k===bjKey())?bjRes:null,n=r&&r.got-r.cost;
    m=(r?n>0?'Tu gagnes ! '+csSg(n):n<0?'Réal gagne. '+csSg(n):'Égalité, mise rendue':b?'Mise placée':'Faites vos mises')+`<small>${T&&T.p===0&&T.t?`Les cartes partent dans ${c} s`:b?'On attend les autres':'Tout le monde joue contre le même croupier'}</small>`}
  if(!b)a+=B('bet','Miser',{c:'go',d:!csBet()});else if(!b.dl)a+=B('cancel','Retirer ma mise');
  return`<div class="csmsg" role="status"><span>${m}</span></div><div class="csact">${a}</div>`;
}
const bjCount=()=>{for(const e of $('pbody').querySelectorAll('[data-bjc]')){const v=String(bjT?bjT.t:0);if(e.textContent!==v)e.textContent=v}};
const bjSg=()=>{const T=bjT;return JSON.stringify([T&&[T.r,T.p,T.i,T.j,T.d,T.s,T.p===0&&T.t>0],bjPrs.map(p=>[p.id,p.n,p.o,p.b]),bjAct1,S.bjt&&S.bjt.dl,bjRes&&bjRes.q])};
const bjMd=()=>(bjOn()?1:0)+'|'+(S.bjt?1:0);
function bjView(){bjSig=bjSg();bjMode=bjMd();if(csU.seen.size>400)csU.seen.clear();setTimeout(bjCount,0);return`<div class="csb bjs"><div id="bjt">${bjVT()}</div><div id="bja">${bjVA()}</div>${S.bjt?'':csBetBox()}</div>`}
function bjUI(at){
  if(!at&&!(S.bjt&&panelOpen&&tab==='casino'&&csU.game==='bj')){bjMode='';return}const m=bjMd();
  if(m!==bjMode){if(bjMode&&m[0]==='1'&&S.cs&&S.cs.bj&&S.cs.bj.ph==='end')S.cs.bj=null;const o=bjMode;bjMode=m;if(o||m[0]==='1')csRedraw();return}
  if(m[0]!=='1')return;const g=bjSg(),t=$('bjt'),a=$('bja');if(!t||!a)return;
  if(g!==bjSig){bjSig=g;const f=a.contains(document.activeElement)&&document.activeElement.dataset.id;t.innerHTML=bjVT();a.innerHTML=bjVA();if(f)(a.querySelector(`[data-id="${f}"]:not(:disabled)`)||a.querySelector('button:not(:disabled)')||$('pclose')).focus({preventScroll:true})}
  bjCount();
}
function bjAct(id){ // boutons de la table commune
  if(id==='bet'){bjBet();return}const b=S.bjt;if(!b)return;
  if(id==='cancel'){if(!b.dl&&!bjSeat(bjT,b)){bjRefund();sfx('ui')}return}
  const T=bjT,s=bjSeat(T,b);if(!s||T.p!==1||T.s[T.i]!==s||bjAct1||!['hit','stand','dbl','split'].includes(id))return;const h=s.h[T.j];
  if(id==='dbl'||id==='split'){if(h.k.length!==2||S.money<b.v||id==='split'&&(s.h.length>3||csPts(h.k[0])!==csPts(h.k[1])))return;S.money-=b.v;b.x+=b.v}
  bjAct1=[b.q,s.a+1,id];saveNow();sfx('click');
}

/* ---- la donne sur le tapis des tables du casino ---- */
let bj3=null,bj3k='';
function bj3D(){
  if(!IN.on||!IN.scene)return;const T=bjT,l=bjPrs.filter(p=>p.o||p.b),show=!!T&&(T.s.length>0||l.some(p=>p.b));
  if(!show){if(bj3)for(const m of bj3.m)m.visible=false;bj3k='';return}
  if(!bj3){const c=document.createElement('canvas');c.width=c.height=1024;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const g=new THREE.CircleGeometry(1.25,30,Math.PI,Math.PI).rotateX(-Math.PI/2),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+p.getX(i)/2.5,1-p.getZ(i)/1.25);
    const mt=new THREE.MeshLambertMaterial({map:t});bj3={c,t,m:bjSPOTS.map(([x,z,ry])=>{const m=new THREE.Mesh(g,mt);m.position.set(x,.984,z);m.rotation.y=ry;IN.scene.add(m);return m}),p:csSuit.map(d=>new Path2D(d))}}
  for(const m of bj3.m)m.visible=true;const k=JSON.stringify([T.r,T.p,T.i,T.j,T.d,T.s,T.p?0:l.map(p=>[p.n,p.b])]);if(k===bj3k)return;bj3k=k;
  const g=bj3.c.getContext('2d'),F1='"Barlow Condensed","Arial Narrow",sans-serif'; // la demi-lune fait 2,5 m sur 1,25 m
  g.setTransform(1,0,0,2,0,0);g.fillStyle='#12573f';g.fillRect(0,0,1024,512);g.strokeStyle='#e8c877';g.lineWidth=3;g.beginPath();g.arc(512,0,215,.2,2.94);g.stroke();g.beginPath();g.arc(512,0,490,0,Math.PI);g.stroke();g.textAlign='center';
  const card=(c,x,y,w)=>{const h=w*1.4;g.save();g.translate(x,y);g.fillStyle=c<0?'#9b1c27':'#fffefa';g.strokeStyle=c<0?'#fff':'#8a918d';g.lineWidth=c<0?3:1.5;g.fillRect(-w/2,-h/2,w,h);g.strokeRect(-w/2,-h/2,w,h);if(c>=0){const s=c/13|0;g.fillStyle=s===1||s===2?'#c21f2e':'#14232b';g.font=`800 ${w*.62}px ${F1}`;g.fillText(csRL[c%13],0,-h*.06);g.translate(0,h*.27);g.scale(w/44,w/44);g.fill(bj3.p[s])}g.restore()};
  const row=(cs,x,y,w,mx)=>{const st=Math.min(w*.74,(mx-w)/Math.max(1,cs.length-1)),x0=x-st*(cs.length-1)/2;cs.forEach((c,i)=>card(c,x0+i*st,y,w))};
  const D=T.p===1?[T.d[0],-1]:T.d;if(D.length)row(D,585,112,72,250);
  const L=T.s.length?T.s:l.filter(p=>p.b).slice(0,5).map(p=>({n:p.n,v:p.b.v,f:p.b.f,h:[]})),n=L.length;
  L.forEach((s,i)=>{const a=Math.PI/2+(n>1?(.5-i/(n-1))*Math.min(2.2,(n-1)*.62):0),x=512+Math.cos(a)*345,y=Math.sin(a)*345,on=T.p===1&&i===T.i;g.save();g.translate(x,y);g.rotate(a-Math.PI/2);
    if(on){g.fillStyle='#ffd76e44';g.fillRect(-92,-78,184,196);g.strokeStyle='#ffd76e';g.lineWidth=4;g.strokeRect(-92,-78,184,196)}
    s.h.forEach((h,j)=>row(h.k,(j-(s.h.length-1)/2)*(172/s.h.length),-20,s.h.length>1?44:62,170/s.h.length));g.fillStyle='#fff';g.font=`700 30px ${F1}`;g.fillText(s.n,0,62,176);const w=T.p!==1&&s.h.length?bjGain(s,T.d):null;g.fillStyle=w===null?'#f1cf82':w>0?'#9ff0a8':w<0?'#ffb3a8':'#fff';g.fillText(w===null?fmt(s.v*(s.h.reduce((a,h)=>a+h.u,0)||1)):w?csSg(w):'Égalité',0,94,176);g.restore()});
  bj3.t.needsUpdate=true;
}
