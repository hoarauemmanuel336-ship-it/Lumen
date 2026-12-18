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
  const { clamp, mix, lisse, sortie, doux, fenetre, entre, texte, bezier, lueur, COUL, CREME_RGB } = F;
  /* un tracé invisible ne se dessine pas : son ombre floue coûterait autant qu'un tracé visible */
  const trace = (c, pts, prog, o = {}) => { if (prog <= 0 || (o.alpha != null && o.alpha <= 0.003)) return; F.trace(c, pts, prog, o); };

  /* un rayon de la source vers ce qu'elle atteint : deux traits sans ombre floue (l'option « cibles » de C.source
     coûte près de 20 ms par image), et des pulsations qui courent dessus */
  function rayon(c, a, b, prog, t, o = {}) {
    if (prog <= 0) return;
    const f = o.force == null ? 1 : o.force, coul = o.creme ? CREME_RGB : '255,255,255', e = [mix(a[0], b[0], clamp(prog)), mix(a[1], b[1], clamp(prog))];
    c.save(); c.lineCap = 'round';
    c.strokeStyle = `rgba(${coul},${0.1 * f})`; c.lineWidth = 9; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
    c.strokeStyle = `rgba(${coul},${0.55 * f})`; c.lineWidth = 2.2; c.stroke();
    c.restore();
    if (o.impulsions && prog >= 1) for (let q = 0; q < 3; q++) { const u = (t * 0.45 + q / 3) % 1; lueur(c, mix(a[0], b[0], u), mix(a[1], b[1], u), 18, coul, 0.5 * f * o.impulsions * Math.sin(u * Math.PI)); }
  }
  const Q = (p, a) => F.quand(p, a), FD = (p, a) => F.finDe(p, a);
  const ATT = COUL.attenue;

  /* ── outils ── */
  /* une étiquette en petites capitales (JetBrains Mono) */
  const etiquette = (c, s, x, y, o = {}) => (o.alpha != null && o.alpha <= 0.003) ? null : texte(c, s, x, y, { police: 'mono', taille: Math.max(30, o.taille || 30), espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: o.alpha == null ? 1 : o.alpha, align: o.align });
  /* un nom ou un mot clé (Inter) */
  const mot = (c, s, x, y, o = {}) => (o.alpha != null && o.alpha <= 0.003) ? null : texte(c, s, x, y, { police: 'inter', poids: o.poids || 500, taille: o.taille || 40, couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 1 : o.alpha, align: o.align, lueur: o.lueur, prog: o.prog });
  /* une ligne de sol */
  const sol = (c, x0, x1, y, prog = 1, a = 0.5) => trace(c, [[x0, y], [x1, y]], prog, { epaisseur: 1.6, alpha: a, lueur: 0 });
  /* la géométrie d'une personne sans la dessiner (une toile d'un pixel reçoit le dessin) */
  const TOILE0 = document.createElement('canvas'); TOILE0.width = TOILE0.height = 1; const C0 = TOILE0.getContext('2d');
  const geo = (x, y, h, pose, o = {}) => C.personne(C0, x, y, h, pose, { ...o, alpha: 1, jesus: false });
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
  const MOD = 'moderne';

  /* ═════════════════ INTRODUCTION ═════════════════ */

  /* ── 1. Trois gestes d'aujourd'hui (0 → 10,4) ── */
  const t_merci = Q('Un merci soufflé', 1.5), t_souffle = Q('soufflé', 1.5), t_bonne = Q('bonne nouvelle', 2.5);
  const t_secours = Q('un appel au secours', 3), t_croix = Q('un signe de croix', 6), t_dormir = Q('dormir', 7);
  const t_beaucoup = Q('Beaucoup prient', 8);
  /* le signe de croix : front, poitrine, épaule gauche (la plus loin), épaule droite */
  const ASSIS_LIT = { ...C.POSES.assis, siege: 0, tete: 0.18 };
  /* la main va d'un point à l'autre (repère de l'épaule, en unités de taille) ; le bras se calcule à chaque image,
     ce qui garde la main près du corps : front, poitrine, épaule gauche (la plus loin), épaule droite */
  const CROIX = [
    [t_croix - 0.6, [0.166, 0.271]], [t_croix - 0.15, [0.15, 0.12]], [t_croix + 0.2, [0.085, -0.11]], [t_croix + 0.5, [0.085, -0.11]],
    [t_croix + 0.95, [0.12, 0.11]], [t_croix + 1.25, [0.12, 0.11]], [t_croix + 1.6, [0.05, 0.02]], [t_croix + 1.85, [0.05, 0.02]],
    [t_croix + 2.2, [0.1, 0.03]], [t_croix + 2.45, [0.1, 0.03]], [t_croix + 3.0, [0.166, 0.271]],
  ];
  function poseCroix(t) {
    let q = CROIX[0][1];
    if (t >= CROIX[CROIX.length - 1][0]) q = CROIX[CROIX.length - 1][1];
    else for (let i = 1; i < CROIX.length; i++) if (t < CROIX[i][0]) { const [ta, a] = CROIX[i - 1], [tb, b] = CROIX[i], u = lisse(entre(t, ta, tb)); q = [mix(a[0], b[0], u), mix(a[1], b[1], u)]; break; }
    return { ...ASSIS_LIT, bp: bras(q[0], q[1]) };
  }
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
  /* un souffle de prière : un petit filet crème qui monte de la personne et s'efface en montant */
  function souffle(c, x, y, h, t, u) {
    if (u <= 0 || u >= 1.6) return;
    const pts = []; for (let i = 0; i <= 24; i++) { const v = i / 24; pts.push([x + Math.sin(v * 6 + t * 1.5) * h * 0.012 + v * h * 0.03, y - v * h * 0.3]); }
    const tete = clamp(u), queue = clamp(u - 0.45);
    const seg = pts.slice(Math.floor(queue * 24), Math.max(Math.floor(queue * 24) + 2, Math.ceil(tete * 24) + 1));
    trace(c, seg, 1, { couleur: COUL.creme, epaisseur: 1.8, alpha: 0.8 * (1 - clamp((u - 1.0) / 0.6)), lueur: 6 });
  }

  F.scene({ id: 'i1-gestes', t0: 0, t1: t_beaucoup - 0.2, fonduEntree: 0.01, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, H = 250, Y = 640, X = [380, 960, 1540];
    /* le recul vers la ville : les trois scènes s'éloignent */
    const recul = lisse(entre(t, t_beaucoup - 0.5, t_beaucoup + 1)); const z = mix(1, 0.72, recul);
    c.save(); c.translate(960, 470); c.scale(z, z); c.translate(-960, -470);
    /* le sol naît du noir */
    const ap = (t0) => lisse(entre(t, t0, t0 + 0.6));
    X.forEach((x, i) => sol(c, x - (i === 2 ? 370 : 220), x + 220, Y, sortie(entre(t, 0.15 + i * 0.25, 1.4 + i * 0.25)), 0.45));   /* le troisième sol passe sous la table de chevet */
    /* 1. le merci */
    const a1 = ap(t_merci - 0.4);
    if (a1 > 0) {
      const u = lisse(entre(t, t_souffle + 0.2, t_bonne + 0.4));
      const pose = C.pose(TEL, MERCI, u);
      const p = C.personne(c, X[0] - 20, Y, H, pose, { habit: MOD, tetiere: 'cheveux', alpha: a1 });
      if (u < 0.6) telephone(c, p.main, H, a1 * (1 - u / 0.6), lisse(entre(t, t_merci, t_merci + 0.4)));
      else { const g = geo(X[0] - 20, Y, H, pose, { habit: MOD }); telephone(c, g.main2, H, a1 * lisse((u - 0.6) / 0.4) * 0.9, 0.3); }
      souffle(c, p.tete[0] + 14, p.tete[1] - 22, H, t, entre(t, t_bonne, t_bonne + 1.6) * 1.6);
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
      souffle(c, p.tete[0] + 10, p.tete[1] - 30, H, t, entre(t, t_secours + 0.6, t_secours + 2.2) * 1.6);
      etiquette(c, 'AU SECOURS', X[1], Y + 60, { alpha: a2 * 0.8, couleur: ATT });
    }
    /* 3. le signe de croix avant de dormir */
    const a3 = ap(t_croix - 0.6);
    if (a3 > 0) {
      /* la personne assise au pied du lit : la hanche sur le matelas, les jambes au-delà */
      const PX = X[2] + 40, hy = geo(PX, Y, H, ASSIS_LIT, { habit: MOD }).hanche[1];
      lit(c, PX + H * 0.1, Y, H, a3, Y - hy - H * 0.06);
      const pose = poseCroix(t);
      const P3 = C.personne(c, PX, Y, H, pose, { habit: MOD, tetiere: 'cheveux', alpha: a3 });
      /* la croix que trace la main, en crème, devant le buste : du front à la poitrine, puis d'une épaule à l'autre */
      if (P3) {
        const ep = P3.epaule, k = H, al = a3 * (1 - lisse(entre(t, t_croix + 3.0, t_croix + 3.8)));
        const v = entre(t, t_croix + 0.5, t_croix + 0.95), hz = entre(t, t_croix + 1.25, t_croix + 2.2);
        trace(c, [[ep[0] + 0.15 * k, ep[1] - 0.09 * k], [ep[0] + 0.15 * k, ep[1] + 0.13 * k]], v, { couleur: COUL.creme, epaisseur: 2.2, alpha: al * 0.8, lueur: 6 });
        trace(c, [[ep[0] + 0.1 * k, ep[1] + 0.01 * k], [ep[0] + 0.2 * k, ep[1] + 0.01 * k]], hz, { couleur: COUL.creme, epaisseur: 2.2, alpha: al * 0.8, lueur: 6 });
      }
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
    const tr = (pts, o = {}) => trace(c, pts, 1, { epaisseur: o.e || 2, alpha: o.a == null ? 0.85 : o.a, lueur: o.l == null ? 0 : o.l, ferme: o.f });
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
      for (let k = 0; k < 3; k++) { const bx = nx0 + 40 + k * 120; tr([[bx, Y - 34], [bx + 70, Y - 34]], { a: 0.6, l: 0, e: 2.5 }); tr([[bx + 4, Y - 34], [bx + 4, Y]], { a: 0.5, l: 0 }); tr([[bx + 66, Y - 34], [bx + 66, Y]], { a: 0.5, l: 0 }); tr([[bx, Y - 34], [bx - 8, Y - 80]], { a: 0.6, l: 0, e: 2.5 }); }
      const pr = [[nx0 + 105, 'genoux', 'cheveux'], [nx0 + 225, 'genoux', 'longs'], [nx0 + 345, 'genoux', 'cheveux']];
      pr.forEach(([px, po, te], k) => { const p = C.personne(c, px, Y, 96, po, { habit: MOD, tetiere: te, alpha: ap(t_eglise + k * 0.15, 0.5), lueur: 3 }); if (p) coeurs.push([p.coeur, 5]); });
      c.restore();
    } else coeurs.length = 0;
    /* les hautes fenêtres de la nef (devant l'intérieur, elles s'effacent quand il s'ouvre) */
    for (let k = 0; k < 3; k++) { const fx = nx0 + 60 + k * 150; c.save(); c.globalAlpha *= 1 - eg * 0.85; tr(bezier([[fx, mur + 150], [fx, mur + 60], [fx + 50, mur + 60], [fx + 50, mur + 150]], 10).concat([[fx + 50, mur + 190], [fx, mur + 190], [fx, mur + 150]]), { a: 0.6, l: 0 }); c.restore(); }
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
      if (actif > 0) { c.save(); c.globalAlpha *= actif * (i === 3 ? 0.5 : 0.28); c.fillStyle = COUL.creme; c.fillRect(x0 + 2, y0 + 1, x1 - x0 - 4, hh - 2); c.restore(); if (i === 3) lueur(c, (x0 + x1) / 2, (y0 + y1) / 2, 380, CREME_RGB, 0.16 * actif); }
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
      C.source(c, 1850, 640, 30, t, { force: rel, rayons: rel * 0.5 }); rayon(c, [1850, 640], [1760, 742], rel, t);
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
      C.personne(c, x, solLuc(x), 300, pd, { tetiere: 'cheveux', barbe: true, alpha: ad, marche: enMarche ? C.pas(x - 120, 300, { total: DX1 - 120 }) : null });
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
  const T_NOM = [Q('ce qu’est la prière', 52), Q('école d’Israël', 56), Q('Jésus lui-même', 62), Q('dit à Dieu', 66), Q('manières de prier', 68), Q('à ses disciples', 71), Q('combat de la prière', 74)];
  const t_tenir = Q('permet de tenir', 76);
  const CH = { x0: 170, x1: 1750, y0: 600, y1: 330 };
  F.scene({ id: 'i5-chemin', t0: t_chemin - 0.1, t1: FD('permet de tenir', 76) + 0.05, fonduEntree: 0.01, fonduFin: 0.45, dessine(c, s) {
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
    const allume = T_ST.map((x, i) => i < 6 ? fenetre(t, x - 0.1, T_ST[i + 1] - 0.3, 0.4, 0.4) : fenetre(t, x - 0.1, t_tenir - 0.3, 0.4, 0.6));
    allume[0] = Math.max(allume[0], lisse(entre(t, t_tenir - 0.2, t_tenir + 0.4)));
    C.chemin(c, { ...CH, prog: m < 1 ? 0 : prog, noms, allume, alpha: lisse(entre(t, t_chemin + 0.9, T_ST[0])) });
  } });

  window.MAIN1 = { CH };
})();

