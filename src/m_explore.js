/* ============ EXPLORATION : secrets, découvertes, poissons légendaires, missions ============
   Tout ce qui est placé l'est de façon déterministe par lieu : mêmes cartes, mêmes cachettes pour tout le monde. */
const EXB={ // bouteilles à la mer : 6 par lieu
lac:["« À qui trouvera ceci : j'ai caché le tire-bouchon. Bonne chance. »","« Jour 3 sur l'île. Il me reste deux biscuits. Je vois encore le chalet d'ici, mais c'est le principe. »","« Cher lac, rends-moi mes lunettes. Elles sont brunes. Merci. »","« Gérard dit qu'il a sorti un brochet de dix livres. J'étais là. Il en pesait quatre. Signé : la vérité. »","« Si vous lisez ça, ma mère avait raison : ça flotte, une bouteille de sirop. »","« Recette de perchaude : farine, beurre, silence. Ne dis à personne où tu l'as pêchée. »"],
marais:["« Les ouaouarons ont voté. On ne m'a pas gardé comme voisin. »","« J'ai perdu une botte au nord et l'autre au sud. Je marche en rond depuis. »","« Attention : la souche noire à gauche n'est pas une souche. »","« Aujourd'hui, un héron m'a regardé quarante minutes. J'ai fini par lui donner mon lunch. »","« La brume est si épaisse que j'ai salué ma propre chaloupe. »","« Trésor du marais : douze maringouins par tasse. Je vous laisse ma part. »"],
riviere:["« Le saumon remonte, moi je redescends. On s'est croisés, on s'est compris. »","« Camp de drave, 1931. On a perdu un billot et retrouvé un cuisinier. »","« Ne lance jamais ta mouche dans l'épinette. Elle ne mord pas, l'épinette. »","« À la belle inconnue du pont couvert : j'ai gardé votre mitaine. »","« J'ai compté neuf remous. Le dixième m'a compté, moi. »","« Quand les feuilles sont rouges, ferme ta gueule et pêche. Proverbe de mon oncle. »"],
reservoir:["« Sous l'eau, il y a encore notre village. Certains soirs, je jurerais entendre la cloche. »","« Dix mille lancers. Je suis rendu à dix mille deux. »","« J'ai nommé mon île. Le lendemain, elle n'était plus là. C'était un orignal. »","« Mon beau-frère a pris la barre. Si vous voyez une chaloupe rouge, envoyez de l'aide. Et une chaloupe. »","« Froid ce matin. J'ai parlé à mon thermos. Il a été chaleureux. »","« Le doré mord mieux quand on ne regarde pas. J'écris donc ceci les yeux fermés. »"],
fjord:["« L'écho m'a répondu avec un accent. »","« Trois cents pieds de falaise, trois cents pieds d'eau noire. J'ai laissé tomber ma clé. Elle descend encore. »","« Le vieux requin dort en bas. On m'a dit de ne pas chanter. J'ai chanté. »","« Béluga aperçu : il souriait. Moi aussi. On n'a pas échangé nos numéros. »","« Si le vent tourne au nord, rentre. S'il tourne au sud, rentre aussi. »","« J'ai demandé ma blonde en mariage en haut du cap. Elle a dit oui. L'écho aussi, trois fois. »"],
estuaire:["« Marée basse, moral haut. »","« Au gardien du phare : votre lumière me réveille. Pouvez-vous l'éteindre la nuit ? »","« J'ai suivi une mouette pendant deux jours. Elle allait au casse-croûte. »","« Ici, le fleuve hésite : est-ce qu'il est une mer ? Moi, j'hésite entre deux bières. »","« Équipage du Vieux-Loup : on n'a pas coulé, on a pris une pause au fond. »","« Cette bouteille est partie de Tadoussac en 1978 et elle se porte mieux que moi. »"],
toundra:["« Il a fait clair toute la nuit. J'ai pêché jusqu'au surlendemain sans m'en rendre compte. »","« Le caribou a traversé le camp, a goûté la tente et n'a pas aimé. »","« Aurore verte au-dessus du lac. Pour une fois, personne n'a rien dit. »","« J'ai bâti un inukshuk. Au matin, il pointait ailleurs. »","« Froid : moins quarante. Bonheur : plus que ça. »","« L'hydravion revient mardi. Personne ne m'a dit lequel. »"],
tropique:["« Naufragé, jour 1 : il y a un bar. Je retire ma demande d'aide. »","« Le perroquet connaît mon mot de passe. Méfiez-vous du perroquet. »","« J'ai mis de la crème solaire sur ma ligne. Rien. Sur moi, j'aurais dû. »","« Le marlin a sauté, m'a jugé, puis est reparti. »","« Échange tuque de laine contre à peu près n'importe quoi. »","« Capitaine Argent a mangé mon leurre, ma ligne et ma fierté. Il habite l'étang derrière les palmiers. »"]};
const EXL=[['Cuillère de laiton 1922','#d9a441'],['Mouche royale décolorée','#b3202c'],['Poisson de bois sculpté','#2f7d4f'],['Devon anglais nickelé','#c9d2d6'],['Plug à damier','#e2a42f']];
// poisson légendaire et plaque, un par lieu
const EXG={
lac:{sp:'grande',w:5.3,n:'La Grosse Berthe',q:"Ici, Aurèle Tremblay a tenu La Grosse Berthe dix minutes, en 1954. Elle a gagné."},
marais:{sp:'lepisoste',w:16,n:'Le Fantôme gris',q:"Rosaire Labrie a vu passer Le Fantôme gris sous sa chaloupe. Il n'a jamais voulu dire de quelle longueur."},
riviere:{sp:'saumon',w:18.5,n:'Le Roi Ti-Jean',q:"Trois générations de Caron ont lancé pour Le Roi Ti-Jean. Il est toujours sur son trône."},
reservoir:{sp:'maski',w:28,n:'Mémère Dentelle',q:"Mémère Dentelle a cassé onze lignes à Fernande Côté. La douzième est à toi."},
fjord:{sp:'chevalier',w:13.8,n:"L'Abbé Rouge",q:"L'Abbé Rouge ne sort de sa retraite que pour ceux qui savent attendre. Signé : frère Anselme, pêcheur."},
estuaire:{sp:'bar',w:23.5,n:'Le Grand Louis',q:"Le Grand Louis a remonté le ruisseau un soir de grande marée. Il a aimé la place."},
toundra:{sp:'touladi',w:18.8,n:'Grand-Père des Glaces',q:"On dit que Grand-Père des Glaces nageait déjà ici quand le glacier s'est retiré."},
tropique:{sp:'tarpon',w:128,n:'Capitaine Argent',q:"Capitaine Argent, voleur de leurres. Prime offerte par tous les pêcheurs de l'île."}};
const EXVN={lac:['Belvédère du Cran','Belvédère des Épinettes','Belvédère du Soir'],marais:['Butte aux Outardes','Butte du Grand Pin','Butte Sèche'],riviere:['Belvédère des Érables','Cran du Draveur','Belvédère du Pont'],reservoir:['Belvédère du Barrage','Cran du Loup','Belvédère du Large'],fjord:['Cap du Silence','Belvédère des Chutes','Cap du Moine'],estuaire:['Belvédère du Fleuve','Butte aux Macareux','Cap du Naufrage'],toundra:['Butte du Caribou','Cran des Aurores','Butte du Vent'],tropique:['Belvédère des Alizés','Piton du Perroquet','Belvédère du Lagon']};
/* Missions : g = personnage (0 ou 1), k = genre. Les lieux d'arrivée sont calculés sur la carte. */
const EXN={ // personnages : [nom, tenue, salutation]
lac:[['Gisèle',3,"Salut, toi. T'as des bons bras, on dirait."],['Ti-Guy',4,"Hé ! T'as-tu deux minutes ?"]],
marais:[['Rosaire',6,"Chut. Parle pas trop fort, tu vas faire lever les outardes."],['Mado',5,"Attention où tu mets les pieds, ici ça cale."]],
riviere:[['Jean-Eudes',2,"L'eau est belle, hein ? Froide en maudit, mais belle."],['Solange',3,"Bienvenue au camp. Le café est fait."]],
reservoir:[['Normand',7,"Ici, mon ami, on compte pas les lacs, on compte les jours pour en faire le tour."],['Fernande',1,"Enfin de la visite !"]],
fjord:[['Anselme',2,"Paix à toi. Et bonne pêche, tant qu'à y être."],['Marjolaine',5,"Regarde-moi ces caps-là. Tu t'habitues jamais."]],
estuaire:[['Capitaine Omer',7,"La marée attend personne, fait que je vais faire ça court."],['Jocelyne',3,"Ça sent bon le varech, hein ?"]],
toundra:[['Elisapie',5,"Bonjour. Tu es loin de chez toi. C'est bien."],['Denis',0,"Le pilote est reparti. On a tout notre temps."]],
tropique:[['Désirée',1,"Bienvenue au paradis. Garde ta tuque pour l'avion."],['Antoine',4,"Mon cousin vend du poisson dans le Nord. Tu le connais ?"]]};
const EXM=[
['lac1','lac',0,'livraison','Le pain de Gisèle',"Mon pain sort du four pis mon frère l'attend au bout du sentier. Si tu y vas en roulant, il va encore être chaud.","Encore chaud ! Il va pouvoir faire ses toasts."],
['lac2','lac',1,'photo','Le grand timide',"Je veux une photo d'orignal pour le mur du chalet. Approche-toi doucement, sinon il décampe.","Oh, le beau panache ! Celle-là s'en va au-dessus du foyer.",{an:['orignal','chevreuil'],t:"un orignal ou un chevreuil"}],
['lac3','lac',1,'dechets','La plage à Ti-Guy',"Les touristes ont laissé la grève toute à l'envers. Aide-moi à ramasser ça, veux-tu ?","Regarde ça comme c'est propre. Le lac te dit merci.",{c:7}],
['lac4','lac',0,'peche','Souper chez Gisèle',"J'ai six personnes à souper pis rien dans la poêle. Des perchaudes au ver, dans la fosse que je te montre, ça ferait mon bonheur.","Six assiettes, six perchaudes. T'es invité.",{sp:'perchaude',lu:'ver',c:3}],
['mar1','marais',0,'photo','Statue vivante',"Le héron bouge pas, sauf quand on veut le photographier. Rapporte-moi son portrait.","Parfait. On voit même son air bête.",{an:['heron'],t:'un héron'}],
['mar2','marais',1,'sauvetage','Mon mari cherche ses bottes',"Raymond est parti chercher une botte pis il est pas revenu. Trouve-le avant les maringouins.","Raymond ! Pis ta botte ? Laisse faire. Merci, toi."],
['mar3','marais',0,'epave','Le bachot englouti',"Le bachot de mon père a calé quelque part par là. Avec un sonar pis une embarcation, tu le trouverais.","C'est ben lui. Laisse-le dormir, je voulais juste savoir où."],
['mar4','marais',1,'peche','La soupe à la barbotte',"Ma soupe goûte rien sans barbotte. Prends-la aux crevettes, au fond, dans le trou que je te marque.","Ah, là ça va sentir bon jusqu'au Quai du Héron.",{sp:'barbotte',lu:'crevette',c:2}],
['riv1','riviere',0,'course','La drave motorisée',"Dans le temps, on courait sur les billots. Astheure, on court sur quatre roues. Suis les portes !","Belle run ! Mon père aurait eu peur, mais il aurait applaudi."],
['riv2','riviere',1,'livraison','Le courrier du camp',"J'ai une lettre pour l'autre bord de la rivière. Passe par le pont, pis traîne pas, c'est une lettre d'amour.","Livrée à temps. Je t'inviterai aux noces."],
['riv3','riviere',1,'sauvetage','Le touriste aux souliers blancs',"Un gars est parti voir les couleurs en souliers blancs. Il est plus en souliers, pis il est perdu.","Vivant, pis les souliers bruns. Merci ben."],
['riv4','riviere',0,'peche','Truite pour le chef',"Une belle truite prise à la tournante, dans la fosse que je te dis. Le chef est pointilleux.","Le chef a hoché la tête. C'est énorme, venant de lui.",{sp:'mouchetee',lu:'rotative',c:2}],
['res1','reservoir',0,'passager','Le quart de travail',"Faut que je me rende à l'autre quai avant mon quart. T'as une embarcation ?","Pile à l'heure. Le barrage va encore tenir aujourd'hui."],
['res2','reservoir',1,'epave','La cloche du village',"Mon village est sous l'eau. L'église aussi. Trouve-la au sonar, que je sache où prier.","C'est là qu'on s'est mariés, mon mari pis moi. Merci."],
['res3','reservoir',0,'course','Tour de la pourvoirie',"Personne a battu mon temps depuis 1988. Bon, personne a essayé non plus.","Bon. Ben là, quelqu'un a essayé."],
['res4','reservoir',1,'photo','Le voisin poilu',"Y'a un ours qui passe derrière. Prends-le en photo, mais de loin, là. DE LOIN.","T'es revenu en un morceau, pis la photo est belle.",{an:['ours','orignal'],t:'un ours ou un orignal'}],
['fjo1','fjord',0,'photo','Les blanches',"Les bélugas remontent parfois jusqu'ici. J'aimerais en montrer un aux frères.","Quelle paix sur ce visage. On va l'encadrer.",{an:['cetace'],t:'un béluga',far:75}],
['fjo2','fjord',1,'canot','La chaloupe à la dérive',"Mon amarre a lâché cette nuit. Ma chaloupe est quelque part dans l'anse. Va me la chercher, veux-tu ?","Ma vieille Clémentine ! Je vais apprendre à faire des nœuds, promis."],
['fjo3','fjord',0,'livraison',"Les chandelles de l'ermite","Porte ces chandelles avant la noirceur. Elles sont en cire, évite les bosses.","Pas une de cassée. Tu conduis comme un ange."],
['est1','estuaire',0,'epave','Le Vieux-Loup II',"Mon premier bateau est au fond, avec ma meilleure pipe. Trouve l'épave, je vais au moins savoir.","La pipe, on l'oublie. Mais ça me fait chaud au cœur."],
['est2','estuaire',1,'dechets','Grève propre',"La grande marée a laissé des cochonneries partout sur la grève. Un coup de main ?","Les bigorneaux respirent mieux. Moi aussi.",{c:9}],
['est3','estuaire',1,'photo','Perroquets de mer',"Les macareux sont revenus ! Prends-en un de face, si tu peux.","Regarde-moi ce bec-là ! Je le mets sur mes cartes de Noël.",{an:['macareux'],t:'un macareux'}],
['est4','estuaire',0,'passager','La relève du phare',"Ma nièce prend la relève au phare. Moi, j'ai le genou fini. Tu nous embarques ?","Rendus. La lumière va s'allumer à soir, grâce à toi."],
['tou1','toundra',0,'photo','La harde',"Les caribous passent, et ils ne repassent pas toujours. Garde-les en image pour nous.","Belle bête. Mon père saurait dire d'où elle vient.",{an:['caribou'],t:'un caribou'}],
['tou2','toundra',1,'sauvetage','La géologue',"Une géologue est partie cogner sur des roches. Elle a oublié de revenir.","Elle a rapporté trente livres de cailloux. T'as pas trop mal au dos ?"],
['tou3','toundra',0,'livraison','Le médicament',"Il faut porter ça à l'autre camp, et vite. Tu peux rouler sur le lichen sec, évite l'eau.","Arrivé à temps. On n'oubliera pas ton nom."],
['tou4','toundra',1,'course','Rallye du lichen',"Y'a pas de police à deux cents milles. Montre-moi ce que ta machine a dans le ventre.","J'ai vu passer un nuage de poussière avec ton nom dessus."],
['tro1','tropique',0,'livraison','La glace du bar',"Le bar est en rupture de glace. EN RUPTURE DE GLACE. Roule !","Les parasols sont droits, les verres sont froids. Tu bois gratis."],
['tro2','tropique',1,'photo','Rose sur bleu',"Des flamants devant le lagon, c'est la carte postale qui se vend le mieux.","Magnifique. Je t'en garde une douzaine.",{an:['flamant'],t:'un flamant'}],
['tro3','tropique',0,'epave','Le galion à Désirée',"Ma grand-mère jurait qu'un galion dort dans le lagon. Tout le monde riait. Va voir.","Elle avait raison ! Attends que je leur raconte ça."],
['tro4','tropique',1,'passager','Dernier bateau pour la marina',"J'ai manqué le traversier. T'aurais pas une petite place à bord ?","Mieux que le traversier, pis la conversation est meilleure."]
].map(a=>({id:a[0],pl:a[1],g:a[2],k:a[3],n:a[4],d:a[5],o:a[6],...(a[7]||{})}));
/*XL:ex*/for(const p in PLACES){const e=(self.w_XL&&w_XL[p]||{}).ex||{},n=PLACES[p].n;if(!EXB[p])EXB[p]=e.b||EXB.lac;if(!EXG[p]){const f=FISH.filter(f=>f.pl.includes(p)&&f.wd<5).sort((a,b)=>b.w[1]-a.w[1])[0];EXG[p]=e.g||{sp:f.id,w:+(f.w[1]*.92).toFixed(1),n:"L'Ancien",q:"L'Ancien de "+n+" : tout le monde l'a vu, personne ne l'a pris."}}if(!EXVN[p])EXVN[p]=e.v||['Belvédère du Matin','Belvédère du Large','Belvédère du Soir'];if(!EXN[p])EXN[p]=e.n||[['Lucie',3,'Bienvenue ici !'],['Armand',2,'Belle journée pour pêcher.']];for(const m of e.m||[])if(!EXM.some(q=>q.id===m[0]))EXM.push({id:m[0],pl:p,g:m[1],k:m[2],n:m[3],d:m[4],o:m[5],...(m[6]||{})})}
const EXMI=Object.fromEntries(EXM.map(m=>[m.id,m]));
const EXKN={livraison:'Livraison chronométrée',course:'Course',photo:'Photo',sauvetage:'Sauvetage',dechets:'Nettoyage',peche:'Pêche commandée',passager:'Transport en bateau',epave:'Épave à trouver',canot:'Récupération',tresor:'Chasse au trésor'};
const EXSEC=['b0','b1','b2','b3','b4','b5','l0','l1','l2','l3','l4','c0','c1','c2','h0','p0','m0','m1'];

