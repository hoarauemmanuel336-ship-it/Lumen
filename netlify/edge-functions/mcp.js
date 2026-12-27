/* ============================================================
   LUMEN — le connecteur de Claude vers Mémoriser et Étude (MCP)
   Emmanuel ajoute l'adresse https://lumenveritatis.net/mcp comme connecteur
   dans Claude. Le mentor (la skill de son dépôt relais-images) lit alors ses
   versets, les coche, en ajoute, et change une couleur quand Emmanuel le
   demande. Rien ici ne reconstruit le site : les
   versets vivent dans Firebase (netlify/serveur/memoriser.js). Il lit aussi
   les cours d'Étude et la Chérubin (netlify/serveur/etude.js), d'où le
   tableau du mentor tire ses réponses.

   LA PORTE. Claude impose la connexion OAuth 2.1 : il s'inscrit, envoie
   Emmanuel sur /mcp/autoriser, où celui-ci se connecte avec son compte du
   site et accepte, puis reçoit un jeton. Seul le compte d'Emmanuel peut
   accepter, et l'accord ne repart que vers Claude (RETOURS).
   Le serveur ne garde rien : l'inscription, le code et les jetons sont des
   textes signés. La signature vient du mot de passe du compte du mentor
   (MENTOR_MOT_DE_PASSE) : le changer, dans Firebase et dans Netlify, coupe
   aussitôt tous les accès donnés.
   ============================================================ */
import { PROPRIETAIRE, quiEst } from '../serveur/compte.js';
import { Memoriser, Refus, agir, env } from '../serveur/memoriser.js';
import { listerCours, planCours, lireLecons, lireBible } from '../serveur/etude.js';

const RETOURS = ['https://claude.ai/api/mcp/auth_callback', 'https://claude.com/api/mcp/auth_callback'];
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const HEURE = 3600, JOUR = 24 * HEURE;

const json = (corps, statut = 200, plus = {}) => new Response(corps === null ? null : JSON.stringify(corps), {
  status: statut, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...plus },
});

/* ── Les textes signés ── */
const enB64 = o => btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const octets = t => new TextEncoder().encode(t);
const secret = () => { const s = env('MENTOR_MOT_DE_PASSE'); if (s.length < 20) throw new Refus('Le mot de passe du mentor manque dans Netlify, ou fait moins de vingt caractères.'); return s; };
const cle = async () => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', octets('lumen-mcp|' + secret())), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function signe(sorte, contenu, duree) {
  const corps = enB64(octets(JSON.stringify({ ...contenu, sorte, fin: Math.floor(Date.now() / 1000) + duree })));
  return corps + '.' + enB64(new Uint8Array(await crypto.subtle.sign('HMAC', await cle(), octets(corps))));
}
async function ouvre(sorte, texte) {
  const [corps, sceau, trop] = String(texte || '').split('.');
  if (!corps || !sceau || trop !== undefined) return null;
  try {
    if (!await crypto.subtle.verify('HMAC', await cle(), deB64(sceau), octets(corps))) return null;
    const c = JSON.parse(new TextDecoder().decode(deB64(corps)));
    return c.sorte === sorte && c.fin > Date.now() / 1000 ? c : null;
  } catch (e) { if (e instanceof Refus) throw e; return null; }
}

/* ── La connexion ── */
async function inscription(req) {
  const d = await req.json().catch(() => null);
  const retours = d && Array.isArray(d.redirect_uris) ? d.redirect_uris : [];
  if (!retours.length || !retours.every(r => RETOURS.includes(r))) return json({ error: 'invalid_redirect_uri', error_description: 'Ce connecteur ne s’ouvre que depuis Claude.' }, 400);
  return json({ client_id: await signe('client', { retours }, 3650 * JOUR), client_id_issued_at: Math.floor(Date.now() / 1000), redirect_uris: retours,
    token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], client_name: 'Claude' }, 201);
}

