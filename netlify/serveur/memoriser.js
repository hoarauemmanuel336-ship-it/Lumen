/* ============================================================
   LUMEN — Mémoriser, pour le mentor
   Lit et complète les versets d'Emmanuel dans la base, à la demande du
   connecteur de Claude (netlify/edge-functions/mcp.js).

   Le mentor entre avec un compte Firebase à lui (MENTOR_COURRIEL et
   MENTOR_MOT_DE_PASSE, dans les variables de Netlify). Les règles de la
   base (documentation/regles-firestore.txt) lui ouvrent les catégories, les
   recueils, les sections, la corbeille et les couleurs d'Emmanuel, qui veut
   qu'il puisse « tout faire » dans Mémoriser. Une couleur reste son jugement
   à lui : elle ne se pose que quand il le demande. Les versets de base restent tels que le site les
   donne.

   Les recueils (des choix de versets, chacun avec son nom) sont ceux de la
   page (pages/memoriser.html, « LES RECUEILS ») : si l'une change, l'autre
   change avec elle. Le mentor en a deux, à part de ceux d'Emmanuel : « Le
   chemin », pour le sujet principal, et « À côté », pour celui qu'Emmanuel
   étudie de lui-même. Il les reconnaît à leur marque (`m`), même renommés.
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
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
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

/* les deux recueils du mentor, choisis ensemble à leur naissance (Emmanuel :
   « avec les deux cochés de base ») */
const CHEMIN = { nom: 'Le chemin', m: true }, COTE = { nom: 'À côté', m: 'cote' };

/* La raison du mentor : la question à laquelle un verset répond et pourquoi il
   le fait apprendre. Elle se range dans son recueil, sous la clé de la coche
   (`pq`), et la page la montre à la place de « Pourquoi l'apprendre »
   (raisonDe). Elle part avec la coche. */
const propre = t => typo(String(t || '').replace(/\s+/g, ' ').trim()).replace(/(\d)\u00a0:(?=\d)/g, '$1:');   /* « Marc 12:29 » reste collé */
const aDire = (r, k) => (r.m && !(r.pq && r.pq[k]) ? ' ; sa question et sa raison restent à donner avec expliquer_versets' : '');
const ote = (r, k) => { if (r.pq) delete r.pq[k]; return r.v.delete(k); };

/* deux versets de même référence et de même texte partagent leur couleur
   (cleVerset, dans la page) */
const jumeau = v => suite(v.ref, MOTS_PAGE) + '|' + suite(v.texte, MOTS_PAGE);

/* une coche se garde thème par thème */
const cle = (c, v) => c.id + '|' + v.id;

/* ── L'état de Mémoriser, et ce qu'on y fait ── */
export class Memoriser {
  static async ouvre(uid, duSite) {
    const m = new Memoriser();
    m.duSite = duSite; m.racine = `${DOCS}/users/${uid}`; m.base = 'https://firestore.googleapis.com/v1';
    m.jeton = await entrer();
    m.maj = {}; m.bruts = {}; m.teints = new Set(); m.changes = new Set(); m.effaces = new Set(); m.serie = Date.now();
    const doc = chemin => m.lis(chemin);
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
    /* « Mentor » est le nom que « Le chemin » portait quand il était seul */
    for (const r of m.recueils) if (r.m === CHEMIN.m && plat(r.nom) === 'mentor') r.nom = CHEMIN.nom;
    m.recueils.sort((a, b) => (a.o || 0) - (b.o || 0));
    m.choisis = (prefs.recOn || []).filter(id => m.recueils.some(r => r.id === id));
    if (!m.choisis.length) m.choisis = [m.recueils[0].id];
    return m;
  }

