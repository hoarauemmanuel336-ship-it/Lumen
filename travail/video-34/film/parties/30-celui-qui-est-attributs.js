/* ════════════════════════════════════════════════════════════════════
   MAIN 3 · « Celui qui est » (456,60 → 556,19) et « Ce que Dieu est »
   (556,61 → 787,63)
   ════════════════════════════════════════════════════════════════════
   Le code visuel des deux parties : un contour en pointillé atténué, c'est
   ce qu'une chose est (son essence, seulement pensée) ; le même contour
   plein et allumé, c'est qu'elle existe ; un rayon de la source vers une
   créature, c'est l'existence donnée.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

/* ── LA FIGURE DES ATTRIBUTS ── (figure partagée : la main 4 la rallume
   dans la synthèse)
   ATTRIBUTS(c, x, y, echelle, o)
   · (x, y) : centre de la roue, où brille la source ; echelle 1 = la roue
     pleine image (rayons de 500 × 290 px) ;
   · o.mots[i] (0→1) : fait naître le i-ième attribut (rayon tracé depuis la
     source, puis le mot) ; o.allume[i] (0→1) : le passe en crème ;
   · o.alpha : opacité d'ensemble ; o.t : temps (respiration de la source) ;
   · o.colonne (0→1) : range la figure en colonne à gauche de l'image
     (source en 150, 440 ; mots alignés à x 262), pour laisser la scène
     libre à droite ; la roue s'y transforme sur place ;
   · o.liens : [[i, j, prog], …] : un lien crème de l'attribut i à
     l'attribut j, qui passe par la source (« ne fait qu'un ») ;
   · o.force : éclat de la source (1 par défaut) ; o.sourceAlpha.
   Les douze, dans l'ordre de la voix (ATTRIBUTS.NOMS) : simple, parfait,
   infini, présent partout, immuable, éternel (à gauche, de haut en bas) ;
   saint, vrai, fidèle (en haut à droite) ; il connaît, il veut,
   tout-puissant (en bas à droite).
   Renvoie { source: [x, y], mots: [[x, y], …] } (milieu de chaque mot). */
window.ATTRIBUTS = (function () {
  const F = window.FILM, { clamp, mix, lisse, texte, trace, bezier, COUL } = F;
  const NOMS = ['simple', 'parfait', 'infini', 'présent partout', 'immuable', 'éternel', 'saint', 'vrai', 'fidèle', 'il connaît', 'il veut', 'tout-puissant'];
  const GROUPE = [0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2];
  /* angles comptés depuis le haut, dans le sens des aiguilles */
  const ANG = [328, 304, 280, 256, 232, 208, 30, 56, 82, 106, 132, 158].map(d => d * Math.PI / 180);
  const creme = k => `rgb(${Math.round(255 - 44 * k)},${Math.round(255 - 81 * k)},${Math.round(255 - 149 * k)})`;
  const COLX = 262, COLS = [150, 440];
  const colY = i => 104 + i * 54 + GROUPE[i] * 26;

  function geo(i, x, y, e, col, Lmot, taille) {
    const a = ANG[i], sx = Math.sin(a), cy = -Math.cos(a);
    const px = x + sx * 500 * e, py = y + cy * 290 * e;
    /* la roue : bout du rayon, puis le mot, aligné vers l'extérieur */
    const rx = mix(x, px, 0.9), ry = mix(y, py, 0.9);
    const gauche = sx < 0;
    const wl = gauche ? rx - 16 * e - Lmot : rx + 16 * e;
    const wb = ry + taille * 0.36;
    /* la colonne */
    const S = COLS, cy2 = colY(i);
    const crx = COLX - 16, cry = cy2;
    const cwl = COLX, cwb = cy2 + taille * 0.36;
    return {
      sx: mix(x, S[0], col), sy: mix(y, S[1], col),
      rx: mix(rx, crx, col), ry: mix(ry, cry, col),
      wl: mix(wl, cwl, col), wb: mix(wb, cwb, col),
      r0: mix(50 * e, 30, col),
    };
  }

  function ATTRIBUTS(c, x, y, e = 1, o = {}) {
    const col = lisse(o.colonne || 0), t = o.t || 0, A = o.alpha == null ? 1 : o.alpha;
    const mots = o.mots || NOMS.map(() => 1), allume = o.allume || [];
    const taille = mix(36 * (0.6 + 0.4 * e), 30, col);
    const S = [mix(x, COLS[0], col), mix(y, COLS[1], col)];
    const rS = mix(46 * e, 34, col);
    c.save(); c.globalAlpha *= A;
    /* la source */
    const sa = o.sourceAlpha == null ? 1 : o.sourceAlpha;
    if (sa > 0) { c.save(); c.globalAlpha *= sa; C.source(c, S[0], S[1], rS, t, { rayons: 0.5, force: o.force == null ? 1 : o.force }); c.restore(); }
    const G = [];
    /* les arcs discrets qui rassemblent chaque groupe (dans la roue seulement) */
    if (col < 1) {
      for (let g = 0; g < 3; g++) {
        const ids = NOMS.map((_, i) => i).filter(i => GROUPE[i] === g && (mots[i] || 0) > 0.5);
        if (ids.length < 2) continue;
        const a0 = ANG[ids[0]], a1 = ANG[ids[ids.length - 1]], pts = [];
        let da = a1 - a0; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
        for (let k = 0; k <= 30; k++) { const a = a0 + da * k / 30; pts.push([x + Math.sin(a) * 500 * e * 0.9, y - Math.cos(a) * 290 * e * 0.9]); }
        trace(c, pts, 1, { epaisseur: 1, alpha: 0.22 * (1 - col), lueur: 0 });
      }
    }
    NOMS.forEach((nom, i) => {
      const m = clamp(mots[i] || 0), k = clamp(allume[i] || 0);
      const L = F.largeur(c, nom, { taille, police: 'inter', poids: 500 });
      const g = geo(i, x, y, e, col, L, taille);
      G.push([g.wl + L / 2, g.wb - taille * 0.36]);
      if (m <= 0) return;
      const ang = Math.atan2(g.ry - g.sy, g.rx - g.sx);
      const d0 = [g.sx + Math.cos(ang) * g.r0, g.sy + Math.sin(ang) * g.r0];
      const pr = clamp(m * 1.6);
      trace(c, [d0, [g.rx, g.ry]], pr, { epaisseur: 1.5 + k, couleur: creme(k), alpha: 0.45 + 0.4 * k, lueur: 4 + 8 * k });
      if (pr >= 1) { c.save(); c.fillStyle = creme(k); c.shadowColor = creme(k); c.shadowBlur = 8; c.beginPath(); c.arc(g.rx, g.ry, 3.5, 0, Math.PI * 2); c.fill(); c.restore(); }
      const am = lisse(clamp(m * 1.6 - 0.6));
      if (am > 0) texte(c, nom, g.wl, g.wb, { taille, police: 'inter', poids: 500, align: 'left', couleur: creme(k), alpha: am * (0.88 + 0.12 * k), lueur: 6 + 10 * k });
    });
    /* les liens : d'un attribut à l'autre, en passant par la source */
    if (o.liens) for (const [i, j, p, al] of o.liens) {
      if (p <= 0) continue;
      const gi = geo(i, x, y, e, col, 0, taille), gj = geo(j, x, y, e, col, 0, taille);
      const pts = [[gi.rx, gi.ry], [S[0], S[1]], [gj.rx, gj.ry]];
      trace(c, pts, p, { epaisseur: 2.6, couleur: COUL.creme, alpha: al == null ? 0.9 : al, lueur: 14 });
    }
    c.restore();
    return { source: S, mots: G };
  }
  ATTRIBUTS.NOMS = NOMS;
  ATTRIBUTS.GROUPE = GROUPE;
  return ATTRIBUTS;
})();

