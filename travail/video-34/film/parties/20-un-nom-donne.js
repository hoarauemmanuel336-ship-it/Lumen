/* ════════════════════════════════════════════════════════════════════
   PARTIE « UN NOM DONNÉ » (main 2) · 234,32 → 456,06 s de la voix
   ════════════════════════════════════════════════════════════════════
   En tête : MOÏSE, figure partagée (la main 4 le reprend dans la fente
   du rocher, Exode 34:6). Puis les scènes de la partie.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

/* ── MOÏSE ── un berger de l'âge du bronze, de profil : voile de tête
   tenu par un cordon, barbe, manteau de laine (simlah) sur une tunique
   à mi-mollet, ceinture nouée, sandales, et le long bâton du berger
   tenu à pleine main. Canon de huit têtes. Pieds en (x, y), hauteur h.
   o.sens : 1 regarde vers la droite, -1 vers la gauche.
   o.marche : phase de la marche (en pas ; les jambes alternent),
     o.pas : amplitude (0 debout, 1 grand pas).
   o.tete : inclinaison de la tête en radians (+ vers l'avant et le bas).
   o.alpha, o.couleur, o.lueur, o.epaisseur.
   MOISE.fente(c, x, y, h, prog, o) : le rocher de l'Horeb fendu, et
   Moïse tout petit dans la fente, tête inclinée (Exode 33:22 ; 34:6).
   (x, y) est le pied de la fente, h la hauteur du rocher. */
window.MOISE = (function () {
  const F = window.FILM;
  const { clamp, mix, lisse, trace, bezier, COUL } = F;
  /* courbes de Bézier ; les points qui restent après le dernier segment complet se joignent en droite */
  const B = p => { const out = bezier(p, 10), r = (p.length - 1) % 3; if (r) out.push(...p.slice(p.length - r)); return out; };
  /* la tête, dans son repère (pivot au cou, en (0.012, -0.86)) */
  const TETE = {
    /* le voile : du front, par-dessus le crâne et la nuque, il tombe sur le dos jusqu'aux omoplates */
    voile: B([[0.044, -0.957], [0.036, -0.99], [0.004, -1.006], [-0.028, -1.0], [-0.06, -0.994], [-0.074, -0.955], [-0.082, -0.915], [-0.09, -0.875], [-0.1, -0.83], [-0.112, -0.78], [-0.118, -0.74], [-0.12, -0.70]]),
    /* le bas du voile, en travers du dos, jusqu'à l'épaule */
    voileBas: B([[-0.12, -0.70], [-0.095, -0.71], [-0.065, -0.73], [-0.04, -0.765]]),
    /* le bord du voile qui encadre le visage et descend sur la poitrine */
    bord: B([[0.044, -0.957], [0.03, -0.935], [0.024, -0.9], [0.02, -0.872], [0.017, -0.85], [0.02, -0.83], [0.026, -0.806]]),
    /* le cordon qui tient le voile, et un pli du voile derrière l'oreille */
    cordon: B([[0.04, -0.962], [0.01, -0.972], [-0.035, -0.97], [-0.07, -0.958]]),
    pli: B([[-0.02, -0.955], [-0.03, -0.92], [-0.045, -0.87], [-0.06, -0.82]]),
    /* le profil : front, arcade, nez, lèvres, barbe */
    profil: B([[0.044, -0.957], [0.049, -0.948], [0.052, -0.94], [0.051, -0.933], [0.056, -0.925], [0.064, -0.916], [0.067, -0.911], [0.063, -0.906], [0.057, -0.904], [0.055, -0.902], [0.057, -0.898], [0.056, -0.894], [0.053, -0.892], [0.055, -0.889], [0.06, -0.882], [0.061, -0.874], [0.06, -0.862], [0.056, -0.85], [0.047, -0.836], [0.038, -0.834], [0.03, -0.838], [0.024, -0.846]]),
    oeil: [[0.036, -0.932], [0.044, -0.931]],
    sourcil: [[0.034, -0.94], [0.047, -0.941]],
    moustache: B([[0.056, -0.898], [0.05, -0.893], [0.042, -0.892], [0.037, -0.888]]),
    meche: B([[0.05, -0.878], [0.049, -0.866], [0.046, -0.856], [0.04, -0.846]]),
  };
  const PIVOT = [0.012, -0.86];
  /* le corps, debout, regardant vers +x */
  const CORPS = {
    /* le dos, sous le voile : la taille se creuse un peu, le manteau s'évase vers le bas */
    dos: B([[-0.12, -0.70], [-0.116, -0.64], [-0.108, -0.59], [-0.106, -0.55], [-0.11, -0.5], [-0.118, -0.44], [-0.122, -0.38], [-0.126, -0.33], [-0.132, -0.29], [-0.138, -0.262]]),
    poitrine: B([[0.026, -0.806], [0.046, -0.79], [0.058, -0.75], [0.062, -0.675]]),
    ventre: B([[0.06, -0.582], [0.058, -0.565], [0.055, -0.55], [0.056, -0.53]]),
    avant: B([[0.056, -0.53], [0.062, -0.45], [0.07, -0.36], [0.078, -0.29]]),
    /* l'ourlet du manteau, plus bas derrière, qui ondule */
    ourletManteau: B([[-0.138, -0.262], [-0.1, -0.268], [-0.07, -0.255], [-0.04, -0.262], [-0.01, -0.27], [0.03, -0.272], [0.078, -0.29]]),
    tuniqueDos: B([[-0.118, -0.262], [-0.12, -0.23], [-0.122, -0.2], [-0.124, -0.172]]),
    tuniqueAvant: B([[0.07, -0.285], [0.076, -0.25], [0.082, -0.21], [0.088, -0.172]]),
    ourletTunique: B([[-0.124, -0.172], [-0.06, -0.166], [0.02, -0.166], [0.088, -0.172]]),
    ceinture: B([[-0.106, -0.548], [-0.05, -0.556], [0.01, -0.556], [0.056, -0.548]]),
    ceinture2: B([[-0.106, -0.528], [-0.05, -0.536], [0.01, -0.536], [0.056, -0.53]]),
    noeud: B([[0.03, -0.53], [0.034, -0.5], [0.036, -0.48], [0.033, -0.455]]),
    noeud2: B([[0.04, -0.53], [0.046, -0.505], [0.05, -0.49], [0.049, -0.47]]),
    plis: [
      B([[-0.04, -0.69], [-0.055, -0.64], [-0.065, -0.6], [-0.072, -0.565]]),
      B([[-0.07, -0.52], [-0.08, -0.44], [-0.09, -0.36], [-0.1, -0.272]]),
      B([[-0.02, -0.52], [-0.024, -0.44], [-0.03, -0.36], [-0.036, -0.265]]),
      B([[0.03, -0.45], [0.038, -0.4], [0.044, -0.34], [0.05, -0.282]]),
    ],
    brasHaut: B([[-0.03, -0.79], [0.01, -0.75], [0.03, -0.7], [0.045, -0.66], [0.07, -0.65], [0.09, -0.646], [0.108, -0.643]]),
    brasBas: B([[-0.045, -0.74], [-0.04, -0.68], [-0.03, -0.62], [-0.005, -0.598], [0.03, -0.597], [0.07, -0.603], [0.108, -0.607]]),
    manchette: [[0.1, -0.646], [0.1, -0.606]],
    poing: B([[0.108, -0.645], [0.12, -0.652], [0.138, -0.65], [0.141, -0.636], [0.143, -0.622], [0.14, -0.606], [0.128, -0.602], [0.118, -0.6], [0.108, -0.607]]),
    doigts: [[[0.141, -0.636], [0.13, -0.634]], [[0.142, -0.622], [0.13, -0.62]]],
  };
  /* la silhouette pleine (elle cache ce qui passe derrière lui) */
  const SIL = [].concat(TETE.voile, CORPS.dos, CORPS.tuniqueDos, CORPS.ourletTunique, CORPS.tuniqueAvant.slice().reverse(), CORPS.avant.slice().reverse(), CORPS.ventre.slice().reverse(), [[0.06, -0.59], [0.108, -0.607]], CORPS.poing.slice().reverse(), [[0.07, -0.65], [0.062, -0.675]], CORPS.poitrine.slice().reverse(), [[0.024, -0.846]], TETE.profil.slice().reverse());
  /* le bâton : une branche droite, un peu noueuse, plus haute que l'homme */
  const BATON = { haut: [0.124, -1.085], bas: [0.152, 0], noeuds: [0.22, 0.55, 0.8] };
  function rot(p, a) { const c = Math.cos(a), s = Math.sin(a), dx = p[0] - PIVOT[0], dy = p[1] - PIVOT[1]; return [PIVOT[0] + dx * c - dy * s, PIVOT[1] + dx * s + dy * c]; }

  /* une jambe sous la tunique : mollet, cheville, pied et sandale.
     (hx : départ sous l'ourlet, ax : la cheville, lev : 0 pied à plat → 1 talon levé) */
  function jambe(hx, ax, lev) {
    const ay = -0.036;
    const avant = B([[hx + 0.02, -0.17], [hx + 0.023, -0.13], [ax + 0.017, -0.075], [ax + 0.013, ay]]);
    const arriere = B([[hx - 0.024, -0.17], [hx - 0.03, -0.12], [ax - 0.016, -0.07], [ax - 0.013, ay]]);
    /* le pied, de profil (un peu moins d'un septième de la taille), orteils vers l'avant ;
       quand la jambe est derrière, il pivote sur les orteils et le talon se lève */
    let pied = [[ax - 0.013, ay], [ax - 0.028, -0.026], [ax - 0.031, -0.008], [ax - 0.02, 0], [ax + 0.05, 0], [ax + 0.1, 0], [ax + 0.113, -0.007], [ax + 0.095, -0.017], [ax + 0.05, -0.03], [ax + 0.013, ay]];
    let semelle = [[ax - 0.03, 0.004], [ax + 0.112, 0.004]];
    let lacet = [[ax - 0.014, -0.028], [ax + 0.03, -0.02]], lacet2 = [[ax + 0.03, -0.03], [ax + 0.06, -0.004]];
    const piv = [ax + 0.1, 0], an = lev * 0.45;
    const R = p => { const c = Math.cos(an), s = Math.sin(an), dx = p[0] - piv[0], dy = p[1] - piv[1]; return [piv[0] + dx * c - dy * s, piv[1] + dx * s + dy * c]; };
    if (lev > 0) { pied = pied.map(R); semelle = semelle.map(R); lacet = lacet.map(R); lacet2 = lacet2.map(R); }
    return [avant, arriere, B([pied[0], pied[1], pied[1], pied[2]]).concat(pied.slice(3)), semelle, lacet, lacet2];
  }

  function berger(c, x, y, h, prog = 1, o = {}) {
    const sens = o.sens == null ? 1 : o.sens, a = o.alpha == null ? 1 : o.alpha;
    if (a <= 0 || prog <= 0) return;
    const ph = o.marche || 0, amp = (o.pas == null ? (o.marche != null ? 0.7 : 0) : o.pas);
    const bob = o.marche != null ? Math.abs(Math.sin(ph * Math.PI)) * 0.006 * amp : 0;
    const P = pts => pts.map(([u, v]) => [x + sens * u * h, y + (v - bob) * h]);
    const Pj = pts => pts.map(([u, v]) => [x + sens * u * h, y + v * h]);
    const coul = o.couleur || COUL.blanc, ep = o.epaisseur || Math.max(1.2, h / 190);
    const op = { couleur: coul, alpha: a, lueur: o.lueur == null ? 6 : o.lueur, epaisseur: ep };
    const fin = { ...op, epaisseur: ep * 0.6, alpha: a * 0.65, lueur: 0 };
    const pr = k => clamp(prog * 2.2 - k);
    /* le bâton, en deux morceaux de part et d'autre du poing */
    const bt = (u) => [mix(BATON.haut[0], BATON.bas[0], u), mix(BATON.haut[1], BATON.bas[1], u)];
    const uPoingH = (-0.652 - BATON.haut[1]) / (BATON.bas[1] - BATON.haut[1]), uPoingB = (-0.6 - BATON.haut[1]) / (BATON.bas[1] - BATON.haut[1]);
    const segH = [], segB = [];
    for (let k = 0; k <= 8; k++) { const u = uPoingH * k / 8; const p = bt(u); segH.push([p[0] + Math.sin(u * 23) * 0.0016, p[1]]); }
    for (let k = 0; k <= 14; k++) { const u = mix(uPoingB, 1, k / 14); const p = bt(u); segB.push([p[0] + Math.sin(u * 23) * 0.0016, p[1]]); }
    if (o.baton !== false) {
      trace(c, P(segH), pr(0.2), { ...op, epaisseur: ep * 1.15 });
      trace(c, P(segB), pr(0.2), { ...op, epaisseur: ep * 1.15 });
      /* la tête du bâton, un peu renflée */
      const hd = P([BATON.haut])[0];
      c.save(); c.globalAlpha *= a * clamp(prog * 2.2 - 0.6); c.fillStyle = coul; c.beginPath(); c.arc(hd[0], hd[1], ep * 1.3, 0, Math.PI * 2); c.fill(); c.restore();
    }
    /* les jambes : l'une avance quand l'autre recule */
    const s1 = Math.sin(ph * Math.PI) * amp, s2 = -s1;
    const leg = (hx, s) => jambe(hx, hx + s * 0.06, clamp(-s * 1.3));
    for (const [hx, s, al] of [[-0.035, s2, 0.75], [0.025, s1, 1]]) {
      const J = leg(hx, s);
      /* la jambe et le pied sont pleins : ils cachent ce qui passe derrière */
      { const pts = Pj(J[0].concat(J[2], J[1].slice().reverse())); c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore(); }
      J.forEach((pts, i) => trace(c, Pj(pts), pr(0.9), i >= 3 ? { ...fin, alpha: fin.alpha * al } : { ...op, alpha: a * al, epaisseur: ep * 0.9 }));
    }
    /* la silhouette pleine, en noir, cache ce qui passe derrière lui */
    const ang0 = o.tete || 0;
    { const pts = P(SIL.map(p => p[1] < -0.8 ? rot(p, ang0) : p)); c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore(); }
    /* le vêtement */
    const CO = CORPS;
    trace(c, P(CO.tuniqueDos), pr(0.7), op); trace(c, P(CO.tuniqueAvant), pr(0.7), op); trace(c, P(CO.ourletTunique), pr(0.8), op);
    trace(c, P(CO.dos), pr(0.3), op); trace(c, P(CO.poitrine), pr(0.3), op); trace(c, P(CO.ventre), pr(0.4), op); trace(c, P(CO.avant), pr(0.5), op);
    trace(c, P(CO.ourletManteau), pr(0.6), op);
    trace(c, P(CO.ceinture), pr(0.6), { ...op, epaisseur: ep * 0.8 }); trace(c, P(CO.ceinture2), pr(0.6), { ...op, epaisseur: ep * 0.8 });
    trace(c, P(CO.noeud), pr(0.8), fin); trace(c, P(CO.noeud2), pr(0.8), fin);
    for (const p of CO.plis) trace(c, P(p), pr(0.9), fin);
    /* le bras et le poing, devant le corps */
    trace(c, P(CO.brasHaut), pr(0.5), op); trace(c, P(CO.brasBas), pr(0.5), op); trace(c, P(CO.manchette), pr(0.7), fin);
    trace(c, P(CO.poing), pr(0.7), op); for (const d of CO.doigts) trace(c, P(d), pr(0.9), fin);
    /* la tête, inclinée selon o.tete */
    const ang = o.tete || 0, T = pts => P(pts.map(p => rot(p, ang)));
    const Tc = pts => P(pts.map(p => p[1] < -0.8 ? rot(p, ang) : p));
    trace(c, Tc(TETE.voile), pr(0), op); trace(c, P(TETE.voileBas), pr(0.3), op); trace(c, T(TETE.pli), pr(0.4), fin);
    trace(c, T(TETE.bord), pr(0.1), op); trace(c, T(TETE.cordon), pr(0.3), { ...op, epaisseur: ep * 0.8 });
    trace(c, T(TETE.profil), pr(0.1), op);
    trace(c, T(TETE.oeil), pr(0.5), { ...op, epaisseur: ep * 0.9 }); trace(c, T(TETE.sourcil), pr(0.5), fin);
    trace(c, T(TETE.moustache), pr(0.5), fin); trace(c, T(TETE.meche), pr(0.6), fin);
  }

  /* le rocher fendu de l'Horeb : un bloc de granit aux arêtes vives, fendu depuis le sol
     (repère : pied de la fente en 0, hauteur du rocher 1) */
  const ROC = {
    masse: [[-0.95, 0], [-0.93, -0.16], [-0.86, -0.28], [-0.88, -0.4], [-0.78, -0.54], [-0.72, -0.7], [-0.58, -0.78], [-0.47, -0.93], [-0.32, -0.97], [-0.19, -1.0], [-0.06, -0.93], [0.07, -0.96], [0.21, -0.9], [0.34, -0.93], [0.47, -0.81], [0.6, -0.75], [0.7, -0.6], [0.8, -0.51], [0.85, -0.34], [0.92, -0.2], [0.96, 0]],
    /* la fente : une ouverture étroite, plus haute que l'homme, qui se resserre vers le haut */
    fente: [[-0.035, 0], [-0.04, -0.12], [-0.03, -0.24], [-0.012, -0.36], [0.012, -0.47], [0.028, -0.53], [0.04, -0.44], [0.06, -0.3], [0.075, -0.16], [0.085, 0]],
    /* les joints du granit, en blocs */
    joints: [[[-0.72, -0.7], [-0.6, -0.52], [-0.62, -0.3]], [[-0.47, -0.93], [-0.4, -0.66], [-0.3, -0.5]], [[-0.06, -0.93], [-0.1, -0.7], [-0.05, -0.58]], [[0.21, -0.9], [0.24, -0.66], [0.36, -0.52], [0.34, -0.3]], [[0.6, -0.75], [0.52, -0.5], [0.58, -0.22]], [[-0.86, -0.28], [-0.66, -0.2], [-0.5, -0.12]], [[0.36, -0.52], [0.56, -0.44], [0.7, -0.6]], [[-0.3, -0.5], [-0.18, -0.36], [-0.2, -0.12]]],
    /* le fond de la fente, dans l'ombre */
    fond: [[[-0.015, -0.05], [-0.01, -0.3]], [[0.02, -0.04], [0.022, -0.4]], [[0.055, -0.05], [0.045, -0.3]]],
  };
  function fente(c, x, y, h, prog = 1, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha;
    const P = pts => pts.map(([u, v]) => [x + u * h, y + v * h]);
    const op = { alpha: a, lueur: 4, epaisseur: Math.max(1.2, h / 320), couleur: o.couleur || COUL.blanc };
    const plein = pts => { const p = P(pts); c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore(); };
    /* la masse est pleine : elle cache ce qui est derrière */
    plein(ROC.masse);
    trace(c, P(ROC.masse), clamp(prog * 1.5), op);
    for (const j of ROC.joints) trace(c, P(j), clamp(prog * 2 - 0.6), { ...op, alpha: a * 0.4, lueur: 0, epaisseur: op.epaisseur * 0.7 });
    plein(ROC.fente);
    trace(c, P(ROC.fente), clamp(prog * 2 - 0.3), op);
    for (const j of ROC.fond) trace(c, P(j), clamp(prog * 2 - 0.8), { ...op, alpha: a * 0.22, lueur: 0, epaisseur: op.epaisseur * 0.6 });
    trace(c, P([[-1.05, 0], [1.05, 0]]), clamp(prog * 1.5), { ...op, alpha: a * 0.5, lueur: 0 });
    /* Moïse, tout petit (un homme au pied d'un rocher haut de dix hommes), tête inclinée */
    berger(c, x + 0.01 * h, y, h * 0.1, clamp(prog * 1.6 - 0.5), { sens: o.sens == null ? 1 : o.sens, tete: o.tete == null ? 0.42 : o.tete, alpha: a, epaisseur: Math.max(1, h / 420) });
  }
  return { berger, fente };
})();

