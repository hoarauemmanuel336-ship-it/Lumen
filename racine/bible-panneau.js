/* Lumen Veritatis — panneau biblique latéral.
   Onglet discret au bord gauche, panneau coulissant par-dessus la page.

   UNE SEULE BIBLE. Le panneau n'a pas de lecture à lui : il affiche la page
   « bible.html » elle-même, dans son mode panneau, où seuls la barre du site
   et le pied sont retirés. Tout ce que la page sait faire (sélection,
   surlignage, notes, recherche, compte, poésie) vaut ici aussitôt, sans rien
   recopier.

   Ce qui vit ici : l'onglet, le tiroir, le champ de référence, les puces
   quand un texte en cite plusieurs, et le petit analyseur de références que
   les autres pages utilisent aussi (window.LVBible).

   LES DEUX TRADUCTIONS. Le tiroir n'a rien à faire pour elles : il montre
   « bible.html », qui porte le sélecteur, et le choix du lecteur est gardé
   dans le stockage local du site, donc commun à la page et au tiroir.
   BP_DATA, lui, reste sur la Chérubin : il ne sert pas à lire, il sert à
   window.LVBible, c'est-à-dire aux sélecteurs de verset des autres pages et
   au signe d'écart de « Mémoriser », qui se comparent à la Bible du site. */
/* ── LES RÉFÉRENCES SEULES SE TOUCHENT, PARTOUT SUR LE SITE ──
   Une référence biblique écrite seule dans un texte de lecture (« Romains
   1:5 », « Genèse 15:5-6 », « Jean 3:16, 18 », « le Psaume 8 », « Genèse 1-11 ») ouvre le
   passage dans le tiroir de la Bible (Emmanuel : « partout où il faut sur le
   site »). Le verset cité en entier, texte entre guillemets puis référence en
   gras, garde sa référence telle quelle. Rien n'est souligné : la référence
   prend la crème, avec la parenthèse qui l'entoure. Les textes concernés : les notes de la Bible, les
   introductions et présentations, les notes « Pourquoi l'apprendre » de
   Mémoriser, la notice du saint du jour, les vies des saints et les réponses de l'IA. La
   méditation du jour n'y est pas : son texte suit la voix mot à mot. Les cours
   et les diagrammes d'Étude ont la même règle, posée dans leur cadre
   (pages/etude.js, refsCliquables). Dans la Bible ouverte dans le tiroir,
   la référence touchée ouvre son passage dans ce même tiroir. Un nombre qui
   dépasse les chapitres du livre (« Jean 23 ») n'est pas une référence.
   Seul ce qui s'ajoute à la page est parcouru, une fois. */
