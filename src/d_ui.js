/* ============ ÉTAT, ÉCONOMIE ============ */
const $=id=>document.getElementById(id);
const srvBase=self.PECHE_SRV&&Number.isFinite(self.PECHE_SRV.now)?{now:self.PECHE_SRV.now,perf:performance.now()}:null;
const srvNow=()=>srvBase?srvBase.now+(performance.now()-srvBase.perf):Date.now();
const gameDay=()=>self.PECHE_SRV&&srvBase?Math.floor(srvNow()/864e5):S.day;
// Mode admin : seule l'empreinte du code est ici, jamais le code.
const ADH='1luodjt1ahkf8g',adHash=t=>{let a=0x9e3779b9,b=0x41c6ce57;const s='quai-'+t+'-appat';for(let n=0;n<60000;n++)for(let i=0;i<s.length;i++){const c=s.charCodeAt(i)+n;a=Math.imul(a^c,2654435761);b=Math.imul(b^c^(a>>>15),1597334677)}return(a>>>0).toString(36)+(b>>>0).toString(36)},adOk=()=>self.PECHE_SRV?self.PECHE_SRV.moi.role==='admin':S.opt.adm===ADH; // sur le serveur, seul le rôle compte
let adTry=0,adWait=0,adErr='';
function adLogin(){const i=$('adpin'),v=i?i.value.trim():'';if(Date.now()<adWait)adErr=`Trop d'essais. Attends ${Math.ceil((adWait-Date.now())/1000)} secondes.`;else if(!/^\d{5}$/.test(v))adErr='Le code a 5 chiffres.';else if(adHash(v)===ADH){S.opt.adm=ADH;adTry=0;adErr='';tab='admin';setTimeout(()=>{$('pbody').scrollTop=0},0)}else{adErr='Mauvais code.';if(++adTry>=5){adTry=0;adWait=Date.now()+30000;adErr="Trop d'essais. Attends 30 secondes."}}}
const hasP=k=>!!(S.own.pall||S.own[P_OF[k]&&P_OF[k].id]||/*WE:permis*/weLic(k));
const SAVE='appat-du-gain-1',MAXLV=50;
const OPT0={fov:65,day:1,inv:0,lb:0,mini:1,mmp:0,mms:150,mmz:95,mmr:1,mk:1,goal:1,sway:1,evt:1,frein:.78,assist:0,sonde:1};
const fresh=()=>({v:1,pv:1,bonus:{},money:60,xp:0,lv:1,rod:'r0',reel:'m0',line:'l0',lure:'ver',plomb:null,sac:null,boite:null,carry:[],leader:null,hamecon:null,own:{r0:1,m0:1,l0:1,p0:1},qty:{ver:-1},sup:{},boat:null,riding:null,last:null,lastVeh:null,dock:0,place:'lac',day:1,hour:6.5,weather:'Ensoleillé',nextW:12,cooler:[],log:{},orders:[],oday:0,trophies:0,fav:[],opt:{sens:1,vol:.6,mus:.35,q:1,dif:1,adm:0,...OPT0}});
let S=fresh();
const byId=(arr,id)=>arr.find(o=>o.id===id);
const num=(v,d,a=-1e9,b=1e9)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
let saveT=0;
function saveNow(){clearTimeout(saveT);saveT=0;if(CPT.on){CPT.save();return}try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
function save(){if(!saveT)saveT=setTimeout(saveNow,700)}
addEventListener('pagehide',()=>{if(saveT)saveNow()});
// Ne garde que des identifiants connus et des nombres : une sauvegarde collée ne peut rien injecter.
function clean(o){
  if(!o||typeof o!=='object'||o.v!==1)return null;
  const s=fresh(),obj=x=>x&&typeof x==='object'?x:{};
  s.money=Math.round(num(o.money,60,0));s.lv=Math.round(num(o.lv,1,1,MAXLV));s.xp=Math.round(num(o.xp,0,0));
  for(const id of Object.keys(obj(o.own)))if([RODS,REELS,LINES,BOATS,EXTRAS,VEHICLES,PERMITS].some(a=>byId(a,id))&&o.own[id])s.own[id]=byId(RODS,id)?Math.round(num(+o.own[id],1,1,9)):1;
  for(const l of LURES)if(l.id!=='ver'){const q=Math.round(num(obj(o.qty)[l.id],0,0,9999));if(q)s.qty[l.id]=q}
  for(const e of EXTRAS)if(e.q){const q=Math.round(num(obj(o.sup)[e.id],0,0,9999));if(q)s.sup[e.id]=q;delete s.own[e.id]}
  for(const [k,a] of [['rod',RODS],['reel',REELS],['line',LINES]])if(byId(a,o[k])&&s.own[o[k]])s[k]=o[k];
  if(L[o.lure]&&s.qty[o.lure])s.lure=o.lure;
  {const pl=byId(EXTRAS,o.plomb);if(pl&&pl.lest&&s.own[pl.id])s.plomb=pl.id}
  {const sg=byId(EXTRAS,o.sac);if(sg&&sg.rodCap&&s.own[sg.id])s.sac=sg.id}
  {const bx=byId(EXTRAS,o.boite);if(bx&&bx.tackleCap&&s.own[bx.id])s.boite=bx.id}
  {const ld=byId(EXTRAS,o.leader);if(ld&&ld.leader&&s.own[ld.id])s.leader=ld.id}
  {const hk=byId(EXTRAS,o.hamecon);if(hk&&hk.hook&&s.own[hk.id])s.hamecon=hk.id}
  s.fav=Array.isArray(o.fav)?[...new Set(o.fav)].filter(i=>typeof i==='string'&&Object.hasOwn(L,i)).slice(0,9):[];
  {const bx=s.boite&&byId(EXTRAS,s.boite),cap=bx&&bx.tackleCap?+bx.tackleCap:6;let c=Array.isArray(o.carry)?[...new Set(o.carry.filter(id=>typeof id==='string'&&id!=='ver'&&L[id]&&s.qty[id]>0))]:null;if(!c){c=[];for(const id of [s.lure,...s.fav,...Object.keys(s.qty)])if(id!=='ver'&&L[id]&&s.qty[id]>0&&!c.includes(id)){c.push(id);if(c.length>=cap)break}}if(s.lure!=='ver'&&s.qty[s.lure]&&!c.includes(s.lure))c.unshift(s.lure);c=c.slice(0,cap);if(s.lure!=='ver'&&s.qty[s.lure]&&!c.includes(s.lure))s.lure='ver';s.carry=c}
  if(byId(BOATS,o.last)&&s.own[o.last])s.last=o.last;if(byId(VEHICLES,o.lastVeh)&&s.own[o.lastVeh])s.lastVeh=o.lastVeh;s.dock=Math.round(num(o.dock,0,0,9));
  if(Object.hasOwn(PLACES,o.place)&&PLACES[o.place].lv<=s.lv&&(!PLACES[o.place].lock||s.own[PLACES[o.place].lock]))s.place=o.place;/*WE:retour*/{const q=weBack(o,s.place);if(PLACES[q].lv<=s.lv)s.place=q}
  s.day=Math.round(num(o.day,1,1));s.hour=num(o.hour,6.5,0,23.99);s.nextW=num(o.nextW,12);
  if(['Ensoleillé','Nuageux','Pluie','Brume'].includes(o.weather))s.weather=o.weather;
  const fish=f=>f&&Object.hasOwn(F,f.sp)?{sp:f.sp,w:num(f.w,F[f.sp].w[0],.01,F[f.sp].w[1]*1.2),cm:Math.round(num(f.cm,10,1,900)),...(+f.m>1?{m:Math.min(32,+f.m)}:{}),...(f.ill?{ill:1}:{}),...(o=>typeof o==='string'&&Object.hasOwn(PLACES,o)?{o}:{})(f.o??f.pl),...(typeof f.ou==='string'&&Object.hasOwn(OUTF,f.ou)?{ou:f.ou}:{})}:null;
  if(Array.isArray(o.cooler))s.cooler=o.cooler.slice(0,2000).map(fish).filter(Boolean);
  for(const f of FISH){const g=obj(o.log)[f.id];if(g)s.log[f.id]={n:Math.round(num(g.n,1,1)),max:num(g.max,f.w[0],0,f.w[1]*1.2),cm:Math.round(num(g.cm,1,1,900))}}
  if(!o.pv)for(const k of Object.keys(s.log))if(P_OF[k])s.own[P_OF[k].id]=1; // ancienne partie : garde le droit de pêcher ce qui est déjà au carnet
  s.pv=1;
  if(Array.isArray(o.orders))s.orders=o.orders.slice(0,3).filter(q=>q&&Object.hasOwn(F,q.sp)).map(q=>({sp:q.sp,min:num(q.min,1,0),n:Math.round(num(q.n,1,1,9)),pay:Math.round(num(q.pay,10,0)),xp:Math.round(num(q.xp,10,0)),done:q.done?1:0}));
  s.vus={lac:1};for(const k in obj(o.vus))if(Object.hasOwn(PLACES,k))s.vus[k]=1;if(!o.vus){for(const k in PLACES)if(!PLACES[k].lock&&FISH.some(f=>s.log[f.id]&&f.pl.length===1&&f.pl[0]===k))s.vus[k]=1}s.vus[s.place]=1;
  {const b=obj(o.bonus),c=Math.round(num(b.chance,0,0,100));if(c)s.bonus.chance=c}
  for(const m of MODS)if(m.save){try{s[m.save]=m.clean(o[m.save])}catch(e){s[m.save]=m.clean(undefined)}}
  s.qt=qtClean(o.qt);s.ex=exClean(o.ex);if(o.cs&&typeof o.cs==='object')s.cs=typeof csClean==='function'?csClean(o.cs):undefined;
  s.oday=Math.round(num(o.oday,0));s.trophies=Math.round(num(o.trophies,0,0));
  const p=obj(o.opt);s.opt={sens:num(p.sens,1,.1,3),vol:num(p.vol,.6,0,1),q:Math.round(num(p.q,1,0,2)),mus:num(p.mus,.35,0,1),dif:[0,1,2].includes(p.dif)?p.dif:1,adm:p.adm===ADH?ADH:0,keys:bindClean(p.keys),fov:Math.round(num(p.fov,65,50,95)),day:[0,1,2].includes(p.day)?p.day:1,inv:p.inv===1?1:0,lb:p.lb===1?1:0,mini:p.mini===0?0:1,mmp:[0,1,2,3].includes(p.mmp)?p.mmp:0,mms:Math.round(num(p.mms,150,100,320)),mmz:Math.round(num(p.mmz,95,50,300)),mmr:p.mmr===0?0:1,mk:p.mk===0?0:1,goal:p.goal===0?0:1,sway:p.sway===0?0:1,evt:p.evt===0?0:1,frein:num(p.frein,.78,.35,1),assist:p.assist===1?1:0,sonde:p.sonde===0?0:1};
  return s;
}
function modFresh(){for(const m of MODS)if(m.save&&S[m.save]===undefined)S[m.save]=m.clean(undefined)}
function load(){let ok=false;try{const s=clean(CPT.on?CPT.initial():JSON.parse(localStorage.getItem(SAVE)));if(s){S=s;ok=true}}catch(e){}modFresh();return ok}
function newGame(){const opt=S.opt;S=fresh();S.opt=opt;modFresh();saveNow();return S}
const exportSave=()=>btoa(JSON.stringify({...S,opt:{...S.opt,adm:0}}));
function importSave(t){try{const s=clean(JSON.parse(atob(String(t).trim())));if(s){S=s;modFresh();saveNow();return true}}catch(e){}return false}

const gear=()=>({rod:byId(RODS,S.rod),reel:byId(REELS,S.reel),line:byId(LINES,S.line),lure:L[S.lure]});
const plombOf=id=>id?EXTRAS.find(e=>e.id===id&&e.lest)||null:null;
const activePlomb=()=>{const p=plombOf(S.plomb);return p&&S.own[p.id]?p:null};
const sacOf=id=>id?EXTRAS.find(e=>e.id===id&&e.rodCap)||null:null;
const activeSac=()=>{const p=sacOf(S.sac);return p&&S.own[p.id]?p:null};
const rodCap=()=>{const p=activeSac();return p?(+p.rodCap||2):2};
const rodsOut=()=>1+ST.list.length;
const bestNet=()=>{let b=null;for(const e of EXTRAS)if(e.net&&S.own[e.id]&&(!b||(e.net.reach||0)>(b.net.reach||0)))b=e;return b};
const netStat=()=>{const n=bestNet();return{reach:4.6,ease:.28,...(n&&n.net||{})}};
const boiteOf=id=>id?EXTRAS.find(e=>e.id===id&&e.tackleCap)||null:null;
const activeBoite=()=>{const p=boiteOf(S.boite);return p&&S.own[p.id]?p:null};
const tackleCap=()=>{const p=activeBoite();return p?(+p.tackleCap||6):6};
const isCarried=id=>id==='ver'||(S.carry||[]).includes(id);
const carriedLures=()=>LURES.filter(l=>S.qty[l.id]&&isCarried(l.id));
const leaderOf=id=>id?EXTRAS.find(e=>e.id===id&&e.leader)||null:null;
const activeLeader=()=>{const p=leaderOf(S.leader);return p&&S.own[p.id]?p:null};
const hookOf=id=>id?EXTRAS.find(e=>e.id===id&&e.hook)||null:null;
const activeHook=()=>{const p=hookOf(S.hamecon);return p&&S.own[p.id]?p:null};
const rigVis=()=>gear().line.vis*((activeLeader()||{leader:{vis:1}}).leader.vis||1);
const weakLink=()=>{const g=gear(),ld=activeLeader();let n=g.rod.kg<=g.line.kg?'canne':'ligne',kg=Math.min(g.rod.kg,g.line.kg);if(ld&&ld.leader.kg<kg){n='bas de ligne';kg=ld.leader.kg}return{n,kg}};
const releaseXpMult=()=>activeHook()&&activeHook().hook.circle?1.75:1.5;
const ROD_TYPE={r0:'float',r14:'float',r7:'float',r16:'float',r18:'feeder',r21:'feeder',r25:'feeder',r30:'feeder',r33:'feeder',r22:'trolling',r12:'trolling',r34:'trolling',r8:'mouche',r17:'mouche',r23:'mouche',r27:'mouche'};
const rodType=r=>r?(r.ice?'glace':ROD_TYPE[r.id]||'spinning'):'spinning';
const ROD_LABEL={spinning:'Spinning / Casting',float:'Flotteur / Match',feeder:'Feeder / Fond',trolling:'Traîne / Mer',mouche:'Mouche',glace:'Glace'};
const rodLabel=r=>ROD_LABEL[rodType(r)]||ROD_LABEL.spinning;
function lineMat(l){
  const n=(l&&l.n||'').toLowerCase();
  if(/acier|titane/.test(n))return{id:'acier',name:'Acier / titane',strain:.78,tear:.8,cast:.98};
  if(/tresse|aramide/.test(n))return{id:'braid',name:'Tresse',strain:1.12,tear:1.12,cast:1.04};
  if(/fluoro/.test(n))return{id:'fluoro',name:'Fluorocarbone',strain:.96,tear:1,cast:.99};
  return{id:'mono',name:'Monofilament / nylon',strain:.86,tear:.88,cast:1};
}
const extraStats=e=>[e.cap?`Capacité ${nf(e.cap)} kg`:'',e.q?`Paquet de ${e.q}`:'',e.q&&S.own[e.id]&&sup(e.id)?`${nf(sup(e.id))} en stock`:'',...(e.st||[])];
const extraEq=e=>!!((e.lest&&S.plomb===e.id)||(e.rodCap&&S.sac===e.id)||(e.tackleCap&&S.boite===e.id)||(e.leader&&S.leader===e.id)||(e.hook&&S.hamecon===e.id)||(e.net&&(bestNet()||{}).id===e.id)||(e.keep&&S.own[e.id]));
const extraBtns=e=>{
  if(e.lest){const eq=S.plomb===e.id;return btn('eqplomb',e.id,eq?'Retirer':'Équiper',!eq)}
  if(e.rodCap){const eq=S.sac===e.id;return btn('eqsac',e.id,eq?'Retirer':'Équiper',!eq)}
  if(e.tackleCap){const eq=S.boite===e.id;return btn('eqboite',e.id,eq?'Retirer':'Équiper',!eq)}
  if(e.leader){const eq=S.leader===e.id;return btn('eqleader',e.id,eq?'Retirer':'Équiper',!eq)}
  if(e.hook){const eq=S.hamecon===e.id;return btn('eqhamecon',e.id,eq?'Retirer':'Équiper',!eq)}
  if(e.net){const eq=(bestNet()||{}).id===e.id;return btn('x',e.id,eq?'Meilleur filet':'En réserve',0,1)}
  if(e.keep)return btn('x',e.id,'En place',0,1);
  return btn('x',e.id,'En ta possession',0,1);
};
const boat=()=>byId(BOATS,S.boat)||null;
const coolerCap=()=>/*GL:cale*/modStat('cap')+Math.max(15,...EXTRAS.map(e=>S.own[e.id]&&e.cap||0))+EXTRAS.reduce((a,e)=>a+(S.own[e.id]&&e.keep||0),0)+Math.max(0,...BOATS.map(b=>S.own[b.id]?b.cap:0))+Math.max(0,...VEHICLES.map(v=>S.own[v.id]?v.cap:0));
const coolerKg=()=>S.cooler.reduce((a,f)=>a+f.w,0);
const xpNeed=lv=>/*OB:xp*/Math.round(110*lv**1.72*(1+Math.max(0,lv-10)/14));
const rank=()=>RANK[Math.min(RANK.length-1,Math.floor((S.lv-1)/2))];
function addXp(n){
  S.xp+=Math.round(n);let up=0;
  while(S.lv<MAXLV&&S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;up=1}
  if(S.lv>=MAXLV)S.xp=Math.min(S.xp,xpNeed(MAXLV));
  if(up){EV('niveau',{lv:S.lv});const p=Object.values(PLACES).find(p=>p.lv===S.lv&&!p.lock);toast(`Niveau ${S.lv} : ${rank()}`+(p?`. ${p.n} est maintenant ouvert !`:''),4200);sfx('level')}
  save();
}
const demand=(day,sp)=>{let h=2166136261;for(const c of day+'|'+sp)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return .75+.75*((h>>>0)/4294967296)};
const isTrophy=(sp,w)=>w>F[sp].w[0]+.62*(F[sp].w[1]-F[sp].w[0]);
const travCost=id=>{const c=PLACES[id].cost||0;return S.vus&&S.vus[id]?Math.round(c*.05):c}; // la première visite ouvre la destination, les suivantes paient l'essence
// prime d'exportation : une prise faite sur une carte de haut niveau vaut plus, pour que le voyage rapporte dès les petits poissons
const GPV=n=>.6*(14+4.2*n**1.9)*(1+.5*Math.min(1,n/12)),prime=f=>{const p=Object.hasOwn(PLACES,f.o||'')&&PLACES[f.o],a=F[f.sp];return p&&p.lv>1&&a?Math.round(.7*(p.pm||1)*Math.min(1,p.lv/10)*GPV(p.lv)*(.35+.9*Math.min(1,f.w/a.w[1]))):0};
const ECO=.6; // tout ce que la pêche rapporte passe par ici
const price=(sp,w)=>Math.max(2,Math.round(w*F[sp].p*ECO*demand(gameDay(),sp)*(isTrophy(sp,w)?1.5:1)*(S.own.balance?1.08:1)*(1+modStat('vente'))));
const nf=(n,d=0)=>Number(n).toLocaleString('fr-CA',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmt=n=>nf(Math.round(n))+'\u00a0$';
const kg=w=>S.opt.lb?nf(w*2.20462,w<45?1:0)+'\u00a0lb':w<1?nf(Math.round(w*1000))+'\u00a0g':nf(w,w<100?2:0)+'\u00a0kg';
let toastT=0;
function toast(t,ms=2200){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>m.style.opacity=0,ms)}

/* ============ AFFICHAGE TÊTE HAUTE ============ */
const hudC={};
const put=(id,t)=>{if(hudC[id]!==t){hudC[id]=t;$(id).textContent=t}};
const hhmm=h=>{const m=Math.floor(h*60+.01);return Math.floor(m/60)%24+' h '+String(m%60).padStart(2,'0')};
function hud(){
  put('place',PLACES[S.place].n);
  put('clock',`Jour ${S.day}, ${hhmm(S.hour)} · ${/*GL:horloge*/glWx()}, ${wmTemp()} °C`);
  put('cash',fmt(S.money));put('lvl',`Niveau ${S.lv} · ${rank()}`);
  const w=(S.lv>=MAXLV?100:S.xp/xpNeed(S.lv)*100).toFixed(1)+'%';if(hudC.x!==w){hudC.x=w;$('xpb').style.width=w}
}
const ownedLures=()=>LURES.filter(l=>S.qty[l.id]);
// Affinité d'une espèce pour un leurre : la sienne, ou celle du leurre de base pour une variante.
const lureAff=(f,l)=>(f.like[l.id]??((l.as&&f.like[l.as]||0)*(l.af||1)))+((l.bon&&l.bon[f.id])||0);
// Barre rapide : les favoris possédés (plus le leurre équipé), sinon les 9 premiers possédés.
const hotLures=()=>{const o=carriedLures(),f=o.filter(l=>S.fav.includes(l.id));let a=(f.length?f:o).slice(0,9);const e=L[S.lure];if(e&&S.qty[e.id]&&isCarried(e.id)&&!a.includes(e))a=[...a.slice(0,8),e];return a};
// Vignette déjà prête, ou un pixel vide que la file d'attente remplacera.
const PX='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const pic=(k,id)=>{const u=thumbHas(k,id);if(u)return u;thumbAsk(k,id);return PX+'#'+k+'-'+id};
const img=(src,alt='',cls='')=>src?`<img src="${src}" alt="${alt}" class="${cls}">`:'';
function hotbar(){
  const o=hotLures(),sc=$('hot').scrollLeft;
  $('hot').innerHTML=o.map((l,i)=>`<button data-l="${l.id}" class="${l.id===S.lure?'on':''}" aria-pressed="${l.id===S.lure}" title="${l.n}" aria-label="${l.n}">${img(pic('lure',l.id))}<span>${i<9?i+1:''}${l.id==='ver'?'':(i<9?' · ':'')+'x'+S.qty[l.id]}</span></button>`).join('');
  $('hot').scrollLeft=sc;
}
$('hot').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){sfx('ui');G.selectLure(b.dataset.l)}});

