/* ============ CASINO ET VIE SAUVAGE ============ */
let lfG=null,lfT=0,lfHerds=[],lfFx=[],lfBulbs=null,lfNight=0,lfSignM=[],lfGlowM=[],lfTexG=null,lfTexL=null;
const lfR=(a,b)=>a+(b-a)*Math.random(),lfP=a=>a[Math.random()*a.length|0];
const lfMat=()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function lfAdd(geo,mat,par=lfG,sh=true){const m=new THREE.Mesh(geo,mat);m.castShadow=sh;m.receiveShadow=true;par.add(m);return m}
// volume lofté le long de z (ou y si up) : pts=[[pos,décalage,rayonX,rayonY,décalageX]...]
function lfLoft(pts,col,o={}){
  const n=o.n||10,p=[],ix=[],up=o.up;
  pts.forEach(([t,off,rx,ry,ox=0])=>{for(let j=0;j<n;j++){const a=j/n*6.2832,x=Math.cos(a)*rx+ox,y=Math.sin(a)*ry;up?p.push(x,t,y+off):p.push(x,y+off,t)}});
  const M=pts.length;for(let i=0;i<M-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}
  for(const e of[0,M-1]){const q=pts[e],c=p.length/3;up?p.push(q[4]||0,q[0],q[1]):p.push(q[4]||0,q[1],q[0]);for(let j=0;j<n;j++){const a=e*n+j,b=e*n+(j+1)%n;e?ix.push(c,b,a):ix.push(c,a,b)}}
  if(!up)for(let i=0;i<ix.length;i+=3){const k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
  // orientation vers l'extérieur quel que soit le sens des points
  g.computeVertexNormals();const N=g.attributes.normal;let s=0;for(let i=0;i<M;i++){const q=pts[i],k=i*n;s+=N.getX(k)*(p[k*3]-(q[4]||0))}if(s<0){for(let i=0;i<ix.length;i+=3){const k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}g.setIndex(ix);g.computeVertexNormals()}
  return{g,c:col,m:o.m}}
const lfBar=(a,b,r,c,r2=r,n=5)=>{const A=w_V(...a),B=w_V(...b),d=B.clone().sub(A),L=d.length();return{g:w_cyl(r2,r,L,n),c,m:new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(w_V(0,1,0),d.normalize()),w_V(1,1,1))}};
const lfGlowTex=()=>lfTexG||(lfTexG=w_canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));

/* ---- Casino du Vieux Quai : vapeur échoué, façade vers +z ---- */
function lfCasino(){
  const R='#8e1f2b',Cr='#f3e7cb',Gd='#d9a441',Wd='#7b5232',Gn='#1f4f4a',L=[],plank=(a,k=6)=>{const A=w_C(a);return(v,c)=>c.copy(A).multiplyScalar(.84+.26*w_hash(Math.floor(v.y*k+50),7)+.06*noise(v.x*5,v.y*30))};
  const box=(w,h,d,x,y,z,c,ry=0,rz=0,rx=0)=>L.push({g:w_box(w,h,d),c,m:w_M(x,y,z,rx,ry,rz)});
  // coque : contour de bateau extrudé, évasé vers le haut
  const half=(k,z)=>{const s=[];for(let i=0;i<=16;i++){const t=i/16*2-1;s.push([t*6.1*k,z*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),3.4)),.6)])}return s};
  {const p=[],ix=[],rows=[[-1.7,.93,2.5],[.1,.96,2.75],[.75,1,3]];for(const[y,k,z]of rows){for(const[x,q]of half(k,z))p.push(x,y,q);for(const[x,q]of half(k,z).reverse())p.push(x,y,-q)}const n=34;for(let r=0;r<2;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const h=g.toNonIndexed();h.computeVertexNormals();L.push({g:h,c:(v,c)=>c.set(v.y>.5?Cr:v.y<-.9?'#59402c':R)})}
  const deck=(k,z,y,h,c)=>{const s=half(k,z),sh=new THREE.Shape([...s,...s.slice().reverse().map(q=>[q[0],-q[1]])].map(q=>new THREE.Vector2(...q)));L.push({g:new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}),c,m:w_M(0,y,0,-Math.PI/2,0,0)})};
  deck(1.02,3.1,.7,.12,Wd);
  // rez-de-chaussée
  box(8.6,2.5,3.5,0,2.05,-.35,plank(Cr,5));box(8.8,.14,3.7,0,3.34,-.35,Gd);
  deck(.98,2.95,3.4,.13,Wd);
  // étage
  box(6.6,2.1,2.7,-.2,4.55,-.35,plank('#a92b36',5));box(6.9,.14,3,-.2,5.62,-.35,Gd);deck(.74,2.25,5.66,.12,Gn);
  // timonerie
  box(2,1.35,1.7,-2.1,6.45,-.35,plank(Cr,5));for(const q of[-1,1])box(.62,.62,.04,-2.1+q*.42,6.6,.52,'#27404a');L.push({g:new THREE.ConeGeometry(1.65,.8,4,1),c:R,m:w_M(-2.1,7.52,-.35,0,.785,0,1,1,.88)},{g:w_sph(.12,8,6),c:Gd,m:w_M(-2.1,7.95,-.35)});
  // cheminées couronnées
  for(const z of[.35,-1.05]){L.push({g:w_cyl(.25,.29,3.4,14),c:(v,c)=>c.set(v.y>1.2?Gd:'#23282b'),m:w_M(1.5,7.3,z)});for(let i=0;i<10;i++){const a=i*.628;L.push({g:new THREE.ConeGeometry(.09,.4,4),c:Gd,m:w_M(1.5+Math.cos(a)*.31,9.12,z+Math.sin(a)*.31,Math.sin(a)*.35,0,-Math.cos(a)*.35)})}L.push({g:w_cyl(.33,.26,.16,14),c:Gd,m:w_M(1.5,8.92,z)})}
  // poteaux, balustrades, arches ajourées
  const rail=(y,xs,z,len)=>{for(const x of xs){box(.1,2.45,.1,x,y+1.3,z,'#ffffff')}for(const[a,b]of len){box(b-a,.07,.08,(a+b)/2,y+.95,z,'#ffffff');box(b-a,.05,.05,(a+b)/2,y+.22,z,'#ffffff');for(let x=a+.12;x<b;x+=.24)box(.035,.72,.035,x,y+.58,z,'#ffffff')}
    for(let i=1;i<xs.length;i++){const a=xs[i-1],b=xs[i];for(const[u,s]of[[a,1],[b,-1]])L.push({g:new THREE.TorusGeometry(.34,.035,5,6,Math.PI/2),c:Gd,m:w_M(u+s*.34,y+2.16,z,0,0,s>0?Math.PI/2:0)})}};
  rail(.8,[-4.3,-2.9,-1.1,1.1,2.9,4.3],2.55,[[-4.3,-1.1],[1.1,4.3]]);
  for(const x of[-3.7,-1.85,0,1.85,3.7]){box(.09,1.1,.09,x,4.05,2.3,'#ffffff')}box(7.4,.08,.09,0,4.55,2.3,'#ffffff');for(let x=-3.6;x<3.7;x+=.23)box(.03,.8,.03,x,4.1,2.3,'#ffffff');
  // portes doubles, fenêtres
  box(2,2.25,.1,0,1.95,1.42,Gd);for(const q of[-1,1]){box(.86,2.05,.1,q*.45,1.88,1.47,Gn);box(.5,.8,.04,q*.45,2.25,1.53,'#f2c66b');L.push({g:w_sph(.055,8,6),c:Gd,m:w_M(q*.09,1.8,1.56)})}
  const wins=[];for(const x of[-3.5,-2.1,2.1,3.5]){box(1.02,1.42,.08,x,2.1,1.42,Gn);wins.push([.82,1.2,x,2.1,1.475])}for(const x of[-2.9,-1.1,.7,2.5]){box(.86,1.2,.08,x,4.6,1.02,Cr);wins.push([.66,1,x,4.6,1.075])}
  // roue à aubes à l'arrière
  {const wx=6.0;for(const z of[-1.15,1.15])L.push({g:new THREE.TorusGeometry(1.35,.07,6,20),c:R,m:w_M(wx,1.5,z)},{g:new THREE.TorusGeometry(.75,.05,5,16),c:R,m:w_M(wx,1.5,z)});for(let i=0;i<10;i++){const a=i*.628;box(.06,.42,2.5,wx+Math.cos(a)*1.25,1.5+Math.sin(a)*1.25,0,Wd,0,a+Math.PI/2);for(const z of[-1.15,1.15])L.push(lfBar([wx,1.5,z],[wx+Math.cos(a)*1.32,1.5+Math.sin(a)*1.32,z],.035,Cr))}L.push({g:w_cyl(.14,.14,2.7,10),c:'#23282b',m:w_M(wx,1.5,0,Math.PI/2,0,0)});for(const z of[-1.4,1.4])L.push(lfBar([4.6,.8,z],[wx,1.5,z],.09,Wd))}
  // escalier, tapis rouge, cordons
  for(let i=0;i<5;i++)box(2.5,.17,.36,0,.7-i*.17,3.2+i*.34,Wd);
  for(let i=0;i<5;i++)box(1.5,.03,.37,0,.8-i*.17,3.2+i*.34,'#b5182b');box(1.5,.03,1.75,0,.845,2.3,'#b5182b');
  // parvis séparé, posé sur le terrain
  const L0=L.slice();L.length=0;box(1.5,.04,3.4,0,.04,6.3,'#b5182b');for(const q of[-1,1])box(.07,.045,3.4,q*.71,.045,6.3,Gd);
  for(const q of[-1,1])for(const z of[5.1,6.4,7.7]){L.push({g:w_cyl(.03,.03,.95,8),c:Gd,m:w_M(q*1.05,.48,z)},{g:w_cyl(.15,.17,.05,12),c:Gd,m:w_M(q*1.05,.04,z)},{g:w_sph(.055,8,6),c:Gd,m:w_M(q*1.05,.98,z)});if(z<7)L.push({g:new THREE.TorusGeometry(.72,.028,5,10,2.2),c:'#7d1420',m:w_M(q*1.05,1.42,z+.65,0,Math.PI/2,-Math.PI/2-1.1)})}
  const mat=w_merge(L);L.length=0;L.push(...L0);
  // bouées, ancre, tonneaux
  for(const x of[-4.85,4.85])L.push({g:new THREE.TorusGeometry(.32,.09,8,18),c:(v,c)=>c.set(Math.abs(v.x)>Math.abs(v.y)?'#d3222f':'#ffffff'),m:w_M(x*.9,1.4,1.55)});
  for(const[x,z]of[[-3.6,3.7],[-4.3,3.95],[-3.95,4.35]])L.push({g:w_cyl(.27,.24,.75,12),c:(v,c)=>c.set(Math.abs(Math.abs(v.y)-.2)<.06||Math.abs(v.y)>.35?'#4a4038':'#96683f'),m:w_M(x,.36,z)});
  for(const q of[-1,1])box(.3,2.2,.3,q*3.4,-.5,3,'#6a5038',0,q*.12,-.25);
  return{geo:w_merge(L),wins,mat}}
