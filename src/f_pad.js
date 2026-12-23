/* ============ MANETTE ============ */
const gpSET='appat-pad-1',gpCfg={inv:false,sens:1,vib:true};
try{const o=JSON.parse(localStorage.getItem(gpSET))||{};gpCfg.inv=o.inv===true;gpCfg.vib=o.vib!==false;if(o.sens>=.3&&o.sens<=3)gpCfg.sens=+o.sens}catch(e){}
const gpNAMES={xbox:['A','B','X','Y','LB','RB','LT','RT','Affichage','Menu','stick gauche','stick droit','haut','bas','gauche','droite'],ps:['Croix','Rond','Carré','Triangle','L1','R1','L2','R2','Create','Options','stick gauche','stick droit','haut','bas','gauche','droite']};
const gpACT={cast:7,reel:7,strike:0,brake:6,use:2,boat:3,back:1,veh:4,fast:5,shop:9,map:8,talk:11,up:12,down:13,prev:14,next:15,ok:0,close:1,keep:0,release:1,helm:10};
let gpB=[],gpV=[],gpBad=0,gpRep=0,gpRumT=0,gpPh=null,gpFocus=null,gpCast=false,gpUi='',gpWait=false;
const gpDead=(x,y,d=.16)=>{const m=Math.hypot(x,y);if(m<d)return[0,0];const k=Math.min(1,(m-d)/(1-d-.04));return[x/m*k,y/m*k]};
{const s=document.createElement('style');s.textContent='.gpf{outline:4px solid #ffd23f!important;outline-offset:2px}body.pad #cross{width:8px;height:8px}';document.head.append(s)}
function gpGet(){if(gpBad)return null;try{const f=navigator.getGamepads;if(!f){gpBad=1;return null}let r=null;for(const p of navigator.getGamepads())if(p&&p.connected!==false&&p.buttons&&p.buttons.length>=10&&(!r||p.timestamp>r.timestamp))r=p;return r}catch(e){gpBad=2;return null}}
function gpRumble(a,b,ms){if(!gpCfg.vib||!PAD.on)return;try{const p=gpGet(),v=p&&p.vibrationActuator;if(v&&v.playEffect){const r=v.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,a),weakMagnitude:Math.min(1,b),startDelay:0});r&&r.catch&&r.catch(()=>{})}}catch(e){}}
const gpVis=e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
const gpShown=id=>{const e=$(id);return e&&!e.classList.contains('hide')?e:null};
const gpRoot=()=>typeof NET!=='undefined'&&NET.talking()?$('ntsay'):gpShown('start')||gpShown('catch')||(panelOpen?$('panel'):null);
const gpList=r=>[...r.querySelectorAll('button,input,textarea,select,a[href]')].filter(gpVis);
function gpMark(e){if(gpFocus===e)return;if(gpFocus)gpFocus.classList.remove('gpf');gpFocus=e;if(e){e.classList.add('gpf');try{e.focus({preventScroll:true})}catch(x){}e.scrollIntoView&&e.scrollIntoView({block:'nearest',inline:'nearest'})}}
function gpNav(root,dx,dy){
  const L=gpList(root);if(!L.length)return;let c=L.includes(document.activeElement)?document.activeElement:L.includes(gpFocus)?gpFocus:null;
  if(!c){gpMark(root.id==='panel'?root.querySelector('#pbody button:not(:disabled)')||L[0]:L[0]);return}
  if(dx&&c.type==='range'){const s=+c.step||.1;c.value=+c.value+dx*(s<.05?.1:s);for(const n of['input','change'])c.dispatchEvent(new Event(n,{bubbles:true}));return}
  const a=c.getBoundingClientRect(),ax=(a.left+a.right)/2,ay=(a.top+a.bottom)/2;let best=null,bs=1e9;
  for(const e of L){if(e===c)continue;const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,f=dx?dx>0?r.left-a.right:a.left-r.right:dy>0?r.top-a.bottom:a.top-r.bottom;if(f<-4||(dx?(x-ax)*dx:(y-ay)*dy)<=0)continue;
    const gap=dx?Math.max(0,r.top-a.bottom,a.top-r.bottom):Math.max(0,r.left-a.right,a.left-r.right),off=dx?Math.abs(y-ay):Math.abs(x-ax),s=Math.max(0,f)+gap*(dx?6:2)+off*.35;if(s<bs){bs=s;best=e}}
  if(best)gpMark(best)}