/* ============ PANNEAUX ============ */
let panelOpen=false,tab='shop',shopTab='lures',ask=false,ioMsg='';
const SHOP=[['permits','Permis'],['inv','Revendre'],['lures','Leurres et appâts'],['rods','Cannes'],['reels','Moulinets'],['lines','Lignes'],['boats','Embarcations'],['vehicles','Véhicules'],['extras','Équipement']];
const TITLES={shop:'Boutique de Josée',market:'Marché de Sylvain',map:'Carte',log:"Carnet de pêche",admin:'Mode admin',quests:'Défis',missions:'Missions et secrets',casino:'Casino du Vieux Quai',amis:'Pêcher avec des amis',rang:'Classement',set:'Réglages',opt:'Aide',sac:'Mon équipement'};
const TNAME={shop:'Boutique',market:'Marché',casino:'Casino',map:'Carte',sac:'Équipement',log:'Carnet',quests:'Défis',missions:'Missions',amis:'Amis',rang:'Classement',admin:'Admin',set:'Réglages',opt:'Aide'};
const MODE={flotteur:'Flotteur',fond:'Posé au fond',leurre:'À mouliner',surface:'Surface'};
const pick=a=>a[(gameDay()*7+S.cooler.length*3+Math.floor(S.hour))%a.length];
const st=a=>`<div class="st">${a.filter(Boolean).map(x=>`<span>${x}</span>`).join('')}</div>`;

function card(o,kind,stats,act){ // act: {t,a,go,dis,note}
  const eq=act.eq;
  return `<article class="it${eq?' eq':''}"><div class="pic">${img(pic(kind,o.id))}</div><div class="tx"><h3>${o.n}</h3>${o.d?`<p>${o.d}</p>`:''}${st(stats)}<div class="buy"><b>${act.price}</b><div class="row">${act.b}</div></div></div></article>`;
}
const btn=(a,id,t,go,dis)=>`<button data-act="${a}" data-id="${id}"${go?' class="go"':''}${dis?' disabled':''}>${t}</button>`;
function buyBtn(o,a='buy',t='Acheter'){
  if(S.lv<o.lv)return btn(a,o.id,'Niveau '+o.lv,0,1);
  if(S.money<o.price)return btn(a,o.id,'Il manque '+fmt(o.price-S.money),0,1);
  return btn(a,o.id,t,1);
}
const cost=o=>o.price?fmt(o.price):'Gratuit';

