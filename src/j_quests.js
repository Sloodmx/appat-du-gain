/* ============ DÉFIS : HISTOIRE, QUOTIDIENS, SUCCÈS, TOURNOI ============ */
const qtNight=h=>h>=20.5||h<5.5, qtHas=(...a)=>a.some(id=>S.own[id]), qtFish=(ids,min=0)=>(e,d)=>e==='catch'&&ids.includes(d.sp)&&d.w>=min?1:0;
const QT_WHO={josee:'Josée, à la boutique',marcel:'Sylvain, au marché',gardien:'Fernand, gardien des quais'};
// g : objectif, on(evt,data) : avancement ajouté, st() : avancement lu dans la partie, r:[argent, XP]
const QT_STORY=[
{w:'gardien',n:'La canne de grand-papa',t:"Ton grand-père pêchait ici tous les matins. Lance vers le large, attends que le flotteur cale, puis ferre d'un coup sec.",o:'Attrape ton premier poisson',g:1,on:e=>e==='catch'?1:0,r:[15,15]},
{w:'josee',n:'Trois crapets pour le chat',t:"Mon chat Moustache mange juste du crapet-soleil. Un ver à moins de trois mètres de fond, pis ça mord tout seul.",o:'Attrape des crapets-soleil',g:3,on:qtFish(['crapet']),r:[20,20]},
{w:'marcel',n:'La première vente',t:"Montre-moi ce que t'as dans la glacière. Je paie au poids, pis les prix changent tous les jours.",o:'Vends du poisson au marché',g:1,on:e=>e==='sell'?1:0,r:[25,20]},
{w:'josee',n:'Un leurre qui brille',t:"Le ver, c'est beau, mais la cuillère tournante va te changer la vie. J'en ai en magasin.",o:'Achète une cuillère tournante',g:1,st:()=>S.qty.rotative>0?1:0,on:(e,d)=>e==='buy'&&d.id==='rotative'?1:0,r:[20,25]},
{w:'josee',n:'Mouline, mouline',t:"Avec une cuillère, faut jamais arrêter. Lance loin et ramène d'une vitesse égale. Si ça accroche, ferre.",o:'Attrape des poissons à la cuillère tournante',g:2,on:(e,d)=>e==='catch'&&d.lure==='rotative'?1:0,r:[35,30]},
{w:'gardien',n:'Plus creux que ça',t:"La barbotte reste collée au fond et sort le soir. Descends ton flotteur avec la molette, passé deux mètres.",o:'Attrape une barbotte brune',g:1,on:qtFish(['barbotte']),r:[40,35]},
{w:'gardien',n:"L'autre bord du lac",t:"Y a plus qu'un quai ici. Ouvre la carte ou suis le sentier. Chaque quai a son coin de pêche.",o:'Rends-toi à un autre quai',g:1,on:(e,d)=>e==='dock'&&d.i>0?1:0,r:[40,30]},
{w:'josee',n:'Sur deux roues',t:"Marcher, c'est bon pour le cœur. Mais un vélo, ça te mène à la fosse avant les autres.",o:'Roule en véhicule sur 600 mètres',g:600,u:'m',on:(e,d)=>e==='ride'?d.dist:0,r:[70,45]},
{w:'josee',n:'Du matériel qui se tient',t:"La canne de ton grand-père mérite sa retraite. Prends-toi une meilleure canne et une ligne plus forte : la plus faible des deux casse en premier.",o:'Possède une meilleure canne et une meilleure ligne',g:2,st:()=>(RODS.some(r=>r.kg>3&&S.own[r.id])?1:0)+(LINES.some(l=>l.kg>3&&S.own[l.id])?1:0),r:[60,50]},
{w:'marcel',n:'Le frein, mon ami',t:"Un achigan, ça saute pis ça tire. Quand il part, lâche le moulinet et laisse travailler le frein. Quand il se repose, ramène.",o:"Attrape un achigan d'au moins 1 kg",g:1,on:qtFish(['petite','grande'],1),r:[90,70]},
{w:'gardien',n:'Les fosses du lac',t:"Les cercles jaunes sur la carte, c'est les fosses des vieux. Certaines espèces y mordent beaucoup plus.",o:'Attrape des poissons dans une fosse nommée',g:2,on:(e,d)=>e==='catch'&&d.spot?1:0,r:[100,80]},
{w:'gardien',n:"Donner au suivant",t:"Si tout le monde vide le lac, y restera rien pour tes petits-enfants. Remets-en quelques-uns à l'eau.",o:"Relâche des poissons",g:3,on:(e,d)=>e==='catch'&&d.release?1:0,r:[80,120]},
{w:'josee',n:"Les pieds pas mouillés",t:"L'eau creuse, c'est là que ça se passe. Un pédalo ou un kayak, pis tu décolles du quai.",o:'Navigue sur 400 mètres',g:400,u:'m',on:(e,d)=>e==='sail'?d.dist:0,r:[180,140]},
{w:'marcel',n:'La carpe à Sylvain',t:"J'ai un client qui fume la carpe. Va au Marais des Outardes avec du maïs ou de la pâte, et reste au fond.",o:"Attrape une carpe d'au moins 3 kg",g:1,on:qtFish(['carpe'],3),r:[220,180]},
{w:'gardien',n:"L'eau vive",t:"La Rivière aux Saumons coule fort. Lance en amont, laisse dériver, et tu vas voir danser les truites.",o:'Attrape des truites à la rivière',g:4,on:(e,d)=>e==='catch'&&d.place==='riviere'&&['mouchetee','arc','brune'].includes(d.sp)?1:0,r:[300,240]},
{w:'josee',n:'Le roi de la rivière',t:"Le saumon, ça se mérite. Une mouche posée doucement dans la Fosse à Saumon, à l'aube. Patience.",o:'Attrape un saumon atlantique',g:1,on:qtFish(['saumon']),r:[600,400]},
{w:'josee',n:"Voir sous l'eau",t:"Le Réservoir du Nord, c'est immense. Sans sonar, tu pêches les yeux bandés.",o:'Possède un sonar',g:1,st:()=>qtHas('sonar1','sonar2')?1:0,r:[250,300]},
{w:'marcel',n:'Les yeux du doré',t:"Le doré voit dans le noir. Sors après le souper, un jig ou un méné près du fond. Mes clients se battent pour ça.",o:'Attrape des dorés la nuit',g:2,on:(e,d)=>e==='catch'&&d.sp==='dore'&&qtNight(d.hour)?1:0,r:[700,450]},
{w:'gardien',n:'Le gris des profondeurs',t:"Le touladi se tient à plus de douze mètres. Turlutte au fond, petits coups, et prépare tes bras.",o:"Attrape un touladi d'au moins 4 kg",g:1,on:qtFish(['touladi'],4),r:[1100,650]},
{w:'marcel',n:"L'eau noire du fjord",t:"Au Saguenay, les falaises tombent dans quatre-vingts mètres d'eau. Le sébaste est rouge comme un camion de pompier. Un jig lumineux, pis descends.",o:'Attrape des sébastes',g:3,on:qtFish(['sebaste']),r:[2200,1000]},
{w:'marcel',n:'Une porte de grange',t:"Un flétan, un vrai, ça a la grandeur d'une porte de grange. Dans l'estuaire, au calmar, sur le fond.",o:"Attrape un flétan d'au moins 15 kg",g:1,on:qtFish(['fletan'],15),r:[4500,1500]},
{w:'gardien',n:"Au pays des aurores",t:"Prends l'hydravion pour le Nunavik. Là-bas, l'omble chevalier est orange comme le soleil de minuit.",o:"Attrape des ombles chevaliers d'au moins 2 kg",g:3,on:(e,d)=>e==='catch'&&d.sp==='chevalier'&&d.place==='toundra'&&d.w>=2?1:0,r:[8000,2200]},
{w:'josee',n:'Capitaine à bord',t:"Pour le grand large, ça prend un gros bateau. Je t'en garde un propre dans la cour.",o:'Possède un gros bateau',g:1,st:()=>BOATS.some(b=>b.big&&S.own[b.id])?1:0,r:[10000,2500]},
{w:'marcel',n:'À la traîne',t:"Aux Îles du Sud, le mahi-mahi suit ce qui file. Lance un leurre de traîne derrière le bateau et avance.",o:'Attrape des mahi-mahis',g:2,on:qtFish(['mahi']),r:[18000,3500]},
{w:'gardien',n:'Le marlin de grand-papa',t:"Sur sa photo, ton grand-père pointe le large. Il l'a jamais eu, son marlin bleu. Finis ce qu'il a commencé.",o:'Attrape un marlin bleu',g:1,on:qtFish(['marlin']),r:[100000,9000]}];