/* la demande de Claude, vérifiée ; un défaut s'affiche ici et ne repart nulle part */
async function demandeValable(q, origine) {
  const client = await ouvre('client', q.get('client_id')), retour = q.get('redirect_uri');
  if (!client || !client.retours.includes(retour)) return null;
  if (q.get('response_type') !== 'code' || q.get('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(q.get('code_challenge') || '')) return null;
  if (q.get('resource') && q.get('resource').replace(/\/$/, '') !== origine + '/mcp') return null;
  return { client: q.get('client_id'), retour, defi: q.get('code_challenge') };
}

async function autoriser(req, url) {
  const entetes = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'",
    'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex, nofollow' };
  const d = await demandeValable(url.searchParams, url.origin);
  if (req.method === 'GET') return new Response(page(!!d), { status: d ? 200 : 400, headers: entetes });
  if (!d) return json({ message: 'La demande de Claude n’est pas valable. Recommencez depuis Claude.' }, 400);
  const u = await quiEst((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if (!u || !u.verifie || u.email !== PROPRIETAIRE || !u.uid) return json({ message: 'Ce compte ne peut pas autoriser le mentor.' }, 403);
  const retour = new URL(d.retour);
  retour.searchParams.set('code', await signe('code', { ...d, uid: u.uid }, 120));
  if (url.searchParams.get('state')) retour.searchParams.set('state', url.searchParams.get('state'));
  retour.searchParams.set('iss', url.origin);
  return json({ vers: retour.href });
}

async function jeton(req) {
  const f = new URLSearchParams(await req.text()), refus = (e, d) => json({ error: e, error_description: d }, 400);
  let uid;
  if (f.get('grant_type') === 'authorization_code') {
    const c = await ouvre('code', f.get('code'));
    const preuve = enB64(new Uint8Array(await crypto.subtle.digest('SHA-256', octets(f.get('code_verifier') || ''))));
    if (!c || c.client !== f.get('client_id') || c.retour !== f.get('redirect_uri') || c.defi !== preuve) return refus('invalid_grant', 'Code refusé ou expiré.');
    uid = c.uid;
  } else if (f.get('grant_type') === 'refresh_token') {
    const c = await ouvre('suite', f.get('refresh_token'));
    if (!c || c.client !== f.get('client_id')) return refus('invalid_grant', 'Accès expiré : reconnecter le connecteur dans Claude.');
    uid = c.uid;
  } else return refus('unsupported_grant_type', 'Demande inconnue.');
  return json({ access_token: await signe('acces', { uid }, HEURE), token_type: 'Bearer', expires_in: HEURE, scope: 'memoriser',
    refresh_token: await signe('suite', { uid, client: f.get('client_id') }, 180 * JOUR) });
}

/* ── Les outils ── */
const REF = { type: 'string', description: 'Une référence au format « Jean 3:16 » ou « 1 Corinthiens 13:4-7 ».' };
const CAT = { type: 'string', description: 'Le nom d’une catégorie de Mémoriser. Facultatif.' };
const REC = { type: 'string', description: 'Le nom du recueil où agir. Le mentor a le sien, « Mentor », pris quand aucun n’est nommé. Les autres sont ceux d’Emmanuel : l’IA peut y toucher, et lui dit ce qu’elle y a changé.' };
const OUTILS = [
  { name: 'lire_memoriser', title: 'Lire Mémoriser',
    description: 'Lit les versets à mémoriser d’Emmanuel sur Lumen, avec les recueils où ils sont cochés et leur couleur (rouge, jaune ou vert : son propre jugement sur ce qu’il sait). Un verset coché donne le texte qu’Emmanuel apprend, parfois une partie seulement du verset de la Bible. Un recueil est un choix de versets qui porte un nom : le mentor a le sien, « Mentor », à part de ceux d’Emmanuel. Sans précision, rend les versets de base cochés et tout « Mes versets ». À appeler avant d’ajouter, pour choisir une catégorie qui existe déjà.',
    inputSchema: { type: 'object', properties: { categorie: CAT, tout: { type: 'boolean', description: 'Rendre aussi les versets de base non cochés.' } } },
    annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'cocher_versets', title: 'Cocher ou décocher des versets',
    description: 'Coche des versets de Mémoriser dans un recueil, ou les en décoche. Sans autre précision, il coche dans « Mentor », et en décoche. Le verset doit déjà s’y trouver ; sinon, utiliser ajouter_versets. Ne change jamais une couleur.',
    inputSchema: { type: 'object', properties: { references: { type: 'array', items: REF, minItems: 1, maxItems: 20 }, cocher: { type: 'boolean', description: 'true pour cocher (par défaut), false pour décocher.' }, categorie: CAT, recueil: REC }, required: ['references'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'colorer_versets', title: 'Changer la couleur de versets',
    description: 'Pose une couleur sur des versets de Mémoriser : rouge (à apprendre), jaune (à peu près su) ou vert (su). La couleur est le jugement d’Emmanuel sur ce qu’il sait : seulement quand il le demande, pour les versets et la couleur qu’il a dits, jamais d’après une séance ou une récitation. Un verset présent dans plusieurs catégories change partout. Un verset jamais vu compte déjà comme rouge : inutile de l’y mettre. Pour plus de vingt versets, appeler plusieurs fois.',
    inputSchema: { type: 'object', properties: { references: { type: 'array', items: REF, minItems: 1, maxItems: 20 }, couleur: { type: 'string', enum: ['rouge', 'jaune', 'vert'] }, categorie: CAT }, required: ['references', 'couleur'] },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false } },
  { name: 'expliquer_versets', title: 'Dire pourquoi apprendre un verset',
    description: 'Donne à des versets cochés dans « Mentor » la question à laquelle ils répondent et la raison pour laquelle le mentor les fait apprendre. Mémoriser les montre à la place de la note habituelle « Pourquoi l’apprendre ». À appeler après avoir coché ou ajouté un verset dans ce recueil, et quand le tableau de bord change, avec les mêmes mots que lui. Remplace la raison précédente.',
    inputSchema: { type: 'object', properties: { versets: { type: 'array', minItems: 1, maxItems: 20, items: { type: 'object', properties: { reference: REF, question: { type: 'string', description: 'La question à laquelle le verset répond, 90 caractères environ.' }, pourquoi: { type: 'string', description: 'Ce que le verset montre et devant qui il sert, 200 caractères environ.' } }, required: ['reference', 'question', 'pourquoi'] } }, recueil: { type: 'string', description: 'Facultatif : « Mentor », le seul où une raison s’écrive.' } }, required: ['versets'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'gerer_recueils', title: 'Gérer les recueils',
    description: 'Crée, renomme, supprime ou choisit des recueils de Mémoriser. Choisir plusieurs recueils les réunit en une seule série. Supprimer un recueil garde ses versets et leurs couleurs, mais son choix de versets ne revient pas : seulement quand Emmanuel le demande.',
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['creer', 'renommer', 'supprimer', 'choisir'] },
      recueil: { type: 'string', description: 'Le nom du recueil à renommer ou à supprimer.' }, nom: { type: 'string', description: 'Le nom à donner, pour créer ou renommer.' },
      recueils: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 20, description: 'Pour choisir : le ou les recueils qui feront la série.' } }, required: ['action'] },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false } },
  { name: 'gerer_versets', title: 'Gérer « Mes versets »',
    description: 'Modifie, déplace, supprime ou restaure des versets de « Mes versets ». Les versets de base se cochent et se décochent seulement. Un verset supprimé reste trente jours dans la corbeille, d’où « restaurer » le ramène. Supprimer : quand Emmanuel le demande.',
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['modifier', 'deplacer', 'supprimer', 'restaurer'] }, references: { type: 'array', items: REF, minItems: 1, maxItems: 20 },
      categorie: { type: 'string', description: 'La catégorie où il se trouve, si la même référence est dans plusieurs.' }, vers: { type: 'string', description: 'Pour déplacer : la catégorie d’arrivée, créée si elle manque.' }, section: { type: 'string', description: 'Pour déplacer : la section d’une catégorie nouvelle.' },
      texte: { type: 'string', description: 'Pour modifier un seul verset : le nouvel extrait, avec les mots de la Chérubin, comme dans ajouter_versets.' }, nouvelle_reference: { type: 'string', description: 'Pour modifier un seul verset : la nouvelle référence.' } }, required: ['action', 'references'] },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false } },
  { name: 'gerer_categories', title: 'Gérer les catégories et les sections',
    description: 'Crée, renomme, range ou supprime une catégorie de « Mes versets » ; renomme ou supprime une section. Une catégorie supprimée part pour de bon avec ses versets : seulement quand Emmanuel le demande, après lui avoir dit quels versets elle contient. Supprimer une section garde ses catégories.',
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['creer', 'renommer', 'ranger', 'supprimer', 'renommer_section', 'supprimer_section'] },
      categorie: { type: 'string', description: 'La catégorie à renommer, à ranger ou à supprimer.' }, section: { type: 'string', description: 'La section où créer ou ranger la catégorie (créée si elle manque, vide pour « hors section »), ou la section à renommer ou à supprimer.' }, nom: { type: 'string', description: 'Le nom à donner.' } }, required: ['action'] },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false } },
  { name: 'ajouter_versets', title: 'Ajouter des versets',
    description: 'Ajoute des versets dans « Mes versets », rangés, et cochés dans « Mentor » ou dans le recueil nommé, avec les mots de la Chérubin. Emmanuel les dit à voix haute, seuls : « texte » reçoit l’extrait qui commence et finit là où la phrase se comprend sans ses voisines. Un verset déjà présent, dans les versets de base ou dans « Mes versets », est coché au lieu d’être copié. La catégorie se crée si elle n’existe pas ; la section ne sert qu’à ranger une catégorie nouvelle.',
    inputSchema: { type: 'object', properties: { versets: { type: 'array', minItems: 1, maxItems: 20, items: { type: 'object', properties: { reference: REF, texte: { type: 'string', description: 'L’extrait à apprendre : les mots de la Chérubin à cette référence, sans en changer aucun, d’un seul tenant, avec sa majuscule, son point final et ses guillemets complets. Sans lui, le passage entier est pris.' }, categorie: { type: 'string', description: 'La catégorie de « Mes versets » où le ranger.' }, section: { type: 'string', description: 'La section d’une catégorie nouvelle. Facultatif.' } }, required: ['reference', 'categorie'] } }, recueil: REC }, required: ['versets'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'lister_cours', title: 'Lister les cours d’Étude',
    description: 'Donne tous les cours d’Étude, rangés par thème, en JSON : [{theme, bloc, fichier, cours: [[clé, titre, lettre]]}]. La clé sert à plan_cours et à lire_lecons.',
    inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'plan_cours', title: 'Lire le plan de cours d’Étude',
    description: 'Donne les leçons d’un à trois cours d’Étude, chacune avec son titre et l’essentiel de ce qu’elle enseigne, en JSON.',
    inputSchema: { type: 'object', properties: { cours: { type: 'array', items: { type: 'string', description: 'La clé d’un cours, telle que la donne lister_cours.' }, minItems: 1, maxItems: 3 } }, required: ['cours'] }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'lire_lecons', title: 'Lire des leçons d’Étude',
    description: 'Donne le texte entier d’une à huit leçons d’Étude, sans leurs exercices, avec leur adresse sur le site, en JSON. Une leçon s’écrit « clé-du-cours/numéro », par exemple « trin.unique/9 ».',
    inputSchema: { type: 'object', properties: { lecons: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 8 } }, required: ['lecons'] }, annotations: { readOnlyHint: true, openWorldHint: false } },
  { name: 'lire_bible', title: 'Lire la Bible Chérubin',
    description: 'Donne mot pour mot des passages de la Bible Chérubin, douze versets au plus chacun, en JSON. À appeler avant de citer un verset.',
    inputSchema: { type: 'object', properties: { references: { type: 'array', items: REF, minItems: 1, maxItems: 30 } }, required: ['references'] }, annotations: { readOnlyHint: true, openWorldHint: false } },
];