function lfCasinoAt(g){
  const c=lfCasino(),grp=new THREE.Group();lfAdd(c.geo,lfMat(),grp);
  const wm=new THREE.MeshLambertMaterial({color:'#7fa3a8',emissive:'#ffb954',emissiveIntensity:0});wm.userData.k=1.15;lfSignM.push(wm);
  lfAdd(w_merge(c.wins.map(([w,h,x,y,z])=>({g:new THREE.PlaneGeometry(w,h),c:'#fff',m:w_M(x,y,z)}))),wm,grp,false);
  const tx=(t,sub)=>w_canvas(1024,300,x=>{x.fillStyle='#7d1420';x.fillRect(0,0,1024,300);x.strokeStyle='#e6b85a';x.lineWidth=14;x.strokeRect(26,26,972,248);x.textAlign='center';x.fillStyle='#ffe6a6';x.font='800 158px "Barlow Condensed",Arial Narrow,sans-serif';x.fillText(t,512,172);x.font='700 62px "Barlow Condensed",Arial Narrow,sans-serif';x.fillStyle='#ffffff';x.fillText(sub,512,240);
    for(const[X,s]of[[112,0],[912,1]]){x.fillStyle=s?'#ffffff':'#ffffff';x.save();x.translate(X,140);x.rotate(s?.14:-.14);x.fillRect(-40,-58,80,116);x.fillStyle=s?'#111':'#d3222f';x.beginPath();if(s){x.moveTo(0,-34);x.bezierCurveTo(46,4,22,30,4,12);x.lineTo(13,36);x.lineTo(-13,36);x.lineTo(-4,12);x.bezierCurveTo(-22,30,-46,4,0,-34)}else{x.moveTo(0,34);x.bezierCurveTo(-52,-4,-18,-46,0,-16);x.bezierCurveTo(18,-46,52,-4,0,34)}x.fill();x.restore()}});
  const sg=new THREE.MeshLambertMaterial({map:tx('CASINO','DU VIEUX QUAI'),emissive:'#ffffff',emissiveIntensity:.12});sg.emissiveMap=sg.map;sg.userData.k=.85;sg.userData.b=.12;lfSignM.push(sg);
  const S=lfAdd(w_box(4.7,1.38,.12),lfMat2('#6b1420'),grp);S.position.set(.2,6.55,1.95);const F=lfAdd(new THREE.PlaneGeometry(4.6,1.32),sg,grp,false);F.position.set(.2,6.55,2.02);
  for(const x of[-1.6,2]){const b=lfAdd(w_box(.09,.9,.09),lfMat2('#23282b'),grp);b.position.set(x,5.85,1.85)}
  // ampoules : cadre de l'enseigne, corniches, cheminées
  const B=[];for(let i=0;i<=16;i++)for(const q of[-1,1])B.push([.2-2.36+i*4.72/16,6.55+q*.72,2.05]);for(let i=1;i<5;i++)for(const q of[-1,1])B.push([.2+q*2.36,6.55-.72+i*.288,2.05]);
  for(let i=0;i<=24;i++)B.push([-4.2+i*.35,3.3,2.62]);for(let i=0;i<=18;i++)B.push([-3.5+i*.37,5.6,1.95]);for(const q of[-1,1])for(let i=0;i<8;i++)B.push([q*1.1,1+i*.31,2.63]);
  lfBulbs=new THREE.InstancedMesh(w_sph(.055,6,5),new THREE.MeshBasicMaterial({toneMapped:false}),B.length);B.forEach((b,i)=>{lfBulbs.setMatrixAt(i,w_M(...b));lfBulbs.setColorAt(i,w_C('#fff'))});lfBulbs.userData.n=B.length;lfBulbs.frustumCulled=false;grp.add(lfBulbs);
  const gl=(x,y,z,s,c,o)=>{const m=new THREE.SpriteMaterial({map:lfGlowTex(),color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});m.userData.o=o;lfGlowM.push(m);const p=new THREE.Sprite(m);p.position.set(x,y,z);p.scale.set(s*1.5,s,1);grp.add(p)};
  gl(.2,6.55,2.3,5.4,'#ff9b4a',.34);gl(0,2.3,3.4,4.6,'#ffb95e',.3);gl(0,3.2,4.2,8,'#ff8f3c',.13);
  // lueur au sol
  const gm=new THREE.MeshBasicMaterial({map:lfGlowTex(),color:'#ff9f4d',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});gm.userData.o=.38;lfGlowM.push(gm);const gp=new THREE.Mesh(new THREE.PlaneGeometry(15,11).rotateX(-Math.PI/2),gm);gp.position.set(0,.09,5.6);grp.add(gp);
  grp.userData.mat=c.mat;g.add(grp);return grp}
function lfMat2(c){return new THREE.MeshLambertMaterial({color:c})}
let lfFallback=[];
function lfSolid(x,z,r=.4){return lfFallback.some(q=>Math.hypot(x-q[0],z-q[1])<r+q[2])}
function lfSite(){
  const d=W.docks[0],sideFree=(x,z)=>{for(const c of w_solid.values())for(const q of c)if(q[2]>1.05&&Math.hypot(q[0]-x,q[1]-z)<q[2]+7.5)return false;return true};let best=null,bq=1e9;
  for(let pass=0;pass<3&&!best;pass++)for(let i=0;i<3600;i++){const a=i*2.39996,r=13+Math.sqrt(i/3600)*(pass?85:52),x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r+4,h=ground(x,z);if(h<.55||h>15)continue;
    if(W.docks.some(q=>Math.hypot(q.x-x,q.z-z)<11||Math.hypot(q.ex-x,q.ez-z)<10)||Math.hypot(W.shopPos.x-x,W.shopPos.z-z)<13.5||W.markets.some(m=>Math.hypot(m.x-x,m.z-z)<12))continue;
    const ry=Math.atan2(d.x-x,d.z+3-z),c=Math.cos(ry),s=Math.sin(ry);let lo=h,hi=h,tr=0,ok=true;for(const[u,v]of[[-6,-3],[6,-3],[-6,3],[6,3],[0,8]]){const X=x+u*c+v*s,Z=z-u*s+v*c,q=ground(X,Z);if(q<.3)ok=false;if(v<8){lo=Math.min(lo,q);hi=Math.max(hi,q)}tr=Math.max(tr,trail(X,Z))}
    if([W.shopPos,...W.markets].some(m=>Math.hypot(m.x-x-9.5*s,m.z-z-9.5*c)<9))ok=false;
    if(!ok||hi-lo>(pass?2.6:1.5)||trail(x,z)>.15||tr>.7&&!pass)continue;if(pass<2&&!sideFree(x,z))continue;const q=(hi-lo)*8+Math.abs(r-23)*.7+Math.max(0,h-3)*1.5;if(q<bq){bq=q;best={x,z,ry,y:hi,lo}}}
  return best||{x:d.x+20,z:d.z+22,ry:-2.4,y:Math.max(.6,ground(d.x+20,d.z+22)),lo:0}}

