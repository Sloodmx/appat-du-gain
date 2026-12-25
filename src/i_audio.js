/* ============ SON : tout est synthétisé (WebAudio) ============
   Bus : effets et ambiance -> auFx ; musique -> auMu ; les deux -> AM (volume général S.opt.vol) -> compresseur -> écrêteur doux.
   Boucle unique auPump() toutes les 50 ms : cliquetis du moulinet, ambiance, musique. */
let AC=null,AM=null,auFx=null,auMu=null,auAmb=null,auNB=null,auTick=null,auRev=null,auMot=null,auL=null,auOn=true;
let auReel=0,auReelT=0,auDragT=0,auDragN=0,auMotV=0,auEvT=0,auThT=0,auSlapT=0,auLoonT=0,auFrogT=0,auWarnT=0;
const auE={hour:9,weather:'Ensoleillé',biome:'foret',speed:0,onWater:false,wave:.3,set:0};
const auR=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),auC=(v,a,b)=>v<a?a:v>b?b:v,auMusV=()=>auC(+(S.opt.mus??.35)||0,0,1);
const auHz=m=>440*2**((m-69)/12);

/* ---- briques ---- */
function auOut(g,to,pan,rev){let n=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);n=p}n.connect(to||auFx);if(rev){const r=AC.createGain();r.gain.value=rev;n.connect(r).connect(auRev)}}
function auTone(f0,f1,d,o={}){ // o: type,v,at,a (attaque),pan,rev,vib [Hz,prof],to,mid
  const t=AC.currentTime+(o.at||0),s=AC.createOscillator(),g=AC.createGain(),a=o.a??Math.min(.012,d/4),v=o.v??.2;s.type=o.type||'sine';
  s.frequency.setValueAtTime(f0,t);if(o.mid)s.frequency.exponentialRampToValueAtTime(o.mid,t+d*.45);s.frequency.exponentialRampToValueAtTime(Math.max(15,f1),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+d*o.hold);g.gain.exponentialRampToValueAtTime(.0004,t+d);
  if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d+.03)}
  s.connect(g);auOut(g,o.to,o.pan,o.rev);s.start(t);s.stop(t+d+.03);
}
function auHiss(d,f0,f1,o={}){ // o: q,v,at,a,type,pan,rev
  const t=AC.currentTime+(o.at||0),s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),v=o.v??.3;
  s.buffer=auNB;s.loop=true;b.type=o.type||'bandpass';b.Q.value=o.q??1;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a??.006));g.gain.exponentialRampToValueAtTime(.0004,t+d);
  s.connect(b).connect(g);auOut(g,o.to,o.pan,o.rev);s.start(t,auR(1.9));s.stop(t+d+.03);
}
function auClick(t,rate,v){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=auTick;s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(auFx);s.start(Math.max(t,AC.currentTime))}
const auBell=(f,v,d,at=0,rev=.25)=>[[1,1],[2.01,.5],[2.76,.32],[5.4,.13]].forEach(([k,a])=>auTone(f*k,f*k,d/(.6+k*.4),{v:v*a,at,a:.002,rev}));