(function(){
  'use strict';
  if (window.__lvRefs) return; window.__lvRefs = true;
  var ZONES = '#nd-texte,.intro-texte,.vnote-pq,#q-pq,.saint-t,.vs-texte,.qa-r';
  var EXCLU = 'script,style,textarea,input,select,button,a,svg,code,.lv-ref';
  var D = document, RE = null, NCH = {};
  var SUITE = /^([\s\u00a0\u202f]*;[\s\u00a0\u202f]*)(\d{1,3}:\d{1,3}(?:[\-\u2010-\u2013]\d{1,3})?(?:,[\s\u00a0]?\d{1,3})*)(?![\d\p{L}:])/u;
  function ouvre(ref){
    try {
      if (typeof window.LVOuvreRef === 'function') return window.LVOuvreRef(ref);
      if (window.parent !== window && typeof window.parent.LVOuvreRef === 'function') return window.parent.LVOuvreRef(ref);
    } catch(e){}
  }
  function prepare(idx){
    var BL = '[\\s\\u00a0\\u202f]+', noms = [];
    (idx.livres || []).forEach(function(l){ noms.push(l.nom); NCH[l.nom] = l.nch || 1; if (l.slug === 'psaumes') { noms.push('Psaume'); NCH.Psaume = l.nch || 150; } });
    noms.sort(function(a, b){ return b.length - a.length; });
    var motif = noms.map(function(n){ return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, BL); }).join('|');
    RE = new RegExp('(?<![\\p{L}\\d])(' + motif + ')' + BL + '(\\d{1,3})(?:[:.](\\d{1,3})(?:[\\-\\u2010-\\u2013]\\d{1,3})?((?:,[\\s\\u00a0]?\\d{1,3}(?:[\\-\\u2010-\\u2013]\\d{1,3})?(?![\\s\\u00a0]+(?:' + motif + ')))*)|[\\-\\u2010-\\u2013]\\d{1,3}(?:[:.]\\d{1,3})?)?(?![\\d\\p{L}]|[:.]\\d|[\\-\\u2010-\\u2013]\\d)', 'gu');
  }
  function citation(t){
    var b = t.parentElement && t.parentElement.closest('b,strong'); if (!b) return false;
    var p = b.previousSibling; while (p && p.nodeType === 3 && !/\S/.test(p.nodeValue)) p = p.previousSibling;
    return !!(p && (/»\s*$/.test(p.textContent) || (p.nodeType === 1 && /^(I|EM)$/.test(p.tagName))));
  }
  function traite(t){
    var v = t.nodeValue; if (!v || !/\d/.test(v)) return;
    var e = t.parentElement; if (!e || !e.closest(ZONES) || e.closest(EXCLU) || citation(t)) return;
    /* les parenthèses qui n'enferment que des références (« (Jean 3:16) »,
       « (Genèse 15:5-6 ; Romains 4:18-22) ») prennent la crème avec elles */
    var PAR = {}, o = -1;
    while ((o = v.indexOf('(', o + 1)) >= 0) {
      var c = v.indexOf(')', o); if (c < 0) break;
      RE.lastIndex = 0;
      if (!v.slice(o + 1, c).replace(RE, '').replace(/\d{1,3}:\d{1,3}(?:[\-\u2010-\u2013]\d{1,3})?/g, '').replace(/[\s\u00a0\u202f;,]|\bet\b|\bcf\./g, '') && RE.test(v.slice(o + 1, c))) { PAR[o] = 1; PAR[c] = 1; }
    }
    RE.lastIndex = 0; var m, de = 0, frag = null;
    while ((m = RE.exec(v))) {
      var livre = m[1].replace(/[\s\u00a0\u202f]+/g, ' ');
      if (!+m[2] || +m[2] > (NCH[livre] || 0)) continue;
      /* la parenthèse prend la crème avec la référence qui la touche
         (Emmanuel) ; le passage ouvert reste celui de la référence seule */
      var a = m.index, z = m.index + m[0].length;
      if (a > de && PAR[a - 1]) a--;
      if (PAR[z]) z++;
      frag = frag || D.createDocumentFragment();
      frag.appendChild(D.createTextNode(v.slice(de, a)));
      var sp = D.createElement('span'); sp.className = 'lv-ref'; sp.setAttribute('role', 'link'); sp.tabIndex = 0;
      sp.title = 'Ouvrir dans la Bible'; sp.setAttribute('data-ref', m[0]); sp.textContent = v.slice(a, z); frag.appendChild(sp); de = z;
      /* la suite du même livre après un point-virgule (« Romains 1:5 ; 16:26 ») */
      var n;
      while (!PAR[z - 1] && (n = SUITE.exec(v.slice(de)))) {
        var ch2 = +n[2].split(':')[0]; if (!ch2 || ch2 > (NCH[livre] || 0)) break;
        frag.appendChild(D.createTextNode(n[1]));
        var s2 = D.createElement('span'); s2.className = 'lv-ref'; s2.setAttribute('role', 'link'); s2.tabIndex = 0; s2.title = 'Ouvrir dans la Bible';
        s2.setAttribute('data-ref', livre + ' ' + n[2]); z = de + n[0].length; if (PAR[z]) z++;
        s2.textContent = v.slice(de + n[1].length, z); frag.appendChild(s2); de = z;
      }
      RE.lastIndex = de;
    }
    if (!frag) return; frag.appendChild(D.createTextNode(v.slice(de))); t.parentNode.replaceChild(frag, t);
  }
  function parcourt(n){
    if (n.nodeType === 3) { traite(n); return; }
    if (n.nodeType !== 1) return;
    var zs = n.matches(ZONES) || n.closest(ZONES) ? [n] : n.querySelectorAll(ZONES);
    Array.prototype.forEach.call(zs, function(z){
      var w = D.createTreeWalker(z, NodeFilter.SHOW_TEXT), l = [], x;
      while ((x = w.nextNode())) if (/\d/.test(x.nodeValue)) l.push(x);
      l.forEach(traite);
    });
  }
  var file = [], prevu = false;
  function vide(){ prevu = false; var l = file; file = []; l.forEach(function(n){ if (n.isConnected) parcourt(n); }); }
  function demarre(){
    var st = D.createElement('style');
    st.textContent = '.lv-ref{color:var(--or,#e6d0a0);cursor:pointer;text-decoration:none;transition:color .25s;-webkit-tap-highlight-color:transparent}.lv-ref:hover,.lv-ref:focus-visible{color:#efe6cf;outline:none}';
    D.head.appendChild(st);
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if (m.type === 'characterData') { file.push(m.target); return; }
        m.addedNodes.forEach(function(n){ if (!(n.nodeType === 1 && n.classList.contains('lv-ref'))) file.push(n); });
      });
      if (file.length && !prevu) { prevu = true; requestAnimationFrame(vide); }
    }).observe(D.body, { childList: true, subtree: true, characterData: true });
    parcourt(D.body);
  }
  /* l'index de la Bible, redemandé deux fois s'il ne vient pas */
  (function lit(n){
    fetch('/bible-data/index.json').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(idx){
      prepare(idx);
      if (D.body) demarre(); else D.addEventListener('DOMContentLoaded', demarre);
    }).catch(function(){ if (n > 0) setTimeout(function(){ lit(n - 1); }, 1200); });
  })(2);
  function geste(e){
    var r = e.target.closest ? e.target.closest('.lv-ref') : null; if (!r) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    ouvre((r.getAttribute('data-ref') || r.textContent).replace(/[\u00a0\u202f]/g, ' '));
  }
  D.addEventListener('click', geste, true);
  D.addEventListener('keydown', geste, true);
})();

