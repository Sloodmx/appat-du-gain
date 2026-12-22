/* ============ MONDE 3D ============ */
const W={scene:null,cam:null,renderer:null,place:'lac',dock:{x:0,z0:0,z1:0,w:2.4,y:.7},shopPos:new THREE.Vector3(),marketPos:new THREE.Vector3(),refl:true,polar:false,calm:false,quality:2};
const w_V=(x,y,z)=>new THREE.Vector3(x,y,z),w_C=c=>new THREE.Color(c);
const w_ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const w_mix=(a,b,t)=>a+(b-a)*t;
function w_hash(x,z){let h=(x*374761393+z*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,z){const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return w_mix(w_mix(w_hash(i,j),w_hash(i+1,j),u),w_mix(w_hash(i,j+1),w_hash(i+1,j+1),u),v)}
function fbm(x,z){let s=0,a=.5;for(let i=0;i<4;i++){s+=a*noise(x,z);x=x*2.03+17.1;z=z*2.03+9.7;a*=.5}return s/.9375}
let w_seed=1;const w_r=()=>{w_seed=(w_seed*16807)%2147483647;return w_seed/2147483647};
const w_rr=(a,b)=>a+(b-a)*w_r();

/* ---- Forme des plans d'eau : s = distance signée au rivage, positive sur terre ---- */
/* LIEUX:DEBUT-FORMES */
const w_isle=(x,z,cx,cz,r)=>r-Math.hypot(x-cx,z-cz)+(noise(x*.06+cx,z*.06)-.5)*r*.7;
const w_fjC=x=>42*Math.sin(x*.0085+.4)+13*Math.sin(x*.027);
const w_S={
  lac(x,z){const r=Math.hypot(x,z),t=Math.atan2(z,x);
    return Math.max(r-(190+35*Math.sin(2*t+1)+22*Math.sin(3*t+2.2)+14*Math.sin(5*t)),w_isle(x,z,46,-38,21),w_isle(x,z,-78,20,11))},
  marais(x,z){const r=Math.hypot(x,z),t=Math.atan2(z,x),k=Math.exp(-(x*x/2600+(z-185)*(z-185)/5200));
    return Math.max(r-(232+26*Math.sin(3*t+1)+15*Math.sin(5*t)),(fbm(x*.021+9,z*.021+4)-.585)*105-36*k)},
  riviere(x,z){return Math.abs(z-30*Math.sin(x*.012)-14*Math.sin(x*.031))-(34+7*Math.sin(x*.02+1))},
  reservoir(x,z){const r=Math.hypot(x,z),t=Math.atan2(z,x);
    return Math.max(r-(290+30*Math.sin(3*t+.6)+18*Math.sin(5*t+2)),w_isle(x,z,-70,90,24),w_isle(x,z,95,40,30),w_isle(x,z,-140,-60,34),w_isle(x,z,40,-130,22),w_isle(x,z,150,-120,17))},
  fjord(x,z){const hw=78+12*Math.sin(x*.018)+9*(noise(x*.04,z*.02+3)-.5);
    return Math.max(Math.abs(z-w_fjC(x))-hw,-262-x+26*(noise(z*.03,5)-.5)-.0016*(z-w_fjC(x))**2)},
  estuaire(x,z){return Math.max(z-(120+18*Math.sin(x*.02)+10*Math.sin(x*.05)),w_isle(x,z,-150,-55,36))},
  toundra(x,z){const r=Math.hypot(x,z),t=Math.atan2(z,x);
    return Math.max(r-(236+38*Math.sin(2*t+2.4)+20*Math.sin(3*t)+12*Math.sin(7*t)),w_isle(x,z,-60,-70,20),w_isle(x,z,105,30,15))},
  tropique(x,z){return Math.max(z-(96+17*Math.sin(x*.018)+9*Math.sin(x*.047+1)),w_isle(x,z,-125,-12,25),w_isle(x,z,112,8,19),w_isle(x,z,34,-128,17),w_isle(x,z,-205,-95,22))}
};
let w_HH=null,w_ramps=[],w_bridge=null,w_tr=null,w_solid=new Map(),w_build=[],w_ppl=[],w_anim=[],w_dredge=[];
W.docks=[];W.spots=[];W.markets=[];
function height(x,z){ // creux local au bout des quais secondaires
  let h=w_height0(x,z);if(h<0)for(const q of w_dredge){const X=x-q[0],Z=z-q[1],d=X*X+Z*Z;if(d<400)h=Math.min(h,-2.7*Math.exp(-d/90))}return h}
function w_height0(x,z){
  const id=W.place,P=PLACES[id],s=w_S[id](x,z);
  if(s<0){
    if(id==='tropique'){const o=-s,ch=2.6*Math.exp(-(x*x)/420)*w_ss(2,12,o);
      return-(1-Math.exp(-o/6))*(1.4+3.3*w_ss(5,48,o)+ch-1.3*w_ss(.6,.8,noise(x*.09,z*.09))*w_ss(10,30,o))-w_ss(70,150,o)*60*(1+(fbm(x*.02,z*.02)-.5)*.25)}
    const v=1+(fbm(x*.022+5,z*.022)-.5)*(id==='fjord'?.3:.55);return-P.D*(1-Math.exp(s/(id==='marais'&&Math.abs(x)<9&&z>120?10:P.len)))*v}
  const n=fbm(x*.011+3,z*.011+8),ru=(fbm(x*.09,z*.09)-.5)*w_ss(3,25,s);
  if(id==='fjord'){ // berge étroite puis falaise ; côté nord, à pic
    const nord=z<w_fjC(x),k=(nord?3+7*noise(x*.03,9):27+16*noise(x*.022,2))+38*Math.exp(-((x+285)**2+(z+50)**2)/1500),e=.5+.75*n+.25*noise(x*.05,z*.05);
    return .09*Math.min(s,30)+ru*1.4+P.hill*(.46*w_ss(k,k+30,s)+.54*w_ss(k+38,k+150,s))*e+(noise(x*.13,z*.13)-.5)*9*w_ss(k,k+14,s)}
  if(id==='marais')return .055*Math.min(s,14)+.2*w_ss(0,3,s)+P.hill*w_ss(14,120,s)*n+ru*.5;
  if(id==='toundra')return .09*Math.min(s,40)+P.hill*w_ss(14,240,s)*(.2+1.9*n*n)+ru*2+w_ss(46,170,s)*w_ss(.45,.95,-z/(Math.hypot(x,z)+1))*(62+16*noise(x*.05,z*.03));
  if(id==='tropique')return .1*Math.min(s,16)+P.hill*w_ss(26,200,s)*(.2+1.8*n*n)+ru;
  return .09*Math.min(s,40)+P.hill*w_ss(12,id==='riviere'?330:230,s)*(.25+(id==='riviere'?1.2:2.1)*n*n)+ru*1.6;
}
const w_patch=(x,z)=>noise(x*.035+40,z*.035+11);
const spotAt=(x,z)=>W.spots.find(q=>Math.hypot(x-q.x,z-q.z)<q.r)||null;
function spot(x,z){
  const h=height(x,z);if(h>-.2)return .3;
  let v=.35+1.15*w_ss(.3,.75,fbm(x*.03+70,z*.03+20));
  if(h>-2.4&&w_patch(x,z)>.52)v+=.45;
  const g=Math.hypot(height(x+4,z)-h,height(x,z+4)-h)/4;
  v+=Math.min(.35,g*.9);
  if(spotAt(x,z))v=Math.max(v+.45,1.45);
  return Math.min(2.1,Math.max(.3,v));
}
// hauteur du maillage affiché (interpolée)
const w_N=240,w_st=900/w_N;
function w_gh(x,z){const N=w_N,H=w_HH,u=(x+450)/w_st,v=(z+450)/w_st,i=Math.min(N-1,Math.max(0,u|0)),j=Math.min(N-1,Math.max(0,v|0)),a=u-i,b=v-j,k=j*(N+1)+i;
  return a+b<1?H[k]+(H[k+1]-H[k])*a+(H[k+N+1]-H[k])*b:H[k+N+2]+(H[k+N+1]-H[k+N+2])*(1-a)+(H[k+1]-H[k+N+2])*(1-b)}
function w_brY(x,z){const b=w_bridge;if(!b||Math.abs(x-b.x)>b.w/2||z<b.z0||z>b.z1)return null;
  const e=Math.min(z-b.z0,b.z1-z);return w_mix(z-b.z0<b.z1-z?b.y0:b.y1,b.y,w_ss(0,b.r,e))}
function ground(x,z){
  if(!w_HH)return height(x,z);
  const b=w_brY(x,z);if(b!==null)return b;let h=w_gh(x,z);
  for(const r of w_ramps){const X=x-r.x,Z=z-r.z;if(X*X+Z*Z>40)continue;const u=Math.abs(X*r.dx+Z*r.dz),v=Math.abs(X*r.dz-Z*r.dx);if(u<5&&v<1.6)h=Math.max(h,r.y+1.05*(1-u/5))}
  return h;
}
// Boîtes orientées (murs) et planchers (vérandas, marches). Repère local : x+u*c+v*s, z-u*s+v*c.
let w_box2=[],w_flr=[];
const w_addBox=(x,z,c,s,u0,v0,u1,v1,veh)=>w_box2.push({x,z,c,s,u0,v0,u1,v1,veh,R:Math.hypot(Math.max(Math.abs(u0),Math.abs(u1)),Math.max(Math.abs(v0),Math.abs(v1)))});
const w_addFloor=(x,z,c,s,u0,v0,u1,v1,y)=>w_flr.push({x,z,c,s,u0,v0,u1,v1,y});
function w_inBox(b,x,z,r){const a=x-b.x,d=z-b.z;if(a*a+d*d>(b.R+r)**2)return null;const u=a*b.c-d*b.s,v=a*b.s+d*b.c,p=Math.max(b.u0,Math.min(b.u1,u)),q=Math.max(b.v0,Math.min(b.v1,v)),du=u-p,dv=v-q;return du*du+dv*dv<r*r?{u,v,du,dv}:null}
// repousse un cercle hors des murs et des troncs ; renvoie la position corrigée
function pushOut(x,z,r){
  for(let n=0;n<4;n++){let hit=false;
    for(const b of w_box2){if(b.veh&&r<.5)continue;const h=w_inBox(b,x,z,r);if(!h)continue;hit=true;let{u,v,du,dv}=h;const d=Math.hypot(du,dv);
      if(d>1e-5){u+=du/d*(r-d+.002);v+=dv/d*(r-d+.002)}else{const e=[[u-b.u0+r,-1,0],[b.u1-u+r,1,0],[v-b.v0+r,0,-1],[b.v1-v+r,0,1]].sort((a,b)=>a[0]-b[0])[0];u+=e[1]*e[0];v+=e[2]*e[0]}
      x=b.x+u*b.c+v*b.s;z=b.z-u*b.s+v*b.c}
    const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=w_solid.get((i+a)*4096+j+b);if(c)for(const q of c){if(q[3]&&r<.5)continue;const X=x-q[0],Z=z-q[1],R=r+q[2],d2=X*X+Z*Z;if(d2<R*R){hit=true;const d=Math.sqrt(d2)||.001;x=q[0]+X/d*(R+.002);z=q[1]+Z/d*(R+.002)}}}
    if(!hit)break}
  return[x,z]}
function solid(x,z,r=.4){for(const b of w_box2)if(!(b.veh&&r<.5)&&w_inBox(b,x,z,r))return true;
const i=Math.floor(x/8),j=Math.floor(z/8);
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=w_solid.get((i+a)*4096+j+b);if(c)for(const q of c)if(!(q[3]&&r<.5)&&(x-q[0])**2+(z-q[1])**2<(r+q[2])**2)return true}
  return false}
function w_addSolid(x,z,r,veh){const k=Math.floor(x/8)*4096+Math.floor(z/8);let c=w_solid.get(k);if(!c)w_solid.set(k,c=[]);c.push([x,z,r,veh])}
function trail(x,z){if(!w_tr)return 0;const u=Math.min(448.9,Math.max(0,(x+450)/2)),v=Math.min(448.9,Math.max(0,(z+450)/2)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*450+i,t=w_tr;
  return 1-w_ss(1.2,2.7,w_mix(w_mix(t[k],t[k+1],a),w_mix(t[k+450],t[k+451],a),b))}
// marches et pont du casino, en coordonnées du bâtiment (façade vers +v)
function w_casino(x,z){const s=W.casinoF;if(!s)return;const a=x-s.x,b=z-s.z;if(a*a+b*b>110)return;const u=a*s.c-b*s.q,v=a*s.q+b*s.c;if(Math.abs(u)>6.3||v<-3.2||v>7)return;
  if(Math.abs(u)<1.2&&v>=2.5){let y;if(v<3.02)y=.845;else if(v<4.72)y=.815-.17*Math.floor((v-3.02)/.34);else y=-.035-.17*Math.floor((v-4.72)/.12);const g=ground(x,z);return Math.max(g,s.y+y)}
  if(v>1.45&&v<2.5&&Math.abs(u)<4.1)return s.y+.845;
  return v<3.2?null:undefined}
function walkHeight(x,z){
  {const k=w_casino(x,z);if(k!==undefined)return k}
  {let y=null;for(const f of w_flr){const a=x-f.x,b=z-f.z;if(a*a+b*b>60)continue;const u=a*f.c-b*f.s,v=a*f.s+b*f.c;if(u>f.u0&&u<f.u1&&v>f.v0&&v<f.v1)y=Math.max(y??-99,f.y)}if(y!==null)return Math.max(y,ground(x,z))}
  for(const d of W.docks){const X=x-d.x,Z=z-d.z,u=X*d.dx+Z*d.dz;if(u>-2&&u<d.len-.15&&Math.abs(X*d.dz-Z*d.dx)<d.w/2-.12)return Math.max(d.y,w_HH?w_gh(x,z):0)}
  const br=w_brY(x,z);if(br!==null)return Math.abs(x-w_bridge.x)<w_bridge.w/2-.25?br:null;
  const h=ground(x,z);
  if(h<.1||h>95||Math.hypot(x,z)>430)return null;
  if(h>5&&Math.hypot(height(x+1.5,z)-height(x-1.5,z),height(x,z+1.5)-height(x,z-1.5))/3>.85)return null;
  for(const b of w_build)if((x-b[0])**2+(z-b[1])**2<b[2]*b[2])return null;
  return h;
}
function npcTick(dt){for(const m of w_ppl)m.userData.tick&&m.userData.tick(dt,W.cam&&W.cam.position);for(const f of w_anim)f(dt)}
/* LIEUX:FIN-FORMES */

/* ---- Outils de géométrie ---- */
const w_M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(w_V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),w_V(sx,sy,sz));
// fusionne [{g,c,m}] : c = couleur ou fonction(position locale, couleur)
function w_merge(list){
  let n=0;const gs=list.map(o=>{const g=o.g.index?o.g.toNonIndexed():o.g.clone();return g});gs.forEach(g=>n+=g.attributes.position.count);
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;const c=new THREE.Color(),v=new THREE.Vector3();
  gs.forEach((g,i)=>{const o=list[i],p=g.attributes.position,q=p.count;
    for(let j=0;j<q;j++){v.fromBufferAttribute(p,j);if(typeof o.c==='function')o.c(v,c);else c.set(o.c);C[(k+j)*3]=c.r;C[(k+j)*3+1]=c.g;C[(k+j)*3+2]=c.b}
    if(o.m)g.applyMatrix4(o.m);
    P.set(g.attributes.position.array.subarray(0,q*3),k*3);N.set(g.attributes.normal.array.subarray(0,q*3),k*3);if(g.attributes.uv)U.set(g.attributes.uv.array.subarray(0,q*2),k*2);k+=q;g.dispose()});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));return G}
const w_box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),w_cyl=(a,b,h,s=8,o=false)=>new THREE.CylinderGeometry(a,b,h,s,1,o),w_sph=(r,a=10,b=8)=>new THREE.SphereGeometry(r,a,b);
function w_canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const w_time={value:0};
function w_leafMat(map,sway,flip=true){ // feuillage : normales douces des deux côtés + vent
  const m=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest:map?.42:0});
  m.onBeforeCompile=s=>{s.uniforms.uT=w_time;
    s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
      float ph=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;transformed.x+=sin(uT*1.3+ph)*${sway.toFixed(4)}*position.y*position.y;transformed.z+=cos(uT*.9+ph)*${(sway*.6).toFixed(4)}*position.y*position.y;
      #endif`);
    if(flip)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
  m.customProgramCacheKey=()=>'leaf'+sway+flip;return m}

