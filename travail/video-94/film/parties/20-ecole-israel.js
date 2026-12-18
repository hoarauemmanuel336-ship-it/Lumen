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
         du parchemin { g, d, h, b }.
     ECOLE.lutte.jacob, ECOLE.lutte.homme  les deux poses de la lutte du
         Yabboq (pour C.personne ; Jacob vers +x, l'homme avec sens = -1,
         face à face, les pieds à 0,42 h l'un de l'autre).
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
    lutteJacob: { t: 0.42, tete: 0.25, bp: [1.25, 2.05, 2.2], ba: [1.05, 1.85, 2.0], jp: [0.42, -0.5, 0.15], ja: [-0.38, 0.08, 0.35] },
    lutteHomme: { t: 0.38, tete: 0.3, bp: [1.0, 1.75, 1.9], ba: [1.2, 2.0, 2.1], jp: [0.4, -0.45, 0.1], ja: [-0.4, 0.1, 0.35] },
    /* Jacob blessé : la jambe proche fléchit, il tient encore */
    lutteBlesse: { t: 0.5, tete: 0.3, bp: [1.3, 2.1, 2.25], ba: [1.1, 1.9, 2.05], jp: [0.65, -1.0, 0.4], ja: [-0.35, 0.05, 0.35] },
    /* la tête levée, on écoute : Abram devant sa tente, le bâton en main */
    ecoute: { t: -0.02, tete: -0.22, bp: [0.2, 1.15, 1.3], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* on plaide : les deux mains ouvertes, tendues vers la lumière */
    plaide: { t: 0.0, tete: -0.15, bp: [0.9, 1.75, 1.9], ba: [0.8, 1.65, 1.8], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* « poussière et cendre » : le buste et la tête inclinés, les mains encore ouvertes */
    humble: { t: 0.22, tete: 0.55, bp: [0.55, 1.35, 1.5], ba: [0.45, 1.25, 1.4], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* Moïse entre Dieu et son peuple : une main levée vers la lumière, l'autre vers le peuple, derrière lui */
    entre: { t: -0.03, tete: -0.3, bp: [2.3, 2.6, 2.7], ba: [-0.55, -0.4, -0.35], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* David danse : la lyre tenue contre lui, l'autre bras levé, un genou haut */
    danseA: { t: -0.06, tete: -0.3, bp: [0.85, 2.35, 2.5], ba: [2.5, 2.85, 2.95], jp: [0.75, -1.1, 0.5], ja: [-0.06, 0, 0] },
    danseB: { t: -0.02, tete: -0.2, bp: [0.85, 2.35, 2.5], ba: [2.2, 2.7, 2.8], jp: [0.05, 0, 0], ja: [0.6, -1.0, 0.5] },
    /* se voiler le visage : la main monte devant la face (Moïse au buisson, Élie à la grotte) */
    voile: { t: 0.1, tete: 0.45, bp: [0.3, 2.85, 3.35], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
    /* le prophète parle : la main proche levée vers ceux qui l'écoutent */
    parle: { t: 0.0, tete: -0.05, bp: [1.2, 1.95, 2.1], ba: [-0.05, -0.02, -0.02], jp: [0.03, 0, 0], ja: [-0.03, -0.02, 0] },
  };
  const P = C.POSES;
  const pose = (a, b, u) => C.pose(typeof a === 'string' ? (POSES[a] || P[a]) : a, typeof b === 'string' ? (POSES[b] || P[b]) : b, u);
  const HOMME = { habit: 'robe', tetiere: 'voile', barbe: true };
  const FEMME = { habit: 'robe', tetiere: 'voile' };

  /* ── outils ── */
  /* une petite étiquette (JetBrains Mono), avec un halo noir qui la garde lisible */
  function etiquette(c, s, x, y, a = 1, o = {}) {
    if (a <= 0) return;
    const op = { police: 'mono', taille: o.taille || 24, espace: o.espace == null ? 4 : o.espace, couleur: o.couleur || 'rgba(255,255,255,0.72)', alpha: a, align: o.align };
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
      e = COUCHES[cle] = { t, k };
    }
    c.save(); if (o.lueur) { c.shadowColor = o.couleurLueur || '#fff'; c.shadowBlur = o.lueur; }
    if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.drawImage(e.t, 0, 0, F.W, F.ZONE); c.restore();
  }
  /* un trait sans lueur (pour les couches) */
  const ligne = (c, pts, o = {}) => trace(c, pts, 1, { epaisseur: o.ep || 2, couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 1 : o.alpha, lueur: 0, ferme: o.ferme, remplir: o.remplir });
  /* une forme pleine : noire dedans, filet blanc */
  function plein(c, pts, o = {}) {
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = o.fond || '#000'; c.fill();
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
    c.save(); c.fillStyle = '#fff';
    for (const [x, y, r, ph, f] of ETOILES) { if (y > yMax) continue; c.globalAlpha = a * f * (0.65 + 0.35 * Math.sin(t * 1.3 + ph)); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
    c.restore();
  }
  /* un objet en 3D simple : projection en perspective (X à droite, Y en haut, Z vers le fond) */
  function vue(cam) {
    const cy = Math.cos(cam.lacet), sy = Math.sin(cam.lacet), cp = Math.cos(cam.tangage), sp = Math.sin(cam.tangage);
    return (X, Y, Z) => {
      const dx = X - cam.x, dy = Y - cam.y, dz = Z - cam.z;
      const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
      const y1 = dy * cp + z1 * sp, z2 = z1 * cp - dy * sp;
      return [cam.cx + cam.f * x1 / z2, cam.cy - cam.f * y1 / z2];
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
        c.strokeStyle = lu > 0.5 ? CREME : COUL.blanc; c.lineWidth = Math.max(1, h / 150); c.lineCap = 'round';
        for (let k = 0; k < nc; k++) for (let i = 0; i < nl; i++) {
          const vis = clamp(ecr * (nc * nl) - (k * nl + i)); if (vis <= 0) continue;
          const yy = y - h / 2 + h * (0.12 + 0.76 * i / (nl - 1)), x0 = gx + k * lc + lc * 0.14, w = lc * (0.72 - r() * (i === nl - 1 ? 0.4 : 0.12));
          c.globalAlpha = a0 * 0.4 * vis; c.beginPath(); c.moveTo(x0 + lc * 0.72 - w, yy); c.lineTo(x0 + lc * 0.72, yy); c.stroke();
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
    const a = o.alpha == null ? 1 : o.alpha, ep = Math.max(1.2, s / 40);
    const broute = o.broute ? 0.5 + 0.5 * Math.sin(t * 0.7 + (o.ph || 0)) : 0;
    /* les pattes */
    for (const [px, d] of [[-0.42, 0.04], [-0.3, -0.04], [0.32, 0.03], [0.44, -0.03]]) ligne(c, [E([px, 0.62]), E([px + d, 0.02])], { ep: ep * 1.2, alpha: a * (d < 0 ? 0.7 : 1) });
    /* la toison : un ovale bosselé */
    const corps = []; for (let i = 0; i <= 26; i++) { const q = i / 26 * Math.PI * 2; const b = 1 + 0.06 * Math.sin(q * 9); corps.push(E([Math.cos(q) * 0.58 * b, 0.86 + Math.sin(q) * 0.3 * b])); }
    plein(c, corps, { ep, alpha: a });
    /* la tête, plus bas quand il broute */
    const hy = mix(0.98, 0.55, broute), hx = mix(0.68, 0.7, broute);
    const tete = []; for (let i = 0; i <= 14; i++) { const q = i / 14 * Math.PI * 2; tete.push(E([hx + Math.cos(q) * 0.15 + (Math.cos(q) > 0 ? 0.06 * Math.cos(q) : 0), hy + Math.sin(q) * 0.1])); }
    plein(c, tete, { ep, alpha: a });
    ligne(c, [E([hx - 0.06, hy + 0.06]), E([hx - 0.2, hy + 0.1])], { ep, alpha: a * 0.8 });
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

  /* le veau d'or sur son socle (Exode 32:4), de profil vers +x ; pied du socle en (x, y), hauteur du veau s */
  function veau(c, x, y, s, o = {}) {
    const a = o.alpha == null ? 1 : o.alpha, coul = o.couleur || COUL.blanc, sens = o.sens || 1;
    const E = ([u, v]) => [x + sens * u * s, y - v * s];
    /* le socle : un bloc de pierre */
    plein(c, [E([-0.75, 0]), E([-0.75, 0.42]), E([0.75, 0.42]), E([0.75, 0])], { ep: 1.6, alpha: a, couleur: coul });
    ligne(c, [E([-0.75, 0.36]), E([0.75, 0.36])], { ep: 1, alpha: a * 0.5, couleur: coul });
    const b = 0.42;
    /* les pattes */
    for (const [px, d, al] of [[-0.42, -0.03, 0.7], [-0.3, 0.04, 1], [0.3, -0.03, 0.7], [0.42, 0.04, 1]]) plein(c, [E([px - 0.05, b + 0.62]), E([px + 0.05, b + 0.62]), E([px + d + 0.035, b]), E([px + d - 0.035, b])], { ep: 1.4, alpha: a * al, couleur: coul });
    /* le corps, la tête levée, les petites cornes, la queue */
    const corps = bezier([[-0.55, b + 0.62], [-0.62, b + 0.9], [-0.45, b + 1.08], [-0.1, b + 1.05], [0.2, b + 1.05], [0.42, b + 1.12], [0.55, b + 1.2], [0.6, b + 1.45], [0.78, b + 1.52], [0.88, b + 1.42], [0.95, b + 1.36], [0.95, b + 1.25], [0.86, b + 1.18], [0.75, b + 1.1], [0.6, b + 0.95], [0.5, b + 0.68], [0.2, b + 0.56], [-0.3, b + 0.58], [-0.55, b + 0.62]], 8).map(E);
    plein(c, corps, { ep: 1.8, alpha: a, couleur: coul });
    ligne(c, [E([0.66, b + 1.5]), E([0.62, b + 1.64]), E([0.7, b + 1.7])], { ep: 1.6, alpha: a, couleur: coul });
    ligne(c, [E([0.62, b + 1.44]), E([0.52, b + 1.5])], { ep: 1.4, alpha: a, couleur: coul });
    ligne(c, bezier([[-0.58, b + 0.92], [-0.7, b + 0.85], [-0.72, b + 0.6], [-0.68, b + 0.45]], 8).map(E), { ep: 1.4, alpha: a, couleur: coul });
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

  /* une couronne de roi : un simple bandeau à petites pointes, posé sur la tête */
  function couronne(c, tete, h, sens = 1, a = 1) {
    const s = h * 0.07, x = tete[0] - sens * s * 0.1, y = tete[1] - s * 0.55;
    const pts = [[x - s * 0.55, y + s * 0.18], [x - s * 0.55, y - s * 0.18], [x - s * 0.35, y - s * 0.02], [x - s * 0.15, y - s * 0.32], [x + s * 0.05, y - s * 0.04], [x + s * 0.25, y - s * 0.32], [x + s * 0.42, y - s * 0.02], [x + s * 0.55, y - s * 0.22], [x + s * 0.55, y + s * 0.18]];
    plein(c, pts, { ep: 1.4, alpha: a, couleur: CREME });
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
      const r = C.personne(c, fx - h * 0.05, y + h * 0.5, h, pz, { ...f.o, alpha: vis, lueur: 3 });
      if (f.lyre && r) lyre(c, r.main[0] - h * 0.02, r.main[1] + h * 0.06, h * 0.2, -0.25, { alpha: vis });
      if (o.noms) etiquette(c, f.nom, fx, y + h * 0.5 + 34, vis * o.noms, { taille: 20, espace: 3 });
    });
  }
  F.scene({ id: 'm2-rouleau', t0: 301.3, t1: 309.7, fonduEntree: 0.8, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, ouvre = sortie(entre(t, 301.4, 306.2));
    /* la caméra s'avance vers Abraham, le premier de la frise, à « Tout commence par une écoute » */
    const u = doux(entre(t, 308.9, 310.3)), fx = 960 - 1500 / 2 + 1500 / 14;
    c.save(); F.camera(c, mix(960, fx + 60, u), mix(440, 470, u), mix(1, 1.9, u));
    C.source(c, 960, 110, 26, t, { force: 0.85 * lisse(entre(t, 301.3, 302.6)), rayons: lisse(entre(t, 301.6, 303.5)) });
    const cadre = rouleau(c, 960, 470, 1500, ouvre, { hauteur: 480, ecrit: entre(t, 302.6, 306.4) * (1 - 0.7 * lisse(entre(t, 306.4, 307.4))), alpha: 1 });
    /* la lumière descend sur le parchemin, et les figures s'y lèvent quand la voix dit « hommes et femmes » */
    if (cadre) lueur(c, 960, 360, 700, '255,255,255', 0.07 * ouvre);
    frise(c, t, 960, 450, 1500, entre(t, Q('montrant des hommes', T0) - 0.6, FD('qui prient', T0) + 0.2), { h: 300, noms: lisse(entre(t, 307.9, 308.8)) * (1 - lisse(entre(t, 309.2, 309.8))) });
    c.restore();
  } });

  /* 2. ABRAM, À HARÂN (309,8 → 328,0) : il écoute ; la lumière l'appelle ;
     il part avec Saraï, Lot et le troupeau. */
  const cit121 = { texte: '« Quitte ton pays, ta parenté et la maison de ton père, pour le pays que je te montrerai. »', ref: 'Genèse 12:1', apres: 315, x: 960, y: 125, taille: 40, largeur: 1250 };
  const cit124 = { texte: '« Abram partit, comme le Seigneur le lui avait dit. »', ref: 'Genèse 12:4', apres: 323, x: 960, y: 300, taille: 40, largeur: 1250 };
  F.scene({ id: 'm2-abram', t0: 309.6, t1: 327.9, fonduEntree: 0.9, fonduFin: 0.6, dessine(c, s) {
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
    C.personne(c, 520 + Math.max(0, m - 0.5) * 60, sol + 4, 300, marche ? 'marche' : 'debout', { ...FEMME, marche: marche ? (m * 1.7 + 0.6) % 2 : undefined, alpha: 0.85 });
    C.personne(c, 430 + Math.max(0, m - 0.9) * 60, sol + 2, 318, marche && m > 0.9 ? 'marche' : 'debout', { ...HOMME, marche: m > 0.9 ? (m * 1.7 + 1.2) % 2 : undefined, alpha: 0.7 });
    /* Abram : il écoute, la tête levée ; puis il part, le bâton à la main */
    const ax = 900 + dx;
    const pz = marche ? pose('berger', 'marche', 0.6) : 'ecoute';
    const r = C.personne(c, ax, sol + 4, 330, typeof pz === 'string' ? POSES[pz] : pz, { ...HOMME, baton: true, marche: marche ? (m * 1.7) % 2 : undefined });
    c.restore();
    /* la lumière, en haut à droite : son rayon atteint Abram à « Le Seigneur dit à Abram » */
    const appel = Q('Seigneur dit à Abram', 310);
    if (r) C.source(c, 1600, 250, 30, t, { cibles: [[r.tete[0] - cam + 0, r.tete[1], sortie(entre(t, appel, appel + 1.2))]], impulsions: 0.6 * lisse(entre(t, appel + 1.2, appel + 2)), force: lisse(entre(t, 309.9, 311.2)) });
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
  const ROUTE = bezier([[1145.5, 244.1], [1110, 300], [1050, 380], [1004.2, 466.8], [985, 505], [955, 525], [946.9, 551.6], [942, 570], [940, 585], [937.8, 597]], 24);
  F.scene({ id: 'm2-carte-abram', t0: 327.2, t1: 336.0, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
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
      etiquette(c, 'Sodome', SODOME[0] + 9, SODOME[1] + 4, zs, { taille: 24 / cam[2], espace: 0, couleur: '#fff', align: 'left' });
    }
    c.restore();
    etiquette(c, 'CANAAN', 640, 700, lisse(entre(t, 329.3, 330)) * (1 - lisse(entre(t, ose + 1, ose + 1.6))), { couleur: 'rgba(255,255,255,0.5)', espace: 8 });
  } });

  /* 4. ABRAHAM PLAIDE POUR SODOME (335,4 → 357,9) */
  const cit1827 = { texte: '« J’ai osé parler à mon Seigneur, moi qui ne suis que poussière et cendre. »', ref: 'Genèse 18:27', apres: 346, x: 760, y: 120, taille: 40, largeur: 1100 };
  const JUSTES = (function () { const r = g(318), p = []; for (let i = 0; i < 50; i++) p.push([1330 + (i % 10) * 15 + (r() - 0.5) * 6, 410 + Math.floor(i / 10) * 15 + (r() - 0.5) * 6, r()]); return p; })();
  F.scene({ id: 'm2-sodome', t0: 335.3, t1: 357.7, fonduEntree: 0.7, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, sol = 700;
    couche(c, 'm2-sodome', gx => {
      /* la hauteur où se tient Abraham, et la descente vers la plaine */
      const colline = bezier([[-20, 650], [200, 640], [420, 700], [560, 712], [700, 724], [820, 760], [960, 880]], 16);
      ligne(gx, colline, { ep: 1.8 });
      ligne(gx, crete(-20, 900, u => 735 + u * 90, 30, 6, 31), { ep: 1, alpha: 0.3 });
      /* la plaine, la mer Morte et les monts de Moab au loin */
      ligne(gx, crete(780, 1940, u => 520 + Math.sin(u * 9) * 3, 50, 2, 32), { ep: 1.2, alpha: 0.45 });
      const mer = bezier([[1520, 506], [1580, 496], [1800, 494], [1960, 500], [1850, 511], [1600, 514], [1520, 506]], 18);
      ligne(gx, mer, { ep: 1.2, alpha: 0.55 });
      for (let i = 0; i < 4; i++) ligne(gx, [[1600 + i * 80, 502 + (i % 2) * 4], [1640 + i * 80, 502 + (i % 2) * 4]], { ep: 1, alpha: 0.3 });
      etiquette(gx, 'MER MORTE', 1740, 545, 0.5, { taille: 18 });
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
      c.save(); c.globalCompositeOperation = 'lighter';
      JUSTES.forEach(([x, y, k], i) => { const on = i < n ? 1 : 0; c.globalAlpha = vj * (0.15 + 0.85 * on); c.fillStyle = on && idx === 5 ? CREME : '#fff'; c.beginPath(); c.arc(x, y, on ? 3.2 : 2, 0, 6.283); c.fill(); });
      c.restore();
      /* la suite des nombres, qui reste */
      N.forEach((v, i) => { if (t < T[i]) return; const a = lisse(entre(t, T[i], T[i] + 0.25)) * (1 - lisse(entre(t, 352.6, 353.6))); texte(c, String(v), 1180 + i * 92, 640, { police: 'mono', taille: 40, couleur: i === idx ? CREME : 'rgba(255,255,255,0.6)', alpha: a, lueur: i === idx ? 10 : 0 }); if (i) texte(c, '·', 1180 + i * 92 - 46, 640, { police: 'mono', taille: 40, couleur: 'rgba(255,255,255,0.4)', alpha: a }); });
      etiquette(c, 'JUSTES', 1405, 385, vj * 0.9, { taille: 20 });
    }
    /* la lumière, devant Abraham */
    const src = [1180, 230];
    /* Abraham : il se tient devant le Seigneur, plaide, puis s'incline */
    const pl = Q('plaide pour elle', 335), hum = Q('d’humilité', 345);
    const pz = t < pl ? P.debout : t < hum ? pose('debout', 'plaide', lisse(entre(t, pl, pl + 0.8))) : pose('plaide', 'humble', lisse(entre(t, hum - 0.2, hum + 1.2)));
    const r = C.personne(c, 470, 707, 300, pz, { ...HOMME });
    /* « la première grande prière pour les autres » : la lumière passe par Abraham et va vers la ville */
    const pa = Q('prière pour les autres', 352), lien = sortie(entre(t, pa - 0.6, pa + 0.8)), lien2 = sortie(entre(t, pa + 0.3, pa + 1.6));
    C.source(c, src[0], src[1], 30, t, { force: lisse(entre(t, 335.3, 336.4)), cibles: r ? [[r.main[0], r.main[1], lien]] : null, impulsions: lien >= 1 ? 0.5 : 0 });
    if (r && lien2 > 0) trace(c, [r.main, [mix(r.main[0], 1385, 0.5), 560], [1385, 470]], lien2, { epaisseur: 2.4, couleur: CREME, lueur: 10, alpha: 0.8 });
    etiquette(c, 'ABRAHAM', 470, 760, lisse(entre(t, 335.6, 336.3)) * (1 - lisse(entre(t, 346.5, 347.2))));
    if (t > Q('osé parler', 346) - 0.5) { cit1827.alpha = 1 - lisse(entre(t, 355.2, 356.0)); F.citation(c, t, cit1827); }
    const ic = Q('l’intercession', 354);
    mot(c, 'l’intercession', 1390, 790, lisse(entre(t, ic - 0.2, ic + 0.4)), { couleur: CREME, taille: 60, prog: sortie(entre(t, ic - 0.2, ic + 0.6)) });
  } });
})();
