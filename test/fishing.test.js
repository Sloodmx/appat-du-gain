const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = fs.readFileSync(path.resolve(__dirname, '../src/e_game.js'), 'utf8');

test('un poisson ferré part au large, plus il est gros plus il s’éloigne (jamais à 7 m)', () => {
  const m = /function hookDist\(k\)\{[^}]+\}/.exec(src);
  assert.ok(m, 'hookDist doit exister dans e_game.js');
  const sandbox = { clamp: (v, a, b) => v < a ? a : v > b ? b : v, gear: () => ({ line: { len: 120 } }) };
  vm.createContext(sandbox);
  vm.runInContext(m[0], sandbox);
  const dSmall = sandbox.hookDist({ w: .2, cm: 25 });
  const dBig = sandbox.hookDist({ w: 12, cm: 85 });
  const dHuge = sandbox.hookDist({ w: 120, cm: 190 });
  assert.ok(dSmall >= 13 && dSmall > 7, 'distance minimale au moins 13 m');
  assert.ok(dBig > dSmall, 'un poisson plus gros part plus loin');
  assert.ok(dHuge >= dBig, 'distance croissante avec la taille');
  assert.ok(dHuge <= 90, 'distance plafonnée par la ligne de 120 m');
  assert.match(src, /hookEscape\(FS\.fish\)/, 'le ferrage déplace bien le poisson');
  assert.match(src, /height\(x,z\)<-.5/, 'la fuite cherche de l’eau libre');
});

test('la chance de pêche est plafonnée dans modStat', () => {
  const s = fs.readFileSync(path.resolve(__dirname, '../src/a2_mods.js'), 'utf8');
  assert.match(s, /modStat=n=>\{const v=modSum\('stat',n\);return n==='chance'\?Math\.max\(0,Math\.min\(1,v\)\):v\}/);
});

