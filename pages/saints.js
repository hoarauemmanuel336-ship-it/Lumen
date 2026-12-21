/* ════════════════════════════════════════════════════════════════════
   LUMEN — LES SAINTS : le saint du jour et les époques
   La liste est écrite dans la page par la fabrication (fabrication/
   saints.js) : elle se lit sans attendre le serveur. Ici, deux choses :
   · le saint du jour : sa vie, si le site l'a et que sa fête tombe
     aujourd'hui ; sinon la notice du jour de l'accueil (/api/saint/) ;
     sinon, un jour sans saint, la prochaine fête parmi les vies du site. Il
     reste en place quand la souris passe sur la liste (Emmanuel a refusé
     qu'un nom survolé le remplace) ;
   · l'époque affichée : au départ, celle du saint fêté aujourd'hui ou de la
     prochaine fête ; ensuite celle qu'on a choisie, gardée le temps de la
     visite pour la retrouver au retour d'une vie.
   Un saint se cherche par la loupe de la barre du haut (commun/saints.js).
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var J = document.getElementById('st-jour'), V = window.LV_VIES || [];
  if (!J) return;
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function typo(s) { return s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’'); }
  function mis(s) { return esc(typo(s)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function quand(f) { var p = f.split('-'), j = +p[1]; return (j === 1 ? '1<sup>er</sup>' : j) + ' ' + MOIS[+p[0] - 1]; }

  /* ── LE SAINT DU JOUR ── */
  var d = new Date(), md = deux(d.getMonth() + 1) + '-' + deux(d.getDate());
  var tri = V.slice().sort(function (a, b) { return a.f < b.f ? -1 : 1; });
  var duJour = V.filter(function (x) { return x.f === md; })[0], suivante = tri.filter(function (x) { return x.f > md; })[0] || tri[0];

  function vie(v, titre) {
    return '<p class="st-etiq">' + titre + '</p><a class="st-j" href="/saints/' + v.s + '.html">'
      + '<picture><source media="(max-width:900px)" srcset="' + v.v + '"><img class="st-j-img" src="' + (v.g || v.v) + '" alt=""></picture>'
      + '<h2 class="st-j-nom">' + esc(v.n) + '</h2>' + (v.q ? '<p class="st-j-q">' + v.q + '</p>' : '')
      + '<p class="st-j-txt">' + esc(v.r) + '</p><span class="st-suite">Lire sa vie ›</span></a>';
  }
  function prochaine() { if (suivante) J.innerHTML = vie(suivante, 'Prochaine fête : le ' + quand(suivante.f)); else J.hidden = true; }

  var N = null;
  function notices(i) {
    var x = N.notices[i], im = x.image && x.image.fichier, plus = N.notices.length > 1;
    J.innerHTML = '<p class="st-etiq">' + (N.genre === 'fete' ? 'La fête du jour' : plus ? 'Les saints du jour' : 'Le saint du jour') + '</p>'
      + (plus ? '<div class="st-noms">' + N.notices.map(function (y, k) { return '<button type="button" data-n="' + k + '" aria-pressed="' + (k === i) + '">' + esc(typo(y.nom)) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="st-j replie">' + (im ? '<picture><img class="st-j-img" src="/api/saint/' + esc(im) + '" alt=""></picture>' : '')
      + '<h2 class="st-j-nom">' + esc(typo(x.nom)) + '</h2>'
      + String(x.texte || '').split(/\n\s*\n/).map(function (p) { return '<p class="st-j-txt saint-t">' + mis(p.trim()) + '</p>'; }).join('')
      + '<button type="button" class="st-suite" aria-expanded="false">Lire la suite ›</button>'
      + (im ? '<p class="st-credit">Image : ' + esc([x.image.auteur, x.image.licence].filter(Boolean).join(', '))
        + (/^https:\/\//.test(x.image.source || '') ? ', <a href="' + esc(x.image.source) + '" rel="noopener">Wikimedia Commons</a>' : '') + '</p>' : '')
      + '</div>';
  }
  J.addEventListener('click', function (e) {
    var n = e.target.closest('.st-noms button'), b = e.target.closest('button.st-suite');
    if (n) { notices(+n.getAttribute('data-n')); J.querySelector('.st-noms [aria-pressed=true]').focus(); }
    if (!b) return;
    var o = !b.parentNode.classList.toggle('replie');
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    b.textContent = o ? 'Replier' : 'Lire la suite ›';
  });
  if (duJour) J.innerHTML = vie(duJour, 'Le saint du jour');
  else fetch('/api/saint/' + d.getFullYear() + '-' + md).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
    if (n && n.notices && n.notices.length) { N = n; notices(0); } else prochaine();
  }).catch(prochaine);

  /* ── LES ÉPOQUES ── */
  var E = [].slice.call(document.querySelectorAll('.st-epoque')), B = [].slice.call(document.querySelectorAll('.st-epoques button')), T = document.querySelector('.st-tour-nom');
  function cle(s) { return s.getAttribute('data-e'); }
  function garde(e) { try { sessionStorage.setItem('lv_saints_epoque', e); } catch (x) {} }
  var ici = '';
  try { ici = sessionStorage.getItem('lv_saints_epoque') || ''; } catch (x) {}
  if (!E.some(function (s) { return cle(s) === ici; })) ici = ((duJour || suivante) && (duJour || suivante).e) || (E[0] && cle(E[0]));

  function montreListe() {
    E.forEach(function (s) { s.hidden = cle(s) !== ici; if (!s.hidden && T) T.innerHTML = s.querySelector('h2').innerHTML; });
    B.forEach(function (b) { b.setAttribute('aria-pressed', cle(b) === ici ? 'true' : 'false'); });
  }
  function va(e) { ici = e; garde(e); montreListe(); }
  B.forEach(function (b) { b.addEventListener('click', function () { va(cle(b)); }); });
  document.querySelector('.st-tour').addEventListener('click', function (e) {
    var b = e.target.closest('button'), n = B.length, i = B.map(cle).indexOf(ici);
    if (b) va(cle(B[(i + (+b.getAttribute('data-pas')) + n) % n]));
  });
  montreListe();
})();
