  /* ───────── Le choix de la traduction, depuis l'icône du titre ─────────
     Une petite icône à droite de « La Sainte Bible » ouvre un menu où chaque
     traduction a sa ligne ; la traduction en cours porte une coche, et le
     « ? » de chaque ligne ouvre la présentation de cette traduction. */
  (function(){
    var ic = null;
    var m = document.createElement('div');
    m.className = 'trad-menu'; m.id = 'trad-menu'; m.setAttribute('role', 'menu');
    document.body.appendChild(m);
    function rend(){
      var h = '';
      ['cherubin', 'seraphin'].forEach(function(k){
        /* à côté du nom, un rond marqué d'un point d'interrogation ouvre la
           présentation de cette traduction-là (Emmanuel : « un rond avec un
           point d'interrogation dedans ») */
        h += '<span class="tm-o' + (TRAD === k ? ' on' : '') + '" data-tm="' + k + '" role="menuitemradio" aria-checked="' + (TRAD === k) + '" tabindex="0">'
           + '<span class="tm-nom"><span>' + esc(TRADS[k].nom) + '</span>'
           + '<span class="tm-aide" data-aide="' + k + '" role="button" tabindex="0" aria-label="Pr\u00e9sentation de la ' + esc(TRADS[k].nom) + '">?</span></span>'
           + '<i class="coche-trait" aria-hidden="true"></i></span>';
      });
      m.innerHTML = h;
    }
    /* ── ACCROCHÉ À L'ICÔNE (Emmanuel : « relie-le à l'icône, comme le fait le
       clic droit sur les signets ») ──
       Le menu se pose juste sous l'icône, sa petite pointe la touche ; il
       s'ouvre vers la droite, à l'écart du titre, et se retourne au-dessus
       quand la place manque en bas. */
    function place(){
      if (!ic) return;
      var svg = ic.querySelector('svg') || ic;
      var Z = zp();
      var r = svg.getBoundingClientRect(), w = m.offsetWidth * Z, h = m.offsetHeight * Z, ecart = 12 * Z;
      var centre = r.left + r.width / 2;
      var g = Math.max(10 * Z, Math.min(centre - 26 * Z, window.innerWidth - w - 10 * Z));
      var haut = r.bottom + ecart, dessus = false;
      if (haut + h > window.innerHeight - 10 * Z && r.top - h - ecart > 10 * Z) { haut = r.top - h - ecart; dessus = true; }
      m.classList.toggle('tm-dessus', dessus);
      m.style.left = Math.round(g / Z) + 'px'; m.style.top = Math.round(haut / Z) + 'px';
      m.style.setProperty('--pointe', Math.round((centre - g) / Z) + 'px');
    }
    function ouvre(el){ ic = el; rend(); m.classList.add('ouvert'); ic.setAttribute('aria-expanded', 'true'); place(); }
    function ferme(){ m.classList.remove('ouvert'); if (ic) ic.setAttribute('aria-expanded', 'false'); }
    document.addEventListener('click', function(e){
      var el = e.target.closest ? e.target.closest('.trad-ic') : null;
      if (el) { e.stopPropagation(); (m.classList.contains('ouvert') && ic === el) ? ferme() : ouvre(el); return; }
      var aide = e.target.closest ? e.target.closest('.tm-aide') : null;
      if (aide && m.contains(aide)) { ferme(); poseHash('presentation/' + aide.getAttribute('data-aide')); return; }
      var o = e.target.closest ? e.target.closest('.tm-o') : null;
      if (o && m.contains(o)) { ferme(); choisitTraduction(o.getAttribute('data-tm')); return; }
      if (m.classList.contains('ouvert') && !m.contains(e.target)) ferme();
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && m.classList.contains('ouvert')) { ferme(); if (ic) ic.focus(); return; }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target.closest ? e.target.closest('.tm-aide, .trad-ic, .tm-o') : null;
      if (t) { e.preventDefault(); t.click(); }
    });
    window.addEventListener('scroll', function(){ if (m.classList.contains('ouvert')) ferme(); }, { passive: true });
    window.addEventListener('resize', function(){ if (m.classList.contains('ouvert')) place(); });
  })();
  /* ───────── Références : analyse de « Matthieu 7:6-8 » ─────────
     Elle vit dans commun/references.js, la même pour cette page, l'onglet
     Bible et la barre du haut ; la fabrication la pose ici. */
  /*LV_REFERENCES*/
  /* null tant que la liste des livres n'est pas là (ou n'a pas pu se
     charger) : pas de recherche possible, mais pas d'erreur non plus */
  var REFS = null;
  function norm(s){ return refNorm(s); }
  function construitDico(){ REFS = lvReferences(IDX.livres); }
  function parseRef(txt){ return REFS ? REFS.analyse(txt) : null; }