test('nouvelles sensations de pêche : frein, twitch, plein fer, pression locale et aide', () => {
  const eg = fs.readFileSync(path.resolve(__dirname, '../src/e_game.js'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const au = fs.readFileSync(path.resolve(__dirname, '../src/i_audio.js'), 'utf8');
  assert.match(eg, /function brake\(delta\)/);
  assert.match(eg, /function twitch\(\)/);
  assert.match(eg, /BracketLeft':brake\(-1\)/);
  assert.match(eg, /KeyN':twitch\(\)/);
  assert.match(eg, /perfect=FS\.pt>FS\.pm\*\.55/);
  assert.match(eg, /pressFactor/);
  assert.match(eg, /S\.opt\.assist/);
  assert.match(ui, /frein:\.78,assist:0/);
  assert.match(ui, /Fenêtre de ferrage plus longue/);
  assert.match(html, /id="fbrake"/);
  assert.match(html, /id="tanim"/);
  assert.match(au, /hookStrong\(\)/);
  assert.match(au, /function auTensionCue/);
});

test('sonde du leurre : profondeur, distance au fond et frottement', () => {
  const m = /function lureDepth\([^)]*\)\{[^\n]+\}/.exec(src);
  assert.ok(m, 'lureDepth doit exister dans e_game.js');
  const box = { Math };
  vm.createContext(box);
  vm.runInContext(m[0], box);
  const ld = box.lureDepth;
  const mid = ld(8, -4, 'leurre', 'water', 0.5, false);
  assert.equal(mid.depth, 4);
  assert.equal(mid.gap, 4);
  assert.equal(mid.state, 'mid');
  assert.equal(mid.scrape, false);

  const rest = ld(8, -7.94, 'fond', 'water', 0, false);
  assert.ok(Math.abs(rest.gap - 0.06) < 1e-9);
  assert.equal(rest.state, 'bottom');
  assert.equal(rest.scrape, false);

  const scrape = ld(8, -7.94, 'fond', 'water', 0.5, true);
  assert.equal(scrape.state, 'scrape');
  assert.equal(scrape.scrape, true);

  const surf = ld(8, 0, 'surface', 'water', 0.5, false);
  assert.equal(surf.depth, 0);
  assert.equal(surf.state, 'surface');

  const fight = ld(8, -7.94, 'fond', 'fight', 0.5, true);
  assert.equal(fight.state, 'fight');
  assert.equal(fight.scrape, false);

  assert.match(src, /function lureInfo\(\)/);
  assert.match(src, /scrapeTick\(li\)/);
  assert.match(src, /li\.scrape\?1\.1:1/);
  assert.match(src, /lw\?lestRun\(l\.run,lw\):l\.run/);
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const au = fs.readFileSync(path.resolve(__dirname, '../src/i_audio.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  assert.match(ui, /sonde:1/);
  assert.match(ui, /Profil du leurre à l’écran/);
  assert.match(html, /id="profil"/);
  assert.match(html, /id="profc"/);
  assert.match(html, /id="pfbottom"/);
  assert.match(html, /#profil\{/);
  assert.match(au, /rub\(\)/);
  assert.match(gl, /scrapeTick\(li\)/);
  assert.match(src, /profileTick\(\)/);
});

test('plombs achetables : profondeur et vitesse de descente', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const srv = fs.readFileSync(path.resolve(__dirname, '../server/server.js'), 'utf8');
  assert.match(html, /id:"plomb1",n:"Plomb fendu 30 g".*lest:\{run:1\.5,sink:\.25\}/);
  assert.match(html, /id:"plomb5",n:"Lest abyssal 250 g".*lest:\{run:30,sink:1\.4\}/);
  assert.equal((html.match(/g:"lest"/g) || []).length, 5);
  const run = /function lestRun\([^)]*\)\{[^\n]+\}/.exec(src);
  const sink = /function lestSink\([^)]*\)\{[^\n]+\}/.exec(src);
  assert.ok(run && sink, 'lestRun et lestSink doivent exister');
  const box = {};
  vm.createContext(box);
  vm.runInContext(run[0] + '\n' + sink[0], box);
  assert.equal(box.lestRun(2.5, { lest: { run: 8 } }), 10.5);
  assert.equal(box.lestRun(2.5, null), 2.5);
  assert.ok(Math.abs(box.lestSink(1.3, { lest: { sink: .7 } }) - 2.21) < 1e-9);
  assert.equal(box.lestSink(1.3, null), 1.3);
  assert.match(ui, /plombOf=id=>/);
  assert.match(ui, /activePlomb=\(\)=>/);
  assert.match(ui, /\['lest','Plombs et lest'\]/);
  assert.match(ui, /eqplomb/);
  assert.match(ui, /plomb:null/);
  assert.match(ui, /s\.plomb=pl\.id/);
  assert.match(gl, /lestSink\(1,lw\)/);
  assert.match(src, /lestSink\(1,lw\)/);
  assert.match(srv, /s\.plomb != null/);
});

test('sacs de canne, épuisettes et nasses', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const ks = fs.readFileSync(path.resolve(__dirname, '../src/k_stands.js'), 'utf8');
  const bt = fs.readFileSync(path.resolve(__dirname, '../src/t_bateau.js'), 'utf8');
  const md = fs.readFileSync(path.resolve(__dirname, '../src/c_models.js'), 'utf8');
  const srv = fs.readFileSync(path.resolve(__dirname, '../server/server.js'), 'utf8');

  // 5 sacs de canne, 4 épuisettes dont l'ancienne, 3 nasses
  assert.equal((html.match(/g:"sac"/g) || []).length, 5);
  assert.equal((html.match(/g:"net"/g) || []).length, 7);
  assert.match(html, /id:"sac1",n:"Sac à cannes de toile".*rodCap:3/);
  assert.match(html, /id:"sac5",n:"Étui de tournoi".*rodCap:10/);
  assert.match(html, /id:"filet",n:"Épuisette".*net:\{reach:6\.2,ease:\.42\}/);
  assert.match(html, /id:"filet4",n:"Filet de débarquement".*net:\{reach:11,ease:\.8\}/);
  assert.match(html, /id:"nasse3",n:"Nasse professionnelle".*keep:280/);

  // état, sauvegarde et helpers
  assert.match(ui, /sacOf=id=>/);
  assert.match(ui, /const rodCap=\(\)=>/);
  assert.match(ui, /const rodsOut=\(\)=>1\+ST\.list\.length/);
  assert.match(ui, /const bestNet=\(\)=>/);
  assert.match(ui, /const netStat=\(\)=>/);
  assert.match(ui, /s\.sac=sg\.id/);
  assert.match(ui, /sac:null/);
  assert.match(ui, /eqsac\(id\)/);
  assert.match(ui, /\['sac','Sacs de canne'\]/);
  assert.match(ui, /\['net','Filets et nasses'\]/);
  assert.match(ui, /EXTRAS\.reduce\(\(a,e\)=>a\+\(S\.own\[e\.id\]&&e\.keep\|\|0\),0\)/);

  // capacité des cannes : supports et bateau
  assert.match(ks, /rodsOut\(\)>=rodCap\(\)/);
  assert.match(bt, /rodsOut\(\)>=rodCap\(\)/);
  assert.match(ks, /S\.rod,S\.reel,S\.line,S\.plomb/);
  assert.match(ks, /line:S\.line,plomb:S\.plomb/);
  assert.match(bt, /line:S\.line,plomb:S\.plomb/);
  // le lest est aussi pris en compte à la traîne
  assert.match(bt, /lestRun\(l\.run/);
  assert.match(bt, /lestSink\(1,lw\)/);
  assert.match(bt, /lp=plombOf\(o\.plomb\)/);

  // épuisettes utilisées au combat et sous la glace
  assert.match(src, /const ns=netStat\(\),gaf=S\.own\.gaffe/);
  assert.match(src, /k\.st<\(gaf\?\.5:ns\.ease\)/);
  assert.match(gl, /k\.st<netStat\(\)\.ease\*\.9/);

  // modèles de vignettes et validation serveur
  assert.match(md, /mdSacShape/);
  assert.match(md, /mdKeepShape/);
  assert.match(md, /sac5\(g\)/);
  assert.match(md, /nasse3\(g\)/);
  assert.match(srv, /s\.sac != null/);
});

test('boîtes de pêche : capacité de leurres et gestion coffre/boîte, force du poisson', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const md = fs.readFileSync(path.resolve(__dirname, '../src/c_models.js'), 'utf8');
  const srv = fs.readFileSync(path.resolve(__dirname, '../server/server.js'), 'utf8');

  // 5 boîtes, de 10 à 88 types de leurres
  assert.equal((html.match(/g:"boite"/g) || []).length, 5);
  assert.match(html, /id:"boite1",n:"Boîte de pêche en métal".*tackleCap:10/);
  assert.match(html, /id:"boite5",n:"Étagère à leurres".*tackleCap:88/);

  // état et nettoyage de sauvegarde
  assert.match(ui, /boite:null,carry:\[\]/);
  assert.match(ui, /const boiteOf=id=>/);
  assert.match(ui, /const tackleCap=\(\)=>/);
  assert.match(ui, /const isCarried=id=>/);
  assert.match(ui, /const carriedLures=\(\)=>/);
  assert.match(ui, /s\.boite=bx\.id/);
  assert.match(ui, /s\.carry=c\}/);
  assert.match(ui, /eqboite\(id\)/);
  assert.match(ui, /carry\(id\)\{const l=L\[id\]/);
  assert.match(ui, /const hotLures=\(\)=>\{const o=carriedLures\(\)/);
  assert.match(ui, /Boîte : <b>/);
  assert.match(ui, /Au coffre/);
  assert.match(ui, /\['boite','Boîtes de pêche'\]/);
  assert.match(ui, /S\.carry=S\.carry\.filter/);
  assert.match(ui, /S\.boite===id&&S\.carry\.length>6/);
  assert.match(ui, /maillon faible/);

  // sélection de leurre bloquée hors boîte
  assert.match(src, /Ce leurre est au coffre\. Ouvre Équipement/);
  assert.match(src, /S\.lure=id;FS\.st='idle';hotbar\(\)/);

  // force du poisson dans le HUD et pendant le combat
  assert.match(html, /id="fpull"/);
  assert.match(html, /#fight\.pull #fpull/);
  assert.match(src, /pull:0,bite:null,tw:0,twT:0,rubT:0,toothT:0,toothMax:10,toothWarn:0,netReady:0,netT:0\}/);
  assert.match(src, /FS\.pull=pull/);
  assert.match(src, /classList\.toggle\('pull'/);
  assert.match(src, /fpull/);
  assert.match(gl, /FS\.pull=pull/);

  // modèles et validation serveur
  assert.match(md, /mdTackleShape/);
  assert.match(md, /boite5\(g\)/);
  assert.match(srv, /s\.boite != null/);
  assert.match(srv, /s\.carry !== undefined/);
  assert.match(srv, /s\.carry\.every/);
});

test('inventaire Montage et distances cohérentes (leurre, ligne, fond)', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');

  // onglet Montage par défaut avec tous les emplacements
  assert.match(ui, /let sacT='montage'/);
  assert.match(ui, /\['montage','Montage',1\]/);
  assert.match(ui, /Montage actuel/);
  assert.match(ui, /Choisir une canne/);
  assert.match(ui, /Choisir un moulinet/);
  assert.match(ui, /Choisir une ligne/);
  assert.match(ui, /Choisir un leurre/);
  assert.match(ui, /Gérer la boîte et le coffre/);

  // distance horizontale distincte de la profondeur et de la longueur de ligne
  assert.match(html, /id="pfdist"/);
  assert.match(html, /Distance horizontale entre toi et le leurre/);
  assert.match(src, /pfSet\('pfdist',f1\(Math\.hypot\(FS\.x-pl\.x,FS\.z-pl\.z\)\)/);
  assert.match(src, /const lineOut=\(\)=>Math\.hypot\(FS\.x-pl\.x,FS\.z-pl\.z,Math\.max\(0,-FS\.y\)\)/);
  assert.match(src, /lineOut\(\)>g\.line\.len/);
  assert.match(src, /' m · ligne '\+nf\(lineOut\(\),0\)/);
  assert.match(src, /à '\+nf\(d,0\)\+' m de toi/);
  assert.match(gl, /-FS\.y>g\.line\.len/);
  // le lancer part de la position du joueur, pas du décalage de caméra
  assert.match(src, /px=pl\.x,pz=pl\.z,dx=-Math\.sin\(pl\.yaw\)/);
  assert.match(src, /FS\.tx=px\+dx\*d/);
  assert.match(src, /FS\.tz=pz\+dz\*d/);
  assert.match(ui, /Choisir son montage/);
  assert.match(html, /id="powd"/);
  assert.match(src, /const castDist=\(pw=FS\.pw,g=gear\(\)\)=>/);
  assert.match(src, /d=castDist\(FS\.pw,g\)/);
  assert.match(src, /\$\('powd'\)\.textContent='Lancer : '/);
});

test('bas de ligne et hameçons : visibilité, résistance, dents et taille des prises', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const ks = fs.readFileSync(path.resolve(__dirname, '../src/k_stands.js'), 'utf8');
  const bt = fs.readFileSync(path.resolve(__dirname, '../src/t_bateau.js'), 'utf8');
  const md = fs.readFileSync(path.resolve(__dirname, '../src/c_models.js'), 'utf8');
  const srv = fs.readFileSync(path.resolve(__dirname, '../server/server.js'), 'utf8');

  assert.equal((html.match(/g:"leader"/g) || []).length, 5);
  assert.equal((html.match(/g:"hamecon"/g) || []).length, 5);
  assert.match(html, /id:"bas_fluo4".*kind:'fluoro',vis:1\.1/);
  assert.match(html, /id:"bas_acier15".*kind:'acier',vis:\.96/);
  assert.match(html, /id:"h_s20".*maxW:1\.2,size:-\.55/);
  assert.match(html, /id:"h_cercle".*circle:1/);

  assert.match(ui, /leader:null,hamecon:null/);
  assert.match(ui, /const activeLeader=\(\)=>/);
  assert.match(ui, /const activeHook=\(\)=>/);
  assert.match(ui, /const rigVis=\(\)=>/);
  assert.match(ui, /const weakLink=\(\)=>/);
  assert.match(ui, /s\.leader=ld\.id/);
  assert.match(ui, /s\.hamecon=hk\.id/);
  assert.match(ui, /eqleader\(id\)/);
  assert.match(ui, /eqhamecon\(id\)/);
  assert.match(ui, /Bas de ligne : <b>/);
  assert.match(ui, /Hameçons : <b>/);

  // maxLoad tient compte du bas de ligne le plus faible
  assert.match(src, /ld\?ld\.leader\.kg:Infinity/);
  assert.match(src, /w\*=hookMatch\(f,activeHook\(\)\?\.hook\)/);
  assert.match(src, /hk=activeHook\(\)\?\.hook,s=gear\(\)\.lure\.s\+\(hk\?\.size\|\|0\)/);
  assert.match(src, /wx\*rigVis\(\)/);
  assert.match(gl, /wx\*rigVis\(\)/);
  assert.match(ks, /S\.leader,S\.hamecon/);
  assert.match(bt, /leader:S\.leader,hamecon:S\.hamecon/);

  // les dents coupent seulement sans acier/titane, avec avertissement avant
  assert.match(src, /const toothyFish=/);
  assert.match(src, /function toothyTick\(k,dt\)/);
  assert.match(src, /kind==='acier'/);
  assert.match(src, /FS\.toothMax=rnd\(7,13\)/);
  assert.match(src, /Le poisson a coupé le bas de ligne/);
  assert.match(gl, /toothyTick\(k,dt\)/);

  // cercle : meilleur XP au relâchement
  assert.match(ui, /const releaseXpMult=\(\)=>/);
  assert.match(src, /xp\*releaseXpMult\(\)/);

  // modèles et validation serveur
  assert.match(md, /mdLeaderShape/);
  assert.match(md, /h_cercle\(g\)/);
  assert.match(srv, /s\.leader != null/);
  assert.match(srv, /s\.hamecon != null/);

  // hookMatch : filtres de taille doux et sans hameçon = neutre
  const hm = /function hookMatch\(f,h\)\{[^\n]+\}/.exec(src);
  assert.ok(hm, 'hookMatch doit exister');
  const box = {};
  vm.createContext(box);
  vm.runInContext(hm[0], box);
  const fish = { w: [0.2, 1] };
  assert.equal(box.hookMatch(fish, null), 1);
  assert.equal(box.hookMatch(fish, { maxW: 1.2 }), 1);
  assert.equal(box.hookMatch(fish, { maxW: .3 }), .25);
  assert.equal(box.hookMatch(fish, { minW: 3 }), .25);

  // une dent couperait sans acier, jamais avec acier
  const tf = /const toothyFish=[^\n]+;/.exec(src);
  const tt = /function toothyTick\(k,dt\)\{[\s\S]*?\n\}/.exec(src);
  const fightBox = {
    FS: { toothT: 0, toothMax: 7, toothWarn: 0 },
    activeLeader: () => null,
    clamp: (v, a, b) => v < a ? a : v > b ? b : v,
    sfx: () => {}, toast: () => {},
  };
  let cutCount = 0;
  fightBox.breakLine = () => { cutCount++;
  };
  vm.createContext(fightBox);
  vm.runInContext(tf[0] + '\n' + tt[0], fightBox);
  const pike = { f: { sh: 'pike', id: 'brochet' }, w: 10, mode: 'run' };
  let cut = false;
  for (let i = 0; i < 30 && !cut; i++) cut = fightBox.toothyTick(pike, .5);
  assert.equal(cut, true, 'un brochet finit par couper sans bas de ligne en acier');
  assert.equal(cutCount, 1);
  fightBox.activeLeader = () => ({ leader: { kind: 'acier' } });
  assert.equal(fightBox.toothyTick(pike, 30), false, 'acier immunise contre les dents');
  assert.equal(cutCount, 1);
});

test('types de cannes, matériaux de ligne, techniques et prévisions de morsure', () => {
  const ui = fs.readFileSync(path.resolve(__dirname, '../src/d_ui.js'), 'utf8');
  const eg = fs.readFileSync(path.resolve(__dirname, '../src/e_game.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const bt = fs.readFileSync(path.resolve(__dirname, '../src/t_bateau.js'), 'utf8');
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');

  assert.match(ui, /const ROD_TYPE=/);
  assert.match(ui, /const rodType=r=>/);
  assert.match(ui, /float:'Flotteur \/ Match'/);
  assert.match(ui, /feeder:'Feeder \/ Fond'/);
  assert.match(ui, /trolling:'Traîne \/ Mer'/);
  assert.match(ui, /rodLabel\(o\)/);
  assert.match(ui, /function lineMat\(l\)/);

  // float et feeder agissent sur la pêche correspondante
  assert.match(eg, /rodType\(gear\(\)\.rod\)==='float'\?1\.12:1/);
  assert.match(eg, /l\.m==='fond'&&rodType\(g\.rod\)==='feeder'\)a\*=1\.15/);
  assert.match(bt, /rodType\(byId\(RODS,o\.rod\)\)==='trolling'\?1\.15:1/);

  // élasticité de la ligne et distance de lancer
  assert.match(eg, /lineMat\(g\.line\)\.cast/);
  assert.match(eg, /dif\(\)\.strain\*lineMat\(g\.line\)\.strain/);
  assert.match(eg, /dif\(\)\.tear\*\(act&&FS\.heave>\.35\?1\.6:1\)\*lineMat\(g\.line\)\.tear/);
  assert.match(gl, /dif\(\)\.strain\*lineMat\(g\.line\)\.strain/);

  // stop & go réellement utile, technique affichée et prévisions
  assert.match(eg, /!mv&&FS\.flip<2\.4\)a=Math\.max\(a,1\.12\)/);
  assert.match(eg, /function retrieveTech\(\)/);
  assert.match(eg, /Stop & go · pause/);
  assert.match(eg, /Lift & drop · pause/);
  assert.match(html, /id="pftech"/);
  assert.match(eg, /pfSet\('pftech',retrieveTech\(\)\)/);
  assert.match(ui, /function vForecast\(\)/);
  assert.match(ui, /Prévisions de morsure/);
  assert.match(ui, /\$\{vForecast\(\)\}/);

  const lm = /function lineMat\(l\)\{[\s\S]*?\n\}/.exec(ui);
  assert.ok(lm, 'lineMat doit exister');
  const cd = /const castDist=[^\n]+;/.exec(eg);
  const box = {
    S: { boat: null }, G: { ride: null },
    FS: { pw: 1 },
    gear: () => ({ rod: { cast: 50 }, lure: { m: 'leurre' }, line: { n: 'Monofilament 3 kg' } }),
  };
  vm.createContext(box);
  vm.runInContext(lm[0] + '\n' + cd[0] + '\nthis.castDist=castDist;', box);
  assert.equal(box.castDist(), 50, 'mono garde la distance de base');
  box.gear = () => ({ rod: { cast: 50 }, lure: { m: 'leurre' }, line: { n: 'Tresse 17 kg' } });
  assert.ok(Math.abs(box.castDist() - 52) < 1e-9, 'la tresse lance plus loin');

  const matBox = {};
  vm.createContext(matBox);
  vm.runInContext(lm[0], matBox);
  const mono = matBox.lineMat({ n: 'Monofilament 3 kg' });
  const braid = matBox.lineMat({ n: 'Tresse 17 kg' });
  const fluoro = matBox.lineMat({ n: 'Fluorocarbone 9 kg' });
  assert.ok(mono.strain < 1 && mono.tear < 1, 'le mono absorbe les chocs');
  assert.ok(braid.strain > 1 && braid.cast > 1, 'la tresse exige un frein précis');
  assert.equal(fluoro.id, 'fluoro');

  const rt = /const rodType=r=>[^\n]+;/.exec(ui), rtd = /const ROD_TYPE=[^;]+;/.exec(ui);
  vm.runInContext(rtd[0] + '\n' + rt[0] + '\nthis.rodType=rodType;', matBox);
  assert.equal(matBox.rodType({ id: 'r16' }), 'float');
  assert.equal(matBox.rodType({ id: 'r22' }), 'trolling');
  assert.equal(matBox.rodType({ id: 'r8' }), 'mouche');
  assert.equal(matBox.rodType({ id: 'r1' }), 'spinning');
  assert.equal(matBox.rodType({ id: 'rg1', ice: 1 }), 'glace');

  // prévisions : 12 barres et aucune fuite d'état après le calcul
  const vf = /function vForecast\(\)\{[\s\S]*?\n\}/.exec(ui);
  const fb = {
    S: { hour: 6.5 }, FS: { st: 'idle', y: 0, need: null },
    odds: () => ({ sum: 1 }), hhmm: h => h.toFixed(1) + ' h',
  };
  vm.createContext(fb);
  vm.runInContext(vf[0], fb);
  const out = fb.vForecast();
  assert.match(out, /Prévisions de morsure/);
  assert.equal((out.match(/<div class="fb[ "]/g) || []).length, 12);
  assert.equal(fb.S.hour, 6.5);
  assert.equal(fb.FS.y, 0);
  assert.equal(fb.FS.need, null);
});

test('épuisette active : le poisson ne sort que sur action du joueur, setups de traîne conservés', () => {
  const eg = fs.readFileSync(path.resolve(__dirname, '../src/e_game.js'), 'utf8');
  const gl = fs.readFileSync(path.resolve(__dirname, '../src/r_glace.js'), 'utf8');
  const bt = fs.readFileSync(path.resolve(__dirname, '../src/t_bateau.js'), 'utf8');
  const html = fs.readFileSync(path.resolve(__dirname, '../src/index.head.html'), 'utf8');

  assert.match(eg, /function netReach\(k\)/);
  assert.match(eg, /function tryNet\(\)/);
  assert.match(eg, /FS\.netReady=1;FS\.netT=2\.4\+ns\.ease\*2/);
  assert.match(eg, /if\(FS\.netReady\)\{tryNet\(\);return\}/);
  assert.match(eg, /FS\.netReady=0;FS\.netT=0;landFish\(\);return true/);
  assert.match(eg, /k\.w<2\)landFish\(\)/);
  assert.match(eg, /classList\.toggle\('netready'/);
  assert.match(gl, /FS\.netReady=1;FS\.netT=2\.4\+netStat\(\)\.ease\*2/);
  assert.match(html, /#fight\.netready/);
  assert.match(bt, /lp=plombOf\(o\.plomb\)/);

  const fn = /function tryNet\(\)\{[\s\S]*?\n\}/.exec(eg);
  assert.ok(fn, 'tryNet doit exister');
  const calls = { land: 0, toast: 0 };
  const box = {
    FS: { netReady: 1, netT: 2, hole: null, fish: { w: 8 }, x: 1, y: -.5, z: 0 },
    pl: { x: 0, z: 0 },
    landFish() { calls.land++; },
    toast() { calls.toast++; },
    netReach: () => 6.2,
    boat: () => null,
  };
  vm.createContext(box);
  vm.runInContext(fn[0], box);
  assert.equal(box.tryNet(), true);
  assert.equal(calls.land, 1);
  assert.equal(box.FS.netReady, 0);

  // trop loin : pas de sortie automatique, le poisson reste en combat
  box.FS.netReady = 1; box.FS.x = 100;
  assert.equal(box.tryNet(), false);
  assert.equal(calls.land, 1);
  assert.equal(box.FS.netReady, 1);

  // pêche sur glace : actionner l'épuisette lance la sortie par le trou
  box.FS.netReady = 1; box.FS.hole = { x: 0, z: 0 }; box.FS.fish.len = 1;
  assert.equal(box.tryNet(), true);
  assert.equal(box.FS.fish.up, 0);
  box.FS.fish.len = 4; box.FS.netReady = 1;
  assert.equal(box.tryNet(), false, 'trop profond pour la sortie');
});
