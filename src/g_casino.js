/* ============ CASINO DU VIEUX QUAI (argent fictif du jeu) ============
   Règle de sûreté : mise retirée et sauvegardée, puis tirage et règlement dans le même appel.
   L'animation ne fait que montrer un résultat déjà réglé. Seul le blackjack dure : il vit dans S.cs.bj. */
const csMult=f=>Math.min(32,Math.max(1,+f.m||1));
function fishVal(f){return Math.round((price(f.sp,f.w)+prime(f))*csMult(f)*(f.ou&&OUTF[f.ou]?OUTF[f.ou].mul:1))}
const csRnd=n=>{const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n};
const csMax=()=>Math.round(100*S.lv**1.7/50)*50;
const csNew=()=>({day:S.day,net:0,shoe:'6'.repeat(52),bj:null});
const csS=()=>{if(!S.cs)S.cs=csNew();if(S.cs.day!==S.day){S.cs.day=S.day;S.cs.net=0}return S.cs};
// À appeler dans clean() : s.cs=csClean(o.cs)
function csClean(o){
  if(!o||typeof o!=='object')return null;
  const n=(v,d,a,b)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
  const fish=f=>f&&Object.hasOwn(F,f.sp)?{sp:f.sp,w:n(f.w,F[f.sp].w[0],.01,F[f.sp].w[1]*1.2),cm:Math.round(n(f.cm,10,1,900)),m:n(f.m,1,1,32),...(f.ill?{ill:1}:{}),...(typeof f.o==='string'&&Object.hasOwn(PLACES,f.o)?{o:f.o}:{}),...(typeof f.ou==='string'&&Object.hasOwn(OUTF,f.ou)?{ou:f.ou}:{})}:null;
  const cards=a=>Array.isArray(a)?a.slice(0,22).filter(c=>Number.isInteger(c)&&c>=0&&c<52):[];
  const r={day:Math.round(n(o.day,1,1,1e9)),net:Math.round(n(o.net,0,-1e12,1e12)),shoe:/^[0-6]{52}$/.test(o.shoe)?o.shoe:'6'.repeat(52),bj:null},b=o.bj;
  const rt=rtSave(o.rt,fish);if(rt)r.rt=rt;
  if(b&&typeof b==='object'&&Array.isArray(b.h)&&b.h.length&&cards(b.d).length>=2){
    const h=b.h.slice(0,4).map(q=>({k:cards(q&&q.k),c:Math.round(n(q&&q.c,0,0,1e9)),f:Array.isArray(q&&q.f)?q.f.slice(0,200).map(fish).filter(Boolean):[],dn:q&&q.dn?1:0,t:q&&q.t!=null?n(q.t,0,0,2.5):null}));
    if(h.every(q=>q.k.length>=2))r.bj={d:cards(b.d),h,i:Math.round(n(b.i,0,0,h.length-1)),ins:Math.round(n(b.ins,0,0,1e9)),v:Math.round(n(b.v,1,1,1e9)),ph:['ins','play','end'].includes(b.ph)?b.ph:'play',msg:'Donne terminée',got:Math.round(n(b.got,0,0,1e12)),cost:Math.round(n(b.cost,0,0,1e12))};
  }
  return r;
}
/* ---- mises ---- */
const csU={game:'bj',mode:'money',bet:0,chip:5,sel:new Set(),ro:new Map(),roLast:null,hist:[],num:null,busy:false,msg:'',seen:new Set(),reels:[0,1,2],raf:0,ang:0};
const csSum=a=>a.reduce((t,f)=>t+fishVal(f),0);
const csStakeVal=b=>b.c+csSum(b.f);
// Rend une mise multipliée par t (0 perdue, 1 rendue, 2 doublée...). Au-delà de x32, l'excédent d'un poisson est payé en argent.
function csPay(b,t){
  let got=Math.ceil(b.c*t);S.money+=got;
  if(t>0)for(const f of b.f){const w=csMult(f)*t,m=Math.min(32,w),before=S.money;f.m=m;if(w>32)S.money+=Math.round(fishVal(f)/32*(w-32));if(m===1)delete f.m;S.cooler.push(f);got+=fishVal(f)+S.money-before}
  return got;
}
function csTake(b){S.money-=b.c;if(b.f.length){const x=new Set(b.f);S.cooler=S.cooler.filter(f=>!x.has(f))}saveNow()}
const csSay=(net,g)=>{if(!net)return;annonce(`${net>0?'a gagné':'a perdu'} ${fmt(Math.abs(net))} ${g}`);EV('casino',{net,g})};
const csOk=(fish,extra=0)=>fish.length<=1||csSum(fish)+extra<=csMax();
function csBet(){ // mise courante du blackjack et de la machine
  if(csU.mode==='fish'){const f=S.cooler.filter(x=>csU.sel.has(x));return f.length&&csOk(f)?{c:0,f}:null}
  return csU.bet>0&&csU.bet<=S.money&&csU.bet<=csMax()?{c:csU.bet,f:[]}:null;
}
/* ---- blackjack ---- */
const csRank=c=>c%13,csPts=c=>Math.min(10,c%13+1);
function csTot(k){let t=0,a=0;for(const c of k){t+=csPts(c);if(c%13===0)a++}const soft=a>0&&t+10<=21;return{t:soft?t+10:t,soft}}
function csDraw1(){const s=csS(),n=[...s.shoe].map(Number);let r=csRnd(n.reduce((a,b)=>a+b,0)),i=0;while(r>=n[i])r-=n[i++];n[i]--;s.shoe=n.join('');return i}
const csLeft=()=>[...csS().shoe].reduce((a,b)=>a+ +b,0);
// chance : en solo le tirage est un peu aidé, plafonné pour que le casino ne devienne jamais rentable (retour sous 100 %)
const csLuckB=()=>clamp(modStat('chance'),0,.03); // blackjack : cartes plus favorables
const csLuckP=()=>clamp(modStat('chance'),0,1);  // roulette et machine : rembourse parfois une mise perdue
function csDrawLuc(good){const p=csLuckB();if(p>0&&Math.random()<p&&good){const s=csS(),n=[...s.shoe].map(Number),idx=[];for(let i=0;i<n.length;i++)if(n[i]>0&&good(i))idx.push(i);if(idx.length){const i=idx[csRnd(idx.length)];n[i]--;s.shoe=n.join('');return i}}return csDraw1()}
const csNat=(k,b)=>k.length===2&&csTot(k).t===21&&(!b||b.h.length===1);
function csDeal(b0){
  const s=csS();if(csLeft()<78)s.shoe='6'.repeat(52);
  const v=csStakeVal(b0);csTake(b0);
  const p=[csDraw1()],d=[csDraw1()];p.push(csDraw1());d.push(csDraw1());
  s.bj={d,h:[{k:p,c:b0.c,f:b0.f,dn:0,t:null}],i:0,ins:0,v,ph:'play',msg:'',got:0,cost:v};
  if(csRank(d[0])===0){s.bj.ph='ins'}else csPeek();
  saveNow();
}
function csPeek(){const b=S.cs.bj;b.ph='play';if(csNat(b.d)||csNat(b.h[0].k,b))csEnd();}
function csNext(){const b=S.cs.bj;while(b.i<b.h.length&&(b.h[b.i].dn||csTot(b.h[b.i].k).t>=21))b.i++;if(b.i>=b.h.length){b.i=b.h.length-1;csEnd()}}
function csEnd(){
  const b=S.cs.bj,dn=csNat(b.d);
  if(!dn&&b.h.some(h=>csTot(h.k).t<=21&&!csNat(h.k,b)))while(csTot(b.d).t<17)b.d.push(csDrawLuc(c=>csTot([...b.d,c]).t>21));
  const D=csTot(b.d).t;let got=0;
  if(b.ins&&dn){S.money+=b.ins*3;got+=b.ins*3}
  for(const h of b.h){const T=csTot(h.k).t,n=csNat(h.k,b);h.t=T>21?0:n?(dn?1:2.5):dn?0:D>21||T>D?2:T===D?1:0;got+=csPay(h,h.t)}
  b.got=got;b.ph='end';csSay(got-b.cost,'au blackjack');S.cs.net+=got-b.cost;
  b.msg=b.h.length>1?'Donne terminée':csNat(b.h[0].k,b)&&b.h[0].t===2.5?'Blackjack !':b.h[0].t===2?(D>21?'Réal saute, tu gagnes !':'Tu gagnes !'):b.h[0].t===1?'Égalité, mise rendue':csTot(b.h[0].k).t>21?'Tu sautes':dn?'Blackjack pour Réal':'Réal gagne';
  // les poissons sont déjà réglés : on ne garde que l'affichage
  for(const h of b.h){h.nf=h.f.length;h.f=[]}
}
function csCan(){const b=S.cs.bj,h=b.h[b.i],two=h.k.length===2,cash=S.money>=b.v;return{dbl:two&&cash,split:two&&cash&&b.h.length<4&&csPts(h.k[0])===csPts(h.k[1])}}
function csPlay(a){
  const b=csS().bj;if(!b)return;const h=b.h[b.i];
  if(b.ph==='ins'){
    if(a==='insy'){const c=Math.floor(b.v/2);if(S.money<c||c<1)return;S.money-=c;b.ins=c;b.cost+=c}else if(a!=='insn')return;
    csPeek();
  }else if(b.ph==='play'){const can=csCan();
    if(a==='hit'){h.k.push(csDrawLuc(c=>csTot([...h.k,c]).t<=21));csNext()}
    else if(a==='stand'){h.dn=1;csNext()}
    else if(a==='dbl'&&can.dbl){S.money-=b.v;b.cost+=b.v;h.c+=b.v;h.k.push(csDrawLuc(c=>csTot([...h.k,c]).t<=21));h.dn=1;csNext()}
    else if(a==='split'&&can.split){S.money-=b.v;b.cost+=b.v;const as=csRank(h.k[0])===0,n={k:[h.k.pop()],c:b.v,f:[],dn:0,t:null};b.h.splice(b.i+1,0,n);h.k.push(csDrawLuc(c=>csTot([...h.k,c]).t<=21));n.k.push(csDrawLuc(c=>csTot([...n.k,c]).t<=21));if(as)h.dn=n.dn=1;csNext()}
    else return;
  }else return;
  saveNow();
}
/* ---- roulette ---- */
const csWheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const csRed=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const csNum=k=>/^n\d/.test(k);
const csRet=k=>csNum(k)?36:/^[dc]\d/.test(k)?3:2;
function csHit(k,n){
  if(csNum(k))return +k.slice(1)===n;if(!n)return false;
  if(/^d\d/.test(k))return Math.ceil(n/12)===+k[1];if(/^c\d/.test(k))return (n-1)%3+1===+k[1];
  return{rouge:csRed.has(n),noir:!csRed.has(n),pair:n%2===0,impair:n%2===1,manque:n<19,passe:n>18}[k]||false;
}
const csCell=k=>csNum(k)?(k==='n0'?'zéro':'numéro '+k.slice(1)):/^d\d/.test(k)?['1re','2e','3e'][k[1]-1]+' douzaine':/^c\d/.test(k)?['1re','2e','3e'][k[1]-1]+' colonne':k;
const csRoCash=()=>[...csU.ro.values()].reduce((a,b)=>a+b.c,0),csRoFish=()=>[...csU.ro.values()].flatMap(b=>b.f);
function csSpin(){ // règle tout de suite, renvoie le résultat à animer
  const bets=[...csU.ro],all={c:csRoCash(),f:csRoFish()},cost=csStakeVal(all);
  if(!cost||all.c>S.money||all.c>csMax()||!all.f.every(f=>S.cooler.includes(f)))return null;
  csS();csTake(all);const n=csRnd(37);
  let got=0,win=[],ref=false;
  for(const[k,b]of bets){if(csHit(k,n)){got+=csPay(b,csRet(k));win.push(k)}}
  if(!win.length&&all.c>0){const p=csLuckP()*.018;if(p>0&&Math.random()<p){got=all.c;ref=true}}
  S.cs.net+=got-cost;csU.roLast=all.c?bets.filter(([,b])=>b.c).map(([k,b])=>[k,b.c]):csU.roLast;csU.ro.clear();csU.sel.clear();saveNow();
  return{n,got,cost,win,ref};
}
/* ---- machine Trois poissons : poids sur 22 crans, gains = retour total ---- */
const csSym=[['perchaude',7,8],['crapet',5,15],['dore',4,30],['brochet',3,55],['saumon',2,120],['maski',1,400]];
const csStrip=csSym.flatMap(([,w],i)=>Array(w).fill(i));
const csSlotRet=r=>r[0]===r[1]&&r[1]===r[2]?csSym[r[0]][2]:r[0]===0&&r[1]===0?1:0;
const csRTP=(()=>{let t=0;for(const a of csStrip)for(const b of csStrip)for(const c of csStrip)t+=csSlotRet([a,b,c]);return t/csStrip.length**3})();
function csPull(b){
  const cost=csStakeVal(b);csS();csTake(b);let r=[0,1,2].map(()=>csStrip[csRnd(csStrip.length)]),t=csSlotRet(r);{const p=csLuckP()*.045;if(p>0&&!t&&Math.random()<p)t=1}const got=csPay(b,t);
  S.cs.net+=got-cost;saveNow();return{r,t,got,cost};
}
/* ---- cartes ---- */
const csSuit=['M0-9C5-3 9 0 9 4a4.6 4.6 0 0 1-7.6 3.2L3 10h-6l1.6-2.8A4.6 4.6 0 0 1-9 4C-9 0-5-3 0-9z','M0 9C-6 4-9 1-9-3.4A4.8 4.8 0 0 1 0-5.4 4.8 4.8 0 0 1 9-3.4C9 1 6 4 0 9z','M0-10 7 0 0 10-7 0z','M0-9a4.4 4.4 0 0 1 3.9 6.4A4.5 4.5 0 1 1 1.4 4.6L3 10h-6l1.6-5.4a4.5 4.5 0 1 1-2.5-7.2A4.4 4.4 0 0 1 0-9z'];
const csSN=['pique','cœur','carreau','trèfle'],csRN=['as','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','valet','dame','roi'],csRL=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const csPip=(()=>{const L=32,C=50,R=68,q={1:[[C,40],[C,100]],2:[[C,40],[C,70],[C,100]]};const c4=[[L,40],[R,40],[L,100],[R,100]],c6=[...c4,[L,70],[R,70]],c8=[[L,38],[R,38],[L,59],[R,59],[L,81],[R,81],[L,102],[R,102]];
  return{1:q[1],2:q[2],3:c4,4:[...c4,[C,70]],5:c6,6:[...c6,[C,55]],7:[...c6,[C,55],[C,85]],8:[...c8,[C,70]],9:[...c8,[C,48],[C,92]]}})();
