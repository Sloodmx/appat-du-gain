/* ============ ÉVÉNEMENTS SPÉCIAUX (préfixe we) ============
   Horaire tiré de l'heure UTC et d'une graine : tout le monde voit le même événement, sans serveur.
   Chacun publie sa contribution {s:début,u:jeton,k:points,x:détails} ; le total commun est la somme bornée de ce qui est vu. */
const WE_SLOT=1200,WE_PRE=180,WE_FIN=75;
const weRng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const weBits=m=>{let n=0;for(;m;m&=m-1)n++;return n};
const weLAC=['lac','marais','reservoir','grandslacs','fjord','boreal','estuaire','pacifique','toundra','mediterranee','tropique','savane'];
/* ref : points d'une participation complète ; cap(t) : maximum crédible après t secondes ; but(N) : objectif commun */
const WET={
 monstre:{n:'La Bête remonte',i:'🐉',d:"Un serpent géant tourne au bout du quai. Attrapez les cordes et halez tous ensemble pour l'amener jusqu'ici.",pl:['lac','reservoir','grandslacs','fjord','boreal','estuaire','pacifique','toundra','tropique'],ref:90,base:110,cap:t=>t*2.2+4,u:k=>nf(k)+' m',goal:'mètres de corde'},
 frenesie:{n:'Frénésie au quai',i:'🐟',d:"Un banc énorme est coincé devant le quai et ça mord sans arrêt. Lance entre les bouées et remplissez la balance ensemble.",pl:weLAC,ref:0,base:0,cap:t=>WE.w1*1.2*(t/5+1),u:k=>nf(k,k<100?1:0)+' kg',goal:'kilos'},
 festival:{n:'Festival des lumières',i:'🎆',d:"Kiosques, lampions et feux d'artifice. Gagne des étoiles aux jeux, allume les fusées, et préparez le grand bouquet.",pl:['lac','riviere','reservoir','grandslacs','boreal','estuaire','pacifique','mediterranee','tropique','savane'],ref:45,base:60,cap:t=>t*1.3+6,u:k=>nf(k)+' étoile'+(k>1?'s':''),goal:'étoiles'},
 course:{n:'Course des bouées',i:'🏁',d:"Motomarine prêtée à tout le monde. Chaque porte franchie compte pour l'équipe, et ton meilleur tour est chronométré.",pl:['lac','reservoir','grandslacs','fjord','boreal','estuaire','pacifique','toundra','mediterranee','tropique','savane','gele'],ref:70,base:100,cap:t=>t*.9+4,u:k=>nf(k)+' porte'+(k>1?'s':''),goal:'portes'},
 tresor:{n:'Chasse au trésor',i:'🗝️',d:"Des coffres sont enterrés près du quai. Chaque joueur reçoit un indice différent : mettez-les ensemble, puis creusez.",pl:['lac','reservoir','grandslacs','boreal','estuaire','pacifique','toundra','mediterranee','tropique','savane','gele'],ref:8,base:0,cap:t=>Math.min(34,t/3+4),u:k=>nf(k)+' point'+(k>1?'s':''),goal:'coffres'},
 invasion:{n:'Invasion de crabes verts',i:'🦀',d:"Une espèce envahissante débarque sur la rive. Prends l'épuisette et nettoyez la place avant la prochaine vague.",pl:['lac','marais','reservoir','grandslacs','boreal','estuaire','pacifique','mediterranee','tropique','savane'],ref:35,base:45,cap:t=>t*1.6+5,u:k=>nf(k)+' prise'+(k>1?'s':''),goal:'bêtes'},
 aurore:{n:"Nuit d'aurore",i:'🌌',d:"Le ciel s'allume et des poissons luisent sous l'eau. Lance près des lueurs : chaque prise envoie une lanterne au ciel.",pl:weLAC,ref:5,base:7,cap:t=>t/5+1,u:k=>nf(k)+' lanterne'+(k>1?'s':''),goal:'lanternes'}};
const WEK=Object.keys(WET);
const WE={ev:null,ph:'',j:0,k:0,u:'',x:[],seen:new Map(),N:1,tot:0,but:1,won:0,winT:0,res:[],g:null,site:null,fo:null,foBy:null,mine:0,hid:0,bil:null,done:0,said:'',w1:1,sp:null,hr:null,skew:0,ui:'',foT:0};
const weNow=()=>(Date.now()+WE.skew)/1000;

/* ---------- horaire ---------- */
const wePermC={};
function wePerm(b){if(wePermC[b])return wePermC[b];const mk=q=>{const r=weRng(q*104729+5),a=[...WEK];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},a=mk(b),p=mk(b-1);if(p[p.length-1]===a[0])[a[0],a[1]]=[a[1],a[0]];return wePermC[b]=a}
const weMake=(s,d,ty,pl,seed,f)=>({s,d,ty,pl,seed,f,dk:['festival','tresor','invasion','course'].includes(ty)?0:seed%PLACES[pl].docks.length});
function weSlot(i){const r=weRng(i*7919+13),s=i*WE_SLOT+240+Math.floor(r()*120),n=WEK.length,ty=wePerm(Math.floor(i/n))[((i%n)+n)%n],l=WET[ty].pl.filter(p=>PLACES[p]),pl=l[Math.floor(r()*l.length)];return weMake(s,360+60*Math.floor(r()*3),ty,pl,Math.floor(r()*1e6),0)}
const weEnd=e=>WE.ev&&WE.ev.s===e.s&&WE.winT?Math.min(e.s+e.d,WE.winT):e.s+e.d;
function weCur(t){const f=WE.fo;if(f&&t<weEnd(f)+WE_FIN)return f;const e=weSlot(Math.floor(t/WE_SLOT));return t>=e.s-WE_PRE&&t<weEnd(e)+WE_FIN&&!(WE.foS&&e.s<WE.foS)?e:null}
const wePh=(e,t)=>!e?'':t<e.s?'pre':t<weEnd(e)?'on':'fin';
function weNext(n){const t=weNow(),o=[];for(let i=Math.floor(t/WE_SLOT);o.length<n;i++){const e=weSlot(i);if(e.s>t)o.push(e)}return o}

/* ---------- sauvegarde : dernier événement payé, lieu de retour, contribution en cours ---------- */
function weClean(o){o=o&&typeof o==='object'?o:{};const r={d:Math.min(Math.floor(Date.now()/1000)+600,Math.round(num(o.d,0,0,4e9))),r:null,c:null,n:Math.round(num(o.n,0,0,1e6)),w:Math.round(num(o.w,0,0,1e6))};
  const c=o.c;if(Array.isArray(c)&&Number.isInteger(c[0])&&c[0]>0&&c[0]<4e9&&typeof c[2]==='string'&&/^[a-z0-9]{6}$/.test(c[2])&&Object.hasOwn(WET,c[3]))r.c=[c[0],num(c[1],0,0,1e4),c[2],c[3],Math.round(num(c[4],0,0,1e6))];return r}
// une partie rechargée pendant un événement reprend au lieu d'avant : la carte de l'événement ne reste pas ouverte
function weBack(o,pl){const r=o&&o.we&&o.we.r;return Array.isArray(r)&&typeof r[0]==='string'&&Object.hasOwn(PLACES,r[0])&&o.vus&&o.vus[r[0]]?r[0]:Array.isArray(r)?'lac':pl}
const weS=()=>S.we||(S.we=weClean());
const weOpen=id=>PLACES[id].lv<=S.lv&&(!PLACES[id].lock||!!S.own[PLACES[id].lock])&&!!(S.vus&&S.vus[id]);
const weOn=()=>WE.ph==='on'&&WE.j&&S.place===WE.ev.pl;
const weLic=k=>!!(WE.sp&&k===WE.sp&&weOn()); // permis temporaire, seulement pour le poisson de l'événement

/* ---------- navette ---------- */
function weGo(id,dk){const h=S.hour;recall();stClear();S.boat=null;S.riding=null;G.ride=null;setVeh(null);
  if(S.place!==id){S.dock=0;W.guest=!weOpen(id);S.place=id;bt.g&&W.scene.remove(bt.g);bt.g=null;bt.id=null;worldBuild(id)}toDock(dk);S.hour=h;closePanel();FS.leader=1.5;save()}
let weAsk=0;
function weBusy(){if(FS.st==='fight'||FS.st==='catch')return"Finis d'abord ton combat.";if(IN.on)return'Finis ta partie et sors du casino pour rejoindre.';if(typeof qtT!=='undefined'&&qtT&&!qtT.end&&weAsk<clock){weAsk=clock+5;return'Tu es en plein tournoi. Appuie encore pour le quitter.'}return''}
function weJoin(){const e=WE.ev;if(!e||S.opt.evt===0||WE.ph==='fin'||WE.j||!playing)return;const b=weBusy();if(b){toast(b,2600);return}
  const s=weS(),same=S.place===e.pl;if(!same)s.r=[S.place,S.dock];WE.moi=1;weGo(e.pl,e.dk);if(!WE.g)weBuild();weEnter();if(WE.site&&WE.site.a){const a=WE.site.a;pl.x=a[0];pl.z=a[1];pl.y=(walkHeight(a[0],a[1])??ground(a[0],a[1]))+1.68;pl.yaw=a[2]}
  toast(WET[e.ty].n,2600);sfx('horn');weTool();weUI(1)}
function weEnter(){const e=WE.ev;if(!e||WE.j)return;WE.j=1;const c=weS().c;if(c&&c[0]===e.s&&c[3]===e.ty){WE.u=c[2];WE.k=Math.max(0,Math.min(c[1],WET[e.ty].cap(weNow()-e.s)));WE.rest=c[4]}else{WE.u=Math.random().toString(36).slice(2,8).padEnd(6,'0');WE.k=0;WE.rest=0;weKeep(1)}if(WE.t&&WE.t.back)WE.t.back(WE.rest)}
const weKeep=f=>{const e=WE.ev;if(e&&WE.j){weS().c=[e.s,Math.round(WE.k*10)/10,WE.u,e.ty,WE.t&&WE.t.keep?WE.t.keep():0];if(f||clock-(WE.sv||-99)>12){WE.sv=clock;save()}}};
function weTool(){if(!WE.j||!WE.t)return;const id=WE.t.tool;if(id&&WE.ph==='on'&&TOOL.cur!==id&&FS.st==='idle')TOOL.set(id)}
function weToolOff(){if(TOOL.cur&&/^we_/.test(TOOL.cur)){TOOL.cur=null;modAll('toolChange',null,'we')}weHand(null)}
function weHome(){const s=weS(),r=s.r;s.r=null;WE.j=0;WE.moi=0;weToolOff();if(r&&S.place!==r[0]){weGo(r[0],r[1]);toast('De retour : '+PLACES[r[0]].n,2400)}else if(S.boat&&!S.own[S.boat]||S.riding&&!S.own[S.riding])toDock();save();weUI(1)}
function weQuit(){if(!WE.j)return;const b=FS.st==='fight'||FS.st==='catch'?"Finis d'abord ton combat.":IN.on?'Sors du casino pour repartir.':'';if(b){toast(b,2200);return}if(WE.ph!=='pre')weSettle();WE.hid=WE.ev?WE.ev.s:0;weHome()}

/* ---------- récompense : une seule fois par événement ---------- */
const weBase=()=>80+4*GPV(S.lv);
function weGain(){const e=WE.ev,T=WET[e.ty],p=Math.min(1,WE.k/(WE.ref||T.ref||1)),g=Math.min(1,WE.tot/WE.but),o=Math.min(5,Math.max(0,WE.seenN||0)),m=(.45+.55*g)*(WE.won?1.25:1)*(1+.1*o),f=['frenesie','aurore'].includes(e.ty)?.6:1;
  return{p,g,o,c:Math.round(weBase()*p*m*f/5)*5,x:Math.round((30+5*(20+6*S.lv**1.05))*p*m)}}
function weSettle(){
  const e=WE.ev;if(!e||WE.done===e.s)return;WE.done=e.s;const s=weS();weTally();
  const R=weRank(),me=R.findIndex(q=>q.me)+1,b=WE.bil={ty:e.ty,won:WE.won,tot:WE.tot,but:WE.but,R:R.slice(0,8),me,n:R.length,c:0,x:0,m:''};
  if(!(WE.k>0)){b.m="Tu n'as pas participé cette fois.";return}
  let l=0;if(!self.PECHE_SRV)try{l=+localStorage.getItem('appat-evt')||0;if(l>weNow()+900)l=0}catch(x){}
  if(e.s<s.d+300||e.s<l+300&&l>0){b.m='Récompense déjà reçue pour ce moment.';return}
  const G1=weGain();
  const pay=()=>{
    s.d=e.s;s.c=null;s.n++;if(WE.won)s.w++;try{localStorage.setItem('appat-evt',e.s)}catch(x){}
    b.c=G1.c;b.x=G1.x;S.money+=G1.c;addXp(G1.x);sfx('cash');EV('evenement',{ty:e.ty,won:!!WE.won,rang:me,n:R.length});
    if(R.length>1&&me===1)annonce(`a terminé premier : ${WET[e.ty].n}`);save();hud();if(WE.bil===b)weUI();
  };
  if(self.PECHE_SRV){
    b.m='Récompense en attente de confirmation…';if(WE.bil===b)weUI();
    acReward('evenement',String(e.s),G1.c,G1.x).then(ok=>{
      if(ok){b.m='';pay()}
      else{b.m='Récompense déjà réclamée ou refusée par le serveur.';if(WE.bil===b)weUI()}
    });
  }else pay();
}

