  /* ───────── Surlignage de FRAGMENTS (portions de verset) ───────── */
  var SURLF = {}, SURLF_M = 0, SURLF_T = {}, SURLF_P = {};
  try { SURLF = JSON.parse(localStorage.getItem('lv_bible_surlf') || '{}'); } catch(e) { SURLF = {}; }
  try { SURLF_M = parseInt(localStorage.getItem('lv_bible_surlf_m') || '0', 10) || 0; } catch(e) { SURLF_M = 0; }
  try { SURLF_T = JSON.parse(localStorage.getItem('lv_bible_surlf_t') || '{}'); } catch(e) { SURLF_T = {}; }
  SURLF_P = JSON.parse(JSON.stringify(SURLF));
  function sauveSurlF(){
    SURLF_M = Date.now();
    estampe(SURLF, SURLF_P, SURLF_T, SURLF_M);
    SURLF_P = JSON.parse(JSON.stringify(SURLF));
    try {
      localStorage.setItem('lv_bible_surlf', JSON.stringify(SURLF));
      localStorage.setItem('lv_bible_surlf_t', JSON.stringify(SURLF_T));
      localStorage.setItem('lv_bible_surlf_m', String(SURLF_M));
    } catch(e){}
    ecritTech('surlf', { surlf: true, m: SURLF_M, s: SURLF, t: SURLF_T });
  }
  var pendingFrag = null;
  function verseTextMap(){
    var ctx = ctxCourant(); if (!ctx) return null;
    var d = CACHE[ctx.slug]; if (!d) return null;
    var ch = null;
    for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === ctx.ch) { ch = d.chapitres[i]; break; }
    if (!ch) return null;
    var m = {}; ch.versets.forEach(function(v){ m[v.v] = v.t; }); return m;
  }
  function verseCutMap(){
    var ctx = ctxCourant(); if (!ctx) return {};
    var d = CACHE[ctx.slug]; if (!d) return {};
    var ch = null;
    for (var i = 0; i < d.chapitres.length; i++) if (d.chapitres[i].n === ctx.ch) { ch = d.chapitres[i]; break; }
    if (!ch) return {};
    var m = {}; ch.versets.forEach(function(v){ if (v.c) m[v.v] = v.c; }); return m;
  }
  /* Même voile que le verset entier (65 %) : une portion surlignée à la
     souris et un verset surligné d'un clic se lisent de la même façon. */
  function fragStyle(hex){
    return '--voile:' + surlOpaque(hex, .65);
  }
  /* La portion [a, b) du verset, avec les surlignages qui la traversent.
     Un surlignage coupé par un passage à la ligne donne deux morceaux qui
     gardent tous deux les bornes du surlignage entier : cliquer sur l'un ou
     sur l'autre rouvre bien la même portion. */
  function fragLigne(text, frags, a, b){
    var out = '', pos = a;
    (frags || []).slice().sort(function(x, y){ return x.a - y.a; }).forEach(function(f){
      var fa = Math.max(f.a, a), fb = Math.min(f.b, b);
      if (fb <= fa) return;
      if (fa > pos) out += esc(text.slice(pos, fa));
      out += '<span class="lv-frag" data-fa="' + f.a + '" data-fb="' + f.b + '" style="' + fragStyle(f.hex) + '">' + esc(text.slice(fa, fb)) + '</span>';
      pos = fb;
    });
    out += esc(text.slice(pos, b));
    /* les versets de la Septante : « ⁠35a⁠ » devient un petit numéro. Les
       caractères restent les mêmes, dans le même ordre : les positions des
       surlignages ne bougent pas. */
    return out.replace(/\u2060(\d+[a-z]*)\u2060/g, '<sup class="vsub">\u2060$1\u2060</sup>');
  }
  /* Le contenu d'un verset, posé au premier dessin comme après chaque
     surlignage : une seule fonction, sinon les vers disparaîtraient au
     premier repeint. Les coupures sont des POSITIONS : l'espace qui termine
     une ligne reste dans cette ligne, donc la suite des caractères affichés
     est exactement celle du verset et aucune position ne se décale. */
  /* UN TITRE DE SECTION TROP LONG POUR SA LIGNE passe à la suivante après ses
     deux-points (« Confiance et détresse : / « En tes mains… » ») : chaque
     moitié est un bloc, qui ne se coupe que s'il dépasse à lui seul la ligne. */
  function titreCoupe(t){
    var i = t.indexOf(': ');
    if (i < 0) return esc(t);
    return '<span class="cs-p">' + esc(t.slice(0, i + 1)) + '</span> <span class="cs-p">' + esc(t.slice(i + 2)) + '</span>';
  }
  function corpsVerset(v, text, frags, coupes, vers){
    /* le chiffre a sa propre boîte (.vnn) : c'est elle qui porte le filet
       d'une note */
    /* Un verset qui s'ouvre sur un passage de la Septante placé avant le
       texte hébreu (Esther 1:1, précédé du songe de Mardochée, 1:1a à 1:1r)
       commence par le petit numéro de ce passage : le grand numéro se tait,
       et le texte hébreu porte son propre petit « 1 » plus loin. La boîte du
       numéro reste, pour la marque des notes. */
    var sup = '<sup class="vn' + (text.charAt(0) === '\u2060' ? ' vn-sous' : '') + '"><span class="vnn">' + v + '</span></sup>';
    /* La prose reste un flux : aucun bloc, le verset se coule dans le
       paragraphe. Les vers, eux, passent toujours par une ligne, même quand
       ils n'ont pas été coupés : c'est ce qui aligne leur premier mot sur
       celui des versets coupés. */
    /* L'ESPACE QUI SUIT LE VERSET LUI APPARTIENT : deux versets voisins se
       touchent exactement, sans couture sombre ni superposition de voiles, et
       sans aucune marge. */
    if (!vers) return sup + fragLigne(text, frags, 0, text.length) + ' ';
    if (!coupes || !coupes.length) return '<span class="li">' + sup + fragLigne(text, frags, 0, text.length) + '</span>';
    var bornes = [0];
    coupes.forEach(function(k){ if (k + 1 > bornes[bornes.length - 1] && k + 1 < text.length) bornes.push(k + 1); });
    bornes.push(text.length);
    var out = '';
    for (var i = 0; i < bornes.length - 1; i++) {
      out += '<span class="li' + (i ? ' in' : '') + '">' + (i ? '' : sup)
           + fragLigne(text, frags, bornes[i], bornes[i + 1]) + '</span>';
    }
    return out;
  }
  /* Les versets qui portent une note reçoivent leur marque (voir la feuille de
     style, .nt). Rejoué après chaque rendu de chapitre et après toute écriture
     ou suppression de note, comme les surlignages. */
  function notesDuVerset(ctx, v){
    return notesTrad().filter(function(n){
      return (n.refs || []).some(function(g){ return g.slug === ctx.slug && g.ch === ctx.ch && g.v1 <= v && v <= g.v2; });
    });
  }
  function marqueNotes(){
    var ctx = ctxCourant(); if (!ctx) return;
    document.querySelectorAll('.ch-texte .vst').forEach(function(sp){
      var sup = sp.querySelector('sup.vn'); if (!sup) return;
      var old = sup.querySelector('.nt'); if (old) old.parentNode.removeChild(old);
      sup.classList.remove('a-note');
      var v = parseInt(sp.id.replace('va-', ''), 10);
      var ns = notesDuVerset(ctx, v);
      if (!ns.length) return;
      var i = document.createElement('i');
      i.className = 'nt';
      i.setAttribute('role', 'button'); i.setAttribute('tabindex', '0');
      i.setAttribute('data-nt', ns.map(function(n){ return n.id; }).join(','));
      i.setAttribute('data-ref', libelle({ slug: ctx.slug, ch: ctx.ch, v1: v, v2: v }));
      var lib = ns.length > 1 ? 'Voir les ' + ns.length + ' notes sur ce verset' : 'Voir la note sur ce verset';
      i.title = lib; i.setAttribute('aria-label', lib);
      i.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ouvreNotesDe(i); } });
      /* AVANT le numéro : la marque annonce le verset, elle ne le suit pas */
      sup.insertBefore(i, sup.firstChild);
      sup.classList.add('a-note');
    });
    marqueNotesDoc();
  }
  /* Une seule note : elle s'ouvre sur place, sans quitter le chapitre.
     Plusieurs : la page « Mes notes » s'ouvre DÉJÀ FILTRÉE sur ce verset, avec
     seulement les notes de ce verset (pas celles des versets voisins), pour
     n'avoir à choisir qu'entre celles qui le concernent. */
  function ouvreNotesDe(pt){
    var ids = String(pt.getAttribute('data-nt') || '').split(',').filter(Boolean);
    if (ids.length === 1) {
      var n = null; NOTES.forEach(function(x){ if (x.id === ids[0]) n = x; });
      if (n) { ouvreNote({ id: n.id, refs: n.refs, t: n.t, ti: n.ti, c: n.c }); return; }
    }
    var f = pt.getAttribute('data-ref') || '';
    poseHash('#notes' + (f ? '/' + encodeURIComponent(f) : ''));
  }