/* ---- effets ---- */
const SFX={
  cast(){auHiss(.34,380,2600,{q:1.8,v:.42,a:.09});for(let i=0;i<20;i++)auClick(AC.currentTime+.24+i*i*.0022+i*.02,1.5-i*.025,.2*(1-i/26))},
  splash(){auHiss(.09,900,300,{v:.5,q:.6});auHiss(.75,2300,420,{q:.5,v:.42,at:.02,rev:.15});auTone(210,70,.2,{v:.25});for(let i=0;i<9;i++){const f=auR(500,1500);auTone(f,f*1.7,.05,{v:.06,at:.12+auR(.6),pan:auR(-.5,.5)})}},
  plop(){auTone(300,95,.09,{v:.34});auTone(420,1150,.075,{v:.2,at:.05});auHiss(.16,1500,600,{v:.13})},
  bite(){auTone(740,700,.12,{type:'triangle',v:.2});auTone(1110,1100,.16,{type:'triangle',v:.22,at:.1,rev:.1});auHiss(.18,900,350,{v:.25,at:.02})},
  hook(){auHiss(.16,700,3000,{q:2.2,v:.4});auTone(150,62,.17,{type:'triangle',v:.36});auTone(330,300,.3,{type:'triangle',v:.1,at:.05})},
  hookStrong(){if(!AC)return;auHiss(.18,600,3800,{q:2.4,v:.5,a:.002});auTone(165,58,.2,{type:'triangle',v:.46});auTone(340,300,.3,{type:'triangle',v:.13,at:.05});auTone(1480,1180,.14,{v:.14,at:.035,a:.002,rev:.25});auTone(2260,2180,.1,{type:'triangle',v:.055,at:.045,a:.002,rev:.3});auClick(AC.currentTime+.02,1.32,.13)},
  twitch(){if(!AC)return;auClick(AC.currentTime,1.38,.24);auHiss(.11,4200,1400,{q:2.2,v:.22,a:.003});auTone(420,150,.09,{v:.15,at:.055});auHiss(.07,1200,520,{v:.1,at:.06,q:1.1})},
  brake(){if(!AC)return;const t=AC.currentTime;auClick(t,1.08,.26);auClick(t+.036,1.48,.16);auHiss(.035,1800,900,{q:3,v:.08,a:.001})},
  rub(){if(!AC)return;auHiss(.18,560,230,{q:1.3,v:.1,a:.02});for(let i=0;i<3;i++)auClick(AC.currentTime+i*.045,auR(.58,.75),.065)},
  click(){auClick(AC.currentTime,auR(.94,1.06),.3)},
  drag(){const t=AC.currentTime;if(t>=auDragT)for(let i=0;i<4;i++)auClick(t+i*.017,1.55,.24);auDragT=t+.2;auDragN=Math.max(auDragN,t+.068)},
  snap(){auHiss(.05,6000,2500,{v:.6,q:.7,a:.001});auTone(1500,160,.22,{type:'sawtooth',v:.11,a:.001});auTone(95,60,.12,{v:.3});auHiss(.4,3000,900,{v:.1,at:.05,q:3})},
  cash(){auHiss(.04,3500,3000,{v:.25,q:2});auBell(1568,.11,.6,.05);auBell(2093,.13,.9,.13);for(let i=0;i<5;i++)auTone(auR(3800,5600),3700,.06,{v:.035,at:.22+i*auR(.035,.055)})},
  level(){[62,66,69,74,78].forEach((m,i)=>{auPluck(m,AC.currentTime+i*.12,.42,0,auFx);auTone(auHz(m+12),auHz(m+12),.8,{v:.05,at:i*.12,rev:.4})});auTone(auHz(50),auHz(50),1.5,{type:'triangle',v:.12,at:.48,a:.05,rev:.3})},
  catch(){[55,62,67,71,74].forEach((m,i)=>auPluck(m,AC.currentTime+i*.045,.45,(i-2)*.12,auFx));auBell(1568,.05,1.2,.3,.4)},
  catchPerfect(){if(!AC)return;const t=AC.currentTime;[67,71,74,79].forEach((m,i)=>{auPluck(m,t+i*.055,.3,(i-1.5)*.1,auFx);auTone(auHz(m+12),auHz(m+12),.32,{type:'triangle',v:.055,at:.02+i*.055,rev:.35})});auBell(2093,.07,.45,.17,.35)},
  ui(){auTone(480,640,.045,{v:.09});auHiss(.02,2600,2200,{v:.05,q:3})},
  loon(){const p=auR(-.7,.7),k=auR(.92,1.06);auTone(500*k,760*k,.55,{v:.07,a:.14,pan:p,rev:.6});auTone(760*k,1010*k,1.1,{v:.08,a:.05,mid:1040*k,at:.48,pan:p,rev:.7,hold:.6});auTone(1000*k,690*k,.9,{v:.06,at:1.52,pan:p,rev:.7})},
  step(){auHiss(.07,auR(380,560),200,{v:.5,q:.8,type:'lowpass'});auHiss(.05,auR(1800,2600),1200,{v:.12,at:.02})},
  card(){auHiss(.075,2200,5200,{v:.26,q:1.1,a:.02});auHiss(.03,900,600,{v:.18,at:.07})},
  chip(){for(let i=0;i<3;i++){const f=auR(2900,3700),a=i*auR(.035,.06);auTone(f,f*.98,.05,{v:.13-.03*i,at:a,a:.001});auTone(f*1.62,f*1.6,.03,{v:.06,at:a,a:.001})}},
  spin(){for(let i=0,t=0;i<46&&t<3.6;i++){auClick(AC.currentTime+t,.8,.2*(1-i/70));t+=.028+i*i*.00011}auHiss(3.4,520,240,{v:.13,q:1.5,a:.2})},
  ball(){let t=0,g=.17;for(let i=0;i<9;i++){auTone(auR(1700,2300),1500,.035,{v:.24*(1-i*.08),at:t,a:.001});auClick(AC.currentTime+t,1.2,.16);t+=g;g*=.76}},
  slot(){auHiss(.07,500,250,{v:.4,q:1});auBell(988,.09,.3,.02,.1);auClick(AC.currentTime,.6,.35)},
  win(){[67,71,74,79,83].forEach((m,i)=>{auBell(auHz(m),.085,.7,i*.085);auPluck(m-12,AC.currentTime+i*.085,.3,0,auFx)});for(let i=0;i<10;i++)auTone(auR(3500,5200),3400,.07,{v:.03,at:.4+i*.05})},
  lose(){auTone(294,277,.3,{type:'triangle',v:.17,a:.02,rev:.2});auTone(233,196,.55,{type:'triangle',v:.17,a:.02,at:.26,rev:.2});auPluck(43,AC.currentTime+.26,.35,0,auFx)},
  bell(){auBell(830,.2,1.6);auBell(830,.14,1.6,.32)},
  horn(){for(const[f,v]of[[233,.12],[277,.1],[349,.06]])auTone(f,f*.99,.95,{type:'sawtooth',v:v*.6,a:.05,hold:.8,rev:.3})}
};
function sfx(n){if(!AC||!(S.opt.vol>0)||!Object.hasOwn(SFX,n))return;try{SFX[n]()}catch(e){}}

