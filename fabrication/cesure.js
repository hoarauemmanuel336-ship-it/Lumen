/* ============================================================
   LA COUPURE DES MOTS, LA MÊME DANS TOUS LES NAVIGATEURS
   ------------------------------------------------------------
   Écrit /js/cesure-<empreinte>.js (cesure/moteur.js avec les motifs du
   français, cesure/hyph-fr.tex) et rend le petit essai que publication.js
   pose en tête de chaque page.

   L'ESSAI : la page demande au navigateur de couper un mot français trop
   long pour sa place. S'il tient sur deux lignes, le navigateur sait couper,
   et rien d'autre ne se charge. Sinon le script s'écrit dans la page, avant
   son texte. Les cadres d'Étude (pages/etude.js) reçoivent la même balise
   par window.lvCesure, vide quand le navigateur coupe lui-même.
   LES LIGNES TROP VIDES (cesure/lignes.js) : tous les navigateurs reçoivent
   ce second script, sans l'attendre pour afficher la page ; les cadres
   d'Étude l'ont par window.lvLignes.
   Pour essayer la coupure dans un navigateur qui sait couper :
   ajouter ?cesure à l'adresse d'une page.
   ============================================================ */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = async function cesure(OUT, allegeJS) {
  const tex = fs.readFileSync(path.join(__dirname, 'cesure', 'hyph-fr.tex'), 'utf8');
  const motifs = /\\patterns\{([\s\S]*?)\}/.exec(tex.replace(/%.*$/gm, ''))[1].trim().split(/\s+/)
    /* le site écrit l'apostrophe courbe et ne donne au moteur que les lettres
       qui la suivent : les motifs à apostrophe ne serviraient pas */
    .filter(m => !/['’\-]/.test(m));
  if (motifs.length < 800) throw new Error('cesure : motifs du français illisibles');
  const code = await allegeJS(fs.readFileSync(path.join(__dirname, 'cesure', 'moteur.js'), 'utf8').replace('__MOTIFS__', () => motifs.join(' ')));
  const empreinte = (n, c) => {
    const f = '/js/' + n + '-' + crypto.createHash('sha1').update(c).digest('hex').slice(0, 10) + '.js';
    fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
    fs.writeFileSync(path.join(OUT, f), c);
    return f;
  };
  const nom = empreinte('cesure', code);
  const lignes = empreinte('lignes', await allegeJS(fs.readFileSync(path.join(__dirname, 'cesure', 'lignes.js'), 'utf8')));
  return '<script data-cesure>(function(){var h=document.documentElement,e=document.createElement("div"),ok=true;'
    + 'e.lang="fr";e.style.cssText="position:absolute;visibility:hidden;width:5em;font:16px/20px serif;-webkit-hyphens:auto;hyphens:auto";e.textContent="intérieurement";'
    + 'try{h.appendChild(e);ok=e.offsetHeight>30&&!/[?&]cesure\\b/.test(location.search);h.removeChild(e);}catch(_){}'
    + 'window.lvCesure=ok?"":"<script src=\\""+location.origin+"' + nom + '\\"></scr"+"ipt>";'
    + 'if(!ok)document.write(window.lvCesure);'
    + 'window.lvLignes="<script async src=\\""+location.origin+"' + lignes + '\\"></scr"+"ipt>";})();</scr' + 'ipt>'
    + '<script async src="' + lignes + '"></scr' + 'ipt>';
};
