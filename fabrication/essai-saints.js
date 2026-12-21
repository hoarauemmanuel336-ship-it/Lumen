/* ── ESSAYER LES PAGES DES SAINTS ──
   En ligne, le serveur assemble ces pages à la demande (netlify/
   edge-functions/vies.js). Pour les essayer dans un navigateur après la
   fabrication, ce script les assemble dans site/ (saints.html et
   saints/<nom>.html), avec les images du dossier local. Il ne sert qu'aux
   essais : Netlify ne le lance pas. */
const fs = require('fs');
(async () => {
  const src = fs.readFileSync('netlify/serveur/vies.js', 'utf8');
  const { assemble } = await import('data:text/javascript,' + encodeURIComponent(src));
  const lis = f => fs.readFileSync('site/' + f, 'utf8');
  fs.mkdirSync('site/saints/images', { recursive: true });
  fs.writeFileSync('site/saints.html', assemble(lis('gabarits/saints.html'), JSON.parse(lis('vies/liste.json'))));
  fs.copyFileSync('site/vies/noms.json', 'site/saints/noms.json');
  let n = 0;
  for (const f of fs.readdirSync('site/vies').filter(x => /^v-.*\.json$/.test(x))) {
    fs.writeFileSync('site/saints/' + f.slice(2, -5) + '.html', assemble(lis('gabarits/saint.html'), JSON.parse(lis('vies/' + f)))); n++;
  }
  const inv = JSON.parse(fs.readFileSync('contenu/saints/images.json', 'utf8')), abs = [];
  for (const [f, i] of Object.entries(inv)) {
    const s = 'contenu/saints/images/' + f;
    if (fs.existsSync(s)) fs.copyFileSync(s, 'site/saints/images/' + f.replace(/\.jpg$/, `-${i.e}.jpg`)); else abs.push(f);
  }
  console.log(n + ' vies assemblées' + (abs.length ? ', images absentes de ce poste : ' + abs.length : ''));
})();