/* ════════════════════════════════════════════════════════════════════
   LES SCÈNES
   ════════════════════════════════════════════════════════════════════ */
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, doux, sortie, elan, fenetre, entre, texte, trace, bezier, cercle, lueur, COUL, CREME_RGB } = F;
  const A1 = 456.6, A2 = 556.61;
  const Q = (p, a = A1) => F.quand(p, a), FD = (p, a = A1) => F.finDe(p, a);


  /* ── outils de la main 3 ── */
  const creme = k => `rgb(${Math.round(255 - 44 * k)},${Math.round(255 - 81 * k)},${Math.round(255 - 149 * k)})`;
  const etiq = (c, txt, x, y, a = 1, o = {}) => texte(c, txt, x, y, { police: 'mono', taille: Math.max(24, o.taille || 24), espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: a, align: o.align || 'center' });
  const mot = (c, txt, x, y, a = 1, k = 0, o = {}) => texte(c, txt, x, y, { police: 'inter', poids: o.poids || 500, taille: o.taille || 40, couleur: creme(k), alpha: a, lueur: 6 + 10 * k, align: o.align || 'center', italique: o.italique, prog: o.prog });
  /* une valeur qui passe de 0 à 1 à partir d'un instant */
  const vers = (t, a, d = 0.6) => lisse((t - a) / d);
  /* la crème d'un mot que la voix met en avant : monte à son instant,
     redescend quand vient le suivant */
  const accent = (t, a, b, d = 0.4) => vers(t, a - 0.1, d) * (1 - vers(t, b, 0.8));
  /* une créature tantôt pensée (pointillé), tantôt existante (pleine) :
     e = 0 → seulement pensée ; e = 1 → elle existe ; a = opacité */
  function creature(c, quoi, x, y, h, t, e, a = 1, prog = 1, o = {}) {
    if (a <= 0) return;
    const d = clamp(1 - e) * a, p = clamp(e) * a;
    if (quoi === 'chene') { if (d > 0.01) C.chene(c, x, y, h, prog, { pointille: true, alpha: d }); if (p > 0.01) C.chene(c, x, y, h, prog, { alpha: p, lueur: o.lueur }); }
    if (quoi === 'homme') { if (d > 0.01) C.homme(c, x, y, h, prog, { pointille: true, alpha: d }); if (p > 0.01) C.homme(c, x, y, h, prog, { alpha: p, lueur: o.lueur }); }
    if (quoi === 'etoile') { if (d > 0.01) C.etoile(c, x, y, h, t, { pointille: true, alpha: d }); if (p > 0.01) C.etoile(c, x, y, h, t, { alpha: p * prog }); }
  }

  /* les rayons de la source vers des cibles : l'existence donnée ;
     imp (0→1) y fait courir des pulsations continues ; prog les fait naître */
  function rayons(c, S, cibles, t, a = 1, imp = 0, prog = 1, crem = CREME_RGB) {
    if (a <= 0 || prog <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a;
    cibles.forEach(([cx, cy], k) => {
      const ex = mix(S[0], cx, clamp(prog)), ey = mix(S[1], cy, clamp(prog));
      const g = c.createLinearGradient(S[0], S[1], cx, cy);
      g.addColorStop(0, `rgba(${crem},0.6)`); g.addColorStop(1, `rgba(${crem},0.22)`);
      c.strokeStyle = g; c.lineWidth = 2.2; c.shadowColor = `rgb(${crem})`; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(S[0], S[1]); c.lineTo(ex, ey); c.stroke();
      if (imp > 0 && prog >= 1) for (let q = 0; q < 3; q++) {
        const u = ((t * 0.45 + q / 3 + k * 0.13) % 1);
        lueur(c, mix(S[0], cx, u), mix(S[1], cy, u), 22, crem, 0.4 * imp * Math.sin(u * Math.PI));
      }
    });
    c.restore();
  }

  /* ── LA LICORNE ── un cheval de profil, tourné vers la droite, avec la
     corne torsadée au front ; seulement pensée (pointillé). Pied en (x, y),
     h = hauteur au garrot. */
  /* adoucit une ligne brisée (Chaikin), en gardant ses deux bouts */
  function adoucit(pts, n = 2) { let p = pts; for (let k = 0; k < n; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); p = q; } return p; }
  const LICORNE = (function () {
    const B = bezier;
    /* un cheval de profil, tourné vers la droite ; garrot à 1. Le contour du
       corps passe par la pointe de la fesse, la croupe, le dos, le garrot,
       l'encolure épaisse qui monte à la nuque, le front, le chanfrein, le
       bout du nez, la ganache ronde, la gorge, la pointe de l'épaule et le
       poitrail ; puis le ventre, entre les membres */
    const corps = adoucit([[-0.53, -0.62], [-0.54, -0.78], [-0.49, -0.92], [-0.4, -1.0], [-0.2, -0.97], [-0.05, -0.94], [0.1, -0.97], [0.2, -1.0],
      [0.32, -1.08], [0.44, -1.22], [0.53, -1.36], [0.61, -1.45], [0.67, -1.45], [0.73, -1.35], [0.79, -1.24], [0.85, -1.14], [0.89, -1.08],
      [0.91, -1.03], [0.895, -0.99], [0.86, -0.985], [0.835, -1.0], [0.81, -0.995], [0.775, -1.03], [0.72, -1.07], [0.66, -1.09], [0.615, -1.14], [0.6, -1.22], [0.555, -1.13], [0.535, -0.99],
      [0.56, -0.85], [0.555, -0.73], [0.5, -0.63]], 3);
    const ventre = adoucit([[0.37, -0.57], [0.2, -0.52], [0.0, -0.51], [-0.15, -0.54], [-0.22, -0.6]], 3);
    /* l'antérieur : avant-bras, genou, canon, boulet, paturon, sabot */
    const avant = dx => adoucit([[0.5 + dx, -0.63], [0.49 + dx, -0.46], [0.47 + dx, -0.34], [0.465 + dx, -0.3], [0.462 + dx, -0.13], [0.47 + dx, -0.08], [0.515 + dx, -0.015], [0.535 + dx, 0], [0.445 + dx, 0], [0.44 + dx, -0.04], [0.428 + dx, -0.09], [0.424 + dx, -0.28], [0.418 + dx, -0.34], [0.395 + dx, -0.47], [0.37 + dx, -0.57]], 1);
    /* le postérieur : cuisse, grasset, jambe, jarret saillant en arrière,
       canon droit, boulet, sabot */
    const arriere = dx => adoucit([[-0.22 + dx, -0.6], [-0.26 + dx, -0.47], [-0.32 + dx, -0.35], [-0.35 + dx, -0.27], [-0.35 + dx, -0.12], [-0.343 + dx, -0.075], [-0.3 + dx, -0.015], [-0.285 + dx, 0], [-0.375 + dx, 0], [-0.385 + dx, -0.04], [-0.4 + dx, -0.09], [-0.405 + dx, -0.24], [-0.475 + dx, -0.315], [-0.482 + dx, -0.4], [-0.49 + dx, -0.5], [-0.53 + dx, -0.62]], 1);
    const queue = [B([[-0.49, -0.92], [-0.66, -0.92], [-0.7, -0.65], [-0.64, -0.36]], 14), B([[-0.5, -0.9], [-0.6, -0.82], [-0.62, -0.6], [-0.57, -0.42]], 14), B([[-0.48, -0.93], [-0.72, -0.98], [-0.78, -0.7], [-0.7, -0.44]], 14)];
    const criniere = []; for (let k = 0; k < 8; k++) { const u = k / 7, x = mix(0.58, 0.22, u), y = mix(-1.42, -1.02, u); criniere.push(B([[x, y], [x - 0.05, y + 0.02], [x - 0.08, y + 0.07], [x - 0.07, y + 0.14]], 8)); }
    const toupet = B([[0.645, -1.45], [0.69, -1.42], [0.7, -1.38], [0.69, -1.34]], 8);
    const oreille = [[0.6, -1.455], [0.575, -1.59], [0.635, -1.47]];
    const corne = [[0.68, -1.42], [0.87, -1.87], [0.725, -1.39]];
    const spires = []; for (let k = 1; k < 7; k++) { const u = k / 7, bx = mix(0.702, 0.87, u), by = mix(-1.405, -1.87, u), w = 0.03 * (1 - u); spires.push([[bx - w, by + w * 0.5], [bx + w, by - w * 0.35]]); }
    const naseau = B([[0.865, -1.07], [0.88, -1.085], [0.893, -1.07], [0.885, -1.055]], 6);
    const bouche = [[0.895, -1.0], [0.86, -1.005], [0.84, -1.0]];
    const ganache = B([[0.64, -1.13], [0.68, -1.2], [0.73, -1.19], [0.75, -1.11]], 10);
    const epaule = B([[0.23, -0.97], [0.36, -0.86], [0.44, -0.72], [0.47, -0.62]], 10);
    const hanche = B([[-0.36, -0.98], [-0.3, -0.85], [-0.25, -0.72], [-0.22, -0.62]], 10);
    const sabots = [0.44, 0.36, -0.39, -0.33].map(x0 => [[x0 - 0.005, -0.045], [x0 + 0.1, -0.045]]);
    return { sabots, bouche, corps, ventre, devant: [avant(-0.08), arriere(0.06)], derriere: [avant(0), arriere(0)], queue, criniere, toupet, oreille, corne, spires, naseau, ganache, epaule, hanche, oeil: [0.725, -1.32] };
  })();
  function licorne(c, x, y, h, prog, a) {
    const P = pts => pts.map(([u, v]) => [x + (u - 0.15) * h, y + v * h]);
    const op = { epaisseur: 1.8, pointille: [5, 6], lueur: 0, alpha: 0.6 * a };
    const pr = k => clamp(prog * 1.7 - k);
    /* les membres de l'autre côté, un peu plus pâles, derrière */
    LICORNE.devant.forEach(j => trace(c, P(j), pr(0.5), { ...op, alpha: 0.35 * a }));
    trace(c, P(LICORNE.corps), pr(0), op);
    trace(c, P(LICORNE.ventre), pr(0.3), op);
    LICORNE.derriere.forEach(j => trace(c, P(j), pr(0.4), op));
    for (const q of [LICORNE.epaule, LICORNE.hanche, LICORNE.ganache]) trace(c, P(q), pr(0.6), { ...op, alpha: 0.35 * a });
    LICORNE.queue.forEach(q => trace(c, P(q), pr(0.6), op));
    LICORNE.criniere.forEach(q => trace(c, P(q), pr(0.6), { ...op, epaisseur: 1.3 }));
    trace(c, P(LICORNE.toupet), pr(0.6), { ...op, epaisseur: 1.3 });
    trace(c, P(LICORNE.oreille), pr(0.5), op);
    trace(c, P(LICORNE.naseau), pr(0.5), { ...op, pointille: null, epaisseur: 1.3 });
    trace(c, P(LICORNE.bouche), pr(0.5), { ...op, pointille: null, epaisseur: 1.1 });
    LICORNE.sabots.forEach(q => trace(c, P(q), pr(0.6), { ...op, pointille: null, epaisseur: 1.3 }));
    trace(c, P(LICORNE.corne), pr(0.7), { ...op, alpha: 0.75 * a });
    LICORNE.spires.forEach(q => trace(c, P(q), pr(0.7), { ...op, pointille: null, epaisseur: 1.3, alpha: 0.7 * a }));
    const [ox, oy] = P([LICORNE.oeil])[0];
    c.save(); c.globalAlpha *= 0.6 * a * clamp(prog * 2 - 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill(); c.restore();
  }

  /* ── LE PAYSAGE ── un chêne au loin, un homme au premier plan, une
     étoile dans le ciel ; l'horizon passe à la hauteur des yeux de
     l'homme, comme dans une vue réelle. (Place reprise par la main 4.) */
  const PAYS = { horizon: 495, chene: [480, 522, 430], homme: [1180, 800, 330], etoile: [1500, 170, 14], source: [960, 110] };
  const CIBLES = [[480, 236], [1180, 562], [1500, 170]];
  /* le sol : de courts traits qui s'allongent et descendent à mesure qu'ils
     se rapprochent, quelques touffes d'herbe et cailloux */
  const SOL = (function () {
    const rnd = C.graine(4848), traits = [], touffes = [];
    for (let i = 0; i < 26; i++) { const pr = rnd(), y = 505 + pr * pr * 330, L = 14 + pr * 90, x = 140 + rnd() * 1640; if (Math.abs(x - 1180) < 140 && y > 760) continue; traits.push([[x - L / 2, y], [x + L / 2, y]]); }
    for (let i = 0; i < 16; i++) { const pr = 0.25 + rnd() * 0.75, y = 505 + pr * pr * 330, x = 160 + rnd() * 1600, hh = 6 + pr * 20; if (Math.abs(x - 1180) < 120 && y > 740) continue; const tf = []; for (let k = -2; k <= 2; k++) tf.push([[x + k * hh * 0.18, y], [x + k * hh * 0.45 + (rnd() - 0.5) * hh * 0.2, y - hh * (0.7 + rnd() * 0.4)]]); touffes.push({ x, y, tf }); }
    return { traits, touffes };
  })();
  /* les petites choses du ciel : d'autres étoiles, plus lointaines */
  const CIEL = (function () { const rnd = C.graine(515), p = []; for (let i = 0; i < 34; i++) { const x = 90 + rnd() * 1740, y = 40 + rnd() * 400; if (x > 260 && x < 700 && y > 70) continue; if (Math.hypot(x - 960, y - 110) < 160) continue; p.push([x, y, 0.8 + rnd() * 1.8]); } return p; })();

  function sol(c, prog, a, eclat = 0) {
    trace(c, [[100, PAYS.horizon], [1820, PAYS.horizon]], prog, { epaisseur: 1.4, alpha: 0.5 * a, lueur: 0 });
    SOL.traits.forEach((tr, i) => trace(c, tr, clamp(prog * 2 - 0.6 - i * 0.01), { epaisseur: 1, alpha: 0.28 * a + 0.3 * eclat * a, lueur: eclat ? 6 : 0 }));
    SOL.touffes.forEach(({ tf }, i) => tf.forEach(b => trace(c, b, clamp(prog * 2 - 0.9 - i * 0.02), { epaisseur: 1, alpha: 0.4 * a + 0.4 * eclat * a, lueur: eclat ? 6 : 0 })));
  }

  /* la phrase de l'Exode, dans la forme de la case FORMULE de la main 2 :
     Literata italique 44 px, guillemets, étiquette mono 16 crème 48 px
     sous la ligne de base */
  const FORMULE = { police: 'literata', italique: true, taille: 44 };

  const T = {
    pere: Q('Les Pères de'), revel: Q('révélation sur'), ceQue: Q('ce que Dieu est'),
    prenez: Q('Prenez n’importe'), chene: Q('un chêne'), homme: Q('un homme'), etoile: Q('une étoile'),
    deux: Q('deux questions'), ceQuelle: Q('Ce qu’elle est : c’est'), essence: Q('son essence'),
    soit: Q('le fait qu’elle soit'), existence: Q('son existence. Savoir'), licorne: Q('une licorne ne'), existe: Q('existe. Pour'),
    pour: Q('Pour toute créature'), suffit: Q('Ce qu’elle est ne suffit'), recu: Q('elle a reçu'), pourrait: Q('pourrait ne pas'), etreFin: FD('pourrait ne pas être'),
    enDieu: Q('En Dieu, il'), ilEst: Q('Ce qu’il est et'), quilSoit: Q('le fait qu’il soit'), fontUn: Q('font qu’un'), detre: Q('est d’être'),
    recoit: Q('Il ne reçoit'), thomas: Q('Saint Thomas'), etreMeme: Q('l’Être même subsistant'), plenitude: Q('Il est l’être lui-même'), plenFin: FD('toute sa plénitude'),
    toute: Q('Toute créature tient'), instant: Q('à chaque instant'), donne: Q('Dieu donne d’exister'), chaque: Q('à chaque chose'),
    reel: Q('ce qu’il donne est réel'), bien: Q('un être bien'), deLui: Q('qu’elle reçoit de lui'), finDeLui: FD('qu’elle reçoit de lui'),
    augustin: Q('Saint Augustin'), vraiment: Q('être vraiment'), passent: Q('Les créatures passent'), etaient: Q('ne sont plus'), seront: Q('pas encore ce'),
    demeure: Q('Dieu, lui, demeure'), eternel: Q('un éternel aujourd’hui'), auj: FD('éternel aujourd’hui'),
    savoir: Q('Savoir que Dieu est'), connaissons: Q('Nous le connaissons'), tour: Q('le tour'), connaitre: Q('Connaître Dieu'), depasse: Q('dépasse toute connaissance'), fin1: FD('toute connaissance'),
  };

  /* ── 1. « Je suis celui qui suis » ── la phrase entendue sous le titre
     reste posée, déjà dite ; c'est d'elle que partent les Pères. */
  F.scene({ id: 'm3-formule', t0: 459.8, t1: T.prenez - 0.3, fondu: 0.6, dessine(c, s) {
    const g = vers(s.t, T.revel, 1.2);
    texte(c, '« Je suis celui qui suis »', 960, 400, { police: FORMULE.police, italique: FORMULE.italique, taille: FORMULE.taille, lueur: 10 + 14 * g });
    etiq(c, 'Exode 3:14', 960, 448, 1, { espace: 4, taille: 16 });
    mot(c, 'ce que Dieu est', 960, 540, vers(s.t, T.ceQue, 0.5), 1, { taille: 34 });
  } });

  /* ── 2. Le paysage : un chêne, un homme, une étoile ; puis ce qu'ils
     sont et qu'ils soient ; la lumière qui les fait être ── */
  F.scene({ id: 'm3-paysage', t0: T.prenez - 0.1, t1: T.finDeLui + 0.4, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    /* le paysage s'efface pendant l'excursion des deux questions (vers les
       deux panneaux), puis revient */
    const vis = 1 - vers(t, T.deux + 0.3, 0.8) * (1 - vers(t, T.existe + 1.0, 0.7));
    if (vis > 0.01) {
      c.save(); c.globalAlpha *= vis;
      const sourceY = mix(-90, PAYS.source[1], doux(clamp((t - T.enDieu) / 1.6)));
      const recu = vers(t, T.recu, 0.9);                       /* la lumière qui vient d'en haut */
      const pense = vers(t, T.suffit, 0.7) * (1 - recu);         /* ce qu'elle est seulement */
      /* « elle pourrait ne pas être » : un battement vers le pointillé */
      const tremble = Math.sin(clamp((t - T.pourrait) / (T.etreFin - T.pourrait + 0.3)) * Math.PI) * 0.75;
      const e = clamp(1 - pense - tremble);
      /* un être bien à elle : la lueur propre de chaque créature */
      const propre = vers(t, T.bien, 0.8);
      const propreK = accent(t, T.bien, T.finDeLui + 0.5);
      sol(c, entre(t, T.prenez, T.prenez + 1.6), 1, 0.6 * vers(t, T.chaque, 1.4));
      /* le ciel : les petites étoiles s'allument au passage de l'onde */
      const onde = (t - T.donne) * 520;
      CIEL.forEach(([x, y, r]) => { const d = Math.hypot(x - 960, y - sourceY); const v = onde > d ? lisse((onde - d) / 160) : 0; if (v > 0) { c.save(); c.globalAlpha *= v * 0.8; C.etoile(c, x, y, r * 2.2, t + x); c.restore(); } });
      if (onde > 0 && onde < 2200) { c.save(); c.globalAlpha *= 0.18 * (1 - onde / 2200); trace(c, F.cercle(960, sourceY, onde, 140), 1, { epaisseur: 2, couleur: COUL.creme, lueur: 14 }); c.restore(); }
      /* la source, et ses rayons vers chaque créature : venus d'en haut dès
         « elle a reçu d'exister », puis de la source qui paraît ; plus forts
         et parcourus de pulsations à « à chaque instant » */
      if (t > T.recu - 0.2) {
        const ap = t < T.enDieu ? recu * (1 - 0.5 * tremble) : 1;
        const fortRay = mix(0.55, 1, vers(t, T.toute, 1.0)) * (1 - 0.45 * vers(t, T.enDieu + 0.4, 0.6) * (1 - vers(t, T.toute - 0.3, 0.8)));
        rayons(c, [960, sourceY], CIBLES, t, ap * fortRay, vers(t, T.instant, 0.8), clamp((t - T.recu) / 1.0));
        const plein = vers(t, T.plenitude, T.plenFin - T.plenitude);
        /* la source, d'un autre ordre que l'étoile : bien plus grande, avec
           son halo crème et ses longs rayons (forme reprise par la main 4) */
        c.save(); c.globalAlpha *= ap;
        lueur(c, PAYS.source[0], sourceY, 330 + 60 * plein, CREME_RGB, 0.16 + 0.06 * plein);
        C.source(c, PAYS.source[0], sourceY, 64 + 10 * plein, t, { force: 1.15 + 0.3 * plein, rayons: 1.1 + 0.6 * plein, nombre: 32 });
        c.restore();
      }
      /* les trois créatures */
      const [cx, cy, ch] = PAYS.chene, [hx, hy, hh] = PAYS.homme, [ex, ey, er] = PAYS.etoile;
      if (propre > 0) { lueur(c, cx, cy - ch * 0.62, 150, CREME_RGB, 0.16 * propre + 0.18 * propreK); lueur(c, hx, hy - hh * 0.62, 70, CREME_RGB, 0.2 * propre + 0.22 * propreK); lueur(c, ex, ey, 60, CREME_RGB, 0.2 * propre + 0.22 * propreK); }
      creature(c, 'chene', cx, cy, ch, t, e, 1, entre(t, T.chene - 0.1, T.chene + 1.6));
      creature(c, 'homme', hx, hy, hh, t, e, 1, entre(t, T.homme - 0.1, T.homme + 1.3));
      creature(c, 'etoile', ex, ey, er, t, e, vers(t, T.etoile, 0.6));
      /* « en Dieu », ses deux faces ne font qu'un : être (sous la source,
         entre les rayons) */
      const mf = vers(t, T.enDieu + 1.4, 0.6) * (1 - vers(t, T.thomas + 0.8, 0.6));
      if (mf > 0) {
        const u = doux(clamp((t - T.fontUn) / (T.detre - T.fontUn)));
        const k1 = accent(t, T.ilEst, T.quilSoit), k2 = accent(t, T.quilSoit, T.fontUn + 0.4);
        mot(c, 'essence', mix(830, 960, u), 212, mf * (1 - lisse(u * 2)), k1, { taille: 36 });
        mot(c, 'existence', mix(1095, 960, u), 212, mf * (1 - lisse(u * 2)), k2, { taille: 36 });
        mot(c, 'être', 960, 214, mf * lisse(u * 2 - 1), 1, { taille: 50 });
      }
      const th = vers(t, T.thomas, 0.6) * (1 - vers(t, T.toute - 0.2, 0.8));
      if (th > 0) {
        texte(c, '« l’Être même subsistant »', 960, 222, { police: 'literata', italique: true, taille: 38, alpha: vers(t, T.etreMeme, 0.5) * th, lueur: 10 });
        etiq(c, 'SAINT THOMAS D’AQUIN', 960, 268, th);
      }
      c.restore();
    }
    /* ── l'excursion : deux panneaux, ce qu'elle est / qu'elle soit ── */
    const pan = vers(t, T.deux + 0.7, 0.8) * (1 - vers(t, T.existe + 0.4, 0.75));
    if (pan > 0.01) {
      c.save(); c.globalAlpha *= pan;
      trace(c, [[960, 150], [960, 760]], 1, { epaisseur: 1, alpha: 0.25, lueur: 0 });
      const kE = accent(t, T.essence, T.existence) , kX = vers(t, T.existence - 0.1, 0.4);
      const essA = vers(t, T.ceQuelle, 0.6), exA = vers(t, T.soit, 0.6);
      etiq(c, 'CE QU’ELLE EST', 520, 214, essA, { couleur: 'rgba(255,255,255,0.7)' });
      mot(c, 'essence', 520, 168, vers(t, T.essence, 0.5) * (1 - 0.55 * kX), kE, { taille: 46 });
      etiq(c, 'QU’ELLE SOIT', 1400, 214, exA, { couleur: 'rgba(255,255,255,0.7)' });
      mot(c, 'existence', 1400, 168, vers(t, T.existence, 0.5), kX, { taille: 46 });
      /* à gauche : la forme seule (le chêne, puis la licorne) ; à droite :
         le chêne qui est là, sur la terre */
      const li = vers(t, T.licorne - 0.2, 0.7);
      if (essA > 0) C.chene(c, 520, 720, 420, entre(t, T.ceQuelle, T.ceQuelle + 1.8), { pointille: true, alpha: 1 - li });
      if (li > 0) licorne(c, 520, 720, 250, entre(t, T.licorne - 0.1, T.licorne + 1.4), li);
      trace(c, [[1110, 720], [1690, 720]], exA, { epaisseur: 1.4, alpha: 0.5, lueur: 0 });
      if (exA > 0) { lueur(c, 1400, 440, 260, CREME_RGB, 0.12 * exA * (1 - li)); C.chene(c, 1400, 720, 420, entre(t, T.soit, T.soit + 1.6), { alpha: 1 - li }); }
      if (li > 0) texte(c, 'existe ?', 1400, 520, { police: 'inter', poids: 500, taille: 40, couleur: COUL.attenue, alpha: vers(t, T.licorne + 1.3, 0.6) * li });
      c.restore();
    }
  } });

  /* ── LA LIGNE DU TEMPS ── le chêne à trois âges sur la ligne qui avance :
     ce qu'il était (atténué), ce qu'il est (allumé), ce qu'il sera
     (pointillé). Reprise pour « éternel » dans « Ce que Dieu est ». */
  function ligneTemps(c, t, x0, x1, y, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, prog = o.prog == null ? 1 : o.prog, L = x1 - x0;
    c.save(); c.globalAlpha *= a;
    trace(c, [[x0, y], [x1, y]], prog, { epaisseur: 1.6, alpha: 0.6, lueur: 0 });
    if (prog >= 1) trace(c, [[x1 - 16, y - 8], [x1, y], [x1 - 16, y + 8]], 1, { epaisseur: 1.6, alpha: 0.6, lueur: 0 });
    const ec = o.echelle || 1, eg = o.egal || 0;   /* eg : tous éclairés d'égale lumière */
    const px = [x0 + L * 0.2, x0 + L * 0.5, x0 + L * 0.8];
    const passe = o.passe == null ? 1 : o.passe, futur = o.futur == null ? 1 : o.futur, present = o.present == null ? 1 : o.present;
    /* eg : la même lumière sur les trois âges, tous présents à Dieu ;
       chacun garde sa forme (passé atténué, avenir en pointillé), car pour
       nous ils restent passé et avenir */
    if (eg > 0) [[0, 160], [1, 290], [2, 370]].forEach(([k, hh]) => lueur(c, px[k], y - hh * ec * 0.55, hh * ec * 0.75, CREME_RGB, 0.2 * eg));
    if (passe > 0) { c.save(); c.globalAlpha *= passe; C.chene(c, px[0], y, 160 * ec, 1, { alpha: 0.42 + 0.25 * eg, lueur: 0 }); c.restore(); }
    if (present > 0) { c.save(); c.globalAlpha *= present; C.chene(c, px[1], y, 290 * ec, 1, {}); c.restore(); }
    if (futur > 0) { c.save(); c.globalAlpha *= futur; C.chene(c, px[2], y, 370 * ec, 1, { pointille: true, alpha: 1 + 0.6 * eg }); c.restore(); }
    const et = o.etiquettes == null ? 1 : o.etiquettes;
    if (et > 0) {
      etiq(c, 'CE QU’IL ÉTAIT', px[0], y + 40, et * passe, { couleur: 'rgba(255,255,255,0.6)', taille: 16, espace: 3 });
      etiq(c, 'CE QU’IL EST', px[1], y + 40, et * present, { couleur: 'rgba(255,255,255,0.85)', taille: 16, espace: 3 });
      etiq(c, 'CE QU’IL SERA', px[2], y + 40, et * futur, { couleur: 'rgba(255,255,255,0.6)', taille: 16, espace: 3 });
    }
    c.restore();
    return px;
  }

  /* ── 3. Augustin : ce qui passe, et celui qui demeure ── */
  F.scene({ id: 'm3-augustin', t0: T.augustin - 0.3, t1: T.savoir - 0.2, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    etiq(c, 'SAINT AUGUSTIN', 960, 92, vers(t, T.augustin, 0.6));
    const ph = vers(t, T.vraiment, 0.6) * (1 - vers(t, T.demeure - 0.6, 0.8));
    texte(c, 'être vraiment, c’est ne pas changer', 960, 168, { police: 'inter', poids: 500, taille: 40, alpha: ph, lueur: 8 });
    /* la source descend sur la ligne : la même lumière pour tous les temps */
    const so = vers(t, T.demeure, 1.0);
    const eg = vers(t, T.eternel - 0.4, 1.2);
    if (so > 0) {
      c.save(); c.globalAlpha *= so;
      /* la nappe de lumière, égale d'un bout à l'autre de la ligne */
      const g = c.createLinearGradient(0, 230, 0, 720);
      g.addColorStop(0, `rgba(${CREME_RGB},${0.10 + 0.06 * eg})`); g.addColorStop(1, `rgba(${CREME_RGB},0)`);
      c.fillStyle = g; c.beginPath(); c.moveTo(930, 230); c.lineTo(990, 230); c.lineTo(1720, 720); c.lineTo(200, 720); c.closePath(); c.fill();
      C.source(c, 960, 230, 38, t, { rayons: 0.5 });
      c.restore();
    }
    ligneTemps(c, t, 220, 1700, 700, {
      prog: entre(t, T.vraiment, T.vraiment + 1.4),
      present: vers(t, T.vraiment + 0.4, 0.8), passe: vers(t, T.etaient, 0.8), futur: vers(t, T.seront, 0.8), egal: eg,
    });
    mot(c, 'un éternel aujourd’hui', 960, 812, vers(t, T.eternel, 0.6), 1, { taille: 38 });
  } });

  /* ── 4. Le connaître sans en faire le tour ── */
  F.scene({ id: 'm3-connaitre', t0: T.savoir - 0.3, t1: Math.min(T.fin1, A2 - 0.9), fondu: 0.6, dessine(c, s) {
    const t = s.t;
    const sy = mix(230, 400, doux(clamp((t - T.savoir) / 1.4)));
    const dep = vers(t, T.connaitre, T.fin1 - T.connaitre);
    C.source(c, 960, sy, 50 + 14 * dep, t, { rayons: 0.9 + 2.2 * dep, force: 1 + 0.4 * dep, nombre: 32 });
    etiq(c, 'L’ÊTRE MÊME', 960, sy + 150, vers(t, T.savoir + 1.0, 0.6) * (1 - vers(t, T.connaissons + 0.5, 0.8)));
    /* notre connaissance : un trait qui tourne autour, vrai, mais qui ne se
       referme jamais */
    const av = entre(t, T.connaissons, T.tour + 0.6), R = 200;
    const fin = 0.86 * doux(av);
    if (fin > 0) {
      const pts = []; for (let k = 0; k <= 120; k++) { const a = -Math.PI / 2 + fin * Math.PI * 2 * k / 120; pts.push([960 + Math.cos(a) * R, 400 + Math.sin(a) * R]); }
      trace(c, pts, 1, { epaisseur: 2.4, couleur: COUL.creme, alpha: mix(0.95, 0.45, dep), lueur: 10 });
      lueur(c, 960, 400, R, '255,255,255', 0.08 * vers(t, T.connaissons + 0.4, 0.8));
      const a = -Math.PI / 2 + fin * Math.PI * 2;
      etiq(c, 'NOTRE CONNAISSANCE', 960, 400 + R + 60, vers(t, T.connaissons + 0.6, 0.6), { couleur: 'rgba(255,255,255,0.7)', espace: 3 });
    }
  } });

  /* ── DESSINS DE « CE QUE DIEU EST » ── */
  /* une face pleine : remplie de noir (elle cache ce qui est derrière),
     puis son contour */
  function face(c, pts, prog, o = {}) {
    if (prog <= 0) return;
    c.save(); c.globalAlpha *= clamp(prog * 3); c.fillStyle = '#000'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore();
    trace(c, pts.concat([pts[0]]), prog, { epaisseur: o.epaisseur || 1.7, alpha: o.alpha == null ? 0.95 : o.alpha, lueur: o.lueur == null ? 5 : o.lueur, couleur: o.couleur });
  }

  /* ── LE TEMPLE DE SALOMON ── d'après 1 Rois 6-7 : la maison longue de
     60 coudées, large de 20, haute de 30 ; le vestibule de 10 coudées de
     profondeur devant elle ; les chambres latérales à trois étages, plus
     basses, le long des côtés ; les fenêtres hautes ; les deux colonnes de
     bronze, Yakîn et Boaz, de 18 coudées, avec leurs chapiteaux de 5
     coudées (treillis, grenades, fleurs de lis), dressées devant le
     vestibule. Vue de trois quarts, sur son parvis. Pied au centre de la
     façade en (x, y), h = hauteur totale à l'image. */
  function temple(c, x, y, h, prog = 1, o = {}) {
    /* vue de trois quarts assez tournée pour que la maison montre sa
       longueur : trois fois plus longue que large (1 Rois 6:2) */
    const u = h / 50, a = o.alpha == null ? 1 : o.alpha;
    const P = (cx, hy, d = 0) => [x + (cx - 29 + d * 0.78) * u, y - (hy + d * 0.2) * u];
    c.save(); c.globalAlpha *= a;
    const pr = k => clamp(prog * 2.2 - k * 0.12);
    /* le parvis */
    face(c, [P(-24, 2, 0), P(24, 2, 0), P(24, 2, 76), P(-24, 2, 76)], pr(0), { alpha: 0.5, lueur: 0 });
    face(c, [P(24, 0, 0), P(24, 0, 76), P(24, 2, 76), P(24, 2, 0)], pr(0), { alpha: 0.5, lueur: 0 });
    /* la maison : son toit et son flanc droit */
    face(c, [P(-10, 32, 10), P(10, 32, 10), P(10, 32, 70), P(-10, 32, 70)], pr(1));
    face(c, [P(10, 2, 10), P(10, 2, 70), P(10, 32, 70), P(10, 32, 10)], pr(1));
    /* les fenêtres hautes, au-dessus des chambres */
    for (let d = 14; d <= 64; d += 6) face(c, [P(10, 21, d), P(10, 21, d + 2.4), P(10, 28, d + 2.4), P(10, 28, d)], pr(3), { epaisseur: 1.1, alpha: 0.7, lueur: 0 });
    /* les chambres latérales, à gauche (de face) et à droite */
    face(c, [P(-17, 17, 10), P(-10, 17, 10), P(-10, 17, 70), P(-17, 17, 70)], pr(2), { alpha: 0.8 });
    face(c, [P(-17, 2, 10), P(-10, 2, 10), P(-10, 17, 10), P(-17, 17, 10)], pr(2), { alpha: 0.8 });
    face(c, [P(10, 17, 10), P(17, 17, 10), P(17, 17, 70), P(10, 17, 70)], pr(2), { alpha: 0.8 });
    face(c, [P(17, 2, 10), P(17, 2, 70), P(17, 17, 70), P(17, 17, 10)], pr(2), { alpha: 0.8 });
    face(c, [P(10, 2, 10), P(17, 2, 10), P(17, 17, 10), P(10, 17, 10)], pr(2), { alpha: 0.8 });
    /* les trois étages des chambres */
    for (const hy of [7, 12]) { trace(c, [P(17, hy, 10), P(17, hy, 70)], pr(3), { epaisseur: 1, alpha: 0.45, lueur: 0 }); trace(c, [P(10, hy, 10), P(17, hy, 10)], pr(3), { epaisseur: 1, alpha: 0.45, lueur: 0 }); trace(c, [P(-17, hy, 10), P(-10, hy, 10)], pr(3), { epaisseur: 1, alpha: 0.45, lueur: 0 }); }
    /* le vestibule : toit, flanc, façade */
    face(c, [P(-10, 32, 0), P(10, 32, 0), P(10, 32, 10), P(-10, 32, 10)], pr(3));
    face(c, [P(10, 2, 0), P(10, 2, 10), P(10, 32, 10), P(10, 32, 0)], pr(3));
    face(c, [P(-10, 2, 0), P(10, 2, 0), P(10, 32, 0), P(-10, 32, 0)], pr(3));
    trace(c, [P(-10, 29.5, 0), P(10, 29.5, 0)], pr(4), { epaisseur: 1.1, alpha: 0.6, lueur: 0 });
    /* la grande porte du vestibule */
    face(c, [P(-5, 2, 0), P(5, 2, 0), P(5, 22, 0), P(-5, 22, 0)], pr(4), { epaisseur: 1.5 });
    trace(c, [P(-6, 23.2, 0), P(6, 23.2, 0)], pr(4), { epaisseur: 1.3, alpha: 0.7, lueur: 0 });
    /* l'avant du parvis et ses marches */
    face(c, [P(-24, 0, 0), P(24, 0, 0), P(24, 2, 0), P(-24, 2, 0)], pr(0), { alpha: 0.6, lueur: 0 });
    for (let k = 0; k < 3; k++) face(c, [P(-6, k * 0.67, -3 + k), P(6, k * 0.67, -3 + k), P(6, (k + 1) * 0.67, -3 + k), P(-6, (k + 1) * 0.67, -3 + k)], pr(4), { epaisseur: 1.1, alpha: 0.6, lueur: 0 });
    /* Yakîn et Boaz */
    for (const cx of [-7.8, 7.8]) {
      const d = -2.5, r = 1.9;
      face(c, [P(cx - r, 2, d), P(cx + r, 2, d), P(cx + r, 20, d), P(cx - r, 20, d)], pr(5), { epaisseur: 1.5 });
      trace(c, [P(cx + r * 0.45, 2.5, d), P(cx + r * 0.45, 19.5, d)], pr(5), { epaisseur: 0.9, alpha: 0.4, lueur: 0 });
      /* le chapiteau : un bulbe couvert de treillis, deux rangs de grenades, la fleur de lis */
      const bulbe = bezier([P(cx - r, 20, d), P(cx - r * 1.5, 21.5, d), P(cx - r * 1.45, 24, d), P(cx - r * 1.05, 25, d)], 10).concat(bezier([P(cx + r * 1.05, 25, d), P(cx + r * 1.45, 24, d), P(cx + r * 1.5, 21.5, d), P(cx + r, 20, d)], 10));
      face(c, bulbe, pr(6), { epaisseur: 1.5 });
      for (let k = -3; k <= 3; k++) { trace(c, [P(cx + k * 0.6 - 0.9, 20.6, d), P(cx + k * 0.6 + 0.9, 24.4, d)], pr(6), { epaisseur: 0.8, alpha: 0.45, lueur: 0 }); trace(c, [P(cx + k * 0.6 + 0.9, 20.6, d), P(cx + k * 0.6 - 0.9, 24.4, d)], pr(6), { epaisseur: 0.8, alpha: 0.45, lueur: 0 }); }
      for (const hy of [21.1, 24.3]) for (let k = -2; k <= 2; k++) { const [gx, gy] = P(cx + k * 0.95, hy, d); c.save(); c.globalAlpha *= 0.8 * pr(7); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(gx, gy, u * 0.32, 0, Math.PI * 2); c.stroke(); c.restore(); }
      const lis = []; for (let k = -2; k <= 2; k++) lis.push(...bezier([P(cx + k * 0.42 - 0.2, 25, d), P(cx + k * 0.5, 26.6, d), P(cx + k * 0.5, 26.6, d), P(cx + k * 0.42 + 0.2, 25, d)], 6));
      trace(c, lis, pr(7), { epaisseur: 1.1, alpha: 0.85, lueur: 4 });
    }
    c.restore();
  }

  /* ── UN SÉRAPHIN ── Isaïe 6:2 : six ailes ; deux lui couvrent la face,
     deux les pieds, deux lui servent à voler. Une forme de lumière, sans
     visage (la face est couverte). Centre du corps en (x, y), hauteur h ;
     sens = 1 ou -1 (tourné vers la droite ou la gauche). */
  /* une aile d'oiseau, dépliée : l'épaule B, le poignet W, le bout T ; les
     rémiges partent du bord d'attaque (longues au bout, plus courtes vers
     le corps) et s'orientent de la direction du bout (angTip) à celle du
     bord de fuite (angDos) ; les couvertures recouvrent leur base. L :
     longueur des plus longues pennes. */
  function aile(c, B, W, T, L, angDos, a, n = 13) {
    const seg = [[T, W, 0.38], [W, B, 0.62]];
    const le = u => u < 0.38 ? [mix(T[0], W[0], u / 0.38), mix(T[1], W[1], u / 0.38)] : [mix(W[0], B[0], (u - 0.38) / 0.62), mix(W[1], B[1], (u - 0.38) / 0.62)];
    const angTip = Math.atan2(T[1] - W[1], T[0] - W[0]);
    const mixA = (p, q, k) => { let d = q - p; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return p + d * k; };
    const P = [];
    for (let i = 0; i <= n; i++) {
      const u = 0.02 + i / n * 0.93, b0 = le(u);
      const ang = mixA(angTip, angDos, lisse(clamp(u / 0.5)));
      const len = L * (u < 0.38 ? mix(0.8, 1, u / 0.38) : mix(1, 0.5, (u - 0.38) / 0.62));
      P.push({ b: b0, ang, len, w: L * 0.085 });
    }
    c.save(); c.globalAlpha *= a;
    const plume = (b0, ang, len, w, al) => {
      const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
      const tip = [b0[0] + ux * len, b0[1] + uy * len];
      const pts = bezier([[b0[0] + nx * w * 0.4, b0[1] + ny * w * 0.4], [b0[0] + ux * len * 0.45 + nx * w, b0[1] + uy * len * 0.45 + ny * w], [tip[0] + nx * w * 0.9 - ux * w * 0.2, tip[1] + ny * w * 0.9 - uy * w * 0.2], tip,
        [tip[0] - nx * w * 0.9 - ux * w * 0.2, tip[1] - ny * w * 0.9 - uy * w * 0.2], [b0[0] + ux * len * 0.45 - nx * w, b0[1] + uy * len * 0.45 - ny * w], [b0[0] - nx * w * 0.4, b0[1] - ny * w * 0.4]], 8);
      c.save(); c.fillStyle = '#000'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore();
      trace(c, pts, 1, { epaisseur: 1.3, alpha: al, lueur: 5 });
      trace(c, [[b0[0] + ux * len * 0.2, b0[1] + uy * len * 0.2], [b0[0] + ux * len * 0.92, b0[1] + uy * len * 0.92]], 1, { epaisseur: 0.8, alpha: al * 0.45, lueur: 0 });
    };
    /* des pennes du corps vers le bout : celles du bout passent dessus */
    for (let i = P.length - 1; i >= 0; i--) plume(P[i].b, P[i].ang, P[i].len, P[i].w, 0.9);
    /* les couvertures : deux rangs de petites plumes sur la base des pennes */
    for (const [k, f] of [[0.42, 0.75], [0.22, 0.95]]) for (let i = P.length - 1; i >= 0; i -= 1) plume(P[i].b, P[i].ang, P[i].len * k, P[i].w * 1.15, f);
    /* le bord d'attaque */
    const bord = []; for (let k = 0; k <= 30; k++) bord.push(le(k / 30 * 0.97));
    trace(c, bord, 1, { epaisseur: 2, alpha: 1, lueur: 8 });
    c.restore();
  }
  function seraphin(c, x, y, h, t, a = 1, sens = 1) {
    if (a <= 0) return;
    const bat = Math.sin(t * 1.7 + sens) * 0.03 * h;
    const X = v => x + v * h;
    /* les deux ailes qui volent, grandes, levées */
    aile(c, [X(-0.08), y - 0.19 * h], [X(-0.36), y - 0.46 * h - bat * 0.5], [X(-0.72), y - 0.5 * h - bat], 0.32 * h, Math.PI / 2 + 0.35, a);
    aile(c, [X(0.08), y - 0.19 * h], [X(0.36), y - 0.46 * h - bat * 0.5], [X(0.72), y - 0.5 * h - bat], 0.32 * h, Math.PI / 2 - 0.35, a);
    /* le corps : une longue robe, des épaules à l'ourlet, les manches qui
       descendent vers les mains jointes */
    const robe = bezier([[X(-0.1), y - 0.2 * h], [X(-0.12), y - 0.05 * h], [X(-0.1), y + 0.2 * h], [X(-0.12), y + 0.4 * h], [X(-0.04), y + 0.42 * h], [X(0.04), y + 0.42 * h], [X(0.12), y + 0.4 * h], [X(0.1), y + 0.2 * h], [X(0.12), y - 0.05 * h], [X(0.1), y - 0.2 * h], [X(0.03), y - 0.235 * h], [X(-0.03), y - 0.235 * h], [X(-0.1), y - 0.2 * h]], 10);
    face(c, robe, 1, { alpha: a * 0.9, lueur: 6 });
    for (const sg of [-1, 1]) trace(c, bezier([[X(sg * 0.1), y - 0.19 * h], [X(sg * 0.11), y - 0.1 * h], [X(sg * 0.07), y - 0.03 * h], [X(sg * 0.025), y - 0.0 * h]], 12), 1, { epaisseur: 1.3, alpha: a * 0.8, lueur: 4 });
    face(c, F.cercle(X(0), y - 0.005 * h, 0.03 * h, 20), 1, { epaisseur: 1.3, alpha: a, lueur: 6 });
    for (const v of [-0.05, 0, 0.05]) trace(c, [[X(v * 0.9), y + 0.05 * h], [X(v * 1.4), y + 0.4 * h]], 1, { epaisseur: 0.9, alpha: a * 0.35, lueur: 0 });
    /* la tête, qu'on devine derrière les ailes qui couvrent la face */
    face(c, F.cercle(X(0), y - 0.31 * h, 0.065 * h, 30), 1, { epaisseur: 1.4, alpha: a * 0.8, lueur: 8 });
    lueur(c, X(0), y - 0.33 * h, 0.12 * h, CREME_RGB, 0.25 * a);
    /* deux ailes qui couvrent les pieds */
    aile(c, [X(-0.09), y + 0.08 * h], [X(-0.2), y + 0.26 * h], [X(0.04), y + 0.46 * h], 0.17 * h, 0.55, a, 11);
    aile(c, [X(0.09), y + 0.08 * h], [X(0.2), y + 0.26 * h], [X(-0.04), y + 0.46 * h], 0.17 * h, Math.PI - 0.55, a, 11);
    /* les pieds, qui dépassent sous les ailes du bas, et les chevilles */
    for (const sg of [-1, 1]) face(c, bezier([[X(sg * 0.012), y + 0.6 * h], [X(sg * 0.02), y + 0.66 * h], [X(sg * 0.05), y + 0.68 * h], [X(sg * 0.058), y + 0.655 * h], [X(sg * 0.06), y + 0.63 * h], [X(sg * 0.05), y + 0.6 * h], [X(sg * 0.012), y + 0.6 * h]], 6), 1, { epaisseur: 1.2, alpha: a, lueur: 5 });
    for (const sg of [-1, 1]) trace(c, [[X(sg * 0.025), y + 0.5 * h], [X(sg * 0.03), y + 0.6 * h]], 1, { epaisseur: 1.2, alpha: a * 0.8, lueur: 4 });
    /* deux ailes qui couvrent la face, croisées devant elle */
    aile(c, [X(-0.08), y - 0.2 * h], [X(-0.2), y - 0.42 * h], [X(0.08), y - 0.31 * h], 0.15 * h, Math.PI / 2 - 0.25, a, 11);
    aile(c, [X(0.08), y - 0.2 * h], [X(0.2), y - 0.42 * h], [X(-0.08), y - 0.31 * h], 0.15 * h, Math.PI / 2 + 0.25, a, 11);
  }


  /* ── LA JARRE ── une jarre à eau de terre cuite, comme en Israël
     ancien : fond plat, panse ovoïde, épaule, col court, lèvre, deux anses
     de l'épaule au col. Pied en (x, y), hauteur h. */
  const JARRE = (function () {
    const d = bezier([[0.13, -1.0], [0.155, -0.99], [0.16, -0.965], [0.12, -0.94], [0.1, -0.9], [0.1, -0.84], [0.11, -0.8], [0.24, -0.76], [0.34, -0.66], [0.36, -0.5], [0.37, -0.3], [0.28, -0.1], [0.16, -0.02], [0.15, -0.01], [0.13, 0], [0, 0]], 10);
    const g = d.map(([u, v]) => [-u, v]).reverse();
    const profil = g.concat(d.slice(1));
    const levre = bezier([[-0.13, -1.0], [-0.1, -0.975], [0.1, -0.975], [0.13, -1.0]], 10);
    const anse = s => bezier([[s * 0.2, -0.77], [s * 0.36, -0.8], [s * 0.34, -0.93], [s * 0.11, -0.9]], 12);
    return { profil, levre, anses: [anse(1), anse(-1)] };
  })();
  function jarre(c, x, y, h, prog, o = {}) {
    const P = pts => pts.map(([u, v]) => [x + u * h, y + v * h]);
    const pt = o.pointille, a = o.alpha == null ? 1 : o.alpha;
    const op = pt ? { epaisseur: 1.6, pointille: [5, 7], lueur: 0, alpha: 0.5 * a } : { epaisseur: 2.2, lueur: 8, alpha: a };
    trace(c, P(JARRE.profil), prog, op);
    trace(c, P(JARRE.levre), clamp(prog * 2 - 1), op);
    JARRE.anses.forEach(q => trace(c, P(q), clamp(prog * 2 - 1), op));
    if (!pt && prog >= 1) { trace(c, P(bezier([[-0.33, -0.62], [-0.1, -0.58], [0.1, -0.58], [0.33, -0.62]], 12)), 1, { epaisseur: 1, alpha: 0.4 * a, lueur: 0 }); trace(c, P(bezier([[-0.355, -0.55], [-0.1, -0.51], [0.1, -0.51], [0.355, -0.55]], 12)), 1, { epaisseur: 1, alpha: 0.4 * a, lueur: 0 }); }
  }

  /* ── TROIS ŒUVRES DE LA PUISSANCE ── la création (le soleil qui se lève
     sur la terre, la lune, les étoiles), la mer ouverte (deux murailles
     d'eau, le passage à sec où marche le peuple), le tombeau vide (taillé
     dans le roc, la pierre ronde roulée de côté, les linges posés, l'aube).
     Centre (x, y), largeur w. */
  function oeuvre(c, quoi, x, y, w, t, prog, a = 1) {
    if (a <= 0 || prog <= 0) return;
    c.save(); c.globalAlpha *= a;
    const op = { epaisseur: 1.7, lueur: 6 };
    if (quoi === 'creation') {
      const sol = bezier([[x - w / 2, y + 0.3 * w], [x - w / 4, y + 0.21 * w], [x + w / 4, y + 0.21 * w], [x + w / 2, y + 0.3 * w]], 30);
      trace(c, sol, prog, op);
      if (prog > 0.3) {
        const sy = y + 0.225 * w, r = 0.075 * w, pa = clamp(prog * 2 - 0.6);
        c.save(); c.beginPath(); c.rect(x - w / 2, y - w, w, sy - (y - w)); c.clip();
        lueur(c, x, sy, r * 4, CREME_RGB, 0.35 * pa);
        trace(c, F.cercle(x, sy, r, 60), pa, { ...op, couleur: COUL.creme });
        for (let k = 0; k < 9; k++) { const an = Math.PI + (k + 0.5) / 9 * Math.PI; trace(c, [[x + Math.cos(an) * r * 1.4, sy + Math.sin(an) * r * 1.4], [x + Math.cos(an) * r * 2.1, sy + Math.sin(an) * r * 2.1]], pa, { ...op, epaisseur: 1.2, couleur: COUL.creme }); }
        c.restore();
        /* la lune en croissant et les étoiles */
        const lx = x - 0.3 * w, ly = y - 0.2 * w, lr = 0.05 * w;
        /* le croissant : une seule forme, bordée de deux arcs */
        c.save(); c.globalAlpha *= pa; c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 8; c.beginPath();
        c.arc(lx, ly, lr, Math.PI * 0.32, Math.PI * 1.68, false); c.arc(lx + lr * 0.5, ly, lr * 0.86, Math.PI * 1.48, Math.PI * 0.52, true); c.closePath(); c.fill(); c.restore();
        const rnd = C.graine(33); for (let k = 0; k < 9; k++) { const sx = x - w * 0.45 + rnd() * w * 0.9, sy2 = y - w * 0.32 + rnd() * w * 0.3; if (Math.hypot(sx - lx, sy2 - ly) < 30) continue; c.save(); c.globalAlpha *= pa * 0.9; C.etoile(c, sx, sy2, 2 + rnd() * 2.5, t + k); c.restore(); }
      }
    }
    if (quoi === 'mer') {
      /* vue du rivage : le passage à sec file vers l'horizon, entre deux
         murailles d'eau qui montent de part et d'autre, hautes près de nous,
         plus basses à mesure qu'elles s'éloignent (perspective à un point) */
      const hz = y - 0.12 * w, yb = y + 0.33 * w, V = [x, hz];
      trace(c, [[x - w / 2, hz], [x + w / 2, hz]], prog, { ...op, alpha: 0.5, lueur: 0 });
      for (const sg of [-1, 1]) {
        const nb = [x + sg * 0.27 * w, yb], nt = [x + sg * 0.29 * w, yb - 0.58 * w], fb = [x + sg * 0.012 * w, hz], ft = [x + sg * 0.014 * w, hz - 0.04 * w];
        const crete = []; for (let k = 0; k <= 30; k++) { const v = Math.pow(k / 30, 0.8); crete.push([mix(nt[0], ft[0], v), mix(nt[1], ft[1], v) + Math.sin(k * 0.9 + t * 2) * 2.5 * (1 - v)]); }
        /* la muraille : sa face tournée vers le passage, et sa tranche près de nous */
        face(c, [nb, ...crete, fb], prog, { epaisseur: 1.6, lueur: 6 });
        face(c, [nb, nt, [x + sg * 0.5 * w, nt[1] - 0.02 * w], [x + sg * 0.5 * w, yb]], prog, { epaisseur: 1.2, alpha: 0.6, lueur: 0 });
        /* les couches de l'eau qui fuient vers le loin */
        for (const f of [0.15, 0.32, 0.5, 0.68, 0.85]) { const ln = []; for (let k = 0; k <= 30; k++) { const v = Math.pow(k / 30, 0.8), bx = mix(nb[0], fb[0], v), by = mix(nb[1], fb[1], v); ln.push([mix(bx, crete[k][0], f), mix(by, crete[k][1], f) + Math.sin(k * 0.8 + f * 9 + t * 1.8) * 2 * (1 - v)]); } trace(c, ln, prog, { epaisseur: 0.9, alpha: 0.42, lueur: 0 }); }
        for (let k = 1; k < 6; k++) { const yy = mix(nt[1], yb, k / 6), ln = []; for (let q = 0; q <= 14; q++) { const v = q / 14; ln.push([mix(nb[0], x + sg * 0.5 * w, v), yy + Math.sin(v * 10 + k + t * 1.4) * 2]); } trace(c, ln, prog, { epaisseur: 0.9, alpha: 0.35, lueur: 0 }); }
        /* l'écume de la crête */
        for (let k = 0; k < 7; k++) { const q = crete[k * 3], r = 0.022 * w * (1 - k / 9); trace(c, F.cercle(q[0], q[1] + r * 0.4, r, 16, -Math.PI / 2).slice(0, 12), prog, { epaisseur: 1, alpha: 0.6, lueur: 0 }); }
      }
      /* le sol sec du passage */
      for (let k = 1; k < 5; k++) { const v = Math.pow(k / 5, 1.6), yy = mix(yb, hz, v); trace(c, [[mix(x - 0.27 * w, x - 0.012 * w, v), yy], [mix(x + 0.27 * w, x + 0.012 * w, v), yy]], prog, { epaisseur: 0.8, alpha: 0.3, lueur: 0 }); }
      /* le peuple en marche, vu de dos, de plus en plus petit au loin */
      for (let k = 0; k < 7; k++) {
        const v = 0.08 + k * 0.12, sgx = (k % 2 ? 1 : -1) * 0.06 * w * (1 - v), px = x + sgx, py = mix(yb - 0.02 * w, hz, Math.pow(v, 0.8)), hh = mix(0.15 * w, 0.02 * w, Math.pow(v, 0.7));
        c.save(); c.globalAlpha *= clamp(prog * 2 - 1); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 4;
        c.beginPath(); c.arc(px, py - hh * 0.9, hh * 0.1, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(px - hh * 0.13, py - hh * 0.78); c.lineTo(px + hh * 0.13, py - hh * 0.78); c.lineTo(px + hh * 0.17, py - hh * 0.15); c.lineTo(px - hh * 0.17, py - hh * 0.15); c.closePath(); c.fill();
        c.fillRect(px - hh * 0.1, py - hh * 0.15, hh * 0.06, hh * 0.15); c.fillRect(px + hh * 0.04, py - hh * 0.15, hh * 0.06, hh * 0.15);
        c.restore();
      }
    }
    if (quoi === 'tombeau') {
      /* un tombeau taillé dans une paroi de roc : la paroi, l'entrée
         creusée dedans, la banquette où reposent les linges, la pierre ronde
         roulée de côté dans sa rainure ; l'aube derrière */
      const sol = y + 0.3 * w;
      lueur(c, x - 0.3 * w, y - 0.22 * w, 0.42 * w, CREME_RGB, 0.32 * clamp(prog * 2 - 0.8));
      const crete = [[x - w / 2, y - 0.14 * w], [x - 0.38 * w, y - 0.19 * w], [x - 0.3 * w, y - 0.16 * w], [x - 0.18 * w, y - 0.22 * w], [x - 0.05 * w, y - 0.18 * w], [x + 0.08 * w, y - 0.21 * w], [x + 0.22 * w, y - 0.16 * w], [x + 0.34 * w, y - 0.2 * w], [x + 0.5 * w, y - 0.15 * w]];
      face(c, [[x - w / 2, sol], ...crete, [x + w / 2, sol]], prog, { epaisseur: 1.7 });
      trace(c, [[x - w / 2, sol], [x + w / 2, sol]], prog, { ...op, alpha: 0.6, lueur: 0 });
      /* les lits de la roche et ses fissures */
      for (const [a0, b0, a1, b1] of [[-0.46, -0.06, -0.3, -0.07], [-0.44, 0.1, -0.33, 0.12], [0.3, -0.08, 0.46, -0.05], [0.34, 0.06, 0.47, 0.08], [-0.12, -0.12, 0.02, -0.13], [0.1, -0.1, 0.2, -0.09]]) trace(c, [[x + a0 * w, y + b0 * w], [x + a1 * w, y + b1 * w]], clamp(prog * 2 - 1), { epaisseur: 0.9, alpha: 0.38, lueur: 0 });
      /* quelques touffes sur le haut de la paroi */
      for (const u of [-0.42, -0.12, 0.28]) { const q = [x + u * w, y - 0.18 * w]; for (let k = -2; k <= 2; k++) trace(c, [[q[0] + k * 3, q[1]], [q[0] + k * 6, q[1] - 10 - Math.abs(k) * -2]], clamp(prog * 2 - 1), { epaisseur: 1, alpha: 0.5, lueur: 0 }); }
      /* l'entrée, ouverte : un encadrement taillé, l'ombre du dedans */
      const ex = x - 0.08 * w, e = 0.1 * w, top = sol - 0.26 * w;
      face(c, [[ex - e * 1.25, sol], [ex - e * 1.25, top - e * 0.25], [ex + e * 1.25, top - e * 0.25], [ex + e * 1.25, sol]], prog, { epaisseur: 1.1, alpha: 0.5, lueur: 0 });
      face(c, [[ex - e, sol], [ex - e, top], [ex + e, top], [ex + e, sol]], prog, { epaisseur: 2, lueur: 6 });
      /* au-dedans, la banquette et les linges posés, le suaire roulé à part */
      const lp = clamp(prog * 2 - 1);
      trace(c, [[ex - e * 0.85, sol - 0.07 * w], [ex + e * 0.85, sol - 0.07 * w]], lp, { epaisseur: 1.2, alpha: 0.55, lueur: 0 });
      c.save(); c.globalAlpha *= lp; c.strokeStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 6; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(ex - e * 0.75, sol - 0.075 * w); c.bezierCurveTo(ex - e * 0.6, sol - 0.1 * w, ex + e * 0.1, sol - 0.1 * w, ex + e * 0.3, sol - 0.075 * w); c.stroke();
      c.beginPath(); c.moveTo(ex - e * 0.6, sol - 0.085 * w); c.lineTo(ex + e * 0.15, sol - 0.088 * w); c.stroke();
      c.beginPath(); c.ellipse(ex + e * 0.6, sol - 0.082 * w, e * 0.15, 0.012 * w, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
      /* la pierre ronde, roulée de côté dans sa rainure */
      const pr = 0.15 * w, px = x + 0.26 * w, py = sol - pr;
      trace(c, [[ex + e * 1.25, sol + 3], [x + 0.45 * w, sol + 3]], prog, { epaisseur: 1.2, alpha: 0.55, lueur: 0 });
      face(c, F.cercle(px, py, pr, 60), prog, { epaisseur: 1.8 });
      trace(c, F.cercle(px, py, pr * 0.8, 60), clamp(prog * 2 - 1), { epaisseur: 0.9, alpha: 0.4, lueur: 0 });
    }
    c.restore();
  }

  /* les rayons d'une source rangée hors de la scène (la colonne, à
     gauche) : on ne les voit qu'à partir du bord de la scène, venant de sa
     direction */
  /* les rayons de la source rangée en colonne : ils partent d'elle et
     traversent la colonne plus pâles, puis prennent tout leur éclat sur la
     scène */
  function rayonsScene(c, S, cibles, t, a = 1, imp = 0, prog = 1, x0 = 560, crem = CREME_RGB) {
    c.save(); c.beginPath(); c.rect(0, 0, x0, F.H); c.clip();
    rayons(c, S, cibles, t, a * 0.35, 0, prog, crem);
    c.restore();
    c.save(); c.beginPath(); c.rect(x0, 0, F.W - x0, F.H); c.clip();
    rayons(c, S, cibles, t, a, imp, prog, crem);
    c.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     CE QUE DIEU EST
     ════════════════════════════════════════════════════════════════ */
  const Q2 = p => F.quand(p, A2), F2 = p => F.finDe(p, A2);
  const U = {
    contemple: Q2('le contemple'), facettes: Q2('par facettes'), attributs: Q2('attributs de Dieu'),
    simplicite: Q2('sa simplicité'), eternite: Q2('son éternité'), saintete: Q2('sa sainteté'), sagesse0: Q2('sa sagesse. En'),
    chacune: Q2('chacune est Dieu'), angle: F2('sous un angle'), decoulent: Q2('toutes découlent'), etreMeme: Q2('l’Être même. Dieu'),
    simple: Q2('simple : il'), sagesse: Q2('Sa sagesse et'), bonte: Q2('sa bonté sont'), luiMeme: F2('sont lui-même'),
    parfait: Q2('parfait : rien'), perfections: Q2('Toutes les perfections'), vie: Q2('la vie,'), intel: Q2('l’intelligence'), beaute: Q2('la beauté'),
    trouvent: Q2('se trouvent en lui'), limites: F2('sans leurs limites'),
    infini: Q2('infini, d’un'), aucun: Q2('Aucun lieu'), salomon: Q2('Le roi Salomon'), maisQuoi: Q2('Mais quoi'),
    cieux1: Q2('les cieux et les'), cieux2: Q2('les cieux des cieux'), cieux3: Q2('des cieux ne'), finRois: F2('pour ton nom'),
    pourtant: Q2('Et pourtant'), partout: Q2('présent partout'),
    immuable: Q2('immuable. Il'), malachie: Q2('Car moi'), finMal: F2('je ne change pas'), cette: Q2('Cette immuabilité'), fidelite: Q2('la fidélité d’un'), nous: Q2('de nous. Et'),
    eternel: Q2('éternel : il'), possede: Q2('il possède'), regard: Q2('d’un seul regard'), embrasse: Q2('embrasse tous'), morceau: Q2('que nous vivons'), finEt: F2('morceau par morceau'),
    bible: Q2('La Bible ajoute'), saint: Q2('saint : il est'), apart: Q2('à part'), isaie: Q2('Le prophète Isaïe'), seraphins: Q2('les séraphins'),
    saint1: Q2('Saint, saint'), gloire: Q2('remplie de sa gloire'), finIs: F2('remplie de sa gloire'), messe: Q2('C’est le chant'), finMesse: F2('à chaque messe'),
    vrai: Q2('vrai, et'), hebreu: Q2('le mot hébreu'), racine: Q2('même racine'), amen: Q2('amen'),
    fidele: Q2('fidèle, et saint'), tim: Q2('si nous sommes'), finTim: F2('se renier lui-même'),
    connait: Q2('Dieu connaît.'), seConnait: Q2('Il se connaît'), toute: Q2('il connaît toute chose'), artisan: Q2('l’artisan'), oeuvre: Q2('l’œuvre qu’il'), concue: Q2('a conçue'),
    rien: Q2('Rien n’échappe'), pere: Q2('celui d’un Père'), psaume: Q2('Le psaume'), sondes: Q2('Seigneur, tu me sondes'), finPs: F2('tu perces ma pensée'),
    veut: Q2('Dieu veut'), amour: Q2('c’est l’amour'), besoin: Q2('Il n’avait besoin'), cree: Q2('a créé par'), exister: Q2('Exister, pour'), aimee: Q2('voulue et aimée'),
    sagesseL: Q2('Le livre de la Sagesse'), sag: Q2('car tu aimes tout'), finSag: F2('l’aurais pas formé'),
    tp: Q2('Dieu est tout-puissant'), credoN: Q2('nomme le Credo'), credo: Q2('Je crois en un seul Dieu, le Père'), credoPere: Q2('le Père tout-puissant. Cette'), credoFin: F2('le Père tout-puissant. Cette'),
    dunPere: Q2('celle d’un Père'), ecriture: Q2('L’Écriture la montre'), creation: Q2('la création, dans'), liberation: Q2('la libération'), resurrection: Q2('la résurrection'),
    ange: Q2('L’ange la promet'), luc: Q2('Car rien n’est'), finLuc: F2('impossible à Dieu'),
    surtout: Q2('Elle se montre surtout'), pardon: Q2('le pardon'), rendre: Q2('rendre juste'), pecheur: Q2('un pécheur'), augustin: Q2('saint Augustin et'), oeuvreG: Q2('une œuvre plus grande'), cielTerre: Q2('créer le ciel'),
    croix: Q2('sur la Croix'), fils: Q2('le Fils choisit'), finMal2: F2('vaincre le mal'),
    sa: Q2('Sa puissance ne'), sagesse2: F.quand('sa sagesse et sa bonté', 770), bonte2: F.quand('sa bonté', 775), mentir: Q2('mentir'), renier: Q2('se renier, et'), perfection: Q2('est une perfection'), fin2: F2('une perfection'),
  };
  /* le centre de la scène libre quand la figure est rangée en colonne */
  const SX = 1240;

  /* la colonne : la figure se range à gauche pour laisser la scène libre */
  const colonne = t => {
    const iv = [[U.perfections - 0.4, U.bible - 0.3], [U.isaie - 0.6, U.seConnait - 0.15], [U.toute - 0.4, U.sa - 0.1]];
    let v = 0; for (const [a, b] of iv) v = Math.max(v, vers(t, a, 1.1) * (1 - vers(t, b, 1.1))); return v;
  };
  const NAISSANCE = [U.simple, U.parfait, U.infini, U.partout, U.immuable, U.eternel, U.saint, U.vrai, U.fidele, U.connait + 0.3, U.veut + 0.3, U.tp + 0.3];
  /* chaque attribut reste en crème tant que la voix parle de lui */
  const FIN_ACCENT = [U.parfait, U.infini, U.pourtant, U.immuable, U.eternel, U.bible, U.vrai, U.fidele, U.connait, U.veut, U.tp, U.sa];

  /* ── 5. La figure des attributs, de « facettes » à la dernière image ── */
  F.scene({ id: 'm3-attributs', t0: A2 + 3.15, t1: Math.min(U.fin2, 787.95 - 0.25 - 0.6), fondu: 0.6, fonduFin: 0.55, dessine(c, s) {
    const t = s.t, col = colonne(t);
    /* les facettes : nos regards convergent sur la source ; chaque regard
       reçoit un nom, et tous voient la même lumière */
    const fa = vers(t, U.contemple - 0.3, 0.8) * (1 - vers(t, U.decoulent + 0.4, 1.6));
    if (fa > 0) {
      const R = [[300, 'simplicité', U.simplicite], [60, 'éternité', U.eternite], [240, 'sainteté', U.saintete], [120, 'sagesse', U.sagesse0], [20, null, 0], [160, null, 0], [340, null, 0], [200, null, 0]];
      const ret = vers(t, U.decoulent, 3.0);
      R.forEach(([deg, nom, tn], k) => {
        const a = deg * Math.PI / 180, d = mix(1, 0.25, ret);
        const vx = 960 + Math.sin(a) * 640 * d, vy = 440 - Math.cos(a) * 340 * d;
        const ap = vers(t, U.contemple + k * 0.18, 0.6) * fa;
        if (ap <= 0) return;
        /* le faisceau : étroit à l'œil, large à la source */
        const ang = Math.atan2(440 - vy, 960 - vx), w = 26;
        const pulse = vers(t, U.chacune, 0.6) * (1 - vers(t, U.angle + 0.5, 0.8));
        const g = c.createLinearGradient(960, 440, vx, vy);
        g.addColorStop(0, `rgba(${CREME_RGB},${0.30 * ap + 0.2 * pulse * ap})`); g.addColorStop(1, `rgba(${CREME_RGB},${0.03 * ap})`);
        c.save(); c.fillStyle = g; c.beginPath(); c.moveTo(vx, vy);
        c.lineTo(960 + Math.cos(ang + Math.PI / 2) * w, 440 + Math.sin(ang + Math.PI / 2) * w); c.lineTo(960 - Math.cos(ang + Math.PI / 2) * w, 440 - Math.sin(ang + Math.PI / 2) * w); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.globalAlpha *= ap * 0.9; c.beginPath(); c.arc(vx, vy, 4, 0, Math.PI * 2); c.fill(); c.restore();
        if (pulse > 0) { const u = ((t - U.chacune) * 0.6) % 1; lueur(c, mix(960, vx, u), mix(440, vy, u), 26, CREME_RGB, 0.35 * pulse * ap); }
        if (nom) {
          const na = vers(t, tn - 0.05, 0.4) * fa * (1 - ret);
          const dx = Math.sin(a), dy = -Math.cos(a);
          mot(c, nom, vx + dx * 22, vy + dy * 22 + 12, na, accent(t, tn, tn + 1.2), { taille: 34, align: dx < 0 ? 'right' : 'left' });
        }
      });
      mot(c, 'attributs', 960, 92, vers(t, U.attributs, 0.5) * (1 - vers(t, U.chacune, 0.8)), accent(t, U.attributs, U.simplicite), { taille: 44 });
    }
    etiq(c, 'L’ÊTRE MÊME', 960, 560, vers(t, U.etreMeme, 0.5) * (1 - vers(t, U.simple + 0.4, 0.6)));
    /* simple : sa sagesse et sa bonté entrent dans la source, qui reste une */
    const sb = [[U.sagesse, 'sagesse', 820], [U.bonte, 'bonté', 1100]];
    sb.forEach(([tt, nom, x0]) => {
      const u = doux(clamp((t - tt - 0.5) / 1.6)), a = vers(t, tt, 0.4) * (1 - lisse(clamp((u - 0.6) / 0.4)));
      if (a > 0) mot(c, nom, mix(x0, 960, u), mix(600, 452, u), a, 1, { taille: mix(32, 24, u) });
    });
    /* il se connaît lui-même : une lumière fait le tour de la source et
       lui revient */
    const sc = entre(t, U.seConnait, U.seConnait + 1.4), sca = vers(t, U.seConnait, 0.3) * (1 - vers(t, U.toute - 0.2, 0.8));
    if (sca > 0) { const pts = []; for (let k = 0; k <= 80; k++) { const a = -Math.PI / 2 + sc * Math.PI * 2 * k / 80; pts.push([960 + Math.cos(a) * 82, 440 + Math.sin(a) * 82]); } trace(c, pts, 1, { epaisseur: 2.4, couleur: COUL.creme, alpha: sca, lueur: 14 }); }
    /* la figure */
    const mots = NAISSANCE.map(tt => clamp((t - tt + 0.1) / 1.1));
    const fin = vers(t, Q2('cette impossibilité'), 0.8);
    const allume = NAISSANCE.map((tt, i) => Math.max(accent(t, tt, FIN_ACCENT[i]), 0.55 * fin));
    /* à la fin, tout-puissant reste crème et se relie à ce que la voix nomme */
    allume[11] = Math.max(allume[11], vers(t, U.sa, 0.6));
    const liens = [[11, 0, entre(t, U.sagesse2, U.sagesse2 + 0.8)], [11, 7, entre(t, U.mentir, U.mentir + 0.6)], [11, 8, entre(t, U.renier, U.renier + 0.6)], [11, 1, entre(t, U.perfection, U.perfection + 0.6)]];
    if (t > U.sagesse2) { allume[0] = Math.max(allume[0], vers(t, U.sagesse2, 0.5)); }
    if (t > U.mentir) allume[7] = Math.max(allume[7], vers(t, U.mentir, 0.4));
    if (t > U.renier) allume[8] = Math.max(allume[8], vers(t, U.renier, 0.4));
    if (t > U.perfection) allume[1] = Math.max(allume[1], vers(t, U.perfection, 0.4));
    const sa = vers(t, A2 + 3.1, 0.8);
    /* la lumière déborde : infini (aucun lieu ne le contient), puis la
       générosité qui crée */
    const deborde = Math.max(vers(t, U.infini, 1.4) * (1 - vers(t, U.pourtant + 1.5, 1.5)), vers(t, U.besoin, 1.2) * (1 - vers(t, U.exister + 1, 1.5)));
    if (deborde > 0) { const S = [mix(960, 150, col), mix(440, 440, col)]; lueur(c, S[0], S[1], 700 + 500 * deborde, CREME_RGB, 0.09 * deborde); }
    ATTRIBUTS(c, 960, 440, 1, { t, colonne: col, mots, allume, liens: t > U.sagesse2 ? liens : null, sourceAlpha: sa, force: 1 + 0.4 * deborde + 0.25 * fin });
    /* « sa sagesse et sa bonté » : rappelées près de la source */
    const rb = vers(t, U.sagesse2, 0.5);
    if (rb > 0 && col < 0.5) { mot(c, 'sa sagesse', 952, 520, rb * vers(t, U.sagesse2, 0.4), 1, { taille: 24 }); mot(c, 'sa bonté', 952, 550, rb * vers(t, U.bonte2 - 0.2, 0.4), 1, { taille: 24 }); }
  } });

  /* ════════ LA SCÈNE LIBRE, à droite de la figure rangée en colonne ════════ */
  const SRC = [150, 440];   /* la source, dans la colonne */
  /* une citation : la ponctuation haute reste collée au mot qui la précède
     (espace insécable), y compris au retour à la ligne */
  const cit = (c, t, texteCit, ref, y, a, o = {}) => {
    if (a <= 0) return;
    const taille = o.taille || 38, larg = o.largeur || 1120;
    const plein = '«\u00a0' + texteCit + '\u00a0»';
    const lig = F.lignes(c, plein.replace(/[ \u00a0]([!?:;»])/g, '¤$1').replace(/«[ \u00a0]/g, '«¤'), larg, { police: 'literata', taille }).map(l => l.replace(/¤/g, ' '));
    F.citation(c, t, { texte: plein, debut: texteCit.split(/\s+/).slice(0, 4).join(' '), _lignes: lig, ref, x: o.x || SX, y, largeur: larg, taille, alpha: a, apres: o.apres || A2 });
  };

  /* ── parfait : la vie, l'intelligence, la beauté, chacune dans ses
     limites (un cadre) ; en Dieu, d'une manière plus haute, sans limites ── */
  F.scene({ id: 'm3-perfections', t0: U.perfections - 0.1, t1: U.infini - 0.4, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    const P = [[840, 'la vie', U.vie, 'chene'], [1240, 'l’intelligence', U.intel, 'homme'], [1640, 'la beauté', U.beaute, 'etoile']];
    P.forEach(([x, nom, tn, quoi], k) => {
      const ap = vers(t, U.perfections + 0.3 + k * 0.35, 0.7);
      if (ap <= 0) return;
      c.save(); c.globalAlpha *= ap;
      trace(c, [[x - 160, 250], [x + 160, 250], [x + 160, 610], [x - 160, 610], [x - 160, 250]], entre(t, U.perfections + 0.3 + k * 0.35, U.perfections + 1.5 + k * 0.35), { epaisseur: 1.2, alpha: 0.5, lueur: 0 });
      if (quoi === 'chene') C.chene(c, x, 590, 255, entre(t, U.perfections + 0.5, U.perfections + 2));
      if (quoi === 'homme') C.homme(c, x, 590, 300, entre(t, U.perfections + 0.8, U.perfections + 2.2));
      if (quoi === 'etoile') C.etoile(c, x, 420, 22, t);
      c.restore();
      const kw = accent(t, tn, U.trouvent);
      mot(c, nom, x, 662, vers(t, tn - 0.1, 0.4), kw, { taille: 34 });
      /* le même mot, sans cadre, monte vers la source */
      const u = doux(clamp((t - U.trouvent - k * 0.25) / 2.2));
      if (u > 0) {
        const pts = bezier([[x, 650], [x, 200], [x, 40], [(x + 200) / 2, 40]], 20).concat(bezier([[(x + 200) / 2, 40], [200, 40], [150, 60], SRC], 20)), i = Math.min(pts.length - 1, Math.round(u * (pts.length - 1)));
        const a = lisse(clamp(u * 4)) * (1 - lisse(clamp((u - 0.45) / 0.2)));
        mot(c, nom, pts[i][0], pts[i][1], a, 1, { taille: mix(34, 24, lisse(u)) });
      }
    });
    const arrive = vers(t, U.trouvent + 2.0, 0.5) * (1 - vers(t, U.limites + 0.6, 1));
    if (arrive > 0) lueur(c, SRC[0], SRC[1], 260, CREME_RGB, 0.35 * arrive);
  } });

  /* ── infini : aucun lieu ne le contient ── */
  F.scene({ id: 'm3-infini', t0: U.infini - 0.1, t1: U.salomon + 0.3, fondu: 0.6, dessine(c, s) {
    const t = s.t, pr = entre(t, U.aucun - 0.2, U.aucun + 0.9);
    /* sans manque et sans bornes : la lumière de la source s'étend jusqu'aux
       bords de l'image et au-delà */
    const inf = vers(t, U.infini, 1.6);
    if (inf > 0) { rayonsScene(c, SRC, [60, 200, 340, 480, 620, 760, 880].map(y => [2300, y * 1.4 - 180]), t, 0.55 * inf, 0, inf); etiq(c, 'SANS BORNES', 1240, 150, vers(t, Q2('sans bornes') - 0.3, 0.5) * (1 - vers(t, U.aucun, 0.6)), { couleur: 'rgba(255,255,255,0.7)' }); }
    const L = [[880, 270], [1600, 270], [1600, 630], [880, 630], [880, 270]];
    trace(c, L, pr, { epaisseur: 1.6, alpha: 0.75, lueur: 4 });
    /* la lumière de la source traverse le cadre et passe au-delà */
    const d = vers(t, U.aucun + 0.6, 1.2);
    if (d > 0) rayonsScene(c, SRC, [150, 260, 370, 480, 590, 700].map(y => [2100, y * 1.25 - 110]), t, 0.8 * d, 0, d);
    etiq(c, 'AUCUN LIEU NE LE CONTIENT', 1240, 690, vers(t, U.aucun + 0.3, 0.6), { couleur: 'rgba(255,255,255,0.7)' });
  } });

  /* ── 1 Rois 8:27 : le Temple sous les cieux et les cieux des cieux ── */
  const PARTOUT = (function () { const rnd = C.graine(626), p = []; for (let i = 0; i < 46; i++) p.push([620 + rnd() * 1240, 60 + rnd() * 780, rnd()]); return p; })();
  F.scene({ id: 'm3-temple', t0: U.salomon - 0.1, t1: U.immuable - 0.4, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    const cieux = [[U.cieux1, 470, 290], [U.cieux2, 560, 350], [U.cieux3, 650, 410]];
    cieux.forEach(([tc, rx, ry], k) => {
      const a = vers(t, tc, 0.5), k2 = accent(t, tc, U.finRois);
      if (a <= 0) return;
      const pts = []; for (let q = 0; q <= 80; q++) { const an = Math.PI + q / 80 * Math.PI; pts.push([SX + Math.cos(an) * rx, 810 + Math.sin(an) * ry]); }
      trace(c, pts, entre(t, tc, tc + 0.8), { epaisseur: 1.4, couleur: creme(k2), alpha: 0.35 + 0.35 * k2, lueur: 4 + 6 * k2 });
    });
    /* « ne peuvent te contenir » : la lumière de la source passe les trois cieux et déborde */
    const cont = vers(t, Q2('te contenir'), 0.9);
    if (cont > 0) rayonsScene(c, SRC, [380, 470, 560, 650, 740].map(y => [2200, y * 1.1 - 120]), t, 0.6 * cont, 0, cont);
    temple(c, SX, 810, 210, entre(t, U.salomon + 0.6, U.salomon + 2.6));
    etiq(c, 'LE TEMPLE DE JÉRUSALEM', SX, 852, vers(t, U.salomon + 1.6, 0.6) * (1 - vers(t, U.pourtant, 0.6)), { couleur: 'rgba(255,255,255,0.7)' });
    const ca = vers(t, U.maisQuoi - 0.4, 0.5) * (1 - vers(t, U.finRois + 1.7, 0.5));
    if (ca > 0) cit(c, t, 'Mais quoi ! Dieu habiterait-il vraiment avec les hommes sur la terre ? Voici que les cieux et les cieux des cieux ne peuvent te contenir : combien moins cette maison que j’ai bâtie pour ton nom !', '1 Rois 8:27', 200, ca);
    /* et pourtant, présent partout : une lumière en chaque lieu, jusque dans le Temple */
    const pp = vers(t, U.pourtant, 0.3), libre = U.finRois + 2.2;
    if (pp > 0) PARTOUT.forEach(([x, y, r], k) => { const v = vers(t, Math.max(U.pourtant + r * 1.2, y < 340 ? libre : 0), 0.5); if (v > 0) { lueur(c, x, y, 26, CREME_RGB, 0.5 * v); c.save(); c.globalAlpha *= v; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill(); c.restore(); } });
    if (pp > 0) { lueur(c, SX - 60, 770, 40, CREME_RGB, 0.6 * vers(t, U.pourtant + 0.8, 0.6)); }
  } });

  /* ── immuable, puis fidèle : sa ligne droite, la nôtre qui ondule ou se
     brise ── */
  function deuxLignes(c, t, a, nous, brisee, tLui, tNous, tSa) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    trace(c, [[760, 520], [1840, 520]], entre(t, tLui, tLui + 1.2), { epaisseur: 3, couleur: COUL.creme, lueur: 14 });
    const pn = entre(t, tNous, tNous + 1.6);
    if (pn > 0) {
      const pts = []; for (let k = 0; k <= 180; k++) { const x = 760 + k * 6; pts.push([x, 660 + Math.sin(k * 0.13 + t * 0.9) * 34 + Math.sin(k * 0.047) * 20]); }
      if (!brisee) trace(c, pts, pn, { epaisseur: 2, couleur: COUL.attenue, lueur: 0 });
      else for (let q = 0; q < 9; q++) { const seg = pts.slice(q * 20, q * 20 + 13); trace(c, seg, clamp(pn * 10 - q), { epaisseur: 2, couleur: COUL.attenue, lueur: 0 }); }
      etiq(c, 'NOUS', 735, 668, vers(t, tNous + 0.6, 0.6), { align: 'right', couleur: 'rgba(255,255,255,0.6)' });
    }
    if (tSa) etiq(c, brisee ? 'LUI' : 'SA FIDÉLITÉ', 735, 528, vers(t, tSa, 0.6), { align: 'right' });
    c.restore();
  }
  F.scene({ id: 'm3-immuable', t0: U.immuable - 0.2, t1: U.eternel - 0.4, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    cit(c, t, 'Car moi, le Seigneur, je ne change pas.', 'Malachie 3:6', 250, vers(t, U.malachie - 0.4, 0.5));
    deuxLignes(c, t, 1, true, false, U.immuable, U.cette, U.fidelite);
  } });
  F.scene({ id: 'm3-fidele', t0: U.fidele - 0.2, t1: U.finTim + 1.7, fondu: 0.5, dessine(c, s) {
    const t = s.t;
    cit(c, t, 'si nous sommes infidèles, lui reste fidèle, car il ne peut se renier lui-même.', '2 Timothée 2:13', 250, vers(t, U.tim - 0.5, 0.5));
    deuxLignes(c, t, 1, true, true, U.fidele + 0.2, U.tim, U.tim + 1.4);
  } });

  /* ── éternel : toute la ligne du temps d'un seul regard ; nous, morceau
     par morceau ── */
  F.scene({ id: 'm3-eternel', t0: U.eternel - 0.2, t1: U.bible - 0.3, fondu: 0.6, dessine(c, s) {
    const t = s.t, rg = vers(t, U.regard, 0.9);
    const px = ligneTemps(c, t, 660, 1820, 720, { prog: entre(t, U.eternel, U.eternel + 1.2), passe: vers(t, U.possede, 0.6), present: vers(t, U.eternel + 0.3, 0.6), futur: vers(t, U.possede + 0.4, 0.6), egal: rg, echelle: 0.85 });
    /* d'un seul regard : une seule nappe de lumière, partie de la source,
       qui couvre la ligne entière (plus pâle à travers la colonne) */
    if (rg > 0) for (const [x0, x1, k] of [[0, 560, 0.35], [560, F.W, 1]]) {
      c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, F.H); c.clip();
      const g = c.createLinearGradient(SRC[0], 0, 1820, 0); g.addColorStop(0, `rgba(${CREME_RGB},${0.3 * rg * k})`); g.addColorStop(1, `rgba(${CREME_RGB},${0.08 * rg * k})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(SRC[0], SRC[1] - 6); c.lineTo(1840, 290); c.lineTo(1840, 880); c.lineTo(930, 880); c.lineTo(SRC[0], SRC[1] + 6); c.closePath(); c.fill();
      c.restore();
    }
    etiq(c, 'SANS AVANT NI APRÈS', 1240, 150, vers(t, U.possede + 1.6, 0.6) * (1 - vers(t, U.regard, 0.6)), { couleur: 'rgba(255,255,255,0.7)' });
    /* nous : un petit morceau de la ligne qui avance par sauts */
    const m = vers(t, U.morceau, 0.5);
    if (m > 0) {
      const pas = Math.floor((t - U.morceau) / 0.55), u = clamp(0.12 + pas * 0.085, 0, 0.86), x = 660 + 1160 * u;
      trace(c, [[x, 720], [x + 70, 720]], 1, { epaisseur: 6, couleur: COUL.creme, alpha: m, lueur: 12 });
      etiq(c, 'NOUS', x + 35, 790, m, { couleur: 'rgba(255,255,255,0.75)' });
    }
  } });

  /* ── saint : Isaïe 6 ; la gloire en lumière, les séraphins, le Temple ── */
  F.scene({ id: 'm3-isaie', t0: U.isaie - 0.4, t1: U.vrai - 0.4, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    const gl = vers(t, U.isaie, 1.2);
    /* la gloire : une nappe de lumière qui descend sur le Temple */
    if (gl > 0) { const g = c.createLinearGradient(0, 330, 0, 820); g.addColorStop(0, `rgba(${CREME_RGB},0)`); g.addColorStop(0.3, `rgba(${CREME_RGB},${0.16 * gl})`); g.addColorStop(1, `rgba(${CREME_RGB},0.02)`); c.save(); c.fillStyle = g; c.beginPath(); c.moveTo(SX - 60, 330); c.lineTo(SX + 60, 330); c.lineTo(SX + 300, 820); c.lineTo(SX - 300, 820); c.closePath(); c.fill(); c.restore(); lueur(c, SX, 400, 240, CREME_RGB, 0.3 * gl); }
    /* toute la terre remplie de sa gloire */
    const tg = vers(t, U.gloire, 1.2);
    if (tg > 0) { trace(c, [[SX - mix(0, 610, tg), 822], [SX + mix(0, 610, tg), 822]], 1, { epaisseur: 2.4, couleur: COUL.creme, lueur: 14 }); lueur(c, SX, 822, 620 * tg, CREME_RGB, 0.12 * tg); }
    temple(c, SX, 820, 210, entre(t, U.isaie - 0.2, U.isaie + 1.6), { alpha: 0.85 });
    seraphin(c, SX - 360, 540, 290, t, vers(t, U.seraphins, 0.8), 1);
    seraphin(c, SX + 360, 540, 290, t, vers(t, U.seraphins + 0.2, 0.8), -1);
    const ca = vers(t, U.saint1 - 0.4, 0.5);
    cit(c, t, 'Saint, saint, saint, le Seigneur de l’univers ! Toute la terre est remplie de sa gloire.', 'Isaïe 6:3', 170, ca);
    etiq(c, 'LE SANCTUS · À CHAQUE MESSE', SX, 336, vers(t, U.messe, 0.6), { couleur: 'rgba(255,255,255,0.62)' });
  } });

  /* ── vrai : אמת, la vérité, et אמן, amen, d'une même racine ── */
  function hebreu(c, lettres, xDroite, y, taille, cremes, a) {
    c.save(); c.font = '500 ' + taille + 'px "Frank Ruhl Libre", serif'; c.textBaseline = 'alphabetic'; c.textAlign = 'right';
    const base = c.globalAlpha; let x = xDroite; const pos = [];
    lettres.forEach((l, i) => { const w = c.measureText(l).width, k = cremes[i] || 0; c.globalAlpha = base * a; c.fillStyle = creme(k); c.shadowColor = creme(k); c.shadowBlur = 10 + 10 * k; c.fillText(l, x, y); pos.push(x - w / 2); x -= w + taille * 0.04; });
    c.restore(); return { pos, gauche: x };
  }
  F.scene({ id: 'm3-vrai', t0: U.vrai - 0.2, t1: U.fidele - 0.3, fondu: 0.5, dessine(c, s) {
    const t = s.t, r = vers(t, U.racine, 0.5);
    const a1 = vers(t, U.hebreu, 0.5), a2 = vers(t, U.racine - 0.2, 0.5);
    const e1 = hebreu(c, ['א', 'מ', 'ת'], 1120, 470, 150, [r, r, 0], a1);
    const e2 = hebreu(c, ['א', 'מ', 'ן'], 1680, 470, 150, [r, r, 0], a2);
    texte(c, 'emet', (e1.gauche + 1120) / 2, 540, { police: 'inter', italique: true, taille: 30, alpha: a1 });
    texte(c, '« vérité »', (e1.gauche + 1120) / 2, 584, { police: 'inter', taille: 26, couleur: 'rgba(255,255,255,0.75)', alpha: a1 });
    texte(c, 'amen', (e2.gauche + 1680) / 2, 540, { police: 'inter', italique: true, taille: 30, alpha: a2 });
    etiq(c, 'HÉBREU', 1240, 220, a1, { couleur: 'rgba(255,255,255,0.6)' });
    if (r > 0) {
      const y = 300, xa = (e1.pos[0] + e1.pos[1]) / 2, xb = (e2.pos[0] + e2.pos[1]) / 2;
      trace(c, [[xa, 330], [xa, y], [xb, y], [xb, 330]], r, { epaisseur: 1.6, couleur: COUL.creme, lueur: 8 });
      etiq(c, 'MÊME RACINE', (xa + xb) / 2, y - 16, r);
    }
  } });

  /* ── il connaît : toute chose, parce qu'il la fait exister ; l'artisan
     et l'œuvre qu'il a conçue ── */
  F.scene({ id: 'm3-connait', t0: U.toute - 0.2, t1: U.psaume - 0.1, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    trace(c, [[900, 600], [1860, 600]], entre(t, U.toute, U.toute + 1.0), { epaisseur: 1.3, alpha: 0.45, lueur: 0 });
    const cr = entre(t, U.toute + 0.2, U.toute + 1.6);
    const regard = vers(t, U.rien, 0.6), pere = accent(t, U.pere - 0.2, U.psaume + 1);
    rayonsScene(c, SRC, [[1100, 400], [1460, 625], [1720, 200]], t, vers(t, U.toute + 0.8, 0.8) * (0.7 + 0.3 * regard), regard, 1);
    if (pere > 0) { lueur(c, 1100, 380, 160, CREME_RGB, 0.18 * pere); lueur(c, 1460, 600, 90, CREME_RGB, 0.25 * pere); lueur(c, 1720, 200, 60, CREME_RGB, 0.25 * pere); }
    C.chene(c, 1100, 610, 320, cr);
    C.homme(c, 1460, 790, 250, cr);
    c.save(); c.globalAlpha *= vers(t, U.toute + 0.6, 0.6); C.etoile(c, 1720, 200, 13, t); c.restore();
    /* la jarre : pensée par l'artisan, puis faite */
    const ja = vers(t, U.artisan - 0.3, 0.5) * (1 - vers(t, U.rien + 0.8, 1.0));
    /* dans son propre cadre, hors du paysage : la jarre ne se compare pas à
       l'homme ; le cadre, plein, cache les rayons qui passent derrière */
    if (ja > 0) {
      const fait = vers(t, U.oeuvre, 0.9);
      c.save(); c.globalAlpha *= ja;
      face(c, [[630, 330], [880, 330], [880, 640], [630, 640]], 1, { epaisseur: 1.2, alpha: 0.5, lueur: 0 });
      c.restore();
      if (fait < 1) jarre(c, 755, 610, 230, entre(t, U.artisan - 0.3, U.artisan + 1.2), { pointille: true, alpha: ja * (1 - fait) });
      if (fait > 0) jarre(c, 755, 610, 230, fait, { alpha: ja });
      etiq(c, 'CONÇUE', 755, 684, ja * vers(t, U.artisan + 0.5, 0.5) * (1 - fait), { couleur: 'rgba(255,255,255,0.6)' });
      etiq(c, 'L’ŒUVRE', 755, 684, ja * fait);
    }
  } });

  /* ── Psaume 139 : l'homme, connu, dans la lumière ── */
  F.scene({ id: 'm3-psaume', t0: U.psaume - 0.2, t1: U.finPs + 1.7, fondu: 0.6, dessine(c, s) {
    const t = s.t, a = vers(t, U.psaume, 0.6);
    rayonsScene(c, SRC, [[SX, 572]], t, a, a, 1);
    lueur(c, SX, 640, 220, CREME_RGB, 0.18 * a);
    C.homme(c, SX, 830, 380, entre(t, U.psaume, U.psaume + 1.4));
    cit(c, t, 'Seigneur, tu me sondes et tu me connais. Tu sais quand je m’assois, quand je me lève ; de loin, tu perces ma pensée.', 'Psaume 139:1-2', 230, vers(t, U.sondes - 0.5, 0.5));
  } });

  /* ── il veut : l'amour, et la création par pure générosité ── */
  F.scene({ id: 'm3-veut', t0: U.veut, t1: U.tp - 0.4, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    mot(c, 'l’amour', SX, 400, vers(t, U.amour, 0.5) * (1 - vers(t, U.cree - 0.2, 0.6)), 1, { taille: 54 });
    const cr = entre(t, U.cree - 0.1, U.cree + 1.6), aime = vers(t, U.aimee - 0.3, 0.8);
    /* la lumière déborde de la source et vient sur la scène */
    trace(c, [[640, 660], [1860, 660]], vers(t, U.finPs + 1.6, 0.8), { epaisseur: 1.3, alpha: 0.45, lueur: 0 });
    if (cr > 0) rayonsScene(c, SRC, [[900, 530], [1330, 655], [1690, 420]], t, clamp(cr * 1.5), aime, 1, 560, CREME_RGB);
    if (aime > 0) { lueur(c, 900, 520, 150, CREME_RGB, 0.22 * aime); lueur(c, 1330, 680, 80, CREME_RGB, 0.3 * aime); lueur(c, 1690, 420, 60, CREME_RGB, 0.3 * aime); }
    /* avant « créé » : seulement pensées (pointillé) ; puis elles sont */
    const pen = vers(t, U.finPs + 1.6, 0.8);
    creature(c, 'chene', 900, 670, 270, t, cr, pen, 1);
    creature(c, 'homme', 1330, 830, 250, t, cr, pen, 1);
    creature(c, 'etoile', 1690, 420, 13, t, cr, pen, 1);
    mot(c, 'voulue et aimée', SX, 400, vers(t, U.aimee - 0.3, 0.5) * (1 - vers(t, U.sag - 0.6, 0.6)), 1, { taille: 40 });
    cit(c, t, 'car tu aimes tout ce qui existe, tu n’as de dégoût pour rien de ce que tu as fait : si tu avais haï quelque chose, tu ne l’aurais pas formé.', 'Sagesse 11:24', 210, vers(t, U.sag - 0.5, 0.5));
  } });

  /* ── tout-puissant : le Credo, les œuvres de sa puissance, Luc 1:37 ── */
  F.scene({ id: 'm3-credo', t0: U.tp - 0.3, t1: U.ecriture + 0.3, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    mot(c, 'tout-puissant', SX, 360, vers(t, U.tp - 0.1, 0.5) * (1 - vers(t, U.credo - 0.6, 0.5)), 1, { taille: 56 });
    C.credo(c, SX, 360, entre(t, U.credo - 0.1, U.credoPere - 0.1), { taille: 68, suite: entre(t, U.credoPere - 0.05, U.credoFin), couleurSuite: COUL.creme, etiquette: 'LE CREDO' });
    mot(c, 'la puissance d’un Père', SX, 640, vers(t, U.dunPere, 0.6), accent(t, U.dunPere, U.ecriture), { taille: 36 });
  } });
  F.scene({ id: 'm3-oeuvres', t0: U.ecriture - 0.1, t1: U.pardon - 0.6, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    const O = [['creation', 820, U.creation, 'LA CRÉATION'], ['mer', 1240, U.liberation, 'LA LIBÉRATION D’ISRAËL'], ['tombeau', 1660, U.resurrection, 'LA RÉSURRECTION DU CHRIST']];
    O.forEach(([q, x, tt, et]) => {
      oeuvre(c, q, x, 560, 330, t, entre(t, tt - 0.4, tt + 1.2), 1);
      etiq(c, et, x, 720, vers(t, tt, 0.5), { espace: 1, couleur: creme(accent(t, tt, tt + 1.6)) });
    });
    cit(c, t, 'Car rien n’est impossible à Dieu.', 'Luc 1:37', 230, vers(t, U.luc - 0.5, 0.5));
  } });

  /* ── le pardon : rendre juste un pécheur, plus grand que créer le ciel et
     la terre ── */
  F.scene({ id: 'm3-pardon', t0: U.pardon - 0.4, t1: U.croix - 0.2, fondu: 0.6, dessine(c, s) {
    const t = s.t;
    const juste = vers(t, U.rendre, 1.2), grand = vers(t, U.oeuvreG, 1.4);
    /* le ciel et la terre */
    c.save(); c.globalAlpha *= mix(1, 0.42, grand); oeuvre(c, 'creation', 1530, 470, 560, t, entre(t, U.pardon, U.pardon + 1.4), 1); c.restore();
    etiq(c, 'CRÉER LE CIEL ET LA TERRE', 1530, 720, vers(t, U.cielTerre - 0.2, 0.6), { couleur: 'rgba(255,255,255,0.6)', taille: 15, espace: 3 });
    /* le pécheur, rendu juste : la lumière en lui */
    if (juste > 0) { lueur(c, 860, 560, mix(60, 300, grand), CREME_RGB, 0.25 * juste + 0.15 * grand); lueur(c, 860, 560, 40, '255,240,210', 0.5 * juste); }
    C.homme(c, 860, 790, 300, entre(t, U.pardon, U.pardon + 1.2), { alpha: mix(0.45, 1, juste) });
    etiq(c, 'RENDRE JUSTE UN PÉCHEUR', 860, 840, vers(t, U.rendre, 0.6), { taille: 15, espace: 3 });
    etiq(c, 'SAINT AUGUSTIN · SAINT THOMAS D’AQUIN', SX, 150, vers(t, U.augustin, 0.6));
    mot(c, 'une œuvre plus grande', SX, 220, vers(t, U.oeuvreG, 0.6), 1, { taille: 36 });
  } });

  /* ── la Croix : la faiblesse choisie pour vaincre le mal ── */
  F.scene({ id: 'm3-croix', t0: U.croix - 0.3, t1: U.sa - 0.2, fondu: 0.7, dessine(c, s) {
    const t = s.t, a = vers(t, U.croix, 1.0);
    lueur(c, SX, 400, 420, CREME_RGB, 0.18 * a);
    C.croix(c, SX, 830, 560, entre(t, U.croix - 0.1, U.croix + 1.6), {});
    trace(c, [[SX - 300, 832], [SX + 300, 832]], entre(t, U.croix, U.croix + 1), { epaisseur: 1.3, alpha: 0.5, lueur: 0 });
  } });
})();
