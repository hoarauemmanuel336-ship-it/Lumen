/* ============================================================
   LUMEN — le saint ou la fête du jour, servi à l'accueil
   · /api/saint/AAAA-MM-JJ : les notices du jour (genre, et pour chaque
     saint ou fête son nom, son texte et le crédit de son image, mis en
     français par netlify/serveur/credits.js) ;
   · /api/saint/AAAA-MM-JJ-1.jpg (ou .png), -2… : l'image de chaque
     notice, une par saint ou fête du jour.
   La tâche du soir écrit chaque notice et choisit son image sur Wikimedia
   Commons (documentation/saints.md) ; le robot du coffre la range dans
   saints/ avec l'auteur et la licence de l'image. Quand la tâche ne l'a
   pas écrite, la fabrique du site l'écrit par l'API et la range de même
   (netlify/functions/saint-fabrique.mjs). Les notices se lisent
   sur un an en arrière, comme les méditations, et jusqu'à sept jours en
   avant, pour les jours où mènent les flèches de l'accueil.
   ============================================================ */
import { demande } from '../serveur/r2.js';
import { creditEnFrancais } from '../serveur/credits.js';
import { jourDe, jourValide, premierJourGarde } from '../serveur/meditation.js';

const DOSSIER = 'saints/';

function json(corps, statut) {
  return new Response(JSON.stringify(corps), {
    status: statut || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}
const introuvable = () => json({ erreur: 'introuvable' }, 404);
/* un jour sans notice (une férie, ou une notice pas encore écrite) répond
   vide, sans erreur, et se redemande vite : la notice peut venir dans
   la journée */
const sansNotice = j => new Response(JSON.stringify({ date: j, notices: [] }), {
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
});

function dansLaPlage(j) {
  if (!jourValide(j)) return false;
  const a = jourDe(), fin = new Date(a + 'T12:00:00Z');
  fin.setUTCDate(fin.getUTCDate() + 7);
  return j >= premierJourGarde(a) && j <= fin.toISOString().slice(0, 10);
}

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Méthode non permise.', { status: 405 });
  const suite = new URL(req.url).pathname.replace(/^\/api\/saint\/?/, '');
  try {
    const img = suite.match(/^(\d{4}-\d{2}-\d{2})-\d{1,2}\.(jpg|png)$/);
    if (img) {
      if (!dansLaPlage(img[1])) return new Response('Introuvable.', { status: 404 });
      const r = await demande('GET', DOSSIER + suite);
      if (!r.ok) return new Response('Introuvable.', { status: 404 });
      return new Response(req.method === 'HEAD' ? null : r.body, {
        headers: { 'content-type': img[2] === 'png' ? 'image/png' : 'image/jpeg', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' },
      });
    }
    if (!dansLaPlage(suite)) return introuvable();
    const r = await demande('GET', DOSSIER + suite + '.json');
    if (r.status === 404) return sansNotice(suite);
    if (!r.ok) throw new Error('coffre ' + r.status);
    const d = await r.json();
    return json({ date: d.date, genre: d.genre, notices: (d.notices || []).map(creditEnFrancais) });
  } catch (e) {
    return json({ erreur: 'coffre', message: 'Le coffre n’a pas répondu.' }, 502);
  }
};

export const config = { path: ['/api/saint/*'] };
