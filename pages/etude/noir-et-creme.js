  /* ── LES COURS EN NOIR ET CRÈME ──
     Le moteur des cours donne à chaque leçon une couleur (du violet au
     rouge) et en tire ses dégradés. Dans Étude, tout passe à la crème, la
     couleur d'accent du site, comme le parcours (Emmanuel : « il faut aussi
     supprimer les couleurs des cours »), dans la crème forte du site
     (#d3ae6a, --h-or-fort), celle des éléments moyens et grands : la crème
     d'accent paraît presque blanche sur un grand titre (Emmanuel : « il
     faut augmenter un peu la couleur », « encore un peu »). Les grands
     chiffres des parties du parcours, sur ordinateur, et les diagrammes
     (ci-dessous) prennent la même ; les petits repères gardent la crème
     d'accent. Le titre de la leçon, les mots
     clés et l'étiquette « Pour commencer » la portent aussi, sans quoi le moteur leur donnerait du blanc. Les fichiers de cours restent tels
     quels : seule la couleur affichée change. */
  /* ── LES DIAGRAMMES EN NOIR ET CRÈME ──
     Les couleurs vives d'un diagramme passent à la crème au moment où Étude
     l'ouvre (Emmanuel : « supprimer les couleurs des cours et diagrammes »),
     le fichier restant tel quel : la palette des blocs du moteur, la couleur
     posée sur un bloc et chaque couleur vive des figures. Seules restent les
     couleurs qui portent un sens dans un dessin ou un schéma (Emmanuel :
     « pas tout supprimer », « peut-être pas tout non plus dans les schémas »),
     décidées diagramme par diagramme dans parcours/couleurs-diagrammes.json
     (COULEURS_DIAG) : « garder » la laisse, « blanc » la change en blanc
     atténué, pour qu'une opposition de deux choses reste lisible face à la
     crème. Le gris, le blanc et le noir ne bougent pas. Les titres des
     sections restent blancs, non crème (Emmanuel : « les titres de section
     des diagrammes ne doivent pas être en accent »). */
  const CREME_RGB=[211,174,106],BLANC_RGB=[200,200,200];
  const vive=(r,g,b)=>{const M=Math.max(r,g,b)/255,m=Math.min(r,g,b)/255,l=(M+m)/2,d=M-m;if(!d)return false;const sat=d/(1-Math.abs(2*l-1));return sat>.25&&l>.15&&l<.92;};
  const hexDe=(r,g,b)=>'#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
  function recolore(doc,fichier){
    const regle=(typeof COULEURS_DIAG==='object'&&COULEURS_DIAG&&COULEURS_DIAG[fichier])||{};
    const garde=new Set((regle.garder||[]).map(c=>String(c).toLowerCase().replace(/\s+/g,'')));
    const blanc=new Set((regle.blanc||[]).map(c=>String(c).toLowerCase().replace(/\s+/g,'')));
    const vers=cle=>blanc.has(cle)?BLANC_RGB:CREME_RGB;
    /* « &#160; » et les autres entités numériques ne sont pas des couleurs */
    const hex=t=>t.replace(/(&?)#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g,(x,amp,h)=>{if(amp)return x;const H=h.length===3?h.replace(/./g,'$&$&'):h,r=parseInt(H.slice(0,2),16),g=parseInt(H.slice(2,4),16),b=parseInt(H.slice(4,6),16),cle=x.toLowerCase();
      if(!vive(r,g,b)||garde.has(cle))return x;return hexDe(...vers(cle));});
    const rgb=t=>t.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g,(x,r,g,b)=>{const cle='rgb('+(+r)+','+(+g)+','+(+b)+')';
      if(!vive(+r,+g,+b)||garde.has(cle))return x;const c=vers(cle);return x.replace(/\(\s*\d+\s*,\s*\d+\s*,\s*\d+/,'('+c.join(','));});
    doc=doc.replace(/var PAL=\[[^\]]*\]/,"var PAL=['#d3ae6a']");
    /* ce qui s'ouvre (une carte, un élément, une section) ne porte plus de
       trait vertical à gauche : comme les notes de la Bible et la page d'une
       note, il se pose sur une bande du gris à peine marqué des lignes de
       titre des cadres de Mémoriser, le même partout sur le site (Emmanuel :
       « cette vignette est aussi dans les diagrammes », « le gris doit être
       le même partout ») */
    doc=doc.replace('</head>','<style>.sct{color:#fff!important}html:root{--bar:0 0 0 transparent}html .crd.xo>.crd-b{background:linear-gradient(rgba(255,255,255,.045),rgba(255,255,255,.045)),#000}</style></head>');
    const a=doc.indexOf('<template id="contenu">'),b=a<0?-1:doc.indexOf('</template>',a);
    if(a<0||b<0)return doc;
    return doc.slice(0,a)+rgb(hex(doc.slice(a,b)))+doc.slice(b);
  }
  /* La question de départ d'une leçon (« Pour commencer ») se pose, avec
     son étiquette et son texte, sur une bande du gris à peine marqué des
     lignes de titre des cadres (le même partout sur le site), sans
     trait à gauche, comme une note de la Bible ; la question prend la
     police des titres du cours (piste A, choix d'Emmanuel). Voir CREME_COURS.
     La leçon où l'on est, dans le sommaire, se reconnaît à son fond éclairé,
     sans trait à gauche (Emmanuel : pas de trait de sélection). Trois traits
     de moins dans un cours (Emmanuel) : le trait sous le
     sous-titre de l'ouverture, avec sa marge ; le petit carré devant
     « Bilan », dans le sommaire, et le filet droit sous celui du titre de la
     leçon, en haut des objectifs et prérequis, avec la marge qu'il
     ménageait : le titre garde son seul trait qui s'éteint vers la droite,
     et les objectifs suivent à la distance ordinaire. Le texte suivi
     d'une leçon s'étend sur toute la largeur de la leçon, jusqu'au bord
     droit des encadrés : il ne laisse plus de marge à droite, et la page
     paraît centrée (Emmanuel : « texte à la largeur des encadrés »). La
     barre du haut a un fond plein, de la couleur de la page : le texte ne
     se devine pas dessous (Emmanuel : « la barre ne doit pas être
     transparente, ni floue ou quoi que ce soit ») */
  const RETOUCHES_COURS='<style>.col{max-width:none!important}#barre{background:#0a0a0a!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.bnr-fil{display:none!important}#som .se.on{box-shadow:none!important}#som .se.sx .carre{display:none!important}.ouvl{box-shadow:none!important;padding-top:0!important}</style>';
