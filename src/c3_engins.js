/* ============ ENGINS : NOUVEAUX BATEAUX ET VÉHICULES ============ */
// Un nœud animé est un Group nommé ; enBake fusionne tout le reste par matériau, puis chaque instance est un clone léger.
const enNode=(p,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g};
function enBake(root){
  root.updateMatrixWorld(true);const out=new THREE.Group();
  const walk=(src,dst)=>{const by=new Map(),inv=src.matrixWorld.clone().invert();
    const rec=o=>{for(const c of o.children){if(c.name&&!c.isMesh){const g=new THREE.Group();g.name=c.name;new THREE.Matrix4().multiplyMatrices(inv,c.matrixWorld).decompose(g.position,g.quaternion,g.scale);dst.add(g);walk(c,g);continue}
      if(c.isMesh&&c.visible){const k=c.material;by.has(k)||by.set(k,[]);by.get(k).push([c.geometry,new THREE.Matrix4().multiplyMatrices(inv,c.matrixWorld)])}rec(c)}};rec(src);
    for(const[mat,L]of by){let n=0;const G=L.map(([g,m])=>{const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(m);n+=q.attributes.position.count;return[q,m.determinant()<0]});
      const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
      for(const[q,flip]of G){const c=q.attributes.position.count,p=q.attributes.position.array,nn=q.attributes.normal.array,u=q.attributes.uv?.array;P.set(p,i*3);N.set(nn,i*3);if(u)U.set(u,i*2);
        if(flip)for(let t=0;t<c;t+=3)for(const[A,w]of[[P,3],[N,3],[U,2]])for(let a=0;a<w;a++){const x=(i+t+1)*w+a,y=(i+t+2)*w+a,s=A[x];A[x]=A[y];A[y]=s}
        i+=c;q.dispose()}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
      const m=new THREE.Mesh(g,mat);m.castShadow=!mat.transparent;m.receiveShadow=true;dst.add(m)}};
  walk(root,out);return out}
const enGlass=()=>mdMat('#a9ccd6',110,{transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});
const enLit=()=>mdMat('#fffbe8',110,{emissive:0xb8a878}),enRed=()=>mdMat('#d01f22',90,{emissive:0x5a0808}),enChr=()=>mdMat('#dfe6ea',120,{specular:0xffffff});
const enHelix=(g,a,b,R,n,r,mat)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),P=[];for(let i=0;i<=n*8;i++){const t=i/(n*8);const v=new THREE.Vector3(Math.cos(i*.785)*R,t*d.length(),Math.sin(i*.785)*R).applyQuaternion(q).add(A);P.push(v.toArray())}return mdTube(g,P,r,mat,n*8)};
const enLathe=(g,p,mat,x,y,z,n=36)=>mdAdd(g,mdLathe(p,n),mat,x,y,z,0,0,Math.PI/2); // axe le long de x
// arc de garde-boue autour d'un essieu ; a0→a1 mesurés depuis l'arrière (+z) vers le haut
function enFender(g,x,y,z,r,w,a0,a1,mat,th=.02){const N=16,p=[],ix=[];for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;for(const[rr,s]of[[r,-1],[r+th*1.6,-.8],[r+th*1.6,.8],[r,1],[r,-1]])p.push(x+s*w/2,y+Math.sin(a)*rr,z+Math.cos(a)*rr)}
  for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j,b=a+5;ix.push(a,b,a+1,b,b+1,a+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);const q=G.toNonIndexed();q.computeVertexNormals();return mdAdd(g,q,mat.side===2?mat:mdMat('#'+mat.color.getHexString(),mat.shininess,{side:THREE.DoubleSide,specular:mat.specular.getHex()&0x3f3f3f}))}
/* --- roues --- */
function enSpoke(p,x,y,z,r,o={}){const g=enNode(p,'wheel',x,y,z),T=o.t||.027,rb=MDRB(),st=o.rim||MDST(),n=o.n||28,hw=o.hub||.035;g.userData.r=r;
  mdAdd(g,new THREE.TorusGeometry(r-T,T,8,44),rb,0,0,0,0,Math.PI/2);
  const kn=o.k||34;for(let i=0;i<kn;i++)for(const s of[-1,0,1]){const a=(i+(s?.5:0))/kn*6.283,R=r-T*.12-(s?T*.42:0);const b=mdAdd(g,new THREE.BoxGeometry(T*.62,T*.42,T*(o.ks||.55)),rb,s*T*.72,Math.cos(a)*R,Math.sin(a)*R);b.rotation.x=a}
  mdAdd(g,new THREE.TorusGeometry(r-T*2.15,T*.42,6,44),st,0,0,0,0,Math.PI/2);
  for(let i=0;i<n;i++){const a=i/n*6.283,b=a+(i%4<2?.55:-.55),s=i%2?1:-1;mdBar(g,[s*hw,Math.cos(b)*.03,Math.sin(b)*.03],[0,Math.cos(a)*(r-T*2.2),Math.sin(a)*(r-T*2.2)],o.sr||.0016,MDST(),3)}
  mdAdd(g,mdCyl(.022,.022,hw*2.3,12),MDST(),0,0,0,0,0,Math.PI/2);if(o.disc)enLathe(g,[[o.disc*.62,0],[o.disc,0],[o.disc,.004],[o.disc*.62,.004]],MDST(),-(hw+.012),0,0,28);return g}
function enFat(p,x,y,z,r,w,o={}){const g=enNode(p,'wheel',x,y,z),rb=MDRB(),R=o.rr||.56;g.userData.r=r;const rm=mdMat(o.c||'#2a2f32',80),s=x<0?-1:1;
  enLathe(g,[[R*r,-.44*w],[.74*r,-.5*w],[.9*r,-.47*w],[.965*r,-.38*w],[.97*r,.38*w],[.9*r,.47*w],[.74*r,.5*w],[R*r,.44*w]],rb,0,0,0,40);
  const n=o.k||20;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=(i+(j%2)*.5)/n*6.283;const b=mdAdd(g,new THREE.BoxGeometry(w*(j==1?.26:.3),r*.07,r*6.283/n*.5),rb,(j-1)*w*.35,Math.cos(a)*r*.965,Math.sin(a)*r*.965);b.rotation.x=a}
  enLathe(g,[[R*r,-.4*w],[R*r*.96,-.36*w],[R*r*.9,.1*w],[R*r*.96,.4*w],[R*r*1.03,.42*w]],mdMat(o.c||'#2a2f32',80,{side:THREE.DoubleSide}),0,0,0,30);
  for(let i=0;i<(o.sp||6);i++){const a=i/(o.sp||6)*6.283;const b=mdAdd(g,mdBox(w*.12,R*r*.92,r*.13,.008),rm,s*w*.24,Math.cos(a)*R*r*.48,Math.sin(a)*R*r*.48);b.rotation.x=a}
  mdAdd(g,mdCyl(r*.17,r*.17,w*.4,16),rm,s*w*.18,0,0,0,0,Math.PI/2);for(let i=0;i<5;i++){const a=i*1.257;mdAdd(g,mdCyl(r*.022,r*.022,w*.43,6),MDST(),s*w*.18,Math.cos(a)*r*.1,Math.sin(a)*r*.1,0,0,Math.PI/2)}return g}
// colonne de direction inclinée : place tout en coordonnées du véhicule puis reparente
function enSteer(G,x,y,z,rake){const k=new THREE.Group();k.position.set(x,y,z);k.rotation.x=rake;G.add(k);const s=enNode(k,'steer'),i=new THREE.Group();i.rotation.x=-rake;i.position.set(-x,-y,-z).applyAxisAngle(new THREE.Vector3(1,0,0),-rake);s.add(i);return i}
function enGrips(g,x,y,z,col='#1b1e20',bk=.05){for(const s of[1,-1]){mdBar(g,[s*(x-.12),y,z],[s*x,y,z+bk*.5],.018,mdMat(col,8),10);mdBar(g,[s*(x-.13),y-.012,z-.035],[s*(x-.01),y-.02,z-.05],.006,MDST(),6);mdAdd(g,mdCyl(.024,.024,.012),MDBK(),s*(x-.125),y,z,0,0,1.57)}}
function enFins(g,p,rx,w,h,d,n,mat){const k=new THREE.Group();k.position.set(...p);k.rotation.x=rx;g.add(k);mdAdd(k,mdBox(w*.8,h,d*.8,.02),mat,0,h/2,0);for(let i=0;i<n;i++)mdAdd(k,mdBox(w,h/n*.38,d,.006),mat,0,h*(i+.6)/n,0);return k}

