/* ============================================================
   LUMEN — la fabrique de la méditation du jour
   Fonction de fond (quinze minutes), lancée chaque heure par l'horloge
   (meditation-horloge.mjs) tant que la méditation manque :
   1. elle s'arrête si Emmanuel a mis les méditations en pause ;
   2. elle lit les crédits ElevenLabs qui restent et en tire la longueur
      permise aujourd'hui ;
   3. Claude écrit la méditation, d'après le journal des méditations
      parues, pour varier : un sujet peut revenir avec un regard neuf,
      sans redire la même chose (« la règle ne doit pas être trop stricte ») ;
   4. un autre agent Claude l'écoute comme un auditeur qui l'entend une
      seule fois et relève chaque endroit qui ne se comprend pas exactement
      à la première écoute ; l'auteur corrige d'après ses remarques ;
   5. Claude la relit en tout dernier avec la skill humaniser d'Emmanuel
      (« il faudra toujours faire passer un coup de /humaniser », et
      « met le passage à humaniser à la toute fin ») ;
   6. la voix « Victoria » d'ElevenLabs la lit, et donne le moment où
      chaque signe est dit : l'accueil fait suivre le texte à la voix ;
   7. tout se range dans le coffre (netlify/serveur/meditation.js), et
      la méditation paraît.
   Une méditation paraît toujours avec sa voix (« voix + texte, jamais
   que le texte ») : sans voix, rien ne paraît, et l'accueil le dit.
   Chaque étape faite reste faite : une voix qui a échoué se refait à
   l'heure suivante sans réécrire le texte. Chaque passage note où il
   en est dans etat.json, qu'Emmanuel voit sur l'accueil.
   ============================================================ */
import { SAVOIR } from '../savoir/savoir.js';
import { demande } from '../serveur/r2.js';
import { DOSSIER, jourDe, lendemain, jourValide, litJson, ecritJson, jetonFabrique } from '../serveur/meditation.js';
import { MODELE, Arret, sansAccent, OUTIL_VERSETS, REGLES, echange, typo } from '../serveur/ecriture.js';
/* La voix et son modèle : Emmanuel a choisi « Victoria – Warm and calm »
   dans son compte ElevenLabs, et veut « toujours le meilleur modèle ». La
   voix se retrouve par son nom : son identifiant n'est écrit nulle part. */
const VOIX = 'Victoria';
const MODELE_VOIX = 'eleven_v4';
const ELEVEN = 'https://api.elevenlabs.io';
/* Longueur : l'IA choisit entre trois et quatre minutes selon le sujet
   (choix d'Emmanuel), soit 3 000 à 4 000 signes ; un signe lu coûte un
   crédit. Quand les crédits du mois sont comptés, la méditation
   raccourcit, jusqu'à 1 500 signes ; en dessous, elle attend des
   crédits. */
const SIGNES_MIN = 3000;
const SIGNES_MAX = 4000;
const SIGNES_PLANCHER = 1500;
/* Une panne imprévue se retente trois fois par jour, l'écriture comme la
   voix ; une pause, une clé absente ou des crédits épuisés ne comptent
   pas : la fabrique repart d'elle-même quand ils reviennent. */
const ESSAIS = 3;

const env = n => process.env[n] || '';

const OUTIL_RENDRE = {
  name: 'rendre_meditation',
  description: 'Rend la méditation achevée.',
  input_schema: {
    type: 'object',
    properties: {
      titre: { type: 'string', description: 'Le titre de la méditation, court.' },
      sujet: { type: 'string', description: 'Son sujet, en quelques mots.' },
      resume: { type: 'string', description: 'En une ou deux phrases, ce qu’elle dit, pour le journal.' },
      texte_lu: { type: 'string', description: 'Le texte que lit la voix.' },
      texte_ecrit: { type: 'string', description: 'Le même texte, à lire à l’écran.' },
    },
    required: ['titre', 'sujet', 'resume', 'texte_lu', 'texte_ecrit'],
  },
};
const OUTIL_REMARQUES = {
  name: 'rendre_remarques',
  description: 'Rend les remarques de l’écoute.',
  input_schema: {
    type: 'object',
    properties: { remarques: { type: 'string', description: 'Chaque passage relevé, cité, avec ce que l’auditeur en comprend.' } },
    required: ['remarques'],
  },
};
const OUTIL_RELU = {
  name: 'rendre_texte_relu',
  description: 'Rend la méditation relue.',
  input_schema: {
    type: 'object',
    properties: {
      titre: { type: 'string' },
      texte_lu: { type: 'string' },
      texte_ecrit: { type: 'string' },
    },
    required: ['titre', 'texte_lu', 'texte_ecrit'],
  },
};


