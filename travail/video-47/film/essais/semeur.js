const G = require('../gravure.js'); const fs = require('fs');
const L = [-0.7, -0.5, 0.5];
const P = a => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
const rendu = (o, coul = '#fff') => { const g = G.graver(Object.assign({ lum: L }, o)); return `<path d="${P(g.contour)}" fill="#000" stroke="#000" stroke-width="3.5"/><path fill="${coul}" opacity=".42" d="${g.ombres.map(t => P(G.fuseau(t))).join('')}"/><path fill="${coul}" d="${g.tailles.map(t => P(G.fuseau(t))).join('')}"/><path fill="${coul}" d="${G.liseré(g, { lum: L }).map(t => P(G.fuseau(t))).join('')}"/>`; };
/* le semeur, 600 de haut, marche vers la droite */
const F = [];
// jambe arrière (gauche), talon levé
F.push({ c: [[196,392],[232,400],[226,440],[204,486],[176,528],[166,552],[150,548],[140,536],[158,500],[178,450]], rond: 22, pas: 4.4, angle: 60 });
F.push({ c: [[140,536],[152,532],[168,546],[176,566],[184,584],[176,590],[164,580],[150,562],[138,550]], rond: 10, pas: 3.6, angle: 50 });
// jambe avant
F.push({ c: [[262,392],[304,392],[312,440],[318,488],[318,540],[324,566],[304,570],[296,546],[290,496],[278,446]], rond: 22, pas: 4.4, angle: 10 });
F.push({ c: [[302,558],[324,556],[340,566],[366,574],[378,582],[374,590],[304,590],[298,576]], rond: 11, pas: 3.6, angle: 5 });
// bras gauche qui tient le pan de la besace (derrière)
// tunique
F.push({ c: [[214,150],[250,136],[292,142],[316,170],[318,226],[306,268],[318,330],[334,408],[300,420],[262,412],[226,424],[186,414],[194,340],[214,272],[204,210]], rond: 74, pas: 4.7, angle: 8, dep: .38,
  plis: [{p:[[236,276],[222,350],[208,418]],a:-11,l:9,net:1},{p:[[256,276],[248,350],[238,420]],a:12,l:10,net:1},{p:[[276,276],[276,350],[270,416]],a:-12,l:9,net:1},{p:[[292,274],[300,350],[300,418]],a:12,l:10,net:1},{p:[[302,274],[316,350],[322,410]],a:-8,l:7,net:1},{p:[[228,170],[246,220],[240,264]],a:-8,l:9},{p:[[296,160],[276,220],[280,262]],a:9,l:10}] });