/* sac : ce qu'on a sur soi, partout. Acheter et vendre se fait chez les marchands. */
const rodFree=id=>(+S.own[id]||0)-ST.list.filter(o=>o.rod===id).length;
let sacT='montage',shXt='';
function vSac(){
  const grid=a=>`<div class="grid">${a.join('')}</div>`,own=(a,k,slot,st)=>grid(a.filter(o=>S.own[o.id]).map(o=>{const eq=S[slot]===o.id,n=+S.own[o.id],u=slot==='rod'?n-rodFree(o.id):0;return card(o,k,[...st(o),slot==='rod'&&n>1?n+' en ta possession':'',u?u+' sur un support':''],{eq,price:eq?'En main':'',b:eq?btn('x',o.id,'Équipé',0,1):slot==='rod'&&rodFree(o.id)<1?btn('x',o.id,'Sur un support',0,1):btn('eq',o.id,'Équiper',1)})}));
  const E=EXTRAS.filter(e=>e.q?sup(e.id):S.own[e.id]),B=BOATS.filter(b=>S.own[b.id]),V=VEHICLES.filter(b=>S.own[b.id]),ex=k=>E.filter(e=>k==='special'?!['glace','chasse','habit',undefined].includes(e.g):e.g===k),T=[['montage','Montage',1],['leurres','Leurres',1],['cannes','Cannes et lignes',1],['sac','Sacs de canne',ex('sac').length],['boite','Boîtes de pêche',ex('boite').length],['leader','Bas de ligne',ex('leader').length],['hamecon','Hameçons',ex('hamecon').length],['net','Filets et nasses',ex('net').length],['lest','Plombs et lest',ex('lest').length],['peche','Matériel de pêche',ex(undefined).length],['habit','Vêtements',ex('habit').length],['chasse','Chasse',ex('chasse').length],['glace','Glace',ex('glace').length],['special','Objets spéciaux',ex('special').length],['engins','Bateaux et véhicules',B.length+V.length]].filter(t=>t[2]);if(!T.some(t=>t[0]===sacT))sacT='leurres';
  let h=`<div class="row seg" style="margin-bottom:18px;flex-wrap:wrap" role="group" aria-label="Catégories">${T.map(([k,t])=>`<button data-act="sact" data-id="${k}" class="${k===sacT?'on':''}" aria-pressed="${k===sacT}">${t}</button>`).join('')}</div>`;
  if(sacT==='montage'){
    const g=gear(),ap=activePlomb(),bx=activeBoite(),sb=activeSac(),bn=bestNet(),tc=tackleCap(),ld=activeLeader(),hk=activeHook();
    h+=`<h3 class="sec">Montage actuel</h3><p style="margin-bottom:6px">Canne : <b>${g.rod.n}</b> · Moulinet : <b>${g.reel.n}</b> · Ligne : <b>${g.line.n}</b> · Leurre : <b>${g.lure.n}</b></p><p style="margin-bottom:6px">Plomb : <b>${ap?ap.n:'Aucun'}</b> · Sac : <b>${sb?sb.n:'Sac de base'}</b> (${rodsOut()}/${rodCap()} cannes) · Boîte : <b>${bx?bx.n:'Boîte de base'}</b> (${S.carry.length}/${tc} types de leurres)</p><p style="margin-bottom:8px">Filet : <b>${bn?bn.n:'Aucune épuisette'}</b> · Conservation : <b>${nf(coolerCap())} kg</b></p><p style="margin-bottom:8px">Bas de ligne : <b>${ld?ld.n:'Aucun'}</b> · Hameçons : <b>${hk?hk.n:'Standard'}</b></p><div class="row" style="flex-wrap:wrap;margin-bottom:8px">${btn('sact','leader','Bas de ligne')}${btn('sact','hamecon','Hameçons')}${btn('sact','lest','Plombs')}${btn('sact','sac','Sacs de canne')}${btn('sact','boite','Boîtes de pêche')}${btn('sact','net','Filets et nasses')}</div>`;
    h+='<h3 class="sec">Choisir une canne</h3>'+own(RODS,'rod','rod',o=>[rodLabel(o),`Résistance ${nf(o.kg,o.kg%1?1:0)} kg`,`Lancer ${o.cast} m`,o.bo?(o.bo[0]==='*'?'Favorise tous les leurres':'Favorise : '+o.bo.map(b=>L[b].n.toLowerCase()).join(', ')):'']);
    h+='<h3 class="sec">Choisir un moulinet</h3>'+own(REELS,'reel','reel',o=>[`Frein max. ${nf(o.kg,o.kg%1?1:0)} kg`,`Vitesse ${nf(o.sp,1)} m/s`]);
    h+='<h3 class="sec">Choisir une ligne</h3>'+own(LINES,'line','line',o=>[lineMat(o).name,`Casse à ${nf(o.kg,o.kg%1?1:0)} kg`,`${o.len} m`,o.vis>1.05?'Presque invisible':o.vis<.97?'Un peu visible':'Discrétion normale']);
    const cl=carriedLures();
    h+=`<h3 class="sec">Choisir un leurre</h3><p style="margin-bottom:8px">Leurres emportés dans ta boîte. <button data-act="sact" data-id="leurres">Gérer la boîte et le coffre</button></p>`;
    h+=cl.length?`<div class="grid">${cl.map(l=>{const eq=S.lure===l.id,wr=l.m==='leurre'&&ap?(+ap.lest.run||0):0;return card(l,'lure',[MODE[l.m],l.run?`Nage vers ${nf(l.run+(wr||0),l.run%1||wr%1?1:0)} m`:'',l.id==='ver'?'Illimité':`En stock : ${S.qty[l.id]}`,l.stop?'Aime les pauses':''],{eq,price:'',b:btn('uselure',l.id,eq?'Équipé':'Équiper',!eq)})}).join('')}</div>`:'<p>Ta boîte ne contient aucun leurre.</p>';
  }
  if(sacT==='leurres'){const bx=activeBoite(),tc=tackleCap();h+=`<h3 class="sec">Leurres et appâts</h3><p style="margin-bottom:6px">Boîte : <b>${bx?bx.n:'Boîte de base'}</b> — ${S.carry.length} / ${tc} type${tc>1?'s':''} de leurres. Le ver reste toujours disponible.</p><p style="margin-bottom:8px">L'étoile met un leurre dans la barre rapide. Les leurres au coffre ne peuvent pas être équipés avant d'être mis dans la boîte.</p><ul class="fl iv">${ownedLures().map(l=>{const c=isCarried(l.id),q=S.qty[l.id];return `<li>${img(pic('lure',l.id))}<div><b>${l.n}</b>${l.price?nf(q)+' en stock':'Illimité'}</div><span class="v">${c?'En boîte':'Au coffre'}</span><div class="row">${favBtn(l.id)}${l.id==='ver'?btn('x',l.id,'Toujours prêt',0,1):btn('carry',l.id,c?'Ranger':'Emporter',!c&&S.carry.length<tc,false)}${btn('uselure',l.id,S.lure===l.id?'En main':c?'Utiliser':'Au coffre',c&&S.lure!==l.id,c||S.lure===l.id)}</div></li>`}).join('')}</ul>`}
  if(sacT==='cannes'){const sb=activeSac(),bn=bestNet();const gg=gear(),wl=weakLink(),wk=wl.n+' ('+nf(wl.kg,1)+' kg)';h+=`<p style="margin-bottom:6px">Sac : <b>${sb?sb.n:'Sac de base'}</b> — ${rodsOut()} / ${rodCap()} canne${rodCap()>1?'s':''} en pêche (celle en main comprise). ${rodsOut()>=rodCap()?'Sac plein.':'Il reste '+(rodCap()-rodsOut())+' place'+(rodCap()-rodsOut()>1?'s':'')+'.'}</p><p style="margin-bottom:6px">Montage : canne ${nf(gg.rod.kg,1)} kg · ligne ${nf(gg.line.kg,1)} kg · frein ${nf(dragKg(),1)} kg · maillon faible : <b>${wk}</b></p><p style="margin-bottom:10px">Filet : <b>${bn?bn.n:'Aucune épuisette'}</b> · Conservation : <b>${nf(coolerCap())} kg</b></p>`;h+='<h3 class="sec">Cannes</h3>'+own(RODS,'rod','rod',o=>[rodLabel(o),`Résistance ${nf(o.kg,o.kg%1?1:0)} kg`,`Lancer ${o.cast} m`]);
  h+='<h3 class="sec">Moulinets</h3>'+own(REELS,'reel','reel',o=>[`Frein max. ${nf(o.kg,o.kg%1?1:0)} kg`]);
  h+='<h3 class="sec">Lignes</h3>'+own(LINES,'line','line',o=>[lineMat(o).name,`Casse à ${nf(o.kg,o.kg%1?1:0)} kg`,`${o.len} m`])}
  if(sacT==='engins'&&B.length)h+='<h3 class="sec">Embarcations</h3>'+grid(B.map(b=>{const eq=S.boat===b.id,no=b.big&&!PLACES[S.place].big;return card(b,'boat',[`${nf(b.sp*3.6)} km/h`,`Cale ${nf(b.cap)} kg`],{eq,price:'',b:btn('launch',b.id,eq?"À l'eau":no?'Trop gros pour ici':"Mettre à l'eau",!eq&&!no,eq||no)})}));
  if(sacT==='engins'&&V.length)h+='<h3 class="sec">Véhicules</h3>'+grid(V.map(v=>card(v,'veh',[`${nf(v.sp*3.6)} km/h`],{eq:S.riding===v.id,price:'',b:btn('ride',v.id,'Conduire',1)})));
  const X=sacT==='peche'?ex(undefined):['habit','chasse','glace','special','lest','sac','boite','leader','hamecon','net'].includes(sacT)?ex(sacT):[];if(X.length)h+=grid(X.map(e=>{const gear=!!(e.lest||e.rodCap||e.tackleCap||e.leader||e.hook||e.net||e.keep),eq=gear&&extraEq(e);return card(e,'extra',extraStats(e),{eq,price:eq?(e.keep?'En place':e.net?'En main':e.lest||e.rodCap||e.tackleCap||e.leader||e.hook?'Équipé':'En main'):'',b:modOne('extraBtn',e)||(gear?extraBtns(e):'')})}));
  return h+(modOne('sacPlus')||'');
}
const SHG=[[undefined,'Pêche'],['lest','Plombs et lest'],['sac','Sacs de canne'],['boite','Boîtes de pêche'],['leader','Bas de ligne'],['hamecon','Hameçons'],['net','Filets et nasses'],['glace','Pêche sur glace'],['chasse','Chasse'],['habit','Habits'],['special','Objets spéciaux']];

