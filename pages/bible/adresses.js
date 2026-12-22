  /* ───────── Routage : #livre, #livre/ch, #livre/ch/v, #notes ───────── */
  /* le fil du tiroir : « La Bible », puis le livre quand on lit un de ses
     chapitres */
  function majFil(slug, n){
    var f = document.getElementById('pan-fil');
    if (!f) return;
    if (!slug) { f.innerHTML = ''; return; }
    var h = '<a href="#">La Bible</a>', inf = infoLivre(slug);
    if (n > 0 && inf) h += '<i>›</i><a href="#' + esc(slug) + '">' + esc(inf.nom) + '</a>';
    f.innerHTML = h;
  }
  function route(){
    JETON++;
    var brut = location.hash.replace(/^#/, '');
    var pf = brut.split('/');
    majFil(brut.indexOf('ref=') === 0 || pf[0] === 'notes' || pf[0] === 'signets' ? 'x' : pf[0], 0);
    /* l'introduction se range sous son livre, comme un chapitre */
    if (pf[0] && infoLivre(pf[0])) majFil(pf[0], pf[1] === 'intro' ? 1 : (parseInt(pf[1], 10) || 0));
    /* « #ref=Matthieu 7:6 » : une référence écrite en toutes lettres. C'est ce
       qui permet au panneau latéral de demander un passage sans avoir à
       reconstruire de son côté le dictionnaire des noms de livres. */
    if (brut.indexOf('ref=') === 0) {
      var g = null, gs = [];
      /* une adresse mal formée (un « % » isolé) ne doit pas figer la page ;
         l'adresse peut porter plusieurs références (recherche de la barre du
         site), qui sont toutes sélectionnées comme avec la loupe de la page */
      try { var an = refsDepuis(decodeURIComponent(brut.slice(4))); if (!an.mauvais.length) gs = an.refs; } catch(e) { gs = []; }
      g = gs[0] || null;
      if (!g) { vueLivres(); window.scrollTo(0, 0); return; }
      /* la plage est SÉLECTIONNÉE, puis on s'y rend : même chemin que la loupe
         de la page (allerRefs), pour que la plage entière soit gardée et pas
         seulement son premier verset. */
      allerRefs(gs).catch(function(){ location.replace('#' + g.slug + (g.ch ? '/' + g.ch + (g.v1 ? '/' + g.v1 : '') : '')); });
      return;
    }
    var p = brut.split('/');
    var slug = p[0] || '';
    if (slug === 'notes') {
      /* « #notes/Matthieu 7:5 » : la page des notes s'ouvre déjà filtrée sur ce
         verset. C'est par là qu'arrive le clic sur un numéro souligné quand le
         verset porte plusieurs notes. */
      var fN = p.slice(1).join('/');
      try { fN = decodeURIComponent(fN); } catch(_) {}
      filtreVerset = fN;
      vueNotes(fN); window.scrollTo(0, 0); return;
    }
    if (slug === 'signets') { vueSignets(); window.scrollTo(0, 0); return; }
    if (slug === 'presentation') { vuePresentation(p[1] || ''); window.scrollTo(0, 0); return; }
    if (slug === 'ensemble' && p[1]) { vueEnsemble(p[1]); window.scrollTo(0, 0); return; }
    if (slug === 'testament' && (p[1] === 'ancien' || p[1] === 'nouveau')) { vueTestament(p[1]); window.scrollTo(0, 0); return; }
    if (!slug) { vueLivres(); window.scrollTo(0, 0); return; }
    /* « #matthieu/7/1 » vise un verset, « #matthieu/7/1-2 » un passage : un
       renvoi mène au passage entier sans rien SÉLECTIONNER, sinon la barre du
       bas s'ouvrirait et la sélection resterait sur les bras du lecteur. */
    if (p[1] === 'intro') { vueIntro(slug); window.scrollTo(0, 0); return; }
    var n = parseInt(p[1], 10);
    var mv = String(p[2] || '').match(/^(\d+)(?:-(\d+))?$/);
    var v = mv ? parseInt(mv[1], 10) : 0, vf = (mv && mv[2]) ? parseInt(mv[2], 10) : v;
    if (n > 0) { vueLecture(slug, n, v > 0 ? v : 0, vf); if (!(v > 0)) window.scrollTo(0, 0); }
    else { vueChapitres(slug); window.scrollTo(0, 0); }
  }

  var routeBranchee = false;
  function demarre(){
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    return charge('/bible-data/index.json').then(function(d){
      IDX = d;
      IDX.livres.forEach(function(l, i){ ORDRE[l.slug] = i; });
      construitDico();
      /* une référence tapée pendant le chargement est relue maintenant */
      var bv = document.getElementById('brech-voile');
      if (bv && bv.classList.contains('ouvert')) rendRecherche(document.getElementById('brech-champ').value);
      majPlateau();
      initAuth();
      route();
      if (!routeBranchee) { window.addEventListener('hashchange', route); routeBranchee = true; }
    }).catch(function(){
      vue.innerHTML = '<div class="chargement">L\u2019index de la Bible n\u2019a pas pu \u00eatre charg\u00e9.<br>'
        + '<span class="reessayer" id="reessai-idx" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-idx');
      if (b) b.addEventListener('click', demarre);
    });
  }
  /* ── LA PAGE AGRANDIE ──
     Sur ordinateur, toute la page porte un zoom (habillage/bible.css). Les
     rectangles que lit le navigateur (getBoundingClientRect, innerWidth,
     scrollY) sont alors en pixels d'écran, alors que les « left », « top » et
     hauteurs que le script écrit sont multipliés par le zoom : une place
     calculée à l'écran s'écrit divisée par zp(), les tailles lues sur un
     élément (offsetWidth) se multiplient par zp() pour se comparer à l'écran.
     Le facteur se mesure sur une sonde de 100 px, sans rien supposer du
     moteur : il vaut 1 quand la page n'a pas de zoom (téléphone). */
  var ZP = 0;
  function zp(){
    if (ZP) return ZP;
    var s = document.createElement('div');
    s.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;visibility:hidden;pointer-events:none';
    document.body.appendChild(s);
    var r = s.getBoundingClientRect().width / 100;
    document.body.removeChild(s);
    ZP = (r > 0.2 && r < 5) ? r : 1;
    return ZP;
  }
  window.addEventListener('resize', function(){ ZP = 0; });
  /* La barre du site est collante : les en-têtes de catégorie doivent se caler
     dessous, sinon ils passent derrière elle au défilement. Sa hauteur
     s'écrit en pixels de la page (divisée par le zoom). */
  function mesureBarre(){
    var b = document.querySelector('header');
    var hh = b ? Math.round(b.getBoundingClientRect().height / zp()) : 0;
    document.documentElement.style.setProperty('--hbar', hh + 'px');
  }
  mesureBarre();
  window.addEventListener('resize', mesureBarre);
  window.addEventListener('orientationchange', function(){ setTimeout(mesureBarre, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesureBarre);
  demarre();
  /* Deux exemplaires de la page peuvent vivre côte à côte (un onglet Bible et
     le panneau latéral des autres pages). Chacun réécrit le stockage local en
     bloc : sans cette écoute, ce que l'un enregistre effacerait ce que l'autre
     vient de faire. Dès que l'autre exemplaire écrit, on relit. */
  function litLocal(k, def){ try { return JSON.parse(localStorage.getItem(k) || def); } catch(e){ return JSON.parse(def); } }
  function litNombre(k){ try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch(e){ return 0; } }
  var rechargeTimer = null;
  function rechargeLocal(){
    rechargeTimer = null;
    NOTES = litLocal('lv_bible_notes', '[]');
    CATS = litLocal('lv_bible_cats', '[]'); CATS_T = litLocal('lv_bible_cats_t', '{}'); CATS_M = litNombre('lv_bible_cats_m');
    CATS_P = {}; CATS.forEach(function(c){ if (c && c.id) CATS_P[c.id] = JSON.parse(JSON.stringify(c)); });
    SURL = litLocal('lv_bible_surl', '{}'); SURL_T = litLocal('lv_bible_surl_t', '{}'); SURL_M = litNombre('lv_bible_surl_m');
    SURL_P = JSON.parse(JSON.stringify(SURL));
    SURLF = litLocal('lv_bible_surlf', '{}'); SURLF_T = litLocal('lv_bible_surlf_t', '{}'); SURLF_M = litNombre('lv_bible_surlf_m');
    SURLF_P = JSON.parse(JSON.stringify(SURLF));
    SIGN = litLocal('lv_bible_signets', '{}'); SIGN_T = litLocal('lv_bible_signets_t', '{}'); SIGN_M = litNombre('lv_bible_signets_m');
    SIGN_P = JSON.parse(JSON.stringify(SIGN));
    MORTS = litLocal('lv_bible_morts', '{}');
    SEL = litLocal('lv_bible_sel', '[]');
    marqueSelection(); majPlateau(); marqueSurl(); marqueSurlF(); marqueNotes(); majSignets();
    if (location.hash === '#notes' && !noteEnCours) vueNotes(filtreNotes);
    if (location.hash === '#signets') vueSignets();
  }
  window.addEventListener('storage', function(e){
    if (!e.key || e.key.indexOf('lv_bible_') !== 0 || e.key === 'lv_bible_uid') return;
    if (rechargeTimer) clearTimeout(rechargeTimer);
    rechargeTimer = setTimeout(rechargeLocal, 80);
  });
  /* le téléphone qui retrouve du réseau, ou l'onglet qu'on rouvre, reprend seul */
  window.addEventListener('online', function(){ if (!IDX) demarre(); });
  document.addEventListener('visibilitychange', function(){
    if (!IDX && document.visibilityState === 'visible') demarre();
    if (document.visibilityState === 'visible') relitNuage();
    /* une note en cours d'écriture part au nuage dès qu'on quitte la page,
       sans attendre la petite pause de l'enregistrement : sur le téléphone,
       la page peut être fermée avant */
    else if (nbMinuterie) enregistreNote();
  });
  window.addEventListener('pagehide', function(){ if (nbMinuterie) enregistreNote(); });
  window.addEventListener('pageshow', function(e){ if (e.persisted) relitNuage(); });
})();