const ENVEH={
bike(G,o){const c=mdMat(o.c,85),bk=MDBK(),st=MDST(),r=.36,zr=o.wb/2,zf=-o.wb/2,H=[0,.95,zf+.2],h=[0,.79,zf+.14],B=[0,.31,.06],S=[0,.84,.27],R=[0,r,zr];
  mdBar(G,B,S,.017,c,12);mdBar(G,[0,.9,zf+.18],[0,.8,.255],.02,c,14);mdBar(G,[0,.82,zf+.155],B,.026,c,14);mdBar(G,[H[0],H[1]+.02,H[2]+.008],[0,.77,zf+.133],.026,c,14);mdAdd(G,mdCyl(.027,.027,.08,14),bk,0,B[1],B[2],0,0,1.57);
  for(const s of[1,-1]){mdBar(G,[s*.03,B[1],B[2]+.02],[s*.055,r,zr],.011,c);mdBar(G,[s*.012,.8,.262],[s*.055,r,zr],.009,c)}
  mdBar(G,S,[0,1.0,.325],.0135,bk,12);mdSide(G,[[-.0,1.0],[.06,1.0],[.3,1.02],[.33,1.05],[.28,1.06],[.1,1.045],[-.02,1.03]].map(p=>[p[0]+.13,p[1]]),.055,bk,0,.018);mdAdd(G,mdSph(.075,16,10),bk,0,1.03,.4).scale.set(1.15,.42,1.05);
  enSpoke(G,0,r,zr,r,{disc:.085});const st0=enSteer(G,...H,.36);enSpoke(st0,0,r,zf,r,{disc:.09});
  for(const s of[1,-1]){mdBar(st0,[s*.058,.62,zf+.075],[s*.058,r,zf],.019,bk,10);mdBar(st0,[s*.058,.79,zf+.137],[s*.058,.6,zf+.068],.014,enChr(),10)}mdBar(st0,[-.075,.8,zf+.14],[.075,.8,zf+.14],.022,bk);mdBar(st0,[-.06,.69,zf+.05],[.06,.69,zf+.05],.012,bk);
  mdBar(st0,[0,.96,zf+.205],[0,1.0,zf+.215],.02,bk);mdBar(st0,[0,1.0,zf+.215],[0,1.05,zf+.13],.018,bk);mdTube(st0,[[-.36,1.12,zf+.2],[-.2,1.11,zf+.15],[-.09,1.055,zf+.125],[.09,1.055,zf+.125],[.2,1.11,zf+.15],[.36,1.12,zf+.2]],.0125,o.bar||bk,36);enGrips(st0,.37,1.12,zf+.2,o.grip||'#1b1e20',0);
  mdAdd(st0,mdBox(.055,.018,.075,.008),bk,.0,1.085,zf+.13,.5);mdAdd(st0,mdBox(.043,.004,.055,.001),mdMat('#8fc7b4',60,{emissive:0x24463c}),0,1.096,zf+.133,.5);mdAdd(st0,mdSph(.02),st,-.17,1.12,zf+.13);
  mdTube(st0,[[.22,1.1,zf+.13],[.1,1.02,zf+.02],[.04,.85,zf+.08],[.06,.6,zf+.04]],.004,bk,20);mdTube(st0,[[-.22,1.1,zf+.13],[-.1,1.03,zf+.03],[-.03,.88,zf+.15]],.004,bk,16);
  const cr=enNode(G,'crank',0,B[1],B[2]);enLathe(cr,[[.045,0],[.092,0],[.092,.005],[.045,.005]],bk,.05,0,0,30);for(let i=0;i<30;i++){const a=i/30*6.283;mdAdd(cr,new THREE.BoxGeometry(.004,.012,.009),bk,.0525,Math.cos(a)*.095,Math.sin(a)*.095).rotation.x=a}for(let i=0;i<4;i++)mdAdd(cr,mdBox(.006,.16,.014,.002),bk,.053,0,0,i*.785);
  for(const s of[1,-1]){mdBar(cr,[s*.07,0,0],[s*.08,s*.17,0],.011,st);mdAdd(cr,mdBox(.09,.018,.07,.006),bk,s*.135,s*.17,0)}
  for(const[dy,a]of[[.092,1],[-.092,-1]])mdBar(G,[.053,B[1]+dy,B[2]],[.053,r+a*.045,zr],.0045,mdMat('#6d7478',60),5);enLathe(G,[[.0,0],[.052,0],[.048,.018],[.03,.03],[0,.03]],mdMat('#6d7478',70),.045,r,zr,22);mdBar(G,[.06,r-.03,zr],[.06,r-.13,zr-.02],.01,bk);
  mdBar(G,[.05,.5,.02],[-.05,.5,.02],.0001,bk);mdAdd(G,mdCyl(.034,.034,.18,14),mdMat(o.b||'#e4e8e4',60),0,.55,-.1,-.55+1.1)},
velo(G){ENVEH.bike(G,{c:'#e2571e',wb:1.1})},
ebike(G){ENVEH.bike(G,{c:'#1f5f5c',wb:1.3,grip:'#8a5a34',b:'#e2b04a'});const bk=MDBK(),wd=mdMat('#a9774a',18),st=mdMat('#1f5f5c',80);
  mdAdd(G,mdBox(.075,.34,.1,.025),bk,0,.55,.155,.18);mdAdd(G,mdCyl(.07,.07,.09,22),mdMat('#30383b',60),0,.31,.06,0,0,1.57);
  // panier avant porté par le cadre
  const g=G;mdAdd(g,mdBox(.5,.02,.36,.006),wd,0,.81,-.83);for(let i=0;i<4;i++)for(const s of[1,-1]){const y=.84+i*.062;mdAdd(g,mdBox(.5,.045,.012,.004),wd,0,y,-.83+s*.175);mdAdd(g,mdBox(.012,.045,.35,.004),wd,s*.245,y,-.83)}for(const x of[-.235,.235])for(const z of[-.99,-.67])mdAdd(g,mdBox(.02,.26,.02,.004),bk,x,.93,z);
  mdBar(g,[0,.8,-.8],[0,.86,-.46],.018,st);mdAdd(g,mdBox(.42,.2,.28,.03),mdMat('#e9edec',50),0,.93,-.83);mdAdd(g,mdBox(.43,.04,.29,.015),mdMat('#d3222f',50),0,1.03,-.83);
  mdAdd(g,mdCyl(.035,.03,.05,18),bk,0,.76,-1.02,1.57);const l=mdAdd(g,mdCyl(.03,.03,.012,18),enLit(),0,.76,-1.05,1.57);
  for(const s of[1,-1]){mdBar(g,[s*.1,.78,.4],[s*.1,.78,.95],.008,bk);mdBar(g,[s*.1,.78,.75],[s*.06,.36,.66],.007,bk)}for(let i=0;i<4;i++)mdBar(g,[-.1,.78,.45+i*.15],[.1,.78,.45+i*.15],.007,bk);mdAdd(g,mdBox(.06,.03,.015,.005),enRed(),0,.75,.96);
  enFender(G,0,.36,.65,.375,.075,-.1,2.5,st,.004)},
vtt(G){const c=mdMat('#c4281c',60,{specular:0x2c3034}),bk=MDBK(),pl=mdMat('#1d2123',18),st=MDST(),w=.65,tr=.43,r=.3;
  for(const s of[1,-1]){enFat(G,s*tr,r,w,r,.25,{c:'#3a4145'});const f=enNode(G,'front',s*tr,r,-w);enFat(f,s*.0001,0,0,r,.22,{c:'#3a4145'});
    mdBar(G,[s*.12,.34,-w-.1],[s*.34,.29,-w],.016,bk);mdBar(G,[s*.12,.34,-w+.14],[s*.34,.29,-w],.016,bk);mdBar(G,[s*.12,.46,-w+.02],[s*.34,.35,-w],.014,bk);enHelix(G,[s*.3,.33,-w],[s*.16,.66,-w+.04],.032,7,.006,mdMat('#e8a33a',60));mdBar(G,[s*.3,.33,-w],[s*.16,.68,-w+.04],.014,st);
    mdBar(G,[s*.1,.34,w-.25],[s*.32,.3,w],.02,bk);enHelix(G,[s*.28,.32,w-.03],[s*.17,.64,w-.12],.032,7,.006,mdMat('#e8a33a',60));mdBar(G,[s*.28,.32,w-.03],[s*.17,.66,w-.12],.013,st);
    enFender(G,s*.42,r-.02,-w,.4,.3,.35,2.75,c,.02);enFender(G,s*.42,r-.02,w,.4,.32,.4,2.75,c,.02);enFender(G,s*.575,r-.02,-w,.405,.03,.3,2.85,pl,.03);enFender(G,s*.585,r-.02,w,.405,.03,.35,2.8,pl,.03);
    mdAdd(G,mdBox(.27,.03,.62,.012),pl,s*.36,.3,.0);for(let i=0;i<5;i++)mdAdd(G,mdBox(.2,.012,.02,.003),st,s*.36,.322,-.16+i*.08);
    mdSide(G,[[-.55,.55],[-.2,.42],[.15,.5],[.12,.72],[-.2,.78],[-.5,.75]],.035,c,s*.2,.012);
    const hl=mdAdd(G,mdSph(.06,16,12),enLit(),s*.19,.7,-1.0);hl.scale.set(1.25,.75,.5);mdAdd(G,mdBox(.17,.11,.08,.02),pl,s*.19,.7,-.965);mdAdd(G,mdBox(.1,.05,.02,.006),enRed(),s*.3,.62,1.02)}
  mdAdd(G,mdBox(.26,.3,.62,.03),mdMat('#4a5256',50),0,.42,.0);enFins(G,[0,.5,-.06],-.25,.24,.2,.24,5,mdMat('#6a7377',60));mdAdd(G,mdCyl(.12,.12,.34,22),mdMat('#5c6569',70),0,.4,.08,0,0,1.57);mdAdd(G,mdBox(.2,.06,1.5,.02),bk,0,.3,0);
  mdSide(G,[[-1.0,.62],[-.5,.62],[-.2,.72],[.02,.74],[-.08,.86],[-.42,.9],[-.8,.8],[-1.02,.72]],.36,c,0,.04);mdAdd(G,mdBox(.2,.012,.24,.004),pl,0,.9,-.36,-.1);mdAdd(G,mdCyl(.035,.04,.03,18),bk,0,.905,-.2);
  mdSide(G,[[-.06,.74],[.25,.74],[.72,.76],[.8,.84],[.6,.86],[.3,.83],[.05,.87],[-.1,.87]],.3,mdMat('#22272a',14),0,.04);mdSide(G,[[.5,.58],[1.0,.6],[1.03,.72],[.8,.77],[.45,.76]],.5,c,0,.03);
  for(const[z0,z1,y]of[[-1.02,-.56,.96],[.62,1.12,.9]]){for(const s of[-1,1])mdBar(G,[s*.36,y,z0],[s*.36,y,z1],.013,bk);for(let i=0;i<5;i++)mdBar(G,[-.36,y,z0+(z1-z0)*i/4],[.36,y,z0+(z1-z0)*i/4],.011,bk);for(const s of[-1,1])mdBar(G,[s*.25,y,(z0+z1)/2],[s*.2,y-.2,(z0+z1)/2],.012,bk)}
  mdTube(G,[[-.26,.38,-1.0],[-.24,.62,-1.13],[0,.68,-1.16],[.24,.62,-1.13],[.26,.38,-1.0]],.018,bk,24);mdBar(G,[-.25,.5,-1.08],[.25,.5,-1.08],.014,bk);mdAdd(G,mdBox(.2,.1,.09,.02),st,0,.42,-1.05);
  mdTube(G,[[.12,.52,-.15],[.2,.46,.1],[.2,.5,.5],[.2,.55,.75]],.022,enChr(),20);mdAdd(G,mdCyl(.055,.055,.36,18),mdMat('#8d979b',80),.2,.56,.9,1.57);
  const s=enSteer(G,0,.88,-.42,.45);mdBar(s,[0,.72,-.5],[0,1.0,-.36],.022,bk);mdTube(s,[[-.4,1.08,-.27],[-.22,1.08,-.33],[-.1,1.01,-.36],[.1,1.01,-.36],[.22,1.08,-.33],[.4,1.08,-.27]],.0135,bk,30);enGrips(s,.41,1.08,-.27);mdAdd(s,mdBox(.2,.12,.09,.03),c,0,1.05,-.38,-.5);mdAdd(s,mdBox(.12,.07,.01,.003),mdMat('#8fc7b4',60,{emissive:0x24463c}),0,1.085,-.34,-.75)},
moto(G){const c=mdMat('#1c66c8',90),wh=mdMat('#f2f4f3',70),bk=MDBK(),pl=mdMat('#191d1f',20),st=MDST(),gd=mdMat('#c99a35',100),en=mdMat('#70797d',70),zf=-.725,zr=.725;
  enSpoke(G,0,.34,zr,.34,{t:.055,rim:bk,n:32,sr:.0022,hub:.05,disc:.11,k:26,ks:.5});
  mdBar(G,[0,.98,-.42],[0,.6,-.36],.03,bk);mdBar(G,[0,.95,-.42],[0,.42,-.28],.026,bk);for(const s of[1,-1]){mdBar(G,[s*.03,.95,-.38],[s*.12,.62,.2],.022,bk);mdBar(G,[s*.12,.62,.2],[s*.12,.34,.16],.022,bk);mdBar(G,[s*.05,.44,-.28],[s*.11,.3,.12],.018,bk);mdBar(G,[s*.1,.7,.12],[s*.09,.84,.72],.014,bk);
    mdBar(G,[s*.1,.38,.18],[s*.1,.34,zr],.027,mdMat('#aab3b7',80));mdAdd(G,mdBox(.12,.02,.05,.006),bk,s*.2,.32,.13);
    mdSide(G,[[-.52,.62],[-.24,.56],[-.02,.8],[-.05,.98],[-.3,1.0],[-.58,.86]],.03,c,s*.16,.012);mdSide(G,[[-.5,.66],[-.26,.6],[-.12,.74],[-.36,.8]],.012,wh,s*.18,.003);
    mdSide(G,[[.08,.66],[.42,.62],[.66,.8],[.3,.88],[.06,.88]],.025,wh,s*.12,.01)}
  mdAdd(G,mdBox(.2,.26,.34,.04),en,0,.38,-.04);mdAdd(G,mdCyl(.1,.1,.26,24),en,0,.37,.04,0,0,1.57);mdAdd(G,mdCyl(.075,.075,.3,24),mdMat('#8b959a',80),0,.38,-.1,0,0,1.57);enFins(G,[0,.48,-.1],-.12,.17,.22,.18,6,en);mdAdd(G,mdBox(.16,.09,.17,.02),mdMat('#c33',40),0,.74,-.13,-.12);for(const s of[1,-1])mdAdd(G,mdBox(.02,.26,.13,.006),mdMat('#30383b',30),s*.11,.7,-.42);
  mdSide(G,[[-.42,.82],[-.05,.8],[.02,.9],[-.06,1.0],[-.34,1.03],[-.44,.96]],.22,c,0,.05);mdAdd(G,mdCyl(.035,.035,.03,18),bk,0,1.045,-.26);
  mdSide(G,[[-.14,.96],[.0,.88],[.62,.88],[.72,.92],[.3,.97],[.0,1.0]],.17,mdMat('#20262a',14),0,.03);mdSide(G,[[.4,.86],[.75,.87],[1.12,.98],[1.1,1.0],[.7,.92],[.4,.9]],.2,c,0,.01);mdAdd(G,mdBox(.09,.035,.015,.005),enRed(),0,.96,1.1);
  enHelix(G,[0,.42,.22],[0,.78,.26],.045,7,.009,mdMat('#e8b83a',70));mdBar(G,[0,.4,.22],[0,.8,.26],.02,st);
  mdTube(G,[[.05,.6,-.24],[.09,.45,-.38],[.12,.3,-.25],[.15,.34,.05],[.16,.6,.3],[.16,.74,.45]],.021,enChr(),36);mdBar(G,[.17,.73,.42],[.17,.86,.86],.05,mdMat('#aab3b7',90),18);mdBar(G,[.17,.86,.86],[.17,.872,.9],.03,bk,14);
  for(const d of[.09,-.09])mdBar(G,[-.1,.37+d*.45,.1],[-.1,.34+d,zr],.008,mdMat('#6d7478',60),5);enLathe(G,[[0,0],[.1,0],[.1,.008],[0,.008]],mdMat('#c33',50),-.098,.34,zr,30);
  const s=enSteer(G,0,.97,-.42,.42);enSpoke(s,0,.36,zf,.36,{t:.042,rim:bk,n:32,sr:.0022,hub:.045,disc:.13,k:30,ks:.5});for(const q of[1,-1]){mdBar(s,[q*.095,1.02,-.44],[q*.095,.68,-.585],.026,bk,14);mdBar(s,[q*.095,.7,-.575],[q*.095,.38,-.715],.021,gd,14);mdAdd(s,mdBox(.035,.3,.06,.01),wh,q*.12,.52,-.68,-.42)}for(const[y,z]of[[1.02,-.44],[.84,-.51]])mdAdd(s,mdBox(.26,.035,.09,.012),mdMat('#8b959a',70),0,y,z,-.4);
  mdSide(s,[[-.42,.76],[-.62,.75],[-1.12,.7],[-1.16,.72],[-.75,.81],[-.45,.82]],.15,c,0,.01);
  mdAdd(s,mdBox(.22,.26,.025,.012),wh,0,.96,-.6,-.32);const hl=mdAdd(s,mdSph(.055,18,12),enLit(),0,.92,-.625);hl.scale.set(1.35,.85,.4);
  mdTube(s,[[-.4,1.16,-.3],[-.22,1.15,-.37],[-.1,1.07,-.42],[.1,1.07,-.42],[.22,1.15,-.37],[.4,1.16,-.3]],.014,mdMat('#aab3b7',90),36);mdBar(s,[-.17,1.135,-.385],[.17,1.135,-.385],.01,bk);mdBar(s,[-.09,1.135,-.385],[.09,1.135,-.385],.024,c,14);enGrips(s,.41,1.16,-.3);for(const q of[1,-1])mdAdd(s,mdBox(.17,.09,.02,.01),wh,q*.33,1.15,-.38,0,q*-.25);
  mdTube(s,[[.27,1.14,-.36],[.14,1.06,-.52],[.1,.75,-.6]],.005,bk,18)},
moto2(G){const c=mdMat('#6b1220',105,{specular:0xffffff}),bk=MDBK(),ch=enChr(),st=MDST(),se=mdMat('#2a2220',14),en=mdMat('#8f999d',90),zf=-.84,zr=.76;
  enFat(G,0,.33,zr,.33,.18,{c:'#c9d2d6',sp:10,rr:.68,k:30});for(const s of[1,-1]){mdBar(G,[s*.13,.33,.2],[s*.13,.33,zr],.026,bk);mdBar(G,[s*.15,.36,zr-.05],[s*.15,.66,zr-.18],.03,ch,14);mdBar(G,[s*.1,.28,-.42],[s*.12,.26,.25],.022,bk);mdBar(G,[0,.9,-.5],[s*.1,.28,-.42],.022,bk);mdBar(G,[s*.05,.88,-.45],[s*.1,.62,.25],.02,bk);
    // sacoches
    mdSide(G,[[.52,.42],[1.06,.44],[1.1,.68],[.98,.74],[.55,.72]],.17,c,s*.26,.035);mdAdd(G,mdBox(.012,.02,.4,.004),ch,s*.352,.66,.8);mdAdd(G,mdBox(.17,.03,.36,.01),bk,s*.25,.28,-.16)}
  // V-twin
  mdAdd(G,mdBox(.24,.2,.5,.05),en,0,.34,-.05);mdAdd(G,mdCyl(.11,.11,.3,28),ch,0,.35,.08,0,0,1.57);mdAdd(G,mdCyl(.085,.085,.31,28),ch,0,.34,-.18,0,0,1.57);for(const q of[1,-1]){enFins(G,[0,.42,-.06+q*.07],q*.42,.19,.24,.19,8,mdMat('#3a4246',50));const h=enFins(G,[0,.42,-.06+q*.07],q*.42,.01,.01,.01,1,en);mdAdd(h,mdBox(.17,.08,.18,.03),ch,0,.28,0)}
  mdAdd(G,mdCyl(.085,.085,.06,28),ch,.15,.58,-.06,0,0,1.57);mdAdd(G,mdCyl(.06,.06,.064,24),c,.152,.58,-.06,0,0,1.57);
  for(const[dy,z]of[[0,-.2],[.09,.05]]){mdTube(G,[[.1,.6,z],[.2,.5,z-.03],[.2,.27+dy,z+.12],[.2,.25+dy,.4]],.024,ch,28);mdBar(G,[.2,.25+dy,.38],[.2,.27+dy,1.02],.04,ch,18)}
  // réservoir en goutte
  const tk=mdAdd(G,mdSph(.2,30,20),c,0,.84,-.2);tk.scale.set(.86,.72,1.5);mdAdd(G,mdBox(.07,.012,.34,.004),ch,0,.984,-.2);mdAdd(G,mdCyl(.03,.032,.02,20),ch,0,.996,-.24);for(const s of[1,-1]){const p=mdAdd(G,mdSph(.1,20,14),mdMat('#e3cfa0',70),s*.112,.85,-.24);p.scale.set(.66,.35,1.2)}
  mdSide(G,[[.02,.7],[.3,.63],[.5,.66],[.95,.8],[1.0,.86],[.62,.82],[.45,.76],[.2,.75],[.04,.82]],.32,se,0,.05);mdBar(G,[-.12,.8,1.0],[-.12,1.2,1.12],.012,ch);mdBar(G,[.12,.8,1.0],[.12,1.2,1.12],.012,ch);mdAdd(G,mdBox(.26,.22,.05,.024),se,0,1.1,1.07,.25);
  enFender(G,0,.33,zr,.385,.23,.05,2.45,c,.012);mdAdd(G,mdBox(.13,.05,.03,.012),enRed(),0,.62,1.19,-.4);
  const s=enSteer(G,0,.92,-.5,.52);enFat(s,0,.34,zf,.34,.13,{c:'#c9d2d6',sp:10,rr:.7,k:30});enFender(s,0,.34,zf,.385,.17,.15,2.2,c,.01);
  for(const q of[1,-1]){mdBar(s,[q*.11,.98,-.47],[q*.11,.62,-.68],.028,ch,16);mdBar(s,[q*.11,.64,-.67],[q*.11,.34,zf],.034,mdMat('#aab3b7',90),16);mdBar(s,[q*.16,1.1,-.36],[q*.26,1.24,-.42],.007,ch);const m=mdAdd(s,mdCyl(.06,.06,.016,26),ch,q*.28,1.27,-.42,1.45);mdAdd(s,mdCyl(.053,.053,.018,26),mdMat('#6d8894',120),q*.28,1.27,-.418,1.45);mdAdd(s,mdSph(.03,14,10),mdMat('#e8892a',80,{emissive:0x4a2205}),q*.19,.84,-.62)}
  mdAdd(s,mdBox(.3,.04,.1,.015),ch,0,.98,-.47,-.5);const hb=mdAdd(s,mdSph(.115,26,18),c,0,.86,-.68);hb.scale.z=1.05;mdAdd(s,new THREE.TorusGeometry(.1,.012,10,32),ch,0,.86,-.755);const hl=mdAdd(s,mdSph(.097,24,14),enLit(),0,.86,-.755);hl.scale.z=.3;
  mdAdd(s,mdCyl(.052,.056,.05,26),ch,0,1.04,-.5,-.7+1.57-.9);mdAdd(s,mdCyl(.045,.045,.052,26),mdMat('#f4efe0',30,{emissive:0x3a3526}),0,1.043,-.498,-.7+1.57-.9);mdAdd(s,mdBox(.005,.006,.06,.001),mdMat('#d3222f',30),.008,1.072,-.488,.3,.5);
  mdTube(s,[[-.42,1.1,-.14],[-.3,1.12,-.28],[-.12,1.08,-.42],[0,1.05,-.43],[.12,1.08,-.42],[.3,1.12,-.28],[.42,1.1,-.14]],.0145,ch,44);enGrips(s,.4,1.105,-.17,'#15191b',.09)},
sxs(G){const c=mdMat('#e08a1e',60,{specular:0x2c3034}),bk=MDBK(),pl=mdMat('#1c2022',18),st=MDST(),cg=mdMat('#24292c',60),w=1.05,tr=.7,r=.36;
  for(const s of[1,-1]){enFat(G,s*tr,r,w,r,.3,{c:'#23282b',sp:8});const f=enNode(G,'front',s*tr,r,-w);enFat(f,s*.0001,0,0,r,.27,{c:'#23282b',sp:8});
    for(const z of[-w-.14,-w+.14])mdBar(G,[s*.26,.42,z],[s*.56,.35,-w],.02,c);for(const z of[w-.2,w+.12])mdBar(G,[s*.28,.42,z],[s*.56,.35,w],.022,c);
    for(const z of[-w,w]){enHelix(G,[s*.52,.4,z],[s*.36,.92,z*.94],.045,9,.009,mdMat('#d3222f',60));mdBar(G,[s*.52,.4,z],[s*.36,.95,z*.94],.018,st)}
    enFender(G,s*.72,r,-w,.5,.32,.55,2.5,pl,.02);enFender(G,s*.74,r,w,.5,.34,.6,2.55,pl,.02);
    mdSide(G,[[-.62,.42],[.42,.42],[.5,.62],[.3,.82],[-.45,.76],[-.62,.62]],.04,c,s*.7,.015);mdSide(G,[[-.45,.5],[.25,.5],[.2,.66],[-.38,.64]],.01,pl,s*.73,.003);
    // arceau
    mdTube(G,[[s*.62,.98,-.68],[s*.62,1.35,-.5],[s*.58,1.95,-.12],[s*.57,2.02,.05],[s*.57,2.02,.62],[s*.6,1.9,.78],[s*.64,1.0,1.0]],.026,cg,44);mdBar(G,[s*.57,2.0,.55],[s*.62,1.0,.62],.024,cg);mdBar(G,[s*.6,1.9,.78],[s*.56,1.15,1.55],.022,cg);
    const hl=mdAdd(G,mdBox(.26,.07,.05,.02),enLit(),s*.4,.86,-1.42,0,s*-.3);mdAdd(G,mdBox(.3,.13,.08,.025),pl,s*.4,.86,-1.39,0,s*-.3);mdAdd(G,mdBox(.06,.16,.03,.01),enRed(),s*.6,.88,1.68)
    mdAdd(G,mdBox(.02,.1,.15,.01),pl,s*.8,1.42,-.42);mdBar(G,[s*.62,1.38,-.47],[s*.8,1.4,-.42],.01,bk)}
  mdAdd(G,mdBox(1.2,.05,1.6,.02),pl,0,.42,-.05);mdAdd(G,mdBox(.5,.2,2.9,.03),bk,0,.38,0);
  mdSide(G,[[-1.45,.55],[-.62,.6],[-.62,1.02],[-.95,1.06],[-1.38,.94],[-1.5,.75]],.72,c,0,.05);mdSide(G,[[-1.4,.72],[-.62,.8],[-.62,1.0],[-1.0,1.03],[-1.35,.92]],1.1,c,0,.04);mdSide(G,[[-1.36,.952],[-.95,1.08],[-.95,1.092],[-1.36,.964]],.26,pl,0,.004);
  for(let i=0;i<4;i++)mdAdd(G,mdBox(.4,.02,.02,.004),st,0,.62+i*.05,-1.5);mdTube(G,[[-.36,.45,-1.45],[-.34,.72,-1.58],[0,.76,-1.62],[.34,.72,-1.58],[.36,.45,-1.45]],.024,cg,26);mdAdd(G,mdCyl(.05,.05,.22,16),st,0,.52,-1.54,0,0,1.57);
  // tableau de bord
  mdSide(G,[[-.7,.85],[-.42,.8],[-.36,.98],[-.46,1.12],[-.7,1.14]],1.2,pl,0,.03);mdAdd(G,mdBox(.24,.14,.012,.005),bk,.02,1.03,-.385,-.35);mdAdd(G,mdBox(.21,.11,.014,.004),mdMat('#2b7d8f',60,{emissive:0x12495a}),.02,1.03,-.382,-.35);for(const x of[-.44,-.32]){mdAdd(G,mdCyl(.045,.045,.02,24),st,x,1.085,-.42,1.1);mdAdd(G,mdCyl(.039,.039,.024,24),mdMat('#f4efe0',30,{emissive:0x4a4430}),x,1.087,-.418,1.1)}for(let i=0;i<4;i++)mdAdd(G,mdBox(.03,.02,.012,.004),mdMat(i?'#444c50':'#d3222f',40),.3+i*.055,1.03,-.38,-.35);mdBar(G,[.25,1.09,-.36],[.52,1.09,-.36],.014,st);
  const sh=new THREE.Group();sh.position.set(-.38,1.1,-.2);sh.rotation.x=1.12;G.add(sh);const s=enNode(sh,'steer');mdAdd(s,new THREE.TorusGeometry(.165,.018,10,36),bk,0,0,0,1.57);for(let i=0;i<3;i++){const a=i*2.094+1.57;mdBar(s,[0,-.02,0],[Math.cos(a)*.16,0,Math.sin(a)*.16],.013,st)}mdAdd(s,mdCyl(.04,.045,.04,18),c,0,-.01,0);mdBar(G,[-.38,1.08,-.23],[-.38,.98,-.45],.022,bk);
  for(const x of[-.38,.38]){mdAdd(G,mdBox(.46,.14,.48,.05),mdMat('#2a3033',14),x,.62,.28);mdAdd(G,mdBox(.44,.62,.12,.05),mdMat('#2a3033',14),x,.98,.55,.16);mdAdd(G,mdBox(.3,.4,.03,.012),c,x,.98,.485,.16);mdAdd(G,mdBox(.24,.16,.09,.04),mdMat('#2a3033',14),x,1.36,.62,.16);for(const q of[.09,-.09])mdBar(G,[x+q,1.22,.52],[x+q*.6,.72,.42],.016,mdMat('#d3222f',10),6)}mdAdd(G,mdBox(.18,.2,.5,.03),pl,0,.6,.25);mdBar(G,[.02,.7,.12],[.02,.86,.08],.01,st);mdAdd(G,mdSph(.025),bk,.02,.87,.08);
  mdBar(G,[-.58,1.95,-.12],[.58,1.95,-.12],.024,cg);mdBar(G,[-.57,2.02,.6],[.57,2.02,.6],.024,cg);mdBar(G,[-.63,1.02,.97],[.6,1.9,.78],.018,cg);mdAdd(G,mdBox(1.14,.03,.76,.012),c,0,2.055,.24);mdAdd(G,mdBox(.86,.06,.06,.015),bk,0,2.06,-.18);mdAdd(G,mdBox(.82,.035,.012,.004),enLit(),0,2.06,-.213);
  // benne
  mdAdd(G,mdBox(1.22,.03,.86,.01),pl,0,.8,1.28);for(const q of[1,-1])mdAdd(G,mdBox(.04,.26,.86,.012),c,q*.6,.93,1.28);mdAdd(G,mdBox(1.22,.26,.04,.012),c,0,.93,1.7);mdAdd(G,mdBox(1.22,.26,.04,.012),pl,0,.93,.86);mdAdd(G,mdBox(.55,.3,.38,.04),mdMat('#e9edec',50),.18,.98,1.25);mdAdd(G,mdBox(.57,.05,.4,.02),mdMat('#1f5a4a',50),.18,1.14,1.25);
  mdAdd(G,mdBox(.5,.3,.6,.04),mdMat('#4a5256',50),0,.55,1.1);for(const q of[.09,-.09])mdBar(G,[q,.6,1.4],[q,.64,1.78],.032,enChr(),16)},
pickup(G){const c=mdMat('#27553f',105,{specular:0xc8d8d0}),bk=MDBK(),pl=mdMat('#1c2022',18),st=MDST(),ch=enChr(),inn=mdMat('#3a3f42',14),tan=mdGrip('#7a5f43'),zf=-1.7,zr=1.7,r=.42;
  for(const s of[1,-1]){enFat(G,s*.8,r,zr,r,.28,{c:'#b9c2c6',rr:.62,k:26});const f=enNode(G,'front',s*.8,r,zf);enFat(f,s*.0001,0,0,r,.28,{c:'#b9c2c6',rr:.62,k:26});}
  const arc=(z,R=.53)=>{const p=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;p.push([z-Math.cos(a)*R,.42+Math.sin(a)*R+(.1)*(0)])}return p};
  const low=[[-2.68,.55],...arc(zf).map(p=>[p[0],Math.max(p[1],.5)]),...arc(zr).map(p=>[p[0],Math.max(p[1],.5)]),[2.68,.55]];
  for(const s of[1,-1]){mdSide(G,[...low,[2.7,1.28],[1.02,1.3],[-.82,1.3],[-2.55,1.17],[-2.72,.95]],.1,c,s*.93,.03);
    for(const z of[zf,zr])enFender(G,s*.96,.42,z,.535,.09,.1,3.04,pl,.03);mdAdd(G,mdBox(.06,.05,2.0,.015),pl,s*1.0,.46,0);mdAdd(G,mdBox(.02,.05,3.0,.006),ch,s*.985,.82,.1);
    mdSide(G,[[-.66,.62],[-.655,1.28],[-.645,1.28],[-.65,.62]],.004,bk,s*.982,.001);mdSide(G,[[.92,.62],[.92,1.28],[.93,1.28],[.93,.62]],.004,bk,s*.982,.001);mdAdd(G,mdBox(.03,.035,.17,.01),ch,s*.995,1.17,.72);
    // montants, contour de porte
    mdBar(G,[s*.88,1.28,-.8],[s*.74,1.95,-.2],.034,c,10);mdBar(G,[s*.88,1.28,.98],[s*.76,1.95,.86],.05,c,10);mdBar(G,[s*.75,1.95,-.22],[s*.76,1.96,.9],.036,c,10);
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([s*.88,1.29,-.76,s*.88,1.29,.95,s*.755,1.94,.84,s*.75,1.94,-.18],3));q.setIndex([0,1,2,0,2,3]);q.computeVertexNormals();mdAdd(G,q,enGlass());
    mdBar(G,[s*.88,1.31,-.5],[s*1.08,1.36,-.5],.018,bk);mdAdd(G,mdBox(.2,.2,.08,.03),bk,s*1.14,1.44,-.5,0,s*.15);mdAdd(G,mdBox(.16,.16,.01,.004),mdMat('#7d98a4',120),s*1.135,1.44,-.455,0,s*.15);
    mdAdd(G,mdBox(.06,.42,1.7,.02),inn,s*.86,1.04,.1);mdAdd(G,mdBox(.06,.06,.5,.02),tan,s*.82,1.1,.25);
    // phares et feux
    mdAdd(G,mdBox(.42,.2,.06,.025),bk,s*.68,.98,-2.7);const hl=mdAdd(G,mdBox(.36,.14,.03,.02),enLit(),s*.68,.98,-2.735);mdAdd(G,mdBox(.09,.36,.04,.015),enRed(),s*.9,1.02,2.71);mdAdd(G,mdBox(.06,.42,1.6,.02),c,s*.85,1.06,1.86);mdAdd(G,mdBox(.12,.03,1.62,.01),pl,s*.92,1.31,1.86);
    mdAdd(G,mdCyl(.05,.05,.03,18),enLit(),s*.62,.62,-2.79,1.57)}
  mdSide(G,[[-2.66,.75],[-.8,.75],[-.8,1.31],[-1.6,1.29],[-2.45,1.2],[-2.66,1.08]],1.78,c,0,.05);for(const x of[-.42,.42])mdSide(G,[[-2.35,1.21],[-1.0,1.3],[-1.0,1.33],[-1.6,1.32],[-2.3,1.24]],.34,c,x,.01);
  mdAdd(G,mdBox(1.02,.3,.05,.02),bk,0,.97,-2.7);for(let i=0;i<4;i++)mdAdd(G,mdBox(1.0,.022,.03,.006),ch,0,.87+i*.066,-2.735);mdAdd(G,mdBox(1.98,.2,.2,.05),ch,0,.62,-2.74);mdAdd(G,mdBox(.34,.12,.02,.006),mdMat('#f2f4f3',30),0,.63,-2.85);mdAdd(G,mdBox(1.95,.18,.16,.04),ch,0,.6,2.76);mdAdd(G,mdBox(.3,.12,.02,.006),mdMat('#f2f4f3',30),0,.68,2.845);
  mdAdd(G,mdBox(1.1,.2,5,.03),bk,0,.42,0);
  // cabine
  mdAdd(G,mdBox(1.72,.05,1.8,.02),mdGrip('#2b2f31'),0,.6,.1);mdSide(G,[[-.24,1.93],[-.12,2.0],[.8,2.01],[.92,1.94],[.92,1.9],[-.22,1.9]],1.56,c,0,.03);mdAdd(G,mdBox(1.46,.02,1.0,.005),mdMat('#b8b2a4',8),0,1.885,.34);
  const ws=new THREE.BufferGeometry();ws.setAttribute('position',new THREE.Float32BufferAttribute([-.86,1.3,-.8,.86,1.3,-.8,.73,1.93,-.22,-.73,1.93,-.22],3));ws.setIndex([0,1,2,0,2,3]);ws.computeVertexNormals();mdAdd(G,ws,enGlass());
  mdAdd(G,mdBox(1.78,.72,.06,.02),c,0,.98,.98);const rw=new THREE.PlaneGeometry(1.5,.6);mdAdd(G,rw,enGlass(),0,1.63,.93);
  mdSide(G,[[-.8,.75],[-.42,.8],[-.36,1.05],[-.42,1.24],[-.6,1.3],[-.82,1.31]],1.7,pl,0,.04);mdSide(G,[[-.72,1.0],[-.4,.98],[-.345,1.06],[-.4,1.1],[-.7,1.12]],1.72,tan,0,.02);
  mdSide(G,[[-.6,1.28],[-.38,1.27],[-.35,1.31],[-.44,1.345],[-.6,1.35]],.42,pl,-.42,.015);for(const x of[-.52,-.4,-.31]){const R=x==-.31?.03:.048;mdAdd(G,mdCyl(R,R,.02,24),ch,x,1.21,-.385,1.4);mdAdd(G,mdCyl(R*.88,R*.88,.024,24),mdMat('#f4efe0',30,{emissive:0x4a4430}),x,1.21,-.382,1.4)}
  mdAdd(G,mdBox(.3,.18,.02,.008),bk,.06,1.2,-.38,-.2);mdAdd(G,mdBox(.27,.15,.022,.004),mdMat('#2b7d8f',60,{emissive:0x12495a}),.06,1.2,-.377,-.2);for(let i=0;i<3;i++)mdAdd(G,mdCyl(.018,.018,.03,14),st,-.02+i*.08,1.03,-.36,1.4);for(const x of[-.72,.33,.72]){mdAdd(G,mdCyl(.05,.05,.02,20),bk,x,1.2,-.39,1.4)}
  const sh=new THREE.Group();sh.position.set(-.42,1.2,-.19);sh.rotation.x=1.05;G.add(sh);const s=enNode(sh,'steer');mdAdd(s,new THREE.TorusGeometry(.19,.016,10,40),bk,0,0,0,1.57);for(let i=0;i<4;i++){const a=i*1.571+.4*(i%2?1:-1);mdBar(s,[0,-.025,0],[Math.cos(a)*.185,0,Math.sin(a)*.185],.013,bk)}mdAdd(s,mdCyl(.06,.07,.04,20),bk,0,-.015,0);mdAdd(s,mdCyl(.022,.022,.045,18),ch,0,-.013,0);mdBar(G,[-.42,1.18,-.22],[-.42,1.08,-.45],.03,bk);
  mdAdd(G,mdBox(1.5,.2,.52,.06),tan,0,.8,.42);mdAdd(G,mdBox(1.5,.62,.16,.06),tan,0,1.14,.74,.16);for(const x of[-.42,.42])mdAdd(G,mdBox(.28,.17,.1,.04),tan,x,1.54,.84,.16);
  mdAdd(G,mdBox(.24,.07,.03,.012),bk,0,1.78,-.18);mdAdd(G,mdBox(.21,.05,.004,.001),mdMat('#7d98a4',120),0,1.78,-.163);mdBar(G,[0,1.81,-.2],[0,1.88,-.2],.01,bk);
  for(const x of[-.5,-.17,.17,.5]){mdAdd(G,mdBox(.14,.05,.06,.015),mdMat('#e8892a',80,{emissive:0x4a2205}),x,2.03,-.05)}
  // boîte
  mdAdd(G,mdBox(1.66,.04,1.68,.01),pl,0,.86,1.86);for(let i=0;i<9;i++)mdAdd(G,mdBox(.06,.02,1.66,.005),pl,-.72+i*.18,.885,1.86);mdAdd(G,mdBox(1.76,.5,.07,.025),c,0,1.05,2.68);mdAdd(G,mdBox(.26,.05,.02,.006),ch,0,1.18,2.72);mdAdd(G,mdBox(1.66,.32,.36,.03),mdMat('#aab3b7',80),0,1.14,1.24);mdAdd(G,mdBox(.6,.36,.42,.04),mdMat('#e9edec',50),-.35,1.06,1.9);mdAdd(G,mdBox(.62,.05,.44,.02),mdMat('#d3222f',50),-.35,1.26,1.9);
  mdBar(G,[.6,.45,2.3],[.6,.45,2.88],.035,ch,16);mdBar(G,[.6,1.3,-.9],[.62,2.3,-.75],.005,bk,5)}
};
const ENSEAT={velo:[[0,.56,.36]],ebike:[[0,.58,.4]],vtt:[[0,.4,.2],[0,.45,.62]],moto:[[0,.52,.2],[0,.52,.52]],moto2:[[0,.3,.18],[0,.42,.72]],sxs:[[-.38,.3,.22],[.38,.3,.22]],pickup:[[-.42,.42,.4],[.42,.42,.4],[-.35,.88,2.3],[.35,.88,2.3]]};