function consigne(jour, journal, plafond) {
  const passees = (journal || []).slice(-400).map(m => '- ' + m.date + ' · ' + m.titre + ' · ' + m.resume).join('\n');
  const longueur = plafond >= SIGNES_MIN
    ? `Tu choisis la longueur que demande le sujet : texte_lu compte entre ${SIGNES_MIN.toLocaleString('fr-FR')} et ${plafond.toLocaleString('fr-FR')} signes, espaces et indications entre crochets comprises, soit trois à quatre minutes de voix.`
    : `texte_lu compte au plus ${plafond.toLocaleString('fr-FR')} signes, espaces et indications entre crochets comprises : la méditation est plus courte aujourd’hui.`;
  return `Tu écris la méditation du jour du site Lumen, un site d’étude de la foi catholique. Chaque nuit, à minuit, une nouvelle méditation paraît sur l’accueil : une voix de synthèse la lit, et son texte s’affiche pour qui veut le suivre ou le relire. Elle est la même pour tous.

Le sujet est libre : tout ce qui, dans la foi, l’Écriture, la vie de l’Église ou la vie de tous les jours, peut nourrir la prière de celui qui écoute. Tu le choisis toi-même. Le sujet et le passage se choisissent hors des sentiers battus. La méditation va vers ce que l’auditeur n’attend pas : un passage de l’Écriture peu fréquenté, ou un angle neuf sur un passage connu. Le journal plus bas donne les méditations déjà parues, pour que tu varies : un sujet peut revenir, surtout s’il date un peu, à condition de l’aborder d’une façon nouvelle ; ce qui se répète, c’est redire la même chose de la même façon, ou reprendre un sujet que les toutes dernières méditations viennent de traiter.

Elle s’adresse à la fois à quelqu’un qui découvre la foi et à quelqu’un qui la vit depuis longtemps. Un terme de foi s’explique en quelques mots au moment où il apparaît, sans alourdir la phrase, et le fond garde assez de profondeur pour nourrir aussi le croyant confirmé.

Elle reste une méditation : elle nourrit la prière par l’Écriture et la vie de tous les jours, en langage simple, et laisse aux cours ce qui relève de l’étude.

Elle a la forme d’une homélie : elle explique la parole de Dieu et dit ce qu’elle demande à celui qui écoute. Elle part d’un passage qu’elle choisit dans toute l’Écriture d’après le sujet qu’elle a retenu, indépendamment des lectures de la messe. Elle le situe en une phrase ou deux, pour que l’auditeur sache d’emblée ce qu’il va entendre, puis elle le lit en entier. Elle en retient ensuite une parole, celle qui porte le plus, et la creuse à la lumière de la tradition de l’Église. Elle se termine en rassemblant ce qui a été médité en une parole nette, tirée du passage lui-même et dite sur le même ton que le reste, qui fait voir ce que Dieu demande. Le sujet reste libre.

Toute la méditation tient sur cette parole. Elle l’approfondit d’un bout à l’autre, et chaque paragraphe la fait voir plus loin. Le récit reste au texte : le commentaire explique ce qu’il signifie et ce qu’il demande. Il affirme directement ce qu’il a à dire. Chaque pas naît du précédent, si bien que la pensée passe de l’un à l’autre d’elle-même. Une idée se dit une fois, à sa place. Une image du texte éclaire un point, puis la méditation la laisse. Un autre passage de l’Écriture vient quand il éclaire cette parole d’un jour nouveau. Le sérieux tient à ce qu’elle dit : les phrases restent simples et concrètes, et une formule frappée se garde pour le moment où elle conclut vraiment.

Le ton est grave et sobre, celui d’un prêtre qui prêche devant des adultes. Elle affirme ce que la foi enseigne avec netteté et laisse à la parole de Dieu tout son poids, ses exigences comprises quand le passage les porte. La consolation qu’elle donne vient de la vérité du texte, et non de la douceur des mots. La langue est précise et retenue, et les images restent celles de l’Écriture. Chaque phrase du commentaire apporte ce que le texte ne dit pas de lui-même : le sens d’un geste, le lien avec le reste de l’Écriture, ce que la parole demande à celui qui l’écoute. Ce qu’un verset dit clairement reste dans le verset. La langue va droit à ce qu’elle affirme et nomme les choses telles qu’elles sont. Un verset s’amène en peu de mots, qui ouvrent sur lui sans annoncer ce qu’il va dire. Tu vouvoies l’auditeur. Tu parles à quelqu’un dont tu ignores la vie, la foi et ce qu’il ressent : ce que la parole demande se dit pour tous, et chacun s’y reconnaît de lui-même. Tu ouvres la méditation autrement que par une question. Elle avance au rythme de la voix : des phrases qui se disent bien, une idée à la fois.

Tout verset cité est d’abord lu avec l’outil lire_versets, puis cité mot pour mot d’après la Chérubin, en entier. Tu demandes en une fois tous les versets dont tu as besoin.

${longueur}

Tu rends la méditation avec l’outil rendre_meditation :
- titre : court ;
- sujet : en quelques mots ;
- resume : en une ou deux phrases, ce qu’elle dit ;
- texte_lu : le texte que lit la voix. Tout s’y écrit comme cela se prononce : nombres, dates et références en toutes lettres, une référence dite simplement dans la phrase (« saint Paul écrit aux Corinthiens »), quand l’entendre sert la méditation ; tu juges librement où la voix la dit et où l’écran suffit. Tu peux y poser, avec mesure, des indications de jeu en anglais entre crochets, qui guident la voix sans être lues, comme [softly] ou [pause]. Ni titre ni mise en forme : des paragraphes séparés par une ligne vide ;
- texte_ecrit : le même texte, pour l’écran, sans les indications entre crochets. Les versets s’y citent en italique entre guillemets français, la référence en gras après, au format **Jean 3:16** ; l’italique s’écrit *ainsi*, le gras **ainsi**. Des paragraphes séparés par une ligne vide, sans titre.

<journal>
${passees || '(aucune méditation n’a encore paru)'}
</journal>`;
}

