/* ════════════════════════════════════════════════════════════════════
   LE TEXTE D'UN AUDIO D'ÉTUDE, QUI SUIT LA VOIX
   ════════════════════════════════════════════════════════════════════
   node fabrication/audio-texte.js <texte pour ElevenLabs> <instants> <nom>

   · le texte : celui qu'a lu ElevenLabs, les paragraphes séparés par une
     ligne vide (les indications de voix entre crochets sont ignorées) ;
   · les instants : ce que rend le robot d'alignement (dépôt relais-images,
     `{"mots": [{"m": "…", "t": 1.23, "f": 1.5}, …]}`), mesuré sur la voix
     même qui est dans le coffre ;
   · le nom : celui de l'audio, sans « .mp3 » (94-la-priere).

   Le texte affiché : contenu/audios-textes/<nom>.txt, quand il existe. C'est
   le texte de la voix tel qu'il se lit sur le site : chaque citation de la
   Bible en italique (*« … »*), sa référence en gras après elle
   (**Luc 11:1**), comme partout sur le site ; la voix ne dit pas les
   références, qui paraissent seulement à l'écran, à la fin de la citation.
   Un mot que la voix dirait sans qu'il soit affiché est sauté.
   Les mots affichés reçoivent les instants des mots lus qui leur répondent ;
   un mot affiché sans mot lu prend l'instant de son voisin.

   Il écrit contenu/audios/<nom>.json : chaque mot avec l'instant où la voix
   le commence (et « i » pour l'italique, « r » pour une référence), et le
   premier mot de chaque paragraphe. La page d'écoute (pages/etude.js, LES
   AUDIOS) le lit pour faire suivre le texte à la voix. Le robot découpe les
   mots aux espaces, parfois aussi aux espaces insécables : l'outil prend le
   découpage qui redonne ses mots (les mêmes lettres, la ponctuation pouvant
   différer), et s'arrête si aucun ne convient. Il se relance sans risque.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs');
const [texteF, instantsF, nom] = process.argv.slice(2);
if (!texteF || !instantsF || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(nom || '')) {
  console.error('Usage : node fabrication/audio-texte.js <texte> <instants> <nom sans .mp3>');
  process.exit(1);
}
const mots = JSON.parse(fs.readFileSync(instantsF, 'utf8')).mots || [];
const paras = fs.readFileSync(texteF, 'utf8').replace(/\r/g, '').split(/\n[ \t]*\n/)
  .map(p => p.replace(/\[[^\]\n]*\]/g, ' ').trim()).filter(Boolean);
const lettres = w => w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const decoupes = [/[^ \t\n]+/g, /[^\s\u00a0\u202f]+/g];
let debuts = null;
for (const re of decoupes) {
  const d = [], tous = [];
  for (const p of paras) { const w = p.match(re) || []; if (!w.length) continue; d.push(tous.length); tous.push(...w); }
  /* les lettres doivent être les mêmes ; seule la ponctuation peut différer
     (une prise régénérée qui a reçu un point de plus) : le texte affiché
     prend alors les mots tels que la voix les a lus */
  if (tous.length === mots.length && tous.every((w, i) => lettres(w) === lettres(mots[i].m))) { debuts = d; break; }
}
if (!debuts) {
  console.error('Les mots du texte ne sont pas ceux des instants : vérifiez que les deux viennent de la même voix.');
  process.exit(1);
}
let sortie;
const afficheF = `contenu/audios-textes/${nom}.txt`;
if (fs.existsSync(afficheF)) {
  /* les mots affichés, avec leur style ; une référence en gras reste un seul
     mot (ses espaces deviennent insécables) */
  const D = [], dParas = [];
  const parasA = fs.readFileSync(afficheF, 'utf8').replace(/\r/g, '').split(/\n[ \t]*\n/).map(p => p.trim()).filter(Boolean);
  for (const p of parasA) {
    dParas.push(D.length);
    for (const seg of p.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
      if (!seg) continue;
      if (seg.startsWith('**')) { D.push({ w: seg.slice(2, -2).trim().replace(/\s+/g, '\u00a0'), s: 'r' }); continue; }
      const it = seg.startsWith('*');
      /* une virgule ou un point qui suit un mot en italique ou une référence
         se colle à lui : l'espace qui sépare deux mots n'y a pas sa place */
      let brut = it ? seg.slice(1, -1) : seg;
      const colle = !it && D.length > dParas[dParas.length - 1] && brut.match(/^[,.…)]+/);
      if (colle) { D[D.length - 1].w += colle[0]; brut = brut.slice(colle[0].length); }
      const suite = brut.split(/[\s\u00a0\u202f]+/).filter(Boolean);
      /* une élision juste avant l'italique (l'*Iliade*, qu'*« inclinant*)
         reste collée à ce qui la suit, sans espace entre les deux */
      if (it && D.length > dParas[dParas.length - 1] && /[’']$/.test(D[D.length - 1].w)) {
        const d = D[D.length - 1]; d.w += suite.shift();
        if (!/«$/.test(d.w)) d.s = 'i';
      }
      for (const w of suite) D.push({ w, s: it ? 'i' : '' });
    }
  }
  /* chaque mot affiché qui a des lettres cherche son mot lu ; les mots lus
     de plus sont sautés, un mot affiché qui manque à la
     voix reste sans instant et prendra celui de son voisin */
  const L = mots.map(m => lettres(m.m));
  let i = 0, sautes = 0, manques = 0;
  for (let x = 0; x < D.length; x++) {
    const d = D[x], l = d.s === 'r' ? '' : lettres(d.w);
    if (!l || d.t != null) continue;
    let k = -1;
    /* la voix a lu d'un seul mot ce qui s'affiche en deux (qu'« inclinant) */
    if (/[’']«$/.test(d.w) && D[x + 1] && L[i] === l + lettres(D[x + 1].w)) { d.t = D[x + 1].t = mots[i].t; i++; continue; }
    for (let n = i; n < Math.min(L.length, i + 25); n++) if (L[n] === l) { k = n; break; }
    if (k < 0) { manques++; continue; }
    sautes += k - i; d.t = mots[k].t; i = k + 1;
  }
  if (manques > 3 || i < L.length - 2) {
    console.error(`Le texte affiché ne suit pas la voix (${manques} mots sans voix) : vérifiez ${afficheF}.`);
    process.exit(1);
  }
  /* « et la ponctuation détachée prennent l'instant du mot qui suit, le reste
     celui du mot qui précède ; une référence paraît un instant après la fin
     de sa citation */
  for (let n = 0; n < D.length; n++) {
    if (D[n].t != null) continue;
    const av = D.slice(0, n).reverse().find(x => x.t != null), ap = D.slice(n + 1).find(x => x.t != null);
    if (D[n].s === 'r' && av) D[n].t = ap ? Math.min(av.t + 0.4, (av.t + ap.t) / 2) : av.t + 0.4;
    else if (/^«/.test(D[n].w) && ap) D[n].t = ap.t;
    else D[n].t = av ? av.t : (ap ? ap.t : 0);
  }
  sortie = { mots: D.map(d => d.s ? [Math.round(d.t * 100) / 100, d.w, d.s] : [Math.round(d.t * 100) / 100, d.w]), paragraphes: dParas };
  console.log(`texte affiché : ${D.length} mots, ${sautes} mots lus non affichés, ${manques} mots affichés sans voix`);
} else {
  sortie = { mots: mots.map(m => [Math.round(m.t * 100) / 100, m.m]), paragraphes: debuts };
}
fs.mkdirSync('contenu/audios', { recursive: true });
fs.writeFileSync(`contenu/audios/${nom}.json`, JSON.stringify(sortie) + '\n');
console.log(`contenu/audios/${nom}.json : ${sortie.mots.length} mots, ${sortie.paragraphes.length} paragraphes`);