async function outil(nom, a, uid, duSite, origine) {
  if (nom === 'lister_cours') return JSON.stringify(await listerCours(duSite));
  if (nom === 'plan_cours') return JSON.stringify(await planCours(a.cours, duSite));
  if (nom === 'lire_lecons') return JSON.stringify(await lireLecons(a.lecons, duSite, origine));
  if (nom === 'lire_bible') return JSON.stringify(await lireBible(a.references, duSite));
  const liste = x => { if (!Array.isArray(x) || !x.length || x.length > 20) throw new Refus('Il faut de un à vingt versets.'); return x; };
  if (nom === 'lire_memoriser') return (await Memoriser.ouvre(uid, duSite)).resume(a);
  if (nom === 'cocher_versets') return (await agir(uid, duSite, liste(a.references).map(reference => [a.cocher === false ? 'decocher' : 'cocher', { reference, categorie: a.categorie, recueil: a.recueil }]))).join('\n');
  if (nom === 'colorer_versets') return (await agir(uid, duSite, liste(a.references).map(reference => ['colorer', { reference, categorie: a.categorie, couleur: a.couleur }]))).join('\n');
  if (nom === 'expliquer_versets') return (await agir(uid, duSite, liste(a.versets).map(v => ['expliquer', { ...v, recueil: a.recueil }]))).join('\n');
  if (nom === 'gerer_recueils') {
    if (!['creer', 'renommer', 'supprimer', 'choisir'].includes(a.action)) throw new Refus('Action inconnue : creer, renommer, supprimer ou choisir.');
    if (a.action === 'renommer' && !a.recueil) throw new Refus('Il faut le nom du recueil à renommer.');
    return (await agir(uid, duSite, [[a.action, a]])).join('\n');
  }
  if (nom === 'gerer_versets') {
    const quoi = { modifier: 'modifier', deplacer: 'deplacer', supprimer: 'jeter', restaurer: 'restaurer' }[a.action], refs = liste(a.references);
    if (!quoi) throw new Refus('Action inconnue : modifier, deplacer, supprimer ou restaurer.');
    if (quoi === 'modifier' && refs.length > 1) throw new Refus('Un verset se modifie seul.');
    return (await agir(uid, duSite, refs.map(reference => [quoi, { reference, categorie: a.categorie, vers: a.vers, section: a.section, texte: a.texte, nouvelle: a.nouvelle_reference }]))).join('\n');
  }
  if (nom === 'gerer_categories') {
    const quoi = { creer: 'creerCategorie', renommer: 'renommerCategorie', ranger: 'rangerCategorie', supprimer: 'supprimerCategorie', renommer_section: 'renommerSection', supprimer_section: 'supprimerSection' }[a.action];
    if (!quoi) throw new Refus('Action inconnue : creer, renommer, ranger, supprimer, renommer_section ou supprimer_section.');
    return (await agir(uid, duSite, [[quoi, a]])).join('\n');
  }
  if (nom === 'ajouter_versets') return (await agir(uid, duSite, liste(a.versets).map(v => ['ajouter', { ...v, recueil: a.recueil }]))).join('\n');
  return null;
}