/* ---- Ciel ---- */
const w_noiseGLSL=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}`;
const w_sky={top:{value:w_C(0)},hor:{value:w_C(0)},sunC:{value:w_C(0)},sunD:{value:w_V(0,1,0)},cover:{value:.3},night:{value:0},dim:{value:1},t:w_time,cl:{value:w_C(0)},cs:{value:w_C(0)},aur:{value:0}};
let w_fb=null,w_dec,w_dl=[],w_di=0,w_skyMesh,w_sun,w_hemi,w_water,w_rt,w_vcam,w_normT,w_grp=null,w_rain,w_pts,w_rings=[],w_drops=[],w_mtn=[],w_loons=[],w_npcs=[],w_lampM,w_over=0,w_mist=0,w_lastPlace='';
const w_WU={tR:{value:null},tN:{value:null},tH:{value:null},mR:{value:new THREE.Matrix4()},t:w_time,deep:{value:w_C(0)},shal:{value:w_C(0)},hor:w_sky.hor,top:w_sky.top,sunC:w_sky.sunC,sunD:w_sky.sunD,light:{value:1},fogC:{value:w_C(0)},fogD:{value:.0013},hN:{value:1},hS:{value:1},cur:{value:0},rough:{value:1},useR:{value:1},polar:{value:0},sea:{value:0},tF:{value:null},tB:{value:null},useT:{value:0},res:{value:new THREE.Vector2(1,1)},wA:{value:.05},wL:{value:.3},clar:{value:.5},dim:w_sky.dim,wind:{value:0},rain:{value:0},mk:{value:[0,1,2,3].map(()=>new THREE.Vector4(1e6,0,0,1))},mz:{value:[0,1,2,3].map(()=>new THREE.Vector2(1,1))}};
/* ---- Houle : même formule en GLSL et en JS (waveY) ---- */
// [direction x, z, longueur m, amplitude relative]
const w_SW=[[.9,.436,26,.42],[-.35,.937,17,.26],[.6,-.8,11.3,.16],[.995,.1,7.1,.1],[-.8,-.6,4.7,.06]];
// par lieu : amplitude (m), échelle des longueurs, limpidité (petit = clair)
const w_SEA={lac:[.05,.34,.42],marais:[.014,.25,1.5],riviere:[.045,.26,.42],reservoir:[.11,.5,.36],fjord:[.13,.62,.6],estuaire:[.3,1,.34],toundra:[.09,.48,.2],tropique:[.24,.9,.1]};
const w_waveGLSL='uniform float wA,wL,hN,hS,t;uniform sampler2D tH;\nfloat hgt(vec2 p){return texture2D(tH,((p+450.)/hS+.5)/hN).r;}\nvec3 swell(vec2 p){float y=0.;vec2 g=vec2(0.);float k,f;'+w_SW.map(([x,z,l,a])=>`k=6.2832/(${l.toFixed(2)}*wL);f=k*dot(p,vec2(${x.toFixed(4)},${z.toFixed(4)}))-sqrt(9.8*k)*.8*t;y+=${a.toFixed(3)}*sin(f);g+=${a.toFixed(3)}*k*cos(f)*vec2(${x.toFixed(4)},${z.toFixed(4)});`).join('')+'float s=wA*smoothstep(.15,3.5,-hgt(p));return vec3(y,g)*s;}\n';
function waveY(x,z){const A=w_WU.wA.value*w_ss(.15,3.5,-height(x,z)),L=w_WU.wL.value,t=w_time.value;if(A<1e-4)return 0;let y=0;for(const[a,b,l,m]of w_SW){const k=6.2832/(l*L);y+=m*Math.sin(k*(x*a+z*b)-Math.sqrt(9.8*k)*.8*t)}return y*A}


function w_makeNormals(){ // texture de vagues sans raccord
  const n=256,H=new Float32Array(n*n);
  const pn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const h=(a,b)=>w_hash((a%p+p)%p+p*13,(b%p+p)%p);return w_mix(w_mix(h(i,j),h(i+1,j),u),w_mix(h(i,j+1),h(i+1,j+1),u),v)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(const[p,a]of[[6,1],[13,.55],[27,.28],[54,.12]])s+=a*(1-Math.abs(pn(x/n*p,y/n*p,p)*2-1));H[y*n+x]=s}
  const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,dx=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],dy=H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x];
    D[k]=Math.max(0,Math.min(255,128-dx*620));D[k+1]=Math.max(0,Math.min(255,128-dy*620));D[k+2]=H[y*n+x]*120;D[k+3]=255}
  const t=new THREE.DataTexture(D,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}

let w_treeT,w_needleT,w_leafT,w_groundT,w_soft;
function w_textures(){
  w_needleT=w_canvas(256,128,(g,w,h)=>{ // aiguilles qui pendent en bas du cône
    g.fillStyle='#d9d9d9';g.fillRect(0,0,w,h*.42);
    for(let i=0;i<1500;i++){const x=Math.random()*w,y=Math.random()*h*.62,l=14+Math.random()*34,v=150+Math.random()*105|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1.2+Math.random()*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*12,Math.min(h-2,y+l));g.stroke()}
    for(let k=0;k<9;k++){const x=(k+.5)*w/9;g.fillStyle='#e6e6e6';g.beginPath();g.moveTo(x-13,h*.35);g.lineTo(x+13,h*.35);g.lineTo(x+(Math.random()-.5)*8,h*(.86+Math.random()*.12));g.fill()}});
  w_needleT.wrapS=THREE.RepeatWrapping;
  w_leafT=w_canvas(128,128,(g,w,h)=>{for(let i=0;i<150;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*52,v=165+Math.random()*90|0;g.save();g.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);g.rotate(Math.random()*6.3);g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(0,0,8,4.4,0,0,7);g.fill();g.restore()}});
  w_treeT=w_canvas(256,384,(g,w,h)=>{g.strokeStyle='#cfcac0';g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(128,h);g.quadraticCurveTo(122,240,130,110);g.stroke();g.lineWidth=4;for(const[a,b,c,d]of[[126,250,70,180],[127,230,190,160]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
    const bl=[];for(let i=0;i<26;i++){const t=i/25,y=38+t*225,r=Math.sin(Math.min(1,.16+t*1.0)*2.75)*92+10;bl.push([128+(Math.random()-.5)*2*r*.78,y,22+Math.random()*20])}
    for(const[x,y,r]of bl)for(let k=0;k<110;k++){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*r,X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q,v=Math.max(80,Math.min(255,185-Math.sin(a)*q*1.9+(X-128)*.18-y*.12+Math.random()*50))|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(X,Y,5.4,3.4,Math.random()*3,0,7);g.fill()}});
  w_groundT=w_canvas(256,256,(g,w,h)=>{g.fillStyle='#d2d2d2';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=150+Math.random()*105|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;const x=Math.random()*w,y=Math.random()*h,s=1+Math.random()*3.4;for(const X of[x,x-w])for(const Y of[y,y-h])g.fillRect(X,Y,s,s)}});
  w_groundT.wrapS=w_groundT.wrapT=THREE.RepeatWrapping;w_groundT.repeat.set(150,150);
  w_soft=w_canvas(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.4,'#ffffffd0');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
}

const W_ND=280;
// t : 0 rond, 1 écume. s : rayon final, s0 : rayon initial, d : durée
function w_decal(t,x,z,s,s0,d,o=1,rot=0,asp=1){const q=w_dl[w_di=(w_di+1)%W_ND];q.t=t;q.x=x;q.z=z;q.s=s;q.s0=s0;q.d=q.l=d;q.o=o;q.r=rot;q.a=asp;q.k=Math.random()*9}
function ring(x,z,size=1){w_decal(0,x,z,size*1.95,.05,1.7,1)}
// sillage : à appeler à chaque image pour un bateau en marche (h = cap, avant -z ; size = demi-longueur)
let w_wk=0;
function wake(x,z,h,v,size=2){const a=Math.abs(v);if(a<.6||Math.random()>.16*Math.min(3,a*.35+.4))return;const s=Math.sin(h),c=Math.cos(h),k=Math.min(1,a/9),W2=size*.36;w_wk^=1;
  const bx=x+s*size*.95,bz=z+c*size*.95,j=()=>(Math.random()-.5);
  w_decal(1,bx+c*j()*W2,bz-s*j()*W2,W2*(1.5+k*1.6),W2*(.5+k*.4),2.4+k*3,.45+.5*k,Math.random()*6);
  const q=w_wk?1:-1;w_decal(1,x-s*size*.45+c*q*W2*1.05,z-c*size*.45-s*q*W2*1.05,W2*(.9+k),W2*.35,1.2+k*1.8,.3+.55*k,h+q*.35,1.8);
  if(a>7&&Math.random()<.5)w_spray(x-s*size*.6+c*q*W2,z-c*size*.6-s*q*W2,3+k*5|0,c*q*(1+k*2),-s*q*(1+k*2),1.2+k*1.6)}
function w_spray(x,z,n,vx,vz,vy){const y=waveY(x,z);for(const d of w_drops){if(!n)break;if(d.l>0)continue;n--;d.l=1.6;d.p.set(x+(Math.random()-.5)*.3,y+.05,z+(Math.random()-.5)*.3);d.v.set(vx*(.6+Math.random()*.8),vy*(.4+Math.random()*.8),vz*(.6+Math.random()*.8))}}
function splash(x,z,size=1){const q=Math.sqrt(size),y=waveY(x,z);let n=Math.min(130,16+size*34|0);const col=n*.35;
  for(const d of w_drops){if(!n)break;if(d.l>0)continue;n--;const a=Math.random()*6.283,jet=n<col,r=jet?Math.random()*.25:.75+Math.random()*.45;d.l=2;d.p.set(x+Math.cos(a)*r*.16*size,y+.04,z+Math.sin(a)*r*.16*size);d.v.set(Math.cos(a)*r*1.35*q,(jet?2.2+Math.random()*2.6:1.3+Math.random()*1.3)*q,Math.sin(a)*r*1.35*q)}
  ring(x,z,size);ring(x,z,size*.55);if(size>.45)w_decal(1,x,z,size*1.1,size*.3,1.6+size*.4,.9)}

function initWorld(canvas){
  const r=W.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=W.scene=new THREE.Scene();sc.fog=new THREE.FogExp2(0xffffff,.0013);
  W.cam=new THREE.PerspectiveCamera(66,1,.05,5000);W.cam.rotation.order='YXZ';W.cam.layers.enable(1);sc.add(W.cam);
  w_hemi=new THREE.HemisphereLight(0xffffff,0x445533,1);sc.add(w_hemi);
  w_sun=new THREE.DirectionalLight(0xffffff,2);w_sun.castShadow=true;w_sun.shadow.mapSize.set(2048,2048);const c=w_sun.shadow.camera;c.left=c.bottom=-42;c.right=c.top=42;c.near=10;c.far=260;w_sun.shadow.bias=-.0006;w_sun.shadow.normalBias=.06;sc.add(w_sun,w_sun.target);
  w_textures();w_normT=w_makeNormals();w_WU.tF.value=w_normT;w_WU.tN.value=w_normT;
  {const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;w_WU.tN.value=t};im.src=W_WATERTEX}
  w_skyMesh=new THREE.Mesh(new THREE.SphereGeometry(3000,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:w_sky,
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 top,hor,sunC,sunD,cl,cs;uniform float cover,night,dim,t,aur;varying vec3 d;${w_noiseGLSL}
    float f3(vec2 p){return .5*vn(p)+.25*vn(p*2.07+vec2(3.1,1.7))+.125*vn(p*4.3+vec2(9.5,5.2))+.03;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sunD),0.);
      vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));
      float low=1.-smoothstep(.05,.5,sunD.y);
      c+=sunC*(pow(s,5.)*(.10+.16*low)+pow(s,40.)*.22+pow(s,400.)*.5)*dim*(1.-.75*night);
      c+=sunC*smoothstep(.99925,.9996,s)*9.*dim*(1.-night);
      if(night>.01){float mn=smoothstep(.99905,.99925,s);vec2 mq=(v-sunD).xy*60.;c+=(vec3(.95,.97,1.)*mn*(.75+.5*vn(mq*1.6+4.))*1.5+vec3(.4,.5,.7)*(pow(s,900.)*.5+pow(s,60.)*.09))*night*dim;
        if(v.y>0.){for(int k=0;k<2;k++){float z=k==0?95.:210.;vec2 q=v.xz/(v.y+.35)*z,i=floor(q);float h=hs(i+float(k)*31.);vec2 o=vec2(hs(i+3.),hs(i+7.))*.6+.2;
          c+=mix(vec3(1.,.86,.7),vec3(.72,.86,1.),hs(i+11.))*step(k==0?.972:.93,h)*smoothstep(k==0?.15:.2,.0,length(fract(q)-o))*night*dim*smoothstep(0.,.2,v.y)*(k==0?1.7:.5)*(.75+.25*sin(t*2.5+h*900.))*(1.-mn);}
          float mw=fb(v.xz*2.6+v.y*2.);float bd=exp(-pow((v.x*.6+v.y*.8-.45+.12*mw)*3.6,2.));c+=vec3(.16,.19,.3)*bd*mw*mw*night*dim*1.1;}}
      if(aur>.01&&v.y>.02){vec3 ac=vec3(0.);for(int k=0;k<14;k++){float h=1.+(float(k)+hs(gl_FragCoord.xy+t))*.06;vec2 q=v.xz/(v.y+.12)*h*.75+vec2(t*.012,0.);
          float w=vn(q*.9+vec2(0.,t*.02))*2.6+vn(q*2.3)*.7,r=abs(sin(q.y*1.5+w*2.1+q.x*.4)),st=.55+.45*vn(vec2(q.x*9.+w*3.,t*.35));
          ac+=mix(vec3(.1,1.,.5),vec3(.55,.2,.95),float(k)/13.)*pow(1.-r,5.)*st*exp(-float(k)*.17);}
        c+=ac*.24*aur*smoothstep(.02,.22,v.y)*smoothstep(1.,.45,v.y);}
      if(v.y>.004){vec2 p=v.xz/(v.y+.17)*1.2+vec2(t*.0045,t*.0017);vec2 w=vec2(f3(p*1.7),f3(p*1.7+5.3))-.46;float n=fb(p+w*.55),e=1.-cover;
        float ho=smoothstep(.004,.1,v.y),m=smoothstep(e*.80,e*.80+.17,n);
        vec2 L=normalize(sunD.xz+1e-4)*.11*(1.3-sunD.y);float o1=f3(p+w*.55+L),o2=f3(p+w*.55+L*2.4);
        float dens=clamp((n-e*.8)*3.2,0.,1.),occ=clamp((o1+o2-e*1.5)*1.9,0.,1.);
        float lit=exp(-occ*1.7-dens*.75);
        vec3 cc=mix(cs*.82,cl*1.22,lit)+sunC*(pow(s,6.)*.5+pow(s,40.)*1.1)*(1.-dens)*dim*(1.-night*.8);
        c=mix(c,cc,m*ho*.96);
        float ci=smoothstep(.5,.85,fb(vec2(p.x*.5+p.y*.35,p.y*2.1-p.x*.9)+17.))*(1.-m)*ho*(1.-cover*.6);c=mix(c,cl*1.05,ci*.38);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));w_skyMesh.renderOrder=-10;w_skyMesh.frustumCulled=false;sc.add(w_skyMesh);
  { // disque polaire centré sur la caméra : serré tout près, large au loin
    const NR=130,NS=144,v=[0,0,0],ix=[];for(let i=1;i<=NR;i++){const R=.35*i+2600*Math.pow(i/NR,5.2);for(let j=0;j<NS;j++){const a=(j+(i%2)*.5)/NS*6.28318;v.push(Math.cos(a)*R,0,Math.sin(a)*R)}}
    for(let j=0;j<NS;j++)ix.push(0,1+(j+1)%NS,1+j);for(let i=0;i<NR-1;i++)for(let j=0;j<NS;j++){const o=i%2,a=1+i*NS+j,b=1+i*NS+(j+1)%NS,c0=1+(i+1)*NS+(j+o)%NS,c1=1+(i+1)*NS+(j+o+1)%NS;if(o)ix.push(a,b,c0,b,c1,c0);else ix.push(a,b,c0,b,c1,c0)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);
  w_water=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:w_WU,
    vertexShader:w_waveGLSL+`uniform mat4 mR;varying vec3 wp;varying vec4 vr;varying float wy;
    void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=0.;vr=mR*w;float d=length(w.xz-cameraPosition.xz);wy=swell(w.xz).x*smoothstep(520.,160.,d);w.y=wy;wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:w_waveGLSL+`uniform sampler2D tR,tN,tF,tB;uniform vec3 deep,shal,hor,top,sunC,sunD,fogC;uniform vec2 res,mz[4];uniform vec4 mk[4];uniform float light,fogD,cur,rough,useR,useT,polar,sea,clar,wind,rain,dim;varying vec3 wp;varying vec4 vr;varying float wy;
    vec2 nm(vec2 p){return texture2D(tN,p).xy*2.-1.;}
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec2 drop(vec2 p,float z){p*=z;vec2 i=floor(p),f=fract(p)-.5;float h=h2(i),a=fract(t*.9+h),r=length(f-(vec2(h2(i+3.),h2(i+9.))-.5)*.4);float w=sin((r-a*.42)*70.)*smoothstep(.07,.0,abs(r-a*.42))*(1.-a);return normalize(f+1e-4)*w;}
    void main(){
      float h=hgt(wp.xz),dep=max(0.,-h);if(h>.03)discard;
      for(int i=0;i<4;i++){vec2 q=wp.xz-mk[i].xy;vec2 l=vec2(q.x*mk[i].w-q.y*mk[i].z,q.x*mk[i].z+q.y*mk[i].w)/mz[i];if(dot(l,l)<1.)discard;}
      vec3 V=cameraPosition-wp;float dist=length(V);V/=dist;
      vec2 p=wp.xz;p.x-=cur*t;float lt=t*(1.+sea*.3);
      // clapotis : quatre échelles tournées, la plus fine seulement de près
      vec2 a=nm(p*.0237+vec2(lt*.0052,lt*.0031)),b=nm(mat2(.8,.6,-.6,.8)*p*.061+vec2(-lt*.0098,lt*.0067)),
           c=nm(mat2(.28,.96,-.96,.28)*p*.21+vec2(lt*.024,-lt*.017)),e=nm(mat2(-.6,.8,-.8,-.6)*p*.63+vec2(-lt*.05,lt*.043)),e3=nm(mat2(.5,-.87,.87,.5)*p*1.7+vec2(lt*.11,lt*.07));
      float gust=.45+.85*smoothstep(.2,.75,texture2D(tF,p*.0027+t*.0011).b*1.5),nr=smoothstep(130.,8.,dist);
      vec2 n=(a*.13+b*.24+c*.42*smoothstep(500.,30.,dist)+e*.44*nr+e3*.26*smoothstep(26.,3.,dist))*rough*gust;
      n*=.3+.7*smoothstep(0.,1.6,dep);
      vec3 sw=swell(wp.xz);n-=sw.yz*smoothstep(900.,200.,dist);
      if(rain>.02&&dist<45.)n+=(drop(wp.xz,1.7)+drop(wp.xz+7.3,2.9))*rain*.5*smoothstep(45.,8.,dist);
      vec3 N=normalize(vec3(n.x,1.,n.y));
      // Fresnel d'une surface rugueuse : l'horizon ne devient pas un miroir blanc
      float sg=.05+.13*rough*gust,cs=max(dot(V,N),.0),fr=.02+.98*pow(1.-cs,5.*exp(-1.6*sg))/(1.+13.*pow(sg,1.5));fr=clamp(fr,0.,.9);
      fr*=1.-.75*polar*(1.-smoothstep(18.,80.,dist));
      vec3 Ns=normalize(vec3(n.x*.7,1.,n.y*.7)),R=reflect(-V,Ns);R.y=abs(R.y)+sg*.35;R=normalize(R);
      vec3 sk=mix(hor,top,pow(smoothstep(0.,.62,R.y),.62))+sunC*pow(max(dot(R,sunD),0.),8.)*.12;
      vec2 off=vec2(n.x,abs(n.y)*.9+n.y*.3)*vec2(.16,.24)/(1.+dist*.018);
      vec3 rf=mix(sk,mix(texture2D(tR,clamp(vr.xy/vr.w+off,.002,.998)).rgb,sk,.12),useR);
      // corps de l'eau
      vec3 sn=shal/max(shal.r,max(shal.g,shal.b)),ab=(vec3(1.22)-sn)*clar*(1.-.4*polar);
      float path=dep*(1.+.35*(1.-V.y));vec3 T=exp(-path*ab*3.4);T*=exp(-path*clar*.35);
      vec3 body=mix(shal,deep,1.-exp(-dep*clar*.75))*light;
      float back=pow(max(dot(V.xz,-sunD.xz),0.),2.)*smoothstep(-.05,.3,sunD.y);
      body+=mix(shal,sunC*shal,.5)*light*(max(0.,wy/(wA+.02))*.3*(.35+back)+max(0.,.35*(b.x+c.y)+.12)*.35*(.4+back))*(.35+.65*smoothstep(.2,2.,dep))*min(1.,wA*4.+.35);
      vec3 col=mix(body,rf,fr);
      // soleil : éclats fins et nappe diffuse
      vec3 H=normalize(V+sunD);vec3 Ng=normalize(vec3(n.x*1.5+e.y*.10*nr,1.,n.y*1.5+e.x*.10*nr));float up=smoothstep(.0,.07,sunD.y);
      float gl=pow(max(dot(Ng,H),0.),1100.)*5.+pow(max(dot(N,H),0.),160.)*.8+pow(max(dot(normalize(vec3(n.x*.4,1.,n.y*.4)),H),0.),38.)*.09;
      col+=sunC*gl*up*dim*dim;
      // écume : rive, moutons
      float f1=texture2D(tF,p*.31+vec2(t*.012,0.)+n*.05).b,f2=texture2D(tF,p*.117-vec2(0.,t*.009)).b,fo=f1*.62+f2*.55;
      float lap=.16+sea*.55+.10*sin(t*.8+f2*11.)*(1.+sea*2.),edge=smoothstep(lap,0.,dep);
      float line=smoothstep(.09,.0,abs(dep-lap*(1.2+.5*sin(t*.55+f2*7.))))*.5*sea;
      float foam=(edge+line)*smoothstep(.42,.74,fo+edge*.16)*(.45+sea*.5);
      float f3=texture2D(tF,p*.83-vec2(t*.02,0.)).b,cr=smoothstep(.55,1.15,wy/(wA+.001)+(f2-.5)*1.5)*wind;foam=max(foam,cr*smoothstep(.62,.95,f1*.6+f3*.7)*.9*smoothstep(380.,60.,dist));
      foam=clamp(foam,0.,.95);col=mix(col,vec3(.9,.95,.97)*min(light,1.05),foam);
      float fg=1.-exp(-fogD*fogD*dist*dist);col=mix(col,fogC,fg);
      vec3 tr=T*(1.-fr)*(1.-foam)*(1.-fg);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      if(useT>.5){vec2 sc=gl_FragCoord.xy/res,o=n*vec2(.5,-.5)*min(dep,1.6)*.075/(1.+dist*.2);vec3 bg=texture2D(tB,clamp(sc+o,.001,.999)).rgb;
        if(dist<70.&&dep<7.){vec2 cp=wp.xz-V.xz/max(V.y,.25)*dep*.6;float k1=texture2D(tF,cp*.16+vec2(t*.017,t*.011)).b,k2=texture2D(tF,cp*.13-vec2(t*.013,-t*.016)+.37).b;
          float ca=pow(clamp(min(k1,k2)*1.75,0.,1.3),5.);float kc=(ca*.75-.08)*exp(-dep*.42)*smoothstep(0.,.35,dep)*smoothstep(.08,.45,sunD.y)*smoothstep(70.,25.,dist)*min(1.,light)*dim;bg+=mix(bg,vec3(dot(bg,vec3(.33))),.65)*kc;}
        bg*=mix(vec3(1.),sn,min(1.,dep*.5)*.15);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,bg,tr);
      }else gl_FragColor.a=1.-tr.g*.95;
      gl_FragColor.a*=useT>.5?1.:smoothstep(0.,.06,dep+.02);
    }`}));}
  w_water.renderOrder=2;w_water.frustumCulled=false;sc.add(w_water);
  { // copie de l'image sous l'eau, pour la réfraction
    const z=new THREE.Vector2();w_water.onBeforeRender=r=>{if(w_WU.useT.value<.5||!w_fb)return;r.copyFramebufferToTexture(z,w_fb)}}
  w_vcam=new THREE.PerspectiveCamera();
  // pluie, gouttes, anneaux
  const rp=new Float32Array(1100*6);for(let i=0;i<1100;i++){const x=(Math.random()-.5)*36,y=Math.random()*18,z=(Math.random()-.5)*36;rp.set([x,y,z,x+.03,y+.55,z],i*6)}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));w_rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xcfe0ea,transparent:true,opacity:.34,fog:false}));w_rain.frustumCulled=false;w_rain.visible=false;w_rain.layers.set(1);w_rain.renderOrder=4;sc.add(w_rain);
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(520*3).fill(-99),3));
  w_pts=new THREE.Points(pg,new THREE.PointsMaterial({map:w_soft,size:.1,transparent:true,depthWrite:false,color:0xf2fbff,opacity:.9}));w_pts.frustumCulled=false;w_pts.renderOrder=3;sc.add(w_pts);
  for(let i=0;i<520;i++)w_drops.push({l:0,p:w_V(0,-99,0),v:w_V(0,0,0)});
  {const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(2,2,5,5).rotateX(-Math.PI/2);g.index=b.index;g.setAttribute('position',b.attributes.position);
    for(const k of['iA','iB'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(W_ND*4),4).setUsage(THREE.DynamicDrawUsage));for(let i=0;i<W_ND;i++)w_dl.push({l:0,d:1});g.instanceCount=0;
    w_dec=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:w_WU,
      vertexShader:w_waveGLSL+'attribute vec4 iA,iB;varying vec2 q;varying vec4 k;void main(){float c=cos(iA.w),s=sin(iA.w);q=position.xz;k=iB;vec2 p=mat2(c,s,-s,c)*(q*vec2(1.,iB.w))*iA.z+iA.xy;float D=length(p-cameraPosition.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p.x,swell(p).x+.015+D*.0012,p.y,1.);}',
      fragmentShader:`uniform sampler2D tF;uniform float light;varying vec2 q;varying vec4 k;
        void main(){float r=length(q),a;if(k.y<.5){a=(smoothstep(.10,.0,abs(r-.88))+.45*smoothstep(.08,.0,abs(r-.62)))*k.x*.5;}
          else{float n=texture2D(tF,q*.33+k.z).b*.62+texture2D(tF,q*.9+k.z*1.7).b*.5;a=smoothstep(1.,.35,r)*smoothstep(.88-.36*k.x,1.12-.28*k.x,n+.12)*min(1.,k.x*1.5)*.6;}
          if(a<.004)discard;gl_FragColor=vec4(vec3(.92,.97,1.)*min(light,1.05),a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));w_dec.frustumCulled=false;w_dec.renderOrder=3;sc.add(w_dec)}
  resizeWorld();
}
function setQuality(q){
  W.quality=q;const s=q>0;if(W.renderer.shadowMap.enabled!==s){W.renderer.shadowMap.enabled=s;W.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
  resizeWorld()}
function resizeWorld(){
  const c=W.renderer.domElement,w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight,q=W.quality,pr=Math.min(devicePixelRatio||1,[.8,1.25,1.75][q]);
  W.renderer.setPixelRatio(pr);W.renderer.setSize(w,h,false);W.cam.aspect=w/h;W.cam.updateProjectionMatrix();
  if(w_rt)w_rt.dispose();const k=[.3,.5,.6][q]*pr;w_rt=new THREE.WebGLRenderTarget(Math.max(64,w*k|0),Math.max(64,h*k|0),{type:THREE.HalfFloatType,samples:q>1?2:0});w_WU.tR.value=w_rt.texture;
  if(w_fb)w_fb.dispose();const z=W.renderer.getDrawingBufferSize(new THREE.Vector2());w_fb=q>0?new THREE.FramebufferTexture(z.x,z.y):null;if(w_fb){w_fb.minFilter=w_fb.magFilter=THREE.LinearFilter}w_WU.tB.value=w_fb;w_WU.useT.value=w_fb?1:0;w_WU.res.value.copy(z)}

/* ---- Éclairage selon l'heure : [heure, zénith, horizon, soleil, intensité, ambiance] ---- */
const w_KEY=[[0,'#0a1a3c','#1c3a5e','#9dbcf0',.75,.62],[4.6,'#0d2146','#27466c','#9dbcf0',.7,.62],[5.8,'#28508c','#e08a68','#ff9a62',1.1,1],[7,'#3f7dbd','#f3c79a','#ffc890',2.5,1.5],[9.5,'#2f78c2','#c6dfec','#ffedcf',3.4,1.9],[14,'#256fbf','#bcdcee','#fff6e4',3.7,2.05],[17.3,'#3373b4','#ecd3a8','#ffd59a',3.1,1.75],[19.2,'#3a5590','#f59a5c','#ff9550',2,1.25],[20.3,'#283a72','#c4627a','#ff7a5a',.8,.95],[21.6,'#0f2450','#2b4a72','#9dbcf0',.7,.65],[24,'#0a1a3c','#1c3a5e','#9dbcf0',.75,.62]].map(k=>[k[0],w_C(k[1]),w_C(k[2]),w_C(k[3]),k[4],k[5]]);
const w_tmp=new THREE.Color(),w_tmp2=new THREE.Color(),w_gray=new THREE.Color();
function worldTick(dt,time,hour,weather,camPos){
  w_time.value=time;hour=((hour%24)+24)%24;
  const jump=w_lastPlace!==W.place;w_lastPlace=W.place;
  const tg={Ensoleillé:0,Nuageux:.62,Pluie:.9,Brume:.6}[weather]||0,mi=weather==='Brume'?1:0,e=jump?1:1-Math.exp(-dt*.5);w_over+=(tg-w_over)*e;w_mist+=(mi-w_mist)*e;
  let i=0;while(i<w_KEY.length-2&&hour>=w_KEY[i+1][0])i++;const A=w_KEY[i],B=w_KEY[i+1],u=(hour-A[0])/(B[0]-A[0]);
  const day=hour>5.6&&hour<20.4,nt=1-w_ss(4.9,6.1,hour)+w_ss(20,21.3,hour);
  w_sky.top.value.lerpColors(A[1],B[1],u);w_sky.hor.value.lerpColors(A[2],B[2],u);w_sky.sunC.value.lerpColors(A[3],B[3],u);
  const lum=w_mix(.045,.6,w_ss(5,8,hour)*(1-w_ss(18.4,21,hour)));w_gray.setRGB(lum*.86,lum*.95,lum*1.02);
  w_sky.top.value.lerp(w_tmp.copy(w_gray).multiplyScalar(.62),w_over*.92);w_sky.hor.value.lerp(w_tmp.copy(w_gray).multiplyScalar(1.05),w_over*.92);
  w_sky.cover.value=w_mix(.36,.8,w_over);w_sky.night.value=nt*(1-w_over*.8);w_sky.dim.value=1-w_over*.88;
  w_sky.cl.value.copy(w_sky.sunC.value).multiplyScalar(w_mix(.95,.1,nt)).lerp(w_tmp.copy(w_gray).multiplyScalar(1.3),.35+w_over*.6);
  w_sky.cs.value.copy(w_sky.hor.value).lerp(w_sky.top.value,.45).multiplyScalar(w_mix(.95,.75,w_over));
  const D=w_sky.sunD.value;
  if(day){const a=(hour-6)/14*Math.PI,s=Math.max(.03,Math.sin(a));D.set(Math.cos(a),s*.95,-.32-1.5*Math.max(0,(hour-15.5)/4.5)-1.5*Math.max(0,(9.5-hour)/3.5)).normalize()}else D.set(.35,.5,-.8).normalize();
  w_sun.color.copy(w_sky.sunC.value);const fade=day?w_ss(5.6,6.3,hour)*(1-w_ss(19.9,20.4,hour)):1;w_sun.intensity=w_mix(A[4],B[4],u)*(1-w_over*.8)*Math.max(.05,fade);
  const amb=w_mix(A[5],B[5],u);w_hemi.color.copy(w_sky.top.value).lerp(w_tmp.set(0xffffff),.55);w_hemi.color.lerp(w_tmp.copy(w_sky.hor.value),.3);w_hemi.groundColor.set(0x4b4a34);w_hemi.intensity=amb*(1+w_over*.35);
  const f=W.scene.fog;f.density=w_mix(.0012,.021,w_mist)+w_over*.0006;f.color.copy(w_sky.hor.value).lerp(w_sky.top.value,.12);if(w_mist>.01)w_sky.hor.value.lerp(f.color,.5);
  w_WU.fogC.value.copy(f.color);w_WU.fogD.value=f.density;w_WU.light.value=Math.min(1.25,(w_sun.intensity*Math.max(.25,D.y)+amb)*.36);
  {const E=w_SEA[W.place]||w_SEA.lac;w_WU.wA.value=E[0]*(1+w_over*.45)*(W.calm?.35:1);w_WU.wL.value=E[1];w_WU.clar.value=E[2];w_WU.wind.value=(PLACES[W.place].sea?.6:PLACES[W.place].big?.07:0)*(1+w_over*.8);w_WU.rain.value+=((weather==='Pluie'?1:0)-w_WU.rain.value)*Math.min(1,dt*.6)}
  w_sky.aur.value=PLACES[W.place].biome==='toundra'?nt*(1-w_over*.9):0;
  {const M=W.masks||[];for(let k=0;k<4;k++){const m=M[k],v=w_WU.mk.value[k];if(m){v.set(m.x,m.z,Math.sin(m.h),Math.cos(m.h));w_WU.mz.value[k].set(m.w,m.l)}else v.x=1e6}}
  if(camPos)w_water.position.set(camPos.x,0,camPos.z);
  w_WU.useR.value=W.refl&&W.quality>0?1:0;w_WU.polar.value=W.polar?1:0;w_WU.rough.value=(PLACES[W.place].sea?1.15:PLACES[W.place].big?.85:PLACES[W.place].D<4?.45:.68)*(1+w_over*.4);
  if(camPos){const s=4,x=Math.round(camPos.x/s)*s,z=Math.round(camPos.z/s)*s;w_sun.target.position.set(x,0,z);w_sun.position.set(x,0,z).addScaledVector(D,120);w_skyMesh.position.copy(camPos)}
  w_mtn.forEach((m,k)=>{m.material.color.set(['#2f4a3c','#3f5d5c','#57747c'][k]).multiplyScalar(w_mix(.12,.95,Math.min(1,amb/1.9)))});
  if(w_lampM)w_lampM.emissiveIntensity=nt*2.2;
  // pluie
  w_rain.visible=weather==='Pluie';if(w_rain.visible&&camPos){const p=w_rain.geometry.attributes.position,a=p.array,dy=dt*17;for(let k=0;k<a.length;k+=6){a[k+1]-=dy;a[k+4]-=dy;if(a[k+1]<-2){const q=18+Math.random()*2;a[k+1]+=q;a[k+4]+=q}}p.needsUpdate=true;w_rain.position.set(camPos.x,camPos.y-5,camPos.z);
    if(Math.random()<dt*22){const x=camPos.x+(Math.random()-.5)*26,z=camPos.z-Math.random()*20+4;if(height(x,z)<-.1)ring(x,z,.18)}}
  // gouttes
  const pa=w_pts.geometry.attributes.position;let any=false;w_drops.forEach((d,k)=>{if(d.l<=0)return;any=true;d.l-=dt;d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<-.35||d.l<=0){d.l=0;d.p.y=-99}pa.setXYZ(k,d.p.x,d.p.y,d.p.z)});if(any)pa.needsUpdate=true;
  w_pts.material.color.setScalar(Math.max(.25,w_WU.light.value));
  {const g=w_dec.geometry,A=g.attributes.iA.array,B=g.attributes.iB.array;let n=0;for(const q of w_dl){if(q.l<=0)continue;q.l-=dt;if(q.l<=0)continue;const u=1-q.l/q.d,k=n*4;A[k]=q.x;A[k+1]=q.z;A[k+2]=w_mix(q.s0,q.s,q.t?1-(1-u)*(1-u):u);A[k+3]=q.r;B[k]=q.l/q.d*q.o;B[k+1]=q.t;B[k+2]=q.k;B[k+3]=q.a;n++}g.instanceCount=n;w_dec.visible=n>0;g.attributes.iA.needsUpdate=g.attributes.iB.needsUpdate=true}
  w_loons.forEach(o=>{const m=o.m,a=o.a+=dt*o.w*(W.calm?.3:1);m.position.set(o.x+Math.cos(a)*o.r,waveY(o.x+Math.cos(a)*o.r,o.z+Math.sin(a)*o.r)+(W.calm?0:Math.sin(time*1.4+o.r)*.015),o.z+Math.sin(a)*o.r);m.rotation.y=-a+(o.w>0?Math.PI:0);if(Math.random()<dt*.35)ring(m.position.x,m.position.z,.5)});
  if(!W.calm)w_npcs.forEach((m,k)=>{m.rotation.y=m.userData.r+Math.sin(time*.7+k*2)*.12;m.scale.y=1+Math.sin(time*1.8+k)*.006});
}

const w_nw=new THREE.Vector3(),w_pl=new THREE.Plane(),w_cp=new THREE.Vector4(),w_q=new THREE.Vector4(),w_bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function renderFrame(){
  const r=W.renderer,c=W.cam;c.updateMatrixWorld();
  if(W.refl&&W.quality>0&&c.matrixWorld.elements[13]>.01){
    const v=w_vcam,e=c.matrixWorld,p=w_V(0,0,0).setFromMatrixPosition(e),f=w_V(0,0,-1).transformDirection(e),up=w_V(0,1,0).transformDirection(e);
    v.position.set(p.x,-p.y,p.z);v.up.set(up.x,-up.y,up.z).negate();v.up.set(-up.x,up.y,-up.z);v.lookAt(p.x+f.x,-p.y-f.y,p.z+f.z);v.updateMatrixWorld();v.projectionMatrix.copy(c.projectionMatrix);
    w_WU.mR.value.copy(w_bias).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    w_pl.set(w_nw.set(0,1,0),.02).applyMatrix4(v.matrixWorldInverse);w_cp.set(w_pl.normal.x,w_pl.normal.y,w_pl.normal.z,w_pl.constant);
    const m=v.projectionMatrix.elements;w_q.set((Math.sign(w_cp.x)+m[8])/m[0],(Math.sign(w_cp.y)+m[9])/m[5],-1,(1+m[10])/m[14]);w_cp.multiplyScalar(2/w_cp.dot(w_q));m[2]=w_cp.x;m[6]=w_cp.y;m[10]=w_cp.z+1;m[14]=w_cp.w;
    const dv=w_dec.visible;w_dec.visible=w_water.visible=false;const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(w_rt);r.clear();r.render(W.scene,v);r.setRenderTarget(null);r.shadowMap.autoUpdate=au;w_water.visible=true;w_dec.visible=dv}
  r.render(W.scene,c)}

/* ---- Construction d'un lieu ---- */
function w_inst(geo,mat,list,shadow){ // list:[{m,c}]
  const o=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((q,i)=>{o.setMatrixAt(i,q.m);if(q.c)o.setColorAt(i,q.c)});o.castShadow=!!shadow;o.receiveShadow=true;o.frustumCulled=false;w_grp.add(o);return o}
function w_mesh(geo,mat,x=0,y=0,z=0,ry=0,cast=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=cast;m.receiveShadow=true;w_grp.add(m);return m}

function w_conifer(){const L=[{g:w_cyl(.05,.2,2.4,6,true),c:'#5b4332',m:w_M(0,1,0)}],n=8;
  for(let i=0;i<n;i++){const t=i/(n-1),R=w_mix(2.15,.42,Math.pow(t,.9)),H=w_mix(2.5,1.7,t),g=new THREE.ConeGeometry(R,H,9,1,true),p=g.attributes.position,u=g.attributes.uv;
    for(let k=0;k<p.count;k++){if(p.getY(k)<0){const j=k%10,q=1+.2*Math.sin((j%9)*2.4+i*1.7);p.setX(k,p.getX(k)*q);p.setZ(k,p.getZ(k)*q);p.setY(k,p.getY(k)-(q-1)*.8)}u.setX(k,u.getX(k)*2)}
    g.computeVertexNormals();const y=1.35+t*7.6;
    L.push({g,c:(v,c)=>{const e=Math.min(1,Math.hypot(v.x,v.z)/R);c.setRGB(.17+.27*e+.08*t,.24+.31*e+.09*t,.13+.11*e+.03*t)},m:w_M((w_r()-.5)*.14,y,(w_r()-.5)*.14,(w_r()-.5)*.09,i*1.9,(w_r()-.5)*.09)})}
  return w_merge(L)}
function w_leafy(near){const L=[],bl=[[0,5.2,0,1.75],[1.05,4.1,.4,1.35],[-.95,4.4,-.5,1.4],[.2,6.7,-.2,1.15],[-.3,3.6,.9,1.1]];
  for(const[x,y,z,r]of near?bl:bl.slice(0,4)){
    const g=new THREE.IcosahedronGeometry(r*(near?.6:.98),near?1:0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const q=.82+.36*noise(p.getX(i)*1.7+x*5+9,p.getY(i)*1.7+p.getZ(i)*1.3+5);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q*1.08,p.getZ(i)*q);}
    const nn=g.attributes.normal;for(let i=0;i<p.count;i++){const v=w_V(p.getX(i),p.getY(i),p.getZ(i)).normalize();nn.setXYZ(i,v.x,v.y,v.z)}
    const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.5,.5+((i%3)-1)*.02);
    L.push({g,c:(v,c)=>c.setScalar(.66+.3*w_ss(-r,r,v.y)),m:w_M(x,y,z)});
    if(near)for(let i=0;i<32;i++){const a=w_r()*6.28,b=Math.acos(1-2*w_r()),d=w_V(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)),pg=new THREE.PlaneGeometry(1.4,1.4).applyMatrix4(w_M(0,0,0,w_r()*6,w_r()*6,w_r()*6));const N=pg.attributes.normal;for(let k=0;k<4;k++)N.setXYZ(k,d.x,d.y,d.z);const s=.85+.35*w_ss(-1,1,d.y);L.push({g:pg,c:(v,c)=>c.setScalar(s),m:new THREE.Matrix4().makeTranslation(x+d.x*r*.78,y+d.y*r*.85,z+d.z*r*.78)})}}
  return w_merge(L)}
function w_card(){const L=[];for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(5.6,8.4),N=g.attributes.normal;for(let k=0;k<4;k++)N.setXYZ(k,0,.75,.65);L.push({g,c:'#ffffff',m:w_M(0,4.1,0,0,i*Math.PI/3,0)})}return w_merge(L)}
function w_trunk(){const L=[],col=(v,c)=>{c.set(noise(v.y*9+v.x*8,v.z*14)>.66?'#4a4640':'#e9e4d8')};
  L.push({g:new THREE.CylinderGeometry(.06,.15,5.6,7,14),c:col,m:w_M(0,2.8,0,0,0,.02)});
  L.push({g:new THREE.CylinderGeometry(.03,.06,2,5,5),c:col,m:w_M(.45,3.6,.15,.1,0,-.6)});L.push({g:new THREE.CylinderGeometry(.03,.06,2,5,5),c:col,m:w_M(-.42,3.9,-.2,-.1,0,.6)});return w_merge(L)}

function w_sign(txt,w,h,bg,fg){return w_canvas(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.07})`;g.fillRect(0,Math.random()*h,w,1+Math.random()*3)}g.strokeStyle=fg;g.lineWidth=h*.035;g.strokeRect(h*.08,h*.08,w-h*.16,h-h*.16);g.fillStyle=fg;let s=h*.6;g.textAlign='center';g.textBaseline='middle';do{g.font=`800 ${s}px 'Barlow Condensed','Arial Narrow',Arial,sans-serif`;s-=2}while(g.measureText(txt).width>w*.88);g.fillText(txt,w/2,h*.54)})}

