/* ============================================================
   LUMEN — sortir les polices d'une page de vidéo
   node fabrication/video-polices.js chemin/vers/la-video.html

   La skill video-animee intègre ses polices dans la page (en base64) : la
   moitié du poids de la page, que le téléphone devait télécharger et lire
   avant d'afficher quoi que ce soit, et de nouveau pour chaque vidéo. Ce
   script les range avec les polices des cours (racine/polices-cours/,
   nommées d'après l'empreinte de leur texte, comme le fait la fabrication
   pour le parcours) et ne laisse dans la page que leur adresse : la page
   s'allège, et le navigateur garde les polices une fois pour toutes les
   vidéos. Elles passent en « block », préchargées dès la tête : le texte
   ne change jamais de police sous les yeux. La page est réécrite sur place ; les polices nouvelles s'ajoutent
   au dépôt avec elle (documentation/diagrammes-videos.md).
   ============================================================ */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const page = process.argv[2];
if (!page || !fs.existsSync(page)) { console.error('Donnez le chemin de la page de la vidéo.'); process.exit(1); }
const DOSSIER = path.join(__dirname, '..', 'racine', 'polices-cours');
fs.mkdirSync(DOSSIER, { recursive: true });
let t = fs.readFileSync(page, 'utf8'), sorties = 0, nouvelles = 0;
t = t.replace(/url\((["']?)data:font\/woff2;base64,([A-Za-z0-9+/=]+)\1\)/g, (m, q, b) => {
  const h = crypto.createHash('sha256').update(b).digest('hex').slice(0, 24);
  const f = path.join(DOSSIER, h + '.woff2');
  if (!fs.existsSync(f)) { fs.writeFileSync(f, Buffer.from(b, 'base64')); nouvelles++; }
  sorties++;
  return `url(/polices-cours/${h}.woff2)`;
});
/* Les polices passent en « block » et se demandent dès la tête de la page :
   le texte du lecteur (barre, temps, sous-titres) paraît d'emblée dans sa
   vraie police au lieu d'en changer sous les yeux, et le film, qui attend
   ses polices pour dessiner, part plus tôt. */
t = t.replace(/font-display:\s*swap/g, 'font-display:block');
const adresses = [...new Set([...t.matchAll(/url\(\/polices-cours\/([0-9a-f]{24})\.woff2\)/g)].map(m => m[1]))];
t = t.replace(/<link rel="preload" href="\/polices-cours\/[^>]*>\n?/g, '');
t = t.replace('</head>', adresses.map(h => `<link rel="preload" href="/polices-cours/${h}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n') + '\n</head>');
fs.writeFileSync(page, t);
console.log(`${sorties} polices sorties de la page (${nouvelles} nouvelles dans racine/polices-cours/) ; la page pèse ${Math.round(Buffer.byteLength(t) / 1024)} Ko.`);
