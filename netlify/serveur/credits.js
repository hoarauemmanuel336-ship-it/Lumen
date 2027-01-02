/* ============================================================
   LUMEN — le crédit d'une image de Wikimedia Commons, en français
   Commons donne l'auteur et la licence en anglais, parfois avec un reste
   d'étiquette (« Creator:Russian School », « Unknown author Unknown
   author »). Le coffre garde ces mots tels quels ; ils se mettent en
   français au moment où la notice du saint part vers la page
   (netlify/edge-functions/saint.js), si bien que toutes les notices,
   anciennes et à venir, en profitent.
   L'IA qui choisit l'image écrit d'ordinaire elle-même l'auteur en
   français (« credit ») : il passe devant, et les formules d'ici servent
   aux notices plus anciennes et quand elle ne l'a pas donné.
   Un nom propre ne change jamais. Une licence CC garde son nom officiel,
   et son auteur reste cité comme il l'est chez Commons : la licence le
   demande.
   ============================================================ */
const ECOLES = {
  russian: 'russe', italian: 'italienne', flemish: 'flamande', spanish: 'espagnole', french: 'française', german: 'allemande',
  dutch: 'hollandaise', netherlandish: 'des Pays-Bas', english: 'anglaise', british: 'britannique', greek: 'grecque', byzantine: 'byzantine',
  cretan: 'crétoise', venetian: 'vénitienne', florentine: 'florentine', sienese: 'siennoise', roman: 'romaine', bolognese: 'bolonaise',
  neapolitan: 'napolitaine', lombard: 'lombarde', umbrian: 'ombrienne', genoese: 'génoise', portuguese: 'portugaise', polish: 'polonaise',
  austrian: 'autrichienne', bohemian: 'de Bohême', hungarian: 'hongroise', catalan: 'catalane', mexican: 'mexicaine', cusco: 'de Cuzco', cuzco: 'de Cuzco',
  novgorod: 'de Novgorod', moscow: 'de Moscou', pskov: 'de Pskov', quito: 'de Quito',
};
/* « Workshop of Rubens » → « atelier de Rubens », « d’Andrea… » */
const de = n => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(n) ? 'd’' : 'de ') + n;
const LIENS = [
  [/^(?:possibly |probably )?attributed to\s+(.+)$/i, n => 'attribué à ' + n],
  [/^(?:work)?shop of\s+(.+)$/i, n => 'atelier ' + de(n)],
  [/^studio of\s+(.+)$/i, n => 'atelier ' + de(n)],
  [/^circle of\s+(.+)$/i, n => 'entourage ' + de(n)],
  [/^followers? of\s+(.+)$/i, n => 'suiveur ' + de(n)],
  [/^school of\s+(.+)$/i, n => 'école ' + de(n)],
  [/^(?:copy )?after\s+(.+)$/i, n => 'd’après ' + n],
  [/^(.+?)\s+and (?:his )?workshop$/i, n => n + ' et son atelier'],
];

export function auteurEnFrancais(auteur, licence) {
  let a = String(auteur || '').replace(/\bCreator:\s*/gi, '').replace(/\s+/g, ' ').trim();
  /* le même nom écrit deux fois de suite */
  a = a.replace(/^(.{3,}?)[\s,;]+\1$/i, '$1');
  if (/^cc[ -]by/i.test(licence || '')) return a;
  /* l'image de Guadalupe, que Commons attribue à Dieu : la notice dit ce
     que l'Église en pense, le crédit n'a pas à en juger */
  if (/^god\b/i.test(a)) return '';
  if (/^(?:anonym(?:ous|us)?|unknown|unidentified|inconnu|anonyme)\b/i.test(a)) {
    if (/icon[- ]?(?:painter|writer)/i.test(a)) return 'peintre d’icônes anonyme';
    if (/mosa[iï]c/i.test(a)) return 'mosaïste anonyme';
    if (/medieval|middle ages/i.test(a)) return 'artiste médiéval anonyme';
    return 'auteur inconnu';
  }
  const e = a.match(/^(?:anonymous,?\s+)?([a-z]+) school$/i);
  if (e && ECOLES[e[1].toLowerCase()]) return 'école ' + ECOLES[e[1].toLowerCase()];
  for (const [r, f] of LIENS) { const m = a.match(r); if (m) return f(m[1]); }
  return a;
}
export function licenceEnFrancais(l) {
  const t = String(l || '').trim();
  return /^(?:public domain|pd\b|pd-)/i.test(t) ? 'domaine public' : t;
}
/* l'auteur que l'IA a écrit en français, s'il est bien formé ; jamais pour
   une licence CC, dont l'auteur se cite comme chez Commons */
export function creditEcrit(c, licence) {
  const t = typeof c === 'string' ? c.trim() : '';
  return t && t.length <= 120 && !/https?:|[<>\n]/.test(t) && !/^cc[ -]by/i.test(licence || '') ? t : '';
}
/* la notice avec le crédit de son image en français, majuscule en tête */
export function creditEnFrancais(notice) {
  if (!notice || !notice.image) return notice;
  const a = creditEcrit(notice.image.credit, notice.image.licence) || auteurEnFrancais(notice.image.auteur, notice.image.licence);
  return Object.assign({}, notice, { image: Object.assign({}, notice.image, {
    auteur: a.charAt(0).toUpperCase() + a.slice(1), licence: licenceEnFrancais(notice.image.licence),
  }) });
}