/* --- nouveaux bateaux --- */
Object.assign(MDBOAT,{
pedalo(G){const wh=mdMat('#f7f8f5',80),or=mdMat('#ee8a22',60),bk=MDBK(),bl=mdMat('#3a8fb0',50);
  for(const s of[1,-1]){const h=mdHull({L:3.3,W:.62,H:.26,rise:.14,dr:.22,dbl:1,st:.2,kf:.72});h.o_w=.2;const g=new THREE.Group();g.position.x=s*.55;G.add(g);mdHullMesh(g,h,[[0,.55,'#e6ebe8'],[.55,.62,'#3a8fb0'],[.62,1,'#f7f8f5']]);mdDeck(g,h,t=>h.g(t)-.002,.004,.996,wh,{crown:.05,n:30})}
  mdAdd(G,mdBox(1.3,.09,1.7,.04),wh,0,.29,.35);mdAdd(G,mdBox(.72,.02,.75,.008),mdGrip('#7fb3c4'),0,.34,-.2);
  // ailes
  for(const s of[1,-1]){mdSide(G,[[-.75,.3],[.5,.3],[1.5,.62],[1.62,.92],[1.1,.84],[1.25,1.02],[.7,.9],[.7,1.0],[.1,.86],[-.55,.62]],.13,wh,s*.82,.05);mdSide(G,[[-.3,.42],[.5,.45],[1.1,.68],[.5,.66],[-.2,.56]],.015,mdMat('#dfe8e6',40),s*.9,.004)}
  for(const s of[1,-1]){mdAdd(G,mdBox(.56,.12,.5,.05),bl,s*.31,.5,.52);mdAdd(G,mdBox(.56,.5,.12,.05),bl,s*.31,.78,.8,.2)}
  // cou et tête, sous la ligne d'horizon
  mdTube(G,[[0,.25,-.95],[0,.55,-1.3],[0,.85,-1.28],[0,1.02,-1.12],[0,1.1,-1.18],[0,1.08,-1.3]],.085,wh,40);mdAdd(G,mdSph(.17,20,14),wh,0,.3,-1.05).scale.set(1.5,.9,1.6);mdAdd(G,mdSph(.115,20,14),wh,0,1.08,-1.28).scale.set(.95,.9,1.25);const b=mdAdd(G,new THREE.ConeGeometry(.055,.2,14),or,0,1.05,-1.48,-1.75);b.scale.x=1.2;mdAdd(G,mdSph(.045,12,8),bk,0,1.09,-1.4);for(const s of[1,-1])mdAdd(G,mdSph(.017,10,8),bk,s*.095,1.11,-1.34);
  mdSide(G,[[1.0,.32],[1.55,.55],[1.75,.85],[1.45,.75],[1.1,.55]],.5,wh,0,.06);
  const cr=enNode(G,'crank',0,.5,-.35);mdBar(cr,[-.5,0,0],[.5,0,0],.018,MDST());for(const x of[-.42,-.2,.2,.42]){const q=x*x>.1?1:-1;mdBar(cr,[x,0,0],[x,q*.13,0],.013,MDST());mdAdd(cr,mdBox(.13,.03,.09,.01),or,x,q*.13,0)}for(const s of[1,-1])mdBar(G,[s*.5,.3,-.35],[s*.5,.52,-.35],.025,MDST());
  mdBar(G,[0,.34,.35],[0,.72,.3],.02,MDST());mdAdd(G,mdSph(.035),or,0,.74,.3)},
canot(G){const h=mdHull({L:4.9,W:.94,H:.32,rise:.3,dr:.13,dbl:1,st:.2,kf:.8,kp:3,fl:.25,rp:4}),wd=mdMat('#a86f3c',45),dk=mdMat('#6b3f1e',45),ce=mdMat('#c08a52',35);
  mdHullMesh(G,h,[[0,.93,'#8a1f1c'],[.93,1,'#6b3f1e']],'#b98350',90);
  mdDeck(G,h,.09,.12,.88,ce,{n:30});for(let i=0;i<=22;i++){const t=.1+i*.8/22,q=[];for(const s of[1,-1])for(let j=0;j<=8;j++){const u=s>0?1-j/8*.7:.3+j/8*.7,[x,y]=h.xy(t,u);q.push([s*x*.955,Math.max(y,-.02),h.z(t)])}for(const w of[q.slice(0,9),q.slice(9)])mdTube(G,w,.012,ce,8)}
  mdRail(G,h,.019,dk,.006,.994);mdRail(G,h,.014,wd,.03,.97,-.005,.035);
  for(const[a,b]of[[.93,.996],[.004,.07]])mdDeck(G,h,t=>h.g(t)-.002,a,b,dk,{n:10});
  for(const[z,w]of[[1.15,.3],[-1.35,.3]]){const x=h.at(h.t(z),.24);mdAdd(G,mdBox(x*2,.025,.045,.008),dk,0,.25,z-.14);mdAdd(G,mdBox(x*2,.025,.045,.008),dk,0,.25,z+.14);for(let i=0;i<9;i++)mdBar(G,[-x*.7+i*x*.175,.265,z-.14],[-x*.7+i*x*.175,.265,z+.14],.006,mdMat('#d9c08c',12),5);for(let i=0;i<4;i++)mdBar(G,[-x*.75,.268,z-.1+i*.066],[x*.75,.268,z-.1+i*.066],.006,mdMat('#d9c08c',12),5)}
  for(const z of[.1,-.65]){const x=h.w(h.t(z))-.02;mdAdd(G,mdBox(x*2,.022,.07,.008),dk,0,h.g(h.t(z))-.04,z)}
  mdAdd(G,mdBox(.42,.3,.3,.04),mdMat('#5a6b3a',10),.0,.25,-.28);for(const x of[-.12,.12])mdAdd(G,mdBox(.04,.32,.31,.008),mdMat('#7a4a26',20),x,.25,-.28);mdRodProp(G,[.22,.18,.4],[.12,.34,-1.9],'#6b2f1a');
  const p=new THREE.Group();const q=new THREE.Group();q.rotation.z=.85;q.position.set(.42,-.02,-.2);p.add(q);mdBar(q,[0,-.35,0],[0,.72,0],.016,wd,10);mdBar(q,[-.055,.73,0],[.055,.73,0],.019,wd,10);const b=mdAdd(q,mdSph(.1,18,14),wd,0,-.62,0);b.scale.set(.95,3.1,.13);mdAdd(q,mdBox(.12,.05,.028,.008),mdMat('#8a1f1c',50),0,-.72,0);p.position.set(0,.55,.2);G.add(p);G.userData.paddle=p},
zodiac(G){const gr=mdMat('#59636a',30),rd=mdMat('#d3222f',45),bk=MDBK(),st=MDST();
  const P=[[.78,.22,2.1],[.8,.22,1.2],[.8,.22,0],[.76,.25,-1.0],[.56,.36,-1.7],[.24,.46,-2.08],[0,.48,-2.14]],Q=[...P,...P.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])];mdTube(G,Q,.24,gr,90);mdTube(G,Q.map(p=>[p[0]*1.29+Math.sign(p[0])*.0,p[1]+.02,p[2]-(Math.abs(p[0])<.6?.21-Math.abs(p[0])*.25:0)]),.035,rd,90);
  for(const s of[1,-1]){const c=mdAdd(G,new THREE.ConeGeometry(.24,.42,22),gr,s*.78,.22,2.3,1.57);for(const z of[1.3,.3,-.7])mdTube(G,[[s*.82,.47,z-.35],[s*.84,.51,z-.17],[s*.82,.47,z]],.011,bk,10);for(const z of[1.7,.55,-.5])mdAdd(G,new THREE.TorusGeometry(.243,.012,6,30),mdMat('#434c52',20),s*.8,.22,z)}
  mdAdd(G,mdBox(1.2,.05,3.6,.02),mdGrip('#8d979b'),0,.12,.25);const h=mdHull({L:4.3,W:1.3,H:.12,rise:.3,dr:.28,st:.9,full:.4,kf:.6});mdHullMesh(G,h,[[0,1,'#c9d2d6']]);
  mdAdd(G,mdBox(1.3,.5,.07,.02),mdMat('#dfe5e5',40),0,.3,2.05);
  mdAdd(G,mdBox(.9,.32,.42,.05),mdMat('#e6e9e6',30),0,.32,.75);mdAdd(G,mdBox(.88,.1,.4,.04),mdMat('#2a3033',20),0,.53,.75);
  mdSide(G,[[-.18,.14],[.2,.14],[.2,.78],[.06,.95],[-.12,.9]],.62,mdMat('#e6e9e6',60),0,.04);mdSide(G,[[-.1,.9],[-.02,.9],[.1,1.08],[.07,1.1]],.56,enGlass(),0,.003);mdWheel(G,0,.78,.3,.16,-.5);mdAdd(G,mdBox(.18,.1,.02,.006),mdMat('#2b7d8f',60,{emissive:0x12495a}),.17,.86,.17,-.9);
  for(let i=0;i<2;i++){mdBar(G,[(i-.5)*1.0,.45,1.9],[(i-.5)*.9,1.7,2.0],.022,st)}mdBar(G,[-.45,1.7,2.0],[.45,1.7,2.0],.022,st);mdRodProp(G,[.3,1.1,1.95],[.5,2.9,2.7],'#0f8f8a');mdRodProp(G,[-.3,1.1,1.95],[-.5,2.9,2.7],'#d8792b');
  mdTube(G,[[.1,.74,-2.0],[.0,.78,-1.8],[-.1,.74,-1.95]],.016,bk,12);const m=mdMotor(1.05,'#1b2023','#d3222f');m.position.set(0,.6,2.25);G.add(m);G.userData.motor=m},
