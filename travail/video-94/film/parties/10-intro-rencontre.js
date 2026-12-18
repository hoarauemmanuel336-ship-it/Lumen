/* ════════════════════════════════════════════════════════════════════
   MAIN 1 · Introduction et « Une rencontre » (vidéo 94, La prière),
   de 0 à 299,0 s.
   L'introduction naît du noir sur la voix ; « Une rencontre » commence
   après son titre (80,18 s) et s'éteint vers le noir avant le titre de
   « L'école d'Israël » (299,08 s).
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, doux, fenetre, entre, texte, trace, bezier, lueur, COUL, CREME_RGB } = F;
  const Q = (p, a) => F.quand(p, a), FD = (p, a) => F.finDe(p, a);
  const ATT = COUL.attenue;

  /* ── outils ── */
  /* une étiquette en petites capitales (JetBrains Mono) */
  const etiquette = (c, s, x, y, o = {}) => texte(c, s, x, y, { police: 'mono', taille: o.taille || 24, espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: o.alpha == null ? 1 : o.alpha, align: o.align });
  /* un nom ou un mot clé (Inter) */
  const mot = (c, s, x, y, o = {}) => texte(c, s, x, y, { police: 'inter', poids: o.poids || 500, taille: o.taille || 40, couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 1 : o.alpha, align: o.align, lueur: o.lueur, prog: o.prog });
  /* une ligne de sol */
  const sol = (c, x0, x1, y, prog = 1, a = 0.5) => trace(c, [[x0, y], [x1, y]], prog, { epaisseur: 1.6, alpha: a, lueur: 0 });
  /* la géométrie d'une personne sans la dessiner (une toile d'un pixel reçoit le dessin) */
  const TOILE0 = document.createElement('canvas'); TOILE0.width = TOILE0.height = 1; const C0 = TOILE0.getContext('2d');
  const geo = (x, y, h, pose, o = {}) => C.personne(C0, x, y, h, pose, { ...o, alpha: 1, jesus: false });
  /* passe d'une pose à une autre par étapes : [[t, pose], …] */
  function poses(t, cles) {
    if (t <= cles[0][0]) return P(cles[0][1]);
    for (let i = 1; i < cles.length; i++) if (t < cles[i][0]) {
      const [ta, a] = cles[i - 1], [tb, b] = cles[i]; return C.pose(P(a), P(b), lisse((t - ta) / Math.max(1e-6, tb - ta)));
    }
    return P(cles[cles.length - 1][1]);
  }
  const P = p => typeof p === 'string' ? C.POSES[p] : p;
  /* bras par cinématique inverse : la main (le poignet) va au point (tx, ty),
     en unités de taille, mesuré depuis l'épaule ; le coude descend */
  function bras(tx, ty, haut = false) {
    const a = C.L.bras, b = C.L.avb, d = clamp(Math.hypot(tx, ty), 0.02, (a + b) * 0.999);
    const th = Math.atan2(tx, ty), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const s1 = th + k, s2 = th - k;
    const e1 = [Math.sin(s1) * a, Math.cos(s1) * a], e2 = [Math.sin(s2) * a, Math.cos(s2) * a];
    const sh = (haut ? e1[1] < e2[1] : e1[1] > e2[1]) ? s1 : s2, e = [Math.sin(sh) * a, Math.cos(sh) * a];
    const fa = Math.atan2(tx - e[0], ty - e[1]);
    return [sh, fa, fa];
  }
  /* une pose donnée par sa base et la main proche placée par cinématique inverse */
  const avecBras = (base, cible, haut) => ({ ...P(base), bp: bras(cible[0], cible[1], haut) });
  /* déroule les angles pour qu'une interpolation ne fasse pas le tour par l'autre côté */
  function suite(liste) { for (let i = 1; i < liste.length; i++) { const A = liste[i - 1][1].bp, B = liste[i][1].bp; if (!A || !B) continue; liste[i][1] = { ...liste[i][1], bp: B.map((v, k) => { let w = v; while (w - A[k] > Math.PI) w -= 2 * Math.PI; while (A[k] - w > Math.PI) w += 2 * Math.PI; return w; }) }; } return liste; }
  /* une lueur sur une petite toile : on dessine sans ombre, puis on pose avec une seule ombre */
  const MOD = 'moderne';

  /* ═════════════════ INTRODUCTION ═════════════════ */

  /* ── 1. Trois gestes d'aujourd'hui (0 → 10,4) ── */
  const t_merci = Q('Un merci soufflé', 1.5), t_souffle = Q('soufflé', 1.5), t_bonne = Q('bonne nouvelle', 2.5);
  const t_secours = Q('un appel au secours', 3), t_croix = Q('un signe de croix', 6), t_dormir = Q('dormir', 7);
  const t_beaucoup = Q('Beaucoup prient', 8);
  /* le signe de croix : front, poitrine, épaule gauche (la plus loin), épaule droite */
  const ASSIS_LIT = { ...C.POSES.assis, siege: 0, tete: 0.18 };
  const CROIX = suite([
    [t_croix - 0.5, ASSIS_LIT],
    [t_croix - 0.1, avecBras(ASSIS_LIT, [0.1, 0.2])],
    [t_croix + 0.2, avecBras(ASSIS_LIT, [0.11, -0.05], true)],
    [t_croix + 0.55, avecBras(ASSIS_LIT, [0.11, -0.05], true)],
    [t_croix + 0.95, avecBras(ASSIS_LIT, [0.13, 0.12])],
    [t_croix + 1.3, avecBras(ASSIS_LIT, [0.13, 0.12])],
    [t_croix + 1.65, avecBras(ASSIS_LIT, [0.06, 0.07])],
    [t_croix + 1.9, avecBras(ASSIS_LIT, [0.06, 0.07])],
    [t_croix + 2.2, avecBras(ASSIS_LIT, [0.1, 0.09])],
    [t_croix + 2.45, avecBras(ASSIS_LIT, [0.1, 0.09])],
    [t_croix + 2.8, avecBras(ASSIS_LIT, [0.12, 0.2])],
    [t_croix + 3.2, ASSIS_LIT],
  ]);
  /* le merci : le téléphone devant les yeux, puis la tête se relève et la main se pose sur la poitrine */
  const TEL = { ...C.POSES.debout, tete: 0.45, bp: bras(0.13, 0.03) };
  const MERCI = { ...C.POSES.debout, tete: -0.22, bp: [0.05, 2.75, 3.4], ba: bras(0.05, 0.28) };
  /* l'appel au secours : assis, penché, les mains serrées contre le front */
  const SECOURS = { ...C.POSES.assis, siege: 0, t: 0.5, tete: 0.5, bp: [0.95, 2.55, 2.75], ba: [0.9, 2.5, 2.7] };

  function chaises(c, x, y, h, n, a) {
    /* une rangée de sièges de salle d'attente sur une poutre, vue de côté : le siège du premier plan seul se lit */
    const sh = h * 0.26, w = h * 0.26;
    c.save(); c.globalAlpha *= a;
    for (let k = n - 1; k >= 0; k--) {
      const dx = -k * w * 0.18, dy = -k * h * 0.012, al = k ? 0.45 : 1;
      const xx = x + dx, yy = y + dy;
      trace(c, [[xx - w * 0.55, yy - sh], [xx + w * 0.45, yy - sh]], 1, { epaisseur: 3, alpha: al, lueur: 0 });
      trace(c, [[xx - w * 0.55, yy - sh], [xx - w * 0.62, yy - sh - h * 0.3]], 1, { epaisseur: 3, alpha: al, lueur: 0 });
      if (!k) { trace(c, [[xx - w * 0.4, yy - sh], [xx - w * 0.45, yy]], 1, { epaisseur: 2, alpha: 0.8, lueur: 0 }); trace(c, [[xx + w * 0.35, yy - sh], [xx + w * 0.4, yy]], 1, { epaisseur: 2, alpha: 0.8, lueur: 0 }); }
    }
    c.restore();
  }
  function lit(c, x, y, h, a, mh) {
    /* un lit vu de côté : la tête à gauche (tête de lit, oreiller), le pied à droite ; matelas à la hauteur d'un siège */
    const L = h * 1.2, x0 = x - L, x1 = x;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = '#000'; c.fillRect(x0, y - mh - h * 0.03, L, mh);
    trace(c, [[x0, y - mh], [x1, y - mh], [x1, y - mh + h * 0.11], [x0, y - mh + h * 0.11]], 1, { epaisseur: 2.2, lueur: 4, ferme: true });
    trace(c, [[x0, y - mh + h * 0.11], [x0, y]], 1, { epaisseur: 2.2, lueur: 0 }); trace(c, [[x1 - h * 0.02, y - mh + h * 0.11], [x1 - h * 0.02, y]], 1, { epaisseur: 2.2, lueur: 0 });
    trace(c, [[x0, y], [x0, y - mh - h * 0.28], [x0 + h * 0.05, y - mh - h * 0.28], [x0 + h * 0.05, y - mh]], 1, { epaisseur: 2.2, lueur: 4 });
    trace(c, bezier([[x0 + h * 0.08, y - mh], [x0 + h * 0.06, y - mh - h * 0.09], [x0 + h * 0.3, y - mh - h * 0.09], [x0 + h * 0.3, y - mh]], 14), 1, { epaisseur: 1.8, alpha: 0.8, lueur: 0 });
    /* la couverture, repliée */
    trace(c, [[x0 + h * 0.36, y - mh - h * 0.015], [x1 - h * 0.06, y - mh - h * 0.015], [x1 - h * 0.02, y - mh + h * 0.13]], 1, { epaisseur: 1.4, alpha: 0.55, lueur: 0 });
    /* la table de chevet et sa lampe */
    const tx = x0 - h * 0.28;
    trace(c, [[tx - h * 0.12, y], [tx - h * 0.12, y - h * 0.3], [tx + h * 0.12, y - h * 0.3], [tx + h * 0.12, y]], 1, { epaisseur: 2, lueur: 0 });
    trace(c, [[tx, y - h * 0.3], [tx, y - h * 0.46]], 1, { epaisseur: 2, lueur: 0 });
    trace(c, [[tx - h * 0.1, y - h * 0.44], [tx - h * 0.06, y - h * 0.56], [tx + h * 0.06, y - h * 0.56], [tx + h * 0.1, y - h * 0.44]], 1, { epaisseur: 2, lueur: 6, ferme: true });
    lueur(c, tx, y - h * 0.42, h * 0.5, '255,240,210', 0.18);
    c.restore();
  }
  function telephone(c, m, h, a, lu) {
    const w = h * 0.035, hh = h * 0.07;
    c.save(); c.globalAlpha *= a; c.translate(m[0] + h * 0.005, m[1] - hh * 0.35); c.rotate(-0.35);
    if (lu > 0) lueur(c, 0, 0, h * 0.12, '255,255,255', 0.35 * lu);
    c.fillStyle = '#000'; c.fillRect(-w / 2, -hh / 2, w, hh);
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(-w / 2, -hh / 2, w, hh);
    c.globalAlpha *= 0.4 + 0.5 * lu; c.fillStyle = '#fff'; c.fillRect(-w / 2 + 2.5, -hh / 2 + 4, w - 5, hh - 8);
    c.restore();
  }
  /* un souffle de prière qui monte : quelques traits légers */
  function souffle(c, x, y, h, t, u, coul = COUL.creme) {
    if (u <= 0) return;
    for (let k = 0; k < 3; k++) {
      const ph = clamp(u * 1.2 - k * 0.18), pts = [];
      for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([x + h * 0.04 * k + Math.sin(v * 5 + k + t * 2) * h * 0.02, y - v * h * 0.28]); }
      trace(c, pts, ph, { epaisseur: 1.6, couleur: coul, alpha: 0.7 * (1 - clamp((u - 1.2) / 0.6)), lueur: 6 });
    }
  }

  F.scene({ id: 'i1-gestes', t0: 0, t1: t_beaucoup - 0.2, fonduEntree: 0.01, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, H = 250, Y = 640, X = [380, 960, 1540];
    /* le recul vers la ville : les trois scènes s'éloignent */
    const recul = lisse(entre(t, t_beaucoup - 0.5, t_beaucoup + 1)); const z = mix(1, 0.72, recul);
    c.save(); c.translate(960, 470); c.scale(z, z); c.translate(-960, -470);
    /* le sol naît du noir */
    const ap = (t0) => lisse(entre(t, t0, t0 + 0.6));
    X.forEach((x, i) => sol(c, x - 220, x + 220, Y, sortie(entre(t, 0.15 + i * 0.25, 1.4 + i * 0.25)), 0.45));
    /* 1. le merci */
    const a1 = ap(t_merci - 0.4);
    if (a1 > 0) {
      const u = lisse(entre(t, t_souffle + 0.2, t_bonne + 0.4));
      const pose = C.pose(TEL, MERCI, u);
      const p = C.personne(c, X[0] - 20, Y, H, pose, { habit: MOD, tetiere: 'cheveux', alpha: a1 });
      if (u < 0.6) telephone(c, p.main, H, a1 * (1 - u / 0.6), lisse(entre(t, t_merci, t_merci + 0.4)));
      else { const g = geo(X[0] - 20, Y, H, pose, { habit: MOD }); telephone(c, g.main2, H, a1 * lisse((u - 0.6) / 0.4) * 0.9, 0.3); }
      souffle(c, p.tete[0] + 20, p.tete[1] - 20, H, t, entre(t, t_bonne, t_bonne + 1.4) * 1.5);
      etiquette(c, 'MERCI', X[0], Y + 60, { alpha: a1 * 0.8, couleur: ATT });
    }
    /* 2. l'appel au secours */
    const a2 = ap(t_secours - 0.3);
    if (a2 > 0) {
      chaises(c, X[1] + 8, Y, H, 3, a2);
      const p = C.personne(c, X[1] + 10, Y, H, SECOURS, { habit: MOD, tetiere: 'longs', alpha: a2 });
      /* une horloge au mur */
      const hx = X[1] + 130, hy = Y - H * 0.95;
      c.save(); c.globalAlpha *= a2; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, 24, 0, Math.PI * 2); c.stroke();
      const ang = t * 0.5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.sin(ang) * 18, hy - Math.cos(ang) * 18); c.moveTo(hx, hy); c.lineTo(hx + 11, hy - 4); c.stroke(); c.restore();
      souffle(c, p.tete[0] + 10, p.tete[1] - 30, H, t, entre(t, t_secours + 0.6, t_secours + 2) * 1.5);
      etiquette(c, 'AU SECOURS', X[1], Y + 60, { alpha: a2 * 0.8, couleur: ATT });
    }
    /* 3. le signe de croix avant de dormir */
    const a3 = ap(t_croix - 0.6);
    if (a3 > 0) {
      /* la personne assise au pied du lit : la hanche sur le matelas, les jambes au-delà */
      const PX = X[2] + 40, hy = geo(PX, Y, H, ASSIS_LIT, { habit: MOD }).hanche[1];
      lit(c, PX + H * 0.1, Y, H, a3, Y - hy - H * 0.06);
      const pose = poses(t, CROIX);
      C.personne(c, PX, Y, H, pose, { habit: MOD, tetiere: 'cheveux', alpha: a3 });
      etiquette(c, 'AVANT DE DORMIR', X[2], Y + 60, { alpha: a3 * 0.8, couleur: ATT });
    }
    c.restore();
  } });

  /* ── 2. Beaucoup prient chaque jour : une ville la nuit (9,7 → 21,9) ── */
  const t_enfance = Q('l’enfance', 11), t_leurs = Q('avec les leurs', 12.5), t_eglise = Q('à l’église ou', 14), t_chambre = Q('au fond de leur chambre', 15);
  const t_priere1 = Q('dans la prière que la foi', 17), t_vivante = Q('vivante', 18), t_cate = Q('Le Catéchisme de l’Église', 20);
  /* les fenêtres de l'immeuble : [colonne, rangée, scène, instant] */
  const FEN = [[0, 1, 'enfant', t_enfance], [2, 0, 'mains', t_leurs], [1, 2, 'genoux', t_chambre], [3, 1, 'assise', t_chambre + 0.35]];
  F.scene({ id: 'i2-ville', t0: t_beaucoup + 0.1, t1: t_cate - 0.2, fonduEntree: 1.0, fonduFin: 0.8, dessine(c, s) {
    const t = s.t, Y = 790, ap = (t0, d = 0.7) => lisse(entre(t, t0, t0 + d));
    const z = mix(1.18, 1, sortie(entre(t, t_beaucoup - 0.5, t_beaucoup + 2.5)));
    c.save(); c.translate(960, 500); c.scale(z, z); c.translate(-960, -500);
    /* le ciel : quelques étoiles */
    const rnd = C.graine(5);
    c.save(); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = rnd() * 1920, y = rnd() * 330, r = 0.7 + rnd() * 1.3; c.globalAlpha = (0.25 + rnd() * 0.5) * (0.8 + 0.2 * Math.sin(t * 1.3 + i)); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } c.restore();
    sol(c, 60, 1860, Y, 1, 0.5);
    const tr = (pts, o = {}) => trace(c, pts, 1, { epaisseur: o.e || 2, alpha: o.a == null ? 0.85 : o.a, lueur: o.l == null ? 4 : o.l, ferme: o.f });
    /* L'ÉGLISE, à gauche, vue de côté : le clocher, la nef, ses fenêtres hautes ; elle s'ouvre à « à l'église » */
    const eg = ap(t_eglise - 0.2, 0.9);
    const ex0 = 170, ex1 = 820, mur = Y - 250, toit = Y - 360;
    c.save(); c.fillStyle = '#000'; c.fillRect(ex0, mur, ex1 - ex0, 250); c.restore();
    tr([[ex0, Y], [ex0, mur - 0], [ex0 + 20, mur], [ex1 - 20, mur], [ex1, mur], [ex1, Y]]);
    tr([[ex0 + 120, mur], [ex0 + 260, toit + 40], [ex1, toit + 40], [ex1, mur]], { a: 0.7 });
    /* le clocher, sa flèche, sa croix */
    tr([[ex0, Y], [ex0, Y - 470], [ex0 + 120, Y - 470], [ex0 + 120, mur]]);
    tr([[ex0 - 6, Y - 470], [ex0 + 60, Y - 600], [ex0 + 126, Y - 470]]);
    tr([[ex0 + 60, Y - 600], [ex0 + 60, Y - 650]]); tr([[ex0 + 44, Y - 632], [ex0 + 76, Y - 632]]);
    tr(bezier([[ex0 + 40, Y - 360], [ex0 + 40, Y - 400], [ex0 + 80, Y - 400], [ex0 + 80, Y - 360]], 10).concat([[ex0 + 80, Y - 300], [ex0 + 40, Y - 300], [ex0 + 40, Y - 360]]), { a: 0.6, l: 0 });
    /* la porte */
    tr(bezier([[ex0 + 30, Y], [ex0 + 30, Y - 120], [ex0 + 90, Y - 120], [ex0 + 90, Y]], 12), { a: 0.7, l: 0 });
    /* l'intérieur de la nef : l'autel et sa croix au fond (à droite), les bancs, les priants à genoux tournés vers l'autel */
    const nx0 = ex0 + 150, nx1 = ex1 - 30;
    if (eg > 0) {
      c.save(); c.globalAlpha *= eg;
      lueur(c, (nx0 + nx1) / 2, Y - 110, 360, '255,240,210', 0.13);
      c.fillStyle = 'rgba(255,255,255,0.045)'; c.fillRect(nx0, mur + 14, nx1 - nx0, Y - mur - 14);
      tr([[nx1 - 60, Y], [nx1 - 60, Y - 70], [nx1 - 10, Y - 70], [nx1 - 10, Y]], { a: 0.8 });
      tr([[nx1 - 35, Y - 70], [nx1 - 35, Y - 150]]); tr([[nx1 - 52, Y - 128], [nx1 - 18, Y - 128]]);
      for (let k = 0; k < 4; k++) { const bx = nx0 + 40 + k * 105; tr([[bx, Y - 34], [bx + 70, Y - 34]], { a: 0.6, l: 0, e: 2.5 }); tr([[bx + 4, Y - 34], [bx + 4, Y]], { a: 0.5, l: 0 }); tr([[bx + 66, Y - 34], [bx + 66, Y]], { a: 0.5, l: 0 }); tr([[bx, Y - 34], [bx - 8, Y - 80]], { a: 0.6, l: 0, e: 2.5 }); }
      const pr = [[nx0 + 105, 'genoux', 'cheveux'], [nx0 + 210, 'genoux', 'longs'], [nx0 + 315, 'genoux', 'cheveux'], [nx0 + 420, 'genoux', 'longs']];
      pr.forEach(([px, po, te], k) => { const p = C.personne(c, px, Y, 96, po, { habit: MOD, tetiere: te, alpha: ap(t_eglise + k * 0.15, 0.5), lueur: 3 }); if (p) coeurs.push([p.coeur, 5]); });
      c.restore();
    } else coeurs.length = 0;
    /* les hautes fenêtres de la nef (devant l'intérieur, elles s'effacent quand il s'ouvre) */
    for (let k = 0; k < 4; k++) { const fx = nx0 + 50 + k * 140; c.save(); c.globalAlpha *= 1 - eg * 0.85; tr(bezier([[fx, mur + 150], [fx, mur + 60], [fx + 50, mur + 60], [fx + 50, mur + 150]], 10).concat([[fx + 50, mur + 190], [fx, mur + 190], [fx, mur + 150]]), { a: 0.6, l: 0 }); c.restore(); }
    /* L'IMMEUBLE, à droite : trois étages de quatre fenêtres ; on prie derrière certaines */
    const ix0 = 1020, ix1 = 1780, itop = Y - 540, fw = 130, fh = 130;
    c.save(); c.fillStyle = '#000'; c.fillRect(ix0, itop, ix1 - ix0, Y - itop); c.restore();
    tr([[ix0, Y], [ix0, itop], [ix1, itop], [ix1, Y]]); tr([[ix0 - 14, itop], [ix1 + 14, itop]], { a: 0.6, l: 0 });
    tr([[1465, Y], [1465, Y - 140], [1535, Y - 140], [1535, Y]], { a: 0.6, l: 0 });
    const fen = (ci, ri) => [ix0 + 50 + ci * 180, itop + 40 + ri * 170];
    for (let ci = 0; ci < 4; ci++) for (let ri = 0; ri < 3; ri++) {
      if (ri === 2 && ci === 2) continue;
      const [fx, fy] = fen(ci, ri), f = FEN.find(q => q[0] === ci && q[1] === ri), al = f ? ap(f[3] - 0.1, 0.6) : 0;
      if (al > 0) { c.save(); c.globalAlpha *= al; c.fillStyle = 'rgba(255,244,220,0.09)'; c.fillRect(fx, fy, fw, fh); lueur(c, fx + fw / 2, fy + fh / 2, 140, '255,240,210', 0.12); c.restore(); }
      tr([[fx, fy], [fx + fw, fy], [fx + fw, fy + fh], [fx, fy + fh]], { a: 0.55 + 0.35 * al, l: al ? 5 : 0, f: true, e: 1.8 });
      if (f && al > 0) {
        c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip();
        const by = fy + fh - 6, ha = 92;
        c.save(); c.globalAlpha *= al;
        let ps = [];
        if (f[2] === 'enfant') {
          /* l'enfant à genoux au bord de son lit, le parent à genoux à côté de lui */
          c.fillStyle = '#000'; c.fillRect(fx + 98, by - 27, 40, 27);
          trace(c, [[fx + fw + 4, by - 27], [fx + 98, by - 27], [fx + 98, by]], 1, { epaisseur: 2, alpha: 0.7, lueur: 0 });
          ps.push(C.personne(c, fx + 34, by, ha, 'genoux', { habit: MOD, tetiere: 'longs', lueur: 3 }));
          ps.push(C.personne(c, fx + 74, by, ha * 0.62, 'genoux', { habit: MOD, tetiere: 'cheveux', enfant: true, lueur: 3 }));
        } else if (f[2] === 'mains') ps.push(C.personne(c, fx + 60, by, ha, 'mains', { habit: MOD, tetiere: 'cheveux', lueur: 3 }));
        else if (f[2] === 'genoux') ps.push(C.personne(c, fx + 66, by, ha, 'genoux', { habit: MOD, tetiere: 'longs', lueur: 3, sens: -1 }));
        else ps.push(C.personne(c, fx + 56, by, ha, { ...C.POSES.assis, tete: 0.5 }, { habit: MOD, tetiere: 'cheveux', lueur: 3 }));
        c.restore(); c.restore();
        ps.forEach(p => p && coeurs.push([p.coeur, 4, al]));
      }
      /* le meneau de la fenêtre */
      tr([[fx + fw / 2, fy], [fx + fw / 2, fy + fh]], { a: 0.4, l: 0, e: 1.2 });
    }
    /* « c'est dans la prière que la foi devient vivante » : le cœur de chacun s'allume */
    const al = lisse(entre(t, t_priere1, t_priere1 + 1.2));
    if (al > 0) coeurs.forEach(([q, r]) => C.coeur(c, q[0], q[1], r * 1.4, 1, { allume: al, t, battement: t > t_vivante, alpha: 1 }));
    coeurs.length = 0;
    c.restore();
  } });
  const coeurs = [];

  /* ── 3. Le Catéchisme (21,4 → 39,2) ── */
  const t_livre = Q('le livre qui expose', 22), t_derniere = Q('sa dernière partie', 25), t_about = Q('comme un aboutissement', 27);
  const t_croit = Q('ce qu’on croit', 29), t_celebre = Q('comment on le célèbre', 31), t_vit = Q('comment on le vit', 33), t_cela = Q('et tout cela prend vie', 34), t_relation = Q('la relation avec Dieu', 35);
  const t_apprend = Q('Prier, pourtant', 37);
  /* les quatre parties, dans leurs vraies proportions (nombre de paragraphes) */
  const PARTS = [['I', 'ce qu’on croit', 1065 - 26 + 1], ['II', 'ce qu’on célèbre', 1690 - 1066 + 1], ['III', 'ce qu’on vit', 2557 - 1691 + 1], ['IV', 'la prière', 2865 - 2558 + 1]];
  F.scene({ id: 'i3-catechisme', t0: t_cate - 0.4, t1: t_apprend - 0.3, fonduEntree: 0.9, fonduFin: 0.8, dessine(c, s) {
    const t = s.t;
    /* le livre posé à plat, vu de face et un peu d'en haut : la couverture, la tranche partagée en quatre */
    const x0 = 360, x1 = 1280, yf = 470, ep = 210, dx = 120, dy = -150;
    const pr = sortie(entre(t, t_cate - 0.3, t_cate + 1.4));
    const tot = PARTS.reduce((a, p) => a + p[2], 0);
    /* la couverture (parallélogramme) */
    const cov = [[x0, yf], [x1, yf], [x1 + dx, yf + dy], [x0 + dx, yf + dy]];
    c.save(); c.globalAlpha *= pr; c.fillStyle = '#000'; c.beginPath(); cov.forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.lineTo(x1 + dx, yf + dy + ep); c.lineTo(x1, yf + ep); c.lineTo(x0, yf + ep); c.closePath(); c.fill(); c.restore();
    trace(c, cov.concat([cov[0]]), pr, { epaisseur: 2.4, lueur: 6 });
    trace(c, [[x1, yf], [x1, yf + ep], [x1 + dx, yf + ep + dy], [x1 + dx, yf + dy]], pr, { epaisseur: 2, lueur: 4, alpha: 0.8 });
    trace(c, [[x0, yf], [x0, yf + ep], [x1, yf + ep]], pr, { epaisseur: 2.4, lueur: 6 });
    /* le titre sur la couverture, couché dans sa perspective */
    const at = lisse(entre(t, t_cate + 0.4, t_cate + 1.4));
    if (at > 0) {
      c.save(); c.globalAlpha *= at;
      const cx = (x0 + x1) / 2 + dx / 2, cy = yf + dy / 2, sv = 0.42;
      /* l'axe vertical du texte suit la profondeur de la couverture */
      c.translate(cx, cy); c.transform(1, 0, (dx / dy) * sv, sv, 0, 0);
      texte(c, 'CATÉCHISME', 0, -26, { police: 'cormorant', poids: 600, taille: 64, espace: 6, alpha: 0.9 });
      texte(c, 'DE L’ÉGLISE CATHOLIQUE', 0, 44, { police: 'cormorant', poids: 600, taille: 44, espace: 5, alpha: 0.75 });
      c.restore();
    }
    /* la tranche : quatre blocs de pages, de haut (I, près de la couverture) en bas (IV) */
    let yy = yf;
    const lum = lisse(entre(t, t_derniere + 0.5, t_derniere + 1.3));        /* le IV s'allume */
    const vie = entre(t, t_cela, t_relation + 1.2);                             /* la lumière remonte du IV vers le I */
    const libs = [t_croit, t_celebre, t_vit, t_derniere + 0.6];
    PARTS.forEach(([n, lib, nb], i) => {
      const hh = ep * nb / tot, y0 = yy, y1 = yy + hh; yy = y1;
      const actif = i === 3 ? lum : clamp((vie * 3.2) - (2 - i) * 1.0);
      /* les feuillets : des lignes fines */
      const nl = Math.max(2, Math.round(hh / 7));
      for (let k = 1; k < nl; k++) trace(c, [[x0 + 6, y0 + hh * k / nl], [x1 - 4, y0 + hh * k / nl]], clamp(pr * 1.5 - 0.5), { epaisseur: 0.8, alpha: 0.28, lueur: 0 });
      if (i < 3) trace(c, [[x0, y1], [x1, y1]], pr, { epaisseur: 1.6, alpha: 0.75, lueur: 0 });
      if (actif > 0) { c.save(); c.globalAlpha *= actif * (i === 3 ? 0.5 : 0.28); c.fillStyle = COUL.creme; c.fillRect(x0 + 2, y0 + 1, x1 - x0 - 4, hh - 2); c.restore(); if (i === 3) lueur(c, (x0 + x1) / 2, (y0 + y1) / 2, 520, CREME_RGB, 0.16 * actif); }
      /* l'étiquette, à droite, reliée à son bloc */
      const la = lisse(entre(t, libs[i] - 0.1, libs[i] + 0.5));
      if (la > 0) {
        const ly = 400 + i * 120, lx = x1 + dx + 90;
        trace(c, [[x1 + 8, (y0 + y1) / 2], [x1 + dx + 40, ly - 10], [lx - 14, ly - 10]], la, { epaisseur: 1.2, alpha: 0.5, lueur: 0 });
        const coul = i === 3 ? COUL.creme : (actif > 0.5 ? COUL.creme : COUL.blanc);
        texte(c, n, lx, ly, { police: 'mono', taille: 30, couleur: coul, alpha: la, align: 'left' });
        mot(c, lib, lx + 80, ly, { taille: 40, couleur: coul, alpha: la, align: 'left', lueur: i === 3 ? 10 : 0 });
      }
    });
    /* « la relation avec Dieu » : la lumière de Dieu atteint la prière */
    const rel = lisse(entre(t, t_relation - 0.2, t_relation + 1));
    if (rel > 0) {
      /* la source au-dessus, son rayon atteint « la prière » */
      C.source(c, 1845, 290, 34, t, { force: rel, rayons: rel * 0.6, cibles: [[1745, 735, rel]] });
    }
    etiquette(c, 'LE LIVRE DE TOUTE LA FOI DE L’ÉGLISE', 820, 790, { alpha: lisse(entre(t, t_livre, t_livre + 0.8)) * (1 - lisse(entre(t, t_croit - 1, t_croit))) * 0.85, couleur: ATT });
  } });

  /* ── 4. « Seigneur, apprends-nous à prier » (38,9 → 53,6) ── */
  const t_jour = Q('Un jour, en voyant', 39), t_voyant = Q('Jésus prier', 41), t_disc = Q('l’un de ses disciples', 42), t_dem = Q('lui a demandé', 43), t_luc = Q('selon l’Évangile de Luc', 44);
  const t_chemin = Q('Nous allons faire ce chemin', 48), t_sept = Q('sept étapes', 50);
  const CIT_LUC = { ...C.LUC111, apres: 45 };
  const GY = 790;                                  /* le sol de la scène, qui deviendra le chemin */
  const JX = 1180, DX1 = 760;                       /* Jésus, et l'endroit où le disciple s'arrête */
  F.scene({ id: 'i4-luc', t0: t_apprend - 0.6, t1: t_sept + 0.6, fonduEntree: 0.9, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    const fig = 1 - lisse(entre(t, t_chemin, t_chemin + 1.2));        /* les personnes s'effacent, le sol reste et devient le chemin */
    /* le sol : une pente douce, une hauteur à droite où Jésus s'est retiré */
    const prS = sortie(entre(t, t_apprend - 0.5, t_apprend + 1));
    if (t < t_chemin) trace(c, SOL_LUC, prS, { epaisseur: 2, alpha: 0.55, lueur: 6 });   /* ensuite, le chemin le reprend */
    /* la lumière du Père, vers laquelle Jésus prie */
    const aS = lisse(entre(t, t_apprend, t_apprend + 1.2)) * fig;
    if (aS > 0) C.source(c, 1640, 300, 36, t, { force: aS, rayons: aS * 0.8 });
    /* Jésus à genoux, les mains levées ; « quand il eut fini », il baisse les mains */
    const fini = lisse(entre(t, t_dem - 0.6, t_dem + 0.6));
    const pj = C.pose('genouxOrant', { ...C.POSES.genoux, tete: 0.1, bp: [0.2, 0.5, 0.6], ba: [0.15, 0.45, 0.55] }, fini);
    C.personne(c, JX, solLuc(JX), 300, pj, { tetiere: 'longs', barbe: true, jesus: true, alpha: aS > 0 ? fig * lisse(entre(t, t_apprend - 0.3, t_apprend + 0.8)) : 0, prog: sortie(entre(t, t_apprend - 0.4, t_apprend + 1.4)) });
    /* le disciple arrive en marchant, s'arrête à distance, puis ouvre les mains vers lui */
    const ad = lisse(entre(t, t_disc - 1.4, t_disc - 0.6)) * fig;
    if (ad > 0) {
      const u = entre(t, t_disc - 1.6, t_disc + 1.1), x = mix(120, DX1, sortie(u));
      const enMarche = u < 1, demande = lisse(entre(t, t_dem, t_dem + 0.7));
      const pd = enMarche ? 'marche' : C.pose('debout', 'mains', demande);
      C.personne(c, x, solLuc(x), 300, pd, { tetiere: 'cheveux', barbe: true, alpha: ad, marche: enMarche ? (t * 1.6) % 2 : null });
    }
    /* la demande du disciple, posée comme à la fin du film */
    const ac = lisse(entre(t, t_luc - 0.3, t_luc + 0.5)) * (1 - lisse(entre(t, t_sept - 0.2, t_sept + 0.8)));
    if (ac > 0) { CIT_LUC.alpha = ac; F.citation(c, t, CIT_LUC); }
  } });
  /* le sol de cette scène : du bord gauche jusqu'à la hauteur de droite */
  const SOL_LUC = bezier([[80, GY], [600, GY], [900, GY - 6], [1060, GY - 40], [1180, GY - 70], [1400, GY - 82], [1840, GY - 84]], 30);
  function solLuc(x) { for (let i = 1; i < SOL_LUC.length; i++) if (SOL_LUC[i][0] >= x) { const a = SOL_LUC[i - 1], b = SOL_LUC[i]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return SOL_LUC[SOL_LUC.length - 1][1]; }

  /* ── 5. Le chemin des sept étapes (50,9 → 79,8) ── */
  const T_ST = [Q('D’abord', 52), Q('Puis la longue école', 56), Q('Puis la prière de Jésus', 61), Q('ce que la prière dit', 65), Q('les manières de prier', 67.5), Q('Puis la prière que Jésus', 69), Q('le combat de la prière', 74)];
  const T_NOM = [Q('ce qu’est la prière', 52), Q('école d’Israël', 56), Q('Jésus lui-même', 62), Q('dit à Dieu', 66), Q('manières de prier', 68), Q('Notre Père', 72), Q('combat de la prière', 74)];
  const t_tenir = Q('permet de tenir', 76);
  const CH = { x0: 170, x1: 1750, y0: 600, y1: 330 };
  F.scene({ id: 'i5-chemin', t0: t_chemin - 0.1, t1: FD('permet de tenir', 76) + 0.25, fonduEntree: 0.01, fonduFin: 0.45, dessine(c, s) {
    const t = s.t;
    /* le sol de la scène précédente se relève et devient le chemin */
    const m = lisse(entre(t, t_chemin + 0.2, T_ST[0] - 0.1));
    {
      const st = C.cheminPoints(CH), cible = [];
      for (let i = 0; i < SOL_LUC.length; i++) { const u = i / (SOL_LUC.length - 1), k = Math.min(st.length - 2, Math.floor(u * (st.length - 1))), v = u * (st.length - 1) - k; cible.push([mix(st[k][0], st[k + 1][0], v), mix(st[k][1], st[k + 1][1], lisse(v))]); }
      const pts = SOL_LUC.map((p, i) => [mix(p[0], cible[i][0], m), mix(p[1], cible[i][1], m)]);
      /* le chemin entier se devine, à peine, avant d'être parcouru */
      trace(c, pts, 1, { epaisseur: 2, alpha: mix(0.55, 0.16, m), lueur: m < 1 ? 6 : 0 });
    }
    /* l'avancée du chemin : de station en station, au moment où la voix l'annonce */
    let prog = 0;
    for (let i = 1; i < 7; i++) prog = Math.max(prog, mix((i - 1) / 6, i / 6, sortie(entre(t, T_ST[i] - 0.9, T_ST[i]))) * (t >= T_ST[i] - 0.9 ? 1 : 0));
    const noms = T_NOM.map(x => lisse(entre(t, x - 0.15, x + 0.5)));
    /* la station dont parle la voix est en crème ; à « tenir », la première s'allume : elle ouvre la partie suivante */
    const allume = T_NOM.map((x, i) => i < 6 ? fenetre(t, x - 0.15, (T_NOM[i + 1] || t_tenir) - 0.5, 0.4, 0.6) : fenetre(t, x - 0.15, t_tenir - 0.3, 0.4, 0.6));
    allume[0] = Math.max(allume[0], lisse(entre(t, t_tenir - 0.2, t_tenir + 0.4)));
    C.chemin(c, { ...CH, prog: m < 1 ? 0 : prog, noms, allume, alpha: lisse(entre(t, t_chemin + 0.9, T_ST[0])) });
  } });

  window.MAIN1 = { CH };
})();
