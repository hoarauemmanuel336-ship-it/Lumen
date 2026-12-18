/* ════════════════════════════════════════════════════════════════════
   MAIN 4 · « Dieu est amour » · « Au-delà de tout, au plus intime de
   tout » · « Synthèse » (787,95 → 1156 s)
   ════════════════════════════════════════════════════════════════════
   Chaque partie a une scène de la source (la lumière de Celui qui est),
   qui la promène d'une scène à l'autre sans jamais la faire disparaître
   ni doubler ; les scènes posent par-dessus ce qu'elles racontent.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM, C = window.C;
  const { clamp, mix, lisse, sortie, elan, doux, fenetre, texte, trace, bezier, cercle, lueur, COUL, CREME_RGB } = F;
  const W = F.W, ZONE = F.ZONE, CR = COUL.creme, AT = COUL.attenue;
  const T5 = 787.95, T6 = 969.13, T7 = 1082.15;
  const Q = (p, ap) => F.quand(p, ap), QF = (p, ap) => F.finDe(p, ap);
  const vient = (t, a, d = 0.7) => lisse((t - a) / d);
  const part = (t, b, d = 0.7) => 1 - lisse((t - b) / d);
  const ent = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

  /* ─────────────── OUTILS DE DESSIN ───────────────
     Les personnages et les reliefs sont des formes pleines : chacune se
     remplit de noir avant d'être tracée, pour cacher ce qui est derrière
     elle, comme dans une scène réelle. */
  function chemin(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); }
  function forme(c, pts, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, pr = o.prog == null ? 1 : o.prog;
    if (a <= 0.002 || pr <= 0) return;
    if (o.fond !== false) { c.save(); c.globalAlpha *= a * lisse(pr * 1.6 - 0.3); chemin(c, pts); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore(); }
    trace(c, o.ouvert ? pts.slice(o.ouvert) : pts.concat([pts[0]]), pr, { epaisseur: o.ep || 2, couleur: o.couleur || COUL.blanc, alpha: a, lueur: o.lueur == null ? 7 : o.lueur, pointille: o.pointille });
  }
  /* Catmull-Rom : une ligne douce qui passe par chaque point */
  function douce(p, n = 8) {
    if (p.length < 3) return p.slice();
    const out = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(i - 1, 0)], b = p[i], d = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
      for (let k = 1; k <= n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * (2 * b[0] + (-a[0] + d[0]) * t + (2 * a[0] - 5 * b[0] + 4 * d[0] - e[0]) * t2 + (-a[0] + 3 * b[0] - 3 * d[0] + e[0]) * t3),
                  0.5 * (2 * b[1] + (-a[1] + d[1]) * t + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t2 + (-a[1] + 3 * b[1] - 3 * d[1] + e[1]) * t3)]);
      }
    }
    return out;
  }
  /* un membre : le contour d'une ligne épaisse qui s'amincit, bouts arrondis */
  function membre(p, w0, w1) {
    const N = p.length, L = [], R = [];
    const nrm = i => { const a = p[Math.max(i - 1, 0)], b = p[Math.min(i + 1, N - 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
    for (let i = 0; i < N; i++) { const [tx, ty] = nrm(i), w = mix(w0, w1, i / (N - 1)) / 2; L.push([p[i][0] - ty * w, p[i][1] + tx * w]); R.push([p[i][0] + ty * w, p[i][1] - tx * w]); }
    const cap = (i, w, s) => { const [tx, ty] = nrm(i), out = []; for (let k = 1; k < 8; k++) { const th = k / 8 * Math.PI; const nx = -ty * Math.cos(th) + s * tx * Math.sin(th), ny = tx * Math.cos(th) + s * ty * Math.sin(th); out.push([p[i][0] + nx * w * s, p[i][1] + ny * w * s]); } return out; };
    const out = L.concat(cap(N - 1, w1 / 2, 1), R.reverse(), cap(0, w0 / 2, -1));
    /* pour un contour ouvert au départ : on trace de L[1] jusqu'à R[1] */
    out.ouvert = [1, out.length - 7 - 1];
    return out;
  }
  /* trace le contour d'un membre sans son bout de départ, caché dans le corps */
  function membreOuvert(c, pts, o) {
    const a = o.alpha == null ? 1 : o.alpha, pr = o.prog == null ? 1 : o.prog; if (a <= 0.002 || pr <= 0) return;
    c.save(); c.globalAlpha *= a * lisse(pr * 1.6 - 0.3); chemin(c, pts); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore();
    trace(c, pts.slice(1, pts.ouvert[1] + 1), pr, { epaisseur: o.ep || 2, couleur: o.couleur || COUL.blanc, alpha: a, lueur: o.lueur == null ? 7 : o.lueur });
  }
  /* une tête de profil (regard vers +x) : crâne, front, nez, lèvres, menton */
  function tete(cx, cy, r, sens = 1, incl = 0) {
    const pts = [], g = (a, c0, w, h) => h * Math.exp(-Math.pow((a - c0) / w, 2));
    for (let k = 0; k < 64; k++) {
      const a = -Math.PI + k / 64 * 2 * Math.PI; /* 0 = devant, positif = vers le bas */
      let rr = 1 + g(a, -0.4, 0.22, 0.04) + g(a, 0.1, 0.08, 0.27) - g(a, 0.27, 0.05, 0.06) + g(a, 0.42, 0.06, 0.05) + g(a, 0.78, 0.15, 0.07) - g(a, 1.3, 0.3, 0.1);
      const x = Math.cos(a) * r * 0.84 * rr, y = Math.sin(a) * r * rr;
      const xr = x * Math.cos(incl) - y * Math.sin(incl), yr = x * Math.sin(incl) + y * Math.cos(incl);
      pts.push([cx + sens * xr, cy + yr]);
    }
    return pts;
  }
  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

  /* ─── UNE PERSONNE DE PROFIL ───
     J : les articulations, en unités de la taille H, pieds en (0, 0),
     regard vers +x (o.sens = -1 la tourne vers la gauche). Le corps tient
     ensemble : le cou sort des épaules, le bras part de l'épaule, la main
     le prolonge ; la tunique tombe des épaules jusqu'à l'ourlet ; les
     pieds reposent sur le sol. */
  function personne(c, x, y, H, J, o = {}) {
    const s = o.sens || 1, P = ([a, b]) => [x + s * a * H, y + b * H];
    const a0 = o.alpha == null ? 1 : o.alpha, pr = o.prog == null ? 1 : o.prog, coul = o.couleur || COUL.blanc;
    const ek = J.ek || 1, rT = (J.rTete || 0.062) * H;
    const op = (k) => ({ alpha: a0, prog: clamp(pr * 2.2 - k * 0.25), couleur: coul, ep: o.ep || 2, lueur: o.lueur });
    const bras = (S, E, M, k) => {
      /* le bras naît de l'épaule : son contour part près du cou et suit l'arrondi de l'épaule, sans entaille */
      const u0 = [S[0] - u[0] * 0.035, S[1] - u[1] * 0.035];
      membreOuvert(c, membre(douce([P([S[0] - u[0] * 0.05, S[1] - u[1] * 0.05]), P(u0), P(S), P(E), P(M)], 6), 0.06 * H * ek, 0.036 * H * ek), op(k));
      const [ex, ey] = P(E);
      /* la main : une paume allongée dans le prolongement de l'avant-bras, le pouce marqué */
      const [mx, my] = P(M), b = Math.atan2(my - ey, mx - ex), lm = 0.03 * H * ek, wm = 0.017 * H * ek, main = [];
      for (let q = 0; q < 20; q++) { const a = q / 20 * Math.PI * 2; const u = Math.cos(a) * lm, w = Math.sin(a) * wm * (1 + 0.25 * Math.max(0, Math.sin(a))); main.push([mx + Math.cos(b) * (u + lm * 0.6) - Math.sin(b) * w, my + Math.sin(b) * (u + lm * 0.6) + Math.cos(b) * w]); }
      forme(c, douce(main, 2), op(k));
    };
    const jambe = (G, K, A, T, k) => {
      /* sous l'ourlet seulement : le bas de la jambe et le pied */
      const yo = J.ourlet, t = clamp((yo - G[1]) / Math.max(1e-6, K[1] - G[1]));
      const debut = K[1] < yo ? [mix(K[0], A[0], clamp((yo - K[1]) / (A[1] - K[1]))), yo] : [mix(G[0], K[0], t), yo];
      const pts = K[1] < yo ? [debut, [mix(debut[0], A[0], 0.5), mix(debut[1], A[1], 0.5)], A] : [debut, K, A];
      const d0 = [pts[0][0], pts[0][1] - 0.03];
      membreOuvert(c, membre(douce([P(d0), P(pts[0]), P(pts[1]), P(pts[2])], 5), 0.048 * H * ek, 0.032 * H * ek), op(k));
      /* le pied : talon, cou-de-pied, orteils, posé à plat ; une sandale */
      const L = T[0] - A[0];
      forme(c, douce([P([A[0] - 0.016, A[1] + 0.002]), P([A[0] - 0.024, T[1] - 0.012]), P([A[0] - 0.016, T[1]]), P([T[0] - 0.01, T[1]]), P([T[0], T[1] - 0.008]), P([T[0] - L * 0.35, T[1] - 0.02]), P([A[0] + 0.018, A[1] + 0.006])], 4), op(k));
    };
    const u = (() => { const dx = J.H[0] - J.S[0], dy = J.H[1] - J.S[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; })();
    if (J.main2) bras(J.S2 || J.S, J.coude2, J.main2, 0);
    if (J.cheville2) jambe(J.H, J.genou2, J.cheville2, J.orteil2, 0);
    if (J.cheville) jambe(J.H, J.genou, J.cheville, J.orteil, 0.2);
    /* la tunique, des épaules à l'ourlet */
    const S = J.S, Hh = J.H, dx = Hh[0] - S[0], dy = Hh[1] - S[1], L = Math.hypot(dx, dy);
    let v = [-u[1], u[0]]; if (v[0] < 0) v = [-v[0], -v[1]];
    const at = (k, d) => [S[0] + u[0] * L * k + v[0] * d, S[1] + u[1] * L * k + v[1] * d];
    const pe = J.poitrine || 0.07, dos = J.dos || 0.06;
    const yo = J.ourlet, fl = J.evase || 0.085;
    const avant = J.avantOurlet != null ? J.avantOurlet : Hh[0] + fl, arriere = J.arriereOurlet != null ? J.arriereOurlet : Hh[0] - fl * 0.85;
    const tun = douce([at(-0.05, 0.03), at(0.12, pe), at(0.42, pe * 0.85), at(0.75, pe * 0.8), at(1, pe * 0.85), [mix(at(1, pe)[0], avant, 0.8), mix(Hh[1], yo, 0.5)], [avant, yo - 0.012], [avant + 0.002, yo],
      [avant - 0.02, yo + 0.003], [mix(avant, arriere, 0.5), yo + 0.004], [arriere + 0.02, yo + 0.003], [arriere - 0.002, yo], [arriere, yo - 0.012], [mix(at(1, -dos)[0], arriere, 0.5), mix(Hh[1], yo, 0.5)], at(1, -dos * 1.15), at(0.6, -dos * 0.9), at(0.15, -dos), at(-0.06, -dos * 0.6)], 6);
    forme(c, tun.map(P), op(0.4));
    if (J.ceinture !== false) trace(c, douce([at(0.78, -dos * 0.95), at(0.8, 0), at(0.78, pe * 0.8)], 6).map(P), clamp(pr * 2.2 - 0.6), { epaisseur: 1.3, couleur: coul, alpha: a0 * 0.6, lueur: 0 });
    /* le cou et la tête */
    const T = J.tete;
    membreOuvert(c, membre([P(at(0.03, 0.005)), P(T)], 0.058 * H * (J.ekCou || 1), 0.05 * H * (J.ekCou || 1)), op(0.5));
    const th = tete(...P(T), rT, s, J.incl || 0);
    const oeil = () => { const q = rot([rT / H * 0.5, -rT / H * 0.22], J.incl || 0), e = P([T[0] + q[0], T[1] + q[1]]); c.save(); c.globalAlpha *= a0 * clamp(pr * 2.2 - 1); c.fillStyle = coul; c.beginPath(); c.arc(e[0], e[1], Math.max(1.6, rT * 0.075), 0, 7); c.fill(); c.restore(); };
    if (o.voile) {
      /* le voile : il couvre le crâne, encadre le visage et tombe dans le dos */
      const R = J.rTete || 0.062, inc = J.incl || 0, pt = (a, k) => { const q = rot([Math.cos(a) * R * k * 0.9, Math.sin(a) * R * k], inc); return [T[0] + q[0], T[1] + q[1]]; };
      forme(c, th, op(0.6));
      const vo = douce([pt(-0.55, 1.12), pt(-1.4, 1.22), pt(-2.3, 1.22), pt(-2.9, 1.2), at(0.05, -dos * 1.5), at(0.45, -dos * 1.45), at(0.62, -dos * 1.2), at(0.3, -dos * 0.5), at(0.02, 0.0), pt(2.3, 0.95), pt(1.6, 0.85), pt(-0.2, 0.98)], 6);
      forme(c, vo.map(P), op(0.65)); oeil();
    } else {
      forme(c, th, op(0.6));
      /* cheveux et barbe courte, comme on les portait */
      const R = J.rTete || 0.062, inc = J.incl || 0, pt = (a, k) => { const q = rot([Math.cos(a) * R * k * 0.86, Math.sin(a) * R * k], inc); return P([T[0] + q[0], T[1] + q[1]]); };
      trace(c, [-0.7, -1.2, -1.8, -2.4, -2.9, 2.75].map(a => pt(a, 1.04)), clamp(pr * 2.2 - 0.8), { epaisseur: 1.4, couleur: coul, alpha: a0 * 0.7, lueur: 0 });
      if (o.barbe) {
        forme(c, douce([pt(0.52, 1.02), pt(0.72, 1.12), pt(0.95, 1.3), pt(1.2, 1.2), pt(1.5, 1.04), pt(1.85, 0.96), pt(1.7, 0.86), pt(1.35, 0.9), pt(1.05, 0.94), pt(0.75, 0.93)], 4), op(0.7));
        [[1.0, 1.0, 1.18], [1.25, 0.96, 1.1], [0.8, 0.98, 1.1]].forEach(([a, r0, r1]) => trace(c, [pt(a, r0), pt(a + 0.05, r1)], clamp(pr * 2.2 - 1), { epaisseur: 1, couleur: coul, alpha: a0 * 0.5, lueur: 0 }));
      }
      oeil();
    }
    if (o.avantBras) o.avantBras(P);
    if (J.main) bras(J.S, J.coude, J.main, 0.7);
    return { P };
  }

  /* ─── LA SOURCE DE CHAQUE PARTIE ───
     clés : [t, x, y, r, force] ; la source glisse d'une place à l'autre. */
  function pisteSource(id, t0, t1, cles, extra) {
    F.scene({ id, t0, t1, fondu: 0.8, dessine(c, s) {
      const [X, Y, R, Fo0] = placeSource(cles, s.t);
      const o = extra ? extra(s.t, X, Y) || {} : {};
      const Fo = Fo0 * (o.part == null ? 1 : o.part); delete o.part;
      if (Fo <= 0.002) return;
      if (o.halo) { lueur(c, X, Y, 330, CREME_RGB, 0.16 * Fo); delete o.halo; }
      C.source(c, X, Y, R, s.t, Object.assign({ force: Fo, nombre: 22 }, o));
    } });
  }
  /* la place de la source à l'instant t (même calcul que la piste) */
  function placeSource(cles, t) {
    let k = 0; while (k < cles.length - 1 && t >= cles[k + 1][0]) k++;
    const v = cles[k], w = cles[k + 1]; if (!w) return [v[1], v[2], v[3], v[4]];
    const m = lisse(ent(t, w[0] - (w[5] || 1.6), w[0]));
    return [mix(v[1], w[1], m), mix(v[2], w[2], m), mix(v[3], w[3], m), mix(v[4], w[4], m)];
  }
  /* une étiquette mono, à la manière des références */
  const etiquette = (c, s, x, y, o = {}) => texte(c, s, x, y, Object.assign({ police: 'mono', taille: 24, espace: 4, couleur: CR }, o));
  /* la place de chaque mot d'une citation affichée par FILM.citation */
  function motsCitation(c, o) {
    const taille = o.taille || 42, max = o.largeur || 1300, inter = o.interligne || taille * 1.42;
    const L = o._lignes || F.lignes(c, o.texte, max, { police: 'literata', taille });
    const hautTotal = L.length * inter + (o.ref ? inter * 0.9 : 0);
    const y0 = (o.y != null ? o.y : ZONE / 2) - hautTotal / 2 + taille, x = o.x != null ? o.x : W / 2, out = [];
    c.save(); c.font = F.police(taille, 'literata', 400, o.italique !== false);
    L.forEach((ligne, li) => { const lw = c.measureText(ligne).width; let xx = x - lw / 2; for (const m of ligne.split(' ')) { const w = c.measureText(m).width; out.push({ m, x: xx, y: y0 + li * inter, w }); xx += c.measureText(m + ' ').width; } });
    c.restore(); return out;
  }
  /* un voile noir aux bords doux, posé derrière un texte pour que les tracés ne traversent pas ses lettres */
  function voile(c, x, y, w, h, a = 1, flou = 26) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.filter = 'blur(' + flou + 'px)'; c.fillStyle = '#000'; c.fillRect(x - w / 2, y - h / 2, w, h); c.filter = 'none'; c.restore(); }
  /* une citation qui paraît, reste le temps d'être lue, puis s'en va */
  function citer(c, t, o, a, b) { const al = fenetre(t, a, b, 0.6, 0.8); if (al <= 0) return; o.alpha = al * (o.force == null ? 1 : o.force); F.citation(c, t, o); }


  /* ─────────────── LES PERSONNAGES ───────────────
     Toutes les tailles en unités de la taille de l'homme adulte (H). */
  /* le père, penché, qui tient les deux mains de son enfant */
  /* penché en avant depuis les hanches, les genoux un peu pliés : les hanches reculent, les pieds restent sous le poids du corps */
  const PERE = { H: [-0.05, -0.47], S: [0.15, -0.71], tete: [0.25, -0.82], incl: 0.6,
    genou: [0.065, -0.26], cheville: [0.05, -0.04], orteil: [0.155, 0], genou2: [0.0, -0.25], cheville2: [-0.045, -0.04], orteil2: [0.055, 0],
    coude: [0.21, -0.57], main: [0.36, -0.46], S2: [0.14, -0.71], coude2: [0.23, -0.58], main2: [0.38, -0.47], ourlet: -0.15, poitrine: 0.065, dos: 0.06,
    avantOurlet: 0.095, arriereOurlet: -0.13 };
  /* l'enfant d'un an : une tête pour quatre, les bras levés tenus par son père, un pas en avant */
  const ENFANT = { H: [0, -0.42], S: [-0.01, -0.7], tete: [0.01, -0.86], rTete: 0.118, incl: -0.1, ek: 1.45,
    genou: [0.08, -0.22], cheville: [0.1, -0.035], orteil: [0.19, 0], genou2: [-0.03, -0.21], cheville2: [-0.09, -0.035], orteil2: [-0.01, 0],
    coude: [-0.07, -0.88], main: [-0.17, -1.0], coude2: [-0.05, -0.89], main2: [-0.13, -1.02], ourlet: -0.25, poitrine: 0.11, dos: 0.1, evase: 0.13 };
  /* l'époux et l'épouse qui se reprennent la main */
  const EPOUX = { H: [0, -0.52], S: [0.0, -0.81], tete: [0.015, -0.935], incl: 0.08,
    genou: [0.03, -0.28], cheville: [0.02, -0.04], orteil: [0.12, 0], genou2: [-0.02, -0.28], cheville2: [-0.04, -0.04], orteil2: [0.06, 0],
    coude: [0.09, -0.63], main: [0.21, -0.53], coude2: [0.0, -0.66], main2: [0.01, -0.5], ourlet: -0.1, evase: 0.07 };
  const EPOUSE = { H: [0, -0.52], S: [0.0, -0.81], tete: [0.02, -0.935], incl: 0.12,
    genou: [0.06, -0.27], cheville: [0.06, -0.04], orteil: [0.16, 0], genou2: [-0.03, -0.27], cheville2: [-0.09, -0.05], orteil2: [-0.01, 0],
    coude: [0.09, -0.64], main: [0.2, -0.575], coude2: [0.0, -0.66], main2: [0.02, -0.5], ourlet: -0.045, poitrine: 0.065, dos: 0.055 };
  const BIENHEUREUX = Object.assign({}, EPOUX, { incl: -0.35, coude: [0.06, -0.64], main: [0.15, -0.6], coude2: [0.05, -0.645], main2: [0.16, -0.62] });
  function pereEtEnfant(c, x, y, H, prog, o = {}) {
    personne(c, x, y, H, PERE, { sens: -1, prog, alpha: o.alpha, couleur: o.couleur });
    personne(c, x - 0.46 * H, y, H * 0.43, ENFANT, { sens: -1, prog: clamp(prog * 1.3 - 0.3), alpha: o.alpha, couleur: o.couleur });
  }
  const mixJ = (A, B, u) => { const R = {}; for (const k in A) R[k] = Array.isArray(A[k]) && Array.isArray(B[k]) ? A[k].map((v, i) => mix(v, B[k][i], u)) : (typeof A[k] === 'number' && typeof B[k] === 'number' ? mix(A[k], B[k], u) : A[k]); return R; };
  const EPOUX_ATTEND = Object.assign({}, EPOUX, { coude: [0.0, -0.655], main: [0.025, -0.5] });
  const EPOUSE_MARCHE = Object.assign({}, EPOUSE, { incl: 0.42, coude: [0.01, -0.66], main: [0.03, -0.5] });
  function epoux(c, x, y, H, prog, o = {}) {
    if (o.retour != null) {
      /* l'épouse revient de la droite, tête baissée ; il lui tend la main et la prend */
      const r = lisse(o.retour), m = lisse(o.main || 0);
      personne(c, x, y, H, mixJ(EPOUX_ATTEND, EPOUX, m), { sens: 1, prog, alpha: o.alpha, couleur: o.couleur });
      personne(c, x + 0.39 * H + 0.55 * H * (1 - r), y, H * 0.93, mixJ(EPOUSE_MARCHE, EPOUSE, lisse(o.prise || 0)), { sens: -1, prog: 1, voile: true, alpha: (o.alpha == null ? 1 : o.alpha) * lisse(r * 2.5), couleur: o.couleur });
      return;
    }
    personne(c, x, y, H, EPOUX, { sens: 1, prog, alpha: o.alpha, couleur: o.couleur });
    personne(c, x + 0.39 * H, y, H * 0.93, EPOUSE, { sens: -1, prog: clamp(prog * 1.3 - 0.3), voile: true, alpha: o.alpha, couleur: o.couleur });
  }
  /* la mère assise sur un banc de pierre, qui serre contre elle l'enfant emmailloté */
  const MERE = { H: [0, -0.31], S: [0.035, -0.6], tete: [0.095, -0.7], incl: 0.55, ourlet: -0.3, poitrine: 0.07, dos: 0.06,
    coude: [0.075, -0.44], main: [0.2, -0.5], evase: 0.05, ceinture: false };
  function mere(c, x, y, H, prog, o = {}) {
    const s = o.sens || -1, P = ([a, b]) => [x + s * a * H, y + b * H], a0 = o.alpha == null ? 1 : o.alpha, coul = o.couleur;
    const op = k => ({ alpha: a0, prog: clamp(prog * 2.2 - k * 0.25), couleur: coul });
    /* le banc */
    forme(c, [[-0.14, -0.25], [0.12, -0.25], [0.12, 0], [-0.14, 0]].map(P), op(0));
    /* les pieds, sous la robe */
    forme(c, douce([[0.25, -0.06], [0.24, -0.012], [0.25, 0], [0.36, 0], [0.35, -0.02], [0.3, -0.05]], 4).map(P), op(0.1));
    /* la robe sur les genoux, qui tombe jusqu'aux chevilles */
    forme(c, douce([[-0.07, -0.37], [0.06, -0.345], [0.19, -0.335], [0.27, -0.315], [0.285, -0.2], [0.305, -0.055], [0.23, -0.045], [0.16, -0.055], [0.15, -0.19], [0.12, -0.245], [-0.06, -0.255], [-0.08, -0.31]], 5).map(P), op(0.2));
    personne(c, x, y, H, MERE, { sens: s, prog, voile: true, alpha: a0, couleur: coul, avantBras: () => {
      /* l'enfant, droit contre sa poitrine, la tête au creux de son cou ; une main le porte, l'autre bras l'entoure */
      const lange = []; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; const q = rot([Math.cos(a) * 0.05, Math.sin(a) * 0.088], -0.12); lange.push([0.152 + q[0], -0.49 + q[1]]); }
      forme(c, lange.map(P), op(0.8));
      trace(c, douce([[0.118, -0.535], [0.16, -0.5], [0.196, -0.455]], 5).map(P), clamp(prog * 2.2 - 1.1), { epaisseur: 1.2, alpha: a0 * 0.5, lueur: 0, couleur: coul });
      trace(c, douce([[0.112, -0.47], [0.15, -0.44], [0.18, -0.415]], 5).map(P), clamp(prog * 2.2 - 1.1), { epaisseur: 1.2, alpha: a0 * 0.5, lueur: 0, couleur: coul });
      forme(c, cercle(...P([0.152, -0.604]), 0.035 * H, 24), op(0.9));
      /* la main qui le porte, sous lui */
      forme(c, douce([[0.12, -0.405], [0.15, -0.395], [0.185, -0.4], [0.19, -0.412], [0.15, -0.415]], 4).map(P), op(1));
    } });
  }

  /* ═══════════════ PARTIE 5 · DIEU EST AMOUR (787,95 → 968,79) ═══════════════ */
  /* un rayon de lumière, d'un point à un autre, qui s'avance jusqu'à prog */
  function rayon(c, x0, y0, x1, y1, prog, o = {}) {
    if (prog <= 0) return; const rgb = o.creme ? CREME_RGB : '255,255,255', a = o.alpha == null ? 1 : o.alpha;
    const ex = mix(x0, x1, clamp(prog)), ey = mix(y0, y1, clamp(prog));
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(${rgb},${0.7 * a})`); g.addColorStop(1, `rgba(${rgb},${0.35 * a})`);
    c.strokeStyle = g; c.lineWidth = o.ep || 2.4; c.shadowColor = `rgb(${rgb})`; c.shadowBlur = o.lueur == null ? 12 : o.lueur; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(ex, ey); c.stroke();
    if (o.impulsions) for (let q = 0; q < 3; q++) { const u = (o.t * 0.5 + q / 3) % 1; if (u < prog) lueur(c, mix(x0, x1, u), mix(y0, y1, u), 22, rgb, 0.4 * a * o.impulsions * Math.sin(u * Math.PI)); }
    c.restore();
  }
  /* une nappe de lumière qui descend de la source et s'élargit sur ce qu'elle éclaire */
  function nappe(c, sx, sy, x, y, demi, force, rgb = '255,255,255') {
    if (force <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(sx, sy, x, y); g.addColorStop(0, `rgba(${rgb},${force * 2})`); g.addColorStop(0.5, `rgba(${rgb},${force})`); g.addColorStop(1, `rgba(${rgb},${force * 0.35})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(sx - 6, sy); c.lineTo(sx + 6, sy); c.lineTo(x + demi, y); c.lineTo(x - demi, y); c.closePath(); c.fill(); c.restore();
  }
  /* un mot hébreu, posé (Frank Ruhl Libre, sans points-voyelles) */
  function hebreu(c, s, x, y, taille, o = {}) {
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.font = '500 ' + taille + 'px "Frank Ruhl Libre", serif';
    c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = o.couleur || COUL.blanc;
    c.shadowColor = o.couleur || '#fff'; c.shadowBlur = o.lueur == null ? 14 : o.lueur; c.fillText(s, x, y); c.restore();
  }
  /* un texte qui passe du blanc à la crème (k de 0 à 1) */
  function texteK(c, s, x, y, k, o) {
    if (k < 1) texte(c, s, x, y, Object.assign({}, o, { couleur: o.couleur || COUL.blanc, alpha: (o.alpha == null ? 1 : o.alpha) * (1 - k) }));
    if (k > 0) texte(c, s, x, y, Object.assign({}, o, { couleur: CR, alpha: (o.alpha == null ? 1 : o.alpha) * k }));
  }

  (function () {
    const a = T5;
    const I = {
      cit1: Q('Celui qui n’aime pas', a), fin1: QF('car Dieu est amour', a), pourJean: Q('Pour Jean', a),
      don: Q('le don du Fils', a), cit2: Q('Car Dieu a tant aimé', a), donne: Q('donné son Fils unique', a), fin2: QF('ait la vie éternelle', a),
      mesure: Q('L’amour se mesure', a), intime: Q('plus intime', a), donneB: Q('et Dieu donne ce', a),
      ancien: Q('L’Ancien Testament', a), hessed: Q('hessed', a), amourMot: Q('par «\u00a0amour\u00a0»', a), alliance: Q('l’amour de l’alliance', a),
      parole: Q('tient parole', a), manque: Q('même quand l’autre manque', a), rahamim: Q('le mot rahamim', a), tendre1: Q('la «\u00a0tendresse\u00a0»', a),
      vient: Q('vient du mot', a), sein: Q('sein maternel', a), mere: Q('c’est la tendresse d’une mère', a),
      proclame: Q('Quand Dieu proclame', a), nom: Q('son Nom devant Moïse', a), moise: Q('devant Moïse', a), cit3: Q('Le Seigneur passa devant lui', a), passa: Q('passa devant lui et', a),
      tendre2: Q('plein de tendresse et', a), amour2: Q('riche en amour', a), fin3: QF('en fidélité', a),
      pourquoi: Q('Pourquoi Dieu a-t-il choisi', a), cit4: Q('Si le Seigneur s’est attaché', a), nombreux: Q('plus nombreux', a),
      petit: Q('le plus petit de tous', a), aime: Q('le Seigneur vous aime', a), fin4: QF('juré à vos pères', a),
      prophetes: Q('Les prophètes', a), pere: Q('d’un père qui apprend', a), epoux: Q('d’un époux', a), reprend: Q('qui reprend son épouse', a),
      isaie: Q('Par la bouche d’Isaïe', a), cit5: Q('Quand les montagnes', a), ecart: Q('s’écarteraient', a), ebranle: Q('s’ébranleraient', a),
      monAmour: Q('mon amour ne s’écartera', a), alliance2: Q('mon Alliance de paix', a), fin5: QF('plein de tendresse pour toi', a),
      nous: Q('Nous aimons ce qui est bon', a), dieuLui: Q('Dieu, lui, n’aime pas', a), bonnes: Q('elles sont bonnes parce', a), finH: QF('parce qu’il les aime', a),
      rencontre: Q('rencontre notre misère', a), miseri: Q('de la miséricorde', a), latin: Q('Le mot vient du latin', a), miser: Q('miser', a),
      malheureux: Q('malheureux', a), cor: Q('et cor', a), coeur: Q('«\u00a0cœur\u00a0»', a), sienne: Q('qui fait sienne', a), finI: QF('la misère de l’autre', a),
      justice: Q('sa justice', a), donneJ: Q('qui donne à chaque créature', a), misJ: Q('et sa miséricorde', a), volonte: Q('une seule volonté', a),
      rejoignent: Q('se rejoignent à la Croix', a), cit6: Q('Amour et vérité', a), fin6: QF('paix s’embrassent', a),
      amEt: Q('un amour éternel', a), avant: Q('Avant toute créature', a), pereFils: Q('le Père aime le Fils', a), finPF: QF('dans l’Esprit', a),
      porte: Q('Le Dieu unique porte', a), finK: QF('vues d’ensemble présentent', a),
    };
    /* la source : au sommet, puis au-dessus du monde ; elle passe devant
       Moïse, se tient au-dessus d'Israël, puis revient au centre, seule */
    const SRC = [
      [791.0, 960, 200, 34, 0], [792.5, 960, 200, 34, 1, 1.5], [803.0, 960, 105, 28, 1, 1.8],
      [I.moise + 0.6, 960, 105, 28, 1], [I.moise + 2.4, 2160, 470, 28, 1, 1.8], [I.passa + 2.0, -240, 470, 28, 1, 2.2], [I.passa + 4.6, 960, 92, 28, 1, 2.4],
      [870.8, 767, 40, 20, 1, 2.2], [888.4, 960, 105, 28, 1, 1.8],
      [I.dieuLui + 0.5, 1240, 150, 28, 1, 1.6], [924.4, 1560, 110, 28, 1, 1.4], [934.8, 960, 105, 28, 1, 1.4],
      [I.amEt + 0.9, 960, 330, 44, 1, 2.4],
    ];
    /* pendant le Sinaï, la scène dessine elle-même la source, devant le rocher */
    const devantRoc = t => fenetre(t, I.proclame + 0.6, 868.0, 0.8, 0.8);
    pisteSource('m4-source5', 791.0, 967.6, SRC, t => ({ part: 1 - devantRoc(t) }));
    const src = t => placeSource(SRC, t);

    /* A · le sommet : les chemins parcourus convergent vers la source */
    const cheminsA = [240, 640, 1280, 1680].map((x0, k) => bezier([[x0, 900], [x0 + (k < 2 ? 60 : -60), 640], [mix(x0, 960, 0.75), 430], [960, 228]], 30));
    const cit1 = { texte: '«\u00a0Celui qui n’aime pas n’a pas connu Dieu, car Dieu est amour.\u00a0»', ref: '1 Jean 4:8', debut: 'Celui qui n’aime pas', apres: a, y: 590, taille: 46, largeur: 1560 };
    F.scene({ id: 'm4-sommet', t0: 791.0, t1: 801.3, fondu: 0.8, dessine(c, s) {
      const t = s.t;
      cheminsA.forEach((p, k) => trace(c, p, sortie(ent(t, 791.1 + k * 0.25, 793.3 + k * 0.25)), { epaisseur: 1.6, alpha: mix(0.5, 0.28, vient(t, I.cit1, 1.2)), lueur: 6 }));
      voile(c, 960, 588, 1640, 170, fenetre(t, I.cit1 - 0.4, 800.6, 0.6, 0.8));
      const k = vient(t, I.fin1 - 0.4, 1.1);
      voile(c, 960, 366, 640, 120, k);
      citer(c, t, cit1, I.cit1 - 0.3, 800.6);
      if (k > 0) texte(c, 'Dieu est amour', 960, 388, { police: 'cormorant', poids: 600, taille: 76, couleur: CR, prog: k, lueur: 10 + 10 * vient(t, I.pourJean, 1) });
    } });

    /* B · le don du Fils : un rayon descend vers le monde, la Croix s'y dresse */
    const R = 6000, terre = []; for (let x = -60; x <= 1980; x += 30) terre.push([x, 600 + R - Math.sqrt(R * R - (x - 960) * (x - 960))]);
    const cit2 = { texte: '«\u00a0Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne se perde pas, mais ait la vie éternelle.\u00a0»', ref: 'Jean 3:16', debut: 'Car Dieu a tant aimé', apres: a, y: 752, taille: 40, largeur: 1500 };
    F.scene({ id: 'm4-don', t0: 801.0, t1: 822.4, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t);
      trace(c, terre, sortie(ent(t, 801.2, 803.2)), { epaisseur: 1.8, alpha: 0.6, lueur: 8 });
      texte(c, 'LE MONDE', 1640, 612, { police: 'mono', taille: 24, espace: 4, couleur: AT, alpha: vient(t, 802.6) * part(t, I.cit2 + 1) });
      const pr = sortie(ent(t, I.don - 0.2, I.don + 0.9)), kc = vient(t, I.donneB + 0.3, 1.0);
      rayon(c, sx, sy + 10, 960, 598, pr, { alpha: 0.75, creme: kc > 0.5, impulsions: vient(t, I.mesure, 1), t });
      const pc = sortie(ent(t, I.don + 0.4, I.don + 2.2)), eclat = 1 + 0.5 * fenetre(t, I.donne, I.donne + 1.4, 0.4, 1.2);
      if (kc < 1) C.croix(c, 960, 600, 300, pc, { alpha: (1 - kc), lueur: 14 * eclat });
      if (kc > 0) { lueur(c, 960, 420, 260, CREME_RGB, 0.18 * kc); C.croix(c, 960, 600, 300, pc, { alpha: kc, couleur: CR, lueur: 22 }); }
      citer(c, t, cit2, I.cit2 - 0.3, 821.6);
    } });

    /* C · hessed et rahamim ; puis, en D, les deux mots montent dans les coins */
    const cit3 = { texte: '«\u00a0Le Seigneur passa devant lui et proclama\u00a0: “Le Seigneur, le Seigneur, Dieu plein de tendresse et de bienveillance, lent à la colère, riche en amour et en fidélité.”\u00a0»', ref: 'Exode 34:6', debut: 'Le Seigneur passa devant lui', apres: a, y: 720, taille: 38, largeur: 1500,
      _lignes: ['«\u00a0Le Seigneur passa devant lui et proclama\u00a0:', '“Le Seigneur, le Seigneur, Dieu plein de tendresse', 'et de bienveillance, lent à la colère, riche en amour et en fidélité.”\u00a0»'] };
    /* D · le Nom proclamé devant Moïse, dans la fente du rocher */
    const RG = C.graine(4321), bas = y => 562 - (562 - y) * 0.8;
    const anguleux = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { out.push(pts[i]); const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if (Math.hypot(x1 - x0, y1 - y0) > 50) out.push([mix(x0, x1, 0.5) + (RG() - 0.5) * 10, mix(y0, y1, 0.5) + (RG() - 0.5) * 12]); } out.push(pts[pts.length - 1]); return out; };
    /* la paroi : un massif de granit aux arêtes vives, qui descend en pente vers le sol de chaque côté */
    const roc = anguleux([[300, 562], [360, 520], [430, 500], [470, 450], [540, 430], [600, 380], [660, 360], [720, 300], [790, 282], [850, 240], [905, 226], [960, 214], [1010, 222], [1060, 250], [1130, 262], [1190, 300], [1260, 330], [1320, 370], [1400, 400], [1470, 450], [1540, 500], [1620, 562]].map(([x, y]) => [x, bas(y)]));
    /* la fente : une ouverture étroite dans la paroi, où un homme tient debout */
    const fente = [[944, 562], [941, 506], [945, 450], [951, 404], [958, 382], [965, 404], [975, 450], [981, 506], [984, 562]];
    const failles = [[[600, 380], [640, 450], [625, 520]], [[720, 300], [762, 380], [748, 430]], [[850, 240], [872, 330], [852, 420]], [[958, 382], [962, 320], [955, 262]], [[1060, 250], [1040, 330]], [[1190, 300], [1232, 400], [1212, 480]], [[1320, 370], [1352, 450]], [[480, 470], [530, 520]], [[1420, 420], [1440, 500]]].map(f => f.map(([x, y]) => [x, y < 382 ? bas(y) : y]));
    const eboulis = [[380, 562, 22], [520, 562, 15], [700, 562, 18], [1120, 562, 20], [1290, 562, 14], [1480, 562, 24]].map(([x, y, r]) => anguleux([[x - r, y], [x - r * 0.8, y - r * 0.6], [x - r * 0.1, y - r * 0.85], [x + r * 0.7, y - r * 0.55], [x + r, y]]));
    F.scene({ id: 'm4-nom', t0: I.proclame + 0.6, t1: 868.0, fondu: 0.8, dessine(c, s) {
      const t = s.t, pr = sortie(ent(t, I.proclame + 0.6, I.proclame + 2.6));
      /* le regard s'approche de la fente, jusqu'à ce que Moïse y tienne à sa taille (≈ 130 px) */
      const u = doux(ent(t, I.moise + 0.3, I.moise + 2.8)), z = mix(1, 3.9, u), ay = mix(562, 590, u);
      c.save(); c.translate(960, ay); c.scale(z, z); c.translate(-963, -562);
      if (window.MOISE && MOISE.fente) {
        /* le rocher fendu et Moïse, dessin de la main 2 (le même qu'à l'Horeb) */
        MOISE.fente(c, 960, 562, 330, Math.min(pr, 1), { t });
      } else {
        forme(c, roc, { prog: pr, ep: 2 / z });
        failles.forEach(f => trace(c, f, clamp(pr * 1.4 - 0.4), { epaisseur: 1.1 / z, alpha: 0.45, lueur: 0 }));
        forme(c, fente, { prog: clamp(pr * 1.4 - 0.4), ep: 1.6 / z });
        personne(c, 957, 560, 33, EPOUX, { sens: 1, prog: vient(t, I.nom + 0.4, 1.2), ep: 2 / z });
      }
      c.restore();
      etiquette(c, 'SINAÏ · MOÏSE DANS LA FENTE DU ROCHER', 960, 640, { taille: 24, espace: 3, couleur: AT, alpha: vient(t, I.nom + 0.8) * part(t, I.cit3 - 0.4) });
      /* la source, devant le rocher : elle passe devant Moïse à « passa devant lui » */
      const [sx, sy, sr] = src(t);
      C.source(c, sx, sy, sr, t, { nombre: 22 });
      /* le Nom, proclamé */
      voile(c, 960, 176, 420, 130, vient(t, I.nom, 1.0) * u);
      C.tetragramme(c, 960, 196, 80, sortie(ent(t, I.nom, I.nom + 1.4)), { couleur: CR });
      voile(c, 960, 730, 1720, 250, fenetre(t, I.cit3 - 0.6, 868.0, 0.6, 0.8) * u, 20);
      citer(c, t, cit3, I.cit3 - 0.3, 868.0);
    } });

    F.scene({ id: 'm4-mots-hebreux', t0: 825.6, t1: 868.0, fondu: 0.8, dessine(c, s) {
      const t = s.t, m = lisse(ent(t, I.proclame, I.proclame + 1.6));
      /* hessed */
      const hx = mix(520, 250, m), hy = mix(250, 92, m), ht = mix(104, 60, m), kH = vient(t, I.amour2, 0.6);
      if (m > 0) { voile(c, 250, 100, 330, 120, m); voile(c, 1670, 100, 400, 120, m); }
      hebreu(c, 'חסד', hx, hy, ht, { alpha: vient(t, I.hessed, 0.8), couleur: kH > 0.5 ? CR : COUL.blanc });
      texte(c, m < 0.5 ? 'hessed' : 'hessed · «\u00a0amour\u00a0»', hx, hy + mix(55, 40, m), { police: 'inter', italique: true, taille: mix(34, 24, m), alpha: vient(t, I.hessed + 0.4) * (m > 0 && m < 1 ? Math.abs(m - 0.5) * 2 : 1) });
      texte(c, '«\u00a0amour\u00a0»', 520, 345, { police: 'inter', taille: 28, alpha: 0.8 * vient(t, I.amourMot) * (1 - m) });
      etiquette(c, 'L’AMOUR DE L’ALLIANCE', 520, 388, { taille: 24, alpha: vient(t, I.alliance) * (1 - m) });
      /* rahamim, et le mot d'où il vient */
      const rx = mix(1330, 1670, m), ry = hy, kR = vient(t, I.tendre2, 0.6);
      hebreu(c, 'רחמים', rx, ry, ht, { alpha: vient(t, I.rahamim, 0.8), couleur: kR > 0.5 ? CR : COUL.blanc });
      texte(c, m < 0.5 ? 'rahamim' : 'rahamim · «\u00a0tendresse\u00a0»', rx, ry + mix(55, 40, m), { police: 'inter', italique: true, taille: mix(34, 24, m), alpha: vient(t, I.rahamim + 0.3) * (m > 0 && m < 1 ? Math.abs(m - 0.5) * 2 : 1) });
      texte(c, '«\u00a0tendresse\u00a0»', 1330, 345, { police: 'inter', taille: 28, alpha: 0.8 * vient(t, I.tendre1) * (1 - m) });
      hebreu(c, 'רחם', 1700, 256, 68, { alpha: vient(t, I.vient, 0.8) * (1 - m) });
      texte(c, 'rehem', 1700, 302, { police: 'inter', italique: true, taille: 28, alpha: vient(t, I.vient, 0.8) * (1 - m) });
      etiquette(c, 'LE SEIN MATERNEL', 1700, 340, { taille: 24, espace: 3, alpha: vient(t, I.sein) * (1 - m) });
      const pf = sortie(ent(t, I.vient + 0.3, I.vient + 1.3)) * (1 - m);
      if (pf > 0) { trace(c, [[1636, 236], [1468, 236]], pf, { epaisseur: 1.6, alpha: 0.7, lueur: 4 }); if (pf > 0.95) trace(c, [[1480, 228], [1466, 236], [1480, 244]], 1, { epaisseur: 1.6, alpha: 0.7 * (1 - m), lueur: 4 }); }
      /* en D, les deux mots de l'Exode se relient à leur mot hébreu */
      if (t > I.cit3) {
        const mc = cit3._mots || (cit3._mots = motsCitation(c, cit3)), al = fenetre(t, I.cit3 - 0.3, 868.0, 0.6, 0.8);
        const lien = (mot, chemin, t0) => {
          const w = mc.find(e => e.m === mot); if (!w) return; const k = vient(t, t0, 0.5) * al; if (k <= 0) return;
          trace(c, [[w.x, w.y + 9], [w.x + w.w, w.y + 9]], k, { epaisseur: 1.6, couleur: CR, alpha: k, lueur: 6 });
          trace(c, douce(chemin(w), 8), sortie(ent(t, t0, t0 + 1.4)), { epaisseur: 1.4, couleur: CR, alpha: 0.75 * al, lueur: 6 });
        };
        /* « tendresse », au bout de sa ligne, rejoint רחמים par la droite */
        lien('tendresse', w => [[w.x + w.w + 10, w.y - 12], [1690, w.y - 14], [1800, w.y - 70], [1812, 420], [1800, 230], [1760, 160]], I.tendre2 + 0.5);
        /* « amour » rejoint חסד par-dessous la citation, puis par la gauche */
        lien('amour', w => [[w.x + w.w / 2, w.y + 9], [w.x + w.w / 2, 852], [w.x + w.w / 2 - 80, 862], [180, 862], [112, 800], [104, 420], [112, 220], [150, 160]], I.amour2 + 0.2);
      }
    } });
    /* C · les deux images : l'alliance qui tient, la mère et l'enfant */
    F.scene({ id: 'm4-hessed-images', t0: 829.6, t1: 845.9, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t);
      const man = vient(t, I.alliance - 0.6, 1.2), at = lisse(ent(t, I.manque + 0.2, I.manque + 1.2));
      trace(c, [[470, 806], [780, 806]], man, { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      const kb = vient(t, I.parole, 0.8);
      rayon(c, sx - 8, sy + 12, 652, 634, sortie(ent(t, I.alliance, I.alliance + 1.4)), { alpha: mix(0.55, 0.95, kb) + 0.15 * at, creme: kb > 0.5, ep: 2.4 + at });
      C.homme(c, 652, 806, 280, man, { alpha: mix(1, 0.42, at) });
      const pm = sortie(ent(t, I.mere - 0.3, I.mere + 1.6));
      trace(c, [[1220, 806], [1620, 806]], vient(t, I.mere - 0.4, 0.8), { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      mere(c, 1430, 806, 320, pm);
    } });

    /* E · le plus petit des peuples */
    const K = C.CARTE, CAM = (window.M1 && M1.CAM_NATIONS) || [1090, 490, 1.33], ecran = (x, y) => [960 + (x - CAM[0]) * CAM[2], 440 + (y - CAM[1]) * CAM[2]];
    /* les peuples : de petites personnes, serrées en foule le long du Nil et entre l'Euphrate et le Tigre ; quelques-unes en Israël */
    const PEUPLES = (function () {
      const rnd = C.graine(99), out = { egypte: [], meso: [], israel: [] };
      const dist = (x, y, lignes) => { let d = 1e9; for (const l of lignes) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = clamp(((x - ax) * dx + (y - ay) * dy) / L2); d = Math.min(d, Math.hypot(x - ax - u * dx, y - ay - u * dy)); } return d; };
      const [mx0, my0] = ecran(1290, 338), garde = (X, Y) => !(X > 840 && Y > 520) && Y < 860 && Y > 60 && !(Math.abs(X - mx0) < 185 && Math.abs(Y - my0 + 8) < 26);
      if (K) {
        for (let y = 600; y < 840; y += 8.5) for (let x = 600; x < 820; x += 7) { const px = x + (rnd() - 0.5) * 3, py = y + (rnd() - 0.5) * 3; if (dist(px, py, K.fleuves.nil) < 15) { const [X, Y] = ecran(px, py); if (garde(X, Y)) out.egypte.push([X, Y, rnd()]); } }
        for (let y = 300; y < 600; y += 8.5) for (let x = 1180; x < 1600; x += 7) { const px = x + (rnd() - 0.5) * 3, py = y + (rnd() - 0.5) * 3; if (dist(px, py, K.fleuves.euphrate) < 13 || dist(px, py, K.fleuves.tigre) < 11) { const [X, Y] = ecran(px, py); if (garde(X, Y)) out.meso.push([X, Y, rnd()]); } }
      }
      [[938, 540], [948, 552], [930, 566], [944, 580], [952, 532]].forEach(([x, y]) => out.israel.push([...ecran(x, y), rnd()]));
      return out;
    })();
    /* une petite personne : la tête, les épaules, le corps */
    function figurine(c, X, Y, h, coul, al) { c.save(); c.globalAlpha *= al; c.fillStyle = coul; c.beginPath(); c.arc(X, Y - h * 0.8, h * 0.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - h * 0.24, Y); c.lineTo(X - h * 0.22, Y - h * 0.45); c.quadraticCurveTo(X, Y - h * 0.62, X + h * 0.22, Y - h * 0.45); c.lineTo(X + h * 0.24, Y); c.closePath(); c.fill(); c.restore(); }
    const cit4 = { texte: '«\u00a0Si le Seigneur s’est attaché à vous et vous a choisis, ce n’est pas que vous soyez plus nombreux que tous les peuples, car vous êtes le plus petit de tous\u00a0; c’est parce que le Seigneur vous aime et qu’il tient le serment juré à vos pères.\u00a0»', ref: 'Deutéronome 7:7-8', debut: 'Si le Seigneur s’est attaché', apres: a, x: 1385, y: 692, taille: 38, largeur: 1000 };
    F.scene({ id: 'm4-carte', t0: 868.5, t1: 888.4, fondu: 0.9, dessine(c, s) {
      const t = s.t, kP = vient(t, I.petit, 0.6), kA = vient(t, I.aime, 1.2);
      const pc = sortie(ent(t, 868.5, 870.6));
      C.carte(c, t, { cam: CAM, prog: pc, lieux: { jerusalem: { alpha: 0.9 * kP, accent: true, dx: -12, align: 'right' } } });
      /* la terre d'Israël, comme la main 1 la pose */
      if (window.M1 && M1.ISRAEL) {
        const za = pc * (0.5 + 0.5 * kP);
        c.save(); F.camera(c, CAM[0], CAM[1], CAM[2]); c.filter = 'blur(' + (5 * CAM[2]).toFixed(1) + 'px)';
        chemin(c, M1.ISRAEL); c.closePath(); c.fillStyle = `rgba(${CREME_RGB},${0.34 * za})`; c.fill(); c.filter = 'none';
        c.lineWidth = 1.4 / CAM[2]; c.strokeStyle = `rgba(${CREME_RGB},${0.55 * za})`; c.setLineDash([4 / CAM[2], 4 / CAM[2]]); c.stroke(); c.restore();
      }
      /* « plus nombreux que tous les peuples » : la foule paraît ; « le plus petit de tous » : quelques-uns, en crème */
      const foule = (L, t0, coul, h, al) => L.forEach(([X, Y, r]) => { const k = vient(t, t0 + r * 1.4, 0.4); if (k > 0) figurine(c, X, Y, h, coul, k * al); });
      foule(PEUPLES.egypte, I.nombreux, '#fff', 10, 0.62); foule(PEUPLES.meso, I.nombreux, '#fff', 10, 0.62);
      foule(PEUPLES.israel, I.petit - 0.2, CR, 11, 1);
      /* « parce que le Seigneur vous aime » : une nappe de lumière aux bords doux descend sur Israël */
      if (kA > 0) {
        const [sx, sy] = src(t), [jx, jy] = ecran(950, 555);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= kA; c.filter = 'blur(18px)';
        const g = c.createLinearGradient(sx, sy, jx, jy + 80); g.addColorStop(0, `rgba(${CREME_RGB},0.32)`); g.addColorStop(0.7, `rgba(${CREME_RGB},0.14)`); g.addColorStop(1, `rgba(${CREME_RGB},0)`);
        c.fillStyle = g; c.beginPath(); c.moveTo(sx - 10, sy); c.lineTo(sx + 10, sy); c.lineTo(jx + 75, jy + 80); c.lineTo(jx - 75, jy + 80); c.closePath(); c.fill(); c.restore();
        lueur(c, jx, jy, 110, CREME_RGB, 0.28 * kA);
      }
      /* les noms des régions, sur leur halo */
      const reg = (nom, x, y, cr, al) => { const [X, Y] = ecran(x, y), o = { police: 'mono', taille: 24, espace: 6, couleur: cr ? CR : 'rgba(255,255,255,0.6)', alpha: al }; C.halo(c, nom, X, Y, o, 1); texte(c, nom, X, Y, Object.assign({}, o, { lueur: cr ? 8 : 0 })); };
      reg('ÉGYPTE', 640, 742, false, pc * (1 - 0.3 * kP)); reg('MÉSOPOTAMIE', 1290, 338, false, pc * (1 - 0.3 * kP)); reg('ISRAËL', 858, 548, true, pc);
      voile(c, 1385, 700, 1130, 390, fenetre(t, I.cit4 - 0.6, 888.0, 0.6, 0.8), 24);
      citer(c, t, cit4, I.cit4 - 0.3, 888.0);
    } });

    /* F · un père, un époux : les images que donnent les prophètes */
    F.scene({ id: 'm4-liens', t0: 887.6, t1: I.isaie + 1.0, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t), r = sortie(ent(t, 888.2, 889.6));
      nappe(c, sx, sy, 600, 760, 210, 0.05 * r); nappe(c, sx, sy, 1300, 760, 230, 0.05 * r);
      trace(c, [[340, 760], [880, 760]], r, { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      trace(c, [[1000, 760], [1640, 760]], r, { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      pereEtEnfant(c, 700, 760, 450, sortie(ent(t, I.pere - 0.2, I.pere + 1.6)));
      epoux(c, 1110, 760, 450, sortie(ent(t, I.epoux - 0.6, I.epoux + 0.6)), { retour: ent(t, I.epoux - 0.2, I.reprend + 0.25), main: ent(t, I.epoux + 0.3, I.reprend + 0.25), prise: ent(t, I.reprend - 0.2, I.reprend + 0.35) });
      etiquette(c, 'UN PÈRE', 600, 812, { alpha: vient(t, I.pere) });
      etiquette(c, 'UN ÉPOUX', 1300, 812, { alpha: vient(t, I.epoux) });
    } });

    /* G · Isaïe 54:10 : les montagnes s'écartent, l'amour demeure */
    const MR = C.graine(54), crete = (x0, x1, y0, hmin, hmax, n) => { const p = [[x0, y0]]; for (let i = 0; i <= n; i++) { const u = i / n; p.push([mix(x0, x1, u), y0 - mix(hmin, hmax, MR()) * Math.sin(Math.PI * clamp(u * 1.1 - 0.05))]); } p.push([x1, y0]); return p; };
    const lointain = crete(-40, 1960, 610, 60, 150, 26);
    const vif = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { out.push(pts[i]); const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; for (let k = 1; k < 3; k++) out.push([mix(x0, x1, k / 3) + (MR() - 0.5) * 8, mix(y0, y1, k / 3) + (MR() - 0.5) * 14]); } out.push(pts[pts.length - 1]); return out; };
    const massifG = vif([[-80, 640], [40, 470], [110, 430], [170, 455], [250, 380], [320, 410], [400, 330], [460, 360], [520, 300], [590, 350], [660, 322], [720, 380], [790, 420], [860, 500], [930, 590], [966, 640]]);
    const massifD = vif([[954, 640], [990, 590], [1060, 500], [1130, 430], [1200, 360], [1262, 392], [1330, 300], [1400, 342], [1470, 280], [1540, 330], [1610, 372], [1690, 330], [1770, 390], [1850, 420], [2000, 460], [2000, 640]]);
    /* les arêtes qui descendent des sommets */
    const aretesG = [[[400, 330], [430, 420], [415, 500]], [[520, 300], [500, 390], [530, 470]], [[250, 380], [270, 460]], [[660, 322], [690, 410]]];
    const aretesD = [[[1470, 280], [1440, 370], [1465, 450]], [[1330, 300], [1360, 390]], [[1200, 360], [1215, 450], [1190, 520]], [[1690, 330], [1710, 420]]];
    /* les collines : seule leur ligne de crête se trace ; le dessous est plein de noir */
    const crete2 = douce([[-60, 720], [80, 660], [300, 628], [560, 650], [800, 662], [960, 668], [1120, 660], [1380, 630], [1650, 648], [1980, 676]], 6);
    const collines = [crete2];
    const neiges = [[[520, 300], [496, 334], [512, 330], [526, 344], [546, 322]], [[1470, 280], [1446, 314], [1462, 310], [1478, 326], [1498, 302]]];
    const cit5 = { texte: '«\u00a0Quand les montagnes s’écarteraient, quand les collines s’ébranleraient, mon amour ne s’écartera pas de toi, mon Alliance de paix ne sera pas ébranlée, dit le Seigneur, plein de tendresse pour toi.\u00a0»', ref: 'Isaïe 54:10', debut: 'Quand les montagnes', apres: a, y: 788, taille: 36, largeur: 1560 };
    F.scene({ id: 'm4-montagnes', t0: I.isaie + 1.3, t1: 910.7, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t), pr = sortie(ent(t, I.isaie + 1.3, I.isaie + 3.0));
      const dx = 300 * lisse(ent(t, I.ecart + 0.2, I.ecart + 2.0));
      const sec = ent(t, I.ebranle, I.ebranle + 1.6), tremble = sec > 0 && sec < 1 ? Math.sin(t * 46) * 7 * (1 - sec) : 0;
      const massif = (p, o) => { c.save(); c.globalAlpha *= lisse(pr * 1.6 - 0.3); chemin(c, p); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore(); trace(c, p.slice(1, -1), pr, o); };
      massif(lointain, { epaisseur: 1.2, alpha: 0.4, lueur: 0 });
      c.save(); c.translate(-dx, 0); massif(massifG, { epaisseur: 2, lueur: 7 }); aretesG.forEach(f => trace(c, f, pr, { epaisseur: 1.1, alpha: 0.4, lueur: 0 })); trace(c, neiges[0], pr, { epaisseur: 1.2, alpha: 0.55, lueur: 0 }); c.restore();
      c.save(); c.translate(dx, 0); massif(massifD, { epaisseur: 2, lueur: 7 }); aretesD.forEach(f => trace(c, f, pr, { epaisseur: 1.1, alpha: 0.4, lueur: 0 })); trace(c, neiges[1], pr, { epaisseur: 1.2, alpha: 0.55, lueur: 0 }); c.restore();
      c.save(); c.translate(tremble * 0.6, tremble); collines.forEach(p => { c.save(); c.globalAlpha *= lisse(pr * 1.6 - 0.3); chemin(c, p.concat([[1980, 900], [-60, 900]])); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore(); trace(c, p, pr, { epaisseur: 1.8, lueur: 7 }); }); c.restore();
      /* toi : une personne debout, que l'amour ne quitte pas */
      const km = vient(t, I.monAmour, 0.8), ka = vient(t, I.alliance2, 0.8);
      const kn = sortie(ent(t, I.isaie + 1.6, I.isaie + 2.8));
      nappe(c, sx, sy + 6, 960, 668, 46, (0.05 + 0.04 * km + 0.03 * ka) * kn, km > 0.5 ? CREME_RGB : '255,255,255');
      lueur(c, 960, 627, 46, km > 0.5 ? CREME_RGB : '255,255,255', (0.25 + 0.3 * km) * kn);
      C.homme(c, 960, 668, 66, sortie(ent(t, I.isaie + 1.6, I.isaie + 2.8)), { epaisseur: 1.6, lueur: 6 });
      lueur(c, 960, 627, 9, km > 0.5 ? CREME_RGB : '255,255,255', 0.9 * km);
      citer(c, t, cit5, I.cit5 - 0.3, 910.7);
    } });

    /* H · nous aimons ce qui est bon ; lui, son amour fait le bien */
    F.scene({ id: 'm4-bien', t0: 911.1, t1: 923.3, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t);
      trace(c, [[960, 200], [960, 800]], vient(t, I.dieuLui - 0.6, 1), { epaisseur: 1, alpha: 0.18, lueur: 0 });
      /* à gauche : le bien est là d'abord, notre amour va vers lui */
      const g = vient(t, 911.2, 1.0);
      C.chene(c, 700, 760, 300, sortie(ent(t, 911.2, 912.6)));
      if (g > 0) lueur(c, 700, 560, 150, '255,255,255', 0.1 * g);
      C.homme(c, 330, 760, 220, g, { couleur: AT });
      const fl = sortie(ent(t, I.nous + 1.6, I.nous + 2.8));
      trace(c, [[390, 600], [512, 600]], fl, { epaisseur: 2, pointille: [8, 8], couleur: AT, lueur: 0 });
      if (fl > 0.95) trace(c, [[500, 590], [516, 600], [500, 610]], 1, { epaisseur: 2, couleur: AT, lueur: 0 });
      texte(c, 'LE BIEN NOUS ATTIRE', 500, 828, { police: 'mono', taille: 24, espace: 4, couleur: AT, alpha: vient(t, I.nous + 1.8) });
      /* à droite : des créatures seulement pensées, que son amour fait être, et bonnes */
      const d = vient(t, I.dieuLui, 1), rr = sortie(ent(t, I.bonnes + 0.2, I.bonnes + 1.0)), pl = lisse(ent(t, I.bonnes + 0.6, I.bonnes + 1.6));
      const cib = [[1130, 600], [1480, 636], [1720, 430]];
      cib.forEach(([x, y]) => rayon(c, sx, sy + 8, x, y, rr, { alpha: 0.8, creme: true }));
      if (pl < 1) { const o = { pointille: true, alpha: d * (1 - pl) }; C.chene(c, 1130, 760, 240, 1, o); C.homme(c, 1480, 760, 200, 1, o); C.etoile(c, 1720, 430, 14, t, o); }
      if (pl > 0) { C.chene(c, 1130, 760, 240, 1, { alpha: pl }); C.homme(c, 1480, 760, 200, 1, { alpha: pl }); lueur(c, 1480, 636, 30, CREME_RGB, 0.5 * pl); C.etoile(c, 1720, 430, 14, t, { alpha: pl }); }
      texte(c, 'BONNES PARCE QU’IL LES AIME', 1440, 828, { police: 'mono', taille: 24, espace: 4, couleur: CR, alpha: vient(t, I.bonnes + 0.4) });
    } });

    /* I · miséricorde : miser, «\u00a0malheureux\u00a0», et cor, «\u00a0cœur\u00a0» */
    F.scene({ id: 'm4-misericorde', t0: 923.0, t1: 933.6, fonduFin: 0.6, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t);
      const ent0 = vient(t, 923.2, 1), k = lisse(ent(t, I.sienne + 0.2, I.finI + 0.2));
      nappe(c, sx, sy + 6, 1560, 818, 60, (0.04 + 0.05 * k) * sortie(ent(t, 924.0, 925.2)), k > 0.5 ? CREME_RGB : '255,255,255');
      C.homme(c, 1560, 818, 150, ent0, { couleur: k > 0.5 ? COUL.blanc : AT, alpha: k > 0.5 ? k : 1 - k });
      if (k > 0) { lueur(c, 1560, 725, 70, CREME_RGB, 0.35 * k); lueur(c, 1560, 725, 10, '255,255,255', 0.8 * k); }
      /* le mot, puis ses deux racines latines */
      const T1 = 'miséri', T2 = 'corde', o = { police: 'inter', poids: 500, taille: 116 };
      const w1 = F.largeur(c, T1, o), w2 = F.largeur(c, T2, o), L = w1 + w2, x0 = 960 - L / 2;
      const sep = 150 * lisse(ent(t, I.latin, I.latin + 1)) * (1 - k), pw = sortie(ent(t, I.miseri, I.miseri + 1.0));
      const kL = vient(t, I.latin, 0.8) * (1 - k);
      texteK(c, T1, x0 - sep, 440, k, Object.assign({}, o, { align: 'left', prog: clamp(pw * 1.8), couleur: kL > 0.5 || k > 0 ? AT : COUL.blanc }));
      texteK(c, T2, x0 + w1 + sep, 440, Math.max(kL, k), Object.assign({}, o, { align: 'left', prog: clamp(pw * 1.8 - 0.8) }));
      const xa = x0 - sep + w1 / 2, xb = x0 + w1 + sep + w2 / 2;
      texte(c, 'miser', xa, 540, { police: 'literata', italique: true, taille: 54, alpha: vient(t, I.miser) * (1 - k) });
      texte(c, '«\u00a0malheureux\u00a0»', xa, 592, { police: 'inter', taille: 30, couleur: AT, alpha: vient(t, I.malheureux) * (1 - k) });
      texte(c, 'cor', xb, 540, { police: 'literata', italique: true, taille: 54, alpha: vient(t, I.cor) * (1 - k) });
      texte(c, '«\u00a0cœur\u00a0»', xb, 592, { police: 'inter', taille: 30, couleur: CR, alpha: vient(t, I.coeur) * (1 - k) });
      etiquette(c, 'LATIN', 960, 500, { taille: 24, alpha: vient(t, I.latin) * (1 - k) });
    } });

    /* J · justice et miséricorde se rejoignent à la Croix */
    const cit6 = { texte: '«\u00a0Amour et vérité se rencontrent, justice et paix s’embrassent.\u00a0»', ref: 'Psaume 85:11', debut: 'Amour et vérité', apres: a, y: 800, taille: 40, largeur: 1500 };
    F.scene({ id: 'm4-croix', t0: 933.8, t1: 952.0, fondu: 0.8, dessine(c, s) {
      const t = s.t, hx = 960, base = 690, h = 430, ty = base - h * 0.72, bras = h * 0.33;
      const kc = vient(t, I.rejoignent + 0.5, 0.8), pc = sortie(ent(t, 934.2, 936.0));
      if (kc < 1) C.croix(c, hx, base, h, pc, { alpha: 0.8 * (1 - kc) });
      if (kc > 0) C.croix(c, hx, base, h, pc, { alpha: kc, couleur: CR, lueur: 22 });
      const g = lisse(ent(t, I.volonte, I.volonte + 1.4));
      const oJ = { police: 'inter', poids: 600, taille: 42, espace: 6 };
      const wJ = F.largeur(c, 'JUSTICE', oJ), wM = F.largeur(c, 'MISÉRICORDE', oJ);
      const xJ = mix(330, hx - bras - 26 - wJ / 2, g), xM = mix(1590, hx + bras + 26 + wM / 2, g);
      texteK(c, 'JUSTICE', xJ, ty + 15, kc, Object.assign({}, oJ, { alpha: vient(t, I.justice) }));
      texteK(c, 'MISÉRICORDE', xM, ty + 15, kc, Object.assign({}, oJ, { alpha: vient(t, I.misJ) }));
      texte(c, 'DONNE À CHAQUE CRÉATURE CE QUI LUI REVIENT', 430, ty + 58, { police: 'mono', taille: 24, espace: 2, couleur: AT, alpha: vient(t, I.donneJ) * (1 - g) });
      /* la lumière court des deux bras et se rejoint au croisement */
      const r = ent(t, I.rejoignent - 0.1, I.rejoignent + 0.6);
      if (r > 0 && r < 1) { lueur(c, mix(hx - bras, hx, r), ty, 40, CREME_RGB, 0.7); lueur(c, mix(hx + bras, hx, r), ty, 40, CREME_RGB, 0.7); }
      const fl = fenetre(t, I.rejoignent + 0.5, I.rejoignent + 1.2, 0.3, 2.5);
      if (fl > 0) lueur(c, hx, ty, 190, CREME_RGB, 0.5 * fl);
      citer(c, t, cit6, I.cit6 - 0.3, 951.4);
    } });

    /* K · l'amour éternel, montré avec retenue */
    F.scene({ id: 'm4-eternel', t0: 952.3, t1: 967.6, fondu: 0.8, fonduFin: 0.9, dessine(c, s) {
      const t = s.t, [sx, sy, sr] = src(t);
      const ki = sortie(ent(t, 952.9, 954.0));
      texte(c, 'Dieu est amour', 960, 540, { police: 'cormorant', poids: 600, taille: 76, couleur: CR, prog: ki, lueur: 14 });
      /* avant toute créature : elles ne sont pas encore */
      const kv = fenetre(t, I.avant, I.avant + 1.6, 0.5, 1.4);
      if (kv > 0) { const o = { pointille: true, alpha: kv }; C.chene(c, 520, 820, 190, 1, o); C.homme(c, 1400, 820, 150, 1, o); C.etoile(c, 1600, 650, 12, t, o); }
      /* le Père aime le Fils dans l'Esprit : une lumière qui part et revient, sans figure */
      const pa = ent(t, I.pereFils, I.finPF + 0.3), rentre = lisse(ent(t, I.porte, I.porte + 2.6));
      if (pa > 0) {
        const R = mix(120, 34, rentre), a0 = -Math.PI / 2, ang = a0 + Math.PI * 2 * sortie(pa), al = 0.75 * (1 - 0.6 * rentre);
        const arc = []; for (let k = 0; k <= 80; k++) { const u = a0 + (ang - a0) * k / 80; arc.push([sx + Math.cos(u) * R, sy + Math.sin(u) * R]); }
        trace(c, arc, 1, { epaisseur: 2, couleur: CR, alpha: al * (0.9 + 0.1 * Math.sin(t * 1.4)), lueur: 14 });
        if (pa < 1) lueur(c, sx + Math.cos(ang) * R, sy + Math.sin(ang) * R, 26, CREME_RGB, 0.8);
      }
      etiquette(c, 'LE PÈRE AIME LE FILS DANS L’ESPRIT', 960, 612, { taille: 24, alpha: vient(t, I.pereFils + 0.2, 0.8) });
    } });
  })();

  /* ═══════════════ PARTIE 6 · AU-DELÀ DE TOUT, AU PLUS INTIME DE TOUT (969,13 → 1081,80) ═══════════════ */
  /* le paysage des trois créatures, tel que la main 3 l'a posé dans « Celui qui est » */
  const PAYS = { horizon: 495, chene: [480, 522, 430], homme: [1180, 800, 330], etoile: [1500, 170, 14], coeurs: [[480, 236], [1180, 560], [1500, 170]] };
  const SOL = (function () {
    const rnd = C.graine(4848), traits = [], touffes = [];
    for (let i = 0; i < 26; i++) { const pr = rnd(), y = 505 + pr * pr * 330, L = 14 + pr * 90, x = 140 + rnd() * 1640; if (Math.abs(x - 1180) < 140 && y > 760) continue; traits.push([[x - L / 2, y], [x + L / 2, y]]); }
    for (let i = 0; i < 16; i++) { const pr = 0.25 + rnd() * 0.75, y = 505 + pr * pr * 330, x = 160 + rnd() * 1600, hh = 6 + pr * 20; if (Math.abs(x - 1180) < 120 && y > 740) continue; const tf = []; for (let k = -2; k <= 2; k++) tf.push([[x + k * hh * 0.18, y], [x + k * hh * 0.45 + (rnd() - 0.5) * hh * 0.2, y - hh * (0.7 + rnd() * 0.4)]]); touffes.push({ x, y, tf }); }
    return { traits, touffes };
  })();
  function paysage(c, t, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, pr = o.prog == null ? 1 : o.prog, sa = a * (o.horizon == null ? 1 : o.horizon);
    /* le sol : l'horizon, puis des traits et des touffes d'herbe qui s'allongent en se rapprochant ; l'homme du premier plan s'y tient */
    trace(c, [[100, PAYS.horizon], [1820, PAYS.horizon]], pr, { epaisseur: 1.4, alpha: 0.5 * sa, lueur: 0 });
    SOL.traits.forEach((tr, i) => trace(c, tr, clamp(pr * 2 - 0.6 - i * 0.01), { epaisseur: 1, alpha: 0.28 * sa, lueur: 0 }));
    SOL.touffes.forEach(({ tf }, i) => tf.forEach(b => trace(c, b, clamp(pr * 2 - 0.9 - i * 0.02), { epaisseur: 1, alpha: 0.4 * sa, lueur: 0 })));
    trace(c, [[1110, PAYS.homme[1] + 2], [1250, PAYS.homme[1] + 2]], pr, { epaisseur: 1.2, alpha: 0.4 * sa, lueur: 0 });
    C.chene(c, ...PAYS.chene, clamp(pr * 1.2), { alpha: a });
    C.homme(c, ...PAYS.homme, clamp(pr * 1.2 - 0.2), { alpha: a });
    if (pr > 0.4) C.etoile(c, ...PAYS.etoile, t, { alpha: a * lisse((pr - 0.4) / 0.4) });
    /* la lumière au plus intime de chacune : le contour reste entier, rien n'est déplacé */
    const k = o.dedans || 0;
    if (k > 0) PAYS.coeurs.forEach(([x, y], i) => { const b = 1 + 0.12 * Math.sin(t * 1.3 + i); lueur(c, x, y, 70 * b * (o.grand || 1), CREME_RGB, 0.45 * k * a); lueur(c, x, y, 16, '255,255,255', 0.8 * k * a); });
  }
  (function () {
    const a = T6;
    const I = {
      deuxMots: Q('deux mots qui semblent', a), premier: Q('Le premier est la transcendance', a), transc: Q('la transcendance', a), latin1: Q('du latin transcendere', a),
      ordre: Q('Dieu est d’un autre ordre que tout', a), etre: Q('parce qu’il est l’Être même', a), recoit: Q('toute créature reçoit de lui son être', a),
      isaie: Q('Il le dit par le prophète Isaïe', a), cit1: Q('Autant le ciel est élevé', a), fin1: QF('et mes pensées, vos pensées', a),
      second: Q('Le second est l’immanence', a), imman: Q('l’immanence', a), coeur: Q('Dieu est présent au cœur', a), agir: Q('d’être et d’agir', a),
      paul: Q('Saint Paul le dit', a), cit2: Q('Car c’est en lui que nous avons', a), fin2: QF('le mouvement et l’être', a),
      accord: Q('Ces deux mots s’accordent', a), ordre2: Q('Dieu est d’un autre ordre que les créatures', a), deplacer: Q('sans la déplacer', a),
      grandeur: Q('Sa grandeur même', a), augustin: Q('Saint Augustin, qui l’avait', a), cit3: Q('tu étais plus intime', a), intime: Q('plus intime que l’intime', a),
      haut: Q('plus haut que le plus haut', a), fin3: QF('le plus haut de moi-même', a),
      degres: Q('Cette présence a des degrés', a), toute: Q('Dieu est présent à toute créature', a), juste: Q('Il habite d’une manière nouvelle', a), temple: Q('comme dans son temple', a),
      bienheureux: Q('Il se donne à voir', a), christ: Q('Et dans le Christ', a), homme: Q('il s’est fait homme', a), meme: Q('Dieu demeure le même', a),
      davantage: Q('c’est la créature qui reçoit davantage', a), fin: QF('d’une manière plus intime', a),
    };
    const SRC = [[977.6, 960, 110, 64, 0], [979.2, 960, 110, 64, 1.15, 1.5],
      [I.augustin + 1.6, 330, 96, 52, 1.15, 1.8], [I.degres + 2.2, 880, 92, 40, 1, 2.2],
      [I.homme + 1.1, 1640, 497, 34, 1, 1.5], [I.meme + 1.6, 880, 92, 40, 1, 1.9]];
    pisteSource('m4-source6', 977.6, 1081.4, SRC, t => t < I.degres + 0.6 ? { rayons: 1.1, nombre: 32, halo: true } : {});
    const src = t => placeSource(SRC, t);

    /* L · deux mots qui semblent s'opposer */
    F.scene({ id: 'm4-deux-mots', t0: 972.2, t1: I.premier + 1.6, fondu: 0.6, dessine(c, s) {
      const t = s.t, k = vient(t, I.deuxMots, 0.8), g = lisse(ent(t, I.premier, I.premier + 1.4));
      const o = { police: 'inter', poids: 500, taille: 64 };
      texteK(c, 'transcendance', mix(560, 1300, g), mix(440, 92, g), vient(t, I.transc, 0.6), Object.assign({}, o, { taille: mix(64, 40, g), couleur: AT, alpha: k }));
      texte(c, 'immanence', 1360, 440, Object.assign({}, o, { couleur: AT, alpha: k * (1 - g) }));
      trace(c, [[860, 420], [1060, 420]], k * (1 - g), { epaisseur: 1.2, alpha: 0.3, lueur: 0, pointille: [6, 8] });
    } });

    /* M · la transcendance : la source hors du monde créé ; puis le ciel au-dessus de la terre */
    const ciel = (() => { const r = C.graine(955), p = []; for (let i = 0; i < 140; i++) p.push([r() * 1920, r() * 640, 0.6 + r() * 1.4, r()]); return p; })();
    const cit1 = { texte: '«\u00a0Autant le ciel est élevé au-dessus de la terre, autant mes chemins dépassent les vôtres, et mes pensées, vos pensées.\u00a0»', ref: 'Isaïe 55:9', debut: 'Autant le ciel est élevé', apres: a, y: 300, taille: 42, largeur: 1400 };
    const cit2 = { texte: '«\u00a0Car c’est en lui que nous avons la vie, le mouvement et l’être.\u00a0»', ref: 'Actes 17:28', debut: 'Car c’est en lui que nous avons', apres: a, x: 690, y: 690, taille: 38, largeur: 780 };
    const cit3 = { texte: '«\u00a0tu étais plus intime que l’intime de moi-même, et plus haut que le plus haut de moi-même\u00a0»', ref: 'Saint Augustin, Confessions III, 6, 11', debut: 'tu étais plus intime', apres: a, x: 1330, y: 470, taille: 42, largeur: 880 };
    /* le regard : 1 = le paysage entier ; z < 1 = le monde s'éloigne sous le ciel ; Augustin = l'homme seul, de près */
    const vue = t => {
      const retour = 1 - lisse(ent(t, I.second, I.second + 2.2));
      const cadre = lisse(ent(t, I.ordre - 0.2, I.ordre + 1.2)) * retour, recul = lisse(ent(t, I.isaie + 0.6, I.cit1 + 1.0)) * retour;
      const pres = lisse(ent(t, I.augustin, I.augustin + 2.0));
      return { z: mix(mix(1, 0.8, cadre), 0.4, recul), recul, pres };
    };
    F.scene({ id: 'm4-monde', t0: I.premier + 0.6, t1: I.degres + 1.4, fondu: 0.8, dessine(c, s) {
      const t = s.t, v = vue(t), [sx, sy] = src(t);
      /* le ciel immense, au-dessus de la terre qui s'éloigne */
      if (v.recul > 0) ciel.forEach(([x, y, r, h]) => { c.save(); c.globalAlpha *= v.recul * (0.35 + 0.4 * h); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); });
      c.save();
      if (v.pres > 0) { const z = mix(1, 1.45, v.pres); c.translate(mix(1180, 620, v.pres), mix(600, 440, v.pres)); c.scale(z, z); c.translate(-1180, -600); }
      else { c.translate(960, 830); c.scale(v.z, v.z); c.translate(-960, -830); }
      const pr = sortie(ent(t, I.premier + 0.8, I.premier + 3.6));
      const dedans = Math.max(vient(t, I.coeur, 1.2), 0);
      paysage(c, t, { prog: pr, dedans, horizon: 1 - v.pres, grand: 1 + 0.5 * fenetre(t, I.intime, I.intime + 1.6, 0.4, 1.4) });
      /* tout ce qu'il a créé, d'un même ordre : un cadre qui les réunit, la source au-dehors */
      const kc = fenetre(t, I.ordre, I.second + 0.4, 0.8, 1.0);
      if (kc > 0) {
        trace(c, [[90, 50], [1830, 50], [1830, 830], [90, 830], [90, 50]], kc, { epaisseur: 1.3, couleur: AT, lueur: 0, pointille: [10, 8] });
      }
      /* les points d'arrivée des rayons, dans le monde transformé */
      const M = c.getTransform(), sc = c.canvas.width / F.W, cibles = PAYS.coeurs.map(([x, y]) => [(M.a * x + M.c * y + M.e) / sc, (M.b * x + M.d * y + M.f) / sc]);
      const coin = [(M.a * 1830 + M.c * 830 + M.e) / sc, (M.b * 1830 + M.d * 830 + M.f) / sc];
      c.restore();
      if (kc > 0) texte(c, 'TOUT CE QU’IL A CRÉÉ', coin[0] - 6, coin[1] + 32, { police: 'mono', taille: 24, espace: 4, couleur: AT, align: 'right', alpha: kc });
      /* la source donne l'être à chacune ; puis elle est au cœur de chacune ; les deux à la fois */
      const pr2 = sortie(ent(t, I.recoit, I.recoit + 1.2)) * (1 - v.pres), kO = vient(t, I.ordre2, 1);
      cibles.forEach(([x, y]) => rayon(c, sx, sy + 8, x, y, pr2, { alpha: 0.55 + 0.35 * kO, creme: kO > 0.5, impulsions: kO, t }));
      if (v.pres > 0) rayon(c, sx, sy + 10, cibles[1][0], cibles[1][1], v.pres, { alpha: 0.6, creme: true });
      const kh = fenetre(t, I.haut, I.haut + 1.6, 0.4, 1.4);
      if (kh > 0) lueur(c, sx, sy, 150, CREME_RGB, 0.35 * kh);
      voile(c, 960, 300, 1500, 190, fenetre(t, I.cit1 - 0.5, I.second + 1.2, 0.6, 0.8), 24);
      citer(c, t, cit1, I.cit1 - 0.3, I.second + 1.2);
      etiquette(c, 'SAINT PAUL AUX ATHÉNIENS · L’ARÉOPAGE', 690, 600, { taille: 24, espace: 3, alpha: fenetre(t, I.paul, I.accord + 0.6, 0.7, 0.8) });
      citer(c, t, cit2, I.cit2 - 0.3, I.accord + 1.1);
      citer(c, t, cit3, I.cit3 - 0.3, I.degres + 1.3);
    } });
    /* les deux mots, en tête de l'image */
    F.scene({ id: 'm4-mots', t0: I.premier + 1.4, t1: I.augustin + 0.4, fondu: 0.8, dessine(c, s) {
      const t = s.t, kI = vient(t, I.imman, 0.6), ac = lisse(ent(t, I.accord + 1.1, I.accord + 2.7));
      const r = vue(t).recul;
      const o = { police: 'inter', poids: 500, taille: 40 };
      const kT = 1 - kI * (1 - ac);
      voile(c, 1300, 100, 420, 90, 1 - ac); voile(c, 1700, 100, 400, 90, kI * (1 - ac));
      texteK(c, 'transcendance', mix(1300, 585, ac), mix(92, 650, ac), kT, Object.assign({}, o, { couleur: AT, align: ac > 0.5 ? 'right' : 'center' }));
      texte(c, 'transcendere · «\u00a0passer au-delà\u00a0»', 1300, 126, { police: 'inter', italique: true, taille: 24, alpha: vient(t, I.latin1) * (1 - ac) * (1 - kI * 0.5) });
      texteK(c, 'immanence', mix(1710, 635, ac), mix(92, 650, ac), 1, Object.assign({}, o, { couleur: AT, alpha: kI, align: ac > 0.5 ? 'left' : 'center' }));
      texte(c, 'immanere · «\u00a0demeurer dans\u00a0»', 1710, 126, { police: 'inter', italique: true, taille: 24, alpha: kI * (1 - ac) });
      if (ac > 0) etiquette(c, 'D’UN AUTRE ORDRE · AU PLUS INTIME DE CHACUNE', 610, 700, { taille: 24, espace: 3, alpha: vient(t, I.ordre2 + 0.6) });
      void r;
    } });

    /* P · les degrés de la présence : trois marches, et le Christ, à part */
    const marche = (x0, x1, haut, bas) => [[x0, bas], [x0, haut], [x0 + 34, haut - 24], [x1 + 34, haut - 24], [x1, haut], [x1, bas]];
    const MARCHES = [[110, 500, 700], [500, 890, 590], [890, 1280, 480]];
    F.scene({ id: 'm4-degres', t0: I.degres + 0.3, t1: 1081.4, fondu: 0.8, dessine(c, s) {
      const t = s.t, [sx, sy] = src(t), base = 800;
      const pas = [vient(t, I.toute - 0.4, 1.2), vient(t, I.juste - 0.4, 1.2), vient(t, I.bienheureux - 0.4, 1.2)];
      /* la lumière reçue grandit d'une marche à l'autre ; Dieu, lui, reste le même */
      const plus = vient(t, I.davantage, 1.4), recu = [0.3, 0.6, 0.95];
      MARCHES.forEach(([x0, x1, h], i) => {
        if (pas[i] <= 0) return;
        forme(c, marche(x0, x1, h, base), { prog: pas[i], ep: 1.8 });
        trace(c, [[x1, h], [x1, base]], pas[i], { epaisseur: 1.4, alpha: 0.6, lueur: 0 });
        trace(c, [[x1 + 34, h - 24], [x1 + 34, base - 24]], pas[i], { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      });
      /* la source s'éloigne vers la Croix à « il s'est fait homme » : ses rayons vers les marches s'effacent un moment */
      const loin = clamp(Math.hypot(sx - 880, sy - 92) / 160), ray = 1 - loin;
      const occupe = (i, cible) => { if (pas[i] <= 0) return; rayon(c, sx, sy + 8, cible[0], cible[1], sortie(ent(t, [I.toute, I.juste][i] + 0.6, [I.toute, I.juste][i] + 1.6)), { alpha: recu[i] * (0.7 + 0.3 * plus) * ray, creme: i > 0, ep: 1.6 + i * 0.8 }); };
      const pose = k => clamp(k * 2 - 1);
      /* toute créature : le chêne, l'homme, l'étoile, qu'ils le sachent ou non */
      if (pas[0] > 0) {
        C.chene(c, 210, 694, 170, pose(pas[0])); C.homme(c, 410, 694, 120, 1, { alpha: pose(pas[0]) }); C.etoile(c, 330, 500, 8, t, { alpha: pose(pas[0]) });
        [[210, 600], [410, 620], [330, 500]].forEach(([x, y]) => { lueur(c, x, y, 26 * (1 + 0.4 * plus), CREME_RGB, recu[0] * pose(pas[0]) * (0.6 + 0.4 * plus)); });
        occupe(0, [300, 590]);
        etiquette(c, 'TOUTE CRÉATURE', 305, 752, { taille: 24, espace: 3, alpha: vient(t, I.toute) });
      }
      /* le juste : la lumière habite en lui, comme dans un temple (esquissé autour de lui) */
      if (pas[1] > 0) {
        const kt = vient(t, I.temple - 0.2, 1.0), xj = 660, yj = 584;
        if (kt > 0) {
          const o = { epaisseur: 1.3, couleur: AT, lueur: 0, pointille: [6, 7] };
          trace(c, [[xj - 56, yj], [xj - 56, yj - 205]], kt, o); trace(c, [[xj + 56, yj], [xj + 56, yj - 205]], kt, o);
          trace(c, [[xj - 70, yj - 205], [xj + 70, yj - 205], [xj + 70, yj - 218], [xj - 70, yj - 218], [xj - 70, yj - 205]], kt, o);
          trace(c, [[xj - 74, yj - 218], [xj, yj - 252], [xj + 74, yj - 218]], kt, o);
        }
        C.homme(c, xj, yj, 170, 1, { alpha: pose(pas[1]) });
        lueur(c, xj, yj - 105, 52 * (1 + 0.3 * plus), CREME_RGB, recu[1] * pose(pas[1])); lueur(c, xj, yj - 105, 12, '255,255,255', 0.8 * pose(pas[1]));
        occupe(1, [xj, yj - 105]);
        etiquette(c, 'LE JUSTE', 695, 646, { taille: 24, espace: 3, alpha: vient(t, I.juste) });
        texte(c, 'COMME DANS SON TEMPLE', 695, 676, { police: 'mono', taille: 24, espace: 3, couleur: AT, alpha: vient(t, I.temple) });
      }
      /* les bienheureux : tournés vers la lumière, le visage levé, baignés d'elle */
      if (pas[2] > 0) {
        nappe(c, sx, sy, 1085, 474, 190, 0.07 * pas[2] * ray, CREME_RGB);
        [985, 1085, 1185].forEach((x, k) => {
          personne(c, x, 474, 175, BIENHEUREUX, { sens: -1, prog: 1, alpha: pose(clamp(pas[2] * 1.3 - k * 0.15)), lueur: 12 });
          lueur(c, x + 8, 474 - 108, 56 * (1 + 0.25 * plus), CREME_RGB, recu[2] * pose(pas[2])); lueur(c, x + 8, 474 - 108, 12, '255,255,255', 0.9 * pose(pas[2]));
        });
        etiquette(c, 'LES BIENHEUREUX', 1085, 536, { taille: 24, espace: 3, alpha: vient(t, I.bienheureux) });
        texte(c, 'FACE À FACE', 1085, 566, { police: 'mono', taille: 24, espace: 3, couleur: AT, alpha: vient(t, I.bienheureux + 0.8) });
      }
      /* le Christ : hors de l'escalier, sur un autre plan ; à « il s'est fait homme », la source descend jusqu'au croisement de la Croix */
      const kc = vient(t, I.christ, 1.2), ku = vient(t, I.homme + 0.5, 1.0);
      if (kc > 0) {
        trace(c, [[1405, 150], [1405, 800]], kc, { epaisseur: 1, alpha: 0.25, lueur: 0, pointille: [4, 10] });
        lueur(c, 1640, 520, 220, CREME_RGB, 0.22 * ku);
        C.croix(c, 1640, 770, 380, sortie(ent(t, I.christ, I.christ + 1.8)), { couleur: ku > 0.5 ? CR : COUL.blanc, lueur: 14 + 14 * ku });
        trace(c, [[1500, 770], [1780, 770]], kc, { epaisseur: 1.2, alpha: 0.4, lueur: 0 });
        etiquette(c, 'LE CHRIST', 1640, 812, { taille: 24, espace: 3, alpha: kc });
        texte(c, 'LE FILS S’EST FAIT HOMME', 1640, 842, { police: 'mono', taille: 24, espace: 3, couleur: AT, alpha: ku });
      }
      /* Dieu demeure le même */
      const km = vient(t, I.meme + 1.6, 0.8);
      if (km > 0) { etiquette(c, 'DIEU DEMEURE LE MÊME', sx - 70, sy + 8, { taille: 24, espace: 3, alpha: km, align: 'right' }); lueur(c, sx, sy, 120, CREME_RGB, 0.2 * fenetre(t, I.meme + 1.6, I.meme + 3.0, 0.4, 1.2)); }
    } });
  })();

  /* ═══════════════ SYNTHÈSE (1082,15 → 1156) ═══════════════
     Pas de titre : une ligne de lumière s'ouvre sur le noir, le Credo s'y
     pose ; puis le chemin des six étapes se rallume, chaque étape avec son
     image, jusqu'au sommet, « Dieu est amour » ; le Shema referme le film. */
  (function () {
    const a = T7;
    const I = {
      credo: Q('Je crois en un seul Dieu', a), fin0: QF('Je crois en un seul Dieu', a),
      elle: Q('Elle dit qu’il n’y a qu’un seul Dieu', a), createur: Q('le Créateur de tout', a), egal: Q('rien ne lui est égal', a),
      nom: Q('Elle désigne un Dieu', a), jesuis: Q('«\u00a0Je suis\u00a0»', a), jesus: Q('ce Nom, le Nouveau Testament', a),
      etre: Q('Ce Nom laisse entendre', a), exister: Q('qui donne d’exister', a),
      perf: Q('De là viennent ses perfections', a),
      sommet: Q('Et tout cela trouve son sommet', a), amour: Q('Dieu est amour', a),
      dela: Q('Ce Dieu-là est au-delà de tout', a), intime: Q('il est au plus intime de tout', a), chacun: Q('au plus intime de chacun de nous', a), finR: QF('au plus intime de chacun de nous', a),
      dire: Q('Dire « un seul Dieu »', a), estQ: Q('celui qui est', a), premier: Q('qui nous aime le premier', a),
      appel: Q('C’est aussi entendre l’appel', a), cit: Q('Tu aimeras le Seigneur', a), fin: QF('de toute ta force', a),
    };
    /* les perfections, chacune à son mot (indices de la figure des attributs de la main 3) */
    const PERF = [['simple', 0], ['infini', 2], ['présent partout', 3], ['immuable', 4], ['éternel', 5], ['saint et fidèle', 6], ['fidèle', 8], ['qui connaît tout', 9], ['aime tout ce qu’il a fait', 10], ['et tout-puissant', 11]].map(([p, i]) => [Q(p, I.perf), i]);
    const ST = [I.elle, I.nom, I.etre, I.perf, I.sommet, I.dela];
    const VU = [I.createur - 0.4, I.nom + 0.3, I.etre + 0.4, I.perf + 0.2]; /* l'instant où paraît l'image de chaque étape */
    const CH = { x0: 230, x1: 1650, y0: 790, y1: 600 };
    const stations = C.cheminPoints(CH);
    const SRC = [[1105.0, 960, 250, 36, 0], [I.etre + 0.9, 960, 250, 36, 1, 1.0], [I.perf + 0.2, 960, 250, 36, 1], [I.perf + 1.2, 960, 330, 36, 0, 1.0],
      [I.dela, 960, 175, 32, 0], [I.dela + 1.2, 960, 175, 32, 1, 1.2], [I.appel + 1.6, 960, 128, 30, 1, 2.0]];
    pisteSource('m4-source7', 1105.0, 1155.3, SRC);
    const src = t => placeSource(SRC, t);

    /* l'ouverture : une ligne de lumière s'étend sur le noir, puis s'ouvre au Credo */
    F.scene({ id: 'm4-ouverture', t0: 1082.25, t1: I.fin0 + 0.4, fondu: 0.4, dessine(c, s) {
      const t = s.t, o = sortie(ent(t, 1082.3, 1083.3)), f = lisse(ent(t, 1083.7, I.credo + 0.4));
      const demi = mix(960 * o, 470, f), y = mix(440, 482, f);
      if (demi > 1) trace(c, [[960 - demi, y], [960 + demi, y]], 1, { epaisseur: 2, couleur: CR, alpha: 1 - lisse(ent(t, I.credo + 0.4, I.fin0 + 0.3)), lueur: 16 });
    } });
    /* le Credo : au centre, puis en tête du chemin ; il revient au centre à la fin */
    F.scene({ id: 'm4-credo', t0: I.credo - 0.15, t1: I.appel - 0.3, fondu: 0.6, dessine(c, s) {
      const t = s.t, haut = lisse(ent(t, I.elle, I.elle + 1.4)) * (1 - lisse(ent(t, I.dire - 0.2, I.dire + 1.2)));
      const y = mix(400, 70, haut), taille = mix(84, 44, haut);
      C.credo(c, 960, y, sortie(ent(t, I.credo - 0.1, I.fin0 + 0.2)), { taille, etiquette: haut > 0.5 ? false : 'LE CREDO · PREMIÈRE PHRASE', alpha: 1 - 0.3 * haut });
    } });

    /* le chemin des six étapes, qui se rallume étape par étape */
    F.scene({ id: 'm4-chemin', t0: I.elle, t1: I.dire + 1.0, fondu: 0.8, dessine(c, s) {
      const t = s.t;
      let actif = -1; ST.forEach((t0, i) => { if (t >= t0) actif = i; });
      const allume = ST.map((t0, i) => (i < actif || t >= I.sommet) ? 1 : 0);
      C.chemin(c, Object.assign({ prog: sortie(ent(t, I.elle, I.elle + 1.6)), noms: ST.map(() => vient(t, I.elle + 0.6, 1)), actif, allume }, CH));
      /* le lien entre l'étape dite et son image */
      if (actif >= 0 && t < I.sommet) {
        const [x, y] = stations[actif], k = fenetre(t, VU[actif], (ST[actif + 1] || I.sommet) - 0.3, 0.6, 0.4);
        /* le socle de l'image, puis le trait qui le relie à l'étape */
        trace(c, [[840, 566], [1080, 566]], k, { epaisseur: 1.6, couleur: CR, alpha: 0.7 * k, lueur: 6 });
        trace(c, bezier([[960, 566], [960, 606], [x, y - 120], [x, y - (actif % 2 === 0 ? 70 : 22)]], 30), k, { epaisseur: 1.2, couleur: CR, alpha: 0.55 * k, lueur: 4 });
      }
      /* au sommet : tout converge vers « Dieu est amour » ; puis la lumière au plus intime de chaque étape */
      const kc = sortie(ent(t, I.amour, I.amour + 1.6)), ki = vient(t, I.intime, 1.2), kn = fenetre(t, I.chacun, I.chacun + 1.4, 0.4, 1.4);
      stations.forEach(([x, y], i) => {
        trace(c, bezier([[x, y - (i % 2 === 0 ? 72 : 20)], [x, y - 200], [mix(x, 960, 0.7), 420], [960, 372]], 30), kc, { epaisseur: 1.2, alpha: 0.32, lueur: 4 });
        if (ki > 0) lueur(c, x, y, 34 + 14 * kn, CREME_RGB, (0.45 + 0.35 * kn) * ki);
      });
    } });

    /* l'image de chaque étape */
    F.scene({ id: 'm4-images', t0: I.elle + 0.4, t1: I.dire + 1.0, fondu: 0.8, dessine(c, s) {
      const t = s.t, al = i => fenetre(t, ST[i] + 0.4, ST[i + 1] - 0.4, 0.7, 0.6);
      /* 1 · un seul Dieu, Créateur de tout : rien ne lui est égal */
      let k = al(0);
      if (k > 0) {
        texte(c, 'le Créateur', 960, 250, { police: 'inter', poids: 500, taille: 58, couleur: CR, alpha: k * vient(t, I.createur - 0.4), lueur: 10 });
        trace(c, [[650, 300], [1270, 300]], k * vient(t, I.createur), { epaisseur: 1.4, alpha: 0.6, lueur: 0 });
        const kr = k * vient(t, I.createur + 0.4);
        C.chene(c, 800, 500, 160, 1, { couleur: AT, alpha: kr }); C.homme(c, 960, 500, 120, 1, { couleur: AT, alpha: kr }); C.etoile(c, 1120, 380, 9, t, { alpha: kr * 0.6 });
        etiquette(c, 'RIEN NE LUI EST ÉGAL', 960, 540, { taille: 24, espace: 3, couleur: AT, alpha: k * vient(t, I.egal) });
      }
      /* 2 · le Nom, «\u00a0Je suis\u00a0», donné à Jésus */
      k = al(1);
      if (k > 0) {
        C.tetragramme(c, 960, 255, 120, sortie(ent(t, I.nom + 0.3, I.nom + 1.6)), { alpha: k });
        texte(c, '«\u00a0Je suis\u00a0»', 960, 330, { police: 'literata', italique: true, taille: 40, alpha: k * vient(t, I.jesuis) });
        const kj = k * vient(t, I.jesus, 0.8);
        trace(c, [[960, 368], [960, 418]], kj, { epaisseur: 1.6, couleur: CR, alpha: 1, lueur: 6 });
        texte(c, 'Jésus est Seigneur', 960, 480, { police: 'inter', poids: 600, taille: 56, couleur: CR, alpha: kj, lueur: 12 });
      }
      /* 3 · l'Être même, qui donne d'exister */
      k = al(2);
      if (k > 0) {
        const [sx, sy] = src(t), pr = sortie(ent(t, I.exister, I.exister + 1.2));
        C.chene(c, 760, 520, 190, 1, { alpha: k }); C.homme(c, 1070, 520, 140, 1, { alpha: k }); C.etoile(c, 1230, 340, 10, t, { alpha: k });
        [[760, 410], [1070, 433], [1230, 340]].forEach(([x, y]) => rayon(c, sx, sy + 8, x, y, pr * k, { alpha: 0.85 * k, creme: true, impulsions: 1, t }));
        etiquette(c, 'L’ÊTRE MÊME', 1250, 262, { align: 'left', alpha: k * vient(t, I.etre + 0.6) });
      }
      /* 4 · ses perfections, chacune à son mot */
      k = al(3);
      if (k > 0 && window.ATTRIBUTS) {
        const mots = [], allume = [];
        for (let i = 0; i < 12; i++) { mots.push(vient(t, I.perf + 0.2 + i * 0.06, 0.8)); allume.push(0); }
        PERF.forEach(([t0, i]) => { allume[i] = vient(t, t0, 0.4); });
        const mv = mots.slice(); mv[1] = 0; mv[7] = 0;
        const g = ATTRIBUTS(c, 960, 330, 0.67, { mots: mv, allume, alpha: k, t });
        /* « parfait » et « vrai », que la voix ne nomme pas ici, restent en retrait */
        [[1, 'parfait', 'right'], [7, 'vrai', 'left']].forEach(([i, nom, al]) => {
          const [mx, my] = g.mots[i], tl = 36 * (0.6 + 0.4 * 0.67), L = F.largeur(c, nom, { taille: tl, police: 'inter', poids: 500 });
          const bx = al === 'right' ? mx + L / 2 + 8 : mx - L / 2 - 8;
          trace(c, [[mix(g.source[0], bx, 0.12), mix(g.source[1], my + tl * 0.36, 0.12)], [bx, my + tl * 0.36]], mots[i], { epaisseur: 1.2, alpha: 0.3 * k, lueur: 0 });
          texte(c, nom, mx, my + tl * 0.36, { taille: tl, police: 'inter', poids: 500, couleur: AT, alpha: k * mots[i] });
        });
      }
      /* 5 · le sommet : Dieu est amour ; 6 · au-delà de tout, au plus intime de tout */
      const ks = vient(t, I.amour - 0.2, 0.8);
      if (ks > 0) {
        texte(c, 'Dieu est amour', 960, 352, { police: 'cormorant', poids: 600, taille: 84, couleur: CR, prog: sortie(ent(t, I.amour - 0.2, I.amour + 1.0)), lueur: 16 });
        const kh = vient(t, I.chacun - 0.4, 1.0);
        if (kh > 0) {
          const [sx, sy] = src(t);
          C.homme(c, 470, 420, 150, 1, { alpha: kh });
          rayon(c, sx - 30, sy + 10, 470, 327, sortie(ent(t, I.chacun - 0.2, I.chacun + 0.8)), { alpha: 0.6 * kh, creme: true });
          lueur(c, 470, 327, 44, CREME_RGB, 0.5 * kh); lueur(c, 470, 327, 9, '255,255,255', 0.9 * kh);
        }
      }
    } });

    /* « Dire un seul Dieu » ; puis l'appel d'Israël : le Shema referme le film */
    const cit = { texte: '«\u00a0Tu aimeras le Seigneur, ton Dieu, de tout ton cœur, de toute ton âme et de toute ta force.\u00a0»', ref: 'Deutéronome 6:5', debut: 'Tu aimeras le Seigneur', apres: a, y: 610, taille: 44, largeur: 1500 };
    F.scene({ id: 'm4-shema', t0: I.appel + 0.4, t1: 1155.3, fondu: 0.8, fonduFin: 0.7, dessine(c, s) {
      const t = s.t;
      C.shema(c, 960, 360, 120, sortie(ent(t, I.appel + 0.6, I.appel + 2.2)), { sens: ent(t, I.appel + 1.9, I.appel + 3.3) });
      citer(c, t, cit, I.cit - 0.3, 1155.3);
    } });
    /* la source, pendant « celui qui est, et qui nous aime le premier » */
    F.scene({ id: 'm4-premier', t0: I.dire, t1: I.appel + 0.4, fondu: 0.6, dessine(c, s) {
      const t = s.t, k = fenetre(t, I.premier, I.appel, 0.6, 0.8);
      if (k > 0) { const [sx, sy] = src(t); nappe(c, sx, sy, 960, 520, 260, 0.05 * k, CREME_RGB); }
    } });
  })();

  window.MAIN4 = { personne, forme, membre, douce, tete };
})();
