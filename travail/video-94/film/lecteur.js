/* ════════════════════════════════════════════════════════════════════
   LECTEUR · barre de lecture, sous-titres, parties, plein écran
   ════════════════════════════════════════════════════════════════════
   L'horloge est celle de la voix. Après la dernière parole, le film
   continue quelques secondes sur son titre de fin et ses crédits : une
   horloge interne prend alors le relais de l'audio.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const $ = s => document.querySelector(s);
  const lect = $('#lecteur'), toile = $('#toile'), ctx = toile.getContext('2d');
  const voix = $('#voix'), st = $('#soustitres'), barre = $('#barre');
  /* la voix intégrée : décodée par morceaux en un fichier en mémoire, que la balise
     audio lit comme un vrai fichier (chargement rapide, déplacement immédiat) */
  const donnees = document.getElementById('voix-donnees');
  if (donnees) {
    const b = donnees.textContent.replace(/\s+/g, ''), morceaux = [], pas = 1 << 20;
    for (let i = 0; i < b.length; i += pas) {
      const s = atob(b.slice(i, i + pas)), u = new Uint8Array(s.length);
      for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k);
      morceaux.push(u);
    }
    donnees.remove();
    voix.src = URL.createObjectURL(new Blob(morceaux, { type: 'audio/mpeg' }));
    voix.load();
  }
  const ligne = $('#ligne'), rempli = $('#rempli'), bulle = $('#bulle');
  const temps = $('#temps'), nomPartie = $('#partie');

  /* ── les sous-titres : la phrase que la voix est en train de dire,
     coupée aux virgules quand elle est longue ── */
  const PHR = [];
  (function () {
    const M = F.MOTS; let cur = [];
    const pousse = () => { if (cur.length) { PHR.push({ t: M[cur[0]].t, f: M[cur[cur.length - 1]].f, x: cur.map(i => M[i].m).join(' ') }); cur = []; } };
    for (let i = 0; i < M.length; i++) {
      cur.push(i);
      const m = M[i].m, n = cur.length, suivant = M[i + 1];
      const finPhrase = /[.!?]["»”]?$|[.!?]\s*»?\.?$/.test(m) || /^»\.?$/.test(m) && /[.!?]/.test(M[i - 1] ? M[i - 1].m : '');
      const pause = suivant && suivant.t - M[i].f > 0.35;
      /* on ne coupe pas après un trait d'union ni après un petit mot qui appelle la suite */
      const coupable = !/-$/.test(m) && !/^(le|la|les|l’|de|du|des|d’|un|une|et|à|au|aux|en|que|qui|ne|ce|se|son|sa|ses|sur|par|pour|dans)$/i.test(m);
      if (coupable && ((finPhrase && n >= 3) || (n >= 16 && /[,;:]$/.test(m)) || n >= 22 || (pause && n >= 6))) {
        /* un guillemet ou une ponctuation qui ferme reste avec la phrase qu'il ferme */
        while (M[i + 1] && !/[\p{L}\p{N}]/u.test(M[i + 1].m) && !/^[«“]/.test(M[i + 1].m)) cur.push(++i);
        /* un guillemet qui ouvre part avec la phrase qu'il ouvre */
        const ouvre = []; while (cur.length > 1 && /^[«“]$/.test(M[cur[cur.length - 1]].m)) ouvre.unshift(cur.pop());
        pousse(); cur = ouvre;
      }
    }
    pousse();
    /* un sous-titre reste au moins le temps d'être lu */
    for (let k = 0; k < PHR.length; k++) { const p = PHR[k]; const min = 1.2 + p.x.length * 0.045; const lim = PHR[k + 1] ? PHR[k + 1].t : p.f + 2; p.fin = Math.min(Math.max(p.f + 0.25, p.t + min), lim); }
  })();
  let stVu = '';
  function sousTitre(t) {
    let x = '';
    for (const p of PHR) { if (t >= p.t - 0.05 && t <= p.fin) { x = p.x; break; } if (p.t > t) break; }
    x = x.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    if (x !== stVu) { st.textContent = x; stVu = x; }
  }

  /* ── l'horloge ── */
  const DUREE_VOIX = F.DUREE, DUREE = F.FIN;
  let virtuel = null; /* { depart: performance.now(), t0 } après la fin de l'audio */
  /* L'horloge du film et celle de la voix. Le film est composé sur une prise de
     la voix ; quand la voix est régénérée, ses mots tombent un peu plus tôt ou
     plus tard. F.VOIX_T donne l'instant mesuré de chaque mot dans la voix jouée,
     F.MOTS son instant dans le film : entre deux mots, l'horloge du film suit la
     voix en ligne droite. Ainsi chaque scène reste calée sans être réécrite. */
  const TF = (F.MOTS || []).map(m => m.t), TV = F.VOIX_T || null;
  function conv(t, de, vers) {
    if (!TV || !de.length) return t;
    if (t <= de[0]) return t - de[0] + vers[0];
    const n = de.length - 1;
    if (t >= de[n]) return t - de[n] + vers[n];
    let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (de[m] <= t) a = m; else b = m; }
    const u = de[b] > de[a] ? (t - de[a]) / (de[b] - de[a]) : 0;
    return vers[a] + u * (vers[b] - vers[a]);
  }
  const versFilm = t => conv(t, TV || [], TF), versVoix = t => conv(t, TF, TV || []);
  F.versFilm = versFilm;
  function maintenant() {
    if (virtuel) return Math.min(DUREE, virtuel.t0 + (enLecture() ? (performance.now() - virtuel.depart) / 1000 : 0));
    return versFilm(voix.currentTime || 0);
  }
  let pause = true;
  const enLecture = () => !pause;
  function va(t) {
    t = F.clamp(t, 0, DUREE);
    if (t < DUREE_VOIX - 0.05) { virtuel = null; voix.currentTime = Math.max(0, versVoix(t)); if (!pause) voix.play().catch(() => {}); }
    else { voix.pause(); virtuel = { depart: performance.now(), t0: t }; }
    dessine();
  }
  function joue() {
    pause = false; lect.classList.add('lit');
    if (maintenant() >= DUREE - 0.05) va(0);
    if (virtuel) virtuel = { depart: performance.now(), t0: virtuel.t0 }; else voix.play().catch(() => {});
    reveille(); boucle();
  }
  function arrete() { const t = maintenant(); pause = true; lect.classList.remove('lit'); if (virtuel) virtuel = { depart: performance.now(), t0: t }; voix.pause(); reveille(); dessine(); }
  voix.addEventListener('ended', () => { if (!pause) virtuel = { depart: performance.now(), t0: DUREE_VOIX }; });

  /* ── les parties ── */
  const P = F.PARTIES;
  function partieA(t) { let k = 0; for (let i = 0; i < P.length; i++) if (t >= P[i].t - 0.01) k = i; return k; }
  function marques() {
    const m = $('#marques'); m.innerHTML = '';
    P.forEach((p, i) => { if (i === 0) return; const d = document.createElement('i'); d.style.left = (p.t / DUREE * 100) + '%'; m.appendChild(d); });
  }
  const mmss = t => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

  /* ── l'image ── */
  function taille() {
    const r = toile.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
  }
  function dessine() {
    const t = maintenant();
    taille();
    F.rendu(ctx, t);
    sousTitre(t);
    rempli.style.width = (t / DUREE * 100) + '%';
    temps.textContent = mmss(t) + ' / ' + mmss(DUREE);
    const k = partieA(t); if (nomPartie.textContent !== P[k].nom) nomPartie.textContent = P[k].nom;
    if (!pause && t >= DUREE - 0.01) arrete();
  }
  let enBoucle = false;
  function boucle() { if (enBoucle) return; enBoucle = true; const pas = () => { dessine(); if (!pause) requestAnimationFrame(pas); else enBoucle = false; }; requestAnimationFrame(pas); }

  /* ── la barre ── */
  $('#b-lire').addEventListener('click', () => pause ? joue() : arrete());
  toile.addEventListener('click', () => pause ? joue() : arrete());
  $('#b-prec').addEventListener('click', () => { const t = maintenant(), k = partieA(t); va(t - P[k].t > 2 || k === 0 ? P[k].t : P[k - 1].t); });
  $('#b-suiv').addEventListener('click', () => { const k = partieA(maintenant()); if (k + 1 < P.length) va(P[k + 1].t); });
  $('#b-st').addEventListener('click', () => { lect.classList.toggle('sans-st'); $('#b-st').classList.toggle('off'); });
  $('#b-plein').addEventListener('click', async () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    try { await (lect.requestFullscreen || lect.webkitRequestFullscreen).call(lect); if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (_) {}
  });
  document.addEventListener('fullscreenchange', () => setTimeout(dessine, 60));
  window.addEventListener('resize', () => setTimeout(dessine, 30));
  function positionLigne(ev) { const r = ligne.getBoundingClientRect(); return F.clamp(((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) / r.width) * DUREE; }
  let glisse = false;
  ligne.addEventListener('pointerdown', ev => { glisse = true; ligne.setPointerCapture(ev.pointerId); va(positionLigne(ev)); });
  ligne.addEventListener('pointermove', ev => {
    const t = positionLigne(ev); const r = ligne.getBoundingClientRect();
    bulle.textContent = P[partieA(t)].nom + ' · ' + mmss(t); bulle.style.left = ((t / DUREE) * r.width) + 'px'; bulle.classList.add('vu');
    if (glisse) va(t);
  });
  ligne.addEventListener('pointerup', () => { glisse = false; });
  ligne.addEventListener('pointerleave', () => bulle.classList.remove('vu'));
  document.addEventListener('keydown', ev => {
    if (ev.code === 'Space') { ev.preventDefault(); pause ? joue() : arrete(); }
    if (ev.code === 'ArrowRight') va(maintenant() + 5);
    if (ev.code === 'ArrowLeft') va(maintenant() - 5);
  });
  /* la barre s'efface pendant la lecture après un instant d'immobilité */
  let minuteur = 0;
  function reveille() { lect.classList.add('actif'); clearTimeout(minuteur); if (!pause) minuteur = setTimeout(() => lect.classList.remove('actif'), 2600); }
  ['pointermove', 'pointerdown', 'touchstart', 'keydown'].forEach(e => lect.addEventListener(e, reveille, { passive: true }));

  marques();
  /* l'IA regarde un instant précis : FILM.montre(t) */
  F.montre = t => { arrete(); va(t); };
  /* le canevas ne demande ses polices qu'en dessinant : on les charge toutes
     d'avance, pour que la première image soit déjà dans les bonnes polices */
  F.polices = Promise.all([...document.fonts].map(f => f.load().catch(() => null))).then(() => document.fonts.ready);
  F.polices.then(() => { lect.classList.add('pret'); dessine(); });
  dessine(); reveille();
})();
