/* ============ MODULES ============
   Chaque système ajouté (glace, chasse, marché noir, quêtes…) s'inscrit avec MOD({...}). Tous les crochets sont facultatifs. */
const MODS=[],modErr=new Set();
const MOD=o=>{MODS.push(o);return o};
const modTry=(m,k,a)=>{try{return m[k](...a)}catch(e){const q=m.id+'.'+k;if(!modErr.has(q)){modErr.add(q);console.error('module '+q,e)}}};
const modAll=(k,...a)=>{for(const m of MODS)if(m[k])modTry(m,k,a)};            // appelle tout le monde
const modOne=(k,...a)=>{for(const m of MODS)if(m[k]){const r=modTry(m,k,a);if(r)return r}return null}; // le premier qui répond gagne
const modSum=(k,...a)=>{let s=0;for(const m of MODS)if(m[k])s+=+modTry(m,k,a)||0;return s};
const modStat=n=>{const v=modSum('stat',n);return n==='chance'?Math.max(0,Math.min(1,v)):v}; // bonus additif : .1 = +10 % ; chance plafonnée à +100 %
const EV=(t,d={})=>modAll('on',t,d);                                            // évènement du jeu
/* objets 3D de la boutique : OBJ.id = g => { ...ajoute des mesh à g } ; OBJDIR.id = [x,y,z] direction de la caméra */
const OBJ={},OBJDIR={};
/* habits de poisson : OUTF.id = {n:'nom affiché', mul:multiplicateur de prix, ...} */
const OUTF={};
/* points d'interaction : SPOT.add({x,z,r,t:'parler à X' ou ()=>texte,go(){}}). Effacés à chaque changement de carte. */
const SPOT={l:[],add(o){this.l.push(o);return o},del(o){this.l=this.l.filter(q=>q!==o)},clear(){this.l=[]},
  at(){let b=null,bd=1e9;for(const o of this.l){const d=Math.hypot(o.x-pl.x,o.z-pl.z);if(d<(o.r||3.2)&&d<bd&&(!o.ok||o.ok())){bd=d;b=o}}return b}};
/* outil en main : null = la canne. Un module offre tools(){return[{id,n}]} ; il dessine et gère l'outil quand TOOL.cur===id */
const TOOL={cur:null,
  list(){const l=[];for(const m of MODS)if(m.tools)for(const t of modTry(m,'tools',[])||[])l.push({...t,m});return l},
  get(){return this.cur&&this.list().find(t=>t.id===this.cur)||null},
  set(id){if(id===this.cur)return;if(id&&FS.st!=='idle'){toast('Ramène ta ligne avant de changer.',1600);return}const o=this.cur;this.cur=id;modAll('toolChange',id,o);toast(id?(this.get()||{}).n||'':'Canne à pêche',1100);sfx('click')},
  next(){const l=[null,...this.list().map(t=>t.id)],i=l.indexOf(this.cur);if(l.length<2){toast("Tu n'as que ta canne pour le moment.",1600);return}this.set(l[(i+1)%l.length])}};
/* fournitures qui se comptent (balles, propane…) : EXTRAS avec q = nombre par achat. Gardées dans S.sup */
const sup=id=>S.sup&&S.sup[id]||0,useSup=(id,n=1)=>{if(sup(id)<n)return false;S.sup[id]-=n;if(!S.sup[id])delete S.sup[id];save();return true},addSup=(id,n)=>{S.sup=S.sup||{};S.sup[id]=Math.min(9999,sup(id)+n);save()};
/* annonce au salon : ligne dans le chat chez moi et chez les amis. Texte sans mon nom : « a gagné 500 $ à la roulette » */
let anSeq=0,anLast=null;
const annonce=t=>{anSeq=(anSeq+1)%1e6;anLast=[anSeq,String(t).slice(0,110)];CHAT.sys('Toi : '+t)};