/* ---- état sauvegardé ---- */
function exClean(o){
  const r={v:1,s:{},d:{},m:{},on:[],a:null,leg:{},tr:{},set:{},day:0,ct:[]},ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};o=ob(o);if(o.v!==1)return r;
  for(const p in PLACES){const a=ob(o.s)[p];if(Array.isArray(a))r.s[p]=[...new Set(a.filter(x=>EXSEC.includes(x)))];
    const d=ob(o.d)[p];if(Array.isArray(d))r.d[p]=[...new Set(d.filter(x=>typeof x==='string'&&/^[a-z]\d{1,2}$/.test(x)))].slice(0,60);
    for(const k of['leg','tr','set'])if(ob(o[k])[p])r[k][p]=1}
  for(const id in EXMI){const m=ob(o.m)[id];if(m)r.m[id]={n:Math.round(num(m.n,1,1,9999)),b:m.b?num(m.b,0,1,3600):0}}
  r.day=Math.round(num(o.day,0,0));
  if(Array.isArray(o.ct))r.ct=o.ct.slice(0,3).filter(c=>c&&Object.hasOwn(PLACES,c.pl)&&['dechets','photo','peche','livraison'].includes(c.k)&&(c.k!=='peche'||Object.hasOwn(F,c.sp))&&(c.k!=='photo'||typeof c.anS==='string'&&Object.hasOwn(EXANN,c.anS))).map((c,i)=>exCt(i,c.pl,c.k,{sp:c.sp,an:c.anS,ok:c.ok?1:0}));
  const ok=id=>EXMI[id]||r.ct.some(c=>c.id===id&&!c.ok);if(Array.isArray(o.on))r.on=[...new Set(o.on.filter(x=>typeof x==='string'&&ok(x)))].slice(0,6);
  if(r.on.includes(o.a))r.a=o.a;return r}
const exS=()=>S.ex&&S.ex.v===1&&S.ex.ct&&S.ex.s?S.ex:(S.ex=exClean(S.ex));
const EXANN={chevreuil:'un chevreuil',orignal:'un orignal',heron:'un héron',macareux:'un macareux',caribou:'un caribou',flamant:'un flamant',ours:'un ours'};
function exCt(i,pl,k,o){const c={id:'j'+i,pl,k,ct:1,ok:o.ok||0};
  if(k==='dechets')Object.assign(c,{c:6,n:'Corvée de grève',d:`Ramasse ce qui traîne près des quais.`});
  else if(k==='photo')Object.assign(c,{an:[o.an],t:EXANN[o.an]||'un animal',n:'Photo pour le journal',d:`Le journal local cherche ${EXANN[o.an]||'un animal'}.`});
  else if(k==='livraison')Object.assign(c,{n:'Colis express',d:'Un colis à porter en véhicule avant la fermeture.'});
  else Object.assign(c,{sp:o.sp,c:3,n:'Commande spéciale',d:`Trois prises : ${F[o.sp].n}. N'importe où sur la carte.`});
  if(k==='photo')c.an=[o.an];c.anS=o.an;c.o='Contrat rempli.';return c}