/* inventaire : revente à moitié prix, ou jeter */
const INV=[['Cannes',RODS,'rod'],['Moulinets',REELS,'reel'],['Lignes',LINES,'line'],['Embarcations',BOATS,'boat'],['Véhicules',VEHICLES,'veh'],['Équipement',EXTRAS,'extra']];
let invAsk='',invMsg='';
const lureVal=(l,n)=>Math.floor(n*l.price/(l.q||1)/2),itemVal=o=>Math.floor(o.price/2);
const invBusy=id=>byId(RODS,id)&&rodFree(id)>0?'':S.boat===id?"À l'eau":S.riding===id?'En route':ST.list.some(o=>o.rod===id)?'Sur un support':'';
function vInv(){
  const ab=(a,id,t,t2,go)=>invAsk===a+id?btn(a,id,t2,1):btn(a,id,t,go),row=(k,o,sub,val,b)=>`<li>${img(pic(k,o.id))}<div><b>${o.n}</b>${sub}</div><span class="v">${val}</span><div class="row" style="justify-content:flex-end">${b}</div></li>`;
  const css=`<style>.iv li{grid-template-columns:110px minmax(0,1fr) auto minmax(0,auto)}.iv img{height:64px}@media(max-width:700px){.iv li{grid-template-columns:74px minmax(0,1fr) auto}.iv li .row{grid-column:1/4}}</style>`;
  const ll=ownedLures();let h=css+(invMsg?`<p role="status" style="font-weight:700;margin-bottom:12px">${invMsg}</p>`:'');
  h+=`<h3 class="sec">Leurres et appâts</h3>`+`<p>L'étoile met un leurre dans la barre rapide (${S.fav.length} sur 9). Sans étoile, elle montre les premiers de la liste.</p>`+(ll.length?`<ul class="fl iv">${ll.map(l=>{const q=S.qty[l.id];if(!l.price)return row('lure',l,`Illimité${S.lure===l.id?' · équipé':''}`,'Gratuit',favBtn(l.id));return row('lure',l,`${nf(q)} en stock${S.lure===l.id?' · équipé':''}`,fmt(lureVal(l,q)),
    favBtn(l.id)+(!l.q?btn('sellone',l.id,`Revendre 1 (${fmt(lureVal(l,1))})`):'')+(l.q||q>1?ab('sellures',l.id,'Tout revendre',`Confirmer : ${fmt(lureVal(l,q))}`):'')+ab('junk',l.id,'Jeter','Confirmer, tout jeter'))}).join('')}</ul>`:'<p>Aucun leurre acheté pour le moment. Tes vers de terre sont gratuits et restent toujours là.</p>');
  let any=0;for(const[t,a,k]of INV){const o=a.filter(x=>x.price&&S.own[x.id]);if(!o.length)continue;any=1;
    h+=`<h3 class="sec">${t}</h3><ul class="fl iv">${o.map(x=>{const b=invBusy(x.id);return row(k,x,[S.rod,S.reel,S.line].includes(x.id)?'Équipé':b||'En réserve',fmt(itemVal(x)),b?btn('x',x.id,b,0,1):ab('sellitem',x.id,'Revendre',`Confirmer : ${fmt(itemVal(x))}`))}).join('')}</ul>`}
  return h+(any?'':'<h3 class="sec">Équipement</h3><p>Tu as seulement ton équipement de départ. Il ne se revend pas.</p>');
}
const favBtn=id=>{const on=S.fav.includes(id);return `<button data-act="fav" data-id="${id}" aria-pressed="${on}" aria-label="${on?'Retirer de':'Mettre dans'} la barre rapide" title="${on?'Retirer de':'Mettre dans'} la barre rapide"${on?' class="go"':''}>${on?'★':'☆'}</button>`};
function invDrop(id,n){if(S.lure===id&&n>=S.qty[id]&&FS.st!=='idle'&&FS.st!=='catch')recall();S.qty[id]-=n;if(S.qty[id]<=0){delete S.qty[id];S.fav=S.fav.filter(i=>i!==id);S.carry=(S.carry||[]).filter(i=>i!==id);if(S.lure===id)S.lure='ver'}}
const invSure=k=>{if(invAsk===k){invAsk='';return true}invAsk=k;invMsg='';return false};
/* leurres de la boutique : filtres, tri et espèces du lieu */
const LUF={m:'',lv:1,own:0,ici:0,tri:1};
function lureGrid(){
  const here=FISH.filter(f=>f.pl.includes(S.place)),ch=(k,v,t)=>`<button data-act="luf" data-id="${v}" data-sub="${k}" aria-pressed="${LUF[k]==v}"${LUF[k]==v?' class="go"':''}>${t}</button>`,tg=(k,t)=>`<button data-act="luf" data-id="${LUF[k]?0:1}" data-sub="${k}" aria-pressed="${!!LUF[k]}"${LUF[k]?' class="go"':''}>${t}</button>`;
  const a=LURES.filter(l=>/*VQ:leurres*/(!l.secret||S.qty[l.id])&&(!LUF.m||l.m===LUF.m)&&(!LUF.lv||l.lv<=S.lv||S.qty[l.id])&&(!LUF.own||S.qty[l.id])&&(!LUF.ici||here.some(f=>lureAff(f,l)>=.9))).sort((x,y)=>LUF.tri*(x.price-y.price));
  return `<div class="luf"><div class="row" role="group" aria-label="Type de leurre">${ch('m','','Tous')}${Object.entries(MODE).map(([k,t])=>ch('m',k,t)).join('')}</div><div class="row" role="group" aria-label="Filtres">${tg('lv','À mon niveau')}${tg('own','Possédés')}${tg('ici','Bons pour ce lieu')}<button data-act="luf" data-sub="tri" data-id="${-LUF.tri}">Prix ${LUF.tri>0?'croissant':'décroissant'}</button></div><p role="status">${a.length} leurre${a.length>1?'s':''} sur ${LURES.length}</p></div><style>.luf{display:grid;gap:8px;margin:0 0 14px}.luf .row{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start}.luf p{margin:0}</style>`+(a.length?`<div class="grid">${a.map(l=>{
    const q=S.qty[l.id],eq=S.lure===l.id,has=l.id==='ver'||q>0,carried=isCarried(l.id);
    const v=l.v?(l.v[0]?`Vitesse ${nf(l.v[0],1)} à ${nf(l.v[1],1)} m/s`:`Presque immobile`):'',wp=activePlomb(),wr=l.m==='leurre'&&wp?(+wp.lest.run||0):0;
    const at=here.map(f=>[f,lureAff(f,l)]).filter(x=>x[1]>=.5).sort((x,y)=>y[1]-x[1]),kn=at.filter(x=>S.log[x[0].id]),un=at.length-kn.length;
    const ici=at.length?'Ici : '+[kn.slice(0,4).map(x=>x[0].n.toLowerCase()).join(', '),kn.length>4?`${kn.length-4} autres connues`:'',un?`${un} espèce${un>1?'s':''} inconnue${un>1?'s':''}`:''].filter(Boolean).join(', '):'Rien à prendre ici avec ça';
    return card(l,'lure',[MODE[l.m],v,l.run?`Nage vers ${nf(l.run+(wr||0),l.run%1||wr%1?1:0)} m${wr?` (plomb +${nf(wr,1)} m)`:''}`:'',l.stop?'Aime les pauses':'',l.id==='ver'?'Illimité':q?`En stock : ${q}`:'',has&&l.id!=='ver'?(carried?'Dans la boîte':'Au coffre'):'',ici],{eq,price:cost(l)+(l.q?` <small style="font:600 15px Barlow,sans-serif">les ${l.q}</small>`:''),b:(has?favBtn(l.id):'')+(l.price?buyBtn(l,'lure',has?'Racheter':'Acheter'):'')+(has?btn('uselure',l.id,eq?'Équipé':carried?'Équiper':'Au coffre',0,eq||!carried):'')});
  }).join('')}</div>`:'<p>Aucun leurre avec ces filtres. Enlèves-en un.</p>');
}
// grille d'achat d'équipement, réutilisable par les autres marchands
const shGrid=l=>`<div class="grid">${l.map(e=>{const own=S.own[e.id]&&!e.q,eq=own&&extraEq(e),gr=!!(e.lest||e.rodCap||e.tackleCap||e.leader||e.hook||e.net||e.keep);return card(e,'extra',extraStats(e),{eq,price:own?(gr?(e.lest||e.rodCap||e.tackleCap||e.leader||e.hook?(eq?'Équipé':'Acheté'):e.net?(eq?'En main':'En réserve'):'En place'):'Acheté'):cost(e),b:own?(gr?extraBtns(e):btn('x',e.id,'En ta possession',0,1)):buyBtn(e)})}).join('')}</div>`;
function vShop(){
  const LINE={permits:"« Pas de permis, pas de poisson. Le garde passe souvent, pis il est pas jasant. »",inv:"« Tu veux faire de la place ? Je te reprends ton stock à moitié prix, pas une cenne de plus. »",lures:"« Regarde bien le mode d'emploi. Un bon leurre à la mauvaise profondeur, ça pogne rien. »",rods:"« La canne, c'est la force. Mais la ligne la plus faible des deux casse en premier. »",reels:"« Le frein, c'est ce qui te sauve quand le poisson part en fou. »",lines:"« Prends une ligne au moins aussi forte que ta canne, sinon tu gaspilles. »",boats:"« Avec une embarcation, t'as accès à l'eau creuse. C'est là que les gros sont. »",vehicles:"« Fais le tour du lac par les sentiers. Mets ton casque, pis ralentis dans les courbes. »",extras:"« Commence par une glacière. Tu vas me remercier au marché. »"};
  let h=ppTalk('josee','Josée, à la caisse',LINE[shopTab]);
  if(shopTab==='inv')return h+vInv();
  if(shopTab==='permits')return h+`<style>.pmt .pic{display:grid;grid-template-columns:1fr 1fr;align-content:center;gap:4px 8px;padding:10px 14px}.pmt .pic img{width:100%;height:auto;max-height:54px}.pmt .pic img:only-child{grid-column:1/3;max-height:104px}</style><div class="grid pmt">${[...PERMITS].sort((a,b)=>(a.all?1:0)-(b.all?1:0)||a.lv-b.lv||a.price-b.price).map(p=>{const o=S.own[p.id]||S.own.pall,sp=p.all?['marlin','saumon','thon','maski']:p.sp,pls=p.all?[]:Object.keys(PLACES).filter(k=>p.sp.some(q=>F[q].pl.includes(k)));
    return `<article class="it${o?' eq':''}"><div class="pic">${sp.slice(0,4).map(k=>fimg(k)).join('')}</div><div class="tx"><h3>${p.n}</h3><p>${p.d}</p>${st([p.all?FISH.length+' espèces':(sp.length>8?sp.slice(0,7).map(k=>F[k].n).join(', ')+' et '+(sp.length-7)+' autres':sp.map(k=>F[k].n).join(', '))])}${pls.length?`<p style="flex:0">${pls.map(k=>PLACES[k].n).join(', ')}</p>`:''}<div class="buy"><b>${o?'En règle':cost(p)}</b><div class="row">${o?'':buyBtn(p)}</div></div></div></article>`}).join('')}</div>`;
  const g=gear(),grid=a=>`<div class="grid">${a.join('')}</div>`;
  if(shopTab==='lures')h+=lureGrid();
  const own=(a,kind,slot,stats)=>grid(a.filter(o=>/*VQ:cannes*/!o.secret||S.own[o.id]).map(o=>{const eq=S[slot]===o.id;return card(o,kind,stats(o),{eq,price:S.own[o.id]?(slot==='rod'&&S.own[o.id]>1?S.own[o.id]+' cannes':'Acheté'):cost(o),b:S.own[o.id]?btn('eq',o.id,eq?'Équipé':'Équiper',!eq,eq)+(slot==='rod'/*VQ:double*/&&!o.secret?buyBtn(o,'buy',S.own[o.id]<9?`Une autre (${fmt(o.price)})`:'Maximum'):''):buyBtn(o)})}));
  if(shopTab==='rods')h+=own(RODS,'rod','rod',o=>[rodLabel(o),`Résistance ${nf(o.kg,o.kg%1?1:0)} kg`,`Lancer ${o.cast} m`,o.bo?(o.bo[0]==='*'?'Favorise tous les leurres':'Favorise : '+o.bo.map(b=>L[b].n.toLowerCase()).join(', ')):'']);
  if(shopTab==='reels')h+=own(REELS,'reel','reel',o=>[`Frein max. ${nf(o.kg,o.kg%1?1:0)} kg`,`Vitesse ${nf(o.sp,1)} m/s`]);
  if(shopTab==='lines')h+=own(LINES,'line','line',o=>[lineMat(o).name,`Casse à ${nf(o.kg,o.kg%1?1:0)} kg`,`${o.len} m`,o.vis>1.05?'Presque invisible':o.vis<.97?'Un peu visible':'Discrétion normale']);
  if(shopTab==='boats')for(const [k,t] of [['Kayaks','Kayaks'],['Petits','Petits bateaux'],['Gros','Gros bateaux']]){
    h+=`<h3 class="sec">${t}</h3>`+grid(BOATS.filter(b=>b.cat===k).map(b=>{
      const o=S.own[b.id],eq=S.boat===b.id,no=b.big&&!PLACES[S.place].big;
      return card(b,'boat',[`${nf(b.sp*3.6)} km/h`,`Cale ${nf(b.cap)} kg`,`Tirant d'eau ${nf(b.dr,1)} m`,b.big?'Grands plans d\'eau seulement':''],{eq,price:o?'Acheté':cost(b),b:o?btn('launch',b.id,eq?"À l'eau":no?'Trop gros pour ici':"Mettre à l'eau",!eq&&!no,eq||no):buyBtn(b)});
    }));
  }
  if(shopTab==='vehicles')h+=grid(VEHICLES.map(v=>{const o=S.own[v.id];return card(v,'veh',[`${nf(v.sp*3.6)} km/h`,v.cap?`Porte ${nf(v.cap)} kg`:'',v.mot?'À moteur':'Silencieux'],{eq:S.riding===v.id,price:o?'Acheté':cost(v),b:o?btn('ride',v.id,'Conduire',1):buyBtn(v)})}));
  if(shopTab==='extras'){h+=`<div class="row seg" style="margin-bottom:14px;flex-wrap:wrap" role="group" aria-label="Catégories">${[[undefined,'Pêche'],...SHG.slice(1)].map(([k,t])=>`<button data-act="shx" data-id="${k||''}" class="${(k||'')===shXt?'on':''}" aria-pressed="${(k||'')===shXt}">${t}</button>`).join('')}</div>`}
  if(shopTab==='extras')for(const[k,t]of SHG){if((k||'')!==shXt)continue;const l=EXTRAS.filter(e=>e.g===k&&(!e.by||e.by==='josee'));if(l.length)h+=`<h3 class="sec">${t}</h3>`+shGrid(l)}
  return h;
}

function makeOrders(){
  if(S.oday===gameDay()&&S.orders.length)return;
  const pool=FISH.filter(f=>hasP(f.id)&&f.pl.some(p=>PLACES[p].lv<=S.lv)&&f.x<=60+S.lv*90),o=[];
  while(o.length<3&&pool.length){
    const f=pool.splice(Math.floor(Math.random()*pool.length),1)[0],big=f.w[1]>20;
    const n=big?1:1+Math.floor(Math.random()*3),raw=f.w[0]+(f.w[1]-f.w[0])*(.04+Math.random()*.2);
    const min=raw<1?Math.round(raw*20)/20:Math.round(raw*2)/2;const op=f.pl.filter(p=>PLACES[p].lv<=S.lv).sort((a,b)=>PLACES[a].lv-PLACES[b].lv)[0];
    o.push({sp:f.id,min,n,pay:Math.max(15,Math.round((min*1.25*f.p*ECO*1.8+1.4*prime({sp:f.id,w:min,o:op}))*n/5)*5),xp:Math.round(f.x*n*.8),done:0});
  }
  S.orders=o;S.oday=gameDay();save();
}
// Les plus petits poissons admissibles d'abord : on garde les gros pour les vendre au poids.
const fits=o=>S.cooler.filter(f=>!f.ill&&f.sp===o.sp&&f.w>=o.min).sort((a,b)=>fishVal(a)-fishVal(b)).slice(0,o.n);
const trend=sp=>{const p=Math.round((demand(gameDay(),sp)-1)*100);return `<span class="${p>=0?'up':'dn'}">${p>=0?'+':'−'}${Math.abs(p)} %</span>`};
function vMarket(){
  makeOrders();
  const n=S.cooler.filter(f=>!f.ill).length,nIll=S.cooler.length-n,cap=`<div class="pp-cap"><span>Glacière : ${n} poisson${n>1?'s':''}, ${nf(coolerKg(),1)} kg sur ${nf(coolerCap())} kg</span><div><i style="width:${Math.min(100,coolerKg()/coolerCap()*100)}%"></i></div></div>`;
  const hero=(say,b,ice)=>{const u=npcImg('marcel');return `<div class="pp-shop"><div class="pp-aw"></div><div class="pp-in">${u?`<img src="${u}" alt="Sylvain, le poissonnier">`:'<i></i>'}<div class="pp-r"><div class="pp-say"><b>Sylvain, poissonnier</b>${say}</div>${cap}${b}</div></div><div class="pp-ice">${ice}</div></div>`};
  const sorted=S.cooler.map((f,i)=>({f,i,v:fishVal(f)})).filter(q=>!q.f.ill).sort((a,b)=>b.v-a.v),ice=n?sorted.slice(0,9).map(q=>fimg(q.f.sp)).join(''):"<p>L'étal attend tes prises.</p>";
  if(!G.nearQuay())return hero("« Crie pas, je t'entends pas d'ici. Rapporte-moi ça au quai, on va jaser prix. »",btn('quay','','Rentrer au quai',1),ice);
  const tot=sorted.reduce((a,q)=>a+q.v,0);
  const say=n?pick(["« Ouin, c'est du beau poisson ça. Mets-le sur la balance. »","« Si t'en as d'autres de même, gêne-toi pas. »","« Y'est frais, au moins ? Je te niaise, je le vois ben. »","« T'as pas chômé à matin, toi. »"]):pick(["« La glacière est vide ? Ça arrive aux meilleurs. Moi, j'attends. »","« Reviens me voir quand ça sentira le poisson. »","« Pas de poisson, pas d'argent. C'est de même. »"]);
  let h=hero(say,n?btn('sellall','',`Tout vendre pour ${fmt(tot)}`,1):'',ice);
  if(nIll)h+=`<div class="tot"><span>${nIll>1?nIll+' poissons pris':'Un poisson pris'} sans permis. Sylvain n'y touche pas. Il paraît qu'un gars en achète, à la noirceur, loin des quais.</span></div>`;
  if(n){h+=`<h3 class="sec">Dans ta glacière</h3><div class="pp-fish">${sorted.slice(0,60).map(({f,i,v})=>`<article class="pp-f"><div class="p">${fimg(f.sp)}${f.ou&&OUTF[f.ou]?`<span>${OUTF[f.ou].n}</span>`:isTrophy(f.sp,f.w)?'<span>Trophée</span>':''}</div><div class="t"><h4>${F[f.sp].n}</h4><span>${kg(f.w)}, ${f.cm} cm</span><div class="b"><b>${fmt(v)}</b>${btn('sell',i,'Vendre')}</div></div></article>`).join('')}</div>`;if(n>60)h+=`<p style="margin-top:10px">Et ${n-60} autres, de moindre valeur, compris dans « Tout vendre ».</p>`}
  h+=`<h3 class="sec">Commandes du jour</h3><div class="pp-ord">${S.orders.map((o,i)=>{const k=fits(o).length,ok=!o.done&&k>=o.n;return `<article class="pp-o${ok||o.done?' ok':''}"><h4>${o.n>1?o.n+' × ':''}${F[o.sp].n}</h4>${fimg(o.sp)}<p>${kg(o.min)} ou plus${o.n>1?' chacun':''}, ${o.xp} XP</p><div class="k" role="img" aria-label="${o.done?o.n:k} sur ${o.n}">${Array.from({length:o.n},(_,q)=>`<i class="${o.done||q<k?'y':''}"></i>`).join('')}</div><div class="b"><b>${fmt(o.pay)}</b>${btn('deliver',i,o.done?'Livrée':'Livrer',ok,!ok)}</div></article>`}).join('')}</div>`;
  h+=`<h3 class="sec">Cours du jour</h3><div class="pp-crs">${FISH.filter(f=>f.pl.some(p=>PLACES[p].lv<=S.lv)).sort((a,b)=>demand(gameDay(),b.id)-demand(gameDay(),a.id)).map(f=>{const p=Math.round((demand(gameDay(),f.id)-1)*100),up=p>=0;return `<div class="pp-c">${fimg(f.id)}<b>${f.n}</b><strong>${nf(f.p*demand(gameDay(),f.id),2)}\u00a0$/kg</strong><em class="${up?'up':'dn'}"><svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="${up?'M6 1l5 9H1z':'M6 11L1 2h10z'}"/></svg>${up?'+':'−'}${Math.abs(p)}\u00a0%</em></div>`}).join('')}</div>`;
  return h;
}
const fimg=(sp,c='')=>{let s='';try{s=fishImg(sp)}catch(e){}return img(s,'',c)||'<i></i>'};