/* L'écoute : un agent qui n'a pas écrit le texte l'entend comme
   l'auditeur, qui n'a que ce que dit la voix. Emmanuel l'a voulue pour
   tout ce qui ne se comprend pas à la première écoute, et non pour une
   liste de fautes : « problème de ce genre ». Elle relève aussi ce que
   la méditation suppose de l'auditeur et ce qu'elle répète du passage
   (Emmanuel : « tu répètes juste la parabole, et tu assumes des choses
   sur l'utilisateur »). */
function consigneEcoute() {
  return `Tu écoutes la méditation du jour du site Lumen avant qu’elle paraisse. Une voix de synthèse la lira, et l’auditeur l’entendra une seule fois, sans le texte sous les yeux et sans rien savoir de ce que l’auteur avait en tête. Tu te mets à sa place. Tu relèves chaque endroit où il ne peut pas saisir exactement ce que le texte veut dire, ou risque de le comprendre de travers. Tu relèves aussi chaque endroit où la méditation prête à l’auditeur une situation ou un sentiment, et chaque endroit où elle redit le passage sans l’éclairer. Pour chacun, tu cites le passage et tu dis ce que l’auditeur en comprend. Tu rends tes remarques avec l’outil rendre_remarques, et c’est l’auteur qui corrige. Quand tout se comprend du premier coup, tu le dis en une phrase.`;
}