/* ---- guitare Karplus-Strong (tampons mis en cache) ---- */
const auKS={};
function auString(m){
  if(auKS[m])return auKS[m];const sr=22050,f=auHz(m),n=Math.floor(sr*2.4),b=AC.createBuffer(1,n,sr),d=b.getChannelData(0),P=sr/f-.5,N=Math.floor(P),fr=P-N,C=(1-fr)/(1+fr),L=new Float32Array(N);
  let lp=0,mean=0;for(let i=0;i<N;i++){lp+=.42*(auR(-1,1)-lp);L[i]=lp;mean+=lp/N}
  for(let i=0;i<N;i++)L[i]-=mean;const pk=Math.floor(N*.17),L0=L.slice();for(let i=0;i<N;i++)L[i]=L0[i]-.75*L0[(i+pk)%N];
  const dec=Math.pow(.001,1/(f*(m<52?3.6:m<64?3:2.2)));let pr=0,ax=0,ay=0,j=0,mx=0;
  for(let i=0;i<n;i++){const x=L[j],av=(.5*x+.5*pr)*dec;pr=x;const y=C*av+ax-C*ay;ax=av;ay=y;L[j]=y;j=(j+1)%N;d[i]=x;mx=Math.max(mx,Math.abs(x))}
  for(let i=0;i<n;i++)d[i]*=.8/mx*Math.min(1,(n-i)/2200);return auKS[m]=b;
}
function auPluck(m,t,v,pan=0,to){const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=auString(m);f.type='lowpass';f.frequency.value=1500+v*5200;g.gain.value=v;s.connect(f).connect(g);auOut(g,to||auMu,pan,.22);s.start(Math.max(t,AC.currentTime))}
function auPad(m,t,d,v){for(const k of[-4,4]){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=auHz(m);o.detune.value=k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=700;o.connect(f).connect(g);auOut(g,auMu,k/12,.4);o.start(t);o.stop(t+d+.05)}}

/* ---- musique générative ----
   r tonique, sc gamme de la mélodie, pr progressions (degrés en demi-tons + accord), bpm, m mesure */
const auMaj=[0,4,7],auMin=[0,3,7],auPenM=[0,2,4,7,9],auPenm=[0,3,5,7,10];
const AUTH={
  foret:{r:50,sc:auPenM,bpm:84,m:4,pr:[[0,1],[5,1],[9,0],[7,1]],p2:[[5,1],[0,1],[7,1],[0,1]]},
  automne:{r:52,sc:auPenm,bpm:76,m:3,pr:[[0,0],[8,1],[3,1],[10,1]],p2:[[5,0],[0,0],[10,1],[0,0]]},
  marais:{r:45,sc:auPenm,bpm:70,m:4,pr:[[0,0],[0,0],[5,1],[0,0]],p2:[[3,1],[5,1],[0,0],[0,0]]},
  boreal:{r:48,sc:auPenM,bpm:72,m:3,pr:[[0,1],[9,0],[5,1],[5,1]],p2:[[2,0],[5,1],[0,1],[7,1]]},
  fjord:{r:47,sc:auPenm,bpm:62,m:4,pr:[[0,0],[8,1],[5,0],[0,0]],p2:[[3,1],[10,1],[8,1],[0,0]]},
  cote:{r:50,sc:[0,2,3,7,9],bpm:88,m:3,pr:[[0,0],[10,1],[5,1],[0,0]],p2:[[3,1],[10,1],[0,0],[0,0]]},
  toundra:{r:43,sc:[0,2,4,7,11],bpm:56,m:4,pr:[[0,1],[4,0],[5,1],[0,1]],p2:[[9,0],[5,1],[0,1],[0,1]]},
  tropique:{r:55,sc:auPenM,bpm:98,m:4,pr:[[0,1],[5,1],[7,1],[5,1]],p2:[[9,0],[5,1],[0,1],[7,1]]}};
