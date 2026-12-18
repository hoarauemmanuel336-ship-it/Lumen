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

  /* essai de la figure (provisoire) */
  F.scene({ id: 'm3-essai-attributs', t0: 600, t1: 620, dessine(c, s) {
    const col = lisse(clamp((s.u - 8) / 2)) * (1 - lisse(clamp((s.u - 15) / 2)));
    ATTRIBUTS(c, 960, 440, 1, { t: s.t, colonne: col, mots: ATTRIBUTS.NOMS.map((_, i) => clamp(s.u * 1.5 - i * 0.4)), allume: ATTRIBUTS.NOMS.map((_, i) => i === 11 ? 1 : 0), liens: [[11, 1, clamp((s.u - 17) / 1)]] });
  } });
})();
