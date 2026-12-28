/* ── UN DÉPÔT QUI NE CHANGE RIEN AU SITE EN LIGNE NE LE RECONSTRUIT PAS ──
   Netlify lance ce script avant chaque fabrication (« ignore » dans
   netlify.toml). Chaque mise en ligne coûte des crédits Netlify
   (documentation/frais.md) : quand un dépôt ne touche que des fichiers dont
   le site en ligne ne se sert pas tels que Netlify les publie, Netlify s'en
   passe. Ce sont ceux de l'IA et des robots, dont le site ne se sert
   jamais : la documentation, le guide du projet, le README et les robots
   GitHub ; et ceux que le site lit dans le coffre, où le robot du site les range à
   chaque dépôt (.github/workflows/site.yml, netlify/edge-functions/
   fichiers.js) : le catalogue des vues d'ensemble, le sommaire des cours,
   le texte des audios, la page des nouveautés, les vies des saints et les
   essais, avec leur lecteur (fabrication/essais/). Un audio, un essai, un diagramme, un cours refait ou une vie nouvelle paraît ainsi sans reconstruction ; la fabrication
   suivante les reprend dans la page.
   Sortie 0 : Netlify ne reconstruit pas. Sortie 1 : il reconstruit.
   Dans le doute (pas de dépôt précédent, git qui échoue, aucun fichier
   changé), le site se reconstruit. */
const { execSync } = require('child_process');

const HORS_SITE = [/^documentation\//, /^CLAUDE\.md$/, /^README\.md$/, /^\.github\//,
  /^parcours\/diagrammes\.json$/, /^parcours\/cours-sommaire\.json$/, /^contenu\/audios\//, /^contenu\/audios-textes\//,
  /^racine\/nouveautes\.html$/, /^contenu\/saints\//, /^contenu\/essais\//,
  /^fabrication\/essais\//, /^fabrication\/sans-reconstruire\.js$/];

function fichiersChanges() {
  const avant = process.env.CACHED_COMMIT_REF, apres = process.env.COMMIT_REF;
  if (!avant || !apres || avant === apres) return null;
  try {
    return execSync(`git diff --name-only ${avant} ${apres}`, { encoding: 'utf8' })
      .split('\n').map(l => l.trim()).filter(Boolean);
  } catch (e) { return null; }
}

const liste = fichiersChanges();
const horsSite = !!(liste && liste.length && liste.every(f => HORS_SITE.some(r => r.test(f))));
console.log(horsSite
  ? 'Seuls des fichiers hors du site ont changé (' + liste.join(', ') + ') : pas de reconstruction.'
  : 'Le site se reconstruit.');
process.exit(horsSite ? 0 : 1);
