/* ============ HABITS : 6 emplacements, 5 qualités, 6 ensembles ============
   Le tissu est peint par un shader sur le corps du personnage (position de repos), les accessoires sont accrochés aux os.
   hbDonner(id) donne une pièce ; HB_L liste tout, avec src pour les pièces qui ne s'achètent pas. */
const HB_S=[['tete','Tête'],['haut','Haut'],['bas','Bas'],['pieds','Pieds'],['mains','Mains'],['acc','Accessoire']];
const HB_Q=[null,['Usagé','#8a8f8c'],['Solide','#3f8f52'],['Pro','#2f78c4'],['Maître','#8a4fc0'],['Légendaire','#d08a12']];
const HB_B={touche:'touches',chance:'chance',xp:'expérience',vente:'prix de vente',force:'force de la ligne',vitesse:'vitesse',froid:'chaleur',discretion:'discrétion',tir:'tir'};
const HB_E={
  quai:{n:'Vieux quai',d:'Hérité du grand-père, avec les trous.',b:{chance:.04,vente:.03}},
  froid:{n:'Grand froid',d:'Moins trente, pis après ?',b:{froid:.25,touche:.05}},
  bois:{n:'Fantôme des bois',d:"On t'a pas vu, on t'a pas entendu.",b:{discretion:.18,tir:.08}},
  mer:{n:'Loup de mer',d:'La vague passe, toi tu restes.',b:{force:.08,touche:.05}},
  mouche:{n:'Maître moucheur',d:'La rivière te salue.',b:{chance:.1,xp:.1}},
  roi:{n:'Roi du fleuve',d:'Même les esturgeons se tassent.',b:{chance:.2,force:.1,vente:.1}}};
/* t haut, p bas, f pieds, h mains : {p motif, c couleurs, ...} ; x accessoires 3D ; k jupe de manteau */
const HB_R=[ // id, nom, emplacement, qualité, niveau, ensemble, bonus, description, style, source
['casq','Casquette de la coop','tete',1,1,'quai',{chance:.01},"La palette est cassée juste comme il faut.",{x:['casq'],c:['#b5472f','#efe6cf']}],
['carreaux','Chemise de bûcheron','haut',1,1,'quai',{froid:.05,vente:.01},"Le rouge a pâli, pas toi.",{t:{p:2,c:['#a92a26','#2a1614','#d9b48a'],zip:2,pock:1,col:1}}],
['jeans','Jeans rapiécés','bas',1,1,'quai',{vitesse:.01},"Trois pièces aux genoux, dont une en rideau.",{p:{p:8,c:['#46688f','#8a6a4a','#5a3a22'],knee:1}}],
['caout','Bottes de caoutchouc','pieds',1,2,'quai',{touche:.01},"L'eau entre pas. Elle sort pas non plus.",{f:{p:0,c:['#2f6b3f','#e8dcb8','#e2b23a'],h:.36,g:.5},x:['tige']}],
['jardin','Gants de jardin','mains',1,1,'quai',{force:.01},"Des picots de caoutchouc, pis un peu de terre.",{h:{p:11,c:['#e9dfc2','#d98a2c'],gx:.53}}],
['boite','Boîte à vers de ceinture','acc',1,2,'quai',{touche:.02},"Une canette, une corde, douze locataires.",{x:['boite']}],
['paille','Chapeau de paille','tete',1,2,0,{touche:.02},"De l'ombre partout, sauf sur les oreilles.",{x:['paille']}],
['sabots','Sabots de quai','pieds',1,3,0,{vitesse:.02},"Personne les trouve beaux. Tout le monde en a.",{f:{p:0,c:['#e0662b','#f4e6cf','#f4e6cf'],h:.1},x:['sabots']}],
['mariniere','Marinière rayée','haut',2,4,0,{touche:.03,chance:.01},"Vingt et une rayures, une par victoire.",{t:{p:1,c:['#f4f1e6','#22375c','#22375c'],col:0}}],
['patte','Patte de lièvre','acc',2,5,0,{chance:.04},"Porte chance à tout le monde, sauf au lièvre.",{x:['patte']}],
['salopette','Salopette de denim','bas',2,5,0,{vente:.02,force:.01},"Sept poches. La huitième est un trou.",{p:{p:8,c:['#31527f','#d9a441','#c98f34'],bib:1}}],
['tuque','Tuque à pompon','tete',2,4,'froid',{froid:.15},"Tricotée par une matante qui compte pas ses heures.",{x:['tuque'],c:['#b3202c','#f4f1e8']}],
['parka','Parka du nord','haut',2,6,'froid',{froid:.3,vitesse:-.01},"Le capuchon a de la fourrure, le reste a du duvet.",{t:{p:4,c:['#1f4f7a','#16395a','#e8a23a'],zip:1,pock:2,inf:.03},k:[1.03,.76,.03],x:['capuche']}],
['neige','Pantalon de neige','bas',2,5,'froid',{froid:.2},"Fait zwip-zwip à chaque pas.",{p:{p:4,c:['#22303a','#e8a23a','#16202a'],inf:.02,knee:1}}],
['feutre','Bottes de feutre','pieds',2,5,'froid',{froid:.2},"Deux livres chacune, mais les orteils bougent encore.",{f:{p:6,c:['#6b4628','#1d2224','#e9dfc9'],h:.34,inf:.014},x:['mouton','lacets']}],
['mitaines','Mitaines de trappeur','mains',2,6,'froid',{froid:.15,force:.01},"Cuir dehors, castor dedans.",{h:{p:6,c:['#a8713c','#efe6d2'],gx:.47,inf:.008},x:['mouton2']}],
['foulard','Foulard de laine','acc',2,4,'froid',{froid:.12},"Six pieds de long, on sait pas pourquoi.",{x:['foulard'],c:['#d8a02e','#7a2230']}],
['hockey','Chandail du village','haut',3,10,0,{xp:.04,vitesse:.02},"Finale régionale, 1987. On en parle encore.",{t:{p:12,c:['#1f4f9a','#f4f1e8','#c4252b'],inf:.018}}],
['boonie','Chapeau feuillu','tete',3,10,'bois',{discretion:.07,tir:.02},"Un geai a essayé de s'y installer.",{x:['boonie']}],
['camo','Veste de camouflage','haut',3,12,'bois',{discretion:.1,tir:.03},"Dépose-la dans le bois, tu la retrouveras jamais.",{t:{p:3,c:['#5d6b3a','#39431f','#8c7a50'],zip:1,pock:2,inf:.014},k:[1.03,.88,.018]}],
['cargo','Pantalon cargo','bas',3,11,'bois',{discretion:.06,vitesse:.01},"Tellement de poches que tes clés sont perdues à vie.",{p:{p:3,c:['#5d6b3a','#39431f','#8c7a50'],inf:.01},x:['cargo']}],
['feutrees','Bottes feutrées','pieds',3,13,'bois',{discretion:.08,vitesse:.03},"Semelle de feutre. Les branches craquent, pas toi.",{f:{p:0,c:['#4b4a35','#23241a','#7f7a52'],h:.28},x:['lacets']}],
['tactic','Gants de pisteur','mains',3,10,'bois',{tir:.05,discretion:.03},"Le bout des doigts reste libre pour la détente.",{h:{p:3,c:['#5d6b3a','#39431f','#8c7a50'],gx:.54,fg:1}}],
['feuillage','Cape de feuillage','acc',3,15,'bois',{discretion:.12},"Mille guenilles cousues par un gars très patient.",{x:['ghillie']}],
['suroit','Suroît jaune','tete',3,12,'mer',{touche:.04,froid:.04},"La pluie coule dans le dos du voisin.",{x:['suroit']}],
['cire','Ciré du large','haut',3,14,'mer',{force:.04,froid:.08},"Il a vu trois tempêtes et un baptême.",{t:{p:0,c:['#f0b81f','#d99a10','#22303a'],zip:3,pock:2,gl:.9,inf:.02},k:[1.03,.74,.025]}],
['cirebas','Salopette cirée','bas',3,13,'mer',{force:.04,touche:.02},"Elle tient debout toute seule dans le coin.",{p:{p:0,c:['#e08a1a','#22303a','#22303a'],bib:1,gl:.8,inf:.014}}],
['marin','Bottes de marin','pieds',3,12,'mer',{force:.02,vitesse:.02},"Blanches comme au premier jour, une fois par année.",{f:{p:0,c:['#f1efe6','#c9b27a','#22405c'],h:.38,g:.7},x:['tige']}],
['filets','Gants de tireur de filets','mains',3,13,'mer',{force:.06},"Orange pour qu'on retrouve au moins les mains.",{h:{p:0,c:['#e4572e','#22303a'],gx:.44,gl:.6}}],
['flotte','Veste de flottaison','acc',3,14,'mer',{force:.03,vente:.03},"Obligatoire à bord. Belle, c'est en option.",{x:['flotte']}],
['ceinture','Ceinture de trophées','acc',4,22,0,{vente:.07,xp:.04},"Un médaillon par tournoi, pis un pour la fête.",{x:['trophees']}],
['chapka','Chapka du trappeur','tete',4,20,0,{froid:.28,tir:.04},"Les oreilles descendent quand le thermomètre aussi.",{x:['chapka']}],
['mouches','Feutre aux mouches','tete',4,20,'mouche',{touche:.07,chance:.03},"Vingt mouches piquées dedans. Attention quand tu te grattes.",{x:['feutre']}],
['gilet','Gilet à poches','haut',4,24,'mouche',{touche:.06,xp:.05},"Il y a une pince là-dedans. Quelque part.",{t:{p:2,c:['#e6dcc0','#b9c6b4','#8a9f8c'],zip:0,col:1},x:['gilet']}],
['waders','Cuissardes de rivière','bas',4,22,'mouche',{touche:.05,froid:.08},"De l'eau jusqu'au nombril, au sec jusqu'au cœur.",{p:{p:0,c:['#5f6b52','#7d8a6a','#3a4232'],bib:1,inf:.022,knee:1}}],
['crampons','Bottes à crampons','pieds',4,23,'mouche',{vitesse:.05,chance:.02},"Les roches glissantes ont peur de toi.",{f:{p:6,c:['#7a5c3a','#23282b','#4a3422'],h:.24},x:['lacets','crampons']}],
['demi','Mitaines de monteur','mains',4,21,'mouche',{chance:.05},"Tricot fin : tu attaches un nœud à moins dix.",{h:{p:5,c:['#7f8a94','#e9e2d0'],gx:.45,fg:1}}],
['epuisette','Épuisette de dos','acc',4,25,'mouche',{force:.06,chance:.04},"Aimantée, en noyer. Le poisson est flatté.",{x:['epuisette']}],
['cuir','Veste du Grand Sec','haut',4,18,0,{discretion:.12,vente:.05},"Doublure pleine de poches secrètes. Il en a une pareille.",{t:{p:6,c:['#33261e','#1c1512','#b99a5a'],zip:1,col:1,gl:.5,inf:.016},k:[1.03,.9,.016]},{t:'noir',txt:'En vente chez le Grand Sec, à partir du rang Associé.'}],
['couronne','Couronne du fleuve','tete',5,1,'roi',{chance:.12,xp:.08},"Des arêtes d'or, montées par personne qu'on connaisse.",{x:['couronne']},{t:'prise',txt:'Attrape 60 trophées.',k:'trophees',but:60}],
['ecailles','Manteau d\'écailles','haut',5,1,'roi',{force:.12,chance:.06},"Chaque écaille vient d'un poisson qui a dit oui.",{t:{p:7,c:['#1f8f8a','#0c4a5a','#ffd76a'],zip:1,col:1,gl:1,inf:.018},k:[1.03,.66,.03]},{t:'carnet',txt:'Remplis 150 espèces dans ton carnet.',k:'especes',but:150}],
['nageoires','Pantalon du remous','bas',5,1,'roi',{touche:.1,vitesse:.04},"Tissé la nuit, entre deux courants.",{p:{p:7,c:['#124f73','#0a2c48','#8fe6da'],gl:1,inf:.01}},{t:'prise',txt:'Prends 30 poissons de 20 kg ou plus, la nuit.',k:'nuit',but:30}],
['hamecons','Bottes aux hameçons d\'or','pieds',5,1,'roi',{vitesse:.1,force:.05},"Elles s'accrochent au fond de l'eau pour toi.",{f:{p:6,c:['#0c3a48','#e2b23a','#e2b23a'],h:.37,g:.8,gl:.8},x:['orbotte']},{t:'prise',txt:"Prends 40 poissons dans plus de 25 m d'eau.",k:'creux',but:40}],
['neptune','Gants du fleuve','mains',5,1,'roi',{force:.15},"La ligne les reconnaît et elle se tait.",{h:{p:7,c:['#1f8f8a','#0c4a5a','#ffd76a'],gx:.42,gl:1},x:['ormain']},{t:'prise',txt:'Sors 5 poissons de 150 kg ou plus.',k:'geants',but:5}],
['cape','Cape du passeur','acc',5,1,'roi',{discretion:.18,vente:.1},"Bleu de nuit, doublée de silence.",{x:['cape']},{t:'noir',txt:'Cadeau du Grand Sec quand ta réputation est au maximum.'}],
['carcajou','Manteau de carcajou','haut',5,1,0,{froid:.45,tir:.12},"Trouvé roulé en boule dans un camp. Il grogne encore un peu.",{t:{p:9,c:['#3a2a1e','#8a6a42','#15100c'],inf:.034},k:[1.03,.74,.04],x:['collet']},{t:'chasse',txt:'Récolte 8 trophées de chasse.',k:'chasse',but:8}],
['fumees','Lunettes fumées du Grand Sec','acc',5,1,0,{chance:.08,discretion:.1,vente:.06},"Il voit clair la nuit avec ça. Demande pas comment.",{x:['fumees']},{t:'noir',txt:'Vends pour 60 000 $ au marché noir.'}]];
const hbPx=(lv,m)=>{const v=.6*(14+4.2*lv**1.9)*m,k=v<500?5:v<5000?25:100;return Math.round(v/k)*k};
const HB_L=HB_R.map(([i,n,s,q,lv,set,b,d,x,src])=>({id:'hb_'+i,n,s,q,lv,set:set||null,b,d,x,src:src||null,price:src&&src.t!=='noir'||q===5?0:hbPx(lv,[0,12,24,36,48][q]*({haut:1.35,bas:1.15,acc:1.1,mains:.75}[s]||.9))}));
const HB_I=Object.fromEntries(HB_L.map((o,i)=>[o.id,{...o,i}]));
const hbQ=q=>`<i class="hbq" style="background:${HB_Q[q][1]}"></i>${HB_Q[q][0]}`;
const hbPc=v=>(v>0?'+':'−')+nf(Math.abs(v)*100)+'\u00a0%';
const hbBon=b=>Object.entries(b).map(([k,v])=>`${hbPc(v)} ${HB_B[k]}`);
for(const o of HB_L)EXTRAS.push({id:o.id,n:o.n,price:o.price,lv:o.lv,d:o.d,g:'habit',by:o.q===5?'nul':o.src&&o.src.t==='noir'?'noir':'josee',st:[hbQ(o.q),HB_S.find(s=>s[0]===o.s)[1],...hbBon(o.b),o.set?`Ensemble ${HB_E[o.set].n}`:'']});

