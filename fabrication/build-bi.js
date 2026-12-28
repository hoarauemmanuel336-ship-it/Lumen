/* ============================================================
   LUMEN : fabrication du site
   Fabrique l'accueil et la page 404 (leur CSS de base vient de
   pages/accueil.html) et la page Étude, complète les autres pages
   (Bible, Mémoriser) avec la barre, le pied et
   l'habillage communs, découpe les deux Bibles par livre, puis passe la
   main à publication.js.
   ============================================================ */
const fs = require('fs');
const path = require('path');

/* ── LES DOSSIERS DU DÉPÔT ──
   Ce fichier vit dans fabrication/ et travaille depuis la racine du dépôt,
   où il trouve pages/ (les pages), habillage/ (l'apparence), commun/ (le
   fonctionnement partagé), contenu/ (les Bibles et les réglages) et racine/
   (les fichiers servis tels quels à la racine du site). Le site fabriqué
   sort dans site/. */
process.chdir(path.join(__dirname, '..'));
const PAGES = 'pages/', RACINE = 'racine/', CONTENU = 'contenu/';

/* La page d'accueil est pages/accueil.html ; l'ancien nom de brouillon
   reste reconnu. */
const SRC = process.argv[2] || ['accueil.html', 'index__48_.html'].map(f => PAGES + f).find(f => fs.existsSync(f)) || PAGES + 'accueil.html';
const OUT = process.argv[3] || 'site';

/* ── LES MOTEURS DE RECHERCHE ──
   contenu/referencement.json dit si le site s'ouvre aux moteurs de
   recherche (« ouvert ») et son adresse. Fermé, tout le site leur demande
   de ne rien retenir (balise des pages, robots.txt, en-têtes posés par
   _headers et par le passage du coffre). Ouvert, ces interdictions
   tombent et robots.txt donne le plan du site. C'est l'unique
   interrupteur : il est ouvert depuis que le site est public. */
const REF = JSON.parse(fs.readFileSync(CONTENU + 'referencement.json', 'utf8'));
const ADRESSE = String(REF.adresse || '').replace(/\/+$/, '');
const src = fs.readFileSync(SRC, 'utf8');
const css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>')).replace(/—/g, '-');

/* ── FEUILLE COMMUNE ──
   lumen-commun.css est posée dans chaque page, après la feuille propre de la
   page et avant la couleur d'accent : ce qu'elle dit vaut partout à la fois. */
let COMMUN_CSS = '';
try { COMMUN_CSS = fs.readFileSync('habillage/lumen-commun.css', 'utf8'); } catch (e) { console.warn('lumen-commun.css absente'); }
const COMMUN_TAG = COMMUN_CSS ? '<style id="lumen-commun">' + COMMUN_CSS + '</style>' : '';
/* ── L'HABILLAGE ──
   habillage/commun.css pour ce qui se retrouve sur chaque page (barre,
   navigation, fenêtres, boutons, cartes, champs, pied), puis une feuille par
   page. Il est posé en dernier dans chaque page : il a le dernier mot sur
   l'apparence. La couleur d'accent (--or) vient de contenu/settings.json ;
   l'habillage en tire ses nuances. */
/* une page peut prendre plusieurs feuilles, dans l'ordre donné, séparées
   par une espace */
function habillage(nomPage) {
  let css = '';
  for (const f of ['habillage/commun.css', ...String(nomPage).split(' ').map(n => `habillage/${n}.css`)]) {
    if (fs.existsSync(f)) css += fs.readFileSync(f, 'utf8') + '\n';
  }
  return css ? '<style id="habillage">' + css + '</style>' : '';
}
/* Les polices sont servies par le site lui-même et déclarées dans
   habillage/commun.css, en « block » : le texte attend, invisible, sa vraie
   police au lieu de paraître dans une police de secours puis de changer sous
   les yeux (Emmanuel : « on voit les polices se mettre à jour »). Pour que
   cette attente soit courte, chaque page précharge, dès sa tête, chaque
   police qu'elle montre au premier écran (alphabet latin) : les trois de
   toutes les pages (lecture, interface, titres), et les italiques qu'elle
   affiche d'emblée. Une police préchargée que la page n'emploie pas ferait
   un avertissement : la liste se tient page par page. Les liens vers Google
   Fonts sont retirés. */
const PRECHARGE_BASE = ['literata-latin-normal', 'eb-garamond-latin-normal', 'cormorant-garamond-latin-normal'];
const PRECHARGE_PAGE = {
  accueil: ['literata-latin-italic', 'eb-garamond-latin-italic'],
  bible: ['literata-latin-italic', 'cormorant-garamond-latin-italic'],
  etude: ['literata-latin-italic'],
  memoriser: [],
  saints: [],
  'saints vie': ['literata-latin-italic'],
};
const prechargePour = nom => [...PRECHARGE_BASE, ...(PRECHARGE_PAGE[nom] || [])]
  .map(f => `<link rel="preload" href="/polices/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
const polices = (h, nom) => h.replace(/<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?/g, '').replace('</head>', prechargePour(nom) + '\n</head>');
/* ── FONCTIONNEMENT COMMUN ──
   Les fonctions partagées vivent dans commun/, un fichier par famille.
   Chaque page reçoit, avant son propre script, exactement les familles dont
   elle se sert, posées dans la page elle-même et non en fichiers à part :
   Mémoriser fonctionne hors ligne, et rien de plus n'est à mettre en cache. */
/* La conversation avec l'IA (question, ia-outils, versets) vit sur toutes
   les pages : l'icône de la barre du haut l'ouvre partout. Elle lit les
   pages de la bibliothèque dans le coffre R2, d'où « stockage » avec elle. */
const CONVERSATION = ['stockage', 'versets', 'ia-outils', 'question'];
/* La suppression du compte (commun/compte.js) se pose sur chaque page,
   sous « Déconnexion » de « Mon compte ». */
const COMPTE = ['compte'];
/* Les saints dans la loupe de la barre du haut, sur toutes les pages. */
const LOUPE = ['saints'];
const COMMUN_JS_PAGES = {
  'etude.html': [...CONVERSATION, ...COMPTE, ...LOUPE, 'cadre'],
  'bible.html': [...CONVERSATION, ...COMPTE, ...LOUPE],
  'memoriser.html': ['choix-verset', ...CONVERSATION, ...COMPTE, ...LOUPE],
  'index.html': [...CONVERSATION, ...COMPTE, ...LOUPE],
  'saints.html': [...CONVERSATION, ...COMPTE, ...LOUPE],
};
function communJS(page) {
  return (COMMUN_JS_PAGES[page] || []).map(nom => {
    const f = `commun/${nom}.js`;
    if (!fs.existsSync(f)) throw new Error(`${f} manquant : la page ${page} en a besoin`);
    return '<script data-commun="' + nom + '">' + fs.readFileSync(f, 'utf8') + '</scr' + 'ipt>';
  }).join('');
}
/* ── LE SAVOIR DE L'IA DU SITE ──
   Les règles d'écriture du site (ia/instructions.md, la partie générale des
   instructions personnalisées d'Emmanuel, sans ce qui ne vaut que pour son
   IA : voir CLAUDE.md, « Les mêmes règles pour tous ») valent pour tous :
   la conversation avec l'IA les reçoit. La
   fabrication les écrit dans un module que lit le serveur de l'IA
   (netlify/edge-functions/ia.js) ; Netlify assemble ce serveur après la
   fabrication, il prend donc toujours la version du dépôt.
   La méditation du jour passe en plus par la skill humaniser d'Emmanuel
   (ia/humaniser.md, copie de sa skill ; Emmanuel : « il faudra toujours
   faire passer un coup de /humaniser »). */
{
  const savoir = { instructions: '', humaniser: '' };
  try { savoir.instructions = fs.readFileSync('ia/instructions.md', 'utf8'); } catch (e) { console.warn('⚠ ia/instructions.md absent'); }
  try { savoir.humaniser = fs.readFileSync('ia/humaniser.md', 'utf8'); } catch (e) { console.warn('⚠ ia/humaniser.md absent'); }
  fs.mkdirSync('netlify/savoir', { recursive: true });
  fs.writeFileSync('netlify/savoir/savoir.js',
    '/* Fichier écrit par la fabrication (fabrication/build-bi.js) à partir de ia/ : ne pas le modifier à la main. */\n'
    + 'export const SAVOIR = ' + JSON.stringify(savoir) + ';\n');
  console.log("Savoir de l'IA : règles d'écriture du site");
}

/* La couleur d'accent (--or) se règle dans contenu/settings.json. */
let APPEARANCE_CSS = '';
if (fs.existsSync(CONTENU + 'settings.json')) {
  try {
    const st = JSON.parse(fs.readFileSync(CONTENU + 'settings.json', 'utf8'));
    const a = String(st.accent || '').trim();
    /* #e6d0a0 est la couleur d'accent par défaut des pages : la remettre n'est pas une personnalisation */
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(a) && a.toLowerCase() !== '#e6d0a0') {
      APPEARANCE_CSS = `:root{--or:${a};--or-pale:color-mix(in srgb,${a} 55%,#fff)}`;
      console.log('Apparence : couleur d\'accent personnalisée', a);
    }
  } catch (e) { console.warn('settings.json illisible, accent par défaut'); }
}

/* ---- textes de l'interface ---- */
const UI = {
  fr: {
    html: 'fr',
    notfound_text: "Cette page n'existe pas.",
    site_desc_home: "La Bible en deux traductions françaises, un parcours de cours pour découvrir la foi catholique, une méditation chaque jour et un outil pour apprendre les versets par cœur.",
    t_home: 'Lumen Veritatis · La foi catholique, la Bible et la méditation du jour', t_404: 'Page introuvable · Lumen Veritatis',
    search_placeholder: 'Rechercher…', search_empty: 'Rien trouvé pour',
  }
};

/* ---- préchargement des polices ---- */

const FIREBASE_HEAD = `<script>
/* Firebase à la demande : chargé après le rendu (ou à la première interaction). */
window.lvFB=function(){if(window.__lvFBP)return window.__lvFBP;window.__lvFBP=new Promise(function(res){var u=['app','auth','firestore'].map(function(n){return 'https://www.gstatic.com/firebasejs/10.7.1/firebase-'+n+'-compat.js';});(function next(i){if(i>=u.length){try{document.dispatchEvent(new Event('lv-fb-ready'));}catch(_){}res();return;}var s=document.createElement('script');s.src=u[i];s.onload=function(){next(i+1);};s.onerror=function(){res();};document.head.appendChild(s);})(0);});return window.__lvFBP;};
(function(){var go=function(){window.lvFB();};window.addEventListener('load',function(){setTimeout(go,600);});['pointerdown','keydown'].forEach(function(ev){window.addEventListener(ev,go,{once:true,passive:true});});})();
</scr`+`ipt>`;


/* ==== BARRE ET PIED CANONIQUES (source unique, toutes surfaces) ==== */
const BARRE_CSS = `
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
  html{scroll-behavior:auto!important}
}

a:focus-visible,button:focus-visible,[role="button"]:focus-visible,[tabindex]:focus-visible,summary:focus-visible{outline:1px solid var(--or,#e6d0a0);outline-offset:3px}
.ll-mob{display:none}
footer{border-top:1px solid rgba(231,224,207,.14);margin-top:40px;padding:48px 32px 56px;text-align:center;background:none}
footer .marque{font-family:'Cormorant Garamond',serif;letter-spacing:.34em;text-transform:uppercase;font-size:18px;padding-left:.34em;color:var(--parchemin,#ffffff)}
footer .verset-pied{margin-top:18px;font-style:italic;color:rgba(255,255,255,.55);font-size:17px;max-width:640px;margin-left:auto;margin-right:auto;line-height:1.7}
footer .verset-pied .ref-pied{font-style:normal;font-weight:600;color:rgba(255,255,255,.55)}
footer .copy{margin-top:22px;font-size:13px;letter-spacing:.08em;color:rgba(255,255,255,.45);font-family:'Cormorant Garamond',serif}
@media(max-width:720px){
  /* une fenêtre sans champ à remplir (information, confirmation) se centre ;
     un formulaire reste en haut, où le clavier ne le recouvre pas */
  .overlay:not(:has(input,textarea,select))>.modal{margin-top:auto;margin-bottom:auto}
}

/* ── BARRE D'ONGLETS DU TÉLÉPHONE ──
   --lv-bas porte sa hauteur : les pages y calent ce qui se pose au bas de
   l'écran (barre de sélection de la Bible). Barre
   du haut rangée, celle du bas se range avec elle : l'écran entier revient
   à la lecture. */
:root{--lv-bas:0px}
.nav-bas{display:none}
@media(max-width:720px){
  :root{--lv-bas:calc(58px + env(safe-area-inset-bottom,0px))}
  html.barre-rangee,html.panneau{--lv-bas:0px}
  html.panneau .nav-bas{display:none!important}
  body{padding-bottom:var(--lv-bas)}
  .nav-bas{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;position:fixed;left:0;right:0;bottom:0;z-index:55;height:var(--lv-bas);padding-bottom:env(safe-area-inset-bottom,0px);background:#000;border-top:1px solid rgba(231,224,207,.14)}
  html.barre-rangee .nav-bas{display:none}
  .nav-bas a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;color:rgba(255,255,255,.62);text-decoration:none;font-family:'EB Garamond',Georgia,serif;font-size:12.5px;letter-spacing:.02em;line-height:1;transition:color .25s;-webkit-tap-highlight-color:transparent;position:relative}
  .nav-bas a svg{width:22px;height:22px;display:block}
  .nav-bas a.actif{color:var(--or,#e6d0a0)}
  .nav-bas a.actif::before{content:'';position:absolute;top:-1px;left:22%;right:22%;height:1px;background:var(--or,#e6d0a0)}
  /* l'onglet Bible à gauche reste sur téléphone : il ouvre la Bible
     par-dessus la page, sans quitter ce qu'on lit (Emmanuel) ; son réglage
     reste dans « Mon compte » */
}
`;
/* L'état de la barre est lu avant le premier affichage : sinon la barre
   apparaîtrait le temps d'une image, puis la page sauterait en la repliant.
   Sur l'accueil, la barre s'ouvre toujours dépliée (choix d'Emmanuel) : la
   préférence « rangée » vaut pour les autres pages, et l'accueil la laisse
   intacte. */
/* ── LES RÉGLAGES DE « MON COMPTE », UNE SEULE SOURCE ──
   « Mon compte » existe en trois fenêtres (celle des pages assemblées ici,
   celle de la Bible, celle de Mémoriser). Leurs réglages ne s'écrivent
   qu'ici : la taille du texte, l'onglet Bible à gauche et la pause de la
   méditation, réservée au compte d'Emmanuel. La Bible et Mémoriser portent
   à leur place la marque <!--LV_COMPTE_REGLAGES-->, que la fabrication
   remplace, avec le fonctionnement des interrupteurs (COMPTE_JS). Un réglage
   ajouté ici paraît donc partout, et la fabrication s'arrête si une fenêtre
   en manque un (Emmanuel : « que ce genre d'erreur ne se reproduise plus »). */
const COMPTE_REGLAGES = `<div class="ttx-row"><span class="ttx-lab">Taille du texte <span class="ttx-val">100 %</span></span><span class="ttx-btns"><button type="button" class="ttx-b" data-ttx="-1">A−</button><button type="button" class="ttx-b" data-ttx="0">A</button><button type="button" class="ttx-b" data-ttx="1">A+</button></span></div>
      <p class="ttx-apercu">Voici la taille des textes à lire sur le site.</p>
      <div class="tog-row" id="tog-bible-row"><span class="tog-lab">Onglet Bible à gauche</span><span class="tog-sw" id="tog-bible" role="button" tabindex="0" aria-label="Afficher ou masquer l’onglet Bible"></span></div>
      <!-- réservé au compte d'Emmanuel : la page ne l'affiche que si le serveur le reconnaît -->
      <div class="tog-row" id="tog-med-row" style="display:none"><span class="tog-lab">Méditation du jour</span><span class="tog-sw" id="tog-med" role="button" tabindex="0" aria-label="Mettre en pause ou reprendre la méditation du jour"></span></div>`;
const BARRE_TETE = `<script>try{var ac=/^\\/(index\\.html)?$/.test(location.pathname);if(!ac&&localStorage.getItem('lv_barre')==='1')document.documentElement.classList.add('barre-rangee');}catch(e){}</scr`+`ipt>`;
const SVG_LOUPE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><line x1="15" y1="15" x2="21" y2="21" stroke-linecap="round"/></svg>';
const SVG_IA = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>';
const SVG_COMPTE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0" stroke-linecap="round"/></svg>';
const NAV_LIENS = [['/', 'Accueil'], ['/bible.html', 'Bible'], ['/memoriser.html', 'Mémoriser'],
                   ['/etude.html', 'Étude'], ['/saints.html', 'Saints']];
/* Les icônes de la barre du bas : un trait fin, comme la loupe et le compte. */
const SVGB = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const NAV_BAS = [
  ['/', 'Accueil', SVGB('<path d="M12 3v18M7.5 8.5h9"/>')],
  ['/bible.html', 'Bible', SVGB('<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5V19"/>')],
  ['/memoriser.html', 'Mémoriser', SVGB('<rect x="4.5" y="7.5" width="11.5" height="13" rx=".5"/><path d="M8 4.5h11.5v13"/>')],
  ['/etude.html', 'Étude', SVGB('<circle cx="5" cy="18.8" r="2.1"/><path d="M7.1 18.8h7.4a3.2 3.2 0 0 0 0-6.4h-5a3.2 3.2 0 0 1 0-6.4h6"/><path d="M16.5 3.2v5.6M16.5 3.2h4.3l-1.2 1.4 1.2 1.4h-4.3"/>')],
  /* un visage et son auréole */
  ['/saints.html', 'Saints', SVGB('<ellipse cx="12" cy="4.6" rx="4.8" ry="1.7"/><circle cx="12" cy="11" r="3.2"/><path d="M5.5 20.5a6.5 5.6 0 0 1 13 0"/>')]
];
/* le verset en version courte, sur toutes les pages (choix d'Emmanuel) */
const VERSET_PIED = '« Le peuple qui marchait dans les ténèbres a vu une grande lumière » <span class="ref-pied">Isaïe 9:1</span>';

/* Une seule barre, un seul pied, donc sans dérive possible : mêmes
   balises, mêmes identifiants, mêmes libellés sur toutes les pages (le
   pied de l'accueil reçoit en plus la mention de la version bêta).
   Chaque page branche ses propres ouvertures sur les identifiants gelés
   « rech-ouvrir » et « auth-ouvrir ». */
function barreCanon() {
  return `<header>
  <div class="barre">
    <a href="/" class="logo">Lumen</a>
    <nav class="menu" id="menu">
      ${NAV_LIENS.map(l => `<a href="${l[0]}">${l[1]}</a>`).join('\n      ')}
      <span class="menu-sep" aria-hidden="true"></span>
      <span class="rech-loupe" id="rech-ouvrir" role="button" tabindex="0" aria-label="Rechercher" title="Rechercher">${SVG_LOUPE}<span class="ll-mob">Rechercher</span></span>
      <span class="rech-loupe ia-icone" id="ia-ouvrir" role="button" tabindex="0" aria-label="Parler avec l’IA" title="IA">${SVG_IA}<span class="ll-mob">IA</span></span>
      <span class="rech-loupe auth-icone" id="auth-ouvrir" role="button" tabindex="0" aria-label="Compte" title="Mon compte">${SVG_COMPTE}<span class="ll-mob">Compte</span></span>
    </nav>
  </div>
</header>
<nav class="nav-bas" id="nav-bas" aria-label="Navigation">
  ${NAV_BAS.map(l => `<a href="${l[0]}"${l[0] === '/bible.html' ? ' id="nav-bas-bible"' : ''}>${l[2]}<span>${l[1]}</span></a>`).join('\n  ')}
</nav>`;
}
function piedCanon(plus = '') {
  /* le pied ne porte que le verset (choix d'Emmanuel) : ni « Lumen »,
     ni « © année Lumen » ; l'accueil seul y ajoute la mention de la
     version bêta (Emmanuel : « que sur l'accueil ») */
  return `<footer>
  <div class="verset-pied">${VERSET_PIED}</div>${plus}
</footer>`;
}

