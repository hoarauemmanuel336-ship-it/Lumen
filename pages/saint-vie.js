/* ════════════════════════════════════════════════════════════════════
   LUMEN — LA VIE D'UN SAINT : le sommaire qui suit la lecture
   Le sommaire est écrit dans la page (fabrication/saints.js) et mène à
   chaque titre sans ce script. Ici, il marque l'endroit où l'on lit et
   n'ouvre que les sections de la partie en cours (Emmanuel : « inspire-toi
   des pages Grokipedia »). Sur une page étroite, il vient au-dessus du
   texte, tout ouvert, et ne suit pas.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var S = document.getElementById('vs-som');
  if (!S || !window.IntersectionObserver) return;
  var liens = {}, titres = [].slice.call(document.querySelectorAll('.vs-texte h2[id],.vs-texte h3[id]')), ici = null;
  [].forEach.call(S.querySelectorAll('a'), function (a) { liens[decodeURIComponent(a.hash.slice(1))] = a; });
  S.classList.add('suit');
  function marque() {
    /* le dernier titre passé sous le haut de l'écran ; avant le premier,
       la première partie s'annonce sans être marquée */
    var haut = innerHeight * .3, vu = null;
    for (var i = 0; i < titres.length; i++) { if (titres[i].getBoundingClientRect().top <= haut) vu = titres[i]; else break; }
    if (vu === ici && ici) return;
    ici = vu;
    [].forEach.call(S.querySelectorAll('.ici,.ouverte'), function (x) { x.classList.remove('ici', 'ouverte'); });
    [].forEach.call(S.querySelectorAll('[aria-current]'), function (x) { x.removeAttribute('aria-current'); });
    var a = liens[(vu || titres[0]).id];
    if (!a) return;
    if (vu) { a.classList.add('ici'); a.setAttribute('aria-current', 'location'); }
    var li = a.parentNode; while (li.parentNode.parentNode !== S) li = li.parentNode.parentNode;
    li.classList.add('ouverte');
  }
  /* les titres disent eux-mêmes quand ils entrent ou sortent du tiers haut
     de l'écran : rien ne se mesure pendant le défilement */
  var o = new IntersectionObserver(marque, { rootMargin: '0px 0px -70% 0px' });
  titres.forEach(function (t) { o.observe(t); });
  marque();
})();
