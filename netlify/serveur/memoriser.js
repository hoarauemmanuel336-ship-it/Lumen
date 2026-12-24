/* ============================================================
   LUMEN — Mémoriser, pour le mentor
   Lit et complète les versets d'Emmanuel dans la base, à la demande du
   connecteur de Claude (netlify/edge-functions/mcp.js).

   Le mentor entre avec un compte Firebase à lui (MENTOR_COURRIEL et
   MENTOR_MOT_DE_PASSE, dans les variables de Netlify). Les règles de la
   base (documentation/regles-firestore.txt) ne lui ouvrent que les
   catégories, les coches et les sections d'Emmanuel, sans suppression, et
   ses couleurs en lecture : la couleur n'appartient qu'à lui.

   Les recueils (des choix de versets, chacun avec son nom) sont ceux de la
   page (pages/memoriser.html, « LES RECUEILS ») : si l'une change, l'autre
   change avec elle. Le mentor coche dans le sien, à part de ceux
   d'Emmanuel ; il le reconnaît à sa marque (`m`), même renommé.
   ============================================================ */
const PROJET = 'lumen-veritatis';
/* clé publique par nature (la même que dans les pages) */
const CLE_FIREBASE = 'AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA';
const DOCS = `projects/${PROJET}/databases/(default)/documents`;

/* sans les espaces qu'un copier-coller laisse autour d'une valeur */
export function env(nom) {
  return String((typeof Netlify !== 'undefined' && Netlify.env && Netlify.env.get(nom))
    || (typeof process !== 'undefined' && process.env && process.env[nom]) || '').trim();
}

/* Un refus porte une phrase que l'IA peut redire telle quelle. */
export class Refus extends Error {}

async function appel(url, corps, jeton) {
  const entetes = {};
  if (jeton) entetes.authorization = 'Bearer ' + jeton;
  if (corps) entetes['content-type'] = 'application/json';
  const r = await fetch(url, { method: corps ? 'POST' : 'GET', headers: entetes, body: corps ? JSON.stringify(corps) : undefined, signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => null);
  if (r.status === 404) return null;
  if (r.status === 403) throw new Refus('La base refuse l’accès au compte du mentor : les règles de Firestore ne sont pas à jour (documentation/regles-firestore.txt).');
  if (!r.ok) {
    const e = new Refus('La base n’a pas répondu comme prévu (' + r.status + ' ' + ((j && j.error && [j.error.status, j.error.message].filter(Boolean).join(" ")) || '') + ').');
    e.conflit = r.status === 409 || (j && j.error && j.error.status === 'FAILED_PRECONDITION');
    throw e;
  }
  return j;
}

let session = null;
async function entrer() {
  if (session && session.fin > Date.now()) return session.jeton;
  const email = env('MENTOR_COURRIEL'), password = env('MENTOR_MOT_DE_PASSE');
  if (!email || !password) throw new Refus('Les réglages MENTOR_COURRIEL et MENTOR_MOT_DE_PASSE manquent dans Netlify.');
  let j;
  try {
    j = await appel('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CLE_FIREBASE, { email, password, returnSecureToken: true });
  } catch (e) {
    /* Google ne dit pas lequel, de l'adresse ou du mot de passe, est faux ;
       l'adresse se montre, le mot de passe jamais */
    const m = String(e.message), quoi = /INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m) ? `Firebase ne reconnaît pas l’adresse ${email}, ou le mot de passe ne lui correspond pas`
      : /INVALID_EMAIL/.test(m) ? `« ${email} » n’est pas une adresse valable` : /USER_DISABLED/.test(m) ? 'son compte est désactivé dans Firebase'
      : /TOO_MANY/.test(m) ? 'trop d’essais, attendre quelques minutes' : /OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED/.test(m) ? 'la connexion par adresse et mot de passe est fermée dans Firebase' : m;
    throw new Refus('Le compte du mentor n’a pas pu entrer : ' + quoi + '. Les réglages sont dans Netlify, lus à la mise en ligne.');
  }
  session = { jeton: j.idToken, fin: Date.now() + 50 * 60000 };
  return session.jeton;
}

/* ── Les valeurs de Firestore ── */
function lit(v) {
  const t = Object.keys(v)[0], x = v[t];
  if (t === 'mapValue') return Object.fromEntries(Object.entries(x.fields || {}).map(([k, y]) => [k, lit(y)]));
  if (t === 'arrayValue') return (x.values || []).map(lit);
  return t === 'integerValue' ? Number(x) : t === 'nullValue' ? null : x;
}
function ecrit(x) {
  if (Array.isArray(x)) return { arrayValue: { values: x.map(ecrit) } };
  if (typeof x === 'string') return { stringValue: x };
  if (typeof x === 'number') return { integerValue: String(x) };
  if (typeof x === 'boolean') return { booleanValue: x };
  return { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, y]) => [k, ecrit(y)])) } };
}

