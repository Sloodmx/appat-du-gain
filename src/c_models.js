/* ============ MODÈLES : POISSONS, LEURRES, BATEAUX, ÉQUIPEMENT ============ */
const mdXs=[0,.04,.1,.2,.32,.46,.6,.73,.85];
// t/b: demi-hauteurs haut et bas (fraction de la longueur). d/a: dorsales/anales [début,fin,hauteur,genre]. tl: queue [hauteur,fourche]
const MDSH={
perch:{t:[.005,.045,.085,.135,.155,.14,.105,.065,.042],b:[.01,.04,.07,.1,.115,.11,.085,.055,.038],d:[[.27,.53,.095,'spiny'],[.56,.73,.07,'soft']],a:[[.6,.72,.07,'soft']],tl:[.11,.35],pv:.34,eye:[.075,.032,.017],mouth:.06},
sun:{t:[.01,.06,.12,.175,.198,.186,.142,.078,.048],b:[.02,.055,.11,.16,.182,.175,.135,.07,.045],d:[[.27,.55,.055,'spiny'],[.54,.76,.08,'soft']],a:[[.55,.76,.075,'soft']],tl:[.13,.25],pv:.34,eye:[.095,.035,.022],mouth:.035,ear:1,w:.16},
cat:{t:[.02,.055,.085,.11,.12,.11,.09,.07,.055],b:[.02,.05,.07,.095,.11,.1,.08,.055,.045],d:[[.3,.4,.085,'soft']],a:[[.52,.77,.06,'soft']],tl:[.095,.08],pv:.47,ad:.68,eye:[.085,.03,.011],mouth:.06,barb:1,w:.36,sc:0},
bass:{t:[0,.045,.09,.13,.15,.145,.115,.07,.048],b:[.04,.07,.095,.125,.138,.128,.1,.06,.043],d:[[.3,.52,.06,'spiny'],[.53,.72,.09,'soft']],a:[[.6,.73,.075,'soft']],tl:[.115,.3],pv:.33,eye:[.1,.035,.017],mouth:.125},
bass2:{t:[.005,.04,.075,.11,.125,.12,.095,.06,.036],b:[.012,.04,.065,.095,.11,.105,.08,.05,.034],d:[[.3,.48,.085,'spiny'],[.52,.71,.075,'soft']],a:[[.58,.71,.07,'soft']],tl:[.12,.5],pv:.32,eye:[.09,.028,.014],mouth:.08},
trout:{t:[.008,.04,.068,.095,.108,.105,.085,.06,.042],b:[.015,.04,.062,.09,.105,.1,.078,.05,.038],d:[[.4,.54,.085,'soft']],a:[[.64,.74,.07,'soft']],tl:[.115,.3],pv:.53,ad:.74,eye:[.08,.02,.014],mouth:.095},
walleye:{t:[.004,.03,.06,.09,.102,.096,.078,.053,.034],b:[.012,.032,.05,.072,.085,.083,.065,.043,.03],d:[[.28,.49,.095,'spiny'],[.53,.72,.075,'soft']],a:[[.57,.69,.065,'soft']],tl:[.11,.45],pv:.31,eye:[.085,.025,.021],mouth:.095,glass:1},
pike:{t:[.008,.018,.03,.06,.072,.074,.073,.055,.032],b:[.014,.024,.036,.055,.068,.07,.066,.046,.03],d:[[.68,.81,.075,'soft']],a:[[.69,.8,.07,'soft']],tl:[.105,.55],pv:.5,eye:[.125,.012,.012],mouth:.11,op:.24},
white:{t:[0,.03,.06,.105,.12,.112,.085,.055,.036],b:[.02,.04,.06,.085,.1,.098,.075,.045,.032],d:[[.4,.52,.095,'soft']],a:[[.64,.74,.06,'soft']],tl:[.12,.65],pv:.5,ad:.73,eye:[.07,.012,.014],mouth:.03},
mack:{t:[.004,.03,.055,.08,.09,.085,.06,.03,.014],b:[.006,.03,.05,.075,.087,.082,.056,.028,.014],d:[[.3,.43,.065,'spiny'],[.55,.64,.04,'soft']],a:[[.56,.65,.04,'soft']],tl:[.12,.85],pv:.31,fl:.66,eye:[.075,.012,.015],mouth:.07},
cod:{t:[0,.04,.075,.11,.12,.1,.07,.042,.026],b:[.03,.055,.075,.105,.12,.1,.068,.04,.025],d:[[.26,.38,.085,'soft'],[.4,.57,.065,'soft'],[.6,.75,.055,'soft']],a:[[.44,.58,.06,'soft'],[.61,.75,.05,'soft']],tl:[.085,.06],pv:.24,eye:[.09,.035,.018],mouth:.085,chin:1,ll:1},
sturgeon:{t:[0,.012,.035,.075,.085,.08,.062,.04,.024],b:[.012,.02,.038,.06,.07,.065,.05,.032,.02],d:[[.66,.77,.065,'tri']],a:[[.71,.79,.055,'tri']],tl:[.12,.7],het:1,pv:.6,eye:[.125,.012,.008],mouth:0,barb:2,op:.22,sc:0},
halibut:{t:[.01,.048,.09,.145,.178,.186,.144,.075,.038],b:[.02,.055,.1,.15,.18,.186,.144,.075,.038],d:[[.12,.8,.055,'edge']],a:[[.24,.8,.055,'edge']],tl:[.13,.25],eye:[.1,.045,.013],eye2:[.075,-.012,.013],mouth:.06,w:.13,sc:0,arch:1},
tuna:{t:[.002,.045,.085,.125,.14,.125,.085,.04,.014],b:[.008,.045,.08,.12,.138,.12,.08,.036,.014],d:[[.29,.46,.07,'spiny'],[.49,.57,.12,'tri']],a:[[.53,.61,.115,'tri']],tl:[.17,.95],pv:.31,fl:.6,eye:[.08,.012,.013],mouth:.07,sc:0},
shark:{t:[.004,.035,.065,.1,.115,.105,.075,.042,.024],b:[.01,.02,.05,.09,.105,.095,.065,.036,.02],d:[[.34,.46,.13,'tri'],[.71,.75,.022,'tri']],a:[[.72,.76,.02,'tri']],tl:[.17,.8],het:.5,pv:.63,eye:[.095,.02,.011],mouth:0,gills:1,sc:0,pec:1.7},
// ---- nouvelles silhouettes ----
eel:{t:[.005,.016,.024,.03,.033,.034,.032,.026,.016],b:[.008,.017,.024,.031,.035,.036,.033,.026,.016],d:[[.3,.965,.022,'edge']],a:[[.44,.965,.02,'edge']],tl:[.017,0],op:.115,eye:[.045,.008,.007],mouth:.05,w:.46,sc:0,pec:.45},
carp:{t:[.008,.05,.085,.142,.17,.162,.122,.078,.05],b:[.02,.05,.075,.112,.13,.128,.1,.062,.044],d:[[.35,.68,.085,'carp']],a:[[.66,.75,.07,'soft']],tl:[.13,.5],pv:.38,eye:[.095,.03,.013],mouth:.045,barb:3,w:.29,sc:0,op:.2},
bowfin:{t:[.012,.036,.052,.066,.072,.07,.064,.054,.044],b:[.014,.036,.05,.066,.074,.07,.062,.05,.04],d:[[.31,.8,.034,'edge']],a:[[.6,.72,.035,'soft']],tl:[.068,-.35],pv:.48,op:.2,eye:[.07,.016,.01],mouth:.1,w:.38},
gar:{t:[.007,.0085,.011,.021,.041,.046,.046,.043,.033],b:[.007,.0085,.011,.022,.042,.047,.046,.039,.03],d:[[.73,.8,.062,'soft']],a:[[.7,.77,.06,'soft']],tl:[.066,-.3],pv:.5,op:.285,eye:[.205,.007,.0095],mouth:.18,teeth:1,w:.42,sc:0,rhomb:1},
grayling:{t:[.006,.034,.06,.096,.11,.104,.078,.05,.034],b:[.012,.032,.052,.076,.088,.084,.066,.043,.031],d:[[.27,.53,.135,'fan']],a:[[.64,.73,.055,'soft']],tl:[.115,.6],pv:.5,ad:.75,eye:[.072,.016,.0165],mouth:.04},
redfish:{t:[0,.052,.095,.145,.158,.14,.1,.056,.034],b:[.035,.07,.1,.125,.132,.12,.085,.048,.03],d:[[.23,.55,.085,'spiny'],[.56,.71,.085,'soft']],a:[[.59,.7,.085,'soft']],tl:[.105,.2],pv:.3,op:.25,eye:[.105,.05,.034],mouth:.1,pec:1.35},
snapper:{t:[.006,.07,.125,.175,.178,.152,.105,.058,.036],b:[.028,.055,.075,.1,.115,.108,.08,.048,.033],d:[[.27,.52,.075,'spiny'],[.53,.72,.06,'soft']],a:[[.58,.7,.075,'soft']],tl:[.13,.45],pv:.32,op:.23,eye:[.115,.062,.016],mouth:.09,pec:1.35},
barracuda:{t:[.004,.016,.029,.045,.054,.056,.052,.038,.024],b:[.017,.026,.034,.045,.053,.055,.05,.036,.023],d:[[.37,.46,.055,'spiny'],[.66,.75,.06,'tri']],a:[[.66,.75,.055,'tri']],tl:[.115,.7],pv:.35,op:.235,eye:[.13,.017,.0125],mouth:.125,teeth:1,w:.36},
jack:{t:[.02,.105,.15,.182,.186,.16,.106,.045,.015],b:[.045,.075,.095,.12,.135,.13,.095,.042,.015],d:[[.3,.42,.04,'spiny'],[.47,.78,.13,'falc']],a:[[.5,.78,.12,'falc']],tl:[.2,.85],pv:.31,op:.225,eye:[.09,.05,.0165],mouth:.08,w:.19,pec:1.75,kl:1,sc:0},
tarpon:{t:[.022,.035,.052,.085,.106,.106,.082,.048,.028],b:[0,.05,.08,.11,.128,.12,.09,.05,.028],d:[[.47,.56,.095,'tarp']],a:[[.66,.78,.07,'falc']],tl:[.19,.8],pv:.47,op:.21,eye:[.085,.025,.021],mouth:.075,upm:1,sc:0,w:.24},
grouper:{t:[.004,.05,.088,.14,.168,.166,.132,.088,.06],b:[.04,.075,.1,.13,.15,.146,.115,.076,.055],d:[[.29,.54,.055,'spiny'],[.54,.75,.085,'fan2']],a:[[.6,.75,.08,'fan2']],tl:[.11,-.3],pv:.34,op:.26,eye:[.12,.058,.012],mouth:.15,w:.36,pec:1.25},
mahi:{t:[.055,.13,.158,.158,.138,.114,.084,.05,.024],b:[.05,.078,.09,.095,.092,.082,.064,.04,.021],d:[[.045,.83,.085,'mahi']],a:[[.47,.82,.042,'edge']],tl:[.19,.95],pv:.23,op:.18,eye:[.075,.0,.012],mouth:.07,w:.15,sc:0,pec:1.15},
wahoo:{t:[.004,.022,.036,.053,.064,.066,.056,.034,.014],b:[.005,.021,.034,.05,.062,.063,.052,.031,.014],d:[[.27,.56,.05,'spiny'],[.58,.65,.05,'tri']],a:[[.6,.67,.045,'tri']],tl:[.125,.35],pv:.31,fl:.68,op:.22,eye:[.115,.012,.011],mouth:.1,w:.36,sc:0,vt:1},
sail:{t:[.0022,.0035,.0055,.024,.056,.06,.05,.031,.013],b:[.0022,.0035,.0055,.028,.054,.056,.046,.028,.013],d:[[.27,.7,.172,'sail'],[.76,.8,.022,'tri']],a:[[.6,.68,.06,'tri'],[.76,.8,.022,'tri']],tl:[.17,.95],pv:0,op:.285,eye:[.205,.006,.0125],mouth:.2,bill:.105,w:.32,sc:0,pec:1.25,thr:1},
marlin:{t:[.0028,.0055,.009,.05,.105,.102,.077,.042,.015],b:[.0028,.0055,.009,.04,.092,.093,.07,.038,.015],d:[[.265,.7,.125,'marl'],[.765,.8,.022,'tri']],a:[[.6,.68,.085,'tri'],[.765,.8,.02,'tri']],tl:[.2,.95],pv:0,op:.3,eye:[.205,.008,.0125],mouth:.205,bill:.115,w:.32,sc:0,pec:1.5,thr:1}};
// variantes propres à une espèce
MDSH.marigane={...MDSH.sun,ear:0,b:[.03,.06,.1,.145,.165,.16,.125,.068,.045],d:[[.36,.5,.075,'spiny'],[.49,.76,.105,'soft']],a:[[.46,.76,.1,'soft']],mouth:.075,w:.17};
MDSH.groenland={...MDSH.shark,t:[.03,.058,.075,.092,.1,.096,.078,.052,.032],b:[.03,.05,.068,.09,.1,.095,.072,.045,.027],d:[[.43,.52,.045,'soft'],[.68,.75,.035,'soft']],a:[],tl:[.125,.45],het:.7,pv:.66,eye:[.085,.016,.007],pec:1.1,w:.38};
const mdSh=id=>MDSH[id]||MDSH[F[id].sh];
const mdDeep=['tuna','mack','shark','jack','tarpon','mahi','wahoo','sail','marlin'],mdSea=['shark','tuna','mack','wahoo','sail','marlin','tarpon','barracuda','jack'];
function mdRnd(s){let a=s*7919+13;return()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff}}
function mdProf(ar,x){if(x<=0)return ar[0];if(x>=.85)return ar[8];let i=0;while(mdXs[i+1]<x)i++;
  const h=mdXs[i+1]-mdXs[i],u=(x-mdXs[i])/h,sl=j=>j<=0?(ar[1]-ar[0])/(mdXs[1]):j>=8?(ar[8]-ar[7])/(mdXs[8]-mdXs[7]):(ar[j+1]-ar[j-1])/(mdXs[j+1]-mdXs[j-1]);
  const u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*ar[i]+(u3-2*u2+u)*h*sl(i)+(3*u2-2*u3)*ar[i+1]+(u3-u2)*h*sl(i+1)}
