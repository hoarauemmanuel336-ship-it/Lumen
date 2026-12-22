/* Lumen Veritatis — service worker du Mémoriseur.
   Met en cache la coquille de l'application (page, manifest, icônes,
   scripts Firebase, polices) pour un usage hors ligne. Ne touche à
   AUCUNE autre partie du site, ni aux API Firebase (auth, Firestore). */
'use strict';
/* Le nom du cache et la version du panneau biblique sont posés par la
   fabrication (« __VERSION__ » et « __PAN_V__ » remplacés dans build-bi.js) :
   à chaque changement de contenu, le cache change de nom et l'ancien est
   effacé. */
var CACHE = 'lv-memoriser-__VERSION__';
var PAN_V = '__PAN_V__';
var COQUILLE = [
  '/memoriser.html',
  '/memoriser-manifest.webmanifest',
  '/icones/memoriser-192.png',
  '/icones/memoriser-512.png',
  '/icones/memoriser-180.png',
  '/icones/memoriser-512-maskable.png',
  /* le sélecteur « Choisir dans la Bible » de Mémoriser en dépend : sans
     eux, l'application installée resterait hors ligne sur « la Bible n'est
     pas encore prête » */
  '/bible-panneau.js?v=' + PAN_V,
  '/bible-data/index.json',
  'https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(COQUILLE.map(function (u) {
        /* un fichier LOCAL qui manque fait échouer l'installation : mieux
           vaut un ancien worker qui marche qu'un nouveau installé « avec
           succès » et une application cassée hors ligne ; les fichiers
           tiers, eux, peuvent manquer sans drame */
        return c.add(u).catch(function (err) { if (u.charAt(0) === '/') throw err; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return k.indexOf('lv-memoriser-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function concerne(url) {
  if (url.origin === self.location.origin) {
    return url.pathname === '/memoriser.html'
        || url.pathname === '/memoriser-manifest.webmanifest'
        || url.pathname === '/bible-panneau.js'
        || url.pathname.indexOf('/bible-data/') === 0
        || url.pathname.indexOf('/icones/') === 0
        || url.pathname.indexOf('/polices/') === 0;
  }
  /* scripts Firebase statiques (jamais les API auth/Firestore) */
  if (url.host === 'www.gstatic.com' && url.pathname.indexOf('/firebasejs/') === 0) return true;
  /* polices */
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') return true;
  return false;
}

/* Un réseau lent ne fait pas attendre une page déjà gardée : le serveur a
   une demi-seconde pour répondre, puis la page gardée s'affiche ; si celle
   du serveur se révèle différente, la page se recharge, sauf au milieu d'un
   geste. La même règle que pour le reste du site (site-sw.js, « UN RÉSEAU
   LENT ») : les deux changent ensemble. */
var PATIENCE = 500;
function auPlusTot(e, c, cle, enCache, reseau) {
  var temoin = enCache.clone(), tard = false;
  var gardee = new Promise(function (ok) { setTimeout(function () { tard = true; ok(enCache); }, PATIENCE); });
  function previent(essais) {
    return self.clients.get(e.resultingClientId || e.clientId).then(function (p) {
      if (p) { p.postMessage({ lvPagePerimee: true }); return; }
      if (essais) return new Promise(function (ok) { setTimeout(ok, 500); }).then(function () { return previent(essais - 1); });
    });
  }
  var suite = reseau.then(function (r) {
    if (!tard || !r || !r.ok) return;
    return c.match(cle).then(function (neuve) {
      if (!neuve) return;
      return Promise.all([temoin.text(), neuve.text()]).then(function (t) { if (t[0] !== t[1]) return previent(6); });
    });
  });
  return { fin: Promise.race([reseau, gardee]), fond: suite };
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url;
  try { url = new URL(e.request.url); } catch (_) { return; }
  if (!concerne(url)) return;
  /* La page est rangée sous UNE clé, sans paramètres : l'accueil y envoie
     avec « ?demarrer=1 », variante qui sinon ne correspondrait à rien dans
     le cache hors ligne. */
  var page = (url.origin === self.location.origin && url.pathname === '/memoriser.html');
  var cle = page ? '/memoriser.html' : e.request;
  /* Deux promesses posées AU MOMENT DE L'ÉVÉNEMENT : la réponse à rendre, et
     la mise à jour en arrière-plan, RETENUE par waitUntil. Sans cela le
     navigateur peut arrêter le worker avant l'écriture en cache, et une
     icône ou un manifeste changé reste périmé sur l'application installée. */
  var travail = caches.open(CACHE).then(function (c) {
    /* la page ignore ses paramètres (« ?demarrer=1 ») ; les fichiers versionnés
       (« ?v=… »), eux, ne doivent JAMAIS être confondus avec une version antérieure */
    return c.match(cle, page ? { ignoreSearch: true } : undefined).then(function (enCache) {
      var reseau = fetch(e.request).then(function (r) {
        /* pour la page, seule une VRAIE page du site entre en cache : un
           portail Wi-Fi qui répond « 200 » avec sa propre page d'accueil ne
           doit pas devenir la page hors ligne */
        var ok = r && (r.ok || r.type === 'opaque');
        if (ok && page) ok = r.type === 'basic' && /text\/html/.test(r.headers.get('content-type') || '');
        if (ok) return c.put(cle, r.clone()).then(function () { return r; }, function () { return r; });
        return r;
      }).catch(function () { return enCache; });
      /* la page, et tout fichier dont l'adresse ne change pas quand son
         contenu change (la Bible, le manifeste) : réseau d'abord
         (fraîcheur), cache en secours ; ce dont l'adresse porte la version,
         les icônes, les polices et les scripts Firebase : cache d'abord,
         mise à jour en arrière-plan */
      var stable = url.origin !== self.location.origin || !!url.search
        || url.pathname.indexOf('/icones/') === 0 || url.pathname.indexOf('/polices/') === 0;
      var fin = !stable ? reseau.then(function (r) { return (r && r.status < 500) ? r : (enCache || r); }) : Promise.resolve(enCache || reseau);
      if (page && enCache && e.request.mode === 'navigate') { var t = auPlusTot(e, c, cle, enCache.clone(), fin); fin = t.fin; reseau = t.fond; }
      /* jamais « undefined » : le navigateur exige une vraie réponse */
      return { fin: fin.then(function (r) { return r || Response.error(); }), reseau: reseau };
    });
  });
  e.respondWith(travail.then(function (t) { return t.fin; }));
  e.waitUntil(travail.then(function (t) { return t.reseau; }).catch(function () {}));
});