/* ---- état ---- */
const hbS=()=>S.hb&&S.hb.o&&S.hb.c?S.hb:(S.hb=hbClean(S.hb));
const HB_C=['nuit','creux','geants','chasse'];
function hbClean(o){const r={v:1,o:{},c:{}},ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};o=ob(o);
  for(const[s]of HB_S){const id=ob(o.o)[s];if(typeof id==='string'&&Object.hasOwn(HB_I,id)&&HB_I[id].s===s)r.o[s]=id}
  for(const k of HB_C)r.c[k]=Math.round(num(ob(o.c)[k],0,0,99999));return r}
const hbWorn=()=>{const o=hbS().o;return HB_S.map(([s])=>{const id=o[s];return id&&S.own[id]&&HB_I[id]?HB_I[id]:null})};
function hbSets(w=hbWorn()){const n={};for(const o of w)if(o&&o.set)n[o.set]=(n[o.set]||0)+1;return n}
// bonus d'ensemble : la moitié à 3 pièces, le plein à 6
const hbSetMul=n=>n>=6?1:n>=3?.4:0;
function hbStat(k,w=hbWorn()){let s=0;for(const o of w)if(o)s+=o.b[k]||0;const n=hbSets(w);for(const e in n)s+=(HB_E[e].b[k]||0)*hbSetMul(n[e]);return s}
let hbCache=null,hbCK='';
const hbStatC=k=>{const o=hbS().o;let q='';for(const[s]of HB_S)q+=(o[s]&&S.own[o[s]]?o[s]:'')+'|';if(q!==hbCK){hbCK=q;hbCache={};for(const b in HB_B)hbCache[b]=hbStat(b)}return hbCache[k]||0};
function hbDonner(id){if(typeof id==='string'&&id.slice(0,3)!=='hb_')id='hb_'+id;const o=Object.hasOwn(HB_I,id)&&HB_I[id];if(!o||S.own[id])return false;S.own[id]=1;if(!hbS().o[o.s])hbS().o[o.s]=id;toast('Nouvel habit : '+o.n,3600);sfx('level');if(o.q>=4)annonce('a trouvé '+o.n);save();return true}
const hbProg=o=>{const k=o.src&&o.src.k;return k?k==='trophees'?S.trophies||0:k==='especes'?Object.keys(S.log).length:hbS().c[k]||0:0};
function hbCheck(){for(const o of HB_L)if(o.src&&o.src.but&&!S.own[o.id]&&hbProg(o)>=o.src.but)hbDonner(o.id)}