function consigneRelecture(plafond) {
  return `Tu relis la méditation du jour du site Lumen avant qu’elle paraisse, avec la méthode de relecture ci-dessous (la skill humaniser), en mode intégré : tu rends seulement le texte final, avec l’outil rendre_texte_relu.

La méditation a deux formes du même texte : texte_lu, que lit une voix de synthèse, écrit comme il se prononce, avec ses indications de jeu entre crochets ; texte_ecrit, affiché à l’écran, avec sa mise en forme (*italique*, **gras**, paragraphes séparés par une ligne vide). Tu relis les deux, et elles restent le même texte, chacune dans sa forme. Les versets cités restent mot pour mot, avec leur référence ; les indications entre crochets restent dans texte_lu. Tu relis aussi le titre. Le texte suit les règles d’écriture plus bas, qui font la voix de l’auteur. texte_lu garde au plus ${plafond.toLocaleString('fr-FR')} signes.

<humaniser>
${SAVOIR.humaniser || ''}
</humaniser>` + REGLES();
}

function verifieTextes(champs, plafond) {
  return m => {
    const manque = champs.filter(k => !String(m[k] || '').trim());
    if (manque.length) return 'Il manque : ' + manque.join(', ') + '.';
    const n = String(m.texte_lu).length;
    if (n > plafond + 150) return `texte_lu compte ${n} signes, pour ${plafond} au plus : raccourcis-le, et texte_ecrit avec lui.`;
    return '';
  };
}

async function ecrisMeditation(jour, journal, plafond) {
  const brut = await echange(consigne(jour, journal, plafond) + REGLES(), [OUTIL_VERSETS, OUTIL_RENDRE],
    'Écris la méditation.', 'rendre_meditation', verifieTextes(['titre', 'sujet', 'resume', 'texte_lu', 'texte_ecrit'], plafond));
  const ecoute = await echange(consigneEcoute(), [OUTIL_REMARQUES],
    'Écoute cette méditation.\n\n' + brut.texte_lu,
    'rendre_remarques', m => String(m.remarques || '').trim() ? '' : 'Il manque tes remarques.');
  const corrige = await echange(consigne(jour, journal, plafond) + REGLES(), [OUTIL_VERSETS, OUTIL_RENDRE],
    'Voici ta méditation, puis les remarques d’un relecteur qui l’a écoutée comme l’auditeur l’entendra, une seule fois. Corrige chaque endroit qu’il relève, pour que tout se comprenne à la première écoute, en gardant le reste, puis rends la méditation entière.\n\n<meditation>\n' + JSON.stringify(brut, null, 1) + '\n</meditation>\n\n<remarques>\n' + ecoute.remarques + '\n</remarques>',
    'rendre_meditation', verifieTextes(['titre', 'sujet', 'resume', 'texte_lu', 'texte_ecrit'], plafond));
  const relu = await echange(consigneRelecture(plafond), [OUTIL_RELU],
    'Relis cette méditation.\n\n' + JSON.stringify({ titre: corrige.titre, texte_lu: corrige.texte_lu, texte_ecrit: corrige.texte_ecrit }, null, 1),
    'rendre_texte_relu', verifieTextes(['titre', 'texte_lu', 'texte_ecrit'], plafond));
  return Object.assign({}, corrige, relu);
}

/* ── ELEVENLABS ── */
async function eleven(chemin, options = {}) {
  return fetch(ELEVEN + chemin, Object.assign({}, options, { headers: Object.assign({ 'xi-api-key': env('ELEVENLABS_API_KEY') }, options.headers || {}) }));
}
/* Les crédits du mois : ce qui reste, les jours avant le renouvellement
   (aujourd'hui compris) et la part de chaque jour. */
