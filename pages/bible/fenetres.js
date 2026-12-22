  /* ── L'ADRESSE CONFIRMÉE ──
     La base n'ouvre son espace qu'à une adresse confirmée. Un compte créé
     par e-mail reçoit le lien de confirmation, puis se déconnecte : la
     connexion suivante, une fois le lien ouvert, porte la confirmation.
     Une connexion par e-mail encore sans confirmation renvoie le lien et se
     défait de même. Google confirme l'adresse de lui-même. */
  function abPasConfirme(u){
    try { auth.languageCode = 'fr'; } catch(e){}
    return u.sendEmailVerification().catch(function(){}).then(function(){ return auth.signOut(); });
  }
  function ouvreAuth(){
    if (!FB) return;
    abModeSet('si');
    document.getElementById('auth-voile').classList.add('ouvert');
    document.getElementById('ab-email').focus();
  }
  function fermeAuth(){
    var v = document.getElementById('auth-voile');
    if (v) v.classList.remove('ouvert');
  }
  function abErreur(e){
    var c = (e && e.code) || '';
    var t = c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found'
        ? 'Identifiants incorrects.'
      : c === 'auth/invalid-email' ? 'Adresse e-mail invalide.'
      : c === 'auth/email-already-in-use' ? 'Un compte existe déjà avec cette adresse.'
      : c === 'auth/weak-password' ? 'Le mot de passe doit compter au moins six caractères.'
      : c === 'auth/operation-not-allowed' ? 'L’inscription par e-mail n’est pas encore ouverte.'
      : c === 'auth/popup-closed-by-user' ? ''
      : '\u00c9chec de la connexion.';
    if (t) abMsg(t, 'err');
  }
  /* Le formulaire de compte n'est branché qu'une fois Firebase arrivé :
     Firebase se charge après la page (ou au premier geste), et un simple
     « if (FB) » au chargement laisserait le formulaire muet. */
  var authBranche = false;
  function brancheAuth(){
    if (authBranche || !FB) return;
    authBranche = true;
    document.getElementById('ab-oubli').addEventListener('click', function(){ abModeSet(abMode === 'forgot' ? 'si' : 'forgot'); });
    document.getElementById('ab-creer').addEventListener('click', function(){ abModeSet(abMode === 'up' ? 'si' : 'up'); });
    document.getElementById('ab-valider').addEventListener('click', function(){
      var em = document.getElementById('ab-email').value.trim();
      var pw = document.getElementById('ab-pw').value;
      abMsg('');
      if (abMode === 'forgot') {
        auth.sendPasswordResetEmail(em)
          .then(function(){ abMsg('Lien de r\u00e9initialisation envoy\u00e9.', 'ok'); })
          .catch(abErreur);
      } else if (abMode === 'up') {
        if (pw.length < 6) { abMsg('Le mot de passe doit compter au moins six caract\u00e8res.', 'err'); return; }
        auth.createUserWithEmailAndPassword(em, pw)
          .then(function(c){ return abPasConfirme(c.user); })
          .then(function(){ abModeSet('si'); ouvreAuth(); abMsg('Compte cr\u00e9\u00e9. Ouvrez le lien de confirmation re\u00e7u par e-mail, puis connectez-vous.', 'ok'); })
          .catch(abErreur);
      } else {
        auth.signInWithEmailAndPassword(em, pw).then(function(c){
          if (c && c.user && !c.user.emailVerified) return abPasConfirme(c.user).then(function(){
            ouvreAuth(); abMsg('Votre adresse n\u2019est pas encore confirm\u00e9e. Un nouvel e-mail de confirmation vient de vous \u00eatre envoy\u00e9 : ouvrez son lien, puis reconnectez-vous.', 'err');
          });
        }).catch(abErreur);
      }
    });
    ['ab-email','ab-pw'].forEach(function(id){
      document.getElementById(id).addEventListener('keydown', function(e){
        if (e.key === 'Enter') document.getElementById('ab-valider').click();
      });
    });
    document.getElementById('ab-google').addEventListener('click', function(){
      auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(abErreur);
    });
    document.getElementById('auth-voile').addEventListener('click', function(e){
      if (e.target === this) fermeAuth();
    });
    /* la croix, comme dans la fenêtre de connexion des autres pages */
    var abX = document.getElementById('ab-fermer');
    abX.addEventListener('click', fermeAuth);
    abX.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fermeAuth(); } });
  }

  /* — Barre du haut : recherche, compte (mêmes organes que le site) — */
  function ouvreOv(id){ document.getElementById(id).classList.add('ouvert'); document.body.style.overflow='hidden'; }
  function fermeOv(id){ document.getElementById(id).classList.remove('ouvert'); document.body.style.overflow=''; }
  var DERNIERES_REFS = null;
  function rendRecherche(q){
    var z = document.getElementById('brech-res');
    DERNIERES_REFS = null;
    BKIDX = -1;
    var nq = norm(q);
    var h = '';
    /* champ vide : comment écrire une ou plusieurs références */
    if (!String(q).trim()) {
      z.innerHTML = '<div class="b-vide b-aide"><div class="ra-l"><span>Un verset</span><b>Jean 3:16</b></div><div class="ra-l"><span>Une suite de versets</span><b>Jean 3:16-18</b></div><div class="ra-l"><span>Des versets du même chapitre</span><b>Jean 3:16, 18</b></div><div class="ra-l"><span>Plusieurs références</span><b>Jean 3:16 ; Romains 8:28</b></div><div class="ra-l"><span>Un saint</span><b>Jeanne d’Arc</b></div></div>';
      return;
    }
    if (String(q).trim()) {
      var an = refsDepuis(q);
      if (an.refs.length && !an.mauvais.length) {
        DERNIERES_REFS = an.refs;
        h += '<span class="b-r b-ref" id="brech-go" role="button" tabindex="0"><b>' + esc(an.refs.map(etiquetteRef).join(', ')) + '</b></span>';
      }
    }
    /* puis les vies des saints (commun/saints.js) */
    h += lvSaintsCherche(q).map(function(x){ return '<a class="b-r" href="' + x.href + '"><b>' + x.nom + '</b><span class="rech-qui">' + x.qui + '</span></a>'; }).join('');
    z.innerHTML = h || (nq ? '<div class="b-vide">Rien trouvé pour « ' + esc(q) + ' ».</div>' : '');
  }
  function brechVa(){
    if (!DERNIERES_REFS) return;
    var refs = DERNIERES_REFS;
    fermeOv('brech-voile');
    allerRefs(refs).catch(function(){});
  }
  document.getElementById('rech-ouvrir').addEventListener('click', function(){
    ouvreOv('brech-voile');
    var c = document.getElementById('brech-champ');
    c.value = ''; rendRecherche(''); c.focus();
    lvSaintsCharge(function(){ if (c.value) rendRecherche(c.value); });
  });
  document.getElementById('brech-fermer').addEventListener('click', function(){ fermeOv('brech-voile'); });
  document.getElementById('brech-champ').addEventListener('input', function(){ rendRecherche(this.value); });
  var BKIDX = -1;
  function bkItems(){ return document.getElementById('brech-res').querySelectorAll('.b-r'); }
  function bkMaj(){ var its = bkItems(); for (var i = 0; i < its.length; i++) its[i].classList.toggle('kact', i === BKIDX); if (BKIDX >= 0 && its[BKIDX] && its[BKIDX].scrollIntoView) its[BKIDX].scrollIntoView({ block: 'nearest' }); }
  document.getElementById('brech-champ').addEventListener('keydown', function(e){
    var its = bkItems();
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!its.length) return; BKIDX = Math.min(its.length - 1, BKIDX + 1); bkMaj(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!its.length) return; BKIDX = Math.max(-1, BKIDX - 1); bkMaj(); }
    else if (e.key === 'Enter') {
      var c = BKIDX >= 0 ? its[BKIDX] : null;
      if (c) { e.preventDefault(); if (c.id === 'brech-go') { brechVa(); } else if (c.getAttribute('href')) { location.href = c.getAttribute('href'); } return; }
      if (DERNIERES_REFS) { brechVa(); return; }
      if (its[0] && its[0].getAttribute('href')) { e.preventDefault(); location.href = its[0].getAttribute('href'); }
    }
  });
  document.getElementById('brech-res').addEventListener('click', function(e){ if (e.target.closest && e.target.closest('#brech-go')) brechVa(); });
  (function(){
    var TZ=[0.85,0.925,1,1.08,1.16,1.25,1.35,1.5];
    /* dans le tiroir Bible, la largeur qui compte est celle de la page qui l'ouvre :
       le cadre n'a que 640 px et se prendrait pour un téléphone */
    function hoteEtroit(){try{var w=window.parent!==window?window.parent:window;return w.matchMedia('(max-width:720px)').matches;}catch(e){return matchMedia('(max-width:720px)').matches;}}
    function tzCle(){try{return (window.matchMedia&&(matchMedia('(pointer:coarse)').matches||hoteEtroit()))?'lv_taille_mobile':'lv_taille_pc';}catch(e){return 'lv_taille_pc';}}
    function tzLit(){var v=1;try{v=parseFloat(localStorage.getItem(tzCle())||localStorage.getItem('lv_taille'))||1;}catch(e){}return v;}
    function tzApplique(v){document.documentElement.style.setProperty('--lvz',v);var t=Math.round(v*100)+'\u00a0%';[].forEach.call(document.querySelectorAll('.ttx-val'),function(x){x.textContent=t;});}
    tzApplique(tzLit());
    document.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('.ttx-b'):null;
      if(!b)return;
      var d=b.getAttribute('data-ttx'),v=tzLit();
      if(d==='0')v=1;
      else{var i=TZ.indexOf(v);if(i<0){i=2;}i+=(d==='1'?1:-1);i=Math.max(0,Math.min(TZ.length-1,i));v=TZ[i];}
      try{localStorage.setItem(tzCle(),String(v));}catch(e2){}
      tzApplique(v);
    [].forEach.call(document.querySelectorAll('.ttx-apercu'),function(x){x.classList.add('vu');});if(!window.lvApercuVeille){window.lvApercuVeille=new MutationObserver(function(){var ps=document.querySelectorAll('.ttx-apercu.vu'),ouvert=false;[].forEach.call(ps,function(x){if(x.getClientRects().length)ouvert=true;});if(!ouvert){[].forEach.call(ps,function(x){x.classList.remove('vu');});window.lvApercuVeille.disconnect();window.lvApercuVeille=null;}});window.lvApercuVeille.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});}
    });
  })();
  document.getElementById('brech-voile').addEventListener('click', function(e){ if (e.target === this) fermeOv('brech-voile'); });
  function ouvreCompte(){
    var u = (FB && firebase.auth().currentUser) || null;
    document.getElementById('bacct-mail').textContent = u ? (u.email || u.displayName || '') : '';
    document.getElementById('bacct-voile').classList.add('ouvert');
  }
  /* Firebase se charge après la page : si l'on clique avant son arrivée, on
     l'attend au lieu de ne rien faire */
  function demandeConnexion(){
    if (FB) { ouvreAuth(); return; }
    var p = (window.lvFB ? window.lvFB() : Promise.resolve());
    p.then(function(){ lvInitFB(); if (FB) ouvreAuth(); });
  }
  document.getElementById('auth-ouvrir').addEventListener('click', function(){
    if (UID) ouvreCompte(); else demandeConnexion();
  });
  document.getElementById('bacct-x').addEventListener('click', function(){ document.getElementById('bacct-voile').classList.remove('ouvert'); });
  document.getElementById('bacct-voile').addEventListener('click', function(e){ if (e.target === this) this.classList.remove('ouvert'); });
  document.getElementById('bacct-notes').addEventListener('click', function(){ document.getElementById('bacct-voile').classList.remove('ouvert'); poseHash('#notes'); });
  document.getElementById('bacct-signets').addEventListener('click', function(){ document.getElementById('bacct-voile').classList.remove('ouvert'); poseHash('#signets'); });
  document.getElementById('auth-logout').addEventListener('click', function(){
    try { firebase.auth().signOut(); } catch(e) {}
    document.getElementById('bacct-voile').classList.remove('ouvert');
  });

  /* échappement complet : le texte passe aussi dans des attributs (value=,
     data-…), où un guillemet non échappé couperait l'attribut */
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  /* Un réseau de téléphone lâche parfois une requête : on retente avant de
     déclarer la page perdue. */
  function charge(url, restant){
    var n = (restant == null) ? 3 : restant;
    return fetch(url).then(function(r){
      if (!r.ok) throw new Error(url);
      return r.json();
    }).catch(function(e){
      if (n <= 1) throw e;
      return new Promise(function(ok){ setTimeout(ok, (4 - n) * 700); })
        .then(function(){ return charge(url, n - 1); });
    });
  }
  /* Le contexte de lecture : l'objet posé au rendu, sinon l'adresse elle-même. */
  function ctxCourant(){
    if (vue._ctx) return vue._ctx;
    var p = location.hash.replace(/^#/, '').split('/');
    var n = parseInt(p[1], 10);
    if (p[0] && n > 0 && document.querySelector('.ch-texte')) return { slug: p[0], ch: n };
    return null;
  }
  function livreData(slug){
    if (CACHE[slug]) return Promise.resolve(CACHE[slug]);
    /* la traduction est FIXÉE à l'appel : un chargement lent qui arrive après
       un changement de traduction se range dans son propre cache, jamais dans
       celui de l'autre */
    var t = TRAD, c = CACHES[t];
    return charge(TRADS[t].dossier + '/' + slug + '.json').then(function(d){ c[slug] = d; return d; });
  }
  /* Variante tolérante : une donnée ancienne au slug disparu ne fait JAMAIS
     échouer un Promise.all entier (« Mes notes » resterait vide). */
  function livreDataSur(slug){
    return livreData(slug).catch(function(){ return null; });
  }
  function infoLivre(slug){
    /* l'index peut ne pas être encore là : on arrive parfois droit sur #notes */
    if (!IDX || !IDX.livres) return null;
    for (var i = 0; i < IDX.livres.length; i++) if (IDX.livres[i].slug === slug) return IDX.livres[i];
    return null;
  }

  /* la petite icône qui ouvre le choix de la traduction */
  function icTrad(){
    return '<span class="trad-ic" role="button" tabindex="0" aria-label="Choisir la traduction" aria-haspopup="true" aria-expanded="false" title="Traduction"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13.4c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7V4.8c-3.6-.2-6.2.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg></span>';
  }
  /* Changer de traduction ne doit pas renvoyer le lecteur en haut du chapitre.
     On retient le premier verset qui touche le haut de l'écran et la hauteur
     exacte à laquelle il se tient : l'autre texte n'a pas les mêmes lignes,
     mais il a les mêmes versets, et c'est le verset qui fait la place. */
  function ancreLecture(){
    var ctx = ctxCourant(); if (!ctx) return null;
    var hb = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hbar'), 10) || 0) * zp();
    var els = document.querySelectorAll('.ch-texte .vst');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.bottom > hb + 8) return { slug: ctx.slug, ch: ctx.ch, v: parseInt(els[i].id.replace('va-', ''), 10), dy: r.top };
    }
    return null;
  }
  function choisitTraduction(k){
    if (!TRADS[k] || k === TRAD) return;
    repriseLecture = ancreLecture();
    TRAD = k;
    CACHE = CACHES[k];
    try { localStorage.setItem(TRAD_CLE, k); } catch(e) {}
    route();
    if (noteEnCours) citeNote(noteEnCours);
  }