function mdMix(a,b,t){const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const mdS=488,mdX=x=>500-x*mdS,mdY=y=>130-y*mdS;
const mdDark=(c,t)=>mdMix(c,'#06090a',t),mdLite=(c,t)=>mdMix(c,'#ffffff',t);
function mdDraw(id,solid,Z=1){
  const f=F[id],S=mdSh(id),[back,side,belly,finC]=f.c,cv=document.createElement('canvas');cv.width=512*Z;cv.height=256*Z;
  const g=cv.getContext('2d'),R=mdRnd(FISH.indexOf(f)+3),T=x=>mdProf(S.t,x),B=x=>mdProf(S.b,x);
  g.scale(Z,Z);g.lineCap=g.lineJoin='round';
  const body=()=>{g.beginPath();g.moveTo(mdX(0),mdY(0));for(let x=0;x<=.861;x+=.01)g.lineTo(mdX(x),mdY(T(x)));for(let x=.86;x>=0;x-=.01)g.lineTo(mdX(x),mdY(-B(x)));g.closePath()};
  const finFill=(pts,rays,col)=>{const c=col||finC;g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](mdX(p[0]),mdY(p[1])));g.closePath();{const ys=pts.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),up=Math.abs(y1)>Math.abs(y0),q=g.createLinearGradient(0,mdY(up?y0:y1),0,mdY(up?y1:y0));q.addColorStop(0,mdDark(c,.12));q.addColorStop(.55,c);q.addColorStop(1,mdLite(c,.16));g.fillStyle=q}g.globalAlpha=.86;g.fill();g.lineWidth=1.7;g.strokeStyle=mdDark(c,.55);g.globalAlpha=.75;g.stroke();g.globalAlpha=1;
    g.save();g.clip();g.lineWidth=1.3;g.strokeStyle=mdDark(c,.5);g.globalAlpha=.6;for(const r of rays){g.beginPath();g.moveTo(mdX(r[0]),mdY(r[1]));g.lineTo(mdX(r[2]),mdY(r[3]));g.stroke()}g.restore();g.globalAlpha=1};
  const edgeFin=(q,sg)=>{const [a,b,h,k]=q,P=sg>0?T:B,out=[],base=[],rays=[],N=k=='spiny'?28:k=='sail'?44:k=='mahi'||k=='edge'?40:20;
    for(let i=0;i<=N;i++){const s=i/N;let e,ln;
      if(k=='spiny'){e=Math.pow(Math.sin(Math.PI*Math.min(1,s*1.02+.1)),.7);if(i%2)e*=.84;ln=.22}
      else if(k=='tri'){e=s<.62?Math.pow(s/.62,1.05):Math.pow(1-(s-.62)/.38,2.2);ln=.42}
      else if(k=='fan'){e=(.5+.5*Math.sin(Math.PI*(.08+s*.75)))*(1-Math.pow(Math.max(0,s-.86)/.14,2)*.6)*Math.min(1,s*7);ln=.75*s}
      else if(k=='fan2'){e=Math.pow(Math.sin(Math.PI*(.1+s*.76)),.6);ln=.55*s}
      else if(k=='carp'){e=Math.min(1,s*9)*(.52+.48*Math.exp(-Math.pow(s*4.2,2)));ln=.3;if(s>.97)e*=.6}
      else if(k=='falc'){e=s<.13?s/.13:.2+.8*Math.pow(1-(s-.13)/.87,3.4);ln=s<.13?.55*s/.13:.55*Math.pow(1-(s-.13)/.87,2.2)}
      else if(k=='tarp'){e=s<.35?s/.35:Math.max(.12,1-(s-.35)*1.6);ln=.4+(s>.9?1.35:0)}
      else if(k=='mahi'){e=Math.min(1,s*5)*(1-.62*s);if(i%2)e*=.965;ln=.32;if(s>.98)e*=.5}
      else if(k=='sail'){e=(.42+.58*Math.pow(Math.sin(Math.PI*Math.min(1,.12+s*.86)),.8))*Math.min(1,s*9)*(s>.9?(1-s)/.1*.9+.1:1);if(i%2)e*=.975;ln=.16+.12*s}
      else if(k=='marl'){e=s<.13?Math.pow(s/.13,.85):.17+.83*Math.pow(1-(s-.13)/.87,4.6);if(s>.97)e*=.4;ln=s<.13?.32:.2}
      else if(k=='edge'){e=Math.pow(Math.sin(Math.PI*(.04+s*.94)),.75);if(i%2)e*=.93;ln=.1}
      else{e=Math.min(1,s*4.5)*(1-.5*s*s)*(s>.93?.75:1);ln=.4}
      const x=a+(b-a)*s,y=P(x);const X=x+ln*h*e,Yy=sg*(y+h*Math.max(0,e));out.push([X,Yy]);base.push([x,sg*(y-.012)]);if(i%(k=='spiny'||k=='mahi'?2:1)==0)rays.push([x,sg*(y-.01),X,Yy])}
    finFill([...out,...base.reverse()],k=='tri'?rays.filter((_,i)=>i%2):rays)};
  if(!solid){
    // queue
    const [th,fk]=S.tl,bt=T(.85),bb=B(.85),up=S.het?1.15:1,lo=S.het==1?.45:S.het?.72:1,deep=mdDeep.includes(f.sh);
    g.beginPath();g.moveTo(mdX(.835),mdY(bt));
    const tx=fk<0?.955:.995,mid=1-fk*(deep?.125:.085)-(fk<0?.034:0);
    if(deep){g.quadraticCurveTo(mdX(.9),mdY(th*.55),mdX(tx),mdY(th*up));g.quadraticCurveTo(mdX(.93),mdY(th*.45),mdX(mid),mdY(0));g.quadraticCurveTo(mdX(.93),mdY(-th*.45*lo),mdX(tx-(1-lo)*.05),mdY(-th*lo));g.quadraticCurveTo(mdX(.9),mdY(-th*.55*lo),mdX(.835),mdY(-bb))}
    else{const rd=fk<.4?.012:0;g.bezierCurveTo(mdX(.89),mdY(bt*1.25),mdX(.93),mdY(th*.95),mdX(tx-rd),mdY(th*up));g.quadraticCurveTo(mdX(mid+.012),mdY(th*.5),mdX(mid),mdY(0));g.quadraticCurveTo(mdX(mid+.012),mdY(-th*.5*lo),mdX(tx-rd-(1-lo)*.05),mdY(-th*lo));g.bezierCurveTo(mdX(.93),mdY(-th*.95*lo),mdX(.89),mdY(-bb*1.25),mdX(.835),mdY(-bb))}
    g.closePath();const tc=['tuna','shark','sail','marlin','wahoo'].includes(f.sh)?mdMix(back,side,.25):f.sh=='mahi'?'#c9b52c':finC;
    const tg=g.createLinearGradient(mdX(.84),0,mdX(1),0);tg.addColorStop(0,mdMix(side,tc,.55));tg.addColorStop(.5,tc);tg.addColorStop(1,mdDark(tc,.18));g.fillStyle=tg;g.fill();g.globalAlpha=.75;g.strokeStyle=mdDark(tc,.55);g.lineWidth=2;g.stroke();g.globalAlpha=1;
    g.save();g.clip();g.strokeStyle=mdDark(tc,.5);g.globalAlpha=.55;g.lineWidth=1.3;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(mdX(.84),mdY(i/9*bt*.8));g.lineTo(mdX(1),mdY(i/9*th*1.15));g.stroke()}
    if(/spots|xspots|rainbow/.test(f.pat)&&f.pat!='pale'){g.globalAlpha=.7;g.fillStyle=mdDark(back,.6);for(let i=0;i<22;i++){g.beginPath();g.arc(mdX(.88+R()*.11),mdY((R()-.5)*th*1.7),2.4,0,7);g.fill()}}
    g.restore();
    if(f.sh=='walleye'){g.fillStyle='#fff';g.beginPath();g.ellipse(mdX(.975),mdY(-th*.82),9,6,.5,0,7);g.fill()}
    S.d.forEach(q=>{edgeFin(q,1);const[a,b,h,k]=q;
      if(k=='sail'){for(let i=0;i<95;i++){const x=a+.02+R()*(b-a-.05),y=T(x)+h*(.1+R()*.72);g.fillStyle='#0a1530';g.globalAlpha=.7;g.beginPath();g.arc(mdX(x+.02),mdY(y),1.7+R()*1.6,0,7);g.fill()}g.globalAlpha=1}
      if(k=='fan'){for(let r=1;r<6;r++)for(let i=0;i<11;i++){const s=(i+.6)/11.4,x=a+(b-a)*s,hh=h*(r/6.2)*Math.min(1,.55+s*.5),X=x+.7*s*hh;g.fillStyle=r%2?'#e2557a':'#5ad0dc';g.globalAlpha=.85;g.beginPath();g.ellipse(mdX(X),mdY(T(x)+hh),2.6,1.9,0,0,7);g.fill()}g.globalAlpha=1}});S.a.forEach(q=>edgeFin(q,-1));
    if(S.ad){const x=S.ad,y=T(x);finFill([[x-.012,y-.01],[x+.01,y+.022],[x+.036,y+.034],[x+.034,y+.012],[x+.022,y-.01]],[])}
    if(S.fl)for(let x=S.fl;x<.82;x+=.03)for(const s of[1,-1]){const y=s*(s>0?T(x):B(x));finFill([[x,y*.9],[x+.022,y+s*.02],[x+.018,y*.9]],[],f.sh=='tuna'?'#f0c52e':finC)}
    if(S.thr){g.strokeStyle=mdDark(back,.3);g.lineWidth=2.6;g.beginPath();g.moveTo(mdX(.34),mdY(-B(.34)));g.quadraticCurveTo(mdX(.42),mdY(-B(.4)-.04),mdX(.53),mdY(-B(.5)-.035));g.stroke()}
    if(f.sh=='bowfin'){g.fillStyle='#ef9b2a';g.beginPath();g.arc(mdX(.885),mdY(.022),9,0,7);g.fill();g.fillStyle='#0d1210';g.beginPath();g.arc(mdX(.885),mdY(.022),6,0,7);g.fill()}
    if(S.pv){const x=S.pv,y=-B(x);finFill([[x-.012,y+.014],[x+.012,y-.05],[x+.05,y-.062],[x+.058,y-.03],[x+.045,y+.014]],[0,1,2,3,4].map(i=>[x+i*.008,y+.01,x+.01+i*.012,y-.07]))}
    if(id=='mouchetee')for(const q of[[.5,-B(.53)],[.64,-B(.68)]]){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(mdX(q[0]+.02),mdY(q[1]-.004));g.lineTo(mdX(q[0]+.045),mdY(q[1]-.06));g.stroke()}
  }
  // corps
  g.save();if(!solid){body();g.clip()}
  const mt=Math.max(...S.t),mb=Math.max(...S.b),gr=g.createLinearGradient(0,mdY(mt),0,mdY(-mb));
  if(f.sh=='halibut'){gr.addColorStop(0,back);gr.addColorStop(.3,side);gr.addColorStop(.7,side);gr.addColorStop(1,belly)}
  else if(mdSea.includes(f.sh)){gr.addColorStop(0,back);gr.addColorStop(.36,mdMix(back,side,.15));gr.addColorStop(.52,side);gr.addColorStop(.66,belly);gr.addColorStop(1,belly)}
  else{gr.addColorStop(0,mdDark(back,.1));gr.addColorStop(.2,back);gr.addColorStop(.46,side);gr.addColorStop(.7,mdMix(side,belly,.55));gr.addColorStop(.86,belly);gr.addColorStop(1,belly)}
  g.fillStyle=gr;g.fillRect(0,0,512,256);
  if(id=='mouchetee'){g.fillStyle='#e0591f';g.globalAlpha=.5;g.beginPath();g.ellipse(mdX(.42),mdY(-.09),140,18,0,0,7);g.fill();g.globalAlpha=1}
  const op=S.op||(f.sh=='sun'?.2:.19);
  // écailles
  if(S.sc!==0){g.lineWidth=.8;const n=f.sh=='sun'?9:7.4;for(let y=128-mt*mdS*1.1,r=0;y<128+mb*mdS;y+=n*.72,r++)for(let x=8+(r%2)*n/2;x<mdX(op);x+=n){g.strokeStyle='#0a1210';g.globalAlpha=.15;g.beginPath();g.arc(x,y,n*.56,1.9,4.4);g.stroke();g.strokeStyle='#fff';g.globalAlpha=.13;g.beginPath();g.arc(x+1.2,y,n*.56,2.1,4.1);g.stroke()}g.globalAlpha=1}
  if(S.rhomb){g.lineWidth=1;const n=9;for(let r=0;r<16;r++)for(let i=0;i<60;i++){const X=(i+(r%2)/2)*n,Y=mdY(.05)+r*n*.42;if(X>mdX(op))continue;g.strokeStyle='#141a0e';g.globalAlpha=.26;g.beginPath();g.moveTo(X-n/2,Y);g.lineTo(X,Y-n*.42);g.lineTo(X+n/2,Y);g.stroke()}g.globalAlpha=1}
  if(S.kl){g.lineWidth=1.3;for(let i=0;i<24;i++){const X=mdX(.6+i*.0105);g.fillStyle='#8c9aa0';g.strokeStyle='#39464b';g.globalAlpha=.9;g.beginPath();g.moveTo(X-3,mdY(.005)-4);g.lineTo(X+4,mdY(.005));g.lineTo(X-3,mdY(.005)+4);g.closePath();g.fill();g.stroke()}g.globalAlpha=1}
  // motifs
  const dk=mdDark(back,.45),blob=(x,y,rx,ry,c,a,r=0)=>{g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.ellipse(mdX(x),mdY(y),rx,ry,r,0,7);g.fill();g.globalAlpha=1};
  const yr=(x,lo,hi)=>{const t=T(x),b=B(x);return -b+(t+b)*(lo+(hi-lo)*R())};
  const bars=(n,w,a,x0,x1,down)=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/(n-1),t=T(x),b=B(x),lean=.006*(R()-.5);g.fillStyle=dk;g.globalAlpha=a;g.beginPath();g.moveTo(mdX(x-w),mdY(t+.01));g.quadraticCurveTo(mdX(x-w*.9),mdY(0),mdX(x+lean),mdY(-b*down));g.quadraticCurveTo(mdX(x+w*.9),mdY(0),mdX(x+w),mdY(t+.01));g.fill()}g.globalAlpha=1};
  switch(f.pat){
  case'bigscale':{const n=f.sh=='tarpon'?17:19;let r=0;for(let y=mdY(mt)-4;y<mdY(-mb)+n;y+=n*.5,r++)for(let x=mdX(.86)+(r%2)*n/2;x<mdX(op)+2;x+=n){const q=g.createRadialGradient(x+n*.2,y,1,x,y,n*.62);q.addColorStop(0,'#ffffff70');q.addColorStop(.7,'#ffffff10');q.addColorStop(1,'#0c100c60');g.fillStyle=q;g.beginPath();g.ellipse(x,y,n*.56,n*.5,0,0,7);g.fill();g.strokeStyle=mdDark(back,.4);g.globalAlpha=.42;g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,n*.56,n*.5,0,1.7,4.6);g.stroke();g.globalAlpha=1}break}
  case'pinkspots':for(let i=0;i<78;i++){const x=.17+R()*.66,y=yr(x,.26,.93),q=2.2+R()*2.4;blob(x,y,q+1.6,q+1.4,mdLite(side,.2),.4);blob(x,y,q,q,f.id=='chevalier'?'#ff7f96':'#e9a9b4',.92)}break;
  case'finspots':for(let i=0;i<34;i++){const x=.19+R()*.2;blob(x,yr(x,.42,.92),2.5,2.9,'#12151f',.9)}{const q=g.createLinearGradient(0,mdY(.06),0,mdY(-.05));q.addColorStop(0,'#7a4fb000');q.addColorStop(.5,'#8a5fc066');q.addColorStop(1,'#7a4fb000');g.fillStyle=q;g.fillRect(0,mdY(.06),512,60)}break;
  case'bluedots':for(let i=0;i<190;i++){const x=.05+R()*.78,y=yr(x,.12,.93);blob(x,y,1.3+R()*1.8,1.3+R()*1.6,R()<.72?'#1476d8':'#0c4a6a',.8)}break;
  case'bars':if(f.sh=='sail'||f.sh=='marlin'){for(let i=0;i<15;i++){const x=.31+i*.035;g.fillStyle='#8fd0f5';for(let j=0;j<9;j++){g.globalAlpha=.62;g.beginPath();g.ellipse(mdX(x+j*.0014),mdY(T(x)*.72-j*.0125*(f.sh=='marlin'?1.5:1)),2.7,2.4,0,0,7);g.fill()}}g.globalAlpha=1}
    else if(f.sh=='barracuda'){bars(20,.0085,.5,.24,.82,.05);for(let i=0;i<13;i++){const x=.5+R()*.32;blob(x,yr(x,.1,.4),5+R()*3,3+R()*2,'#12191c',.85,R())}}
    else if(f.sh=='perch')bars(7,.021,.8,.24,.8,.55);else{bars(10,.014,.42,.22,.82,.5);for(let i=0;i<70;i++){const x=.2+R()*.62;blob(x,yr(x,.35,.95),3+R()*4,2+R()*3,dk,.28)}}break;
  case'dots':for(let i=0;i<190;i++){const x=.2+R()*.6;blob(x,yr(x,.25,.95),2.6,2.6,R()<.5?'#e9882b':'#3f7fae',.75)}bars(7,.012,.22,.26,.76,.4);
    g.strokeStyle='#36a0c4';g.lineWidth=2.4;g.globalAlpha=.85;for(let i=0;i<5;i++){g.beginPath();g.moveTo(mdX(.03+i*.006),mdY(.005-i*.02));g.bezierCurveTo(mdX(.08),mdY(-.01-i*.02),mdX(.13),mdY(.02-i*.026),mdX(.19),mdY(-i*.028));g.stroke()}g.globalAlpha=1;blob(.3,-.15,46,22,'#f59a22',.5);break;
  case'mottle':if(f.sh=='sun')for(let i=0;i<150;i++){const x=.2+R()*.63;blob(x,yr(x,.15,.98),4+R()*4,3+R()*4,'#0e1613',.62,R()*3)}
    else for(let i=0;i<150;i++){const x=.05+R()*.8;blob(x,yr(x,.3,1),4+R()*10,3+R()*5,R()<.7?dk:mdLite(side,.25),.2,R()*3)}if(f.sh=='walleye')bars(6,.03,.32,.26,.8,.1);if(f.sh=='cod'||f.sh=='halibut')for(let i=0;i<170;i++){const x=.05+R()*.8;blob(x,yr(x,.3,1),2+R()*2,2+R()*2,dk,.4)}break;
  case'band':for(let i=0;i<46;i++){const x=.13+i*.0162;blob(x,.012+Math.sin(i*1.7)*.004,8+R()*5,8+R()*6,mdDark(back,.65),.55,R())}for(let i=0;i<60;i++){const x=.2+R()*.6;blob(x,yr(x,.55,.95),3+R()*4,2+R()*2,dk,.3)}break;
  case'spots':g.lineWidth=3;g.strokeStyle='#c9c777';g.globalAlpha=.65;for(let i=0;i<60;i++){const x=.1+R()*.74,y=T(x)*(.45+R()*.6);g.beginPath();g.moveTo(mdX(x),mdY(y));g.quadraticCurveTo(mdX(x)+8*(R()-.5),mdY(y)-5,mdX(x)+13*(R()-.3),mdY(y)+3);g.stroke()}g.globalAlpha=1;for(let i=0;i<60;i++){const x=.2+R()*.62;blob(x,yr(x,.38,.72),3.2,3.2,'#d9d07a',.75)}for(let i=0;i<17;i++){const x=.24+R()*.56,y=yr(x,.4,.62);blob(x,y,5.4,5.4,'#4f86b8',.9);blob(x,y,2.7,2.7,'#e02a1a',1)}break;
  case'rainbow':{const q=g.createLinearGradient(0,mdY(.05),0,mdY(-.04));q.addColorStop(0,'#d8406600');q.addColorStop(.5,'#dc3f68');q.addColorStop(1,'#d8406600');g.globalAlpha=.8;g.fillStyle=q;g.fillRect(0,mdY(.05),mdX(.07),mdS*.09);g.globalAlpha=1;for(let i=0;i<190;i++){const x=.08+R()*.77;blob(x,yr(x,.5,1),1.8+R()*1.3,1.8+R(),'#14201c',.85)}break}
  case'spots2':for(let i=0;i<72;i++){const x=.08+R()*.75,y=yr(x,.42,.97);blob(x,y,5.6,5.4,'#f0dba0',.75);blob(x,y,3.4,3.3,R()<.26?'#c3341d':'#261a0c',.95)}break;
  case'xspots':g.strokeStyle='#141d26';g.lineWidth=2;for(let i=0;i<58;i++){const x=.1+R()*.72,y=yr(x,.55,.98),X=mdX(x),Y=mdY(y);g.globalAlpha=.85;g.beginPath();g.moveTo(X-3,Y-3);g.lineTo(X+3,Y+3);g.moveTo(X+3,Y-3);g.lineTo(X-3,Y+3);g.stroke()}g.globalAlpha=1;break;
  case'dashes':for(let r=0;r<7;r++)for(let x=.24+(r%2)*.018;x<.84;x+=.036){const t=T(x),b=B(x),y=t*.72-(t+b)*.125*r;blob(x+R()*.008,y,5.6,2.5,'#e6e5a4',.85)}for(let i=0;i<18;i++){const x=.1+R()*.13;blob(x,yr(x,.3,.8),4,1.8,'#dfe0a0',.55,.3)}break;
  case'pale':for(let i=0;i<270;i++){const x=.07+R()*.78;blob(x,yr(x,.22,.98),2.4+R()*1.8,2+R()*1.4,'#edeccb',.72)}break;
  case'tiger':bars(24,.0085,.75,.2,.83,.62);break;
  case'wavy':g.strokeStyle='#05202b';g.lineWidth=4.2;for(let x=.13;x<.84;x+=.026){const t=T(x);g.globalAlpha=.9;g.beginPath();g.moveTo(mdX(x),mdY(t));g.bezierCurveTo(mdX(x)-9,mdY(t*.7),mdX(x)+9,mdY(t*.4),mdX(x)-3,mdY(t*.12));g.stroke()}g.globalAlpha=1;break;
  case'stripes':for(let r=0;r<8;r++){g.strokeStyle='#16211f';g.lineWidth=r>5?2.2:3.6;g.globalAlpha=.86;g.setLineDash(r>4?[24,5]:[90,3]);g.beginPath();for(let x=.2;x<.86;x+=.02){const y=T(x)*.78-(T(x)+B(x))*.105*r;g[x==.2?'moveTo':'lineTo'](mdX(x),mdY(y))}g.stroke()}g.setLineDash([]);g.globalAlpha=1;break;
  case'scutes':for(const[k,n,s]of[[.96,12,8],[.12,28,5],[-.75,10,6]])for(let i=0;i<n;i++){const x=.22+i*(.6/n),y=k>0?T(x)*k:B(x)*k,X=mdX(x),Y=mdY(y);g.fillStyle='#d9d1b0';g.strokeStyle='#2b2a22';g.lineWidth=1.3;g.globalAlpha=.95;g.beginPath();g.moveTo(X+s*1.1,Y);g.lineTo(X,Y-s*.75);g.lineTo(X-s*1.3,Y);g.lineTo(X,Y+s*.75);g.closePath();g.fill();g.stroke()}g.globalAlpha=1;break;
  }
  if(f.sh=='redfish'){for(let i=0;i<4;i++){const x=.27+i*.14;g.fillStyle='#8e1f16';g.globalAlpha=.22;g.beginPath();g.ellipse(mdX(x),mdY(.05),20,42,0,0,7);g.fill()}g.globalAlpha=1}
  if(f.sh=='grouper'){for(let i=0;i<9;i++){const x=.3+i*.06,y=.03*Math.sin(i*2.1);blob(x,y+.02,22,17,mdDark(back,.35),.28,i)}}
  // irisation : voile rose et vert très léger sur les flancs clairs
  if(!['halibut','cat','eel','grouper'].includes(f.sh)){const q=g.createLinearGradient(mdX(.8),mdY(.03),mdX(.2),mdY(-.05));['#ff9fd0','#9fe8ff','#c8ffb0','#ffd89f','#d0b0ff'].forEach((c,i)=>q.addColorStop(i/4,c));g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=.34;g.fillStyle=q;g.fillRect(0,mdY(mt*.35),512,(mt*.35+mb*.75)*mdS);g.restore()}
  if(f.sh=='tuna'){for(let i=0;i<13;i++){g.strokeStyle='#fff';g.globalAlpha=.3;g.lineWidth=2;g.beginPath();g.moveTo(mdX(.36+i*.032),mdY(-.02));g.lineTo(mdX(.35+i*.032),mdY(-.12));g.stroke()}g.globalAlpha=1}
  // ligne latérale
  g.strokeStyle=S.ll?'#f4f0d8':mdDark(side,.5);g.lineWidth=S.ll?3:1.5;g.globalAlpha=S.ll?.9:.5;g.beginPath();for(let x=op+.01;x<.86;x+=.02){let y=(T(x)-B(x))*.5+T(x)*.22*(1-x);if(S.arch)y=.09*Math.exp(-Math.pow((x-.28)/.07,2));g.lineTo(mdX(x),mdY(y))}if(f.pat!='stripes'&&f.pat!='band')g.stroke();g.globalAlpha=1;
  // volume : ombre sous le ventre, reflet du dos
  let sh=g.createLinearGradient(0,mdY(-mb*.35),0,mdY(-mb));sh.addColorStop(0,'#10202400');sh.addColorStop(1,'#10202466');g.fillStyle=sh;g.fillRect(0,0,512,256);
  g.fillStyle='#fff';g.globalAlpha=.13;g.beginPath();g.ellipse(mdX(.42),mdY(mt*.52),165,mt*mdS*.12,0,0,7);g.fill();g.globalAlpha=1;
  // tête
  const ot=T(op)*.72,ob=B(op)*.86;
  if(S.gills){g.strokeStyle='#1c2a33';g.lineWidth=2.4;for(let i=0;i<5;i++){g.beginPath();g.moveTo(mdX(.2+i*.017),mdY(.035));g.quadraticCurveTo(mdX(.215+i*.017),mdY(-.01),mdX(.2+i*.017),mdY(-.05));g.stroke()}}
  else{const hg=g.createLinearGradient(mdX(op),0,mdX(op-.07),0);hg.addColorStop(0,'#0a151866');hg.addColorStop(1,'#0a151800');g.fillStyle=hg;g.beginPath();g.moveTo(mdX(op-.03),mdY(ot));g.quadraticCurveTo(mdX(op+.035),mdY(0),mdX(op-.05),mdY(-ob));g.lineTo(mdX(op-.1),mdY(-ob));g.lineTo(mdX(op-.08),mdY(ot));g.fill();
    g.strokeStyle=mdDark(back,.5);g.lineWidth=2.6;g.globalAlpha=.85;g.beginPath();g.moveTo(mdX(op-.03),mdY(ot));g.quadraticCurveTo(mdX(op+.035),mdY(0),mdX(op-.05),mdY(-ob));g.stroke();g.lineWidth=1.4;g.globalAlpha=.5;g.beginPath();g.moveTo(mdX(op-.055),mdY(ot*.6));g.quadraticCurveTo(mdX(op-.02),mdY(-.01),mdX(op-.08),mdY(-ob*.8));g.stroke();g.globalAlpha=1}
  if(S.ear)blob(op+.028,.02,12,9,'#10181a',1),blob(op+.041,.017,4.5,7,'#e2401f',1);
  if(S.bill){ // rostre : la mâchoire du bas est plus courte
    const b=S.bill;if(!solid){g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.moveTo(mdX(-.01),mdY(-.0012));g.lineTo(mdX(b),mdY(-.0012));g.lineTo(mdX(b-.012),mdY(-.02));g.lineTo(mdX(-.01),mdY(-.02));g.fill();g.globalCompositeOperation='source-over'}
    const q=g.createLinearGradient(mdX(0),0,mdX(.19),0);q.addColorStop(0,'#1a2026');q.addColorStop(1,'#1a202600');g.fillStyle=q;g.fillRect(mdX(.19),mdY(.03),mdX(0)-mdX(.19),mdS*.031);
    g.strokeStyle=mdDark(back,.7);g.lineWidth=2;g.beginPath();g.moveTo(mdX(b-.01),mdY(-.002));g.quadraticCurveTo(mdX(.17),mdY(-.004),mdX(S.mouth+.012),mdY(-.016));g.stroke()}
  else if(S.teeth){const m=S.mouth,y=x=>f.sh=='gar'?-.001-.02*Math.max(0,x-.13):-.012-x*.08;g.strokeStyle='#1a1d16';g.lineWidth=2.6;g.beginPath();g.moveTo(mdX(0),mdY(y(0)));g.lineTo(mdX(m),mdY(y(m)));g.stroke();g.fillStyle='#fffdf2';for(let x=.008;x<m-.01;x+=f.sh=='gar'?.0085:.0105){const X=mdX(x),Y=mdY(y(x)),h=f.sh=='gar'?2.6:4.4;g.beginPath();g.moveTo(X-1.7,Y);g.lineTo(X+1.7,Y);g.lineTo(X,Y+h*(((x*1000|0)%2)?1:-1));g.fill()}}
  else if(S.upm){g.strokeStyle=mdDark(back,.6);g.lineWidth=3;g.beginPath();g.moveTo(mdX(0),mdY(.018));g.quadraticCurveTo(mdX(.03),mdY(-.02),mdX(.08),mdY(-.032));g.stroke();g.strokeStyle='#eef4f4';g.lineWidth=2;g.beginPath();g.moveTo(mdX(.035),mdY(-.012));g.lineTo(mdX(.082),mdY(-.028));g.stroke()}
  else if(S.mouth){const m=S.mouth,big=f.sh.startsWith('bass')||f.sh=='pike';g.strokeStyle=mdDark(back,.65);g.lineWidth=3;g.beginPath();g.moveTo(mdX(-.004),mdY((S.t[0]-S.b[0])*.5));g.quadraticCurveTo(mdX(m*.5),mdY(-.006-m*(big?.12:.08)),mdX(m),mdY(-m*(f.sh=='pike'?.12:big?.34:.24)));g.stroke()}
  if(f.sh=='shark'){g.strokeStyle='#1c2a33';g.lineWidth=3;g.beginPath();g.moveTo(mdX(.045),mdY(-.017));g.quadraticCurveTo(mdX(.08),mdY(-.026),mdX(.112),mdY(-.045));g.stroke();g.fillStyle='#fff';for(let i=0;i<7;i++){g.beginPath();const X=mdX(.055+i*.008),Y=mdY(-.021-i*.0028);g.moveTo(X-2,Y);g.lineTo(X+2,Y);g.lineTo(X,Y+5);g.fill()}}
  if(f.sh=='sturgeon'){g.strokeStyle='#2b2620';g.lineWidth=3;g.beginPath();g.moveTo(mdX(.1),mdY(-.03));g.lineTo(mdX(.13),mdY(-.036));g.stroke()}
  for(const e of[S.eye,S.eye2])if(e){const X=mdX(e[0]),Y=mdY(e[1]),r=e[2]*mdS;g.fillStyle='#0b1213';g.beginPath();g.arc(X,Y,r+1.6,0,7);g.fill();g.fillStyle=S.glass?'#dfe6cf':f.sh=='shark'?'#0a0f12':f.sh=='tuna'?'#d5dfe4':id=='petite'?'#c93a1f':'#e4b73d';g.beginPath();g.arc(X,Y,r,0,7);g.fill();g.fillStyle='#080b0c';g.beginPath();g.arc(X,Y,r*.58,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X+r*.25,Y-r*.32,r*.24,0,7);g.fill()}
  g.restore();
  if(!solid){
    body();g.strokeStyle=mdDark(back,.6);g.lineWidth=1.8;g.globalAlpha=.7;g.stroke();g.globalAlpha=1;
    if(f.sh!='halibut'||1){const k=(S.pec||1)/(S.pec>1.4&&f.sh!='shark'?1.5:1),x=f.sh=='shark'?.29:op+.012,y=f.sh=='shark'?-.055:-.03*(mb/.1);
      const long=f.sh=='tuna'||S.pec>1.4?1.5:1;finFill(f.sh=='shark'?[[x,y],[x+.07,y-.1],[x+.13,y-.135],[x+.1,y-.05],[x+.085,y+.004]]:[[x,y+.014],[x+.05*long,y+.02],[x+.095*k*long,y-.006],[x+.085*k*long,y-.032],[x+.045,y-.038],[x,y-.014]],f.sh=='shark'?[]:[0,1,2,3,4,5].map(i=>[x,y+.01-i*.004,x+.1*k*long,y+.022-i*.014]),f.sh=='tuna'?back:mdMix(finC,side,.35))}
    if(S.barb){g.strokeStyle='#2a2218';g.lineWidth=2.4;const q=S.barb==3?[[.02,-.02,.03,-.06],[.045,-.03,.07,-.075]]:S.barb==1?[[.03,-.02,.07,-.09],[.045,-.045,.09,-.1],[.03,0,.11,-.055],[.05,.05,.1,.085]]:[[.05,-.022,.055,-.055],[.06,-.024,.065,-.058],[.07,-.026,.076,-.058]];for(const b of q){g.beginPath();g.moveTo(mdX(b[0]),mdY(b[1]));g.quadraticCurveTo(mdX(b[0]+.005),mdY(b[3]*.8),mdX(b[2]),mdY(b[3]));g.stroke()}}
    if(S.chin){g.strokeStyle='#d9d2b4';g.lineWidth=3;g.beginPath();g.moveTo(mdX(.045),mdY(-.055));g.lineTo(mdX(.055),mdY(-.085));g.stroke()}
  }
  return cv}
