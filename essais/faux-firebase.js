/* ============================================================
   LUMEN : Firebase simulé, pour les essais
   Les essais servent ce fichier à la place des trois scripts de Firebase.
   Il offre au site la même façon de faire (comptes, base de documents,
   écoute en direct), sans joindre Google : la vraie base n'est ouverte
   qu'aux vrais comptes. Les documents vivent dans window.__FB.base, que
   l'essai remplit avant la page (window.__FB_DEPART) et relit ensuite ; ils
   survivent au rechargement de la page.
   ============================================================ */
(function () {
  if (window.firebase) return;
  var depart = window.__FB_DEPART || {};
  var CLE = '__essai_base';
  var base = {};
  try { base = JSON.parse(localStorage.getItem(CLE) || 'null') || JSON.parse(JSON.stringify(depart.base || {})); } catch (e) { base = depart.base || {}; }
  var FB = window.__FB = { base: base, ecritures: [], ecoutes: [] };
  var EFFACE = { __efface: true };
  function garde() { try { localStorage.setItem(CLE, JSON.stringify(base)); } catch (e) {} }
  function copie(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
  function pose(chemin, d, fusion) {
    var v = fusion && base[chemin] ? base[chemin] : {};
    Object.keys(d).forEach(function (k) {
      if (d[k] === undefined) throw new Error('Firestore refuse une valeur indéfinie : ' + chemin + '.' + k);
      if (d[k] === EFFACE) delete v[k];
      else if (fusion && d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && v[k] && typeof v[k] === 'object') {
        Object.keys(d[k]).forEach(function (x) { if (d[k][x] === EFFACE) delete v[k][x]; else v[k][x] = copie(d[k][x]); });
      } else v[k] = copie(d[k]);
    });
    base[chemin] = v; FB.ecritures.push(chemin); garde(); previent(chemin);
  }
  function snapDoc(chemin) {
    var d = base[chemin];
    return { id: chemin.split('/').pop(), exists: d !== undefined, ref: doc(chemin), data: function () { return copie(d); }, metadata: { hasPendingWrites: false, fromCache: false } };
  }
  function snapCol(chemin, tri, max) {
    var n = chemin.split('/').length + 1;
    var l = Object.keys(base).filter(function (k) { return k.indexOf(chemin + '/') === 0 && k.split('/').length === n; }).map(snapDoc);
    if (tri) l.sort(function (a, b) { var x = a.data()[tri[0]], y = b.data()[tri[0]]; return (x < y ? -1 : x > y ? 1 : 0) * (tri[1] === 'desc' ? -1 : 1); });
    if (max) l = l.slice(0, max);
    return { docs: l, size: l.length, empty: !l.length, forEach: function (f) { l.forEach(f); }, metadata: { hasPendingWrites: false, fromCache: false }, docChanges: function () { return l.map(function (d) { return { type: 'added', doc: d }; }); } };
  }
  function ecoute(chemin, lit, args) {
    var f = typeof args[0] === 'function' ? args[0] : args[1];
    var e = { chemin: chemin, joue: function () { f(lit()); } };
    FB.ecoutes.push(e); setTimeout(e.joue, 0);
    return function () { FB.ecoutes = FB.ecoutes.filter(function (x) { return x !== e; }); };
  }
  function previent(chemin) {
    FB.ecoutes.forEach(function (e) { if (chemin === e.chemin || chemin.slice(0, chemin.lastIndexOf('/')) === e.chemin) setTimeout(e.joue, 0); });
  }
  function doc(chemin) {
    return {
      id: chemin.split('/').pop(), path: chemin, firestore: bd,
      get: function () { return Promise.resolve(snapDoc(chemin)); },
      set: function (d, o) { try { pose(chemin, d, o && o.merge); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
      update: function (d) { try { pose(chemin, d, true); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
      delete: function () { delete base[chemin]; FB.ecritures.push('-' + chemin); garde(); previent(chemin); return Promise.resolve(); },
      collection: function (n) { return col(chemin + '/' + n); },
      onSnapshot: function () { return ecoute(chemin, function () { return snapDoc(chemin); }, arguments); },
    };
  }
  function col(chemin, tri, max) {
    return {
      path: chemin, firestore: bd,
      doc: function (id) { return doc(chemin + '/' + (id || Math.random().toString(36).slice(2))); },
      get: function () { return Promise.resolve(snapCol(chemin, tri, max)); },
      orderBy: function (c, s) { return col(chemin, [c, s], max); },
      limit: function (n) { return col(chemin, tri, n); },
      onSnapshot: function () { return ecoute(chemin, function () { return snapCol(chemin, tri, max); }, arguments); },
    };
  }
  var bd = {
    doc: doc, collection: function (c) { return col(c); },
    enablePersistence: function () { return Promise.resolve(); }, settings: function () {},
    batch: function () { var l = []; return { set: function (r, d, o) { l.push(function () { return r.set(d, o); }); }, delete: function (r) { l.push(function () { return r.delete(); }); }, commit: function () { return Promise.all(l.map(function (f) { return f(); })); } }; },
  };
  var suivis = [], compte = depart.compte ? utilisateur(depart.compte) : null;
  function utilisateur(c) {
    return { uid: c.uid, email: c.email, emailVerified: c.verifie !== false, displayName: '', getIdToken: function () { return Promise.resolve('jeton-' + c.uid); }, sendEmailVerification: function () { return Promise.resolve(); } };
  }
  function change(u) { compte = u; suivis.forEach(function (f) { f(u); }); }
  var auth = {
    get currentUser() { return compte; },
    onAuthStateChanged: function (f) { suivis.push(f); setTimeout(function () { f(compte); }, 0); return function () { suivis = suivis.filter(function (x) { return x !== f; }); }; },
    signInWithEmailAndPassword: function (email) { change(utilisateur({ uid: 'essai', email: email })); return Promise.resolve({ user: compte }); },
    signOut: function () { change(null); return Promise.resolve(); },
    signInWithPopup: function () { return Promise.reject(new Error('pas de fenêtre dans les essais')); },
  };
  var fAuth = function () { return auth; }, fBase = function () { return bd; };
  fAuth.GoogleAuthProvider = function () {}; fAuth.EmailAuthProvider = { credential: function () { return {}; } };
  fBase.FieldValue = { delete: function () { return EFFACE; } };
  window.firebase = { apps: [], initializeApp: function () { window.firebase.apps.push({}); return {}; }, auth: fAuth, firestore: fBase };
})();