const auM={next:0,bar:0,bars:0,rest:3,mode:'calme',mot:null,oct:12,last:4};
const auNight=()=>auE.hour<5.5||auE.hour>20.5;
function auTension(){if(auE.tension!==undefined)return auE.tension;try{return FS.st==='fight'?auC(.35+.65*FS.ten/maxLoad(),0,1):0}catch(e){return 0}}
function auChord(T,c,lo){const a=(c[1]?auMaj:auMin).map(x=>T.r+c[0]+x),o=[];let b=T.r+c[0];while(b>lo+9)b-=12;while(b<lo-2)b+=12;o.push(b);for(let k=0;k<4;k++){let n=a[k%3]+(k>2?12:0);while(n<lo+11)n+=12;while(n>lo+27)n-=12;if(!o.includes(n))o.push(n)}return o.sort((x,y)=>x-y)}
function auMotif(T){const n=T.m===3?5:6,o=[];let i=auM.last;for(let k=0;k<n;k++){i=auC(i+[-2,-1,-1,0,1,1,2][auR(7)|0],1,8);o.push([i,Math.round(k*T.m*2/n)])}return o}
const auDeg=(T,i)=>T.r+T.sc[((i%T.sc.length)+T.sc.length)%T.sc.length]+12*Math.floor(i/T.sc.length);
function auBar(t){ // écrit une mesure, retourne sa durée
  const T=AUTH[auE.biome]||AUTH.foret,x=auM.fight,N=auNight(),e=60/(T.bpm*(x?1.32:N?.84:1))/2,n=T.m*2,b=auM.bar,hum=()=>auR(-.008,.012);
  const c=(b%8<4?T.pr:T.p2)[b%4],lo=N&&!x?40:43,ch=auChord(T,c,lo),fade=auM.bars-b<=1?.6:Math.min(1,.55+b*.15);
  if(x){const k=.5+.5*auTension();for(let i=0;i<n;i++){auPluck(ch[0],t+i*e,(i%n===0?.42:i%2?.16:.27)*k,-.1);if(i%2===1)auPluck(ch[1+(i>>1)%(ch.length-1)],t+i*e+hum(),.24*k,.2)}
    auTone(70,42,.16,{v:.2*k,at:Math.max(0,t-AC.currentTime),to:auMu});if(b%2)auPluck(auDeg(T,5+(auR(4)|0))+12,t+e*2,.25*k,.3);auPad(ch[1]+12,t,n*e*1.05,.022*k);return n*e}
  const pat=n===6?[0,2,3,4,3,2]:N?[0,-1,2,3,-1,4,3,-1]:[0,2,3,1,4,2,3,2];
  for(let i=0;i<n;i++){const k=pat[i];if(k<0||(i&&auR()<.13))continue;auPluck(ch[k%ch.length],t+i*e+hum(),(i?auR(.15,.23):.34)*fade,(k-2)*.13)}
  if(n===8&&!N)auPluck(ch[0]+7<=ch[1]?ch[0]+7:ch[1],t+4*e+hum(),.22*fade,-.15);
  if(b%4===0)auM.mot=b%8===0||!auM.mot?auMotif(T):auM.mot.map(([i,p],j)=>[j>3?auC(i+(auR()<.5?1:-1),0,9):i,p]);
  if(b>1&&(b%4!==3)&&auR()<(N?.6:.85)){const s=b%4===2?-1:0;for(const[i,p]of auM.mot){if(auR()<(N?.45:.22))continue;auPluck(auDeg(T,i+s)+auM.oct,t+p*e+hum(),auR(.22,.32)*fade,.22);auM.last=i}}
  if(b%2===0||N)auPad(ch[2]||ch[1],t,n*e*1.15,(N?.024:.014)*fade);
  return n*e}
