  /* ── UN COURS LAISSÉ LONGTEMPS REPART DE LA LEÇON 1 ──
     La place gardée d'un cours sert tant que la lecture est récente. Après
     quatorze jours sans y toucher, on ne se souvient plus où l'on en était
     (Emmanuel : comme un jeu qu'on reprend après trop longtemps) : le cours
     s'ouvre alors sur la leçon 1 de son cours, en haut, et les places des
     autres cours du thème sont oubliées de même. La progression (« Je
     sais… ») et le reste de l'état (sections ouvertes) ne bougent pas. Le
     délai se compte depuis la dernière fois que la page, la place ou le
     cours choisi ont été gardés, sur tous les appareils : la copie de
     l'appareil est donc mise à jour avec celle du compte avant de décider. */
  const OUBLI_MS=14*86400000;
  function laisseLongtemps(id){
    const d=Math.max(lMaj('etat',id),lMaj('pos',id),lMaj('places',id));
    return d>0&&Date.now()-d>OUBLI_MS;
  }
  function remetALaLecon1(id,f){
    if(!laisseLongtemps(id))return;
    const lettres=lettresDe(f);
    const e=litJson('etat',id)||{};
    const l=lettreDe(e.page,lettres)||lettres[0];
    if(l)e.page=l+'1'; else delete e.page;
    garde('etat',id,JSON.stringify(e));
    garde('pos',id,JSON.stringify({y:0}));
    if(litJson('places',id))garde('places',id,'{}');
  }
  /* ── REPRENDRE ──
     En tête du parcours, « Reprendre » rouvre le dernier cours ouvert, à la
     place où on l'avait laissé (la place de lecture de chaque cours est
     déjà gardée). Le dernier cours se garde avec la taille du texte
     (« _reglages »), donc d'un appareil à l'autre ; un cours qui n'est plus
     au sommaire ne se propose pas. */
  function reprise(){
    const d=litJson('dernier','_reglages');
    if(!d||typeof d.f!=='string'||typeof d.t!=='string')return null;
    if(typeof EMPREINTES_COURS==='object'&&!EMPREINTES_COURS[d.f])return null;
    /* le nom affiché est celui du cours où l'on s'était arrêté (la page
       gardée dit lequel), sinon celui du thème */
    const e=litJson('etat','c_'+d.f.replace(/\.html$/,''));
    const l=lettreDe(e&&e.page,lettresDe(d.f));
    const th=(typeof THEMES_COURS==='object'&&THEMES_COURS[d.f])||null;
    const c=l&&th?th.c.find(x=>x[0]===l):null;
    return {f:d.f,t:c?c[1]:d.t};
  }
  /* « Reprendre » se remet à jour chaque fois que la page revient à
     l'écran (Emmanuel : « parfois il n'est pas à jour ») : le téléphone
     garde Étude ouverte des heures, pendant qu'on lit sur un autre
     appareil. Le dernier cours et sa page se relisent alors dans le
     compte, et le parcours, affiché ou gardé derrière un cours, reçoit le
     bouton à jour. */
  function rafraichitReprise(){
    const p=(OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC;
    if(!p||!p.f)return;
    rapatrie(['_reglages']).then(()=>{
      const d=litJson('dernier','_reglages');
      return d&&typeof d.f==='string'?rapatrie(['c_'+d.f.replace(/\.html$/,'')]):null;
    }).then(()=>{
      const q=(OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC;
      if(q&&q.f)try{q.f.contentWindow.postMessage({lvReprise:reprise()},'*');}catch(_){}
    });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible')rafraichitReprise(); });
  window.addEventListener('pageshow',e=>{ if(e.persisted)rafraichitReprise(); });
  function reprendParcours(){
    const o=PARC; PARC=null;
    if(!o||!o.f||!o.f.isConnected)return false;
    /* la taille du texte a changé au-delà de ce que règle le moteur : le
       parcours se refait */
    if(o.zoom!==zoomPour('parcours')||o.tt!==texteTel('parcours')){try{o.f.remove();}catch(_){} return false;}
    envoieEtat(o);
    OUVERT=o;
    o.f.style.visibility=''; o.f.removeAttribute('aria-hidden');
    finAttente(o);
    /* la progression des cours a pu changer pendant qu'on y était */
    try{o.f.contentWindow.postMessage({lvReprise:reprise(),lvAuto:etatsDesCours()},'*');}catch(_){}
    return true;
  }
  async function montre(ancre,lettre,som,doux,attendre){
    /* ce qui s'ouvre à son adresse prend ce que donne le coffre (LES DONNÉES
       D'ÉTUDE) ; si l'adresse change pendant l'attente, l'appel qui l'a
       changée s'en charge */
    if(!DONNEES_FINI&&!DONNEES_ATTENDU&&location.hash&&location.hash!=='#v'){
      const h0=location.hash;
      await donneesPretes();
      if(location.hash!==h0)return;
    }
    const vt=vueThemeDuLien();
    if(vt){
      if(OUVERT&&OUVERT.id==='vt_'+vt)return;
      ferme(); montreVueTheme(vt); return;
    }
    const vi=videoDuLien();
    if(vi){
      if(OUVERT&&OUVERT.id==='vi_'+vi)return;
      ferme(); montreVideo(vi); return;
    }
    const au=audioDuLien();
    if(au){
      if(OUVERT&&OUVERT.id==='au_'+au)return;
      ferme(); montreAudio(au); return;
    }
    const th=themeDuLien();
    if(th){
      if(OUVERT&&OUVERT.genre==='choix'&&OUVERT.theme===th)return;
      ferme(); montreChoix(th); return;
    }
    const uid0=LECT.uid;
    const fichier=fichierDuLien(), diag=fichier?'':diagrammeDuLien();
    const o=fichier?{id:'c_'+fichier.replace(/\.html$/,''),genre:'cours',fichier,adresse:'/parcours/cours/'+encodeURIComponent(fichier)}
           :diag?{id:'d_'+diag.replace(/\.html$/,''),genre:'diagramme',fichier:diag,adresse:'/parcours/diagrammes/'+encodeURIComponent(diag)}
                   :{id:'parcours',genre:'parcours',adresse:PARCOURS};
    if(fichier){
      o.lettres=lettresDe(fichier);
      if(o.lettres.length){
        const e=litJson('etat',o.id);
        o.lettre=(lettre&&o.lettres.indexOf(lettre)>=0?lettre:'')||lettreDe(ancre,o.lettres)||lettreDe(e&&e.page,o.lettres)||o.lettres[0];
        o.morceau=nomMorceau(fichier,o.lettre);
        /* la leçon d'arrivée (voir « LA LEÇON D'ARRIVÉE D'ABORD ») */
        const p=ancre?leconDe(ancre):laisseLongtemps(o.id)?o.lettre+'1':(lettreDe(e&&e.page,o.lettres)===o.lettre?leconDe(e.page):'');
        if(p&&lettreDe(p,o.lettres)===o.lettre&&!(ancre&&leconDe(ancre)!==p))o.cible=p;
      }
    }
    if(OUVERT&&OUVERT.id===o.id&&(!OUVERT.lettre||!o.lettre||OUVERT.lettre===o.lettre)){ if(ancre&&OUVERT.f)vaOuComplet(OUVERT,ancre); if(o.genre==='parcours')modeParcours(OUVERT); return; }
    ferme();
    if(o.genre==='parcours'&&reprendParcours()){modeParcours(OUVERT);return;}
    o.ancre=ancre||'';
    o.som=som||0;
    /* passage au morceau entier : l'ancien cadre reste à l'écran jusqu'à
       ce que le nouveau soit dessiné */
    o.doux=doux&&doux.f&&doux.f.isConnected?doux:null;
    /* construit d'avance, derrière la leçon d'arrivée (voir prepareComplet) */
    if(o.doux&&attendre){o.garde=true;o.progDepart=lLit('prog',o.id);if(doux.demande!==undefined)o.demande=doux.demande;}
    if(o.doux&&o.ancre)o.pageVisee=leconDe(o.ancre)||(/^(?:ouverture|bilan|revision)-[a-z0-9]+$/.test(o.ancre)?o.ancre:'');
    OUVERT=o;
    if(!o.doux)attend();
    /* le parcours tire l'état de ses sujets de la progression de tous les cours */
    const pret=rapatrie(o.genre==='parcours'?[o.id,'_reglages',...idsCours()]:[o.id,'_reglages']);
    let code='';
    try{
      if(o.morceau&&o.cible&&!doux&&!(await dansAppareil(o.fichier,o.morceau))){
        try{ code=await allege(await chargeUneFois('/parcours/cours/'+encodeURIComponent(o.morceau)+'?lecon='+encodeURIComponent(o.cible))); o.leger=o.cible; }
        catch(_){ code=''; }
        if(OUVERT!==o)return;
      }
      /* déjà gardé sur l'appareil : le cours se construit lui aussi d'abord
         avec sa seule leçon d'arrivée, allégé ici même, et le cours entier,
         déjà là, se construit ensuite derrière (Emmanuel : « quand une
         page est en cache, c'est censé s'afficher directement ») */
      else if(o.morceau&&o.cible&&!doux&&typeof LECON_SEULE==='function'){
        try{
          const entier=await chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau);
          const l=LECON_SEULE(entier,o.lettre,o.cible);
          if(l){code=l;o.leger=o.cible;o.fond=Promise.resolve(entier);}else code=entier;
        }catch(e){ if(!(e&&e.code===404))throw e; o.lettre=o.morceau=''; }
        if(OUVERT!==o)return;
      }
      if(o.morceau&&!code){
        try{ code=await chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau); }
        catch(e){ if(!(e&&e.code===404))throw e; o.lettre=o.morceau=''; }
      }
      if(!code)code=await (o.genre==='cours'?chargeCours(o.fichier,o.adresse):o.genre==='parcours'?chargeParcours():charge(o.adresse));
    }
    catch(e){
      if(OUVERT!==o)return;
      console.warn('étude',e);
      /* le message dit la raison en petit, et « Réessayer » rouvre le
         contenu (message lvRecharge) */
      const raison=String(e&&e.name==='AbortError'?'délai dépassé':(e&&e.message)||'réseau').replace(/[<>&"]/g,'');
      code='<div style="font-family:Georgia,serif;color:#fff;padding:48px 24px;text-align:center"><p style="opacity:.8;margin:0 0 20px">Ce contenu n’a pas pu être ouvert. Vérifiez la connexion, puis réessayez.</p>'
        +'<button type="button" onclick="parent.postMessage({lvRecharge:1},\'*\')" style="font:500 16px/1 \'EB Garamond\',Georgia,serif;background:#e6d0a0;color:#000;border:0;border-radius:999px;padding:10px 22px;cursor:pointer">Réessayer</button>'
        +'<p style="opacity:.35;font-size:12px;margin:18px 0 0">('+raison+')</p></div>';
    }
    if(OUVERT!==o)return;
    /* le compte connu, la copie de l'appareil est la sienne. Le parcours
       comme un cours s'affichent aussitôt avec la copie de l'appareil (ils
       n'attendent le compte qu'un peu plus d'une seconde), puis se mettent
       à jour quand la progression du compte arrive (voir plus bas). */
    await Promise.race([compte,new Promise(r=>setTimeout(r,1200))]);
    if(OUVERT!==o)return;
    /* Le compte s'est fait connaître pendant le chargement : le cours du
       thème a été choisi dans la copie sans compte (le premier du thème),
       pas dans celle du lecteur. Le contenu se rouvre avec la copie du
       compte, avant de rien afficher ni garder (Emmanuel : au F5, « ça me
       renvoie au cours 1 »). */
    if(o.genre==='cours'&&o.lettres&&o.lettres.length&&uid0!==LECT.uid){const v=o.doux,g=o.garde;o.doux=null;OUVERT=null;if(v&&o.demande!==undefined)v.demande=o.demande;montre(ancre,lettre,som,v,g);return;}
    o.uid=LECT.uid;
    o.code=code;
    /* un cours laissé longtemps repart de la leçon 1 (voir plus haut) : la
       copie du compte est attendue avant de décider, pour ne pas écraser une
       lecture récente faite sur un autre appareil */
    if(o.genre==='cours'&&laisseLongtemps(o.id)){
      await pret;
      if(OUVERT!==o)return;
      remetALaLecon1(o.id,o.fichier);
    }
    const t=/<title>([^<]*)<\/title>/i.exec(code);
    o.titre=t?decode(t[1]).trim():(o.genre==='parcours'?'La foi catholique':o.genre==='diagramme'?'Diagramme':'Cours');
    /* le dernier cours ouvert, pour « Reprendre » en tête du parcours */
    if(o.genre==='cours'&&/<cours\b/.test(o.code))garde('dernier','_reglages',JSON.stringify({f:o.fichier,t:o.titre}));
    const f=document.createElement('iframe');
    f.className='res-plein';
    /* les nouveaux onglets demandés depuis le cadre s'ouvrent en pages
       ordinaires du site, hors du bac à sable */
    f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
    f.setAttribute('allow','clipboard-write *');
    f.setAttribute('referrerpolicy','no-referrer');
    f.setAttribute('title',o.titre);
    o.f=f;
    /* l'état avant la place : les sections reprennent leur ouverture,
       puis la place de lecture tombe sur la page ainsi constituée */
    /* le contenu s'affiche aussitôt ; son état et sa place lui sont rendus
       dès que celui des autres appareils est arrivé (deux secondes et
       demie au plus) */
    const rends=()=>Promise.resolve().then(()=>{
      if(OUVERT!==o)return;
      envoieEtat(o);
      if(o.genre==='parcours')modeParcours(o);
      /* ouvert par un lien d'un autre cours : on va à l'endroit visé plutôt
         qu'à la place gardée */
      /* ── LE PARCOURS S'OUVRE EN HAUT ──
         Le parcours ne garde pas l'endroit où on l'a quitté : il s'ouvre en
         haut, tous ses blocs repliés, « Reprendre » en vue
         (Emmanuel : « que ça remonte en haut et replie tout »). Seule sa
         progression le suit. Revenir d'un cours le retrouve tel qu'on
         l'avait laissé, puisqu'il reste ouvert derrière le cours. */
      if(o.genre==='parcours'){try{f.contentWindow.postMessage({lvBlocsOuverts:[],lvReprise:reprise(),lvAuto:etatsDesCours()},'*');}catch(_){}}
      if(o.ancre)va(o,o.ancre);
      else{
        const pi=o.genre==='parcours'||o.genre==='diagramme'?{y:0}:Object.assign({y:0},litJson('pos',o.id)||{});
        try{f.contentWindow.postMessage({lvRevoir:Math.max(0,Math.round(pi.y||0)),lvRevoirInfo:pi},'*');}catch(_){}
      }
      if(o.som){const y=o.som;o.som=0;try{f.contentWindow.postMessage({lvSomOuvre:y},'*');}catch(_){}}
      o.rendu=true;
      /* le nouveau cadre paraît une fois sa page posée (le temps que le
         moteur reçoive son état), et l'ancien s'en va */
      if(o.doux&&!o.douxPret)setTimeout(()=>{o.douxPret=true;reveleDoux(o);},120);
      /* état et place rendus : le cadre peut paraître, une fois les polices
         de sa page prêtes (commun/cadre.js) */
      if(!o.pretDemande){o.pretDemande=true;try{f.contentWindow.postMessage({lvPret:1},'*');}catch(_){}}
      prete(o);
      /* la leçon d'arrivée est à l'écran : le morceau entier se télécharge */
      if(o.leger&&!o.fond)o.fond=chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau).catch(()=>null);
      if(o.leger&&o.fond&&!o.preVu){o.preVu=true;o.fond.then(c=>{ if(c)prepareComplet(o); });}
      if(o.apresRendu){o.apresRendu();o.apresRendu=null;}
    });
    /* ── LA PROGRESSION DU COMPTE ARRIVE ──
       Le parcours reçoit ce qui a changé ailleurs : l'état des sujets tiré
       des cours, « Reprendre », et, s'ils ont changé, ses blocs ouverts et
       son état. Un cours reçoit la taille du texte si
       elle a changé. Si la progression ou l'état du contenu lui-même ont
       changé sur un autre appareil (ils sont écrits dans le contenu à son
       ouverture), ou si le compte s'est fait connaître après l'affichage
       (connexion lente), le contenu se reconstruit, à sa place gardée. */
    {
      const rendu=()=>o.rendu?Promise.resolve():new Promise(r=>{o.apresRendu=r;});
      pret.then(ch=>rendu().then(()=>{
        if(OUVERT!==o&&PARC!==o)return;
        const c=Array.isArray(ch)?ch:[];
        const refait=c.indexOf(o.id+':prog')>=0||(o.genre==='cours'&&c.indexOf(o.id+':etat')>=0)||o.uid!==LECT.uid;
        if(refait&&OUVERT===o){jette(o); OUVERT=null; montre(o.ancre||'',o.ancre?o.lettre:''); return;}
        if(c.indexOf(o.id+':etat')>=0||c.indexOf('_reglages:taille')>=0)envoieEtat(o);
        if(o.genre!=='parcours')return;
        const m={lvReprise:reprise(),lvAuto:etatsDesCours()};
        try{o.f.contentWindow.postMessage(m,'*');}catch(_){}
      }));
    }
    /* Le contenu se déclare prêt (lvEtatVoulu) : c'est seulement alors que
       son état lui est rendu et que ce qu'il envoie est gardé. Le chargement
       du cadre ne suffit pas : certains navigateurs (Safari sur iPhone) en
       annoncent un premier, à blanc, avant le contenu, et l'état de départ du
       contenu (ouverture du cours, sections fermées) écraserait la reprise.
       Un contenu qui ne se déclare pas (une page sans moteur) suit le
       chargement. */
    o.rends=()=>{rends();setTimeout(rends,300);setTimeout(rends,1000);if(o.genre==='parcours'){envoieVues(o);setTimeout(()=>envoieVues(o),1000);}};
    /* le cercle s'efface quand le cadre a ses polices (message lvPolices,
       voir commun/cadre.js) ; le chargement du cadre n'en est que le filet */
    f.addEventListener('load',()=>{if(o.genre==='parcours')envoieVues(o);setTimeout(()=>{o.polices=true;o.douxPret=true;finAttente(o);reveleDoux(o);},3000);if(code.indexOf('lvEtatVoulu')<0)o.rends();});
    /* le document du cadre est écrit avant que le cadre entre dans la page :
       un cadre posé vide se charge d'abord à blanc, et ce premier
       chargement passerait pour le sien. L'état gardé serait alors tenu pour
       rendu trop tôt, et l'état de naissance du contenu (première page,
       sections fermées) l'écraserait. */
    /* le parcours a un zoom de 117,25 %, toute la page ensemble, textes,
       cadres et marges : 85 % agrandis deux fois de 10 %, puis de 20 %,
       moins 5 % (Emmanuel : « le parcours, juste le parcours, pas les
       cours : 110 », « augmente le zoom du parcours sur PC de 10 pour
       cent », « augmente le zoom dans le parcours de 20 pour cent »,
       « réduis de 5 pour cent ») */
    let doc=pageCadre((o.lettre?MORCEAU(o.fichier,o.lettre):'')+(o.leger?LEGER(o.lettre,o.leger):'')+poseProgression(code,litJson('prog',o.id)),liensDe(o));
    o.zoom=zoomPour(o.genre);
    o.tt=texteTel(o.genre);
    /* ── PAS DE POLICE DE SECOURS À L'ÉCRAN ──
       Les cours, diagrammes et le parcours déclarent leurs polices en
       « swap » : tant qu'elles arrivent, le texte s'affiche dans une police
       de secours, puis change sous les yeux, la première fois surtout
       (Emmanuel : « on voit les polices se mettre à jour »). Dans Étude,
       elles passent en « block » : le texte attend, invisible, sa vraie
       police, et le cadre ne paraît qu'une fois ses polices prêtes
       (commun/cadre.js). Les fichiers restent tels quels. */
    doc=doc.replace(/font-display:\s*swap/g,'font-display:block');
    if(o.genre==='parcours'){
      doc=doc.replace('<head>',()=>'<head><style>html{zoom:'+o.zoom+'}</style>'+REPLI_BLOCS.replace('__LV_VUES__',()=>donneesVues()).replace('__LV_DIVS__',()=>donneesDivisions()).split('__LV_ORIGINE__').join(location.origin));
      { const k=doc.lastIndexOf('</body>'),t=texteTel('parcours'); if(t)doc=k<0?doc+t:doc.slice(0,k)+t+doc.slice(k); }
      const k=doc.lastIndexOf('</body>');
      doc=k<0?doc+SANS_BARRE+SANS_TAILLE_PARCOURS:doc.slice(0,k)+SANS_BARRE+SANS_TAILLE_PARCOURS+doc.slice(k);
    }else if(o.genre==='cours'){
      /* ── LE SOMMAIRE RESTE À L'ÉCRAN MALGRÉ LE ZOOM ──
         Sur ordinateur, le cours est agrandi par un zoom. Le moteur du
         cours pose alors son sommaire et son voile à la hauteur où l'on
         lit, en pixels non zoomés, que le zoom multiplie : plus on est bas
         dans la leçon, plus le sommaire tombe sous l'écran, et la page
         saute pour aller le chercher. Le cadre faisant tout l'écran, un
         panneau fixe s'y dessine bien sur ordinateur : sommaire et voile y
         restent fixés au bord de l'écran. Le téléphone, sans zoom, garde
         la pose du moteur. */
      doc=doc.replace('<head>',()=>'<head>'+(BARRE_RANGEE()?'<scr'+'ipt>document.documentElement.setAttribute("data-lv-rangee","")</scr'+'ipt>':'')+(o.zoom>1?'<style>html{zoom:'+o.zoom+'}#som,#voile{position:fixed!important;top:0!important;bottom:0!important;height:auto!important}</style>':'')+REPLI_LECONS);
      /* deux textes du moteur des cours suivent le site, les fichiers de
         cours restant tels quels : les cours vouvoient le lecteur, si bien
         que l'encadré « Vérifie » s'appelle « Vérifiez », dans les leçons
         comme dans le code du cours ; et le code du cours ne parle plus de
         la couleur de chaque leçon, puisque les cours sont en crème (voir
         LES COURS EN NOIR ET CRÈME) */
      doc=doc.replace("etiquette('Vérifie','○')","etiquette('Vérifiez','○')").replace('du cours, dans la couleur de sa leçon. Le cadre','du cours. Le cadre');
      { const k=doc.lastIndexOf('</body>'),t=texteTel('cours'); if(t)doc=k<0?doc+t:doc.slice(0,k)+t+doc.slice(k); }
      const k=doc.lastIndexOf('</body>');
      const dehors=DEFILE_PAGE?BARRE_DEHORS:'';
      doc=k<0?doc+SANS_PROGRESSION+SANS_TAILLE_COURS+CREME_COURS+RETOUCHES_COURS+BARRE_COURS+SANS_CASCADE+ARRIVEE_COURS+dehors:doc.slice(0,k)+SANS_PROGRESSION+SANS_TAILLE_COURS+CREME_COURS+RETOUCHES_COURS+BARRE_COURS+SANS_CASCADE+ARRIVEE_COURS+dehors+doc.slice(k);
    }else if(o.genre==='diagramme'){
      /* le texte de lecture d'un diagramme (ses explications) a la taille
         de celui des cours, 20,5 px au même cran au lieu de 17,5 (Emmanuel :
         « la même taille de police des cours »), réduite ensuite avec tout
         le diagramme. Titres, cartes et figures gardent partout la
         taille que leur donne le moteur, sans quoi les titres débordent sur
         téléphone. Le zoom et la taille du texte sont expliqués près de
         ZOOM_DIAGRAMME_PC. Aucun texte du diagramme
         n'est justifié : cartes, explications des cartes et des figures
         s'alignent à gauche, sans coupure des mots (Emmanuel : « pour les
         cadres ne mets pas aligné à droite et à gauche ») ; un élément
         centré par sa figure le reste. */
      doc=recolore(doc,o.fichier);
      /* le plan d'un diagramme se lit comme le parcours (Emmanuel : « inspire-toi
         de la page du parcours ») : les titres des sections en blanc, leur
         numéro et son cadre à l'accent crème */
      { const k2=doc.lastIndexOf('</body>'),t2='<style>.sec.col .sct{color:#fff!important}</style>'; doc=k2<0?doc+t2:doc.slice(0,k2)+t2+doc.slice(k2); }
      /* ── LE CADRE DU TITRE D'UN DIAGRAMME ──
         La bannière en tête d'un diagramme est celle du choix des cours, de
         la page des vues et de la page d'écoute (Emmanuel : « ce cadre doit
         être constant avec diagramme et cours ») : le seul titre, en blanc,
         dans la police, la taille et l'espacement de ces pages, sous les
         mêmes coins d'équerre, à la même largeur et à la même hauteur dans la page ; ni sous-titre ni
         explication qui se déplie (Emmanuel : « titre seul »). Le diagramme
         est zoomé dans Étude (o.zoom) : chaque mesure se divise par ce zoom
         pour que la bannière ait à l'écran la taille exacte des autres pages.
         La flèche « tout ouvrir ou tout replier » se place dans la bannière,
         comme sur le choix des cours. Le fichier du diagramme reste tel quel. */
      { const iz=1/(o.zoom||1),px=n=>(n*iz).toFixed(2)+'px';
        const t3='<style>@font-face{font-family:\'LV Inter\';font-weight:700;font-display:block;src:url(/polices-cours/6d64d0d5c48af00f7a8eb1fc.woff2) format(\'woff2\')}'
          +'#w>.bnr{max-width:'+px(812)+';margin:'+px(29)+' auto 0;padding:'+px(40)+' '+px(28)+' '+px(34)+';pointer-events:none;background:none!important;box-shadow:none!important}'
          +'#w>.bnr>.bnr-sst,#w>.bnr>.xw,#w>.bnr>.sgn{display:none!important}'
          +'#w>.bnr>.bnr-tit{font-family:\'LV Inter\',\'Inter\',\'Helvetica Neue\',Arial,sans-serif;font-weight:700;font-size:'+px(30)+';line-height:1.25;letter-spacing:.16em;text-indent:0;padding:0 '+px(48)+';color:#fff;text-shadow:none!important}'
          +'#w>.bnr>.bcn{width:'+px(16)+';height:'+px(16)+';border-color:rgba(255,255,255,.3)!important}'
          +'#w>.glb{top:calc('+px(32)+' + '+px(29)+' + '+px(16)+');right:calc(50% - '+px(406)+' + '+px(16)+');width:'+px(40)+';height:'+px(40)+';font-size:'+px(60)+'}'
          +'@media (max-width:639.98px){#w>.bnr{max-width:none;margin-top:8px;padding:34px 18px 28px}#w>.bnr>.bnr-tit{font-size:22px;padding:0 40px}#w>.bnr>.bcn{width:16px;height:16px}#w>.glb{top:40px;right:28px;width:44px;height:44px;font-size:40px}}</style>';
        const k3=doc.lastIndexOf('</body>'); doc=k3<0?doc+t3:doc.slice(0,k3)+t3+doc.slice(k3); }
      doc=doc.replace('<head>',()=>'<head><style>'+(o.zoom!==1?'html{zoom:'+o.zoom+'}':'')+(surPC()?'':':root{--dz:'+(poseRang({},'cours',rangSite()).taille*TEXTE_DIAGRAMME_TEL*surplusTel()).toFixed(3)+'!important}')+'.xpl{font-size:calc(20.5px * var(--z))!important}'+'.xpl p,.xpl li,.crd-d{text-align:left!important;-webkit-hyphens:manual!important;hyphens:manual!important}</style>');
      const k=doc.lastIndexOf('</body>');
      doc=k<0?doc+SANS_TAILLE_DIAGRAMME:doc.slice(0,k)+SANS_TAILLE_DIAGRAMME+doc.slice(k);
    }
    if(o.genre==='cours'||o.genre==='diagramme'){
      const r=await REFS();
      if(r){const k=doc.lastIndexOf('</body>');doc=k<0?doc+r:doc.slice(0,k)+r+doc.slice(k);}
    }
    const docPolices=doc;
    doc=await policesDedans(doc);
    f.srcdoc=doc;
    f.style.visibility='hidden';
    /* le cadre se glisse sous le cercle de chargement, qui le couvre jusqu'au bout */
    acts.parentNode.insertBefore(f,attente||acts);
    if(DEFILE_PAGE&&o.genre==='cours'){const b=poseBarreDehors(f,doc,docPolices);acts.parentNode.insertBefore(b,attente||acts);animeBarreDehors(b);}
  }
