  /* ── LA TAILLE DU TEXTE EST CELLE DU SITE ──
     (Emmanuel : « un seul réglage ») Étude suit la taille du texte choisie
     pour tout le site (« Mon compte » ou « Connexion »), gardée sur
     l'appareil, de 85 % à 150 %. Les moteurs de cours-html et de parcours-etude ne
     vont que jusqu'à 125 % : au-delà, le site agrandit lui-même, par un
     zoom du cadre sur ordinateur, par le texte sur téléphone (voir AU-DELÀ
     DE 125 %, SUR TÉLÉPHONE). Le parcours, fait de grands titres plutôt que de longs textes,
     se tient plus petit que les cours (Emmanuel : « la page est trop
     zoomée ») : trois crans plus bas, et, sur ordinateur, la page entière
     sous son propre zoom (voir ZOOM_PARCOURS). Sur téléphone, le parcours n'a pas de zoom : sur
     l'iPhone, le zoom élargit la page sans réduire le texte, et le
     parcours n'y avait pas la même taille que l'onglet « Vues
     d'ensemble » (Emmanuel : « quand on passe de cours à vue d'ensemble,
     le zoom change »).
     Le réglage que gardait Étude avant (« _reglages », en crans depuis le
     plus grand) devient, une seule fois, celui du site s'il n'en a pas. */
  const CRANS_COURS=[.85,.925,1,1.08,1.16,1.25], CRANS_PARCOURS=[.9,1,1.1,1.2,1.3];
  const cleTaille=()=>{try{return (matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:720px)').matches)?'lv_taille_mobile':'lv_taille_pc';}catch(_){return 'lv_taille_pc';}};
  function tailleSite(){
    let v=NaN;
    try{v=parseFloat(localStorage.getItem(cleTaille())||localStorage.getItem('lv_taille'));}catch(_){}
    if(!(v>0)){
      const r=parseInt(lLit('taille','_reglages')||'',10);
      v=r>=0&&r<CRANS_COURS.length?CRANS_COURS[CRANS_COURS.length-1-r]:1;
      if(r>=0)poseTailleSite(v);
    }
    return v;
  }
  function poseTailleSite(v){
    try{localStorage.setItem(cleTaille(),String(v));}catch(_){}
    document.documentElement.style.setProperty('--lvz',v);
  }
  /* le cran des moteurs (compté depuis le plus grand cran des cours) et
     l'agrandissement que le site ajoute au-delà de 125 % */
  function rangSite(){
    const v=Math.min(tailleSite(),1.25);
    let i=0; CRANS_COURS.forEach((c,j)=>{if(c<=v+1e-6)i=j;});
    return CRANS_COURS.length-1-i;
  }
  /* ── SUR ORDINATEUR, LES COURS SONT UN PEU PLUS GRANDS ──
     Un cours, sur ordinateur, se montre tout entier un peu agrandi (textes,
     cadres, marges, comme le zoom du navigateur à 133 %), indépendamment de
     la taille du texte (Emmanuel : « je suis obligé de mettre mon
     navigateur à 110 % pour être à l'aise », puis, deux fois, « augmente
     le zoom des cours de 10 pour cent »). Le téléphone n'est pas
     concerné. */
  const surPC=()=>cleTaille()==='lv_taille_pc';
  const zoomPour=genre=>surPC()?(genre==='parcours'?ZOOM_PARCOURS:genre==='diagramme'?ZOOM_DIAGRAMME_PC:genre==='cours'?ZOOM_COURS_PC:1)*Math.max(1,tailleSite()/1.25):1;
  /* ── AU-DELÀ DE 125 %, SUR TÉLÉPHONE ──
     Sur ordinateur, au-delà de 125 %, le site agrandit le cadre entier
     (zoom). Sur téléphone, il n'y a jamais de zoom : sur l'iPhone, le zoom
     élargit la page sans agrandir le texte, si bien que le réglage du site
     n'y faisait rien. Le site agrandit donc le texte lui-même, par la
     taille que chaque moteur donne à son texte (--z pour les cours et le
     parcours, --dz pour les diagrammes), pour qu'un seul réglage vaille
     partout (Emmanuel : « ça fait bien sur 1 avec tout le site ? »). */
  const surplusTel=()=>surPC()?1:Math.max(1,tailleSite()/1.25);
  const texteTel=genre=>{const f=surplusTel();if(f===1||(genre!=='cours'&&genre!=='parcours'))return '';const e=poseRang({},genre,rangSite());return '<style>:root{--z:'+((genre==='parcours'?e.z:e.taille)*f).toFixed(3)+'!important}</style>';};
  const DECALAGE_PARCOURS=3, ZOOM_PARCOURS=1.1725, ZOOM_COURS_PC=1.331;
  /* un diagramme se montre plus petit qu'un cours : à taille égale, ses
     titres en capitales espacées et sa police paraissent plus gros.
     Sur ordinateur, tout le diagramme a un zoom de 102,85 % (85 % agrandis
     de 10 %, puis encore de 10 % : Emmanuel : « diagramme 110 », puis
     « augmente le zoom des cours et des diagrammes de 10 pour cent »). Sur téléphone, il n'a
     aucun zoom : seul son texte est réduit, dans la proportion qu'avait le
     diagramme sur ordinateur à 85 % par rapport au cours agrandi à 110 % (le
     cours, agrandi depuis, n'y change rien) (Emmanuel : « trouve l'équivalent
     de PC pour mobile »), par la taille que le moteur donne à tout son texte :
     le téléphone ne suit donc pas l'agrandissement de l'ordinateur. Le
     zoom, sur l'iPhone, élargit la mise en page sans réduire le texte ;
     réduire le texte seul se voit pareil partout. */
  const ZOOM_DIAGRAMME_PC=1.0285, TEXTE_DIAGRAMME_TEL=.85/1.1;
  /* ── PAS DE BARRE DE PROGRESSION DANS LE PARCOURS ──
     Le parcours se lit sans barre de progression (Emmanuel l'a retirée) :
     le site masque, dans le cadre, celle que dessine le moteur du parcours.
     L'état de chaque sujet reste affiché sur le sujet lui-même. */
  const SANS_BARRE='<style>#w .prg{display:none!important}</style>';
  /* ── PAS DE RÉGLAGE DE TAILLE DANS ÉTUDE ──
     La taille du texte ne se règle qu'à un endroit, pour tout le site
     (Emmanuel : « si c'est un seul réglage, supprime l'option dans
     Étude ») : le site masque, dans le cadre, le A− / A / A+ que dessinent
     les moteurs, au pied du parcours et dans les réglages de chaque cours
     (le bouton « Enregistrer » des cours reste). */
  const SANS_TAILLE_PARCOURS='<style>#w .pied{display:none!important}</style>';
  const SANS_TAILLE_COURS='<style>.rgl .tz{display:none!important}</style>';
