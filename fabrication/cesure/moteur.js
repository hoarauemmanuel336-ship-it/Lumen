/* ── LA COUPURE DES MOTS, QUAND LE NAVIGATEUR NE LA FAIT PAS ──
   Un texte justifié dont les mots ne se coupent pas en fin de ligne laisse
   de grands trous entre eux (Emmanuel : « des grands vides dans les
   phrases »). Le site demande la coupure au navigateur, mais tous ne savent
   pas couper le français. Ce script ne se charge que chez ceux-là
   (fabrication/cesure.js, « L'ESSAI ») : il pose dans les mots des traits
   d'union invisibles aux endroits où le français les coupe, d'après les
   motifs de hyph-fr.tex.
   Il ne touche que les textes auxquels l'habillage accorde la coupure
   (hyphens:auto), et laisse entiers les mots à majuscule (les noms propres,
   et les références bibliques que le site reconnaît dans le texte) et le mot
   qui précède un nombre (« Cantique des cantiques 2:1 »). Ce qui se
   sélectionne ou se copie en sort sans ces traits. */
(function () {
  var D = document, T = '\u00AD', M = {}, LONG = 0, CONNU = {};
  '__MOTIFS__'.split(' ').forEach(function (m) {
    var l = m.replace(/\d/g, ''), n = [], i = 0;
    m.split('').forEach(function (c) { if (c >= '0' && c <= '9') n[i] = +c; else i++; });
    M[l] = n; if (l.length > LONG) LONG = l.length;
  });
  /* deux lettres au moins avant la coupure, trois après, comme le veut l'usage */
  function coupe(mot) {
    if (CONNU.hasOwnProperty(mot)) return CONNU[mot];
    var m = '.' + mot + '.', v = [], i, j, k, n, r = '';
    for (i = 0; i < m.length; i++) for (j = i + 1; j <= m.length && j - i <= LONG; j++) {
      n = M[m.slice(i, j)];
      if (n) for (k = 0; k < n.length; k++) if (n[k] > (v[i + k] || 0)) v[i + k] = n[k];
    }
    for (i = 0; i < mot.length; i++) { if (i >= 2 && i <= mot.length - 3 && (v[i + 1] || 0) % 2) r += T; r += mot[i]; }
    return (CONNU[mot] = r);
  }
  var MOT = /(^|[^a-zà-öø-ÿœæA-ZÀ-ÖØ-ÞŒÆ\u00AD])([a-zà-öø-ÿœæ]{6,})(?![a-zà-öø-ÿœæA-ZÀ-ÖØ-ÞŒÆ\u00AD]|[\s\u00a0\u202f]\d)/g;
  function traite(t, vus) {
    var p = t.parentElement, v = t.nodeValue;
    if (!p || v.length < 6 || !/[a-zà-öø-ÿœæ]{6}/.test(v)) return;
    var bon = vus.get(p);
    if (bon === undefined) {
      var c = /^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.tagName) || p.isContentEditable ? null : getComputedStyle(p);
      bon = !!c && (c.hyphens === 'auto' || c.webkitHyphens === 'auto');
      vus.set(p, bon);
    }
    if (!bon) return;
    var n = v.replace(MOT, function (_, a, m) { return a + coupe(m); });
    if (n !== v) t.nodeValue = n;
  }
  /* Le texte qui arrive est traité avant d'être peint, si bien qu'aucune
     ligne ne bouge sous les yeux ; au-delà de quelques millisecondes (un
     cours entier), la suite se fait par petites tranches. */
  var file = [], enCours = false;
  function vide() {
    var fin = performance.now() + 14, vus = new Map();
    while (file.length) {
      var w = file[0], t = w.nextNode();
      if (!t) { file.shift(); continue; }
      traite(t, vus);
      if (performance.now() > fin) { if (!enCours) { enCours = true; setTimeout(function () { enCours = false; vide(); }, 0); } return; }
    }
  }
  function ajoute(n) {
    if (n.nodeType === 3) { if (n.parentNode) traite(n, new Map()); return; }
    if (n.nodeType === 1) file.push(D.createTreeWalker(n, NodeFilter.SHOW_TEXT));
  }
  new MutationObserver(function (l) {
    l.forEach(function (m) { m.addedNodes.forEach(ajoute); });
    vide();
  }).observe(D.documentElement, { childList: true, subtree: true });
  /* un passage choisi se lit et se compte sans les traits posés ici : les
     surlignages et les extraits de la Bible sont repérés par leur nombre de
     lettres */
  [window.Selection, window.Range].forEach(function (C) {
    var f = C.prototype.toString;
    C.prototype.toString = function () { return f.call(this).split(T).join(''); };
  });
  D.addEventListener('copy', function (e) {
    var s = getSelection();
    if (e.defaultPrevented || !s.rangeCount || s.isCollapsed || !e.clipboardData || /^(INPUT|TEXTAREA)$/.test((D.activeElement || {}).tagName)) return;
    var d = D.createElement('div'); d.appendChild(s.getRangeAt(0).cloneContents());
    if (d.textContent.indexOf(T) < 0) return;
    e.clipboardData.setData('text/plain', s.toString());
    e.clipboardData.setData('text/html', d.innerHTML.split(T).join(''));
    e.preventDefault();
  });
})();