/* ═════════════════ UNE RENCONTRE ═════════════════ */
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, fenetre, entre, texte, bezier, lueur, COUL, CREME_RGB } = F;
  const trace = (c, pts, prog, o = {}) => { if (prog <= 0 || (o.alpha != null && o.alpha <= 0.003)) return; F.trace(c, pts, prog, o); };

  /* un rayon de la source vers ce qu'elle atteint : deux traits sans ombre floue (l'option « cibles » de C.source
     coûte près de 20 ms par image), et des pulsations qui courent dessus */
  function rayon(c, a, b, prog, t, o = {}) {
    if (prog <= 0) return;
    const f = o.force == null ? 1 : o.force, coul = o.creme ? CREME_RGB : '255,255,255', e = [mix(a[0], b[0], clamp(prog)), mix(a[1], b[1], clamp(prog))];
    c.save(); c.lineCap = 'round';
    c.strokeStyle = `rgba(${coul},${0.1 * f})`; c.lineWidth = 9; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
    c.strokeStyle = `rgba(${coul},${0.55 * f})`; c.lineWidth = 2.2; c.stroke();
    c.restore();
    if (o.impulsions && prog >= 1) for (let q = 0; q < 3; q++) { const u = (t * 0.45 + q / 3) % 1; lueur(c, mix(a[0], b[0], u), mix(a[1], b[1], u), 18, coul, 0.5 * f * o.impulsions * Math.sin(u * Math.PI)); }
  }
  const Q = (p, a) => F.quand(p, a), FD = (p, a) => F.finDe(p, a);
  const ATT = COUL.attenue, MOD = 'moderne';
  const etiquette = (c, s, x, y, o = {}) => (o.alpha != null && o.alpha <= 0.003) ? null : texte(c, s, x, y, { police: 'mono', taille: Math.max(30, o.taille || 30), espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || COUL.creme, alpha: o.alpha == null ? 1 : o.alpha, align: o.align });
  const mot = (c, s, x, y, o = {}) => (o.alpha != null && o.alpha <= 0.003) ? null : texte(c, s, x, y, { police: o.police || 'inter', poids: o.poids || 500, taille: o.taille || 40, couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 1 : o.alpha, align: o.align, lueur: o.lueur, prog: o.prog, italique: o.italique });
  const TOILE0 = document.createElement('canvas'); TOILE0.width = TOILE0.height = 1; const C0 = TOILE0.getContext('2d');
  const geo = (x, y, h, pose, o = {}) => C.personne(C0, x, y, h, pose, { ...o, alpha: 1, jesus: false });
  const ap = (t, t0, d = 0.7) => lisse(entre(t, t0, t0 + d));
  function bras(tx, ty, haut = false) {
    const a = C.L.bras, b = C.L.avb, d = clamp(Math.hypot(tx, ty), 0.02, (a + b) * 0.999);
    const th = Math.atan2(tx, ty), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const s1 = th + k, s2 = th - k, y1 = Math.cos(s1), y2 = Math.cos(s2);
    const sh = (haut ? y1 < y2 : y1 > y2) ? s1 : s2, e = [Math.sin(sh) * a, Math.cos(sh) * a];
    const fa = Math.atan2(tx - e[0], ty - e[1]);
    return [sh, fa, fa];
  }
  /* une citation dans sa propre scène, posée en haut de l'image */
  function citation(id, t0, t1, o) {
    const cit = { taille: 40, largeur: 1500, y: 165, ...o };
    F.scene({ id, t0, t1, fonduEntree: 0.5, fonduFin: 0.8, dessine(c, s) { F.citation(c, s.t, cit); } });
  }

  /* ── 1. Saint Jean Damascène (82,9 → 95,6) ── */
  const t_huit = Q('Au huitième siècle', 83), t_moine = Q('un moine de Palestine', 84), t_jd = Q('saint Jean Damascène', 85), t_ecrit = Q('écrit que la prière', 87);
  const t_prier = Q('Prier, c’est tourner', 93), t_tourner = Q('tourner son esprit', 94), t_demander = Q('lui demander ce qui', 96), t_bon = Q('bon pour nous', 97);
  const t_mille = Q('Plus de mille ans', 98);
  /* le moine assis à son pupitre, penché sur son livre ; la main posée sur la page */
  const ECRIT = { ...C.POSES.assis, t: 0.28, tete: 0.42, bp: bras(0.21, 0.2), ba: bras(0.2, 0.22) };
  function marSaba(c, a) {
    /* les falaises du Cédron et le monastère de Saint-Sabas accroché à la paroi */
    c.save(); c.globalAlpha *= a;
    const o = { epaisseur: 1.6, alpha: 0.55, lueur: 0 };
    trace(c, [[960, 820], [1040, 760], [1060, 640], [1120, 600], [1140, 470], [1210, 430], [1230, 330], [1320, 300], [1380, 285], [1500, 268], [1900, 258]], 1, o);
    trace(c, [[1900, 820], [1840, 780], [1820, 690], [1760, 640]], 1, { ...o, alpha: 0.3 });
    /* le monastère : des blocs en gradins, une coupole, une tour */
    const tr = (p, al = 0.7) => trace(c, p, 1, { epaisseur: 1.8, alpha: al, lueur: 3 });
    const bloc = (x, y, w, h) => { c.fillStyle = '#000'; c.fillRect(x, y - h, w, h); tr([[x, y], [x, y - h], [x + w, y - h], [x + w, y]]); for (let k = 0; k < Math.floor(w / 34); k++) tr([[x + 14 + k * 34, y - h * 0.6], [x + 14 + k * 34, y - h * 0.4]], 0.5); };
    bloc(1140, 600, 260, 90); bloc(1230, 510, 210, 80); bloc(1300, 430, 170, 70);
    tr(bezier([[1300, 360], [1300, 315], [1370, 315], [1370, 360]], 12)); tr([[1335, 318], [1335, 296]]); tr([[1325, 305], [1345, 305]]);
    c.fillStyle = '#000'; c.fillRect(1470, 470, 46, 200); tr([[1470, 670], [1470, 470], [1516, 470], [1516, 670]]); tr([[1466, 470], [1493, 445], [1520, 470]]);
    c.restore();
  }
  F.scene({ id: 'r1-damascene', t0: 82.95, t1: t_prier - 0.5, fonduEntree: 0.9, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, Y = 800, X = 560, H = 330;
    /* sous la citation, la scène passe en retrait derrière un voile noir */
    const dim = 0.45 * lisse(entre(t, t_ecrit, t_ecrit + 0.8));
    c.save();
    marSaba(c, ap(t, 83, 1.4));
    trace(c, [[120, Y], [980, Y]], sortie(entre(t, 83, 84.5)), { epaisseur: 1.6, alpha: 0.5, lueur: 0 });
    /* le pupitre : un plan incliné sur un pied, le livre ouvert dessus */
    const g = geo(X, Y, H, ECRIT, { tetiere: 'voile' }), m = g.main;
    const pa = ap(t, 83.2, 1);
    c.save(); c.globalAlpha *= pa;
    const p0 = [m[0] - 0.02 * H, m[1] + 0.05 * H], p1 = [m[0] + 0.2 * H, m[1] - 0.06 * H];
    trace(c, [[mix(p0[0], p1[0], 0.6), mix(p0[1], p1[1], 0.6) + 6], [mix(p0[0], p1[0], 0.6) + 4, Y]], 1, { epaisseur: 2.2, lueur: 0 });
    trace(c, [[mix(p0[0], p1[0], 0.6) - 40, Y], [mix(p0[0], p1[0], 0.6) + 48, Y]], 1, { epaisseur: 2.2, lueur: 0 });
    trace(c, [p0, p1], 1, { epaisseur: 3, lueur: 4 });
    /* le livre (un codex) ouvert sur le pupitre */
    trace(c, [[p0[0] + 4, p0[1] - 4], [mix(p0[0], p1[0], 0.5), mix(p0[1], p1[1], 0.5) - 14], [p1[0] - 4, p1[1] - 4]], 1, { epaisseur: 1.6, lueur: 0, alpha: 0.85 });
    c.restore();
    C.personne(c, X, Y, H, ECRIT, { tetiere: 'voile', barbe: true, alpha: ap(t, 83.3, 1), prog: sortie(entre(t, 83.2, 84.6)) });
    C.voile(c, dim);
    c.restore();
    /* son nom, et d'où il vient */
    const an = ap(t, t_jd, 0.6) * (1 - lisse(entre(t, t_ecrit + 0.4, t_ecrit + 1.2)));
    etiquette(c, 'VIIIᵉ SIÈCLE · PALESTINE', X, 380, { alpha: ap(t, t_huit, 0.6) * (1 - lisse(entre(t, t_ecrit + 0.4, t_ecrit + 1.2))) });
    mot(c, 'Saint Jean Damascène', X, 330, { taille: 46, alpha: an });
  } });
  citation('r1-cit-damascene', t_ecrit + 0.2, t_mille - 0.6, { texte: '«\u00a0l’élévation de l’âme vers Dieu ou la demande à Dieu des biens convenables\u00a0»', ref: 'Saint Jean Damascène', debut: 'l’élévation de l’âme', apres: 87, taille: 46, largeur: 1300 });
  /* les deux membres de la définition : l'esprit qui s'élève, la main qui demande et reçoit */
  F.scene({ id: 'r1b-definition', t0: t_prier + 0.15, t1: t_mille - 0.3, fonduEntree: 0.8, fonduFin: 0.8, dessine(c, s) {
    const t = s.t, Y = 810, X = 780, H = 330, SX = 1380, SY = 360;
    trace(c, [[420, Y], [1500, Y]], 1, { epaisseur: 1.6, alpha: 0.45, lueur: 0 });
    C.source(c, SX, SY, 34, t, { force: ap(t, t_prier - 0.4, 1), rayons: 0.6 });
    const lev = ap(t, t_tourner, 0.8), dem = ap(t, t_demander, 0.9);
    const pose = C.pose(C.pose('debout', { ...C.POSES.debout, tete: -0.32 }, lev), { ...C.POSES.mains, tete: -0.15 }, dem);
    const p = C.personne(c, X, Y, H, pose, { habit: MOD, tetiere: 'cheveux' });
    /* l'élévation : un fil de lumière monte de la personne vers Dieu */
    const ht = [p.tete[0] + 20, p.tete[1] - 10];
    trace(c, [ht, [SX - 30, SY + 18]], lev, { couleur: COUL.blanc, epaisseur: 2, alpha: 0.75, lueur: 8 });
    etiquette(c, 'ÉLÉVATION', mix(ht[0], SX, 0.45) - 30, mix(ht[1], SY, 0.45) - 26, { alpha: lev * (1 - 0.4 * dem), couleur: lev > 0.5 && dem < 0.5 ? COUL.creme : ATT });
    /* la demande : la lumière descend dans les mains ouvertes */
    if (dem > 0) {
      const mn = p.main, u = entre(t, t_demander + 0.4, t_bon + 0.3);
      if (u > 0) { trace(c, [[SX - 20, SY + 30], mn], u, { couleur: COUL.creme, epaisseur: 2, alpha: 0.6, lueur: 10 }); lueur(c, mix(SX, mn[0], u), mix(SY, mn[1], u), 30, CREME_RGB, 0.5 * (1 - u)); }
      lueur(c, mn[0], mn[1], 60, CREME_RGB, 0.35 * ap(t, t_bon, 0.6));
      etiquette(c, 'DEMANDE', mn[0] + 40, mn[1] + 70, { alpha: dem, align: 'left' });
    }
  } });

  /* ── 2. Sainte Thérèse de Lisieux (98,9 → 126,0) ── */
  const t_carm = Q('une jeune carmélite', 100), t_th = Q('sainte Thérèse de l’Enfant-Jésus', 102), t_interieur = Q('le dit de l’intérieur', 104);
  const t_elan = Q('un élan du cœur', 108), t_regard = Q('un simple regard', 109), t_cri = Q('un cri de reconnaissance', 112), t_joie = FD('au sein de la joie', 115);
  const t_nuit = Q('dans une nuit de la foi', 118), t_consol = Q('aucune consolation', 121), t_tenait = Q('Sa prière tenait', 122), t_dieu = Q('Et c’est du côté de Dieu', 125);
  /* Thérèse écrit dans son cahier, au crayon, assise dans un fauteuil roulant, au jardin du Carmel (juin-juillet 1897) */
  const CAHIER = { ...C.POSES.assis, siege: 0, t: -0.08, tete: 0.42, bp: bras(0.2, 0.25), ba: bras(0.17, 0.27) };
  const REGARD = { ...CAHIER, tete: -0.28 };
  function fauteuil(c, g, H, a) {
    /* un fauteuil d'infirme de la fin du XIXᵉ siècle : grande roue, dossier incliné, accoudoir, petite roue avant */
    const hx = g.hanche[0], hy = g.hanche[1], R = H * 0.19, cx = hx - H * 0.02, cy = g.hanche[1] + H * 0.18;
    c.save(); c.globalAlpha *= a;
    const o = { epaisseur: 2, lueur: 3, alpha: 0.85 };
    trace(c, F.cercle(cx, cy + R * 0.0, R, 64), 1, o);
    for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2; trace(c, [[cx, cy], [cx + Math.cos(q) * R * 0.95, cy + Math.sin(q) * R * 0.95]], 1, { epaisseur: 1, lueur: 0, alpha: 0.45 }); }
    trace(c, [[hx - H * 0.12, hy + H * 0.02], [hx + H * 0.16, hy + H * 0.02]], 1, { ...o, epaisseur: 3 });                 /* le siège */
    trace(c, [[hx - H * 0.12, hy + H * 0.02], [hx - H * 0.2, hy - H * 0.36]], 1, { ...o, epaisseur: 3 });                  /* le dossier */
    trace(c, [[hx - H * 0.15, hy - H * 0.12], [hx + H * 0.08, hy - H * 0.12], [hx + H * 0.12, hy + H * 0.02]], 1, o);      /* l'accoudoir */
    trace(c, [[hx + H * 0.15, hy + H * 0.02], [hx + H * 0.27, cy + R - H * 0.05]], 1, o);
    trace(c, F.cercle(hx + H * 0.27, cy + R - H * 0.05 + 0, H * 0.045, 24), 1, o);
    c.restore();
  }
  const HOUPPIER = [[160, 450, 110], [280, 370, 140], [440, 360, 130], [580, 430, 100], [390, 470, 120], [260, 490, 90], [500, 510, 80]];
  function marronnier(c, a) {
    c.save(); c.globalAlpha *= a;
    trace(c, bezier([[260, 820], [278, 700], [262, 620], [290, 500]], 16), 1, { epaisseur: 2.2, alpha: 0.6, lueur: 0 });
    trace(c, bezier([[320, 820], [310, 700], [332, 620], [320, 510]], 16), 1, { epaisseur: 2.2, alpha: 0.6, lueur: 0 });
    
    /* le feuillage : de grands lobes */
    /* le houppier : un seul contour, celui de l'ensemble des lobes (on garde de chaque lobe ce qui n'est dans aucun autre) */
    for (const [x, y, r] of HOUPPIER) {
      let seg = [];
      for (let k = 0; k <= 72; k++) { const q = k / 72 * Math.PI * 2, px = x + Math.cos(q) * r, py = y + Math.sin(q) * r;
        const dedans = HOUPPIER.some(([u, v, w]) => (u !== x || v !== y) && Math.hypot(px - u, py - v) < w - 1);
        if (!dedans) seg.push([px, py]); else { if (seg.length > 1) trace(c, seg, 1, { epaisseur: 1.6, alpha: 0.42, lueur: 0 }); seg = []; } }
      if (seg.length > 1) trace(c, seg, 1, { epaisseur: 1.6, alpha: 0.42, lueur: 0 });
    }
    c.restore();
  }
  F.scene({ id: 'r2-therese', t0: t_mille - 0.4, t1: t_dieu - 0.3, fonduEntree: 0.9, fonduFin: 0.9, dessine(c, s) {
    const t = s.t, Y = 820, X = 980, H = 320;
    const cit = fenetre(t, t_interieur + 0.9, t_joie + 0.6, 0.6, 0.8);           /* pendant la citation, la scène se met en retrait */
    const nuit = lisse(entre(t, t_nuit, t_nuit + 1.6));
    c.save();
    marronnier(c, ap(t, t_mille, 1.2));
    trace(c, [[160, Y], [1500, Y]], sortie(entre(t, t_mille - 0.3, t_mille + 1)), { epaisseur: 1.6, alpha: 0.5, lueur: 0 });
    const pose = C.pose(CAHIER, REGARD, fenetre(t, t_regard, t_cri + 0.6, 0.6, 0.9));
    const g = geo(X, Y, H, pose, { tetiere: 'voile' });
    fauteuil(c, g, H, ap(t, t_mille + 0.2, 1));
    /* la nuit de la foi : le jardin s'éteint derrière un voile ; Thérèse reste */
    C.voile(c, 0.8 * nuit);
    const p = C.personne(c, X, Y, H, pose, { tetiere: 'voile', alpha: ap(t, t_mille + 0.3, 1), prog: sortie(entre(t, t_mille + 0.2, t_carm + 0.8)) });
    if (!p) { C.voile(c, 0.4 * cit); c.restore(); return; }
    /* le cahier sur ses genoux et le crayon */
    c.save(); c.globalAlpha *= ap(t, t_carm, 0.8);
    const m = p.main; trace(c, [[m[0] - H * 0.1, m[1] + H * 0.03], [m[0] + H * 0.05, m[1] + H * 0.005]], 1, { epaisseur: 2.4, lueur: 3 });
    c.restore();
    /* « un élan du cœur » : son cœur s'allume ; dans la nuit de la foi, la lumière s'éteint, mais un fil continue de monter */
    const elan = fenetre(t, t_elan + 0.3, t_consol, 0.6, 1.2);
    if (elan > 0) C.coeur(c, p.coeur[0], p.coeur[1], 13, 1, { allume: elan, t, alpha: elan });
    const fil = ap(t, t_tenait - 0.2, 1.4);
    if (fil > 0) {
      const pts = [[p.coeur[0] + 6, p.coeur[1] - 6], [p.coeur[0] + 40, p.coeur[1] - 120], [p.coeur[0] + 70, p.coeur[1] - 300], [p.coeur[0] + 110, 40]];
      trace(c, bezier(pts, 30), fil, { couleur: COUL.creme, epaisseur: 1.6, alpha: 0.85, lueur: 6 });
    }
    C.voile(c, 0.4 * cit);
    c.restore();
    const an = ap(t, t_th, 0.6) * (1 - cit) * (1 - nuit);
    etiquette(c, 'CARMEL DE LISIEUX · 1897', X + 130, 430, { alpha: ap(t, t_carm, 0.6) * (1 - cit) * (1 - nuit) });
    mot(c, 'Sainte Thérèse de l’Enfant-Jésus', X + 130, 380, { taille: 46, alpha: an });
    etiquette(c, 'LA NUIT DE LA FOI', X + 290, 560, { alpha: ap(t, t_nuit + 0.4, 0.8), couleur: ATT });
  } });
  citation('r2-cit-therese', t_interieur + 0.9, t_joie + 1.8, { texte: '«\u00a0Pour moi, la prière, c’est un élan du cœur, c’est un simple regard jeté vers le ciel, c’est un cri de reconnaissance et d’amour au sein de l’épreuve comme au sein de la joie.\u00a0»', ref: 'Sainte Thérèse de Lisieux', debut: 'Pour moi, la prière', apres: 105, taille: 46, largeur: 1440, x: 1100, y: 205 });

  /* ── 3. Dieu commence (125,6 → 130,6) ── */
  const t_commence = Q('que la prière commence', 126), t_jean = Q('L’Évangile de Jean raconte', 128);
  F.scene({ id: 'r3-dieu', t0: t_dieu - 0.4, t1: t_jean + 0.4, fonduEntree: 0.8, fonduFin: 0.9, dessine(c, s) {
    const t = s.t, a = ap(t, t_dieu - 0.3, 1.2);
    C.source(c, 960, 300, 46, t, { force: a, rayons: a }); rayon(c, [960, 300], [960, 820], sortie(entre(t, t_commence - 0.2, t_commence + 1.2)), t, { force: a, impulsions: ap(t, t_commence + 0.8, 0.8) });
  } });

  /* ── 4. Le puits de Samarie (129,3 → 162,4) ── */
  const t_midi = Q('en plein midi', 131), t_assied = Q('Jésus s’assied', 132), t_samarie = Q('en Samarie', 134);
  const t_femme = Q('Une femme vient puiser', 135), t_premier = Q('c’est lui qui parle le premier', 136.5), t_donne = Q('Donne-moi à boire', 138.5);
  const t_ajoute = Q('Puis il ajoute', 140), t_sitv = Q('Si tu savais', 141), t_vive = FD('donné de l’eau vive', 147);
  const t_celui = Q('Celui qui demande à boire', 150), t_veut = Q('celui qui veut donner', 151.5);
  const t_aug = Q('Saint Augustin en a tiré', 154), t_soif1 = Q('Dieu a soif que nous', 157), t_soif2 = Q('soif de lui', 158.5), t_lui = FD('soif de lui', 158.5);
  const t_deux = Q('La prière est la rencontre de deux soifs', 160), t_dsoifs = Q('deux soifs', 162);
  const PY = 800, PH = 380;                                  /* le sol de devant, la taille d'un homme */
  const ASSIS_P = { ...C.POSES.assis, siege: 0, t: 0.04, tete: 0.08 };
  const ASSIS_P2 = { ...ASSIS_P, tete: -0.02, bp: bras(0.17, 0.2), ba: [0.2, 0.85, 1.15] };
  /* la cruche : une jarre de terre au col étroit, deux anses ; base en (x, y), hauteur h */
  function cruche(c, x, y, h, a) {
    const P = pts => pts.map(([u, v]) => [x + u * h, y - v * h]);
    const corps = bezier([[0.08, 1], [0.08, 0.9], [0.1, 0.86], [0.18, 0.8], [0.34, 0.68], [0.34, 0.3], [0.2, 0.08], [0.12, 0], [0.06, 0], [0, 0]], 10);
    const pts = P(corps.concat(corps.slice().reverse().map(([u, v]) => [-u, v])));
    c.save(); c.globalAlpha *= a; c.fillStyle = '#000'; c.beginPath(); pts.forEach(([u, v], k) => k ? c.lineTo(u, v) : c.moveTo(u, v)); c.closePath(); c.fill(); c.restore();
    trace(c, pts, 1, { epaisseur: Math.max(1.5, h / 50), alpha: a, lueur: 4 });
    trace(c, P([[-0.09, 0.96], [-0.24, 0.92], [-0.26, 0.74], [-0.2, 0.72]]), 1, { epaisseur: Math.max(1.3, h / 60), alpha: a * 0.85, lueur: 0 });
    trace(c, P([[0.09, 0.96], [0.24, 0.92], [0.26, 0.74], [0.2, 0.72]]), 1, { epaisseur: Math.max(1.3, h / 60), alpha: a * 0.85, lueur: 0 });
    trace(c, P([[-0.28, 0.52], [0.28, 0.52]]), 1, { epaisseur: 1, alpha: a * 0.4, lueur: 0 });
  }
  /* la femme : la cruche sur la tête, la main qui la tient ; puis elle la descend devant elle */
  const PORTE = { ...C.POSES.marche, tete: 0, bp: bras(0.03, -0.2, true) };
  const TIENT = { ...C.POSES.debout, tete: 0.1, bp: bras(0.13, 0.24), ba: bras(0.12, 0.25) };
  F.scene({ id: 'r4-puits', t0: t_jean - 0.4, t1: t_deux - 0.2, fonduEntree: 1.0, fonduFin: 0.7, dessine(c, s) {
    const t = s.t;
    const hipH = PY - geo(0, PY, PH, ASSIS_P, {}).hanche[1];
    /* le puits à l'échelle de l'homme : sa margelle arrive à la hauteur d'un siège */
    const l = Math.round(hipH / 0.42), WX = 900, WY = PY;
    const cit = Math.max(fenetre(t, t_donne - 0.4, t_vive + 0.8, 0.5, 0.8), fenetre(t, t_aug + 0.2, t_deux + 0.6, 0.6, 0.8) * 0.6);
    const sortieScene = lisse(entre(t, t_deux, t_dsoifs + 0.2));
    c.save();
    /* le pays : les collines de Samarie au loin, le sol, le soleil de midi tout en haut */
    const pa = ap(t, t_jean - 0.3, 1.4);
    trace(c, bezier([[60, 600], [300, 560], [420, 520], [640, 540], [860, 560], [1000, 470], [1240, 450], [1480, 430], [1620, 520], [1860, 560]], 20), sortie(pa), { epaisseur: 1.5, alpha: 0.4, lueur: 0 });
    trace(c, [[60, PY], [1860, PY]], sortie(pa), { epaisseur: 1.6, alpha: 0.55, lueur: 0 });
    const so = ap(t, t_midi - 0.2, 1);
    if (so > 0) { lueur(c, 1780, 92, 70, '255,255,255', 0.12 * so); c.save(); c.globalAlpha *= so * 0.6; c.fillStyle = '#fff'; c.beginPath(); c.arc(1780, 92, 16, 0, Math.PI * 2); c.fill(); c.restore(); }
    etiquette(c, 'EN SAMARIE · EN PLEIN MIDI', 300, 520, { alpha: ap(t, t_samarie, 0.6) * (1 - lisse(entre(t, t_donne - 1, t_donne))), couleur: ATT });
    /* le puits */
    C.puits(c, WX, WY, l, t, { prog: sortie(entre(t, t_jean, t_jean + 1.6)), alpha: 1 });
    /* Jésus arrive par la droite, en marchant, et s'arrête à côté du puits sans le traverser ;
       il se retourne, puis recule d'un pas pour s'asseoir sur le bout de la margelle, comme sur
       un muret : les hanches sur la pierre, les jambes dehors, le long de la paroi, tourné vers
       le chemin par où viendra la femme */
    const seatX = WX + l * 0.47, standX = WX + l * 0.66, depart = 1990;
    const uM = entre(t, t_jean + 0.2, t_assied + 0.1), xj = mix(depart, standX, sortie(uM));
    const vire = lisse(entre(t, t_assied + 0.1, t_assied + 0.45));
    const assis = lisse(entre(t, t_assied + 0.45, t_assied + 1.3));
    const tourne = lisse(entre(t, t_premier - 0.3, t_premier + 0.5));
    const opts = { tetiere: 'longs', barbe: true, jesus: true, alpha: ap(t, t_jean, 0.9) };
    let J = null;
    if (uM < 1) J = C.personne(c, xj, PY, PH, 'marche', { ...opts, sens: -1, marche: C.pas(depart - xj, PH, { total: depart - standX }) });
    else {
      const jx = mix(standX, seatX, assis), pj = C.pose(C.pose('debout', ASSIS_P, assis), ASSIS_P2, tourne);
      if (vire < 1) J = C.personne(c, jx, PY, PH, 'debout', { ...opts, sens: -1, alpha: opts.alpha * (1 - vire) });
      if (vire > 0) J = C.personne(c, jx, PY, PH, pj, { ...opts, alpha: opts.alpha * vire });
    }
    /* il parle le premier : quelques ondes, en crème, vont vers la femme */
    const par = fenetre(t, t_premier + 0.3, t_ajoute + 0.2, 0.3, 0.6);
    if (par > 0 && J) for (let k = 0; k < 3; k++) { const u = ((t - t_premier) * 0.9 + k / 3) % 1, r = 20 + u * 60; c.save(); c.globalAlpha *= par * (1 - u); c.strokeStyle = COUL.creme; c.lineWidth = 2; c.beginPath(); c.arc(J.tete[0] + 10, J.tete[1] + 8, r, -0.5, 0.5); c.stroke(); c.restore(); }
    /* la femme vient puiser, sa cruche sur la tête */
    const af = ap(t, t_femme - 0.6, 0.8);
    if (af > 0) {
      const u = entre(t, t_femme - 0.6, t_premier + 0.2), xf = mix(1880, WX + l * 1.62, sortie(u));
      const pose = u < 1 ? PORTE : C.pose({ ...C.POSES.debout, bp: PORTE.bp }, TIENT, lisse(entre(t, t_donne - 0.6, t_donne + 0.4)));
      const p = C.personne(c, xf, PY, PH * 0.94, pose, { tetiere: 'voile', sens: -1, alpha: af, marche: u < 1 ? C.pas(1880 - xf, PH * 0.94, { total: 1880 - (WX + l * 1.62) }) : null });
      /* la cruche suit la main */
      const ch = PH * 0.2, desc = u < 1 ? 0 : lisse(entre(t, t_donne - 0.6, t_donne + 0.4));
      const surTete = [p.tete[0] + 4, p.tete[1] - PH * 0.06];
      const enMain = [p.main[0], p.main[1] + ch * 0.45];
      const cx = mix(surTete[0], enMain[0], desc), cy = mix(surTete[1], enMain[1], desc);
      cruche(c, cx, cy, ch, af);
      F4.femme = p; F4.col = [cx, cy - ch];
    }
    /* « celui qui veut donner » : l'eau vive naît de Jésus et coule vers elle, en plusieurs fils ; des gouttes tombent dans la cruche, où l'eau frémit */
    const ev = entre(t, t_celui + 0.6, t_veut + 0.8);
    if (ev > 0 && J && F4.col) {
      const a = [J.coeur[0] + 14, J.coeur[1] - 4], b = [F4.col[0], F4.col[1] - 6];
      [[0, 9, 1], [-14, 5, 0.75], [12, 4, 0.7]].forEach(([d, w, al], k) => {
        const pts = bezier([[a[0], a[1] + k * 4], [a[0] + 110, a[1] - 150 + d], [b[0] - 120, b[1] - 170 + d], [b[0] + d * 0.3, b[1]]], 36);
        C.eau(c, pts, t + k * 0.7, { prog: sortie(clamp(ev * 1.15 - k * 0.08)), largeur: w, alpha: al });
      });
      const arrive = lisse(entre(t, t_veut, t_veut + 0.8));
      if (arrive > 0) {
        for (let k = 0; k < 6; k++) { const u = ((t * 1.1 + k / 6) % 1); c.save(); c.globalAlpha *= arrive * Math.sin(u * Math.PI); c.fillStyle = COUL.creme; c.beginPath(); c.ellipse(b[0] + (k % 3 - 1) * 5, b[1] - 34 + u * 34, 2.2, 4, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
        for (let k = 0; k < 2; k++) { const u = ((t * 0.8 + k / 2) % 1); c.save(); c.globalAlpha *= arrive * (1 - u) * 0.9; c.strokeStyle = COUL.creme; c.lineWidth = 1.6; c.beginPath(); c.ellipse(b[0], b[1] + 8, 4 + u * 22, 1.5 + u * 5, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
        lueur(c, b[0], b[1] + 8, 50, CREME_RGB, 0.3 * arrive);
      }
    }
    C.voile(c, 0.4 * cit);
    c.restore();
    /* saint Augustin : la phrase posée, avec son nom */
    const aa = ap(t, t_aug, 0.6) * (1 - lisse(entre(t, t_dsoifs, t_dsoifs + 0.8)));
    if (aa > 0) {
      etiquette(c, 'SAINT AUGUSTIN', 960, 110, { alpha: aa });
      const ph = ap(t, t_soif1 - 0.2, 0.5);
      if (ph > 0) {
        const o = { taille: 54, poids: 500 }, A = 'Dieu a soif', B = ' que nous ayons soif de lui', wa = F.largeur(c, A, o), wb = F.largeur(c, B, o), x0 = 960 - (wa + wb) / 2;
        mot(c, A, x0, 200, { ...o, align: 'left', couleur: COUL.creme, alpha: aa * ph, lueur: 10 });
        mot(c, B, x0 + wa, 200, { ...o, align: 'left', alpha: aa * ap(t, t_soif1 + 1.0, 0.5) });
      }
    }
  } });
  const F4 = {};
  citation('r4-cit-47', t_donne - 0.4, t_ajoute - 0.3, { texte: '«\u00a0Donne-moi à boire.\u00a0»', ref: 'Jean 4:7', debut: 'Donne-moi à boire', apres: 138.5, taille: 50, y: 150 });
  citation('r4-cit-410', t_ajoute + 0.6, t_vive + 2.2, { texte: '«\u00a0Si tu savais le don de Dieu, et qui est celui qui te dit\u00a0: “Donne-moi à boire”, c’est toi qui l’aurais prié, et il t’aurait donné de l’eau vive.\u00a0»', ref: 'Jean 4:10', debut: 'Si tu savais le don', apres: 141, taille: 46, largeur: 1500, y: 185 });


  /* ── 5. Les deux soifs, le cœur, l'Esprit (161,4 → 203,2) ── */
  const t_cherche = Q('Dieu cherche l’homme', 163), t_repond = Q('l’homme lui répond', 165.5);
  const t_rencontre = Q('Cette rencontre se fait', 167.5), t_ccoeur = Q('dans le cœur', 168.5), t_fond = Q('le fond de la personne', 171.5);
  const t_decide = Q('là où elle décide', 173.5), t_vraie = Q('là où elle est vraie', 175), t_attend = Q('C’est là que Dieu attend', 176.5);
  const t_ressentir = Q('sans rien ressentir', 180), t_quelquun = Q('quelqu’un prie avec nous', 183.5), t_paul = Q('Saint Paul l’écrit aux chrétiens de Rome', 186);
  const t_gemis = Q('gémissements inexprimables', 197.5), t_esf = Q('L’Esprit Saint nous fait prier', 199.5), t_comme = Q('comme un maître qui guide', 201.5);
  const SR = [430, 200], MR = [960, 470], PR = { x: 1480, y: 800, h: 330 };
  F.scene({ id: 'r5-soifs-coeur', t0: t_deux + 0.3, t1: t_comme - 0.5, fonduEntree: 0.8, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* la caméra s'approche de la personne quand la voix parle du cœur */
    const zc = lisse(entre(t, t_fond - 1.2, t_fond + 0.8)), z = mix(1, 1.5, zc), cx = mix(960, 1120, zc), cy = mix(440, 520, zc);
    c.save(); F.camera(c, cx, cy, z);
    const aS = ap(t, t_deux - 0.1, 1);
    /* la personne, tournée vers la lumière ; elle répond en levant la tête */
    const rep = ap(t, t_repond, 0.8);
    const pose = C.pose('debout', { ...C.POSES.debout, tete: -0.3, bp: bras(0.1, 0.24), ba: bras(0.09, 0.25) }, rep);
    const P = C.personne(c, PR.x, PR.y, PR.h, pose, { habit: MOD, tetiere: 'cheveux', sens: -1, alpha: ap(t, t_deux, 0.9) });
    const H0 = P.coeur;
    /* la soif de Dieu (crème) part la première ; celle de l'homme (blanc atténué) lui répond ; elles se rejoignent au milieu */
    const g1 = entre(t, t_cherche, t_cherche + 1.3), g2 = entre(t, t_repond, t_repond + 1.1);
    const dep = lisse(entre(t, t_ccoeur - 0.2, t_ccoeur + 1.4));              /* puis la rencontre descend dans le cœur */
    const Mx = mix(MR[0], H0[0], dep), My = mix(MR[1], H0[1], dep);
    const fadeL = 1 - lisse(entre(t, t_ccoeur + 0.4, t_ccoeur + 1.6));
    const l1 = bezier([[SR[0] + 30, SR[1] + 20], [620, 260], [800, 380], [Mx, My]], 30);
    const l2 = bezier([[H0[0] - 10, H0[1] - 20], [1300, 520], [1100, 470], [Mx, My]], 30);
    trace(c, l1, sortie(g1), { couleur: COUL.creme, epaisseur: 3, alpha: fadeL, lueur: 12 });
    trace(c, l2, sortie(g2), { couleur: ATT, epaisseur: 3, alpha: fadeL, lueur: 6 });
    const lab = ap(t, t_dsoifs, 0.6) * fadeL;
    etiquette(c, 'LA SOIF DE DIEU', 600, 380, { alpha: lab });
    etiquette(c, 'LA SOIF DE L’HOMME', 1250, 420, { alpha: lab, couleur: ATT });
    const rv = lisse(entre(t, t_repond + 0.8, t_repond + 1.4)) * fadeL;
    if (rv > 0) lueur(c, Mx, My, 120, CREME_RGB, 0.35 * rv);
    /* la source : Dieu cherche l'homme le premier, puis son rayon atteint le cœur */
    const att = sortie(entre(t, t_attend, t_attend + 1.2));
    const fS = aS * (1 - 0.6 * fenetre(t, t_paul, t_esf + 0.6, 0.6, 0.8));
    C.source(c, SR[0], SR[1], 38, t, { force: fS, rayons: 0.8 }); rayon(c, SR, H0, att, t, { force: aS * (1 - fenetre(t, t_paul - 0.6, t_esf + 2, 0.6, 0.6)), impulsions: ap(t, t_attend + 1, 1) });
    /* le cœur : il naît au point de rencontre, puis entre dans la poitrine */
    const ac = ap(t, t_rencontre + 0.5, 0.8);
    if (ac > 0) {
      const r = mix(64, 22, dep);
      const al = Math.max(ap(t, t_decide, 1), 0) * (1 - 0.45 * lisse(entre(t, t_ressentir, t_ressentir + 1.4)));
      C.coeur(c, Mx, My, r, sortie(entre(t, t_rencontre + 0.4, t_rencontre + 1.4)), { allume: Math.max(al, 0.52 * ap(t, t_decide, 1)), t, battement: true, alpha: ac });
      /* les sentiments, de petites lueurs autour du cœur, qui s'éteignent : le cœur prie encore */
      const sen = ap(t, t_vraie, 0.8) * (1 - lisse(entre(t, t_ressentir, t_ressentir + 1.2)));
      if (sen > 0) for (let k = 0; k < 7; k++) { const q = k / 7 * Math.PI * 2 + t * 0.6, rr = r * (2 + 0.3 * Math.sin(t * 2 + k)); lueur(c, Mx + Math.cos(q) * rr, My + Math.sin(q) * rr, 9, CREME_RGB, 0.8 * sen); }
      /* l'Esprit, dans ce cœur */
      const es = ap(t, t_quelquun, 1.2);
      if (es > 0) C.esprit(c, Mx - 26, My - 4, 46, t, { force: es * (1.4 + 0.6 * fenetre(t, t_gemis, t_gemis + 1.4, 0.3, 0.8)) });
    }
    c.restore();
    etiquette(c, 'LE CŒUR · LE FOND DE LA PERSONNE', 1500, 230, { alpha: ap(t, t_fond, 0.6) * (1 - lisse(entre(t, t_paul - 0.3, t_paul + 0.3))) });
  } });
  citation('r5-cit-romains', t_paul + 0.2, t_esf + 1.0, { texte: '«\u00a0L’Esprit vient au secours de notre faiblesse, car nous ne savons pas ce que nous devons demander pour prier comme il faut\u00a0; mais l’Esprit lui-même intercède pour nous par des gémissements inexprimables.\u00a0»', ref: 'Romains 8:26', debut: 'l’Esprit vient au secours', apres: 188, taille: 46, largeur: 1180, x: 740, y: 235 });

  /* ── 6. La main du maître et celle de l'élève ; le mot « Père » (201,6 → 212,6) ── */
  const t_guide = Q('guide la main de son élève', 202.5), t_cate2 = Q('Le Catéchisme l’appelle le maître intérieur', 204.5), t_inter = Q('intérieur de la prière', 206.5);
  const t_cemaitre = Q('Ce maître nous apprend', 208.5), t_unmot = Q('un mot', 209.5), t_PERE = Q('Père', 211), t_bapt = Q('Par le baptême', 212);
  /* une main droite qui écrit, vue de dessus : le crayon, le dos de la main, les doigts repliés, le pouce, l'index posé sur le crayon.
     (a, b) : a le long du crayon depuis la pointe, b vers le dos de la main ; S la longueur de la main */
  const chaikin = (p, n = 2) => { let q = p; for (let k = 0; k < n; k++) { const r = []; for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length]; r.push([0.75 * A[0] + 0.25 * B[0], 0.75 * A[1] + 0.25 * B[1]], [0.25 * A[0] + 0.75 * B[0], 0.25 * A[1] + 0.75 * B[1]]); } q = r; } return q; };
  const ell = (a, b, ra, rb, n = 20) => { const p = []; for (let k = 0; k < n; k++) { const q = k / n * Math.PI * 2; p.push([a + Math.cos(q) * ra, b + Math.sin(q) * rb]); } return p; };
  /* une main droite qui tient un crayon, vue du côté du pouce, posée sur la feuille ;
     coordonnées en longueur de main depuis la pointe du crayon, x vers la droite, y vers le bas */
  const lisser = p => chaikin(p, 3);
  const MAIN_F = {
    /* l'avant-bras et la manche, qui sortent de l'image à droite */
    manche: [[0.92, -0.36], [3.6, -0.3], [3.6, 0.22], [0.92, 0.08]],
    /* l'annulaire et l'auriculaire, repliés sous la paume, posés sur la feuille */
    replies: [lisser([[0.58, -0.02], [0.47, -0.01], [0.4, 0.02], [0.42, 0.06], [0.52, 0.06], [0.62, 0.04]]), lisser([[0.7, 0.0], [0.6, 0.03], [0.55, 0.07], [0.6, 0.1], [0.7, 0.09], [0.78, 0.05]])],
    /* le dos de la main et la paume, du poignet aux jointures */
    paume: lisser([[0.5, -0.44], [0.64, -0.47], [0.8, -0.42], [0.96, -0.36], [0.98, -0.12], [0.96, 0.06], [0.82, 0.07], [0.66, 0.04], [0.54, 0.0], [0.45, -0.1], [0.43, -0.26]]),
    /* le majeur, sous le crayon, dont le bout le soutient près de la pointe */
    majeur: lisser([[0.5, -0.2], [0.38, -0.17], [0.26, -0.12], [0.16, -0.08], [0.12, -0.06], [0.13, -0.03], [0.2, -0.04], [0.32, -0.07], [0.44, -0.08], [0.52, -0.08]]),
    /* le pouce, opposé à l'index, qui presse le crayon de côté */
    pouce: lisser([[0.66, -0.26], [0.52, -0.26], [0.38, -0.22], [0.27, -0.18], [0.2, -0.15], [0.18, -0.11], [0.23, -0.1], [0.34, -0.12], [0.48, -0.13], [0.64, -0.12]]),
    /* l'index, posé sur le crayon, la phalange relevée */
    index: lisser([[0.6, -0.49], [0.47, -0.46], [0.36, -0.41], [0.27, -0.33], [0.19, -0.23], [0.13, -0.16], [0.11, -0.12], [0.14, -0.1], [0.2, -0.13], [0.28, -0.21], [0.37, -0.29], [0.48, -0.34], [0.6, -0.36]]),
  };
  /* le crayon : de la pointe (0, 0) vers le haut et la droite */
  const CR_D = [0.8, -0.6], CR_N = [0.6, 0.8];
  const crayonF = (() => { const P = (a, b) => [CR_D[0] * a + CR_N[0] * b, CR_D[1] * a + CR_N[1] * b]; return [P(0, 0), P(0.08, -0.018), P(0.98, -0.02), P(1.0, 0), P(0.98, 0.02), P(0.08, 0.018)]; })();
  function main(c, tip, S, o = {}) {
    const E = ([x, y]) => [tip[0] + x * S, tip[1] + y * S];
    const a0 = o.alpha == null ? 1 : o.alpha, lum = o.lumineuse;
    const forme = (pts) => {
      const q = pts.map(E);
      c.save(); c.globalAlpha *= a0;
      c.beginPath(); q.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      c.lineJoin = 'round';
      if (lum) { c.fillStyle = `rgba(${CREME_RGB},0.06)`; c.fill(); c.lineWidth = 2.6; c.strokeStyle = 'rgba(211,174,106,0.85)'; c.stroke(); }
      else { c.lineWidth = 3.4; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#000'; c.fill(); }
      c.restore();
    };
    if (lum) {
      /* la main de lumière : les contours seuls, en crème doux, avec une lueur posée une seule fois */
      const g = E([0.55, -0.2]); c.save(); c.globalAlpha *= a0; lueur(c, g[0], g[1], S * 0.75, CREME_RGB, 0.22); c.restore();
      [MAIN_F.manche, MAIN_F.paume, MAIN_F.majeur, MAIN_F.pouce, MAIN_F.index].forEach(forme);
      return E([0.6, -0.2]);
    }
    forme(MAIN_F.manche);
    trace(c, [[1.08, -0.36], [1.08, 0.12]].map(E), 1, { epaisseur: 1.6, alpha: a0 * 0.7, lueur: 0 });       /* le bord de la manche */
    MAIN_F.replies.forEach(forme);
    forme(MAIN_F.paume);
    forme(MAIN_F.majeur);
    forme(crayonF);
    trace(c, [[0.064, -0.059], [0.075, -0.045]].map(E), 1, { epaisseur: 1.2, alpha: a0 * 0.7, lueur: 0 });
    forme(MAIN_F.pouce); forme(MAIN_F.index);
    /* les plis des jointures et l'ongle de l'index */
    const fin = { epaisseur: 1.2, alpha: a0 * 0.55, lueur: 0 };
    trace(c, [[0.25, -0.31], [0.31, -0.25]].map(E), 1, fin); trace(c, [[0.36, -0.4], [0.4, -0.31]].map(E), 1, fin);
    trace(c, lisser([[0.13, -0.15], [0.16, -0.17], [0.18, -0.14], [0.155, -0.12]]).map(E), 1, fin);
    trace(c, [[0.3, -0.19], [0.33, -0.13]].map(E), 1, fin);
    trace(c, [[0.66, -0.46], [0.74, -0.38], [0.8, -0.34]].map(E), 1, { ...fin, alpha: a0 * 0.35 });
    return E([0.6, -0.2]);
  }
  /* « Père » s'écrit d'abord à la main sur la ligne du cahier, puis se lève du papier, en Inter crème (C.pere) */
  const PERE_X = 960, PERE_Y = 400, PERE_T = 150;
  const ECR = { x0: 720, y: 600, taille: 84 };
  F.scene({ id: 'r6-main', t0: t_comme - 0.1, t1: t_bapt + 0.1, fonduEntree: 0.9, fonduFin: 0.01, dessine(c, s) {
    const t = s.t, fin = 1 - lisse(entre(t, t_PERE + 0.4, t_bapt + 0.1));
    /* la feuille, vue de dessus, et ses lignes */
    c.save(); c.globalAlpha *= fin;
    const fe = [[470, 250], [1450, 232], [1462, 800], [484, 812]];
    c.fillStyle = 'rgba(255,255,255,0.03)'; c.beginPath(); fe.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
    trace(c, fe.concat([fe[0]]), 1, { epaisseur: 1.8, alpha: 0.6, lueur: 0 });
    for (let k = 0; k < 6; k++) trace(c, [[520, 360 + k * 80 + 1], [1410, 342 + k * 80]], 1, { epaisseur: 1, alpha: 0.13, lueur: 0 });
    c.restore();
    /* le mot écrit à la pointe du crayon : on le découvre de gauche à droite, à mesure que la pointe avance */
    const pr = entre(t, t_unmot + 0.15, t_PERE + 0.55);
    const o = { police: 'literata', italique: true, taille: ECR.taille, poids: 400 }, L = F.largeur(c, 'Père', o);
    if (pr > 0) {
      c.save(); c.globalAlpha *= fin; c.beginPath(); c.rect(ECR.x0 - 10, ECR.y - 120, L * pr + 10, 160); c.clip();
      texte(c, 'Père', ECR.x0, ECR.y, { ...o, align: 'left', couleur: '#fff' });
      c.restore();
    }
    /* puis le mot se lève du papier et devient « Père » */
    const leve = sortie(entre(t, t_PERE + 0.35, t_bapt + 0.1));
    if (leve > 0) C.pere(c, mix(ECR.x0 + L / 2, PERE_X, leve), mix(ECR.y, PERE_Y, leve), mix(ECR.taille, PERE_T, leve), { alpha: lisse(leve * 2) });
    /* la pointe suit le trait : petites boucles de l'écriture, puis elle se lève */
    const ec = pr > 0 && pr < 1;
    const tip = [ECR.x0 + L * pr + (ec ? Math.sin(t * 21) * 5 : 0), ECR.y - 22 + (ec ? Math.cos(t * 17) * 24 : 0) - (pr >= 1 ? 30 * lisse(entre(t, t_PERE + 0.5, t_PERE + 0.9)) : 0)];
    const am = ap(t, t_comme - 0.1, 0.8) * fin;
    const S = 330;
    const centre = main(c, tip, S, { alpha: am });
    /* la main du maître : une main de lumière, un peu plus grande, posée sur celle de l'élève ; au « maître intérieur », elle entre en elle */
    const entre1 = lisse(entre(t, t_inter - 0.2, t_inter + 1.2));
    const al = ap(t, t_guide - 0.2, 0.8) * (1 - entre1) * fin;
    if (al > 0) main(c, [tip[0] - 12 * (1 - entre1), tip[1] - 8 * (1 - entre1)], S * mix(1.1, 1.0, entre1), { alpha: al, lumineuse: true });
    const es = ap(t, t_guide - 0.2, 0.8) * fin;
    if (es > 0) C.esprit(c, centre[0], centre[1] - 10, mix(80, 50, entre1), t, { force: es * mix(1, 0.75, entre1) });
    etiquette(c, 'LE MAÎTRE INTÉRIEUR', 960, 180, { alpha: ap(t, t_inter, 0.6) * (1 - lisse(entre(t, t_cemaitre, t_cemaitre + 0.6))) });
  } });

  /* ── 7. Enfants de Dieu ; Abba ; vers le Père, par le Fils, dans l'Esprit ; Jésus, l'Esprit, Marie (212,5 → 257,2) ── */
  const t_uni = Q('est uni au Christ', 213.5), t_fils = Q('le Fils unique', 215), t_enfant = Q('enfant de Dieu par adoption', 217.5);
  const t_gal = Q('Saint Paul l’écrit aux Galates', 219.5), t_coeurs = Q('dans nos cœurs', 222.5), t_crie = Q('qui crie', 224.5), t_abbaP = Q('Père', 226);
  const t_abba = Q('Abba', 227.5), t_araméen = Q('mot araméen', 228.5), t_unenf = Q('qu’un enfant disait', 229), t_jesusemp = Q('que Jésus employait', 231);
  const t_mvt = Q('La prière chrétienne suit', 233), t_monte = Q('elle monte vers le Père', 236), t_parF = Q('par le Fils', 237.5), t_dansE = Q('dans l’Esprit Saint', 238.5);
  const t_aussi = Q('On peut aussi prier Jésus', 240), t_nom = Q('en redisant son nom', 242), t_sauve = Q('le Seigneur sauve', 244.5);
  const t_appeler = Q('appeler l’Esprit', 246), t_viens = Q('Viens', 248.5), t_marie = Q('Et l’on peut prier avec Marie', 249.5), t_pourn = Q('prier pour nous', 253), t_jvsm = Q('Je vous salue Marie', 255);
  const t_cote = Q('Du côté de l’homme', 256.5);
  const GY = 760, PX = 640, JX = 1200, SX = 1660, SY = 230;
  const CIT_GAL = { texte: '«\u00a0Dieu a envoyé dans nos cœurs l’Esprit de son Fils, qui crie\u00a0: “Abba\u00a0! Père\u00a0!”\u00a0»', ref: 'Galates 4:6', debut: 'Dieu a envoyé dans nos cœurs', apres: 221, taille: 46, largeur: 1150, x: 740, y: 150 };
  F.scene({ id: 'r7-pere', t0: t_bapt + 0.1, t1: t_cote - 0.3, fonduEntree: 0.01, fonduFin: 0.7, dessine(c, s) {
    const t = s.t, apS = ap(t, t_bapt, 1);
    /* le sol, la source (le Père) */
    trace(c, [[160, GY], [1800, GY]], sortie(entre(t, t_bapt, t_bapt + 1.2)), { epaisseur: 1.6, alpha: 0.5, lueur: 0 });
    const ray1 = sortie(entre(t, t_fils - 0.1, t_fils + 0.9));
    /* Jésus : debout, puis à genoux, les mains levées, quand la voix dit qu'il priait « Abba » */
    const jk = lisse(entre(t, t_jesusemp, t_jesusemp + 1));
    const aJ = ap(t, t_uni - 0.2, 0.9);
    const J = C.personne(c, JX, GY, 330, C.pose({ ...C.POSES.debout, tete: -0.05 }, 'genouxOrant', jk), { tetiere: 'longs', barbe: true, jesus: true, alpha: aJ, prog: sortie(entre(t, t_uni - 0.2, t_uni + 1)) });
    /* la personne : le baptême, puis elle prie à genoux */
    const pk = lisse(entre(t, t_mvt - 0.3, t_mvt + 0.9)), leve = fenetre(t, t_crie - 0.2, t_mvt, 0.6, 0.6);
    const poseP = C.pose(C.pose({ ...C.POSES.debout, tete: 0.35 }, { ...C.POSES.debout, tete: -0.25 }, Math.max(leve, lisse(entre(t, t_bapt + 1.8, t_uni + 0.6)) * 0.3)), 'genouxOrant', pk);
    const P = C.personne(c, PX, GY, 330, poseP, { habit: MOD, tetiere: 'cheveux', alpha: ap(t, t_bapt, 0.8) });
    /* l'eau du baptême versée sur la tête */
    const bap = fenetre(t, t_bapt + 0.1, t_uni + 0.3, 0.4, 0.6);
    if (bap > 0) {
      /* l'eau seule descend sur la tête, en un mince filet et des gouttes */
      const hx = P.tete[0] + 6, hy = P.tete[1] - 26;
      trace(c, [[hx + 4, hy - 190], [hx, hy]], 1, { epaisseur: 1.6, alpha: bap * 0.5, lueur: 0 });
      for (let k = 0; k < 10; k++) { const u = ((t - t_bapt) * 1.4 + k / 10) % 1; c.save(); c.globalAlpha *= bap * 0.9 * Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(hx + (k % 3 - 1) * 4, hy - 190 + u * 190, 2.2, 4.5, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
      for (let k = 0; k < 4; k++) { const u = ((t - t_bapt) * 1.2 + k / 4) % 1; c.save(); c.globalAlpha *= bap * (1 - u); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + (k % 2 ? 1 : -1) * (10 + u * 26), hy + 6 + u * u * 40, 2, 0, Math.PI * 2); c.fill(); c.restore(); }
    }
    /* le Père se donne au Fils ; et, par le Fils, à celui qui devient enfant par adoption */
    const ray2 = sortie(entre(t, t_enfant - 0.2, t_enfant + 1.0)) * (1 - lisse(entre(t, t_mvt, t_mvt + 1)));
    const montee = ap(t, t_monte - 0.2, 0.8);
    C.source(c, SX, SY, 38, t, { force: apS, rayons: 0.8 }); if (J) rayon(c, [SX, SY], J.coeur, ray1, t, { force: apS * (1 - montee) });
    if (J && P) {
      const uni = sortie(entre(t, t_uni + 0.1, t_uni + 1));
      trace(c, [P.coeur, J.coeur], uni, { couleur: COUL.creme, epaisseur: 2, alpha: 0.55 * (1 - montee), lueur: 8 });
      if (ray2 > 0) { trace(c, [J.coeur, P.coeur], ray2, { couleur: COUL.creme, epaisseur: 2.4, alpha: 0.9, lueur: 10 }); }
      /* le mouvement de la prière : de l'Esprit dans le cœur, par le Fils, vers le Père */
      if (montee > 0) {
        const ch = [P.coeur, J.coeur, [SX, SY]];
        trace(c, ch, montee, { couleur: COUL.creme, epaisseur: 2.6, alpha: 0.9, lueur: 10 });
        const Lt = F.longueur(ch);
        for (let k = 0; k < 4; k++) {
          const u = ((t * 0.32 + k / 4) % 1); let dd = u * Lt, i = 0; const d1 = Math.hypot(ch[1][0] - ch[0][0], ch[1][1] - ch[0][1]);
          let q; if (dd < d1) q = [mix(ch[0][0], ch[1][0], dd / d1), mix(ch[0][1], ch[1][1], dd / d1)]; else { dd -= d1; const d2 = Lt - d1; q = [mix(ch[1][0], ch[2][0], dd / d2), mix(ch[1][1], ch[2][1], dd / d2)]; }
          lueur(c, q[0], q[1], 26, CREME_RGB, 0.55 * montee * Math.sin(u * Math.PI));
        }
      }
      /* l'Esprit dans le cœur */
      /* l'Esprit dans le cœur, en avant du buste : il s'avive quand la voix le nomme, et quand on l'appelle */
      const es = ap(t, t_coeurs, 1), EX = P.coeur[0] + 34, EY = P.coeur[1] + 6;
      const vif = Math.max(fenetre(t, t_dansE - 0.1, t_dansE + 1.2, 0.3, 0.8), fenetre(t, t_appeler + 0.8, t_viens + 1.4, 0.5, 0.8));
      if (es > 0) C.esprit(c, EX, EY, 60 + 16 * vif, t, { force: es * (1.5 + 0.9 * vif) });
      const aE = ap(t, t_dansE, 0.5);
      etiquette(c, 'DANS L’ESPRIT', EX + 76, EY + 92, { alpha: aE, align: 'left' }); etiquette(c, 'SAINT', EX + 76, EY + 132, { alpha: aE, align: 'left' });
      /* « Viens », dit à l'Esprit, près de sa lumière */
      const vi = fenetre(t, t_viens - 0.3, t_marie + 0.4, 0.5, 0.8);
      if (vi > 0) mot(c, '«\u00a0Viens\u00a0»', EX + 170, EY - 40, { taille: 50, couleur: COUL.creme, alpha: vi, lueur: 12 });
      /* son nom : Jésus, « le Seigneur sauve » */
      const nj = fenetre(t, t_nom, t_appeler + 0.6, 0.6, 0.8), hb = ap(t, t_sauve - 0.2, 0.6) * nj;
      if (nj > 0) {
        const y0 = 290, NX = 940;
        mot(c, 'Jésus', NX, y0, { taille: 56, couleur: COUL.creme, alpha: nj, lueur: 10 });
        if (hb > 0) {
          const parts = [['HÉBREU', { police: 'mono', taille: 30, espace: 4, couleur: COUL.creme }], ['  ·  ', { police: 'mono', taille: 30, couleur: ATT }], ['יֵשׁוּעַ', { police: 'hebreu', poids: 500, taille: 48 }], ['  ·  ', { police: 'mono', taille: 30, couleur: ATT }], ['Yeshoua', { police: 'literata', italique: true, taille: 40 }], ['  ·  ', { police: 'mono', taille: 30, couleur: ATT }], ['«\u00a0le Seigneur sauve\u00a0»', { police: 'inter', taille: 36 }]];
          const ws = parts.map(([tx, o]) => F.largeur(c, tx, o)), W = ws.reduce((a, b) => a + b, 0); let x = NX - W / 2;
          parts.forEach(([tx, o], k) => { texte(c, tx, x, y0 + 64, { ...o, align: 'left', alpha: hb, couleur: o.couleur || COUL.blanc }); x += ws[k]; });
        }
      }
    }
    /* le mot « Père », écrit par la main guidée, vient se poser sous la lumière du Père */
    const mv = sortie(entre(t, t_bapt + 0.1, t_uni + 0.4)), pa = 1 - lisse(entre(t, t_mvt - 0.5, t_mvt + 0.5));
    const pul = 1 + 0.15 * fenetre(t, t_abbaP - 0.1, t_abbaP + 0.5, 0.2, 0.6);
    C.pere(c, mix(PERE_X, SX, mv), mix(PERE_Y, SY + 170, mv), mix(PERE_T, 120, mv) * pul, { alpha: pa });
    /* les étiquettes */
    const avant = 1 - lisse(entre(t, t_mvt - 0.6, t_mvt));
    etiquette(c, 'LE FILS', JX, 812, { alpha: ap(t, t_fils, 0.6) * avant });
    etiquette(c, 'ENFANT DE DIEU PAR ADOPTION', PX, 812, { alpha: ap(t, t_enfant + 0.4, 0.6) * avant });
    etiquette(c, 'VERS LE PÈRE', SX, SY - 90, { alpha: ap(t, t_monte + 0.3, 0.5) });
    etiquette(c, 'PAR LE FILS', JX, 812, { alpha: ap(t, t_parF, 0.5) });
    /* Abba : un enfant court vers son père */
    const ab = fenetre(t, t_abba - 0.2, t_mvt - 0.2, 0.6, 0.8);
    if (ab > 0) {
      /* posé au-dessus de l'enfant et de son père, sous la citation qui s'éteint */
      const y0 = 340, AX = 420;
      etiquette(c, 'ARAMÉEN', AX, y0, { alpha: ab });
      const parts = [['אבא', { police: 'hebreu', poids: 500, taille: 60 }], ['   ·   ', { police: 'mono', taille: 30, couleur: ATT }], ['abba', { police: 'literata', italique: true, taille: 50 }], ['   ·   ', { police: 'mono', taille: 30, couleur: ATT }], ['«\u00a0père\u00a0»', { police: 'inter', taille: 46 }]];
      const ws = parts.map(([tx, o]) => F.largeur(c, tx, o)), W = ws.reduce((a, b) => a + b, 0); let x = AX - W / 2;
      parts.forEach(([tx, o], k) => { texte(c, tx, x, y0 + 80, { ...o, align: 'left', alpha: ab, couleur: o.couleur || COUL.blanc }); x += ws[k]; });
      const ae = fenetre(t, t_unenf - 0.3, t_mvt - 0.2, 0.6, 0.8);
      if (ae > 0) {
        C.personne(c, 230, GY, 320, { ...C.POSES.genoux, t: 0.1, tete: 0.1, jp: [0.9, -0.9, 0], bp: bras(0.2, 0.05), ba: bras(0.19, 0.02) }, { habit: MOD, tetiere: 'cheveux', alpha: ae });
        const u = entre(t, t_unenf - 0.3, t_jesusemp), xe = mix(500, 330, sortie(u));
        C.personne(c, xe, GY, 175, u < 1 ? { ...C.POSES.marche, bp: [1.2, 1.4, 1.5], ba: [1.0, 1.3, 1.4] } : { ...C.POSES.debout, tete: -0.2, bp: [1.6, 1.9, 2.0], ba: [1.5, 1.8, 1.9] }, { habit: MOD, tetiere: 'cheveux', enfant: true, sens: -1, alpha: ae, marche: u < 1 ? C.pas(500 - xe, 175, { total: 170, enfant: true }) : null });
      }
    }
    if (t > t_gal - 0.5 && t < t_abba + 1.2) { CIT_GAL.alpha = fenetre(t, t_gal + 0.6, t_abba + 0.3, 0.5, 0.7); if (CIT_GAL.alpha > 0) F.citation(c, t, CIT_GAL); }
    /* Marie prie avec nous */
    const am = ap(t, t_marie + 0.4, 1);
    if (am > 0) {
      const M = C.personne(c, 330, GY, 310, 'genoux', { tetiere: 'voile', alpha: am });
      const pn = sortie(entre(t, t_pourn - 0.2, t_pourn + 1.2));
      if (pn > 0 && J) trace(c, bezier([[M.coeur[0] + 10, M.coeur[1] - 10], [600, 300], [900, 330], [J.coeur[0], J.coeur[1]]], 30), pn, { couleur: COUL.creme, epaisseur: 1.6, alpha: 0.6, lueur: 6 });
      mot(c, '«\u00a0Je vous salue Marie\u00a0»', M.tete[0] - 20, M.tete[1] - 70, { taille: 32, poids: 400, alpha: ap(t, t_jvsm, 0.6), couleur: COUL.creme });
    }
  } });


  /* ── 8. L'humilité : le mendiant à la porte (256,7 → 282,4) ── */
  const t_attitude = Q('une attitude ouvre la porte', 257.5), t_humil = Q('l’humilité', 259.5), t_mend = Q('comme un mendiant', 263), t_recu = Q('qui a tout reçu', 264.5), t_attendt = Q('attend tout de lui', 266);
  const t_auda = Q('Cette humilité rend audacieux', 267.5), t_ose = Q('ose tout attendre', 272), t_sait = Q('Dieu sait déjà tout', 274.5), t_invite = Q('il nous invite pourtant', 277);
  const t_thomas = Q('Saint Thomas d’Aquin l’explique', 279.5), t_eter = Q('de toute éternité', 281);
  /* assis par terre, les genoux relevés, la main tendue paume ouverte, la tête basse */
  const MENDIANT = { t: 0.3, tete: 0.5, bp: [1.3, 1.5, 1.55], ba: [0.7, 1.2, 1.3], jp: [2.4, -1.71, 0], ja: [2.3, -1.62, 0] };
  const BAIE = { x0: 1240, x1: 1440, haut: 390 };
  F.scene({ id: 'r8-humilite', t0: t_cote + 0.2, t1: t_eter + 0.2, fonduEntree: 0.9, fonduFin: 0.9, dessine(c, s) {
    const t = s.t, Y = 770;
    trace(c, [[200, Y], [1800, Y]], sortie(entre(t, t_cote - 0.3, t_cote + 1)), { epaisseur: 1.6, alpha: 0.5, lueur: 0 });
    /* le mur et la porte : une porte en arc dans un mur de pierre ; à « l'humilité », elle s'ouvre et la lumière sort */
    const am = ap(t, t_cote - 0.2, 1);
    const { x0, x1, haut } = BAIE, ya = haut + 100, rr = (x1 - x0) / 2;
    const ouv = lisse(entre(t, t_humil, t_humil + 1.6));
    const fort = ouv * (0.8 + 0.25 * ap(t, t_ose, 1.2));
    c.save(); c.globalAlpha *= am;
    const arc = []; for (let k = 0; k <= 24; k++) { const q = Math.PI + k / 24 * Math.PI; arc.push([(x0 + x1) / 2 + Math.cos(q) * rr, ya + Math.sin(q) * rr]); }
    const baie = [[x0, Y]].concat([[x0, ya]], arc, [[x1, ya], [x1, Y]]);
    if (fort > 0) {
      /* la lumière dans l'embrasure, et la nappe qu'elle pose sur le sol devant la porte */
      c.save(); c.beginPath(); baie.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
      const g = c.createLinearGradient(0, haut, 0, Y); g.addColorStop(0, `rgba(255,248,230,${0.35 * fort})`); g.addColorStop(1, `rgba(255,248,230,${0.15 * fort})`); c.fillStyle = g; c.fillRect(x0, haut - rr, x1 - x0, Y - haut + rr);
      c.restore();
      C.source(c, (x0 + x1) / 2 + 30, ya + 60, 34, t, { force: fort, rayons: fort * 0.5 });
      c.save(); c.globalAlpha *= 0.22 * fort; const gs = c.createLinearGradient(x0, 0, 700, 0); gs.addColorStop(0, 'rgba(255,248,230,1)'); gs.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = gs;
      c.beginPath(); c.moveTo(x0, Y); c.lineTo(x1, Y); c.lineTo(640, Y + 60); c.lineTo(640, Y + 16); c.closePath(); c.fill(); c.restore();
    }
    trace(c, baie, 1, { epaisseur: 2.4, lueur: 5 });
    /* le vantail : il pivote sur ses gonds, côté droit, et s'efface en s'ouvrant */
    const vl = mix(x1 - x0, 26, ouv);
    const vant = [[x1, Y], [x1 - vl, Y], [x1 - vl, ya - rr * 0.55 * (1 - ouv)], [x1, ya]];   /* il s'ouvre vers l'intérieur : on le voit de plus en plus de chant */
    c.fillStyle = '#000'; c.beginPath(); vant.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
    trace(c, vant.concat([vant[0]]), 1, { epaisseur: 2, lueur: 0, alpha: 0.9 });
    /* le mur, ses pierres */
    trace(c, [[1080, Y], [1080, 300], [1620, 300], [1620, Y]], 1, { epaisseur: 1.8, alpha: 0.5, lueur: 0 });
    for (let r = 1; r < 10; r++) { const yy = 300 + r * 50; const xs = r % 2 ? [1080, 1160] : [1080, 1120, 1200]; trace(c, [[1080, yy], [x0 - 4, yy]], 1, { epaisseur: 1, alpha: 0.22, lueur: 0 }); trace(c, [[x1 + 4, yy], [1620, yy]], 1, { epaisseur: 1, alpha: 0.22, lueur: 0 }); }
    c.restore();
    /* le mendiant, assis à la porte, la main tendue ; il se redresse et ose tout attendre */
    const ri = lisse(entre(t, t_auda + 0.2, t_auda + 1.6));
    const pose = C.pose(MENDIANT, { ...C.POSES.genouxOrant, tete: -0.3 }, ri);
    const p = C.personne(c, 860, Y, 330, pose, { habit: MOD, tetiere: 'cheveux', alpha: ap(t, t_attitude - 0.4, 1) });
    /* la lumière vient dans la main ouverte */
    const re = sortie(entre(t, t_recu - 0.3, t_attendt + 0.5));
    if (re > 0 && p) {
      const a = [(x0 + x1) / 2 + 30, ya + 60], b = p.main;   /* le rayon part de la lumière elle-même */
      trace(c, [a, b], re, { couleur: COUL.creme, epaisseur: 2, alpha: 0.7 * (1 - ri * 0.5), lueur: 10 });
      lueur(c, b[0], b[1], 40 + 30 * ri, CREME_RGB, 0.45 * re);
    }
    if (ri > 0 && p) { lueur(c, p.main[0], p.main[1], 90, CREME_RGB, 0.25 * ri * fort); }
    /* le mot */
    mot(c, 'l’humilité', 960, 170, { taille: 64, couleur: COUL.creme, alpha: ap(t, t_humil, 0.6) * (1 - lisse(entre(t, t_sait, t_sait + 0.8))), lueur: 10 });
    etiquette(c, 'LE MENDIANT DE DIEU', 860, 822, { alpha: ap(t, t_mend, 0.6) * (1 - ri), couleur: ATT });
    etiquette(c, 'L’AUDACE', 860, 822, { alpha: ri * (1 - lisse(entre(t, t_sait, t_sait + 0.8))) });
  } });

  /* saint Thomas d'Aquin : son nom reste par-dessus le passage vers le champ */
  F.scene({ id: 'r8b-thomas', t0: t_thomas - 0.1, t1: t_eter + 2.6, fonduEntree: 0.6, fonduFin: 0.8, dessine(c, s) {
    mot(c, 'Saint Thomas d’Aquin', 960, 170, { taille: 46 });
    etiquette(c, 'XIIIᵉ SIÈCLE', 960, 222);
  } });

  /* ── 9. Les semailles et la moisson ; la demande creuse le désir (282,0 → 298,8) ── */
  const t_voulu = Q('Dieu a voulu donner', 283), t_nos = Q('par nos prières', 285), t_ilen = Q('Il en va un peu', 286.5), t_moisson = Q('la moisson', 287.5), t_dieudonne = Q('que Dieu donne', 288.5), t_semailles = Q('les semailles du paysan', 289.5);
  const t_endem = Q('En demandant', 291), t_entre = Q('on entre dans ce que Dieu', 292), t_creuse = Q('la demande creuse', 294.5), t_desir = Q('le désir de recevoir', 296), t_donner = FD('ce qu’il veut donner', 297);
  const HZ = 520;                                     /* l'horizon du champ */
  const EPIS = (function () { const r = C.graine(2024), out = []; for (let i = 0; i < 120; i++) { const y = HZ + 20 + Math.pow(r(), 0.8) * 330, k = (y - HZ) / 350, x = 960 + (r() - 0.5) * (300 + 1500 * k); out.push([x, y, k, r()]); } return out.sort((a, b) => a[1] - b[1]); })();
  const semeurX = t => mix(260, 1500, entre(t, t_eter - 1.4, t_semailles + 0.8));
  F.scene({ id: 'r9-semailles', t0: t_eter - 0.6, t1: t_donner - 0.25, fonduEntree: 0.9, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, pa = ap(t, t_eter - 0.5, 1.2);
    const recul = lisse(entre(t, t_endem - 0.3, t_endem + 1.2));          /* le champ passe en retrait quand paraît la personne qui demande */
    c.save();
    /* le champ labouré : l'horizon et les sillons qui fuient vers lui */
    trace(c, [[60, HZ], [1860, HZ]], sortie(pa), { epaisseur: 1.5, alpha: 0.5, lueur: 0 });
    for (let k = -9; k <= 9; k++) trace(c, [[960 + k * 70, HZ], [960 + k * 330, 880]], sortie(pa), { epaisseur: 1, alpha: 0.2, lueur: 0 });
    /* le semeur marche le long du champ ; sa main jette le grain à la volée */
    /* à sa juste taille dans la perspective du champ : un homme deux fois plus haut que les épis à la même distance */
    const sx = semeurX(t), Ys = 760, Hs = 200;
    const ph = C.pas(sx - 260, Hs), bal = Math.sin(ph * Math.PI);
    const pose = { ...C.POSES.marche, tete: 0.15, bp: [0.6 + 0.7 * bal, 0.9 + 0.6 * bal, 1.0 + 0.6 * bal], ba: [0.35, 1.5, 1.6] };
    const as = ap(t, t_eter - 0.4, 0.8) * (1 - recul);
    if (as > 0) {
      /* le paysan de son temps : une tunique courte, serrée à la taille, sur des chausses ; le sac de semence en bandoulière */
      const p = C.personne(c, sx, Ys, Hs, pose, { habit: MOD, tetiere: 'cheveux', barbe: true, alpha: as, marche: ph });
      if (p) {
        const hx = p.hanche[0], hy = p.hanche[1], ex = p.epaule[0], ey = p.epaule[1];
        const tun = [[ex - 0.06 * Hs, ey + 0.02 * Hs], [ex + 0.065 * Hs, ey + 0.02 * Hs], [hx + 0.08 * Hs, hy], [hx + 0.12 * Hs, hy + 0.21 * Hs], [hx - 0.1 * Hs, hy + 0.21 * Hs], [hx - 0.08 * Hs, hy]];
        c.save(); c.globalAlpha *= as; c.lineJoin = 'round';
        c.beginPath(); tun.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = '#000'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.stroke();
        c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx - 0.085 * Hs, hy - 0.01 * Hs); c.lineTo(hx + 0.085 * Hs, hy - 0.01 * Hs); c.stroke();
        /* la sangle, de l'épaule à la hanche opposée, et le sac devant le ventre */
        c.beginPath(); c.moveTo(ex - 0.04 * Hs, ey + 0.01 * Hs); c.lineTo(hx + 0.07 * Hs, hy - 0.06 * Hs); c.stroke();
        c.beginPath(); c.ellipse(hx + 0.09 * Hs, hy - 0.03 * Hs, 0.055 * Hs, 0.07 * Hs, 0.2, 0, Math.PI * 2); c.fill(); c.lineWidth = 2; c.stroke();
        c.restore();
        /* les grains, en arc, qui tombent devant lui */
        for (let k = 0; k < 14; k++) { const u = ((t * 1.3 + k / 14) % 1), gx = p.main[0] + u * 140 + (k % 3) * 12, gy = p.main[1] + u * u * (Ys - p.main[1]) * 1.0 - Math.sin(u * Math.PI) * 30; c.save(); c.globalAlpha *= as * 0.8 * (1 - u); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy, 2, 0, Math.PI * 2); c.fill(); c.restore(); }
      }
    }
    /* le blé lève là où le grain est tombé, puis il mûrit sous la lumière : c'est Dieu qui donne la moisson */
    const mur = lisse(entre(t, t_dieudonne + 0.2, t_semailles + 0.6));
    c.save(); c.lineCap = 'round';
    for (const [x, y, k, r] of EPIS) {
      const pousse = lisse(entre(t, Math.max(t_moisson - 0.4, mix(t_eter - 1.4, t_semailles + 0.8, (x - 260) / 1240) + 0.6), Math.max(t_moisson + 0.6, mix(t_eter - 1.4, t_semailles + 0.8, (x - 260) / 1240) + 1.6)));
      if (pousse <= 0) continue;
      const h = (40 + 90 * k) * pousse, e = 0.4 + 0.6 * k, pen = Math.sin(t * 1.1 + x * 0.01) * 4 * k;
      const coul = mur > 0.5 ? COUL.creme : '#fff';
      c.globalAlpha = 0.5 + 0.4 * k;
      c.strokeStyle = coul; c.lineWidth = 1 + k;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + pen * 0.4, y - h * 0.6, x + pen, y - h); c.stroke();
      if (pousse > 0.6) { c.fillStyle = coul; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + pen + (i % 2 ? 3 : -3) * e, y - h - i * 7 * e, 2.6 * e, 5 * e, i % 2 ? 0.4 : -0.4, 0, Math.PI * 2); c.fill(); } }
    }
    c.restore();
    C.voile(c, 0.55 * recul);
    c.restore();
    /* la lumière qui donne la moisson */
    const so = ap(t, t_dieudonne - 0.2, 1);
    const P0 = [960, 150];
    if (so > 0) C.source(c, P0[0], P0[1], 38, t, { force: so, rayons: so });
    etiquette(c, 'LA MOISSON · DIEU', 620, 470, { alpha: ap(t, t_dieudonne, 0.6) * (1 - recul) });
    etiquette(c, 'LES SEMAILLES · L’HOMME', semeurX(t), 490, { alpha: ap(t, t_semailles, 0.6) * (1 - recul), couleur: ATT });
    /* la personne qui demande : à genoux, les mains ouvertes ; son cœur se creuse et la lumière le remplit */
    const ap2 = ap(t, t_endem - 0.2, 1);
    if (ap2 > 0) {
      const pose2 = { ...C.POSES.genoux, tete: -0.2, bp: C.POSES.mains.bp, ba: C.POSES.mains.ba };
      const p = C.personne(c, 700, 860, 330, pose2, { habit: MOD, tetiere: 'longs', alpha: ap2 });
      const cr = lisse(entre(t, t_creuse, t_creuse + 1.6)), rem = lisse(entre(t, t_desir, t_desir + 1.0));   /* le cœur est plein avant la fin de la phrase, et le reste */
      const r = mix(20, 34, cr), hx = p.coeur[0], hy = p.coeur[1];
      /* le désir qui se creuse : des contours qui s'enfoncent vers le centre */
      for (let k = 1; k <= 3; k++) if (cr > 0) C.coeur(c, hx, hy + k * 2 * cr, r * (1 - k * 0.2 * cr), 1, { alpha: 0.35 * cr, epaisseur: 1.2 });
      C.coeur(c, hx, hy, r, 1, { allume: rem, t, battement: rem > 0.5, alpha: ap2 });
      const fl = sortie(entre(t, t_desir - 0.4, t_desir + 0.7));
      if (fl > 0) trace(c, [[P0[0], P0[1] + 30], [hx, hy - r * 0.6]], fl, { couleur: COUL.creme, epaisseur: 2.4, alpha: 0.8, lueur: 12 });
      etiquette(c, 'LE DÉSIR DE RECEVOIR', p.tete[0] - 50, p.tete[1] - 30, { alpha: ap(t, t_desir, 0.6), align: 'right' });
    }
  } });

  window.MAIN1B = { geo, bras, etiquette, mot, ap, citation, main };
})();