// retire arbres et broussailles de l'emprise du casino et de son parvis
function lfClear(x,z,c,q){const inn=(X,Z)=>{const a=X-x,b=Z-z,u=a*c-b*q,v=a*q+b*c;return Math.abs(u)<9.5&&v>-6&&v<5.5||Math.abs(u)<7&&v>=5.5&&v<19},M=new THREE.Matrix4(),z0=new THREE.Matrix4().makeScale(0,0,0);
  for(const o of w_grp.children)if(o.isInstancedMesh){let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const e=M.elements;if(inn(e[12],e[14])){z0.setPosition(e[12],-60,e[14]);o.setMatrixAt(i,z0);ch=1}}if(ch)o.instanceMatrix.needsUpdate=true}
  for(const[k,l]of w_solid)w_solid.set(k,l.filter(t=>!inn(t[0],t[1])))}
/* ---- Modèles d'animaux (avant vers -z, pieds à y=0) ---- */
const lfGrad=(top,bot,y0,y1,n=.1)=>{const A=w_C(top),B=w_C(bot);return(v,c)=>c.lerpColors(B,A,w_ss(y0,y1,v.y)).multiplyScalar(1-n+2*n*noise(v.x*14+9,v.z*11+v.y*13+30))};
function lfQuad(o){ // quadrupède : parts [{geo,at,role,ph}]
  const H=o.H,l=o.len,r=o.r,yb=H-r*.95,col=lfGrad(o.top,o.bot,yb-r*.8,yb+r*.5),B=[],leg=[],nk=[];
  B.push(lfLoft([[l*.52,yb+r*.12,r*.12,r*.14],[l*.47,yb+r*.08,r*.55,r*.62],[l*.34,yb+r*.04,r*.86,r*.92],[l*.1,yb-r*.04,r*.92,r*.95],[-l*.14,yb+(o.hump||0)*.4,r*.9,r*1.02+(o.hump||0)*.4],[-l*.32,yb+(o.hump||0)*.75,r*.82,r+(o.hump||0)*.5],[-l*.45,yb+(o.hump||0)*.3+r*.1,r*.6,r*.78],[-l*.53,yb+r*.2,r*.3,r*.42]],col,{n:12}));
  B.push(lfLoft([[l*.5,yb+r*.4,.035*H,.035*H],[l*.5+(o.tail||.12)*.6,yb+r*.2,.045*H,.05*H],[l*.5+(o.tail||.12),yb-r*.1,.015*H,.02*H]],o.tailC||o.bot,{n:6}));
  const LH=yb,w=o.leg||.05*H;leg.push(lfLoft([[.1,0,w*2.1,w*2.5],[-LH*.22,0,w*1.5,w*1.8],[-LH*.5,-w*.2,w*.8,w*.9],[-LH*.54,-w*.2,w*.85,w*.95],[-LH*.86,.0,w*.55,w*.6],[-LH*.93,-w*.2,w*.75,w*.9],[-LH,-w*.4,w*.85,w*1.1]],(v,c)=>c.set(v.y<-LH*.93?'#241d17':v.y<-LH*.4?(o.legC||o.bot):o.top),{up:1,n:7}));
  // cou et tête : pivot à l'épaule
  const N=o.neck,hd=o.head,cN=lfGrad(o.neckC||o.top,o.bot,-.1,.35*H,.08),nx=N*Math.cos(o.na),ny=N*Math.sin(o.na);
  {const p=[],n=10;const ring=(cx,cy,cz,rx,ry,ang)=>{const q=[];for(let j=0;j<n;j++){const a=j/n*6.2832,u=Math.sin(a)*ry;q.push([Math.cos(a)*rx,cy+u*Math.cos(ang),cz+u*Math.sin(ang)])}return q};
    const an=o.na,rs=[ring(0,-ny*.12,nx*.12,r*.55,r*.72,an),ring(0,ny*.4,-nx*.4,r*.4,r*.52,an),ring(0,ny*.85,-nx*.85,r*.3,r*.36,an*.8),ring(0,ny+hd*.1,-nx-hd*.06,hd*.23,hd*.27,.1),ring(0,ny+hd*.08,-nx-hd*.32,hd*.23,hd*.26,-.15),ring(0,ny-hd*.06,-nx-hd*.62,hd*.15*(o.muz||1),hd*.18*(o.muz||1),-.3),ring(0,ny-hd*.17,-nx-hd*.92,hd*.14*(o.muz||1),hd*.16*(o.muz||1),-.3),ring(0,ny-hd*.2,-nx-hd*1.02,hd*.06,hd*.08,-.3)];
    const P=[],ix=[];rs.forEach(q=>q.forEach(v=>P.push(...v)));for(let i=0;i<rs.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}const e=P.length/3;P.push(0,ny-hd*.2,-nx-hd*1.04);for(let j=0;j<n;j++)ix.push((rs.length-1)*n+j,(rs.length-1)*n+(j+1)%n,e);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const mz=-nx-hd*.78;nk.push({g,c:(v,c)=>{cN(v,c);if(v.z<mz)c.lerp(w_tmp2.set(o.nose||'#2a211b'),.75)}});
    for(const s of[-1,1]){nk.push({g:w_sph(hd*.045,7,6),c:'#0c0a08',m:w_M(s*hd*.215,ny+hd*.13,-nx-hd*.36)});const ea=new THREE.ConeGeometry(hd*.11,hd*(o.ear||.42),6);ea.scale(1,1,.45);nk.push({g:ea,c:o.top,m:w_M(s*hd*.27,ny+hd*.38,-nx+hd*.02,.15,0,-s*(o.earA??.75))})}
    if(o.dewlap)nk.push(lfLoft([[ny*.62,-nx*.75,.03,.05],[ny*.4,-nx*.85,.035,.06],[ny*.18,-nx*.86,.012,.02]],o.bot,{up:1,n:6}));
    if(o.antler)o.antler(nk,ny+hd*.32,-nx-hd*.05,hd)}
  const w2=r*.56,lz=l*.33;return[{geo:w_merge(B),at:[0,0,0],role:'body'},{geo:w_merge(nk),at:[0,yb+r*.25,-l*.42],role:'neck'},{geo:w_merge(leg),at:[[w2,yb,-lz],[-w2,yb,-lz],[w2,yb,lz],[-w2,yb,lz]],role:'leg'}]}
const LF_AN={
  orignal:()=>lfQuad({H:1.95,len:2.05,r:.45,top:'#7a5a40',bot:'#4d3a2c',legC:'#a89680',hump:.24,neck:.62,na:.5,head:.62,muz:1.45,dewlap:1,leg:.062,antler(L,y,z,h){for(const s of[-1,1]){const sh=new THREE.Shape([[0,0],[.18,-.05],[.42,.02],[.62,-.02],[.6,.12],[.78,.16],[.68,.26],[.84,.36],[.68,.42],[.74,.58],[.56,.5],[.48,.68],[.38,.5],[.22,.4],[.1,.14]].map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false});L.push({g,c:(v,c)=>c.set(v.x>.6?'#e6d3a8':'#b08d5a'),m:w_M(s*.08,y-.04,z,.35,s>0?0:Math.PI,.12)})}}}),
  chevreuil:()=>lfQuad({H:1.02,len:.98,r:.2,top:'#a4693a',bot:'#d8b78c',legC:'#a9764a',neck:.52,na:1.08,head:.3,tail:.2,tailC:'#f7f2e6',leg:.027,antler(L,y,z,h){for(const s of[-1,1]){const p=[[s*.05,y-.03,z],[s*.16,y+.14,z+.03],[s*.2,y+.28,z-.06],[s*.13,y+.36,z-.16]];for(let i=1;i<4;i++)L.push(lfBar(p[i-1],p[i],.014,'#cdb488',.01));L.push(lfBar(p[1],[s*.15,y+.27,z-.04],.01,'#cdb488',.004),lfBar(p[2],[s*.21,y+.42,z-.05],.01,'#cdb488',.004))}}}),
  caribou:()=>lfQuad({H:1.2,len:1.4,r:.29,top:'#7a6550',bot:'#d9cdb8',neckC:'#efe7d8',legC:'#5b4a3a',neck:.48,na:.42,head:.37,tail:.14,tailC:'#fff',leg:.036,antler(L,y,z,h){for(const s of[-1,1]){const p=[[s*.05,y-.03,z],[s*.2,y+.2,z+.22],[s*.33,y+.55,z+.26],[s*.28,y+.85,z+.05]];for(let i=1;i<4;i++)L.push(lfBar(p[i-1],p[i],.022,'#c7ad86',.017));for(const[a,b]of[[1,[s*.24,y+.24,z-.12]],[2,[s*.34,y+.72,z+.42]],[3,[s*.25,y+.98,z-.12]],[3,[s*.4,y+1,z+.06]],[0,[s*.05,y+.06,z-.24]]])L.push(lfBar(p[a],b,.016,'#c7ad86',.006))}}}),
  ours:()=>lfQuad({H:1.05,len:1.5,r:.4,top:'#1d1a19',bot:'#15120f',legC:'#171412',neck:.38,na:.3,head:.44,muz:1.05,nose:'#8b6a45',ear:.24,earA:.6,tail:.06,leg:.085,hump:.06})};