async function credits() {
  const r = await eleven('/v1/user/subscription').catch(() => null);
  if (!r || !r.ok) return null;
  const s = await r.json();
  const reste = Math.max(0, (s.character_limit || 0) - (s.character_count || 0));
  const fin = (s.next_character_count_reset_unix || 0) * 1000;
  const jours = fin > Date.now() ? Math.max(1, Math.ceil((fin - Date.now()) / 864e5)) : 1;
  return { reste, jours, parJour: Math.floor(reste / jours), renouvellement: fin ? new Date(fin).toISOString().slice(0, 10) : '' };
}
async function voix() {
  for (const chemin of ['/v2/voices?page_size=100&search=' + encodeURIComponent(VOIX), '/v1/voices']) {
    const r = await eleven(chemin).catch(() => null);
    if (!r || !r.ok) continue;
    const d = await r.json();
    const v = (d.voices || []).find(x => sansAccent(x.name || '').startsWith(sansAccent(VOIX)));
    if (v) return v.voice_id;
  }
  throw new Arret('voix');
}
async function refus(r) {
  const t = (await r.text()).slice(0, 400);
  if (/quota|credits|insufficient/i.test(t)) throw new Arret('credits-eleven');
  if (r.status === 401) throw new Arret('cle-eleven', 'clé refusée');
  return 'ElevenLabs ' + r.status + ' : ' + t;
}
/* La voix, avec le moment où chaque signe est dit ; si ElevenLabs ne
   rend pas ces moments, la voix seule, et l'accueil les estime d'après
   la longueur du texte. */
async function lis(texte) {
  const id = await voix();
  const corps = JSON.stringify({ text: texte, model_id: MODELE_VOIX });
  const r = await eleven('/v1/text-to-speech/' + id + '/with-timestamps?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: corps,
  }).catch(() => null);
  if (r && r.ok) {
    const d = await r.json();
    if (d && d.audio_base64) return { son: new Uint8Array(Buffer.from(d.audio_base64, 'base64')), alignement: d.alignment || d.normalized_alignment || null };
  } else if (r) await refus(r);
  const r2 = await eleven('/v1/text-to-speech/' + id + '?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'content-type': 'application/json', accept: 'audio/mpeg' }, body: corps,
  }).catch(() => null);
  if (!r2) throw new Error('ElevenLabs ne répond pas');
  if (!r2.ok) throw new Error(await refus(r2));
  return { son: new Uint8Array(await r2.arrayBuffer()), alignement: null };
}

/* ── LE TEXTE QUI SUIT LA VOIX ──
   Pour chaque mot du texte affiché, le moment où la voix le dit.
   ElevenLabs rend le moment de chaque signe du texte lu : chaque mot lu
   a donc son instant exact. Le texte affiché n'est pas tout à fait le
   texte lu (références et nombres écrits autrement, indications de jeu
   absentes, mise en forme) : chaque mot affiché est relié au mot lu qui
   lui répond, dans l'ordre (la plus longue suite de mots communs aux deux
   textes), et en prend l'instant ; un mot affiché que la voix ne dit pas
   tel quel prend un instant entre ses deux voisins reliés, et un mot lu
   qui n'est pas affiché ne sert à rien. Ainsi le texte suit la voix mot
   pour mot, sans décalage au fil du paragraphe. Sans les moments
   d'ElevenLabs, l'instant d'un mot s'estime d'après sa place dans le
   texte. Les mots se séparent aux espaces ordinaires et aux retours à la
   ligne, jamais aux espaces insécables : l'accueil découpe le texte de la
   même façon (pages/accueil.js). */
