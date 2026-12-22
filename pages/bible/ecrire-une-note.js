  /* ───────── Notes ───────── */
  var NOTES = [];
  try { NOTES = JSON.parse(localStorage.getItem('lv_bible_notes') || '[]'); } catch(e) { NOTES = []; }
  function sauveNotes(){ try { localStorage.setItem('lv_bible_notes', JSON.stringify(NOTES)); } catch(e){} }
  var CATS = [];
  try { CATS = JSON.parse(localStorage.getItem('lv_bible_cats') || '[]'); } catch(e) { CATS = []; }
  var CATS_M = 0, CATS_T = {}, CATS_P = {};
  try { CATS_M = parseInt(localStorage.getItem('lv_bible_cats_m') || '0', 10) || 0; } catch(e) {}
  try { CATS_T = JSON.parse(localStorage.getItem('lv_bible_cats_t') || '{}'); } catch(e) { CATS_T = {}; }
  CATS.forEach(function(c){ if (c && c.id) CATS_P[c.id] = JSON.parse(JSON.stringify(c)); });
  function sauveCats(){
    CATS_M = Date.now();
    var m = {}; CATS.forEach(function(c){ if (c && c.id) m[c.id] = c; });
    estampe(m, CATS_P, CATS_T, CATS_M);
    CATS_P = JSON.parse(JSON.stringify(m));
    try {
      localStorage.setItem('lv_bible_cats', JSON.stringify(CATS));
      localStorage.setItem('lv_bible_cats_t', JSON.stringify(CATS_T));
      localStorage.setItem('lv_bible_cats_m', String(CATS_M));
    } catch(e){}
    ecritTech('meta', { meta: true, m: CATS_M, cats: CATS, t: CATS_T });
  }
  function catParId(id){ for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  var noteEnCours = null;
  function ouvreNote(note){
    noteEnCours = note;
    /* ── LA PAGE D'UNE NOTE (Emmanuel) ──
       La note prend tout l'écran, sans fenêtre ni cadre (Emmanuel : « plus de
       cadre ou de fenêtre ») et s'enregistre seule pendant qu'on écrit, comme
       les notes du téléphone (choix d'Emmanuel) : ni « Enregistrer » ni
       « Annuler ». En haut, « ← Les notes » (ou « ← Le chapitre » depuis la
       lecture) pour revenir, et à droite « Enregistrée » puis les ⋯ : la
       catégorie, la copie du texte, la suppression. La catégorie ne s'affiche
       pas sur la page (Emmanuel). Puis le passage annoté, sa référence en
       grand et son texte cité dessous, posés ensemble sur une bande de fond
       comme dans les notes de la Bible, puis le titre et le texte. */
    document.getElementById('nb-retour').textContent = location.hash === '#notes' ? '\u2190 Les notes' : '\u2190 Le chapitre';
    document.getElementById('nb-refs').innerHTML = (note.refs || []).map(function(g){
      return '<span class="nb2-ref">' + esc(libelle(g)) + '</span>';
    }).join('<span class="nb2-sep">\u00b7</span>');
    /* le passage annoté, dans la traduction en cours (celle de la page de
       lecture et de « Mes notes ») ; la page n'a pas son propre choix */
    citeNote(note);
    document.getElementById('nb-ti').value = note.ti || '';
    document.getElementById('nb-zone').value = note.t || '';
    document.getElementById('nb-etat').textContent = '';
    document.getElementById('note-voile').classList.add('ouvert');
    document.getElementById('nb-zone').focus();
  }
  /* ── L'ENREGISTREMENT AUTOMATIQUE ──
     Un instant après la dernière frappe, et toujours en quittant la note.
     Une note nouvelle n'existe qu'à partir de son premier mot : ouverte puis
     quittée sans rien écrire, elle n'est pas créée. Une note sans verset
     que l'on vide entièrement disparaît en la quittant, comme sur le
     téléphone. */
  var nbMinuterie = null;
  function enregistreNote(){
    clearTimeout(nbMinuterie); nbMinuterie = null;
    if (!noteEnCours) return;
    var t = document.getElementById('nb-zone').value.trim();
    var ti = document.getElementById('nb-ti').value.trim();
    if (!noteEnCours.id && !t && !ti) return;
    if (noteEnCours.id && t === String(noteEnCours.t || '').trim() && ti === String(noteEnCours.ti || '').trim() && !noteEnCours.aSauver) return;
    var maintenant = new Date().toISOString(), trouvee = false;
    if (noteEnCours.id) {
      for (var i = 0; i < NOTES.length; i++) if (NOTES[i].id === noteEnCours.id) {
        NOTES[i].t = t; NOTES[i].ti = ti; NOTES[i].m = maintenant; NOTES[i].c = noteEnCours.c || ''; cloudSet(NOTES[i]);
        trouvee = true;
      }
    }
    /* la note a pu être supprimée ailleurs (autre onglet, autre appareil)
       pendant qu'on l'écrivait : le texte tapé n'est pas perdu, il devient une
       note nouvelle, sous un nouvel identifiant */
    if (!trouvee) {
      var n = { id: String(Date.now()), d: noteEnCours.d || maintenant, m: maintenant, t: t, ti: ti, refs: noteEnCours.refs || [], c: noteEnCours.c || '', tr: noteEnCours.tr || TRAD };
      NOTES.unshift(n); cloudSet(n);
      noteEnCours.id = n.id; noteEnCours.d = n.d;
    }
    noteEnCours.t = t; noteEnCours.ti = ti; noteEnCours.aSauver = false;
    sauveNotes(); marqueNotes();
    document.getElementById('nb-etat').textContent = 'Enregistr\u00e9e';
  }
  function noteFrappe(){
    document.getElementById('nb-etat').textContent = '';
    clearTimeout(nbMinuterie); nbMinuterie = setTimeout(enregistreNote, 700);
  }
  document.getElementById('nb-zone').addEventListener('input', noteFrappe);
  document.getElementById('nb-ti').addEventListener('input', noteFrappe);
  function citeNote(note){
    var ve = document.getElementById('nb-verset');
    var refs = (note.refs || []).filter(function(g){ return g && g.slug && g.ch; });
    function remplit(){
      if (noteEnCours !== note) return;
      var cite = refs.map(function(g){
        var d = CACHE[g.slug], ch = null;
        if (!d) return '';
        for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === g.ch) { ch = d.chapitres[i]; break; }
        if (!ch) return '';
        var a = g.v1 || 1, b = g.v2 || a;
        return ch.versets.filter(function(v){ return v.v >= a && v.v <= b; }).map(function(v){ return v.t.replace(/\n/g, ' '); }).join(' ');
      }).filter(Boolean).join(' \u2026 ');
      if (cite.length > 420) { cite = cite.slice(0, 420); var sp = cite.lastIndexOf(' '); if (sp > 300) cite = cite.slice(0, sp); cite += '\u2026'; }
      ve.textContent = cite ? '\u00ab\u00a0' + cite + '\u00a0\u00bb' : '';
      ve.style.display = cite ? '' : 'none';
    }
    remplit();
    var manque = {}; refs.forEach(function(g){ if (!CACHE[g.slug]) manque[g.slug] = 1; });
    var l = Object.keys(manque);
    if (l.length) Promise.all(l.map(livreDataSur)).then(remplit);
  }
  /* Quitter la note l'enregistre d'abord ; vidée entièrement, une note
     sans verset disparaît. */
  function fermeNote(){
    if (!noteEnCours) return;
    fermeBulleNote();
    enregistreNote();
    var n = noteEnCours;
    if (n.id && !String(n.t || '').trim() && !String(n.ti || '').trim() && !(n.refs || []).length) {
      cloudDel(n.id);
      NOTES = NOTES.filter(function(x){ return x.id !== n.id; });
      sauveNotes(); marqueNotes();
    }
    document.getElementById('note-voile').classList.remove('ouvert'); noteEnCours = null;
    if (location.hash === '#notes') vueNotes(filtreNotes);
  }
  var catEnCours = null;
  function ouvreCat(o){
    catEnCours = o;
    var t = o.mode === 'ren' ? 'Renommer' : (o.mode === 'sub' ? 'Nouvelle section' : 'Nouvelle cat\u00e9gorie');
    if (o.mode === 'sub') { var pa = catParId(o.parent); if (pa) t += ' \u2014 ' + pa.nom; }
    document.getElementById('cat-titre').textContent = t;
    var ch = document.getElementById('cat-nom');
    var c0 = o.mode === 'ren' ? catParId(o.id) : null;
    ch.value = c0 ? c0.nom : '';
    document.getElementById('cat-voile').classList.add('ouvert');
    ch.focus();
  }
  function fermeCat(){ document.getElementById('cat-voile').classList.remove('ouvert'); catEnCours = null; }
  document.getElementById('cat-ann').addEventListener('click', fermeCat);
  document.getElementById('cat-voile').addEventListener('click', function(e){ if (e.target === this) fermeCat(); });
  document.getElementById('cat-nom').addEventListener('keydown', function(e){ if (e.key === 'Enter') document.getElementById('cat-enr').click(); });
  document.getElementById('cat-enr').addEventListener('click', function(){
    if (!catEnCours) return;
    var nom = document.getElementById('cat-nom').value.trim();
    if (!nom) { fermeCat(); return; }
    if (catEnCours.mode === 'ren') {
      var c = catParId(catEnCours.id);
      if (c) c.nom = nom;
    } else {
      var nouv = { id: 'c' + Date.now(), nom: nom, parent: catEnCours.mode === 'sub' ? catEnCours.parent : '' };
      CATS.push(nouv);
      /* créée depuis la bulle des ⋯ d'une note ouverte : la note la prend
         aussitôt */
      if (catEnCours.depuisNote && noteEnCours) { noteEnCours.c = nouv.id; noteEnCours.aSauver = true; enregistreNote(); }
    }
    sauveCats(); fermeCat();
    if (location.hash === '#notes') vueNotes();
  });
  document.getElementById('sb-note').addEventListener('click', function(){
    ouvreNote({ refs: groupes(), t: '' });
  });
  /* « Retirer » (la croix de la palette) ne paraît que si un des versets
     choisis est déjà surligné : sinon il n'y a rien à retirer */
  document.getElementById('sb-surligner').addEventListener('click', function(){
    var deja = SEL.some(function(x){ return !!SURL[cleV(x.s, x.c, x.v)]; });
    document.getElementById('sb-oter').style.display = deja ? '' : 'none';
    document.getElementById('sb-surl').classList.toggle('ouvert');
    planifieHauteur();
  });
  function appliqueSurl(hex){
    SEL.forEach(function(x){ SURL[cleV(x.s, x.c, x.v)] = hex; });
    sauveSurl(); marqueSurl(); fermePalette();
  }
  /* Pendant le choix d'une couleur, la barre ne montre que la palette ; une
     fois la couleur posée (ou retirée), les actions reviennent (Emmanuel). */
  function fermePalette(){
    var p = document.getElementById('sb-surl');
    if (p && p.classList.contains('ouvert')) { p.classList.remove('ouvert'); planifieHauteur(); return true; }
    return false;
  }
  document.getElementById('sb-surl').addEventListener('click', function(e){
    var pa = e.target.closest ? e.target.closest('.sb-past') : null;
    if (pa) { appliqueSurl(pa.getAttribute('data-suc')); return; }
    if (e.target.closest && e.target.closest('#sb-oter')) {
      SEL.forEach(function(x){ delete SURL[cleV(x.s, x.c, x.v)]; });
      sauveSurl(); marqueSurl(); fermePalette();
    }
  });
  /* « change » et non « input » : un sélecteur de couleur émet « input » en
     rafale pendant qu'on déplace le curseur, ce qui déclencherait une
     sauvegarde (et une écriture dans le nuage) à chaque nuance traversée */
  document.getElementById('sb-cercle').addEventListener('change', function(){
    appliqueSurl(this.value);
  });

