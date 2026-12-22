  /* ── LES VUES D'ENSEMBLE ──
     À côté du parcours, un onglet « Vues d'ensemble » (Emmanuel : « un
     onglet à part dans Étude ») range les diagrammes et les vidéos qui
     donnent la vue d'ensemble de chaque thème, par paires (un diagramme et
     sa vidéo), bloc par bloc et thème par thème, selon le découpage de
     documentation/diagrammes-videos.md. La liste est le catalogue
     (DIAGRAMMES, d'après parcours/diagrammes.json, pris dans la page ou
     dans le coffre, voir LES DONNÉES D'ÉTUDE) ; une paire qui n'est pas
     encore faite s'annonce « à venir ». C'est un onglet du parcours
     lui-même (« #v », voir LES VUES D'ENSEMBLE, DANS LE PARCOURS MÊME) :
     le même parcours, avec d'autres contenus. Un diagramme
     s'ouvre en plein écran comme un cours (« #d/fichier »), servi par le
     coffre (/parcours/diagrammes/) ; comme le parcours, il ne garde pas
     l'endroit où on l'a quitté et se rouvre en haut, tout replié ; il a le
     zoom et la taille du texte des cours.
     Les deux onglets se nomment « Cours » et « Vues d'ensemble » : le
     parcours est le nom du plan (Emmanuel : « au lieu de dire parcours dit
     cours »). */
  const SANS_TAILLE_DIAGRAMME='<style>.rgl-bas{display:none!important}</style>';
  function ouvreVues(){
    if(vuesDuLien())return;
    history.pushState(pas('vues'),'','#v');
    montre();
  }
  function ouvreDiagramme(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f))return;
    history.pushState(pas('diagramme'),'','#d/'+encodeURIComponent(f));
    montre();
  }
  /* ── LES VIDÉOS ──
     Une vidéo est une page qui porte son film, sa voix et son propre
     lecteur (skill video-animee) : elle s'ouvre en plein écran telle
     quelle, servie par le coffre (/parcours/videos/), sans le zoom ni la
     taille du texte des cours, que son lecteur règle lui-même. Elle peut
     passer en plein écran et faire basculer le téléphone en largeur. Le
     bandeau d'Étude (retour, Bible, IA) monte en haut de l'écran pendant
     la vidéo, pour laisser libre la barre de lecture du film, en bas. */
  function ouvreVideo(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f))return;
    history.pushState(pas('video'),'','#vi/'+encodeURIComponent(f));
    montre();
  }
  function montreVideo(f){
    let titre='Vidéo',theme=null;
    for(const b of VUES_BLOCS())for(const t of b.themes)for(const p of t.paires)if(p.video===f){titre=p.titre;theme=t;}
    const o={id:'vi_'+f.replace(/\.html$/,''),genre:'video',fichier:f,titre};
    const v=document.createElement('iframe');
    v.className='res-plein et-video-f';
    v.setAttribute('sandbox','allow-scripts allow-same-origin allow-orientation-lock allow-popups allow-popups-to-escape-sandbox');
    v.setAttribute('allow','fullscreen; autoplay; screen-wake-lock');
    v.setAttribute('allowfullscreen','');
    v.setAttribute('referrerpolicy','no-referrer');
    v.setAttribute('title',titre);
    v.src='/parcours/videos/'+encodeURIComponent(f);
    o.code='<h1>'+esc(titre)+'</h1>'+(theme?'<p>Vidéo du thème « '+esc(theme.titre)+' » d’Étude.</p>':'');
    o.f=v;
    OUVERT=o;
    document.body.classList.add('et-video');
    acts.parentNode.insertBefore(v,attente||acts);
    attend();
    const fin=()=>{ if(OUVERT===o&&attente)attente.classList.add('fini'); };
    v.addEventListener('load',fin,{once:true});
    setTimeout(fin,25000);
  }