jet(G){const h=mdHull({L:3.5,W:1.24,H:.36,rise:.26,dr:.24,st:.86,full:.4,bp:2.4,kf:.6,fl:.3,rp:2.4}),c=mdMat('#0f8f8a',105),wh=mdMat('#f3f5f4',95),bk=MDBK(),pl=mdMat('#1b1f21',16),st=MDST();
  mdHullMesh(G,h,[[0,.5,'#f3f5f4'],[.5,.56,'#15191b'],[.56,1,'#0f8f8a']]);mdDeck(G,h,t=>h.g(t)-.002,.004,.996,wh,{crown:.05,n:40});mdRail(G,h,.03,pl,0,.996,-.02);
  mdSide(G,[[-1.5,.45],[-.5,.45],[.9,.42],[.9,.55],[-.2,.62],[-.45,.95],[-.7,.98],[-1.1,.82],[-1.5,.62]],.52,c,0,.07);mdSide(G,[[-1.45,.6],[-.72,.98],[-.66,1.01],[-.62,.96],[-1.4,.52]],.36,wh,0,.03);mdSide(G,[[-.7,1.0],[-.62,.98],[-.5,1.12],[-.54,1.14]],.4,mdMat('#2a3236',110,{transparent:true,opacity:.75}),0,.01);
  mdSide(G,[[-.42,.72],[-.1,.62],[.95,.62],[1.0,.78],[.6,.82],[.05,.78],[-.38,.86]],.34,mdMat('#2a3033',14),0,.06);mdSide(G,[[0,.79],[.55,.83],[.55,.845],[0,.8]],.2,c,0,.004);
  for(const s of[1,-1]){mdAdd(G,mdBox(.2,.02,1.7,.008),mdGrip('#3f474b'),s*.4,.4,.45);const m=mdAdd(G,mdBox(.17,.1,.09,.03),c,s*.4,1.02,-.66,0,s*.3);mdAdd(G,mdBox(.14,.07,.01,.003),mdMat('#7d98a4',120),s*.39,1.02,-.608,0,s*.3);mdBar(G,[s*.2,.95,-.68],[s*.34,1.0,-.66],.02,pl)}
  const s=enSteer(G,0,.98,-.48,.6);mdAdd(s,mdBox(.22,.09,.16,.03),pl,0,1.04,-.46,-.2);mdTube(s,[[-.36,1.1,-.34],[-.2,1.09,-.41],[0,1.07,-.44],[.2,1.09,-.41],[.36,1.1,-.34]],.015,bk,24);enGrips(s,.38,1.1,-.34,'#1b1e20');mdAdd(s,mdBox(.13,.07,.012,.004),mdMat('#2b7d8f',60,{emissive:0x12495a}),0,1.092,-.42,-1.0);
  mdAdd(G,mdBox(.62,.34,.4,.05),mdMat('#e9edec',50),0,.68,1.35);mdAdd(G,mdBox(.64,.06,.42,.02),pl,0,.87,1.35);for(const q of[1,-1]){mdBar(G,[q*.36,.6,1.4],[q*.4,.98,1.5],.03,pl);mdRodProp(G,[q*.38,.9,1.47],[q*.62,2.5,2.05],q>0?'#b3202c':'#1d5fa8')}},
