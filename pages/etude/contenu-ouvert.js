  /* ── LE CONTENU OUVERT ── */
  let OUVERT=null;   // {id, genre, fichier, lettre, titre, code, f}
  const horsParcours=()=>!!(OUVERT&&OUVERT.genre!=='parcours');
  /* « #t/fichier » : le choix des cours d'un thème */
  function themeDuLien(){
    const m=/^#t\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return (typeof THEMES_COURS==='object'&&THEMES_COURS[n])?n:'';}catch(_){return '';}
  }
  /* « #v » : le parcours sur l'onglet des vues d'ensemble ; « #vt/NN » : la
     page des vues du thème NN ; « #d/fichier » : un diagramme ; « #vi/fichier » :
     une vidéo ; « #au/fichier » : un audio */
  const vuesDuLien=()=>location.hash==='#v';
  function diagrammeDuLien(){
    const m=/^#d\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  /* « #au/fichier » : l'audio d'une vue, seul (voir LES AUDIOS) */
  function audioDuLien(){
    const m=/^#au\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(n)?n:'';}catch(_){return '';}
  }
  function videoDuLien(){
    const m=/^#vi\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  /* « #c/fichier », ou « #c/fichier/ancre » : un cours, à un endroit précis
     (l'adresse que prend un lien du cours ouvert dans un nouvel onglet) */
  function fichierDuLien(){
    const m=/^#c\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]).split('/')[0];return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  function ancreDuLien(){
    const m=/^#c\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const a=decodeURIComponent(m[1]).split('/')[1]||'';return /^[A-Za-z0-9_-]{1,80}$/.test(a)?a:'';}catch(_){return '';}
  }
  /* les vraies adresses données au cadre, pour ses liens ouverts dans un
     nouvel onglet (commun/cadre.js) */
  function liensDe(o){
    const base=location.origin+location.pathname;
    return {cours:base+'#c/',sujet:base+'#s/',ici:o.genre==='cours'?base+'#c/'+encodeURIComponent(o.fichier):o.genre==='diagramme'?base+'#d/'+encodeURIComponent(o.fichier):o.genre==='video'?base+'#vi/'+encodeURIComponent(o.fichier):o.genre==='audio'?base+'#au/'+encodeURIComponent(o.fichier):base,ancres:o.genre==='cours'};
  }
  /* Un coffre qui ne répond pas ne laisse pas tourner le cercle sans fin :
     au bout de vingt-cinq secondes, le contenu dit qu'il n'a pas pu être
     ouvert. */
  async function chargeUneFois(adresse){
    const arret=new AbortController(), minuteur=setTimeout(()=>arret.abort(),25000);
    try{
      const r=await fetch(adresse,{credentials:'same-origin',cache:'no-cache',signal:arret.signal});
      if(!r.ok){const e=new Error('code '+r.status);e.code=r.status;throw e;}
      return await r.text();
    }finally{clearTimeout(minuteur);}
  }
  /* Une demande qui échoue (le rechargement de la page peut en couper une
     au vol) est refaite une fois, une seconde plus tard, avant de dire que
     le contenu n'a pas pu être ouvert. */
  async function charge(adresse){
    try{ return await chargeUneFois(adresse); }
    catch(e){ if(e&&e.code===404)throw e; await new Promise(r=>setTimeout(r,1000)); return chargeUneFois(adresse); }
  }
  /* ── UN COURS S'OUVRE VITE ──
     Un cours est un gros fichier (plusieurs mégaoctets). Deux choses
     l'allègent, sans rien changer à ce qu'on voit :
     · ses polices : chaque cours embarque les mêmes fichiers de polices ;
       ceux que le site garde à l'identique (racine/polices-cours, nommés
       d'après leur empreinte) sont remplacés par leur adresse, que le
       navigateur ne télécharge qu'une fois. Une police inconnue reste dans
       le cours.
     · l'appareil garde le cours ainsi allégé, sous l'empreinte que lui
       donne son sommaire (parcours/cours-sommaire.json) : tant que le cours
       n'a pas été refait, il s'ouvre sans rien télécharger ; refait, son
       empreinte change et il est repris au coffre. L'appareil garde les
       quarante derniers cours ouverts (un morceau pèse peu). */
  const CACHE_COURS='lv-cours', GARDES_COURS=40;
  async function empreinte(t){
    const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
    return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);
  }
  async function allege(code){
    const re=/url\((["']?)data:font\/woff2;base64,([A-Za-z0-9+\/=]+)\1\)/g, connues=new Map();
    const vues=new Set(); let m;
    while((m=re.exec(code)))vues.add(m[2]);
    for(const b of vues){const h=await empreinte(b);if(POLICES_COURS.indexOf(h)>=0)connues.set(b,h);}
    if(!connues.size)return code;
    return code.replace(re,(t,q,b)=>connues.has(b)?'url('+location.origin+'/polices-cours/'+connues.get(b)+'.woff2)':t);
  }
  /* ── LES POLICES DU CADRE VIENNENT DE LA PAGE ──
     Le cadre isolé d'un contenu n'a pas d'origine à lui : le navigateur ne
     lui prête pas ce qu'il garde déjà, et lui ferait retélécharger ses
     polices à chaque ouverture. Sur une connexion lente, le délai de la
     police dépassé, le texte paraîtrait dans une police de secours puis
     changerait sous les yeux (Emmanuel : « on voit les polices se mettre à
     jour »). La page, elle, les a en mémoire (un an, et hors ligne) : elle
     les lit une fois et les écrit dans le document du cadre, qui les a
     ainsi dès sa naissance. Quatre secondes au plus, sans quoi le cadre
     garde leur adresse. */
  const POLICES_LUES=new Map();
  function policeLue(u){
    if(!POLICES_LUES.has(u))POLICES_LUES.set(u,fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>{
      const x=new Uint8Array(b);let t='';for(let i=0;i<x.length;i+=0x8000)t+=String.fromCharCode.apply(null,x.subarray(i,i+0x8000));
      return 'data:font/woff2;base64,'+btoa(t);
    }).catch(()=>{POLICES_LUES.delete(u);return null;}));
    return POLICES_LUES.get(u);
  }
  async function policesDedans(doc){
    const re=/url\((["']?)([^"')]*\/polices-cours\/[0-9A-Za-z_.-]+\.woff2)\1\)/g, vues=new Set(); let m;
    while((m=re.exec(doc))){try{if(new URL(m[2],location.href).origin===location.origin)vues.add(m[2]);}catch(_){}}
    if(!vues.size)return doc;
    const lues=await Promise.race([Promise.all([...vues].map(u=>policeLue(u).then(d=>[u,d]))),new Promise(r=>setTimeout(()=>r(null),4000))]);
    if(!lues)return doc;
    const t=new Map(lues.filter(x=>x[1]));
    return doc.replace(re,(c,q,u)=>t.has(u)?'url('+t.get(u)+')':c);
  }
  /* fichier : le thème, dont l'empreinte vaut pour ses morceaux ; nom : ce
     qui se télécharge, le thème ou l'un de ses morceaux */
  const cleCours=(fichier,nom)=>location.origin+'/__cours/'+encodeURIComponent(nom||fichier)+'?e='+((typeof EMPREINTES_COURS==='object'&&EMPREINTES_COURS[fichier])||'');
  /* l'appareil a-t-il déjà ce cours, à jour ? */
  async function dansAppareil(fichier,nom){
    try{ return !!(EMPREINTES_COURS[fichier]&&window.caches&&await (await caches.open(CACHE_COURS)).match(cleCours(fichier,nom))); }catch(_){return false;}
  }
  async function chargeCours(fichier,adresse,nom){
    const e=(typeof EMPREINTES_COURS==='object'&&EMPREINTES_COURS[fichier])||'';
    const cle=cleCours(fichier,nom);
    fichier=nom||fichier;
    let boite=null;
    try{ if(e&&window.caches){boite=await caches.open(CACHE_COURS);const r=await boite.match(cle);if(r)return await r.text();} }catch(_){boite=null;}
    let code=await charge(adresse);
    try{ code=await allege(code); }catch(_){}
    if(boite){
      try{
        const cles=await boite.keys(), dossier=location.origin+'/__cours/'+encodeURIComponent(fichier)+'?';
        for(const k of cles)if(k.url.indexOf(dossier)===0)await boite.delete(k);
        await boite.put(cle,new Response(code,{headers:{'content-type':'text/html; charset=utf-8'}}));
        const reste=(await boite.keys()).filter(k=>k.url.indexOf(dossier)!==0&&k.url.indexOf('/__cours/')>=0);
        for(let i=0;i<reste.length-(GARDES_COURS-1);i++)await boite.delete(reste[i]);
      }catch(_){}
    }
    return code;
  }
  /* ── LE PARCOURS GARDÉ SUR L'APPAREIL ──
     Comme un cours, le parcours se garde sur l'appareil, sous l'empreinte
     que la fabrication donne au fichier envoyé (EMPREINTE_PARCOURS) : tant
     qu'il n'a pas changé, il s'ouvre sans rien demander au réseau ; changé,
     il est repris et gardé à nouveau (Emmanuel : « quand une page est en
     cache, c'est censé s'afficher directement »). */
  async function chargeParcours(){
    const e=typeof EMPREINTE_PARCOURS==='string'&&/^[0-9a-f]{8,}$/.test(EMPREINTE_PARCOURS)?EMPREINTE_PARCOURS:'';
    const dossier=location.origin+'/__parcours?', cle=dossier+'e='+e;
    let boite=null;
    try{ if(e&&window.caches){boite=await caches.open(CACHE_COURS);const r=await boite.match(cle);if(r)return await r.text();} }catch(_){boite=null;}
    const code=await charge(PARCOURS_AFFICHE);
    if(boite){
      try{
        for(const k of await boite.keys())if(k.url.indexOf(dossier)===0)await boite.delete(k);
        await boite.put(cle,new Response(code,{headers:{'content-type':'text/html; charset=utf-8'}}));
      }catch(_){}
    }
    return code;
  }
  /* ── LE PARCOURS RESTE EN MÉMOIRE ──
     Le parcours est long à construire (plus de neuf cents sujets). Quand un
     cours s'ouvre, son cadre n'est donc pas jeté : il reste dans la page,
     masqué sous le cours, et la flèche de retour le fait reparaître aussitôt,
     à sa place, avec ses thèmes dépliés. Un cours, lui, est jeté en le
     quittant. */
  let PARC=null;
  /* le morceau entier qui remplace un cours allégé paraît une fois sa
     page posée (le temps que le moteur reçoive son état) et ses polices
     prêtes ; l'ancien cadre s'en va alors */
  /* un cadre jeté emporte avec lui le cadre allégé qu'il devait remplacer */
  function jette(o){
    try{o.f&&o.f.remove();}catch(_){}
    if(o.doux){try{o.doux.f.remove();}catch(_){} o.doux=null;}
  }
  function reveleDoux(o){
    const v=o.doux;
    if(!v||!o.douxPret||!o.polices)return;
    /* construit d'avance : il attend qu'on quitte la leçon d'arrivée */
    if(o.garde){
      if(o.demande===undefined)return;
      o.garde=false;
      /* une affirmation « Je sais… » cochée entre-temps dans la leçon : le
         cadre construit d'avance porte l'ancienne progression, il est refait */
      if(lLit('prog',o.id)!==o.progDepart){
        o.doux=null; try{o.f.remove();}catch(_){}
        OUVERT=v; v.passe=false; v.pre=false;
        passeAuComplet(v,o.demande); return;
      }
      /* l'endroit visé devient celui du cadre : les rappels de son état
         et de sa place ne le ramènent plus à la leçon d'arrivée */
      if(o.demande){o.ancre=o.demande;o.pageVisee=leconDe(o.demande)||(/^(?:ouverture|bilan|revision)-[a-z0-9]+$/.test(o.demande)?o.demande:'');}
      /* il paraît quand il dit être sur la page visée (ou au bout de
         400 ms) : l'ancienne leçon ne se revoit pas au passage */
      o.attendPage=o.pageVisee||'';
      envoieEtat(o);
      if(o.demande)va(o,o.demande);
      setTimeout(()=>{ o.attendPage=''; if(OUVERT===o&&o.doux===v)reveleDoux(o); },400);
      return;
    }
    if(o.attendPage)return;
    o.doux=null;
    const clavier=document.activeElement===v.f;
    if(OUVERT===o)o.f.style.visibility='';
    try{v.f.remove();}catch(_){}
    if(clavier&&OUVERT===o)try{o.f.contentWindow.focus();}catch(_){}
    finAttente(o);
  }
  function ferme(){
    if(!OUVERT)return;
    if(OUVERT.genre==='video')document.body.classList.remove('et-video');
    if(OUVERT.genre==='audio'&&OUVERT.quitte)OUVERT.quitte();
    pousse();
    if(OUVERT.doux){try{OUVERT.doux.f.remove();}catch(_){} OUVERT.doux=null;}
    if(OUVERT.genre==='parcours'&&OUVERT.f&&OUVERT.rendu){PARC=OUVERT;PARC.f.style.visibility='hidden';PARC.f.setAttribute('aria-hidden','true');}
    else{try{OUVERT.f.remove();}catch(_){}}
    OUVERT=null;
  }
