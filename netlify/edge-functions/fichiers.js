/* ============================================================
   LUMEN — le passage vers le coffre R2
   · /fichiers/<clé> sert un fichier du coffre (page, image, PDF…) au
     seul compte d'Emmanuel, avec les requêtes partielles : un audio ou
     une vidéo se lit et s'avance sans tout charger.
   · /api/fichiers reçoit les demandes de la page (adresse signée pour
     envoyer un fichier, effacer, copier, lister, état du coffre),
     seulement du compte d'Emmanuel, vérifié auprès de Google comme
     pour l'IA (ia.js).
   · /parcours/cours/<nom> sert les cours d'Étude, rangés dans cours/
     du coffre. Ils gardent l'adresse qu'ils avaient sur le site : leur
     progression, gardée par le navigateur sous cette adresse, reste.
   · /parcours/cours/<morceau>?lecon=<leçon> sert le morceau d'un cours
     avec sa seule leçon d'arrivée entière (voir sertLecon).
   · /parcours/diagrammes/<nom> sert les diagrammes des vues d'ensemble
     d'Étude, rangés dans diagrammes/ du coffre, et /parcours/videos/<nom>
     leurs vidéos, rangées dans videos/ : chaque vidéo est une page qui
     porte son film, avec sa voix à côté (même nom, .mp3), servie par
     morceaux (voir sertVoix).
   · /donnees-etude.json (le catalogue des vues d'ensemble et le sommaire
     des cours, lus par Étude), /audios/<nom>.json (le texte qui suit la
     voix d'un audio) et /nouveautes.html viennent du coffre, où le robot
     du site les range à chaque dépôt : un dépôt qui ne change qu'eux ne
     reconstruit pas le site. Les pages des essais d'Étude
     (/parcours/essais/<nom>, rangées dans essais/) suivent le même
     chemin. Sans eux dans le coffre, le site sert sa propre copie
     (voir sertDepot).
   · Un cours ouvert directement à son adresse (un lecteur
     venu d'un moteur de recherche, ou le moteur lui-même) reçoit en plus
     son titre, sa description et un lien vers le site (voir habille).
   Le coffre et sa signature : netlify/serveur/r2.js.
   ============================================================ */
import { cleValide, demande, adresseSignee, liste, efface, copie, ecrit, etatSecrets } from '../serveur/r2.js';
import { REFERENCEMENT } from '../savoir/referencement.js';
import { seuleLecon } from '../serveur/lecon.js';

const PROPRIETAIRE = 'hoarauemmanuel336@gmail.com';
/* clé publique par nature (la même que dans les pages) : elle sert
   seulement à demander à Google à qui appartient un jeton */
const CLE_FIREBASE = 'AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA';

function json(corps, statut) {
  return new Response(JSON.stringify(corps), {
    status: statut || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/* Google dit à qui appartient le jeton de connexion */
async function quiEst(jeton) {
  if (!jeton) return null;
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + CLE_FIREBASE, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: jeton }),
  }).catch(() => null);
  if (!r || !r.ok) return null;
  const j = await r.json().catch(() => null);
  const u = j && j.users && j.users[0];
  return u ? { email: String(u.email || '').toLowerCase(), verifie: !!u.emailVerified } : null;
}

/* ── SERVIR UN FICHIER ──
   Les en-têtes utiles passent dans les deux sens : la plage demandée
   (Range) va au coffre, sa réponse partielle (206, Content-Range)
   revient telle quelle. Une page HTML ou un SVG ouverts directement
   à cette adresse tournent sous « sandbox » : ils ne peuvent rien lire
   du site. Les contenus portent leur version dans leur clé : le
   navigateur peut les garder ; les listes, jamais. */
