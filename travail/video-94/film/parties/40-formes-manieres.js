/* ════════════════════════════════════════════════════════════════════
   MAIN 4 · « Ce que la prière dit à Dieu » et « Les manières de prier »
   (vidéo 94, La prière), de 740,32 à 1116,5 s.

   Deux figures qui s'enrichissent et restent entières : les cinq formes
   (chacune se joue en grand, puis se range dans sa case au bas de l'image ;
   à la messe, les cinq cases viennent entourer le calice de la main 3),
   puis les trois manières de prier, rangées de la même façon. Entre elles,
   les sources (l'eau vive sous la terre, quatre puits), et après elles la
   lectio divina, les temps et les lieux.

   Publié pour la main 5 : window.PRIERE.oraison, la pose de l'oraison (à
   genoux, mains jointes, tête levée vers la lumière), que la synthèse reprend.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, doux, texte, trace, bezier, lueur, COUL, CREME_RGB } = F;
  const P = C.POSES;

  /* ── les poses propres à ces parties ── */
  /* l'oraison : à genoux, les mains jointes, la tête levée vers celui qu'on regarde */
  const ORAISON = { ...P.genoux, t: 0.0, tete: -0.16 };
  window.PRIERE = { oraison: ORAISON };
  /* les mains ouvertes levées un peu plus haut, la tête levée : on rend grâce à celui qui donne */
  const MAINS_HAUT = { ...P.mains, tete: -0.32, bp: [0.55, 1.9, 2.05], ba: [0.5, 1.85, 2.0] };
  /* l'homme hostile : debout, le poing levé */
  const POING = { ...P.debout, t: -0.02, tete: -0.1, bp: [2.3, 3.0, 3.1], ba: [-0.05, 0.12, 0.12] };
  /* assis, tenant un livre ouvert sur les genoux */
  const ASSIS_LIVRE = { ...P.assis, tete: 0.42, bp: [0.35, 1.25, 1.45], ba: [0.3, 1.2, 1.4] };
  /* assis à un pupitre, la main qui écrit */
  const ASSIS_PUPITRE = { ...P.assis, siege: 0, t: 0.1, tete: 0.4, bp: [0.55, 1.6, 1.75], ba: [0.45, 1.55, 1.7] };
  /* relever quelqu'un : penché, le bras tendu vers le bas et l'avant */
  const RELEVE = { ...P.debout, t: 0.45, tete: 0.25, bp: [1.0, 0.95, 0.95], ba: [0.75, 0.8, 0.85], jp: [0.32, -0.42, 0], ja: [-0.12, -0.05, 0] };
  /* à terre, assis, une main tendue vers le haut (celui qu'on relève) */
  const A_TERRE = { t: -0.15, tete: -0.3, bp: [2.0, 2.15, 2.2], ba: [-0.5, -0.3, -0.3], jp: [1.57, 0.0, -1.3], ja: [2.3, -2.0, 0.0] };
  /* à terre, relevé à demi : le buste vient en avant, tiré par la main qui l'a saisi */
  const A_TERRE2 = { ...A_TERRE, t: 0.2, tete: -0.15, bp: [1.75, 1.85, 1.9] };

  const MOD = { habit: 'moderne', tetiere: 'cheveux' };
  const JESUS = { habit: 'robe', tetiere: 'longs', barbe: true, jesus: true };
  const ATT = 'rgba(255,255,255,0.42)';

  /* une pose qui passe par plusieurs états au fil de la voix : [[instant, pose, durée], …] */
  function suite(t, etapes) {
    let pose = etapes[0][1];
    for (let i = 1; i < etapes.length; i++) {
      const [ti, p, d] = etapes[i];
      if (t >= ti) pose = C.pose(pose, p, lisse((t - ti) / (d || 0.9)));
    }
    return typeof pose === 'string' ? P[pose] : pose;
  }
  /* un mot du film, en Inter : crème tant qu'il est dit, puis blanc */
  function mot(c, s, x, y, o = {}) {
    const al = o.alpha == null ? 1 : o.alpha; if (al <= 0) return;
    const cr = clamp(o.creme || 0);
    /* un liseré noir (un trait épais, sans ombre floue) garde le mot lisible sur ce qui passe dessous */
    if (o.halo) { c.save(); c.globalAlpha *= al; c.font = F.police(o.taille || 40, o.police || 'inter', o.poids || 400, o.italique); c.textAlign = o.align || 'center'; c.lineJoin = 'round'; c.lineWidth = o.halo; c.strokeStyle = '#000'; c.strokeText(s, x, y); c.restore(); }
    if (cr > 0.02) texte(c, s, x, y, { ...o, couleur: COUL.creme, alpha: al * cr, lueur: 10 * cr });
    if (cr < 0.98) texte(c, s, x, y, { ...o, couleur: o.couleur || COUL.blanc, alpha: al * (1 - cr) });
  }
  /* éclat crème d'un mot : monte à son instant, reste `tenue` s, redescend */
  const eclat = (t, a, tenue = 1.6) => fenetre(t, a, a + tenue, 0.3, 0.8);
  const fenetre = F.fenetre;
  /* un trait de lumière qui monte (ou descend) : des grains qui avancent le long d'une ligne */
  function grains(c, a, b, t, o = {}) {
    const n = o.n || 7, al = o.alpha == null ? 1 : o.alpha, coul = o.creme ? CREME_RGB : '255,255,255', v = o.vitesse || 0.45;
    if (al <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      const u = (t * v + k / n) % 1, w = Math.sin(u * Math.PI);
      const x = mix(a[0], b[0], u) + (o.onde ? Math.sin(u * 9 + k) * o.onde : 0), y = mix(a[1], b[1], u);
      lueur(c, x, y, o.r || 9, coul, 0.55 * al * w);
    }
    c.restore();
  }
  /* une personne assise sur un siège qu'on dessine soi-même (banc, rocher, bloc) : on calcule d'abord
     où tombent ses hanches (sur une petite toile qu'on ne montre pas), puis le dessus du siège se pose
     sous elles, derrière la personne. siege(c, xHanche, yDessus) dessine le siège. */
  const NUL = (() => { const t2 = document.createElement('canvas'); t2.width = 2; t2.height = 2; return t2.getContext('2d'); })();
  function assise(c, x, y, h, pose, o, siege) {
    const q = C.personne(NUL, x, y, h, pose, { ...o, alpha: 1, jesus: false });
    if (q && siege) siege(c, q.hanche[0], q.hanche[1] + h * 0.068);
    return C.personne(c, x, y, h, pose, o);
  }
  /* une ligne courbe de a à b, qui passe par le point de contrôle m */
  const courbe = (a, m, b, n = 30) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push([v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]); } return p; };

  /* ── une petite toile en mémoire : ce qui ne bouge plus se dessine une fois ── */
  const TOILES = {};
  function memoire(c, cle, x0, y0, w, h, dessine) {
    const k = Math.max(0.25, c.canvas.width / F.W);
    const W = Math.ceil(w * k), H = Math.ceil(h * k);
    let e = TOILES[cle];
    if (!e || e.W !== W || e.H !== H) {
      const t2 = document.createElement('canvas'); t2.width = W; t2.height = H;
      const g = t2.getContext('2d'); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); dessine(g);
      /* les bords s'effacent doucement : une lueur coupée par le cadre ne laisse pas de rectangle */
      if (cle.indexOf('forme') === 0 || cle.indexOf('maniere') === 0) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
        const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.1, '#000'); gx.addColorStop(0.9, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gx; g.fillRect(0, 0, W, H);
        const gy = g.createLinearGradient(0, 0, 0, H); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.12, '#000'); gy.addColorStop(1, '#000');
        g.fillStyle = gy; g.fillRect(0, 0, W, H);
      }
      e = TOILES[cle] = { t2, W, H };
    }
    c.drawImage(e.t2, x0, y0, w, h);
  }

  /* ════════════════════════════════════════════════════════════════════
     LES CASES : chaque forme (ou manière) se joue en grand sur la scène,
     puis la même image se réduit dans sa case, au bas de l'écran, et y
     reste. La case montre ce que la scène cadrait dans CADRE.
     ════════════════════════════════════════════════════════════════════ */
  const CADRE = [490, 90, 900, 560];                 /* x, y, largeur, hauteur de la scène que garde la case */
  const CASE_H = 140, CASE_Y = 704, CASE_K = CASE_H / CADRE[3];
  /* la transformation de la scène vers une case centrée en (cx, haut cy), à l'échelle k */
  function versCase(c, cx, cy, k) { c.translate(cx, cy); c.scale(k, k); c.translate(-(CADRE[0] + CADRE[2] / 2), -CADRE[1]); }
  function versCaseMix(c, cx, cy, k, u) {
    /* u = 0 : la scène pleine ; u = 1 : la case */
    const e = lisse(u), kk = mix(1, k, e);
    const ox = mix(CADRE[0] + CADRE[2] / 2, cx, e), oy = mix(CADRE[1], cy, e);
    c.translate(ox, oy); c.scale(kk, kk); c.translate(-(CADRE[0] + CADRE[2] / 2), -CADRE[1]);
  }
  /* le fond d'une case : son numéro et sa ligne de sol */
  function fondCase(c, cx, i, al, larg) {
    trace(c, [[cx - larg / 2, CASE_Y + CASE_H + 2], [cx + larg / 2, CASE_Y + CASE_H + 2]], 1, { epaisseur: 1.2, alpha: 0.35 * al, lueur: 0 });
  }

  /* ════════════════════════════════════════════════════════════════════
     PARTIE 1 · CE QUE LA PRIÈRE DIT À DIEU (742,7 → 863,4)
     ════════════════════════════════════════════════════════════════════ */
  const A0 = 740;
  const Q = (p, a = A0) => F.quand(p, a), D = (p, a = A0) => F.finDe(p, a);
  const SRC = [1080, 150], PERS = [840, 630], HP = 390;
  const T = {
    distingue: Q('L’Église distingue'), cinq: Q('cinq grandes formes'),
    f1: Q('La première est la bénédiction'), bened: Q('bénédiction'), ador: Q('avec l’adoration') + 0.2,
    combles: Q('Dieu nous a comblés'), benir: Q('bénir Dieu'), reconn: Q('en reconnaissant'),
    adorer: Q('Adorer, c’est'), petit: Q('se faire petit'), tout: Q('celui qui est tout'),
    cette: Q('Cette adoration'), libere: Q('libère l’homme'), idoles: Q('les idoles'), finF1: D('prendre la place de Dieu'),
    f2: Q('La deuxième est la demande'), spont: Q('la plus spontanée'), pardon: Q('demande de pardon'), pardonM: Q('pardon', 780),
    puis: Q('puis Jésus apprend'), regne: Q('le Règne de Dieu'), besoin: Q('nous avons besoin'), finF2: D('nous avons besoin'),
    f3: Q('La troisième est l’intercession'), pourAutre: Q('demander pour un autre'), christ: Q('au Christ, qui ne cesse'),
    frontiere: Q('pas de frontière'), mal: Q('nous font du mal'), croix: Q('comme Jésus sur la croix'), finF3: D('comme Jésus sur la croix'),
    f4: Q('La quatrième est l’action'), merci: Q('le merci'), don: Q('au don de Dieu'), recevoir: Q('le recevoir vraiment'),
    celui: Q('avec celui qui le donne'), epreuve: Q('même l’épreuve'), present: Q('où Dieu demeure présent'), finF4: D('où Dieu demeure présent'),
    f5: Q('La cinquième est la louange'), chante: Q('Elle chante Dieu'), retour: Q('sans rien attendre'), gratuite: Q('la plus gratuite'),
    porte: Q('elle porte toutes les autres'), psaume: Q('Le dernier psaume'), cit: Q('Que tout ce qui respire'), finCit: D('Alléluia'),
    messe0: Q('Ces cinq formes se rassemblent'), rass: Q('se rassemblent'), lamesse: Q('la messe, que'), eucha: Q('l’eucharistie, d’un'),
    grec: Q('d’un mot grec'), adg: Q('«\u202faction de grâce\u202f»', 846) , adore: Q('On y adore'), pardon2: Q('demande pardon, on'), monde: Q('pour le monde entier'),
    grace2: Q('on y rend grâce'), loue: Q('l’on y loue'), seule: Q('une seule prière'), christ2: Q('celle du Christ qui'), pere: Q('à son Père, et'),
    eglise: Q('l’Église s’unit'), finA: D('l’Église s’unit'),
  };
  /* chaque forme : ses instants sur la scène, et la case où elle se range */
  const FORMES = [
    { nom: ['Bénédiction,', 'adoration'], t0: T.f1, t1: T.f2 + 0.15 },
    { nom: ['Demande'], t0: T.f2, t1: T.f3 + 0.2 },
    { nom: ['Intercession'], t0: T.f3, t1: T.f4 + 0.4 },
    { nom: ['Action', 'de grâce'], t0: T.f4, t1: T.f5 + 0.15 },
    { nom: ['Louange'], t0: T.f5, t1: T.porte - 0.5 },
  ];
  const REDUIT = 1.0;                                 /* durée du passage de la scène à la case */
  /* une forme ne paraît qu'une fois la précédente rangée dans sa case : les deux ne se croisent jamais */
  FORMES.forEach((f, i) => { f.entre = i ? Math.max(f.t0 - 0.5, FORMES[i - 1].t1 + REDUIT) : f.t0 - 0.5; });
  const CASES_X = [288, 624, 960, 1296, 1632];
  /* à la messe, les cinq cases viennent entourer le calice, en arc sous lui */
  const ARC = [160, 125, 90, 55, 20].map(d => { const q = d * Math.PI / 180; return [960 + 560 * Math.cos(q), 470 + 300 * Math.sin(q)]; });

  /* ── les idoles d'aujourd'hui : l'argent, le pouvoir, soi-même ── */
  function pieces(c, x, y, al) {
    /* un tas de pièces d'or, et deux piles posées à côté, à la taille de la main */
    c.save(); c.globalAlpha *= al;
    const tas = bezier([[x - 80, y], [x - 60, y - 30], [x - 25, y - 62], [x, y - 64], [x + 25, y - 62], [x + 60, y - 30], [x + 80, y]], 16);
    c.fillStyle = '#000'; c.beginPath(); tas.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, tas, 1, { epaisseur: 2, alpha: al, lueur: 5 });
    const rnd = C.graine(12);
    c.save(); c.globalAlpha *= al; c.strokeStyle = '#fff'; c.lineWidth = 1.3;
    for (let i = 0; i < 26; i++) { const u = rnd() * 2 - 1, hy = (1 - u * u) * 58 * rnd(); c.beginPath(); c.ellipse(x + u * 66, y - 6 - hy, 9, 3, (rnd() - 0.5) * 0.6, 0, Math.PI * 2); c.stroke(); }
    for (const [dx, n] of [[110, 9], [140, 6]]) for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x + dx, y - 3 - i * 6, 12, 3.6, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.stroke(); }
    c.restore();
  }
  function trone(c, x, y, al) {
    /* un trône vide, de profil, à la taille d'un homme assis : le haut dossier, l'accoudoir, le siège, les pieds */
    const o = { epaisseur: 2.4, alpha: al, lueur: 5 }, k = 2.1;
    const X = u => x + u * k, Y = v => y - v * k;
    const pl = [[X(-30), Y(0)], [X(-30), Y(122)], [X(-38), Y(136)], [X(-16), Y(142)], [X(-14), Y(56)], [X(34), Y(56)], [X(34), Y(0)]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pl.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, [[X(-30), Y(0)], [X(-30), Y(122)], [X(-38), Y(136)], [X(-16), Y(142)], [X(-14), Y(56)]], 1, o);
    trace(c, [[X(-30), Y(108)], [X(-16), Y(112)]], 1, { ...o, alpha: al * 0.5, lueur: 0 });
    trace(c, [[X(-14), Y(56)], [X(38), Y(56)], [X(38), Y(47)], [X(-14), Y(47)]], 1, o);
    trace(c, [[X(-14), Y(86)], [X(32), Y(86)], [X(37), Y(92)]], 1, o);
    trace(c, [[X(28), Y(86)], [X(28), Y(56)]], 1, o);
    trace(c, [[X(-24), Y(47)], [X(-24), Y(0)]], 1, o); trace(c, [[X(32), Y(47)], [X(32), Y(0)]], 1, o);
    trace(c, [[X(-24), Y(14)], [X(32), Y(14)]], 1, { ...o, alpha: al * 0.5, lueur: 0 });
    /* la crête sculptée du dossier, qui en fait un trône */
    trace(c, [[X(-38), Y(136)], [X(-35), Y(150)], [X(-30), Y(140)], [X(-25), Y(154)], [X(-20), Y(141)], [X(-15), Y(150)], [X(-16), Y(142)]], 1, o);
    /* le coussin du siège */
    trace(c, bezier([[X(-12), Y(56)], [X(0), Y(62)], [X(24), Y(62)], [X(36), Y(56)]], 8), 1, { ...o, epaisseur: 1.6, lueur: 0 });
  }
  function miroir(c, x, y, al) {
    /* une psyché : un grand miroir ovale, pivotant entre deux montants, sur ses pieds */
    const o = { epaisseur: 2.2, alpha: al, lueur: 5 }, cy = y - 175, rx = 52, ry = 105;
    c.save(); c.globalAlpha *= al; c.beginPath(); c.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.restore();
    trace(c, [[x - rx - 8, y - 8], [x - rx - 8, cy - 20]], 1, o); trace(c, [[x + rx + 8, y - 8], [x + rx + 8, cy - 20]], 1, o);
    trace(c, F.cercle(0, 0, 1, 64).map(([u, v]) => [x + u * rx, cy + v * ry]), 1, o);
    trace(c, F.cercle(0, 0, 1, 64).map(([u, v]) => [x + u * (rx - 8), cy + v * (ry - 9)]), 1, { ...o, epaisseur: 1, alpha: al * 0.5, lueur: 0 });
    trace(c, [[x - 24, cy - 50], [x + 4, cy + 12]], 1, { ...o, epaisseur: 1.4, alpha: al * 0.55, lueur: 0 });
    trace(c, [[x - 14, cy - 64], [x - 4, cy - 44]], 1, { ...o, epaisseur: 1.4, alpha: al * 0.55, lueur: 0 });
    trace(c, [[x - rx - 30, y], [x - rx - 8, y - 8], [x - rx + 14, y]], 1, o); trace(c, [[x + rx - 14, y], [x + rx + 8, y - 8], [x + rx + 30, y]], 1, o);
  }
  /* un pain rond, entaillé, vu de profil un peu d'en haut */
  function pain(c, x, y, l, al = 1) {
    const o = { epaisseur: Math.max(1.4, l / 50), alpha: al, lueur: 4 };
    const dome = bezier([[x - l / 2, y], [x - l / 2, y - l * 0.45], [x + l / 2, y - l * 0.45], [x + l / 2, y]], 20);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); dome.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore();
    trace(c, dome.concat([[x - l / 2, y]]), 1, o);
    for (const d of [-0.2, 0, 0.2]) trace(c, [[x + d * l - l * 0.08, y - l * 0.3], [x + d * l + l * 0.08, y - l * 0.24]], 1, { ...o, alpha: al * 0.7, lueur: 0 });
  }
  /* un nuage dessiné d'un trait, plein (il cache ce qui est derrière) */
  /* le bord d'un cumulus : l'enveloppe haute de quelques bosses rondes, la base plate */
  const NUAGE = (() => { const bosses = [[-0.95, 0.1, 0.34], [-0.55, -0.12, 0.44], [-0.05, -0.3, 0.52], [0.48, -0.12, 0.44], [0.9, 0.12, 0.3]], p = [];
    for (let i = 0; i <= 80; i++) { const x = -1.28 + i / 80 * 2.48; let y = 0.32; for (const [bx, by, r] of bosses) if (Math.abs(x - bx) < r) y = Math.min(y, by - Math.sqrt(r * r - (x - bx) * (x - bx)) * 0.9); p.push([x, y]); }
    p.push([1.2, 0.32], [-1.28, 0.32]); return p; })();
  function nuage(c, x, y, l, al) {
    const pts = NUAGE.map(([u, v]) => [x + u * l / 2.4, y + v * l / 2.4]);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore();
    trace(c, pts.concat([pts[0]]), 1, { epaisseur: 2, alpha: al * 0.85, lueur: 6 });
  }
  function pluie(c, x0, x1, y0, y1, t, al) {
    const rnd = C.graine(5); c.save(); c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.globalAlpha *= al * 0.5;
    c.beginPath();
    for (let i = 0; i < 46; i++) { const x = mix(x0, x1, rnd()), ph = (t * 1.6 + rnd()) % 1, y = mix(y0, y1, ph); c.moveTo(x, y); c.lineTo(x - 5, y + 22); }
    c.stroke(); c.restore();
  }
  /* un oiseau en vol, vu de côté, ailes battantes (phase ph) */
  function oiseau(c, x, y, l, ph, al) {
    /* un oiseau en vol vu de loin : le corps, et les deux ailes en arc qui battent */
    const b = Math.sin(ph) * 0.22;
    const aile = s2 => bezier([[x, y], [x + s2 * l * 0.18, y - l * (0.22 + b)], [x + s2 * l * 0.36, y - l * (0.24 + b)], [x + s2 * l * 0.55, y - l * (0.05 + b * 1.6)]], 10);
    trace(c, aile(-1).reverse().concat(aile(1)), 1, { epaisseur: 2.4, alpha: al, lueur: 3 });
    c.save(); c.globalAlpha *= al; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y + l * 0.02, l * 0.08, l * 0.035, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }

  /* ── chaque forme dessinée sur la scène. t : l'instant (figé à la fin pour la case) ;
     r : 0 sur la scène, 1 dans la case (ce qui n'est pas l'emblème s'efface) ── */
  const FORME = [];
  /* 1 · la bénédiction et l'adoration */
  FORME[0] = function (c, t, r, vivant) {
    const reste = 1 - r;
    const gros = lisse((t - T.tout + 0.4) / 1.2);
    C.source(c, SRC[0], SRC[1], 34 + gros * 12, vivant, { force: 0.9 + 0.2 * gros });
    const pose = suite(t, [[0, 'jointes'], [T.combles + 0.6, 'mains', 0.9], [T.benir, 'orant', 1.0], [T.adorer + 0.5, 'genoux', 1.2], [T.petit, 'prosterne', 1.3]]);
    /* les dons qui descendent, la bénédiction qui remonte */
    const desc = fenetre(t, T.combles, T.adorer + 0.4, 0.8, 1) * reste, mont = fenetre(t, T.benir + 0.3, T.adorer + 0.6, 0.8, 1) * reste;
    const pr = C.personne(c, PERS[0], PERS[1], HP, pose, { ...MOD });
    if (desc > 0) grains(c, [SRC[0] - 12, SRC[1] + 40], [pr.main[0], pr.main[1] - 10], vivant, { alpha: desc, n: 8, vitesse: 0.5, r: 10 });
    if (mont > 0) grains(c, [pr.main[0] + 6, pr.main[1] - 20], [SRC[0] + 10, SRC[1] + 40], vivant, { alpha: mont, n: 8, vitesse: 0.5, creme: true, r: 11 });
    /* les idoles, et les liens qui les retiennent */
    /* elles paraissent quand la voix dit qu'elle en libère, les liens cassent à « idoles », puis elles tombent */
    const vi = fenetre(t, T.libere - 0.4, T.idoles + 2.2, 0.7, 1.0) * reste;
    if (vi > 0) {
      const casse = clamp((t - T.idoles) / 0.7), chute = clamp((t - T.idoles - 0.7) / 1.4);
      /* l'argent, le pouvoir, soi-même : à leur vraie taille, posés au sol derrière lui */
      const ID = [[175, pieces, 40], [380, trone, 160], [575, miroir, 180]];
      ID.forEach(([x, f, hl], i) => {
        const a = lisse(clamp(chute * 1.3 - i * 0.15));
        /* l'idole bascule et s'éteint */
        c.save(); c.translate(x + 60, 630); c.rotate(-a * 0.5); c.translate(-(x + 60), -630);
        f(c, x, 630, vi * lisse((t - T.libere + 0.4 - i * 0.2) / 0.6) * (1 - a));
        c.restore();
        /* le lien : de l'idole au corps ; il casse en deux et se retire */
        const de = [x + 20, 630 - hl], a2 = [pr.hanche[0], pr.hanche[1]];
        if (casse < 1) {
          const m = [mix(de[0], a2[0], 0.5), mix(de[1], a2[1], 0.5) + 30];
          const L = courbe(de, m, a2, 24), cut = 0.5 - casse * 0.5;
          const a1 = L.slice(0, Math.max(2, Math.round(24 * cut))), b1 = L.slice(Math.min(22, 24 - Math.round(24 * cut)));
          const o = { epaisseur: 1.8, alpha: vi * (1 - casse) * lisse((t - T.libere - i * 0.2) / 0.5), lueur: 0, couleur: ATT };
          if (casse <= 0) trace(c, L, 1, o); else { trace(c, a1, 1, o); trace(c, b1, 1, o); }
        }
      });
    }
    return pr;
  };
  /* 2 · la demande */
  FORME[1] = function (c, t, r, vivant) {
    const reste = 1 - r;
    C.source(c, SRC[0], SRC[1], 34, vivant, { force: 0.9 });
    const pose = suite(t, [[0, 'debout'], [T.spont - 0.4, 'mains', 1], [T.pardon, 'poitrine', 1.1], [T.puis + 0.2, MAINS_HAUT, 1.1]]);
    const pr = C.personne(c, PERS[0], PERS[1], HP, pose, { ...MOD });
    /* ce qu'on demande, dans l'ordre */
    const L = [[T.pardonM, 'le pardon'], [T.regne, 'le Règne de Dieu'], [T.besoin, 'nos besoins']];
    L.forEach(([ti, s], i) => {
      const a = lisse((t - ti + 0.2) / 0.6) * reste; if (a <= 0) return;
      const y = 300 + i * 92, x = 1250;
      texte(c, String(i + 1), x - 34, y, { police: 'mono', taille: 26, alpha: a * 0.7 });
      mot(c, s, x, y, { taille: i === 1 ? 46 : 40, poids: i === 1 ? 500 : 400, align: 'left', alpha: a, creme: eclat(t, ti, 2.2) });
      if (i === 2) pain(c, x + 290, y - 4, 70, a);
    });
    /* la demande monte des mains ouvertes */
    const mont = fenetre(t, T.spont + 0.3, T.finF2, 0.8, 0.6);
    if (mont > 0) grains(c, [pr.main[0] + 8, pr.main[1] - 10], [SRC[0], SRC[1] + 40], vivant, { alpha: mont, n: 6, vitesse: 0.4, creme: true, r: 9 });
    return pr;
  };
  /* 3 · l'intercession */
  /* la foule, à l'horizon : les plus lointains plus petits et plus haut */
  const FOULE = (() => { const rnd = C.graine(31), f = []; for (let i = 0; i < 9; i++) { const d = rnd(); f.push({ x: 1300 + i * 38 + (rnd() - 0.5) * 14, y: mix(520, 600, d), h: mix(80, 130, d), p: ['debout', 'jointes', 'debout', 'mains'][i % 4], s: rnd() < 0.5 ? -1 : 1 }); } return f.sort((a, b) => a.y - b.y); })();
  function dessineFoule(c, n) {
    FOULE.forEach((p, i) => {
      const a = lisse(n * 1.6 - i * 0.07); if (a <= 0) return;
      C.personne(c, p.x, p.y, p.h, p.p, { ...MOD, tetiere: i % 3 ? 'cheveux' : 'longs', sens: p.s, alpha: a * 0.8, couleur: ATT, lueur: 0 });
      trace(c, courbe([SRC[0] + 20, SRC[1] + 30], [p.x - 60, 200], [p.x, p.y - p.h - 15], 16), a, { epaisseur: 1.4, couleur: COUL.creme, alpha: 0.45 * a, lueur: 0 });
    });
  }
  /* la colline lointaine où se dresse la Croix */
  const COLLINE_X = bezier([[860, 520], [960, 505], [1020, 470], [1080, 466], [1140, 468], [1220, 505], [1320, 520]], 16);
  FORME[2] = function (c, t, r, vivant) {
    const reste = 1 - r;
    C.source(c, SRC[0], SRC[1], 34, vivant, { force: 0.9 });
    /* la Croix, au loin sur sa colline, à « comme Jésus sur la croix » ; elle reste dans la case */
    const vc = lisse((t - T.croix + 0.1) / 0.9);
    if (vc > 0) {
      trace(c, COLLINE_X, vc, { epaisseur: 1.6, alpha: 0.5 * vc, lueur: 0 });
      C.croix(c, 1080, 468, 110, vc, { alpha: 0.75 * vc, couleur: COUL.creme, lueur: 8, epaisseur: 1.8 });
    }
    /* le Christ, derrière celui qui prie : sa prière ne cesse pas */
    const vx = lisse((t - T.christ + 0.2) / 1.0);
    if (vx > 0) {
      const px = C.personne(c, 600, 630, 410, 'orant', { ...JESUS, alpha: vx });
      trace(c, courbe([px.main[0], px.main[1] - 10], [880, 120], [SRC[0] - 20, SRC[1] + 10]), vx, { epaisseur: 3, couleur: COUL.creme, alpha: 0.8 * vx, lueur: 12 });
    }
    const pr = C.personne(c, 800, 630, HP, 'genoux', { ...MOD });
    /* l'autre, pour qui l'on prie */
    const vo = lisse((t - T.f3 - 0.3) / 0.8);
    const po = C.personne(c, 1210, 630, 370, 'debout', { ...MOD, tetiere: 'longs', sens: -1, alpha: Math.max(vo, 1e-4), couleur: ATT });
    /* la prière monte, puis redescend sur l'autre */
    const pa = clamp((t - T.pourAutre) / 1.4);
    const haut = courbe([pr.tete[0] + 20, pr.tete[1] - 20], [930, 140], [SRC[0], SRC[1] + 30]);
    const bas = courbe([SRC[0] + 10, SRC[1] + 30], [1220, 160], [po.tete[0], po.tete[1] - 40]);
    trace(c, haut, clamp(pa * 2), { epaisseur: 2.6, couleur: COUL.creme, alpha: 0.85, lueur: 10 });
    trace(c, bas, clamp(pa * 2 - 1), { epaisseur: 2.6, couleur: COUL.creme, alpha: 0.85, lueur: 10 });
    /* sans frontière : la foule (gardée en mémoire une fois entière), jusqu'à celui qui fait du mal */
    const vf = clamp((t - T.frontiere) / 1.6);
    if (vf > 0 && reste > 0) {
      c.save(); c.globalAlpha *= reste;
      if (vf >= 1 && c.canvas !== NUL.canvas) memoire(c, 'foule', 1080, 150, 840, 470, g => dessineFoule(g, 1)); else dessineFoule(c, vf);
      c.restore();
    }
    const vm = lisse((t - T.mal + 0.1) / 0.9) * reste;
    if (vm > 0) {
      /* à l'écart de la foule, tourné vers celui qui prie, le poing levé au-dessus de la tête */
      const ph = C.personne(c, 1790, 660, 310, POING, { ...MOD, sens: -1, alpha: vm, couleur: ATT, lueur: 2 });
      trace(c, courbe([SRC[0] + 20, SRC[1] + 30], [1700, 160], [ph.tete[0] - 30, ph.tete[1] - 40], 20), clamp((t - T.mal - 0.4) / 1.0), { epaisseur: 2, couleur: COUL.creme, alpha: 0.75 * vm, lueur: 8 });
    }
    return pr;
  };
  /* 4 · l'action de grâce */
  FORME[3] = function (c, t, r, vivant) {
    const reste = 1 - r;
    C.source(c, SRC[0], SRC[1], 34, vivant, { force: 0.95 });
    const pose = suite(t, [[0, 'debout'], [T.merci - 0.6, 'mains', 1], [T.recevoir, MAINS_HAUT, 1.2]]);
    /* l'épreuve : un nuage, la pluie ; la lumière demeure */
    const vn = fenetre(t, T.epreuve - 0.3, T.finF4 + 0.6, 1.0, 1.0) * reste;
    const pr = C.personne(c, PERS[0], PERS[1], HP, pose, { ...MOD });
    if (vn > 0) {
      const nx = mix(1350, 790, sortie(clamp((t - T.epreuve + 0.3) / 1.6)));
      pluie(c, nx - 170, nx + 150, 150, 630, vivant, vn * lisse((t - T.epreuve) / 0.6));
      nuage(c, nx, 140, 400, vn);
    }
    /* le don : une petite lumière descend dans les mains */
    const d = clamp((t - T.don + 0.2) / 1.3);
    if (d > 0) {
      const g = [mix(SRC[0], pr.main[0] + 4, sortie(d)), mix(SRC[1] + 30, pr.main[1] - 16, sortie(d))];
      lueur(c, g[0], g[1], 30, '255,255,255', 0.5); c.save(); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 12; c.beginPath(); c.arc(g[0], g[1], 7, 0, Math.PI * 2); c.fill(); c.restore();
    }
    /* le merci remonte vers celui qui donne */
    const m = clamp((t - T.celui) / 1.0);
    if (m > 0) trace(c, courbe([pr.main[0] + 4, pr.main[1] - 26], [1010, 330], [SRC[0] - 6, SRC[1] + 36]), m, { epaisseur: 2.8, couleur: COUL.creme, alpha: 0.9, lueur: 12 });
    if (vn > 0 && t > T.present) lueur(c, pr.coeur[0], pr.coeur[1] - 40, 160, CREME_RGB, 0.18 * lisse((t - T.present) / 0.8) * vn);
    return pr;
  };
  /* 5 · la louange */
  FORME[4] = function (c, t, r, vivant) {
    C.source(c, SRC[0], SRC[1], 34, vivant, { force: 1 });
    const pose = suite(t, [[0, 'debout'], [T.f5 + 0.5, 'orant', 1.1]]);
    const pr = C.personne(c, PERS[0], PERS[1], HP, pose, { ...MOD });
    /* le chant monte, et rien ne redescend */
    const ch = clamp((t - T.chante + 0.2) / 0.8);
    if (ch > 0) for (let k = 0; k < 3; k++) grains(c, [pr.main[0] - 30 + k * 30, pr.main[1] - 10], [SRC[0] - 40 + k * 40, SRC[1] + 40], vivant + k * 0.37, { alpha: ch, n: 5, vitesse: 0.35, creme: true, r: 9, onde: 14 });
    return pr;
  };

  const f5Lignes = i => FORMES[i].nom.length;
  /* le nom d'une forme, dans sa case */
  function nomCase(c, nom, cx, al, cr) {
    const y = CASE_Y - 16;
    nom.forEach((l, i) => mot(c, l, cx, y - (nom.length - 1 - i) * 34, { taille: 32, poids: 500, alpha: al, creme: cr, halo: 9 }));
  }

  /* ── la scène des cinq formes, de la question jusqu'à la messe ── */
  const DEBUT_A = 743.35, FIN_A = 863.08;
  F.scene({ id: 'm4-formes', t0: DEBUT_A, t1: FIN_A, fonduEntree: 0.8, fonduFin: 0.28, dessine(c, s) {
    const t = s.t;
    /* la question, puis les cinq cases */
    const avant = 1 - lisse((t - T.f1 + 0.4) / 0.6);
    if (avant > 0) {
      C.source(c, SRC[0], SRC[1], 34, t, { force: 0.9 * avant });
      C.personne(c, PERS[0], PERS[1], HP, suite(t, [[0, 'debout'], [T.distingue, 'jointes', 1.2]]), { ...MOD, alpha: avant });
    }
    /* où en est la messe : les cases glissent vers le calice */
    const vers = lisse((t - T.rass + 0.2) / 1.6);
    const kArc = mix(1, 0.94, vers);
    /* la louange porte les autres : les quatre premières cases montent sur des appuis, posées sur la cinquième */
    const porte = lisse((t - T.porte) / 0.9) * (1 - vers);
    const posCase = i => [mix(CASES_X[i], ARC[i][0], vers), mix(CASE_Y, ARC[i][1] - CASE_H * 0.5 * kArc, vers) - (i < 4 ? 26 * porte : 0)];
    /* la louange porte les autres : un socle de lumière sous les cinq cases */
    const so = fenetre(t, T.porte, T.rass, 1.0, 0.8);
    if (so > 0) {
      /* le socle part de la case de la louange et passe sous les quatre autres ; un appui monte vers chacune */
      const y = CASE_Y + CASE_H + 6, x1 = CASES_X[4] + 130, x0 = mix(x1, CASES_X[0] - 120, sortie(clamp((t - T.porte) / 1.0)));
      trace(c, [[x1, y], [x0, y]], 1, { epaisseur: 5, couleur: COUL.creme, alpha: so, lueur: 14 });
      for (let i = 0; i < 4; i++) { const x = CASES_X[i], a = clamp((x1 - x) > 0 && x >= x0 ? 1 : 0) * porte; if (a <= 0) continue;
        for (const dx of [-90, 90]) trace(c, [[x + dx, y], [x + dx, y - 26 * porte - 4]], 1, { epaisseur: 4, couleur: COUL.creme, alpha: so * a, lueur: 8 }); }
    }
    /* les cinq cases (leurs noms se posent après la scène, par-dessus elle) */
    const noms = [];
    for (let i = 0; i < 5; i++) {
      const f = FORMES[i], [cx, cy] = posCase(i);
      const vide = lisse((t - T.cinq - i * 0.22) / 0.5);
      if (vide <= 0) continue;
      const larg = 270 * kArc;
      /* le numéro, et le sol de la case, tant qu'elle attend */
      const rempli = lisse((t - f.t1 - REDUIT * 0.6) / 0.4);
      c.save(); c.globalAlpha *= vide * (1 - vers);
      c.translate(0, cy - CASE_Y); fondCase(c, cx, i, 1, larg);
      texte(c, String(i + 1), cx, cy + CASE_H * 0.62, { police: 'mono', taille: 30, alpha: 0.5 * (1 - rempli) });
      c.restore();
      /* le nom, dès que la voix le dit */
      const dit = lisse((t - f.t0 - 0.9) / 0.6);
      /* l'éclat de la case : quand la scène la joue, quand la messe la redit */
      const redit = [T.adore, T.pardon2, T.monde, T.grace2, T.loue][i];
      const cr = Math.max(t < f.t1 + REDUIT ? fenetre(t, f.t0 + 0.9, f.t1, 0.4, 0.6) : 0, fenetre(t, redit, T.seule + 1.6, 0.3, 0.8), i === 3 ? fenetre(t, T.adg, T.adg + 1.8, 0.3, 0.8) : 0, i === 4 ? so : 0);
      if (dit > 0) noms.push(() => { c.save(); c.translate(cx, cy); c.scale(kArc, kArc); c.translate(-cx, -CASE_Y); nomCase(c, f.nom, cx, dit, cr); c.restore(); });
      /* l'image de la case : la scène réduite, gardée en mémoire */
      if (rempli > 0) {
        const bx = CASES_X[i];
        c.save(); c.globalAlpha *= rempli; c.translate(cx, cy); c.scale(kArc, kArc); c.translate(-bx, -CASE_Y);
        memoire(c, 'forme' + i, bx - 140, CASE_Y - 4, 280, CASE_H + 8, g => {
          g.beginPath(); g.rect(bx - 140, CASE_Y - 4, 280, CASE_H + 8); g.clip();
          versCase(g, bx, CASE_Y, CASE_K); FORME[i](g, f.t1, 1, f.t1);
        });
        c.restore();
      }
    }
    /* la forme qui se joue, puis se range dans sa case */
    for (let i = 0; i < 5; i++) {
      const f = FORMES[i];
      if (t < f.entre || t > f.t1 + REDUIT) continue;
      const u = clamp((t - f.t1) / REDUIT), entre = lisse((t - f.entre) / 0.6);
      c.save(); c.globalAlpha *= entre * (1 - lisse((u - 0.75) / 0.25));
      if (u > 0) { c.beginPath(); c.rect(mix(0, CASES_X[i] - 140, lisse(u)), mix(0, CASE_Y - 4, lisse(u)), mix(F.W, 280, lisse(u)), mix(F.ZONE, CASE_H + 8, lisse(u))); c.clip(); }
      versCaseMix(c, CASES_X[i], CASE_Y, CASE_K, u);
      FORME[i](c, Math.min(t, f.t1), lisse(u), t);
      c.restore();
      /* le nom de la forme, en grand, à gauche de la scène */
      const vn = fenetre(t, f.t0 + 0.9, f.t1 - 0.3, 0.6, 0.6);
      if (vn > 0) {
        if (i === 0) { mot(c, 'Bénédiction', 110, 170, { taille: 52, poids: 500, align: 'left', alpha: vn, creme: eclat(t, T.bened, 1.6) }); mot(c, 'adoration', 110, 236, { taille: 52, poids: 500, align: 'left', alpha: vn * lisse((t - T.ador) / 0.5), creme: Math.max(eclat(t, T.ador, 1.5), eclat(t, T.adorer, 4)) }); }
        else mot(c, ['', 'Demande', 'Intercession', 'Action de grâce', 'Louange'][i], 110, 170, { taille: 52, poids: 500, align: 'left', alpha: vn, creme: eclat(t, f.t0 + 0.9, 1.8) });
        if (i === 3) mot(c, 'merci', 110, 232, { taille: 40, align: 'left', alpha: vn * lisse((t - T.merci) / 0.5), creme: eclat(t, T.merci, 1.6) });
      }
    }
    noms.forEach(n => n());
    /* le dernier psaume : tout ce qui respire loue le Seigneur */
    const vp = fenetre(t, T.psaume, T.messe0 + 0.4, 0.8, 0.8);
    if (vp > 0) {
      c.save(); c.globalAlpha *= vp;
      trace(c, [[160, 556], [1760, 556]], 1, { epaisseur: 1.4, alpha: 0.4, lueur: 0 });
      /* les priants, entiers, gardés en mémoire ; tant qu'ils entrent, on les dessine */
      const tous = g => { const rnd = C.graine(150); for (let i = 0; i < 14; i++) { const x = 200 + i * 112 + (rnd() - 0.5) * 30, h = 70 + rnd() * 40; C.personne(g, x, 556, h, i % 3 === 1 ? 'genouxOrant' : 'orant', { ...MOD, tetiere: i % 2 ? 'longs' : 'cheveux', sens: i < 7 ? 1 : -1, alpha: g === c ? lisse(vp * 2 - i * 0.05) : 1, lueur: 1 }); } };
      if (t > T.psaume + 1.2) memoire(c, 'psaume', 120, 396, 1680, 170, tous); else tous(c);
      for (let i = 0; i < 7; i++) { const ph = t * 5 + i * 1.7, x = 300 + ((i * 260 + t * 40) % 1400), y = 372 + Math.sin(i * 2.1) * 26 + Math.sin(t + i) * 6; oiseau(c, x, y, 34 + (i % 3) * 6, ph, 0.85); }
      c.restore();
    }
    CIT150.alpha = fenetre(t, T.cit - 1.6, T.messe0 + 0.5, 0.7, 0.8);
    if (CIT150.alpha > 0) F.citation(c, t, CIT150);
    /* ── la messe : le calice de la main 3 renaît à la même place ── */
    const vc = lisse((t - T.rass - 0.6) / 1.4);
    if (vc > 0) {
      /* le calice de la main 3, avec son hostie ; à « celle du Christ qui s'offre », l'hostie rayonne */
      const ho = vc, lu = lisse((t - T.christ2) / 0.9);
      C.calice(c, 960, 640, 260, 1, { alpha: vc, hostie: ho, lumiere: lu });
      /* le mot grec */
      const vg = fenetre(t, T.grec - 0.2, T.seule - 0.4, 0.6, 0.8);
      if (vg > 0) {
        texte(c, 'εὐχαριστία', 300, 170, { taille: 58, poids: 500, alpha: vg, couleur: COUL.creme, lueur: 10 });
        texte(c, 'eucharistía', 300, 222, { taille: 32, italique: true, alpha: vg * 0.8 });
        texte(c, 'GREC', 300, 266, { police: 'mono', taille: 30, espace: 4, alpha: vg * 0.6 });
        mot(c, '«\u202faction de grâce\u202f»', 300, 324, { taille: 38, alpha: vg * lisse((t - T.adg) / 0.5), creme: eclat(t, T.adg, 2) });
      }
      /* les prières de chaque case vont au calice, puis n'en font plus qu'une */
      const toutes = lisse((t - T.seule) / 1.2);
      for (let i = 0; i < 5; i++) {
        const redit = [T.adore, T.pardon2, T.monde, T.grace2, T.loue][i];
        const a = clamp((t - redit) / 0.9); if (a <= 0) continue;
        /* chaque trait rejoint la lèvre de la coupe par le côté, sans traverser le calice */
        const [cx, cy] = posCase(i), cote = i < 2 ? -1 : i > 2 ? 1 : -1;
        const de = i === 2 ? [cx - 120, cy + 30] : [cx, cy - (f5Lignes(i) * 34 + 24) * kArc], vers2 = [960 + cote * mix(70, 10, toutes), 388];
        const ctl = i === 2 ? [720, 520] : [mix(de[0], 960, 0.5), Math.min(de[1], 388) - 60];
        trace(c, courbe(de, ctl, vers2), a, { epaisseur: 2.2, couleur: toutes > 0.5 ? COUL.creme : COUL.blanc, alpha: mix(0.55, 0.9, toutes), lueur: 6 + toutes * 8 });
      }
      /* la prière du Christ qui s'offre à son Père */
      const vs = lisse((t - T.christ2 + 0.3) / 1.0);
      if (vs > 0) {
        C.source(c, 960, 95, 30, t, { force: vs, nombre: 20 });
        trace(c, [[960, 640 - 260 * 1.32 - 60], [960, 125]], clamp((t - T.christ2) / 1.4), { epaisseur: 4, couleur: COUL.creme, alpha: vs, lueur: 16 });
      }
      /* l'Église s'unit : des priants de chaque côté */
      /* ils viennent à « son Père, et à laquelle », et restent jusqu'au noir */
      const ve = lisse((t - T.pere + 0.2) / 0.9);
      if (ve > 0) for (const sg of [-1, 1]) for (let j = 0; j < 3; j++) {
        const x = 960 + sg * (690 + j * 85), h = 96 - j * 6, a = lisse(ve * 1.6 - j * 0.15);
        C.personne(c, x, 846, h, 'genoux', { ...MOD, tetiere: j % 2 ? 'longs' : 'cheveux', sens: -sg, alpha: a });
      }
    }
  } });
  const CIT150 = { texte: '«\u202fQue tout ce qui respire loue le Seigneur\u202f! Alléluia\u202f!\u202f»', ref: 'Psaumes 150:6', debut: 'Que tout ce qui respire', apres: A0 + 90, x: 960, y: 230, taille: 50, largeur: 1300 };

  /* ════════════════════════════════════════════════════════════════════
     PARTIE 2 · LES MANIÈRES DE PRIER (866 → 1116,3)
     ════════════════════════════════════════════════════════════════════ */
  const B0 = 863;
  const R = (p, a = B0) => F.quand(p, a), RF = (p, a = B0) => F.finDe(p, a);
  const U = {
    eau: R('La prière a besoin d’eau'), soif: R('a soif'), christ: R('Le Christ est la source'), source: R('la source, et'),
    esprit: R('l’Esprit Saint est l’eau vive'), coule: R('qui en coule'), quatre: R('quatre points d’eau'), puiser: R('vient puiser'),
    parole: R('La Parole de Dieu d’abord'), ecouter: R('écouter Dieu'), repondre: R('lui répondre'),
    liturgie: R('La liturgie ensuite'), grande: R('la grande prière'), prolonge: R('personnelle prolonge'),
    foi: R('la foi, l’espérance'), esperance: R('l’espérance et'), charite: R('la charité, ces'),
    jour: R('le jour présent'), joies: R('ses joies'), peines: R('ses peines'), finSources: RF('rencontrer aujourd’hui'),
    trois: R('On prie aussi de trois manières'), m1: R('La première est la prière vocale'), vocale: R('vocale, la prière'), mots: R('avec des mots :'),
    appris: R('appris ou spontanés'), spont: R('spontanés'), seul: R('dits seul'), autres: R('avec d’autres'), corps: R('avec le corps'),
    debout: R('se tient debout'), genoux: R('s’agenouille'), prosterne: R('se prosterne'), chant: R('avec le chant'),
    jesus: R('Jésus a prié avec des mots'), donne: R('il en a donné'), vraie: R('Une prière vocale devient'), coeur: R('le cœur est présent'), celui: R('à celui à qui'), finM1: RF('à qui l’on parle'),
    m2: R('La deuxième est la méditation'), mediter: R('Méditer, c’est'), texte: R('un texte de la Bible'), image: R('une image sainte'), evt: R('un événement, pour'),
    comprendre: R('pour comprendre ce que'), yrep: R('et y répondre'), marie: R('Le modèle en est Marie'), citM: R('gardait tous ces événements'), finCitM: RF('les méditait dans son cœur'),
    m3: R('La troisième est l’oraison'), contemp: R('la prière contemplative'), therese: R('Une carmélite espagnole'), citT: R('un commerce intime'), finCitT: RF('dont on se sait aimé'),
    silence: R('On y reste devant Dieu'), regardant: R('en le regardant'), laissant: R('en se laissant regarder'),
    paysan: R('Un paysan d’Ars'), cure: R('son curé demandait'), eglise: R('dans l’église, répondait'), citA: R('Je l’avise et'), finCitA: RF('il m’avise'),
    regarde: R('Je le regarde, et'), meregarde: RF('il me regarde'), fidelite: R('L’oraison demande surtout'), heure: R('à heure fixe'), garde: R('qu’on lui garde'), rien: RF('quand on ne ressent rien'),
    chacun: R('Chacun passe de l’une'), appellent: R('car elles s’appellent'), devenir: R('peut devenir silence'), retrouve: R('le silence retrouve'), notrePere: R('du Notre Père'),
    vraies: R('Ce qui les rend vraies'), recueil: R('le recueillement du cœur'), present: R('le fait d’être présent'), finManieres: RF('d’être présent à Dieu'),
    chemin: R('Il existe un chemin'), lectio: R('la lectio divina'), lecture: R('la «\u202flecture divine\u202f»'), siecle: R('Au douzième siècle'), guigues: R('Guigues, l’a'),
    echelle: R('une échelle à quatre'), barreaux: R('quatre barreaux'), lit: R('On lit lentement'), medite: R('On le médite'), repond: R('On répond à Dieu'),
    tait: R('Puis on se tait'), demeure: R('l’on demeure devant'), don: R('comme un don de Dieu'), resumait: R('Guigues le résumait'), citG: R('Cherchez en lisant'),
    lisant: R('en lisant'), meditant: R('en méditant'), priant: R('en priant'), contemplation: R('par la contemplation'), finCitG: RF('par la contemplation'),
    benoit: R('En 2010'), action: R('l’action, quand'), geste: R('un geste concret'), finLectio: RF('concret de charité'),
    temps: R('la prière a besoin de temps'), cesse: R('prier sans cesse'), moments: R('certains moments'), rdv: R('des rendez-vous'),
    matin: R('le matin, pour'), soir: R('le soir, pour'), repas: R('les repas, qu’on'), dimanche: R('le dimanche, autour'), annee: R('au fil de l’année'),
    fetes: R('les fêtes qui'), histoire: R('toute l’histoire du Christ'), lieux: R('Elle propose aussi des lieux'), leglise: R('L’église, où le Christ'),
    tabernacle: R('dans le tabernacle'), armoire: R('la petite armoire'), coin: R('Un coin de prière'), monastere: R('Un monastère, pour'),
    sanctuaire: R('Un sanctuaire, vers'), pelerin: R('en pèlerin'), partout: R('Dieu est partout'), corpsB: R('nous avons un corps'), arreter: R('nous aident à nous arrêter'), finB: RF('à nous arrêter'),
  };

  /* un arc en plein cintre : le demi-cercle du haut, de gauche à droite */
  const arche = (x, y, r, n = 32) => { const p = []; for (let k = 0; k <= n; k++) { const q = Math.PI + k / n * Math.PI; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } return p; };

  /* ── 1 · les sources : l'eau vive court sous la terre, quatre puits y descendent ── */
  const SOL = 470, VEINE = 655;
  const PUITS_X = [640, 940, 1240, 1540];
  const VEINE_PTS = bezier([[318, SOL + 8], [330, 560], [360, VEINE], [470, VEINE], [700, VEINE - 18], [900, VEINE + 16], [1100, VEINE], [1300, VEINE - 16], [1500, VEINE + 14], [1700, VEINE], [1800, VEINE - 6], [1860, VEINE + 4], [1920, VEINE]], 12);
  const CAILLOUX = (() => { const r = C.graine(88), p = []; for (let i = 0; i < 26; i++) { const x = 40 + r() * 1840, y = SOL + 30 + r() * 340, w = 6 + r() * 14; p.push(bezier([[x - w, y], [x - w, y - w * 0.6], [x + w, y - w * 0.7], [x + w, y]], 6).concat([[x - w, y]])); } return p; })();
  /* une ancre : la tige, le jas, les deux bras courbes et leurs pattes */
  function ancre(c, x, y, h, al) {
    const o = { epaisseur: Math.max(2, h / 28), alpha: al, lueur: 6 };
    trace(c, F.cercle(x, y - h * 0.86, h * 0.08, 24), 1, o);
    trace(c, [[x, y - h * 0.78], [x, y]], 1, o);
    trace(c, [[x - h * 0.22, y - h * 0.62], [x + h * 0.22, y - h * 0.62]], 1, o);
    trace(c, bezier([[x - h * 0.36, y - h * 0.3], [x - h * 0.34, y - h * 0.04], [x - h * 0.14, y + h * 0.02], [x, y]], 12), 1, o);
    trace(c, bezier([[x + h * 0.36, y - h * 0.3], [x + h * 0.34, y - h * 0.04], [x + h * 0.14, y + h * 0.02], [x, y]], 12), 1, o);
    trace(c, [[x - h * 0.42, y - h * 0.24], [x - h * 0.36, y - h * 0.3], [x - h * 0.28, y - h * 0.24]], 1, o);
    trace(c, [[x + h * 0.42, y - h * 0.24], [x + h * 0.36, y - h * 0.3], [x + h * 0.28, y - h * 0.24]], 1, o);
  }
  /* un autel de pierre : la table et son pied */
  function autel(c, x, y, l, h, al) {
    const pts = [[x - l / 2, y], [x - l / 2 + 8, y - h + 10], [x - l / 2 - 6, y - h + 10], [x - l / 2 - 6, y - h], [x + l / 2 + 6, y - h], [x + l / 2 + 6, y - h + 10], [x + l / 2 - 8, y - h + 10], [x + l / 2, y], [x - l / 2, y]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, pts, 1, { epaisseur: 2, alpha: al, lueur: 5 });
  }
  /* le soleil sur l'horizon : un disque à demi levé, et ses rayons */
  function soleil(c, x, y, r, al, leve = 0.5) {
    const cy = y + r * (1 - leve * 2) * 0.9;
    c.save(); c.beginPath(); c.rect(x - r * 4, y - r * 4, r * 8, r * 4); c.clip();
    lueur(c, x, cy, r * 3, '255,255,255', 0.3 * al);
    trace(c, F.cercle(x, cy, r, 40), 1, { epaisseur: 2.2, alpha: al, lueur: 8 });
    for (let k = 0; k < 9; k++) { const q = Math.PI + (k + 0.5) / 9 * Math.PI; trace(c, [[x + Math.cos(q) * r * 1.35, cy + Math.sin(q) * r * 1.35], [x + Math.cos(q) * r * 1.9, cy + Math.sin(q) * r * 1.9]], 1, { epaisseur: 2, alpha: al * 0.8, lueur: 0 }); }
    c.restore();
    trace(c, [[x - r * 2.6, y], [x + r * 2.6, y]], 1, { epaisseur: 1.6, alpha: al * 0.6, lueur: 0 });
  }

  F.scene({ id: 'm4-sources', t0: 866.75, t1: U.finSources + 0.55, fonduEntree: 0.8, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* le sol, en coupe : la surface, quelques cailloux dans la terre */
    trace(c, [[0, SOL], [1920, SOL]], clamp((t - U.eau + 0.2) / 1.2), { epaisseur: 2, alpha: 0.7, lueur: 4 });
    const vs = lisse((t - U.eau - 0.4) / 1.2);
    for (const p of CAILLOUX) trace(c, p, 1, { epaisseur: 1.2, alpha: 0.3 * vs, lueur: 0 });
    /* celui qui a soif : il arrive, s'arrête, tête basse */
    const arr = sortie(clamp((t - U.eau) / 2.6));
    const xm = mix(2010, 1760, arr), marche = arr < 1;
    const pm = suite(t, [[0, 'marche'], [U.eau + 2.6, { ...P.debout, tete: 0.4 }, 0.6], [U.jour + 0.6, 'marche', 0.5], [U.joies, 'genoux', 1.2]]);
    const xm2 = t > U.jour + 0.6 ? mix(1760, 1660, sortie(clamp((t - U.jour - 0.6) / 1.2))) : xm;
    C.personne(c, xm2, SOL, 175, pm, { ...MOD, sens: -1, marche: (marche || (t > U.jour + 0.6 && t < U.joies + 0.6)) ? C.pas(2010 - xm2, 175) : undefined });
    /* le Christ, la source : l'eau jaillit à ses pieds et descend dans la terre */
    const vc = lisse((t - U.christ + 0.2) / 1.0);
    if (vc > 0) {
      C.personne(c, 230, SOL, 205, 'debout', { ...JESUS, alpha: vc });
      mot(c, 'le Christ, la source', 175, SOL + 52, { taille: 30, alpha: vc, creme: eclat(t, U.source, 1.8) });
      const vj = lisse((t - U.source) / 0.8);
      if (vj > 0) {
        /* le jaillissement : quelques gerbes qui montent et retombent */
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 9; k++) { const ph = (t * 0.9 + k / 9) % 1, dx = (k - 4) * 4.5, hh = 30 + (k % 3) * 9;
          const x = 300 + dx * ph * 2, y = SOL - 4 * hh * ph * (1 - ph); lueur(c, x, y, 6, CREME_RGB, 0.7 * vj * Math.sin(ph * Math.PI)); }
        c.restore();
        lueur(c, 300, SOL - 8, 40, CREME_RGB, 0.35 * vj);
      }
    }
    /* l'eau vive, sous la terre */
    const ve = clamp((t - U.esprit + 0.3) / 2.2);
    if (ve > 0) C.eau(c, VEINE_PTS, t, { prog: ve, largeur: 12 });
    const vl = lisse((t - U.esprit) / 0.7);
    if (vl > 0) mot(c, 'l’Esprit Saint, l’eau vive', 1000, VEINE + 86, { taille: 30, alpha: vl, creme: Math.max(0.55, eclat(t, U.esprit, 2.4)) });
    /* les quatre puits, et ce que chacun donne */
    const NOMS = [['La Parole de Dieu'], ['La liturgie'], ['La foi, l’espérance', 'et la charité'], ['Le jour présent']];
    const QUAND = [U.parole, U.liturgie, U.foi, U.jour];
    for (let i = 0; i < 4; i++) {
      const x = PUITS_X[i], vp = lisse((t - U.quatre - i * 0.3) / 0.7);
      if (vp <= 0) continue;
      const lit = clamp((t - QUAND[i]) / 1.0), cr = eclat(t, QUAND[i] + 0.2, i === 2 ? 5 : 3.4);
      /* le puits descend jusqu'à l'eau : son conduit de pierre dans la terre */
      const rx = 52;
      c.save(); c.globalAlpha *= vp; c.fillStyle = '#000'; c.fillRect(x - rx, SOL, rx * 2, VEINE - SOL); c.restore();
      trace(c, [[x - rx, SOL + 4], [x - rx, VEINE - 4]], vp, { epaisseur: 1.6, alpha: 0.6, lueur: 0 });
      trace(c, [[x + rx, SOL + 4], [x + rx, VEINE - 4]], vp, { epaisseur: 1.6, alpha: 0.6, lueur: 0 });
      for (let k = 1; k < 6; k++) trace(c, [[x - rx, SOL + k * 31], [x + rx, SOL + k * 31]], vp, { epaisseur: 1, alpha: 0.18, lueur: 0 });
      /* l'eau vive remonte dans le puits quand on y vient puiser */
      if (lit > 0) C.eau(c, [[x, VEINE], [x, SOL + 6]], t, { prog: lit, largeur: 9 });
      C.puits(c, x, SOL, 150, t, { prog: vp, eau: lit });
      /* le nom et l'emblème */
      const vn = lisse((t - QUAND[i] + 0.2) / 0.6);
      NOMS[i].forEach((l, k) => mot(c, l, x, 150 + k * 38 - (NOMS[i].length - 1) * 38, { taille: 32, poids: 500, alpha: vn, creme: cr }));
      const ye = 300;
      if (i === 0 && vn > 0) {
        C.bible(c, x, ye, 150, vn, { lumiere: lit });
        mot(c, 'écouter', x - 40, ye + 50, { taille: 30, align: 'right', alpha: lisse((t - U.ecouter) / 0.5), creme: eclat(t, U.ecouter, 1.4) });
        mot(c, 'répondre', x + 40, ye + 50, { taille: 30, align: 'left', alpha: lisse((t - U.repondre) / 0.5), creme: eclat(t, U.repondre, 1.4) });
        texte(c, '·', x, ye + 50, { taille: 26, alpha: 0.6 * lisse((t - U.repondre) / 0.5) });
      }
      if (i === 1 && vn > 0) { autel(c, x, ye + 40, 130, 70, vn); C.calice(c, x, ye - 30, 58, vn, { hostie: lisse((t - U.grande) / 0.8), lumiere: lit * 0.6 }); }
      if (i === 2) {
        const a1 = lisse((t - U.foi - 0.2) / 0.5), a2 = lisse((t - U.esperance) / 0.5), a3 = lisse((t - U.charite) / 0.5);
        if (a1 > 0) C.croix(c, x - 70, ye + 34, 92, a1, { epaisseur: 2, lueur: 8 });
        if (a2 > 0) ancre(c, x, ye + 32, 86, a2);
        if (a3 > 0) C.coeur(c, x + 72, ye - 6, 40, a3, { allume: lit * 0.8 });
      }
      if (i === 3 && vn > 0) {
        soleil(c, x - 30, ye + 30, 26, vn * lisse((t - U.joies + 0.3) / 0.6) || vn * 0.001, 0.55);
        const vpn = lisse((t - U.peines) / 0.6);
        if (vpn > 0) { pluie(c, x + 20, x + 100, ye - 10, ye + 40, t, vpn); nuage(c, x + 62, ye - 22, 110, vpn); }
      }
    }
  } });

  /* ── 2 · les trois manières : chacune se joue, puis se range dans sa case ── */
  const SRC2 = [1080, 150], XP = 760;
  /* les autres priants, en profondeur : deux au fond, plus petits et plus haut, un devant à droite ;
     assez écartés pour que, prosternés, aucun ne touche l'autre */
  const AUTRES = [[300, 572, 300, 'longs', 0], [1120, 572, 300, 'cheveux', 0], [1460, 646, 380, 'longs', 1]];
  /* une parole qui monte, en petits mots */
  function paroles(c, x, y, t, t0, al, mots2) {
    mots2.forEach((m2, k) => {
      const ph = ((t - t0) * 0.32 + k / mots2.length) % 1; if (t < t0 + k * 0.6) return;
      texte(c, m2, x + 30 + ph * 120, y - 20 - ph * 150, { police: 'literata', italique: true, taille: 30, alpha: al * Math.sin(ph * Math.PI) * 0.9 });
    });
  }
  /* une portée de plain-chant : quatre lignes, une clé, des notes carrées et leurs neumes */
  function portee(c, x, y, l, al, prog) {
    for (let k = 0; k < 4; k++) trace(c, [[x, y + k * 16], [x + l, y + k * 16]], prog, { epaisseur: 1.2, alpha: al * 0.7, lueur: 0 });
    trace(c, [[x + 10, y + 12], [x + 10, y + 36], [x + 20, y + 36]], prog, { epaisseur: 2.4, alpha: al, lueur: 0 });
    const notes = [3, 2, 2, 1, 0.5, 1, 2, 2.5, 2, 3, 3];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#fff';
    notes.forEach((n, i) => { const u = (i + 1.4) / (notes.length + 1); if (u > prog) return; const nx = x + u * l, ny = y + n * 16; c.fillRect(nx - 6, ny - 6, 12, 12); if (i === 3 || i === 7) c.fillRect(nx + 8, ny - 14, 12, 12); });
    c.restore();
  }
  /* une icône : un panneau cintré, un fond doré, la Mère et l'Enfant, auréolés, sans visage */
  function icone(c, x, y, h, al) {
    const w = h * 0.72, o = { epaisseur: Math.max(1.4, h / 70), alpha: al, lueur: 5 };
    const cadre = [[x - w / 2, y]].concat(arche(x, y - h + w / 2, w / 2)).concat([[x + w / 2, y]]);
    c.save(); c.globalAlpha *= al; c.fillStyle = `rgba(${CREME_RGB},0.10)`; c.beginPath(); cadre.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore();
    trace(c, cadre.concat([cadre[0]]), 1, o);
    const k = h / 160, X = u => x + u * k, Y = v => y - v * k;
    /* la Mère : le maphorion qui couvre la tête et les épaules */
    trace(c, F.cercle(X(-6), Y(112), 20 * k, 30), 1, { ...o, couleur: COUL.creme, alpha: al * 0.8, lueur: 4 });                 /* l'auréole */
    trace(c, bezier([[X(-34), Y(8)], [X(-36), Y(70)], [X(-24), Y(110)], [X(-6), Y(116)], [X(12), Y(110)], [X(24), Y(80)], [X(30), Y(8)]], 16), 1, o);
    trace(c, F.cercle(X(-6), Y(104), 9 * k, 24), 1, o);
    /* l'Enfant sur son bras */
    trace(c, F.cercle(X(16), Y(70), 11 * k, 24), 1, { ...o, couleur: COUL.creme, alpha: al * 0.8, lueur: 4 });
    trace(c, F.cercle(X(16), Y(70), 5.5 * k, 20), 1, o);
    trace(c, bezier([[X(6), Y(60)], [X(4), Y(40)], [X(18), Y(32)], [X(28), Y(46)], [X(26), Y(60)]], 10), 1, o);
  }
  /* un nouveau-né dans les bras de sa mère : l'événement qu'on médite */
  function naissance(c, x, y, h, al) {
    /* les avant-bras portés à l'horizontale, contre la poitrine : on berce */
    const p = C.personne(c, x, y, h, { ...P.mains, tete: 0.45, bp: [0.2, 1.55, 1.75], ba: [0.15, 1.5, 1.7] }, { ...MOD, tetiere: 'longs', alpha: al });
    if (!p) return;
    /* l'enfant emmailloté, à la taille d'un nouveau-né (un peu moins du tiers de l'adulte) */
    const bx = p.main[0] - h * 0.06, by = p.main[1] - h * 0.035;
    c.save(); c.globalAlpha *= al; c.beginPath(); c.ellipse(bx, by, h * 0.11, h * 0.042, -0.12, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(bx + h * 0.1, by - h * 0.022, h * 0.036, 0, Math.PI * 2); c.fill(); c.stroke();
    for (const d of [-0.04, 0, 0.04]) { c.beginPath(); c.moveTo(bx + d * h - h * 0.01, by - h * 0.04); c.lineTo(bx + d * h + h * 0.012, by + h * 0.04); c.globalAlpha = al * 0.5; c.lineWidth = 1; c.stroke(); }
    c.restore();
  }
  /* la pose assise sans tabouret : on la pose sur un banc */
  const SUR_BANC = { ...P.assis, siege: 0 };
  /* un banc d'église de bois : l'assise, le dossier, les joues */
  function banc(c, x, y, l, h, al) {
    const o = { epaisseur: 2, alpha: al, lueur: 4 };
    const pl = [[x - l / 2, y], [x - l / 2, y - h], [x - l / 2 - 10, y - h * 1.9], [x - l / 2 + 6, y - h * 1.9], [x - l / 2 + 16, y - h], [x + l / 2, y - h], [x + l / 2, y]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pl.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, [[x - l / 2 - 4, y - h], [x + l / 2 + 4, y - h]], 1, { ...o, epaisseur: 3 });
    trace(c, [[x - l / 2, y], [x - l / 2, y - h], [x - l / 2 - 10, y - h * 1.9], [x - l / 2 + 6, y - h * 1.9], [x - l / 2 + 16, y - h]], 1, o);
    trace(c, [[x + l / 2 - 6, y], [x + l / 2 - 6, y - h]], 1, o);
  }
  /* un chapeau de feutre à larges bords, posé */
  function chapeau(c, x, y, l, al) {
    const o = { epaisseur: 1.8, alpha: al, lueur: 3 };
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y - l * 0.04, l / 2, l * 0.1, 0, 0, Math.PI * 2); c.fill(); c.restore();
    trace(c, F.cercle(0, 0, 1, 40).map(([u, v]) => [x + u * l / 2, y - l * 0.04 + v * l * 0.1]), 1, o);
    const cal = bezier([[x - l * 0.26, y - l * 0.06], [x - l * 0.26, y - l * 0.36], [x + l * 0.26, y - l * 0.36], [x + l * 0.26, y - l * 0.06]], 12);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); cal.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, cal, 1, o);
  }
  /* le tabernacle sur son autel : une armoire de bois doré, sa porte, une croix au sommet ;
     o.ouvert entrouvre la porte sur le ciboire */
  function tabernacle(c, x, y, h, al, o = {}) {
    const w = h * 0.7, op = { epaisseur: Math.max(1.6, h / 50), alpha: al, lueur: 6, couleur: o.creme ? COUL.creme : COUL.blanc };
    const boite = [[x - w / 2, y], [x - w / 2, y - h * 0.78], [x, y - h * 0.92], [x + w / 2, y - h * 0.78], [x + w / 2, y], [x - w / 2, y]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); boite.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, boite, 1, op);
    trace(c, [[x - w * 0.3, y - h * 0.08], [x - w * 0.3, y - h * 0.62], [x + w * 0.3, y - h * 0.62], [x + w * 0.3, y - h * 0.08], [x - w * 0.3, y - h * 0.08]], 1, { ...op, epaisseur: op.epaisseur * 0.7, alpha: al * 0.8 });
    trace(c, [[x, y - h * 0.92], [x, y - h * 1.12]], 1, op); trace(c, [[x - h * 0.07, y - h * 1.05], [x + h * 0.07, y - h * 1.05]], 1, op);
    trace(c, [[x + w * 0.2, y - h * 0.36], [x + w * 0.2, y - h * 0.3]], 1, { ...op, epaisseur: op.epaisseur * 1.4 });
    const ouv = clamp(o.ouvert || 0);
    if (ouv > 0) {
      /* la porte tourne sur ses gonds : on voit le ciboire, la coupe couverte où l'on garde les hosties */
      c.save(); c.globalAlpha *= al * ouv; c.fillStyle = '#000'; c.fillRect(x - w * 0.3, y - h * 0.62, w * 0.6, h * 0.54); c.restore();
      const cb = [[x - w * 0.16, y - h * 0.08], [x - w * 0.05, y - h * 0.14], [x - w * 0.04, y - h * 0.26], [x - w * 0.18, y - h * 0.3], [x - w * 0.18, y - h * 0.38], [x, y - h * 0.46], [x + w * 0.18, y - h * 0.38], [x + w * 0.18, y - h * 0.3], [x + w * 0.04, y - h * 0.26], [x + w * 0.05, y - h * 0.14], [x + w * 0.16, y - h * 0.08]];
      trace(c, cb, ouv, { ...op, couleur: COUL.creme, epaisseur: op.epaisseur * 0.8 });
      lueur(c, x, y - h * 0.3, h * 0.5, CREME_RGB, 0.3 * ouv * al);
      trace(c, [[x - w * 0.3, y - h * 0.08], [x - w * 0.3 - w * 0.5 * ouv, y - h * 0.12], [x - w * 0.3 - w * 0.5 * ouv, y - h * 0.66], [x - w * 0.3, y - h * 0.62]], 1, { ...op, epaisseur: op.epaisseur * 0.8 });
    }
  }
  /* la lampe du sanctuaire, suspendue à sa chaîne, toujours allumée */
  function lampe(c, x, y0, y, l, t, al) {
    trace(c, [[x, y0], [x, y - l * 0.5]], 1, { epaisseur: 1.2, alpha: al * 0.6, lueur: 0, pointille: [4, 4] });
    const v = bezier([[x - l * 0.5, y - l * 0.5], [x - l * 0.5, y + l * 0.2], [x + l * 0.5, y + l * 0.2], [x + l * 0.5, y - l * 0.5]], 12);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); v.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, v.concat([v[0]]), 1, { epaisseur: 1.6, alpha: al, lueur: 4 });
    const f = 0.85 + 0.15 * Math.sin(t * 7);
    lueur(c, x, y - l * 0.7, l * 2.4 * f, CREME_RGB, 0.35 * al);
    const fl = bezier([[x - l * 0.14, y - l * 0.5], [x - l * 0.16, y - l * 0.8], [x, y - l * (0.95 + 0.1 * f)], [x, y - l * (1.05 + 0.1 * f)], [x, y - l * 0.95], [x + l * 0.16, y - l * 0.8], [x + l * 0.14, y - l * 0.5]], 8);
    c.save(); c.globalAlpha *= al; c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 10; c.beginPath(); fl.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
  }
  /* une horloge : le cadran, ses heures, les aiguilles à une heure fixe */
  function horloge(c, x, y, r, al, h0 = 7, m0 = 0) {
    trace(c, F.cercle(x, y, r, 60), 1, { epaisseur: 2.2, alpha: al, lueur: 6 });
    for (let k = 0; k < 12; k++) { const q = k / 12 * Math.PI * 2; trace(c, [[x + Math.sin(q) * r * 0.82, y - Math.cos(q) * r * 0.82], [x + Math.sin(q) * r * 0.94, y - Math.cos(q) * r * 0.94]], 1, { epaisseur: k % 3 ? 1.2 : 2.4, alpha: al * 0.8, lueur: 0 }); }
    const qh = (h0 % 12 + m0 / 60) / 12 * Math.PI * 2, qm = m0 / 60 * Math.PI * 2;
    trace(c, [[x, y], [x + Math.sin(qh) * r * 0.5, y - Math.cos(qh) * r * 0.5]], 1, { epaisseur: 4, couleur: COUL.creme, alpha: al, lueur: 6 });
    trace(c, [[x, y], [x + Math.sin(qm) * r * 0.76, y - Math.cos(qm) * r * 0.76]], 1, { epaisseur: 2.6, couleur: COUL.creme, alpha: al, lueur: 6 });
  }

  /* un membre plein (manche, bras) de a à b, largeurs wa et wb */
  function membrePlein(c, a, b, wa, wb, al, ep) {
    const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(v[0], v[1]) || 1, n = [-v[1] / l, v[0] / l];
    const pts = [[a[0] + n[0] * wa, a[1] + n[1] * wa], [b[0] + n[0] * wb, b[1] + n[1] * wb], [b[0] - n[0] * wb, b[1] - n[1] * wb], [a[0] - n[0] * wa, a[1] - n[1] * wa]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke(); c.restore();
  }
  const dirM = a => [Math.sin(a), Math.cos(a)];
  /* LE PAYSAN D'ARS, vers 1830 : la blouse de toile bleue des campagnes (ici en trait), ample, qui
     tombe des épaules sur les cuisses, froncée sous l'empiècement ; le pantalon de toile ; des sabots
     de bois. La blouse se pose sur la personne, puis le bras proche se redessine par-dessus. */
  function paysan(c, x, y, h, pose, al, siege) {
    const q = C.personne(NUL, x, y, h, pose, { ...MOD, alpha: 1 });
    if (q && siege) siege(c, q.hanche[0], q.hanche[1] + h * 0.068);
    const p = C.personne(c, x, y, h, pose, { ...MOD, alpha: al });
    if (!p) return p;
    const ep = Math.max(1.3, h / 210) * 2, H = (o, u, v) => [o[0] + u * h, o[1] + v * h];
    const cuisse = dirM(pose.jp[0]), hc = (k, v) => [p.hanche[0] + cuisse[0] * k * h, p.hanche[1] + cuisse[1] * k * h + v * h];
    /* les sabots, sous les pieds : une coque de bois au bout relevé */
    const genou = [p.hanche[0] + cuisse[0] * 0.245 * h, p.hanche[1] + cuisse[1] * 0.245 * h], tib = dirM(pose.jp[0] + pose.jp[1]);
    const cheville = [genou[0] + tib[0] * 0.235 * h, y];
    for (const dx of [-0.025, 0]) {
      const x0 = cheville[0] + dx * h - 0.03 * h, x1 = x0 + 0.165 * h;
      const sab = bezier([[x0, y], [x0 - 0.008 * h, y - 0.05 * h], [x0 + 0.03 * h, y - 0.06 * h], [x0 + 0.07 * h, y - 0.055 * h], [x0 + 0.11 * h, y - 0.05 * h], [x1, y - 0.045 * h], [x1 + 0.01 * h, y - 0.02 * h]], 8).concat([[x1 - 0.01 * h, y], [x0, y]]);
      c.save(); c.globalAlpha *= al * (dx ? 0.75 : 1); c.fillStyle = '#000'; c.beginPath(); sab.forEach((s2, i) => i ? c.lineTo(s2[0], s2[1]) : c.moveTo(s2[0], s2[1])); c.fill(); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke(); c.restore();
    }
    /* la blouse */
    const bl = [H(p.epaule, -0.07, 0.01), H(p.epaule, -0.02, -0.03), H(p.epaule, 0.04, -0.01), H(p.epaule, 0.08, 0.09), H(p.hanche, 0.095, -0.1),
      hc(0.12, -0.055), hc(0.17, -0.04), hc(0.17, 0.045), hc(0.06, 0.07), H(p.hanche, -0.085, 0.06), H(p.hanche, -0.095, -0.08)];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); bl.forEach((s2, i) => i ? c.lineTo(s2[0], s2[1]) : c.moveTo(s2[0], s2[1])); c.closePath(); c.fill();
    c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke();
    /* l'empiècement et les fronces */
    c.lineWidth = ep * 0.45; c.globalAlpha *= 0.65; c.beginPath(); const e1 = H(p.epaule, -0.06, 0.08), e2 = H(p.epaule, 0.075, 0.085); c.moveTo(e1[0], e1[1]); c.quadraticCurveTo((e1[0] + e2[0]) / 2, e1[1] + 0.012 * h, e2[0], e2[1]);
    for (const u of [-0.03, 0.0, 0.03, 0.055]) { const f0 = H(p.epaule, u, 0.09), f1 = H(p.epaule, u + 0.01, 0.2); c.moveTo(f0[0], f0[1]); c.lineTo(f1[0], f1[1]); }
    c.stroke(); c.restore();
    /* le bras proche, dans sa manche, et sa main posée sur le genou */
    const coude = [p.epaule[0] + dirM(pose.bp[0])[0] * 0.18 * h, p.epaule[1] + dirM(pose.bp[0])[1] * 0.18 * h];
    const poignet = [coude[0] + dirM(pose.bp[1])[0] * 0.155 * h, coude[1] + dirM(pose.bp[1])[1] * 0.155 * h];
    membrePlein(c, p.epaule, coude, 0.045 * h, 0.04 * h, al, ep);
    membrePlein(c, coude, poignet, 0.04 * h, 0.036 * h, al, ep);
    const mn = [poignet[0] + dirM(pose.bp[2])[0] * 0.04 * h, poignet[1] + dirM(pose.bp[2])[1] * 0.04 * h];
    c.save(); c.globalAlpha *= al; c.beginPath(); c.ellipse(mn[0], mn[1], 0.04 * h, 0.022 * h, Math.atan2(mn[1] - poignet[1], mn[0] - poignet[0]), 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke(); c.restore();
    return p;
  }
  /* LE CURÉ : la soutane, le petit collet (la courte pèlerine sur les épaules) et le rabat blanc au cou */
  function cure(c, x, y, h, pose, al) {
    const p = C.personne(c, x, y, h, pose, { habit: 'robe', tetiere: 'cheveux', alpha: al });
    if (!p) return p;
    const ep = Math.max(1.3, h / 210) * 2, H = (o, u, v) => [o[0] + u * h, o[1] + v * h];
    const col = bezier([H(p.epaule, -0.05, -0.025), H(p.epaule, -0.1, 0.03), H(p.epaule, -0.1, 0.1), H(p.epaule, -0.06, 0.135), H(p.epaule, 0.0, 0.15), H(p.epaule, 0.07, 0.14), H(p.epaule, 0.095, 0.1), H(p.epaule, 0.09, 0.04), H(p.epaule, 0.06, -0.005), H(p.epaule, 0.045, -0.02)], 6);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); col.forEach((s2, i) => i ? c.lineTo(s2[0], s2[1]) : c.moveTo(s2[0], s2[1])); c.closePath(); c.fill();
    c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke();
    /* le rabat : deux petites bandes blanches sous le menton */
    const r0 = H(p.epaule, 0.048, -0.012);
    c.fillStyle = '#fff'; c.globalAlpha *= 0.9; c.fillRect(r0[0], r0[1], 0.022 * h, 0.05 * h);
    /* les boutons de la soutane, sur le devant */
    c.globalAlpha = al * 0.7; for (let k = 0; k < 7; k++) { const b = H(p.epaule, 0.082 - k * 0.002, 0.17 + k * 0.035); c.beginPath(); c.arc(b[0], b[1], 0.0045 * h, 0, Math.PI * 2); c.fill(); }
    c.restore();
    return p;
  }
  /* LA CUCULLE DES CHARTREUX : le capuchon pointu, qui encadre le visage et retombe sur les épaules,
     et la bande qui joint, sur le côté, le devant et le dos de la coule */
  function cuculle(c, p, pose, h, al) {
    const ta = pose.t + pose.tete, Lt = 0.066 * h, up = [Math.sin(ta), -Math.cos(ta)], fw = [Math.cos(ta), Math.sin(ta)];
    const P2 = (f, u) => [p.tete[0] + fw[0] * f * Lt + up[0] * u * Lt, p.tete[1] + fw[1] * f * Lt + up[1] * u * Lt];
    const cap = bezier([P2(0.6, 1.15), P2(0.95, 0.4), P2(0.85, -0.6), P2(0.45, -1.15), P2(0.2, -1.6), P2(0.3, -2.2), P2(-0.4, -2.4), P2(-1.0, -2.3), P2(-1.35, -1.7), P2(-1.3, -0.6), P2(-1.35, 0.4), P2(-1.55, 1.3), P2(-1.7, 2.2), P2(-1.0, 1.7), P2(-0.5, 1.55), P2(0.1, 1.45), P2(0.6, 1.15)], 4);
    const ep = Math.max(1.3, h / 210) * 2;
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); cap.forEach((s2, i) => i ? c.lineTo(s2[0], s2[1]) : c.moveTo(s2[0], s2[1])); c.closePath(); c.fill();
    c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = ep; c.stroke();
    /* le bord du capuchon autour du visage */
    const bord = bezier([P2(0.45, 1.0), P2(0.78, 0.35), P2(0.7, -0.55), P2(0.35, -1.05)], 8);
    c.lineWidth = ep * 0.5; c.globalAlpha *= 0.6; c.beginPath(); bord.forEach((s2, i) => i ? c.lineTo(s2[0], s2[1]) : c.moveTo(s2[0], s2[1])); c.stroke();
    /* la bande de côté */
    c.beginPath(); c.moveTo(p.epaule[0] - 0.01 * h, p.epaule[1] + 0.03 * h); c.lineTo(p.hanche[0] - 0.015 * h, p.hanche[1] + 0.02 * h);
    c.moveTo(p.epaule[0] + 0.025 * h, p.epaule[1] + 0.03 * h); c.lineTo(p.hanche[0] + 0.02 * h, p.hanche[1] + 0.02 * h); c.stroke();
    c.restore();
  }
  const FORMEB = [];
  /* la prière vocale */
  FORMEB[0] = function (c, t, r, vivant) {
    const reste = 1 - r;
    const groupe = fenetre(t, U.autres - 0.2, U.jesus - 0.5, 0.8, 0.6) * reste, jsus = fenetre(t, U.jesus + 0.1, U.vraie - 0.7, 0.7, 0.6) * reste;
    const seul = 1 - Math.max(groupe > 0 && t > U.autres ? 0 : 0, jsus);
    C.source(c, SRC2[0], SRC2[1], 32, vivant, { force: 0.9 * (1 - jsus) });
    const corpsP = (base) => suite(t, [[0, base], [U.debout - 0.3, 'jointes', 0.6], [U.genoux - 0.1, 'genoux', 0.8], [U.prosterne - 0.1, 'prosterne', 0.9], [U.chant - 0.3, 'genouxOrant', 0.8], [U.jesus + 0.6, 'jointes', 0.8]]);
    let pose = corpsP('debout');
    if (t < U.debout - 0.3) pose = suite(t, [[0, 'debout'], [U.vocale, 'jointes', 0.8], [U.appris - 0.2, ASSIS_LIVRE.bp ? { ...P.jointes, tete: 0.45, bp: [0.3, 1.7, 1.9], ba: [0.25, 1.65, 1.85] } : 'jointes', 0.6], [U.spont, 'mains', 0.7], [U.seul + 0.4, 'jointes', 0.7]]);
    /* les autres priants : ils prient avec lui, du même corps */
    const autres = avant => { if (groupe > 0) AUTRES.forEach(([x, y, h, tt, dev], i) => { if (!!dev === avant) C.personne(c, x, y, h, pose, { ...MOD, tetiere: tt, alpha: groupe * lisse((t - U.autres - i * 0.2) / 0.6) }); }); };
    autres(false);
    const pr = C.personne(c, XP, 630, 390, pose, { ...MOD, alpha: Math.max(0.0001, 1 - jsus) });
    autres(true);
    /* le livre de prières, dans les mains, pour les prières apprises */
    const vlv = fenetre(t, U.appris - 0.1, U.spont - 0.1, 0.5, 0.5) * reste;
    if (vlv > 0 && pr) C.bible(c, pr.main[0] - 6, pr.main[1] + 6, 62, 1, { alpha: vlv });
    /* les mots montent de la bouche */
    const vm = (t < U.chant - 0.3 ? 1 : 1 - jsus) * lisse((t - U.mots + 0.6) / 0.6);
    if (vm > 0 && pr) paroles(c, pr.tete[0], pr.tete[1], vivant, U.mots - 0.6, vm * (1 - groupe * 0.5), ['Seigneur', 'merci', 'Viens', 'prends pitié', 'Gloire à toi']);
    /* le chant : une portée de plain-chant au-dessus du groupe */
    const vch = fenetre(t, U.chant - 0.3, U.jesus + 0.2, 0.6, 0.6) * reste;
    if (vch > 0) portee(c, 1260, 170, 420, vch, clamp((t - U.chant + 0.3) / 1.6));
    /* Jésus et deux disciples : il leur donne ses mots */
    if (jsus > 0) {
      C.personne(c, 700, 630, 400, { ...P.berger, bp: [0.45, 1.3, 1.5] }, { ...JESUS, alpha: jsus });
      /* chacun assis sur un rocher, posé sous ses hanches */
      assise(c, 1000, 630, 400, SUR_BANC, { habit: 'robe', tetiere: 'cheveux', barbe: true, sens: -1, alpha: jsus }, (g, hx, hy) => rocherSiege(g, hx, hy, 630, jsus));
      assise(c, 1210, 630, 390, SUR_BANC, { habit: 'robe', tetiere: 'voile', barbe: true, sens: -1, alpha: jsus * 0.85 }, (g, hx, hy) => rocherSiege(g, hx, hy, 630, jsus * 0.85));
      const vd = clamp((t - U.donne + 0.3) / 1.6);
      C.pere(c, mix(800, 930, sortie(vd)), mix(290, 220, vd), 44, { texte: 'Notre Père', alpha: jsus * lisse(vd * 3), align: 'center' });
    }
    /* le cœur présent à celui à qui l'on parle */
    const vco = lisse((t - U.coeur) / 0.8);
    if (vco > 0 && pr) {
      C.coeur(c, pr.coeur[0], pr.coeur[1], 20, 1, { allume: vco, alpha: 1 - jsus });
      trace(c, courbe([pr.coeur[0] + 10, pr.coeur[1] - 10], [1000, 300], [SRC2[0] - 10, SRC2[1] + 34]), clamp((t - U.celui) / 1.0), { epaisseur: 2.4, couleur: COUL.creme, alpha: 0.85, lueur: 10 });
    }
    return pr;
  };
  /* un rocher bas où l'on s'assied */
  /* un rocher qui sert de siège : son dessus à la hauteur des hanches, sa base au sol */
  function rocherSiege(c, x, haut, sol, al) { rocher(c, x - 6, sol, (sol - haut) / 0.5, al); }
  function rocher(c, x, y, l, al) {
    const p = bezier([[x - l * 0.62, y], [x - l * 0.66, y - l * 0.42], [x - l * 0.2, y - l * 0.52], [x + l * 0.1, y - l * 0.48], [x + l * 0.5, y - l * 0.46], [x + l * 0.64, y - l * 0.2], [x + l * 0.6, y]], 12);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.fill(); c.restore();
    trace(c, p, 1, { epaisseur: 1.8, alpha: al * 0.8, lueur: 3 });
  }
  /* la méditation */
  FORMEB[1] = function (c, t, r, vivant) {
    const reste = 1 - r;
    const vMarie = lisse((t - U.marie + 0.2) / 1.0);
    C.source(c, SRC2[0], SRC2[1], 32, vivant, { force: 0.9 * (1 - lisse((t - U.marie + 1) / 1.0)) });
    const pr = assise(c, 700, 630, 400, { ...SUR_BANC, tete: 0.42, bp: [0.35, 1.25, 1.45], ba: [0.3, 1.2, 1.4] }, { ...MOD }, (g, hx, hy) => rocherSiege(g, hx, hy, 630, 1));
    const bx = pr.main[0] - 10, by = pr.main[1] + 4;
    C.bible(c, bx, by, 96, 1, { lumiere: fenetre(t, U.texte, U.comprendre + 2, 0.5, 1) });
    /* ce qu'on médite : un texte, une image sainte, un événement */
    const vi = fenetre(t, U.image - 0.2, U.marie, 0.6, 0.8) * reste, ve = fenetre(t, U.evt - 0.2, U.marie, 0.6, 0.8) * reste;
    if (vi > 0) { icone(c, 1215, 470, 170, vi); texte(c, 'UNE IMAGE SAINTE', 1215, 514, { police: 'mono', taille: 30, espace: 2, alpha: vi * 0.7 }); }
    if (ve > 0) { naissance(c, 1580, 560, 260, ve); texte(c, 'UN ÉVÉNEMENT', 1580, 604, { police: 'mono', taille: 30, espace: 2, alpha: ve * 0.7 }); }
    const vt = fenetre(t, U.texte - 0.2, U.marie, 0.6, 0.8) * reste;
    if (vt > 0) texte(c, 'LA BIBLE', bx + 64, by + 12, { police: 'mono', taille: 30, espace: 2, align: 'left', alpha: vt * 0.7 });
    /* comprendre, puis répondre : la pensée va au cœur, et du cœur à Dieu */
    const vc2 = clamp((t - U.comprendre) / 1.0);
    if (vc2 > 0) {
      const a = (1 - vMarie) * reste;
      trace(c, courbe([bx, by - 26], [bx + 40, by - 120], [pr.tete[0] + 14, pr.tete[1] + 4]), vc2, { epaisseur: 1.8, couleur: COUL.creme, alpha: 0.6 * a, lueur: 0 });
      if (vi > 0) trace(c, courbe([1150, 360], [960, 290], [pr.tete[0] + 22, pr.tete[1] - 6]), vc2, { epaisseur: 1.8, couleur: COUL.creme, alpha: 0.6 * a, lueur: 0 });
      C.coeur(c, pr.coeur[0], pr.coeur[1], 20, 1, { allume: lisse((t - U.comprendre - 0.8) / 0.8) });
      trace(c, courbe([pr.coeur[0] + 10, pr.coeur[1] - 10], [1000, 260], [SRC2[0] - 10, SRC2[1] + 34]), clamp((t - U.yrep) / 0.9), { epaisseur: 2.4, couleur: COUL.creme, alpha: 0.85 * (1 - vMarie), lueur: 10 });
    } else C.coeur(c, pr.coeur[0], pr.coeur[1], 20, 1, {});
    /* Marie, qui garde et médite dans son cœur */
    if (vMarie > 0) {
      const pm = assise(c, 1230, 630, 380, { ...SUR_BANC, tete: 0.35, bp: [0.15, 2.45, 2.8], ba: [0.1, 2.4, 2.75] }, { habit: 'robe', tetiere: 'voile', alpha: vMarie }, (g, hx, hy) => rocherSiege(g, hx, hy, 630, vMarie));
      if (pm) {
        C.coeur(c, pm.coeur[0] + 6, pm.coeur[1], 22, 1, { allume: vMarie, t: vivant, battement: true });
        /* les événements entrent dans son cœur, comme de petites lumières */
        for (let k = 0; k < 5; k++) { const ph = ((vivant - U.citM) * 0.3 + k / 5) % 1; if (t < U.citM) break; const sx = 1500 - k * 40, sy = 260 + k * 30; lueur(c, mix(sx, pm.coeur[0], ph), mix(sy, pm.coeur[1], ph), 12, CREME_RGB, 0.5 * Math.sin(ph * Math.PI) * reste); }
      }
    }
    return pr;
  };
  /* l'oraison */
  FORMEB[2] = function (c, t, r, vivant) {
    const reste = 1 - r;
    /* l'oraison d'aujourd'hui, puis l'église d'Ars, puis de nouveau aujourd'hui : l'une s'éteint avant que l'autre paraisse */
    const ars0 = fenetre(t, U.paysan - 0.4, U.fidelite - 0.3, 1.2, 1.2) * reste;
    const ici = 1 - lisse(clamp(ars0 * 2)), ars = lisse(clamp(ars0 * 2 - 1));
    if (ici > 0.001) {
      c.save(); c.globalAlpha *= ici;
      C.source(c, SRC2[0], SRC2[1], 34, vivant, { force: 1 });
      const pr = C.personne(c, XP, 630, 390, ORAISON, { ...MOD });
      /* deux regards qui se croisent : on regarde, on se laisse regarder */
      const g1 = lisse((t - U.regardant) / 0.7), g2 = lisse((t - U.laissant) / 0.7);
      const tete = [pr.tete[0] + 30, pr.tete[1] - 10], src = [SRC2[0] - 18, SRC2[1] + 30];
      if (g1 > 0) { trace(c, courbe(tete, [920, 170], src), 1, { epaisseur: 1.4, alpha: 0.35 * g1, lueur: 0 }); grains(c, tete, src, vivant, { alpha: g1, n: 6, vitesse: 0.35, r: 8 }); }
      if (g2 > 0) { const src2 = [src[0] + 14, src[1] + 10], tete2 = [tete[0] + 10, tete[1] + 14]; trace(c, courbe(src2, [990, 250], tete2), 1, { epaisseur: 1.4, couleur: COUL.creme, alpha: 0.5 * g2, lueur: 0 }); grains(c, src2, tete2, vivant + 0.3, { alpha: g2, n: 6, vitesse: 0.35, r: 8, creme: true }); }
      /* le cœur, présent même quand il ne ressent rien */
      C.coeur(c, pr.coeur[0], pr.coeur[1], 20, 1, { allume: 0 });
      /* la fidélité : la même heure, chaque jour */
      const vh = lisse((t - U.heure + 0.6) / 0.7) * reste;
      if (vh > 0) {
        horloge(c, 330, 330, 92, vh, 7, 0);
        ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((j, k) => {
          const a = lisse((t - U.heure - 0.2 - k * 0.34) / 0.3);
          texte(c, j, 160 + k * 57, 480, { police: 'mono', taille: 30, alpha: vh * mix(0.35, 1, a), couleur: a > 0.5 ? COUL.creme : COUL.blanc });
          if (a > 0) trace(c, [[150 + k * 57, 500], [170 + k * 57, 500]], a, { epaisseur: 2, couleur: COUL.creme, alpha: vh, lueur: 4 });
        });
      }
      c.restore();
    }
    if (ars > 0.001) {
      c.save(); c.globalAlpha *= ars;
      /* l'église d'Ars : le sol, deux fenêtres cintrées, l'arc du chœur, l'autel et le tabernacle */
      trace(c, [[120, 630], [1800, 630]], 1, { epaisseur: 1.6, alpha: 0.5, lueur: 0 });
      for (const fx of [420, 760]) { const f = [[fx - 34, 330]].concat(arche(fx, 230, 34)).concat([[fx + 34, 330], [fx - 34, 330]]); trace(c, f, 1, { epaisseur: 1.4, alpha: 0.4, lueur: 0 }); }
      const arc = [[1070, 630]].concat(arche(1290, 260, 220)).concat([[1510, 630]]);
      trace(c, arc, 1, { epaisseur: 1.8, alpha: 0.5, lueur: 0 });
      /* l'autel à hauteur d'homme (sa table vers 1 m, un peu plus de la moitié d'un homme debout) */
      autel(c, 1290, 630, 230, 215, 1);
      tabernacle(c, 1290, 415, 112, 1, { creme: lisse((t - U.citA) / 0.6) > 0.5 });
      lampe(c, 1130, 0, 330, 34, vivant, 1);
      /* le paysan, en blouse et sabots, assis sur son banc, son chapeau rond posé à côté ; le curé qui l'interroge */
      const pp = paysan(c, 800, 630, 380, { ...SUR_BANC, tete: -0.08 }, 1, (g, hx, hy) => { banc(g, hx - 30, 630, 330, 630 - hy, 1); chapeau(g, hx - 150, hy - 2, 66, 1); });
      const vcu = lisse((t - U.cure + 0.3) / 0.8);
      cure(c, 440, 630, 400, { ...P.debout, t: 0.1, tete: 0.25, bp: [0.15, 1.2, 1.4] }, vcu);
      /* je le regarde, et il me regarde */
      if (pp) {
        const g1 = lisse((t - U.regarde - 0.2) / 0.6), g2 = lisse((t - U.regarde - 1.2) / 0.6);
        const tete = [pp.tete[0] + 28, pp.tete[1] - 4], tab = [1270, 360];
        if (g1 > 0) grains(c, tete, tab, vivant, { alpha: g1, n: 6, vitesse: 0.32, r: 8 });
        if (g2 > 0) grains(c, [tab[0], tab[1] + 20], [tete[0], tete[1] + 18], vivant + 0.4, { alpha: g2, n: 6, vitesse: 0.32, r: 8, creme: true });
      }
      c.restore();
    }
    return null;
  };

  const MANIERES = [
    { nom: ['Prière vocale'], t0: U.m1, t1: U.finM1 + 0.3 },
    { nom: ['Méditation'], t0: U.m2, t1: U.finCitM + 1.1 },
    { nom: ['Oraison'], t0: U.m3, t1: U.rien + 0.25 },
  ];
  /* une manière ne paraît qu'une fois la précédente rangée ; la première naît dès « trois manières » */
  MANIERES.forEach((f, i) => { f.entre = i ? Math.max(f.t0 - 0.5, MANIERES[i - 1].t1 + REDUIT) : U.trois + 0.6; });
  const CASES3 = [600, 960, 1320];
  /* à la fin, les trois cases montent au milieu de l'écran, côte à côte */
  const HAUT3 = { y: 250, k: 1.55, x: [400, 960, 1520] };
  const CIT_M = { texte: '«\u202fgardait tous ces événements et les méditait dans son cœur\u202f»', ref: 'Luc 2:19', debut: 'gardait tous ces', apres: B0 + 80, x: 960, y: 120, taille: 46, largeur: 1500 };
  const CIT_T = { texte: '«\u202fun commerce intime d’amitié où l’on s’entretient souvent seul à seul avec ce Dieu dont on se sait aimé\u202f»', ref: 'Sainte Thérèse d’Avila', debut: 'un commerce intime', apres: B0 + 90, x: 960, y: 220, taille: 46, largeur: 1560 };
  const CIT_A = { texte: '«\u202fJe l’avise et il m’avise.\u202f»', ref: 'Le paysan d’Ars', debut: 'Je l’avise', apres: B0 + 110, x: 540, y: 74, taille: 50, largeur: 900 };

  F.scene({ id: 'm4-manieres', t0: U.trois - 0.2, t1: U.finManieres + 0.6, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    const monte = lisse((t - U.chacun) / 1.6);
    const posC = i => [mix(CASES3[i], HAUT3.x[i], monte), mix(CASE_Y, HAUT3.y, monte), mix(1, HAUT3.k, monte)];
    const noms = [];
    for (let i = 0; i < 3; i++) {
      const f = MANIERES[i], [cx, cy, k] = posC(i);
      const vide = lisse((t - U.trois - 0.9 - i * 0.25) / 0.5); if (vide <= 0) continue;
      const rempli = lisse((t - f.t1 - REDUIT * 0.6) / 0.4);
      c.save(); c.globalAlpha *= vide * (1 - monte); fondCase(c, cx, i, 1, 270); texte(c, String(i + 1), cx, CASE_Y + CASE_H * 0.62, { police: 'mono', taille: 30, alpha: 0.5 * (1 - rempli) }); c.restore();
      const dit = lisse((t - f.t0 - 0.9) / 0.6);
      const cr = Math.max(t < f.t1 + REDUIT ? fenetre(t, f.t0 + 0.9, f.t1, 0.4, 0.6) : 0, i === 0 ? fenetre(t, U.devenir - 1, U.devenir + 1.2, 0.3, 0.8) + fenetre(t, U.notrePere, U.notrePere + 1.5, 0.3, 0.8) : 0, i === 2 ? fenetre(t, U.devenir + 0.4, U.retrouve + 0.4, 0.3, 0.8) : 0);
      if (dit > 0) noms.push(() => { c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-cx, -CASE_Y); nomCase(c, f.nom, cx, dit, cr); c.restore(); });
      if (rempli > 0) {
        const bx = CASES3[i];
        c.save(); c.globalAlpha *= rempli; c.translate(cx, cy); c.scale(k, k); c.translate(-bx, -CASE_Y);
        memoire(c, 'maniere' + i, bx - 140, CASE_Y - 4, 280, CASE_H + 8, g => {
          g.beginPath(); g.rect(bx - 140, CASE_Y - 4, 280, CASE_H + 8); g.clip();
          versCase(g, bx, CASE_Y, CASE_K); FORMEB[i](g, f.t1, 1, f.t1);
        });
        c.restore();
      }
    }
    for (let i = 0; i < 3; i++) {
      const f = MANIERES[i];
      if (t < f.entre || t > f.t1 + REDUIT) continue;
      const u = clamp((t - f.t1) / REDUIT), entre = lisse((t - f.entre) / 0.6);
      c.save(); c.globalAlpha *= entre * (1 - lisse((u - 0.75) / 0.25));
      if (u > 0) { c.beginPath(); c.rect(mix(0, CASES3[i] - 140, lisse(u)), mix(0, CASE_Y - 4, lisse(u)), mix(F.W, 280, lisse(u)), mix(F.ZONE, CASE_H + 8, lisse(u))); c.clip(); }
      versCaseMix(c, CASES3[i], CASE_Y, CASE_K, u);
      FORMEB[i](c, Math.min(t, f.t1), lisse(u), t);
      c.restore();
      const vn = fenetre(t, f.t0 + 0.9, f.t1 - 0.3, 0.6, 0.6) * (i === 2 ? 1 - Math.max(fenetre(t, U.therese - 0.4, U.finCitT + 2.4, 0.5, 0.6), fenetre(t, U.paysan - 0.6, U.fidelite - 0.3, 0.6, 0.6), clamp((t - U.therese + 0.4) / 0.5) * (t < U.fidelite ? 1 : 0)) : 1);
      if (vn > 0) mot(c, ['Prière vocale', 'Méditation', 'Oraison'][i], 110, 170, { taille: 52, poids: 500, align: 'left', alpha: vn, creme: eclat(t, f.t0 + 0.9, 1.8) });
      if (i === 2 && vn > 0) texte(c, 'prière contemplative', 112, 228, { taille: 30, align: 'left', alpha: vn * lisse((t - U.contemp) / 0.6) * 0.85 });
    }
    noms.forEach(n => n());
    /* les citations ; sous celle de Thérèse, la scène s'atténue (la lumière passe sous le texte) */
    const vt = fenetre(t, U.therese + 1.2, U.finCitT + 1.6, 0.7, 0.7);
    if (vt > 0) C.voile(c, 0.6 * vt);
    CIT_M.alpha = fenetre(t, U.citM - 1.0, U.finCitM + 1.9, 0.6, 0.7); if (CIT_M.alpha > 0) F.citation(c, t, CIT_M);
    CIT_T.alpha = fenetre(t, U.therese + 1.2, U.finCitT + 1.6, 0.7, 0.7); if (CIT_T.alpha > 0) F.citation(c, t, CIT_T);
    CIT_A.alpha = fenetre(t, U.citA - 1.0, U.fidelite - 0.5, 0.5, 0.7); if (CIT_A.alpha > 0) F.citation(c, t, CIT_A);
    const vg = fenetre(t, U.regarde, U.fidelite - 0.5, 0.5, 0.7);
    /* la glose de la voix, à part de la citation, à droite du chœur */
    if (vg > 0) { mot(c, 'Je le regarde,', 1715, 270, { taille: 38, alpha: vg * 0.95, halo: 10 }); mot(c, 'et il me regarde.', 1715, 318, { taille: 38, alpha: vg * lisse((t - U.regarde - 1.2) / 0.5) * 0.95, halo: 10 }); }
    /* elles s'appellent : la parole devient silence, le silence retrouve le Notre Père */
    if (monte > 0) {
      const [x1, y1, k] = posC(0), [x3] = posC(2), xm = posC(1)[0];
      const a1 = clamp((t - U.devenir) / 1.4), a2 = clamp((t - U.retrouve) / 1.4);
      const haut = courbe([x1 + 60, y1 - 90], [960, -40], [x3 - 60, y1 - 90], 40), bas = courbe([x3 - 40, y1 + CASE_H * k + 30], [960, y1 + CASE_H * k + 230], [x1 + 40, y1 + CASE_H * k + 30], 40);
      const fleche = (pts, a, cr) => { if (a <= 0) return; trace(c, pts, a, { epaisseur: 2.6, couleur: cr ? COUL.creme : COUL.blanc, alpha: 0.85, lueur: 8 });
        if (a >= 1) { const n = pts.length, p = pts[n - 1], q = pts[Math.max(0, n - 4)], ang = Math.atan2(p[1] - q[1], p[0] - q[0]); trace(c, [[p[0] - Math.cos(ang - 0.45) * 18, p[1] - Math.sin(ang - 0.45) * 18], p, [p[0] - Math.cos(ang + 0.45) * 18, p[1] - Math.sin(ang + 0.45) * 18]], 1, { epaisseur: 2.6, couleur: cr ? COUL.creme : COUL.blanc, alpha: 0.85, lueur: 6 }); } };
      /* elles s'appellent : de petites flèches entre voisines */
      const ap = lisse((t - U.appellent) / 0.8);
      if (ap > 0) for (const [xa, xb] of [[x1, xm], [xm, x3]]) { const y = y1 + CASE_H * k * 0.5; fleche([[xa + 230, y - 8], [xb - 230, y - 8]], ap); fleche([[xb - 230, y + 12], [xa + 230, y + 12]], ap); }
      fleche(haut, a1, t < U.retrouve + 0.5);
      if (a1 > 0) texte(c, 'silence', 960, 108, { taille: 30, italique: true, alpha: 0.8 * lisse((t - U.devenir - 0.6) / 0.6) });
      fleche(bas, a2, t < U.vraies);
      const vp = lisse((t - U.notrePere) / 0.8);
      if (vp > 0) C.pere(c, 960, y1 + CASE_H * k + 95, 56, { texte: 'Notre Père', prog: vp, align: 'center' });
      /* le recueillement du cœur : au milieu, il les relie toutes */
      const vr = lisse((t - U.recueil) / 0.9);
      if (vr > 0) {
        const hy = 770; C.coeur(c, 960, hy, 54, vr, { allume: vr, t, battement: true });
        mot(c, 'le recueillement du cœur', 960, hy + 82, { taille: 30, alpha: vr, creme: eclat(t, U.recueil, 2) });
        if (false) for (const i of [0, 2]) { const [cx, cy, kk] = posC(i); trace(c, courbe([960 + (i - 1) * 30, hy - 40], [mix(960, cx, 0.75), hy + 10], [cx, cy + CASE_H * kk + 40]), clamp((t - U.recueil - 0.4 - i * 0.1) / 0.9), { epaisseur: 1.8, couleur: COUL.creme, alpha: 0.6, lueur: 0 }); }
      }
    }
  } });

  /* ── 3 · la lectio divina : l'échelle de Guigues, posée sur la Bible, jusqu'à la lumière ── */
  const ECH = { x0: 905, x1: 1015, bas: 764, haut: 150 };
  const BARREAUX = [612, 490, 368, 246];
  const DEGRES = [['Lire', 'LECTIO'], ['Méditer', 'MEDITATIO'], ['Prier', 'ORATIO'], ['Contempler', 'CONTEMPLATIO']];
  /* un pupitre de copiste : le plateau incliné, le livre ouvert, le pied */
  function pupitre(c, x, y, h, al) {
    const o = { epaisseur: 2, alpha: al, lueur: 4 };
    trace(c, [[x, y], [x, y - h * 0.8]], 1, o); trace(c, [[x - h * 0.22, y], [x + h * 0.22, y]], 1, o);
    const pl = [[x - h * 0.3, y - h * 0.76], [x + h * 0.26, y - h * 0.98], [x + h * 0.3, y - h * 0.9], [x - h * 0.26, y - h * 0.68]];
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); pl.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); c.restore();
    trace(c, pl.concat([pl[0]]), 1, o);
    for (let k = 1; k < 5; k++) trace(c, [[x - h * 0.2 + k * h * 0.02, y - h * (0.77 + k * 0.03)], [x + h * 0.15, y - h * (0.85 + k * 0.03) + h * 0.06]], 1, { ...o, epaisseur: 1, alpha: al * 0.45, lueur: 0 });
  }
  const CIT_G = { texte: '«\u202fCherchez en lisant, et vous trouverez en méditant\u202f; frappez en priant, et il vous sera ouvert par la contemplation.\u202f»', ref: 'Guigues II le Chartreux', debut: 'Cherchez en lisant', apres: B0 + 180, x: 440, y: 270, taille: 46, largeur: 800 };
  F.scene({ id: 'm4-lectio', t0: U.chemin - 0.1, t1: U.finLectio + 0.9, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* la Bible ouverte, au pied de tout */
    C.bible(c, 960, 822, 380, clamp((t - U.chemin) / 1.4), { lumiere: lisse((t - U.lit) / 1) * 0.7 });
    /* lectio divina : le nom latin et sa traduction */
    const vl = fenetre(t, U.lectio - 0.1, U.resumait - 0.6, 0.6, 0.8);
    if (vl > 0) {
      texte(c, 'lectio divina', 420, 200, { taille: 64, poids: 500, italique: true, couleur: COUL.creme, lueur: 10, alpha: vl });
      texte(c, 'LATIN', 420, 254, { police: 'mono', taille: 30, espace: 4, alpha: vl * 0.6 });
      mot(c, '«\u202flecture divine\u202f»', 420, 314, { taille: 40, alpha: vl * lisse((t - U.lecture) / 0.5), creme: eclat(t, U.lecture + 0.2, 1.6) });
    }
    /* Guigues, chartreux, à son pupitre */
    const vg = lisse((t - U.siecle - 0.4) / 1.0);
    if (vg > 0) {
      pupitre(c, 470, 800, 200, vg);
      /* assis sur un bloc de bois posé sous ses hanches, dans la coule des chartreux, la cuculle sur la tête */
      const pg = assise(c, 300, 800, 340, ASSIS_PUPITRE, { habit: 'robe', tetiere: 'nu', alpha: vg }, (g, hx, hy) => plein(g, [[hx - 40, 800], [hx - 40, hy], [hx + 34, hy], [hx + 34, 800]], { epaisseur: 2, alpha: vg, lueur: 0 }));
      if (pg) cuculle(c, pg, ASSIS_PUPITRE, 340, vg);
      texte(c, 'GUIGUES II LE CHARTREUX · XIIᵉ SIÈCLE', 420, 850, { police: 'mono', taille: 30, espace: 0, alpha: vg * 0.75 * (1 - lisse((t - U.citG + 0.4) / 0.6)) });
    }
    /* l'échelle, de la Bible à la lumière */
    const ve = clamp((t - U.echelle + 0.2) / 1.4);
    const vs = lisse((t - U.echelle) / 1.2);
    if (vs > 0) C.source(c, 960, 100, 34, t, { force: vs * (1 + 0.35 * lisse((t - U.tait) / 1.2) * (1 - lisse((t - U.citG) / 1))) });
    if (ve > 0) {
      for (const x of [ECH.x0, ECH.x1]) {
        c.save(); c.globalAlpha *= lisse(ve * 2); c.fillStyle = '#000'; c.fillRect(x - 7, mix(ECH.bas, ECH.haut, ve), 14, ECH.bas - mix(ECH.bas, ECH.haut, ve)); c.restore();
        trace(c, [[x - 7, ECH.bas], [x - 7, ECH.haut]], ve, { epaisseur: 2, alpha: 0.95, lueur: 5 });
        trace(c, [[x + 7, ECH.bas], [x + 7, ECH.haut]], ve, { epaisseur: 2, alpha: 0.95, lueur: 5 });
      }
      trace(c, [[ECH.x0 - 7, ECH.haut], [ECH.x0 + 7, ECH.haut]], ve, { epaisseur: 2, lueur: 0 }); trace(c, [[ECH.x1 - 7, ECH.haut], [ECH.x1 + 7, ECH.haut]], ve, { epaisseur: 2, lueur: 0 });
    }
    /* les quatre barreaux, chacun avec son degré */
    const QB = [U.lit, U.medite, U.repond, U.tait], QC = [U.lisant, U.meditant, U.priant, U.contemplation];
    let haut = -1;
    BARREAUX.forEach((y, i) => {
      const a = lisse((t - U.barreaux - i * 0.2) / 0.5); if (a <= 0) return;
      const dit = t >= QB[i] - 0.2; if (dit) haut = i;
      const cr = Math.max(eclat(t, QB[i], (i < 3 ? QB[i + 1] : U.resumait) - QB[i] - 0.6), eclat(t, QC[i], 1.6));
      trace(c, [[ECH.x0 + 7, y], [ECH.x1 - 7, y]], a, { epaisseur: 6, couleur: cr > 0.5 ? COUL.creme : COUL.blanc, alpha: 0.95, lueur: 6 + cr * 8 });
      const vn = lisse((t - QB[i] + 0.3) / 0.5);
      if (vn > 0) {
        mot(c, DEGRES[i][0], 1070, y + 12, { taille: 42, poids: 500, align: 'left', alpha: vn, creme: cr });
        texte(c, DEGRES[i][1], 1072, y + 48, { police: 'mono', taille: 30, espace: 3, align: 'left', alpha: vn * 0.6 });
      }
    });
    /* l'âme qui monte, barreau après barreau, puis demeure dans la lumière */
    if (haut >= 0 && t < U.benoit + 0.5) {
      const i = haut, y0 = i === 0 ? ECH.bas : BARREAUX[i - 1], y1 = BARREAUX[i];
      let y = mix(y0, y1, sortie(clamp((t - QB[i] + 0.2) / 1.0)));
      if (i === 3) y = mix(y, 175, lisse((t - U.demeure) / 1.5));
      const a = 1 - lisse((t - U.benoit + 0.2) / 0.7);
      lueur(c, 960, y - 16, 34, CREME_RGB, 0.6 * a); c.save(); c.globalAlpha *= a; c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 14; c.beginPath(); c.arc(960, y - 16, 8, 0, Math.PI * 2); c.fill(); c.restore();
    }
    /* la citation de Guigues : chaque verbe s'allume sur son barreau */
    CIT_G.alpha = fenetre(t, U.resumait, U.benoit + 1.4, 0.6, 0.8); if (CIT_G.alpha > 0) F.citation(c, t, CIT_G);
    /* l'action : la Parole reçue redescend et passe dans la journée, par un geste de charité */
    const vb = lisse((t - U.benoit) / 0.6);
    if (vb > 0) texte(c, 'BENOÎT XVI · 2010', 1600, 360, { police: 'mono', taille: 30, espace: 3, alpha: vb * 0.75 });
    const va = clamp((t - U.action + 0.2) / 1.6);
    if (va > 0) {
      const desc = [[960, 175], [960, ECH.bas - 20], [1230, 800], [1560, 660]];
      const L = F.longueur(desc), k = sortie(va) * L; let acc = 0, px = 960, py = 175;
      for (let i = 1; i < desc.length; i++) { const d = Math.hypot(desc[i][0] - desc[i - 1][0], desc[i][1] - desc[i - 1][1]); if (acc + d >= k) { const u = (k - acc) / d; px = mix(desc[i - 1][0], desc[i][0], u); py = mix(desc[i - 1][1], desc[i][1], u); break; } acc += d; px = desc[i][0]; py = desc[i][1]; }
      if (va < 1) { lueur(c, px, py, 30, CREME_RGB, 0.6); c.save(); c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 12; c.beginPath(); c.arc(px, py, 7, 0, Math.PI * 2); c.fill(); c.restore(); }
      mot(c, 'Agir', 1600, 440, { taille: 44, poids: 500, alpha: lisse((t - U.action) / 0.6), creme: eclat(t, U.action, 2.6) });
      texte(c, 'ACTIO', 1600, 478, { police: 'mono', taille: 30, espace: 3, alpha: lisse((t - U.action) / 0.6) * 0.6 });
      /* relever quelqu'un : la main tendue rejoint la main levée */
      /* relever quelqu'un : celui qui est à terre, assis au sol, lève la main ; l'autre se penche, et à
         « geste concret » leurs mains se saisissent, puis il le tire vers lui */
      const vgst = lisse((t - U.action - 0.4) / 0.8), tend = lisse((t - U.action - 0.2) / 1.4), prise = lisse((t - U.geste) / 0.5), lev = lisse((t - U.geste - 0.3) / 1.4);
      if (vgst > 0) {
        const pa = C.pose(A_TERRE, A_TERRE2, lev);
        const pt2 = C.personne(c, 1730, 806, 300, pa, { ...MOD, tetiere: 'longs', sens: -1, alpha: vgst });
        const pr2 = C.pose('debout', { ...RELEVE, t: RELEVE.t - 0.15 * lev }, tend);
        const q = C.personne(NUL, 0, 806, 330, pr2, { ...MOD });
        /* la main tendue s'approche, puis rejoint l'autre main */
        const ecart = mix(70, 0, prise);
        const hx = pt2 ? pt2.main[0] - q.main[0] - ecart : 1470;
        C.personne(c, hx, 806, 330, pr2, { ...MOD, alpha: vgst });
        if (prise > 0 && pt2) lueur(c, pt2.main[0], pt2.main[1], 56 * prise, CREME_RGB, 0.35 * prise);
      }
    }
  } });

  /* ── 4 · les temps : le jour, la semaine, l'année, trois cercles qui se construisent ── */
  const CT = [960, 445], RJ = 150, RS = 268, RA = 378;
  const pt = (r, deg) => [CT[0] + r * Math.cos(deg * Math.PI / 180), CT[1] + r * Math.sin(deg * Math.PI / 180)];
  /* une étoile à huit branches (Noël), une flamme (Pentecôte), un croissant (le soir) */
  function etoile(c, x, y, r, al) { const p = []; for (let k = 0; k <= 16; k++) { const q = -Math.PI / 2 + k / 16 * Math.PI * 2, rr = k % 2 ? r * 0.38 : (k % 4 ? r * 0.7 : r); p.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr]); } trace(c, p, 1, { epaisseur: 2, alpha: al, lueur: 8 }); lueur(c, x, y, r * 1.6, '255,255,255', 0.25 * al); }
  function flamme(c, x, y, h, al, t) { const o = Math.sin(t * 6) * h * 0.04; const p = bezier([[x - h * 0.28, y], [x - h * 0.42, y - h * 0.45], [x - h * 0.05 + o, y - h * 0.62], [x + o, y - h], [x + h * 0.12, y - h * 0.62], [x + h * 0.42, y - h * 0.4], [x + h * 0.28, y]], 10); c.save(); c.globalAlpha *= al; c.fillStyle = `rgba(${CREME_RGB},0.25)`; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.restore(); trace(c, p.concat([p[0]]), 1, { epaisseur: 2, couleur: COUL.creme, alpha: al, lueur: 8 }); }
  /* un croissant de lune : le bord d'un disque, moins un disque décalé */
  function croissant(c, x, y, r, al) {
    const cx2 = x + r * 0.5, cy2 = y - r * 0.2, r2 = r * 0.85, a = [], b = [];
    for (let k = 0; k <= 72; k++) { const q = k / 72 * Math.PI * 2, px = x + Math.cos(q) * r, py = y + Math.sin(q) * r; if (Math.hypot(px - cx2, py - cy2) > r2) a.push([px, py, q]); }
    for (let k = 0; k <= 72; k++) { const q = k / 72 * Math.PI * 2, px = cx2 + Math.cos(q) * r2, py = cy2 + Math.sin(q) * r2; if (Math.hypot(px - x, py - y) < r) b.push([px, py, q]); }
    const ang = (p, o) => Math.atan2(p[1] - o[1], p[0] - o[0]);
    a.sort((u, v) => ((ang(u, [x, y]) - Math.PI * 0.2 + Math.PI * 4) % (Math.PI * 2)) - ((ang(v, [x, y]) - Math.PI * 0.2 + Math.PI * 4) % (Math.PI * 2)));
    b.sort((u, v) => ((ang(v, [cx2, cy2]) - Math.PI * 0.2 + Math.PI * 4) % (Math.PI * 2)) - ((ang(u, [cx2, cy2]) - Math.PI * 0.2 + Math.PI * 4) % (Math.PI * 2)));
    const pts = a.concat(b).map(p => [p[0], p[1]]);
    c.save(); c.globalAlpha *= al; c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore();
    trace(c, pts.concat([pts[0]]), 1, { epaisseur: 2, alpha: al, lueur: 6 });
  }
  /* le tombeau ouvert de Pâques : la tombe taillée dans le rocher, sa porte noire, la pierre roulée à côté, la lumière qui en sort */
  function tombeau(c, x, y, l, al) {
    const roc = bezier([[x - l * 0.6, y], [x - l * 0.62, y - l * 0.5], [x - l * 0.2, y - l * 0.75], [x + l * 0.1, y - l * 0.72], [x + l * 0.45, y - l * 0.68], [x + l * 0.55, y - l * 0.3], [x + l * 0.5, y]], 10);
    c.save(); c.globalAlpha *= al; c.fillStyle = '#000'; c.beginPath(); roc.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore();
    trace(c, roc, 1, { epaisseur: 2, alpha: al, lueur: 4 });
    const porte = [[x - l * 0.22, y]].concat(F.cercle(x - l * 0.05, y - l * 0.26, l * 0.17, 24).slice(18, 25)).concat(F.cercle(x - l * 0.05, y - l * 0.26, l * 0.17, 24).slice(0, 7)).concat([[x + l * 0.12, y]]);
    lueur(c, x - l * 0.05, y - l * 0.18, l * 0.6, CREME_RGB, 0.4 * al);
    trace(c, porte, 1, { epaisseur: 2, couleur: COUL.creme, alpha: al, lueur: 6 });
    trace(c, F.cercle(x + l * 0.42, y - l * 0.2, l * 0.2, 28), 1, { epaisseur: 2, alpha: al, lueur: 4 });
  }
  F.scene({ id: 'm4-temps', t0: U.temps - 0.4, t1: U.lieux - 0.6, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* au centre, une personne en prière */
    C.personne(c, CT[0] - 12, CT[1] + 64, 130, ORAISON, { ...MOD, alpha: lisse((t - U.temps) / 0.8) });
    /* « de temps et de lieux » : les deux mots, de part et d'autre, avant que les cercles se construisent */
    const tl = fenetre(t, U.temps + 0.8, U.rdv, 0.5, 0.9);
    if (tl > 0) { mot(c, 'des temps', 560, 460, { taille: 48, poids: 500, alpha: tl, creme: eclat(t, U.temps + 1.1, 1.4) }); mot(c, 'des lieux', 1360, 460, { taille: 48, poids: 500, alpha: tl, creme: eclat(t, U.temps + 1.8, 1.4) }); }
    /* le jour : le cercle, puis ses rendez-vous */
    const vj = clamp((t - U.cesse) / 1.8);
    trace(c, F.cercle(CT[0], CT[1], RJ, 96, Math.PI), vj, { epaisseur: 2, alpha: 0.75, lueur: 6 });
    const dots = lisse((t - U.moments) / 0.6) * (1 - lisse((t - U.matin) / 0.6));
    for (const d of [180, 270, 0]) { const [x, y] = pt(RJ, d); lueur(c, x, y, 16, CREME_RGB, 0.7 * dots); }
    const JOUR = [[U.matin, 180, 'matin'], [U.repas, 270, 'repas'], [U.soir, 0, 'soir']];
    JOUR.forEach(([ti, d, nom]) => {
      const a = lisse((t - ti + 0.1) / 0.5); if (a <= 0) return;
      const [x, y] = pt(RJ, d); c.save(); c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2); c.globalAlpha *= a; c.fill(); c.restore();
      if (nom === 'matin') soleil(c, x, y + 10, 15, a, 0.5);
      if (nom === 'soir') croissant(c, x, y, 17, a);
      if (nom === 'repas') pain(c, x, y + 10, 44, a);
      const [lx, ly] = pt(RJ + (d === 270 ? 70 : 96), d);
      mot(c, nom, lx, ly + 10 + (d === 270 ? -4 : 0), { taille: 30, alpha: a, creme: eclat(t, ti, 1.8) });
    });
    /* la semaine : sept jours, et le dimanche autour de la messe */
    const vs = clamp((t - U.dimanche + 0.6) / 1.4);
    if (vs > 0) {
      trace(c, F.cercle(CT[0], CT[1], RS, 120, -Math.PI / 2), vs, { epaisseur: 1.8, alpha: 0.6, lueur: 4 });
      for (let k = 0; k < 7; k++) {
        const d = 90 + k * 360 / 7, [x, y] = pt(RS, d), a = lisse(vs * 2 - k * 0.12);
        if (k === 0) { c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.fill(); c.restore(); C.calice(c, x, y + 22, 46, a, { hostie: a, lumiere: eclat(t, U.dimanche + 0.3, 2) }); mot(c, 'dimanche', x, y + 76, { taille: 30, alpha: a, creme: eclat(t, U.dimanche, 2) }); }
        else { c.save(); c.globalAlpha *= a * 0.8; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); c.restore(); }
      }
    }
    /* l'année : ses fêtes, et toute l'histoire du Christ */
    const va = clamp((t - U.annee + 0.3) / 1.6);
    if (va > 0) {
      trace(c, F.cercle(CT[0], CT[1], RA, 160, -Math.PI / 2), va, { epaisseur: 1.8, alpha: 0.55, lueur: 4 });
      const FETES = [[205, 'Noël', etoile, 74], [318, 'Pâques', tombeau, 80], [22, 'Pentecôte', flamme, 130]];
      FETES.forEach(([d, nom, f, ecart], k) => {
        const a = lisse((t - U.fetes - k * 0.4) / 0.6); if (a <= 0) return;
        const [x, y] = pt(RA, d);
        c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.fill(); c.restore();
        if (f === etoile) etoile(c, x, y, 22, a);
        else if (f === flamme) flamme(c, x, y + 20, 44, a, t);
        else tombeau(c, x, y + 22, 64, a);
        const [lx, ly] = pt(RA + ecart, d);
        mot(c, nom, lx, ly + 10, { taille: 30, alpha: a, creme: eclat(t, U.fetes + k * 0.4, 1.6) });
      });
      const vh = clamp((t - U.histoire) / 1.6);
      if (vh > 0) trace(c, F.cercle(CT[0], CT[1], RA, 160, -Math.PI / 2), sortie(vh), { epaisseur: 3.4, couleur: COUL.creme, alpha: 0.85 * (1 - lisse((t - U.histoire - 2.2) / 0.8)), lueur: 12 });
    }
  } });

  /* ── 5 · les lieux : un paysage que la caméra parcourt. Au premier plan l'église et la
     maison (un mètre vaut 30 unités), plus loin le monastère sur sa colline, au fond le
     sanctuaire ; ce qui s'éloigne rapetisse et monte vers l'horizon. ── */
  const SOLL = 760, HORIZON = 520;
  const CAMS = [[U.lieux, 600, 600, 1.3], [U.leglise - 0.2, 585, 660, 3.0], [U.coin - 0.3, 1045, 690, 3.8], [U.monastere - 0.3, 1525, 565, 2.3], [U.sanctuaire - 0.3, 1820, 575, 2.0], [U.partout - 0.4, 1150, 470, 0.84]];
  function cameraLieux(t) {
    let [, x, y, z] = CAMS[0];
    for (let i = 1; i < CAMS.length; i++) { const [ti, xi, yi, zi] = CAMS[i], u = doux(clamp((t - ti) / 1.4)); if (u <= 0) break; x = mix(x, xi, u); y = mix(y, yi, u); z = Math.exp(mix(Math.log(z), Math.log(zi), u)); }
    return [x, y, z];
  }
  /* une forme pleine (elle cache ce qui est derrière) et son contour */
  /* une forme pleine : le remplissage est toujours opaque (ce qui est devant cache ce qui est derrière), seul le trait s'atténue */
  function plein(c, pts, o) { c.save(); c.fillStyle = '#000'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore(); trace(c, pts.concat([pts[0]]), 1, o); }
  /* une colline : pleine jusqu'au sol du premier plan, seul son profil se trace */
  function colline(c, pts, o) { const n = pts.length; c.save(); c.fillStyle = '#000'; c.beginPath(); pts.concat([[pts[n - 1][0], SOLL], [pts[0][0], SOLL]]).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.restore(); trace(c, pts, 1, o); }
  /* l'église du village, ouverte en coupe : le clocher, la nef, l'abside, et dedans l'autel, le tabernacle, la lampe */
  function eglise(c, z, t, o) {
    const w = 2 / z, f = { epaisseur: w, alpha: 0.9, lueur: 0 }, fin = { epaisseur: w * 0.6, alpha: 0.45, lueur: 0 };
    plein(c, [[60, SOLL], [60, 250], [170, 250], [170, SOLL]], f);                                          /* le clocher */
    plein(c, [[50, 250], [115, 150], [180, 250]], f);
    for (const x of [92, 138]) trace(c, [[x - 12, 330]].concat(arche(x, 300, 12, 12)).concat([[x + 12, 330]]), 1, fin);
    trace(c, [[115, 150], [115, 128]], 1, f); trace(c, [[107, 138], [123, 138]], 1, f);
    plein(c, [[150, 550], [200, 452], [700, 452], [745, 550]], f);                                          /* le toit de la nef */
    plein(c, [[720, SOLL], [720, 600]].concat(F.cercle(720, 600, 80, 48, 0).slice(36, 49).map(p => p)).concat([[800, SOLL]]), f);
    /* la nef ouverte : le mur du fond, ses fenêtres cintrées, le sol */
    c.save(); c.fillStyle = '#000'; c.fillRect(170, 550, 550, SOLL - 550); c.restore();
    trace(c, [[170, SOLL], [170, 550], [720, 550], [720, SOLL]], 1, f);
    for (const x of [250, 370, 490]) trace(c, [[x - 14, 680]].concat(arche(x, 625, 14, 12)).concat([[x + 14, 680], [x - 14, 680]]), 1, fin);
    trace(c, [[700, 680]].concat(arche(745, 640, 45, 16)).concat([[790, 680]]), 1, fin);
    /* les bancs */
    for (const x of [250, 330, 410, 490]) { trace(c, [[x - 30, SOLL - 14], [x + 22, SOLL - 14]], 1, { ...f, epaisseur: w * 1.2 }); trace(c, [[x - 30, SOLL], [x - 30, SOLL - 30], [x - 34, SOLL - 34]], 1, f); }
    /* l'autel et le tabernacle, la lampe toujours allumée */
    plein(c, [[650, SOLL], [652, SOLL - 30], [646, SOLL - 30], [646, SOLL - 33], [734, SOLL - 33], [734, SOLL - 30], [728, SOLL - 30], [730, SOLL]], f);
    tabernacle(c, 690, SOLL - 33, 30, 1, { creme: o.tab > 0.5, ouvert: o.ouvert });
    lampe(c, 642, 560, 700, 9, t, 1);
    C.personne(c, 560, SOLL, 52, ORAISON, { ...MOD, lueur: 0 });
  }
  /* la maison, ouverte sur sa pièce : le coin de prière, avec la Bible, l'icône, une bougie */
  function maison(c, z, t) {
    const w = 2 / z, f = { epaisseur: w, alpha: 0.9, lueur: 0 }, fin = { epaisseur: w * 0.6, alpha: 0.45, lueur: 0 };
    plein(c, [[890, 668], [1040, 590], [1190, 668]], f);
    c.save(); c.fillStyle = '#000'; c.fillRect(905, 668, 270, SOLL - 668); c.restore();
    trace(c, [[905, SOLL], [905, 668], [1175, 668], [1175, SOLL]], 1, f);
    trace(c, [[940, 728], [940, 690], [985, 690], [985, 728], [940, 728]], 1, fin); trace(c, [[962, 690], [962, 728]], 1, fin);
    /* la petite table, la Bible ouverte, l'icône au mur, la bougie */
    trace(c, [[1090, 738], [1150, 738]], 1, { ...f, epaisseur: w * 1.3 }); trace(c, [[1096, 738], [1096, SOLL]], 1, f); trace(c, [[1144, 738], [1144, SOLL]], 1, f);
    C.bible(c, 1112, 736, 26, 1, {});
    icone(c, 1122, 716, 22, 1);
    trace(c, [[1138, 737], [1138, 727]], 1, { ...f, epaisseur: w * 1.6 });
    lueur(c, 1138, 724, 8, CREME_RGB, 0.6); c.save(); c.fillStyle = COUL.creme; c.beginPath(); c.ellipse(1138, 723.5, 1.2, 2.6, 0, 0, Math.PI * 2); c.fill(); c.restore();
    C.personne(c, 1062, SOLL, 50, ORAISON, { ...MOD, tetiere: 'longs', lueur: 0 });
  }
  /* les collines : le monastère sur la plus proche, le sanctuaire sur la plus lointaine */
  const COLLINE1 = bezier([[1150, SOLL], [1280, 700], [1380, 612], [1500, 610], [1640, 608], [1720, 680], [1800, SOLL]], 20);
  const COLLINE2 = bezier([[1560, 640], [1700, 600], [1820, 545], [1920, 542], [2040, 540], [2140, 590], [2320, 640]], 20);
  const CHEMIN = bezier([[1175, SOLL], [1300, 760], [1420, 730], [1520, 700], [1620, 672], [1700, 640], [1760, 612], [1820, 590], [1880, 566], [1920, 552]], 16);
  function monastere(c, z) {
    const w = 1.6 / z, f = { epaisseur: w, alpha: 0.85, lueur: 0 }, fin = { epaisseur: w * 0.6, alpha: 0.4, lueur: 0 };
    /* l'église abbatiale et son clocher, l'aile du cloître et ses arcades (à l'échelle de la colline) */
    plein(c, [[1400, 612], [1400, 520], [1432, 520], [1432, 612]], f); plein(c, [[1396, 520], [1416, 488], [1436, 520]], f);
    trace(c, [[1416, 488], [1416, 480]], 1, f);
    plein(c, [[1432, 612], [1432, 560], [1520, 560], [1520, 612]], f); plein(c, [[1426, 560], [1440, 538], [1512, 538], [1526, 560]], f);
    plein(c, [[1520, 612], [1520, 580], [1640, 580], [1640, 612]], f); plein(c, [[1516, 580], [1528, 568], [1632, 568], [1644, 580]], f);
    for (let k = 0; k < 8; k++) { const x = 1530 + k * 14; trace(c, [[x - 5, 612]].concat(arche(x, 598, 5, 8)).concat([[x + 5, 612]]), 1, fin); }
    for (const x of [1450, 1476, 1502]) trace(c, [[x - 4, 590]].concat(arche(x, 580, 4, 8)).concat([[x + 4, 590]]), 1, fin);
  }
  function sanctuaire(c, z) {
    const w = 1.3 / z, f = { epaisseur: w, alpha: 0.8, lueur: 0 };
    /* la basilique du sanctuaire : sa façade à deux tours, sa coupole */
    plein(c, [[1880, 545], [1880, 505], [1960, 505], [1960, 545]], f);
    plein(c, [[1904, 505]].concat(arche(1920, 505, 16, 16)).concat([[1936, 505]]), f);
    trace(c, [[1920, 489], [1920, 480]], 1, f); trace(c, [[1916, 484], [1924, 484]], 1, f);
    plein(c, [[1868, 545], [1868, 492], [1882, 492], [1882, 545]], f); plein(c, [[1866, 492], [1875, 476], [1884, 492]], f);
    plein(c, [[1958, 545], [1958, 492], [1972, 492], [1972, 545]], f); plein(c, [[1956, 492], [1965, 476], [1974, 492]], f);
  }
  F.scene({ id: 'm4-lieux', t0: U.lieux - 0.1, t1: 1115.8, fonduEntree: 0.7, fonduFin: 0.45, dessine(c, s) {
    const t = s.t, [cx, cy, z] = cameraLieux(t);
    c.save(); c.beginPath(); c.rect(0, 0, F.W, F.ZONE); c.clip();
    c.save(); F.camera(c, cx, cy, z);
    const w = 2 / z;
    /* l'horizon, les collines, le chemin */
    trace(c, [[-400, HORIZON], [2600, HORIZON]], 1, { epaisseur: w * 0.7, alpha: 0.3, lueur: 0 });
    /* du plus lointain au plus proche : la colline du sanctuaire, le chemin qui y monte, la colline du monastère, le chemin devant */
    colline(c, COLLINE2, { epaisseur: w * 0.8, alpha: 0.55, lueur: 0 }); sanctuaire(c, z);
    trace(c, CHEMIN.filter(p => p[0] >= 1650), 1, { epaisseur: w * 0.8, alpha: 0.5, lueur: 0, pointille: [6 / z, 6 / z] });
    colline(c, COLLINE1, { epaisseur: w * 0.8, alpha: 0.65, lueur: 0 }); monastere(c, z);
    trace(c, [[-400, SOLL], [2600, SOLL]], 1, { epaisseur: w, alpha: 0.7, lueur: 0 });
    trace(c, CHEMIN.filter(p => p[0] <= 1652), 1, { epaisseur: w * 0.8, alpha: 0.5, lueur: 0, pointille: [6 / z, 6 / z] });
    eglise(c, z, t, { tab: lisse((t - U.tabernacle) / 0.6), ouvert: lisse((t - U.armoire) / 1.0) });
    maison(c, z, t);
    /* le pèlerin, sur le chemin du sanctuaire, son bâton à la main */
    const pk = clamp((t - U.sanctuaire + 0.4) / 5.5) * 0.4 + 0.42;
    /* sa place glisse le long du chemin, et son pas suit la distance faite depuis son départ */
    const q = pk * (CHEMIN.length - 1), ip = Math.min(CHEMIN.length - 2, Math.floor(q)), e = q - ip;
    const pp = [mix(CHEMIN[ip][0], CHEMIN[ip + 1][0], e), mix(CHEMIN[ip][1], CHEMIN[ip + 1][1], e)];
    let fait = 0; for (let k = Math.floor(0.42 * (CHEMIN.length - 1)) + 1; k <= ip; k++) fait += Math.hypot(CHEMIN[k][0] - CHEMIN[k - 1][0], CHEMIN[k][1] - CHEMIN[k - 1][1]);
    fait += e * Math.hypot(CHEMIN[ip + 1][0] - CHEMIN[ip][0], CHEMIN[ip + 1][1] - CHEMIN[ip][1]);
    const marche = t < U.arreter, hp = 30 * mix(1, 0.75, pk);
    C.personne(c, pp[0], pp[1], hp, { ...P.berger }, { ...MOD, baton: true, lueur: 0, marche: marche ? C.pas(fait, hp) : undefined });
    /* Dieu est partout : la lumière au-dessus de tout, qui atteint chaque lieu */
    const vd = lisse((t - U.partout) / 1.2);
    if (vd > 0) {
      C.source(c, 1150, 150, 40, t, { force: vd });
      /* un rayon atteint chaque lieu (sans ombre floue : un trait large et doux, puis un trait fin) */
      c.save(); c.globalCompositeOperation = 'lighter';
      [[640, 620], [1060, 690], [1470, 540], [1920, 500]].forEach(([x, y], k) => {
        const u = clamp(vd * 1.4 - k * 0.12), ex = mix(1150, x, u), ey = mix(150, y, u); if (u <= 0) return;
        const g = c.createLinearGradient(1150, 150, x, y); g.addColorStop(0, `rgba(${CREME_RGB},${0.5 * vd})`); g.addColorStop(1, `rgba(${CREME_RGB},${0.2 * vd})`);
        c.strokeStyle = g; c.lineCap = 'round';
        c.lineWidth = 9 / z; c.globalAlpha = 0.25; c.beginPath(); c.moveTo(1150, 150); c.lineTo(ex, ey); c.stroke();
        c.lineWidth = 2.4 / z; c.globalAlpha = 1; c.beginPath(); c.moveTo(1150, 150); c.lineTo(ex, ey); c.stroke();
        for (let q = 0; q < 2; q++) { const w2 = ((t * 0.4 + q / 2 + k * 0.17) % 1) * u; lueur(c, mix(1150, x, w2), mix(150, y, w2), 22, CREME_RGB, 0.35 * vd * Math.sin(w2 / Math.max(u, 0.01) * Math.PI)); }
      });
      c.restore();
    }
    c.restore();
    /* les noms des lieux, posés dans l'image */
    const L = [[U.leglise, 'L’église', 440, 420], [U.coin, 'Un coin de prière', 1040, 560], [U.monastere, 'Un monastère', 1520, 450], [U.sanctuaire, 'Un sanctuaire', 1920, 420]];
    L.forEach(([ti, nom, wx, wy], i) => {
      const a = lisse((t - ti) / 0.6) * (1 - lisse((t - U.arreter - 0.3) / 0.8) * 0); if (a <= 0) return;
      const sx = 960 + (wx - cx) * z, sy = 440 + (wy - cy) * z;
      const proche = Math.min(1, Math.max(0, 1 - Math.abs(Math.log(z / 0.84)) / 1.2));
      const vu = t < U.partout ? (L[i + 1] && t > L[i + 1][0] ? 0 : 1) : proche;
      if (vu <= 0) return;
      const x2 = t < U.partout ? 110 : sx, y2 = t < U.partout ? 170 : sy;
      /* un liseré noir sous le nom (un trait épais, sans ombre floue : léger à dessiner) */
      c.save(); c.globalAlpha *= a * vu; c.font = F.police(t < U.partout ? 52 : 32, 'inter', 500); c.textAlign = t < U.partout ? 'left' : 'center'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#000'; c.strokeText(nom, x2, y2); c.restore();
      mot(c, nom, x2, y2, { taille: t < U.partout ? 52 : 32, poids: 500, align: t < U.partout ? 'left' : 'center', alpha: a * vu, creme: eclat(t, ti, 2) });
    });
    c.restore();
  } });

})();