/* Câblage commun de la barre : champs de recherche qui s'agrandissent,
   service worker du site, poignée, lien actif, clavier. Il part dans
   lumen-app.js pour l'accueil et la 404, et tel quel dans les autres pages. */
const BARRE_JS = `(function(){
  /* ── LES CHAMPS DE RECHERCHE PASSENT À LA LIGNE ──
     Les champs de recherche et de référence sont des zones qui
     s'agrandissent vers le bas à mesure qu'on écrit : le début de ce qu'on
     tape reste visible, sans défilement de côté. Entrée lance la recherche,
     jamais un retour à la ligne. */
  (function(){
    function ligne(t){return t&&t.classList&&t.classList.contains('champ-ligne');}
    function ajuste(t){if(!ligne(t))return;t.style.height='auto';t.style.height=t.scrollHeight+'px';}
    document.addEventListener('input',function(e){var t=e.target;if(!ligne(t))return;
      if(/[\\r\\n]/.test(t.value)){var p=t.selectionStart;t.value=t.value.replace(/[\\r\\n]+/g,' ');try{t.setSelectionRange(p,p);}catch(_){}}
      ajuste(t);},true);
    document.addEventListener('keydown',function(e){var t=e.target;if(e.key!=='Enter'||!ligne(t))return;
      e.preventDefault();var f=t.form;if(f){if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}},true);
    document.addEventListener('focusin',function(e){ajuste(e.target);});
    var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){[].forEach.call(document.querySelectorAll('.champ-ligne'),ajuste);},120);});
  })();
  /* le site se garde sur l'appareil (site-sw.js) ; Mémoriser a son propre
     service worker, limité à sa page, auquel on ne touche pas */
  try{if('serviceWorker' in navigator&&location.pathname.indexOf('/memoriser')!==0){
    window.addEventListener('load',function(){navigator.serviceWorker.register('/site-sw.js',{scope:'/',updateViaCache:'none'}).catch(function(){});});
  }}catch(e){}
  /* ── LA BONNE VERSION DU SITE ──
     Un onglet ou une application installée peut rester ouvert des jours :
     sans vérification, une mise en ligne passerait inaperçue. La
     fabrication écrit l'empreinte de chaque version dans /version.json. La
     page note celle qui était en ligne à son ouverture ; chaque fois qu'on
     revient sur elle (et toutes les demi-heures), elle la redemande au
     serveur, sans cache, et fait vérifier les service workers. Une nouvelle
     version : la page se recharge, mais jamais au milieu d'un geste (champ
     en cours d'écriture, note ouverte, série de Mémoriser, conversation
     avec l'IA, fenêtre ouverte) ; elle attend alors le retour suivant. */
  (function(){
    var vue=null,vu=0;
    function occupee(){
      var a=document.activeElement;
      if(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return true;
      var r=document.documentElement;
      if(r.classList.contains('qa-ouvert'))return true;
      if(document.querySelector('#note-voile.ouvert,.overlay.on,.overlay.ouvert'))return true;
      var st=document.querySelector('section#study');
      return !!(st&&st.style.display==='block');
    }
    function verifie(){
      var t=Date.now();if(t-vu<15000)return;vu=t;
      try{if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.update().catch(function(){});});}).catch(function(){});}catch(e){}
      fetch('/version.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(d){
        var v=d&&d.v;if(!v)return;
        if(vue===null){vue=v;return;}
        if(v!==vue&&!occupee())location.reload();
      }).catch(function(){});
    }
    verifie();
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')verifie();});
    window.addEventListener('pageshow',function(e){if(e.persisted){vu=0;verifie();}});
    setInterval(function(){if(document.visibilityState==='visible'){vu=0;verifie();}},1800000);
  })();
  /* ── LA POIGNÉE ──
     Elle est fabriquée ici, une fois pour toutes : chaque page garde sa barre
     telle quelle et reçoit la poignée sans rien changer chez elle. */
  var tete=document.querySelector('header');
  if(tete&&!document.getElementById('barre-poignee')){
    var pg=document.createElement('button');
    pg.type='button'; pg.id='barre-poignee'; pg.className='barre-poignee';
    pg.innerHTML='<svg viewBox="0 0 30 9" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 6.2 15 2.4l8 3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    /* juste après le titre ; faute de titre, au bout de la barre */
    var lg=tete.querySelector('.barre .logo');
    if(lg)lg.insertAdjacentElement('afterend',pg); else tete.appendChild(pg);
    var dit=function(){
      var rangee=document.documentElement.classList.contains('barre-rangee');
      pg.setAttribute('aria-expanded',rangee?'false':'true');
      var mot=rangee?'Afficher la barre':'Ranger la barre';
      pg.setAttribute('aria-label',mot); pg.title=mot;
    };
    dit();
    var bascule=function(rangee){
      document.documentElement.classList.toggle('barre-rangee',rangee);
      try{localStorage.setItem('lv_barre',rangee?'1':'0');}catch(e){}
      dit();
      /* la barre change de hauteur : les pages qui calent quelque chose
         dessous (titres de catégories, barre d'outils, cadres) remesurent */
      try{window.dispatchEvent(new Event('resize'));}catch(e){}
    };
    /* Le geste est animé, et le texte ne saute jamais : il s'efface en
       fondu pendant que la barre se resserre, et revient en fondu pendant
       qu'elle s'ouvre. Le chevron glisse de sa place au centre en se
       retournant. Comme partout, la barre ressort en se posant doucement
       (0,38 s) et se range plus vite, en accélérant (0,24 s), pour rendre
       aussitôt la page (Emmanuel : on veut voir arriver ce qu'on ouvre, et
       retrouver aussitôt ce qu'on lisait). Pour se ranger, la barre garde son
       contenu pendant le geste et ne prend sa forme rangée qu'à la fin. Sur
       téléphone, la barre d'onglets du bas descend et remonte avec elle.
       Aucun mouvement si l'appareil demande d'en réduire. */
    var enCours=false;
    pg.addEventListener('click',function(){
      if(enCours)return;
      var H=document.documentElement,rangee=!H.classList.contains('barre-rangee');
      var b=tete.querySelector('.barre')||tete,nb=document.querySelector('.nav-bas'),sv=pg.querySelector('svg');
      var calme=!b.animate;
      try{calme=calme||matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){}
      if(calme){bascule(rangee);return;}
      enCours=true;
      var E=rangee?'cubic-bezier(.4,0,1,1)':'cubic-bezier(.2,.7,.3,1)',D=rangee?240:380;
      var autres=Array.prototype.filter.call(b.children,function(e){return e!==pg;});
      var nbVu=!!(nb&&getComputedStyle(nb).display!=='none');
      /* les hauteurs se lisent dans le style calculé : il suit la façon dont
         la barre compte sa largeur et sa hauteur, et ignore le zoom de page,
         si bien que la barre garde exactement sa largeur pendant le geste */
      var haut=function(){return parseFloat(getComputedStyle(b).height)||0;};
      var h0=haut(),r0=pg.getBoundingClientRect();
      H.classList.toggle('barre-rangee',rangee);
      var h1=haut(),r1=pg.getBoundingClientRect(),k=(pg.offsetWidth&&r1.width/pg.offsetWidth)||1;
      /* le chemin du chevron : de sa place dans la barre ouverte à sa place
         dans la barre rangée. La barre qui se resserre le remonte déjà (il
         reste à mi-hauteur) : le glissement ne compte donc que ce qui
         manque, mesuré dans la barre ouverte tenue à la hauteur de la barre
         rangée. Compté depuis la barre à pleine hauteur, il s'ajouterait à
         cette montée et le chevron dépasserait le haut avant de revenir. */
      var rr=rangee?r1:r0;
      H.classList.remove('barre-rangee'); b.style.height=(rangee?h1:h0)+'px';
      var rm=pg.getBoundingClientRect(); b.style.height='';
      H.classList.toggle('barre-rangee',rangee);
      var dx=((rr.left+rr.width/2)-(rm.left+rm.width/2))/k,dy=((rr.top+rr.height/2)-(rm.top+rm.height/2))/k;
      var fin=function(){enCours=false;};
      if(rangee){
        /* la barre reste ouverte pendant qu'elle se resserre : le contenu
           s'efface, le chevron va vers sa place ; la forme rangée se pose à la fin */
        H.classList.remove('barre-rangee');
        if(sv)sv.style.transition='none';
        var an=[b.animate([{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],{duration:D,easing:E,fill:'forwards'}),
          pg.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:D,easing:E,fill:'forwards'})];
        if(sv)an.push(sv.animate([{transform:'none'},{transform:'rotate(180deg)'}],{duration:D,easing:E,fill:'forwards'}));
        autres.forEach(function(e){an.push(e.animate([{opacity:1},{opacity:0}],{duration:Math.round(D*.6),easing:'ease-out',fill:'forwards'}));});
        if(nbVu)an.push(nb.animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:D,easing:E,fill:'forwards'}));
        an[0].finished.then(function(){
          bascule(true);
          an.forEach(function(x){x.cancel();});
          if(sv)requestAnimationFrame(function(){sv.style.transition='';});
          fin();
        },function(){bascule(true);if(sv)sv.style.transition='';fin();});
        return;
      }
      /* ressortir : la barre ouverte se pose aussitôt, puis s'agrandit depuis
         le mince bandeau pendant que son contenu revient en fondu */
      bascule(false);
      b.animate([{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],{duration:D,easing:E});
      var a=pg.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:D,easing:E});
      autres.forEach(function(e){e.animate([{opacity:0},{opacity:1}],{duration:D,delay:60,easing:'ease-out',fill:'backwards'});});
      if(nb&&getComputedStyle(nb).display!=='none')nb.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:D,easing:E});
      a.finished.then(fin,fin);
    });
  }
  var p=location.pathname.replace(/index\\.html$/,'')||'/';
  /* Barre du bas : « Bible » mène à la page Bible, comme les autres
     onglets ; le tiroir s'ouvre par l'onglet Bible du bord. */
  Array.prototype.forEach.call(document.querySelectorAll('nav.menu a, .nav-bas a'),function(a){
    var h=(a.getAttribute('href')||'').replace(/index\\.html$/,'');
    /* la page ouverte est soulignée, et annoncée aux lecteurs d'écran ;
       le site répond aussi sans « .html » (/saints, /bible) */
    /* la vie d'un saint (/saints/…) se lit sous la rubrique « Saints » */
    if(h===p||h===p+'.html'||(h==='/saints.html'&&p.indexOf('/saints/')===0)){a.classList.add('actif');a.setAttribute('aria-current','page');}
  });
  /* La loupe, le compte et la croix du panneau de compte sont des « boutons »
     pour le lecteur d'écran (role=button) : Entrée et Espace les activent,
     sur toutes les pages. Les pages branchent le clic ; le clavier se
     branche ici, une fois pour toutes. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var t=e.target; if(!t||!t.closest)return;
    var el=t.closest('#rech-ouvrir,#auth-ouvrir,#ia-ouvrir,#macct-x,.macct-btn[role=button]');
    if(!el||el.tagName==='BUTTON'||el.tagName==='A'||el.tagName==='INPUT'||el.tagName==='TEXTAREA')return;
    e.preventDefault(); el.click();
  });
})();`;

const EXTRA_CSS = `${BARRE_CSS}
@keyframes lvVoile{from{opacity:0}to{opacity:1}}
@keyframes lvRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.rech-overlay{animation:lvVoile .25s ease both}
.rech-boite{animation:lvRise .4s ease both}
.auth-overlay{animation:lvVoile .25s ease both}
.auth-modal{animation:lvRise .4s ease both}
@page{margin:0}
@media print{
  body{padding:15mm 17mm}
  header{display:none!important}
}

html{scroll-behavior:smooth}

.auth-icone{position:relative}
.auth-overlay{position:fixed;inset:0;z-index:200;background:rgba(8,8,8,.98);display:none;align-items:center;justify-content:center;padding:24px}
.auth-overlay.ouvert{display:flex}
.auth-modal{position:relative;width:100%;max-width:400px;background:var(--encre);border:1px solid var(--filet);padding:40px 34px}
.auth-fermer{position:absolute;top:16px;right:18px;cursor:pointer;color:var(--parchemin-att);font-size:22px;line-height:1;transition:color .3s}
.auth-fermer:hover{color:var(--parchemin)}
.auth-m-title{font-family:'Cormorant Garamond',serif;font-size:24px;text-align:center;margin-bottom:24px;color:var(--parchemin)}
.auth-modal input{width:100%;background:#161616;border:1px solid var(--filet-fort);color:var(--parchemin);font-family:'EB Garamond',serif;font-size:16px;padding:10px 13px;margin-bottom:12px;outline:none;border-radius:0}
.auth-modal input:focus{border-color:var(--or)}
.auth-modal input::placeholder{color:var(--parchemin-att)}
.auth-m-primary{display:block;width:100%;text-align:center;padding:12px;background:var(--or-plein,#efe6cf);color:var(--encre);border:none;font-family:'Cormorant Garamond',serif;font-size:15px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;margin-top:6px;transition:background .25s}
.auth-m-primary:hover{background:var(--or-pale)}
.auth-m-or{text-align:center;color:var(--parchemin-att);font-size:13px;margin:16px 0}
.auth-m-google{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;padding:10px;background:none;border:1px solid var(--filet-fort);color:var(--parchemin);font-family:'EB Garamond',serif;font-size:15px;cursor:pointer;transition:border-color .25s}
.auth-m-google:hover{border-color:var(--or)}
.auth-m-link{display:block;width:100%;text-align:center;background:none;border:none;color:var(--parchemin-att);font-size:14px;margin-top:16px;cursor:pointer;font-family:'EB Garamond',serif;transition:color .25s}
.auth-m-link:hover{color:var(--or)}
.auth-m-msg{font-size:14px;padding:8px 12px;margin-bottom:12px;display:none}
.auth-m-msg.err{display:block;background:rgba(154,59,59,.18);border:1px solid var(--pourpre);color:#eba0a0}
.auth-m-msg.ok{display:block;background:rgba(58,107,74,.18);border:1px solid #3a6b4a;color:#a0d4b2}
.auth-m-email{text-align:center;color:var(--parchemin-att);font-size:15px;margin-bottom:22px;word-break:break-all}
input[type="search"]::-webkit-search-cancel-button,input[type="search"]::-webkit-search-decoration{-webkit-appearance:none;appearance:none;display:none}
.auth-m-btn{display:block;width:100%;box-sizing:border-box;text-align:center;padding:13px 10px;margin-bottom:10px;border:1px solid var(--filet-fort);color:var(--parchemin);font-family:'Cormorant Garamond',serif;font-size:14px;letter-spacing:.18em;text-transform:uppercase;text-decoration:none;transition:border-color .3s,color .3s}
.auth-m-btn:hover{border-color:var(--or);color:var(--or-pale)}

/* ── Raffinements d'interface ── */
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
::selection{background:var(--sel,rgba(230,208,160,.5));color:var(--encre,#000)}
h1,h2,h3{text-wrap:balance}
*{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.55) transparent}
::-webkit-scrollbar{width:10px;height:10px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(255,255,255,.55);background-clip:content-box;border:3px solid transparent;border-radius:99px}
::-webkit-scrollbar-thumb:hover{background:rgba(231,224,207,.6);background-clip:content-box;border:3px solid transparent}
:focus-visible{outline:1px solid rgba(231,224,207,.28);outline-offset:3px}

/* — Titre de page réservé aux lecteurs d'écran — */
.titre-cache{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
`;

function header(lang) {
  const u = UI[lang];
  return `${barreCanon()}
<div class="rech-overlay" id="rech-overlay">
  <div class="rech-boite">
    <div class="rech-haut">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><line x1="15" y1="15" x2="21" y2="21" stroke-linecap="round"/></svg>
      <textarea id="rech-champ" class="champ-ligne" rows="1" placeholder="${u.search_placeholder}" autocomplete="off" spellcheck="false"></textarea>
      <span class="rech-fermer" id="rech-fermer" role="button" tabindex="0" aria-label="Fermer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span>
    </div>
    <div class="rech-res" id="rech-res"></div>
  </div>
</div>
<div class="auth-overlay" id="auth-overlay">
  <div class="auth-modal">
    <span class="auth-fermer" id="auth-fermer" role="button" tabindex="0" aria-label="Fermer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span>
    <div id="auth-out">
      <div class="auth-m-title">Connexion</div>
      <div class="auth-m-msg" id="auth-m-msg"></div>
      <input type="email" id="auth-email" placeholder="Adresse e-mail" autocomplete="email">
      <input type="password" id="auth-pw" placeholder="Mot de passe" autocomplete="current-password">
      <button class="auth-m-primary" id="auth-submit">Se connecter</button>
      <div class="auth-m-or">ou</div>
      <button class="auth-m-google" id="auth-google"><svg width="17" height="17" viewBox="0 0 18 18"><path fill="#EA4335" d="M9 3.48c1.69 0 2.83.73 3.48 1.34l2.54-2.54C13.46.89 11.43 0 9 0 5.48 0 2.44 2.02.96 4.96l2.91 2.26C4.6 5.05 6.62 3.48 9 3.48z"/><path fill="#FBBC05" d="M17.64 9.2c0-.74-.06-1.28-.19-1.84H9v3.34h4.96c-.1.83-.64 2.08-1.84 2.92l2.84 2.2c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M3.88 10.78A5.54 5.54 0 0 1 3.58 9c0-.62.11-1.22.29-1.78L.96 4.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l2.92-2.26z"/><path fill="#4A90D9" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.84-2.2c-.76.53-1.78.9-3.12.9-2.38 0-4.4-1.57-5.12-3.74L.96 13.04C2.44 15.98 5.48 18 9 18z"/></svg>Continuer avec Google</button>
      <button class="auth-m-link" id="auth-forgot">Mot de passe oublié ?</button>
      <button class="auth-m-link" id="auth-creer">Créer un compte</button>
      <div class="ttx-row"><span class="ttx-lab">Taille du texte <span class="ttx-val">100 %</span></span><span class="ttx-btns"><button type="button" class="ttx-b" data-ttx="-1">A−</button><button type="button" class="ttx-b" data-ttx="0">A</button><button type="button" class="ttx-b" data-ttx="1">A+</button></span></div>
      <p class="ttx-apercu">Voici la taille des textes à lire sur le site.</p>
    </div>
    <div id="auth-in" style="display:none">
      <div class="auth-m-title">Mon compte</div>
      <div class="auth-m-email" id="auth-in-email"></div>
      <div class="pile-btn">
      <a class="auth-m-btn" href="/bible.html#notes">Mes notes</a>
      <a class="auth-m-btn" href="/bible.html#signets">Mes signets</a>
      </div>
      ${COMPTE_REGLAGES}
      <button class="auth-m-link" id="auth-logout">Déconnexion</button>
    </div>
  </div>
</div>`;
}

/* pose les réglages de « Mon compte » à la place de la marque, et leur
   fonctionnement en bas de page */
function compteCanon(html, nom) {
  if (html.indexOf('<!--LV_COMPTE_REGLAGES-->') < 0) throw new Error(nom + ' : la marque <!--LV_COMPTE_REGLAGES--> manque dans « Mon compte »');
  html = html.replace('<!--LV_COMPTE_REGLAGES-->', () => COMPTE_REGLAGES);
  return injecteAvant(html, '</body>', '<script>' + COMPTE_JS + '</scr' + 'ipt>');
}
function footer(plus) {
  return piedCanon(plus);
}

