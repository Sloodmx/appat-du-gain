/* ============ LE MONDE PARTAGÉ ============
   Heure et météo propres à chaque carte, nuit au vote, boussole, choix de la canne à poser, vocal prêt dès l'arrivée. */
const WM={p:null,h:0,w:'',nw:0,since:0,hold:-1,z:-1,zp:-1,cd:-1,last:0,vx:0,vt:0};
const WMT={foret:[15,7],marais:[19,6],automne:[8,6],toundra:[-14,6],boreal:[9,7],dunes:[18,6],fjord:[10,5],taiga:[7,7],cote:[12,4],pluvial:[11,3],calanque:[25,6],tropique:[29,3],savane:[30,8],alpin:[6,8],jungle:[28,3],karst:[27,4],volcan:[17,6],fantome:[9,3]};
const WMW={savane:[.72,.9,.95],calanque:[.68,.88,.95],tropique:[.58,.76,.96],pluvial:[.18,.48,.84],jungle:[.3,.55,.92],fantome:[.12,.42,.62],fjord:[.32,.64,.84],toundra:[.4,.68,.86],cote:[.38,.68,.86]}; // soleil, nuages, pluie, puis brume
const wmRoll=()=>{const a=WMW[PLACES[S.place].biome]||[.45,.72,.9],r=Math.random();return r<a[0]?'Ensoleillé':r<a[1]?'Nuageux':r<a[2]?'Pluie':'Brume'};
function wmTemp(){const a=WMT[PLACES[S.place].biome]||[14,6];return Math.round(a[0]+(S.place==='toundra'?8:0)+a[1]*Math.sin((S.hour-9)/24*6.283)+({'Ensoleillé':2,'Nuageux':-1,Pluie:-3,Brume:-2}[S.weather]||0)+Math.sin(S.day*2.3+a[0])*2.5)}
const wmOff=id=>{let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))%9973;return 3+h%19}; // décalage horaire de la première visite
const wmS=()=>S.tm&&S.tm.p?S.tm:(S.tm=wmClean(S.tm));
function wmClean(o){const r={c:0,p:{}};if(!o||typeof o!=='object')return r;r.c=num(o.c,0,0,1e9);const q=o.p;if(q&&typeof q==='object')for(const k in PLACES)if(Object.hasOwn(q,k)&&Array.isArray(q[k])){const a=q[k];r.p[k]=[num(a[0],7,0,23.99),['Ensoleillé','Nuageux','Pluie','Brume'].includes(a[1])?a[1]:'Nuageux',num(a[2],5,0,24),num(a[3],0,0,r.c)]}return r}
function wmPlace(){ // changement de carte : je range l'heure de l'ancienne, je retrouve celle de la nouvelle
  const t=wmS(),old=WM.p;WM.p=S.place;WM.since=Math.floor(Date.now()/1e3);WM.z=WM.zp=-1;if(old===null)return;
  t.p[old]=[WM.h,WM.w,Math.max(0,WM.nw),t.c];t.c+=1;const e=t.p[S.place];
  if(e){const d=t.c-e[3];S.hour=(e[0]+d)%24;if(d<e[2]){S.weather=e[1];S.nextW=e[2]-d}else{S.weather=wmRoll();S.nextW=rnd(2,8)}}
  else{S.hour=(WM.h+1+wmOff(S.place))%24;S.weather=wmRoll();S.nextW=rnd(3,8)}
  if(IN&&!IN.on)setTimeout(()=>S.place===WM.p&&CHAT.sys(`${PLACES[S.place].n} : ${hhmm(S.hour)}, ${glWx().toLowerCase()}, ${wmTemp()} °C`),1500)}
/* ---- dormir : la moitié des gens de la carte doit le vouloir ---- */
const wmGens=()=>[...NET.peers.values()].filter(q=>q.s.p===S.place),wmVeut=q=>!!(q.s.xm&&q.s.xm.monde&&q.s.xm.monde.z),wmJour=()=>S.hour>=6&&S.hour<12;
const wmCompte=()=>{const l=wmGens(),n=l.length+1;return{n,v:l.filter(wmVeut).length+(WM.z>clock?1:0),b:Math.ceil(n/2)}};
function wmNuit(me){WM.cd=clock+15;WM.hold=clock+4;WM.zp=clock+3;WM.z=-1;
  if(me)recall();if(S.hour>=6)S.day++;S.hour=6;S.weather=wmRoll();S.nextW=rnd(4,9);
  if(me){toDock();toast('Jour '+S.day+', le café est prêt',2400)}else toast("La nuit est passée. Assez de monde dormait.",2600);save()}
function wmSleep(){
  if(wmJour()){toast("C'est le matin ici. Reviens te coucher après midi.",2400);return}if(clock<WM.cd)return;
  if(WM.z>clock){WM.z=-1;toast('Tu restes debout.',1500);return}
  if(!wmGens().length){wmNuit(1);return}
  WM.z=clock+120;const c=wmCompte();if(c.v>=c.b){wmNuit(1);return}
  toast(`Tu veux dormir : ${c.v} sur ${c.b} nécessaires. Les autres font Carte, Dormir.`,3600)}
