/* ============ AJUSTEMENTS D'UN ADMIN ============
   Même code dans le serveur (sur la sauvegarde) et dans le jeu (sur la partie en cours), pour que les deux arrivent au même résultat.
   Opération : {k:'argent',n}, {k:'chance',n} ou {k:'objet',id,t,n}. n est toujours un écart, jamais un total.
   t : c = canne (se compte), u = objet unique, l = leurre, s = fourniture, a = apparence. */
const AJUSTE=(()=>{
  const MAX=1e9,CHANCE_MAX=100,BASE={rod:'r0',reel:'m0',line:'l0'},FIXES=['r0','m0','l0','p0','ver'],ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const plafond=t=>t==='c'?9:t==='l'||t==='s'?9999:1;
  function combien(d,o){return o.t==='a'?(Array.isArray(ob(d.sk).own)&&d.sk.own.includes(o.id)?1:0):+ob(o.t==='l'?d.qty:o.t==='s'?d.sup:d.own)[o.id]||0}
  // applique une opération et renvoie l'écart réel, une fois les bornes respectées
  function faire(d,o){
    if(o.k==='argent'){const a=+d.money||0;d.money=Math.round(Math.max(0,Math.min(Math.max(MAX,a),a+o.n)));return d.money-a}
    if(o.k==='chance'){const b=d.bonus=ob(d.bonus),a=Math.round(+b.chance||0),v=Math.round(Math.max(0,Math.min(CHANCE_MAX,a+o.n)));if(v)b.chance=v;else delete b.chance;return v-a}
    const {id,t}=o,a=combien(d,o),min=FIXES.includes(id)?a&&1:0,v=Math.max(min,Math.min(Math.max(a,plafond(t)),a+o.n));if(v===a||id==='ver')return 0;
    if(t==='a'){const q=d.sk=ob(d.sk);q.own=Array.isArray(q.own)?q.own.filter(i=>i!==id):[];q.eq=ob(q.eq);q.n=ob(q.n);if(v)q.own.push(id);else for(const k in q.eq)if(q.eq[k]===id)delete q.eq[k];return v-a}
    const k=t==='l'?'qty':t==='s'?'sup':'own',m=d[k]=ob(d[k]);if(v)m[id]=v;else delete m[id];
    if(!v){ // plus rien : on ne laisse pas l'objet équipé
      for(const s in BASE)if(d[s]===id)d[s]=BASE[s];
      if(t==='l'){if(d.lure===id)d.lure='ver';if(Array.isArray(d.fav))d.fav=d.fav.filter(i=>i!==id)}
      for(const s of['last','lastVeh','boat','riding'])if(d[s]===id)d[s]=null}
    return v-a}
  // opérations faites entre deux révisions, ou null si autre chose a changé la partie entre-temps
  function suite(adj,de,a){const l=(Array.isArray(adj)?adj:[]).filter(q=>q.r>de&&q.r<=a);return a>de&&l.length===a-de?l.flatMap(q=>q.ops):null}
  return{faire,suite,combien,plafond,FIXES,MAX,CHANCE_MAX};
})();
if(typeof module!=='undefined')module.exports=AJUSTE;