/* ── Les références et la Chérubin ── */
const plat = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
const norme = r => String(r || '').replace(/\s+/g, ' ').replace(/[–—]/g, '-').trim().replace(/\s*([:,-])\s*/g, '$1').replace(/^Actes des Ap[oô]tres/i, 'Actes');
const memeRef = (a, b) => plat(norme(a)) === plat(norme(b));

async function verset(ref, duSite) {
  const m = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/.exec(norme(ref));
  const { livres } = await duSite('/bible-data/index.json');
  const nom = m && plat(m[1]);
  const l = m && (livres.find(x => plat(norme(x.nom)) === nom) || (nom === 'psaume' && livres.find(x => x.slug === 'psaumes')));
  if (!l) throw new Refus(`Référence « ${ref} » non reconnue : écrire par exemple « Jean 3:16 » ou « Jean 3:16-17 ».`);
  const a = Number(m[3]), z = Number(m[4] || m[3]);
  if (z < a || z > a + 11) throw new Refus(`« ${ref} » : douze versets au plus, dans l’ordre.`);
  const ch = (await duSite(`/bible-data/${l.slug}.json`)).chapitres.find(c => String(c.n) === m[2]);
  const t = [];
  for (let n = a; n <= z; n++) {
    const v = ch && ch.versets.find(x => String(x.v) === String(n));
    if (!v || !v.t) throw new Refus(`« ${ref} » n’existe pas dans la Chérubin.`);
    t.push(v.t.replace(/\s*\n\s*/g, ' ').trim());
  }
  return { ref: `${norme(l.nom)} ${m[2]}:${a}${z > a ? '-' + z : ''}`, texte: t.join(' ') };
}

/* Un verset se dit seul, à voix haute : son texte peut n'être qu'une partie
   du passage (documentation/cours.md, « Où commence et où finit un verset à
   apprendre »). L'IA propose cet extrait ; ses mots doivent être ceux de la
   Chérubin, d'un seul tenant. La ponctuation, la majuscule et une élision
   défaite au début (« qu'il » devenu « Il ») lui sont laissées ; dans ce
   dernier cas, `libre` éteint le signe ≠ de la page. */