async function mcp(req, url) {
  const acces = await ouvre('acces', (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if (!acces) return json({ error: 'invalid_token' }, 401, { 'www-authenticate': `Bearer resource_metadata="${url.origin}/.well-known/oauth-protected-resource/mcp", scope="memoriser"` });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { allow: 'POST' });
  const m = await req.json().catch(() => null), rend = r => json({ jsonrpc: '2.0', id: m.id, ...r });
  if (!m || Array.isArray(m) || m.jsonrpc !== '2.0') return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Demande illisible.' } }, 400);
  if (m.id === undefined || m.id === null) return new Response(null, { status: 202 });
  const p = m.params || {};
  if (m.method === 'initialize') return rend({ result: { protocolVersion: VERSIONS.includes(p.protocolVersion) ? p.protocolVersion : VERSIONS[0], capabilities: { tools: {} },
    serverInfo: { name: 'lumen-memoriser', title: 'Lumen, Mémoriser', version: '1.0.0' }, instructions: 'Les cours d’Étude, la Bible Chérubin et les versets à mémoriser d’Emmanuel, sur son site Lumen. Les couleurs sont son jugement sur ce qu’il sait : elles ne se changent que quand il le demande.' } });
  if (m.method === 'ping') return rend({ result: {} });
  if (m.method === 'tools/list') return rend({ result: { tools: OUTILS } });
  if (m.method !== 'tools/call') return rend({ error: { code: -32601, message: 'Méthode inconnue : ' + m.method } });
  const lus = new Map(), duSite = chemin => {
    if (!lus.has(chemin)) lus.set(chemin, fetch(new URL(chemin, url)).then(r => { if (!r.ok) throw new Refus('Le site n’a pas rendu ' + chemin + '.'); return r.json(); }));
    return lus.get(chemin);
  };
  try {
    const t = await outil(p.name, p.arguments || {}, acces.uid, duSite, url.origin);
    if (t === null) return rend({ error: { code: -32602, message: 'Outil inconnu : ' + p.name } });
    return rend({ result: { content: [{ type: 'text', text: t }] } });
  } catch (e) {
    if (!(e instanceof Refus)) console.error('mcp', e);
    return rend({ result: { isError: true, content: [{ type: 'text', text: e instanceof Refus ? e.message : 'Lumen n’a pas répondu. Réessayer dans un instant.' }] } });
  }
}

export default async req => {
  const url = new URL(req.url), c = url.pathname.replace(/\/$/, ''), o = url.origin;
  try {
    if (c.startsWith('/.well-known/oauth-protected-resource')) return json({ resource: o + '/mcp', authorization_servers: [o], scopes_supported: ['memoriser'], bearer_methods_supported: ['header'], resource_name: 'Lumen, Mémoriser' });
    if (c.startsWith('/.well-known/oauth-authorization-server')) return json({ issuer: o, authorization_endpoint: o + '/mcp/autoriser', token_endpoint: o + '/mcp/jeton', registration_endpoint: o + '/mcp/inscription',
      response_types_supported: ['code'], response_modes_supported: ['query'], grant_types_supported: ['authorization_code', 'refresh_token'], token_endpoint_auth_methods_supported: ['none'], code_challenge_methods_supported: ['S256'], scopes_supported: ['memoriser'], authorization_response_iss_parameter_supported: true });
    if (c === '/mcp') return await mcp(req, url);
    if (c === '/mcp/autoriser' && (req.method === 'GET' || req.method === 'POST')) return await autoriser(req, url);
    if (c === '/mcp/inscription' && req.method === 'POST') return await inscription(req);
    if (c === '/mcp/jeton' && req.method === 'POST') return await jeton(req);
    return json({ error: 'not_found' }, 404);
  } catch (e) {
    if (!(e instanceof Refus)) console.error('mcp', e);
    return json({ error: 'server_error', error_description: e instanceof Refus ? e.message : 'Le connecteur n’a pas répondu.' }, 503);
  }
};

export const config = { path: ['/mcp', '/mcp/*', '/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/mcp', '/.well-known/oauth-authorization-server', '/.well-known/oauth-authorization-server/mcp'] };

/* ── La page où Emmanuel accepte ── */
const page = valable => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#000000"><meta name="robots" content="noindex,nofollow">
<title>Relier le mentor à Mémoriser · Lumen Veritatis</title><link rel="icon" href="/icones/lumen-192.png">
<style>
@font-face{font-family:'Cormorant Garamond';font-weight:400 700;font-display:block;src:url(/polices/cormorant-garamond-latin-normal.woff2) format('woff2')}
@font-face{font-family:'EB Garamond';font-weight:400 700;font-display:block;src:url(/polices/eb-garamond-latin-normal.woff2) format('woff2')}
*{box-sizing:border-box;margin:0}html{background:#000;color-scheme:dark}
body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px 18px;background:#000;color:rgba(255,255,255,.8);font:18px/1.45 'EB Garamond',Georgia,serif}
main{width:100%;max-width:470px;background:#0a0907;border:1px solid rgba(255,255,255,.14);padding:34px 32px 30px;clip-path:polygon(0 0,calc(100% - 24px) 0,100% 24px,100% 100%,0 100%)}
h1{font:400 36px/1.1 'Cormorant Garamond',Georgia,serif;color:#fff;text-wrap:balance;margin-bottom:22px}
dt{color:#e6d0a0;margin-top:16px}dd{margin:2px 0 0}
button{display:block;width:100%;min-height:50px;margin-top:28px;border:0;border-radius:13px;background:#efe6cf;color:#000;font:600 18px 'EB Garamond',Georgia,serif;cursor:pointer}
button:hover{background:#fff}button:disabled{opacity:.5;cursor:default}:focus-visible{outline:2px solid #e6d0a0;outline-offset:3px}
#dit{margin-top:16px;color:#e6d0a0;min-height:26px}.vers{margin-top:18px;font-size:16px;color:rgba(255,255,255,.6)}
@media(max-width:480px){main{padding:28px 22px 24px}h1{font-size:32px}}
</style></head><body><main>
${valable ? `<h1>Relier le mentor à Mémoriser</h1>
<dl><dt>Il pourra</dt><dd>lire les cours et la Bible du site, lire vos versets et leurs couleurs, les cocher ou les décocher, et gérer « Mes versets » : en ajouter, les modifier, les ranger, et en supprimer quand vous le demandez. Il gérera aussi vos recueils, et changera la couleur d’un verset quand vous le demandez.</dd>
<dt>Il ne pourra pas</dt><dd>toucher au texte des versets de base, ni voir le reste de votre compte.</dd></dl>
<button id="b" disabled>Autoriser avec Google</button><p id="dit" role="status"></p><p class="vers">L’accord part vers claude.ai.</p>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js"></script>
<script>
(function(){
  var b=document.getElementById('b'),dit=function(t){document.getElementById('dit').textContent=t;};
  if(!window.firebase){dit('La connexion à Google n’a pas pu se charger. Rechargez la page.');return;}
  firebase.initializeApp({apiKey:'AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA',authDomain:'lumen-veritatis.firebaseapp.com',projectId:'lumen-veritatis',appId:'1:195902823875:web:a8be1f216a5ae1d945f176'});
  var a=firebase.auth();
  a.onAuthStateChanged(function(u){b.disabled=false;b.textContent=u?'Autoriser':'Autoriser avec Google';dit(u?'Connecté : '+u.email:'');});
  b.onclick=function(){
    b.disabled=true;
    (a.currentUser?Promise.resolve(a.currentUser):a.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(function(r){return r.user;}))
    .then(function(u){return u.getIdToken(true);})
    .then(function(j){return fetch(location.href,{method:'POST',headers:{authorization:'Bearer '+j}});})
    .then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.message||d.error_description||'Refusé.');dit('Accordé. Retour vers Claude…');location.href=d.vers;});})
    .catch(function(e){b.disabled=false;dit(/popup-closed|cancelled-popup/.test(e.code||'')?'La fenêtre de Google a été fermée.':e.message);});
  };
})();
</script>` : `<h1>Cette demande n’est pas valable</h1><p>Retournez dans Claude et touchez de nouveau « Connecter » sur le connecteur Lumen.</p>`}
</main></body></html>`;