/* ---------- contributions ---------- */
const weT=()=>WE.ev?weNow()-WE.ev.s:0;
function weAdd(n){if(!weOn()||!(n>0))return;WE.k=Math.min(WET[WE.ev.ty].cap(weT()),WE.k+n);weKeep();weTally();weUI(1)}
const weRank=()=>{const a=[...WE.seen.values()].filter(q=>q.k>0||q.on).map(q=>({n:q.n,k:q.k,b:q.b}));if(WE.j||WE.k>0)a.push({n:'Toi',k:WE.k,me:1,b:WE.x[1]||0});return a.sort((x,y)=>y.k-x.k)};
function weTally(){const e=WE.ev;if(!e)return;const T=WET[e.ty],t=weT(),cap=Math.max(0,T.cap(t));let n=0;for(const q of WE.seen.values())q.on=0;
  if(t>=0)for(const[id,q]of NET.peers){const d=q.s.xm&&q.s.xm.evenement;if(!d||d.s!==e.s||q.s.p!==e.pl||!d.u||d.u===WE.u)continue;let o=WE.seen.get(d.u);
    if(!o){let c=0;for(const v of WE.seen.values())if(v.id===id)c++;if(c>2||WE.seen.size>=40)continue;WE.seen.set(d.u,o={id,n:'',k:0,b:0,x:[],on:1,t0:t})}
    o.id=id;o.n=q.s.n;o.k=Math.min(cap,Math.max(o.k,d.k));o.on=1;o.x=d.x;o.b=d.x[1]||0;if(WE.t&&WE.t.peer)WE.t.peer(o,d,q)}
  let s=WE.j||WE.k?WE.k:0;for(const q of WE.seen.values()){s+=q.k;if(q.k>0||q.on)n++}
  WE.seenN=[...WE.seen.values()].filter(q=>q.k>0).length;WE.N=Math.max(WE.N,n+(WE.j?1:0),1);WE.but=WE.t&&WE.t.but?WE.t.but(WE.N):Math.round((WE.base||T.base)*WE.N**.9)||1;WE.tot=WE.t&&WE.t.tot?WE.t.tot():s;
  if(!WE.won&&WE.ph==='on'&&WE.tot>=WE.but){WE.won=1;if(WE.j&&playing){sfx('level');toast('Objectif commun atteint ! Bonus de groupe débloqué.',3600)}if(['monstre','tresor'].includes(e.ty))WE.winT=weNow()+(e.ty==='monstre'?7:3);if(WE.t&&WE.t.win)WE.t.win()}}

/* ---------- annonces du mode admin ---------- */
const weOkA=(a,t)=>Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>t-560&&a[0]<t+240&&[360,420,480].includes(a[1])&&Object.hasOwn(WET,a[2])&&WET[a[2]].pl.includes(a[3])&&Object.hasOwn(PLACES,a[3])&&Number.isInteger(a[4])&&a[4]>=0&&a[4]<1e6;
function weHear(){const t=weNow();let here=null;for(const[id,q]of NET.peers){const d=q.s.xm&&q.s.xm.evenement;if(!d||!d.a)continue;
    if(self.PECHE_SRV&&!(q.raw&&q.raw.role==='admin'))continue; // le rôle est écrit par le serveur, jamais par le joueur
    const a=d.a;if(!weOkA(a,t))continue;if(WE.fo&&WE.fo.s===a[0]&&WE.foBy===id)here=1;if(WE.fo||a[0]<=(WE.foS||0))continue;
    if(!self.PECHE_SRV&&(t-WE.foT<600&&WE.foT||WE.ph==='on'&&!WE.ev.f))continue; // sans serveur, rien ne prouve le rôle : rare, et jamais par-dessus l'horaire
    WE.fo=weMake(a[0],a[1],a[2],a[3],a[4],1);WE.foBy=id;WE.foS=a[0];WE.foT=t;WE.miss=0;here=1}
  if(WE.fo&&WE.foBy&&!here&&NET.peers.has(WE.foBy)){if(++WE.miss>8)weStop()}else WE.miss=0;
  if(WE.fo&&t>=weEnd(WE.fo)+WE_FIN){WE.fo=null;WE.foBy=null;WE.mine=0}}
function weStop(){const m=WE.ev&&WE.fo&&WE.ev.s===WE.fo.s;WE.fo=null;WE.foBy=null;WE.mine=0;if(m&&WE.j)weHome()}
function weLance(ty){if(!adOk()||!WET[ty])return;const l=WET[ty].pl.filter(p=>PLACES[p]),sd=Math.floor(Math.random()*1e6);if(WE.j)weHome();WE.fo=weMake(Math.floor(weNow())+15,360,ty,l.includes(S.place)?S.place:l[sd%l.length],sd,1);WE.foBy=null;WE.mine=1;WE.foS=WE.fo.s;WE.hid=0;weClock()}

/* ---------- horloge : tourne aussi quand un panneau est ouvert ---------- */
function weReset(e){if(WE.j&&playing&&WE.ph&&WE.ph!=='pre'&&WE.done!==WE.ev.s)weSettle();weWipe();if(WE.j&&playing)weHome();Object.assign(WE,{ev:e,ph:'',j:0,k:0,u:'',x:[],seen:new Map(),N:1,tot:0,but:1,won:0,winT:0,bil:null,sp:null,w1:1,ref:0,base:0,seenN:0,rest:0})}
function weClock(){try{
  if(typeof W==='undefined'||!W.scene||!W.docks.length)return;if(S.opt.evt===0){if(WE.ev)weReset(null);weUI();return}weHear();const t=weNow(),e=weCur(t);if((WE.ev&&WE.ev.s)!==(e&&e.s)||e&&WE.ev.ty!==e.ty)weReset(e);
  if(!e){weUI();return}
  const p=wePh(e,t);if(!WE.g&&playing&&S.place===e.pl&&p!=='fin')weBuild();
  if(p!==WE.ph){const o=WE.ph;WE.ph=p;const k=e.s+p;if(playing&&WE.said!==k){WE.said=k;
      if(p==='pre'){CHAT.sys(`Événement dans ${Math.max(1,Math.round((e.s-t)/60))} min : ${WET[e.ty].n}, ${PLACES[e.pl].n}. Navette gratuite.`);if(!IN.on&&FS.st!=='fight')sfx('bell')}
      else if(p==='on'){CHAT.sys(`Ça commence : ${WET[e.ty].n}, ${PLACES[e.pl].n} !`);if(WE.j)sfx('horn')}}
    if(p==='on')weTool();if(p==='fin'&&(o==='on'||WE.j))WE.endT=t+1.2}
  weTally();
  if(p==='on'&&!WE.j&&playing&&WE.site&&S.place===e.pl&&!IN.on&&WE.hid!==e.s&&Math.hypot(pl.x-WE.site.x,pl.z-WE.site.z)<WE.site.r+12){weEnter();weTool()} // déjà sur place
  if(p==='fin'&&WE.endT&&t>WE.endT){WE.endT=0;if(WE.j){weSettle();if(WE.t&&WE.t.fin)WE.t.fin();weToolOff();if(S.boat&&!S.own[S.boat]||S.riding&&!S.own[S.riding])toDock(0)}}
  if(p==='fin'&&WE.j&&t>weEnd(e)+WE_FIN-3&&FS.st!=='fight'&&FS.st!=='catch'){if(weS().r&&!weOpen(e.pl)&&!IN.on)weHome();else{weS().r=null;WE.j=0}}
  weUI()}catch(x){if(!WE.err)console.error(WE.err=x)}}
setInterval(weClock,500);
if(self.PECHE_SRV)fetch('/api/moi').then(r=>{const d=Date.parse(r.headers.get('date'));if(d&&Math.abs(d-Date.now())>2500)WE.skew=d-Date.now()}).catch(()=>{});

/* ---------- interface ---------- */
const weBox=document.createElement('aside');weBox.id='we';weBox.className='hide';weBox.setAttribute('aria-label','Événement');document.body.append(weBox);
const weJau=document.createElement('div');weJau.id='weg';weJau.className='hide';document.body.append(weJau);
{const c=document.createElement('style');c.textContent=`#we{position:fixed;z-index:7;top:10px;left:50%;transform:translateX(-50%);width:min(390px,calc(100vw - 520px));min-width:300px;background:#0b2f36e8;color:#fff;border-radius:10px;padding:9px 12px 10px;font:600 14px/1.3 Barlow,system-ui,sans-serif;box-shadow:0 4px 18px #0006;border-top:3px solid #ffd23f}#we.hide,#weg.hide{display:none}
#we .a{display:flex;align-items:baseline;gap:8px}#we .a b{font:700 19px/1.05 var(--head);flex:1;min-width:0}#we .a time{font:700 19px/1 var(--head);color:#ffe27a;font-variant-numeric:tabular-nums}#we p{margin:3px 0 0}#we .b{height:9px;border-radius:5px;background:#ffffff2e;overflow:hidden;margin:7px 0 4px}#we .b i{display:block;height:100%;background:linear-gradient(90deg,#ff9a2e,#ffd23f);border-radius:5px;transition:width .4s}#we .b.ok i{background:#5fe0a0}
#we .s{display:flex;justify-content:space-between;gap:10px}#we .r{display:flex;flex-wrap:wrap;gap:0 12px;color:#cfe8e4;font-size:13px}#we .r b{color:#ffe27a}#we .c{display:flex;gap:7px;margin-top:8px}#we button{min-height:38px;padding:5px 13px;font-size:15px}#we .x{background:#ffffff22;color:#fff}#we ol{margin:6px 0 0;padding:0 0 0 20px}#we ol span{float:right}#we .g{font:700 21px/1.1 var(--head);color:#ffe27a;margin-top:6px}
#weg{position:fixed;z-index:6;left:50%;bottom:142px;transform:translateX(-50%);width:min(340px,calc(100vw - 60px));color:#fff;text-align:center;font:700 20px/1.1 var(--head);text-shadow:0 1px 4px #000;pointer-events:none}#weg div{position:relative;height:16px;border-radius:8px;background:#0b2f36cc;margin-top:6px;overflow:hidden;border:2px solid #fff}#weg i{position:absolute;top:0;bottom:0}#weg .f{left:0}#weg .z{background:#5fe0a0}#weg .m{width:5px;margin-left:-2px;background:#fff;box-shadow:0 0 4px #000}
body.lock #we .kk{display:inline}#we .kk{opacity:.8;font-size:13px}.touch #we .kk{display:none!important}.touch #weg{bottom:372px}
.wecd{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;background:#0b2f36;color:#fff;border-radius:10px;padding:13px 16px;margin-bottom:18px;border-left:5px solid #ffd23f}.wecd>div:first-child{flex:1 1 240px}.wecd b{font:700 23px/1.1 var(--head);display:block}.wecd p{margin:3px 0 0;color:#d6ebe8}
@media(max-width:900px){#we{top:104px;left:auto;right:10px;transform:none;width:min(300px,calc(100vw - 190px));min-width:0;font-size:13px}}@media(max-width:600px){#we{top:92px;left:10px;right:104px;width:auto;padding:7px 10px}#we .c{margin-top:6px}#we .a b,#we .a time{font-size:17px}#we p.d{display:none}.touch.we #mm{top:232px!important}.touch.we #chhud:not(.up){top:372px}.touch #weg{bottom:424px}}`;document.head.append(c)}
weBox.addEventListener('click',e=>{const b=e.target.closest('[data-we]');if(!b)return;b.blur();weAct(b.dataset.we)});
const weMS=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const weB=(a,t,c='')=>`<button data-we="${a}" class="${c}">${t}</button>`;
function weUI(){const e=WE.ev,t=weNow(),show=e&&S.opt.evt!==0&&playing&&!panelOpen&&!(FS.st==='catch')&&(WE.j||WE.hid!==e.s)&&(WE.j||WE.ph!=='fin')&&!(IN.on&&WE.ph==='fin');weBox.classList.toggle('hide',!show);document.body.classList.toggle('we',!!show);if(!show){WE.ui='';return}
  const T=WET[e.ty],where=PLACES[e.pl].n+', '+(PLACES[e.pl].docks[e.dk]||'').replace(/^Q/,'q').replace(/^P/,'p'),kk=touch?'':' <span class="kk">(0)</span>';let h=`<div class="a"><b>${T.n}</b><time>${weMS(WE.ph==='pre'?e.s-t:WE.ph==='on'?e.s+e.d-t:weEnd(e)+WE_FIN-t)}</time></div>`;
  if(!WE.j)h+=`<p>${WE.ph==='pre'?'Commence bientôt':'En cours'} : ${where}</p><div class="c">${weB('join','Rejoindre'+kk,'go')}${weB('hide','Plus tard','x')}</div>`;
  else if(WE.ph==='pre')h+=`<p class="d">${T.d}</p><div class="c">${weB('quit',weS().r?'Repartir':'Quitter','x')}</div>`;
  else if(WE.ph==='on'){const R=weRank();h+=`<div class="b${WE.won?' ok':''}" role="img" aria-label="Objectif commun"><i style="width:${Math.min(100,WE.tot/WE.but*100).toFixed(1)}%"></i></div><div class="s"><span>${nf(Math.min(WE.tot,99999),e.ty==='frenesie'?1:0)} / ${nf(WE.but,e.ty==='frenesie'?1:0)} ${T.goal}</span><span>Toi : ${T.u(WE.k)}</span></div>${WE.t&&WE.t.txt?`<p>${WE.t.txt()}</p>`:''}${R.length>1?`<div class="r">${R.slice(0,4).map((q,i)=>`<span>${i+1}. ${q.me?'<b>Toi</b>':ntEsc(q.n)} ${nf(q.k,e.ty==='frenesie'?1:0)}</span>`).join('')}</div>`:''}`}
  else{const b=WE.bil;h+=b?`<p>${b.won?'Objectif atteint, beau travail !':'Le temps est écoulé.'} ${nf(b.tot,b.ty==='frenesie'?1:0)} sur ${nf(b.but,b.ty==='frenesie'?1:0)} ${T.goal}.</p>${b.R.length>1?`<ol>${b.R.slice(0,5).map(q=>`<li>${q.me?'<b>Toi</b>':ntEsc(q.n)}<span>${T.u(q.k)}${b.ty==='course'&&q.b?', tour '+nf(q.b/10,1)+' s':''}</span></li>`).join('')}</ol>`:''}<p class="g">${b.m||`+${fmt(b.c)}, ${nf(b.x)} XP`}</p>`:'<p>On compte les points…</p>';h+=`<div class="c">${weS().r?weB('quit','Retour chez toi'+kk,'go'):weB('quit','Fermer'+kk,'go')}${weS().r&&weOpen(e.pl)?weB('stay','Rester ici','x'):''}</div>`}
  if(h!==WE.ui){WE.ui=h;const f=weBox.contains(document.activeElement)&&document.activeElement.dataset.we;weBox.innerHTML=h;if(f){const b=weBox.querySelector(`[data-we="${f}"]`);b&&b.focus({preventScroll:true})}}}