function lfBird(o){const s=o.s,B=[],W1=[];const col=(v,c)=>c.set(v.y<-.02*s?o.belly:o.back);
  B.push(lfLoft([[.42*s,.02*s,.015*s,.012*s],[.3*s,.01*s,.07*s,.03*s],[.18*s,0,.1*s,.09*s],[0,0,.125*s,.12*s],[-.17*s,.01*s,.09*s,.09*s],[-.24*s,.03*s,.045*s,.05*s]],col,{n:8}));
  if(o.neck){const n=o.neck*s;B.push(lfLoft([[-.18*s,.02*s,.05*s,.055*s],[-.24*s-n*.6,.06*s,.028*s,.03*s],[-.24*s-n,.07*s,.03*s,.03*s],[-.28*s-n,.08*s,.045*s,.045*s],[-.35*s-n,.07*s,.03*s,.03*s]],o.neckC||o.back,{n:7}));B.push({g:new THREE.ConeGeometry(.022*s,.1*s,6).rotateX(-Math.PI/2),c:o.beak,m:w_M(0,.065*s,-.4*s-n)})}
  else B.push({g:w_sph(.075*s,9,7),c:(v,c)=>c.set(o.face&&v.z<0?o.face:o.neckC||o.belly),m:w_M(0,.06*s,-.27*s)},{g:new THREE.ConeGeometry((o.bk||.02)*s,.12*s,6).rotateX(-Math.PI/2),c:o.beak,m:w_M(0,.05*s,-.38*s)});
  const sp=o.span*s,c0=o.back,c1=o.tip,p=[[0,-.12],[.35,-.17],[.7,-.1],[1,.06],[.85,.09],[.5,.1],[.2,.13],[0,.12]].map(q=>new THREE.Vector2(q[0]*sp,-q[1]*s)),g=new THREE.ShapeGeometry(new THREE.Shape(p)).rotateX(-Math.PI/2);W1.push({g,c:(v,c)=>c.set(v.x>.72*sp?c1:c0)});
  const R=w_merge(W1),Lg=R.clone().scale(-1,1,1);{const n=Lg.attributes.normal;for(let i=0;i<n.count;i++)n.setX(i,-n.getX(i))}
  return[{geo:w_merge(B),at:[0,0,0],role:'body'},{geo:R,at:[.07*s,.04*s,0],role:'wingR'},{geo:Lg,at:[-.07*s,.04*s,0],role:'wingL'}]}
function lfWader(o){const L=[],N=[],H=o.H,lg=H*.45;for(const s of[-1,1])L.push(lfBar([s*.05,0,0],[s*.05,lg*.5,.02],.012,o.leg),lfBar([s*.05,lg*.5,.02],[s*.05,lg+.05,0],.014,o.leg),{g:new THREE.ConeGeometry(.05,.13,3).rotateX(-Math.PI/2).scale(1,.15,1),c:o.leg,m:w_M(s*.05,.01,-.04)});
  L.push(lfLoft([[.4,lg+.05,.02,.02],[.24,lg+.12,.09,.09],[.02,lg+.18,.135,.15],[-.15,lg+.23,.08,.09],[-.2,lg+.27,.04,.045]],(v,c)=>c.set(v.z>.2?o.tail:o.body).multiplyScalar(.9+.2*noise(v.z*30,v.y*20)),{n:9}));
  const p=[[0,0,0],[0,H*.12,-.13],[0,H*.27,-.05],[0,H*.38,-.1]];for(let i=1;i<4;i++)N.push(lfBar(p[i-1],p[i],.042-.007*i,o.neck,.036-.007*i,7),{g:w_sph(.034-.005*i,7,6),c:o.neck,m:w_M(...p[i])});N.push({g:w_sph(.055,9,7),c:o.head,m:w_M(0,H*.385,-.13,0,0,0,.8,.85,1.25)});
  if(o.flam)N.push(lfBar([0,H*.38,-.18],[0,H*.35,-.25],.026,'#f7d9d2',.022),lfBar([0,H*.35,-.25],[0,H*.29,-.27],.022,'#1c1a1a',.006));else N.push(lfBar([0,H*.38,-.17],[0,H*.36,-.38],.018,o.beak,.004),lfBar([0,H*.41,-.1],[0,H*.4,.07],.012,'#22282c',.003));
  return[{geo:w_merge(L),at:[0,0,0],role:'body'},{geo:w_merge(N),at:[0,lg+.24,-.16],role:'peck'}]}
function lfPuffin(){const L=[];L.push(lfLoft([[.02,0,.05,.05],[.08,.0,.09,.085],[.17,0,.088,.08],[.25,-.01,.06,.06],[.29,-.015,.058,.06],[.34,-.02,.045,.05],[.37,-.02,.02,.02]],(v,c)=>c.set(v.y>.33?'#14181b':v.z<-.03?'#ffffff':v.y>.26&&v.y<.33&&v.z<.03?'#f1efe8':'#14181b'),{up:1,n:10}));L.push({g:new THREE.ConeGeometry(.034,.075,6).rotateX(-Math.PI/2).scale(.5,1.2,1),c:(v,c)=>c.set(v.z<-.005?'#e8542a':'#e2b13a'),m:w_M(0,.3,-.1)});for(const s of[-1,1])L.push({g:w_sph(.011,5,4),c:'#111',m:w_M(s*.045,.315,-.055)},{g:w_box(.05,.012,.08),c:'#ec6a2c',m:w_M(s*.04,.006,-.02)},{g:w_sph(.08,7,5),c:'#14181b',m:w_M(s*.085,.17,.02,.2,0,0,.28,1,.7)});return[{geo:w_merge(L),at:[0,0,0],role:'body'}]}
function lfWhale(bel){const a=bel?'#f1f4f3':'#4e6878',b=bel?'#dfe7e7':'#e6ecec',k=bel?1.5:1,L=[lfLoft([[1.02,0,.03,.05],[.8,0,.07,.1],[.45,0,.17,.2],[.05,0,.25,.27],[-.35,0,.24,.25],[-.62,.01,.19,.19],[-.78,bel?.05:-.01,bel?.16:.1,bel?.15:.09],[-.9,bel?.05:-.03,bel?.1:.055,bel?.1:.045],[-1.0,-.03,.03,.025]],(v,c)=>c.lerpColors(w_tmp2.set(b),w_tmp.set(a),w_ss(-.1,.03,v.y)),{n:12})];
  if(!bel)L.push({g:new THREE.ConeGeometry(.15,.3,4).scale(.25,1,1),c:a,m:w_M(0,.36,.1,.55,0,0)});for(const s of[-1,1]){L.push({g:w_sph(.2,8,5),c:a,m:w_M(s*.27,-.13,-.3,0,s*.6,-s*.45,1,.16,.5)},{g:w_sph(.22,8,5),c:a,m:w_M(s*.17,0,1.05,0,s*.45,0,1,.13,.45)},{g:w_sph(.017,6,5),c:'#10181c',m:w_M(s*.165,.02,-.66)})}
  const g=w_merge(L);g.scale(k,k,k);return[{geo:g,at:[0,0,0],role:'body'}]}
function lfTurtle(){const B=[],F=[];const sh=w_sph(.46,14,9);B.push({g:sh,c:(v,c)=>c.set(v.y<-.03?'#d9cf9a':noise(v.x*9+3,v.z*9+5)>.52?'#5a6b35':'#7c7f42'),m:w_M(0,0,0,0,0,0,.85,.4,1.1)},lfLoft([[-.44,.02,.08,.07],[-.6,.03,.075,.07],[-.74,.04,.1,.085],[-.86,.02,.07,.06],[-.92,0,.02,.02]],'#7f8a55',{n:8}));for(const s of[-1,1])B.push({g:w_sph(.018,5,4),c:'#111',m:w_M(s*.085,.06,-.78)});
  const f=w_sph(.3,9,6);F.push({g:f,c:'#7f8a55',m:w_M(.28,0,.08,0,-.5,0,1,.13,.4)});const R=w_merge(F),Lg=R.clone().scale(-1,1,1),n=Lg.attributes.normal;for(let i=0;i<n.count;i++)n.setX(i,-n.getX(i));return[{geo:w_merge(B),at:[0,0,0],role:'body'},{geo:R,at:[.3,-.02,-.28],role:'wingR'},{geo:Lg,at:[-.3,-.02,-.28],role:'wingL'}]}
function lfBeaver(){const L=[lfLoft([[.36,0,.06,.06],[.22,.01,.17,.14],[0,.03,.2,.17],[-.2,.03,.15,.14],[-.32,.06,.11,.11],[-.44,.05,.07,.07],[-.48,.04,.02,.02]],lfGrad('#6b4527','#4a2f1b',-.1,.15),{n:10}),{g:w_sph(.2,10,5),c:'#33291f',m:w_M(0,.0,.55,0,0,0,.62,.12,1.15)}];for(const s of[-1,1])L.push({g:w_sph(.035,6,5),c:'#3f2917',m:w_M(s*.085,.16,-.29)},{g:w_sph(.014,5,4),c:'#0b0908',m:w_M(s*.075,.095,-.4)});return[{geo:w_merge(L),at:[0,0,0],role:'body'}]}

