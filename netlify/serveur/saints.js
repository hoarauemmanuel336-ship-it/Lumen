/* ============================================================
   LUMEN — le saint ou la fête du jour, ce que partagent l'horloge et la
   fabrique de la notice
   La notice d'un jour vit dans le coffre, sous saints/ : AAAA-MM-JJ.json
   (les notices du jour) et AAAA-MM-JJ-1.jpg… (l'image de chacune), servis
   à l'accueil par netlify/edge-functions/saint.js. La tâche du soir sur
   l'abonnement d'Emmanuel les écrit (documentation/saints.md) ; quand la
   notice manque, la fabrique du site l'écrit par l'API
   (netlify/functions/saint-fabrique.mjs). Ses essais du jour se notent
   dans saints/essais/AAAA-MM-JJ.json.
   ============================================================ */
import { demande, ecrit } from './r2.js';

export const DOSSIER_SAINTS = 'saints/';

/* Les célébrations qui ont une notice, la principale en premier, d'après
   le calendrier du site (/liturgie/AAAA.json) : la célébration du jour
   quand elle est une solennité, une fête ou une mémoire, puis chacune de
   ses autres célébrations ; un dimanche ou une férie n'a de notice que
   pour ses autres célébrations. */
export async function celebrations(jour, base) {
  const r = await fetch(base.replace(/\/+$/, '') + '/liturgie/' + jour.slice(0, 4) + '.json').catch(() => null);
  if (!r || !r.ok) throw new Error('calendrier ' + (r ? r.status : 'injoignable'));
  const j = (await r.json())[jour];
  if (!j) return [];
  const out = [];
  if (/^[SFM]$/.test(j.r || '')) out.push(String(j.n));
  for (const x of Array.isArray(j.x) ? j.x : []) if (x && x[0]) out.push(String(x[0]));
  return out;
}

export async function noticeExiste(jour) {
  const r = await demande('HEAD', DOSSIER_SAINTS + jour + '.json');
  if (r.status === 404) return false;
  if (!r.ok) throw new Error('coffre ' + r.status);
  return true;
}

export async function essaisSaint(jour) {
  const r = await demande('GET', DOSSIER_SAINTS + 'essais/' + jour + '.json');
  if (r.status === 404) return { n: 0 };
  if (!r.ok) throw new Error('coffre ' + r.status);
  return r.json();
}
export async function noteEssaiSaint(jour, e) {
  await ecrit(DOSSIER_SAINTS + 'essais/' + jour + '.json', JSON.stringify(e));
}
