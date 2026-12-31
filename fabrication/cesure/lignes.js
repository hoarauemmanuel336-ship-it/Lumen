/* ── UNE LIGNE TROP VIDE NE S'ÉTIRE PAS ──
   Un texte justifié écarte ses mots pour toucher le bord droit. Quand le
   texte est grand et la colonne étroite, une ligne de trois ou quatre mots
   en garde de grands trous (Emmanuel : « des grands vides dans les
   phrases »), même quand les mots se coupent. Ici, une ligne dont les mots
   s'écartent de plus de trois fois leur espace normal garde ses espaces, et
   s'arrête un peu avant le bord ; toutes les autres restent alignées des
   deux côtés.
   Le navigateur n'étire pas la ligne qui précède un retour à la ligne
   voulu : une petite marque, dont le retour vit dans l'habillage (::before),
   se pose donc là où la ligne finissait déjà. Le nombre de lignes et la
   hauteur du texte ne changent pas, et la marque n'ajoute rien à ce qui se
   lit, se copie ou se compte.
   Seuls les textes près de l'écran se mesurent ; ils se mesurent de nouveau
   quand leur largeur, leur taille ou leur contenu change. */
(function () {
  var D = document, W = window;
  if (!W.IntersectionObserver || !W.ResizeObserver || !W.WeakMap) return;
  var TROU = .75, VUS = new WeakMap(), CLE = new WeakMap(), PRES = new Set();
  var st = D.createElement('style');
  st.textContent = '.lv-fl{font:inherit;letter-spacing:0}.lv-fl::before{content:"\\A";white-space:pre}.lv-fl.t::before{content:"-\\A"}';
  (D.head || D.documentElement).appendChild(st);
  function cle(e, s) { return e.offsetWidth + '|' + e.offsetHeight + '|' + s.fontSize + '|' + s.textAlign; }
  /* retirer les marques d'un texte, en recollant les mots qu'elles séparaient */
  function ote(e) {
    var l = e.querySelectorAll('.lv-fl');
    for (var i = 0; i < l.length; i++) {
      var m = l[i], a = m.previousSibling, b = m.nextSibling;
      if (m.lvCoupe && a && b && a.nodeType === 3 && b.nodeType === 3) { a.appendData(b.data); b.remove(); }
      m.remove();
    }
  }
  /* où finissent les lignes trop vides : [texte, place dans ce texte, au milieu d'un mot] */
  function mesure(e, s) {
    var ech = e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1, em = parseFloat(s.fontSize) * ech;
    if (!em || !e.offsetWidth) return [];
    var w = D.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = D.createRange(), t, x, L = [], c = null, re = /\s+|[^\s\u00a0\u202f]+|[\u00a0\u202f]/g;
    function ligne(q) { return c && Math.abs(q.top + q.height / 2 - c.y) < em * .55; }
    function neuve(q, n, o, dans) { c = { y: q.top + q.height / 2, g: 0, n: n, o: o, dans: dans }; L.push(c); }
    while ((t = w.nextNode())) {
      var v = t.data; if (!v) continue;
      var p = t.parentElement; if (p !== e && getComputedStyle(p).position === 'absolute') continue;
      re.lastIndex = 0;
      while ((x = re.exec(v))) {
        var blanc = /^[\s\u00a0\u202f]/.test(x[0]);
        r.setStart(t, x.index); r.setEnd(t, x.index + x[0].length);
        var q = r.getClientRects();
        if (!q.length) continue;
        if (blanc) { if (c && q[0].width && ligne(q[0]) && x[0] !== '\u202f') c.g = Math.max(c.g, q[0].width); continue; }
        /* un petit chiffre en exposant n'est pas une ligne à lui seul */
        if (q[0].height < em * .8 && c && Math.abs(q[0].top + q[0].height / 2 - c.y) < em * .9) continue;
        if (!ligne(q[0])) neuve(q[0], t, x.index, false);
        for (var k = 1; k < q.length; k++) if (q[k].width && !ligne(q[k])) {
          /* le mot continue à la ligne suivante : à quelle lettre ? */
          var a = x.index + 1, b = x.index + x[0].length - 1, y = q[k].top;
          while (a < b) { var m = (a + b) >> 1; r.setStart(t, m); r.setEnd(t, m + 1); var z = r.getClientRects(); z = z[z.length - 1];
            if (z && z.top >= y - em * .3) b = m; else a = m + 1; }
          neuve(q[k], t, a, true);
        }
      }
    }
    var f = [];
    for (var i = 0; i < L.length - 1; i++) if (L[i].g > em * TROU) f.push(L[i + 1]);
    return f;
  }
  function pose(e, f) {
    for (var i = f.length - 1; i >= 0; i--) {
      var n = f[i].n, o = f[i].o, m = D.createElement('i');
      m.className = 'lv-fl'; m.setAttribute('aria-hidden', 'true');
      if (f[i].dans) {
        if (!/[\-\u2010-\u2015\/]/.test(n.data.charAt(o - 1))) m.className += ' t';
        m.lvCoupe = true; n.parentNode.insertBefore(m, n.splitText(o));
      } else if (o > 0) { m.lvCoupe = true; n.parentNode.insertBefore(m, n.splitText(o)); }
      else {
        while (n.parentNode !== e && !n.previousSibling) n = n.parentNode;
        n.parentNode.insertBefore(m, n);
      }
    }
  }
  function regle(l) {
    var T = [], s;
    l = l.filter(function (e) {
      if (!e.isConnected) return false;
      s = getComputedStyle(e); if (CLE.get(e) === cle(e, s)) return false;
      T.push(s); return true;
    });
    if (!l.length) return;
    l.forEach(ote);
    var F = l.map(function (e, i) { return T[i].textAlign === 'justify' ? mesure(e, T[i]) : []; });
    l.forEach(function (e, i) { pose(e, F[i]); });
    l.forEach(function (e, i) { CLE.set(e, cle(e, T[i])); });
    /* ce qui vient d'être posé n'est pas un changement du texte */
    if (mo) mo.takeRecords();
  }
  var pret = false;
  var ro = new ResizeObserver(function (l) { if (pret) regle(l.map(function (x) { return x.target; })); });
  var io = new IntersectionObserver(function (l) {
    l.forEach(function (x) {
      if (x.isIntersecting) { if (!PRES.has(x.target)) { PRES.add(x.target); ro.observe(x.target); } }
      else if (PRES.has(x.target)) { PRES.delete(x.target); ro.unobserve(x.target); }
    });
    if (pret) regle(l.filter(function (x) { return x.isIntersecting; }).map(function (x) { return x.target; }));
  }, { rootMargin: '900px 0px', scrollMargin: '900px 0px' });
  /* les textes justifiés se cherchent par petites tranches */
  function bloc(t) {
    var e = t.parentElement, l = [];
    while (e && !VUS.has(e)) { l.push(e); if (!/^(inline|contents)/.test(getComputedStyle(e).display) || e === D.body) break; e = e.parentElement; }
    var b = e && (VUS.get(e) || e) || null;
    if (b && !VUS.has(b)) { VUS.set(b, b); if (!b.isContentEditable && !/^(SCRIPT|STYLE|TEXTAREA|HEAD|HTML|BODY)$/.test(b.tagName) && getComputedStyle(b).textAlign === 'justify') io.observe(b); }
    l.forEach(function (x) { VUS.set(x, b); });
    return b;
  }
  var file = [], enCours = false;
  function vide() {
    enCours = false; var fin = performance.now() + 8;
    while (file.length) {
      var t = file[0].nextNode();
      if (!t) { file.shift(); continue; }
      if (t.data.length > 12) bloc(t);
      if (performance.now() > fin) { enCours = true; setTimeout(vide, 16); return; }
    }
  }
  function cherche(n) { file.push(D.createTreeWalker(n, NodeFilter.SHOW_TEXT)); }
  var mo = new MutationObserver(function (l) {
    var R = new Set();
    l.forEach(function (m) {
      var b = VUS.get(m.target); if (b && CLE.has(b)) { CLE.delete(b); if (PRES.has(b)) R.add(b); }
      m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && !n.classList.contains('lv-fl')) cherche(n); else if (n.nodeType === 3 && n.parentElement && !b && n.data.length > 12) bloc(n); });
    });
    if (R.size && pret) regle(Array.from(R));
    if (file.length && !enCours) { enCours = true; requestAnimationFrame(vide); }
  });
  /* une ligne ne se mesure qu'avec sa vraie police */
  function va() { pret = true; PRES.forEach(function (e) { CLE.delete(e); }); regle(Array.from(PRES)); }
  function part() {
    mo.observe(D.body, { childList: true, subtree: true, characterData: true }); cherche(D.body); vide();
    if (D.fonts && D.fonts.ready) { D.fonts.ready.then(va); if (D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', va); } else va();
  }
  if (D.body && D.readyState !== 'loading') part(); else D.addEventListener('DOMContentLoaded', part);
})();
