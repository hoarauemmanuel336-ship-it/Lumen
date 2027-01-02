/* ============================================================
   LUMEN — la fabrique de la notice du saint ou de la fête du jour
   Fonction de fond (quinze minutes), lancée par l'horloge
   (meditation-horloge.mjs) quand la notice d'un jour manque : la tâche
   du soir sur l'abonnement d'Emmanuel ne l'a pas écrite (abonnement
   épuisé, tâche qui n'a pas tourné). Elle suit les étapes de la tâche
   (documentation/saints.md) :
   1. les célébrations du jour, d'après le calendrier du site ;
   2. Claude écrit une notice par célébration, la principale en premier ;
   3. un autre agent Claude vérifie chaque fait et relève ce qui est faux
      ou incertain ; l'auteur corrige d'après ses remarques ;
   4. Claude relit les notices en tout dernier avec la skill humaniser ;
   5. pour chaque notice, les images libres que Wikimedia Commons trouve,
      que Claude regarde pour choisir celle qui représente bien le saint
      ou la fête, ou aucune ;
   6. tout se range dans saints/ du coffre, avec l'auteur, la licence et
      la page de chaque image, lus chez Commons même.
   Une panne imprévue se retente trois fois par jour ; des crédits Claude
   épuisés ne comptent pas : la fabrique repart quand ils reviennent.
   ============================================================ */
import { creditEcrit } from '../serveur/credits.js';
import { SAVOIR } from '../savoir/savoir.js';
import { demande, ecrit } from '../serveur/r2.js';
import { jourDe, lendemain, jourValide, jetonFabrique } from '../serveur/meditation.js';
import { DOSSIER_SAINTS, celebrations, essaisSaint, noteEssaiSaint } from '../serveur/saints.js';
import { MODELE, Arret, OUTIL_VERSETS, REGLES, echange, claude, typo } from '../serveur/ecriture.js';

const ESSAIS = 3;
const env = n => process.env[n] || '';

/* ── LES OUTILS ── */
const OUTIL_NOTICES = {
  name: 'rendre_notices',
  description: 'Rend les notices du jour, dans l’ordre des célébrations.',
  input_schema: {
    type: 'object',
    properties: {
      genre: { type: 'string', enum: ['saint', 'fete'], description: '« fete » quand la célébration principale est une fête du Seigneur, de la Vierge Marie, ou une célébration qui n’est pas celle d’une personne ; « saint » sinon.' },
      notices: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            texte: { type: 'string', description: 'La notice : paragraphes séparés par une ligne vide, *italique* entre astérisques.' },
            recherches: { type: 'array', items: { type: 'string' }, description: 'Deux à quatre recherches pour trouver son image sur Wikimedia Commons.' },
          },
          required: ['texte', 'recherches'],
        },
      },
    },
    required: ['genre', 'notices'],
  },
};
const OUTIL_REMARQUES = {
  name: 'rendre_remarques',
  description: 'Rend les remarques de la vérification.',
  input_schema: { type: 'object', properties: { remarques: { type: 'string', description: 'Chaque fait faux ou incertain, cité, avec ce qui est juste.' } }, required: ['remarques'] },
};
const OUTIL_RELU = {
  name: 'rendre_notices_relues',
  description: 'Rend les notices relues, dans le même ordre.',
  input_schema: {
    type: 'object',
    properties: { textes: { type: 'array', items: { type: 'string' } } },
    required: ['textes'],
  },
};
const OUTIL_IMAGE = {
  name: 'choisir_image',
  description: 'Rend le numéro de l’image choisie, ou 0 quand aucune ne convient, et son auteur en français.',
  input_schema: { type: 'object', properties: { choix: { type: 'integer' }, credit: { type: 'string', description: 'L’auteur de l’œuvre en français ; vide quand la fiche n’en donne pas, ou quand aucune image ne convient.' } }, required: ['choix'] },
};