function gpCycle(sel,d){const L=[...document.querySelectorAll(sel)].filter(gpVis);if(!L.length)return;const i=Math.max(0,L.findIndex(b=>b.classList.contains('on')));L[(i+d+L.length)%L.length].click()}
const gpDriving=()=>{try{const g=G.net();return !!(g&&g.v)&&!G.ride}catch(e){return false}};
function gpStop(){PAD.move.x=PAD.move.y=0;PAD.throttle=0;self.padReel=null;if(gpCast){gpCast=false;try{release()}catch(e){}}}
const PAD={on:false,kind:'xbox',move:{x:0,y:0},throttle:0,fast:false,
  hint(a){const i=gpACT[a];return i===undefined?'':gpNAMES[PAD.kind][i]},
  rumble:gpRumble,
  tick(dt){
    const p=gpGet();if(!p){if(PAD.on){PAD.on=false;document.body.classList.remove('pad');gpStop();gpMark(null);toast('Manette débranchée',1800)}return}
    const v=[];for(let i=0;i<17;i++){const b=p.buttons[i];v.push(b?typeof b==='number'?b:Math.max(b.value||0,b.pressed&&!b.value?1:0):0)}
    const now=v.map((x,i)=>x>(i===6||i===7?(gpB[i]?.1:.22):.5)),was=gpB,hit=i=>now[i]&&!was[i],ax=p.axes||[];gpB=now;gpV=v;
    const mv=gpDead(ax[0]||0,ax[1]||0),lk=gpDead(ax[2]||0,ax[3]||0,.13);
    if(now.some(Boolean)||mv[0]||mv[1]||lk[0]||lk[1]){if(!PAD.on){PAD.on=true;document.body.classList.add('pad');PAD.kind=/054c|sony|dualsense|dualshock|playstation/i.test(p.id||'')||/^wireless controller/i.test(p.id||'')?'ps':'xbox';if(playing)toast('Manette détectée',1500)}}
    if(!PAD.on)return;
    const root=gpRoot(),ui=root?root.id:'';
    if(ui!==gpUi){gpUi=ui;gpWait=true;gpStop();gpMark(null);if(root&&ui!=='panel')gpNav(root,0,1)} // un bouton tenu ne traverse pas d'un écran à l'autre
    if(gpWait){if(now.slice(0,10).some(Boolean))return;gpWait=false}
    if(root){PAD.move.x=PAD.move.y=0;PAD.throttle=0;gpMenu(root,ui,now,hit,mv,lk,dt);return}
    if(!playing)return;
    /* en jeu */
    const drive=gpDriving();PAD.move.x=mv[0];PAD.move.y=-mv[1];PAD.fast=now[5];
    PAD.throttle=drive?v[7]-v[6]:0;
    if(lk[0]||lk[1]){const k=2.7*gpCfg.sens*dt/.0021/(S.opt.sens||1),c=x=>Math.sign(x)*Math.pow(Math.abs(x),1.7);look(c(lk[0])*k,c(lk[1])*k*.75*(gpCfg.inv?-1:1))}
    const hp=!drive&&!IN.on&&htPad(now,hit);
    if(!drive){
      if(now[7]&&!gpCast){gpCast=true;press()}else if(!now[7]&&gpCast){gpCast=false;release()}
      self.padReel=gpCast?Math.min(1,Math.max(.12,(v[7]-.1)/.85)):null;
      if(IN.on){if(hit(0))inUse()}else if(hit(0)&&FS.st==='idle'&&!S.boat)jump();else if(!hp&&(hit(0)||hit(6)))strike();
    }else if(gpCast){gpCast=false;release();self.padReel=null}
    if(hit(12))adjust(1);if(hit(13))adjust(-1);if(!hp){if(hit(14))G.nextLure(-1);if(hit(15))G.nextLure(1)}
    gpRep=(now[12]||now[13])?gpRep+dt:0;if(gpRep>.45){gpRep=.33;adjust(now[12]?1:-1)}
    if(hit(2))useKey();if(hit(3))boatKey();if(hit(4))S.boat?bkCru():vehKey();
    if(hit(1)){if(FS.st==='water'||FS.st==='fight'||FS.st==='fly')quickBack();else if(G.ride)G.unboard();else if(drive)vehKey();else if(TOOL.cur)quickBack()}
    if(hit(9))openT('sac');if(hit(8))openT('map');
    if(typeof NET!=='undefined'){if(hit(11))NET.talk(true);if(hit(10)){if(G.ride||NET.askFrom)NET.helm();else if(S.boat)stPlace();else bkCrouch()}}
    gpFeel(dt);
  },
  view(){const h=PAD.hint,R=[['Stick gauche','Marcher, naviguer, diriger'],['Stick droit','Regarder'],[h('cast'),'Tenir pour charger, relâcher pour lancer, puis mouliner. Plus tu appuies, plus tu moulines vite.'],[h('strike')+' ou '+h('brake'),'Ferrer. '+h('brake')+' freine en véhicule, '+h('cast')+' accélère.'],['Croix haut et bas','Frein du moulinet pendant le combat, profondeur du flotteur sinon'],['Croix gauche et droite','Changer de leurre. Avec une arme : recharger, outil suivant'],[h('fast')+' et croix droite','Sortir ton arme ou un outil'],[h('brake')+' avec une arme','Viser, tenir enfoncé'],[h('use'),'Parler, interagir'],[h('boat'),'Embarquer ou débarquer'],[h('veh'),'Prendre ou laisser un véhicule'],[h('back'),'Descendre, fermer'],[h('fast'),'Mouliner plus vite, courir'],[h('shop')+' / '+h('map'),'Boutique / carte'],['Clic du stick droit','Phrases rapides'],['Clic du stick gauche','Demander ou donner la barre']];
    return `<h3 class="sec">Manette</h3><p style="margin-bottom:10px">${gpBad?"Ce navigateur ne donne pas accès aux manettes ici. Essaie d'ouvrir le jeu dans son propre onglet.":PAD.on?'Manette active.':'Branche une manette Xbox ou PlayStation, puis appuie sur un bouton.'}</p>
<label for="gpsens">Vitesse du regard<input type="range" id="gpsens" min=".3" max="3" step=".1" value="${gpCfg.sens}"></label><div class="row" style="margin-bottom:14px"><button data-pad="inv" aria-pressed="${gpCfg.inv}">Axe vertical ${gpCfg.inv?'inversé':'normal'}</button><button data-pad="vib" aria-pressed="${gpCfg.vib}">Vibrations ${gpCfg.vib?'activées':'coupées'}</button></div>
<div class="keys">${R.map(r=>`<b>${r[0]}</b><span>${r[1]}</span>`).join('')}</div>`}
};
function gpMenu(root,ui,now,hit,mv,lk,dt){
  let dx=now[15]?1:now[14]?-1:0,dy=now[13]?1:now[12]?-1:0;if(!dx&&!dy){if(Math.abs(mv[0])>Math.abs(mv[1])){if(Math.abs(mv[0])>.5)dx=Math.sign(mv[0])}else if(Math.abs(mv[1])>.5)dy=Math.sign(mv[1])}
  if(dx||dy){if(gpRep<=0){gpNav(root,dx,dx?0:dy);gpRep=gpRep===0?.36:.12}else{gpRep-=dt;if(gpRep<=0)gpRep=-.001}}else gpRep=0;
  if(ui==='catch'){const k=$('ckeep'),r=$('crel'),tx=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t};tx(k,`Garder (${PAD.hint('keep')})`);tx(r,`Relâcher, +50 % XP (${PAD.hint('release')})`);
    if(hit(0)&&k&&!k.disabled)k.click();else if(hit(1)&&r)r.click();return}
  if(ui==='start'){if(hit(9)||(hit(0)&&!gpFocus)){const b=$('play');if(b&&!b.disabled)b.click();return}}
  if(hit(0)){const e=root.contains(document.activeElement)?document.activeElement:gpFocus;if(e&&root.contains(e)&&!e.disabled){const k=e.id||[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join('');
      e.click();if(k&&!root.contains(e)){gpFocus=null;let n=null;try{n=e.id?$(e.id):root.querySelector(k)}catch(x){}if(gpVis(n))gpMark(n)}}else gpNav(root,0,1)} // le panneau se redessine : retrouve le même bouton
  if(ui==='ntsay'){if(hit(1)||hit(11))NET.talk(false);return}
  if(ui==='panel'){if(hit(1)||hit(9)){closePanel();return}if(hit(4)||hit(5)){gpCycle('#tabs button',hit(5)?1:-1);gpFocus=null}if(hit(6)||hit(7)){gpCycle('#pbody [data-shop]',hit(7)?1:-1);gpFocus=null}
    if(lk[1])$('pbody').scrollTop+=lk[1]*Math.abs(lk[1])*1500*dt}
}
function gpFeel(dt){ // la main sent la touche et la tension
  if(FS.ph!==gpPh){gpPh=FS.ph;if(gpPh==='bite')gpRumble(1,.8,260);else if(gpPh==='nib')gpRumble(0,.35,90)}
  gpRumT-=dt;if(gpRumT>0)return;
  if(FS.st==='fight'){const r=Math.min(1.2,FS.ten/Math.max(.1,maxLoad()));gpRumT=.12;if(r>.25)gpRumble(r>.9?.9:r>.6?(r-.5)*.9:0,FS.dragging?.55:r*.4,130)}
  else if(FS.ph==='nib'&&Math.random()<.25){gpRumT=.3;gpRumble(0,.3,70)}else gpRumT=.1;
}
self.padReel=null;
for(const n of['keydown','pointerdown','wheel'])addEventListener(n,e=>{if(e.isTrusted&&PAD.on){PAD.on=false;document.body.classList.remove('pad');gpStop();gpMark(null)}},{capture:true,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pad]');if(!b)return;const k=b.dataset.pad;gpCfg[k]=!gpCfg[k];try{localStorage.setItem(gpSET,JSON.stringify(gpCfg))}catch(x){}b.textContent=k==='inv'?'Axe vertical '+(gpCfg.inv?'inversé':'normal'):'Vibrations '+(gpCfg.vib?'activées':'coupées');b.setAttribute('aria-pressed',gpCfg[k])});
document.addEventListener('input',e=>{if(e.target.id==='gpsens'){gpCfg.sens=Math.min(3,Math.max(.3,+e.target.value||1));try{localStorage.setItem(gpSET,JSON.stringify(gpCfg))}catch(x){}}});