// Figures : le mousse, la sirène, le vieux capitaine
const csFace=(r,c)=>{const sk='#eebd96',hd=x=>`<ellipse cx="50" cy="47" rx="9.5" ry="11.5" fill="${sk}"/><circle cx="46.4" cy="46" r="1.2" fill="#20303a"/><circle cx="53.6" cy="46" r="1.2" fill="#20303a"/>${x}`;
  if(r===10)return`<path d="M28 70c0-9 9-13 22-13s22 4 22 13z" fill="#fff" stroke="#1c4668"/><path d="M31 66h38M36 61h28" stroke="#1c4668" stroke-width="2.4"/><path d="M41 57l9 10 9-10z" fill="${c}"/>${hd('<path d="M46.5 52q3.5 3 7 0" fill="none" stroke="#a04838" stroke-width="1.3"/>')}<path d="M39 41q0-3 11-3t11 3l-1-8q-10-5-20 0z" fill="#fff" stroke="#1c4668"/><path d="M39.3 41.3h21.4" stroke="#1c4668" stroke-width="3"/><circle cx="50" cy="31.4" r="2.6" fill="${c}"/><path d="M59 40l8 5-7 1z" fill="#1c4668"/>`;
  if(r===11)return`<path d="M36 44c-4-17 32-19 29 1 0 9 6 12 3 24H31c-2-12 5-14 5-25z" fill="#b5472c"/><path d="M33 70c2-9 8-12 17-12s15 3 17 12z" fill="${sk}"/><path d="M36 70q7-9 14-2 7-7 14 2z" fill="#1f8a80"/><path d="M45 70l5-7 5 7z" fill="#e2b13c"/>${hd('<path d="M46.8 51.6q3.2 3.4 6.4 0" fill="#c23a3a"/>')}<path d="M40 41q2-9 10-9t10 9q-5-4-10-4t-10 4z" fill="#b5472c"/><path d="M41 35l3-6 3 4 3-8 3 8 3-4 3 6q-9-4-18 0z" fill="#e2b13c" stroke="#8d6418" stroke-width=".8"/><circle cx="50" cy="29.5" r="1.5" fill="${c}"/><path d="M27 70q-1-9 5-13M29 60l-5-4M29 60l1-7" stroke="#d2503f" stroke-width="2" fill="none"/>`;
  return`<path d="M26 70c1-10 10-13 24-13s23 3 24 13z" fill="#173a55"/><path d="M30 63h7M63 63h7" stroke="#e2b13c" stroke-width="3"/><circle cx="45" cy="67" r="1.4" fill="#e2b13c"/><circle cx="55" cy="67" r="1.4" fill="#e2b13c"/>${hd('')}<path d="M40.4 47c0 18 5 19 9.600 19s9.600-1 9.600-19c-3 4-6 3-9.600 3s-6.600 1-9.600-3z" fill="#f1efe8" stroke="#c4c0b2" stroke-width=".8"/><path d="M46 54q4 2.500 8 0" stroke="#8f6a55" stroke-width="1.4" fill="none"/><path d="M37 40q13-4 26 0l1 3q-14-4-28 0z" fill="#0c2130"/><path d="M37 39q-3-9 13-10 16 1 13 10-13-4-26 0z" fill="#fff" stroke="#173a55"/><path d="M50 31v6M47.500 35q2.500 3.500 5 0M48.500 32.600h3" stroke="#c58f22" stroke-width="1.300" fill="none"/><path d="M75 70V38M70 36v6q0 4 5 4t5-4v-6" stroke="#c58f22" stroke-width="2" fill="none"/>`};