function exContracts(){const q=exS();if(q.day===gameDay()&&q.ct.length)return q.ct;
  let z=gameDay()*4871+97;const R=()=>{z=(z*16807+13)%2147483647;return z/2147483647},pk=a=>a[Math.floor(R()*a.length)];R();R();
  const pls=Object.keys(PLACES).filter(p=>PLACES[p].lv<=S.lv).slice(-4),ks=['dechets','photo','peche','livraison'];if(!VEHICLES.some(v=>S.own[v.id]))ks.pop();const l=[];
  for(let i=0;i<3;i++){const k=ks.splice(Math.floor(R()*ks.length),1)[0],pl=pk(pls),bi=PLACES[pl].biome;let sp=null,an=null;
    if(k==='peche'){const f=FISH.filter(f=>f.pl.includes(pl)&&f.r>=.5&&f.wd<12&&hasP(f.id));if(!f.length){ks.push(k);if(ks.length>1||l.length<2){l.push(exCt(i,pl,'dechets',{}));continue}}sp=f.length?pk(f).id:'perchaude'}
    if(k==='photo')an=bi==='toundra'?pk(['caribou','macareux']):bi==='tropique'?'flamant':bi==='cote'?pk(['macareux','chevreuil']):pk(['chevreuil','heron','orignal']);
    l.push(exCt(i,pl,k,{sp,an}))}
  q.on=q.on.filter(x=>x[0]!=='j');if(q.a&&q.a[0]==='j')q.a=null;for(const k in exRun)if(k[0]==='j')delete exRun[k];q.day=gameDay();q.ct=l;save();return l}
const exDef=id=>EXMI[id]||exS().ct.find(c=>c.id===id)||(id==='tresor'?null:null);
const exPay=m=>{const lv=PLACES[m.pl].lv,k={livraison:1,course:1.1,photo:.8,sauvetage:1.2,dechets:.75,peche:1,passager:1.15,epave:1.35,canot:1.2}[m.k]||1,again=exS().m[m.id]&&!m.ct?.12:m.ct?.6:1;return[Math.round((95+42*lv**1.8)*k*again/5)*5,Math.round((28+12*lv**1.5)*k*again)]};
const exLoot=()=>40+28*S.lv**1.55;

/* ---- grilles d'accès : ce qu'on peut atteindre à pied, et en bateau depuis le quai principal ---- */
let exG=null,exGrp=null,exIt=[],exNp=[],exDisc=[],exRun={},exTalk=null,exMsg='',exNear=null,exT0=0,exLg=null,exHook=null,exGates=null,exFol=null,exShot=0,exBeep=new Set(),exVis=0;
const exHalf=()=>Math.min(880,(W.size||450)-22);
function exGrid(){
  const R=exHalf(),q=R>500?8:6,N=Math.floor(2*R/q),X=i=>-R+(i+.5)*q,I=x=>Math.max(0,Math.min(N-1,Math.floor((x+R)/q))),H=new Float32Array(N*N).fill(NaN),A=new Uint8Array(N*N),W8=new Uint8Array(N*N);
  const h=k=>{if(H[k]!==H[k]){const x=X(k%N),z=X(k/N|0),v=walkHeight(x,z);H[k]=v===null?-99:v>-50&&!solid(x,z,.6)?v:-99}return H[k]},D=[1,-1,N,-N,N+1,N-1,-N+1,-N-1];
  const d=W.docks[0],st=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const k=I(d.z-d.dz*7+j*q)*N+I(d.x-d.dx*7+i*q);if(h(k)>-50&&!A[k]){A[k]=1;st.push(k)}}
  while(st.length){const k=st.pop(),i=k%N;for(let e=0;e<8;e++){const n=k+D[e],ni=n%N;if(n<0||n>=N*N||Math.abs(ni-i)>1||A[n])continue;const a=h(n);if(a<-50||Math.abs(a-h(k))>q*(e<4?.75:1.05))continue;A[n]=1;st.push(n)}}
  const w0=I(d.ez+d.dz*8)*N+I(d.ex+d.dx*8),wh=k=>height(X(k%N),X(k/N|0)),s2=[w0];W8[w0]=1;while(s2.length){const k=s2.pop(),i=k%N;for(let e=0;e<4;e++){const n=k+D[e];if(n<0||n>=N*N||Math.abs(n%N-i)>1||W8[n]||Math.hypot(X(n%N),X(n/N|0))>335||wh(n)>-1.3)continue;W8[n]=1;s2.push(n)}}
  exG={R,q,N,X,I,h,A,W8,D}}
const exOk=(x,z)=>{const g=exG;return Math.abs(x)<g.R&&Math.abs(z)<g.R&&!!g.A[g.I(z)*g.N+g.I(x)]};
// point accessible le plus proche
function exClose(x,z,max=40,r=.6){if(exOk(x,z)&&walkHeight(x,z)!==null&&!solid(x,z,r)&&height(x,z)>.15)return[x,z];for(let R=1.5;R<max;R+=1.5)for(let i=0;i<14;i++){const a=i*.449+R,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;if(exOk(X,Z)&&walkHeight(X,Z)!==null&&!solid(X,Z,r)&&height(X,Z)>.15&&!W.docks.some(d=>onDock(d,X,Z,.6)))return[X,Z]}return null}
// chemin (Dijkstra) qui préfère les sentiers ; renvoie [[x,z]...]
function exPath(ax,az,bx,bz){const g=exG,N=g.N,s=g.I(az)*N+g.I(ax),e=g.I(bz)*N+g.I(bx),C=new Float64Array(N*N).fill(1e9),P=new Int32Array(N*N).fill(-1),Q=[[0,s]];C[s]=0;
  const up=v=>{Q.push(v);let i=Q.length-1;while(i){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},dn=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[i][0]<=Q[c][0])break;[Q[c],Q[i]]=[Q[i],Q[c]];i=c}}return r};
  while(Q.length){const[c,k]=dn();if(k===e)break;if(c>C[k])continue;const i=k%N;for(let d=0;d<8;d++){const n=k+g.D[d];if(n<0||n>=N*N||Math.abs(n%N-i)>1||!g.A[n])continue;const w=g.q*(d<4?1:1.414)*(trail(g.X(n%N),g.X(n/N|0))>.4?1:2.4)*(1+Math.abs(g.h(n)-g.h(k))*.25);if(c+w<C[n]){C[n]=c+w;P[n]=k;up([c+w,n])}}}
  if(P[e]<0&&s!==e)return null;const r=[];for(let k=e;k>=0;k=P[k])r.push([g.X(k%N),g.X(k/N|0)]);return r.reverse()}
const exLen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
const exRnd=s=>{let z=0;for(const c of s)z=(z*131+c.charCodeAt(0))%2147483647;z=z||7;const R=()=>{z=(z*16807)%2147483647;return z/2147483647};R();R();return R};

/* ---- petits modèles ---- */
const exMat=()=>exMat.m||(exMat.m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),exGeo={};
function exModel(k,o=0){const key=k+o;if(exGeo[key])return exGeo[key];const L=[],B=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>L.push({g:w_box(w,h,d),c,m:w_M(x,y,z,rx,ry,rz)}),Y=(a,b,h,x,y,z,c,rx=0,ry=0,rz=0,n=12)=>L.push({g:w_cyl(a,b,h,n),c,m:w_M(x,y,z,rx,ry,rz)}),Q=(r,x,y,z,c,sx=1,sy=1,sz=1)=>L.push({g:w_sph(r,14,10),c,m:w_M(x,y,z,0,0,0,sx,sy,sz)});
  if(k==='b'){const c=['#5aa58a','#7fb8c9','#8a6a3a'][o%3];Y(.075,.075,.24,0,.1,0,c,0,0,1.25);Y(.03,.07,.09,.155,.152,0,c,0,0,1.25+Math.PI);Y(.03,.03,.1,.225,.175,0,c,0,0,1.25);Y(.026,.022,.06,.29,.197,0,'#b98a58',0,0,1.25);Y(.032,.032,.15,-.02,.105,0,'#f6efd8',0,0,1.25);Y(.2,.24,.03,0,.012,0,'#c9b283')}
  else if(k==='l'){const c=EXL[o][1];Y(.2,.24,.16,0,.08,0,'#7d5a3a');B(.34,.03,.26,0,.17,0,'#8f6a45');Q(.07,0,.25,0,c,1.9,.8,.75);Q(.02,.1,.265,.04,'#ffffff');Q(.011,.108,.267,.055,'#101010');for(const x of[-.06,.07])Y(.004,.004,.09,x,.17,0,'#c9d2d6');Y(.05,.012,.09,-.16,.25,0,c,0,0,1.57,8)}
  else if(k==='c'){B(.78,.34,.48,0,.19,0,'#7a4a2c');for(const x of[-.33,0,.33])B(.07,.36,.5,x,.19,0,'#d9a441');L.push({g:new THREE.CylinderGeometry(.24,.24,.78,16,1,false,0,Math.PI),c:'#8a5533',m:w_M(0,.36,0,0,0,Math.PI/2)});for(const x of[-.33,0,.33])L.push({g:new THREE.CylinderGeometry(.25,.25,.07,16,1,false,0,Math.PI),c:'#d9a441',m:w_M(x,.36,0,0,0,Math.PI/2)});B(.13,.15,.04,0,.34,.255,'#e8c04a');B(.03,.05,.02,0,.33,.28,'#2a1c10')}
  else if(k==='h'){const g='#e8b52c',g2='#b98418';Y(.2,.26,.14,0,.07,0,'#4a5558',0,0,0,20);Y(.15,.18,.05,0,.16,0,'#6d7a7e',0,0,0,20);Q(.13,0,.27,.02,g,.85,.62,1.7);Q(.05,0,.29,.27,g2,.6,.45,1.4);Y(.032,.05,.17,0,.37,-.17,g,-.2);Q(.052,0,.47,-.2,g,.85,.9,1.15);L.push({g:new THREE.ConeGeometry(.018,.13,8),c:g2,m:w_M(0,.465,-.3,-Math.PI/2,0,0)});for(const x of[-.04,.04])Q(.01,x,.485,-.225,'#7a0f16')}
  else if(k==='p'){Y(.09,.11,1.05,-.42,.5,0,'#6b4d30');Y(.09,.11,1.05,.42,.5,0,'#6b4d30');B(1.12,.66,.07,0,.82,0,'#8a5533');B(.98,.52,.03,0,.82,.045,'#b98a2f');B(.92,.46,.02,0,.82,.06,'#7a5a1c');for(let i=0;i<4;i++)B(.6-.1*(i%2),.03,.012,0,.95-i*.08,.073,'#f0d98a');Q(.06,-.12,.62,.075,'#f0d98a',2,.75,.3);L.push({g:new THREE.ConeGeometry(.05,.08,3),c:'#f0d98a',m:w_M(.03,.62,.075,0,0,1.57,1,1,.3)});B(1.3,.07,.22,0,1.19,0,'#5c3518')}
  else if(k==='m'){B(.5,.02,.36,0,.05,0,'#ecd9a6',.05,.3,.04);B(.05,.03,.38,-.25,.06,.07,'#d6bd80',.05,.3,.04);B(.05,.03,.38,.24,.055,-.07,'#d6bd80',.05,.3,.04);for(let i=0;i<4;i++)B(.05,.008,.02,-.13+i*.075,.066,.02+.03*Math.sin(i*2),'#8a5533',0,.3+i*.5,0);B(.1,.008,.025,.16,.066,-.06,'#c42a34',0,1.1,0);B(.1,.008,.025,.16,.066,-.06,'#c42a34',0,-.5,0);Q(.09,-.32,.05,-.2,'#8d8a83',1,.7,1);Q(.07,.33,.04,.16,'#79776f',1,.7,1)}
  else if(k==='t'){if(o%4===0){Y(.06,.06,.16,0,.05,0,'#d3222f',1.3,.4);Y(.061,.061,.05,0,.055,0,'#f4f1e8',1.3,.4)}else if(o%4===1){Q(.17,0,.12,0,'#2c3437',1,.85,1);Y(.02,.06,.1,.02,.28,0,'#2c3437')}else if(o%4===2){L.push({g:new THREE.TorusGeometry(.24,.08,8,18),c:'#23282b',m:w_M(0,.1,0,1.45,0,.2)})}else{Y(.035,.04,.2,0,.05,0,'#5aa58a',1.5,.8);Y(.014,.03,.08,.1,.052,.1,'#5aa58a',1.5,.8);B(.16,.015,.12,-.16,.02,-.08,'#e9e4d6',0,.5,0)}}
  else if(k==='x'){Q(.5,0,-.03,0,'#6b4a2c',1.2,.28,1);Q(.25,.35,.02,.2,'#7a5636',1,.4,1);for(const r of[.8,-.8])B(.62,.05,.12,0,.14,0,'#b3202c',0,r,0);Y(.02,.02,.8,-.55,.38,.1,'#8a5c34',.1,0,.15);Y(.12,.12,.02,-.61,.02,.06,'#8d979c')}
  else if(k==='q'){Y(.05,.075,.34,0,.24,0,'#ffd23f',0,0,0,10);Q(.06,0,-.04,0,'#ffd23f')}
  else if(k==='w'){for(let i=0;i<9;i++){const z=-3+i*.75,r=1.15*Math.sqrt(Math.max(.05,1-(z/3.6)**2));L.push({g:new THREE.TorusGeometry(r,.07,5,12,Math.PI),c:'#4a3a28',m:w_M(0,.6,z,0,0,Math.PI)})}B(.16,.16,7,0,-.55,0,'#3a2c1e');Y(.09,.12,3.4,.6,.4,.4,'#4a3a28',0,0,-1.1);for(let i=0;i<6;i++)B(1.7,.05,.3,.1*(i%2),-.1,-2+i*.7,i%2?'#5a4631':'#463522',0,.06*(i%3-1),.05)}
  else if(k==='s'){for(const s of[-1,1]){Y(.07,.09,3.3,s*2.6,1.65,0,'#efe8d8');for(let i=0;i<4;i++)Y(.086,.086,.3,s*2.6,.5+i*.8,0,'#d3222f');Q(.13,s*2.6,3.35,0,'#e8b52c')}B(5.2,.62,.05,0,2.95,0,o?'#f4f1e8':'#ffd23f');for(let i=0;i<13;i++)B(.4,.15,.056,-2.4+i*.4,i%2?3.18:2.72,0,'#1b2326')}
  else if(k==='z'){B(.5,.34,.36,0,.17,0,'#a5754a');B(.52,.05,.38,0,.34,0,'#7a5636');B(.08,.36,.38,0,.18,0,'#d3222f')}
  return exGeo[key]=w_merge(L)}