/* ---- État ---- */
const QT_CNT=['n','kg','rel','tro','sold','cash','ride','sail','jump','air','night','rain','spot','boat','small','win','lose','daily','tour','podium','friend','sleepless','bait','big'];
function qtClean(o){
  const ob=x=>x&&typeof x==='object'?x:{},q=ob(o),s={v:1,i:Math.round(num(q.i,0,0,QT_STORY.length)),p:num(q.p,0,0,1e6),c:{},pl:{},dk:{},lu:{},vh:{},b:{},d:null,last:null};
  for(const k of QT_CNT){const v=num(ob(q.c)[k],0,0,1e12);if(v)s.c[k]=v}
  for(const k in PLACES){if(ob(q.pl)[k])s.pl[k]=1;PLACES[k].docks.forEach((_,i)=>{if(ob(q.dk)[k+i])s.dk[k+i]=1})}
  for(const l of LURES){const v=Math.round(num(ob(q.lu)[l.id],0,0,1e6));if(v)s.lu[l.id]=v}
  for(const l of [...VEHICLES,...BOATS])if(ob(q.vh)[l.id])s.vh[l.id]=1;
  for(const a of QT_ACH){const v=Math.round(num(ob(q.b)[a.id],0,0,3));if(v)s.b[a.id]=v}
  const d=ob(q.d);if(Array.isArray(d.l)){const l=d.l.slice(0,3).filter(x=>x&&Object.hasOwn(QT_DAY,x.k)&&qtArgOk(x)).map(x=>({k:x.k,a:x.a??null,g:num(x.g,1,.01,1e7),p:num(x.p,0,0,1e7),m:Math.round(num(x.m,50,0,2e5)),x:Math.round(num(x.x,20,0,3e4)),ok:x.ok?1:0}));if(l.length===3)s.d={day:Math.round(num(d.day,0,0)),l}}
  const t=ob(q.last);if(Array.isArray(t.r))s.last={pl:Object.hasOwn(PLACES,t.pl)?t.pl:'lac',m:Math.round(num(t.m,0,0,1e7)),r:t.r.slice(0,6).filter(x=>x&&(x.i===-1||QT_RIV[x.i])).map(x=>({i:Math.round(num(x.i,-1,-1,99)),w:num(x.w,0,0,1e5)}))};
  return s;
}
const qtS=()=>S.qt&&S.qt.v===1&&S.qt.c?S.qt:(S.qt=qtClean(S.qt));
const qtC=k=>qtS().c[k]||0, qtAdd=(k,n=1)=>{const c=qtS().c;c[k]=(c[k]||0)+n}, qtKeys=o=>Object.keys(o).length;
function qtPay(m,x){S.money+=m;if(x)addXp(x);qtDirty=1}
function qtReward(kind,id,m,x){
  if(!self.PECHE_SRV){qtPay(m,x);return}
  acReward(kind,id,m,x).then(ok=>{if(ok)qtPay(m,x);else qtSay('Récompense déjà réclamée ou refusée par le serveur.','ui')});
}
const qtQ=[];let qtQT=0,qtDirty=0,qtSec=0; // annonces en file, pour ne pas s'écraser
const qtSay=(t,s='level')=>{if(qtQ.length<6)qtQ.push([t,s])};

