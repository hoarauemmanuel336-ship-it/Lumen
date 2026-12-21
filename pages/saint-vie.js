/* ════════════════════════════════════════════════════════════════════
   LUMEN — LA VIE D'UN SAINT : le sommaire qui suit la lecture
   Le sommaire est écrit dans la page (fabrication/saints.js) et mène à
   chaque partie sans ce script. Ici, il marque la partie où l'on lit
   (Emmanuel : « inspire-toi des pages Grokipedia »). Sur ordinateur, il est
   à gauche du texte ; sur téléphone, une ligne sous la barre du haut l'ouvre.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var S = document.getElementById('vs-som');
  if (!S || !window.IntersectionObserver) return;
  var liens = {}, titres = [].slice.call(document.querySelectorAll('.vs-texte h2[id]')), ici = null;
  [].forEach.call(S.querySelectorAll('a'), function (a) { liens[decodeURIComponent(a.hash.slice(1))] = a; });

  /* TÉLÉPHONE, TABLETTE ET TOUTE PETITE FENÊTRE : LA LIGNE DU SOMMAIRE
     La page n'y montre pas le sommaire (Emmanuel n'en veut pas sous le nom
     du saint). Une ligne sous la barre du haut porte « Sommaire », puis le
     nom de la partie en cours ; la toucher l'ouvre. Elle est posée dans la barre elle-même, si
     bien qu'elle la suit quand la barre se range. */
  var lieu = null, tete = document.querySelector('header');
  if (tete) (function () {
    var L = document.createElement('div'); L.className = 'vs-lieu';
    L.innerHTML = '<button type="button" aria-expanded="false" aria-controls="vs-lieu-som"><span>Sommaire</span>'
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
    lieu = function (t) { nom.textContent = t && liens[t.id] ? liens[t.id].textContent : 'Sommaire'; };
  })();
  function marque() {
    /* le dernier titre passé sous le haut de l'écran ; avant le premier,
       rien n'est marqué */
    var haut = innerHeight * .3, vu = null;
    for (var i = 0; i < titres.length; i++) { if (titres[i].getBoundingClientRect().top <= haut) vu = titres[i]; else break; }
    if (vu === ici && ici) return;
    ici = vu;
    [].forEach.call(S.querySelectorAll('.ici'), function (x) { x.classList.remove('ici'); });
    [].forEach.call(S.querySelectorAll('[aria-current]'), function (x) { x.removeAttribute('aria-current'); });
    var a = vu && liens[vu.id];
    if (a) { a.classList.add('ici'); a.setAttribute('aria-current', 'location'); }
    if (lieu) lieu(vu);
  }
  /* les titres disent eux-mêmes quand ils passent au-dessus ou au-dessous du
     tiers haut de l'écran : rien ne se mesure pendant le défilement. La zone
     observée n'a pas de fin vers le haut, pour qu'un titre sauté d'un coup
     (barre de défilement, touche Fin) compte aussi comme passé. */
  var o = new IntersectionObserver(marque, { rootMargin: '1000000px 0px -70% 0px' });
  titres.forEach(function (t) { o.observe(t); });
  marque();
})();