function exMesh(k,o,x,y,z,ry=0,sc=1){const m=new THREE.Mesh(exModel(k,o),exMat());m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(sc);m.castShadow=true;m.receiveShadow=true;exGrp.add(m);return m}
function exSpark(m,h,c='#ffe9a8'){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:lfGlowTex(),color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(m.position.x,m.position.y+h,m.position.z);s.scale.setScalar(.9);exGrp.add(s);return s}

/* ---- construction ---- */
function exWipe(){if(exGrp){exGrp.traverse(o=>{if(o.isSprite)o.material.dispose()});W.scene.remove(exGrp)}exGrp=null;exIt=[];exNp=[];exDisc=[];exGates=null;exFol=null;exNear=null;exLg=null;exBeep.clear()}
function exBuild(){
  exWipe();exRun={};const pl=W.place,q=exS(),R=exRnd('secret-'+pl);exGrp=new THREE.Group();W.scene.add(exGrp);exGrid();const g=exG,N=g.N;
  const got=new Set(q.s[pl]||[]),dn=(x,z)=>Math.min(...W.docks.map(d=>Math.hypot(d.x-x,d.z-z)));
  /* points d'intérêt */
  const D=(id,n,x,z,r,k,sp)=>exDisc.push({id,n,x,z,r,k,sp});
  (W.ponds||[]).forEach((p,i)=>D('e'+i,p.n,p.x,p.z,(p.r||14)+16,'etang',p.sp));
  (W.places2||[]).forEach((p,i)=>D('l'+i,p.n,p.x,p.z,20,'lieu'));
  (W.views||[]).forEach((v,i)=>D('v'+i,EXVN[pl][i]||'Belvédère',v.x,v.z,15,'vue'));
  W.spots.forEach((s,i)=>D('f'+i,s.n,s.x,s.z,s.r+16,'fosse',s.sp));
  /* cases libres, mélangées */
  const C=[];for(let k=0;k<N*N;k++)if(g.A[k]){const x=g.X(k%N),z=g.X(k/N|0);if(height(x,z)>.2&&!W.docks.some(d=>onDock(d,x,z,2)))C.push([x,z])}for(let i=C.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[C[i],C[j]]=[C[j],C[i]]}
  const taken=[],far=(x,z,s)=>!taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<s),wide=g.R>500?1.7:1;
  const pick=(f,sep)=>{for(const k of[1,.6,.3,0]){let b=null,bs=-1e9,n=0;for(const[x,z]of C){if(!far(x,z,sep*k*wide)||solid(x,z,.75)||near2(x,z)<13)continue;const s=f(x,z);if(s===null)continue;if(s>bs){bs=s;b=[x,z]}if(++n>90)break}if(b){taken.push(b);return b}}return C[0]||[W.docks[0].x-W.docks[0].dx*8,W.docks[0].z-W.docks[0].dz*8]};
  const near2=(x,z)=>Math.min(Math.hypot(W.shopPos.x-x,W.shopPos.z-z),W.casinoPos?Math.hypot(W.casinoPos.x-x,W.casinoPos.z-z):99,...(W.markets||[]).map(m=>Math.hypot(m.x-x,m.z-z)));
  const shore=(x,z)=>{const h=height(x,z);return h<1.5?1-Math.abs(h-.55)+R()*.6:null},wild=(x,z)=>trail(x,z)>.1?null:Math.min(90*wide,dn(x,z))*.02+R(),poi=exDisc.filter(d=>d.k!=='fosse'),by=(x,z)=>poi.length?-Math.min(...poi.map(p=>Math.abs(Math.hypot(p.x-x,p.z-z)-(p.r-8))))*.05+R():wild(x,z),old=(x,z)=>trail(x,z)>.6?null:-Math.abs(dn(x,z)-34)*.03+R();
  const legP=(W.ponds||[]).filter(p=>p.kind==='legende'||(p.sp||[]).includes(EXG[pl].sp)).sort((a,b)=>(b.kind==='legende')-(a.kind==='legende'))[0]||(W.ponds||[]).slice(-1)[0],legS=W.spots.find(s=>s.sp.includes(EXG[pl].sp))||W.spots[W.spots.length-1];
  exLg=legP?{x:legP.x,z:legP.z,r:(legP.r||14)+4,n:legP.n}:{x:legS.x,z:legS.z,r:legS.r,n:legS.n};
  const put=(id,k,o,p,h)=>{const[x,z]=p;if(got.has(id))return;const m=exMesh(k,o,x,Math.max(ground(x,z),walkHeight(x,z)??-9),z,R()*6.28);exIt.push({t:'s',id,k,o,x,z,m,sp:exSpark(m,h)})};
  for(let i=0;i<6;i++)put('b'+i,'b',i,pick(shore,38),.25);
  for(let i=0;i<5;i++)put('l'+i,'l',i,pick(i%2?by:old,40),.35);
  for(let i=0;i<3;i++)put('c'+i,'c',0,pick(i?wild:by,60),.55);
  put('h0','h',0,pick((x,z)=>wild(x,z)===null?null:dn(x,z)*.03+height(x,z)*.05+R()*.4,70),.55);
  const pv=exDisc.find(d=>d.k==='vue')||exDisc.find(d=>d.k==='lieu')||W.docks[1]||W.docks[0];put('p0','p',0,pick((x,z)=>{const d=Math.hypot(pv.x-x,pv.z-z);return trail(x,z)>.5?null:-Math.abs(d-7)},14),1.1);
  for(let i=0;i<2;i++)put('m'+i,'m',0,pick(i?by:wild,55),.2);
  /* trésor de la carte */
  {const p=pick(wild,45),lm=[...W.docks.map(d=>({n:d.n,x:d.x,z:d.z})),...exDisc.filter(d=>d.k==='vue').map(d=>({n:d.n,x:d.x,z:d.z}))].sort((a,b)=>Math.hypot(a.x-p[0],a.z-p[1])-Math.hypot(b.x-p[0],b.z-p[1]))[0],dx=p[0]-lm.x,dz=p[1]-lm.z,a=Math.round(Math.atan2(dx,-dz)/(Math.PI/4)+8)%8;
    exG.tr={x:p[0],z:p[1],cx:p[0]+(R()-.5)*34,cz:p[1]+(R()-.5)*34,t:`« Pars de : ${lm.n}. Marche ${Math.round(Math.hypot(dx,dz)/10)*10} mètres vers ${['le nord','le nord-est',"l'est",'le sud-est','le sud','le sud-ouest',"l'ouest",'le nord-ouest'][a]}. Là où la terre a été remuée, creuse. »`};
    if(!q.tr[pl])exIt.push({t:'x',x:p[0],z:p[1],m:exMesh('x',0,p[0],ground(...p),p[1],R()*6)})}
  /* personnages */
  const seat=(gi)=>{const cand=[];const o=W.docks.slice(1);const l=(W.places2||[]);const L=gi?[...l.slice(0,1),...o.slice(1),...o]:[...o,...l];for(const d of L){const dock=d.len!==undefined,bx=dock?d.x-d.dx*5.5+d.dz*4:d.x,bz=dock?d.z-d.dz*5.5-d.dx*4:d.z;const p=exClose(bx,bz,16,.8);if(p&&!exNp.some(n=>Math.hypot(n.x-p[0],n.z-p[1])<24))return{p,n:d.n}}const p=exClose(W.docks[0].x+14,W.docks[0].z-W.docks[0].dz*12,40,.8)||C[3];return{p,n:W.docks[0].n}};
  for(let i=0;i<2;i++){const{p,n}=seat(i),[nm,look,hi]=EXN[pl][i],y=Math.max(ground(...p),walkHeight(...p)??-9),a=avatarMesh(look),w=nearDock(p[0],p[1],1e4);a.position.set(p[0],y,p[1]);a.rotation.y=Math.atan2(-(w.x-w.dx*9-p[0]),-(w.z-w.dz*9-p[1]));exGrp.add(a);w_addSolid(p[0],p[1],.3);
    const m=exMesh('q',0,p[0],y+2.15,p[1]);m.castShadow=false;exNp.push({i,n:nm,look,hi,x:p[0],z:p[1],y,av:a,m,at:n,ry:a.rotation.y})}
  if(q.a&&exDef(q.a)&&exDef(q.a).pl===pl)exStart(q.a,true);
}