/* ── LES CONSIGNES ── celles de la tâche du soir (documentation/saints.md) */
function consigne(jour, cels) {
  return `Tu écris la notice du saint ou de la fête du jour pour l’accueil du site Lumen, un site d’étude de la foi catholique. Le jour est le ${jour}. Ses célébrations, la principale en premier :
${cels.map((c, i) => (i + 1) + '. ' + c).join('\n')}

Pour chaque célébration, dans cet ordre, une notice de cinq ou six phrases, lisible en une minute par quelqu’un qui découvre le saint ou la fête :
- pour un saint : qui il était (époque, pays, état de vie), ce qui a marqué sa vie, sa mort s’il est martyr, pourquoi l’Église le propose en exemple, et ce qui le fait reconnaître sur les images (ses attributs) ;
- pour une fête : l’événement célébré, ce que l’Église y croit, et d’où vient la fête.

La notice suit la doctrine de l’Église catholique. Ce qui relève de la tradition se dit comme tel (« selon la tradition »), distinct de ce que l’histoire établit. Un mot d’une langue ancienne se présente avec sa langue, sa translittération en italique et le mot français qui le traduit. Tout verset cité est d’abord lu avec l’outil lire_versets, puis cité mot pour mot d’après la Chérubin, en italique entre guillemets français, la référence en gras après, au format **Jean 3:16**. Typographie française : guillemets « », apostrophe courbe.

Pour chaque notice, deux à quatre recherches pour Wikimedia Commons : le nom du saint en anglais et en latin ou en français, avec « icon », « painting » ou le nom d’un peintre connu pour l’avoir représenté ; pour une fête attachée à un lieu, l’une des recherches porte sur ce lieu.

Tu rends les notices avec l’outil rendre_notices, une par célébration, dans l’ordre donné.` + REGLES();
}
function consigneVerification() {
  return `Tu vérifies les notices du saint ou de la fête du jour du site Lumen avant qu’elles paraissent. Tu vérifies chaque fait : dates, lieux, personnes, ce que dit l’Écriture, ce qui est histoire et ce qui est tradition. Tu relèves ce qui est faux ou incertain, en citant le passage et en disant ce qui est juste. Tu rends tes remarques avec l’outil rendre_remarques, et c’est l’auteur qui corrige. Quand tout est juste, tu le dis en une phrase.`;
}
function consigneRelecture() {
  return `Tu relis les notices du saint ou de la fête du jour du site Lumen avant qu’elles paraissent, avec la méthode de relecture ci-dessous (la skill humaniser), en mode intégré : tu rends seulement les textes finaux, dans le même ordre, avec l’outil rendre_notices_relues. Les notices gardent tout ce qu’elles disent ; les versets cités restent mot pour mot, avec leur référence ; la mise en forme (*italique*, **gras**, paragraphes séparés par une ligne vide) reste. Le texte suit les règles d’écriture plus bas, qui font la voix de l’auteur.

<humaniser>
${SAVOIR.humaniser || ''}
</humaniser>` + REGLES();
}

const verifieNotices = n => m => {
  if (m.genre !== 'saint' && m.genre !== 'fete') return '« genre » vaut « saint » ou « fete ».';
  const l = Array.isArray(m.notices) ? m.notices : [];
  if (l.length !== n) return `Il faut ${n} notice${n > 1 ? 's' : ''}, une par célébration, dans l’ordre donné.`;
  if (l.some(x => !String(x.texte || '').trim())) return 'Chaque notice a son texte.';
  return '';
};

async function ecrisNotices(jour, cels) {
  const brut = await echange(consigne(jour, cels), [OUTIL_VERSETS, OUTIL_NOTICES], 'Écris les notices.', 'rendre_notices', verifieNotices(cels.length));
  const lecture = cels.map((c, i) => '## ' + c + '\n\n' + brut.notices[i].texte).join('\n\n');
  const verif = await echange(consigneVerification(), [OUTIL_REMARQUES], 'Vérifie ces notices.\n\n' + lecture,
    'rendre_remarques', m => String(m.remarques || '').trim() ? '' : 'Il manque tes remarques.');
  const corrige = await echange(consigne(jour, cels), [OUTIL_VERSETS, OUTIL_NOTICES],
    'Voici tes notices, puis les remarques d’un relecteur qui a vérifié chaque fait. Corrige chaque endroit qu’il relève, en gardant le reste, puis rends toutes les notices.\n\n<notices>\n' + JSON.stringify(brut, null, 1) + '\n</notices>\n\n<remarques>\n' + verif.remarques + '\n</remarques>',
    'rendre_notices', verifieNotices(cels.length));
  const relu = await echange(consigneRelecture(), [OUTIL_RELU],
    'Relis ces notices.\n\n' + JSON.stringify(corrige.notices.map(x => x.texte), null, 1),
    'rendre_notices_relues', m => Array.isArray(m.textes) && m.textes.length === cels.length && m.textes.every(t => String(t || '').trim()) ? '' : `Rends ${cels.length} texte${cels.length > 1 ? 's' : ''}, dans le même ordre.`);
  return { genre: corrige.genre, notices: corrige.notices.map((x, i) => ({ texte: relu.textes[i], recherches: x.recherches || [] })) };
}

/* ── WIKIMEDIA COMMONS ──
   Les mêmes règles que le robot du coffre (.github/coffre/commons.py) :
   seules entrent les images d'une licence libre (domaine public, CC0,
   CC BY, CC BY-SA), en JPEG ou PNG, d'au moins 400 points de côté ; ce qui
   est crédité (auteur, licence, page) se lit chez Commons même. */