function auMusic(){
  if(!auOn||auMusV()<=0||S.opt.vol<=0){auM.next=0;return}
  const now=AC.currentTime,f=auTension()>0;
  if(f!==!!auM.fight){auM.fight=f;if(f){auM.bar=0;auM.bars=1e9;auM.next=Math.max(auM.next&&auM.next<now+2?auM.next:0,now+.25)}else{auM.bars=0;auM.next=now+auR(14,26)}}
  if(!auM.next){auM.next=now+auM.rest;auM.bar=0;auM.bars=0}
  if(auM.next<now-.5)auM.next=now+.1; // onglet endormi
  while(auM.next<now+.28){
    if(!auM.bars){auM.bar=0;auM.bars=8+4*(auR(3)|0);auM.mot=null}
    if(auM.bar>=auM.bars){const T=AUTH[auE.biome]||AUTH.foret,c=auChord(T,T.pr[0],43);c.forEach((m,i)=>auPluck(m,auM.next+i*.07,.24,(i-2)*.12));auM.bars=0;auM.next+=auR(24,60)*(auNight()?1.5:1);return} // accord final puis silence
    auM.next+=auBar(auM.next);auM.bar++}
}
function setMusic(on){auOn=!!on;if(!AC)return;auMu.gain.setTargetAtTime(auOn?auMusV()*1.1:0,AC.currentTime,.25);if(auOn&&!auM.fight){auM.next=0;auM.rest=1}}
function setMusVol(v){S.opt.mus=auC(+v||0,0,1);if(AC)auMu.gain.setTargetAtTime(auOn?S.opt.mus*1.1:0,AC.currentTime,.05)}

/* ---- moteurs ---- [régime Hz min, plage, rapports, coupure min, plage, volume, bruit, bouffées] */
const AUMO={bateau:[31,62,1,190,650,.15,.5,.35],vtt:[36,74,3,240,1100,.14,.35,.55],moto:[48,150,5,420,2300,.115,.25,.3],auto:[30,66,4,170,620,.13,.3,.2],jet:[62,125,1,420,1900,.1,.75,.12]};
function auMotType(){try{if(S.riding){const i=S.riding;return i.startsWith('moto')?'moto':i==='pickup'?'auto':'vtt'}if(S.boat==='jet')return'jet'}catch(e){}return'bateau'}
function setMotor(v,type){
  v=auC(+v||0,0,1);if(!AC||!auMot||(v===0&&auMotV===0))return;const t=AC.currentTime,k=AUMO[type]||AUMO[type=auMotType()],M=auMot;
  if(v===0){M.g.gain.setTargetAtTime(0,t,.12);auMotV=0;return}
  if(t-M.t<.045&&type===M.k)return;M.t=t;auMotV=v;M.k=type;
  let r=v;if(k[2]>1){let g=M.gear||0;const n=k[2];if(v*n>g+1.04)g++;else if(v*n<g-.08)g--;g=M.gear=auC(g,0,n-1);const u=auC(v*n-g,0,1);r=.18+.12*g/n+(.7-.1*g/n)*u}
  const f=(k[0]+k[1]*r)*(1+auR(-.006,.006)),q=.07;
  M.a.frequency.setTargetAtTime(f,t,q);M.b.frequency.setTargetAtTime(f*2.003,t,q);M.c.frequency.setTargetAtTime(f*.5,t,q);M.l.frequency.setTargetAtTime(Math.min(60,f*.5),t,q);
  M.f.frequency.setTargetAtTime(k[3]+k[4]*r,t,q);M.g.gain.setTargetAtTime(k[5]*(.45+.55*v),t,.1);M.n.gain.setTargetAtTime(k[6]*(.3+.7*r),t,.1);M.d.gain.setTargetAtTime(k[7],t,.1);
}

/* ---- moulinet ---- */
function setReelSound(v){auReel=v>0?Math.min(6,+v):0}
function setVol(v){S.opt.vol=v;if(AM)AM.gain.setTargetAtTime(v,AC.currentTime,.03)}