/* ---- missions : préparation du terrain ---- */
const exMissions=()=>exS().on.map(exDef).filter(Boolean);
function exWater(id,dep,dmin=50,dmax=300){const R=exRnd('eau-'+id),g=exG,d=W.docks[0];let b=null;for(let i=0;i<9000;i++){const k=Math.floor(R()*g.N*g.N);if(!g.W8[k])continue;const x=g.X(k%g.N),z=g.X(k/g.N|0),h=height(x,z),l=Math.hypot(x-d.ex,z-d.ez);if(h<-dep&&l>dmin&&l<dmax)return{x,z};if(!b||h<b.h)b={x,z,h}}return b||{x:d.ex,z:d.ez}}
function exFar(id,x0,z0,dmin,dmax){const R=exRnd('terre-'+id),g=exG;let b=null,bs=-1e9;for(let i=0;i<30000;i++){const k=Math.floor(R()*g.N*g.N);if(!g.A[k])continue;const x=g.X(k%g.N),z=g.X(k/g.N|0),l=Math.hypot(x-x0,z-z0);if(height(x,z)<.4||solid(x,z,.8))continue;const s=l<dmin?l-dmin:l>dmax?dmax-l:5-trail(x,z)*3;if(s>bs){bs=s;b={x,z}}if(s>4.9)break}return b||{x:x0,z:z0}}
const exGiver=m=>m.ct?null:exNp[m.g];
function exStart(id,quiet){
  const m=exDef(id),q=exS();if(!m)return;exStop();q.a=id;if(m.pl!==W.place||!exG){if(!quiet)toast('Mission suivie : '+m.n,1800);return}
  const n=exGiver(m)||{x:pl.x,z:pl.z},r=exRun[id]=exRun[id]&&!['livraison','course'].includes(m.k)?exRun[id]:{k:m.k,p:0};r.t=0;r.wait=true;
  const far=()=>{const L=[...W.docks.slice().filter(d=>d.land!==false),...(W.places2||[])].map(d=>{const p=exClose(d.dx!==undefined?d.x-d.dx*4:d.x,d.dz!==undefined?d.z-d.dz*4:d.z,24);return p&&{n:d.n,x:p[0],z:p[1]}}).filter(p=>p&&exOk(p.x,p.z)).sort((a,b)=>Math.hypot(b.x-n.x,b.z-n.z)-Math.hypot(a.x-n.x,a.z-n.z));return L};
  if(m.k==='livraison'){const t=far()[m.ct?1:0]||far()[0],p=exPath(n.x,n.z,t.x,t.z),l=p?exLen(p):Math.hypot(t.x-n.x,t.z-n.z)*1.5;Object.assign(r,{to:t,lim:Math.round(l/5.2+22)});exProp('z',0,t.x,t.z,1.4)}
  if(m.k==='course'){if(!r.g){const L=far(),a=L[0],b=L[Math.floor(L.length/2)]||a,P=[...(exPath(n.x,n.z,a.x,a.z)||[]),...(exPath(a.x,a.z,b.x,b.z)||[]),...(exPath(b.x,b.z,n.x,n.z)||[])];let full=exLen(P),step=Math.max(55,full/16),acc=0;const G=[];for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(acc>step){acc=0;const u=P[Math.min(P.length-1,i+2)],v=P[Math.max(0,i-2)];G.push({x:P[i][0],z:P[i][1],a:Math.atan2(-(u[0]-v[0]),-(u[1]-v[1]))})}}r.g=G;r.len=full;r.T=[full/11.5,full/9,full/5.5].map(Math.round)}r.i=0;exGates=[0,1].map(o=>{const h=exMesh('s',o,0,-90,0);return h})}
  if(m.k==='sauvetage'&&!r.st){const t=exFar(id,n.x,n.z,110,exG.R>500?330:240),R=exRnd(id);Object.assign(r,{st:1,to:t,c:{x:t.x+(R()-.5)*46,z:t.z+(R()-.5)*46,r:46}})}
  if(m.k==='sauvetage'){const a=avatarMesh({mar2:0,riv3:4,tou2:3}[m.id]??6);exFol={a,on:r.st===2};a.position.set(r.to.x,ground(r.to.x,r.to.z),r.to.z);a.userData.play('wave');exGrp.add(a)}
  if(m.k==='canot'){if(!r.st){const t=exWater(id,2,70,260);Object.assign(r,{st:1,to:t,c:{x:t.x+18,z:t.z-14,r:55}})}const b=boatMesh('chaloupe');b.position.set(r.to.x,0,r.to.z);b.rotation.y=2;exGrp.add(b);exFol={b,on:r.st===2}}
  if(m.k==='epave'){if(!r.to){const t=exWater(id,Math.min(7,PLACES[m.pl].D*.45),60,280),R=exRnd(id);Object.assign(r,{to:t,c:{x:t.x+(R()-.5)*60,z:t.z+(R()-.5)*60,r:62}})}const w=exMesh('w',0,r.to.x,height(r.to.x,r.to.z)+.6,r.to.z,1,1.3);w.castShadow=false;exProps.push(w)}
  if(m.k==='dechets'){const d=m.ct?W.docks[0]:nearDock(n.x,n.z,1e4),R=exRnd('dechets-'+id),g=exG;r.L=r.L||(()=>{const o=[];for(const lim of[55,90,160])for(let i=0;i<4000&&o.length<m.c;i++){const a=R()*6.283,l=8+R()*lim,x=d.x+Math.cos(a)*l,z=d.z+Math.sin(a)*l,h=height(x,z);if(exOk(x,z)&&h>.2&&h<1.7&&walkHeight(x,z)!==null&&!solid(x,z,.6)&&!o.some(p=>Math.hypot(p.x-x,p.z-z)<7))o.push({x,z,o:o.length})}return o})();r.tot=r.L.length;for(const p of r.L)if(!p.ok){const e=exMesh('t',p.o%4,p.x,ground(p.x,p.z),p.z,p.o*1.7,1.25);exIt.push({t:'d',x:p.x,z:p.z,m:e,p,sp:exSpark(e,.3,'#bfe6ff')})}}
  if(m.k==='peche'&&!r.w){if(m.ct)r.w={any:1};else{const P=(W.ponds||[]).find(p=>(p.sp||[]).includes(m.sp)&&p.kind!=='legende'),s=P||W.spots.find(s=>s.sp.includes(m.sp))||W.spots.find(s=>-height(s.x,s.z)>=(F[m.sp].d[0]))||W.spots[0];r.w={n:s.n,x:s.x,z:s.z,r:(s.r||16)+8}}}
  if(m.k==='passager'&&!r.to){const a=nearDock(n.x,n.z,1e4),L=W.docks.filter(d=>d!==a).sort((x,y)=>Math.hypot(y.ex-a.ex,y.ez-a.ez)-Math.hypot(x.ex-a.ex,x.ez-a.ez));r.fr=a.i;r.to={i:L[0].i,n:L[0].n,x:L[0].ex,z:L[0].ez};r.st=1}
  if(!quiet){sfx('ui');toast(m.n,1800)}
}
let exProps=[];
function exProp(k,o,x,z,s){const p=exMesh(k,o,x,ground(x,z),z,.6,s);exProps.push(p)}
function exStop(){exNear=null;for(const p of exProps)exGrp&&exGrp.remove(p);exProps=[];if(exGates){for(const g of exGates)exGrp.remove(g);exGates=null}if(exFol){exGrp.remove(exFol.a||exFol.b);exFol=null}for(const i of exIt)if(i.t==='d'){exGrp.remove(i.m,i.sp)}exIt=exIt.filter(i=>i.t!=='d')}
async function exWin(m,extra=''){
  const q=exS(),[c,x]=exPay(m),r=exRun[m.id]||{};let b=0;if(m.k==='course'){const p=q.m[m.id];b=Math.round(r.t*10)/10;if(p&&p.b)b=Math.min(b,p.b)}
  const n=((q.m[m.id]&&q.m[m.id].n)||0)+1;
  if(m.ct){const o=q.ct.find(z=>z.id===m.id);if(o)o.ok=1}else q.m[m.id]={n,b};
  exStop();delete exRun[m.id];q.on=q.on.filter(i=>i!==m.id);if(q.a===m.id)q.a=null;save();
  const ok=await acReward('mission',m.id+':'+n,c,x);
  const g=exGiver(m);
  if(ok){
    S.money+=c;addXp(x);sfx('win');save();toast(`${m.n} : ${extra||'mission réussie'}. +${fmt(c)}`,4200);
    exTalk=g&&W.place===m.pl?{m:m.id,g:m.g,t:m.o,w:[c,x]}:exTalk;
    if(g&&Math.hypot(g.x-pl.x,g.z-pl.z)<9)g.av.userData.play('cheer'),g.ch=2.5;
  }else{toast(`${m.n} : récompense déjà réclamée ou refusée.`,3600);if(g&&Math.hypot(g.x-pl.x,g.z-pl.z)<9)exTalk={m:m.id,g:m.g,t:m.o,w:[0,0]};}
}
function exFail(m,t){exStop();delete exRun[m.id];const q=exS();if(q.a===m.id)q.a=null;sfx('lose');toast(t,3200);save()}

/* ---- image par image ---- */
const exAim=(()=>{const v=new THREE.Vector3();return m=>{ // animal cadré : renvoie {k,d,c} ou null
  const far=m.far||48;let b=null;for(const h of lfHerds){if(!m.an.includes(h.kind))continue;for(const a of h.list){const y=a.y+(h.kind==='cetace'?0:.9*(a.s||1));v.set(a.x,y,a.z);const d=v.distanceTo(W.cam.position);if(d>far||d<2)continue;v.project(W.cam);if(v.z>1||Math.abs(v.x)>.34||Math.abs(v.y)>.42)continue;if(h.kind==='cetace'&&a.y<-.55)continue;const c=Math.hypot(v.x,v.y);if(!b||c<b.c)b={k:h.kind,d,c}}}return b}})();