/* ---- tissu ---- */
const HB_GL=`
uniform vec3 hC[13];uniform vec4 hT,hT2,hP,hP2,hF,hF2,hH,hH2,hOnly;varying vec3 vB;varying vec4 vW;float hbGl=0.;
float hbh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float hbn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hbh(i),hbh(i+vec2(1,0)),f.x),mix(hbh(i+vec2(0,1)),hbh(i+vec2(1,1)),f.x),f.y);}
vec3 hbPat(float k,vec2 u,vec3 a,vec3 b,vec3 c){
  if(k<.5)return a*(.95+.1*hbn(u*60.));
  if(k<1.5)return mix(a,b,smoothstep(.56,.6,fract(u.y*19.)));
  if(k<2.5){float x=step(.5,fract(u.x*8.5+.25)),y=step(.5,fract(u.y*8.5));vec3 r=mix(a,b,(x+y)*.42);float l=max(step(.93,fract(u.x*8.5)),step(.93,fract(u.y*8.5+.25)));return mix(r,c,l*.55)*(.94+.12*step(.5,fract((u.x+u.y)*150.)));}
  if(k<3.5){float n=hbn(u*13.)*.65+hbn(u*31.+7.)*.35,m=hbn(u*17.+40.)*.6+hbn(u*39.)*.4;return n>.55?b:m>.56?c:mix(a,a*1.25,step(.6,hbn(u*22.+90.)));}
  if(k<4.5){float f=fract(u.y*11.);return a*(.62+.5*pow(sin(f*3.1416),.45))*(.96+.08*hbn(u*70.));}
  if(k<5.5){float r=step(.5,fract(u.y*46.+abs(fract(u.x*46.)-.5)));vec3 q=a*(.86+.2*r);float g=fract(u.y*7.);float z=abs(fract(u.x*14.)-.5)*.3;if(g>.35+z&&g<.5+z)q=b*(.86+.2*r);return q;}
  if(k<6.5)return a*(.78+.3*hbn(u*26.)+.16*hbn(u*90.));
  if(k<7.5){vec2 q=u*vec2(26.,30.);float r=floor(q.y);q.x+=.5*mod(r,2.);vec2 f=fract(q)-vec2(.5,.1);float d=length(f*vec2(1.,.82));vec3 t=mix(a,b,smoothstep(.1,.62,d)*.9);t+=c*.42*smoothstep(.2,.02,length(f-vec2(-.1,.2)));return mix(t,b*.45,smoothstep(.5,.6,d));}
  if(k<8.5){vec2 q=u*230.;return a*(.82+.2*step(.5,fract(q.x+q.y))+.18*hbn(u*vec2(40.,12.)));}
  if(k<9.5){float n=hbn(vec2(u.x*95.,u.y*20.)),m=hbn(vec2(u.x*150.+3.,u.y*34.)),l=hbn(u*7.);return mix(mix(c,a,smoothstep(.1,.6,n)),b,smoothstep(.55,.95,m)*.75*(.4+l));}
  if(k<11.5){vec2 f=fract(u*42.)-.5;return mix(a,b,1.-smoothstep(.22,.3,length(f)));}
  return a;}
vec3 hbShade(vec3 o){
  vec3 p=vB;float ax=abs(p.x),W=max(max(vW.x,vW.y),max(vW.z,vW.w));bool fr=p.z>.075;
  if(W<.5){if(hOnly.x+hOnly.y+hOnly.z+hOnly.w>.5)discard;return o;}
  bool arm=vW.x>.5&&ax>.2;vec3 r=o;float g=0.,on=0.;
  vec2 ub=vec2(p.x+(p.z-.05)*.9*sign(p.x+.0001),p.y),ua=vec2((p.y-1.43)*1.+(p.z-.06)*.9,ax);
  bool top=vW.x>.5||(vW.y>.5&&p.y>hT2.w);
  if(top&&hT.x>-.5&&!(arm&&ax>hT.y)){vec2 u=arm?ua:ub;on=1.;g=hT2.y;
    if(hT.x>11.5){float v=arm?(ax-.2)*1.:1.5-p.y;r=hC[0];float s=arm?smoothstep(.0,.004,.035-abs(ax-.42)):smoothstep(.0,.004,.035-abs(p.y-1.08));r=mix(r,hC[1],s);float s2=arm?smoothstep(.0,.004,.012-abs(ax-.42)):smoothstep(.0,.004,.012-abs(p.y-1.08));r=mix(r,hC[2],s2);
      if(p.y>1.42&&!arm)r=hC[1];float dd=length((p.xy-vec2(0.,1.27))*vec2(1.,1.));if(fr){if(dd<.078)r=hC[1];if(dd<.066)r=hC[2];float fi=length((p.xy-vec2(.008,1.27))*vec2(1.,2.1));if(fi<.04||(abs(p.x+.042)<.016&&abs(p.y-1.27)<.026*(-(p.x+.024)/.03)))r=hC[1];}r*=.93+.1*step(.5,fract(u.y*90.));}
    else r=hbPat(hT.x,u,hC[0],hC[1],hC[2]);
    if(hT.z>.5&&(arm?ax<.3:p.y>1.35))r=hC[1];
    if(!arm&&vW.x>.5){
      if(fr&&hT.w>.5&&p.y<1.47){if(hT.w<1.5){if(ax<.011)r=mix(hC[2],hC[1],step(.5,fract(p.y*95.)));else if(ax<.02)r*=.7;}
        else{if(ax<.024)r=mix(r,hC[1],.35);if(ax<.028&&ax>.024)r*=.6;vec2 q=vec2(p.x,(fract(p.y*(hT.w>2.5?9.:13.))-.5)/(hT.w>2.5?9.:13.));if(hT.w>2.5?(abs(q.x)<.021&&abs(q.y)<.009):length(q)<.0085)r=hT.w>2.5?hC[2]:vec3(.85,.8,.68);}}
      if(fr&&hT2.x>.5){vec2 q=vec2(ax-.088,p.y-1.3);vec2 d=abs(q)-vec2(.036,.036);float e=max(d.x,d.y);if(e<0.){r=mix(r,hC[1],.25)*(e>-.004?.6:1.);if(abs(q.y-.02)<.0025)r*=.6;}
        if(hT2.x>1.5){q=vec2(ax-.09,p.y-1.1);d=abs(q)-vec2(.045,.04);e=max(d.x,d.y);if(e<0.){r=mix(r,hC[1],.25)*(e>-.004?.6:1.);if(abs(q.y-.022)<.003)r*=.55;}}}
      if(hT2.z>.5&&p.y>1.475)r=mix(hC[1],hC[0],.35);
      if(p.y<1.035&&hT2.w>5.)r=mix(r,hC[1],.55);}
    if(arm&&ax>hT.y-.03)r=hC[1];}
  else if(arm&&hT.x>-.5){r=hC[12];if(hOnly.x>.5)discard;}
  if((vW.y>.5&&!(top&&on>.5))||(hP2.x>.5&&vW.x>.5&&!arm)){
    if(hP.x>-.5){bool leg=vW.y>.5;bool sho=p.y<hP.z;
      float wy=p.z>.05?1.35-smoothstep(.09,.13,ax)*.1:1.22;bool bib=!leg&&hP2.x>.5&&(p.y<wy&&(ax<.128||p.y<1.1));bool str=!leg&&hP2.x>.5&&!bib&&abs(ax-.098)<.019&&p.y<1.62;
      if(leg&&sho){r=hC[12];if(hOnly.y>.5)discard;}
      else if(leg||bib){vec2 u=ub;r=hbPat(hP.x,u,hC[3],hC[4],hC[5]);g=hP.w;on=1.;
        if(!bib&&hP2.x<.5&&p.y>.985&&p.y<1.03){r=hC[5];if(fr&&ax<.022)r=vec3(.75,.62,.3);if(fr&&ax<.013&&abs(p.y-1.007)<.012)r=hC[5]*.6;}
        if(hP2.y>.5&&p.z>.06&&abs(p.y-.5)<.062&&abs(ax-.115)<.05){float e=max(abs(p.y-.5)-.062,abs(ax-.115)-.05);r=mix(hC[4],hC[4]*.6,step(-.005,e))*(.9+.15*hbn(p.xy*70.));}
        if(leg&&abs(ax-.112)<.0035&&p.z>.07&&hP.x<6.5&&hP.x!=2.)r*=.8;
        if(leg&&p.y>.86&&p.y<.95&&fr&&abs(ax-.125-(p.y-.9)*.35)<.004)r*=.55;
        if(bib){if(fr&&abs(p.x)<.062&&abs(p.y-1.23)<.045){float e=max(abs(p.x)-.062,abs(p.y-1.23)-.045);r=mix(r*1.12,hC[4],step(-.004,e)*.8);if(abs(p.x)<.002)r=hC[4];}if(p.y>wy-.012)r=hC[4];if(fr&&length(vec2(ax-.098,p.y-1.325))<.0125)r=vec3(.85,.72,.36);}}
      else if(str){r=hbPat(hP.x,ub,hC[3],hC[4],hC[5])*.92;g=hP.w;on=1.;if(abs(ax-.098)>.0155)r=hC[4];}
      else if(hOnly.y>.5&&hOnly.x<.5)discard;}
    else if(hOnly.y>.5)discard;}
  if(hF.x>-.5&&(vW.y>.5||vW.z>.5)){if(p.y<hF.y){r=hbPat(hF.x,ub,hC[6],hC[7],hC[8]);g=hF.z;on=1.;if(p.y<.034)r=hC[7]*(.8+.3*step(.5,fract(p.z*38.)));else if(p.y<.043)r*=.6;if(p.y>hF.y-.028)r=hC[8];if(hF.w>.5&&hF.w<.65&&abs(p.y-.13)<.006)r*=.8;}else if(hOnly.z>.5)discard;}
  else if(vW.z>.5&&hOnly.z>.5)discard;
  if(hH.x>-.5&&(vW.w>.5||(arm&&ax>hH.y))){vec2 u=vec2((p.y-1.43)*1.+(p.z-.06)*.9,ax);r=hbPat(hH.x,u,hC[9],hC[10],hC[11]);g=hH.w;on=1.;if(vW.w<.5&&ax<hH.y+.02)r=hC[10];if(hH.z>.5&&ax>.735)r=hC[12];if(hH.z>.5&&ax>.725&&ax<.735)r=hC[9]*.6;}
  else if(hOnly.w>.5)discard;
  if(hOnly.x>.5&&vW.x<.5&&on<.5)discard;
  if(hOnly.x>.5&&vW.w>.5)discard;if(hOnly.y>.5&&(vW.w>.5||vW.z>.5))discard;
  if(hOnly.x>.5&&vW.z>.5)discard;if(hOnly.z>.5&&vW.x>.5)discard;
  if(!gl_FrontFacing)r*=.42;hbGl=g;return r*(p.y<1.05?.88+.12*p.y:1.);}
`;
const hbCol=c=>new THREE.Color(c);
function hbMat(w,look,only){ // w : liste de pièces (ou objets {x:{…}})
  const q={};for(const o of w)if(o)for(const k of['t','p','f','h'])if(o.x[k])q[k]=o.x[k];const t=q.t,p=q.p,f=q.f,h=q.h,V=(...a)=>new THREE.Vector4(...a.map(x=>+x||0)),b=(PP_LOOK[look]||PP_LOOK[0]).c.Skin||'#c98a62';
  const cs=[...(t?t.c:[0,0,0]),...(p?p.c:[0,0,0]),...(f?f.c:[0,0,0]),...(h?[h.c[0],h.c[1],h.c[2]||h.c[1]]:[0,0,0]),b].map(c=>hbCol(c||'#777777')),kk=w.find(o=>o&&o.x.k&&o.x.t);
  const U={hC:{value:cs},hT:{value:V(t?t.p:-1,t?t.sl||.64:0,t&&t.yoke,t&&t.zip)},hT2:{value:V(t&&t.pock,t&&t.gl,t&&t.col,kk?Math.max(.8,kk.x.k[1]):9)},hP:{value:V(p?p.p:-1,0,p&&p.sho,p&&p.gl)},hP2:{value:V(p&&p.bib,p&&p.knee)},hF:{value:V(f?f.p:-1,f&&f.h,f&&f.gl,f&&f.g)},hF2:{value:V(/^(menCasual|menBeach)$/.test((PP_LOOK[look]||{}).b)?.03:.008)},hH:{value:V(h?h.p:-1,h?h.gx:9,h&&h.fg,h&&h.gl)},hH2:{value:V()},
    hOnly:{value:V(...(only||[0,0,0,0]))},hI:{value:V(t?t.inf||.007:0,p?p.inf||.004:0,f?f.inf||.006:0,h?h.inf||.0035:0)}};
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:only?THREE.DoubleSide:THREE.FrontSide});m.customProgramCacheKey=()=>'hb3';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 hbB;attribute vec3 hbN;attribute vec4 hbW;varying vec3 vB;varying vec4 vW;uniform vec4 hI,hT,hF,hH,hP2,hP,hF2;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vB=hbB;vW=hbW;{float ax=abs(hbB.x),k=0.;if(hbW.x>.5){k=ax<hT.y?hI.x:0.;if(hP2.x>.5&&ax<.16&&hbB.y<1.36)k=max(k+.004,hI.y);if(ax>hH.y&&hH.x>-.5)k=max(k,hI.x+.004)+hI.w;}else if(hbW.y>.5){k=hbB.y>hP.z?hI.y+(hP.x>-.5?hF2.x*(1.-smoothstep(.58,.72,hbB.y)):0.):0.;if(hF.x>-.5&&hbB.y<hF.y)k=hI.y*.6+hI.z;}else if(hbW.z>.5)k=hF.x>-.5?hI.z:0.;else if(hbW.w>.5)k=hI.w;transformed+=hbN*k;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HB_GL).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=hbShade(diffuseColor.rgb);').replace('#include <opaque_fragment>',`{vec3 hv=normalize(vViewPosition);float hs=pow(max(0.,dot(normalize(normal),normalize(hv+vec3(.25,.7,.3)))),26.),hr=pow(1.-max(0.,dot(normalize(normal),hv)),3.);outgoingLight+=hbGl*(hs*.9+hr*.35)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*.6+vec3(.015));}
#include <opaque_fragment>`)};
  return m}