function w_cabin(shop){ // façade vers +z
  const L=[],lg=['#8a5c34','#7c512d','#94653b','#83562f'],w=5.2,d=4,n=11,r=.13;
  L.push({g:w_box(w+.7,1.6,d+.7),c:'#7d7a72',m:w_M(0,-.62,0)});L.push({g:w_box(w+.7,.14,2),c:'#9b7347',m:w_M(0,.13,d/2+1)});
  for(let i=0;i<n;i++){const y=.32+i*.235,c=lg[i%4],k=w+.55,q=d+.55;
    L.push({g:w_cyl(r,r,k,7),c,m:w_M(0,y,-d/2,0,0,Math.PI/2)});
    if(y<2.3){L.push({g:w_cyl(r,r,1.35,7),c,m:w_M(-w/2+.4,y,d/2,0,0,Math.PI/2)},{g:w_cyl(r,r,1.3,7),c,m:w_M(w/2-.42,y,d/2,0,0,Math.PI/2)},{g:w_cyl(r,r,.5,7),c,m:w_M(-1.0,y,d/2,0,0,Math.PI/2)});L.push({g:w_cyl(r,r,.6,7),c,m:w_M(.5,y,d/2,0,0,Math.PI/2)});if(y<1.05)L.push({g:w_cyl(r,r,1.3,7),c,m:w_M(1.3,y,d/2,0,0,Math.PI/2)})}
    else L.push({g:w_cyl(r,r,k,7),c,m:w_M(0,y,d/2,0,0,Math.PI/2)});
    for(const x of[-w/2,w/2])L.push({g:w_cyl(r,r,q,7),c:lg[(i+2)%4],m:w_M(x,y+.11,0,Math.PI/2,0,0)})}
  L.push({g:w_box(w-.1,2.6,d-.15),c:'#3a2a1c',m:w_M(0,1.4,-.12)});
  // porte et cadres
  L.push({g:w_box(1,2.05,.08),c:'#1f5a4a',m:w_M(-.33,1.15,d/2+.03)},{g:w_box(1.18,.1,.16),c:'#efe6d2',m:w_M(-.33,2.22,d/2+.08)});for(const x of[-.89,.23])L.push({g:w_box(.1,2.1,.16),c:'#efe6d2',m:w_M(x,1.17,d/2+.08)});L.push({g:w_sph(.045,8,6),c:'#d8b24a',m:w_M(.05,1.1,d/2+.1)});
  for(const[x,y,sx,sy]of[[1.35,1.62,1.25,1]]){for(const q of[-1,0,1])L.push({g:w_box(.07,sy+.1,.1),c:'#efe6d2',m:w_M(x+q*sx/2,y,d/2+.1)});for(const q of[-1,1])L.push({g:w_box(sx+.1,.08,.12),c:'#efe6d2',m:w_M(x,y+q*sy/2,d/2+.1)})}
  // pignons et toit
  const gs=new THREE.Shape([[-d/2-.1,0],[d/2+.1,0],[0,1.45]].map(p=>new THREE.Vector2(...p)));for(const x of[-w/2,w/2-.02])L.push({g:new THREE.ExtrudeGeometry(gs,{depth:.1,bevelEnabled:false}),c:'#8a5c34',m:w_M(x,2.85,0,0,-Math.PI/2,0).multiply(w_M(0,0,-.05))});
  const rl=3.55,an=.63;for(const s of[-1,1]){const zc=s*1.42+(s>0?.0:0),m=w_M(0,3.32,zc,s*an,0,0);L.push({g:w_box(w+1,.1,rl),c:'#b3202c',m});for(let i=0;i<13;i++)L.push({g:w_box(.05,.06,rl),c:'#8f1620',m:m.clone().multiply(w_M(-w/2-.42+i*.503,.07,0))})}
  L.push({g:w_box(w+1.05,.12,.3),c:'#8f1620',m:w_M(0,4.37,0)});
  L.push({g:w_box(.6,1.7,.6),c:'#8b8378',m:w_M(1.5,4.4,-.9)},{g:w_box(.72,.12,.72),c:'#6d665d',m:w_M(1.5,5.28,-.9)});
  for(const x of[-w/2,w/2])L.push({g:w_cyl(.08,.09,2.3,7),c:'#94653b',m:w_M(x,1.3,d/2+1.5)});
  if(shop){// cannes et bouées sur la façade, banc
    ['#1d5fa8','#b3202c','#2f7d4f'].forEach((c,i)=>L.push({g:w_cyl(.012,.03,2.2,5),c,m:w_M(-2.35+i*.2,1.3,d/2+.32,-.13,0,.02)}));
    L.push({g:new THREE.TorusGeometry(.3,.085,8,18),c:(v,c)=>c.set(Math.abs(v.x)>Math.abs(v.y)?'#d3222f':'#ffffff'),m:w_M(-1.95,1.55,d/2+.2)});
    L.push({g:w_box(1.2,.07,.4),c:'#9b7347',m:w_M(1.4,.6,d/2+.75)});for(const x of[.9,1.9])L.push({g:w_box(.08,.4,.36),c:'#7c512d',m:w_M(x,.38,d/2+.75)})}
  return w_merge(L)}

