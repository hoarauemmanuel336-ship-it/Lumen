/* ── LES IMAGES DES SAINTS, VERS LE COFFRE ──
   Les images des vies vivent dans le coffre R2 (vies/images/), pas dans le
   dépôt : deux cent trente vies illustrées alourdiraient chaque fabrication.
   Le dépôt n'en garde que l'inventaire (contenu/saints/images.json) : la
   taille de chacune, pour que la page lui tienne sa place, et l'empreinte
   que porte son nom.
     node fabrication/images-saints.js [dossier d'envoi]
   met l'inventaire à jour d'après contenu/saints/images/ (dossier local, que
   git ignore) et, si un dossier est donné, y prépare envoi/ avec les images
   nouvelles : on pousse ce dossier seul sur une branche « envoi/… »
   (documentation/saints.md, « Les images »). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { mesureJPEG } = require('./saints.js');
const DOS = 'contenu/saints/images/', INV = 'contenu/saints/images.json';
const inv = fs.existsSync(INV) ? JSON.parse(fs.readFileSync(INV, 'utf8')) : {};
const neuves = [];
for (const f of fs.readdirSync(DOS).filter(x => x.endsWith('.jpg')).sort()) {
  if (!/^[a-z0-9][a-z0-9-]{0,120}\.jpg$/.test(f)) throw new Error('nom d’image refusé (minuscules, chiffres, tirets) : ' + f);
  const b = fs.readFileSync(DOS + f), e = crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), [l, h] = mesureJPEG(b, f);
  if (l > 1280 || b.length > 600000) throw new Error('image trop lourde : ' + f);
  if (!inv[f] || inv[f].e !== e) { neuves.push([f, e]); inv[f] = { e, l, h }; }
}
fs.writeFileSync(INV, '{\n' + Object.keys(inv).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(inv[k])}`).join(',\n') + '\n}\n');
const dest = process.argv[2];
if (dest) {
  fs.mkdirSync(path.join(dest, 'envoi'), { recursive: true });
  const entrees = neuves.map(([f, e]) => { const n = f.replace(/\.jpg$/, `-${e}.jpg`); fs.copyFileSync(DOS + f, path.join(dest, 'envoi', n)); return { espece: 'image-vie', fichier: n }; });
  fs.writeFileSync(path.join(dest, 'envoi', 'envoi.json'), JSON.stringify({ entrees }, null, 1));
}
console.log(neuves.length + ' image(s) nouvelle(s), ' + Object.keys(inv).length + ' à l’inventaire');
