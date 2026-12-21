/* ============================================================
   LUMEN — les intentions de prière du pape, servies à l'accueil
   /api/intentions/AAAA : la liste de l'année, que le robot du coffre
   tire chaque semaine du site du Réseau mondial de prière du pape
   (.github/coffre/intentions.py) : pour chaque mois, l'intitulé et la
   phrase entière. Une année absente du coffre répond « introuvable ».
   ============================================================ */
import { demande } from '../serveur/r2.js';

function json(corps, statut, cache) {
  return new Response(JSON.stringify(corps), {
    status: statut || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache || 'public, max-age=86400' },
  });
}

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Méthode non permise.', { status: 405 });
  const an = new URL(req.url).pathname.replace(/^\/api\/intentions\/?/, '');
  if (!/^20\d\d$/.test(an)) return json({ erreur: 'introuvable' }, 404, 'no-store');
  try {
    const r = await demande('GET', 'intentions/' + an + '.json');
    /* une année dont la liste n'est pas (encore) là répond vide, sans erreur :
       l'accueil demande l'année d'avant et celle d'après à chaque visite */
    if (r.status === 404) return json({ annee: Number(an), mois: {} }, 200, 'public, max-age=3600');
    if (!r.ok) throw new Error('coffre ' + r.status);
    const d = await r.json();
    return json({ annee: d.annee, mois: d.mois || {} });
  } catch (e) {
    return json({ erreur: 'coffre', message: 'Le coffre n’a pas répondu.' }, 502, 'no-store');
  }
};

export const config = { path: ['/api/intentions/*'] };
