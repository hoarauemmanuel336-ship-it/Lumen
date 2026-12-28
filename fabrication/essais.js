/* ── LES ESSAIS ──
   Un essai répond à une question du parcours. Ils s'écrivent dans
   contenu/essais/, un fichier par bloc du parcours, dans l'ordre des blocs
   (documentation/essais.md). Ce script en fait, pour chaque bloc, une page
   de lecture à l'allure d'un cours (fabrication/essais/), qu'Étude ouvre
   dans son lecteur, et la liste des questions que montre l'onglet
   « Essais ». Le robot du site range ces pages dans le coffre
   (/parcours/essais/) : une correction paraît sans reconstruction. */
const fs = require('fs');
const crypto = require('crypto');

const DOS = 'contenu/essais/', LECTEUR = 'fabrication/essais/';
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const deux = n => String(n).padStart(2, '0');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* le gras et l'italique du texte ; les balises n'y entrent pas */
const riche = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const FIN = 'Réponse à la question de départ';

/* un fichier : « # Titre », « **Question** », l'ouverture, puis « ## I. Partie »,
   « ### Intertitre » au besoin, et « ## Réponse à la question de départ » */
function lit(fichier) {
  const E = [];
  let e = null, p = null;
  for (const bloc of fs.readFileSync(DOS + fichier, 'utf8').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean)) {
    const faute = m => { throw new Error(`essais : ${m}, ${fichier}, « ${bloc.slice(0, 60)} »`); };
    if (/\n/.test(bloc)) faute('un paragraphe tient sur une ligne');
    let m;
    if ((m = /^# (.+)$/.exec(bloc))) { e = { titre: m[1], question: '', ouverture: [], parties: [], reponse: null }; p = null; E.push(e); }
    else if (!e) faute('texte avant le premier essai');
    else if (!e.question) { if (!(m = /^\*\*(.+)\*\*$/.exec(bloc))) faute('la question manque sous le titre'); e.question = m[1]; }
    else if ((m = /^## (.+)$/.exec(bloc))) {
      if (e.reponse) faute('une partie suit la réponse');
      if (m[1] === FIN) e.reponse = p = { corps: [] };
      else {
        const r = /^([IVX]+)\. (.+)$/.exec(m[1]);
        if (!r || r[1] !== ROM[e.parties.length]) faute('partie mal numérotée');
        e.parties.push(p = { titre: r[2], corps: [] });
      }
    }
    else if ((m = /^### (.+)$/.exec(bloc))) { if (!p) faute('intertitre hors d’une partie'); p.corps.push(['h4', m[1]]); }
    else if (/^(#|>|- |\d+\. |\||---)/.test(bloc)) faute('forme que le lecteur ne connaît pas');
    else (p ? p.corps : e.ouverture).push(['p', bloc]);
  }
  for (const x of E) if (!x.ouverture.length || !x.parties.length || !x.reponse || !x.reponse.corps.length)
    throw new Error(`essais : essai incomplet, ${fichier}, « ${x.titre} »`);
  return E;
}

/* les versets cités, comparés à la Chérubin : une correction de la Bible se
   reporte ainsi dans les essais. Ils se signalent sans arrêter la
   fabrication, pour que la correction de la Bible paraisse d'abord. */
function versetsQuiDifferent(R) {
  const B = {};
  for (const l of JSON.parse(fs.readFileSync('contenu/bible.json', 'utf8')).data)
    for (const c of l.chapitres) for (const v of c.versets) B[`${l.nom} ${c.n}:${v.v}`] = v.t;
  const net = s => s.replace(/[“”«»*]/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').replace(/^[\s.,;:]+|[\s.,;:]+$/g, '');
  const F = [];
  for (const e of R.flatMap(b => b.essais)) {
    const texte = [...e.ouverture, ...e.parties.flatMap(p => p.corps), ...e.reponse.corps].map(x => x[1]).join('\n');
    for (const [, cite, ref] of texte.matchAll(/\*«([^*]+)»\*[.,]?\s*\*\*([^*]+)\*\*/g)) {
      const m = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/.exec(ref.trim());
      let dit = '';
      if (m) for (let v = +m[3]; v <= +(m[4] || m[3]); v++) dit += ' ' + (B[`${m[1] === 'Psaume' ? 'Psaumes' : m[1]} ${m[2]}:${v}`] || '¤');
      if (!m || /¤/.test(dit) || !net(dit).includes(net(cite))) F.push(`essai ${e.n}, ${ref}`);
    }
  }
  return F;
}

/* blocs : les noms des blocs du parcours, dans l'ordre ; adresse : celle du site ; ouvert : les moteurs de recherche sont admis */
module.exports = function (blocs, adresse, ouvert) {
  const fichiers = fs.existsSync(DOS) ? fs.readdirSync(DOS).filter(f => /\.md$/.test(f)).sort() : [];
  if (!fichiers.length) return null;
  const css = fs.readFileSync(LECTEUR + 'polices.css', 'utf8') + fs.readFileSync(LECTEUR + 'lecteur.css', 'utf8');
  const js = fs.readFileSync(LECTEUR + 'lecteur.js', 'utf8');
  const corps = L => L.map(([b, t]) => `<${b}>${riche(t)}</${b}>`).join('\n');
  let n = 0;
  const vues = new Map();
  const R = blocs.map((nom, i) => {
    const f = fichiers.find(x => x.startsWith(deux(i + 1) + '-'));
    if (!f) return { nom, fichier: '', essais: [] };
    const E = lit(f).map(e => ({ ...e, n: ++n }));
    for (const e of E) { if (vues.has(e.question)) throw new Error('essais : question posée deux fois, « ' + e.question + ' »'); vues.set(e.question, 1); }
    const fichier = `essais-${deux(i + 1)}.html`;
    const lien = (e, cls, lib) => e
      ? `<a class="${cls}" href="#e${e.n}"><span class="nv-l">${lib}</span><span class="nv-t">${riche(e.titre)}</span></a>`
      : `<a class="${cls} cache" aria-hidden="true" tabindex="-1"><span class="nv-l">${lib}</span><span class="nv-t">·</span></a>`;
    const pages = E.map((e, k) => `<section class="pg lec${k ? '' : ' on'}" id="e${e.n}" data-barre="${esc(`Essai ${deux(e.n)} · ${e.titre}`)}">
<header class="ph"><div class="ph-l"><span>Essai</span><span class="tag">${deux(e.n)}</span></div><h2 class="ph-t">${riche(e.titre)}</h2><div class="sep"></div></header>
<div class="cmc"><div class="lab cc" data-g="→">La question</div><div class="cmc-q">${riche(e.question)}</div>
${corps(e.ouverture)}</div>
${e.parties.map((p, j) => `<div class="pt-h" id="e${e.n}-${j + 1}"><div class="pt-r"><span class="tag">${ROM[j]}</span><h3 class="pt-t">${riche(p.titre)}</h3></div></div>
<div class="col">${corps(p.corps)}</div>`).join('\n')}
<div class="it" id="e${e.n}-reponse">Réponse à la question</div>
<div class="ess col">${corps(e.reponse.corps)}</div>
<nav class="nv" aria-label="Autres essais">${lien(E[k - 1], 'prec', '← <span class="nv-pg">Essai </span>précédent')}<span class="nv-n">${deux(k + 1)} / ${deux(E.length)}</span>${lien(E[k + 1], 'suiv', '<span class="nv-pg">Essai </span>suivant →')}</nav>
</section>`).join('\n');
    const url = `${adresse}/parcours/essais/${fichier}`;
    const html = `<!DOCTYPE html>
<html lang="fr" data-essais>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(nom)}</title>
<meta name="description" content="${esc(`${E.length} questions sur la foi catholique et leurs réponses : ${E.slice(0, 2).map(e => e.question).join(' ')}`)}">
<link rel="canonical" href="${url}">${ouvert ? '' : '\n<meta name="robots" content="noindex, nofollow">'}
<style>
${css}</style>
</head>
<body>
<p class="seule"><a href="/etude.html#c/${fichier}">Lire ces essais sur Lumen Veritatis ›</a></p>
<header id="barre"><div class="bh"><span class="bh-cours">${esc(nom)}</span><span class="bh-page"><span></span></span><button type="button" class="bh-som" aria-label="Ouvrir le sommaire">Sommaire</button></div></header>
<div id="w">
${pages}
</div>
<div id="voile"></div>
<aside id="som" aria-label="Sommaire"><div class="som-h"><span>Sommaire</span><button type="button" class="som-x" aria-label="Fermer le sommaire">×</button></div>
<nav class="sl"><a class="se sx tous" href="/etude.html#e"><span class="se-t">Tous les essais</span></a>
${E.map(e => `<a class="se" href="#e${e.n}"><span class="tag">${deux(e.n)}</span><span class="se-t">${riche(e.titre)}</span></a>${[...e.parties.map((p, j) => [`${j + 1}`, ROM[j], p.titre]), ['reponse', '', 'Réponse à la question']].map(([a, r, t]) => `<a class="se sp" href="#e${e.n}-${a}"><span class="rn">${r}</span><span class="se-t">${riche(t)}</span></a>`).join('')}`).join('\n')}
</nav></aside>
<script>
${js}</script>
</body>
</html>
`;
    return { nom, fichier, html, empreinte: crypto.createHash('sha256').update(html).digest('hex').slice(0, 16), essais: E };
  });
  if (fichiers.length !== R.filter(b => b.fichier).length) throw new Error('essais : un fichier de contenu/essais/ ne suit aucun bloc du parcours');
  const F = versetsQuiDifferent(R);
  if (F.length) console.warn(`Essais : ${F.length} verset(s) cité(s) ne correspondent plus à la Chérubin (${F.slice(0, 12).join(' ; ')}${F.length > 12 ? '…' : ''})`);
  return R;
};