/* ---- Défis du jour ---- */
const qtDist=m=>m>=1000?nf(m/1000,1)+'\u00a0km':nf(Math.floor(m))+'\u00a0m';
const QT_DAY={
 sp:{t:q=>`Attrape ${nf(q.g)} fois : ${F[q.a].n}`,on:(q,e,d)=>e==='catch'&&d.sp===q.a?1:0},
 gros:{t:q=>`Sors un poisson d'au moins ${nf(q.a,q.a%1?1:0)} kg`,on:(q,e,d)=>e==='catch'&&d.w>=q.a?1:0},
 poids:{t:q=>`Accumule ${nf(q.g)} kg de prises, ${PLACES[q.a].n}`,on:(q,e,d)=>e==='catch'&&d.place===q.a?d.w:0,u:'kg'},
 leurre:{t:q=>`Attrape ${nf(q.g)} poissons avec : ${L[q.a].n}`,on:(q,e,d)=>e==='catch'&&d.lure===q.a?1:0},
 rel:{t:q=>`Relâche ${nf(q.g)} poissons`,on:(q,e,d)=>e==='catch'&&d.release?1:0},
 vente:{t:q=>`Vends pour ${fmt(q.g)} de poisson`,on:(q,e,d)=>e==='sell'?d.money:0,u:'$'},
 nuit:{t:q=>`Attrape ${nf(q.g)} poissons la nuit`,on:(q,e,d)=>e==='catch'&&qtNight(d.hour)?1:0},
 fosse:{t:q=>`Attrape ${nf(q.g)} poissons dans une fosse nommée`,on:(q,e,d)=>e==='catch'&&d.spot?1:0},
 route:{t:q=>`Roule ${qtDist(q.g)} en véhicule`,on:(q,e,d)=>e==='ride'?d.dist:0,u:'m'},
 eau:{t:q=>`Navigue sur ${qtDist(q.g)}`,on:(q,e,d)=>e==='sail'?d.dist:0,u:'m'},
 quais:{t:q=>`Rends-toi à ${nf(q.g)} quais`,on:(q,e,d)=>e==='dock'&&d.n?1:0}};
const qtArgOk=x=>({sp:F,leurre:L,poids:PLACES})[x.k]?Object.hasOwn(({sp:F,leurre:L,poids:PLACES})[x.k],x.a):x.k==='gros'?Number.isFinite(x.a):true;
function qtDaily(){
  const q=qtS();if(q.d&&q.d.day===gameDay())return q.d.l;
  let z=gameDay()*7919+31;const R=()=>{z=(z*16807+11)%2147483647;return z/2147483647},pk=a=>a[Math.floor(R()*a.length)];for(let i=0;i<4;i++)R();
  const lv=S.lv,pls=Object.keys(PLACES).filter(k=>PLACES[k].lv<=lv),near=pls.slice(-3),fs=FISH.filter(f=>f.pl.some(p=>near.includes(p))&&f.r>=.3&&f.wd<20&&f.x<=40+lv*70&&hasP(f.id));if(!fs.length)fs.push(...FISH.filter(f=>hasP(f.id)).slice(0,4));
  const ks=['sp','gros','poids','rel','vente','nuit','fosse','quais','leurre'];if(VEHICLES.some(v=>S.own[v.id]))ks.push('route');if(BOATS.some(b=>S.own[b.id]))ks.push('eau');
  const base=50+28*lv**1.75,xb=18+.1*80*lv**1.5,l=[];
  while(l.length<3){const k=ks.splice(Math.floor(R()*ks.length),1)[0];let a=null,g=1,h=1;
    if(k==='sp'){const f=pk(fs);a=f.id;g=f.r>.9?4:f.r>.55?3:2;h=1.2}
    else if(k==='gros'){const mx=byId(RODS,S.rod).kg*.55;a=Math.max(.5,Math.round(mx*(.45+R()*.4)*2)/2);h=1.15}
    else if(k==='poids'){a=pk(near);const f=FISH.filter(o=>o.pl.includes(a)&&o.wd<3&&hasP(o.id)).concat(F.perchaude),m=f.reduce((s,o)=>s+o.r*(o.w[0]+(o.w[1]-o.w[0])*.15),0)/f.reduce((s,o)=>s+o.r,0);g=Math.max(2,Math.round(m*6))}
    else if(k==='leurre'){const o=LURES.filter(o=>o.lv<=lv&&o.price<=60+lv*25&&Object.keys(F).some(i=>hasP(i)&&lureAff(F[i],o)>.7&&F[i].pl.some(p=>pls.includes(p))&&F[i].wd<20));a=pk(o).id;g=3;h=1.1}
    else if(k==='rel'){g=3+Math.floor(R()*3);h=.8}
    else if(k==='vente'){g=Math.round((60+18*lv**1.9)/10)*10}
    else if(k==='nuit'||k==='fosse'){g=3+Math.floor(R()*2)}
    else if(k==='route'){g=1500+500*Math.floor(R()*4);h=.7}else if(k==='eau'){g=600+200*Math.floor(R()*4);h=.7}
    else if(k==='quais'){g=3;h=.2}
    l.push({k,a,g,p:0,m:Math.round(base*h/5)*5,x:Math.round(xb*h),ok:0})}
  q.d={day:gameDay(),l};qtDirty=1;return l;
}