(function () {
  const F = window.FILM, C = window.C, M = window.MOISE;
  const { clamp, mix, lisse, doux, sortie, fenetre, entre, texte, trace, bezier, lueur, COUL, CREME_RGB, police } = F;
  const D = 234.32;                                  /* début de la partie */
  const Q = (p, ap = D) => F.quand(p, ap);
  const FD = (p, ap = D) => F.finDe(p, ap);
  const ATT = 'rgba(255,255,255,0.42)';
  const PALE = 'rgba(255,255,255,0.72)';    /* les petits textes secondaires : lisibles sur téléphone */
  const W = F.W;

  /* interpolation par images clés : [[t, v], …] (v nombre ou tableau) */
  function kf(t, L) {
    if (t <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++) if (t <= L[i][0]) {
      const u = doux(entre(t, L[i - 1][0], L[i][0])), a = L[i - 1][1], b = L[i][1];
      return Array.isArray(a) ? a.map((x, k) => mix(x, b[k], u)) : mix(a, b, u);
    }
    return L[L.length - 1][1];
  }
  /* une ligne faite de morceaux de styles différents, centrée en x */
  function ligneMixte(c, x, y, segs, alpha = 1) {
    const ws = segs.map(s => F.largeur(c, s.t, s));
    let xx = x - ws.reduce((a, b) => a + b, 0) / 2;
    segs.forEach((s, i) => { texte(c, s.t, xx, y, { ...s, align: 'left', alpha: (s.alpha == null ? 1 : s.alpha) * alpha }); xx += ws[i]; });
  }
  /* des mots d'une citation passent en crème : on reprend la mise en page de FILM.citation
     (o._lignes, interligne 1,42, centrage) et l'on repeint ces mots par-dessus */
  function cremeDans(c, o, li, m0, m1, alpha) {
    if (alpha <= 0 || !o._lignes) return;
    const taille = o.taille || 42, inter = o.interligne || taille * 1.42, L = o._lignes;
    const hautTotal = L.length * inter + (o.ref ? inter * 0.9 : 0);
    const y0 = (o.y != null ? o.y : F.ZONE / 2) - hautTotal / 2 + taille, x = o.x != null ? o.x : W / 2;
    c.save(); c.font = police(taille, 'literata', 400, o.italique !== false); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const mots = L[li].split(' '); let xx = x - c.measureText(L[li]).width / 2;
    mots.forEach((m, i) => {
      if (i >= m0 && i <= m1) { c.save(); c.globalAlpha *= alpha * (o.alpha == null ? 1 : o.alpha); c.fillStyle = '#000'; c.fillText(m, xx, y0 + li * inter); c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 10; c.fillText(m, xx, y0 + li * inter); c.restore(); }
      xx += c.measureText(m + ' ').width;
    });
    c.restore();
  }
  /* une flèche fine de a vers b */
  function fleche(c, a, b, prog, o = {}) {
    if (prog <= 0) return;
    const x = mix(a[0], b[0], prog), y = mix(a[1], b[1], prog);
    trace(c, [a, [x, y]], 1, { epaisseur: o.epaisseur || 1.6, alpha: o.alpha, couleur: o.couleur, lueur: 4, pointille: o.pointille });
    if (prog > 0.9) {
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = o.pointe || 12;
      trace(c, [[x - Math.cos(ang - 0.45) * L, y - Math.sin(ang - 0.45) * L], [x, y], [x - Math.cos(ang + 0.45) * L, y - Math.sin(ang + 0.45) * L]], 1, { epaisseur: o.epaisseur || 1.6, alpha: (o.alpha == null ? 1 : o.alpha) * lisse((prog - 0.9) / 0.1), couleur: o.couleur, lueur: 4 });
    }
  }
  /* une étiquette en mono */
  const etiq = (c, s, x, y, a, o = {}) => texte(c, s, x, y, { police: 'mono', taille: Math.max(24, o.taille || 24), espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: a, align: o.align });
  /* la crème qui désigne ce que la voix dit, puis s'efface */
  const accent = (t, t0, duree = 2.2) => fenetre(t, t0, t0 + duree, 0.25, 0.9);
  function mele(c1, c2, u) { return u <= 0 ? c1 : u >= 1 ? c2 : null; }
  /* blanc → crème (u de 0 à 1) */
  const versCreme = u => `rgb(${Math.round(mix(255, 211, u))},${Math.round(mix(255, 174, u))},${Math.round(mix(255, 106, u))})`;

  /* ═══════════════ A · LE NOM DIT QUI EST UNE PERSONNE (237,4 → 247,6) ═══════════════ */
  {
    const tNom = Q('Il se fait connaître par un nom'), tUn = Q('un nom', tNom), tDit = Q('le nom dit qui est'), tPers = Q('une personne', tDit);
    const tDonner = Q('Donner son nom'), tConn = Q('se laisser connaître'), tAppel = Q('et accepter d’être appelé'), tAppele = Q('appelé', tAppel);
    F.scene({ id: 'n-nom', t0: 237.45, t1: Q('La scène se passe') - 0.2, fondu: 0.6, dessine(c, s) {
      const t = s.t;
      /* une personne, debout, de face */
      const hx = 640, hy = 730, hh = 400;
      C.homme(c, hx, hy, hh, sortie(entre(t, 237.5, 239.0)), {});
      trace(c, [[hx - 150, hy + 2], [hx + 150, hy + 2]], sortie(entre(t, 237.5, 238.6)), { epaisseur: 1.2, alpha: 0.35, lueur: 0 });
      /* son nom : un mot qui s'écrit, puis un trait qui le relie à lui */
      /* « Donner son nom » : le nom quitte la personne et va vers l'extérieur */
      const nx = 1230 + 70 * doux(entre(t, tDonner, tDonner + 0.9)), ny = 340;
      const cr = accent(t, tUn, 2.6) * 0.0 + accent(t, tDit, 3.2);
      texte(c, 'un nom', nx, ny, { police: 'inter', poids: 500, taille: 92, lueur: 12, prog: sortie(entre(t, tUn - 0.1, tUn + 0.7)), couleur: versCreme(cr) });
      /* le trait du nom vers la personne : « le nom dit qui est une personne » */
      const pr = sortie(entre(t, tDit, tPers + 0.5));
      if (pr > 0) {
        const pts = bezier([[nx - 170, ny - 30], [nx - 310, ny - 90], [hx + 160, hy - hh * 0.98], [hx + 62, hy - hh * 0.93]], 30);
        trace(c, pts, pr, { epaisseur: 1.8, alpha: 0.85, couleur: versCreme(cr), lueur: 8 });
      }
      etiq(c, 'QUI IL EST', nx, ny + 52, lisse(entre(t, tPers, tPers + 0.6)), { couleur: COUL.creme });
      /* donner son nom : deux mots qui restent */
      const a1 = lisse(entre(t, tConn, tConn + 0.5)), a2 = lisse(entre(t, tAppel + 0.2, tAppel + 0.7));
      texte(c, 'se laisser connaître', nx, 520, { police: 'inter', taille: 44, alpha: a1, couleur: versCreme(accent(t, tConn, 1.4)) });
      texte(c, 'accepter d’être appelé', nx, 596, { police: 'inter', taille: 44, alpha: a2, couleur: versCreme(accent(t, tAppele - 0.3, 1.6)) });
      /* « appelé » : une voix qui vient vers lui, en ondes qui le rejoignent */
      const ap = entre(t, tAppele - 0.2, tAppele + 1.2);
      if (ap > 0) for (let k = 0; k < 3; k++) {
        const u = clamp(ap * 1.6 - k * 0.3); if (u <= 0 || u >= 1) continue;
        const r = mix(40, 230, u), cx0 = hx + 300, cy0 = hy - hh * 0.55;
        c.save(); c.globalAlpha *= (1 - u) * 0.8; c.strokeStyle = COUL.blanc; c.lineWidth = 1.6; c.shadowColor = '#fff'; c.shadowBlur = 6;
        c.beginPath(); c.arc(cx0, cy0, r, Math.PI - 0.5, Math.PI + 0.5); c.stroke(); c.restore();
      }
    } });
  }

  /* ═══════════════ B · L'HOREB : la carte, puis la montagne (247,6 → 324) ═══════════════ */
  const tScene = Q('La scène se passe'), tHoreb = Q('l’Horeb'), tMoise = Q('Moïse garde'), tTroupeau = Q('troupeau', tMoise);
  const tVoit = Q('voit un buisson'), tBuisson = Q('buisson qui brûle'), tBrule = Q('brûle sans'), tSans = Q('sans se consumer');
  const tAppelle = Q('Dieu l’appelle'), tAvant = Q('Avant de se nommer'), tEnvoie = Q('Puis il envoie Moïse'), tPromet = Q('et lui promet');
  const tSerai = Q('Je serai avec toi', 276), tAlors = Q('Alors Moïse lui demande'), tLivre = Q('Le livre de l’Exode');
  const tReponse = Q('La réponse vient en trois paroles');

  /* la plongée : le point Horeb grandit et glisse jusqu'à la place exacte du sommet de la
     montagne ; la carte s'efface autour de lui ; puis la crête se trace depuis ce point */
  const HOREB = [869, 788.9];
  const sommet = () => MONTAGNE.crete.reduce((m, p) => p[1] < m[1] ? p : m);
  const tPlonge = tHoreb + 0.15, tPlongeFin = tHoreb + 1.05;
  function horebEcran(t) {
    const u = doux(entre(t, tPlonge, tPlongeFin)), S = sommet();
    const z = mix(1.75, 4.5, u), z0 = 1.75, c0 = [905, 660];
    const e0 = [960 + (HOREB[0] - c0[0]) * z0, 440 + (HOREB[1] - c0[1]) * z0];
    const e = [mix(e0[0], S[0], u), mix(e0[1], S[1], u)];
    return { e, z, cam: [HOREB[0] - (e[0] - 960) / z, HOREB[1] - (e[1] - 440) / z, z] };
  }
  F.scene({ id: 'n-carte', t0: tScene - 0.05, t1: tPlongeFin + 0.1, fonduEntree: 0.6, fonduFin: 0.05, dessine(c, s) {
    const t = s.t, H = horebEcran(t);
    const part = 1 - lisse(entre(t, tHoreb + 0.55, tPlongeFin));
    C.carte(c, t, {
      cam: H.cam, prog: sortie(entre(t, tScene - 0.1, tScene + 1.0)), alpha: part,
      lieux: { horeb: { alpha: lisse(entre(t, tHoreb - 0.5, tHoreb)), accent: true, nom: 'Horeb', dx: 14, dy: 8 }, memphis: { alpha: 0.6 * lisse(entre(t, tScene + 0.3, tScene + 0.9)) }, jerusalem: { alpha: 0.6 * lisse(entre(t, tScene + 0.3, tScene + 0.9)) } },
      regions: [{ nom: 'ÉGYPTE', x: 640, y: 770, taille: 24, alpha: lisse(entre(t, tScene + 0.2, tScene + 0.8)) }],
    });
    /* le point Horeb reste allumé pendant que la carte s'en va */
    if (t > tHoreb) { c.save(); c.globalAlpha *= lisse(entre(t, tHoreb - 0.2, tHoreb + 0.2)); c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 12; c.beginPath(); c.arc(H.e[0], H.e[1], 6, 0, 7); c.fill(); c.restore(); }
  } });

  /* ── le paysage de l'Horeb : un monde de 1920 × 880 ── */
  const HZ = 540;                                    /* l'horizon */
  const echelle = y => (y - HZ) / 220;               /* taille à la profondeur y (1 à y = 760) */
  const MONTAGNE = (function () {
    const g = C.graine(4512);
    /* le massif de granit de l'Horeb : des dômes et des aiguilles aux faces raides,
       une crête dentelée (tracée en segments vifs, comme la roche) */
    const base = [[-40, 548], [80, 530], [150, 512], [205, 520], [260, 492], [320, 470], [365, 480], [410, 446], [455, 432], [490, 440], [530, 400], [575, 384], [600, 392], [640, 352], [680, 336], [700, 346], [735, 300], [770, 286], [795, 296], [830, 250], [858, 238], [880, 252], [912, 210], [946, 196], [965, 206], [995, 168], [1030, 150], [1050, 160], [1080, 130], [1110, 118], [1132, 130], [1158, 104], [1186, 98], [1210, 116], [1240, 140], [1262, 134], [1290, 160], [1322, 156], [1350, 188], [1384, 204], [1410, 198], [1446, 240], [1484, 258], [1512, 252], [1550, 292], [1600, 318], [1640, 314], [1690, 356], [1745, 380], [1790, 410], [1850, 448], [1910, 486], [1960, 510]];
    const crete = base.map(([x, y]) => [x + (g() - 0.5) * 6, y + (g() - 0.5) * 6]);
    /* les couloirs et les arêtes qui descendent des sommets */
    const ravines = [];
    for (const i of [7, 13, 19, 23, 27, 31, 35, 39, 43, 47]) {
      const [sx, sy] = crete[i]; const pts = [[sx, sy + 4]]; let x = sx, y = sy + 4; const dir = i % 2 ? 1 : -1;
      for (let k = 0; k < 7; k++) { x += dir * (4 + g() * 14) + (g() - 0.5) * 8; y += 18 + g() * 22; if (y > HZ - 14) break; pts.push([x, y]); }
      ravines.push(pts);
    }
    /* des blocs éboulés au pied */
    const pied = [[-40, 548], [300, 544], [700, 541], [1100, 542], [1500, 545], [1960, 548]];
    const cailloux = [];
    for (let i = 0; i < 40; i++) { const y = HZ + 24 + Math.pow(g(), 1.3) * 320, x = g() * 1920, sc = echelle(y), w = (4 + g() * 10) * sc; cailloux.push(bezier([[x - w, y], [x - w, y - w * 0.6], [x - w * 0.2, y - w * 0.8], [x + w * 0.3, y - w * 0.6], [x + w * 0.8, y - w * 0.5], [x + w, y - w * 0.2], [x + w, y]], 6)); }
    const herbes = [];
    for (let i = 0; i < 16; i++) { const y = HZ + 40 + g() * 300, x = g() * 1920, sc = echelle(y); for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.35 + (g() - 0.5) * 0.2, L = (10 + g() * 8) * sc; herbes.push([[x, y], [x + Math.cos(a) * L * 0.5 + 1, y + Math.sin(a) * L * 0.5], [x + Math.cos(a) * L, y + Math.sin(a) * L]]); } }
    return { crete, ravines, pied, cailloux, herbes };
  })();

  /* ── le troupeau : moutons à queue grasse et chèvres noires aux longues oreilles, de profil ──
     Repère : pieds en (x, y), h = hauteur au garrot (environ 0,7 m), regard vers +x.
     o.broute (0 → 1) : la tête descend jusqu'à l'herbe. */
  /* une courbe qui passe par les points donnés (Catmull-Rom) */
  function lisseP(pts, n = 8, ferme = false) {
    const P = ferme ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]], out = [];
    for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
    out.push(ferme ? pts[0] : pts[pts.length - 1]); return out;
  }
  const melange = (A, Bp, u) => A.map((p, i) => [mix(p[0], Bp[i][0], u), mix(p[1], Bp[i][1], u)]);
  function remplir(c, pts, a) { c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.restore(); }
  /* une patte articulée, de profil : avant (épaule, genou, boulet, sabot) ou arrière (cuisse,
     jarret qui plie vers l'arrière, boulet, sabot). x0 : départ sous le corps ; haut : sa hauteur
     (négative) ; ep : demi-largeur. Pleine, elle cache ce qui est derrière elle. */
  function patte(c, P, type, x0, haut, ep, prog, op) {
    const J = type === 'av'
      ? [[x0, haut], [x0 + 0.01, haut * 0.62], [x0 + 0.014, haut * 0.42], [x0 + 0.004, haut * 0.13], [x0 + 0.016, -0.045]]
      : [[x0, haut], [x0 - 0.035, haut * 0.72], [x0 - 0.06, haut * 0.47], [x0 - 0.035, haut * 0.13], [x0 - 0.018, -0.045]];
    /* le sabot fait environ 4 % de la hauteur au garrot */
    const hs = 0.045;
    const L = [ep * 1.6, ep * 1.1, ep * 1.25, ep * 0.8, ep * 0.95];
    const g = [], d = [];
    for (let i = 0; i < J.length; i++) {
      const p = J[i], q = J[Math.min(i + 1, J.length - 1)], r = J[Math.max(i - 1, 0)];
      const dx = q[0] - r[0], dy = q[1] - r[1], n = Math.hypot(dx, dy) || 1;
      const nx = -dy / n, ny = dx / n;
      g.push([p[0] + L[i] * nx, p[1] + L[i] * ny]); d.push([p[0] - L[i] * nx, p[1] - L[i] * ny]);
    }
    const gl = lisseP(g, 5), dl = lisseP(d, 5);
    remplir(c, P(gl.concat(dl.slice().reverse())), op.alpha == null ? 1 : op.alpha);
    trace(c, P(gl), prog, op); trace(c, P(dl), prog, op);
    /* le boulet, un petit renflement ; le sabot fendu, en trapèze tourné vers l'avant */
    const f = J[J.length - 1], s = 1;
    const sab = [[f[0] - ep * 0.85, -hs], [f[0] + ep * 0.85, -hs], [f[0] + ep * 1.7 * s, 0], [f[0] - ep * 1.0, 0]];
    remplir(c, P(sab), op.alpha == null ? 1 : op.alpha);
    trace(c, P(sab.concat([sab[0]])), prog, op);
    trace(c, P([[f[0] + ep * 0.35, -hs * 0.85], [f[0] + ep * 0.6, 0]]), prog, { ...op, epaisseur: op.epaisseur * 0.6, lueur: 0 });
  }
  const MOUTON = (function () {
    const g = C.graine(21), cx = 0, cy = -0.75, rx = 0.62, ry = 0.25, n = 18, pts = [];
    for (let i = 0; i <= n; i++) { const an = Math.PI * 2 * i / n; pts.push([cx + Math.cos(an) * rx * (1 + (g() - 0.5) * 0.05), cy + Math.sin(an) * ry]); }
    const toison = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[i + 1], mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy, L = Math.hypot(mx, my), b = 0.035 + g() * 0.025;
      toison.push(...bezier([p, [p[0] + mx / L * b, p[1] + my / L * b], [q[0] + mx / L * b, q[1] + my / L * b], q], 6).slice(i ? 1 : 0));
    }
    /* la tête, levée puis broutant : mêmes points, deux poses */
    const leve = [[0.5, -0.9], [0.6, -0.97], [0.7, -0.98], [0.8, -0.93], [0.9, -0.86], [0.95, -0.8], [0.93, -0.75], [0.86, -0.73], [0.76, -0.76], [0.66, -0.74], [0.56, -0.66]];
    /* broutant : la même tête, tournée vers le sol autour de l'attache du cou, le cou allongé */
    const baisse = q => { const px = 0.5, py = -0.8, an = 1.25, dx = q[0] - px, dy = q[1] - py, w = clamp(Math.hypot(dx, dy) / 0.35); return [px + dx * Math.cos(an) - dy * Math.sin(an) + 0.05 * w, py + dx * Math.sin(an) + dy * Math.cos(an) + 0.42 * w]; };
    const broute = leve.map(baisse);
    const oreilleL = [[0.66, -0.95], [0.6, -0.9], [0.55, -0.86]], oreilleB = oreilleL.map(baisse);
    const oeilL = [0.79, -0.9], oeilB = baisse(oeilL);
    return { toison, leve, broute, oreilleL, oreilleB, oeilL, oeilB };
  })();
  function mouton(c, x, y, h, prog, o = {}) {
    const sens = o.sens || 1, a = o.alpha == null ? 1 : o.alpha;
    const P = pts => pts.map(([u, v]) => [x + sens * u * h, y + v * h]);
    const op = { alpha: a, lueur: 3, epaisseur: Math.max(1, h / 80) };
    const br = o.broute || 0;
    /* pattes de l'autre côté, d'abord, plus pâles ; la toison les cache en haut */
    const pp = clamp(prog * 2 - 1);
    /* le mouton est bas sur pattes : la toison descend jusqu'au tiers de sa hauteur */
    const Q2 = pts => P(pts.map(([u, v]) => [u, v + 0.15]));
    patte(c, P, 'av', 0.22, -0.4, 0.024, pp, { ...op, alpha: a * 0.5 }); patte(c, P, 'ar', -0.26, -0.42, 0.026, pp, { ...op, alpha: a * 0.5 });
    /* la tête et le cou */
    /* la tête, abaissée avec le corps ; en broutant, le museau touche l'herbe sans passer sous le sol */
    const tete = lisseP(melange(MOUTON.leve, MOUTON.broute, br), 6).map(([u, v]) => [u, Math.min(-0.17, v)]);
    remplir(c, Q2(tete), a); trace(c, Q2(tete), clamp(prog * 2 - 0.6), op);
    trace(c, Q2(lisseP(melange(MOUTON.oreilleL, MOUTON.oreilleB, br), 4)), clamp(prog * 2 - 1), op);
    { const e = Q2([[mix(MOUTON.oeilL[0], MOUTON.oeilB[0], br), mix(MOUTON.oeilL[1], MOUTON.oeilB[1], br)]])[0]; c.save(); c.globalAlpha *= a * clamp(prog * 2 - 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(e[0], e[1], Math.max(1, h * 0.02), 0, 7); c.fill(); c.restore(); }
    /* la toison, pleine */
    remplir(c, Q2(MOUTON.toison), a); trace(c, Q2(MOUTON.toison), prog, op);
    /* la queue grasse, pendante */
    trace(c, Q2(lisseP([[-0.56, -0.68], [-0.66, -0.62], [-0.68, -0.52], [-0.6, -0.48]], 5)), clamp(prog * 2 - 1), op);
    /* pattes du côté proche, qui sortent de sous la toison */
    patte(c, P, 'av', 0.36, -0.37, 0.026, pp, op); patte(c, P, 'ar', -0.38, -0.39, 0.028, pp, op);
  }
  const CHEVRE = (function () {
    /* le corps d'une chèvre : anguleux, le dos droit, la croupe qui tombe, la hanche marquée,
       le ventre relevé vers l'aine, le poitrail haut */
    const corps = lisseP([[0.36, -1.0], [0.0, -0.97], [-0.38, -0.99], [-0.55, -0.93], [-0.6, -0.9], [-0.63, -0.8], [-0.58, -0.66], [-0.47, -0.6], [-0.26, -0.61], [0.05, -0.56], [0.25, -0.55], [0.38, -0.6], [0.48, -0.72], [0.5, -0.85]], 7);
    /* le cou et la tête, levée : le chanfrein droit, le museau fin */
    const leve = [[0.36, -1.0], [0.48, -1.14], [0.58, -1.28], [0.66, -1.33], [0.76, -1.26], [0.86, -1.17], [0.88, -1.12], [0.83, -1.1], [0.72, -1.15], [0.62, -1.08], [0.56, -0.96], [0.5, -0.85]];
    const baisse = q => { const px = 0.44, py = -0.92, an = 1.55, dx = q[0] - px, dy = q[1] - py; if (Math.hypot(dx, dy) < 0.12) return q; const w = clamp((Math.hypot(dx, dy) - 0.12) / 0.3); return [px + dx * Math.cos(an) - dy * Math.sin(an) + 0.12 * w, py + dx * Math.sin(an) + dy * Math.cos(an) + 0.5 * w]; };
    const broute = leve.map(baisse);
    /* la barbiche sous le menton */
    const barbeL = [[0.83, -1.1], [0.83, -1.04], [0.81, -0.98], [0.79, -0.95]];
    /* les cornes : longues, en cimeterre, qui partent du front et se recourbent vers l'arrière (deux bords) */
    const corneL = [[0.66, -1.33], [0.64, -1.46], [0.55, -1.56], [0.42, -1.56], [0.36, -1.52]];
    const corne2L = [[0.69, -1.32], [0.68, -1.44], [0.6, -1.52], [0.48, -1.54], [0.36, -1.52]];
    /* l'oreille, longue et tombante, comme celle des chèvres noires du Levant */
    const oreilleL = [[0.66, -1.27], [0.6, -1.2], [0.57, -1.1], [0.6, -1.04], [0.63, -1.1], [0.66, -1.22]];
    const oeilL = [0.73, -1.26];
    return { corps, leve, broute, barbeL, barbeB: barbeL.map(baisse), corneL, corneB: corneL.map(baisse), corne2L, corne2B: corne2L.map(baisse), oreilleL, oreilleB: oreilleL.map(baisse), oeilL, oeilB: baisse(oeilL) };
  })();
  function chevre(c, x, y, h, prog, o = {}) {
    const sens = o.sens || 1, a = o.alpha == null ? 1 : o.alpha;
    const P = pts => pts.map(([u, v]) => [x + sens * u * h, y + v * h]);
    const op = { alpha: a, lueur: 3, epaisseur: Math.max(1, h / 80) };
    const br = o.broute || 0, pp = clamp(prog * 2 - 1);
    /* pattes de l'autre côté : fines, le genou et le jarret marqués */
    patte(c, P, 'av', 0.26, -0.58, 0.02, pp, { ...op, alpha: a * 0.5 }); patte(c, P, 'ar', -0.32, -0.64, 0.022, pp, { ...op, alpha: a * 0.5 });
    const tete = lisseP(melange(CHEVRE.leve, CHEVRE.broute, br), 6);
    remplir(c, P(tete), a); remplir(c, P(CHEVRE.corps), a);
    trace(c, P(CHEVRE.corps), prog, op); trace(c, P(tete), clamp(prog * 2 - 0.6), op);
    /* les cornes, pleines, recourbées en arrière */
    const c1 = lisseP(melange(CHEVRE.corneL, CHEVRE.corneB, br), 6), c2 = lisseP(melange(CHEVRE.corne2L, CHEVRE.corne2B, br), 6);
    trace(c, P(c1), clamp(prog * 2 - 1), { ...op, epaisseur: op.epaisseur * 1.2 }); trace(c, P(c2), clamp(prog * 2 - 1), op);
    for (const [A, Bp] of [[CHEVRE.barbeL, CHEVRE.barbeB], [CHEVRE.oreilleL, CHEVRE.oreilleB]]) trace(c, P(lisseP(melange(A, Bp, br), 5)), clamp(prog * 2 - 1), op);
    { const e = P([[mix(CHEVRE.oeilL[0], CHEVRE.oeilB[0], br), mix(CHEVRE.oeilL[1], CHEVRE.oeilB[1], br)]])[0]; c.save(); c.globalAlpha *= a * clamp(prog * 2 - 1); c.fillStyle = '#fff'; c.beginPath(); c.arc(e[0], e[1], Math.max(1, h * 0.018), 0, 7); c.fill(); c.restore(); }
    /* la queue courte, dressée en l'air */
    trace(c, P(lisseP([[-0.58, -0.93], [-0.64, -1.0], [-0.66, -1.08], [-0.63, -1.12]], 4)), pp, { ...op, epaisseur: op.epaisseur * 1.3 });
    patte(c, P, 'av', 0.38, -0.58, 0.022, pp, op); patte(c, P, 'ar', -0.44, -0.64, 0.024, pp, op);
  }
  /* le troupeau : [x, y (pied), mouton ?, sens, broute, graine] ; les chèvres gardent la tête levée, cornes en arrière */
  const TROUPEAU = [[330, 690, 1, 1, 1, 3], [470, 800, 1, 1, 0, 8], [160, 745, 0, 1, 0, 0], [800, 655, 1, -1, 1, 11], [250, 635, 1, 1, 0, 4], [920, 720, 0, -1, 0, 0]];

  /* le paysage entier, à l'instant t */
  /* les instants du paysage */
  const tDelivrer = Q('délivrer Israël', 274), fin7 = FD('je connais ses souffrances', 262);
  const tTourne = tDelivrer + 0.35, tRetour = tAlors + 0.2;      /* Moïse se tourne vers l'Égypte, puis revient */
  let SOL_GARDE = null;
  function paysage(c, t) {
    /* la crête se trace depuis le sommet, là où était le point Horeb, vers les deux côtés */
    const pm = sortie(entre(t, tPlongeFin, tPlongeFin + 1.4));
    const S = sommet(), iS = MONTAGNE.crete.indexOf(S);
    if (!MONTAGNE.gauche) { MONTAGNE.gauche = MONTAGNE.crete.slice(0, iS + 1).reverse(); MONTAGNE.droite = MONTAGNE.crete.slice(iS); }
    trace(c, MONTAGNE.gauche, pm, { epaisseur: 2, alpha: 0.75, lueur: 6 });
    trace(c, MONTAGNE.droite, pm, { epaisseur: 2, alpha: 0.75, lueur: 6 });
    { const a0 = 1 - lisse(entre(t, tPlongeFin + 0.2, tPlongeFin + 1.2)); if (a0 > 0) { c.save(); c.globalAlpha *= a0; c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 12; c.beginPath(); c.arc(S[0], S[1], 6, 0, 7); c.fill(); c.restore(); } }
    const pr2 = clamp(pm * 1.5 - 0.5);
    /* ravines, pied, cailloux et herbes : des centaines de petits tracés qui ne bougent plus une
       fois posés ; achevés, ils se dessinent une seule fois sur une toile gardée, puis se reposent
       tels quels à chaque image (la scène restait sinon à quelques images par seconde) */
    const sol = cc => {
      for (const r of MONTAGNE.ravines) trace(cc, r, pr2, { epaisseur: 1, alpha: 0.35, lueur: 0 });
      trace(cc, MONTAGNE.pied, pr2, { epaisseur: 1, alpha: 0.35, lueur: 0 });
      for (const p of MONTAGNE.cailloux) trace(cc, p, pr2, { epaisseur: 1, alpha: 0.4, lueur: 0 });
      for (const p of MONTAGNE.herbes) trace(cc, p, pr2, { epaisseur: 0.9, alpha: 0.35, lueur: 0 });
    };
    if (pr2 < 1) sol(c);
    else {
      if (!SOL_GARDE) { SOL_GARDE = document.createElement('canvas'); SOL_GARDE.width = 3840; SOL_GARDE.height = 2160; const g = SOL_GARDE.getContext('2d'); g.scale(2, 2); sol(g); }
      c.drawImage(SOL_GARDE, 0, 0, 1920, 1080);
    }
    etiq(c, 'L’HOREB, LA MONTAGNE DE DIEU', S[0], 50, fenetre(t, tPlongeFin + 0.5, tAvant, 0.6, 0.8), { couleur: COUL.creme });

    /* le buisson, sur la pente, plus loin que Moïse */
    const bx = 1250, by = 700, bh = 360 * echelle(by) / 0.73 * 0.82;
    const bp = sortie(entre(t, tBuisson - 0.25, tBuisson + 0.5));
    const feu = lisse(entre(t, tBrule - 0.05, tBrule + 0.7));
    const appel = fenetre(t, tAppelle, tAvant + 0.4, 0.4, 0.8);
    if (bp > 0) C.buisson(c, bx, by, bh, t, { prog: bp, feu, sol: false });
    /* « Dieu l'appelle du milieu du buisson » : des ondes de lumière partent du feu vers Moïse */
    if (appel > 0) for (let k = 0; k < 4; k++) {
      const u = ((t - tAppelle) * 0.7 + k * 0.25) % 1; if (u < 0) continue;
      const cx0 = bx, cy0 = by - bh * 0.35, r = mix(70, 520, u);
      c.save(); c.globalAlpha *= appel * Math.sin(u * Math.PI) * 0.7; c.strokeStyle = COUL.creme; c.lineWidth = 2; c.shadowColor = COUL.creme; c.shadowBlur = 10;
      c.beginPath(); c.arc(cx0, cy0, r, Math.PI - 0.32, Math.PI + 0.22); c.stroke(); c.restore();
    }

    /* Moïse : sa place, sa marche */
    const my = 760;
    const mx = kf(t, [[tMoise, 590], [tVoit + 0.3, 660]]);
    /* vers l'Égypte : un chemin qui part vers l'ouest et se perd vers l'horizon, derrière le troupeau ;
       son nom est posé dans le ciel, au-dessus de la crête */
    const ch = fenetre(t, tTourne + 0.2, tRetour, 0.5, 0.6);
    if (ch > 0) {
      const pts = bezier([[mx - 40, my + 8], [mx - 260, my - 10], [380, 600], [20, 566]], 40);
      trace(c, pts, sortie(entre(t, tTourne + 0.2, tTourne + 1.4)), { epaisseur: 1.8, alpha: ch * 0.8, pointille: [6, 9], lueur: 0 });
      etiq(c, '← VERS L’ÉGYPTE', 230, 410, ch * lisse(entre(t, tTourne + 0.6, tTourne + 1.2)), { couleur: 'rgba(255,255,255,0.85)', taille: 28 });
    }
    /* le troupeau, du plus loin au plus proche */
    const ord = TROUPEAU.slice().sort((p, q) => p[1] - q[1]);
    ord.forEach(([x, y, estMouton, sens, broute, gr], i) => {
      const sc = echelle(y), h = (estMouton ? 124 : 126) * sc, pr = sortie(entre(t, tTroupeau - 0.2 + i * 0.12, tTroupeau + 0.9 + i * 0.12));
      if (pr <= 0) return;
      /* le mouton qui broute baisse la tête vers l'herbe, sans que le museau passe sous le sol */
      const br = broute ? 0.55 + 0.1 * Math.sin(t * 0.8 + i) : 0;
      c.save(); c.globalAlpha *= 0.9;
      if (estMouton) mouton(c, x, y, h, pr, { sens, broute: br, graine: gr }); else chevre(c, x, y, h, pr, { sens, broute: br });
      c.restore();
    });

    /* Moïse marche, s'arrête quand il voit le buisson, se tourne vers l'Égypte, revient vers le buisson.
       Il se retourne en pivotant sur lui-même : un seul dessin, dont l'échelle horizontale passe
       de 1 à −1 autour de l'axe du corps (jamais deux corps à la fois). */
    const marche = t < tVoit + 0.3 ? (t - tMoise) * 1.6 : null;
    const pas = t < tVoit + 0.3 ? 0.7 * (1 - lisse(entre(t, tVoit - 0.2, tVoit + 0.3))) : 0;
    const tete = -0.06 * lisse(entre(t, tVoit, tVoit + 0.5)) * (1 - lisse(entre(t, tAvant, tAvant + 1)));
    const tourne = lisse(entre(t, tTourne, tTourne + 0.35)) * (1 - lisse(entre(t, tRetour, tRetour + 0.35)));
    const pm2 = sortie(entre(t, tPlongeFin + 0.2, tPlongeFin + 1.2));
    if (pm2 > 0) {
      const sx = 1 - 2 * tourne;
      c.save(); c.translate(mx, 0); c.scale(Math.abs(sx) < 0.02 ? 0.02 * Math.sign(sx || 1) : sx, 1); c.translate(-mx, 0);
      M.berger(c, mx, my, 330, pm2, { sens: 1, marche, pas, tete });
      c.restore();
    }
  }

  /* le cadrage du paysage selon le récit : [décalage x, échelle, éclat] */
  const CADRE = [
    [tPlongeFin, [0, 1, 1]], [tAvant + 0.3, [0, 1, 1]], [tAvant + 1.9, [-470, 0.9, 0.5]],
    [fin7 + 1.6, [-470, 0.9, 0.5]], [fin7 + 2.6, [0, 1, 1]],
    [tLivre - 0.1, [0, 1, 1]], [tLivre + 1.6, [-560, 0.78, 0.38]],
  ];
  /* le paysage se dessine à pleine opacité, puis un voile noir l'atténue : le fond est noir pur,
     si bien que voiler revient à baisser sa lumière, et ce qui est devant (Moïse, le troupeau)
     cache toujours ce qui est derrière. (Une toile à part coûtait plusieurs dixièmes de seconde
     par image.) */
  F.scene({ id: 'n-horeb', t0: tPlongeFin - 0.05, t1: tReponse - 0.1, fonduEntree: 0.05, fonduFin: 1.0, dessine(c, s) {
    const [dx, sc, al] = kf(s.t, CADRE);
    c.save(); c.translate(960 + dx, 440); c.scale(sc, sc); c.translate(-960, -440);
    paysage(c, s.t);
    c.restore();
    c.save(); c.globalAlpha = 1;
    /* quand le paysage glisse à gauche, son bord droit se fond dans le noir */
    const fond = clamp(-dx / 470);
    if (fond > 0) { const g = c.createLinearGradient(1500, 0, 1930, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${fond})`); c.fillStyle = g; c.fillRect(1500, -200, 430, 1300); c.fillStyle = `rgba(0,0,0,${fond})`; c.fillRect(1928, -200, 1200, 1300); }
    if (al < 1) { c.fillStyle = `rgba(0,0,0,${1 - al})`; c.fillRect(-100, -100, 2200, F.ZONE + 100); }
    c.restore();
  } });

  /* ═══════════════ C · EXODE 3:7 ═══════════════ */
  const CIT7 = { texte: '«\u00a0J’ai vu, oui, j’ai vu la misère de mon peuple en Égypte, et j’ai entendu le cri que lui arrachent ses oppresseurs\u00a0; oui, je connais ses souffrances.\u00a0»', debut: 'J’ai vu oui j’ai vu', apres: 262, ref: 'Exode 3:7', x: 1330, y: 400, largeur: 900, taille: 40,
    _lignes: ['«\u00a0J’ai vu, oui, j’ai vu la misère', 'de mon peuple en Égypte, et j’ai entendu', 'le cri que lui arrachent ses oppresseurs\u00a0;', 'oui, je connais ses souffrances.\u00a0»'] };
    F.scene({ id: 'n-ex37', t0: Q('il se montre proche', 259) - 0.2, t1: fin7 + 1.55, fondu: 0.55, dessine(c, s) { CIT7.alpha = 1; F.citation(c, s.t, CIT7); } });

  /* ═══════════════ D · « Je serai avec toi » (la même forme revient en G) ═══════════════ */
  function serai(c, t, x, y, apres, alpha) {
    const o = serai['_' + apres] || (serai['_' + apres] = { texte: '«\u00a0Je serai avec toi.\u00a0»', debut: 'Je serai avec toi', apres, ref: 'Exode 3:12', x, y, largeur: 700, taille: 46 });
    o.x = x; o.y = y; o.alpha = alpha; F.citation(c, t, o);
  }
  F.scene({ id: 'n-ex312', t0: tPromet + 0.2, t1: tLivre + 0.6, fondu: 0.6, dessine(c, s) { serai(c, s.t, 430, 230, 276, 1); } });

  /* ═══════════════ E · EXODE 3:13-15, en trois volets ═══════════════ */
  const V13 = { texte: '«\u00a0Voici\u00a0: je vais aller vers les fils d’Israël et je leur dirai\u00a0: “Le Dieu de vos pères m’a envoyé vers vous.” S’ils me demandent\u00a0: “Quel est son nom\u00a0?”, que leur répondrai-je\u00a0?\u00a0»', debut: 'Voici je vais aller', apres: 284, ref: 'Exode 3:13', x: 1210, y: 400, largeur: 1080, taille: 40,
    _lignes: ['«\u00a0Voici\u00a0: je vais aller vers les fils d’Israël', 'et je leur dirai\u00a0: “Le Dieu de vos pères', 'm’a envoyé vers vous.” S’ils me demandent\u00a0:', '“Quel est son nom\u00a0?”, que leur répondrai-je\u00a0?\u00a0»'] };
  const V14 = { texte: 'Dieu dit à Moïse\u00a0: «\u00a0Je suis celui qui suis.\u00a0» Puis il ajouta\u00a0: «\u00a0Voici ce que tu diras aux fils d’Israël\u00a0: “Je Suis” m’a envoyé vers vous.\u00a0»', debut: 'Dieu dit à Moïse', apres: 296, ref: 'Exode 3:14', x: 1210, y: 400, largeur: 1080, taille: 40,
    _lignes: ['Dieu dit à Moïse\u00a0: «\u00a0Je suis celui qui suis.\u00a0»', 'Puis il ajouta\u00a0: «\u00a0Voici ce que tu diras', 'aux fils d’Israël\u00a0: “Je Suis” m’a envoyé vers vous.\u00a0»'] };
  const V15 = { texte: 'Dieu dit encore à Moïse\u00a0: «\u00a0Tu parleras ainsi aux fils d’Israël\u00a0: “Le Seigneur, le Dieu de vos pères, le Dieu d’Abraham, le Dieu d’Isaac et le Dieu de Jacob, m’a envoyé vers vous.” C’est là mon nom pour toujours, c’est par lui qu’on fera mémoire de moi d’âge en âge.\u00a0»', debut: 'Dieu dit encore à Moïse', apres: 305, ref: 'Exode 3:15', x: 1210, y: 410, largeur: 1080, taille: 39,
    _lignes: ['Dieu dit encore à Moïse\u00a0: «\u00a0Tu parleras ainsi aux fils d’Israël\u00a0:', '“Le Seigneur, le Dieu de vos pères, le Dieu d’Abraham,', 'le Dieu d’Isaac et le Dieu de Jacob, m’a envoyé vers vous.”', 'C’est là mon nom pour toujours,', 'c’est par lui qu’on fera mémoire de moi d’âge en âge.\u00a0»'] };
  const t13 = Q('Voici je vais aller', 284), f13 = FD('que leur répondrai-je', 284), t14 = Q('Dieu dit à Moïse', 296), f14 = FD('m’a envoyé vers vous', 302), t15 = Q('Dieu dit encore', 305), f15 = FD('d’âge en âge', 318);
  F.scene({ id: 'n-ex313', t0: t13 - 0.5, t1: t14 - 0.05, fonduEntree: 0.5, fonduFin: 0.4, dessine(c, s) { F.citation(c, s.t, V13); } });
  F.scene({ id: 'n-ex314', t0: t14 + 0.35, t1: t15 - 0.15, fonduEntree: 0.35, fonduFin: 0.45, dessine(c, s) {
    F.citation(c, s.t, V14);
    /* « Je suis celui qui suis » en crème quand la voix le dit : la formule qu'on retrouvera */
    const tf = Q('Je suis celui qui suis', 297);
    cremeDans(c, V14, 0, 4, 8, accent(s.t, tf, 3.0));
  } });
  F.scene({ id: 'n-ex315', t0: t15 - 0.05, t1: Math.min(f15 + 1.6, tReponse + 0.6), fonduEntree: 0.45, fonduFin: 0.7, dessine(c, s) { F.citation(c, s.t, V15); } });

  /* ═══════════════ F · LES TROIS PAROLES, LE NOM (324 → 365,9) ═══════════════ */
  const tTrois = Q('trois paroles', 322), tFormule = Q('Une formule mystérieuse'), tF1 = Q('Je suis celui qui suis', 327), tDevient = Q('Puis cette formule devient'), tF2 = Q('Je Suis', 331.5);
  const tEnfin = Q('Enfin le nom propre'), tRelie = Q('relié aussitôt'), tPeres = Q('Dieu des pères', 335), tHebreu = Q('En hébreu'), tConsonnes = Q('quatre consonnes', 339);
  const tTranscrit = Q('qu’on transcrit'), tLettres = ['Y', 'H', 'W', 'H'].map((l, i) => F.MOTS[F.cherche('transcrit', 341) + 1 + i].t);
  const tTetra = Q('On l’appelle le tétragramme'), tGrec = Q('du grec', 345), tVerbe = Q('Il semble venir du verbe'), tEtre = Q('être', 349);
  const tJeSuis3 = Q('Je suis', 353), tParleDieu = Q('quand Dieu parle de lui'), tParlePeuple = Q('quand son peuple parle'), tIlEst = Q('Il est', 357);
  const tFrequent = Q('C’est le nom le plus fréquent'), t6800 = Q('près de six mille'), f6800 = FD('huit cents fois', 363);
  const tEglise = Q('L’Église lit ce Nom');

  /* LA CASE « FORMULE » : Literata italique 44 px, blanc ; étiquette mono 16 crème dessous.
     (La main 3 reprend la phrase à l'identique.) */
  const PAROLES = [
    { txt: '«\u00a0Je suis celui qui suis\u00a0»', etq: 'UNE FORMULE', t: () => tF1, te: () => tFormule + 0.2, x: 420 },
    { txt: '«\u00a0Je Suis\u00a0»', etq: 'UN NOM', t: () => tF2, te: () => Q('devient un nom', 330), x: 960 },
    { txt: '«\u00a0Le Seigneur\u00a0»', etq: 'LE NOM PROPRE', t: () => tEnfin + 0.4, te: () => tEnfin + 0.4, x: 1500 },
  ];
  F.scene({ id: 'n-paroles', t0: tReponse + 1.25, t1: tEglise - 0.5, fonduEntree: 0.6, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* les cases montent en bandeau quand le Nom s'écrit en grand */
    const haut = doux(entre(t, tHebreu - 0.1, tHebreu + 1.2));
    const y = mix(380, 104, haut), k = mix(1, 0.72, haut);
    texte(c, 'TROIS PAROLES', 960, mix(220, 0, haut), { police: 'mono', taille: 24, espace: 6, couleur: 'rgba(255,255,255,0.6)', alpha: lisse(entre(t, tReponse + 1.0, tReponse + 1.6)) * (1 - haut) });
    PAROLES.forEach((p, i) => {
      const t0 = p.t(), a = lisse(entre(t, t0 - 0.15, t0 + 0.5));
      /* « trois paroles » : trois places numérotées attendent chacune la sienne */
      const an = lisse(entre(t, tTrois + i * 0.25, tTrois + i * 0.25 + 0.5)) * (1 - a), ae = lisse(entre(t, p.te(), p.te() + 0.5));
      if (an > 0) texte(c, String(i + 1), p.x, y + 4, { police: 'inter', poids: 300, taille: 56, couleur: ATT, alpha: an * (1 - clamp(a * 4)) });
      if (a <= 0) { if (ae > 0) etiq(c, p.etq, p.x, y + 48, ae, { taille: 24 }); return; }
      /* le nom propre (« Le Seigneur ») s'efface quand on montre ce qu'il traduit : יהוה */
      const a3 = i === 2 ? 1 - lisse(entre(t, tHebreu + 0.2, tHebreu + 1.0)) : 1;
      const cr = accent(t, t0, i === 0 ? 2.6 : 2.0);
      c.save(); c.translate(p.x, y); c.scale(k, k);
      texte(c, p.txt, 0, 0, { police: 'literata', italique: true, taille: 44, alpha: a * a3, couleur: versCreme(cr), lueur: 6 });
      texte(c, p.etq, 0, 50, { police: 'mono', taille: 24 / k, espace: 4, couleur: COUL.creme, alpha: Math.max(a, ae) });
      if (i === 2) {
        /* le Dieu des pères : trois noms reliés au nom propre */
        const r = sortie(entre(t, tRelie, tPeres + 0.6)) * (1 - haut);
        ['Abraham', 'Isaac', 'Jacob'].forEach((n, j) => {
          const xx = (j - 1) * 150, yy = 150;
          trace(c, [[0, 70], [xx, yy - 34]], clamp(r * 1.6 - j * 0.25), { epaisseur: 1.2, alpha: 0.6, lueur: 0 });
          texte(c, n, xx, yy, { police: 'inter', taille: 28, alpha: lisse(clamp(r * 1.6 - j * 0.25 - 0.3) / 0.7), couleur: 'rgba(255,255,255,0.8)' });
        });
        texte(c, 'le Dieu des pères', 0, 202, { police: 'inter', taille: 28, alpha: lisse(entre(t, tPeres, tPeres + 0.5)) * (1 - haut), couleur: PALE });
      }
      c.restore();
    });
    /* des filets entre les cases */
    for (const xx of [690, 1230]) trace(c, [[xx, y - 40 * k], [xx, y + 60 * k]], lisse(entre(t, tDevient, tDevient + 0.6)), { epaisseur: 1, alpha: 0.25, lueur: 0 });
    /* du bandeau, le nom propre descend vers le Nom écrit en hébreu */
    const lien = fenetre(t, tHebreu + 0.6, tTranscrit, 0.6, 0.8);
    if (lien > 0) fleche(c, [1500, 150], [1150, 300], sortie(entre(t, tHebreu + 0.6, tHebreu + 1.5)), { alpha: 0.7 * lien, couleur: COUL.creme });
  } });

  /* ── le Nom (C.tetragramme) : il s'écrit à « En hébreu », puis demeure, monte, se voile, revient ──
     Places : F (960, 440, 210) ; G et H (960, 250, 160). Fin de partie : (960, 270, 170). */
  const tCesse = Q('Israël a cessé'), tPrononcer = Q('prononcer ce Nom'), tChemin = Q('Ce choix a ouvert'), tMotMeme = Q('ils emploient le mot même'), tJesusAvait = Q('Jésus l’avait laissé');
  F.scene({ id: 'n-tetra', t0: tHebreu - 0.1, t1: tJesusAvait - 0.1, fonduEntree: 0.3, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    const [x, y, ta] = kf(t, [[tEglise + 0.1, [960, 440, 210]], [tEglise + 1.3, [960, 250, 160]]]);
    /* on cesse de le prononcer : il reste écrit, voilé */
    const voile = lisse(entre(t, tCesse + 0.6, tPrononcer + 1.0)) * (1 - 0.5 * lisse(entre(t, tMotMeme, tMotMeme + 0.8)));
    const al = 1 - 0.55 * voile;
    /* « le mot même qui rendait le Nom » : le Nom s'allume en crème */
    const cr = fenetre(t, tMotMeme + 0.6, tJesusAvait - 0.2, 0.5, 0.6);
    /* Y, H, W, H : chaque lettre sous la sienne, allumée quand la voix l'épelle ; toutes quatre s'effacent ensemble */
    const tr = 1 - lisse(entre(t, tEglise - 0.5, tEglise + 0.1));
    C.tetragramme(c, x, y, ta, sortie(entre(t, tConsonnes - 0.4, tConsonnes + 1.0)), {
      alpha: al, couleur: cr > 0.5 ? COUL.creme : COUL.blanc, lueur: 18,
      translit: tr > 0 ? tLettres.reduce((acc, tl) => acc + lisse((t - tl + 0.05) / 0.3) / 4, 0) : 0, translitAlpha: tr,
    });
    /* par respect pour sa sainteté, on cesse de le prononcer : il reste écrit, voilé */
    etiq(c, 'PAR RESPECT POUR SA SAINTETÉ', x, y + 92, fenetre(t, tRespect + 1.2, tCesse + 0.2, 0.5, 0.5), { taille: 24 });
    etiq(c, 'ON CESSE DE LE PRONONCER', x, y + 92, fenetre(t, tCesse + 0.4, tOnLisait - 0.6, 0.5, 0.5), { taille: 24, couleur: 'rgba(255,255,255,0.75)' });
    /* le sens de lecture */
    /* le sens de lecture reste tant que les quatre lettres latines sont là */
    const sensA = lisse(entre(t, tTranscrit, tTranscrit + 0.5)) * tr;
    etiq(c, '← SE LIT DE DROITE À GAUCHE : Y, H, W, H', x, y + ta * 0.62 + 44, sensA * 0.85, { couleur: 'rgba(255,255,255,0.75)', taille: 24 });
  } });

  F.scene({ id: 'n-mots-nom', t0: tTetra - 0.2, t1: tEglise - 0.2, fonduEntree: 0.4, fonduFin: 0.7, dessine(c, s) {
    const t = s.t;
    /* le tétragramme, du grec « fait de quatre lettres » */
    const aT = fenetre(t, tTetra, tVerbe + 0.6, 0.4, 0.6);
    if (aT > 0) {
      texte(c, 'le tétragramme', 960, 690, { police: 'inter', taille: 40, couleur: COUL.creme, alpha: aT });
      ligneMixte(c, 960, 742, [
        { t: 'grec ', police: 'inter', taille: 30, couleur: PALE }, { t: 'τετραγράμματον', police: 'literata', taille: 32 }, { t: ' · ', police: 'inter', taille: 30, couleur: PALE },
        { t: 'tetragrammaton', police: 'literata', italique: true, taille: 32 }, { t: ' · «\u00a0fait de quatre lettres\u00a0»', police: 'inter', taille: 30 },
      ], aT * lisse(entre(t, tGrec, tGrec + 0.5)));
    }
    /* le verbe « être », puis les deux formes : Je suis / Il est */
    const aV = lisse(entre(t, tEtre - 0.3, tEtre + 0.4)) * (1 - lisse(entre(t, tIlEst + 2.0, tIlEst + 2.8)));
    if (aV > 0) {
      ligneMixte(c, 960, 690, [{ t: 'היה', police: 'hebreu', taille: 44 }, { t: '   hayah', police: 'literata', italique: true, taille: 30 }, { t: '  «\u00a0être\u00a0»', police: 'inter', taille: 30, couleur: versCreme(accent(t, tEtre, 1.6)) }], aV);
      const a1 = lisse(entre(t, tParleDieu, tParleDieu + 0.5)), a2 = lisse(entre(t, tParlePeuple, tParlePeuple + 0.5));
      fleche(c, [860, 712], [520, 770], sortie(entre(t, tParleDieu, tJeSuis3)), { alpha: aV * 0.7 });
      fleche(c, [1060, 712], [1400, 770], sortie(entre(t, tParlePeuple, tIlEst)), { alpha: aV * 0.7 });
      texte(c, 'Dieu parle de lui', 440, 846, { police: 'inter', taille: 30, couleur: PALE, alpha: aV * a1 });
      texte(c, '«\u00a0Je suis\u00a0»', 440, 806, { police: 'literata', italique: true, taille: 42, couleur: versCreme(accent(t, tJeSuis3, 1.8)), alpha: aV * lisse(entre(t, tJeSuis3 - 0.1, tJeSuis3 + 0.4)) });
      texte(c, 'son peuple parle de lui', 1480, 846, { police: 'inter', taille: 30, couleur: PALE, alpha: aV * a2 });
      texte(c, '«\u00a0Il est\u00a0»', 1480, 806, { police: 'literata', italique: true, taille: 42, couleur: versCreme(accent(t, tIlEst, 1.8)), alpha: aV * lisse(entre(t, tIlEst - 0.1, tIlEst + 0.4)) });
    }
  } });

  /* près de 6 800 fois : 6 800 points, un par occurrence, qui se posent derrière le Nom */
  const POINTS = (function () { const g = C.graine(6800), P = []; for (let j = 0; j < 68; j++) for (let i = 0; i < 100; i++) P.push([170 + i * 15.8 + (g() - 0.5) * 3, 220 + j * 6.9 + (g() - 0.5) * 2, g()]); return P; })();
  F.scene({ id: 'n-6800', t0: tFrequent - 0.1, t1: tEglise + 0.5, fonduEntree: 0.5, fonduFin: 0.7, dessine(c, s) {
    const t = s.t;
    const pr = doux(entre(t, tFrequent + 0.4, f6800));
    const n = Math.floor(POINTS.length * pr);
    c.save(); c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const p = POINTS[i]; c.globalAlpha = s.a * (0.22 + 0.18 * p[2]); c.fillRect(p[0], p[1], 2.2, 2.2); }
    c.restore();
    const a = lisse(entre(t, t6800 - 0.1, t6800 + 0.5));
    ligneMixte(c, 960, 800, [{ t: 'près de  ', police: 'inter', taille: 36, couleur: PALE }, { t: '6\u202f800 fois', police: 'inter', poids: 600, taille: 80, couleur: COUL.creme, lueur: 10 }], a);
    etiq(c, 'LE NOM LE PLUS FRÉQUENT DE L’ANCIEN TESTAMENT', 960, 852, lisse(entre(t, tIlEst + 2.9, tIlEst + 3.4)), { couleur: 'rgba(255,255,255,0.65)', taille: 24 });
  } });

  /* ═══════════════ G · LES DEUX LECTURES : L'ÊTRE, LA PRÉSENCE (365,9 → 386) ═══════════════ */
  const tDeux = Q('de deux manières', 366), tLetre = Q('Il dit l’être'), tParLui = Q('il est par lui-même', 370), tReste = Q('quand tout le reste reçoit'), tRecoit = Q('reçoit d’exister', 372);
  const tPresence = Q('Et il dit sa présence'), tPromis = Q('Dieu a promis à Moïse'), tSerai2 = Q('Je serai avec toi', 379), tSeul = Q('Seul celui qui est'), tToujours = Q('pour toujours', 384), fToujours = FD('pour toujours', 384);
  const tRespect = Q('Par respect pour');
  /* « tout le reste » : de petites choses seulement pensées (pointillé), qui reçoivent d'exister (pleines) */
  const CHOSES = (function () { const g = C.graine(373), L = []; for (let i = 0; i < 11; i++) L.push([300 + i * 44 + (g() - 0.5) * 14, 650 + (g() - 0.5) * 34, 7 + g() * 9]); return L; })();
  F.scene({ id: 'n-lectures', t0: tDeux - 0.2, t1: tRespect + 0.6, fonduEntree: 0.6, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, NX = 960, NY = 250;
    const b = sortie(entre(t, tDeux, tDeux + 0.9));
    trace(c, bezier([[NX - 70, NY + 40], [NX - 200, NY + 100], [610, 350], [545, 382]], 20), b, { epaisseur: 1.5, alpha: 0.6, lueur: 4 });
    trace(c, bezier([[NX + 70, NY + 40], [NX + 200, NY + 100], [1310, 350], [1375, 382]], 20), b, { epaisseur: 1.5, alpha: 0.6, lueur: 4 });
    /* l'être */
    texte(c, 'son être', 520, 470, { police: 'inter', poids: 500, taille: 56, lueur: 8, alpha: lisse(entre(t, tLetre, tLetre + 0.5)), couleur: versCreme(accent(t, tLetre, 1.6)) });
    texte(c, 'il est par lui-même', 520, 530, { police: 'inter', taille: 34, couleur: COUL.creme, alpha: lisse(entre(t, tParLui, tParLui + 0.5)) });
    const aR = lisse(entre(t, tReste, tReste + 0.5));
    CHOSES.forEach(([x, y, r], i) => {
      const plein = lisse(entre(t, tRecoit - 0.1 + i * 0.05, tRecoit + 0.5 + i * 0.05));
      if (aR <= 0) return;
      /* un fil part de « par lui-même » : chacune reçoit d'exister */
      trace(c, [[520, 548], [x, y - r - 4]], plein, { epaisseur: 0.8, alpha: aR * 0.45 * plein, couleur: COUL.creme, lueur: 0 });
      c.save(); c.globalAlpha *= aR; c.strokeStyle = '#fff'; c.lineWidth = 1.3;
      if (plein < 1) { c.setLineDash([3, 4]); c.globalAlpha *= 0.45 * (1 - plein); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha /= Math.max(0.01, 0.45 * (1 - plein)); }
      if (plein > 0) { c.globalAlpha *= plein; c.shadowColor = '#fff'; c.shadowBlur = 8; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha *= 0.25; c.fillStyle = '#fff'; c.fill(); }
      c.restore();
    });
    texte(c, 'tout le reste reçoit d’exister', 520, 726, { police: 'inter', taille: 30, couleur: PALE, alpha: aR });
    /* la présence */
    texte(c, 'sa présence', 1400, 470, { police: 'inter', poids: 500, taille: 56, lueur: 8, alpha: lisse(entre(t, tPresence, tPresence + 0.5)), couleur: versCreme(accent(t, tPresence, 1.6)) });
    if (t > tPromis - 0.4) serai(c, t, 1400, 590, 379, lisse(entre(t, tPromis - 0.4, tPromis + 0.2)));
    /* seul celui qui est par lui-même peut promettre d'être là pour toujours : l'arc qui relie les deux */
    const arc = sortie(entre(t, tSeul, tToujours));
    trace(c, bezier([[690, 530], [800, 640], [1080, 660], [1200, 590]], 36), arc, { epaisseur: 2, alpha: 0.85, couleur: COUL.creme, lueur: 10 });
    texte(c, 'pour toujours', 950, 690, { police: 'inter', taille: 34, couleur: COUL.creme, lueur: 6, alpha: lisse(entre(t, tToujours, fToujours + 0.2)) });
  } });

  /* ═══════════════ H · ADONAÏ → KYRIOS → DOMINUS → LE SEIGNEUR (386,3 → 407,9) ═══════════════ */
  const tOnLisait = Q('On lisait à sa place'), tAdonai = Q('Adonaï'), tMonSeigneur = Q('mon Seigneur', 394);
  const tGrecque = Q('La Bible grecque'), tKyrios = Q('Kyrios'), tLatine = Q('la Bible latine'), tDominus = Q('Dominus'), tNosBibles = Q('et nos Bibles'), tLeSeigneur = Q('le Seigneur', 402.5);
  const tLiturgie = Q('La liturgie de l’Église');
  const tApotres = Q('Le jour où les apôtres'), tJesusSeigneur = Q('Jésus est Seigneur', 413), fJesusSeigneur = FD('Jésus est Seigneur', 413);
  const MAILLONS = [
    { x: 330, mot: 'אדני', pol: 'hebreu', taille: 74, tr: 'Adonaï', fr: '«\u00a0mon Seigneur\u00a0»', langue: 'HÉBREU · ON LIT', t: () => tAdonai, tl: () => tOnLisait + 0.3, tfr: () => tMonSeigneur },
    { x: 760, mot: 'Κύριος', pol: 'literata', taille: 64, tr: 'Kyrios', fr: '', langue: 'LA BIBLE GRECQUE', t: () => tKyrios, tl: () => tGrecque },
    { x: 1170, mot: 'Dominus', pol: 'literata', taille: 64, tr: '', fr: '', langue: 'LA BIBLE LATINE', t: () => tDominus, tl: () => tLatine, italique: true },
    { x: 1590, mot: 'le Seigneur', pol: 'literata', taille: 60, tr: '', fr: '', langue: 'NOS BIBLES', t: () => tLeSeigneur, tl: () => tNosBibles },
  ];
  F.scene({ id: 'n-chaine', t0: tRespect + 0.2, t1: tJesusAvait - 0.1, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, Y = 560;
    /* du Nom voilé au mot qu'on lit à sa place */
    const l0 = sortie(entre(t, tOnLisait, tAdonai));
    trace(c, bezier([[790, 280], [640, 310], [420, 360], [350, 438]], 24), l0, { epaisseur: 1.4, alpha: 0.55, pointille: [5, 7], lueur: 0 });
    /* « Jésus est Seigneur » : seul Kyrios reste en avant */
    const recul = lisse(entre(t, tChemin, tChemin + 0.8));
    MAILLONS.forEach((m, i) => {
      const a = lisse(entre(t, m.t() - 0.15, m.t() + 0.45)), al = lisse(entre(t, m.tl(), m.tl() + 0.5));
      const estK = i === 1, aa = estK ? 1 : 1 - 0.55 * recul;
      let cr = accent(t, m.t(), 1.8);
      if (i === 3) cr = Math.max(cr, fenetre(t, tLiturgie, tChemin, 0.4, 0.6));
      if (estK) cr = Math.max(cr, lisse(entre(t, tChemin + 0.4, tChemin + 1.2)));
      etiq(c, m.langue, m.x, Y - 92, al * aa, { taille: 24 });
      texte(c, m.mot, m.x, Y, { police: m.pol, taille: m.taille, italique: m.italique, lueur: 8, alpha: a * aa, couleur: versCreme(cr) });
      if (m.tr) texte(c, m.tr, m.x, Y + 50, { police: 'literata', italique: true, taille: 30, alpha: a * aa * 0.85 });
      if (m.fr) texte(c, m.fr, m.x, Y + 94, { police: 'inter', taille: 30, alpha: lisse(entre(t, m.tfr(), m.tfr() + 0.4)) * aa, couleur: PALE });
      if (i > 0) { const p = MAILLONS[i - 1], lp = F.largeur(c, p.mot, { police: p.pol, taille: p.taille, italique: p.italique }) / 2, lm = F.largeur(c, m.mot, { police: m.pol, taille: m.taille, italique: m.italique }) / 2; fleche(c, [p.x + lp + 24, Y - 18], [m.x - lm - 24, Y - 18], sortie(entre(t, m.tl(), m.t())), { alpha: 0.6 * (1 - 0.5 * recul) }); }
    });
    etiq(c, 'ET LA LITURGIE DE L’ÉGLISE', 1590, Y + 60, lisse(entre(t, tLiturgie + 0.3, tLiturgie + 0.9)) * (1 - 0.55 * recul), { taille: 24 });
    /* Kyrios conduit à « Jésus est Seigneur » (1 Corinthiens 12:3) */
    const k = sortie(entre(t, tApotres, tJesusSeigneur));
    trace(c, [[760, Y + 66], [760, Y + 150]], k, { epaisseur: 2, couleur: COUL.creme, alpha: 0.9, lueur: 8 });
    if (t > tJesusSeigneur - 0.6) { CIT_JS.alpha = lisse(entre(t, tJesusSeigneur - 0.6, tJesusSeigneur)); F.citation(c, t, CIT_JS); }
  } });
  const CIT_JS = { texte: '«\u00a0Jésus est Seigneur\u00a0»', debut: 'Jésus est Seigneur', apres: 413, ref: '1 Corinthiens 12:3', x: 760, y: 790, largeur: 700, taille: 44 };

  /* ═══════════════ I · JEAN 8:58 ═══════════════ */
  const tJean = Q('Amen amen je vous', 421), fJean = FD('Je suis', 425), tJeSuisJn = Q('Je suis', 425), tPh = Q('C’est pourquoi Dieu l’a', 429);
  const CIT_JN = { texte: '«\u00a0Amen, amen, je vous le dis\u00a0: avant qu’Abraham fût, Je suis.\u00a0»', debut: 'Amen amen je vous', apres: 421, ref: 'Jean 8:58', x: 960, y: 400, largeur: 1640, taille: 48,
    _lignes: ['«\u00a0Amen, amen, je vous le dis\u00a0: avant qu’Abraham fût, Je suis.\u00a0»'] };
  F.scene({ id: 'n-jean', t0: tJesusAvait + 0.45, t1: tPh - 1.25, fonduEntree: 0.5, fonduFin: 0.55, dessine(c, s) {
    const t = s.t;
    F.citation(c, t, CIT_JN);
    /* « Je suis » passe en crème quand la voix le dit, et répond au nom donné à Moïse */
    cremeDans(c, CIT_JN, 0, 9, 10, lisse(entre(t, tJeSuisJn, tJeSuisJn + 0.3)));
    const a = lisse(entre(t, tJeSuisJn + 0.1, tJeSuisJn + 0.6));
    trace(c, [[960, 520], [960, 590]], sortie(entre(t, tJeSuisJn, tJeSuisJn + 0.6)), { epaisseur: 1.6, couleur: COUL.creme, alpha: 0.8, lueur: 6 });
    texte(c, '«\u00a0Je Suis\u00a0»', 960, 650, { police: 'literata', italique: true, taille: 44, alpha: a, couleur: COUL.creme, lueur: 8 });
    etiq(c, 'LE NOM DONNÉ À MOÏSE · EXODE 3:14', 960, 698, a, { taille: 24 });
  } });

  /* ═══════════════ PHILIPPIENS 2:9-11 ═══════════════ */
  const fPh = FD('à la gloire de Dieu le Père', 444), tLeNom = Q('Le Nom que le Dieu unique');
  const CIT_PH = { texte: '«\u00a0C’est pourquoi Dieu l’a souverainement élevé et lui a donné le Nom qui est au-dessus de tout nom, afin qu’au nom de Jésus tout genou fléchisse, au ciel, sur la terre et sous la terre, et que toute langue proclame\u00a0: “Jésus Christ est Seigneur”, à la gloire de Dieu le Père.\u00a0»', debut: 'C’est pourquoi Dieu l’a', apres: 429, ref: 'Philippiens 2:9-11', x: 960, y: 420, largeur: 1360, taille: 42,
    _lignes: ['«\u00a0C’est pourquoi Dieu l’a souverainement élevé', 'et lui a donné le Nom qui est au-dessus de tout nom,', 'afin qu’au nom de Jésus tout genou fléchisse,', 'au ciel, sur la terre et sous la terre,', 'et que toute langue proclame\u00a0: “Jésus Christ est Seigneur”,', 'à la gloire de Dieu le Père.\u00a0»'] };
  F.scene({ id: 'n-phil', t0: tPh - 0.75, t1: fPh + 1.5, fonduEntree: 0.45, fonduFin: 0.8, dessine(c, s) { F.citation(c, s.t, CIT_PH); } });

  /* ═══════════════ LA FIN : le Nom reconnu au Fils (447 → 456) ═══════════════
     Le Nom : (960, 270), taille 170. « Jésus est Seigneur » : Inter 600, 72 px, crème, (960, 560).
     « Dieu avec le Père » : Inter 36, blanc, (960, 630). Étiquette au-dessus du trait : « LE NOM QUE LE DIEU UNIQUE NE PARTAGE AVEC PERSONNE », mono 16 crème, y 362. La main 4 les rallume pareils. */
  const tPartage = Q('ne partage avec personne'), tNT = Q('le Nouveau Testament le reconnaît'), tFils = Q('au Fils', 452), tJS2 = Q('Jésus est Seigneur', 453), tAvecPere = Q('Dieu avec le Père', 454);
  F.scene({ id: 'n-fin', t0: fPh + 2.3, t1: 455.9, fonduEntree: 0.5, fonduFin: 0.4, dessine(c, s) {
    const t = s.t;
    C.tetragramme(c, 960, 270, 170, sortie(entre(t, fPh + 2.3, fPh + 3.1)), { lueur: 18 });
    etiq(c, 'LE NOM QUE LE DIEU UNIQUE NE PARTAGE AVEC PERSONNE', 960, 362, lisse(entre(t, fPh + 2.7, fPh + 3.3)), { taille: 24 });
    /* le Nom descend jusqu'au Fils */
    trace(c, [[960, 392], [960, 480]], sortie(entre(t, tNT, tFils + 0.3)), { epaisseur: 2, couleur: COUL.creme, alpha: 0.9, lueur: 10 });
    texte(c, 'Jésus est Seigneur', 960, 560, { police: 'inter', poids: 600, taille: 72, couleur: COUL.creme, lueur: 12, prog: sortie(entre(t, tJS2 - 0.1, tJS2 + 0.7)) });
    texte(c, 'Dieu avec le Père', 960, 630, { police: 'inter', taille: 36, alpha: lisse(entre(t, tAvecPere - 0.4, tAvecPere + 0.05)) });
  } });
})();