ponton(G){const al=mdMat('#c3ccd0',95),cr=mdMat('#ece5d6',20),bl=mdMat('#1f5a6a',60),bk=MDBK(),st=MDST(),wd=mdTeak(),Y=.45;
  for(const s of[1,-1]){const b=mdAdd(G,mdCyl(.34,.34,6.2,26),al,s*.88,.02,.25,1.57);const c=mdAdd(G,mdSph(.34,26,16),al,s*.88,.06,-2.85);c.scale.z=1.9;mdAdd(G,mdCyl(.34,.3,.1,26),al,s*.88,.02,3.38,1.57);for(let i=0;i<5;i++)mdAdd(G,new THREE.TorusGeometry(.342,.01,6,30),mdMat('#8f999d',60),s*.88,.02,-2.4+i*1.25)}
  for(let i=0;i<8;i++)mdAdd(G,mdBox(2.3,.08,.08,.01),al,0,.36,-2.9+i*.85);mdAdd(G,mdBox(2.56,.07,6.9,.02),wd,0,Y-.035,.1);mdAdd(G,mdBox(2.62,.1,6.96,.03),bl,0,Y-.07,.1).scale.set(1,.7,1);
  const pan=(x,z,w,ry)=>{const g=new THREE.Group();g.position.set(x,Y,z);g.rotation.y=ry;G.add(g);mdAdd(g,mdBox(w,.5,.03,.01),bl,0,.33,0);mdAdd(g,mdBox(w*.86,.06,.034,.01),cr,0,.46,0);for(const y of[.06,.66])mdBar(g,[-w/2,y,0],[w/2,y,0],.018,st);for(let i=0;i<=3;i++)mdBar(g,[-w/2+w*i/3,0,0],[-w/2+w*i/3,.66,0],.016,st)};
  for(const s of[1,-1]){pan(s*1.24,-1.65,3.2,1.571);pan(s*1.24,1.75,3.2,1.571);pan(s*.86,-3.3,.74,0);pan(s*.86,3.5,.74,0)}for(const y of[.2,.42,.64])mdBar(G,[-.47,Y+y,-3.3],[.47,Y+y,-3.3],.014,st);
  // banquettes arrière et avant
  for(const s of[1,-1]){mdAdd(G,mdBox(.6,.36,1.9,.05),mdMat('#d9d1c0',14),s*.9,Y+.18,2.35);mdAdd(G,mdBox(.62,.14,1.9,.06),cr,s*.9,Y+.42,2.35);mdAdd(G,mdBox(.16,.42,1.9,.06),cr,s*1.13,Y+.64,2.35);mdAdd(G,mdBox(.5,.34,.9,.05),mdMat('#d9d1c0',14),s*.96,Y+.17,-2.7);mdAdd(G,mdBox(.52,.13,.9,.05),cr,s*.96,Y+.4,-2.7)}
  mdAdd(G,mdCyl(.3,.3,.04,28),wd,0,Y+.55,2.5);mdBar(G,[0,Y,2.5],[0,Y+.55,2.5],.035,st);
  // console à droite, barbecue à gauche
  mdSide(G,[[-.2,Y],[.3,Y],[.28,Y+.85],[.05,Y+1.02],[-.18,Y+.9]],.7,cr,.8,.05);mdWheel(G,.8,Y+.92,.36,.18,-.5);mdSide(G,[[-.16,Y+.92],[-.1,Y+.92],[.04,Y+1.22],[.01,Y+1.24]],.64,enGlass(),.8,.004);mdSeat(G,.8,Y,1.05,1,'#ece5d6','#1f5a6a');
  mdAdd(G,mdBox(.5,.7,.42,.03),mdMat('#30383b',40),-.9,Y+.35,.5);const bb=mdAdd(G,mdCyl(.2,.2,.52,22),mdMat('#a81622',85),-.9,Y+.8,.5,0,0,1.57);mdBar(G,[-1.05,Y+.86,.73],[-.75,Y+.86,.73],.013,st);
  // auvent
  for(const s of[1,-1])for(const[a,b]of[[.4,.3],[3.3,3.2]])mdBar(G,[s*1.22,Y+.65,a],[s*1.15,2.72,b],.022,st);{const N=10,p=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=j/N*2-1;p.push(u*1.2,2.86-.14*u*u-.05*Math.sin(i/N*9.4)**2,.1+i/N*3.3)}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*11+j,b=a+11;ix.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();mdAdd(G,g,mdMat('#1f5a6a',10,{side:THREE.DoubleSide}))}
  const m=mdMotor(1.35,'#1b2023','#1f5a6a');m.position.set(0,.66,3.75);G.add(m);G.userData.motor=m},
