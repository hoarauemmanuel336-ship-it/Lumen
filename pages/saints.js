/* ════════════════════════════════════════════════════════════════════
   LUMEN — LES SAINTS : le saint du jour, les époques et la recherche
   La liste est écrite dans la page par la fabrication (fabrication/
   saints.js) : elle se lit sans attendre le serveur. Ici, trois choses :
   · le saint du jour : sa vie, si le site l'a et que sa fête tombe
     aujourd'hui ; sinon la notice du jour de l'accueil (/api/saint/) ;
     sinon, un jour sans saint, la prochaine fête parmi les vies du site.
     À la souris, passer sur un nom de la liste montre ce saint à sa place,
     le temps du survol ;
   · l'époque affichée : au départ, celle du saint fêté aujourd'hui ou de la
     prochaine fête ; ensuite celle qu'on a choisie, gardée le temps de la
     visite pour la retrouver au retour d'une vie ;
   · le champ, qui cherche dans toutes les époques, sans tenir compte des
     accents.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var J = document.getElementById('st-jour'), V = window.LV_VIES || [], S = document.querySelector('.st'), LISTE = document.querySelector('.st-liste');
  if (!J || !LISTE) return;
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function typo(s) { return s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’'); }
  function mis(s) { return esc(typo(s)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function quand(f) { var p = f.split('-'), j = +p[1]; return (j === 1 ? '1er' : j) + ' ' + MOIS[+p[0] - 1]; }

  /* ── LE SAINT DU JOUR ── */
  var d = new Date(), md = deux(d.getMonth() + 1) + '-' + deux(d.getDate());
  var tri = V.slice().sort(function (a, b) { return a.f < b.f ? -1 : 1; });
  var duJour = V.filter(function (x) { return x.f === md; })[0], suivante = tri.filter(function (x) { return x.f > md; })[0] || tri[0];
  /* ce que le bloc montre hors survol */
  var base = '';
  function pose(h) { base = h; J.innerHTML = h; }

  function vie(v, titre) {
    return '<p class="st-etiq">' + titre + '</p><a class="st-j" href="/saints/' + v.s + '.html">'
      + '<picture><source media="(max-width:900px)" srcset="' + v.v + '"><img class="st-j-img" src="' + (v.g || v.v) + '" alt=""></picture>'
      + '<h2 class="st-j-nom">' + esc(v.n) + '</h2>' + (v.q ? '<p class="st-j-q">' + v.q + '</p>' : '')
      + '<p class="st-j-txt">' + esc(v.r) + '</p><span class="st-suite">Lire sa vie ›</span></a>';
  }
  function prochaine() { if (suivante) pose(vie(suivante, 'Prochaine fête : le ' + quand(suivante.f))); else J.hidden = true; }

  var N = null;
  function notices(i) {
    var x = N.notices[i], im = x.image && x.image.fichier, plus = N.notices.length > 1;
    pose('<p class="st-etiq">' + (N.genre === 'fete' ? 'La fête du jour' : plus ? 'Les saints du jour' : 'Le saint du jour') + '</p>'
      + (plus ? '<div class="st-noms">' + N.notices.map(function (y, k) { return '<button type="button" data-n="' + k + '" aria-pressed="' + (k === i) + '">' + esc(typo(y.nom)) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="st-j replie">' + (im ? '<picture><img class="st-j-img" src="/api/saint/' + esc(im) + '" alt=""></picture>' : '')
      + '<h2 class="st-j-nom">' + esc(typo(x.nom)) + '</h2>'
      + String(x.texte || '').split(/\n\s*\n/).map(function (p) { return '<p class="st-j-txt saint-t">' + mis(p.trim()) + '</p>'; }).join('')
      + '<button type="button" class="st-suite" aria-expanded="false">Lire la suite ›</button>'
      + (im ? '<p class="st-credit">Image : ' + esc([x.image.auteur, x.image.licence].filter(Boolean).join(', '))
        + (/^https:\/\//.test(x.image.source || '') ? ', <a href="' + esc(x.image.source) + '" rel="noopener">Wikimedia Commons</a>' : '') + '</p>' : '')
      + '</div>');
  }
  J.addEventListener('click', function (e) {
    var n = e.target.closest('.st-noms button'), b = e.target.closest('button.st-suite');
    if (n) { notices(+n.getAttribute('data-n')); J.querySelector('.st-noms [aria-pressed=true]').focus(); }
    if (!b) return;
    var o = !b.parentNode.classList.toggle('replie');
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    b.textContent = o ? 'Replier' : 'Lire la suite ›';
  });
  if (duJour) pose(vie(duJour, 'Le saint du jour'));
  else fetch('/api/saint/' + d.getFullYear() + '-' + md).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
    if (n && n.notices && n.notices.length) { N = n; notices(0); } else prochaine();
  }).catch(prochaine);

  /* Le survol d'un nom, sur ordinateur seulement. Une notice qu'on a dépliée
     reste sous les yeux : le survol ne la remplace pas. Le court délai évite
     que le bloc change à chaque nom traversé. */
  if (window.matchMedia && matchMedia('(min-width:901px) and (hover:hover) and (pointer:fine)').matches) {
    var att = 0, vu = '';
    var montre = function (s) {
      clearTimeout(att);
      att = setTimeout(function () {
        if (s === vu || J.querySelector('.st-j:not(.replie):not(a)')) return;
        var v = V.filter(function (x) { return x.s === s; })[0];
        vu = s; J.innerHTML = v ? vie(v, v === duJour ? 'Le saint du jour' : 'Fête le ' + quand(v.f)) : base;
      }, s ? 90 : 260);
    };
    LISTE.addEventListener('mouseover', function (e) { var a = e.target.closest('.st-l'); if (a) montre(a.getAttribute('data-s')); });
    LISTE.addEventListener('mouseleave', function () { montre(''); });
  }

  /* ── LES ÉPOQUES ── */
  var E = [].slice.call(document.querySelectorAll('.st-epoque')), B = [].slice.call(document.querySelectorAll('.st-epoques button')), T = document.querySelector('.st-tour-nom');
  var C = document.getElementById('st-cherche'), R = document.getElementById('st-rien');
  function cle(s) { return s.getAttribute('data-e'); }
  function garde(e) { try { sessionStorage.setItem('lv_saints_epoque', e); } catch (x) {} }
  var ici = '';
  try { ici = sessionStorage.getItem('lv_saints_epoque') || ''; } catch (x) {}
  if (!E.some(function (s) { return cle(s) === ici; })) ici = ((duJour || suivante) && (duJour || suivante).e) || (E[0] && cle(E[0]));

  /* « francois » trouve « François », « st » vaut « saint » */
  function plat(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\bste\b/g, 'sainte').replace(/\bst\b/g, 'saint').trim(); }
  var L = [].map.call(document.querySelectorAll('.st-epoque li'), function (li) { return { li: li, t: plat(li.querySelector('.st-l-nom').textContent) }; });

  function montreListe() {
    var mots = plat(C.value).split(' ').filter(Boolean), q = mots.length > 0, vus = 0;
    S.classList.toggle('cherche', q);
    L.forEach(function (x) { var ok = mots.every(function (m) { return x.t.indexOf(m) >= 0; }); x.li.hidden = !ok; if (ok) vus++; });
    E.forEach(function (s) { s.hidden = q ? !s.querySelector('li:not([hidden])') : cle(s) !== ici; });
    B.forEach(function (b) { b.setAttribute('aria-pressed', !q && cle(b) === ici ? 'true' : 'false'); });
    var b = B.filter(function (x) { return cle(x) === ici; })[0];
    T.innerHTML = q ? 'Toutes les époques' : b ? b.innerHTML : '';
    R.hidden = vus > 0;
  }
  function va(e) { ici = e; garde(e); C.value = ''; montreListe(); }
  B.forEach(function (b) { b.addEventListener('click', function () { va(cle(b)); }); });
  document.querySelector('.st-tour').addEventListener('click', function (e) {
    var b = e.target.closest('button'), n = B.length, i = B.map(cle).indexOf(ici);
    if (b) va(cle(B[(i + (+b.getAttribute('data-pas')) + n) % n]));
  });
  /* une vie ouverte depuis une recherche : on retrouvera son époque */
  LISTE.addEventListener('click', function (e) { var a = e.target.closest('.st-l'); if (a) garde(cle(a.closest('.st-epoque'))); });
  C.addEventListener('input', montreListe);
  montreListe();
  /* une page rouverte par le navigateur retrouve parfois le mot écrit */
  window.addEventListener('pageshow', montreListe);
})();