function weJauge(h){if(WE.jh!==h){WE.jh=h;weJau.classList.toggle('hide',!h);if(h)weJau.innerHTML=h}}
function weAct(a,id){if(a==='join'){WE.hid=0;weJoin()}else if(a==='hide'){WE.hid=WE.ev?WE.ev.s:0;weUI()}else if(a==='quit')weQuit();else if(a==='stay'){weS().r=null;WE.j=0;WE.hid=WE.ev?WE.ev.s:0;save();weUI()}else if(a==='lance')weLance(id);else if(a==='stop')weStop()}
const weMb=(s,t,go,id='')=>`<button data-act="mod" data-mod="evenement" data-sub="${s}" data-id="${id}"${go?' class="go"':''}>${t}</button>`;
function weCard(){if(S.opt.evt===0)return '';const e=WE.ev,t=weNow();if(e&&WE.ph!=='fin')return`<div class="wecd"><div><b>${WET[e.ty].n}</b><p>${WE.ph==='pre'?'Dans '+weMS(e.s-t):'En cours, encore '+weMS(e.s+e.d-t)}. ${PLACES[e.pl].n}, ${PLACES[e.pl].docks[e.dk]}.</p><p>${WET[e.ty].d}</p></div>${WE.j?weMb('quit',weS().r?'Repartir':'Quitter'):weMb('join','Rejoindre, navette gratuite',1)}</div>`;const n=weNext(1)[0];return`<div class="wecd"><div><b>Prochain événement : ${WET[n.ty].n}</b><p>Dans ${Math.ceil((n.s-t)/60)} min. ${PLACES[n.pl].n}, ${PLACES[n.pl].docks[n.dk]}.</p></div></div>`}
function weAdm(){return adOk()?`<h3 class="sec">Lancer un événement</h3><p style="margin-bottom:8px">Il commence dans 15 secondes, pour toi et les joueurs du salon. S'il peut avoir lieu sur ta carte, il s'y tient.</p><div class="row">${WEK.map(k=>weMb('lance',WET[k].n,0,k)).join('')}${WE.mine?weMb('stop','Arrêter',1):''}</div>`:''}
function weView(){const s=weS(),h=x=>new Date((x-WE.skew/1000)*1000).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'});
  return weCard()+`<p style="max-width:46em">Toutes les 20 minutes environ, tout le monde se rejoint à la même place. La navette est gratuite, peu importe ton niveau, et te ramène ensuite où tu étais. Plus tu participes, plus tu gagnes, et chaque ami ajoute 10 % (jusqu'à 50 %).</p><h3 class="sec">À venir</h3><ul class="fl">${weNext(5).map(e=>`<li style="grid-template-columns:74px minmax(0,1fr)"><span class="v">${h(e.s)}</span><div><b>${WET[e.ty].n}</b>${PLACES[e.pl].n}. ${WET[e.ty].d}</div></li>`).join('')}</ul><p style="margin-top:14px;font-weight:600">${s.n?`${nf(s.n)} participation${s.n>1?'s':''}, dont ${nf(s.w)} objectif${s.w>1?'s':''} atteint${s.w>1?'s':''}.`:'Tu n\'as pas encore participé à un événement.'}</p>`+weAdm()}

/* ---------- ciel : la nuit tombe pour les événements lumineux, à l'écran seulement ---------- */
let weHrT=0;
function weHr(h){const e=WE.ev,on=e&&WE.g&&S.place===e.pl&&!IN.on&&(e.ty==='aurore'||e.ty==='festival'),to=e&&e.ty==='aurore'?22.8:20.75,t=performance.now(),dt=Math.min(.1,(t-weHrT)/1000);weHrT=t;if(WE.hr===null&&!on)return h;if(WE.hr===null)WE.hr=0;
  WE.hr=clamp(WE.hr+(on?dt:-dt)/5,0,1);W.weAur=on&&e.ty==='aurore'?WE.hr:0;if(WE.hr<=0){WE.hr=null;return h}
  if(h>=to-.6||h<4.6)return h;const k=WE.hr*WE.hr*(3-2*WE.hr);return h<12?(h+(to-24-h)*k+24)%24:lerp(h,to,k)}
const weWx=w=>WE.hr!==null&&(w==='Pluie'||w==='Brume'||w==='Nuageux'||w==='Neige')?'Ensoleillé':w;