const mdFC={},mdFI={},mdFM={};
function fishCanvas(id){return mdFC[id]||(mdFC[id]=mdDraw(id,false))}
function fishImg(id){return mdFI[id]||(mdFI[id]=fishCanvas(id).toDataURL())}
// Matériau de poisson : nage par ondulation (sommets) et reflet nacré mouillé (fragments)
const mdSwimV=`uniform float swT;uniform float swA;
float swF(float x){float u=clamp(.52-x,0.,1.1);return swA*(.012+.105*u*u)*sin(u*5.6-swT);}`;
function mdFishMat(o,U,k,iri){const m=new THREE.MeshPhongMaterial(o);
  m.onBeforeCompile=q=>{q.uniforms.swT=U.t;q.uniforms.swA=U.a;q.uniforms.iri={value:iri};
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+mdSwimV).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat swS=(swF(position.x+.01)-swF(position.x-.01))/.02;objectNormal=normalize(vec3(objectNormal.x-swS*objectNormal.z,objectNormal.y,objectNormal.z+swS*objectNormal.x));').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=swF(position.x);');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float iri;').replace('#include <opaque_fragment>',`{vec3 vN=normalize(normal),vD=normalize(vViewPosition);float fr=pow(1.-clamp(abs(dot(vN,vD)),0.,1.),2.4);
      vec3 ic=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+fr*1.4+vN.y*.5));outgoingLight+=iri*(fr*(.35+.65*ic)*.5+.05*ic)*(.25+diffuseColor.rgb)*min(vec3(1.4),reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+.15);}
      #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'mdfish';return m}
function mdFishGeo(S){const N=46,M=22,p=[],uv=[],ix=[],wf=S.w||.3;
  for(let i=0;i<=N;i++){const x=Math.pow(i/N,1.25)*.862,t=mdProf(S.t,x)*.98,b=mdProf(S.b,x)*.98,c=(t-b)/2,ry=Math.max(.001,(t+b)/2),hd=S.bill?1:1+.12*Math.exp(-Math.pow((x-.17)/.09,2)),rz=(t+b)*wf*hd*(1-.55*Math.pow(x/.862,3));
    for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,sn=Math.sin(a),y=c+ry*Math.cos(a),z=rz*Math.sign(sn)*Math.pow(Math.abs(sn),.86)*(i?1:.4);const px=mdX(x),py=mdY(y);p.push((px-256)/mdS,(128-py)/mdS,z);uv.push(px/512,1-py/256)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  // normales continues à la couture
  const n=g.attributes.normal;for(let i=0;i<=N;i++){const a=i*(M+1),b=a+M;const q=[n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)],l=Math.hypot(...q)||1;for(const k of[a,b])n.setXYZ(k,q[0]/l,q[1]/l,q[2]/l)}
  return g}
// pectorales en volume, une de chaque côté
function mdPecGeo(S,sh){const op=S.op||(sh=='sun'?.2:.19),k=S.pec||1,x=sh=='shark'?.29:op+.02,mb=Math.max(...S.b),y=sh=='shark'?-.05:-.03*(mb/.1),L=.095*k*(sh=='shark'?.85:1),p=[],ix=[],n=7,t=mdProf(S.t,x),b=mdProf(S.b,x),c=(t-b)/2,ry=(t+b)/2,z0=(t+b)*(S.w||.3)*Math.sqrt(Math.max(.05,1-Math.pow((y-c)/ry,2)))*.95,out=sh=='shark'?.8:.45;
  for(const s of[1,-1]){const o=p.length/3;for(let i=0;i<=n;i++){const u=i/n,w=(k>1.4?.02*(1-u*.8)+.004:.014+.02*Math.sin(Math.PI*Math.min(1,u*.85+.1)))*(u>.97?.6:1);const X=x+L*u,Z=s*(z0+L*u*out),Y=y-L*u*.42;p.push((500-X*mdS-256)/mdS,Y+w-2/mdS,Z,(500-(X+.006)*mdS-256)/mdS,Y-w-2/mdS,Z);if(i<n){const a=o+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function mdFishGroup(parts){const U={t:{value:0},a:{value:0}},G=new THREE.Group();parts(G,U);G.userData.swim=(t,amp=1)=>{U.t.value=t;U.a.value=amp};return G}
const mdSilver={trout:.9,mack:1,tuna:1,bass2:.8,white:1,walleye:.7,grayling:1,tarpon:1.2,jack:1.1,barracuda:1.1,wahoo:1.2,sail:1.2,marlin:1.1,mahi:1.4,snapper:.9,redfish:.7,sun:.9,gar:.6,shark:.35,cat:.3,eel:.35,cod:.4,halibut:.2,sturgeon:.3,grouper:.35};
function fishMesh(id){
  const f=F[id],S=mdSh(id);
  if(!mdFM[id]){const tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
    mdFM[id]=[mdFishGeo(S),tx(mdDraw(id,true,2)),new THREE.PlaneGeometry(512/mdS,256/mdS,40,1),tx(mdDraw(id,false,2)),mdPecGeo(S,f.sh)]}
  const[g,t1,pg,t2,qg]=mdFM[id],ir=mdSilver[f.sh]||.6;
  return mdFishGroup((G,U)=>{
    const a=new THREE.Mesh(g,mdFishMat({map:t1,shininess:95,specular:0x8f989c,side:THREE.DoubleSide},U,1,ir)),
      b=new THREE.Mesh(pg,mdFishMat({map:t2,alphaTest:.4,transparent:true,shininess:40,specular:0x30383a,side:THREE.DoubleSide},U,1,.25)),
      c=new THREE.Mesh(qg,mdFishMat({color:f.sh=='shark'||f.sh=='tuna'||S.bill?mdMix(f.c[0],f.c[1],.3):mdMix(f.c[3],f.c[1],.3),opacity:.88,transparent:true,shininess:50,specular:0x555c5e,side:THREE.DoubleSide},U,1,.3));
    a.castShadow=true;b.renderOrder=1;c.renderOrder=2;G.add(a,b,c)})}
// poisson anonyme, sombre : sert dans l'eau tant que l'espèce doit rester secrète
let mdSG;
function fishShadowMesh(){
  if(!mdSG){const S=MDSH.trout,c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.drawImage(mdDraw('saumon',false),0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1c2b2c';g.fillRect(0,0,512,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;mdSG=[mdFishGeo(S),new THREE.PlaneGeometry(512/mdS,256/mdS,40,1),t]}
  return mdFishGroup((G,U)=>{const a=new THREE.Mesh(mdSG[0],mdFishMat({color:'#22302f',shininess:70,specular:0x4a5557,side:THREE.DoubleSide},U,1,.2)),b=new THREE.Mesh(mdSG[1],mdFishMat({map:mdSG[2],alphaTest:.4,side:THREE.DoubleSide},U,1,.1));G.add(a,b)})}

/* --- primitives --- */
const mdMC={};
function mdMat(c,sh=40,o){const k=c+'|'+sh+(o?JSON.stringify(o):'');return mdMC[k]||(mdMC[k]=new THREE.MeshPhongMaterial({color:c,shininess:sh,specular:sh>70?0x99a0a6:sh>25?0x3a3f42:0x111111,...o}))}
function mdAdd(g,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const mdBox=(w,h,d,r=.02)=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});g.translate(0,0,-(d-2*r)/2);return g};
const mdCyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
const mdSph=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b);
function mdBar(g,a,b,r,mat,n=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=mdAdd(g,mdCyl(r,r,d.length(),n),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function mdTube(g,pts,r,mat,n=40,cl=false){return mdAdd(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),cl),n,r,7,cl),mat)}
// profil latéral [[z,y]…] extrudé sur la largeur
function mdSide(g,pts,w,mat,x=0,bev=.03){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),e=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2});e.rotateY(-Math.PI/2);e.translate(x+(w-2*bev)/2,0,0);return mdAdd(g,e,mat)}
const MDST=()=>mdMat('#c9d2d6',90),MDBK=()=>mdMat('#15191b',50),MDRB=()=>mdMat('#1b1e20',12);

