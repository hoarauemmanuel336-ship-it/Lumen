/* ============================================================
   LUMEN : les pages rangées en morceaux
   Les scripts d'Étude, de la Bible, de Mémoriser et de l'accueil sont longs.
   Chacun se range en morceaux, un par sujet, dans un dossier à son nom
   (pages/etude/, pages/bible/…). Le fichier de la page (pages/etude.js,
   pages/bible.html…) garde l'ordre des morceaux, une marque par ligne :
       LV_MORCEAU etude/lecture.js, entre barre oblique et étoile, en début de ligne.
   Les morceaux d'une page sont les parties d'un même script, mises bout à
   bout : une fonction d'un morceau se sert de celles des autres, et l'ordre
   compte. La fabrication les remet en place ; un morceau absent, ou un
   fichier du dossier qu'aucune marque ne nomme, l'arrête.
   Lire une page entière : node fabrication/morceaux.js pages/etude.js
   Chercher : grep -rn « ce qu'on cherche » pages/
   ============================================================ */
const fs = require('fs');
const path = require('path');

const MARQUE = /^\/\*LV_MORCEAU ([a-z0-9-]+\/[a-z0-9-]+\.(?:js|css))\*\/\n/gm;

function lit(fichier) {
  const dossier = path.dirname(fichier), nommes = new Set();
  const texte = fs.readFileSync(fichier, 'utf8').replace(MARQUE, (_, m) => {
    if (nommes.has(m)) throw new Error('morceaux : ' + m + ' est nommé deux fois dans ' + fichier);
    nommes.add(m);
    return fs.readFileSync(path.join(dossier, m), 'utf8');
  });
  if (texte.includes('/*LV_MORCEAU')) throw new Error('morceaux : marque mal écrite dans ' + fichier);
  for (const d of new Set([...nommes].map(m => path.dirname(m)))) {
    for (const f of fs.readdirSync(path.join(dossier, d))) {
      if (!nommes.has(d + '/' + f)) throw new Error('morceaux : ' + d + '/' + f + ' n’est nommé nulle part dans ' + fichier);
    }
  }
  return texte;
}
module.exports = { lit };

if (require.main === module) process.stdout.write(lit(process.argv[2]));
