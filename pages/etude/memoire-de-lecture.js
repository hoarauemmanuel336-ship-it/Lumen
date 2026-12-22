  /* ── LE CERCLE DE CHARGEMENT ──
     Le cercle blanc du site tourne au milieu de l'écran noir tant que le
     parcours ou le cours n'est pas dessiné : à l'arrivée sur la page, et à
     chaque cours ouvert. Il s'efface en fondu quand le cadre a fini de
     construire sa page. */
  const attente=document.getElementById('et-charge');
  const attend=()=>{ if(attente)attente.classList.remove('fini'); };
  /* une page dessinée par Étude même (choix des cours, vues d'un thème)
     reste invisible, sous le cercle s'il est là, jusqu'à ce que ses polices
     soient prêtes (deux secondes et demie au plus) : pas de police de
     secours à l'écran */
  const finQuandPolices=o=>{
    if(o.f)o.f.style.visibility='hidden';
    let fait=false; const fin=()=>{ if(fait)return; fait=true; if(o.f)o.f.style.visibility=''; if(OUVERT===o&&attente)attente.classList.add('fini'); };
    try{ void document.body.offsetHeight; document.fonts.ready.then(fin,fin); }catch(_){ fin(); }
    setTimeout(fin,2500);
  };
  /* Un cadre neuf reste invisible jusque-là : le cercle met un instant à
     couvrir l'écran, et un cours déjà gardé par l'appareil se dessinerait
     au travers (Emmanuel : « ça affiche brièvement la leçon sur laquelle
     je vais tomber »). Il paraît quand le cercle s'efface, sa page, sa
     place et ses polices posées (voir prete). */
  const finAttente=o=>{
    if(!attente||OUVERT!==o)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
      if(OUVERT!==o)return;
      if(o.f&&o.f.tagName==='IFRAME'&&!o.doux)o.f.style.visibility='';
      attente.classList.add('fini');
      o.visible=true;
      if(o.attendPre)prepareComplet(o);
    },120)));
  };
  /* le contenu est prêt à paraître : son état et sa place lui sont rendus
     (rendu) et ses polices chargées (polices) */
  /* les polices propres à Étude (celles des pages du choix des cours et
     des vues d'un thème) se chargent dès l'arrivée, pour être prêtes
     quand on ouvre ces pages depuis le parcours */
  try{ document.fonts.forEach(f=>{ if(/^["']?LV /.test(f.family))f.load().catch(()=>{}); }); }catch(_){}
  const prete=o=>{ if(o.polices&&o.rendu){finAttente(o);reveleDoux(o);} };

  /* ── LA MÉMOIRE DE LECTURE ──
     Pour le parcours et pour chaque fichier de cours, l'état du contenu (page atteinte, sections ouvertes, réglages),
     la place de lecture et la progression vivent dans le stockage de
     l'appareil et dans l'espace du compte (users/…/etude_lecture/…),
     chaque valeur avec son heure ; à l'ouverture, la plus récente
     l'emporte. L'écriture vers le compte est groupée et part aussitôt
     quand la page se cache ou se quitte.
     La copie de l'appareil est rangée sous le compte connecté, et à part
     pour qui n'est pas connecté : sur un navigateur partagé, chacun garde
     sa progression et sa place de lecture, sans reprendre celles d'un
     autre. */
  const LECT={att:{},minuteur:0,uid:''};
  const cleL=(q,id)=>'lv_etu_'+(LECT.uid?LECT.uid+'_':'v_')+q+'_'+id;
  const lLit=(q,id)=>{try{return localStorage.getItem(cleL(q,id));}catch(_){return null;}};
  const lMaj=(q,id)=>parseInt(lLit(q+'maj',id)||'0',10)||0;
  function lPose(q,id,val,maj){
    try{localStorage.setItem(cleL(q,id),val);localStorage.setItem(cleL(q+'maj',id),String(maj));}catch(_){}
  }
  /* Les copies gardées avant ce rangement, sans compte, appartiennent au
     seul qui se servait alors du site, Emmanuel : le premier compte qui se
     connecte sur l'appareil les reprend, puis elles s'effacent. */
  function reprendAnciennes(uid){
    try{
      const re=/^lv_etu_((?:etat|pos|prog|taille|blocs|dernier|places)(?:maj)?_.+)$/, cles=[];
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(re.test(k))cles.push(k);}
      cles.forEach(k=>{
        const n='lv_etu_'+uid+'_'+re.exec(k)[1];
        if(localStorage.getItem(n)===null)localStorage.setItem(n,localStorage.getItem(k));
        localStorage.removeItem(k);
      });
    }catch(_){}
  }
  const lecDoc=id=>firebase.firestore().doc('users/'+LECT.uid+'/etude_lecture/'+id);
  function garde(q,id,val){
    const t=Date.now();
    lPose(q,id,val,t);
    if(!LECT.uid)return;
    const a=LECT.att[id]||(LECT.att[id]={});
    a[q]=val; a[q+'Maj']=t;
    clearTimeout(LECT.minuteur);
    LECT.minuteur=setTimeout(pousse,1500);
  }
  function pousse(){
    clearTimeout(LECT.minuteur); LECT.minuteur=0;
    if(!LECT.uid)return;
    const att=LECT.att; LECT.att={};
    Object.keys(att).forEach(id=>{ lecDoc(id).set(att[id],{merge:true}).catch(()=>{}); });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden')pousse(); });
  window.addEventListener('pagehide',pousse);
  let compte=(typeof qaCompte==='function'?qaCompte():Promise.resolve(null))
    .then(u=>{ if(u){reprendAnciennes(u.uid); LECT.uid=u.uid; pousse();} else compteTardif(); return u; }).catch(()=>{compteTardif();return null;});
  /* ── LE COMPTE QUI ARRIVE EN RETARD ──
     Sur une connexion très lente, le compte peut se faire connaître après
     les cinq secondes que la page lui laisse : Étude s'est alors ouverte
     sans compte, sur le premier cours du thème. La page continue de guetter
     le compte (une minute au plus) ; dès qu'il arrive, sa copie devient
     celle de la page, et ce qui est ouvert se rouvre avec elle, au cours et
     à la place du lecteur (Emmanuel : au F5, « ça me renvoie au cours 1 »).
     Le parcours gardé derrière un cours se refera à son tour. */
  function compteTardif(){
    const fin=Date.now()+60000;
    (function guette(){
      if(LECT.uid)return;
      if(window.firebase&&firebase.auth&&firebase.apps&&firebase.apps.length){
        const off=firebase.auth().onAuthStateChanged(u=>{
          if(!u||LECT.uid)return;
          try{off&&off();}catch(_){}
          reprendAnciennes(u.uid); LECT.uid=u.uid; compte=Promise.resolve(u); pousse();
          if(typeof PARC!=='undefined'&&PARC&&PARC!==OUVERT){try{PARC.f.remove();}catch(_){} PARC=null;}
          const o=OUVERT;
          if(!o||['cours','parcours','diagramme'].indexOf(o.genre)<0)return;
          if(o.genre==='parcours'&&PARC===o)PARC=null;
          jette(o); OUVERT=null;
          montre(o.ancre||'',o.ancre?o.lettre:'');
        });
        return;
      }
      if(Date.now()<fin)setTimeout(guette,500);
    })();
  }
  function rapatrie(ids){
    /* rend la liste de ce qui a changé (« identifiant:valeur ») */
    const ch=[];
    const lu=compte.then(u=>{
      if(!u)return ch;
      return Promise.all(ids.map(id=>lecDoc(id).get().then(sn=>{
        if(!sn.exists)return;
        const d=sn.data()||{};
        ['etat','pos','prog','taille','blocs','dernier','places'].forEach(q=>{
          const m=+d[q+'Maj']||0;
          if(typeof d[q]==='string'&&m>lMaj(q,id)){lPose(q,id,d[q],m);ch.push(id+':'+q);}
        });
      }).catch(()=>{}))).then(()=>ch);
    });
    /* hors ligne, on n'attend pas plus de deux secondes et demie */
    return Promise.race([lu,new Promise(r=>setTimeout(r,2500))]);
  }
  const litJson=(q,id)=>{try{return JSON.parse(lLit(q,id)||'null');}catch(_){return null;}};