const mapC={},mapI={};
// Image du lieu, 1800 m de côté, nord en haut
const wSize=id=>PLACES[id]&&PLACES[id].size||900; // demi-côté du monde, en mètres
function mapCanvas(id){
  if(mapC[id])return mapC[id];
  const D=wSize(id)*2,N=Math.min(720,Math.max(300,Math.round(300*wSize(id)/900))),P=PLACES[id],c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),old=W.place,here=old===id;
  const sample=here&&w_HH?(xx,zz)=>w_gh(xx,zz):(xx,zz)=>height(xx,zz);
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),sh=hex(P.shal),dp=hex(P.deep),lf=hex(P.leaf[0]);W.place=id;
  const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=sample((i/N-.5)*D,(j/N-.5)*D);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,v=H[k],l=.86+Math.max(-.35,Math.min(.35,(v-(H[k-1]??v)+v-(H[k-N]??v))*.06));let q;
    /*GL:blanc*/if(P.ice&&v<0)q=here&&w_ice&&!(w_ice.at((i/N-.5)*D,(j/N-.5)*D)>0)?[38,84,112]:[196-Math.min(26,-v*1.1),222-Math.min(18,-v*.8),236-Math.min(10,-v*.4)];else if(v<0){const e=1-Math.exp(v/P.D*2.4);q=sh.map((a,n)=>a+(dp[n]-a)*e)}else if(v<.6&&!P.ice)q=[214,200,156];else{q=lf.map(a=>Math.min(255,(a+(190-a)*Math.min(.7,v/90))*l));if(here&&trail((i/N-.5)*D,(j/N-.5)*D)>.08)q=[205,178,128]}
    im.data.set([...q,255],k*4)}
  W.place=old;
  // un étang caché reste invisible tant qu'on ne l'a pas trouvé
  x.putImageData(im,0,0);if(here&&W.ponds){const l=exS().d[id]||[],k=N/D;for(const p of W.ponds)if(!exDisc.some(d=>d.k==='etang'&&d.n===p.n&&l.includes(d.id))){const a=(p.x+D/2)*k,b=(p.z+D/2)*k,R=(p.r+16)*k,g=x.createRadialGradient(a,b,R*.75,a,b,R*1.25);g.addColorStop(0,'rgb('+lf.map(v=>v*.9|0)+')');g.addColorStop(1,'rgba('+lf.map(v=>v*.9|0)+',0)');x.fillStyle=g;x.beginPath();x.arc(a,b,R*1.25,0,7);x.fill()}}
  mapC[id]=c;return c;
}
function mapImg(id){if(mapI[id])return mapI[id];const src=mapCanvas(id),c=document.createElement('canvas');c.width=300;c.height=150;c.getContext('2d').drawImage(src,src.width*20/300,src.height*85/300,src.width*260/300,src.height*130/300,0,0,300,150);return mapI[id]=c.toDataURL()}
let mapZoom=1;
function vForecast(){
  const oh=S.hour,oy=FS.y,on=FS.need,a=[];
  try{if(FS.st!=='water'&&FS.st!=='fight')FS.y=-2;for(let i=0;i<12;i++){S.hour=(oh+i)%24;a.push({h:S.hour,v:Math.min(1.6,odds().sum)})}}finally{S.hour=oh;FS.y=oy;FS.need=on}
  const mx=Math.max(.001,...a.map(o=>o.v)),best=a.reduce((x,y)=>y.v>x.v?y:x,a[0]);
  const bars=a.map((o,i)=>{const pc=Math.max(4,Math.round(o.v/mx*100)),cur=i===0;return `<div class="fb${o===best?' best':''}${cur?' now':''}" title="${hhmm(o.h)} : activité ${pc} %"><i style="height:${pc}%"></i><span>${i%3===0?Math.floor(o.h)+' h':''}</span></div>`}).join('');
  return `<style>.fc{margin:0 0 24px}.fbars{display:grid;grid-template-columns:repeat(12,1fr);gap:5px;align-items:end;height:108px}.fb{height:100%;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:4px}.fb i{display:block;width:100%;min-height:4px;border-radius:4px 4px 0 0;background:#4d8c9e}.fb.best i{background:#ffd23f}.fb.now i{outline:2px solid #fff}.fb span{font-size:11px;height:14px;color:var(--mute)}</style><div class="fc"><h3 class="sec">Prévisions de morsure</h3><p>Avec ton montage actuel, à ta profondeur. Meilleure heure : <b>${hhmm(best.h)}</b>. La barre jaune indique le pic d'activité ; la barre soulignée est l'heure actuelle.</p><div class="fbars">${bars}</div></div>`;
}
function vMap(){
  delete mapC[S.place];const P=PLACES[S.place],Z=mapZoom?2:1,WD=wSize(S.place)*2,pc=v=>(v*Z/WD+.5)*100,near=nearDock(pl.x,pl.z,60);
  return `<style>#big{position:relative;width:100%;max-width:620px;aspect-ratio:1;background-size:cover;border-radius:12px;overflow:hidden}#big>*{position:absolute;transform:translate(-50%,-50%)}#big button{min-height:30px;padding:3px 9px;font-size:14px;background:#fff;box-shadow:0 1px 5px #0007;white-space:nowrap}#big button.on{background:var(--red);color:#fff;opacity:1}#big .f{border:2px dashed #ffd23f;border-radius:50%}#big .t{color:#fff;font:700 15px/1 var(--head);text-shadow:0 1px 3px #000,0 0 6px #000a;text-align:center;width:96px}#big .me{width:16px;height:16px;border-radius:50%;background:#ffd23f;border:3px solid #0b2f36}.mw{display:grid;grid-template-columns:minmax(0,620px) minmax(0,1fr);gap:22px;margin-bottom:26px}.mw p{margin:6px 0 12px}@media(max-width:820px){.mw{grid-template-columns:minmax(0,1fr)}}</style>
  <div class="mw"><div><div class="row seg" style="margin-bottom:10px">${btn('mapz',1,'Près du centre',0)}${btn('mapz',0,'Toute la carte',0)}</div><div id="big" style="background-image:url(${mapCanvas(S.place).toDataURL()});background-size:${Z*100}%;background-position:center">${W.spots.map(s=>`<div class="f" style="left:${pc(s.x)}%;top:${pc(s.z)}%;width:${s.r*Z*200/WD}%;height:${s.r*Z*200/WD}%"></div><div class="t" style="left:${pc(s.x)}%;top:${pc(s.z)}%">${s.n}</div>`).join('')}${[...EX.mapMarks(),...MODS.flatMap(m=>m.marks?modTry(m,'marks',[])||[]:[])].map(m=>m.t==='zone'?`<div class="f" style="left:${pc(m.x)}%;top:${pc(m.z)}%;width:${m.r*Z*200/WD}%;height:${m.r*Z*200/WD}%;border-color:${esc5(String(m.c))}"></div>`:`<div title="${esc5(String(m.n||''))}" style="left:${pc(m.x)}%;top:${pc(m.z)}%;width:12px;height:12px;border-radius:50%;border:2px solid #0b2f36;background:${esc5(String(m.c))}"></div>`).join('')}<div class="me" style="left:${pc(pl.x)}%;top:${pc(pl.z)}%"></div>${W.docks.map(d=>`<button data-act="dock" data-id="${d.i}" class="${near===d?'on':''}" style="left:${Math.min(84,Math.max(16,pc(d.x-d.dx*48)))}%;top:${Math.min(95,Math.max(5,pc(d.z-d.dz*48)))}%">${d.n}</button>`).join('')}</div></div>
  <div><h3 class="sec">${P.n}</h3><p>${P.d}</p><p>${/*GL:carte*/glWx()}, ${wmTemp()} °C, ${hhmm(S.hour)}. Chaque carte a son heure et sa météo. Avec des amis, la moitié de la carte doit vouloir dormir pour passer la nuit. L'aube et le soir sont souvent les meilleurs moments.</p><p>Touche un quai pour t'y rendre. Les cercles jaunes sont des fosses : certaines espèces y mordent beaucoup plus.</p>${W.spots.map(s=>`<p><b>${s.n}</b><br>${s.sp.map(k=>S.log[k]?F[k].n:'Espèce à découvrir').join(', ')}</p>`).join('')}<div class="row">${btn('sleep','',"Dormir jusqu'à 6 h",1)}</div></div></div>
  ${vForecast()}<h3 class="sec">Voyager</h3><div class="grid">${Object.entries(PLACES).map(([id,p])=>{
    const here=S.place===id,fs=FISH.filter(f=>f.pl.includes(id)),sp=fs.length+' espèces, dont '+fs.filter(f=>S.log[f.id]).length+' au carnet',mp=[...new Set(fs.filter(f=>!hasP(f.id)).map(f=>P_OF[f.id].n))];
    const b=here?btn('x',id,'Tu es ici',0,1):p.lock&&!S.own[p.lock]?btn('x',id,'Accès inconnu',0,1):S.lv<p.lv?btn('x',id,'Niveau '+p.lv,0,1):S.money<travCost(id)?btn('x',id,'Il manque '+fmt(travCost(id)-S.money),0,1):btn('travel',id,'Voyager',1);
    return `<article class="it${here?' eq':''}"><div class="pic" style="overflow:hidden"><img src="${mapImg(id)}" alt="" style="width:100%;height:138px;max-width:none;max-height:none;object-fit:cover"></div><div class="tx"><h3>${p.n}</h3><p>${p.d}</p><p>${sp}.</p>${st([`${p.docks.length} quais`,`Jusqu'à ${p.D} m de creux`,p.big?'Gros bateaux permis':'Petites embarcations'])}${mp.length?`<p style="flex:0"><b>Permis manquants :</b> ${mp.join(', ')}</p>`:''}<div class="buy"><b>${travCost(id)?fmt(travCost(id)):'Gratuit'}</b>${p.cost&&!(S.vus&&S.vus[id])?'<small style="flex:1">Première visite. Ensuite, '+fmt(Math.round(p.cost*.05))+'.</small>':''}${b}</div></div></article>`}).join('')}</div>`;
}
const WHEN={aube:"À l'aube et au crépuscule",jour:'Le jour',nuit:'La nuit',tous:'À toute heure'};
/* ---------- carnet : toutes les cartes sont dans la page, les filtres les cachent, les images se dessinent en approchant ---------- */
const lgF={pl:'',et:'tous',ta:'toutes',tri:'carte',q:''},lgN=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const LG={et:[['tous','Tous'],['pris','Attrapés'],['non','À découvrir'],['permis','Permis manquant']],ta:[['toutes','Toutes'],['p','Moins de 2 kg'],['m','2 à 20 kg'],['g','20 à 100 kg'],['x','Plus de 100 kg']],tri:[['carte','Carte'],['nom','Nom'],['record','Record'],['rare','Rareté'],['poids','Taille']]};
const lgT=f=>f.w[1]<2?'p':f.w[1]<=20?'m':f.w[1]<=100?'g':'x',lgPl=f=>f.pl.filter(p=>PLACES[p]);
const LGCSS=`<style>#lglist .it{content-visibility:auto;contain-intrinsic-size:auto 330px}#lglist .it[hidden]{display:none}#lglist .bi{color:var(--ink);background:var(--mist);border-radius:6px;padding:8px 10px;flex:0}
.lgm{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px;margin-bottom:16px}.lgm button{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 8px;text-align:left;padding:9px 11px;background:var(--mist);color:var(--ink);font-size:16px;line-height:1.15}.lgm button.on{background:var(--ink);color:#fff}.lgm i{grid-column:1/-1;height:6px;border-radius:3px;background:#0b2f3626;overflow:hidden}.lgm .on i{background:#ffffff40}.lgm i b{display:block;height:100%;background:#0a7050;border-radius:3px}.lgm .on i b{background:#7fe0d0}
.lgf{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;align-items:center;margin-bottom:12px}.lgf>span{font-weight:600}.lgf .row{gap:6px}.lgf .row button{padding:7px 12px;font-size:16px}
#pbody .lgq{max-width:none;margin:0 0 4px}.lgq input{width:100%;font:inherit;padding:9px 11px;border:1px solid var(--line);border-radius:6px;color:var(--ink);background:#fff}
#lgn{font-weight:600;margin:14px 0 10px}@media(max-width:600px){.lgm{grid-template-columns:1fr 1fr}.lgf{grid-template-columns:1fr;gap:5px}.lgf .row{margin-bottom:7px}}</style>`;
let lgO=null,lgQ=[],lgR=0;
function lgCard(f,i){
  const g=S.log[f.id],pl=lgPl(f).map(p=>PLACES[p].n).join(', '),pm=P_OF[f.id];
  const top=g?Object.entries(f.like).filter(e=>L[e[0]]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>L[e[0]].n).join(', '):'';
  return `<article class="it" data-i="${i}"><div class="pic"><img alt="" width="256" height="128" decoding="async" data-f="${f.id}" src="data:image/gif;base64,R0lGODlhAgABAIAAAAAAAP///yH5BAEAAAAALAAAAAACAAEAAAICBAoAOw=="${g?'':' class="unk"'}></div><div class="tx"><h3>${g?f.n:'Espèce inconnue'}</h3>${g?`${st([`Record ${kg(g.max)}`,`${g.cm} cm`,`${nf(g.n)} prise${g.n>1?'s':''}`])}${f.bi?`<p class="bi">${f.bi}</p>`:''}<p>Aime : ${top}. ${WHEN[f.t]||WHEN.tous}, entre ${nf(f.d[0],f.d[0]%1?1:0)} et ${nf(f.d[1],f.d[1]%1?1:0)} m.</p>`:`<p>Attrapes-en un pour découvrir ses habitudes.</p>`}<p>${pl}</p><p style="flex:0">${!pm||hasP(f.id)?'Permis en règle':`Permis requis : ${pm.n}`}</p></div></article>`;
}
function lgPump(){
  lgR=0;const t=performance.now();
  while(lgQ.length&&performance.now()-t<7){const m=lgQ.shift();if(!m.isConnected)continue;try{const u=fishImg(m.dataset.f);if(u)m.src=u}catch(e){}}
  if(lgQ.length)lgR=requestAnimationFrame(lgPump);
}
function lgApply(first){
  const box=$('lglist');if(!box)return;
  const q=lgN(lgF.q),els=[...box.children],P=Object.keys(PLACES),rk=f=>{const i=P.findIndex(p=>f.pl.includes(p));return i<0?99:i};let n=0;
  for(const e of els){const f=FISH[e.dataset.i],g=S.log[f.id];
    const ok=(!lgF.pl||f.pl.includes(lgF.pl))&&(lgF.et==='tous'||(lgF.et==='pris'?!!g:lgF.et==='non'?!g:!!P_OF[f.id]&&!hasP(f.id)))&&(lgF.ta==='toutes'||lgT(f)===lgF.ta)&&(!q||!!g&&lgN(f.n).includes(q));
    e.hidden=!ok;if(ok)n++}
  if(!first||lgF.tri!=='carte'||box.dataset.tri){
    const k={carte:(a,b)=>rk(a)-rk(b),nom:(a,b)=>!S.log[a.id]-!S.log[b.id]||(S.log[a.id]?a.n.localeCompare(b.n,'fr'):0),record:(a,b)=>(S.log[b.id]?.max||0)-(S.log[a.id]?.max||0),rare:(a,b)=>a.r-b.r,poids:(a,b)=>b.w[1]-a.w[1]}[lgF.tri];
    if(box.dataset.tri!==lgF.tri){box.append(...els.sort((x,y)=>k(FISH[x.dataset.i],FISH[y.dataset.i])||x.dataset.i-y.dataset.i));box.dataset.tri=lgF.tri}
  }
  for(const b of document.querySelectorAll('[data-lg]')){const on=lgF[b.dataset.lg]===b.dataset.v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  $('lgn').textContent=n?`${n} espèce${n>1?'s':''} affichée${n>1?'s':''}`:q?'Aucune espèce attrapée ne porte ce nom.':'Aucune espèce ne correspond à ces filtres.';
}
function lgInit(){
  const box=$('lglist');if(!box)return;
  if(lgO)lgO.disconnect();lgQ=[];
  lgO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){lgO.unobserve(e.target);const m=e.target.querySelector('img');if(m)lgQ.push(m)}if(lgQ.length&&!lgR)lgR=requestAnimationFrame(lgPump)},{root:$('pbody'),rootMargin:'350px 0px'});
  for(const e of box.children)lgO.observe(e);
  $('lgq').oninput=e=>{lgF.q=e.target.value;lgApply()};$('lgq').onkeydown=e=>e.stopPropagation();
  for(const b of document.querySelectorAll('[data-lg]'))b.onclick=()=>{lgF[b.dataset.lg]=b.dataset.v;sfx('ui');lgApply()};
}
addEventListener('claude:export',e=>{
  if(!$('lglist')||!e.detail||!e.detail.setRows)return;
  e.detail.setRows('#lglist',FISH.map(f=>{const g=S.log[f.id];return{Espèce:g?f.n:'Espèce inconnue',Cartes:lgPl(f).map(p=>PLACES[p].n).join(', '),Prises:g?g.n:0,'Record (kg)':g?g.max:'','Longueur (cm)':g?g.cm:'',Permis:!P_OF[f.id]||hasP(f.id)?'En règle':P_OF[f.id].n}}));
});
function vLog(){
  const got=FISH.filter(f=>S.log[f.id]).length,n=Object.values(S.log).reduce((a,l)=>a+l.n,0),P=Object.keys(PLACES);
  const bar=(id,t,a)=>{const c=a.filter(f=>S.log[f.id]).length;return `<button data-lg="pl" data-v="${id}" aria-pressed="false" aria-label="${t} : ${c} espèces sur ${a.length}"><span>${t}</span><span>${c}/${a.length}</span><i><b style="width:${a.length?c/a.length*100:0}%"></b></i></button>`};
  const seg=(k,t)=>`<span>${t}</span><div class="row seg" role="group" aria-label="${t}">${LG[k].map(([v,l])=>`<button data-lg="${k}" data-v="${v}" aria-pressed="false">${l}</button>`).join('')}</div>`;
  const ix=new Map(FISH.map((f,i)=>[f,i])),rk=new Map(FISH.map(f=>{const i=P.findIndex(p=>f.pl.includes(p));return[f,i<0?99:i]}));
  queueMicrotask(()=>{lgApply(1);lgInit()});
  return `${LGCSS}<div class="tot"><span>${got} espèce${got>1?'s':''} sur ${FISH.length}</span><span>${nf(n)} prise${n>1?'s':''}</span><span>${S.trophies} trophée${S.trophies>1?'s':''}</span></div>
  <div class="lgm" role="group" aria-label="Cartes">${bar('','Toutes les cartes',FISH)}${P.map(p=>bar(p,PLACES[p].n,FISH.filter(f=>f.pl.includes(p)))).join('')}</div>
  <div class="lgf">${seg('et','État')}${seg('ta','Taille')}${seg('tri','Trier par')}</div>
  <label class="lgq" for="lgq">Chercher parmi tes espèces attrapées<input id="lgq" type="search" autocomplete="off" value="${lgF.q.replace(/[&"<]/g,c=>`&#${c.charCodeAt(0)};`)}"></label>
  <p id="lgn" role="status"></p><div class="grid" id="lglist" data-tri="carte">${[...FISH].sort((a,b)=>rk.get(a)-rk.get(b)||ix.get(a)-ix.get(b)).map(f=>lgCard(f,ix.get(f))).join('')}</div>`;
}
const KEYS=()=>[['Souris','Regarder autour (glisser le doigt sur un écran tactile)'],['Échap','Afficher ou cacher le menu, fermer une page'],['Clic gauche maintenu','Charger le lancer, relâcher pour lancer, puis maintenir pour mouliner'],['Clic gauche','Ferrer quand le cercle devient rouge'],['Clic droit','Annuler et ramener la ligne. En combat, deux fois pour lâcher le poisson'],['Molette, + et −','Profondeur du flotteur ; en combat, règle le frein'],['1 à 9','Changer de leurre'],['G et R','Garder ou relâcher ta prise'],['F2','Mode admin, une fois déverrouillé dans Réglages'],['Manette','RT lancer et mouliner, A ferrer, B annuler, sticks bouger et regarder, Y bateau, LB véhicule, X agir'],...BINDS.flatMap(g=>g[1].map(([d,n])=>[esc5(kl(d)),n]))];
const TIPS=[['Tirer et mouliner',"Quand il se repose, recule pour lever la canne, puis mouline. Le poisson avance deux fois plus vite."],['Pêcher en double',"Plante un porte-canne, ajoute des grelots, et pêche avec une autre canne en attendant qu'ils sonnent."],['Pour commencer',"Monte un ver, lance à une vingtaine de mètres et attends que le flotteur cale. Ferre tout de suite. Trois ou quatre perchaudes paient ta première cuillère."],['Leurre et profondeur',"Chaque espèce a ses leurres et sa profondeur. Avec un flotteur, règle la profondeur à la molette. Avec un leurre, laisse-le couler plus longtemps pour pêcher creux. Le carnet se remplit après chaque nouvelle espèce."],['Récupération',"Un leurre immobile pogne peu. Garde une vitesse régulière, sauf pour les leurres qui aiment les pauses : mouline deux secondes, arrête une seconde."],['Combat',"Quand le poisson part, arrête de mouliner et laisse le frein travailler. Quand il se repose, ramène. Si la barre de tension passe au rouge trop longtemps, la ligne casse et tu perds ton leurre."],['Frein',"Garde-le autour des deux tiers de ce que ta ligne supporte. Trop serré, ça casse. Trop lousse, le poisson vide ta bobine."],['Où lancer',"Cherche les quenouilles, les roches et les ronds dans l'eau. Les gros poissons demandent de l'eau creuse, donc une embarcation."],['Lire la sonde du leurre',"Le panneau à droite montre où ton leurre se trouve dans l'eau : sa profondeur, le fond et la distance qui l'en sépare. Quand il gratte le fond, ça attire les poissons de fond."],['Sacs, boîtes, filets et nasses',"Ton sac de cannes limite les cannes sorties (en main, sur les supports et au bateau), et ta boîte de pêche limite les types de leurres emportés : range les autres au coffre et emporte ceux que tu veux utiliser. Une meilleure épuisette sort les poissons plus tôt, et une nasse ajoute de la place de conservation."],['Choisir son montage',"Ouvre Équipement (I) : l'onglet Montage rassemble la canne, le moulinet, la ligne, le leurre, le plomb, le bas de ligne, les hameçons et les accessoires. Tu peux tout changer au même endroit avant de lancer."],['Dents et hameçons',"Le fluorocarbone rend les poissons moins méfiants, mais les carnassiers à dents peuvent le couper : mets un bas de ligne en acier ou en titane pour les brochets, maskis et requins. Les petits hameçons favorisent le fretin, les gros retiennent mieux les spécimens lourds."]];
const ON=[['1','Oui'],['0','Non']],sg=(k,t,o)=>`<div style="margin-bottom:14px"><p style="font-weight:600;margin-bottom:4px">${t}</p><div class="row seg">${o.map(([v,n])=>`<button data-act="opt" data-sub="${k}" data-id="${v}" class="${+v===S.opt[k]?'on':''}" aria-pressed="${+v===S.opt[k]}">${n}</button>`).join('')}</div></div>`;
const pct=v=>Math.round(v*100)+' %';
const rng=(id,t,a,b,st,v)=>`<label for="${id}"><span style="display:flex;justify-content:space-between"><span>${t}</span><output id="${id}v" for="${id}">${pct(v)}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
let musPrev=.35;
/* touches : le jeu raisonne avec les codes d'origine ; canon() traduit la touche choisie par le joueur */
const BINDS=[['Déplacement',[['KeyW','Avancer, accélérer'],['KeyS','Reculer, tirer le poisson'],['KeyA','Aller à gauche'],['KeyD','Aller à droite'],['ShiftLeft','Courir, mouliner vite'],['Space','Sauter, mouliner'],['KeyQ','S\'accroupir, se relever'],['KeyP','Changer de vue']]],
['Pêche et actions',[['KeyF','Ferrer'],['KeyX','Ramener la ligne tout de suite'],['KeyE','Agir, parler, monter'],['KeyV','Changer d\'outil'],['Period','Sortir ou ranger l\'appareil photo'],['KeyO','Poser la canne sur un support'],['KeyB','Embarquer, débarquer'],['KeyT','Véhicule, allure de traîne en bateau'],['KeyN','Animer le leurre (twitch), recharger'],['BracketLeft','Relâcher le frein'],['BracketRight','Serrer le frein'],['KeyL','Demander ou céder la barre'],['Enter','Écrire dans le chat'],['KeyZ','Parler (vocal)'],['KeyK','Phrases rapides']]],
['Menus',[['KeyI','Équipement'],['KeyM','Carte'],['KeyC','Carnet'],['KeyJ','Défis'],['KeyY','Missions'],['KeyG','Classement'],['KeyU','Amis'],['KeyR','Réglages'],['KeyH','Aide']]]];
const BSET=new Set(BINDS.flatMap(g=>g[1].map(b=>b[0]))),bindOf=d=>(S.opt.keys&&S.opt.keys[d])||d;
const canon=c=>{for(const d of BSET)if(bindOf(d)===c)return d;return BSET.has(c)?'':c};
const KN={Space:'Espace',ShiftLeft:'Maj',ShiftRight:'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl droite',AltLeft:'Alt',AltRight:'Alt droite',CapsLock:'Verr. maj',Backquote:'#',BracketLeft:'^',BracketRight:'¸',Semicolon:';',Quote:'`',Backslash:'<',IntlBackslash:'«',Comma:',',Period:'.',Slash:'é',Backspace:'Retour',Delete:'Suppr',Insert:'Inser',Home:'Début',End:'Fin',PageUp:'Page haut',PageDown:'Page bas'};
const kName=c=>KN[c]||(/^Key[A-Z]$/.test(c)?c[3]:/^Numpad/.test(c)?'Pavé '+c.slice(6):/^F\d+$/.test(c)?c:c),kl=d=>kName(bindOf(d));
const bindOk=c=>typeof c==='string'&&/^(Key[A-Z]|Space|Shift(Left|Right)|CapsLock|Backquote|Bracket(Left|Right)|Semicolon|Quote|Backslash|IntlBackslash|Comma|Period|Slash|Backspace|Delete|Insert|Home|End|Page(Up|Down)|Numpad[0-9])$/.test(c);
let bindWait=null,bindMsg='';
function bindKey(e){e.preventDefault();e.stopPropagation();const d=bindWait;
  if(e.code==='Escape'){bindWait=null;bindMsg='';renderPanel(1);return}
  if(!bindOk(e.code)){bindMsg='Cette touche est réservée. Choisis-en une autre, ou Échap pour annuler.';renderPanel(1);return}
  const k={};for(const x of BSET)k[x]=bindOf(x);const o=[...BSET].find(x=>x!==d&&k[x]===e.code);bindMsg='';if(o){k[o]=k[d];bindMsg=kName(e.code)+' était déjà prise : les deux touches ont été échangées.'}k[d]=e.code;
  S.opt.keys={};for(const x of BSET)if(k[x]!==x)S.opt.keys[x]=k[x];bindWait=null;for(const x in key)key[x]=0;navLabels();save();sfx('ui');renderPanel(1);const b=$('pbody').querySelector(`[data-act="bind"][data-id="${d}"]`);b&&b.focus({preventScroll:true})}
const bindClean=o=>{const r={};if(o&&typeof o==='object'){for(const d of BSET)if(bindOk(o[d])&&o[d]!==d)r[d]=o[d];const v=[...BSET].map(d=>r[d]||d);if(new Set(v).size!==v.length)return{}}return r};
const vKeys=()=>`<h3 class="sec">Touches du clavier</h3><style>.kb{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:6px 28px;margin-bottom:16px}.kb div{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid var(--line);padding:3px 0}.kb button{min-width:118px}.kb .w{background:var(--red);color:#fff}</style><p style="margin-bottom:12px">Clique sur une touche, puis appuie sur la nouvelle. Les flèches marchent toujours pour te déplacer.</p>${bindMsg?`<p role="status" style="font-weight:700;margin-bottom:10px">${bindMsg}</p>`:''}${BINDS.map(([t,l])=>`<p style="font-weight:700;margin:4px 0">${t}</p><div class="kb">${l.map(([d,n])=>`<div><span>${n}</span><button data-act="bind" data-id="${d}" class="${bindWait===d?'w':''}" aria-label="${n}, touche ${esc5(kl(d))}">${bindWait===d?'Appuie…':esc5(kl(d))}</button></div>`).join('')}</div>`).join('')}${btn('bindreset','','Remettre les touches par défaut')}`;
const esc5=t=>t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function vSet(){
  return `<h3 class="sec">Son</h3>${rng('omus','Musique',0,1,.02,S.opt.mus)}${rng('ovol','Volume général',0,1,.02,S.opt.vol)}<div class="row" style="margin-bottom:8px">${btn('mute','',S.opt.mus>0?'Couper la musique':'Remettre la musique')}</div>
  <h3 class="sec">Regard</h3>${rng('osens','Sensibilité de la souris et du doigt',.1,2.5,.05,S.opt.sens)}
  <h3 class="sec">Jeu</h3>
  ${sg('day','Vitesse du temps',[['0','Lente'],['1','Normale'],['2','Rapide']])}<p style="margin:-6px 0 14px">Avec des amis, c'est l'heure de l'hôte qui compte.</p>
  ${sg('lb','Unités de poids',[['0','Kilos'],['1','Livres']])}
  <h3 class="sec">Pêche</h3>${sg('sonde','Profil du leurre à l’écran (profondeur et fond)',ON)}${sg('assist','Fenêtre de ferrage plus longue (aide)',ON)}${sg('frein','Frein par défaut',[['0.5','Souple'],['0.78','Normal'],['1','Serré']])}
  <h3 class="sec">Affichage</h3>${rng('ofov','Champ de vision',50,95,1,S.opt.fov).replace(/>[^<]*<\/output>/,'>'+S.opt.fov+'°</output>')}
  <div class="grid" style="margin-bottom:6px">${sg('mk','Repère de ferrage',ON)}${sg('goal','Objectif en cours',ON)}${sg('sway','Balancement de la caméra',ON)}${sg('inv','Inverser le haut et le bas',ON)}${sg('evt','Événements spéciaux',ON)}</div>
  <h3 class="sec">Mini-carte</h3>${sg('mini','Afficher la mini-carte',ON)}${sg('mmp','Position',[['0','En bas à gauche'],['1','En haut à gauche'],['2','En haut à droite'],['3','En bas à droite']])}${sg('mmr','La carte tourne avec toi',ON)}
  ${rng('omms','Taille',100,320,10,S.opt.mms).replace(/>[^<]*<\/output>/,'>'+S.opt.mms+' px</output>')}${rng('ommz','Distance montrée',50,300,10,S.opt.mmz).replace(/>[^<]*<\/output>/,'>'+S.opt.mmz+' m</output>')}
  <p style="font-weight:600;margin-bottom:4px${self.PECHE_SRV?';display:none':''}">Mode admin</p><div class="row" style="margin-bottom:14px${self.PECHE_SRV?';display:none':''}">${adOk()?btn('admon','','Verrouiller le mode admin'):`<input id="adpin" type="password" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="Code à 5 chiffres" aria-label="Code admin à 5 chiffres" style="font:600 16px Barlow,sans-serif;width:170px;min-height:44px;border:1px solid var(--line);border-radius:6px;padding:6px 10px;color:var(--ink);background:#fff">${btn('admon','','Déverrouiller')}`}</div>${adErr?`<p role="status" class="dn" style="margin-bottom:14px">${adErr}</p>`:''}
  <p style="font-weight:600;margin-bottom:4px">Qualité graphique</p><div class="row seg">${['Basse','Moyenne','Haute'].map((t,i)=>`<button data-act="q" data-id="${i}" class="${S.opt.q===i?'on':''}" aria-pressed="${S.opt.q===i}">${t}</button>`).join('')}</div>${vKeys()}`;
}
function vOpt(){
  return `<h3 class="sec">Commandes</h3><p style="margin-bottom:10px">Tu peux changer les touches dans Réglages.</p><div class="keys">${KEYS().map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('')}</div>
  <h3 class="sec">Conseils de Josée</h3><div class="grid">${TIPS.map(t=>`<div><b>${t[0]}</b><p>${t[1]}</p></div>`).join('')}</div>
  ${PAD.view()}<h3 class="sec">Sauvegarde</h3><p>${self.PECHE_SRV?'La partie est gardée dans ton compte, sur le serveur.':"La partie s'enregistre toute seule dans ce navigateur."} Pour la déplacer sur un autre appareil, copie ce code et colle-le là-bas.</p><label for="osave" style="max-width:none;margin:8px 0 0">Code de sauvegarde</label><textarea id="osave" spellcheck="false">${exportSave()}</textarea><div class="row">${btn('copy','','Copier')}${btn('import','','Charger le code collé')}</div><p role="status" style="margin-top:8px;font-weight:600">${ioMsg}</p>
  <h3 class="sec">Nouvelle partie</h3>${ask?`<p style="margin-bottom:8px">Tout sera effacé : argent, équipement, bateaux et carnet.</p><div class="row">${btn('wipe','','Oui, tout effacer',1)}${btn('noask','','Garder ma partie')}</div>`:btn('ask','','Recommencer à zéro')}`;
}

function renderPanel(keep){
  const b=$('pbody'),sc=b.scrollTop,a=document.activeElement,fk=a&&a.dataset&&a.dataset.act?[a.dataset.act,a.dataset.id||'']:null;
  $('ptitle').textContent=TITLES[tab]||'';$('pcash').textContent=fmt(S.money);
  const mt=MODS.filter(m=>m.tab&&(m.id===tab||!m.tab.show||m.tab.show())),mm=mt.find(m=>m.id===tab);if(mm)$('ptitle').textContent=mm.tab.t;
  const main=[...Object.keys(TNAME).filter(k=>(k!=='admin'||adOk())&&(!ATNPC.includes(k)||k===tab)),...mt.map(m=>m.id)].map(k=>`<button data-tab="${k}" class="${k===tab?'on':''}"${k===tab?' aria-current="page"':''}>${TNAME[k]||mt.find(m=>m.id===k).tab.name}</button>`).join('');
  $('tabs').innerHTML=main;
  $('tabs').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'});
  b.innerHTML=(tab==='shop'?`<div class="row seg" style="margin-bottom:18px">${SHOP.map(([k,t])=>`<button data-shop="${k}" class="${k===shopTab?'on':''}" aria-pressed="${k===shopTab}">${t}</button>`).join('')}</div>`:'')+({shop:vShop,market:vMarket,map:()=>/*WE:carte*/weCard()+vMap(),log:vLog,quests:()=>weCard()+QUESTS.view(),missions:()=>EX.view(),casino:()=>CASINO.view(),admin:()=>adView(),amis:()=>CHAT.view(),set:vSet,opt:vOpt,compte:()=>CPT.view(),rang:()=>CPT.boardView(),sac:vSac,...(mm?{[tab]:()=>modTry(mm,'view',[])||''}:{})})[tab]();
  b.scrollTop=keep?sc:0;
  if(keep&&fk){const same=[...b.querySelectorAll('[data-act]')].filter(x=>x.dataset.act===fk[0]&&(x.dataset.id||'')===fk[1]&&!x.disabled)[0];(same||$('pclose')).focus({preventScroll:true})}
}
const ATNPC=['shop','market','casino'],npcOk=t=>t==='casino'?IN.on:!IN.on&&near()===t;
function openPanel(t){
  if(!TITLES[t]&&!MODS.some(m=>m.tab&&m.id===t))t='sac';if(ATNPC.includes(t)&&!npcOk(t)){toast({shop:'La boutique est chez Josée, au quai principal.',market:'Le marché, c\'est chez Sylvain. Va lui parler sur le quai.',casino:'Pour jouer, entre au casino et approche une table.'}[t],2600);return}
if(t==='admin'&&!adOk())t='set';adErr='';
  tab=t;ask=false;ioMsg='';panelOpen=true;
  if(document.pointerLockElement)document.exitPointerLock();
  $('panel').classList.remove('hide');renderPanel();$('pclose').focus({preventScroll:true});sfx('ui');
}
function closePanel(){if(!panelOpen)return;EX.leave();panelOpen=false;bindWait=null;bindMsg='';$('panel').classList.add('hide');$('gl').focus({preventScroll:true});sfx('ui');save()}
function refresh(){hud();hotbar();if(panelOpen)renderPanel(1);save()}
function pay(o){if(S.lv<o.lv||S.money<o.price)return false;S.money-=o.price;sfx('cash');return true}
const slotOf=id=>byId(RODS,id)?'rod':byId(REELS,id)?'reel':byId(LINES,id)?'line':null;
function equip(id){const s=slotOf(id);if(s&&S.own[id]){S[s]=id;G.gearChanged?.()}if(plombOf(id)&&S.own[id]&&!activePlomb()){S.plomb=id;G.gearChanged?.()}if(sacOf(id)&&S.own[id]&&!activeSac()){S.sac=id;G.gearChanged?.()}if(boiteOf(id)&&S.own[id]&&!activeBoite()){S.boite=id;G.gearChanged?.()}if(leaderOf(id)&&S.own[id]&&!activeLeader()){S.leader=id;G.gearChanged?.()}if(hookOf(id)&&S.own[id]&&!activeHook()){S.hamecon=id;G.gearChanged?.()}}
const ACT={
  buy(id){const o=[RODS,REELS,LINES,BOATS,EXTRAS,VEHICLES,PERMITS].map(a=>byId(a,id)).find(Boolean);/*VQ:achat*/if(o&&o.secret)return;if(o&&o.q&&pay(o)){addSup(id,o.q);EV('achat',{id});return}if(o&&byId(RODS,id)&&S.own[id]){if(S.own[id]<9&&pay(o)){S.own[id]++;QUESTS.on('buy',{id})}return}if(o&&!S.own[id]&&pay(o)){S.own[id]=1;EV('achat',{id});QUESTS.on('buy',{id});equip(id);G.gearChanged?.()}},
  eq(id){equip(id);sfx('ui')},
  eqplomb(id){const pl=plombOf(id);if(!pl||!S.own[id])return;S.plomb=S.plomb===id?null:id;sfx('ui');toast(S.plomb?pl.n+' équipé':'Plomb retiré',1200);G.gearChanged?.()},
  eqsac(id){const sg=sacOf(id);if(!sg||!S.own[id])return;const cur=S.sac===id,nxt=cur?2:(+sg.rodCap||2);if(rodsOut()>nxt){toast(`Range ${rodsOut()-nxt} canne${rodsOut()-nxt>1?'s':''} sur un support ou dans le bateau avant de changer de sac.`,3000);return}S.sac=cur?null:id;sfx('ui');toast(S.sac?sg.n+' équipé : '+rodCap()+' cannes':'Sac de base : 2 cannes',1600);G.gearChanged?.()},
  eqleader(id){const ld=leaderOf(id);if(!ld||!S.own[id])return;S.leader=S.leader===id?null:id;sfx('ui');toast(S.leader?ld.n+' installé':'Bas de ligne retiré',1300);G.gearChanged?.()},
  eqhamecon(id){const hk=hookOf(id);if(!hk||!S.own[id])return;S.hamecon=S.hamecon===id?null:id;sfx('ui');toast(S.hamecon?hk.n+' installés':'Hameçon standard',1300);G.gearChanged?.()},
  eqboite(id){const bx=boiteOf(id);if(!bx||!S.own[id])return;const cur=S.boite===id,nxt=cur?6:(+bx.tackleCap||6);if(S.carry.length>nxt){toast(`Range ${S.carry.length-nxt} type${S.carry.length-nxt>1?'s':''} de leurres au coffre avant de changer de boîte.`,3000);return}S.boite=cur?null:id;sfx('ui');toast(S.boite?bx.n+' équipée : '+tackleCap()+' types de leurres':'Boîte de base : 6 types de leurres',1600);G.gearChanged?.()},
  sact(id){sacT=id;sfx('ui')},shx(id){shXt=id;sfx('ui')},
  lure(id){const l=L[id];if(l&&l.price&&pay(l)){S.qty[id]=(S.qty[id]||0)+(l.q||1);if(id!=='ver'&&!S.carry.includes(id)){if(S.carry.length<tackleCap())S.carry.push(id);else toast('Leurre acheté et rangé au coffre : ta boîte est pleine.',2400)}QUESTS.on('buy',{id})}},
  luf(id,t){const k=t.dataset.sub;if(k in LUF)LUF[k]=k==='m'?id:+id;sfx('ui')},
  fav(id){if(!L[id])return;if(S.fav.includes(id))S.fav=S.fav.filter(i=>i!==id);else if(S.fav.length<9)S.fav=[...S.fav,id];else{toast('Ta barre rapide a déjà 9 favoris. Enlève une étoile ailleurs.',2200);return}sfx('ui')},
  uselure(id){sfx('ui');G.selectLure(id)},
  carry(id){const l=L[id];if(!l||id==='ver'||!(S.qty[id]>0))return;if(S.carry.includes(id)){if(S.lure===id){toast('Change de leurre avant de le ranger au coffre.',2200);return}S.carry=S.carry.filter(i=>i!==id);sfx('ui');return}if(S.carry.length>=tackleCap()){toast('Ta boîte est pleine : range un leurre au coffre ou achète une plus grande boîte.',2600);return}S.carry.push(id);sfx('ui')},
  launch(id){closePanel();G.launch(id)},
  ride(id){closePanel();if(S.riding)vehKey();vehKey(id)},
  mapz(i){mapZoom=+i},
  dock(i){G.toQuay(+i)},
  casino(id,t){CASINO.act(t.dataset.sub,id,t);return 1},
  chat(id,t){CHAT.act(t.dataset.sub,id,t);return 1},
  mod(id,t){const m=MODS.find(m=>m.id===t.dataset.mod);if(m&&m.act)modTry(m,'act',[t.dataset.sub,id,t]);return 0},
  missions(id,t){EX.act(t.dataset.sub,id,t);return 1},
  quests(id,t){QUESTS.act(t.dataset.sub,id,t);renderPanel(1);return 1},
  net(id,t){NET.act(t.dataset.sub,id,t);renderPanel(1);return 1},
  sell(i){const f=S.cooler[i];if(f&&!f.ill){EV('vente',{l:[f]});const v=fishVal(f);S.money+=v;S.cooler.splice(i,1);sfx('cash');QUESTS.on('sell',{money:v,n:1})}},
  sellall(){const l=S.cooler.filter(f=>!f.ill),v=l.reduce((a,f)=>a+fishVal(f),0),n=l.length;S.money+=v;S.cooler=S.cooler.filter(f=>f.ill);EV('vente',{l});QUESTS.on('sell',{money:v,n});sfx('cash')},
  deliver(i){const o=S.orders[i],g=o&&fits(o);if(o&&!o.done&&g.length>=o.n){S.cooler=S.cooler.filter(f=>!g.includes(f));S.money+=o.pay;o.done=1;sfx('cash');addXp(o.xp)}},
  quay(){G.toQuay()},
  travel(id){closePanel();G.travel(id)},
  sleep(){closePanel();G.sleep()},
  bind(id){bindWait=BSET.has(id)?id:null;bindMsg=''},
  bindreset(){S.opt.keys={};bindMsg='Touches par défaut remises.';navLabels()},
  sellone(id){const l=L[id];if(!l||!l.price||l.q||!(S.qty[id]>0))return;const v=lureVal(l,1);S.money+=v;invDrop(id,1);invAsk='';invMsg=`${l.n} : revendu pour ${fmt(v)}.`;sfx('cash')},
  sellures(id){const l=L[id],q=S.qty[id];if(!l||!l.price||!(q>0)||!invSure('sellures'+id))return;const v=lureVal(l,q);S.money+=v;invDrop(id,q);invMsg=`${l.n} : tout revendu pour ${fmt(v)}.`;sfx('cash')},
  junk(id){const l=L[id],q=S.qty[id];if(!l||!l.price||!(q>0)||!invSure('junk'+id))return;invDrop(id,q);invMsg=`${l.n} : jeté.`;sfx('plop')},
  sellitem(id){const o=INV.map(g=>byId(g[1],id)).find(Boolean);if(!o||!o.price||!S.own[id]||invBusy(id))return;if(S.sac===id&&rodsOut()>2){invMsg='Range les cannes en trop avant de revendre ton sac.';return}if(S.boite===id&&S.carry.length>6){invMsg='Range des leurres au coffre avant de revendre cette boîte.';return}if(!invSure('sellitem'+id))return;
    if([S.rod,S.reel,S.line].includes(id)&&FS.st!=='idle'&&FS.st!=='catch')recall();if(S.plomb===id)S.plomb=null;if(S.sac===id)S.sac=null;if(S.boite===id)S.boite=null;if(S.leader===id)S.leader=null;if(S.hamecon===id)S.hamecon=null;if(S.own[id]>1)S.own[id]--;else delete S.own[id];const s=slotOf(id);if(s&&S[s]===id&&!S.own[id])S[s]=[...{rod:RODS,reel:REELS,line:LINES}[s]].filter(x=>S.own[x.id]).pop().id;
    if(S.last===id)S.last=null;if(S.lastVeh===id)S.lastVeh=null;G.sold(id);S.money+=itemVal(o);invMsg=`${o.n} : revendu pour ${fmt(itemVal(o))}.`;sfx('cash')},
  compte(id,t){CPT.act(t.dataset.sub,id,t);return 1},
  mute(){if(S.opt.mus>0){musPrev=S.opt.mus;setMusVol(0)}else setMusVol(musPrev)},
  opt(id,t){const k=t.dataset.sub;if(k in OPT0){S.opt[k]=+id;save()}mmStyle()},
  admon(){if(adOk())S.opt.adm=0;else adLogin()},
  adm(id,t){adAct(t.dataset.sub,id);return 1},
  q(i){S.opt.q=+i;if(typeof setQuality==='function')setQuality(+i)},
  copy(){const t=$('osave');t.value=exportSave();t.select();const done=ok=>{ioMsg=ok?'Code copié.':'Copie refusée par le navigateur : le code est sélectionné, fais Ctrl+C.';const p=$('pbody').querySelector('[role=status]');if(p)p.textContent=ioMsg};try{navigator.clipboard.writeText(t.value).then(()=>done(1),()=>done(0))}catch(e){done(0)}return 1},
  import(){const ok=importSave($('osave').value);ioMsg=ok?'Partie chargée.':"Ce code n'est pas valide. Vérifie qu'il est complet.";if(ok)G.reload?.()},
  ask(){ask=true},noask(){ask=false},
  wipe(){newGame();closePanel();G.reload?.()},
  x(){}
};
$('panel').addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t||t.disabled)return;
  bindWait=t.dataset.act==='bind'?bindWait:null;if(t.id==='pclose'){closePanel();wantLock();return}
  if(t.dataset.tab){tab=t.dataset.tab;ask=false;ioMsg='';sfx('ui');renderPanel();$('tabs').querySelector('.on').focus();return}
  if(!/^(sell|junk)/.test(t.dataset.act||'')){invAsk='';invMsg=''}
  if(t.dataset.shop){shopTab=t.dataset.shop;sfx('ui');renderPanel();$('pbody').querySelector('[data-shop].on').focus({preventScroll:true});return}
  const f=ACT[t.dataset.act];if(f&&!f(t.dataset.id,t))refresh();
});
$('panel').addEventListener('keydown',e=>{if(e.target.id==='adpin'&&e.key==='Enter'){e.preventDefault();adLogin();refresh();$('adpin')?.focus()}});
$('panel').addEventListener('input',e=>{
  {const o=$(e.target.id+'v');if(o&&e.target.type==='range')o.textContent=pct(+e.target.value)}
  if(e.target.id==='ofov'){S.opt.fov=+e.target.value;$('ofovv').textContent=e.target.value+'°';save()}
  if(e.target.id==='omms'){S.opt.mms=+e.target.value;$('ommsv').textContent=e.target.value+' px';mmStyle();save()}
  if(e.target.id==='ommz'){S.opt.mmz=+e.target.value;$('ommzv').textContent=e.target.value+' m';mmStyle();save()}
  if(e.target.id==='osens'){S.opt.sens=+e.target.value;save()}
  if(e.target.id==='omus'){S.opt.mus=+e.target.value;setMusVol(+e.target.value);save()}
  if(e.target.id==='ovol'){setVol(+e.target.value);save()}
});

