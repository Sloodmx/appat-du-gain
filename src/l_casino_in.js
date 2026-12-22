/* ============ INTÉRIEUR DU CASINO ============ scène à part, 18 m sur 14, porte vers +z */
const IN={on:false,scene:null,x:0,z:0,bob:0,people:[],spin:[],glow:[],box:[],spots:[],t:0};
function inBuild(){
  const sc=IN.scene=new THREE.Scene();sc.background=w_C('#1a0c0e');
  sc.add(new THREE.HemisphereLight('#ffe9c8','#5a2a22',1.5));const dl=new THREE.DirectionalLight('#ffdfae',1.1);dl.position.set(3,8,6);sc.add(dl);
  for(const[x,z]of[[-4.5,-1],[4.5,-1],[0,3.6]]){const p=new THREE.PointLight('#ffb867',16,11,1.6);p.position.set(x,3,z);sc.add(p)}
  const L=[],box=(w,h,d,x,y,z,c,ry=0,rx=0,rz=0)=>L.push({g:w_box(w,h,d),c,m:w_M(x,y,z,rx,ry,rz)}),cyl=(a,b,h,x,y,z,c,n=14)=>L.push({g:w_cyl(a,b,h,n),c,m:w_M(x,y,z)});
  const Wd='#5b3420',W2='#7a4a2c',Gd='#d9a441',Rd='#7d1420',Gn='#12573f',Cr='#f0e2c2';
  const own=(w,h,f,rx=1,ry=1)=>{const t=w_canvas(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshLambertMaterial({map:t})};
  const add=(g,m,x=0,y=0,z=0,ry=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=ry;sc.add(q);return q};
  // tapis à motif d'ancres et de losanges
  const carpet=own(256,256,g=>{g.fillStyle='#6b1220';g.fillRect(0,0,256,256);g.strokeStyle='#c9963a';g.lineWidth=5;g.beginPath();g.moveTo(128,8);g.lineTo(248,128);g.lineTo(128,248);g.lineTo(8,128);g.closePath();g.stroke();g.fillStyle='#1d4a4a';for(const[x,y]of[[0,0],[256,0],[0,256],[256,256]]){g.beginPath();g.arc(x,y,46,0,7);g.fill();g.stroke()}g.beginPath();g.arc(128,92,13,0,7);g.moveTo(128,105);g.lineTo(128,170);g.moveTo(98,122);g.lineTo(158,122);g.moveTo(84,140);g.quadraticCurveTo(92,176,128,174);g.quadraticCurveTo(164,176,172,140);g.stroke()},9,7);
  add(new THREE.PlaneGeometry(18,14).rotateX(-Math.PI/2),carpet);
  const wall=own(256,256,g=>{g.fillStyle='#8a2430';g.fillRect(0,0,256,256);for(let i=0;i<8;i++){g.fillStyle=i%2?'#7b1d29':'#93293a';g.fillRect(i*32,0,32,256)}g.fillStyle='#c9963a';for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.save();g.translate(i*64+32+(j%2?32:0),j*64+32);g.rotate(.785);g.fillRect(-6,-6,12,12);g.restore()}},8,2);
  add(new THREE.PlaneGeometry(18,4.2),wall,0,2.1,-7);add(new THREE.PlaneGeometry(18,4.2),wall,0,2.1,7,Math.PI);add(new THREE.PlaneGeometry(14,4.2),wall,-9,2.1,0,Math.PI/2);add(new THREE.PlaneGeometry(14,4.2),wall,9,2.1,0,-Math.PI/2);
  add(new THREE.PlaneGeometry(18,14).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:Cr}),0,4.2,0);
  for(const z of[-6.94,6.94]){box(18,1.1,.1,0,.55,z,Wd);box(18,.08,.16,0,1.12,z,Gd);box(18,.16,.2,0,4.1,z,Gd)}for(const x of[-8.94,8.94]){box(.1,1.1,14,x,.55,0,Wd);box(.16,.08,14,x,1.12,0,Gd);box(.2,.16,14,x,4.1,0,Gd)}
  for(let x=-7.5;x<8;x+=3)box(.26,.24,14,x,4.08,0,W2);
  // porte
  box(2.4,2.7,.14,0,1.35,6.9,Gd);for(const s of[-1,1]){box(1,2.45,.12,s*.53,1.23,6.84,'#1f4f4a');box(.62,.9,.05,s*.53,1.7,6.77,'#ffcf7a');L.push({g:w_sph(.06,8,6),c:Gd,m:w_M(s*.1,1.15,6.74)})}
  // colonnes
  for(const x of[-3,3])for(const z of[-3.4,2.9]){cyl(.17,.2,4.2,x,2.1,z,Cr);cyl(.28,.3,.3,x,.15,z,Gd);cyl(.34,.2,.35,x,3.95,z,Gd);IN.box.push([x,z,.3,.3])}
  // bar au fond
  box(7,1.1,.7,0,.55,-4.9,(v,c)=>c.set(Math.abs(v.x*2%1)<.1?'#3e2214':Wd));box(7.3,.08,.95,0,1.14,-4.85,W2);box(7,.05,.05,0,.25,-4.4,Gd);box(7,2.4,.3,0,1.5,-6.8,'#3e2214');for(const y of[1.35,1.95,2.5])box(6.8,.05,.36,0,y,-6.62,W2);
  {const bc=['#2f7d4f','#b3202c','#d8a02a','#2b6cb3','#7a1fa0','#e9e4d2','#0f8f8a'];for(let r=0;r<3;r++)for(let i=0;i<23;i++){const h=.26+.1*w_hash(i,r+40),x=-3.2+i*.29;cyl(.045,.05,h,x,[1.38,1.98,2.53][r]+h/2,-6.6,bc[(i*3+r*2)%7],8);cyl(.015,.03,.12,x,[1.38,1.98,2.53][r]+h+.05,-6.6,bc[(i*3+r*2)%7],6)}}
  IN.box.push([0,-5.7,3.7,1.35]);for(const x of[-2.6,-1.3,0,1.3,2.6]){cyl(.2,.2,.08,x,.78,-3.95,Rd);cyl(.03,.03,.75,x,.38,-3.95,Gd,8);cyl(.2,.22,.03,x,.02,-3.95,Gd)}
  // tables de blackjack
  const felt=own(512,512,g=>{g.fillStyle='#12573f';g.fillRect(0,0,512,512);g.strokeStyle='#e8c877';g.lineWidth=4;g.beginPath();g.arc(256,60,300,.35,2.79);g.stroke();g.fillStyle='#e8c877';g.font='700 34px "Barlow Condensed",Arial Narrow,sans-serif';g.textAlign='center';g.fillText('LE BLACKJACK PAIE 3 POUR 2',256,240);g.lineWidth=3;for(let i=0;i<5;i++){const a=.5+i*.535;g.strokeRect(256+Math.cos(a)*360*.6-26,60+Math.sin(a)*360*.98-36,52,72)}});
  for(const[x,z,ry]of[[-5.9,-1.6,.5],[-5.9,2.3,.95]]){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);
    const top=new THREE.CylinderGeometry(1.35,1.35,.1,30,1,false,-Math.PI/2,Math.PI),m=new THREE.Mesh(new THREE.CircleGeometry(1.25,30,Math.PI,Math.PI).rotateX(-Math.PI/2),felt);m.position.y=.96;const uv=m.geometry.attributes.uv,p=m.geometry.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+p.getX(i)/2.5,1-p.getZ(i)/1.35);
    const M=[{g:top,c:W2,m:w_M(0,.9,0)},{g:w_box(2.7,.1,.34),c:W2,m:w_M(0,.9,-.15)},{g:w_cyl(.3,.42,.86,16),c:Wd,m:w_M(0,.43,.35)}];for(let i=0;i<4;i++){const a=.55+i*.68;M.push({g:w_cyl(.19,.19,.08,14),c:Rd,m:w_M(Math.cos(a)*1.85,.68,Math.sin(a)*1.75)},{g:w_cyl(.03,.03,.66,8),c:Gd,m:w_M(Math.cos(a)*1.85,.33,Math.sin(a)*1.75)})}
    for(let i=0;i<9;i++)M.push({g:w_cyl(.035,.035,.04+.03*(i%4),10),c:['#c42a34','#2563a0','#22282b','#d9a441'][i%4],m:w_M(-.36+(i%5)*.09,.99,.12+(i>4)*.09)});
    for(let i=0;i<4;i++)M.push({g:w_box(.13,.008,.19),c:i%3?'#ffffff':'#a01d2a',m:w_M(-.2+i*.16,.972,.5,0,(i-1.5)*.08,0)});
    g.add(new THREE.Mesh(w_merge(M),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),m);IN.box.push([x,z+.3,1.35,1.25]);IN.spots.push({x:x+Math.sin(ry)*1.4,z:z+Math.cos(ry)*1.4,game:'bj',n:'jouer au blackjack'})}
  // roulette
  {const x=5.6,z=.2,cv=own(512,256,g=>{g.fillStyle='#12573f';g.fillRect(0,0,512,256);g.strokeStyle='#f3e3b5';g.lineWidth=3;g.textAlign='center';g.font='700 26px "Barlow Condensed",Arial Narrow,sans-serif';for(let i=0;i<36;i++){const c=i/3|0,r=2-i%3,X=60+c*35,Y=24+r*50;g.fillStyle=csRed.has(i+1)?'#b3202c':'#15181a';g.fillRect(X,Y,35,50);g.strokeRect(X,Y,35,50);g.fillStyle='#fff';g.fillText(i+1,X+17,Y+34)}g.fillStyle='#23804a';g.fillRect(18,24,42,150);g.strokeRect(18,24,42,150);g.fillStyle='#fff';g.fillText('0',39,108);['1-18','Pair','Rouge','Noir','Impair','19-36'].forEach((t,i)=>{g.strokeRect(60+i*70,174,70,46);g.fillText(t,95+i*70,206)})});
    box(1.7,.12,3.9,x,.9,z,W2);box(1.3,.8,3.2,x,.42,z,Wd);const f=add(new THREE.PlaneGeometry(2.5,1.45).rotateX(-Math.PI/2),cv,x,.97,z+.55,Math.PI/2);
    cyl(.68,.6,.16,x,1.0,z-1.3,W2,28);const wt=w_canvas(256,256,g=>{g.translate(128,128);for(let i=0;i<37;i++){g.fillStyle=i===0?'#23804a':i%2?'#b3202c':'#15181a';g.beginPath();g.moveTo(0,0);g.arc(0,0,124,i*.1698,(i+1)*.1698);g.fill()}g.fillStyle='#7a4a2c';g.beginPath();g.arc(0,0,74,0,7);g.fill();g.strokeStyle='#d9a441';g.lineWidth=7;g.stroke();for(let i=0;i<4;i++){g.rotate(.785);g.beginPath();g.moveTo(-50,0);g.lineTo(50,0);g.stroke()}});
    const wh=add(new THREE.CircleGeometry(.58,40).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:wt}),x,1.1,z-1.3);IN.spin.push([wh,1.1]);cyl(.03,.05,.2,x,1.18,z-1.3,Gd);const ball=new THREE.Mesh(w_sph(.03,10,8),new THREE.MeshLambertMaterial({color:'#fff'}));sc.add(ball);IN.ball=[ball,x,1.13,z-1.3];
    IN.box.push([x,z,.95,2.05]);IN.spots.push({x:x-1.5,z,game:'ro',n:'jouer à la roulette'})}
  // machines à sous, contre le mur droit et le fond
  const scr=w_canvas(256,192,g=>{g.fillStyle='#fff6dc';g.fillRect(0,0,256,192);g.fillStyle='#7d1420';g.fillRect(0,0,256,34);g.fillStyle='#ffe6a6';g.font='800 28px "Barlow Condensed",Arial Narrow,sans-serif';g.textAlign='center';g.fillText('TROIS POISSONS',128,26);['maski','saumon','dore'].forEach((k,i)=>{g.fillStyle='#d6ecec';g.fillRect(10+i*82,50,72,120);g.drawImage(fishCanvas(k),12+i*82,88,68,34);g.drawImage(fishCanvas('brochet'),12+i*82,44,68,34);g.drawImage(fishCanvas('perchaude'),12+i*82,132,68,34)});g.fillStyle='#d3222f';g.fillRect(4,108,248,3)}),sm=new THREE.MeshBasicMaterial({map:scr});
  const slot=(x,z,ry,c)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);const M=[{g:w_box(.86,1.95,.62),c,m:w_M(0,.98,0)},{g:w_box(.94,.2,.7),c:Gd,m:w_M(0,.1,0)},{g:w_box(.94,.1,.7),c:Gd,m:w_M(0,1.98,0)},{g:w_box(.86,.1,.34),c:Gd,m:w_M(0,.92,.42,-.25,0,0)},{g:w_box(.6,.16,.06),c:'#22282b',m:w_M(0,.55,.33)},{g:w_cyl(.02,.02,.5,8),c:'#c8ced2',m:w_M(.52,1.25,.05)},{g:w_sph(.06,10,8),c:'#d3222f',m:w_M(.52,1.52,.05)},{g:w_cyl(.42,.42,.4,20,false),c:'#ffcf7a',m:w_M(0,2.03,.02,Math.PI/2,0,0,1,1,.6)},{g:w_cyl(.2,.2,.08,14),c:Rd,m:w_M(0,.62,1)},{g:w_cyl(.03,.03,.6,8),c:Gd,m:w_M(0,.3,1)}];for(const q of[-.24,0,.24])M.push({g:w_cyl(.05,.05,.04,10),c:q?'#ffd23f':'#d3222f',m:w_M(q,.99,.45)});g.add(new THREE.Mesh(w_merge(M),new THREE.MeshLambertMaterial({vertexColors:true})));const s=new THREE.Mesh(new THREE.PlaneGeometry(.74,.56),sm);s.position.set(0,1.42,.32);g.add(s);IN.box.push([x,z,Math.abs(Math.cos(ry))*.5+.35*Math.abs(Math.sin(ry)),Math.abs(Math.sin(ry))*.5+.35*Math.abs(Math.cos(ry))])};
  ['#7d1420','#1f4f4a','#2b4a86','#7d1420','#1f4f4a'].forEach((c,i)=>slot(4.2+i*1.02,-6.4,0,c));IN.spots.push({x:6.2,z:-4.9,game:'sl',n:'jouer aux Trois poissons'});
  ['#2b4a86','#7d1420','#1f4f4a'].forEach((c,i)=>slot(8.5,3.4+i*1.02,-Math.PI/2,c));IN.spots.push({x:7,z:4.4,game:'sl',n:'jouer aux Trois poissons'});
  // lustres
  for(const[x,z]of[[-4.5,.2],[4.5,-1.4],[0,3.4],[0,-1.4]]){cyl(.02,.02,.7,x,3.85,z,Gd,6);for(const[r,y]of[[.75,3.35],[.45,3.55]]){L.push({g:new THREE.TorusGeometry(r,.035,6,24),c:Gd,m:w_M(x,y,z,Math.PI/2,0,0)});const n=r>.6?12:7;for(let i=0;i<n;i++){const a=i/n*6.283;IN.glow.push([x+Math.cos(a)*r,y+.1,z+Math.sin(a)*r]);L.push({g:new THREE.ConeGeometry(.03,.14,6),c:'#cfe6ee',m:w_M(x+Math.cos(a)*r,y-.1,z+Math.sin(a)*r,Math.PI,0,0)})}}}
  const bulbs=new THREE.InstancedMesh(w_sph(.045,8,6),new THREE.MeshBasicMaterial({color:'#ffe9b8',toneMapped:false}),IN.glow.length);IN.glow.forEach((b,i)=>bulbs.setMatrixAt(i,w_M(...b)));sc.add(bulbs);
  // enseigne néon, trophées, plantes
  const neon=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,map:w_canvas(1024,200,g=>{g.clearRect(0,0,1024,200);g.font='800 130px "Barlow Condensed",Arial Narrow,sans-serif';g.textAlign='center';g.shadowColor='#ff5a3c';g.shadowBlur=26;g.strokeStyle='#ffb199';g.lineWidth=5;g.strokeText('LE VIEUX QUAI',512,140);g.strokeText('LE VIEUX QUAI',512,140)})});add(new THREE.PlaneGeometry(4.6,.9),neon,0,3.35,-6.55);
  for(const[k,x,z,ry]of[['marlin',-8.8,-2.2,Math.PI/2],['maski',-8.8,2.4,Math.PI/2],['thon',8.8,.2,-Math.PI/2]]){const f=fishMesh(k);f.scale.setScalar(1.9);f.position.set(x+(x<0?.2:-.2),2.6,z);f.rotation.y=ry-(x<0?0:0);sc.add(f);box(.06,.75,2.2,x,2.6,z,W2)}
  for(const[x,z]of[[-8.2,-6.2],[-8.2,6.2],[2.2,6.2],[-2.2,6.2]]){cyl(.28,.2,.5,x,.25,z,Gd);for(let i=0;i<9;i++){const a=i*.7;L.push({g:new THREE.ConeGeometry(.07,1.1,4),c:i%2?'#2f6b35':'#3f8a45',m:w_M(x+Math.cos(a)*.22,.95,z+Math.sin(a)*.22,Math.sin(a)*.5,0,-Math.cos(a)*.5)})}IN.box.push([x,z,.35,.35])}
  sc.add(new THREE.Mesh(w_merge(L),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  // croupiers, barmaid, clients : ils regardent vers -z par défaut
  const who=(l,x,z,ry,pose)=>{const a=avatarMesh(l);a.position.set(x,0,z);a.rotation.y=ry;a.userData.play?.(pose);sc.add(a);IN.people.push(a);return a};
  const dl2=(x,z,ry)=>[x-Math.sin(ry)*.62,z-Math.cos(ry)*.62,ry+Math.PI];
  who(5,...dl2(-5.9,-1.6,.5),'idle');who(2,...dl2(-5.9,2.3,.95),'idle');who(4,6.9,.2,Math.PI/2,'idle');who(1,0,-5.75,Math.PI,'idle');
  who(3,1.3,-3.35,0,'idle');who(6,-1.35,-3.3,.35,'cheer');who(7,5.2,-4.95,0,'idle');who(0,4.2,1.5,-Math.PI/2,'cheer');
}
function inEnter(){
  if(S.riding||S.boat||G.ride||FS.st!=='idle')return;if(!IN.scene)inBuild();
  IN.on=true;IN.x=0;IN.z=5.6;pl.yaw=0;pl.pitch=-.04;IN.scene.add(W.cam);setMotor(0);sfx('bell');$('mm').classList.add('hide');toast('Casino du Vieux Quai',2000)}
function inLeave(){if(!IN.on)return;IN.on=false;W.scene.add(W.cam);$('mm').classList.remove('hide');const c=W.casinoF;if(c){pl.x=c.x+2.15*c.q;pl.z=c.z+2.15*c.c;pl.yaw=Math.atan2(-c.q,-c.c);pl.y=c.y+.845+1.68}}
const inSpot=()=>IN.z>5.7&&Math.abs(IN.x)<1.5?{door:1,n:'sortir'}:IN.spots.map(s=>[Math.hypot(s.x-IN.x,s.z-IN.z),s]).filter(q=>q[0]<1.9).sort((a,b)=>a[0]-b[0])[0]?.[1]||null;
function inUse(){const s=inSpot();if(!s)return;if(s.door){inLeave();return}csU.game=s.game;openT('casino')}
function inTick(dt){
  const[f,s]=axis();IN.t+=dt;
  if(f||s){const v=(key.ShiftLeft||key.ShiftRight||PAD.fast?5:3)*dt/Math.max(1,Math.hypot(f,s)),sy=Math.sin(pl.yaw),cy=Math.cos(pl.yaw),dx=(-sy*f+cy*s)*v,dz=(-cy*f-sy*s)*v;
    const can=(x,z)=>Math.abs(x)<8.6&&z>-6.6&&z<6.6&&!IN.box.some(b=>Math.abs(x-b[0])<b[2]+.28&&Math.abs(z-b[1])<b[3]+.28)&&!IN.people.some(p=>Math.hypot(p.position.x-x,p.position.z-z)<.5);
    if(can(IN.x+dx,IN.z)||!can(IN.x,IN.z))IN.x+=dx;if(can(IN.x,IN.z+dz)||!can(IN.x,IN.z))IN.z+=dz;const o=IN.bob;IN.bob+=v*2.6;if(Math.floor(o/6.28)!==Math.floor(IN.bob/6.28))sfx('step')}
  for(const p of IN.people)p.userData.tick?.(dt);for(const[m,v]of IN.spin)m.rotation.y+=v*dt;
  if(IN.ball){const[b,x,y,z]=IN.ball,a=-IN.t*2.3;b.position.set(x+Math.cos(a)*.54,y,z+Math.sin(a)*.54)}
}
function inCam(){W.cam.position.set(IN.x,1.68+jumpY()+(still()?0:Math.sin(IN.bob)*.025),IN.z);W.cam.rotation.set(pl.pitch,pl.yaw,0,'YXZ');if(fov!==S.opt.fov){fov=S.opt.fov;W.cam.fov=fov;W.cam.updateProjectionMatrix()}W.cam.updateMatrixWorld()}

/* ---- saut ---- */
const JP={y:0,v:0};
const jumpY=()=>JP.y;
function jump(){if(!playing||panelOpen||S.boat||S.riding||G.ride||FS.st!=='idle'||JP.y>.01)return;JP.v=4.7;sfx('step')}
function jumpTick(dt){if(JP.v||JP.y>0){JP.v-=12.5*dt;JP.y+=JP.v*dt;if(JP.y<=0){JP.y=0;JP.v=0;sfx('step')}}}

/* ---- difficulté : 0 facile, 1 normale, 2 réaliste ---- */
const DIF=[{win:1.7,luck:.85,strain:.42,slack:5,endu:.72,tear:.12,heave:1,wind:0},{win:1.2,luck:.5,strain:.8,slack:3.1,endu:1,tear:.36,heave:.7,wind:.22},{win:1,luck:.25,strain:1.05,slack:2.3,endu:1.15,tear:.55,heave:.6,wind:.34}];
const dif=()=>DIF[S.opt.dif]||DIF[1];

/* ---- mode admin, pour les tests ---- */
const AD={msg:''};
function adView(){const b=(sub,id,t,go)=>`<button data-act="adm" data-sub="${sub}" data-id="${id}"${go?' class="go"':''}>${t}</button>`,opt=(a,v)=>a.map(o=>`<option value="${o[0]}"${o[0]===v?' selected':''}>${o[1]}</option>`).join('');
  const sel='style="font:600 16px Barlow,sans-serif;min-height:44px;border:1px solid var(--line);border-radius:6px;padding:6px 10px;background:#fff;color:var(--ink);width:100%"';
  return `<p style="margin-bottom:14px;max-width:46em">Pour tester sans attendre. Tout s'applique seulement à ta partie, pas à celle de tes amis.</p>
  <h3 class="sec">Argent</h3><div class="row">${b('cash',1000,'+1 000 $')}${b('cash',50000,'+50 000 $')}${b('cash',1000000,'+1 000 000 $',1)}${b('zero','','Remettre à 60 $')}</div><label for="adcash" style="margin-top:12px">Montant précis<input id="adcash" type="number" min="0" max="1000000000" value="${S.money}" ${sel}></label>${b('set','','Mettre ce montant')}
  <h3 class="sec">Progression</h3><div class="row">${b('lv',1,'Niveau +1')}${b('lv',5,'Niveau +5')}${b('lv',30,'Niveau max.')}${b('all','','Tout débloquer',1)}${b('bait','','Remplir les leurres')}</div>
  <h3 class="sec">Monde</h3><div class="row">${[[6.5,'Aube'],[13,'Midi'],[19.3,'Coucher'],[23,'Nuit']].map(h=>b('hour',h[0],h[1])).join('')}</div><div class="row" style="margin-top:8px">${['Ensoleillé','Nuageux','Pluie','Brume'].map(w=>b('wx',w,w)).join('')}</div>
  <h3 class="sec">Se téléporter</h3><div class="row">${Object.entries(PLACES).map(([k,p])=>b('go',k,p.n)).join('')}</div>
  <h3 class="sec">Poisson au bout de la ligne</h3><label for="adsp">Espèce<select id="adsp" ${sel}>${opt(FISH.map(f=>[f.id,f.n]),AD.sp||'brochet')}</select></label><label for="adw">Taille, de petit à trophée<input id="adw" type="range" min="0" max="1" step=".05" value="${AD.w??.4}"></label><div class="row">${b('fish','','Le ferrer maintenant',1)}${b('cool','','Le mettre dans la glacière')}</div><p role="status" style="margin-top:10px;font-weight:600">${AD.msg}</p>`}
function adAct(sub,id){if(!adOk())return;AD.msg='';const give=()=>{const f=F[AD.sp=$('adsp').value]||FISH[0],t=AD.w=clamp(+$('adw').value||0,0,1),w=Math.round((f.w[0]+(f.w[1]-f.w[0])*t)*100)/100;return{sp:f.id,w,cm:Math.round(f.k*Math.cbrt(w))}};
  if(sub==='cash')S.money=Math.min(1e9,S.money+ +id);else if(sub==='zero')S.money=60;else if(sub==='set')S.money=Math.round(clamp(+$('adcash').value||0,0,1e9));
  else if(sub==='lv'){S.lv=Math.min(MAXLV,S.lv+ +id);S.xp=0}else if(sub==='all'){S.lv=Math.max(S.lv,MAXLV);for(const a of[RODS,REELS,LINES,BOATS,EXTRAS,VEHICLES,PERMITS])for(const o of a)S.own[o.id]=1;for(const l of LURES)if(l.id!=='ver')S.qty[l.id]=Math.max(S.qty[l.id]||0,50);AD.msg='Tout est à toi.'}
  else if(sub==='bait'){for(const l of LURES)if(l.id!=='ver')S.qty[l.id]=Math.max(S.qty[l.id]||0,50);AD.msg='50 de chaque leurre.'}
  else if(sub==='hour')S.hour=+id;else if(sub==='wx'){S.weather=id;S.nextW=8}else if(sub==='go'){G.travel(id,true);return}
  else if(sub==='cool'){S.cooler.push(give());AD.msg='Ajouté à la glacière.'}
  else if(sub==='fish'){const f=give();if(S.riding||IN.on){AD.msg="Descends du véhicule ou sors du casino d'abord.";renderPanel(1);return}if(FS.st!=='idle')recall();closePanel();const a=pl.yaw;let d=6;while(d<30&&height(pl.x-Math.sin(a)*d,pl.z-Math.cos(a)*d)>-1)d+=1;d=Math.min(30,d+8);FS.x=pl.x-Math.sin(a)*d;FS.z=pl.z-Math.cos(a)*d;if(height(FS.x,FS.z)>-.5){toast("Regarde vers l'eau pour faire apparaître le poisson.",2600);return}FS.y=-.4;FS.st='water';FS.ph='bite';FS.bite=f;FS.noBait=true;strike();return}
  save();hud();hotbar();renderPanel(1)}