/* ---- oiseaux et bêtes ---- */
const auP=()=>auR(-.85,.85);
const AUB={
  mesange(){const p=auP(),k=auR(.95,1.05);auTone(3900*k,3850*k,.38,{v:.026,a:.05,hold:.7,pan:p,rev:.3});auTone(3350*k,3300*k,.45,{v:.024,a:.05,hold:.7,at:.46,pan:p,rev:.3})},
  trille(){const p=auP(),f=auR(3300,5200),n=7+auR(9)|0;for(let i=0;i<n;i++)auTone(f*1.12,f*.9,.05,{v:.02*Math.sin((i+1)/(n+1)*3.1),at:i*.066,pan:p,rev:.2})},
  merle(){const p=auP();for(let i=0;i<5;i++){const f=auR(1900,2900);auTone(f,f*auR(.8,1.25),.14,{v:.026,a:.02,at:i*.21,pan:p,rev:.3})}},
  carouge(){const p=auP();auTone(1500,1900,.1,{v:.022,pan:p});auTone(2100,2300,.1,{v:.022,at:.13,pan:p});auTone(3100,2900,.6,{type:'triangle',v:.018,at:.26,vib:[62,420],pan:p,hold:.6})},
  corneille(){const p=auP();for(let i=0;i<2+auR(2);i++)auTone(620,480,.24,{type:'sawtooth',v:.016,a:.03,at:i*.42,vib:[55,90],pan:p,rev:.4})},
  geai(){const p=auP();for(let i=0;i<2;i++)auTone(2500,1900,.22,{type:'sawtooth',v:.009,a:.02,at:i*.3,vib:[80,200],pan:p,rev:.3})},
  pinson(){const p=auP(),k=auR(.9,1.08),a=[3000,3800,3780];a.forEach((f,i)=>auTone(f*k,f*k,.4,{v:.02,a:.05,hold:.7,at:i*.47,pan:p,rev:.45}));for(let i=0;i<6;i++)auTone(3780*k,3760*k,.11,{v:.018,at:1.42+i*.15,pan:p,rev:.45})},
  goeland(){const p=auP(),n=2+auR(4)|0,k=auR(.85,1.1);for(let i=0;i<n;i++)auTone(900*k,780*k,.3,{type:'triangle',mid:1450*k,v:.034*(1-i*.12),a:.05,at:i*.34,pan:p,rev:.45})},
  pluvier(){const p=auP();auTone(1900,2500,.3,{v:.02,a:.08,pan:p,rev:.6});auTone(2450,1700,.5,{v:.02,a:.05,at:.33,pan:p,rev:.6})},
  tourterelle(){const p=auP();[[480,560,.25,0],[520,500,.5,.32],[500,480,.35,.95]].forEach(([a,b,d,t])=>auTone(a,b,d,{v:.034,a:.06,at:t,pan:p,rev:.3}))},
  perruche(){const p=auP();for(let i=0;i<4+auR(4);i++)auTone(auR(2300,3400),auR(2000,3600),.08,{type:'triangle',v:.02,at:i*.1,vib:[70,300],pan:p,rev:.2})},
  grenouille(){const p=auP(),f=auR(150,240);for(let i=0;i<2+auR(3);i++)auTone(f,f*.85,.26,{type:'sawtooth',v:.035,a:.03,at:i*.4,vib:[34,40],pan:p,rev:.25})},
  rainette(){const p=auP(),f=auR(2700,3100);for(let i=0;i<5;i++)auTone(f*.94,f*1.04,.09,{v:.014,at:i*.17,pan:p})},
  grillon(){const p=auP(),f=auR(4200,4800);for(let k=0;k<3;k++)for(let i=0;i<3;i++)auTone(f,f,.028,{v:.012,at:k*.33+i*.038,pan:p})},
  hibou(){const p=auP();[0,.32,.5,.95,1.4].forEach((t,i)=>auTone(355,335,i===1?.12:.3,{v:.045,a:.05,at:t,pan:p,rev:.6}))},
  huard(){SFX.loon()},
  huardrire(){const p=auP();for(let i=0;i<8;i++)auTone(820,1080,.1,{v:.045,a:.03,at:i*.125,mid:1220,pan:p,rev:.7})}
};
const AUJOUR={foret:['mesange','trille','merle','pinson','corneille'],automne:['geai','corneille','mesange','trille'],marais:['carouge','carouge','trille','merle'],boreal:['pinson','mesange','trille','corneille'],fjord:['goeland','corneille','pinson'],cote:['goeland','goeland','goeland','trille'],toundra:['pluvier','pluvier','goeland'],tropique:['perruche','tourterelle','goeland','trille']};
const AUNUIT={foret:['huard','huardrire','grillon','grillon','grillon','hibou'],automne:['grillon','grillon','hibou'],marais:['grenouille','grenouille','rainette','rainette','rainette','grillon'],boreal:['huard','huardrire','hibou','grillon'],fjord:['hibou','huard'],cote:['grillon'],toundra:['huard'],tropique:['rainette','rainette','grillon','grillon']};
const AUDENS={toundra:.35,fjord:.5,marais:1.25,tropique:1.1};
function auThunder(){const d=auR(3,5.5),p=auR(-.5,.5);auHiss(d,auR(120,190),45,{type:'lowpass',v:.4,a:auR(.2,.7),pan:p,q:.5});auHiss(d*.6,240,70,{type:'lowpass',v:.2,a:.12,at:auR(.3,1),pan:p,q:.5})}