cata(G){const wh=mdMat('#f7f8f7',95),gl=mdMat('#0c181e',110),st=MDST(),bl=mdMat('#2a6f9e',80),tk=mdTeak(),cr=mdMat('#e9e2d2',20),D=1.1;
  for(const s of[1,-1]){const h=mdHull({L:12.4,W:1.55,H:1.35,rise:.35,dr:.6,st:.8,full:.35,bp:2,kf:.72,fl:.25,rp:2.4});const g=new THREE.Group();g.position.x=s*2.05;G.add(g);mdHullMesh(g,h,[[0,.34,'#1c2c3a'],[.34,.38,'#2a6f9e'],[.38,.8,'#f7f8f7'],[.8,.85,'#2a6f9e'],[.85,1,'#f7f8f7']],null,110);mdDeck(g,h,t=>h.g(t)-.002,.004,.996,wh,{crown:.04,n:36});mdFence(g,h,.018,st,.45,.98,.5,7);
    for(let i=0;i<4;i++)mdAdd(g,mdBox(.02,.18,.55,.005),gl,s*.765,.9,2.2-i*1.1);mdAdd(g,mdBox(1.1,.05,.8,.02),tk,0,.3,6.3);const m=mdMotor(1.35,'#f0f2f1','#2a6f9e');m.position.set(0,.9,6.6);G.add(m);m.position.x=s*2.05;if(s>0)G.userData.motor=m}
  mdAdd(G,mdBox(3.6,.45,8.6,.12),wh,0,D-.23,1.45);mdAdd(G,mdBox(3.1,.03,1.7,.01),tk,0,D+.005,-1.95);
  // filet de proue
  const nt=mdMat('#e8ecec',10);for(let i=0;i<=14;i++)mdBar(G,[-1.4+i*.2,D-.05,-2.85],[-1.4+i*.2,D-.05,-5.2],.008,nt,4);for(let i=0;i<=11;i++)mdBar(G,[-1.4,D-.05,-2.9-i*.205],[1.4,D-.05,-2.9-i*.205],.008,nt,4);mdBar(G,[-2,D+.12,-5.3],[2,D+.12,-5.3],.09,st,14);mdAdd(G,mdBox(.3,.12,2.6,.04),wh,0,D-.03,-4.1);
  // salon et timonerie
  mdSide(G,[[4.6,D],[4.4,D+1.85],[.4,D+1.85],[-.75,D+1.0],[-1.1,D]],4.3,wh,0,.1);mdSide(G,[[4.1,D+.8],[4.0,D+1.6],[.45,D+1.6],[-.5,D+.88]],4.36,gl,0,.04);for(const x of[-1.1,0,1.1])mdSide(G,[[-.62,D+.82],[.42,D+1.66],[.36,D+1.72],[-.7,D+.86]],.1,wh,x,.01);
  mdSide(G,[[5.8,D+1.85],[5.7,D+2.0],[.2,D+2.0],[-.1,D+1.88],[.3,D+1.8]],4.5,wh,0,.05);for(const s of[1,-1]){mdBar(G,[s*2.0,D,5.5],[s*2.0,D+1.85,5.6],.04,st);mdBar(G,[s*1.7,D+2,1.4],[s*1.55,D+3.7,2.0],.035,st);mdBar(G,[s*1.7,D+2,4.4],[s*1.55,D+3.7,4.2],.035,st);mdRodProp(G,[s*1.8,1.2,5.7],[s*2.4,3.4,6.9],'#c79a2e')}
  mdSide(G,[[1.0,D+2],[.45,D+2],[.2,D+2.15],[.55,D+2.65],[.7,D+2.65]],3.2,wh,0,.04);mdWheel(G,.6,D+2.75,1.05,.2,-.5);mdSeat(G,.6,D+2,1.7,1,'#e9e2d2','#2a6f9e');mdAdd(G,mdBox(3,.42,.7,.08),cr,0,D+2.2,4);mdAdd(G,mdBox(3,.4,.16,.06),cr,0,D+2.55,4.3);mdSide(G,[[4.6,D+3.7],[4.5,D+3.8],[1.7,D+3.8],[1.5,D+3.72]],3.5,wh,0,.03);mdAdd(G,mdSph(.24,20,14),wh,0,D+4.0,3);mdBar(G,[.8,D+3.8,3.4],[.8,D+5.2,3.7],.012,wh,5);
  mdAdd(G,mdBox(2.6,.42,.6,.08),cr,0,D+.22,5.0);mdAdd(G,mdBox(1.0,.05,.6,.02),tk,0,D+.6,4.2)},
