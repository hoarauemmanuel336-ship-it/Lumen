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
  const etiq = (c, txt, x, y, a = 1, o = {}) => texte(c, txt, x, y, { police: 'mono', taille: o.taille || 18, espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: a, align: o.align || 'center' });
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
    /* garrot à 1 ; tête longue d'un peu moins de la moitié du garrot ;
       ventre à mi-hauteur ; corps aussi long que le cheval est haut */
    const corps = B([[-0.64, -0.6], [-0.69, -0.76], [-0.67, -0.93], [-0.55, -1.0], [-0.3, -1.03], [-0.05, -0.93], [0.22, -0.98],
      [0.38, -1.03], [0.52, -1.24], [0.61, -1.42], [0.64, -1.45], [0.68, -1.44], [0.71, -1.4], [0.78, -1.28], [0.86, -1.15], [0.9, -1.07],
      [0.93, -1.03], [0.91, -0.99], [0.86, -0.99], [0.82, -0.99], [0.8, -1.02], [0.76, -1.06], [0.69, -1.08], [0.61, -1.12], [0.6, -1.24],
      [0.6, -1.05], [0.68, -0.9], [0.67, -0.76], [0.65, -0.66], [0.58, -0.58], [0.5, -0.55], [0.25, -0.47], [-0.1, -0.47], [-0.28, -0.55]], 10);
    const avant = dx => adoucit([[0.57 + dx, -0.62], [0.54 + dx, -0.32], [0.53 + dx, -0.12], [0.545 + dx, -0.05], [0.58 + dx, -0.005], [0.58 + dx, 0], [0.48 + dx, 0], [0.475 + dx, -0.06], [0.47 + dx, -0.28], [0.455 + dx, -0.34], [0.43 + dx, -0.53]]);
    const arriere = dx => adoucit([[-0.28 + dx, -0.55], [-0.35 + dx, -0.43], [-0.42 + dx, -0.31], [-0.42 + dx, -0.1], [-0.405 + dx, -0.05], [-0.37 + dx, -0.005], [-0.37 + dx, 0], [-0.46 + dx, 0], [-0.475 + dx, -0.06], [-0.48 + dx, -0.26], [-0.53 + dx, -0.33], [-0.57 + dx, -0.45], [-0.64 + dx, -0.6]]);
    const queue = [B([[-0.66, -0.92], [-0.82, -0.88], [-0.84, -0.6], [-0.76, -0.34]], 14), B([[-0.66, -0.88], [-0.76, -0.78], [-0.77, -0.58], [-0.7, -0.4]], 14), B([[-0.65, -0.95], [-0.88, -0.94], [-0.92, -0.7], [-0.84, -0.46]], 14)];
    const criniere = []; for (let k = 0; k < 7; k++) { const u = k / 6, x = mix(0.6, 0.26, u), y = mix(-1.4, -1.0, u) - 0.01; criniere.push(B([[x, y], [x - 0.05, y + 0.02], [x - 0.09, y + 0.07], [x - 0.085, y + 0.14]], 8)); }
    const oreille = [[0.62, -1.43], [0.6, -1.56], [0.665, -1.46]];
    const corne = [[0.665, -1.45], [0.83, -1.86], [0.71, -1.42]];
    const spires = []; for (let k = 1; k < 6; k++) { const u = k / 6, bx = mix(0.69, 0.83, u), by = mix(-1.435, -1.86, u), w = 0.026 * (1 - u); spires.push([[bx - w, by + w * 0.6], [bx + w, by - w * 0.2]]); }
    const naseau = B([[0.875, -1.06], [0.89, -1.075], [0.9, -1.06], [0.895, -1.045]], 6);
    return { corps, jambes: [avant(-0.09), arriere(0.07), avant(0), arriere(0)], queue, criniere, oreille, corne, spires, naseau, oeil: [0.72, -1.33] };
  })();
  function licorne(c, x, y, h, prog, a) {
    const P = pts => pts.map(([u, v]) => [x + (u - 0.12) * h, y + v * h]);
    const op = { epaisseur: 1.8, pointille: [5, 7], lueur: 0, alpha: 0.5 * a };
    trace(c, P(LICORNE.corps), clamp(prog * 1.6), op);
    LICORNE.jambes.forEach((j, i) => trace(c, P(j), clamp(prog * 1.6 - 0.4 - i * 0.05), op));
    LICORNE.queue.forEach(q => trace(c, P(q), clamp(prog * 1.6 - 0.5), op));
    LICORNE.criniere.forEach(q => trace(c, P(q), clamp(prog * 1.6 - 0.5), { ...op, epaisseur: 1.2 }));
    trace(c, P(LICORNE.oreille), clamp(prog * 1.6 - 0.4), op);
    trace(c, P(LICORNE.naseau), clamp(prog * 1.6 - 0.4), { ...op, pointille: null, epaisseur: 1.2 });
    trace(c, P(LICORNE.corne), clamp(prog * 1.6 - 0.6), op);
    LICORNE.spires.forEach(q => trace(c, P(q), clamp(prog * 1.6 - 0.6), { ...op, pointille: null, epaisseur: 1.2 }));
    const [ox, oy] = P([LICORNE.oeil])[0];
    c.save(); c.globalAlpha *= 0.5 * a * clamp(prog * 2 - 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox, oy, 2.6, 0, Math.PI * 2); c.fill(); c.restore();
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

  /* la phrase de l'Exode, forme de la case FORMULE de la main 2 (à
     accorder quand elle l'aura écrite) */
  const FORMULE = { police: 'literata', italique: true, taille: 62 };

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
    texte(c, 'Je suis celui qui suis', 960, 400, { police: FORMULE.police, italique: FORMULE.italique, taille: FORMULE.taille, lueur: 10 + 14 * g });
    etiq(c, 'Exode 3:14', 960, 460, 1, { espace: 3, taille: 22 });
    mot(c, 'ce que Dieu est', 960, 560, vers(s.t, T.ceQue, 0.5), 1, { taille: 34 });
  } });

  /* ── 2. Le paysage : un chêne, un homme, une étoile ; puis ce qu'ils
     sont et qu'ils soient ; la lumière qui les fait être ── */
  F.scene({ id: 'm3-paysage', t0: T.prenez - 0.1, t1: T.finDeLui + 0.4, fondu: 0.7, dessine(c, s) {
    const t = s.t;
    /* le paysage s'efface pendant l'excursion des deux questions (vers les
       deux panneaux), puis revient */
    const vis = 1 - vers(t, T.deux + 0.3, 0.8) * (1 - vers(t, T.existe + 0.6, 0.8));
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
        c.save(); c.globalAlpha *= ap;
        C.source(c, PAYS.source[0], sourceY, 44 + 10 * plein, t, { force: 1 + 0.35 * plein, rayons: 0.6 + 0.8 * plein });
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
      const mf = vers(t, T.enDieu + 0.4, 0.6) * (1 - vers(t, T.thomas + 0.8, 0.6));
      if (mf > 0) {
        const u = doux(clamp((t - T.fontUn) / (T.detre - T.fontUn)));
        const k1 = accent(t, T.ilEst, T.quilSoit), k2 = accent(t, T.quilSoit, T.fontUn + 0.4);
        mot(c, 'ESSENCE', 880, mix(290, 322, u), mf * (1 - lisse(u * 2)), k1, { taille: 30, poids: 600 });
        mot(c, 'EXISTENCE', 880, mix(354, 322, u), mf * (1 - lisse(u * 2)), k2, { taille: 30, poids: 600 });
        mot(c, 'ÊTRE', 880, 334, mf * lisse(u * 2 - 1), 1, { taille: 48, poids: 600 });
      }
      const th = vers(t, T.thomas, 0.6) * (1 - vers(t, T.toute - 0.2, 0.8));
      if (th > 0) {
        texte(c, '« l’Être même subsistant »', 880, 330, { police: 'literata', italique: true, taille: 38, alpha: vers(t, T.etreMeme, 0.5) * th, lueur: 10 });
        etiq(c, 'SAINT THOMAS D’AQUIN', 880, 380, th);
      }
      c.restore();
    }
    /* ── l'excursion : deux panneaux, ce qu'elle est / qu'elle soit ── */
    const pan = vers(t, T.deux + 0.7, 0.8) * (1 - vers(t, T.existe + 0.5, 0.8));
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
      prog: entre(t, T.passent - 0.3, T.passent + 1.2),
      present: vers(t, T.passent + 0.2, 0.8), passe: vers(t, T.etaient, 0.8), futur: vers(t, T.seront, 0.8), egal: eg,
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
      etiq(c, 'NOTRE CONNAISSANCE', 960 + Math.cos(a) * (R + 40) - 10, 400 + Math.sin(a) * (R + 40) + 4, vers(t, T.connaissons + 0.6, 0.6), { align: 'right', couleur: 'rgba(255,255,255,0.7)', taille: 16, espace: 3 });
    }
  } });
})();
