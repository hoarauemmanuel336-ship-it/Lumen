/* ════════════════════════════════════════════════════════════════════
   LUMEN · FONCTIONNEMENT COMMUN : LES SAINTS DANS LA LOUPE
   Pages : toutes.
   La loupe de la barre du haut trouve aussi les vies des saints, sur
   toutes les pages (Emmanuel : une seule recherche, celle du haut, et
   aucune sur la page « Saints »). Ses trois formes (la barre commune dans
   fabrication/build-bi.js, la Bible, Mémoriser) appellent ce fichier et
   posent ce qu'il rend à la suite de leurs propres résultats.
   Les noms viennent de /saints/noms.json, lu dans le coffre : une vie
   nouvelle se trouve sans que le site soit reconstruit. Ils se chargent à la
   première ouverture de la loupe ; s'ils manquent (hors ligne), la loupe
   cherche ses versets comme si de rien n'était.
   ════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var L=null,attente=null;
  function plat(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();}
  /* une lettre fautive, manquante, en trop ou échangée avec sa voisine */
  function presque(a,b){
    if(Math.abs(a.length-b.length)>1)return false;
    var i=0;while(i<a.length&&a[i]===b[i])i++;
    if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
    return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  }
  window.lvSaintsCharge=function(suite){
    if(L){return;}
    if(!attente)attente=fetch('/saints/noms.json').then(function(r){return r.ok?r.json():null;}).then(function(j){
      if(j)L=j.map(function(x){return {s:x[0],n:x[1],q:x[2],m:plat(x[1]+' '+(x[3]||'')).split(' ')};});
      attente=null;return !!L;
    }).catch(function(){attente=null;return false;});
    attente.then(function(ok){if(ok&&suite)suite();});
  };
  /* Chaque mot tapé doit commencer un mot du nom, ou le valoir à une lettre
     près quand il en a cinq. « saint » seul ne cherche rien : il les
     donnerait tous. */
  window.lvSaintsCherche=function(q){
    var mots=plat(q).split(' ').filter(function(m){return m&&!/^(sts?|stes?|saints?|saintes?)$/.test(m);});
    if(!L||!mots.length||mots.join('').length<2||/\d/.test(q))return [];
    var juste=[],proche=[];
    L.forEach(function(x){
      if(mots.every(function(m){return x.m.some(function(w){return w.indexOf(m)===0;});}))juste.push(x);
      else if(mots.every(function(m){return x.m.some(function(w){return w.indexOf(m)===0||(m.length>=5&&presque(m,w));});}))proche.push(x);
    });
    return juste.concat(proche).slice(0,8).map(function(x){return {href:'/saints/'+x.s+'.html',nom:x.n,qui:x.q};});
  };
})();