/* --- coques --- */
function mdHull(o){const h={...o};
  h.w=t=>{const s=Math.max(0,(t-(o.full||.42))/(1-(o.full||.42)));let w=o.W/2*(o.st+(1-o.st)*Math.sin(Math.min(1,t/(o.full||.42))*Math.PI/2));w*=Math.pow(Math.max(0,1-Math.pow(s,o.bp||2.3)),.85);if(o.dbl){const q=Math.max(0,1-t/.45);w=o.W/2*Math.pow(1-Math.pow(q,2),.9)*(t>.45?Math.pow(Math.max(0,1-Math.pow((t-.45)/.55,2)),.9):1)}return Math.max(.004,w)};
  h.g=t=>o.H+(o.rise||0)*Math.pow(t,o.rp||3)+(o.dbl?o.rise*Math.pow(1-t,4)*.8:0);
  h.k=t=>{const s=Math.max(0,(t-(o.kf||.66))/(1-(o.kf||.66)));let y=-o.dr+(h.g(t)-.02+o.dr)*Math.pow(s,o.kp||2.6);if(o.dbl){const q=Math.max(0,(.3-t)/.3);y=Math.max(y,-o.dr+(h.g(t)-.02+o.dr)*Math.pow(q,2.8))}return y};
  h.z=t=>o.L/2-t*o.L;
  h.xy=(t,u)=>{const w=h.w(t),k=h.k(t),g=h.g(t),fl=.55+(o.fl||.3)*Math.max(0,(t-.5)*2);return[w*(u<.5?Math.pow(u/.5,.8)*(1.42-fl):(1.42-fl)+(fl-.42)*Math.pow((u-.5)/.5,.85)),k+(g-k)*(u<.5?.36*u/.5*(.5+u):.36*1+(.64)*(u-.5)/.5)]};
  h.at=(t,y)=>{if(y<=h.k(t))return 0;let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;h.xy(t,m)[1]<y?a=m:b=m}return h.xy(t,a)[0]};
  h.t=z=>(o.L/2-z)/o.L;return h}
function mdBands(b){const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d');for(const[a,z,k]of b){g.fillStyle=k;g.fillRect(0,256-z*256,4,(z-a)*256+1)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function mdHullMesh(G,h,bands,inner,sh=80){const N=48,M=14,p=[],uv=[],ix=[];
  for(const s of[1,-1]){const o=p.length/3;for(let i=0;i<=N;i++){const t=1-Math.pow(1-i/N,1.25);for(let j=0;j<=M;j++){const[x,y]=h.xy(t,j/M);p.push(s*x,y,h.z(t));const k=h.k(t),g=h.g(t);uv.push(t,j/M)}}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=o+i*(M+1)+j,b=a+M+1;s>0?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}}
  const o=p.length/3;for(const s of[1,-1])for(let j=0;j<=M;j++){const[x,y]=h.xy(0,j/M);p.push(s*x,y,h.z(0));uv.push(0,j/M)}
  for(let j=0;j<M;j++){const a=o+j,b=o+M+1+j;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.MeshPhongMaterial({map:mdBands(bands),shininess:sh,specular:0x667077,side:THREE.FrontSide});mdAdd(G,g,m);
  if(inner)mdAdd(G,g,new THREE.MeshPhongMaterial({color:inner,side:THREE.BackSide,shininess:15,specular:0x111111})).scale.set(.985,1,.995)}
// pont plat ou bombé qui suit la coque
function mdDeck(G,h,y,t0,t1,mat,o={}){const N=o.n||30,M=o.crown?8:1,p=[],ix=[],uv=[],Y=typeof y=='function'?y:()=>y;
  for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N,yy=Y(t),w=Math.max(0,h.at(t,Math.min(yy,h.g(t)))-(o.in||0));for(let j=0;j<=M;j++){const s=j/M*2-1;p.push(s*w,yy+(o.crown||0)*(1-s*s)*Math.min(1,w/(h.o_w||.2)),h.z(t));uv.push(s*w,h.z(t))}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mdAdd(G,g,mat)}
function mdRail(G,h,r,mat,t0=0,t1=.997,dy=0,ins=0){for(const s of[1,-1]){const q=[];for(let i=0;i<=20;i++){const t=t0+(t1-t0)*i/20;q.push([s*Math.max(0,h.w(t)-ins),h.g(t)+dy,h.z(t)])}mdTube(G,q,r,mat,44)}}
function mdBulwark(G,h,t,y,mat,th=.05){const w=h.at(t,y);mdAdd(G,mdBox(w*2,h.g(t)-y,th),mat,0,(h.g(t)+y)/2,h.z(t))}
function mdFence(G,h,r,mat,t0,t1,H,n){mdRail(G,h,r,mat,t0,t1,H,.12);mdRail(G,h,r*.7,mat,t0,t1,H*.5,.12);for(const s of[1,-1])for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,x=s*Math.max(0,h.w(t)-.12);mdBar(G,[x,h.g(t),h.z(t)],[x,h.g(t)+H,h.z(t)],r,mat,6)}}
function mdMotor(k,col,band){const g=new THREE.Group(),c=mdMat(col,85);
  mdSide(g,[[-.12,.12],[.2,.1],[.24,.3],[.16,.48],[-.06,.5],[-.16,.36]].map(p=>[p[0]*k,p[1]*k]),.28*k,c,0,.05*k);
  mdAdd(g,mdBox(.3*k,.05*k,.38*k),mdMat(band,60),0,.24*k,.03*k);mdAdd(g,mdBox(.2*k,.12*k,.26*k,.02),MDBK(),0,.06*k,.02*k);
  mdAdd(g,mdBox(.09*k,.75*k,.16*k),MDBK(),0,-.3*k,.05*k);mdAdd(g,mdBox(.03*k,.02*k,.36*k,.005),MDBK(),.0,-.5*k,.14*k);
  const b=mdAdd(g,mdSph(.065*k),MDBK(),0,-.66*k,.08*k);b.scale.set(1,1,2.6);
  for(let i=0;i<3;i++){const p=mdAdd(g,mdBox(.07*k,.17*k,.012*k,.004),MDST(),0,-.66*k,.26*k);p.rotation.z=i*2.094;p.rotation.y=.5;p.position.x=-Math.sin(i*2.094)*.09*k;p.position.y+=Math.cos(i*2.094)*.09*k}
  mdAdd(g,mdBox(.16*k,.26*k,.1*k),mdMat('#5a6266',60),0,-.02*k,-.13*k);return g}
function mdSeat(G,x,y,z,k,c1,c2,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;G.add(g);mdAdd(g,mdCyl(.05*k,.09*k,.28*k),MDST(),0,.14*k,0);mdAdd(g,mdBox(.46*k,.12*k,.44*k,.05*k),mdMat(c1,30),0,.33*k,0);mdAdd(g,mdBox(.36*k,.03*k,.34*k,.01),mdMat(c2,30),0,.4*k,-.01);mdAdd(g,mdBox(.44*k,.46*k,.1*k,.05*k),mdMat(c1,30),0,.62*k,.21*k,.16);mdAdd(g,mdBox(.3*k,.32*k,.03*k,.01),mdMat(c2,30),0,.62*k,.145*k,.16);return g}
function mdRodProp(G,a,b,c){mdBar(G,a,b,.014,mdMat(c,60),6);const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),p=A.clone().lerp(B,.2);mdAdd(G,mdCyl(.05,.05,.06),MDST(),p.x,p.y,p.z+.05,0,0,1.57)}
function mdWheel(G,x,y,z,r,rx){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.x=rx;G.add(g);mdAdd(g,new THREE.TorusGeometry(r,r*.09,8,24),MDBK());for(let i=0;i<3;i++)mdAdd(g,mdBox(r*2,r*.1,r*.08,.004),MDST(),0,0,0,0,0,i*1.047);mdAdd(g,mdSph(r*.17),MDST())}
function mdCleat(G,x,y,z,k=1){mdBar(G,[x,y+.05*k,z-.1*k],[x,y+.05*k,z+.1*k],.013*k,MDST(),6);mdBar(G,[x,y,z],[x,y+.05*k,z],.02*k,MDST(),6)}
function mdPaddle(col){const g=new THREE.Group();mdBar(g,[-1.05,0,0],[1.05,0,0],.016,MDBK());for(const s of[1,-1]){const b=mdAdd(g,mdSph(.1,14,8),mdMat(col,60),s*1.18,0,0);b.scale.set(2.1,.9,.16);b.rotation.x=s*.5;mdAdd(g,new THREE.TorusGeometry(.024,.008,6,12),MDRB(),s*.78,0,0,0,1.57)}return g}
function mdTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
let mdTk;function mdTeak(){return mdTk||(mdTk=new THREE.MeshPhongMaterial({map:mdTex(128,128,(g)=>{g.fillStyle='#b98a55';g.fillRect(0,0,128,128);const R=mdRnd(5);for(let i=0;i<8;i++){g.fillStyle=['#c29560','#b38250','#ba8c58'][i%3];g.fillRect(i*16,0,14,128);g.fillStyle='#3a2a1a';g.fillRect(i*16+14,0,2,128)}g.globalAlpha=.12;g.fillStyle='#5b3a1c';for(let i=0;i<120;i++)g.fillRect(R()*128,R()*128,1,14+R()*30)}),shininess:12,specular:0x181008}),mdTk.map.repeat.set(1.4,1.4),mdTk)}
function mdGrip(c){const k='grip'+c;return mdMC[k]||(mdMC[k]=new THREE.MeshPhongMaterial({map:mdTex(64,64,g=>{g.fillStyle=c;g.fillRect(0,0,64,64);const R=mdRnd(9);for(let i=0;i<420;i++){g.fillStyle=R()<.5?'#ffffff22':'#00000030';g.fillRect(R()*64,R()*64,2,2)}}),shininess:4,specular:0x080808}))}