async function sert(req, cle) {
  if (!cleValide(cle)) return new Response('Introuvable.', { status: 404 });
  const entetes = {};
  for (const h of ['range', 'if-none-match', 'if-modified-since']) {
    const v = req.headers.get(h);
    if (v) entetes[h] = v;
  }
  let r;
  try { r = await demande(req.method === 'HEAD' ? 'HEAD' : 'GET', cle, { entetes }); }
  catch (e) { return new Response('Le coffre n’est pas encore relié.', { status: 503 }); }
  if (r.status === 404) return new Response('Introuvable.', { status: 404 });
  const h = new Headers();
  for (const k of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
    const v = r.headers.get(k);
    if (v) h.set(k, v);
  }
  if (!h.has('accept-ranges')) h.set('accept-ranges', 'bytes');
  const type = (h.get('content-type') || '').toLowerCase();
  if (/html|svg|xml|javascript/.test(type)) h.set('content-security-policy', 'sandbox');
  h.set('x-content-type-options', 'nosniff');
  h.set('cache-control', /^(a-ranger|index|demandes|arrivees)\//.test(cle) ? 'no-store' : 'private, max-age=31536000, immutable');
  h.set('x-robots-tag', 'noindex, nofollow');
  return new Response(req.method === 'HEAD' ? null : r.body, { status: r.status, headers: h });
}

/* ── UN COURS OUVERT À SON ADRESSE ──
   Étude demande ses fichiers par la page et les posent
   dans leur cadre : ils les reçoivent tels quels. Ouvert directement à son
   adresse, le fichier est une page à lui seul, celle que retiennent les
   moteurs de recherche : sa tête reçoit le titre et la description du
   référencement (écrits par la fabrication dans netlify/savoir/
   referencement.js), son adresse canonique, et un lien « Lire sur Lumen
   Veritatis » vers la page du site où il s'ouvre, pour le lecteur qui
   arrive d'un moteur de recherche. Le lien ne paraît qu'en dehors d'un
   cadre. Le reste du fichier passe tel quel.
   Le morceau d'un cours (« 17-les-prophetes.m.html », un cours d'un thème
   découpé par le robot, voir fabrication/cours-decoupe.js) n'est pas une
   page pour les moteurs : son adresse canonique et son lien mènent au
   fichier du thème, et il n'est pas indexé. */
const themeDuMorceau = nom => { const m = /^(.+)\.[a-z0-9]+\.html$/.exec(nom); return m && REFERENCEMENT.cours[m[1] + '.html'] ? m[1] + '.html' : ''; };
function ouvertSeul(req) {
  const d = (req.headers.get('sec-fetch-dest') || '').toLowerCase();
  return d === '' || d === 'document';
}
function tete(nom, dossier) {
  if (dossier === 'cours/') nom = themeDuMorceau(nom) || nom;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cours = dossier === 'cours/', video = dossier === 'videos/', abrege = dossier === 'abreges/';
  const fiche = cours ? REFERENCEMENT.cours[nom] : null;
  const adresse = (cours ? '/parcours/cours/' : abrege ? '/parcours/abreges/' : video ? '/parcours/videos/' : '/parcours/diagrammes/') + encodeURIComponent(nom);
  const vers = (cours ? '/etude.html#c/' : abrege ? '/etude.html#ab/' : video ? '/etude.html#vi/' : '/etude.html#d/') + encodeURIComponent(nom);
  /* le lien vers le site se pose en bas à gauche ; sur une vidéo, en haut,
     pour laisser libre la barre de lecture du film, et il s'efface avec elle
     pendant la lecture, et en plein écran, pour ne pas couvrir l'image */
  const lien = `<style>#lv-lumen{position:fixed;left:18px;${video ? 'top' : 'bottom'}:18px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;background:#e6d0a0;color:#000;font:500 16px/1 "EB Garamond",Georgia,serif;letter-spacing:.01em;text-decoration:none;box-shadow:0 6px 22px rgba(0,0,0,.55)}#lv-lumen:hover{background:#f6efdc}#lv-lumen svg{flex:none}@media print{#lv-lumen{display:none}}${video ? '#lv-lumen{transition:opacity .45s}body:has(#lecteur.lit:not(.actif)) #lv-lumen,html.plein #lv-lumen{opacity:0;pointer-events:none}' : ''}</style>`
    + `<script>addEventListener('DOMContentLoaded',function(){if(window.top!==window)return;var a=document.createElement('a');a.id='lv-lumen';a.href=${JSON.stringify(vers)};a.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 8h10"/></svg>Lire sur Lumen Veritatis';document.body.appendChild(a);});</script>`;
  return {
    titre: fiche ? `<title>${esc(fiche.titre)}</title>` : '',
    ajout: (fiche ? `<meta name="description" content="${esc(fiche.description)}">` : '')
      + (REFERENCEMENT.adresse ? `<link rel="canonical" href="${esc(REFERENCEMENT.adresse + adresse)}">` : '')
      + lien,
  };
}
/* Le titre est remplacé et l'ajout posé avant la fin de la tête ; tant
   qu'elle n'est pas passée, le texte attend, puis tout file sans arrêt. */
function habille(octets, nom, dossier) {
  const { titre, ajout } = tete(nom, dossier);
  let attente = '', fait = false;
  const pose = t => {
    const fin = t.search(/<\/head>/i);
    if (titre) t = t.slice(0, fin).replace(/<title>[\s\S]*?<\/title>/i, titre) + t.slice(fin);
    const f = t.search(/<\/head>/i);
    return t.slice(0, f) + ajout + t.slice(f);
  };
  return octets.pipeThrough(new TextDecoderStream()).pipeThrough(new TransformStream({
    transform(bout, ctl) {
      if (fait) { ctl.enqueue(bout); return; }
      attente += bout;
      if (/<\/head>/i.test(attente)) { ctl.enqueue(pose(attente)); attente = ''; fait = true; }
      else if (attente.length > 4 * 1024 * 1024) { ctl.enqueue(attente); attente = ''; fait = true; }
    },
    flush(ctl) { if (attente) ctl.enqueue(attente); },
  })).pipeThrough(new TextEncoderStream());
}

/* ── LES COURS D'ÉTUDE ──
   Un cours tourne dans le cadre d'Étude comme une page du site, sans
   « sandbox » : il garde sa progression dans le navigateur et parle à
   la page qui l'accueille. Il change quand un cours est refait : le
   navigateur le revalide à chaque ouverture (sans le retélécharger s'il
   n'a pas changé). Le coffre garde seul les cours : quand il ne répond
   pas, le cours est introuvable, plutôt que servi dans une copie
   ancienne qui n'aurait pas reçu les corrections.
   Le robot range les cours compressés (gzip, type application/gzip) :
   ils voyagent ainsi deux à trois fois moins lourds, et le navigateur les
   décompresse lui-même. Le rare navigateur qui ne lit pas le gzip reçoit
   le cours décompressé ici. Un cours rangé sans compression part tel
   quel. */
async function sertCours(req, nom, suite, dossier = 'cours/') {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(nom)) return new Response('Introuvable.', { status: 404 });
  const entetes = {};
  for (const h of ['if-none-match', 'if-modified-since']) {
    const v = req.headers.get(h);
    if (v) entetes[h] = v;
  }
  let r;
  try { r = await demande(req.method === 'HEAD' ? 'HEAD' : 'GET', dossier + nom, { entetes }); }
  catch (e) { return suite(); }
  if (r.status !== 200 && r.status !== 304) return suite();
  const h = new Headers();
  for (const k of ['content-length', 'etag', 'last-modified']) {
    const v = r.headers.get(k);
    if (v) h.set(k, v);
  }
  const gz = /gzip/i.test(r.headers.get('content-type') || '');
  const seul = ouvertSeul(req);
  let corps = req.method === 'HEAD' || r.status === 304 ? null : r.body;
  h.set('vary', 'accept-encoding, sec-fetch-dest');
  if (seul) {
    /* ouvert à son adresse : le fichier est habillé, donc décompressé ici */
    h.delete('content-length');
    if (corps) corps = habille(gz ? corps.pipeThrough(new DecompressionStream('gzip')) : corps, nom, dossier);
  } else if (gz) {
    if (/\bgzip\b/i.test(req.headers.get('accept-encoding') || '')) h.set('content-encoding', 'gzip');
    else { h.delete('content-length'); if (corps) corps = corps.pipeThrough(new DecompressionStream('gzip')); }
  }
  h.set('content-type', 'text/html; charset=utf-8');
  h.set('x-content-type-options', 'nosniff');
  h.set('cache-control', 'private, no-cache');
  /* moteurs de recherche : l'interrupteur est contenu/referencement.json */
  if (!REFERENCEMENT.ouvert || (dossier === 'cours/' && themeDuMorceau(nom))) h.set('x-robots-tag', 'noindex, nofollow');
  return new Response(corps, { status: r.status, headers: h });
}

