  /* ── LA BULLE DES ⋯ DE LA NOTE OUVERTE ──
     Les ⋯ de la note ouvrent une petite bulle accrochée sous eux, comme le
     menu de la traduction (Emmanuel : « garder un truc de ce genre-là ») :
     en haut les catégories, celle de la note cochée ; sous un filet crème,
     sans espace (Emmanuel), les boutons : « + Nouvelle catégorie », puis la
     copie du texte et la suppression, une
     fois la note enregistrée. Choisir une catégorie range aussitôt la note.
     La bulle est sur le noir de la page, sans fond plein (Emmanuel). */
  var nbBulle = document.createElement('div');
  nbBulle.className = 'trad-menu nb-bulle'; nbBulle.setAttribute('role', 'menu');
  document.body.appendChild(nbBulle);
  function bulleOption(attr, v, nom, on){
    return '<span class="tm-o' + (on ? ' on' : '') + '" ' + attr + '="' + esc(v) + '" role="' + (on === undefined ? 'menuitem' : 'menuitemradio') + '"'
      + (on === undefined ? '' : ' aria-checked="' + on + '"') + ' tabindex="0"><span>' + esc(nom) + '</span>'
      + (on === undefined ? '' : '<i class="coche-trait" aria-hidden="true"></i>') + '</span>';
  }
  function ouvreBulleNote(){
    if (!noteEnCours) return;
    var act = noteEnCours.c || '', h = '<div class="nb-cats-boite"><span class="nb-fl nb-fl-h" data-bfl="-1" aria-hidden="true">' + IC_FL_H + '</span><div class="nb-cats">' + bulleOption('data-bc', '', 'Non class\u00e9e', act === '');
    CATS.filter(function(c){ return !c.parent; }).forEach(function(c){
      h += bulleOption('data-bc', c.id, c.nom, act === c.id);
      CATS.filter(function(x){ return x.parent === c.id; }).forEach(function(x){ h += bulleOption('data-bc', x.id, c.nom + ' \u203a ' + x.nom, act === x.id); });
    });
    h += '</div><span class="nb-fl nb-fl-b" data-bfl="1" aria-hidden="true">' + IC_FL_B + '</span></div>' + bulleOption('data-bnouv', '1', '+ Nouvelle cat\u00e9gorie').replace('class="tm-o"', 'class="tm-o tm-act1"');
    if (noteEnCours.id) h += bulleOption('data-bcop', '1', 'Copier le texte') + bulleOption('data-bsup', '1', 'Supprimer');
    nbBulle.innerHTML = h;
    nbBulle.classList.add('ouvert');
    var b = document.getElementById('nb-menu'); b.setAttribute('aria-expanded', 'true');
    var Z = zp(), r = b.getBoundingClientRect(), w = nbBulle.offsetWidth * Z;
    var gauche = Math.max(10 * Z, Math.min(r.right - w, window.innerWidth - w - 10 * Z));
    nbBulle.style.left = Math.round(gauche / Z) + 'px';
    nbBulle.style.top = Math.round((r.bottom + 10 * Z) / Z) + 'px';
    nbBulle.style.setProperty('--pointe', Math.round((r.left + r.width / 2 - gauche) / Z - 5) + 'px');
    /* beaucoup de catégories : la liste des catégories défile seule dans la
       bulle, « + Nouvelle catégorie » et les actions restent visibles, et la
       bulle ne dépasse jamais le bas de l'écran ; la catégorie de la note
       est amenée en vue */
    var liste = nbBulle.querySelector('.nb-cats'), reste = nbBulle.offsetHeight - liste.offsetHeight;
    var place = (window.innerHeight - r.bottom) / Z - 26 - reste;
    liste.style.maxHeight = Math.max(120, Math.min(place, 330)) + 'px';
    var coche = liste.querySelector('.tm-o.on');
    if (coche && coche.offsetTop + coche.offsetHeight > liste.clientHeight) liste.scrollTop = coche.offsetTop - liste.clientHeight / 2 + coche.offsetHeight / 2;
    liste.addEventListener('scroll', function(){ marqueDefile(liste); }, { passive: true });
    marqueDefile(liste);
  }
  /* ce qui reste à voir dans la liste des catégories se signale : le bord
     concerné s'estompe et porte un petit chevron (Emmanuel : « comment on
     voit que c'est défilable ? ») */
  var IC_FL_H = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
  var IC_FL_B = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function marqueDefile(l){
    var boite = l.parentNode;
    boite.classList.toggle('plus-haut', l.scrollTop > 2);
    boite.classList.toggle('plus-bas', l.scrollTop + l.clientHeight < l.scrollHeight - 2);
  }
  /* Les flèches avancent d'une page exactement (Emmanuel) : vers le bas, la
     dernière catégorie visible, même en partie, devient la première ; vers
     le haut, la première visible devient la dernière ; au bout de la liste,
     on s'arrête simplement au bord. La liste se fait aussi défiler à la
     main, au doigt ou à la molette. */
  function defileCats(sens){
    var l = nbBulle.querySelector('.nb-cats'); if (!l) return;
    var os = l.querySelectorAll('.tm-o'), haut = l.scrollTop, bas = haut + l.clientHeight, cible = null, i;
    if (sens > 0) {
      for (i = 0; i < os.length; i++) if (os[i].offsetTop < bas - 1 && os[i].offsetTop + os[i].offsetHeight > bas - 1) { cible = os[i].offsetTop; break; }
      if (cible === null || cible <= haut) cible = haut + l.clientHeight;
    } else {
      for (i = 0; i < os.length; i++) if (os[i].offsetTop <= haut + 1 && os[i].offsetTop + os[i].offsetHeight > haut + 1) { cible = os[i].offsetTop + os[i].offsetHeight - l.clientHeight; break; }
      if (cible === null || cible >= haut) cible = haut - l.clientHeight;
    }
    l.scrollTo({ top: Math.max(0, Math.min(cible, l.scrollHeight - l.clientHeight)), behavior: 'smooth' });
  }
  function fermeBulleNote(){
    if (!nbBulle.classList.contains('ouvert')) return false;
    nbBulle.classList.remove('ouvert'); nbBulle.innerHTML = '';
    document.getElementById('nb-menu').setAttribute('aria-expanded', 'false');
    return true;
  }
  function supprimeNoteOuverte(){
    if (!noteEnCours || !noteEnCours.id) return;
    var mort = noteEnCours.id;
    ouvreConf({ titre: 'Supprimer la note', texte: 'Cette note sera retir\u00e9e de tous vos appareils.', bouton: 'Supprimer', suite: function(){
      cloudDel(mort);
      NOTES = NOTES.filter(function(n){ return n.id !== mort; });
      sauveNotes(); marqueNotes();
      clearTimeout(nbMinuterie); noteEnCours = null;
      document.getElementById('note-voile').classList.remove('ouvert');
      if (location.hash === '#notes') vueNotes(filtreNotes);
    } });
  }
  actifId('nb-menu', function(e){
    if (e && e.stopPropagation) e.stopPropagation();
    if (!fermeBulleNote()) ouvreBulleNote();
  });
  nbBulle.addEventListener('click', function(e){
    var fl = e.target.closest('[data-bfl]');
    if (fl) { e.stopPropagation(); defileCats(+fl.getAttribute('data-bfl')); return; }
    var o = e.target.closest('.tm-o'); if (!o) return;
    e.stopPropagation();
    if (o.hasAttribute('data-bc')) {
      if (noteEnCours) { noteEnCours.c = o.getAttribute('data-bc'); noteEnCours.aSauver = true; enregistreNote(); }
      fermeBulleNote(); return;
    }
    if (o.hasAttribute('data-bnouv')) { fermeBulleNote(); ouvreCat({ mode: 'new', depuisNote: true }); return; }
    if (o.hasAttribute('data-bsup')) { fermeBulleNote(); supprimeNoteOuverte(); return; }
    if (o.hasAttribute('data-bcop')) {
      var txt = document.getElementById('nb-zone').value, lab = o.querySelector('span');
      var fini = function(){ lab.textContent = 'Copi\u00e9 \u2713'; setTimeout(fermeBulleNote, 1100); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(fini).catch(function(){});
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(_){} ta.remove(); fini(); }
    }
  });
  nbBulle.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { var o = e.target.closest('.tm-o'); if (o) { e.preventDefault(); o.click(); } } });
  document.addEventListener('click', function(e){ if (nbBulle.classList.contains('ouvert') && !nbBulle.contains(e.target) && !e.target.closest('#nb-menu')) fermeBulleNote(); });
  /* Échap referme d'abord la bulle, sans quitter la note */
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && fermeBulleNote()) { e.stopPropagation(); document.getElementById('nb-menu').focus(); } }, true);
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    /* la confirmation, si elle est ouverte, se ferme seule : sinon Échap
       refermerait aussi la question que l'on vient de poser */
    if (document.getElementById('conf-voile').classList.contains('ouvert')) { fermeConf(); return; }
    if (fermePalette()) return;
    if (fermeNoteDoc()) return;
    fermeNote(); fermeCat(); fermeAuth(); fermeOv('brech-voile'); fermeFragPop(); fermeMenu();
    document.getElementById('bacct-voile').classList.remove('ouvert');
  });
  /* ── UN PASSAGE DEMANDÉ D'AILLEURS PASSE DEVANT ──
     Quand une autre page ouvre un passage dans le tiroir de la Bible (une
     lecture du jour sur l'accueil), ce qui
     était resté ouvert dans la Bible (recherche, compte, menus, IA) se
     referme, sinon le passage s'afficherait derrière (Emmanuel : « si j'ai
     déjà des choses qui se passent sur la page de la Bible, ça ne l'ouvre
     pas »). Une note ouverte s'enregistre en se fermant, comme avec Échap ;
     une confirmation en attente reste ouverte. */
  window.lvFermeFenetres = function(){
    if (document.getElementById('conf-voile').classList.contains('ouvert')) return;
    fermePalette(); fermeNoteDoc(); fermeNote(); fermeCat(); fermeAuth(); fermeOv('brech-voile'); fermeFragPop(); fermeMenu();
    document.getElementById('bacct-voile').classList.remove('ouvert');
    if (typeof qaFerme === 'function' && document.documentElement.classList.contains('qa-ouvert')) qaFerme();
  };
  /* ───────── Mes notes : un seul gestionnaire, posé une fois ─────────
     Tout passe par un gestionnaire unique sur « vue », qui survit à tous les
     rendus et répond de façon fiable au doigt ; des écouteurs posés élément par
     élément mourraient à chaque rendu. */
  var filtreNotes = '';
  /* le texte d'un filtre qui vise UN verset (« Jean 3:1 », venu du filet du
     verset) : tant que le champ le porte tel quel, la liste ne garde que les
     notes de ce verset ; dès qu'on tape autre chose, c'est une recherche de texte */
  var filtreVerset = '';
  var filtreCat = '';
  /* classement des notes : « cat » (les catégories) ou « livre » (l'ordre de
     la Bible). Le choix est retenu sur l'appareil. */
  var triNotes = 'cat';
  try { if (localStorage.getItem('lv_bible_notes_tri') === 'livre') triNotes = 'livre'; } catch(e){}
  function supprimeCat(id){
    var c = catParId(id); if (!c) return;
    ouvreConf({
      titre: 'Supprimer la catégorie',
      texte: '« ' + c.nom + ' » et ses sections seront supprimées. Les notes qu’elles contiennent redeviennent non classées.',
      bouton: 'Supprimer',
      suite: function(){
        var mortes = {}; mortes[id] = 1;
        CATS.filter(function(x){ return x.parent === id; }).forEach(function(x){ mortes[x.id] = 1; });
        CATS = CATS.filter(function(x){ return !mortes[x.id]; });
        var quand = new Date().toISOString();
        NOTES.forEach(function(n){ if (n.c && mortes[n.c]) { n.c = ''; n.m = quand; cloudSet(n); } });
        sauveCats(); sauveNotes(); vueNotes(filtreNotes);
      }
    });
  }
  function oteSurlignage(code){
    var parts = String(code || '').split('|');
    var slug = parts[0], ch = parseInt(parts[1], 10), v = parseInt(parts[2], 10);
    var key = cleV(slug, ch, v);
    if (parts.length >= 5) {
      var d = CACHE[slug], cho = null;
      if (d) for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === ch) { cho = d.chapitres[i]; break; }
      var vt = ''; if (cho) cho.versets.forEach(function(x){ if (x.v === v) vt = x.t; });
      var fa = parseInt(parts[3], 10), fb = parseInt(parts[4], 10);
      if (vt) poseFrag(key, fa, fb, null, vt);
      else {
        /* texte du livre pas encore chargé : on retire cette seule portion,
           sans toucher aux autres portions du même verset */
        var reste = (SURLF[key] || []).filter(function(f){ return !(f.a === fa && f.b === fb); });
        if (reste.length) SURLF[key] = reste; else delete SURLF[key];
      }
      sauveSurlF(); marqueSurlF();
    } else {
      delete SURL[key]; sauveSurl(); marqueSurl();
    }
    remplirSurlignages(filtreNotes);
  }
  /* ── Le menu des ⋯ de « Mes notes » ──
     Une feuille, comme sur les autres pages : le nom de l'objet en tête,
     une croix pour refermer, une rangée par action avec son pictogramme
     dans un petit cadre à coin coupé ; « Supprimer » en bas, sous un filet,
     en blanc comme les autres. Sur téléphone, elle monte du bas de
     l'écran. Son apparence vient de l'habillage commun. */
  var FX = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var FIC = {
    renom: '<path d="M4.5 7V5.5h10V7M9.5 5.5v13M7.5 18.5h4"/><path d="M15 12.5h5M17.5 12.5v6"/>',
    sous: '<path d="M3.5 7.2c0-.9.7-1.7 1.7-1.7h4.1l1.9 2.1h7.6c.9 0 1.7.8 1.7 1.7v8.5c0 .9-.8 1.7-1.7 1.7H5.2c-1 0-1.7-.8-1.7-1.7z"/><path d="M12 10.5v6M9 13.5h6"/>',
    jeter: '<path d="M4.5 7h15M9.5 7V5.2c0-.4.3-.7.7-.7h3.6c.4 0 .7.3.7.7V7M6.5 7l.9 11.6c.1.8.7 1.4 1.5 1.4h6.2c.8 0 1.4-.6 1.5-1.4L17.5 7M10.2 10.5v6M13.8 10.5v6"/>'
  };
  var feuille = document.createElement('div');
  feuille.className = 'overlay feuille'; feuille.id = 'm-choix';
  feuille.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="choix-titre">'
    + '<button type="button" class="feuille-x" id="choix-x" aria-label="Fermer">' + FX + '</button>'
    + '<div class="modal-titre" id="choix-titre"></div><div id="choix-liste"></div></div>';
  document.body.appendChild(feuille);
  var feuilleListe = feuille.querySelector('#choix-liste');
  var feuilleDe = null;
  function fermeFeuille(){
    if (!feuille.classList.contains('on')) return;
    feuille.classList.remove('on'); feuilleListe.innerHTML = '';
    var el = feuilleDe; feuilleDe = null;
    if (el && el.focus && document.contains(el)) el.focus({ preventScroll: true });
  }
  function rangeeFeuille(attr, id, ic, nom, jette){
    return '<div class="choix' + (jette ? ' del' : '') + '" ' + attr + '="' + esc(id) + '" role="button" tabindex="0">'
      + '<b class="cx-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + FIC[ic] + '</svg></b>'
      + '<span>' + esc(nom) + '</span></div>';
  }
  function ouvreMenu(el){
    var p = String(el.getAttribute('data-menu') || '').split(':');
    var type = p[0], id = p.slice(1).join(':');
    /* seules les catégories et les sections ont leurs ⋯ : une note se
       supprime par sa croix et se modifie en l'ouvrant */
    var c = catParId(id);
    var titre = c ? c.nom : (type === 'cat' ? 'Catégorie' : 'Section');
    var h = rangeeFeuille('data-cren', id, 'renom', 'Renommer')
      + (type === 'cat' ? rangeeFeuille('data-csub', id, 'sous', 'Ajouter une section') : '')
      + rangeeFeuille('data-csup', id, 'jeter', 'Supprimer', true);
    fermeBulle();
    feuilleDe = el;
    feuille.querySelector('#choix-titre').textContent = titre;
    feuilleListe.innerHTML = h;
    feuille.classList.add('on');
    setTimeout(function(){ var r = feuilleListe.querySelector('.choix'); if (r) r.focus({ preventScroll: true }); }, 40);
  }
  feuille.querySelector('#choix-x').addEventListener('click', fermeFeuille);
  feuille.addEventListener('click', function(e){ if (e.target === feuille) fermeFeuille(); });
  feuilleListe.addEventListener('keydown', function(e){
    var r = e.target.closest && e.target.closest('.choix'); if (!r) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      var l = Array.prototype.slice.call(feuilleListe.querySelectorAll('.choix')), k = l.indexOf(r);
      var v = l[(k + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]; if (v) v.focus();
    }
  });
  /* la bulle du ruban (« Mes signets ») reste une petite bulle accrochée */
  var menuFlot = document.createElement('div');
  menuFlot.id = 'menu-flot';
  document.body.appendChild(menuFlot);
  function fermeBulle(){ menuFlot.classList.remove('ouvert', 'mf-signet', 'mf-dessus'); menuFlot.innerHTML = ''; menuFlot._pour = null; }
  function fermeMenu(){ fermeBulle(); fermeFeuille(); }
  /* le menu du ruban : posé sous lui, comme celui des notes sous leur ⋯ */
  function menuSignet(el){
    menuFlot._pour = el;
    menuFlot.innerHTML = '<span class="mf-act" data-sgaller="1" role="button" tabindex="0">Mes signets</span>';
    menuFlot.classList.add('mf-signet'); menuFlot.classList.remove('mf-dessus');
    menuFlot.style.left = '-9999px'; menuFlot.style.top = '0';
    menuFlot.classList.add('ouvert');
    /* accroché au ruban : centré sous lui, sa petite pointe le touche */
    var ico = el.querySelector('svg') || el;
    var Z = zp();
    var r = ico.getBoundingClientRect(), m = menuFlot.getBoundingClientRect(), g = 10 * Z;
    var centre = r.left + r.width / 2;
    var gauche = Math.max(10 * Z, Math.min(centre - m.width / 2, window.innerWidth - m.width - 10 * Z));
    var haut = r.bottom + g;
    if (haut + m.height > window.innerHeight - 10 * Z) { haut = Math.max(10 * Z, r.top - m.height - g); menuFlot.classList.add('mf-dessus'); }
    menuFlot.style.left = Math.round(gauche / Z) + 'px';
    menuFlot.style.top = Math.round(haut / Z) + 'px';
    menuFlot.style.setProperty('--pointe', Math.round((centre - gauche) / Z) + 'px');
  }
  /* un geste hors de la bulle la ferme ; la feuille, elle, se ferme par
     sa croix, Échap ou un toucher sur le voile */
  function horsMenu(t){ return menuFlot.classList.contains('ouvert') && !menuFlot.contains(t); }
  document.addEventListener('touchstart', function(e){ if (horsMenu(e.target)) fermeBulle(); }, true);
  document.addEventListener('mousedown', function(e){ if (horsMenu(e.target)) fermeBulle(); }, true);
  window.addEventListener('scroll', function(){ if (menuFlot.classList.contains('ouvert')) fermeBulle(); }, true);
  window.addEventListener('resize', fermeBulle);
  window.addEventListener('hashchange', function(){ fermeMenu(); fermeNoteDoc(); });

  function supprimeNote(id){
    var n = NOTES.filter(function(x){ return x.id === id; })[0]; if (!n) return;
    ouvreConf({ titre: 'Supprimer la note', texte: 'Cette note sera retirée de tous vos appareils.', bouton: 'Supprimer', suite: function(){
      cloudDel(id);
      NOTES = NOTES.filter(function(x){ return x.id !== id; });
      sauveNotes(); vueNotes(filtreNotes);
    } });
  }

  function agitNotes(cible){
    if (!cible || !cible.closest) return false;
    if (cible.closest('[data-sgaller]')) { fermeMenu(); poseHash('#signets'); return true; }
    if (!cible.closest('[data-menu],[data-nsup]') && cible.closest('[data-ouvre]')) {
      var no = null, idn = cible.closest('[data-ouvre]').getAttribute('data-ouvre');
      NOTES.forEach(function(x){ if (x.id === idn) no = x; });
      if (no) { ouvreNote({ id: no.id, refs: no.refs, t: no.t, ti: no.ti, c: no.c }); return true; }
    }
    if (cible.closest('#notes-rech')) return false;
    var el;
    if ((el = cible.closest('[data-menu]'))) {
      ouvreMenu(el);
      return true;
    }
    if ((el = cible.closest('[data-tri]'))) {
      triNotes = el.getAttribute('data-tri') === 'livre' ? 'livre' : 'cat';
      try { localStorage.setItem('lv_bible_notes_tri', triNotes); } catch(e){}
      vueNotes(filtreNotes);
      return true;
    }
    if ((el = cible.closest('[data-fil]'))) {
      filtreCat = el.getAttribute('data-fil') || '';
      vueNotes(filtreNotes);
      return true;
    }
    if ((el = cible.closest('[data-nsup]'))) { supprimeNote(el.getAttribute('data-nsup')); return true; }
    if (cible.closest('#note-libre')) { ouvreNote({ refs: [], t: '' }); return true; }
    if (cible.closest('#cat-nouvelle')) { ouvreCat({ mode: 'new' }); return true; }
    if (cible.closest('#sync-in')) { demandeConnexion(); return true; }
    if ((el = cible.closest('[data-cren]'))) { ouvreCat({ mode: 'ren', id: el.getAttribute('data-cren') }); return true; }
    if ((el = cible.closest('[data-csub]'))) { ouvreCat({ mode: 'sub', parent: el.getAttribute('data-csub') }); return true; }
    if ((el = cible.closest('[data-csup]'))) { supprimeCat(el.getAttribute('data-csup')); return true; }
    if ((el = cible.closest('.surl-plus'))) { basculeSurlGroupe(el); return true; }
    if ((el = cible.closest('[data-snav]'))) { allerSurlignage(el); return true; }
    if ((el = cible.closest('[data-soff]'))) { oteSurlignage(el.getAttribute('data-soff')); return true; }
    return false;
  }
  var doigtNotes = 0;
  function delegue(hote, apres){
    var amorce = null;
    hote.addEventListener('touchstart', function(e){
      if (!e.touches || e.touches.length !== 1) { amorce = null; return; }
      var p = e.touches[0];
      amorce = { x: p.clientX, y: p.clientY, t: Date.now(), cible: e.target };
    }, { passive: true });
    hote.addEventListener('touchend', function(e){
      var a = amorce; amorce = null; if (!a) return;
      var p = e.changedTouches && e.changedTouches[0];
      var d = p ? (Math.abs(p.clientX - a.x) + Math.abs(p.clientY - a.y)) : 99;
      if (d > 14 || (Date.now() - a.t) > 700) return;
      if (agitNotes(a.cible)) { doigtNotes = Date.now(); e.preventDefault(); e.stopPropagation(); if (apres) apres(a.cible); }
    }, { passive: false });
    hote.addEventListener('touchcancel', function(){ amorce = null; }, { passive: true });
    hote.addEventListener('click', function(e){
      if (Date.now() - doigtNotes < 1000) { e.stopPropagation(); return; }
      if (agitNotes(e.target)) { e.stopPropagation(); if (apres) apres(e.target); }
    });
  }
  /* Une action choisie dans la feuille la ferme. */
  delegue(vue, function(cible){ if (!cible.closest('[data-menu]')) fermeBulle(); });
  delegue(menuFlot, function(){ fermeBulle(); });
  delegue(feuilleListe, function(){ fermeFeuille(); });

  function vueNotes(filtre){
    filtreNotes = filtre || '';
    document.title = 'Mes notes · La Sainte Bible · Lumen Veritatis';
    hero.style.display = 'none';
    /* la vue est reconstruite en entier : si l'on était en train de taper
       dans le champ de recherche, on y remet le curseur ensuite (et
       seulement dans ce cas : un rafraîchissement venu du nuage ne doit pas
       voler le focus) */
    var actif = document.activeElement;
    var rechActive = !!(actif && actif.id === 'notes-rech');
    var caret = rechActive ? actif.selectionStart : 0;
    var f = norm(filtre || '');
    var exact = !!filtre && filtre === filtreVerset;
    var liste = notesTrad().filter(function(n){
      if (!f) return true;
      if (exact) return (n.refs || []).some(function(g){
        for (var v = g.v1; v <= g.v2; v++) if (libelle({ slug: g.slug, ch: g.ch, v1: v, v2: v }) === filtre) return true;
        return false;
      });
      if (norm(n.t).indexOf(f) >= 0 || norm(n.ti || '').indexOf(f) >= 0) return true;
      return (n.refs || []).some(function(g){ return norm(libelle(g)).indexOf(f) >= 0; });
    });
    var nSurl = compteSurl();
    var valides = {};
    CATS.forEach(function(c){ valides[c.id] = 1; });
    var racines = CATS.filter(function(c){ return !c.parent; });
    var libres = liste.filter(function(n){ return !n.c || !valides[n.c]; });
    /* ── À LA MANIÈRE DE MÉMORISER (Emmanuel) ──
       Deux onglets, Notes et Surlignages ; chaque catégorie (ou chaque livre)
       est une section encadrée, son nom en petites capitales et son nombre de
       notes ; chaque note, une rangée : la référence, le début du texte, la
       date, la croix rouge qui la supprime. Toucher la rangée ouvre la note. Il n'y a pas de filtre par
       catégorie : seul l'onglet Surlignages se retient. */
    if (filtreCat !== '__surl__') filtreCat = '';

    function pl(n, un, pls){ return n + ' ' + (n > 1 ? pls : un); }
    function compteCat(c){
      var n = 0;
      liste.forEach(function(x){ if (x.c === c.id) n++; });
      CATS.forEach(function(sc){
        if (sc.parent !== c.id) return;
        liste.forEach(function(x){ if (x.c === sc.id) n++; });
      });
      return n;
    }

    var resume = [];
    var nNotes = notesTrad().length;
    if (nNotes) resume.push(pl(nNotes, 'note', 'notes'));
    if (CATS.length) resume.push(pl(CATS.length, 'cat\u00e9gorie', 'cat\u00e9gories'));
    if (nSurl) resume.push(pl(nSurl, 'surlignage', 'surlignages'));

    var surlOn = filtreCat === '__surl__';
    var h = '<div class="nzm-modes" role="tablist">'
          + '<span class="nzm-mode' + (surlOn ? '' : ' on') + '" data-fil="" role="tab" tabindex="0">Notes</span>'
          + '<span class="nzm-mode' + (surlOn ? ' on' : '') + '" data-fil="__surl__" role="tab" tabindex="0">' + esc(LVF_TXT.surl) + '</span>'
          /* la traduction des passages cités (Emmanuel) : la petite icône au
             bout de la rangée des onglets, le même choix que sur la page de
             lecture */
          + icTrad()
          + '</div>';
    if (!surlOn) {
      h += '<div class="nzm-outils"><textarea class="notes-rech champ-ligne" id="notes-rech" rows="1" placeholder="Rechercher dans les notes…">' + esc(filtre || '') + '</textarea>'
         /* le classement : un seul bouton carré, avec son cadre, sans fenêtre
            (Emmanuel : « un seul bouton, avec le cadre et tout »), une seule icône, celle du
            classement en cours : le dossier pour les catégories, le livre
            fermé pour les livres (pour ne pas reprendre le livre ouvert du
            choix de la traduction) ; un toucher passe à l'autre ; « Livre » range les notes dans l'ordre de la
            Bible, puis par chapitre et par verset */
         + (nNotes ? (function(){
             var parLivre = triNotes === 'livre';
             var ic = parLivre
               ? '<path d="M6.5 4.5h11v15h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M4.5 17.5a2 2 0 0 1 2-2h11"/><path d="M8.5 8h6"/>'
               : '<path d="M3.5 7.2c0-.9.7-1.7 1.7-1.7h4.1l1.9 2.1h7.6c.9 0 1.7.8 1.7 1.7v8.5c0 .9-.8 1.7-1.7 1.7H5.2c-1 0-1.7-.8-1.7-1.7z"/>';
             var aide = parLivre ? 'Classées par livre : toucher pour classer par catégorie' : 'Classées par catégorie : toucher pour classer par livre';
             return '<span class="nz-tri-b" data-tri="' + (parLivre ? 'cat' : 'livre') + '" role="button" tabindex="0" title="' + aide + '" aria-label="' + aide + '">'
               + '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg></span>';
           })() : '')
         + '</div>';
    }

    function finSec(){ return '</div>'; }
    function enTete(nom, n, menu){
      return '<div class="nzm-sec"><div class="notes-cat"><span class="notes-cat-nom">' + esc(nom) + '</span>'
           + '<span class="notes-cat-n">' + n + '</span>'
           + (menu ? '<span class="nt-menu" data-menu="' + menu + '" role="button" tabindex="0" aria-label="Actions de la cat\u00e9gorie">\u22ef</span>' : '')
           + '</div>';
    }
    function rangeeNote(n){
      var date = new Date(n.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
      var refs = (n.refs || []).map(function(g){ return libelle(g); }).join(' \u00b7 ');
      /* une note sans verset n'affiche pas « Sans référence » (Emmanuel :
         « pas besoin ») : son titre prend la place de la référence */
      var tete = refs || n.ti || '';
      /* sans verset ni titre, le texte de la note monte à la place de la
         tête : pas de ligne vide en haut de la rangée */
      return '<div class="note-item nzm-row' + (tete ? '' : ' nzm-sans-tete') + '" data-id="' + n.id + '" data-ouvre="' + n.id + '" role="button" tabindex="0">'
        + (tete ? '<span class="nzm-ref">' + esc(tete) + '</span>' : '')
        + '<span class="nzm-date">' + date + '</span>'
        /* une croix rouge sourde pour supprimer la note, la même que pour un
           signet, qui demande confirmation (Emmanuel : « retire les 3 points,
           remplace par une croix rouge ») ; modifier, c'est ouvrir la note */
        + '<span class="sgm-x nzm-x" data-nsup="' + n.id + '" role="button" tabindex="0" aria-label="Supprimer la note" title="Supprimer la note">\u2715</span>'
        + (n.ti && refs ? '<span class="nzm-ti">' + esc(n.ti) + '</span>' : '') + '<span class="nzm-txt">' + esc(n.t || '') + '</span></div>';
    }

    /* Classement « Livre » : chaque note se range sous chaque livre qu'elle cite, dans
       l'ordre de la Bible ; dans un livre, par chapitre puis par verset. Les
       notes sans référence ferment la liste. */
    function parLivre(){
      var livres = {}, sans = [];
      liste.forEach(function(n){
        var refs = (n.refs || []).filter(function(g){ return g && g.slug; });
        if (!refs.length) { sans.push(n); return; }
        var premier = {};
        refs.forEach(function(g){
          var p = premier[g.slug];
          if (!p || (g.ch || 0) < (p.ch || 0) || ((g.ch || 0) === (p.ch || 0) && (g.v1 || 0) < (p.v1 || 0))) premier[g.slug] = g;
        });
        Object.keys(premier).forEach(function(slug){
          (livres[slug] = livres[slug] || []).push({ n: n, g: premier[slug] });
        });
      });
      var ordre = Object.keys(livres).sort(function(a, b){
        var oa = (a in ORDRE) ? ORDRE[a] : 9999, ob = (b in ORDRE) ? ORDRE[b] : 9999;
        return oa - ob || String(a).localeCompare(String(b));
      });
      var h = '';
      ordre.forEach(function(slug){
        var l = livres[slug].sort(function(x, y){
          return (x.g.ch || 0) - (y.g.ch || 0) || (x.g.v1 || 0) - (y.g.v1 || 0)
              || (x.g.v2 || 0) - (y.g.v2 || 0) || (x.n.d < y.n.d ? -1 : 1);
        });
        var inf = infoLivre(slug);
        h += enTete(inf ? inf.nom : slug, l.length, '');
        l.forEach(function(e){ h += rangeeNote(e.n); });
        h += finSec();
      });
      if (sans.length) {
        h += enTete('Sans r\u00e9f\u00e9rence', sans.length, '');
        sans.forEach(function(n){ h += rangeeNote(n); });
        h += finSec();
      }
      return h;
    }

    var corps = '';
    if (filtreCat !== '__surl__' && triNotes === 'livre') {
      corps = parLivre();
    }
    if (filtreCat !== '__surl__') {
      if (triNotes !== 'livre') {
        racines.forEach(function(c){
          var directes = liste.filter(function(n){ return n.c === c.id; });
          var sous = CATS.filter(function(x){ return x.parent === c.id; });
          var notesSous = sous.some(function(sc){ return liste.some(function(n){ return n.c === sc.id; }); });
          if (f && !directes.length && !notesSous) return;
          corps += enTete(c.nom, compteCat(c), 'cat:' + c.id);
          directes.forEach(function(n){ corps += rangeeNote(n); });
          sous.forEach(function(sc){
            var dn = liste.filter(function(n){ return n.c === sc.id; });
            if (f && !dn.length) return;
            corps += '<div class="notes-scat"><span class="notes-scat-nom">' + esc(sc.nom) + '</span>'
                   + '<span class="notes-cat-n">' + dn.length + '</span>'
                   + '<span class="nt-menu" data-menu="scat:' + sc.id + '" role="button" tabindex="0" aria-label="Actions de la section">\u22ef</span></div>'
                   + '<div class="notes-sgroupe">';
            dn.forEach(function(n){ corps += rangeeNote(n); });
            corps += '</div>';
          });
          corps += finSec();
        });
      }
      if (triNotes !== 'livre') {
        if (libres.length) {
          corps += enTete(CATS.length ? 'Non class\u00e9es' : 'Mes notes', libres.length, '');
          libres.forEach(function(n){ corps += rangeeNote(n); });
          corps += finSec();
        }
      }
      if (!corps) {
        corps = nNotes
          ? '<div class="notes-vide"><div class="notes-vide-p">Aucune note ne correspond.</div></div>'
          : '<div class="notes-vide"><div class="notes-vide-t">Rien encore</div>'
            + '<div class="notes-vide-p">Ouvrez un chapitre, s\u00e9lectionnez un verset, puis \u00e9crivez. Vos notes et vos surlignages se rassemblent ici.</div></div>';
      }
    }
    if (corps) h += '<div class="nz-liste">' + corps + '</div>';
    /* sous l'onglet « Notes », pas de titre « Mes notes » (l'onglet le dit
       déjà) et les boutons de création viennent tout en bas, après les
       notes (Emmanuel) ; sous « Surlignages », ni titre ni boutons */
    if (!surlOn) h += '<div class="nzm-bas"><span class="nzm-acts"><span class="notes-btn" id="note-libre" role="button" tabindex="0">+ Écrire une note</span>'
         + '<span class="notes-btn" id="cat-nouvelle" role="button" tabindex="0">+ Nouvelle catégorie</span></span></div>';
    if (filtreCat === '__surl__') h += '<div id="surl-zone"></div>';
    /* sans compte, l'invitation à se connecter vient tout en bas, sous
       les notes et leurs boutons ou sous les surlignages (Emmanuel) */
    if (!UID) {
      h += '<div class="sync-ligne"><span class="sync-act" id="sync-in" role="button" tabindex="0">Se connecter pour retrouver vos notes</span></div>';
    }
    vue.innerHTML = h;
    remplirSurlignages(filtre);
    var champ = document.getElementById('notes-rech');
    if (champ) champ.addEventListener('input', function(){ vueNotes(champ.value); });
    if (rechActive && champ) {
      champ.focus();
      var pos = Math.min(caret == null ? champ.value.length : caret, champ.value.length);
      try { champ.setSelectionRange(pos, pos); } catch(e){}
    }
  }