function paragraphes(t) {
  const out = [], re = /[^\n]+(?:\n(?![ \t]*\n)[^\n]*)*/g;
  let m;
  while ((m = re.exec(t))) {
    const brut = m[0], a = m.index + brut.length - brut.trimStart().length, texte = brut.trim();
    if (texte) out.push({ a, b: a + texte.length, texte });
  }
  return out;
}
const lettresDe = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
function tempsDesMots(texteLu, texteAffiche, alignement, duree) {
  const n = texteLu.length || 1;
  const al = alignement && Array.isArray(alignement.character_start_times_seconds) && alignement.character_start_times_seconds.length ? alignement.character_start_times_seconds : null;
  /* l'instant du signe i du texte lu ; si ElevenLabs a compté les signes
     autrement, la place se ramène à proportion */
  const moment = i => al ? al[Math.max(0, Math.min(al.length - 1, al.length === n ? i : Math.floor(i * al.length / n)))] : duree * i / n;
  /* les mots lus, sans les indications de jeu entre crochets */
  const lus = [];
  { const re = /\[[^\]\n]*\]|[^\s]+/g; let m;
    while ((m = re.exec(texteLu))) { if (m[0][0] === '[') continue; const l = lettresDe(m[0]); if (l) lus.push({ l, t: moment(m.index) }); } }
  /* les mots affichés, paragraphe par paragraphe */
  const vus = paragraphes(texteAffiche), tous = [];
  vus.forEach((p, k) => { const re = /[^ \t\r\n]+/g; let m; while ((m = re.exec(p.texte))) tous.push({ k, l: lettresDe(m[0]), pos: (p.a + m.index) / (texteAffiche.length || 1), t: null }); });
  if (al && lus.length && tous.length) {
    /* la plus longue suite commune, mot à mot */
    const A = tous.length, B = lus.length, L = new Uint16Array((A + 1) * (B + 1));
    for (let x = A - 1; x >= 0; x--) for (let y = B - 1; y >= 0; y--) {
      const c = x * (B + 1) + y;
      L[c] = tous[x].l && tous[x].l === lus[y].l ? L[c + B + 2] + 1 : Math.max(L[c + B + 1], L[c + 1]);
    }
    let x = 0, y = 0;
    while (x < A && y < B) {
      const c = x * (B + 1) + y;
      if (tous[x].l && tous[x].l === lus[y].l) { tous[x].t = lus[y].t; x++; y++; }
      else if (L[c + B + 1] >= L[c + 1]) x++;
      else y++;
    }
  }
  /* les mots sans répondant : entre leurs deux voisins reliés, à
     proportion de leur place ; sans aucun mot relié, d'après leur place */
  for (let x = 0; x < tous.length; x++) {
    if (tous[x].t != null) continue;
    let a = x - 1; while (a >= 0 && tous[a].t == null) a--;
    let b = x + 1; while (b < tous.length && tous[b].t == null) b++;
    const ta = a >= 0 ? tous[a].t : 0, tb = b < tous.length ? tous[b].t : (al ? moment(n - 1) : duree);
    const pa = a >= 0 ? tous[a].pos : 0, pb = b < tous.length ? tous[b].pos : 1;
    tous[x].t = a < 0 && b >= tous.length ? duree * tous[x].pos : ta + (tb - ta) * Math.max(0, Math.min(1, (tous[x].pos - pa) / ((pb - pa) || 1)));
  }
  return vus.map((p, k) => tous.filter(w => w.k === k).map(w => Math.round(w.t * 100) / 100));
}

