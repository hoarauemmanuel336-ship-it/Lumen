  /* ───────── Firebase : compte et synchronisation des notes ───────── */
  var FB = false;
  var auth = null, db = null, UID = null, MAIL = '';
  function lvInitFB(){
    if (FB || typeof firebase === 'undefined') return;
    try {
      if (!firebase.apps.length) firebase.initializeApp({
        apiKey: 'AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA',
        authDomain: 'lumen-veritatis.firebaseapp.com',
        projectId: 'lumen-veritatis',
        storageBucket: 'lumen-veritatis.firebasestorage.app',
        messagingSenderId: '195902823875',
        appId: '1:195902823875:web:a8be1f216a5ae1d945f176'
      });
      auth = firebase.auth();
      db = firebase.firestore();
      FB = true;
      brancheAuth();
      initAuth();
    } catch(e) { FB = false; }
  }
  document.addEventListener('lv-fb-ready', lvInitFB);
  lvInitFB();
  /* Pierres tombales : une note supprimée sur un appareil doit rester
     supprimée sur l'autre. Sans cette trace, l'appareil qui en gardait encore
     une copie la renvoyait au nuage à la connexion suivante. */
  var MORTS = {};
  try { MORTS = JSON.parse(localStorage.getItem('lv_bible_morts') || '{}'); } catch(e) { MORTS = {}; }
  function sauveMorts(){
    try { localStorage.setItem('lv_bible_morts', JSON.stringify(MORTS)); } catch(e){}
    ecritTech('morts', { morts: true, ids: MORTS });
  }
  function vivante(n){
    var d = MORTS[n.id]; if (!d) return true;
    var q = Date.parse(n.m || n.d) || 0;
    return q > d;
  }
  function cloudDoc(id){ return db.doc('users/' + UID + '/bibleNotes/' + id); }
  /* Documents techniques (surlignages, portions, signets, catégories, tombes).
     Firestore réserve les noms qui commencent ET finissent par deux tirets bas
     (« __.*__ ») : une écriture sous un tel nom peut être refusée en silence.
     On écrit donc sous lv-surl, lv-meta…, et l'on LIT encore les anciens noms
     s'ils existent, pour ne rien perdre. */
  function docTech(nom){ return db.doc('users/' + UID + '/bibleNotes/lv-' + nom); }
  function ecritTech(nom, data){
    if (!UID || !db) return;
    docTech(nom).set(data).catch(function(e){ console.warn('sync ' + nom, e); });
  }
  function estTech(id, nom){ return id === 'lv-' + nom || id === '__' + nom + '__'; }
  function cloudSet(n){
    if (!UID || !db) return;
    cloudDoc(n.id).set({ d: n.d, m: n.m || n.d, t: n.t, ti: n.ti || '', refs: n.refs || [], c: n.c || '', tr: tradNote(n) })
      .catch(function(e){ console.warn('sync note', e); });
  }
  function cloudDel(id){
    MORTS[id] = Date.now(); sauveMorts();
    if (!UID || !db) return;
    cloudDoc(id).delete().catch(function(e){ console.warn('sync note', e); });
  }
  /* ───────── Fusion entrée par entrée ─────────
     Chaque surlignage, chaque fragment, chaque catégorie porte sa propre date
     de dernière retouche. À la rencontre du local et du nuage, on compare
     entrée par entrée et non paquet par paquet : ce qui a été posé sur le
     téléphone et ce qui a été posé sur l'ordinateur se rejoignent au lieu de
     s'écraser. Une entrée effacée garde sa date sans valeur, ce qui fait
     voyager la suppression au lieu de la faire renaître. */
  function estampe(cour, prec, tps, ms){
    var k;
    for (k in cour) if (empreinte(cour[k]) !== empreinte(prec[k])) tps[k] = ms;
    for (k in prec) if (!(k in cour)) tps[k] = ms;
  }
  function fusionne(sLoc, tLoc, sDis, tDis){
    var s = {}, t = {}, vus = {}, k;
    for (k in sLoc) vus[k] = 1;
    for (k in tLoc) vus[k] = 1;
    for (k in sDis) vus[k] = 1;
    for (k in tDis) vus[k] = 1;
    for (k in vus) {
      var a = tLoc[k] || 0, b = tDis[k] || 0, pris;
      if (b > a) pris = sDis;
      else if (a > b) pris = sLoc;
      else pris = (sLoc[k] !== undefined) ? sLoc : sDis;   /* aucune date connue : on réunit */
      if (pris[k] !== undefined) s[k] = pris[k];
      if (a || b) t[k] = a > b ? a : b;
    }
    return { s: s, t: t };
  }
  function ecrisLocal(cle, val){ try { localStorage.setItem(cle, JSON.stringify(val)); } catch(e){} }
  /* empreinte stable : l'ordre des clés ne doit pas compter */
  function empreinte(o){
    if (o === null || typeof o !== 'object') return JSON.stringify(o);
    if (Array.isArray(o)) return '[' + o.map(empreinte).join(',') + ']';
    return '{' + Object.keys(o).sort().map(function(k){
      return JSON.stringify(k) + ':' + empreinte(o[k]);
    }).join(',') + '}';
  }
  function memeEtat(a, b){ return empreinte(a) === empreinte(b); }
  var SYNC_OFF = null;
  function syncInitiale(){
    if (SYNC_OFF) { try { SYNC_OFF(); } catch(e){} SYNC_OFF = null; }
    var col = db.collection('users/' + UID + '/bibleNotes');
    if (typeof col.onSnapshot === 'function') {
      SYNC_OFF = col.onSnapshot(function(snap){
        if (snap.metadata && snap.metadata.hasPendingWrites) return;
        try { appliqueNuage(snap); } catch(e) { console.warn('sync', e); }
      }, function(e){ console.warn('sync', e); });
    } else {
      col.get().then(function(snap){
        try { appliqueNuage(snap); } catch(e) { console.warn('sync', e); }
      }).catch(function(e){ console.warn('sync initiale', e); });
    }
  }
  function appliqueNuage(snap){
    var nuage = {}, meta = null, surlN = null, surlfN = null, mortsN = null, signN = null, k;
    /* un document technique peut exister sous son ancien nom (__surl__) et
       sous le nouveau (lv-surl) : on garde le plus récent, et l'ancien est
       marqué pour que la fusion soit réécrite sous le nouveau nom */
    var techs = { meta: null, surl: null, surlf: null, morts: null, signets: null };
    snap.forEach(function(dc){
      for (var nom in techs) {
        if (estTech(dc.id, nom)) {
          var d = dc.data() || {}; d.ancien = (dc.id !== 'lv-' + nom);
          var cur = techs[nom];
          if (!cur || (d.m || 0) > (cur.m || 0) || (cur.ancien && !d.ancien && (d.m || 0) === (cur.m || 0))) techs[nom] = d;
          return;
        }
      }
      var x = dc.data(); x.id = dc.id; nuage[x.id] = x;
    });
    meta = techs.meta; surlN = techs.surl; surlfN = techs.surlf; mortsN = techs.morts; signN = techs.signets;

    /* ── surlignage par verset ── */
    var dS = (surlN && surlN.s) || {}, dT = (surlN && surlN.t) || {};
    var fS = fusionne(SURL, SURL_T, dS, dT);
    SURL = fS.s; SURL_T = fS.t; SURL_P = JSON.parse(JSON.stringify(SURL));
    SURL_M = Math.max(SURL_M, (surlN && surlN.m) || 0);
    ecrisLocal('lv_bible_surl', SURL); ecrisLocal('lv_bible_surl_t', SURL_T);
    try { localStorage.setItem('lv_bible_surl_m', String(SURL_M)); } catch(e){}
    if (!memeEtat(fS.s, dS) || !memeEtat(fS.t, dT) || (surlN && surlN.ancien))
      ecritTech('surl', { surl: true, m: SURL_M, s: SURL, t: SURL_T });
    marqueSurl();

    /* ── surlignage de fragments ── */
    var dF = (surlfN && surlfN.s) || {}, dFT = (surlfN && surlfN.t) || {};
    var fF = fusionne(SURLF, SURLF_T, dF, dFT);
    SURLF = fF.s; SURLF_T = fF.t; SURLF_P = JSON.parse(JSON.stringify(SURLF));
    SURLF_M = Math.max(SURLF_M, (surlfN && surlfN.m) || 0);
    ecrisLocal('lv_bible_surlf', SURLF); ecrisLocal('lv_bible_surlf_t', SURLF_T);
    try { localStorage.setItem('lv_bible_surlf_m', String(SURLF_M)); } catch(e){}
    if (!memeEtat(fF.s, dF) || !memeEtat(fF.t, dFT) || (surlfN && surlfN.ancien))
      ecritTech('surlf', { surlf: true, m: SURLF_M, s: SURLF, t: SURLF_T });
    marqueSurlF();

    /* ── signets ── */
    var dG = (signN && signN.s) || {}, dGT = (signN && signN.t) || {};
    var fG = fusionne(SIGN, SIGN_T, dG, dGT);
    SIGN = fG.s; SIGN_T = fG.t; SIGN_P = JSON.parse(JSON.stringify(SIGN));
    SIGN_M = Math.max(SIGN_M, (signN && signN.m) || 0);
    ecrisLocal('lv_bible_signets', SIGN); ecrisLocal('lv_bible_signets_t', SIGN_T);
    try { localStorage.setItem('lv_bible_signets_m', String(SIGN_M)); } catch(e){}
    if (!memeEtat(fG.s, dG) || !memeEtat(fG.t, dGT) || (signN && signN.ancien))
      ecritTech('signets', { signets: true, m: SIGN_M, s: SIGN, t: SIGN_T });
    majSignets();
    if (location.hash === '#signets') vueSignets();

    /* ── catégories de notes : tableau, fusionné par identifiant ── */
    var cLoc = {}, cDis = {};
    CATS.forEach(function(c){ if (c && c.id) cLoc[c.id] = c; });
    ((meta && meta.cats) || []).forEach(function(c){ if (c && c.id) cDis[c.id] = c; });
    var fC = fusionne(cLoc, CATS_T, cDis, (meta && meta.t) || {});
    CATS = Object.keys(fC.s).sort().map(function(x){ return fC.s[x]; });
    CATS_T = fC.t; CATS_P = JSON.parse(JSON.stringify(fC.s));
    CATS_M = Math.max(CATS_M, (meta && meta.m) || 0);
    ecrisLocal('lv_bible_cats', CATS); ecrisLocal('lv_bible_cats_t', CATS_T);
    try { localStorage.setItem('lv_bible_cats_m', String(CATS_M)); } catch(e){}
    if (!memeEtat(fC.s, cDis) || !memeEtat(fC.t, (meta && meta.t) || {}) || (meta && meta.ancien))
      ecritTech('meta', { meta: true, m: CATS_M, cats: CATS, t: CATS_T });

    /* ── pierres tombales ── */
    var dM = (mortsN && mortsN.ids) || {}, chgM = false;
    for (k in dM) if (!MORTS[k] || dM[k] > MORTS[k]) { MORTS[k] = dM[k]; chgM = true; }
    for (k in MORTS) if (!dM[k] || dM[k] < MORTS[k]) chgM = true;
    ecrisLocal('lv_bible_morts', MORTS);
    if (chgM || (mortsN && mortsN.ancien)) ecritTech('morts', { morts: true, ids: MORTS });

    /* ── notes : fusion par note, les mortes restent mortes ── */
    var aEnvoyer = [];
    Object.keys(nuage).forEach(function(id){
      if (!vivante(nuage[id])) { delete nuage[id]; cloudDoc(id).delete().catch(function(){}); }
    });
    NOTES.forEach(function(n){
      if (!vivante(n)) return;
      var c = nuage[n.id];
      if (!c || (n.m || n.d) > (c.m || c.d)) { aEnvoyer.push(n); nuage[n.id] = n; }
    });
    NOTES = Object.keys(nuage).map(function(x){ return nuage[x]; })
      .sort(function(a, b){ return a.d < b.d ? 1 : -1; });
    sauveNotes();
    aEnvoyer.forEach(cloudSet);
    /* les filets sous les numéros des versets annotés suivent aussi ce qui
       arrive de l'autre appareil, pas seulement la page « Mes notes » */
    marqueNotes();
    if (location.hash === '#notes' && !noteEnCours) vueNotes(filtreNotes);
  }
  /* Le téléphone endort la page quand on la quitte : son écoute du nuage
     peut ne pas se réveiller tout de suite. À chaque retour sur la page,
     on relit donc le nuage une fois (au plus toutes les dix secondes), pour
     voir sans attendre ce qui a été écrit sur l'ordinateur, et
     inversement. */
  var dernierRelu = 0;
  function relitNuage(){
    if (!UID || !db || Date.now() - dernierRelu < 10000) return;
    dernierRelu = Date.now();
    db.collection('users/' + UID + '/bibleNotes').get({ source: 'server' }).then(function(snap){
      try { appliqueNuage(snap); } catch(e) { console.warn('sync', e); }
    }).catch(function(e){ console.warn('sync reprise', e); });
  }
  /* Changement de compte sur le même navigateur : les notes et surlignages
     restés en local appartiennent au compte précédent, ils sont effacés au lieu
     de partir dans le nouveau compte. Le travail fait sans compte (aucun compte
     mémorisé) reste, lui, rattaché au premier compte qui se connecte. */
  function dernierUid(){ try { return localStorage.getItem('lv_bible_uid') || ''; } catch(e){ return ''; } }
  function razLocal(){
    NOTES = []; CATS = []; CATS_T = {}; CATS_P = {}; CATS_M = 0;
    SURL = {}; SURL_T = {}; SURL_P = {}; SURL_M = 0;
    SURLF = {}; SURLF_T = {}; SURLF_P = {}; SURLF_M = 0;
    SIGN = {}; SIGN_T = {}; SIGN_P = {}; SIGN_M = 0;
    MORTS = {}; SEL = [];
    ['lv_bible_notes', 'lv_bible_cats', 'lv_bible_cats_t', 'lv_bible_cats_m',
     'lv_bible_surl', 'lv_bible_surl_t', 'lv_bible_surl_m',
     'lv_bible_surlf', 'lv_bible_surlf_t', 'lv_bible_surlf_m',
     'lv_bible_signets', 'lv_bible_signets_t', 'lv_bible_signets_m',
     'lv_bible_morts', 'lv_bible_sel'].forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });
    marqueSelection(); majPlateau(); marqueSurl(); marqueSurlF(); marqueNotes(); majSignets();
  }
  var authInit = false;
  function initAuth(){
    if (!FB || authInit) return;
    authInit = true;
    auth.onAuthStateChanged(function(u){
      /* une adresse pas encore confirmée ne se charge pas : la connexion
         se défait aussitôt (voir « L'adresse confirmée ») */
      if (u && !u.emailVerified) return;
      UID = u ? u.uid : null;
      MAIL = u ? (u.email || u.displayName || '') : '';
      if (UID) {
        var prec = dernierUid();
        if (prec && prec !== UID) razLocal();
        try { localStorage.setItem('lv_bible_uid', UID); } catch(e){}
        fermeAuth(); syncInitiale();
      }
      else { if (SYNC_OFF) { try { SYNC_OFF(); } catch(e){} SYNC_OFF = null; }
             if (location.hash === '#notes') vueNotes(); }
    });
  }

  /* — Modale de compte — */
  var abMode = 'si';
  function abMsg(t, cls){
    var m = document.getElementById('ab-msg');
    m.textContent = t || '';
    m.className = 'ab-msg' + (cls ? ' ' + cls : '');
  }
  /* trois temps : se connecter (si), retrouver son mot de passe (forgot),
     créer un compte avec une adresse e-mail (up) */
  function abModeSet(m){
    abMode = m;
    var pw = document.getElementById('ab-pw');
    pw.style.display = (m === 'forgot') ? 'none' : '';
    pw.setAttribute('autocomplete', m === 'up' ? 'new-password' : 'current-password');
    document.getElementById('ab-valider').textContent =
      m === 'forgot' ? 'Envoyer le lien' : (m === 'up' ? 'Créer mon compte' : 'Se connecter');
    var ou = document.getElementById('ab-oubli'), cr = document.getElementById('ab-creer');
    ou.style.display = m === 'up' ? 'none' : '';
    ou.textContent = m === 'forgot' ? '← Retour' : 'Mot de passe oublié ?';
    cr.style.display = m === 'forgot' ? 'none' : '';
    cr.textContent = m === 'up' ? '← J’ai déjà un compte' : 'Créer un compte';
    abMsg('');
  }