/* ---- Troupeaux instanciés ---- */
function lfHerd(kind,parts,list,upd,sh=true){const n=list.length;if(!n)return;const P=parts.map(p=>{const at=Array.isArray(p.at[0])?p.at:[p.at],m=new THREE.InstancedMesh(p.geo,lfMat(),n*at.length);m.castShadow=sh;m.frustumCulled=false;lfG.add(m);return{...p,at,m}});const h={kind,P,list,upd};lfHerds.push(h);return h}
const lfM1=new THREE.Matrix4(),lfM2=new THREE.Matrix4(),lfQ=new THREE.Quaternion(),lfE=new THREE.Euler(),lfV=new THREE.Vector3(),lfS=new THREE.Vector3();
function lfPose(h){h.P.forEach(p=>{let k=0;h.list.forEach(a=>{const s=a.s||1;lfE.set(a.rx||0,a.h,a.rz||0,'YXZ');lfM1.compose(lfV.set(a.x,a.y,a.z),lfQ.setFromEuler(lfE),lfS.set(s,s,s));p.at.forEach((q,i)=>{let rx=0,ry=0,rz=0;if(p.role==='leg'){rx=Math.sin(a.ph+(i===0||i===3?0:Math.PI))*a.amp}else if(p.role==='neck'){rx=a.nk;ry=a.ny||0}else if(p.role==='peck'){rx=-(a.nk||0);ry=a.ny||0}else if(p.role==='wingR')rz=a.w;else if(p.role==='wingL')rz=-a.w;
    lfE.set(rx,ry,rz,'YXZ');lfM2.compose(lfV.set(...q),lfQ.setFromEuler(lfE),lfS.set(1,1,1));p.m.setMatrixAt(k++,lfM2.premultiply(lfM1))})});p.m.instanceMatrix.needsUpdate=true})}
const lfTurn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,t);
function lfGraze(o){return(a,dt,t,cam)=>{ // broute, marche, s'enfuit
  const dx=a.x-cam.x,dz=a.z-cam.z,d=Math.hypot(dx,dz);a.tm-=dt;
  if(d<o.fear&&a.st!=='flee'){a.st='flee';a.tm=lfR(3,5);a.th=Math.atan2(-dx,-dz)+lfR(-.4,.4)}
  else if(d<o.fear*1.7&&a.st!=='flee'){a.st='look';a.tm=1.5}
  else if(a.tm<=0){const r=Math.random();a.st=r<.62?'eat':r<.8?'look':'walk';a.tm=lfR(3,9);if(a.st==='walk'){a.tm=lfR(2,5);a.th=Math.hypot(a.x-a.hx,a.z-a.hz)>26?Math.atan2(a.x-a.hx,a.z-a.hz):lfR(-3,3)}}
  const v=a.st==='flee'?o.run:a.st==='walk'?o.walk:0;a.v=(a.v||0)+(v-(a.v||0))*Math.min(1,dt*3);
  if(a.v>.05){a.h=lfTurn(a.h,a.th,dt*(a.st==='flee'?4:1.5));const nx=a.x-Math.sin(a.h)*a.v*dt,nz=a.z-Math.cos(a.h)*a.v*dt;if(height(nx,nz)>.35&&!solid(nx,nz,.7)&&Math.hypot(nx,nz)<430&&Math.abs(ground(nx-Math.sin(a.h),nz-Math.cos(a.h))-ground(nx,nz))<1){a.x=nx;a.z=nz}else{a.th=a.h+lfP([-1.3,1.3,2.4]);a.h=lfTurn(a.h,a.th,dt*5)}}
  a.ph+=a.v*dt*(o.stride||3.2);a.amp=Math.min(.6,a.v*.28);const g=ground(a.x,a.z);a.y=g+(a.st==='flee'?Math.abs(Math.sin(a.ph))*.12*a.v/o.run:0);const l=.6,sx=Math.sin(a.h),cz=Math.cos(a.h);a.rx=lfTurn(a.rx||0,Math.atan2(ground(a.x-sx*l,a.z-cz*l)-ground(a.x+sx*l,a.z+cz*l),2*l),dt*5);
  const tn=a.st==='eat'?-o.down+Math.sin(t*2.4+a.k)*.06:a.st==='look'?.12:0;a.nk=(a.nk||0)+(tn-(a.nk||0))*Math.min(1,dt*2.2);a.ny=(a.ny||0)+((a.st==='look'?Math.max(-.9,Math.min(.9,Math.atan2(Math.sin(Math.atan2(dx,dz)-a.h),Math.cos(Math.atan2(dx,dz)-a.h)))):0)-(a.ny||0))*Math.min(1,dt*2)}}
function lfLand(n,rmin,rmax,gap=0){const o=[],d=W.docks[0];for(let i=0;i<4000&&o.length<n;i++){const a=lfR(0,6.283),r=lfR(rmin,rmax),x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r,h=height(x,z);if(h<.6||h>16||Math.hypot(x,z)>400||solid(x,z,1.5)||trail(x,z)>.3||W.casinoPos&&Math.hypot(x-W.casinoPos.x,z-W.casinoPos.z)<14||W.docks.some(q=>Math.hypot(q.x-x,q.z-z)<12)||Math.abs(ground(x+2,z)-ground(x-2,z))>1.8||o.some(q=>Math.hypot(q.x-x,q.z-z)<gap))continue;o.push({x,z})}return o}
function lfShore(n,lo=-.32,hi=-.05){const o=[];for(let i=0;i<9000&&o.length<n;i++){const d=lfP(W.docks),a=lfR(0,6.283),r=lfR(11,75),x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r,h=height(x,z);if(h<lo||h>hi||solid(x,z,.6)||W.docks.some(q=>Math.hypot(q.ex-x,q.ez-z)<8)||o.some(q=>Math.hypot(q.x-x,q.z-z)<2.2))continue;o.push({x,z,h})}return o}
function lfWaterPt(dmin,rmin,rmax,c=W.docks[0]){for(let i=0;i<900;i++){const a=lfR(0,6.283),r=lfR(rmin,rmax),x=c.ex+Math.cos(a)*r,z=c.ez+Math.sin(a)*r;if(Math.hypot(x,z)<340&&height(x,z)<-dmin)return{x,z}}return null}
const lfAnimal=(q,o={})=>({x:q.x,z:q.z,y:ground(q.x,q.z),hx:q.x,hz:q.z,h:lfR(0,6.28),th:0,ph:lfR(0,6),amp:0,st:'eat',tm:lfR(1,6),nk:-.8,k:lfR(0,9),s:lfR(.92,1.08),...o});