const API_COMMONS = 'https://commons.wikimedia.org/w/api.php';
const AGENT = 'LumenVeritatis/1.0 (https://lumenveritatis.net; lumen974@outlook.com)';
const LIBRES = /public domain|^pd|cc0|cc[ -]by/i;
const texteSimple = v => String(v || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

async function commons(params) {
  const q = new URLSearchParams(Object.assign({}, params, { action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' }));
  const r = await fetch(API_COMMONS + '?' + q, { headers: { 'User-Agent': AGENT, accept: 'application/json' } }).catch(() => null);
  if (!r || !r.ok) return [];
  const d = await r.json().catch(() => null);
  return Object.values((d && d.query && d.query.pages) || {});
}
function fiche(p) {
  const ii = (p.imageinfo || [{}])[0] || {}, m = ii.extmetadata || {};
  const val = k => texteSimple((m[k] || {}).value);
  return {
    titre: p.title || '', mime: ii.mime || '', largeur: ii.width || 0, hauteur: ii.height || 0,
    miniature: ii.thumburl || '', page: ii.descriptionurl || '',
    licence: val('LicenseShortName'), auteur: val('Artist').slice(0, 200),
    description: val('ImageDescription').slice(0, 400), objet: val('ObjectName').slice(0, 200),
    categories: val('Categories').slice(0, 400), index: p.index || 0,
  };
}
const libre = f => LIBRES.test(f.licence) && (f.mime === 'image/jpeg' || f.mime === 'image/png');

async function candidates(recherches) {
  const vues = new Set(), liste = [];
  for (const r of (recherches || []).slice(0, 4)) {
    const pages = (await commons({ generator: 'search', gsrnamespace: '6', gsrsearch: String(r) + ' filetype:bitmap', gsrlimit: '8', iiurlwidth: '640' }))
      .map(fiche).sort((a, b) => a.index - b.index);
    for (const f of pages) {
      if (liste.length >= 8) break;
      if (vues.has(f.titre) || !libre(f) || Math.min(f.largeur, f.hauteur) < 400 || !f.miniature) continue;
      vues.add(f.titre);
      const im = await fetch(f.miniature, { headers: { 'User-Agent': AGENT } }).catch(() => null);
      if (!im || !im.ok) continue;
      f.donnees = Buffer.from(await im.arrayBuffer()).toString('base64');
      liste.push(f);
    }
  }
  return liste;
}

/* Claude regarde les images et lit leur fiche, puis choisit celle qui
   représente bien ce saint ou cette fête, dont la fiche confirme le sujet,
   nette et lisible en petit : l'œuvre d'art sacré passe en premier ; pour
   une fête attachée à un lieu, une photographie de ce lieu se choisit quand
   aucune œuvre ne convient ou quand elle montre nettement mieux ce que l'on
   célèbre ; quand aucune ne convient, la notice paraît sans image. */
async function choisis(nom, texte, liste) {
  if (!liste.length) return null;
  const contenu = [{ type: 'text', text: 'La notice : ' + nom + '\n\n' + texte + '\n\nLes images trouvées sur Wikimedia Commons, numérotées :' }];
  liste.forEach((f, i) => {
    contenu.push({ type: 'text', text: (i + 1) + '. ' + f.titre + (f.objet ? ' · ' + f.objet : '') + (f.description ? ' · ' + f.description : '') + (f.auteur ? ' · auteur : ' + f.auteur : '') + (f.categories ? ' · catégories : ' + f.categories : '') });
    contenu.push({ type: 'image', source: { type: 'base64', media_type: f.mime, data: f.donnees } });
  });
  contenu.push({ type: 'text', text: 'Choisis avec l’outil choisir_image.' });
  const system = [{ type: 'text', text: 'Tu choisis l’image de la notice du saint ou de la fête du jour, sur l’accueil d’un site d’étude de la foi catholique. Tu regardes chaque image et lis sa fiche, puis tu choisis celle qui représente bien ce saint ou cette fête, dont la fiche confirme le sujet, nette et lisible en petit. L’œuvre d’art sacré (icône, peinture, fresque, vitrail, sculpture) passe en premier. Pour une fête attachée à un lieu, une photographie de ce lieu se choisit quand aucune œuvre trouvée ne convient, ou quand elle montre nettement mieux ce que l’on célèbre. Quand aucune ne convient, tu rends 0. Avec ton choix, tu donnes l’auteur de l’œuvre en français, comme il se lira sous l’image : un nom propre reste tel quel, sous sa forme française quand elle est d’usage ; une école, un atelier, une attribution ou un auteur inconnu se traduisent ; les restes techniques de la fiche se retirent. Tu rends ton choix avec l’outil choisir_image.' }];
  const messages = [{ role: 'user', content: contenu }];
  for (let tour = 0; tour < 2; tour++) {
    const rep = await claude({ system, tools: [OUTIL_IMAGE], messages });
    const b = (rep.content || []).find(x => x.type === 'tool_use');
    if (b) {
      const n = b.input ? Math.round(+b.input.choix) : 0;
      return n >= 1 && n <= liste.length ? Object.assign({}, liste[n - 1], { credit: String((b.input && b.input.credit) || '').trim() }) : null;
    }
    messages.push({ role: 'assistant', content: rep.content }, { role: 'user', content: 'Rends ton choix avec l’outil choisir_image.' });
  }
  return null;
}

/* l'image choisie, large de 1 200 points au plus, rangée dans le coffre */
async function range(f, jour, i) {
  const pages = await commons({ titles: f.titre, iiurlwidth: '1200' });
  const g = pages[0] && !('missing' in pages[0]) ? fiche(pages[0]) : null;
  if (!g || !libre(g) || !g.miniature) return null;
  const r = await fetch(g.miniature, { headers: { 'User-Agent': AGENT } }).catch(() => null);
  if (!r || !r.ok) return null;
  const ext = g.mime === 'image/png' ? '.png' : '.jpg';
  const fichier = jour + '-' + i + ext;
  const p = await demande('PUT', DOSSIER_SAINTS + fichier, { entetes: { 'content-type': g.mime }, corps: new Uint8Array(await r.arrayBuffer()) });
  if (!p.ok) throw new Error('coffre ' + p.status + ' (image)');
  const credit = creditEcrit(f.credit, g.licence);
  return Object.assign({ auteur: g.auteur, licence: g.licence, source: g.page, titre: g.titre, fichier }, credit ? { credit } : {});
}

/* ── LA FABRIQUE ── */
async function fabrique(jour, base) {
  const cels = await celebrations(jour, base);
  if (!cels.length) throw new Arret('sans-notice');
  const essais = await essaisSaint(jour);
  if (essais.n >= ESSAIS) throw new Arret('erreur', essais.derniere || 'trois essais ont échoué');
  try {
    const r = await ecrisNotices(jour, cels);
    const notices = [];
    for (let i = 0; i < cels.length; i++) {
      const n = { nom: cels[i], texte: typo(String(r.notices[i].texte).trim()) };
      try {
        const f = await choisis(cels[i], n.texte, await candidates(r.notices[i].recherches));
        const im = f ? await range(f, jour, i + 1) : null;
        if (im) n.image = im;
      } catch (e) {
        if (e instanceof Arret) throw e;
        console.log('Saint du ' + jour + ' : image de « ' + cels[i] + ' » manquée (' + String(e && e.message || e) + ')');
      }
      notices.push(n);
    }
    if (!(await ecrit(DOSSIER_SAINTS + jour + '.json', JSON.stringify({ date: jour, genre: r.genre, notices, modele: MODELE })))) throw new Error('coffre (notice)');
  } catch (e) {
    if (!(e instanceof Arret)) { essais.n++; essais.derniere = String(e.message || e).slice(0, 300); await noteEssaiSaint(jour, essais).catch(() => {}); }
    throw e;
  }
}

export default async (req, context) => {
  const cleApi = env('ANTHROPIC_API_KEY');
  const c = await req.json().catch(() => ({}));
  const jour = c && c.jour;
  /* seule l'horloge met la fabrique en route, pour aujourd'hui ou demain */
  const auj = jourDe();
  if (!cleApi || !jourValide(jour) || (jour !== auj && jour !== lendemain(auj))) return;
  if ((req.headers.get('x-lumen-jeton') || '') !== await jetonFabrique(cleApi, jour, 'saint')) return;
  const base = (context && context.site && context.site.url) || env('URL');
  let raison = 'ok';
  try { await fabrique(jour, base); }
  catch (e) { raison = (e instanceof Arret ? e.raison : 'erreur') + (e && e.message && e.message !== e.raison ? ' (' + String(e.message).slice(0, 200) + ')' : ''); }
  console.log('Saint du ' + jour + ' : ' + raison);
  /* le bilan de l'API, à côté de ceux des tâches du soir (documentation/tache-du-soir.md) */
  await ecrit('meditations/bilans/' + jour + '-api-saint.json', JSON.stringify({ jour, qui: 'api', quand: new Date().toISOString(), saint: raison === 'ok' ? 'notice écrite par l’API' : 'arrêt : ' + raison })).catch(() => {});
};

export const config = { background: true, path: '/api/saint-fabrique' };