const MDBOAT={
kayak(G){const h=mdHull({L:3.3,W:.68,H:.2,rise:.16,dr:.13,dbl:1,st:.2,kf:.72,fl:.3,rp:3.5});h.o_w=.2;
  mdHullMesh(G,h,[[0,.55,'#f3efe2'],[.55,.6,'#1a1d1f'],[.6,1,'#d3222f']]);
  mdDeck(G,h,t=>h.g(t)-.001,.004,.996,mdMat('#d3222f',85),{crown:.085,n:46});mdRail(G,h,.013,MDRB(),.01,.99);
  const c=new THREE.Group();c.position.set(0,.29,.32);G.add(c);const r=mdAdd(c,new THREE.TorusGeometry(.3,.022,8,36),MDRB(),0,0,0,Math.PI/2);r.scale.set(.86,1.42,1.5);
  const sk=mdAdd(c,mdCyl(.15,.315,.15,28),mdMat('#23292c',8),0,.075,0);sk.scale.set(.88,1,1.42);
  mdTube(G,[[-.2,.345,-.32],[.2,.345,-.32]],.006,MDBK(),4);for(const[z,w]of[[-.55,.17],[-.75,.14]])for(const s of[1,-1])mdBar(G,[-s*w,.33,z],[s*w,.345,z-.2],.005,MDBK(),5);
  const ha=mdAdd(G,mdCyl(.12,.125,.02,24),MDRB(),0,.36,-1.02,.05);ha.scale.set(.9,1,1);
  for(const s of[1,-1])mdTube(G,[[-.04,h.g(.97)+.03,s*1.5],[0,h.g(.97)+.07,s*1.54],[.04,h.g(.97)+.03,s*1.5]],.01,MDRB(),8);
  const st=mdAdd(G,mdBox(.05,.004,.7,.001),mdMat('#fff',60),0,.352,-.72);st.visible=false;
  const p=mdPaddle('#ffd23f');p.position.set(0,.6,-.28);p.rotation.set(0,.12,.08);G.add(p);G.userData.paddle=p},
kayak2(G){const h=mdHull({L:3.8,W:.92,H:.27,rise:.17,dr:.16,dbl:1,st:.2,kf:.74,fl:.25});h.o_w=.3;const sg='#7d9470',dk=mdMat('#20272a',12);
  mdHullMesh(G,h,[[0,.5,'#5f7455'],[.5,.56,'#e8a33a'],[.56,1,sg]],null,40);mdDeck(G,h,t=>h.g(t)-.001,.004,.996,mdMat(sg,30),{crown:.03,n:46});mdRail(G,h,.017,dk,.01,.99);
  mdAdd(G,mdBox(.46,.03,1.15,.012),mdGrip('#2b3436'),0,.352,-.45);mdAdd(G,mdBox(.5,.07,.44,.03),dk,0,.37,.42);mdAdd(G,mdBox(.46,.42,.07,.03),dk,0,.56,.67,.2);
  mdAdd(G,mdBox(.36,.05,.3,.02),mdMat('#59664f',10),0,.41,.42);
  mdAdd(G,mdBox(.16,.13,.24,.03),mdMat('#e8a33a',50),0,.37,-.62);for(const s of[1,-1]){mdBar(G,[s*.08,.4,-.62],[s*.08,.4+s*.09,-.55],.012,MDST());mdAdd(G,mdBox(.1,.02,.14,.006),MDBK(),s*.14,.4+s*.09,-.55)}
  mdAdd(G,mdBox(.5,.24,.42,.02),mdMat('#2c3b44',15),0,.43,1.12);mdAdd(G,mdBox(.52,.03,.44,.01),MDBK(),0,.55,1.12);
  for(const s of[1,-1]){mdBar(G,[s*.29,.3,.98],[s*.31,.62,1.04],.024,MDBK());mdRodProp(G,[s*.31,.55,1.03],[s*.44,2.1,1.6],s>0?'#1d5fa8':'#b3202c')}
  mdBar(G,[.3,.3,-.72],[.3,.48,-.74],.012,MDBK());mdAdd(G,mdBox(.19,.13,.035,.01),MDBK(),.3,.54,-.75,-.35);mdAdd(G,mdBox(.16,.1,.006,.002),mdMat('#1d6f86',70,{emissive:0x0c3a48}),.3,.545,-.728,-.35);
  const hh=mdAdd(G,mdBox(.34,.025,.5,.01),dk,0,.345,-1.28,.03);
  mdBar(G,[.25,h.g(.5)+.02,-.3],[.25,h.g(.5)+.02,-.9],.01,MDST());mdBar(G,[-.25,h.g(.5)+.02,-.3],[-.25,h.g(.5)+.02,-.9],.01,MDST());
  const p=mdPaddle('#e8a33a');p.position.set(0,.74,-.3);p.rotation.set(0,.12,.08);G.add(p);G.userData.paddle=p},
chaloupe(G){const h=mdHull({L:4.5,W:1.65,H:.5,rise:.3,dr:.22,st:.84,full:.45,kf:.72,kp:2.4,fl:.3}),al=mdMat('#aab4b8',70),wd=mdMat('#9b6b3d',20);
  mdHullMesh(G,h,[[0,.6,'#a4aeb3'],[.6,.63,'#7c878c'],[.63,.86,'#1f5a4a'],[.86,.885,'#e9efef'],[.885,1,'#b9c3c7']],'#98a3a7');
  mdDeck(G,h,.1,.01,.88,mdGrip('#7f8a8e'));for(let i=0;i<7;i++){const t=.12+i*.11,q=[];for(const s of[1,-1])for(let j=0;j<=8;j++){const u=s>0?1-j/8*.55:.45+j/8*.55,[x,y]=h.xy(t,u);q.push([s*x*.965,y,h.z(t)])}for(const w of[q.slice(0,9),q.slice(9)])mdTube(G,w,.014,al,12)}
  mdRail(G,h,.028,al,0,.997);mdBulwark(G,h,.012,.1,mdMat('#98a3a7',50),.05);
  for(const[z,y]of[[1.62,.4],[.62,.4],[-.75,.42]]){const w=h.at(h.t(z),y);mdAdd(G,mdBox(w*2-.02,.04,.32,.012),wd,0,y,z);mdAdd(G,mdBox(w*1.7,.29,.24,.01),mdMat('#8d989d',40),0,y-.165,z)}
  mdDeck(G,h,t=>h.g(t)-.05,.86,.985,al,{n:10});mdCleat(G,0,h.g(.93)-.04,h.z(.92));
  const k=mdAdd(G,mdBox(.3,.2,.22,.02),mdMat('#2f7d4f',30),.42,.2,-.1);mdAdd(G,mdBox(.32,.05,.24,.015),mdMat('#e4e8e4',30),.42,.32,-.1);
  mdTube(G,[[-.35,.14,-1.2],[-.2,.15,-1.05],[-.42,.16,-1],[-.5,.15,-1.2],[-.3,.17,-1.25],[-.2,.17,-1.1]],.018,mdMat('#d9c27a',8),50);
  for(const s of[1,-1]){const x=s*(h.w(.5)-.17);mdBar(G,[x,.46,-1.1],[x,.47,1.25],.02,wd);mdAdd(G,mdBox(.11,.02,.5,.008),wd,x,.46,-1.3)}
  const m=mdMotor(.8,'#20262a','#d3222f');m.position.set(0,.55,2.37);mdBar(m,[0,.12,-.15],[.06,.2,-.6],.02,MDBK());G.add(m);G.userData.motor=m},
bass(G){const h=mdHull({L:6.2,W:2.35,H:.5,rise:.14,dr:.36,st:.9,full:.4,bp:2.6,kf:.66,fl:.25,rp:2}),c=mdGrip('#3f474b'),rd=mdMat('#a81622',95),bk=MDBK();
  mdHullMesh(G,h,[[0,.5,'#e9ecec'],[.5,.56,'#15191b'],[.56,.8,'#a81622'],[.8,.84,'#e9ecec'],[.84,1,'#6e0d16']],'#2a3033',100);
  mdDeck(G,h,.1,.05,.6,c);mdDeck(G,h,.4,.545,.975,c,{in:.06});mdDeck(G,h,.42,.005,.2,c,{in:.06});
  mdDeck(G,h,t=>h.g(t)-.004,.86,.997,rd,{n:14,crown:.03});mdRail(G,h,.035,rd,0,.997,-.01);mdRail(G,h,.012,MDST(),0,.99,-.07,-.015);
  for(const[t,y0]of[[.545,.1],[.2,.1]])mdAdd(G,mdBox(h.at(t,.3)*2,.31,.04,.01),mdMat('#30383b',20),0,.25,h.z(t));
  for(const[x,z,w,d]of[[-.45,-1.75,.62,.7],[.45,-1.75,.62,.7],[0,-.72,.9,.42]]){mdAdd(G,mdBox(w,.012,d,.004),mdGrip('#4d565a'),x,.404,z);mdAdd(G,mdBox(.09,.012,.05,.004),MDST(),x,.41,z+d/2-.07)}
  mdAdd(G,mdBox(.3,.05,.22,.02),bk,-.3,.43,-2.2,-.2);
  const tm=new THREE.Group();tm.position.set(.42,.6,-2.35);G.add(tm);mdBar(tm,[0,0,0],[-.1,.05,.95],.025,bk);const mh=mdAdd(tm,mdCyl(.07,.07,.24,14),bk,-.1,.06,1.0,1.57);mdBar(tm,[0,-.08,-.1],[0,.02,.15],.04,bk);
  mdSide(G,[[.1,.1],[.75,.1],[.7,.62],[.42,.8],[.18,.74]],.68,rd,.62,.04);mdAdd(G,mdBox(.56,.26,.02,.01),bk,.62,.72,.6,-.95);mdAdd(G,mdBox(.3,.18,.03,.01),mdMat('#1d6f86',70,{emissive:0x0c3a48}),.62,.88,.5,-.35);
  mdWheel(G,.62,.68,.78,.17,-.5);mdSide(G,[[.12,.78],[.2,.76],[.42,1.05],[.38,1.07]],.6,mdMat('#9cc4cf',90,{transparent:true,opacity:.4}),.62,.005);
  mdSeat(G,.62,.1,1.25,1,'#d9dcda','#a81622');mdSeat(G,-.62,.1,1.25,1,'#d9dcda','#a81622');mdSeat(G,0,.42,2.1,.9,'#d9dcda','#a81622');
  for(const s of[1,-1])mdRodProp(G,[-s*.75,.46,.2],[-s*.7,.47,-1.4],s>0?'#1d5fa8':'#c79a2e');mdCleat(G,.3,.63,-2.62);mdCleat(G,-.3,.63,-2.62);
  const m=mdMotor(1.6,'#14181a','#a81622');m.position.set(0,.72,3.32);G.add(m);G.userData.motor=m},
hauturier(G){const h=mdHull({L:11,W:3.6,H:1.35,rise:.75,dr:.8,st:.86,full:.45,bp:2.2,kf:.68,fl:.36,rp:2.6}),wh=mdMat('#f2f4f2',70),bl=mdMat('#123f73',80),gl=mdMat('#0d1b22',100),st=MDST(),gr=mdGrip('#c9cfcc');
  mdHullMesh(G,h,[[0,.42,'#8c2a22'],[.42,.47,'#f2f4f2'],[.47,.88,'#123f73'],[.88,.91,'#f2f4f2'],[.91,1,'#0d2f57']],'#e6eae8');
  mdDeck(G,h,.6,.01,.42,gr);mdDeck(G,h,t=>1.1+Math.max(0,t-.6)*.5,.4,.965,gr);mdAdd(G,mdBox(h.at(.4,.9)*2,.52,.06),wh,0,.86,h.z(.4));
  mdRail(G,h,.06,wh,0,.997,.02);mdBulwark(G,h,.012,.6,wh,.1);mdFence(G,h,.02,st,.6,.985,.36,7);
  mdSide(G,[[1.1,1.1],[1.1,3.05],[-1.05,3.05],[-1.65,1.95],[-1.75,1.1]],2.35,wh,0,.06);
  mdSide(G,[[.85,2.15],[.85,2.8],[-1.03,2.8],[-1.43,2.15]],2.4,gl,0,.03);for(const z of[.35,-.35])mdSide(G,[[z,2.1],[z,2.85],[z-.08,2.85],[z-.08,2.1]],2.44,wh,0,.01);for(const x of[-.38,.38])mdSide(G,[[-1.07,2.86],[-1.53,2.1],[-1.6,2.1],[-1.13,2.86]],.07,wh,x,.005);
  mdSide(G,[[2,3.05],[2,3.17],[-1.3,3.17],[-1.42,3.08],[-1.3,3.05]],2.7,wh,0,.03);mdSide(G,[[2.02,3.08],[2.02,3.12],[-1.44,3.12],[-1.44,3.08]],2.74,bl,0,.01);
  for(const s of[1,-1]){mdBar(G,[s*1.2,.6,1.9],[s*1.2,3.1,1.9],.035,st);
    for(const z of[1.75,.1])mdBar(G,[s*1.05,3.15,z],[s*.8,5,z*.6+.25],.03,st);mdBar(G,[s*.92,4.1,1.45],[s*.92,4.1,.18],.02,st);
    const o1=[s*1.3,2.6,.9],o2=[s*2.4,7,3];mdBar(G,o1,o2,.03,st);mdBar(G,[s*1.35,3.1,.9],[s*1.56,3.7,1.4],.014,st)}
  mdAdd(G,mdBox(1.75,.07,1.4,.03),wh,0,5,.8);mdAdd(G,mdBox(1.5,.42,.1,.04),bl,0,4.05,.1);mdAdd(G,mdBox(1.6,.05,1.3,.02),wh,0,4,.75);
  mdAdd(G,mdCyl(.22,.25,.14,20),wh,0,5.12,.6);const rb=mdAdd(G,mdBox(.8,.08,.1,.02),wh,0,5.33,.9);mdBar(G,[0,5.05,.9],[0,5.33,.9],.03,st);for(const x of[-.6,.6])mdBar(G,[x,5.02,1.2],[x,6.6,1.6],.01,wh,5);
  mdAdd(G,mdBox(.8,1.3,.04,.01),mdMat('#1a2a33',90),.5,1.45,1.12);
  mdAdd(G,mdCyl(.09,.14,.5),st,0,.85,3.1);mdAdd(G,mdBox(.62,.1,.58,.04),mdMat('#e6e9e6',30),0,1.13,3.1);mdAdd(G,mdBox(.6,.66,.1,.04),mdMat('#e6e9e6',30),0,1.5,2.82,-.12);for(const s of[1,-1])mdAdd(G,mdBox(.07,.07,.5,.02),mdTeak(),s*.34,1.35,3.1);
  for(const s of[1,-1]){mdRodProp(G,[s*1.35,1.3,3.4],[s*1.95,3.4,4.6],'#c79a2e');mdRodProp(G,[s*1.05,1.3,4.9],[s*1.35,3.3,6.1],'#c79a2e')}
  mdAdd(G,mdBox(1,.45,.55,.03),wh,-.9,.84,4.5);mdAdd(G,mdBox(1.02,.05,.57,.02),bl,-.9,1.08,4.5);
  // plage avant
  mdAdd(G,mdBox(.62,.05,.62,.02),bl,0,1.2,-3.9);mdAdd(G,mdBox(.5,.02,.5,.008),wh,0,1.235,-3.9);mdAdd(G,mdCyl(.11,.13,.18,16),st,0,1.38,-4.55);mdAdd(G,mdCyl(.16,.16,.05,16),st,0,1.48,-4.55);
  mdTube(G,[[0,1.42,-4.6],[0,1.45,-4.95],[0,h.g(.98)+.05,-5.3]],.025,st,12);mdAdd(G,mdBox(.2,.05,.7,.02),st,0,h.g(.99)+.05,-5.35);
  for(const s of[1,-1])mdCleat(G,s*(h.w(.86)-.22),h.g(.86)+.06,h.z(.86),1.6)},
yacht(G){const h=mdHull({L:16,W:4.6,H:1.75,rise:.7,dr:.95,st:.88,full:.42,bp:2.1,kf:.66,fl:.36,rp:2.2}),wh=mdMat('#f8f9f8',95),gl=mdMat('#0a1216',110),st=MDST(),cr=mdMat('#e9e2d2',20),tk=mdTeak();
  mdHullMesh(G,h,[[0,.4,'#1c2c3a'],[.4,.43,'#b98a3a'],[.43,1,'#f8f9f8']],'#eef0ee',110);
  for(const s of[1,-1]){const q=[],p=[],ix=[];for(let i=0;i<=24;i++){const t=.3+i/24*.42,k=Math.pow(Math.sin(Math.PI*Math.min(1,.06+i/24*.92)),.5);for(const j of[-1,-.6,-.2,.2,.6,1]){const y=1.12+t*.35+j*.17*k,x=h.at(t,y)+.035;p.push(s*x,y,h.z(t))}}for(let i=0;i<24;i++)for(let j=0;j<5;j++){const a=i*6+j,b=a+6;s>0?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();mdAdd(G,g,gl)}
  mdDeck(G,h,.7,.004,.2,tk);mdAdd(G,mdBox(h.at(.2,1)*2,.95,.08),wh,0,1.12,h.z(.2));mdDeck(G,h,t=>1.55+Math.max(0,t-.55)*.55,.19,.975,tk);mdRail(G,h,.07,wh,0,.997,.01);mdBulwark(G,h,.008,.7,wh,.1);
  mdFence(G,h,.022,st,.5,.985,.42,12);
  mdSide(G,[[4.3,1.5],[4.3,3.6],[.2,3.6],[-1.5,2.55],[-2.7,1.95],[-2.9,1.55]],3.1,wh,0,.1);
  mdSide(G,[[3.9,2.3],[3.8,3.3],[.3,3.3],[-1.05,2.62],[-1.75,2.3]],3.16,gl,0,.04);for(const z of[2.7,1.5])mdSide(G,[[z,2.25],[z-.15,3.36],[z-.25,3.36],[z-.1,2.25]],3.2,wh,0,.01);
  mdSide(G,[[6.2,3.58],[6.1,3.78],[.3,3.8],[-.35,3.55],[.3,3.5]],3.5,wh,0,.06);
  mdSide(G,[[.8,3.75],[.2,3.75],[-.1,3.9],[.35,4.35],[.5,4.35]],2.7,wh,0,.04);mdSide(G,[[.42,4.3],[.1,4.05],[.05,4.1],[.6,4.65],[.68,4.62]],2.5,gl,0,.01);
  for(const s of[1,-1]){mdSide(G,[[4.6,3.75],[3.7,3.75],[3.1,5.3],[3.5,5.3]],.16,wh,s*1.45,.04);mdBar(G,[s*1.35,4.2,.6],[s*1.3,5.3,1],.03,st);mdBar(G,[s*1.55,1.6,5.3],[s*1.55,3.6,5.7],.04,st)}
  mdSide(G,[[4.3,5.28],[4.2,5.42],[.7,5.42],[.3,5.3]],3.1,wh,0,.05);mdAdd(G,mdSph(.3,20,14),wh,.6,5.65,3.2);mdAdd(G,mdSph(.22,20,14),wh,-.6,5.6,3.2);mdAdd(G,mdBox(1,.08,.12,.02),wh,0,5.85,3);mdBar(G,[0,5.4,3],[0,5.85,3],.05,wh);mdBar(G,[0,5.5,3.6],[.0,6.9,4],.012,wh,5);
  mdWheel(G,.55,4.45,.95,.2,-.5);mdSeat(G,.55,3.8,1.5,1.05,'#e9e2d2','#c9bda4');mdAdd(G,mdBox(2.4,.42,.7,.08),cr,0,4,2.9);mdAdd(G,mdBox(2.4,.4,.18,.06),cr,0,4.35,3.2);
  mdAdd(G,mdBox(2.6,.44,.7,.08),cr,0,.94,6.9);mdAdd(G,mdBox(2.6,.42,.18,.06),cr,0,1.3,7.3);mdAdd(G,mdBox(1.1,.06,.7,.02),tk,0,1.12,5.95);mdBar(G,[0,.7,5.95],[0,1.1,5.95],.05,st);
  mdAdd(G,mdBox(3.7,.1,1,.04),tk,0,.32,8.3);
  // bain de soleil avant, au ras de la timonerie
  mdAdd(G,mdBox(2.1,.24,1.15,.09),cr,0,1.8,-3.55);
  mdAdd(G,mdBox(.72,.05,.72,.02),wh,0,1.72,-5.95);mdAdd(G,mdBox(.56,.02,.56,.008),gl,0,1.75,-5.95);mdAdd(G,mdCyl(.12,.14,.2,16),st,0,1.86,-6.7);mdAdd(G,mdCyl(.17,.17,.05,16),st,0,1.98,-6.7);mdTube(G,[[0,1.9,-6.8],[0,1.92,-7.2],[0,h.g(.98)+.04,-7.7]],.028,st,12);mdAdd(G,mdBox(.22,.06,.7,.02),st,0,h.g(.99)+.06,-7.85);
  for(const s of[1,-1])mdCleat(G,s*(h.w(.84)-.3),h.g(.84)+.06,h.z(.84),1.8);
  for(const s of[1,-1])mdRodProp(G,[s*1.7,1.75,5.8],[s*2.3,3.9,7],'#c79a2e')}};
function boatMesh(id){const G=new THREE.Group();MDBOAT[id](G);return G}

/* --- leurres --- */
function mdHook(g,x,y,z,k=1,tr=true){const m=mdMat('#8f989c',100),H=new THREE.Group();H.position.set(x,y,z);for(let i=0;i<(tr?3:1);i++){const q=new THREE.Group();q.rotation.y=i*2.094;H.add(q);mdBar(q,[0,0,0],[0,-.028*k,0],.0016*k,m,5);mdAdd(q,new THREE.TorusGeometry(.009*k,.0016*k,5,12,Math.PI),m,.009*k,-.028*k,0,0,0,Math.PI);mdAdd(q,new THREE.ConeGeometry(.0028*k,.01*k,5),m,.018*k,-.023*k,0)}g.add(H);return H}
const mdEye=(g,x,y,z,r)=>{for(const s of[1,-1]){mdAdd(g,mdSph(r,10,8),mdMat('#ffd23f',90),s*x,y,z);mdAdd(g,mdSph(r*.62,10,8),MDBK(),s*(x+r*.55),y,z)}};
function mdLathe(p,n=18){return new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n)}
const mdRing=(g,y=0,r=.005)=>mdAdd(g,new THREE.TorusGeometry(r,.0014,6,12),MDST(),0,y,0);
function mdSpoon(g,L,W,c,c2){const e=mdSph(.5,30,22),p=e.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i),k=.72+.5*v;p.setX(i,p.getX(i)*k)}e.computeVertexNormals();const a=mdAdd(g,e,mdMat(c,115),0,-L/2,0);a.scale.set(W*.92,L,W*.2);const b=mdAdd(g,e,mdMat(c2,95),0,-L*.52,W*.055);b.scale.set(W*.42,L*.82,W*.14)}
function mdFishy(g,o){ // corps de poisson-nageur couché : tête vers +y (attache), queue vers -y
  const b=mdAdd(g,mdLathe(o.p),mdMat(o.c,90));b.scale.set(o.sx||.62,1,1);const t=mdAdd(g,mdLathe(o.p.map(q=>[q[0]*1.01,q[1]])),mdMat(o.top,90));t.scale.set((o.sx||.62)*.8,1,.7);t.position.z=-o.r*.36;if(o.bel){const u=mdAdd(g,mdLathe(o.p.map(q=>[q[0],q[1]*.96-.003])),mdMat(o.bel,90));u.scale.set((o.sx||.62)*.8,1,.7);u.position.z=o.r*.34}}
