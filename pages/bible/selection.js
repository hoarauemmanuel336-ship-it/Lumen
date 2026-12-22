  /* ───────── Sélection de versets (multi-livres, persistante) ───────── */
  var SEL = [];
  try { SEL = JSON.parse(localStorage.getItem('lv_bible_sel') || '[]'); } catch(e) { SEL = []; }
  function sauveSel(){ try { localStorage.setItem('lv_bible_sel', JSON.stringify(SEL)); } catch(e){} }
  /* ── SURLIGNAGES ET NOTES PROPRES À CHAQUE TRADUCTION (Emmanuel : « que ça
     reste propre à la Bible sur laquelle on choisit ») ──
     Un surlignage ou une note posé dans la Chérubin n'existe pas dans la
     Séraphin, et inversement. Même règle que les signets : les clés de la
     Chérubin n'ont pas de préfixe, celles de la Séraphin portent le leur ; ce
     qui ne dit rien de sa traduction (posé avant cette règle) est rangé avec
     la Chérubin, la traduction ouverte par défaut. */
  function cleV(slug, ch, v, t){
    t = t || TRAD;
    return (t === 'cherubin' ? '' : t + ':') + slug + '|' + ch + '|' + v;
  }
  function lisCleV(k){
    var t = 'cherubin', i = String(k).indexOf(':');
    if (i > 0 && TRADS[k.slice(0, i)]) { t = k.slice(0, i); k = k.slice(i + 1); }
    var p = String(k).split('|');
    return { t: t, slug: p[0], ch: parseInt(p[1], 10), v: parseInt(p[2], 10) };
  }
  function tradNote(n){ return (n && n.tr && TRADS[n.tr]) ? n.tr : 'cherubin'; }
  function notesTrad(){ return NOTES.filter(function(n){ return tradNote(n) === TRAD; }); }
  /* Surlignage par verset : onze couleurs et une couleur libre, synchronisé au
     compte. */
  var SURL = {}, SURL_M = 0, SURL_T = {}, SURL_P = {};
  try { SURL = JSON.parse(localStorage.getItem('lv_bible_surl') || '{}'); } catch(e) { SURL = {}; }
  try { SURL_M = parseInt(localStorage.getItem('lv_bible_surl_m') || '0', 10) || 0; } catch(e) { SURL_M = 0; }
  try { SURL_T = JSON.parse(localStorage.getItem('lv_bible_surl_t') || '{}'); } catch(e) { SURL_T = {}; }
  SURL_P = JSON.parse(JSON.stringify(SURL));
  function sauveSurl(){
    SURL_M = Date.now();
    estampe(SURL, SURL_P, SURL_T, SURL_M);
    SURL_P = JSON.parse(JSON.stringify(SURL));
    try {
      localStorage.setItem('lv_bible_surl', JSON.stringify(SURL));
      localStorage.setItem('lv_bible_surl_t', JSON.stringify(SURL_T));
      localStorage.setItem('lv_bible_surl_m', String(SURL_M));
    } catch(e){}
    ecritTech('surl', { surl: true, m: SURL_M, s: SURL, t: SURL_T });
  }
  var SURL_HEX_LEGACY = ['#e6d0a0', '#c96a6a', '#6a8fb4', '#7ba07b', '#a98ccd', '#d9a05f'];
  function surlCouleur(val){
    if (typeof val === 'number') return SURL_HEX_LEGACY[val] || '#ffe600';
    if (/^#[0-9a-fA-F]{6}$/.test(String(val))) return val;
    return null;
  }
  /* une teinte mal formée (donnée ancienne ou corrompue) retombe sur le jaune
     au lieu de faire échouer tout le rendu */
  function hexSur(hex){ return /^#[0-9a-fA-F]{6}$/.test(String(hex || '')) ? String(hex) : '#ffe600'; }
  function surlRgba(hex, a){
    hex = hexSur(hex);
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  /* La teinte d'un surlignage, en transparence malgré le nom de la fonction.
     L'interligne est serré : un fond opaque effacerait les jambages de la ligne
     du dessus, alors que la couleur transparente donne le même ton sur le noir
     et laisse passer les lettres. */
  function surlOpaque(hex, a){
    hex = hexSur(hex);
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function marqueSurl(){
    var spans = document.querySelectorAll('.ch-texte .vst');
    if (!spans.length) return;
    var ctx = ctxCourant();
    if (!ctx) return;
    spans.forEach(function(sp){
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var k = cleV(ctx.slug, ctx.ch, v);
      var c = (SURL[k] != null) ? surlCouleur(SURL[k]) : null;
      if (c) {
        /* La couleur passe par deux variables CSS : le fond (--vc) et celui du
           verset aussi sélectionné (--vc-sel), que la feuille de style applique
           elle-même. MÊME FORCE AU REPOS, AU SURVOL ET À LA SÉLECTION
           (Emmanuel : « je dois à nouveau survoler pour avoir la bonne
           couleur »).
           65 % : posée à 38 % sur du noir, une couleur perd les deux tiers de
           son éclat (Emmanuel : « couleur pas assez vive, pourtant c'est le cas
           dans le sélecteur de couleur »). 65 % est la plus haute valeur qui
           laisse le texte blanc lisible sur les onze couleurs ; au-delà, il
           faudrait passer le texte en noir. */
        sp.style.setProperty('--vc', surlOpaque(c, .65));
        sp.style.setProperty('--vc-sel', surlOpaque(c, .65));
        /* la même, pleine, pour le halo d'un vers sélectionné */
        sp.style.setProperty('--vc-sel-plein', 'color-mix(in srgb, ' + hexSur(c) + ' 65%, #000)');
        /* en prose, pas de halo : l'espace entre deux versets appartient déjà
           au verset ; le halo ne sert qu'aux vers posés en bloc */
        sp.style.boxShadow = sp.classList.contains('po') ? '0 0 0 5px var(--vc)' : '';
      } else {
        sp.style.removeProperty('--vc');
        sp.style.removeProperty('--vc-sel');
        sp.style.removeProperty('--vc-sel-plein');
        sp.style.background = '';
        sp.style.boxShadow = '';
      }
    });
  }
  function selIdx(slug, ch, v){
    for (var i = 0; i < SEL.length; i++) if (SEL[i].s === slug && SEL[i].c === ch && SEL[i].v === v) return i;
    return -1;
  }
  /* Un chapitre choisi entier (« t », sans mise en évidence) ne montre aucun
     verset choisi : toucher l'un de ses versets le remplace par ce seul verset,
     au lieu de retirer en silence un verset invisible. */
  function basculeSel(slug, ch, v){
    var i = selIdx(slug, ch, v);
    if (i >= 0 && SEL[i].t) {
      SEL = SEL.filter(function(x){ return !(x.t && x.s === slug && x.c === ch); });
      SEL.push({ s: slug, c: ch, v: v });
    } else if (i >= 0) SEL.splice(i, 1); else SEL.push({ s: slug, c: ch, v: v });
    sauveSel(); majPlateau();
  }
  function groupes(liste){
    var l = (liste || SEL).slice().sort(function(a, b){
      return (ORDRE[a.s] - ORDRE[b.s]) || (a.c - b.c) || (a.v - b.v);
    });
    var gs = [];
    l.forEach(function(x){
      var d = gs[gs.length - 1];
      if (d && d.slug === x.s && d.ch === x.c && x.v === d.v2 + 1 && !d.t === !x.t) d.v2 = x.v;
      else { var g = { slug: x.s, ch: x.c, v1: x.v, v2: x.v }; if (x.t) g.t = 1; gs.push(g); }
    });
    return gs;
  }
  function libelle(g){
    var inf = infoLivre(g.slug);
    var ps = (g.slug === 'psaumes');
    var nom = ps ? 'Psaume' : (inf ? inf.nom : g.slug);
    if (g.t) return nom + ' ' + g.ch;   // chapitre entier : « Jean 3 », sans la suite des versets
    var base = (inf && inf.nch === 1) ? nom + ' ' : nom + ' ' + g.ch + ':';
    return base + g.v1 + (g.v2 > g.v1 ? '-' + g.v2 : '');
  }
  /* Le plateau est flottant : sa hauteur réelle, mesurée, devient la marge
     basse de la page, sinon il recouvre les derniers versets sur téléphone. */
  function majHauteurPlateau(){
    var b = document.getElementById('sel-barre');
    if (!b) return;
    var h = document.body.classList.contains('sel-active') ? Math.round(b.offsetHeight) : 0;
    document.documentElement.style.setProperty('--sb-h', h + 'px');
  }
  /* La barre repliée (téléphone) : seules les références restent, un
     chevron rouvre les actions ; le choix est gardé sur l'appareil. */
  (function(){
    var barre = document.getElementById('sel-barre'), pli = document.getElementById('sb-pli');
    if (!barre || !pli) return;
    function applique(r){
      barre.classList.toggle('replie', r);
      pli.setAttribute('aria-expanded', r ? 'false' : 'true');
      pli.setAttribute('aria-label', r ? 'Afficher les actions' : 'Masquer les actions');
    }
    var r0 = false; try { r0 = localStorage.getItem('lv_sb_replie') === '1'; } catch(e) {}
    applique(r0);
    function bascule(e){
      if (e) { e.preventDefault(); e.stopPropagation(); }
      var r = !barre.classList.contains('replie');
      applique(r);
      try { localStorage.setItem('lv_sb_replie', r ? '1' : '0'); } catch(e2) {}
      planifieHauteur();
    }
    pli.addEventListener('click', bascule);
    pli.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') bascule(e); });
  })();
  function planifieHauteur(){
    requestAnimationFrame(function(){ majHauteurPlateau(); });
    setTimeout(majHauteurPlateau, 260);
  }
  window.addEventListener('resize', planifieHauteur);
  window.addEventListener('orientationchange', planifieHauteur);
  /* ── LA BARRE DU BAS SE RANGE AVEC CELLE DU NAVIGATEUR (téléphone) ──
     Certains navigateurs (Brave) rangent leurs barres pendant qu'on fait
     défiler et ne préviennent la page qu'une fois le mouvement fini : une
     barre collée au bas de l'écran flotte alors en descendant et s'enfonce
     sous le navigateur en remontant. Ici, elle se range dès qu'on descend
     et ne revient, quand on remonte, qu'une fois l'écran du navigateur
     posé (aucun changement de taille depuis un instant). Elle reste à sa
     place en haut de page et tant que des versets sont choisis (la barre
     de sélection s'appuie sur elle). */
  (function(){
    var racine = document.documentElement, dernier = window.scrollY || 0, attente = 0;
    function range(r){ racine.classList.toggle('lv-bas-range', r); }
    function revient(){
      clearTimeout(attente);
      attente = setTimeout(function(){ range(false); }, 320);
    }
    window.addEventListener('scroll', function(){
      var y = window.scrollY || 0, d = y - dernier;
      if (Math.abs(d) < 6) return;
      dernier = y;
      if (y < 60 || document.body.classList.contains('sel-active')) { clearTimeout(attente); range(false); return; }
      if (d > 0) { clearTimeout(attente); range(true); }
      else revient();
    }, { passive: true });
    /* tant que le navigateur bouge ses barres, le retour attend */
    window.addEventListener('resize', function(){ if (attente) revient(); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', function(){ if (attente) revient(); });
  })();
  function majPlateau(){
    var z = document.getElementById('sb-refs');
    document.body.classList.toggle('sel-active', SEL.length > 0);
    /* des versets choisis : la barre du bas revient, la barre de sélection s'appuie sur elle */
    if (SEL.length) document.documentElement.classList.remove('lv-bas-range');
    planifieHauteur();
    if (!SEL.length) { z.innerHTML = ''; marqueSelection(); document.getElementById('sb-surl').classList.remove('ouvert'); return; }
    var h = '';
    groupes().forEach(function(g, i){
      h += '<span class="sb-chip" data-g="' + i + '">' + esc(libelle(g)) + '<span class="sb-x" data-x="' + i + '" role="button" aria-label="Retirer cette r\u00e9f\u00e9rence">\u2715</span></span>';
    });
    z.innerHTML = h;
    marqueSelection();
  }
  function marqueSelection(){
    var spans = document.querySelectorAll('.ch-texte .vst');
    if (!spans.length) return;
    var ctx = ctxCourant();
    if (!ctx) return;
    spans.forEach(function(sp){
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var i = selIdx(ctx.slug, ctx.ch, v);
      var on = i >= 0 && !SEL[i].t;   // un chapitre entier (« t ») n'est pas mis en évidence
      sp.classList.toggle('sel', on);
      if (!on) sp.classList.remove('cible');
    });
  }
  /* la rangée des références défile de côté. Sur ordinateur, une flèche
     paraît au bout où il reste des références cachées et fait glisser la
     rangée d'une largeur presque entière (Emmanuel : la molette seule « ce
     n'est pas intuitif ») ; la molette marche aussi */
  (function(){
    var z = document.getElementById('sb-refs'), g = document.getElementById('sb-fl-g'), d = document.getElementById('sb-fl-d');
    function maj(){
      var reste = z.scrollWidth - z.clientWidth - z.scrollLeft;
      g.hidden = z.scrollLeft <= 2;
      d.hidden = reste <= 2;
    }
    function glisse(sens){ z.scrollBy({ left: sens * Math.max(120, z.clientWidth * 0.8), behavior: 'smooth' }); }
    [[g, -1], [d, 1]].forEach(function(x){
      x[0].addEventListener('click', function(){ glisse(x[1]); });
      x[0].addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); glisse(x[1]); } });
    });
    z.addEventListener('scroll', maj, { passive: true });
    z.addEventListener('wheel', function(e){
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || z.scrollWidth <= z.clientWidth) return;
      e.preventDefault();
      z.scrollLeft += e.deltaY;
    }, { passive: false });
    window.addEventListener('resize', maj);
    if (window.ResizeObserver) new ResizeObserver(maj).observe(z);
    new MutationObserver(function(){ z.scrollLeft = 0; maj(); }).observe(z, { childList: true });
  })();
  document.getElementById('sb-refs').addEventListener('click', function(e){
    var x = e.target.closest('.sb-x');
    var gs = groupes();
    if (x) {
      var g = gs[parseInt(x.dataset.x, 10)];
      SEL = SEL.filter(function(s){ return !(s.s === g.slug && s.c === g.ch && s.v >= g.v1 && s.v <= g.v2); });
      sauveSel(); majPlateau(); return;
    }
    var chip = e.target.closest('.sb-chip');
    if (chip) {
      var g2 = gs[parseInt(chip.dataset.g, 10)];
      poseHash('#' + g2.slug + '/' + g2.ch + (g2.t ? '' : '/' + g2.v1));
    }
  });
  var SB_IC_COPIE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="1"/><path d="M15.5 8.5V5.5a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3"/></svg>';
  var SB_IC_FAIT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  document.getElementById('sb-copier').addEventListener('click', function(){
    var gs = groupes();
    var besoins = {};
    gs.forEach(function(g){ besoins[g.slug] = 1; });
    Promise.all(Object.keys(besoins).map(livreDataSur)).then(function(){
      var morceaux = gs.map(function(g){
        var d = CACHE[g.slug], ch = null;
        if (!d) return '';
        for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === g.ch) { ch = d.chapitres[i]; break; }
        if (!ch) return '';
        var txt = ch.versets.filter(function(v){ return v.v >= g.v1 && v.v <= g.v2; })
                            .map(function(v){ return v.t; }).join(' ');
        return '\u00ab\u00a0' + txt + '\u00a0\u00bb ' + libelle(g);
      }).filter(Boolean);
      var texte = morceaux.join('\n\n');
      if (!texte) throw new Error('rien');
      /* presse-papiers moderne, avec repli sur l'ancienne commande (page non
         sécurisée, navigateur ancien, permission refusée) */
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(texte).catch(function(){ return copieRepli(texte); });
      }
      return copieRepli(texte);
    }).then(function(){
      /* la copie faite : l'icône devient une coche un instant */
      var b = document.getElementById('sb-copier');
      b.innerHTML = SB_IC_FAIT;
      setTimeout(function(){ b.innerHTML = SB_IC_COPIE; }, 1500);
    }).catch(function(){
      var b = document.getElementById('sb-copier');
      b.textContent = '\u00c9chec';
      setTimeout(function(){ b.innerHTML = SB_IC_COPIE; }, 1800);
    });
  });
  function copieRepli(texte){
    var ta = document.createElement('textarea'); ta.value = texte;
    ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch(e){ ok = false; }
    document.body.removeChild(ta);
    if (!ok) throw new Error('copie');
  }

