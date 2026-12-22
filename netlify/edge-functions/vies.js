/* ============================================================
   LUMEN — les pages des saints, lues dans le coffre R2
   · /saints.html : la liste ; /saints/<nom>.html : la vie d'un saint. Leur
     contenu vit dans le coffre (vies/), où le robot du site le range à
     chaque dépôt (.github/coffre/site.py) : une vie nouvelle ou corrigée
     paraît sans que Netlify reconstruise le site. Le reste de la page (la
     barre, l'habillage, les scripts) vient du gabarit fabriqué avec le site
     (/gabarits/), si bien qu'une page ne demande jamais un fichier d'une
     autre version du site.
   · /saints/images/<image> : les images, rangées dans vies/images/ ; leur
     nom porte leur empreinte, elles se gardent un an.
   · /saints/noms.json : les noms, pour la loupe de toutes les pages
     (commun/saints.js).
   · /plan-saints.xml : les adresses des vies, pour les moteurs de recherche.
   Quand le coffre n'a pas un contenu ou ne répond pas, la copie de la
   dernière fabrication (/vies/) prend le relais. Le réseau de Netlify garde
   une page une minute : elle est la même pour tous.
   Le dossier saints/ du coffre est autre chose : la notice du jour
   (netlify/edge-functions/saint.js).
   ============================================================ */
import { demande } from '../serveur/r2.js';
import { assemble } from '../serveur/vies.js';
import { REFERENCEMENT } from '../savoir/referencement.js';
import { PROTECTION } from '../savoir/protection.js';

const NOM = '[a-z0-9][a-z0-9-]{0,100}';

async function duCoffre(cle) {
  try {
    const r = await demande('GET', cle, {});
    if (r.status !== 200) { try { await r.body?.cancel(); } catch (_) {} return null; }
    const corps = /gzip/i.test(r.headers.get('content-type') || '') ? r.body.pipeThrough(new DecompressionStream('gzip')) : r.body;
    return await new Response(corps).text();
  } catch (e) { return null; }
}
async function duSite(req, chemin) {
  try {
    const r = await fetch(new URL(chemin, req.url));
    return r.ok ? await r.text() : null;
  } catch (e) { return null; }
}

/* les en-têtes de netlify.toml ne s'appliquent pas à ce que sert une
   fonction : ceux du site se posent ici */
function entetes(type) {
  const h = new Headers({
    'content-type': type, 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN',
    'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'cache-control': 'public, no-cache',
    'netlify-cdn-cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    'netlify-vary': 'header=accept-encoding', vary: 'accept-encoding',
  });
  if (/html/.test(type)) h.set('content-security-policy', PROTECTION);
  if (!REFERENCEMENT.ouvert) h.set('x-robots-tag', 'noindex, nofollow');
  return h;
}
function rend(req, texte, type) {
  const h = entetes(type);
  if (req.method === 'HEAD') return new Response(null, { headers: h });
  let corps = new Blob([texte]).stream();
  if (/\bgzip\b/i.test(req.headers.get('accept-encoding') || '')) { h.set('content-encoding', 'gzip'); corps = corps.pipeThrough(new CompressionStream('gzip')); }
  return new Response(corps, { headers: h });
}

async function image(req, nom) {
  const non = statut => new Response('Introuvable.', { status: statut, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  if (!/^[a-z0-9][a-z0-9-]{0,140}\.jpg$/.test(nom)) return non(404);
  let r;
  try { r = await demande(req.method === 'HEAD' ? 'HEAD' : 'GET', 'vies/images/' + nom, {}); } catch (e) { return non(503); }
  if (r.status !== 200) { try { await r.body?.cancel(); } catch (_) {} return non(r.status === 404 ? 404 : 502); }
  const h = new Headers({
    'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff',
    'cache-control': 'public, max-age=31536000, immutable', 'netlify-cdn-cache-control': 'public, durable, max-age=31536000, immutable',
  });
  const l = r.headers.get('content-length');
  if (l) h.set('content-length', l);
  return new Response(req.method === 'HEAD' ? null : r.body, { headers: h });
}

export default async (req, context) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Méthode non permise.', { status: 405 });
  const p = new URL(req.url).pathname;
  if (p.startsWith('/saints/images/')) return image(req, p.slice('/saints/images/'.length));
  if (p === '/plan-saints.xml') {
    const t = await duCoffre('vies/plan.xml') || await duSite(req, '/vies/plan.xml');
    return t ? rend(req, t, 'application/xml; charset=utf-8') : context.next();
  }
  if (p === '/saints/noms.json') {
    const t = await duCoffre('vies/noms.json') || await duSite(req, '/vies/noms.json');
    return rend(req, t || '[]', 'application/json; charset=utf-8');
  }
  const liste = p === '/saints.html' || p === '/saints', m = new RegExp('^/saints/(' + NOM + ')(?:\\.html)?$').exec(p);
  if (!liste && !m) return context.next();
  const nom = liste ? 'liste' : 'v-' + m[1];
  const [gabarit, contenu] = await Promise.all([
    duSite(req, liste ? '/gabarits/saints.html' : '/gabarits/saint.html'),
    duCoffre('vies/' + nom + '.json').then(t => t || duSite(req, '/vies/' + nom + '.json')),
  ]);
  let c = null;
  try { c = JSON.parse(contenu); } catch (e) {}
  if (!gabarit || !c || !c.main) return context.next();
  return rend(req, assemble(gabarit, c), 'text/html; charset=utf-8');
};

export const config = { path: ['/saints', '/saints.html', '/saints/*', '/plan-saints.xml'], cache: 'manual' };