  async lis(chemin) {
    const d = await appel(`${this.base}/${this.racine}/${chemin}`, null, this.jeton);
    this.maj[chemin] = d ? d.updateTime : null;
    return d ? Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, lit(v)])) : {};
  }
  /* la corbeille ne se lit que quand on en a besoin */
  async laCorbeille() { return this.corbeille || (this.corbeille = (await this.lis('meta/trash')).items || []); }

  toutes() { return [...this.deBase, ...this.miennes]; }
  /* les recueils où ce verset est coché */
  ou(c, v) { return this.recueils.filter(r => r.v.has(cle(c, v))); }
  coche(c, v) { return this.ou(c, v).some(r => this.choisis.includes(r.id)); }
  /* le recueil nommé ; sans nom, « Le chemin ». Ceux du mentor naissent au
     premier verset qu'on y coche ; le second rejoint le premier dans la
     série quand Emmanuel a celui-ci choisi. */
  recueil(nom, creer) {
    const p = plat(nom || CHEMIN.nom), mien = [CHEMIN, COTE].find(x => plat(x.nom) === p) || (p === 'mentor' ? CHEMIN : null);
    const r = (mien && this.recueils.find(x => x.m === mien.m)) || this.recueils.find(x => plat(x.nom) === p);
    if (r || !creer) return r;
    const n = { id: 'r' + (++this.serie), o: this.serie, v: new Set(), ...(mien || { nom: String(nom).trim() }) };
    if (mien && this.recueils.some(x => x.m && this.choisis.includes(x.id))) this.choisis.push(n.id);
    this.recueils.push(n);
    return n;
  }
  couleur(id) {
    const p = this.couleurs[id]; if (!p) return 'jamais vu';
    const k = 'rav'.includes(p.k || '-') ? p.k : (p.box || 0) < 2 ? 'r' : p.box < 4 ? 'a' : 'v';
    return { r: 'rouge', a: 'jaune', v: 'vert' }[k];
  }
  /* Pose une couleur comme les pastilles de la page (poseNiveau) : l'ancien
     profil s'efface, la date du dernier passage reste. Les jumeaux (même
     référence, même texte) la reçoivent tous ensemble : la page aligne un
     groupe divergent sur sa couleur la plus haute (partageProgression), et un
     seul resté vert reverdirait les autres. */
  pose(v, prog) {
    const k = jumeau(v);
    for (const c of this.toutes()) for (const x of c.versets) if (jumeau(x) === k) { this.couleurs[x.id] = { ...prog }; this.teints.add(x.id); }
    this.changes.add('meta/progress');
  }
  async colorer({ reference, categorie, couleur }) {
    const k = { rouge: 'r', jaune: 'a', vert: 'v' }[couleur];
    if (!k) throw new Refus('La couleur est rouge, jaune ou vert.');
    const { ref } = await verset(reference, this.duSite), la = this.trouve(ref, categorie).map(x => x[1]);
    if (!la.length) throw new Refus(`${ref} n’est pas dans Mémoriser${categorie ? ` sous « ${categorie} »` : ''}.`);
    const noms = [...new Set(la.map(v => norme(v.ref)))];
    if (noms.length > 1) throw new Refus(`${ref} se trouve dans plusieurs versets (${noms.join(', ')}) : dire lequel.`);
    const avant = [...new Set(la.map(v => this.couleur(v.id)))].join(' et ');
    if (avant === couleur) return `${noms[0]} : déjà ${couleur}`;
    for (const v of la) {
      if (this.couleur(v.id) === couleur) continue;
      const { s, box, n, c, due, r, j, d, ...p } = this.couleurs[v.id] || {};
      this.pose(v, { ...p, k, t: p.t || new Date().toISOString() });
    }
    return `${noms[0]} : ${avant} → ${couleur}`;
  }
  lieu(c) { return `« ${c.nom} » (${c.base ? 'versets de base' : 'Mes versets'})`; }
  /* la même référence d'abord ; à défaut, un verset qui la contient, car un
     verset coupé pour l'oreille porte parfois une référence plus longue */
  trouve(ref, categorie) {
    const l = (meme) => { const r = []; for (const c of this.toutes()) if (!categorie || plat(c.nom) === plat(categorie)) for (const v of c.versets) if (meme(v.ref, ref)) r.push([c, v]); return r; };
    const pareils = l(memeRef);
    return pareils.length ? pareils : l(contient);
  }

  /* ── Les recueils eux-mêmes ── */
  existant(nom) { const r = this.recueil(nom); if (!r) throw new Refus(`Aucun recueil « ${nom || CHEMIN.nom} » dans Mémoriser.`); return r; }
  async creer({ nom }) {
    const n = String(nom || '').trim();
    if (!n) throw new Refus('Il faut un nom pour créer un recueil.');
    if (this.recueil(n)) return `Le recueil « ${this.recueil(n).nom} » existe déjà`;
    this.recueil(n, true); this.changes.add('meta/prefs');
    return `Recueil « ${n} » créé, vide`;
  }
  async renommer({ recueil, nom }) {
    const r = this.existant(recueil), n = String(nom || '').trim(), avant = r.nom;
    if (!n) throw new Refus('Il faut le nouveau nom du recueil.');
    if (this.recueils.some(x => x !== r && plat(x.nom) === plat(n))) throw new Refus(`Un autre recueil s’appelle déjà « ${n} ».`);
    r.nom = n; this.changes.add('meta/prefs');
    return `Recueil « ${avant} » renommé « ${n} »`;
  }
  /* il en reste toujours un, comme dans la page */
  async supprimer({ recueil }) {
    if (!recueil) throw new Refus('Il faut le nom du recueil à supprimer.');
    const r = this.existant(recueil);
    if (this.recueils.length < 2) throw new Refus('C’est le seul recueil : il en faut toujours un.');
    this.recueils = this.recueils.filter(x => x !== r);
    this.choisis = this.choisis.filter(id => id !== r.id); if (!this.choisis.length) this.choisis = [this.recueils[0].id];
    this.changes.add('meta/prefs');
    return `Recueil « ${r.nom} » supprimé ; ses versets restent dans Mémoriser, avec leur couleur`;
  }
  async choisir({ recueils }) {
    if (!Array.isArray(recueils) || !recueils.length) throw new Refus('Il faut le nom d’un recueil au moins.');
    const l = recueils.map(n => this.existant(n));
    this.choisis = [...new Set(l.map(r => r.id))]; this.voulu = true; this.changes.add('meta/prefs');
    return (this.choisis.length > 1 ? 'Recueils réunis en une seule série : ' : 'Recueil choisi : ') + [...new Set(l.map(r => `« ${r.nom} »`))].join(', ');
  }

  async cocher({ reference, categorie, recueil }) {
    const { ref } = await verset(reference, this.duSite), la = this.trouve(ref, categorie);
    if (!la.length) throw new Refus(`${ref} n’est pas dans Mémoriser${categorie ? ` sous « ${categorie} »` : ''} : l’ajouter avec ajouter_versets.`);
    const r = this.recueil(recueil, true), deja = la.find(([c, v]) => r.v.has(cle(c, v))), dit = v => (memeRef(v.ref, ref) ? ref : `${ref}, dans ${v.ref}`) + (v.texte ? ` (« ${v.texte} »)` : '');
    if (deja) return `${dit(deja[1])} : déjà coché dans le recueil « ${r.nom} », sous ${this.lieu(deja[0])}${aDire(r, cle(...deja))}`;
    r.v.add(cle(...la[0])); this.changes.add('meta/prefs');
    return `${dit(la[0][1])} : coché dans le recueil « ${r.nom} », sous ${this.lieu(la[0][0])}${aDire(r, cle(...la[0]))}`;
  }
  async decocher({ reference, categorie, recueil }) {
    /* sans nom, il quitte les deux recueils du mentor */
    const { ref } = await verset(reference, this.duSite), rs = recueil ? [this.existant(recueil)] : this.recueils.filter(x => x.m);
    if (!rs.length) this.existant();
    const noms = l => (l.length > 1 ? 'des recueils ' : 'du recueil ') + l.map(r => `« ${r.nom} »`).join(' et ');
    const la = this.trouve(ref, categorie), de = rs.filter(r => la.filter(([c, v]) => ote(r, cle(c, v))).length);
    if (de.length) this.changes.add('meta/prefs');
    return `${ref} : ` + (de.length ? `décoché ${noms(de)}` : `n’était pas coché dans ${rs.map(r => `« ${r.nom} »`).join(' ni dans ')}`);
  }
  async expliquer({ reference, question, pourquoi, recueil }) {
    const { ref } = await verset(reference, this.duSite), rs = recueil ? [this.existant(recueil)] : this.recueils.filter(x => x.m);
    if (rs.some(r => !r.m)) throw new Refus(`« ${rs[0].nom} » est un recueil d’Emmanuel : la raison du mentor ne s’écrit que dans les siens.`);
    const q = propre(question), t = propre(pourquoi);
    if (!q || !t) throw new Refus(`${ref} : il faut la question à laquelle il répond et la raison de l’apprendre.`);
    if (q.length > 120 || t.length > 300) throw new Refus(`${ref} : 120 caractères au plus pour la question, 300 pour la raison.`);
    const la = this.trouve(ref), dans = rs.filter(r => la.filter(([c, v]) => r.v.has(cle(c, v)) && ((r.pq = r.pq || {})[cle(c, v)] = { q, r: t })).length);
    if (!dans.length) throw new Refus(`${ref} n’est coché dans aucun recueil du mentor : le cocher d’abord.`);
    this.changes.add('meta/prefs');
    return `${ref} : dans ${dans.map(r => `« ${r.nom} »`).join(' et ')}, « ${q} » ${t}`;
  }
  async ajouter({ reference, categorie, section, texte: voulu, recueil }) {
    const { ref, texte: passage } = await verset(reference, this.duSite);
    if (this.trouve(ref).length) return this.cocher({ reference: ref, recueil });
    const { texte, libre } = extrait(ref, passage, voulu);
    if (!String(categorie || '').trim()) throw new Refus(`${ref} : il faut une catégorie où le ranger.`);
    const c = this.mienne(categorie) || this.nouvelle(categorie, section);
    const v = { id: 'v' + (++this.serie), ref, texte };
    this.bruts[c.id].push(ecrit({ id: v.id, fr: { text: texte, ref }, ...(libre ? { libre } : {}) }));
    c.versets.push(v);
    this.changes.add('categories/' + c.id);
    const r = this.recueil(recueil, true);
    r.v.add(cle(c, v)); this.changes.add('meta/prefs');
    return `${ref} : ajouté dans ${this.lieu(c)} et coché dans le recueil « ${r.nom} », avec ce texte : « ${texte} »${aDire(r, cle(c, v))}`;
  }

  /* ── Les catégories et les sections de « Mes versets » ── */
  mienne(nom) { return this.miennes.find(x => plat(x.nom) === plat(nom)); }
  exige(nom) {
    const c = this.mienne(nom); if (c) return c;
    throw new Refus(this.deBase.some(x => plat(x.nom) === plat(nom)) ? `« ${nom} » est une catégorie des versets de base : elle ne se modifie pas.` : `Aucune catégorie « ${nom || ''} » dans « Mes versets ».`);
  }
  touche(c) { this.changes.add('categories/' + c.id); }
  classe(c, section) {
    const sec = String(section || '').trim();
    if (!sec) delete this.range[c.id];
    else {
      let s = this.sections.find(x => plat(x.name) === plat(sec));
      if (!s) this.sections.push(s = { id: 's' + (++this.serie), name: sec });
      this.range[c.id] = s.id;
    }
    this.changes.add('meta/sections');
  }
  nouvelle(nom, section) {
    const c = { id: 'c' + (++this.serie), nom: String(nom).trim(), base: false, versets: [] };
    this.miennes.push(c); this.maj['categories/' + c.id] = null; this.bruts[c.id] = []; this.touche(c);
    if (String(section || '').trim()) this.classe(c, section);
    return c;
  }
  async creerCategorie({ nom, section }) {
    if (!String(nom || '').trim()) throw new Refus('Il faut un nom pour créer une catégorie.');
    if (this.mienne(nom)) return `La catégorie « ${this.mienne(nom).nom} » existe déjà`;
    return `Catégorie « ${this.nouvelle(nom, section).nom} » créée`;
  }
  async renommerCategorie({ categorie, nom }) {
    const c = this.exige(categorie), n = String(nom || '').trim(), avant = c.nom;
    if (!n) throw new Refus('Il faut le nouveau nom de la catégorie.');
    if (this.mienne(n) && this.mienne(n) !== c) throw new Refus(`Une autre catégorie s’appelle déjà « ${n} ».`);
    c.nom = n; c.renommee = true; this.touche(c);
    return `Catégorie « ${avant} » renommée « ${n} »`;
  }
  async rangerCategorie({ categorie, section }) {
    const c = this.exige(categorie); this.classe(c, section);
    return `Catégorie « ${c.nom} » rangée ${section ? `dans la section « ${section} »` : 'hors section'}`;
  }
  /* comme dans la page : la catégorie part avec ses versets, sans corbeille */
  async supprimerCategorie({ categorie }) {
    const c = this.exige(categorie), chemin = 'categories/' + c.id;
    this.miennes = this.miennes.filter(x => x !== c);
    this.changes.delete(chemin); if (this.maj[chemin]) this.effaces.add(chemin);
    if (this.range[c.id]) { delete this.range[c.id]; this.changes.add('meta/sections'); }
    for (const r of this.recueils) for (const v of c.versets) ote(r, cle(c, v));
    this.changes.add('meta/prefs');
    return `Catégorie « ${c.nom} » supprimée, avec ${c.versets.length ? 'ses versets : ' + c.versets.map(v => v.ref).join(', ') : 'aucun verset dedans'}`;
  }
  laSection(nom) { const s = this.sections.find(x => plat(x.name) === plat(nom)); if (!s) throw new Refus(`Aucune section « ${nom || ''} » dans « Mes versets ».`); return s; }
  async renommerSection({ section, nom }) {
    const s = this.laSection(section), n = String(nom || '').trim(), avant = s.name;
    if (!n) throw new Refus('Il faut le nouveau nom de la section.');
    s.name = n; this.changes.add('meta/sections');
    return `Section « ${avant} » renommée « ${n} »`;
  }
  async supprimerSection({ section }) {
    const s = this.laSection(section);
    this.sections = this.sections.filter(x => x !== s);
    for (const k of Object.keys(this.range)) if (this.range[k] === s.id) delete this.range[k];
    this.changes.add('meta/sections');
    return `Section « ${s.name} » supprimée ; ses catégories restent, hors section`;
  }

  /* ── Les versets de « Mes versets » ──
     La référence exacte, et un seul verset : dans le doute, on demande la
     catégorie. */
  async mien(reference, categorie) {
    if (categorie) this.exige(categorie);
    const refs = [reference]; try { refs.push((await verset(reference, this.duSite)).ref); } catch (e) { if (!(e instanceof Refus)) throw e; }
    const la = l => l.flatMap(c => c.versets.filter(v => refs.some(r => memeRef(v.ref, r))).map(v => [c, v]));
    const l = la(categorie ? [this.exige(categorie)] : this.miennes);
    if (l.length === 1) return l[0];
    if (l.length) throw new Refus(`${reference} est dans plusieurs catégories (${l.map(x => `« ${x[0].nom} »`).join(', ')}) : dire laquelle.`);
    throw new Refus(la(this.deBase).length ? `${reference} est un verset de base : il se coche ou se décoche, et ne se modifie pas.` : `${reference} n’est pas dans « Mes versets »${categorie ? ` sous « ${categorie} »` : ''}.`);
  }
  brut(c, v) { return this.bruts[c.id].findIndex(x => lit(x).id === v.id); }
  sort(c, v) { const b = this.bruts[c.id].splice(this.brut(c, v), 1)[0]; c.versets = c.versets.filter(x => x !== v); this.touche(c); return b; }
  async modifier({ reference, categorie, nouvelle, texte: voulu }) {
    const [c, v] = await this.mien(reference, categorie);
    if (!nouvelle && !String(voulu || '').trim()) throw new Refus(`${reference} : il faut un nouveau texte, ou une nouvelle référence.`);
    const { ref, texte: passage } = await verset(nouvelle || v.ref, this.duSite), { texte, libre } = extrait(ref, passage, voulu);
    const i = this.brut(c, v), x = lit(this.bruts[c.id][i]);
    x.fr = { text: texte, ref }; if (libre) x.libre = true; else delete x.libre;
    this.bruts[c.id][i] = ecrit(x); v.ref = ref; v.texte = texte; this.touche(c);
    return `${ref} : modifié dans ${this.lieu(c)}, avec ce texte : « ${texte} »`;
  }
  /* sa couleur et ses coches le suivent, comme dans la page (moveVerse) */
  async deplacer({ reference, categorie, vers, section }) {
    const [c, v] = await this.mien(reference, categorie);
    if (!String(vers || '').trim()) throw new Refus(`${reference} : il faut la catégorie où le mettre.`);
    const d = this.mienne(vers) || this.nouvelle(vers, section);
    if (d === c) return `${v.ref} : déjà dans ${this.lieu(c)}`;
    const ici = this.recueils.filter(r => r.v.delete(cle(c, v)));
    this.bruts[d.id].push(this.sort(c, v)); d.versets.push(v); this.touche(d);
    for (const r of ici) { r.v.add(cle(d, v)); if (r.pq && r.pq[cle(c, v)]) { r.pq[cle(d, v)] = r.pq[cle(c, v)]; delete r.pq[cle(c, v)]; } }
    this.changes.add('meta/prefs');
    return `${v.ref} : déplacé de « ${c.nom} » à « ${d.nom} »`;
  }
  /* à la corbeille, où la page le garde trente jours (trashVerse) ; sa coche
     attend dans les recueils, pour revenir avec lui */
  async jeter({ reference, categorie }) {
    const [c, v] = await this.mien(reference, categorie), l = await this.laCorbeille();
    l.push({ vId: v.id, catId: c.id, catName: { fr: c.nom }, verse: lit(this.sort(c, v)), origin: 'perso', prog: this.couleurs[v.id] || null, ts: Date.now() });
    this.changes.add('meta/trash'); this.changes.add('meta/prefs');
    return `${v.ref} : mis à la corbeille (il était dans ${this.lieu(c)}), où il reste trente jours`;
  }
  async restaurer({ reference }) {
    const l = await this.laCorbeille(), i = l.findLastIndex(x => x.verse && x.verse.fr && memeRef(x.verse.fr.ref, reference));
    if (i < 0) throw new Refus(`${reference} n’est pas dans la corbeille.${l.length ? ' Elle contient : ' + l.map(x => x.verse && x.verse.fr && x.verse.fr.ref).filter(Boolean).join(', ') + '.' : ' Elle est vide.'}`);
    const x = l[i], c = this.miennes.find(y => y.id === x.catId);
    if (!c) throw new Refus(`${reference} : sa catégorie n’existe plus.`);
    if (!c.versets.some(v => v.id === x.vId)) { this.bruts[c.id].push(ecrit(x.verse)); c.versets.push({ id: x.vId, ref: x.verse.fr.ref, texte: x.verse.fr.text }); this.touche(c); }
    /* sa couleur revient avec lui, comme dans la page */
    if (x.prog) { const { s, ...p } = x.prog; this.couleurs[x.vId] = p; this.teints.add(x.vId); this.changes.add('meta/progress'); }
    l.splice(i, 1); this.changes.add('meta/trash'); this.changes.add('meta/prefs');
    return `${x.verse.fr.ref} : remis dans ${this.lieu(c)}`;
  }

  /* Tout part ensemble ou rien, et seulement si rien n'a bougé depuis la lecture. */
  async enregistre() {
    if (!this.changes.size && !this.effaces.size) return;
    const champs = chemin => {
      if (chemin === 'meta/sections') return { list: ecrit(this.sections), of: ecrit(this.range) };
      if (chemin === 'meta/trash') return { items: ecrit(this.corbeille) };
      if (chemin === 'meta/prefs') {
        const t = this.toutes();
        /* le choix d'Emmanuel reste le sien ; s'il ne montre plus aucun verset,
           il passe à ceux du mentor qui en ont, ou à un autre, sauf si on vient de
           le demander ainsi */
        const plein = r => t.some(c => c.versets.some(v => r.v.has(cle(c, v))));
        if (!this.voulu && !this.recueils.some(r => this.choisis.includes(r.id) && plein(r))) { const l = this.recueils.filter(plein), r = l.some(x => x.m) ? l.filter(x => x.m) : l.slice(0, 1); if (r.length) this.choisis = r.map(x => x.id); }
        /* offV, offC, connues, selCats : la forme d'avant, comme dans la page (savePrefs) */
        const offV = [], offC = [];
        for (const c of t) { const non = c.versets.filter(v => !this.coche(c, v)); if (non.length && non.length === c.versets.length) offC.push(c.id); else offV.push(...non.map(v => cle(c, v))); }
        return { v: ecrit(3), recueils: ecrit(Object.fromEntries(this.recueils.map(({ id, ...x }) => [id, { ...x, v: [...x.v] }]))), recOn: ecrit(this.choisis),
          offV: ecrit(offV), offC: ecrit(offC), connues: ecrit(t.map(c => c.id)),
          selCats: ecrit(t.filter(c => c.versets.length && c.versets.every(v => this.coche(c, v))).map(c => c.id)) };
      }
      const c = this.miennes.find(x => 'categories/' + x.id === chemin);
      return { verses: { arrayValue: { values: this.bruts[c.id] } }, ...(this.maj[chemin] && !c.renommee ? {} : { name: ecrit({ fr: c.nom }) }) };
    };
    const writes = [...this.changes].map(chemin => {
      /* verset par verset, comme la page : les autres couleurs ne bougent pas */
      if (chemin === 'meta/progress') return { update: { name: `${this.racine}/${chemin}`, fields: { items: ecrit(Object.fromEntries([...this.teints].map(id => [id, this.couleurs[id]]))) } },
        updateMask: { fieldPaths: [...this.teints].map(id => 'items.`' + id.replace(/[\\`]/g, '\\$&') + '`') }, currentDocument: this.maj[chemin] ? { updateTime: this.maj[chemin] } : { exists: false } };
      const fields = champs(chemin);
      return { update: { name: `${this.racine}/${chemin}`, fields }, updateMask: { fieldPaths: Object.keys(fields) },
        currentDocument: this.maj[chemin] ? { updateTime: this.maj[chemin] } : { exists: false } };
    });
    for (const chemin of this.effaces) writes.push({ delete: `${this.racine}/${chemin}`, currentDocument: { updateTime: this.maj[chemin] } });
    await appel(`${this.base}/${DOCS}:commit`, { writes }, this.jeton);
  }

  /* Ce que l'IA lit : par défaut, les versets cochés dans un recueil, choisi ou
     non, et « Mes versets », avec le nom de leurs recueils. Un
     verset coché donne son texte, celui qu'Emmanuel apprend et récite, et ceux
     du mentor la raison qu'il en a donnée. */
  resume({ categorie, tout } = {}) {
    const rang = Object.fromEntries(this.sections.map(s => [s.id, s.name])), l = [];
        for (const c of this.toutes()) {
      const voulus = categorie ? (plat(c.nom) === plat(categorie) ? c.versets : []) : tout || !c.base ? c.versets : c.versets.filter(v => this.ou(c, v).length);
      if (!voulus.length && !(categorie && plat(c.nom) === plat(categorie)) && (c.base || categorie)) continue;
      const ou = c.base ? c.section : rang[this.range[c.id]];
      l.push(`${c.nom} [${c.base ? 'versets de base' : 'Mes versets'}${ou ? ', ' + ou : ''}] : ` + (voulus.map(v => `${v.ref} (${this.ou(c, v).length ? 'coché dans ' + this.ou(c, v).map(r => `« ${r.nom} »`).join(' et ') : 'non coché'}, ${this.couleur(v.id)}${this.ou(c, v).length && v.texte ? `, texte : « ${v.texte} »` : ''}${this.ou(c, v).filter(r => r.m).map(r => { const p = r.pq && r.pq[cle(c, v)]; return p ? `, question : « ${p.q} », raison : ${p.r}` : ', sans raison du mentor'; }).join('')})`).join(' ; ') || 'vide'));
    }
    if (categorie && !l.length) throw new Refus(`Aucune catégorie « ${categorie} » dans Mémoriser.`);
    const recs = this.recueils.map(r => `« ${r.nom} » (${this.toutes().reduce((n, c) => n + c.versets.filter(v => r.v.has(cle(c, v))).length, 0)} versets${r.m === COTE.m ? ', du mentor, pour le sujet d’à côté' : r.m ? ', du mentor, pour le sujet principal' : ''}${this.choisis.includes(r.id) ? ', choisi en ce moment' : ''})`);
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
