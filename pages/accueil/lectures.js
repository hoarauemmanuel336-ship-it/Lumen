  /* ───────── Les lectures ───────── */
  var LIV = {
    Gn: 'Genèse', Ex: 'Exode', Lv: 'Lévitique', Nb: 'Nombres', Dt: 'Deutéronome', Jos: 'Josué', Jg: 'Juges', Rt: 'Ruth',
    '1S': '1 Samuel', '2S': '2 Samuel', '1R': '1 Rois', '2R': '2 Rois', '1Ch': '1 Chroniques', '2Ch': '2 Chroniques',
    Esd: 'Esdras', Ne: 'Néhémie', Tb: 'Tobie', Jdt: 'Judith', Est: 'Esther', '1M': '1 Maccabées', '2M': '2 Maccabées',
    Jb: 'Job', Ps: 'Psaumes', Pr: 'Proverbes', Qo: 'Ecclésiaste', Ct: 'Cantique des cantiques', Sg: 'Sagesse', Si: 'Siracide',
    Is: 'Isaïe', Jr: 'Jérémie', Lm: 'Lamentations', Ba: 'Baruch', Ez: 'Ézéchiel', Dn: 'Daniel', Os: 'Osée', Jl: 'Joël',
    Am: 'Amos', Ab: 'Abdias', Jon: 'Jonas', Mi: 'Michée', Na: 'Nahum', Ha: 'Habacuc', So: 'Sophonie', Ag: 'Aggée',
    Za: 'Zacharie', Ml: 'Malachie', Mt: 'Matthieu', Mc: 'Marc', Lc: 'Luc', Jn: 'Jean', Ac: 'Actes', Rm: 'Romains',
    '1Co': '1 Corinthiens', '2Co': '2 Corinthiens', Ga: 'Galates', Ep: 'Éphésiens', Ph: 'Philippiens', Col: 'Colossiens',
    '1Th': '1 Thessaloniciens', '2Th': '2 Thessaloniciens', '1Tm': '1 Timothée', '2Tm': '2 Timothée', Tt: 'Tite',
    Phm: 'Philémon', He: 'Hébreux', 'Hé': 'Hébreux', Jc: 'Jacques', '1P': '1 Pierre', '2P': '2 Pierre', '1Jn': '1 Jean',
    '2Jn': '2 Jean', '3Jn': '3 Jean', Jude: 'Jude', Jud: 'Jude', Ap: 'Apocalypse'
  };
  /* L'AELF écrit « Dn 12, 1-3 » ; le site écrit « Daniel 12:1-3 ». Les
     psaumes gardent la numérotation officielle de la liturgie, suivie de
     l'hébraïque entre parenthèses, « Psaume 15 (16) ». */
  function convRef(type, ref) {
    var s = String(ref || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
    /* un cantique donné comme psaume (« 1 S 2, 1 ») garde le nom de son livre */
    if (/^psaume/.test(type) && /^\d/.test(s) && !/^[1-3] ?[A-Z][a-z]{0,2} \d/.test(s)) s = 'Ps ' + s;
    var m = s.match(/^([1-3]?\s?[A-Za-zÀ-ÿ]+)\.?\s+(\d.*)$/);
    if (!m) return null;
    var ab = m[1].replace(/\s/g, ''), nom = LIV[ab];
    if (!nom) return null;
    var reste = m[2];
    var aff = reste
      .replace(/;\s*(\d+)\s*,\s*/g, '; $1:')
      .replace(/(\s[–-]\s*)(\d+)\s*,\s*(\d+)/g, '$1$2:$3')
      .replace(/^(\d+(?:\s*\(\d+\))?)\s*,\s*/, '$1:')
      .replace(/\.(?=\d)/g, ', ')
      .replace(/ ;/g, NB + ';');
    return { aff: (ab === 'Ps' ? 'Psaume' : nom) + ' ' + aff };
  }
  function nomLecture(t) {
    var m = t.match(/^lecture_(\d+)/);
    if (m) return m[1] === '1' ? 'Première lecture' : m[1] === '2' ? 'Deuxième lecture' : ordinal(+m[1]) + ' lecture';
    if (/^psaume/.test(t)) return 'Psaume';
    if (/^cantique/.test(t)) return 'Cantique';
    if (/^evangile/.test(t)) return 'Évangile';
    if (/^epitre/.test(t)) return 'Épître';
    return '';
  }
  function lectures(d) {
    var z = Z.querySelector('.lit-lect');
    if (!z) return;
    var k = cle(d), memo = null;
    try { memo = JSON.parse(localStorage.getItem('lv_liturgie') || 'null'); } catch (_) {}
    if (memo && memo.date === k && memo.lectures && memo.lectures.length && 'texte' in memo.lectures[0]) { montreLectures(z, memo); return; }
    z.innerHTML = '<span class="lv-roue petite" role="status" aria-label="Chargement"></span>';
    fetch('/api/liturgie?date=' + k).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (dd) {
      if (!dd || !dd.lectures || !dd.lectures.length) throw new Error('vide');
      if (k === cle(new Date())) { try { localStorage.setItem('lv_liturgie', JSON.stringify(dd)); } catch (_) {} }
      montreLectures(z, dd);
    }).catch(function () {
      z.innerHTML = '<p class="lit-doux">Les lectures n’ont pas pu être chargées.</p>';
    });
  }
  var LECT = [];
  function montreLectures(z, dd) {
    var h = '';
    LECT = dd.lectures;
    dd.lectures.forEach(function (l, i) {
      var nom = nomLecture(l.type), r = convRef(l.type, l.ref);
      if (!nom) return;
      /* une lecture dont le texte est arrivé est une rangée entière à
         toucher, terminée par un chevron */
      h += l.texte ? '<button type="button" class="lit-rang lit-lu" data-i="' + i + '"><span class="lit-mot">' + nom + '</span><span class="lit-val">' + esc(r ? r.aff : l.ref) + '</span>' + IC_CHEVD + '</button>'
             : '<div class="lit-rang"><span class="lit-mot">' + nom + '</span><span class="lit-val">' + esc(r ? r.aff : l.ref) + '</span></div>';
    });
    z.innerHTML = h || '<p class="lit-doux">Les lectures n’ont pas pu être chargées.</p>';
  }

  /* ── le texte d'une lecture ──
     Un toucher sur une lecture ouvre son texte officiel, celui de l'AELF :
     pour tout ce qui rythme la vie de l'Église, Emmanuel veut « l'officiel »,
     et non la Bible du site. La lecture s'ouvre en pleine page et se lit
     comme un chapitre de la Bible du site (« fais ressembler ça à la bible
     du site ») : la référence en grand titre, la prose justifiée et serrée,
     les numéros de versets petits à l'accent, et les psaumes en vers, un
     bloc par verset, son numéro dans la marge. Le psaume garde son refrain,
     l'évangile son acclamation. Le texte a été nettoyé par le passage du
     site : seule la mise en forme de l'AELF y reste. */
  function typoTexte(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/[  ]+([:;!?»])/g, NB + '$1').replace(/«[  ]+/g, '«' + NB).replace(/'/g, '’');
  }
  /* Le texte de l'AELF remis en forme de la Bible du site. Les lectures et
     l'évangile sont de la prose : l'AELF les coupe en lignes courtes, faites
     pour être proclamées, qui se lisent mal à l'écran (Emmanuel : « mise en
     page désagréable à lire ») ; chaque paragraphe de l'AELF devient donc un
     paragraphe suivi, justifié, et la conclusion (« Parole du Seigneur »,
     « Acclamons la Parole de Dieu ») un paragraphe à part. Le psaume, le
     cantique, le refrain et l'acclamation (vers = vrai) gardent leurs vers :
     un paragraphe qui va à la ligne est en vers, chaque ligne qui commence
     par un numéro ouvre un nouveau verset. */
  function enBible(html, vers) {
    var t = document.createElement('template');
    t.innerHTML = html;
    var sortie = document.createElement('div');
    sortie.className = 'lb-texte' + (vers ? '' : ' lb-prose');
    [].slice.call(t.content.childNodes).forEach(function (p) {
      if (p.nodeType !== 1) return;
      var lignes = [[]];
      [].slice.call(p.childNodes).forEach(function (n) {
        if (n.nodeName === 'BR') lignes.push([]);
        else lignes[lignes.length - 1].push(n);
      });
      /* des vers : plusieurs lignes, toutes courtes ; sinon de la prose,
         une ligne de l'AELF par paragraphe */
      var longueurs = lignes.map(function (l) { return l.map(function (n) { return n.textContent; }).join('').trim().length; });
      if (!vers) {
        var par = null;
        lignes.forEach(function (l, i) {
          if (!longueurs[i]) return;
          var fin = /^[–—-]\s*(Parole du Seigneur|Acclamons la Parole)/.test(l.map(function (n) { return n.textContent; }).join('').trim());
          if (!par || fin) {
            par = document.createElement('div');
            par.className = 'lb-par' + (fin ? ' lb-fin' : '');
            sortie.appendChild(par);
          } else par.appendChild(document.createTextNode(' '));
          l.forEach(function (n) { par.appendChild(n); });
        });
        /* l'AELF met des espaces insécables en tête de ligne pour marquer
           les retraits, et des retours à la ligne jusque dans l'italique
           d'une citation : en prose, tout cela devient une simple espace */
        [].slice.call(sortie.querySelectorAll('.lb-par br')).forEach(function (b) { b.parentNode.replaceChild(document.createTextNode(' '), b); });
        [].slice.call(sortie.querySelectorAll('.lb-par')).forEach(function (q) {
          var w = document.createTreeWalker(q, NodeFilter.SHOW_TEXT), t, tous = [];
          while ((t = w.nextNode())) tous.push(t);
          tous.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/[\s\u00a0\u202f]+/g, ' '); });
          if (tous.length) tous[0].nodeValue = tous[0].nodeValue.replace(/^ +/, '');
        });
        return;
      }
      if (lignes.length < 2 || Math.max.apply(null, longueurs) > 110) {
        lignes.forEach(function (l, i) {
          if (!longueurs[i]) return;
          var par = document.createElement('div');
          par.className = 'lb-par';
          l.forEach(function (n) { par.appendChild(n); });
          sortie.appendChild(par);
        });
        return;
      }
      var bloc = null, premier = true;
      lignes.forEach(function (l) {
        while (l.length && l[0].nodeType === 3 && !l[0].nodeValue.trim()) l.shift();
        if (!l.length) return;
        var num = l[0].nodeType === 1 && l[0].classList && l[0].classList.contains('vn');
        if (!bloc || num) {
          bloc = document.createElement('div');
          bloc.className = 'lb-po' + (premier ? ' lb-sent' : '');
          premier = false;
          sortie.appendChild(bloc);
        }
        var li = document.createElement('span');
        li.className = 'lb-li';
        l.forEach(function (n) { li.appendChild(n); });
        if (num && li.firstChild.nextSibling && li.firstChild.nextSibling.nodeType === 3) li.firstChild.nextSibling.nodeValue = li.firstChild.nextSibling.nodeValue.replace(/^\s+/, '');
        bloc.appendChild(li);
      });
    });
    numeros(sortie);
    return sortie;
  }
  function numeros(racine) {
    [].slice.call(racine.querySelectorAll('span.vn')).forEach(function (s) {
      var sup = document.createElement('sup');
      sup.className = 'lb-vn';
      sup.textContent = s.textContent.trim();
      s.parentNode.replaceChild(sup, s);
      var n = sup.nextSibling;
      if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s+/, '');
    });
  }
  function fenLecture() {
    var f = document.querySelector('.lect-vue');
    if (f) return f;
    f = document.createElement('div');
    f.className = 'lect-vue';
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    f.setAttribute('aria-labelledby', 'lect-vue-t');
    f.innerHTML = '<button type="button" class="lect-x" aria-label="Fermer">' + IC_X + '</button>'
      + '<div class="lect-col"><div class="lect-nav pg-ongs"></div><h2 class="lect-titre" id="lect-vue-t"></h2><p class="lect-vv"></p>'
      + '<div class="lect-corps"></div>'
      + '<p class="lect-source">Traduction liturgique officielle (AELF).</p></div>';
    document.body.appendChild(f);
    f.querySelector('.lect-x').addEventListener('click', fermeLecture);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && f.classList.contains('on')) fermeLecture(); });
    return f;
  }
  /* ce que partagent les pages pleines de l'accueil : la rangée d'onglets,
     le titre de section en italique crème, comme dans les vies des saints,
     et une ligne à deux colonnes qui se rejoignent au milieu de la page */
  function onglets(l) {
    return l.map(function (x) { return '<button type="button" class="pg-ong' + (x[2] ? ' on' : '') + '" ' + x[1] + (x[2] ? ' aria-current="true"' : '') + '>' + x[0] + '</button>'; }).join('');
  }
  function rangee(l, dit) { return '<div class="pg-ongs" role="group" aria-label="' + esc(dit) + '">' + onglets(l) + '</div>'; }
  /* le chevron suit toujours le dernier mot, jamais seul à la ligne */
  function chev(t) { return t.replace(/(\S+)$/, '<span class="pg-uni">$1' + IC_CHEVD + '</span>'); }
  function sect(t) { return '<h3 class="pg-s">' + esc(typo(t)) + '</h3>'; }
  function ligne(g, d, ici) { return '<div class="pg-l' + (ici ? ' ici' : '') + '"><span class="pg-g">' + g + '</span><span class="pg-d">' + d + '</span></div>'; }
  /* un onglet hors de l'écran, sur téléphone, est amené au milieu de sa rangée */
  function centreOngs(f) {
    [].forEach.call(f.querySelectorAll('.pg-ongs'), function (r) {
      var b = r.querySelector('.on');
      if (b && r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2;
    });
  }
  function montreFen(f) {
    typoTexte(f);
    f.classList.add('on');
    f.scrollTop = 0;
    centreOngs(f);
    document.documentElement.style.overflow = 'hidden';
    f.querySelector('.lect-x').focus();
  }
  function ouvreLecture(l) {
    var f = fenLecture(), r = convRef(l.type, l.ref), c = f.querySelector('.lect-corps');
    f.classList.remove('grand', 'chapelet', 'aide');
    /* les lectures du jour, en onglets : on passe de l'une à l'autre sans
       fermer la page */
    var dites = LECT.filter(function (x) { return x.texte && nomLecture(x.type); });
    f.querySelector('.lect-nav').innerHTML = dites.length > 1 ? onglets(dites.map(function (x) { return [esc(nomLecture(x.type)), 'data-lect="' + LECT.indexOf(x) + '"', x === l]; })) : '';
    ecouteZones(f);
    /* en titre, le livre et le chapitre, comme dans la Bible du site ; les
       versets lus dessous, en petit */
    var ref = r ? r.aff : l.ref, m = ref.match(/^(.+?\d+(?: \(\d+\))?):([^:;]+)$/);
    f.querySelector('.lect-titre').textContent = m ? m[1] : ref;
    f.querySelector('.lect-vv').textContent = m ? 'versets ' + m[2] : '';
    c.innerHTML = (l.intro ? '<p class="lect-intro">' + esc(l.intro) + '</p>' : '')
      /* l'AELF met parfois déjà ses guillemets autour du titre : on les
         retire avant de poser les nôtres, pour ne pas les doubler */
      + (l.titre ? '<p class="lect-sous">« ' + esc(String(l.titre).replace(/^\s*[«"“]\s*|\s*[»"”]\s*$/g, '')) + ' »</p>' : '');
    [['Refrain', l.refrain, ''], ['Acclamation', l.verset, l.refVerset]].forEach(function (x) {
      if (!x[1]) return;
      var d = document.createElement('div');
      d.className = 'lect-refrain';
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', x[0]);
      d.appendChild(enBible(x[1], true));
      if (x[2]) d.insertAdjacentHTML('beforeend', '<p class="lect-ref">' + esc(x[2]) + '</p>');
      c.appendChild(d);
    });
    c.appendChild(enBible(l.texte, /^(psaume|cantique)/.test(l.type)));
    f.querySelector('.lect-source').textContent = 'Traduction liturgique officielle (AELF).';
    montreFen(f);
  }