const csCC={};
function csCard(c){
  if(c<0)return`<svg viewBox="0 0 100 140" role="img" aria-label="Carte cachée"><rect x="1" y="1" width="98" height="138" rx="9" fill="#fff"/><rect x="6" y="6" width="88" height="128" rx="5" fill="#9b1c27"/><path d="M6 27q11-12 22 0t22 0 22 0 22 0M6 45q11-12 22 0t22 0 22 0 22 0M6 95q11-12 22 0t22 0 22 0 22 0M6 113q11-12 22 0t22 0 22 0 22 0" fill="none" stroke="#e9c77a" stroke-width="2"/><circle cx="50" cy="70" r="17" fill="#9b1c27" stroke="#e9c77a" stroke-width="2"/><path d="M50 59v20M43 65h14M39 71q2 10 11 10t11-10" fill="none" stroke="#e9c77a" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  if(csCC[c])return csCC[c];
  const r=c%13,s=c/13|0,col=s===1||s===2?'#c21f2e':'#14232b',p=(x,y,k,f)=>`<path d="${csSuit[s]}" transform="translate(${x} ${y}) scale(${f?-k:k})"/>`;
  const cor=`<text x="13" y="21" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${r===9?19:22}"${r===9?' letter-spacing="-1.5"':''}>${csRL[r]}</text>${p(13,32,.72)}`;
  const mid=r===0?p(50,70,2.7):r<10?csPip[r].map(([x,y])=>p(x,y,.92,y>72)).join(''):`<rect x="23" y="17" width="54" height="106" fill="#fbf6e8" stroke="${col}" stroke-width="1"/><g>${csFace(r,col)}</g><g transform="rotate(180 50 70)">${csFace(r,col)}</g><path d="M23 70h54" stroke="${col}"/>`;
  return csCC[c]=`<svg viewBox="0 0 100 140" role="img" aria-label="${csRN[r]} de ${csSN[s]}"><rect x=".7" y=".7" width="98.600" height="138.600" rx="9" fill="#fffefa" stroke="#9fa6a2"/><g fill="${col}">${cor}<g transform="rotate(180 50 70)">${cor}</g>${mid}</g></svg>`;
}
/* ---- styles ---- */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.cs{color:#f7f1df;background:#0b4a38;border:12px solid #5a321b;border-radius:16px;box-shadow:inset 0 0 0 2px #c99b41,inset 0 0 70px #0009,0 6px 22px #0005;padding:0 0 18px;overflow:hidden}
.cs button{color:#1c2620}.cshd{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;background:linear-gradient(#6f4023,#4a2815);border-bottom:3px solid #c99b41;padding:12px 18px}
.cshd h3{font-size:31px;font-weight:800;color:#f1cf82;text-shadow:0 2px 0 #2a150a}.cshd p{font-size:15px}.cshd b{font:800 20px/1 var(--head)}
.cstabs{display:flex;gap:6px;flex-wrap:wrap;padding:14px 18px 0}.cstabs button{background:#073427;color:#f1e6c8}.cstabs button.on{background:#e0b65a;color:#2a190a}
.csb{padding:16px 18px 0}.cs .go{background:#c42a34;color:#fff}.csact{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}
.csact button{min-width:104px;background:#f3e6c4}.csact button.go{background:#c42a34}
.csseat{display:flex;gap:10px 26px;flex-wrap:wrap;justify-content:center}.cshand{padding:7px 10px 9px;border-radius:12px;border:2px solid transparent;text-align:center}.cshand.on{border-color:#e0b65a;background:#0003}
.cslab{font-weight:600;font-size:16px;margin-bottom:7px;text-align:center}.cslab b{font:800 22px/1 var(--head);margin-left:6px;color:#f1cf82}
.cscards{display:flex;justify-content:center;padding-left:34px;min-height:140px}.cscards>i{display:block;width:100px;flex:none;margin-left:-34px;filter:drop-shadow(-2px 3px 3px #0007)}.cscards svg{display:block;width:100%}
.cscards .nw{animation:csin .42s cubic-bezier(.2,.8,.3,1) both}@keyframes csin{from{transform:translate(260px,-190px) rotate(38deg);opacity:0}}
.csarc{text-align:center;font:700 20px/1.2 var(--head);color:#d9b766;margin:12px 0;padding:8px 0;border:solid #d9b76666;border-width:1px 0}
.csmsg{min-height:44px;display:grid;place-items:center;text-align:center;font:800 27px/1.1 var(--head);color:#ffe3a0;margin:10px 0}.csmsg small{display:block;font:600 16px/1.3 Barlow,sans-serif;color:#f7f1df;margin-top:4px}.csmsg.nw{animation:csfade .3s both}@keyframes csfade{from{opacity:0}}
.csbet{background:#083a2c;border:1px solid #c99b4177;border-radius:12px;padding:12px;margin-top:14px}.csbet>.r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.csbet .seg button{background:#0b4a38;color:#f7f1df}.csbet .seg button.on{background:#f3e6c4;color:#1c2620}
.cschips{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin-top:12px}.cs .chip{--c:#c42a34;width:58px;height:58px;min-height:0;padding:0;border-radius:50%;flex:none;font:800 18px/1 var(--head);color:#1c2620;background:radial-gradient(circle,#fffaf0 0 52%,transparent 53%),repeating-conic-gradient(from -11deg,#fffaf0 0 22deg,var(--c) 22deg 60deg);box-shadow:0 3px 0 #0006,inset 0 0 0 1px #0004}.cs .chip.on{outline:3px solid #ffd76e;outline-offset:2px}.cschips button:not(.chip){background:#f3e6c4}
.csfish{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin-top:12px;max-height:280px;overflow-y:auto;padding:3px}.cs .csfish button{background:#e4efe9;padding:7px;text-align:left;font-size:14px;font-weight:600;line-height:1.25;border:3px solid transparent}.cs .csfish button.on{border-color:#e0b65a;background:#fff3cf}.csfish img{display:block;width:100%;height:46px;object-fit:contain}.csfish b{display:block;font:800 19px/1.1 var(--head)}
.csro{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:20px;align-items:center}.csro canvas{display:block;width:100%;max-width:320px;aspect-ratio:1;margin:auto}
.cshist{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-top:8px;min-height:28px}.cshist i,.csnum{font:700 16px/26px var(--head);width:28px;text-align:center;border-radius:4px;color:#fff}
.cs .R{background:#b9202c;color:#fff}.cs .N{background:#16201f;color:#fff}.cs .Z{background:#1c8a4e;color:#fff}
.cstab{display:grid;gap:3px;grid-template-columns:minmax(0,1fr) repeat(12,minmax(0,1fr)) minmax(0,1.3fr)}.cs .cstab button{position:relative;padding:0;min-height:44px;border-radius:3px;font:700 18px/1 var(--head);border:1px solid #e9d9a877;color:#fff}
.cstab .out{background:#0d5a44}.cstab .num{grid-column:calc(var(--c) + 1);grid-row:calc(4 - var(--r))}.cstab .z{grid-column:1;grid-row:1/4}.cstab .col{grid-column:14;grid-row:calc(4 - var(--r))}.cstab .dz{grid-row:4;grid-column:calc(var(--r)*4 - 2)/span 4}.cstab .ev{grid-row:5;grid-column:calc(var(--r)*2)/span 2}
.cstab .win{box-shadow:0 0 0 3px #ffd76e;z-index:1}.cstab u{position:absolute;right:-3px;top:-6px;z-index:2;text-decoration:none;min-width:26px;height:26px;padding:0 4px;border-radius:13px;background:#ffd76e;color:#2a190a;border:2px dashed #8d6418;font:800 13px/22px var(--head);pointer-events:none}
.csslot{max-width:610px;margin:auto;background:linear-gradient(#8a2230,#5c1420);border:5px solid #d3a54b;border-radius:22px 22px 12px 12px;padding:14px;box-shadow:0 8px 20px #0007}.csslot h4{font:800 32px/1 var(--head);text-align:center;color:#ffe3a0;margin:0 0 12px}
.csreels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:#d3a54b;padding:8px;border-radius:8px}.csreels>div{height:132px;overflow:hidden;background:linear-gradient(#b8b09a,#fffdf4 30% 70%,#b8b09a);border-radius:4px}.csreels span{display:block}.csreels img{display:block;width:100%;height:132px;object-fit:contain;padding:8px;mix-blend-mode:multiply}
.cspt{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:4px 16px;margin:14px auto 0;max-width:610px}.cspt div{display:flex;align-items:center;gap:8px;border-bottom:1px solid #ffffff2b;font-size:15px;padding:3px 0}.cspt img{width:58px;height:28px;object-fit:contain}.cspt b{margin-left:auto;font:800 21px/1 var(--head);color:#ffe3a0}
.csnote{font-size:14px;color:#d4dfd3;margin-top:12px}
@media(max-width:720px){.csro{grid-template-columns:minmax(0,1fr);gap:12px}.csro canvas{max-width:250px}.cstab{grid-template-columns:minmax(0,1fr) repeat(3,minmax(0,1.15fr)) minmax(0,1fr)}.cstab .z{grid-column:2/5;grid-row:1}.cstab .num{grid-column:calc(var(--r) + 1);grid-row:calc(var(--c) + 1)}.cstab .col{grid-column:calc(var(--r) + 1);grid-row:14}.cstab .dz{grid-column:1;grid-row:calc(var(--r)*4 - 2)/span 4}.cstab .ev{grid-column:5;grid-row:calc(var(--r)*2)/span 2}.cs .cstab button{min-height:40px;font-size:16px}}
@media(max-width:600px){.cs{border-width:6px}.cshd,.cstabs,.csb{padding-left:10px;padding-right:10px}.cshd h3{font-size:27px}.cscards{min-height:106px;padding-left:30px}.cscards>i{width:76px;margin-left:-30px}.csact button{min-width:92px;flex:1}.csreels>div,.csreels img{height:92px}.cs .chip{width:50px;height:50px;font-size:16px}.cstabs button{padding:8px 11px;font-size:15px}}
`}));
/* ---- vues ---- */
const csB=(sub,id,t,o={})=>`<button data-act="casino" data-sub="${sub}" data-id="${id}" class="${o.c||''}"${o.p!==undefined?` aria-pressed="${!!o.p}"`:''}${o.d?' disabled':''}${o.l?` aria-label="${o.l}"`:''}${o.s?` style="${o.s}"`:''}>${t}</button>`;
const csSg=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
const csK=n=>n>=1000?nf(n/1000,n%1000?1:0)+'k':String(n);
const csChips=()=>[5,10,25,100,500,1000,5000].filter(v=>v===5||v<=csMax());
const csCol={5:'#c42a34',10:'#2563a0',25:'#23804a',100:'#22282b',500:'#7b3a9a',1000:'#c5781c',5000:'#0d8590'};
function csBetBox(){
  const ro=csU.game==='ro',fish=csU.mode==='fish',used=new Set(csRoFish()),mx=csMax();for(const f of csU.sel)if(!S.cooler.includes(f)||used.has(f))csU.sel.delete(f);
  if(!csChips().includes(csU.chip))csU.chip=5;
  const sel=[...csU.sel],v=(fish?csSum(sel):ro?0:csU.bet)+(ro?csRoCash()+csSum(csRoFish()):0);
  let h=`<div class="csbet"><div class="r"><div class="row seg">${csB('mode','money','Argent',{c:fish?'':'on',p:!fish})}${csB('mode','fish','Poissons',{c:fish?'on':'',p:fish})}</div><span><b style="font:800 24px/1 var(--head)">Mise : ${fmt(v)}</b><br><span style="font-size:14px">Maximum ${fmt(mx)} au niveau ${S.lv}</span></span></div>`;
  if(!fish)h+=`<div class="cschips">${csChips().map(c=>csB('chip',c,csK(c),{c:'chip'+(ro&&csU.chip===c?' on':''),d:!ro&&csU.bet+c>Math.min(mx,S.money),l:ro?`Choisir le jeton de ${c} $`:`Ajouter ${c} $`,p:ro?csU.chip===c:undefined,s:'--c:'+csCol[c]})).join('')}${ro?'':csB('max','max','Max')}${csB('clear','clear','Effacer')}</div>${ro?'<p class="csnote">Choisis un jeton, puis touche les cases du tapis.</p>':''}`;
  else{const L=S.cooler.map((f,i)=>[f,i]).filter(([f])=>!used.has(f)).sort((a,b)=>fishVal(b[0])-fishVal(a[0]));
    h+=L.length?`<div class="csfish">${L.map(([f,i])=>csB('fish',i,`<img src="${fishImg(f.sp)}" alt="">${F[f.sp].n}<br>${kg(f.w)}${csMult(f)>1?`, valeur x${nf(csMult(f),csMult(f)%1?1:0)}`:''}<b>${fmt(fishVal(f))}</b>`,{c:csU.sel.has(f)?'on':'',p:csU.sel.has(f)})).join('')}</div>`:'<p class="csnote">Ta glacière est vide. Va pêcher, Réal garde ta place.</p>';
    h+=`<p class="csnote">${ro?'Choisis tes poissons, puis touche une case du tapis. ':''}Gagner multiplie la valeur du poisson (x2 au gain normal, x32 au maximum, le surplus est payé en argent). Perdre, c'est lui dire adieu. Un poisson seul est toujours accepté.</p>${csU.sel.size||ro?`<div class="cschips">${csB('clear','clear','Effacer')}</div>`:''}`}
  return h+'</div>';
}
function csHand(k,hide,base){return`<div class="cscards">${k.map((c,j)=>{const id=base+j+(hide&&j===1?'x':''),n=!csU.seen.has(id);if(n)csU.seen.add(id);const dl=n?(csU.dl++)*.2:0;return`<i class="${n?'nw':''}" style="animation-delay:${dl}s">${csCard(hide&&j===1?-1:c)}</i>`}).join('')}</div>`}
function csVBj(){
  if(bjOn())return bjView();
  const b=csS().bj;csU.dl=0;const T=k=>{const t=csTot(k);return csNat(k)?'Blackjack':t.t+(t.soft&&t.t<21?' souple':'')};
  let h='<div class="csb">';
  if(!b)h+=`<div class="cslab">Réal, croupier</div>${csHand([-1,-1].map(()=>-1),0,'z')}<div class="csarc">Le blackjack paie 3 pour 2. Réal reste à 17. L'assurance paie 2 pour 1.</div><div class="csmsg">Place ta mise</div>`;
  else{
    const end=b.ph==='end',hide=!end;
    h+=`<div class="cslab">Réal <b>${hide?csPts(b.d[0])===1?'As':csPts(b.d[0]):T(b.d)}</b></div>${csHand(b.d,hide,'d')}<div class="csarc">Le blackjack paie 3 pour 2. Réal reste à 17. L'assurance paie 2 pour 1.</div>`;
    h+=`<div class="csseat">${b.h.map((q,i)=>`<div class="cshand${!end&&b.ph==='play'&&i===b.i?' on':''}"><div class="cslab">${b.h.length>1?'Main '+(i+1):'Toi'} <b>${b.h.length>1&&csTot(q.k).t===21?21:T(q.k)}</b>${end&&b.h.length>1?` ${q.t>1?'gagne':q.t===1?'égalité':'perd'}`:''}</div>${csHand(q.k,0,'h'+(b.h.length>1?'s'+b.h.length:'')+i+'.')}</div>`).join('')}</div>`;
    if(end)h+=`<div class="csmsg nw" role="status" style="animation-delay:${csU.dl*.2}s"><span>${b.msg}<small>${csSg(b.got-b.cost)} sur une mise de ${fmt(b.cost)}</small></span></div>`;
    else if(b.ph==='ins')h+=`<div class="csmsg"><span>Prends-tu l'assurance ?<small>${fmt(Math.floor(b.v/2))}, payée 2 pour 1 si Réal a un blackjack</small></span></div><div class="csact">${csB('bj','insy','Assurance',{d:S.money<Math.floor(b.v/2)||b.v<2})}${csB('bj','insn','Non merci',{c:'go'})}</div>`;
    else{const c=csCan();h+=`<div class="csact">${csB('bj','hit','Tirer',{c:'go'})}${csB('bj','stand','Rester')}${csB('bj','dbl','Doubler',{d:!c.dbl})}${csB('bj','split','Séparer',{d:!c.split})}</div><p class="csnote" style="text-align:center">Mise ${fmt(b.cost)}. Doubler ou séparer coûte ${fmt(b.v)} en argent.</p>`}
  }
  if(!b||b.ph==='end')h+=`<div class="csact">${csB('deal','deal','Distribuer',{c:'go',d:!csBet()})}</div>${csBetBox()}`;
  return h+'</div>';
}
function csVRo(){
  const u=csU,lk=rtLock(),chip=k=>{const b=(u.busy&&u.shown||rtShown()||u.ro).get(k);return b?`<u>${b.f.length?b.f.length+' p.':csK(b.c)}</u>`:''};
  const cell=(k,t,c,s)=>csB('cell',k,t+chip(k),{c:c+(u.num!==null&&!u.busy&&csHit(k,u.num)?' win':''),s,d:u.busy||lk,l:`Miser sur ${csCell(k)}, paie ${csRet(k)-1} pour 1`});
  let t=cell('n0','0','z Z');for(let n=1;n<37;n++)t+=cell('n'+n,n,'num '+(csRed.has(n)?'R':'N'),`--c:${Math.ceil(n/3)};--r:${(n-1)%3+1}`);
  for(const i of[1,2,3])t+=cell('c'+i,'2:1','col out','--r:'+i)+cell('d'+i,['1 à 12','13 à 24','25 à 36'][i-1],'dz out','--r:'+i);
  [['manque','1-18'],['pair','Pair'],['rouge','Rouge','R'],['noir','Noir','N'],['impair','Impair'],['passe','19-36']].forEach(([k,n,c],i)=>t+=cell(k,n,'ev '+(c||'out'),'--r:'+(i+1)));
  const any=u.ro.size>0;
  return`<div class="csb">${rtBar()}<div class="csro"><div><canvas id="csw" width="640" height="640" role="img" aria-label="Roue de la roulette"></canvas><div class="cshist" aria-label="Derniers numéros">${u.hist.map(n=>`<i class="${n?csRed.has(n)?'R':'N':'Z'}">${n}</i>`).join('')}</div></div><div class="cstab">${t}</div></div>
  <div class="csmsg" id="csmsg" role="status">${u.msg||'Faites vos jeux'}</div><div class="csact">${rtLive()?rtActs():csB('spin','spin','Lancer la bille',{c:'go',d:u.busy||!any})+csB('clear','clear2','Retirer les mises',{d:u.busy||!any})+csB('again','again','Même mise',{d:u.busy||any||!u.roLast})}</div>${u.busy||lk?'':csBetBox()}</div>`;
}
function csVSl(){
  const im=i=>`<img src="${fishImg(csSym[i][0])}" alt="${F[csSym[i][0]].n}">`;
  return`<div class="csb"><div class="csslot"><h4>Trois poissons</h4><div class="csreels" id="csr">${csU.reels.map(i=>`<div><span>${im(i)}</span></div>`).join('')}</div><div class="csmsg" id="csmsg" role="status">${csU.msg||'Tire sur la manivelle'}</div><div class="csact">${csB('pull','pull','Jouer',{c:'go',d:csU.busy||!csBet()})}</div></div>
  <div class="cspt">${csSym.map(([id,,p])=>`<div><img src="${fishImg(id)}" alt="">3 x ${F[id].n}<b>x${p}</b></div>`).join('')}<div><img src="${fishImg('perchaude')}" alt="">2 premières<b>rendu</b></div></div><p class="csnote" style="text-align:center">Le multiplicateur comprend ta mise. Retour théorique : ${nf(csRTP*100,1)} %.</p>${csBetBox()}</div>`;
}
/* ---- roue ---- */
function csWheelDraw(ang,ball,rad){
  const c=$('csw');if(!c)return false;const g=c.getContext('2d'),C=320,T=Math.PI*2,st=T/37;g.clearRect(0,0,640,640);
  const disc=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(C,C,r,0,T);g.fill()},gr=(r,a,b)=>{const q=g.createRadialGradient(C-90,C-110,20,C,C,r);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  disc(316,gr(316,'#9a5c31','#3c1d0d'));disc(292,'#c99b41');disc(286,gr(286,'#7c4523','#4a2512'));
  g.fillStyle='#e6c56f';for(let i=0;i<8;i++){const a=i*T/8+.2;g.save();g.translate(C+Math.cos(a)*270,C+Math.sin(a)*270);g.rotate(a);g.beginPath();g.moveTo(-9,0);g.lineTo(0,-5);g.lineTo(9,0);g.lineTo(0,5);g.fill();g.restore()}
  disc(250,'#c99b41');g.save();g.translate(C,C);g.rotate(ang);
  csWheel.forEach((n,i)=>{const a=i*st-Math.PI/2;g.fillStyle=n?csRed.has(n)?'#b9202c':'#16201f':'#1c8a4e';g.beginPath();g.moveTo(0,0);g.arc(0,0,245,a-st/2,a+st/2);g.fill();g.strokeStyle='#d9b766';g.lineWidth=2;g.stroke();g.save();g.rotate(i*st);g.fillStyle='#fff';g.font='700 25px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.fillText(n,0,-216);g.restore()});
  g.strokeStyle='#d9b766';g.lineWidth=3;g.beginPath();g.arc(0,0,204,0,T);g.stroke();
  g.beginPath();g.arc(0,0,160,0,T);g.fillStyle='#6b3a1e';g.fill();g.lineWidth=5;g.stroke();
  g.strokeStyle='#a9692f';g.lineWidth=2;for(let i=0;i<16;i++){g.rotate(T/16);g.beginPath();g.moveTo(0,-40);g.lineTo(0,-156);g.stroke()}
  // barre à roue en laiton
  g.strokeStyle='#e6c56f';g.lineWidth=11;g.lineCap='round';for(let i=0;i<4;i++){g.rotate(T/8);g.beginPath();g.moveTo(0,-96);g.lineTo(0,96);g.stroke()}g.lineWidth=12;g.beginPath();g.arc(0,0,62,0,T);g.stroke();g.fillStyle='#f3dc97';g.beginPath();g.arc(0,0,24,0,T);g.fill();g.restore();
  if(ball!==null){const x=C+Math.sin(ball)*rad,y=C-Math.cos(ball)*rad;g.fillStyle='#0006';g.beginPath();g.arc(x+4,y+5,11,0,T);g.fill();const q=g.createRadialGradient(x-4,y-4,1,x,y,11);q.addColorStop(0,'#fff');q.addColorStop(1,'#c9ccd0');g.fillStyle=q;g.beginPath();g.arc(x,y,11,0,T);g.fill()}
  return true;
}
const csStill=()=>{if(rtG.spin)return;const n=csU.num,i=n===null?0:csWheel.indexOf(n);csWheelDraw(csU.ang,n===null?null:csU.ang+i*Math.PI*2/37,182)};
const csCalm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// position de la roue et de la bille à l'instant u (0 à 1)
function csWheelAt(u,a0,a1,pock){const b0=a1+pock+Math.PI*18,ang=a0+(a1-a0)*(1-(1-u)**2.2),q=1-(1-Math.min(1,u/.86))**2.4,k=Math.min(1,Math.max(0,(u-.6)/.26));
  return{ang,ball:u<.86?b0+(a0+(a1-a0)*(1-(1-.86)**2.2)+pock-b0)*q:ang+pock,rad:278-96*k*k+(k>0&&k<1?Math.abs(Math.sin(k*13))*16*(1-k):0)}}
function csWheelRun(r){
  const T=Math.PI*2,D=csCalm()?1:6200,i=csWheel.indexOf(r.n),a0=csU.ang%T,a1=a0+T*2.3,pock=i*T/37,t0=performance.now();let tick=0;rtSolo(r.n,a0,a1,pock);
  const cash=S.money,f=now=>{const u=Math.min(1,Math.max(0,(now-t0)/D)),{ang,ball,rad}=csWheelAt(u,a0,a1,pock);csU.ang=ang;
    if(!csWheelDraw(ang,ball,rad)){csU.busy=false;csShow(r);return}
    if(u<.9&&now-tick>40+u*u*260){tick=now;sfx('click')}
    if(u<1)csU.raf=requestAnimationFrame(f);else{csU.busy=false;csShow(r);sfx(r.got>r.cost?'cash':r.got?'plop':'snap');csRedraw()}};
  csU.raf=requestAnimationFrame(f);
}
function csShow(r){csSay(r.got-r.cost,'à la roulette');csU.num=r.n;csU.hist=[r.n,...csU.hist].slice(0,10);const n=r.n,c=n?csRed.has(n)?'rouge':'noir':'';csU.msg=`<span>${n} ${c}${r.got?`, ${csSg(r.got-r.cost)}`:', rien pour cette fois'}<small>${r.win.length?'Gagné : '+r.win.map(csCell).join(', '):r.ref?'Mise rendue par la chance':`Mise de ${fmt(r.cost)} perdue`}</small></span>`}
/* ---- rouleaux ---- */
function csReelRun(r){
  const box=$('csr'),done=()=>{csU.busy=false;csU.reels=r.r;csSay(r.got-r.cost,'à la machine Trois poissons');csU.msg=`<span>${r.t>1?`Gagné ! x${r.t}`:r.t===1?'Mise rendue':'Rien au bout de la ligne'}<small>${csSg(r.got-r.cost)}</small></span>`;sfx(r.t>=100?'level':r.t>1?'cash':r.t?'plop':'snap');if(tab==='casino'&&panelOpen&&csU.game==='sl')csRedraw()};
  if(!box||csCalm()){done();return}
  const H=box.children[0].clientHeight;
  [...box.children].forEach((d,i)=>{const s=d.firstElementChild,n=14+i*7,seq=[csU.reels[i]];for(let k=0;k<n;k++)seq.push(csStrip[Math.random()*csStrip.length|0]);seq.push(r.r[i]);
    s.innerHTML=seq.map(q=>`<img src="${fishImg(csSym[q][0])}" alt="">`).join('');s.getBoundingClientRect();s.style.transition=`transform ${1.2+i*.65}s cubic-bezier(.15,.6,.2,1.03)`;s.style.transform=`translateY(${-H*(seq.length-1)}px)`;setTimeout(()=>sfx('click'),1200+i*650)});
  setTimeout(done,2650);
}
/* ---- commandes ---- */
function csRedraw(){if(!panelOpen||tab!=='casino')return;const on=document.activeElement,inb=$('pbody').contains(on)||on===document.body||on===$('pclose');renderPanel(1);if(inb&&!$('pbody').contains(document.activeElement))$('pbody').querySelector('.csact .go:not(:disabled),.csact button:not(:disabled),.cs button:not(:disabled)')?.focus({preventScroll:true})}
const CASINO={
  view(){
    const s=csS();if(!csU.busy)setTimeout(()=>{if($('csw')&&!csU.busy)csStill()},0);
    return`<div class="cs"><div class="cshd"><div><h3>Casino du Vieux Quai</h3><p>Argent fictif du jeu seulement, sans aucune valeur réelle.</p></div><p>Bilan du jour<br><b>${csSg(s.net)}</b></p></div>
    <div class="cstabs">${[['bj','Blackjack'],['ro','Roulette'],['sl','Trois poissons']].map(([k,t])=>csB('game',k,t,{c:csU.game===k?'on':'',p:csU.game===k,d:csU.busy})).join('')}</div>${{bj:csVBj,ro:csVRo,sl:csVSl}[csU.game]()}</div>`;
  },
  act(sub,id){
    const u=csU;if(u.busy){if($(u.game==='ro'?'csw':'csr'))return;u.busy=false}
    if(rtAct(sub,id))return;
    const mx=csMax();
    switch(sub){
      case'game':if(!['bj','ro','sl'].includes(id))return;u.game=id;u.msg='';sfx('ui');break;
      case'mode':u.mode=id==='fish'?'fish':'money';sfx('ui');break;
      case'chip':{const v=+id;if(!csChips().includes(v))return;u.chip=v;if(u.game!=='ro')u.bet=Math.min(u.bet+v,mx,S.money);sfx('click');break}
      case'max':u.bet=Math.min(mx,S.money);sfx('click');break;
      case'clear':u.bet=0;u.sel.clear();if(u.game==='ro')u.ro.clear();sfx('ui');break;
      case'fish':{const f=S.cooler[+id];if(!f)return;if(u.sel.has(f))u.sel.delete(f);else if(csOk([...u.sel,...(u.game==='ro'?csRoFish():[]),f],u.game==='ro'?csRoCash():0))u.sel.add(f);else{u.sel.clear();u.sel.add(f)}sfx('click');break}
      case'cell':{if(!/^(n([0-9]|[12]\d|3[0-6])|[dc][123]|rouge|noir|pair|impair|manque|passe)$/.test(id))return;const b=u.ro.get(id)||{c:0,f:[]},fs=csRoFish();
        if(u.mode==='fish'){const f=[...u.sel].filter(x=>S.cooler.includes(x)&&!fs.includes(x));if(!f.length){u.msg='Choisis d\'abord un poisson';break}if(!csOk([...fs,...f],csRoCash())){u.msg='Le maximum est de '+fmt(mx);break}b.f.push(...f);u.sel.clear()}
        else{const v=Math.min(u.chip,S.money-csRoCash(),mx-csRoCash()-(fs.length>1?csSum(fs):0));if(v<=0){u.msg=S.money<=csRoCash()?"T'as plus d'argent à miser":'Le maximum est de '+fmt(mx);break}b.c+=v}
        u.ro.set(id,b);u.msg='';u.num=null;sfx('click');break}
      case'again':{if(!u.roLast||u.ro.size)return;const t=u.roLast.reduce((a,b)=>a+b[1],0);if(t>S.money||t>mx){u.msg="Pas assez d'argent pour la même mise";break}u.roLast.forEach(([k,c])=>u.ro.set(k,{c,f:[]}));u.num=null;u.msg='';sfx('click');break}
      case'spin':{const kc=S.money-csRoCash(),sh=new Map(u.ro),r=csSpin();if(!r)return;u.busy=true;u.num=null;u.msg='Rien ne va plus';u.shown=sh;csRedrawKeep(kc);csWheelRun(r);return}
      case'pull':{const b=csBet();if(!b)return;const r=csPull(b);u.sel.clear();u.busy=true;u.msg='Ça tourne…';u.bet=Math.min(u.bet,S.money);const m=$('csmsg');if(m)m.textContent=u.msg;$('pbody').querySelector('[data-sub=pull]')?.setAttribute('aria-disabled','true');csReelRun(r);return}
      case'deal':{if(bjJoin())break;if(csS().bj&&S.cs.bj.ph!=='end')return;const b=csBet();if(!b)return;u.seen.clear();csDeal(b);u.sel.clear();u.bet=Math.min(u.bet,S.money);csBjSnd();break}
      case'bjt':bjAct(id);break;
      case'bj':{const b=csS().bj;if(!b)return;if(id==='split')for(const k of[...u.seen])if(k[0]==='h')u.seen.delete(k);csPlay(id);csBjSnd();break}
      default:return;
    }
    csRedraw();
  }
};
// pendant la bille, l'encaisse affichée reste celle d'avant le résultat (mise retirée)
function csRedrawKeep(m){csRedraw();$('pcash').textContent=fmt(m);$('csw')?.scrollIntoView({block:'center'});const n=$('pbody').querySelector('.cshd b');if(n)n.textContent='…'}
function csBjSnd(){sfx('click');const b=S.cs&&S.cs.bj;if(b&&b.ph==='end')setTimeout(()=>sfx(b.got>b.cost?'cash':b.got===b.cost?'plop':'snap'),500)}
