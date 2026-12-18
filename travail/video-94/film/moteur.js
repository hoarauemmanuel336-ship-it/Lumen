/* ════════════════════════════════════════════════════════════════════
   MOTEUR DU FILM · vidéo animée (skill video-animee)
   ════════════════════════════════════════════════════════════════════
   Le film est une fonction du temps : FILM.rendu(t) dessine l'image de
   l'instant t, sans dépendre de ce qui a été joué avant. Le lecteur
   l'appelle au fil de la voix, et l'IA l'appelle à n'importe quel instant
   pour regarder une image.

   Une scène : FILM.scene({ id, t0, t1, fondu, dessine(c, s) }).
   · t0, t1 : début et fin, en secondes de la voix ;
   · fondu : durée du fondu d'entrée et de sortie (0,6 s par défaut) ;
   · dessine(c, s) : c est le contexte 2D (1920 × 1080), s donne
       s.t (temps absolu), s.u (temps depuis t0), s.d (durée),
       s.a (opacité d'entrée-sortie, déjà appliquée), s.p (avancement 0→1).
   Les scènes qui se recouvrent se dessinent dans l'ordre d'ajout ; une
   scène peut se poser sur une autre (même une seule pour toute une partie,
   qui gère elle-même ses états).

   La zone des animations : y de 0 à 880. En dessous, la bande des
   sous-titres et la barre de lecture.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const W = 1920, H = 1080, ZONE = 880;
  const COUL = { noir: '#000', blanc: '#ffffff', creme: '#d3ae6a', attenue: 'rgba(255,255,255,0.42)', voile: 'rgba(255,255,255,0.16)' };
  const POL = {
    inter: '"Inter", system-ui, sans-serif',
    literata: '"Literata", Georgia, serif',
    cormorant: '"Cormorant Garamond", Georgia, serif',
    garamond: '"EB Garamond", Georgia, serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    hebreu: '"Frank Ruhl Libre", "Times New Roman", serif',
  };

  /* ── outils de temps ── */
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, x) => a + (b - a) * x;
  const lisse = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const doux = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const sortie = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  const elan = x => { x = clamp(x); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  /* fenêtre : 0 avant a, monte jusqu'à 1 en `entree` s, reste à 1 jusqu'à b, descend en `fin` s */
  const fenetre = (t, a, b, entree = 0.6, fin = 0.6) => {
    if (t < a || t > b + fin) return 0;
    return Math.min(lisse((t - a) / Math.max(1e-6, entree)), 1 - lisse((t - b) / Math.max(1e-6, fin)));
  };
  /* progression entre deux instants */
  const entre = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

  /* ── la voix : l'instant de chaque mot ── */
  let MOTS = [];
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const motsNorm = () => MOTS._n || (MOTS._n = MOTS.map(m => norm(m.m)));
  /* index du premier mot d'une suite de mots, à partir d'un instant */
  /* Les seuils « après N s » des parties ont été écrits sur les instants estimés
     de la voix ; les instants mesurés par l'alignement forcé les ont déplacés de
     quelques dixièmes, parfois de quelques secondes. REPERES garde les instants
     estimés, mot par mot : le seuil se lit sur eux, et la recherche donne l'instant
     mesuré du mot trouvé. */
  let REPERES = null;
  function cherche(phrase, apres = 0) {
    const n = motsNorm(), q = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i < n.length; i++) {
      if ((REPERES ? REPERES[i] : MOTS[i].t) < apres - 0.01) continue;
      let k = i, j = 0;
      while (j < q.length && k < n.length) { if (!n[k]) { k++; continue; } if (n[k] !== q[j]) break; j++; k++; }
      if (j === q.length) return i;
    }
    throw new Error('mot introuvable dans la voix : ' + phrase + ' (après ' + apres + ' s)');
  }
  /* instant où la voix commence à dire la phrase (début du premier mot) */
  const quand = (phrase, apres = 0) => MOTS[cherche(phrase, apres)].t;
  /* instant où la voix a fini de dire la phrase (fin du dernier mot) */
  function finDe(phrase, apres = 0) {
    const i = cherche(phrase, apres), q = phrase.split(/\s+/).map(norm).filter(Boolean), n = motsNorm();
    let k = i, j = 0; while (j < q.length) { if (n[k]) j++; k++; }
    return MOTS[k - 1].f;
  }

  /* ── dessin ── */
  function police(taille, nom = 'inter', poids = 400, italique = false) {
    return (italique ? 'italic ' : '') + poids + ' ' + taille + 'px ' + (POL[nom] || nom);
  }
  /* un texte, posé ou écrit lettre par lettre (o.prog de 0 à 1) */
  function texte(c, s, x, y, o = {}) {
    c.save();
    c.font = police(o.taille || 40, o.police || 'inter', o.poids || 400, o.italique);
    c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'alphabetic';
    if (o.espace) c.letterSpacing = o.espace + 'px';
    c.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    c.fillStyle = o.couleur || COUL.blanc;
    if (o.lueur) { c.shadowColor = o.couleurLueur || o.couleur || COUL.blanc; c.shadowBlur = o.lueur; }
    let t = String(s);
    if (o.prog != null && o.prog < 1) {
      const n = Math.floor(t.length * clamp(o.prog));
      /* le texte s'écrit à sa place définitive : on mesure le texte entier */
      const L = c.measureText(t).width;
      const x0 = o.align === 'left' ? x : o.align === 'right' ? x - L : x - L / 2;
      c.textAlign = 'left';
      c.fillText(t.slice(0, n), x0, y);
      if (n < t.length) { const fr = t.length * clamp(o.prog) - n; c.globalAlpha *= fr; c.fillText(t[n], x0 + c.measureText(t.slice(0, n)).width, y); }
    } else c.fillText(t, x, y);
    c.restore();
  }
  function largeur(c, s, o = {}) {
    c.save(); c.font = police(o.taille || 40, o.police || 'inter', o.poids || 400, o.italique);
    if (o.espace) c.letterSpacing = o.espace + 'px';
    const L = c.measureText(String(s)).width; c.restore(); return L;
  }
  /* coupe un texte en lignes d'une largeur donnée */
  function lignes(c, s, max, o = {}) {
    c.save(); c.font = police(o.taille || 40, o.police || 'inter', o.poids || 400, o.italique);
    /* on coupe aux seules espaces ordinaires : l'espace insécable garde « : ; ! ? » et les guillemets avec leur mot */
    const mots = String(s).split(/[ \t\n\r]+/), L = []; let cur = '';
    for (const m of mots) { const essai = cur ? cur + ' ' + m : m; if (c.measureText(essai).width > max && cur) { L.push(cur); cur = m; } else cur = essai; }
    if (cur) L.push(cur); c.restore(); return L;
  }
  /* lueur ronde, douce */
  function lueur(c, x, y, r, couleur = '255,255,255', force = 0.5) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${couleur},${force})`); g.addColorStop(0.35, `rgba(${couleur},${force * 0.35})`); g.addColorStop(1, `rgba(${couleur},0)`);
    c.save(); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
  }
  const CREME_RGB = '211,174,106';
  /* longueur d'une ligne brisée */
  function longueur(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
  /* trace une ligne brisée jusqu'à prog (0→1), avec sa lueur */
  function trace(c, pts, prog = 1, o = {}) {
    if (!pts || pts.length < 2 || prog <= 0) return;
    const L = pts._L || (pts._L = longueur(pts)), lim = L * clamp(prog);
    c.save();
    c.lineCap = o.cap || 'round'; c.lineJoin = 'round';
    c.strokeStyle = o.couleur || COUL.blanc; c.lineWidth = o.epaisseur || 3;
    c.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    if (o.pointille) c.setLineDash(o.pointille);
    if (o.lueur !== 0) { c.shadowColor = o.couleurLueur || o.couleur || COUL.blanc; c.shadowBlur = o.lueur || 12; }
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    let fait = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (fait + d >= lim) { const r = (lim - fait) / (d || 1); c.lineTo(mix(pts[i - 1][0], pts[i][0], r), mix(pts[i - 1][1], pts[i][1], r)); break; }
      c.lineTo(pts[i][0], pts[i][1]); fait += d;
    }
    if (o.ferme && prog >= 1) c.closePath();
    c.stroke();
    if (o.remplir && prog >= 1) { c.shadowBlur = 0; c.globalAlpha *= o.remplirAlpha == null ? 1 : o.remplirAlpha; c.fillStyle = o.remplir; c.fill(); }
    c.restore();
  }
  /* courbes de Bézier cubiques → ligne brisée : [[x0,y0],[c1],[c2],[x1,y1],[c1],[c2],[x2,y2]…] */
  function bezier(p, pas = 24) {
    const out = [p[0]];
    for (let i = 0; i + 3 < p.length; i += 3) {
      const [a, b, d, e] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
      for (let k = 1; k <= pas; k++) {
        const t = k / pas, u = 1 - t;
        out.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * d[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * d[1] + t * t * t * e[1]]);
      }
    }
    return out;
  }
  function cercle(cx, cy, r, n = 96, a0 = -Math.PI / 2) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI * 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
  /* caméra : centre (x, y) de la vue et zoom ; tout ce qui suit se dessine dans le monde */
  function camera(c, x, y, zoom = 1) { c.translate(W / 2, ZONE / 2); c.scale(zoom, zoom); c.translate(-x, -y); }

  /* ── une citation : affichée en entier avec sa référence, chaque mot
     s'éclaire quand la voix le prononce ── */
  function citation(c, t, o) {
    const taille = o.taille || 42, max = o.largeur || 1300, inter = o.interligne || taille * 1.42;
    const L = o._lignes || (o._lignes = lignes(c, o.texte, max, { police: 'literata', taille }));
    const i0 = o._i0 != null ? o._i0 : (o._i0 = cherche(o.debut || o.texte.split(/\s+/).slice(0, 4).join(' '), o.apres || 0));
    const hautTotal = L.length * inter + (o.ref ? inter * 0.9 : 0);
    const y0 = (o.y != null ? o.y : ZONE / 2) - hautTotal / 2 + taille;
    const x = o.x != null ? o.x : W / 2;
    const a = o.alpha == null ? 1 : o.alpha;
    /* ombre douce qui rend le texte lisible sur ce qui brille derrière */
    c.save(); c.globalAlpha *= a * 0.85;
    /* une ellipse aux bords fondus, qui s'éteint avant ses limites : aucun bord ne se voit sur un fond lumineux */
    const cyO = y0 + hautTotal / 2 - taille, ry = hautTotal / 2 + taille * 1.6, rx = max * 0.62;
    c.translate(x, cyO); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.6, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
    const n = motsNorm();
    let k = i0;
    c.save(); c.font = police(taille, 'literata', 400, o.italique !== false); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const g0 = c.globalAlpha; /* le fondu de la scène */
    L.forEach((ligne, li) => {
      const mots = ligne.split(' '); const lw = c.measureText(ligne).width; let xx = x - lw / 2; const yy = y0 + li * inter;
      for (const m of mots) {
        if (norm(m)) { while (k < n.length && !n[k]) k++; }
        const dit = norm(m) ? (k < MOTS.length && t >= MOTS[k].t) : true;
        const vient = norm(m) && k < MOTS.length ? lisse((t - MOTS[k].t) / 0.5) : 1;
        c.globalAlpha = g0 * a * (dit ? mix(0.5, 1, vient) : 0.5);
        c.fillStyle = dit ? COUL.blanc : COUL.blanc;
        /* la lueur salue le mot à l'instant où la voix le dit, puis s'éteint : une ombre floue par mot dit coûterait trop cher */
        if (dit && vient > 0 && vient < 1) { c.shadowColor = 'rgba(255,255,255,0.6)'; c.shadowBlur = 10 * Math.sin(vient * Math.PI); } else c.shadowBlur = 0;
        c.fillText(m, xx, yy); xx += c.measureText(m + ' ').width;
        if (norm(m)) k++;
      }
    });
    c.restore();
    if (o.ref) texte(c, o.ref, x, y0 + L.length * inter + inter * 0.35, { police: 'mono', taille: Math.max(24, Math.round(taille * 0.5)), couleur: COUL.creme, espace: 3, alpha: a });
  }

  /* ── titres de partie ── */
  const PARTIES = [];
  const SCENES = [];
  let DUREE = 0, FIN = 0;

  function rendu(c, t) {
    c.save();
    c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    /* deux passes : les scènes « dessus » (les titres des parties) se posent après toutes les
       autres, si bien qu'un titre couvre de son noir ce qui commence ou finit sous lui */
    for (const passe of [false, true]) for (const s of SCENES) {
      if (!!s.dessus !== passe) continue;
      const f = s.fondu == null ? 0.6 : s.fondu;
      if (t < s.t0 - 1e-6 || t > s.t1 + (s.fonduFin == null ? f : s.fonduFin)) continue;
      const a = fenetre(t, s.t0, s.t1, s.fonduEntree == null ? f : s.fonduEntree, s.fonduFin == null ? f : s.fonduFin);
      if (a <= 0.001) continue;
      c.save(); c.globalAlpha = a;
      try { s.dessine(c, { t, u: t - s.t0, d: s.t1 - s.t0, a, p: entre(t, s.t0, s.t1) }); }
      catch (e) { console.error('scène', s.id, e); }
      c.restore();
    }
    c.restore();
  }
  function scene(s) { SCENES.push(s); return s; }

  window.FILM = {
    W, H, ZONE, COUL, POL, CREME_RGB,
    clamp, mix, lisse, doux, sortie, elan, fenetre, entre,
    cherche, quand, finDe, police, texte, largeur, lignes, lueur, trace, bezier, cercle, longueur, camera, citation,
    scene, rendu, PARTIES, SCENES,
    get MOTS() { return MOTS; }, set MOTS(m) { MOTS = m; MOTS._n = null; },
    set REPERES(r) { REPERES = r; },
    get DUREE() { return DUREE; }, set DUREE(d) { DUREE = d; },
    get FIN() { return FIN; }, set FIN(d) { FIN = d; },
  };
})();