(function(){
  'use strict';
  if (document.getElementById('bp-tab')) return;
  /* La page Bible a l'onglet elle aussi, pour garder un passage à côté de
     celui qu'on lit ; seule la Bible ouverte dans le tiroir (mode panneau)
     n'en porte pas, sans quoi le tiroir s'ouvrirait dans le tiroir. */
  var SUR_BIBLE = /^\/bible(\.html)?$/.test(location.pathname);
  if (SUR_BIBLE && (/[?&]p=1(&|$)/.test(location.search) || document.documentElement.classList.contains('panneau') || window.self !== window.top)) return;
  var BP_DATA = '/bible-data/';
  var BP_PAGE = '/bible.html';
  var BP_T = {
    bible: 'La Sainte Bible', ouvrir: 'Ouvrir la Bible', page: 'Pleine page',
    ph: 'Aller \u00e0\u2026', aller: 'Aller', fermer: 'Fermer', rech: 'Rechercher', compte: 'Mon compte',
    inconnue: 'Non reconnue.', nonReconnue: 'Non reconnue : ', errBible: 'La Bible n\u2019a pas pu \u00eatre charg\u00e9e.'
  };

  /* ───────── Styles ───────── */
  var css = ''
  + '#bp-tab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:105;writing-mode:vertical-rl;'
  + 'font-size:11px;letter-spacing:.25em;text-transform:uppercase;font-family:inherit;'
  + 'color:var(--pa,rgba(255,255,255,.6));background:#000;border:1px solid var(--filet,rgba(231,224,207,.14));border-left:none;'
  + 'padding:16px 7px;cursor:pointer;user-select:none;transition:color .3s,border-color .35s,box-shadow .4s}'
  + '#bp-tab:hover{color:var(--or-pale,#f8f3e6);border-color:var(--or,#e6d0a0)}'
  + '#bp-tab.bp-tab-masque{display:none!important}'
  /* sur téléphone, l'onglet se range dans le bord pendant qu'on descend */
  + '@media(pointer:coarse),(max-width:720px){html body #bp-tab{transition:transform .28s ease,visibility 0s}'
  + 'html body #bp-tab.bp-tab-range{transform:translate(-105%,-50%);visibility:hidden;transition:transform .28s ease,visibility 0s .28s}}'
  + '@media(prefers-reduced-motion:reduce){html body #bp-tab,html body #bp-tab.bp-tab-range{transition:none}}'
  /* Le tiroir a le rythme du sommaire des cours (Emmanuel) : il s'ouvre en
     0,38 s en se posant doucement, et se referme plus vite, en 0,26 s, en
     accélérant, pour rendre aussitôt la page. Le voile suit le même rythme ;
     effacé, il reste en place mais invisible et ne retient aucun geste. */
  + '#bp-voile{position:fixed;inset:0;z-index:108;background:rgba(0,0,0,.55);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .26s cubic-bezier(.4,0,1,1),visibility 0s linear .26s}'
  + '#bp-voile.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .38s cubic-bezier(.2,.7,.3,1),visibility 0s}'
  /* Le tiroir est large : il porte la vraie page, avec sa barre de sélection
     et ses menus, qui ont besoin de place pour respirer. */
  + '#bp-pan{position:fixed;left:0;top:0;bottom:0;width:min(640px,100vw);z-index:110;background:#000;'
  + 'border-right:1px solid var(--filet,rgba(231,224,207,.14));display:flex;flex-direction:column;'
  + 'transform:translateX(-103%);transition:transform .26s cubic-bezier(.4,0,1,1)}'
  + '#bp-pan.on{transform:none;transition:transform .38s cubic-bezier(.2,.7,.3,1)}'
  + '.bp-tete{display:flex;align-items:center;gap:14px;padding:14px 18px;border-bottom:1px solid var(--filet,rgba(231,224,207,.14))}'
  + '.bp-titre{font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:var(--or,#e6d0a0)}'
  + '.bp-icone{display:inline-flex;align-items:center;color:var(--pa,rgba(255,255,255,.6));cursor:pointer;padding:2px;transition:color .3s}'
  + '.bp-icone:hover{color:var(--or-pale,#f8f3e6)}'
  + '.bp-icone:first-of-type{margin-left:auto}'
  + '.bp-page{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--pa,rgba(255,255,255,.6));text-decoration:none;transition:color .3s}'
  + '.bp-page:hover{color:var(--or-pale,#f8f3e6)}'
  + '.bp-fermer{font-size:15px;color:var(--pa,rgba(255,255,255,.6));cursor:pointer;padding:2px 6px;transition:color .3s}'
  + '.bp-fermer:hover{color:var(--or-pale,#f8f3e6)}'
  + '.bp-refrow{display:flex;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid var(--filet,rgba(231,224,207,.14))}'
  + '.bp-ref{flex:1;min-width:0;background:none;border:none;border-bottom:1px solid rgba(231,224,207,.18);padding:4px 2px;'
  + 'font-size:15px;font-family:inherit;color:var(--parchemin,#ffffff);outline:none;transition:border-color .3s}'
  + '.bp-ref::placeholder{color:var(--parchemin-att,rgba(255,255,255,.45));font-style:italic}'
  + '.bp-ref:focus{border-color:var(--filet-fort,rgba(231,224,207,.3))}'
  + '.bp-aller{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--pa,rgba(255,255,255,.6));cursor:pointer;padding:4px 2px;transition:color .3s}'
  + '.bp-aller:hover{color:var(--or-pale,#f8f3e6)}'
  + '.bp-err{font-size:12px;font-style:italic;color:var(--parchemin-att,rgba(255,255,255,.45))}'
  + '.bp-chips{display:none;flex-wrap:wrap;gap:8px;padding:10px 18px;border-bottom:1px solid var(--filet,rgba(231,224,207,.14))}'
  + '.bp-chips.on{display:flex}'
  + '.bp-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--filet,rgba(231,224,207,.14));padding:4px 10px;font-size:13.5px;color:var(--parchemin,#ffffff);cursor:pointer;transition:border-color .35s,box-shadow .4s}'
  + '.bp-chip:hover{border-color:var(--or,#e6d0a0);background:var(--surv,rgba(230,208,160,.06))}'
  + '.bp-chip .bp-x{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:-7px -10px -7px -6px;font-size:12px;color:var(--pa,rgba(255,255,255,.6));transition:color .3s;padding:0}'
  + '.bp-chip .bp-x:hover{color:var(--or-pale,#f8f3e6)}'
  + '.bp-corps{flex:1;position:relative;min-height:0}'
  + '#bp-cadre{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}'
  + '.bp-roue{position:absolute;inset:0;min-height:0}'
  + '.bp-charge{text-align:center;font-style:italic;color:var(--parchemin-att,rgba(255,255,255,.45));padding:40px 18px;font-family:var(--serif,Georgia,serif)}'
  + '#bp-pan :focus{outline:none}'
  + '#bp-pan :focus-visible{outline:1px solid rgba(198,164,92,.8);outline-offset:3px}'
  + '#bp-tab:focus,#bp-tab:focus-visible{outline:none}'
  + '#bp-pan .bp-refrow :focus,#bp-pan .bp-refrow :focus-visible{outline:none}'
  + 'span.ref{cursor:pointer}'
  + 'span.ref:hover{text-decoration:underline;text-underline-offset:3px}'
  /* zones de toucher de 44 px autour des petits boutons du tiroir */
  + '.bp-icone,.bp-fermer,.bp-page,.bp-aller{position:relative}'
  + '.bp-icone::before,.bp-fermer::before,.bp-page::before,.bp-aller::before{content:"";position:absolute;inset:-12px -8px}'
  + '.bp-page,.bp-aller{font-size:12.5px}'
  + '@media print{#bp-tab,#bp-pan,#bp-voile{display:none!important}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ───────── Structure ───────── */
  var tab = document.createElement('div');
  tab.id = 'bp-tab';
  tab.setAttribute('role', 'button');
  tab.setAttribute('tabindex', '0');
  tab.setAttribute('aria-label', BP_T.ouvrir);
  tab.textContent = 'Bible';
  var voile = document.createElement('div');
  voile.id = 'bp-voile';
  var pan = document.createElement('div');
  pan.id = 'bp-pan';
  pan.innerHTML = ''
    + '<div class="bp-tete">'
    + '  <span class="bp-titre">' + BP_T.bible + '</span>'
    /* La recherche et le compte vivent normalement dans la barre du site, que
       le tiroir retire. On les remet ici : ce ne sont pas des copies, ils
       actionnent les vrais boutons de la page à l'intérieur du cadre. */
    + '  <span class="bp-icone" id="bp-rech" role="button" tabindex="0" aria-label="' + BP_T.rech + '" title="' + BP_T.rech + '">'
    + '    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><line x1="15" y1="15" x2="21" y2="21" stroke-linecap="round"/></svg></span>'
    + '  <span class="bp-icone" id="bp-compte" role="button" tabindex="0" aria-label="' + BP_T.compte + '" title="' + BP_T.compte + '">'
    + '    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0" stroke-linecap="round"/></svg></span>'
    + '</div>'
    + '<div class="bp-refrow">'
    + '  <div class="bp-barre"><textarea class="bp-ref champ-ligne" id="bp-ref" rows="1" placeholder="' + BP_T.ph + '" autocomplete="off" spellcheck="false"></textarea>'
    + '  <span class="bp-aller" id="bp-aller" role="button" tabindex="0">' + BP_T.aller + '</span></div>'
    /* une seule rangée (choix d'Emmanuel) : la barre, la pleine page, la croix */
    + '  <a class="bp-page bp-plein" href="' + BP_PAGE + '" aria-label="' + BP_T.page + '" title="' + BP_T.page + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></a>'
    + '  <span class="bp-fermer" id="bp-fermer" role="button" tabindex="0" aria-label="' + BP_T.fermer + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span>'
    + '  <span class="bp-err" id="bp-err"></span>'
    + '</div>'
    + '<div class="bp-chips" id="bp-chips"></div>'
    + '<div class="bp-corps" id="bp-corps"></div>';
  document.body.appendChild(tab);
  document.body.appendChild(voile);
  document.body.appendChild(pan);
  /* masquage de l'onglet, réglé depuis « Mon compte », par appareil */
  function obCle(){try{return (window.matchMedia&&(matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:720px)').matches))?'lv_onglet_bible_mobile':'lv_onglet_bible_pc';}catch(e){return 'lv_onglet_bible_pc';}}
  function obApplique(){try{tab.classList.toggle('bp-tab-masque',localStorage.getItem(obCle())==='0');}catch(e){}}
  obApplique();
  window.addEventListener('storage',obApplique);
  window.addEventListener('resize',obApplique);
  /* SUR TÉLÉPHONE, L'ONGLET LAISSE LIRE : posé sur le bord, il couvrait le
     début des lignes. Il se range quand on descend, revient dès qu'on remonte,
     et reste là en haut et tout en bas de la page. Les petits à-coups du doigt
     (moins de 12 px) et le rebond de l'iPhone aux deux bouts ne comptent pas. */
  (function(){
    var y0=Math.max(0,window.scrollY||0),prevu=false;
    function suit(){
      prevu=false;
      var fin=document.documentElement.scrollHeight-window.innerHeight,y=Math.max(0,Math.min(window.scrollY||0,fin));
      if(y<40||y>fin-24){tab.classList.remove('bp-tab-range');y0=y;return;}
      if(Math.abs(y-y0)<12)return;
      tab.classList.toggle('bp-tab-range',y>y0);y0=y;
    }
    window.addEventListener('scroll',function(){if(!prevu){prevu=true;requestAnimationFrame(suit);}},{passive:true});
  })();
  var corps = document.getElementById('bp-corps');

  /* ───────── Données ───────── */
  var IDX = null, CACHE = {}, pend = null;
  function charge(u, restant){
    var n = (restant == null) ? 3 : restant;
    return fetch(u).then(function(r){
      if (!r.ok) throw new Error(u);
      return r.json();
    }).catch(function(e){
      if (n <= 1) throw e;
      return new Promise(function(ok){ setTimeout(ok, (4 - n) * 700); })
        .then(function(){ return charge(u, n - 1); });
    });
  }
  function livreData(slug){
    if (CACHE[slug]) return Promise.resolve(CACHE[slug]);
    return charge(BP_DATA + slug + '.json').then(function(d){ CACHE[slug] = d; return d; });
  }
  function infoLivre(slug){
    if (!IDX || !IDX.livres) return null;   // appelé de l'extérieur avant l'index : rien à dire encore
    for (var i = 0; i < IDX.livres.length; i++) if (IDX.livres[i].slug === slug) return IDX.livres[i];
    return null;
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* ───────── Références ───────── */
  /* LA RECHERCHE EST UNE SEULE ET MÊME CHOSE PARTOUT : cette analyse des
     références est la copie conforme de celle de la page Bible
     (pages/bible.html) et de la barre du haut du site
     (fabrication/build-bi.js). Les trois changent toujours ensemble (Emmanuel :
     « c'est censé être la même chose, le même fonctionnement »). */
  var ALIAS = {
    'genese':['gn','gen'],'exode':['ex','exo'],'levitique':['lv','lev'],'nombres':['nb','nbr','num'],'deuteronome':['dt','deut'],
    'josue':['jos'],'juges':['jg','jug'],'ruth':['rt'],
    '1-samuel':['1s','1sam','1sm'],'2-samuel':['2s','2sam','2sm'],'1-rois':['1r','1roi'],'2-rois':['2r','2roi'],
    '1-chroniques':['1ch','1chr','1par'],'2-chroniques':['2ch','2chr','2par'],'esdras':['esd'],'nehemie':['ne','neh'],
    'tobie':['tb','tob'],'judith':['jdt'],'esther':['est'],'1-maccabees':['1m','1ma','1mac','1macc'],'2-maccabees':['2m','2ma','2mac','2macc'],
    'job':['jb'],'psaumes':['ps','psaume'],'proverbes':['pr','prv','prov'],'ecclesiaste':['qo','eccl','qohelet'],
    'cantique-des-cantiques':['ct','cant','cantique','cantiques'],'sagesse':['sg','sag'],'ecclesiastique':['si','sir','siracide','eccli','ecclesiastique'],
    'isaie':['is','isa','esaie'],'jeremie':['jr','jer'],'lamentations':['lm','lam'],'baruch':['ba','bar'],'ezechiel':['ez','eze'],'daniel':['dn','dan'],
    'osee':['os'],'joel':['jl'],'amos':['am'],'abdias':['ab','abd'],'jonas':['jon'],'michee':['mi','mich'],'nahum':['na','nah'],
    'habacuc':['ha','hab'],'sophonie':['so','soph'],'aggee':['ag','agg'],'zacharie':['za','zac'],'malachie':['ml','mal'],
    'matthieu':['mt','mat','matt'],'marc':['mc'],'luc':['lc'],'jean':['jn'],'actes':['ac','act'],
    'romains':['rm','rom'],'1-corinthiens':['1co','1cor'],'2-corinthiens':['2co','2cor'],'galates':['ga','gal'],
    'ephesiens':['ep','eph'],'philippiens':['ph','phil','php'],'colossiens':['col'],
    '1-thessaloniciens':['1th','1thes','1thess'],'2-thessaloniciens':['2th','2thes','2thess'],
    '1-timothee':['1tm','1tim'],'2-timothee':['2tm','2tim'],'tite':['tt','tit'],'philemon':['phm','phlm'],'hebreux':['he','heb'],
    'jacques':['jc','jac'],'1-pierre':['1p','1pi'],'2-pierre':['2p','2pi'],'1-jean':['1jn'],'2-jean':['2jn'],'3-jean':['3jn'],
    'jude':['jud'],'apocalypse':['ap','apc','apoc']
  };
  /* noms alternatifs selon les traditions et noms anglais, additifs */
  (function(){
    var X = {
      'josue':['joshua','josh'],'juges':['judg','jdg'],
      '1-samuel':['1samuel'],'2-samuel':['2samuel'],
      '1-rois':['3rois','3r','3kings'],'2-rois':['4rois','4r','4kings'],
      '1-chroniques':['1chronicles','1chron','1paralipomenes'],'2-chroniques':['2chronicles','2chron','2paralipomenes'],
      'esdras':['ezra','1esdras'],'nehemie':['nehemiah','nehemias','2esdras','neemie'],'tobie':['tobit'],
      'psaumes':['psalm','pss'],
      'ecclesiaste':['qoheleth','coheleth','eccles'],
      'cantique-des-cantiques':['songofsongs','songofsolomon','canticles','canticleofcanticles'],
      'ecclesiastique':['sirach','bensira','sirac','ecclus'],
      'sagesse':['wisdom','wis','sagessedesalomon','wisdomofsolomon'],
      'isaie':['isaiah'],'jeremie':['jeremiah'],
      'lamentations':['threnes','lamentationsdejeremie'],
      'ezechiel':['ezekiel','ezek'],
      'osee':['hosea','hos'],'abdias':['obadiah','obad'],'jonas':['jonah'],'michee':['micah','mic'],
      'habacuc':['habakkuk'],'sophonie':['zephaniah','zeph'],'aggee':['haggai','hag'],
      'zacharie':['zechariah','zech'],'malachie':['malachi'],
      '1-maccabees':['1maccabees'],'2-maccabees':['2maccabees'],
      'matthieu':['matthew'],'marc':['mk'],'luc':['lk'],'actes':['actsoftheapostles','actesdesapotres'],
      '1-thessaloniciens':['1thessalonians'],'2-thessaloniciens':['2thessalonians'],
      '1-timothee':['1timothy'],'2-timothee':['2timothy'],
      'jacques':['jas'],'1-pierre':['1peter','1pet'],'2-pierre':['2peter','2pet'],
      '1-jean':['1john'],'2-jean':['2john'],'3-jean':['3john'],
      'apocalypse':['revelation','rev','revelations','apocalypsedejean']
    };
    Object.keys(X).forEach(function(k){ ALIAS[k] = (ALIAS[k] || []).concat(X[k]); });
  })();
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
    s = ' ' + String(s).replace(/[\u2019\u0060]/g, "'") + ' ';
    s = s.replace(/\s(?:evangiles?|livres?|lettres?|epitres?)\s+(?:selon\s|de\s|des\s|du\s|aux\s|a\s|d')?/g, ' ');
    s = s.replace(/\s(?:selon\s+)?(?:saint|sainte|st|ste)\s/g, ' ');
    s = s.replace(/^\s*(?:premiere|premier|1ere|1re|1er|i)\s+/, ' 1 ')
         .replace(/^\s*(?:deuxieme|seconde|second|2eme|2e|ii)\s+/, ' 2 ')
         .replace(/^\s*(?:troisieme|3eme|3e|iii)\s+/, ' 3 ');
    s = s.replace(/([a-z])(\d)/g, '$1 $2');
    return s.replace(/\s+/g, ' ').trim();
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
  function refChiffre(x){ return /^\d/.test(x) ? x.charAt(0) : ''; }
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
    var gros = String(txt || '').split(/\s*;\s*|,(?=\s*[1-4]?\s*[a-zA-ZÀ-ɏ])/);
    var out = [], livre = '', chap = '';
    var nu = /^\d{1,3}(?:\s*[:.,]\s*\d{1,3})?(?:\s*[-–]\s*\d{1,3})?$/;
    function retient(p){
      if (/[a-zA-ZÀ-ɏ]/.test(p)) livre = p.replace(/\s*\d{1,3}(?:(?:\s*[:.,]\s*|\s+)\d{1,3})?(?:\s*[-–]\s*\d{1,3})?\s*$/, '');
      var m = p.match(/(\d{1,3})(?:(?:\s*[:.,]\s*|\s+)\d{1,3}(?:\s*[-–]\s*\d{1,3})?)?\s*$/);
      chap = m ? m[1] : '';
      out.push(p);
    }
    gros.forEach(function(g, gi){
      g = g.trim(); if (!g) return;
      g = g.replace(/(\d\s*,\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?)((?:\s*\.\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?)+)\s*$/, function(_, a, b){ return a + b.replace(/\s*\.\s*/g, ', '); });
      var reste = [];
      var m = g.match(/^(.*?\d(?:\s*[:.,]\s*|\s+)\d{1,3}(?:\s*[-–]\s*\d{1,3})?)\s*,\s*(\d.*)$/);
      if (m) { g = m[1]; reste = m[2].split(/\s*,\s*/); }
      retient((gi > 0 && livre && nu.test(g)) ? livre + ' ' + g : g);
      reste.forEach(function(r){
        r = r.trim(); if (!r || !livre) return;
        retient(/[:.]/.test(r) ? livre + ' ' + r : livre + ' ' + chap + ':' + r);
      });
    });
    return out;
  }
  var DICO = null;
  function norm(s){
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
  }
  function construitDico(){
    DICO = {};
    IDX.livres.forEach(function(l){
      DICO[norm(l.nom)] = l.slug;
      DICO[norm(l.slug)] = l.slug;
      (ALIAS[l.slug] || []).forEach(function(a){ DICO[norm(a)] = l.slug; });
    });
  }
  function trouveLivre(token){
    if (!DICO || !IDX || !IDX.livres) return null;      // l'index n'est pas encore là : on ne devine pas
    var t = norm(token);
    if (!t) return null;
    if (DICO[t]) return DICO[t];
    var arts = ['les','le','la','l','the'];
    for (var ai = 0; ai < arts.length; ai++) {
      if (t.indexOf(arts[ai]) === 0) {
        var t2 = t.slice(arts[ai].length);
        if (t2.length >= 2 && DICO[t2]) return DICO[t2];
      }
    }
    var cands = [];
    IDX.livres.forEach(function(l){ if (norm(l.nom).indexOf(t) === 0) cands.push(l.slug); });
    if (cands.length) return (cands.length === 1 && t.length >= 2) ? cands[0] : null;
    return refApproche(t,
      Object.keys(DICO).map(function(k){ return [k, DICO[k]]; }),
      IDX.livres.map(function(l){ return [norm(l.nom), l.slug]; }));
  }
  function parseRef(txt){
    var s = String(txt || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    s = refPrepare(s);
    if (!s) return null;
    var m = s.match(/^([1-4]?\s*[a-z']+(?:[ -][a-z']+)*)(?:\s+(\d{1,3})(?:(?:\s*[:,.]\s*|\s+)(\d{1,3})(?:\s*[-\u2013a]\s*(\d{1,3}))?)?)?$/);
    if (!m) return null;
    var slug = trouveLivre(m[1]);
    if (!slug) return null;
    var inf = infoLivre(slug);
    var ch = m[2] ? parseInt(m[2], 10) : 0;
    var v1 = m[3] ? parseInt(m[3], 10) : 0;
    var v2 = m[4] ? parseInt(m[4], 10) : v1;
    /* un chapitre ou un verset 0 n'existe pas */
    if ((m[2] && !ch) || (m[3] && !v1) || (m[4] && !v2)) return null;
    if (ch && inf.nch === 1 && !v1) { v1 = ch; v2 = ch; ch = 1; }
    if (ch && ch > inf.nch) return null;
    if (v2 < v1) { var t2 = v1; v1 = v2; v2 = t2; }
    return { slug: slug, ch: ch, v1: v1, v2: v2 };
  }

  /* ───────── La page Bible elle-même, dans le tiroir ─────────
     Un seul cadre, créé au premier ouvrage et jamais détruit : la page garde
     ainsi sa position, ses notes ouvertes et son compte connecté d'une
     ouverture à l'autre. Même origine, donc on lui parle simplement en
     changeant son adresse interne, comme on cliquerait un lien. */
  var cadre = null;
  /* ── TANT QUE LA PAGE SE CHARGE, LES DEMANDES ATTENDENT ──
     Une référence tapée, une recherche ou le compte demandés pendant le
     premier chargement ne touchent pas au cadre : changer son adresse à ce
     moment arrêterait le chargement de la Bible (Safari) ou perdrait la
     demande. La dernière adresse voulue et les boutons à actionner sont
     gardés, puis servis dès que la page est là. */
  var cadrePret = false, adresseAttendue = null, aActionner = [];

  function faitCadre(depart){
    if (cadre) return cadre;
    cadre = document.createElement('iframe');
    cadre.id = 'bp-cadre';
    cadre.setAttribute('title', BP_T.bible);
    cadre.src = BP_PAGE + '?p=1' + (depart || '');
    /* tant que la page de la Bible se charge, le tiroir montre le cercle
       de chargement sur le noir, au lieu d'un cadre blanc (sur téléphone,
       le premier chargement prend quelques secondes) */
    var roue = document.createElement('div');
    roue.className = 'lv-attente bp-roue';
    roue.innerHTML = '<span class="lv-roue" role="status" aria-label="Chargement"></span>';
    corps.appendChild(roue);
    /* la Bible paraît en fondu une fois chargée, sans surgir d'un coup */
    cadre.style.opacity = '0';
    cadre.style.transition = 'opacity .3s ease';
    corps.appendChild(cadre);
    cadre.addEventListener('load', function(){
      cadrePret = true;
      cadre.style.opacity = '1';
      if (roue.parentNode) roue.parentNode.removeChild(roue);
      if (adresseAttendue !== null) { var h = adresseAttendue; adresseAttendue = null; va(h); }
      var l = aActionner; aActionner = [];
      l.forEach(function(id){ dansCadre(id); });
      /* Safari sur iPhone peut laisser blanc un cadre posé dans un tiroir
         qui glisse : un calque à lui l'oblige à se peindre */
      cadre.style.transform = 'translateZ(0)';
    });
    return cadre;
  }
  /* Poser une adresse dans le cadre. Tant qu'il n'existe pas, on le crée
     directement au bon endroit : une seule charge, pas deux. */
  function va(hash){
    if (!cadre) { faitCadre(hash || ''); return; }
    if (!cadrePret) { adresseAttendue = hash || ''; return; }
    /* ce qui recouvre la lecture dans le cadre (recherche, compte, menus)
       se referme d'abord, pour que le passage demandé se voie */
    try { if (cadre.contentWindow.lvFermeFenetres) cadre.contentWindow.lvFermeFenetres(); } catch(_){}
    try {
      /* même adresse qu'avant : le routage de la page rejoue (elle revient
         au verset), sans la recharger, ce qui garde la sélection et les
         notes ouvertes */
      if (cadre.contentWindow.location.hash === hash) cadre.contentWindow.dispatchEvent(new Event('hashchange'));
      /* sans ajouter de pas à l'historique de la page hôte (voir le tiroir
         dans pages/bible.html) */
      else { var L = cadre.contentWindow.location; L.replace(L.href.split('#')[0] + (hash || '#')); }
    } catch(_){ cadrePret = false; cadre.src = BP_PAGE + '?p=1' + hash; }
  }
  function hashDe(r){
    if (!r) return '';
    /* une PLAGE (Matthieu 7:6-8) s'écrit « #matthieu/7/6-8 » : la page marque
       les versets 6 à 8 et s'y rend, SANS les sélectionner (une sélection
       ouvrirait la barre du bas et resterait dans la Bible du lecteur). */
    return '#' + r.slug + (r.ch ? '/' + r.ch + (r.v1 ? '/' + r.v1 + (r.v2 > r.v1 ? '-' + r.v2 : '') : '') : '');
  }

  /* ───────── Puces, quand un texte cite plusieurs références ───────── */
  function decoupeRefs(txt){
    return refDecoupe(txt);
  }
  function etiquetteRef(r){
    var inf = infoLivre(r.slug);
    var t = inf ? inf.nom : r.slug;
    if (r.slug === 'psaumes' && r.ch) t = 'Psaume';
    if (r.ch) t += ' ' + r.ch;
    if (r.v1) { t += ':' + r.v1; if (r.v2 > r.v1) t += '-' + r.v2; }
    return t;
  }
  var MULTI = [];
  function majChips(){
    var z = document.getElementById('bp-chips');
    if (!z) return;
    if (!MULTI.length) { z.classList.remove('on'); z.innerHTML = ''; return; }
    var h = '';
    MULTI.forEach(function(r, i){
      h += '<span class="bp-chip" data-bi="' + i + '">' + esc(etiquetteRef(r)) + '<span class="bp-x" data-bx="' + i + '" role="button" aria-label="Retirer cette r\u00e9f\u00e9rence">\u2715</span></span>';
    });
    z.innerHTML = h;
    z.classList.add('on');
  }
  document.addEventListener('click', function(e){
    var x = e.target.closest ? e.target.closest('#bp-chips .bp-x') : null;
    if (x) { MULTI.splice(parseInt(x.getAttribute('data-bx'), 10), 1); majChips(); return; }
    var c = e.target.closest ? e.target.closest('#bp-chips .bp-chip') : null;
    if (c) va(hashDe(MULTI[parseInt(c.getAttribute('data-bi'), 10)]));
  });

  /* ───────── Champ de référence ───────── */
  /* Le champ de référence attend le dictionnaire des noms de livres : une
     référence tapée avant l'arrivée de l'index lirait sinon un dictionnaire
     vide. */
  function vaRef(){ assureIdx().then(vaRefVrai).catch(function(){
    document.getElementById('bp-err').textContent = BP_T.errBible;
  }); }
  /* Même résultat que la loupe et le champ « Aller à » de la page Bible :
     chaque référence doit être reconnue, sinon on dit laquelle ne l'est pas ;
     puis la page du cadre lit la saisie entière (« #ref= ») et ouvre la
     Bible avec tous les versets sélectionnés (un chapitre entier entre dans la
     barre de sélection sans que ses versets soient mis en évidence), que sa barre de sélection
     permet ensuite de parcourir. */
  function vaRefVrai(){
    var champ = document.getElementById('bp-ref');
    var err = document.getElementById('bp-err');
    var val = String(champ.value || '').replace(/ /g, ' ').trim();
    if (!val) { err.textContent = ''; return; }
    var morceaux = decoupeRefs(val);
    var mauvais = morceaux.filter(function(m){ return !parseRef(m); });
    if (!morceaux.length || mauvais.length === morceaux.length) { err.textContent = BP_T.inconnue; return; }
    if (mauvais.length) { err.textContent = BP_T.nonReconnue + mauvais.join(', ') + '.'; return; }
    err.textContent = '';
    champ.value = '';
    champ.blur();
    va('#ref=' + encodeURIComponent(val));
  }
  /* Actionner un bouton de la page, à l'intérieur du cadre. Rien n'est
     reconstruit : c'est le bouton d'origine qui reçoit le clic, donc la
     recherche et le compte sont exactement ceux de la page Bible. */
  function dansCadre(id){
    if (!cadre) { faitCadre(''); }
    if (!cadrePret) { if (aActionner.indexOf(id) < 0) aActionner.push(id); return; }
    var essais = 0;
    (function tente(){
      try {
        var el = cadre.contentDocument && cadre.contentDocument.getElementById(id);
        if (el) { el.click(); return; }
      } catch(_){}
      if (essais++ < 40) setTimeout(tente, 120);
    })();
  }
  function icone(id, cible){
    var el = document.getElementById(id);
    el.addEventListener('click', function(){ dansCadre(cible); });
    el.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dansCadre(cible); }
    });
  }
  icone('bp-rech', 'rech-ouvrir');
  icone('bp-compte', 'auth-ouvrir');
  document.getElementById('bp-aller').addEventListener('click', vaRef);
  document.getElementById('bp-ref').addEventListener('keydown', function(e){
    if (e.key === 'Enter') vaRef();
  });

  /* ───────── Ouverture / fermeture ───────── */
  function assureIdx(){
    if (IDX) return Promise.resolve();
    /* une seule requête en vol, partagée, même si l'on ouvre le tiroir et
       tape une référence dans la même seconde. IDX n'est posé qu'une fois le
       dictionnaire construit : un index tronqué ne fige pas le champ. */
    if (pend) return pend;
    pend = charge(BP_DATA + 'index.json').then(function(d){
      if (!d || !d.livres) throw new Error('index');
      IDX = d;
      construitDico();
      pend = null;
    }, function(e){ pend = null; throw e; });
    return pend;
  }
  function montre(){ voile.classList.add('on'); pan.classList.add('on'); }
  /* ── L'ONGLET SE ROUVRE LÀ OÙ ON L'A LAISSÉ ──
     Même chapitre, même endroit dans la page, qu'on y soit venu par la
     liste, par une référence touchée dans un texte ou par le champ « Aller
     à » (Emmanuel). L'endroit se garde sur l'appareil en refermant l'onglet,
     et sert aussi à la page suivante, quand le tiroir y est recréé. La liste
     des livres reste à un toucher, par le fil en haut (« La Bible »). Ce
     qu'on lit dans l'onglet ne touche pas au « Reprendre » de la page Bible
     (pages/bible.html). */
  var LIEU = 'lv_tiroir_lieu';
  function lieuLu(){ try { var l = JSON.parse(localStorage.getItem(LIEU) || 'null'); return (l && typeof l.h === 'string' && /^#[^<>"]{0,200}$/.test(l.h)) ? l : null; } catch(e){ return null; } }
  function garderLieu(){
    if (!cadre || !cadrePret) return;
    try {
      var w = cadre.contentWindow;
      localStorage.setItem(LIEU, JSON.stringify({ h: w.location.hash || '', y: Math.max(0, Math.round(w.scrollY || 0)) }));
    } catch(e){}
  }
  function ouvre(){
    if (!cadre) {
      var l = lieuLu();
      faitCadre(l ? l.h : '');
      /* à la première ouverture, la page revient aussi à la hauteur où on
         lisait, une fois son passage posé */
      if (l && l.y) cadre.addEventListener('load', function(){
        setTimeout(function(){ try { cadre.contentWindow.scrollTo(0, l.y); } catch(e){} }, 350);
      }, { once: true });
    }
    montre();
    assureIdx().catch(function(){});     // pour le champ de référence
  }
  /* quitter la page tiroir ouvert garde aussi l'endroit */
  window.addEventListener('pagehide', function(){ if (pan.classList.contains('on')) garderLieu(); });
  function ferme(){
    garderLieu();
    voile.classList.remove('on');
    pan.classList.remove('on');
  }
  function ouvreSurRef(txt){
    var propre = String(txt || '').replace(/\u00a0/g, ' ').trim();
    /* tiroir fermé et Bible prête : le passage se pose d'abord, puis le
       tiroir glisse avec lui ; sinon le tiroir s'ouvre aussitôt et la Bible
       paraît en fondu */
    var attendre = !pan.classList.contains('on') && cadre && cadrePret;
    if (!attendre) montre();
    assureIdx().then(function(){
      var refs = decoupeRefs(propre).map(function(m){
        /* une suite de chapitres (« Genèse 1-11 », « Genèse 1-2:4 ») s'ouvre
           sur son premier chapitre */
        return parseRef(m) || parseRef(m.replace(/^(.*\d)[\-\u2010-\u2013]\d+(?::\d+)?$/, '$1'));
      }).filter(Boolean);
      if (!refs.length) { faitCadre(''); if (attendre) montre(); return; }
      if (refs.length > 1) {
        refs.forEach(function(r){
          var deja = MULTI.some(function(m){ return m.slug === r.slug && m.ch === r.ch && m.v1 === r.v1 && m.v2 === r.v2; });
          if (!deja) MULTI.push(r);
        });
        majChips();
      }
      va(hashDe(refs[0]));
      /* deux images pour que la page du cadre ait peint le passage */
      if (attendre) requestAnimationFrame(function(){ requestAnimationFrame(montre); });
    }).catch(function(){
      if (attendre) montre();
      if (!cadre) corps.innerHTML = '<div class="bp-charge">' + BP_T.errBible + '</div>';
    });
  }
  document.addEventListener('click', function(e){
    var ref = e.target.closest ? e.target.closest('span.ref') : null;
    if (!ref || pan.contains(ref)) return;
    ouvreSurRef(ref.textContent);
  });
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var ref = e.target.closest ? e.target.closest('span.ref') : null;
    if (!ref || pan.contains(ref)) return;
    e.preventDefault();
    ouvreSurRef(ref.textContent);
  });
  tab.addEventListener('click', function(){
    if (pan.classList.contains('on')) ferme(); else ouvre();
  });
  tab.addEventListener('keydown', function(e){
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tab.click(); }
  });
  document.getElementById('bp-fermer').addEventListener('click', ferme);
  voile.addEventListener('click', ferme);
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && pan.classList.contains('on')) ferme();
  });

  /* ───────── Petite porte ouverte sur la Bible ─────────
     Les sélecteurs de verset des autres pages ont besoin de lire les livres
     et d'analyser une référence : le panneau expose ce qu'il sait déjà
     faire, plutôt qu'une copie de parseRef et des alias. */
  /* une référence touchée n'importe où sur la page, ou dans la Bible du
     tiroir, ouvre son passage ici (voir plus haut) */
  window.LVOuvreRef = ouvreSurRef;
  /* la page Bible a ses propres outils de référence : la porte ne sert
     qu'aux autres pages */
  if (!SUR_BIBLE) window.LVBible = {
    pret: assureIdx,
    index: function(){ return IDX; },
    livre: livreData,
    info: infoLivre,
    ref: parseRef,
    /* une saisie de plusieurs références, rendue référence par référence */
    decoupe: refDecoupe,
    /* ouvre le tiroir sur une référence (« Psaumes 63 », « Psaumes 119:57-64 ») */
    ouvre: ouvreSurRef,
    /* la barre du bas du téléphone ouvre et referme le tiroir */
    bascule: function(){ if (pan.classList.contains('on')) ferme(); else ouvre(); }
  };
})();