const hbGC={};
function hbGeo(look,hat){const key=look+(hat?'h':'');if(hbGC[key])return hbGC[key];const o=PP_LOOK[look],D=self.PEOPLE_DATA[o.b],g=ppBody(look).clone(),N=g.attributes.position.count,P=g.attributes.position.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,W=new Float32Array(N*4),nm=D.b.map(b=>b[0]),m=ppB64(D.c,Uint8Array),C=g.attributes.color.array;
  const hd=D.b.find(b=>b[0]==='Head')[3],hatM=o.b==='menFarmer'?['Beige','Red']:o.b==='menWorker'||o.b==='womenWorker'?['Worker_Yellow']:[],hair=hbCol(o.c.Hair||o.c.DarkBrown||o.c.Eyebrows||'#4a2e1c');
  for(let i=0;i<N;i++){let b=0;for(let j=1;j<4;j++)if(sw[i*4+j]>sw[i*4+b])b=j;const n=nm[si[i*4+b]],y=P[i*3+1];let z=-1;
    if(/^(Chest|Torso|Abdomen|Shoulder|UpperArm|LowerArm)/.test(n))z=n==='Abdomen'&&y<.985?1:0;else if(n==='Hips'||n==='Root')z=y>1.0?0:1;else if(/^(Upper|Lower)Leg/.test(n))z=y>1.06?0:1;else if(/^Foot/.test(n))z=2;else if(/^(Hand|Index|Middle|Ring|Pinky|Thumb)/.test(n))z=3;else if(n==='Neck'&&y<1.5)z=0;
    if(z>=0)W[i*4+z]=1;
    if(hat&&n==='Head'){const h=hatM.includes(D.m[m[i]]);if(h){C[i*3]=hair.r;C[i*3+1]=hair.g;C[i*3+2]=hair.b}if(y>hd+.14||h){const dx=P[i*3]/.1,dy=(y-hd-.14)/.1,dz=(P[i*3+2]-.045)/.115,l=Math.hypot(dx,dy,dz);if(l>1){P[i*3]/=l;P[i*3+1]=hd+.14+(y-hd-.14)/l;P[i*3+2]=.045+(P[i*3+2]-.045)/l}}}}
  const n=g.attributes.normal,H=new Map(),A=new Float32Array(N*3);for(let i=0;i<N;i++){const k=Math.round(P[i*3]*900)+'_'+Math.round(P[i*3+1]*900)+'_'+Math.round(P[i*3+2]*900);let v=H.get(k);if(!v)H.set(k,v=[0,0,0]);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);A[i]=0;H.set(i,v)}
  for(let i=0;i<N;i++){const v=H.get(i),l=Math.hypot(...v)||1;A[i*3]=v[0]/l;A[i*3+1]=v[1]/l;A[i*3+2]=v[2]/l}
  g.setAttribute('hbB',new THREE.BufferAttribute(P.slice(),3));g.setAttribute('hbN',new THREE.BufferAttribute(A,3));g.setAttribute('hbW',new THREE.BufferAttribute(W,4));return hbGC[key]=g}