/* ---- Succès : c() valeur, t paliers bronze, argent, or ---- */
const qtLog=()=>Object.values(S.log), qtMax=()=>Math.max(0,...qtLog().map(l=>l.max)), qtOwn=a=>a.filter(o=>S.own[o.id]).length, qtN=id=>S.log[id]?S.log[id].n:0;
const qtAllOf=p=>FISH.filter(f=>f.pl.includes(p)&&S.log[f.id]).length, qtPlN=p=>FISH.filter(f=>f.pl.includes(p)).length, qtThird=n=>[Math.ceil(n/3),Math.ceil(n*.67),n];
const QT_ACH=[
{id:'n',n:'Ça mord !',d:'Poissons attrapés',c:()=>qtC('n'),t:[10,150,1000]},
{id:'kg',n:'Peseur officiel',d:'Poids total sorti',u:'kg',c:()=>qtC('kg'),t:[50,1500,25000]},
{id:'spec',n:'Naturaliste',d:'Espèces découvertes',c:()=>qtLog().length,t:[8,22,FISH.length]},
{id:'big',n:'Bras de fer',d:'Plus gros poisson',u:'kg',c:qtMax,t:[5,50,350]},
{id:'tro',n:'Mur de trophées',d:'Prises trophées',c:()=>qtC('tro'),t:[1,12,60]},
{id:'rel',n:'Bon gardien',d:"Poissons remis à l'eau",c:()=>qtC('rel'),t:[5,60,400]},
{id:'small',n:'Menu fretin',d:'Poissons de moins de 200 g',c:()=>qtC('small'),t:[5,30,120]},
{id:'night',n:'Couche-tard',d:'Prises de nuit',c:()=>qtC('night'),t:[5,60,300]},
{id:'dawn',n:'Lève-tôt',d:"Prises entre 5 h et 8 h",c:()=>qtC('sleepless'),t:[5,60,300]},
{id:'rain',n:'Mouillé jusqu\'aux os',d:'Prises sous la pluie',c:()=>qtC('rain'),t:[5,50,250]},
{id:'spot',n:'Secrets des vieux',d:'Prises dans les fosses',c:()=>qtC('spot'),t:[5,80,400]},
{id:'boat',n:'Pied marin',d:'Prises en embarcation',c:()=>qtC('boat'),t:[5,80,400]},
{id:'lure',n:'Coffre plein',d:'Leurres différents ayant pris un poisson',c:()=>qtKeys(qtS().lu),t:[4,12,LURES.length]},
{id:'ver',n:'Fidèle au ver',d:'Prises au ver de terre',c:()=>qtS().lu.ver||0,t:[15,75,300]},
{id:'mouche',n:'Moucheur',d:'Prises à la mouche ou au streamer',c:()=>(qtS().lu.mouche||0)+(qtS().lu.streamer||0),t:[5,40,200]},
{id:'surf',n:'Explosion de surface',d:'Prises au popper, à la grenouille ou au buzzbait',c:()=>['popper','grenouille','buzz'].reduce((a,k)=>a+(qtS().lu[k]||0),0),t:[5,40,200]},
{id:'lac',n:'Enfant du lac',d:'Espèces du Lac des Cèdres',c:()=>qtAllOf('lac'),t:qtThird(qtPlN('lac'))},
{id:'marais',n:'Bottes de vase',d:'Espèces du Marais des Outardes',c:()=>qtAllOf('marais'),t:qtThird(qtPlN('marais'))},
{id:'riv',n:'Eau vive',d:'Espèces de la Rivière aux Saumons',c:()=>qtAllOf('riviere'),t:qtThird(qtPlN('riviere'))},
{id:'res',n:'Pourvoyeur',d:'Espèces du Réservoir du Nord',c:()=>qtAllOf('reservoir'),t:qtThird(qtPlN('reservoir'))},
{id:'fjo',n:'Falaises et brume',d:'Espèces du Fjord du Saguenay',c:()=>qtAllOf('fjord'),t:qtThird(qtPlN('fjord'))},
{id:'est',n:'Gens du fleuve',d:"Espèces de l'Estuaire",c:()=>qtAllOf('estuaire'),t:qtThird(qtPlN('estuaire'))},
{id:'tou',n:'Soleil de minuit',d:'Espèces du Lac du Nunavik',c:()=>qtAllOf('toundra'),t:qtThird(qtPlN('toundra'))},
{id:'tro2',n:'Alizés',d:'Espèces des Îles du Sud',c:()=>qtAllOf('tropique'),t:qtThird(qtPlN('tropique'))},
{id:'maski',n:'Dix mille lancers',d:'Maskinongés attrapés',c:()=>qtN('maski'),t:[1,5,25]},
{id:'saum',n:'Roi du courant',d:'Saumons attrapés',c:()=>qtN('saumon'),t:[1,15,75]},
{id:'req',n:'Dents dehors',d:'Requins attrapés',c:()=>qtN('requin')+qtN('groenland'),t:[1,8,40]},
{id:'thon',n:'Sushi pour tous',d:'Thons rouges attrapés',c:()=>qtN('thon'),t:[1,8,40]},
{id:'marlin',n:'Le vieil homme et la mer',d:'Marlins et voiliers attrapés',c:()=>qtN('marlin')+qtN('voilier'),t:[1,8,40]},
{id:'cash',n:'Client préféré',d:'Gagné au marché',u:'$',c:()=>qtC('cash'),t:[1000,40000,1000000]},
{id:'riche',n:'Bas de laine',d:'Argent en poche',u:'$',c:()=>S.money,t:[2500,50000,1000000]},
{id:'lv',n:'Grimpeur',d:'Niveau atteint',c:()=>S.lv,t:[5,14,30]},
{id:'place',n:'Globe-trotteur',d:"Plans d'eau visités",c:()=>qtKeys(qtS().pl),t:[2,5,Object.keys(PLACES).length]},
{id:'dock',n:'De quai en quai',d:'Quais visités',c:()=>qtKeys(qtS().dk),t:[4,14,Object.values(PLACES).reduce((a,p)=>a+p.docks.length,0)]},
{id:'fleet',n:'Amiral',d:'Embarcations possédées',c:()=>qtOwn(BOATS),t:[1,6,BOATS.length]},
{id:'garage',n:'Garage double',d:'Véhicules possédés',c:()=>qtOwn(VEHICLES),t:[1,4,VEHICLES.length]},
{id:'ride',n:'Avaleur de sentiers',d:'Distance en véhicule',u:'m',c:()=>qtC('ride'),t:[3000,50000,300000]},
{id:'sail',n:'Au long cours',d:'Distance en embarcation',u:'m',c:()=>qtC('sail'),t:[2000,40000,250000]},
{id:'jump',n:'Tête en l\'air',d:'Sauts en véhicule',c:()=>qtC('jump'),t:[3,40,200]},
{id:'win',n:'Main chanceuse',d:'Parties gagnées au casino',c:()=>qtC('win'),t:[1,25,150]},
{id:'daily',n:'Assidu',d:'Défis du jour réussis',c:()=>qtC('daily'),t:[3,30,150]},
{id:'tour',n:'Champion du quai',d:'Tournois gagnés',c:()=>qtC('tour'),t:[1,8,30]},
{id:'friend',n:'Partie de pêche',d:'Prises avec des amis',c:()=>qtC('friend'),t:[3,40,200]}];
const QT_TIER=['Bronze','Argent','Or'],QT_RW=[[60,25],[900,220],[12000,1200]];
function qtCheck(){
  const q=qtS();
  for(const a of QT_ACH){let k=q.b[a.id]||0;const v=a.c();while(k<3&&v>=a.t[k]){qtReward('succes','ach_'+a.id+'_'+(k+1),...QT_RW[k]);qtSay(`Succès ${QT_TIER[k].toLowerCase()} : ${a.n}`);q.b[a.id]=++k;qtDirty=1}}
  let guard=0;
  for(let s;(s=QT_STORY[q.i])&&guard++<3;){if(s.st)q.p=Math.max(s.on?q.p:0,s.st());if(q.p<s.g)break;
    qtReward('quete','story_'+q.i,...s.r);q.i++;q.p=0;qtSay(`${s.n} : réussi ! ${fmt(s.r[0])} et ${nf(s.r[1])} XP`);const m=QT_STORY[q.i];if(m)qtSay(`${QT_WHO[m.w].split(',')[0]} : ${m.o}`,'ui');qtDirty=1}
}

