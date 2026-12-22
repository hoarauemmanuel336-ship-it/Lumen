  /* ───────── L'INTRODUCTION D'UN LIVRE (#livre/intro) ─────────
     Le texte vient de /bible-data/introductions/<livre>.json, fabriqué depuis
     contenu/introductions/ : le même pour les deux traductions, d'où
     l'absence de l'icône de la traduction et du signet. L'introduction d'un
     grand ensemble (le Pentateuque, les Évangiles…) a sa propre page
     (#ensemble/<nom>), ouverte depuis la liste des livres. */
  var INTROS = {};
  function vueIntro(slug){
    var inf = infoLivre(slug);
    if (!inf) return vueLivres();
    hero.style.display = 'none';
    vue._ctx = null;
    document.title = 'Introduction \u00e0 ' + inf.nom + ' \u00b7 La Sainte Bible \u00b7 Lumen Veritatis';
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    var jeton = ++JETON;
    var p = INTROS[slug] ? Promise.resolve(INTROS[slug]) : charge('/bible-data/introductions/' + slug + '.json');
    p.then(function(d){
      if (jeton !== JETON) return;
      INTROS[slug] = d;
      var ps = (slug === 'psaumes');
      var h = '<div class="lecture-col intro-col">' +
              '<div class="ch-tete"><span class="titre-ligne"><h2 class="ch-titre">' + esc(inf.nom) + '</h2></span></div>' +
              '<div class="intro-sur">Introduction</div>';
      /* le HTML est fabriqué par le site lui-même depuis ses propres fichiers */
      h += '<div class="intro-texte">' + d.html + '</div>';
      h += '<div class="ch-nav"><a class="vide">\u00b7</a>';
      h += '<a href="#' + slug + '">Chapitres</a>';
      h += '<a href="#' + slug + '/1">' + (ps ? 'Psaume 1' : 'Chapitre 1') + ' \u2192</a>';
      h += '</div></div>';
      vue.innerHTML = h;
    }).catch(function(){
      if (jeton !== JETON) return;
      vue.innerHTML = '<div class="chargement">L\u2019introduction n\u2019a pas pu \u00eatre charg\u00e9e.<br>'
        + '<span class="reessayer" id="reessai-intro" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-intro');
      if (b) b.addEventListener('click', function(){ vueIntro(slug); });
    });
  }

  /* « Les épîtres de saint Paul » → epitres-de-saint-paul, le nom du fichier
     de son introduction, fabriqué par la même règle (fabrication/build-bi.js) */
  function nomEnsemble(nom){
    return String(nom).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/^(le|la|les)\s+|^l['\u2019]/, '').replace(/['\u2019]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  /* ───────── L'INTRODUCTION D'UN ENSEMBLE DE LIVRES (#ensemble/<nom>) ─────────
     Même mise en page que celle d'un livre ; au bas, le retour à la liste
     des livres et le chemin vers l'introduction du premier livre de
     l'ensemble. */
  function vueEnsemble(nom){
    hero.style.display = 'none';
    vue._ctx = null;
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    var jeton = ++JETON, cle = 'ensemble-' + nom;
    var p = INTROS[cle] ? Promise.resolve(INTROS[cle]) : charge('/bible-data/introductions/' + cle + '.json');
    p.then(function(d){
      if (jeton !== JETON) return;
      INTROS[cle] = d;
      var prem = infoLivre(d.premier);
      document.title = d.nom + ' \u00b7 La Sainte Bible \u00b7 Lumen Veritatis';
      vue.innerHTML = '<div class="lecture-col intro-col">' +
        '<div class="ch-tete"><span class="titre-ligne"><h2 class="ch-titre">' + esc(d.nom) + '</h2></span></div>' +
        '<div class="intro-sur">Introduction</div>' +
        '<div class="intro-texte">' + d.html + '</div>' +
        '<div class="ch-nav"><a href="#">\u2190 La Bible</a><a class="vide">\u00b7</a>' +
        (prem ? '<a href="#' + d.premier + '/intro">' + esc(prem.nom) + ' \u2192</a>' : '<a class="vide">\u00b7</a>') +
        '</div></div>';
    }).catch(function(){
      if (jeton !== JETON) return;
      vue.innerHTML = '<div class="chargement">L\u2019introduction n\u2019a pas pu \u00eatre charg\u00e9e.<br>'
        + '<span class="reessayer" id="reessai-ens" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-ens');
      if (b) b.addEventListener('click', function(){ vueEnsemble(nom); });
    });
  }

  /* ───────── L'INTRODUCTION D'UN TESTAMENT (#testament/ancien, #testament/nouveau) ─────────
     Même mise en page que celle d'un ensemble ; au bas, le retour à la liste
     des livres et le chemin vers l'introduction de son premier ensemble (le
     Pentateuque, les Évangiles). */
  function vueTestament(cle){
    hero.style.display = 'none';
    vue._ctx = null;
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    var jeton = ++JETON, id = 'testament-' + cle;
    var p = INTROS[id] ? Promise.resolve(INTROS[id]) : charge('/bible-data/introductions/' + id + '.json');
    p.then(function(d){
      if (jeton !== JETON) return;
      INTROS[id] = d;
      document.title = d.nom + ' \u00b7 La Sainte Bible \u00b7 Lumen Veritatis';
      vue.innerHTML = '<div class="lecture-col intro-col">' +
        '<div class="ch-tete"><span class="titre-ligne"><h2 class="ch-titre">' + esc(d.nom) + '</h2></span></div>' +
        '<div class="intro-sur">Introduction</div>' +
        '<div class="intro-texte">' + d.html + '</div>' +
        '<div class="ch-nav"><a href="#">\u2190 La Bible</a><a class="vide">\u00b7</a>' +
        (d.suite ? '<a href="#ensemble/' + d.suite.adresse + '">' + esc(d.suite.nom) + ' \u2192</a>' : '<a class="vide">\u00b7</a>') +
        '</div></div>';
    }).catch(function(){
      if (jeton !== JETON) return;
      vue.innerHTML = '<div class="chargement">L\u2019introduction n\u2019a pas pu \u00eatre charg\u00e9e.<br>'
        + '<span class="reessayer" id="reessai-test" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-test');
      if (b) b.addEventListener('click', function(){ vueTestament(cle); });
    });
  }

  /* ───────── LA PRÉSENTATION D'UNE TRADUCTION (#presentation/<traduction>) ─────────
     Ouverte par le « ? » placé à côté du nom de la traduction dans le menu :
     chacune a la sienne. Le texte vient de /bible-data/presentations/<traduction>.json,
     fabriqué depuis contenu/presentations/, avec la même mise en page que
     l'introduction d'un ensemble de livres. Au bas, le retour à la liste des
     livres et le chemin vers la présentation de l'autre traduction. */
  var PRES = {};
  function vuePresentation(k){
    if (!TRADS[k]) k = TRAD;
    hero.style.display = 'none';
    vue._ctx = null;
    document.title = 'La ' + TRADS[k].nom + ' \u00b7 Pr\u00e9sentation \u00b7 Lumen Veritatis';
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    var jeton = ++JETON;
    var autre = (k === 'cherubin') ? 'seraphin' : 'cherubin';
    var p = PRES[k] ? Promise.resolve(PRES[k]) : charge('/bible-data/presentations/' + k + '.json');
    p.then(function(d){
      if (jeton !== JETON) return;
      PRES[k] = d;
      vue.innerHTML = '<div class="lecture-col intro-col">' +
        '<div class="ch-tete"><span class="titre-ligne"><h2 class="ch-titre">La ' + esc(TRADS[k].nom) + '</h2></span></div>' +
        '<div class="intro-sur">Pr\u00e9sentation</div>' +
        '<div class="intro-texte">' + d.html + '</div>' +
        '<div class="ch-nav"><a href="#">\u2190 La Bible</a><a class="vide">\u00b7</a>' +
        (TRADS[autre] ? '<a href="#presentation/' + autre + '">La ' + esc(TRADS[autre].nom) + ' \u2192</a>' : '<a class="vide">\u00b7</a>') +
        '</div></div>';
    }).catch(function(){
      if (jeton !== JETON) return;
      vue.innerHTML = '<div class="chargement">La pr\u00e9sentation n\u2019a pas pu \u00eatre charg\u00e9e.<br>'
        + '<span class="reessayer" id="reessai-pres" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-pres');
      if (b) b.addEventListener('click', function(){ vuePresentation(k); });
    });
  }

