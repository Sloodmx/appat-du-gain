/* ============ SUPPORTS DE CANNE ============
   Lance, puis O : la canne reste sur un support et pêche toute seule. Le grelot sonne quand un poisson est ferré. */
const ST={list:[],bellT:0};
const stMax=()=>['porte1','porte2','porte3','porte4'].filter(k=>S.own[k]).length;
const stAt=(o,fn)=>{const a=[FS.x,FS.y,FS.z,S.lure,S.rod,S.reel,S.line,S.plomb,S.leader,S.hamecon];FS.x=o.lx;FS.y=o.ly;FS.z=o.lz;S.lure=o.lure;S.rod=o.rod;if(o.reel)S.reel=o.reel;if(o.line)S.line=o.line;if(o.plomb!==undefined)S.plomb=o.plomb;if(o.leader!==undefined)S.leader=o.leader;if(o.hamecon!==undefined)S.hamecon=o.hamecon;try{return fn()}finally{[FS.x,FS.y,FS.z,S.lure,S.rod,S.reel,S.line,S.plomb,S.leader,S.hamecon]=a}};
function stModel(rod,line){
  const g=new THREE.Group(),m=rodMats(rod),metal=new THREE.MeshStandardMaterial({color:'#8f989c',metalness:.6,roughness:.4});
  const cyl=(a,b,h,mat,p)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,10),mat);q.castShadow=true;p.add(q);return q};
  cyl(.022,.028,.95,metal,g).position.y=.47;
  for(const s of[-1,1]){const q=cyl(.012,.012,.3,metal,g);q.position.set(s*.07,.98,0);q.rotation.z=-s*.5}
  const arm=new THREE.Group();arm.position.y=.98;arm.rotation.x=-.95;g.add(arm); // la canne pointe vers -z et vers le haut
  cyl(.017,.017,.5,m.handle,arm).position.y=-.05;const b1=cyl(.007,.013,1.1,m.blank,arm);b1.position.y=.75;
  const tipG=new THREE.Group();tipG.position.y=1.3;arm.add(tipG);cyl(.0025,.007,1.1,m.blank,tipG).position.y=.55;
  const r=reelMesh(S.reel);r.position.set(0,-.02,-.02);r.scale.setScalar(.85);arm.add(r);
  const end=new THREE.Object3D();end.position.y=1.1;tipG.add(end);
  const bell=new THREE.Group();bell.position.y=1.0;tipG.add(bell);
  if(S.own.grelot||S.own.grelot2){const gold=new THREE.MeshStandardMaterial({color:'#e8b52c',metalness:.8,roughness:.25,emissive:'#ff5a1f',emissiveIntensity:0});
    for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.SphereGeometry(.028,14,10),gold);q.position.set(s*.035,0,0);bell.add(q)}g.userData.gold=gold}
  g.userData={...g.userData,arm,tipG,end,bell};return g;
}
function stPlace(rid){
  rid=rid&&rodFree(rid)>0?rid:S.rod;if(S.boat||G.ride){bkPlace(rid);return}
  if(!stMax()){toast('Achète un porte-canne à la boutique, dans Équipement.',2400);return}
  if(IN.on)return;if(FS.st!=='water'){toast("Lance d'abord ta ligne, puis "+kl('KeyO')+" pour poser la canne.",2200);return}
  /*GL:trou*/if(FS.hole){toast('Dans un trou, installe plutôt une brimbale.',2200);return}
  if(S.boat||G.ride){toast('Le support se plante sur le quai ou la rive.',1800);return}
  if(rodsOut()>=rodCap()){const b=activeSac();toast(`Ton ${b?b.n:'sac de base'} transporte ${rodCap()} cannes en pêche, celle en main comprise. Achète un plus grand sac dans Équipement.`,3400);return}
  const n=ST.list.filter(o=>o.place===S.place).length;if(ST.list.filter(o=>o.b===undefined).length>=stMax()){toast(`Tes ${stMax()} supports sont déjà en place.`,1800);return}
  const l=gear().lure;if(l.q&&S.qty[l.id]<1)return;
  const left=RODS.filter(r=>rodFree(r.id)-(r.id===rid?1:0)>0);if(!left.length){toast("Il te faut une canne de plus pour garder celle-ci sur le support. Achètes-en une chez Josée.",3000);return}
  const a=Math.atan2(-(FS.x-pl.x),-(FS.z-pl.z));let x=pl.x-Math.sin(a)*.75+Math.cos(a)*.35,z=pl.z-Math.cos(a)*.75-Math.sin(a)*.35;if(walkHeight(x,z)===null){x=pl.x;z=pl.z}
  const o={place:S.place,x,z,y:walkHeight(x,z)??pl.y-1.68,h:a,reel:S.reel,line:S.line,plomb:S.plomb,leader:S.leader,hamecon:S.hamecon,lx:FS.x,ly:FS.y,lz:FS.z,lure:S.lure,rod:rid,g:wmMien(stModel(rid),rid),fish:null,ft:0,n:n+1};
  o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=a;W.scene.add(o.g);
  o.fl=floatMesh();o.fl.scale.setScalar(2.2);W.scene.add(o.fl);
  o.ln=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3)),fline.material);o.ln.frustumCulled=false;W.scene.add(o.ln);
  ST.list.push(o);recall();if(rodFree(S.rod)<1){S.rod=left[left.length-1].id;refreshGear()}sfx('click');toast(`Canne ${ST.list.length} sur ${stMax()} posée. Elle pêche toute seule.`,2400);
}
function stRemove(o){o.g.parent&&o.g.parent.remove(o.g);W.scene.remove(o.fl,o.ln);o.ln.geometry.dispose();ST.list=ST.list.filter(q=>q!==o)}
function stClear(){for(const o of[...ST.list])stRemove(o)}
const stNear=()=>S.boat&&FS.st==='idle'&&!panelOpen?ST.list.filter(o=>o.b!==undefined).sort((a,b)=>(b.fish?1:0)-(a.fish?1:0)||b.b-a.b)[0]||null:S.boat||S.riding||G.ride||FS.st!=='idle'?null:ST.list.filter(o=>Math.hypot(o.x-pl.x,o.z-pl.z)<(o.b!==undefined?bkReach(bt.id):3.2)).sort((a,b)=>(b.fish?1:0)-(a.fish?1:0)||Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0]||null;
function stTake(){
  const o=stNear();if(!o)return false;const f=o.fish;
  if(S.qty[o.lure])S.lure=o.lure;S.rod=o.rod;if(o.reel)S.reel=o.reel;if(o.line)S.line=o.line;if(o.plomb!==undefined)S.plomb=o.plomb;if(o.leader!==undefined)S.leader=o.leader;if(o.hamecon!==undefined)S.hamecon=o.hamecon;stRemove(o);refreshGear();hotbar();
  if(f){if(TOOL.cur)TOOL.set(null);FS.x=o.lx;FS.y=-.3;FS.z=o.lz;FS.out=Math.hypot(o.lx-pl.x,o.lz-pl.z);pl.yaw=o.b!==undefined?Math.atan2(pl.x-o.lx,pl.z-o.lz):o.h;pl.pitch=-.1;FS.st='water';FS.ph='bite';FS.bite=f;FS.noBait=true;strike();toast("Il est au bout. Ramène-le !",1600)}
  else toast('Canne reprise',1100);
  return true;
}
function stTick(dt){
  let ring=false;
  for(const o of[...ST.list]){
    const u=o.g.userData,l=L[o.lure];
    if(o.fish){o.ft-=dt;ring=true;
      const k=.5+.5*Math.sin(clock*31+o.n);u.tipG.rotation.x=-.5-.35*k;u.arm.rotation.z=Math.sin(clock*23)*.04;
      if(u.gold)u.gold.emissiveIntensity=S.own.grelot2?1.5+1.5*Math.sin(clock*14):.15;
      if(Math.random()<dt*5)splash(o.lx,o.lz,.5);
      if(o.ft<=0){
        if(S.own.treuil&&o.fish.w<byId(RODS,o.rod).kg*.75&&coolerKg()+o.fish.w<=coolerCap()){const f=o.fish;f.o=o.place||S.place;S.cooler.push(f);CPT.prise(f);EV('support',{fish:f});const g=S.log[f.sp]||(S.log[f.sp]={n:0,max:0,cm:0});g.n++;if(f.w>g.max){g.max=f.w;g.cm=f.cm}addXp(Math.round(F[f.sp].x*.5));sfx('cash');toast(`Treuil : ${F[f.sp].n}, ${kg(f.w)}, dans la glacière`,3000);save()}
        else toast(`Le poisson du support ${o.n} s'est décroché.`,2200);
        o.fish=null}
    }else{
      u.tipG.rotation.x=lerp(u.tipG.rotation.x,-.06,dt*4);u.arm.rotation.z=0;if(u.gold)u.gold.emissiveIntensity=0;
      const pas=o.b!==undefined?bkPas(o,l):l.m==='flotteur'||l.m==='fond'?.3:l.v&&l.v[0]===0?.25:.08;
      const f=stAt(o,()=>Math.random()<dt*.085*Math.min(1.6,odds().sum)*spot(o.lx,o.lz)*pas*rigVis()*(S.own.casque?1.1:1)*(S.own.thermos&&(S.hour>=20||S.hour<8)?1.12:1)*(S.own.amorce?1.4:1)?newFish():null);
      if(f&&(!l.q||S.qty[l.id]>0)){if(l.q){S.qty[l.id]--;hotbar()}o.fish=f;o.ft=S.own.treuil?9:S.own.grelot2?60:S.own.grelot?40:22;
        if(S.own.grelot||S.own.grelot2){sfx('bell');toast(`Grelot ! Ça mord sur le support ${o.n}.`,3200)}}
    }
    const w=waveAt(o.lx,o.lz),fy=o.fish?w-.5*Math.abs(Math.sin(clock*5)):w+Math.sin(clock*2+o.n)*.02;o.fl.position.set(o.lx+(o.fish?Math.sin(clock*3)*.5:0),o.b!==undefined&&l.m!=='flotteur'?Math.min(fy,Math.max(-.5,o.ly)):fy,o.lz);if(o.b!==undefined)o.fl.rotation.y=bt.h+Math.PI;
    u.end.getWorldPosition(tmp);const A=o.ln.geometry.attributes.position.array;for(let i=0;i<16;i++){const t=i/15;A[i*3]=lerp(tmp.x,o.fl.position.x,t);A[i*3+1]=lerp(tmp.y,fy+.15,t)-(o.fish?0:1.6*t*(1-t));A[i*3+2]=lerp(tmp.z,o.fl.position.z,t)}o.ln.geometry.attributes.position.needsUpdate=true;
  }
  ST.bellT-=dt;if(ring&&ST.bellT<=0&&(S.own.grelot||S.own.grelot2)){ST.bellT=1.1;sfx('bell')}
}