/* ---- Tournoi ---- */
const QT_RIV=['Ginette Lavoie','Réjean Pit Caron','Mado Tremblay','Ti-Guy Bouchard','Sœur Pauline','Gaétan Leblanc','Lucie Awashish','Omer Gagnon','Kim Nguyen','Yvon Ladouceur','Fatou Diallo','Rosaire Côté'];
const QT_LEN=300;let qtT=null; // {left,pl,fee,r:[{i,w:[5 prises],next,k}],me:[],end}
const qtFee=()=>Math.round((10+6*S.lv**1.7)/5)*5, qtPrize=f=>[f*7,f*3,Math.round(f*1.5)];
const qtSum=a=>a.reduce((x,y)=>x+y,0), qtPut=(a,w)=>{a.push(w);a.sort((x,y)=>y-x);a.length=Math.min(a.length,5)};
const qtRank=()=>[{i:-1,s:qtSum(qtT.me)},...qtT.r.map(r=>({i:r.i,s:qtSum(r.w)}))].sort((a,b)=>b.s-a.s||a.i-b.i);
const qtName=i=>i<0?'Toi':QT_RIV[i];
function qtRivalFish(){
  const cap=gear(),mx=Math.min(cap.rod.kg,cap.line.kg)*1.3,fs=FISH.filter(f=>f.pl.includes(qtT.pl)&&f.w[0]<mx&&(f.wd<4||S.boat));
  const a=fs.length?fs:FISH.filter(f=>f.pl.includes(qtT.pl)).sort((x,y)=>x.w[0]-y.w[0]).slice(0,3);let z=Math.random()*a.reduce((s,f)=>s+f.r,0);
  const f=a.find(o=>(z-=o.r)<=0)||a[0];return Math.min(mx,f.w[0]+(f.w[1]-f.w[0])*Math.random()**2.9);
}
function qtStart(){
  const fee=qtFee();if(qtT&&!qtT.end)return;
  if(typeof G!=='undefined'&&G.nearQuay&&!G.nearQuay()){toast('Rends-toi à un quai pour t\'inscrire.',2200);return}
  if(S.money<fee){toast(`L'inscription coûte ${fmt(fee)}.`,2200);return}
  S.money-=fee;const o=QT_RIV.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,5);
  qtT={left:QT_LEN,pl:S.place,fee,me:[],end:0,r:o.map((i,n)=>({i,w:[],k:.75+n*.16,next:12+Math.random()*40}))};
  if(typeof closePanel==='function')closePanel();sfx('level');qtSay('Tournoi lancé ! Cinq minutes, tes cinq plus grosses prises comptent.','ui');save();qtBoard();
}
function qtStop(msg){if(msg)qtSay(msg,'ui');qtT=null;qtBoard()}
function qtFinish(){
  const r=qtRank(),me=r.findIndex(x=>x.i<0),caught=qtT.me.length,pz=caught?qtPrize(qtT.fee)[me]||0:0;qtT.end=14;
  if(caught)qtReward('defi','tour_'+Date.now().toString(36)+'_'+Math.floor(Math.random()*1e6),pz,Math.round((me<3?[2.2,1.4,1][me]:.4)*(20+.1*80*S.lv**1.5)));
  if(caught&&me===0)qtAdd('tour');if(caught&&me<3)qtAdd('podium');
  qtS().last={pl:qtT.pl,m:pz,r:r.map(x=>({i:x.i,w:Math.round(x.s*100)/100}))};
  sfx(me<3&&caught?'cash':'plop');qtSay(caught?`Tournoi terminé : ${me+1}${me?'e':'re'} place${pz?', '+fmt(pz):''}`:'Tournoi terminé, aucune prise cette fois.',me===0?'level':'ui');qtDirty=1;qtCheck();
}
const qtBox=document.createElement('aside');qtBox.id='qtb';qtBox.className='hide';qtBox.setAttribute('aria-label','Classement du tournoi');document.body.appendChild(qtBox);
const qtKg=w=>nf(w,w<100?2:0)+'\u00a0kg';
function qtBoard(){
  const on=!!qtT;qtBox.classList.toggle('hide',!on);if(!on)return;const r=qtRank(),me=r.findIndex(x=>x.i<0),l=Math.max(0,Math.ceil(qtT.left));
  const h=`<div class="h"><b>${qtT.end?'Résultat':Math.floor(l/60)+':'+String(l%60).padStart(2,'0')}</b><span>${me+1}${me?'e':'re'} sur 6, ${qtKg(r[me].s)}</span></div><ol>${r.map(x=>`<li${x.i<0?' class="me"':''}><span>${qtName(x.i)}</span><b>${qtKg(x.s)}</b></li>`).join('')}</ol><p>${qtT.me.length} prise${qtT.me.length>1?'s':''} sur 5</p>`;
  if(qtBox._h!==h){qtBox._h=h;qtBox.innerHTML=h}
}

