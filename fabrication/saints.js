/* ── LES SAINTS ──
   Lit les vies écrites dans contenu/saints/ (un fichier par saint, voir
   documentation/saints.md, « Les vies des saints ») et rend de quoi faire la
   liste (/saints.html) et la page de chaque saint (/saints/<nom>.html), et les noms que cherche la loupe :
   build-bi.js en écrit le contenu dans site/vies/, que le robot du site
   range dans le coffre, et le serveur le pose dans le gabarit de la page
   (netlify/edge-functions/vies.js). Chaque vie est ainsi une vraie page,
   écrite en entier dans son HTML : elle s'ouvre aussitôt et les moteurs de
   recherche la lisent. Une vie mal remplie (champ, image, verset
   qui n'est pas celui de la Chérubin) arrête la fabrication. */
const fs = require('fs');

const DOS = 'contenu/saints/';
/* les époques de la liste, dans l'ordre du temps ; une époque sans vie
   n'y paraît pas */
const EPOQUES = [
  ['apotres', 'Au temps des Apôtres'],
  ['martyrs-peres', 'Les martyrs et les Pères de l’Église'],
  ['moyen-age', 'Le Moyen Âge'],
  ['temps-modernes', 'De la Renaissance au XVIIIe siècle'],
  ['depuis-1800', 'Depuis le XIXe siècle'],
];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const NB = '\u00a0';
const typo = t => String(t).replace(/'/g, '’').replace(/ ([:;!?»])/g, NB + '$1').replace(/« /g, '«' + NB)
  .replace(/(\d) (?=ans\b|(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b)/g, '$1' + NB).replace(/\b([A-ZÉ][\wéèïç-]+) (?=(?:I{1,3}|IV|VI{0,3}|IX|XI{0,3}|XIV|XVI?|XXIII)\b)/g, '$1' + NB);
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* « XIXe », « 1er » : l'exposant à la française */
const exposants = h => h.replace(/(\d)-(\d)/g, '$1\u2011$2').replace(/\b([IVX]+)e\b/g, '$1<sup>e</sup>').replace(/\b1er\b/g, '1<sup>er</sup>');
const enHTML = t => exposants(esc(typo(t)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>'));

/* largeur et hauteur d'un JPEG, pour que la page lui garde sa place */
function mesureJPEG(b, f) {
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) break;
    const m = b[i + 1], l = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + l;
  }
  throw new Error('saints : image illisible, ' + f);
}

/* chaque verset cité (« *« … »* **Livre c:v** ») doit être mot pour mot
   celui de la Chérubin, à la typographie près */
function controleVersets(texte, f, bible) {
  const nu = t => t.replace(/[«»“”"’'\s\u00a0\u202f]/g, '').toLowerCase();
  for (const m of texte.matchAll(/\*« ([^*]+) »\*\s+\*\*(.+?) (\d+):(\d+)(?:-(\d+))?\*\*/g)) {
    const l = bible.livres.find(x => x.nom === m[2] || x.nom.startsWith(m[2] + ' des ')), ch = l && bible.textes[l.slug] && bible.textes[l.slug][m[3]];
    if (!ch) throw new Error(`saints : référence introuvable, ${m[2]} ${m[3]}:${m[4]} (${f})`);
    let suite = '';
    for (let v = +m[4]; v <= +(m[5] || m[4]); v++) suite += ch[v] || '';
    if (!nu(suite).includes(nu(m[1]))) throw new Error(`saints : « ${m[1].slice(0, 60)}… » n'est pas le texte de la Chérubin, ${m[2]} ${m[3]}:${m[4]} (${f})`);
  }
}

/* la légende d'une image, puis son crédit, qui mène à sa page */
const credit = (legende, auteur, licence, source) => `${enHTML(legende.replace(/\.$/, ''))} (<a href="${esc(source)}" rel="noopener">${enHTML([auteur, licence, 'Wikimedia Commons'].filter(x => x !== '-').join(', '))}</a>)`;

/* la fiche : la naissance et la mort en tête, côte à côte (« duo ») quand
   toutes deux sont assez courtes pour tenir dans une demi-largeur ; le reste
   dans l'ordre du fichier. « à » ne reste jamais seul au bout d'une ligne. */
function ficheHTML(fiche) {
  if (!fiche.length) return '';
  const tete = ['Naissance', 'Mort'].map(c => fiche.find(l => l[0] === c));
  const duo = tete.every(l => l && l[1].length <= 40);
  const lignes = duo ? [...tete, ...fiche.filter(l => !tete.includes(l))] : fiche;
  return `<dl>${lignes.map(l => `<div${duo && tete.includes(l) ? ' class="duo"' : ''}><dt>${enHTML(l[0])}</dt><dd>${enHTML(l[1].replace(/(^|[ (])([àÀ]) /g, '$1$2' + NB))}</dd></div>`).join('')}</dl>`;
}

module.exports = function saints(bible) {
  if (!fs.existsSync(DOS)) return null;
  const vies = [];
  /* les images vivent dans le coffre ; l'inventaire dit leur taille et
     l'empreinte que porte leur nom (fabrication/images-saints.js) */
  const inv = JSON.parse(fs.readFileSync(DOS + 'images.json', 'utf8'));
  const pose = f => {
    const i = inv[f];
    if (!i) throw new Error('saints : image absente de l’inventaire, ' + f + ' (lancez fabrication/images-saints.js)');
    return { src: '/saints/images/' + f.replace(/\.jpg$/, `-${i.e}.jpg`), taille: [i.l, i.h] };
  };
  for (const f of fs.readdirSync(DOS).filter(x => x.endsWith('.md')).sort()) {
    const m = fs.readFileSync(DOS + f, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
    if (!m) throw new Error('saints : en-tête absent, ' + f);
    const v = { slug: f.replace(/\.md$/, ''), fiche: [] };
    for (const l of m[1].split('\n')) {
      const i = l.indexOf(':'), c = l.slice(0, i).trim(), t = l.slice(i + 1).trim();
      if (c === 'fiche') { const k = t.indexOf(' | '); if (k < 0) throw new Error('saints : ligne de fiche mal écrite, ' + f); v.fiche.push([t.slice(0, k), t.slice(k + 3)]); } else v[c] = t;
    }
    for (const c of ['nom', 'qualite', 'dates', 'fete', 'periode', 'annee', 'resume', 'legende', 'image_auteur', 'image_licence', 'image_source']) {
      if (!v[c]) throw new Error(`saints : « ${c} » manque dans ${f}`);
    }
    if (!/^\d\d-\d\d$/.test(v.fete)) throw new Error('saints : fête mal écrite (MM-JJ), ' + f);
    if (!EPOQUES.some(e => e[0] === v.periode)) throw new Error('saints : époque inconnue, ' + f);
    controleVersets(m[2], f, bible);
    /* « ## » ouvre une partie, au sommaire, « ### » une section dedans, « ![image] » pose
       une image au bord du texte :
       ![fichier.jpg | légende | auteur (« - » sans) | licence | page Commons] */
    v.sommaire = [];
    v.html = m[2].trim().split(/\n\s*\n/).map(p => {
      p = p.replace(/\s*\n\s*/g, ' ').trim();
      const t = p.match(/^(##|###) (.+)$/), g = p.match(/^!\[(.+)\]$/);
      if (t) {
        const partie = t[1] === '##', titre = enHTML(t[2]);
        const id = t[2].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (partie) v.sommaire.push({ id, titre });
        else if (!v.sommaire.length) throw new Error('saints : section sans partie, ' + f);
        /* les années entre parenthèses, au bout du titre d'une partie, vont
           sous lui, sans parenthèses ; son chiffre romain vient de la feuille
           (habillage/saints.css) */
        const an = partie && titre.match(/^(.+?)\s*\(([^()]*\d[^()]*)\)$/);
        return partie ? `<h2 id="${id}"><span>${an ? an[1] : titre}</span>${an ? ` <small>${an[2]}</small>` : ''}</h2>` : `<h3 id="${id}">${titre}</h3>`;
      }
      if (g) {
        const [n, leg, aut, lic, src] = g[1].split(' | ');
        if (!src) throw new Error('saints : image mal écrite, ' + f + ' (' + n + ')');
        const im = pose(n);
        return `<figure class="vs-image"><img src="${im.src}" alt="" width="${im.taille[0]}" height="${im.taille[1]}" style="--r:${(im.taille[0] / im.taille[1]).toFixed(4)}" loading="lazy"><figcaption>${credit(leg, aut, lic, src)}</figcaption></figure>`;
      }
      return '<p>' + enHTML(p) + '</p>';
    }).join('\n');
    v.img = pose(`${v.slug}.jpg`);
    v.vignette = pose(`${v.slug}-vignette.jpg`);
    const [mo, j] = v.fete.split('-').map(Number);
    v.feteDite = (j === 1 ? '1er' : j) + ' ' + MOIS[mo - 1];
    vies.push(v);
  }
  vies.sort((a, b) => a.annee - b.annee || a.nom.localeCompare(b.nom, 'fr'));

  const CHEV = '<span class="ic-chev" aria-hidden="true">›</span>';
  /* La liste, époque par époque (Emmanuel a choisi cette présentation parmi
     trois maquettes) : le saint du jour d'un côté, de l'autre les saints de
     l'époque choisie, sans l'année devant leur nom (« supprime les numéros »).
     Toutes les époques sont écrites dans la page, pour les moteurs de
     recherche ; pages/saints.js n'en montre qu'une. */
  const epoques = EPOQUES.map(([cle, titre]) => ({ cle, titre: exposants(titre), vies: vies.filter(v => v.periode === cle) })).filter(e => e.vies.length);
  const liste = `<div class="vue st">
      <h1 class="titre-cache">Les saints</h1>
      <div class="st-epoques" role="group" aria-label="Choisir une époque">${epoques.map(e => `<button type="button" data-e="${e.cle}">${e.titre}</button>`).join('')}</div>
      <section class="st-jour" id="st-jour"></section>
      <div class="st-tour"><button type="button" data-pas="-1" aria-label="Époque précédente">‹</button><span class="st-tour-nom" aria-live="polite"></span><button type="button" data-pas="1" aria-label="Époque suivante">›</button></div>
      <div class="st-liste">
        ${epoques.map(e => `<section class="st-epoque" data-e="${e.cle}"><h2>${e.titre}</h2><ul>${e.vies.map(v =>
        `<li><a class="st-l" href="/saints/${v.slug}.html"><span><span class="st-l-nom">${esc(typo(v.nom))}${CHEV}</span>`
        + `<span class="st-l-q">${enHTML(v.qualite[0].toUpperCase() + v.qualite.slice(1))}, ${exposants(v.feteDite.replace(' ', NB))}</span></span>`
        + `<img src="${v.vignette.src}" alt="" width="60" height="74" loading="lazy"></a></li>`).join('')}</ul></section>`).join('')}
      </div>
  </div>
  <script>window.LV_VIES=${JSON.stringify(vies.map(v => ({
    s: v.slug, n: typo(v.nom), f: v.fete, r: typo(v.resume), v: v.vignette.src, g: v.img.src, e: v.periode,
    q: enHTML(v.qualite[0].toUpperCase() + v.qualite.slice(1)) + ', ' + enHTML(v.dates)
  }))).replace(/</g, '\\u003c')};</script>`;

  const pages = vies.map((v, i) => {
    const av = vies[i - 1], ap = vies[i + 1], [l, h] = v.img.taille;
    return {
      slug: v.slug, chemin: `/saints/${v.slug}.html`,
      titre: esc(typo(v.nom)) + ' : sa vie · Lumen Veritatis', description: esc(typo(v.resume)),
      main: `<article class="vue vs${v.sommaire.length ? ' vs-longue' : ''}">
    ${v.sommaire.length ? `<nav class="vs-som" id="vs-som" aria-label="Sommaire"><ul>${v.sommaire.map(x => `<li><a href="#${x.id}">${x.titre}</a></li>`).join('')}</ul></nav>` : ''}
    <div class="vs-page">
    <a class="vs-retour" href="/saints.html">← Les saints</a>
    <h1>${esc(typo(v.nom))}</h1>
    <p class="vs-q">${enHTML(v.qualite)}</p>
    <p class="vs-d">${enHTML(v.dates[0].toUpperCase() + v.dates.slice(1))}. Fête le ${exposants(v.feteDite)}.</p>
    <div class="vs-corps">
      <aside class="vs-img"><figure><img src="${v.img.src}" alt="${esc(typo(v.nom))}" width="${l}" height="${h}" style="--r:${(l / h).toFixed(4)}" fetchpriority="high"><figcaption>${credit(v.legende, v.image_auteur, v.image_licence, v.image_source)}</figcaption></figure>${ficheHTML(v.fiche)}</aside>
      <div class="vs-texte">
${v.html}
      </div>
    </div>
    <nav class="vs-suite" aria-label="Autres vies">${av ? `<a href="/saints/${av.slug}.html">‹ ${esc(typo(av.nom))}</a>` : ''}${ap ? `<a class="vs-apres" href="/saints/${ap.slug}.html">${esc(typo(ap.nom))} ›</a>` : ''}</nav>
    </div>
  </article>`,
    };
  });
  /* slug, nom, qui il était, autres noms sous lesquels on le cherche */
  const noms = vies.map(v => [v.slug, esc(typo(v.nom)), enHTML(v.qualite[0].toUpperCase() + v.qualite.slice(1)) + ', ' + enHTML(v.dates), v.aussi || '']);
  return { liste, pages, noms };
};

module.exports.mesureJPEG = mesureJPEG;
