/* ============================================================
   LUMEN : les pages de la Bibliothèque des chants
   Appelé par build-bi.js. Pour chaque chant qui a sa fiche dans
   contenu/chants/ (adresse.json), remplit le modèle pages/chant.html et
   écrit site/chants/adresse.html. Le catalogue contenu/chants.json donne
   le titre, l'auteur, l'étiquette « incontournable », le bloc et la
   section ; la fiche donne la présentation, le texte et sa traduction, et
   les versions. Au moindre défaut d'une fiche, la fabrication échoue.
   Mode d'emploi : documentation/chants.md.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const NB = ' ', FINE = ' ';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
/* Typographie française : apostrophe courbe, espace insécable devant
   « : » et dans les guillemets, espace fine devant « ; ! ? ». */
function typo(s) {
  return String(s)
    .replace(/'/g, '’')
    .replace(/[   ]*:(?=\s|$)/g, NB + ':')
    .replace(/[   ]*([;!?])/g, FINE + '$1')
    .replace(/«[   ]*/g, '«' + NB)
    .replace(/[   ]*»/g, NB + '»');
}
/* Texte d'une fiche : *italique* et **gras**, rien d'autre. */
/* Une ligne du texte chanté : un mot à trait d'union (« sanctifie-moi »)
   ne se coupe pas en deux en fin de ligne, et un petit dernier mot ne reste
   jamais seul sur sa ligne. */
function ligne(s) {
  return texte(String(s).replace(/ (\S{1,4})$/, '\u00a0$1')).replace(/([^\s<>]+-[^\s<>]+)/g, '<span class="lie">$1</span>');
}
function texte(s) {
  return esc(typo(s))
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

module.exports = function chants(OUT, ADRESSE) {
  const CAT = JSON.parse(fs.readFileSync('contenu/chants.json', 'utf8'));
  const modele = fs.readFileSync('pages/chant.html', 'utf8');
  const dossier = 'contenu/chants/';
  const fiches = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort() : [];
  const faites = new Set(fiches.map(f => f.slice(0, -5)));

  /* où vit chaque chant : son bloc, sa section, ses voisins */
  const place = {};
  for (const b of CAT.blocs) for (const s of b.sections) for (const c of s.chants) {
    if (place[c.adresse]) throw new Error('Chants : adresse « ' + c.adresse + ' » en double dans contenu/chants.json');
    place[c.adresse] = { bloc: b, section: s, chant: c };
  }

  const ecrites = [];
  for (const f of fiches) {
    const a = f.slice(0, -5);
    const err = m => { throw new Error('Chants : ' + f + ' : ' + m); };
    const p = place[a];
    if (!p) err('ce chant n’est pas dans contenu/chants.json');
    const F = JSON.parse(fs.readFileSync(dossier + f, 'utf8'));
    const C = p.chant;
    if (F.adresse !== a) err('« adresse » doit valoir « ' + a + ' »');
    if (!Array.isArray(F.presentation) || !F.presentation.length) err('présentation absente');
    const protege = C.texte === 'protégé';
    if (!protege) {
      if (!Array.isArray(F.original) || !F.original.length) err('texte original absent');
      if (!Array.isArray(F.traduction) || F.traduction.length !== F.original.length)
        err('la traduction doit avoir autant de lignes que l’original');
    } else if (F.original || F.traduction) err('texte protégé : les paroles restent hors de la page');
    if (!Array.isArray(F.versions) || !F.versions.length) err('aucune version');
    for (const v of F.versions) if (!/^[\w-]{11}$/.test(v.youtube || '')) err('identifiant YouTube invalide : ' + v.youtube);

    let t;
    if (protege) {
      t = '<p class="protege">Les paroles de ce chant sont protégées par le droit d’auteur : elles restent hors de cette page.</p>';
    } else {
      t = '<div class="texte" lang="fr">\n<p class="col o">' + esc(F.langue || 'Latin') + '</p><p class="col t">Français</p>\n'
        + F.original.map((l, i) => '<p class="o" lang="' + esc(F.lang || 'la') + '">' + ligne(l) + '</p><p class="t">' + ligne(F.traduction[i]) + '</p>').join('\n')
        + '\n</div>' + (F.noteTexte ? '\n<p class="note">' + texte(F.noteTexte) + '</p>' : '');
    }
    const versions = F.versions.map(v => {
      const qui = typo(v.interprete);
      return '<figure class="version">'
        + '<div class="ecran" role="button" tabindex="0" data-v="' + v.youtube + '" aria-label="Écouter : ' + esc(qui) + '" '
        + 'style="background-image:url(https://i.ytimg.com/vi/' + v.youtube + '/hqdefault.jpg)"><span class="lire" aria-hidden="true"></span></div>'
        + '<figcaption><span class="qui">' + esc(qui) + '</span><span class="quoi">' + texte(v.detail || '')
        + '<a href="https://www.youtube.com/watch?v=' + v.youtube + '" target="_blank" rel="noopener">YouTube&nbsp;↗</a></span></figcaption></figure>';
    }).join('\n');
    const voisins = p.section.chants.map(c => {
      if (c.adresse === a) return '<li><span class="ici">' + texte(c.titre) + '</span><small>Cette page</small></li>';
      if (faites.has(c.adresse)) return '<li><a href="/chants/' + c.adresse + '.html">' + texte(c.titre) + '</a></li>';
      return '<li><span class="venir">' + texte(c.titre) + '</span><small>À venir</small></li>';
    }).join('\n');
    const valeurs = {
      TITRE_PAGE: esc(typo(C.titre)),
      DESCRIPTION: esc(typo(F.description || C.ligne)),
      ADRESSE: esc((ADRESSE || '') + '/chants/' + a + '.html'),
      SURTITRE: 'Bibliothèque des chants · ' + esc(typo(p.bloc.titre)) + ' · ' + esc(typo(p.section.titre)),
      TITRE: texte(C.titre),
      AUTEUR: texte(C.auteur),
      ETIQUETTE: C.incontournable ? '<span class="etiquette">Incontournable</span>' : '',
      PRESENTATION: F.presentation.map(x => '<p>' + texte(x) + '</p>').join('\n'),
      TEXTE: t,
      TITRE_VERSIONS: 'Écouter',
      VERSIONS: versions,
      VOISINS: voisins,
      SOURCE: protege ? 'Vidéos : YouTube.'
        : esc(typo(F.source || 'Texte ' + String(F.langue || 'latin').toLowerCase() + ' : texte traditionnel. Traduction : Lumen Veritatis. Vidéos : YouTube.')),
    };
    const html = modele.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
      if (!(k in valeurs)) err('marqueur {{' + k + '}} inconnu dans pages/chant.html');
      return valeurs[k];
    });
    /* le script de la page doit se compiler */
    const s = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
    for (const x of s) {
      try { new vm.Script(x.replace(/^<script>|<\/script>$/g, '')); } catch (e) { err('script illisible (' + e.message + ')'); }
    }
    fs.mkdirSync(path.join(OUT, 'chants'), { recursive: true });
    fs.writeFileSync(path.join(OUT, 'chants', a + '.html'), html.replace(/<!--(?!\[if)[\s\S]*?-->\n?/g, ''));
    ecrites.push(a);
  }
  console.log('Bibliothèque des chants : ' + ecrites.length + ' page' + (ecrites.length > 1 ? 's' : '') + ' (' + Object.keys(place).length + ' chants au catalogue)');
  return ecrites;
};
