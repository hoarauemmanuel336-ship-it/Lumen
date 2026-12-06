/* ============================================================
   LUMEN — ce que partagent les textes que Claude écrit pour le site
   La méditation du jour (netlify/functions/meditation-fabrique.mjs) et
   la notice du saint ou de la fête du jour (saint-fabrique.mjs), quand
   la tâche du soir sur l'abonnement d'Emmanuel ne les a pas écrites :
   le modèle, l'appel à l'API Claude, l'échange avec outils, la lecture
   des versets dans la Chérubin, les règles d'écriture d'Emmanuel et la
   typographie française.
   ============================================================ */
import BIBLE from '../../contenu/bible.json' with { type: 'json' };
import { SAVOIR } from '../savoir/savoir.js';

/* Le modèle suit le choix du moment pour l'écriture du site ; le niveau
   de réflexion est « moyen », comme pour tous les usages du site
   (Emmanuel : « le niveau de réflexion doit toujours être sur Moyen »). */
export const MODELE = 'claude-opus-5-5';

const env = n => process.env[n] || '';

/* un arrêt voulu (pause, crédits épuisés, clé absente) : il ne compte pas
   comme un essai manqué */
export class Arret extends Error {
  constructor(raison, detail) { super(detail || raison); this.raison = raison; this.detail = detail || ''; }
}

/* ── LES VERSETS ── la Chérubin, lue ici même pour l'outil de l'IA */
export const sansAccent = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const LIVRES = new Map();
for (const l of BIBLE.data) LIVRES.set(sansAccent(l.nom), l);
const ALIAS = { psaume: 'psaumes', ps: 'psaumes', actes: 'actes des apotres', ac: 'actes des apotres', qohelet: 'ecclesiaste', ecclesiastique: 'siracide', cantique: 'cantique des cantiques' };
function livre(nom) {
  const n = sansAccent(nom);
  return LIVRES.get(n) || LIVRES.get(ALIAS[n] || '') || null;
}
function versets(reference) {
  const m = String(reference).replace(/ /g, ' ').trim().match(/^(.+?)\s+(\d+)(?:\s*:\s*(\d+)(?:\s*-\s*(\d+))?)?$/);
  if (!m) return null;
  const l = livre(m[1]);
  if (!l) return null;
  const ch = (l.chapitres || []).find(c => c.n === +m[2]);
  if (!ch) return null;
  const de = m[3] ? +m[3] : 1, a = m[4] ? +m[4] : (m[3] ? +m[3] : Infinity);
  const vv = ch.versets.filter(v => v.v >= de && v.v <= a).slice(0, 60);
  if (!vv.length) return null;
  const fin = vv[vv.length - 1].v;
  return { reference: (l.nom === 'Psaumes' ? 'Psaume' : l.nom) + ' ' + ch.n + ':' + vv[0].v + (fin > vv[0].v ? '-' + fin : ''), texte: vv.map(v => v.t).join(' ') };
}
export function lireVersets(entree) {
  const trouves = [], introuvables = [];
  for (const r of (Array.isArray(entree && entree.references) ? entree.references : []).slice(0, 40)) {
    const v = versets(r);
    if (v) trouves.push(v); else introuvables.push(String(r));
  }
  return { versets: trouves, introuvables };
}

export const OUTIL_VERSETS = {
  name: 'lire_versets',
  description: 'Renvoie le texte exact de versets bibliques dans la Chérubin, la traduction du site. Les références s’écrivent au format « Jean 3:16 » ou « 1 Corinthiens 13:4-7 », avec les noms de livres en français sous leur forme standard.',
  input_schema: { type: 'object', properties: { references: { type: 'array', items: { type: 'string' } } }, required: ['references'] },
};
export const REGLES = () => SAVOIR.instructions
  ? '\n\n<instructions>\nLes règles d’écriture du site, les mêmes pour tous.\n\n' + SAVOIR.instructions + '\n</instructions>' : '';

/* ── CLAUDE ── */
export async function claude(corps) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(Object.assign({ model: MODELE, max_tokens: 20000, thinking: { type: 'adaptive' }, output_config: { effort: 'medium' } }, corps)),
  }).catch(() => null);
  if (!r) throw new Error('Claude ne répond pas');
  const t = await r.text();
  if (!r.ok) {
    let m = '';
    try { m = JSON.parse(t).error.message || ''; } catch (_) { m = t.slice(0, 300); }
    if (/credit balance|billing|purchase credits/i.test(m)) throw new Arret('credits-claude');
    throw new Error('Claude ' + r.status + (m ? ' : ' + m : ''));
  }
  return JSON.parse(t);
}

/* un échange avec outils, jusqu'à ce que l'IA rende ce qu'on attend */
export async function echange(system, tools, premier, nomRendu, verifie) {
  const messages = [{ role: 'user', content: premier }];
  for (let tour = 0; tour < 8; tour++) {
    const rep = await claude({ system: [{ type: 'text', text: system }], tools, messages });
    messages.push({ role: 'assistant', content: rep.content });
    const appels = rep.content.filter(b => b.type === 'tool_use');
    if (!appels.length) { messages.push({ role: 'user', content: 'Rends ton travail avec l’outil ' + nomRendu + '.' }); continue; }
    const resultats = [];
    let rendu = null;
    for (const b of appels) {
      if (b.name === 'lire_versets') {
        resultats.push({ type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(lireVersets(b.input)) });
      } else if (b.name === nomRendu) {
        const faute = verifie(b.input || {});
        if (faute) resultats.push({ type: 'tool_result', tool_use_id: b.id, is_error: true, content: faute });
        else { rendu = b.input; resultats.push({ type: 'tool_result', tool_use_id: b.id, content: 'Reçu.' }); }
      } else {
        resultats.push({ type: 'tool_result', tool_use_id: b.id, is_error: true, content: 'Outil inconnu.' });
      }
    }
    if (rendu) return rendu;
    messages.push({ role: 'user', content: resultats });
  }
  throw new Error('l’IA n’a pas rendu son travail (' + nomRendu + ')');
}

/* La typographie française du texte affiché : apostrophe courbe, espaces
   insécables devant « : ; ! ? » et dans les guillemets. */
export function typo(s) {
  return String(s)
    .replace(/'/g, '’')
    .replace(/[  ]*([:;!?»])/g, (x, p, i, tout) => (p === ':' && /\d$/.test(tout.slice(0, i)) && /^\d/.test(tout.slice(i + x.length))) ? x : ' ' + p)
    .replace(/«[  ]*/g, '« ')
    .replace(/ +/g, ' ');
}

