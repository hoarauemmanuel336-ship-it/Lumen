/* ── UN DÉPÔT QUI NE CHANGE RIEN AU SITE NE LE RECONSTRUIT PAS ──
   Netlify lance ce script avant chaque fabrication (« ignore » dans
   netlify.toml). Chaque mise en ligne coûte des crédits Netlify
   (documentation/frais.md) : quand un dépôt ne touche que des fichiers dont
   le site ne se sert jamais, la fabrication donnerait exactement le même
   site, et Netlify s'en passe. Ces fichiers sont ceux de l'IA et des robots :
   la documentation, le guide du projet, le README et les robots GitHub.
   Sortie 0 : Netlify ne reconstruit pas. Sortie 1 : il reconstruit.
   Dans le doute (pas de dépôt précédent, git qui échoue, aucun fichier
   changé), le site se reconstruit. */
const { execSync } = require('child_process');

const HORS_SITE = [/^documentation\//, /^CLAUDE\.md$/, /^README\.md$/, /^\.github\//];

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
