/* ============================================================
   LUMEN — un cours servi avec sa seule leçon d'arrivée
   Pour qu'un cours s'affiche vite (Emmanuel : « que au début ça
   télécharge que la leçon sur laquelle on va tomber »), Étude demande
   d'abord le morceau du cours avec, en plus, la leçon où l'on arrive
   (« 17-les-prophetes.m.html?lecon=m3 »). Le serveur lui rend ce morceau
   allégé : la leçon d'arrivée reste entière, et chacune des autres leçons
   du cours ne garde que son squelette, comme les autres cours du thème
   dans un morceau (fabrication/cours-decoupe.js) : ses titres, les titres
   de ses parties, ses mots-clés et ses affirmations « Je sais… ». Le
   sommaire, les comptes d'acquis et le glossaire restent donc ceux du
   cours entier. Étude télécharge ensuite le morceau entier, et passe à
   lui dès qu'on quitte la leçon d'arrivée (pages/etude.js).
   Étude fait de même, chez le lecteur, avec un cours déjà gardé sur
   l'appareil : la fabrication lui donne ce même texte (LECON_SEULE), pour
   qu'il construise d'abord la seule leçon d'arrivée.
   Le reste du morceau passe tel quel.
   ============================================================ */

/* une balise ouvrante ; ses attributs peuvent contenir « > » (un titre
   avec de l'italique) */
const B = nom => '<' + nom + '\\b(?:[^>"]|"[^"]*")*>';
const rx = (src, f = 'g') => new RegExp(src, f);
const BLOC = nom => rx(B(nom) + '[\\s\\S]*?</' + nom + '>');

/* le squelette d'une leçon : sa balise, les titres de ses parties, ses
   mots-clés (le glossaire du cours) et ses affirmations « Je sais… » */
function squeletteLecon(l) {
  const ouv = l.match(rx('^' + B('lecon'), ''))[0];
  const garde = [];
  for (const p of l.matchAll(rx(B('partie')))) garde.push(p[0] + '</partie>');
  const mc = l.match(rx(B('mots-cles') + '[\\s\\S]*?</mots-cles>', ''));
  if (mc) garde.push(mc[0]);
  const js = [...l.matchAll(rx(B('je-sais')))].map(x => x[0] + '</je-sais>');
  if (js.length) garde.push('<autoevaluation>\n' + js.join('\n') + '\n</autoevaluation>');
  return ouv + '\n' + garde.join('\n') + '\n</lecon>';
}

/* texte : le morceau ; lettre : son cours ; lecon : « m3 ». Rend le
   morceau allégé, ou null si la leçon n'y est pas. */
export function seuleLecon(texte, lettre, lecon) {
  const m = /^([a-z0-9]+?)(\d+)$/.exec(lecon || '');
  if (!m || m[1] !== lettre) return null;
  const n = +m[2];
  const cours = rx('<cours\\b(?:[^>"]|"[^"]*")*?\\blettre="' + lettre + '"(?:[^>"]|"[^"]*")*>[\\s\\S]*?</cours>', '').exec(texte);
  if (!cours) return null;
  let k = 0, trouvee = false;
  const bloc = cours[0].replace(BLOC('lecon'), l => {
    k++;
    if (k === n) { trouvee = true; return l; }
    return squeletteLecon(l);
  });
  if (!trouvee) return null;
  return texte.slice(0, cours.index) + bloc + texte.slice(cours.index + cours[0].length);
}