// géométrie d'appoint en position de repos, peinte par le même tissu
function hbZone(g,z){const n=g.attributes.position.count,W=new Float32Array(n*4),c=new Float32Array(n*3).fill(1);for(let i=0;i<n;i++)W[i*4+z]=1;g.setAttribute('hbB',g.attributes.position.clone());g.setAttribute('hbN',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('hbW',new THREE.BufferAttribute(W,4));g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}

/* ---- accessoires 3D, accrochés aux os. A(os,géométrie,matière,x,y,z,rx,ry,rz,sx,sy,sz) ---- */
const hbLa=(p,n=26)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n),hbTo=(r,t,a=10,b=26,c=Math.PI*2)=>new THREE.TorusGeometry(r,t,a,b,c),hbSp=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b),HB2=THREE.DoubleSide,hbOr=()=>mdMat('#e2b23a',110),hbM=(c,s=0)=>ppMat(c,s?HB2:THREE.FrontSide);
const hbTube=(p,r,n=30)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),n,r,7);
function hbFur(A,b,x,y,z,r,t,c,o={}){const q=[],N=o.n||44,R=ppRnd(Math.round(r*9e3)+7);for(let i=0;i<N;i++){const a=i/N*6.283,k=t*(.8+.5*R());q.push({g:new THREE.IcosahedronGeometry(k,0),c:mdMix(c,R()<.5?'#ffffff':'#000000',R()*.28),m:w_M(Math.cos(a)*r+(R()-.5)*t*.6,(R()-.5)*t*1.1,Math.sin(a)*r*(o.k||1)+(R()-.5)*t*.6,R()*6,R()*6,R()*6)})}A(b,w_merge(q),hbFur.m||(hbFur.m=ppBM2()),x,y,z,o.rx||0,0,o.rz||0)}
const HB_X={
  casq(A,H,c){const y=H+.158,z=.045,m=hbM(c[0]);A('Head',new THREE.SphereGeometry(.123,28,14,0,6.283,0,1.571),m,0,y,z,-.08,0,0,1,.86,1.13);A('Head',new THREE.SphereGeometry(.1245,20,12,.95,1.25,.38,1.19),hbM(c[1]),0,y,z,-.08,0,0,1,.86,1.13);A('Head',ppCy(.1255,.1255,.022,30),hbM(mdDark(c[0],.35)),0,y+.004,z,-.08,0,0,1,1,1.13);
    const v=new THREE.Shape();v.absarc(0,0,.118,0,Math.PI,false);v.absellipse(0,0,.118,.016,Math.PI,0,true);A('Head',new THREE.ExtrudeGeometry(v,{depth:.01,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:18}),m,0,y+.008,z+.098,Math.PI/2+.13,0,0,1,.95,1);A('Head',hbSp(.013,8,6),hbM(c[1]),0,y+.105,z-.01);
    for(let i=0;i<4;i++)A('Head',new THREE.TorusGeometry(.0045,.0016,5,8),hbM(mdDark(c[0],.5)),Math.cos(i*1.571+.78)*.085,y+.07,z+Math.sin(i*1.571+.78)*.095,1.2,0,0);A('Head',ppBx(.05,.03,.004),hbM('#2d5f8e'),0,y+.05,z+.124,-.45)},
  paille(A,H){const y=H+.215,z=.045;A('Head',hbLa([[0,.115],[.06,.112],[.1,.092],[.118,.05],[.122,0],[.17,-.02],[.24,-.004],[.262,.012],[.258,.004],[.17,-.03],[.12,-.012]],36),(HB_X.pm||(HB_X.pm=new THREE.MeshLambertMaterial({map:ppTex(256,128,(g,w,h)=>{g.fillStyle='#dfc37a';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){g.fillStyle=((i+j)/4)%2?'#c9a95c':'#f0dca0';g.fillRect(i,j,3,3)}}),side:HB2}))),0,y,z,-.1,0,0,1,1,1.1);A('Head',ppCy(.1215,.1255,.03,28,true),hbM('#1f5a63',1),0,y+.022,z,-.1,0,0,1,1,1.1);for(let i=0;i<9;i++){const a=i*.7;A('Head',ppCy(.0012,.0012,.05,4),hbM('#e8cf8c'),Math.cos(a)*.262,y+.016,z+Math.sin(a)*.288,Math.sin(a)*1.4,0,-Math.cos(a)*1.4)}},
  tuque(A,H,c){const y=H+.142,z=.036,m=(HB_X['tq'+c[0]]||(HB_X['tq'+c[0]]=new THREE.MeshLambertMaterial({map:ppTex(256,128,(g,w,h)=>{g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle='#0002';for(let i=0;i<w;i+=8)g.fillRect(i,0,3,h);g.fillStyle=c[1];for(let i=0;i<w;i+=16){g.beginPath();g.moveTo(i,84);g.lineTo(i+8,68);g.lineTo(i+16,84);g.lineTo(i+16,92);g.lineTo(i+8,76);g.lineTo(i,92);g.fill();g.fillRect(i+6,54,4,4)}g.fillRect(0,100,w,4)})})));
    A('Head',new THREE.SphereGeometry(.128,30,16,0,6.283,0,1.63),m,0,y,z,-.18,0,0,1,1.15,1.1);A('Head',hbTo(.121,.024,12,34),hbM(c[1]),0,y+.012,z,1.571-.18,0,0,1,1.1,1.5);for(let i=0;i<22;i++){const a=i*.2856;A('Head',ppBx(.007,.062,.007),hbM(mdDark(c[1],.12)),Math.cos(a)*.142,y+.012+Math.sin(a)*.025,z+Math.sin(a)*.153,-.18,-a,0)}hbFur(A,'Head',0,y+.168,z-.034,.024,.02,c[1],{n:26});A('Head',new THREE.IcosahedronGeometry(.034,2),hbM(c[1]),0,y+.17,z-.034)},
  boonie(A,H){const y=H+.2,z=.045,m=HB_X.cm();A('Head',hbLa([[0,.1],[.075,.098],[.108,.08],[.118,.0],[.15,-.022],[.2,-.032],[.197,-.038],[.12,-.014]],32),m,0,y,z,-.07,0,0,1,1,1.12);A('Head',ppCy(.1185,.121,.022,28,true),hbM('#39431f',1),0,y+.018,z,-.07,0,0,1,1,1.12);HB_X.feuil(A,'Head',0,y+.03,z,.125,34,.05)},
  cm(){return HB_X.cm_||(HB_X.cm_=new THREE.MeshLambertMaterial({side:HB2,map:ppTex(256,256,(g,w,h)=>{g.fillStyle='#5d6b3a';g.fillRect(0,0,w,h);const R=ppRnd(41);for(let i=0;i<70;i++){g.fillStyle=['#39431f','#8c7a50','#77854a','#2b3218'][i%4];g.beginPath();const x=R()*w,y=R()*h;for(let k=0;k<4;k++)g.ellipse(x+(R()-.5)*34,y+(R()-.5)*22,8+R()*14,5+R()*8,R()*3,0,7);g.fill()}})}))},
  feuil(A,b,x,y,z,r,n,s,dy=.02){const q=[],R=ppRnd(n*31+7),lf=new THREE.CircleGeometry(.5,5);lf.scale(.42,1,1);for(let i=0;i<n;i++){const a=i*2.4,k=s*(.6+.8*R());q.push({g:lf,c:['#6d8a3a','#4f6b2a','#8a9a48','#a3813f','#3d5222'][i%5],m:w_M(Math.cos(a)*r,(R()-.3)*dy*2,Math.sin(a)*r*1.1,-.5+R()*1.4,-a+1.57+R()-.5,R()*2-1,k)})}A(b,w_merge(q),HB_X.fm||(HB_X.fm=ppBM2({side:HB2})),x,y,z)},
  suroit(A,H){const y=H+.17,z=.03,m=mdMat('#f0b81f',70,{side:HB2});A('Head',new THREE.SphereGeometry(.128,28,14,0,6.283,0,1.6),m,0,y,z+.012,-.06,0,0,1,.95,1.12);const g=new THREE.CylinderGeometry(.128,.2,.07,36,3,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),k=.035-p.getY(i),b=Math.max(0,-Z/.2);p.setXYZ(i,X*(1-.12*b),p.getY(i)-k*b*1.6+k*Math.max(0,Z/.2)*.5,Z*(1+b*.55*k/.07)-(b>0?0:0))}g.computeVertexNormals();A('Head',g,m,0,y-.035,z+.012,-.06,0,0,1,1,1.1);for(let i=0;i<6;i++)A('Head',hbTube([[0,.122,0],[Math.cos(i*1.047)*.09,.09,Math.sin(i*1.047)*.1],[Math.cos(i*1.047)*.129,0,Math.sin(i*1.047)*.144]],.0022,12),hbM('#c98f10'),0,y,z+.012,-.06);for(const s of[1,-1])A('Head',hbTube([[s*.118,y-.02,.05],[s*.108,H+.05,.075],[s*.03,H-.02,.115],[0,H-.028,.12]],.006,16),hbM('#d99a10'),0,0,0)},
  feutre(A,H,c){const y=H+.2,z=.045,m=hbM(c[0]||'#6f6a4c',1);const g=hbLa([[0,.098],[.05,.112],[.088,.105],[.108,.07],[.119,0],[.16,-.018],[.216,-.012],[.214,-.02],[.12,-.012]],36),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Y>.06)p.setY(i,Y-.035*Math.exp(-X*X*900));if(Y<0)p.setY(i,Y+Math.abs(X)*.12-Math.max(0,Z)*.12)}g.computeVertexNormals();A('Head',g,m,0,y,z,-.05,0,0,1,1,1.14);A('Head',ppCy(.114,.121,.032,30,true),hbM(c[1]||'#8a5a34',1),0,y+.02,z,-.05,0,0,1,1,1.14);
    const cs=['#d3222f','#f2c230','#2f8fc4','#f4f1e8','#4f9a35','#e4572e','#8a4fc0'];if(!c[0])for(let i=0;i<11;i++){const a=i*.571+.2,X=Math.cos(a)*.123,Z=z+Math.sin(a)*.139,Y=y+.024+(i%2)*.012;A('Head',new THREE.ConeGeometry(.0085,.03,7),hbM(cs[i%7]),X,Y,Z,Math.sin(a)*1.2,0,-Math.cos(a)*1.2);A('Head',hbSp(.0055,7,5),hbM(cs[(i+3)%7]),X*1.09,Y+.004,z+(Z-z)*1.09);A('Head',hbTo(.006,.0012,5,9,4),hbM('#d9dfe2'),X*1.05,Y-.008,z+(Z-z)*1.05,0,-a)}},
  chapka(A,H){const y=H+.165,z=.04,m=hbM('#6b3f22');A('Head',new THREE.SphereGeometry(.127,26,14,0,6.283,0,1.571),m,0,y,z,-.05,0,0,1,1,1.1);for(let k=0;k<3;k++)hbFur(A,'Head',0,y-.006+k*.021,z,.126,.021,'#9a7a54',{k:1.1,n:40});for(const s of[1,-1]){A('Head',ppBx(.022,.115,.085),m,s*.123,y-.075,z,0,0,s*.1);for(let j=0;j<3;j++)hbFur(A,'Head',s*(.135-.004*j),y-.035-j*.036,z,.026,.02,'#9a7a54',{n:12,rz:1.571})}A('Head',hbSp(.018,12,8),hbOr(),0,y+.03,z+.158)},
  couronne(A,H){const y=H+.215,z=.045,m=hbOr(),e=mdMat('#fff1c4',120),b=mdMat('#1f8f8a',120,{emissive:'#0b5a5c'});A('Head',ppCy(.128,.121,.034,40,true),mdMat('#e2b23a',110,{side:HB2}),0,y,z,-.06,0,0,1,1,1.12);for(const d of[-.018,.018])A('Head',hbTo(.125+d*.12,.0048,8,44),e,0,y+d,z,1.571-.06,0,0,1,1.12,1);for(let i=0;i<12;i++){const a=i*.5236+1.571,h=i%2?.055:i===0?.125:.085,X=Math.cos(a)*.129,Z=z+Math.sin(a)*.1445;A('Head',hbTube([[X,y+.012,Z],[X*1.1,y+.012+h*.5,z+(Z-z)*1.1],[X*1.0,y+.012+h,z+(Z-z)*1.0]],.0045,10),m,0,0,0);if(i%2===0)for(let j=1;j<4;j++)A('Head',ppBx(.03-.006*j,.0038,.0038),m,X*(1.04),y+.012+h*(.2+j*.2),z+(Z-z)*1.04,0,-a+1.571,0);else A('Head',hbSp(.009,10,8),b,X*1.0,y+.02+h,z+(Z-z)*1.0)}A('Head',new THREE.OctahedronGeometry(.017),b,0,y+.002,z+.146,0,0,0,1,1.3,.6)},
  tige(A,H,c,o){const f=o.x.f;for(const s of['L','R']){const g=s==='L'?1:-1;A('LowerLeg.'+s,ppCy(.076,.066,.2,20,true),hbM(f.c[0],1),g*.12,f.h-.075,.032,0,0,0,1,1,1.12);A('LowerLeg.'+s,hbTo(.077,.0075,8,24),hbM(f.c[2]),g*.12,f.h+.025,.032,1.571,0,0,1,1.12,1);A('LowerLeg.'+s,ppCy(.068,.066,.012,20,true),hbM(f.c[2],1),g*.12,f.h-.17,.034,0,0,0,1.02,1,1.14)}},
  orbotte(A,H,c,o){HB_X.tige(A,H,c,o);for(const s of['L','R']){const g=s==='L'?1:-1;for(let i=0;i<3;i++){A('LowerLeg.'+s,hbTo(.019,.0035,7,14,4.2),hbOr(),g*(.12+.082),f0(i),.035,0,1.571,-2.2);A('LowerLeg.'+s,ppCy(.0035,.0035,.035,6),hbOr(),g*(.12+.082),f0(i)+.018,.054)}A('Foot.'+s,hbSp(.045,14,10),hbOr(),g*.125,.052,.17,0,0,0,.95,.65,.6)}function f0(i){return .2+i*.062}},
  ormain(A){for(const s of['L','R']){const g=s==='L'?1:-1;for(let i=0;i<3;i++)A('LowerArm.'+s,hbTo(.046-.002*i,.005,8,20),hbOr(),g*(.43+i*.04),1.435,.062,0,1.571,0);A('Hand.'+s,new THREE.OctahedronGeometry(.017),mdMat('#7fe6da',120,{emissive:'#12807a'}),g*.635,1.462,.07,0,0,0,1.2,.5,1)}},
  sabots(A){for(const s of['L','R']){const g=s==='L'?1:-1;A('Foot.'+s,hbSp(.06,18,12),hbM('#e0662b'),g*.125,.05,.15,0,0,0,.98,.82,1.35);A('Foot.'+s,hbTo(.052,.008,8,18,3.3),hbM('#f4e6cf'),g*.122,.075,.06,1.35,0,3.05,1,1.25,1);for(let i=0;i<5;i++)A('Foot.'+s,hbSp(.0065,6,5),hbM('#7a2f12'),g*.125+(i%3-1)*.022,.098-.004*(i>2),.14+(i>2?.032:0))}},
  mouton(A,H,c,o){for(const s of['L','R'])hbFur(A,'LowerLeg.'+s,(s==='L'?1:-1)*.12,o.x.f.h+.004,.034,.069,.022,'#efe7d6',{n:30,k:1.1})},
  mouton2(A,H,c,o){for(const s of['L','R'])hbFur(A,'LowerArm.'+s,(s==='L'?1:-1)*(o.x.h.gx+.01),1.434,.062,.044,.017,'#e8dcc4',{n:22,rz:1.571})},
  lacets(A,H,c,o){for(const s of['L','R']){const g=s==='L'?1:-1;for(let i=0;i<4;i++){const y=.095+i*.04,z=.155-i*.024;A('LowerLeg.'+s,ppCy(.0035,.0035,.06,5),hbM('#e8c37a'),g*.12,y,z-.003*i,0,0,1.571+(i%2?.3:-.3));for(const k of[1,-1])A('LowerLeg.'+s,hbSp(.005,6,5),hbM('#b98a2f'),g*.12+k*.029,y,z-.008)}}},
  crampons(A){for(const s of['L','R']){const g=s==='L'?1:-1;for(let i=0;i<8;i++)A('Foot.'+s,new THREE.ConeGeometry(.006,.018,6),hbM('#dfe6ea'),g*.125+(i%2?.03:-.03),-.004,.2-Math.floor(i/2)*.065,Math.PI)}},
  capuche(A){A('Chest',hbTo(.125,.055,12,26,4.3),hbM('#1f4f7a'),0,1.5,.0,1.75,0,Math.PI*.5+2.42,1,1.05,1);hbFurArc(A,'Chest',0,1.535,.01,.135,.026,'#c9a878')},
  collet(A){hbFurArc(A,'Chest',0,1.515,.02,.13,.04,'#a8865a');hbFurArc(A,'Chest',0,1.47,.02,.16,.036,'#6b4a2e')},
  boite(A){A('Hips',ppCy(.2,.2,.02,26,true),hbM('#5a3a22',1),0,1.015,.05,0,0,0,.96,1,.8);A('Hips',ppCy(.045,.045,.1,20),mdMat('#b9c2c6',95),.175,.95,.13);A('Hips',ppCy(.0465,.0465,.06,20,true),hbM('#c4452e',1),.175,.95,.13);A('Hips',ppCy(.042,.042,.006,18),hbM('#4a3222'),.175,1.0,.13);for(let i=0;i<3;i++)A('Hips',hbTube([[.16+i*.014,1.0,.13],[.15+i*.022,1.035,.14-i*.01],[.165+i*.02,1.028,.155]],.0055,12),hbM('#c98a80'),0,0,0)},
  patte(A){A('Hips',ppCy(.2,.2,.018,26,true),hbM('#3a2a1c',1),0,1.015,.05,0,0,0,.96,1,.8);A('Hips',ppCy(.0025,.0025,.07,5),hbOr(),-.155,.965,.165);A('Hips',ppCy(.017,.014,.026,12),hbOr(),-.155,.925,.165);A('Hips',hbSp(.021,12,10),hbM('#efe8da'),-.155,.87,.168,0,0,0,1,2.4,1);hbFur(A,'Hips',-.155,.9,.166,.011,.012,'#e4d8c2',{n:14});hbFur(A,'Hips',-.155,.84,.172,.011,.013,'#f4eee2',{n:12})},
  foulard(A,H,c){const m=(HB_X.fo||(HB_X.fo=new THREE.MeshLambertMaterial({side:HB2,map:ppTex(128,128,(g,w,h)=>{g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle=c[1];for(let i=0;i<4;i++)g.fillRect(i*32,0,14,h);g.fillStyle='#0002';for(let i=0;i<h;i+=5)g.fillRect(0,i,w,2)})})));for(const[r,y,t]of[[.088,1.545,.034],[.098,1.512,.036]])A('Chest',hbTo(r,t,10,28),m,0,y,.05,1.45,0,0,1,1.05,.9);A('Chest',ppBx(.085,.3,.024),m,.06,1.36,.2,-.14,.1,.1);A('Chest',ppBx(.08,.2,.022),m,-.02,1.41,.198,-.16,-.1,-.12);for(let i=0;i<6;i++)A('Chest',ppBx(.008,.03,.008),hbM(c[1]),.036+i*.014,1.198,.222)},
  cargo(A){for(const s of['L','R']){const g=s==='L'?1:-1;A('UpperLeg.'+s,ppBx(.03,.13,.11),HB_X.cm(),g*.2,.63,.055);A('UpperLeg.'+s,ppBx(.036,.035,.116),hbM('#39431f'),g*.2,.69,.055)}},
  ghillie(A){for(const[y,r,n,s]of[[1.5,.15,40,.09],[1.42,.19,46,.1],[1.32,.2,46,.1],[1.2,.21,44,.1],[1.08,.215,40,.09]])HB_X.feuil(A,'Chest',0,y,.045,r,n,s,.05)},
  flotte(A){const m=mdMat('#e4572e',18),n=hbM('#22303a'),r=hbM('#f4f1e8');for(const s of[1,-1]){for(let i=0;i<3;i++)A('Chest',mdBox(.135,.115,.06,.022),m,s*.083,1.35-i*.122,.185-.004*i,0,s*.32,0);A('Chest',mdBox(.075,.05,.3,.02),m,s*.105,1.495,.055,0,0,-s*.28);A('Chest',mdBox(.04,.012,.02,.004),r,s*.085,1.405,.222,0,s*.32,0)}for(let i=0;i<3;i++)A('Chest',mdBox(.3,.115,.055,.022),m,0,1.35-i*.122,-.085);for(const y of[1.29,1.168]){A('Chest',ppCy(.212,.212,.024,30,true),n,0,y,.053,0,0,0,.93,1,.86);A('Chest',mdBox(.044,.034,.016,.005),hbM('#0e1519'),0,y,.236)}},
  gilet(A){const m=hbM('#a88d58',1),p=hbM('#8f7646'),d=hbM('#6d5a34');A('Chest',ppCy(.186,.198,.4,26,true,.34,5.6),m,0,1.24,.05,0,0,0,1.12,1,.9);for(const s of[1,-1]){A('Chest',mdBox(.08,.3,.02,.008),m,s*.1,1.41,.13,-.6,0,s*.1);for(const[y,w,h]of[[1.335,.075,.06],[1.235,.09,.075],[1.12,.105,.095]]){A('Chest',mdBox(w,h,.032,.01),p,s*.115,y,.208,0,s*.38,0);A('Chest',mdBox(w+.006,.018,.038,.005),d,s*.115,y+h*.4,.21,0,s*.38,0)}A('Chest',hbTo(.012,.002,6,12),hbM('#d9dfe2'),s*.115,1.385,.21)}A('Chest',ppBx(.045,.03,.012),hbM('#f0ead8'),.105,1.4,.2,-.3,.3,0);for(let i=0;i<3;i++)A('Chest',new THREE.ConeGeometry(.007,.02,6),hbM(['#d3222f','#f2c230','#2f8fc4'][i]),.092+i*.013,1.402,.21,1.3)},
  epuisette(A){A('Chest',hbTo(.13,.009,8,30),hbM('#7a4a26'),0,1.21,-.135,.06,0,0,.8,1.2,1);A('Chest',ppCy(.012,.015,.2,10),hbM('#7a4a26'),0,1.46,-.125,.06);A('Chest',hbSp(.017,10,8),hbOr(),0,1.565,-.118);const q=[];for(let i=0;i<9;i++)for(let j=0;j<2;j++){const t=-.09+i*.0225;q.push({g:w_box(j?.004:.2*Math.sqrt(Math.max(.05,1-(t/.105)**2)),j?.3*Math.sqrt(Math.max(.05,1-(t/.105)**2)):.004,.003),c:'#e8e4d4',m:w_M(j?t:0,j?0:t*1.45,-.02-.03*Math.cos(t*15))})}A('Chest',w_merge(q),ppBM2.e||(ppBM2.e=ppBM2()),0,1.21,-.14,.06);A('Chest',hbTube([[.0,1.55,-.12],[.09,1.53,.02],[.12,1.4,.19],[-.02,1.2,.215],[-.17,1.1,.1],[-.1,1.12,-.12]],.009,34),hbM('#4a3222'),0,0,0)},
  trophees(A){A('Hips',ppCy(.207,.207,.06,30,true),mdMat('#4a2a18',40,{side:HB2}),0,1.02,.05,0,0,0,.97,1,.82);for(let i=0;i<7;i++){const a=(i-3)*.42+1.571,X=Math.cos(a)*.205,Z=.05+Math.sin(a)*.174,k=i===3?1.5:1;A('Hips',ppCy(.024*k,.024*k,.009,20),hbOr(),X,1.02,Z,1.571,0,a-1.571);A('Hips',hbSp(.011*k,10,8),mdMat('#fff1c4',120),X*1.03,1.02,.05+(Z-.05)*1.04,0,-a+1.571,0,1.5,.7,.4)}},
  cape(A){const m=HB_X.cp||(HB_X.cp=new THREE.MeshPhongMaterial({side:HB2,shininess:40,specular:0x2a3a5a,vertexColors:true}));const g=new THREE.CylinderGeometry(.17,.36,1.12,40,12,true,Math.PI*.5+.25,Math.PI-.5),p=g.attributes.position,C=new Float32Array(p.count*3),k=new THREE.Color(),R=ppRnd(5);for(let i=0;i<p.count;i++){const y=p.getY(i),t=.5-y/1.12,a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.07*t*Math.sin(a*13);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f*(.72+.1*t)-.02*t);k.set(t>.95?'#e2b23a':t>.93?'#0a1428':R()<.05?'#9fc4ff':'#16264d');C.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();A('Chest',g,m,0,.965,.03);A('Chest',hbTo(.115,.032,10,30),hbM('#101c3a'),0,1.515,.045,1.5,0,0,1,1.1,.8);A('Chest',ppCy(.028,.028,.01,22),hbOr(),0,1.43,.198,1.35);A('Chest',new THREE.OctahedronGeometry(.013),mdMat('#7fe6da',120,{emissive:'#12807a'}),0,1.432,.207,0,0,0,1,1,.5);for(const s of[1,-1])A('Chest',hbTube([[s*.02,1.435,.2],[s*.08,1.475,.17],[s*.125,1.52,.08]],.004,12),hbOr(),0,0,0)},
  fumees(A,H){const y=H+.112,z=.158,m=mdMat('#0c0f12',20);for(const s of[1,-1]){A('Head',ppCy(.031,.031,.007,24),m,s*.037,y,z+.012,1.571,0,0,1.12,1,.82);A('Head',hbTo(.031,.0035,6,24),hbOr(),s*.037,y,z+.016,0,0,0,1.12,.82,1);A('Head',ppCy(.0032,.0032,.13,6),hbOr(),s*.0745,y+.006,z-.052,1.571,0,0)}A('Head',ppCy(.0032,.0032,.02,6),hbOr(),0,y+.008,z+.018,0,0,1.571)}
};
function hbFurArc(A,b,x,y,z,r,t,c){const q=[],R=ppRnd(Math.round(r*1e4));for(let i=0;i<46;i++){const a=.62+i/45*5.04+1.571;const f=Math.cos(a-1.571);q.push({g:new THREE.IcosahedronGeometry(t*(.75+.5*R()),0),c:mdMix(c,R()<.5?'#ffffff':'#000000',R()*.3),m:w_M(Math.cos(a)*r,(R()-.5)*t-f*.045,Math.sin(a)*r*.95,R()*6,R()*6,0)})}A(b,w_merge(q),hbFur.m||(hbFur.m=ppBM2()),x,y,z)}

