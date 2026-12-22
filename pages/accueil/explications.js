  /* ───────── L'affichage ───────── */
  function bloc(titre, corps, id) {
    return '<section class="lit-bloc"><h2 class="lit-titre">' + titre + '</h2><div class="lit-corps' + (id ? ' ' + id : '') + '">' + corps + '</div></section>';
  }

  /* ───────── Les mots à expliquer ─────────
     Ce que le lecteur qui découvre la liturgie ne connaît pas (le rang et
     la couleur du jour, les années A, B, C, paire et impaire, le
     psautier, le jeûne et l'abstinence, l'intention du pape) porte un petit
     « i » et s'explique d'un appui, en pleine page. */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  /* L'intention que le pape confie chaque mois à l'Église : son intitulé,
     sur la ligne de l'accueil, et sa phrase entière, en tête de la page
     qu'ouvre « Intention du pape », l'un et l'autre entre guillemets, car ce
     sont les mots du pape. Les textes officiels en français de son
     Réseau mondial de prière arrivent par /api/intentions/AAAA, que le
     robot du coffre tient à jour seul, chaque année
     (.github/coffre/intentions.py) ; charge() les range ici, par mois. */
  var INTENTIONS = {};
  try { INTENTIONS = JSON.parse(localStorage.getItem('lv_intentions') || '{}') || {}; } catch (_) { INTENTIONS = {}; }
  /* ── l'année liturgique, d'Avent en Avent ──
     Elle commence au premier dimanche de l'Avent et porte le nom de
     l'année civile où elle s'achève : 2027 pour celle qui va de l'Avent
     2026 à l'Avent 2027. Son numéro donne le cycle des dimanches (le reste
     de la division par trois : 1 pour A, 2 pour B, 0 pour C) et celui des
     féries (impaire ou paire). */
  var CYCLE = ['C', 'A', 'B'];
  var EV_CYCLE = { A: 'saint Matthieu', B: 'saint Marc', C: 'saint Luc' };
  function avent(an) {
    var noel = new Date(an, 11, 25), d = noel.getDay() || 7;
    return plus(noel, -d - 21);
  }
  function anLit(d) { return d >= avent(d.getFullYear()) ? d.getFullYear() + 1 : d.getFullYear(); }
  var fmtDateLongue = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  function dateLongue(d) { return fmtDateLongue.format(d).replace(/^1 /, '1er '); }
  /* les années du cycle côte à côte, celle du jour affiché allumée : A, B
     et C avec leur évangéliste, ou l'année impaire et l'année paire avec
     leur nombre ; dessous, jusqu'à quand ou à partir de quand */
  function cycleAnnees(k) {
    var n = anLit(VU), pas = k === 'dimanches' ? 3 : 2, l = [];
    for (var i = 0; i < pas; i++) {
      var a = n + i;
      l.push({ o: pas === 3 ? CYCLE[a % 3] : (a % 2 ? 0 : 1), g: pas === 3 ? CYCLE[a % 3] : a, d: pas === 3 ? EV_CYCLE[CYCLE[a % 3]] : 'année ' + (a % 2 ? 'impaire' : 'paire'), ici: !i,
        q: i ? 'à partir du<br>' + rgTexte(dateLongue(avent(a - 1))) : 'en ce moment,<br>jusqu’au ' + rgTexte(dateLongue(plus(avent(a), -1))) });
    }
    l.sort(function (x, y) { return x.o < y.o ? -1 : 1; });
    return '<div class="pg-cycle pg-c' + pas + '">' + l.map(function (x) { return '<div' + (x.ici ? ' class="ici"' : '') + '><b>' + x.g + '</b><span class="pg-n">' + esc(x.d) + '</span><span class="pg-q">' + x.q + '</span></div>'; }).join('') + '</div>';
  }
  /* les dimanches et solennités de l'année, avec leur Évangile, que le
     robot du coffre complète chaque semaine d'après l'AELF
     (.github/coffre/dimanches.py) ; un Évangile s'ouvre dans la Bible */
  var DIMANCHES = {};
  /* le mois est déjà choisi au-dessus : la date se réduit au jour (« Dim. 6 ») */
  var fmtJourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' });
    /* un mois à la fois, choisi dans la rangée des mois ; celui du jour
     affiché est ouvert d'emblée. L'année liturgique va d'un mois de
     novembre au suivant : un mois présent deux fois porte son année. */
  var DIM = { mois: '' };
  var fmtMoisSeul = new Intl.DateTimeFormat('fr-FR', { month: 'long' });
  function dimRend(z, d, mois) {
    var ici = '', liste = [], h = '';
    d.jours.forEach(function (x) { if (deCle(x.d) <= VU) ici = x.d; var m = x.d.slice(0, 7); if (liste.indexOf(m) < 0) liste.push(m); });
    if (liste.indexOf(mois) < 0) { mois = cle(VU).slice(0, 7); if (liste.indexOf(mois) < 0) mois = liste[0]; }
    DIM.mois = mois;
    h = sect('Les dimanches et les grandes fêtes de l’année ' + d.cycle) + rangee(liste.map(function (m) {
      var dd = deCle(m + '-01'), double = liste.filter(function (y) { return y.slice(5) === m.slice(5); }).length > 1;
      return [esc(cap((double ? fmtMoisAn : fmtMoisSeul).format(dd))), 'data-mois="' + m + '"', m === mois];
    }), 'Choisir un mois');
    d.jours.forEach(function (x) {
      if (x.d.slice(0, 7) !== mois) return;
      var r = x.ev ? convRef('evangile', x.ev) : null, ouvre = r ? r.aff.replace(/\s*[;,–].*$/, '') : '';
      h += ligne(esc(cap(fmtJourCourt.format(deCle(x.d)))).replace(/ 1$/, ' 1<sup>er</sup>'), '<span class="pg-v">' + esc(typo(x.n)) + '</span>'
        + (r ? '<button type="button" class="ps-ref pg-ev" data-ref="' + esc(ouvre) + '">' + chev(esc(r.aff)) + '</button>' : '<span class="pg-ev">Évangile pas encore publié</span>'), x.d === ici);
    });
    z.innerHTML = h;
  }
  function chargeAnnee(n) {
    return DIMANCHES[n] ? Promise.resolve(DIMANCHES[n]) : fetch('/api/dimanches/' + n).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { DIMANCHES[n] = d; return d; });
  }
  function dimanches(z) {
    chargeAnnee(anLit(VU)).then(function (d) {
      if (d.jours && d.jours.length) { dimRend(z, d, ''); centreOngs(z); } else z.innerHTML = '';
    }).catch(function () { z.innerHTML = ''; });
  }
  /* le parcours de la première lecture en semaine : au Temps ordinaire,
     elle lit des livres entiers, l'un après l'autre, et ce ne sont pas les
     mêmes les années paires et impaires ; chaque livre s'ouvre dans la
     Bible, celui du jour affiché en crème */
  var fmtJourMoisCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
  function jourMois(d) { return fmtJourMoisCourt.format(d).replace(/^1 /, '1er '); }
  function semRend(z, d) {
    var vu = cle(VU), h = sect('La première lecture en semaine, année ' + (d.annee % 2 ? 'impaire' : 'paire'))
      + '<p class="pg-p">' + esc(typo('Pendant l’Avent, le temps de Noël, le Carême et le Temps pascal, les lectures des messes de semaine sont les mêmes chaque année. Au Temps ordinaire, le reste de l’année, la première lecture parcourt ces livres de la Bible, l’un après l’autre, un passage chaque jour.')) + '</p><div class="pg-blanc"></div>';
    d.parcours.forEach(function (p, i) {
      if (i && deCle(p.du) - deCle(d.parcours[i - 1].au) > 10 * 864e5) h += '<p class="pg-coupe">' + esc('Carême et Temps pascal') + '</p>';
      var m = String(p.ref).replace(/\s+/g, ' ').match(/^([1-3]?\s?[A-Za-zÀ-ÿ]+)\.?\s+(\d+)/), nom = m && LIV[m[1].replace(/\s/g, '')];
      if (!nom) return;
      h += ligne(rgTexte(jourMois(deCle(p.du)) + (p.au !== p.du ? ' – ' + jourMois(deCle(p.au)) : '')), '<button type="button" class="ps-ref" data-ref="' + esc(nom + ' ' + m[2]) + '">' + chev(esc(nom)) + '</button>', p.du <= vu && vu <= p.au);
    });
    if (!d.complet) h += '<p class="pg-fin">' + esc(typo('La suite de l’année paraîtra au fil des semaines, quand l’AELF l’aura publiée.')) + '</p>';
    z.innerHTML = h;
  }
  function semaines(z) {
    chargeAnnee(anLit(VU)).then(function (d) {
      if (d.parcours && d.parcours.length) semRend(z, d); else z.innerHTML = '';
    }).catch(function () { z.innerHTML = ''; });
  }


  var MOTS = {
    'rang:Solennité': 'Le plus haut rang des célébrations : les plus grandes fêtes de l’année, comme Noël, Pâques ou l’Assomption.',
    'rang:Fête': 'Le deuxième rang des célébrations, après les solennités : par exemple les apôtres, ou certaines fêtes du Christ et de la Vierge.',
    'rang:Mémoire': 'Un saint que toute l’Église fête ce jour-là, plus simplement qu’une fête.',
    'rang:Mémoire facultative': 'Un saint que chaque prêtre ou chaque communauté est libre de fêter ce jour-là.',
    'rang:Férie': 'Un jour de semaine sans fête particulière : la messe et les prières de la journée suivent simplement la période de l’année où l’on se trouve, comme l’Avent ou le Temps ordinaire.',
    'rang:Dimanche': 'Le jour de la Résurrection du Christ, la plus ancienne des fêtes chrétiennes, où les catholiques participent à la messe.',
    couleur: 'La couleur des vêtements du prêtre à la messe, qui dit le sens du jour.',
    psautier: 'Les psaumes sont les 150 prières, souvent chantées, du livre des Psaumes, dans la Bible. L’Église les prie chaque jour dans la Liturgie des Heures, ses moments de prière répartis sur la journée, du matin au soir. Pour les prier tous, elle les répartit sur quatre semaines, qui recommencent sans cesse : c’est le psautier.',
    dimanches: 'À la messe du dimanche, on lit plusieurs passages de la Bible, dont un passage de l’un des quatre Évangiles. Ces lectures suivent un cycle de trois ans, et chaque année lit surtout un évangéliste ; saint Jean, le quatrième, revient chaque année, surtout en Carême et au Temps pascal. Une année du cycle commence, comme l’année liturgique, c’est-à-dire l’année de l’Église, au premier dimanche de l’Avent, le quatrième avant Noël, et non au 1er janvier.',
    semaine: 'À la messe des jours de semaine, on lit une première lecture, tirée de l’Ancien Testament ou des écrits des apôtres, puis un passage de l’Évangile. Au Temps ordinaire, la plus longue période de l’année, la première lecture suit un cycle de deux ans ; l’Évangile, lui, est le même chaque année. L’année commence au premier dimanche de l’Avent, le quatrième avant Noël, et porte le nom de l’année civile où elle s’achève.',
    obligation: 'Ce jour-là, les catholiques sont tenus de participer à la messe, sauf raison sérieuse, comme la maladie ; la messe anticipée, la veille au soir, compte aussi. C’est le cas de tous les dimanches et, en France, de quatre solennités.',
    jeune: 'L’Église demande le jeûne et l’abstinence deux jours par an : le mercredi des Cendres, qui ouvre le Carême, et le Vendredi saint, jour de la mort du Christ.',
    careme: 'Les vendredis de Carême, en mémoire de la mort du Christ, les catholiques qui le peuvent s’abstiennent de viande, sauf quand une solennité tombe ce jour-là.',
    penitence: 'Chaque vendredi, sauf quand une solennité tombe ce jour-là, l’Église demande un acte de pénitence, en mémoire de la mort du Christ. En France, chacun choisit :',
    office: 'La Liturgie des Heures est la prière de l’Église répartie sur la journée, faite surtout de psaumes. Chacun de ses moments de prière s’appelle un office.',
    intention: 'Chaque mois, le pape confie à toute l’Église une intention de prière, que reprend son Réseau mondial de prière. Beaucoup de catholiques la portent dans leur prière du mois.'
  };
  /* ── la page de chaque rang ──
     Toucher le rang du jour (« Férie », « Solennité »…) ouvre la page de ce
     rang, et chaque rang a la sienne (Emmanuel : « chaque chose doit avoir
     sa page ») : sa phrase, ce qu'il change à la messe et à l'office, des
     exemples, ce qui se passe quand il tombe le même jour qu'une autre
     célébration, parfois l'origine du mot et un verset ; en tête, les six
     rangs dans l'ordre, en onglets, celui de la page allumé. Le dimanche est placé entre la solennité et la fête, ce qui
     simplifie la table de préséance du calendrier romain : la partie
     « le même jour » de chaque page dit le reste. Les sections : [titre,
     texte], le texte pouvant porter *mot* pour un mot latin en italique. */
  var RANGS_ORDRE = ['Solennité', 'Dimanche', 'Fête', 'Mémoire', 'Mémoire facultative', 'Férie'];
  var RANGS_PAGE = {
    'Solennité': { s: [
      ['À la messe et à l’office', 'Elle commence dès la veille au soir, aux premières vêpres, comme un dimanche. À la messe, on chante le Gloria, on dit le Credo et on lit deux lectures avant l’Évangile. Plusieurs solennités ont même leur propre messe la veille au soir, comme Noël ou la Pentecôte.'],
      ['Des exemples', 'Les mystères du Christ : Noël, l’Épiphanie, l’Annonciation, Pâques, l’Ascension, la Pentecôte, la Sainte Trinité, le Saint-Sacrement, le Sacré-Cœur et le Christ Roi. La Vierge Marie : Marie, Mère de Dieu le 1er janvier, l’Assomption le 15 août, l’Immaculée Conception le 8 décembre. Les saints : saint Joseph, la Nativité de saint Jean-Baptiste, saints Pierre et Paul et la Toussaint.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Elle l’emporte sur presque tout. Seuls passent avant elle le Triduum pascal, le mercredi des Cendres, la Semaine sainte, l’octave de Pâques et les dimanches de l’Avent, du Carême et du Temps pascal. Une solennité empêchée n’est pas perdue : elle est reportée au premier jour libre. Quand le 8 décembre tombe un dimanche de l’Avent, par exemple, l’Immaculée Conception se célèbre le lundi.'],
      ['Le jour d’obligation', 'En France, quatre solennités sont des jours d’obligation, où les catholiques participent à la messe comme le dimanche : Noël, l’Ascension, l’Assomption et la Toussaint.'],
      ['D’où vient le mot', '« Solennité » vient du latin *sollemnitas* : une célébration qui revient chaque année et que l’on marque avec éclat.']
    ], v: ['Parle aux fils d’Israël et dis-leur : Voici les fêtes du Seigneur, que vous proclamerez comme de saintes assemblées ; ce sont mes fêtes.', 'Lévitique 23:2'] },
    'Dimanche': { s: [
      ['À la messe et à l’office', 'Il commence dès la veille au soir, aux premières vêpres : c’est pourquoi la messe du samedi soir compte pour le dimanche. À la messe, on dit le Credo et on lit deux lectures avant l’Évangile. On chante le Gloria, sauf pendant l’Avent et le Carême, où on le garde pour la fête qui vient. Les catholiques sont tenus de participer à la messe ce jour-là.'],
      ['Quand il tombe le même jour qu’une autre célébration', 'Un dimanche du Temps ordinaire ou du temps de Noël ne cède qu’à une solennité ou à une fête du Seigneur, qui prend alors sa place : la Présentation du Seigneur, la Transfiguration, la Croix glorieuse ou la Dédicace de la basilique du Latran. Les dimanches de l’Avent, du Carême et du Temps pascal ne cèdent à rien : une solennité qui y tombe est reportée au lendemain ou au premier jour libre.'],
      ['D’où vient le mot', '« Dimanche » vient du latin *dies dominica*, « jour du Seigneur » : le jour où le Christ est ressuscité, le premier de la semaine.']
    ], v: ['Voici le jour que le Seigneur a fait : exultons, réjouissons-nous en ce jour !', 'Psaumes 118:24'] },
    'Fête': { s: [
      ['À la messe et à l’office', 'Elle se célèbre sur la seule journée, sans premières vêpres la veille au soir. À la messe, on chante le Gloria mais on ne dit pas le Credo, et on lit une seule lecture avant l’Évangile.'],
      ['Des exemples', 'Du Christ : la Présentation du Seigneur le 2 février, la Transfiguration le 6 août, la Croix glorieuse le 14 septembre. De la Vierge Marie : la Visitation le 31 mai, sa Nativité le 8 septembre. Les apôtres et les évangélistes, saint Étienne le 26 décembre, les saints Innocents le 28 décembre, les archanges le 29 septembre.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Une fête du Seigneur qui tombe un dimanche du Temps ordinaire prend la place du dimanche et en reçoit tout : les premières vêpres, le Credo, les deux lectures. Les autres fêtes s’effacent devant le dimanche. Une fête empêchée n’est pas reportée : elle n’est pas célébrée cette année-là.']
    ] },
    'Mémoire': { s: [
      ['À la messe et à l’office', 'On fête le saint sur la journée : sa prière à la messe et à l’office, parfois des textes qui lui sont propres. Les lectures de la messe restent d’ordinaire celles du jour. On ne chante pas le Gloria et on ne dit pas le Credo.'],
      ['Des exemples', 'Sainte Thérèse de l’Enfant-Jésus le 1er octobre, saint François d’Assise le 4 octobre, saint Jean-Marie Vianney, le curé d’Ars, le 4 août.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Elle s’efface devant un rang plus haut et n’est pas reportée. Du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, une mémoire qui tombe ces jours-là n’est rappelée que par sa prière : on parle alors de commémoration.'],
      ['D’où vient le mot', '« Mémoire » vient du latin *memoria*, « souvenir » : l’Église fait mémoire du saint, elle se souvient de lui devant Dieu.']
    ] },
    'Mémoire facultative': { s: [
      ['À la messe et à l’office', 'Chaque prêtre ou chaque communauté choisit de la célébrer ou non. Si on la célèbre, elle se fait comme une mémoire ; sinon, le jour reste une férie. Quand plusieurs tombent le même jour, on n’en choisit qu’une.'],
      ['Des exemples', 'Saint Pierre Canisius le 21 décembre, saint Jean de Kenty le 23 décembre. Le samedi, quand aucune autre célébration n’est prévue, on peut aussi faire mémoire de la Vierge Marie.'],
      ['Quand elle tombe le même jour qu’une autre célébration', 'Comme la mémoire, elle s’efface devant un rang plus haut et n’est pas reportée ; du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, elle n’est rappelée que par sa prière.']
    ] },
    'Férie': { s: [
      ['À la messe et à l’office', 'La messe et l’office suivent le temps de l’année : on prend les prières et les lectures prévues pour ce jour de l’Avent, du temps de Noël, du Carême, du Temps pascal ou du Temps ordinaire. On ne dit pas le Credo, et le Gloria ne se chante que dans l’octave de Noël.'],
      ['Des féries qui comptent plus', 'Certaines féries pèsent plus lourd que les autres. Du 17 au 24 décembre, dans l’octave de Noël et pendant le Carême, on suit toujours les textes du jour, et un saint qui tombe ces jours-là n’est rappelé que par sa prière. Le mercredi des Cendres et les jours de la Semaine sainte passent même avant toutes les solennités.'],
      ['D’où vient le mot', '« Férie » vient du latin *feria*, « jour de fête » : le latin de l’Église compte les jours de la semaine à partir du dimanche, et le lundi y est la « deuxième férie », comme si chaque jour prolongeait la fête du dimanche.']
    ] }
  };
  function rgTexte(x) {
    return esc(typo(x)).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\b1er\b/g, '1<sup>er</sup>');
  }
  function rangPage(rg) {
    var r = RANGS_PAGE[rg], h = '';
    if (!r) return '';
    r.s.forEach(function (x) { h += sect(x[0]) + '<p class="pg-p">' + rgTexte(x[1]) + '</p>'; });
    if (r.v) h += '<p class="pg-verset"><em>' + esc(typo('« ' + r.v[0] + ' »')) + '</em> <strong>' + esc(r.v[1]) + '</strong></p>';
    return h;
  }
  /* ── ce que chaque explication montre, sous sa phrase ──
     Chaque page prend la forme de ce qu'elle explique (Emmanuel a choisi
     cette direction parmi trois maquettes) : les offices à leur heure, les
     couleurs en couleur, le jeûne à côté de l'abstinence… Ce que le
     dessin dit n'est pas répété par la phrase. */
  var OFFICES_PAGE = [['Laudes', 5], ['Tierce', 9], ['Sexte', 12], ['None', 15], ['Vêpres', 17], ['Complies', 20]];
  function pageOffice() {
    var o = officeDuMoment();
    function l(nom, h, dit, a, ici) {
      return '<a class="pg-o' + (ici ? ' ici' : '') + '" href="/heures.html#' + a + '"' + (ici ? ' aria-current="time"' : '') + '><span class="pg-h">' + h + '</span><span><span class="pg-n">' + nom + (ici ? '' : IC_CHEVD) + '</span><span class="pg-q">' + esc(typo(dit)) + '</span>'
        + (ici ? '<span class="pg-va">Prier maintenant' + IC_CHEVD + '</span>' : '') + '</span></a>';
    }
    return '<div class="pg-liste">' + OFFICES_PAGE.map(function (x) { return l(x[0], x[1] + NB + 'h', OFFICE_DIT[x[0]], ANCRE[x[0]], x[0] === o); }).join('')
      + l('Office des lectures', 'à toute heure', 'De longues lectures de la Bible et des auteurs chrétiens.', 'lectures', false) + '</div>';
  }
  var COULEURS = [['V', 'le Temps ordinaire'], ['P', 'l’attente et la pénitence'], ['B', 'le temps de Noël et le Temps pascal, les fêtes du Christ, de la Vierge et des saints'], ['R', 'la Passion, l’Esprit Saint et les martyrs'], ['O', 'deux dimanches de joie, en Avent et en Carême']];
  function pageCouleur(j) {
    var c = j && j.c, l = COULEURS.filter(function (x) { return x[0] === c; }).concat(COULEURS.filter(function (x) { return x[0] !== c; }));
    return '<div class="pg-liste">' + l.map(function (x) {
      return '<div class="pg-o pg-coul' + (x[0] === c ? ' ici' : '') + '"><i class="lit-c-' + x[0] + '" aria-hidden="true"></i><span>' + (x[0] === c ? '<span class="pg-q">Aujourd’hui</span>' : '') + '<span class="pg-n">' + COUL[x[0]] + '</span><span class="pg-q">' + esc(x[1]) + '</span></span></div>';
    }).join('') + '</div>';
  }
  function deuxCols(l) { return '<div class="pg-cols pg-c' + l.length + '">' + l.map(function (x) { return '<div>' + sect(x[0]) + (x[1] ? '<p class="pg-q">' + esc(x[1]) + '</p>' : '') + (x[2] ? '<p class="pg-chapeau c">' + esc(typo(x[2])) + '</p>' : '') + '</div>'; }).join('') + '</div>'; }
  function pageJeune() {
    return deuxCols([['Le jeûne', 'de 18 ans jusqu’à ses 59 ans', 'Un seul vrai repas dans la journée, avec au besoin un peu de nourriture le matin et le soir.'], ['L’abstinence', 'dès 14 ans', 'Pas de viande.']])
      + '<p class="pg-fin">' + esc(typo('Ceux dont la santé ne le permet pas, comme les malades, n’y sont pas tenus.')) + '</p>';
  }
  function pagePenitence() { return deuxCols([['Se priver', '', 'De viande, ou bien d’alcool ou de tabac.'], ['Prier et partager', '', 'Prier davantage, et donner à ceux qui en ont besoin.']]); }
  /* les quatre fêtes d'obligation, chacune à sa prochaine date */
  function pageObligation() {
    var l = [[/^Nativité du Seigneur/, 'Noël'], [/^Ascension/, 'L’Ascension'], [/^Assomption/, 'L’Assomption'], [/^(?:Tous les Saints|Toussaint)/, 'La Toussaint']].map(function (x) {
      for (var i = 0; i < 400; i++) { var d = plus(VU, i), j = jour(d); if (!j) return null; if (x[0].test(j.n)) return [d, x[1]]; }
      return null;
    }).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; });
    return '<div class="pg-blanc"></div>' + l.map(function (x) { return ligne(rgTexte(dateLongue(x[0])), '<span class="pg-v">' + x[1] + '</span>', cle(x[0]) === cle(VU)); }).join('');
  }
  function exBtn(label, k) { return '<button type="button" class="lit-mot-b" data-ex="' + esc(k) + '" aria-haspopup="dialog">' + label + IC_INFO + '</button>'; }
  /* une étiquette encadrée (le rang, la couleur, le psautier, sous la fête) :
     le « i » pour une explication, le chevron pour le psautier entier */
  function etiq(label, k, chev) { return '<button type="button" class="lit-etiq" data-ex="' + esc(k) + '" aria-haspopup="dialog">' + label + (chev ? IC_CHEVD : IC_INFO) + '</button>'; }
  function cleVie(x) {
    if (/obligation/.test(x) && !/^Ni /.test(x)) return 'obligation';
    if (/^Jeûne/.test(x)) return 'jeune';
    if (/Carême : abstinence/.test(x)) return 'careme';
    if (/pénitence/.test(x)) return 'penitence';
    return '';
  }
  /* une explication s'ouvre en pleine page, comme une lecture ou l'Angélus,
     sans cadre : l'accueil ne la montre pas directement (Emmanuel : « pas
     directement sur l'accueil », « arrête avec les cadres ») */
  var TITRES_MOTS = {
    couleur: 'La couleur liturgique', psautier: 'Le psautier', dimanches: 'Les années A, B et C',
    semaine: 'Les années paires et impaires', obligation: 'Le jour d’obligation',
    jeune: 'Le jeûne et l’abstinence', careme: 'L’abstinence de Carême',
    penitence: 'Le vendredi, jour de pénitence', intention: 'L’intention du pape', office: 'L’office du moment'
  };
  function montreExpl(b) {
    var k = b.getAttribute('data-ex'), e = MOTS[k], j = jour(VU);
    if (e == null) return;
    var f = fenLecture(), c = f.querySelector('.lect-corps');
    /* la taille de la fenêtre suit ce qu'on ouvre (habillage/accueil.css) :
       normale pour l'office du moment, comme l'Angélus et les lectures ;
       grande pour toutes les autres explications */
    f.classList.toggle('grand', k !== 'office');
    f.classList.remove('chapelet', 'aide');
    var rg = k.indexOf('rang:') === 0 ? k.slice(5) : '';
    f.querySelector('.lect-nav').innerHTML = rg ? onglets(RANGS_ORDRE.map(function (n) { return [esc(n), 'data-ex="rang:' + esc(n) + '"', n === rg]; })) : '';
    f.querySelector('.lect-titre').textContent = typo(rg || TITRES_MOTS[k] || b.textContent);
    /* l'intention du mois affiché vient en tête, avant ce qu'est une intention */
    var it = k === 'intention' ? INTENTIONS[cle(VU).slice(0, 7)] : null;
    f.querySelector('.lect-vv').innerHTML = it ? cap(MOIS[VU.getMonth()]) + ' ' + VU.getFullYear()
      : k === 'psautier' && j && j.p ? 'cette semaine, la ' + ORDF[j.p - 1] : k === 'careme' ? 'dès 14 ans' : '';
    var court = rg || /^(couleur|careme|penitence|jeune)$/.test(k), attente = '<span class="lv-roue petite" role="status" aria-label="Chargement"></span>';
    c.innerHTML = (it ? '<h3 class="pg-s int-sujet">' + esc(typo(cap(it[0]))) + '</h3><p class="int-texte">«' + NB + esc(typo(it[1])) + NB + '»</p>' + sect('Une intention par mois') : '')
      + (e ? '<p class="' + (it ? 'pg-p' : 'pg-chapeau' + (court ? ' c' : '')) + '">' + rgTexte(e) + '</p>' : '')
      + (rg ? rangPage(rg) : k === 'office' ? pageOffice() : k === 'couleur' ? pageCouleur(j) : k === 'jeune' ? pageJeune() : k === 'penitence' ? pagePenitence() : k === 'obligation' ? pageObligation()
        : k === 'psautier' ? '<div class="ps-zone">' + attente + '</div>' : k === 'dimanches' || k === 'semaine' ? cycleAnnees(k) + '<div class="dim-zone">' + attente + '</div>' : '');
    ecouteZones(f);
    if (k === 'dimanches') dimanches(c.querySelector('.dim-zone'));
    if (k === 'semaine') semaines(c.querySelector('.dim-zone'));
    if (k === 'psautier') psautier(f, c.querySelector('.ps-zone'), j && j.p ? j.p - 1 : 0);
    f.querySelector('.lect-source').textContent = it ? 'Texte officiel du Réseau mondial de prière du pape.' : k === 'dimanches' ? 'Les Évangiles sont ceux de la messe en France, d’après l’AELF.' : k === 'semaine' ? 'Les lectures sont celles de la messe en France, d’après l’AELF.' : '';
    montreFen(f);
  }

  /* ── le psautier entier, sous son explication ──
     On choisit la semaine, puis le jour ; la semaine et le jour affichés
     sont ouverts d'emblée. Pour chaque office, ses psaumes et cantiques ;
     les complies, qui reviennent chaque semaine, ont leur propre onglet.
     La liste vient de l'AELF (contenu/liturgie/psautier.json). Les psaumes
     portent le numéro de la liturgie et, entre parenthèses, celui de la
     Bible du site quand il diffère ; un appui ouvre le psaume dans le
     tiroir de la Bible. */
  var PSAUTIER = null;
  var JOURS_PS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var OFFICES_PS = [['v1', 'Premières vêpres, le samedi soir'], ['l', 'Office des lectures, à toute heure'], ['la', 'Laudes, le matin'], ['m', 'Milieu du jour'], ['v', 'Vêpres, le soir']];
  var ROM_PS = ['I', 'II', 'III', 'IV'];
  var PSV = { sem: 0, jour: 0 };
  function psItems(l) {
    return l.map(function (x) { return '<button type="button" class="ps-ref" data-ref="' + esc(x[1]) + '">' + chev(esc(typo(x[0]))) + '</button>'; }).join('');
  }
  function psRend(z) {
    var h = rangee(ROM_PS.map(function (r, i) { return ['Semaine ' + r, 'data-sem="' + i + '"', i === PSV.sem]; }), 'Choisir une semaine')
      + rangee(JOURS_PS.concat('Complies').map(function (n, i) { return [n, 'data-psj="' + i + '"', i === PSV.jour]; }), 'Choisir un jour');
    if (PSV.jour === 7) h += '<p class="pg-fin pg-avant">' + esc(typo('La prière d’avant le coucher : chaque soir a ses psaumes, les mêmes d’une semaine à l’autre.')) + '</p>' + PSAUTIER.c.map(function (l, w) { return ligne(JOURS_PS[w], psItems(l)); }).join('');
    else OFFICES_PS.forEach(function (o) { var l = PSAUTIER.s[PSV.sem][PSV.jour][o[0]]; if (l) h += ligne(esc(o[1]), psItems(l)); });
    z.innerHTML = h + sect('Lire les numéros') + '<p class="pg-p">' + esc(typo('La liturgie numérote les psaumes un peu autrement que la Bible du site : le premier numéro est celui de la liturgie, celui entre parenthèses celui de la Bible du site. Un cantique est une prière de la même sorte, tirée d’un autre livre de la Bible. Le dimanche commence dès le samedi soir, avec ses premières vêpres. Les solennités et les fêtes ont, pour une grande part, leurs propres psaumes.')) + '</p>';
  }
  /* un onglet touché redessine sa zone sans perdre la place dans la page */
  function refait(z, dessine) {
    var gauche = [].map.call(z.querySelectorAll('.pg-ongs'), function (r) { return r.scrollLeft; });
    dessine();
    [].forEach.call(z.querySelectorAll('.pg-ongs'), function (r, i) { r.scrollLeft = gauche[i] || 0; });
  }
  /* les onglets des pages pleines (lectures, rangs, psautier, mois des
     dimanches), ceux du chapelet et les références à ouvrir dans la Bible */
  function ecouteZones(f) {
    if (!f.getAttribute('data-ps')) {
      f.setAttribute('data-ps', '1');
      f.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        var o = t.closest('.pg-ong');
        if (o) {
          var z = o.closest('.ps-zone,.dim-zone'), v = function (n) { return o.getAttribute('data-' + n); };
          if (v('lect') != null) ouvreLecture(LECT[+v('lect')]);
          else if (v('ex')) montreExpl(o);
          else if (v('mois')) refait(z, function () { dimRend(z, DIMANCHES[anLit(VU)], v('mois')); });
          else { if (v('sem') != null) PSV.sem = +v('sem'); else PSV.jour = +v('psj'); refait(z, function () { psRend(z); }); }
          /* l'onglet touché, redessiné, garde le clavier */
          var n = f.querySelector('.pg-ong.on[' + ['data-lect', 'data-ex', 'data-mois', 'data-sem', 'data-psj'].filter(function (a) { return o.hasAttribute(a); })[0] + ']');
          if (n) n.focus({ preventScroll: true });
          return;
        }
        var co = t.closest('.ch-ong');
        if (co) { serieChapelet(f, co.getAttribute('data-serie')); return; }
        var cg = t.closest('.ch-suiv,.ch-chap,.ch-prec');
        if (cg) { pasChapelet(f.querySelector('.chv'), cg.classList.contains('ch-prec') ? -1 : 1); return; }
        if (t.closest('.ch-nomb')) {
          CHP.texte = !CHP.texte;
          try { localStorage.setItem('lv_chapelet_texte', CHP.texte ? '1' : '0'); } catch (_) {}
          guideChapelet(f.querySelector('.chv'));
          return;
        }
        var cl = t.closest('.ch-lire');
        if (cl && window.LVBible && window.LVBible.ouvre) { window.LVBible.ouvre(cl.getAttribute('data-ref')); return; }
        var r = t.closest('.ps-ref');
        if (r && window.LVBible && window.LVBible.ouvre) window.LVBible.ouvre(r.getAttribute('data-ref'));
      });
    }
  }
  function psautier(f, z, sem) {
    (PSAUTIER ? Promise.resolve() : fetch('/liturgie/psautier.json').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { PSAUTIER = d; })).then(function () { PSV.sem = sem; PSV.jour = VU.getDay(); psRend(z); centreOngs(f); }).catch(function () {
      z.innerHTML = '<p class="lit-doux">Le psautier n’a pas pu être chargé.</p>';
    });
  }