/* le fonctionnement des deux interrupteurs de « Mon compte » (voir COMPTE_REGLAGES) */
const COMPTE_JS = `(function(){
  /* onglet Bible à gauche : préférence enregistrée par appareil (pc / mobile),
     appliquée par bible-panneau.js ; le resize déclenche l'application immédiate */
  function obCle(){try{return (window.matchMedia&&(matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:720px)').matches))?'lv_onglet_bible_mobile':'lv_onglet_bible_pc';}catch(e){return 'lv_onglet_bible_pc';}}
  function obMasque(){try{return localStorage.getItem(obCle())==='0';}catch(e){return false;}}
  /* la Bible ouverte dans le tiroir ne montre pas l'interrupteur : il
     commande l'onglet de la page qui porte le tiroir */
  if(document.documentElement.classList.contains('panneau')){var rw=document.getElementById('tog-bible-row');if(rw)rw.style.display='none';return;}
  var sw=document.getElementById('tog-bible');
  function etat(){if(sw)sw.classList.toggle('on',!obMasque());}
  etat();
  window.addEventListener('resize',etat);
  if(sw){
    var bascule=function(){var m=obMasque();try{localStorage.setItem(obCle(),m?'1':'0');}catch(e){}etat();try{window.dispatchEvent(new Event('resize'));}catch(e2){}};
    sw.addEventListener('click',bascule);
    sw.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();bascule();}});
  }
})();
(function lvMedBoot(){
  /* La pause de la méditation du jour, réservée au compte d'Emmanuel
     (« un truc que seul moi peut voir », sous « Onglet Bible à gauche »,
     même interrupteur). Le serveur reconnaît le compte (/api/meditation) :
     la page n'en sait rien d'avance. Allumé, la méditation paraît chaque
     nuit ; éteint, elle est en pause. Ce que le serveur répond (pause,
     état de la fabrique) passe aussi à l'accueil, qui le montre à
     Emmanuel seul. La demande part sur l'accueil et à l'ouverture de
     « Mon compte ». */
  if(typeof firebase==='undefined'||!firebase.auth){document.addEventListener('lv-fb-ready',lvMedBoot,{once:true});return;}
  /* la Bible et Mémoriser initialisent Firebase elles-mêmes, un peu plus tard */
  if(!firebase.apps||!firebase.apps.length){lvMedBoot.n=(lvMedBoot.n||0)+1;if(lvMedBoot.n<60)setTimeout(lvMedBoot,300);return;}
  var row=document.getElementById('tog-med-row'),sw=document.getElementById('tog-med'),icone=document.getElementById('auth-ouvrir');
  var auth=firebase.auth(),pause=false,attente=false;
  function publie(d){window.LV_MED_PROPRIO=d;try{window.dispatchEvent(new CustomEvent('lv-med-proprio',{detail:d}));}catch(e){}}
  function montre(d){
    if(!d||!d.proprio){if(row)row.style.display='none';publie(null);return;}
    pause=!!d.pause;
    if(row)row.style.display='';
    if(sw){sw.classList.toggle('on',!pause);sw.setAttribute('aria-checked',pause?'false':'true');}
    publie(d);
  }
  function demande(corps){
    var u=auth.currentUser;
    if(!u||!u.emailVerified){montre(null);return Promise.resolve();}
    return u.getIdToken().then(function(j){
      return fetch('/api/meditation',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+j},body:JSON.stringify(corps)});
    }).then(function(r){return r.ok?r.json():null;}).then(montre).catch(function(){});
  }
  auth.onAuthStateChanged(function(u){if(!u){montre(null);return;}if(document.getElementById('lit'))demande({action:'etat'});});
  if(icone)icone.addEventListener('click',function(){if(auth.currentUser)demande({action:'etat'});});
  if(sw){
    var bascule=function(){if(attente)return;attente=true;sw.classList.toggle('on',pause);demande({action:'pause',pause:!pause}).then(function(){attente=false;});};
    sw.addEventListener('click',bascule);
    sw.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();bascule();}});
  }
})();`;
const AUTH_JS = `(function(){
  /* taille de lecture : appliquée au chargement, réglée depuis « Mon compte »
     (connecté ou non), sans dépendance ; de 85 % à 150 %, pour les petits
     écrans comme pour les yeux fatigués */
  var TZ=[0.85,0.925,1,1.08,1.16,1.25,1.35,1.5];
  /* dans le tiroir Bible, la largeur qui compte est celle de la page qui l'ouvre :
     le cadre n'a que 640 px et se prendrait pour un téléphone */
  function hoteEtroit(){try{var w=window.parent!==window?window.parent:window;return w.matchMedia('(max-width:720px)').matches;}catch(e){return matchMedia('(max-width:720px)').matches;}}
  function tzCle(){try{return (window.matchMedia&&(matchMedia('(pointer:coarse)').matches||hoteEtroit()))?'lv_taille_mobile':'lv_taille_pc';}catch(e){return 'lv_taille_pc';}}
  function tzLit(){var v=1;try{v=parseFloat(localStorage.getItem(tzCle())||localStorage.getItem('lv_taille'))||1;}catch(e){}return v;}
  /* la taille choisie se voit aussitôt dans la fenêtre : son pourcentage,
     et une phrase d'aperçu à la taille des textes à lire, qui paraît au
     premier appui et s'efface quand la fenêtre se ferme */
  function tzApplique(v){document.documentElement.style.setProperty('--lvz',v);
    var t=Math.round(v*100)+'\u00a0%';[].forEach.call(document.querySelectorAll('.ttx-val'),function(x){x.textContent=t;});}
  tzApplique(tzLit());
  document.addEventListener('DOMContentLoaded',function(){tzApplique(tzLit());});
  document.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.ttx-b'):null;
    if(!b)return;
    var d=b.getAttribute('data-ttx'),v=tzLit();
    if(d==='0')v=1;
    else{var i=TZ.indexOf(v);if(i<0){i=2;}i+=(d==='1'?1:-1);i=Math.max(0,Math.min(TZ.length-1,i));v=TZ[i];}
    try{localStorage.setItem(tzCle(),String(v));}catch(e2){}
    tzApplique(v);
    [].forEach.call(document.querySelectorAll('.ttx-apercu'),function(x){x.classList.add('vu');});if(!window.lvApercuVeille){window.lvApercuVeille=new MutationObserver(function(){var ps=document.querySelectorAll('.ttx-apercu.vu'),ouvert=false;[].forEach.call(ps,function(x){if(x.getClientRects().length)ouvert=true;});if(!ouvert){[].forEach.call(ps,function(x){x.classList.remove('vu');});window.lvApercuVeille.disconnect();window.lvApercuVeille=null;}});window.lvApercuVeille.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});}
  });
})();
(function lvAuthBoot(){
  var cfg={apiKey:"AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA",authDomain:"lumen-veritatis.firebaseapp.com",projectId:"lumen-veritatis",storageBucket:"lumen-veritatis.firebasestorage.app",messagingSenderId:"195902823875",appId:"1:195902823875:web:a8be1f216a5ae1d945f176"};
  if(typeof firebase==='undefined'||!firebase.auth){document.addEventListener('lv-fb-ready',lvAuthBoot,{once:true});return;}
  if(!firebase.apps.length)firebase.initializeApp(cfg);
  var auth=firebase.auth();
  var icone=document.getElementById('auth-ouvrir'),ov=document.getElementById('auth-overlay'),fe=document.getElementById('auth-fermer');
  if(!icone||!ov)return;
  var vOut=document.getElementById('auth-out'),vIn=document.getElementById('auth-in'),mode='si';
  function el(id){return document.getElementById(id);}
  function msg(txt,kind){var m=el('auth-m-msg');m.textContent=txt;m.className='auth-m-msg '+kind;}
  function clr(){var m=el('auth-m-msg');m.className='auth-m-msg';m.textContent='';}
  /* trois temps : se connecter (si), retrouver son mot de passe (forgot),
     créer un compte avec une adresse e-mail (up) */
  function setMode(x){mode=x;clr();
    el('auth-pw').style.display=(x==='forgot')?'none':'block';
    el('auth-pw').setAttribute('autocomplete',x==='up'?'new-password':'current-password');
    el('auth-submit').textContent=x==='si'?'Se connecter':(x==='up'?'Créer mon compte':'Envoyer le lien');
    el('auth-forgot').style.display=x==='up'?'none':'';
    el('auth-forgot').textContent=(x==='forgot')?'← Retour':'Mot de passe oublié ?';
    el('auth-creer').style.display=x==='forgot'?'none':'';
    el('auth-creer').textContent=x==='up'?'← J’ai déjà un compte':'Créer un compte';
  }
  /* ── L'ADRESSE CONFIRMÉE ──
     La base n'ouvre son espace qu'à une adresse confirmée. Un compte créé
     par e-mail reçoit donc le lien de confirmation, puis se déconnecte :
     la connexion suivante, une fois le lien ouvert, porte la confirmation.
     Une connexion par e-mail encore sans confirmation renvoie le lien et
     se défait de même. Google confirme l'adresse de lui-même. */
  function erreur(e){var c=(e&&e.code)||'';
    var t=c==='auth/invalid-credential'||c==='auth/wrong-password'||c==='auth/user-not-found'?'Identifiants incorrects.'
      :c==='auth/invalid-email'?'Adresse e-mail invalide.'
      :c==='auth/email-already-in-use'?'Un compte existe déjà avec cette adresse.'
      :c==='auth/weak-password'?'Le mot de passe doit compter au moins six caractères.'
      :c==='auth/operation-not-allowed'?'L’inscription par e-mail n’est pas encore ouverte.'
      :c==='auth/popup-closed-by-user'?'':'Échec de la connexion.';
    if(t)msg(t,'err');}
  /* le temps de cet aller-retour, la fenêtre garde son mode et le message
     qui suit (garde) */
  var garde=false;
  function pasConfirme(u){
    garde=true;
    try{auth.languageCode='fr';}catch(_){}
    return u.sendEmailVerification().catch(function(){}).then(function(){return auth.signOut();});
  }
  function open(){clr();
    if(auth.currentUser){vOut.style.display='none';vIn.style.display='block';el('auth-in-email').textContent=auth.currentUser.email||auth.currentUser.displayName||'';}
    else{vOut.style.display='block';vIn.style.display='none';if(!garde)setMode('si');}
    ov.classList.add('ouvert');document.body.style.overflow='hidden';}
  function close(){garde=false;ov.classList.remove('ouvert');document.body.style.overflow='';}
  icone.addEventListener('click',open);
  /* venu d'une autre page par « Se connecter » : la fenêtre s'ouvre
     d'elle-même, une fois connu l'état du compte */
  if(location.hash==='#connexion'){
    try{history.replaceState(null,'',location.pathname);}catch(_){}
    var vu=auth.onAuthStateChanged(function(u){vu();if(!u)open();});
  }
  icone.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
  fe.addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('ouvert'))close();});
  el('auth-forgot').addEventListener('click',function(){setMode(mode==='forgot'?'si':'forgot');});
  el('auth-creer').addEventListener('click',function(){setMode(mode==='up'?'si':'up');});
  el('auth-submit').addEventListener('click',function(){
    var em=el('auth-email').value.trim(),pw=el('auth-pw').value;clr();
    if(mode==='forgot'){auth.sendPasswordResetEmail(em).then(function(){msg('Lien envoyé. Vérifiez votre boîte mail.','ok');}).catch(erreur);return;}
    if(mode==='up'){
      if(pw.length<6){msg('Le mot de passe doit compter au moins six caractères.','err');return;}
      auth.createUserWithEmailAndPassword(em,pw).then(function(c){return pasConfirme(c.user);})
        .then(function(){setMode('si');msg('Compte créé. Ouvrez le lien de confirmation reçu par e-mail, puis connectez-vous.','ok');}).catch(erreur);
      return;
    }
    auth.signInWithEmailAndPassword(em,pw).then(function(c){
      if(c&&c.user&&!c.user.emailVerified)return pasConfirme(c.user).then(function(){msg('Votre adresse n’est pas encore confirmée. Un nouvel e-mail de confirmation vient de vous être envoyé : ouvrez son lien, puis reconnectez-vous.','err');});
    }).catch(erreur);
  });
  ['auth-email','auth-pw'].forEach(function(id){var x=el(id);if(x)x.addEventListener('keydown',function(e){if(e.key==='Enter')el('auth-submit').click();});});
  el('auth-google').addEventListener('click',function(){auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(e){msg(e.message,'err');});});
  el('auth-logout').addEventListener('click',function(){auth.signOut().then(close);});
  auth.onAuthStateChanged(function(u){icone.classList.toggle('connecte',!!u);if(ov.classList.contains('ouvert'))open();});
})();
${COMPTE_JS}`;

