/* ════════════════════════════════════════════════════════════════════
   MAIN 1 · Introduction et « Un seul Dieu » (0 → 233,99 s de la voix)
   ════════════════════════════════════════════════════════════════════
   I1  la nef, le Credo, ce qui en dépend           0    → 16
   I2  « vient de loin » : la ligne des siècles      16   → 25,4
   I3  « plus qu'un nombre » : les quatre « celui qui »  23 → 40
   I4  le chemin des six étapes (C.chemin)           38,6 → 69,6
   U1  Israël parmi les nations (carte)              73   → 91
   U2  la délivrance et le Sinaï, Exode 20:2-3       91   → 118
   U3  le Shema, Deutéronome 6:4-5                   118  → 149
   U4  l'exil, Isaïe 45:5, le Dieu des nations       149  → 174,6
   U5  le Créateur, Tertullien                       174,8 → 196
   U6  Jésus garde le Shema, Marc 12:29 ; Corinthe   194  → 214,6
   U7  1 Corinthiens 8:6, « un seul », le Credo      214  → 233,95
   Dieu n'y paraît qu'en mots : la source naît dans « Celui qui est ».
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const { clamp, mix, lisse, doux, sortie, fenetre, entre, texte, trace, bezier, cercle, lueur, COUL, CREME_RGB } = F;
  const Q = (p, a = 0) => F.quand(p, a), FD = (p, a = 0) => F.finDe(p, a);
  const ATT = 'rgba(255,255,255,0.42)';

  /* ── formes exposées pour les autres mains (la main 4 reprend la carte) ── */
  const M1 = window.M1 = {};
  /* Israël, de Dan à Beer-Sheva, de la côte au Jourdain (coordonnées de la carte) */
  M1.ISRAEL = [[946, 482], [972, 482], [983, 500], [982, 530], [986, 560], [990, 590], [986, 612], [962, 626], [930, 622], [914, 602], [915, 574], [919, 546], [926, 520], [936, 498]];
  M1.CAM_NATIONS = [1090, 490, 1.33];
  M1.CAM_LARGE = [860, 420, 0.95];
  M1.CAM_SINAI = [800, 660, 2.3];
  M1.REGIONS = { egypte: ['ÉGYPTE', 640, 760], mesopotamie: ['MÉSOPOTAMIE', 1290, 338], israel: ['ISRAËL', 858, 548], grece: ['GRÈCE', 255, 92] };
  /* la sortie d'Égypte, par le chemin que garde la tradition : Ramsès, Soukkoth,
     la mer, la côte ouest du Sinaï, le Djebel Moussa (indicatif) */
  M1.EXODE = bezier([[755, 644], [764, 652], [770, 658], [776, 662], [786, 676], [792, 688], [797, 698], [806, 716], [814, 732], [822, 744], [834, 760], [846, 774], [856, 780], [862, 784], [866, 787], [869, 789]], 8);
  /* l'exil : Jérusalem, Damas, Ribla, Thapsaque, puis l'Euphrate jusqu'à Babylone */
  M1.EXIL = (function () {
    const K = window.CARTE_PO; if (!K) return [];
    const e = K.fleuves.euphrate;
    const debut = bezier([[945, 580], [962, 540], [990, 500], [1004, 467], [1012, 440], [1016, 420], [1018, 403], [1050, 370], [1095, 335], [1122.6, 310.5]], 12);
    return debut.concat(e[6].slice(1), e[0].slice(1, 106), [[1452, 510]]);
  })();

  const scr = (cam, p) => [F.W / 2 + (p[0] - cam[0]) * cam[2], F.ZONE / 2 + (p[1] - cam[1]) * cam[2]];
  const camMix = (a, b, x) => [mix(a[0], b[0], x), mix(a[1], b[1], x), Math.exp(mix(Math.log(a[2]), Math.log(b[2]), x))];
  /* une caméra qui passe d'un cadrage à l'autre : [[t, cam], …] */
  function camAu(t, cles) {
    if (t <= cles[0][0]) return cles[0][1];
    for (let i = 0; i + 1 < cles.length; i++) if (t <= cles[i + 1][0]) return camMix(cles[i][1], cles[i + 1][1], doux(entre(t, cles[i][0], cles[i + 1][0])));
    return cles[cles.length - 1][1];
  }
  /* une étiquette de région, posée comme celles de C.carte */
  function region(c, cam, cle, o = {}) {
    const [nom, x, y] = M1.REGIONS[cle], [sx, sy] = scr(cam, [x, y]);
    etiq(c, nom, sx, sy, { police: 'mono', taille: o.taille || 24, espace: 6, couleur: o.creme ? COUL.creme : 'rgba(255,255,255,0.6)', alpha: o.alpha == null ? 1 : o.alpha, lueur: o.creme ? 8 : 0 });
  }
  /* une étiquette posée sur la carte, sur son halo noir (C.halo) : les tracés ne traversent pas ses lettres */
  function etiq(c, mot, x, y, o) { if ((o.alpha == null ? 1 : o.alpha) <= 0) return; C.halo(c, mot, x, y, o, 1); texte(c, mot, x, y, o); }
  /* la terre d'Israël, zone crème aux bords adoucis */
  function zoneIsrael(c, cam, a, couleur = CREME_RGB) {
    if (a <= 0) return;
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    c.filter = 'blur(' + (5 * cam[2]).toFixed(1) + 'px)';
    c.beginPath(); M1.ISRAEL.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.fillStyle = `rgba(${couleur},${0.34 * a})`; c.fill();
    c.filter = 'none'; c.lineWidth = 1.4 / cam[2]; c.strokeStyle = `rgba(${couleur},${0.55 * a})`; c.setLineDash([4 / cam[2], 4 / cam[2]]); c.stroke();
    c.restore();
  }
  /* un trajet en pointillé doux, tracé dans le monde de la carte */
  function trajet(c, cam, pts, prog, o = {}) {
    if (prog <= 0) return;
    c.save(); F.camera(c, cam[0], cam[1], cam[2]);
    trace(c, pts, prog, { epaisseur: (o.epaisseur || 2.6) / cam[2], couleur: o.couleur || COUL.blanc, alpha: o.alpha == null ? 0.8 : o.alpha, lueur: 8 / cam[2], pointille: [9 / cam[2], 8 / cam[2]] });
    c.restore();
  }
  /* le point du trajet à un avancement donné (pour la flèche de tête) */
  function pointA(pts, prog) {
    const L = pts._L || (pts._L = F.longueur(pts)); let lim = L * clamp(prog), fait = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (fait + d >= lim) { const r = (lim - fait) / (d || 1); return [mix(pts[i - 1][0], pts[i][0], r), mix(pts[i - 1][1], pts[i][1], r)]; } fait += d; }
    return pts[pts.length - 1];
  }

  /* ── les citations : la place de chaque mot (même mise en page que
     FILM.citation), pour poser la crème sur ceux que la voix met en avant ── */
  function boites(c, o) {
    const taille = o.taille || 42, max = o.largeur || 1300, inter = o.interligne || taille * 1.42;
    const L = o._lignes || (o._lignes = F.lignes(c, o.texte, max, { police: 'literata', taille }));
    const hautTotal = L.length * inter + (o.ref ? inter * 0.9 : 0);
    const y0 = (o.y != null ? o.y : F.ZONE / 2) - hautTotal / 2 + taille, x = o.x != null ? o.x : F.W / 2;
    c.save(); c.font = F.police(taille, 'literata', 400, o.italique !== false);
    const out = [];
    L.forEach((ligne, li) => {
      const lw = c.measureText(ligne).width; let xx = x - lw / 2; const yy = y0 + li * inter;
      for (const m of ligne.split(' ')) { out.push({ m, x: xx, y: yy }); xx += c.measureText(m + ' ').width; }
    });
    c.restore(); return out;
  }
  /* pose en crème le morceau `bout` du mot n° k (dans l'ordre de la citation) */
  function creme(c, o, k, bout, a, avant = '') {
    const b = boites(c, o)[k]; if (!b || a <= 0) return;
    c.save(); c.font = F.police(o.taille || 42, 'literata', 400, o.italique !== false); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const dx = avant ? c.measureText(avant).width : 0;
    c.globalAlpha *= a * (o.alpha == null ? 1 : o.alpha); c.fillStyle = COUL.creme; c.shadowColor = `rgba(${CREME_RGB},0.8)`; c.shadowBlur = 12;
    c.fillText(bout, b.x + dx, b.y); c.restore();
  }
  const motIndex = (o, mot, occ = 0) => { const ms = o.texte.split(/\s+/); let n = 0; for (let i = 0; i < ms.length; i++) if (ms[i] === mot && n++ === occ) return i; return -1; };
  /* une ligne de citation dont on fixe la ligne de base (plusieurs lignes alignées) */
  function ligneCit(texteL, debut, apres, base, taille, ref) {
    const inter = taille * 1.42, haut = inter + (ref ? inter * 0.9 : 0);
    return { texte: texteL, debut, apres, taille, largeur: 1700, ref, y: base - taille + haut / 2 };
  }
  /* le Credo, avec la crème qui le gagne (k de 0 à 1) : le Credo blanc
     s'efface sous le même Credo en crème (C.credo, o.couleur) */
  function credo(c, x, y, prog, o = {}) {
    const k = o.creme || 0, a = o.alpha == null ? 1 : o.alpha, taille = o.taille || 84;
    if (k < 1) C.credo(c, x, y, prog, { taille, alpha: a * (1 - k), etiquette: o.etiquette });
    if (k > 0) C.credo(c, x, y, prog, { taille, alpha: a * k, couleur: COUL.creme, etiquette: o.etiquette });
  }

  /* ════════════════ LES SIGNES DES DIEUX DES NATIONS ════════════════
     Dessinés d'après l'iconographie de l'époque, petits, en blanc atténué. */
  const SIGNES = {
    /* le foudre de Hadad, dieu de l'orage : une poignée liée, trois éclairs
       en zigzag à chaque bout, comme le tient le dieu des stèles syriennes */
    eclair(c, x, y, s) {
      /* le foudre que le dieu de l'orage brandit sur ses stèles : trois éclairs
         en zigzag au bout d'une poignée liée (un seul bout : à deux bouts, à
         cette taille, le signe se lit comme un insecte) */
      const L = [];
      L.push([[x - s * 0.05, y - s * 0.2], [x - s * 0.05, y + s * 0.55]], [[x + s * 0.05, y - s * 0.2], [x + s * 0.05, y + s * 0.55]]);
      for (const v of [-0.2, 0.05, 0.3, 0.55]) L.push([[x - s * 0.09, y + v * s], [x + s * 0.09, y + v * s]]);
      for (const ang of [-0.32, 0, 0.32]) {
        const ux = Math.sin(ang), uy = -Math.cos(ang), nx = -uy, ny = ux, o0 = [x, y - s * 0.2];
        const P = (d, l) => [o0[0] + ux * d * s + nx * l * s, o0[1] + uy * d * s + ny * l * s];
        L.push([P(0, 0), P(0.3, 0.12), P(0.4, -0.1), P(0.72, 0.1), P(0.82, -0.08), P(1.1, 0)]);
      }
      return L;
    },
    /* l'étoile à huit branches d'Ishtar, dans son disque */
    ishtar(c, x, y, s) {
      const e = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? s * 0.34 : s * 0.9; e.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      return [cercle(x, y, s, 64), e];
    },
    /* le disque solaire ailé d'Égypte : le disque, deux grandes ailes
       aux rangs de plumes, deux cobras dressés qui pendent du disque */
    disque(c, x, y, s) {
      const L = [cercle(x, y, s * 0.26, 40)];
      for (const g of [-1, 1]) {
        const X = v => x + g * v * s, Y = v => y + v * s;
        L.push(bezier([[X(0.26), Y(-0.1)], [X(0.7), Y(-0.36)], [X(1.3), Y(-0.3)], [X(1.75), Y(-0.16)]], 16));
        L.push(bezier([[X(0.26), Y(0.1)], [X(0.8), Y(0.42)], [X(1.4), Y(0.2)], [X(1.75), Y(-0.16)]], 16));
        for (const f of [0.3, 0.55, 0.8]) L.push(bezier([[X(0.3), Y(-0.1 + f * 0.2)], [X(0.8), Y(-0.3 + f * 0.6)], [X(1.3), Y(-0.24 + f * 0.36)], [X(1.6 - f * 0.25), Y(-0.12 + f * 0.24)]], 12));
        L.push(bezier([[X(0.12), Y(0.24)], [X(0.22), Y(0.38)], [X(0.05), Y(0.44)], [X(0.16), Y(0.58)]], 10));
      }
      return L;
    },
    /* l'œil de Horus (oudjat) : l'œil, la pupille, le sourcil, la larme
       droite et la spirale */
    oudjat(c, x, y, s) {
      const X = v => x + v * s, Y = v => y + v * s;
      return [
        bezier([[X(-0.85), Y(0)], [X(-0.4), Y(-0.48)], [X(0.4), Y(-0.48)], [X(0.85), Y(0)]], 16),
        bezier([[X(-0.85), Y(0)], [X(-0.3), Y(0.3)], [X(0.4), Y(0.28)], [X(0.85), Y(0)]], 16),
        [[X(0.85), Y(0)], [X(1.35), Y(0.02)]],
        cercle(X(0), Y(-0.06), s * 0.2, 24),
        bezier([[X(-0.85), Y(-0.6)], [X(-0.2), Y(-0.92)], [X(0.6), Y(-0.86)], [X(1.3), Y(-0.6)]], 16),
        [[X(-0.12), Y(0.24)], [X(-0.1), Y(0.95)]],
        bezier([[X(0.18), Y(0.24)], [X(0.32), Y(0.7)], [X(0.72), Y(0.98)], [X(0.8), Y(0.74)], [X(0.86), Y(0.56)], [X(0.62), Y(0.56)], [X(0.64), Y(0.72)]], 10),
      ];
    },
    /* le croissant du dieu-lune, cornes en haut, comme sur les stèles de Mésopotamie */
    croissant(c, x, y, s) {
      const a0 = -0.2, a1 = Math.PI + 0.2, ext = [];
      for (let i = 0; i <= 40; i++) { const a = mix(a0, a1, i / 40); ext.push([x + Math.cos(a) * s, y + Math.sin(a) * s]); }
      const p1 = ext[0], p2 = ext[40];
      const int = bezier([p2, [x - s * 0.55, y + s * 0.55], [x + s * 0.55, y + s * 0.55], p1], 24);
      return [ext.concat(int.slice(1))];
    },
    /* le disque de Shamash, le soleil : une étoile à quatre pointes et,
       entre elles, des faisceaux ondulés */
    shamash(c, x, y, s) {
      const L = [cercle(x, y, s, 64)], e = [];
      for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? s * 0.16 : s * 0.86; e.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      L.push(e);
      for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2; for (const d of [-0.16, 0, 0.16]) { const p = []; for (let k = 0; k <= 10; k++) { const r = s * (0.2 + 0.62 * k / 10), w = Math.sin(k * 1.4) * s * 0.05; p.push([x + Math.cos(a + d) * r - Math.sin(a + d) * w, y + Math.sin(a + d) * r + Math.cos(a + d) * w]); } L.push(p); } }
      return L;
    },
    /* la bêche de Marduk (marru), dressée sur sa hampe */
    marru(c, x, y, s) {
      /* une lame large et triangulaire, à pointe, sur un manche court */
      const X = v => x + v * s, Y = v => y + v * s;
      return [[[X(0), Y(0.6)], [X(0), Y(-0.05)]], [[X(-0.42), Y(-0.05)], [X(0), Y(-0.95)], [X(0.42), Y(-0.05)], [X(-0.42), Y(-0.05)]], [[X(0), Y(-0.12)], [X(0), Y(-0.7)]], [[X(-0.16), Y(0.6)], [X(0.16), Y(0.6)]]];
    },
  };
  function signe(c, nom, x, y, s, prog, o = {}) {
    if (prog <= 0) return;
    const L = SIGNES[nom](c, x, y, s);
    L.forEach((p, i) => trace(c, p, clamp(prog * 1.5 - i * 0.04), { epaisseur: o.epaisseur || 2, couleur: COUL.blanc, alpha: o.alpha == null ? 0.42 : o.alpha, lueur: 5 }));
  }

  /* ════════════════════════════ INTRODUCTION ════════════════════════════ */
  const tCredo = Q('Je crois en un seul Dieu'), tCredoF = FD('Je crois en un seul Dieu');
  const tDepend = Q('tout le reste en dépend'), tChrist = Q('du Christ'), tEglise = Q("de l’Église ou"), tVie = Q('la vie éternelle'), tCroyant = Q('le croyant dit');
  const tLoin = Q('Cette phrase vient de loin'), tIsr = Q('Israël l’a apprise'), tDeliv = Q('de délivrance'), tAll = Q('et d’alliance') + 0.2, tNombre = Q('plus qu’un nombre');
  const tDire = Q('Dire qu’il n’y a'), tQui = Q('c’est dire qui il est');
  const tC = [Q('celui qui a tout créé'), Q('celui qui s’est fait'), Q('celui qui est l’Être'), Q('et dont saint Jean')];
  const tSix = Q('Nous allons suivre ce chemin');

  /* I1 · LA NEF : une église romane en perspective, vue de l'entrée vers
     l'abside ; travées de 4 m, piliers de 6 m, arcades en plein cintre,
     fenêtres hautes, voûte en berceau et ses doubleaux. */
  const NEF = (function () {
    const el = []; /* { z, pts3 } */
    const arc = (cx, cy, cz, r, plan, a0 = 0, a1 = Math.PI, n = 22) => { const p = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); p.push(plan === 'x' ? [cx, cy + Math.sin(a) * r, cz + Math.cos(a) * r] : [cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz]); } return p; };
    for (let k = 0; k <= 8; k++) {
      const z = k * 4;
      for (const s of [-1, 1]) {
        /* le pilier carré : sa face tournée vers la nef (deux arêtes) et son
           chapiteau, d'où partent les arcs de l'arcade */
        const X = s * 4.6;
        el.push({ z, p: [[X, 0, z - 0.4], [X, 5.7, z - 0.4]] }, { z, p: [[X, 0, z + 0.4], [X, 5.7, z + 0.4]] });
        el.push({ z, p: [[X, 5.7, z - 0.4], [X, 6, z - 0.58], [X, 6, z + 0.58], [X, 5.7, z + 0.4]] });
        el.push({ z, p: [[X, 0.35, z - 0.48], [X, 0, z - 0.48], [X, 0, z + 0.48], [X, 0.35, z + 0.48]], f: 0.6 }); /* la base */
        if (k < 8) {
          /* l'arc en plein cintre, d'un chapiteau au suivant */
          el.push({ z: z + 2, p: arc(X, 6, z + 2, 1.42, 'x', Math.PI, 0) });
          /* la fenêtre haute, au-dessus de l'arcade, sous la corniche */
          const w = [[X, 8.5, z + 1.6], [X, 9.9, z + 1.6]].concat(arc(X, 9.9, z + 2, 0.4, 'x', Math.PI, 0, 10)).concat([[X, 8.5, z + 2.4], [X, 8.5, z + 1.6]]);
          el.push({ z: z + 2, p: w, f: 0.6 });
        }
      }
      el.push({ z, p: arc(0, 11, z, 4.6, 'z', Math.PI, 0, 30), f: 0.8 });   /* doubleau */
      el.push({ z, p: [[-4.6, 0, z], [4.6, 0, z]], f: 0.35 });              /* joint du dallage */
    }
    for (const s of [-1, 1]) { el.push({ z: 16, p: [[s * 4.6, 0, -2], [s * 4.6, 0, 36]], f: 0.7 }); el.push({ z: 16, p: [[s * 4.6, 7.8, -2], [s * 4.6, 7.8, 36]], f: 0.45 }); el.push({ z: 16, p: [[s * 4.6, 11, -2], [s * 4.6, 11, 36]], f: 0.7 }); }
    /* l'abside : l'arc triomphal, le mur en hémicycle, trois fenêtres, l'autel */
    el.push({ z: 36, p: [[-4.2, 0, 36], [-4.2, 7, 36]].concat(arc(0, 7, 36, 4.2, 'z', Math.PI, 0, 30)).concat([[4.2, 0, 36]]) });
    const hemi = y => { const p = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; p.push([-Math.cos(a) * 4.2, y, 36 + Math.sin(a) * 4]); } return p; };
    el.push({ z: 39, p: hemi(0), f: 0.7 }, { z: 39, p: hemi(7), f: 0.7 });
    for (const a of [-0.55, 0, 0.55]) { const cx = Math.sin(a) * 4.2, cz = 36 + Math.cos(a) * 4; const p = [[cx - 0.35, 3, cz], [cx - 0.35, 5, cz]]; for (let i = 0; i <= 10; i++) { const b = Math.PI - Math.PI * i / 10; p.push([cx + Math.cos(b) * 0.35, 5 + Math.sin(b) * 0.35, cz]); } p.push([cx + 0.35, 3, cz], [cx - 0.35, 3, cz]); el.push({ z: 40, p, f: 0.9 }); }
    el.push({ z: 37.5, p: [[-1, 0, 37.5], [-1, 1, 37.5], [1, 1, 37.5], [1, 0, 37.5]] }, { z: 37.5, p: [[-1.1, 1, 37.5], [-1.1, 1, 38.3], [1.1, 1, 38.3], [1.1, 1, 37.5], [-1.1, 1, 37.5]], f: 0.7 });
    return el;
  })();
  function nef(c, camZ, prog, a) {
    const f = 760, yh = 500, oeil = 1.6;
    for (const e of NEF) {
      const pr = clamp((prog * 1.35 - e.z / 40 * 0.9) * 3); if (pr <= 0) continue;
      const pts = []; let ok = true;
      for (const [X, Y, Z] of e.p) { const d = Z - camZ; if (d < 0.6) { ok = false; break; } pts.push([F.W / 2 + X * f / d, yh - (Y - oeil) * f / d]); }
      if (!ok) continue;
      const d = e.z - camZ, prof = clamp(1.15 - d / 55);
      trace(c, pts, pr, { epaisseur: Math.max(0.8, 2.2 * clamp(14 / d, 0.4, 1)), alpha: a * 0.62 * prof * (e.f || 1), lueur: 3 });
    }
  }
  F.scene({ id: 'm1-nef', t0: 0, t1: 15.6, fonduEntree: 0.8, fonduFin: 1.0, dessine(c, s) {
    const t = s.t, camZ = mix(-9, -3.5, doux(entre(t, 0, 16)));
    const a = mix(1, 0.32, lisse(entre(t, tCredo - 0.2, tCredo + 0.8)));
    nef(c, camZ, entre(t, 0.1, 3.9), a);
  } });

  /* le Credo, du début jusqu'au chemin : il s'écrit dans la nef, puis
     monte en tête quand la voix va vers ce qu'il veut dire */
  F.scene({ id: 'm1-credo', t0: tCredo - 0.1, t1: tSix + 0.3, fonduEntree: 0.15, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    const prog = entre(t, tCredo + 0.05, tCredoF + 0.1);
    const monte = doux(entre(t, tLoin, tLoin + 1.4));
    const y = mix(400, 150, monte), taille = mix(84, 60, monte);
    const k = lisse(entre(t, tCroyant + 0.5, tCroyant + 1.2)) * (1 - lisse(entre(t, tLoin, tLoin + 0.8)));
    /* l'ombre douce qui garde la phrase lisible sur la nef */
    c.save(); c.globalAlpha *= 0.8 * (1 - monte); const g = c.createRadialGradient(960, 380, 10, 960, 380, 620); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(300, 180, 1320, 400); c.restore();
    credo(c, 960, y, prog, { taille, creme: k });
  } });
  /* ce qui dépend de la première phrase : le Christ, l'Église, la vie éternelle */
  F.scene({ id: 'm1-depend', t0: tDepend, t1: tLoin + 0.2, fonduEntree: 0.3, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, mots = [['le Christ', 560, tChrist], ["l’Église", 960, tEglise + 0.2], ['la vie éternelle', 1360, tVie]];
    const fil = doux(entre(t, tDepend, tDepend + 1.0));
    mots.forEach(([m, x, tm]) => {
      trace(c, [[960, 490], [960, 540], [x, 560], [x, 615]], fil, { epaisseur: 1.3, alpha: 0.35, lueur: 0 });
      texte(c, m, x, 662, { police: 'inter', poids: 500, taille: 38, couleur: ATT, alpha: lisse(entre(t, tm, tm + 0.5)), prog: sortie(entre(t, tm, tm + 0.6)) });
    });
  } });

  /* I2 · « Cette phrase vient de loin » : la ligne des siècles qui défile
     vers le passé, puis la délivrance et l'alliance qui s'y allument */
  F.scene({ id: 'm1-siecles', t0: tLoin + 0.3, t1: tNombre - 0.3, fonduEntree: 0.5, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, y = 520;
    /* 110 px par siècle : aujourd'hui en 1500, Jésus-Christ en -700, l'exil
       (VIᵉ s. av. J.-C.) en -1346, David (vers l'an mil av. J.-C.) en -1800,
       la sortie d'Égypte et l'alliance (XIIIᵉ s. av. J.-C.) vers -2050 */
    const pan = 2950 * doux(entre(t, tLoin + 0.5, tIsr + 2.8));
    const X = v => v + pan;
    const vis = sx => clamp(Math.min(sx - 40, 1880 - sx) / 140);
    trace(c, [[Math.max(-40, X(-3200)), y], [Math.min(1960, X(1500)), y]], 1, { epaisseur: 2, alpha: 0.55, lueur: 6 });
    for (let v = 1500; v >= -3200; v -= 110) { const sx = X(v); if (sx < -20 || sx > 1940) continue; const grand = ((1500 - v) / 110) % 5 === 0; trace(c, [[sx, y - (grand ? 14 : 7)], [sx, y + (grand ? 14 : 7)]], 1, { epaisseur: 1.3, alpha: grand ? 0.5 : 0.3, lueur: 0 }); }
    /* quelques repères, qui disent la profondeur du temps ; chacun s'éteint avant le bord */
    for (const [m, v] of [['AUJOURD’HUI', 1500], ['JÉSUS-CHRIST', -700], ['L’EXIL', -1346], ['DAVID', -1800]]) {
      const sx = X(v), a = vis(sx); if (a <= 0) continue;
      trace(c, [[sx, y + 16], [sx, y + 30]], 1, { epaisseur: 1.2, alpha: 0.45 * a, lueur: 0 });
      texte(c, m, sx, y + 62, { police: 'mono', taille: 24, espace: 4, couleur: 'rgba(255,255,255,0.55)', alpha: a });
    }
    const aI = lisse(entre(t, tIsr, tIsr + 0.7));
    texte(c, 'ISRAËL · DES SIÈCLES D’HISTOIRE', 960, y - 150, { police: 'mono', taille: 25, espace: 6, couleur: 'rgba(255,255,255,0.7)', alpha: aI });
    /* la délivrance et l'alliance, au temps de Moïse */
    const marques = [['LA DÉLIVRANCE', -2090, tDeliv, 'right'], ['L’ALLIANCE', -2010, tAll, 'left']];
    marques.forEach(([m, v, tm, al]) => {
      const a = lisse(entre(t, tm, tm + 0.5)), sx = X(v);
      if (a <= 0) return;
      c.save(); c.globalAlpha *= a; c.fillStyle = COUL.creme; c.shadowColor = COUL.creme; c.shadowBlur = 16; c.beginPath(); c.arc(sx, y, 8, 0, Math.PI * 2); c.fill(); c.restore();
      texte(c, m, sx + (al === 'right' ? 8 : -8), y - 34, { police: 'mono', taille: 24, espace: 4, couleur: COUL.creme, alpha: a, align: al });
    });
  } });
  /* « plus qu'un nombre » : le chiffre un paraît, puis se range à gauche,
     en retrait ; de lui partent les quatre « celui qui », qui disent qui il est */
  const QUI = ['celui qui a tout créé', 'celui qui s’est fait connaître par son Nom', 'celui qui est l’Être même', 'et dont saint Jean ose dire qu’il est amour'];
  const XQ = 600, YQ = i => 330 + i * 92;
  F.scene({ id: 'm1-qui', t0: tNombre + 0.2, t1: tSix + 0.3, fonduEntree: 0.5, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, part = doux(entre(t, tSix, tSix + 1.2)), range = doux(entre(t, tQui - 0.8, tQui + 0.5));
    const ux = mix(960, 430, range), uy = mix(560, 520, range), ut = mix(260, 190, range);
    texte(c, '1', ux, uy - part * 60, { police: 'inter', poids: 300, taille: ut, couleur: ATT, lueur: 6 });
    QUI.forEach((m, i) => {
      const p = sortie(entre(t, tC[i], tC[i] + 0.9));
      if (p <= 0) return;
      const y = YQ(i) - part * 60;
      trace(c, [[ux + 42, uy - ut * 0.36 - part * 60], [XQ - 18, y - 14]], sortie(entre(t, tC[i] - 0.2, tC[i] + 0.3)), { epaisseur: 1.3, alpha: 0.4, lueur: 0 });
      texte(c, m, XQ, y, { police: 'inter', poids: 500, taille: 42, align: 'left', couleur: i === 3 ? COUL.creme : COUL.blanc, lueur: i === 3 ? 10 : 4, prog: p, alpha: lisse(entre(t, tC[i], tC[i] + 0.4)) });
    });
  } });

  /* I4 · le chemin des six étapes : tracé entier quand la voix l'annonce,
     puis chaque station reçoit son nom quand la voix la nomme */
  const tNoms = [Q('D’abord la foi en un seul'), Q('Puis le Nom que Dieu'), Q('Dieu est celui qui est'), Q('ce que Dieu est', 52), Q('Dieu est amour', 60), Q('au-delà de tout', 66)];
  const tFinI = 69.25;
  F.scene({ id: 'm1-chemin', t0: tSix + 0.7, t1: tFinI, fonduEntree: 0.5, fonduFin: 0.45, dessine(c, s) {
    const t = s.t;
    const noms = tNoms.map(tn => entre(t, tn, tn + 0.7));
    let actif = -1; tNoms.forEach((tn, i) => { if (t >= tn) actif = i; });
    if (t > tNoms[5] + 1.6) actif = -1;
    texte(c, 'LE CHEMIN · SIX ÉTAPES', 960, 120, { police: 'mono', taille: 25, espace: 6, couleur: COUL.creme, alpha: lisse(entre(t, tSix + 0.3, tSix + 1)) });
    C.chemin(c, { prog: doux(entre(t, tSix + 0.8, tSix + 2.8)), noms, actif });
  } });

  /* ════════════════════════════ UN SEUL DIEU ════════════════════════════ */
  const tEmp = Q('installé entre de grands empires', 70), tFoule = Q('une foule de dieux'), tOrage = Q('un dieu de l’orage'), tFec = Q('une déesse de la fécondité');
  const tNait = Q('des dieux qui naissent'), tComb = Q('qui se combattent'), tRegne = Q('qui règnent chacun'), tMilieu = Q('Au milieu de ce monde'), tAutre = Q('d’une autre nature');
  const tDel2 = Q('Tout commence par une délivrance'), tSinai = Q('Au Sinaï'), tExo = Q('Le livre de l’Exode le rapporte'), tExoF = FD('devant ma face', 100);
  const tPrem = Q('Le premier commandement naît'), tDon = Q('d’un don', 110), tLib = Q('Le Dieu qui l’a libéré'), tFinU2 = FD('n’appartenir qu’à lui', 113);

  /* la place des signes, sur la carte du monde (coordonnées de C.carte) */
  const DIEUX = [
    { nom: 'disque', p: [600, 690], s: 28, t: 'foule', d: 0 },
    { nom: 'oudjat', p: [575, 778], s: 24, t: 'foule', d: 0.25 },
    { nom: 'eclair', p: [1050, 392], s: 56, t: 'orage', d: 0 },
    { nom: 'ishtar', p: [1440, 330], s: 26, t: 'fec', d: 0 },
    { nom: 'croissant', p: [1175, 262], s: 22, t: 'foule', d: 0.5 },
    { nom: 'shamash', p: [1540, 560], s: 24, t: 'nait', d: 0 },
    { nom: 'marru', p: [1455, 445], s: 40, t: 'nait', d: 0.4 },
  ];
  const tSig = { foule: Q('foule de dieux') + 0.2, orage: tOrage + 0.3, fec: tFec + 0.5, nait: tNait + 0.6 };
  function dieux(c, cam, t, a) {
    if (a <= 0) return;
    /* le combat : les deux signes foncent l'un sur l'autre, se heurtent, rebondissent et reviennent */
    const comb = entre(t, tComb - 0.1, tComb + 1.5);
    const heurt = comb < 0.35 ? Math.pow(comb / 0.35, 2) : comb < 0.5 ? 1 - 0.45 * sortie((comb - 0.35) / 0.15) : 0.55 * (1 - doux((comb - 0.5) / 0.5));
    const choc = comb > 0.3 && comb < 0.6 ? Math.sin(Math.PI * (comb - 0.3) / 0.3) : 0;
    DIEUX.forEach((g, i) => {
      const t0 = tSig[g.t] + g.d, prog = entre(t, t0, t0 + 1.0);
      if (prog <= 0) return;
      let [x, y] = scr(cam, g.p);
      /* deux dieux guerriers se heurtent : le foudre de Hadad et la bêche de Marduk */
      if (g.nom === 'eclair' || g.nom === 'marru') { const [ox, oy] = scr(cam, g.nom === 'eclair' ? DIEUX[6].p : DIEUX[2].p); x = mix(x, ox, heurt * 0.46); y = mix(y, oy, heurt * 0.46); }
      const naissance = g.t === 'nait' ? sortie(prog) : 1;
      const accent = g.t === 'orage' ? fenetre(t, tOrage + 0.3, tFec, 0.4, 0.6) : g.t === 'fec' ? fenetre(t, tFec + 0.5, tNait, 0.4, 0.6) : 0;
      const s = g.s * cam[2] / 1.33 * naissance * (1 + 0.15 * accent);
      signe(c, g.nom, x, y, s, prog, { alpha: a * (0.42 + 0.4 * accent), epaisseur: 2 + accent });
      /* chacun règne sur un domaine */
      const dom = entre(t, tRegne + 0.3 + i * 0.12, tRegne + 1.3 + i * 0.12);
      if (dom > 0) trace(c, cercle(x, y, 62 * cam[2] / 1.33 * (g.t === 'nait' ? sortie(prog) : 1), 72), sortie(dom), { epaisseur: 1.3, alpha: a * 0.28, lueur: 0, pointille: [4, 7] });
    });
    /* l'étincelle du heurt */
    if (choc > 0) {
      const [x1, y1] = scr(cam, DIEUX[2].p), [x2, y2] = scr(cam, DIEUX[6].p), mx = mix(x1, x2, 0.5), my = mix(y1, y2, 0.5);
      lueur(c, mx, my, 70, '255,255,255', 0.45 * a * choc);
      for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2 + 0.3; trace(c, [[mx + Math.cos(an) * 14, my + Math.sin(an) * 14], [mx + Math.cos(an) * (14 + 34 * choc), my + Math.sin(an) * (14 + 34 * choc)]], 1, { epaisseur: 1.6, alpha: 0.6 * a * choc, lueur: 6 }); }
    }
  }

  /* U1 + U2 : une seule carte ; la caméra descend vers le Sinaï */
  const tU1 = 73.0; /* le titre achève son fondu : la carte se trace vite, Israël et les empires sont là vers 73,3 s */
  F.scene({ id: 'm1-nations', t0: tU1, t1: tFinU2 + 0.2, fonduEntree: 0.35, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    const cam = camAu(t, [[tU1, M1.CAM_NATIONS], [tDel2 + 0.2, M1.CAM_NATIONS], [tSinai + 0.9, M1.CAM_SINAI]]);
    const cit = fenetre(t, tExo + 1.5, tPrem + 0.3, 0.8, 0.7);            /* la carte se voile sous la citation */
    const voile = 1 - 0.88 * cit;
    C.carte(c, t, { cam, prog: entre(t, tU1, tU1 + 0.8), alpha: voile, lieux: { horeb: { nom: 'Sinaï', accent: t > tSinai, alpha: lisse(entre(t, tSinai, tSinai + 0.6)) } } });
    /* les empires, et Israël tout petit entre eux */
    const aE = lisse(entre(t, tU1 + 0.2, tU1 + 0.7)) * voile;
    region(c, cam, 'egypte', { alpha: aE });
    region(c, cam, 'mesopotamie', { alpha: aE * (1 - lisse(entre(t, tDel2, tDel2 + 0.8))) });
    const autre = lisse(entre(t, tMilieu, tMilieu + 0.8));
    const aIsr = lisse(entre(t, tU1 + 0.1, tU1 + 0.6)) * (1 - lisse(entre(t, tDel2, tDel2 + 0.8)));
    zoneIsrael(c, cam, aIsr * (0.55 + 0.45 * autre + 0.2 * lisse(entre(t, tAutre, tAutre + 0.8))));
    region(c, cam, 'israel', { alpha: aIsr, creme: true });
    /* les dieux des nations ; ils pâlissent quand Israël reçoit une foi d'une autre nature */
    dieux(c, cam, t, (1 - 0.6 * autre) * (1 - lisse(entre(t, tDel2, tDel2 + 0.8))));
    /* la sortie d'Égypte, puis le don qui devient commandement */
    const don = lisse(entre(t, tDon, tDon + 0.6));
    const pr = doux(entre(t, tDel2 + 0.5, tSinai + 2.0));
    trajet(c, cam, M1.EXODE, pr, { alpha: (0.75 + 0.25 * don) * voile, couleur: don > 0.5 ? COUL.creme : COUL.blanc });
    if (pr > 0 && pr < 1) { const [hx, hy] = scr(cam, pointA(M1.EXODE, pr)); lueur(c, hx, hy, 18, '255,255,255', 0.6 * voile); }
    if (don > 0) {
      /* des points de lumière descendent le chemin jusqu'à la montagne */
      for (let k = 0; k < 6; k++) { const u = ((t - tDon) * 0.22 + k / 6) % 1; const [px, py] = scr(cam, pointA(M1.EXODE, u)); lueur(c, px, py, 12, CREME_RGB, 0.7 * don * Math.sin(Math.PI * u)); }
      const [mx, my] = scr(cam, M1.EXODE[0]);
      etiq(c, 'UN DON · LA DÉLIVRANCE', mx - 24, my - 6, { police: 'mono', taille: 24, espace: 4, couleur: COUL.creme, align: 'right', alpha: don });
    }
    const aCmd = lisse(entre(t, tPrem + 0.2, tPrem + 0.8));
    if (aCmd > 0) { const [sx, sy] = scr(cam, [869, 789]); const oC = { police: 'mono', taille: 24, espace: 4, couleur: COUL.blanc, alpha: aCmd }; etiq(c, 'LE PREMIER', sx, sy + 46, oC); etiq(c, 'COMMANDEMENT', sx, sy + 76, oC); }
    const aEtiq = lisse(entre(t, tSinai + 1.2, tSinai + 2)) * voile;
    etiq(c, 'LA SORTIE D’ÉGYPTE', 960, 96, { police: 'mono', taille: 23, espace: 6, couleur: 'rgba(255,255,255,0.55)', alpha: aEtiq * (1 - lisse(entre(t, tExo, tExo + 0.6))) });
  } });
  const CIT_EXODE = { texte: '« Je suis le Seigneur, ton Dieu, qui t’ai fait sortir du pays d’Égypte, de la maison de servitude. Tu n’auras pas d’autres dieux devant ma face. »', debut: 'Je suis le Seigneur, ton Dieu, qui', apres: 100, ref: 'Exode 20:2-3', y: 215, taille: 42, largeur: 1350 };
  F.scene({ id: 'm1-exode', t0: tExo + 1.6, t1: tPrem + 0.4, fonduEntree: 0.6, fonduFin: 0.7, dessine(c, s) { F.citation(c, s.t, CIT_EXODE); } });

  /* U3 · le Shema */
  const tPri = Q('Israël en a fait sa prière'), tMatin = Q('Matin et soir'), tSoir = Q('et soir', 120), tRec = Q('les Juifs récitent'), tShemaM = Q('les paroles du Deutéronome'), tVeut = Q('qui veut dire', 128), tShemaW = Q('Shema, d’après', 125), tEcoute = Q('écoute', 129.9);
  const tCit1 = Q('Écoute, Israël : le Seigneur notre', 130), tCit2 = Q('Tu aimeras le Seigneur', 134), tDeux = Q('Ces deux phrases'), tCroit = Q('ce qu’on croit'), tVit = Q('ce qu’on vit'), tCoeur = Q('Le Dieu unique demande'), tFinU3 = FD('sans partage', 145);
  const XC = 1040;
  const SH1 = { texte: '« Écoute, Israël : le Seigneur notre Dieu est l’unique Seigneur.', debut: 'Écoute, Israël : le Seigneur notre', apres: 130, taille: 40, largeur: 1300, x: XC, y: 470 };
  const SH2 = { texte: 'Tu aimeras le Seigneur, ton Dieu, de tout ton cœur, de toute ton âme et de toute ta force. »', debut: 'Tu aimeras le Seigneur', apres: 134, taille: 40, largeur: 1240, x: XC, y: 628, ref: 'Deutéronome 6:4-5' };
  F.scene({ id: 'm1-shema', t0: tPri + 0.1, t1: tFinU3 + 0.25, fonduEntree: 0.6, fonduFin: 0.6, dessine(c, s) {
    const t = s.t;
    /* matin et soir : le soleil se lève à gauche, se couche à droite */
    const hz = fenetre(t, tPri + 0.45, tRec + 0.6, 0.6, 0.9), yh = 520;
    /* la prière d'Israël : l'horizon où le soleil se lèvera et se couchera */
    texte(c, 'LA PRIÈRE D’ISRAËL', 960, 140, { police: 'mono', taille: 25, espace: 6, couleur: COUL.creme, alpha: fenetre(t, tPri + 0.5, tRec + 0.3, 0.6, 0.8) });
    if (hz > 0) {
      trace(c, [[360, yh], [1560, yh]], doux(entre(t, tPri + 0.5, tMatin + 0.2)), { epaisseur: 1.6, alpha: 0.5 * hz, lueur: 4 });
      const soleil = (x, h, a) => { if (a <= 0) return; c.save(); c.beginPath(); c.rect(0, 0, F.W, yh - 1); c.clip(); lueur(c, x, yh - h, 110, CREME_RGB, 0.35 * a); c.globalAlpha *= a; c.strokeStyle = COUL.creme; c.lineWidth = 2; c.shadowColor = COUL.creme; c.shadowBlur = 14; c.beginPath(); c.arc(x, yh - h, 34, 0, Math.PI * 2); c.stroke(); c.restore(); };
      soleil(560, mix(-36, 40, sortie(entre(t, tMatin, tMatin + 1.4))), hz);
      soleil(1360, mix(40, -10, doux(entre(t, tSoir, tSoir + 2.4))), hz * lisse(entre(t, tSoir - 0.2, tSoir + 0.3)));
      texte(c, 'MATIN', 560, yh + 46, { police: 'mono', taille: 23, espace: 5, couleur: 'rgba(255,255,255,0.6)', alpha: hz * lisse(entre(t, tMatin, tMatin + 0.5)) });
      texte(c, 'SOIR', 1360, yh + 46, { police: 'mono', taille: 23, espace: 5, couleur: 'rgba(255,255,255,0.6)', alpha: hz * lisse(entre(t, tSoir, tSoir + 0.5)) });
    }
    /* שמע ישראל, et sous le premier mot « Shema · écoute » */
    const yS = mix(330, 230, doux(entre(t, tCit1 - 1.2, tCit1)));
    C.shema(c, 960, yS, 120, doux(entre(t, tShemaM, tShemaM + 1.3)), { sens: 0.5 * entre(t, tShemaW, tShemaW + 0.4) + 0.5 * entre(t, tEcoute, tEcoute + 0.4) });
    /* Deutéronome 6:4-5, en deux phrases */
    const aC = lisse(entre(t, tCit1 - 0.6, tCit1));
    SH1.alpha = aC; SH2.alpha = aC * lisse(entre(t, tCit1, tCit1 + 0.5));
    if (aC > 0) { c.save(); c.globalCompositeOperation = 'lighter'; F.citation(c, t, SH1); F.citation(c, t, SH2); c.restore(); }
    /* ces deux phrases tiennent ensemble ce qu'on croit et ce qu'on vit */
    const acc = sortie(entre(t, tDeux, tDeux + 0.9));
    if (acc > 0) {
      const xb = 318;
      trace(c, [[xb + 16, 432], [xb, 432], [xb, 640], [xb + 16, 640]], acc, { epaisseur: 1.6, alpha: 0.55, lueur: 4 });
      trace(c, [[xb, 536], [xb - 14, 536]], acc, { epaisseur: 1.6, alpha: 0.55, lueur: 4 });
      const cC = fenetre(t, tCroit, tVit, 0.3, 0.5), cV = fenetre(t, tVit, tCoeur + 0.2, 0.3, 0.5);
      texte(c, 'CE QU’ON CROIT', xb - 22, 465, { police: 'mono', taille: 22, espace: 3, align: 'right', couleur: cC > 0.5 ? COUL.creme : 'rgba(255,255,255,0.7)', alpha: lisse(entre(t, tCroit, tCroit + 0.5)) });
      texte(c, 'CE QU’ON VIT', xb - 22, 600, { police: 'mono', taille: 22, espace: 3, align: 'right', couleur: cV > 0.5 ? COUL.creme : 'rgba(255,255,255,0.7)', alpha: lisse(entre(t, tVit, tVit + 0.5)) });
    }
    /* le cœur sans partage */
    const k = lisse(entre(t, tCoeur + 0.6, tCoeur + 1.2));
    if (k > 0) { const i = motIndex(SH2, 'tout'); creme(c, SH2, i, 'tout', k); creme(c, SH2, i + 1, 'ton', k); creme(c, SH2, i + 2, 'cœur,', k); }
  } });

  /* U4 · l'exil à Babylone, Isaïe 45:5, le Dieu de toutes les nations */
  const tExil = Q('Au temps de l’exil'), tBab = Q('à Babylone', 149), tSiec = Q('au sixième siècle'), tPerdu = Q('Le peuple a perdu'), tTemple = Q('et son Temple');
  const tIsa = Q('au livre d’Isaïe'), tIsaF = FD('pas de Dieu', 165), tMaitre = Q('Le Dieu d’Israël est le maître'), tNat = Q('le Dieu de toutes les nations'), tFinU4 = FD('toutes les nations', 171);
  const CIT_ISAIE = { texte: '« Je suis le Seigneur, il n’y en a pas d’autre ; hors moi, pas de Dieu. »', debut: 'Je suis le Seigneur, il n’y en a', apres: 160, ref: 'Isaïe 45:5', y: 250, taille: 46, largeur: 1700 };
  F.scene({ id: 'm1-exil', t0: tFinU3 + 0.8, t1: tFinU4 + 0.3, fonduEntree: 0.7, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    const cam = camAu(t, [[tExil, M1.CAM_NATIONS], [tIsaF + 1.6, M1.CAM_NATIONS], [tNat + 0.2, M1.CAM_LARGE]]);
    const cit = fenetre(t, tIsa + 0.2, tIsaF + 2.2, 0.7, 0.8), voile = 1 - 0.88 * cit;
    const nat = lisse(entre(t, tNat, tNat + 1.2));
    const perdu = lisse(entre(t, tPerdu + 0.3, tTemple + 0.8));
    const arrive = entre(t, tExil + 0.3, tBab + 2.6);
    C.carte(c, t, { cam, alpha: voile * (0.75 + 0.25 * nat), lieux: {
      jerusalem: { alpha: (1 - 0.55 * perdu) * (1 - lisse(entre(t, tIsaF + 1.6, tIsaF + 2.3))), accent: perdu < 0.5 && arrive < 0.3, align: 'right', dx: -12 },
      babylone: { alpha: lisse(entre(t, tBab, tBab + 0.6)), accent: arrive > 0.9 && nat < 0.5 },
    } });
    zoneIsrael(c, cam, voile * (1 - perdu) * (1 - nat) * 0.8, perdu > 0.5 ? '255,255,255' : CREME_RGB);
    /* la route des déportés, le long de l'Euphrate */
    trajet(c, cam, M1.EXIL, doux(arrive), { alpha: 0.75 * voile * (1 - 0.6 * nat) });
    if (arrive > 0 && arrive < 1) { const [hx, hy] = scr(cam, pointA(M1.EXIL, doux(arrive))); lueur(c, hx, hy, 16, '255,255,255', 0.6); }
    etiq(c, 'VIᵉ SIÈCLE AV. J.-C. · L’EXIL', 960, 96, { police: 'mono', taille: 24, espace: 6, couleur: COUL.creme, alpha: lisse(entre(t, tSiec, tSiec + 0.6)) * (1 - lisse(entre(t, tIsa, tIsa + 0.5))) });
    /* le Dieu de toutes les nations : toute la carte s'éclaire d'une même lumière */
    if (nat > 0) {
      for (const k of ['egypte', 'mesopotamie', 'israel', 'grece']) region(c, cam, k, { alpha: nat, taille: 25 });
      etiq(c, 'TOUTES LES NATIONS', 960, 96, { police: 'mono', taille: 24, espace: 6, couleur: COUL.creme, alpha: nat });
    }
  } });
  F.scene({ id: 'm1-isaie', t0: tIsa + 0.3, t1: tIsaF + 2.3, fonduEntree: 0.6, fonduFin: 0.7, dessine(c, s) { F.citation(c, s.t, CIT_ISAIE); } });

  /* U5 · le Créateur : tout ce qui n'est pas lui est sa créature */
  const tPq = Q('Pourquoi ne peut-il'), tParce = Q('Parce que le Dieu de la Bible'), tCre = Q('le Créateur de tout'), tExiste = Q('tout ce qui existe', 177), tCrea = Q('tout ce qui n’est pas lui'), tEgal = Q('rien ne peut lui être égal');
  const tTert = Q('Au troisième siècle'), tTertN = Q('Tertullien le disait'), tTertF = FD('il n’est pas Dieu', 190), tJesus = Q('Jésus a gardé cette foi');
  const YF = 268; /* le filet : au-dessus, le Créateur seul ; dessous, la création */
  const CIEL = (function () { const r = C.graine(341), e = []; for (let i = 0; i < 46; i++) e.push([380 + r() * 1160, 330 + r() * 250, 0.6 + r() * 1.6, r()]); return e; })();
  const MONTS = bezier([[300, 700], [380, 690], [430, 640], [490, 610], [540, 585], [575, 620], [610, 640], [650, 600], [700, 560], [760, 610], [820, 650], [880, 670], [940, 690], [1000, 700], [1060, 700]], 10);
  function creation(c, t, a) {
    const p = entre(t, tExiste - 0.6, tExiste + 2.4);
    if (p <= 0 || a <= 0) return;
    /* le ciel étoilé */
    CIEL.forEach(([x, y, r, ph], i) => { const ap = lisse(clamp(p * 3 - i / CIEL.length * 1.5)); if (ap <= 0) return; c.save(); c.globalAlpha *= a * ap * (0.35 + 0.25 * Math.sin(t * 1.3 + ph * 9)); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore(); });
    /* le soleil, la lune */
    const pS = clamp(p * 2.2);
    trace(c, cercle(560, 410, 44, 64), pS, { epaisseur: 2, alpha: 0.45 * a, lueur: 10 });
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; trace(c, [[560 + Math.cos(an) * 58, 410 + Math.sin(an) * 58], [560 + Math.cos(an) * 76, 410 + Math.sin(an) * 76]], clamp(pS * 2 - 1), { epaisseur: 1.6, alpha: 0.38 * a, lueur: 4 }); }
    const lune = []; for (let i = 0; i <= 40; i++) { const an = mix(-Math.PI * 0.72, Math.PI * 0.72, i / 40); lune.push([1380 + Math.cos(an + Math.PI) * 34, 380 + Math.sin(an + Math.PI) * 34]); }
    const lune2 = []; for (let i = 0; i <= 40; i++) { const an = mix(Math.PI * 0.72, -Math.PI * 0.72, i / 40); lune2.push([1394 + Math.cos(an + Math.PI) * 27, 380 + Math.sin(an + Math.PI) * 30]); }
    trace(c, lune.concat(lune2), clamp(p * 2.2 - 0.3), { epaisseur: 2, alpha: 0.45 * a, lueur: 8 });
    /* la terre : une ligne de montagnes, la mer et ses vagues, un nuage d'orage et son éclair */
    trace(c, MONTS, clamp(p * 2 - 0.5), { epaisseur: 2, alpha: 0.45 * a, lueur: 4 });
    trace(c, [[1060, 700], [1620, 700]], clamp(p * 2 - 0.6), { epaisseur: 1.6, alpha: 0.4 * a, lueur: 3 });
    for (let r = 0; r < 3; r++) { const v = []; for (let x = 1100 + r * 30; x < 1600; x += 6) v.push([x, 722 + r * 24 + Math.sin(x / 26 + r) * 4]); trace(c, v, clamp(p * 2 - 0.8 - r * 0.1), { epaisseur: 1.3, alpha: 0.3 * a, lueur: 0 }); }
    const nuage = bezier([[880, 470], [850, 470], [845, 440], [875, 436], [870, 410], [910, 398], [925, 418], [940, 395], [985, 398], [990, 428], [1020, 425], [1030, 460], [1000, 470], [960, 470], [920, 470], [880, 470]], 10);
    trace(c, nuage, clamp(p * 2 - 0.4), { epaisseur: 1.8, alpha: 0.42 * a, lueur: 4 });
    trace(c, [[950, 474], [932, 516], [952, 516], [930, 566]], clamp(p * 2 - 0.9), { epaisseur: 2, alpha: 0.48 * a, lueur: 8 });
  }
  const tFinTert = tTertF + 2.0; /* Tertullien reste deux secondes après son dernier mot */
  F.scene({ id: 'm1-createur', t0: tPq + 0.3, t1: tFinTert, fonduEntree: 0.8, fonduFin: 0.5, dessine(c, s) {
    const t = s.t;
    const recul = lisse(entre(t, tTert, tTert + 1.0));
    const aW = lisse(entre(t, tCre, tCre + 0.6)) * (1 - 0.85 * recul);
    /* « Pourquoi ne peut-il y en avoir qu'un ? » : la question se pose, puis devient « le Créateur » */
    const q = lisse(entre(t, tPq + 0.3, tPq + 0.9)) * (1 - lisse(entre(t, tCre - 0.5, tCre)));
    texte(c, 'pourquoi un seul ?', 960, 190, { police: 'inter', poids: 500, taille: 64, couleur: ATT, lueur: 6, alpha: q });
    texte(c, 'le Créateur', 960, 190, { police: 'inter', poids: 500, taille: 64, couleur: COUL.creme, lueur: 14, prog: sortie(entre(t, tCre, tCre + 0.9)), alpha: aW });
    const eg = fenetre(t, tEgal, tEgal + 1.6, 0.4, 0.8);
    trace(c, [[300, YF], [1620, YF]], doux(entre(t, tParce, tCre + 0.6)), { epaisseur: 1.8 + eg, alpha: (0.55 + 0.4 * eg) * (1 - 0.8 * recul), lueur: 6 + 10 * eg });
    creation(c, t, 1 - 0.85 * recul);
    texte(c, 'SES CRÉATURES', 960, YF + 44, { police: 'mono', taille: 24, espace: 6, couleur: 'rgba(255,255,255,0.6)', alpha: lisse(entre(t, tCrea, tCrea + 0.6)) * (1 - 0.85 * recul) });
    /* les astres que les nations adoraient sont parmi les créatures : leurs signes viennent se poser sur eux et s'y fondent */
    const g = fenetre(t, tCrea + 0.2, tEgal + 0.6, 0.7, 1.0) * (1 - recul);
    if (g > 0) {
      const desc = sortie(entre(t, tCrea + 0.2, tCrea + 1.6));
      const fond = 1 - lisse(clamp((desc - 0.5) / 0.5));  /* chacun se fond dans l'astre qu'il désignait avant de le recouvrir */
      signe(c, 'disque', 560, mix(150, 410, desc), 40, 1, { alpha: 0.45 * g * fond });
      signe(c, 'croissant', 1380, mix(150, 380, desc), 30, 1, { alpha: 0.45 * g * fond });
      signe(c, 'ishtar', 1170, mix(130, 360, desc), 24, 1, { alpha: 0.45 * g * fond });
      signe(c, 'eclair', mix(1230, 960, desc), mix(140, 500, desc), 46, 1, { alpha: 0.45 * g * fond });
    }
    texte(c, 'TERTULLIEN · IIIᵉ SIÈCLE', 960, 372, { police: 'mono', taille: 24, espace: 6, couleur: COUL.creme, alpha: lisse(entre(t, tTertN, tTertN + 0.6)) });
  } });
  const CIT_TERT = { texte: '« Si Dieu n’est pas unique, il n’est pas Dieu. »', debut: 'Si Dieu n’est pas unique', apres: 189, ref: 'Tertullien, Contre Marcion I, 3 · Catéchisme 228', y: 470, taille: 50, largeur: 1400 };
  F.scene({ id: 'm1-tertullien', t0: tTertF - 3.2, t1: tFinTert, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) { F.citation(c, s.t, CIT_TERT); } });

  /* U6 · Jésus garde le Shema ; Marc 12:29 ; Paul écrit à Corinthe */
  const tScribe = Q('Quand un scribe'), tMarc = Q('selon l’Évangile de Marc'), tEcM = Q('Écoute, Israël', 203), tMarcF = FD('l’unique Seigneur', 205);
  const tPaul = Q('Et saint Paul'), tCor = Q('de Corinthe', 208), tRelit = Q('relit le Shema'), tCit8 = Q('pour nous il n’y a', 213);
  const CIT_MARC = { texte: '« Voici le premier : “Écoute, Israël : le Seigneur notre Dieu est l’unique Seigneur.” »', debut: 'Voici le premier', apres: 200, ref: 'Marc 12:29', y: 545, taille: 42, largeur: 1700 };
  const tFinMarc = tMarcF + 1.6;
  F.scene({ id: 'm1-jesus', t0: tFinTert, t1: tFinMarc, fonduEntree: 0.5, fonduFin: 0.6, dessine(c, s) {
    const t = s.t, k = lisse(entre(t, tEcM, tEcM + 0.5));
    C.shema(c, 960, 260, 120, doux(entre(t, tFinTert + 0.1, tFinTert + 1.2)), { sens: entre(t, tFinTert + 0.7, tFinTert + 1.7), couleur: k > 0.5 ? COUL.creme : COUL.blanc });
    texte(c, 'LE PREMIER DE TOUS LES COMMANDEMENTS ?', 960, 455, { police: 'mono', taille: 25, espace: 5, couleur: 'rgba(255,255,255,0.7)', alpha: fenetre(t, tScribe + 0.4, tMarc + 0.1, 0.6, 0.5) });
    CIT_MARC.alpha = lisse(entre(t, tMarc + 0.5, tMarc + 1.0));
    if (CIT_MARC.alpha > 0) F.citation(c, t, CIT_MARC);
  } });
  M1.CAM_CORINTHE = [620, 370, 1.15];
  F.scene({ id: 'm1-corinthe', t0: tFinMarc + 0.5, t1: tCit8 - 0.5, fonduEntree: 0.6, fonduFin: 0.5, dessine(c, s) {
    const t = s.t, cam = M1.CAM_CORINTHE, aC = lisse(entre(t, tFinMarc + 0.6, tFinMarc + 1.2));
    C.carte(c, t, { cam, alpha: 0.85, lieux: { corinthe: { accent: true, alpha: aC }, jerusalem: { alpha: 0.5 * aC } } });
    const [gx, gy] = scr(cam, [215, 178]);
    etiq(c, 'GRÈCE', gx, gy, { police: 'mono', taille: 24, espace: 6, couleur: 'rgba(255,255,255,0.6)', alpha: aC });
    etiq(c, 'SAINT PAUL · AUX CHRÉTIENS DE CORINTHE', 960, 452, { police: 'mono', taille: 24, espace: 6, couleur: COUL.creme, alpha: aC });
    const [cx, cy] = scr(cam, [306.6, 139.9]); lueur(c, cx, cy, 70, CREME_RGB, 0.3 * aC * (0.8 + 0.2 * Math.sin(t * 2)));
  } });

  /* U7 · 1 Corinthiens 8:6 : deux phrases parallèles, « un seul » en crème ;
     puis « un seul » demeure, et rejoint sa place dans le Credo */
  const T8 = 44, B8 = [250, 316, 450, 516];
  const L8 = [
    ligneCit('« pour nous il n’y a qu’un seul Dieu, le Père,', 'pour nous il n’y a', 213, B8[0], T8),
    ligneCit('de qui tout vient et pour qui nous sommes,', 'de qui tout vient', 215, B8[1], T8),
    ligneCit('et un seul Seigneur, Jésus Christ,', 'et un seul Seigneur', 218, B8[2], T8),
    ligneCit('par qui tout existe et par qui nous sommes. »', 'par qui tout existe', 221, B8[3], T8, '1 Corinthiens 8:6'),
  ];
  const tUn1 = Q('qu’un seul Dieu, le Père', 213), tUn2 = Q('un seul Seigneur', 218), tFils = Q('s’ouvre au mystère du Fils'), tCont = Q('elle continue de dire'), tUnSeul = Q('un seul', 229.5), tConf = Q('C’est elle que l’Église', 229), tFinCredo = FD('dans le Credo', 231);
  const TFIN = Math.min(tFinCredo + 0.15, 233.7); /* le titre « Un Nom donné » entre à 234,07 s */
  /* la place de « un seul » dans le Credo : x 960, y 400, taille 84 */
  function placeCredo(c) {
    c.save(); c.font = F.police(84, 'cormorant', 600); const L = c.measureText('Je crois en un seul Dieu').width, av = c.measureText('Je crois en ').width, w = c.measureText('un seul').width; c.restore();
    return 960 - L / 2 + av + w / 2;
  }
  F.scene({ id: 'm1-paul', t0: tCit8 - 0.1, t1: TFIN, fonduEntree: 0.5, fonduFin: 0.35, dessine(c, s) {
    const t = s.t;
    const part = lisse(entre(t, tCont, tCont + 0.9));                 /* la citation s'efface, « un seul » demeure */
    L8.forEach(o => { o.alpha = 1 - part; });
    /* quatre lignes, quatre appels : en addition de lumière, l'ombre douce d'une
       ligne n'assombrit pas sa voisine (le fond est noir) */
    if (part < 1) { c.save(); c.globalCompositeOperation = 'lighter'; L8.forEach(o => F.citation(c, t, o)); c.restore(); }
    const k1 = lisse(entre(t, tUn1, tUn1 + 0.4)), k2 = lisse(entre(t, tUn2, tUn2 + 0.4)), kF = lisse(entre(t, tFils + 0.2, tFils + 0.8));
    /* les deux « un seul » : leur place dans la citation */
    const b1 = boites(c, L8[0]), b2 = boites(c, L8[2]);
    c.save(); c.font = F.police(T8, 'literata', 400, true);
    const i1 = b1.findIndex(b => b.m === 'qu’un'), x1 = b1[i1].x + c.measureText('qu’').width, y1 = b1[i1].y;
    const i2 = b2.findIndex(b => b.m === 'un'), x2 = b2[i2].x, y2 = b2[i2].y;
    const wUS = c.measureText('un seul').width; c.restore();
    if (part < 1) {
      creme(c, L8[0], i1, 'un', k1, 'qu’'); creme(c, L8[0], i1 + 1, 'seul', k1);
      creme(c, L8[2], i2, 'un', k2); creme(c, L8[2], i2 + 1, 'seul', k2);
      creme(c, L8[2], i2 + 2, 'Seigneur,', kF * 0.85); creme(c, L8[2], i2 + 3, 'Jésus', kF * 0.85); creme(c, L8[2], i2 + 4, 'Christ,', kF * 0.85);
    }
    /* « un seul » : les deux se rejoignent au centre, puis vont à leur place dans le Credo */
    if (part > 0) {
      const va = doux(entre(t, tCont + 0.6, tUnSeul + 0.4)), monte = doux(entre(t, tUnSeul + 0.1, tUnSeul + 0.7));
      const xc = mix(960, placeCredo(c), monte), yc = mix(420, 400, monte), taille = mix(mix(T8, 70, va), 84, monte);
      const fond = 1 - lisse(entre(t, tUnSeul + 0.6, tUnSeul + 1.1));
      [[x1 + wUS / 2, y1], [x2 + wUS / 2, y2]].forEach(([x, y], i) => {
        const px = mix(x, xc, va), py = mix(y, yc, va);
        c.save(); c.globalAlpha *= (i === 0 ? 1 : 1 - lisse(entre(t, tCont + 0.5, tUnSeul))) * fond;
        c.font = monte > 0.5 ? F.police(taille, 'cormorant', 600) : F.police(taille, 'literata', 400, true); c.textAlign = 'center';
        c.fillStyle = COUL.creme; c.shadowColor = `rgba(${CREME_RGB},0.9)`; c.shadowBlur = 16; c.fillText('un seul', px, py); c.restore();
      });
      /* le Credo revient, à la place et à la taille de l'ouverture */
      const aCr = lisse(entre(t, tUnSeul + 0.35, tUnSeul + 0.9));
      if (aCr > 0) credo(c, 960, 400, 1, { alpha: aCr, creme: 0 });
    }
  } });
})();