/* ============ FICHE DE PRISE ============ */
function catchCard(f,cb){
  const g=S.log[f.sp],full=coolerKg()+f.w>coolerCap();
  const tags=[!g&&'Première prise',isTrophy(f.sp,f.w)&&'Trophée',g&&f.w>g.max&&'Record personnel',f.ou&&OUTF[f.ou]&&OUTF[f.ou].n,f.ill&&'Pris sans permis : invendable au marché'+(CPT.on?', ne compte pas au classement':''),prime(f)>0&&'Dont '+fmt(prime(f))+' de prime de voyage'].filter(Boolean).join(' · ');
  $('catch').innerHTML=`${tags?`<div class="tag">${tags}</div>`:''}<h2>${F[f.sp].n}</h2><dl><div><dt>Poids</dt><dd>${kg(f.w)}</dd></div><div><dt>Longueur</dt><dd>${f.cm} cm</dd></div><div><dt>Valeur</dt><dd>${fmt(fishVal(f))}</dd></div></dl>${full?`<p style="margin-bottom:12px">Ta glacière est trop pleine : ${nf(coolerKg(),1)} kg sur ${nf(coolerCap())} kg. Passe au marché ou achète-en une plus grosse.</p>`:''}<div class="row"><button class="go" id="ckeep"${full?' disabled':''}>Garder (G)</button><button id="crel">Relâcher, +50 % XP (R)</button></div>`;
  $('catch').classList.remove('hide');
  if(document.pointerLockElement)document.exitPointerLock();
  let done=0;const end=k=>()=>{if(done++)return;$('catch').classList.add('hide');$('gl').focus({preventScroll:true});cb[k]()};
  $('ckeep').onclick=end('keep');$('crel').onclick=end('release');
  $(full?'crel':'ckeep').focus({preventScroll:true});
}