const RECH_JS = `(function(){
  var ouvrir=document.getElementById('rech-ouvrir'),overlay=document.getElementById('rech-overlay'),
      champ=document.getElementById('rech-champ'),res=document.getElementById('rech-res'),fermer=document.getElementById('rech-fermer');
  if(!ouvrir||!overlay) return;
  var L=window.LUMEN||{base:'',lang:'fr',empty:''};
  var charge=false,enCours=false;
  /* références bibliques : « Jean 3:16 » ouvre la Bible depuis n'importe où,
     sur la table LUMEN_BIBLE injectée dans recherche-<lang>.js.
     LA RECHERCHE EST UNE SEULE ET MÊME CHOSE PARTOUT : cette barre, la loupe
     de la page Bible (pages/bible.html) et l'onglet Bible
     (racine/bible-panneau.js) ont la même analyse, la même ligne d'aide et le
     même résultat, et changent toujours ensemble (Emmanuel : « c'est censé
     être la même chose, le même fonctionnement »). */
  var BALIAS={'genese':['gn','gen'],'exode':['ex','exo'],'levitique':['lv','lev'],'nombres':['nb','nbr','num'],'deuteronome':['dt','deut'],'josue':['jos'],'juges':['jg','jug'],'ruth':['rt'],'1-samuel':['1s','1sam','1sm'],'2-samuel':['2s','2sam','2sm'],'1-rois':['1r','1roi'],'2-rois':['2r','2roi'],'1-chroniques':['1ch','1chr','1par'],'2-chroniques':['2ch','2chr','2par'],'esdras':['esd'],'nehemie':['ne','neh'],'tobie':['tb','tob'],'judith':['jdt'],'esther':['est'],'1-maccabees':['1m','1ma','1mac','1macc'],'2-maccabees':['2m','2ma','2mac','2macc'],'job':['jb'],'psaumes':['ps','psaume'],'proverbes':['pr','prv','prov'],'ecclesiaste':['qo','eccl','qohelet'],'cantique-des-cantiques':['ct','cant','cantique','cantiques'],'sagesse':['sg','sag'],'ecclesiastique':['si','sir','siracide','eccli','ecclesiastique'],'isaie':['is','isa','esaie'],'jeremie':['jr','jer'],'lamentations':['lm','lam'],'baruch':['ba','bar'],'ezechiel':['ez','eze'],'daniel':['dn','dan'],'osee':['os'],'joel':['jl'],'amos':['am'],'abdias':['ab','abd'],'jonas':['jon'],'michee':['mi','mich'],'nahum':['na','nah'],'habacuc':['ha','hab'],'sophonie':['so','soph'],'aggee':['ag','agg'],'zacharie':['za','zac'],'malachie':['ml','mal'],'matthieu':['mt','mat','matt'],'marc':['mc'],'luc':['lc'],'jean':['jn'],'actes':['ac','act'],'romains':['rm','rom'],'1-corinthiens':['1co','1cor'],'2-corinthiens':['2co','2cor'],'galates':['ga','gal'],'ephesiens':['ep','eph'],'philippiens':['ph','phil','php'],'colossiens':['col'],'1-thessaloniciens':['1th','1thes','1thess'],'2-thessaloniciens':['2th','2thes','2thess'],'1-timothee':['1tm','1tim'],'2-timothee':['2tm','2tim'],'tite':['tt','tit'],'philemon':['phm','phlm'],'hebreux':['he','heb'],'jacques':['jc','jac'],'1-pierre':['1p','1pi'],'2-pierre':['2p','2pi'],'1-jean':['1jn'],'2-jean':['2jn'],'3-jean':['3jn'],'jude':['jud'],'apocalypse':['ap','apc','apoc']};
  /* mêmes noms additifs que le tiroir Bible (bible-panneau.js), pour que la
     recherche du site reconnaisse les mêmes références */
  (function(){var X={       'josue':['joshua','josh'],'juges':['judg','jdg'],       '1-samuel':['1samuel'],'2-samuel':['2samuel'],       '1-rois':['3rois','3r','3kings'],'2-rois':['4rois','4r','4kings'],       '1-chroniques':['1chronicles','1chron','1paralipomenes'],'2-chroniques':['2chronicles','2chron','2paralipomenes'],       'esdras':['ezra','1esdras'],'nehemie':['nehemiah','nehemias','2esdras','neemie'],'tobie':['tobit'],       'psaumes':['psalm','pss'],       'ecclesiaste':['qoheleth','coheleth','eccles'],       'cantique-des-cantiques':['songofsongs','songofsolomon','canticles','canticleofcanticles'],       'ecclesiastique':['sirach','bensira','sirac','ecclus'],       'sagesse':['wisdom','wis','sagessedesalomon','wisdomofsolomon'],       'isaie':['isaiah'],'jeremie':['jeremiah'],       'lamentations':['threnes','lamentationsdejeremie'],       'ezechiel':['ezekiel','ezek'],       'osee':['hosea','hos'],'abdias':['obadiah','obad'],'jonas':['jonah'],'michee':['micah','mic'],       'habacuc':['habakkuk'],'sophonie':['zephaniah','zeph'],'aggee':['haggai','hag'],       'zacharie':['zechariah','zech'],'malachie':['malachi'],       '1-maccabees':['1maccabees'],'2-maccabees':['2maccabees'],       'matthieu':['matthew'],'marc':['mk'],'luc':['lk'],'actes':['actsoftheapostles','actesdesapotres'],       '1-thessaloniciens':['1thessalonians'],'2-thessaloniciens':['2thessalonians'],       '1-timothee':['1timothy'],'2-timothee':['2timothy'],       'jacques':['jas'],'1-pierre':['1peter','1pet'],'2-pierre':['2peter','2pet'],       '1-jean':['1john'],'2-jean':['2john'],'3-jean':['3john'],       'apocalypse':['revelation','rev','revelations','apocalypsedejean']     };Object.keys(X).forEach(function(k){BALIAS[k]=(BALIAS[k]||[]).concat(X[k]);});})();
  /* ── Fautes de frappe et façons de dire ──
     Avant d'analyser une référence, on ramène les façons courantes de la
     dire à la forme attendue : « saint », « évangile de », « lettre aux »,
     « livre des » s'effacent ; « première », « deuxième », « I », « II »
     deviennent 1, 2, 3 ; un chiffre collé au nom (« jean3:16 ») en est
     détaché. Puis, quand un nom n'est reconnu ni tel quel ni par son début,
     on cherche le livre le plus proche à une ou quelques lettres près
     (« mathieu », « apocalipse », « marcs »), seulement s'il est seul à
     être aussi proche : dans le doute, on ne devine pas. */
  function refPrepare(s){
    s = ' ' + String(s).replace(/[\\u2019\\u0060]/g, "'") + ' ';
    s = s.replace(/\\s(?:evangiles?|livres?|lettres?|epitres?)\\s+(?:selon\\s|de\\s|des\\s|du\\s|aux\\s|a\\s|d')?/g, ' ');
    s = s.replace(/\\s(?:selon\\s+)?(?:saint|sainte|st|ste)\\s/g, ' ');
    s = s.replace(/^\\s*(?:premiere|premier|1ere|1re|1er|i)\\s+/, ' 1 ')
         .replace(/^\\s*(?:deuxieme|seconde|second|2eme|2e|ii)\\s+/, ' 2 ')
         .replace(/^\\s*(?:troisieme|3eme|3e|iii)\\s+/, ' 3 ');
    s = s.replace(/([a-z])(\\d)/g, '$1 $2');
    return s.replace(/\\s+/g, ' ').trim();
  }
  function refDistance(a, b){
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function refChiffre(x){ return /^\\d/.test(x) ? x.charAt(0) : ''; }
  /* cles : [nom ou abréviation, livre] ; noms : [nom complet, livre] */
  function refApproche(t, cles, noms){
    var seuil = t.length < 4 ? 0 : t.length < 7 ? 1 : t.length < 9 ? 2 : 3;
    if (!seuil) return null;
    var c0 = refChiffre(t), meil = [], min = 99;
    function essaie(k, val){
      if (k.length < 3 || refChiffre(k) !== c0) return;
      var d = refDistance(t, k);
      if (d < min) { min = d; meil = [val]; }
      else if (d === min && meil.indexOf(val) < 0) meil.push(val);
    }
    cles.forEach(function(p){ essaie(p[0], p[1]); });
    if (t.length >= 5) noms.forEach(function(p){ if (p[0].length > t.length) essaie(p[0].slice(0, t.length), p[1]); });
    return (meil.length === 1 && min <= seuil) ? meil[0] : null;
  }
  /* ── Plusieurs références dans une seule saisie ──
     Le point-virgule sépare les chapitres, la virgule les versets, comme
     dans l'usage : « Jean 3:16 ; Romains 8:28 », « Jean 3:16 ; 4:2 » (le
     livre reste le même), « Jean 3:16, 18, 20-22 » (le chapitre aussi).
     Une virgule suivie d'un nom de livre ouvre une autre référence ; une
     virgule entre un chapitre et un verset (« Proverbes 3,5 ») reste la
     référence d'un verset. L'écriture française des références est lue aussi :
     la virgule entre chapitre et versets, puis le point entre les versets
     (« Jn 3, 16-18.21 », « Jn 3,16, 18 ; 4,1 »). Chaque morceau est rendu
     complet, livre compris. */
  function refDecoupe(txt){
    var gros = String(txt || '').split(/\\s*;\\s*|,(?=\\s*[1-4]?\\s*[a-zA-ZÀ-ɏ])/);
    var out = [], livre = '', chap = '';
    var nu = /^\\d{1,3}(?:\\s*[:.,]\\s*\\d{1,3})?(?:\\s*[-–]\\s*\\d{1,3})?$/;
    function retient(p){
      if (/[a-zA-ZÀ-ɏ]/.test(p)) livre = p.replace(/\\s*\\d{1,3}(?:(?:\\s*[:.,]\\s*|\\s+)\\d{1,3})?(?:\\s*[-–]\\s*\\d{1,3})?\\s*$/, '');
      var m = p.match(/(\\d{1,3})(?:(?:\\s*[:.,]\\s*|\\s+)\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?)?\\s*$/);
      chap = m ? m[1] : '';
      out.push(p);
    }
    gros.forEach(function(g, gi){
      g = g.trim(); if (!g) return;
      g = g.replace(/(\\d\\s*,\\s*\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?)((?:\\s*\\.\\s*\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?)+)\\s*$/, function(_, a, b){ return a + b.replace(/\\s*\\.\\s*/g, ', '); });
      var reste = [];
      var m = g.match(/^(.*?\\d(?:\\s*[:.,]\\s*|\\s+)\\d{1,3}(?:\\s*[-–]\\s*\\d{1,3})?)\\s*,\\s*(\\d.*)$/);
      if (m) { g = m[1]; reste = m[2].split(/\\s*,\\s*/); }
      retient((gi > 0 && livre && nu.test(g)) ? livre + ' ' + g : g);
      reste.forEach(function(r){
        r = r.trim(); if (!r || !livre) return;
        retient(/[:.]/.test(r) ? livre + ' ' + r : livre + ' ' + chap + ':' + r);
      });
    });
    return out;
  }
  var BDICO=null;
  function bnorm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'');}
  function bdico(){
    var B=window.LUMEN_BIBLE;
    if(BDICO||!B)return BDICO;
    BDICO={};
    var parSlug={};
    B.livres.forEach(function(l){BDICO[bnorm(l[0])]=l;BDICO[bnorm(l[1])]=l;parSlug[l[1]]=l;});
    Object.keys(BALIAS).forEach(function(sl){var l=parSlug[sl];if(l)BALIAS[sl].forEach(function(a){BDICO[bnorm(a)]=l;});});
    return BDICO;
  }
  function btrouve(tok){
    var D=bdico(); if(!D)return null;
    var t=bnorm(tok); if(!t)return null;
    if(D[t])return D[t];
    var arts=['les','le','la','l','the'];
    for(var i=0;i<arts.length;i++){if(t.indexOf(arts[i])===0){var t2=t.slice(arts[i].length);if(t2.length>=2&&D[t2])return D[t2];}}
    var c=[];window.LUMEN_BIBLE.livres.forEach(function(l){if(bnorm(l[0]).indexOf(t)===0)c.push(l);});
    if(c.length)return (c.length===1&&t.length>=2)?c[0]:null;
    return refApproche(t,Object.keys(D).map(function(k){return [k,D[k]];}),window.LUMEN_BIBLE.livres.map(function(l){return [bnorm(l[0]),l];}));
  }
  function brefParse(q){
    var B=window.LUMEN_BIBLE; if(!B)return null;
    var s=String(q||'').trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\\s+/g,' ').trim();
    s=refPrepare(s);
    var m=s.match(/^([1-4]?\\s*[a-z']+(?:[ -][a-z']+)*)(?:\\s+(\\d{1,3})(?:(?:\\s*[:,.]\\s*|\\s+)(\\d{1,3})(?:\\s*[-\\u2013a]\\s*(\\d{1,3}))?)?)?$/);
    if(!m)return null;
    var l=btrouve(m[1]); if(!l)return null;
    var nch=l[2],ch=m[2]?parseInt(m[2],10):0,v1=m[3]?parseInt(m[3],10):0,v2=m[4]?parseInt(m[4],10):v1;
    /* un chapitre ou un verset 0 n'existe pas */
    if((m[2]&&!ch)||(m[3]&&!v1)||(m[4]&&!v2))return null;
    if(ch&&nch===1&&!v1){v1=ch;v2=ch;ch=1;}
    if(ch&&ch>nch)return null;
    if(v2<v1){var tv=v1;v1=v2;v2=tv;}
    var lab=(l[1]==='psaumes'&&ch?'Psaume':l[0])+(ch?' '+ch+(v1?':'+v1+(v2>v1?'-'+v2:''):''):'');
    var hch=ch,hv=v1;
    var hash=l[1]+(hch?'/'+hch+(hv?'/'+hv:''):'');
    return {lab:lab,href:B.base+'#'+hash};
  }
  /* Comme la loupe de la page Bible : un seul résultat pour toute la saisie,
     et seulement si chaque référence est reconnue ; il ouvre la Bible avec
     tous les versets sélectionnés, un chapitre entier entrant dans la barre
     de sélection sans mise en évidence (adresse « #ref= », lue par la page). */
  function brefItem(q){
    var parts=refDecoupe(q),labs=[],ok=parts.length>0;
    parts.forEach(function(p){var br=brefParse(p);if(br)labs.push(br.lab);else ok=false;});
    if(!ok)return '';
    var href=window.LUMEN_BIBLE.base+'#ref='+encodeURIComponent(String(q).trim());
    return '<a class="rech-item" href="'+href+'"><div class="rech-titre">'+labs.join(', ')+'</div></a>';
  }
  var kidx=-1;
  function kitems(){return res.querySelectorAll('.rech-item');}
  function kmaj(){var its=kitems();for(var i=0;i<its.length;i++)its[i].classList.toggle('kact',i===kidx);if(kidx>=0&&its[kidx]&&its[kidx].scrollIntoView)its[kidx].scrollIntoView({block:'nearest'});}
  function chercher(q){
    kidx=-1;
    /* champ vide : comment écrire une ou plusieurs références */
    if(!String(q||'').trim()){res.innerHTML='<div class="rech-msg rech-aide"><div class="ra-l"><span>Un verset</span><b>Jean 3:16</b></div><div class="ra-l"><span>Une suite de versets</span><b>Jean 3:16-18</b></div><div class="ra-l"><span>Des versets du même chapitre</span><b>Jean 3:16, 18</b></div><div class="ra-l"><span>Plusieurs références</span><b>Jean 3:16 ; Romains 8:28</b></div><div class="ra-l"><span>Un saint</span><b>Jeanne d’Arc</b></div></div>';return;}
    var bib=brefItem(q);
    /* le texte tapé est échappé avant d'entrer dans la page */
    var qe=String(q).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
    /* puis les vies des saints (commun/saints.js) */
    var saints=lvSaintsCherche(q).map(function(x){return '<a class="rech-item" href="'+x.href+'"><div class="rech-titre">'+x.nom+'</div><div class="rech-qui">'+x.qui+'</div></a>';}).join('');
    res.innerHTML=(bib+saints)||('<div class="rech-msg">'+L.empty+' « '+qe+' ».</div>');
  }
  function prep(){charge=!!window.LUMEN_BIBLE;}
  var attentes=[];
  function chargerPuis(cb){
    if(charge){cb();return;}
    attentes.push(cb);
    if(enCours)return; enCours=true;
    var sc=document.createElement('script');sc.src=L.base+'recherche-'+L.lang+'.js';
    sc.onload=function(){prep();enCours=false;var f=attentes.splice(0);if(charge)f.forEach(function(g){g();});else res.innerHTML='<div class="rech-msg">La recherche est momentanément indisponible.</div>';};
    sc.onerror=function(){enCours=false;attentes.length=0;res.innerHTML='<div class="rech-msg">La recherche est momentanément indisponible.</div>';};
    document.body.appendChild(sc);
  }
  function ouvre(){overlay.classList.add('ouvert');document.body.style.overflow='hidden';if(!charge)res.innerHTML='';setTimeout(function(){champ.focus();},40);lvSaintsCharge(function(){if(charge&&champ.value)chercher(champ.value);});chargerPuis(function(){chercher(champ.value);});}
  function ferme(){overlay.classList.remove('ouvert');document.body.style.overflow='';}
  ouvrir.addEventListener('click',ouvre);
  ouvrir.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();ouvre();}});
  fermer.addEventListener('click',ferme);
  fermer.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();ferme();}});
  overlay.addEventListener('click',function(e){if(e.target===overlay)ferme();});
  champ.addEventListener('input',function(){if(charge)chercher(champ.value);});
  champ.addEventListener('keydown',function(e){
    var its=kitems();
    if(e.key==='ArrowDown'){e.preventDefault();if(!its.length)return;kidx=Math.min(its.length-1,kidx+1);kmaj();}
    else if(e.key==='ArrowUp'){e.preventDefault();if(!its.length)return;kidx=Math.max(-1,kidx-1);kmaj();}
    else if(e.key==='Enter'){var c=its[kidx>=0?kidx:0];if(c&&c.getAttribute('href')){e.preventDefault();location.href=c.getAttribute('href');}}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('ouvert'))ferme();});
})();`;

function page({ lang, title, description, base, main, hab = 'accueil', familles = 'index.html', chemin = '', pied = '' }) {
  const u = UI[lang];
  /* moteurs de recherche : voir REF, en tête de fichier ; l'adresse
     canonique dit aux moteurs laquelle retenir quand une page répond à
     plusieurs (/etude et /etude.html) */
  const robots = (REF.ouvert ? '' : '\n<meta name="robots" content="noindex,nofollow">')
    + (chemin ? `\n<link rel="canonical" href="${ADRESSE}${chemin}">` : '');
  return `<!DOCTYPE html>
<html lang="${u.html}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<meta name="darkreader-lock"><style>html{color-scheme:dark}@media (prefers-color-scheme:dark){html{color-scheme:dark}}@media (prefers-color-scheme:light){html{color-scheme:dark}}</style>
<title>${title}</title>
<meta name="description" content="${description}">${robots}
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icones/lumen-180.png">
<meta name="theme-color" content="#0a0a0a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
${prechargePour(hab)}
${FIREBASE_HEAD}
<style>${css}${EXTRA_CSS}</style>
${COMMUN_TAG}
<style>${APPEARANCE_CSS}</style>
${BARRE_TETE}
${habillage(hab)}
${communJS(familles)}
</head>
<body>
${header(lang)}
<main id="app">
${main}
</main>
${footer(pied)}
<script>
window.LUMEN={base:${JSON.stringify(base)},lang:${JSON.stringify(lang)},empty:${JSON.stringify(u.search_empty)}};
</script>
<script src="/lumen-app.js?v=${APP_V}"></script>
<!-- L'onglet Bible au bord gauche, ici comme sur les autres pages : le
     réglage du compte promet de l'afficher partout. -->
<script src="/bible-panneau.js?v=${PAN_V}" defer></script>
</body>
</html>`;
}

/* ---- vues ---- */
function mainAccueil() {
  /* Accueil : « tout ce qui rythme la vie de l'Église » (choix
     d'Emmanuel), selon le calendrier de France, et la méditation du jour.
     Le contenu est écrit par pages/accueil.js, d'après /liturgie/ et
     /api/liturgie. La mention de la version bêta (le texte choisi par
     Emmanuel) et son lien vers « Nouveautés et projets »
     (racine/nouveautes.html) se tiennent dans le pied, sous le verset :
     voir BETA_PIED. */
  /* les deux images du chapelet, faites par fabrication/chapelet/ : leur nom
     porte leur empreinte, que le script reçoit ici */
  const image = nom => { const f = fs.readdirSync(RACINE + 'images').filter(x => x.startsWith(nom)); if (f.length !== 1) throw new Error(`racine/images : une seule image « ${nom}… » attendue, ${f.length} trouvée(s)`); return f[0]; };
  const js = fs.readFileSync(PAGES + 'accueil.js', 'utf8').replace('__CHAPELET_PETIT__', image('chapelet-petit-')).replace('__CHAPELET_GRAND__', image('chapelet-grand-'));
  return `<div class="vue">
    <h1 class="titre-cache">Lumen Veritatis</h1>
    <div class="lit" id="lit" aria-live="polite"></div>
  </div>
  <script>${js}</script>`;
}

const BETA_PIED = '\n  <p class="beta"><b>Version bêta</b> · <a href="/nouveautes.html">Nouveautés</a></p>';

function main404() {
  return `<style>
    .quatre{text-align:center;padding:88px 24px 120px;max-width:640px;margin:0 auto}
    .quatre .croix{width:58px;height:106px;margin-bottom:46px}
    .quatre h1{font-family:'Cormorant Garamond',serif;font-weight:400;font-size:46px;letter-spacing:.02em;color:var(--parchemin);margin:0 0 26px}
    .quatre .q-desc{font-size:calc(16px*var(--lvz,1));line-height:1.75;color:rgba(255,255,255,.6);margin:0 auto 44px;max-width:520px}
    .q-lien{font-family:'Cormorant Garamond',serif;font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--or);text-decoration:none;padding-bottom:3px;border-bottom:1px solid transparent;transition:color .3s,border-color .3s}
    .q-lien:hover{color:#fff;border-color:var(--or)}
    @media(max-width:720px){.quatre{padding-top:56px}.quatre h1{font-size:36px}}
  </style>
  <div class="vue"><section class="quatre">
    <div class="croix" aria-hidden="true"></div>
    <h1>Page introuvable</h1>
    <p class="q-desc">Cette page n\u2019existe pas.</p>
    <a href="/" class="q-lien">Revenir à l\u2019accueil</a>
  </section></div>`;
}

/* ---- écriture ---- */
function ecrire(rel, contenu) {
  const dest = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, contenu, 'utf8');
}
fs.rmSync(OUT, { recursive: true, force: true });

const pairs = [];

/* ── Fichiers communs mis en cache, versionnés par empreinte (?v=…) : l'adresse
   change quand le contenu change, sinon rien n'est retéléchargé. ── */
const crypto = require('crypto');