chalutier(G){const h=mdHull({L:20,W:6.2,H:2.5,rise:1.3,dr:1.5,st:.86,full:.42,bp:2.2,kf:.72,fl:.34,rp:2.4}),wh=mdMat('#e4e2d6',30),ru=mdMat('#8a4a28',10),gn=mdMat('#1f4f63',30),bk=MDBK(),st=mdMat('#9aa3a6',40),ye=mdMat('#d99a24',30),gl=mdMat('#0d1b22',100),dk=mdGrip('#6b5a4a');
  mdHullMesh(G,h,[[0,1,'#1f4f63']],'#c9c3b2',25);{const m=G.children[0].material;m.map=mdTex(1024,256,(g,W,H)=>{const R=mdRnd(8);g.fillStyle='#1f4f63';g.fillRect(0,0,W,H);g.fillStyle='#7a2a20';g.fillRect(0,H*.6,W,H*.4);g.fillStyle='#e4e2d6';g.fillRect(0,H*.57,W,7);g.fillRect(0,0,W,16);for(let i=0;i<260;i++){const x=R()*W,y=R()*H*.55,l=14+R()*80,w=1+R()*5,a=g.createLinearGradient(0,y,0,y+l);a.addColorStop(0,'rgba(146,78,38,.75)');a.addColorStop(1,'rgba(146,78,38,0)');g.fillStyle=a;g.fillRect(x,y,w,l)}for(let i=0;i<46;i++){g.fillStyle=`rgba(${110+R()*50|0},${60+R()*20|0},34,.55)`;g.beginPath();g.ellipse(R()*W,R()*H*.6,4+R()*16,3+R()*8,0,0,7);g.fill()}g.strokeStyle='#00000030';for(let i=1;i<12;i++){g.beginPath();g.moveTo(i*W/12,0);g.lineTo(i*W/12,H);g.stroke()}});m.map.wrapS=m.map.wrapT=THREE.ClampToEdgeWrapping}
  mdDeck(G,h,1.3,.01,.5,dk);mdDeck(G,h,t=>2.5+Math.max(0,t-.6)*1.0,.42,.975,dk);mdAdd(G,mdBox(h.at(.42,2)*2,1.25,.1),wh,0,1.9,h.z(.42));mdRail(G,h,.09,ru,0,.997,.02);mdBulwark(G,h,.01,1.3,mdMat('#1f4f63',20),.14);mdFence(G,h,.028,wh,.6,.985,.45,8);
  for(let i=0;i<5;i++)for(const s of[1,-1]){const z=7.5-i*3.2,t=h.t(z);mdAdd(G,new THREE.TorusGeometry(.42,.16,10,22),MDRB(),s*(h.at(t,1.7)+.14),1.6,z,0,1.57)}
  {const tx=new THREE.MeshLambertMaterial({map:mdTex(512,80,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#e4e2d6';g.font='700 62px sans-serif';g.textAlign='center';g.fillText('VIEUX-LOUP',W/2,62)}),transparent:true,polygonOffset:true,polygonOffsetFactor:-4});
    for(const s of[1,-1]){const z0=-4.2,z1=-6.8,N=8,p=[],uv=[],ix=[];for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N;for(const y of[2.35,2.75]){p.push(s*(h.at(h.t(z),y)+.03),y,z);uv.push(s>0?i/N:1-i/N,y>2.5?1:0)}if(i<N){const a=i*2;s>0?ix.push(a,a+2,a+1,a+1,a+2,a+3):ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mdAdd(G,g,tx)}}
  // timonerie
  mdSide(G,[[2.4,2.4],[2.4,5.0],[-1.9,5.0],[-2.0,2.4]],3.9,wh,0,.06);mdSide(G,[[1.6,5.0],[1.6,7.3],[-1.55,7.3],[-1.85,6.2],[-1.8,5.0]],3.1,wh,0,.06);mdSide(G,[[1.2,6.15],[1.2,6.95],[-1.55,6.95],[-1.72,6.15]],3.16,gl,0,.03);for(const z of[.4,-.5])mdSide(G,[[z,6.1],[z,7],[z-.12,7],[z-.12,6.1]],3.2,wh,0,.01);for(const x of[-.75,0,.75])mdSide(G,[[-1.6,7.0],[-1.8,6.1],[-1.87,6.1],[-1.67,7.0]],.1,wh,x,.01);
  mdSide(G,[[2,7.28],[2,7.42],[-2,7.42],[-2.1,7.3]],3.6,gn,0,.03);for(const s of[1,-1]){for(let i=0;i<3;i++){mdAdd(G,new THREE.TorusGeometry(.2,.04,8,24),st,s*1.96,3.9,-1+i*1.4,0,1.57);mdAdd(G,mdCyl(.19,.19,.03,24),gl,s*1.955,3.9,-1+i*1.4,0,0,1.57)}mdAdd(G,new THREE.TorusGeometry(.3,.08,10,26),mdMat('#d8521f',30),s*1.6,5.6,1.0,0,1.57)}
  for(const s of[1,-1]){mdBar(G,[s*1.85,5.05,2.3],[s*1.85,5.9,2.3],.025,wh);mdBar(G,[s*1.85,5.9,-1.8],[s*1.85,5.9,2.3],.025,wh);mdBar(G,[s*1.85,5.05,-1.8],[s*1.85,5.9,-1.8],.025,wh)}
  mdAdd(G,mdCyl(.4,.45,1.8,22),ru,1.0,5.9,2.0);mdAdd(G,mdCyl(.42,.42,.3,22),bk,1.0,6.8,2.0);mdBar(G,[0,7.4,.3],[0,11,.3],.09,ye,12);mdBar(G,[-1.1,9.4,.3],[1.1,9.4,.3],.05,ye);mdAdd(G,mdBox(1.6,.12,.16,.03),wh,0,8.2,-.1);for(const s of[1,-1]){mdBar(G,[0,10.9,.3],[s*2.6,2.9,-7.5],.012,bk,4);mdBar(G,[0,10.9,.3],[s*2.6,6.6,8.4],.012,bk,4);mdAdd(G,mdSph(.12),mdMat(s>0?'#2fa35a':'#d3222f',60,{emissive:s>0?0x0c4a20:0x5a0808}),s*1.7,7.6,-.8)}
  // portique, treuils, chalut
  for(const s of[1,-1]){mdBar(G,[s*2.5,1.3,8.2],[s*2.1,6.6,8.6],.13,ye,12);mdBar(G,[s*2.5,1.3,6.6],[s*2.1,6.6,8.6],.09,ye,12);const d=mdAdd(G,mdCyl(.26,.26,.12,20),st,s*1.3,6.3,8.7,1.57);mdSide(G,[[8.9,1.4],[9.3,1.4],[9.5,3.0],[9.1,3.0]],.12,ru,s*2.2,.03)}mdBar(G,[-2.2,6.6,8.6],[2.2,6.6,8.6],.13,ye,12);
  mdAdd(G,mdCyl(.62,.62,3,26),mdMat('#2c7a4b',8),0,2.3,6.7,0,0,1.57);for(let i=0;i<9;i++)mdAdd(G,new THREE.TorusGeometry(.64,.05,6,26),mdMat(i%2?'#246a40':'#37905a',6),-1.3+i*.32,2.3,6.7,0,1.57);for(const s of[1,-1]){mdAdd(G,mdCyl(1,1,.08,30),ru,s*1.6,2.3,6.7,0,0,1.57);mdAdd(G,mdBox(.2,1,.6,.03),ru,s*1.75,1.8,6.7)}for(let i=0;i<7;i++)mdAdd(G,mdSph(.13),mdMat('#e8892a',30),-1.2+i*.4,2.97,6.6);
  mdAdd(G,mdCyl(.4,.4,1.4,22),ru,0,1.85,3.9,0,0,1.57);for(const s of[1,-1])mdAdd(G,mdCyl(.6,.6,.08,26),st,s*.75,1.85,3.9,0,0,1.57);for(const[x,z,k]of[[-2,4.8,'#3a8fb0'],[-2,5.5,'#e4e2d6'],[2,4.9,'#d3222f'],[-1.95,5.1,'#3a8fb0']])mdAdd(G,mdBox(.8,.4,.55,.03),mdMat(k,15),x,1.52+(k=='#3a8fb0'&&z>5?.42:0),z);mdAdd(G,mdBox(1.8,.28,1.6,.04),st,0,1.42,5.2);
  // avant
  mdAdd(G,mdBox(1.1,.14,1.1,.04),gn,0,2.72,-4.6);mdAdd(G,mdCyl(.18,.2,1.1,18),ru,0,3.05,-8.35,0,0,1.57);for(const s of[1,-1]){mdAdd(G,mdCyl(.3,.3,.1,20),st,s*.55,3.05,-8.35,0,0,1.57);mdAdd(G,mdBox(.12,.5,.5,.03),gn,s*.3,2.95,-8.35);mdCleat(G,s*(h.w(.84)-.35),h.g(.84)+.12,h.z(.84),2.6)}mdTube(G,[[.3,2.75,-7.3],[.5,2.77,-7.0],[.2,2.79,-6.9],[-.05,2.77,-7.15],[.2,2.8,-7.35],[.45,2.82,-7.15]],.05,mdMat('#d9c27a',8),40)},
mega(G){const h=mdHull({L:32,W:7.4,H:3.1,rise:.9,dr:1.5,st:.9,full:.4,bp:2.1,kf:.66,fl:.36,rp:2.2}),wh=mdMat('#fbfcfb',110),gl=mdMat('#0a1216',120),st=MDST(),cr=mdMat('#e9e2d2',20),tk=mdTeak(),nv=mdMat('#12263f',110),D=3.35;
  mdHullMesh(G,h,[[0,.36,'#7a1d1a'],[.36,.385,'#c9a24a'],[.385,.93,'#12263f'],[.93,.95,'#c9a24a'],[.95,1,'#fbfcfb']],'#eef0ee',120);
  for(const s of[1,-1])for(let i=0;i<11;i++){const z=8-i*1.45,t=h.t(z),b=mdAdd(G,mdBox(.05,.34,.85,.1),gl,s*(h.at(t,1.75)+.01),1.75,z);b.rotation.y=-s*Math.atan2(h.at(h.t(z-.4),1.75)-h.at(h.t(z+.4),1.75),.8)*-1}
  mdDeck(G,h,t=>D-.35+Math.max(0,t-.5)*.8,.16,.975,tk);mdDeck(G,h,1.2,.004,.17,tk);mdAdd(G,mdBox(h.at(.165,2)*2,2,.1),wh,0,2.1,h.z(.165));mdRail(G,h,.09,wh,0,.997,.01);mdFence(G,h,.024,st,.42,.985,.55,18);mdAdd(G,mdBox(6,.12,1.6,.04),tk,0,.4,16.4);
  const tier=(z1,z0,y,H,w,rk)=>{mdSide(G,[[z1,y],[z1-.1,y+H],[z0+rk,y+H],[z0+.2,y+.35],[z0,y]],w,wh,0,.12);mdSide(G,[[z1-.7,y+.75],[z1-.75,y+H-.45],[z0+rk+.05,y+H-.45],[z0+rk*.42+.2,y+.75]],w+.06,gl,0,.05);for(let i=1;i<6;i++){const z=z1-.7-(z1-z0-rk-.7)*i/6;mdSide(G,[[z,y+.7],[z-.12,y+H-.4],[z-.22,y+H-.4],[z-.1,y+.7]],w+.1,wh,0,.01)}mdSide(G,[[z1+2,y+H-.08],[z1+1.9,y+H+.14],[z0+rk-.6,y+H+.16],[z0+rk-1.2,y+H-.05]],w+.7,wh,0,.07)};
  tier(9.4,-5.4,D-.1,2.35,5.8,2.6);tier(7.4,-2.3,D+2.35,2.2,5.0,2.4);tier(3.6,-.2,D+4.65,1.7,3.8,1.5);
  for(const s of[1,-1]){mdSide(G,[[3.6,D+6.3],[2.0,D+6.3],[1.4,D+8.2],[2.2,D+8.2]],.22,wh,s*1.3,.05);mdAdd(G,mdSph(.45,22,16),wh,s*.9,D+8.7,1.9);mdBar(G,[s*2.95,D,10.9],[s*2.95,D+2.25,11.1],.05,st);for(const[y,z0,z1,x]of[[D+2.4,7.6,9.2,3],[D+4.7,3.8,7.4,2.6]]){mdBar(G,[s*x,y+.7,z0],[s*x,y+.7,z1],.025,st);for(let i=0;i<4;i++)mdBar(G,[s*x,y,z0+(z1-z0)*i/3],[s*x,y+.7,z0+(z1-z0)*i/3],.02,st)}}
  mdAdd(G,mdBox(3,.16,.9,.05),wh,0,D+8.25,1.9);mdAdd(G,mdBox(1.6,.12,.16,.03),wh,0,D+9.2,1.7);mdBar(G,[0,D+8.3,1.9],[0,D+10.6,2.3],.05,wh);
  // héliport arrière
  mdAdd(G,mdCyl(2.5,2.5,.12,44),mdMat('#4a565c',15),0,D+2.62,10.2);mdAdd(G,new THREE.TorusGeometry(2.25,.05,6,44),mdMat('#f4f4ee',20),0,D+2.68,10.2,1.57);for(const x of[-.55,.55])mdAdd(G,mdBox(.22,.02,1.7,.004),mdMat('#f4f4ee',20),x,D+2.69,10.2);mdAdd(G,mdBox(1.1,.02,.22,.004),mdMat('#f4f4ee',20),0,D+2.69,10.2);for(const s of[1,-1])mdBar(G,[s*1.9,1.2,11.6],[s*1.9,D+2.6,11.3],.07,st);
  mdAdd(G,mdBox(4.4,.5,.9,.1),cr,0,1.5,14.2);mdAdd(G,mdBox(4.4,.45,.2,.07),cr,0,1.9,14.6);
  // plage avant : jacuzzi et bains de soleil
  mdAdd(G,mdCyl(1.0,1.05,.42,36),wh,0,D+.28,-7.1);mdAdd(G,new THREE.TorusGeometry(.92,.11,10,40),cr,0,D+.5,-7.1,1.57);mdAdd(G,mdCyl(.84,.84,.02,36),mdMat('#56c7d6',120,{emissive:0x0e4a55}),0,D+.44,-7.1);for(const s of[1,-1]){mdAdd(G,mdBox(.85,.2,2.0,.08),cr,s*1.85,D+.2,-7.0);mdAdd(G,mdBox(.85,.14,.5,.05),cr,s*1.85,D+.38,-6.2,.4)}
  mdAdd(G,mdCyl(.17,.2,.3,18),st,0,D+.45,-13);mdAdd(G,mdCyl(.24,.24,.07,18),st,0,D+.62,-13);mdTube(G,[[0,D+.5,-13.1],[0,D+.5,-13.9],[0,h.g(.98)+.06,-15]],.04,st,14);for(const s of[1,-1]){mdCleat(G,s*(h.w(.84)-.4),h.g(.84)+.1,h.z(.84),2.8);mdRodProp(G,[s*2.9,2.1,14.8],[s*3.7,4.6,16.6],'#c79a2e')}}
});
/* --- places : [x, y des pieds, z, rotation y] ; 0 = pilote --- */
const ENBS={
pedalo:[[-.31,.12,.42,0],[.31,.12,.42,0]],kayak:[[0,-.02,.42,0]],kayak2:[[0,.02,.42,0]],canot:[[0,-.12,1.12,0],[0,-.12,-1.38,0]],
chaloupe:[[0,.1,1.5,0],[.3,.1,.5,0],[-.35,.1,.5,0],[0,.1,-.85,Math.PI]],zodiac:[[0,.15,.72,0],[-.62,.15,1.3,-1.57],[.62,.15,1.3,1.57],[.5,.15,-.6,1.57]],jet:[[0,.34,.1,0],[0,.36,.62,0]],
bass:[[.62,.1,1.25,0],[-.62,.1,1.25,0],[0,.42,2.1,0],[-.45,.41,-1.6,0]],ponton:[[.8,.45,1.05,0],[-.85,.45,1.9,-1.57],[.85,.45,2.6,1.57],[-.85,.45,2.8,-1.57],[-.9,.45,-2.6,-1.57],[.5,.45,-2.2,0]],
hauturier:[[.4,1.1,-2.4,0],[-1.1,1.17,-2.6,0],[0,.62,3.1,0],[1.1,.6,2.6,1.57],[-1.1,.6,3.4,-1.57],[.9,.6,4.6,Math.PI]],
yacht:[[.55,3.8,1.45,0],[-1.3,1.6,-4.9,0],[1.3,1.6,-4.9,0],[.6,.7,6.7,Math.PI],[-.6,.7,6.7,Math.PI],[0,3.8,2.7,0]],
cata:[[.6,3.1,1.7,0],[-1,1.12,-2.2,0],[1,1.12,-2.2,0],[-.8,3.1,3.8,0],[0,1.1,4.9,0],[1.2,1.1,5.4,Math.PI]],
chalutier:[[0,2.72,-5.6,0],[-1.5,2.8,-6.6,0],[1.5,2.8,-6.6,0],[-2.1,1.3,6,1.57],[0,1.3,4.6,Math.PI],[2.1,1.3,6,-1.57]],
mega:[[1.4,3.38,-9.4,0],[-1.6,3.4,-9.6,0],[0,3.42,-9,0],[-1.85,3.32,-6.2,0],[1.85,3.32,-6.2,0],[0,1.2,14,Math.PI]]};
const boatSeats=id=>ENBS[id]||[[0,.4,0,0]];

/* --- fabrique : modèle fusionné une fois, cloné ensuite --- */
const enTpl={};
function enMake(key,build){
  if(!enTpl[key]){const G=new THREE.Group();build(G);const u=G.userData;if(u.paddle)u.paddle.name='paddle';if(u.motor)u.motor.name='motor';enTpl[key]=enBake(G)}
  const o=enTpl[key].clone(true),u=o.userData={wheels:[],front:[]};
  o.traverse(c=>{if(c.name==='wheel')u.wheels.push(c);else if(c.name==='front')u.front.push(c);else if(c.name)u[c.name]=c;if(c.isMesh&&c.material.emissive&&c.material===enLit())(u.lights||(u.lights=[])).push(c)});
  for(const w of u.wheels)w.userData={r:enRad[key]||.35};
  return o}
const enRad={velo:.36,ebike:.36,vtt:.3,moto:.35,moto2:.335,sxs:.36,pickup:.42};
const enBuild=Object.fromEntries(Object.keys(MDBOAT).map(k=>[k,MDBOAT[k]]));
for(const v of VEHICLES)MDBOAT[v.id]=ENVEH[v.id];
boatMesh=id=>enMake(id,MDBOAT[id]);
function vehicleMesh(id){const o=enMake(id,ENVEH[id]);Object.assign(o.userData,{id,seats:ENSEAT[id].map(s=>[...s]),roll:0,sus:0,pv:0});return o}
// steer -1..1 (positif = à droite, comme la touche D), speed en m/s ; la suspension bouge une caisse visuelle, pas la position
function vehTick(m,dt,speed,steer,t){const u=m.userData;if(!u.wheels)return;
  for(const w of u.wheels)w.rotation.x-=speed*dt/w.userData.r;
  u.sa=(u.sa||0)+((steer||0)-(u.sa||0))*Math.min(1,dt*8);const car=u.id==='sxs'||u.id==='pickup',lim=.5/(1+Math.abs(speed)*.06);
  for(const f of u.front)f.rotation.y=-u.sa*lim;if(u.steer)u.steer.rotation.y=car?-u.sa*2.2*lim/.5:-u.sa*lim*.9;
  if(u.crank&&(u.id==='velo'||u.id==='ebike'))u.crank.rotation.x-=Math.max(0,speed)*dt*.95;
}
{const th=thumb;thumb=(k,id)=>th(k==='veh'?'boat':k,id)}