/* ── LA VOIX D'UNE VIDÉO ──
   La voix d'une vidéo d'Étude vit à côté de sa page (« 34-le-dieu-unique.mp3 »
   près de « 34-le-dieu-unique.html »), telle qu'ElevenLabs l'a rendue, sans
   compression : rangée dans la page, elle la rendait si lourde que le
   lecteur restait figé sur 0:00 tant que tout n'était pas arrivé. Elle se
   sert par morceaux (Range, 206) : la lecture part aussitôt et l'on peut
   avancer dans le film sans tout charger, sur l'iPhone aussi, qui ne lit
   un son qu'ainsi. Ouverte à tous, comme la page. Le navigateur la
   revalide (une voix refaite garde son nom). L'adresse peut porter
   l'empreinte de la voix (« ?v=… », pages/etude.js) : seul le chemin
   compte ici, la chaîne ne va pas au coffre.
   Une réponse qui n'est pas la voix (ni 200, ni 206, ni 304) part en
   texte simple et ne se garde nulle part : un navigateur ou le réseau qui
   la garderait la resservirait à la place de la voix. Une plage hors du
   fichier (416) dit la taille vraie, pour que le lecteur se reprenne. */
async function sertVoix(req, nom) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(nom)) return new Response('Introuvable.', { status: 404 });
  const entetes = {};
  for (const h of ['range', 'if-none-match', 'if-modified-since', 'if-range']) {
    const v = req.headers.get(h);
    if (v) entetes[h] = v;
  }
  let r;
  try { r = await demande(req.method === 'HEAD' ? 'HEAD' : 'GET', 'videos/' + nom, { entetes }); }
  catch (e) { return new Response('Le coffre ne répond pas.', { status: 503, headers: { 'cache-control': 'no-store' } }); }
  if (r.status === 404 || r.status >= 500) return new Response('Introuvable.', { status: r.status === 404 ? 404 : 502, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  if (r.status !== 200 && r.status !== 206 && r.status !== 304) {
    const h = new Headers({ 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
    if (r.status === 416) {
      try { const t = await demande('HEAD', 'videos/' + nom); const n = t.ok && t.headers.get('content-length'); if (n) h.set('content-range', 'bytes */' + n); } catch (_) {}
    }
    try { await r.body?.cancel(); } catch (_) {}
    return new Response(r.status === 416 ? 'Plage hors de la voix.' : 'La voix n’a pas pu être servie.', { status: r.status, headers: h });
  }
  const h = new Headers();
  for (const k of ['content-length', 'content-range', 'etag', 'last-modified']) {
    const v = r.headers.get(k);
    if (v) h.set(k, v);
  }
  h.set('content-type', 'audio/mpeg');
  h.set('accept-ranges', 'bytes');
  h.set('x-content-type-options', 'nosniff');
  h.set('cache-control', 'public, no-cache');
  h.set('x-robots-tag', 'noindex, nofollow');
  return new Response(req.method === 'HEAD' ? null : r.body, { status: r.status, headers: h });
}

/* ── CE QUE LE ROBOT DU SITE RANGE À CHAQUE DÉPÔT ──
   Le robot du site (.github/workflows/site.yml) fabrique le site à chaque
   dépôt et range dans le coffre ce qui change sans demander de
   reconstruction : les données d'Étude (etude/donnees.json), le texte de
   chaque audio (audios/), les pages des essais (essais/) et la page des
   nouveautés (pages/nouveautes.html), compressés (gzip). Ils gardent leur adresse sur le site ; le navigateur
   les revalide à chaque fois, sans les retélécharger s'ils n'ont pas
   changé. Le coffre qui ne les a pas, ou qui ne répond pas, laisse la main
   au site, qui sert la copie de sa dernière fabrication. */
const DU_DEPOT = {
  '/donnees-etude.json': ['etude/donnees.json', 'application/json; charset=utf-8'],
  '/nouveautes.html': ['pages/nouveautes.html', 'text/html; charset=utf-8'],
};
async function sertDepot(req, cle, type, suite) {
  const entetes = {};
  for (const h of ['if-none-match', 'if-modified-since']) {
    const v = req.headers.get(h);
    if (v) entetes[h] = v;
  }
  let r;
  try { r = await demande(req.method === 'HEAD' ? 'HEAD' : 'GET', cle, { entetes }); }
  catch (e) { return suite(); }
  if (r.status !== 200 && r.status !== 304) { try { await r.body?.cancel(); } catch (_) {} return suite(); }
  const h = new Headers();
  for (const k of ['content-length', 'etag', 'last-modified']) {
    const v = r.headers.get(k);
    if (v) h.set(k, v);
  }
  let corps = req.method === 'HEAD' || r.status === 304 ? null : r.body;
  if (/gzip/i.test(r.headers.get('content-type') || '')) {
    if (/\bgzip\b/i.test(req.headers.get('accept-encoding') || '')) h.set('content-encoding', 'gzip');
    else { h.delete('content-length'); if (corps) corps = corps.pipeThrough(new DecompressionStream('gzip')); }
  }
  h.set('vary', 'accept-encoding');
  h.set('content-type', type);
  /* les en-têtes de netlify.toml ne s'appliquent pas à ce que sert une
     fonction : ceux du site se posent ici */
  h.set('x-content-type-options', 'nosniff');
  h.set('x-frame-options', 'SAMEORIGIN');
  h.set('referrer-policy', 'strict-origin-when-cross-origin');
  h.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  h.set('cache-control', 'public, no-cache');
  if (type.startsWith('application/json') || !REFERENCEMENT.ouvert) h.set('x-robots-tag', 'noindex, nofollow');
  return new Response(corps, { status: r.status, headers: h });
}

/* ── UN COURS AVEC SA SEULE LEÇON D'ARRIVÉE ──
   « 17-les-prophetes.m.html?lecon=m3 » : le morceau du cours, où seule la
   leçon d'arrivée reste entière (netlify/serveur/lecon.js). Étude le
   demande pour afficher vite la leçon où l'on arrive, puis télécharge le
   morceau entier. Une leçon que le morceau n'a pas, ou un coffre qui ne
   répond pas, rend 404 : Étude prend alors le morceau entier. */
async function sertLecon(req, nom, lecon) {
  const m = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.([a-z0-9]+)\.html$/.exec(nom);
  const non = () => new Response('Introuvable.', { status: 404, headers: { 'cache-control': 'no-store' } });
  if (!m || !/^[a-z0-9]{1,20}\d{1,3}$/.test(lecon)) return non();
  let r;
  try { r = await demande('GET', 'cours/' + nom, {}); } catch (e) { return non(); }
  if (r.status !== 200) return non();
  const gz = /gzip/i.test(r.headers.get('content-type') || '');
  const texte = await new Response(gz ? r.body.pipeThrough(new DecompressionStream('gzip')) : r.body).text();
  const leger = seuleLecon(texte, m[1], lecon);
  if (!leger) return non();
  const h = new Headers({ 'content-type': 'text/html; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', vary: 'accept-encoding' });
  let corps = new Blob([leger]).stream();
  if (/\bgzip\b/i.test(req.headers.get('accept-encoding') || '')) { h.set('content-encoding', 'gzip'); corps = corps.pipeThrough(new CompressionStream('gzip')); }
  return new Response(corps, { status: 200, headers: h });
}

/* ── LES DEMANDES DE LA PAGE ── */
async function api(req) {
  if (req.method !== 'POST') return json({ erreur: 'Méthode non permise.' }, 405);
  const u = await quiEst((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if (!u) return json({ erreur: 'compte', message: 'Connexion expirée : rechargez la page, puis réessayez.' }, 401);
  if (u.email !== PROPRIETAIRE || !u.verifie) return json({ erreur: 'compte', message: 'Ce compte n’a pas accès aux fichiers.' }, 403);
  const c = await req.json().catch(() => null);
  const action = c && c.action;
  const refuse = cle => json({ erreur: 'cle', message: 'Emplacement refusé : ' + cle }, 400);
  try {
    if (action === 'etat') {
      const s = etatSecrets();
      if (!s.R2_ACCESS_KEY_ID || !s.R2_SECRET_ACCESS_KEY || !s.R2_ENDPOINT) return json({ secrets: s, joignable: false });
      let joignable = false, message = '';
      try { await liste('index/', 1); joignable = true; } catch (e) { message = String(e && e.message || e); }
      return json({ secrets: s, joignable, message });
    }
    if (action === 'envoi') {
      /* une adresse signée, pour que le navigateur envoie lui-même le
         fichier au coffre, sans limite de taille côté serveur */
      if (!cleValide(c.cle)) return refuse(c.cle);
      return json({ url: await adresseSignee('PUT', c.cle, 900) });
    }
    if (action === 'effacer') {
      const cles = (Array.isArray(c.cles) ? c.cles : [c.cle]).filter(Boolean);
      for (const k of cles) if (!cleValide(k)) return refuse(k);
      const faits = [];
      for (const k of cles) if (await efface(k)) faits.push(k);
      return json({ effaces: faits });
    }
    if (action === 'copier') {
      if (!cleValide(c.de)) return refuse(c.de);
      if (!cleValide(c.vers)) return refuse(c.vers);
      return (await copie(c.de, c.vers)) ? json({ ok: true }) : json({ erreur: 'copie', message: 'La copie a échoué.' }, 502);
    }
    if (action === 'lister') {
      const p = String(c.prefixe || '');
      if (!cleValide(p + 'x')) return refuse(p);
      return json({ fichiers: await liste(p, Math.min(Number(c.max) || 1000, 5000)) });
    }
    if (action === 'ecrire') {
      /* un petit fichier de texte */
      if (!cleValide(c.cle)) return refuse(c.cle);
      const t = String(c.texte || '');
      if (t.length > 4 * 1024 * 1024) return json({ erreur: 'taille', message: 'Trop long.' }, 413);
      return (await ecrit(c.cle, t, c.type || 'application/json; charset=utf-8')) ? json({ ok: true }) : json({ erreur: 'ecrire', message: 'L’écriture a échoué.' }, 502);
    }
    return json({ erreur: 'action', message: 'Demande inconnue.' }, 400);
  } catch (e) {
    if (String(e && e.message) === 'secrets') return json({ erreur: 'secrets', message: 'Les clés du coffre R2 ne sont pas lisibles par le serveur.' }, 503);
    return json({ erreur: 'coffre', message: 'Le coffre n’a pas répondu : ' + String(e && e.message || e) }, 502);
  }
}

export default async (req, context) => {
  const url = new URL(req.url);
  if (url.pathname === '/api/fichiers') return api(req);
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Méthode non permise.', { status: 405 });
  let cle = '';
  const suite = () => (context && context.next ? context.next() : new Response('Introuvable.', { status: 404 }));
  if (DU_DEPOT[url.pathname]) return sertDepot(req, DU_DEPOT[url.pathname][0], DU_DEPOT[url.pathname][1], suite);
  if (url.pathname.startsWith('/audios/')) {
    try { cle = decodeURIComponent(url.pathname.slice('/audios/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.json$/.test(cle)) return new Response('Introuvable.', { status: 404 });
    return sertDepot(req, 'audios/' + cle, 'application/json; charset=utf-8', suite);
  }
  /* les essais d'Étude, une page par bloc du parcours (fabrication/essais.js) */
  if (url.pathname.startsWith('/parcours/essais/')) {
    cle = url.pathname.slice('/parcours/essais/'.length);
    if (!/^essais-\d{2}\.html$/.test(cle)) return new Response('Introuvable.', { status: 404 });
    return sertDepot(req, 'essais/' + cle, 'text/html; charset=utf-8', suite);
  }
  if (url.pathname.startsWith('/parcours/cours/')) {
    try { cle = decodeURIComponent(url.pathname.slice('/parcours/cours/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
    if (url.searchParams.has('lecon') && req.method === 'GET') return sertLecon(req, cle, url.searchParams.get('lecon') || '');
    return sertCours(req, cle, () => new Response('Introuvable.', { status: 404 }));
  }
  /* les diagrammes des vues d'ensemble d'Étude (diagrammes/ du coffre) */
  if (url.pathname.startsWith('/parcours/diagrammes/')) {
    try { cle = decodeURIComponent(url.pathname.slice('/parcours/diagrammes/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
    return sertCours(req, cle, () => new Response('Introuvable.', { status: 404 }), 'diagrammes/');
  }
  /* les initiations des vues d'ensemble d'Étude (abreges/ du coffre) */
  if (url.pathname.startsWith('/parcours/abreges/')) {
    try { cle = decodeURIComponent(url.pathname.slice('/parcours/abreges/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
    return sertCours(req, cle, () => new Response('Introuvable.', { status: 404 }), 'abreges/');
  }
  /* les vidéos des vues d'ensemble d'Étude (videos/ du coffre) : la page
     du film, et sa voix à côté */
  if (url.pathname.startsWith('/parcours/videos/')) {
    try { cle = decodeURIComponent(url.pathname.slice('/parcours/videos/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
    if (/\.mp3$/.test(cle)) return sertVoix(req, cle);
    return sertCours(req, cle, () => new Response('Introuvable.', { status: 404 }), 'videos/');
  }
  try { cle = decodeURIComponent(url.pathname.slice('/fichiers/'.length)); } catch (_) { return new Response('Introuvable.', { status: 404 }); }
  /* les anciens fichiers du coffre (pages, copies et médias des anciennes
     ressources et des anciens articles) sont à Emmanuel seul : la page les
     demande avec son jeton de connexion, que Google vérifie ; les cours,
     les initiations, les diagrammes et les vidéos, eux, sont ouverts à tous. */
  const u = await quiEst((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if (!u || u.email !== PROPRIETAIRE || !u.verifie) return new Response('Accès réservé.', { status: 403, headers: { 'cache-control': 'no-store' } });
  return sert(req, cle);
};

export const config = { path: ['/fichiers/*', '/api/fichiers', '/parcours/cours/*', '/parcours/abreges/*', '/parcours/diagrammes/*', '/parcours/videos/*', '/parcours/essais/*', '/donnees-etude.json', '/audios/*', '/nouveautes.html'] };