/* ---------- objets 3D, tous libérés à la fin ---------- */
const weR=x=>{WE.res.push(x);return x};
const weM=(c,o={})=>weR(new THREE.MeshPhongMaterial({color:c,shininess:30,...o})),weBM=(c,o={})=>weR(new THREE.MeshBasicMaterial({color:c,...o}));
const weGeo=g=>weR(g),weTex=(w,h,f)=>weR(mdTex(w,h,f));
const weMesh=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=!m.transparent;p.add(q);return q};
const weTop=m=>{m.renderOrder=6;return m};
const weSoft=()=>WE.soft||(WE.soft=weTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.35,'#ffffffa0');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,0,64,64)}));
function weSign(t,w=2.4,bg='#c4202a',fg='#fff'){const x=weTex(512,128,(g,W1,H)=>{g.fillStyle=bg;g.fillRect(0,0,W1,H);g.strokeStyle='#ffd23f';g.lineWidth=10;g.strokeRect(8,8,W1-16,H-16);g.fillStyle=fg;g.font="800 64px 'Barlow Condensed',Arial,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(t,W1/2,H/2+4,W1-50)});return new THREE.Mesh(weGeo(new THREE.PlaneGeometry(w,w/4)),weBM('#fff',{map:x,side:THREE.DoubleSide}))}
function weWipe(){weJauge('');weHand(null);if(WE.t&&WE.t.off)try{WE.t.off()}catch(e){}if(WE.g){WE.g.parent&&WE.g.parent.remove(WE.g)}for(const s of WE.spots||[])SPOT.del(s);for(const f of WE.fishes||[])disposeFish(f);for(const r of WE.res)r.dispose&&r.dispose();
  Object.assign(WE,{res:[],g:null,t:null,site:null,soft:null,fishes:[],spots:[],fw:null,col:null,colM:null})}
// objet tenu en main, dessiné devant la caméra
function weHand(g){if(WE.hand){WE.hand.parent&&WE.hand.parent.remove(WE.hand);WE.hand=null}if(g){WE.hand=g;g.traverse(o=>o.layers.set(1));W.cam.add(g)}}
const weDk=e=>W.docks[e.dk]||W.docks[0];
function weWater(d,a,b){let best=null,bd=9;for(let r=a;r<=b;r+=1){const x=d.ex+d.dx*r,z=d.ez+d.dz*r;let m=-99;for(let i=0;i<8;i++)m=Math.max(m,height(x+Math.cos(i*.785)*7,z+Math.sin(i*.785)*7));if(m<bd){bd=m;best=[x,z]}if(m<-1.3)break}return best}
const weSpC={};
function weSpecies(x,z){const k=S.place+WE.ev.dk;if(weSpC[k])return weSpC[k];const wd=-height(x,z);let b=null,bs=-1;for(const f of FISH){if(!f.pl.includes(S.place)||f.secret||f.vq||f.leg||deepNeed(f)||f.wd>wd+.6||f.d[0]>Math.min(6,wd))continue;const s=(.04+lureAff(f,L.ver))*Math.min(1.4,f.r)/(1+f.w[1]/5);if(s>bs){bs=s;b=f.id}}return weSpC[k]=b}
const WEV=new THREE.Vector3();
function weBuild(){const e=WE.ev;weWipe();const g=WE.g=new THREE.Group();W.scene.add(g);WE.t=WEB[e.ty](e,g);const s=WE.site;
  // colonne lumineuse visible de loin
  const tx=weTex(4,128,c=>{const q=c.createLinearGradient(0,0,0,128);q.addColorStop(0,'#ffffff00');q.addColorStop(.55,'#ffffff60');q.addColorStop(1,'#ffffff');c.fillStyle=q;c.fillRect(0,0,4,128)});
  WE.colM=weBM('#ffcf5a',{map:tx,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide,fog:false});WE.col=weMesh(g,weGeo(new THREE.CylinderGeometry(3.4,2.6,150,28,1,true)),WE.colM,s.x,74+Math.max(0,ground(s.x,s.z)),s.z);g.traverse(o=>{if(o.material&&o.material.transparent&&!o.renderOrder)o.renderOrder=6}); // après l'eau
  if(WE.j&&WE.t.back)WE.t.back(WE.rest||0)}
function weTick(dt){const e=WE.ev;if(!e||!WE.g||S.place!==e.pl)return;const s=WE.site,D=Math.hypot(pl.x-s.x,pl.z-s.z),t=weT();
  WE.colM.opacity=(WE.ph==='fin'?.1:.4)*clamp((D-26)/60,WE.ph==='pre'?.16:0,1)*(.85+.15*Math.sin(clock*2));WE.col.visible=WE.colM.opacity>.01;WE.col.rotation.y+=dt*.2;
  if(!IN.on){WE.t.tick&&WE.t.tick(dt,t,WE.ph);if(WE.fw)weFwTick(dt)}}

/* ---------- feux d'artifice : une seule nuée de points réutilisés ---------- */
const WEF=2400;
function weFwMk(g){const G1=weGeo(new THREE.BufferGeometry()),p=new Float32Array(WEF*3).fill(-999),c=new Float32Array(WEF*3);G1.setAttribute('position',new THREE.BufferAttribute(p,3));G1.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=weR(new THREE.PointsMaterial({size:1.5,map:weSoft(),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})),P=new THREE.Points(G1,m);P.frustumCulled=false;g.add(P);WE.fw={G1,p,c,v:new Float32Array(WEF*3),l:new Float32Array(WEF),L:new Float32Array(WEF),q:new Float32Array(WEF*3),gr:new Float32Array(WEF),i:0,R:[],n:0}}
function weSpark(x,y,z,vx,vy,vz,l,col,gr=5){const f=WE.fw,i=f.i=(f.i+1)%WEF,j=i*3;f.p[j]=x;f.p[j+1]=y;f.p[j+2]=z;f.v[j]=vx;f.v[j+1]=vy;f.v[j+2]=vz;f.l[i]=f.L[i]=l;f.q[j]=col.r;f.q[j+1]=col.g;f.q[j+2]=col.b;f.gr[i]=gr;f.n=Math.max(f.n,l)}
const WECO=['#ff4a4a','#ffd23f','#5fd8ff','#7dff9a','#ff7ae0','#ffffff','#b08fff','#ff9a2e'];
function weRocket(x,y,z,sd,k=1){if(!WE.fw)return;const r=weRng(sd);WE.fw.R.push({x,y,z,vx:(r()-.5)*7,vz:(r()-.5)*7,vy:23+r()*9,t:0,T:1.35+r()*.5,r,k});if(typeof AC!=='undefined'&&AC&&S.opt.vol>0)try{auTone(420,1500,1.1,{v:.035,a:.1,rev:.3})}catch(e){}}
function weBurst(o){const r=o.r,s=Math.floor(r()*5),c1=new THREE.Color(WECO[Math.floor(r()*8)]),c2=new THREE.Color(WECO[Math.floor(r()*8)]),n=Math.round((s===3?90:150)*Math.min(1.6,o.k)),V=(s===3?8:11+r()*5)*Math.sqrt(o.k);
  for(let i=0;i<n;i++){let a=r()*6.283,u=r()*2-1,w=Math.sqrt(1-u*u),x=Math.cos(a)*w,y=u,z=Math.sin(a)*w,q=V;if(s===1){y*=.12;q*=1.15}else if(s===2)q*=i%2?1:.5;else if(s===4){a=i/n*6.283;x=Math.cos(a)*Math.abs(Math.cos(a*2.5));z=0;y=Math.sin(a)*Math.abs(Math.cos(a*2.5));q*=1.2}
    weSpark(o.x,o.y,o.z,x*q,y*q,z*q,(s===3?2.7:1.7)+r()*.7,s===2&&i%2||s===0&&r()<.3?c2:c1,s===3?5.5:3)}
  if(typeof AC!=='undefined'&&AC&&S.opt.vol>0)try{auHiss(.7,260,60,{type:'lowpass',v:.5,a:.004,rev:.4,at:.12});auHiss(.8,3600,1500,{v:.05,at:.45,q:2,rev:.3})}catch(e){}}
function weFwTick(dt){const f=WE.fw;for(const o of f.R){o.t+=dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.vy-=9*dt;o.y+=o.vy*dt;const c=WEV.set(1,.75,.35);for(let i=0;i<2;i++)weSpark(o.x,o.y,o.z,(Math.random()-.5)*1.5,-3,(Math.random()-.5)*1.5,.5,{r:c.x,g:c.y,b:c.z},2);if(o.t>o.T)weBurst(o)}f.R=f.R.filter(o=>o.t<=o.T);
  if(f.n<=0)return;f.n-=dt;const e=Math.exp(-dt*1.25);for(let i=0;i<WEF;i++){if(f.l[i]<=0)continue;const j=i*3;f.l[i]-=dt;if(f.l[i]<=0){f.p[j+1]=-999;f.c[j]=f.c[j+1]=f.c[j+2]=0;continue}f.v[j]*=e;f.v[j+1]=f.v[j+1]*e-f.gr[i]*dt;f.v[j+2]*=e;f.p[j]+=f.v[j]*dt;f.p[j+1]+=f.v[j+1]*dt;f.p[j+2]+=f.v[j+2]*dt;const k=Math.min(1,f.l[i]/f.L[i]*1.5);f.c[j]=f.q[j]*k;f.c[j+1]=f.q[j+1]*k;f.c[j+2]=f.q[j+2]*k}
  f.G1.attributes.position.needsUpdate=f.G1.attributes.color.needsUpdate=true}
/* petits éléments communs */
function weBuoys(g,x,z,r,n=26){const G1=weGeo(new THREE.SphereGeometry(.19,12,9)),m=new THREE.InstancedMesh(G1,weM('#ff7a2e',{emissive:0x3a1400}),n),M=new THREE.Matrix4();WE.res.push(m);m.frustumCulled=false;g.add(m);return()=>{for(let i=0;i<n;i++){const a=i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;M.makeTranslation(X,height(X,Z)<-.1?waveAt(X,Z)+.08:-5,Z);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true}}
const weInZ=()=>WE.site&&FS.st==='water'&&Math.hypot(FS.x-WE.site.x,FS.z-WE.site.z)<WE.site.r+2;
const weKy=()=>touch?'Agir':PAD.on?PAD.hint('use'):kl('KeyE');
const weWho=()=>[...NET.peers.values()].filter(q=>{const d=q.s.xm&&q.s.xm.evenement;return d&&WE.ev&&d.s===WE.ev.s&&d.u&&q.s.p===WE.ev.pl});

const WEB={};
/* ===== 1. La Bête : temps de repos et de rage identiques pour tous, on tire ensemble ===== */
WEB.monstre=(e,g)=>{const d=weDk(e),r=weRng(e.seed),c=weWater(d,22,34),C={x:c[0],z:c[1]},sea=!!PLACES[e.pl].sea;WE.site={x:C.x,z:C.z,r:30,dx:d.ex,dz:d.ez};
  const Q=[];let q=0,an=r()*6.283;const dir=r()<.5?1:-1;while(q<e.d+90){const a=4.6+r()*2,b=2.6+r()*1.5;Q.push({t:q,m:0,a:an,v:.17,e:q+a});an+=.17*a;q+=a;Q.push({t:q,m:1,a:an,v:.52,e:q+b});an+=.52*b;q+=b}
  const at=t=>{t=Math.max(0,t);for(const o of Q)if(t<o.e)return o;return Q[Q.length-1]};
  const pos=(t,o)=>{const w=at(t),a=(w.a+w.v*Math.max(0,t-w.t))*dir,k=R();return o.set(C.x+Math.cos(a)*(12.5-k*3)-d.dx*k*7,0,C.z+Math.sin(a)*(9.5-k*2)-d.dz*k*7)};
  let pr=0;const R=()=>pr; // la Bête approche avec l'objectif
  /* corps : anneaux qui suivent la tête, écailles peintes */
  const col=sea?['#1c4a5c','#7fc4b0','#e8b04a']:['#2c4a2e','#b8b46a','#d9702e'],tx=weTex(256,128,(k,w,h)=>{k.fillStyle=col[0];k.fillRect(0,0,w,h);for(let j=0;j<9;j++)for(let i=0;i<17;i++){const x=i*16+(j%2)*8,y=j*15,u=k.createRadialGradient(x,y,1,x,y,10);u.addColorStop(0,'#ffffff30');u.addColorStop(.7,'#00000010');u.addColorStop(1,'#00000070');k.fillStyle=u;k.beginPath();k.arc(x,y,10,0,7);k.fill()}k.fillStyle=col[1];k.fillRect(0,h*.86,w,h*.14)});
  const sk=weM('#fff',{map:tx,shininess:45,specular:0x4a5a54}),be=weM(col[1],{shininess:50}),fi=weM(col[2],{shininess:60,side:THREE.DoubleSide,emissive:0x2a0c00}),ey=weBM('#ffe24a'),bk=weM('#0a0c0c',{shininess:120});
  const N=22,seg=[],sg=weGeo(new THREE.SphereGeometry(1,20,14)),fg=weGeo((()=>{const s=new THREE.Shape();s.moveTo(-.7,0);s.quadraticCurveTo(-.2,.9,.55,1.15);s.quadraticCurveTo(.3,.5,.75,0);return new THREE.ShapeGeometry(s,8)})());
  for(let i=0;i<N;i++){const o=new THREE.Group(),k=Math.sin(Math.min(1,.28+i/N*1.1)*3.0)*.95+.14,b=weMesh(o,sg,sk);b.scale.set(k*.92,k,1.25);if(i%2===0&&i<N-2){const f=weMesh(o,fg,fi,0,k*.82,0,0,Math.PI/2);f.scale.setScalar(.55+k*.45)}g.add(o);seg.push({o,k})}
  const tail=weMesh(seg[N-1].o,fg,fi,0,-.2,.8,0,Math.PI/2,-1.2);tail.scale.set(1.8,1.8,1.8);
  const hd=new THREE.Group();g.add(hd);const nk=weMesh(hd,sg,sk,0,-.35,.9,.5);nk.scale.set(.85,.9,1.5);const sc=weMesh(hd,sg,sk,0,.35,-.1);sc.scale.set(.95,.8,1.25);const mu=weMesh(hd,sg,sk,0,.2,-1.3);mu.scale.set(.68,.46,1.05);
  const jaw=new THREE.Group();jaw.position.set(0,.02,-.45);hd.add(jaw);const j1=weMesh(jaw,sg,be,0,-.14,-.75,.06);j1.scale.set(.6,.24,1.1);
  const tg=weGeo(new THREE.ConeGeometry(.07,.3,7)),tm=weM('#f6f0dc',{shininess:80});for(const s of[1,-1]){for(let i=0;i<6;i++){weMesh(jaw,tg,tm,s*(.5-i*.055),.08,-.55-i*.22);weMesh(hd,tg,tm,s*(.55-i*.05),-.1,-.95-i*.2,Math.PI)}
    const E=weMesh(hd,sg,ey,s*.72,.68,-.55);E.scale.set(.2,.25,.25);weMesh(hd,sg,bk,s*.84,.69,-.64).scale.set(.09,.21,.09);const br=weMesh(hd,sg,sk,s*.66,.92,-.5,0,0,s*-.4);br.scale.set(.34,.13,.42);
    const ho=weMesh(hd,weGeo(new THREE.ConeGeometry(.17,1.25,10)),tm,s*.5,1.35,.45,.75,0,-s*.3);ho.castShadow=true;const fn=weMesh(hd,fg,fi,s*.85,.25,.35,0,s*-.7+(s>0?0:Math.PI),0);fn.scale.set(1.1,.95,1);weMesh(hd,sg,bk,s*.24,.42,-2.2).scale.setScalar(.09);
    const wh=mdTube(hd,[[s*.4,.05,-2],[s*.9,-.1,-2.6],[s*1.5,.25,-2.5],[s*1.9,-.1,-1.9]],.035,fi,16);WE.res.push(wh.geometry)}
  const cr=weMesh(hd,fg,fi,0,1.0,.15,0,Math.PI/2);cr.scale.set(1.3,1.2,1);
  /* cabestan et cordes */
  const wd=weM('#8a5f36',{shininess:12}),ro=weR(new THREE.LineBasicMaterial({color:'#e8d6a4'})),wx=d.ex-d.dx*1.1-d.dz*d.w*.34,wz=d.ez-d.dz*1.1+d.dx*d.w*.34,cab=new THREE.Group();cab.scale.setScalar(.75);cab.position.set(wx,d.y,wz);g.add(cab);weMesh(cab,weGeo(new THREE.CylinderGeometry(.34,.44,.9,18)),wd,0,.45,0);weMesh(cab,weGeo(new THREE.CylinderGeometry(.3,.3,.42,20)),weM('#d8c48e'),0,.5,0);for(let i=0;i<4;i++)weMesh(cab,weGeo(new THREE.CylinderGeometry(.045,.045,1.9,8)),wd,0,.86,0,Math.PI/2,0,i*.785);cab.visible=d.w>2;
  const L1=[];for(let i=0;i<10;i++){const G1=weGeo(new THREE.BufferGeometry());G1.setAttribute('position',new THREE.BufferAttribute(new Float32Array(42),3));const l=new THREE.Line(G1,ro);l.frustumCulled=false;l.visible=false;g.add(l);L1.push(l)}
  const rope=(i,x,y,z,tight)=>{const l=L1[i],A=l.geometry.attributes.position.array,h=hd.position;l.visible=true;for(let k=0;k<14;k++){const u=k/13;A[k*3]=x+(h.x-x)*u;A[k*3+1]=y+(h.y+.2-y)*u-(tight?.4:2.2)*4*u*(1-u)*.5;A[k*3+2]=z+(h.z-z)*u}l.geometry.attributes.position.needsUpdate=true};
  const S1={h:0,te:0,cut:0,ra:0,y:-2,wt:0,sn:0};weFwMk(g);const P1=new THREE.Vector3(),P2=new THREE.Vector3(),P3=new THREE.Vector3();
  const near1=()=>Math.hypot(pl.x-d.ex,pl.z-d.ez)<20;
  return{tool:'we_corde',nom:'Corde de halage',
    hold(v){S1.h=v?1:0},off(){S1.h=0},
    mk(){const h=new THREE.Group(),m=weM('#8a5f36');weMesh(h,weGeo(new THREE.CylinderGeometry(.028,.028,.42,12)),m,0,0,0,0,0,1.45);weMesh(h,weGeo(new THREE.TorusGeometry(.045,.016,8,18)),weM('#e8d6a4'),0,0,0,0,Math.PI/2);h.scale.setScalar(.55);h.position.set(.16,-.27,-.62);return h},
    txt(){const o=at(weT());return WE.won?'La Bête se laisse amener !':!near1()?'Approche-toi du bout du quai.':S1.cut>clock?'Ta corde a glissé, reprends ton souffle.':o.m?'Elle rage : lâche la corde !':weT()>o.e-1?'Attention, elle se cabre…':'Elle se repose : tiens et hale !'},
    hint(){return S.boat||S.riding?null:!near1()?'Va au bout du quai pour haler':TOOL.cur==='we_corde'?(touch?'Tiens le bouton rouge':'Tiens le clic')+' pour haler, lâche quand elle rage':kl('KeyV')+' pour prendre la corde'},
    win(){S1.wt=clock;sfx('win');for(let i=0;i<9;i++)setTimeout(()=>WE.g===g&&weRocket(d.x-d.dx*4,4,d.z-d.dz*4,e.seed+i,1),i*420)},
    marks:()=>[{x:hd.position.x,z:hd.position.z,c:'#ff5a3c',t:'pt',n:'La Bête'}],
    tick(dt,t,ph){const o=at(t),on=ph==='on'&&!WE.won,rage=on&&o.m,warn=on&&!o.m&&t>o.e-1;pr=lerp(pr,ph==='pre'?0:Math.min(1,WE.tot/WE.but),Math.min(1,dt));S1.ra=lerp(S1.ra,rage?1:warn?.45:0,Math.min(1,dt*3.5));
      const vic=WE.won?clock-S1.wt:0,gone=ph==='fin'&&!WE.won||vic>9||ph==='pre'&&t<-40;S1.y=lerp(S1.y,gone?-7:0,Math.min(1,dt*.6));
      pos(t,P1);pos(t+.35,P2);const yaw=Math.atan2(P1.x-P2.x,P1.z-P2.z),up=1.55+S1.ra*1.3+Math.sin(t*1.4)*.18+(vic>0&&vic<9?Math.max(0,Math.sin(vic*.75))*2.4:0);hd.position.set(P1.x,up+S1.y,P1.z);const look=WE.won&&vic<9?Math.atan2(P1.x-d.ex,P1.z-d.ez):yaw+Math.sin(t*.6)*.3+S1.ra*Math.sin(t*7)*.25;hd.rotation.set(-.12-S1.ra*.35+Math.sin(t*1.1)*.06,look,S1.ra*Math.sin(t*9)*.12,'YXZ');jaw.rotation.x=.12+S1.ra*.55+(vic>0&&vic<9?.35:0);
      seg.forEach((s,i)=>{const dl=(i+1)*(rage?.17:.3)*(rage?1:1),T=t-(i+1)*.34;pos(T,P1);pos(T+.3,P2);const y=i<3?[.55,-.1,-.55][i]*(1+S1.ra*.6):Math.sin(T*1.9)*(.75+S1.ra*.5)-.42,y2=i<3?y+.35:Math.sin((T+.3)*1.9)*(.75+S1.ra*.5)-.42;s.o.position.set(P1.x,y+S1.y,P1.z);s.o.rotation.set(Math.atan2(y2-y,Math.max(.3,P1.distanceTo(P2)))*.8,Math.atan2(P1.x-P2.x,P1.z-P2.z),0,'YXZ');if(Math.random()<dt*(rage?1.4:.35)&&S1.y>-1&&Math.abs(y)<.7)ring(P1.x,P1.z,1.3)});
      if(S1.y>-1&&Math.random()<dt*(rage?5:.5)){splash(hd.position.x+rnd(-2,2),hd.position.z+rnd(-2,2),rage?3:1.2);if(rage&&Math.random()<.35)sfx('splash')}if(rage&&S1.sn!==o.t){S1.sn=o.t;if(WE.j&&typeof AC!=='undefined'&&AC&&S.opt.vol>0)try{auTone(95,48,1.5,{type:'sawtooth',v:.13,a:.15,vib:[9,14],rev:.5});auHiss(1.3,420,140,{v:.22,a:.15,rev:.4})}catch(x){}}
      /* ma corde */
      const have=TOOL.cur==='we_corde'&&WE.j&&on;let hold=have&&S1.h&&S1.cut<clock&&near1();const fr=weWho().filter(q=>q.s.xm.evenement.x[0]===1);if(hold){if(rage)S1.te+=dt*.62;else S1.te+=dt*.07}else S1.te-=dt*.55;S1.te=clamp(S1.te,0,1);
      if(S1.te>=1){S1.te=.35;S1.cut=clock+3.5;hold=false;sfx('snap');PAD.rumble?.(.8,.6,250)}
      WE.x[0]=hold?1:0;if(hold&&!rage){S1.acc=(S1.acc||0)+dt*(1+.25*Math.min(4,fr.length));if(Math.random()<dt*7)sfx('drag');if(S1.acc>.5){weAdd(S1.acc);S1.acc=0}}
      if(WE.hand){WE.hand.position.z=lerp(WE.hand.position.z,hold?-.5:-.62,Math.min(1,dt*8));WE.hand.position.y=-.27+(hold?Math.sin(clock*11)*.008:0);WE.hand.visible=!tp}
      L1.forEach(l=>l.visible=false);if(on||vic<9&&WE.won){let i=0;rope(i++,wx,d.y+.55,wz,1);if(have&&S1.cut<clock&&near1()){W.cam.localToWorld(P3.set(.16,-.27,-.64));rope(i++,P3.x,P3.y,P3.z,hold)}for(const q of weWho()){if(i>9)break;const v=q.pose||q.s;if(q.s.tl==='we_corde')rope(i++,v.x,v.y+1.05,v.z,q.s.xm.evenement.x[0]===1)}}
      cab.rotation.y+=fr.length||hold?dt*1.6:0;
      weJauge(have&&near1()?`${S1.cut>clock?'Ta corde a glissé !':rage?'<span style="color:#ff8a7a">Lâche tout !</span>':warn?'<span style="color:#ffe27a">Elle se cabre…</span>':hold?(fr.length?'Ho hisse ! Avec '+fr.length+' ami'+(fr.length>1?'s':''):'Hale !'):touch?'Tiens le bouton rouge':'Tiens le clic pour haler'}<div><i class="f" style="width:${(S1.te*100).toFixed(0)}%;background:${S1.te>.7?'#ff5a3c':S1.te>.4?'#ffb03a':'#5fe0a0'}"></i></div>`:'')}}};

/* ===== oiseaux et poissons qui sautent ===== */
function weBirds(g,x,z,n){const b=weM('#f4f6f6'),w=weM('#c3ccd2',{side:THREE.DoubleSide}),bg=weGeo(new THREE.SphereGeometry(.16,10,8).scale(.7,.7,1.9)),wg=weGeo((()=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.16,0,0,.16,.45,.05,.1,.45,.05,-.12,1,0,.16],3));q.setIndex([0,1,2,0,2,3,3,2,4]);q.computeVertexNormals();return q})()),bk=weM('#e8a02e'),kg1=weGeo(new THREE.ConeGeometry(.04,.16,6)),A=[];
  for(let i=0;i<n;i++){const o=new THREE.Group();weMesh(o,bg,b);weMesh(o,kg1,bk,0,0,-.36,-1.57);const l=weMesh(o,wg,w,.06),r=weMesh(o,wg,w,-.06);r.scale.x=-1;g.add(o);A.push({o,l,r,a:i*2.4,h:5+i%4*1.6,R:6+i%5*2.6,s:.5+i%3*.12})}
  return(t,up)=>{for(const q of A){const a=q.a+t*q.s,c=(t*.23+q.a*1.7)%6,dv=c<1.3?Math.sin(c/1.3*3.1416):0,y=q.h*(1-dv*.96)+.35+(up||0);const X=x+Math.cos(a)*q.R,Z=z+Math.sin(a)*q.R;if(dv>.98&&!q.p){q.p=1;splash(X,Z,.6)}else if(dv<.5)q.p=0;q.o.position.set(X,y,Z);q.o.rotation.set(c<1.3?(c<.65?-1:.7)*dv:0,-a+Math.PI,.35,'YXZ');const f=dv>.2&&c<.65?1.1:Math.sin(t*9+q.a)*.55;q.l.rotation.z=f;q.r.rotation.z=-f}}}
