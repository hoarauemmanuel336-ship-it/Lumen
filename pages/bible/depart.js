(function(){
  'use strict';
  var vue = document.getElementById('vue');

  /* Un <span role="button"> ne reçoit pas toujours le clic simulé sur iOS :
     on écoute le doigt directement, avec garde anti-double-déclenchement. */
  function actif(el, fn){
    if (!el) return;
    var vu = 0, am = null;
    el.addEventListener('touchstart', function(e){
      if (!e.touches || e.touches.length !== 1) { am = null; return; }
      var p = e.touches[0]; am = { x: p.clientX, y: p.clientY, t: Date.now() };
    }, { passive: true });
    el.addEventListener('touchend', function(e){
      var a = am; am = null; if (!a) return;
      var p = e.changedTouches && e.changedTouches[0];
      var d = p ? (Math.abs(p.clientX - a.x) + Math.abs(p.clientY - a.y)) : 99;
      if (d > 14 || (Date.now() - a.t) > 700) return;
      vu = Date.now(); e.preventDefault(); fn(e);
    }, { passive: false });
    el.addEventListener('touchcancel', function(){ am = null; }, { passive: true });
    el.addEventListener('click', function(e){ if (Date.now() - vu < 1000) return; fn(e); });
  }
  function actifId(id, fn){ actif(document.getElementById(id), fn); }
  /* Au clavier, Entrée ou Espace sur un « bouton » dessiné en <span> agit
     comme un clic : sans cela, tout ce qui n'est pas un vrai <button> restait
     muet pour qui navigue à la tabulation. */
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var b = e.target && e.target.closest ? e.target.closest('[role="button"]') : null;
    if (!b || /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(b.tagName)) return;
    if (e.target !== b && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault(); b.click();
  });
  /* ── LES FLÈCHES GAUCHE ET DROITE ──
     Dans un chapitre (et sur l'introduction d'un livre), la flèche gauche
     ouvre ce qui précède et la flèche droite ce qui suit : ce sont les deux
     liens du bas de la page, que la touche suit donc exactement (le chapitre
     d'avant, ou l'introduction avant le chapitre 1 ; le chapitre d'après, et
     rien après le dernier). La touche laisse sa place au clavier partout où
     la flèche a son sens propre : un champ de texte, une fenêtre ouverte, un
     menu, la sélection du texte avec Maj, un raccourci du navigateur avec
     Ctrl, Alt ou Cmd (retour arrière du navigateur compris). */
  document.addEventListener('keydown', function(e){
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    if (t && t.closest && t.closest('[role="menu"],[role="listbox"],[role="tablist"],[role="slider"]')) return;
    if (document.querySelector('[id$="-voile"].ouvert,.b-ov.ouvert,.trad-menu.ouvert,#lv-frag-pop.ouvert,#menu-flot.ouvert,#qa-panneau.on')) return;
    var v = document.getElementById('vue');
    if (!v) return;
    var enChapitre = !!(v._ctx && v.querySelector('.ch-texte'));
    var enIntro = /^#[^\/]+\/intro$/.test(location.hash) && !!infoLivre(location.hash.slice(1).split('/')[0]);
    if (!enChapitre && !enIntro) return;
    var liens = v.querySelectorAll('.ch-nav a');
    if (!liens.length) return;
    var l = liens[e.key === 'ArrowLeft' ? 0 : liens.length - 1];
    if (!l || l.classList.contains('vide') || !l.getAttribute('href')) return;
    e.preventDefault();
    window.scrollTo(0, 0);
    l.click();
  });
  var hero = document.getElementById('hero');
  var IDX = null, ORDRE = {};
  /* ═══ LES DEUX TRADUCTIONS ═══
     La Chérubin est la traduction du site et le reste par défaut. La
     Séraphin est un second fichier, que le build découpe et sert exactement
     comme elle, dans un dossier à elle ; elle NE SE CHARGE QUE SI on la
     demande, livre par livre, si bien que l'ouverture de la page ne pèse pas
     un octet de plus pour qui ne la lit pas.
     Les deux Bibles ont une seule et même grille de versets : mêmes livres,
     mêmes slugs, mêmes chapitres, mêmes numéros, mêmes titres de section. Un
     seul index suffit donc aux deux, et les signets, les notes, les
     surlignages et les sélections désignent un verset par son livre, son
     chapitre et son numéro. Les signets, les notes et les surlignages restent
     pourtant propres à la traduction où ils ont été posés (voir cleV).
     Le choix est gardé PAR APPAREIL, comme la taille du texte et la barre
     repliée, et le panneau latéral des autres pages le retrouve tout seul :
     il affiche cette page-ci dans son tiroir. */
  var TRADS = {
    cherubin:  { nom: 'Chérubin',  dossier: '/bible-data' },
    seraphin: { nom: 'Séraphin', dossier: '/bible-data-seraphin' }
  };
  var TRAD_CLE = 'lv_traduction';
  var TRAD = 'cherubin';
  try { var tLu = localStorage.getItem(TRAD_CLE); if (tLu && TRADS[tLu]) TRAD = tLu; } catch(e) {}
  /* un cache par traduction : aller à l'autre et revenir ne recharge rien */
  var CACHES = { cherubin: {}, seraphin: {} };
  var CACHE = CACHES[TRAD];
  /* la place du lecteur, gardée le temps d'un changement de traduction */
  var repriseLecture = null;

