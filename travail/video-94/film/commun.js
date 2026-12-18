/* ════════════════════════════════════════════════════════════════════
   LE DESSIN COMMUN · tout ce qui reparaît d'une partie à l'autre
   (vidéo 94, La prière)
   ════════════════════════════════════════════════════════════════════
   Chaque forme qui revient au fil du film naît d'ici, avec ses vues et
   ses états, pour que le spectateur la reconnaisse d'un coup d'œil.
   Les scènes la reprennent et la cadrent ; une forme qui doit changer
   change ici, et partout à la fois.

   C.source      Dieu, montré seulement par la lumière : un foyer qui rayonne
   C.personne    une personne de profil, dans toutes les attitudes de la prière
                 (C.POSES, C.pose pour passer de l'une à l'autre)
   C.coeur       le cœur, fond de la personne, lieu de la rencontre
   C.puits       le puits de Samarie, et l'eau vive
   C.eau         un filet d'eau vive qui coule le long d'un chemin
   C.calice      le calice et l'hostie : la messe, l'eucharistie
   C.buisson     le buisson de l'Horeb, qui brûle sans se consumer
   C.croix       la Croix
   C.chemin      le chemin des sept étapes (C.ETAPES, C.cheminPoints)
   C.carte       le Proche-Orient ancien, d'après Natural Earth et Pleiades
   C.titrePartie l'ouverture de chaque partie ; C.fin le titre de fin
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, texte, trace, bezier, cercle, lueur, COUL, CREME_RGB } = F;
  const C = {};

  /* hasard reproductible : la même graine donne toujours le même dessin */
  function graine(n) { let s = n >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  C.graine = graine;

  /* ── LA SOURCE ── Dieu n'a ni visage ni contour : il se montre comme un
     foyer de lumière, qui rayonne, et dont les rayons atteignent ce qui
     existe. o.rayons (0→1) fait naître les rayons ; o.force règle l'éclat. */
  C.source = function (c, x, y, r, t, o = {}) {
    const f = o.force == null ? 1 : o.force, crem = o.creme ? CREME_RGB : '255,255,255';
    lueur(c, x, y, r * 4.2, crem, 0.10 * f);
    lueur(c, x, y, r * 2.0, crem, 0.28 * f);
    lueur(c, x, y, r * 0.9, '255,255,255', 0.9 * f);
    const R = o.rayons == null ? 1 : o.rayons;
    if (R > 0) {
      const n = o.nombre || 24, rnd = graine(7);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + (rnd() - 0.5) * 0.12 + t * 0.015;
        const L = r * (2.2 + rnd() * 2.6) * R * (0.85 + 0.15 * Math.sin(t * 0.9 + i));
        const g = c.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L);
        g.addColorStop(0, `rgba(${crem},${0.32 * f})`); g.addColorStop(1, `rgba(${crem},0)`);
        c.strokeStyle = g; c.lineWidth = 1.4 + rnd() * 1.6;
        c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
      }
      c.restore();
    }
    /* o.cibles : [[x, y, prog], …] — un rayon part de la source et atteint
       chaque créature (l'existence donnée) ; o.impulsions fait courir sur
       ces rayons des pulsations continues (« à chaque instant »). */
    if (o.cibles) {
      c.save(); c.globalCompositeOperation = 'lighter';
      o.cibles.forEach(([cx, cy, pr = 1], k) => {
        if (pr <= 0) return;
        const ex = mix(x, cx, clamp(pr)), ey = mix(y, cy, clamp(pr));
        const g = c.createLinearGradient(x, y, cx, cy);
        g.addColorStop(0, `rgba(${crem},${0.55 * f})`); g.addColorStop(1, `rgba(${crem},${0.18 * f})`);
        /* la lueur du rayon : un trait large et pâle sous le trait fin (une ombre floue coûterait trop cher) */
        c.strokeStyle = g; c.lineCap = 'round'; const ga = c.globalAlpha;
        for (const [w, al] of [[12, 0.18], [6, 0.3], [2.2, 1]]) { c.lineWidth = w; c.globalAlpha = ga * al; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); }
        c.globalAlpha = ga;
        if (o.impulsions && pr >= 1) for (let q = 0; q < 3; q++) {
          const u = ((t * 0.45 + q / 3 + k * 0.13) % 1);
          lueur(c, mix(x, cx, u), mix(y, cy, u), r * 0.55, crem, 0.35 * f * o.impulsions * Math.sin(u * Math.PI));
        }
      });
      c.restore();
    }
    c.save(); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = r * 0.8; c.globalAlpha *= f;
    c.beginPath(); c.arc(x, y, r * 0.32, 0, Math.PI * 2); c.fill(); c.restore();
  };


  /* ── LA PERSONNE ── un homme ou une femme de profil, regardant vers +x
     (o.sens = -1 le tourne vers la gauche), dans toutes les attitudes de la
     prière. Le corps est articulé : chaque membre part du corps et s'y
     rattache, la main prolonge le bras, et la personne repose sur le sol à
     l'endroit exact où elle le touche (le point le plus bas de la pose se
     pose en y). Pied en (x, y) ; h est la taille de la personne debout.

     La pose donne des angles en radians, mesurés depuis la verticale vers
     le bas (le bras pendant vaut 0), positifs vers l'avant :
       t     inclinaison du buste (0 droit, positif penché en avant)
       tete  inclinaison de la tête par rapport au buste (positif : penchée)
       bp, ba  bras proche et bras éloigné : [épaule, coude, main]
       jp, ja  jambe proche et jambe éloignée : [hanche, genou, pied]
               (pied : 0 à plat ; positif, la pointe descend ; 1,5 sur les orteils)
     Les proportions sont celles d'un adulte : la tête fait le septième et
     demi de la taille, la jambe la moitié, le bras tombe à mi-cuisse.

     Le profil n'a pas de traits : la tête dit l'attitude (penchée, levée),
     sans visage dessiné. Options :
       o.habit   'robe' (tunique longue et manteau des temps bibliques, par
                 défaut) ou 'moderne' (chemise et pantalon)
       o.tetiere 'voile' (voile qui tombe sur les épaules), 'cheveux' (courts),
                 'longs' (cheveux longs d'une femme), 'nu' (crâne seul)
       o.barbe   true pour une barbe
       o.baton   true pour un bâton de berger tenu par la main proche
       o.jesus   le Christ : une lumière douce, crème, se tient derrière lui
       o.alpha, o.prog (le dessin se trace de 0 à 1), o.couleur, o.lueur
     Retourne les points utiles (main, tête, cœur…) en coordonnées d'écran. */
  const L = C.L = { torse: 0.33, cou: 0.03, tete: 0.066, bras: 0.18, avb: 0.155, main: 0.075, cuisse: 0.245, tibia: 0.235, cheville: 0.045, pied: 0.14 };
  const P0 = { t: 0, tete: 0, bp: [0.08, 0.1, 0.1], ba: [-0.06, 0, 0], jp: [0.04, 0, 0], ja: [-0.04, 0, 0] };
  C.POSES = {
    debout:      { t: 0.02, tete: 0.05, bp: [0.06, 0.08, 0.1], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0.0, 0], ja: [-0.03, -0.02, 0] },
    /* les bras levés, les mains ouvertes vers le ciel : l'attitude de l'orant */
    orant:       { t: -0.04, tete: -0.25, bp: [2.35, 2.75, 2.9], ba: [2.15, 2.6, 2.75], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* debout, les mains jointes devant la poitrine, la tête un peu penchée */
    jointes:     { t: 0.04, tete: 0.3, bp: [0.15, 2.45, 2.8], ba: [0.1, 2.4, 2.75], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* à genoux, le buste droit, les mains jointes */
    genoux:      { t: 0.02, tete: 0.32, bp: [0.15, 2.45, 2.8], ba: [0.1, 2.4, 2.75], jp: [0.06, -1.63, 3.1], ja: [0.0, -1.57, 3.1] },
    /* à genoux, les mains levées et ouvertes */
    genouxOrant: { t: -0.04, tete: -0.2, bp: [2.2, 2.7, 2.85], ba: [2.0, 2.55, 2.7], jp: [0.06, -1.63, 3.1], ja: [0.0, -1.57, 3.1] },
    /* prosterné, le front contre le sol, les avant-bras posés à plat devant la tête */
    prosterne:   { t: 2.12, tete: 0.15, bp: [0.95, 1.52, 1.57], ba: [0.9, 1.5, 1.55], jp: [0.28, -1.86, 3.14], ja: [0.24, -1.84, 3.14] },
    /* assis sur un siège bas, les mains sur les genoux : on écoute */
    assis:       { t: 0.06, tete: 0.12, bp: [0.25, 0.9, 1.2], ba: [0.2, 0.85, 1.15], jp: [1.45, -1.4, 0], ja: [1.4, -1.38, 0], siege: 1 },
    /* debout, tête basse, la main sur la poitrine (le collecteur d'impôts) */
    poitrine:    { t: 0.12, tete: 0.55, bp: [-0.05, 2.3, 3.6], ba: [-0.08, -0.05, -0.05], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* couché sur le côté, endormi, la tête vers l'avant, un bras sous la tête */
    couche:      { t: 1.52, tete: 0.05, bp: [1.0, 2.2, 2.4], ba: [1.25, 1.7, 1.7], jp: [-1.45, 0.2, 3.0], ja: [-1.5, 0.1, 3.0] },
    /* debout, les deux mains tendues devant soi, ouvertes : on demande, on reçoit */
    mains:       { t: 0.05, tete: 0.15, bp: [0.35, 1.45, 1.62], ba: [0.3, 1.4, 1.58], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* debout, l'avant-bras proche porté en avant : la main tient un bâton (option baton) */
    berger:      { t: 0.03, tete: 0.05, bp: [0.2, 1.15, 1.3], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* en marche (o.marche, 0→2 : la phase du pas, s'ajoute à la pose) */
    marche:      { t: 0.06, tete: 0.08, bp: [0.06, 0.12, 0.12], ba: [-0.06, 0.02, 0.02], jp: [0, 0, 0], ja: [0, 0, 0] },
  };
  /* passer d'une pose à une autre (u de 0 à 1) */
  C.pose = function (a, b, u) {
    a = typeof a === 'string' ? C.POSES[a] : a; b = typeof b === 'string' ? C.POSES[b] : b; u = clamp(u);
    const m = (x, y) => Array.isArray(x) ? x.map((v, i) => mix(v, y[i], u)) : mix(x, y, u);
    const r = {}; for (const k of Object.keys(P0)) r[k] = m(a[k] == null ? P0[k] : a[k], b[k] == null ? P0[k] : b[k]); return r;
  };
  const dirB = a => [Math.sin(a), Math.cos(a)];           /* un membre : 0 vers le bas */
  const add = (p, v, l) => [p[0] + v[0] * l, p[1] + v[1] * l];
  const perp = v => [-v[1], v[0]];
  /* la forme d'un membre : un tronc de cône arrondi de a (largeur wa) à b (largeur wb) */
  function membre(a, b, wa, wb) {
    const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(v[0], v[1]) || 1, n = [-v[1] / l, v[0] / l], pts = [];
    const ang = Math.atan2(n[1], n[0]);
    for (let k = 0; k <= 8; k++) { const q = ang - Math.PI * k / 8; pts.push([b[0] + Math.cos(q) * wb, b[1] + Math.sin(q) * wb]); }
    for (let k = 0; k <= 8; k++) { const q = ang - Math.PI - Math.PI * k / 8; pts.push([a[0] + Math.cos(q) * wa, a[1] + Math.sin(q) * wa]); }
    return pts;
  }
  /* lisser un contour (Chaikin) : chaque coin s'arrondit, sauf les points marqués « * »
     (le bout du nez, la commissure, une pointe de cheveux) ; ouvert, il garde ses bouts */
  function lisseForme(pts, n = 2, ferme = true) {
    let P = pts.map(p => [p[0], p[1], p[2] === '*']);
    for (let it = 0; it < n; it++) {
      const R = [], N = P.length;
      for (let i = 0; i < N; i++) {
        const a = P[i], b = P[(i + 1) % N];
        if (!ferme && i === N - 1) { R.push(a); break; }
        if (a[2] || (!ferme && i === 0)) R.push(a); else R.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25, false]);
        if (!b[2] && !(!ferme && i === N - 2)) R.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75, false]);
      }
      P = R;
    }
    return P.map(p => [p[0], p[1]]);
  }
  function ellipse(cx, cy, rx, ry, rot, n = 28) { const p = []; for (let k = 0; k < n; k++) { const q = k / n * Math.PI * 2; const x = Math.cos(q) * rx, y = Math.sin(q) * ry; p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return p; }
  /* la géométrie d'une pose, en unités de taille, pied de référence sous la hanche */
  const LE = { ...L, torse: 0.3, cou: 0.025, tete: 0.088, bras: 0.155, avb: 0.13, main: 0.065, cuisse: 0.215, tibia: 0.2, pied: 0.13 };
  function squelette(P, marche, L) {
    const pose = { ...P0, ...P };
    let jp = pose.jp.slice(), ja = pose.ja.slice(), bp = pose.bp.slice(), ba = pose.ba.slice();
    if (marche != null) {
      const s = Math.sin(marche * Math.PI) * 0.32;
      jp = [jp[0] + s, jp[1] - Math.max(0, -s) * 0.9, jp[2]]; ja = [ja[0] - s, ja[1] - Math.max(0, s) * 0.9, ja[2]];
      bp = [bp[0] - s * 0.7, bp[1] - s * 0.6, bp[2] - s * 0.6]; ba = [ba[0] + s * 0.7, ba[1] + s * 0.6, ba[2] + s * 0.6];
    }
    const hanche = [0, 0], up = [Math.sin(pose.t), -Math.cos(pose.t)];
    const epaule = add(hanche, up, L.torse);
    const ta = pose.t + pose.tete, upT = [Math.sin(ta), -Math.cos(ta)];
    const cou = add(epaule, upT, L.cou), tete = add(cou, upT, L.tete);
    /* l'articulation de l'épaule se tient un peu sous la base du cou : un bras levé laisse voir la mâchoire */
    const art = add(epaule, up, -0.045);
    const bras = b => { const e = add(art, dirB(b[0]), L.bras), w = add(e, dirB(b[1]), L.avb), m = add(w, dirB(b[2]), L.main * 0.55); return { e, w, m, a: b[2] }; };
    const jambe = j => {
      const g = add(hanche, dirB(j[0]), L.cuisse), k = add(g, dirB(j[0] + j[1]), L.tibia);
      /* le pied : du talon à la pointe, à plat pour 0, la pointe descend quand l'angle croît */
      const fa = j[2], fv = [Math.cos(fa), Math.sin(fa)];
      const talon = add(add(k, [0, 1], L.cheville * Math.cos(Math.min(fa, 1.4))), fv, -0.03), pointe = add(talon, fv, L.pied);
      return { g, k, talon, pointe };
    };
    const S = { hanche, epaule, art, cou, tete, ta, t: pose.t, bp: bras(bp), ba: bras(ba), jp: jambe(jp), ja: jambe(ja) };
    /* le sol : le point le plus bas de la pose (semelle, genou, main, front) */
    const bas = [S.jp.talon, S.jp.pointe, S.ja.talon, S.ja.pointe, add(S.jp.g, [0, 1], 0.04), add(S.ja.g, [0, 1], 0.04), add(S.bp.m, [0, 1], 0.02), add(S.ba.m, [0, 1], 0.02), add(S.tete, [0, 1], L.tete * 0.95)];
    S.sol = Math.max(...bas.map(p => p[1]));
    return S;
  }
  /* une personne à demi transparente (pendant un fondu) se dessine d'abord, pleine, sur une
     petite toile à part, puis se pose d'un seul coup avec son opacité : sinon ses formes
     intérieures (membres, robe) transparaîtraient l'une à travers l'autre */
  const COUCHE = { toile: null };
  C.personne = function (c, x, y, h, pose, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, prog = o.prog == null ? 1 : o.prog;
    if (a0 <= 0 || prog <= 0) return null;
    const gA = c.globalAlpha * a0;
    if (gA < 0.995 && !o._couche) {
      const m = c.getTransform(), k = Math.max(0.2, Math.hypot(m.a, m.b)), sens = o.sens == null ? 1 : o.sens;
      const bx0 = x - h * 1.3, by0 = y - h * 1.65, bw = h * 2.6, bh = h * 1.8, W = Math.ceil(bw * k), Hh = Math.ceil(bh * k);
      if (W > 4 && Hh > 4 && W * Hh < 4e6) {
        let t2 = COUCHE.toile; if (!t2) t2 = COUCHE.toile = document.createElement('canvas');
        if (t2.width < W || t2.height < Hh) { t2.width = Math.max(t2.width, W); t2.height = Math.max(t2.height, Hh); }
        const g = t2.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, Hh);
        g.setTransform(k, 0, 0, k, -bx0 * k, -by0 * k);
        const r = C.personne(g, x, y, h, pose, { ...o, alpha: 1, _couche: true });
        c.save(); c.globalAlpha = gA; c.drawImage(t2, 0, 0, W, Hh, bx0, by0, bw, bh); c.restore();
        return r;
      }
    }
    pose = typeof pose === 'string' ? C.POSES[pose] : (pose || C.POSES.debout);
    const L = o.enfant ? LE : C.L; const S = squelette(pose, o.marche, L);
    const sens = o.sens == null ? 1 : o.sens, dy = -S.sol;
    const E = p => [x + sens * p[0] * h, y + (p[1] + dy) * h];
    const coul = o.couleur || COUL.blanc, ep = o.epaisseur || Math.max(1.3, h / 210);
    const moderne = o.habit === 'moderne';
    const op = { couleur: coul, alpha: a0, lueur: o.lueur == null ? 5 : o.lueur, epaisseur: ep };
    const fin = { couleur: coul, alpha: a0 * 0.6, lueur: 0, epaisseur: ep * 0.6 };
    /* le Christ : une lumière douce derrière lui */
    if (o.jesus) { const tc = E(add(S.epaule, [0, 1], 0.05)); lueur(c, tc[0], tc[1], h * 0.75, CREME_RGB, 0.22 * a0 * (o.jesus === true ? 1 : o.jesus)); }

    /* une silhouette pleine : le contour seul se voit, l'intérieur est noir,
       et elle cache ce qui passe derrière (trait épais, puis remplissage) */
    function silhouette(formes, pr, opt = op) {
      if (pr <= 0) return;
      const pts = formes.map(f => f.map(E));
      c.save(); c.globalAlpha *= opt.alpha * lisse(pr);
      c.lineJoin = 'round'; c.strokeStyle = opt.couleur; c.lineWidth = opt.epaisseur * 2; c.shadowColor = opt.couleur; c.shadowBlur = opt.lueur;
      /* tout le contour en un seul tracé : la lueur, qui coûte cher, ne se calcule qu'une fois */
      c.beginPath(); for (const p of pts) { c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); } c.stroke();
      c.shadowBlur = 0; c.fillStyle = '#000';
      for (const p of pts) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); }
      c.restore();
    }
    const pr = k => clamp(prog * 2 - k);
    /* les mains : la paume et le pouce */
    /* la main : la paume, les doigts serrés, le pouce ; o.pouce = -1 le passe de l'autre côté */
    const MAIN = [[0, -0.017], [0.028, -0.021], [0.05, -0.02], [0.07, -0.013], [0.079, -0.003], [0.075, 0.008], [0.055, 0.015], [0.042, 0.017], [0.045, 0.027], [0.036, 0.034], [0.022, 0.03], [0.01, 0.02], [0, 0.017]];
    const mainForme = b => { const v = dirB(b.a), n = perp(v); return [MAIN.map(([u, w]) => [b.w[0] + v[0] * u + n[0] * w, b.w[1] + v[1] * u + n[1] * w])]; };
    const brasFormes = b => [membre(S.art, b.e, 0.04, 0.034), membre(b.e, b.w, moderne ? 0.03 : 0.034, moderne ? 0.024 : 0.044)];
    const jambeFormes = j => moderne
      ? [membre(S.hanche, j.g, 0.058, 0.04), membre(j.g, j.k, 0.04, 0.03)]
      : [membre(j.g, j.k, 0.032, 0.024)];
    const piedForme = j => { const v = [j.pointe[0] - j.talon[0], j.pointe[1] - j.talon[1]], l = Math.hypot(v[0], v[1]), u = [v[0] / l, v[1] / l], n = [u[1], -u[0]];
      const P = (s, hgt) => [j.talon[0] + u[0] * s * l + n[0] * hgt, j.talon[1] + u[1] * s * l + n[1] * hgt];
      return [P(0, 0), P(0.02, 0.035), P(0.35, 0.045), P(0.75, 0.025), P(1, 0.008), P(0.98, -0.004), P(0.5, -0.006)]; };

    /* un siège bas, quand la pose est assise : un tabouret de bois sous la hanche */
    if (pose.siege) { const sh = -S.sol - 0.0, top = S.hanche[1] + 0.07; const q = [[S.hanche[0] - 0.12, top], [S.hanche[0] + 0.1, top], [S.hanche[0] + 0.09, S.sol], [S.hanche[0] - 0.11, S.sol]]; silhouette([q], clamp(prog * 2), { ...op, alpha: a0 * 0.8 }); trace(c, [[S.hanche[0] - 0.12, top + 0.025], [S.hanche[0] + 0.1, top + 0.025]].map(E), clamp(prog * 2 - 0.5), fin); }
    /* 1. ce qui est derrière le corps : le bras et la jambe éloignés */
    silhouette([...brasFormes(S.ba), ...mainForme(S.ba)], pr(0.3), { ...op, alpha: a0 * 0.75 });
    silhouette([...jambeFormes(S.ja), piedForme(S.ja)], pr(0.2), { ...op, alpha: a0 * 0.75 });
    /* 2. le corps : le buste, et la robe qui couvre les jambes jusqu'aux chevilles */
    const tv = [S.epaule[0] - S.hanche[0], S.epaule[1] - S.hanche[1]], tl = Math.hypot(tv[0], tv[1]), tu = [tv[0] / tl, tv[1] / tl], tn = [-tu[1], tu[0]]; /* tn : vers l'avant (côté poitrine) */
    const T = (s, w) => [S.hanche[0] + tu[0] * s * tl + tn[0] * w, S.hanche[1] + tu[1] * s * tl + tn[1] * w];
    /* le buste de profil : la poitrine devant, le dos un peu voûté, les épaules arrondies */
    const buste = [T(-0.08, -0.075), T(0.3, -0.07), T(0.62, -0.068), T(0.9, -0.062), T(1.02, -0.035), T(1.06, 0), T(1.02, 0.03), T(0.9, 0.05), T(0.72, 0.064), T(0.5, 0.06), T(0.3, 0.06), T(0.05, 0.066), T(-0.08, 0.06)];
    const corps = [buste];
    if (!moderne) {
      /* la robe : de la taille, autour de chaque jambe, jusqu'à l'ourlet, un peu évasée */
      for (const j of [S.jp, S.ja]) {
        const ourlet = [mix(j.k[0], j.talon[0], 0.15), mix(j.k[1], j.talon[1], 0.15)];
        const v1 = [j.g[0] - S.hanche[0], j.g[1] - S.hanche[1]], l1 = Math.hypot(v1[0], v1[1]) || 1, n1 = [-v1[1] / l1, v1[0] / l1];
        const v2 = [ourlet[0] - j.g[0], ourlet[1] - j.g[1]], l2 = Math.hypot(v2[0], v2[1]) || 1, n2 = [-v2[1] / l2, v2[0] / l2];
        const w0 = 0.075, w1 = 0.07, w2 = 0.095;
        /* la cuisse et la jambe en deux pans convexes, et le genou rond entre eux : un seul polygone
           replié au genou se tordrait et laisserait un trou */
        corps.push([add(S.hanche, n1, w0), add(j.g, n1, w1), add(j.g, n1, -w1), add(S.hanche, n1, -w0)]);
        corps.push([add(j.g, n2, w1), add(ourlet, n2, w2), add(ourlet, n2, -w2), add(j.g, n2, -w1)]);
        corps.push(ellipse(j.g[0], j.g[1], w1, w1, 0, 20));
      }
    }
    if (!moderne) {
      /* la robe est d'une seule pièce : elle tombe de la taille jusqu'aux deux ourlets */
      const oA = [mix(S.jp.k[0], S.jp.talon[0], 0.15), mix(S.jp.k[1], S.jp.talon[1], 0.15)], oB = [mix(S.ja.k[0], S.ja.talon[0], 0.15), mix(S.ja.k[1], S.ja.talon[1], 0.15)];
      if (Math.abs(oA[1] - oB[1]) < 0.12 && [S.jp, S.ja].every(j => j.g[1] - S.hanche[1] > 0.15 && j.k[1] - j.g[1] > 0.12)) { const xs = [oA[0], oB[0]].sort((u, v) => u - v), yy = Math.max(oA[1], oB[1]); corps.push([T(0.1, -0.07), T(0.1, 0.065), [xs[1] + 0.06, yy], [xs[0] - 0.06, yy]]); }
    }
    /* rien ne passe sous le sol */
    const auSol = f => f.map(p => [p[0], Math.min(p[1], S.sol)]);
    silhouette([...jambeFormes(S.jp), piedForme(S.jp)], pr(0.2));
    silhouette(corps.map(auSol), pr(0.1));
    /* 3. la tête : un crâne ovale, le profil du front, du nez et du menton, sans traits */
    const tu2 = [Math.sin(S.ta), -Math.cos(S.ta)], tn2 = [-tu2[1], tu2[0]];
    const H = (s, w) => [S.tete[0] + tu2[0] * s * L.tete + tn2[0] * w * L.tete, S.tete[1] + tu2[1] * s * L.tete + tn2[1] * w * L.tete];
    /* La tête, le cou, les cheveux, la barbe et le voile forment UNE silhouette : un seul
       contour extérieur, lissé, sans trait entre le crâne et ce qui le couvre (deux contours
       superposés faisaient une crête sur le crâne et un masque sur le visage). Seule la
       lisière des cheveux, de la barbe ou du voile se marque, d'un trait fin.
       Repère (s, w) en demi-hauteurs de tête : s vers le haut, w vers l'avant ; l'oreille
       est près de (0, 0), au-dessus du cou. Un point marqué « * » reste anguleux. */
    const forme = (pts, n = 2) => lisseForme(pts, n).map(([s, w]) => H(s, w));
    const TETE = [[1, 0.02], [0.95, 0.34], [0.82, 0.56], [0.64, 0.68], [0.47, 0.73, '*'], [0.36, 0.68], [0.24, 0.72], [0.1, 0.82], [0, 0.93, '*'], [-0.07, 0.86], [-0.1, 0.76, '*'],
      [-0.17, 0.76], [-0.23, 0.8], [-0.29, 0.74, '*'], [-0.35, 0.77], [-0.43, 0.7, '*'], [-0.54, 0.74], [-0.66, 0.67], [-0.72, 0.5], [-0.66, 0.3], [-0.52, 0.06],
      [-0.5, -0.14], [-0.48, -0.45], [-0.3, -0.7], [0, -0.82], [0.35, -0.78], [0.7, -0.55], [0.92, -0.24]];
    const tete = forme(TETE), cou = membre(S.epaule, S.cou, 0.032, 0.03), formes = [cou, tete], lisieres = [];
    if (o.tetiere === 'cheveux') {
      const bord = [[-0.47, -0.4], [-0.12, -0.24], [0.12, 0.06], [0.4, 0.4], [0.66, 0.66]];
      formes.push(forme([[0.66, 0.66, '*'], [0.85, 0.6], [1.0, 0.38], [1.08, 0.06], [1.04, -0.3], [0.87, -0.62], [0.55, -0.87], [0.12, -0.93], [-0.28, -0.82], [-0.5, -0.56], ...bord.slice(0, -1).map((p, i) => i ? p : [...p, '*'])]));
      lisieres.push(bord);
    }
    if (o.tetiere === 'longs') {
      const bord = [[-0.9, -0.22], [-0.45, -0.12], [-0.05, -0.1], [0.24, 0.14], [0.47, 0.42], [0.66, 0.64]];
      formes.push(forme([[0.66, 0.64, '*'], [0.86, 0.57], [1.0, 0.36], [1.08, 0.04], [1.04, -0.32], [0.86, -0.66], [0.52, -0.9], [0.05, -0.98], [-0.45, -0.94], [-0.95, -0.92], [-1.38, -0.86], [-1.62, -0.7], [-1.64, -0.44, '*'], [-1.3, -0.3], ...bord.slice(0, -1)]));
      lisieres.push(bord);
    }
    if (o.tetiere === 'voile') {
      const bord = [[0.72, 0.68], [0.45, 0.62], [0.05, 0.57], [-0.35, 0.56], [-0.62, 0.52]];
      formes.push(forme([[0.72, 0.68, '*'], [0.96, 0.52], [1.1, 0.2], [1.12, -0.2], [0.98, -0.6], [0.65, -0.92], [0.1, -1.1], [-0.6, -1.16], [-1.3, -1.13], [-1.95, -1.0], [-2.3, -0.75], [-2.34, -0.3], [-2.22, 0.1, '*'],
        [-1.85, 0.16], [-1.3, 0.3], [-0.85, 0.45], ...bord.slice(1).reverse()]));
      lisieres.push(bord);
    }
    if (o.barbe) {
      const bord = [[-0.13, 0.82], [-0.25, 0.67], [-0.2, 0.46], [-0.04, 0.24], [0.12, 0.06]];
      formes.push(forme([[0.12, 0.06, '*'], [-0.18, 0.0], [-0.5, 0.0], [-0.78, 0.16], [-0.95, 0.4], [-0.98, 0.6], [-0.86, 0.8], [-0.62, 0.88], [-0.4, 0.86], [-0.26, 0.84], [-0.13, 0.82, '*'], ...bord.slice(1, -1)]));
      lisieres.push(bord);
    }
    silhouette(formes, pr(0));
    for (const l of lisieres) trace(c, lisseForme(l, 2, false).map(([s, w]) => E(H(s, w))), pr(0.4), fin);
    /* 4. le bras proche, devant le corps, et sa main */
    silhouette([...brasFormes(S.bp), ...mainForme(S.bp)], pr(0.3));
    /* le bord de la manche, au poignet */
    if (!moderne) { const b = S.bp, v = [b.w[0] - b.e[0], b.w[1] - b.e[1]], l = Math.hypot(v[0], v[1]) || 1, n = [-v[1] / l, v[0] / l], q = add(b.w, v, -0.012 / l); trace(c, [add(q, n, 0.043), add(q, n, -0.043)].map(E), pr(0.7), fin); }
    /* 5. les détails, en traits fins : la ceinture, quelques plis, l'ourlet du manteau */
    const det = pts => trace(c, pts.map(E), pr(0.8), fin);
    if (!moderne) {
      det([T(0.08, -0.074), T(0.1, 0.064)]);
      det([T(0.62, -0.05), T(0.35, -0.02), T(0.12, -0.03)]);
      for (const j of [S.jp]) { const ourlet = [mix(j.k[0], j.talon[0], 0.15), mix(j.k[1], j.talon[1], 0.15)]; det([[mix(S.hanche[0], j.g[0], 0.3), mix(S.hanche[1], j.g[1], 0.3)], [mix(j.g[0], ourlet[0], 0.6), mix(j.g[1], ourlet[1], 0.6)]]); }
    } else {
      det([T(0.08, -0.074), T(0.1, 0.064)]);
    }
    /* le bâton de berger, tenu par la main proche */
    if (o.baton) { const m = S.bp.m, haut = [m[0] + 0.015, Math.min(m[1] - 0.25, S.sol - 1.08)]; silhouette([membre(haut, [m[0] + 0.03, S.sol], 0.012, 0.011)], pr(0.5)); silhouette([...brasFormes(S.bp).slice(1), ...mainForme(S.bp)], pr(0.5)); }
    /* les points utiles, en coordonnées d'écran */
    return { tete: E(S.tete), main: E(S.bp.m), main2: E(S.ba.m), coeur: E(T(0.72, 0.01)), hanche: E(S.hanche), epaule: E(S.epaule), echelle: h };
  };

  /* ── LE CŒUR ── dans la Bible, le fond de la personne, là où elle décide :
     le lieu où Dieu et l'homme se rencontrent. Un cœur dessiné d'un seul
     trait ; o.allume (0→1) le remplit d'une lumière crème ; o.battement fait
     respirer sa lumière. Centre en (x, y), taille r. */
  const COEUR = (function () {
    const p = [];
    for (let k = 0; k <= 96; k++) { const q = k / 96 * Math.PI * 2; const X = 16 * Math.pow(Math.sin(q), 3), Y = -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)); p.push([X / 17, (Y + 2.5) / 17]); }
    return p;
  })();
  C.coeur = function (c, x, y, r, prog = 1, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, al = clamp(o.allume || 0), t = o.t || 0;
    const pts = COEUR.map(([u, v]) => [x + u * r, y + v * r]);
    if (al > 0) {
      const b = o.battement ? 0.9 + 0.1 * Math.sin(t * 2.4) : 1;
      lueur(c, x, y, r * 2.4 * b, CREME_RGB, 0.22 * al * a0);
      c.save(); c.globalAlpha *= a0 * al * 0.35; c.fillStyle = COUL.creme; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.fill(); c.restore();
    }
    trace(c, pts, prog, { epaisseur: o.epaisseur || Math.max(2, r / 30), couleur: al > 0.5 ? COUL.creme : COUL.blanc, alpha: a0, lueur: 8 + al * 10 });
  };


  /* ── LE MOT « PÈRE » ── toujours le même : Inter, crème, avec sa lueur.
     o.texte permet « Notre Père » ; o.prog l'écrit lettre à lettre. */
  C.pere = function (c, x, y, taille = 120, o = {}) {
    texte(c, o.texte || 'Père', x, y, { police: 'inter', poids: 500, taille, couleur: COUL.creme, lueur: 18, alpha: o.alpha == null ? 1 : o.alpha, prog: o.prog == null ? 1 : o.prog, align: o.align });
  };


  /* ── LE VOILE ── pour atténuer une scène sous une citation : un voile noir posé
     par-dessus (force de 0 à 1). Les figures gardent leur remplissage opaque et
     rien ne transparaît de l'une à travers l'autre. */
  C.voile = function (c, force) { if (force <= 0) return; c.save(); c.globalAlpha *= clamp(force); c.fillStyle = '#000'; c.fillRect(-200, -200, F.W + 400, F.ZONE + 200); c.restore(); };

  /* ── LA DEMANDE DU DISCIPLE ── Luc 11:1, posée de la même façon au début
     et à la fin du film. Chaque scène garde son propre objet (le moteur y
     garde ses calculs) : const cit = { ...C.LUC111, apres: debutDuPassage }. */
  C.LUC111 = { texte: '« Seigneur, apprends-nous à prier. »', ref: 'Luc 11:1', x: 960, y: 150, taille: 50, largeur: 1300 };

  /* ── L'ESPRIT SAINT ── un souffle de lumière crème qui respire : un foyer
     doux d'où montent de légers voiles, comme un souffle tiède. Il se tient
     dans le cœur, ou guide une main, ou vient sur une personne. Centre en
     (x, y), rayon r ; o.force règle l'éclat. (Au baptême, l'Évangile le montre
     « comme une colombe » ; à la Pentecôte, « comme du feu » : ces deux images
     bibliques se dessinent là où la voix les appelle.) */
  C.esprit = function (c, x, y, r, t, o = {}) {
    const f = (o.force == null ? 1 : o.force) * (0.85 + 0.15 * Math.sin(t * 1.8));
    lueur(c, x, y, r * 2.2, CREME_RGB, 0.22 * f); lueur(c, x, y, r * 0.8, '255,236,200', 0.35 * f);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.35 + k / 4) % 1, a = Math.sin(ph * Math.PI) * 0.5 * f;
      const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([x + Math.sin(u * 5 + k * 1.7 + t) * r * 0.25 * u, y - u * r * (0.6 + ph * 1.2)]); }
      trace(c, pts, 1, { epaisseur: Math.max(1.5, r / 18), couleur: COUL.creme, alpha: a, lueur: 0 });
    }
    c.restore();
  };

  /* ── LA BIBLE OUVERTE ── un livre ouvert, vu un peu d'en haut : deux pages
     bombées, la reliure au milieu, les lignes du texte. Centre du dos en
     (x, y), largeur l ; o.lumiere (0→1) fait luire les pages. */
  C.bible = function (c, x, y, l, prog = 1, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, w = l / 2, h = l * 0.34, lu = clamp(o.lumiere || 0);
    if (lu > 0) lueur(c, x, y - h * 0.4, l * 0.8, CREME_RGB, 0.25 * lu * a0);
    const page = sg => { const p = []; for (let k = 0; k <= 16; k++) { const u = k / 16; p.push([x + sg * u * w, y - h - Math.sin(u * Math.PI) * h * 0.08 + u * u * h * 0.06]); } p.push([x + sg * w, y + h * 0.06]);
      for (let k = 16; k >= 0; k--) { const u = k / 16; p.push([x + sg * u * w, y + Math.sin(u * Math.PI) * h * 0.06 + u * h * 0.06 - (1 - u) * h * 0.04]); } return p; };
    for (const sg of [-1, 1]) {
      const p = page(sg);
      c.save(); c.globalAlpha *= a0 * clamp(prog * 3); c.fillStyle = '#000'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore();
      trace(c, p.concat([p[0]]), prog, { epaisseur: Math.max(1.4, l / 200), alpha: a0, lueur: 5, couleur: lu > 0.5 ? COUL.creme : COUL.blanc });
      for (let i = 0; i < 7; i++) { const yy = y - h * 0.82 + i * h * 0.12, u0 = 0.12, u1 = 0.88 - (i === 6 ? 0.35 : 0); trace(c, [[x + sg * u0 * w, yy + u0 * u0 * h * 0.06], [x + sg * u1 * w, yy + u1 * u1 * h * 0.06]], clamp(prog * 2 - 1 - i * 0.05), { epaisseur: Math.max(1, l / 400), alpha: a0 * 0.45, lueur: 0 }); }
    }
    trace(c, [[x, y - h * 1.02], [x, y + h * 0.02]], prog, { epaisseur: Math.max(1.2, l / 260), alpha: a0 * 0.8, lueur: 0 });
  };

  /* ── LE PUITS ── le puits de Jacob, en Samarie : une margelle de pierres
     sèches, ronde, vue un peu d'en haut, l'ouverture sombre et, au fond,
     l'eau. o.eau (0→1) fait luire l'eau vive (crème) qui monte de l'ouverture.
     Base en (x, y), largeur l. */
  C.puits = function (c, x, y, l, t, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, prog = o.prog == null ? 1 : o.prog, rx = l / 2, ry = l * 0.16, haut = l * 0.42;
    const op = { epaisseur: Math.max(1.4, l / 170), alpha: a0, lueur: 5 };
    const fin = { epaisseur: Math.max(1, l / 260), alpha: a0 * 0.5, lueur: 0 };
    /* le corps du puits, plein : il cache ce qui est derrière */
    c.save(); c.globalAlpha *= a0 * clamp(prog * 3); c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y - haut, rx, ry, 0, Math.PI, 0); c.lineTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.closePath(); c.fill(); c.restore();
    const arc = (cy, a1, a2, k = rx, kk = ry) => { const p = []; for (let i = 0; i <= 40; i++) { const q = mix(a1, a2, i / 40); p.push([x + Math.cos(q) * k, cy + Math.sin(q) * kk]); } return p; };
    trace(c, [[x - rx, y - haut], [x - rx, y]], prog, op); trace(c, [[x + rx, y - haut], [x + rx, y]], prog, op);
    trace(c, arc(y, Math.PI, 0).reverse(), prog, op);
    /* les assises de pierres sèches, et leurs joints */
    const rnd = graine(41);
    for (let k = 1; k < 4; k++) {
      const cy = y - haut * k / 4; trace(c, arc(cy, Math.PI, 0).reverse(), clamp(prog * 1.5 - 0.3), fin);
      for (let i = 0; i < 6; i++) { const q = Math.PI - (i + 0.5 + (k % 2) * 0.5) / 6.3 * Math.PI; const px = x + Math.cos(q) * rx, py = cy + Math.sin(q) * ry; if (Math.abs(px - x) < rx * 0.96) trace(c, [[px, py], [px + (rnd() - 0.5) * 2, py + haut / 4]], clamp(prog * 1.5 - 0.4), fin); }
    }
    /* la margelle : l'anneau du haut, épais, et l'ouverture */
    trace(c, arc(y - haut, 0, Math.PI * 2), prog, { ...op, ferme: true });
    const eau = clamp(o.eau || 0);
    c.save(); c.globalAlpha *= a0 * clamp(prog * 2 - 0.5);
    c.beginPath(); c.ellipse(x, y - haut, rx * 0.8, ry * 0.72, 0, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill();
    c.lineWidth = op.epaisseur; c.strokeStyle = COUL.blanc; c.stroke();
    if (eau > 0) { c.clip(); const g = c.createRadialGradient(x, y - haut, 0, x, y - haut, rx * 0.8); g.addColorStop(0, `rgba(${CREME_RGB},${0.55 * eau})`); g.addColorStop(1, `rgba(${CREME_RGB},0)`); c.fillStyle = g; c.fillRect(x - rx, y - haut - ry, l, ry * 2);
      /* des reflets qui bougent à la surface */
      for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i / 5) % 1; c.globalAlpha = a0 * eau * Math.sin(ph * Math.PI) * 0.8; c.strokeStyle = COUL.creme; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y - haut, rx * 0.75 * ph, ry * 0.68 * ph, 0, 0, Math.PI * 2); c.stroke(); } }
    c.restore();
    if (eau > 0) lueur(c, x, y - haut - ry * 0.4, l * 0.9, CREME_RGB, 0.18 * eau * a0);
    return { ouverture: [x, y - haut] };
  };

  /* ── L'EAU VIVE ── un filet d'eau qui coule le long d'un chemin (points
     [x, y]), en crème : des éclats qui avancent dans le sens du courant.
     o.prog fait avancer le front de l'eau ; o.largeur règle le lit. */
  C.eau = function (c, pts, t, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, prog = o.prog == null ? 1 : o.prog, w = o.largeur || 10;
    trace(c, pts, prog, { epaisseur: w, couleur: `rgba(${CREME_RGB},0.22)`, alpha: a0, lueur: 18, couleurLueur: COUL.creme, cap: 'round' });
    trace(c, pts, prog, { epaisseur: Math.max(1.5, w * 0.2), couleur: COUL.creme, alpha: a0 * 0.85, lueur: 8 });
    /* les éclats */
    let Ltot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); Ltot += d; }
    const lim = Ltot * clamp(prog), n = Math.max(3, Math.round(Ltot / 60));
    c.save(); c.fillStyle = '#fff';
    for (let k = 0; k < n; k++) {
      const s = ((k / n + t * 0.18) % 1) * Ltot; if (s > lim) continue;
      let acc = 0, i = 0; while (i < seg.length && acc + seg[i] < s) acc += seg[i++]; if (i >= seg.length) continue;
      const u = (s - acc) / seg[i], px = mix(pts[i][0], pts[i + 1][0], u), py = mix(pts[i][1], pts[i + 1][1], u);
      c.globalAlpha = a0 * 0.8 * Math.sin(((k / n + t * 0.18) % 1) * Math.PI); c.beginPath(); c.arc(px, py, Math.max(1.5, w * 0.18), 0, Math.PI * 2); c.fill();
    }
    c.restore();
  };

  /* ── LE CALICE ET L'HOSTIE ── la messe : une coupe d'orfèvrerie (coupe,
     nœud, pied), et l'hostie levée au-dessus, ronde, marquée d'une croix.
     Pied en (x, y), hauteur h ; o.hostie (0→1) fait paraître l'hostie ;
     o.lumiere (0→1) la fait rayonner. */
  C.calice = function (c, x, y, h, prog = 1, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha;
    const P = pts => pts.map(([u, v]) => [x + u * h, y + v * h]);
    const profil = [[0.32, -1], [0.3, -0.84], [0.25, -0.72], [0.16, -0.63], [0.07, -0.58], [0.045, -0.54], [0.05, -0.5], [0.09, -0.46], [0.09, -0.42], [0.05, -0.38], [0.04, -0.3], [0.05, -0.16], [0.12, -0.08], [0.26, -0.03], [0.3, 0]];
    const plein = profil.concat(profil.slice().reverse().map(([u, v]) => [-u, v]));
    c.save(); c.globalAlpha *= a0 * clamp(prog * 3); c.fillStyle = '#000'; const pp = P(plein); c.beginPath(); c.moveTo(pp[0][0], pp[0][1]); for (const q of pp) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore();
    const op = { epaisseur: Math.max(1.5, h / 140), alpha: a0, lueur: 8, couleur: o.couleur || COUL.blanc };
    /* le profil adouci (coupe de Chaikin), de chaque côté */
    const doux2 = p => { let q = p; for (let k = 0; k < 3; k++) { const r = [q[0]]; for (let i = 0; i < q.length - 1; i++) { r.push([0.75 * q[i][0] + 0.25 * q[i + 1][0], 0.75 * q[i][1] + 0.25 * q[i + 1][1]], [0.25 * q[i][0] + 0.75 * q[i + 1][0], 0.25 * q[i][1] + 0.75 * q[i + 1][1]]); } r.push(q[q.length - 1]); q = r; } return q; };
    trace(c, P(doux2(profil)), prog, op); trace(c, P(doux2(profil.map(([u, v]) => [-u, v]))), prog, op);
    /* la lèvre de la coupe, en ellipse, et le pied */
    const lev = []; for (let k = 0; k <= 48; k++) { const q = k / 48 * Math.PI * 2; lev.push([Math.cos(q) * 0.32, -1 + Math.sin(q) * 0.05]); }
    trace(c, P(lev), clamp(prog * 1.4 - 0.2), op);
    const pied = []; for (let k = 0; k <= 24; k++) { const q = k / 24 * Math.PI; pied.push([Math.cos(q) * 0.3, Math.sin(q) * 0.04]); }
    trace(c, P(pied), clamp(prog * 1.4 - 0.3), op);
    trace(c, P([[-0.09, -0.44], [0.09, -0.44]]), clamp(prog * 2 - 0.8), { ...op, alpha: a0 * 0.6, lueur: 0 });
    const ho = clamp(o.hostie || 0);
    if (ho > 0) {
      const hx = x, hy = y - h * 1.32, hr = h * 0.2, lu = clamp(o.lumiere || 0);
      if (lu > 0) { lueur(c, hx, hy, hr * 5, CREME_RGB, 0.25 * lu * a0); lueur(c, hx, hy, hr * 2, '255,240,210', 0.3 * lu * a0); }
      c.save(); c.globalAlpha *= a0 * lisse(ho); c.fillStyle = '#000'; c.beginPath(); c.arc(hx, hy, hr, 0, Math.PI * 2); c.fill();
      c.lineWidth = op.epaisseur; c.strokeStyle = lu > 0.5 ? COUL.creme : COUL.blanc; c.shadowColor = c.strokeStyle; c.shadowBlur = 10 + lu * 10; c.stroke();
      c.beginPath(); c.arc(hx, hy, hr * 0.86, 0, Math.PI * 2); c.lineWidth = op.epaisseur * 0.5; c.shadowBlur = 0; c.globalAlpha *= 0.6; c.stroke();
      c.beginPath(); c.moveTo(hx, hy - hr * 0.5); c.lineTo(hx, hy + hr * 0.5); c.moveTo(hx - hr * 0.5, hy); c.lineTo(hx + hr * 0.5, hy); c.lineWidth = op.epaisseur * 0.8; c.stroke();
      c.restore();
    }
  };

  /* ── LE BUISSON ── un buisson épineux du désert (un acacia nain), sur un
     sol de pierres ; o.feu (0→1) allume les flammes, qui dansent sans
     jamais entamer les branches. Pied en (x, y), hauteur h. */
  const BRANCHES = (function () {
    const rnd = graine(3141), out = [];
    function pousse(x, y, ang, L, ep, prof) {
      const pts = [[x, y]]; let a = ang, px = x, py = y;
      for (let k = 1; k <= 6; k++) { a += (rnd() - 0.5) * 0.28; px += Math.cos(a) * L / 6; py += Math.sin(a) * L / 6; pts.push([px, py]); }
      out.push({ pts, ep, prof });
      /* épines courtes le long de la branche */
      for (let k = 2; k < pts.length; k += 1) { if (rnd() < 0.55) { const s = rnd() < 0.5 ? 1 : -1, b = a + s * (0.9 + rnd() * 0.4), l = 0.03 + rnd() * 0.02; out.push({ pts: [pts[k], [pts[k][0] + Math.cos(b) * l, pts[k][1] + Math.sin(b) * l]], ep: 0.6, prof: 9 }); } }
      if (prof < 3) { const n = prof < 1 ? 3 : 2; for (let i = 0; i < n; i++) pousse(px, py, a + (i - (n - 1) / 2) * 0.7 + (rnd() - 0.5) * 0.3, L * (0.58 + rnd() * 0.16), ep * 0.66, prof + 1); }
    }
    /* trois tiges partent du pied, comme les buissons du Sinaï */
    pousse(0, 0, -Math.PI / 2 - 0.95, 0.30, 3.0, 0); pousse(0, 0, -Math.PI / 2 - 0.4, 0.34, 3.4, 0); pousse(0, 0, -Math.PI / 2 + 0.1, 0.36, 3.6, 0); pousse(0, 0, -Math.PI / 2 + 0.55, 0.33, 3.2, 0); pousse(0, 0, -Math.PI / 2 + 1.0, 0.28, 2.8, 0);
    return out;
  })();
  const PIERRES = (function () { const rnd = graine(77), p = []; for (let i = 0; i < 9; i++) { const cx = (rnd() - 0.5) * 1.3, w = 0.05 + rnd() * 0.09, hh = w * (0.4 + rnd() * 0.3); p.push(bezier([[cx - w, 0], [cx - w, -hh], [cx - w * 0.3, -hh * 1.3], [cx + w * 0.2, -hh], [cx + w * 0.7, -hh * 0.8], [cx + w, -hh * 0.4], [cx + w, 0]], 10)); } return p; })();
  C.buisson = function (c, x, y, h, t, o = {}) {
    const prog = o.prog == null ? 1 : o.prog, feu = o.feu == null ? 0 : o.feu;
    const P = pts => pts.map(([a, b]) => [x + a * h, y + b * h]);
    /* le sol ; o.sol === false l'ôte quand le buisson est posé dans un paysage qui a le sien */
    if (o.sol !== false) trace(c, [[x - h * 0.9, y], [x + h * 0.9, y]], prog, { epaisseur: 1.5, alpha: 0.5, lueur: 0 });
    if (o.sol !== false) for (const p of PIERRES) trace(c, P(p), prog, { epaisseur: 1.4, alpha: 0.55, lueur: 0 });
    /* la lumière du feu, posée derrière */
    if (feu > 0) { lueur(c, x, y - h * 0.45, h * 1.3, CREME_RGB, 0.22 * feu); lueur(c, x, y - h * 0.4, h * 0.6, '255,236,200', 0.25 * feu); }
    /* Branches et flammes se dessinent sans ombre sur deux petites toiles à part, à la
       résolution de l'écran, puis chacune se pose d'un seul coup avec sa lueur : une seule
       ombre floue par couche au lieu d'une par trait, ce qui garde la même image et rend
       le buisson assez léger pour une lecture fluide. */
    const m = c.getTransform(), k = Math.max(0.25, Math.hypot(m.a, m.b));
    const bx0 = x - h * 0.85, by0 = y - h * 1.35, bw = h * 1.7, bh = h * 1.45;
    const couche = (cle, dessine) => {
      const W = Math.ceil(bw * k), Hh = Math.ceil(bh * k);
      let t2 = C.buisson[cle];
      if (!t2 || t2.width !== W || t2.height !== Hh) { t2 = C.buisson[cle] = document.createElement('canvas'); t2.width = W; t2.height = Hh; }
      const g = t2.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, Hh);
      g.setTransform(k, 0, 0, k, -bx0 * k, -by0 * k); dessine(g); return t2;
    };
    /* les branches, entières, toujours */
    const coulB = feu > 0.3 ? '#fff6e8' : COUL.blanc;
    const tb = couche('_branches', g => { for (const b of BRANCHES) {
      const p0 = clamp(prog * 1.6 - b.prof * 0.13);
      trace(g, P(b.pts), p0, { epaisseur: Math.max(0.8, b.ep * h / 380), couleur: coulB, lueur: 0, alpha: 0.95 });
    } });
    c.save(); c.shadowColor = coulB; c.shadowBlur = 4 + feu * 8; c.drawImage(tb, bx0, by0, bw, bh); c.restore();
    /* les flammes : des langues qui montent des branches et retombent,
       chacune à son rythme */
    if (feu > 0) {
      const rnd = graine(99);
      const tf = couche('_flammes', g => {
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${CREME_RGB},0.55)`;
        for (let i = 0; i < 70; i++) {
          const tiges = BRANCHES.filter(x => x.prof < 9); const b = tiges[Math.floor(rnd() * tiges.length)]; const q = b.pts[Math.floor(rnd() * b.pts.length)];
          const ph = rnd() * 10, vit = 1.6 + rnd() * 1.4, haut = (0.12 + rnd() * 0.16) * h;
          const kk = (t * vit + ph) % 1, vie = Math.sin(kk * Math.PI);
          const bx = x + q[0] * h, by = y + q[1] * h, onde = Math.sin(t * 5 + ph * 3) * haut * 0.18;
          const hh = haut * (0.55 + 0.45 * vie);
          const flamme = bezier([[bx - hh * 0.16, by], [bx - hh * 0.22, by - hh * 0.4], [bx + onde * 0.6, by - hh * 0.7], [bx + onde, by - hh], [bx + onde * 0.4, by - hh * 0.6], [bx + hh * 0.2, by - hh * 0.35], [bx + hh * 0.14, by]], 8);
          g.globalAlpha = 0.55 * feu * (0.4 + 0.6 * vie);
          g.beginPath(); g.moveTo(flamme[0][0], flamme[0][1]); for (const p of flamme) g.lineTo(p[0], p[1]); g.closePath(); g.fill();
        }
      });
      c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = `rgba(${CREME_RGB},1)`; c.shadowBlur = 14;
      c.drawImage(tf, bx0, by0, bw, bh); c.shadowBlur = 0; c.restore();
    }
  };


  /* ── LE CHEMIN ── les sept étapes du film, en stations le long d'un chemin
     qui monte doucement ; l'introduction l'annonce, la synthèse le reprend.
     o.prog fait avancer le chemin ; o.noms[i] (0→1) fait paraître chaque nom ;
     o.actif (indice) ou o.allume[i] (0→1) met une étape en crème. */
  C.ETAPES = ['Une rencontre', 'L’école d’Israël', 'Jésus prie', 'Ce que la prière dit à Dieu', 'Les manières de prier', 'Le Notre Père', 'Le combat de la prière'];
  const ETAPES_LIGNES = [['Une rencontre'], ['L’école', 'd’Israël'], ['Jésus prie'], ['Ce que la prière', 'dit à Dieu'], ['Les manières', 'de prier'], ['Le Notre Père'], ['Le combat', 'de la prière']];
  C.cheminPoints = function (o = {}) {
    const x0 = o.x0 == null ? 170 : o.x0, x1 = o.x1 == null ? 1750 : o.x1, y0 = o.y0 == null ? 600 : o.y0, y1 = o.y1 == null ? 330 : o.y1, n = C.ETAPES.length;
    const st = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); st.push([mix(x0, x1, u), mix(y0, y1, u * u * 0.35 + u * 0.65) + Math.sin(u * Math.PI * 2.6) * 22]); }
    return st;
  };
  C.chemin = function (c, o = {}) {
    const st = C.cheminPoints(o), a0 = o.alpha == null ? 1 : o.alpha, n = st.length;
    const pts = [];
    for (let i = 0; i < n - 1; i++) {
      const [ax, ay] = st[i], [bx, by] = st[i + 1];
      for (let k = 0; k <= 16; k++) { const u = k / 16; if (i === 0 || k > 0) pts.push([mix(ax, bx, u), mix(ay, by, lisse(u))]); }
    }
    const prog = o.prog == null ? 1 : o.prog;
    trace(c, pts, prog, { epaisseur: 2, couleur: COUL.blanc, alpha: 0.55 * a0, lueur: 8 });
    st.forEach(([x, y], i) => {
      const atteint = clamp((prog * (n - 1) - i) * 3 + 1);
      if (atteint <= 0) return;
      const nom = o.noms ? clamp(o.noms[i] || 0) : 1;
      const allume = Math.max(o.actif === i ? 1 : 0, o.allume ? clamp(o.allume[i] || 0) : 0);
      const coul = allume > 0.5 ? COUL.creme : COUL.blanc;
      c.save(); c.globalAlpha *= a0 * lisse(atteint);
      c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill();
      c.lineWidth = 2; c.strokeStyle = coul; c.shadowColor = coul; c.shadowBlur = 8 + allume * 14; c.stroke();
      c.restore();
      texte(c, String(i + 1), x, y + 10, { police: 'mono', taille: 28, couleur: coul, alpha: a0 * lisse(atteint) });
      if (nom > 0) {
        const lignes = ETAPES_LIGNES[i], haut = i % 2 === 0; /* les noms alternent au-dessus et au-dessous, pour ne jamais se toucher */
        lignes.forEach((l, k) => texte(c, l, x, haut ? y - 48 - (lignes.length - 1 - k) * 40 : y + 70 + k * 40, { police: 'inter', poids: 500, taille: 34, couleur: coul, alpha: a0 * lisse(nom) * (0.75 + 0.25 * allume), lueur: allume * 10 }));
      }
    });
    return st;
  };

  /* ── LA CROIX ── deux poutres de bois équarri, la traverse posée au
     tiers supérieur ; pied en (x, y), hauteur h */
  C.croix = function (c, x, y, h, prog = 1, o = {}) {
    const l = h * 0.075, bras = h * 0.33, ht = y - h * 0.72;
    /* un seul contour, celui des deux poutres assemblées : la traverse passe devant le montant */
    const contour = [[x - l / 2, y], [x - l / 2, ht + l / 2], [x - bras, ht + l / 2], [x - bras, ht - l / 2], [x - l / 2, ht - l / 2], [x - l / 2, y - h],
      [x + l / 2, y - h], [x + l / 2, ht - l / 2], [x + bras, ht - l / 2], [x + bras, ht + l / 2], [x + l / 2, ht + l / 2], [x + l / 2, y], [x - l / 2, y]];
    const op = { epaisseur: o.epaisseur || 2.4, couleur: o.couleur || COUL.blanc, lueur: o.lueur == null ? 14 : o.lueur, alpha: o.alpha };
    /* le bois est plein : il cache ce qui passe derrière lui */
    const plein = lisse(clamp(prog * 2 - 1));
    if (plein > 0) {
      c.save(); c.globalAlpha *= (o.alpha == null ? 1 : o.alpha) * plein; c.fillStyle = o.remplir || '#000';
      c.beginPath(); contour.forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); c.restore();
    }
    trace(c, contour, clamp(prog * 1.15), op);
  };

  /* ── LES TROIS CRÉATURES ── */
  /* le chêne : tronc, charpentières, houppier en lobes ; pied (x, y), hauteur h */


  /* ── LA CARTE ── le Proche-Orient ancien : côtes, fleuves et lacs de
     Natural Earth, lieux de Pleiades. o.prog trace les côtes ; o.fleuves
     les fait couler ; o.lieux : { nom: { alpha, accent } } ; o.cam :
     [x, y, zoom] pour cadrer une région. */
  C.CARTE = window.CARTE_PO;
  C.NOMS = { jerusalem: 'Jérusalem', babylone: 'Babylone', ninive: 'Ninive', memphis: 'Memphis', horeb: 'Horeb', damas: 'Damas', athenes: 'Athènes', corinthe: 'Corinthe', nazareth: 'Nazareth', capharnaum: 'Capharnaüm', jericho: 'Jéricho', haran: 'Harân', hebron: 'Hébron', carmel: 'Mont Carmel', sichem: 'Sichem', samarie: 'Samarie' };
  C.carte = function (c, t, o = {}) {
    const K = C.CARTE; if (!K) return;
    const cam = o.cam || [960, 440, 1];
    /* la carte reste dans la zone des animations : la bande des sous-titres lui est interdite */
    c.save(); c.beginPath(); c.rect(0, 0, F.W, F.ZONE); c.clip();
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    const z = cam[2], prog = o.prog == null ? 1 : o.prog, al = o.alpha == null ? 1 : o.alpha;
    for (const l of K.cote) trace(c, l, prog, { epaisseur: 1.6 / z, alpha: 0.85 * al, lueur: 6 / z });
    const fl = o.fleuves == null ? prog : o.fleuves;
    for (const k of ['nil', 'euphrate', 'tigre', 'jourdain']) for (const l of K.fleuves[k]) trace(c, l, fl, { epaisseur: 1.3 / z, alpha: 0.55 * al, lueur: 4 / z });
    for (const l of K.lacs) trace(c, l, fl, { epaisseur: 1.2 / z, alpha: 0.6 * al, lueur: 3 / z, ferme: true });
    const L = o.lieux || {};
    for (const k in L) {
      const p = K.lieux[k], v = L[k], a = (v.alpha == null ? 1 : v.alpha) * al; if (!p || a <= 0) continue;
      const coul = v.accent ? COUL.creme : COUL.blanc;
      c.save(); c.globalAlpha *= a; c.fillStyle = coul; c.shadowColor = coul; c.shadowBlur = 10 / z;
      c.beginPath(); c.arc(p.x, p.y, 5.5 / z, 0, Math.PI * 2); c.fill(); c.restore();
      const dx = v.dx == null ? 12 : v.dx, dy = v.dy == null ? 7 : v.dy;
      const oN = { police: 'inter', poids: 500, taille: 30 / z, couleur: coul, alpha: a, align: v.align || 'left' };
      halo(c, v.nom || C.NOMS[k], p.x + dx / z, p.y + dy / z, oN, z);
      texte(c, v.nom || C.NOMS[k], p.x + dx / z, p.y + dy / z, oN);
    }
    if (o.regions) for (const r of o.regions) { const oR = { police: 'mono', taille: Math.max(30, r.taille || 30) / z, espace: 6 / z, couleur: r.accent ? COUL.creme : 'rgba(255,255,255,0.55)', alpha: (r.alpha == null ? 1 : r.alpha) * al }; halo(c, r.nom, r.x, r.y, oR, z); texte(c, r.nom, r.x, r.y, oR); }
    c.restore();
    /* le bas de la carte s'éteint doucement avant la bande des sous-titres */
    c.globalCompositeOperation = 'destination-out';
    const g = c.createLinearGradient(0, F.ZONE - 80, 0, F.ZONE); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = g; c.fillRect(0, F.ZONE - 80, F.W, 80);
    c.restore();
  };

  /* un halo noir sous un nom posé sur une image : les tracés qui passent dessous ne traversent plus ses lettres */
  function halo(c, s, x, y, o, z = 1) {
    for (let k = 0; k < 3; k++) texte(c, s, x, y, { ...o, couleur: '#000', couleurLueur: '#000', lueur: 10 / z, alpha: o.alpha });
  }
  C.halo = halo;

  /* ── L'OUVERTURE DE CHAQUE PARTIE ── le titre se pose seul, sur le noir,
     avec sa petite étiquette ; puis la partie commence. */
  C.titrePartie = function (p, i, n) {
    F.scene({ id: 'titre-' + i, dessus: true, t0: p.t - 0.25, t1: p.t + 2.4, fonduEntree: 0.35, fonduFin: 0.7, dessine(c, s) {
      c.fillStyle = '#000'; c.fillRect(0, 0, F.W, F.H);
      texte(c, p.nom, F.W / 2, F.ZONE / 2 + 10, { police: 'cormorant', poids: 600, taille: 92, lueur: 12, prog: sortie(s.u / 1.1) });
      texte(c, (n ? 'PARTIE ' + i + ' SUR ' + n : 'POUR CONCLURE'), F.W / 2, F.ZONE / 2 + 66, { police: 'mono', taille: 24, espace: 5, couleur: COUL.creme, alpha: lisse((s.u - 0.5) / 0.6) });
    } });
  };

  /* ── LE TITRE DE FIN ET LES CRÉDITS ── */
  C.fin = function (t0, titre, etiquette, credits) {
    F.scene({ id: 'fin', t0, t1: F.FIN, fonduEntree: 1.2, fonduFin: 0.01, dessine(c, s) {
      texte(c, titre, F.W / 2, F.ZONE / 2 - 20, { police: 'cormorant', poids: 600, taille: 110, lueur: 14, prog: sortie(s.u / 1.6) });
      texte(c, etiquette, F.W / 2, F.ZONE / 2 + 44, { police: 'mono', taille: 24, espace: 5, couleur: COUL.creme, alpha: lisse((s.u - 1) / 0.8) });
      credits.forEach((l, k) => texte(c, l, F.W / 2, F.ZONE - 74 + k * 36, { police: 'mono', taille: 24, espace: 1.5, couleur: 'rgba(255,255,255,0.6)', alpha: lisse((s.u - 2.4 - k * 0.3) / 0.8) }));
    } });
  };

  /* LE PAS RÉGLÉ SUR LE CHEMIN : la phase de la marche se déduit de la distance parcourue
     (en pixels, pour une personne de hauteur h), jamais du temps ; ainsi le pied d'appui reste
     planté au sol pendant que le corps passe au-dessus de lui, et une personne arrêtée ne
     marche pas sur place. Dans le cycle (0 → 2), chaque pied porte le corps pendant une unité
     de phase et recule alors de FOULEE ; on inverse ce recul, tabulé, pour que le pied ne
     glisse pas. dist est compté dans le sens où la personne regarde. */
  const TABLE_PAS = (() => { const T = []; for (let k = 0; k <= 40; k++) { const f = 0.5 + k / 40; T.push([f, squelette(C.POSES.marche, f, C.L).jp.talon[0]]); } return T; })();
  const FOULEE = TABLE_PAS[0][1] - TABLE_PAS[40][1];
  /* à la phase 1, les deux pieds sont joints : la marche part de là */
  const JOINTS = (TABLE_PAS[0][1] - TABLE_PAS[20][1]) / FOULEE;
  /* un enfant a les jambes plus courtes : son pas aussi */
  const PAS_ENFANT = (LE.cuisse + LE.tibia) / (C.L.cuisse + C.L.tibia);
  /* o.total (la longueur du trajet) : la foulée s'ajuste un peu pour qu'il compte un nombre
     entier de pas, et la personne s'arrête les pieds joints ; o.enfant : le pas d'un enfant */
  C.pas = function (dist, h, o = {}) {
    let f = FOULEE * h * (o.enfant ? PAS_ENFANT : 1);
    if (o.total > 0) f = o.total / Math.max(1, Math.round(o.total / f));
    const D = Math.max(0, dist) / f + JOINTS, n = Math.floor(D), r = D - n, cible = TABLE_PAS[0][1] - r * FOULEE;
    let k = 0; while (k < 39 && TABLE_PAS[k + 1][1] > cible) k++;
    const [f0, x0] = TABLE_PAS[k], [f1, x1] = TABLE_PAS[k + 1], ph = f0 + (f1 - f0) * (x0 === x1 ? 0 : (x0 - cible) / (x0 - x1));
    return (((ph + n) % 2) + 2) % 2;
  };
  window.C = C;
})();