function wmVote(){
  for(const q of NET.peers.values()){const z=q.s.p===S.place&&wmVeut(q);if(z&&!q.wmz&&clock>WM.cd&&!(WM.z>clock)&&!wmJour()){const c=wmCompte();if(c.v<c.b)toast(`${q.s.n} veut dormir (${c.v} sur ${c.b}). Pour dire oui : Carte, Dormir.`,4200)}q.wmz=z}
  if(clock<WM.cd||wmJour())return;const c=wmCompte();if(c.v>=c.b&&c.v>0)wmNuit(WM.z>clock&&FS.st!=='fight'&&FS.st!=='catch'&&!IN.on)}
/* ---- boussole ---- */
EXTRAS.push({id:'bousso',n:'Boussole de poche',price:75,lv:1,g:'special',by:'josee',st:['Bande en haut de l\'écran','Montre aussi tes objectifs'],d:"Le nord, le sud, l'est et l'ouest, toujours devant tes yeux. Quand on te dit « va vers l'ouest », tu sais où aller."});
OBJDIR.bousso=[.25,1,.8];OBJ.bousso=g=>{const b=obGold();mdAdd(g,mdCyl(.42,.44,.11,48),b,0,0,0);mdAdd(g,mdCyl(.375,.375,.012,48),mdMat('#f6f0dc',40),0,.056,0);mdAdd(g,new THREE.TorusGeometry(.395,.03,12,48),b,0,.06,0,Math.PI/2);
  for(let i=0;i<16;i++){const a=i*.3927,l=i%4?.035:.085;mdAdd(g,mdBox(.012,.004,l,.001),mdMat(i===8?'#b3202c':'#26343a',30),Math.sin(a)*(.34-l/2),.066,Math.cos(a)*(.34-l/2),0,a,0)}
  for(const s of[1,-1]){const n=mdAdd(g,new THREE.ConeGeometry(.035,.24,4),mdMat(s>0?'#c8202a':'#dfe5e6',70),Math.sin(.5)*-.12*s,.09,Math.cos(.5)*-.12*s);n.rotation.set(-Math.PI/2*s,0,.5*s);n.scale.z=.35}
  mdAdd(g,mdSph(.03,14,10),b,0,.1,0);mdAdd(g,new THREE.TorusGeometry(.075,.016,10,24),b,0,0,-.5,Math.PI/2)};
const wmC=document.createElement('canvas');wmC.id='bousb';wmC.setAttribute('aria-hidden','true');wmC.width=720;wmC.height=92;document.body.append(wmC);
document.head.insertAdjacentHTML('beforeend','<style>#bousb{position:fixed;z-index:3;top:8px;left:50%;width:360px;height:46px;transform:translateX(-50%);pointer-events:none}#bousb.hide{display:none}@media(max-width:900px){#bousb{width:240px;height:31px;top:62px}}</style>');
let wmMk=[],wmMt=0,wmYa=9;
function wmBous(dt){
  const on=!!S.own.bousso&&playing&&!panelOpen&&!IN.on&&FS.st!=='catch';wmC.classList.toggle('hide',!on);if(!on)return;
  if((wmMt-=dt)<0){wmMt=.4;const m=[];try{m.push(...EX.mapMarks())}catch(e){}for(const M of MODS)if(M.marks)m.push(...(modTry(M,'marks',[])||[]));wmMk=m.filter(o=>o.t==='but'||o.t==='zone').slice(0,8);if(W.shopPos)wmMk.push({x:W.shopPos.x,z:W.shopPos.z,c:'#8fd8ff',n:'Quai'});wmYa=9}
  const y=pl.yaw;if(Math.abs(y-wmYa)<.002)return;wmYa=y;const g=wmC.getContext('2d'),W0=720,k=W0/2.6,h=-y,df=a=>Math.atan2(Math.sin(a-h),Math.cos(a-h));g.clearRect(0,0,W0,92);
  const G0=g.createLinearGradient(0,0,W0,0);G0.addColorStop(0,'#08242b00');G0.addColorStop(.18,'#08242bb8');G0.addColorStop(.82,'#08242bb8');G0.addColorStop(1,'#08242b00');g.fillStyle=G0;g.fillRect(0,0,W0,62);
  g.textAlign='center';g.textBaseline='middle';for(let i=0;i<48;i++){const d=df(i*Math.PI/24);if(Math.abs(d)>1.25)continue;const x=W0/2+d*k;g.globalAlpha=Math.min(1,(1.25-Math.abs(d))*3);const n=i%6?null:['N','NE','E','SE','S','SO','O','NO'][i/6];
    if(n){g.font=`800 ${n.length>1?26:38}px Barlow Condensed,sans-serif`;g.fillStyle=n==='N'?'#ff7468':'#fff';g.fillText(n,x,30)}else{g.fillStyle='#ffffff90';const l=i%3?10:18;g.fillRect(x-1.5,31-l/2,3,l)}}
  for(const m of wmMk){const d=df(Math.atan2(m.x-pl.x,-(m.z-pl.z)));const x=W0/2+Math.max(-1.2,Math.min(1.2,d))*k;g.globalAlpha=Math.abs(d)>1.2?.55:1;g.fillStyle=m.c||'#ffd23f';g.beginPath();g.moveTo(x,56);g.lineTo(x-11,74);g.lineTo(x+11,74);g.fill();g.lineWidth=2;g.strokeStyle='#08242b';g.stroke()}
  g.globalAlpha=1;g.fillStyle='#ffe27a';g.beginPath();g.moveTo(W0/2-9,0);g.lineTo(W0/2+9,0);g.lineTo(W0/2,12);g.fill()}
