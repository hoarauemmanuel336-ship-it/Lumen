/* ============================================================
   LUMEN : l'analyse des références bibliques (« Matthieu 7:6-8 »)
   LA RECHERCHE EST UNE SEULE ET MÊME CHOSE PARTOUT (Emmanuel : « c'est
   censé être la même chose, le même fonctionnement »). Ce fichier est
   l'unique source de cette analyse. La fabrication le pose, à la place de la
   marque LV_REFERENCES, dans la page Bible (pages/bible.html, sa loupe), dans
   l'onglet Bible (racine/bible-panneau.js, « Aller à ») et dans la loupe de
   la barre du haut (fabrication/build-bi.js). Elle s'arrête si une marque
   manque, et relit d'abord les exemples d'essais/references.js.
   Ce que chaque page garde à elle est la façon d'afficher le résultat.
   ============================================================ */
var REF_ALIAS = {
  'genese':['gn','gen'],'exode':['ex','exo'],'levitique':['lv','lev'],'nombres':['nb','nbr','num'],'deuteronome':['dt','deut'],
  'josue':['jos'],'juges':['jg','jug'],'ruth':['rt'],
  '1-samuel':['1s','1sam','1sm'],'2-samuel':['2s','2sam','2sm'],'1-rois':['1r','1roi'],'2-rois':['2r','2roi'],
  '1-chroniques':['1ch','1chr','1par'],'2-chroniques':['2ch','2chr','2par'],'esdras':['esd'],'nehemie':['ne','neh'],
  'tobie':['tb','tob'],'judith':['jdt'],'esther':['est'],'1-maccabees':['1m','1ma','1mac','1macc'],'2-maccabees':['2m','2ma','2mac','2macc'],
  'job':['jb'],'psaumes':['ps','psaume'],'proverbes':['pr','prv','prov'],'ecclesiaste':['qo','eccl','qohelet'],
  'cantique-des-cantiques':['ct','cant','cantique','cantiques'],'sagesse':['sg','sag'],'ecclesiastique':['si','sir','siracide','eccli','ecclesiastique'],
  'isaie':['is','isa','esaie'],'jeremie':['jr','jer'],'lamentations':['lm','lam'],'baruch':['ba','bar'],'ezechiel':['ez','eze'],'daniel':['dn','dan'],
  'osee':['os'],'joel':['jl'],'amos':['am'],'abdias':['ab','abd'],'jonas':['jon'],'michee':['mi','mich'],'nahum':['na','nah'],
  'habacuc':['ha','hab'],'sophonie':['so','soph'],'aggee':['ag','agg'],'zacharie':['za','zac'],'malachie':['ml','mal'],
  'matthieu':['mt','mat','matt'],'marc':['mc'],'luc':['lc'],'jean':['jn'],'actes':['ac','act'],
  'romains':['rm','rom'],'1-corinthiens':['1co','1cor'],'2-corinthiens':['2co','2cor'],'galates':['ga','gal'],
  'ephesiens':['ep','eph'],'philippiens':['ph','phil','php'],'colossiens':['col'],
  '1-thessaloniciens':['1th','1thes','1thess'],'2-thessaloniciens':['2th','2thes','2thess'],
  '1-timothee':['1tm','1tim'],'2-timothee':['2tm','2tim'],'tite':['tt','tit'],'philemon':['phm','phlm'],'hebreux':['he','heb'],
  'jacques':['jc','jac'],'1-pierre':['1p','1pi'],'2-pierre':['2p','2pi'],'1-jean':['1jn'],'2-jean':['2jn'],'3-jean':['3jn'],
  'jude':['jud'],'apocalypse':['ap','apc','apoc']
};
/* noms alternatifs selon les traditions et noms anglais, additifs */
(function(){
  var X = {
    'josue':['joshua','josh'],'juges':['judg','jdg'],
    '1-samuel':['1samuel'],'2-samuel':['2samuel'],
    '1-rois':['3rois','3r','3kings'],'2-rois':['4rois','4r','4kings'],
    '1-chroniques':['1chronicles','1chron','1paralipomenes'],'2-chroniques':['2chronicles','2chron','2paralipomenes'],
    'esdras':['ezra','1esdras'],'nehemie':['nehemiah','nehemias','2esdras','neemie'],'tobie':['tobit'],
    'psaumes':['psalm','pss'],
    'ecclesiaste':['qoheleth','coheleth','eccles'],
    'cantique-des-cantiques':['songofsongs','songofsolomon','canticles','canticleofcanticles'],
    'ecclesiastique':['sirach','bensira','sirac','ecclus'],
    'sagesse':['wisdom','wis','sagessedesalomon','wisdomofsolomon'],
    'isaie':['isaiah'],'jeremie':['jeremiah'],
    'lamentations':['threnes','lamentationsdejeremie'],
    'ezechiel':['ezekiel','ezek'],
    'osee':['hosea','hos'],'abdias':['obadiah','obad'],'jonas':['jonah'],'michee':['micah','mic'],
    'habacuc':['habakkuk'],'sophonie':['zephaniah','zeph'],'aggee':['haggai','hag'],
    'zacharie':['zechariah','zech'],'malachie':['malachi'],
    '1-maccabees':['1maccabees'],'2-maccabees':['2maccabees'],
    'matthieu':['matthew'],'marc':['mk'],'luc':['lk'],'actes':['actsoftheapostles','actesdesapotres'],
    '1-thessaloniciens':['1thessalonians'],'2-thessaloniciens':['2thessalonians'],
    '1-timothee':['1timothy'],'2-timothee':['2timothy'],
    'jacques':['jas'],'1-pierre':['1peter','1pet'],'2-pierre':['2peter','2pet'],
    '1-jean':['1john'],'2-jean':['2john'],'3-jean':['3john'],
    'apocalypse':['revelation','rev','revelations','apocalypsedejean']
  };
  Object.keys(X).forEach(function(k){ REF_ALIAS[k] = (REF_ALIAS[k] || []).concat(X[k]); });
})();
/* ── Fautes de frappe et façons de dire ──
   Avant d'analyser une référence, on ramène les façons courantes de la
   dire à la forme attendue : « saint », « évangile de », « lettre aux »,
   « livre des » s'effacent ; « première », « deuxième », « I », « II »
   deviennent 1, 2, 3 ; un chiffre collé au nom (« jean3:16 ») en est
   détaché. Puis, quand un nom n'est reconnu ni tel quel ni par son début,
   on cherche le livre le plus proche à une ou quelques lettres près
   (« mathieu », « apocalipse », « marcs »), seulement s'il est seul à
   être aussi proche : dans le doute, on ne devine pas. */