/* ---- Construction par lieu ---- */
function lifeBuild(){
  if(lfG){W.scene.remove(lfG);lfG.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map!==lfTexG&&o.material.map!==lfTexL)o.material.map.dispose();o.material.dispose()}})}
  lfG=new THREE.Group();W.scene.add(lfG);lfHerds=[];lfFx=[];lfSignM=[];lfGlowM=[];lfBulbs=null;lfFallback=[];
  const bi=PLACES[W.place].biome,d0=W.docks[0];
  /* casino */
  {const s=lfSite(),g=lfCasinoAt(lfG);g.position.set(s.x,s.y+.02,s.z);g.rotation.y=s.ry;g.updateMatrixWorld(true);const c=Math.cos(s.ry),q=Math.sin(s.ry),at=(u,v)=>[s.x+u*c+v*q,s.z-u*q+v*c],p=at(0,6.4);W.casinoPos=w_V(p[0],ground(p[0],p[1]),p[1]);W.casinoRot=s.ry;
    lfClear(s.x,s.z,c,q,s);
    {const B=(...k)=>w_addBox(s.x,s.z,c,q,...k);B(-5.3,-2.5,5.3,1.44);B(-6,-1.6,-5.2,1.6);B(5.2,-1.45,7.45,1.45); // murs, étrave, roue à aubes
      B(-5.3,1.4,-4.22,2.62);B(4.22,1.4,5.3,2.62);B(-5,2.5,-1.24,3.06);B(1.24,2.5,5,3.06);B(-4.5,3.3,-3.4,4.6);B(-5.4,1.4,5.4,3.2,1);B(-1.3,3,1.3,5.4,1)}
    W.casinoF={x:s.x,z:s.z,y:s.y+.02,c,q}
    // tapis et cordons suivent le terrain, marches prolongées jusqu'au sol
    {const gy=v=>{const[x,z]=at(0,v);return ground(x,z)-s.y},a=gy(4.75),b=gy(8),m=lfAdd(g.userData.mat,lfMat(),g),pc=Math.atan2(a-b,3.25);m.rotation.x=pc;m.position.set(0,(a+b)/2+.03+6.375*Math.sin(pc),6.375-6.375*Math.cos(pc));
      const n=Math.max(0,Math.ceil((-.06-gy(5))/.17)),X=[];for(let i=0;i<Math.min(n,12);i++)X.push({g:w_box(2.5,.17,.36),c:'#7b5232',m:w_M(0,-.15-i*.17,4.9+i*.12)},{g:w_box(1.5,.03,.37),c:'#b5182b',m:w_M(0,-.05-i*.17,4.9+i*.12)});for(let i=0;i<5;i++)X.push({g:w_box(2.4,1.6,.34),c:'#5d3f27',m:w_M(0,-.12-i*.17,3.2+i*.34)});lfAdd(w_merge(X),lfMat(),g)}}
  /* mammifères */
  const forest=['foret','automne','boreal','fjord','cote','marais'].includes(bi);
  if(forest){
    const mo=lfLand(bi==='cote'?1:2,55,170,14);lfHerd('orignal',LF_AN.orignal(),mo.map(q=>lfAnimal(q)),lfGraze({fear:15,run:7,walk:.9,down:.72,stride:2}));
    const c=lfLand(2,38,120,30),de=[];for(const q of c)for(let i=0;i<3;i++){const x=q.x+lfR(-7,7),z=q.z+lfR(-7,7);if(height(x,z)>.5&&!solid(x,z,1))de.push({x,z})}lfHerd('chevreuil',LF_AN.chevreuil(),de.map(q=>lfAnimal(q,{s:lfR(.8,1.08)})),lfGraze({fear:19,run:9.5,walk:.8,down:1.25,stride:3.4}));
    lfHerd('ours',LF_AN.ours(),lfLand(1,120,230).map(q=>lfAnimal(q)),lfGraze({fear:26,run:7.5,walk:.8,down:.55,stride:3}));
    if(bi!=='cote'&&bi!=='fjord'){const w=lfShore(2,-1.6,-.5);lfHerd('castor',lfBeaver(),w.map(q=>({x:q.x,z:q.z,y:0,h:lfR(0,6),k:lfR(0,9),ph:0,amp:0,s:1})),lfSwim({v:.75,dep:.35,y:-.03,wake:.35}),false)}
    lfHerd('heron',lfWader({H:1.15,leg:'#6b6a4d',body:'#8197a5',tail:'#3e4c57',neck:'#b9c4c9',head:'#f2f2ee',beak:'#d9a03a'}),lfShore(bi==='marais'?8:4).map(q=>({x:q.x,z:q.z,y:q.h,h:lfR(0,6),k:lfR(0,9)})),lfStand)}
  if(bi==='toundra'){const c=lfLand(2,35,130,40),L=[];for(const q of c)for(let i=0;i<6;i++){const x=q.x+lfR(-13,13),z=q.z+lfR(-13,13);if(height(x,z)>.5&&!solid(x,z,1))L.push({x,z})}lfHerd('caribou',LF_AN.caribou(),L.map(q=>lfAnimal(q,{s:lfR(.82,1.1)})),lfGraze({fear:17,run:8.5,walk:.9,down:.75,stride:3}))}
  if(bi==='toundra'||bi==='cote')lfHerd('macareux',lfPuffin(),lfShore(12,.35,1.4).map(q=>({x:q.x,z:q.z,y:ground(q.x,q.z),h:lfR(0,6),k:lfR(0,9),s:1.25})),lfStand);
  if(bi==='tropique'){
    const f=[],b=lfShore(2);for(const q of b)for(let i=0;i<12;i++){const x=q.x+lfR(-6,6),z=q.z+lfR(-6,6),h=height(x,z);if(h<.15&&h>-.45&&!solid(x,z,.4))f.push({x,z,h})}lfHerd('flamant',lfWader({H:1.35,leg:'#e88a94',body:'#f58a94',tail:'#e2606f',neck:'#f79ea4',head:'#f79ea4',flam:1}),f.map(q=>({x:q.x,z:q.z,y:q.h,h:lfR(0,6),k:lfR(0,9),s:lfR(.9,1.1)})),lfStand);
    const w=[];for(let i=0;i<5;i++){const p=lfWaterPt(1,8,70);p&&w.push(p)}lfHerd('tortue',lfTurtle(),w.map(q=>({...q,y:0,h:lfR(0,6),k:lfR(0,9),s:lfR(.8,1.25)})),lfSwim({v:.55,dep:.9,y:-.1,flap:1.7}),false)}
  if(['fjord','cote','tropique'].includes(bi)){const bel=bi!=='tropique',p=lfWaterPt(bel?9:7,45,150);if(p){const pod=[];for(let i=0;i<4;i++)pod.push({ox:lfR(-5,5),oz:i*3.4,x:p.x,z:p.z,y:-2,h:0,k:i*1.1,s:lfR(.9,1.15)});const ld={x:p.x,z:p.z,h:lfR(0,6)};
    lfHerd('cetace',lfWhale(bel),pod,(a,dt,t,cam,i)=>{if(!i){const nx=ld.x-Math.sin(ld.h)*14,nz=ld.z-Math.cos(ld.h)*14;ld.h+=(height(nx,nz)>-6||Math.hypot(nx,nz)>320?1.1:Math.sin(t*.13)*.12)*dt;const v=bel?2.1:4.2;ld.x-=Math.sin(ld.h)*v*dt;ld.z-=Math.cos(ld.h)*v*dt}
      const c=Math.cos(ld.h),s=Math.sin(ld.h),X=ld.x+a.ox*c+a.oz*s,Z=ld.z-a.ox*s+a.oz*c;a.x=X;a.z=Z;a.h=ld.h;const T=bel?5.2:3.6,u=((t+a.k*1.4)%T)/T,am=bel?.75:1.7,q=Math.sin(u*Math.PI*2);a.y=(bel?-.42:-.35)+am*q*(q>0?bel?.55:.8:1.3);a.rx=Math.cos(u*Math.PI*2)*(bel?.28:.75);if(q>0&&!a.up){a.up=1;const D=Math.hypot(X-cam.x,Z-cam.z);if(D<130)splash(X,Z,bel?.5:1.2)}if(q<0&&a.up){a.up=0;if(Math.hypot(X-cam.x,Z-cam.z)<130)splash(X,Z,bel?.4:1.4)}},false)}}
  /*XL:faune*/{const X=self.w_XL&&w_XL[W.place];if(X&&X.faune)X.faune(bi)}
  /* oiseaux */
  const goose={s:1.35,span:.62,back:'#7a6a58',belly:'#d9d0c0',neck:.26,neckC:'#1a1a1a',beak:'#1a1a1a',tip:'#4a3f35'},gull={s:.95,span:.72,back:'#dfe5e8',belly:'#ffffff',beak:'#e2a42f',tip:'#2b3136'};
  if(/*XL:outardes*/bi!=='tropique'&&!(self.w_XL&&w_XL[W.place]&&w_XL[W.place].sansHuard)){const n=bi==='cote'?9:13,L=[];for(let i=0;i<n;i++)L.push({i,k:lfR(0,6)});const f={x:-420,z:-120,h:-1.4,y:lfR(48,70)};lfHerd('outarde',lfBird(goose),L.map(q=>({...q,x:0,y:0,z:0,h:0})),(a,dt,t,cam,i)=>{if(!i){f.x-=Math.sin(f.h)*13*dt;f.z-=Math.cos(f.h)*13*dt;if(Math.hypot(f.x-cam.x,f.z-cam.z)>520){const q=lfR(0,6.283);f.x=cam.x+Math.cos(q)*480;f.z=cam.z+Math.sin(q)*480;f.h=Math.atan2(f.x-cam.x-lfR(-120,120),f.z-cam.z-lfR(-120,120))}}
    const r=Math.ceil(a.i/2),s=a.i%2?1:-1,ox=s*r*1.9,oz=r*2.1,c=Math.cos(f.h),q=Math.sin(f.h);a.x=f.x+ox*c+oz*q;a.z=f.z-ox*q+oz*c;a.y=f.y+Math.sin(t*.7+a.k)*.6;a.h=f.h;a.w=Math.sin(t*7+a.k)*.55+.1},false)}
  {const n=['cote','fjord','tropique'].includes(bi)?14:4,L=[];for(let i=0;i<n;i++){const d=i<n/2?d0:lfP(W.docks);L.push({cx:d.ex+lfR(-28,28),cz:d.ez+lfR(-28,28),R:lfR(9,30),H:lfR(7,19),k:lfR(0,50),d:lfP([-1,1]),sp:lfR(4.5,7)})}lfHerd('mouette',lfBird(gull),L.map(q=>({...q,x:0,y:0,z:0,h:0})),(a,dt,t)=>{const u=(t+a.k)*a.sp/a.R*a.d;a.x=a.cx+Math.cos(u)*a.R;a.z=a.cz+Math.sin(u)*a.R*.8;a.y=a.H+Math.sin(t*.35+a.k)*2.2;a.h=a.d>0?-u+Math.PI:-u;a.rz=a.d*.32;const g=Math.sin(t*.45+a.k*2)>.1;a.w=g?.16+Math.sin(t*1.3)*.05:Math.sin(t*8+a.k)*.5+.1},false)}
  /* embarcations au loin */
  {const row=[],h=[[-2.1,.42,.05,.02],[-1.8,.3,.35,.3],[-1,.22,.62,.34],[0,.2,.7,.35],[1.1,.22,.64,.34],[1.9,.27,.5,.3],[2,.28,.05,.2]];row.push(lfLoft(h,(v,c)=>c.set(v.y>.3?'#efe6d2':'#2f6f7a'),{n:10}),{g:w_box(1.1,.06,.3),c:'#8a6239',m:w_M(0,.5,.3)},lfLoft([[.5,.3,.2,.16],[.9,.32,.22,.15],[1.2,.32,.1,.09]],'#c8442f',{up:1,n:8}),{g:w_sph(.13,9,7),c:'#e0ab85',m:w_M(0,1.36,.3)},{g:w_cyl(.22,.22,.03,12),c:'#d9c07a',m:w_M(0,1.44,.3)},{g:w_cyl(.12,.13,.12,10),c:'#d9c07a',m:w_M(0,1.5,.3)},lfBar([.1,1,.25],[.75,1.7,-1.9],.016,'#3a2a1a',.006));
    const sl=[lfLoft([[-3.3,.85,.05,.04],[-2.6,.55,.5,.5],[-1.2,.45,.95,.6],[.6,.42,1.05,.6],[2.2,.5,.85,.52],[2.9,.6,.6,.4],[3,.62,.05,.2]],(v,c)=>c.set(v.y>.72?'#b98a57':v.y<.12?'#a3202c':'#ffffff'),{n:12}),{g:w_box(1.3,.45,1.9),c:'#f4f6f5',m:w_M(0,1.05,.2)},lfBar([0,.9,-.5],[0,8.4,-.4],.06,'#d9dee0',.035),lfBar([0,1.7,-.45],[0,1.65,2.6],.045,'#d9dee0')];
    const tri=(a,b,c,k)=>{const g=new THREE.BufferGeometry(),p=[],N=6,A=w_V(...a),B=w_V(...b),C=w_V(...c);const P=(i,j)=>{const u=i/N,v=j/N,q=A.clone().multiplyScalar(1-u-v).addScaledVector(B,u).addScaledVector(C,v);q.x+=k*27*u*v*(1-u-v)+k*.7*Math.min(u,v)*0;return[q.x,q.y,q.z]};for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){p.push(...P(i,j),...P(i+1,j),...P(i,j+1));if(j<N-i-1)p.push(...P(i+1,j),...P(i+1,j+1),...P(i,j+1))}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
    sl.push({g:tri([0,1.85,-.4],[0,1.85,2.5],[0,8.2,-.38],.5),c:'#fbf7ec'},{g:tri([0,1.1,-3.1],[0,1.5,-.75],[0,7.3,-.45],.45),c:lfP(['#d3222f','#1f6f8a','#e2a42f'])});
    const mk=(kind,geo,n,o)=>{const L=[];for(let i=0;i<n;i++){const p=lfWaterPt(o.dep*1.6,70,230);p&&L.push({...p,y:0,h:lfR(0,6),k:lfR(0,9),s:o.s||1})}lfHerd(kind,[{geo:w_merge(geo),at:[0,0,0],role:'body'}],L,lfSwim(o),false)};
    if(bi!=='toundra')mk('barque',row,2,{v:.35,dep:1.4,y:0,roll:.05,away:28});if(PLACES[W.place].big)mk('voilier',sl,3,{v:2.6,dep:3.5,y:-.1,roll:.13,away:40,wake:1.4,s:1.35})}
  /* insectes */
  if(bi!=='toundra'){const w=[],mk=(pts)=>new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)))).rotateX(-Math.PI/2),cs=['#f08a24','#f3d13a','#5aa7e0','#ffffff'].map(w_C);
    const bf=mk([[0,.02],[.045,.05],[.06,.02],[.035,0],[.045,-.03],[.015,-.045],[0,-.01]]),im=new THREE.InstancedMesh(bf,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),44),L=[];for(let i=0;i<22;i++){L.push({x:1e4,z:0,y:0,k:lfR(0,99)});for(const q of[0,1])im.setColorAt(i*2+q,cs[i%4])}im.frustumCulled=false;lfG.add(im);
    lfFx.push((dt,t,c)=>{im.visible=lfNight<.5;if(!im.visible)return;L.forEach((a,i)=>{if(Math.hypot(a.x-c.x,a.z-c.z)>26){const r=lfR(3,22),q=lfR(0,6.28);a.x=c.x+Math.cos(q)*r;a.z=c.z+Math.sin(q)*r;a.v=height(a.x,a.z)>.1}a.h=(a.h||0)+Math.sin(t*1.7+a.k)*dt*3;a.x-=Math.sin(a.h)*dt*.9;a.z-=Math.cos(a.h)*dt*.9;const y=Math.max(.1,ground(a.x,a.z))+.7+Math.sin(t*2.3+a.k)*.35,f=Math.sin(t*17+a.k)*1.05;for(const q of[0,1]){lfM1.compose(lfV.set(a.x,a.v?y:-50,a.z),lfQ.setFromEuler(lfE.set(0,a.h,0,'YXZ')),lfS.set(q?-1.5:1.5,1.5,1.5));lfM2.makeRotationZ(f);im.setMatrixAt(i*2+q,lfM1.multiply(lfM2))}});im.instanceMatrix.needsUpdate=true});
    if(bi!=='tropique'){const dg=w_merge([lfLoft([[-.05,0,.008,.008],[-.02,0,.009,.009],[.0,0,.005,.005],[.075,0,.003,.003]],'#1f8fb0',{n:5}),{g:w_box(.15,.001,.016),c:'#dff3f7',m:w_M(0,.008,-.022)},{g:w_box(.14,.001,.016),c:'#dff3f7',m:w_M(0,.008,-.002)}]),dm=new THREE.InstancedMesh(dg,lfMat(),12),D=[];for(let i=0;i<12;i++)D.push({x:1e4,z:0,k:lfR(0,99)});dm.frustumCulled=false;lfG.add(dm);
      lfFx.push((dt,t,c)=>{dm.visible=lfNight<.4;if(!dm.visible)return;D.forEach((a,i)=>{if(Math.hypot(a.x-c.x,a.z-c.z)>20){const q=lfR(0,6.28),r=lfR(3,16);a.x=c.x+Math.cos(q)*r;a.z=c.z+Math.sin(q)*r;a.ok=height(a.x,a.z)<.2}a.t=(a.t||0)-dt;if(a.t<0){a.t=lfR(.5,2.2);a.h=lfR(0,6.28);a.v=Math.random()<.4?0:lfR(1.5,4)}a.x-=Math.sin(a.h)*a.v*dt;a.z-=Math.cos(a.h)*a.v*dt;lfM1.compose(lfV.set(a.x,a.ok?.65+Math.sin(t*2+a.k)*.25:-50,a.z),lfQ.setFromEuler(lfE.set(0,a.h,0)),lfS.set(1.7,1.7,1.7));dm.setMatrixAt(i,lfM1)});dm.instanceMatrix.needsUpdate=true})}
    // lucioles
    const N=90,p=new Float32Array(N*3),k=new Float32Array(N),g=new THREE.BufferGeometry();for(let i=0;i<N;i++){p.set([lfR(-26,26),lfR(.4,2.6),lfR(-26,26)],i*3);k[i]=lfR(0,99)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},o:{value:0},c:{value:new THREE.Vector3()},gy:{value:0}},vertexShader:'attribute float k;uniform float t,gy;uniform vec3 c;varying float a;void main(){vec3 p=position;p.x+=sin(t*.5+k)*1.6;p.z+=cos(t*.43+k*1.7)*1.6;p.y+=sin(t*.8+k*2.)*.3;p.xz=mod(p.xz-c.xz+26.,52.)-26.+c.xz;p.y+=gy;a=pow(max(0.,sin(t*1.6+k*3.)),6.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,130./-v.z);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.78,1.,.32,1.)*(pow(max(0.,1.-d),2.5)*a*o*1.6);}'});
    const q=new THREE.Points(g,m);q.frustumCulled=false;lfG.add(q);lfFx.push((dt,t,c,h)=>{q.visible=lfNight>.3;m.uniforms.t.value=t;m.uniforms.o.value=lfNight;m.uniforms.c.value.copy(c);m.uniforms.gy.value+=((Math.max(.1,ground(c.x,c.z)))-m.uniforms.gy.value)*Math.min(1,dt)})}
  lfFire();if(bi==='automne')lfLeaves()}
