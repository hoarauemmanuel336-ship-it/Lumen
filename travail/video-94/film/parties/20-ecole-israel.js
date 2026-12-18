/* ════════════════════════════════════════════════════════════════════
   L'ÉCOLE D'ISRAËL (main 2) · 299,08 → 484,3 s
   ════════════════════════════════════════════════════════════════════
   Une histoire qu'on parcourt dans l'ordre de la Bible : un rouleau se
   déroule sous la lumière de Dieu et des hommes et des femmes qui prient
   s'y lèvent ; puis Abraham (l'appel, Sodome), Jacob (la lutte), Moïse
   (le buisson, le veau d'or, la tente), David, le Temple, Élie à l'Horeb ;
   enfin le rouleau revient, devenu le livre des Psaumes.

   Publié pour les mains 3 et 5 (chargées après celle-ci) :
     ECOLE.rouleau(c, x, y, l, prog, o)  le rouleau, vu de face, ouvert
         (prog 0 → 1 : les deux bâtons s'écartent) ; centre (x, y), largeur l
         ouverte ; o.ecrit (0 → 1) fait paraître les colonnes d'écriture,
         o.alpha, o.lumiere (0 → 1, la Parole qui luit) ; renvoie le cadre
         du parchemin { g, d, h, b } ; o.encre règle l'intensité de l'écriture.
     ECOLE.lutte.jacob, ECOLE.lutte.homme  les deux poses de la lutte du
         Yabboq (pour C.personne ; Jacob vers +x, l'homme avec sens = -1,
         face à face, les hanches à 0,49 h l'une de l'autre : les têtes côte à côte,
         chacun les bras passés autour du torse de l'autre).
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, doux, sortie, fenetre, entre, texte, trace, bezier, lueur, COUL, CREME_RGB } = F;
  const ATT = COUL.attenue, CREME = COUL.creme;
  const Q = (p, a) => F.quand(p, a), FD = (p, a) => F.finDe(p, a);
  const g = C.graine;

  /* ── les poses propres à cette partie (variantes faites ici ; voir le compte rendu) ── */
  const POSES = {
    /* la lutte : chacun penché vers l'autre, les bras qui saisissent les épaules, une jambe en appui derrière */
    lutteJacob: { t: 0.78, tete: -0.05, bp: [1.45, 0.75, 0.55], ba: [1.25, 0.65, 0.5], jp: [0.55, -0.85, 0.25], ja: [-0.5, 0.18, 0.5] },
    lutteHomme: { t: 0.74, tete: -0.02, bp: [1.6, 0.8, 0.6], ba: [1.5, 0.7, 0.55], jp: [0.5, -0.8, 0.25], ja: [-0.52, 0.2, 0.5] },
    /* Jacob blessé : la jambe proche fléchit, il tient encore */
    lutteBlesse: { t: 0.85, tete: 0.0, bp: [1.45, 0.75, 0.55], ba: [1.25, 0.65, 0.5], jp: [0.9, -1.45, 0.55], ja: [-0.42, 0.15, 0.5] },
    /* la tête levée, on écoute : Abram devant sa tente, le bâton en main */
    ecoute: { t: -0.02, tete: -0.22, bp: [0.2, 1.15, 1.3], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* on plaide : les deux mains ouvertes, tendues vers la lumière */
    plaide: { t: 0.0, tete: -0.15, bp: [0.9, 1.75, 1.9], ba: [0.8, 1.65, 1.8], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* « poussière et cendre » : le buste et la tête inclinés, les mains encore ouvertes */
    humble: { t: 0.22, tete: 0.55, bp: [0.55, 1.35, 1.5], ba: [0.45, 1.25, 1.4], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* Moïse entre Dieu et son peuple : une main levée vers la lumière, l'autre vers le peuple, derrière lui */
    entre: { t: -0.03, tete: -0.3, bp: [2.25, 2.5, 2.6], ba: [-1.05, -0.95, -0.9], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* David danse : la lyre tenue contre lui, l'autre bras levé, un genou haut */
    danseA: { t: -0.06, tete: -0.3, bp: [0.85, 2.35, 2.5], ba: [2.5, 2.85, 2.95], jp: [0.75, -1.1, 0.5], ja: [-0.06, 0, 0] },
    danseB: { t: -0.02, tete: -0.2, bp: [0.85, 2.35, 2.5], ba: [2.2, 2.7, 2.8], jp: [0.05, 0, 0], ja: [0.6, -1.0, 0.5] },
    /* se voiler le visage : la main monte devant la face (Moïse au buisson, Élie à la grotte) */
    voile: { t: 0.1, tete: 0.45, bp: [0.3, 2.85, 3.35], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* le prophète parle : la main proche levée vers ceux qui l'écoutent */
    /* on lit dans un livre tenu à deux mains devant soi, la tête penchée */
    livre: { t: 0.04, tete: 0.42, bp: [0.3, 1.55, 1.65], ba: [0.25, 1.5, 1.6], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    parle: { t: 0.0, tete: -0.05, bp: [1.2, 1.95, 2.1], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
  };
  const P = C.POSES;
  const pose = (a, b, u) => C.pose(typeof a === 'string' ? (POSES[a] || P[a]) : a, typeof b === 'string' ? (POSES[b] || P[b]) : b, u);
  const HOMME = { habit: 'robe', tetiere: 'voile', barbe: true };
  const FEMME = { habit: 'robe', tetiere: 'voile' };

  /* ── outils ── */
  /* une petite étiquette (JetBrains Mono), avec un halo noir qui la garde lisible ; jamais
     sous 30 px à l'écran (o.monde : la taille est donnée dans un monde agrandi par la caméra) */
  function etiquette(c, s, x, y, a = 1, o = {}) {
    if (a <= 0) return;
    const op = { police: 'mono', taille: o.monde ? o.taille : Math.max(30, o.taille || 30), espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || 'rgba(255,255,255,0.72)', alpha: a, align: o.align };
    C.halo(c, s, x, y, op); texte(c, s, x, y, op);
  }
  /* un mot clé (Inter), qui s'écrit */
  function mot(c, s, x, y, a, o = {}) {
    if (a <= 0) return;
    const op = { police: 'inter', poids: 500, taille: o.taille || 56, couleur: o.couleur || COUL.blanc, alpha: a, lueur: o.lueur == null ? 10 : o.lueur, prog: o.prog, align: o.align };
    C.halo(c, s, x, y, { ...op, lueur: 0 }); texte(c, s, x, y, op);
  }
  /* une couche gardée en mémoire : ce qui ne bouge pas se dessine une fois,
     sans ombre, sur une toile à part, puis se pose d'un coup avec une seule lueur */
  const COUCHES = {};
  function couche(c, cle, dessine, o = {}) {
    const m = c.getTransform(), k = Math.max(0.25, Math.hypot(m.a, m.b));
    const W = Math.ceil(F.W * k), H = Math.ceil(F.ZONE * k);
    let e = COUCHES[cle];
    if (!e || e.k !== k) {
      const t = document.createElement('canvas'); t.width = W; t.height = H;
      const gx = t.getContext('2d'); gx.setTransform(k, 0, 0, k, 0, 0); dessine(gx);
      /* la lueur se cuit une fois dans la couche : posée ensuite sans ombre, la
         couche peut s'effacer en fondu sans que l'ombre des surfaces noires transparaisse */
      let fin = t;
      if (o.lueur) { fin = document.createElement('canvas'); fin.width = W; fin.height = H; const g2 = fin.getContext('2d'); g2.shadowColor = o.couleurLueur || '#fff'; g2.shadowBlur = o.lueur * k; g2.drawImage(t, 0, 0); }
      e = COUCHES[cle] = { t: fin, k };
    }
    c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.drawImage(e.t, 0, 0, F.W, F.ZONE); c.restore();
  }
  /* une image figée : ce qui ne bouge plus se dessine une fois, à l'échelle de l'écran,
     et la caméra la pose ensuite telle quelle, même agrandie (un mouvement de caméra bref) */
  const FIGEES = {};
  function figee(c, cle, dessine) {
    const k = c.canvas.width / F.W;
    let e = FIGEES[cle];
    if (!e || e.k !== k) { const t = document.createElement('canvas'); t.width = Math.ceil(F.W * k); t.height = Math.ceil(F.ZONE * k); const gx = t.getContext('2d'); gx.setTransform(k, 0, 0, k, 0, 0); dessine(gx); e = FIGEES[cle] = { t, k }; }
    c.drawImage(e.t, 0, 0, F.W, F.ZONE);
  }
  /* un trait sans lueur (pour les couches) */
  const ligne = (c, pts, o = {}) => trace(c, pts, 1, { epaisseur: o.ep || 2, couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 1 : o.alpha, lueur: 0, ferme: o.ferme, remplir: o.remplir });
  /* une forme pleine : noire dedans, filet blanc (o.trait atténue le filet seul) */
  function plein(c, pts, o = {}) {
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = o.fond || '#000'; c.fill();
    if (o.trait != null) c.globalAlpha *= o.trait;
    if (o.ep !== 0) { c.lineJoin = 'round'; c.lineWidth = o.ep || 2; c.strokeStyle = o.couleur || COUL.blanc; c.stroke(); }
    c.restore();
  }
  /* un relief : profil de crête (points) fermé jusqu'au bas de la zone */
  const relief = (pts, bas = F.ZONE + 10) => pts.concat([[pts[pts.length - 1][0], bas], [pts[0][0], bas]]);
  /* une crête irrégulière entre deux points, d'après une graine */
  function crete(x0, x1, yf, n, amp, graine, pic) {
    const r = g(graine), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([mix(x0, x1, u), yf(u) + (r() - 0.5) * amp]); }
    return pts;
  }
  /* le ciel de nuit : des étoiles fixes qui scintillent */
  const ETOILES = (function () { const r = g(2024), e = []; for (let i = 0; i < 170; i++) e.push([r() * 1920, r() * 560, 0.6 + r() * 1.6, r() * 6, 0.3 + r() * 0.7]); return e; })();
  function etoiles(c, t, a, yMax = 560) {
    if (a <= 0) return;
    c.save(); c.fillStyle = '#fff'; const G0 = c.globalAlpha;
    for (const [x, y, r, ph, f] of ETOILES) { if (y > yMax) continue; c.globalAlpha = G0 * (a * f * (0.65 + 0.35 * Math.sin(t * 1.3 + ph))); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
    c.restore();
  }
  /* un rayon de la lumière de Dieu qui atteint quelqu'un, dans la manière de C.source (o.cibles) */
  function rayon(c, de, a, prog, t, o = {}) {
    if (prog <= 0) return;
    const f = o.force == null ? 1 : o.force, ex = mix(de[0], a[0], clamp(prog)), ey = mix(de[1], a[1], clamp(prog));
    c.save(); c.globalCompositeOperation = 'lighter'; const G0 = c.globalAlpha;
    const gr = c.createLinearGradient(de[0], de[1], a[0], a[1]); gr.addColorStop(0, `rgba(255,255,255,${0.55 * f})`); gr.addColorStop(1, `rgba(255,255,255,${0.18 * f})`);
    /* la lueur du rayon : un trait large et pâle sous le trait fin (une ombre floue coûterait trop cher) */
    c.strokeStyle = gr; c.lineCap = 'round';
    for (const [w, al] of [[12, 0.18], [6, 0.3], [2.2, 1]]) { c.lineWidth = w; c.globalAlpha = G0 * (al); c.beginPath(); c.moveTo(de[0], de[1]); c.lineTo(ex, ey); c.stroke(); }
    c.globalAlpha = G0;
    if (prog >= 1) for (let q = 0; q < 3; q++) { const u = (t * 0.45 + q / 3) % 1; lueur(c, mix(de[0], a[0], u), mix(de[1], a[1], u), 16, '255,255,255', 0.3 * f * Math.sin(u * Math.PI)); }
    c.restore();
  }
  /* un objet en 3D simple : projection en perspective (X à droite, Y en haut, Z vers le fond) */
  function vue(cam) {
    const cy = Math.cos(cam.lacet), sy = Math.sin(cam.lacet), cp = Math.cos(cam.tangage), sp = Math.sin(cam.tangage);
    return (X, Y, Z) => {
      const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z;
      const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
      const y1 = dy * cp + z1 * sp, z2 = z1 * cp - dy * sp;
      return [cam.cx + cam.f * x1 / z2, cam.cy - cam.f * y1 / z2, z2];
    };
  }

  /* ── LE ROULEAU ── un rouleau de parchemin comme on en lit à la synagogue :
     deux bâtons de bois (les poignées dépassent en haut et en bas, avec leur
     disque), le parchemin enroulé autour de chacun, et entre eux la bande
     ouverte, couverte de colonnes d'écriture. */
  function rouleau(c, x, y, l, prog = 1, o = {}) {
    const a0 = o.alpha == null ? 1 : o.alpha; if (a0 <= 0) return null;
    const ouv = l * lisse(prog), h = o.hauteur || l * 0.36, rr = l * 0.035, ecr = clamp(o.ecrit == null ? 1 : o.ecrit), lu = clamp(o.lumiere || 0);
    const gx = x - ouv / 2, dx = x + ouv / 2;
    c.save(); c.globalAlpha *= a0;
    if (lu > 0) lueur(c, x, y, l * 0.7, CREME_RGB, 0.22 * lu);
    /* la bande ouverte, un peu ondulée */
    if (ouv > 2) {
      const haut = [], bas = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24, xx = mix(gx, dx, u); haut.push([xx, y - h / 2 + Math.sin(u * Math.PI * 3) * h * 0.012]); bas.push([xx, y + h / 2 + Math.sin(u * Math.PI * 3 + 0.8) * h * 0.012]); }
      plein(c, haut.concat(bas.reverse()), { ep: Math.max(1.4, l / 600), couleur: lu > 0.5 ? CREME : COUL.blanc });
      /* les colonnes d'écriture : des lignes courtes, comme une écriture qu'on ne lit pas de si loin */
      if (ecr > 0 && o.colonnes !== 0) {
        const nc = o.colonnes || Math.max(1, Math.floor(ouv / (l * 0.12))), lc = ouv / nc, nl = o.lignes || 13, r = g(55);
        c.save(); c.beginPath(); c.rect(gx, y - h / 2, ouv, h); c.clip();
        c.strokeStyle = lu > 0.5 ? CREME : COUL.blanc; c.lineWidth = Math.max(1, h / 150); c.lineCap = 'round'; const G0 = c.globalAlpha / a0;
        for (let k = 0; k < nc; k++) for (let i = 0; i < nl; i++) {
          const vis = clamp(ecr * (nc * nl) - (k * nl + i)); if (vis <= 0) continue;
          const yy = y - h / 2 + h * (0.12 + 0.76 * i / (nl - 1)), x0 = gx + k * lc + lc * 0.14, w = lc * (0.72 - r() * (i === nl - 1 ? 0.4 : 0.12));
          c.globalAlpha = G0 * (a0 * 0.4 * vis * (o.encre == null ? 1 : o.encre)); c.beginPath(); c.moveTo(x0 + lc * 0.72 - w, yy); c.lineTo(x0 + lc * 0.72, yy); c.stroke();
        }
        c.restore();
      }
    }
    /* les deux bâtons, chacun avec le parchemin enroulé */
    for (const xx of [gx - rr, dx + rr]) {
      const poignee = h * 0.17;
      plein(c, [[xx - rr * 0.22, y - h / 2 - poignee], [xx + rr * 0.22, y - h / 2 - poignee], [xx + rr * 0.22, y + h / 2 + poignee], [xx - rr * 0.22, y + h / 2 + poignee]], { ep: Math.max(1.4, l / 700) });
      for (const s of [-1, 1]) { const yy = y + s * (h / 2 + poignee * 0.25); plein(c, [[xx - rr * 1.25, yy - rr * 0.18], [xx + rr * 1.25, yy - rr * 0.18], [xx + rr * 1.25, yy + rr * 0.18], [xx - rr * 1.25, yy + rr * 0.18]], { ep: Math.max(1.2, l / 800) }); }
      const cyl = []; for (let i = 0; i <= 12; i++) { const q = Math.PI / 2 - i / 12 * Math.PI; cyl.push([xx + Math.cos(q) * rr, y - h / 2 - h * 0.02 + 0 * q]); }
      plein(c, [[xx - rr, y - h / 2 - h * 0.025], [xx + rr, y - h / 2 - h * 0.025], [xx + rr, y + h / 2 + h * 0.025], [xx - rr, y + h / 2 + h * 0.025]], { ep: Math.max(1.6, l / 550), couleur: lu > 0.5 ? CREME : COUL.blanc });
      for (let k = 1; k < 4; k++) ligne(c, [[xx - rr + k * rr * 0.5, y - h / 2], [xx - rr + k * rr * 0.5, y + h / 2]], { ep: 1, alpha: 0.35 });
    }
    c.restore();
    return { g: gx, d: dx, h: y - h / 2, b: y + h / 2 };
  }

  window.ECOLE = { rouleau, lutte: { jacob: POSES.lutteJacob, homme: POSES.lutteHomme }, POSES };

  /* ── les choses de la partie ── */

  /* un mouton, de profil (vers +x), pattes au sol en (x, y), hauteur au garrot s */
  function mouton(c, x, y, s, sens = 1, t = 0, o = {}) {
    const E = ([u, v]) => [x + sens * u * s, y - v * s];
    const a = o.alpha == null ? 1 : o.alpha, ep = Math.max(1.2, s / 45);
    const broute = o.broute ? lisse(0.5 + 0.7 * Math.sin(t * 0.6 + (o.ph || 0))) : 0;
    /* les pattes, fines, sous la toison (celles de l'autre côté plus pâles) */
    for (const [px, d, al] of [[-0.4, 0.03, 0.6], [0.36, -0.02, 0.6], [-0.3, -0.03, 1], [0.44, 0.03, 1]]) {
      ligne(c, [E([px, 0.5]), E([px + d * 0.5, 0.22]), E([px + d, 0.02])], { ep: ep * 1.5, alpha: a * al });
      ligne(c, [E([px + d - 0.02, 0.01]), E([px + d + 0.04, 0.01])], { ep: ep * 1.6, alpha: a * al });
    }
    /* la toison : un corps rond et laineux, bordé de petites boucles */
    const corps = []; for (let i = 0; i <= 60; i++) { const q = i / 60 * Math.PI * 2; const b = 1 + 0.045 * Math.abs(Math.sin(q * 11)); corps.push(E([-0.02 + Math.cos(q) * 0.56 * b, 0.74 + Math.sin(q) * 0.3 * b])); }
    plein(c, corps, { ep, alpha: a });
    ligne(c, bezier([[-0.56, 0.78], [-0.66, 0.72], [-0.66, 0.6], [-0.6, 0.52]], 6).map(E), { ep: ep * 1.4, alpha: a });
    /* la tête allongée, l'oreille tombante ; plus bas quand il broute */
    const ang = mix(-0.35, 0.95, broute), hx = 0.5, hy = 0.86;
    const R = ([u, v]) => { const cu = Math.cos(ang), su = Math.sin(ang); return [hx + u * cu + v * su, hy - u * su + v * cu]; };
    const tete = bezier([[0, 0.1], [0.12, 0.12], [0.25, 0.08], [0.3, 0.0], [0.32, -0.05], [0.27, -0.09], [0.2, -0.08], [0.1, -0.07], [0.02, -0.09], [0, -0.06]], 6).map(R);
    plein(c, tete.map(E), { ep, alpha: a });
    ligne(c, [R([0.06, 0.06]), R([-0.02, -0.08]), R([0.02, -0.12])].map(E), { ep, alpha: a * 0.8 });
  }

  /* la tente de poil de chèvre des bergers : un long toit bas tendu sur des
     piquets, le devant ouvert, les cordes tendues jusqu'aux piquets du sol.
     Pied gauche en (x, y), longueur l. */
  function tenteBerger(c, x, y, l, o = {}) {
    const h = l * 0.3, a = o.alpha == null ? 1 : o.alpha;
    const toit = [[x - l * 0.04, y - h * 0.45], [x + l * 0.2, y - h * 0.92], [x + l * 0.5, y - h * 0.8], [x + l * 0.8, y - h * 0.95], [x + l * 1.04, y - h * 0.45]];
    const corps = bezier([toit[0], [x + l * 0.06, y - h * 0.75], [x + l * 0.14, y - h * 0.9], toit[1], [x + l * 0.3, y - h * 0.84], [x + l * 0.4, y - h * 0.8], toit[2], [x + l * 0.6, y - h * 0.8], [x + l * 0.72, y - h * 0.92], toit[3], [x + l * 0.9, y - h * 0.9], [x + l * 0.98, y - h * 0.72], toit[4]], 10);
    plein(c, corps.concat([[x + l * 1.0, y], [x, y]]), { ep: 2, alpha: a });
    /* l'ouverture, sombre, et les piquets qui portent le toit */
    plein(c, [[x + l * 0.36, y], [x + l * 0.38, y - h * 0.66], [x + l * 0.62, y - h * 0.66], [x + l * 0.64, y]], { ep: 1.4, alpha: a * 0.8 });
    for (const u of [0.2, 0.5, 0.8]) ligne(c, [[x + l * u, y - h * 0.84], [x + l * u, y - h * (u === 0.5 ? 0.66 : 0)]], { ep: 1.6, alpha: a * 0.7 });
    /* la toile tissée en lés : quelques coutures */
    for (const u of [0.12, 0.28, 0.72, 0.88]) ligne(c, [[x + l * u, y - h * 0.82], [x + l * u, y - h * 0.05]], { ep: 1, alpha: a * 0.3 });
    for (const [u, d] of [[0, -0.14], [1.04, 0.14]]) { ligne(c, [toit[u ? 4 : 0], [x + l * (u + d), y]], { ep: 1.2, alpha: a * 0.55 }); ligne(c, [[x + l * (u + d) - 5, y], [x + l * (u + d) + 5, y]], { ep: 2, alpha: a * 0.55 }); }
    for (const u of [0.2, 0.8]) ligne(c, [[x + l * u, y - h * 0.9], [x + l * (u < 0.5 ? u - 0.25 : u + 0.25), y]], { ep: 1, alpha: a * 0.4 });
  }

  /* une ville de l'Âge du bronze, au loin : un rempart de terre et de pierre,
     une porte, des maisons cubiques à toit plat serrées derrière */
  function ville(c, x, y, l, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, h = l * 0.16, r = g(o.graine || 9);
    /* les maisons, derrière le rempart, sur un tell qui monte un peu */
    const maisons = [];
    for (let i = 0; i < 14; i++) { const u = r(), w = l * (0.06 + r() * 0.06), hh = h * (0.5 + r() * 0.7) + Math.sin(u * Math.PI) * h * 0.5; maisons.push([x + u * l * 0.9 + l * 0.05, w, hh]); }
    maisons.sort((p, q) => q[2] - p[2]);
    for (const [mx, w, hh] of maisons) plein(c, [[mx - w / 2, y - h * 0.8], [mx - w / 2, y - h * 0.8 - hh], [mx + w / 2, y - h * 0.8 - hh], [mx + w / 2, y - h * 0.8]], { ep: 1.2, alpha: a * 0.9 });
    /* le rempart, légèrement incliné, et sa porte */
    plein(c, [[x - l * 0.02, y], [x + l * 0.02, y - h], [x + l * 0.98, y - h], [x + l * 1.02, y]], { ep: 1.6, alpha: a });
    plein(c, [[x + l * 0.45, y], [x + l * 0.45, y - h * 0.62], [x + l * 0.5, y - h * 0.75], [x + l * 0.55, y - h * 0.62], [x + l * 0.55, y]], { ep: 1.2, alpha: a * 0.8 });
  }

  /* une courbe douce qui passe par des points (Catmull-Rom), fermée ou non */
  function lisseCourbe(p, ferme = true, pas = 6) {
    const n = p.length, out = [], P = i => p[ferme ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (ferme ? n : n - 1); i++) {
      const [a, b, c2, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      for (let k = 0; k < pas; k++) { const t = k / pas, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + c2[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c2[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c2[j] + d[j]) * t3))); }
    }
    if (!ferme) out.push(p[n - 1]);
    return out;
  }
  /* le veau d'or sur son socle (Exode 32:4) : un jeune taureau de profil, vers +x,
     la poitrine profonde, les pattes courtes, les petites cornes ; pied du socle
     en (x, y), hauteur au garrot s */
  function veau(c, x, y, s, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, coul = o.couleur || COUL.blanc, sens = o.sens || 1, b = 0.42;
    const E = ([u, v]) => [x + sens * u * s, y - (v + b) * s];
    /* le socle : un bloc de pierre */
    plein(c, [[x - 0.95 * s, y], [x - 0.95 * s, y - b * s], [x + 1.2 * s, y - b * s], [x + 1.2 * s, y]], { ep: 1.6, alpha: a, couleur: coul });
    ligne(c, [[x - 0.95 * s, y - b * s + 6], [x + 1.2 * s, y - b * s + 6]], { ep: 1, alpha: a * 0.5, couleur: coul });
    /* les pattes : deux de chaque côté ; le jarret de derrière plié vers l'arrière */
    const patte = (pts, al) => plein(c, lisseCourbe(pts, true, 4).map(E), { ep: 1.4, alpha: a * al, couleur: coul });
    patte([[0.36, 0.46], [0.46, 0.46], [0.45, 0.24], [0.44, 0.04], [0.45, 0], [0.37, 0], [0.38, 0.04], [0.37, 0.24]], 0.7);
    patte([[-0.46, 0.55], [-0.34, 0.48], [-0.38, 0.28], [-0.36, 0.04], [-0.35, 0], [-0.43, 0], [-0.44, 0.04], [-0.5, 0.26]], 0.7);
    patte([[0.46, 0.46], [0.56, 0.46], [0.55, 0.24], [0.56, 0.04], [0.57, 0], [0.49, 0], [0.48, 0.04], [0.47, 0.24]], 1);
    patte([[-0.56, 0.6], [-0.4, 0.5], [-0.44, 0.3], [-0.42, 0.04], [-0.41, 0], [-0.49, 0], [-0.5, 0.04], [-0.58, 0.3]], 1);
    /* le corps et la tête, d'un seul contour */
    const corps = [[-0.62, 0.94], [-0.5, 1.0], [-0.1, 0.97], [0.3, 1.01], [0.44, 1.05], [0.58, 1.0], [0.74, 1.0], [0.82, 1.02], [0.94, 0.9], [1.03, 0.74], [1.06, 0.66], [1.0, 0.61], [0.9, 0.66], [0.76, 0.68], [0.64, 0.56], [0.54, 0.46], [0.3, 0.42], [-0.05, 0.42], [-0.36, 0.47], [-0.56, 0.58], [-0.64, 0.76]];
    plein(c, lisseCourbe(corps, true, 6).map(E), { ep: 1.8, alpha: a, couleur: coul });
    /* l'oreille, les petites cornes, l'œil n'est pas dessiné ; la queue et sa touffe */
    plein(c, lisseCourbe([[0.76, 0.97], [0.66, 0.95], [0.6, 0.9], [0.7, 0.92]], true, 4).map(E), { ep: 1.2, alpha: a, couleur: coul });
    ligne(c, lisseCourbe([[0.82, 1.01], [0.86, 1.08], [0.92, 1.13]], false, 5).map(E), { ep: 2, alpha: a, couleur: coul });
    ligne(c, lisseCourbe([[-0.62, 0.94], [-0.68, 0.8], [-0.67, 0.6], [-0.66, 0.44]], false, 5).map(E), { ep: 1.4, alpha: a, couleur: coul });
    plein(c, lisseCourbe([[-0.66, 0.46], [-0.63, 0.38], [-0.66, 0.34], [-0.69, 0.38]], true, 4).map(E), { ep: 1.2, alpha: a, couleur: coul });
  }

  /* la lyre de David (le kinnor) : une caisse de résonance, deux montants
     inégaux, un joug oblique et les cordes. Base de la caisse en (x, y),
     hauteur s, inclinaison rot. */
  function lyre(c, x, y, s, rot = 0, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, cr = Math.cos(rot), sr = Math.sin(rot);
    const E = ([u, v]) => [x + (u * cr - v * sr) * s, y - (u * sr + v * cr) * s];
    plein(c, [E([-0.3, 0]), E([-0.32, 0.26]), E([0.3, 0.26]), E([0.3, 0])].concat([]), { ep: 1.4, alpha: a });
    const mg = bezier([[-0.26, 0.24], [-0.34, 0.55], [-0.28, 0.85], [-0.36, 1.0]], 8), md = bezier([[0.24, 0.24], [0.3, 0.45], [0.24, 0.66], [0.3, 0.78]], 8);
    ligne(c, mg.map(E), { ep: Math.max(2, s / 28), alpha: a }); ligne(c, md.map(E), { ep: Math.max(2, s / 28), alpha: a });
    ligne(c, [E([-0.42, 1.02]), E([0.36, 0.76])], { ep: Math.max(2, s / 30), alpha: a });
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, xb = mix(-0.2, 0.2, u), yt = mix(0.99, 0.79, mix(0.1, 0.9, u)); ligne(c, [E([xb, 0.2]), E([mix(-0.3, 0.26, mix(0.1, 0.9, u)), yt])], { ep: 1, alpha: a * 0.6 }); }
    ligne(c, [E([-0.24, 0.17]), E([0.24, 0.17])], { ep: 1.2, alpha: a * 0.6 });
  }

  /* le diadème du roi (le nezer) : un simple bandeau plat autour de la tête, en blanc ;
     ta est l'inclinaison de la tête (pose.t + pose.tete), h la taille de la personne */
  function bandeau(c, tete, ta, h, sens = 1, a = 1) {
    const up = [sens * Math.sin(ta), -Math.cos(ta)], av = [-up[1] * sens, up[0] * sens], L = 0.066 * h;
    const cx = tete[0] + up[0] * L * 0.42, cy = tete[1] + up[1] * L * 0.42, w = L * 1.02, e = L * 0.16;
    const P2 = (u, v) => [cx + av[0] * sens * u + up[0] * v, cy + av[1] * sens * u + up[1] * v];
    plein(c, [P2(-w, -e), P2(w * 0.92, -e), P2(w * 0.92, e), P2(-w, e)], { ep: Math.max(1.4, h / 220), alpha: a });
  }
  /* le diadème posé au sol, à plat */
  function bandeauAuSol(c, x, y, l, a = 1) { plein(c, [[x - l / 2, y], [x - l / 2 + 4, y - l * 0.14], [x + l / 2 - 4, y - l * 0.14], [x + l / 2, y]], { ep: 1.4, alpha: a }); }

  /* la tente de la rencontre (Exode 33:7) : une tente de poil de chèvre, comme celles du
     camp mais plus grande et seule, dressée hors du camp ; à gauche son entrée, fermée d'un
     rideau relevé sur le côté. Pied gauche en (x, y), longueur l, hauteur au faîte h. */
  function tenteRencontre(c, x, y, l, h, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha;
    const toit = lisseCourbe([[x, y - h * 0.55], [x + l * 0.04, y - h * 0.9], [x + l * 0.2, y - h * 0.98], [x + l * 0.38, y - h * 0.86], [x + l * 0.55, y - h], [x + l * 0.75, y - h * 0.86], [x + l * 0.92, y - h * 0.96], [x + l, y - h * 0.5]], false, 8);
    plein(c, toit.concat([[x + l * 1.0, y], [x, y]]), { ep: 2, alpha: a });
    /* l'entrée et son rideau : un pan tendu, relevé et noué sur le côté */
    plein(c, [[x + l * 0.03, y], [x + l * 0.04, y - h * 0.82], [x + l * 0.2, y - h * 0.86], [x + l * 0.22, y]], { ep: 1.4, alpha: a });
    const rideau = lisseCourbe([[x + l * 0.04, y - h * 0.82], [x + l * 0.2, y - h * 0.86], [x + l * 0.19, y - h * 0.55], [x + l * 0.16, y - h * 0.3], [x + l * 0.18, y - h * 0.02], [x + l * 0.14, y], [x + l * 0.11, y - h * 0.3], [x + l * 0.06, y - h * 0.6]], true, 6);
    plein(c, rideau, { ep: 1.4, alpha: a });
    for (const u of [0.09, 0.13, 0.17]) ligne(c, [[x + l * u, y - h * 0.8], [x + l * (u - 0.01), y - h * 0.4]], { ep: 1, alpha: a * 0.45 });
    ligne(c, [[x + l * 0.15, y - h * 0.32], [x + l * 0.2, y - h * 0.34]], { ep: 2, alpha: a * 0.8 });
    /* les piquets qui portent le toit, les lés de poil cousus, les cordes et leurs piquets au sol */
    for (const u of [0.2, 0.38, 0.55, 0.75, 0.92]) ligne(c, [[x + l * u, y - h * 0.86], [x + l * u, y - h * 0.62]], { ep: 1.6, alpha: a * 0.55 });
    for (const u of [0.28, 0.46, 0.64, 0.82]) ligne(c, [[x + l * u, y - h * 0.9], [x + l * u, y - h * 0.04]], { ep: 1, alpha: a * 0.3 });
    for (const [u, d] of [[0.92, 0.16], [0.75, 0.2], [1.0, 0.1]]) { ligne(c, [[x + l * u, y - h * (u === 1 ? 0.5 : 0.9)], [x + l * (u + d), y]], { ep: 1, alpha: a * 0.45 }); ligne(c, [[x + l * (u + d) - 5, y], [x + l * (u + d) + 5, y]], { ep: 2, alpha: a * 0.5 }); }
  }

  /* la colonne de nuée : la présence de Dieu, montrée par une lumière blanche
     qui descend en colonne et se pose (Exode 33:9) ; variante de C.source.
     Pied en (x, y), largeur l, hauteur h ; o.force règle l'éclat. */
  function colonne(c, x, y, l, h, t, o = {}) {
    const f = o.force == null ? 1 : o.force; if (f <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createLinearGradient(x - l, 0, x + l, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.22 * f})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(x - l, y - h, l * 2, h);
    const g2 = c.createLinearGradient(x - l * 0.35, 0, x + l * 0.35, 0);
    g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, `rgba(255,255,255,${0.35 * f})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g2; c.fillRect(x - l * 0.35, y - h, l * 0.7, h);
    /* des volutes douces qui montent et descendent dans la colonne */
    for (let k = 0; k < 7; k++) { const ph = (t * 0.12 + k / 7) % 1, yy = y - ph * h, xx = x + Math.sin(t * 0.6 + k * 2.1) * l * 0.18; lueur(c, xx, yy, l * 0.55, '255,255,255', 0.12 * f * Math.sin(ph * Math.PI)); }
    c.restore();
    lueur(c, x, y - l * 0.3, l * 1.4, '255,255,255', 0.22 * f);
  }

  /* ════════════ LES SCÈNES ════════════ */
  const T0 = 299.08;
  /* chaque scène pose d'abord un voile noir à sa propre opacité : pendant un fondu, celle
     qui arrive recouvre celle qui s'en va, et les figures de l'une ne transparaissent pas
     à travers celles de l'autre */
  const scene = o => F.scene({ ...o, dessine(c, s) { C.voile(c, 1); o.dessine(c, s); } });

  /* 1. LE ROULEAU ET LA FRISE (301,5 → 310,6) : « au fil d'une longue
     histoire… des hommes et des femmes qui prient ». Le rouleau se déroule
     sous la lumière ; sept figures s'y lèvent, dans l'ordre de la Bible. */
  const FRISE = [
    { nom: 'ABRAHAM', pose: 'ecoute', o: { ...HOMME, baton: true } },
    { nom: 'JACOB', pose: 'mains', o: HOMME },
    { nom: 'MOÏSE', pose: 'orant', o: HOMME },
    { nom: 'MIRYAM', pose: 'danseB', o: FEMME },
    { nom: 'ANNE', pose: 'genoux', o: FEMME },
    { nom: 'DAVID', pose: 'danseA', o: HOMME, lyre: true },
    { nom: 'ÉLIE', pose: 'voile', o: HOMME },
  ];
  function frise(c, t, x, y, l, prog, o = {}) {
    /* les figures, posées sur le parchemin entre les deux bâtons, de gauche à droite */
    const h = o.h || l * 0.25, a0 = o.alpha == null ? 1 : o.alpha;
    FRISE.forEach((f, i) => {
      const u = (i + 0.5) / FRISE.length, fx = x - l / 2 + u * l, vis = clamp((prog * 1.2 - u) * 5) * a0 * (o.vis ? o.vis(i) : 1);
      if (vis <= 0) return;
      const pz = typeof f.pose === 'string' ? (POSES[f.pose] || P[f.pose]) : f.pose;
      const r = C.personne(c, fx - h * 0.05, y + h * 0.5, h, pz, { ...f.o, alpha: vis, lueur: 0 });
      if (f.lyre && r) lyre(c, r.main[0] - h * 0.02, r.main[1] + h * 0.06, h * 0.2, -0.25, { alpha: vis });
      if (o.noms) etiquette(c, f.nom, fx, y + h * 0.5 + 34, vis * o.noms, { espace: 3 });
    });
  }
  /* la caméra finit sur Abraham de la frise, à la place et à la taille de l'Abram de Harân
     (x 900, pied à 794, 330 px) : on passe de l'un à l'autre sans saut */
  const FIN_FRISE = { x: 356.5, y: 278.2, z: 1.1 };
  scene({ id: 'm2-rouleau', t0: 301.3, t1: 310.5, fonduEntree: 0.8, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, ouvre = sortie(entre(t, 301.4, 305.2));
    /* la caméra s'avance vers Abraham, le premier de la frise, à « Tout commence par une écoute » */
    const u = doux(entre(t, 309.5, 310.4));
    c.save(); F.camera(c, mix(960, FIN_FRISE.x, u), mix(440, FIN_FRISE.y, u), mix(1, FIN_FRISE.z, u));
    C.source(c, 960, 110, 26, t, { force: 0.85 * lisse(entre(t, 301.3, 302.6)), rayons: lisse(entre(t, 301.6, 303.5)) });
    const apparait = entre(t, Q('La Bible apprend', T0), Q('des hommes et', T0) + 0.4);
    const tout = gx => { rouleau(gx, 960, 470, 1500, 1, { hauteur: 480, ecrit: 1, encre: 0.3 }); lueur(gx, 960, 360, 700, '255,255,255', 0.07); frise(gx, 0, 960, 450, 1500, 1, { h: 300 }); };
    /* dès que la frise est entière et que ses noms s'effacent, elle devient une image figée : la caméra la parcourt sans la redessiner */
    if (t >= 309.4) figee(c, 'm2-frise', tout);
    else {
      const cadre = rouleau(c, 960, 470, 1500, ouvre, { hauteur: 480, ecrit: entre(t, 302.4, 305.0), encre: 1 - 0.7 * lisse(entre(t, 305.0, 306.0)) });
      if (cadre) lueur(c, 960, 360, 700, '255,255,255', 0.07 * ouvre);
      frise(c, t, 960, 450, 1500, apparait, { h: 300, noms: lisse(entre(t, 306.2, 306.9)) * (1 - lisse(entre(t, 309.0, 309.4))) });
    }
    c.restore();
  } });

  /* 2. ABRAM, À HARÂN (309,8 → 328,0) : il écoute ; la lumière l'appelle ;
     il part avec Saraï, Lot et le troupeau. */
  const cit121 = { texte: '« Quitte ton pays, ta parenté et la maison de ton père, pour le pays que je te montrerai. »', ref: 'Genèse 12:1', apres: 315, x: 960, y: 125, taille: 40, largeur: 1250 };
  const cit124 = { texte: '« Abram partit, comme le Seigneur le lui avait dit. »', ref: 'Genèse 12:4', apres: 323, x: 960, y: 300, taille: 40, largeur: 1250 };
  scene({ id: 'm2-abram', t0: 310.4, t1: 327.3, fonduEntree: 0.4, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, part = Q('Abram partit', 320), sol = 790;
    /* le pas : Abram et les siens marchent vers la droite ; la caméra les suit un peu */
    const m = Math.max(0, t - part - 0.3), dx = m * 62, cam = Math.min(m * 28, 140);
    c.save(); c.translate(-cam, 0);
    /* le sol de la steppe et des collines basses au loin */
    couche(c, 'm2-harran', gx => {
      ligne(gx, crete(-100, 2300, u => sol + 2, 40, 4, 11), { ep: 1.6, alpha: 0.6 });
      ligne(gx, crete(-100, 2300, u => 560 - Math.sin(u * 7) * 18 - Math.sin(u * 17) * 6, 90, 3, 12), { ep: 1.3, alpha: 0.35 });
      const r = g(13); for (let i = 0; i < 40; i++) { const x = r() * 2200 - 100, y = sol + 12 + r() * 70; ligne(gx, [[x, y], [x + 8 + r() * 20, y]], { ep: 1, alpha: 0.25 }); }
    }, { lueur: 4 });
    tenteBerger(c, 260, sol, 480, { alpha: 1 });
    /* le troupeau, devant la tente ; il suit quand on part */
    [[700, 0.2], [790, 1.3], [610, 2.1]].forEach(([x, ph], i) => mouton(c, x + Math.max(0, m - 0.6 - i * 0.2) * 60, sol + 8 + i * 6, 72, 1, t, { broute: m <= 0, ph }));
    /* Saraï et Lot, d'abord près de la tente, puis en marche derrière lui */
    const marche = m > 0;
    C.personne(c, 520 + Math.max(0, m - 0.5) * 60, sol + 4, 300, marche ? 'marche' : 'debout', { ...FEMME, lueur: 0, marche: marche ? C.pas(Math.max(0, m - 0.5) * 60, 300) : undefined, alpha: 0.85 });
    C.personne(c, 430 + Math.max(0, m - 0.9) * 60, sol + 2, 318, marche && m > 0.9 ? 'marche' : 'debout', { ...HOMME, lueur: 0, marche: m > 0.9 ? C.pas((m - 0.9) * 60, 318) : undefined, alpha: 0.7 });
    /* Abram : il écoute, la tête levée ; puis il part, le bâton à la main */
    const ax = 900 + dx;
    const pz = marche ? pose('berger', 'marche', 0.6) : 'ecoute';
    const r = C.personne(c, ax, sol + 4, 330, typeof pz === 'string' ? POSES[pz] : pz, { ...HOMME, baton: true, marche: marche ? C.pas(dx, 330) : undefined });
    c.restore();
    /* la lumière, en haut à droite : son rayon atteint Abram à « Le Seigneur dit à Abram » */
    const appel = Q('Seigneur dit à Abram', 310);
    const fs = 1;
    C.source(c, 1624, 255, 28, t, { force: fs });
    if (r) rayon(c, [1624, 255], [r.tete[0] - cam, r.tete[1]], sortie(entre(t, appel, appel + 1.2)), t, { force: fs });
    etiquette(c, 'ABRAM', 900 - cam, sol + 50, lisse(entre(t, Q('Abram celui', 311), Q('Abram celui', 311) + 0.5)) * (1 - lisse(entre(t, part, part + 0.6))));
    etiquette(c, 'HARÂN', 1700, sol + 50, lisse(entre(t, 310.5, 311.5)) * (1 - lisse(entre(t, part, part + 0.6))), { couleur: 'rgba(255,255,255,0.5)' });
    /* les deux paroles de la Genèse ; la première reste quand la seconde vient */
    cit121.alpha = 1 - 0.35 * lisse(entre(t, part - 0.4, part + 0.2));
    if (t > Q('Quitte ton pays', 315) - 0.5) F.citation(c, t, cit121);
    cit124.alpha = lisse(entre(t, part - 0.3, part + 0.2));
    if (t > part - 0.3) F.citation(c, t, cit124);
  } });

  /* 3. LA ROUTE, PUIS SODOME SUR LA CARTE (327,2 → 336,2) */
  const SODOME = [956, 632]; /* au sud de la mer Morte : le site exact reste inconnu, d'où une zone aux bords adoucis */
  const ROUTE = lisseCourbe([[1145.5, 244.1], [1080, 350], [1004.2, 466.8], [985, 500], [976, 526], [956, 541], [946.9, 551.6], [941, 575], [937.8, 597]], false, 12);
  scene({ id: 'm2-carte-abram', t0: 327.5, t1: 335.8, fonduEntree: 0.7, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, ose = Q('Plus tard il ose', 329), sod = Q('Sodome', 333);
    const u = doux(entre(t, ose, ose + 3.2));
    const cam = [mix(1035, 960, u), mix(430, 600, u), mix(1.7, 4.4, u)];
    C.carte(c, t, { cam, prog: 1, lieux: {
      haran: { alpha: 1 - lisse(entre(t, ose, ose + 1)), accent: false },
      damas: { alpha: 0.6 * (1 - lisse(entre(t, ose, ose + 1))) },
      sichem: { alpha: 0.6 * lisse(entre(t, 328.4, 329)) * (1 - lisse(entre(t, ose, ose + 1))) },
      hebron: { alpha: lisse(entre(t, 329.0, 329.6)), accent: t > ose + 1, nom: 'Hébron (Mambré)', align: 'right', dx: -12 },
    } });
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    /* la route d'Abram, de Harân à Canaan : « un départ » */
    trace(c, ROUTE, sortie(entre(t, 327.4, 329.6)), { epaisseur: 3 / cam[2], couleur: CREME, lueur: 8 / cam[2], pointille: [10 / cam[2], 8 / cam[2]], alpha: 1 - 0.6 * lisse(entre(t, ose, ose + 1)) });
    /* Sodome : une zone sans contour, près du rivage sud de la mer Morte */
    const zs = lisse(entre(t, sod - 0.3, sod + 0.5));
    if (zs > 0) {
      lueur(c, SODOME[0], SODOME[1], 14, '255,255,255', 0.35 * zs);
      etiquette(c, 'Sodome', SODOME[0] + 9, SODOME[1] + 4, zs, { monde: true, taille: 30 / cam[2], espace: 0, couleur: '#fff', align: 'left' });
    }
    c.restore();
    etiquette(c, 'CANAAN', 640, 700, lisse(entre(t, 329.3, 330)) * (1 - lisse(entre(t, ose + 1, ose + 1.6))), { couleur: 'rgba(255,255,255,0.5)', espace: 8 });
  } });

  /* 4. ABRAHAM PLAIDE POUR SODOME (335,4 → 357,9) */
  const cit1827 = { texte: '« J’ai osé parler à mon Seigneur, moi qui ne suis que poussière et cendre. »', ref: 'Genèse 18:27', apres: 346, x: 760, y: 120, taille: 40, largeur: 1100 };
  const JUSTES = (function () { const r = g(318), p = []; for (let i = 0; i < 50; i++) p.push([1318 + (i % 10) * 17 + (r() - 0.5) * 6, 404 + Math.floor(i / 10) * 16 + (r() - 0.5) * 6, r()]); return p; })();
  scene({ id: 'm2-sodome', t0: 335.6, t1: 357.2, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    /* la caméra se tient près d'Abraham : le monde est agrandi de 1,3 */
    const Z = 1.3, CX = 860, CY = 520, S = p => [960 + (p[0] - CX) * Z, 440 + (p[1] - CY) * Z];
    c.save(); F.camera(c, CX, CY, Z);
    couche(c, 'm2-sodome', gx => {
      /* la hauteur où se tient Abraham, et la descente vers la plaine */
      const colline = bezier([[-20, 650], [200, 640], [420, 700], [560, 712], [700, 724], [820, 760], [960, 880]], 16);
      ligne(gx, colline, { ep: 1.8 });
      ligne(gx, crete(-20, 900, u => 735 + u * 90, 30, 6, 31), { ep: 1, alpha: 0.3 });
      /* la plaine, la mer Morte et les monts de Moab au loin */
      ligne(gx, crete(780, 1940, u => 520 + Math.sin(u * 9) * 3, 50, 2, 32), { ep: 1.2, alpha: 0.45 });
      const mer = bezier([[1480, 506], [1540, 496], [1800, 494], [1960, 500], [1850, 511], [1560, 514], [1480, 506]], 18);
      ligne(gx, mer, { ep: 1.2, alpha: 0.6 });
      for (let i = 0; i < 4; i++) ligne(gx, [[1560 + i * 80, 502 + (i % 2) * 4], [1600 + i * 80, 502 + (i % 2) * 4]], { ep: 1, alpha: 0.3 });
      ligne(gx, crete(980, 1940, u => 488 - Math.sin(u * 3.2 + 0.4) * 45 - Math.sin(u * 11) * 8, 70, 4, 33), { ep: 1.3, alpha: 0.4 });
    }, { lueur: 4 });
    ville(c, 1300, 535, 170, { alpha: 0.9 });
    /* les justes : cinquante petites lumières au-dessus de la ville, qui
       s'éteignent à mesure qu'Abraham descend de cinquante à dix */
    const T = [Q('cinquante justes', 335), Q('puis moins', 335), Q('moins et encore', 335), Q('et encore moins', 335), Q('moins jusqu’à', 335), Q('dix', 343)];
    const N = [50, 45, 40, 30, 20, 10];
    let n = 0, idx = -1; for (let i = 0; i < 6; i++) if (t >= T[i]) { n = N[i]; idx = i; }
    const vj = lisse(entre(t, T[0] - 0.3, T[0] + 0.3)) * (1 - lisse(entre(t, 352.6, 353.6)));
    if (vj > 0) {
      c.save(); c.globalCompositeOperation = 'lighter'; const G0 = c.globalAlpha;
      JUSTES.forEach(([x, y, k], i) => { const on = i < n ? 1 : 0; c.globalAlpha = G0 * (vj * (0.15 + 0.85 * on)); c.fillStyle = on && idx === 5 ? CREME : '#fff'; c.beginPath(); c.arc(x, y, on ? 3.2 : 2, 0, 6.283); c.fill(); });
      c.restore();
    }
    /* la lumière, devant Abraham */
    const src = [1180, 250];
    /* Abraham : il se tient devant le Seigneur, plaide, puis s'incline */
    const pl = Q('plaide pour elle', 335), hum = Q('d’humilité', 345);
    const pz = t < pl ? P.debout : t < hum ? pose('debout', 'plaide', lisse(entre(t, pl, pl + 0.8))) : pose('plaide', 'humble', lisse(entre(t, hum - 0.2, hum + 1.2)));
    const r = C.personne(c, 470, 707, 300, pz, { ...HOMME });
    /* « la première grande prière pour les autres » : la lumière passe par Abraham et va vers la ville, en un arc qui monte un peu */
    const pa = Q('prière pour les autres', 352), lien = sortie(entre(t, pa - 0.6, pa + 0.8)), lien2 = sortie(entre(t, pa + 0.3, pa + 1.6));
    C.source(c, src[0], src[1], 30, t, { force: 1 });
    if (r) rayon(c, src, r.main, lien, t);
    if (r && lien2 > 0) trace(c, bezier([r.main, [r.main[0] + 260, r.main[1] - 110], [1180, 420], [1385, 470]], 24), lien2, { epaisseur: 2.4, couleur: CREME, lueur: 10, alpha: 0.85 });
    c.restore();
    /* ce qui s'écrit, à l'écran */
    if (vj > 0) {
      N.forEach((v, i) => { if (t < T[i]) return; const a = lisse(entre(t, T[i], T[i] + 0.25)) * (1 - lisse(entre(t, 352.6, 353.6))); texte(c, String(v), 1150 + i * 92, 800, { police: 'mono', taille: 40, couleur: i === idx ? CREME : 'rgba(255,255,255,0.6)', alpha: a, lueur: i === idx ? 10 : 0 }); if (i) texte(c, '·', 1150 + i * 92 - 46, 800, { police: 'mono', taille: 40, couleur: 'rgba(255,255,255,0.4)', alpha: a }); });
      const pj = S([1398, 388]); etiquette(c, 'JUSTES', pj[0], pj[1], vj * 0.9);
    }
    etiquette(c, 'MER MORTE', 1790, 520, lisse(entre(t, 336, 337)) * (1 - lisse(entre(t, 346.5, 347.2))));
    const pa2 = S([470, 760]); etiquette(c, 'ABRAHAM', pa2[0], pa2[1] - 10, lisse(entre(t, 335.6, 336.3)) * (1 - lisse(entre(t, 346.5, 347.2))));
    if (t > Q('osé parler', 346) - 0.5) { cit1827.alpha = 1 - lisse(entre(t, 355.2, 356.0)); F.citation(c, t, cit1827); }
    const ic = Q('l’intercession', 354);
    mot(c, 'l’intercession', 1390, 800, lisse(entre(t, ic - 0.2, ic + 0.4)), { couleur: CREME, taille: 60, prog: sortie(entre(t, ic - 0.2, ic + 0.6)) });
  } });

  /* ── l'Horeb : un massif de granite aux sommets déchiquetés, ses ravines.
     Dessiné dans une couche ; (x, y) le pied gauche, l la largeur, h la hauteur. */
  const PROFILS = {};
  /* la hauteur du profil d'une montagne en x (pour poser quelqu'un sur son flanc) */
  function surCrete(cle, x) { const p = PROFILS[cle]; if (!p) return null; for (let i = 1; i < p.length; i++) if (p[i][0] >= x) { const u = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return mix(p[i - 1][1], p[i][1], u); } return p[p.length - 1][1]; }
  function horeb(gx, x, y, l, h, o = {}) {
    const E = ([u, v]) => [x + u * l, y - v * h];
    const prof = [[0, o.pied || 0.05], [0.08, 0.28], [0.14, 0.36], [0.2, 0.52], [0.25, 0.5], [0.3, 0.68], [0.34, 0.74], [0.37, 0.92], [0.4, 1.0], [0.43, 0.93], [0.47, 0.96], [0.5, 0.82], [0.55, 0.78], [0.6, 0.62], [0.64, 0.66], [0.7, 0.5], [0.76, 0.42], [0.82, 0.3], [0.9, 0.22], [1, o.pied == null ? 0.08 : o.pied]];
    const r = g(o.graine || 77), dent = [];
    for (let i = 0; i < prof.length - 1; i++) { const [a, b] = [prof[i], prof[i + 1]]; for (let k = 0; k < 4; k++) { const u = k / 4; dent.push([mix(a[0], b[0], u), mix(a[1], b[1], u) + (k ? (r() - 0.5) * 0.035 : 0)]); } }
    dent.push(prof[prof.length - 1]);
    const pts = dent.map(E);
    if (o.cle) PROFILS[o.cle] = pts;
    /* la montagne s'arrête au sol : rien ne passe dessous */
    gx.save(); gx.beginPath(); gx.rect(-1e4, -1e4, 3e4, y + 1e4); gx.clip();
    plein(gx, relief(pts, y + 400), { ep: 1.8 });
    gx.restore();
    /* les ravines et les dalles du granite : des traits qui descendent des sommets */
    for (let i = 0; i < 16; i++) {
      const u = 0.1 + r() * 0.8, top = dent.reduce((m, p) => Math.abs(p[0] - u) < Math.abs(m[0] - u) ? p : m, dent[0])[1];
      const v0 = top - 0.04 - r() * 0.08, v1 = Math.max(0.02, v0 - 0.15 - r() * 0.3);
      ligne(gx, bezier([[u, v0], [u + (r() - 0.5) * 0.03, mix(v0, v1, 0.33)], [u + (r() - 0.5) * 0.05, mix(v0, v1, 0.66)], [u + (r() - 0.5) * 0.04, v1]], 8).map(E), { ep: 1, alpha: 0.35 });
    }
    return E;
  }

  /* 5. JACOB AU YABBOQ (357,4 → 382,6) : la nuit, la lutte jusqu'à l'aurore */
  const cit3227 = { texte: '« Je ne te laisserai pas partir avant que tu m’aies béni. »', ref: 'Genèse 32:27', apres: 366, x: 960, y: 118, taille: 42, largeur: 1300 };
  scene({ id: 'm2-jacob', t0: 357.6, t1: 382.3, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, sol = 660, h = 340;
    const lut = Q('Un homme lutte', 360), bl = Q('Blessé à la hanche', 362), isr = Q('Israël et il comprend', 370), eg = Q('L’Église a vu', 375);
    const aube = lisse(entre(t, lut, eg + 4));
    /* le ciel : les étoiles pâlissent, l'aube monte derrière les collines de l'est */
    etoiles(c, t, 1 - 0.85 * aube, 520);
    if (aube > 0) { lueur(c, 1560, 545, 560, '255,255,255', 0.16 * aube); lueur(c, 1560, 545, 260, '255,255,255', 0.2 * aube); }
    /* le soleil se lève (Genèse 32:32) : un disque sans rayons, en blanc atténué */
    const sl = lisse(entre(t, eg - 0.5, eg + 5));
    if (sl > 0) { c.save(); c.beginPath(); c.rect(0, 0, F.W, 541); c.clip(); c.globalAlpha *= sl; c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.arc(1560, 560 - 38 * sl, 34, 0, 6.283); c.fill(); c.restore(); }
    couche(c, 'm2-yabboq', gx => {
      plein(gx, relief(crete(-20, 1940, u => 540 - Math.sin(u * 4.5 + 1) * 40 - Math.sin(u * 13) * 10, 80, 5, 91), 2000), { ep: 1.4 });
      /* la rive où ils luttent, puis le ravin et le lit du torrent */
      ligne(gx, crete(-20, 1940, u => sol + 4 + Math.sin(u * 5) * 6, 60, 4, 92), { ep: 1.8 });
      ligne(gx, crete(-20, 1940, u => 735 + Math.sin(u * 6 + 1) * 8, 60, 5, 93), { ep: 1.3, alpha: 0.6 });
      ligne(gx, crete(-20, 1940, u => 800 + Math.sin(u * 4 + 2) * 8, 60, 5, 94), { ep: 1.3, alpha: 0.6 });
      const r = g(95); for (let i = 0; i < 26; i++) { const x = r() * 1920, y = sol + 20 + r() * 60; ligne(gx, bezier([[x, y], [x + 4, y - 9], [x + 18, y - 9], [x + 24, y]], 6), { ep: 1, alpha: 0.4 }); }
    }, { lueur: 3 });
    /* l'eau qui court, en blanc atténué : ce torrent n'est pas l'eau vive */
    c.save(); c.strokeStyle = ATT; c.lineWidth = 1.4; const G0 = c.globalAlpha;
    for (let i = 0; i < 18; i++) { const ph = (t * 0.12 + i / 18) % 1, x = -200 + ph * 2300, y = 752 + (i % 5) * 9; c.globalAlpha = G0 * (Math.sin(ph * Math.PI)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 4, x + 90, y); c.stroke(); }
    c.restore();
    /* les deux lutteurs : Jacob vers la droite, l'homme face à lui, en blanc atténué, presque perdu dans la nuit */
    const lu = lisse(entre(t, lut, lut + 0.9)), fin = lisse(entre(t, isr - 0.8, isr + 1.6));
    /* la poussée : l'un gagne un peu de terrain, puis l'autre ; les corps se tendent et plient */
    const vie = lu * (1 - fin), pousse = (Math.sin(t * 1.15) + 0.4 * Math.sin(t * 2.9 + 1)) * vie, jx = 840 + pousse * 26;
    const pJ = t < bl ? pose('debout', 'lutteJacob', lu) : pose(pose('lutteJacob', 'lutteBlesse', lisse(entre(t, bl, bl + 0.7))), 'debout', fin);
    pJ.t += 0.07 * pousse; pJ.ja = pJ.ja.map((v, k) => k ? v : v - 0.06 * pousse);
    const homA = lu * (1 - fin);
    if (homA > 0) {
      const hx = jx + 0.49 * h * lu + (1 - lu) * 160, pH = pose('debout', 'lutteHomme', lu);
      pH.t -= 0.07 * pousse; pH.ja = pH.ja.map((v, k) => k ? v : v + 0.06 * pousse);
      C.personne(c, hx, sol + 4, h * 1.02, pH, { habit: 'robe', tetiere: 'nu', sens: -1, couleur: ATT, alpha: homA, lueur: 0 });
      /* il se dissout dans la lumière de l'aurore */
      if (fin > 0) lueur(c, hx - 20, sol - h * 0.55, 260, '255,255,255', 0.25 * Math.sin(fin * Math.PI));
    }
    /* Jacob : après la lutte, il marche vers le soleil levant ; il boite de la hanche */
    const m = Math.max(0, t - eg - 0.2), pas = m > 0 ? C.pas(m * 36, h) : null, boite = pas == null ? 0 : Math.max(0, Math.sin(pas * Math.PI)) * 9;
    const r = C.personne(c, jx + m * 36, sol + 4 + boite, h, pas == null ? pJ : P.marche, { ...HOMME, marche: pas == null ? undefined : pas });
    /* la hanche touchée : un éclat crème */
    if (r) { const e = fenetre(t, bl + 0.4, bl + 1.6, 0.25, 1.4); if (e > 0) { lueur(c, r.hanche[0], r.hanche[1], 90, CREME_RGB, 0.6 * e); lueur(c, r.hanche[0], r.hanche[1], 26, CREME_RGB, 0.9 * e); } }
    etiquette(c, 'JACOB', 840, sol + 52, lisse(entre(t, 358.2, 358.8)) * (1 - lisse(entre(t, lut, lut + 0.6))));
    etiquette(c, 'LE YABBOQ', 1500, 850, lisse(entre(t, 360.2, 360.9)) * (1 - lisse(entre(t, 366, 367))), { couleur: 'rgba(255,255,255,0.5)' });
    if (t > Q('Je ne te laisserai', 366) - 0.5) { cit3227.alpha = 1 - lisse(entre(t, isr + 1.6, isr + 2.4)); F.citation(c, t, cit3227); }
    /* le nom nouveau */
    const ni = Q('Israël et il comprend', 370);
    mot(c, 'Israël', 1200, 360, lisse(entre(t, ni - 0.1, ni + 0.4)) * (1 - lisse(entre(t, eg + 2.6, eg + 3.4))), { couleur: CREME, taille: 84, prog: sortie(entre(t, ni - 0.1, ni + 0.7)) });
    const cb = Q('combat de la foi', 378), pe = Q('la persévérance', 380);
    mot(c, 'un combat de la foi', 700, 200, lisse(entre(t, cb - 0.2, cb + 0.4)), { taille: 54 });
    mot(c, 'la persévérance', 1270, 200, lisse(entre(t, pe - 0.1, pe + 0.4)), { couleur: CREME, taille: 54 });
  } });

  /* 6. MOÏSE AU BUISSON (382,6 → 393,7) : le berger au pied de l'Horeb ; le feu ; l'appel ; « Me voici » */
  const citMoise = { texte: '« Moïse ! Moïse ! »', debut: 'Moïse Moïse', apres: 388, x: 1250, y: 300, taille: 46, largeur: 900 };
  const citVoici = { texte: '« Me voici. »', ref: 'Exode 3:4', debut: 'Me voici', apres: 391, x: 700, y: 300, taille: 46, largeur: 600 };
  scene({ id: 'm2-buisson', t0: 382.6, t1: 393.5, fonduEntree: 0.7, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, sol = 790, bu = Q('Au buisson ardent', 385), vo = Q('Me voici', 391);
    couche(c, 'm2-horeb1', gx => {
      horeb(gx, -60, 790, 2040, 670, { graine: 77, pied: 0.22 });
      ligne(gx, crete(-20, 1940, u => sol + 3, 50, 3, 81), { ep: 1.6, alpha: 0.7 });
      const r = g(82); for (let i = 0; i < 30; i++) { const x = r() * 1920, y = sol + 14 + r() * 70; ligne(gx, [[x, y], [x + 10 + r() * 18, y]], { ep: 1, alpha: 0.25 }); }
    }, { lueur: 4 });
    /* le troupeau de Jéthro */
    [[230, 0.1], [330, 1.4], [150, 2.3], [420, 0.8]].forEach(([x, ph], i) => mouton(c, x, sol + 6 + (i % 2) * 10, 70, i % 2 ? -1 : 1, t, { broute: true, ph }));
    const feu = lisse(entre(t, bu, bu + 1.1));
    C.buisson(c, 1250, sol, 290, t, { feu, sol: false });
    /* Moïse fait un détour pour voir, puis répond */
    const d = entre(t, bu + 0.5, bu + 3.0), m = d > 0 && d < 1;
    const mx = mix(560, 760, doux(d));
    const pz = t < vo ? (m ? P.marche : P.berger) : pose('berger', 'poitrine', lisse(entre(t, vo - 0.1, vo + 0.7)));
    C.personne(c, mx, sol + 4, 330, pz, { ...HOMME, baton: t < vo + 0.3, marche: m ? C.pas(mx - 560, 330, { total: 200 }) : undefined });
    etiquette(c, 'MOÏSE', 560, sol + 52, lisse(entre(t, 383.0, 383.6)) * (1 - lisse(entre(t, bu + 0.5, bu + 1))));
    etiquette(c, 'L’HOREB', 820, 96, lisse(entre(t, 383.4, 384.0)) * (1 - lisse(entre(t, bu + 2.5, bu + 3.2))), { couleur: 'rgba(255,255,255,0.55)', espace: 6 });
    etiquette(c, 'LE BUISSON ARDENT', 1250, sol + 52, lisse(entre(t, bu + 0.3, bu + 0.9)), { couleur: 'rgba(255,255,255,0.6)' });
    if (t > 388.6) F.citation(c, t, citMoise);
    if (t > vo - 0.4) F.citation(c, t, citVoici);
  } });

  /* 7. LE VEAU D'OR, PUIS MOÏSE ENTRE DIEU ET LES HOMMES (393,5 → 408,9 ; 419,9 → 424,6) :
     le même espace ; la montagne et sa lumière à gauche, le camp à droite */
  const cit3232 = { texte: '« Et maintenant, veuille pardonner leur péché ! Sinon, efface-moi du livre que tu as écrit. »', ref: 'Exode 32:32', apres: 402, x: 1240, y: 130, taille: 40, largeur: 1050 };
  const SOMMET = [380, 200];
  const CAM_SINAI = { x: 900, y: 500, z: 1.3 }, SS = p => [960 + (p[0] - CAM_SINAI.x) * CAM_SINAI.z, 440 + (p[1] - CAM_SINAI.y) * CAM_SINAI.z];
  /* Moïse sur le flanc de la montagne, entre la lumière du sommet et le camp */
  const moisePente = () => [760, (surCrete('sinai', 760) || 520) + 2];
  function camp(c, t, o) {
    couche(c, 'm2-sinai', gx => {
      ligne(gx, crete(980, 1940, u => 700 + Math.sin(u * 5) * 4, 40, 3, 83), { ep: 1.2, alpha: 0.45 });
      tenteBerger(gx, 1560, 712, 150, { alpha: 0.7 }); tenteBerger(gx, 1720, 716, 130, { alpha: 0.6 }); tenteBerger(gx, 1110, 708, 120, { alpha: 0.6 });
      horeb(gx, -80, 800, 1150, 600, { graine: 78, pied: 0, cle: 'sinai' });
      ligne(gx, crete(-20, 1940, u => 800 + Math.sin(u * 3) * 5, 60, 3, 84), { ep: 1.6, alpha: 0.7 });
    }, { lueur: 4 });
    C.source(c, SOMMET[0], SOMMET[1], 30, t, { force: o.lumiere });
  }
  scene({ id: 'm2-veau', t0: 393.7, t1: 408.7, fonduEntree: 0.7, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, mo = Q('Moïse se tient alors', 398), sol = 800;
    const am = lisse(entre(t, mo - 0.2, mo + 0.8));
    c.save(); F.camera(c, CAM_SINAI.x, CAM_SINAI.y, CAM_SINAI.z);
    camp(c, t, { lumiere: 1 });
    /* le veau sur son socle, en blanc atténué : Dieu n'est pas là */
    veau(c, 1400, sol + 2, 95, { couleur: ATT, alpha: lisse(entre(t, 396.6, 397.6)) });
    /* le peuple danse devant le veau, le dos tourné à la montagne ; chacun cache le décor derrière lui */
    for (let i = 0; i < 7; i++) {
      const x = 935 + i * 50 + (i % 2) * 10, ph = t * 2.2 + i * 1.3, u = 0.5 + 0.5 * Math.sin(ph);
      C.personne(c, x, sol + 4 + (i % 3) * 6, 165 - (i % 3) * 6, pose('danseB', 'orant', u), { ...(i % 3 === 1 ? FEMME : HOMME), lueur: 0 });
    }
    const mp = moisePente(); let r = null;
    if (am > 0) r = C.personne(c, mp[0], mp[1], 190, POSES.entre, { ...HOMME, sens: -1, alpha: am });
    if (r) rayon(c, SOMMET, r.main, sortie(entre(t, mo + 0.4, mo + 1.6)), t);
    c.restore();
    const pv = SS([1440, sol + 48]); etiquette(c, 'LE VEAU D’OR', pv[0], pv[1], lisse(entre(t, 397.5, 398.1)) * (1 - lisse(entre(t, 402.5, 403.2))));
    const pm = SS([mp[0] + 10, mp[1] + 44]); etiquette(c, 'MOÏSE', pm[0], pm[1], am * (1 - lisse(entre(t, 402.4, 403))));
    if (t > 402.5) F.citation(c, t, cit3232);
  } });
  scene({ id: 'm2-mediateur', t0: 420.15, t1: 424.3, fonduEntree: 0.45, fonduFin: 0.4, dessine(c, s) {
    const t = s.t, ch = Q('déjà le Christ', 422), sol = 800;
    c.save(); F.camera(c, CAM_SINAI.x, CAM_SINAI.y, CAM_SINAI.z);
    camp(c, t, { lumiere: 1 });
    /* le même peuple, maintenant tourné vers la montagne, les mains jointes */
    for (let i = 0; i < 7; i++) { const x = 935 + i * 50 + (i % 2) * 10; C.personne(c, x, sol + 4 + (i % 3) * 6, 165 - (i % 3) * 6, P.jointes, { ...(i % 3 === 1 ? FEMME : HOMME), sens: -1, lueur: 0 }); }
    /* la Croix paraît derrière Moïse, qui se tient les bras ouverts entre Dieu et les hommes, et demeure jusqu'à la fin de la phrase */
    const mp = moisePente(), cx = fenetre(t, ch - 1.8, 424.3, 0.8, 0.4);
    if (cx > 0) C.croix(c, mp[0] + 6, mp[1] + 70, 470, 1, { couleur: CREME, alpha: 0.75 * cx, lueur: 14, remplir: 'rgba(0,0,0,0)' });
    const r = C.personne(c, mp[0], mp[1], 190, POSES.entre, { ...HOMME, sens: -1 });
    if (r) rayon(c, SOMMET, r.main, 1, t);
    c.restore();
  } });

  /* 8. LA TENTE DE LA RENCONTRE (408,7 → 420,4) : « face à face, comme un homme parle avec son ami » */
  const cit3311 = { texte: '« le Seigneur parlait avec Moïse face à face, comme un homme parle avec son ami. »', ref: 'Exode 33:11', apres: 414, x: 760, y: 130, taille: 40, largeur: 1100 };
  scene({ id: 'm2-tente', t0: 409.05, t1: 419.9, fonduEntree: 0.5, fonduFin: 0.35, dessine(c, s) {
    const t = s.t, sol = 790, te = Q('Sous la tente', 411);
    couche(c, 'm2-tente', gx => {
      ligne(gx, crete(-20, 1940, u => 612 + Math.sin(u * 4) * 6, 60, 3, 85), { ep: 1.2, alpha: 0.45 });
      ligne(gx, crete(-20, 1940, u => sol + 3, 50, 3, 86), { ep: 1.6, alpha: 0.7 });
      /* le camp, au loin, hors duquel Moïse a dressé la tente */
      [[90, 70], [210, 60], [330, 74], [460, 58]].forEach(([x, l]) => tenteBerger(gx, x, 614, l, { alpha: 0.5 }));
      /* la tente de la rencontre, seule hors du camp */
      tenteRencontre(gx, 1000, sol + 2, 720, 320);
    }, { lueur: 4 });
    /* la colonne de nuée descend et se tient à l'entrée */
    const cn = lisse(entre(t, te - 0.2, te + 1.6));
    colonne(c, 1080, sol + 4, 120, 820 * cn + 10, t, { force: cn });
    /* Moïse, en face d'elle, à hauteur de visage */
    C.personne(c, 850, sol + 4, 330, pose('debout', 'jointes', 0.25), { ...HOMME });
    etiquette(c, 'LA TENTE DE LA RENCONTRE', 1360, 852, lisse(entre(t, te + 0.2, te + 0.9)), { couleur: 'rgba(255,255,255,0.65)' });
    if (t > 414.3) F.citation(c, t, cit3311);
  } });

  /* 9. ISRAËL DANS SA TERRE, DAVID (424,6 → 441,9) */
  scene({ id: 'm2-terre', t0: 424.6, t1: 429.2, fonduEntree: 0.6, fonduFin: 0.4, dessine(c, s) {
    const t = s.t;
    couche(c, 'm2-judee', gx => {
      /* les collines de Juda, en plans successifs, et Jérusalem sur sa colline */
      plein(gx, relief(crete(-20, 1940, u => 430 - Math.sin(u * 3 + 0.5) * 50 - Math.sin(u * 9) * 12, 90, 5, 101), 2000), { ep: 1.2, trait: 0.5 });
      plein(gx, relief(bezier([[-20, 610], [300, 560], [600, 600], [900, 560], [1100, 520], [1300, 470], [1420, 470], [1560, 470], [1700, 520], [1940, 560]], 20), 2000), { ep: 1.6 });
      for (let i = 0; i < 6; i++) ligne(gx, bezier([[1150 + i * 10, 540 + i * 34], [1300, 520 + i * 36], [1500, 520 + i * 36], [1760, 560 + i * 34]], 16), { ep: 1, alpha: 0.28 });
      plein(gx, relief(bezier([[-20, 770], [300, 720], [600, 740], [900, 760], [1200, 740], [1600, 790], [1940, 760]], 20), 2000), { ep: 1.6 });
      ville(gx, 1330, 476, 290, { graine: 12 });
      /* la route qui monte vers la ville */
      ligne(gx, bezier([[200, 880], [420, 760], [700, 690], [900, 640], [1050, 600], [1200, 520], [1300, 480]], 20), { ep: 1.3, alpha: 0.55 });
    }, { lueur: 4 });
    etiquette(c, 'JÉRUSALEM', 1475, 520, lisse(entre(t, 425.4, 426.1)));
    /* le peuple monte vers la ville, et prie en marchant */
    const route = bezier([[200, 880], [420, 760], [700, 690], [900, 640], [1050, 600], [1200, 520], [1300, 480]], 20);
    let LONG_ROUTE = 0; for (let k = 1; k < route.length; k++) LONG_ROUTE += Math.hypot(route[k][0] - route[k - 1][0], route[k][1] - route[k - 1][1]);
    for (let i = 0; i < 14; i++) {
      const u0 = 0.18 + i * 0.045, u = clamp(u0 + (t - 424.6) * 0.012), q = u * (route.length - 1), k = Math.min(route.length - 2, Math.floor(q)), e = q - k;
      const x = mix(route[k][0], route[k + 1][0], e), y = mix(route[k][1], route[k + 1][1], e);
      const h = mix(110, 40, u);
      C.personne(c, x, y + 2, h, i % 4 === 1 ? P.orant : P.marche, { ...(i % 3 === 1 ? FEMME : HOMME), marche: i % 4 === 1 ? undefined : C.pas(Math.max(0, u - u0) * LONG_ROUTE + i * 37, h), lueur: 2, alpha: lisse(entre(t, 424.8 + i * 0.08, 425.6 + i * 0.08)), lueur: 0 });
    }
  } });
  const cit5112 = { texte: '« Crée en moi un cœur pur, ô Dieu. »', ref: 'Psaumes 51:12', apres: 438, x: 960, y: 130, taille: 46, largeur: 1200 };
  scene({ id: 'm2-david', t0: 429.55, t1: 441.8, fonduEntree: 0.45, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, sol = 790, pe = Q('quand il a péché', 431), rv = Q('il revient vers', 433), cp = Q('cœur pur', 439);
    couche(c, 'm2-sol-david', gx => {
      ligne(gx, crete(-20, 1940, u => 560 - Math.sin(u * 3 + 0.5) * 40 - Math.sin(u * 9) * 10, 90, 4, 111), { ep: 1.2, alpha: 0.4 });
      ligne(gx, crete(-20, 1940, u => sol + 3, 50, 3, 112), { ep: 1.6, alpha: 0.7 });
    }, { lueur: 4 });
    /* derrière lui, le cortège qui monte avec lui ; il s'efface quand vient la faute */
    const cort = 1 - lisse(entre(t, pe - 0.3, pe + 0.5));
    if (cort > 0) for (let i = 0; i < 5; i++) C.personne(c, 180 + i * 95 + (t - 429.55) * 30, sol - 30 + (i % 2) * 8, 200, i % 2 ? P.orant : P.marche, { ...(i % 2 ? FEMME : HOMME), marche: i % 2 ? undefined : C.pas((t - 429.55) * 30 + i * 41, 200), alpha: 0.5 * cort, lueur: 0 });
    /* la lumière vers laquelle il revient */
    const so = lisse(entre(t, pe, pe + 1.2));
    C.source(c, 1460, 220, 30, t, { force: so, rayons: so });
    /* David : il danse de tout son être, la lyre à la main ; puis, pécheur, il se prosterne, et revient vers Dieu à genoux, les mains ouvertes */
    const ph = 0.5 + 0.5 * Math.sin(t * 3.4);
    const danse = pose('danseA', 'danseB', ph);
    let pz;
    if (t < pe) pz = danse;
    else if (t < rv) pz = pose(danse, 'prosterne', lisse(entre(t, pe, pe + 0.9)));
    else pz = pose('prosterne', 'genouxOrant', lisse(entre(t, rv, rv + 1.1)));
    const r = C.personne(c, 820, sol + 4, 330, pz, { ...HOMME });
    if (r) {
      /* le roi porte son diadème ; pécheur, il le dépose au sol, à côté de sa lyre */
      if (t < pe + 0.2) bandeau(c, r.tete, pz.t + pz.tete, 330, 1, 1 - lisse(entre(t, pe, pe + 0.2)));
      const depose = lisse(entre(t, pe + 0.2, pe + 0.6)); if (depose > 0) bandeauAuSol(c, 660, sol, 40, depose);
      const lyreA = 1 - lisse(entre(t, pe, pe + 0.4));
      if (lyreA > 0) lyre(c, r.main[0] - 10, r.main[1] + 30, 70, -0.3, { alpha: lyreA });
      /* la lyre posée au sol */
      const posee = lisse(entre(t, pe + 0.2, pe + 0.6));
      if (posee > 0) lyre(c, 560, sol - 2, 70, Math.PI / 2 - 0.05, { alpha: posee * 0.8 });
      if (so > 0 && t > rv) rayon(c, [1460, 220], r.tete, sortie(entre(t, rv + 0.3, rv + 1.3)), t);
      /* « un cœur pur » : le cœur se trace de nouveau dans sa poitrine, en crème */
      const ce = entre(t, cp - 0.3, cp + 0.7);
      if (ce > 0) C.coeur(c, r.coeur[0], r.coeur[1], 30, ce, { allume: lisse(entre(t, cp + 0.4, cp + 1.2)), t, battement: true });
    }
    etiquette(c, 'LE ROI DAVID', 820, sol + 52, lisse(entre(t, 429.6, 430.2)) * (1 - lisse(entre(t, 437.6, 438.2))));
    if (t > 438.3) F.citation(c, t, cit5112);
  } });

  /* 10. LE TEMPLE DE SALOMON (441,7 → 449,6), d'après 1 Rois 6 et 7 : le porche
     (dix coudées de profondeur, vingt de largeur), la maison (soixante sur
     vingt, trente de haut) et ses trois étages de chambres latérales, les deux
     colonnes de bronze, Yakin et Boaz, devant le porche ; dans le parvis,
     l'autel de bronze et la Mer de bronze. Une coudée vaut environ 45 cm. */
  const VUE_TEMPLE = { x: -96, y: 26, z: -112, lacet: 0.52, tangage: 0.07, f: 1900, cx: 760, cy: 420 };
  function temple(gx) {
    const V = vue(VUE_TEMPLE);
    const face = (pts, o = {}) => plein(gx, pts.map(p => V(...p)), { ep: o.ep || 1.6, alpha: o.alpha });
    /* une boîte : on voit, de devant à gauche et d'un peu haut, sa face gauche, son dessus et sa face avant */
    const boite = (x0, x1, y0, y1, z0, z1, o = {}) => {
      face([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], o);
      face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o);
      face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], o);
    };
    const tr = (pts, o = {}) => ligne(gx, pts.map(p => V(...p)), o);
    /* la maison : trente coudées de haut, et ses fenêtres hautes au-dessus des chambres latérales */
    boite(-12, 12, 0, 30, 10, 80);
    for (let k = 0; k < 9; k++) { const z = 16 + k * 7; face([[-12, 21, z], [-12, 26, z], [-12, 26, z + 2.4], [-12, 21, z + 2.4]], { ep: 1, alpha: 0.7 }); }
    /* les chambres latérales, sur trois étages, contre les côtés et le fond */
    boite(-20, 20, 0, 17, 10, 88);
    for (const y of [5.5, 11.2]) { tr([[-20, y, 10], [-20, y, 88]], { ep: 1, alpha: 0.4 }); tr([[-20, y, 10], [-12, y, 10]], { ep: 1, alpha: 0.4 }); }
    /* le porche, dix coudées devant la maison, sa grande baie ; trois marches */
    boite(-12, 12, 0, 30, 0, 10);
    face([[-6, 0, 0], [-6, 20, 0], [6, 20, 0], [6, 0, 0]], { ep: 1.4, alpha: 0.9 });
    for (let k = 0; k < 3; k++) boite(-10 + k, 10 - k, k * 0.8, (k + 1) * 0.8, -6 + k * 2, 0, { ep: 1 });
    /* Yakin et Boaz : un fût de dix-huit coudées, un chapiteau de cinq ; le chapiteau est
       renflé, couvert d'un treillis, bordé de grenades et s'ouvre en corolle de lis (1 Rois 7:15-22) */
    for (const x of [-8.5, 8.5]) {
      const z = -3.5, r = 1.9, b0 = V(x, 0, z), b1 = V(x, 18, z), b2 = V(x, 23, z), w = r * VUE_TEMPLE.f / b1[2], H = b1[1] - b2[1];
      plein(gx, [[b0[0] - w, b0[1]], [b0[0] + w, b0[1]], [b1[0] + w, b1[1]], [b1[0] - w, b1[1]]], { ep: 1.6 });
      for (const v of [0.08, 0.92]) ligne(gx, [[mix(b0[0], b1[0], v) - w, mix(b0[1], b1[1], v)], [mix(b0[0], b1[0], v) + w, mix(b0[1], b1[1], v)]], { ep: 1, alpha: 0.5 });
      const X = b1[0], Y = b1[1];
      const bol = lisseCourbe([[-w, 0], [-1.42 * w, -0.22 * H], [-1.38 * w, -0.5 * H], [-1.05 * w, -0.6 * H], [1.05 * w, -0.6 * H], [1.38 * w, -0.5 * H], [1.42 * w, -0.22 * H], [w, 0]], false, 6).map(([u, v]) => [X + u, Y + v]);
      plein(gx, bol, { ep: 1.5 });
      /* le treillis, croisé, dans le renflement */
      gx.save(); gx.beginPath(); bol.forEach((p, i) => i ? gx.lineTo(p[0], p[1]) : gx.moveTo(p[0], p[1])); gx.closePath(); gx.clip();
      for (let k = -6; k <= 6; k++) { ligne(gx, [[X + k * w * 0.32 - H * 0.6, Y], [X + k * w * 0.32, Y - H * 0.6]], { ep: 1, alpha: 0.45 }); ligne(gx, [[X + k * w * 0.32 + H * 0.6, Y], [X + k * w * 0.32, Y - H * 0.6]], { ep: 1, alpha: 0.45 }); }
      gx.restore();
      /* les grenades, en rang au bas du chapiteau */
      for (let k = -3; k <= 3; k++) plein(gx, cercleP(X + k * w * 0.4, Y - H * 0.08, w * 0.13), { ep: 1 });
      /* la corolle du lis : des pétales qui s'ouvrent au-dessus */
      const lis = lisseCourbe([[-1.05 * w, -0.6 * H], [-1.5 * w, -0.82 * H], [-1.62 * w, -0.97 * H], [-1.2 * w, -0.86 * H], [-0.7 * w, -0.98 * H], [-0.35 * w, -0.84 * H], [0, -1.0 * H], [0.35 * w, -0.84 * H], [0.7 * w, -0.98 * H], [1.2 * w, -0.86 * H], [1.62 * w, -0.97 * H], [1.5 * w, -0.82 * H], [1.05 * w, -0.6 * H]], false, 4).map(([u, v]) => [X + u, Y + v]);
      plein(gx, lis, { ep: 1.5 });
      for (const u of [-0.9, -0.3, 0.3, 0.9]) ligne(gx, [[X + u * w, Y - 0.62 * H], [X + u * w * 1.25, Y - 0.86 * H]], { ep: 1, alpha: 0.45 });
    }
    /* la Mer de bronze, « du côté droit de la maison, au sud-est » (1 Rois 7:39) : une grande cuve au bord en fleur de lis, portée par des bœufs */
    { const cx = -27, cz = -8, R = 5, haut = [], bas = [];
      for (let i = 0; i <= 28; i++) { const q = i / 28 * Math.PI * 2; haut.push(V(cx + Math.cos(q) * R, 7, cz + Math.sin(q) * R)); }
      for (let i = 0; i <= 14; i++) { const q = Math.PI + i / 14 * Math.PI; bas.push(V(cx + Math.cos(q) * R * 0.82, 3.2, cz + Math.sin(q) * R * 0.82)); }
      /* les bœufs, la tête vers l'extérieur : on en voit trois devant */
      for (const q of [Math.PI * 1.15, Math.PI * 1.5, Math.PI * 1.85]) { const ox = cx + Math.cos(q) * R * 0.75, oz = cz + Math.sin(q) * R * 0.75; face([[ox - 1, 0, oz], [ox - 1, 3.2, oz], [ox + 1, 3.2, oz], [ox + 1, 0, oz]], { ep: 1.2 }); }
      plein(gx, [V(cx - R, 7, cz), ...bas, V(cx + R, 7, cz)], { ep: 1.4 });
      plein(gx, haut, { ep: 1.4 }); }
    /* l'autel de bronze : vingt coudées de côté, dix de haut ; ses quatre cornes ; la rampe qui y monte */
    face([[-24, 0, -44], [-10, 10, -44], [-10, 10, -36], [-24, 0, -36]], { ep: 1.4 });
    face([[-24, 0, -44], [-10, 0, -44], [-10, 10, -44]], { ep: 1.2 });
    boite(-10, 10, 0, 10, -50, -30);
    for (const [x, z] of [[-10, -50], [10, -50], [-10, -30], [10, -30]]) { const a = V(x - 0.9 * Math.sign(x), 10, z), b = V(x + 0.6 * Math.sign(x), 10, z), cc = V(x, 12, z); plein(gx, [a, cc, b], { ep: 1.4 }); }
  }
  /* un petit cercle, en points */
  function cercleP(x, y, r) { const p = []; for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } return p; }
  scene({ id: 'm2-temple', t0: 441.6, t1: 449.4, fonduEntree: 0.6, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, ma = Q('devient la maison', 444), sa = Q('Salomon devient', 443);
    couche(c, 'm2-temple', gx => {
      /* au loin, derrière la maison, le mont des Oliviers ; devant, le rebord de l'esplanade */
      ligne(gx, crete(-20, 1940, u => 395 - Math.sin(u * 2.4 + 0.3) * 40 - Math.sin(u * 9) * 8, 80, 3, 121), { ep: 1.2, alpha: 0.4 });
      const V = vue(VUE_TEMPLE), a = V(-70, 0, -90), b = V(70, 0, -90), c2 = V(70, 0, 130), d = V(-70, 0, 130);
      temple(gx);
      ligne(gx, [V(-90, 0, -80), V(90, 0, -80)], { ep: 1.2, alpha: 0.4 });
    }, { lueur: 4 });
    /* la nuée remplit la maison (1 Rois 8:10) : une lumière blanche qui sort du porche et enveloppe la maison */
    const nu = lisse(entre(t, ma, ma + 1.6)), V = vue(VUE_TEMPLE);
    if (nu > 0) { const p = V(0, 10, 0), q = V(0, 24, 45); lueur(c, p[0], p[1], 260, '255,255,255', 0.35 * nu); lueur(c, q[0], q[1], 520, '255,255,255', 0.16 * nu); }
    /* la fumée légère de l'offrande, qui monte de l'autel */
    { const o = V(0, 10.5, -40); c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; const G0 = c.globalAlpha;
      for (let k = 0; k < 3; k++) { const ph = (t * 0.25 + k / 3) % 1; c.globalAlpha = G0 * 0.35 * Math.sin(ph * Math.PI); c.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, xx = o[0] + (k - 1) * 18 + Math.sin(u * 5 + t * 1.2 + k) * 14 * u + u * 30, yy = o[1] - u * 170 - ph * 30; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
      c.restore(); }
    /* le peuple, dans le parvis, se tient devant la maison de Dieu */
    for (let i = 0; i < 11; i++) {
      const X = -50 + (i % 6) * 4.2 + (i > 5 ? 2 : 0), Z = -24 + (i > 5 ? -8 : 0), a = V(X, 0, Z), b = V(X, 3.9, Z);
      C.personne(c, a[0], a[1], a[1] - b[1], pose('debout', 'orant', lisse(entre(t, ma + 0.4 + i * 0.05, ma + 1.3 + i * 0.05))), { ...(i % 3 === 1 ? FEMME : HOMME), lueur: 0 });
    }
    etiquette(c, 'LE TEMPLE DE JÉRUSALEM', 960, 120, lisse(entre(t, 442.0, 442.7)));
    etiquette(c, 'BÂTI PAR SALOMON', 960, 166, lisse(entre(t, sa - 0.2, sa + 0.5)), { couleur: 'rgba(255,255,255,0.55)' });
  } });

  /* 11. LES PROPHÈTES ; ÉLIE À L'HOREB (449,3 → 466,9) */
  scene({ id: 'm2-prophetes', t0: 449.3, t1: 453.3, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, sol = 790;
    couche(c, 'm2-sol-proph', gx => { ligne(gx, crete(-20, 1940, u => sol + 3, 50, 3, 131), { ep: 1.6, alpha: 0.7 }); ligne(gx, crete(-20, 1940, u => 590 - Math.sin(u * 5) * 20, 80, 4, 132), { ep: 1.2, alpha: 0.35 }); }, { lueur: 4 });
    /* au milieu de sa mission : il parle au peuple, et sa prière monte vers Dieu */
    for (let i = 0; i < 6; i++) C.personne(c, 1120 + i * 85 + (i % 2) * 20, sol + 4 - (i % 2) * 14, 290 - (i % 2) * 20, i === 2 ? P.poitrine : P.debout, { ...(i % 3 === 1 ? FEMME : HOMME), sens: -1, alpha: 0.65, lueur: 0 });
    const r = C.personne(c, 760, sol + 4, 330, POSES.parle, { ...HOMME });
    C.source(c, 420, 190, 30, t, { force: lisse(entre(t, 449.4, 450.3)) });
    if (r) rayon(c, [420, 190], r.tete, sortie(entre(t, 450.6, 451.6)), t);
    etiquette(c, 'LES PROPHÈTES', 960, 120, lisse(entre(t, 449.6, 450.2)));
  } });
  const cit1912 = { texte: '« le murmure d’une brise légère »', ref: '1 Rois 19:12', debut: 'le murmure', apres: 461, x: 1140, y: 150, taille: 48, largeur: 1100 };
  scene({ id: 'm2-elie', t0: 452.9, t1: 466.0, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, sol = 790;
    const tv = Q('vent violent', 457), tt = Q('tremblement de terre', 458), tf = Q('le feu mais', 460), tb = Q('le murmure', 461);
    /* le tremblement de terre : toute l'image tremble, puis s'apaise */
    const sec = fenetre(t, tt, tt + 0.9, 0.1, 0.4);
    c.save(); if (sec > 0) c.translate(Math.sin(t * 61) * 7 * sec, Math.cos(t * 47) * 5 * sec);
    couche(c, 'm2-horeb1', gx => {
      horeb(gx, -60, 790, 2040, 670, { graine: 77, pied: 0.22 });
      ligne(gx, crete(-20, 1940, u => sol + 3, 50, 3, 81), { ep: 1.6, alpha: 0.7 });
      const r = g(82); for (let i = 0; i < 30; i++) { const x = r() * 1920, y = sol + 14 + r() * 70; ligne(gx, [[x, y], [x + 10 + r() * 18, y]], { ep: 1, alpha: 0.25 }); }
    }, { lueur: 4 });
    /* la grotte : une grande bouche sombre au pied de la paroi (1 Rois 19:9) */
    couche(c, 'm2-grotte', gx => {
      /* la bouche de la grotte : une ouverture irrégulière dans la roche, sous un surplomb fendu */
      const r = g(141), bord = [[430, 792], [436, 740], [438, 690], [452, 640], [470, 606], [506, 590], [534, 572], [560, 578], [596, 600], [626, 618], [650, 652], [672, 690], [696, 726], [722, 760], [744, 792]].map(([x, y], i) => [x + (i % 2 ? 1 : -1) * r() * 9, y + (r() - 0.5) * 10]);
      plein(gx, lisseCourbe(bord, true, 4), { ep: 1.8 });
      for (let i = 0; i < 12; i++) { const x = 360 + r() * 460, y = 470 + r() * 300; if (x > 410 && x < 735 && y > 550) continue; ligne(gx, [[x, y], [x + (r() - 0.5) * 30, y + 18 + r() * 30], [x + (r() - 0.5) * 40, y + 40 + r() * 30]], { ep: 1, alpha: 0.35 }); }
      for (const [x, w] of [[330, 60], [800, 46], [860, 30]]) plein(gx, bezier([[x - w, 792], [x - w, 770], [x - w * 0.4, 752], [x, 754], [x + w * 0.5, 756], [x + w, 772], [x + w, 792]], 6), { ep: 1.4 });
    }, { lueur: 4 });
    /* la fente du sol qui s'ouvre */
    const fe = entre(t, tt, tt + 0.6);
    if (fe > 0) trace(c, [[1180, 796], [1230, 804], [1215, 809], [1300, 812], [1350, 808], [1420, 813], [1500, 809]], fe, { epaisseur: 2, couleur: ATT, lueur: 0, alpha: 1 - lisse(entre(t, tb, tb + 1.5)) });
    /* le vent violent : des traînées qui balaient tout, et des rochers qui tombent */
    const ve = fenetre(t, tv - 0.3, tv + 1.0, 0.2, 0.4);
    if (ve > 0) {
      const r = g(151); c.save(); c.strokeStyle = ATT; c.lineWidth = 2; c.lineCap = 'round'; const G0 = c.globalAlpha;
      for (let i = 0; i < 26; i++) { const y = 120 + r() * 640, v = 2600 + r() * 1200, x = ((t - tv + 2) * v + r() * 3000) % 3200 - 600, L = 160 + r() * 260; c.globalAlpha = G0 * (ve * (0.4 + r() * 0.6)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 8, x + L, y + 4); c.stroke(); }
      c.restore();
      for (let i = 0; i < 5; i++) { const u = clamp((t - tv - i * 0.08) / 0.9); if (u <= 0 || u >= 1) continue; const x = 1150 + i * 70 + u * 60, y = 380 + i * 30 + u * u * (400 - i * 30); plein(c, [[x - 14, y], [x - 4, y - 12], [x + 12, y - 8], [x + 14, y + 6], [x, y + 12]], { ep: 1.4, couleur: ATT, alpha: 1 - u * 0.3 }); }
    }
    /* le feu, en blanc atténué : le Seigneur n'y est pas */
    const fu = fenetre(t, tf - 0.2, tf + 0.7, 0.2, 0.6);
    if (fu > 0) {
      const r = g(161); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.35)'; const G0 = c.globalAlpha;
      for (let i = 0; i < 26; i++) { const bx = 1080 + r() * 560, by = sol + 2, ph = r() * 10, k = (t * (1.8 + r()) + ph) % 1, hh = (60 + r() * 120) * (0.6 + 0.4 * Math.sin(k * Math.PI)), on = Math.sin(t * 6 + ph) * hh * 0.15;
        c.globalAlpha = G0 * (fu * (0.5 + 0.5 * Math.sin(k * Math.PI))); const fl = bezier([[bx - hh * 0.18, by], [bx - hh * 0.24, by - hh * 0.4], [bx + on * 0.6, by - hh * 0.7], [bx + on, by - hh], [bx + on * 0.4, by - hh * 0.6], [bx + hh * 0.22, by - hh * 0.35], [bx + hh * 0.16, by]], 8);
        c.beginPath(); fl.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); }
      c.restore();
    }
    c.restore();
    /* la brise légère : quelques traits très fins, crème, qui passent lentement */
    const br = lisse(entre(t, tb - 0.1, tb + 1.2));
    if (br > 0) {
      c.save(); c.strokeStyle = CREME; c.lineWidth = 2.2; c.lineCap = 'round'; c.shadowColor = CREME; c.shadowBlur = 6; const G0 = c.globalAlpha;
      for (let i = 0; i < 5; i++) { const y = 470 + i * 52, ph = (t * 0.09 + i * 0.23) % 1, x = 1500 - ph * 1100; c.globalAlpha = G0 * (br * 0.95 * Math.sin(ph * Math.PI)); c.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, xx = x + u * 320, yy = y + Math.sin(u * 5 + t * 0.8 + i) * 7; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
      c.restore();
    }
    /* Élie au seuil de la grotte ; à la brise, il se voile le visage (1 Rois 19:13) */
    C.personne(c, 760, sol + 4, 320, pose('debout', 'voile', lisse(entre(t, tb + 0.2, tb + 1.2))), { ...HOMME });
    etiquette(c, 'ÉLIE · L’HOREB', 760, sol + 52, lisse(entre(t, 453.5, 454.1)) * (1 - lisse(entre(t, tv - 0.6, tv))));
    /* le vent, le tremblement de terre, le feu : nommés l'un après l'autre, en blanc atténué, ils restent en ligne */
    const mots3 = [['le vent', tv, 520], ['le tremblement de terre', tt, 960], ['le feu', tf + 0.18, 1400]];
    for (const [m, ti, x] of mots3) mot(c, m, x, 850, lisse(entre(t, ti - 0.1, ti + 0.3)) * (1 - lisse(entre(t, 465.6, 466.4))), { couleur: ATT, taille: 40, lueur: 0 });
    if (t > tb - 0.4) F.citation(c, t, cit1912);
  } });

  /* 12. LES PSAUMES (465,3 → 484,0) : le rouleau revient ; les figures y
     entrent et deviennent cent cinquante prières ; la Parole devient prière ;
     Jésus les a priés, l'Église les prie chaque jour. Puis le noir. */
  const TONS = [
    { mot: 'la louange', cle: 'la louange', pose: 'orant' },
    { mot: 'l’appel au secours', cle: 'l’appel au secours', pose: 'genouxOrant' },
    { mot: 'la plainte', cle: 'la plainte', pose: { t: 0.35, tete: 0.75, bp: [0.35, 1.55, 1.75], ba: [0.25, 1.5, 1.7], jp: [1.45, -1.4, 0], ja: [1.4, -1.38, 0], siege: 1 } },
    { mot: 'le merci', cle: 'le merci', pose: 'jointes' },
  ];
  scene({ id: 'm2-psaumes', t0: 465.7, t1: 483.75, fonduEntree: 0.6, fonduFin: 0.3, dessine(c, s) {
    const t = s.t, ps = Q('les Psaumes Cent', 468), cent = Q('Cent cinquante', 469), pa = Q('la Parole de Dieu', 476), dv = Q('devient prière de', 477), je = Q('Jésus les a priés', 479), eg = Q('l’Église les prie', 480);
    const monte = doux(entre(t, cent + 1.4, cent + 2.0));
    const ry = mix(470, 250, monte), rl = mix(1100, 700, monte);
    /* la lumière, d'où vient la Parole */
    const sp = [1640, 170];
    C.source(c, sp[0], sp[1], 28, t, { force: 0.9 * lisse(entre(t, 465.4, 466.4)) });
    const lu = lisse(entre(t, pa, pa + 0.8));
    const cadre = rouleau(c, 960, ry, rl, sortie(entre(t, 465.5, 467.2)), { colonnes: 10, lignes: 15, ecrit: entre(t, cent, cent + 1.2), lumiere: lu * (1 - lisse(entre(t, je, je + 1))) });
    /* les figures de la frise entrent dans le rouleau */
    const en = entre(t, 467.0, 469.0);
    if (en < 1) FRISE.forEach((f, i) => {
      const u = clamp(en * 1.4 - i * 0.06), x0 = 960 - 600 + i * 200, y0 = 250;
      const x = mix(x0, 960 + (i - 3) * 40, doux(u)), y = mix(y0, ry + 40, doux(u)), h = mix(150, 30, doux(u));
      const pz = typeof f.pose === 'string' ? (POSES[f.pose] || P[f.pose]) : f.pose;
      C.personne(c, x, y, h, pz, { ...f.o, lueur: 0, alpha: lisse(entre(t, 466.2 + i * 0.06, 466.8 + i * 0.06)) * (1 - lisse(u * 1.2 - 0.2)), lueur: 2 });
    });
    mot(c, 'Les Psaumes', 960, mix(140, 86, monte), lisse(entre(t, ps - 0.1, ps + 0.4)) * (1 - lisse(entre(t, je, je + 0.8)) * 0), { couleur: CREME, taille: mix(66, 54, monte), prog: sortie(entre(t, ps - 0.1, ps + 0.6)) });
    etiquette(c, '150 PRIÈRES', 960, ry + 236, lisse(entre(t, cent, cent + 0.5)) * (1 - lisse(entre(t, cent + 1.2, cent + 1.6))), { couleur: CREME });
    /* les quatre tons des psaumes, chacun avec sa figure ; le mot dit est en crème */
    const quitte = lisse(entre(t, je - 0.1, je + 0.6));
    TONS.forEach((o, i) => {
      const ti = Q(o.cle, 471), a = lisse(entre(t, ti - 0.15, ti + 0.35)) * (1 - quitte);
      if (a <= 0) return;
      const x = 420 + i * 360, pz = typeof o.pose === 'string' ? P[o.pose] : o.pose;
      const nxt = i < 3 ? Q(TONS[i + 1].cle, 471) : dv;
      const actif = t < nxt + (i === 3 ? 0 : 0) ? 1 : 0;
      o._r = C.personne(c, x, 720, 210, pz, { ...(i % 2 ? FEMME : HOMME), alpha: a });
      mot(c, o.mot, x, 800, a, { taille: 38, couleur: actif ? CREME : COUL.blanc, lueur: actif ? 10 : 0 });
    });
    /* la Parole de Dieu descend dans le rouleau ; elle devient la prière de l'homme */
    if (cadre && lu > 0) {
      trace(c, [sp, [cadre.d, ry - 20]], sortie(entre(t, pa, pa + 0.6)), { epaisseur: 2.4, couleur: CREME, lueur: 10, alpha: 0.9 * (1 - quitte) });
      const de = entre(t, dv, dv + 0.8);
      if (de > 0) TONS.forEach(o => { if (o._r) trace(c, [[960, cadre.b], [o._r.tete[0], o._r.tete[1] - 30]], sortie(de), { epaisseur: 1.8, couleur: CREME, lueur: 8, alpha: 0.75 * (1 - quitte) }); });
    }
    /* Jésus les a priés ; l'Église les prie encore chaque jour */
    const ja = lisse(entre(t, je - 0.1, je + 0.6));
    if (ja > 0) C.personne(c, 560, 760, 300, P.genouxOrant, { habit: 'robe', tetiere: 'longs', barbe: true, jesus: true, alpha: ja });
    for (let i = 0; i < 5; i++) {
      const a = lisse(entre(t, eg - 0.25 + i * 0.07, eg + 0.25 + i * 0.07));
      if (a <= 0) continue;
      const pr = C.personne(c, 1120 + i * 120, 760 + (i % 2) * 8, 270 - (i % 2) * 14, POSES.livre, { habit: 'moderne', tetiere: i % 2 ? 'longs' : 'cheveux', sens: -1, alpha: a, lueur: 0 });
      /* le livre de prière, ouvert dans les mains */
      if (pr) { c.save(); c.globalAlpha *= a; C.bible(c, pr.main[0] - 6, pr.main[1] + 2, 46, 1, {}); c.restore(); }
    }
  } });
})();