/* ---- enfiler ---- */
const hbKey=w=>w.map(o=>o?o.id||o.n:'-').join();
function hbWear(G,w,only){ // G : avatarMesh ; w : 6 pièces ou null
  const u=G.userData,r=u.rig;if(!r)return;const key=hbKey(w);if(u.hbK===key&&!only)return;u.hbK=key;
  for(const m of u.hbL||[]){m.parent&&m.parent.remove(m);m.geometry.dispose()}u.hbL=[];
  const sk=r.inn.children.find(o=>o.isSkinnedMesh),look=Object.keys(PP_LOOK).find(k=>PP_LOOK[k]===r.o),H=r.R.Head.y,hat=!!(w[0]&&w[0].x.x);
  for(const c of r.B.Head.children)if(c.isMesh&&!c.userData.hb&&!c.userData.garde)c.visible=!hat; // casquette et tuque d'origine
  for(const c of r.B.Chest.children)if(c.isMesh&&!c.userData.hb&&!c.userData.garde)c.visible=!w[1]; // gilet d'origine
  if(!w.some(Boolean)){if(sk&&u.hbM){sk.geometry=ppBody(look);sk.material=ppBM;u.hbM.dispose();u.hbM=null}return}
  if(sk){u.hbM&&u.hbM.dispose();u.hbM=hbMat(w,look,only);sk.geometry=hbGeo(look,hat);sk.material=u.hbM}
  for(const o of w)if(o){const A=(...a)=>{const m=r.att(...a);m.userData.hb=1;m.userData.s=o.s;u.hbL.push(m);return m};
    if(o.x.k&&sk&&o.x.t){const[a,b,e]=o.x.k,g=new THREE.CylinderGeometry(.172+e,.198+e*1.5,a-b,34,8,true);g.scale(1,1,.8);g.translate(0,(a+b)/2,.045);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(a-p.getY(i))/(a-b),q=Math.atan2(p.getX(i),p.getZ(i)-.045);const f=1+.03*t*Math.sin(q*9);p.setX(i,p.getX(i)*f);p.setZ(i,.045+(p.getZ(i)-.045)*f)}g.computeVertexNormals();const m2=u.hbK2=u.hbM.clone();m2.side=HB2;m2.onBeforeCompile=u.hbM.onBeforeCompile;m2.customProgramCacheKey=u.hbM.customProgramCacheKey;A('Hips',hbZone(g,0),m2,0,0,0)}
    for(const k of o.x.x||[])if(HB_X[k])HB_X[k](A,H,o.x.c||[],o)}}