// ceinture
F.push({ c: [[209,262,1],[256,270],[309,258,1],[311,272,1],[258,285],[211,277,1]], rond: 8, pas: 3.4, angle: 82 });
// besace
F.push({ c: [[236,268],[268,262],[296,270],[306,300],[300,336],[272,348],[242,338],[230,304]], rond: 34, pas: 4.2, angle: 24, plis:[{p:[[240,276],[268,284],[298,276]],a:-6,l:5,net:1},{p:[[256,292],[262,316],[258,340]],a:5,l:6}] });
// sangle
F.push({ c: [[222,160,1],[232,154,1],[300,276,1],[290,280,1]], rond: 5, pas: 3.2, angle: 60, finesse: 3 });
// tête
F.push({ c: [[238,112],[268,112],[276,146],[236,150]], rond: 18, pas: 3.8, angle: 5 });
F.push({ c: [[238,60],[258,42],[284,44],[298,58],[300,72],[308,86],[301,91],[301,100],[294,114],[272,122],[250,116],[238,98]], rond: 38, pas: 3.4, angle: 10, dep:.5 });
F.push({ c: [[258,96],[274,100],[288,97],[301,99],[301,114],[292,130],[278,138],[264,130],[256,114]], rond: 15, pas: 3.2, angle: 76 });
// turban / linge noué
F.push({ c: [[224,70],[230,46],[252,30],[282,30],[302,44],[304,58],[284,62],[262,68],[244,80],[232,84]], rond: 20, pas: 3.4, angle: -20, dep:.6, plis:[{p:[[230,66],[262,50],[302,50]],a:-6,l:5,net:1},{p:[[232,54],[262,40],[292,38]],a:5,l:5}] });
F.push({ c: [[226,74],[242,80],[240,104],[232,136],[216,166],[204,168],[208,136],[214,104]], rond: 12, pas: 3.4, angle: 62, plis:[{p:[[232,84],[226,120],[212,160]],a:-5,l:4}] });
// bras semeur : épaule, avant-bras tendu en arrière du geste
F.push({ c: [[284,160],[306,156],[330,176],[360,200],[392,212],[396,226],[374,234],[340,226],[308,210],[288,192]], rond: 20, pas: 4.2, angle: 30, plis:[{p:[[308,168],[338,204],[372,226]],a:-6,l:6},{p:[[326,176],[352,204],[388,218]],a:5,l:5}] });
F.push({ c: [[386,212],[416,216],[440,214],[444,224],[420,232],[388,232]], rond: 10, pas: 3.4, angle: 82 });
F.push({ c: [[436,212],[452,208],[472,212],[488,220],[486,225],[470,222],[482,230],[478,234],[462,229],[468,238],[462,240],[446,232],[436,226]], rond: 7, pas: 3, angle: 15 });
const homme = F.map(o => rendu(o)).join('');
/* le champ : mottes et sillons en perspective, gravés */
let champ = ''; const H0 = 640; let r = 987; const al = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
const fus = [];
for (let i = 0; i < 46; i++) { const k = Math.pow(i / 45, 1.9), y = H0 + 8 + k * 430, amp = 1 + k * 13; let cur = [];
  for (let x = -20; x <= 1940; x += 9) { const u = (x - 1250) / (0.16 + k), s = Math.sin(u * 0.028 + Math.sin(i * 1.7) * .25), w = Math.max(0, .55 + .75 * s) * (0.7 + k * 5.2) * (0.62 + .5 * al()) * Math.max(.08, 1 - Math.pow(Math.abs(x - 760) / 1150, 1.6)); if (w > .35) cur.push([x, y - s * amp + (al() - .5) * amp * .35, w]); else { if (cur.length > 2) fus.push(cur); cur = []; } } if (cur.length > 2) fus.push(cur); }
champ = `<path fill="#fff" opacity=".8" d="${fus.map(t => P(G.fuseau(t))).join('')}"/>`;
/* le grain */
let grain = ''; for (let i = 0; i < 150; i++) { const a = al(), b = al(), x = 990 + a * 520 * (.55 + b * .5), y0 = 415 - Math.sin(a * 2.2) * 70 + a * a * 260 + (b - .5) * (40 + a * 190); const R = 2.2 + al() * 2.6; if (y0 < 930) grain += `<ellipse cx="${x.toFixed(1)}" cy="${y0.toFixed(1)}" rx="${(R * 1.5).toFixed(1)}" ry="${R.toFixed(1)}" transform="rotate(${(al() * 180).toFixed(0)} ${x.toFixed(1)} ${y0.toFixed(1)})"/>`; }
/* le soleil bas */
let sol = ''; for (let i = 0; i < 26; i++) { const R = 60 + i * i * 1.15 + i * 9; sol += `<circle cx="330" cy="${H0 + 4}" r="${R.toFixed(0)}" fill="none" stroke="#d3ae6a" stroke-width="${(5.2 * Math.pow(1 - i / 26, 1.7)).toFixed(2)}" stroke-dasharray="${(40 + i * 9)} ${(3 + i * 2.4).toFixed(0)}" stroke-dashoffset="${i * 37}"/>`; }
const s = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="background:#000"><defs><clipPath id="c"><rect width="1920" height="${H0}"/></clipPath></defs><g clip-path="url(#c)">${sol}<circle cx="330" cy="${H0+4}" r="50" fill="#d3ae6a"/></g>${champ}<g fill="#d3ae6a">${grain}</g><g transform="translate(560 190) scale(1.06)">${homme}</g></svg>`;
fs.writeFileSync('/tmp/semeur.svg', s); console.log(s.length);