/* ---- Moteur ---- */
function qtOn(e,d={}){
  const q=qtS();d=d||{};
  if(e==='catch'){d={...d,w:num(d.w,0,0,1e5),hour:num(d.hour,S.hour)};qtAdd('n');qtAdd('kg',d.w);if(d.release)qtAdd('rel');if(d.trophy)qtAdd('tro');if(qtNight(d.hour))qtAdd('night');if(d.hour>=5&&d.hour<8)qtAdd('sleepless');if((d.weather||S.weather)==='Pluie')qtAdd('rain');
    if(d.spot)qtAdd('spot');if(d.boat)qtAdd('boat');if(d.w<.2)qtAdd('small');if(d.friends)qtAdd('friend');if(L[d.lure])q.lu[d.lure]=(q.lu[d.lure]||0)+1;if(PLACES[d.place])q.pl[d.place]=1;
    if(qtT&&!qtT.end&&d.place===qtT.pl){qtPut(qtT.me,d.w);qtBoard()}}
  else if(e==='sell'){d={...d,money:num(d.money,0,0)};qtAdd('cash',d.money);qtAdd('sold',num(d.n,1,0))}
  else if(e==='travel'){if(PLACES[d.id])q.pl[d.id]=1;if(qtT&&!qtT.end&&d.id!==qtT.pl)qtStop('Tu as quitté le tournoi.')}
  else if(e==='dock'){if(PLACES[d.place]&&PLACES[d.place].docks[d.i]!==undefined)q.dk[d.place+d.i]=1}
  else if(e==='ride'||e==='sail'){d={...d,dist:num(d.dist,0,0,500)};qtAdd(e,d.dist);if(d.id)q.vh[d.id]=1}
  else if(e==='casino')qtAdd(d.won?'win':'lose');
  else if(e==='jump'){if(num(d.air,1)>=.35)qtAdd('jump')}
  const s=QT_STORY[q.i];if(s&&s.on)q.p=Math.min(s.g,q.p+num(s.on(e,d),0,0,1e6));
  const qdl=qtDaily();qdl.forEach((x,di)=>{if(x.ok)return;x.p=Math.min(x.g,x.p+num(QT_DAY[x.k].on(x,e,d),0,0,1e7));if(x.p>=x.g){x.ok=1;qtAdd('daily');qtReward('defi','daily_'+q.d.day+'_'+di,x.m,x.x);qtSay(`Défi du jour réussi : ${fmt(x.m)}`);qtDirty=1}})
  if(e!=='ride'&&e!=='sail'){qtDirty=1;qtCheck()}
}
function qtTick(dt){
  qtSec+=dt;
  if(qtT&&!panelOpen){
    if(qtT.end){if((qtT.end-=dt)<=0)qtStop()}
    else{if(S.place!==qtT.pl)qtStop('Tu as quitté le tournoi.');
      else{qtT.left-=dt;for(const r of qtT.r)if((r.next-=dt)<=0){r.next=(26+Math.random()*52)/r.k;qtPut(r.w,qtRivalFish()*(.8+.25*r.k))}
        if(qtT.left<=0){qtT.left=0;qtFinish()}}}}
  if(qtSec>.5){qtSec=0;qtDaily();qtCheck();if(qtT)qtBoard();if(qtDirty){qtDirty=0;hud();save()}}
  if(!panelOpen){qtQT-=dt;if(qtQT<=0&&qtQ.length&&!$('msg').matches('[style*="opacity: 1"]')){const[m,s]=qtQ.shift();toast(m,3400);if(s)sfx(s);qtQT=3.7}}
}
function qtHud(){const q=qtS(),s=QT_STORY[q.i];if(!s)return '';return s.o+(s.g>1?` (${s.u==='m'?qtDist(q.p)+' sur '+qtDist(s.g):nf(q.p)+' sur '+nf(s.g)})`:'')}

