/* ============================================================
   LUMEN — les dimanches et solennités de l'année liturgique
   /api/dimanches/AAAA : l'année liturgique qui s'achève en AAAA, avec
   pour chaque dimanche et chaque solennité son nom et la référence de
   son Évangile, que le robot du coffre complète chaque semaine d'après
   l'AELF (.github/coffre/dimanches.py), et le parcours de la première
   lecture en semaine au Temps ordinaire, livre par livre. Sert aux
   explications « Dimanches » et « Semaine » de l'accueil.
   ============================================================ */
import { demande } from '../serveur/r2.js';

function json(corps, statut, cache) {
  return new Response(JSON.stringify(corps), {
    status: statut || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache || 'public, max-age=21600' },
  });
}

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Méthode non permise.', { status: 405 });
  const an = new URL(req.url).pathname.replace(/^\/api\/dimanches\/?/, '');
  if (!/^20\d\d$/.test(an)) return json({ erreur: 'introuvable' }, 404, 'no-store');
  try {
    const r = await demande('GET', 'dimanches/' + an + '.json');
    if (r.status === 404) return json({ erreur: 'introuvable' }, 404, 'public, max-age=3600');
    if (!r.ok) throw new Error('coffre ' + r.status);
    const d = await r.json();
    return json({ annee: d.annee, cycle: d.cycle, debut: d.debut, fin: d.fin, jours: d.jours || [], parcours: d.parcours || [], complet: !!d.complet });
  } catch (e) {
    return json({ erreur: 'coffre', message: 'Le coffre n’a pas répondu.' }, 502, 'no-store');
  }
};

export const config = { path: ['/api/dimanches/*'] };
