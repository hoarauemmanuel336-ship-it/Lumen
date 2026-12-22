  /* ── LES NOTES DE LA BIBLE ──
     Notes doctrinales et spirituelles, rattachées à un verset, qui valent pour
     les deux traductions : un seul fichier par livre (/bible-data/notes/),
     chargé avec le livre. Leur marque est une petite étoile crème collée à la fin du verset
     (le filet sous le chiffre est celui des notes personnelles, « Mes
     notes ») ; le toucher ouvre la note en pleine page, sans cadre. Un livre
     sans fichier de notes, ou qui n'arrive pas, se lit simplement sans
     marque. */
  var NDOC = {}, NDOCD = {};
  function notesDoc(slug){
    if (!NDOC[slug]) {
      NDOC[slug] = charge('/bible-data/notes/' + slug + '.json').then(function(d){ NDOCD[slug] = d || {}; return NDOCD[slug]; })
        .catch(function(){ delete NDOC[slug]; return {}; });
    }
    return NDOC[slug];
  }
  /* rejoué après chaque rendu de chapitre et chaque réécriture de verset
     (surlignage), avec les marques des notes personnelles */
  function marqueNotesDoc(){
    var ctx = ctxCourant(); if (!ctx) return;
    var d = NDOCD[ctx.slug]; if (!d) return;
    document.querySelectorAll('.ch-texte .vst').forEach(function(sp){
      var old = sp.querySelector('.nd');
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var a = !!d[ctx.ch + ':' + v];
      /* déjà posée : on n'y touche pas (chaque rejeu découpait le texte final) */
      if (old && a) return;
      if (old) old.parentNode.removeChild(old);
      if (!a) return;
      var i = document.createElement('i');
      i.className = 'nd';
      i.setAttribute('role', 'button'); i.setAttribute('tabindex', '0');
      i.setAttribute('data-v', v);
      i.title = 'Voir la note de la Bible sur ce verset'; i.setAttribute('aria-label', i.title);
      i.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ouvreNoteDoc(i); } });
      /* l'étoile se pose avant l'espace qui termine le verset (cet espace
         lui appartient), à la fin de la dernière ligne pour les vers */
      var fin = sp.classList.contains('po') ? (sp.querySelector('.li:last-child') || sp) : sp;
      var dernier = fin.lastChild;
      if (dernier && dernier.nodeType === 3 && /\s$/.test(dernier.nodeValue)) {
        var t = dernier.nodeValue, coeur = t.replace(/\s+$/, '');
        dernier.nodeValue = coeur;
        fin.appendChild(i);
        fin.appendChild(document.createTextNode(t.slice(coeur.length)));
      } else fin.appendChild(i);
    });
  }
  function ouvreNoteDoc(pt){
    var ctx = ctxCourant(); if (!ctx) return;
    var d = NDOCD[ctx.slug]; if (!d) return;
    var v = parseInt(pt.getAttribute('data-v'), 10);
    var html = d[ctx.ch + ':' + v]; if (!html) return;
    document.getElementById('nd-ref').textContent = libelle({ slug: ctx.slug, ch: ctx.ch, v1: v, v2: v });
    /* le verset, dans la traduction en cours */
    var ve = document.getElementById('nd-verset'), cite = '';
    var liv = CACHE[ctx.slug];
    if (liv) for (var i = 0; i < liv.chapitres.length; i++) if (liv.chapitres[i].n === ctx.ch) {
      liv.chapitres[i].versets.forEach(function(x){ if (x.v === v) cite = String(x.t).replace(/\u2060\d+[a-z]*\u2060/g, '').replace(/\u2060/g, '').replace(/\n/g, ' '); });
    }
    ve.textContent = cite ? '\u00ab\u00a0' + cite + '\u00a0\u00bb' : '';
    ve.style.display = cite ? '' : 'none';
    document.getElementById('nd-texte').innerHTML = html;
    var vo = document.getElementById('nd-voile');
    vo._rendu = pt;
    /* ce que l'IA recevra : la note, sa référence et le verset annoté */
    vo._ia = { ref: libelle({ slug: ctx.slug, ch: ctx.ch, v1: v, v2: v }), verset: cite,
      note: document.getElementById('nd-texte').innerText.replace(/\s+/g, ' ').trim() };
    var bia = document.getElementById('nd-ia');
    if (window.LVQuestion) bia.innerHTML = window.LVQuestion.icones.ia;
    bia.style.display = window.LVQuestion ? '' : 'none';
    vo.classList.add('ouvert'); vo.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.getElementById('nd-x').focus();
  }
  /* se ferme par la croix, Échap, le fond de page ou un changement d'adresse (retour du navigateur) */
  function fermeNoteDoc(){
    var vo = document.getElementById('nd-voile');
    if (!vo.classList.contains('ouvert')) return false;
    vo.classList.remove('ouvert');
    document.body.style.overflow = '';
    /* le lecteur au clavier retrouve sa place dans le chapitre */
    if (vo._rendu && document.contains(vo._rendu)) vo._rendu.focus();
    vo._rendu = null;
    return true;
  }
  actifId('nd-x', fermeNoteDoc);
  /* « Demander à l'IA » sur une note de la Bible (celle du site, pas une note
     personnelle) : la note part au panneau de question comme un passage
     sélectionné, avec le verset annoté pour contexte. La fiche reste ouverte,
     le panneau se pose par-dessus, à droite. */
  actifId('nd-ia', function(){
    var vo = document.getElementById('nd-voile'), d = vo._ia;
    if (!d || !d.note || !window.LVQuestion) return;
    window.LVQuestion.ouvre({
      texte: d.note,
      source: 'Note de la Bible, ' + d.ref,
      espece: 'une note de la Bible du site, sur ' + d.ref,
      contexte: d.verset ? 'Verset annoté (' + d.ref + ', ' + TRADS[TRAD].nom + ') : ' + d.verset : ''
    });
  });
  /* la croix et « Demander à l'IA » sont les seuls éléments qui prennent le
     focus dans la fiche : Tab passe de l'un à l'autre sans sortir */
  document.getElementById('nd-voile').addEventListener('keydown', function(e){
    if (e.key !== 'Tab') return;
    e.preventDefault();
    var ia = document.getElementById('nd-ia'), x = document.getElementById('nd-x');
    var cible = (ia.style.display === 'none') ? x : (document.activeElement === x ? ia : x);
    cible.focus();
  });
  function marqueSurlF(){
    var ctx = ctxCourant(); if (!ctx) return;
    var vm = verseTextMap(); if (!vm) return;
    var cm = verseCutMap(), reecrit = false;
    document.querySelectorAll('.ch-texte .vst').forEach(function(sp){
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var txt = vm[v]; if (txt == null) return;
      var key = cleV(ctx.slug, ctx.ch, v);
      var inner = corpsVerset(v, txt, recaleFrags(SURLF[key], txt).ok, cm[v], sp.classList.contains('po'));
      /* on compare avec ce que l'on a soi-même écrit la dernière fois : le
         navigateur réécrit les espaces insécables en « &nbsp; », et comparer
         avec innerHTML ferait reconstruire la moitié des versets à chaque
         passage (ce qui effacerait aussi la sélection en cours) */
      if (sp._rendu !== inner) { sp.innerHTML = inner; sp._rendu = inner; reecrit = true; }
    });
    /* un verset réécrit (surlignage posé ou retiré) perd sa marque de note :
       on la repose */
    if (reecrit) marqueNotes();
  }