function w_person(o){const L=[],s=o.skin;
  for(const x of[-.11,.11])L.push({g:new THREE.CapsuleGeometry(.085,.6,4,8),c:o.pants,m:w_M(x,.42,0)},{g:w_box(.14,.1,.28),c:'#2c241d',m:w_M(x,.05,.05)});
  L.push({g:new THREE.CapsuleGeometry(.2,.36,5,12),c:o.shirt,m:w_M(0,1.1,0,0,0,0,1.02,1,.78)});
  for(const q of[-1,1])L.push({g:new THREE.CapsuleGeometry(.062,.26,4,8),c:o.shirt,m:w_M(q*.265,1.19,.02,.1,0,q*.22)},{g:new THREE.CapsuleGeometry(.05,.22,4,8),c:o.sleeve||s,m:w_M(q*.27,.96,.15,-1.05,0,q*-.35)},{g:w_sph(.058,8,6),c:s,m:w_M(q*.2,1.0,.29)});
  L.push({g:w_cyl(.065,.075,.12,8),c:s,m:w_M(0,1.46,0)},{g:w_sph(.135,14,12),c:s,m:w_M(0,1.62,.01,0,0,0,.94,1.12,1)},{g:w_sph(.024,6,5),c:s,m:w_M(0,1.6,.145)});
  for(const q of[-1,1])L.push({g:w_sph(.016,6,5),c:'#1c1815',m:w_M(q*.05,1.64,.128)},{g:w_box(.05,.012,.02),c:o.hair,m:w_M(q*.05,1.68,.13)},{g:w_sph(.03,6,5),c:s,m:w_M(q*.13,1.61,0)});
  if(o.stache)L.push({g:new THREE.CapsuleGeometry(.02,.085,3,6),c:o.hair,m:w_M(0,1.567,.138,0,0,Math.PI/2)});else L.push({g:w_box(.055,.012,.02),c:'#a8493f',m:w_M(0,1.55,.132)});
  L.push({g:w_sph(.142,12,8,0),c:o.hair,m:w_M(0,1.645,-.025,0,0,0,.98,1.05,.98)});
  if(o.pony)L.push({g:new THREE.CapsuleGeometry(.05,.2,4,8),c:o.hair,m:w_M(0,1.52,-.17,.25,0,0)});
  L.push({g:new THREE.SphereGeometry(.152,14,6,0,6.3,0,1.45),c:o.cap,m:w_M(0,1.665,0)},{g:w_cyl(.12,.12,.018,14),c:o.cap,m:w_M(0,1.675,.12,.12,0,0,1,1,1.05)});
  if(o.apron)L.push({g:w_box(.33,.66,.02),c:o.apron,m:w_M(0,.98,.178)},{g:w_box(.42,.03,.33),c:'#d9d9d2',m:w_M(0,1.05,.01)});
  if(o.vest)L.push({g:w_box(.13,.42,.03),c:o.vest,m:w_M(-.12,1.13,.155)},{g:w_box(.13,.42,.03),c:o.vest,m:w_M(.12,1.13,.155)});
  return w_merge(L)}

function w_stall(){const L=[],wd='#a87b4c';
  for(const x of[-1.7,1.7]){L.push({g:w_box(.1,2.5,.1),c:wd,m:w_M(x,1.25,.75)},{g:w_box(.1,2.95,.1),c:wd,m:w_M(x,1.47,-.75)})}
  L.push({g:w_box(3.5,.85,.75),c:'#e9e2d0',m:w_M(0,.42,.5)});for(let i=0;i<9;i++)L.push({g:w_box(.02,.85,.02),c:'#b8ad95',m:w_M(-1.6+i*.4,.42,.885)});L.push({g:w_box(3.6,.07,.95),c:wd,m:w_M(0,.88,.5)});L.push({g:w_box(3.5,1.2,.06),c:'#8a5c34',m:w_M(0,.6,-.78)});
  for(let i=0;i<10;i++){const x=-1.665+i*.37,c=i%2?'#ffffff':'#d3222f';L.push({g:w_box(.37,.03,2.1),c,m:w_M(x,2.76,.08,.225,0,0)},{g:w_cyl(.185,.185,.03,12,false),c,m:w_M(x,2.5,1.11,Math.PI/2,0,0)},{g:w_box(.37,.06,.03),c,m:w_M(x,2.52,1.105)})}
  for(let b=0;b<3;b++){const x=-1.1+b*1.1;L.push({g:w_box(.98,.13,.7),c:'#c79762',m:w_M(x,.98,.5,.16,0,0)});L.push({g:w_box(.9,.05,.62),c:'#eaf6fb',m:w_M(x,1.05,.5,.16,0,0)});
    for(let i=0;i<14;i++)L.push({g:new THREE.IcosahedronGeometry(.05,0),c:i%2?'#dff1f8':'#ffffff',m:w_M(x+w_rr(-.42,.42),1.08+w_rr(-.03,.03),.5+w_rr(-.28,.28),w_r()*3,w_r()*3,0)});
    for(let i=0;i<4;i++){const cc=[['#4b5a22','#d9a72c'],['#6f8f86','#dfe8e6'],['#7a4a34','#e8915c']][b],m=w_M(x-.32+i*.21,1.13,.5,.16,Math.PI/2+.12,0);
      L.push({g:w_sph(.1,10,8),c:(v,c)=>c.set(v.z>.02?cc[0]:cc[1]),m:m.clone().multiply(w_M(0,0,0,0,0,0,2.5,.42,.8))},{g:new THREE.ConeGeometry(.09,.13,4),c:cc[0],m:m.clone().multiply(w_M(.29,0,0,0,0,Math.PI/2,1,1,.35))})}}
  L.push({g:w_box(.34,.22,.3),c:'#d3222f',m:w_M(1.62,1.02,.45)},{g:w_cyl(.15,.12,.05,14),c:'#cfd6d8',m:w_M(1.62,1.18,.45)});
  return w_merge(L)}

function w_loon(){const b='#14181b',w='#f4f4ef';return w_merge([{g:w_sph(.22,14,10),c:(v,c)=>c.set(v.y<-.02?w:(noise(v.x*40+9,v.z*40+9)>.62?w:b)),m:w_M(0,.05,0,0,0,0,.85,.62,1.75)},{g:w_cyl(.05,.08,.26,8),c:(v,c)=>c.set(v.y<0&&v.y>-.1?w:b),m:w_M(0,.24,-.3,-.18,0,0)},{g:w_sph(.078,10,8),c:b,m:w_M(0,.39,-.35,0,0,0,.9,.92,1.25)},{g:new THREE.ConeGeometry(.022,.17,6),c:'#23292c',m:w_M(0,.385,-.52,-Math.PI/2,0,0)},{g:w_sph(.012,5,4),c:'#c81e1e',m:w_M(.062,.41,-.39)},{g:w_sph(.012,5,4),c:'#c81e1e',m:w_M(-.062,.41,-.39)}])}

/* LIEUX:DEBUT-LIEUX */
/* ---- végétation propre aux biomes ---- */
let w_frondT=null,w_dirtT=null,w_fallT=null;
function w_lieuxTex(){if(w_frondT)return;
  w_frondT=w_canvas(256,96,(g,w,h)=>{g.lineCap='round';for(let i=0;i<70;i++){const x=6+i*3.5,l=(h*.5-3)*Math.min(1,Math.sin(Math.min(1,(i+4)/60)*2.6)+.12),v=185+(i%5)*13;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=2.5;for(const s of[-1,1]){g.beginPath();g.moveTo(x,h/2);g.lineTo(Math.min(w-2,x+16),h/2+s*l);g.stroke()}}g.strokeStyle='#f2ecd2';g.lineWidth=4;g.beginPath();g.moveTo(0,h/2);g.lineTo(w-10,h/2);g.stroke()});
  w_dirtT=w_canvas(128,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2-1,a=y/h*6.2832,n=noise(x*.16,40+Math.cos(a)*7)*.5+noise(60+Math.sin(a)*7,x*.16+Math.cos(a)*9)*.5,rut=Math.exp(-((Math.abs(u)-.42)**2)/.012),v=205+n*60-rut*46+Math.random()*16,k=(y*w+x)*4;
    im.data[k]=v;im.data[k+1]=v*.985;im.data[k+2]=v*.96;im.data[k+3]=255*w_ss(1,.72,Math.abs(u)+(n-.5)*.38)}g.putImageData(im,0,0)});w_dirtT.wrapT=THREE.RepeatWrapping;
  w_fallT=w_canvas(64,256,(g,w,h)=>{g.fillStyle='#dcebf0';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const v=200+Math.random()*55|0;g.strokeStyle=`rgba(${v-14},${v},${v+4>255?255:v+4},.6)`;g.lineWidth=.6+Math.random()*2;const x=Math.random()*w,y=Math.random()*h,l=30+Math.random()*90;for(const Y of[y,y-h]){g.beginPath();g.moveTo(x,Y);g.lineTo(x+(Math.random()-.5)*4,Y+l);g.stroke()}}});w_fallT.wrapS=w_fallT.wrapT=THREE.RepeatWrapping}