function weJump(g,x,z,sp,n,R){const A=[],k=clamp(F[sp].k*Math.cbrt(F[sp].w[0]+(F[sp].w[1]-F[sp].w[0])*.5)/100*1.5,.45,1.6);WE.fishes=WE.fishes||[];for(let i=0;i<n;i++){const m=fishMesh(sp);m.scale.setScalar(k);WE.fishes.push(m);g.add(m);m.visible=false;A.push({m,T:2.2+i*.37,p:i*.9,c:-1,x:0,z:0,a:0})}
  return t=>{for(const q of A){const c=Math.floor((t+q.p)/q.T),u=((t+q.p)/q.T-c)*q.T/.95;if(c!==q.c){q.c=c;const r=weRng(c*31+q.p*100|0),a=r()*6.283,d=Math.sqrt(r())*R;q.x=x+Math.cos(a)*d;q.z=z+Math.sin(a)*d;q.a=r()*6.283;q.s=0}q.m.visible=u<1;if(u<1){const X=q.x+Math.cos(q.a)*(u-.5)*2.2,Z=q.z-Math.sin(q.a)*(u-.5)*2.2;q.m.position.set(X,4*u*(1-u)*1.25-.15,Z);q.m.rotation.set(0,q.a,(.5-u)*2.1);q.m.userData.swim&&q.m.userData.swim(t*16,1.2);if(!q.s){q.s=1;splash(X,Z,.5)}}else if(q.s===1){q.s=2;splash(q.x+Math.cos(q.a)*1.1,q.z-Math.sin(q.a)*1.1,.6)}}}}
/* ===== 2. Frénésie ===== */
WEB.frenesie=(e,g)=>{const d=weDk(e),c=weWater(d,13,24);WE.site={x:c[0],z:c[1],r:11};WE.sp=weSpecies(...c)||FISH[0].id;const f=F[WE.sp],av=f.w[0]+(f.w[1]-f.w[0])*.28;WE.w1=f.w[1];WE.base=Math.max(1,7*av);WE.ref=5*av;
  const bo=weBuoys(g,c[0],c[1],12),bi=weBirds(g,c[0],c[1],12),ju=weJump(g,c[0],c[1],WE.sp,6,8);
  return{txt:()=>weInZ()||FS.st==='fight'?'Ça mord ! Continue.':'Lance entre les bouées orange. Permis fourni.',but:N=>Math.max(1,Math.round(WE.base*N**.9*10)/10),
    odds:f=>weInZ()?f.id===WE.sp?9:.03:1,bite:()=>weInZ()?4:0,
    catch(x){if(x.sp===WE.sp&&Math.hypot(FS.x-c[0],FS.z-c[1])<60)weAdd(x.w)},
    tick(dt,t,ph){bo();bi(t+500,ph==='fin'?Math.max(0,weT()-e.d)*2:0);if(ph!=='fin'){ju(t+500);if(Math.random()<dt*9)ring(c[0]+rnd(-9,9),c[1]+rnd(-9,9),rnd(.4,1.1))}}}};