/* ---- vignettes : le vêtement seul, porté par personne ---- */
let hbPup=null;
function hbObj(o,g){
  if(!hbPup){hbPup=ppMake(0);hbPup.G.userData.rig=hbPup}const r=hbPup,i=HB_S.findIndex(s=>s[0]===o.s),w=[0,0,0,0,0,0].map((_,k)=>k===i?o:null);
  const P=ppPose('idle',0,0);P[4]=P[7]=.31;P[5]=P[8]=-.44;P[6]=P[9]=.06;P[10]=P[13]=.13;P[12]=P[15]=0;P[16]=.3;if(o.s==='mains'){P[4]=P[7]=.085;P[5]=P[8]=-.1;P[6]=P[9]=.44;P[16]=.12}if(o.s==='pieds'){P[10]=P[13]=.1;P[12]=.05;P[15]=-.04}
  ppApply(r,P,0,0);hbWear(r.G,w,{haut:[1,0,0,0],bas:[0,1,0,0],pieds:[0,0,1,0],mains:[0,0,0,1]}[o.s]||[0,0,0,0]);r.G.updateMatrixWorld(true);const inv=new THREE.Matrix4().makeRotationY(Math.PI);
  const sk=r.inn.children.find(q=>q.isSkinnedMesh),z={haut:0,bas:1,pieds:2,mains:3}[o.s];
  if(sk&&z!==undefined){const a=sk.geometry,ix=a.index.array,W=a.attributes.hbW.array,B=a.attributes.hbB.array,keep=[],h=o.x.f?o.x.f.h:0,gx=o.x.h?o.x.h.gx:9,bib=o.x.p&&o.x.p.bib,okv=v=>{const y=B[v*3+1],x=Math.abs(B[v*3]);return z===0?W[v*4]>.5:z===1?W[v*4+1]>.5||bib&&W[v*4]>.5&&x<.17:z===2?W[v*4+2]>.5||W[v*4+1]>.5&&y<h+.03:W[v*4+3]>.5||W[v*4]>.5&&x>gx-.03};
    for(let k=0;k<ix.length;k+=3)if(okv(ix[k])&&okv(ix[k+1])&&okv(ix[k+2]))keep.push(ix[k],ix[k+1],ix[k+2]);const mp=new Map(),id=keep.map(v=>{let n=mp.get(v);if(n===undefined)mp.set(v,n=mp.size);return n}),N=mp.size,F={};for(const[k,s]of[['position',3],['normal',3],['hbN',3],['hbB',3],['hbW',4],['color',3]])F[k]=[new Float32Array(N*s),s];const p=new THREE.Vector3(),q=new THREE.Vector3(),v0=new THREE.Vector3();
    for(const[v,n]of mp){v0.fromBufferAttribute(a.attributes.position,v);p.copy(v0);sk.applyBoneTransform(v,p);p.applyMatrix4(sk.matrixWorld);F.position[0].set([p.x,p.y,p.z],n*3);for(const k of['normal','hbN']){q.fromBufferAttribute(a.attributes[k],v).add(v0);sk.applyBoneTransform(v,q);q.applyMatrix4(sk.matrixWorld).sub(p).normalize();F[k][0].set([q.x,q.y,q.z],n*3)}F.hbB[0].set(B.subarray(v*3,v*3+3),n*3);F.hbW[0].set(W.subarray(v*4,v*4+4),n*4);F.color[0].set(a.attributes.color.array.subarray(v*3,v*3+3),n*3)}
    const b=new THREE.BufferGeometry();for(const k in F)b.setAttribute(k,new THREE.BufferAttribute(F[k][0],F[k][1]));b.setIndex(id);const m=new THREE.Mesh(b,sk.material);m.applyMatrix4(inv);g.add(m)}
  for(const m of r.G.userData.hbL){const c=new THREE.Mesh(m.geometry.clone(),m.material);c.applyMatrix4(inv.clone().multiply(m.matrixWorld));g.add(c)}
  r.G.userData.hbM=null;r.G.userData.hbK=''}
for(const o of HB_L){OBJ[o.id]=g=>hbObj(o,g);OBJDIR[o.id]={tete:[.5,.28,1],haut:[.32,.12,1],bas:[.35,.08,1],pieds:[.75,.45,1],mains:[.25,.35,1],acc:[.45,.2,1]}[o.s]}
Object.assign(OBJDIR,{hb_epuisette:[-.45,.2,-1],hb_cape:[-.75,.25,-1],hb_fumees:[.5,.2,1],hb_ghillie:[.4,.3,1]});

