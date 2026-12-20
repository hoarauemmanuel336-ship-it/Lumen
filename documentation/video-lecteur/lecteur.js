/* ════════════════════════════════════════════════════════════════════
   LECTEUR · barre de lecture, sous-titres, parties, plein écran
   ════════════════════════════════════════════════════════════════════
   L'horloge est celle de la voix. Après la dernière parole, le film
   continue quelques secondes sur son titre de fin et ses crédits : une
   horloge interne prend alors le relais de l'audio.
   La voix vit à côté de la page (même nom, .mp3) et se charge par
   morceaux, seulement quand on lance la lecture : le lecteur répond dès
   l'ouverture, sans attendre le son.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
(function () {
  const F = window.FILM;
  const $ = s => document.querySelector(s);
  const lect = $('#lecteur'), toile = $('#toile'), ctx = toile.getContext('2d');
  const voix = $('#voix'), st = $('#soustitres'), barre = $('#barre');
  /* une page faite pour être partagée seule porte sa voix en elle : décodée
     par morceaux en un fichier en mémoire, que la balise audio lit comme un
     vrai fichier */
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

  /* les pièces que le lecteur ajoute lui-même : le grand bouton de lecture,
     le signe d'attente, le message quand la voix ne vient pas, et l'avis de
     reprise ; ainsi une page plus ancienne les reçoit sans être refaite */
  const image = $('#image');
  const piece = (id, html, parent) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.innerHTML = html; (parent || image).appendChild(e); } return e; };
  const grand = piece('grand-lire', '<button type="button" aria-label="Lancer la vidéo"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>');
  const attente = piece('attente', '<i></i>');
  const erreur = piece('erreur', '<button type="button">La voix n’a pas pu se charger.<br>Toucher pour réessayer</button>');
  const reprise = piece('reprise', '<span></span><button type="button">Revenir au début</button>');

  /* ── les sous-titres : la phrase que la voix est en train de dire,
     coupée aux virgules quand elle est longue. Ils se font sur le texte
     affiché de l'audio de la vue (contenu/audios/<nom>.json, servi à
     /audios/<nom>.json), quand la page le nomme par F.TEXTE_URL ou le porte
     dans F.TEXTE : chaque citation de la Bible y est en italique et sa
     référence en gras après elle, comme sous le lecteur des audios. La voix
     ne dit pas la référence : elle prend l'instant du dernier mot de la
     citation, si bien que rien ne se décale. Sans ce texte, les sous-titres
     prennent les mots de la voix (F.MOTS), sans style. Les instants du texte
     affiché sont ceux de la voix : ils passent par versVoix quand la voix a
     été recalée (F.VOIX_T). ── */
  let PHR = [], ST_VOIX = false;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function phrases(M) {
    const R = []; let cur = [];
    const pousse = () => {
      if (!cur.length) return;
      const x = cur.map(i => { const w = esc(M[i].m); return M[i].s === 'r' ? '<b>' + w + '</b>' : M[i].s === 'i' ? '<i>' + w + '</i>' : w; })
        .join(' ').replace(/<\/i> <i>/g, ' ');
      R.push({ t: M[cur[0]].t, f: M[cur[cur.length - 1]].f, x, n: cur.map(i => M[i].m).join(' ').length }); cur = [];
    };
    for (let i = 0; i < M.length; i++) {
      cur.push(i);
      const m = M[i].m, n = cur.length, suivant = M[i + 1];
      const finPhrase = /[.!?]["»”]?$|[.!?]\s*»?\.?$/.test(m) || /^»\.?$/.test(m) && /[.!?]/.test(M[i - 1] ? M[i - 1].m : '');
      const pause = suivant && suivant.t - M[i].f > 0.35;
      /* on ne coupe pas après un trait d'union ni après un petit mot qui appelle la suite */
      const coupable = !/-$/.test(m) && !/^(le|la|les|l’|de|du|des|d’|un|une|et|à|au|aux|en|que|qui|ne|ce|se|son|sa|ses|sur|par|pour|dans)$/i.test(m);
      if (coupable && ((finPhrase && n >= 3) || (n >= 16 && /[,;:]$/.test(m)) || n >= 22 || (pause && n >= 6))) {
        /* un guillemet ou une ponctuation qui ferme, et la référence d'une
           citation, restent avec la phrase qu'ils ferment */
        while (M[i + 1] && (M[i + 1].s === 'r' || !/[\p{L}\p{N}]/u.test(M[i + 1].m) && !/^[«“]/.test(M[i + 1].m))) cur.push(++i);
        /* un guillemet qui ouvre part avec la phrase qu'il ouvre */
        const ouvre = []; while (cur.length > 1 && /^[«“]$/.test(M[cur[cur.length - 1]].m)) ouvre.unshift(cur.pop());
        pousse(); cur = ouvre;
      }
    }
    pousse();
    /* un sous-titre reste au moins le temps d'être lu */
    for (let k = 0; k < R.length; k++) { const p = R[k]; const min = 1.2 + p.n * 0.045; const lim = R[k + 1] ? R[k + 1].t : p.f + 2; p.fin = Math.min(Math.max(p.f + 0.25, p.t + min), lim); }
    return R;
  }
  /* le texte affiché : [instant, mot, style] par mot ; un mot finit où commence le suivant */
  function depuisTexte(L) {
    const M = (L || []).filter(w => Array.isArray(w) && w.length >= 2).map((w, i, a) => ({ t: +w[0], m: String(w[1]), s: w[2] || '', f: a[i + 1] ? +a[i + 1][0] : +w[0] + 0.6 }));
    if (!M.length) return false;
    PHR = phrases(M); ST_VOIX = true; stVu = null; return true;
  }
  let stVu = '';
  PHR = phrases(F.MOTS || []);
  if (!(F.TEXTE && depuisTexte(F.TEXTE)) && F.TEXTE_URL) {
    fetch(F.TEXTE_URL).then(r => r.ok ? r.json() : null).then(d => { if (d) depuisTexte(d.mots || d); }).catch(() => {});
  }
  function sousTitre(t) {
    let x = '';
    const tt = ST_VOIX ? versVoix(t) : t;
    if (!affiche) for (const p of PHR) { if (tt >= p.t - 0.05 && tt <= p.fin) { x = p.x; break; } if (p.t > tt) break; }
    x = x.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    /* une seule pièce dans la bande des sous-titres, qui est une boîte flexible : l'italique et le gras restent dans la ligne */
    if (x !== stVu) { st.innerHTML = x ? '<span>' + x + '</span>' : ''; stVu = x; }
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
  /* la position voulue tant que la voix n'a pas encore son fichier : on peut
     se déplacer dans le film avant que le son soit là */
  let cible = null;
  /* la place que montre la piste pendant qu'on la glisse (voir « la barre ») */
  let apercu = null;
  const enGlisse = () => apercu !== null;
  function maintenant() {
    if (apercu !== null) return apercu;
    if (virtuel) return Math.min(DUREE, virtuel.t0 + (enLecture() ? (performance.now() - virtuel.depart) / 1000 : 0));
    if (cible !== null) return cible;
    return versFilm(voix.currentTime || 0);
  }
  /* la voix ne se demande qu'à la première lecture : sur un téléphone, ouvrir
     la page ne télécharge pas les 20 Mo du son */
  let voixDemandee = false;
  function demandeVoix() {
    if (voixDemandee) return;
    voixDemandee = true;
    if (voix.preload === 'none') { voix.preload = 'auto'; voix.load(); }
  }
  function placeVoix(t) {
    const v = Math.max(0, versVoix(t));
    if (voix.readyState >= 1) { voix.currentTime = v; cible = null; }
    else cible = t;
  }
  /* la place voulue se pose dès que la voix connaît sa durée ; une durée
     qui change en cours de route (fichier lu par morceaux) redessine */
  const surDuree = () => { if (cible !== null && voix.readyState >= 1) { const t = cible; cible = null; voix.currentTime = Math.max(0, versVoix(t)); } if (!enGlisse()) dessine(); };
  voix.addEventListener('loadedmetadata', surDuree);
  voix.addEventListener('durationchange', surDuree);

  let pause = true, affiche = true;
  const enLecture = () => !pause;
  function lance() {
    demandeVoix();
    const p = voix.play();
    if (p) p.catch(e => {
      /* lecture refusée par le navigateur (rare : elle part toujours d'un geste) */
      if (e && e.name === 'NotAllowedError') arrete();
    });
  }
  function va(t) {
    t = F.clamp(t, 0, DUREE);
    sonBouge = performance.now();
    affiche = false; montreReprise(false);
    if (t < DUREE_VOIX - 0.05) { virtuel = null; placeVoix(t); if (!pause) lance(); }
    else { voix.pause(); cible = null; virtuel = { depart: performance.now(), t0: t }; }
    dessine(); garde(); session();
  }
  function joue() {
    sonBouge = performance.now();
    pause = false; affiche = false; lect.classList.add('lit', 'parti');
    if (maintenant() >= DUREE - 0.05) va(0);
    if (virtuel) virtuel = { depart: performance.now(), t0: virtuel.t0 }; else lance();
    veille(true); etatAttente(); reveille(); boucle(); session();
  }
  function arrete() { const t = maintenant(); pause = true; lect.classList.remove('lit'); if (virtuel) virtuel = { depart: performance.now(), t0: t }; voix.pause(); veille(false); etatAttente(); reveille(); dessine(); garde(); session(); }
  voix.addEventListener('ended', () => { if (!pause) virtuel = { depart: performance.now(), t0: DUREE_VOIX }; });
  /* La voix peut s'arrêter ou repartir sans le lecteur : un appel, des
     écouteurs retirés, les commandes du téléphone qui vont droit à la voix.
     Le lecteur suit alors son état, sauf pour une pause qu'il a lui-même
     demandée (il est déjà à l'arrêt, ou passé sur son horloge de fin) et à
     la fin de la voix, où le film continue sur son générique. Un événement
     en retard sur un état déjà changé ne compte pas. */
  voix.addEventListener('pause', () => {
    if (pause || virtuel || voix.ended || !voix.paused) return;
    arrete();
  });
  voix.addEventListener('play', () => {
    if (!pause || voix.paused) return;
    virtuel = null; cible = null;
    pause = false; affiche = false; montreReprise(false); lect.classList.add('lit', 'parti');
    veille(true); etatAttente(); reveille(); boucle(); session();
  });

  /* ── l'attente et l'erreur : le spectateur voit que la voix arrive, ou
     qu'elle n'a pas pu venir, au lieu d'un film figé ── */
  /* le signe d'attente se règle sur la voix elle-même : il paraît quand elle
     devrait avancer et n'avance plus depuis un instant, et s'efface dès
     qu'elle repart. Les états que donne le navigateur (readyState, waiting)
     restent parfois en retard sur le son, surtout après un saut dans le film :
     le rond tournait alors pendant que la voix parlait. */
  let enErreur = false, dernierSon = -1, sonBouge = 0;
  function etatAttente() {
    const now = performance.now(), ct = voix.currentTime;
    if (ct !== dernierSon) { dernierSon = ct; sonBouge = now; }
    const doitAvancer = !pause && !virtuel && !enErreur && !voix.ended;
    lect.classList.toggle('attend', doitAvancer && now - sonBouge > 450);
  }
  ['waiting', 'seeking', 'stalled', 'loadstart', 'playing', 'seeked', 'pause', 'timeupdate'].forEach(e => voix.addEventListener(e, etatAttente));
  voix.addEventListener('playing', () => { enErreur = false; lect.classList.remove('erreur'); });
  voix.addEventListener('error', () => {
    if (!voixDemandee && !voix.src.startsWith('blob:')) return;
    enErreur = true; lect.classList.add('erreur'); lect.classList.remove('attend');
    pause = true; lect.classList.remove('lit'); veille(false); reveille();
  });
  erreur.querySelector('button').addEventListener('click', ev => {
    ev.stopPropagation();
    const t = maintenant();
    enErreur = false; lect.classList.remove('erreur');
    voix.load(); cible = t; joue();
  });

  /* ── les parties ── */
  const P = F.PARTIES;
  function partieA(t) { let k = 0; for (let i = 0; i < P.length; i++) if (t >= P[i].t - 0.01) k = i; return k; }
  function marques() {
    const m = $('#marques'); m.innerHTML = '';
    P.forEach((p, i) => { if (i === 0) return; const d = document.createElement('i'); d.style.left = (p.t / DUREE * 100) + '%'; m.appendChild(d); });
  }
  const mmss = t => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

  /* ── l'image ── */
  /* à l'ouverture, le film commence dans le noir : on montre à la place une
     image qui le présente (F.AFFICHE, l'instant choisi pour elle, sinon le
     titre de la première partie), sous le grand bouton de lecture */
  const AFFICHE = typeof F.AFFICHE === 'number' ? F.AFFICHE : (P[1] ? P[1].t + 2.5 : 0);
  function taille() {
    const r = toile.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
    const hb = barre.offsetHeight + 'px';
    if (lect.style.getPropertyValue('--barre') !== hb) lect.style.setProperty('--barre', hb);
  }
  function dessine() {
    const t = maintenant();
    taille();
    F.rendu(ctx, affiche ? AFFICHE : t);
    sousTitre(t);
    rempli.style.width = (t / DUREE * 100) + '%';
    temps.textContent = mmss(t) + ' / ' + mmss(DUREE);
    const k = partieA(t); if (nomPartie.textContent !== P[k].nom) nomPartie.textContent = P[k].nom;
    lect.classList.toggle('affiche', affiche);
    etatAttente();
    if (!pause && !enGlisse() && t >= DUREE - 0.01) { arrete(); oublie(); }
  }
  let enBoucle = false;
  function boucle() { if (enBoucle) return; enBoucle = true; const pas = () => { dessine(); if (!pause) requestAnimationFrame(pas); else enBoucle = false; }; requestAnimationFrame(pas); }

  /* ── la barre ── */
  const bascule = () => pause ? joue() : arrete();
  $('#b-lire').addEventListener('click', bascule);
  grand.querySelector('button').addEventListener('click', ev => { ev.stopPropagation(); joue(); });
  /* sur un écran tactile, quand la barre est cachée, le premier toucher la
     fait revenir sans arrêter le film ; un toucher suivant met en pause */
  let barreCachee = false;
  toile.addEventListener('pointerdown', ev => { barreCachee = (ev.pointerType === 'touch' || ev.pointerType === 'pen') && !pause && !lect.classList.contains('actif'); }, { passive: true });
  toile.addEventListener('click', () => {
    if (barreCachee) { barreCachee = false; reveille(); return; }
    bascule();
  });
  $('#b-prec').addEventListener('click', () => { const t = maintenant(), k = partieA(t); va(t - P[k].t > 2 || k === 0 ? P[k].t : P[k - 1].t); });
  $('#b-suiv').addEventListener('click', () => { const k = partieA(maintenant()); if (k + 1 < P.length) va(P[k + 1].t); });
  $('#b-st').addEventListener('click', () => { lect.classList.toggle('sans-st'); $('#b-st').classList.toggle('off'); });

  /* ── le plein écran ── le vrai quand le navigateur le permet ; sur
     l'iPhone, qui ne le donne qu'aux vidéos natives, la page remplit
     elle-même l'écran (classe « plein ») */
  const pleinNatif = () => document.fullscreenElement || document.webkitFullscreenElement;
  const peutNatif = !!(lect.requestFullscreen || lect.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function pleinEcran(oui) {
    document.documentElement.classList.toggle('plein', oui);
    $('#b-plein').setAttribute('aria-label', oui ? 'Quitter le plein écran' : 'Plein écran');
    setTimeout(dessine, 60);
  }
  $('#b-plein').addEventListener('click', async () => {
    if (pleinNatif()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (document.documentElement.classList.contains('plein')) { pleinEcran(false); return; }
    if (peutNatif) {
      try {
        await (lect.requestFullscreen || lect.webkitRequestFullscreen).call(lect);
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        return;
      } catch (_) {}
    }
    pleinEcran(true);
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, () => { $('#b-plein').setAttribute('aria-label', pleinNatif() ? 'Quitter le plein écran' : 'Plein écran'); setTimeout(dessine, 60); }));
  window.addEventListener('resize', () => setTimeout(dessine, 30));
  function positionLigne(ev) { const r = ligne.getBoundingClientRect(); return F.clamp(((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) / r.width) * DUREE; }
  /* En glissant sur la piste, l'image et le temps suivent le doigt
     (« apercu ») ; la voix ne se déplace qu'au lâcher, comme sur la page
     des audios : un saut de voix à chaque mouvement la ferait recharger
     sans fin. */
  ligne.addEventListener('pointerdown', ev => { ligne.setPointerCapture(ev.pointerId); apercu = positionLigne(ev); dessine(); });
  ligne.addEventListener('pointermove', ev => {
    const t = positionLigne(ev); const r = ligne.getBoundingClientRect();
    /* sur l'un des traits des parties, la bulle dit le nom de la partie ;
       ailleurs, le temps de l'endroit visé (Emmanuel : le nom du chapitre
       sur ses traits, sinon le temps) */
    let k = -1, m = 7; P.forEach((p, i) => { if (i === 0) return; const e = Math.abs(t - p.t) / DUREE * r.width; if (e <= m) { m = e; k = i; } });
    bulle.textContent = k > 0 ? P[k].nom : mmss(t); bulle.style.left = (((k > 0 ? P[k].t : t) / DUREE) * r.width) + 'px'; bulle.classList.add('vu');
    if (enGlisse()) { apercu = t; dessine(); }
  });
  ligne.addEventListener('pointerup', ev => { if (enGlisse()) { apercu = null; va(positionLigne(ev)); } bulle.classList.remove('vu'); });
  ligne.addEventListener('pointercancel', () => { if (enGlisse()) { apercu = null; dessine(); } bulle.classList.remove('vu'); });
  ligne.addEventListener('pointerleave', () => bulle.classList.remove('vu'));
  document.addEventListener('keydown', ev => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.code === 'Space' || ev.code === 'KeyK') { ev.preventDefault(); bascule(); }
    if (ev.code === 'ArrowRight') { ev.preventDefault(); va(maintenant() + 5); }
    if (ev.code === 'ArrowLeft') { ev.preventDefault(); va(maintenant() - 5); }
    if (ev.code === 'KeyF') $('#b-plein').click();
    if (ev.code === 'Escape' && document.documentElement.classList.contains('plein')) pleinEcran(false);
  });
  /* la barre s'efface pendant la lecture après un instant d'immobilité */
  let minuteur = 0;
  function reveille() { lect.classList.add('actif'); clearTimeout(minuteur); if (!pause) minuteur = setTimeout(() => lect.classList.remove('actif'), 2600); }
  ['pointermove', 'pointerdown', 'keydown'].forEach(e => lect.addEventListener(e, reveille, { passive: true }));

  /* ── l'écran reste allumé pendant la lecture ── sans quoi le téléphone se
     met en veille au milieu du film, faute qu'on le touche */
  let verrou = null;
  async function veille(garder) {
    try {
      if (garder && !verrou && navigator.wakeLock && document.visibilityState === 'visible') {
        verrou = await navigator.wakeLock.request('screen');
        verrou.addEventListener('release', () => { verrou = null; });
      } else if (!garder && verrou) { const v = verrou; verrou = null; await v.release(); }
    } catch (_) { verrou = null; }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !pause) { veille(true); dessine(); } });

  /* ── l'écran verrouillé et le centre de contrôle montrent le titre et
     les commandes du film ── */
  function session() {
    const ms = navigator.mediaSession;
    if (!ms) return;
    try {
      ms.playbackState = pause ? 'paused' : 'playing';
      if (ms.setPositionState && !virtuel) ms.setPositionState({ duration: DUREE, position: F.clamp(maintenant(), 0, DUREE), playbackRate: 1 });
    } catch (_) {}
  }
  if (navigator.mediaSession) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: document.title, artist: 'Lumen Veritatis', album: 'Étude · La foi catholique' });
      const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (_) {} };
      h('play', () => joue()); h('pause', () => arrete());
      h('seekbackward', d => va(maintenant() - ((d && d.seekOffset) || 10)));
      h('seekforward', d => va(maintenant() + ((d && d.seekOffset) || 10)));
      h('seekto', d => { if (d && typeof d.seekTime === 'number') va(d.seekTime); });
      h('previoustrack', () => $('#b-prec').click()); h('nexttrack', () => $('#b-suiv').click());
    } catch (_) {}
  }

  /* ── la reprise ── on retrouve le film là où on l'avait laissé (sur cet
     appareil), avec « Revenir au début » à portée pendant quelques secondes ;
     un film vu jusqu'au bout repart du début */
  const CLE = 'lv-video:' + location.pathname;
  const lit = () => { try { return Number(localStorage.getItem(CLE)) || 0; } catch (_) { return 0; } };
  let dernier = 0;
  function garde(force) {
    const t = maintenant();
    if (affiche || (!force && Math.abs(t - dernier) < 4)) return;
    dernier = t;
    try { if (t > 15 && t < DUREE - 20) localStorage.setItem(CLE, String(Math.round(t))); else localStorage.removeItem(CLE); } catch (_) {}
  }
  function oublie() { try { localStorage.removeItem(CLE); } catch (_) {} }
  setInterval(() => { if (!pause) garde(); }, 5000);
  window.addEventListener('pagehide', () => garde(true));
  let minuteurReprise = 0;
  function montreReprise(oui, t) {
    clearTimeout(minuteurReprise);
    lect.classList.toggle('reprend', !!oui);
    if (oui) { reprise.querySelector('span').textContent = 'Reprise à ' + mmss(t); minuteurReprise = setTimeout(() => lect.classList.remove('reprend'), 9000); }
  }
  /* revenir au début avant d'avoir lancé le film rend aussi son image d'ouverture */
  reprise.querySelector('button').addEventListener('click', ev => {
    ev.stopPropagation(); oublie(); va(0); montreReprise(false);
    if (!lect.classList.contains('parti')) { affiche = true; dessine(); }
  });
  const repriseA = lit();

  marques();
  /* l'IA regarde un instant précis : FILM.montre(t) */
  F.montre = t => { arrete(); va(t); };
  /* le canevas ne demande ses polices qu'en dessinant : on les charge toutes
     d'avance, pour que la première image soit déjà dans les bonnes polices */
  F.polices = Promise.all([...document.fonts].map(f => f.load().catch(() => null))).then(() => document.fonts.ready);
  F.polices.then(() => { lect.classList.add('pret'); dessine(); });
  if (repriseA > 15 && repriseA < DUREE - 20) {
    affiche = false; cible = repriseA; dessine(); montreReprise(true, repriseA);
  }
  dessine(); reveille();
})();
