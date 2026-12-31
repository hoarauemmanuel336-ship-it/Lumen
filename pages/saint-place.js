/* ════════════════════════════════════════════════════════════════════
   LUMEN — LA VIE D'UN SAINT : L'ENDROIT OÙ L'ON S'EST ARRÊTÉ
   Comme un cours d'Étude, une vie se rouvre là où on l'avait quittée, sur
   l'ordinateur comme sur le téléphone, et repart du début au-delà de
   quatorze jours (Emmanuel : « comme les cours, juste pas de bouton
   “ reprendre ” »). Lue jusqu'au bout, elle se rouvre aussi au début.

   La place ne se compte pas en pixels, qui changent d'un écran à l'autre :
   c'est la partie (id de son titre), le rang du bloc de texte dans cette
   partie et la fraction du bloc déjà passée sous la barre du haut. '0' veut
   dire « au début », et compte comme une autre place.

   Elle se garde sur l'appareil et dans le compte
   (etude_lecture/s_<nom>, avec la mémoire des cours : documentation/
   donnees.md), chaque fois avec son heure : la plus récente l'emporte. Rien
   ne s'écrit tant que le lecteur n'a pas lui-même bougé la page : une page
   seulement ouverte ferait passer une vieille place pour la plus récente.
   Et la page ne bouge plus d'elle-même une fois qu'il a commencé à lire.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var OUBLI = 14 * 86400000, T = document.querySelector('.vs-texte');
  var m = /\/saints\/([a-z0-9-]+)(?:\.html)?$/.exec(location.pathname);
  if (!T || !m) return;
  var ID = 's_' + m[1], tete = document.querySelector('header');
  var blocs = [].slice.call(T.querySelectorAll('h2,h3,p')).filter(function (e) { return !e.closest('figure'); });
  if (!blocs.length) return;

  /* ── l'appareil : la copie est rangée sous le compte connecté, à part pour
     qui ne l'est pas. Le compte ne se connaît qu'après l'affichage : le
     dernier vu sur l'appareil sert en attendant. ── */
  var QUI = 'lv_saints_uid', uid = '';
  try { uid = localStorage.getItem(QUI) || ''; } catch (e) {}
  function cle(q) { return 'lv_etu_' + (uid ? uid + '_' : 'v_') + q + '_' + ID; }
  function lit() { try { return { pos: localStorage.getItem(cle('pos')), maj: +localStorage.getItem(cle('posmaj')) || 0 }; } catch (e) { return { pos: null, maj: 0 }; } }
  function pose(pos, maj) { try { localStorage.setItem(cle('pos'), pos); localStorage.setItem(cle('posmaj'), String(maj)); } catch (e) {} }

  /* ── d'une place à l'écran, et retour ── */
  function ligne() { return (tete ? Math.max(0, tete.getBoundingClientRect().bottom) : 0) + 10; }
  function placeIci() {
    var L = ligne(), fin = blocs[blocs.length - 1].getBoundingClientRect().bottom;
    if (blocs[0].getBoundingClientRect().top >= L || fin <= innerHeight) return '0';
    var k = 0;
    /* par moitiés : les blocs se suivent, inutile de les mesurer tous */
    for (var a = 0, b = blocs.length - 1; a <= b;) { var c = (a + b) >> 1; if (blocs[c].getBoundingClientRect().top <= L) { k = c; a = c + 1; } else b = c - 1; }
    var r = blocs[k].getBoundingClientRect(), n = 0, i = k;
    while (i >= 0 && !(blocs[i].tagName === 'H2' && blocs[i].id)) { i--; n++; }
    return JSON.stringify({ p: i >= 0 ? blocs[i].id : '', n: i >= 0 ? n : k, f: Math.min(1, Math.max(0, (L - r.top) / (r.height || 1))).toFixed(3) });
  }
  function va(pos) {
    if (!pos || pos === '0') { scrollTo({ top: 0, behavior: 'instant' }); return; }
    var d; try { d = JSON.parse(pos); } catch (e) { return; }
    var i = d.p ? blocs.findIndex(function (e) { return e.id === d.p; }) : 0;
    if (i < 0) return;
    var e = blocs[Math.min(blocs.length - 1, i + (+d.n || 0))];
    /* sous le zoom de l'ordinateur, un pixel de rectangle n'est pas un pixel
       de défilement : on s'approche en quelques pas */
    for (var k = 0; k < 8; k++) {
      var r = e.getBoundingClientRect(), x = r.top + (+d.f || 0) * r.height - ligne();
      if (Math.abs(x) < 1.5) break;
      scrollBy({ top: x, behavior: 'instant' });
    }
  }

  var bouge = false, voulue = null, ici = '0';
  function reprend() {
    if (bouge) return;
    var g = lit();
    voulue = g.pos && Date.now() - g.maj <= OUBLI ? g.pos : '0';
    if (voulue !== ici) { ici = voulue; va(voulue); }
  }
  /* Un lien vers une partie mène à cette partie. Une partie touchée dans le
     sommaire laisse elle aussi son nom dans l'adresse : elle est marquée
     dans l'historique, pour que la page rechargée rouvre la place de lecture
     et non le début de la partie. */
  var ancre = location.hash.length > 1 && !(history.state && history.state.lvLu);
  addEventListener('hashchange', function () { try { history.replaceState({ lvLu: 1 }, ''); } catch (e) {} });
  if (!ancre) {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    reprend();
    /* les polices et l'image du haut arrivées, la même place se reprend */
    var recale = function () { if (!bouge && ici !== '0') va(ici); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(recale);
    addEventListener('load', recale);
  }

  /* ── ce que le lecteur lit se garde ── */
  var att = 0, envoi = 0, aEnvoyer = null, compte = null, vu = false;
  function doc() { return firebase.firestore().doc('users/' + uid + '/etude_lecture/' + ID); }
  function pousse() {
    clearTimeout(envoi); envoi = 0;
    if (!aEnvoyer || !compte || !vu) return;
    var x = aEnvoyer; aEnvoyer = null;
    doc().set({ pos: x.pos, posMaj: x.maj }, { merge: true }).catch(function () {});
  }
  function garde() {
    clearTimeout(att); att = 0;
    if (!bouge) return;
    var p = placeIci();
    if (p === ici) return;
    ici = p;
    var t = Math.max(Date.now(), lit().maj + 1);
    pose(p, t); aEnvoyer = { pos: p, maj: t };
    if (!envoi) envoi = setTimeout(pousse, 4000);
  }
  ['wheel', 'touchmove', 'mousedown', 'keydown'].forEach(function (n) {
    addEventListener(n, function (e) {
      if (n === 'keydown' && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Enter'].indexOf(e.key) < 0) return;
      bouge = true;
    }, { passive: true, capture: true });
  });
  addEventListener('scroll', function () { if (bouge && !att) att = setTimeout(garde, 500); }, { passive: true });
  function quitte() { garde(); pousse(); }
  addEventListener('pagehide', quitte);

  /* ── le compte ──
     Il répond après l'affichage. S'il porte une place plus récente que celle
     rouverte ici (« base »), elle l'emporte tant que la lecture n'a pas
     vraiment commencé : dans les dix premières secondes, un petit geste du
     lecteur n'efface pas ce qu'il a lu sur son autre appareil. */
  var base = lit().maj, depuis = Date.now();
  function duCompte() {
    if (!compte) return;
    var u = compte; vu = false;
    doc().get().then(function (sn) {
      if (compte !== u) return;
      var d = sn.exists && sn.data() || {}, g = lit(), M = +d.posMaj || 0;
      vu = true;
      if (typeof d.pos === 'string' && M > base && (M > g.maj || Date.now() - depuis < 10000) && !(bouge && Date.now() - depuis >= 10000)) {
        bouge = false; aEnvoyer = null; clearTimeout(att); att = 0;
        pose(d.pos, M); if (!ancre) reprend();
      } else if (g.maj > M && g.pos) { aEnvoyer = { pos: g.pos, maj: g.maj }; pousse(); }
    }).catch(function () { vu = true; });
  }
  function suit() {
    firebase.auth().onAuthStateChanged(function (u) {
      var n = u && u.emailVerified ? u.uid : '';
      try { if (n) localStorage.setItem(QUI, n); else localStorage.removeItem(QUI); } catch (e) {}
      if (n !== uid) {
        /* un autre compte que le dernier connu : sa propre place */
        uid = n; aEnvoyer = null; base = lit().maj;
        if (bouge) { ici = ''; garde(); } else if (!ancre) reprend();
      }
      compte = n;
      if (n) duCompte();
    });
  }
  /* le service de connexion se charge après l'affichage */
  requestAnimationFrame(function () { setTimeout(function () {
    if (!window.lvFB) return;
    window.lvFB().then(function () {
      var i = 0, t = setInterval(function () {
        if (window.firebase && firebase.auth && firebase.firestore && firebase.apps && firebase.apps.length) { clearInterval(t); suit(); }
        else if (++i > 100) clearInterval(t);
      }, 100);
    });
  }, 0); });

  /* La page revenue à l'écran redemande la place au compte : on a pu lire
     plus loin sur l'autre appareil entre-temps. */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { quitte(); return; }
    bouge = false; ancre = false; base = lit().maj; depuis = Date.now(); duCompte();
  });
})();