/* ---- garde-robe ---- */
let hbR=null,hbA=0.3,hbTm=0,hbSl='tete',hbTry=null;
const HB_CSS=`<style>.hbw{display:grid;grid-template-columns:minmax(230px,330px) minmax(0,1fr);gap:24px;align-items:start}.hbv{position:sticky;top:0;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#d9ecea,#8fbdbf 75%);text-align:center}.hbv canvas{display:block;width:100%;aspect-ratio:33/44;cursor:grab;touch-action:pan-y}.hbv .hbe{background:#fff;padding:9px;border:1px solid var(--line);border-top:0;border-radius:0 0 12px 12px;font:700 18px/1.1 var(--head);color:#0b2f36}
.hbq{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px;box-shadow:0 0 0 1px #0003}.hbs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:16px}.hbs button{padding:6px 4px;background:var(--mist);color:var(--ink);font-size:14px;border:2px solid transparent;line-height:1.15;min-width:0;display:block}.hbs button.on{border-color:var(--red);background:#fff}.hbs img,.hbs i.v{display:block;width:100%;height:58px;object-fit:contain}
.hbb{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px 18px;margin:0 0 6px;padding:0;list-style:none}.hbb li{display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:5px 0}.hbd .up,.hbd .dn{margin-right:9px;white-space:nowrap}.hbk{height:6px;border-radius:3px;background:#0b2f3622;overflow:hidden;margin-top:4px}.hbk b{display:block;height:100%;background:#d08a12}
.hbg .pic{height:128px}.hbg .it h3{font-size:20px}@media(max-width:760px){.hbw{grid-template-columns:minmax(0,1fr)}.hbv{position:relative}.hbv canvas{aspect-ratio:1/1}.hbs{grid-template-columns:repeat(3,1fr)}}</style>`;
function hbDraw(){const c=document.getElementById('hbcv');if(!c)return false;
  if(!hbR){const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;const s=new THREE.Scene();s.add(new THREE.HemisphereLight('#eaf4ff','#8a7560',2.1));const k=new THREE.DirectionalLight('#fff0d8',2.9);k.position.set(-2.4,3.2,-4);const f=new THREE.DirectionalLight('#9fd0ff',1.5);f.position.set(3,2,2.5);s.add(k,f);const d=new THREE.Mesh(new THREE.CylinderGeometry(.62,.66,.07,48),new THREE.MeshLambertMaterial({color:'#a8835a'}));d.position.y=-.036;s.add(d);hbR={r,s,c:new THREE.PerspectiveCamera(22,.75,.1,20),av:null,lk:-1,t:performance.now()}}
  const R=hbR,w=c.width,h=c.height;if(R.w!==w||R.h!==h){R.w=w;R.h=h;R.r.setSize(w,h,false);R.c.aspect=w/h;R.c.updateProjectionMatrix()}const lk=NET.look|0;
  if(R.lk!==lk){if(R.av)R.s.remove(R.av);R.av=avatarMesh(lk);R.lk=lk;R.s.add(R.av)}const W=hbWorn();if(hbTry){const i=HB_S.findIndex(s=>s[0]===hbTry.s);W[i]=hbTry}hbWear(R.av,W);const n=performance.now(),dt=Math.min(.1,(n-R.t)/1000);R.t=n;R.av.userData.tick(dt||.016);R.av.rotation.y=hbA;
  const D=w/h>.85?5.4:5.9;R.c.position.set(0,1.25,-D);R.c.lookAt(0,.96,0);R.r.render(R.s,R.c);const q=c.getContext('2d');q.clearRect(0,0,w,h);q.drawImage(R.r.domElement,0,0);return true}
function hbLoop(){clearTimeout(hbTm);hbTm=0;try{if(!panelOpen||tab!=='habits'||!hbDraw())return}catch(e){console.warn('garde-robe',e);return}if(!calm)hbA+=hbLoop.d?0:.012;hbTm=setTimeout(hbLoop,45)}
function hbInit(){const c=document.getElementById('hbcv');if(!c)return;let x=null;c.onpointerdown=e=>{x=e.clientX;hbLoop.d=1;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(x!==null){hbA+=(e.clientX-x)*.012;x=e.clientX}};c.onpointerup=c.onpointercancel=()=>{x=null;hbLoop.d=0};
  for(const b of document.querySelectorAll('[data-hbt]')){b.onpointerenter=()=>{hbTry=HB_I[b.dataset.hbt]||null};b.onpointerleave=()=>{hbTry=null}}hbTry=null;hbLoop()}
const hbDiff=(o,c)=>{const l=[];for(const k in HB_B){const d=(o.b[k]||0)-(c&&c.b[k]||0);if(Math.abs(d)>.0005)l.push(`<span class="${d>0?'up':'dn'}">${hbPc(d)} ${HB_B[k]}</span>`)}return l.join(' ')||'Pareil'};
function hbView(){
  const w=hbWorn(),n=hbSets(w),mb=(s,id,t,go,dis)=>`<button data-act="mod" data-mod="habits" data-sub="${s}" data-id="${id}"${go?' class="go"':''}${dis?' disabled':''}>${t}</button>`,tot=Object.keys(HB_B).map(k=>[k,hbStat(k,w)]).filter(e=>Math.abs(e[1])>.0005),si=HB_S.findIndex(s=>s[0]===hbSl),cur=w[si],L=HB_L.filter(o=>o.s===hbSl),mine=L.filter(o=>S.own[o.id]).sort((a,b)=>b.q-a.q),no=L.filter(o=>!S.own[o.id]);
  queueMicrotask(hbInit);const es=Object.entries(n).filter(e=>e[1]>=2),nom=es.sort((a,b)=>b[1]-a[1])[0];
  const src=o=>o.src?o.src.txt:o.lv>S.lv?`Chez Josée au niveau ${o.lv}, ${fmt(o.price)}.`:`Chez Josée, ${fmt(o.price)}.`;
  return HB_CSS+`<div class="hbw"><div class="hbv"><canvas id="hbcv" width="396" height="528" aria-label="Ton personnage habillé, glisse pour le tourner"></canvas><div class="hbe">${nom?`${HB_E[nom[0]].n}, ${nom[1]} sur 6`:''}</div></div><div>
  <div class="hbs" role="group" aria-label="Emplacements">${HB_S.map(([k,t],i)=>`<button data-act="mod" data-mod="habits" data-sub="sl" data-id="${k}" class="${k===hbSl?'on':''}" aria-pressed="${k===hbSl}">${w[i]?img(pic('extra',w[i].id)):'<i class="v"></i>'}${w[i]?`<i class="hbq" style="background:${HB_Q[w[i].q][1]}"></i>`:''}${t}</button>`).join('')}</div>
  <h3 class="sec">Tes bonus</h3>${tot.length?`<ul class="hbb">${tot.map(([k,v])=>`<li><span>${HB_B[k][0].toUpperCase()+HB_B[k].slice(1)}</span><b>${hbPc(v)}</b></li>`).join('')}</ul>`:'<p>Tu portes tes vêtements de tous les jours. Josée vend des habits au quai principal.</p>'}
  ${es.map(([k,c])=>`<p style="margin:6px 0"><b>${HB_E[k].n}, ${c} sur 6.</b> ${c>=6?'Bonus complet : ':c>=3?'Bonus partiel. Complet : ':'À 3 pièces, une partie ; à 6 pièces : '}${hbBon(HB_E[k].b).join(', ')}.</p>`).join('')}
  <h3 class="sec">${HB_S[si][1]}</h3>${mine.length?`<div class="grid hbg">${mine.map(o=>{const eq=cur&&cur.id===o.id;return `<article class="it${eq?' eq':''}" data-hbt="${o.id}"><div class="pic">${img(pic('extra',o.id))}</div><div class="tx"><h3>${o.n}</h3><p>${o.d}</p>${st([hbQ(o.q),...hbBon(o.b),o.set?`Ensemble ${HB_E[o.set].n}`:''])}${eq?'':`<div class="hbd">${cur?'Si tu changes : ':'Si tu le portes : '}${hbDiff(o,cur)}</div>`}<div class="buy"><b></b><div class="row">${eq?mb('off',hbSl,'Enlever'):mb('on',o.id,'Porter',1)}</div></div></div></article>`}).join('')}</div>`:'<p>Rien dans ce tiroir pour le moment.</p>'}
  ${no.length?`<h3 class="sec">À trouver</h3><ul class="fl iv">${no.map(o=>`<li data-hbt="${o.id}" style="grid-template-columns:96px minmax(0,1fr)">${img(pic('extra',o.id),'','').replace('<img','<img style="height:60px;object-fit:contain"')}<div><b>${o.n}</b>${hbQ(o.q)}. ${hbBon(o.b).join(', ')}.<br>${src(o)}${o.src&&o.src.but?`<div class="hbk" role="img" aria-label="${hbProg(o)} sur ${o.src.but}"><b style="width:${Math.min(100,hbProg(o)/o.src.but*100)}%"></b></div>`:''}</div></li>`).join('')}</ul>`:''}</div></div>`}
let hbT=0;
MOD({id:'habits',save:'hb',clean:hbClean,stat:hbStatC,
  tab:{t:'Garde-robe',name:'Garde-robe'},view:hbView,
  act(sub,id){if(sub==='sl'&&HB_S.some(s=>s[0]===id)){hbSl=id;sfx('ui')}else if(sub==='off'){delete hbS().o[id];sfx('ui')}else if(sub==='on'&&Object.hasOwn(HB_I,id)&&S.own[id]){hbS().o[HB_I[id].s]=id;hbSl=HB_I[id].s;sfx('ui')}},
  tick(dt){if(meAv)hbWear(meAv,hbWorn());if((hbT-=dt)<0){hbT=3;hbCheck()}},
  on(t,d){const c=hbS().c;if(t==='catch'){if(d.w>=20&&(d.hour>=21||d.hour<5))c.nuit++;if(-height(FS.x,FS.z)>25)c.creux++;if(d.w>=150)c.geants++}else if(t==='chasse'&&d.trophy)c.chasse++;
    else if(t==='achat'&&Object.hasOwn(HB_I,d.id)){const o=HB_I[d.id];if(!hbS().o[o.s])hbS().o[o.s]=d.id}},
  extraBtn(e){const o=Object.hasOwn(HB_I,e.id)&&HB_I[e.id];if(!o)return null;const eq=hbS().o[o.s]===o.id;return `<button data-act="mod" data-mod="habits" data-sub="${eq?'off':'on'}" data-id="${eq?o.s:o.id}"${eq?'':' class="go"'}>${eq?'Enlever':'Porter'}</button>`},
  net(){const w=hbWorn();return w.some(Boolean)?w.map(o=>o?o.i:-1):null},
  netClean(v){if(!Array.isArray(v)||v.length!==6)return null;return v.map((i,k)=>Number.isInteger(i)&&HB_L[i]&&HB_L[i].s===HB_S[k][0]?i:-1)},
  netDraw(q,xm){const a=q.view&&q.view.av;if(a&&a.userData.rig)hbWear(a,(xm&&Array.isArray(xm.habits)?xm.habits:[-1,-1,-1,-1,-1,-1]).map(i=>i>=0?HB_I[HB_L[i].id]:null))},
  dress(m,k,id,q){if(k==='avatar'&&!q)hbWear(m,hbWorn())}});
{const e=document.createElement('style');e.textContent='.hbq{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px;box-shadow:0 0 0 1px #0003}';document.head.append(e)}
