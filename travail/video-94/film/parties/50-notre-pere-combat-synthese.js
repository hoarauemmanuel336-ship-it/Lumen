/* ════════════════════════════════════════════════════════════════════
   MAIN 5 · Le Notre Père ; Le combat de la prière ; Synthèse
   (de 1116,56 à 1515 s ; le titre de fin et les crédits sont dans cadre.js)

   Le Notre Père : Jésus qui enseigne ; le texte de Matthieu et la forme
   dite à la messe ; Tertullien ; puis une seule figure, gardée entière,
   que la caméra parcourt : la source, l'adresse, le ciel et ses trois
   demandes, la terre et ses quatre, la louange finale, le sceau « Amen » ;
   Augustin et Thomas d'Aquin ; le baptême, la messe, le matin et le soir.
   Le combat : l'écho de Jacob ; une même personne d'aujourd'hui, à genoux
   devant la source, qui traverse chaque difficulté sur place, à côté de la
   colonne des difficultés ; Marc 9:24 ; la persévérance, la journée, la
   vie devenue prière.
   La synthèse : le chemin des sept étapes, chaque station se rallume avec
   son emblème ; Luc 11:1 ; « Père », seul, qui demeure.
   Le Tentateur et le Mauvais : une ombre en blanc atténué, jamais une
   créature, qui recule devant la Croix (plan harmonisé).
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, doux, fenetre, entre, texte, trace, bezier, lueur, COUL, CREME_RGB } = F;
  const Q = (p, a) => F.quand(p, a), FD = (p, a) => F.finDe(p, a);
  const ATT = COUL.attenue;
  const NP = 1116.56, CB = 1309.34, SY = 1451.08;

  /* ── outils ── */
  const etiquette = (c, s, x, y, o = {}) => texte(c, s, x, y, { police: 'mono', taille: o.taille || 30, espace: 4, couleur: o.couleur || COUL.creme, alpha: o.alpha, align: o.align });
  const mot = (c, s, x, y, o = {}) => texte(c, s, x, y, { police: 'inter', poids: o.poids || 500, taille: o.taille || 34, couleur: o.couleur || COUL.blanc, alpha: o.alpha, align: o.align, lueur: o.lueur, prog: o.prog, italique: o.italique });
  /* une citation dont la source s'écrit à 30 px au moins (lisible sur un téléphone) :
     o.source remplace o.ref ; la citation et sa source restent centrées sur o.y */
  function citer(c, t, o) {
    const taille = o.taille, inter = o.interligne || taille * 1.42;
    if (!o._lignes) o._lignes = F.lignes(c, o.texte, o.largeur, { police: 'literata', taille });
    const L = o._lignes.length, yc = o.yc != null ? o.yc : (o.yc = o.y != null ? o.y : F.ZONE / 2);
    o.y = yc - inter * 0.45; F.citation(c, t, o);
    const y0 = yc - (L * inter + inter * 0.9) / 2 + taille;
    if (o.source) etiquette(c, o.source, o.x != null ? o.x : 960, y0 + L * inter + inter * 0.42, { taille: 30, espace: 3, alpha: o.alpha == null ? 1 : o.alpha });
    return L * inter + inter * 0.9;
  }
  /* une valeur qui passe de a à b entre deux instants */
  const va = (t, t0, d, a, b) => mix(a, b, doux((t - t0) / d));
  /* caméra par étapes : [instant, x, y, zoom] ; chaque mouvement dure `d` s */
  function cameraA(t, etapes, d = 1.4) {
    let k = 0; while (k + 1 < etapes.length && t >= etapes[k + 1][0]) k++;
    const e = etapes[k]; if (k === 0) return e.slice(1);
    const p = etapes[k - 1], u = doux((t - e[0]) / d);
    return [mix(p[1], e[1], u), mix(p[2], e[2], u), mix(p[3], e[3], u)];
  }
  /* un fil de lumière entre deux points, éventuellement courbé (o.courbe : décalage du milieu) */
  function fil(c, a, b, prog, o = {}) {
    const mx = (a[0] + b[0]) / 2 + (o.dx || 0), my = (a[1] + b[1]) / 2 + (o.dy || 0);
    const pts = []; for (let i = 0; i <= 32; i++) { const u = i / 32, v = 1 - u; pts.push([v * v * a[0] + 2 * u * v * mx + u * u * b[0], v * v * a[1] + 2 * u * v * my + u * u * b[1]]); }
    trace(c, pts, prog, { epaisseur: o.epaisseur || 2.2, couleur: o.couleur || COUL.creme, alpha: o.alpha, lueur: o.lueur == null ? 8 : o.lueur, pointille: o.pointille });
    return pts;
  }
  /* L'OMBRE : le Tentateur, le Mauvais. Pas une créature : une ombre en blanc
     atténué, un voile qui se replie sur lui-même et cherche à détourner. */
  function ombre(c, x, y, r, t, a = 1) {
    if (a <= 0) return;
    lueur(c, x, y, r * 1.7, '255,255,255', 0.13 * a);
    /* trois voiles de fumée, longs et lents, qui se tordent sur eux-mêmes */
    for (let k = 0; k < 3; k++) {
      const pts = [], ph = t * 0.5 + k * 2.1;
      for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([x + (k - 1) * r * 0.35 + Math.sin(u * 5 + ph) * r * 0.35 * (0.4 + u), y + r * 0.7 - u * r * 1.5]); }
      trace(c, pts, 1, { epaisseur: 2.4, couleur: 'rgba(255,255,255,0.42)', alpha: a * 0.8, lueur: 0, cap: 'round' });
    }
  }

  /* ── les attitudes propres à cette partie (variantes de C.POSES) ── */
  const G = C.POSES.genoux;
  const POSES5 = {
    /* debout, l'avant-bras porté en avant, la main ouverte : celui qui enseigne */
    enseigne: { t: 0.03, tete: 0.05, bp: [0.35, 1.55, 1.75], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* debout, le bras tendu vers quelqu'un : donner, relever, pardonner */
    tend: { t: 0.08, tete: 0.12, bp: [1.1, 1.4, 1.5], ba: [-0.05, 0, 0], jp: [0.08, 0, 0], ja: [-0.1, -0.02, 0] },
    /* penché, le bras qui descend vers quelqu'un assis à terre, pour le relever */
    penche: { t: 0.75, tete: 0.1, bp: [0.4, 0.3, 0.3], ba: [0.2, 0.15, 0.15], jp: [0.1, 0, 0], ja: [-0.15, -0.02, 0] },
    /* assis sur les talons, entre le sol et les genoux */
    talons: { t: 0.15, tete: 0.5, bp: [0.3, 0.6, 0.6], ba: [0.25, 0.55, 0.55], jp: [1.57, -3.14, 3.14], ja: [1.52, -3.1, 3.14] },
    /* à genoux, tête basse, le poing sur le sternum : l'humble */
    humble: { ...G, t: 0.1, tete: 0.55, bp: [-0.05, 2.3, 3.6], ba: [-0.05, 0, 0] },
    /* à genoux, les bras tombés : on prie sans plus rien attendre */
    bas: { ...G, t: 0.08, tete: 0.5, bp: [0.06, 0.04, 0.04], ba: [-0.02, 0, 0] },
    /* à genoux, le buste qui ploie : la faiblesse */
    plie: { ...G, t: 0.34, tete: 0.6, bp: [0.35, 0.3, 0.3], ba: [0.3, 0.25, 0.25] },
    /* assis par terre, les genoux remontés, la tête sur les genoux, les bras
       qui pendent : le découragement (l'acédie). Le bassin repose au sol. */
    affaisse: { t: 0.3, tete: 0.9, bp: [0.9, -1.4, -1.4], ba: [0.85, -1.35, -1.35], jp: [2.45, -1.93, 0], ja: [2.4, -1.9, 0] },
    /* assis à terre, le bras tendu vers celui qui vient le relever */
    tendAssis: { t: 0.15, tete: -0.2, bp: [1.6, 1.75, 1.8], ba: [0.85, -1.35, -1.35], jp: [2.45, -1.93, 0], ja: [2.4, -1.9, 0] },
    /* à genoux près du rocher, courbé, les avant-bras posés sur la pierre (Gethsémani, Luc 22:41) */
    gethsemani: { ...G, t: 0.45, tete: 0.45, bp: [1.2, 1.75, 1.85], ba: [1.15, 1.7, 1.8] },
    /* la lutte du Yabboq : deux corps penchés l'un vers l'autre, les bras noués */
    lutteJ: { t: 0.5, tete: 0.15, bp: [1.35, 1.55, 1.6], ba: [1.25, 1.45, 1.5], jp: [-0.35, 0.15, 0], ja: [0.45, -0.25, 0] },
    lutteH: { t: 0.42, tete: 0.1, bp: [1.3, 1.6, 1.65], ba: [1.2, 1.5, 1.55], jp: [-0.3, 0.1, 0], ja: [0.4, -0.2, 0] },
  };
  const gethsemanePose = () => (window.JESUS && window.JESUS.gethsemani) || C.POSES.genouxOrant;
  const peurPose = () => (window.JESUS && window.JESUS.peur) || POSES5.gethsemani;
  const oraisonPose = () => (window.PRIERE && window.PRIERE.oraison) || { ...G, tete: -0.12 };
  const JESUS_O = { habit: 'robe', tetiere: 'longs', barbe: true, jesus: true };

  /* ── les objets propres à cette partie ── */
  /* le pain de ce jour : une miche ronde, posée, avec ses entailles ;
     o.rompu (0→1) la rompt en deux moitiés qui s'écartent */
  function pain(c, x, y, l, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, r = clamp(o.rompu || 0), prog = o.prog == null ? 1 : o.prog;
    const moitie = (sg) => {
      const dx = sg * r * l * 0.45, dy = -r * l * 0.08, P = [];
      /* la croûte : fond plat, dôme ; la cassure au milieu, dentelée */
      for (let i = 0; i <= 20; i++) { const u = i / 20, q = Math.PI * (sg < 0 ? 1 - u * 0.5 : 0.5 - u * 0.5); P.push([x + dx + Math.cos(q) * l / 2, y + dy - Math.sin(q) * l * 0.34]); }
      if (sg < 0) P.push([x + dx + l * 0.02, y + dy - l * 0.22], [x + dx - l * 0.01, y + dy - l * 0.12], [x + dx + l * 0.015, y + dy]); else P.push([x + dx, y + dy], [x + dx + l * 0.015, y + dy - l * 0.12], [x + dx - l * 0.02, y + dy - l * 0.22], [x + dx, y + dy - l * 0.34]);
      P.push(P[0]);
      return P;
    };
    if (r <= 0.001) {
      const P = []; for (let i = 0; i <= 40; i++) { const q = Math.PI * i / 40; P.push([x + Math.cos(q) * l / 2, y - Math.sin(q) * l * 0.34]); } P.push([x - l / 2, y], [x + l / 2, y]);
      trace(c, P, prog, { epaisseur: 2, alpha: a0, lueur: 6, couleur: o.couleur, remplir: '#000' });
      for (let k = -1; k <= 1; k++) trace(c, [[x + k * l * 0.2 - l * 0.06, y - l * 0.24 + Math.abs(k) * l * 0.04], [x + k * l * 0.2 + l * 0.06, y - l * 0.3 + Math.abs(k) * l * 0.04]], clamp(prog * 2 - 1), { epaisseur: 1.4, alpha: a0 * 0.7, lueur: 0, couleur: o.couleur });
    } else for (const sg of [-1, 1]) trace(c, moitie(sg), 1, { epaisseur: 2, alpha: a0, lueur: 6, couleur: o.couleur, remplir: '#000' });
  }
  /* l'arbre qui grandit d'une petite graine (le Règne, Matthieu 13:31-32) :
     tronc, charpentières, rameaux, et des touffes de feuilles ; prog le fait pousser */
  const ARBRE = (function () {
    const rnd = C.graine(512), br = [];
    function pousse(x, y, a, L, prof, t0) {
      const pts = [[x, y]]; let px = x, py = y, q = a;
      for (let k = 1; k <= 5; k++) { q += (rnd() - 0.5) * 0.25; px += Math.cos(q) * L / 5; py += Math.sin(q) * L / 5; pts.push([px, py]); }
      br.push({ pts, prof, t0, ep: 3.2 - prof * 0.8 });
      if (prof < 3) { const n = prof === 0 ? 3 : 2; for (let i = 0; i < n; i++) pousse(px, py, q + (i - (n - 1) / 2) * 0.75 + (rnd() - 0.5) * 0.3, L * (0.62 + rnd() * 0.12), prof + 1, t0 + 0.22); }
      else br.push({ feuille: [px, py], t0: t0 + 0.2, r: 0.07 + rnd() * 0.04 });
    }
    pousse(0, 0, -Math.PI / 2, 0.36, 0, 0);
    return br;
  })();
  /* le houppier : des touffes de feuilles larges qui se chevauchent et forment une seule
     masse, qui couvre les rameaux ; sous elle ne se voient que le tronc et les charpentières */
  const HOUPPIER = (function () {
    const r = C.graine(733), out = [];
    for (const b of ARBRE) {
      if (b.feuille) out.push([b.feuille[0], b.feuille[1], b.r * 2.3, b.t0]);
      else if (b.prof >= 2) { const m = b.pts[3]; out.push([m[0], m[1], 0.08 + r() * 0.03, b.t0 + 0.15]); }
    }
    return out;
  })();
  const TEXTURE = (function () { const r = C.graine(734), out = []; for (let k = 0; k < 16; k++) out.push([(r() - 0.5) * 0.5, -0.36 - r() * 0.34, 0.03 + r() * 0.025, r() * 6]); return out; })();
  function arbre(c, x, y, h, prog, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha;
    trace(c, [[x - h * 0.4, y], [x + h * 0.4, y]], 1, { epaisseur: 1.2, alpha: a0 * 0.5, lueur: 0 });
    /* la graine, puis la pousse : l'arbre entier se met à l'échelle de sa croissance */
    const s = h * mix(0.25, 1, lisse(prog)), p = clamp(prog * 1.25);
    if (prog < 0.05) { c.save(); c.globalAlpha *= a0; c.fillStyle = COUL.creme; c.beginPath(); c.ellipse(x, y - 3, 4, 3, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    for (const b of ARBRE) {
      if (b.feuille) continue;
      const u = clamp((p - b.t0) / 0.35); if (u <= 0) continue;
      trace(c, b.pts.map(([a, bb]) => [x + a * s, y + bb * s]), u, { epaisseur: Math.max(1, b.ep * s / 100), alpha: a0, lueur: 0 });
    }
    const T2 = HOUPPIER.map(([fx, fy, r, t0]) => [fx, fy, r * lisse(clamp((p - t0) / 0.35))]).filter(q => q[2] > 0.002);
    if (!T2.length) return;
    const forme = () => { c.beginPath(); for (const [fx, fy, r] of T2) { c.moveTo(x + fx * s + r * s, y + fy * s); c.arc(x + fx * s, y + fy * s, r * s, 0, Math.PI * 2); } };
    const coul = o.creme ? COUL.creme : COUL.blanc;
    c.save(); c.globalAlpha *= a0; forme(); c.lineWidth = 3; c.strokeStyle = coul; c.shadowColor = coul; c.shadowBlur = o.creme ? 10 : 3; c.stroke(); c.shadowBlur = 0; forme(); c.fillStyle = o.creme ? '#1d170c' : '#000'; c.fill(); c.restore();
    /* le grain du feuillage : de petites courbes de touffes, dans la masse */
    const tex = lisse((p - 0.75) / 0.25);
    if (tex > 0) for (const [fx, fy, r, q] of TEXTURE) { const P = []; for (let i = 0; i <= 8; i++) { const a = q + Math.PI * (0.15 + 0.7 * i / 8); P.push([x + (fx + Math.cos(a) * r) * s, y + (fy - Math.sin(a) * r) * s]); } trace(c, P, 1, { epaisseur: 1.2, couleur: coul, alpha: a0 * 0.45 * tex, lueur: 0 }); }
  }
  /* le rocher de Gethsémani : celui de la main 3 (window.JESUS.rocher) s'il existe, sinon
     une pierre au profil irrégulier, du même dessin */
  function rocher(c, x, y, w, h, a0 = 1) {
    if (window.JESUS && window.JESUS.rocher) return window.JESUS.rocher(c, x, y, w, h, { ep: 1.8, alpha: a0 });
    const p = [[x - w / 2, y], [x - w * 0.46, y - h * 0.45], [x - w * 0.33, y - h * 0.8], [x - w * 0.12, y - h], [x + w * 0.08, y - h * 0.93], [x + w * 0.22, y - h * 0.97], [x + w * 0.4, y - h * 0.62], [x + w * 0.47, y - h * 0.3], [x + w / 2, y], [x - w / 2, y]];
    trace(c, p, 1, { epaisseur: 1.8, alpha: a0, lueur: 4, remplir: '#000' });
    trace(c, [[x - w * 0.18, y - h * 0.75], [x - w * 0.05, y - h * 0.45], [x + w * 0.1, y - h * 0.4]], 1, { epaisseur: 0.9, alpha: a0 * 0.35, lueur: 0 });
  }
  /* les fonts baptismaux : une large cuve de pierre à pans, peu profonde, sur un pied massif et un socle */
  function cuve(c, x, y, h, prog, lu) {
    const P = pts => pts.map(([u, v]) => [x + u * h, y + v * h]);
    const forme = P([[-0.42, 0], [-0.42, -0.08], [-0.2, -0.1], [-0.17, -0.42], [-0.58, -0.5], [-0.62, -0.72], [0.62, -0.72], [0.58, -0.5], [0.17, -0.42], [0.2, -0.1], [0.42, -0.08], [0.42, 0], [-0.42, 0]]);
    trace(c, forme, prog, { epaisseur: 2, lueur: 5, remplir: '#000' });
    const d = clamp(prog * 2 - 1);
    for (const u of [-0.3, 0, 0.3]) trace(c, P([[u, -0.69], [u * 0.93, -0.52]]), d, { epaisseur: 1, alpha: 0.5, lueur: 0 });
    trace(c, P([[-0.6, -0.66], [0.6, -0.66]]), d, { epaisseur: 1, alpha: 0.5, lueur: 0 });
    if (lu > 0) { lueur(c, x, y - h * 0.76, h * 0.7, CREME_RGB, 0.25 * lu); c.save(); c.globalAlpha *= lu; c.strokeStyle = COUL.creme; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - h * 0.735, h * 0.56, h * 0.045, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }
  /* le soleil sur l'horizon, du matin (u = 0, à gauche) au soir (u = 1, à droite) */
  function soleil(c, x, y, l, u, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha;
    trace(c, [[x - l / 2, y], [x + l / 2, y]], 1, { epaisseur: 1.6, alpha: a0 * 0.8, lueur: 4 });
    const q = Math.PI * (1 - u), sx = x + Math.cos(q) * l * 0.42, sy = y - Math.sin(q) * l * 0.32 + l * 0.04, r = l * 0.06;
    c.save(); c.beginPath(); c.rect(x - l, y - l, l * 2, l); c.clip();
    lueur(c, sx, sy, r * 3, o.creme ? CREME_RGB : '255,255,255', 0.3 * a0);
    trace(c, F.cercle(sx, sy, r), 1, { epaisseur: 2, alpha: a0, couleur: o.creme ? COUL.creme : COUL.blanc, lueur: 8, remplir: '#000' });
    for (let k = 0; k < 9; k++) { const b = Math.PI + k / 8 * Math.PI; trace(c, [[sx + Math.cos(b) * r * 1.4, sy + Math.sin(b) * r * 1.4], [sx + Math.cos(b) * r * 1.9, sy + Math.sin(b) * r * 1.9]], 1, { epaisseur: 1.4, alpha: a0 * 0.7, lueur: 0, couleur: o.creme ? COUL.creme : COUL.blanc }); }
    c.restore();
  }
  /* les pensées qui distraient : un téléphone, une horloge, une liste, une maison */
  function pensee(c, k, x, y, s, a) {
    const o = { epaisseur: 1.6, alpha: a, lueur: 0, couleur: COUL.blanc, remplir: '#000' };
    if (k === 0) { trace(c, [[x - s * 0.3, y - s * 0.5], [x + s * 0.3, y - s * 0.5], [x + s * 0.3, y + s * 0.5], [x - s * 0.3, y + s * 0.5], [x - s * 0.3, y - s * 0.5]], 1, o); trace(c, [[x - s * 0.08, y + s * 0.4], [x + s * 0.08, y + s * 0.4]], 1, { ...o, remplir: null }); }
    if (k === 1) { trace(c, F.cercle(x, y, s * 0.45), 1, o); trace(c, [[x, y - s * 0.3], [x, y], [x + s * 0.22, y + s * 0.1]], 1, { ...o, remplir: null }); }
    if (k === 2) { trace(c, [[x - s * 0.32, y - s * 0.45], [x + s * 0.32, y - s * 0.45], [x + s * 0.32, y + s * 0.45], [x - s * 0.32, y + s * 0.45], [x - s * 0.32, y - s * 0.45]], 1, o); for (let i = 0; i < 4; i++) trace(c, [[x - s * 0.2, y - s * 0.25 + i * s * 0.17], [x + s * (i === 3 ? 0.05 : 0.2), y - s * 0.25 + i * s * 0.17]], 1, { ...o, remplir: null }); }
    if (k === 3) { trace(c, [[x - s * 0.4, y + s * 0.45], [x - s * 0.4, y - s * 0.05], [x, y - s * 0.45], [x + s * 0.4, y - s * 0.05], [x + s * 0.4, y + s * 0.45], [x - s * 0.4, y + s * 0.45]], 1, o); trace(c, [[x - s * 0.1, y + s * 0.45], [x - s * 0.1, y + s * 0.15], [x + s * 0.1, y + s * 0.15], [x + s * 0.1, y + s * 0.45]], 1, { ...o, remplir: null }); }
  }
  /* des fissures dans une terre sèche */
  const FISSURES = (function () { const rnd = C.graine(808), L = []; for (let k = 0; k < 7; k++) { let x = (rnd() - 0.5) * 1.6, y = 0; const p = [[x, y]]; for (let i = 0; i < 4; i++) { x += (rnd() - 0.5) * 0.22; y += 0.03 + rnd() * 0.04; p.push([x, y]); } L.push(p); } return L; })();


  /* ════════════════════════════ LE NOTRE PÈRE ════════════════════════════ */

  /* 1 · Jésus enseigne ses disciples ; Matthieu et Luc rapportent sa prière */
  const pente = x => 830 - (x - 200) * 0.03;
  F.scene({ id: 'np-enseigne', t0: NP + 3.0, t1: 1126.0, fondu: 0.5, dessine(c, s) {
    const t = s.t;
    trace(c, [[150, pente(150)], [1780, pente(1780)]], 1, { epaisseur: 1.6, alpha: 0.55, lueur: 4 });
    for (const [x, w] of [[420, 16], [560, 10], [1430, 14], [1580, 9]]) trace(c, bezier([[x - w, pente(x)], [x - w, pente(x) - w * 0.6], [x + w, pente(x) - w * 0.6], [x + w, pente(x)]], 8), 1, { epaisseur: 1.2, alpha: 0.45, lueur: 0 });
    C.personne(c, 700, pente(700), 420, POSES5.enseigne, { ...JESUS_O, prog: sortie(s.u / 1.2) });
    const D = [[1010, 'debout', { tetiere: 'voile', barbe: true }], [1190, 'jointes', { tetiere: 'cheveux', barbe: true }], [1370, 'debout', { tetiere: 'voile', barbe: true }]];
    D.forEach(([x, p, o], k) => C.personne(c, x, pente(x), 404 - k * 6, p, { habit: 'robe', ...o, sens: -1, prog: sortie((s.u - 0.3 - k * 0.2) / 1.2) }));
    /* les deux évangiles qui la rapportent ; l'Église prie avec Matthieu */
    const tM = Q('Matthieu et de Luc', NP), tL = Q('Luc la rapportent', NP), tE = Q('le texte de Matthieu', NP);
    const choix = lisse((t - tE) / 0.6);
    etiquette(c, 'MATTHIEU 6:9-13', 740, 190, { taille: 34, couleur: choix > 0.5 ? COUL.creme : COUL.blanc, alpha: lisse((t - tM) / 0.5) });
    etiquette(c, 'LUC 11:2-4', 1180, 190, { taille: 34, couleur: COUL.blanc, alpha: lisse((t - tL) / 0.5) * mix(1, 0.42, choix) });
  } });

  /* 2 · le texte de Matthieu, la forme dite à la messe ; « courte » ; Tertullien */
  const TXT_A = '« Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel. Donne-nous aujourd’hui notre pain de ce jour.';
  const TXT_B = 'Remets-nous nos dettes, comme nous-mêmes nous avons remis leurs dettes à ceux qui nous doivent.';
  const TXT_C = 'Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. »';
  const TXT_M = '« pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés »';
  const TNP = 46;   /* la taille du texte du Notre Père : lisible encore sur la largeur d'un téléphone */
  const citA = { texte: TXT_A, apres: 1126, taille: TNP, largeur: 1830 };
  const citB = { texte: TXT_B, apres: 1139, taille: TNP, largeur: 1150 };
  const citC = { texte: TXT_C, apres: 1145, taille: TNP, largeur: 1700, source: 'Matthieu 6:9-13' };
  const citM = { texte: TXT_M, debut: 'pardonne-nous nos offenses comme', apres: 1149, taille: TNP, largeur: 1150, source: 'À LA MESSE' };
  const citT = { texte: '« le résumé de tout l’Évangile »', debut: 'le résumé de tout', apres: 1163, taille: 56, largeur: 1400, source: 'Tertullien', y: 650 };
  F.scene({ id: 'np-texte', t0: 1126.45, t1: 1170.85, fondu: 0.6, dessine(c, s) {
    const t = s.t, inter = TNP * 1.42;
    const nl = o => (o._lignes || (o._lignes = F.lignes(c, o.texte, o.largeur, { police: 'literata', taille: o.taille }))).length;
    const haut = o => nl(o) * inter + (o.source ? inter * 0.9 : 0);
    const tMesse = Q('À la messe, on dit', 1149), tMeme = Q('C’est la même prière', 1149), tCourte = Q('Elle est courte', 1150);
    const messe = fenetre(t, tMesse - 0.2, tCourte - 0.1, 0.6, 0.6), monte = doux((t - tMesse + 0.3) / 1.0) * (t < tCourte ? 1 : 0);
    /* les blocs se posent l'un sous l'autre : centrés dans l'image, puis remontés quand vient la forme de la messe */
    const hABC = haut(citA) + haut(citB) + haut(citC), hTout = hABC + 40 + haut(citM);
    let y = mix((F.ZONE - hABC) / 2, (F.ZONE - hTout) / 2, monte);
    const pose = (o, g) => { const h = haut(o); o.y = y + h / 2; o.yc = o.y; y += h + g; };
    pose(citA, 0); pose(citB, 0); pose(citC, 40); pose(citM, 0);
    const reduit = doux((t - tCourte) / 1.4);
    /* « courte » : la prière entière se resserre en haut de l'image */
    c.save(); const top = citA.y - haut(citA) / 2, bas = citC.y + haut(citC) / 2, y0 = (top + bas) / 2, k = mix(1, 0.5, reduit), cy = mix(y0, 225, reduit);
    c.translate(960, cy); c.scale(k, k); c.translate(-960, -y0);
    citA.alpha = 1; citB.alpha = mix(1, 0.45, messe); citC.alpha = 1;
    citer(c, t, citA); citer(c, t, citB); citer(c, t, citC);
    if (reduit > 0) { /* le cadre de la prière, tout entière, courte */
      c.save(); c.globalAlpha *= reduit; c.strokeStyle = COUL.creme; c.lineWidth = 2.5 / k; c.shadowColor = COUL.creme; c.shadowBlur = 12;
      c.strokeRect(90, top - 24, 1740, bas - top + 36); c.restore();
    }
    c.restore();
    if (messe > 0) {
      citM.alpha = messe; citer(c, t, citM);
      /* la même prière : un trait, juste à gauche des deux formes, relie les dettes et les offenses */
      const lg = o => Math.max(...o._lignes.map(l => F.largeur(c, l, { police: 'literata', taille: TNP, italique: true })));
      const m = lisse((t - tMeme) / 0.6), xb = 960 - Math.max(lg(citB), lg(citM)) / 2 - 30;
      const yb0 = citB.y - haut(citB) / 2 + 6, yb1 = citM.y + nl(citM) * inter / 2 - inter * 0.45 + 10;
      trace(c, [[xb + 18, yb0], [xb, yb0], [xb, yb1], [xb + 18, yb1]], m, { epaisseur: 2.4, couleur: COUL.creme, alpha: messe, lueur: 10 });
    }
    /* Tertullien : Afrique du Nord, vers l'an 200 */
    const tV = Q('Vers l’an deux cents', 1160), tT = Q('Tertullien', 1160);
    etiquette(c, 'AFRIQUE DU NORD · VERS L’AN 200', 960, 520, { alpha: lisse((t - tV) / 0.6) });
    citT.alpha = lisse((t - tT) / 0.6); if (citT.alpha > 0) citer(c, t, citT);
  } });

  /* 3 · LA FIGURE DU NOTRE PÈRE : construite, puis gardée entière jusqu'à 1299 s.
     Le monde : la source en haut, l'adresse, le ciel (trois demandes vers Dieu),
     l'horizon, la terre (quatre demandes vers nos besoins), le sceau « Amen ». */
  const DEM = [
    ['Ton nom', 'sanctifié'], ['Ton règne', 'qu’il vienne'], ['Ta volonté', 'sur la terre comme au ciel'],
    ['Le pain', 'de ce jour'], ['Le pardon', 'reçu et donné'], ['La tentation', 'ne pas y entrer'], ['Le Mal', 'le Mauvais'],
  ];
  const DX = [560, 960, 1360, 360, 760, 1160, 1560];
  const SOLC = 385, SOLT = 670, HORIZ = 505, SRC = [960, 62];
  const DY = i => i < 3 ? SOLC : SOLT;           /* le sol de chaque emblème */
  const centre = i => [DX[i], DY(i) - 62];      /* le cœur de chaque emblème */
  let TF = null;
  const tf = () => TF || (TF = {
    adr: Q('par une adresse', 1170), trois: Q('trois tournées vers Dieu', 1170), quatre: Q('quatre vers nos besoins', 1170),
    a0: Q('L’adresse d’abord', 1175), pere: Q('Dire « Père »', 1175), enfant: Q('comme un enfant', 1175), jesus: Q('avec les mots mêmes de Jésus', 1175),
    notre: Q('Dire « notre »', 1185), freres: Q('tous ses frères', 1185), cieux: Q('Et « qui es aux cieux »', 1185), grand: Q('plus grand que tout', 1185), proche: Q('tout proche du cœur humble', 1185),
    troisP: Q('Les trois premières demandes', 1196),
    d: [
      [Q('« Que ton nom soit sanctifié »', 1200), FD('dans notre vie', 1200)],
      [Q('« Que ton règne vienne »', 1207), FD('maintenant en nous', 1207)],
      [Q('« Que ta volonté soit faite »', 1221), FD('accepté à Gethsémani', 1221)],
      [Q('Le pain de ce jour', 1230), FD('pain de l’eucharistie', 1230)],
      [Q('Le pardon, que l’on reçoit', 1243), FD('pardonner à son tour', 1243)],
      [Q('La force de ne pas céder', 1248), FD('la prière aide à tenir', 1248)],
      [Q('Et la délivrance du Mal', 1253), FD('a déjà vaincu', 1253)],
    ],
    saint: Q('reconnu comme saint', 1200), sauve: Q('son amour qui sauve', 1207), venu: Q('Il est venu avec le Christ', 1207), retour: Q('au retour du Christ', 1207), enNous: Q('en grandissant dès maintenant', 1207),
    accepte: Q('comme Jésus l’a accepté', 1221), quatreD: Q('Les quatre dernières', 1229),
    autres: Q('pour nous et pour les autres', 1230), euch: Q('le pain de l’eucharistie', 1230),
    recoit: Q('reçoit de Dieu', 1243), aSonTour: Q('à pardonner à son tour', 1243), tenir: Q('la prière aide à tenir', 1248), vaincu: Q('le Christ a déjà vaincu', 1253),
    dox: Q('Dès les premiers siècles', 1260), louange: Q('une louange, que l’on dit', 1260), car: Q('« Car c’est à toi', 1268), gloire: FD('la puissance et la gloire', 1268),
    amen: Q('Puis vient « Amen »', 1273), hebreu: Q('un mot hébreu', 1273), oui: Q('« oui, c’est sûr »', 1273), engage: Q('on engage toute sa vie', 1278),
    aug: Q('Saint Augustin disait', 1282), memes: Q('demander les mêmes choses', 1282),
    thomas: Q('Saint Thomas d’Aquin', 1291), tout: Q('tout ce qu’il faut', 1291), ordre: Q('dans le bon ordre', 1291),
  });
  /* les prières de la Bible déjà entendues dans le film, et la demande où chacune se range (saint Augustin) */
  const PRIERES = [
    [['« Que tout ce qui respire', 'loue le Seigneur ! »'], 0, [420, 110]],
    [['« Mon Dieu, prends pitié', 'du pécheur que je suis ! »'], 4, [1500, 110]],
  ];
  const citDox = { texte: '« Car c’est à toi qu’appartiennent le règne, la\u00a0puissance et la\u00a0gloire. »', debut: 'Car c’est à toi', apres: 1268, taille: 52, largeur: 1200, source: 'À LA MESSE', y: 440 };

  F.scene({ id: 'np-figure', t0: 1170.9, t1: 1299.3, fonduEntree: 0.6, fonduFin: 0.8, dessine(c, s) {
    const t = s.t, T = tf();
    const dox = fenetre(t, T.car - 0.5, T.gloire + 0.3, 0.6, 0.7);     /* la louange finale se lit sur la figure assombrie */
    const aug = fenetre(t, T.aug, T.thomas - 0.2, 0.6, 0.6);
    const voile = 1 - 0.75 * dox - 0.45 * aug;
    const cam = cameraA(t, [
      [0, 960, 440, 1], [T.a0, 960, 180, 2.0], [T.cieux, 960, 440, 1], [T.troisP, 960, 330, 1.3],
      [T.d[0][0] - 0.3, 580, 300, 1.8], [T.d[1][0] - 0.3, 960, 300, 1.8], [T.d[2][0] - 0.3, 1340, 300, 1.8],
      [T.quatreD, 960, 600, 1.25], [T.d[3][0] - 0.3, 420, 630, 1.9], [T.d[4][0] - 0.3, 770, 630, 1.9], [T.d[5][0] - 0.3, 1170, 630, 1.9], [T.d[6][0] - 0.3, 1520, 630, 1.9],
      [T.dox, 960, 440, 1], [T.amen - 0.3, 960, 520, 0.86],
    ]);
    const actif = T.d.map(([a, b]) => fenetre(t, a - 0.2, b + 0.3, 0.5, 0.7));
    const fait = T.d.map(([a]) => t >= a ? 1 : 0);
    const vignettes = fenetre(t, T.pere - 0.2, T.cieux, 0.6, 0.6);
    /* pendant la visite d'une rangée, l'adresse et l'autre rangée passent au second plan */
    const visCiel = fenetre(t, T.d[0][0] - 0.3, T.quatreD, 1.2, 1.0), visTerre = fenetre(t, T.d[3][0] - 0.3, T.dox, 1.2, 1.0);
    c.save(); c.beginPath(); c.rect(0, 0, F.W, F.ZONE); c.clip(); F.camera(c, cam[0], cam[1], cam[2]);
    c.save(); c.globalAlpha *= voile;
    /* la source, le Père, d'où tout part */
    const grand = fenetre(t, T.grand - 0.3, T.troisP, 0.8, 1.2);
    C.source(c, SRC[0], SRC[1], 24 * (1 + 0.5 * grand), t, { rayons: 0.6 + 0.6 * grand, force: 0.9 + 0.3 * grand });
    /* l'adresse, l'horizon, la louange finale et le sceau : une fois le sceau posé,
       ils ne changent plus et se posent d'une image gardée en mémoire (légèreté) */
    if (t > T.engage + 1.8) c.drawImage(decorMemo(c, T), 0, 0, F.W, DECOR_H);
    else decor(c, t, T, visCiel, visTerre);
    /* les sept demandes : numéro, nom, sous-titre ; puis l'emblème quand la voix l'explique.
       Une fois expliquée, une demande ne change plus : son nom et son emblème se posent
       d'une image gardée en mémoire (légèreté) ; seul son numéro, que Thomas d'Aquin
       rallume, reste dessiné à vif. */
    const vue = [cam[0] - 960 / cam[2], cam[0] + 960 / cam[2], cam[1] - 440 / cam[2], cam[1] + 440 / cam[2]];
    for (let i = 0; i < 7; i++) {
      const vu = i < 3 ? lisse((t - T.trois - i * 0.25) / 0.7) : lisse((t - T.quatre - (i - 3) * 0.2) / 0.7); if (vu <= 0) continue;
      if (DX[i] + 200 < vue[0] || DX[i] - 200 > vue[1] || DY(i) + 110 < vue[2] || DY(i) - 240 > vue[3]) continue;   /* hors de l'image */
      c.save(); c.globalAlpha *= 1 - 0.6 * (i < 3 ? visTerre : visCiel);
      const fige = t > T.d[i][1] + 1.0;
      if (fige) { const m = demandeMemo(c, i, T); c.drawImage(m, DX[i] - MW, DY(i) - MH0, MW * 2, MH0 + MH1); }
      demande(c, i, t, T, vu, actif[i], fait[i], fige ? 'numero' : 'tout');
      c.restore();
    }
    /* Thomas d'Aquin : dans le bon ordre, un fil passe de la première demande à la septième */
    const ord = clamp((t - T.tout) / 1.4);
    if (ord > 0) { /* de 3 à 4, le fil passe par le bord droit et sous la rangée de la terre, sans croiser les emblèmes */
      const N = DX.map((x, i) => { const n = numero(c, i); return [n[0], n[1] - 12]; });
      const P = [N[0], N[1], N[2], [1820, N[2][1]], [1820, 765], [N[3][0] - 40, 765], [N[3][0] - 40, N[3][1]], N[3], N[4], N[5], N[6]];
      trace(c, P, ord, { epaisseur: 2, couleur: COUL.creme, alpha: 0.85, lueur: 8 }); }
    c.restore();
    /* les vignettes de l'adresse, posées sous les mots qu'on regarde de près */
    c.restore();
    if (vignettes > 0) adresseVignettes(c, t, T, vignettes);
    /* la louange finale, lue sur la figure assombrie */
    if (dox > 0) { citDox.alpha = dox; citer(c, t, citDox); }
    /* saint Augustin, saint Thomas d'Aquin */
    const nA = fenetre(t, T.aug, T.thomas - 0.3, 0.5, 0.5), nT = fenetre(t, T.thomas, 1299.3, 0.5, 0.5);
    if (nA > 0) mot(c, 'Saint Augustin', 70, 70, { align: 'left', taille: 36, alpha: nA });
    if (nT > 0) mot(c, 'Saint Thomas d’Aquin', 70, 70, { align: 'left', taille: 36, alpha: nT });
    if (aug > 0) { c.save(); F.camera(c, cam[0], cam[1], cam[2]);
      PRIERES.forEach(([txt, i, p0], k) => {
        const a = lisse((t - T.aug - 0.5 - k * 0.5) / 0.6), v = doux((t - T.memes + 0.2) / 1.2); if (a <= 0) return;
        const [cx, cy] = centre(i), x = mix(p0[0], cx, v), y = mix(p0[1], cy, v), tl = mix(40, 16, v);
        txt.forEach((l, j) => texte(c, l, x, y + j * tl * 1.3, { police: 'literata', italique: true, taille: tl, alpha: a * mix(1, 0, clamp(v * 1.4 - 0.4)) * aug }));
        if (v > 0.6) lueur(c, cx, cy, 60, CREME_RGB, 0.35 * fenetre(v, 0.6, 1, 0.2, 0.01) * aug);
      });
      c.restore(); }
  } });

  /* le décor de la figure : l'adresse, l'horizon et le sol, les traits du sceau, l'arche, le sceau */
  function decor(c, t, T, visCiel, visTerre) {
    /* l'adresse */
    const adr = lisse((t - T.adr) / 0.8);
    const surNotre = fenetre(t, T.notre - 0.1, T.cieux - 0.2, 0.4, 0.5), surPere = fenetre(t, T.pere - 0.1, T.notre - 0.2, 0.4, 0.4);
    if (adr > 0) {
      const LN = F.largeur(c, 'Notre ', { police: 'inter', poids: 500, taille: 58 }), LP = F.largeur(c, 'Père', { police: 'inter', poids: 500, taille: 58 }), x0 = 960 - (LN + LP) / 2;
      const sec = 1 - 0.55 * Math.max(visCiel, visTerre);
      C.pere(c, x0, 150, 58, { texte: 'Notre ', align: 'left', alpha: sec * adr * (1 - 0.5 * surPere), prog: adr });
      C.pere(c, x0 + LN, 150, 58, { align: 'left', alpha: sec * adr * (1 - 0.5 * surNotre), prog: adr });
      mot(c, 'qui es aux cieux', 960, 202, { taille: 34, poids: 400, alpha: adr * (0.85 + 0.15 * fenetre(t, T.cieux - 0.1, T.troisP, 0.4, 0.6)), couleur: fenetre(t, T.cieux - 0.1, T.troisP - 0.4, 0.4, 0.6) > 0.5 ? COUL.creme : COUL.blanc });
    }
    /* l'horizon, et le sol de la terre */
    const tr = lisse((t - T.trois) / 0.8), qu = lisse((t - T.quatre) / 0.8);
    trace(c, [[150, HORIZ], [1770, HORIZ]], tr, { epaisseur: 1.4, alpha: 0.42, lueur: 0 });
    trace(c, [[150, SOLT], [1770, SOLT]], qu, { epaisseur: 1.2, alpha: 0.3, lueur: 0 });
    /* le sceau « Amen » : un trait de lui à chacune des sept demandes */
    const eng = lisse((t - T.engage) / 1.4);
    if (eng > 0) for (let i = 0; i < 7; i++) fil(c, [960, 790], centre(i), clamp(eng * 1.4 - i * 0.06), { epaisseur: 1.6, alpha: 0.55, lueur: 4, dy: -40 });
    /* la louange finale : une arche qui ferme la figure */
    const arche = lisse((t - T.louange) / 1.6);
    if (arche > 0) { const P = []; for (let i = 0; i <= 80; i++) { const q = Math.PI + i / 80 * Math.PI; P.push([960 + Math.cos(q) * 830, HORIZ + Math.sin(q) * 475]); } trace(c, P, arche, { epaisseur: 2.2, couleur: COUL.creme, alpha: 0.8, lueur: 10 }); }
    /* le sceau */
    const am = lisse((t - T.amen) / 0.9);
    if (am > 0) {
      c.save(); c.globalAlpha *= am; c.fillStyle = '#000'; c.beginPath(); c.arc(960, 860, 70, 0, Math.PI * 2); c.fill(); c.restore();
      trace(c, F.cercle(960, 860, 70), am, { epaisseur: 2.4, couleur: COUL.creme, lueur: 12 });
      trace(c, F.cercle(960, 860, 61), am, { epaisseur: 1, couleur: COUL.creme, alpha: 0.6, lueur: 0 });
      mot(c, 'Amen', 960, 874, { taille: 38, couleur: COUL.creme, alpha: am, lueur: 10 });
      const h = lisse((t - T.hebreu) / 0.6), o = lisse((t - T.oui) / 0.6);
      etiquette(c, 'HÉBREU', 630, 985, { taille: 36, alpha: h });
      texte(c, 'אָמֵן', 790, 988, { police: 'hebreu', taille: 48, couleur: COUL.creme, alpha: h });
      texte(c, 'amen', 940, 985, { police: 'literata', italique: true, taille: 42, alpha: h });
      texte(c, '« oui, c’est sûr »', 1180, 985, { police: 'inter', taille: 40, alpha: o });
    }
  }
  const DECOR_H = 1030; let DECOR = null;
  function decorMemo(c, T) {
    const m = c.getTransform(), k = Math.min(2, Math.max(1, Math.hypot(m.a, m.b)));
    if (DECOR && DECOR._k >= k - 0.01) return DECOR;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(F.W * k); cv.height = Math.ceil(DECOR_H * k); cv._k = k;
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0);
    decor(g, T.engage + 1.8, T, 0, 0);
    return (DECOR = cv);
  }

  /* une demande : son numéro, son nom, son sous-titre, son emblème (quoi : 'tout', 'numero' ou 'fixe') */
  function demande(c, i, t, T, vu, act, fait, quoi) {
    const x = DX[i], yN = DY(i) + 46, cr = act > 0.5 ? COUL.creme : COUL.blanc;
    if (quoi !== 'fixe') {
      const n = numero(c, i), ordre = clamp((t - T.ordre) / 0.16 - i) > 0 ? fenetre(t, T.ordre + i * 0.16, 1299.3, 0.3, 0.3) : 0;
      const tout = fenetre(t, T.tout, 1299.3, 0.5, 0.3);
      etiquette(c, String(i + 1), n[0], n[1], { taille: 36, espace: 0, couleur: (act > 0.5 || tout > 0.5) ? COUL.creme : COUL.blanc, alpha: vu });
      if (ordre > 0) lueur(c, n[0], n[1] - 12, 30, CREME_RGB, 0.45 * ordre);
    }
    if (quoi === 'numero') return;
    mot(c, DEM[i][0], x + 18, yN, { taille: 38, couleur: cr, alpha: vu, lueur: act * 8 });
    /* le sous-titre se lit pendant qu'on regarde la demande de près, puis se retire */
    if (act > 0) mot(c, DEM[i][1], x, yN + 36, { taille: 28, poids: 400, couleur: ATT, alpha: vu * act });
    embleme(c, i, t, T, act, fait);
  }
  /* l'image gardée d'une demande expliquée (son nom, son emblème), à une résolution qui
     reste nette quand la caméra s'en approche ; les flammes du buisson y sont arrêtées */
  const MW = 270, MH0 = 300, MH1 = 115, MEMO = [];
  function demandeMemo(c, i, T) {
    const m = c.getTransform(), k = Math.min(2.4, Math.max(1, Math.hypot(m.a, m.b) * 2));
    if (MEMO[i] && MEMO[i]._k >= k - 0.01) return MEMO[i];
    const cv = document.createElement('canvas'); cv.width = Math.ceil(MW * 2 * k); cv.height = Math.ceil((MH0 + MH1) * k); cv._k = k;
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, -(DX[i] - MW) * k, -(DY(i) - MH0) * k);
    demande(g, i, T.d[i][1] + 1.0, T, 1, 0, 1, 'fixe');
    return (MEMO[i] = cv);
  }
  /* la place du numéro de chaque demande, à gauche de son nom */
  const NUM = [];
  function numero(c, i) { return NUM[i] || (NUM[i] = [DX[i] + 18 - F.largeur(c, DEM[i][0], { police: 'inter', poids: 500, taille: 38 }) / 2 - 30, DY(i) + 46]); }
  /* le pain partagé : une demi-miche, la croûte en dôme, la mie à la cassure ; sg = -1 la moitié gauche */
  function demiPain(c, x, y, l, sg, a, coul) {
    const P = []; for (let i = 0; i <= 12; i++) { const q = sg < 0 ? Math.PI * (1 - i / 24) : Math.PI * (i / 24); P.push([x + Math.cos(q) * l / 2, y - Math.sin(q) * l * 0.36]); }
    const top = P[P.length - 1];
    P.push([top[0] - sg * l * 0.04, y - l * 0.22], [top[0] + sg * l * 0.02, y - l * 0.1], [top[0], y], [P[0][0], y], P[0]);
    trace(c, P, 1, { epaisseur: 1.6, alpha: a, lueur: 4, couleur: coul, remplir: '#000' });
  }
  function painEntier(c, x, y, l, a, coul) {
    const P = []; for (let i = 0; i <= 24; i++) { const q = Math.PI * i / 24; P.push([x + Math.cos(q) * l / 2, y - Math.sin(q) * l * 0.36]); } P.push([x - l / 2, y], [x + l / 2, y]);
    trace(c, P, 1, { epaisseur: 1.6, alpha: a, lueur: 4, couleur: coul, remplir: '#000' });
    trace(c, [[x - l * 0.12, y - l * 0.24], [x + l * 0.05, y - l * 0.3]], 1, { epaisseur: 1, alpha: a * 0.7, lueur: 0, couleur: coul });
  }
  function embleme(c, i, t, T, act, fait) {
    if (!fait) return;
    const [a] = T.d[i], x = DX[i], y = DY(i), p = lisse((t - a) / 1.0);
    if (i === 0) { /* le buisson de l'Horeb : là Dieu a révélé son nom (Exode 3) */
      C.buisson(c, x, y, 130, t, { prog: p, feu: lisse((t - T.saint) / 0.8) });
    } else if (i === 1) { /* le Règne : venu avec le Christ, attendu à son retour, qui grandit en nous comme la graine devient arbre */
      const g = t < T.venu ? mix(0, 0.3, lisse((t - a) / 1.5)) : t < T.enNous ? mix(0.3, 0.55, lisse((t - T.venu) / 1.5)) : mix(0.55, 1, lisse((t - T.enNous) / 1.6));
      const am = lisse((t - T.sauve) / 1.0) * act;
      if (am > 0) lueur(c, x + 40, y - 70, 130, CREME_RGB, 0.18 * am);        /* son amour qui sauve et gouverne le monde */
      const ch = lisse((t - T.venu) / 1.0);
      if (ch > 0) C.personne(c, x - 75, y, 150, 'debout', { ...JESUS_O, sens: 1, alpha: ch, jesus: 0.5 + 0.5 * act });
      const re = fenetre(t, T.retour - 0.2, T.enNous + 0.4, 0.8, 1.0) * act;   /* au retour du Christ : une lumière vient d'en haut */
      if (re > 0) { const yy = mix(y - 330, y - 160, lisse((t - T.retour) / 1.4)); lueur(c, x - 75, yy, 110, CREME_RGB, 0.45 * re); lueur(c, x - 75, yy, 34, '255,240,210', 0.6 * re); }
      arbre(c, x + 45, y, 150, g, { creme: t > T.enNous && act > 0.5 });
    } else if (i === 2) { /* Gethsémani : tourné vers le Père, les avant-bras sur le rocher ; puis la volonté acceptée */
      const u = lisse((t - T.accepte) / 1.4);
      rocher(c, x - 45, y + 2, 92, 60, p);
      const J = C.personne(c, x + 28, y, 165, C.pose(peurPose(), gethsemanePose(), u), { ...JESUS_O, sens: -1, prog: p, jesus: 0.4 + 0.6 * u });
      if (J && u > 0) fil(c, [SRC[0] + 24, SRC[1] + 6], J.main, u, { epaisseur: 1.6, alpha: 0.7 * u * act, lueur: 6, dy: -60 });
    } else if (i === 3) { /* le pain de ce jour, partagé ; puis le pain de l'eucharistie */
      const part = lisse((t - T.autres) / 1.0), eu = lisse((t - T.euch) / 1.0), gens = 1 - 0.4 * eu, coul = act > 0.5 && eu < 0.2 ? COUL.creme : COUL.blanc;
      const A = C.personne(c, x - 72, y, 140, 'mains', { habit: 'moderne', tetiere: 'cheveux', alpha: gens, prog: p });
      const B = part > 0 ? C.personne(c, x + 72, y, 134, 'mains', { habit: 'moderne', tetiere: 'longs', sens: -1, alpha: gens * part }) : null;
      const l = 30;                                                   /* une miche d'une trentaine de centimètres */
      if (A && eu < 1) {
        const hy = A.main[1] - 4, ax = A.main[0] + 10;
        if (part < 0.05 || !B) painEntier(c, ax, hy, l, p * (1 - eu), coul);
        else { const bx = B.main[0] - 10, m = (ax + bx) / 2, u = lisse(clamp((part - 0.2) / 0.8));
          demiPain(c, mix(m - 2, ax - 2, u), hy, l, -1, 1 - eu, coul); demiPain(c, mix(m + 2, bx + 2, u), mix(hy, B.main[1] - 4, u), l, 1, 1 - eu, coul); }
      }
      if (eu > 0) C.calice(c, x, y, 92, eu, { hostie: eu, lumiere: eu * (act > 0.5 ? 1 : 0.4) });
    } else if (i === 4) { /* le pardon : reçu de Dieu, puis donné à son tour : les mains se rejoignent */
      const re = lisse((t - T.recoit) / 1.0), don = lisse((t - T.aSonTour) / 0.9), don2 = lisse((t - T.aSonTour - 0.3) / 0.9);
      const B = C.personne(c, x + 55, y, 134, C.pose('debout', POSES5.tend, don2), { habit: 'moderne', tetiere: 'longs', sens: -1, prog: p, alpha: mix(0.7, 1, don) });
      const A = C.personne(c, x - 55, y, 140, C.pose('poitrine', POSES5.tend, don), { habit: 'moderne', tetiere: 'cheveux', prog: p });
      if (A && re > 0) { if (act > 0.01) fil(c, [SRC[0] - 26, SRC[1] + 4], A.coeur, re, { epaisseur: 1.8, alpha: 0.8 * act, dx: -400, dy: -250, lueur: 3 }); C.coeur(c, A.coeur[0], A.coeur[1], 9, 1, { allume: re }); }
      if (A && B && don > 0) { fil(c, A.coeur, B.coeur, don, { epaisseur: 1.8, alpha: 0.9, dy: -14 }); C.coeur(c, B.coeur[0], B.coeur[1], 9, 1, { allume: don }); }
    } else if (i === 5) { /* la tentation : un chemin de côté qui attire ; la prière aide à tenir */
      const te = lisse((t - T.tenir) / 1.0), om = p * (1 - te);
      trace(c, bezier([[x + 10, y], [x + 60, y], [x + 90, y - 10], [x + 130, y - 60]], 12), p, { epaisseur: 1.6, couleur: ATT, lueur: 0, pointille: [6, 6] });
      ombre(c, x + 140, y - 80, 58, t, om);
      const P = C.personne(c, x - 20, y, 140, C.pose(POSES5.plie, 'genoux', Math.max(0.3, te)), { habit: 'moderne', tetiere: 'cheveux', prog: p });
      if (P && te > 0) { C.coeur(c, P.coeur[0], P.coeur[1], 9, 1, { allume: te }); if (act > 0.01) fil(c, P.coeur, [SRC[0] + 26, SRC[1] + 4], te, { epaisseur: 1.6, alpha: 0.6 * act, dx: 450, dy: -200, lueur: 0 }); }
    } else if (i === 6) { /* le Mauvais, que le Christ a déjà vaincu : l'ombre recule devant la Croix */
      const v = lisse((t - T.vaincu) / 1.1);
      ombre(c, x + 20 + v * 90, y - 80 - v * 10, 70 - v * 25, t, p * (1 - v * 0.92));
      if (v > 0) { lueur(c, x - 10, y - 70, 90, CREME_RGB, 0.18 * v); C.croix(c, x - 20, y, 150, v, { epaisseur: 2, lueur: 10 }); }
    }
  }

  /* l'adresse vue de près : « Père » comme un enfant, avec les mots de Jésus ;
     « notre », avec tous ses frères ; « aux cieux », la grandeur et la proximité */
  function adresseVignettes(c, t, T, a) {
    const v1 = fenetre(t, T.pere - 0.1, T.notre - 0.2, 0.6, 0.5), jes = lisse((t - T.jesus) / 0.8);
    trace(c, [[220, 858], [1700, 858]], 1, { epaisseur: 1.4, alpha: 0.45 * a, lueur: 0 });
    if (v1 > 0) {
      C.personne(c, 820, 858, 172, 'orant', { habit: 'moderne', tetiere: 'cheveux', enfant: true, alpha: a * v1, prog: lisse((t - T.enfant + 0.3) / 0.9) });
      if (jes > 0) C.personne(c, 1120, 858, 300, 'genouxOrant', { ...JESUS_O, sens: -1, alpha: a * v1 * jes, prog: jes });
    }
    const v2 = fenetre(t, T.notre - 0.1, T.cieux, 0.6, 0.6);
    if (v2 > 0) {
      const R = [[330, 'genoux', 'longs', 1], [500, 'jointes', 'cheveux', 1], [660, 'orant', 'cheveux', 1], [800, 'genoux', 'cheveux', 1], [1120, 'genouxOrant', 'longs', -1], [1270, 'jointes', 'longs', -1], [1430, 'mains', 'cheveux', -1], [1590, 'genoux', 'cheveux', -1]];
      R.forEach(([x, p, te, sg], k) => C.personne(c, x, 858, 236 - (k % 3) * 8, p, { habit: 'moderne', tetiere: te, sens: sg, alpha: a * v2 * lisse((t - T.freres + 0.6 - Math.abs(k - 3.5) * 0.12) / 0.6) }));
    }
  }
  /* « tout proche du cœur humble » : dans la figure, au bout de l'horizon, un humble à genoux que le rayon atteint */
  F.scene({ id: 'np-humble', t0: 1189.5, t1: 1198.6, fondu: 0.6, dessine(c, s) {
    const t = s.t, T = tf(); if (t < T.cieux - 0.3) return;
    const cam = cameraA(t, [[0, 960, 180, 2.0], [T.cieux, 960, 440, 1], [T.troisP, 960, 330, 1.3]]);
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    const pr = lisse((t - T.proche) / 0.9);
    const P = C.personne(c, 230, HORIZ, 120, POSES5.humble, { habit: 'moderne', tetiere: 'cheveux', alpha: lisse((t - T.grand) / 0.8) });
    if (P && pr > 0) { fil(c, [SRC[0] - 22, SRC[1] + 6], P.coeur, pr, { epaisseur: 2, alpha: 0.85, dx: -250, dy: -170 }); C.coeur(c, P.coeur[0], P.coeur[1], 10, 1, { allume: pr }); }
    c.restore();
  } });

  /* 4 · L'Église le transmet : au baptême, à la messe, le matin et le soir */
  F.scene({ id: 'np-eglise', t0: 1299.4, t1: 1308.45, fonduEntree: 0.7, fonduFin: 0.45, dessine(c, s) {
    const t = s.t, tB = Q('ceux qui vont être baptisés', 1299), tM = Q('au cœur de la messe', 1299), tS = Q('prière du matin', 1299), tSoir = Q('du soir', 1306);
    C.pere(c, 960, 210, 80, { texte: 'Notre Père', prog: sortie(s.u / 1.0) });
    const V = [[480, tB, 'au baptême'], [960, tM, 'à la messe, avant la communion'], [1440, tS, 'le matin et le soir']];
    V.forEach(([x, t0, nom], k) => {
      const a = lisse((t - t0 + 0.3) / 0.8); if (a <= 0) return;
      const act = fenetre(t, t0 - 0.3, (V[k + 1] ? V[k + 1][1] : 1309) - 0.3, 0.4, 0.4) > 0.5;
      fil(c, [960, 240], [x, 420], a, { epaisseur: 1.4, alpha: 0.5, lueur: 0, couleur: act ? COUL.creme : COUL.blanc });
      if (k === 0) cuve(c, x, 650, 200, a, act ? 1 : 0.4);
      if (k === 1) C.calice(c, x, 650, 150, a, { hostie: a, lumiere: act ? 1 : 0.3 });
      if (k === 2) soleil(c, x, 650, 400, mix(0.1, 0.9, lisse((t - tSoir + 0.2) / 0.9)), { alpha: a, creme: act });
      mot(c, nom, x, 720, { taille: 30, couleur: act ? COUL.creme : COUL.blanc, alpha: a });
    });
  } });


  /* ════════════════════════════ LE COMBAT DE LA PRIÈRE ════════════════════════════ */

  /* une suite d'attitudes : [instant, pose, durée du passage] ; chaque passage part de la pose précédente */
  function suite(t, seq) {
    let k = 0; while (k + 1 < seq.length && t >= seq[k + 1][0]) k++;
    const e = seq[k]; if (k === 0) return typeof e[1] === 'string' ? C.POSES[e[1]] : e[1];
    return C.pose(seq[k - 1][1], e[1], (t - e[0]) / (e[2] || 0.8));
  }
  const tete = (p, d) => ({ ...(typeof p === 'string' ? C.POSES[p] : p), tete: d });

  /* 1 · « la prière est un combat » : l'écho de Jacob au gué du Yabboq (Genèse 32),
     deux silhouettes qui luttent dans la nuit et se dissolvent dans l'aurore */
  const ETOILES = (function () { const r = C.graine(1311), p = []; for (let i = 0; i < 60; i++) p.push([r() * 1920, r() * 560, 0.6 + r() * 1.4, r()]); return p; })();
  F.scene({ id: 'cb-jacob', t0: CB + 2.9, t1: 1315.6, fonduEntree: 0.7, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, aube = lisse((t - 1314.4) / 1.8);
    c.save(); c.fillStyle = '#fff'; for (const [x, y, r, k] of ETOILES) { c.globalAlpha = s.a * (0.25 + 0.4 * k) * (1 - aube); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } c.restore();
    if (aube > 0) lueur(c, 1760, 720, 700, '255,255,255', 0.14 * aube);
    trace(c, [[120, 720], [1800, 720]], 1, { epaisseur: 1.4, alpha: 0.5, lueur: 0 });
    const L = window.ECOLE && window.ECOLE.lutte, PJ = (L && L.jacob) || POSES5.lutteJ, PH = (L && L.homme) || POSES5.lutteH;
    /* comme chez la main 2 : l'homme à une demi-taille devant Jacob, un peu plus grand, et ils oscillent ensemble */
    const h = 330, jx = PX - 60 + Math.sin(t * 1.5) * 10, hx = jx + 0.5 * h;
    C.personne(c, hx, 720, h * 1.02, PH, { habit: 'robe', tetiere: 'nu', sens: -1, couleur: ATT, alpha: 1 - aube, lueur: 0 });
    C.personne(c, jx, 720, h, PJ, { habit: 'robe', tetiere: 'voile', barbe: true, alpha: 1 - 0.6 * aube });
  } });

  /* 2 · LA SCÈNE DU COMBAT : une même personne d'aujourd'hui, à genoux devant la
     source ; le fil qui va de son cœur à la source ; les trois armes sous elle ;
     à gauche, la colonne des difficultés qui s'enrichit. Chaque difficulté la
     change sur place, et elle demeure. */
  const PX = 780, PY = 700, PH5 = 340, SRC2 = [1330, 140];
  const ARMES = [['humilité', 560], ['confiance', 820], ['persévérance', 1090]];
  const DIFF = ['la distraction', 'la sécheresse', 'l’acédie', 'le manque de foi', 'ne pas être exaucé'];
  let TC = null;
  const tc = () => TC || (TC = {
    don: Q('un don de Dieu', CB), rep: Q('la réponse décidée', CB), faib: Q('notre propre faiblesse', CB), dem: Q('le démon, le Tentateur', CB), detour: Q('nous détourner de Dieu', CB),
    esp: Q('avec l’Esprit Saint', CB), armes: [Q('par l’humilité', CB), Q('la confiance et la persévérance', CB), Q('persévérance', 1332)],
    diff: Q('Les difficultés sont connues', CB),
    items: [Q('la distraction', 1336), Q('la sécheresse', 1358), Q('l’acédie', 1376), Q('Il arrive encore qu’on prie', 1382), Q('l’impression de ne pas être exaucé', 1396)],
    echappe: Q('l’esprit s’échappe', 1336), intention: Q('l’intention du départ demeure', 1340), revenir: Q('revenir doucement vers Dieu', 1347), chaque: Q('chaque fois qu’on s’en aperçoit', 1347),
    gout: Q('la prière n’a plus de goût', 1352), rien: Q('On ne ressent plus rien', 1352), aimer: Q('aimer Dieu pour lui-même', 1360),
    relache: Q('l’âme se relâche', 1366), veiller: Q('veiller sur son cœur', 1366), decour: Q('le découragement donne', 1366), tomber: Q('tout laisser tomber', 1366),
    humil: Q('L’humilité la guérit', 1378), confi: Q('ramenant à la confiance', 1378), fidel: Q('à la fidélité', 1378),
    attendre: Q('sans plus rien attendre', 1383), reprendre: Q('On peut alors reprendre', 1386), foi: FD('de mon manque de foi', 1390),
    repond: Q('Dieu répond toujours', 1399), desir: Q('fait grandir notre désir', 1403), uni: Q('uni à Jésus', 1408), esprit2: Q('l’Esprit Saint lui-même', 1408),
    gagne: Q('Ce combat se gagne', 1414),
  });
  F.scene({ id: 'cb-scene', t0: 1316.15, t1: 1416.9, fonduEntree: 0.9, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, T = tc();
    const inset = fenetre(t, T.reprendre, T.foi + 0.2, 0.7, 0.7);
    if (inset > 0.999) return;
    c.save(); c.globalAlpha *= 1 - inset;
    /* l'attitude, au fil des difficultés */
    const pose = suite(t, [
      [0, 'debout'], [T.rep, 'genoux', 0.9], [T.faib, POSES5.plie, 0.8], [T.faib + 1.4, 'genoux', 0.8], [T.detour, tete('genoux', 0.75), 0.7], [T.esp, 'genoux', 0.8],
      [T.echappe, tete('genoux', -0.35), 0.9], [T.revenir, tete('genoux', -0.1), 1.3], [T.chaque, tete('genoux', -0.35), 0.5], [T.chaque + 0.8, tete('genoux', -0.1), 0.7],
      [T.gout, 'genoux', 0.8], [T.aimer, tete('genoux', -0.15), 1.0],
      [T.relache, POSES5.plie, 1.3], [T.decour - 0.2, POSES5.talons, 1.0], [T.decour + 1.0, POSES5.affaisse, 1.3],
      [T.humil + 0.1, POSES5.talons, 1.0], [T.humil + 1.1, POSES5.humble, 0.8], [T.confi + 0.4, 'genoux', 0.9],
      [T.attendre, POSES5.bas, 1.0], [T.foi + 0.25, 'genouxOrant', 0.01], [T.gagne, 'genoux', 1.0],
    ]);
    /* la source, et le sol */
    C.source(c, SRC2[0], SRC2[1], 28, t, { rayons: 0.7 });
    trace(c, [[300, PY], [1500, PY]], 1, { epaisseur: 1.4, alpha: 0.45, lueur: 0 });
    /* la sécheresse : la terre se fend sous elle, jusqu'à ce que l'humilité la relève */
    const sec = lisse((t - T.rien) / 1.6) * (1 - lisse((t - T.humil - 0.5) / 2));
    if (sec > 0) for (const p of FISSURES) trace(c, p.map(([u, v]) => [PX + 20 + u * 230, PY + v * 260]), sec, { epaisseur: 1.3, alpha: 0.55, lueur: 0 });
    /* Jésus, avec qui l'on prie : il se tient à genoux, un peu en arrière */
    const jes = fenetre(t, T.uni, T.gagne + 0.6, 0.9, 0.9);
    if (jes > 0) C.personne(c, PX - 175, PY, PH5, 'genouxOrant', { ...JESUS_O, alpha: jes });
    /* la distraction : la personne se détourne de la source, la tête levée vers ce qui l'attire ; puis elle revient */
    const dis = Math.max(fenetre(t, T.echappe, T.revenir, 0.6, 0.9), fenetre(t, T.chaque, T.chaque + 0.8, 0.4, 0.6));
    const tour = dis > 0 && dis < 1 ? 1 - 0.85 * (1 - Math.abs(2 * dis - 1)) : 1;
    const P = C.personne(c, PX, PY, PH5, pose, { habit: 'moderne', tetiere: 'cheveux', sens: dis > 0.5 ? -1 : 1, alpha: tour });
    const co = P.coeur;
    /* le fil du cœur à la source : don de Dieu (il descend), réponse de l'homme (elle monte) */
    const desc = lisse((t - T.don) / 1.1), mont = lisse((t - T.rep) / 1.1);
    let fa = 0.9, fc = COUL.creme, fdx = -60, fdy = -40, fp = null;
    if (t >= T.detour && t < T.esp + 1.5) { const b = fenetre(t, T.detour, T.esp, 0.8, 1.4); fdx = mix(-60, -520, b); fdy = mix(-40, 160, b); fa = mix(0.9, 0.45, b); }
    if (t >= T.echappe && t < T.revenir + 1) fa = mix(0.9, 0.4, fenetre(t, T.echappe, T.revenir, 1, 1));
    const pulse = fenetre(t, T.intention, T.revenir, 0.4, 0.8);
    if (t >= T.rien && t < T.aimer) fc = COUL.blanc;
    if (t >= T.relache) fa = mix(0.9, 0.12, fenetre(t, T.relache, T.humil + 0.6, 4, 2.4));
    if (t >= T.attendre && t < T.foi + 0.25) { fa = 0.3; fp = [4, 8]; }
    let repo = 1;
    if (t >= T.foi + 0.25 && t < T.gagne) { /* prier sans être exaucé : le fil monte, la réponse vient à son heure et à sa manière */
      repo = lisse((t - T.repond) / 2.8); fc = COUL.blanc; fa = 0.55;
    }
    if (desc > 0 && t < T.rep + 1.1) fil(c, SRC2, co, desc, { dx: 60, dy: -40, alpha: 0.9 });
    if (mont > 0 && t < T.rep + 1.1) fil(c, co, SRC2, mont, { dx: fdx, dy: fdy, couleur: COUL.blanc, alpha: 0.8 });
    if (t >= T.rep + 1.1) {
      fil(c, co, SRC2, 1, { dx: fdx, dy: fdy, couleur: fc, alpha: fa + 0.1 * pulse, epaisseur: 2.2 + 2 * pulse, lueur: 8 + 14 * pulse, pointille: fp });
      if (t >= T.foi + 0.25 && t < T.gagne + 0.6 && repo > 0) fil(c, SRC2, co, repo, { dx: 320, dy: 120, alpha: 0.9 });
    }
    /* le cœur : allumé, éteint dans la sécheresse, délaissé dans l'acédie, puis élargi par le désir, et l'Esprit y vient */
    let al = lisse((t - T.rep - 0.6) / 1.0);
    al *= 1 - lisse((t - T.gout) / 1.6) * (1 - lisse((t - T.foi - 0.25) / 0.6) * 0.5);
    const grand = lisse((t - T.desir) / 3.0), esp2 = lisse((t - T.esprit2 + 0.3) / 1.4);
    al = Math.max(al, esp2);
    const neglige = t >= T.veiller && t < T.humil + 1 ? fenetre(t, T.veiller, T.humil, 1.2, 1.2) : 0;
    C.coeur(c, co[0], co[1], 15 + 12 * grand, 1, { allume: al, battement: esp2 > 0, t, alpha: 1 - 0.6 * neglige });
    /* l'Esprit Saint : avec qui l'on mène le combat ; puis le don le plus grand */
    const e1 = fenetre(t, T.esp, T.armes[2] + 1.2, 0.6, 0.9);
    if (e1 > 0) C.esprit(c, co[0], co[1] - 6, 44, t, { force: e1 });
    if (esp2 > 0) { const u = clamp((t - T.esprit2 + 0.6) / 1.5), ex = mix(SRC2[0], co[0], doux(u)), ey = mix(SRC2[1], co[1] - 6, doux(u)); C.esprit(c, ex, ey, 44, t, { force: 1 }); }
    /* le Tentateur : une ombre qui vient de côté et voudrait détourner ; elle recule */
    const om = fenetre(t, T.dem, T.esp + 0.4, 1.0, 1.4), omx = t < T.esp ? mix(260, 470, lisse((t - T.dem) / 2)) : mix(470, 260, lisse((t - T.esp) / 1.6));
    if (om > 0) ombre(c, omx, 470, 80, t, om);
    /* les pensées qui s'échappent, et le regard qui les suit ; puis il revient */
    const tgt = [[600, 230], [720, 130], [540, 360], [900, 120]];
    const part = fenetre(t, T.echappe, T.revenir, 0.3, 1.0);
    if (part > 0) tgt.forEach(([gx, gy], k) => {
      const u = sortie((t - T.echappe - k * 0.7) / 2.2); if (u <= 0) return;
      const x = mix(P.tete[0], gx, u), y = mix(P.tete[1], gy, u) - Math.sin(u * Math.PI) * 40;
      pensee(c, k, x, y, 46, part * lisse(u * 3));
      if (k === Math.min(3, Math.floor((t - T.echappe) / 0.7))) trace(c, [P.tete, [x, y]], 1, { epaisseur: 1.2, couleur: ATT, alpha: part * 0.8, lueur: 0, pointille: [5, 7] });
    });
    const re = fenetre(t, T.chaque, T.chaque + 0.9, 0.3, 0.6);
    if (re > 0) { const u = sortie((t - T.chaque) / 1.0); pensee(c, 0, mix(P.tete[0], 640, u), mix(P.tete[1], 250, u), 46, re); }
    /* les trois armes */
    ARMES.forEach(([m, x], k) => {
      const a = lisse((t - T.armes[k] + 0.1) / 0.5); if (a <= 0) return;
      const act = Math.max(fenetre(t, T.armes[k] - 0.1, T.armes[k] + 1.1, 0.3, 0.6), k === 0 ? fenetre(t, T.humil, T.confi, 0.4, 0.6) : 0, k === 1 ? fenetre(t, T.confi, T.fidel + 0.6, 0.4, 0.6) : 0, k === 2 ? fenetre(t, T.gagne, 1417, 0.4, 0.3) : 0);
      mot(c, m, x, 800, { taille: 36, couleur: act > 0.5 ? COUL.creme : COUL.blanc, alpha: a * (0.75 + 0.25 * act), lueur: act * 10 });
    });
    /* la colonne des difficultés */
    etiquette(c, 'LES DIFFICULTÉS', 110, 200, { align: 'left', alpha: lisse((t - T.diff) / 0.6) });
    DIFF.forEach((m, k) => {
      const a = lisse((t - T.items[k]) / 0.6); if (a <= 0) return;
      const fin = [T.gout, T.relache, T.attendre, T.foi + 0.25, T.gagne][k];   /* un nom s'éteint quand l'image passe à la difficulté suivante */
      const act = t < fin;
      mot(c, m, 110, 270 + k * 66, { align: 'left', taille: 40, couleur: act ? COUL.creme : ATT, alpha: a, lueur: act ? 8 : 0 });
    });
    c.restore();
  } });

  /* le cri du père : Marc 9:24, devant Jésus ; son fils, couché à terre */
  const citMarc = { texte: '« Je crois ! Viens au secours de mon manque de foi ! »', debut: 'Je crois Viens au secours', apres: 1390, taille: 52, largeur: 1500, source: 'Marc 9:24', y: 165 };
  F.scene({ id: 'cb-marc', t0: 1387.0, t1: 1396.1, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    trace(c, [[300, 780], [1620, 780]], 1, { epaisseur: 1.4, alpha: 0.45, lueur: 0 });
    C.personne(c, 1200, 780, 360, 'debout', { ...JESUS_O, sens: -1, prog: sortie(s.u / 1.2) });
    C.personne(c, 560, 780, 150, 'couche', { habit: 'robe', tetiere: 'cheveux', enfant: true, prog: sortie((s.u - 0.3) / 1.2) });
    C.personne(c, 900, 780, 350, C.pose('mains', 'genouxOrant', lisse((t - Q('Je crois', 1390)) / 1.0)), { habit: 'robe', tetiere: 'voile', barbe: true, prog: sortie((s.u - 0.2) / 1.2) });
    if (t > 1390.5) citer(c, t, citMarc);
  } });

  /* 3 · « Priez sans relâche » : saint Paul aux chrétiens de Thessalonique */
  const citThess = { texte: '« Priez sans relâche. »', debut: 'Priez sans relâche', apres: 1420, taille: 72, largeur: 1400, source: '1 Thessaloniciens 5:17', y: 500 };
  F.scene({ id: 'cb-paul', t0: 1417.3, t1: 1424.4, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    mot(c, 'Saint Paul', 960, 250, { taille: 44, alpha: lisse((t - Q('Saint Paul écrit', 1416)) / 0.6) });
    etiquette(c, 'THESSALONIQUE · MACÉDOINE', 960, 305, { alpha: lisse((t - Q('Thessalonique', 1418)) / 0.6) });
    if (t > Q('Thessalonique', 1418)) citer(c, t, citThess);
  } });

  /* 4 · le désir de Dieu, nourri de moments fixes et de courtes prières, habite toute la vie */
  F.scene({ id: 'cb-journee', t0: 1424.3, t1: 1430.6, fondu: 0.6, dessine(c, s) {
    const t = s.t, tF = Q('moments fixes', 1423), tC = Q('courtes prières', 1423), tV = Q('habiter toute la vie', 1423);
    const x0 = 300, x1 = 1620, Y = 560;
    C.coeur(c, x0 - 60, Y, 26, 1, { allume: 1, battement: true, t });
    trace(c, [[x0, Y], [x1, Y]], sortie(s.u / 1.2), { epaisseur: 1.6, alpha: 0.6, lueur: 0 });
    /* le soleil traverse la journée */
    const u = clamp((t - 1424.5) / 4.6), q = Math.PI * (1 - u), sx = (x0 + x1) / 2 + Math.cos(q) * (x1 - x0) / 2, sy = Y - Math.sin(q) * 330;
    const arc = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * (1 - i / 60); arc.push([(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2, Y - Math.sin(a) * 330]); }
    trace(c, arc, 1, { epaisseur: 1, alpha: 0.2, lueur: 0, pointille: [3, 9] });
    lueur(c, sx, sy, 60, '255,255,255', 0.25); trace(c, F.cercle(sx, sy, 18), 1, { epaisseur: 2, lueur: 8, remplir: '#000' });
    /* les moments fixes : matin, midi, soir */
    [[x0 + 120, 'MATIN'], [(x0 + x1) / 2, 'MIDI'], [x1 - 120, 'SOIR']].forEach(([x, n], k) => {
      const a = lisse((t - tF - k * 0.25) / 0.5); if (a <= 0) return;
      lueur(c, x, Y, 30, CREME_RGB, 0.5 * a); c.save(); c.globalAlpha *= a; c.fillStyle = COUL.creme; c.beginPath(); c.arc(x, Y, 9, 0, Math.PI * 2); c.fill(); c.restore();
      etiquette(c, n, x, Y + 50, { taille: 22, alpha: a });
    });
    /* les courtes prières, au fil du jour */
    const R = C.graine(1426); for (let k = 0; k < 11; k++) { const x = x0 + 60 + R() * (x1 - x0 - 120), a = lisse((t - tC - k * 0.08) / 0.4); if (a > 0) { lueur(c, x, Y, 14, CREME_RGB, 0.6 * a); c.save(); c.globalAlpha *= a; c.fillStyle = COUL.creme; c.beginPath(); c.arc(x, Y, 3.5, 0, Math.PI * 2); c.fill(); c.restore(); } }
    /* toute la vie : la ligne s'allume d'un bout à l'autre, et les jours se suivent */
    const v = lisse((t - tV) / 1.0);
    if (v > 0) { trace(c, [[x0, Y], [x1, Y]], v, { epaisseur: 3, couleur: COUL.creme, lueur: 12 }); for (let k = 1; k <= 5; k++) trace(c, [[x0, Y + k * 45], [x1, Y + k * 45]], clamp(v * 1.6 - k * 0.12), { epaisseur: 1.6, couleur: COUL.creme, alpha: 0.75 - k * 0.12, lueur: 4 }); }
  } });

  /* 5 · on prie comme on vit ; l'amour du prochain ; 1 Jean 4:20 ; toute la vie devient prière.
     Une seule personne d'aujourd'hui, la même que dans le combat : elle prie à genoux, se lève
     et marche, s'agenouille de nouveau ; puis elle va vers un frère assis à terre, se penche, lui
     prend la main et le relève ; enfin tous deux marchent sur le chemin qui s'éclaire. */
  const citJean = { texte: '« celui qui n’aime pas son frère, qu’il voit, ne peut aimer Dieu, qu’il ne voit pas. »', debut: 'celui qui n’aime pas son frère', apres: 1441, taille: 46, largeur: 1150, source: '1 Jean 4:20', y: 175 };
  /* une valeur par étapes : [[instant, valeur], …], passages adoucis de `d` s */
  const etapes = (t, L, d) => { let k = 0; while (k + 1 < L.length && t >= L[k + 1][0]) k++; if (k === 0 && t < L[0][0]) return L[0][1]; const e = L[k], n = L[k + 1]; if (!n) return e[1]; return mix(e[1], n[1], lisse((t - e[0]) / Math.min(d || 1e9, n[0] - e[0]))); };
  F.scene({ id: 'cb-vie', t0: 1430.3, t1: 1450.3, fonduEntree: 0.6, fonduFin: 0.55, dessine(c, s) {
    const t = s.t, Y = 770, h = 330;
    const tP = Q('On prie comme on vit', 1430), tV = Q('comme on vit', 1431), tR = Q('comme on prie', 1433), tA = Q('La prière vraie transforme', 1434), tAm = Q('l’amour du prochain', 1434);
    const tJ = Q('Saint Jean l’écrit', 1440), tD = Q('ne peut aimer Dieu', 1440), tB = Q('Au bout du chemin', 1446);
    const BX = 1560, WX = BX - 253;                         /* le frère, et l'endroit où l'on s'arrête pour lui prendre la main */
    const chemin = lisse((t - tB) / 2.2);
    trace(c, [[140, Y], [1780, Y]], 1, { epaisseur: 1.4, alpha: 0.45, lueur: 0 });
    if (chemin > 0) trace(c, [[140, Y], [1780, Y]], chemin, { epaisseur: 3, couleur: COUL.creme, lueur: 14 });
    /* où elle est, et si elle marche */
    const x = etapes(t, [[0, 620], [tV + 0.5, 620], [tR - 0.1, 800], [tA + 0.6, 800], [tAm - 0.1, WX], [tB + 0.2, WX], [1451, WX + 260]]);
    const marche = (t > tV + 0.5 && t < tR - 0.1) || (t > tA + 0.6 && t < tAm - 0.1) || t > tB + 0.2;
    const rel = lisse((t - tAm - 1.2) / 1.6);                     /* on relève le frère */
    let pw;
    if (marche) pw = 'marche';
    else if (t < tV + 0.5) pw = C.pose('genoux', 'debout', lisse((t - tV) / 0.5));
    else if (t < tA) pw = C.pose('debout', 'genoux', lisse((t - tR + 0.1) / 0.6));
    else if (t < tA + 0.6) pw = C.pose('genoux', 'debout', lisse((t - tA) / 0.6));
    else pw = C.pose(C.pose('debout', POSES5.penche, lisse((t - tAm + 0.1) / 0.8)), POSES5.tend, rel);
    const W = C.personne(c, x, Y, h, pw, { habit: 'moderne', tetiere: 'cheveux', marche: marche ? C.pas(x - 620, h) : undefined });
    C.coeur(c, W.coeur[0], W.coeur[1], 14, 1, { allume: Math.max(0.8, chemin), battement: true, t });
    /* le frère, assis à terre ; il tend la main, on le relève ; puis il marche aussi */
    const fb = lisse((t - tA - 0.4) / 0.8);
    if (fb > 0) {
      const marcheB = t > tB + 0.2, tourne = fenetre(t, tB - 0.2, tB + 0.2, 0.2, 0.2);
      const pb = marcheB ? 'marche' : C.pose(C.pose(POSES5.affaisse, POSES5.tendAssis, lisse((t - tAm) / 0.7)), POSES5.tend, rel);
      const bx = etapes(t, [[0, BX], [tB + 0.2, BX], [1451, BX + 220]]);
      const B = C.personne(c, bx, Y, 320, pb, { habit: 'moderne', tetiere: 'longs', sens: t > tB ? 1 : -1, alpha: fb * (1 - 0.85 * tourne), marche: marcheB ? C.pas(bx - BX, 320) : undefined });
      const am = lisse((t - tAm) / 1.0);
      if (B && am > 0) { if (!marcheB) fil(c, W.coeur, B.coeur, am, { dy: -40 }); C.coeur(c, B.coeur[0], B.coeur[1], 14, 1, { allume: am }); }
    }
    /* Dieu, qu'on ne voit pas : la lumière, au-dessus */
    const d = lisse((t - tD) / 1.0); if (d > 0) C.source(c, 1000, 360, 22, t, { force: d * 0.9, rayons: 0.6 * d });
    if (t > tJ - 0.4) { citJean.alpha = lisse((t - tJ + 0.4) / 0.6) * (1 - lisse((t - tB) / 0.8)); citer(c, t, citJean); }
  } });

  /* ════════════════════════════ SYNTHÈSE ════════════════════════════ */

  /* 1 · le chemin des sept étapes, dans l'état où l'introduction l'a laissé (toutes
     les stations et leurs noms, la première en crème) ; chaque station se rallume
     quand la voix la reprend et reçoit son emblème, posé du côté opposé à son nom */
  let TS = null;
  const ts = () => TS || (TS = {
    w: [
      [Q('La prière est une rencontre', SY), Q('Cette relation, Dieu', SY)],
      [Q('Cette relation, Dieu', SY), Q('Elle s’accomplit en Jésus', SY)],
      [Q('Elle s’accomplit en Jésus', SY), Q('Elle prend cinq formes', SY)],
      [Q('Elle prend cinq formes', SY), Q('Elle passe par les mots', SY)],
      [Q('Elle passe par les mots', SY), Q('Jésus lui a donné', SY)],
      [Q('Jésus lui a donné', SY), Q('Enfin, elle demande un combat', SY)],
      [Q('Enfin, elle demande un combat', SY), FD('la persévérance l’emporte', SY) + 0.6],
    ],
    esprit: Q('avec l’Esprit Saint qui nous fait dire', SY), pere: Q('« Père »', 1461), moise: Q('Moïse qui parle', SY), psaumes: Q('jusqu’aux Psaumes', SY),
    nuit: Q('la nuit, à Gethsémani', SY), messe: Q('toutes réunies à la messe', SY), silence: Q('et le silence', SY), np: Q('le Notre Père', 1489), pers: Q('la persévérance l’emporte', SY),
  });
  F.scene({ id: 'sy-chemin', t0: SY + 2.85, t1: 1495.5, fonduEntree: 0.8, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, T = ts(), st = C.cheminPoints();
    const act = T.w.map(([a, b], i) => i === 0 ? (t < b ? 1 : 1 - lisse((t - b) / 0.6)) : fenetre(t, a - 0.1, b, 0.5, 0.6));
    C.chemin(c, { allume: act });
    T.w.forEach(([a, b], i) => {
      if (t < a) return;
      /* une station reprise ne change plus : son emblème se pose d'une image gardée (légèreté) */
      if (t > b + 0.8) { const [x, y] = st[i]; c.drawImage(syMemo(c, i, T, st), x - SMW, y - SMH, SMW * 2, SMH * 2);
        if (i === 0) C.esprit(c, x, y + 98, 26, t, { force: 0.35 }); }
      else syEmbleme(c, i, t, T, st, act[i]);
    });
  } });
  function syEmbleme(c, i, t, T, st, k) {
    const a = T.w[i][0], p = lisse((t - a) / 1.0);
    const [x, y] = st[i], bas = i % 2 === 0, yb = bas ? y + 205 : y - 46;      /* le sol de l'emblème, du côté opposé au nom */
    if (i === 0) { C.coeur(c, x, y + 100, 34, p, { allume: Math.max(0.35, k), battement: k > 0.5, t });
      const e = lisse((t - T.esprit) / 0.8) * (0.35 + 0.65 * k); if (e > 0 && k > 0) C.esprit(c, x, y + 98, 26, t, { force: e });
      const pe = lisse((t - T.pere) / 0.6); if (pe > 0) C.pere(c, x, y + 190, 40, { prog: pe }); }
    if (i === 1) C.buisson(c, x, yb, 118, t, { prog: p, feu: lisse((t - T.moise) / 0.8) * (0.45 + 0.55 * k) });
    if (i === 2) C.personne(c, x, yb, 160, 'genouxOrant', { ...JESUS_O, prog: p, jesus: 0.4 + 0.6 * k });
    if (i === 3) C.calice(c, x, yb, 110, p, { hostie: p, lumiere: lisse((t - T.messe) / 0.6) * (0.3 + 0.7 * k) });
    if (i === 4) { const P = C.personne(c, x, yb, 160, oraisonPose(), { habit: 'moderne', tetiere: 'longs', prog: p }); if (P) C.coeur(c, P.coeur[0], P.coeur[1], 9, 1, { allume: 0.3 + 0.7 * k * lisse((t - T.silence) / 0.6) }); }
    if (i === 5) { /* Jésus donne sa prière à un disciple */
      trace(c, [[x - 90, yb], [x + 90, yb]], p, { epaisseur: 1.2, alpha: 0.5, lueur: 0 });
      C.personne(c, x - 38, yb, 125, POSES5.enseigne, { ...JESUS_O, prog: p, jesus: 0.4 + 0.6 * k });
      C.personne(c, x + 42, yb, 118, 'mains', { habit: 'robe', tetiere: 'cheveux', barbe: true, sens: -1, prog: p }); }
    if (i === 6) { /* la persévérance : quelqu'un qui marche et continue, sur un chemin qui s'éclaire */
      const ec = lisse((t - T.pers) / 1.0);
      trace(c, [[x - 110, yb], [x + 110, yb]], 1, { epaisseur: 1.2, alpha: 0.5 * p, lueur: 0 });
      if (ec > 0) trace(c, [[x - 110, yb], [x + 110, yb]], ec, { epaisseur: 2.4, couleur: COUL.creme, lueur: 10 });
      const P = C.personne(c, x - 10, yb, 160, 'marche', { habit: 'moderne', tetiere: 'cheveux', marche: 0.55, prog: p }); if (P) C.coeur(c, P.coeur[0], P.coeur[1], 9, 1, { allume: ec }); }
  }
  const SMW = 170, SMH = 290, SYM = [];
  function syMemo(c, i, T, st) {
    const m = c.getTransform(), k = Math.min(2, Math.max(1, Math.hypot(m.a, m.b)));
    if (SYM[i] && SYM[i]._k >= k - 0.01) return SYM[i];
    const [x, y] = st[i], cv = document.createElement('canvas'); cv.width = Math.ceil(SMW * 2 * k); cv.height = Math.ceil(SMH * 2 * k); cv._k = k;
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, -(x - SMW) * k, -(y - SMH) * k);
    syEmbleme(g, i, T.w[i][1] + 0.8, T, st, 0);
    return (SYM[i] = cv);
  }

  /* 2 · « Seigneur, apprends-nous à prier » (Luc 11:1), posé comme dans l'introduction (main 1) :
     Jésus à genoux sur la hauteur, devant la lumière du Père, et le disciple qui lui demande ;
     Jésus répond en lui apprenant à dire « Père » : le disciple s'agenouille à son tour.
     Puis, avec confiance, avec tous ses frères, le mot habite toute la vie ; « Père », seul, demeure. */
  const citLuc = { ...C.LUC111, apres: 1495 };
  const GY5 = 790, SOL_LUC5 = bezier([[80, GY5], [600, GY5], [900, GY5 - 6], [1060, GY5 - 40], [1180, GY5 - 70], [1400, GY5 - 82], [1840, GY5 - 84]], 30);
  function solLuc5(x) { for (let i = 1; i < SOL_LUC5.length; i++) if (SOL_LUC5[i][0] >= x) { const a = SOL_LUC5[i - 1], b = SOL_LUC5[i]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return SOL_LUC5[SOL_LUC5.length - 1][1]; }
  F.scene({ id: 'sy-luc', t0: 1496.0, t1: 1504.6, fonduEntree: 0.6, fonduFin: 0.9, dessine(c, s) {
    const t = s.t, tR = Q('Jésus a répondu', 1499), tP = Q('dire « Père »', 1499);
    trace(c, SOL_LUC5, 1, { epaisseur: 2, alpha: 0.55, lueur: 6 });
    C.source(c, 1640, 300, 36, t, { force: 1, rayons: 0.8 });
    C.personne(c, 1180, solLuc5(1180), 300, 'genouxOrant', { tetiere: 'longs', barbe: true, jesus: true });
    const k = lisse((t - tR - 0.6) / 1.4);       /* le disciple apprend : il s'agenouille et lève les mains vers le Père */
    C.personne(c, 760, solLuc5(760), 300, C.pose('mains', 'genouxOrant', k), { tetiere: 'cheveux', barbe: true });
    citLuc.alpha = 1; F.citation(c, t, citLuc);
  } });
  const FRERES = [
    [250, 'jointes', { habit: 'robe', tetiere: 'voile', barbe: true }, 1],            /* Abraham */
    [420, 'orant', { habit: 'robe', tetiere: 'voile', barbe: true }, 1],              /* Moïse */
    [590, 'jointes', { habit: 'robe', tetiere: 'voile' }, 1],                         /* Marie */
    [760, 'genoux', { habit: 'moderne', tetiere: 'longs' }, 1],
    [1160, 'genoux', { habit: 'moderne', tetiere: 'cheveux' }, -1],
    [1330, 'jointes', { habit: 'moderne', tetiere: 'cheveux', enfant: true, h: 150 }, -1],
    [1500, 'mains', { habit: 'moderne', tetiere: 'longs' }, -1],
    [1670, 'genouxOrant', { habit: 'robe', tetiere: 'cheveux', barbe: true }, -1],    /* un disciple */
  ];
  const G5 = 840;
  /* la rangée des priants, dans un état donné (u : leur venue, hab(·) : le mot qui habite leur cœur) */
  function rangee(c, t, venue, hab, fin) {
    trace(c, [[150, G5], [1770, G5]], 1, { epaisseur: 1.4, alpha: 0.45 * Math.max(venue(960), 0), lueur: 0 });
    const moi = venue(960) * fin;
    if (moi > 0) { const P = C.personne(c, 960, G5, 270, 'genouxOrant', { habit: 'moderne', tetiere: 'cheveux', alpha: moi }); if (P) C.coeur(c, P.coeur[0], P.coeur[1], 12, 1, { allume: Math.max(0.6, hab(0)), alpha: moi }); }
    FRERES.forEach(([x, p, o, sg]) => {
      const a = venue(x) * fin; if (a <= 0) return;
      const P = C.personne(c, x, G5, o.h || 250, p, { ...o, sens: sg, alpha: a });
      if (P) C.coeur(c, P.coeur[0], P.coeur[1], 10, 1, { allume: hab(0.25 + Math.abs(x - 960) / 900), alpha: a });
    });
  }
  /* une fois tous les cœurs allumés, la rangée se pose d'une image gardée (légèreté) */
  let RANG = null;
  F.scene({ id: 'sy-pere', t0: 1501.8, t1: 1514.9, fonduEntree: 0.5, fonduFin: 0.01, dessine(c, s) {
    const t = s.t, tP = Q('dire « Père »', 1499), tC = Q('avec confiance', 1503), tF = Q('avec tous ses frères', 1503), tH = Q('le laisser habiter', 1503);
    const fin = 1 - lisse((t - 1511.9) / 1.2);            /* la voix se tait : les priants s'éteignent */
    const seul = 1 - lisse((t - 1513.8) / 1.1);           /* puis « Père » s'éteint à son tour, avant le titre de fin */
    const pe = lisse((t - tP + 0.3) / 0.8);
    if (pe > 0) C.pere(c, 960, 470, 120, { prog: pe, alpha: seul });
    const venue = x => x === 960 ? lisse((t - tC + 0.4) / 0.8) : lisse((t - tF - Math.abs(x - 960) / 1700) / 0.7);
    const fixe = tH + 1.8;
    if (t < fixe) rangee(c, t, venue, u => lisse((t - tH - u) / 0.6), fin);
    else if (fin > 0) {
      const m = c.getTransform(), k = Math.min(2, Math.max(1, Math.hypot(m.a, m.b)));
      if (!RANG || RANG._k < k - 0.01) { RANG = document.createElement('canvas'); RANG.width = Math.ceil(F.W * k); RANG.height = Math.ceil(420 * k); RANG._k = k;
        const g = RANG.getContext('2d'); g.setTransform(k, 0, 0, k, 0, -480 * k); rangee(g, fixe, () => 1, () => 1, 1); }
      c.save(); c.globalAlpha *= fin; c.drawImage(RANG, 0, 480, F.W, 420); c.restore();
    }
    /* le mot descend dans les cœurs : une lumière douce qui habite tout le rang */
    const h = lisse((t - tH) / 0.6) * fin; if (h > 0) lueur(c, 960, 720, 520, CREME_RGB, 0.08 * h);
  } });
})();
