  /* ───────── Références : analyse et navigation (depuis la loupe) ───────── */
  function decoupeRefs(txt){
    return refDecoupe(txt);
  }
  function refsDepuis(valeur){
    var morceaux = decoupeRefs(valeur);
    var refs = [], mauvais = [];
    morceaux.forEach(function(m){
      var r = parseRef(m);
      if (r) refs.push(r); else mauvais.push(m);
    });
    return { refs: refs, mauvais: mauvais };
  }
  function etiquetteRef(r){
    var inf = infoLivre(r.slug);
    var t = inf ? inf.nom : r.slug;
    if (r.slug === 'psaumes' && r.ch) t = 'Psaume';   // aligné sur libelle() et sur le panneau
    if (r.ch) t += ' ' + r.ch;
    if (r.v1) { t += ':' + r.v1; if (r.v2 > r.v1) t += '-' + r.v2; }
    return t;
  }
  /* Chaque référence est sélectionnée, puis on se rend à la première ; la
     barre de sélection mène aux suivantes. Un chapitre entier (« Psaume 23 »)
     entre dans la barre, seul ou parmi d'autres, pour que « Psaume 23 ;
     Psaume 63 » garde les deux, mais sans que ses versets soient mis en
     évidence (« t » : chapitre entier, voir marqueSelection) ; Emmanuel :
     « ce chapitre entier ne soit pas mis en évidence ». Un livre entier, sans
     chapitre, ne fait qu'ouvrir le livre. */
  function allerRefs(refs){
    var avecV = refs.filter(function(r){ return r.ch; });
    var besoins = {};
    avecV.forEach(function(r){ besoins[r.slug] = 1; });
    return Promise.all(Object.keys(besoins).map(livreDataSur)).then(function(){
      avecV.forEach(function(r){
        var d = CACHE[r.slug], ch = null;
        if (!d) return;
        for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === r.ch) { ch = d.chapitres[i]; break; }
        if (!ch) return;
        var ok = {};
        ch.versets.forEach(function(v){ ok[v.v] = 1; });
        var de = r.v1 || 1, a = r.v1 ? r.v2 : ch.versets.reduce(function(m, x){ return Math.max(m, x.v); }, 0);
        for (var v = de; v <= a; v++) {
          if (!ok[v]) continue;
          var ix = selIdx(r.slug, r.ch, v);
          if (ix < 0) SEL.push(r.v1 ? { s: r.slug, c: r.ch, v: v } : { s: r.slug, c: r.ch, v: v, t: 1 });
          /* un verset demandé par son numéro, après le chapitre entier, devient un vrai verset choisi */
          else if (r.v1 && SEL[ix].t) delete SEL[ix].t;
        }
      });
      if (avecV.length) { sauveSel(); majPlateau(); }
      var p0 = refs[0];
      var cible = !p0.ch ? ('#' + p0.slug) : ('#' + p0.slug + '/' + p0.ch + (p0.v1 ? '/' + p0.v1 : ''));
      if (location.hash === cible) route(); else poseHash(cible);
    });
  }

  /* ═══════════ SIGNETS ═══════════
     Un signet marque un chapitre, et le verset précis s'il y en avait un à
     l'écran. Il en tient autant qu'on veut, ils voyagent avec le compte comme
     les notes et les surlignages, et ils se fondent entrée par entrée : celui
     posé sur le téléphone et celui posé sur l'ordinateur se rejoignent au lieu
     de s'écraser. Un signet retiré ici disparaît là-bas, il ne renaît pas. */
  var SIGN = {}, SIGN_T = {}, SIGN_P = {}, SIGN_M = 0;
  try { SIGN = JSON.parse(localStorage.getItem('lv_bible_signets') || '{}'); } catch(e){ SIGN = {}; }
  try { SIGN_T = JSON.parse(localStorage.getItem('lv_bible_signets_t') || '{}'); } catch(e){ SIGN_T = {}; }
  try { SIGN_M = parseInt(localStorage.getItem('lv_bible_signets_m') || '0', 10) || 0; } catch(e){ SIGN_M = 0; }
  SIGN_P = JSON.parse(JSON.stringify(SIGN));
  var RUBAN = '<svg viewBox="0 0 24 24" width="20" height="26" aria-hidden="true"><path d="M6 3h12v18l-6-4.2L6 21z"/></svg>';

  /* ── LE SIGNET RETIENT SA TRADUCTION (Emmanuel : « quand je mets un signet
     dans la Bible, ça doit enregistrer et classer en fonction de la traduction
     que j'ai choisie ») ──
     Chaque signet garde la traduction ouverte au moment où il est posé : un
     même chapitre peut porter un signet en Chérubin et un autre en Séraphin.
     Les clés de la Chérubin n'ont pas de préfixe, celles de la Séraphin portent
     le leur ; un signet qui ne dit rien de sa traduction est rangé avec la
     Chérubin, la traduction ouverte par défaut. Rouvrir un signet rouvre sa
     traduction. */
  function cleSignet(slug, ch, t){
    t = t || TRAD;
    return (t === 'cherubin' ? '' : t + ':') + slug + '/' + ch;
  }
  function tradSignet(g){ return (g && g.t && TRADS[g.t]) ? g.t : 'cherubin'; }
  function ouvreSignet(g){
    var k = tradSignet(g);
    if (k !== TRAD) {
      TRAD = k; CACHE = CACHES[k];
      try { localStorage.setItem(TRAD_CLE, k); } catch(e) {}
    }
    var cible = hashSignet(g);
    if (location.hash === cible) route(); else poseHash(cible);
  }
  function sauveSignets(){
    var ms = Date.now();
    estampe(SIGN, SIGN_P, SIGN_T, ms);
    SIGN_M = ms;
    SIGN_P = JSON.parse(JSON.stringify(SIGN));
    ecrisLocal('lv_bible_signets', SIGN);
    ecrisLocal('lv_bible_signets_t', SIGN_T);
    try { localStorage.setItem('lv_bible_signets_m', String(SIGN_M)); } catch(e){}
    ecritTech('signets', { signets: true, m: SIGN_M, s: SIGN, t: SIGN_T });
    majSignets();
  }
  function libelleSignet(g){
    var inf = infoLivre(g.s);
    var nom = inf ? inf.nom : g.s;
    var t = (g.s === 'psaumes') ? 'Psaume ' + g.c : nom + ((inf && inf.nch === 1) ? '' : ' ' + g.c);   // sans index, le chapitre reste
    if (g.v) t += ':' + g.v;
    return t;
  }
  function dateSignet(g){
    var d = new Date(g.d || 0);
    if (isNaN(d.getTime())) return '';
    try { return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch(e){ return d.toISOString().slice(0, 10); }
  }
  function hashSignet(g){ return '#' + g.s + '/' + g.c + (g.v ? '/' + g.v : ''); }
  /* Le ruban de la page en cours, et le compte affiché dans « Mon compte ». */
  function majSignets(){
    var b = document.getElementById('signet-btn');
    if (b && vue._ctx) {
      var pose = !!SIGN[cleSignet(vue._ctx.slug, vue._ctx.ch)];
      b.classList.toggle('pose', pose);
      b.setAttribute('aria-label', pose ? 'Retirer le signet' : 'Poser un signet');
      b.setAttribute('title', pose ? 'Retirer le signet' : 'Poser un signet');
    }
  }
  /* ── LE RUBAN MÈNE AUSSI AUX SIGNETS (Emmanuel) ──
     Un clic pose ou retire le signet. Un clic droit sur le ruban, ou un appui
     long sur téléphone, ouvre son petit menu, le même que celui des notes :
     « Mes signets » y mène, où l'on reprend ou retire les anciens, sans passer
     par le compte. */
  var SG_LONG = false;
  function versSignets(b){
    if (!b) return;
    b.addEventListener('contextmenu', function(e){ e.preventDefault(); menuSignet(b); });
    var minuteur = null;
    b.addEventListener('touchstart', function(){
      SG_LONG = false;
      minuteur = setTimeout(function(){ SG_LONG = true; menuSignet(b); }, 550);
    }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(function(ev){
      b.addEventListener(ev, function(){ clearTimeout(minuteur); }, { passive: true });
    });
  }
  function basculeSignet(){
    /* l'appui long vient d'ouvrir « Mes signets » : le clic qui le suit ne
       pose ni ne retire rien */
    if (SG_LONG) { SG_LONG = false; return; }
    var c = vue._ctx; if (!c) return;
    var cle = cleSignet(c.slug, c.ch);
    if (SIGN[cle]) { delete SIGN[cle]; }
    else {
      var p = location.hash.replace(/^#/, '').split('/');
      var v = parseInt(p[2], 10);
      SIGN[cle] = { s: c.slug, c: c.ch, v: (v > 0 ? v : 0), t: TRAD, d: new Date().toISOString() };
    }
    sauveSignets();
    if (location.hash === '#signets') vueSignets();
  }
  /* ── MES SIGNETS, À LA MANIÈRE DE MÉMORISER (Emmanuel) ──
     En haut, les onglets des traductions ; puis l'intitulé « Mes signets » ;
     puis une section par livre, dans l'ordre de la Bible, son nom en petites
     capitales et le nombre de signets, et dessous une rangée par signet : le
     ruban, la référence, la date, ▷ pour reprendre la lecture, ✕ pour retirer
     le signet. Toute la rangée rouvre le signet. */
  var SG_ONGLET = '';
  function vueSignets(){
    document.title = 'Mes signets · La Sainte Bible · Lumen Veritatis';
    hero.style.display = 'none';
    var ids = Object.keys(SIGN);
    var parTrad = {};
    ids.forEach(function(cle){ var k = tradSignet(SIGN[cle]); (parTrad[k] = parTrad[k] || []).push(cle); });
    var trads = [TRAD].concat(Object.keys(TRADS).filter(function(k){ return k !== TRAD; }));
    if (!SG_ONGLET || !TRADS[SG_ONGLET]) SG_ONGLET = (parTrad[TRAD] || !ids.length) ? TRAD : (trads.filter(function(k){ return parTrad[k]; })[0] || TRAD);
    var h = '<div class="lecture-col sgm">';
    h += '<div class="sgm-modes" role="tablist">' + Object.keys(TRADS).map(function(k){
      return '<span class="sgm-mode' + (k === SG_ONGLET ? ' on' : '') + '" data-sgtab="' + esc(k) + '" role="tab" tabindex="0">' + esc(TRADS[k].nom) + '</span>';
    }).join('') + '</div>';
    /* pas de titre « Mes signets » sous les onglets : la page le dit déjà,
       comme Notes et Surlignages (Emmanuel) */
    var siens = parTrad[SG_ONGLET] || [];
    if (!siens.length) {
      h += '<div class="sg-vide sgm-vide">Aucun signet pour l’instant. Ouvre un chapitre et touche le ruban, '
         + 'en haut à droite du titre, pour le marquer.</div>';
    } else {
      var livres = {};
      siens.forEach(function(cle){ var g = SIGN[cle]; (livres[g.s] = livres[g.s] || []).push(cle); });
      Object.keys(livres).sort(function(a, b){ return (ORDRE[a] == null ? 999 : ORDRE[a]) - (ORDRE[b] == null ? 999 : ORDRE[b]); }).forEach(function(slug){
        var inf = infoLivre(slug), liste = livres[slug];
        liste.sort(function(a, b){ return (SIGN[a].c - SIGN[b].c) || ((SIGN[a].v || 0) - (SIGN[b].v || 0)); });
        h += '<div class="sgm-sec"><div class="sgm-sec-tete"><span class="sgm-sec-nom">' + esc(inf ? inf.nom : slug) + '</span>'
           + '<span class="sgm-n">' + liste.length + '</span></div>';
        liste.forEach(function(cle){
          var g = SIGN[cle];
          h += '<div class="sgm-row" data-sg="' + esc(cle) + '" role="button" tabindex="0">'
             + '<span class="sgm-ruban">' + RUBAN + '</span>'
             + '<span class="sgm-ref">' + esc(libelleSignet(g)) + '</span>'
             + '<span class="sgm-date">' + esc(dateSignet(g)) + '</span>'
             + '<span class="sgm-x" data-sgx="' + esc(cle) + '" role="button" tabindex="0" '
             + 'aria-label="Retirer ce signet" title="Retirer ce signet">✕</span></div>';
        });
        h += '</div>';
      });
    }
    h += '</div>';
    vue.innerHTML = h;
    vue._ctx = null;
    [].forEach.call(vue.querySelectorAll('[data-sgtab]'), function(el){
      actif(el, function(){ SG_ONGLET = el.getAttribute('data-sgtab'); vueSignets(); });
    });
    [].forEach.call(vue.querySelectorAll('.sgm-row'), function(el){
      actif(el, function(ev){
        if (ev.target.closest && ev.target.closest('[data-sgx]')) return;
        var g = SIGN[el.getAttribute('data-sg')];
        if (g) ouvreSignet(g);
      });
    });
    [].forEach.call(vue.querySelectorAll('[data-sgx]'), function(el){
      actif(el, function(ev){
        ev.stopPropagation();
        delete SIGN[el.getAttribute('data-sgx')];
        sauveSignets();
        vueSignets();
      });
    });
    majSignets();
  }

