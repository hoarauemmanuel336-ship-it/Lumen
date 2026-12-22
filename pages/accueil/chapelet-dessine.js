  /* ── le chapelet dessiné ──
     Un seul dessin, d'après un vrai chapelet de bois (Emmanuel : « fais un
     chapelet fait en bois »), sert sur l'accueil, en petit, et dans la page
     où l'on prie. C'est la seule chose du site qui porte d'autres couleurs
     que le noir et la crème : celles du bois. Il est sculpté en volume et
     éclairé par le code (fabrication/chapelet/rendu.c), avec la rigueur des
     vidéos (Emmanuel) : perles d'olivier veinées, gros grains de noyer près
     d'une fois et demie plus gros, chaîne de laiton faite d'œillets et de
     maillons, médaille au revers de la médaille miraculeuse (la croix sur
     le M, les deux cœurs, les douze étoiles), croix de noyer fleuronnée et
     Christ de buis. Il en sort deux images (racine/images/), que ce script
     anime. La géométrie ci-dessous place chaque grain, pour l'image comme
     pour la lumière qui le suit : la changer demande de refaire les images
     (fabrication/chapelet/fabrique.sh).
     La boucle pend en goutte, arrondie en haut, ses deux côtés rejoints sur
     la médaille : cinq dizaines de dix petits grains, séparées par quatre
     gros grains ; de la médaille descend la chaîne : le gros grain du
     premier mystère, les trois petits grains, le premier gros grain, puis
     la croix. */
  var CH_GEO = null;
  function geoChapelet() {
    if (CH_GEO) return CH_GEO;
    var cx = 200, yM = 342, H = 326, W = 200, N = 1600, pts = [], lg = [0], i, P = {};
    /* la boucle en goutte : x = sin t · sin(t/2), y = cos t, la pointe sur
       la médaille ; on la parcourt en montant par la gauche */
    for (i = 0; i <= N; i++) {
      var t = 2 * Math.PI * i / N;
      pts.push([cx - W * Math.sin(t) * Math.sin(t / 2), yM - H * (1 - Math.cos(t)) / 2]);
      if (i) lg.push(lg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    var tot = lg[N];
    function surBoucle(s) {
      var a = 0, b = N;
      while (b - a > 1) { var m = (a + b) >> 1; if (lg[m] < s) a = m; else b = m; }
      var u = (s - lg[a]) / ((lg[b] - lg[a]) || 1);
      return [pts[a][0] + (pts[b][0] - pts[a][0]) * u, pts[a][1] + (pts[b][1] - pts[a][1]) * u];
    }
    var RA = 5.8, RP = 8.2, seq = [], d, k, somme = 0, garde = 18;
    for (d = 0; d < 5; d++) { for (k = 0; k < 10; k++) seq.push(['d' + d + '-' + k, RA]); if (d < 4) seq.push(['g' + d, RP]); }
    seq.forEach(function (x) { somme += 2 * x[1]; });
    var vide = (tot - 2 * garde - somme) / (seq.length - 1), s = garde, boucle = [];
    seq.forEach(function (x) {
      s += x[1];
      var p = surBoucle(s);
      var av = surBoucle(Math.max(0, s - 2)), ap = surBoucle(Math.min(tot, s + 2));
      P[x[0]] = { x: p[0], y: p[1], r: x[1], s: s, ang: Math.atan2(ap[1] - av[1], ap[0] - av[0]) * 180 / Math.PI };
      boucle.push(x[0]);
      s += x[1] + vide;
    });
    /* la médaille, puis la chaîne qui descend ; anses : les anneaux de la
       médaille (gauche, droite, bas) et celui du haut de la croix */
    var yMed = yM + 6.7, y = yMed + 17.4 + 2.2, e = 6;
    P.med = { x: cx, y: yMed, r: 17.4, rx: 13.4 };
    var anses = [{ x: cx - 9.6, y: yMed - 14.2, ang: -2.2 }, { x: cx + 9.6, y: yMed - 14.2, ang: -.95 }, { x: cx, y: yMed + 18.3, ang: 1.57 }];
    y += 4;
    ['p1', 'a1', 'a2', 'a3', 'p0'].forEach(function (b) { var r = b.charAt(0) === 'p' ? RP : RA; P[b] = { x: cx, y: y + r, r: r }; y += 2 * r + e; });
    P.croix = { x: cx, y: y + 32.2, r: 22, bras: 32, montant: 24, pied: 66 };
    anses.push({ x: cx, y: P.croix.y - 24 - 7.1, ang: 1.57 });
    /* le chemin de la lumière, dans l'ordre de la prière : de la croix, elle
       remonte la chaîne jusqu'à la médaille, fait le tour de la boucle en
       suivant sa courbe, et revient sur la médaille */
    var route = [[cx, P.croix.y]], dist = { croix: 0 };
    function ajoute(p) { var q = route[route.length - 1]; route.push(p); route.lg = (route.lg || 0) + Math.hypot(p[0] - q[0], p[1] - q[1]); return route.lg; }
    ['p0', 'a3', 'a2', 'a1', 'p1'].forEach(function (b) { dist[b] = ajoute([cx, P[b].y]); });
    ajoute([cx, yMed]);
    ajoute(surBoucle(0));
    var debut = route.lg;
    for (var u = 3; u < tot; u += 3) ajoute(surBoucle(u));
    ajoute(surBoucle(tot));
    boucle.forEach(function (b) { dist[b] = debut + P[b].s * (route.lg - debut) / tot; });
    dist.med = ajoute([cx, yMed]);
    var cumul = [0];
    for (i = 1; i < route.length; i++) cumul.push(cumul[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
    CH_GEO = { P: P, boucle: boucle, route: route, cumul: cumul, dist: dist, cx: cx, anses: anses, long: tot, vide: vide };
    return CH_GEO;
  }
  /* fin de la géométrie */
  /* un point du chemin de la lumière, à la distance l */
  function surRoute(l) {
    var G = geoChapelet(), c = G.cumul, a = 0, b = c.length - 1;
    l = Math.max(0, Math.min(c[b], l));
    while (b - a > 1) { var m = (a + b) >> 1; if (c[m] < l) a = m; else b = m; }
    var u = (l - c[a]) / ((c[b] - c[a]) || 1), p = G.route[a], q = G.route[b];
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  }
  /* le rectangle de la géométrie que couvrent les images, et leurs adresses,
     posées par la fabrication (leur nom porte leur empreinte) */
  var CH_VUE = { x: 40, y: 8, l: 320, h: 576 }, CH_PETIT = '/images/__CHAPELET_PETIT__', CH_GRAND = '/images/__CHAPELET_GRAND__';
  var CH_IMG = null;
  /* la grande image se demande dès que le doigt ou la souris approche du
     bloc : elle est souvent là quand la page s'ouvre */
  function imageChapelet() {
    if (!CH_IMG) { CH_IMG = new Image(); CH_IMG.decoding = 'async'; CH_IMG.onerror = function () { CH_IMG = null; }; CH_IMG.src = CH_GRAND; }
    return CH_IMG;
  }
  /* chaque étape de la prière, grain par grain, d'après l'usage de France :
     sur la croix le signe de croix et le Credo, un Notre Père, trois Je vous
     salue Marie et un Gloire au Père, puis les cinq dizaines, et le Salut,
     ô Reine sur la médaille */
  function etapesChapelet() {
    var L = [{ b: 'croix', t: 'croix' }, { b: 'p0', t: 'np' }, { b: 'a3', t: 'ave', n: 'Pour la foi' }, { b: 'a2', t: 'ave', n: 'Pour l’espérance' }, { b: 'a1', t: 'ave', n: 'Pour la charité' }, { b: 'a1', t: 'gloire' }];
    for (var d = 0; d < 5; d++) {
      L.push({ b: d ? 'g' + (d - 1) : 'p1', t: 'mys', d: d });
      for (var k = 0; k < 10; k++) L.push({ b: 'd' + d + '-' + k, t: 'ave', d: d, n: k + 1 });
      L.push({ b: 'd' + d + '-9', t: 'gloire', d: d });
    }
    L.push({ b: 'med', t: 'salve' });
    return L;
  }
  /* où l'on en est : la série et l'étape se gardent sur l'appareil pour la
     journée, pour reprendre où l'on s'était arrêté ; un autre jour, on
     repart du début, avec les mystères de ce jour */
  var CHP = { serie: 'glorieux', i: 0, texte: false };
  function chargeCHP() {
    var k = serieDuJour(), s = null;
    try { s = JSON.parse(localStorage.getItem('lv_chapelet') || 'null'); } catch (_) {}
    var o = s && s.j === cle(new Date()) && CHAPELET[s.s] ? { serie: s.s, i: Math.max(0, +s.i || 0) } : { serie: k, i: 0 };
    CHP.serie = o.serie;
    CHP.i = o.i;
  }
  function gardeCHP() {
    try { localStorage.setItem('lv_chapelet', JSON.stringify({ j: cle(new Date()), s: CHP.serie, i: CHP.i })); } catch (_) {}
  }
  function prTexte(k) { return '<p class="ch-pr">' + esc(PR[k]) + '</p>'; }
  /* la prière à dire, sous le chapelet : où l'on est, en petit, et le nom
     de la prière ; son texte entier ne paraît que si l'on touche ce nom,
     suivi d'un petit chevron qui se retourne (le choix se garde sur
     l'appareil), pour que la page reste sobre (Emmanuel : « trop de
     choses », « des choses plus subtiles ») ; à chaque mystère, ce qu'on
     annonce, tel qu'on le dit (« À annoncer », puis « Deuxième mystère
     douloureux : » et le nom en grand, d'un seul tenant), puis son verset
     « à méditer », plus pâle,
     sa référence plus petite parce qu'elle ne se dit pas, et l'ordre de la
     suite : un instant de silence, puis le Notre Père */
  function guideChapelet(z) {
    var L = etapesChapelet(), s = CHAPELET[CHP.serie];
    if (CHP.i >= L.length) CHP.i = 0;
    var e = L[CHP.i], vus = {}, j, sur = '', rang = '', nom = '', txt = '', plus = '';
    for (j = 0; j < CHP.i; j++) vus[L[j].b] = 1;
    vus[e.b] = 1;
    allume(z, e.b, vus);
    if (e.t === 'croix') { sur = 'Sur la croix'; nom = 'Le signe de croix, puis le Credo'; txt = prTexte('croix') + prTexte('credo'); }
    else if (e.t === 'np') { sur = 'Premier gros grain'; nom = 'Notre Père'; txt = prTexte('np'); }
    else if (e.t === 'ave') { sur = e.d == null ? e.n : cap(ORDF[e.d]) + ' dizaine · ' + e.n + ' sur 10'; nom = 'Je vous salue Marie'; txt = prTexte('ave'); }
    else if (e.t === 'gloire') { sur = e.d == null ? 'Avant la première dizaine' : 'Fin de la ' + ORDF[e.d] + ' dizaine'; nom = 'Gloire au Père'; txt = prTexte('gloire') + (e.d == null ? '' : '<p class="ch-puis">Puis, si l’on veut, la prière de Fatima</p>' + prTexte('fatima')); }
    else if (e.t === 'mys') {
      var x = s.m[e.d];
      sur = 'À annoncer'; rang = ORD[e.d] + ' mystère ' + CHP.serie + ' :'; nom = x[0];
      plus = '<p class="ch-amed">À méditer</p>' + versetCite(versetDuJour(x, e.d)) + '<p class="ch-puis">Un instant de silence, puis le Notre Père</p>';
      txt = prTexte('np');
    }
    else { sur = 'Sur la médaille'; nom = 'Salut, ô Reine'; txt = prTexte('salve'); }
    var t = z.querySelector('.ch-txt');
    z.classList.toggle('texte', !!CHP.texte);
    t.scrollTop = 0;
    t.innerHTML = '<p class="ch-sur">' + esc(sur) + '</p>' + (rang ? '<p class="ch-rang">' + esc(rang) + '</p>' : '') + '<h3 class="ch-gt"><button type="button" class="ch-nomb' + (CHP.texte ? ' ouvert' : '') + '" aria-expanded="' + CHP.texte + '" title="' + (CHP.texte ? 'Masquer la prière' : 'Afficher la prière') + '">' + esc(nom) + IC_CHEVB + '</button></h3>' + plus + (CHP.texte ? txt : '');
    typoTexte(t);
    z.querySelector('.ch-prec').style.visibility = CHP.i ? '' : 'hidden';
    gardeCHP();
  }
  /* ── le chapelet s'éclaire ──
     Les grains qui restent à prier sont dans la pénombre ; ceux qu'on a
     priés gardent leur lumière. Une lueur se tient au grain où l'on prie :
     elle éclaire le bois autour d'elle et respire lentement ; au pas
     suivant, elle part avec élan, suit la courbe du fil et se pose en
     douceur, d'autant plus longuement que le chemin est long, et le grain
     s'allume quand elle l'atteint. Un retour au début, une autre série ou
     le mouvement réduit la posent d'un coup.
     Le halo est un calque à part, sous le dessin, que le navigateur fait
     respirer seul (habillage/accueil.css). Le dessin se peint sur une toile
     à la taille de l'écran : ce qui ne change pas est peint une fois
     (fond), et chaque image du mouvement n'y ajoute que le grain qui change
     et la lumière ; à l'arrêt, plus rien ne se calcule. */
  var CH_SC = null;
  function toile(l, h) { var c = document.createElement('canvas'); c.width = l; c.height = h; return c; }
  /* la part de l'image qui revient à chaque pièce : la perle et la moitié
     des maillons qui la relient aux voisines, dans le sens du fil */
  function pieces() {
    var G = geoChapelet(), P = G.P, L = {}, B = G.boucle, c = ['p1', 'a1', 'a2', 'a3', 'p0'];
    function perle(b, a, d) { L[b] = { x: P[b].x, y: P[b].y, a: (P[b].ang == null ? 90 : P[b].ang) * Math.PI / 180, g: -a, d: d, e: P[b].r + 1.5 }; }
    B.forEach(function (b, i) { var m = P[b].r + G.vide / 2; perle(b, i ? m : P[b].r + 4.4, i < B.length - 1 ? m : P[b].r + 4.4); });
    c.forEach(function (b) { perle(b, P[b].r + 3, P[b].r + 3); });
    L.med = { x: P.med.x, y: P.med.y, a: 0, g: -14.5, d: 14.5, e: 21 };
    L.croix = { x: P.croix.x, y: P.croix.y + 19, a: 0, g: -41, d: 41, e: 54 };
    return L;
  }
  function scene(z) {
    if (CH_SC && CH_SC.z === z) return CH_SC;
    if (CH_SC) { cancelAnimationFrame(CH_SC.raf); if (CH_SC.ro) CH_SC.ro.disconnect(); }
    var S = CH_SC = { z: z, el: z.querySelector('.ch-scene'), c: z.querySelector('.ch-toile'), halo: z.querySelector('.ch-halo'), P: pieces(), niv: {}, l: null, raf: 0, pret: false };
    var im = imageChapelet(), pret = function () { if (CH_SC === S) { S.im = im; taille(S); } }, att = 0;
    if (im.complete && im.naturalWidth) pret(); else im.addEventListener('load', pret);
    /* la toile suit la taille de sa place ; elle ne se refait qu'une fois
       le mouvement de la page fini */
    if (window.ResizeObserver) { S.ro = new ResizeObserver(function () { clearTimeout(att); att = setTimeout(function () { if (CH_SC === S && S.im) taille(S); }, S.pret ? 140 : 0); }); S.ro.observe(S.el); }
    return S;
  }
  /* prépare le dessin à la taille de l'écran : clair, tel qu'on le verra
     allumé, et sombre, pour la pénombre */
  function taille(S) {
    var r = S.el.getBoundingClientRect(), l = Math.min(S.im.naturalWidth, Math.round(r.width * (window.devicePixelRatio || 1))), h = Math.round(l * CH_VUE.h / CH_VUE.l);
    if (l < 8 || (S.pret && S.c.width === l)) return;
    S.k = l / CH_VUE.l;
    var src = S.im, w = S.im.naturalWidth, t, x;
    /* réduite de moitié en moitié, l'image garde ses veines nettes */
    while (w > 2 * l) { w = Math.round(w / 2); t = toile(w, Math.round(w * CH_VUE.h / CH_VUE.l)); x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, t.width, t.height); src = t; }
    S.clair = toile(l, h); x = S.clair.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, l, h);
    S.sombre = toile(l, h); x = S.sombre.getContext('2d'); x.drawImage(S.clair, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, l, h);
    S.fond = toile(l, h); S.tache = toile(8, 8);
    S.c.width = l; S.c.height = h; S.pret = true;
    fond(S); peint(S);
    S.el.classList.add('prete');
  }
  function piece(S, x, b, a) {
    var p = S.P[b], k = S.k;
    if (!p || a <= 0) return;
    x.save();
    x.setTransform(k, 0, 0, k, -CH_VUE.x * k, -CH_VUE.y * k); x.translate(p.x, p.y); x.rotate(p.a);
    x.beginPath(); x.rect(p.g, -p.e, p.d - p.g, 2 * p.e); x.clip();
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = Math.min(1, a); x.drawImage(S.clair, 0, 0);
    x.restore();
  }
  /* ce qui ne bouge pas : la pénombre et les pièces déjà posées */
  function fond(S) {
    var x = S.fond.getContext('2d'), b;
    x.clearRect(0, 0, S.fond.width, S.fond.height); x.drawImage(S.sombre, 0, 0);
    for (b in S.niv) if (!S.niv[b].t0) piece(S, x, b, S.niv[b].v);
  }
  function lieu(S, l) { var G = geoChapelet(); return l <= 0 ? [G.cx, G.P.croix.y + 16] : surRoute(l); }
  /* la lumière va du rayon du grain quitté à celui du grain atteint : large
     sur la croix, serrée sur une perle */
  function rayon(b) { return b === 'croix' ? 62 : geoChapelet().P[b].r + (b === 'med' ? 22 : 17); }
  /* la force de cette lumière : discrète sur la croix, pour que le buis
     clair du Christ garde son modelé, et mesurée sur les gros grains, dont
     le noyer tirerait sur l'orange */
  function force(b) { return b === 'croix' ? .13 : /^[gp]/.test(b) ? .27 : .36; }
  function peint(S) {
    var p = lieu(S, S.l || 0), R = S.R || 30, k = S.k, b;
    S.halo.style.transform = 'translate(' + ((p[0] - CH_VUE.x) / CH_VUE.l * S.el.clientWidth).toFixed(2) + 'px,' + ((p[1] - CH_VUE.y) / CH_VUE.h * S.el.clientHeight).toFixed(2) + 'px) scale(' + (R * S.el.clientWidth / CH_VUE.l / 50).toFixed(4) + ')';
    if (!S.pret) return;
    var x = S.c.getContext('2d');
    x.clearRect(0, 0, S.c.width, S.c.height); x.drawImage(S.fond, 0, 0);
    for (b in S.niv) if (S.niv[b].t0) piece(S, x, b, S.niv[b].v);
    /* le bois pris dans la lumière : il s'éclaire et se réchauffe, de moins
       en moins à mesure qu'on s'en éloigne */
    var q = R * 1.25 * k, n = Math.ceil(2 * q), X = Math.round((p[0] - CH_VUE.x) * k - q), Y = Math.round((p[1] - CH_VUE.y) * k - q), t = S.tache, y;
    if (t.width !== n) { t.width = n; t.height = n; }
    y = t.getContext('2d'); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, n, n); y.drawImage(S.clair, -X, -Y);
    var g = y.createRadialGradient(q, q, 0, q, q, q); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, n, n);
    y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(240,214,150,.2)'; y.fillRect(0, 0, n, n);
    x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = S.G; x.drawImage(t, X, Y); x.restore();
  }
  function allume(z, b, vus) {
    var S = scene(z), cible = geoChapelet().dist[b], de = S.l, ecart = de == null ? 0 : Math.abs(cible - de), R1 = rayon(b), R0 = S.R || R1, G1 = force(b), G0 = S.R ? S.G : G1, k, n;
    var net = de == null || ecart > 400 || window.matchMedia('(prefers-reduced-motion: reduce)').matches, duree = Math.min(1000, 420 + ecart * 7), t0 = performance.now();
    cancelAnimationFrame(S.raf);
    for (k in S.P) {
      n = S.niv[k] || (S.niv[k] = { v: 0, t0: 0 }); n.t0 = 0;
      /* la médaille, traversée par la lumière au début de la première
         dizaine, en garde une part jusqu'au Salut, ô Reine */
      var but = vus[k] ? 1 : k === 'med' && vus['d0-0'] ? .42 : 0;
      if (net) n.v = but;
      else if (n.v !== but) { n.de = n.v; n.but = but; n.t0 = t0 + (but ? duree * .45 : 0); }
    }
    if (S.pret) fond(S);
    if (net || (!ecart && !S.R)) { S.l = cible; S.R = R1; S.G = G1; peint(S); return; }
    (function pas(now) {
      var u = Math.max(0, Math.min(1, (now - t0) / duree)), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, reste = u < 1, j, w;
      S.l = de + (cible - de) * e; S.R = R0 + (R1 - R0) * e; S.G = G0 + (G1 - G0) * e;
      for (j in S.niv) if (S.niv[j].t0) { w = Math.max(0, Math.min(1, (now - S.niv[j].t0) / 480)); w = w * w * (3 - 2 * w); S.niv[j].v = S.niv[j].de + (S.niv[j].but - S.niv[j].de) * w; if (w < 1) reste = true; }
      peint(S);
      if (reste) S.raf = requestAnimationFrame(pas);
      else { for (j in S.niv) S.niv[j].t0 = 0; if (S.pret) fond(S); }
    })(t0);
  }
  function pasChapelet(z, n) {
    var L = etapesChapelet().length;
    CHP.i = n > 0 && CHP.i === L - 1 ? 0 : Math.max(0, Math.min(L - 1, CHP.i + n));
    guideChapelet(z);
  }
  function serieChapelet(f, k) {
    if (!CHAPELET[k]) return;
    if (k !== CHP.serie) { CHP.serie = k; CHP.i = 0; }
    [].forEach.call(f.querySelectorAll('.ch-ong'), function (b) { var on = b.getAttribute('data-serie') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    var m = f.querySelector('.ch-mys');
    m.innerHTML = mysteres(k);
    f.querySelector('.ch-mys-t').textContent = 'Les mystères ' + k;
    typoTexte(m);
    guideChapelet(f.querySelector('.chv'));
  }
  /* l'explication du chapelet, qui s'ouvre avant de prier, depuis le « i »
     du bloc de l'accueil (Emmanuel : « avant de commencer le chapelet ») :
     ce qu'il est, les mystères de la série, la façon de le dire et les
     prières, avec le titre de la fenêtre. On prie depuis le bloc de
     l'accueil : « Prier le chapelet › » n'est pas répété ici (Emmanuel) */
  function aideChapelet(f, ouvre) {
    f.querySelector('.chv').hidden = !!ouvre;
    f.querySelector('.chv-aide-page').hidden = !ouvre;
    f.classList.toggle('aide', !!ouvre);
    f.scrollTop = 0;
    if (!ouvre) guideChapelet(f.querySelector('.chv'));
  }
  /* la page du chapelet : le chapelet en grand, au milieu
     (Emmanuel : « le chapelet doit être en gros »), les séries en
     quatre mots discrets au-dessus, et dessous la prière à dire ; un
     toucher sur le chapelet ou sur › fait avancer d'un grain. Avec aide,
     la page s'ouvre sur l'explication (aideChapelet). */
  var IC_CHEVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  var IC_CHEVB = '<svg class="ch-chevb" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var IC_CHEVD2 = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  function ouvreChapelet(aide) {
    var f = fenLecture(), c = f.querySelector('.lect-corps');
    chargeCHP();
    try { CHP.texte = localStorage.getItem('lv_chapelet_texte') === '1'; } catch (_) { CHP.texte = false; }
    var k = CHP.serie;
    f.classList.remove('grand');
    f.classList.add('chapelet');
    f.querySelector('.lect-nav').innerHTML = '';
    f.querySelector('.lect-titre').textContent = 'Le chapelet';
    f.querySelector('.lect-vv').textContent = 'aujourd’hui, les mystères ' + serieDuJour();
    var h = '<div class="chv"><div class="ch-ongs" role="tablist" aria-label="Les mystères">';
    SERIES.forEach(function (s) { h += '<button type="button" class="ch-ong' + (s === k ? ' on' : '') + '" role="tab" aria-selected="' + (s === k) + '" data-serie="' + s + '">' + cap(s) + '</button>'; });
    h += '</div><button type="button" class="ch-chap" aria-label="Grain suivant"><span class="ch-scene" style="background-image:url(' + CH_PETIT + ')"><i class="ch-halo" aria-hidden="true"></i><canvas class="ch-toile" aria-hidden="true"></canvas></span></button>'
      + '<div class="chv-bas"><button type="button" class="ch-prec" aria-label="Grain précédent">' + IC_CHEVG + '</button><div class="ch-txt" aria-live="polite"></div><button type="button" class="ch-suiv" aria-label="Grain suivant">' + IC_CHEVD2 + '</button></div>'
      + '</div>';
    h += '<div class="chv-aide-page" hidden><p class="pg-chapeau">' + esc(CH_INTRO) + '</p>'
      + '<section class="ch-sec"><h3 class="pg-s ch-mys-t">Les mystères ' + k + '</h3><div class="ch-mys">' + mysteres(k) + '</div></section>'
      + '<section class="ch-sec"><h3 class="pg-s">Comment le prier</h3><ol class="ch-etapes">' + CH_ETAPES.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ol>'
      + '<p class="ch-doux">' + esc('Sans chapelet sous la main, on compte les Je vous salue Marie sur ses doigts. Le Saint-Siège présente aussi une autre ouverture, celle de l’usage romain : après le signe de croix, « Dieu, viens à mon aide. Seigneur, à notre secours », puis le Gloire au Père ; à la fin, on peut ajouter les litanies de Lorette.') + '</p></section>'
      + '<section class="ch-sec"><h3 class="pg-s">Les prières</h3>' + PR_LISTE.map(function (p) { return '<h4 class="ch-pt">' + esc(PR_NOM[p]) + '</h4>' + prTexte(p); }).join('') + '</section>'
      + '<p class="lect-source ch-source">Notre Père et Credo du Missel romain (2021) ; Salut, ô Reine du site du Saint-Siège ; mystères et façon de les méditer d’après la lettre de saint Jean-Paul II sur le rosaire (Rosarium Virginis Mariae, 2002) ; versets de la Bible du site, traduction Chérubin.</p></div>';
    c.innerHTML = h;
    ecouteZones(f);
    if (!f.getAttribute('data-ch')) {
      f.setAttribute('data-ch', '1');
      /* au clavier, les flèches font avancer ou reculer d'un grain */
      f.addEventListener('keydown', function (e) {
        var g = f.querySelector('.chv');
        if (!g || g.hidden || !f.classList.contains('on') || !f.classList.contains('chapelet')) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); pasChapelet(g, 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); pasChapelet(g, -1); }
      });
    }
    typoTexte(f);
    aideChapelet(f, aide);
    f.classList.add('on');
    f.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    f.querySelector('.lect-x').focus();
  }
  /* le chapelet sur l'accueil : un petit bloc dans la colonne de droite, son
     « i » à côté du titre pour l'explication (affiche),
     sous « Aujourd'hui dans l'Église », pour ne pas prendre de place
     (Emmanuel : « il prend trop d'espace ») ; le petit dessin, les mystères
     du jour et « Prier le chapelet › » écrit en crème (Emmanuel l'a
     préféré à un bouton) ; tout le bloc se touche */
  function blocChapelet() {
    return '<button type="button" class="chap lit-chapelet"><img class="chap-im" src="' + CH_PETIT + '" width="52" height="94" alt="" decoding="async"><span class="chap-t"><span class="chap-jour">Aujourd’hui, les mystères ' + serieDuJour() + '</span>'
      + '<span class="chap-prier">Prier le chapelet' + IC_CHEVD + '</span></span></button>';
  }
  ['pointerover', 'touchstart'].forEach(function (n) {
    Z.addEventListener(n, function (e) { if (!CH_IMG && e.target.closest && e.target.closest('.lit-chapelet')) imageChapelet(); }, { passive: true });
  });
  function fermeLecture() {
    var f = document.querySelector('.lect-vue');
    if (f) f.classList.remove('on');
    document.documentElement.style.overflow = '';
  }
  Z.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lit-lu') : null;
    if (!b) return;
    var l = LECT[+b.getAttribute('data-i')];
    if (l && l.texte) ouvreLecture(l);
  });