/* ===== 3. Nuit d'aurore ===== */
WEB.aurore=(e,g)=>{const d=weDk(e),c=weWater(d,13,24),r=weRng(e.seed);WE.site={x:c[0],z:c[1],r:12};WE.sp=weSpecies(...c)||FISH[0].id;const so=weSoft(),CO=['#5fffc8','#7ab8ff','#c98fff'],B=[];
  CO.forEach((k,i)=>{const m=weBM(k,{map:so,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),h=weBM(k,{map:so,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}),G1=weGeo(new THREE.PlaneGeometry(2.6,1.1).rotateX(-Math.PI/2)),G2=weGeo(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2)),l=[];for(let n=0;n<9;n++)l.push({m:weTop(weMesh(g,G1,m)),p:r()*6.283,q:.8+r()*2.2,s:.7+r()*.6});const sp=new THREE.Sprite(weR(new THREE.SpriteMaterial({map:so,color:k,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false})));sp.scale.set(7,2.6,1);sp.renderOrder=6;g.add(sp);B.push({l,sp,h:weTop(weMesh(g,G2,h)),a:r()*6.283,R:4+i*3.2,v:(i%2?-1:1)*(.07+.03*i),x:0,z:0})});
  const LA=[],lg=weGeo(new THREE.CylinderGeometry(.34,.24,.72,14,1,true)),lt=weTex(16,64,k=>{const q=k.createLinearGradient(0,0,0,64);q.addColorStop(0,'#d9541e');q.addColorStop(.55,'#ff9a2e');q.addColorStop(1,'#fff2b0');k.fillStyle=q;k.fillRect(0,0,16,64)}),lm=weBM('#fff',{map:lt,side:THREE.DoubleSide,fog:false}),hm=weBM('#ffb04a',{map:so,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),hg=weGeo(new THREE.PlaneGeometry(2.6,2.6));
  const lan=n=>{for(let i=0;i<Math.min(3,n);i++){if(LA.length>39){const o=LA.shift();g.remove(o.o)}const o=new THREE.Group();weMesh(o,lg,lm);o.add(new THREE.Mesh(hg,hm));o.position.set(d.ex+rnd(-1.5,1.5),d.y+1.6,d.ez+rnd(-1.5,1.5));g.add(o);LA.push({o,v:.75+Math.random()*.4,a:Math.random()*6.283})}};
  // lucioles au-dessus du quai
  const pn=90,pp=new Float32Array(pn*3);for(let i=0;i<pn;i++){pp[i*3]=d.ex+(r()-.5)*44;pp[i*3+1]=.7+r()*4;pp[i*3+2]=d.ez+(r()-.5)*44}const pg1=weGeo(new THREE.BufferGeometry());pg1.setAttribute('position',new THREE.BufferAttribute(pp,3));const pm=weR(new THREE.PointsMaterial({size:.24,map:so,color:'#d8ff8a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})),pt=new THREE.Points(pg1,pm);g.add(pt);const seen={};
  const near2=()=>{if(FS.st!=='water')return 0;for(const b of B)if(Math.hypot(FS.x-b.x,FS.z-b.z)<5)return 1;return 0};
  return{txt:()=>FS.st==='fight'?'Une lueur au bout de la ligne !':near2()?'En plein dans les lueurs, attends la touche.':FS.st==='water'?'Trop loin des lueurs. Relance plus près.':'Lance ta ligne sur les lueurs. Permis fourni.',
    odds:f=>near2()?f.id===WE.sp?9:.03:1,bite:()=>near2()?5:0,catch(x){if(x.sp===WE.sp){weAdd(1);lan(1)}},peer(o,D){const n=Math.floor(D.k);if(seen[D.u]!==undefined&&n>seen[D.u])lan(n-seen[D.u]);seen[D.u]=Math.max(seen[D.u]||0,n)},win(){lan(3);lan(3);lan(3)},
    tick(dt,t,ph){pt.position.y=Math.sin(clock*.7)*.25;pm.opacity=.55+.4*Math.sin(clock*2.3);const f=ph==='fin'?Math.max(0,1-(weT()-e.d)/8):1;for(const b of B){const a=b.a+t*b.v*2.2;b.x=c[0]+Math.cos(a)*b.R;b.z=c[1]+Math.sin(a)*b.R*.8;b.h.position.set(b.x,.16+waveAt(b.x,b.z),b.z);b.h.material.opacity=.6*f;b.sp.position.set(b.x,.55,b.z);b.sp.material.opacity=(.42+.1*Math.sin(clock*1.7+b.a))*f;for(const q of b.l){const p=q.p+t*q.s*Math.sign(b.v);const X=b.x+Math.cos(p)*q.q,Z=b.z+Math.sin(p)*q.q*.8;q.m.position.set(X,.13+waveAt(X,Z),Z);q.m.rotation.y=-p+(b.v>0?-1.57:1.57);q.m.material.opacity=(.85+.15*Math.sin(clock*3+b.a))*f}if(Math.random()<dt*.5*f)ring(b.x+rnd(-2,2),b.z+rnd(-2,2),.6)}
      for(const o of LA){o.o.position.y+=o.v*dt;o.o.position.x+=Math.sin(clock*.4+o.a)*dt*.35+dt*.12;o.o.position.z+=Math.cos(clock*.33+o.a)*dt*.3;o.o.children[1].quaternion.copy(W.cam.quaternion);if(o.o.position.y>90)o.o.visible=false}}}};

/* ===== 4. Festival ===== */
function weFlat(d,R){const ok=(x,z)=>{let lo=99,hi=-99;for(let i=0;i<20;i++){const q=i<4?3:R,a=i*(i<4?1.57:.393),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,h=walkHeight(X,Z);if(h===null||h<.35||solid(X,Z,.9)||W.docks.some(k=>onDock(k,X,Z,1)))return 0;lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<2.1};
  for(const[T,far]of[[R,60],[R*.85,60],[R*.7,48],[R,120],[R*.7,120]]){R=T;for(let r=14;r<far;r+=3)for(let i=0;i<26;i++){const a=i*.2417+r,x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r;if(Math.hypot(x-W.shopPos.x,z-W.shopPos.z)<R+5||Math.hypot(x-W.marketPos.x,z-W.marketPos.z)<R+4)continue;if(ok(x,z))return[x,z,R]}}return[d.x-d.dx*14,d.z-d.dz*14,6]}
WEB.festival=(e,g)=>{const d=weDk(e),[cx,cz,R]=weFlat(d,9),yA=Math.atan2(d.x-cx,d.z-cz);WE.site={x:cx,z:cz,r:R+3,a:[cx+Math.sin(yA)*R*.75,cz+Math.cos(yA)*R*.75,yA]};weFwMk(g);
  const wd=weM('#7a5232',{shininess:10}),so=weSoft(),gy=(x,z)=>walkHeight(x,z)??ground(x,z),bx=[];const st=(a,b)=>weM('#fff',{side:THREE.DoubleSide,emissive:0x443322,map:weTex(128,32,k=>{for(let i=0;i<8;i++){k.fillStyle=i%2?a:b;k.fillRect(i*16,0,16,32)}})}),glow=weBM('#ffb45a',{map:so,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  /* mâts et guirlandes */
  const po=[],bg=weGeo(new THREE.SphereGeometry(.075,8,6)),BC=['#ffd23f','#ff6a5a','#6ae0ff','#8aff9a','#ff9ae8'],BL=[];for(let i=0;i<6;i++){const a=yA+.52+i*1.047,x=cx+Math.sin(a)*R,z=cz+Math.cos(a)*R,y=gy(x,z);weMesh(g,weGeo(new THREE.CylinderGeometry(.05,.07,4.6,8)),wd,x,y+2.3,z);const fl=weMesh(g,weGeo(new THREE.ConeGeometry(.16,.7,3)),weM(BC[i%5],{side:THREE.DoubleSide,emissive:0x331111}),x+.3,y+4.45,z,0,0,-1.57);fl.castShadow=false;po.push([x,y+4.4,z])}
  const wm=weR(new THREE.LineBasicMaterial({color:'#2a2018'})),wire=(A,B,sag)=>{const p=[];for(let i=0;i<=16;i++){const u=i/16,q=new THREE.Vector3(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-sag*4*u*(1-u),A[2]+(B[2]-A[2])*u);p.push(q);if(i%2&&i<16)BL.push(q)}g.add(new THREE.Line(weGeo(new THREE.BufferGeometry().setFromPoints(p)),wm))};const cy=gy(cx,cz),top=[cx,cy+6.4,cz];po.forEach((p,i)=>{wire(p,po[(i+1)%6],.55);wire(p,top,.4)});weMesh(g,weGeo(new THREE.CylinderGeometry(.08,.12,6.5,10)),wd,cx,cy+3.2,cz);
  const bl=new THREE.InstancedMesh(bg,weBM('#fff',{fog:false}),BL.length),M=new THREE.Matrix4();BL.forEach((p,i)=>{bl.setMatrixAt(i,M.makeTranslation(p.x,p.y-.08,p.z));bl.setColorAt(i,new THREE.Color(BC[i%5]))});WE.res.push(bl);bl.frustumCulled=false;g.add(bl);
  const hg=weR(new THREE.PointsMaterial({size:.8,map:so,vertexColors:true,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false})),hG=weGeo(new THREE.BufferGeometry().setFromPoints(BL)),hc=[];BL.forEach((p,i)=>{const c=new THREE.Color(BC[i%5]);hc.push(c.r,c.g,c.b)});hG.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));g.add(new THREE.Points(hG,hg));
  const spot1=(x,z,s)=>{const G1=weGeo(new THREE.CircleGeometry(s,24).rotateX(-Math.PI/2)),p=G1.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gy(x+p.getX(i),z+p.getZ(i))+.06);weMesh(g,G1,glow,x,0,z).castShadow=false};spot1(cx,cz,R*.75);
  /* kiosques : façade tournée vers le centre */
  const KI=[];const ki=(i,n,c1,c2)=>{const a=yA+Math.PI*.5+i*Math.PI*.5,x=cx+Math.sin(a)*(R*.8),z=cz+Math.cos(a)*(R*.8),o=new THREE.Group();o.position.set(x,gy(x,z),z);o.rotation.y=a+Math.PI;g.add(o);const s=st(c1,c2);
    for(const sx of[1,-1])for(const sz of[.8,-.8])weMesh(o,weGeo(new THREE.CylinderGeometry(.045,.045,2.7,8)),wd,sx*1.45,1.35,sz);const ro=weGeo(new THREE.CylinderGeometry(.12,1.45,.85,4,1).rotateY(Math.PI/4).scale(1.62,1,1));weMesh(o,ro,s,0,3.05,0);weMesh(o,weGeo(new THREE.BoxGeometry(3.1,.28,.04)),s,0,2.55,.98);
    weMesh(o,weGeo(new THREE.BoxGeometry(3,.95,.55)),s,0,.47,-.35);weMesh(o,weGeo(new THREE.BoxGeometry(3.2,.07,.75)),wd,0,.98,-.35);const sg=weSign(n,2.7,c1);sg.position.set(0,2.05,-.86);o.add(sg);spot1(x+Math.sin(o.rotation.y)*1.4,z+Math.cos(o.rotation.y)*1.4,3);const C=Math.cos(o.rotation.y),Q=Math.sin(o.rotation.y);w_addBox(x,z,C,Q,-1.55,-.7,1.55,0);bx.push(w_box2[w_box2.length-1]);const k={i,n,o,x:x+Q*1.7,z:z+C*1.7};KI.push(k);return k};
  /* 0 marteau : tour, palet et cloche */
  const k0=ki(0,'MARTEAU','#c4202a','#fff4e0'),tw=new THREE.Group();tw.position.set(1.95,0,.45);k0.o.add(tw);weMesh(tw,weGeo(new THREE.BoxGeometry(.42,3.6,.12)),weM('#fff',{emissive:0x222222,map:weTex(64,512,(c)=>{const q=c.createLinearGradient(0,512,0,0);q.addColorStop(0,'#3f8f5a');q.addColorStop(.6,'#ffd23f');q.addColorStop(1,'#d3222f');c.fillStyle=q;c.fillRect(0,0,64,512);c.fillStyle='#fff';for(let i=1;i<12;i++)c.fillRect(6,i*42,i%3?18:34,4)})}),0,1.8,0);const pu=weMesh(tw,weGeo(new THREE.CylinderGeometry(.1,.1,.09,16)),weM('#ffd23f',{emissive:0x664400}),0,.2,.1,Math.PI/2),be=weMesh(tw,weGeo(new THREE.SphereGeometry(.2,18,10,0,7,0,1.7)),weM('#f2c230',{shininess:140,emissive:0x442a00}),0,3.72,.06);
  const ham=new THREE.Group();ham.position.set(1.2,.5,.8);k0.o.add(ham);weMesh(ham,weGeo(new THREE.CylinderGeometry(.03,.03,1.1,8)),wd,0,.4,0);weMesh(ham,weGeo(new THREE.CylinderGeometry(.13,.13,.36,14)),weM('#5a3a22'),0,.95,0,0,0,1.57);
  /* 1 canards : bassin qui tourne, repère fixe */
  const k1=ki(1,'CANARDS','#1f7fb8','#fff4e0'),pool=new THREE.Group();pool.position.set(0,1.05,-.35);k1.o.add(pool);weMesh(pool,weGeo(new THREE.CylinderGeometry(.62,.6,.16,30,1,true)),weM('#f2f2ea',{side:THREE.DoubleSide}),0,.05,0);weMesh(pool,weGeo(new THREE.CircleGeometry(.6,30).rotateX(-Math.PI/2)),weM('#3fb6d8',{shininess:140,emissive:0x0a3040}),0,.06,0);const du=new THREE.Group();pool.add(du);const dy=weM('#ffd23f',{emissive:0x4a3600}),dg=weM('#ff4a5a',{emissive:0x500a10}),sg=weGeo(new THREE.SphereGeometry(1,14,10)),kb=weM('#ff8a1e');
  const nd=6;for(let i=0;i<nd;i++){const a=i/nd*6.283,o=new THREE.Group(),m=i===0?dg:dy;o.position.set(Math.sin(a)*.42,.1,Math.cos(a)*.42);o.rotation.y=a+Math.PI/2;weMesh(o,sg,m,0,.02,0).scale.set(.07,.055,.1);weMesh(o,sg,m,0,.1,.06).scale.setScalar(.045);weMesh(o,sg,kb,0,.095,.11).scale.set(.022,.012,.03);du.add(o)}
  const hk=weMesh(pool,weGeo(new THREE.ConeGeometry(.045,.14,10)),weM('#fff',{emissive:0x666666}),0,.42,.42,Math.PI);
  /* 2 poches : planche trouée */
  const k2=ki(2,'POCHES','#2a8a4a','#fff4e0'),pb=new THREE.Group();pb.position.set(0,1.03,-.5);k2.o.add(pb);const bd1=weMesh(pb,weGeo(new THREE.BoxGeometry(1.7,.75,.05)),weM('#f2dcae',{emissive:0x2a2010}),0,.4,0,-.35);const tgt=weMesh(bd1,weGeo(new THREE.CircleGeometry(.14,22)),weBM('#101810'),0,0,.03);const bag=weMesh(k2.o,sg,weM('#d3222f',{emissive:0x300808}),0,1,1);bag.scale.set(.09,.05,.09);bag.visible=false;
  /* mortiers au centre */
  const mo=new THREE.Group();mo.position.set(cx+Math.sin(yA)*1.6,0,cz+Math.cos(yA)*1.6);mo.position.y=gy(mo.position.x,mo.position.z);g.add(mo);weMesh(mo,weGeo(new THREE.BoxGeometry(1.5,.16,.6)),wd,0,.08,0);for(let i=0;i<4;i++)weMesh(mo,weGeo(new THREE.CylinderGeometry(.13,.13,.75,14,1,true)),weM(BC[i],{side:THREE.DoubleSide,emissive:0x221100}),-.54+i*.36,.5,0,(i%2-.5)*.18);
  const Z={g:null,fu:0,n:0,cd:0,fin:0,sq:{}};const done=(p,m)=>{Z.g=null;Z.cd=clock+.7;weJauge('');if(p){Z.fu++;weAdd(p);sfx(p>2?'win':'bell');toast(`${m} +${p} étoile${p>1?'s':''}, et une fusée !`,1500)}else{sfx('lose');toast(m,1300)}};
  const near3=()=>{if(S.boat||S.riding||G.ride)return null;if(Math.hypot(pl.x-mo.position.x,pl.z-mo.position.z)<2.5)return'mo';for(const k of KI)if(Math.hypot(pl.x-k.x,pl.z-k.z)<2.3)return k;return null};
  const shot1=(sd,k)=>{weRocket(mo.position.x,mo.position.y+1,mo.position.z,sd,k)};
  return{off(){w_box2=w_box2.filter(b=>!bx.includes(b))},keep:()=>Math.min(99,Z.fu),back(v){Z.fu=v||0},
    txt:()=>Z.fu?`${Z.fu} fusée${Z.fu>1?'s':''} à allumer aux mortiers, au centre.`:'Joue aux kiosques pour gagner étoiles et fusées.',
    hint(){const q=near3();if(!q)return S.boat||S.riding?null:Z.fu?'Va aux mortiers, au centre, allumer tes fusées':'Va jouer à un kiosque : marteau, canards ou poches';if(Z.g)return weKy()+(Z.g.i===1?' quand un canard passe sous la pointe':Z.g.i===2?' quand la poche vise le trou':' au plus fort');if(q==='mo')return Z.fu?weKy()+' pour allumer une fusée':'Gagne des fusées aux kiosques';return weKy()+' pour jouer : '+q.n.toLowerCase()},
    use(){const q=near3();if(!q)return false;if(clock<Z.cd)return true;if(q==='mo'){if(!Z.fu){toast('Gagne des fusées aux kiosques.',1300);return true}Z.fu--;Z.n++;Z.cd=clock+.45;WE.x[0]=Z.n;shot1(e.seed+Z.n*17+(parseInt(WE.u,36)%9999),1);weAdd(1);return true}
      if(!Z.g){Z.g={i:q.i,t:0,z:.2+Math.random()*.6};sfx('click');return true}if(Z.g.i!==q.i){Z.g=null;return true}
      if(q.i===0){const p=Z.g.p;Z.h=p;Z.ht=clock;ham.rotation.x=1.2;sfx('plop');done(p>.93?3:p>.75?2:p>.5?1:0,p>.93?'Ding ding !':p>.5?'Bon coup !':'Trop mou.')}
      else if(q.i===1){let b=9,w=0;for(let i=0;i<nd;i++){const a=Math.abs(Math.atan2(Math.sin(i/nd*6.283+du.rotation.y),Math.cos(i/nd*6.283+du.rotation.y)));if(a<b){b=a;w=i}}Z.dk=clock;done(b<.16?(w===0?3:2):b<.27?1:0,b<.27?(w===0?'Le canard rouge !':'Pogné !'):'Raté, entre deux canards.')}
      else{const x=Math.abs(Z.g.p-Z.g.z);Z.bg=clock;Z.bx=(Z.g.p-.5)*1.5;done(x<.035?3:x<.09?2:x<.15?1:0,x<.15?(x<.035?'En plein centre !':'Dedans !'):'À côté.')}return true},
    peer(o,D){const n=D.x[0]||0,p=Z.sq[D.u];if(p!==undefined&&n>p)for(let i=0;i<Math.min(2,n-p);i++)shot1(e.seed+(p+i+1)*17+(parseInt(D.u,36)%9999),1);Z.sq[D.u]=n},
    marks:()=>[...KI.map(k=>({x:k.x,z:k.z,c:'#6ae0ff',t:'pt',n:k.n})),{x:mo.position.x,z:mo.position.z,c:'#ff6a5a',t:'pt',n:'Mortiers'}],
    fin(){Z.g=null},
    tick(dt,t,ph){bl.material.color.setScalar(.85+.15*Math.sin(clock*4));glow.opacity=.3+.04*Math.sin(clock*3);du.rotation.y+=dt*1.15;hk.position.y=.42-(Z.dk&&clock-Z.dk<.5?Math.sin((clock-Z.dk)/.5*3.14)*.24:0);ham.rotation.x=lerp(ham.rotation.x,-.5,Math.min(1,dt*3));
      if(Z.ht){const u=(clock-Z.ht)/.9;pu.position.y=.2+(u<1?Math.sin(Math.min(1,u)*Math.PI)*3.3*Z.h:0);if(u>.5&&Z.h>.93&&!Z.bl){Z.bl=1;sfx('bell')}if(u>=1){Z.ht=0;Z.bl=0}}be.rotation.z=Z.bl?Math.sin(clock*40)*.2:0;
      if(Z.bg){const u=(clock-Z.bg)/.55;bag.visible=u<1.8;bag.position.set(Z.bx*Math.min(1,u),1.1+Math.sin(Math.min(1,u)*Math.PI)*.7+.25*Math.min(1,u),1.2-1.62*Math.min(1,u));if(u>1.8)Z.bg=0}
      if(Z.g){const G2=Z.g;G2.t+=dt;if(near3()!==KI[G2.i]||ph!=='on'){Z.g=null;weJauge('')}else if(G2.i===1)weJauge('Attends qu\'un canard passe sous la pointe');else{const v=G2.i?1.25:1.7,u=G2.t*v%2;G2.p=u<1?u:2-u;if(!G2.i)G2.p=G2.p**1.5;tgt.position.x=(G2.z-.5)*1.5;weJauge(`${G2.i?'Vise le vert':'Au plus fort !'}<div><i class="z" style="left:${G2.i?(G2.z-.09)*100:75}%;width:${G2.i?18:25}%"></i><i class="m" style="left:${(G2.p*100).toFixed(1)}%"></i></div>`)}}
      // bouquet final, pareil pour tous
      if(ph==='on'&&t>e.d-24){const n=Math.floor((t-(e.d-24))/(WE.won?.38:.9));if(n>Z.fin){Z.fin=n;shot1(e.seed*3+n,WE.won?1.5:1);if(WE.won&&n%3===0)shot1(e.seed*5+n,1)}}}}};

/* ===== 5. Course ===== */
function weLoop(e,d){const ice=!!w_ice,ok=(x,z)=>ice?height(x,z)<-.2&&w_ice.at(x,z)>.12&&!solid(x,z,1.6)&&!W.docks.some(k=>onDock(k,x,z,4)):height(x,z)<-1.1&&!W.docks.some(k=>onDock(k,x,z,7)),ray=(x,z,a)=>{let r=0;while(r<120&&ok(x+Math.cos(a)*r,z+Math.sin(a)*r))r+=4;return r};let best=null,bs=0;
  for(let r=30;r<=190;r+=16)for(let i=0;i<13;i++){const a=Math.atan2(d.dz,d.dx)+(i-6)*.2,x=d.ex+Math.cos(a)*r,z=d.ez+Math.sin(a)*r;if(!ok(x,z))continue;let m=1e9,s=0;for(let k=0;k<10;k++){const q=ray(x,z,k*.6283);m=Math.min(m,q);s+=Math.min(90,q)}const v=m*2+s/10-r*.18;if(v>bs){bs=v;best=[x,z]}}
  if(!best)best=weWater(d,40,60);const n=10,R=[];for(let k=0;k<n;k++)R.push(clamp(ray(best[0],best[1],k*.6283)*.72,14,82));const rg=weRng(e.seed);for(let k=0;k<n;k++)R[k]*=.78+.22*rg();for(let p=0;p<2;p++){const q=[...R];for(let k=0;k<n;k++)R[k]=Math.min(R[k],(q[(k+n-1)%n]+q[k]*2+q[(k+1)%n])/4*1.05)}
  return{x:best[0],z:best[1],G:R.map((r,k)=>({x:best[0]+Math.cos(k*.6283)*r,z:best[1]+Math.sin(k*.6283)*r}))}}
WEB.course=(e,g)=>{const d=weDk(e),ice=!!w_ice,Lp=weLoop(e,d),P=Lp.G,n=P.length;WE.site={x:Lp.x,z:Lp.z,r:4};
  const m1=weM('#ffd23f',{emissive:0x5a4000,shininess:70}),m2=weM('#ff5a2e',{emissive:0xa02a00,shininess:70}),m3=weM('#5fb890',{emissive:0x0c3020}),cy1=weGeo(new THREE.CylinderGeometry(.42,.55,3.4,16)),ar=weGeo(new THREE.TorusGeometry(5.6,.3,10,34,Math.PI)),fl=weTex(256,32,k=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){k.fillStyle=(i+j)%2?'#111':'#fff';k.fillRect(i*8,j*8,8,8)}}),fm=weBM('#fff',{map:fl,side:THREE.DoubleSide});
  P.forEach((p,k)=>{const a=P[(k+n-1)%n],b=P[(k+1)%n];p.h=Math.atan2(a.x-b.x,a.z-b.z);p.o=new THREE.Group();p.o.rotation.y=p.h;g.add(p.o);p.m=[-1,1].map(s=>weMesh(p.o,cy1,m1,s*5.6,1.3,0));p.m.push(weMesh(p.o,ar,m1,0,2.9,0));if(!k){const f=weMesh(p.o,weGeo(new THREE.PlaneGeometry(9.5,1.2)),fm,0,7.4,0)}});
  const cv=weMesh(g,weGeo(new THREE.ConeGeometry(1.1,2.4,4)),weBM('#ff7a2e',{fog:false}),0,12,0,Math.PI);const Z={i:0,t0:0,b:0,best:0,go:0};
  const mine=()=>ice?S.riding:S.boat,sx=d.ex,sz=d.ez,sp=SPOT.add({x:d.x+d.dx*d.len*.72,z:d.z+d.dz*d.len*.72,r:7,ok:()=>weOn()&&!mine(),t:()=>'prendre '+(ice?'une motoneige prêtée':'une motomarine prêtée'),go(){take()}});WE.spots=[sp];
  const take=()=>{const p=P[Z.i],q=P[(Z.i+n-1)%n],k=ice?16:18,D=Math.hypot(q.x-p.x,q.z-p.z)||1,x=p.x+(q.x-p.x)/D*Math.min(k,D*.8),z=p.z+(q.z-p.z)/D*Math.min(k,D*.8),h=Math.atan2(x-p.x,z-p.z);if(lineBusy())return;if(ice){setVeh('motoneige');vh.x=x;vh.z=z;vh.h=h;vh.v=vh.vy=vh.st=vh.rx=vh.rz=0;vh.y=ground(x,z);S.riding='motoneige';pl.yaw=h;pl.pitch=-.12}else{BK.on=0;G.takeHelm('jet',x,z,h);pl.pitch=-.1}Z.t0=0;toast('Suis les arches orange !',1800)};
  return{keep:()=>Math.round(Z.best),back(v){if(v>50&&v<9e3){Z.best=v;WE.x[1]=v}},
    txt:()=>!mine()?'Prends '+(ice?'une motoneige':'une motomarine')+' au bout du quai.':`Porte ${Z.i+1} sur ${n}${Z.t0?`, tour ${nf(weT()-Z.t0,0)} s`:''}${Z.best?`, meilleur ${nf(Z.best/10,1)} s`:''}`,
    marks:()=>P.map((p,k)=>({x:p.x,z:p.z,c:k===Z.i?'#ff5a2e':'#ffd23f',t:k===Z.i?'but':'pt',n:'Porte '+(k+1)})),
    peer(o,D){if(!(D.x[1]>=80))o.b=0},
    tick(dt,t,ph){P.forEach((p,k)=>{p.o.position.set(p.x,ice?ground(p.x,p.z)-.1:waveAt(p.x,p.z)*.8-.2,p.z);const m=ph==='on'&&k===Z.i?m2:k<Z.i?m3:m1;if(p.m[0].material!==m)p.m.forEach(q=>q.material=m)});const p=P[Z.i];cv.visible=ph!=='fin';cv.position.set(p.x,11.5+Math.sin(clock*3)*.6,p.z);cv.rotation.y=clock*2;
      if(ph==='on'&&WE.j&&mine()){const x=ice?vh.x:bt.x,z=ice?vh.z:bt.z,a=(x-p.x)*Math.cos(p.h)-(z-p.z)*Math.sin(p.h),b=(x-p.x)*Math.sin(p.h)+(z-p.z)*Math.cos(p.h);if(Math.abs(a)<6.2&&Math.abs(b)<2.6){sfx('bell');if(!Z.i){if(Z.t0){const T=Math.round((t-Z.t0)*10);if(!Z.best||T<Z.best){Z.best=T;WE.x[1]=T;toast('Meilleur tour : '+nf(T/10,1)+' s',2200)}}Z.t0=t}Z.i=(Z.i+1)%n;weAdd(1)}}}}};

/* ===== 6. Trésor : un indice par joueur, les cercles se croisent sur la carte ===== */
const weDu=n=>/^(Quai|Ponton|Port|Grand|Havre|Marché)\b/.test(n)?'du '+n[0].toLowerCase()+n.slice(1):/^(Pass|Cale|Cache)/.test(n)?'de la '+n[0].toLowerCase()+n.slice(1):'de '+n;
WEB.tresor=(e,g)=>{const d=W.docks[0],r=weRng(e.seed),C=[],bx=d.x-d.dx*4,bz=d.z-d.dz*4,reach=(x,z)=>{const D=Math.hypot(x-bx,z-bz),n=Math.ceil(D/2);let h0=walkHeight(bx,bz)??.6;for(let i=1;i<=n;i++){const h=walkHeight(bx+(x-bx)*i/n,bz+(z-bz)*i/n);if(h===null||Math.abs(h-h0)>1.6)return 0;h0=h}return 1};
  for(let i=0;i<2600&&C.length<8;i++){const a=r()*6.283,q=26+r()*(i>1400?60:92),x=bx+Math.cos(a)*q,z=bz+Math.sin(a)*q,h=ice1(x,z);if(h===null||solid(x,z,1.1)||C.some(c=>Math.hypot(c.x-x,c.z-z)<(i>1400?9:18))||!reach(x,z))continue;C.push({x,z})}
  function ice1(x,z){const h=walkHeight(x,z);return h===null||h<(w_ice?-9:.5)||W.docks.some(k=>onDock(k,x,z,3))?null:h}
  WE.site={x:d.x-d.dx*3,z:d.z-d.dz*3,r:115,a:[bx,bz,Math.atan2(d.dx,d.dz)]};
  const cp=W.casinoF?W.casinoPos:W.docks[2]||W.docks[1],LM=[[d.x,d.z,weDu(d.n)],[cp.x,cp.z,W.casinoF?'du casino':weDu(cp.n)],[W.docks[1].x,W.docks[1].z,weDu(W.docks[1].n)]],DR=['à l\'est','au sud-est','au sud','au sud-ouest','à l\'ouest','au nord-ouest','au nord','au nord-est'];
  const wd=weM('#7a4a22',{shininess:18}),go1=weM('#f2c230',{shininess:140,emissive:0x5a3c00}),dirt=weM('#5a4028',{shininess:2}),xm=weBM('#d3222f',{side:THREE.DoubleSide}),so=weSoft(),bG=weGeo(new THREE.BoxGeometry(1,.45,.62)),lG=weGeo(new THREE.CylinderGeometry(.31,.31,1,18,1,false,0,Math.PI).rotateZ(Math.PI/2)),bar1=weGeo(new THREE.BoxGeometry(.09,.5,.66)),coin=weGeo(new THREE.CylinderGeometry(.07,.07,.02,12)),dG=weGeo(new THREE.SphereGeometry(1,14,8,0,7,0,1.57).scale(1,.35,1)),xG=weGeo(new THREE.PlaneGeometry(1.7,.24).rotateX(-Math.PI/2)),gl1=weBM('#ffd97a',{map:so,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false});
  const O=C.map((c,i)=>{const y=walkHeight(c.x,c.z)??ground(c.x,c.z),o=new THREE.Group();o.position.set(c.x,y,c.z);g.add(o);const X=new THREE.Group();o.add(X);weMesh(X,dG,dirt).castShadow=false;for(const s of[1,-1])weMesh(X,xG,xm,0,.4,0,0,s*.785).castShadow=false;const ch=new THREE.Group();o.add(ch);ch.visible=false;weMesh(ch,bG,wd,0,.23,0);const lid=new THREE.Group();lid.position.set(0,.45,-.31);ch.add(lid);weMesh(lid,lG,wd,0,0,.31);for(const s of[-.32,.32]){weMesh(ch,bar1,go1,s,.23,0)}weMesh(ch,weGeo(new THREE.BoxGeometry(.16,.18,.05)),go1,0,.36,.32);for(let k=0;k<16;k++)weMesh(ch,coin,go1,(r()-.5)*.8,.46+r()*.09,(r()-.5)*.45,r()*.6,0,r()*.6);const s=new THREE.Sprite(weR(new THREE.SpriteMaterial({map:so,color:'#ffd97a',transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false})));s.scale.setScalar(3.2);s.position.y=.8;ch.add(s);return{o,X,ch,lid,t:0}});
  const Z={m:0,c:0,t0:0,dig:0,at:-9,on:clock};const cur=()=>{let i=0;while(i<C.length&&Z.m>>i&1)i++;return i},has=()=>{const s=new Set(),n=(parseInt(WE.u||'0',36)+Z.c)%4,t=clock-Z.t0;s.add(n);for(const q of WE.seen.values())if(q.on&&Number.isInteger(q.x[1])&&q.x[1]>=0&&q.x[1]<4)s.add(q.x[1]);for(let i=1;i<4;i++)if(t>35*i)s.add((n+i)%4);return s};
  const open1=(i,me)=>{if(Z.m>>i&1)return;Z.m|=1<<i;Z.c=cur();Z.t0=clock;O[i].t=clock;WE.x[0]=Z.m;if(weOn()&&Z.live){weAdd(me?6:2);sfx('win');toast(me?'Tu as déterré un coffre !':'Un ami a déterré un coffre !',2200)}};
  const dist=()=>{const c=C[Z.c];return c?Math.hypot(c.x-pl.x,c.z-pl.z):1e3};
  return{but:N=>Math.min(C.length,4+Math.min(4,N)),tot:()=>weBits(Z.m),keep:()=>Z.m,back(v){for(let i=0;i<C.length;i++)if(v>>i&1){Z.m|=1<<i}Z.c=cur();WE.x[0]=Z.m;Z.t0=clock;Z.live=1;WE.x[1]=(parseInt(WE.u||'0',36)+Z.c)%4},
    // un coffre annoncé par un ami ne compte que si cet ami est vraiment dessus, ou si on vient d'arriver
    peer(o,D,q){const m=(D.x[0]||0)&~Z.m;if(!m)return;const fresh1=clock-Z.on<12;for(let i=0;i<C.length;i++)if(m>>i&1&&(i===Z.c||fresh1)){if(fresh1||Math.hypot(q.s.x-C[i].x,q.s.z-C[i].z)<14&&clock-(o.lt||-9)>4){o.lt=clock;open1(i,0)}break}},
    txt(){if(Z.c>=C.length)return'Tous les coffres sont ouverts !';const D=dist(),s=has(),c=C[Z.c],l=[];s.forEach(i=>{if(i<3)l.push(`${Math.round(Math.hypot(c.x-LM[i][0],c.z-LM[i][1]))} m ${LM[i][2]}`);else l.push(DR[Math.round(Math.atan2(c.z-d.z,c.x-d.x)/.7854+8)%8]+' du quai')});return`Coffre ${Z.c+1} : ${l.join(' ; ')}. <b style="color:#ffe27a">${D>60?'Glacial':D>35?'Froid':D>18?'Tiède':D>8?'Chaud':'Brûlant'}</b>`},
    hint(){return S.boat||S.riding?null:dist()<3.2?Z.dig?'Tu creuses…':weKy()+' pour creuser':'Les cercles de la mini-carte se croisent sur le coffre'},
    use(){if(dist()>=3.2||S.riding||S.boat)return false;if(!Z.dig){Z.dig=clock+1.6;sfx('drag')}return true},
    marks(){const c=C[Z.c];if(!c||WE.ph!=='on'||!WE.j)return[];const s=has(),l=[];s.forEach(i=>{if(i<3)l.push({x:LM[i][0],z:LM[i][1],r:Math.hypot(c.x-LM[i][0],c.z-LM[i][1]),c:['#ff5a3c','#6ae0ff','#7dff9a'][i],t:'zone'})});return l},
    tick(dt,t,ph){WE.x[1]=(parseInt(WE.u||'0',36)+Z.c)%4;const D=dist();O.forEach((o,i)=>{const op=Z.m>>i&1;o.X.visible=!op&&i===Z.c&&ph==='on'&&WE.j&&D<11;o.ch.visible=!!op;if(op){const u=Math.min(1,(clock-o.t)/1.1);o.ch.position.y=-.5+.5*u;o.lid.rotation.x=-1.9*clamp((clock-o.t-.7)/.6,0,1)}});
      if(Z.dig){if(D>=3.6||ph!=='on')Z.dig=0;else{if(Math.random()<dt*6)sfx('step');weJauge(`Tu creuses<div><i class="f z" style="width:${clamp(100-(Z.dig-clock)/1.6*100,0,100).toFixed(0)}%"></i></div>`);if(clock>Z.dig){Z.dig=0;weJauge('');open1(Z.c,1)}}if(!Z.dig)weJauge('')}}}};

/* ===== 7. Invasion : vagues de bêtes partagées, chacune prise une seule fois ===== */
function weCrab(){const L1=[],P=(g,c,m)=>L1.push({g,c,m}),bo=(v,c)=>c.set('#4f8f2e').multiplyScalar(.72+.5*noise(v.x*30+3,v.z*30)),le='#6fa03a';P(w_sph(.2,14,10),bo,w_M(0,.17,0,0,0,0,1.25,.5,.95));for(let i=0;i<5;i++)for(const s of[1,-1])P(new THREE.ConeGeometry(.022,.06,5),'#86b84a',w_M(s*(.12+i*.024),.19,-.16+i*.045,0,0,-s*1.2));
  for(const s of[1,-1]){for(let i=0;i<4;i++){const z=-.08+i*.08;P(w_cyl(.018,.024,.2,6),le,w_M(s*.3,.2,z*1.4,0,0,s*1.15));P(w_cyl(.008,.018,.22,6),le,w_M(s*.43,.1,z*1.9,0,0,-s*.45))}
    P(w_cyl(.03,.035,.18,7),'#8fae3a',w_M(s*.24,.18,-.2,.9,0,s*.5));P(w_sph(.075,10,8),'#c9702e',w_M(s*.3,.2,-.33,0,0,0,.8,.7,1.3));P(new THREE.ConeGeometry(.03,.14,6),'#c9702e',w_M(s*.27,.23,-.45,-1.57));P(new THREE.ConeGeometry(.024,.12,6),'#e0a060',w_M(s*.33,.18,-.45,-1.57));P(w_cyl(.009,.009,.08,5),le,w_M(s*.06,.29,-.16));P(w_sph(.022,8,6),'#0c0f0c',w_M(s*.06,.33,-.16))}return w_merge(L1)}
WEB.invasion=(e,g)=>{const d=W.docks[0],NB=18,WV=40,bx=d.x-d.dx*3,bz=d.z-d.dz*3;WE.site={x:bx,z:bz,r:48,a:[bx,bz,Math.atan2(d.dx,d.dz)]};const G1=weGeo(weCrab()),mt=weM('#fff',{vertexColors:true,shininess:60}),A=[];for(let i=0;i<NB;i++){const m=weMesh(g,G1,mt);m.visible=false;A.push({m,x:0,z:0,g:0,r:0})}
  const so=weSoft(),mk=weBM('#c8ff6a',{map:so,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}),mg=weGeo(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2));A.forEach(q=>q.h=weMesh(g,mg,mk));
  const Z={w:-1,m:0,my:0,sw:0,T0:0};const put=w=>{Z.w=w;Z.m=Z.my=0;WE.x[0]=w;WE.x[1]=0;const r=weRng(e.seed+w*977);A.forEach((q,i)=>{q.g=0;q.ok=0;for(let k=0;k<70;k++){const a=r()*6.283,D=7+r()*30,x=bx+Math.cos(a)*D,z=bz+Math.sin(a)*D,h=walkHeight(x,z);if(h!==null&&h<9&&!solid(x,z,.6)&&!W.docks.some(o=>onDock(o,x,z,.6))){q.x0=x;q.z0=z;q.ok=1;break}}q.a=r()*6.283;q.v=.35+r()*.4;q.big=i===0?1:0;q.m.scale.setScalar(q.big?2.1:1.15+r()*.4)})};
  const grab=(R,cone)=>{let b=-1,bd=R;A.forEach((q,i)=>{if(!q.ok||Z.m>>i&1)return;const dx=q.x-pl.x,dz=q.z-pl.z,D=Math.hypot(dx,dz);if(D<bd&&(!cone||D<1.1||(-Math.sin(pl.yaw)*dx-Math.cos(pl.yaw)*dz)/D>.55)){bd=D;b=i}});return b};
  const take=()=>{if(!weOn()||clock<Z.sw+.42||S.boat||S.riding)return;Z.sw=clock;sfx('cast');const i=grab(3.4,1);if(i>=0){Z.m|=1<<i;Z.my|=1<<i;WE.x[1]=Z.my;A[i].g=clock;sfx('plop');weAdd(A[i].big?3:1);if(A[i].big)toast('Le gros ! +3',1200)}};
  return{tool:'we_epuis',nom:'Épuisette',hold(v){if(v)take()},
    mk(){const h=new THREE.Group(),st=weM('#c9d2d6',{shininess:110}),n=weM('#e9f2ee',{transparent:true,opacity:.75,side:THREE.DoubleSide,map:weTex(64,64,k=>{k.clearRect(0,0,64,64);k.strokeStyle='#fff';k.lineWidth=3;for(let i=0;i<=64;i+=8){k.beginPath();k.moveTo(i,0);k.lineTo(i,64);k.moveTo(0,i);k.lineTo(64,i);k.stroke()}})});n.map.repeat.set(3,2);weMesh(h,weGeo(new THREE.CylinderGeometry(.013,.016,1.1,10)),weM('#2f7d4f'),0,0,-.35,Math.PI/2);weMesh(h,weGeo(new THREE.TorusGeometry(.17,.009,8,30)),st,0,0,-1.06,Math.PI/2);weMesh(h,weGeo(new THREE.SphereGeometry(.17,18,10,0,7,1.57,1.57)),n,0,0,-1.06);h.position.set(.32,-.3,-.35);h.rotation.set(.25,.12,0);return h},
    txt:()=>`Vague ${Z.w+1}. ${A.filter((q,i)=>q.ok&&!(Z.m>>i&1)).length} bêtes en liberté, prochaine vague dans ${Math.max(0,Math.ceil(WV-weT()%WV))} s.`,
    hint:()=>grab(3.4,1)>=0?(touch?'Agir':PAD.on?PAD.hint('use')+' ou '+PAD.hint('cast'):'Clic ou '+kl('KeyE'))+' pour attraper':null,
    use(){if(grab(3.4,1)<0)return false;take();return true},
    peer(o,D){if(D.x[0]===Z.w){const m=(D.x[1]||0)&((1<<NB)-1)&~Z.m;if(m)for(let i=0;i<NB;i++)if(m>>i&1)A[i].g=clock;Z.m|=m}},
    marks:()=>WE.ph==='on'&&WE.j?A.filter((q,i)=>q.ok&&!(Z.m>>i&1)).map(q=>({x:q.x,z:q.z,c:q.big?'#ff7a2e':'#a8e04a',t:'pt',n:'Crabe'})):[],
    tick(dt,t,ph){if(ph==='on'){const w=Math.floor(t/WV);if(w!==Z.w)put(w)}A.forEach((q,i)=>{const got=Z.m>>i&1,u=got?(clock-q.g)/.35:0;q.m.visible=q.h.visible=ph==='on'&&!!q.ok&&u<1;if(!q.m.visible)return;const a=q.a+t*q.v,x=q.x0+Math.cos(a)*1.1+Math.sin(a*.37)*.6,z=q.z0+Math.sin(a*1.3)*1.1,y=Math.max(ground(x,z),walkHeight(x,z)??-9);q.x=x;q.z=z;q.m.position.set(x,y+(got?u*1.2:Math.abs(Math.sin(t*9+i))*.02),z);q.m.rotation.y=a+1.57+Math.sin(t*2+i)*.2;q.h.position.set(x,y+.09,z);if(got)q.m.scale.multiplyScalar(1-dt*3)});
      if(WE.hand){const u=clamp((clock-Z.sw)/.4,0,1),k=Math.sin(u*Math.PI);WE.hand.rotation.set(.25-k*1.0,.12+k*.35,0);WE.hand.position.set(.32-k*.2,-.3+k*.05,-.35-k*.25);WE.hand.visible=!tp}}}};

/* ---------- module ---------- */
MOD({id:'evenement',save:'we',clean:weClean,tab:{t:'Événements',name:'Événements',show:()=>S.opt.evt!==0},view:weView,act(s,id){weAct(s,id)},admin:weAdm,
  leave(){weWipe()},enter(p){const e=WE.ev;if(e&&WE.j&&p!==e.pl){WE.j=0;weS().r=null;weToolOff()}},
  tick(dt){weTick(dt)},
  key(c){if(c!=='Digit0'||!WE.ev||!playing||S.opt.evt===0)return false;if(!WE.j&&WE.hid!==WE.ev.s&&WE.ph!=='fin'){weJoin();return true}if(WE.j&&WE.ph==='fin'){weQuit();return true}return false},
  use(){return weOn()&&WE.t&&WE.t.use?WE.t.use():false},hint(){return weOn()&&WE.t&&WE.t.hint?WE.t.hint():null},
  tools(){return weOn()&&WE.t&&WE.t.tool?[{id:WE.t.tool,n:WE.t.nom}]:[]},toolChange(id){if(id&&/^we_/.test(id)&&WE.t&&WE.t.mk)weHand(WE.t.mk());else{weHand(null);weJauge('');if(WE.t&&WE.t.hold&&WE.t.tool==='we_corde')WE.t.hold(0)}},
  press(){WE.t&&WE.t.hold&&WE.t.hold(1)},release(){WE.t&&WE.t.hold&&WE.t.hold(0)},
  odds(f){return weOn()&&WE.t&&WE.t.odds?WE.t.odds(f):1},stat(n){return n==='touche'&&weOn()&&WE.t&&WE.t.bite?WE.t.bite():0},
  on(t,d){if(t==='catch'&&WE.j&&WE.ev&&d.place===WE.ev.pl){if(!weOpen(d.place)&&d.fish)d.fish.o='lac';if(weOn()&&WE.t&&WE.t.catch&&!d.ill)WE.t.catch(d)}},
  marks(){const e=WE.ev;if(!e||WE.ph==='fin'||S.place!==e.pl||!WE.site)return[];return[{x:WE.site.x,z:WE.site.z,c:'#ffd23f',t:'but',n:WET[e.ty].n},...(WE.t&&WE.t.marks?WE.t.marks():[])]},
  net(){const o={};if(WE.mine&&WE.fo)o.a=[WE.fo.s,WE.fo.d,WE.fo.ty,WE.fo.pl,WE.fo.seed];if(WE.j&&WE.ev&&S.place===WE.ev.pl){o.s=WE.ev.s;o.u=WE.u;o.k=Math.round(WE.k*10)/10;o.x=[WE.x[0]||0,WE.x[1]||0]}return o.a||o.s?o:null},
  netClean(v){if(!v||typeof v!=='object')return null;const o={s:0,u:'',k:0,x:[0,0],a:null};if(Array.isArray(v.a)&&weOkA(v.a,weNow()))o.a=v.a.slice(0,5);
    if(Number.isInteger(v.s)&&v.s>1.6e9&&v.s<4e9&&typeof v.u==='string'&&/^[a-z0-9]{6}$/.test(v.u)&&typeof v.k==='number'&&v.k>=0&&v.k<=1e4){o.s=v.s;o.u=v.u;o.k=v.k;if(Array.isArray(v.x))o.x=[0,1].map(i=>Number.isInteger(v.x[i])&&v.x[i]>=0&&v.x[i]<=1e6?v.x[i]:0)}return o.s||o.a?o:null}});