/* ── LA FABRIQUE ── */
async function fabrique(jour, etat) {
  const reglages = (await litJson('reglages.json')) || {};
  if (reglages.pause) throw new Arret('pause');
  /* le jour d'une reprise après pause, seul le lendemain se prépare */
  if (reglages.reprise === jour) throw new Arret('reprise');
  /* un jour prolongé garde la méditation de la veille (meditation-horloge.mjs) */
  if (reglages.prolonge === jour) throw new Arret('reprise');
  let m = await litJson(jour + '.json');
  if (m && m.audio) return;
  if (!env('ELEVENLABS_API_KEY')) throw new Arret('cle-eleven');
  const essais = (await litJson('essais/' + jour + '.json')) || { texte: 0, voix: 0 };
  const c = await credits();
  /* sans lecture des crédits (clé sans le droit « User »), la longueur
     ordinaire ; la voix refusera d'elle-même si les crédits manquent */
  if (c) etat.credits = c;
  if (c && c.reste < SIGNES_PLANCHER) throw new Arret('credits-eleven');

  if (!m) {
    if (essais.texte >= ESSAIS) throw new Arret('erreur', essais.derniere || 'trois essais ont échoué');
    const plafond = c ? Math.min(SIGNES_MAX, Math.max(c.parJour, SIGNES_PLANCHER), c.reste) : SIGNES_MAX;
    const journal = (await litJson('journal.json')) || { meditations: [] };
    let r;
    try { r = await ecrisMeditation(jour, journal.meditations.filter(x => x.date < jour), plafond); }
    catch (e) {
      if (!(e instanceof Arret)) { essais.texte++; essais.derniere = String(e.message || e); await ecritJson('essais/' + jour + '.json', essais); }
      throw e;
    }
    m = {
      date: jour,
      titre: typo(r.titre.trim()),
      sujet: typo(r.sujet.trim()),
      resume: typo(r.resume.trim()),
      texte: typo(r.texte_ecrit.trim()),
      texteLu: r.texte_lu.trim(),
      audio: false,
      duree: 0,
      modele: MODELE,
    };
    await ecritJson(jour + '.json', m);
    etat.ecrite = true;
  }

  if (c && c.reste < m.texteLu.length) throw new Arret('credits-eleven');
  if (essais.voix >= ESSAIS) throw new Arret('erreur', essais.derniere || 'trois essais ont échoué');
  let lu;
  try { lu = await lis(m.texteLu); }
  catch (e) {
    if (!(e instanceof Arret)) { essais.voix++; essais.derniere = String(e.message || e); await ecritJson('essais/' + jour + '.json', essais); }
    throw e;
  }
  const r = await demande('PUT', DOSSIER + jour + '.mp3', { entetes: { 'content-type': 'audio/mpeg' }, corps: lu.son });
  if (!r.ok) throw new Error('coffre ' + r.status + ' (voix)');
  m.audio = true;
  /* 128 kbit/s : 16 000 octets par seconde */
  m.duree = Math.round(lu.son.length / 16000);
  m.temps = tempsDesMots(m.texteLu, m.texte, lu.alignement, m.duree);
  m.voix = VOIX + ' · ' + MODELE_VOIX;
  await ecritJson(jour + '.json', m);
  /* la méditation paraît : elle entre au journal */
  const journal = (await litJson('journal.json')) || { meditations: [] };
  journal.meditations = journal.meditations.filter(x => x.date !== jour)
    .concat([{ date: jour, titre: m.titre, sujet: m.sujet, resume: m.resume, duree: m.duree }])
    .sort((a, b) => a.date.localeCompare(b.date));
  await ecritJson('journal.json', journal);
  if (c) etat.credits = Object.assign({}, c, { reste: Math.max(0, c.reste - m.texteLu.length) });
}

export default async (req) => {
  const cleApi = env('ANTHROPIC_API_KEY');
  const c = await req.json().catch(() => ({}));
  const jour = c && c.jour;
  /* seule l'horloge met la fabrique en route, pour aujourd'hui ou demain */
  const auj = jourDe();
  if (!cleApi || !jourValide(jour) || (jour !== auj && jour !== lendemain(auj))) return;
  if ((req.headers.get('x-lumen-jeton') || '') !== await jetonFabrique(cleApi, jour)) return;
  const etat = { jour, quand: new Date().toISOString(), raison: 'ok' };
  try {
    await fabrique(jour, etat);
  } catch (e) {
    if (e instanceof Arret) { etat.raison = e.raison; if (e.detail) etat.detail = e.detail; }
    else { etat.raison = 'erreur'; etat.detail = String(e && e.message || e).slice(0, 300); }
  }
  console.log('Méditation du ' + jour + ' : ' + etat.raison + (etat.detail ? ' (' + etat.detail + ')' : ''));
  await ecritJson('etat.json', etat).catch(() => {});
  /* le bilan de l'API, à côté de ceux des tâches du soir
     (documentation/tache-du-soir.md) : quand elle a écrit la méditation
     elle-même, ou quand elle s'est arrêtée ; lire seulement la voix d'une
     méditation préparée par une tâche ne change pas de plume */
  if (etat.ecrite || etat.raison !== 'ok') {
    const phrase = etat.raison === 'ok' ? 'écrite par l’API' : 'arrêt : ' + etat.raison + (etat.detail ? ' (' + etat.detail + ')' : '');
    await ecritJson('bilans/' + jour + '-api-meditation.json', { jour, qui: 'api', quand: etat.quand, meditation: phrase }).catch(() => {});
  }
};

export const config = { background: true, path: '/api/meditation-fabrique' };
