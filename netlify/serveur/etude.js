/* ============================================================
   LUMEN — les cours et la Bible, pour le mentor
   Donne au connecteur de Claude (netlify/edge-functions/mcp.js) la liste des
   cours d'Étude, le plan d'un cours, le texte d'une leçon et des passages de
   la Chérubin. Le mentor lit ainsi toujours la version du site : un tableau
   ne peut pas joindre le site lui-même, seulement un connecteur.
   La liste vient de la fabrication (gabarits/etude-cours.json) ; chaque
   cours se lit dans le coffre, par son morceau
   (fabrication/cours-decoupe.js), et reste en mémoire quelques minutes.
   Rien ici n'écrit.
   ============================================================ */
import { demande } from './r2.js';
import { Refus, verset } from './memoriser.js';

const LISTE = '/gabarits/etude-cours.json', DUREE = 10 * 60000, GARDES = 12;
const gardes = new Map();

/* ── Une leçon en texte simple ── les titres de parties en « ## », sans les
   exercices ni les cases à cocher, qui ne servent pas à répondre */
const entites = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const deEntite = t => t.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : entites[e.toLowerCase()] ?? m);
const BALISE = '(?:[^>"]|"[^"]*")*';
const attribut = (b, n) => { const m = new RegExp('\\b' + n + '="([^"]*)"').exec(b); return m ? m[1] : ''; };
const sansBalises = t => deEntite(t.replace(/<[^>]+>/g, ''));
function enTexte(t) {
  t = t.replace(new RegExp('<partie\\b(' + BALISE + ')>', 'g'), (m, a) => `\n\n## ${attribut(a, 'titre')}\n`)
    .replace(new RegExp('<(\\w[\\w-]*)\\b(' + BALISE + ')>', 'g'), (m, n, a) => { const x = ['titre', 'question', 'mot', 'terme', 'consigne'].map(k => attribut(a, k)).filter(Boolean).join(' '); return x ? `\n${x}\n` : m; })
    .replace(/<\/?(?:p|li|tr|td|th|h\d|div|ul|ol|table|definition|encadre|retenir|repere|attention|exemple|commencer)\b[^>]*>/g, '\n');
  return sansBalises(t).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}
const HORS = /<(objectifs|prerequis|exercices|autoevaluation|cartes|mots-cles|verifie|essentiel)\b[\s\S]*?<\/\1>/g;
export function lecons(html, lettre) {
  const c = new RegExp('<cours\\b(?=' + BALISE + '\\blettre="' + lettre + '")' + BALISE + '>[\\s\\S]*?</cours>').exec(html);
  if (!c) return [];
  return [...c[0].matchAll(new RegExp('<lecon\\b(' + BALISE + ')>([\\s\\S]*?)</lecon>', 'g'))].map(([, a, x]) => {
    const e = /<essentiel\b[^>]*>([\s\S]*?)<\/essentiel>/.exec(x);
    return { titre: sansBalises(deEntite(attribut(a, 'titre'))), essentiel: e ? enTexte(e[1]).replace(/\n/g, ' ') : '', brut: x };
  });
}

async function leCours(cle, duSite) {
  const themes = await duSite(LISTE);
  for (const t of themes) for (const [k, titre, lettre] of t.cours) if (k === cle) {
    const g = gardes.get(cle);
    if (g && g.fin > Date.now()) return g;
    const r = await demande('GET', `cours/${t.fichier.replace(/\.html$/, '')}.${lettre}.html`);
    if (r.status !== 200) throw new Refus(`Le cours « ${titre} » n’a pas pu être lu sur le site.`);
    const corps = /gzip/i.test(r.headers.get('content-type') || '') ? r.body.pipeThrough(new DecompressionStream('gzip')) : r.body;
    const l = lecons(await new Response(corps).text(), lettre);
    if (!l.length) throw new Refus(`Le cours « ${titre} » n’a pas la forme attendue.`);
    const c = { cle, titre, theme: t.theme, bloc: t.bloc, adresse: `/etude#c/${t.fichier}/${lettre}`, lecons: l, fin: Date.now() + DUREE };
    gardes.delete(cle); gardes.set(cle, c);
    if (gardes.size > GARDES) gardes.delete(gardes.keys().next().value);
    return c;
  }
  throw new Refus(`Aucun cours « ${cle} » dans Étude : prendre une clé que donne lister_cours.`);
}

const liste = (x, max, quoi) => { if (!Array.isArray(x) || !x.length || x.length > max) throw new Refus(`Il faut de un à ${max} ${quoi}.`); return [...new Set(x.map(String))]; };
/* un élément qui manque se dit à sa place, sans faire échouer les autres */
const chacun = (l, f) => Promise.all(l.map(async x => { try { return await f(x); } catch (e) { if (!(e instanceof Refus)) throw e; return { demande: x, erreur: e.message }; } }));

export async function listerCours(duSite) { return duSite(LISTE); }
export async function planCours(cles, duSite) {
  return chacun(liste(cles, 3, 'cours'), async cle => { const c = await leCours(cle, duSite); return { cle, titre: c.titre, theme: c.theme, lecons: c.lecons.map((l, i) => ({ lecon: `${cle}/${i + 1}`, titre: l.titre, essentiel: l.essentiel })) }; });
}
export async function lireLecons(cles, duSite, origine) {
  return chacun(liste(cles, 8, 'leçons'), async k => {
    const [cle, n] = k.split('/'), c = await leCours(cle, duSite), l = c.lecons[n - 1];
    if (!l) throw new Refus(`Le cours « ${c.titre} » n’a pas de leçon ${n} : il en a ${c.lecons.length}.`);
    return { lecon: `${cle}/${+n}`, titre: l.titre, cours: c.titre, theme: c.theme, bloc: c.bloc, lien: `${origine}${c.adresse}${+n}`, texte: enTexte(l.brut.replace(HORS, '')) };
  });
}
export async function lireBible(refs, duSite) {
  return chacun(liste(refs, 30, 'références'), async r => { const v = await verset(r, duSite); return { demande: r, reference: v.ref, texte: v.texte }; });
}
