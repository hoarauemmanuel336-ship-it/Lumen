/* ── UNE PAGE DE SAINT, ASSEMBLÉE ──
   La page des saints est en deux morceaux : son gabarit (barre, polices,
   habillage, scripts), fabriqué avec le site, et son contenu (la liste, ou
   la vie d'un saint), rangé dans le coffre. Le gabarit porte cinq marques,
   que ce module remplace. Le serveur (netlify/edge-functions/vies.js) et
   l'essai de la fabrication (fabrication/essai-saints.js) s'en servent tous
   les deux. Les remplacements passent par des fonctions : un « $ » du texte
   reste un « $ ». */
export function assemble(gabarit, contenu) {
  return gabarit
    .replaceAll('@@LV_TITRE@@', () => contenu.titre)
    .replaceAll('@@LV_DESCRIPTION@@', () => contenu.description)
    .replaceAll('/@@LV_CHEMIN@@', () => contenu.chemin)
    .replace('@@LV_CONTENU@@', () => contenu.main);
}