function w_frond(L,wd,rise,drop,n=5,cw=1){ // feuille arquée partant de l'origine vers +x
  const p=[],uv=[],nm=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,x=L*Math.sin(t*1.35)/Math.sin(1.35),y=rise*Math.sin(t*2.2)-drop*t*t;for(const s of[-1,0,1]){p.push(x,y-Math.abs(s)*wd*.28*cw,s*wd*(1-.25*t));uv.push(t,.5+s*.5);nm.push(0,1,0)}if(i<n){const b=i*3;ix.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
function w_palm(){const T=[],Fd=[],H=6.4,bend=t=>1.35*t*t;for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,d=bend(b)-bend(a),r=w_mix(.21,.12,a);T.push({g:w_cyl(w_mix(.21,.12,b)*.92,r*1.08,H/7*1.03,7,true),c:(v,c)=>c.set('#a68c68').multiplyScalar(v.y>H/14*.6?.74:1+.12*noise(v.x*30,v.z*30+i)),m:w_M((bend(a)+bend(b))/2,H*(a+b)/2,0,0,0,-Math.atan2(d,H/7))})}
  for(let i=0;i<5;i++)T.push({g:new THREE.IcosahedronGeometry(.14,0),c:i%2?'#6b4a26':'#7d8a35',m:w_M(1.35+Math.cos(i*1.26)*.22,H-.12,Math.sin(i*1.26)*.22)});
  for(let i=0;i<11;i++){const u=i%2;Fd.push({g:w_frond(3.1+.4*(i%3),.62,u?.9:.45,u?1.2:2.5,4),c:(v,c)=>c.set('#5c9a36').lerp(new THREE.Color('#a6c34a'),Math.min(1,Math.hypot(v.x,v.z)/5)).multiplyScalar(u?1.05:.8),m:w_M(1.35,H+.05,0,0,i/11*6.283+.2*u,0)})}
  return[w_merge(T),w_merge(Fd)]}
function w_dead(){const L=[{g:w_cyl(.07,.24,6,7,true),c:(v,c)=>c.set(noise(v.y*5,v.x*20)>.5?'#8c857a':'#756d61'),m:w_M(0,2.8,0,.03,0,.05)}];for(let i=0;i<9;i++){const a=i*2.4,y=2.1+i*.42,l=1.9-i*.14;L.push({g:w_cyl(.015,.05,l,5,true),c:'#7d766a',m:w_M(Math.cos(a)*l*.42,y+l*.24,-Math.sin(a)*l*.42,0,a,-1.05)});if(i%2)L.push({g:w_cyl(.008,.022,.8,4,true),c:'#7d766a',m:w_M(Math.cos(a+.3)*l*.8,y+l*.62,-Math.sin(a+.3)*l*.8,0,a+.8,-.4)})}return w_merge(L)}
function w_stump(){const L=[{g:w_cyl(.24,.36,.9,10,true),c:'#6a5a45',m:w_M(0,.35,0)},{g:w_cyl(.24,.24,.03,10),c:'#b0966c',m:w_M(0,.81,0,.1,0,.06)}];for(let i=0;i<5;i++)L.push({g:w_cyl(.05,.12,.8,5,true),c:'#5b4d3b',m:w_M(Math.cos(i*1.3)*.32,-.02,Math.sin(i*1.3)*.32,-Math.sin(i*1.3)*.7,0,Math.cos(i*1.3)*.7)});return w_merge(L)}
function w_log(){return w_merge([{g:w_cyl(.19,.26,3.8,10,true),c:(v,c)=>c.set(v.x>.08?'#6f8a3f':noise(v.y*4,v.z*12)>.5?'#6d5a45':'#5a4a39'),m:w_M(0,.18,0,0,0,Math.PI/2)},{g:w_cyl(.19,.19,.02,10),c:'#c2a878',m:w_M(-1.9,.18,0,0,0,Math.PI/2)},{g:w_cyl(.26,.26,.02,10),c:'#c2a878',m:w_M(1.9,.18,0,0,0,Math.PI/2)},{g:w_cyl(.03,.06,.7,6,true),c:'#5a4a39',m:w_M(.4,.55,.1,.4,0,-.4)}])}
function w_conFar(){const L=[{g:w_cyl(.08,.16,1.6,4,true),c:'#5b4332',m:w_M(0,.7,0)}];for(let i=0;i<5;i++){const t=i/4;L.push({g:new THREE.ConeGeometry(w_mix(1.75,.6,t),w_mix(2.5,1.7,t),7,1,true),c:(v,c)=>{const e=v.y<0?1:.35;c.setRGB(.17+.24*e+.06*t,.24+.28*e+.07*t,.13+.09*e)},m:w_M(0,w_mix(1.9,7.3,t),0,0,i*.7,0)})}const g=w_merge(L),p=g.attributes.position,N=g.attributes.normal;for(let i=0;i<p.count;i++){const v=w_V(p.getX(i),1.1,p.getZ(i)).normalize();N.setXYZ(i,v.x,v.y,v.z)}return g}
function w_fern(){const L=[];for(let i=0;i<6;i++)L.push({g:w_frond(.72,.17,.42,.38,2),c:'#ffffff',m:w_M(0,0,0,0,i*1.05,0,.8+.1*(i%3))});return w_merge(L)}
function w_flower(){const L=[];for(let k=0;k<3;k++){const x=(k-1)*.13,z=k%2*.12,h=.28+k*.06;L.push({g:w_cyl(.005,.007,h,3,true),c:'#5b7a30',m:w_M(x,h/2,z)},{g:new THREE.ConeGeometry(.06,.03,6,1,true),c:'#ffffff',m:w_M(x,h,z,Math.PI,0,0)},{g:new THREE.ConeGeometry(.024,.02,5,1,true),c:'#f0c832',m:w_M(x,h+.014,z)})}const g=w_merge(L),N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,.15);return g}
function w_bush(){const L=[];for(let i=0;i<7;i++){const a=i*.9,g=new THREE.PlaneGeometry(1.1,1);const N=g.attributes.normal;for(let k=0;k<4;k++)N.setXYZ(k,.2,.95,.2);L.push({g,c:'#ffffff',m:w_M(Math.cos(a*2)*.22,.42,Math.sin(a*2)*.22,-.25,a,0)})}return w_merge(L)}
function w_inuk(){const c=['#8f8c86','#7b7973','#a19c93'],b=(w,h,d,x,y,z,i,r=.04)=>({g:w_box(w,h,d),c:c[i],m:w_M(x,y,z,r*(i-1),r*2*(i-1),r*(1-i))});return w_merge([b(.42,.95,.5,-.42,.48,0,0),b(.42,.95,.5,.42,.48,0,1),b(1.6,.3,.6,0,1.1,0,2),b(.9,.42,.55,0,1.45,0,0),b(2.1,.27,.5,0,1.8,0,1),b(.6,.24,.45,0,2.05,0,2),b(.42,.42,.42,0,2.38,0,0,.08)])}
function w_hut(){const L=[],n=8;for(let i=0;i<n;i++){const a=i/n*6.283;L.push({g:w_cyl(.07,.09,2.4,7),c:'#8b6a42',m:w_M(Math.cos(a)*2.1,1.2,Math.sin(a)*2.1)})}
  for(let k=0;k<3;k++)L.push({g:new THREE.ConeGeometry(3.05-k*.75,1.3,18,2,true),c:(v,c)=>c.set('#c9a45a').multiplyScalar(.72+.42*noise(Math.atan2(v.z,v.x)*14,v.y*3+k)),m:w_M(0,2.75+k*.62,0)});
  L.push({g:w_cyl(2.4,2.5,.16,18),c:'#b08c5c',m:w_M(0,.06,0)});for(let i=0;i<5;i++){const a=-1+i*.5;L.push({g:w_box(.75,1,.14),c:'#94683a',m:w_M(Math.sin(a)*1.75,.6,Math.cos(a)*1.75,0,a,0)},{g:w_box(.85,.07,.42),c:'#d6b27a',m:w_M(Math.sin(a)*1.75,1.13,Math.cos(a)*1.75,0,a,0)})}return w_merge(L)}
function w_tent(){const s=new THREE.Shape([[-1.7,0],[-1.55,1.1],[0,2.4],[1.55,1.1],[1.7,0]].map(p=>new THREE.Vector2(...p)));return w_merge([{g:new THREE.ExtrudeGeometry(s,{depth:4,bevelEnabled:false}),c:(v,c)=>c.set('#efe6cf').multiplyScalar(.85+.2*noise(v.x*2,v.z*2+v.y)),m:w_M(0,0,-2)},{g:w_box(.9,1.6,.05),c:'#7a4a2a',m:w_M(0,.8,2.03)},{g:w_cyl(.07,.07,1.5,8),c:'#3b3f42',m:w_M(.8,2.4,-1)}])}

/* ---- recherche de chemin entre les quais (A* sur grille de 6 m) ---- */
function w_paths(S,av){
  const G=150,q=900/G,H=new Float32Array(G*G),C=new Float32Array(G*G),X=i=>-450+(i+.5)*q;
  for(let j=0;j<G;j++)for(let i=0;i<G;i++)H[j*G+i]=height(X(i),X(j));
  for(let j=1;j<G-1;j++)for(let i=1;i<G-1;i++){const k=j*G+i,x=X(i),z=X(j),h=H[k],g=Math.hypot(H[k+1]-H[k-1],H[k+G]-H[k-G])/(2*q),s=S(x,z);
    C[k]=h<.38||g>.5||Math.hypot(x,z)>420||av.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2])?0:1+g*9+(s<5?3:0)+Math.abs(Math.min(s,90)-15)*.022+1.2*noise(x*.05,z*.05)}
  const cell=(x,z)=>{let b=-1,bd=1e9;const i0=Math.floor((x+450)/q),j0=Math.floor((z+450)/q);for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){const a=i0+i,c=j0+j;if(a<1||c<1||a>G-2||c>G-2||!C[c*G+a])continue;const d=Math.hypot(X(a)-x,X(c)-z);if(d<bd){bd=d;b=c*G+a}}return b};
  const find=(a,b)=>{const s=cell(a.x,a.z),e=cell(b.x,b.z);if(s<0||e<0)return null;
    const D=new Float32Array(G*G).fill(1e9),V=new Int32Array(G*G).fill(-1),hp=[[0,s]];D[s]=0;const ei=e%G,ej=e/G|0;
    const push=v=>{hp.push(v);let i=hp.length-1;while(i){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}},pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let m=i,A=2*i+1;if(A<hp.length&&hp[A][0]<hp[m][0])m=A;if(A+1<hp.length&&hp[A+1][0]<hp[m][0])m=A+1;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
    const go=(k,n,c)=>{const d=D[k]+c;if(d<D[n]){D[n]=d;V[n]=k;push([d+Math.hypot(n%G-ei,(n/G|0)-ej),n])}};
    let bA=-1,bB=-1;if(w_bridge){bA=cell(w_bridge.x,w_bridge.z0-3);bB=cell(w_bridge.x,w_bridge.z1+3)}
    const seen=new Uint8Array(G*G);while(hp.length){const k=pop()[1];if(k===e)break;if(seen[k])continue;seen[k]=1;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(i||j){const n=k+j*G+i;if(C[n]&&(!i||!j||C[k+i]&&C[k+j*G]))go(k,n,Math.hypot(i,j)*(C[n]+C[k])/2)}
      if(k===bA)go(k,bB,12);if(k===bB)go(k,bA,12)}
    if(D[e]>1e8)return null;let p=[],k=e;while(k>=0){p.push([X(k%G),X(k/G|0)]);if((k===bA&&V[k]===bB)||(k===bB&&V[k]===bA)){const B=w_bridge,A=k===bA;p.push([B.x,A?B.z0-1:B.z1+1],[B.x,A?B.z0+8:B.z1-8],[B.x,A?B.z1-8:B.z0+8],[B.x,A?B.z1+1:B.z0-1])}k=V[k]}
    p.reverse();p[0]=[a.x,a.z];p[p.length-1]=[b.x,b.z];
    for(let r=0;r<3;r++){const n=[p[0]];for(let i=0;i<p.length-1;i++){const[A,B]=[p[i],p[i+1]];n.push([A[0]*.75+B[0]*.25,A[1]*.75+B[1]*.25],[A[0]*.25+B[0]*.75,A[1]*.25+B[1]*.75])}n.push(p[p.length-1]);p=n}
    const o=[p[0]];let c=0;for(let i=1;i<p.length;i++){let[ax,az]=p[i-1],[bx,bz]=p[i],l=Math.hypot(bx-ax,bz-az),t=1.2-c;while(t<l){o.push([ax+(bx-ax)*t/l,az+(bz-az)*t/l]);t+=1.2}c=l-(t-1.2)}o.push(p[p.length-1]);return o};
  return find}
function w_stamp(list){w_tr=new Float32Array(450*450).fill(9);for(const p of list)for(let n=1;n<p.length;n++){const[ax,az]=p[n-1],[bx,bz]=p[n],L=(bx-ax)**2+(bz-az)**2||1,i0=Math.round((ax+450)/2),j0=Math.round((az+450)/2);
  for(let j=j0-3;j<=j0+3;j++)for(let i=i0-3;i<=i0+3;i++){if(i<0||j<0||i>449||j>449)continue;const x=i*2-450,z=j*2-450,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/L)),d=Math.hypot(x-ax-(bx-ax)*t,z-az-(bz-az)*t),k=j*450+i;if(d<w_tr[k])w_tr[k]=d}}}

