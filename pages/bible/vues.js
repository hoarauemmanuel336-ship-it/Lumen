  /* ───────── Vues ───────── */
  function vueLivres(){
    document.title = 'La Sainte Bible · Lumen Veritatis';
    hero.style.display = '';
    vue._ctx = null;
    var h = '', testCourant = '';
    var lu = null;
    try { lu = JSON.parse(localStorage.getItem('lv_bible_lu') || 'null'); } catch(e){ lu = null; }
    h += '<div class="bib-tete">';
    h += '<form class="bib-aller" id="bib-aller" autocomplete="off"><textarea id="bib-ref" class="champ-ligne" rows="1" placeholder="Aller à…" spellcheck="false" enterkeyhint="go" aria-label="Aller à une référence"></textarea><button type="submit">Aller</button></form>'
       + '<div class="bib-err" id="bib-err" aria-live="polite"></div>';
    if (lu && lu.s && lu.n && infoLivre(lu.s)) h += '<a class="bib-reprendre" href="#' + esc(lu.s) + '/' + (+lu.n) + '"><span class="br-l">Reprendre</span><span class="br-r">' + esc(lu.t || '') + '</span></a>';
    h += '</div>';
    IDX.groupes.forEach(function(g){
      if (g.test !== testCourant) {
        testCourant = g.test;
        /* le nom du Testament ouvre son introduction */
        h += '<a class="testament testament-lien" href="#testament/' + (g.test === 'AT' ? 'ancien">Ancien Testament' : 'nouveau">Nouveau Testament') + '</a>';
      }
      /* le nom d'un ensemble de plusieurs livres ouvre son introduction ;
         un livre seul dans son ensemble (les Actes, Hébreux, l'Apocalypse)
         n'a que la sienne */
      var nbG = IDX.livres.filter(function(l){ return l.groupe === g.nom; }).length;
      h += (nbG > 1 ? '<a class="groupe-nom groupe-lien" href="#ensemble/' + nomEnsemble(g.nom) + '">' + esc(g.nom) + '</a>'
                    : '<div class="groupe-nom">' + esc(g.nom) + '</div>') + '<div class="livres-grille">';
      IDX.livres.forEach(function(l){
        if (l.groupe !== g.nom) return;
        /* le nom à gauche, le nombre de chapitres tout à droite, en
           abrégé (Emmanuel : « n'écris pas chapitre mais juste Ch. ») */
        h += '<a class="livre" href="#' + l.slug + '"><span class="ln">' + esc(l.nom) + '</span><span class="lc">' + (+l.nch) + '\u00a0Ch.</span></a>';
      });
      h += '</div>';
    });
    vue.innerHTML = h;
    var fa = document.getElementById('bib-aller');
    /* le champ lit ce que lit la loupe : une ou plusieurs références
       (« Jean 3:16 ; Romains 5:8 »), plages comprises, toutes sélectionnées */
    if (fa) fa.addEventListener('submit', function(e){
      e.preventDefault();
      var champ = document.getElementById('bib-ref'), err = document.getElementById('bib-err');
      var val = String(champ.value || '').trim(); if (!val) return;
      var an = { refs: [], mauvais: [val] }; try { an = refsDepuis(val); } catch(_) {}
      if (!an.refs.length) { err.textContent = 'Référence non reconnue.'; return; }
      if (an.mauvais.length) { err.textContent = 'Non reconnue\u00a0: ' + an.mauvais.join(', ') + '.'; return; }
      err.textContent = ''; champ.blur();
      allerRefs(an.refs).catch(function(){});
    });
  }

  function vueChapitres(slug){
    var inf = infoLivre(slug);
    if (!inf) return vueLivres();
    document.title = inf.nom + ' · La Sainte Bible · Lumen Veritatis';
    hero.style.display = 'none';
    vue._ctx = null;
    /* le nom du livre seul, sans le groupe auquel il appartient
       (Emmanuel : « garde le nom du livre, mais retire le groupe ») */
    /* l'introduction du livre se lit avant le chapitre 1, comme dans une
       Bible d'étude imprimée : elle ouvre la grille des chapitres, sur une
       ligne entière de la grille. Un livre d'un seul chapitre a aussi sa
       grille, son introduction et son chapitre 1 (Emmanuel : « il devrait y
       avoir l'introduction et le chapitre 1 »). */
    var h = '<h2 class="livre-titre">' + esc(inf.nom) + '</h2>'
          + '<div class="chap-grille"><a class="intro-lien" href="#' + slug + '/intro">Introduction</a>';
    for (var i = 1; i <= inf.nch; i++) h += '<a class="chap" href="#' + slug + '/' + i + '">' + i + '</a>';
    h += '</div>';
    vue.innerHTML = h;
  }

  /* Jeton de rendu : si l'on change de page pendant qu'un chapitre se charge
     (réseau lent), l'ancien chargement, arrivé en retard, ne doit pas écraser
     la page que l'on regarde à présent. */
  var JETON = 0;
  /* vFin : le dernier verset d'un passage visé (« #matthieu/7/1-2 »). Tout le
     passage est marqué, on se rend au premier. */
  function vueLecture(slug, n, vCible, vFin){
    var inf = infoLivre(slug);
    if (!inf) return vueLivres();
    var muette = (cibleMuette && cibleMuette === location.hash);
    cibleMuette = null;
    hero.style.display = 'none';
    vue.innerHTML = '<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    var jeton = ++JETON;
    notesDoc(slug).then(function(){ if (jeton === JETON) marqueNotesDoc(); });
    livreData(slug).then(function(d){
      if (jeton !== JETON) return;
      var ch = null;
      for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === n) { ch = d.chapitres[i]; break; }
      if (!ch) return vueChapitres(slug);
      var ps = (slug === 'psaumes');
      /* Les psaumes portent le numéro hébreu, celui de la Bible ; le numéro de
         la Bible grecque, que la liturgie annonce souvent, suit entre
         parenthèses quand il diffère (ch.grec, posé dans les données), plus petit,
         d'un seul tenant. */
      var nomCh = ps ? 'Psaume\u00a0' + n + (ch.grec ? '<span class="ps-grec">(' + esc(ch.grec).replace('-', '\u2011') + ')</span>' : '') : esc(inf.nom) + (inf.nch > 1 ? '\u00a0' + n : '');
      /* le dernier chapitre ouvert, pour « Reprendre » en tête de la liste.
         Seule la page l'écrit : ce qu'on lit dans le tiroir ne déplace pas
         l'endroit où l'on reprend (Emmanuel : « la priorité est à la page ») */
      if (!document.documentElement.classList.contains('panneau')) try { localStorage.setItem('lv_bible_lu', JSON.stringify({ s: slug, n: n, t: ps ? 'Psaume ' + n : inf.nom + (inf.nch > 1 ? ' ' + n : '') })); } catch(e){}
      document.title = nomCh.replace(/<[^>]+>/g, function(t){ return t.charAt(1) === '/' ? '' : ' '; }) + ' · La Sainte Bible · Lumen Veritatis';
      var h = '<div class="lecture-col">' +
              '<div class="ch-tete"><span class="titre-ligne"><h2 class="ch-titre">' + nomCh + '</h2>' + icTrad() + '</span>' +
              '<span class="signet-btn" id="signet-btn" role="button" tabindex="0">' + RUBAN + '</span></div>';
      if (ch.vulg) h += '<div class="ch-vulg">Vulgate : ' + esc(ch.vulg) + '</div>';
      if (ch.titre) h += ps ? '<div class="ch-psaume-titre">' + esc(ch.titre) + '</div>'
                            : '<div class="ch-section">' + esc(ch.titre) + '</div>';
      h += '<div class="ch-sep"></div><div class="ch-texte">';
      var secT = {}, letT = {};
      if (ch.titres) ch.titres.forEach(function(t){ if (t && t.titre) secT[t.v] = t.titre; });
      /* Les poèmes alphabétiques de l'hébreu (Psaumes 9-10, 25, 34, 37, 111,
         112, 119, 145, Proverbes 31:10-31, Lamentations 1-4) portent leurs
         lettres devant le verset où chacune commence, plusieurs à la fois
         quand un verset en contient plusieurs. La traduction perd l'acrostiche ;
         la lettre le rend visible, comme la Septante le fait au Psaume 119. */
      if (ch.lettres) ch.lettres.forEach(function(t){ if (t && t.l) letT[t.v] = t.l; });
      /* La prose se lit en paragraphes, les vers en lignes : on ouvre un
         paragraphe pour la première et on le referme avant les seconds. */
      var ouvert = false;
      var ferme = function(){ if (ouvert) { h += '</p>'; ouvert = false; } };
      /* Un prologue qui n'est pas un verset (celui du traducteur du Siracide)
         se lit en tête du chapitre 1, sous son titre, avec ses lignes
         numérotées en petit comme dans les éditions. Il n'est pas un verset :
         ni note, ni surlignage, ni signet ne s'y posent. */
      if (ch.prologue && ch.prologue.t) {
        h += '<div class="ch-sect">' + esc(ch.prologue.titre || 'Prologue') + '</div>'
           + '<p class="par prologue">' + esc(ch.prologue.t).replace(/\u2060(\d+[a-z]*)\u2060/g, '<sup class="vsub">\u2060$1\u2060</sup>') + '</p>';
      }
      ch.versets.forEach(function(v){
        if (secT[v.v]) { ferme(); h += '<div class="ch-sect">' + titreCoupe(secT[v.v]) + '</div>'; }
        if (letT[v.v]) { ferme(); h += '<div class="ch-lettre">' + esc(letT[v.v]) + '</div>'; }
        if (v.p) {
          ferme();
          h += '<span class="vst po' + (v.s ? ' sent' : '') + '" id="va-' + v.v + '">' + corpsVerset(v.v, v.t, null, v.c, true) + '</span>';
          return;
        }
        if (!ouvert) { h += '<p class="par">'; ouvert = true; }
        h += '<span class="vst" id="va-' + v.v + '">' + corpsVerset(v.v, v.t, null, null, false) + '</span>';
        if (v.fin) ferme();
      });
      ferme();
      h += '</div><div class="ch-nav">';
      /* avant le chapitre 1 vient l'introduction du livre */
      h += (n > 1)
        ? '<a href="#' + slug + '/' + (n - 1) + '">\u2190 ' + (ps ? 'Psaume ' + (n - 1) : 'Chapitre ' + (n - 1)) + '</a>'
        : '<a href="#' + slug + '/intro">\u2190 Introduction</a>';
      h += '<a href="#' + slug + '">Chapitres</a>';
      h += (n < inf.nch)
        ? '<a href="#' + slug + '/' + (n + 1) + '">' + (ps ? 'Psaume ' + (n + 1) : 'Chapitre ' + (n + 1)) + ' \u2192</a>'
        : '<a class="vide">·</a>';
      h += '</div></div>';
      vue.innerHTML = h;
      vue._ctx = { slug: slug, ch: n };
      actifId('signet-btn', basculeSignet);
      versSignets(document.getElementById('signet-btn'));
      majSignets();
      marqueSelection();
      marqueSurl();
      marqueSurlF();
      marqueNotes();
      /* on remet le lecteur là où il était avant de changer de traduction ;
         un verset visé par l'adresse l'emporte, il a sa propre visée plus bas */
      if (repriseLecture && !vCible && repriseLecture.slug === slug && repriseLecture.ch === n) {
        var eAnc = document.getElementById('va-' + repriseLecture.v);
        if (eAnc) window.scrollTo(0, Math.max(0, window.scrollY + eAnc.getBoundingClientRect().top - repriseLecture.dy));
      }
      repriseLecture = null;
      /* Le doigt et la souris passent par la même porte. Sur iOS, le clic
         synthétique qui suit le toucher rejouerait la bascule et annulerait la
         sélection aussitôt posée : le toucher le neutralise. */
      var zoneT = vue.querySelector('.ch-texte');
      var dernierDoigt = 0, amorce = null;
      function agitSur(cible){
        if (!cible || !cible.closest) return false;
        var pd = cible.closest('.nd');
        if (pd) { ouvreNoteDoc(pd); return true; }
        var pt = cible.closest('.nt');
        if (pt) { ouvreNotesDe(pt); return true; }
        var sp = cible && cible.closest ? cible.closest('.vst') : null;
        if (!sp) return false;
        var fr = cible.closest('.lv-frag');
        if (fr) {
          var v0 = parseInt(sp.id.replace('va-', ''), 10);
          var vm = verseTextMap();
          var t0 = (vm && vm[v0] != null) ? vm[v0] : '';
          var a0 = parseInt(fr.getAttribute('data-fa'), 10), b0 = parseInt(fr.getAttribute('data-fb'), 10);
          pendingFrag = [{ key: cleV(slug, n, v0), slug: slug, ch: n, v: v0, a: a0, b: b0, t: t0.slice(a0, b0) }];
          var rng = document.createRange(); rng.selectNode(fr); ouvreFragPop(rng);
          return true;
        }
        clearNativeSel();
        fermeFragPop();
        basculeSel(slug, n, parseInt(sp.id.replace('va-', ''), 10));
        return true;
      }
      zoneT.addEventListener('touchstart', function(e){
        if (!e.touches || e.touches.length !== 1) { amorce = null; return; }
        var p0 = e.touches[0];
        amorce = { x: p0.clientX, y: p0.clientY, t: Date.now(), cible: e.target };
      }, { passive: true });
      zoneT.addEventListener('touchend', function(e){
        var a = amorce; amorce = null;
        if (!a) return;
        var p0 = e.changedTouches && e.changedTouches[0];
        var bouge = p0 ? (Math.abs(p0.clientX - a.x) + Math.abs(p0.clientY - a.y)) : 99;
        if (bouge > 14 || (Date.now() - a.t) > 700) return;
        var s = window.getSelection();
        if (s && !s.isCollapsed && String(s).trim().length > 1) return;
        if (agitSur(a.cible)) { dernierDoigt = Date.now(); e.preventDefault(); e.stopPropagation(); }
      }, { passive: false });
      zoneT.addEventListener('touchcancel', function(){ amorce = null; }, { passive: true });
      zoneT.addEventListener('click', function(e){
        if (Date.now() - dernierDoigt < 1000) { e.stopPropagation(); return; }
        var s = window.getSelection();
        if (s && !s.isCollapsed && !(e.target.closest && e.target.closest('.lv-frag'))) return;
        if (agitSur(e.target)) e.stopPropagation();
      });
      if (vCible) {
        var fin = Math.max(vFin || vCible, vCible);
        if (!muette) for (var vv = vCible; vv <= fin; vv++) {
          var ev = document.getElementById('va-' + vv);
          if (ev) ev.classList.add('cible');
        }
        var el = document.getElementById('va-' + vCible);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }).catch(function(e){
      if (jeton !== JETON) return;
      /* la Séraphin peut manquer du dossier publié : le livre n'est jamais
         arrivé, et plutôt qu'une page d'erreur on ramène le lecteur à la
         Chérubin, qui, elle, est toujours là */
      if (TRAD !== 'cherubin' && !CACHES[TRAD][slug]) { choisitTraduction('cherubin'); return; }
      /* une erreur de rendu (et non de r\u00e9seau) ne doit pas rester muette */
      if (e && e.name === 'TypeError') console.warn('lecture', e);
      vue.innerHTML = '<div class="chargement">Le texte n\u2019a pas pu \u00eatre charg\u00e9.<br>'
        + '<span class="reessayer" id="reessai-ch" role="button" tabindex="0">R\u00e9essayer</span></div>';
      var b = document.getElementById('reessai-ch');
      if (b) b.addEventListener('click', function(){ vueLecture(slug, n, vCible); });
    });
  }