const MDLURE={
ver(g){mdHook(g,0,-.03,0,1.3,false);mdTube(g,[[0,-.03,0],[.012,-.05,.006],[-.004,-.07,.012],[.02,-.085,0],[.036,-.07,-.008],[.04,-.1,.006],[.022,-.125,0],[.034,-.15,.008]],.0065,mdMat('#c4695f',60),50);mdAdd(g,mdSph(.0082,10,8),mdMat('#d98a7c',50),.0,-.066,.01);mdBar(g,[0,0,0],[0,-.03,0],.0012,MDST())},
mais(g){mdHook(g,0,-.03,0,1.5,false);mdBar(g,[0,0,0],[0,-.03,0],.0012,MDST());[[0,-.045,0],[.004,-.064,.008],[.016,-.08,-.004],[.03,-.07,.004]].forEach((p,i)=>{const m=mdAdd(g,mdSph(.013,12,10),mdMat('#f5c21d',70),...p,.3*i,0,i);m.scale.set(1,1.15,.72);mdAdd(g,mdSph(.005,8,6),mdMat('#fbeebc',30),p[0]*.9,p[1]+.012,p[2])})},
mene(g){const f=fishMesh('coregone');f.scale.set(.15,.12,.15);f.rotation.z=Math.PI/2-.2;f.position.set(0,-.09,0);g.add(f);mdHook(g,.006,-.035,.01,1.3,false);mdBar(g,[0,0,0],[.006,-.035,.01],.0012,MDST())},
crevette(g){const m=mdMat('#f08a62',70),l=mdMat('#f9c3a5',50);let P=[[0,-.03],[.012,-.045],[.026,-.056],[.038,-.072],[.04,-.09],[.032,-.106],[.018,-.115]];P.forEach((p,i)=>{const s=mdAdd(g,mdSph(.0145-i*.0012,12,10),i%2?m:l,p[0],p[1],0);s.scale.set(1,1,.8)});for(const a of[-.5,0,.5])mdAdd(g,mdBox(.02,.004,.009,.0015),m,.006,-.12,a*.014,0,a,.2);for(let i=1;i<6;i++)for(const s of[1,-1])mdBar(g,[P[i][0]-.004,P[i][1],s*.005],[P[i][0]-.022,P[i][1]-.012,s*.007],.0012,l,4);for(const s of[1,-1]){mdAdd(g,mdSph(.0032),MDBK(),-.004,-.022,s*.008);mdTube(g,[[0,-.02,s*.004],[-.03,0,s*.02],[-.03,-.05,s*.035]],.0008,m,16)}mdHook(g,-.004,-.05,0,1.5,false)},
rotative(g){mdRing(g);mdBar(g,[0,0,0],[0,-.105,0],.0014,MDST());const b=new THREE.Group();b.position.set(0,-.012,0);b.rotation.set(-.42,.3,0);g.add(b);mdSpoon(b,.055,.042,'#d9b13c','#d3222f');mdAdd(g,mdSph(.007),mdMat('#d3222f',90),0,-.03,0);const y=mdAdd(g,mdLathe([[.002,0],[.008,-.008],[.0085,-.024],[.003,-.034]]),mdMat('#c9a23a',110),0,-.04,0);mdAdd(g,mdSph(.0055),mdMat('#d3222f',90),0,-.078,0);const h=mdHook(g,0,-.088,0,1.2);for(let i=0;i<16;i++){const a=i*.4;mdBar(g,[0,-.09,0],[Math.cos(a)*.014,-.135-.01*(i%3),Math.sin(a)*.014],.0011,mdMat(i%3?'#d3222f':'#f4f0e4',20),4)}},
cuillere(g){mdRing(g);const b=new THREE.Group();b.position.y=-.007;g.add(b);mdSpoon(b,.115,.056,'#f4f4ef','#d3222f');mdRing(g,-.126);mdHook(g,0,-.13,0,1.6)},
jig(g){mdRing(g);mdAdd(g,mdSph(.0155,16,12),mdMat('#e8f03c',70),0,-.018,0);mdEye(g,.012,-.016,.006,.005);const p=mdMat('#6fae3e',60);mdAdd(g,mdLathe([[.013,0],[.0125,-.02],[.0105,-.045],[.0055,-.066]]),p,0,-.028,0);for(let i=0;i<5;i++)mdAdd(g,new THREE.TorusGeometry(.0125-i*.0008,.0014,6,16),mdMat('#4f8a2a',40),0,-.036-i*.009,0,1.57);mdTube(g,[[0,-.09,0],[.008,-.11,.004],[.026,-.122,0],[.034,-.105,-.004],[.022,-.098,0]],.004,p,30);const h=mdHook(g,0,-.03,0,1.9,false);h.rotation.y=Math.PI},
mouche(g){mdRing(g);mdAdd(g,mdLathe([[.002,0],[.006,-.008],[.0055,-.034],[.002,-.046]]),mdMat('#8a5a2b',10),0,-.006,0);for(let i=0;i<4;i++)mdAdd(g,new THREE.TorusGeometry(.0058,.0011,5,12),mdMat('#e2b54a',60),0,-.022-i*.006,0,1.57);const k=mdMat('#c9792b',10);for(let i=0;i<30;i++){const a=i*.84,r=.026;mdBar(g,[0,-.012,0],[Math.cos(a)*r,-.012-.006*(i%3),Math.sin(a)*r],.0007,k,4)}for(const s of[1,-1]){const w=mdAdd(g,mdSph(.012,12,8),mdMat('#efe9da',20,{side:THREE.DoubleSide}),s*.012,-.018,-.022);w.scale.set(.55,.3,2);w.rotation.set(-.6,s*.4,0)}for(let i=-2;i<3;i++)mdBar(g,[0,-.05,0],[i*.006,-.085,0],.0008,k,4);mdHook(g,0,-.03,.004,1.3,false).rotation.y=-1.57},
nageur(g){mdRing(g);mdFishy(g,{p:[[.001,-.003],[.012,-.012],[.0185,-.04],[.0175,-.075],[.01,-.11],[.003,-.128]],r:.018,c:'#c8d6da',top:'#1d6a8a',bel:'#f6f1e0'});mdEye(g,.009,-.022,-.002,.0048);const l=mdAdd(g,mdBox(.024,.05,.0022,.001),mdMat('#d6eef2',100,{transparent:true,opacity:.65}),0,.012,.02,.9);for(let i=0;i<6;i++)for(const s of[1,-1])mdAdd(g,mdBox(.002,.005,.022,.001),MDBK(),s*.0112,-.042-i*.011,-.004);mdHook(g,0,-.052,.018,1.1).rotation.x=-.9;mdHook(g,0,-.128,0,1.1)},
popper(g){mdRing(g);mdFishy(g,{p:[[.001,-.012],[.014,-.004],[.0185,-.003],[.019,-.012],[.0165,-.04],[.013,-.07],[.0065,-.094],[.002,-.1]],r:.018,sx:.9,c:'#f7f5ec',top:'#d3222f',bel:'#fff'});mdEye(g,.0155,-.022,-.003,.0056);mdHook(g,0,-.05,.017,1.1).rotation.x=-.9;mdHook(g,0,-.1,0,1.1);for(let i=0;i<14;i++){const a=i*.45;mdBar(g,[0,-.1,0],[Math.cos(a)*.014,-.15,Math.sin(a)*.014],.001,mdMat(i%2?'#fff':'#d3222f',10),4)}},
grenouille(g){mdRing(g);const c=mdMat('#5f9a2f',55),b=mdMat('#ecebb4',40);let m=mdAdd(g,mdSph(.024,18,14),c,0,-.034,0);m.scale.set(1,1.35,.72);m=mdAdd(g,mdSph(.0225,18,14),b,0,-.035,.005);m.scale.set(.96,1.3,.72);for(const s of[1,-1]){mdAdd(g,mdSph(.0078,12,10),c,s*.0125,-.014,-.012);mdAdd(g,mdSph(.0055,12,10),mdMat('#ffd23f',90),s*.0145,-.012,-.0155);mdAdd(g,mdSph(.003,8,8),MDBK(),s*.016,-.011,-.0195);mdTube(g,[[s*.014,-.055,0],[s*.036,-.062,.002],[s*.026,-.09,0],[s*.044,-.112,0]],.0052,c,20);for(const q of[-1,0,1])mdBar(g,[s*.044,-.112,0],[s*(.05+q*.008),-.134,0],.0018,c,5);mdBar(g,[s*.018,-.026,.002],[s*.036,-.036,.008],.0035,c)}for(let i=0;i<6;i++)mdAdd(g,mdSph(.0038,8,6),mdMat('#2f5a1a',30),(i%2?1:-1)*(.004+i*.0016),-.026-i*.0055,-.0165).scale.z=.4;for(const s of[1,-1]){const h=mdHook(g,s*.006,-.062,-.008,1.2,false);h.rotation.y=s>0?0:Math.PI}},
swimbait(g){mdRing(g);const f=fishMesh('arc');f.scale.setScalar(.24);f.rotation.z=Math.PI/2;f.position.set(0,-.122,0);g.add(f);for(const y of[-.1,-.145]){const r=mdAdd(g,new THREE.TorusGeometry(.02,.003,6,20),MDBK(),0,y,0,1.57);r.scale.set(.75,1.35,1)}mdHook(g,-.02,-.08,0,1.7);mdHook(g,-.018,-.165,0,1.5)},
turlutte(g){mdRing(g);mdAdd(g,mdLathe([[.001,-.004],[.007,-.016],[.0115,-.05],[.013,-.1],[.009,-.13],[.002,-.14]],6),mdMat('#d5dde0',115));mdAdd(g,mdLathe([[.0118,-.03],[.0134,-.062],[.0138,-.09]],6),mdMat('#ff5a7a',80));mdEye(g,.007,-.024,0,.0035);mdHook(g,0,-.144,0,1.9);const s=mdHook(g,.016,-.02,0,1.4,false);mdTube(g,[[0,-.004,0],[.012,-.012,0],[.016,-.02,0]],.0015,mdMat('#ffd23f',20),8)},
calmar(g){const m=mdMat('#e3b7ae',70),d=mdMat('#b8646a',40);mdAdd(g,mdLathe([[.001,0],[.008,-.012],[.0165,-.04],[.017,-.072],[.012,-.084]]),m);for(const s of[1,-1]){const f=mdAdd(g,mdSph(.02,12,8),m,s*.013,-.018,0);f.scale.set(.95,.8,.14);f.rotation.z=s*.6}mdAdd(g,mdSph(.0125,14,10),m,0,-.09,0);mdEye(g,.0105,-.092,.002,.0042);for(let i=0;i<9;i++){const a=i*.7,r=.009,k=i%4==0?1.5:1;mdTube(g,[[Math.cos(a)*r,-.097,Math.sin(a)*r],[Math.cos(a)*r*1.7,-.12*k**.3,Math.sin(a)*r*1.7],[Math.cos(a+.5)*r*1.2,-.15*k**.6,Math.sin(a+.5)*r*1.4]],.0022,i%2?m:d,12)}for(let i=0;i<18;i++)mdAdd(g,mdSph(.0018,6,5),d,Math.cos(i*2.4)*.0168,-.032-i*.0025,Math.sin(i*2.4)*.0168);mdHook(g,0,-.1,.01,2,false)},
traine(g){mdRing(g);mdAdd(g,mdLathe([[.003,-.001],[.0165,-.004],[.0175,-.014],[.0165,-.05],[.012,-.062]]),mdMat('#e8eef0',115));mdAdd(g,mdLathe([[.0168,-.026],[.0178,-.034],[.0172,-.044]]),mdMat('#1d5fa8',90));mdEye(g,.0155,-.02,0,.006);const C=['#1f77c9','#ff4f8b','#f2f5f5','#5fd0c5'];for(let i=0;i<34;i++){const a=i*.74,r=.012;mdTube(g,[[Math.cos(a)*r,-.058,Math.sin(a)*r],[Math.cos(a)*r*1.6,-.12,Math.sin(a)*r*1.6],[Math.cos(a+.2)*r*1.25,-.185-.012*(i%3),Math.sin(a+.2)*r*1.25]],.0018,mdMat(C[i%4],60),8)}mdHook(g,0,-.16,0,2.4,false)},
sangsue(g){mdBar(g,[0,0,0],[0,-.03,0],.0012,MDST());mdHook(g,0,-.03,0,1.4,false);const m=mdMat('#2c2a1c',110);for(const[k,q]of[[1,0],[-1,2.4]]){const P=[[k*.002,-.05,0],[k*.022,-.066,.008],[k*.016,-.09,-.004],[k*.036,-.112,.006],[k*.026,-.142,0]];const t=mdTube(g,P,.0092,m,48),q=t.geometry,a=q.attributes.position,cu=q.parameters.path,o=new THREE.Vector3();for(let i=0;i<=48;i++){cu.getPointAt(i/48,o);const w=.22+.78*Math.pow(Math.sin(Math.PI*(.06+i/48*.88)),.7)+.03*(i%2);for(let j=0;j<8;j++){const e=i*8+j;a.setXYZ(e,o.x+(a.getX(e)-o.x)*w,o.y+(a.getY(e)-o.y)*w,o.z+(a.getZ(e)-o.z)*w*.6)}}q.computeVertexNormals();mdTube(g,P.map(p=>[p[0],p[1],p[2]+.0044]),.0012,mdMat('#c47a2c',60),24)}},
pate(g){mdBar(g,[0,0,0],[0,-.04,0],.0012,MDST());mdHook(g,0,-.04,0,1.7,false);const m=mdMat('#e8b54a',14);const b=mdAdd(g,mdSph(.027,28,20),m,0,-.075,0),p=b.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=1+.07*Math.sin(p.getX(i)*260+p.getY(i)*190)*Math.cos(p.getZ(i)*230);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}b.geometry.computeVertexNormals();const R=mdRnd(3);for(let i=0;i<34;i++){const a=R()*6.28,h=R()*2-1,q=Math.sqrt(1-h*h)*.0268;mdAdd(g,mdSph(.0022,6,5),mdMat(i%3?'#8a5a24':'#f8e7b0',10),Math.cos(a)*q,-.075+h*.0268,Math.sin(a)*q)}},
senko(g){mdRing(g);const c=mdMat('#4c3a63',70);const w=mdTube(g,[[0,-.004,0],[.004,-.04,0],[-.006,-.08,.003],[.002,-.12,-.002],[.016,-.155,0]],.0082,c,50);w.scale.z=1;mdAdd(g,mdSph(.0082,12,8),c,0,-.004,0);mdAdd(g,mdSph(.0082,12,8),c,.016,-.155,0);for(let i=0;i<9;i++)mdAdd(g,new THREE.TorusGeometry(.0083,.0009,5,16),mdMat('#6d5590',60),.003*Math.sin(i),-.03-i*.0035,0,1.57);const R=mdRnd(8);for(let i=0;i<40;i++){const y=R();mdAdd(g,mdSph(.0011,5,4),mdMat(i%2?'#7ff0c0':'#ff7ad0',110),.0078*Math.cos(i*2.4),-.01-y*.13,.0078*Math.sin(i*2.4))}const h=mdHook(g,.006,-.045,0,2.1,false);h.rotation.y=0},
spinner(g){const w=MDST();mdRing(g);mdTube(g,[[0,0,0],[.018,-.03,0],[.034,-.062,0]],.0014,w,14);mdTube(g,[[0,0,0],[-.022,-.03,0],[-.04,-.05,0]],.0014,w,14);for(const[x,y,L,c]of[[-.018,-.02,.036,'#dfe6e8'],[-.04,-.052,.058,'#e2b73a']]){const b=new THREE.Group();b.position.set(x,y,0);b.rotation.set(.35,-.5,-.75);g.add(b);mdSpoon(b,L,L*.62,c,c);mdRing(b,0,.0035)}const hd=mdAdd(g,mdSph(.0125,16,12),mdMat('#f2f2ea',90),.036,-.066,0);hd.scale.set(.85,1.35,.85);hd.rotation.z=.45;mdEye(g,.0,-.0,0,.0001);for(const s of[1,-1]){mdAdd(g,mdSph(.0042,10,8),mdMat('#d3222f',90),.037,-.065,s*.0095);mdAdd(g,mdSph(.0024,8,8),MDBK(),.037,-.065,s*.0128)}for(let i=0;i<46;i++){const a=i*.79,q=.018+.006*(i%3);mdTube(g,[[.04,-.076,0],[.046+Math.cos(a)*q*.7,-.1,Math.sin(a)*q],[.06+Math.cos(a)*q,-.142-.008*(i%4),Math.sin(a)*q*1.1]],.0011,mdMat(['#c8e04a','#f7f5e4','#7fb02c'][i%3],30),6)}const h=mdHook(g,.044,-.08,0,2.4,false);h.rotation.z=.4},
buzz(g){const w=MDST();mdRing(g);mdTube(g,[[0,0,0],[.02,-.03,0],[.032,-.07,0]],.0014,w,14);mdTube(g,[[0,0,0],[-.024,-.012,0],[-.032,-.05,0],[-.032,-.1,0]],.0014,w,18);const b=new THREE.Group();b.position.set(-.032,-.075,0);b.rotation.y=.5;g.add(b);for(let i=0;i<3;i++){const q=new THREE.Group();q.rotation.y=i*2.094;b.add(q);const s=new THREE.Shape();s.moveTo(.002,.018);s.quadraticCurveTo(.034,.022,.032,-.004);s.quadraticCurveTo(.02,-.018,.002,-.02);const e=mdAdd(q,new THREE.ExtrudeGeometry(s,{depth:.0009,bevelEnabled:false}),mdMat('#dfe6e8',115,{side:THREE.DoubleSide}));e.rotation.y=.5}mdAdd(g,mdSph(.004,8,8),mdMat('#d3222f',90),-.032,-.102,0);const hd=mdAdd(g,mdSph(.0125,16,12),mdMat('#20262b',90),.034,-.078,0);hd.scale.set(.85,1.3,.85);for(const s of[1,-1])mdAdd(g,mdSph(.0042,10,8),mdMat('#ffd23f',90),.035,-.077,s*.0095);for(let i=0;i<44;i++){const a=i*.81,q=.018+.006*(i%3);mdTube(g,[[.036,-.088,0],[.04+Math.cos(a)*q*.7,-.112,Math.sin(a)*q],[.046+Math.cos(a)*q,-.152-.008*(i%4),Math.sin(a)*q*1.1]],.0011,mdMat(['#20262b','#3f4fb0','#5d2a7a'][i%3],50),6)}mdHook(g,.038,-.09,0,2.4,false)},
streamer(g){mdRing(g);const hd=mdAdd(g,mdLathe([[.001,-.002],[.0062,-.007],[.0068,-.017],[.003,-.022]]),mdMat('#20262b',115));mdEye(g,.0048,-.012,0,.0032);mdAdd(g,mdLathe([[.004,0],[.0046,-.02],[.002,-.045]]),mdMat('#d9b13c',115),0,-.02,0);const C=['#1f7f6a','#f3f3ec','#f3f3ec','#ee6a2c','#1f7f6a'];for(let i=0;i<54;i++){const u=(i%9)/8-.5,k=C[Math.min(4,Math.floor((u+.5)*5))],z=.014*Math.sin(i*2.1);mdTube(g,[[0,-.02,0],[u*.034,-.05,z*.5],[u*.03,-.105-.012*(i%4),z*.25]],.00085,mdMat(k,50),7)}for(let i=0;i<8;i++)mdBar(g,[0,-.022,0],[(i-4)*.003,-.12,.003],.0006,mdMat('#bfe9ff',115),4);mdHook(g,0,-.028,0,1.9,false)},
crank(g){mdRing(g);mdFishy(g,{p:[[.001,-.003],[.016,-.01],[.0265,-.032],[.026,-.055],[.015,-.084],[.004,-.1]],r:.026,c:'#e8c93a',top:'#d3451f',bel:'#fff3c8'});mdEye(g,.0125,-.022,-.004,.0062);const s=new THREE.Shape();s.moveTo(-.008,0);s.lineTo(-.016,.05);s.quadraticCurveTo(0,.066,.016,.05);s.lineTo(.008,0);const l=mdAdd(g,new THREE.ExtrudeGeometry(s,{depth:.0018,bevelEnabled:false}),mdMat('#d9f2f7',110,{transparent:true,opacity:.62}),0,-.012,.014,.95);l.rotation.x=1.0;for(let i=0;i<5;i++)for(const q of[1,-1]){const b=mdAdd(g,mdBox(.002,.006,.026,.001),mdMat('#3a2a10',40),q*.0163,-.036-i*.0095,-.004);b.scale.z=1-i*.1}mdHook(g,0,-.05,.026,1.3).rotation.x=-.9;mdHook(g,0,-.1,0,1.3)},
lumi(g){mdRing(g);const a=mdMat('#c9ffd8',60,{emissive:0x36e08a}),b=mdMat('#8affc0',60,{emissive:0x18b86a});mdAdd(g,mdLathe([[.001,-.003],[.011,-.012],[.014,-.034],[.0115,-.072],[.006,-.092],[.002,-.096]],20),a);for(let i=0;i<5;i++)mdAdd(g,new THREE.TorusGeometry(.0138-i*.0008,.0016,6,20),mdMat('#ff4fa0',60,{emissive:0x7a0f40}),0,-.034-i*.011,0,1.57);mdEye(g,.0095,-.018,0,.0046);for(let i=0;i<16;i++){const t=i*.7;mdTube(g,[[Math.cos(t)*.005,-.09,Math.sin(t)*.005],[Math.cos(t)*.015,-.122,Math.sin(t)*.015],[Math.cos(t+.4)*.012,-.16-.01*(i%3),Math.sin(t+.4)*.012]],.0017,b,8)}mdHook(g,0,-.098,0,2);mdHook(g,.014,-.02,0,1.5,false)},
poisson(g){mdBar(g,[0,0,0],[0,-.03,0],.0014,MDST());const f=fishMesh('maquereau');f.scale.setScalar(.25);f.rotation.z=Math.PI/2;f.position.set(0,-.135,0);g.add(f);mdHook(g,.012,-.045,0,2.6,false);mdHook(g,.018,-.12,0,2.6,false)},
pieuvre(g){mdRing(g,0,.007);const c=mdMat('#7a2fd0',95),d=mdMat('#ff5ab0',70),e=mdMat('#2fd0e8',80);mdAdd(g,mdLathe([[.004,-.003],[.02,-.008],[.026,-.028],[.0245,-.052],[.019,-.07]],26),c);mdAdd(g,mdLathe([[.0255,-.036],[.0268,-.044],[.0252,-.054]],26),d);for(const s of[1,-1]){mdAdd(g,mdSph(.0082,14,10),mdMat('#fff6d8',100),0,-.03,s*.0225);mdAdd(g,mdSph(.0046,10,8),MDBK(),0,-.03,s*.0288)}for(let i=0;i<8;i++){const a=i*Math.PI/4,r=.018,w=.35*Math.sin(i*2.3),P=[[Math.cos(a)*r,-.066,Math.sin(a)*r],[Math.cos(a)*r*1.9,-.115,Math.sin(a)*r*1.9],[Math.cos(a+w)*r*1.4,-.175,Math.sin(a+w)*r*1.4],[Math.cos(a+w*2)*r*2.1,-.235,Math.sin(a+w*2)*r*2.1]];mdTube(g,P,.0052,i%2?c:e,22);for(let j=0;j<4;j++)mdAdd(g,mdSph(.0025,6,5),d,Math.cos(a)*r*(1.85),-.1-j*.012,Math.sin(a)*r*1.85)}for(let i=0;i<26;i++){const a=i*.76;mdTube(g,[[Math.cos(a)*.015,-.066,Math.sin(a)*.015],[Math.cos(a)*.024,-.14,Math.sin(a)*.024],[Math.cos(a)*.019,-.2,Math.sin(a)*.019]],.0011,i%3?d:e,6)}mdHook(g,0,-.19,0,3.2,false)}};
function lureMesh(id){const g=new THREE.Group();(MDLURE[id]||MDLURE.ver)(g);return g}
function floatMesh(){const g=new THREE.Group();mdAdd(g,mdSph(.042,20,14),mdMat('#f7f7f2',90));mdAdd(g,new THREE.SphereGeometry(.0426,20,10,0,7,0,Math.PI/2),mdMat('#d3222f',90),0,.002,0);mdAdd(g,mdCyl(.0045,.0045,.09,8),mdMat('#d3222f',60),0,.085,0);mdAdd(g,mdSph(.011,10,8),mdMat('#ffd23f',60),0,.132,0);mdAdd(g,mdCyl(.004,.003,.05,8),MDBK(),0,-.06,0);return g}