const APP_JS = [BARRE_JS, RECH_JS, AUTH_JS].join('\n');
const APP_V = crypto.createHash('md5').update(APP_JS).digest('hex').slice(0, 8);
const PAN_V = fs.existsSync(RACINE + 'bible-panneau.js') ? crypto.createHash('md5').update(fs.readFileSync(RACINE + 'bible-panneau.js')).digest('hex').slice(0, 8) : '1';
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/lumen-app.js`, APP_JS);
console.log(`Communs : lumen-app.js (${Math.round(APP_JS.length / 1024)} Ko, v=${APP_V})`);

function genPaire(spec) {
  // spec : frPath, frFile, title, desc, main
  pairs.push(spec.frPath);
  const lang = 'fr';
  const dir = spec.frPath.replace(/[^\/]*$/, '');              // dossier de la page
  const base = '../'.repeat(dir.split('/').filter(Boolean).length);
  ecrire(spec.frFile, page({
    lang, title: spec.title(lang), description: spec.desc(lang), chemin: spec.frPath,
    base, main: spec.main(), pied: spec.pied || ''
  }));
}

// accueil
genPaire({
  frPath: '/', frFile: 'index.html',
  title: l => UI[l].t_home, desc: l => UI[l].site_desc_home,
  main: () => mainAccueil(), pied: BETA_PIED
});

// 404, à la racine
ecrire('404.html', page({
  lang: 'fr', title: UI.fr.t_404, description: UI.fr.notfound_text,
  base: '/', main: main404()
}));

/* Étude : la page s'ouvre directement sur le parcours, en plein écran,
   dans un cadre isolé, avec un bandeau (retour, Bible, IA) ; pages/etude.js pose le cadre du parcours ou du
   cours ouvert, voir aussi habillage/etude.css. */
/* Les cours de chaque thème, pour la page où l'on choisit un cours (voir
   pages/etude.js, « le choix des cours ») : pour chaque fichier de cours,
   le numéro et le titre du thème, puis ses cours dans l'ordre du parcours,
   chacun avec sa lettre, son titre et sa ligne de présentation. */
function themesDesCours() {
  const ph = fs.readFileSync('parcours/la-foi-catholique.html', 'utf8');
  const liens = JSON.parse(fs.readFileSync('parcours/cours.json', 'utf8'));
  const attr = (t, n) => { const m = new RegExp('\\b' + n + '="([^"]*)"').exec(t); return m ? m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"') : ''; };
  /* la description de chaque thème (parcours/themes-descriptions.json, par
     clé de thème) : elle se lit sous le titre, sur la page du choix des
     cours, pour dire en mots simples de quoi parle le thème */
  const descs = JSON.parse(fs.readFileSync('parcours/themes-descriptions.json', 'utf8'));
  const r = {};
  let num = 0;
  const blocs = ph.match(/<bloc\b[\s\S]*?<\/bloc>/g) || [];
  blocs.forEach(bl => {
  for (const th of bl.match(/<theme\b[\s\S]*?<\/theme>/g) || []) {
    num++;
    const c = [];
    let fichier = '';
    for (const su of th.match(/<sujet\b[^>]*>/g) || []) {
      const u = liens[attr(su, 'cle')];
      if (!u) continue;
      const [f, an] = u.split('#');
      fichier = f;
      /* section : le nom de la section repliable où le cours se range sur
         la page du choix des cours (pages/etude.js, LES SECTIONS DU CHOIX) */
      const sec = attr(su, 'section');
      c.push(sec ? [(an || '').replace(/^ouverture-/, ''), attr(su, 'titre'), attr(su, 'desc'), sec] : [(an || '').replace(/^ouverture-/, ''), attr(su, 'titre'), attr(su, 'desc')]);
    }
    if (fichier) {
      const tete = th.slice(0, th.indexOf('>') + 1);
      const desc = descs[attr(tete, 'cle')];
      if (!desc) throw new Error('themes-descriptions : pas de description pour le thème ' + attr(tete, 'cle'));
      r[fichier] = { n: String(num).padStart(2, '0'), t: attr(tete, 'titre'), d: desc, c };
    }
  }
  });
  return r;
}
/* Les grandes parties du parcours (parcours/divisions.json) : chacune
   rassemble des blocs qui se suivent et porte un titre, dans les deux
   onglets d'Étude ; sa couleur reste dans le fichier du parcours (celui
   que lisent l'IA et les moteurs), mais Étude l'affiche en crème
   (Emmanuel : « mieux séparer encore en donnant à ces divisions leur
   titre »). Les blocs s'y nomment comme dans le parcours, dans le même
   ordre, chacun une fois : la fabrication s'arrête sinon. */
function divisionsDuParcours() {
  const vide = { liste: [], couleurDe: {} };
  if (!fs.existsSync('parcours/divisions.json') || !fs.existsSync('parcours/la-foi-catholique.html')) return vide;
  const D = JSON.parse(fs.readFileSync('parcours/divisions.json', 'utf8')).divisions || [];
  const noms = [...fs.readFileSync('parcours/la-foi-catholique.html', 'utf8').matchAll(/<bloc\b[^>]*\bnom="([^"]*)"/g)].map(m => m[1]);
  const suite = D.flatMap(d => d.blocs || []);
  if (suite.join('\n') !== noms.join('\n')) throw new Error('divisions : les blocs de parcours/divisions.json ne suivent pas ceux du parcours');
  const liste = [], couleurDe = {};
  let debut = 0;
  for (const d of D) {
    if (!/^#[0-9a-fA-F]{6}$/.test(d.couleur || '')) throw new Error('divisions : couleur refusée, ' + d.couleur);
    liste.push({ t: d.titre, c: d.couleur, n: debut });
    for (const b of d.blocs) couleurDe[b] = d.couleur;
    debut += d.blocs.length;
  }
  return { liste, couleurDe };
}
/* Les vues d'ensemble (onglet d'Étude, voir pages/etude.js) : les paires
   diagramme-vidéo de chaque thème, et l'audio d'une vue quand il est fait,
   d'après parcours/diagrammes.json, qui suit le découpage de
   documentation/diagrammes-videos.md. Chaque fichier de diagramme, de vidéo
   ou d'audio nommé se vérifie (nom sûr, un seul usage). */
function diagrammesDuParcours() {
  if (!fs.existsSync('parcours/diagrammes.json')) return { blocs: [] };
  const d = JSON.parse(fs.readFileSync('parcours/diagrammes.json', 'utf8'));
  const vus = new Set();
  /* chaque bloc prend la couleur qu'il a dans le parcours : celle de sa
     grande partie (divisionsDuParcours) */
  const { couleurDe } = divisionsDuParcours();
  for (const b of d.blocs || []) {
    if (!couleurDe[b.nom]) throw new Error('diagrammes : bloc absent des grandes parties, ' + b.nom);
    b.couleur = couleurDe[b.nom];
  }
  /* chaque thème porte la description de sa page (la même que sur le choix
     des cours, parcours/themes-descriptions.json), retrouvée par son numéro */
  const descParNumero = {};
  for (const v of Object.values(themesDesCours())) descParNumero[v.n] = v.d;
  for (const b of d.blocs || []) for (const t of b.themes || []) if (descParNumero[t.n]) t.d = descParNumero[t.n];
  for (const b of d.blocs || []) for (const t of b.themes || []) for (const p of t.paires || []) {
    if (!p.diagramme) continue;
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(p.diagramme)) throw new Error('diagrammes : nom de fichier refusé, ' + p.diagramme);
    if (vus.has(p.diagramme)) throw new Error('diagrammes : fichier nommé deux fois, ' + p.diagramme);
    vus.add(p.diagramme);
  }
  /* l'initiation d'une paire (documentation/abreges.md), un cours d'entrée rangé
     dans abreges/ du coffre */
  const vuesAb = new Set();
  for (const b of d.blocs || []) for (const t of b.themes || []) for (const p of t.paires || []) {
    if (!p.abrege) continue;
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(p.abrege)) throw new Error('initiations : nom de fichier refusé, ' + p.abrege);
    if (vuesAb.has(p.abrege)) throw new Error('initiations : fichier nommé deux fois, ' + p.abrege);
    vuesAb.add(p.abrege);
  }
  const vuesV = new Set();
  for (const b of d.blocs || []) for (const t of b.themes || []) for (const p of t.paires || []) {
    if (!p.video) continue;
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(p.video)) throw new Error('vidéos : nom de fichier refusé, ' + p.video);
    if (vuesV.has(p.video)) throw new Error('vidéos : fichier nommé deux fois, ' + p.video);
    vuesV.add(p.video);
  }
  /* l'audio d'une vue : la voix seule, rangée dans videos/ du coffre (la même
     que celle de la vidéo, quand elle existe), avec sa durée, son empreinte
     quand elle est donnée, et ses parties, chacune à son instant, dans
     l'ordre, la première au début */
  const vuesA = new Set();
  for (const b of d.blocs || []) for (const t of b.themes || []) for (const p of t.paires || []) {
    if (!p.audio) continue;
    const a = p.audio;
    if (!a || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(a.fichier || '')) throw new Error('audios : nom de fichier refusé, ' + JSON.stringify(a));
    if (vuesA.has(a.fichier)) throw new Error('audios : fichier nommé deux fois, ' + a.fichier);
    vuesA.add(a.fichier);
    if (!(a.duree > 0)) throw new Error('audios : durée manquante, ' + a.fichier);
    /* l'empreinte, facultative : les 12 premiers caractères hexadécimaux du
       SHA-256 du MP3 (pages/etude.js, LES AUDIOS ; le robot d'envoi la
       vérifie sur le fichier) */
    if ('empreinte' in a && !/^[0-9a-f]{12}$/.test(a.empreinte)) throw new Error('audios : empreinte mal formée (12 caractères hexadécimaux en minuscules), ' + a.fichier);
    const P = a.parties || [];
    if (!Array.isArray(P) || P.some((x, i) => !Array.isArray(x) || typeof x[1] !== 'string' || !x[1] || !(x[0] >= 0) || x[0] >= a.duree || (i && x[0] <= P[i - 1][0])) || (P.length && P[0][0] !== 0))
      throw new Error('audios : parties mal formées, ' + a.fichier);
    /* l'audio qui a son texte (contenu/audios/) le dit à la page, qui montre
       ainsi le bouton du plein écran dès l'ouverture, sans attendre le texte */
    if (fs.existsSync(CONTENU + 'audios/' + a.fichier.replace(/\.mp3$/, '.json'))) a.texte = true;
  }
  return d;
}
/* ── LES DONNÉES D'ÉTUDE, DANS LA PAGE ET DANS LE COFFRE ──
   Le catalogue des vues d'ensemble et ce qu'Étude sait des fichiers de
   cours (empreinte, lettres de ses cours, comptes d'acquis) changent à
   chaque audio, diagramme ou cours refait. Ils entrent dans la page, pour
   qu'Étude s'ouvre aussitôt, et s'écrivent aussi à part
   (donnees-etude.json) : le robot du site (.github/workflows/site.yml) les
   range dans le coffre à chaque dépôt, et Étude y prend la version la plus
   récente, si bien qu'un dépôt qui ne change que ces données ne
   reconstruit pas le site (fabrication/sans-reconstruire.js). « t » est
   l'heure du dépôt d'où elles viennent : entre la page, la copie gardée
   sur l'appareil et le coffre, Étude prend la plus récente
   (pages/etude.js, « LES DONNÉES D'ÉTUDE »). */
function heureDuDepot() {
  try { return Number(require('child_process').execSync('git log -1 --format=%ct', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0; }
  catch (e) { return 0; }
}
/* Les essais (onglet « Essais » d'Étude) : une page de lecture par bloc et
   la liste des questions (fabrication/essais.js). Le robot du site range
   les pages dans le coffre ; le site en porte la copie de sa fabrication. */
const ESSAIS = fs.existsSync('parcours/la-foi-catholique.html')
  ? require('./essais.js')([...fs.readFileSync('parcours/la-foi-catholique.html', 'utf8').matchAll(/<bloc\b[^>]*\bnom="([^"]*)"/g)].map(m => m[1]), ADRESSE, !!REF.ouvert)
  : null;
if (ESSAIS) {
  fs.mkdirSync(`${OUT}/parcours/essais`, { recursive: true });
  for (const b of ESSAIS) if (b.fichier) ecrire(`parcours/essais/${b.fichier}`, b.html);
  console.log('Essais : ' + ESSAIS.reduce((n, b) => n + b.essais.length, 0) + ' essais, ' + ESSAIS.filter(b => b.fichier).length + ' blocs');
}
function donneesEtude() {
  const sommaire = JSON.parse(fs.readFileSync('parcours/cours-sommaire.json', 'utf8'));
  const par = f => Object.fromEntries(Object.entries(sommaire).map(([n, d]) => [n, f(d)]));
  return {
    t: heureDuDepot(),
    diagrammes: diagrammesDuParcours(),
    essais: { blocs: (ESSAIS || []).map(b => ({ f: b.fichier, e: b.empreinte || '', l: b.essais.map(e => [e.n, e.question, e.titre]) })) },
    sais: par(d => d.sais || {}),
    empreintes: par(d => String(d.empreinte || '').slice(0, 16)),
    lettres: par(d => Object.keys(d.cours || {})),
  };
}
if (fs.existsSync('parcours/la-foi-catholique.html')) {
  const DONNEES = donneesEtude();
  ecrire('donnees-etude.json', JSON.stringify(DONNEES));
  const svg = (d, w = 1.6) => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  ecrire('etude.html', page({
    lang: 'fr', title: 'Étude · La foi catholique, cours par cours · Lumen Veritatis',
    description: 'Un parcours complet pour découvrir la foi catholique, de la Révélation à la vie spirituelle, avec un cours pour chaque sujet, des exercices et une autoévaluation.',
    chemin: '/etude.html',
    base: '/', hab: 'etude', familles: 'etude.html',
    main: `<h1 class="titre-cache">Étude</h1>
  <div class="et-charge" id="et-charge"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>
  <div class="res-plein-acts" id="et-acts">
    <button type="button" id="et-retour" class="res-plein-x" aria-label="Revenir">${svg('<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>')}</button>
    <button type="button" id="et-bible" class="res-plein-x res-plein-bible" aria-label="Ouvrir la Bible">${svg('<path d="M12 6.5C10.3 5.2 7.8 4.6 4 4.6v13.2c3.8 0 6.3.6 8 1.9 1.7-1.3 4.2-1.9 8-1.9V4.6c-3.8 0-6.3.6-8 1.9z"/><path d="M12 6.5v13.2"/>')}</button>
    <button type="button" id="et-ia" class="res-plein-x res-plein-bible res-plein-ia" aria-label="Poser une question à l’IA sur cette page" title="Question à l’IA">${svg('<path d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6zM18 13.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>', 1.5)}</button>
  </div>
  <script>document.body.classList.add('plein');</script>
  <script>const LIENS_COURS=${JSON.stringify(JSON.parse(fs.readFileSync('parcours/cours.json', 'utf8'))).replace(/</g, '\\u003c')};
  const SAIS_COURS=${JSON.stringify(DONNEES.sais)};
  const EMPREINTES_COURS=${JSON.stringify(DONNEES.empreintes)};
  const LETTRES_COURS=${JSON.stringify(DONNEES.lettres)};
  const THEMES_COURS=${JSON.stringify(themesDesCours()).replace(/</g, '\\u003c')};
  const DIAGRAMMES=${JSON.stringify(DONNEES.diagrammes).replace(/</g, '\\u003c')};
  const ESSAIS=${JSON.stringify(DONNEES.essais).replace(/</g, '\\u003c')};
  const DONNEES_T=${DONNEES.t};
  const COULEURS_DIAG=${JSON.stringify(fs.existsSync('parcours/couleurs-diagrammes.json') ? JSON.parse(fs.readFileSync('parcours/couleurs-diagrammes.json', 'utf8')).diagrammes || {} : {})};
  const DIVISIONS=${JSON.stringify(divisionsDuParcours().liste).replace(/</g, '\\u003c')};
  const EMPREINTE_PARCOURS='__EMPREINTE_PARCOURS__';
  const POLICES_COURS=${JSON.stringify(fs.existsSync(RACINE + 'polices-cours') ? fs.readdirSync(RACINE + 'polices-cours').map(f => f.replace(/\.woff2$/, '')) : [])};</script>
  <script>const LECON_SEULE=(function(){${fs.readFileSync('netlify/serveur/lecon.js', 'utf8').replace(/^export\s+/m, '')}return seuleLecon;})();</script>
  <script>${fs.readFileSync(PAGES + 'etude.js', 'utf8')}</script>`
  }));
}

/* Les saints : la liste et une page par vie (fabrication/saints.js). Leur
   contenu s'écrit dans vies/, que le robot du site range dans le coffre ; le
   site ne garde que les deux gabarits où le serveur le pose
   (netlify/edge-functions/vies.js) : une vie nouvelle paraît sans
   reconstruction. Pour essayer les pages : fabrication/essai-saints.js. */
const VIES = require('./saints.js')((() => {
  const b = JSON.parse(fs.readFileSync(CONTENU + 'bible.json', 'utf8')), textes = {};
  for (const l of b.data) { const t = textes[l.slug] = {}; for (const c of l.chapitres) { t[c.n] = {}; for (const v of c.versets) t[c.n][v.v] = v.t; } }
  return { livres: b.livres, textes };
})());
if (VIES) {
  fs.mkdirSync(`${OUT}/gabarits`, { recursive: true });
  fs.mkdirSync(`${OUT}/vies`, { recursive: true });
  const gabarit = (hab, script) => page({
    lang: 'fr', title: '@@LV_TITRE@@', description: '@@LV_DESCRIPTION@@', chemin: '/@@LV_CHEMIN@@', base: '/', hab, familles: 'saints.html',
    main: `@@LV_CONTENU@@\n<script>${fs.readFileSync(PAGES + script, 'utf8')}</script>`
  });
  ecrire('gabarits/saints.html', gabarit('saints', 'saints.js'));
  ecrire('gabarits/saint.html', gabarit('saints vie', 'saint-vie.js'));
  ecrire('vies/liste.json', JSON.stringify({
    titre: 'Les saints : leurs vies · Lumen Veritatis',
    description: 'La vie des saints racontée simplement, des Apôtres à aujourd’hui, avec le saint du jour.',
    chemin: '/saints.html', main: VIES.liste
  }));
  for (const v of VIES.pages) ecrire(`vies/v-${v.slug}.json`, JSON.stringify({ titre: v.titre, description: v.description, chemin: v.chemin, main: v.main }));
  /* les noms, pour la loupe de toutes les pages (commun/saints.js) */
  ecrire('vies/noms.json', JSON.stringify(VIES.noms));
  ecrire('vies/plan.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ['/saints.html', ...VIES.pages.map(v => v.chemin)].map(a => `  <url><loc>${ADRESSE}${a}</loc></url>`).join('\n') + '\n</urlset>\n');
  console.log('Saints : ' + VIES.pages.length + ' vies');
}

// le calendrier liturgique de France, une année par fichier, lu par l'accueil
if (fs.existsSync(CONTENU + 'liturgie')) {
  fs.mkdirSync(`${OUT}/liturgie`, { recursive: true });
  for (const f of fs.readdirSync(CONTENU + 'liturgie')) fs.copyFileSync(CONTENU + `liturgie/${f}`, `${OUT}/liturgie/${f}`);
}

// le texte de chaque audio d'Étude, qui suit la voix (fabrication/audio-texte.js,
// pages/etude.js, LES AUDIOS) : servi à /audios/ par le coffre, où le robot du
// site le range depuis cette copie, et sinon par le site ; il doit appartenir à
// un audio du catalogue, et ses mots tenir dans la durée de la voix
if (fs.existsSync(CONTENU + 'audios')) {
  const audios = {};
  for (const b of diagrammesDuParcours().blocs || []) for (const t of b.themes || []) for (const p of t.paires || []) if (p.audio) audios[p.audio.fichier.replace(/\.mp3$/, '')] = p.audio;
  fs.mkdirSync(`${OUT}/audios`, { recursive: true });
  for (const f of fs.readdirSync(CONTENU + 'audios')) {
    const nom = f.replace(/\.json$/, ''), a = audios[nom];
    if (!a) throw new Error('audios : texte sans audio au catalogue, ' + f);
    const d = JSON.parse(fs.readFileSync(CONTENU + `audios/${f}`, 'utf8'));
    if (!Array.isArray(d.mots) || !d.mots.length || !Array.isArray(d.paragraphes) || d.paragraphes[0] !== 0) throw new Error('audios : texte mal formé, ' + f);
    if (d.mots[d.mots.length - 1][0] > a.duree) throw new Error('audios : le texte dépasse la voix, ' + f);
    if (d.mots.some(m => typeof m[0] !== 'number' || typeof m[1] !== 'string' || (m.length > 2 && !['i', 'r'].includes(m[2])))) throw new Error('audios : mot mal formé, ' + f);
    fs.copyFileSync(CONTENU + `audios/${f}`, `${OUT}/audios/${f}`);
  }
}

// robots.txt et en-têtes : l'interrupteur des moteurs de recherche (REF)
ecrire('robots.txt', REF.ouvert
  ? `User-agent: *\nAllow: /\n\nSitemap: ${ADRESSE}/sitemap.xml\n${fs.existsSync(CONTENU + 'saints') ? `Sitemap: ${ADRESSE}/plan-saints.xml\n` : ''}`
  : `User-agent: *\nDisallow: /\n`);
if (!REF.ouvert) ecrire('_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n');

// les anciennes adresses (bibliothèque, article, à propos, /en/, Ressources, Articles) retombent sur l'accueil, en 301
ecrire('_redirects', ['/bibliotheque/*  /  301', '/article/*  /  301', '/a-propos/*  /  301', '/en/*  /  301', '/ressources.html  /  301', '/articles.html  /  301', '/articles/*  /  301'].join('\n') + '\n');

// table des livres bibliques pour la recherche de références (Jean 3:16)
const tableBible = (src, base) => {
  try {
    const b = JSON.parse(fs.readFileSync(src, 'utf8'));
    return { base, livres: b.livres.map(l => [l.nom, l.slug, l.nch]) };
  } catch (e) { return null; }
};
const bibFR = tableBible(CONTENU + 'bible.json', '/bible.html');
/* sans bible.json, la recherche serait un fichier vide servi sans erreur :
   on préfère une fabrication qui échoue à un site qui répond « rien trouvé » */
if (!bibFR) throw new Error(CONTENU + 'bible.json illisible : recherche-fr.js serait vide');
ecrire('recherche-fr.js', 'window.LUMEN_BIBLE=' + JSON.stringify(bibFR) + ';');

// les pages écrites à la main, complétées puis copiées
/* Les pages copiées reçoivent la description et le manifeste qui leur
   manquent, sans dupliquer ce qu'une page porte déjà. */
function metaCopie(h, desc){
  const e = x => String(x).replace(/"/g, '&quot;');
  let m = '';
  if (!/name="description"/.test(h)) m += `<meta name="description" content="${e(desc)}">\n`;
  if (!/rel="manifest"/.test(h)) m += `<link rel="manifest" href="/manifest.webmanifest">\n`;
  return m ? injecteAvant(h, '</head>', m) : h;
}
/* ── INJECTER AVANT LA DERNIÈRE BALISE, PAS LA PREMIÈRE ──
   Une page peut écrire « </body> » dans une chaîne JavaScript (les cadres
   isolés) : viser la première occurrence poserait l'ajout dans cette chaîne.
   On vise la dernière, qui est la vraie, et l'on s'arrête si elle manque. */
function injecteAvant(s, balise, ajout){
  const i = s.lastIndexOf(balise);
  if (i < 0) throw new Error('ancre ' + balise + ' introuvable');
  return s.slice(0, i) + ajout + s.slice(i);
}
if (fs.existsSync(PAGES + 'memoriser.html')) {
  let mh = fs.readFileSync(PAGES + 'memoriser.html', 'utf8');
  /* La bibliothèque de départ vient de contenu/memoriser.json. Une liste
     vide ne remplace pas ce que la page embarque. */
  {
    let catsSrc = null;
    if (fs.existsSync(CONTENU + 'memoriser.json')) {
      const cf = JSON.parse(fs.readFileSync(CONTENU + 'memoriser.json', 'utf8')).categories;
      if (Array.isArray(cf) && cf.length) catsSrc = cf;
    }
    if (catsSrc) {
      const cats = catsSrc;
      const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const vusC = new Set();
      for (const c of cats) {
        if (!c.id) { let b = slug(c.name && c.name.fr) || 'cat', id = b, k = 2; while (vusC.has(id)) id = b + '-' + (k++); c.id = id; }
        vusC.add(c.id);
        const vusV = new Set();
        for (const v of (c.verses || [])) {
          if (!v.id) { let b = slug(v.fr && v.fr.ref) || 'v', id = b, k = 2; while (vusV.has(id)) id = b + '-' + (k++); v.id = id; }
          vusV.add(v.id);
        }
      }
      const reMarq = /\/\*PRE_START\*\/[\s\S]*?\/\*PRE_END\*\//;
      if (reMarq.test(mh)) {
        /* remplacement par fonction : une chaîne interpréterait les motifs « $& », « $' »… présents dans un verset */
        const preSrc = '/*PRE_START*/const PRE=' + JSON.stringify(cats).replace(/</g, '\\u003c') + ';/*PRE_END*/';
        mh = mh.replace(reMarq, () => preSrc);
        console.log('Mémoriser : versets de base injectés (' + cats.length + ' catégories)');
        /* les mêmes, sans leurs notes, pour le connecteur du mentor
           (netlify/serveur/memoriser.js) : mêmes identifiants que la page */
        fs.mkdirSync(`${OUT}/gabarits`, { recursive: true });
        ecrire('gabarits/memoriser-base.json', JSON.stringify({ categories: cats.map(c => ({ id: c.id, nom: c.name.fr, bloc: c.bloc || '', versets: (c.verses || []).map(v => ({ id: v.id, ref: v.fr.ref, texte: v.fr.text })) })) }));
      }
    }
  }
  mh = injecteAvant(mh, '</head>', COMMUN_TAG);
  mh = injecteAvant(mh, '</head>', communJS('memoriser.html'));
  if (APPEARANCE_CSS && mh.indexOf('</head>') >= 0) {
    mh = injecteAvant(mh, '</head>', '<style>' + APPEARANCE_CSS + '</style>');
  }
  {
    const hOld = mh.match(/<header>[\s\S]*?<\/header>/);
    const fOld = mh.match(/<footer[^>]*>[\s\S]*?<\/footer>/);
    if (!hOld || !fOld) throw new Error('memoriser.html : header ou footer introuvable');
    mh = mh.replace(hOld[0], barreCanon());
    mh = mh.replace(fOld[0], piedCanon());
    mh = injecteAvant(mh, '</head>', '<style>' + BARRE_CSS + '</style>' + BARRE_TETE);
    mh = metaCopie(mh, 'Apprenez des versets de la Bible par cœur, par séries de questions à choix multiple.');
    mh = injecteAvant(mh, '</body>', '<script>' + BARRE_JS + '</scr' + 'ipt>');
    console.log('Mémoriser : barre et pied canoniques injectés');
  }
  mh = compteCanon(mh, 'memoriser.html');
  mh = injecteAvant(mh, '</body>', '<script src="/bible-panneau.js?v=' + PAN_V + '" defer><' + '/script>');
  mh = polices(injecteAvant(mh, '</head>', habillage('memoriser')), 'memoriser');
  fs.writeFileSync(`${OUT}/memoriser.html`, mh);
  console.log('Copié : memoriser.html');
}

// ── Fichiers communs à toutes les pages : panneau Bible, service worker, manifestes, icônes ──
// (hors de toute condition : chaque page les référence, ils doivent toujours être copiés)
if (fs.existsSync(RACINE + 'bible-panneau.js')) {
  fs.copyFileSync(RACINE + 'bible-panneau.js', `${OUT}/bible-panneau.js`);
  console.log('Copié : bible-panneau.js');
}
/* les pages fixes, servies telles quelles, sans la barre du site : la
   confidentialité et les mentions légales (un lien y mène depuis « Mon
   compte », commun/compte.js), les nouveautés et la Liturgie des Heures
   (ouvertes depuis l'accueil) */
for (const f of ['memoriser-manifest.webmanifest', 'manifest.webmanifest', 'confidentialite.html', 'nouveautes.html', 'heures.html']) {
  if (fs.existsSync(RACINE + f)) fs.copyFileSync(RACINE + f, `${OUT}/${f}`);
}
/* le service worker reçoit sa version du build : empreinte de la page, du
   panneau et de lui-même, pour qu'un changement de l'un renouvelle le cache */
if (fs.existsSync(RACINE + 'memoriser-sw.js')) {
  const swSrc = fs.readFileSync(RACINE + 'memoriser-sw.js', 'utf8');
  const SW_V = crypto.createHash('md5').update(swSrc + PAN_V + fs.readFileSync(`${OUT}/memoriser.html`, 'utf8')).digest('hex').slice(0, 8);
  if (!/__VERSION__/.test(swSrc) || !/__PAN_V__/.test(swSrc)) throw new Error('memoriser-sw.js : marqueurs __VERSION__ / __PAN_V__ absents');
  fs.writeFileSync(`${OUT}/memoriser-sw.js`, swSrc.replace(/__VERSION__/g, SW_V).replace(/__PAN_V__/g, PAN_V)   /* toutes les occurrences : la première est dans un commentaire */);
}
/* les images dessinées pour le site (le chapelet), servies telles quelles */
fs.mkdirSync(`${OUT}/images`, { recursive: true });
for (const f of fs.readdirSync(RACINE + 'images')) fs.copyFileSync(RACINE + `images/${f}`, `${OUT}/images/${f}`);
/* les polices, servies par le site lui-même */
if (fs.existsSync(RACINE + 'polices')) {
  fs.mkdirSync(`${OUT}/polices`, { recursive: true });
  for (const f of fs.readdirSync(RACINE + 'polices')) fs.copyFileSync(RACINE + `polices/${f}`, `${OUT}/polices/${f}`);
}
/* Les polices des cours d'Étude : les fichiers mêmes que chaque cours
   embarque, sortis une fois pour toutes (nommés d'après leur empreinte).
   Étude remplace dans un cours chaque police reconnue par son adresse ici,
   pour qu'un cours ne transporte plus ses polices à chaque ouverture ;
   l'affichage reste le même, octet pour octet. Le cadre du cours est
   isolé : ces fichiers se servent sans mot de passe et à toute origine
   (porte.js, netlify.toml). */
if (fs.existsSync(RACINE + 'polices-cours')) {
  fs.mkdirSync(`${OUT}/polices-cours`, { recursive: true });
  for (const f of fs.readdirSync(RACINE + 'polices-cours')) fs.copyFileSync(RACINE + `polices-cours/${f}`, `${OUT}/polices-cours/${f}`);
  /* le parcours d'Étude prend les polices du site (Cormorant Garamond, EB
     Garamond) : son cadre isolé ne les lit qu'ici, à toute origine, sous le
     nom « site-… » (pages/etude.js, « LE SOMMAIRE DE LIVRE ») */
  for (const f of ['cormorant-garamond-latin-normal', 'cormorant-garamond-latin-ext-normal', 'eb-garamond-latin-normal', 'eb-garamond-latin-ext-normal'])
    fs.copyFileSync(RACINE + `polices/${f}.woff2`, `${OUT}/polices-cours/site-${f}.woff2`);
}
if (fs.existsSync(RACINE + 'icones')) {
  fs.mkdirSync(`${OUT}/icones`, { recursive: true });
  for (const ic of fs.readdirSync(RACINE + 'icones')) fs.copyFileSync(RACINE + `icones/${ic}`, `${OUT}/icones/${ic}`);
}
console.log('Copié : memoriser-sw.js + manifests + icônes');

/* ── Le parcours « La foi catholique » et ses cours ──
   parcours/ garde le parcours tel que la skill parcours-etude l'a produit,
   cours.json, qui relie la clé d'un sujet à son cours
   (fichier#ouverture-<lettre>), et cours-sommaire.json, qui décrit les
   fichiers de cours (un par thème, faits avec cours-html). Les fichiers
   eux-mêmes vivent dans le coffre R2 et se servent à /parcours/cours/
   (netlify/edge-functions/fichiers.js) : chaque lien se vérifie ici contre
   le sommaire, fichier et lettre du cours.
   Le fichier du parcours reste intact : c'est ici que chaque thème qui a
   son fichier de cours reçoit le bouton du cours, dans son
   en-tête, visible sans déplier le thème (un bouton par thème, pas par
   sujet : « pas sur chaque leçon mais sur chaque bloc/cours »). Le moteur
   du parcours ne met pas la clé dans la page ; il affiche le numéro du
   thème, que la fabrication calcule d'après l'ordre des thèmes du
   contenu, comme le moteur. Dans Étude, le parcours tourne dans un cadre
   isolé : le bouton demande à la page d'ouvrir le choix des cours du
   thème (message lvTheme, voir pages/etude.js) ; ouvert seul, il mène au
   fichier. */
if (fs.existsSync('parcours/la-foi-catholique.html')) {
  fs.mkdirSync(`${OUT}/parcours`, { recursive: true });
  const liens = JSON.parse(fs.readFileSync('parcours/cours.json', 'utf8'));
  const sommaire = JSON.parse(fs.readFileSync('parcours/cours-sommaire.json', 'utf8'));
  let ph = fs.readFileSync('parcours/la-foi-catholique.html', 'utf8');
  /* chaque bloc reçoit la couleur de sa grande partie, que le moteur du
     parcours lit sur le bloc ; le fichier du parcours reste tel quel */
  {
    const { couleurDe } = divisionsDuParcours();
    ph = ph.replace(/<bloc\b([^>]*)\bnom="([^"]*)"([^>]*)>/g, (t, a, nom, b) =>
      couleurDe[nom] && !/\bcouleur=/.test(a + b) ? `<bloc${a}nom="${nom}" couleur="${couleurDe[nom]}"${b}>` : t);
  }
  const parTheme = {};
  let num = 0, trouves = 0;
  for (const th of ph.match(/<theme\b[\s\S]*?<\/theme>/g) || []) {
    num++;
    const fichiers = new Set();
    for (const s of th.match(/<sujet\b[^>]*\bcle="[^"]+"/g) || []) {
      const u = liens[s.match(/cle="([^"]+)"/)[1]];
      if (!u) continue;
      trouves++;
      const [fichier, ancre] = u.split('#');
      if (!sommaire[fichier]) throw new Error('parcours : fichier de cours absent du sommaire, ' + u);
      if (!sommaire[fichier].cours[(ancre || '').replace(/^ouverture-/, '')]) throw new Error('parcours : cours absent de son fichier, ' + u);
      fichiers.add(fichier);
    }
    if (fichiers.size > 1) throw new Error(`parcours : le thème ${num} renvoie à plusieurs fichiers de cours (${[...fichiers].join(', ')})`);
    if (fichiers.size) parTheme[String(num).padStart(2, '0')] = [...fichiers][0];
  }
  /* la liste des cours, pour le mentor (netlify/serveur/etude.js) : chaque
     thème, son bloc, son fichier, et ses cours [clé, titre, lettre] */
  {
    const clair = t => String(t || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0');
    const themes = [];
    for (const b of ph.match(/<bloc\b[\s\S]*?<\/bloc>/g) || []) for (const th of b.match(/<theme\b[\s\S]*?<\/theme>/g) || []) {
      const cours = [];
      for (const s of th.match(/<sujet\b(?:[^>"]|"[^"]*")*>/g) || []) {
        const cle = (s.match(/\bcle="([^"]+)"/) || [])[1], u = liens[cle];
        if (u) cours.push([cle, clair((s.match(/\btitre="([^"]*)"/) || [])[1]), u.split('#')[1].replace(/^ouverture-/, ''), u.split('#')[0]]);
      }
      if (cours.length) themes.push({ theme: clair((th.match(/\btitre="([^"]*)"/) || [])[1]), bloc: clair((b.match(/\bnom="([^"]*)"/) || [])[1]), fichier: cours[0][3], cours: cours.map(c => c.slice(0, 3)) });
    }
    if (themes.reduce((n, t) => n + t.cours.length, 0) !== trouves) throw new Error('parcours : la liste des cours pour le mentor est incomplète');
    fs.mkdirSync(`${OUT}/gabarits`, { recursive: true });
    fs.writeFileSync(`${OUT}/gabarits/etude-cours.json`, JSON.stringify(themes), 'utf8');
  }
  const absents = Object.keys(liens).length - trouves;
  if (absents) throw new Error(`parcours : ${absents} sujet(s) de cours.json introuvable(s) dans le parcours`);
  /* le bouton est une icône seule (Emmanuel : « au lieu de “ouvrir le
     cours” mets plutôt une icône »), un mortier de diplômé, dans un cadre
     fin à l'accent du thème ; son nom reste dit aux lecteurs d'écran et
     au survol */
  const icone = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M2.5 9.2 12 4.8l9.5 4.4L12 13.6z"/><path d="M6.5 11.1v4.6c1.6 1.4 3.4 2.1 5.5 2.1s3.9-.7 5.5-2.1v-4.6"/><path d="M21.5 9.2v5.3"/></svg>';
  const boutons = '<style>.lv-cours{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;'
    + 'color:var(--a);box-shadow:inset 0 0 0 .5px var(--a);transition:background .25s,color .25s}'
    + '.lv-cours svg{display:block}'
    + '@media (hover:hover) and (pointer:fine){.lv-cours:hover{background:var(--a);color:#000}}'
    + '@media (max-width:640px){.lv-cours{width:44px;height:44px}}</style>'
    + '<script>(function(){var L=' + JSON.stringify(parTheme) + ',I=' + JSON.stringify(icone) + ';'
    + 'var cadre=(function(){try{return parent!==window}catch(e){return true}})();'
    + 'function pose(){document.querySelectorAll(".th").forEach(function(th){'
    + 'var h=th.querySelector(".th-h"),g=h&&h.querySelector(".tag"),v=h&&h.querySelector(".th-v");'
    + 'if(!h||!g||!v||h.querySelector(".lv-cours"))return;var u=L[g.textContent.trim()];if(!u)return;'
    + 'var a=document.createElement("a");a.className="lv-cours";a.href="cours/"+u;a.innerHTML=I;a.setAttribute("aria-label","Choisir un cours du thème");a.title="Les cours du thème";'
    + 'a.addEventListener("click",function(e){e.stopPropagation();if(!cadre)return;e.preventDefault();'
    + 'try{parent.postMessage({lvTheme:u},"*")}catch(x){}});'
    + 'a.addEventListener("keydown",function(e){e.stopPropagation()});'
    + 'h.insertBefore(a,v)})}'
    + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(pose,0)});else setTimeout(pose,0)})();</scr' + 'ipt>';
  /* ── LE PARCOURS TEL QU'IL SERT SUR LE SITE ──
     Le fichier garde ce que la skill y a mis pour un usage hors du site.
     Sur le site, les cours sont déjà faits et la progression se garde
     d'elle-même (« ça ne servira pas pour le site ») : les boutons
     « Copier » disparaissent, et la présentation du parcours ne parle
     plus ni de copier pour l'IA, ni du bouton Enregistrer. */
  const sansCopie = ' Chaque sujet, chaque thème, chaque bloc, et le parcours entier depuis cette bannière, se copie d’un toucher pour être demandé à l’IA en livre (skill livre-html), en diagramme (skill diagrammes-interactifs), en cours (skill cours-html) ou en article.';
  const progression = /<p>La progression se garde d’elle-même dans le navigateur quand il le permet\.[\s\S]*?<\/p>/;
  if (!ph.includes(sansCopie) || !progression.test(ph)) throw new Error('parcours : la présentation a changé, revoir les retouches du site dans build-bi.js');
  ph = ph.replace(sansCopie, '').replace(progression, () => '<p>La progression se garde d’elle-même et se retrouve d’un appareil à l’autre.</p>');
  ph = injecteAvant(ph, '</body>', '<style>.cpw,.th-cp{display:none!important}</style>');
  ph = injecteAvant(ph, '</body>', boutons);
  /* ── L'ÉTAT D'UN SUJET QUI A SON COURS VIENT DU COURS ──
     (Emmanuel : que la barre du parcours soit « lié au truc des cours,
     l'autoévaluation ») Pour un sujet dont le cours existe, Étude tire
     l'état des affirmations « Je sais… » cochées dans ce cours : aucune,
     à faire ; une partie, en cours ; toutes, terminé. Étude envoie l'état
     calculé (message lvAuto) ; le sujet le prend par le même chemin qu'un
     toucher, si bien que le rail et la progression gardée suivent.
     Les sujets ne montrent aucun bouton d'état (« À faire », « À revoir »…) :
     Emmanuel les a retirés du parcours ; un « À revoir » déjà posé se
     retire en même temps, et le sujet reprend l'état de son cours. */
  const auto = '<style>.cw .sel{display:none!important}</style>'
    + '<script>(function(){var A=' + JSON.stringify(Object.keys(liens)) + ';'
    + 'function cw(){var r={};document.querySelectorAll(".cw").forEach(function(c){if(c._S&&A.indexOf(c._S.cle)>=0){c.classList.add("lv-auto");r[c._S.cle]=c}});return r}'
    + 'function bt(c,e){return c.querySelector(\'.sel button[data-e="\'+e+\'"]\')}'
    + 'function pose(m){var L=cw();Object.keys(L).forEach(function(k){var c=L[k],e=m[k]||"a-faire";'
    + 'if(c._S.etat!==e){var b=bt(c,e);if(b)b.click()}})}'
    + 'window.addEventListener("message",function(ev){var d=ev.data;if(ev.source===parent&&d&&d.lvAuto&&typeof d.lvAuto==="object")pose(d.lvAuto)});'
    + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",cw);else cw()})();</scr' + 'ipt>';
  ph = injecteAvant(ph, '</body>', auto);
  /* ── LES POLICES DU PARCOURS ──
     Le parcours embarque ses polices, comme les cours : sur le site, elles
     sortent du fichier, rangées avec celles des cours (polices-cours,
     nommées d'après l'empreinte de leur texte), et le parcours n'en garde
     que l'adresse. Le navigateur les télécharge une fois, au lieu de les
     reprendre avec le parcours ; l'affichage reste le même. */
  {
    fs.mkdirSync(`${OUT}/polices-cours`, { recursive: true });
    let sorties = 0;
    ph = ph.replace(/url\((["']?)data:font\/woff2;base64,([A-Za-z0-9+/=]+)\1\)/g, (t, q, b) => {
      const h = require('crypto').createHash('sha256').update(b).digest('hex').slice(0, 24);
      const f = `${OUT}/polices-cours/${h}.woff2`;
      if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(b, 'base64'));
      sorties++;
      return `url(/polices-cours/${h}.woff2)`;
    });
    console.log(`Parcours : ${sorties} polices servies à part`);
  }
  fs.writeFileSync(`${OUT}/parcours/la-foi-catholique.html`, ph);
  /* ── LE PARCOURS QU'AFFICHE ÉTUDE ──
     Dans Étude, les thèmes ne se déplient pas : la liste « ce que tu y
     apprends » de chaque sujet n'y paraît jamais, et elle fait presque tout
     le poids du fichier. Étude ouvre donc une copie où chaque sujet ne garde
     que sa balise (titre, clé, description), bien plus vite construite
     (Emmanuel : « quand une page est en cache, c'est censé s'afficher
     directement »). Le fichier entier reste à son adresse, pour l'IA et les
     moteurs de recherche. */
  const affiche = ph.replace(/(<sujet\b(?:[^>"]|"[^"]*")*>)[\s\S]*?(<\/sujet>)/g, '$1$2');
  fs.writeFileSync(`${OUT}/parcours/la-foi-catholique.etude.html`, affiche);
  console.log(`Parcours : ${Object.keys(parTheme).length} thèmes reliés à leur fichier de cours`);
}

// ── La Sainte Bible : page de lecture, puis données par livre des deux traductions ──
if (fs.existsSync(PAGES + 'bible.html')) {
  let bh = fs.readFileSync(PAGES + 'bible.html', 'utf8');
  bh = injecteAvant(bh, '</head>', COMMUN_TAG);
  bh = injecteAvant(bh, '</head>', communJS('bible.html'));
  if (APPEARANCE_CSS && bh.indexOf('</head>') >= 0) {
    bh = injecteAvant(bh, '</head>', '<style>' + APPEARANCE_CSS + '</style>');
  }
  {
    const hOld = bh.match(/<header>[\s\S]*?<\/header>/);
    const fOld = bh.match(/<footer[^>]*>[\s\S]*?<\/footer>/);
    if (!hOld || !fOld) throw new Error('bible.html : header ou footer introuvable');
    bh = bh.replace(hOld[0], barreCanon());
    bh = bh.replace(fOld[0], piedCanon());
    bh = injecteAvant(bh, '</head>', '<style>' + BARRE_CSS + '</style>' + BARRE_TETE);
    bh = metaCopie(bh, 'La Sainte Bible, traduction Chérubin. Lecture en ligne, Ancien et Nouveau Testament.');
    bh = injecteAvant(bh, '</body>', '<script>' + BARRE_JS + '</scr' + 'ipt>');
    console.log('Bible : barre et pied canoniques injectés');
  }
  bh = compteCanon(bh, 'bible.html');
  /* l'onglet Bible au bord gauche, sur la page Bible aussi (Emmanuel) */
  bh = injecteAvant(bh, '</body>', '<script src="/bible-panneau.js?v=' + PAN_V + '" defer><' + '/script>');
  bh = polices(injecteAvant(bh, '</head>', habillage('bible')), 'bible');
  fs.writeFileSync(`${OUT}/bible.html`, bh);
  console.log('Copié : bible.html');

/* ════════ MISE EN PAGE POÉTIQUE ════════
   Comme dans une Bible imprimée, chaque verset poétique tient sa ligne, et
   sa seconde moitié, qui répond à la première, est mise en retrait : c'est
   le balancement de la poésie hébraïque. La décision se prend à la
   fabrication ; le texte reste intact, il reçoit seulement :
     p = 1        ce verset se lit en vers, en bloc à lui seul
     c = [i, …]   les endroits où couper : chaque i est l'indice de l'ESPACE
                  qui termine une ligne. L'espace reste dans sa ligne, si
                  bien que la suite des caractères affichés est celle du
                  verset : les surlignages de fragments, qui travaillent sur
                  des positions, ne bougent pas.
   c reste une liste de positions, jamais de textes découpés : ce sont les
   positions qui garantissent que rien ne se décale. */

/* Qui est en vers. true = le livre entier. Sinon une liste d'étendues
   [chapitre de départ, verset, chapitre d'arrivée, verset]. POESIE_SAUF
   retire des étendues d'un livre déclaré entièrement poétique : ce sont les
   pages de récit enchâssées dans un livre de poèmes. */
const POESIE = {
  /* Les livres poétiques et sapientiaux */
  'psaumes': true,
  'proverbes': true,
  'cantique-des-cantiques': true,
  'ecclesiaste': true,
  'sagesse': true,
  'ecclesiastique': true,                      // le Siracide
  'job': [[3, 1, 42, 6]],                      // le prologue et l'épilogue sont un récit

  /* Les poèmes enchâssés dans les livres du récit */
  'genese': [[3, 14, 3, 19], [4, 23, 4, 24], [9, 25, 9, 27], [25, 23, 25, 23],
             [27, 27, 27, 29], [27, 39, 27, 40], [49, 2, 49, 27]],  // sentence d'Éden, chant de Lamek, bénédictions
  'exode': [[15, 1, 15, 18], [15, 21, 15, 21]],                  // cantique de Moïse, chant de Miryam
  'nombres': [[6, 24, 6, 26], [10, 35, 10, 36], [21, 17, 21, 18], [21, 27, 21, 30],
              [23, 7, 23, 10], [23, 18, 23, 24], [24, 3, 24, 9], [24, 15, 24, 24]],  // bénédiction sacerdotale, oracles de Balaam
  'deuteronome': [[32, 1, 32, 43], [33, 2, 33, 29]],             // cantique et bénédictions
  'josue': [[10, 12, 10, 13]],
  'juges': [[5, 2, 5, 31], [14, 18, 14, 18], [15, 16, 15, 16]],  // cantique de Débora, devinettes de Samson
  'ruth': [[1, 16, 1, 17]],                                      // « où tu iras j'irai »
  '1-samuel': [[2, 1, 2, 10], [15, 22, 15, 23]],                 // cantique d'Anne
  '2-samuel': [[1, 19, 1, 27], [22, 2, 22, 51], [23, 1, 23, 7]], // élégie sur Saül, psaume de David
  '1-rois': [[8, 12, 8, 13], [12, 16, 12, 16]],
  '2-rois': [[19, 21, 19, 34]],                                  // l'oracle d'Isaïe sur Sennachérib
  '1-chroniques': [[16, 8, 16, 36]],
  'tobie': [[13, 1, 13, 18]],
  'judith': [[16, 1, 16, 17]],
  /* Le premier livre des Maccabées est un récit, mais il s'interrompt cinq
     fois pour chanter : deux complaintes sur Jérusalem, la lamentation de
     Mattathias, l'éloge de Judas et celui de Simon. */
  '1-maccabees': [[1, 25, 1, 28], [1, 36, 1, 40], [2, 7, 2, 13], [3, 3, 3, 9],
                  [3, 45, 3, 45], [14, 4, 14, 15]],

  /* Les prophètes : oracles en vers, récits en prose */
  'isaie': true,
  'jeremie': [[2, 1, 6, 30], [8, 4, 10, 25], [12, 1, 13, 27], [14, 1, 15, 21], [17, 1, 17, 18],
              [18, 13, 18, 17], [20, 7, 20, 18], [22, 6, 23, 40], [25, 30, 25, 38],
              [30, 1, 31, 40], [46, 1, 51, 58]],
  'lamentations': true,
  'baruch': [[3, 9, 5, 9]],
  'ezechiel': [[19, 1, 19, 14], [26, 17, 26, 18], [27, 3, 27, 36], [28, 12, 28, 19],
               [30, 2, 30, 19], [31, 2, 31, 18], [32, 2, 32, 32]],
  'daniel': [[2, 20, 2, 23], [3, 26, 3, 45], [3, 52, 3, 90], [4, 31, 4, 32], [6, 27, 6, 28],
             [7, 9, 7, 10], [7, 13, 7, 14]],                     // prière d'Azarias, cantique des trois jeunes gens, visions
  'osee': [[2, 1, 2, 25], [4, 1, 14, 10]],
  'joel': true,
  'amos': true,
  'abdias': true,
  'jonas': [[2, 3, 2, 10]],                                      // le psaume dans le poisson
  'michee': true,
  'nahum': true,
  'habacuc': true,
  'sophonie': true,
  'zacharie': [[9, 1, 11, 3], [13, 7, 13, 9]],

  /* Le Nouveau Testament : béatitudes, cantiques et hymnes */
  'matthieu': [[5, 3, 5, 12]],
  'luc': [[1, 46, 1, 55], [1, 68, 1, 79], [2, 14, 2, 14], [2, 29, 2, 32]],  // Magnificat, Benedictus, Gloria, Nunc dimittis
  'jean': [[1, 1, 1, 18]],                                       // le prologue
  'romains': [[11, 33, 11, 36]],
  '1-corinthiens': [[13, 1, 13, 13]],                            // l'hymne à la charité
  'philippiens': [[2, 6, 2, 11]],
  'colossiens': [[1, 15, 1, 20]],
  'ephesiens': [[1, 3, 1, 14]],                                  // la bénédiction inaugurale
  '1-pierre': [[2, 21, 2, 25]],                                  // le serviteur souffrant
  '1-timothee': [[3, 16, 3, 16]],
  '2-timothee': [[2, 11, 2, 13]],
  'apocalypse': [[4, 11, 4, 11], [5, 9, 5, 13], [7, 15, 7, 17], [11, 17, 11, 18],
                 [12, 10, 12, 12], [15, 3, 15, 4], [19, 1, 19, 8]]
};
const POESIE_SAUF = {
  /* Isaïe : les chapitres de récit autour d'Ézéchias, et le cantique qu'ils
     enferment reste, lui, en vers (38, 9-20). */
  'isaie': [[7, 1, 7, 9], [20, 1, 20, 6], [36, 1, 38, 8], [38, 21, 39, 8]],
  'amos': [[7, 10, 7, 17]]                                       // Amos devant Amasias
};

/* ── DEUX RÉGIMES DE POÉSIE, ET ILS NE SE LISENT PAS PAREIL ──
   Une SENTENCE est un dicton qui se suffit à lui-même : chacune est posée
   seule, entourée d'air (s = 1).
   Un POÈME SUIVI est une seule coulée (un psaume, un oracle) : ses lignes se
   serrent, et l'air ne revient qu'aux titres de section.
   Tout ce qui n'est pas listé ici est un poème suivi. */
const SENTENCES = {
  /* Les deux grands recueils de dictons de Salomon. Les chapitres 1 à 9 en
     sont exclus : ce sont des discours suivis, pas des dictons. De même
     30 (les nombres d'Agour) et 31 (la femme vaillante, acrostiche). */
  'proverbes': [[10, 1, 22, 16], [25, 1, 29, 27]],
  /* Le Siracide est un livre de sentences, sauf ses grands poèmes : l'éloge
     de la Sagesse, celui de la création, celui des Pères, et la prière
     finale. */
  'ecclesiastique': [[1, 1, 23, 27], [25, 1, 42, 14]]
};
function estSentence(slug, ch, v) {
  const t = SENTENCES[slug];
  return !!t && t.some(e => dansEtendue(e, ch, v));
}

const dansEtendue = (et, ch, v) => {
  const [c1, v1, c2, v2] = et;
  if (ch < c1 || ch > c2) return false;
  if (ch === c1 && v < v1) return false;
  if (ch === c2 && v > v2) return false;
  return true;
};
function estPoetique(slug, ch, v) {
  const p = POESIE[slug];
  if (!p) return false;
  const sauf = POESIE_SAUF[slug];
  if (sauf && sauf.some(e => dansEtendue(e, ch, v))) return false;
  if (p === true) return true;
  return p.some(e => dansEtendue(e, ch, v));
}

/* Où couper. On préfère la ponctuation la plus forte, et parmi elles celle
   qui tombe le plus près du milieu : c'est presque toujours la charnière du
   verset. Aucune ligne ne descend sous vingt-quatre caractères, pour ne pas
   laisser un lambeau tout seul. */
const POIDS = { ';': 3, ':': 2.5, '!': 2.2, '?': 2.2, '.': 2, ',': 1 };
function coupesVerset(t) {
  const n = t.length;
  if (n < 70) return null;
  const cand = [];
  /* une vraie espace seulement : l'espace insécable qui suit « ? » ou « ! »
     annonce un guillemet fermant, et couper là rejetterait le « » » seul en
     tête de la ligne suivante */
  const re = /[;:!?.,] /g;
  let m;
  while ((m = re.exec(t))) {
    const k = m.index + 1;                       // l'indice de l'espace
    if (k > 0 && k < n - 1) cand.push([k, POIDS[t[m.index]]]);
  }
  if (!cand.length) return null;
  const choisit = (a, b) => {
    const L = b - a;
    if (L < 70) return null;
    const ok = cand.filter(([k]) => k >= a + 24 && k <= b - 24);
    if (!ok.length) return null;
    const wmax = Math.max(...ok.map(x => x[1]));
    const forts = ok.filter(x => x[1] === wmax);
    let best = forts[0], d = Infinity;
    for (const f of forts) {
      const e = Math.abs((f[0] - a) / L - 0.5);
      if (e < d) { d = e; best = f; }
    }
    return best[0];
  };
  const c1 = choisit(0, n);
  if (c1 === null) return null;
  const out = [c1];
  /* une troisième ligne quand une moitié reste trop longue pour l'œil */
  for (const [a, b] of [[0, c1 + 1], [c1 + 1, n]]) {
    if (b - a > 92) { const k = choisit(a, b); if (k !== null) out.push(k); }
  }
  return out.sort((x, y) => x - y);
}
/* ── LES PARAGRAPHES DE LA PROSE ──
   Un chapitre de récit d'un seul tenant est une muraille : on le découpe en
   paragraphes, sans rien affirmer sur le sens. La coupure ne tombe qu'après
   une phrase achevée, et seulement quand le paragraphe a de quoi tenir
   debout. Un titre de section ouvre toujours un paragraphe ; c'est la page
   qui le montre, pas la donnée. Les paragraphes de prose sont voulus par
   Emmanuel ; l'interrupteur ci-dessous reste. */
const PARAGRAPHES = true;
const FIN_PHRASE = /[.!?…][»"'\u2019\u201d\)\]]*\s*$/;
function poseParagraphes(ch) {
  if (!PARAGRAPHES) return 0;
  let nb = 0, depuis = 0, signes = 0;
  const t = ch.titres ? ch.titres.reduce((m, x) => (x && x.titre && (m[x.v] = 1), m), {}) : {};
  if (ch.lettres) ch.lettres.forEach(x => { if (x && x.l) t[x.v] = 1; });   // une lettre d'acrostiche ouvre aussi un paragraphe
  for (const v of ch.versets) {
    if (v.p) { depuis = 0; signes = 0; continue; }   // les vers ne se groupent pas
    if (t[v.v]) { depuis = 0; signes = 0; }          // un titre ouvre déjà un paragraphe
    depuis++; signes += v.t.length;
    const acheve = FIN_PHRASE.test(v.t);
    const assez = depuis >= 3 && signes >= 420;
    const trop = depuis >= 7 || signes >= 900;
    if (acheve && (assez || trop)) { v.fin = 1; depuis = 0; signes = 0; nb++; }
  }
  /* fin = 1 marque le DERNIER verset d'un paragraphe : c'est plus sûr que de
     marquer le premier, car le rendu ferme alors le paragraphe et en rouvre
     un seulement s'il reste quelque chose. */
  return nb;
}
/* ── LES VERSETS DE LA SEPTANTE ──
   Un verset que seule la Septante contient (1 Rois 2:35a, Proverbes 9:12a…)
   vit à la suite du verset hébreu qui le précède, précédé de son numéro entre
   deux « word joiner » (U+2060) : la page le dessine en petit numéro. En vers,
   il ouvre une nouvelle ligne : le texte porte alors un « \n » devant lui,
   comme les fins de vers de la Séraphin. Pour la Chérubin, ces « \n » sont
   convertis ici en coupes (vers) ou en simples espaces (prose), et chaque
   ligne reçoit ensuite ses propres coupes. */
function coupesParLignes(t) {
  const lignes = t.split('\n');
  let txt = '', out = [];
  lignes.forEach((l, i) => {
    if (i) { out.push(txt.length); txt += ' '; }
    const base = txt.length;
    const c = coupesVerset(l);
    if (c) c.forEach(k => out.push(base + k));
    txt += l;
  });
  return { t: txt, c: out.sort((x, y) => x - y) };
}
/* ── LES DEUX BIBLES SE PRÉSENTENT DE LA MÊME FAÇON ──
   (Emmanuel : « il faut que Chérubin et Séraphin soient constantes ») Un même
   verset est en vers dans les deux traductions, et un même paragraphe finit
   au même verset. Les vers : la Séraphin marque ses fins de vers par des
   « \n » posés par le traducteur ; un verset qui en porte et que les étendues
   de la Chérubin ne rangent pas parmi les vers (un oracle cité, la prière
   d'Azarias) est donc en vers aussi chez la Chérubin, qui lui trouve ses
   propres coupes. Les paragraphes : leurs fins vivent dans
   contenu/paragraphes.json, décidées d'après le sens du texte (clé
   « livre|chapitre », valeur : les versets de prose qui terminent un
   paragraphe), et valent pour les deux traductions, qui ont la même
   numérotation. Un chapitre absent de ce fichier retombe sur le calcul de
   longueur de poseParagraphes ; la Séraphin reprend alors les fins de la
   Chérubin. */
const VERS_COMMUNS = new Set();
const PARAGRAPHES_CHERUBIN = new Map();
const PARAGRAPHES_SENS = (() => {
  const f = CONTENU + 'paragraphes.json';
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
})();
function reperePoesieSeraphin() {
  const src = [CONTENU + 'bible-seraphin.json', 'bible-seraphin.json'].find(p => fs.existsSync(p));
  if (!src) return;
  for (const livre of JSON.parse(fs.readFileSync(src, 'utf8')).data) {
    for (const ch of livre.chapitres) {
      for (const v of ch.versets) {
        if (v.t.indexOf('\n') < 0) continue;
        if (POESIE[livre.slug] && estPoetique(livre.slug, ch.n, v.v)) continue;
        VERS_COMMUNS.add(livre.slug + '|' + ch.n + '|' + v.v);
      }
    }
  }
}
/* Les fins de paragraphe d'un chapitre : celles décidées d'après le sens
   quand le chapitre est dans paragraphes.json, sinon le calcul de longueur.
   Seul un verset de prose compte, et seulement s'il est suivi d'un autre
   verset de prose du chapitre : les autres fins viennent d'elles-mêmes. */
function posePar(livre, ch, cherubin) {
  const cle = livre.slug + '|' + ch.n;
  const sens = PARAGRAPHES_SENS[cle];
  if (Array.isArray(sens)) {
    const fins = new Set(sens);
    ch.versets.forEach((v, i) => {
      const suivant = ch.versets[i + 1];
      if (fins.has(v.v) && !v.p && suivant && !suivant.p) v.fin = 1;
    });
    PARAGRAPHES_CHERUBIN.set(cle, null);
    return;
  }
  if (cherubin) { poseParagraphes(ch); PARAGRAPHES_CHERUBIN.set(cle, ch.versets.filter(v => v.fin).map(v => v.v)); return; }
  const fins = PARAGRAPHES_CHERUBIN.get(cle);
  if (!fins) { poseParagraphes(ch); return; }
  for (const v of ch.versets) if (fins.indexOf(v.v) >= 0) v.fin = 1;
}
/* ── LES LIGNES DÉCIDÉES D'APRÈS LE SENS ──
   Les coupes de ligne de la Chérubin sont d'abord calculées (coupesVerset),
   sans regarder le sens ; contenu/vers.json garde, verset par verset
   (« livre|chapitre|verset »), les lignes décidées d'après le sens du texte
   et d'après le parallélisme des vers : elles remplacent le calcul. Les
   lignes mises bout à bout (une espace entre elles) redonnent exactement le
   texte du verset, sinon la fabrication s'arrête. La Séraphin garde les
   fins de vers de son traducteur. */
const LIGNES_DECIDEES = (() => {
  const f = CONTENU + 'vers.json';
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
})();
function poseLignesDecidees(slug, n, v) {
  const lignes = LIGNES_DECIDEES[slug + '|' + n + '|' + v.v];
  if (!lignes) return;
  if (lignes.join(' ') !== v.t) throw new Error('vers.json : les lignes de ' + slug + ' ' + n + ':' + v.v + ' ne redonnent pas le texte du verset');
  const c = [];
  let k = 0;
  for (let i = 0; i < lignes.length - 1; i++) { k += lignes[i].length; c.push(k); k++; }
  if (c.length) v.c = c; else delete v.c;
}
function posePoesie(livre) {
  let nb = 0;
  for (const ch of livre.chapitres) {
    for (const v of ch.versets) {
      const poe = (POESIE[livre.slug] && estPoetique(livre.slug, ch.n, v.v)) || VERS_COMMUNS.has(livre.slug + '|' + ch.n + '|' + v.v);
      if (!poe) { if (v.t.indexOf('\n') >= 0) v.t = v.t.replace(/\n/g, ' '); continue; }
      v.p = 1; nb++;
      if (estSentence(livre.slug, ch.n, v.v)) v.s = 1;
      if (v.t.indexOf('\n') >= 0) { const r = coupesParLignes(v.t); v.t = r.t; if (r.c.length) v.c = r.c; continue; }
      const c = coupesVerset(v.t);
      if (c) v.c = c;
      poseLignesDecidees(livre.slug, ch.n, v);
    }
    posePar(livre, ch, true);
  }
  return nb;
}
/* ── LES VERS DE LA SÉRAPHIN ──
   La Séraphin (littérale) porte ses coupes dans son texte : un « \n » à
   chaque fin de vers, posé par le traducteur. On les convertit dans la
   notation de la Chérubin : le retour à la ligne devient l'espace qui
   termine la ligne, et sa position entre dans c. Le texte servi ne contient
   plus de « \n », et les positions (surlignages de fragments) marchent de la
   même façon des deux côtés. coupesVerset ne tourne pas sur ce texte : il
   inventerait des coupes que le traducteur n'a pas voulues.
   Sont en vers : les mêmes étendues que la Chérubin, plus tout verset qui
   porte un « \n » (oracles et psaumes cités au milieu d'un récit, comme
   Matthieu 2:6). */
/* Un verset en vers que le traducteur de la Séraphin a laissé sans aucun
   retour à la ligne, et dont le sens en demande (une phrase de plusieurs
   membres, une suscription longue), reçoit ses lignes de
   contenu/vers-seraphin.json (clé « livre|chapitre|verset », valeur : les
   lignes, qui mises bout à bout redonnent exactement le texte). Le texte du
   verset ne change pas : seules les coupes s'ajoutent, comme pour la
   Chérubin, pour que les deux Bibles se présentent de la même façon. */
const LIGNES_SERAPHIN = (() => {
  const f = CONTENU + 'vers-seraphin.json';
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
})();
function poseLignesSeraphin(slug, n, v, coupes) {
  const lignes = LIGNES_SERAPHIN[slug + '|' + n + '|' + v.v];
  if (!lignes) return;
  if (lignes.join(' ') !== v.t) throw new Error('vers-seraphin.json : les lignes de ' + slug + ' ' + n + ':' + v.v + ' ne redonnent pas le texte du verset');
  let k = 0;
  for (let i = 0; i < lignes.length - 1; i++) { k += lignes[i].length; coupes.push(k); k++; }
}
function poseVersSeraphin(livre) {
  let nb = 0;
  for (const ch of livre.chapitres) {
    for (const v of ch.versets) {
      const coupes = [];
      if (v.t.indexOf('\n') >= 0) {
        const lignes = v.t.split('\n');
        let t = lignes[0];
        for (let i = 1; i < lignes.length; i++) {
          coupes.push(t.length);       // l'indice de l'espace qui va s'écrire
          t += ' ' + lignes[i];
        }
        v.t = t;
      }
      if (!coupes.length && !estPoetique(livre.slug, ch.n, v.v)) continue;
      if (!coupes.length) poseLignesSeraphin(livre.slug, ch.n, v, coupes);
      v.p = 1; nb++;
      if (estSentence(livre.slug, ch.n, v.v)) v.s = 1;
      if (coupes.length) v.c = coupes;
    }
    posePar(livre, ch, false);
  }
  return nb;
}

  // Chaque Bible est un seul fichier source, redécoupé en un fichier par livre
  // plus un index : la Chérubin dans /bible-data/, la Séraphin dans /bible-data-seraphin/.
  const decoupeBible = (src, dossier, pose) => {
    if (!fs.existsSync(src)) return false;
    fs.mkdirSync(`${OUT}/${dossier}`, { recursive: true });
    const bible = JSON.parse(fs.readFileSync(src, 'utf8'));
    fs.writeFileSync(`${OUT}/${dossier}/index.json`, JSON.stringify({ livres: bible.livres, groupes: bible.groupes }));
    let nb = 0;
    let poe = 0;
    for (const livre of bible.data) {
      poe += (pose || posePoesie)(livre);
      fs.writeFileSync(`${OUT}/${dossier}/${livre.slug}.json`, JSON.stringify(livre));
      nb++;
    }
    console.log('Bible (' + dossier + ') : ' + nb + ' livres + index, ' + poe + ' versets en vers');
    return true;
  };
  reperePoesieSeraphin();
  decoupeBible(CONTENU + 'bible.json', 'bible-data');
  /* ── LA SÉRAPHIN ──
     Même découpage par livre, même index, un dossier à elle. La page ne va
     la chercher que si le lecteur la demande. Son index est identique à
     celui de la Chérubin ; il est écrit quand même, pour que le dossier se
     suffise à lui-même. */
  {
    const src = [CONTENU + 'bible-seraphin.json', 'bible-seraphin.json'].find(p => fs.existsSync(p));
    if (src) decoupeBible(src, 'bible-data-seraphin', poseVersSeraphin);
    else console.warn('⚠ bible-seraphin.json absent : la page Bible n’ouvrira que la Chérubin');
  }

  /* ── LES NOTES DE BAS DE PAGE ──
     Comme dans une Bible d'étude imprimée : des notes doctrinales et
     spirituelles, rattachées à un verset. Elles sont écrites en texte simple
     dans contenu/notes/<livre>.json (un objet « chapitre:verset » → note,
     *italique* réservé aux mots grecs, hébreux, araméens ou latins
     expliqués) et valent pour les DEUX traductions : une note tient au
     verset, jamais aux mots d'une traduction, si bien qu'un seul fichier par
     livre sert la Chérubin et la Séraphin. Il est rangé avec la Chérubin
     (/bible-data/notes/<livre>.json), donc l'empreinte de la Bible, qui
     renouvelle le cache de l'appareil, change avec elles. La fabrication
     s'arrête si une note vise un verset qui n'existe pas dans l'une des deux
     Bibles : une note orpheline ne se montrerait jamais.
     L'interrupteur contenu/notes-bible.json (« affichees ») décide si le site
     les montre : fermé, chaque livre reçoit un fichier de notes vide, la page
     n'a aucune étoile, et l'empreinte de la Bible change pour que les
     appareils oublient les notes déjà gardées. Les notes restent vérifiées
     dans tous les cas. */
  {
    const DOSN = CONTENU + 'notes/';
    const notesAffichees = (() => { try { return JSON.parse(fs.readFileSync(CONTENU + 'notes-bible.json', 'utf8')).affichees !== false; } catch (e) { return true; } })();
    if (fs.existsSync(DOSN)) {
      const ligneN = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
      const sert = JSON.parse(fs.readFileSync(CONTENU + 'bible.json', 'utf8'));
      const srcS = [CONTENU + 'bible-seraphin.json', 'bible-seraphin.json'].find(p => fs.existsSync(p));
      const sertS = srcS ? JSON.parse(fs.readFileSync(srcS, 'utf8')) : null;
      const versets = (bible, slug) => {
        const l = bible && bible.data.find(x => x.slug === slug);
        const o = new Set();
        if (l) for (const c of l.chapitres) for (const v of c.versets) o.add(c.n + ':' + v.v);
        return o;
      };
      fs.mkdirSync(`${OUT}/bible-data/notes`, { recursive: true });
      let nbN = 0, nbL = 0;
      for (const f of fs.readdirSync(DOSN).sort()) {
        if (!/\.json$/.test(f)) continue;
        const slug = f.replace(/\.json$/, '');
        const notes = JSON.parse(fs.readFileSync(DOSN + f, 'utf8'));
        const vC = versets(sert, slug), vS = sertS ? versets(sertS, slug) : null;
        const out = {};
        for (const [ref, txt] of Object.entries(notes)) {
          if (!vC.has(ref) || (vS && !vS.has(ref))) throw new Error('notes/' + f + ' : « ' + ref + ' » n’existe pas dans les deux Bibles');
          out[ref] = ligneN(String(txt).trim());
          nbN++;
        }
        fs.writeFileSync(`${OUT}/bible-data/notes/${slug}.json`, JSON.stringify(notesAffichees ? out : {}));
        nbL++;
      }
      console.log('Notes de bas de page : ' + nbN + ' notes dans ' + nbL + ' livres' + (notesAffichees ? '' : ' (masquées sur le site)'));
    }
  }

  /* ── LES INTRODUCTIONS DES LIVRES ──
     Comme dans une Bible d'étude imprimée, chaque livre a son introduction,
     et chaque grand ensemble de plusieurs livres (le Pentateuque, les
     prophètes, les lettres de Paul…) la sienne, qui s'ouvre en touchant son
     nom dans la liste des livres, comme chaque Testament. Elles sont écrites en texte simple dans
     contenu/introductions/ (livres/<livre>.md, groupes/<ensemble>.md,
     testaments/<testament>.md :
     « ## » ouvre une partie, « - » une ligne de plan, *italique*, **gras**),
     les versets déjà cités en toutes lettres depuis la Chérubin. Elles valent
     pour les deux traductions : un seul fichier par livre, rangé avec la
     Chérubin (/bible-data/introductions/), si bien que l'empreinte de la
     Bible, qui renouvelle le cache de l'appareil, change avec elles. */
  {
    const DOS = CONTENU + 'introductions/';
    const enHTML = md => {
      const ligne = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
      return String(md).trim().split(/\n\s*\n/).map(bloc => {
        bloc = bloc.trim();
        if (bloc.startsWith('## ')) return '<h3 class="intro-part">' + ligne(bloc.slice(3).trim()) + '</h3>';
        if (/^- /.test(bloc)) return '<ul class="intro-plan">' + bloc.split(/\n(?=- )/).map(l => '<li>' + ligne(l.replace(/^- /, '').replace(/\s*\n\s*/g, ' ')) + '</li>').join('') + '</ul>';
        return '<p class="intro-par">' + ligne(bloc.replace(/\s*\n\s*/g, ' ')) + '</p>';
      }).join('');
    };
    /* « Les épîtres de saint Paul » → epitres-de-saint-paul.md */
    const nomFichier = nom => String(nom).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/^(le|la|les)\s+|^l['’]/, '').replace(/['’]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const idx = JSON.parse(fs.readFileSync(CONTENU + 'bible.json', 'utf8'));
    fs.mkdirSync(`${OUT}/bible-data/introductions`, { recursive: true });
    let nb = 0;
    for (const l of idx.livres) {
      const f = DOS + 'livres/' + l.slug + '.md';
      if (!fs.existsSync(f)) continue;
      fs.writeFileSync(`${OUT}/bible-data/introductions/${l.slug}.json`, JSON.stringify({ html: enHTML(fs.readFileSync(f, 'utf8')) }));
      nb++;
    }
    /* l'introduction de chaque ensemble, dans son propre fichier
       (ensemble-<nom>.json), avec le premier livre de l'ensemble, vers
       lequel elle mène */
    let ng = 0;
    for (const g of idx.groupes) {
      const f = DOS + 'groupes/' + nomFichier(g.nom) + '.md';
      if (!fs.existsSync(f)) continue;
      const premier = idx.livres.find(l => l.groupe === g.nom);
      fs.writeFileSync(`${OUT}/bible-data/introductions/ensemble-${nomFichier(g.nom)}.json`,
        JSON.stringify({ nom: g.nom, premier: premier ? premier.slug : '', html: enHTML(fs.readFileSync(f, 'utf8')) }));
      ng++;
    }
    /* l'introduction de chaque Testament (testaments/ancien-testament.md,
       nouveau-testament.md), ouverte en touchant « Ancien Testament » ou
       « Nouveau Testament » dans la liste des livres ; elle mène à
       l'introduction de son premier ensemble */
    const TESTAMENTS = { ancien: ['ancien-testament', 'AT', 'Ancien Testament'], nouveau: ['nouveau-testament', 'NT', 'Nouveau Testament'] };
    for (const [cle, [fichier, test, nom]] of Object.entries(TESTAMENTS)) {
      const f = DOS + 'testaments/' + fichier + '.md';
      if (!fs.existsSync(f)) continue;
      const g = idx.groupes.find(x => x.test === test);
      fs.writeFileSync(`${OUT}/bible-data/introductions/testament-${cle}.json`,
        JSON.stringify({ nom, suite: g ? { nom: g.nom, adresse: nomFichier(g.nom) } : null, html: enHTML(fs.readFileSync(f, 'utf8')) }));
    }
    /* la présentation de chaque traduction (presentations/cherubin.md,
       seraphin.md), ouverte par le « ? » du menu de la traduction : même
       écriture que les introductions, dans son propre dossier publié
       (/bible-data/presentations/), que l'empreinte de la Bible couvre */
    fs.mkdirSync(`${OUT}/bible-data/presentations`, { recursive: true });
    for (const k of ['cherubin', 'seraphin']) {
      const f = CONTENU + 'presentations/' + k + '.md';
      if (!fs.existsSync(f)) throw new Error('la présentation de la traduction « ' + k + ' » manque (' + f + ')');
      fs.writeFileSync(`${OUT}/bible-data/presentations/${k}.json`, JSON.stringify({ html: enHTML(fs.readFileSync(f, 'utf8')) }));
    }
    console.log('Introductions de la Bible : ' + nb + ' livres, ' + ng + ' ensembles');
  }
}


/* ── RÉFÉRENCEMENT : titres des cours, plan du site ──
   Les cours vivent dans le coffre et s'ouvrent dans un cadre ; pour les
   moteurs de recherche, chacun est aussi une page à son adresse
   (/parcours/cours/<fichier>). Le passage du
   coffre (netlify/edge-functions/fichiers.js) leur donne alors un titre,
   une description et un lien vers le site, tirés d'ici :
   le titre de son thème, et la première phrase de l'explication du thème
   dans le parcours.
   La fabrication écrit ces textes dans un module que lit le passage
   (Netlify l'assemble après la fabrication), puis le plan du site. */
{
  const propre = t => String(t || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const coupe = (t, n = 160) => {
    t = propre(t);
    if (t.length <= n) return t;
    t = t.slice(0, n - 1);
    return t.slice(0, t.lastIndexOf(' ')).replace(/[\s,;:·–-]+$/, '') + '…';
  };
  const ref = { ouvert: !!REF.ouvert, adresse: ADRESSE, cours: {} };
  if (fs.existsSync('parcours/la-foi-catholique.html')) {
    const parcours = fs.readFileSync('parcours/la-foi-catholique.html', 'utf8');
    const liens = JSON.parse(fs.readFileSync('parcours/cours.json', 'utf8'));
    const sommaire = JSON.parse(fs.readFileSync('parcours/cours-sommaire.json', 'utf8'));
    /* le thème de chaque sujet, avec la première phrase de son explication */
    const themeDe = {};
    for (const t of parcours.split(/(?=<theme\s)/).slice(1)) {
      const tete = t.match(/^<theme[^>]*titre="([^"]*)"/);
      if (!tete) continue;
      const ex = propre((t.match(/<explication>([\s\S]*?)<\/explication>/) || ['', ''])[1]);
      const phrase = (ex.match(/^[\s\S]*?[.!?](?=\s|$)/) || [ex])[0];
      for (const m of t.matchAll(/<sujet\s+cle="([^"]+)"/g)) themeDe[m[1]] = { titre: tete[1], phrase };
    }
    for (const [cle, cible] of Object.entries(liens)) {
      const f = String(cible).split('#')[0];
      if (!sommaire[f] || ref.cours[f] || !themeDe[cle]) continue;
      const th = themeDe[cle];
      ref.cours[f] = {
        titre: th.titre + ' · Cours de foi catholique · Lumen Veritatis',
        description: coupe(th.phrase.replace(/^On y apprend\s+/i, 'Ce cours vous apprend ')),
      };
    }
  }
  fs.writeFileSync('netlify/savoir/referencement.js',
    '/* Fichier écrit par la fabrication (fabrication/build-bi.js) : ne pas le modifier à la main. */\n'
    + 'export const REFERENCEMENT = ' + JSON.stringify(ref) + ';\n');
  const adresses = ['/', '/bible.html', '/memoriser.html', '/etude.html', '/confidentialite.html', '/nouveautes.html', '/heures.html',
    ...Object.keys(ref.cours).map(f => '/parcours/cours/' + encodeURIComponent(f)),
    ...(ESSAIS || []).filter(b => b.fichier).map(b => '/parcours/essais/' + b.fichier)];
  ecrire('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + adresses.map(a => `  <url><loc>${ADRESSE}${a}</loc></url>`).join('\n') + '\n</urlset>\n');
  console.log(`Référencement : ${Object.keys(ref.cours).length} fichiers de cours, plan du site (${adresses.length} adresses), moteurs ${REF.ouvert ? 'ouverts' : 'fermés'}`);
}

/* Garde-fou : la barre et le pied sont identiques sur toutes les pages. La
   fabrication échoue si l'un d'eux dérive. La mention de la version bêta,
   que l'accueil seul ajoute au pied, est retirée avant la comparaison. */
{
  const surfaces = ['index.html', 'bible.html', 'memoriser.html', 'etude.html', '404.html', ...(VIES ? ['gabarits/saints.html', 'gabarits/saint.html'] : [])];
  const ref = { h: null, f: null };
  let vues = 0;
  for (const f of surfaces) {
    const p = `${OUT}/${f}`;
    if (!fs.existsSync(p)) continue;
    vues++;
    const t = fs.readFileSync(p, 'utf8');
    const h = (t.match(/<header>[\s\S]*?<\/header>/) || [''])[0];
    const pied = (t.match(/<footer[^>]*>[\s\S]*?<\/footer>/) || [''])[0].replace(BETA_PIED, '');
    if (ref.h === null) { ref.h = h; ref.f = pied; ref.nom = f; continue; }
    if (h !== ref.h) throw new Error('Barre du haut différente entre ' + ref.nom + ' et ' + f);
    if (pied !== ref.f) throw new Error('Barre du bas différente entre ' + ref.nom + ' et ' + f);
  }
  /* « Mon compte » porte les mêmes réglages sur chaque page (COMPTE_REGLAGES) :
     une fenêtre à laquelle il en manque un arrête la fabrication */
  for (const f of surfaces) {
    const p = `${OUT}/${f}`;
    if (!fs.existsSync(p)) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (t.indexOf('id="auth-in"') < 0) continue;
    for (const marque of ['class="ttx-row"', 'id="tog-bible-row"', 'id="tog-med-row"', 'id="auth-logout"', '>Mes notes<', '>Mes signets<']) {
      const n = t.split(marque).length - 1;
      if (n < 1) throw new Error('« Mon compte » de ' + f + ' : il manque ' + marque);
    }
    if (t.indexOf('<!--LV_COMPTE_REGLAGES-->') >= 0) throw new Error('« Mon compte » de ' + f + ' : la marque des réglages n\'a pas été remplacée');
  }
  /* on annonce le nombre de surfaces RÉELLEMENT comparées : une page absente
     passerait sinon le garde-fou en silence */
  if (vues < surfaces.length) console.warn('⚠ Barres : ' + (surfaces.length - vues) + ' surface(s) absente(s) du dossier de sortie');
  console.log('Barres : identiques sur les ' + vues + ' surfaces');
}

console.log('Site généré dans «', OUT, '»');
console.log('Pages générées :', pairs.length, '+ 404 + robots');

/* Dernière étape : allègement puis contrôle des pages produites (voir
   publication.js). Au moindre défaut grave, la fabrication échoue et la
   version déjà en ligne reste en place. */
require('./publication.js')(OUT, COMMUN_JS_PAGES).catch(e => { console.error(e.message); process.exitCode = 1; });
