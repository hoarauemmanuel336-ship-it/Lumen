/* ── LE CONTRÔLE D'UN ESSAI ──
   node fabrication/essais/controle.js [--corrige] [fichiers…]
   Relit des essais, un brouillon comme un fichier de contenu/essais/ (tous,
   si aucun n'est nommé), et signale ce qu'une machine peut voir : versets
   qui ne sont pas ceux de la Chérubin, forme, longueur, typographie,
   renvois, ouverture déjà prise. Avec --corrige, il remet l'apostrophe
   courbe et les espaces insécables. Il ne juge ni le fond ni le ton
   (documentation/essais.md). Il vit dans le dossier du lecteur, qui ne
   reconstruit pas le site, et la fabrication ne l'appelle pas : elle a son
   propre contrôle de la forme et des versets (fabrication/essais.js). */
const fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..', '..'), DOS = path.join(RACINE, 'contenu/essais');
const N = '\u00a0', FIN = 'Réponse à la question de départ';
const corrige = process.argv.includes('--corrige');
const tous = fs.readdirSync(DOS).filter(f => /\.md$/.test(f)).sort().map(f => path.join(DOS, f));
const nommes = process.argv.slice(2).filter(a => a !== '--corrige').map(f => path.resolve(f));

const B = {};
for (const l of JSON.parse(fs.readFileSync(path.join(RACINE, 'contenu/bible.json'), 'utf8')).data)
  for (const c of l.chapitres) for (const v of c.versets) B[`${l.nom} ${c.n}:${v.v}`] = v.t;
const net = s => s.replace(/[“”«»*]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').replace(/^[\s.,;:]+|[\s.,;:]+$/g, '');
const typo = t => t.replace(/'/g, '’').replace(/«[ \u00a0]*/g, '«' + N).replace(/[ \u00a0]*»/g, N + '»').replace(/ ([:;?!])/g, N + '$1');
const mots = t => t.replace(/[*#«»:;!?]/g, ' ').split(/\s+/).filter(Boolean).length;
const CITE = /\*«([^*]+)»\*[.,]?\s*\*\*([^*]+)\*\*/g;
const lis = f => fs.readFileSync(f, 'utf8').split(/^(?=# )/m).filter(e => /^# /.test(e)).map(t => ({
  t, titre: t.slice(2, t.indexOf('\n')), question: (/^\*\*(.+)\*\*$/m.exec(t) || [])[1] || '',
  ouverture: t.split(/^## /m)[0].replace(/^# .+\n+(\*\*.+\*\*\n+)?/, '') }));
const refs = t => [...t.matchAll(CITE)].map(m => m[2].trim());

/* les versets d'ouverture de tous les essais du site : deux essais ne
   s'ouvrent pas sur la même scène */
const OUV = {};
for (const f of tous) for (const e of lis(f)) for (const r of refs(e.ouverture)) (OUV[r] = OUV[r] || []).push(e.question);

let defauts = 0;
for (const f of nommes.length ? nommes : tous) {
  if (corrige) fs.writeFileSync(f, typo(fs.readFileSync(f, 'utf8')));
  for (const e of lis(f)) {
    const D = [], R = [], P = e.t.split(/^## /m).slice(1), n = mots(e.t), o = mots(e.ouverture);
    if (!/\?$/.test(e.question)) D.push('la question en gras manque sous le titre');
    if (!P.length || !P[P.length - 1].startsWith(FIN)) D.push(`il finit sans « ${FIN} »`);
    if (P.length < 5 || P.length > 7) D.push(`${P.length - 1} parties, au lieu de quatre à six`);
    if (n < 1600 || n > 2900) D.push(`${n} mots`);
    if (o < 80 || o > 320) D.push(`ouverture de ${o} mots`);
    if (/[—–]/.test(e.t)) D.push('tiret long');
    if (/^\s*([-•]|\d+\.) /m.test(e.t)) D.push('liste');
    if (typo(e.t) !== e.t) D.push('typographie (--corrige la remet)');
    for (const [x] of e.t.matchAll(/comme (on|nous) l[’']?a(vons)? vu|ci-dessus|vu plus haut|évoqué plus haut|verset précédent|\b(cet|un autre) essai\b|\bdans (ce cours|cette leçon)\b/gi)) D.push(`renvoi : « ${x} »`);
    const cites = [...e.t.matchAll(CITE)];
    for (const [, cite, ref] of cites) {
      const m = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/.exec(ref.trim());
      let dit = '';
      if (m) for (let v = +m[3]; v <= +(m[4] || m[3]); v++) dit += ' ' + (B[`${m[1] === 'Psaume' ? 'Psaumes' : m[1]} ${m[2]}:${v}`] || '¤');
      if (!m || /¤/.test(dit)) D.push('verset introuvable : ' + ref);
      else if (!net(dit).includes(net(cite))) D.push(`${ref}, la Chérubin dit :${dit}`);
    }
    if (cites.length < 5) D.push(`${cites.length} versets seulement`);
    const gras = (e.t.match(/\*\*[^*]+\*\*/g) || []).length - 1 - cites.length;
    if (gras > 0) D.push(`${gras} gras hors de la question et des références`);
    for (const r of refs(e.ouverture)) for (const q of OUV[r] || []) if (q !== e.question) R.push(`${r} ouvre aussi « ${q} »`);
    if (D.length || R.length || nommes.length)
      console.log(`${D.length ? '✗' : '✓'} ${e.question || e.titre} (${n} mots, ${cites.length} versets)`
        + D.map(x => '\n    ' + x).join('') + R.map(x => '\n    à regarder : ' + x).join(''));
    defauts += D.length;
  }
}
console.log(defauts ? `${defauts} défaut(s)` : 'Aucun défaut');
process.exit(defauts ? 1 : 0);