/* --- cannes, moulinets --- */
// habillage : k = genre (tel, mouche, lancer, court, surf, gros, leg), h = poignée, m = métal
const MDROD={r0:['vieux','#b98d58','#a59a80'],r7:['tel','#23272a','#c9d2d6'],r1:['lancer','#c79a63','#c9d2d6'],r8:['mouche','#d2a871','#d9b13c'],r2:['lancer','#c79a63','#c9d2d6'],r9:['lancer','#22301c','#a8d06a'],r3:['lancer','#1d2022','#8f9aa0'],r4:['lancer','#2a1a1a','#c9d2d6'],r10:['court','#1a2b2b','#ff9a3a'],r5:['surf','#2a2d2e','#d9b13c'],r11:['surf','#20242a','#c9d2d6'],r6:['gros','#17191b','#d9b13c'],r12:['gros','#1c1226','#e6c34a'],r13:['leg','#f1e7cc','#f0c443']};
function rodMats(id){const r=RODS.find(q=>q.id==id)||RODS[0],q=MDROD[r.id]||MDROD.r0,cork=/vieux|mouche/.test(q[0])||/r1|r2/.test(r.id);
  return{blank:q[0]=='leg'?mdMat('#efe4c6',130,{specular:0xffe9a8,emissive:0x1f1705}):mdMat(r.col,q[0]=='vieux'?25:110),handle:mdMat(q[1],q[0]=='leg'?120:cork?6:16),metal:mdMat(q[2],q[0]=='vieux'?30:120,q[0]=='leg'?{specular:0xfff0b0,emissive:0x3a2600}:undefined)}}
const mdKg=k=>.72+.2*Math.log10(k),mdReelType=id=>({m7:'mouche',m6:'gros',m8:'gros',m9:'elec'}[id]||'spin');
function reelMesh(id){const r=REELS.find(q=>q.id==id)||REELS[0],T=mdReelType(r.id),g=new THREE.Group(),old=r.id=='m0',c=mdMat(r.col,old?18:105),bk=MDBK(),st=T=='gros'||T=='elec'?mdMat(r.id=='m8'?'#e6c34a':'#e9e2c8',115):old?mdMat('#8d8474',25):MDST(),k=mdKg(r.kg);
  const H=new THREE.Group();
  if(T=='spin'){ // tambour fixe, axe selon z, suspendu sous la canne
    mdAdd(g,mdBox(.012,.008,.06,.003),bk,0,0,0);mdAdd(g,mdBox(.01,.035,.014,.003),c,0,-.018,.004,.15);
    let b=mdAdd(g,mdSph(.022,20,14),c,0,-.045,.012);b.scale.set(.75,1,1.05);mdAdd(g,mdCyl(.0225,.0215,.018,28),c,0,-.045,-.014,1.57);mdAdd(g,mdCyl(.013,.013,.034,20),st,0,-.045,.012,0,0,1.57);
    const col=mdMat({m0:'#cfe8d8',m1:'#9fd8ea',m2:'#f3f3f0',m3:'#4f9d4a',m4:'#e8d23a',m5:'#2f78c4'}[r.id]||'#dfe9e2',40);
    mdAdd(g,mdCyl(.0165,.0165,.03,26),col,0,-.045,-.036,1.57);for(let j=0;j<8;j++)mdAdd(g,new THREE.TorusGeometry(.0165,.0008,5,26),col,0,-.045,-.0245-j*.0033);
    mdAdd(g,mdCyl(.0215,.0205,.005,28),st,0,-.045,-.053,1.57);mdAdd(g,mdCyl(.009,.011,.012,16),r.id=='m3'?mdMat('#d3222f',90):c,0,-.045,-.06,1.57);
    for(let j=0;j<6;j++)mdAdd(g,mdCyl(.0026,.0026,.006,8),bk,Math.cos(j*1.047)*.0145,-.045+Math.sin(j*1.047)*.0145,-.0535,1.57);
    mdTube(g,[[-.024,-.045,-.018],[-.03,-.058,-.04],[-.018,-.076,-.05],[.006,-.08,-.05],[.026,-.062,-.04],[.024,-.045,-.018]],.0014,st,30);for(const s of[1,-1])mdAdd(g,mdSph(.005,10,8),c,s*.0235,-.045,-.018);
    H.position.set(-.018,-.047,.012);mdBar(H,[0,0,0],[-.018,0,0],.004,st);mdBar(H,[-.018,0,0],[-.022,-.038,0],.003,st);mdBar(H,[-.022,-.038,0],[-.04,-.038,0],.003,st);const kn=mdAdd(H,mdSph(.0085,12,10),r.id=='m0'?mdMat('#7a4a22',30):bk,-.042,-.038,0);kn.scale.set(1.25,1,1)}
  else if(T=='mouche'){ // moulinet à mouche : grand disque ajouré, axe selon x
    mdAdd(g,mdBox(.01,.007,.066,.003),st);mdAdd(g,mdBox(.012,.016,.018,.004),st,0,-.01,0);
    mdAdd(g,mdCyl(.03,.03,.02,30),mdMat('#e8703a',25),0,-.048,0,0,0,1.57);for(let j=0;j<6;j++)mdAdd(g,new THREE.TorusGeometry(.0301,.0013,6,34),mdMat('#d25c28',20),-.0075+j*.003,-.048,0,0,1.57);
    for(const s of[1,-1]){mdAdd(g,new THREE.TorusGeometry(.037,.0026,8,40),c,s*.0135,-.048,0,0,1.57);for(let j=0;j<8;j++){const a=j*.785;mdBar(g,[s*.0135,-.048,0],[s*.0135,-.048+Math.cos(a)*.036,Math.sin(a)*.036],.0019,c,6)}mdAdd(g,mdCyl(.009,.009,.004,20),s>0?mdMat('#d9b13c',115):st,s*.015,-.048,0,0,0,1.57)}
    H.position.set(-.017,-.048,0);mdBar(H,[0,0,0],[-.002,-.026,0],.0022,st);mdBar(H,[-.002,-.026,0],[-.02,-.026,0],.0045,mdMat('#6b2f1a',50))}
  else if(T=='elec'){ // électrique : carter, écran, câble
    mdAdd(g,mdBox(.02,.01,.075,.003),bk);mdAdd(g,mdBox(.082,.06,.07,.014),mdMat('#20262b',70),0,-.045,.006);for(const s of[1,-1]){mdAdd(g,mdCyl(.038,.038,.012,32),c,s*.041,-.046,0,0,0,1.57);mdAdd(g,mdCyl(.024,.027,.006,28),mdMat('#d9b13c',115),s*.049,-.046,0,0,0,1.57)}
    mdAdd(g,mdCyl(.027,.027,.066,26),mdMat('#eef7fb',45),0,-.046,-.018,0,0,1.57);mdAdd(g,mdBox(.052,.004,.03,.001),mdMat('#0c3a3a',80,{emissive:0x1fbfa0}),0,-.013,.02);mdAdd(g,mdCyl(.006,.006,.006,12),mdMat('#d3222f',60),.03,-.012,.028);
    mdTube(g,[[.02,-.06,.04],[.03,-.085,.06],[.0,-.1,.085],[.02,-.13,.1]],.0035,bk,24);H.position.set(-.052,-.046,0);mdBar(H,[0,0,0],[-.008,0,0],.006,st);mdBar(H,[-.008,.01,0],[-.01,-.044,0],.004,st);mdBar(H,[-.01,-.044,0],[-.034,-.044,0],.0075,mdMat('#d9b13c',100))}
  else{mdAdd(g,mdBox(.02,.01,.07,.003),bk);for(const s of[1,-1]){mdAdd(g,mdCyl(.036,.036,.008,34),c,s*.03,-.046,0,0,0,1.57);mdAdd(g,new THREE.TorusGeometry(.036,.0022,8,36),st,s*.034,-.046,0,0,1.57);mdAdd(g,mdCyl(.02,.022,.006,26),st,s*.036,-.046,0,0,0,1.57)}mdAdd(g,mdCyl(.025,.025,.052,28),mdMat(r.id=='m8'?'#b9bec4':'#e4572e',35),0,-.046,0,0,0,1.57);for(let j=0;j<11;j++)mdAdd(g,new THREE.TorusGeometry(.0251,.0016,5,28),mdMat(r.id=='m8'?'#9aa1a8':'#c94722',25),-.022+j*.0044,-.046,0,0,1.57);for(const a of[.4,1.6,2.8,4.2,5.4])mdBar(g,[-.03,-.046+Math.cos(a)*.032,Math.sin(a)*.032],[.03,-.046+Math.cos(a)*.032,Math.sin(a)*.032],.0028,st);
    mdBar(g,[.04,-.046,0],[.048,-.015,.012],.003,st);mdAdd(g,mdSph(.006,10,8),mdMat('#d3222f',80),.049,-.013,.013);for(const s of[1,-1])mdAdd(g,new THREE.TorusGeometry(.007,.002,6,14),st,s*.025,-.006,0,0,1.57);
    H.position.set(-.04,-.046,0);mdBar(H,[0,0,0],[-.01,0,0],.006,st);mdBar(H,[-.01,.012,0],[-.012,-.045,0],.0042,st);mdBar(H,[-.012,-.045,0],[-.036,-.045,0],.007,bk)}
  g.add(H);g.scale.setScalar(k*1.25);g.userData.handle=H;return g}
function mdRodModel(id){const g=new THREE.Group(),m=rodMats(id),R=RODS.find(r=>r.id==id)||RODS[0],T=(MDROD[R.id]||MDROD.r0)[0],k=.72+.46*Math.log10(R.kg)*.85,fly=T=='mouche',big=T=='gros',tip=T=='court'?1.15:T=='surf'?1.75:1.5;
  if(T=='tel'){for(let i=0;i<6;i++){const y=.1+i*tip/6,q=.0175*k*(1-i*.145);mdAdd(g,mdCyl(q*.94,q,tip/6,14),i%2?mdMat('#f0b27a',90):m.blank,0,y+tip/12,0);mdAdd(g,mdCyl(q*1.15,q*1.15,.018,14),m.metal,0,y,0)}}
  else{mdAdd(g,mdCyl(.004*k,.017*k,tip,14),m.blank,0,.1+tip/2,0);
    if(fly)for(let i=0;i<9;i++)mdAdd(g,mdCyl(.0165*k*(1-i*.085),.0165*k*(1-i*.085),.006,12),mdMat('#d9b13c',60),0,.42+i*.12,0)}
  if(fly){const p=[[.012,0],[.026,.03],[.021,.11],[.026,.2],[.017,.27]].map(q=>[q[0]*k,q[1]]);mdAdd(g,mdLathe(p),m.handle,0,.0,0);mdAdd(g,mdCyl(.017*k,.017*k,.12,14),mdMat('#4a2412',70),0,-.07,0);mdAdd(g,mdCyl(.022*k,.022*k,.02,14),m.metal,0,-.13,0)}
  else if(big){mdAdd(g,mdLathe([[.02,0],[.036,.04],[.036,.28],[.022,.33]].map(q=>[q[0]*k*.8,q[1]])),m.handle,0,.24,0);mdAdd(g,mdCyl(.021*k,.021*k,.3,16),m.metal,0,.1,0);mdAdd(g,mdCyl(.022*k,.022*k,.26,16),m.blank,0,-.18,0);mdAdd(g,mdCyl(.03*k,.026*k,.07,8),m.metal,0,-.33,0);for(const y of[.62,.66,.7])mdAdd(g,mdCyl(.0165*k,.0165*k,.014,12),m.metal,0,y,0)}
  else{mdAdd(g,mdCyl(.023*k,.026*k,.34,16),m.handle,0,-.12,0);mdAdd(g,mdLathe([[.022,0],[.025,.03],[.019,.15]].map(q=>[q[0]*k,q[1]])),m.handle,0,.16,0);mdAdd(g,mdCyl(.02*k,.02*k,.13,14),m.metal,0,.1,0);mdAdd(g,mdSph(.029*k),T=='leg'?m.metal:MDRB(),0,-.3,0)}
  if(T=='leg'){for(const y of[-.22,-.12,-.02,.3])mdAdd(g,new THREE.TorusGeometry(.027*k,.006*k,8,24),m.metal,0,y,0,1.57);for(let i=0;i<26;i++){const y=.36+i*.024,q=.0175*k*(1-(y-.1)/1.7);mdAdd(g,new THREE.TorusGeometry(q,.0022,5,14),i%5?m.metal:mdMat('#c21f3a',110),0,y,0,1.57+.35)}mdAdd(g,new THREE.OctahedronGeometry(.03*k),mdMat('#c21f3a',130,{emissive:0x40050d}),0,-.33,0)}
  for(const y of T=='vieux'?[.31,.75]:[.32,.35,.75,1.1])mdAdd(g,mdCyl(.018*k*(1-y*.42),.018*k*(1-y*.42),.014,12),m.metal,0,y,0);
  [[.3,.03],[.52,.024],[.71,.018],[.87,.013],[1,.01]].forEach(([u,r],i)=>{const y=.1+tip*u,q=r*(fly?.5:T=='surf'?1.35:1);if(big&&i<4){mdAdd(g,mdBox(.03,.03,.05,.006),m.metal,0,y,-.035);mdAdd(g,mdCyl(.012,.012,.034,12),MDST(),0,y,-.055,0,0,1.57)}else mdAdd(g,new THREE.TorusGeometry(q,.0035,7,18),m.metal,0,y,-q-.014,1.57)});
  const rl=fly?REELS.find(r=>r.id=='m7'):T=='leg'?REELS.find(r=>r.id=='m8'):[...REELS].filter(r=>r.id!='m7'&&r.id!='m9').sort((a,b)=>Math.abs(Math.log(a.kg/R.kg))-Math.abs(Math.log(b.kg/R.kg)))[0];
  const e=reelMesh(rl.id);e.scale.multiplyScalar(1.5);e.rotation.x=Math.PI/2;e.position.set(0,fly?-.08:.1,-.02);const q=new THREE.Group();q.add(e);g.add(q);return g}
