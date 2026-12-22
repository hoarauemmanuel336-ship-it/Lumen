  /* ── LES LIENS EN ATTENTE ──
     Un cours peut renvoyer à un sujet du parcours avant que son cours soit
     écrit. Le lien se résout ici, d'après les liens du parcours vers les
     cours (parcours/cours.json, posé par la fabrication) : il s'ouvre dès
     que le cours existe, et en attendant un mot bref le dit. */
  function ouvreSujet(cle){
    const u=(typeof LIENS_COURS==='object'&&LIENS_COURS)?LIENS_COURS[cle]:'';
    if(u){const [n,a]=String(u).split('#');ouvreCours(n,a||'');return;}
    avis('Ce cours n’est pas encore écrit.');
  }
  let avisMin=0;
  function avis(t){
    let e=document.getElementById('et-avis');
    if(!e){e=document.createElement('div');e.id='et-avis';e.className='et-avis';e.setAttribute('role','status');document.body.appendChild(e);}
    e.textContent=t;void e.offsetWidth;e.classList.add('vu');
    clearTimeout(avisMin);avisMin=setTimeout(()=>e.classList.remove('vu'),2600);
  }
  window.addEventListener('popstate',()=>montre());
  /* ── LE RETOUR ──
     Chaque pas d'Étude dans l'historique porte son rang depuis l'arrivée
     sur la page (« i ») et la marque de la page qui l'a posé (« doc »).
     · Hors du parcours, le retour remonte d'un pas. Si ce pas a été posé
       par cette page même, l'historique s'en charge (le retour du
       téléphone fait pareil). Sinon (page rechargée, ou rouverte par le
       téléphone après un temps), remonter dans l'historique rechargerait
       toute la page et refermerait le bandeau : le retour se fait alors
       sur place, vers le parent de ce qu'on regarde (un cours → le choix
       des cours de son thème, un diagramme → la page des vues de son
       thème, puis le parcours).
     · Depuis le parcours, le retour quitte Étude d'un seul geste, en
       sautant tous ses pas, vers la page du site d'où l'on venait ; si
       l'on venait d'Étude elle-même, ou d'ailleurs, vers l'accueil
       (Emmanuel : le retour faisait « un va-et-vient entre les pages
       d'Étude » au lieu de ramener à l'accueil). */
  const DOC=Math.random().toString(36).slice(2);
  const rang=()=>(history.state&&+history.state.i)||0;
  const dIci=()=>!!(history.state&&history.state.doc===DOC);
  const pas=g=>({etude:g,i:rang()+1,doc:DOC});
  const surPlace=g=>({etude:g,i:rang(),doc:(history.state&&history.state.doc)||''});
  function parentDuLien(){
    const h=location.hash||'';
    if(/^#c\//.test(h)){const f=fichierDuLien();return f&&typeof THEMES_COURS==='object'&&THEMES_COURS[f]?{h:'#t/'+encodeURIComponent(f),g:'choix'}:{h:'',g:null};}
    if(/^#d\//.test(h)){const f=diagrammeDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.diagramme===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#vi\//.test(h)){const f=videoDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.video===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#au\//.test(h)){const f=audioDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.audio&&p.audio.fichier===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#vt\//.test(h))return {h:'#v',g:'vues'};
    return {h:'',g:null};
  }
  function retour(){
    if(horsParcours()){
      if(dIci()&&['cours','choix','vues','diagramme','video','audio'].indexOf(history.state.etude)>=0){history.back();return;}
      const p=parentDuLien();
      history.replaceState(surPlace(p.g),'',location.pathname+location.search+p.h);
      montre();return;
    }
    pousse();
    let r=null;try{r=new URL(document.referrer);}catch(e){}
    const n=rang()+1;
    if(r&&r.origin===location.origin&&!/^\/etude(\.html)?$/.test(r.pathname)&&history.length>n)history.go(-n);else location.href='/';
  }
  document.getElementById('et-retour').onclick=retour;
  document.getElementById('et-bible').onclick=function(){
    if(window.LVBible&&typeof window.LVBible.bascule==='function')window.LVBible.bascule();
  };
  /* ── LA PLACE DU CONTENU POUR L'IA ──
     Un cours, un diagramme ou le parcours se retrouvent à leur adresse :
     la conversation gardée retient cette place, et, reprise depuis « Mes
     questions », relit le contenu pour que l'IA en ait de nouveau tout le
     texte ; rangé puis rappelé, le panneau retombe aussi sur la
     conversation du même contenu. Les listes (choix d'un cours, vues
     d'ensemble) n'ont pas de place à retenir. */
  function refIA(o){
    if(!o||['cours','diagramme','parcours'].indexOf(o.genre)<0)return null;
    const adresse=o.genre==='parcours'?PARCOURS:o.morceau?'/parcours/cours/'+encodeURIComponent(o.morceau):o.adresse;
    return {col:'etude',id:o.id+(o.lettre?'.'+o.lettre:''),adresse};
  }
  document.getElementById('et-ia').onclick=function(){
    if(typeof qaReprend!=='function'||!OUVERT)return;
    qaReprend({texte:'',contexte:'',source:OUVERT.titre||'',espece:({cours:'un cours',choix:'une liste de cours',vues:'la liste des vues d’ensemble',diagramme:'un diagramme'})[OUVERT.genre]||'un parcours',ref:refIA(OUVERT)},OUVERT.code||'');
  };
  /* le bandeau se tient replié derrière trois points (commun/cadre.js) */
  lvRepliBandeau(acts);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!document.querySelector('#bp-pan.on')&&!document.documentElement.classList.contains('qa-ouvert'))retour();
  });
  /* ── L'ADRESSE D'ARRIVÉE ──
     Venue d'un nouvel onglet, l'adresse peut viser un endroit d'un cours
     (« #c/fichier/ancre ») ou un sujet du parcours (« #s/sujet ») : on y va,
     puis l'adresse redevient celle du cours seul, pour que le retour et le
     rechargement se comportent comme d'habitude. */
  (function(){
    const s=/^#s\/([A-Za-z0-9._-]{1,120})$/.exec(location.hash||'');
    let manque=false;
    if(s){
      const u=String((typeof LIENS_COURS==='object'&&LIENS_COURS&&LIENS_COURS[s[1]])||'');
      const [n,a]=u.split('#');
      manque=!n;
      history.replaceState(surPlace(null),'',location.pathname+location.search+(n?'#c/'+encodeURIComponent(n)+(a?'/'+a:''):''));
    }
    const a=ancreDuLien(), n=fichierDuLien();
    if(a&&n)history.replaceState(surPlace(null),'',location.pathname+location.search+'#c/'+encodeURIComponent(n));
    /* ── UN COURS ROUVERT PAR LE RECHARGEMENT ATTEND LE COMPTE ──
       La page et la place d'un cours, et le cours du thème où l'on était,
       se lisent dans la copie de l'appareil rangée sous le compte. Rouvert
       par le rechargement (F5), un cours ou le choix des cours d'un thème
       attend donc que le compte se fasse connaître (un peu plus d'une
       seconde au plus, sous le cercle de chargement) : lu trop tôt, dans la
       copie sans compte, le cours tombait sur le premier cours du thème et
       y écrivait sa place, à la place de celle du lecteur (Emmanuel : « ça
       s'enregistre bien […] sauf quand on appuie sur F5 »). Le parcours
       n'attend pas : il s'ouvre en haut, sans place gardée. */
    const ouvre=()=>montre(a&&n?a:'');
    if(n||themeDuLien())Promise.race([compte,new Promise(r=>setTimeout(r,1200))]).then(ouvre);
    else ouvre();
    if(manque)avis('Ce cours n’est pas encore écrit.');
  })();
})();