/* ---- alerte de tension ---- */
function auTensionCue(t,tr){
  if(!AC)return;const hi=tr>.95;
  auHiss(hi?.1:.12,hi?3200:2000,hi?1400:1050,{q:2.6,v:hi?.14:.075,a:hi?.006:.025,rev:.12});
  auTone(hi?340:250,hi?220:180,.12,{type:'triangle',v:hi?.13:.07,a:.008,rev:.15});
  if(hi){auClick(t,1.32,.12);auTone(300,200,.09,{type:'triangle',v:.09,at:.09,a:.006})}
}
function auPump(){
  if(!AC||AC.state!=='running'&&!AC.auTest)return;const t=AC.currentTime,h=.11;
  if(t<auDragT){auReelT=0;if(auDragN<t)auDragN=t;while(auDragN<t+h&&auDragN<auDragT+.05){auClick(auDragN,auR(1.5,1.62),auR(.17,.25));auDragN+=1/auR(52,64)}}
  else if(auReel>.05){if(auReelT<t)auReelT=t;while(auReelT<t+h){auClick(auReelT,.78+auReel*.09+auR(-.03,.03),.13+auReel*.022);auReelT+=1/(5+auReel*8.5)}}
  if(typeof document!=='undefined'&&document.hidden)return;
  if(!auE.set)try{auE.hour=S.hour;auE.weather=S.weather;auE.biome=PLACES[S.place].biome||'foret'}catch(e){}
  auMusic();if(S.opt.vol<=0||IN.on)return;
  try{const tr=FS.st==='fight'?auC(auTension(),0,1.2):0;if(tr>.82){if(t>=auWarnT){const hi=tr>.95;auWarnT=t+(hi?auR(.25,.32):auR(.37,.44));auTensionCue(t,tr)}}else auWarnT=0}catch(e){auWarnT=0}
  const rain=auE.weather==='Pluie'&&!IN.on;
  if(t>auEvT){auEvT=t+auR(1.4,5.5)/(AUDENS[auE.biome]||1)*(rain?3.5:1);const l=(auNight()?AUNUIT:AUJOUR)[auE.biome]||AUJOUR.foret,n=l[auR(l.length)|0];
    if(n.startsWith('huard')&&t<auLoonT){auE.biome!=='toundra'&&AUB.grillon()}else{if(n.startsWith('huard'))auLoonT=t+auR(22,50);AUB[n]()}}
  if(rain){if(!auThT)auThT=t+auR(8,30);if(t>auThT){auThT=t+auR(25,80);auThunder()}}else auThT=0;
  if(auE.onWater&&t>auSlapT){const w=auC(auE.wave??.3,0,2),s=Math.min(1,Math.abs(auE.speed)/15);auSlapT=t+auR(.7,2.4)/(1+s*3);auHiss(.28,auR(420,720),190,{v:(.05+.08*w)*(.6+s),q:.8,a:.03,pan:auR(-.5,.5)});if(auR()<.5)auTone(auR(230,340),auR(380,560),.07,{v:.03,at:.12,pan:auR(-.5,.5)})}
}
let auLastT=-1;
function audioTick(dt,e){
  if(e){Object.assign(auE,e);auE.set=1}if(!AC||!auL)return;const t=AC.currentTime;if(t-auLastT<.1&&t>=auLastT)return;auLastT=t;
  const v=Math.abs(auE.speed||0),s=(p,x,k=.4)=>p.setTargetAtTime(x,t,k),ins=IN.on,rain=auE.weather==='Pluie'&&!ins,sea=['cote','fjord','tropique'].includes(auE.biome),w=auC(auE.wave??.3,0,2);
  s(auL.wind.gain,ins?0:Math.min(.2,.012+(auE.biome==='toundra'?.03:auE.biome==='fjord'?.016:0)+(rain?.012:0)+.19*Math.pow(Math.min(1,v/34),1.5)),.25);s(auL.windF.frequency,330+Math.min(1,v/34)*1150,.3);
  s(auL.rain.gain,rain?.05:0,ins?.1:1.5);if(rain&&Math.random()<.5){const p=auP(),f=auR(700,1700);auTone(f,f*.55,.05,{v:auR(.002,.007),pan:p,rev:.25})}s(auL.sea.gain,ins?0:(sea?.05:.016)*(.6+w*.6)+(auE.onWater?Math.min(.09,v*.006):0),.5);s(auL.riv.gain,!ins&&auE.biome==='automne'?.045:0,1);
}