/* ---- quais ---- */
function w_dockMesh(d,style,lamp,sign,add,noShelter){ // repère local : -z vers l'eau, origine à la rive
  const g=new THREE.Group();g.position.set(d.x,0,d.z);g.rotation.y=Math.atan2(-d.dx,-d.dz);w_grp.add(g);
  const y=d.y,w=d.w,L=[],len=d.len+2,zc=1-d.len/2,at=(x,z)=>w_gh(d.x-d.dz*x-d.dx*z,d.z+d.dx*x-d.dz*z);
  const P=(geo,c,x,yy,z,a=0,b=0,e=0)=>L.push({g:geo,c,m:w_M(x,yy,z,a,b,e)});
  const plk=(cs,st=.2)=>{for(let i=0,n=Math.floor(len/st);i<n;i++)P(w_box(w,.05,st-.015),cs[w_r()*cs.length|0],w_rr(-.02,.02),y-.03,2-.1-i*st,0,w_rr(-.008,.008),0)};
  const pile=(x,z,r,tp,cT,cB)=>{const dp=Math.min(12,Math.max(.4,-at(x,z))),h=dp+y+tp+.6;P(w_cyl(r*.92,r,h,9),(v,c)=>c.set(v.y>h/2-.05?cT:cB),x,(y+tp-dp-.6)/2,z)};
  if(style==='pierre'){for(let i=0,n=Math.ceil(len/3);i<n;i++){const z=2-(i+.5)*len/n,dp=Math.min(9,Math.max(.6,-at(0,z)+.5));P(w_box(w,dp+y,len/n-.02,1),(v,c)=>c.set(v.y>(dp+y)/2-.02?'#b7b2a6':'#8f8b81').multiplyScalar(.9+.2*noise(v.x*3+i,v.z*2)),0,(y-dp)/2,z)}
    for(const s of[-1,1])P(w_box(.22,.16,len),'#a39d90',s*(w/2-.11),y+.08,zc);for(let z=0;z>-d.len+3.8;z-=4.4)for(const s of[-1,1]){P(new THREE.TorusGeometry(.32,.12,7,14),'#23282b',s*(w/2+.08),y-.42,z-1.5,0,Math.PI/2,0);P(w_cyl(.1,.13,.34,10),'#30383c',s*(w/2-.3),y+.17,z-3.4);P(w_cyl(.16,.16,.07,10),'#30383c',s*(w/2-.3),y+.36,z-3.4)}}
  else if(style==='flottant'){plk(['#c4c7c2','#b6bab5','#cfd2cc']);for(let z=.2;z>-d.len+.8;z-=2.4)for(const s of[-1,1])P(w_cyl(.24,.24,1.7,12),'#2f6fa8',s*(w/2-.35),y-.26,z-1,Math.PI/2);for(const s of[-1,1]){P(w_box(.07,.16,len),'#8d979b',s*(w/2-.02),y-.05,zc);for(const z of[-3,-d.len+1])pile(s*(w/2+.14),z,.06,.95,'#c9d0d2','#7f898d')}}
  else{plk(style==='passerelle'?['#9c9485','#8d8576','#aaa292']:['#b08a5e','#a37d52','#bb9669','#9a7549']);for(const s of[-.42,0,.42])P(w_box(.1,.16,len),'#7a5a38',s*w,y-.14,zc);
    const tp=style==='passerelle'?.95:.32;for(let z=-d.len+.15;z<.6;z+=2.9)for(const s of[-1,1])pile(s*(w/2+.02),z,.095,tp,style==='passerelle'?'#8d8576':'#e9e4d6','#7d6243');
    if(style==='passerelle')for(const s of[-1,1])for(const h of[.5,.92])P(w_box(.06,.08,d.len-2.2),'#8d8576',s*(w/2+.02),y+h,-d.len/2-.3)}
  // échelle, taquets
  P(w_box(.07,1.5,.07),'#b9c1c4',w/2+.09,y-.35,-d.len+1.2);P(w_box(.07,1.5,.07),'#b9c1c4',w/2+.09,y-.35,-d.len+1.7);for(let i=0;i<4;i++)P(w_box(.05,.05,.5),'#b9c1c4',w/2+.09,y-.9+i*.33,-d.len+1.45);
  for(const z of[4,9])if(z<d.len)P(w_box(.07,.07,.32),'#3d4548',-w/2+.15,y+.08,-d.len+z);
  P(w_cyl(.17,.13,.3,14,true),'#d3222f',-w/2+.28,y+.15,-d.len+5.6);P(w_cyl(.155,.14,.02,14),'#3b6a72',-w/2+.28,y+.24,-d.len+5.6);P(w_box(.42,.2,.24),'#2f7d4f',-w/2+.3,y+.1,-d.len+6.3,0,.15);P(w_box(.44,.05,.26),'#205a38',-w/2+.3,y+.22,-d.len+6.3,0,.15);
  // lanternes au bout et à la rive
  const lp=[[w/2-.12,-d.len+.35,y],[-w/2-.75,1.6,at(-w/2-.75,1.6)]];for(const[x,z,b]of lp){P(w_cyl(.035,.05,1.9,7),'#2c3a3e',x,b+.95,z);P(w_box(.26,.05,.26),'#2c3a3e',x,b+2.17,z);P(w_cyl(.03,.12,.12,4),'#2c3a3e',x,b+2.24,z);const m=new THREE.Mesh(w_box(.17,.24,.17),lamp);m.position.set(x,b+2.02,z);g.add(m)}
  // panneau
  const px=w/2+1.15,pz=2.6,pb=at(px,pz);for(const s of[-1,1])P(w_cyl(.05,.06,2.2,7),'#6b4d30',px+s*.85,pb+1,pz);P(w_box(2.1,.08,.16),'#6b4d30',px,pb+2.12,pz);
  const sg=new THREE.Mesh(w_box(1.86,.52,.07),sign(d.n));sg.position.set(px,pb+1.72,pz);sg.castShadow=true;g.add(sg);
  {const c=-d.dz,s=-d.dx,at2=(u,v)=>[d.x+u*c+v*s,d.z-u*s+v*c];for(const q of[-.85,.85])w_addSolid(...at2(px+q,pz),.1);for(const[x,z]of lp)w_addSolid(...at2(x,z),.07);if(!noShelter)w_addBox(d.x,d.z,c,s,-w/2-2.6-.97,5.2+.12,-w/2-2.6+.97,5.2+.64)}
  // abri ou banc
  if(!noShelter){const ab=d.i%2===1,ax=-w/2-2.6,az=5.2,b=at(ax,az)+.02;if(ab){for(const[x,z]of[[-1.5,-.9],[1.5,-.9],[-1.5,.9],[1.5,.9]])P(w_box(.12,2.5,.12),'#7a5636',ax+x,b+1.15,az+z);P(w_box(3.7,.09,1.6),'#a8322b',ax,b+2.62,az-.68,.42);P(w_box(3.7,.09,1.6),'#a8322b',ax,b+2.62,az+.68,-.42);P(w_box(3.2,1.1,.07),'#9a7549',ax,b+.75,az+.9);{const c=-d.dz,s=-d.dx;for(const[u,v]of[[-1.5,-.9],[1.5,-.9]])w_addSolid(d.x+(ax+u)*c+(az+v)*s,d.z-(ax+u)*s+(az+v)*c,.09);w_addBox(d.x,d.z,c,s,ax-1.62,az+.84,ax+1.62,az+.97);w_addBox(d.x,d.z,c,s,ax-1.9,az-1,ax+1.9,az+1,1)}}
    P(w_box(1.9,.07,.42),'#b58a55',ax,b+.48,az+.35);P(w_box(1.9,.34,.06),'#b58a55',ax,b+.82,az+.58,.15);for(const s of[-.8,.8])P(w_box(.08,.5,.4),'#4a4f50',ax+s,b+.23,az+.35)}
  const m=new THREE.Mesh(w_merge(L),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;g.add(m)}

const w_TARGET={ // repères des quais secondaires : point de départ sur terre et direction de recherche
  lac:[{a:2.8},{a:-1.45},{a:.2}],marais:[{a:2.75},{a:.1}],riviere:[{x:-122,s:1},{x:160,s:1},{x:42,s:-1}],
  reservoir:[{a:2.75},{a:.35},{c:[95,40],d:[-.5,-1]}],fjord:[{x:178,s:1},{h:1}],
  estuaire:[{x:150,s:1},{x:-118,s:1},{x:-245,s:1}],toundra:[{a:2.95},{a:-1.25}],tropique:[{x:-150,s:1},{x:185,s:1},{x:82,s:1}]};
const w_STYLE={lac:['bois','bois','flottant','passerelle'],marais:['bois','passerelle','bois'],riviere:['bois','pierre','bois','flottant'],reservoir:['bois','pierre','bois','flottant'],fjord:['pierre','bois','passerelle'],estuaire:['bois','pierre','flottant','pierre'],toundra:['bois','flottant','bois'],tropique:['bois','flottant','passerelle','bois']};

function buildPlace(id){
  W.place=id;const P=PLACES[id],sc=W.scene,S=w_S[id],BI=P.biome;w_seed=({lac:71,riviere:1213,reservoir:3391,estuaire:907,marais:455,fjord:6007,toundra:2718,tropique:8191}[id]);w_lieuxTex();
  if(w_grp){sc.remove(w_grp);w_grp.traverse(o=>{if(o.userData.keep)return;if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.isSkinnedMesh)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(m.map&&m.userData.own)m.map.dispose();m.dispose()})})}
  if(w_WU.tH.value)w_WU.tH.value.dispose();
  w_grp=new THREE.Group();sc.add(w_grp);w_mtn=[];w_loons=[];w_npcs=[];w_ppl=[];w_anim=[];w_HH=null;w_ramps=[];w_bridge=null;w_tr=null;w_solid=new Map();w_build=[];W.spots=[];w_dredge=[];
  W.casinoF=null;w_box2=[];w_flr=[];W.shopPos.set(9999,0,0);W.marketPos.set(9999,0,0);
  /* emplacement des quais */
  let z0=0;while(height(0,z0)>.4&&z0<400)z0+=.25;while(height(0,z0)<=.4&&z0<430)z0+=.25;
  const dk=W.dock;dk.x=0;dk.z0=z0;dk.z1=z0-(id==='riviere'?12.5:15.5);
  W.docks=[{i:0,n:P.docks[0],x:0,z:z0,dx:0,dz:-1,len:z0-dk.z1,w:dk.w,y:dk.y,ex:0,ez:dk.z1,main:true}];
  w_TARGET[id].forEach((t,k)=>{let x,z,dx,dz;
    if(t.c){[x,z]=t.c;const l=Math.hypot(...t.d);dx=t.d[0]/l;dz=t.d[1]/l}else if(t.h){x=-420;z=w_fjC(-262);dx=1;dz=0}
    else if(t.s){x=t.x;z=t.s*430;dx=0;dz=-t.s}else{x=Math.cos(t.a)*430;z=Math.sin(t.a)*430;dx=-Math.cos(t.a);dz=-Math.sin(t.a)}
    for(let i=0;i<1800&&height(x,z)>.45;i++){x+=dx*.25;z+=dz*.25}
    let bx=dx,bz=dz,bs=-1e9;const a0=Math.atan2(dz,dx);for(let i=-7;i<=7;i++){const a=a0+i*.13,c=Math.cos(a),s=Math.sin(a);let v=-Math.abs(i)*.12;for(const r of[8,14,20,28])v+=Math.min(6,-height(x+c*r,z+s*r));if(v>bs){bs=v;bx=c;bz=s}}
    let len=10;while(len<30&&height(x+bx*len,z+bz*len)>-2.3)len+=.5;const st=w_STYLE[id][k+1],w=st==='pierre'?3.6:st==='passerelle'?1.8:2.3;
    W.docks.push({i:k+1,n:P.docks[k+1],x,z,dx:bx,dz:bz,len,w,y:st==='flottant'?.5:st==='pierre'?.95:.7,ex:x+bx*len,ez:z+bz*len,main:false})});
  const nd=(x,z)=>{let m=1e9;for(const d of W.docks){const u=Math.max(-8,Math.min(d.len+7,(x-d.x)*d.dx+(z-d.z)*d.dz));m=Math.min(m,Math.hypot(x-d.x-d.dx*u,z-d.z-d.dz*u))}return m};
  const clear=(x,z)=>Math.hypot(x*.8,z-z0-8)<17||(Math.abs(x)<7&&z<z0+26&&z>z0-30)||nd(x,z)<8;
  if(id==='riviere'){const bx=-86,c=30*Math.sin(bx*.012)+14*Math.sin(bx*.031);let a=c,b=c;while(height(bx,a)<.75&&a>c-150)a-=.5;while(height(bx,b)<.75&&b<c+150)b+=.5;w_bridge={x:bx,z0:a-6,z1:b+6,w:4.6,y:4.1,r:24,y0:height(bx,a-6)+.05,y1:height(bx,b+6)+.05}}
  w_dredge=W.docks.slice(1).map(d=>[d.ex+d.dx*2.5,d.ez+d.dz*2.5]);
  /* sentiers */
  const sx=-9.5,sz=z0+10.5,mx=8,mz=z0+7.5,inl=d=>({x:d.x-d.dx*4.5,z:d.z-d.dz*4.5}),find=w_paths(S,[[sx,sz,5],[mx,mz,4]]),TR=[];
  W.docks[0].land=true;for(let i=1;i<W.docks.length;i++){const d=W.docks[i];d.land=false;let bp=null;for(let j=0;j<i;j++)if(W.docks[j].land){const p=find(inl(W.docks[j]),inl(d));if(p&&(!bp||p.length<bp.length))bp=p}if(bp){TR.push(bp);d.land=true}}
  // belvédère : point haut accessible près d'un sentier
  const views=[];{let best=[];for(let i=0;i<700;i++){const x=w_rr(-300,300),z=w_rr(-300,330),s=S(x,z);if(s<18||s>95||Math.hypot(x,z)>390)continue;const h=height(x,z);if(h<5||h>60||Math.hypot(height(x+4,z)-h,height(x,z+4)-h)/4>.35)continue;best.push([h-Math.abs(s-40)*.12-Math.hypot(x,z-z0)*.02,x,z])}best.sort((a,b)=>b[0]-a[0]);
    for(const[,x,z]of best.slice(0,60)){if(views.length>1)break;if(views.some(v=>Math.hypot(v.x-x,v.z-z)<130))continue;let from=inl(W.docks[0]),bd=1e9;for(const p of TR)for(let i=0;i<p.length;i+=6){const d=Math.hypot(p[i][0]-x,p[i][1]-z);if(d<bd){bd=d;from={x:p[i][0],z:p[i][1]}}}const p=find(from,{x,z});if(p&&p.length<230){TR.push(p);views.push({x,z,p})}}}
  w_stamp(TR);
  const cl2=(x,z)=>clear(x,z)||w_tr[Math.min(449,Math.max(0,Math.round((z+450)/2)))*450+Math.min(449,Math.max(0,Math.round((x+450)/2)))]<3.2;
  /* terrain */
  const N=w_N,st=w_st,g=new THREE.PlaneGeometry(900,900,N,N).rotateX(-Math.PI/2),p=g.attributes.position,HF=new Uint16Array((N+1)*(N+1)),HH=new Float32Array((N+1)*(N+1)),col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const h=height(p.getX(i),p.getZ(i));HH[i]=h;p.setY(i,h);HF[i]=THREE.DataUtils.toHalfFloat(h)}w_HH=HH;
  g.computeVertexNormals();const nn=g.attributes.normal,c=new THREE.Color(),c2=new THREE.Color(),snow=w_C('#f3f8fb'),ice=w_C('#9fd0e6');
  const[sa,gr,fo,ro]={foret:['#c9b283','#6f9440','#40562c','#85827a'],marais:['#6d6242','#7c8a42','#4d5a2c','#6b6455'],automne:['#a3957a','#8a8a3c','#7a5a2e','#85827a'],boreal:['#a3957a','#667a3c','#40562c','#85827a'],fjord:['#8f8b80','#64813f','#3d5530','#77757a'],cote:['#b3a78e','#6f9440','#40562c','#85827a'],toundra:['#9b9484','#8c8a4a','#9a6b3c','#8b8a86'],tropique:['#f3e6c4','#79a844','#4c7a30','#a89c86']}[BI];
  const cS=w_C(sa),cG=w_C(gr),cF=w_C(fo),cR=w_C(ro),cU=w_C(P.shal).lerp(w_C(BI==='tropique'?'#fff2d2':'#8a7d58'),.55),cD=w_C('#1c2a26'),cT=w_C(BI==='tropique'?'#e2cd9c':BI==='marais'?'#75633f':'#9a7d55');
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=HH[i],n=fbm(x*.05,z*.05),s=S(x,z);
    if(h<0){c.lerpColors(cS,cU,w_ss(0,-.9,h));if(BI==='tropique'&&h>-9&&noise(x*.09,z*.09)>.62)c.lerp(c2.set(['#c86a5a','#8a7a4a','#d99a5a'][(x*7+z*3&3)%3]),.55);c.lerp(cD,w_ss(-1,BI==='tropique'?-30:-7,h))}
    else{const w=BI==='tropique'?w_ss(1.1,2,h+(n-.5)*.6):w_ss(.22,.75,h+(n-.5)*.5);c.lerpColors(cS,cG,w);
      if(BI==='toundra'){c.lerp(cF,w_ss(.5,.72,fbm(x*.03+9,z*.03))*w);c.lerp(c2.set('#b8bfa0'),w_ss(.55,.75,noise(x*.08,z*.08+50))*.6*w);const gl=w_ss(50,75,s)*w_ss(.5,.8,-z/(Math.hypot(x,z)+1));c.lerp(snow,w_ss(24,34,h+(n-.5)*14)*w_ss(.6,.85,nn.getY(i)));if(gl)c.lerp(c2.copy(snow).lerp(ice,w_ss(.95,.75,nn.getY(i))+.35*noise(x*.1,z*.02)),gl)}
      else c.lerp(cF,w_ss(9,30,s+(n-.5)*16)*(clear(x,z)?0:.9));c.multiplyScalar(.82+.36*n);c.lerp(cT,trail(x,z)*.55)}
    const ny=nn.getY(i);if(BI==='fjord'){c.lerp(c2.copy(cR).multiplyScalar(.72+.5*noise(x*.05+z*.04,h*.16)),w_ss(.88,.68,ny));if(ny<.8&&noise(h*.3,x*.02)>.72)c.lerp(cF,.45)}else if(!(BI==='toundra'&&h>22))c.lerp(cR,w_ss(.9,.72,ny));col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  w_mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,map:w_groundT}),0,0,0,0,false);
  const ht=new THREE.DataTexture(HF,N+1,N+1,THREE.RedFormat,THREE.HalfFloatType);ht.minFilter=ht.magFilter=THREE.LinearFilter;ht.needsUpdate=true;
  w_WU.tH.value=ht;w_WU.hN.value=N+1;w_WU.hS.value=st;w_WU.deep.value.set(P.deep);w_WU.shal.value.set(P.shal);w_WU.cur.value=P.cur||0;w_WU.sea.value=P.sea?1:0;
  const gh=w_gh,lam=()=>new THREE.MeshLambertMaterial({vertexColors:true}),lam2=()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  /* montagnes */
  [[620,95,3.1],[900,170,2.1],[1350,300,1.4]].forEach(([R,H,fq],k)=>{const n=220,v=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,q=Math.cos(a),s=Math.sin(a);let h=0,am=1,ff=fq;for(let o=0;o<5;o++){h+=am*(1-Math.abs(noise(q*ff+k*9+20,s*ff+30)*2-1));am*=.47;ff*=2.1}
      h=H*P.mtn*(.1+.62*Math.pow(h/1.75,1.7));if(id==='estuaire'||id==='tropique')h=h*w_ss(-.02,.5,s)-6;if(id==='fjord')h*=w_ss(1.02,.9,q);v.push(q*R,-8,s*R,q*R,h,s*R);if(i<n){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setIndex(ix);const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));w_grp.add(m);w_mtn.push(m)});
  if(id==='estuaire'){ // rive nord, à peine visible
    const v=[],ix=[];for(let i=0;i<=60;i++){const x=-1500+i*50;v.push(x,-5,-1650,x,8+70*fbm(i*.13,4)*w_ss(0,14,i)*w_ss(60,40,i),-1650);if(i<60){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setIndex(ix);const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false,transparent:true,opacity:.3}));w_grp.add(m);w_mtn.length=2;w_mtn.push(m)}
  /* sentiers : ruban de terre */
  if(TR.length){const v=[],uv=[],ix=[],nm=[];let b=0;for(const q of TR){let L=0;for(let i=0;i<q.length;i++){const[x,z]=q[i],A=q[Math.max(0,i-2)],B=q[Math.min(q.length-1,i+2)];let dx=B[0]-A[0],dz=B[1]-A[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const on=w_brY(x,z)!==null;
        for(let k=0;k<5;k++){const o=(k/4-.5)*4.2,X=x-dz*o,Z=z+dx*o;v.push(X,on?gh(X,Z)-3:gh(X,Z)+.045,Z);uv.push(k/4,L/5);nm.push(0,1,0)}
        if(i)for(let k=0;k<4;k++){const a=b+(i-1)*5+k;ix.push(a,a+1,a+5,a+1,a+6,a+5)}if(i<q.length-1)L+=Math.hypot(q[i+1][0]-x,q[i+1][1]-z)}b+=q.length*5}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));G.setIndex(ix);
    const m=w_mesh(G,new THREE.MeshLambertMaterial({map:w_dirtT,color:cT,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,0,0,0,false);m.renderOrder=-1}
  /* sauts */
  {const R=[];for(const q of TR)for(let i=30;i<q.length-30&&w_ramps.length<7;i+=7){const[x,z]=q[i],a=q[i-7],b=q[i+7],d1=[x-a[0],z-a[1]],d2=[b[0]-x,b[1]-z],l1=Math.hypot(...d1),l2=Math.hypot(...d2);if(w_brY(x,z)!==null||nd(x,z)<30||(d1[0]*d2[0]+d1[1]*d2[1])/(l1*l2)<.985||w_ramps.some(r=>Math.hypot(r.x-x,r.z-z)<75)||Math.abs(gh(a[0],a[1])-gh(b[0],b[1]))>1.1)continue;const dx=d2[0]/l2,dz=d2[1]/l2;w_ramps.push({x,z,dx,dz,y:gh(x,z)})}
    for(const r of w_ramps){const s=new THREE.Shape([[-5,-.5],[-5,0],[0,1.05],[5,0],[5,-.5]].map(p=>new THREE.Vector2(...p)));R.push({g:new THREE.ExtrudeGeometry(s,{depth:3.2,bevelEnabled:false}).translate(0,0,-1.6),c:(v,c)=>c.copy(cT).multiplyScalar(.75+.4*noise(v.x*2+r.x,v.z*2+v.y)),m:w_M(r.x,r.y+.03,r.z,0,Math.atan2(-r.dz,r.dx),0)})}if(R.length)w_mesh(w_merge(R),lam())}
  /* boutique et marché */
  const face=(x,z)=>Math.atan2(-x*.9,(z0-5)-z);
  const add=(par,geo,mat,x=0,y=0,z=0,ry=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;par.add(m);return m};
  w_lampM=new THREE.MeshLambertMaterial({color:'#9fc3cc',emissive:'#ffc46a',emissiveIntensity:0});
  const sgm=(t,w,h,bg,fg)=>{const m=new THREE.MeshLambertMaterial({map:w_sign(t,w,h,bg,fg)});m.userData.own=1;return m},sign=n=>sgm(n.toUpperCase(),1024,286,P.sea?'#173f5c':'#2f4a34','#f6f1e2');
  const pm=lam(),npc=(par,who,old,x,y,z)=>{if(typeof personMesh==='function'){const m=personMesh(who);m.position.set(x,y,z);m.rotation.y=Math.PI;par.add(m);w_ppl.push(m);return m}const m=add(par,w_person(old),pm,x,y,z);m.userData.r=0;w_npcs.push(m);return m};
  const sh=new THREE.Group();sh.position.set(sx,gh(sx,sz)+.12,sz);sh.rotation.y=face(sx,sz);w_grp.add(sh);
  const J={skin:'#e8b48e',hair:'#7a3b1c',shirt:'#c8442f',sleeve:'#c8442f',vest:'#5f6b3a',pants:'#33475e',cap:'#1f5a4a',pony:1},M={skin:'#dca27c',hair:'#8d8a84',shirt:'#2f5d8a',pants:'#3b3a38',cap:'#20262b',apron:'#f6f4ec',stache:1};
  if(typeof shopMesh==='function'){const m=shopMesh();sh.add(m);w_ppl.push(m)}else{add(sh,w_cabin(true),lam());add(sh,new THREE.PlaneGeometry(1.2,.95),w_lampM,1.35,1.62,2.09);add(sh,w_box(3.7,.74,.07),sgm('BOUTIQUE',1024,205,'#0e4a54','#ffffff'),0,2.72,2.62);npc(sh,'josee',J,-.33,.2,3.35)}
  const stall=(x,z,ry,who)=>{const s=new THREE.Group();s.position.set(x,gh(x,z)+.05,z);s.rotation.y=ry;w_grp.add(s);{const c=Math.cos(ry),q=Math.sin(ry);w_addBox(x,z,c,q,-2.16,-1.56,2.16,.95);w_addBox(x,z,c,q,-2.35,-1.7,2.35,1.4,1)}if(typeof stallMesh==='function'){const m=stallMesh(who);s.add(m);w_ppl.push(m)}else{add(s,w_stall(),lam2());add(s,w_box(3.4,.46,.06),sgm('MARCHÉ AUX POISSONS',1280,174,'#ffffff','#d3222f'),0,3.12,.92);npc(s,who,M,-.2,.12,-.18)}w_addSolid(x,z,2.2);w_build.push([x,z,2.1]);s.updateMatrixWorld(true);return s.position.clone()};
  sh.updateMatrixWorld(true);W.shopPos.copy(sh.position);W.shopRot=sh.rotation.y;W.marketPos.copy(stall(mx,mz,face(mx,mz),'marcel'));W.markets=[W.marketPos];
  {const c=Math.cos(sh.rotation.y),s=Math.sin(sh.rotation.y),y=sh.position.y,B=(...a)=>w_addBox(sx,sz,c,s,...a),Fl=(...a)=>w_addFloor(sx,sz,c,s,...a);
    B(-3.02,-2.27,3.02,2.2);B(3.02,-1.65,3.55,-.3);                       // murs, bois de chauffage
    B(-2.78,3.66,-1.15,3.79);B(1.15,3.66,2.78,3.79);B(-2.8,2.2,-2.66,3.75);B(2.66,2.2,2.8,3.75); // garde-corps
    B(-2.62,2.2,-1.25,2.42);B(.72,2.42,1.88,2.82);B(-2.62,3.1,-1.55,3.55);B(2.05,2.95,2.55,3.45); // râtelier, banc, caisses, tonneau
    B(-3,2.2,3,4.7,1);                                                     // la véranda arrête les véhicules
    Fl(-2.95,2,2.95,3.92,y+.365);Fl(-.78,3.9,.78,4.2,y+.255);Fl(-.78,4.18,.78,4.52,y+.125);
    // marches de plus quand le terrain descend
    {const st=[];for(let i=0;i<9;i++){const v=4.67+i*.3,h=-.02-i*.145,X=sx+v*s,Z=sz+v*c;if(h<gh(X,Z)-y-.02)break;Fl(-.78,v-.16,.78,v+.17,y+h);st.push({g:w_box(1.5,.07,.34),c:'#a8835a',m:w_M(0,h-.035,v)},{g:w_box(1.44,.5,.05),c:'#5f4630',m:w_M(0,h-.3,v-.13)})}
      if(st.length){const m=new THREE.Mesh(w_merge(st),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;sh.add(m);w_addBox(sx,sz,c,s,-.9,4.5,.9,4.5+st.length*.15,1)}}
    const jx=.32,jz=3.12;w_addSolid(sx+jx*c+jz*s,sz-jx*s+jz*c,.27)}
  {const d=W.docks.slice(1).filter(d=>d.land).sort((a,b)=>Math.hypot(b.x,b.z-z0)-Math.hypot(a.x,a.z-z0))[0]||W.docks[1];let bx,bz,bq=-1e9;for(const s of[-1,1])for(const v of[6,7.5,9]){const x=d.x-d.dx*v-d.dz*s*6.5,z=d.z-d.dz*v+d.dx*s*6.5,q=-Math.abs(gh(x,z)-.9)-trail(x,z)*4-(gh(x,z)<.4?9:0);if(q>bq){bq=q;bx=x;bz=z}}W.markets.push(stall(bx,bz,Math.atan2(d.x-bx+d.dx*4,d.z-bz+d.dz*4),'gardien'));d.market=true}
  W.docks.forEach((d,i)=>w_dockMesh(d,w_STYLE[id][i],w_lampM,sign,add,i===0));
  /* fosses nommées */
  {const L=[];for(const q of P.spots){const fs=q.sp.map(k=>F[k]),lo=Math.max(id==='marais'?1:2.2,...fs.map(f=>Math.max(f.wd+(f.wd>3?1.5:0),f.bot?f.d[0]+.5:f.d[0]*.6))),hi=Math.max(lo+1.5,Math.min(...fs.map(f=>f.bot?f.d[1]*.95:Math.max(7,f.d[1]*(f.wd?4:1.5)))));let b=null,bs=1e9;
      for(let i=0;i<5200;i++){const a=w_r()*6.283,r=Math.sqrt(w_r())*312,x=Math.cos(a)*r,z=Math.sin(a)*r,h=-height(x,z);if(h<.9)continue;let v=Math.max(0,lo-h,h-hi)*6;let dn=1e9;for(const d of W.docks)dn=Math.min(dn,Math.hypot(d.ex-x,d.ez-z));v+=Math.abs(dn-26)*.03;for(const o of W.spots){const t=Math.hypot(o.x-x,o.z-z);if(t<75)v+=(75-t)*.3}if(dn<14)v+=(14-dn);if(v<bs){bs=v;b={x,z,h}}}
      const s={n:q.n,sp:q.sp,x:b.x,z:b.z,r:lo<6?15:24,prof:b.h};W.spots.push(s);
      const m=w_mesh(w_merge([{g:w_cyl(.02,.2,.55,10),c:'#e8762c',m:w_M(0,.34,0)},{g:w_cyl(.24,.2,.22,12),c:'#e8762c',m:w_M(0,0,0)},{g:w_cyl(.115,.14,.1,10),c:'#ffffff',m:w_M(0,.3,0)}]),lam(),s.x+s.r*.55,0,s.z);w_anim.push(()=>{const t=w_time.value;m.position.y=W.calm?0:Math.sin(t*1.5+s.x)*.05;m.rotation.z=W.calm?0:Math.sin(t*1.1+s.z)*.12})}}
  /* pont couvert */
  if(w_bridge){const B=w_bridge,L=[],A=B.r*.8,ln=B.z1-B.z0;for(let z=B.z0;z<B.z1;z+=.5)L.push({g:w_box(B.w,.09,.52),c:(z*2|0)%3?'#8d6f4c':'#7d6040',m:w_M(B.x,w_brY(B.x,z+.25)-.05,z+.25,-Math.atan2(w_brY(B.x,Math.min(B.z1,z+.5))-w_brY(B.x,z),.5),0,0)});
    for(let z=B.z0+3;z<B.z1-2;z+=6){const y=w_brY(B.x,z);for(const s of[-1,1]){const dp=Math.max(.3,-gh(B.x+s*2,z));L.push({g:w_cyl(.2,.24,y+dp+.5,9),c:'#6b5136',m:w_M(B.x+s*2,(y-dp-.5)/2-.1,z)})}}
    const h0=B.z0+A,h1=B.z1-A,hl=h1-h0,cz=(h0+h1)/2,n=Math.round(hl/3);for(const s of[-1,1]){L.push({g:w_box(.1,1.15,hl,1),c:'#a83228',m:w_M(B.x+s*2.3,B.y+.55,cz)},{g:w_box(.1,.75,hl),c:'#a83228',m:w_M(B.x+s*2.3,B.y+2.75,cz)},{g:w_box(3.05,.1,hl+1.2),c:'#4b4f52',m:w_M(B.x+s*1.32,B.y+3.75,cz,0,0,-s*.5)},{g:w_box(2.75,.05,hl+.9),c:'#e8c79a',m:w_M(B.x+s*1.2,B.y+3.66,cz,0,0,-s*.5)});for(let i=0;i<=n;i++){const z=h0+hl*i/n;L.push({g:w_box(.18,3.2,.18),c:'#8c2a22',m:w_M(B.x+s*2.3,B.y+1.6,z)});if(i<n)L.push({g:w_box(.09,.13,hl/n*1.05),c:'#8c2a22',m:w_M(B.x+s*2.25,B.y+1.75,z+hl/n/2,(i%2?1:-1)*.42)})}
      for(let z=B.z0+1;z<h0;z+=2.4)for(const q of[z,B.z0+B.z1-z])L.push({g:w_box(.1,1,.1),c:'#d9d3c4',m:w_M(B.x+s*2.2,w_brY(B.x,q)+.5,q)});for(const q of[1,-1]){const za=B.z0+.8,zb=h0,ya=w_brY(B.x,za),yb=B.y,m=(za+zb)/2;for(let k=0;k<6;k++){const a=za+(zb-za)*k/6,b=za+(zb-za)*(k+1)/6,Y=w_brY(B.x,a),Z=w_brY(B.x,b);L.push({g:w_box(.08,.12,(b-a)*1.06),c:'#d9d3c4',m:w_M(B.x+s*2.2,(Y+Z)/2+.95,q>0?(a+b)/2:B.z0+B.z1-(a+b)/2,-q*Math.atan2(Z-Y,b-a))})}}}
    for(const z of[h0-.5,h1+.5]){L.push({g:w_box(4.8,.7,.1),c:'#a83228',m:w_M(B.x,B.y+3.15,z)},{g:new THREE.ConeGeometry(3.3,1.1,4,1),c:'#a83228',m:w_M(B.x,B.y+3.95,z,0,Math.PI/4,0,.72,1,.04)});const m=new THREE.Mesh(w_box(2.7,.5,.06),sgm('PONT COUVERT 1908',1024,190,'#f6f1e2','#7a1f1a'));m.position.set(B.x,B.y+3.12,z+(z<cz?-.09:.09));w_grp.add(m)}
    w_mesh(w_merge(L),lam2())}
  /* belvédères */
  {const L=[];for(const v of views){const y=gh(v.x,v.z),q=v.p[Math.max(0,v.p.length-6)],a=Math.atan2(v.x-0,v.z-0);const t=(g,c,x,yy,z,rx=0)=>{const m=w_M(v.x,y,v.z,0,a+Math.PI,0).multiply(w_M(x,yy,z,rx));L.push({g,c,m})};t(w_box(2,.08,.45),'#b58a55',2.4,.5,0);t(w_box(2,.36,.07),'#b58a55',2.4,.85,-.24);for(const s of[-.8,.8])t(w_box(.09,.5,.4),'#4a4f50',2.4+s,.24,0);t(w_cyl(.05,.06,1.25,7),'#6b4d30',-1.6,.6,1.2);t(w_box(.9,.05,.6),'#3f6b48',-1.6,1.25,1.2,.5);t(w_cyl(.04,.05,1.4,7),'#5b6568',-2.6,.7,1.2);t(w_cyl(.07,.1,.55,10),'#2f7fa8',-2.6,1.45,1.25,1.35)}if(L.length)w_mesh(w_merge(L),lam())}
  W.views=views.map(v=>({x:v.x,z:v.z}));
  const stp=(x,z)=>Math.hypot(gh(x+3,z)-gh(x-3,z),gh(x,z+3)-gh(x,z-3))/6;
  /* chalets, paillotes, tentes */
  const homes=[];{const nH=BI==='tropique'?7:BI==='fjord'?3:4,cg=BI==='tropique'?w_hut():BI==='toundra'?w_tent():w_cabin(false),cm=lam2(),cc=w_cabin(false);let t=0;while(homes.length<nH&&t++<2500){const x=w_rr(-290,290),z=w_rr(-300,250),s=S(x,z);if(s<(BI==='tropique'?12:9)||s>19||Math.hypot(x,z-z0)<34||cl2(x,z)||gh(x,z)<.5||stp(x,z)>.35||homes.some(h=>Math.hypot(h[0]-x,h[1]-z)<(BI==='tropique'?22:60)))continue;const gx=S(x+3,z)-S(x-3,z),gz=S(x,z+3)-S(x,z-3),a=Math.atan2(-gx,-gz);homes.push([x,z]);if(BI==='tropique')w_addSolid(x,z,2.45);else{const c=Math.cos(a),q=Math.sin(a);if(BI==='toundra')w_addBox(x,z,c,q,-1.7,-2,1.7,2.05);else{w_addBox(x,z,c,q,-2.98,-2.4,2.98,2.3);w_addBox(x,z,c,q,-2.98,2.3,2.98,3.1,1);w_addFloor(x,z,c,q,-2.95,2.2,2.95,3,gh(x,z)+.2)}}
      const m=w_mesh(cg,cm,x,gh(x,z)+(BI==='tropique'||BI==='toundra'?.02:.35),z,a);if(BI==='tropique'||BI==='toundra')continue;m.scale.setScalar(1.35);const d=w_V(Math.sin(a),0,Math.cos(a)),w=w_mesh(new THREE.PlaneGeometry(1.7,1.3),w_lampM,x+d.x*2.9,gh(x,z)+2.55,z+d.z*2.9,a,false);w.translateX(1.8)}cc.dispose()}
  /* arbres */
  const bad=(x,z)=>cl2(x,z)||homes.some(h=>Math.hypot(h[0]-x,h[1]-z)<7),con=[],conF=[],lfN=[],lfF=[],trN=[],[nt,pc]=P.tree;let tries=0;const lc=P.leaf.map(w_C),tc=new THREE.Color(),near=(x,z)=>Math.hypot(x,z-z0)<48||W.docks.some(d=>!d.main&&Math.hypot(d.x-x,d.z-z)<20);
  if(BI==='tropique'){const pl=[],pf=[];while(pl.length+pf.length<nt&&tries++<60000){const k=w_r()<.3,x=k?w_rr(-70,70):w_rr(-420,420),z=k?z0+w_rr(-4,50):w_rr(-260,420),s=S(x,z);if(s<5||s>190||bad(x,z)||w_r()>1.2*Math.exp(-s/60)+.12)continue;const kk=w_rr(.75,1.4),h=gh(x,z);if(h>40)continue;(near(x,z)?pl:pf).push({m:w_M(x,h-.1,z,w_rr(-.08,.08),w_r()*6.3,w_rr(-.08,.08),kk,kk*w_rr(.85,1.2),kk),c:w_C('#ffffff').multiplyScalar(w_rr(.85,1.2))});w_addSolid(x,z,.24)}
    const[a,b]=w_palm();w_inst(a,lam(),pl,true);w_inst(b,w_leafMat(w_frondT,.0009),pl,true);w_inst(a.clone(),lam(),pf,false);w_inst(b.clone(),w_leafMat(w_frondT,.0009),pf,false);
    const bs=[],md=W.docks[2];let t=0;while(bs.length<1500&&t++<50000){const m=w_r()<.35,a=w_r()*6.3,r=6+w_r()*46,x=m?md.x+Math.cos(a)*r:w_rr(-330,330),z=m?md.z+Math.sin(a)*r:w_rr(-160,330),s=S(x,z),h=gh(x,z);if(cl2(x,z)&&nd(x,z)<6||trail(x,z)>.1)continue;if(m?(h<-1||h>2.2):(s<9||s>120||bad(x,z)))continue;const k=m?w_rr(1.5,2.8):w_rr(.7,1.7);bs.push({m:w_M(x,Math.max(h,m?-.1:h)-.1,z,0,w_r()*6,0,k),c:lc[w_r()*lc.length|0].clone().multiplyScalar(w_rr(.7,1.3))})}w_inst(w_bush(),w_leafMat(w_leafT,.01),bs,false)}
  else while(con.length+conF.length+lfN.length+lfF.length<nt*1.2&&tries++<nt*30){let x,z;const u=w_r();if(u<.17){x=w_rr(-70,70);z=z0+w_rr(-25,60)}else if(u<.27){const d=W.docks[1+(w_r()*(W.docks.length-1)|0)];x=d.x+w_rr(-34,34);z=d.z+w_rr(-34,34)}else{x=w_rr(-440,440);z=w_rr(-440,440)}const s=S(x,z);if(s<(BI==='marais'?2.5:4.5)||s>210||bad(x,z)||w_r()>1.25*Math.exp(-s/55)+(BI==='fjord'?.5:.16))continue;const h=gh(x,z);if(u>=.27&&fbm(x*.03+50,z*.03)<.4&&s>12)continue;if(BI==='fjord'&&Math.hypot(gh(x+3,z)-gh(x-3,z),gh(x,z+3)-gh(x,z-3))/6>1.15)continue;
    let nr=near(x,z);if(BI==='toundra'){if(s>60||h>12)continue;const k=w_rr(.25,.5);con.push({m:w_M(x,h-.1,z,w_rr(-.1,.1),w_r()*6.3,.1,k,k,k),c:w_C('#8fa36a')});w_addSolid(x,z,.15);continue}
    if(w_r()<pc){if(con.length>270)nr=false;const k=w_rr(.62,1.35)*(id==='reservoir'?.82:1),kx=k*(id==='reservoir'?.7:.95);tc.setHSL(w_rr(.23,.36),w_rr(.2,.38),w_rr(.42,.6));(nr?con:conF).push({m:w_M(x,h-.15,z,0,w_r()*6.3,0,kx,k*w_rr(.95,1.35),kx),c:tc.clone().multiplyScalar(1.5)});w_addSolid(x,z,.28)}
    else{if(lfN.length>80)nr=false;const k=w_rr(.8,1.45),m=w_M(x,h-.1,z,0,w_r()*6.3,0,k,k*w_rr(.9,1.2),k),cc=lc[w_r()*lc.length|0].clone().multiplyScalar(w_rr(1.05,1.6));(nr?lfN:lfF).push({m,c:cc});if(nr)trN.push({m});w_addSolid(x,z,.26)}}
  {const cg=w_conifer(),cm=w_leafMat(w_needleT,.0012);if(con.length)w_inst(cg,cm,con,true);if(conF.length)w_inst(w_conFar(),cm,conF,false)}
  const lm=w_leafMat(w_leafT,.002);if(lfN.length)w_inst(w_leafy(true),lm,lfN,true);if(lfF.length)w_inst(w_card(),w_leafMat(w_treeT,.001),lfF,false);if(trN.length)w_inst(w_trunk(),lam(),trN,true);
  /* sous-bois : fougères, fleurs, troncs, souches */
  {const anyD=()=>{const d=W.docks[w_r()*W.docks.length|0],a=w_r()*6.3,r=4+Math.pow(w_r(),.7)*(d.main?52:26);return[d.x+Math.cos(a)*r,d.z+Math.sin(a)*r]},onT=()=>{const q=TR[w_r()*TR.length|0];if(!q)return anyD();const k=q[w_r()*q.length|0],a=w_r()*6.3,r=2.6+w_r()*6;return[k[0]+Math.cos(a)*r,k[1]+Math.sin(a)*r]};
    const fe=[],fl=[],lo=[],su=[],de=[];let t=0;const fc={foret:['#ffffff','#e8a0c8','#f2d24a'],marais:['#9a7fd0','#f2e24a'],automne:['#8f6fc0','#ffffff'],boreal:['#d86fa8','#ffffff'],fjord:['#c85fa8','#ffffff','#f2d24a'],cote:['#b06fd0','#f2d24a'],toundra:['#d85f98','#f5f0e0','#f2d24a'],tropique:['#f0503a','#ff8ac0','#ffb02e']}[BI].map(w_C);
    while(t++<9000){const[x,z]=w_r()<.55?anyD():onT(),h=gh(x,z);if(h<.55||trail(x,z)>.08||stp(x,z)>.6||nd(x,z)<2.2||w_build.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[2]+.6))continue;const u=w_r();
      if(u<.42&&fe.length<700&&BI!=='toundra'&&(!clear(x,z)||nd(x,z)>6))fe.push({m:w_M(x,h-.03,z,0,w_r()*6,0,w_rr(.7,1.5)),c:w_C(BI==='automne'?'#c08a3a':BI==='tropique'?'#5fa83a':'#6f9a3a').multiplyScalar(w_rr(.75,1.2))});
      else if(u<.8&&fl.length<750&&noise(x*.12,z*.12)>.42)fl.push({m:w_M(x,h-.02,z,0,w_r()*6,0,w_rr(.8,1.4)),c:fc[(noise(x*.06,z*.06)*7|0)%fc.length]});
      else if(u>.985&&lo.length<46&&!clear(x,z)&&BI!=='toundra'&&BI!=='tropique'){lo.push({m:w_M(x,h-.02,z,0,w_r()*6,0,w_rr(.7,1.3))});w_addSolid(x,z,.7)}}
    if(fe.length)w_inst(w_fern(),w_leafMat(w_frondT,.05),fe,false);if(fl.length)w_inst(w_flower(),w_leafMat(null,.08),fl,false);if(lo.length)w_inst(w_log(),lam(),lo,true);
    if(BI==='marais'||id==='reservoir'||id==='lac'){const m=BI==='marais';t=0;while((su.length<(m?260:26)||de.length<(m?190:22))&&t++<30000){const k=w_r()<.4,x=k?w_rr(-90,90):w_rr(-260,260),z=k?z0+w_rr(-120,20):w_rr(-260,260),h=gh(x,z);if(h>.7||h<-1.7||nd(x,z)<7||trail(x,z)>.05)continue;if(w_r()<.55){if(su.length<(m?260:26))su.push({m:w_M(x,Math.max(h,-.35),z,w_rr(-.15,.15),w_r()*6,w_rr(-.15,.15),w_rr(.7,1.6))})}else if(de.length<(m?190:22)){de.push({m:w_M(x,h-.2,z,w_rr(-.12,.12),w_r()*6,w_rr(-.12,.12),w_rr(.7,1.5))});w_addSolid(x,z,.25)}}
      if(su.length)w_inst(w_stump(),lam(),su,true);if(de.length)w_inst(w_dead(),lam(),de,true)}}
  /* rochers */
  {const rg=new THREE.IcosahedronGeometry(1,BI==='toundra'||BI==='fjord'?1:2),q=rg.attributes.position;for(let i=0;i<q.count;i++){const v=w_V(q.getX(i),q.getY(i),q.getZ(i)),k=.72+.5*noise(v.x*1.6+9,v.y*1.6+v.z*2.1+7)+.12*noise(v.x*5+20,v.z*5+v.y*4+20);q.setXYZ(i,v.x*k,v.y*k*.7,v.z*k)}rg.computeVertexNormals();{const N=rg.attributes.normal;for(let i=0;i<q.count;i++){const v=w_V(q.getX(i),q.getY(i)/.6,q.getZ(i)).normalize().multiplyScalar(1.3).add(w_V(N.getX(i),N.getY(i),N.getZ(i))).normalize();N.setXYZ(i,v.x,v.y,v.z)}}
    const R=[],nR={riviere:230,estuaire:260,marais:30,toundra:330,fjord:280,tropique:70}[id]||150,big=BI==='toundra'||BI==='fjord',rc=BI==='tropique'?['#b5a78c','#a3967e','#c4b69a']:['#8d8a83','#79776f','#9a938a','#6c6f6b'];let t=0;while(R.length<nR&&t++<20000){const x=w_rr(-300,300),z=w_rr(-300,300),s=S(x,z);if(s<-5||s>(big?60:5)||nd(x,z)<(s<0?6:4.5)||trail(x,z)>.02||w_build.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[2]+1.5))continue;if(stp(x,z)>.75)continue;const k=Math.pow(w_r(),2.4)*(big?2.8:1.9)+.22,y=gh(x,z);if(y<-3)continue;if(k>.55)w_addSolid(x,z,k*.8);R.push({m:w_M(x,y+k*.08,z,w_r()*.4,w_r()*6,w_r()*.4,k,k*w_rr(.7,1.1),k*w_rr(.8,1.3)),c:w_C(rc[w_r()*rc.length|0])})}
    if(id==='riviere'){const sp=W.spots[1];for(let i=0;i<16;i++){const x=sp.x+w_rr(-26,34),z=sp.z+w_rr(-13,13),y=gh(x,z);if(y>-.2||nd(x,z)<9)continue;const k=w_rr(.7,1.3);R.push({m:w_M(x,-.12,z,0,w_r()*6,0,k,Math.max(k*.8,-y),k),c:w_C('#6c6f6b')})}}
    w_inst(rg,new THREE.MeshLambertMaterial({map:w_groundT}),R,true)}
  /* herbe, quenouilles, nénuphars */
  {const bl=(n,h,w,sp,ca,cb)=>{const L=[];for(let i=0;i<n;i++){const G=new THREE.BufferGeometry(),b=w_rr(-.25,.25)*h;G.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0,w,0,0,w*.7+b*.3,h*.55,.02,-w,0,0,w*.7+b*.3,h*.55,.02,-w*.7+b*.3,h*.55,.02,-w*.7+b*.3,h*.55,.02,w*.7+b*.3,h*.55,.02,b,h,0],3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Array(9).fill([0,1,.2]).flat(),3));const a=w_C(ca),d=w_C(cb);L.push({g:G,c:(v,c)=>c.lerpColors(a,d,v.y/h),m:w_M(w_rr(-sp,sp),0,w_rr(-sp,sp),0,w_r()*6.3,0,w_rr(.7,1.15))})}return L};
    const G=[],gc={automne:'#d8c06a',toundra:'#c2b46a',tropique:'#a8cc5a',marais:'#a8b45a'}[BI]||'#b9d470',nG=BI==='toundra'?2600:5600;let t=0;while(G.length<nG*.8&&t++<60000){const mn=w_r()<.6,d=W.docks[mn?0:1+(w_r()*(W.docks.length-1)|0)],a=w_r()*6.3,r=Math.sqrt(w_r())*(mn?50:24),x=d.x-d.dx*8+Math.cos(a)*r,z=d.z-d.dz*8+Math.sin(a)*r,h=height(x,z);if(h<(BI==='tropique'?1.25:.42)||trail(x,z)>.25||nd(x,z)<1.3&&h<.8||w_build.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[2]+.4))continue;G.push({m:w_M(x,gh(x,z)-.02,z,0,w_r()*6,0,w_rr(.6,1.25)*(clear(x,z)?.62:1.1)),c:w_C(gc).multiplyScalar(w_rr(.75,1.1))})}
    w_inst(w_merge(bl(7,.42,.016,.17,'#4d6a2a','#a8c25c')),w_leafMat(null,.12),G,false);
    const rd=bl(id==='marais'?6:9,1.75,.022,.36,'#4b6630','#9db35a');for(let i=0;i<(id==='marais'?2:4);i++){const x=w_rr(-.3,.3),z=w_rr(-.3,.3),h=w_rr(1.45,1.9);rd.push({g:w_cyl(.008,.012,h,3,true),c:'#7d8f4a',m:w_M(x,h/2,z)},{g:w_cyl(.03,.033,.22,5),c:'#5c3518',m:w_M(x,h,z)})}
    const Q=[],nq={lac:620,reservoir:300,riviere:130,estuaire:60,marais:1900}[id]||0,mr=BI==='marais';t=0;while(Q.length<nq&&t++<120000){const nr=w_r()<.35,x=nr?w_rr(-60,60):w_rr(-300,300),z=nr?z0+w_rr(mr?-90:-14,6):w_rr(-320,320),s=S(x,z);if(s>(mr?2:1)||s<-9)continue;const h=height(x,z);if(h>(mr?.3:.05)||h<-1.05||w_patch(x,z)<(mr?.3:nr?.42:.52)||nd(x,z)<6||W.docks.some(d=>{const u=(x-d.x)*d.dx+(z-d.z)*d.dz;return u>0&&u<d.len+26&&Math.abs((x-d.x)*d.dz-(z-d.z)*d.dx)<7}))continue;Q.push({m:w_M(x,h-.05,z,0,w_r()*6,0,w_rr(.8,1.25),(Math.max(0,-h)+w_rr(1.15,1.7))/1.75,w_rr(.8,1.25)),c:w_C('#ffffff').multiplyScalar(w_rr(.8,1.1))})}
    if(Q.length)w_inst(w_merge(rd),w_leafMat(null,.02),Q,false);
    if(id==='lac'||id==='reservoir'||mr){const lp=new THREE.CircleGeometry(.24,16,.25,5.8).rotateX(-Math.PI/2),L=[],Fl=[];t=0;while(L.length<(mr?1100:460)&&t++<90000){const nr=w_r()<.4,x=nr?w_rr(-50,50):w_rr(-260,260),z=nr?z0+w_rr(-40,2):w_rr(-260,260),s=S(x,z);if(s>-2||s<-16)continue;const h=height(x,z);if(h>-.3||h<-2||w_patch(x+30,z)<(mr?.45:.56)||nd(x,z)<5)continue;for(let i=0;i<5;i++)L.push({m:w_M(x+w_rr(-.9,.9),.018+i*.003,z+w_rr(-.9,.9),w_rr(-.03,.03),w_r()*6,w_rr(-.03,.03),w_rr(.7,1.4)),c:w_C(['#5f8f3a','#4c7d33','#79a045'][w_r()*3|0])});if(w_r()<.4)Fl.push({m:w_M(x+w_rr(-.6,.6),.05,z+w_rr(-.6,.6),0,w_r()*6,0,1)})}
      if(L.length)w_inst(lp,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),L,false);
      if(Fl.length){const pt=[];for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=i/8*6.28+r*.4;pt.push({g:w_sph(.05,6,5),c:r?'#ffffff':'#f7dfe8',m:w_M(Math.cos(a)*(.075-r*.03),.03+r*.03,Math.sin(a)*(.075-r*.03),0,-a,.6+r*.35,1.35,.28,.7)})}pt.push({g:w_sph(.024,6,5),c:'#f2c230',m:w_M(0,.06,0)});w_inst(w_merge(pt),lam(),Fl,false)}}}
  /* huards */
  if(!P.sea&&id!=='riviere'){const lg=w_loon();[[-14,-34,5,.05],[-9,-46,8,-.035]].forEach(([x,z,r,w],i)=>{if(height(x,z0+z)>-.8)return;const m=w_mesh(lg,lam());m.scale.setScalar(1.5);w_loons.push({m,x,z:z0+z,r,w,a:i*2})})}
  /* repères propres au lieu */
  if(id==='estuaire'){const d=W.docks[1];let lx=d.x-d.dx*24+13,lz=d.z-d.dz*24;while(S(lx,lz)<9)lz+=1;const y=gh(lx,lz),L=[];for(let i=0;i<6;i++)L.push({g:w_cyl(w_mix(2.3,1.45,(i+1)/6),w_mix(2.3,1.45,i/6),2.3,18,true),c:i%2?'#ffffff':'#d3222f',m:w_M(0,1.1+i*2.3,0)});L.push({g:w_cyl(2,2,.25,18),c:'#2c3437',m:w_M(0,14,0)},{g:w_cyl(1.05,1.05,1.7,12),c:'#f7e7a8',m:w_M(0,14.9,0)},{g:new THREE.ConeGeometry(1.5,1.2,18),c:'#b3202c',m:w_M(0,16.3,0)},{g:w_cyl(3.1,3.5,2,14),c:'#8d8a83',m:w_M(0,-.6,0)});for(let i=0;i<14;i++){const a=i/14*6.28;L.push({g:w_cyl(.03,.03,.8,4),c:'#2c3437',m:w_M(Math.cos(a)*1.9,14.5,Math.sin(a)*1.9)})}L.push({g:new THREE.TorusGeometry(1.9,.04,5,24),c:'#2c3437',m:w_M(0,14.9,0,Math.PI/2,0,0)});w_mesh(w_merge(L),lam(),lx,y,lz);w_addSolid(lx,lz,3.2);w_build.push([lx,lz,3])}
  if(id==='reservoir'){const d=W.docks[1],m=w_mesh(w_merge([{g:w_box(70,9,3.2),c:(v,c)=>c.set('#aaa79e').multiplyScalar(.85+.25*noise(v.x*.4,v.y*.7)),m:w_M(0,-2.2,0)},{g:w_box(70,.9,.25),c:'#8d8a83',m:w_M(0,2.7,1.4)},{g:w_box(70,.9,.25),c:'#8d8a83',m:w_M(0,2.7,-1.4)},...[-24,-8,8,24].map(x=>({g:w_box(2.2,11,5),c:'#98958c',m:w_M(x,-1.8,0)})),...[-16,0,16].map(x=>({g:w_box(11,2.6,.3),c:'#c8442f',m:w_M(x,.6,-1.7)}))]),lam());const px=-d.dz,pz=d.dx;m.position.set(d.x+px*50-d.dx*1,1,d.z+pz*50-d.dz*1);m.rotation.y=Math.atan2(-pz,px);for(let i=-34;i<=34;i+=3)w_addSolid(m.position.x+px*i,m.position.z+pz*i,2)}
  if(id==='toundra'){const L=[],ig=w_inuk();const pts=[[13,z0+16],...views.map(v=>[v.x+3,v.z+3]),...W.docks.slice(1).map(d=>[d.x-d.dx*9+d.dz*7,d.z-d.dz*9-d.dx*7])];for(const[x,z]of pts){if(gh(x,z)<.4)continue;L.push({m:w_M(x,gh(x,z)-.03,z,0,Math.atan2(-x,-z),0,w_rr(.9,1.25))});w_addSolid(x,z,.9)}w_inst(ig,lam(),L,true)}
  if(id==='fjord'){ // cascade au fond de la baie et sur la falaise nord
    const mat=new THREE.MeshBasicMaterial({map:w_fallT,transparent:true,opacity:.92,side:THREE.DoubleSide,color:'#e6f0f4'}),fall=(x,z,dx,dz,w)=>{let a=0;while(height(x+dx*a,z+dz*a)<0&&a<160)a+=.5;const v=[],uv=[],ix=[],n=46;let L=0,lp=null;for(let i=0;i<=n;i++){const b=a-1+i*2.6,X=x+dx*b,Z=z+dz*b;let y=-1e9;for(let k=-1;k<2;k++)y=Math.max(y,gh(X-dz*k*w*.4,Z+dx*k*w*.4));y=i?y+.7:-.2;if(lp)L+=Math.hypot(y-lp,2.6);lp=y;const q=w*(1+.35*Math.exp(-i*.25))*(.8+.3*noise(i*.6,x));for(const s of[-1,0,1]){v.push(X-dz*s*q/2,y+(s?-.5:.25),Z+dx*s*q/2);uv.push(.5+s*.5*q/5,L/22)}if(i){const k=i*3;ix.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+1,k-1,k+2,k+1)}}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);w_mesh(G,mat,0,0,0,0,false);
      const f=w_mesh(new THREE.CircleGeometry(w*1.3,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:w_soft,transparent:true,opacity:.75,depthWrite:false}),x+dx*(a-w*.3),.05,z+dz*(a-w*.3),0,false);f.renderOrder=3;w_anim.push(()=>{const t=w_time.value;f.scale.setScalar(1+.06*Math.sin(t*3))});
      const N=16,q=new Float32Array(N*3);for(let i=0;i<N;i++){q[i*3]=x+dx*a+w_rr(-w,w)*.7;q[i*3+1]=w_rr(.3,6);q[i*3+2]=z+dz*a+w_rr(-w,w)*.7}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(q,3));const mi=new THREE.Points(pg,new THREE.PointsMaterial({map:w_soft,size:7,transparent:true,opacity:.2,depthWrite:false,color:'#eaf4f7'}));w_grp.add(mi)};
    fall(70,w_fjC(70),0,-1,7);fall(-95,w_fjC(-95),0,-1,4.5);w_anim.push(dt=>{w_fallT.offset.y=(w_fallT.offset.y+dt*.55)%1})}
}
/* LIEUX:FIN-LIEUX */
