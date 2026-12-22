  /* ── L'ÉTAT DES SUJETS QUI ONT LEUR COURS ──
     Un sujet dont le cours existe prend son état de l'autoévaluation de ce
     cours : aucune affirmation « Je sais… » cochée, à faire ; une partie,
     en cours ; toutes, terminé. Chaque clé d'affirmation commence par la
     lettre de son cours, et le sommaire des cours (SAIS_COURS, posé par la
     fabrication) dit combien chaque cours en compte. */
  const fichiersCours=()=>[...new Set(Object.values(typeof LIENS_COURS==='object'&&LIENS_COURS||{}).map(u=>String(u).split('#')[0]))];
  const idsCours=()=>fichiersCours().map(n=>'c_'+n.replace(/\.html$/,''));
  function etatsDesCours(){
    const m={}, s=saisDesCours();
    Object.keys(s).forEach(cle=>{const [f,tot]=s[cle];m[cle]=!f?'a-faire':(tot&&f>=tot?'termine':'en-cours');});
    return m;
  }
  /* pour chaque sujet qui a son cours : [affirmations cochées, affirmations du cours] */
  function saisDesCours(){
    const m={}, faits={};
    fichiersCours().forEach(n=>{
      const p=litJson('prog','c_'+n.replace(/\.html$/,''));
      const a=p&&p.acquis&&typeof p.acquis==='object'?p.acquis:{}, c={};
      Object.keys(a).forEach(k=>{const x=/^([a-z]+)\d+\.\d+$/.exec(k);if(a[k]&&x)c[x[1]]=(c[x[1]]||0)+1;});
      faits[n]=c;
    });
    Object.keys(LIENS_COURS||{}).forEach(cle=>{
      const [n,an]=String(LIENS_COURS[cle]).split('#'), l=(an||'').replace(/^ouverture-/,'');
      const tot=((typeof SAIS_COURS==='object'&&SAIS_COURS[n])||{})[l]||0, f=Math.min(tot,(faits[n]||{})[l]||0);
      m[cle]=[f,tot];
    });
    return m;
  }
  function va(o,ancre){
    try{o.f.contentWindow.postMessage({lvVa:ancre},'*');}catch(_){}
  }
  /* dans un cours allégé, aller hors de la leçon d'arrivée passe au
     morceau entier (voir « LA LEÇON D'ARRIVÉE D'ABORD ») */
  function vaOuComplet(o,ancre){
    if(o.leger&&leconDe(ancre)!==o.leger)passeAuComplet(o,ancre); else va(o,ancre);
  }
  /* Le morceau entier arrivé, il se construit aussitôt, invisible, sous la
     leçon d'arrivée qu'on continue de lire : quitter la leçon n'a plus qu'à
     le montrer, à l'endroit visé (Emmanuel : la première leçon changée dans
     le sommaire faisait « attendre 1-2 secondes »). Pendant ce temps, la
     leçon affichée garde la main : ce qu'elle envoie (place, état,
     progression) est gardé comme avant. */
  function prepareComplet(o){
    if(o.pre||OUVERT!==o||!o.f||!o.f.isConnected)return;
    /* la leçon d'arrivée paraît d'abord */
    if(!o.visible){o.attendPre=true;return;}
    o.pre=true;
    pousse();
    OUVERT=null;
    montre(o.leger,o.lettre,0,o,true);
  }
  async function passeAuComplet(o,ancre){
    ancre=ancre||'';
    /* le cours entier se construit déjà derrière : il n'a qu'à paraître */
    const n=OUVERT;
    if(n&&n.doux===o){
      if(n.demande===undefined){n.demande=ancre;setTimeout(()=>{ if(OUVERT===n&&n.doux===o)attend(); },150);reveleDoux(n);}
      return;
    }
    if(o.passe||OUVERT!==o||!o.f)return;
    o.passe=true;
    o.demande=ancre;
    if(!o.fond)o.fond=chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau).catch(()=>null);
    /* le cercle ne paraît que si le cours entier n'est pas encore prêt */
    setTimeout(()=>{ const m=OUVERT; if(m===o||(m&&m.doux===o))attend(); },150);
    if(o.pre)return;
    await o.fond;
    if(OUVERT!==o||o.pre)return;
    o.pre=true;
    pousse();
    OUVERT=null;
    montre(ancre,o.lettre,0,o,true);
  }
  function envoieEtat(o){
    const e=etatPour(o);
    if(!e)return;
    try{o.f.contentWindow.postMessage({lvEtat:e},'*');}catch(_){}
  }

  /* la taille du texte changée depuis « Mon compte » pendant qu'un contenu
     est ouvert : il la reçoit, et se refait si l'agrandissement du site
     change (au-delà de 125 %) */
  document.addEventListener('click',e=>{
    if(!(e.target.closest&&e.target.closest('.ttx-b')))return;
    setTimeout(()=>{
      const o=OUVERT;
      if(!o||!o.f||o.genre==='choix')return;
      if(o.zoom!==zoomPour(o.genre)||o.tt!==texteTel(o.genre)||o.genre==='diagramme'){jette(o); if(PARC===o)PARC=null; OUVERT=null; montre(o.ancre||'',o.ancre?o.lettre:''); return;}
      envoieEtat(o);
    },0);
  });

  /* ── LES MESSAGES DU CADRE ── */
  function copie(t){
    try{ if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).catch(()=>vieille(t));return;} }catch(_){}
    vieille(t);
  }
  function vieille(t){
    try{const z=document.createElement('textarea');z.value=t;z.setAttribute('readonly','');
      z.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
      document.body.appendChild(z);z.select();document.execCommand('copy');document.body.removeChild(z);}catch(_){}
  }
  window.addEventListener('message',ev=>{
    let o=OUVERT; const d=ev.data;
    if(!d||typeof d!=='object')return;
    if(DEFILE_PAGE&&('lvPageH' in d||'lvAller' in d||'lvFige' in d)){ messageVue(ev.source,d); return; }
    if(DEFILE_PAGE&&'lvBarreEtat' in d){ messageBarre(ev.source,d); return; }
    /* la barre d'un cours rangée ou ressortie : gardée sur l'appareil et
       transmise aux autres cadres (voir BARRE_COURS) */
    if('lvBarreCours' in d){
      const cadres=[...document.querySelectorAll('iframe')];
      if(!cadres.some(c=>c.contentWindow===ev.source))return;
      try{localStorage.setItem('lv_barre_cours',d.lvBarreCours?'1':'0');}catch(_){}
      cadres.forEach(c=>{ if(c.contentWindow!==ev.source){try{c.contentWindow.postMessage({lvBarre:d.lvBarreCours?1:0},'*');}catch(_){}} });
      document.querySelectorAll('.lv-barre-p').forEach(b=>{if(b._regle)b._regle(!!d.lvBarreCours);});
      return;
    }
    /* une référence touchée dans un cours ou un diagramme : le passage
       s'ouvre dans le tiroir de la Bible (voir refsCliquables) */
    if(typeof d.lvRef==='string'){
      if(![...document.querySelectorAll('iframe')].some(c=>c.contentWindow===ev.source))return;
      if(window.LVBible&&typeof window.LVBible.ouvre==='function')window.LVBible.ouvre(d.lvRef.slice(0,80));
      return;
    }
    /* un cours entier se construit derrière la leçon d'arrivée : la leçon
       affichée garde la main, le cadre caché ne dit que qu'il est prêt */
    if(o&&o.doux&&o.doux.f&&ev.source===o.doux.f.contentWindow){
      if(typeof d.lvComplet==='string'){ passeAuComplet(o.doux,/^[A-Za-z0-9_-]{0,80}$/.test(d.lvComplet)?d.lvComplet:''); return; }
      o=o.doux;
    }else if(o&&o.doux&&o.f&&ev.source===o.f.contentWindow){
      if(o.attendPage&&d.lvEtat&&d.lvEtat.page===o.attendPage){const n=o;o.attendPage='';requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(OUVERT===n)reveleDoux(n); }));return;}
      if(!(d.lvEtatVoulu||d.lvPolices))return;
    }
    if(!o||!o.f||ev.source!==o.f.contentWindow)return;
    if(d.lvPolices){ if(!o.polices){o.polices=true;prete(o);} return; }
    if(d.lvRecharge){ ferme(); if(PARC===o){try{o.f.remove();}catch(_){} PARC=null;} montre(); return; }
    if(typeof d.lvSujet==='string'){ ouvreSujet(d.lvSujet); return; }
    if(typeof d.lvTheme==='string'){ ouvreTheme(d.lvTheme); return; }
    if(d.lvVues){ ouvreVues(); return; }
    if(d.lvOngletCours){ versParcours(); return; }
    if(typeof d.lvDiagramme==='string'){ ouvreDiagramme(d.lvDiagramme); return; }
    if(typeof d.lvVueTheme==='string'){ ouvreVueTheme(d.lvVueTheme); return; }
    if('lvVideo' in d){ if(typeof d.lvVideo==='string'&&d.lvVideo)ouvreVideo(d.lvVideo); else avis('Les vidéos arrivent bientôt.'); return; }
    if(typeof d.lvComplet==='string'){ if(o.leger&&o.rendu)passeAuComplet(o,/^[A-Za-z0-9_-]{0,80}$/.test(d.lvComplet)?d.lvComplet:''); return; }
    if(typeof d.lvCours==='string'&&d.lvCoursPlace&&typeof d.lvCoursLettre==='string'){ ouvreALaPlace(d.lvCours,d.lvCoursLettre); return; }
    if(typeof d.lvCours==='string'){ ouvreCours(d.lvCours,typeof d.lvCoursAncre==='string'?d.lvCoursAncre:'',typeof d.lvCoursLettre==='string'?d.lvCoursLettre:'',Math.max(0,Math.round(+d.lvSom||0))); return; }
    if('lvSel' in d){ if(typeof qaSelectionCadre==='function')qaSelectionCadre(d.lvSel,o.f,o.titre,o.genre==='cours'?'un cours':o.genre==='diagramme'?'un diagramme':'un parcours',o.code,refIA(o)); return; }
    /* ── UN CONTENU DESSINÉ POUR UN AUTRE COMPTE NE GARDE RIEN ──
       Au rechargement de la page (F5), sur une connexion lente, le compte
       peut se faire connaître après l'affichage : le contenu s'est alors dessiné avec la copie de
       l'appareil sans compte, à sa page de départ, et va se refaire pour le
       compte. Ce qu'il envoie entre-temps (sa page, sa place, sa
       progression) n'est pas celle du lecteur : le garder écraserait
       l'endroit où il s'était arrêté (Emmanuel : « ça enregistre bien où on
       est, sauf quand on appuie sur F5 »). */
    if(o.genre==='diagramme'&&(typeof d.lvPos==='number'||(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null)))return;
    if(o.uid!==LECT.uid&&(typeof d.lvPos==='number'||(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null)||d.lvProgression))return;
    if(typeof d.lvPos==='number'){
      if(o.rendu&&o.genre!=='parcours'){const info=d.lvPosInfo&&typeof d.lvPosInfo==='object'?d.lvPosInfo:{y:d.lvPos};info.y=Math.max(0,Math.round(info.y||0));garde('pos',o.id,JSON.stringify(info));notePlace(o,null,info);}
      return;
    }
    if(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null){
      /* tant que l'état gardé n'a pas été rendu, ce que le cadre envoie
         n'est que son état de naissance */
      if(!o.rendu)return;
      garde('etat',o.id,JSON.stringify(d.lvEtat));
      notePlace(o,d.lvEtat.page,null);

      return;
    }
    if(d.lvEtatVoulu){ envoieEtat(o); if(!o.voulu){o.voulu=true;o.rends&&o.rends();} return; }
    if(Array.isArray(d.lvBlocs))return;
    if(d.lvProgression&&typeof d.lvProgression==='object'){ garde('prog',o.id,JSON.stringify(progressionPropre(d.lvProgression))); return; }
    if(typeof d.lvCopie==='string')copie(d.lvCopie);
  });