/* ---- démarrage ---- */
function auGraph(){
  const sr=AC.sampleRate;
  AM=AC.createGain();AM.gain.value=S.opt.vol;auFx=AC.createGain();auMu=AC.createGain();auMu.gain.value=auOn?auMusV()*1.1:0;auFx.connect(AM);auMu.connect(AM);
  const cp=AC.createDynamicsCompressor(),ws=AC.createWaveShaper(),cv=new Float32Array(1025);cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.18;
  for(let i=0;i<1025;i++){const x=i/512-1;cv[i]=.68*Math.tanh(x*1.35)/Math.tanh(1.35)}ws.curve=cv;AM.connect(cp).connect(ws).connect(AC.destination);
  auNB=AC.createBuffer(1,sr*2,sr);let d=auNB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=auR(-1,1);
  auTick=AC.createBuffer(1,sr*.03|0,sr);d=auTick.getChannelData(0);for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(.55*Math.sin(6.283*2650*t)*Math.exp(-t*330)+.4*Math.sin(6.283*4870*t)*Math.exp(-t*480)+.3*auR(-1,1)*Math.exp(-t*1500)+.3*Math.sin(6.283*720*t)*Math.exp(-t*240))*Math.min(1,t*6000)}
  const ir=AC.createBuffer(2,sr*1.9|0,sr);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let l=0;for(let i=0;i<q.length;i++){const t=i/sr;l+=(.55-.2*t)*(auR(-1,1)-l);q[i]=l*Math.exp(-t*3.1)*Math.min(1,t*60)}}
  auRev=AC.createConvolver();auRev.buffer=ir;const rg=AC.createGain();rg.gain.value=.5;auRev.connect(rg).connect(AM);
  // nappes de bruit continues
  const bed=(type,f,q,off)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=auNB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(auFx);s.start(0,off);return[g,b]};
  const lfo=(p,f,a)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=a;o.connect(g).connect(p);o.start()};
  const[w,wf]=bed('bandpass',330,.6,.1),[r,rf]=bed('lowpass',900,.3,.7),[s,sf]=bed('lowpass',420,.5,1.2),[v,vf]=bed('bandpass',760,.35,1.6);
  const sw=AC.createGain();sw.gain.value=.7;s.disconnect();s.connect(sw).connect(auFx);lfo(sw.gain,.13,.28);lfo(sw.gain,.071,.18);lfo(sf.frequency,.13,130);lfo(wf.frequency,.19,90);lfo(vf.frequency,.6,60);
  {const h=AC.createBiquadFilter(),g=AC.createGain();h.type='highpass';h.frequency.value=180;g.gain.value=.8;r.disconnect();r.connect(h).connect(g).connect(auFx);lfo(g.gain,.09,.18);lfo(rf.frequency,.05,220)}auL={wind:w,windF:wf,rain:r,sea:s,riv:v};
  // moteur : trois oscillateurs + bruit, hachés au rythme des explosions
  const M={t:-1,k:'',gear:0},o=(type,g)=>{const x=AC.createOscillator(),y=AC.createGain();x.type=type;x.frequency.value=40;y.gain.value=g;x.connect(y);x.start();return[x,y]};
  let g1,g2,g3;[M.a,g1]=o('sawtooth',.6);[M.b,g2]=o('square',.16);[M.c,g3]=o('triangle',.6);M.f=AC.createBiquadFilter();M.f.type='lowpass';M.f.Q.value=1.4;M.f.frequency.value=200;
  const nz=AC.createBufferSource(),nf=AC.createBiquadFilter();nz.buffer=auNB;nz.loop=true;nf.type='bandpass';nf.frequency.value=900;nf.Q.value=.5;M.n=AC.createGain();M.n.gain.value=0;nz.connect(nf).connect(M.n);nz.start();
  const ch=AC.createGain();ch.gain.value=.75;M.l=AC.createOscillator();M.l.type='sawtooth';M.l.frequency.value=20;M.d=AC.createGain();M.d.gain.value=.3;M.l.connect(M.d).connect(ch.gain);M.l.start();
  for(const g of[g1,g2,g3,M.n])g.connect(M.f);M.g=AC.createGain();M.g.gain.value=0;M.f.connect(ch).connect(M.g).connect(auFx);auMot=M;auMotV=0;
}
function initAudio(){
  if(AC){AC.resume?.().catch?.(()=>{});return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();auGraph();AC.resume?.().catch?.(()=>{});audioTick(0);
    setInterval(()=>{try{auPump()}catch(e){}},50);document.addEventListener('visibilitychange',()=>{if(!AC)return;(document.hidden?AC.suspend?.():AC.resume?.())?.catch?.(()=>{})})}
  catch(e){AC=null;AM=null}
}