function lfSwim(o){return(a,dt,t,cam)=>{ // nage ou navigation en eau assez profonde
  const L=o.dep>2?14:5,nx=a.x-Math.sin(a.h)*L,nz=a.z-Math.cos(a.h)*L,near=Math.hypot(nx-cam.x,nz-cam.z)<(o.away||5),dk=W.docks.some(d=>Math.hypot(d.ex-nx,d.ez-nz)<(o.away?20:5)),bad=height(nx,nz)>-o.dep||Math.hypot(nx,nz)>335||near||dk;a.tu=bad?(a.tu||lfP([-1,1])):0;a.h+=(bad?a.tu*.9:Math.sin(t*.17+a.k)*.1)*dt;
  const x=a.x-Math.sin(a.h)*o.v*dt,z=a.z-Math.cos(a.h)*o.v*dt;if(height(x,z)<-o.dep*.6){a.x=x;a.z=z}a.y=(o.y||0)+waveY(a.x,a.z)*.8;if(o.roll){a.rz=o.roll*(.6+.5*Math.sin(t*.9+a.k));a.rx=Math.sin(t*1.1+a.k)*o.roll*.4}if(o.flap)a.w=Math.sin(t*o.flap+a.k)*.5;
  if(o.wake&&Math.hypot(a.x-cam.x,a.z-cam.z)<90&&Math.random()<dt*2)ring(a.x+Math.sin(a.h)*.4,a.z+Math.cos(a.h)*.4,o.wake)}}