const suite = (t, motif) => ' ' + String(t).normalize('NFC').toLowerCase().replace(/[\u2019\u02bc\u2018]/g, "'").replace(motif, ' ').trim() + ' ';
const MOTS = /[^\p{L}\p{N}]+/gu, MOTS_PAGE = /[^\p{L}\p{N}']+/gu;   /* la page garde l'apostrophe dans le mot (normTexte) */
function extrait(ref, passage, voulu) {
  const t = String(voulu || '').replace(/\s+/g, ' ').trim();
  if (!t) return { texte: passage, libre: false };
  if (!suite(t, MOTS).trim() || !suite(passage, MOTS).includes(suite(t, MOTS))) throw new Refus(`${ref} : l’extrait proposé n’est pas, mot pour mot et d’un seul tenant, dans la Chérubin, qui dit : « ${passage} »`);
  return { texte: typo(t), libre: !suite(passage, MOTS_PAGE).includes(suite(t, MOTS_PAGE)) };
}
/* apostrophe courbe et espaces insécables, comme dans la Chérubin */
const typo = t => t.replace(/'/g, '’').replace(/« ?/g, '«\u00a0').replace(/ ?»/g, '\u00a0»').replace(/ ?([:;!?])/g, '\u00a0$1');
/* « Luc 1:3-4 » contient « Luc 1:4 » */
const bornes = r => { const m = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/.exec(norme(r)); return m && [plat(m[1]) + ' ' + m[2], Number(m[3]), Number(m[4] || m[3])]; };
const contient = (grand, petit) => { const g = bornes(grand), p = bornes(petit); return !!g && !!p && g[0] === p[0] && g[1] <= p[1] && g[2] >= p[2]; };

/* une coche se garde thème par thème */
const cle = (c, v) => c.id + '|' + v.id;

/* ── L'état de Mémoriser, et ce qu'on y fait ── */
export class Memoriser {
  static async ouvre(uid, duSite) {
    const m = new Memoriser();
    m.duSite = duSite; m.racine = `${DOCS}/users/${uid}`; m.base = 'https://firestore.googleapis.com/v1';
    m.jeton = await entrer();
    m.maj = {}; m.bruts = {}; m.changes = new Set(); m.serie = Date.now();
    const doc = async chemin => {
      const d = await appel(`${m.base}/${m.racine}/${chemin}`, null, m.jeton);
      m.maj[chemin] = d ? d.updateTime : null;
      return d ? Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, lit(v)])) : {};
    };
    const [biblio, prefs, sections, progres] = await Promise.all([duSite('/gabarits/memoriser-base.json'), doc('meta/prefs'), doc('meta/sections'), doc('meta/progress')]);
    m.deBase = biblio.categories.map(c => ({ id: c.id, nom: c.nom, section: c.bloc, base: true, versets: c.versets }));
    if (m.maj['meta/prefs'] && !(prefs.v >= 2)) throw new Refus('Les coches datent d’avant la version actuelle de Mémoriser : ouvrir la page Mémoriser une fois, puis redemander.');
    m.couleurs = progres.items || {};
    m.sections = sections.list || []; m.range = sections.of || {};
    m.miennes = [];
    for (let page = ''; ;) {
      const r = await appel(`${m.base}/${m.racine}/categories?pageSize=300${page ? '&pageToken=' + encodeURIComponent(page) : ''}`, null, m.jeton) || {};
      for (const d of r.documents || []) {
        const c = Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, lit(v)]));
        if (c.kind === 'p' || c.kind === 'c') continue;
        const id = d.name.split('/').pop();
        m.maj['categories/' + id] = d.updateTime; m.bruts[id] = (d.fields.verses && d.fields.verses.arrayValue && d.fields.verses.arrayValue.values) || [];
        m.miennes.push({ id, nom: (c.name && c.name.fr) || '', base: false, versets: (c.verses || []).map(v => ({ id: v.id, ref: (v.fr && v.fr.ref) || '', texte: (v.fr && v.fr.text) || '' })) });
      }
      page = r.nextPageToken; if (!page) break;
    }
    if (prefs.recueils && Object.keys(prefs.recueils).length) m.recueils = Object.entries(prefs.recueils).map(([id, x]) => ({ ...x, id, v: new Set(x.v || []) }));
    else {
      /* un compte d'avant les recueils : ses coches deviennent son premier
         recueil, comme dans la page (cochesAvant) */
      const offV = new Set(prefs.offV || []), offC = new Set(prefs.offC || []), v = new Set();
      for (const c of m.toutes()) if (!m.maj['meta/prefs'] || (!offC.has(c.id) && (prefs.connues || []).includes(c.id))) for (const x of c.versets) if (!offV.has(cle(c, x)) && !offV.has(x.id)) v.add(cle(c, x));
      m.recueils = [{ id: 'r1', nom: 'Mon recueil', o: 1, v }];
    }
    m.recueils.sort((a, b) => (a.o || 0) - (b.o || 0));
    m.choisis = (prefs.recOn || []).filter(id => m.recueils.some(r => r.id === id));
    if (!m.choisis.length) m.choisis = [m.recueils[0].id];
    return m;
  }

  toutes() { return [...this.deBase, ...this.miennes]; }
  /* les recueils où ce verset est coché */
  ou(c, v) { return this.recueils.filter(r => r.v.has(cle(c, v))); }
  coche(c, v) { return this.ou(c, v).some(r => this.choisis.includes(r.id)); }
  /* le recueil nommé ; sans nom, celui du mentor. Il naît au premier verset
     qu'on y coche. */
  recueil(nom, creer) {
    const r = nom ? this.recueils.find(x => plat(x.nom) === plat(nom)) : this.recueils.find(x => x.m) || this.recueils.find(x => plat(x.nom) === 'mentor');
    if (r || !creer) return r;
    const n = { id: 'r' + (++this.serie), nom: String(nom || 'Mentor').trim(), o: this.serie, v: new Set(), ...(nom && plat(nom) !== 'mentor' ? {} : { m: true }) };
    this.recueils.push(n);
    return n;
  }
  couleur(id) {
    const p = this.couleurs[id]; if (!p) return 'jamais vu';
    const k = 'rav'.includes(p.k || '-') ? p.k : (p.box || 0) < 2 ? 'r' : p.box < 4 ? 'a' : 'v';
    return { r: 'rouge', a: 'jaune', v: 'vert' }[k];
  }
  lieu(c) { return `« ${c.nom} » (${c.base ? 'versets de base' : 'Mes versets'})`; }
  /* la même référence d'abord ; à défaut, un verset qui la contient, car un
     verset coupé pour l'oreille porte parfois une référence plus longue */
  trouve(ref, categorie) {
    const l = (meme) => { const r = []; for (const c of this.toutes()) if (!categorie || plat(c.nom) === plat(categorie)) for (const v of c.versets) if (meme(v.ref, ref)) r.push([c, v]); return r; };
    const pareils = l(memeRef);
    return pareils.length ? pareils : l(contient);
  }

  async cocher({ reference, categorie, recueil }) {
    const { ref } = await verset(reference, this.duSite), la = this.trouve(ref, categorie);
    if (!la.length) throw new Refus(`${ref} n’est pas dans Mémoriser${categorie ? ` sous « ${categorie} »` : ''} : l’ajouter avec ajouter_versets.`);
    const r = this.recueil(recueil, true), deja = la.find(([c, v]) => r.v.has(cle(c, v))), dit = v => (memeRef(v.ref, ref) ? ref : `${ref}, dans ${v.ref}`) + (v.texte ? ` (« ${v.texte} »)` : '');
    if (deja) return `${dit(deja[1])} : déjà coché dans le recueil « ${r.nom} », sous ${this.lieu(deja[0])}`;
    r.v.add(cle(...la[0])); this.changes.add('meta/prefs');
    return `${dit(la[0][1])} : coché dans le recueil « ${r.nom} », sous ${this.lieu(la[0][0])}`;
  }
  async decocher({ reference, categorie, recueil }) {
    const { ref } = await verset(reference, this.duSite), r = this.recueil(recueil);
    if (!r) throw new Refus(`Aucun recueil « ${recueil || 'Mentor'} » dans Mémoriser.`);
    const la = this.trouve(ref, categorie).filter(([c, v]) => r.v.delete(cle(c, v)));
    if (la.length) this.changes.add('meta/prefs');
    return `${ref} : ` + (la.length ? `décoché du recueil « ${r.nom} », sous ${la.map(x => this.lieu(x[0])).join(', ')}` : `n’était pas coché dans le recueil « ${r.nom} »`);
  }
  async ajouter({ reference, categorie, section, texte: voulu, recueil }) {
    const { ref, texte: passage } = await verset(reference, this.duSite);
    if (this.trouve(ref).length) return this.cocher({ reference: ref, recueil });
    const { texte, libre } = extrait(ref, passage, voulu);
    const nom = String(categorie || '').trim();
    if (!nom) throw new Refus(`${ref} : il faut une catégorie où le ranger.`);
    let c = this.miennes.find(x => plat(x.nom) === plat(nom));
    if (!c) {
      c = { id: 'c' + (++this.serie), nom, base: false, versets: [] };
      this.miennes.push(c); this.maj['categories/' + c.id] = null; this.bruts[c.id] = [];
      const sec = String(section || '').trim();
      if (sec) {
        let s = this.sections.find(x => plat(x.name) === plat(sec));
        if (!s) this.sections.push(s = { id: 's' + (++this.serie), name: sec });
        this.range[c.id] = s.id; this.changes.add('meta/sections');
      }
    }
    const v = { id: 'v' + (++this.serie), ref, texte };
    this.bruts[c.id].push(ecrit({ id: v.id, fr: { text: texte, ref }, ...(libre ? { libre } : {}) }));
    c.versets.push(v);
    this.changes.add('categories/' + c.id);
    const r = this.recueil(recueil, true);
    r.v.add(cle(c, v)); this.changes.add('meta/prefs');
    return `${ref} : ajouté dans ${this.lieu(c)} et coché dans le recueil « ${r.nom} », avec ce texte : « ${texte} »`;
  }

  /* Tout part ensemble ou rien, et seulement si rien n'a bougé depuis la lecture. */
  async enregistre() {
    if (!this.changes.size) return;
    const champs = chemin => {
      if (chemin === 'meta/sections') return { list: ecrit(this.sections), of: ecrit(this.range) };
      if (chemin === 'meta/prefs') {
        const t = this.toutes();
        /* le choix d'Emmanuel reste le sien ; s'il ne montre plus aucun verset,
           il passe à un recueil qui en a */
        const plein = r => t.some(c => c.versets.some(v => r.v.has(cle(c, v))));
        if (!this.recueils.some(r => this.choisis.includes(r.id) && plein(r))) { const r = this.recueils.find(plein); if (r) this.choisis = [r.id]; }
        /* offV, offC, connues, selCats : la forme d'avant, comme dans la page (savePrefs) */
        const offV = [], offC = [];
        for (const c of t) { const non = c.versets.filter(v => !this.coche(c, v)); if (non.length && non.length === c.versets.length) offC.push(c.id); else offV.push(...non.map(v => cle(c, v))); }
        return { v: ecrit(3), recueils: ecrit(Object.fromEntries(this.recueils.map(({ id, ...x }) => [id, { ...x, v: [...x.v] }]))), recOn: ecrit(this.choisis),
          offV: ecrit(offV), offC: ecrit(offC), connues: ecrit(t.map(c => c.id)),
          selCats: ecrit(t.filter(c => c.versets.length && c.versets.every(v => this.coche(c, v))).map(c => c.id)) };
      }
      const c = this.miennes.find(x => 'categories/' + x.id === chemin);
      return { verses: { arrayValue: { values: this.bruts[c.id] } }, ...(this.maj[chemin] ? {} : { name: ecrit({ fr: c.nom }) }) };
    };
    const writes = [...this.changes].map(chemin => {
      const fields = champs(chemin);
      return { update: { name: `${this.racine}/${chemin}`, fields }, updateMask: { fieldPaths: Object.keys(fields) },
        currentDocument: this.maj[chemin] ? { updateTime: this.maj[chemin] } : { exists: false } };
    });
    await appel(`${this.base}/${DOCS}:commit`, { writes }, this.jeton);
  }

  /* Ce que l'IA lit : par défaut, les versets cochés dans un recueil, choisi ou
     non, et « Mes versets », avec le nom de leurs recueils. Un
     verset coché donne son texte, celui qu'Emmanuel apprend et récite. */
  resume({ categorie, tout } = {}) {
    const rang = Object.fromEntries(this.sections.map(s => [s.id, s.name])), l = [];
        for (const c of this.toutes()) {
      const voulus = categorie ? (plat(c.nom) === plat(categorie) ? c.versets : []) : tout || !c.base ? c.versets : c.versets.filter(v => this.ou(c, v).length);
      if (!voulus.length && !(categorie && plat(c.nom) === plat(categorie)) && (c.base || categorie)) continue;
      const ou = c.base ? c.section : rang[this.range[c.id]];
      l.push(`${c.nom} [${c.base ? 'versets de base' : 'Mes versets'}${ou ? ', ' + ou : ''}] : ` + (voulus.map(v => `${v.ref} (${this.ou(c, v).length ? 'coché dans ' + this.ou(c, v).map(r => `« ${r.nom} »`).join(' et ') : 'non coché'}, ${this.couleur(v.id)}${this.ou(c, v).length && v.texte ? `, texte : « ${v.texte} »` : ''})`).join(' ; ') || 'vide'));
    }
    if (categorie && !l.length) throw new Refus(`Aucune catégorie « ${categorie} » dans Mémoriser.`);
    const recs = this.recueils.map(r => `« ${r.nom} » (${this.toutes().reduce((n, c) => n + c.versets.filter(v => r.v.has(cle(c, v))).length, 0)} versets${r.m ? ', celui du mentor' : ''}${this.choisis.includes(r.id) ? ', choisi en ce moment' : ''})`);
    return `Recueils : ${recs.join(' ; ')}. Couleurs : rouge, à apprendre ; jaune, à peu près su ; vert, su.\n\n` + (l.join('\n') || 'Rien de coché, et « Mes versets » est vide.');
  }
}

/* Une suite d'actions sur l'état du moment ; si quelque chose a bougé entre la
   lecture et l'écriture, tout se refait depuis le début. */
export async function agir(uid, duSite, actions) {
  for (let essai = 0; ; essai++) {
    const m = await Memoriser.ouvre(uid, duSite), dit = [];
    for (const [quoi, a] of actions) {
      try { dit.push(await m[quoi](a)); } catch (e) { if (!(e instanceof Refus)) throw e; dit.push('Non fait. ' + e.message); }
    }
    try { await m.enregistre(); return dit; } catch (e) { if (!e.conflit || essai === 2) throw e; }
  }
}
