  /* ── UNE PORTION SURLIGNÉE SUIT SES MOTS ──
     Une portion est gardée par ses positions dans le texte, et la Chérubin et
     la Séraphin n'ont pas le même texte. On la recale donc sur les mots qu'elle
     porte ; introuvables dans le texte affiché, elle appartient à l'autre
     traduction : on ne la dessine pas, et on la garde intacte pour elle. */
  function recaleFrags(frags, text){
    var ok = [], autres = [];
    (frags || []).forEach(function(f){
      if (!f.t || text.slice(f.a, f.b) === f.t) { ok.push(f); return; }
      var p = text.indexOf(f.t);
      if (p >= 0) ok.push({ a: p, b: p + f.t.length, hex: f.hex, t: f.t });
      else autres.push(f);
    });
    return { ok: ok, autres: autres };
  }
  function poseFrag(key, a, b, hex, text){
    /* retirer une portion précise, désignée par ses propres bornes */
    if (!hex && (SURLF[key] || []).some(function(f){ return f.a === a && f.b === b; })) {
      var reste0 = SURLF[key].filter(function(f){ return !(f.a === a && f.b === b); });
      if (reste0.length) SURLF[key] = reste0; else delete SURLF[key];
      return;
    }
    var rc = recaleFrags(SURLF[key], text);
    var len = text.length, arr = new Array(len), i;
    rc.ok.forEach(function(f){ for (i = f.a; i < Math.min(f.b, len); i++) arr[i] = f.hex; });
    for (i = Math.max(0, a); i < Math.min(b, len); i++) arr[i] = hex || null;
    var out = []; i = 0;
    while (i < len) {
      if (arr[i]) { var j = i; while (j < len && arr[j] === arr[i]) j++; out.push({ a: i, b: j, hex: arr[i], t: text.slice(i, j) }); i = j; }
      else i++;
    }
    out = out.concat(rc.autres);
    if (out.length) SURLF[key] = out; else delete SURLF[key];
  }
  function vOffset(sp, node, off){
    var sup = sp.querySelector('.vn');
    var rr = document.createRange();
    try { if (sup) rr.setStartAfter(sup); else rr.setStart(sp, 0); rr.setEnd(node, off); }
    catch(e){ return 0; }
    return rr.toString().length;
  }
  function clearNativeSel(){ var s = window.getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); }
  function fermeFragPop(){ var p = document.getElementById('lv-frag-pop'); if (!p) return; p.classList.remove('ouvert'); p.setAttribute('aria-hidden', 'true'); pendingFrag = null; }
  /* la portion choisie touche-t-elle une portion déjà surlignée ? « Retirer »
     ne paraît qu'à cette condition */
  function fragDejaSurligne(){
    var vm = verseTextMap();
    return (pendingFrag || []).some(function(pf){
      var txt = (vm && vm[pf.v] != null) ? vm[pf.v] : '';
      return recaleFrags(SURLF[pf.key], txt).ok.some(function(f){ return f.a < pf.b && f.b > pf.a; });
    });
  }
  function ouvreFragPop(rect){
    var pop = document.getElementById('lv-frag-pop');
    document.getElementById('lvp-oter').style.display = fragDejaSurligne() ? '' : 'none';
    pop.classList.add('ouvert'); pop.setAttribute('aria-hidden', 'false');
    var rc = rect.getBoundingClientRect ? rect.getBoundingClientRect() : rect;
    var Z = zp(), pw = pop.offsetWidth * Z, ph = pop.offsetHeight * Z;
    var cw = document.documentElement.clientWidth;
    var left = window.scrollX + rc.left + rc.width / 2 - pw / 2;
    left = Math.max(8 * Z, Math.min(left, window.scrollX + cw - pw - 8 * Z));
    var top = (rc.top - ph - 10 * Z < 0) ? (window.scrollY + rc.bottom + 10 * Z) : (window.scrollY + rc.top - ph - 10 * Z);
    pop.style.left = (left / Z) + 'px'; pop.style.top = (top / Z) + 'px';
  }
  function capterSelection(){
    var ctx = ctxCourant(); if (!ctx) { fermeFragPop(); return; }
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { fermeFragPop(); return; }
    var r = sel.getRangeAt(0);
    var cont = document.querySelector('.ch-texte');
    if (!cont || !cont.contains(r.commonAncestorContainer)) { fermeFragPop(); return; }
    var vm = verseTextMap(); if (!vm) { fermeFragPop(); return; }
    var frags = [];
    document.querySelectorAll('.ch-texte .vst').forEach(function(sp){
      if (!r.intersectsNode(sp)) return;
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var txt = vm[v]; if (txt == null) return;
      var len = txt.length, a = 0, b = len;
      if (sp.contains(r.startContainer)) a = vOffset(sp, r.startContainer, r.startOffset);
      if (sp.contains(r.endContainer)) b = vOffset(sp, r.endContainer, r.endOffset);
      a = Math.max(0, Math.min(a, len)); b = Math.max(0, Math.min(b, len));
      if (b > a) frags.push({ key: cleV(ctx.slug, ctx.ch, v), slug: ctx.slug, ch: ctx.ch, v: v, a: a, b: b, t: txt.slice(a, b) });
    });
    if (!frags.length) { fermeFragPop(); return; }
    pendingFrag = frags;
    ouvreFragPop(r);
  }
  function appliqueFrag(hex){
    if (!pendingFrag || !pendingFrag.length) { fermeFragPop(); return; }
    var vm = verseTextMap();
    pendingFrag.forEach(function(pf){
      var txt = (vm && vm[pf.v] != null) ? vm[pf.v] : (pf.t || '');
      poseFrag(pf.key, pf.a, pf.b, hex, txt);
    });
    sauveSurlF(); clearNativeSel(); fermeFragPop(); marqueSurlF();
    if (location.hash === '#notes') vueNotes();
  }
  document.addEventListener('mouseup', function(e){
    /* un clic sur une portion déjà surlignée rouvre son menu par le clic
       lui-même ; le relâchement de la souris ne doit pas le refermer aussitôt */
    if (e.target.closest && e.target.closest('#lv-frag-pop')) return;
    var surFrag = !!(e.target.closest && e.target.closest('.lv-frag'));
    setTimeout(function(){
      var s = window.getSelection();
      if (surFrag && (!s || s.isCollapsed)) return;
      capterSelection();
    }, 0);
  });
  document.addEventListener('touchend', function(e){
    if (e.target.closest && e.target.closest('#lv-frag-pop')) return;
    setTimeout(capterSelection, 10);
  });
  document.addEventListener('mousedown', function(e){
    if (!(e.target.closest && e.target.closest('#lv-frag-pop'))) fermeFragPop();
  });
  document.getElementById('lv-frag-pop').addEventListener('click', function(e){
    var pa = e.target.closest ? e.target.closest('.lvp-past') : null;
    if (pa) { appliqueFrag(pa.getAttribute('data-suc')); return; }
    if (e.target.closest && e.target.closest('#lvp-oter')) { appliqueFrag(null); return; }
    if (e.target.closest && e.target.closest('#lvp-ia')) { demandeIA(); return; }
    var cp = e.target.closest ? e.target.closest('#lvp-copie') : null;
    if (cp) { copieFrag(cp); return; }
  });
  /* ── DEMANDER À L'IA ──
     Le texte sélectionné part au panneau de question (commun/question.js)
     avec sa référence, sa traduction et le chapitre entier pour contexte. */
  /* copier le texte sélectionné : l'icône passe un instant à la coche,
     puis le menu se referme */
  function copieFrag(el){
    if (!pendingFrag || !pendingFrag.length || !window.LVQuestion) return;
    window.LVQuestion.copie(pendingFrag.map(function(x){ return x.t; }).join(' ').replace(/\s+/g, ' ').trim());
    el.innerHTML = window.LVQuestion.icones.fait;
    setTimeout(function(){ el.innerHTML = window.LVQuestion.icones.copie; clearNativeSel(); fermeFragPop(); }, 900);
  }
  function demandeIA(){
    if (!pendingFrag || !pendingFrag.length || !window.LVQuestion) { fermeFragPop(); return; }
    var f = pendingFrag, vm = verseTextMap() || {};
    var vs = f.map(function(x){ return x.v; });
    var ctx = Object.keys(vm).map(function(v){ return v + ' ' + vm[v]; }).join(' ');
    window.LVQuestion.ouvre({
      texte: f.map(function(x){ return x.t; }).join(' ').replace(/\s+/g, ' ').trim(),
      bible: { slug: f[0].slug, ch: f[0].ch, v1: Math.min.apply(null, vs), v2: Math.max.apply(null, vs) },
      traduction: TRADS[TRAD].nom,
      /* tout le chapitre, même long (le Psaume 119 compris) : l'IA lit le
         passage dans son contexte */
      contexte: ctx,
      espece: 'la Bible'
    });
    clearNativeSel(); fermeFragPop();
  }
  /* « change » : avec « input », la première nuance traversée serait appliquée
     et refermerait le menu, les suivantes seraient perdues */
  document.getElementById('lvp-cercle').addEventListener('change', function(){ appliqueFrag(this.value); });

  /* ── Surlignages dans « Mes notes » ── */
  var LVF_TXT = { surl: 'Surlignages', oter: 'Retirer' };
  /* la palette du plateau de sélection, dans son ordre, avec son nom en clair */
  var LVF_COUL = [['#ffe600','Jaune'],['#ffb700','Ambre'],['#ff7a00','Orange'],['#ff2b2b','Rouge'],
    ['#ff4da6','Rose'],['#b04dff','Violet'],['#2979ff','Bleu'],['#00cfff','Cyan'],
    ['#00ffb3','Turquoise'],['#35ff6a','Vert'],['#b8ff00','Anis']];
  var SURL_MAX = 5;   // au-delà, le groupe se replie
  /* ancienne palette : ces surlignages existent encore chez ceux qui les ont
     posés avant, ils gardent un nom et se rangent après les onze couleurs */
  var LVF_COUL_ANC = [['#e6d0a0', 'Cr\u00e8me'], ['#c96a6a', 'Brique'], ['#6a8fb4', 'Ardoise'],
    ['#7ba07b', 'Sauge'], ['#a98ccd', 'Lavande'], ['#d9a05f', 'Miel']];
  function couleurRang(hex){
    for (var i = 0; i < LVF_COUL.length; i++) if (LVF_COUL[i][0] === hex) return i;
    for (var j = 0; j < LVF_COUL_ANC.length; j++) if (LVF_COUL_ANC[j][0] === hex) return 50 + j;
    return 99;
  }
  function couleurNom(hex){
    for (var i = 0; i < LVF_COUL.length; i++) if (LVF_COUL[i][0] === hex) return LVF_COUL[i][1];
    for (var j = 0; j < LVF_COUL_ANC.length; j++) if (LVF_COUL_ANC[j][0] === hex) return LVF_COUL_ANC[j][1];
    /* une couleur choisie hors de la palette s'appelle simplement « Couleur
       libre » : son code ne dit rien au lecteur, la pastille montre la
       teinte (Emmanuel) */
    return 'Couleur libre';
  }
  /* la couleur du groupe passe au CSS (trait à gauche, filet, halo) : la
     pastille n'est pas seule à la porter */
  function surlVars(hex){
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return '';
    return '--sc:' + hex + ';--sc-f:' + surlRgba(hex, .3);
  }
  function marqueNote(texte, hex){
    return '<span class="surl-mark" style="' + fragStyle(hex) + '">' + esc(texte) + '</span>';
  }
  /* Le corps d'une carte : le verset entier, avec le voile sur ce qui a été
     surligné. Pour une portion, on la replace dans son verset ; si le texte du
     verset a changé depuis (autre édition), on la retrouve par son contenu, et
     à défaut on ne montre que la portion. */
  function corpsCarteSurl(it){
    if (!it.frag) return marqueNote(it.text || '', it.hex);
    var full = it.full || '', t = it.text || '';
    if (full && t && it.a >= 0 && it.b <= full.length && full.slice(it.a, it.b) === t) {
      return esc(full.slice(0, it.a)) + marqueNote(t, it.hex) + esc(full.slice(it.b));
    }
    var p = (full && t) ? full.indexOf(t) : -1;
    if (p >= 0) return esc(full.slice(0, p)) + marqueNote(t, it.hex) + esc(full.slice(p + t.length));
    return marqueNote(t, it.hex);
  }
  function carteSurl(it){
    var ref = libelle({ slug: it.slug, ch: it.ch, v1: it.v, v2: it.v });
    var off = it.slug + '|' + it.ch + '|' + it.v + (it.frag ? ('|' + it.a + '|' + it.b) : '');
    var corps = corpsCarteSurl(it);
    return '<div class="surl-item">'
      + '<div class="surl-tete"><span class="surl-pastille" style="background:' + hexSur(it.hex) + '"></span>'
      + '<span class="surl-ref" data-snav="' + it.slug + '/' + it.ch + '/' + it.v + '"' + (it.frag ? ' data-sfrag="' + off + '"' : '') + '>' + esc(ref) + '</span>'
      + '<span class="surl-oter" data-soff="' + off + '" role="button" tabindex="0" aria-label="' + LVF_TXT.oter + '" title="' + LVF_TXT.oter + '">\u2715</span></div>'
      + '<div class="surl-txt">' + corps + '</div></div>';
  }
  /* ── ALLER AU VERSET D'UN SURLIGNAGE ──
     Le verset s'ouvre sans la marque du verset visé (Emmanuel : « vu que
     c'est déjà surligné, ça doit juste aller sur le verset ») : cibleMuette
     porte l'adresse à ouvrir ainsi, vueLecture la consomme.
     Les surlignages listés sont ceux de la traduction choisie : le verset
     s'ouvre dans cette même traduction. */
  var cibleMuette = null;
  function texteVersetDe(d, ch, v){
    var t = '';
    if (!d) return t;
    for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === ch) {
      d.chapitres[i].versets.forEach(function(x){ if (x.v === v) t = x.t; });
      break;
    }
    return t;
  }
  function livreDataTrad(slug, k){
    var c = CACHES[k];
    if (c[slug]) return Promise.resolve(c[slug]);
    return charge(TRADS[k].dossier + '/' + slug + '.json').then(function(d){ c[slug] = d; return d; }).catch(function(){ return null; });
  }
  function allerSurlignage(el){
    var cible = '#' + el.getAttribute('data-snav');
    cibleMuette = cible;
    if (location.hash === cible) route(); else poseHash(cible);
  }
  function basculeSurlGroupe(el){
    var g = el.closest('.surl-groupe'); if (!g) return;
    var reste = g.querySelector('.surl-reste'); if (!reste) return;
    if (reste.hasAttribute('hidden')) { reste.removeAttribute('hidden'); el.textContent = el.getAttribute('data-less'); }
    else { reste.setAttribute('hidden', ''); el.textContent = el.getAttribute('data-more'); }
  }
  /* Compte synchrone des surlignages : remplirSurlignages() est asynchrone. */
  function compteSurl(){
    var n = 0;
    Object.keys(SURLF).forEach(function(k){
      var p = lisCleV(k);
      if (p.t !== TRAD || ORDRE[p.slug] === undefined) return;
      n += (SURLF[k] || []).length;
    });
    Object.keys(SURL).forEach(function(k){
      var p = lisCleV(k);
      if (p.t !== TRAD || ORDRE[p.slug] === undefined) return;
      if (surlCouleur(SURL[k])) n++;
    });
    return n;
  }
  function remplirSurlignages(filtre){
    var zone = document.getElementById('surl-zone');
    if (!zone) return;
    var f = norm(filtre || '');
    var items = [];
    Object.keys(SURLF).forEach(function(k){
      var p = lisCleV(k); if (p.t !== TRAD) return;
      var slug = p.slug, ch = p.ch, v = p.v;
      (SURLF[k] || []).forEach(function(fr){
        items.push({ slug: slug, ch: ch, v: v, hex: fr.hex, text: fr.t, frag: true, a: fr.a, b: fr.b });
      });
    });
    Object.keys(SURL).forEach(function(k){
      var c = surlCouleur(SURL[k]); if (!c) return;
      var p = lisCleV(k); if (p.t !== TRAD) return;
      items.push({ slug: p.slug, ch: p.ch, v: p.v, hex: c, text: null, frag: false });
    });
    /* données anciennes : un slug qui n'existe plus (ou une clé corrompue)
       ne doit pas faire disparaître les surlignages valides */
    items = items.filter(function(it){ return ORDRE[it.slug] !== undefined && it.ch > 0 && it.v > 0; });
    /* l'onglet s'ouvre même sans surlignage : il dit alors comment en poser */
    if (!items.length) {
      zone.innerHTML = '<div class="notes-vide"><div class="notes-vide-t">Aucun surlignage</div>'
        + '<div class="notes-vide-p">Ouvrez un chapitre, s\u00e9lectionnez un verset, puis choisissez une couleur. Vos surlignages se rassemblent ici.</div></div>';
      return;
    }
    items.sort(function(a, b){ return (ORDRE[a.slug] - ORDRE[b.slug]) || (a.ch - b.ch) || (a.v - b.v) || ((a.a || 0) - (b.a || 0)); });
    /* le texte du verset sert aux deux : il est le corps d'un surlignage
       entier, et l'écrin d'une portion surlignée à la souris */
    var besoins = {}; items.forEach(function(it){ besoins[it.slug] = 1; });
    Promise.all(Object.keys(besoins).map(livreDataSur)).then(function(){
      items.forEach(function(it){
        var d = CACHE[it.slug];
        var vt = '';
        if (d) {
          var ch = null;
          for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === it.ch) { ch = d.chapitres[i]; break; }
          if (ch) ch.versets.forEach(function(v){ if (v.v === it.v) vt = v.t; });
        }
        if (it.frag) it.full = vt; else it.text = vt;
      });
      var vis = items.filter(function(it){
        if (!f) return true;
        return norm(it.full || it.text || '').indexOf(f) >= 0 || norm(it.text || '').indexOf(f) >= 0
            || norm(libelle({ slug: it.slug, ch: it.ch, v1: it.v, v2: it.v })).indexOf(f) >= 0;
      });
      if (!vis.length) { zone.innerHTML = ''; return; }
      /* rangement par couleur : ordre de la palette, couleurs libres à la fin */
      var groupes = [], parHex = {};
      vis.forEach(function(it){
        var hx = String(it.hex || '').toLowerCase();
        it.hex = hx;
        if (!parHex[hx]) { parHex[hx] = { hex: hx, items: [] }; groupes.push(parHex[hx]); }
        parHex[hx].items.push(it);
      });
      groupes.sort(function(a, b){
        return (couleurRang(a.hex) - couleurRang(b.hex)) || (a.hex < b.hex ? -1 : a.hex > b.hex ? 1 : 0);
      });
      var h = '<div class="notes-cat"><span class="notes-cat-nom">' + LVF_TXT.surl + '</span>'
            + '<span class="notes-cat-n">' + vis.length + '</span></div>';
      groupes.forEach(function(g){
        /* pendant une recherche, tout reste visible : on cherche justement à voir */
        var coupe = (!f && g.items.length > SURL_MAX) ? SURL_MAX : g.items.length;
        var plus = 'Voir tout (' + g.items.length + ')';
        h += '<div class="surl-groupe" style="' + surlVars(g.hex) + '">'
           + '<div class="surl-scat"><span class="surl-pastille" style="background:' + hexSur(g.hex) + '"></span>'
           + '<span class="surl-scat-nom">' + esc(couleurNom(g.hex)) + '</span>'
           + '<span class="surl-scat-n">' + g.items.length + '</span>'
           + (coupe < g.items.length ? '<span class="surl-plus" role="button" tabindex="0" data-more="' + plus + '" data-less="Voir moins">' + plus + '</span>' : '')
           + '</div>'
           + g.items.slice(0, coupe).map(carteSurl).join('')
           + (coupe < g.items.length ? '<div class="surl-reste" hidden>' + g.items.slice(coupe).map(carteSurl).join('') + '</div>' : '')
           + '</div>';
      });
      zone.innerHTML = h;
    });
  }
  /* Confirmation maison : confirm() natif est bloqué ou ignoré sur mobile. */
  var confSuite = null;
  function ouvreConf(o){
    document.getElementById('conf-titre').textContent = o.titre || 'Confirmer';
    document.getElementById('conf-txt').textContent = o.texte || '';
    document.getElementById('conf-ok').textContent = o.bouton || 'Confirmer';
    confSuite = o.suite || null;
    document.getElementById('conf-voile').classList.add('ouvert');
  }
  function fermeConf(){ document.getElementById('conf-voile').classList.remove('ouvert'); confSuite = null; }
  actifId('conf-ok', function(){ var f = confSuite; fermeConf(); if (f) f(); });
  actifId('conf-ann', fermeConf);
  document.getElementById('conf-voile').addEventListener('click', function(e){ if (e.target === this) fermeConf(); });

  actifId('nb-retour', fermeNote);