function mdSpool(l){const g=new THREE.Group(),c=mdMat(l.col,45),i=LINES.indexOf(l),b=mdMat(['#46606a','#1f5f7a','#2c3a40','#24522a','#3a3a20','#16324f','#5a1f16','#3a3f46','#2b2350','#0f3f44'][i%10],70);mdAdd(g,mdCyl(.6,.6,.5,40),c,0,0,0,1.57);for(let j=0;j<16;j++)mdAdd(g,new THREE.TorusGeometry(.602,.016,6,48),c,0,0,-.235+j*.0313);for(const s of[1,-1]){mdAdd(g,mdCyl(.8,.8,.05,44),b,0,0,s*.28,1.57);mdAdd(g,new THREE.TorusGeometry(.78,.03,8,44),b,0,0,s*.29);mdAdd(g,mdCyl(.42,.42,.02,36),mdMat('#f7f5ec',30),0,0,s*.312,1.57);mdAdd(g,mdCyl(.15,.15,.03,24),MDBK(),0,0,s*.315,1.57)}
  mdTube(g,[[.6,0,.05],[.75,-.5,.12],[.95,-.75,.3],[1.25,-.7,.3]],.014,c,30);return g}
const MDX={
g1(g){MDX.cool(g,.62,.4,.4,'#d3222f')},g2(g){MDX.cool(g,.95,.52,.5,'#1d5fa8');for(const z of[.19,-.19]){mdAdd(g,mdCyl(.09,.09,.06,20),MDRB(),-.44,.02,z,1.57);mdAdd(g,mdCyl(.04,.04,.065,16),MDST(),-.44,.02,z,1.57)}mdTube(g,[[.5,.35,.14],[.72,.42,.14],[.74,.42,0],[.72,.42,-.14],[.5,.35,-.14]],.015,MDBK(),30)},
cool(g,w,h,d,c){mdAdd(g,mdBox(w,h,d,.05),mdMat(c,60),0,h/2,0);mdAdd(g,mdBox(w*1.04,h*.26,d*1.05,.04),mdMat('#f4f5f2',60),0,h*1.08,0);mdAdd(g,mdBox(w*.5,.02,d*.5,.008),mdMat('#dfe3e0',40),0,h*1.215,0);for(const s of[-.28,.28])mdAdd(g,mdBox(.06,.09,.03,.01),MDBK(),s*w,h*.95,d/2+.015);mdTube(g,[[-w*.5,h*.8,.08],[-w*.58,h*.72,.08],[-w*.58,h*.72,-.08],[-w*.5,h*.8,-.08]],.014,mdMat('#f4f5f2',40),20);mdTube(g,[[w*.5,h*.8,.08],[w*.58,h*.72,.08],[w*.58,h*.72,-.08],[w*.5,h*.8,-.08]],.014,mdMat('#f4f5f2',40),20);mdAdd(g,mdSph(.025),MDBK(),w*.38,h*.14,d/2)},
g3(g){const wm=mdMat('#eef1f0',70);mdAdd(g,mdBox(1.5,.78,.7,.05),wm,0,.45,0);mdAdd(g,mdBox(1.54,.1,.73,.04),mdMat('#ffffff',80),0,.88,0);mdAdd(g,mdBox(.3,.03,.04,.01),MDST(),0,.84,.38);mdAdd(g,mdBox(.36,.14,.02,.008),mdMat('#2b3236',30),.5,.2,.352);for(let i=0;i<4;i++)mdAdd(g,mdBox(.32,.012,.02,.004),MDBK(),.5,.155+i*.03,.366);mdAdd(g,mdSph(.018),mdMat('#7be05a',50,{emissive:0x2f8a1a}),.28,.24,.355);const f=mdAdd(g,new THREE.PlaneGeometry(.62,.31),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(fishCanvas('saumon')),transparent:true}),-.3,.5,.355);f.material.map.colorSpace=THREE.SRGBColorSpace;f.castShadow=false},
filet(g){mdBar(g,[-.75,-.45,0],[-.1,-.06,0],.022,mdMat('#c79a63',15));mdAdd(g,mdBox(.12,.05,.05,.01),MDST(),-.08,-.05,0,0,0,.54);const R=.34,cx=.26,cy=.12;const r=mdAdd(g,new THREE.TorusGeometry(R,.016,8,40),MDST(),cx,cy,0,Math.PI/2.4,0,0);const n=mdMat('#1f5a4a',10),q=new THREE.Group();q.position.set(cx,cy,0);g.add(q);const P=(a,v)=>{const rr=R*Math.sqrt(1-v*v*.93);return[Math.cos(a)*rr,-v*.5+Math.sin(a)*rr*.26,Math.sin(a)*rr*.96]};for(let i=0;i<20;i++)for(const s of[1,-1]){const l=[];for(let j=0;j<=7;j++)l.push(P(i/20*6.283+s*j*.15,j/7));mdTube(q,l,.0042,n,14)}},
polar(g){const b=MDBK(),l=mdMat('#c96a24',115,{emissive:0x3a1a05});for(const s of[1,-1]){const h=new THREE.Shape();h.moveTo(.03,.09);h.bezierCurveTo(.2,.12,.3,.09,.3,.02);h.bezierCurveTo(.3,-.12,.1,-.16,.05,-.05);h.bezierCurveTo(.03,-.01,.02,.04,.03,.09);const e=new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:true,bevelSize:.02,bevelThickness:.012,curveSegments:16}),i=new THREE.ExtrudeGeometry(h,{depth:.012,bevelEnabled:false,curveSegments:16});const a=mdAdd(g,e,b);a.scale.x=s;if(s<0)a.material=mdMat('#15191b',50,{side:THREE.DoubleSide});const c=mdAdd(g,i,s<0?mdMat('#c96a24',115,{emissive:0x3a1a05,side:THREE.DoubleSide}):l,0,0,.018);c.scale.x=s;mdTube(g,[[s*.31,.06,0],[s*.33,.055,-.2],[s*.32,.03,-.42],[s*.3,-.06,-.5]],.016,b,24)}mdTube(g,[[-.05,.06,.01],[0,.08,.02],[.05,.06,.01]],.016,b,10)},
lampe(g){const s=mdAdd(g,new THREE.TorusGeometry(.3,.045,10,44),mdMat('#d3222f',12),0,0,-.3,1.57);s.scale.set(.86,1.05,1.0);mdAdd(g,mdBox(.24,.17,.1,.04),MDBK(),0,.02,.03);mdAdd(g,mdCyl(.075,.085,.07,24),mdMat('#3a4144',60),0,.02,.1,1.57);mdAdd(g,mdCyl(.066,.066,.012,24),mdMat('#fff8d8',110,{emissive:0xd9c26a}),0,.02,.138,1.57);mdAdd(g,mdBox(.04,.02,.03,.006),mdMat('#d3222f',40),.07,.115,.03)},
son(g,w,h,pro){const b=MDBK();mdAdd(g,mdBox(w,h,.07,.03),mdMat(pro?'#1c2225':'#e8a33a',50),0,h/2+.1,0);const t=mdTex(256,160,(c,W,H)=>{c.fillStyle='#04222b';c.fillRect(0,0,W,H);const R=mdRnd(4);c.fillStyle='#c98a3a';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=4)c.lineTo(x,H*.78+Math.sin(x*.04)*12+R()*5);c.lineTo(W,H);c.fill();c.strokeStyle=pro?'#ffd23f':'#7fe0d0';c.lineWidth=5;for(const[x,y]of[[60,60],[120,90],[190,50],[215,95]]){c.beginPath();c.arc(x,y+14,17,3.6,5.8);c.stroke()}c.fillStyle='#fff';c.font='700 30px sans-serif';c.fillText('12,4 m',12,34)});mdAdd(g,new THREE.PlaneGeometry(w*(pro?.72:.84),h*.76),new THREE.MeshBasicMaterial({map:t}),pro?-w*.08:0,h/2+.1,.037);if(pro)for(let i=0;i<4;i++)mdAdd(g,mdCyl(.016,.016,.02,14),i==1?mdMat('#d3222f',50):mdMat('#8d999d',50),w*.385,h*.2+.13+i*h*.19,.036,1.57);mdAdd(g,mdBox(w*.5,.03,.12,.01),b,0,.06,0);mdBar(g,[0,.0,0],[0,.08,0],.03,b);mdAdd(g,mdCyl(.1,.12,.025,24),b,0,-.01,0)},
g4(g){const w=mdMat('#e9eeee',60),d=mdMat('#c3ced0',90);mdAdd(g,mdBox(1.9,1.5,1.3,.03),w,0,.75,0);for(let i=0;i<7;i++)mdAdd(g,mdBox(.012,1.42,.01,.002),d,-.9+i*.3,.75,.652);mdAdd(g,mdBox(.72,1.22,.07,.02),mdMat('#f7faf9',80),-.35,.66,.67);mdAdd(g,mdBox(.78,1.28,.03,.01),MDST(),-.35,.67,.655);mdBar(g,[-.07,.5,.73],[-.07,.86,.73],.022,MDST());for(const y of[.3,1.05])mdAdd(g,mdBox(.1,.05,.03,.008),MDST(),-.68,y,.71);mdAdd(g,mdBox(.6,.3,.5,.03),d,.45,1.66,.1);mdAdd(g,mdCyl(.11,.11,.03,24),MDBK(),.45,1.66,.355,1.57);for(let i=0;i<4;i++)mdBar(g,[.45,1.66,.375],[.45+Math.cos(i*1.57+.4)*.1,1.66+Math.sin(i*1.57+.4)*.1,.375],.012,MDST());mdAdd(g,mdBox(.3,.16,.02,.01),mdMat('#04222b',80,{emissive:0x0f6f80}),.45,1.0,.665);mdAdd(g,new THREE.PlaneGeometry(.27,.13),new THREE.MeshBasicMaterial({map:mdTex(128,64,(c,W,H)=>{c.fillStyle='#04222b';c.fillRect(0,0,W,H);c.fillStyle='#7ff0e0';c.font='700 38px sans-serif';c.textAlign='center';c.fillText('−18 °C',64,46)})}),.45,1.0,.678);const f=mdAdd(g,new THREE.PlaneGeometry(.66,.33),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(fishCanvas('thon')),transparent:true}),.45,.55,.668);f.material.map.colorSpace=THREE.SRGBColorSpace;f.castShadow=false},
casque(g){const c=mdMat('#d3222f',14),w=mdMat('#f5f1e4',14);const a=mdAdd(g,new THREE.SphereGeometry(.3,32,16,0,6.2832,0,Math.PI/2),c);a.scale.set(.95,.82,1.08);const fr=mdAdd(g,new THREE.SphereGeometry(.303,24,16,Math.PI*.18,Math.PI*.64,.12,Math.PI/2-.12),w);fr.scale.copy(a.scale);const s=new THREE.Shape();s.moveTo(-.27,0);s.bezierCurveTo(-.28,.3,-.12,.36,0,.36);s.bezierCurveTo(.12,.36,.28,.3,.27,0);s.quadraticCurveTo(0,.13,-.27,0);const v=mdAdd(g,new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,curveSegments:20}),c,0,.0,.12,1.57+.16);mdAdd(g,mdSph(.022,12,8),c,0,.25,0);const h=mdAdd(g,new THREE.PlaneGeometry(.26,.13),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(fishCanvas('perchaude')),transparent:true}),0,.125,.335,-.32);h.material.map.colorSpace=THREE.SRGBColorSpace;h.castShadow=false;const l=mdMat('#4f9a35',60);for(let i=0;i<4;i++)mdAdd(g,mdSph(.02,10,8),l,.19+Math.cos(i*1.57+.78)*.02,.15+Math.sin(i*1.57+.78)*.02,.25).scale.z=.4},
gants(g){const c=mdMat('#22282c',22),o=mdMat('#e8703a',30);for(const s of[1,-1]){const q=new THREE.Group();q.position.set(s*.2,s*.02,s*-.05);q.rotation.set(-.2,s*.25,s*-.16);g.add(q);const p=mdAdd(q,mdSph(.13,20,16),c,0,0,0);p.scale.set(.95,1.15,.42);mdAdd(q,mdBox(.17,.15,.03,.014),o,0,.01,.045);[[-.09,.13,.13,.16],[-.032,.16,.16,.04],[.03,.155,.15,-.05],[.087,.12,.115,-.16]].forEach(([x,y,l,a])=>{const f=mdAdd(q,new THREE.CapsuleGeometry(.029,l,6,12),c,x,y+l*.35,0,0,0,a);mdAdd(q,new THREE.CapsuleGeometry(.0235,l*.4,5,10),o,x-Math.sin(a)*.05,y+l*.45,.014,0,0,a)});mdAdd(q,new THREE.CapsuleGeometry(.033,.1,6,12),c,s*-.135,.01,.01,0,0,s*.75);mdAdd(q,mdCyl(.093,.1,.12,20),c,0,-.17,0).scale.z=.55;mdAdd(q,mdBox(.2,.045,.115,.015),o,0,-.17,0)}},
sonar1(g){MDX.son(g,.34,.26,0)},sonar2(g){MDX.son(g,.62,.38,1);mdAdd(g,mdBox(.07,.05,.18,.02),MDBK(),.45,.02,.05);mdTube(g,[[.2,.12,-.05],[.35,.0,-.1],[.45,.03,-.03]],.008,MDBK(),16)}};
/* --- vignettes --- */
let mdT;const mdTH={};
function thumb(kind,id){const key=kind+id;if(mdTH[key])return mdTH[key];
  if(!mdT){const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(320,200,false);r.setClearColor(0,0);const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xf4fbff,0x7a8a80,2.1));const d=new THREE.DirectionalLight(0xfff3dd,2.7);d.position.set(3,5,4);s.add(d);const e=new THREE.DirectionalLight(0xcfe6ff,.9);e.position.set(-4,1,-2);s.add(e);mdT={r,s,c:new THREE.PerspectiveCamera(24,1.6,.001,200)}}
  let o,dir=[1,.55,1.5];
  if(kind=='lure'){o=new THREE.Group();const m=lureMesh(id);o.add(m);const v={mene:[.3,.2,1],swimbait:[.3,.25,1],cuillere:[.35,.1,1],turlutte:[.5,.2,1],poisson:[.2,.2,1],crank:[1,.25,.45],streamer:[.15,.2,1],spinner:[.2,.15,1],buzz:[.25,.15,1],pieuvre:[.8,.2,1],sangsue:[.2,.1,1],pate:[.3,.2,1],senko:[.2,.2,1],grenouille:[.5,.4,-1.2],mouche:[.7,.5,-1],nageur:[1,.25,.35],popper:[1,.3,.4]}[id];m.rotation.z=/^(ver|mais|crevette|sangsue|pate)$/.test(id)?0:Math.PI/2.6;dir=v||[.45,.25,1]}
  else if(kind=='rod'){o=new THREE.Group();const m=mdRodModel(id);m.rotation.y=.5;o.add(m);o.rotation.z=-1.03;dir=[0,.05,1]}
  else if(kind=='reel'){o=reelMesh(id);dir=[-1,.35,-.95]}
  else if(kind=='line'){o=mdSpool(LINES.find(l=>l.id==id));dir=[.62,.32,1]}
  else if(kind=='vehicle'){o=vehicleMesh(id);dir=[1.25,.5,-1]}
  else if(kind=='boat'){o=boatMesh(id);if(o.userData.paddle&&0)o.userData.paddle.visible=false;dir=/kayak|canot/.test(id)?[1.1,.75,-.8]:(BOATS.find(b=>b.id==id)||{}).big?[1.35,.32,-.85]:[1.2,.62,-.85]}
  else{o=new THREE.Group();(MDX[id]||MDX.g1)(o);dir={g4:[.55,.35,1],casque:[.55,.3,1],gants:[.1,.15,1],polar:[.5,.35,1],lampe:[.6,.5,1],filet:[.2,.5,1],sonar1:[.4,.25,1],sonar2:[.35,.25,1]}[id]||[.6,.5,1]}
  const{r,s,c}=mdT;s.add(o);o.updateMatrixWorld(true);
  // cadrage précis sur les sommets projetés
  const D=new THREE.Vector3(...dir).normalize(),box=new THREE.Box3().setFromObject(o),ce=box.getCenter(new THREE.Vector3()),R=box.getSize(new THREE.Vector3()).length();
  c.position.copy(ce).addScaledVector(D,R*2.4);c.near=R*1.6;c.far=R*3.4;c.updateProjectionMatrix();c.lookAt(ce);c.updateMatrixWorld();
  const v=new THREE.Vector3();let x0=9,x1=-9,y0=9,y1=-9;o.traverse(m=>{if(!m.isMesh||!m.visible)return;const p=m.geometry.attributes.position,st=Math.max(1,p.count/400|0);for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i);if(m.material.alphaTest)v.y*=.5;v.applyMatrix4(m.matrixWorld).project(c);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}});
  const k=Math.max(x1-x0,y1-y0)*1.08,w=320*k/2,h=200*k/2;c.setViewOffset(320,200,((x0+x1)/2+1)*160-w/2,(1-(y0+y1)/2)*100-h/2,w,h);
  r.clear();r.render(s,c);c.clearViewOffset();s.remove(o);return mdTH[key]=r.domElement.toDataURL()}
function pregen(cb){const q=[...LURES.map(l=>['lure',l.id]),...RODS.map(l=>['rod',l.id]),...REELS.map(l=>['reel',l.id]),...LINES.map(l=>['line',l.id]),...EXTRAS.map(l=>['extra',l.id]),...BOATS.map(l=>['boat',l.id]),...(typeof vehicleMesh=='function'?VEHICLES.map(l=>['vehicle',l.id]):[])];
  const go=()=>{const j=q.shift();if(!j){cb&&cb();return}thumb(...j);if(cb&&q.length==LURES.length)cb();setTimeout(go,30)};go()}