const exPos=()=>S.boat?[bt.x,bt.z]:[pl.x,pl.z];
function exDir(x,z){const[px,pz]=exPos(),d=Math.hypot(x-px,z-pz),a=Math.atan2(-(x-px),-(z-pz))-pl.yaw,r=Math.atan2(Math.sin(a),Math.cos(a));return nf(d<20?Math.round(d):Math.round(d/5)*5)+' m '+(Math.abs(r)<.5?'devant':Math.abs(r)>2.5?'derrière':r>0?'à gauche':'à droite')}
const exClk=t=>{t=Math.max(0,t);return Math.floor(t/60)+' min '+String(Math.floor(t%60)).padStart(2,'0')};
function exTick(dt){
  if(!exGrp||W.place!==S.place)return;exT0+=dt;const q=exS(),[px,pz]=exPos(),inC=typeof IN!=='undefined'&&IN.on;
  /* où la ligne était quand le poisson a mordu */
  if(FS.st==='water')exHook=[FS.x,FS.z];
  /* objets */
  exVis-=dt;const scan=exVis<=0;if(scan)exVis=.2;let near=null,nd=2.7;const foot=!S.riding&&!S.boat&&!G.ride&&!inC;
  for(const o of exIt){if(scan){o.dd=Math.hypot(o.x-pl.x,o.z-pl.z);const v=o.dd<150&&!inC;if(o.t!=='x')o.m.visible=v;else o.m.visible=o.dd<13&&!inC&&(q.s[S.place]||[]).filter(i=>i[0]==='m').length===2;
      if(o.t==='s'&&o.dd<10&&!exBeep.has(o.id)&&foot){exBeep.add(o.id);sfx('chip')}}
    if(o.sp){const a=o.dd<26?(1-o.dd/26)*(.28+.22*Math.sin(exT0*3.1+o.x)):0;o.sp.material.opacity=a;o.sp.visible=a>.01;if(a>.01)o.sp.scale.setScalar(.7+.35*Math.sin(exT0*2.3+o.z))}
    if(foot&&o.m.visible){const d=Math.hypot(o.x-pl.x,o.z-pl.z);if(d<nd){nd=d;near={...o,ref:o}}}}
  for(const n of exNp){const d=Math.hypot(n.x-pl.x,n.z-pl.z);n.av.visible=d<130;if(d<60){const u=n.av.userData;if(d<14){const a=Math.atan2(-(pl.x-n.x),-(pl.z-n.z))-n.ry;u.yaw=Math.atan2(Math.sin(a),Math.cos(a))}else u.yaw=0;if(d<9&&!n.hi2){n.hi2=1;n.ch=0;u.play('wave');n.wv=2}if(d>25)n.hi2=0;if(n.wv>0&&(n.wv-=dt)<=0)u.play('idle');if(n.ch>0&&(n.ch-=dt)<=0)u.play('idle');u.tick(dt)}
    if(scan)n.free=EXM.some(m=>m.pl===S.place&&m.g===n.i&&!q.m[m.id]&&!q.on.includes(m.id));n.m.visible=n.free&&d<110;n.m.position.y=n.y+2.15+Math.sin(exT0*2.2)*.05;n.m.rotation.y=exT0*1.4;if(foot&&d<3.4&&(!near||near.t!=='s'&&near.t!=='d'))near={t:'n',n}}
  /* découvertes */
  if(scan&&!inC&&playing)for(const d of exDisc){const l=q.d[S.place]||(q.d[S.place]=[]);if(l.includes(d.id)||Math.hypot(d.x-px,d.z-pz)>d.r)continue;l.push(d.id);const x=Math.round((14+6*PLACES[S.place].lv**1.3)*(d.k==='etang'?1.6:1));addXp(x);sfx('level');toast(`${d.k==='etang'?'Étang découvert':d.k==='vue'?'Belvédère découvert':d.k==='fosse'?'Fosse repérée':'Lieu découvert'} : ${d.n}. +${x} XP`,3400);save();break}
  /* mission suivie */
  const m=q.a&&exDef(q.a),r=m&&exRun[m.id];let ph=false;
  if(m&&m.pl===S.place&&r&&!inC){
    if(m.k==='livraison'){if(r.wait){if(S.riding){r.wait=false;r.t=0;toast('Le colis est attaché. Vas-y !',1500)}}else{r.t+=dt;if(Math.hypot(r.to.x-pl.x,r.to.z-pl.z)<8)exWin(m,'livré en '+exClk(r.t));else if(r.t>r.lim)exFail(m,'Trop tard, la livraison est annulée. Tu peux recommencer.')}}
    else if(m.k==='course'){const g=r.g[r.i],sp=S.riding&&byId(VEHICLES,S.riding).mot;if(!r.wait)r.t+=dt;if(exGates){[r.g[r.i],r.g[r.i+1]].forEach((k,i)=>{const h=exGates[i];if(!k){h.position.y=-90;return}h.position.set(k.x,ground(k.x,k.z)-.1,k.z);h.rotation.y=k.a})}
      if(g&&Math.hypot(g.x-pl.x,g.z-pl.z)<6.2){if(!sp){if(!r.nag||exT0-r.nag>4){r.nag=exT0;toast('Il te faut un véhicule à moteur pour cette course.',2000)}}else{if(r.wait){r.wait=false;r.t=0;toast('Parti !',900)}r.i++;sfx('bell');if(r.i>=r.g.length){const k=r.T.findIndex(t=>r.t<=t);exWin(m,`${exClk(r.t)}, ${['médaille d\'or','médaille d\'argent','médaille de bronze'][k]||'course terminée'}`)}}}
      if(!r.wait&&r.t>r.T[2]*2.2)exFail(m,'Course abandonnée, tu as pris le champ.')}
    else if(m.k==='sauvetage'&&exFol){const a=exFol.a;if(r.st===1){a.userData.tick(dt);if(Math.hypot(r.to.x-pl.x,r.to.z-pl.z)<3.4&&foot)near={t:'r'}}
      else{const d=Math.hypot(a.position.x-pl.x,a.position.z-pl.z);if(!foot)a.visible=false;else{if(!a.visible||d>28){a.visible=true;a.position.set(pl.x+Math.sin(pl.yaw)*2.2,0,pl.z+Math.cos(pl.yaw)*2.2)}else if(d>2.3){const k=Math.min(d-2,dt*(d>7?6.4:3.7))/d;a.position.x+=(pl.x-a.position.x)*k;a.position.z+=(pl.z-a.position.z)*k;a.userData.play(d>7?'run':'walk')}else a.userData.play('idle');a.position.y=Math.max(ground(a.position.x,a.position.z),walkHeight(a.position.x,a.position.z)??-9);a.rotation.y=Math.atan2(-(pl.x-a.position.x),-(pl.z-a.position.z));a.userData.tick(dt)}
        const n=exGiver(m);if(Math.hypot(n.x-pl.x,n.z-pl.z)<8)exWin(m,'ramené sain et sauf')}}
    else if(m.k==='canot'&&exFol){const b=exFol.b;if(r.st===1){b.position.y=Math.sin(exT0)*.04;b.rotation.y+=dt*.05;if(S.boat&&Math.hypot(r.to.x-bt.x,r.to.z-bt.z)<11){r.st=2;sfx('hook');toast('Chaloupe attachée. Ramène-la au quai.',2400)}}
      else{const s=Math.sin(bt.h),c=Math.cos(bt.h),L=(boat()&&boat().big?13:6.5);if(S.boat){b.position.x+=(bt.x+s*L-b.position.x)*Math.min(1,dt*2.5);b.position.z+=(bt.z+c*L-b.position.z)*Math.min(1,dt*2.5);b.rotation.y=Math.atan2(-(bt.x-b.position.x),-(bt.z-b.position.z));const n=exGiver(m),d=nearDock(n.x,n.z,1e4);if(Math.hypot(d.ex-bt.x,d.ez-bt.z)<22)exWin(m,'chaloupe ramenée')}}}
    else if(m.k==='epave'){const d=S.boat?Math.hypot(r.to.x-bt.x,r.to.z-bt.z):999;r.sig=d;if(S.boat&&(S.own.sonar1||S.own.sonar2)){r.bp=(r.bp||0)-dt;if(d<75&&r.bp<=0){r.bp=Math.max(.25,d/38);sfx('click')}if(d<8)exWin(m,'épave localisée')}}
    else if(m.k==='passager'){const d=S.boat&&nearDock(bt.x,bt.z,24);if(r.st===1){if(d&&d.i===r.fr&&Math.abs(bt.v)<2.5){r.st=2;toast(`${exGiver(m).n} monte à bord. Direction : ${r.to.n}.`,2600);sfx('step')}}else if(d&&d.i===r.to.i&&Math.abs(bt.v)<2.5)exWin(m,'arrivé à bon port')}
    else if(m.k==='photo'){ph=foot&&FS.st==='idle'&&playing&&!panelOpen;if(ph){r.aim=exAim(m);if(!near)near={t:'ph'}}}
  }
  exNear=near;exFrame(ph,r&&r.aim);if(exShot>0)exShot-=dt}
/* viseur de l'appareil photo */
let exFr=null,exFrOn=null;
function exFrame(on,aim){if(!exFr){if(!on)return;exFr=document.createElement('div');exFr.id='exph';exFr.innerHTML='<i></i><i></i><i></i><i></i><b></b>';document.body.append(exFr)}
  const k=on?(aim?'on ok':'on'):'';if(exFrOn!==k){exFrOn=k;exFr.className=k+(exShot>0?' fl':'')}else exFr.classList.toggle('fl',exShot>0);if(on){const t=aim?`${nf(aim.d)} m`:'';const b=exFr.lastChild;if(b.textContent!==t)b.textContent=t}}

