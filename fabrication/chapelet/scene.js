/* La scène du chapelet, tirée de la géométrie même du site (geoChapelet,
   pages/accueil.js) : chaque perle, chaque œillet et chaque maillon à sa
   place, pour rendu.c. Écrit la scène sur la sortie. */
const fs = require('fs'), path = require('path');
const src = require('../morceaux.js').lit(path.join(__dirname, '../../pages/accueil.js'));
const i = src.indexOf('var CH_GEO'), j = src.indexOf('/* fin de la géométrie */');
const G = new Function(src.slice(i, j) + ';return geoChapelet()')(), P = G.P, L = [], n = v => v.toFixed(3);
const alea = k => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
let k = 0;
const ligne = (t, ...a) => { while (a.length < 6) a.push(0); L.push(t + ' ' + a.map(n).join(' ')); };
/* entre deux pièces : un œillet au bout de chacune et un maillon passé dans
   les deux, tourné d'un quart de tour, comme dans une vraie chaîne */
function chaine(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, ang = Math.atan2(dy, dx), R = 1.12, F = .3;
  const da = a.r + .95, db = b.r + .95, r = (alea(++k) - .5) * .9;
  const A = [a.x + ux * da, a.y + uy * da], B = [b.x - ux * db, b.y - uy * db], s = l - da - db;
  ligne('O', A[0], A[1], ang, r, R, F); ligne('O', B[0], B[1], ang, r + .3 * (alea(k + 50) - .5), R, F);
  /* le maillon va du fond d'un œillet au fond de l'autre */
  const demi = Math.max(0, (s - 2 * (R - 2 * F)) / 2 + 2 * F - .72 + F * .4);
  ligne('L', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, ang, r + 1.15, demi, F * .95);
}
const B = G.boucle, sq = (a, b) => chaine(P[a], P[b]);
B.concat(['p1', 'a1', 'a2', 'a3', 'p0']).forEach((b, q) => ligne('P', P[b].x, P[b].y, P[b].r, (P[b].ang == null ? 90 : P[b].ang) * Math.PI / 180, /^[gp]/.test(b) ? 1 : 0, q + 11));
for (let q = 1; q < B.length; q++) sq(B[q - 1], B[q]);
G.anses.forEach(a => ligne('O', a.x, a.y, a.ang, 0, 1.7, .42));
chaine(Object.assign({}, G.anses[0], { r: .75 }), P[B[0]]);
chaine(P[B[B.length - 1]], Object.assign({}, G.anses[1], { r: .75 }));
chaine(Object.assign({}, G.anses[2], { r: .75 }), P.p1);
['p1', 'a1', 'a2', 'a3', 'p0'].reduce((a, b) => (sq(a, b), b));
chaine(P.p0, Object.assign({}, G.anses[3], { r: .75 }));
ligne('M', P.med.x, P.med.y);
ligne('C', P.croix.x, P.croix.y, P.croix.bras, P.croix.montant, P.croix.pied);
fs.writeFileSync(process.argv[2], L.join('\n') + '\n');
console.error(L.length + ' pièces ; boucle ' + G.long.toFixed(0) + ', entre deux perles ' + G.vide.toFixed(2) + ' ; bas de la croix ' + (P.croix.y + P.croix.pied + 6.2).toFixed(1));