/* ---- choisir la canne qui va sur le support ---- */
const wmLibres=()=>RODS.filter(r=>rodFree(r.id)>0);
function wmPose(){const b=ST.list.filter(o=>o.b!==undefined).length,s=ST.list.length-b,l=wmLibres();
  const ok=!IN.on&&!FS.hole&&(S.boat?(FS.st==='idle'||FS.st==='water')&&b<bkMax(S.boat):!G.ride&&!S.riding&&FS.st==='water'&&s<stMax());
  if(!ok||l.length<2)stPlace();else openT('support')}
MOD({id:'support',tab:{t:'Quelle canne poser ?',name:'Support',show:()=>false},
  view:()=>`<p style="margin-bottom:14px">Choisis celle qui va ${S.boat?'au porte-canne du bateau':'sur le support'}. Elle part avec le leurre que tu as en main : <b>${L[S.lure].n}</b>.</p><div class="grid">${wmLibres().sort((a,b)=>(b.id===S.rod)-(a.id===S.rod)).map(r=>card(r,'rod',[`Résistance ${nf(r.kg,r.kg%1?1:0)} kg`,r.bo?(r.bo[0]==='*'?'Favorise tous les leurres':r.bo.includes(S.lure)||r.bo.includes(L[S.lure].as)?'Favorise ce leurre':''):''],{eq:r.id===S.rod,price:r.id===S.rod?'En main':'',b:`<button class="go" data-act="mod" data-mod="support" data-sub="pose" data-id="${r.id}">Poser celle-ci</button>`})).join('')}</div>`,
  act(s,id){if(s==='pose'&&byId(RODS,id)&&rodFree(id)>0){closePanel();stPlace(id)}}});
/* ---- vocal prêt dès l'arrivée, en appuyant pour parler ---- */
function wmVoc(){if(WM.vx||!playing||!chCfg.auto||!chSrv||!chSrv.me||!NET.on||chV.on||chV.busy||chVocalWhy())return;WM.vx=1;
  chVStart(false).then(()=>{if(!chV.on&&!chMuted.has(chSrv.me))return chVStart(true)}).then(()=>{if(!chV.on)return;CHAT.sys(chV.listen?'Vocal : tu entends les autres. Pour parler, autorise le micro, puis Amis, Vocal.':`Vocal prêt : tiens ${kl('KeyZ')} pour parler. Pour le couper : Amis, Vocal.`);
    if(!chCfg.vu){chCfg.vu=1;chSave();CHAT.sys("La voix passe directement entre joueurs : ils peuvent donc voir ton adresse IP.")}}).catch(()=>{})}
/* ---- modèles : apparences sur la canne et le moulinet ---- */
const wmSk=q=>q&&q.s&&q.s.xm&&q.s.xm.skins||{},wmSkK=q=>{const x=wmSk(q);return(x.R||'')+'.'+(x.M||'')};
function wmRod(g,reelM,rod,reel,x){try{skDress(g,'rod',rod,x.R||null);if(reelM)skDress(reelM,'reel',reel,x.M||null)}catch(e){console.warn('apparence',e)}}
MOD({id:'monde',save:'tm',clean:wmClean,
  tick(dt){const t=performance.now();if(WM.last&&t-WM.last>9e3&&WM.p===S.place)WM.since=Math.floor(Date.now()/1e3);WM.last=t; // parti longtemps : un autre donne l'heure
    if(WM.p!==S.place)wmPlace();WM.h=S.hour;WM.w=S.weather;WM.nw=S.nextW;wmS().c+=dt/60*[.5,1,2][S.opt.day];wmBous(dt)},
  net(){return WM.z>clock||WM.zp>clock?{z:1}:null},netClean:v=>v&&v.z===1?{z:1}:null});
setInterval(()=>{try{if(!playing)return;if(panelOpen)wmC.classList.add('hide');if(WM.p===S.place)wmVote();wmVoc()}catch(e){console.warn('monde',e)}},300);
function wmMien(g,rod){try{wmRod(g,null,rod,S.reel,{R:skSt().eq.R})}catch(e){}return g}