/* ---- action E ---- */
function exUse(){
  const n=exNear;if(!n||!exGrp)return false;const q=exS(),pc=S.place;
  if(n.t==='n'){exTalk={g:n.n.i};exMsg='';openT('missions');return true}
  if(n.t==='s'){const o=n.ref,l=q.s[pc]||(q.s[pc]=[]);if(l.includes(o.id))return false;l.push(o.id);exGrp.remove(o.m,o.sp);exIt=exIt.filter(i=>i!==o);const lv=PLACES[pc].lv;let x=Math.round(10+5*lv**1.2),t='';
    if(o.k==='b')t=EXB[pc][o.o];else if(o.k==='l')t=`Leurre de collection : ${EXL[o.o][0]}`;
    else if(o.k==='c'){const c=Math.round(exLoot()*(1+o.id.charCodeAt(1)%3*.35)/5)*5;S.money+=c;x*=2;t=`Coffre au trésor : ${fmt(c)} !`;sfx('cash')}
    else if(o.k==='h'){x*=5;t='La statue du huard doré ! Rare trouvaille.'}
    else if(o.k==='p'){x*=2;t=`${EXG[pc].q} Son repaire : ${exLg.n}.`}
    else{const c=l.filter(i=>i[0]==='m').length;t=c<2?'Un bout de carte au trésor. Il en manque un.':'La carte est complète ! Regarde dans Missions.'}
    addXp(x);sfx(o.k==='h'||o.k==='c'?'win':'bell');toast(t,o.k==='b'||o.k==='p'?7000:3600);
    if(l.length===EXSEC.length&&!q.set[pc]){q.set[pc]=1;const c=Math.round(exLoot()*6/10)*10;S.money+=c;addXp(x*4);setTimeout(()=>{sfx('win');toast(`Collection complète, ${PLACES[pc].n} : +${fmt(c)}`,5000)},o.k==='b'?4500:2500)}save();return true}
  if(n.t==='x'){if(q.tr[pc])return false;q.tr[pc]=1;exGrp.remove(n.ref.m);exIt=exIt.filter(i=>i!==n.ref);const c=Math.round(exLoot()*5/10)*10;exProp('c',0,n.x,n.z,1.15);S.money+=c;addXp(Math.round(40+20*PLACES[pc].lv**1.3));sfx('win');splash&&toast(`Le trésor ! ${fmt(c)} en vieilles pièces.`,4600);save();return true}
  const m=q.a&&exDef(q.a),r=m&&exRun[m.id];if(!r)return false;
  if(n.t==='d'){n.ref.p.ok=1;exGrp.remove(n.ref.m,n.ref.sp);exIt=exIt.filter(i=>i!==n.ref);r.p++;sfx('plop');if(r.p>=r.tot)exWin(m,'grève nettoyée');else toast(`${r.p} sur ${r.tot}`,900);return true}
  if(n.t==='r'){r.st=2;if(exFol)exFol.on=true;sfx('bell');toast('« Enfin quelqu\'un ! Je te suis. »',2600);return true}
  if(n.t==='ph'){const a=r.aim=exAim(m);exShot=.22;sfx('click');if(!a){toast('Rien dans le cadre. Approche doucement et vise '+m.t+'.',1900);return true}const s=(a.d<14?2:a.d<26?1:0)+(a.c<.12?1:0);exWin(m,['photo correcte','belle photo','superbe photo','photo parfaite'][s]);return true}
  return false}
function exHint(){const n=exNear;if(!n)return'';const k=typeof PAD!=='undefined'&&PAD.on?PAD.hint('use'):touch?'Agir':typeof kl==='function'?kl('KeyE'):'E';
  if(n.t==='n')return`${k} pour parler à ${n.n.n}`;if(n.t==='s')return k+' pour '+({b:'lire le message',l:'prendre le leurre',c:'ouvrir le coffre',h:'prendre la statue',p:'lire la plaque',m:'prendre le bout de carte'}[n.k]);
  if(n.t==='x')return k+' pour creuser';if(n.t==='d')return k+' pour ramasser';if(n.t==='r')return k+' pour aider';if(n.t==='ph'){const m=exDef(exS().a);return m?k+' pour prendre la photo : '+m.t:''}return''}
/* ---- événements du jeu ---- */
function exOn(e,d){
  if(e!=='catch')return;const q=exS(),L=EXG[d.place];if(L&&d.sp===L.sp&&d.w===L.w&&!q.leg[d.place]){q.leg[d.place]=1;const c=Math.round((300+130*PLACES[d.place].lv**1.75)/10)*10;S.money+=c;addXp(Math.round(120+60*PLACES[d.place].lv**1.4));setTimeout(()=>{sfx('win');toast(`${L.n}, poisson légendaire ! Prime de ${fmt(c)}`,5500)},900);save()}
  const m=q.a&&exDef(q.a),r=m&&exRun[m.id];if(!r||m.k!=='peche'||d.place!==m.pl||d.sp!==m.sp)return;
  if(m.lu&&d.lure!==m.lu){toast(`Il faut le prendre avec : ${L_(m.lu)}.`,2400);return}
  const h=exHook||[FS.x,FS.z];if(!r.w.any&&Math.hypot(h[0]-r.w.x,h[1]-r.w.z)>r.w.r){toast(`Ça compte seulement à : ${r.w.n}.`,2400);return}
  if(++r.p>=m.c)exWin(m,'commande livrée');else toast(`${m.n} : ${r.p} sur ${m.c}`,2200)}
const L_=id=>L[id]?L[id].n.toLowerCase():'';
// appelé par le jeu quand un poisson mord : une chance sur huit dans le repaire, une fois la plaque lue
function exLegend(place,x,z){const q=exS(),g=EXG[place];if(!g||place!==W.place||!exLg||q.leg[place]||!(q.s[place]||[]).includes('p0')||!hasP(g.sp)||Math.hypot(x-exLg.x,z-exLg.z)>exLg.r||Math.random()>.12)return null;return{sp:g.sp,w:g.w,n:g.n}}
/* ---- texte suivi à l'écran ---- */
function exHud(){const q=exS(),m=q.a&&exDef(q.a);if(!m)return'';if(m.pl!==S.place)return`${m.n} : ${PLACES[m.pl].n}`;const r=exRun[m.id];if(!r)return m.n;const n=exGiver(m);
  switch(m.k){
    case'livraison':return r.wait?'Livraison : monte dans un véhicule':`${r.to.n}, ${exClk(r.lim-r.t)}, ${exDir(r.to.x,r.to.z)}`;
    case'course':{const g=r.g[r.i];return g?`Porte ${r.i+1} sur ${r.g.length}${r.wait?'':', '+exClk(r.t)}, ${exDir(g.x,g.z)}`:''}
    case'photo':return'Photographie '+m.t;
    case'sauvetage':return r.st===1?`Cherche dans la zone, ${exDir(r.c.x,r.c.z)}`:`Ramène à ${n.n}, ${exDir(n.x,n.z)}`;
    case'canot':{const d=nearDock(n.x,n.z,1e4);return r.st===1?`Cherche la chaloupe en bateau, ${exDir(r.c.x,r.c.z)}`:`${d.n}, ${exDir(d.ex,d.ez)}`}
    case'dechets':return`Déchets ramassés : ${r.p} sur ${r.tot}`;
    case'peche':return`${F[m.sp].n} : ${r.p} sur ${m.c}`+(m.lu?`, avec : ${L_(m.lu)}`:'')+(r.w.any?'':`. ${r.w.n}, ${exDir(r.w.x,r.w.z)}`);
    case'passager':{const d=W.docks[r.fr];return r.st===1?`Va chercher ${n.n} en bateau : ${d.n}, ${exDir(d.ex,d.ez)}`:`${r.to.n}, ${exDir(r.to.x,r.to.z)}`}
    case'epave':return!(S.own.sonar1||S.own.sonar2)?"Épave : il te faut un sonar":!S.boat?'Épave : pars en bateau':r.sig<14?'Signal très fort, tout près':r.sig<32?'Signal fort':r.sig<75?'Signal faible':`Va dans la zone, ${exDir(r.c.x,r.c.z)}`}
  return m.n}
/* ---- marqueurs : t = rond | zone | but | perso ---- */
function exMarks(){const o=[],q=exS(),p=S.place;if(p!==W.place||!exGrp)return o;const l=q.d[p]||[];
  for(const d of exDisc)if(d.k!=='fosse'&&l.includes(d.id))o.push({x:d.x,z:d.z,c:d.k==='etang'?'#7fd0ff':d.k==='vue'?'#ffffff':'#f0b26a',t:'rond',n:d.n});
  for(const n of exNp)if(n.free)o.push({x:n.x,z:n.z,c:'#ffd23f',t:'perso',n:n.n});
  if((q.s[p]||[]).filter(i=>i[0]==='m').length===2&&!q.tr[p])o.push({x:exG.tr.cx,z:exG.tr.cz,c:'#ff8a5c',t:'zone',r:28,n:'Trésor'});
  if((q.s[p]||[]).includes('p0')&&!q.leg[p])o.push({x:exLg.x,z:exLg.z,c:'#c79aff',t:'zone',r:exLg.r,n:EXG[p].n});
  const m=q.a&&exDef(q.a),r=m&&m.pl===p&&exRun[m.id];if(r){const B=(x,z,n)=>o.push({x,z,c:'#ff4b4b',t:'but',n}),Z=c=>o.push({x:c.x,z:c.z,c:'#ff4b4b',t:'zone',r:c.r,n:m.n}),n=exGiver(m);
    if(m.k==='livraison')B(r.to.x,r.to.z,r.to.n);else if(m.k==='course'&&r.g[r.i])B(r.g[r.i].x,r.g[r.i].z,'Porte '+(r.i+1));else if(m.k==='sauvetage')r.st===1?Z(r.c):B(n.x,n.z,n.n);else if(m.k==='canot'){const d=nearDock(n.x,n.z,1e4);r.st===1?Z(r.c):B(d.ex,d.ez,d.n)}
    else if(m.k==='peche'&&!r.w.any)Z(r.w);else if(m.k==='passager'){const d=r.st===1?W.docks[r.fr]:W.docks[r.to.i];B(d.ex,d.ez,d.n)}else if(m.k==='epave')Z(r.c);else if(m.k==='dechets')for(const t of r.L)if(!t.ok)B(t.x,t.z,'')}
  return o}

/* ---- panneau ---- */
const exB=(s,id,t,go,dis)=>`<button data-act="missions" data-sub="${s}" data-id="${id}"${go?' class="go"':''}${dis?' disabled':''}>${t}</button>`;
const exNeed=m=>m.k==='livraison'&&!VEHICLES.some(v=>S.own[v.id])?'Il te faut un véhicule':m.k==='course'&&!VEHICLES.some(v=>S.own[v.id]&&v.mot)?'Il te faut un véhicule à moteur':(m.k==='passager'||m.k==='canot'||m.k==='epave')&&!BOATS.some(b=>S.own[b.id])?'Il te faut une embarcation':m.k==='epave'&&!(S.own.sonar1||S.own.sonar2)?'Il te faut un sonar':m.k==='peche'&&!hasP(m.sp)?'Permis requis : '+P_OF[m.sp].n:'';
function exWhat(m){const l=m.lu?` avec : ${L_(m.lu)}`:'';return{livraison:"Porte le colis en véhicule avant la fin du chrono.",course:'Passe toutes les portes en véhicule à moteur.',photo:'Photographie '+(m.t||'')+', à pied et sans courir.',sauvetage:'Trouve la personne dans la zone, puis ramène-la.',dechets:`Ramasse ${m.c} déchets sur la grève.`,peche:F[m.sp]?`Attrape ${m.c} poissons : ${F[m.sp].n}${l}.`:'',passager:"Prends ton passager au quai et dépose-le à l'autre bout.",epave:'Quadrille la zone en bateau avec un sonar.',canot:"Trouve la chaloupe en bateau et remorque-la."}[m.k]}
function exCard(m){const q=exS(),on=q.on.includes(m.id),a=q.a===m.id,dn=m.ct?m.ok:q.m[m.id],[c,x]=exPay(m),nd=exNeed(m),re=!m.ct&&dn&&['course','livraison'].includes(m.k),lk=S.lv<PLACES[m.pl].lv&&m.pl!==S.place,g=!m.ct&&EXN[m.pl][m.g][0];
  return`<article class="exc${a?' a':''}${dn&&!on&&!re?' f':''}"><small>${EXKN[m.k]}, ${PLACES[m.pl].n}</small><h4>${m.n}</h4><p>${exWhat(m)}</p>${dn&&!m.ct&&dn.b?`<p><b>Ton record : ${exClk(dn.b)}</b></p>`:''}${nd&&!dn?`<p class="dn">${nd}</p>`:''}<div class="exf"><b>${fmt(c)}, ${nf(x)} XP</b><span class="row">${dn&&!re&&!on?'<em>Réussie</em>':lk?`<em>Niveau ${PLACES[m.pl].lv}</em>`:on?(a?exB('stop',m.id,'Abandonner'):exB('go',m.id,'Suivre',1)+exB('stop',m.id,'Abandonner')):m.ct||dn||exNear2(m)?exB('take',m.id,re?'Refaire':'Accepter',1,!!nd):`<em>Voir ${g}</em>`}</span></div></article>`}