function lfStand(a,dt,t,cam){const d=Math.hypot(a.x-cam.x,a.z-cam.z),u=Math.sin(t*.31+a.k*3),tn=d<14?0:u>.45?-1.05:0;a.nk=(a.nk||0)+(tn-(a.nk||0))*Math.min(1,dt*(tn?5:2));a.ny=Math.sin(t*.4+a.k)*.6;if(d<9){a.h=lfTurn(a.h,Math.atan2(cam.x-a.x,cam.z-a.z),dt*2);const x=a.x-Math.sin(a.h)*dt*1.1,z=a.z-Math.cos(a.h)*dt*1.1,h=height(x,z);if(h>-.5&&h<1.6&&!solid(x,z,.3)){a.x=x;a.z=z;a.y=h;a.rz=Math.sin(t*9)*.05}}else a.rz=0}
function lfFire(){ // feu de camp près d'un quai secondaire
  let s=null;for(const d of[...W.docks.slice(1).filter(q=>q.land!==false),W.docks[0]]){for(let i=0;i<200&&!s;i++){const a=i*2.4,r=6+i*.05,x=d.x-d.dx*5+Math.cos(a)*r,z=d.z-d.dz*5+Math.sin(a)*r;if(height(x,z)>.45&&height(x,z)<6&&!solid(x,z,2)&&trail(x,z)<.2&&!W.docks.some(q=>Math.abs((x-q.x)*q.dx+(z-q.z)*q.dz)<4&&Math.hypot(x-q.x,z-q.z)<4))s={x,z}}if(s)break}
  if(!s)return;const y=ground(s.x,s.z),g=new THREE.Group(),L=[];g.position.set(s.x,y,s.z);lfG.add(g);W.firePos=w_V(s.x,y,s.z);
  for(let i=0;i<11;i++){const a=i*.571;L.push({g:new THREE.IcosahedronGeometry(.16,1),c:i%2?'#77736c':'#5f5c57',m:w_M(Math.cos(a)*.62,.06,Math.sin(a)*.62,i,i*2,0,1,.75,1.1)})}for(let i=0;i<5;i++){const a=i*1.257;L.push(lfBar([Math.cos(a)*.46,.05,Math.sin(a)*.46],[-Math.cos(a)*.06,.42,-Math.sin(a)*.06],.055,(v,c)=>c.set(v.y>0?'#1d1613':'#6b4a2e'),.045,7))}
  for(const a of[.6,2.7,4.7])L.push({g:w_cyl(.2,.22,1.7,10),c:(v,c)=>c.set(Math.abs(v.y)>.84?'#c49a66':'#66482f'),m:w_M(Math.cos(a)*1.9,.2,Math.sin(a)*1.9,Math.PI/2,0,a,1)});lfAdd(w_merge(L),lfMat(),g);if(typeof w_addSolid==='function')w_addSolid(s.x,s.z,.7);
  const N=70,p=new Float32Array(N*3),k=new Float32Array(N*2),G=new THREE.BufferGeometry();for(let i=0;i<N;i++){k[i*2]=i/N*7.31%1;k[i*2+1]=i<30?0:i<48?1:2}G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('k',new THREE.BufferAttribute(k,2));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:{value:0},n:{value:0},vp:{value:600}},vertexShader:`attribute vec2 k;uniform float t,vp;varying float f,y;varying vec2 r;void main(){float s=k.y<.5?1.35:k.y<1.5?.17:.75;f=fract(t*s*.8+k.x);y=k.y;vec3 p;float a=k.x*40.;r=vec2(cos(a+t*.3),sin(a+t*.3));
if(k.y<.5){p=vec3(cos(a)*.24*(1.-f),.12+f*.95,sin(a)*.24*(1.-f));p.x+=sin(t*5.+a)*.06*f;}else if(k.y<1.5){p=vec3(cos(a)*.1+f*1.6+sin(f*5.+a)*.3,.8+f*5.5,sin(a)*.1+f*.5);}else{p=vec3(sin(a*3.+f*6.)*.4*f,.3+f*2.8,cos(a*2.+f*5.)*.4*f);}
vec4 v=modelViewMatrix*vec4(p,1.);float z=k.y<.5?mix(.62,.16,f):k.y<1.5?mix(.5,2.,f):.035;gl_PointSize=min(220.,z*vp/-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float n;varying float f,y;varying vec2 r;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.,a=pow(max(0.,1.-d),1.6);if(y<.5){vec3 c=mix(vec3(1.,.82,.38),vec3(.95,.22,.03),smoothstep(.1,.8,f+d*.35));a*=(1.-f)*1.15;gl_FragColor=vec4(c*a*1.15,a*.25);}else if(y<1.5){a*=smoothstep(0.,.15,f)*(1.-f)*.32;vec3 c=mix(vec3(.62),vec3(.09,.1,.13),n);gl_FragColor=vec4(c*a,a);}else{a=step(d,.9)*(1.-f);gl_FragColor=vec4(vec3(1.,.6,.2)*a*1.4,0.);}}`});
  const q=new THREE.Points(G,m);q.frustumCulled=false;g.add(q);const gm=new THREE.MeshBasicMaterial({map:lfGlowTex(),color:'#ff7a2a',transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),gp=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2),gm);gp.position.y=.1;g.add(gp);
  lfFx.push((dt,t)=>{m.uniforms.t.value=t;m.uniforms.n.value=lfNight;m.uniforms.vp.value=W.renderer.domElement.height*.8;gm.opacity=(.08+.42*lfNight)*(.85+.15*Math.sin(t*11)*Math.sin(t*7.3))})}
function lfLeaves(){const N=150,p=new Float32Array(N*3),k=new Float32Array(N),c=new Float32Array(N*3),g=new THREE.BufferGeometry(),q=new THREE.Color();for(let i=0;i<N;i++){p.set([lfR(-30,30),lfR(0,13),lfR(-30,30)],i*3);k[i]=lfR(0,99);q.set(lfP(['#e0702a','#e8b030','#c2382a','#d89030']));c.set([q.r,q.g,q.b],i*3)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,1));g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},c:{value:new THREE.Vector3()},b:{value:1}},vertexShader:'attribute float k;attribute vec3 color;uniform float t;uniform vec3 c;varying vec3 vc;varying float r,s;void main(){vec3 p=position;p.y=mod(p.y-t*(.55+fract(k)*.5),13.);p.x+=t*.7+sin(t*1.3+k)*.7;p.z+=cos(t*1.1+k)*.7;p.xz=mod(p.xz-c.xz+30.,60.)-30.+c.xz;p.y+=c.y-3.;vc=color;r=t*1.5+k;s=.35+.65*abs(sin(t*2.6+k));vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(95./-v.z,1.5,26.);gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float b;varying vec3 vc;varying float r,s;void main(){vec2 q=gl_PointCoord-.5;q=mat2(cos(r),sin(r),-sin(r),cos(r))*q;q.x/=s;float w=.34*(1.-pow(abs(q.y)*2.05,1.6));if(abs(q.x)>w)discard;vec3 c=vc*(abs(q.x)<.03?.7:1.)*b;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;lfG.add(o);lfFx.push((dt,t,cam)=>{m.uniforms.t.value=t;m.uniforms.c.value.copy(cam);m.uniforms.b.value=1-.8*lfNight})}

const lfCB=new THREE.Color();
function lifeTick(dt,t,cam,hour,weather){
  if(!lfG)return;lfT+=dt;lfNight=Math.max(1-w_ss(5,6.6,hour),w_ss(18.8,20.6,hour))*(1)||0;const dim=Math.max(lfNight,weather==='Pluie'||weather==='Brume'?.35:0);
  for(const m of lfSignM)m.emissiveIntensity=(m.userData.b||0)+dim*m.userData.k;for(const m of lfGlowM)m.opacity=m.userData.o*dim;
  if(lfBulbs&&W.casinoPos&&Math.hypot(cam.x-W.casinoPos.x,cam.z-W.casinoPos.z)<170){const n=lfBulbs.userData.n,s=Math.floor(t*(calmLf?1:5));if(lfBulbs.userData.s!==s||Math.abs((lfBulbs.userData.d??9)-dim)>.02){lfBulbs.userData.s=s;lfBulbs.userData.d=dim;for(let i=0;i<n;i++){const on=(i+s)%3!==0;lfCB.set(on?'#ffdc8a':'#a8662a').multiplyScalar((on?.8:.55)+dim*(on?1.1:.05));lfBulbs.setColorAt(i,lfCB)}lfBulbs.instanceColor.needsUpdate=true}}
  for(const h of lfHerds){h.list.forEach((a,i)=>h.upd(a,dt,t,cam,i));lfPose(h)}
  for(const f of lfFx)f(dt,t,cam,hour)}
const calmLf=matchMedia('(prefers-reduced-motion:reduce)').matches;
