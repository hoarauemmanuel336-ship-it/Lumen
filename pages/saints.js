/* ════════════════════════════════════════════════════════════════════
   LUMEN — LES SAINTS : le saint du jour et la recherche par nom
   La liste est écrite dans la page par la fabrication (fabrication/
   saints.js) : elle se lit sans attendre le serveur. Ici, deux choses :
   · en tête, le saint du jour : sa vie, si le site l'a et que sa fête tombe
     aujourd'hui ; sinon la notice du jour de l'accueil (/api/saint/) ;
     sinon, un jour sans saint, la prochaine fête parmi les vies du site ;
   · le champ qui filtre la liste, sans tenir compte des accents.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var J = document.getElementById('st-jour'), V = window.LV_VIES || [];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function typo(s) { return s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’'); }
  function mis(s) { return esc(typo(s)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>'); }

  function vie(v, titre) {
    return '<p class="st-etiq">' + titre + '</p><a class="st-j" href="/saints/' + v.s + '.html">'
      + '<img class="st-j-img" src="' + v.v + '" alt="" width="104" height="128">'
      + '<h2 class="st-j-nom">' + esc(v.n) + '</h2><p class="st-j-txt">' + esc(v.r) + '</p><span class="st-suite">Lire sa vie ›</span></a>';
  }
  function prochaine(md) {
    var tri = V.slice().sort(function (a, b) { return a.f < b.f ? -1 : 1; });
    var v = tri.filter(function (x) { return x.f > md; })[0] || tri[0];
    if (!v) { J.hidden = true; return; }
    var p = v.f.split('-'), j = +p[1];
    J.innerHTML = vie(v, 'Prochaine fête : le ' + (j === 1 ? '1er' : j) + ' ' + MOIS[+p[0] - 1]);
  }
  function notices(n) {
    var fete = n.genre === 'fete', plus = n.notices.length > 1;
    J.innerHTML = '<p class="st-etiq">' + (fete ? 'La fête du jour' : plus ? 'Les saints du jour' : 'Le saint du jour') + '</p>'
      + n.notices.map(function (x) {
        var im = x.image && x.image.fichier;
        return '<div class="st-j replie">' + (im ? '<img class="st-j-img" src="/api/saint/' + esc(im) + '" alt="" width="104" height="128">' : '')
          + '<h2 class="st-j-nom">' + esc(typo(x.nom)) + '</h2>'
          + String(x.texte || '').split(/\n\s*\n/).map(function (p) { return '<p class="st-j-txt saint-t">' + mis(p.trim()) + '</p>'; }).join('')
          + '<button type="button" class="st-suite" aria-expanded="false">Lire la suite ›</button>'
          + (im ? '<p class="st-credit">Image : ' + esc([x.image.auteur, x.image.licence].filter(Boolean).join(', '))
            + (/^https:\/\//.test(x.image.source || '') ? ', <a href="' + esc(x.image.source) + '" rel="noopener">Wikimedia Commons</a>' : '') + '</p>' : '')
          + '</div>';
      }).join('');
  }
  J.addEventListener('click', function (e) {
    var b = e.target.closest('button.st-suite');
    if (!b) return;
    var o = !b.parentNode.classList.toggle('replie');
    b.setAttribute('aria-expanded', o ? 'true' : 'false');
    b.textContent = o ? 'Replier' : 'Lire la suite ›';
  });

  var d = new Date(), md = deux(d.getMonth() + 1) + '-' + deux(d.getDate());
  var duJour = V.filter(function (x) { return x.f === md; })[0];
  if (duJour) J.innerHTML = vie(duJour, 'Le saint du jour');
  else fetch('/api/saint/' + d.getFullYear() + '-' + md).then(function (r) { return r.ok ? r.json() : null; }).then(function (n) {
    if (n && n.notices && n.notices.length) notices(n); else prochaine(md);
  }).catch(function () { prochaine(md); });

  /* « francois » trouve « François », « st » vaut « saint » */
  function plat(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\bste\b/g, 'sainte').replace(/\bst\b/g, 'saint').trim(); }
  var C = document.getElementById('st-cherche'), R = document.getElementById('st-rien');
  var L = [].map.call(document.querySelectorAll('.st-epoque li'), function (li) { return { li: li, t: plat(li.querySelector('.st-l-nom').textContent) }; });
  C.addEventListener('input', function () {
    var mots = plat(C.value).split(' ').filter(Boolean), vus = 0;
    L.forEach(function (x) { var ok = mots.every(function (m) { return x.t.indexOf(m) >= 0; }); x.li.hidden = !ok; if (ok) vus++; });
    [].forEach.call(document.querySelectorAll('.st-epoque'), function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
    R.hidden = vus > 0;
  });
})();