const exNear2=m=>m.pl===S.place&&exTalk&&exTalk.g===m.g;
function exView(){
  const q=exS(),p=S.place,ct=exContracts(),l=q.s[p]||[],dd=q.d[p]||[];let h='';
  if(exMsg)h+=`<p role="status" class="exm">${exMsg}</p>`;
  if(exTalk&&exNp[exTalk.g]){const n=exNp[exTalk.g],L=EXM.filter(m=>m.pl===p&&m.g===n.i),nx=L.find(m=>!q.m[m.id]&&!q.on.includes(m.id)),t=exTalk.t||(nx?nx.d:n.hi+' '+(L.some(m=>q.on.includes(m.id))?"T'as déjà de l'ouvrage, je pense.":"J'ai plus rien pour toi, mais reviens jaser."));
    h+=ppTalk(n.look,n.n,`« ${t} »`)+`<div class="exg">${L.map(exCard).join('')}</div>`}
  const on=exMissions();if(on.length)h+=`<h3 class="sec">En cours</h3><div class="exg">${on.map(exCard).join('')}</div>`;
  h+=`<h3 class="sec">Contrats du jour</h3><div class="exg">${ct.map(exCard).join('')}</div>`;
  /* secrets */
  const ty=[['b','Bouteilles à la mer',6],['l','Leurres de collection',5],['c','Coffres au trésor',3],['h','Huard doré',1],['p','Plaque du légendaire',1],['m','Morceaux de carte',2]];
  h+=`<h3 class="sec">Secrets : ${PLACES[p].n}</h3><div class="exs"><div class="exn"><b>${l.length}</b><span>sur 18 trouvés</span><div class="exbar"><i style="width:${l.length/18*100}%"></i></div><p>${q.set[p]?'Collection complète, bravo.':'Trouve tout pour une grosse prime.'}</p></div><ul>${ty.map(([k,n,c])=>{const f=l.filter(i=>i[0]===k).length;return`<li class="${f===c?'ok':''}"><span>${n}</span><b>${f} sur ${c}</b></li>`}).join('')}</ul></div>`;
  if(l.filter(i=>i[0]==='m').length===2)h+=`<div class="exmap"><b>Carte au trésor</b><p>${q.tr[p]?'Trésor déterré. Il ne reste qu\'un trou.':ppEsc(exG.tr.t)}</p></div>`;
  if(l.includes('p0'))h+=`<div class="exleg"><img src="${fishImg(EXG[p].sp)}" alt="${F[EXG[p].sp].n}" class="${q.leg[p]?'':'unk'}"><div><b>${EXG[p].n}</b><p>${q.leg[p]?`Attrapé ! ${F[EXG[p].sp].n}, ${kg(EXG[p].w)}. Ton nom est sur la plaque.`:`${EXG[p].q} Il se cache à : ${exLg?exLg.n:''}. Il mord rarement, insiste.`}</p></div></div>`;
  const bt2=l.filter(i=>i[0]==='b').map(i=>EXB[p][+i[1]]);if(bt2.length)h+=`<details class="exd"><summary>Relire les bouteilles (${bt2.length})</summary>${bt2.map(t=>`<p>${t}</p>`).join('')}</details>`;
  /* découvertes */
  h+=`<h3 class="sec">Lieux découverts</h3><ul class="exl">${exDisc.map(d=>{const k=dd.includes(d.id);return`<li><div><b>${k?d.n:'Lieu inconnu'}</b>${{etang:'Étang',lieu:'Lieu',vue:'Belvédère',fosse:'Fosse de pêche'}[d.k]}${k&&d.sp?' : '+d.sp.map(s=>S.log[s]?F[s].n:'espèce à découvrir').join(', '):''}</div>${k&&d.k!=='fosse'?exB('tp',d.id,'Y aller'):''}</li>`}).join('')}</ul>`;
  /* toutes les missions */
  h+=`<h3 class="sec">Toutes les missions</h3>${Object.keys(PLACES).filter(k=>PLACES[k].lv<=S.lv||k===p).map(k=>{const L=EXM.filter(m=>m.pl===k),n=L.filter(m=>q.m[m.id]).length;return`<details class="exd"${k===p?' open':''}><summary>${PLACES[k].n} : ${n} sur ${L.length}${q.leg[k]?', légende attrapée':''}</summary><div class="exg">${L.map(exCard).join('')}</div></details>`}).join('')}`;
  return h}
function exAct(sub,id){const q=exS(),m=exDef(id);exMsg='';
  if(sub==='take'){if(!m||q.on.includes(id)||(m.ct?m.ok:S.lv<PLACES[m.pl].lv&&m.pl!==S.place)||exNeed(m))return;if(!m.ct&&!q.m[id]&&!exNear2(m))return;if(q.on.length>=6){exMsg='Tu as déjà six missions. Finis-en une ou abandonnes-en une.';renderPanel(1);return}q.on.push(id);exStart(id);exMsg=m.pl===S.place?`Mission acceptée. ${exWhat(m)}`:`Mission acceptée. Rends-toi à : ${PLACES[m.pl].n}.`;save();renderPanel(1)}
  else if(sub==='go'){if(q.on.includes(id)){exStart(id);save();renderPanel(1)}}
  else if(sub==='stop'){if(!q.on.includes(id))return;if(q.a===id){exStop();q.a=null}delete exRun[id];q.on=q.on.filter(i=>i!==id);save();sfx('ui');renderPanel(1)}
  else if(sub==='tp'){const d=exDisc.find(d=>d.id===id);if(!d||!(q.d[S.place]||[]).includes(id))return;const p=exClose(d.x,d.z,d.r+30,.6);if(!p){exMsg="Pas moyen d'y accéder à pied.";renderPanel(1);return}recall();const k=nearDock(p[0],p[1],1e4);toDock(k.i);pl.x=p[0];pl.z=p[1];pl.y=ground(...p)+1.7;pl.yaw=Math.atan2(-(d.x-p[0]),-(d.z-p[1]));S.hour=(S.hour+.3)%24;closePanel();toast(d.n,1700);save()}}
document.head.insertAdjacentHTML('beforeend',`<style>
.exg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:12px;margin-bottom:14px}
.exc{background:#e4f0ee;border-radius:10px;padding:14px 16px 12px;display:flex;flex-direction:column;gap:5px}.exc.a{background:var(--lake);color:#fff}.exc.a button{color:var(--ink)}.exc.f{background:none;border:1px solid var(--line)}
.exc small{font-size:14px;font-weight:600;opacity:.8}.exc h4{margin:0;font:700 24px/1.05 var(--head)}.exc p{font-size:15px}.exc p:last-of-type{flex:1}.exf{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:6px}.exf>b{font:700 19px/1 var(--head)}.exf em{font-style:normal;font-weight:700}.exf button{padding:6px 14px}
.exm{font-weight:700;background:#fff1c4;color:#3a2c05;border-radius:8px;padding:10px 14px;margin-bottom:14px}
.exs{display:grid;grid-template-columns:minmax(180px,270px) minmax(0,1fr);gap:22px;margin-bottom:12px}.exn{background:#12424b;color:#fff;border-radius:12px;padding:16px 18px}.exn>b{font:800 66px/.9 var(--head)}.exn span{font-weight:600;margin-left:8px}.exbar{height:10px;border-radius:5px;background:#ffffff2e;overflow:hidden;margin:10px 0}.exbar i{display:block;height:100%;background:#ffd23f}
.exs ul,.exl{list-style:none;margin:0;padding:0}.exs li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--line);font-weight:600}.exs li b{font:700 20px/1.2 var(--head)}.exs .ok{color:#0a7050}
.exmap{background:#ecd9a6;color:#3b2a12;border-radius:4px 14px 5px 12px;padding:16px 20px;margin-bottom:12px}.exmap b,.exleg b{font:700 24px/1.1 var(--head)}.exmap p{font-size:17px;margin-top:4px;max-width:40em}
.exleg{display:grid;grid-template-columns:190px minmax(0,1fr);gap:18px;align-items:center;background:linear-gradient(#2a2050,#12424b);color:#fff;border-radius:12px;padding:14px 18px;margin-bottom:12px}.exleg img{width:100%}.exleg .unk{filter:brightness(0) invert(1) opacity(.35)}
.exd{border-bottom:1px solid var(--line);padding:4px 0}.exd summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}.exd>p{padding:6px 0;max-width:44em}
.exl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:0 26px;margin-bottom:14px}.exl li{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:56px;padding:6px 0;border-bottom:1px solid var(--line);font-size:15px}.exl b{display:block;font:700 20px/1.1 var(--head)}.exl button{flex:none}
#exph{position:fixed;z-index:4;left:50%;top:50%;width:min(34vw,420px);height:min(42vh,300px);transform:translate(-50%,-50%);pointer-events:none;color:#fff;display:none}#exph.on{display:block}#exph.ok{color:#8dff9d}#exph i{position:absolute;width:26px;height:26px;border:3px solid currentColor}#exph i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}#exph i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}#exph i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}#exph i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}#exph b{position:absolute;right:10px;bottom:8px;font:700 18px/1 var(--head);text-shadow:0 1px 4px #000}#exph.fl{background:#fffc}
@media(max-width:640px){.exs,.exleg{grid-template-columns:minmax(0,1fr)}.exleg img{max-width:230px}#exph{width:70vw}}
</style>`);
const EX={build:exBuild,tick:exTick,use:exUse,hint:exHint,view:exView,act:exAct,on:exOn,mapMarks:exMarks,hud:exHud,legend:exLegend,leave(){exTalk=null;exMsg=''}};
