/* ════════════════════════════════════════════════════════════════════
   JÉSUS PRIE (main 3) · de 484,32 à 740,3 s
   ════════════════════════════════════════════════════════════════════
   1. Nazareth : l'enfant prie auprès de sa mère et dans la prière de son
      peuple ; puis le Fils, face à la source, dit « Père ».
   2. Le chemin (501 → 609) : un seul paysage que la caméra parcourt, des
      nuits de prière jusqu'à la croix (le diagramme du thème : « de ses
      nuits de prière jusqu'à la croix ») : Capharnaüm la nuit (Marc 1:35),
      le Jourdain, la montagne des Douze, la Transfiguration, puis
      Jérusalem : la salle haute, Gethsémani sur le mont des Oliviers, le
      Golgotha hors des murs. À la fin, la route entière.
   3. L'enseignement : la chambre et la porte fermée (Matthieu 6:6), puis
      trois paraboles en triptyque, qui reste entier.
   4. Marie : l'Annonciation, le « oui », la Visitation et le Magnificat.
   5. L'Église naissante : le Cénacle, la Pentecôte, Actes 2:42, et le pain
      rompu qui devient le calice (dernière image, au centre).
   Publie window.JESUS = { gethsemani, peur, rocher, olivier, crucifie }.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, doux, sortie, fenetre, entre, texte, trace, bezier, lueur, COUL, CREME_RGB } = F;
  const T0 = 484.3;
  const Q = (p, a = T0) => F.quand(p, a), FD = (p, a = T0) => F.finDe(p, a);
  const ATT = 'rgba(255,255,255,0.42)';
  const rnd0 = C.graine;

  /* ── LES POSES PROPRES À CETTE PARTIE (variantes faites ici) ── */
  const G = C.POSES.genoux;
  const P = {
    /* Gethsémani, la peur : à genoux, le buste ployé en avant, la tête basse, les mains jointes posées sur le rocher */
    peur: { t: 0.7, tete: 0.55, bp: [0.55, 1.45, 1.75], ba: [0.5, 1.4, 1.7], jp: G.jp, ja: G.ja },
    /* Gethsémani, l'abandon : à genoux, le buste redressé, la tête relevée, les mains ouvertes tendues vers le Père */
    gethsemani: { t: 0.06, tete: -0.22, bp: [1.05, 2.05, 2.3], ba: [0.95, 1.95, 2.2], jp: G.jp, ja: G.ja },
    /* accoudé à table, comme on mangeait le repas de fête : couché sur le flanc gauche, le buste relevé sur le coude */
    accoude: { t: 1.05, tete: -0.85, bp: [-0.35, 0.9, 1.1], ba: [0.1, 1.5, 1.57], jp: [-1.45, -0.15, 3.1], ja: [-1.52, -0.08, 3.1] },
    /* l'homme qui frappe à la porte, le bras levé */
    frappe: { t: 0.04, tete: 0.0, bp: [1.95, 1.75, 1.55], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* le pharisien, debout, tête haute */
    fier: { t: -0.05, tete: -0.22, bp: [0.05, 0.1, 0.1], ba: [-0.05, 0.0, 0.0], jp: [0.04, 0, 0], ja: [-0.04, -0.02, 0] },
    /* Marie au « oui » : debout, la tête inclinée, les mains croisées sur la poitrine */
    fiat: { t: 0.05, tete: 0.45, bp: [-0.1, 2.5, 3.3], ba: [-0.05, 2.4, 3.2], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* assis par terre, les jambes devant soi : l'ami qui se relève */
    assisSol: { t: 0.15, tete: 0.15, bp: [0.35, 0.9, 1.1], ba: [0.3, 0.85, 1.05], jp: [1.5, -0.08, 0.2], ja: [1.45, -0.05, 0.2] },
    /* l'apôtre qui enseigne : une main tendue vers ceux qui écoutent, l'autre tient le rouleau */
    enseigne: { t: 0.03, tete: -0.05, bp: [1.15, 1.45, 1.5], ba: [0.55, 1.9, 2.0], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* tendre quelque chose (le pain) */
    tend: { t: 0.06, tete: 0.15, bp: [0.95, 1.6, 1.62], ba: [0.85, 1.55, 1.58], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
  };
  const JESUS = o => ({ habit: 'robe', tetiere: 'longs', barbe: true, jesus: true, ...o });
  const MARIE = o => ({ habit: 'robe', tetiere: 'voile', lueur: 3, ...o });
  const HOMME = o => ({ habit: 'robe', tetiere: 'voile', barbe: true, lueur: 3, ...o });

  /* ── PETITS OUTILS DE DESSIN ── */
  function forme(c, pts, o = {}) {
    if (!pts.length) return;
    /* le fond noir d'une forme reste plein même quand son trait est pâli : une forme pleine cache ce qui est derrière elle */
    const a = o.alpha == null ? 1 : o.alpha, fondNoir = !o.remplir || o.remplir === '#000';
    c.save();
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]); if (o.ouvert !== true) c.closePath();
    if (o.remplir !== false) { c.save(); if (!fondNoir) c.globalAlpha *= a; c.fillStyle = o.remplir || '#000'; c.fill(); c.restore(); }
    c.globalAlpha *= a;
    if (o.trait !== false) { c.strokeStyle = o.couleur || COUL.blanc; c.lineWidth = o.ep || 2; c.lineJoin = 'round'; c.lineCap = 'round'; if (o.lueur) { c.shadowColor = o.couleur || COUL.blanc; c.shadowBlur = o.lueur; } c.stroke(); }
    c.restore();
  }
  function ligne(c, pts, o = {}) { trace(c, pts, o.prog == null ? 1 : o.prog, { epaisseur: o.ep || 1.5, alpha: o.alpha == null ? 1 : o.alpha, couleur: o.couleur || COUL.blanc, lueur: o.lueur || 0, pointille: o.pointille }); }
  /* les points d'une pose (main, tête, cœur…), mesurés sur une toile minuscule, sans rien dessiner à l'écran */
  let MES = null;
  const points = (x, y, h, pose, o = {}) => { if (!MES) MES = document.createElement('canvas').getContext('2d'); return C.personne(MES, x, y, h, pose, { ...o, alpha: 1, jesus: false }); };
  /* une silhouette toute blanche : la forme dessinée sur une toile à part, puis remplie de blanc (la robe éclatante) */
  let BLANC = null;
  function enBlanc(c, a, dessine) {
    const cv = c.canvas; if (!BLANC) BLANC = document.createElement('canvas');
    if (BLANC.width !== cv.width || BLANC.height !== cv.height) { BLANC.width = cv.width; BLANC.height = cv.height; }
    const g = BLANC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, BLANC.width, BLANC.height);
    g.setTransform(c.getTransform()); dessine(g);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, BLANC.width, BLANC.height);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.drawImage(BLANC, 0, 0); c.restore();
  }
  /* une personne couchée sur une pente : le corps suit le sol */
  function surPente(c, x, h, pose, o, solF) {
    const xa = x - h * 0.45, xb = x + h * 0.45, ya = solF(xa), yb = solF(xb), ang = Math.atan2(yb - ya, xb - xa);
    c.save(); c.translate(x, (ya + yb) / 2 + 2); c.rotate(ang); const r = C.personne(c, 0, 0, h, pose, o); c.restore(); return r;
  }
  /* une citation : l'objet garde les calculs du moteur, on n'y change que l'opacité */
  function cite(c, t, o, a) { o.alpha = a; F.citation(c, t, o); }
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 32) => { const p = []; for (let k = 0; k <= n; k++) { const q = mix(a0, a1, k / n); p.push([cx + Math.cos(q) * rx, cy + Math.sin(q) * ry]); } return p; };

  /* les étoiles d'une nuit : petits points fixes, qui scintillent à peine */
  function etoiles(c, x0, y0, w, h, n, graine, t, a = 1, taille = 1) {
    const r = rnd0(graine); c.save(); c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = (0.8 + r() * 1.8) * taille, ph = r() * 6; c.globalAlpha = a * (0.35 + 0.5 * r()) * (0.8 + 0.2 * Math.sin(t * 1.3 + ph)); c.fillRect(x - s / 2, y - s / 2, s, s); }
    c.restore();
  }
  /* la lune pleine de la Pâque */
  function lune(c, x, y, r, a = 1) {
    lueur(c, x, y, r * 3.6, '255,255,255', 0.13 * a); lueur(c, x, y, r * 1.6, '255,255,255', 0.12 * a);
    c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.42)'; c.fill();
    c.fillStyle = 'rgba(0,0,0,0.07)'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.2, r * 0.3, 0, 7); c.fill(); c.beginPath(); c.arc(x + r * 0.28, y + r * 0.18, r * 0.2, 0, 7); c.fill(); c.restore();
  }
  /* une maison de Galilée : murs de pierre, toit plat bordé d'un muret, une porte basse, une petite fenêtre */
  function maison(c, x, y, w, h, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, ep = o.ep || 2;
    forme(c, [[x, y], [x, y - h], [x - 6 * ep, y - h], [x - 6 * ep, y - h - 8 * ep], [x + w + 6 * ep, y - h - 8 * ep], [x + w + 6 * ep, y - h], [x + w, y - h], [x + w, y]], { alpha: a, ep });
    if (o.porte !== false) { const pw = Math.min(w * 0.22, h * 0.32), px = x + (o.portex == null ? w * 0.3 : o.portex * w); forme(c, [[px, y], [px, y - h * 0.5], ...ell(px + pw / 2, y - h * 0.5, pw / 2, pw * 0.4, Math.PI, Math.PI * 2, 10), [px + pw, y]], { alpha: a, ep: ep * 0.8, remplir: o.lumiere ? `rgba(${CREME_RGB},${0.35 * o.lumiere})` : '#000' }); }
    if (o.fenetre !== false) forme(c, [[x + w * 0.68, y - h * 0.62], [x + w * 0.8, y - h * 0.62], [x + w * 0.8, y - h * 0.48], [x + w * 0.68, y - h * 0.48]], { alpha: a, ep: ep * 0.7, remplir: o.lumiere ? `rgba(${CREME_RGB},${0.45 * o.lumiere})` : '#000' });
    for (let k = 1; k < 4; k++) ligne(c, [[x + ep, y - h * k / 4], [x + w - ep, y - h * k / 4]], { ep: ep * 0.5, alpha: a * 0.25 });
  }
  /* un rocher */
  function rocher(c, x, y, w, h, o = {}) {
    y = Math.max(y, o.solG == null ? y : o.solG);
    const p = [[x - w / 2, y], [x - w * 0.46, y - h * 0.45], [x - w * 0.33, y - h * 0.8], [x - w * 0.12, y - h], [x + w * 0.08, y - h * 0.93], [x + w * 0.22, y - h * 0.97], [x + w * 0.4, y - h * 0.62], [x + w * 0.47, y - h * 0.3], [x + w / 2, y]];
    forme(c, p, { ep: o.ep || 2, alpha: o.alpha });
    ligne(c, [[x - w * 0.18, y - h * 0.75], [x - w * 0.05, y - h * 0.45], [x + w * 0.1, y - h * 0.4]], { ep: (o.ep || 2) * 0.5, alpha: 0.35 * (o.alpha == null ? 1 : o.alpha) });
  }
  /* un olivier : un tronc court, noueux, qui se tord et se partage en grosses branches ;
     une couronne large et basse, faite de touffes de petites feuilles argentées */
  function olivier(c, x, y, h, graine, o = {}) {
    const r = rnd0(graine), a = o.alpha == null ? 1 : o.alpha, ep = o.ep || 2;
    /* le tronc et les branches maîtresses, que la couronne recouvre */
    const tw = h * 0.085;
    const tronc = [[x - tw * 1.6, y], [x - tw * 1.0, y - h * 0.1], [x - tw * 1.25, y - h * 0.22], [x - tw * 0.8, y - h * 0.34], [x - tw * 2.6, y - h * 0.5], [x - tw * 2.1, y - h * 0.54], [x - tw * 0.3, y - h * 0.42], [x + tw * 0.2, y - h * 0.6], [x + tw * 0.75, y - h * 0.58], [x + tw * 0.55, y - h * 0.42], [x + tw * 2.4, y - h * 0.52], [x + tw * 2.5, y - h * 0.47], [x + tw * 0.95, y - h * 0.3], [x + tw * 1.2, y - h * 0.14], [x + tw * 1.8, y]];
    forme(c, tronc, { ep, alpha: a });
    ligne(c, [[x - tw * 0.4, y - h * 0.03], [x - tw * 0.15, y - h * 0.18], [x - tw * 0.35, y - h * 0.3]], { ep: ep * 0.55, alpha: a * 0.45 });
    ligne(c, [[x + tw * 0.7, y - h * 0.05], [x + tw * 0.45, y - h * 0.2]], { ep: ep * 0.55, alpha: a * 0.45 });
    const cx = x + (r() - 0.5) * h * 0.1, cy = y - h * 0.68, rx = h * 0.5, ry = h * 0.3, ph = r() * 6;
    const couronne = []; for (let k = 0; k <= 72; k++) { const q = k / 72 * Math.PI * 2; const f = 1 + 0.09 * Math.sin(q * 7 + ph) + 0.06 * Math.sin(q * 13 + ph * 2) + 0.05 * Math.sin(q * 3 + ph); couronne.push([cx + Math.cos(q) * rx * f, cy + Math.sin(q) * ry * f * (Math.sin(q) > 0 ? 0.75 : 1)]); }
    forme(c, couronne, { ep, alpha: a * 0.85 });
    /* l'intérieur : des touffes, et le scintillement des feuilles */
    for (let i = 0; i < 6; i++) { const q = r() * 6.28, d = r() * 0.55; const tx = cx + Math.cos(q) * rx * d, ty = cy + Math.sin(q) * ry * d * 0.8; ligne(c, ell(tx, ty, rx * 0.26, ry * 0.22, Math.PI * 1.05, Math.PI * 1.95, 10), { ep: ep * 0.6, alpha: a * 0.35 }); }
    /* les feuilles : de petits traits, tous en un seul tracé */
    c.save(); c.strokeStyle = '#fff'; c.lineWidth = ep * 0.7; c.lineCap = 'round'; c.globalAlpha *= a * 0.45; c.beginPath();
    for (let k = 0; k < 60; k++) { const q = r() * 6.28, d = Math.sqrt(r()) * 0.88, px = cx + Math.cos(q) * rx * d, py = cy + Math.sin(q) * ry * d, b = r() * 3, l = h * 0.014; c.moveTo(px - Math.cos(b) * l, py - Math.sin(b) * l); c.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); }
    c.stroke(); c.restore();
  }
  /* une lampe à huile de terre cuite, la flamme au bec */
  function lampe(c, x, y, s, t, allume = 1, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha;
    if (allume > 0) { lueur(c, x + s * 0.9, y - s * 0.55, s * 7, CREME_RGB, 0.22 * allume * a); }
    forme(c, [...ell(x, y - s * 0.25, s * 0.55, s * 0.28, Math.PI * 0.95, Math.PI * 2.05, 14), [x + s * 0.95, y - s * 0.35], [x + s * 1.0, y - s * 0.22], [x + s * 0.45, y - s * 0.02], ...ell(x, y - s * 0.12, s * 0.55, s * 0.12, 0.2, Math.PI * 0.95, 8)], { ep: Math.max(1, s / 12), alpha: a });
    if (allume > 0) { const fl = 1 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23), fx = x + s * 0.95, fy = y - s * 0.38;
      forme(c, bezier([[fx - s * 0.1, fy], [fx - s * 0.16, fy - s * 0.25 * fl], [fx, fy - s * 0.45 * fl], [fx + s * 0.02, fy - s * 0.62 * fl], [fx + s * 0.1, fy - s * 0.38 * fl], [fx + s * 0.14, fy - s * 0.15], [fx + s * 0.08, fy]], 6), { remplir: COUL.creme, couleur: COUL.creme, ep: 1, lueur: 10, alpha: a * allume }); }
  }
  /* des pains ronds, plats, comme on les cuisait */
  function pain(c, x, y, r, o = {}) {
    forme(c, ell(x, y, r, r * 0.42), { ep: o.ep || 2, alpha: o.alpha, couleur: o.couleur });
    ligne(c, ell(x, y - r * 0.08, r * 0.62, r * 0.2, Math.PI * 1.1, Math.PI * 1.9, 10), { ep: (o.ep || 2) * 0.6, alpha: 0.5 * (o.alpha == null ? 1 : o.alpha), couleur: o.couleur });
  }
  /* une colombe qui descend, les ailes relevées : l'Esprit « comme une colombe » (Luc 3:22) */
  function colombe(c, x, y, s, t, a = 1) {
    const b = Math.sin(t * 5) * 0.12;
    c.save(); c.translate(x, y); c.globalAlpha *= a;
    const aile = sg => bezier([[0, -s * 0.05], [sg * s * 0.35, -s * (0.35 + b)], [sg * s * 0.8, -s * (0.55 + b)], [sg * s * 1.15, -s * (0.45 + b)], [sg * s * 0.85, -s * (0.32 + b)], [sg * s * 0.55, -s * 0.12], [sg * s * 0.12, s * 0.08]], 10);
    const corps = bezier([[0, -s * 0.35], [s * 0.13, -s * 0.33], [s * 0.15, -s * 0.12], [s * 0.12, s * 0.15], [s * 0.1, s * 0.35], [s * 0.2, s * 0.5], [s * 0.2, s * 0.62], [0, s * 0.56], [-s * 0.2, s * 0.62], [-s * 0.2, s * 0.5], [-s * 0.1, s * 0.35], [-s * 0.12, s * 0.15], [-s * 0.15, -s * 0.12], [-s * 0.13, -s * 0.33], [0, -s * 0.35]], 8);
    for (const sg of [-1, 1]) { forme(c, aile(sg), { ep: Math.max(1.2, s / 22), lueur: 8 }); for (let k = 1; k <= 3; k++) ligne(c, [[sg * s * (0.25 + k * 0.22), -s * (0.22 + b * 0.5 + k * 0.08)], [sg * s * (0.3 + k * 0.24), -s * (0.38 + b + k * 0.03)]], { ep: Math.max(0.8, s / 50), alpha: 0.5 }); }
    forme(c, corps, { ep: Math.max(1.2, s / 22), lueur: 8 });
    c.restore();
  }
  /* un nuage : un cumulus, des volutes arrondies sur une base presque plate */
  function nuage(c, x, y, w, graine, a = 1) {
    const r = rnd0(graine), bosses = [];
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, br = w * (0.06 + 0.07 * Math.sin(u * Math.PI) + (i % 2 ? 0.05 : 0) * r() + 0.02 * r()); bosses.push([x - w / 2 + u * w + (r() - 0.5) * w * 0.04, br, y - br * (0.15 + 0.5 * Math.sin(u * Math.PI))]); }
    const haut = []; for (let k = 0; k <= 80; k++) { const xx = x - w / 2 + k / 80 * w; let yy = y; for (const [bx, br, by] of bosses) { const d = xx - bx; if (Math.abs(d) < br) yy = Math.min(yy, by - Math.sqrt(br * br - d * d)); } haut.push([xx, yy]); }
    forme(c, haut.concat([[x + w / 2, y + w * 0.02], [x - w / 2, y + w * 0.02]]), { ep: 2, alpha: a * 0.75 });
  }
  /* le rouleau des Psaumes : celui de la main 2 s'il est publié, sinon le mien, dans le même esprit */
  function rouleau(c, x, y, l, prog, o = {}) {
    if (window.ECOLE && window.ECOLE.rouleau) return window.ECOLE.rouleau(c, x, y, l, prog, o);
    const a = o.alpha == null ? 1 : o.alpha, h = l * 0.3, w = l * 0.5 * prog;
    for (const sg of [-1, 1]) { const cx = x + sg * (w + l * 0.03); forme(c, [[cx - l * 0.03, y - h * 0.62], [cx + l * 0.03, y - h * 0.62], [cx + l * 0.03, y + h * 0.62], [cx - l * 0.03, y + h * 0.62]], { ep: 2, alpha: a }); ligne(c, [[cx, y - h * 0.75], [cx, y + h * 0.75]], { ep: 2.5, alpha: a }); }
    forme(c, [[x - w, y - h * 0.5], [x + w, y - h * 0.5], [x + w, y + h * 0.5], [x - w, y + h * 0.5]], { ep: 1.6, alpha: a });
    for (let col = 0; col < 5; col++) for (let k = 0; k < 7; k++) { const cx = x - w + (col + 0.5) / 5 * 2 * w; if (Math.abs(cx - x) > w - 8) continue; ligne(c, [[cx - l * 0.07, y - h * 0.36 + k * h * 0.12], [cx + l * 0.07, y - h * 0.36 + k * h * 0.12]], { ep: 1, alpha: a * 0.4 }); }
  }

  /* ── LE CHRIST EN CROIX ── de face, en silhouette pleine, sans traits, sobre :
     les bras tendus le long de la traverse, les mains à ses extrémités, le pagne,
     les jambes un peu fléchies, les pieds l'un sur l'autre. o.incline (0→1) :
     la tête s'incline sur l'épaule (« il remet son esprit »). (x, y) : le
     milieu des épaules ; h : la taille de l'homme ; bras : la demi-envergure. */
  function crucifie(c, x, y, h, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, inc = clamp(o.incline || 0), ep = o.ep || Math.max(1.4, h / 120), coul = o.couleur || COUL.blanc;
    const X = (u, v) => [x + u * h, y + v * h];
    const op = { ep, alpha: a, couleur: coul, lueur: 5 };
    /* les bras, un peu affaissés en V, jusqu'aux mains clouées sur la traverse */
    for (const s of [-1, 1]) {
      forme(c, [X(s * 0.1, -0.01), X(s * 0.3, -0.055), X(s * 0.47, -0.085), X(s * 0.475, -0.06), X(s * 0.3, -0.02), X(s * 0.12, 0.06)], op);
      forme(c, [X(s * 0.465, -0.085), X(s * 0.53, -0.1), X(s * 0.545, -0.085), X(s * 0.53, -0.06), X(s * 0.47, -0.055)], op);
    }
    /* les jambes, fléchies ensemble vers un côté, les pieds l'un sur l'autre */
    forme(c, [X(-0.08, 0.48), X(-0.065, 0.66), X(-0.04, 0.88), X(-0.03, 0.93), X(0.03, 0.95), X(0.035, 0.9), X(0.015, 0.86), X(0.03, 0.68), X(0.0, 0.5)], op);
    forme(c, [X(0.0, 0.5), X(0.045, 0.66), X(0.03, 0.86), X(0.04, 0.92), X(0.0, 0.93), X(-0.02, 0.88), X(-0.005, 0.68), X(-0.02, 0.5)], op);
    /* le buste : les épaules, la poitrine, la taille */
    forme(c, [X(-0.12, 0.0), X(-0.125, 0.06), X(-0.11, 0.17), X(-0.085, 0.3), X(-0.09, 0.42), X(0.09, 0.42), X(0.085, 0.3), X(0.11, 0.17), X(0.125, 0.06), X(0.12, 0.0), X(0.04, -0.02), X(-0.04, -0.02)], op);
    ligne(c, [X(-0.06, 0.12), X(0, 0.15), X(0.06, 0.12)], { ep: ep * 0.6, alpha: a * 0.45, couleur: coul });
    /* le pagne, noué sur le côté */
    forme(c, [X(-0.1, 0.38), X(0.1, 0.38), X(0.11, 0.5), X(0.06, 0.56), X(-0.02, 0.53), X(-0.1, 0.57), X(-0.12, 0.48)], op);
    forme(c, [X(0.08, 0.4), X(0.14, 0.44), X(0.13, 0.6), X(0.09, 0.58)], { ...op, ep: ep * 0.8 });
    ligne(c, [X(-0.06, 0.42), X(-0.04, 0.52)], { ep: ep * 0.5, alpha: a * 0.45, couleur: coul }); ligne(c, [X(0.02, 0.42), X(0.03, 0.5)], { ep: ep * 0.5, alpha: a * 0.45, couleur: coul });
    /* la tête, les cheveux longs, la barbe : droite, puis inclinée sur l'épaule */
    const ang = -0.55 * lisse(inc), dx = -0.035 * lisse(inc), dy = 0.03 * lisse(inc);
    c.save(); const [cx, cy] = X(dx, -0.025 + dy); c.translate(cx, cy); c.rotate(ang);
    const H = (u, v) => [u * h, v * h];
    forme(c, [H(-0.055, -0.04), H(-0.06, -0.1), H(-0.04, -0.14), H(0, -0.15), H(0.04, -0.14), H(0.06, -0.1), H(0.055, -0.04), H(0.07, 0.03), H(0.045, 0.02), H(0.03, -0.02), H(0.02, 0.03), H(0, 0.045), H(-0.02, 0.03), H(-0.03, -0.02), H(-0.045, 0.02), H(-0.07, 0.03)], op);
    forme(c, [...ell(0, -0.075 * h, 0.036 * h, 0.05 * h, 0, Math.PI * 2, 20)], { ...op, lueur: 3 });
    c.restore();
    return { tete: X(dx * 1.2, -0.1 + dy) };
  }

  /* ════════════════════════════════════════════════════════════════════
     1. NAZARETH : la mère, le peuple, puis le Fils et le Père
     ════════════════════════════════════════════════════════════════════ */
  {
    const tMere = Q('auprès de sa mère'), tPeuple = Q('dans la prière de son peuple'), tUnique = Q('mais sa prière jaillit'), tFils = Q('il est le Fils'), tPere = Q('à son Père', 495);
    F.scene({ id: 'j-nazareth', t0: 487.0, t1: 500.75, fonduEntree: 0.8, fonduFin: 0.5, dessine(c, s) {
      const t = s.t, sol = 770;
      /* la mère et l'enfant, le peuple qui prie : tout s'efface avant que paraisse le Fils adulte */
      const avant = 1 - lisse((t - tUnique) / 0.9);
      if (avant > 0) {
        c.save(); c.globalAlpha *= avant;
        /* la maison : le sol de terre battue, le mur du fond, une niche où brûle la lampe */
        ligne(c, [[240, sol], [1080, sol]], { ep: 2, alpha: 0.6 });
        forme(c, [[330, sol], [330, 330], [1000, 330], [1000, sol]], { ep: 1.5, alpha: 0.3 });
        forme(c, [[430, 520], [430, 470], ...ell(475, 470, 45, 34, Math.PI, Math.PI * 2, 12), [520, 520]], { ep: 1.6, alpha: 0.7 });
        lampe(c, 460, 518, 26, t, lisse((t - 486.9) / 1));
        const pA = lisse((t - 487) / 1.1);
        C.personne(c, 640, sol, 300, 'genoux', MARIE({ alpha: pA }));
        C.personne(c, 790, sol, 215, 'genoux', { habit: 'robe', tetiere: 'cheveux', enfant: true, alpha: pA });
        /* « dans la prière de son peuple » : dehors, plus loin, le peuple qui prie ; au-dessus, le rouleau des Psaumes */
        const pp = lisse((t - tPeuple) / 1.2);
        if (pp > 0) {
          const solL = 600;
          ligne(c, bezier([[1060, solL + 20], [1300, solL - 10], [1600, solL + 6], [1840, solL - 14]], 30), { ep: 1.6, alpha: 0.5 * pp });
          rouleau(c, 1440, 330, 340, pp, { alpha: pp });
          for (let i = 0; i < 7; i++) { const x = 1150 + i * 95; C.personne(c, x, solL + 8 - (i % 2) * 6 - Math.sin(i) * 4, 130, i % 3 === 1 ? 'orant' : 'jointes', { habit: 'robe', tetiere: i % 2 ? 'voile' : 'cheveux', barbe: i % 2 === 1, alpha: pp, couleur: 'rgba(255,255,255,0.6)', lueur: 0 }); }
        }
        c.restore();
      }
      /* le Fils, face à son Père : Jésus adulte, à genoux, les mains levées ; la source */
      const pj = lisse((t - tUnique - 1.0) / 1.0);
      if (pj > 0) {
        C.source(c, 1440, 230, 70, t, { rayons: pj, force: pj });
        const pt = C.personne(c, 760, sol, 330, 'genouxOrant', JESUS({ alpha: pj, jesus: lisse((t - tFils + 0.3) / 1) }));
        /* le dialogue : un trait de lumière entre le Fils et le Père */
        const pr = lisse((t - tFils) / 1.6);
        if (pr > 0) ligne(c, [[pt.main[0] + 20, pt.main[1] - 10], [mix(pt.main[0] + 20, 1400, pr), mix(pt.main[1] - 10, 250, pr)]], { ep: 2.2, couleur: COUL.creme, alpha: 0.8, lueur: 10 });
        if (t > tFils - 0.2) texte(c, 'le Fils', 760, sol + 56, { police: 'inter', poids: 500, taille: 36, alpha: lisse((t - tFils) / 0.5) * 0.85 });
        if (t > tPere - 0.3) C.pere(c, 1440, 470, 120, { prog: sortie((t - tPere + 0.15) / 0.6) });
      }
    } });
  }

  /* ════════════════════════════════════════════════════════════════════
     2. LE CHEMIN : des nuits de prière jusqu'à la croix (501 → 609)
     ════════════════════════════════════════════════════════════════════ */
  /* le relief, de gauche à droite : le lac et Capharnaüm, la colline déserte,
     la vallée du Jourdain, la montagne des Douze, le Thabor, la montée vers
     Jérusalem, le mont des Oliviers et Gethsémani, le Cédron, la ville, le Golgotha */
  const RELIEF = [[-2700, 772], [-1560, 772], [-1450, 748], [-1000, 738], [-700, 692], [-430, 615], [-250, 600], [-60, 650], [300, 735], [800, 780], [930, 792], [1070, 792], [1200, 776], [1700, 690], [2150, 520], [2400, 458], [2650, 520], [3050, 700], [3330, 610], [3620, 410], [3800, 378], [3980, 410], [4280, 630], [4620, 720], [4900, 640], [5150, 565], [5400, 605], [5640, 640], [5800, 680], [5930, 730], [6080, 670], [6200, 622], [6400, 612], [7300, 612], [7450, 620], [7700, 628], [7950, 615], [8080, 560], [8150, 548], [8220, 560], [8380, 630], [8800, 665], [9500, 680]];
  const SOLP = (function () {
    const out = [], R = RELIEF;
    for (let i = 0; i < R.length - 1; i++) {
      const p0 = R[Math.max(0, i - 1)], p1 = R[i], p2 = R[i + 1], p3 = R[Math.min(R.length - 1, i + 2)];
      for (let k = 0; k < 12; k++) { const u = k / 12, u2 = u * u, u3 = u2 * u;
        const cr = (a, b, cc, d) => 0.5 * ((2 * b) + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u2 + (-a + 3 * b - 3 * cc + d) * u3);
        out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
    }
    out.push(R[R.length - 1]); return out;
  })();
  function solY(x) {
    const S = SOLP; if (x <= S[0][0]) return S[0][1];
    let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][0] <= x) lo = m; else hi = m; }
    const u = (x - S[lo][0]) / ((S[hi][0] - S[lo][0]) || 1); return mix(S[lo][1], S[hi][1], u);
  }
  /* les lointains : une ligne de collines, en blanc atténué, derrière le chemin */
  const LOINTAINS = (function () { const r = rnd0(512), p = []; for (let x = -2800; x <= 9400; x += 60) p.push([x, 560 - 60 * Math.sin(x / 700) - 40 * Math.sin(x / 260 + 1) - r() * 12 + (x > 6000 && x < 7500 ? 40 : 0)]); return p; })();

  /* la caméra : des instants, et pour chacun le centre et le zoom ; entre deux, un mouvement doux
     (k[4] : la caméra recule pendant un long trajet, puis revient) */
  function cameraA(cles, t) {
    if (t <= cles[0][0]) return cles[0].slice(1, 4);
    for (let i = 0; i < cles.length - 1; i++) {
      const a = cles[i], b = cles[i + 1];
      if (t <= b[0]) { const u = doux((t - a[0]) / (b[0] - a[0])), dip = b[4] || 0;
        const z = Math.exp(mix(Math.log(a[3]), Math.log(b[3]), u)) * (1 - dip * Math.sin(u * Math.PI));
        return [mix(a[1], b[1], u), mix(a[2], b[2], u), z]; }
    }
    return cles[cles.length - 1].slice(1, 4);
  }
  /* poser une marche le long du relief : de x0 à x1 entre t0 et t1 */
  const marcheSur = (t, t0, t1, x0, x1, h) => { const u = clamp((t - t0) / (t1 - t0)), x = mix(x0, x1, u); return { x, en: u > 0 && u < 1, phase: C.pas(Math.abs(x - x0), h, { total: Math.abs(x1 - x0) }) }; };

  window.JESUS = { gethsemani: P.gethsemani, peur: P.peur, rocher, olivier, crucifie, colombe, lampe, pain };

  /* la salle haute, de x0 à x1 */
  const SALLE = [6330, 7470];
  /* les maisons de Capharnaüm : [x, largeur, hauteur] */
  const MAISONS_C = [[-1560, 260, 340], [-1290, 230, 390], [-1050, 250, 345], [-790, 200, 320]];
  /* les instants du chemin */
  const M = {};
  {
    M.ecart = Q('Les Évangiles le montrent'); M.marc = Q('L’Évangile de Marc'); M.leva = Q('Jésus se leva', 500); M.sortit = Q('sortit et', 500);
    M.prier = Q('il se mit à prier', 500); M.avant = Q('Avant chaque grand moment'); M.bapteme = Q('à son baptême'); M.ciel = Q('le ciel s’ouvre');
    M.douze = Q('avant de choisir les douze'); M.nuit = Q('toute la nuit à prier'); M.transfi = Q('à la Transfiguration'); M.visage = Q('son visage change');
    M.chaque = Q('Chaque fois, il remet'); M.volonte = Q('sa volonté entre les mains'); M.cene = Q('Au soir du dernier repas'); M.disciples = Q('pour ses disciples', 533);
    M.tous = Q('pour tous ceux qui croiront'); M.cit17 = Q('que tous soient un'); M.sacerdotale = Q('Cette prière, qu’on appelle'); M.pretre = Q('prêtre qui s’offre');
    M.geth = Q('Puis vient la nuit de Gethsémani'); M.peur = Q('Jésus a peur de la mort'); M.cit22 = Q('Père, si tu le veux'); M.pourtant = Q('Pourtant, que ce ne soit', 560); M.tienne = Q('mais la tienne', 560);
    M.dire = Q('Dire sa peur à Dieu'); M.remettre = Q('puis s’en remettre', 565); M.chretien = Q('c’est la prière de tout chrétien');
    M.croix = Q('Sur la croix, Jésus prie encore'); M.pardonne = Q('Il pardonne à ceux'); M.cit2334 = Q('Père, pardonne-leur'); M.crie = Q('Il crie sa détresse');
    M.cit2746 = Q('Mon Dieu, mon Dieu', 580); M.uni = Q('Toujours uni à son Père'); M.porte = Q('il porte en notre nom'); M.psaume = Q('et ce psaume, qui commence'); M.confiance = Q('s’achève dans la confiance');
    M.remet = Q('Puis il remet sa vie'); M.cit2346 = Q('Père, en tes mains'); M.esprit = Q('mon esprit', 600); M.unFin = Q('Sur la croix, prier et se donner'); M.finChemin = FD('ne font plus qu’un', 600);
  }
  const CIT = {
    marc: { texte: '\u00ab\u00a0bien avant l\u2019aube, J\u00e9sus se leva, sortit et s\u2019en alla dans un endroit d\u00e9sert, o\u00f9 il se mit \u00e0 prier.\u00a0\u00bb', ref: 'Marc 1:35', apres: 500, x: 960, y: 128, taille: 46, largeur: 1200 },
    j17: { texte: '\u00ab\u00a0que tous soient un, comme toi, P\u00e8re, tu es en moi et moi en toi.\u00a0\u00bb', ref: 'Jean 17:21', apres: 535, x: 960, y: 110, taille: 46, largeur: 1700 },
    l22: { texte: '\u00ab\u00a0P\u00e8re, si tu le veux, \u00e9loigne de moi cette coupe. Pourtant, que ce ne soit pas ma volont\u00e9 qui se fasse, mais la tienne.\u00a0\u00bb', ref: 'Luc 22:42', apres: 556, x: 960, y: 140, taille: 46, largeur: 1500 },
    l2334: { texte: '\u00ab\u00a0P\u00e8re, pardonne-leur, car ils ne savent pas ce qu\u2019ils font.\u00a0\u00bb', ref: 'Luc 23:34', apres: 578, x: 960, y: 110, taille: 46, largeur: 1600 },
    m2746: { texte: '\u00ab\u00a0Mon Dieu, mon Dieu, pourquoi m\u2019as-tu abandonn\u00e9\u00a0?\u00a0\u00bb', ref: 'Matthieu 27:46', apres: 585, x: 960, y: 110, taille: 46, largeur: 1600 },
    l2346: { texte: '\u00ab\u00a0P\u00e8re, en tes mains je remets mon esprit.\u00a0\u00bb', ref: 'Luc 23:46', apres: 600, x: 960, y: 110, taille: 46, largeur: 1600 },
  };

  /* les cadrages du chemin */
  const CAM = [
    [M.ecart - 0.4, -1250, 450, 0.95], [M.sortit, -1150, 450, 0.95], [M.prier + 0.4, -620, 440, 0.95],
    [M.avant + 0.3, -620, 440, 0.95], [M.avant + 3.4, 1300, 330, 0.42],
    [M.bapteme + 0.6, 1000, 470, 1.25], [M.douze - 0.1, 1000, 470, 1.25],
    [M.douze + 0.8, 2450, 380, 1.0], [M.transfi - 0.1, 2450, 380, 1.0],
    [M.transfi + 0.8, 3800, 330, 1.15], [M.chaque - 0.1, 3800, 330, 1.15],
    [M.chaque + 1.6, 2400, 220, 0.47], [M.cene - 0.2, 2400, 220, 0.47],
    [M.cene + 2.0, 6900, 120, 1.25, 0.45], [M.tous - 0.2, 6900, 120, 1.25], [M.tous + 2.0, 6700, 220, 0.42], [M.sacerdotale - 0.3, 6700, 220, 0.42],
    [M.sacerdotale + 1.8, 6900, 120, 1.25], [M.geth - 0.1, 6900, 120, 1.25], [M.geth + 2.0, 5620, 470, 1.3, 0.3], [M.croix - 0.1, 5620, 470, 1.3],
    [M.croix + 2.0, 8260, 360, 1.4, 0.35], [M.unFin, 8260, 360, 1.4], [M.finChemin, 8250, 330, 1.25],
  ];

  /* ── le monde : tout ce qui se tient le long du chemin ── */
  function monde(c, t, cam, o) {
    const [cx, cy, z] = cam, vx0 = cx - 980 / z, vx1 = cx + 980 / z, vis = (a, b) => b > vx0 && a < vx1;
    const ep = 2 / z, rev = o.revele; /* le chemin se découvre jusqu'à rev */
    const montre = x => clamp((rev - x) / 400);
    /* le ciel de chaque lieu */
    if (vis(-2700, 250)) { etoiles(c, -2700, -250, 2950, 820, 260, 11, t, 0.9 * montre(-1500), 1 / z); lueur(c, -2600, 720, 700, '255,255,255', 0.05); }
    if (vis(1900, 2950)) { const nn = clamp((t - M.douze) / 1); etoiles(c, 1900, -350, 1050, 760, 120, 23, t, 0.8 * montre(2000) * (0.4 + 0.6 * nn), 1 / z); }
    /* les lointains */
    const L = LOINTAINS.filter(p => p[0] > vx0 - 100 && p[0] < Math.min(vx1 + 100, rev + 200));
    if (L.length > 1) ligne(c, L, { ep: ep * 0.8, alpha: 0.28 });
    /* le lac de Galilée et la rive d'en face */
    if (vis(-2700, -1500)) { for (let k = 0; k < 7; k++) { const yy = 772 + k * 9, x0 = -2700 + (k % 3) * 60; ligne(c, [[x0, yy], [-1580 - k * 6, yy]], { ep: ep * 0.8, alpha: 0.5 - k * 0.05, pointille: [60 / z, 26 / z] }); } }
    /* ─ Jérusalem au loin : les murailles, les maisons, le Temple d'Hérode (plus petits, plus pâles : ils sont loin) ─ */
    if (vis(6000, 7700) && montre(6200) > 0) {
      const a = montre(6200) * 0.4, y0 = 560;
      const tours = [6120, 6420, 6780, 7120, 7480];
      forme(c, [[6080, 640], [6080, y0], ...tours.flatMap((x, i) => i ? [[x - 30, y0], [x - 30, y0 - 40], [x + 30, y0 - 40], [x + 30, y0]] : [[x + 30, y0 - 40], [x + 30, y0]]), [7520, y0], [7520, 640]], { ep: ep * 0.8, alpha: a });
      for (let x = 6100; x < 7500; x += 26) ligne(c, [[x, y0], [x, y0 - 9], [x + 13, y0 - 9], [x + 13, y0]], { ep: ep * 0.6, alpha: a * 0.7 });
      const r = rnd0(66); for (let i = 0; i < 26; i++) { const x = 6560 + r() * 880, w = 40 + r() * 50, h = 30 + r() * 50; if (x > 6950 && x < 7000) continue; forme(c, [[x, y0], [x, y0 - h], [x + w, y0 - h], [x + w, y0]], { ep: ep * 0.6, alpha: a * 0.8 }); }
      /* le Temple : l'esplanade et ses portiques, le sanctuaire, haut, au porche plus large que la maison */
      forme(c, [[6150, y0], [6150, y0 - 70], [6560, y0 - 70], [6560, y0]], { ep: ep * 0.7, alpha: a });
      for (let x = 6160; x < 6555; x += 22) ligne(c, [[x, y0 - 70], [x, y0 - 50]], { ep: ep * 0.5, alpha: a * 0.6 });
      forme(c, [[6290, y0 - 70], [6290, y0 - 250], [6265, y0 - 250], [6265, y0 - 300], [6455, y0 - 300], [6455, y0 - 250], [6430, y0 - 250], [6430, y0 - 70]], { ep: ep * 0.8, alpha: a * 1.2 });
      forme(c, [[6338, y0 - 70], [6338, y0 - 210], [6382, y0 - 210], [6382, y0 - 70]], { ep: ep * 0.6, alpha: a });
    }
    /* le sol, plein : il cache ce qui est derrière */
    const S = SOLP.filter(p => p[0] > vx0 - 200 && p[0] < Math.min(vx1 + 200, rev));
    if (S.length > 1) { const poly = S.concat([[S[S.length - 1][0], 1600], [S[0][0], 1600]]); forme(c, poly, { trait: false }); ligne(c, S, { ep: ep * 1.1, alpha: 0.7 }); }
    /* le chemin parcouru, en crème (la fin) */
    if (o.route > 0) { const R = SOLP.filter(p => p[0] >= 8150 - 1300 * o.route && p[0] <= 8150); if (R.length > 1) ligne(c, R.map(p => [p[0], p[1] - 3 / z]), { ep: 3.2 / z, couleur: COUL.creme, alpha: 0.9, lueur: 8 }); }

    /* ─ Capharnaüm, la nuit ─ */
    if (vis(-1500, 300)) {
      const r = rnd0(91);
      /* des maisons d'un étage, à la mesure d'un homme : la porte un peu plus haute que lui */
      MAISONS_C.forEach(([x, w, h], i) => maison(c, x, Math.max(solY(x), solY(x + w)) + 4, w, h, { ep, alpha: montre(x), porte: true, portex: 0.18, fenetre: i !== 2 }));
      const [px0, pw0] = MAISONS_C[2], porteX = px0 + pw0 * 0.18 + 28;
      const mJ = marcheSur(t, M.sortit - 0.2, M.prier - 0.6, porteX, -300, 190), x = mJ.x;
      if (t > M.sortit - 0.2) {
        /* il sort par la porte, marche, s'agenouille (les mains jointes), puis lève les mains */
        const k1 = clamp((t - (M.prier - 0.6)) / 0.6), k2 = clamp((t - (M.prier + 0.1)) / 0.8);
        const pose = k2 > 0 ? C.pose('genoux', 'genouxOrant', k2) : k1 > 0 ? C.pose('marche', 'genoux', k1) : 'marche';
        C.personne(c, x, solY(x), 190, pose, JESUS({ marche: mJ.en ? mJ.phase : (k1 > 0 ? null : 0), jesus: 0.4 + 0.6 * lisse((t - M.prier) / 1) }));
      }
      rocher(c, -205, solY(-205) + 4, 90, 50, { ep });
      if (t > M.prier) C.source(c, 120, 150, 40, t, { force: 0.55 * lisse((t - M.prier) / 1.5), rayons: 0.6 });
    }

    /* ─ le Jourdain : le ciel s'ouvre ─ */
    if (vis(500, 1500) && montre(1000) > 0) {
      const a = montre(1000), sel = o.sel === 0 ? 1 : 0;
      const ouvre = lisse((t - M.ciel) / 1.4);
      /* les nuages qui s'écartent, la lumière qui descend, la colombe */
      nuage(c, 1000 - 170 - 230 * ouvre, 265, 380, 5, a); nuage(c, 1000 + 170 + 230 * ouvre, 255, 400, 6, a);
      if (ouvre > 0) {
        c.save(); c.globalAlpha *= ouvre * a; const g = c.createLinearGradient(0, 100, 0, 760); g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0.03)'); c.fillStyle = g;
        c.beginPath(); c.moveTo(960, 240); c.lineTo(1040, 240); c.lineTo(1100, 760); c.lineTo(900, 760); c.closePath(); c.fill(); c.restore();
        const cd = lisse((t - M.ciel - 0.5) / 2.2); colombe(c, 1000, mix(280, 520, cd), 40, t, ouvre * a);
      }
      const pj = C.personne(c, 1000, 812, 200, 'orant', JESUS({ alpha: a * lisse((t - M.bapteme + 0.5) / 0.6), jesus: 0.5 + 0.5 * sel }));
      /* l'eau du Jourdain, jusqu'aux genoux */
      c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.fillRect(860, 785, 280, 60); c.restore();
      for (let k = 0; k < 4; k++) ligne(c, [[870 + k * 12, 787 + k * 9], [1130 - k * 10, 787 + k * 9]], { ep: ep * 0.8, alpha: a * (0.5 - k * 0.08), pointille: [24 / z, 14 / z] });
      if (o.rayon > 0) ligne(c, [pj.tete, [mix(pj.tete[0], 2400, o.rayon), mix(pj.tete[1], -380, o.rayon)]], { ep: 2.4 / z, couleur: COUL.creme, alpha: 0.85, lueur: 8 });
    }

    /* ─ la montagne des Douze, toute la nuit ─ */
    if (vis(1700, 3100) && montre(2400) > 0) {
      const a = montre(2400);
      /* les étoiles tournent : des arcs qui s'allongent avec la nuit */
      const nuit = lisse((t - M.nuit + 0.5) / 2.4) * (1 - lisse((t - M.nuit - 2.2) / 1.0));
      if (nuit > 0) { const r = rnd0(77), px = 2400, py = -120; c.save(); c.globalAlpha *= a; for (let i = 0; i < 26; i++) { const R = 120 + r() * 520, a0 = r() * 6.28, L = 0.08 + nuit * 0.75; const p = []; for (let k = 0; k <= 16; k++) { const q = a0 + L * k / 16; p.push([px + Math.cos(q) * R, py + Math.sin(q) * R]); } if (p.every(q => q[1] < solY(q[0]) - 40)) ligne(c, p, { ep: 1.4 / z, alpha: 0.45 }); } c.restore(); }
      const pj = C.personne(c, 2385, solY(2385), 200, 'genouxOrant', JESUS({ alpha: a * lisse((t - M.douze + 0.5) / 0.6) }));
      /* au matin (Luc 6:13) : les disciples viennent au pied de la montagne, et douze d'entre eux sont choisis */
      const matin = lisse((t - M.nuit - 2.0) / 1.0), choix = lisse((t - M.nuit - 2.8) / 0.8);
      if (matin > 0) { lueur(c, 3050, 700, 500, '255,255,255', 0.08 * matin);
        for (let i = 0; i < 18; i++) { const x = 2700 + i * 22 + (i % 3) * 5, douze = i % 3 !== 2; C.personne(c, x, solY(x), 150, 'debout', { habit: 'robe', tetiere: i % 3 ? 'voile' : 'cheveux', barbe: i % 4 !== 0, alpha: matin, lueur: 0, sens: -1, couleur: douze && choix > 0.5 ? COUL.blanc : ATT }); } }
      if (o.rayon > 0) ligne(c, [pj.tete, [mix(pj.tete[0], 2400, o.rayon), mix(pj.tete[1], -380, o.rayon)]], { ep: 2.4 / z, couleur: COUL.creme, alpha: 0.85, lueur: 8 });
    }

    /* ─ la Transfiguration : son visage change, son vêtement devient éclatant ─ */
    if (vis(3200, 4400) && montre(3800) > 0) {
      const a = montre(3800), v = lisse((t - M.visage) / 1.2) * (1 - 0.6 * lisse((t - M.chaque) / 1.5));
      if (v > 0) { lueur(c, 3800, 270, 420, '255,255,255', 0.35 * v); lueur(c, 3800, 270, 160, '255,250,235', 0.6 * v); }
      const aj = a * lisse((t - M.transfi + 0.5) / 0.6);
      const pj = C.personne(c, 3800, solY(3800), 200, 'orant', JESUS({ alpha: aj, lueur: 5 + 22 * v, jesus: 1 + 2 * v }));
      if (v > 0.02 && aj > 0.99) enBlanc(c, 0.9 * v, g => C.personne(g, 3800, solY(3800), 200, 'orant', JESUS({ jesus: false, lueur: 0 })));
      if (v > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const r = rnd0(4); for (let i = 0; i < 20; i++) { const q = -Math.PI / 2 + (r() - 0.5) * 2.6, L = (120 + r() * 220) * v; ligne(c, [[3800 + Math.cos(q) * 70, 270 + Math.sin(q) * 70], [3800 + Math.cos(q) * L, 270 + Math.sin(q) * L]], { ep: 1.5 / z, alpha: 0.35 * v }); } c.restore(); }
      if (o.rayon > 0) ligne(c, [pj.tete, [mix(pj.tete[0], 2400, o.rayon), mix(pj.tete[1], -380, o.rayon)]], { ep: 2.4 / z, couleur: COUL.creme, alpha: 0.85, lueur: 8 });
    }
    if (o.rayon > 0) C.source(c, 2400, -380, 70, t, { force: lisse(o.rayon * 2) * (1 - lisse((t - M.cene) / 1.2)) });

    /* ─ la salle haute ─ */
    if (vis(6250, 7550) && montre(6900) > 0) {
      const a = montre(6900), x0 = SALLE[0], x1 = SALLE[1], yb = solY(6900) + 4, y1 = yb - 330, y2 = y1 - 330;
      forme(c, [[x0, yb], [x0, y2], [x0 - 14, y2], [x0 - 14, y2 - 22], [x1 + 14, y2 - 22], [x1 + 14, y2], [x1, y2], [x1, yb]], { ep, alpha: a });
      /* le rez-de-chaussée, clos ; l'étage ouvert au regard (le mur de face ôté) */
      forme(c, [[x0, y1], [x1, y1], [x1, y1 + 16], [x0, y1 + 16]], { ep, alpha: a });
      forme(c, [[x0 + 110, yb], [x0 + 110, yb - 170], ...ell(x0 + 160, yb - 170, 50, 40, Math.PI, Math.PI * 2, 10), [x0 + 210, yb]], { ep: ep * 0.8, alpha: a });
      forme(c, [[x0 + 12, y1 - 6], [x0 + 12, y2 + 6], [x1 - 12, y2 + 6], [x1 - 12, y1 - 6]], { ep: ep * 0.6, alpha: a * 0.35, remplir: false });
      const nuit = 1 - lisse((t - M.geth) / 1);
      lampe(c, x0 + 60, y2 + 120, 26, t, nuit, { alpha: a }); lampe(c, x1 - 90, y2 + 120, 26, t, nuit, { alpha: a });
      ligne(c, [[x0 + 30, y2 + 120], [x0 + 130, y2 + 120]], { ep: ep * 0.7, alpha: a * 0.5 }); ligne(c, [[x1 - 130, y2 + 120], [x1 - 30, y2 + 120]], { ep: ep * 0.7, alpha: a * 0.5 });
      /* les nattes, posées au sol */
      forme(c, [[x0 + 14, y1], [x0 + 14, y1 - 12], [6745, y1 - 12], [6745, y1]], { ep: ep * 0.7, alpha: a * 0.7 }); forme(c, [[7055, y1], [7055, y1 - 12], [x1 - 14, y1 - 12], [x1 - 14, y1]], { ep: ep * 0.7, alpha: a * 0.7 });
      /* le plan du fond : six convives, plus petits, en partie cachés */
      const loin = z > 0.5;
      if (loin) [[6420, 1], [6530, 1], [6640, 1], [7380, -1], [7270, -1], [7160, -1]].forEach(([x, sg], i) => C.personne(c, x, y1 - 20, 150, P.accoude, { ...HOMME({ lueur: 0 }), couleur: 'rgba(255,255,255,0.62)', tetiere: i % 3 === 1 ? 'cheveux' : 'voile', sens: sg }));
      /* Jésus au milieu, derrière la table basse, qui lève les yeux */
      const pr = lisse((t - M.pretre) / 1.2), pose = C.pose({ ...C.POSES.genoux, tete: -0.45, bp: [0.25, 1.0, 1.15], ba: [0.2, 0.95, 1.1] }, 'genouxOrant', pr);
      C.personne(c, 6905, y1 - 12, 200, pose, JESUS({ alpha: a, jesus: 0.6 + 0.8 * pr }));
      const yt = y1 - 46;
      forme(c, [[6770, yt], [7040, yt], [7040, yt + 10], [6770, yt + 10]], { ep, alpha: a }); ligne(c, [[6785, yt + 10], [6785, y1]], { ep, alpha: a }); ligne(c, [[7025, yt + 10], [7025, y1]], { ep, alpha: a });
      pain(c, 6820, yt - 9, 24, { ep: ep * 0.8, alpha: a }); pain(c, 7000, yt - 9, 20, { ep: ep * 0.8, alpha: a });
      forme(c, [[6928, yt], [6918, yt - 30], [6962, yt - 30], [6952, yt]], { ep: ep * 0.8, alpha: a });
      /* le plan de devant : six convives, accoudés, la tête vers la table */
      [[6465, 1], [6580, 1], [6690, 1], [7345, -1], [7230, -1], [7120, -1]].forEach(([x, sg], i) => C.personne(c, x, y1, 180, P.accoude, { ...HOMME({ alpha: a, lueur: z > 0.6 ? 2 : 0 }), tetiere: i % 3 === 2 ? 'cheveux' : 'voile', sens: sg }));
    }
    /* ─ « tous ceux qui croiront après eux » : une onde part de la salle haute ; à mesure qu'elle passe, ils paraissent ─ */
    if (t > M.tous - 0.2 && t < M.sacerdotale) {
      const R = 4200 * lisse((t - M.tous) / 7.0), af = 1 - lisse((t - M.sacerdotale + 0.9) / 0.6);
      if (af > 0) {
        ligne(c, ell(6905, 140, R, R * 0.5, 0, Math.PI * 2, 90), { ep: 2 / z, couleur: COUL.creme, alpha: 0.35 * af * (1 - R / 4600) });
        const r = rnd0(303), pts = [];
        for (let i = 0; i < 30; i++) { const x = 4600 + i * 154 + (r() - 0.5) * 60; if (x > SALLE[0] - 40 && x < SALLE[1] + 40) { r(); continue; } const d = Math.abs(x - 6905) / 1; const ap = clamp((R - d) / 250) * af; const y = solY(x);
          if (ap > 0) { C.personne(c, x, y, 110 + r() * 20, ['jointes', 'orant', 'debout', 'genoux'][i % 4], { habit: i % 3 ? 'robe' : 'moderne', tetiere: ['voile', 'cheveux', 'longs'][i % 3], couleur: `rgba(255,255,255,${(0.8 * ap).toFixed(3)})`, lueur: 0 }); pts.push([x, y - 70]); } else r(); }
        /* un même fil de lumière, qui les tient ensemble */
        const gauche = pts.filter(p => p[0] < 6905).sort((p, q) => q[0] - p[0]), droite = pts.filter(p => p[0] > 6905).sort((p, q) => p[0] - q[0]);
        for (const L of [gauche, droite]) if (L.length) ligne(c, [[6905, solY(6905) - 330 - 120]].concat(L), { ep: 2.2 / z, couleur: COUL.creme, alpha: 0.75 * af, lueur: 0 });
      }
    }
    /* ─ Gethsémani, sur le mont des Oliviers, la nuit de la Pâque ─ */
    if (vis(4750, 6150) && montre(5600) > 0) {
      const a = montre(5600) * lisse((t - M.geth + 1.6) / 1), nuit = lisse((t - M.geth) / 1.5);
      if (a > 0.001) {
      if (nuit > 0) { etoiles(c, 4900, 60, 1300, 420, 70, 41, t, 0.6 * nuit, 1 / z); lune(c, 5100, 290, 34, nuit * a); }
      olivier(c, 4880, solY(4880) + 3, 320, 7, { ep, alpha: a }); olivier(c, 5330, solY(5330) + 3, 350, 8, { ep, alpha: a });
      olivier(c, 5930, solY(5930) + 3, 330, 9, { ep, alpha: a });
      /* trois disciples endormis, enveloppés dans leur manteau, posés sur le sol, devant les troncs */
      [[5040, 1], [5200, -1], [5470, 1]].forEach(([x, sg], i) => surPente(c, x, 175, 'couche', { ...HOMME({ alpha: a, lueur: 2 }), tetiere: i === 1 ? 'cheveux' : 'voile', sens: sg }, solY));
      /* Jésus à genoux : la peur, les mains jointes posées sur le rocher ; puis l'abandon */
      const ab = lisse((t - M.pourtant) / 2.6), tr = t < M.pourtant ? Math.sin(t * 7) * 0.012 * lisse((t - M.cit22) / 1) : 0;
      const xj = 5640, yj = solY(5640) + 2, mp = points(xj, yj, 200, P.peur, JESUS({}));
      const rx = mp.main[0] + 22, rBase = Math.max(solY(rx - 65), solY(rx + 65)) + 4;
      rocher(c, rx, rBase, 130, rBase - mp.main[1] - 5, { ep, alpha: a });
      const pose = C.pose(P.peur, P.gethsemani, ab); pose.t += tr;
      const pj = C.personne(c, xj, yj, 200, pose, JESUS({ alpha: a, jesus: 0.5 + 0.5 * ab }));
      if (ab > 0) { C.source(c, 6090, 330, 40, t, { force: ab * 0.8, rayons: ab }); ligne(c, [[6090, 330], [mix(6090, pj.main[0], ab), mix(330, pj.main[1], ab)]], { ep: 2 / z, couleur: COUL.creme, alpha: 0.7 * ab, lueur: 8 }); }
      }
    }
    /* ─ le Golgotha, hors des murs ─ */
    if (vis(7650, 8700) && montre(8150) > 0) {
      const a = montre(8150) * lisse((t - M.croix + 1.6) / 1), fin = lisse((t - M.unFin) / 1.5);
      if (a > 0.001) {
      rocher(c, 8000, Math.max(solY(7940), solY(8060)) + 4, 120, 50, { ep, alpha: a * 0.8 }); rocher(c, 8320, Math.max(solY(8275), solY(8365)) + 4, 90, 40, { ep, alpha: a * 0.8 });
      const base = solY(8150) + 2;
      C.croix(c, 8150, base, 330, 1, { epaisseur: 2.2 / z * 1.2, lueur: 6, couleur: fin > 0.3 ? COUL.creme : COUL.blanc, alpha: a });
      forme(c, [[8130, base - 330 + 8], [8170, base - 330 + 8], [8170, base - 330 + 32], [8130, base - 330 + 32]], { ep: ep * 0.7, alpha: a });
      forme(c, [[8136, base - 22], [8164, base - 22], [8164, base - 14], [8136, base - 14]], { ep: ep * 0.7, alpha: a });
      const inc = lisse((t - M.esprit) / 1.4);
      o.tete = crucifie(c, 8150, base - 0.72 * 330 + 22, 200, { alpha: a, incline: inc, ep: 1.8 / z * 1.1 }).tete;
      if (fin > 0) lueur(c, 8150, base - 240, 300, CREME_RGB, 0.25 * fin);
      }
    }
  }

  /* une chambre d'aujourd'hui, la nuit : un lit, une fenêtre ; une personne à genoux au bord du lit,
     qui dit sa peur à Dieu (les mains jointes posées sur le lit), puis s'en remet à lui */
  function chambre(c, t) {
    const sol = 770, k = lisse((t - M.remettre) / 1.6), xp = 1060;
    const op = { habit: 'moderne', tetiere: 'cheveux', sens: -1 };
    const mp = points(xp, sol, 240, P.peur, op);
    const bord = mp.main[0] - 6, dessus = mp.main[1] + 6;
    ligne(c, [[300, sol], [1620, sol]], { ep: 2, alpha: 0.6 });
    ligne(c, [[420, sol], [420, 300], [1500, 300], [1500, sol]], { ep: 1.4, alpha: 0.25 });
    /* la fenêtre, la nuit */
    forme(c, [[1180, 340], [1400, 340], [1400, 560], [1180, 560]], { ep: 2 }); ligne(c, [[1290, 340], [1290, 560]], { ep: 1.4, alpha: 0.7 }); ligne(c, [[1180, 450], [1400, 450]], { ep: 1.4, alpha: 0.7 });
    etoiles(c, 1186, 346, 208, 208, 14, 9, t, 0.7);
    /* le lit : la tête de lit, le matelas, l'oreiller, la couverture */
    forme(c, [[bord - 520, sol], [bord - 520, dessus - 150], [bord - 500, dessus - 150], [bord - 500, sol]], { ep: 2 });
    forme(c, [[bord - 500, dessus + 60], [bord - 500, dessus], [bord, dessus], [bord, dessus + 60]], { ep: 2 });
    ligne(c, [[bord - 10, dessus + 60], [bord - 10, sol]], { ep: 2 }); ligne(c, [[bord - 490, dessus + 60], [bord - 490, sol]], { ep: 2 });
    forme(c, bezier([[bord - 490, dessus], [bord - 490, dessus - 34], [bord - 380, dessus - 34], [bord - 370, dessus]], 10), { ep: 1.6 });
    ligne(c, [[bord - 300, dessus + 2], [bord - 220, dessus + 14], [bord - 120, dessus + 6], [bord - 20, dessus + 18]], { ep: 1.2, alpha: 0.5 });
    C.personne(c, xp, sol, 240, C.pose(P.peur, P.gethsemani, k), op);
    texte(c, 'AUJOURD’HUI', 960, 240, { police: 'mono', taille: 30, espace: 5, alpha: 0.75 });
  }

  /* les noms des trois moments, posés sous chacun (en coordonnées d'écran) */
  const NOMS3 = [['le baptême', 1000, M.bapteme, 55], ['la nuit avant les Douze', 2400, M.douze, 120], ['la Transfiguration', 3800, M.transfi, 130]];

  const citMarc = CIT.marc;
  const TROIS = [['il pardonne', M.pardonne], ['il crie sa détresse', M.crie], ['il remet sa vie', M.remet]];
  F.scene({ id: 'j-chemin', t0: M.ecart - 0.4, t1: M.finChemin, fonduEntree: 0.7, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, cam = cameraA(CAM, t);
    const revele = t < M.avant ? 300 : t < M.cene ? mix(300, 4400, lisse((t - M.avant) / 3.6)) : mix(4400, 9400, lisse((t - M.cene) / 1.6));
    const sel = t > M.transfi ? 2 : t > M.douze ? 1 : t > M.bapteme ? 0 : -1;
    const rayon = lisse((t - M.volonte) / 1.4) * (1 - lisse((t - M.cene) / 1));
    const o = { revele, sel, rayon, route: lisse((t - M.unFin - 0.2) / 2.6) };
    c.save(); c.beginPath(); c.rect(0, 0, F.W, F.ZONE); c.clip();
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    monde(c, t, cam, o);
    c.restore();
    /* le bas du paysage s'éteint avant la bande des sous-titres */
    c.globalCompositeOperation = 'destination-out'; const gb = c.createLinearGradient(0, F.ZONE - 70, 0, F.ZONE); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = gb; c.fillRect(0, F.ZONE - 70, F.W, 70);
    c.restore();
    const ecran = p => [960 + (p[0] - cam[0]) * cam[2], 440 + (p[1] - cam[1]) * cam[2]];
    /* « la prière de tout chrétien dans l'épreuve » : on passe du jardin à une chambre d'aujourd'hui */
    /* le voile noir reste posé pendant que la caméra quitte le jardin : on ne revoit pas Gethsémani */
    const ch = fenetre(t, M.dire - 0.1, M.croix - 0.3, 0.6, 0.6), vo = fenetre(t, M.dire - 0.1, M.croix + 1.0, 0.6, 0.7);
    if (vo > 0) C.voile(c, vo);
    if (ch > 0) { c.save(); c.globalAlpha *= ch; chambre(c, t); c.restore(); }
    /* les noms des trois moments : crème quand la voix le nomme, puis blanc */
    const an = 1 - lisse((t - M.cene) / 0.6);
    if (an > 0) NOMS3.forEach(([nom, wx, t1, sous], i) => {
      if (t < t1 - 0.2) return;
      const [sx, sy] = ecran([wx, solY(wx)]);
      const actif = sel === i && t < M.chaque, zz = cam[2];
      const pres = lisse((zz - 0.85) / 0.25), loin = lisse((0.62 - zz) / 0.12), base = an * lisse((t - t1) / 0.5) * (actif ? 1 : 0.8);
      const op = { police: 'inter', poids: 500, taille: 34, couleur: actif ? COUL.creme : COUL.blanc, lueur: actif ? 10 : 0 };
      if (pres > 0 && Math.abs(sx - 960) < 700) texte(c, nom, sx, 54, { ...op, alpha: base * pres });
      if (loin > 0) texte(c, nom, sx, Math.min(850, sy + sous), { ...op, alpha: base * loin });
    });
    if (t > M.chaque && an > 0) texte(c, 'sa volonté remise au Père', 960, 66, { police: 'inter', poids: 500, taille: 36, couleur: COUL.creme, lueur: 10, alpha: an * lisse((t - M.volonte) / 0.7) });
    /* les citations */
    let a;
    if ((a = fenetre(t, M.marc + 0.2, M.avant + 1.2, 0.6, 0.8)) > 0) cite(c, t, citMarc, a);
    if ((a = fenetre(t, M.cit17 - 0.3, M.sacerdotale + 0.9, 0.5, 0.5)) > 0) cite(c, t, CIT.j17, a);
    if (t > M.sacerdotale + 1.4 && t < M.geth + 0.6) texte(c, 'la prière sacerdotale', 960, 110, { police: 'inter', poids: 500, taille: 42, couleur: COUL.creme, lueur: 10, alpha: fenetre(t, M.sacerdotale + 1.45, M.geth - 0.4, 0.5, 0.6) });
    if ((a = fenetre(t, M.cit22 - 0.3, M.dire - 0.2, 0.5, 0.7)) > 0) cite(c, t, CIT.l22, a);
    if ((a = fenetre(t, M.cit2334 - 0.3, M.cit2746 - 0.7, 0.4, 0.5)) > 0) cite(c, t, CIT.l2334, a);
    if ((a = fenetre(t, M.cit2746 - 0.3, M.remet - 0.3, 0.4, 0.6)) > 0) cite(c, t, CIT.m2746, a);
    if ((a = fenetre(t, M.cit2346 - 0.3, M.unFin + 0.3, 0.4, 0.6)) > 0) cite(c, t, CIT.l2346, a);
    /* la croix : les trois prières qui restent, le psaume qui va de la plainte à la confiance, le fil vers le Père */
    const af = 1 - lisse((t - M.unFin) / 0.9);
    if (t > M.pardonne - 0.3 && af > 0) {
      TROIS.forEach(([mot, t1], i) => { if (t < t1 - 0.2) return; const cur = (i === 2 || t < TROIS[i + 1][1]) ; texte(c, mot, 110, 360 + i * 72, { police: 'inter', poids: 500, taille: 36, align: 'left', couleur: cur ? COUL.creme : COUL.blanc, lueur: cur ? 10 : 0, alpha: af * lisse((t - t1) / 0.5) * (cur ? 1 : 0.75) }); });
      const pp = lisse((t - M.psaume) / 1.2);
      if (pp > 0) {
        const x0 = 110, x1 = 560, y = 640, pc = lisse((t - M.confiance) / 1.4);
        texte(c, 'PSAUME 22', x0, y - 30, { police: 'mono', taille: 30, espace: 4, align: 'left', alpha: af * pp * 0.85 });
        ligne(c, [[x0, y], [mix(x0, x1, pp * 0.5 + pc * 0.5), y]], { ep: 3, alpha: af * 0.6 });
        if (pc > 0) ligne(c, [[mix(x0, x1, 0.5), y], [mix(x0, x1, 0.5 + pc * 0.5), y]], { ep: 3.4, couleur: COUL.creme, alpha: af, lueur: 10 });
        texte(c, 'la plainte', x0, y + 44, { police: 'inter', taille: 32, align: 'left', couleur: ATT, alpha: af * pp });
        texte(c, 'la confiance', x1, y + 44, { police: 'inter', poids: 500, taille: 32, align: 'right', couleur: COUL.creme, alpha: af * pc });
      }
      const au = lisse((t - M.uni) / 1.3);
      if (au > 0 && o.tete) { const [hx, hy] = ecran(o.tete); C.source(c, 1640, 250, 46, t, { force: au * 0.9, rayons: 0.6 }); ligne(c, [[hx + 6, hy - 10], [mix(hx + 6, 1640, au), mix(hy - 10, 250, au)]], { ep: 1.8, couleur: COUL.creme, alpha: 0.75 * au * af, lueur: 8 }); }
    }
  } });

  /* ════════════════════════════════════════════════════════════════════
     3. L'ENSEIGNEMENT : la chambre et la porte fermée, puis trois histoires
     ════════════════════════════════════════════════════════════════════ */
  const E = {};
  {
    E.enseigne = Q('Jésus a aussi enseigné'); E.secret = Q('Il demande de prier dans le secret'); E.cit = Q('Toi, quand tu pries'); E.entre = Q('entre dans ta chambre', 610);
    E.ferme = Q('ferme la porte', 610); E.prie = Q('et prie ton Père', 610); E.present = Q('présent dans le secret', 610); E.confiance = Q('Il demande de prier avec confiance');
    E.sait = Q('car le Père sait'); E.demande = Q('qu’on le lui demande', 620); E.histoires = Q('Et il raconte des histoires'); E.ami = Q('Un homme réveille son ami');
    E.leve = Q('et l’ami finit par se lever'); E.derange = Q('Si un ami dérangé'); E.combien = Q('combien plus Dieu'); E.donne = Q('Et Jésus dit ce que le Père donne');
    E.cit11 = Q('combien plus le Père du ciel'); E.esprit = Q('l’Esprit Saint à ceux', 649); E.veuve = Q('Une autre histoire montre'); E.revient = Q('qui revient sans cesse');
    E.justice = Q('jusqu’à obtenir justice'); E.decourager = Q('Jésus la raconte pour'); E.temple = Q('Une troisième histoire'); E.premier = Q('Le premier se félicite');
    E.second = Q('Le second, un collecteur'); E.distance = Q('se tient à distance', 670); E.cit18 = Q('Mon Dieu, prends pitié'); E.juste = Q('C’est lui que Dieu rend juste'); E.fin = FD('que Dieu rend juste', 670);
  }
  const CIT2 = {
    m66: { texte: '\u00ab\u00a0Toi, quand tu pries, entre dans ta chambre, ferme la porte, et prie ton P\u00e8re pr\u00e9sent dans le secret.\u00a0\u00bb', ref: 'Matthieu 6:6', apres: 612, x: 960, y: 125, taille: 46, largeur: 1450 },
    l1113: { texte: '\u00ab\u00a0combien plus le P\u00e8re du ciel donnera-t-il l\u2019Esprit Saint \u00e0 ceux qui le lui demandent\u00a0!\u00a0\u00bb', ref: 'Luc 11:13', apres: 647, x: 960, y: 108, taille: 46, largeur: 1450 },
    l1813: { texte: '\u00ab\u00a0Mon Dieu, prends piti\u00e9 du p\u00e9cheur que je suis\u00a0!\u00a0\u00bb', ref: 'Luc 18:13', apres: 674, x: 960, y: 108, taille: 46, largeur: 1600 },
  };

  /* Jésus enseigne, assis sur la pente, quelques disciples devant lui ; puis la maison et la chambre */
  F.scene({ id: 'j-chambre', t0: E.enseigne - 0.1, t1: E.histoires - 0.25, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    const a1 = 1 - lisse((t - E.secret + 0.2) / 0.7);
    if (a1 > 0) {
      ligne(c, bezier([[200, 760], [700, 700], [1200, 640], [1720, 600]], 30), { ep: 2, alpha: 0.6 * a1 });
      C.personne(c, 1200, 648, 230, 'assis', JESUS({ alpha: a1, sens: -1 }));
      [[760, 0], [880, 1], [1000, 2]].forEach(([x, i]) => C.personne(c, x, 700 - (x - 700) * 0.12, 210, 'assis', { ...HOMME({ alpha: a1 * 0.85 }), tetiere: i === 1 ? 'cheveux' : 'voile' }));
    }
    const a2 = lisse((t - E.secret) / 0.8);
    if (a2 <= 0) return;
    c.save(); c.globalAlpha *= a2;
    /* la maison, en coupe : la cour, la grande pièce, et au fond la petite pièce sans fenêtre */
    const sol = 770, x0 = 340, x1 = 1580, xc = 1150, haut = 400;
    ligne(c, [[180, sol], [1740, sol]], { ep: 2, alpha: 0.6 });
    forme(c, [[x0, sol], [x0, sol - haut], [x0 - 14, sol - haut], [x0 - 14, sol - haut - 22], [x1 + 14, sol - haut - 22], [x1 + 14, sol - haut], [x1, sol - haut], [x1, sol]], { ep: 2.2, remplir: false });
    forme(c, [[x0 + 12, sol - 6], [x0 + 12, sol - haut + 8], [x1 - 12, sol - haut + 8], [x1 - 12, sol - 6]], { ep: 1.2, alpha: 0.3, remplir: false });
    /* la porte d'entrée, ouverte sur la cour ; une fenêtre ; la lampe */
    forme(c, [[x0 - 3, sol], [x0 - 3, sol - 210], [x0 + 3, sol - 210], [x0 + 3, sol]], { ep: 1, alpha: 0.6, remplir: '#000' });
    forme(c, [[700, sol - 300], [760, sol - 300], [760, sol - 240], [700, sol - 240]], { ep: 1.5, alpha: 0.6 });
    /* la cloison et sa porte, qui se ferme */
    const fe = lisse((t - E.ferme) / 0.9);
    forme(c, [[xc - 7, sol - haut + 8], [xc + 7, sol - haut + 8], [xc + 7, sol - 240], [xc - 7, sol - 240]], { ep: 1.8 });
    const larg = 95 * (1 - fe);
    forme(c, [[xc, sol - 2], [xc, sol - 236], [xc + larg, sol - 236 + 30 * (1 - fe) * 0], [xc + larg, sol - 2]], { ep: 1.8, alpha: 0.9 });
    if (fe > 0.98) forme(c, [[xc - 7, sol - 240], [xc + 7, sol - 240], [xc + 7, sol], [xc - 7, sol]], { ep: 1.8 });
    /* la lumière du Père, présent dans le secret */
    const lp = lisse((t - E.present) / 1.5);
    /* la personne entre, ferme, s'agenouille ; puis ouvre les mains */
    const mJ = marcheSur(t, E.entre - 0.6, E.ferme - 0.1, 600, 1330, 230);
    const ag = lisse((t - E.prie) / 1.0), mo = lisse((t - E.confiance) / 1.2);
    let pose = t < E.ferme - 0.1 ? 'marche' : C.pose('debout', 'genoux', ag);
    if (mo > 0) pose = C.pose(C.POSES.genoux, { ...C.POSES.genoux, tete: 0.05, bp: [0.75, 1.5, 1.6], ba: [0.68, 1.45, 1.55] }, mo);
    if (lp > 0) C.source(c, 1420, sol - 260, 34, t, { force: 0.75 * lp, rayons: 0.5 * lp });
    const pp = C.personne(c, mJ.x, sol, 230, pose, HOMME({ marche: mJ.en ? mJ.phase : null }));
    /* « le Père sait… avant même qu'on le lui demande » : la lumière touche les mains, avant la demande */
    const rs = lisse((t - E.sait) / 1.2);
    if (rs > 0 && pp) { ligne(c, [[1420, sol - 260], [mix(1420, pp.main[0] + 8, rs), mix(sol - 260, pp.main[1], rs)]], { ep: 2.4, couleur: COUL.creme, alpha: 0.85, lueur: 10 }); if (rs > 0.95) lueur(c, pp.main[0] + 8, pp.main[1], 40, CREME_RGB, 0.5); }
    c.restore();
    const ac = fenetre(t, E.cit - 0.3, E.sait - 0.3, 0.5, 0.7);
    if (ac > 0) cite(c, t, CIT2.m66, ac);
    if (t > E.sait - 0.2) texte(c, 'le Père sait', 960, 150, { police: 'inter', poids: 500, taille: 40, couleur: COUL.creme, lueur: 10, alpha: lisse((t - E.sait) / 0.6) });
  } });

  /* ── les trois histoires, en triptyque ── */
  const PW = 560, PH = 470;
  const SLOTS = [[330, 455], [960, 455], [1590, 455]];
  const NOMS_P = ['l’ami au milieu de la nuit', 'la veuve et le juge', 'les deux hommes au Temple'];
  /* chaque panneau, dessiné dans son propre repère (0 → 560, 0 → 470), le sol à 420 */
  function panneauAmi(c, t) {
    etoiles(c, 0, 0, PW, 180, 40, 131, t, 0.7);
    const lev = lisse((t - E.leve) / 1.6), don = lisse((t - E.derange) / 1.0);
    /* la maison de l'ami, en coupe ; la porte dans le mur de gauche */
    const x0 = 250, x1 = 540, yb = 420, yh = 190;
    forme(c, [[x0, yb], [x0, yh], [x0 - 8, yh], [x0 - 8, yh - 12], [x1 + 8, yh - 12], [x1 + 8, yh], [x1, yh], [x1, yb]], { ep: 1.8, remplir: false });
    forme(c, [[x0 - 4, yb], [x0 - 4, yb - 120 * (1 - don)], [x0 + 4, yb - 120 * (1 - don)], [x0 + 4, yb]], { ep: 1.4, remplir: '#000' });
    forme(c, [[x0 - 4, yb - 120], [x0 - 4, yh + 2], [x0 + 4, yh + 2], [x0 + 4, yb - 120]], { ep: 1.4, remplir: '#000' });
    lampe(c, 500, 300, 16, t, lev); ligne(c, [[480, 300], [535, 300]], { ep: 1.2, alpha: 0.5 });
    /* la natte au sol, les enfants serrés contre leur père ; il se relève en passant par « assis » */
    forme(c, [[300, yb], [300, yb - 8], [530, yb - 8], [530, yb]], { ep: 1.2, alpha: 0.7 });
    C.personne(c, 470, yb - 8, 90, 'couche', { habit: 'robe', tetiere: 'longs', enfant: true, sens: -1, couleur: 'rgba(255,255,255,0.75)', lueur: 0 });
    C.personne(c, 430, yb - 8, 95, 'couche', { habit: 'robe', tetiere: 'cheveux', enfant: true, sens: -1, couleur: 'rgba(255,255,255,0.85)', lueur: 0 });
    const amiPose = lev < 0.5 ? C.pose('couche', P.assisSol, lev * 2) : lev < 1 ? C.pose(P.assisSol, 'debout', lev * 2 - 1) : C.pose('debout', P.tend, don);
    const xa = lev < 1 ? 380 : mix(380, 305, don);
    C.personne(c, xa, yb - 8 * (1 - lev), 150, amiPose, HOMME({ sens: -1 }));
    /* les trois pains passent d'une main à l'autre */
    if (don > 0.4) for (let k = 0; k < 3; k++) pain(c, 262, yb - 92 - k * 9, 15, { ep: 1.4, alpha: lisse((don - 0.4) / 0.4) });
    /* celui qui frappe */
    const pf = C.personne(c, 175, yb, 150, don > 0 ? C.pose(P.frappe, P.tend, don) : P.frappe, HOMME({ tetiere: 'cheveux' }));
    /* combien plus le Père : la lumière ; puis l'Esprit Saint, qui descend le long du rayon jusqu'à celui qui demande */
    const cp = lisse((t - E.combien) / 1.2);
    if (cp > 0) { C.source(c, 90, 70, 30, t, { force: cp * 0.9, rayons: cp }); ligne(c, [[90, 70], [mix(90, pf.coeur[0], cp), mix(70, pf.coeur[1], cp)]], { ep: 2, couleur: COUL.creme, alpha: 0.8 * cp, lueur: 8 }); }
    const es = lisse((t - E.esprit) / 1.4);
    if (es > 0) C.esprit(c, mix(90, pf.coeur[0], es), mix(80, pf.coeur[1] - 4, es), 34, t, { force: 1.3 });
    ligne(c, [[0, yb], [PW, yb]], { ep: 1.6, alpha: 0.6 });
  }
  function panneauVeuve(c, t) {
    const yb = 420;
    /* la porte de la ville, où siège le juge */
    forme(c, [[360, yb], [360, 150], [560, 150], [560, yb], [530, yb], [530, 240], ...ell(470, 240, 60, 50, 0, -Math.PI, 12), [410, yb]].map(p => p), { ep: 1.8, remplir: '#000' });
    for (let k = 0; k < 5; k++) ligne(c, [[360, 170 + k * 50], [560, 170 + k * 50]], { ep: 0.8, alpha: 0.25 });
    /* le juge, assis sur son siège, sur une estrade */
    forme(c, [[300, yb], [300, yb - 26], [470, yb - 26], [470, yb]], { ep: 1.6 });
    const ju = lisse((t - E.justice) / 1.0);
    C.personne(c, 380, yb - 26, 150, C.pose('assis', { ...C.POSES.assis, bp: [0.7, 1.4, 1.5] }, ju), HOMME({ sens: -1 }));
    /* la veuve : elle revient, encore et encore */
    const rv = entre(t, E.revient, E.justice);
    for (let k = 0; k < 4; k++) { const ak = lisse((rv - k * 0.22) / 0.2); if (ak > 0) C.personne(c, 60 + k * 32, yb, 140, 'mains', MARIE({ alpha: ak, couleur: `rgba(255,255,255,${0.2 + k * 0.06})`, lueur: 0 })); }
    C.personne(c, 230, yb, 140, 'mains', MARIE({ couleur: ju > 0.5 ? COUL.creme : COUL.blanc }));
    ligne(c, [[0, yb], [PW, yb]], { ep: 1.6, alpha: 0.6 });
  }
  function panneauTemple(c, t) {
    const yb = 420;
    /* le sanctuaire d'Hérode : une façade carrée, très haute (elle dépasse le cadre), plus large en haut
       qu'en bas, une grande entrée rectangulaire sans arc, et le large escalier qui y monte */
    const xf = 300, ym = 330;
    forme(c, [[xf - 20, -40], [xf - 20, 40], [xf, 40], [xf, ym], [PW + 20, ym], [PW + 20, -40]], { ep: 1.8 });
    forme(c, [[390, ym], [390, 60], [500, 60], [500, ym]], { ep: 1.6 });
    ligne(c, [[380, 52], [510, 52]], { ep: 1.4, alpha: 0.7 });
    for (const x of [330, 360, 530]) ligne(c, [[x, 50], [x, ym]], { ep: 1, alpha: 0.35 });
    for (let k = 0; k < 4; k++) ligne(c, [[xf - 20, 8 + k * 8], [PW + 20, 8 + k * 8]], { ep: 0.8, alpha: 0.3 });
    /* l'escalier, jusqu'au parvis */
    const marches = [[xf - 10, ym]]; for (let k = 0; k < 9; k++) { const y = ym + (k + 1) * 10, x = xf - 10 - (k + 1) * 9; marches.push([x + 9, y], [x, y]); }
    forme(c, marches.concat([[xf - 10 - 90, yb], [PW + 20, yb], [PW + 20, ym]]), { ep: 1.4 });
    const pr = lisse((t - E.premier) / 0.8), se = lisse((t - E.second) / 0.8), ju = lisse((t - E.cit18) / 1.0);
    /* le pharisien, debout en avant, la tête haute ; le collecteur d'impôts, loin derrière, la tête basse, la main sur la poitrine */
    C.personne(c, 175, yb, 112, P.fier, HOMME({ couleur: ju > 0.3 ? ATT : COUL.blanc, alpha: 1, lueur: pr * (1 - ju) * 6 }));
    const pc = C.personne(c, 45, yb, 108, 'poitrine', { habit: 'robe', tetiere: 'cheveux', barbe: true, couleur: ju > 0.5 ? COUL.creme : se > 0.5 ? COUL.blanc : ATT });
    if (ju > 0) { C.source(c, 150, 60, 28, t, { force: ju * 0.9, rayons: ju }); ligne(c, [[150, 60], [mix(150, pc.tete[0], ju), mix(60, pc.tete[1] - 8, ju)]], { ep: 2.2, couleur: COUL.creme, alpha: 0.85, lueur: 10 }); }
    ligne(c, [[0, yb], [PW, yb]], { ep: 1.6, alpha: 0.6 });
  }
  const PANNEAUX = [panneauAmi, panneauVeuve, panneauTemple];
  function panneau(c, i, cx, cy, sc, a, t, actif) {
    if (a <= 0) return;
    const cadre = [[0, 0], [PW - 30, 0], [PW, 30], [PW, PH], [0, PH]];
    c.save(); c.translate(cx - PW / 2 * sc, cy - PH / 2 * sc); c.scale(sc, sc);
    /* le fond du panneau reste plein, même pâli : il cache ce qui est derrière lui */
    forme(c, cadre, { trait: false, remplir: '#000' });
    c.globalAlpha *= a;
    forme(c, cadre, { ep: 1.6 / sc, alpha: actif ? 0.8 : 0.5, remplir: false });
    c.save(); c.beginPath(); c.moveTo(0, 0); cadre.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip();
    PANNEAUX[i](c, t);
    c.restore(); c.restore();
  }
  /* quand chaque histoire passe au centre, en grand, puis revient à sa place */
  const ACTIF = () => [[E.ami - 0.6, E.veuve - 0.35], [E.veuve - 0.2, E.temple - 0.3], [E.temple - 0.15, E.juste + 1.5]];
  F.scene({ id: 'j-histoires', t0: E.histoires - 0.25, t1: 683.5, fonduEntree: 0.5, fonduFin: 0.45, dessine(c, s) {
    const t = s.t, A = ACTIF();
    const ordre = [0, 1, 2].map(i => { const [a0, a1] = A[i]; const k = Math.min(lisse((t - a0) / 0.7), 1 - lisse((t - a1) / 0.7)); return { i, k }; }).sort((p, q) => p.k - q.k);
    const unActif = ordre.some(o => o.k > 0.01);
    for (const { i, k } of ordre) {
      const [sx, sy] = SLOTS[i], parait = lisse((t - E.histoires - i * 0.5) / 0.6);
      const cx = mix(sx, 960, k), cy = mix(sy, 560, k), sc = mix(1, 1.32, k);
      const a = parait * (unActif ? mix(0.22, 1, k) : 1);
      panneau(c, i, cx, cy, sc, a, t, k > 0.5);
      if (k < 0.5) texte(c, NOMS_P[i], sx, sy + PH / 2 + 52, { police: 'inter', poids: 500, taille: 32, alpha: parait * (unActif ? 0.35 : 0.9) * (1 - k * 2) });
    }
    let a;
    if ((a = fenetre(t, E.cit11 - 0.3, E.veuve - 0.4, 0.5, 0.6)) > 0) cite(c, t, CIT2.l1113, a);
    if ((a = fenetre(t, E.cit18 - 0.3, E.juste + 0.6, 0.5, 0.6)) > 0) cite(c, t, CIT2.l1813, a);
    if (t > E.decourager - 0.2 && t < E.temple) texte(c, 'sans se décourager', 960, 120, { police: 'inter', poids: 500, taille: 40, couleur: COUL.creme, lueur: 10, alpha: fenetre(t, E.decourager, E.temple - 0.6, 0.5, 0.5) });
  } });

  /* ════════════════════════════════════════════════════════════════════
     4. MARIE : l'Annonciation, le « oui », la Visitation, le Magnificat
     ════════════════════════════════════════════════════════════════════ */
  const V = {};
  {
    V.avant = Q('Avant même la naissance'); V.ange = Q('Quand l’ange lui annonce'); V.cit = Q('Voici la servante du Seigneur'); V.oui = Q('oui', 696);
    V.donner = Q('se donner tout entier à Dieu'); V.donne = Q('puisqu’il se donne'); V.visite = Q('Peu après, chez sa parente'); V.chante = Q('elle chante sa joie');
    V.magni = Q('Mon âme exalte'); V.fin = FD('mon Sauveur', 705); V.eglise = Q('Et l’Église naît dans la prière');
  }
  const CIT3 = {
    l138: { texte: '\u00ab\u00a0Voici la servante du Seigneur\u00a0; qu\u2019il m\u2019advienne selon ta parole.\u00a0\u00bb', ref: 'Luc 1:38', apres: 690, x: 960, y: 105, taille: 46, largeur: 1700 },
    l146: { texte: '\u00ab\u00a0Mon \u00e2me exalte le Seigneur, et mon esprit exulte en Dieu, mon Sauveur.\u00a0\u00bb', ref: 'Luc 1:46-47', apres: 706, x: 960, y: 105, taille: 46, largeur: 1750 },
  };
  F.scene({ id: 'j-annonciation', t0: 683.75, t1: V.visite - 0.35, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, sol = 770;
    /* la maison de Nazareth : le mur du fond, une fenêtre à gauche, d'où vient la lumière */
    ligne(c, [[260, sol], [1660, sol]], { ep: 2, alpha: 0.6 });
    ligne(c, [[380, sol], [380, 330], [1540, 330], [1540, sol]], { ep: 1.5, alpha: 0.25 });
    forme(c, [[470, 560], [470, 440], ...ell(520, 440, 50, 40, Math.PI, Math.PI * 2, 10), [570, 560]], { ep: 1.6, alpha: 0.7 });
    lampe(c, 1400, 560, 24, t, 1); ligne(c, [[1360, 560], [1470, 560]], { ep: 1.6, alpha: 0.5 });
    /* l'ange : une lumière blanche venue de côté, sans figure */
    const an = lisse((t - V.ange) / 1.6) * (1 - lisse((t - V.oui - 0.2) / 1.3));
    if (an > 0) {
      lueur(c, 520, 490, 420 * an, '255,255,255', 0.25 * an); lueur(c, 520, 490, 120, '255,255,255', 0.5 * an);
      c.save(); c.globalAlpha *= 0.18 * an; const g = c.createLinearGradient(520, 490, 1050, 700); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(520, 450); c.lineTo(1150, 560); c.lineTo(1150, 770); c.lineTo(520, 530); c.closePath(); c.fill(); c.restore();
    }
    /* Marie, à genoux ; au « oui », les mains croisées sur la poitrine, la tête inclinée */
    const fi = lisse((t - V.cit) / 1.4);
    const pose = C.pose({ ...C.POSES.genoux, tete: 0.25 }, { ...C.POSES.genoux, t: 0.06, tete: 0.5, bp: P.fiat.bp, ba: P.fiat.ba }, fi);
    const pm = C.personne(c, 1000, sol, 330, pose, MARIE({ sens: -1 }));
    if (t > V.oui - 0.1) texte(c, 'oui', 1000, 285, { police: 'inter', poids: 500, taille: 72, couleur: COUL.creme, lueur: 14, alpha: lisse((t - V.oui + 0.05) / 0.35) });
    /* se donner tout entier à Dieu, puisqu'il se donne tout entier à nous */
    const d1 = lisse((t - V.donner) / 1.3), d2 = lisse((t - V.donne) / 1.3);
    if (d1 > 0 || d2 > 0) C.source(c, 1300, 190, 50, t, { force: Math.max(d1, d2) });
    if (d1 > 0) ligne(c, [[pm.coeur[0], pm.coeur[1]], [mix(pm.coeur[0], 1290, d1), mix(pm.coeur[1], 205, d1)]], { ep: 2.6, couleur: COUL.creme, alpha: 0.9, lueur: 10 });
    if (d2 > 0) { c.save(); c.globalAlpha *= 0.34 * d2; const g = c.createLinearGradient(1300, 190, pm.tete[0], pm.tete[1]); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.2)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(1290, 200); c.lineTo(1315, 190); c.lineTo(mix(1300, pm.tete[0] + 90, d2), mix(190, sol, d2)); c.lineTo(mix(1300, pm.tete[0] - 90, d2), mix(190, sol, d2)); c.closePath(); c.fill(); c.restore(); }
    const ac = fenetre(t, V.cit - 0.3, V.donner - 0.4, 0.5, 0.6);
    if (ac > 0) cite(c, t, CIT3.l138, ac);
  } });
  F.scene({ id: 'j-visitation', t0: V.visite + 0.05, t1: V.eglise - 0.3, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    /* le pays des collines de Judée ; la maison d'Élisabeth */
    const solv = x => 720 - 60 * Math.sin(x / 520) - 25 * Math.sin(x / 210 + 1);
    const S = []; for (let x = 0; x <= 1920; x += 20) S.push([x, solv(x)]);
    ligne(c, LOINTAINS.map(p => [(p[0] + 2800) * 0.16, p[1] - 160]).filter(p => p[0] <= 1920), { ep: 1.2, alpha: 0.25 });
    forme(c, S.concat([[1920, 900], [0, 900]]), { trait: false }); ligne(c, S, { ep: 2, alpha: 0.6 });
    maison(c, 1380, solv(1500) + 4, 260, 210, { ep: 2, portex: 0.12 });
    olivier(c, 1780, solv(1780) + 3, 280, 12, { ep: 2, alpha: 0.8 });
    /* Marie marche vers elle ; Élisabeth sort à sa rencontre */
    const mm = marcheSur(t, V.visite, V.chante + 0.6, 200, 1110, 230), mg = lisse((t - V.magni) / 1.3);
    C.personne(c, mm.x, solv(mm.x), 230, mm.en ? 'marche' : C.pose('debout', 'orant', mg), MARIE({ marche: mm.en ? mm.phase : null, couleur: mg > 0.5 ? COUL.creme : COUL.blanc, lueur: 5 + mg * 6 }));
    const el = lisse((t - V.chante) / 1.2);
    C.personne(c, mix(1440, 1290, el), solv(mix(1440, 1290, el)), 220, C.pose({ ...C.POSES.debout, t: 0.14 }, { ...P.fiat, t: 0.16 }, mg), { habit: 'robe', tetiere: 'voile', sens: -1, alpha: el, marche: el > 0 && el < 1 ? t * 1.7 : null });
    if (t > V.visite + 0.3) { texte(c, 'MARIE', mm.x, Math.min(860, solv(mm.x) + 56), { police: 'mono', taille: 30, espace: 4, alpha: 0.75 * fenetre(t, V.visite + 0.5, V.magni, 0.6, 0.8) }); texte(c, 'ÉLISABETH', 1290, solv(1290) + 56, { police: 'mono', taille: 30, espace: 4, alpha: 0.75 * fenetre(t, V.chante + 0.4, V.magni, 0.6, 0.8) }); }
    const ac = fenetre(t, V.magni - 0.3, V.eglise - 0.6, 0.5, 0.5);
    if (ac > 0) cite(c, t, CIT3.l146, ac);
  } });

  /* ════════════════════════════════════════════════════════════════════
     5. L'ÉGLISE NAISSANTE : le Cénacle, la Pentecôte, Actes 2:42, le calice
     ════════════════════════════════════════════════════════════════════ */
  const W = {};
  {
    W.eglise = V.eglise; W.avantP = Q('Avant la Pentecôte'); W.coeur = Q('d’un même cœur', 715); W.marie = Q('pour prier avec Marie'); W.apresP = Q('Après la Pentecôte');
    W.chretiens = Q('les premiers chrétiens de Jérusalem'); W.cit = Q('étaient assidus'); W.ens = Q('l’enseignement des Apôtres', 725); W.comm = Q('la communion fraternelle', 725);
    W.frac = Q('la fraction du pain', 725); W.prieres = Q('et aux prières', 725); W.frac2 = Q('La fraction du pain, c’est'); W.messe = Q('plus anciens noms de la messe'); W.fin = FD('noms de la messe', 730);
  }
  const CIT4 = { a242: { texte: '\u00ab\u00a0\u00e9taient assidus \u00e0 l\u2019enseignement des Ap\u00f4tres et \u00e0 la communion fraternelle, \u00e0 la fraction du pain et aux pri\u00e8res.\u00a0\u00bb', ref: 'Actes 2:42', apres: 725, x: 960, y: 125, taille: 46, largeur: 1500 } };
  /* le Cénacle : onze apôtres et Marie, d'un même cœur ; puis la Pentecôte, « comme du feu » */
  F.scene({ id: 'j-cenacle', t0: W.eglise - 0.15, t1: W.cit - 0.55, fonduEntree: 0.6, fonduFin: 0.45, dessine(c, s) {
    const t = s.t, sol = 700;
    /* la salle haute, la même qu'au dernier repas */
    forme(c, [[240, sol + 40], [240, 260], [222, 260], [222, 236], [1698, 236], [1698, 260], [1680, 260], [1680, sol + 40]], { ep: 2, remplir: false });
    forme(c, [[240, sol], [1680, sol], [1680, sol + 16], [240, sol + 16]], { ep: 2 });
    forme(c, [[254, sol - 6], [254, 272], [1666, 272], [1666, sol - 6]], { ep: 1.2, alpha: 0.3, remplir: false });
    lampe(c, 330, sol - 4, 24, t, 1); lampe(c, 1560, sol - 4, 24, t, 1);
    const poses = ['jointes', 'orant', 'jointes', 'genoux', 'jointes', 'orant'];
    /* Marie au milieu ; cinq apôtres à sa gauche, six à sa droite, tournés vers elle */
    const pos = [960]; for (let k = 1; k <= 5; k++) pos.push(960 - 70 - 100 * k); for (let k = 1; k <= 6; k++) pos.push(960 + 60 + 95 * k);
    const tetes = [];
    pos.forEach((x, i) => { const marie = i === 0; const r = C.personne(c, x, sol, marie ? 215 : 230 - (i % 2) * 6, marie ? 'jointes' : poses[i % 6], marie ? MARIE({ lueur: 3 }) : { ...HOMME({ alpha: 0.88, lueur: 0 }), tetiere: i % 4 === 1 ? 'cheveux' : 'voile', sens: x < 960 ? 1 : -1 }); tetes.push(r.tete); });
    /* d'un même cœur */
    const co = lisse((t - W.coeur) / 1.1) * (1 - lisse((t - W.apresP) / 0.8));
    if (co > 0) C.coeur(c, 960, 360, 46, co, { allume: co, t, battement: true });
    if (t > W.marie - 0.2) texte(c, 'MARIE', 960, sol + 64, { police: 'mono', taille: 30, espace: 4, alpha: 0.75 * lisse((t - W.marie) / 0.5) });
    /* la Pentecôte : un souffle de lumière, et une petite flamme sur chacun */
    const pe = lisse((t - W.apresP) / 0.9);
    if (pe > 0) {
      lueur(c, 960, 300, 900, CREME_RGB, 0.12 * pe * (1.4 - pe * 0.4));
      /* toutes les flammes en un seul tracé, posé avec une seule lueur */
      c.save(); c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 10; c.beginPath();
      tetes.forEach(([x, y], i) => { const fl = 1 + 0.15 * Math.sin(t * 8 + i), fy = y - 46, h = 26 * fl * lisse((pe - i * 0.03) / 0.5);
        if (h > 0) { const f = bezier([[x - 8, fy], [x - 11, fy - h * 0.4], [x - 1, fy - h * 0.7], [x + 1, fy - h], [x + 4, fy - h * 0.6], [x + 10, fy - h * 0.3], [x + 7, fy]], 6); c.moveTo(f[0][0], f[0][1]); f.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); } });
      c.fill(); c.restore();
    }
  } });
  /* Actes 2:42 : quatre choses, chacune s'allume à son mot ; puis le pain rompu devient le calice */
  const EMB = ['l’enseignement des Apôtres', 'la communion fraternelle', 'la fraction du pain', 'les prières'];
  W.noms = Q('noms de', 736);
  /* une galette ronde, rompue en deux : la cassure en dents de scie entre les deux moitiés */
  function galette(c, x, y, r, ecart, o = {}) {
    const cass = []; for (let k = 0; k <= 8; k++) cass.push([((k % 2) - 0.5) * r * 0.12, -r * 0.42 + k / 8 * r * 0.84]);
    for (const sg of [-1, 1]) {
      const bord = []; for (let k = 0; k <= 16; k++) { const q = -Math.PI / 2 + sg * k / 16 * Math.PI; bord.push([x + sg * ecart + Math.cos(q) * r * (sg > 0 ? 1 : -1) * -1 * -1, y + Math.sin(q) * r * 0.42]); }
      const pts = bord.map(([u, v]) => [x + sg * ecart + Math.abs(u - x - sg * ecart) * sg, v]).concat(cass.slice().reverse().map(([u, v]) => [x + sg * ecart + u, y + v]));
      forme(c, pts, { ep: o.ep || 2.2, couleur: o.couleur, alpha: o.alpha });
      ligne(c, ell(x + sg * (ecart + r * 0.45), y - r * 0.05, r * 0.28, r * 0.1, Math.PI * 1.1, Math.PI * 1.9, 8), { ep: 1.2, alpha: 0.45 * (o.alpha == null ? 1 : o.alpha), couleur: o.couleur });
    }
  }
  F.scene({ id: 'j-actes', t0: W.cit - 0.1, t1: W.fin - 0.25, fonduEntree: 0.5, fonduFin: 0.55, dessine(c, s) {
    const t = s.t, T4 = [W.ens, W.comm, W.frac, W.prieres], y = 600;
    const fin = lisse((t - W.frac2) / 0.9);
    const X = [300, 740, 1180, 1620];
    const actif = T4.reduce((k, ti, i) => (t >= ti - 0.1 ? i : k), -1);
    for (let i = 0; i < 4; i++) {
      const a = lisse((t - T4[i] + 0.6) / 0.6) * (1 - fin), on = actif === i && t < W.frac2, coul = on ? COUL.creme : COUL.blanc;
      if (a <= 0) continue;
      const x = X[i];
      c.save(); c.globalAlpha *= a;
      if (i === 0) { /* l'apôtre qui enseigne, le rouleau en main, tourné vers deux auditeurs assis */
        const pa = C.personne(c, x - 80, y, 215, P.enseigne, { ...HOMME({ couleur: coul }) });
        forme(c, [[pa.main2[0] - 4, pa.main2[1] - 26], [pa.main2[0] + 34, pa.main2[1] - 26], [pa.main2[0] + 34, pa.main2[1] + 14], [pa.main2[0] - 4, pa.main2[1] + 14]], { ep: 1.4, couleur: coul });
        ligne(c, [[pa.main2[0] - 6, pa.main2[1] - 30], [pa.main2[0] - 6, pa.main2[1] + 18]], { ep: 2.4, couleur: coul }); ligne(c, [[pa.main2[0] + 36, pa.main2[1] - 30], [pa.main2[0] + 36, pa.main2[1] + 18]], { ep: 2.4, couleur: coul });
        C.personne(c, x + 60, y, 185, 'assis', { habit: 'robe', tetiere: 'voile', sens: -1, couleur: coul, lueur: 2 });
        C.personne(c, x + 150, y, 180, 'assis', { habit: 'robe', tetiere: 'cheveux', barbe: true, sens: -1, couleur: coul, lueur: 2 });
      }
      if (i === 1) { /* la communion fraternelle : trois frères qui partagent, les mains données */
        C.personne(c, x - 95, y, 205, P.tend, { ...HOMME({ couleur: coul }) });
        C.personne(c, x + 5, y, 195, 'mains', { habit: 'robe', tetiere: 'voile', sens: -1, couleur: coul, lueur: 2 });
        C.personne(c, x + 100, y, 200, P.tend, { ...HOMME({ couleur: coul, tetiere: 'cheveux' }), sens: -1 });
      }
      if (i === 2 && t < W.frac2) galette(c, x, y - 70, 62, 12, { couleur: coul });
      if (i === 3) { C.personne(c, x - 50, y, 205, 'orant', { habit: 'robe', tetiere: 'cheveux', barbe: true, couleur: coul, lueur: 2 }); C.personne(c, x + 50, y, 195, 'jointes', MARIE({ couleur: coul })); }
      c.restore();
      const lg = EMB[i].length > 20 ? EMB[i].split(' ').reduce((L, m) => { const l = L[L.length - 1]; if ((l + ' ' + m).length > 15 && l) L.push(m); else L[L.length - 1] = l ? l + ' ' + m : m; return L; }, ['']) : [EMB[i]];
      lg.forEach((l, k) => texte(c, l, x, y + 60 + k * 38, { police: 'inter', poids: 500, taille: 32, couleur: coul, lueur: on ? 10 : 0, alpha: a * (on ? 1 : 0.8) }));
    }
    /* « la fraction du pain, c'est l'un des plus anciens noms de la messe » : la galette monte au centre,
       ses moitiés se rejoignent en hostie au-dessus du calice */
    if (t > W.frac2 - 0.2) {
      const u = lisse((t - W.frac2) / 1.0), hx = mix(X[2], 960, u), hy = mix(y - 70, 640 - 260 * 1.32, u);
      const joint = lisse((t - W.frac2 - 0.6) / 0.6), ap = 1 - lisse((t - W.frac2 - 1.15) / 0.35);
      if (ap > 0) galette(c, hx, hy, mix(62, 52, u), 12 * (1 - joint), { couleur: COUL.creme, alpha: ap });
      C.calice(c, 960, 640, 260, lisse((t - W.frac2 - 0.1) / 1.2), { hostie: lisse((t - W.frac2 - 1.1) / 0.35), lumiere: lisse((t - W.frac2 - 1.3) / 0.8) });
      texte(c, 'la messe', 960, 728, { police: 'inter', poids: 500, taille: 42, couleur: COUL.creme, lueur: 12, alpha: lisse((t - W.noms + 0.1) / 0.35) });
    }
    const ac = fenetre(t, W.cit - 0.3, W.frac2 - 0.2, 0.5, 0.7);
    if (ac > 0) cite(c, t, CIT4.a242, ac);
  } });
})();
