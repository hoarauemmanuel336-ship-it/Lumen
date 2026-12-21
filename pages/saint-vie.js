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

  /* PAGE ÉTROITE ET TÉLÉPHONE : LA LIGNE QUI DIT OÙ L'ON EST
     Le sommaire y est en haut de la page, et se perd de vue dès qu'on lit.
     Une ligne sous la barre du haut porte le nom de la section en cours ; la
     toucher ouvre le sommaire entier, sections comprises. Elle est posée dans
     la barre elle-même, si bien qu'elle la suit quand la barre se range. */
  var lieu = null, tete = document.querySelector('header');
  if (tete) (function () {
    var L = document.createElement('div'); L.className = 'vs-lieu'; L.hidden = true;
    L.innerHTML = '<button type="button" aria-expanded="false" aria-controls="vs-lieu-som"><span></span>'
      + '<svg viewBox="0 0 12 8" width="12" height="8" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>'
      + '<nav id="vs-lieu-som" aria-label="Sommaire" hidden></nav>';
    var B = L.firstChild, N = L.lastChild, nom = B.firstChild;
    N.appendChild(S.querySelector('ul').cloneNode(true));
    tete.appendChild(L);
    function ouvre(o) {
      N.hidden = !o; B.setAttribute('aria-expanded', o ? 'true' : 'false');
      document.documentElement.classList.toggle('vs-lieu-ouvert', o);
      if (!o) return;
      [].forEach.call(N.querySelectorAll('a'), function (a) { a.classList.toggle('ici', !!ici && decodeURIComponent(a.hash.slice(1)) === ici.id); });
      var a = N.querySelector('.ici');
      if (a) N.scrollTop = a.offsetTop - N.clientHeight / 2;
    }
    B.addEventListener('click', function () { ouvre(N.hidden); });
    N.addEventListener('click', function (e) { if (e.target.closest('a')) ouvre(false); });
    document.addEventListener('click', function (e) { if (!N.hidden && !L.contains(e.target)) ouvre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !N.hidden) { ouvre(false); B.focus(); } });
    lieu = function (t) { L.hidden = !t; if (t) nom.textContent = t.textContent; else ouvre(false); };
  })();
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
    if (lieu) lieu(vu);
    var li = a.parentNode; while (li.parentNode.parentNode !== S) li = li.parentNode.parentNode;
    li.classList.add('ouverte');
  }
  /* les titres disent eux-mêmes quand ils entrent ou sortent du tiers haut
     de l'écran : rien ne se mesure pendant le défilement */
  var o = new IntersectionObserver(marque, { rootMargin: '0px 0px -70% 0px' });
  titres.forEach(function (t) { o.observe(t); });
  marque();
})();
