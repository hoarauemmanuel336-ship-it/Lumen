/* ════════════════════════════════════════════════════════════════════
   LE DESSIN COMMUN · tout ce qui reparaît d'une partie à l'autre
   ════════════════════════════════════════════════════════════════════
   Chaque forme qui revient au fil du film naît d'ici, avec ses vues et
   ses états, pour que le spectateur la reconnaisse d'un coup d'œil.
   Les scènes la reprennent et la cadrent ; une forme qui doit changer
   change ici, et partout à la fois.

   C.source      la lumière de Celui qui est : un foyer qui rayonne
   C.buisson     le buisson de l'Horeb, qui brûle sans se consumer
   C.tetragramme les quatre lettres du Nom, en hébreu
   C.credo       « Je crois en un seul Dieu »
   C.shema       שמע ישראל, « Shema · écoute »
   C.chemin      le chemin des six étapes (C.ETAPES, C.cheminPoints)
   C.croix       la Croix
   C.chene, C.homme, C.etoile   les trois créatures de « Celui qui est » (o.pointille : seulement pensées)
   C.carte       le Proche-Orient ancien, d'après Natural Earth et Pleiades
   C.titrePartie l'ouverture de chaque partie
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, sortie, texte, trace, bezier, cercle, lueur, COUL, CREME_RGB } = F;
  const C = {};

  /* hasard reproductible : la même graine donne toujours le même dessin */
  function graine(n) { let s = n >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  C.graine = graine;

  /* ── LA SOURCE ── un foyer de lumière, sans visage ni contour : il
     rayonne, et ses rayons atteignent ce qui existe. o.rayons (0→1) fait
     naître les rayons ; o.force règle l'éclat. */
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
        c.strokeStyle = g; c.lineWidth = 2.2; c.shadowColor = `rgb(${crem})`; c.shadowBlur = 10;
        c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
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

  /* ── LE NOM ── יהוה, écrit de droite à gauche, lettre par lettre ;
     o.translit (0→1) fait naître « Y H W H » dessous, lettre par lettre ;
     o.translitAlpha les éteint ensemble */
  C.tetragramme = function (c, x, y, taille, prog = 1, o = {}) {
    const lettres = ['י', 'ה', 'ו', 'ה'];
    c.save(); c.font = '500 ' + taille + 'px "Frank Ruhl Libre", serif'; c.textBaseline = 'alphabetic';
    const g0 = c.globalAlpha; /* le fondu de la scène */
    const ws = lettres.map(l => c.measureText(l).width), gap = taille * 0.12, Lt = ws.reduce((a, b) => a + b, 0) + gap * 3;
    let xx = x + Lt / 2;
    lettres.forEach((l, i) => {
      const a = lisse(clamp(prog * 4 - i));
      xx -= ws[i];
      if (a > 0) { c.globalAlpha = g0 * (o.alpha == null ? 1 : o.alpha) * a; c.fillStyle = o.couleur || COUL.blanc; c.shadowColor = o.couleur || '#fff'; c.shadowBlur = o.lueur == null ? 18 : o.lueur; c.fillText(l, xx, y + (1 - a) * taille * 0.08); }
      xx -= gap;
    });
    c.restore();
    if (o.translit) {
      const L = ['Y', 'H', 'W', 'H'], pas = Lt / 4;
      L.forEach((l, i) => texte(c, l, x + Lt / 2 - pas * (i + 0.5), y + taille * 0.62, { police: 'mono', taille: taille * 0.2, couleur: COUL.creme, alpha: (o.alpha == null ? 1 : o.alpha) * (o.translitAlpha == null ? 1 : o.translitAlpha) * lisse(clamp(o.translit * 4 - i)), espace: 2 }));
    }
    return Lt;
  };

  /* ── LE CREDO ── la première phrase, et sa petite étiquette */
  C.credo = function (c, x, y, prog = 1, o = {}) {
    const taille = o.taille || 84;
    texte(c, o.suite ? 'Je crois en un seul Dieu,' : 'Je crois en un seul Dieu', x, y, { police: 'cormorant', poids: 600, taille, prog, lueur: 10, alpha: o.alpha, couleur: o.couleur });
    /* o.suite (0→1) : la phrase continue à la ligne, « le Père tout-puissant » */
    const sl = o.suite ? taille * 1.02 : 0;
    if (o.suite) texte(c, 'le Père tout-puissant', x, y + sl, { police: 'cormorant', poids: 600, taille, prog: clamp(o.suite), lueur: 10, alpha: o.alpha, couleur: o.couleurSuite });
    if (o.etiquette !== false) texte(c, o.etiquette || 'LE CREDO · PREMIÈRE PHRASE', x, y + sl + taille * 0.62, { police: 'mono', taille: Math.max(24, Math.round(taille * 0.2)), couleur: COUL.creme, espace: 4, alpha: (o.alpha == null ? 1 : o.alpha) * lisse(clamp(prog * 2 - 1)) });
  };

  /* ── LE SHEMA ── שמע ישראל, écrit de droite à gauche comme l'hébreu se
     lit ; sous le premier mot, son nom et son sens : « Shema · écoute ».
     (x, y) est le centre de la ligne ; o.sens (0→1) fait naître l'étiquette. */
  C.shema = function (c, x, y, taille, prog = 1, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha, coul = o.couleur || COUL.blanc;
    c.save(); c.font = '500 ' + taille + 'px "Frank Ruhl Libre", serif';
    const m1 = 'שמע', m2 = 'ישראל', esp = taille * 0.42;
    const w1 = c.measureText(m1).width, w2 = c.measureText(m2).width, L = w1 + esp + w2;
    const droite = x + L / 2, gauche = x - L / 2;
    /* l'écriture avance de droite à gauche : on découvre la ligne depuis la droite */
    const p = clamp(prog);
    if (p > 0) {
      c.beginPath(); c.rect(droite - L * p - taille * 0.1, y - taille * 1.3, L * p + taille * 0.3, taille * 1.8); c.clip();
      c.globalAlpha *= a0; c.fillStyle = coul; c.shadowColor = coul; c.shadowBlur = o.lueur == null ? 16 : o.lueur;
      c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
      c.fillText(m1, droite, y);
      c.fillText(m2, droite - w1 - esp, y);
    }
    c.restore();
    const cx1 = droite - w1 / 2, sens = o.sens == null ? 0 : clamp(o.sens);
    if (sens > 0) {
      texte(c, 'Shema', cx1, y + taille * 0.62, { police: 'inter', italique: true, taille: Math.round(taille * 0.26), alpha: a0 * lisse(clamp(sens * 2)) });
      texte(c, 'ÉCOUTE', cx1, y + taille * 0.98, { police: 'mono', taille: Math.max(24, Math.round(taille * 0.17)), couleur: COUL.creme, espace: 3, alpha: a0 * lisse(clamp(sens * 2 - 1)) });
    }
    return { L, gauche, droite, shema: [cx1, y], israel: [gauche + w2 / 2, y] };
  };

  /* ── LE CHEMIN DES SIX ÉTAPES ── un chemin qui part à gauche et monte
     doucement vers la droite ; six stations numérotées comme les titres
     « PARTIE i SUR 6 ». o.prog trace le chemin, o.noms[i] (0→1) pose le
     nom de chaque station, o.actif est la station dite à cet instant
     (crème), o.allume[i] (0→1) la rallume en crème. Cadre : x 200 → 1720,
     y 640 → 300 par défaut. */
  C.ETAPES = ['Un seul Dieu', 'Un Nom donné', 'Celui qui est', 'Ce que Dieu est', 'Dieu est amour', 'Au-delà de tout, au plus intime de tout'];
  C.cheminPoints = function (o = {}) {
    const x0 = o.x0 == null ? 200 : o.x0, x1 = o.x1 == null ? 1720 : o.x1, y0 = o.y0 == null ? 640 : o.y0, y1 = o.y1 == null ? 300 : o.y1;
    const st = [];
    for (let i = 0; i < 6; i++) { const u = i / 5; st.push([mix(x0, x1, u), mix(y0, y1, u * u * 0.35 + u * 0.65) + Math.sin(u * Math.PI * 2.2) * 26]); }
    return st;
  };
  C.chemin = function (c, o = {}) {
    const st = C.cheminPoints(o), a0 = o.alpha == null ? 1 : o.alpha;
    /* le chemin passe par les six stations en courbe douce */
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const [ax, ay] = st[i], [bx, by] = st[i + 1], mx = (ax + bx) / 2;
      for (let k = 0; k <= 16; k++) { const u = k / 16; const x = mix(ax, bx, u); const y = mix(ay, by, lisse(u)); if (i === 0 || k > 0) pts.push([x, y]); }
    }
    const prog = o.prog == null ? 1 : o.prog;
    trace(c, pts, prog, { epaisseur: 2, couleur: COUL.blanc, alpha: 0.55 * a0, lueur: 8 });
    st.forEach(([x, y], i) => {
      const atteint = clamp((prog * 5 - i) * 3 + 1);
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
        const lignes = i === 5 ? ['Au-delà de tout,', 'au plus intime de tout'] : [C.ETAPES[i]];
        const haut = i % 2 === 0; /* les noms alternent au-dessus et au-dessous, pour ne jamais se toucher */
        lignes.forEach((l, k) => texte(c, l, x, haut ? y - 48 - (lignes.length - 1 - k) * 42 : y + 70 + k * 42, { police: 'inter', poids: 500, taille: 36, couleur: coul, alpha: a0 * lisse(nom) * (0.75 + 0.25 * allume), lueur: allume * 10 }));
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
  const CHENE = (function () {
    const rnd = graine(2024), br = [];
    function br_(x, y, a, L, ep, p) { const pts = [[x, y]]; let px = x, py = y, aa = a; for (let k = 1; k <= 5; k++) { aa += (rnd() - 0.5) * 0.35; px += Math.cos(aa) * L / 5; py += Math.sin(aa) * L / 5; pts.push([px, py]); } br.push({ pts, ep, p }); if (p < 3) { br_(px, py, aa - 0.5 - rnd() * 0.2, L * 0.7, ep * 0.62, p + 1); br_(px, py, aa + 0.45 + rnd() * 0.2, L * 0.68, ep * 0.6, p + 1); if (p < 1) br_(px, py, aa + (rnd() - 0.5) * 0.2, L * 0.72, ep * 0.6, p + 1); } }
    br_(0, -0.36, -Math.PI / 2 - 0.55, 0.24, 6, 1); br_(0, -0.36, -Math.PI / 2 + 0.5, 0.24, 6, 1); br_(0, -0.40, -Math.PI / 2 + 0.05, 0.22, 5, 1);
    /* houppier : contour fait de lobes arrondis, comme le feuillage d'un chêne */
    /* le houppier : une ellipse festonnée, chaque feston un arc de cercle
       bombé vers l'extérieur, de tailles inégales comme les masses de
       feuillage d'un chêne */
    /* un chêne isolé : houppier large et bas, plus large que haut */
    const cx = 0, cy = -0.64, rx = 0.56, ry = 0.28, n = 15, lob = [];
    for (let i = 0; i <= n; i++) { const a = Math.PI * (0.93 + i / n * 1.14); const j = i === 0 || i === n ? 1 : 1 + (rnd() - 0.5) * 0.06; lob.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
    const contour = [];
    for (let i = 0; i < lob.length - 1; i++) {
      const a = lob[i], b = lob[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L; /* normale extérieure */
      const bomb = L * (0.55 + rnd() * 0.25);
      contour.push(...bezier([a, [a[0] + nx * bomb, a[1] + ny * bomb], [b[0] + nx * bomb, b[1] + ny * bomb], b], 10).slice(i ? 1 : 0));
    }
    const bas = bezier([lob[lob.length - 1], [0.36, -0.42], [0.18, -0.4], [0.04, -0.42]], 10).concat(bezier([[-0.04, -0.42], [-0.2, -0.4], [-0.38, -0.42], lob[0]], 10));
    return { br, contour, bas };
  })();
  C.chene = function (c, x, y, h, prog = 1, o = {}) {
    const P = pts => pts.map(([a, b]) => [x + a * h, y + b * h]);
    const op = { couleur: o.couleur || COUL.blanc, alpha: o.alpha, lueur: o.lueur == null ? 8 : o.lueur };
    if (o.pointille) { op.pointille = [5, 7]; op.lueur = 0; op.alpha = (o.alpha == null ? 1 : o.alpha) * 0.45; }
    /* le tronc, large au pied, avec ses racines qui s'étalent */
    /* un tronc de vieil arbre, épais, évasé au pied */
    const tronc = bezier([[-0.1, 0], [-0.065, -0.1], [-0.055, -0.25], [-0.05, -0.4]], 10);
    const tronc2 = bezier([[0.1, 0], [0.065, -0.1], [0.055, -0.25], [0.05, -0.4]], 10);
    trace(c, P([[-0.2, 0.005], [-0.1, 0]]), clamp(prog * 3), { ...op, epaisseur: 2 });
    trace(c, P([[0.2, 0.005], [0.1, 0]]), clamp(prog * 3), { ...op, epaisseur: 2 });
    trace(c, P(tronc), clamp(prog * 3), { ...op, epaisseur: 2.4 });
    trace(c, P(tronc2), clamp(prog * 3), { ...op, epaisseur: 2.4 });
    /* les branches restent dans le houppier : elles ne sortent jamais du feuillage */
    c.save(); c.beginPath();
    P(CHENE.contour.concat(CHENE.bas)).forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.clip();
    for (const b of CHENE.br) trace(c, P(b.pts), clamp(prog * 3 - b.p * 0.45), { ...op, epaisseur: Math.max(1, b.ep * h / 520) });
    c.restore();
    trace(c, P(CHENE.contour), clamp(prog * 2.2 - 1.1), { ...op, epaisseur: 2.2 });
    trace(c, P(CHENE.bas), clamp(prog * 2.2 - 1.1), { ...op, epaisseur: 1.6, alpha: (o.alpha == null ? 1 : o.alpha) * 0.7 });
  };
  /* l'homme : une personne debout, de face, en tunique, les bras le long
     du corps ; pieds en (x, y), hauteur h (la tête fait un huitième) */
  const HOMME = (function () {
    const s = 1 / 8; /* une tête */
    const tete = cercle(0, -7.5 * s, 0.42 * s, 48, Math.PI / 2);
    const cou = [[-0.16 * s, -7.05 * s], [-0.18 * s, -6.7 * s]];
    const cou2 = [[0.16 * s, -7.05 * s], [0.18 * s, -6.7 * s]];
    /* épaules, bras, tunique jusqu'aux mollets, d'un seul trait de chaque côté */
    const cote = sgn => bezier([
      [sgn * 0.18 * s, -6.7 * s], [sgn * 0.6 * s, -6.6 * s], [sgn * 0.95 * s, -6.5 * s], [sgn * 1.0 * s, -6.1 * s],          /* épaule */
      [sgn * 1.08 * s, -5.3 * s], [sgn * 1.1 * s, -4.5 * s], [sgn * 1.12 * s, -3.85 * s],                                   /* bras */
      [sgn * 1.13 * s, -3.6 * s], [sgn * 0.98 * s, -3.55 * s], [sgn * 0.95 * s, -3.8 * s],                                  /* main */
      [sgn * 0.9 * s, -4.4 * s], [sgn * 0.85 * s, -5.0 * s], [sgn * 0.78 * s, -5.5 * s],                                    /* intérieur du bras */
      [sgn * 0.8 * s, -4.4 * s], [sgn * 0.95 * s, -2.2 * s], [sgn * 0.92 * s, -0.45 * s],                                   /* tunique */
    ], 10);
    const ourlet = bezier([[-0.92 * s, -0.45 * s], [-0.35 * s, -0.38 * s], [0.35 * s, -0.38 * s], [0.92 * s, -0.45 * s]], 12);
    /* chevilles et pieds, posés au sol, légèrement tournés vers l'extérieur */
    const pied = sgn => bezier([[sgn * 0.14 * s, -0.4 * s], [sgn * 0.14 * s, -0.2 * s], [sgn * 0.12 * s, -0.08 * s], [sgn * 0.12 * s, 0], [sgn * 0.3 * s, 0.02 * s], [sgn * 0.55 * s, 0.02 * s], [sgn * 0.62 * s, -0.04 * s], [sgn * 0.6 * s, -0.12 * s], [sgn * 0.45 * s, -0.16 * s], [sgn * 0.36 * s, -0.22 * s], [sgn * 0.36 * s, -0.32 * s], [sgn * 0.36 * s, -0.4 * s]], 8);
    const jambe = pied, jambeI = sgn => [];
    const ceinture = bezier([[-0.82 * s, -4.15 * s], [-0.3 * s, -4.05 * s], [0.3 * s, -4.05 * s], [0.82 * s, -4.15 * s]], 10);
    return { tete, cou, cou2, g: cote(-1), d: cote(1), ourlet, jambes: [jambe(-1), jambe(1), jambeI(-1), jambeI(1)], ceinture };
  })();
  C.homme = function (c, x, y, h, prog = 1, o = {}) {
    const P = pts => pts.map(([a, b]) => [x + a * h, y + b * h]);
    const op = { couleur: o.couleur || COUL.blanc, alpha: o.alpha, lueur: o.lueur == null ? 8 : o.lueur, epaisseur: o.epaisseur || 2.2 };
    if (o.pointille) { op.pointille = [5, 7]; op.lueur = 0; op.alpha = (o.alpha == null ? 1 : o.alpha) * 0.45; }
    /* le corps est plein : il cache ce qui passe derrière lui (sol, herbe, traits du décor) */
    const plein = o.pointille ? 0 : lisse(clamp(prog * 2 - 1));
    if (plein > 0) {
      const corps = P(HOMME.g.concat(HOMME.ourlet, HOMME.d.slice().reverse())), tt = P(HOMME.tete);
      c.save(); c.globalAlpha *= (o.alpha == null ? 1 : o.alpha) * plein; c.fillStyle = o.remplir || '#000';
      c.beginPath(); corps.forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill();
      c.beginPath(); tt.forEach(([a, b], k) => k ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill();
      c.restore();
    }
    trace(c, P(HOMME.tete), clamp(prog * 3), op);
    trace(c, P(HOMME.cou), clamp(prog * 3 - 0.5), op); trace(c, P(HOMME.cou2), clamp(prog * 3 - 0.5), op);
    trace(c, P(HOMME.g), clamp(prog * 2 - 0.5), op); trace(c, P(HOMME.d), clamp(prog * 2 - 0.5), op);
    trace(c, P(HOMME.ceinture), clamp(prog * 2 - 1), { ...op, epaisseur: 1.4, alpha: (o.alpha == null ? 1 : o.alpha) * 0.7 });
    trace(c, P(HOMME.ourlet), clamp(prog * 2 - 1), op);
    for (const j of HOMME.jambes) if (j.length) trace(c, P(j), clamp(prog * 2 - 1.2), { ...op, epaisseur: op.epaisseur * 0.85 });
  };
  /* l'étoile : un point d'une grande intensité, sa lueur et ses aigrettes */
  C.etoile = function (c, x, y, r, t, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, sc = 1 + 0.06 * Math.sin(t * 2.1);
    if (o.pointille) {
      /* l'étoile seulement pensée : le contour de ses quatre branches, en pointillé, sans lumière */
      const pts = []; for (let k = 0; k <= 8; k++) { const ang = k * Math.PI / 4 - Math.PI / 2, R = k % 2 ? r * 0.45 : r * 2.2; pts.push([x + Math.cos(ang) * R, y + Math.sin(ang) * R]); }
      trace(c, pts, 1, { epaisseur: 1.6, pointille: [4, 6], lueur: 0, alpha: a * 0.45 });
      return;
    }
    c.save(); c.globalAlpha *= a;
    lueur(c, x, y, r * 3.2 * sc, '255,255,255', 0.22);
    lueur(c, x, y, r * 1.1, '255,255,255', 0.7);
    c.globalCompositeOperation = 'lighter';
    for (const [dx, dy, L] of [[1, 0, 2.6], [0, 1, 2.6], [0.7071, 0.7071, 1.3], [0.7071, -0.7071, 1.3]]) {
      const g = c.createLinearGradient(x - dx * r * L, y - dy * r * L, x + dx * r * L, y + dy * r * L);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - dx * r * L * sc, y - dy * r * L * sc); c.lineTo(x + dx * r * L * sc, y + dy * r * L * sc); c.stroke();
    }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.22, 0, Math.PI * 2); c.fill();
    c.restore();
  };

  /* ── LA CARTE ── le Proche-Orient ancien : côtes, fleuves et lacs de
     Natural Earth, lieux de Pleiades. o.prog trace les côtes ; o.fleuves
     les fait couler ; o.lieux : { nom: { alpha, accent } } ; o.cam :
     [x, y, zoom] pour cadrer une région. */
  C.CARTE = window.CARTE_PO;
  C.NOMS = { jerusalem: 'Jérusalem', babylone: 'Babylone', ninive: 'Ninive', memphis: 'Memphis', horeb: 'Horeb', damas: 'Damas', athenes: 'Athènes', corinthe: 'Corinthe', nazareth: 'Nazareth', capharnaum: 'Capharnaüm', jericho: 'Jéricho' };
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
      const oN = { police: 'inter', poids: 500, taille: 24 / z, couleur: coul, alpha: a, align: v.align || 'left' };
      halo(c, v.nom || C.NOMS[k], p.x + dx / z, p.y + dy / z, oN, z);
      texte(c, v.nom || C.NOMS[k], p.x + dx / z, p.y + dy / z, oN);
    }
    if (o.regions) for (const r of o.regions) { const oR = { police: 'mono', taille: Math.max(24, r.taille || 24) / z, espace: 6 / z, couleur: r.accent ? COUL.creme : 'rgba(255,255,255,0.55)', alpha: (r.alpha == null ? 1 : r.alpha) * al }; halo(c, r.nom, r.x, r.y, oR, z); texte(c, r.nom, r.x, r.y, oR); }
    c.restore();
    /* le bas de la carte s'éteint doucement avant la bande des sous-titres */
    c.globalCompositeOperation = 'destination-out';
    const g = c.createLinearGradient(0, F.ZONE - 80, 0, F.ZONE); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = g; c.fillRect(0, F.ZONE - 80, F.W, 80);
    c.restore();
  };
  /* un halo noir sous un nom posé sur la carte : les tracés qui passent dessous ne traversent plus ses lettres */
  function halo(c, s, x, y, o, z) {
    for (let k = 0; k < 3; k++) texte(c, s, x, y, { ...o, couleur: '#000', couleurLueur: '#000', lueur: 10 / z, alpha: o.alpha });
  }
  C.halo = halo;

  /* ── L'OUVERTURE DE CHAQUE PARTIE ── le titre se pose seul, sur le noir,
     avec sa petite étiquette ; puis la partie commence. */
  C.titrePartie = function (p, i, n) {
    F.scene({ id: 'titre-' + i, t0: p.t - 0.25, t1: p.t + 2.4, fonduEntree: 0.35, fonduFin: 0.7, dessine(c, s) {
      c.fillStyle = '#000'; c.fillRect(0, 0, F.W, F.H);
      texte(c, p.nom, F.W / 2, F.ZONE / 2 + 10, { police: 'cormorant', poids: 600, taille: 92, lueur: 12, prog: sortie(s.u / 1.1) });
      texte(c, 'PARTIE ' + i + ' SUR ' + n, F.W / 2, F.ZONE / 2 + 66, { police: 'mono', taille: 24, espace: 5, couleur: COUL.creme, alpha: lisse((s.u - 0.5) / 0.6) });
    } });
  };

  /* ── LE TITRE DE FIN ET LES CRÉDITS ── */
  C.fin = function (t0, credits) {
    F.scene({ id: 'fin', t0, t1: F.FIN, fonduEntree: 1.2, fonduFin: 0.01, dessine(c, s) {
      texte(c, 'Le Dieu unique', F.W / 2, F.ZONE / 2 - 20, { police: 'cormorant', poids: 600, taille: 110, lueur: 14, prog: sortie(s.u / 1.6) });
      texte(c, 'LUMEN VERITATIS · LA FOI CATHOLIQUE · THÈME 34', F.W / 2, F.ZONE / 2 + 44, { police: 'mono', taille: 24, espace: 5, couleur: COUL.creme, alpha: lisse((s.u - 1) / 0.8) });
      credits.forEach((l, k) => texte(c, l, F.W / 2, F.ZONE - 74 + k * 36, { police: 'mono', taille: 24, espace: 1.5, couleur: 'rgba(255,255,255,0.6)', alpha: lisse((s.u - 2.4 - k * 0.3) / 0.8) }));
    } });
  };

  window.C = C;
})();
