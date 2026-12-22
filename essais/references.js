/* ============================================================
   LUMEN : les exemples de la recherche de versets
   La fabrication les relit avant de poser commun/references.js dans les
   pages : si l'un d'eux ne donne plus ce qui est écrit ici, elle s'arrête et
   la version en ligne reste en place. Une façon nouvelle d'écrire une
   référence s'ajoute ici en même temps que dans l'analyse.
   À la main : node essais/references.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

/* ce qu'on tape → les références comprises (« ? » : pas reconnu) */
const EXEMPLES = [
  /* une référence, ses abréviations, ses façons de dire */
  ['Jean 3:16', 'jean 3:16'],
  ['Jn 3, 16', 'jean 3:16'],
  ['jean3:16', 'jean 3:16'],
  ['saint Jean 3', 'jean 3'],
  ['Matthieu 7:6-8', 'matthieu 7:6-8'],
  ['Matthieu 7:8-6', 'matthieu 7:6-8'],
  ['Évangile selon saint Luc 1:46', 'luc 1:46'],
  ['lettre aux Romains 8:28', 'romains 8:28'],
  ['première lettre aux Corinthiens 13', '1-corinthiens 13'],
  ['1 Co 13:4-7', '1-corinthiens 13:4-7'],
  ['II Timothée 3:16', '2-timothee 3:16'],
  ['Psaume 23', 'psaumes 23'],
  ['Ps 119:105', 'psaumes 119:105'],
  ['Siracide 1:1', 'ecclesiastique 1:1'],
  ['Qohélet 3', 'ecclesiaste 3'],
  ['Cantique des cantiques 2:1', 'cantique-des-cantiques 2:1'],
  ['Apocalypse', 'apocalypse'],
  /* un livre d'un seul chapitre */
  ['Jude 3', 'jude 1:3'],
  /* les fautes de frappe, quand un seul livre est aussi proche */
  ['mathieu 5', 'matthieu 5'],
  ['apocalipse 21:4', 'apocalypse 21:4'],
  /* plusieurs références */
  ['Jean 3:16 ; Romains 8:28', 'jean 3:16 | romains 8:28'],
  ['Jean 3:16 ; 4:2', 'jean 3:16 | jean 4:2'],
  ['Jean 3:16, 18, 20-22', 'jean 3:16 | jean 3:18 | jean 3:20-22'],
  ['Jn 3, 16-18.21', 'jean 3:16-18 | jean 3:21'],
  ['Proverbes 3,5', 'proverbes 3:5'],
  /* ce qui n'existe pas, ou ne se devine pas */
  ['Jean 0', '?'],
  ['Jean 3:0', '?'],
  ['Jean 22', '?'],
  ['bonjour', '?'],
];

function livres() {
  const b = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'contenu', 'bible.json'), 'utf8'));
  return b.livres.map(l => ({ nom: l.nom, slug: l.slug, nch: l.nch }));
}
function lit(r) {
  if (!r) return '?';
  return r.slug + (r.ch ? ' ' + r.ch + (r.v1 ? ':' + r.v1 + (r.v2 > r.v1 ? '-' + r.v2 : '') : '') : '');
}
function verifie(source) {
  const { lvReferences, refDecoupe } = new Function(source + '\nreturn { lvReferences, refDecoupe };')();
  const R = lvReferences(livres());
  const faux = [];
  for (const [tape, attendu] of EXEMPLES) {
    const rendu = refDecoupe(tape).map(m => lit(R.analyse(m))).join(' | ') || '?';
    if (rendu !== attendu) faux.push(`« ${tape} » donne « ${rendu} », attendu « ${attendu} »`);
  }
  if (faux.length) throw new Error('recherche de versets : ' + faux.join(' ; '));
  return EXEMPLES.length;
}
module.exports = { verifie };

if (require.main === module) {
  const n = verifie(fs.readFileSync(path.join(__dirname, '..', 'commun', 'references.js'), 'utf8'));
  console.log(n + ' exemples de recherche relus, tous justes');
}