/* ---- Affichage ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#qtb{position:fixed;z-index:5;right:16px;bottom:14px;width:220px;background:#0b2f36d9;color:#fff;border-radius:10px;padding:9px 12px;pointer-events:none;font-size:14px}
#qtb .h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:600}#qtb .h b{font:800 25px/1 var(--head)}
#qtb ol{list-style:none;margin:6px 0 4px;padding:0}#qtb li{display:flex;justify-content:space-between;gap:8px;line-height:1.5}#qtb li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#qtb li b{white-space:nowrap}#qtb .me{background:#fff;color:var(--ink);border-radius:4px;margin:0 -6px;padding:0 6px;font-weight:700}
@media(max-width:1000px){#qtb{bottom:106px}}
.touch #qtb,#qtb.min{width:auto;padding:6px 12px}.touch #qtb ol,.touch #qtb p{display:none}.touch #qtb{right:auto;left:16px;bottom:312px}
@media(max-width:700px){#qtb{width:auto;right:auto;left:16px;bottom:212px}#qtb ol,#qtb p{display:none}.touch #qtb{bottom:312px}}
@media(max-height:560px){#qtb{width:auto}#qtb ol,#qtb p{display:none}.touch #qtb{left:50%;bottom:138px;transform:translateX(-50%)}}
.qts{display:grid;grid-template-columns:150px minmax(0,1fr);background:#f3ecd6 repeating-linear-gradient(#0000 0 31px,#9fc3c455 31px 32px);border-radius:12px;overflow:hidden;color:#17363c}
.qts .por{background:var(--lake);display:flex;align-items:end;justify-content:center;min-height:190px}.qts .por img{width:150px;height:100%;object-fit:cover;object-position:50% 20%;display:block}.qts .por i{font:800 84px/1 var(--head);color:#fff;font-style:normal;align-self:center}
.qts .t{padding:18px 20px}.qts small,.qtl small{font-size:15px;font-weight:600;color:#4a5f58}.qts h3{font-size:32px;font-weight:800;margin:2px 0 8px}.qts .t p{max-width:36em;font-size:17px}
.qtg{font-weight:700;margin-top:12px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 14px}.qtbar{height:12px;border-radius:6px;background:#0b2f3626;overflow:hidden;margin:7px 0 10px}.qtbar i{display:block;height:100%;background:var(--red)}
.qtw{font-weight:700;color:#0a5c42}
.qtl{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0;padding:0;list-style:none}.qtl li{width:52px;height:52px;border-radius:50%;border:2px dashed var(--line);display:grid;place-items:center;font:800 21px/1 var(--head);color:#7d9896}.qtl .ok{border:3px double var(--red);color:var(--red);transform:rotate(var(--a))}.qtl .now{border:3px solid var(--ink);color:var(--ink)}
.qtd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.qtd article{position:relative;background:#e4f0ee;border-radius:10px;padding:16px 16px 12px;display:flex;flex-direction:column}.qtd h4{margin:0 0 auto;font:700 22px/1.12 var(--head);padding-bottom:10px}.qtd .ok h4{padding-right:74px}
.qtst{position:absolute;right:10px;top:12px;border:3px double var(--red);color:var(--red);font:800 17px/1 var(--head);padding:7px 8px;border-radius:5px;transform:rotate(9deg);background:#fff9}
.qtt{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:22px;background:var(--lake);color:#fff;border-radius:12px;padding:20px}.qtt h3{font-size:30px;font-weight:800;margin-bottom:6px}.qtt button{color:var(--ink)}.qtt button.go{color:#fff}.qtt p{margin-bottom:12px;max-width:34em}.qtt ol{margin:0;padding:0;list-style:none;font-weight:600}.qtt li{display:flex;justify-content:space-between;gap:10px;padding:5px 9px;border-bottom:1px solid #ffffff2b}.qtt li.me{background:#fff;color:var(--ink);border-radius:5px}
.qta{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:4px 22px}.qta>div{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.qta svg{width:52px;height:64px;display:block}.qta b{font:700 21px/1.1 var(--head);display:block}.qta p{font-size:15px;color:var(--mute);display:flex;justify-content:space-between;gap:8px}.qta p span+span{white-space:nowrap;font-weight:600;color:var(--ink)}.qta .qtbar{height:8px;margin:5px 0 0}
@media(max-width:760px){.qtd,.qtt{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.qts{grid-template-columns:minmax(0,1fr)}.qts .por{min-height:0;height:150px}.qts .por img{width:150px}.qts h3{font-size:27px}.qts .t{padding:14px 16px}.qtl li{width:44px;height:44px;font-size:18px}}
</style>`);
const qtBar=(p,g,c)=>`<div class="qtbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(Math.min(1,p/g)*100)}"><i style="width:${Math.min(100,p/g*100)}%${c?';background:'+c:''}"></i></div>`;
const qtVal=(v,u)=>u==='m'?qtDist(v):u==='$'?fmt(v):u==='kg'?nf(v,v<100&&v%1?1:0)+'\u00a0kg':nf(Math.floor(v));
const QT_COL=['#b06a35','#8d9ca3','#d6a11d'];
const qtRib=k=>{const c=k?QT_COL[k-1]:'#c9d6d4',e=k?['#8a4e22','#6c7b82','#a87a0c'][k-1]:'#b4c4c1';let r='';for(let i=0;i<12;i++){const a=i*Math.PI/6;r+=`<circle cx="${(26+Math.cos(a)*17).toFixed(1)}" cy="${(23+Math.sin(a)*17).toFixed(1)}" r="6" fill="${c}"/>`}
  return `<svg viewBox="0 0 52 64" aria-hidden="true"><path d="M17 34 11 62l8-5 6 7 3-26z" fill="${e}"/><path d="M35 34l6 28-8-5-6 7-3-26z" fill="${e}"/>${r}<circle cx="26" cy="23" r="17" fill="${c}"/><circle cx="26" cy="23" r="13" fill="${k?'#fff':'#e4ecea'}"/><path d="M16 23c4-6 11-6 15-1l5-4v10l-5-4c-4 5-11 5-15-1z" fill="${e}"/></svg>`};
function qtView(){
  const q=qtS(),s=QT_STORY[q.i],dl=qtDaily(),fee=qtFee(),pz=qtPrize(fee),got=QT_ACH.reduce((a,x)=>a+(q.b[x.id]||0),0);let im='';if(s&&typeof npcImg==='function')try{im=npcImg(s.w)||''}catch(e){}
  const nearQ=typeof G==='undefined'||!G.nearQuay||G.nearQuay(),live=qtT&&!qtT.end;
  let h=s?`<section class="qts"><div class="por">${im?`<img src="${im}" alt="">`:`<i>${QT_WHO[s.w][0]}</i>`}</div><div class="t"><small>${QT_WHO[s.w]}, étape ${q.i+1} de ${QT_STORY.length}</small><h3>${s.n}</h3><p>« ${s.t} »</p><div class="qtg"><span>${s.o}</span><span>${qtVal(q.p,s.u)} sur ${qtVal(s.g,s.u)}</span></div>${qtBar(q.p,s.g)}<div class="qtw">Récompense : ${fmt(s.r[0])} et ${nf(s.r[1])} XP</div></div></section>`
    :`<section class="qts"><div class="por"><i>1er</i></div><div class="t"><small>Histoire terminée</small><h3>Une vie de pêche</h3><p>Le marlin de grand-papa est accroché au mur de la boutique. Les quais n'ont plus de secrets pour toi. Il reste les défis du jour, les tournois et les rubans d'or.</p></div></section>`;
  h+=`<ol class="qtl" aria-label="Étapes de l'histoire">${QT_STORY.map((x,i)=>`<li class="${i<q.i?'ok':i===q.i?'now':''}" style="--a:${(i*37%23)-11}deg" title="${i<=q.i?x.n:'À venir'}">${i+1}</li>`).join('')}</ol>`;
  h+=`<h3 class="sec">Défis du jour ${gameDay()}</h3><div class="qtd">${dl.map(x=>`<article class="${x.ok?'ok':''}">${x.ok?'<span class="qtst">Réussi</span>':''}<h4>${QT_DAY[x.k].t(x)}</h4>${qtBar(x.p,x.g)}<div class="qtg" style="margin:0"><span class="qtw">${fmt(x.m)} et ${nf(x.x)} XP</span><span>${qtVal(x.p,QT_DAY[x.k].u)} / ${qtVal(x.g,QT_DAY[x.k].u)}</span></div></article>`).join('')}</div>`;
  const l=live?qtRank().map(x=>({i:x.i,w:x.s})):q.last&&q.last.r;
  h+=`<h3 class="sec">Tournoi du quai</h3><section class="qtt"><div><h3>${PLACES[S.place].n}</h3><p>Cinq minutes contre cinq pêcheurs du coin. Le poids total de tes cinq plus grosses prises compte, que tu les gardes ou que tu les relâches.</p><p>1re place : ${fmt(pz[0])}. 2e : ${fmt(pz[1])}. 3e : ${fmt(pz[2])}.</p>${live?btn('quests','','Abandonner').replace('<button','<button data-sub="quit"'):btn('quests','',!nearQ?'Rends-toi à un quai':S.money<fee?`Il manque ${fmt(fee-S.money)}`:`S'inscrire pour ${fmt(fee)}`,1,!nearQ||S.money<fee).replace('<button','<button data-sub="tour"')}</div>
  <div>${l&&l.length?`<p>${live?'En cours':'Dernier tournoi, '+PLACES[q.last.pl].n}</p><ol>${l.map((x,i)=>`<li${x.i<0?' class="me"':''}><span>${i+1}. ${qtName(x.i)}</span><span>${qtKg(x.w)}</span></li>`).join('')}</ol>`:`<p>Ton classement s'affichera ici après ton premier tournoi.</p>`}</div></section>`;
  h+=`<h3 class="sec">Rubans : ${got} sur ${QT_ACH.length*3}</h3><div class="qta">${QT_ACH.map(a=>{const k=q.b[a.id]||0,v=a.c(),g=a.t[Math.min(2,k)];return `<div>${qtRib(k)}<div><b>${a.n}</b><p><span>${a.d}</span><span>${k>2?qtVal(v,a.u):qtVal(Math.min(v,g),a.u)+' / '+qtVal(g,a.u)}</span></p>${qtBar(k>2?1:v,k>2?1:g,QT_COL[Math.min(2,k)])}</div></div>`}).join('')}</div>`;
  return h;
}
const QUESTS={view:qtView,act(sub){if(sub==='tour')qtStart();else if(sub==='quit')qtStop('Tu abandonnes le tournoi.')},on:qtOn,tick:qtTick,hud:qtHud};