function refPrepare(s){
  s = ' ' + String(s).replace(/[\u2019\u0060]/g, "'") + ' ';
  s = s.replace(/\s(?:evangiles?|livres?|lettres?|epitres?)\s+(?:selon\s|de\s|des\s|du\s|aux\s|a\s|d')?/g, ' ');
  s = s.replace(/\s(?:selon\s+)?(?:saint|sainte|st|ste)\s/g, ' ');
  s = s.replace(/^\s*(?:premiere|premier|1ere|1re|1er|i)\s+/, ' 1 ')
       .replace(/^\s*(?:deuxieme|seconde|second|2eme|2e|ii)\s+/, ' 2 ')
       .replace(/^\s*(?:troisieme|3eme|3e|iii)\s+/, ' 3 ');
  s = s.replace(/([a-z])(\d)/g, '$1 $2');
  return s.replace(/\s+/g, ' ').trim();
}
function refDistance(a, b){
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (j = 0; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
    var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function refChiffre(x){ return /^\d/.test(x) ? x.charAt(0) : ''; }
/* cles : [nom ou abréviation, livre] ; noms : [nom complet, livre] */
function refApproche(t, cles, noms){
  var seuil = t.length < 4 ? 0 : t.length < 7 ? 1 : t.length < 9 ? 2 : 3;
  if (!seuil) return null;
  var c0 = refChiffre(t), meil = [], min = 99;
  function essaie(k, val){
    if (k.length < 3 || refChiffre(k) !== c0) return;
    var d = refDistance(t, k);
    if (d < min) { min = d; meil = [val]; }
    else if (d === min && meil.indexOf(val) < 0) meil.push(val);
  }
  cles.forEach(function(p){ essaie(p[0], p[1]); });
  if (t.length >= 5) noms.forEach(function(p){ if (p[0].length > t.length) essaie(p[0].slice(0, t.length), p[1]); });
  return (meil.length === 1 && min <= seuil) ? meil[0] : null;
}
/* ── Plusieurs références dans une seule saisie ──
   Le point-virgule sépare les chapitres, la virgule les versets, comme
   dans l'usage : « Jean 3:16 ; Romains 8:28 », « Jean 3:16 ; 4:2 » (le
   livre reste le même), « Jean 3:16, 18, 20-22 » (le chapitre aussi).
   Une virgule suivie d'un nom de livre ouvre une autre référence ; une
   virgule entre un chapitre et un verset (« Proverbes 3,5 ») reste la
   référence d'un verset. L'écriture française des références est lue aussi :
   la virgule entre chapitre et versets, puis le point entre les versets
   (« Jn 3, 16-18.21 », « Jn 3,16, 18 ; 4,1 »). Chaque morceau est rendu
   complet, livre compris. */
function refDecoupe(txt){
  var gros = String(txt || '').split(/\s*;\s*|,(?=\s*[1-4]?\s*[a-zA-ZÀ-ɏ])/);
  var out = [], livre = '', chap = '';
  var nu = /^\d{1,3}(?:\s*[:.,]\s*\d{1,3})?(?:\s*[-–]\s*\d{1,3})?$/;
  function retient(p){
    if (/[a-zA-ZÀ-ɏ]/.test(p)) livre = p.replace(/\s*\d{1,3}(?:(?:\s*[:.,]\s*|\s+)\d{1,3})?(?:\s*[-–]\s*\d{1,3})?\s*$/, '');
    var m = p.match(/(\d{1,3})(?:(?:\s*[:.,]\s*|\s+)\d{1,3}(?:\s*[-–]\s*\d{1,3})?)?\s*$/);
    chap = m ? m[1] : '';
    out.push(p);
  }
  gros.forEach(function(g, gi){
    g = g.trim(); if (!g) return;
    g = g.replace(/(\d\s*,\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?)((?:\s*\.\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?)+)\s*$/, function(_, a, b){ return a + b.replace(/\s*\.\s*/g, ', '); });
    var reste = [];
    var m = g.match(/^(.*?\d(?:\s*[:.,]\s*|\s+)\d{1,3}(?:\s*[-–]\s*\d{1,3})?)\s*,\s*(\d.*)$/);
    if (m) { g = m[1]; reste = m[2].split(/\s*,\s*/); }
    retient((gi > 0 && livre && nu.test(g)) ? livre + ' ' + g : g);
    reste.forEach(function(r){
      r = r.trim(); if (!r || !livre) return;
      retient(/[:.]/.test(r) ? livre + ' ' + r : livre + ' ' + chap + ':' + r);
    });
  });
  return out;
}
function refNorm(s){
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
}
/* L'analyse, une fois la liste des livres connue : [{ nom, slug, nch }].
   analyse(« Jean 3:16-18 ») rend { slug, ch, v1, v2 } (0 pour ce qui n'est
   pas dit), ou null quand la référence n'est pas reconnue. */
function lvReferences(livres){
  var dico = {}, parSlug = {};
  livres.forEach(function(l){
    parSlug[l.slug] = l;
    dico[refNorm(l.nom)] = l.slug;
    dico[refNorm(l.slug)] = l.slug;
    (REF_ALIAS[l.slug] || []).forEach(function(a){ dico[refNorm(a)] = l.slug; });
  });
  function livre(mot){
    var t = refNorm(mot);
    if (!t) return null;
    if (dico[t]) return dico[t];
    var arts = ['les','le','la','l','the'];
    for (var ai = 0; ai < arts.length; ai++) {
      if (t.indexOf(arts[ai]) === 0) {
        var t2 = t.slice(arts[ai].length);
        if (t2.length >= 2 && dico[t2]) return dico[t2];
      }
    }
    var cands = [];
    livres.forEach(function(l){ if (refNorm(l.nom).indexOf(t) === 0) cands.push(l.slug); });
    if (cands.length) return (cands.length === 1 && t.length >= 2) ? cands[0] : null;
    return refApproche(t,
      Object.keys(dico).map(function(k){ return [k, dico[k]]; }),
      livres.map(function(l){ return [refNorm(l.nom), l.slug]; }));
  }
  function analyse(txt){
    var s = String(txt || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/\s+/g,' ').trim();
    s = refPrepare(s);
    if (!s) return null;
    var m = s.match(/^([1-4]?\s*[a-z']+(?:[ -][a-z']+)*)(?:\s+(\d{1,3})(?:(?:\s*[:,.]\s*|\s+)(\d{1,3})(?:\s*[-\u2013a]\s*(\d{1,3}))?)?)?$/);
    if (!m) return null;
    var slug = livre(m[1]);
    if (!slug) return null;
    var nch = parSlug[slug].nch;
    var ch = m[2] ? parseInt(m[2], 10) : 0;
    var v1 = m[3] ? parseInt(m[3], 10) : 0;
    var v2 = m[4] ? parseInt(m[4], 10) : v1;
    /* un chapitre ou un verset 0 n'existe pas */
    if ((m[2] && !ch) || (m[3] && !v1) || (m[4] && !v2)) return null;
    /* un livre d'un seul chapitre : « Jude 3 » est le verset 3 */
    if (ch && nch === 1 && !v1) { v1 = ch; v2 = ch; ch = 1; }
    if (ch && ch > nch) return null;
    if (v2 < v1) { var t2 = v1; v1 = v2; v2 = t2; }
    return { slug: slug, ch: ch, v1: v1, v2: v2 };
  }
  return { livre: livre, analyse: analyse };
}
