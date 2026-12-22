/* ============================================================
   LUMEN : le site servi comme en ligne, pour les essais
   · les fichiers fabriqués (site/), avec les adresses courtes de Netlify
     (/etude vaut /etude.html) et les en-têtes du site (site/_headers) ;
   · les vrais passages du serveur (netlify/edge-functions/), lancés tels
     quels : pages des saints, cours, données d'Étude, méditation… ;
   · un faux coffre R2, qui ne porte que les fichiers d'essais/coffre/.
   Ce que ces passages demandent au-dehors (l'AELF, Google, Anthropic) n'est
   pas servi : les essais ne dépendent d'aucun service extérieur.
   ============================================================ */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(RACINE, 'site'), COFFRE = path.join(RACINE, 'essais', 'coffre');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const EN_LIGNE = ['vies', 'fichiers', 'meditation', 'saint', 'intentions', 'dimanches'];

/* le fichier _headers de Netlify : une adresse par ligne, ses en-têtes en
   retrait ; « * » vaut tout ce qui suit */
function entetesDuSite() {
  const f = path.join(SITE, '_headers'), regles = [];
  if (!fs.existsSync(f)) return regles;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim() || l.trim().startsWith('#')) continue;
    if (!/^\s/.test(l)) { regles.push({ chemin: l.trim(), h: [] }); continue; }
    const i = l.indexOf(':');
    regles[regles.length - 1].h.push([l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()]);
  }
  return regles;
}
const vaut = (motif, p) => motif.endsWith('*') ? p.startsWith(motif.slice(0, -1)) : p === motif;

/* le faux coffre : une clé est un fichier d'essais/coffre/, compressé (.gz)
   comme le robot range les siens, ou tel quel */
const panne = { oui: false };
function coffre() {
  return http.createServer((q, r) => {
    if (panne.oui) { r.writeHead(500); return r.end(); }
    const cle = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/[^/]+\//, '');
    const f = path.join(COFFRE, cle);
    if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405); return r.end(); }
    if (f.startsWith(COFFRE) && fs.existsSync(f + '.gz')) {
      const b = fs.readFileSync(f + '.gz');
      r.writeHead(200, { 'content-type': 'application/gzip', 'content-length': b.length, etag: '"' + b.length + '"' });
      return r.end(q.method === 'HEAD' ? undefined : b);
    }
    if (f.startsWith(COFFRE) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const b = fs.readFileSync(f);
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'content-length': b.length });
      return r.end(q.method === 'HEAD' ? undefined : b);
    }
    r.writeHead(404); r.end();
  });
}
const ecoute = (s, port) => new Promise(ok => s.listen(port, '127.0.0.1', () => ok(s.address().port)));

export async function sert(port = 0) {
  const c = coffre();
  const pc = await ecoute(c, 0);
  Object.assign(process.env, { R2_ACCESS_KEY_ID: 'essai', R2_SECRET_ACCESS_KEY: 'essai', R2_ENDPOINT: 'http://127.0.0.1:' + pc });
  const passages = [];
  for (const n of EN_LIGNE) {
    const m = await import(pathToFileURL(path.join(RACINE, 'netlify', 'edge-functions', n + '.js')));
    for (const p of [].concat(m.config.path)) passages.push({ motif: p, fn: m.default });
  }
  const regles = entetesDuSite();
  /* ce que les essais changent en cours de route : une page remplacée (une
     mise en ligne simulée), un retard du réseau, un coffre en panne */
  const reglages = { remplace: {}, retard: 0, get coffreEnPanne() { return panne.oui; }, set coffreEnPanne(v) { panne.oui = v; } };

  function fichier(p) {
    if (reglages.remplace[p] !== undefined) return { b: Buffer.from(reglages.remplace[p]), ext: path.extname(p) || '.html' };
    for (const x of [p === '/' ? '/index.html' : p, p + '.html']) {
      const f = path.join(SITE, x);
      if (f.startsWith(SITE) && fs.existsSync(f) && fs.statSync(f).isFile()) return { b: fs.readFileSync(f), ext: path.extname(f) };
    }
    return null;
  }
  function statique(p) {
    const f = fichier(p);
    const h = new Headers(f ? { 'content-type': TYPES[f.ext] || 'application/octet-stream' } : { 'content-type': TYPES['.html'] });
    for (const x of regles) if (vaut(x.chemin, p)) for (const [k, v] of x.h) h.set(k, v);
    return new Response(f ? f.b : fs.readFileSync(path.join(SITE, '404.html')), { status: f ? 200 : 404, headers: h });
  }
  const s = http.createServer(async (q, r) => {
    try {
      const url = new URL(q.url, 'http://' + q.headers.host), p = decodeURIComponent(url.pathname);
      if (reglages.retard && q.headers['sec-fetch-dest'] === 'document') await new Promise(ok => setTimeout(ok, reglages.retard));
      const passage = passages.find(x => vaut(x.motif, p));
      let rep;
      if (passage) {
        const corps = [];
        for await (const m of q) corps.push(m);
        const req = new Request(url, { method: q.method, headers: q.headers, body: corps.length && q.method !== 'GET' && q.method !== 'HEAD' ? Buffer.concat(corps) : undefined });
        rep = await passage.fn(req, { next: () => statique(p) });
      } else if (p.startsWith('/api/')) rep = new Response('{}', { status: 503, headers: { 'content-type': 'application/json' } });
      else rep = statique(p);
      const h = Object.fromEntries(rep.headers);
      const b = Buffer.from(await rep.arrayBuffer());
      delete h['content-length'];
      r.writeHead(rep.status, h);
      r.end(q.method === 'HEAD' ? undefined : b);
    } catch (e) { r.writeHead(500); r.end(String(e && e.stack || e)); }
  });
  const ps = await ecoute(s, port);
  return { adresse: 'http://localhost:' + ps, reglages, ferme: () => { s.close(); c.close(); s.closeAllConnections(); c.closeAllConnections(); } };
}

/* à la main : node essais/serveur.mjs, puis l'adresse affichée */
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await sert(8888)).adresse);
