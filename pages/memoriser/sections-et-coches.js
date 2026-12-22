/* ── SECTIONS ──
   Une section range des catégories, elle ne contient aucun verset et ne
   touche à aucun identifiant de progression : c'est un pur classement.
   La vérité est S.sections (l'ordre) + S.catSec (catId -> sectionId) ;
   une catégorie sans entrée, ou rangée dans une section disparue, tombe
   d'elle-même dans « Hors section ». */
const secDe=catId=>{const b=blocDe(catId);if(b)return b;const s=S.catSec[catId];return s&&S.sections.some(x=>x.id===s)?s:null;};
/* Une catégorie de base appartient à la section de son bloc du parcours
   (« base:<bloc> »), que le site fixe : elle n'entre pas dans les sections
   d'Emmanuel, qui restent celles de « Mes versets ». */
function blocDe(catId){const c=PRE.find(x=>x.id===catId);return c?'base:'+(c.bloc||''):null;}
function groupesBase(){
  const g=[];
  catsMode().filter(c=>c.base).forEach(c=>{
    const id='base:'+(c.bloc||'');let x=g.find(y=>y.sec.id===id);
    if(!x){x={sec:{id:id,name:c.bloc||'Versets de base',base:true},cats:[]};g.push(x);}
    x.cats.push(c);
  });
  return g;
}
/* Sections et catégories arrivent repliées (Emmanuel : « replié de base ») :
   ce qu'on déplie le reste le temps de la visite, et rien n'est gardé sur
   l'appareil. L'ancienne mémoire des sections dépliées est effacée. */
const secOuverte=id=>S.secOpen[id]===true;
function secOpenLit(){try{localStorage.removeItem('lv_memo_sec');}catch(e){}}
function groupesCats(){
  const all=effectiveCats().filter(c=>!c.base), g=[];
  /* une section vide reste visible : celle qu'on vient de créer ne doit
     pas disparaître aussitôt */
  S.sections.forEach(s=>g.push({sec:s,cats:all.filter(c=>secDe(c.id)===s.id)}));
  const libres=all.filter(c=>!secDe(c.id));
  if(libres.length)g.push({sec:null,cats:libres});
  return g;
}
/* Le tirage ne voit que l'onglet courant : c'est là qu'est la séparation
   des deux séries. Les propositions fausses sont tirées du même vivier.
   Un verset présent dans plusieurs catégories choisies n'entre qu'une fois
   dans le tirage : c'est le même verset, sa progression est partagée. */
function allItems(){const out=[],vus={};catsMode().filter(c=>S.soloCat?c.id===S.soloCat:(S.soloSec?secDe(c.id)===S.soloSec:true)).forEach(c=>{c.verses.forEach(v=>{if(!vActif(c,v,S.soloCat===c.id))return;const k=cleVerset(v);if(vus[k])return;vus[k]=1;out.push({...v,catId:c.id});});});return out;}
function syncSelCats(){S.selCats=effectiveCats().filter(c=>c.verses.length&&c.verses.every(v=>vActif(c,v))).map(c=>c.id);}
/* ── DEUX NIVEAUX DE COCHE ──
   (Emmanuel : cocher une catégorie « désactive ceux qu'on a cochés sans
   décocher les versets », avec de quoi tout cocher ou tout décocher à
   part.) Un verset entre dans les séries s'il est coché (offV) et si sa
   catégorie est active (offC). La coche de la catégorie fait tout cocher
   ou tout décocher ; tant qu'elle est éteinte, ses versets ne paraissent
   pas cochés, et en cocher un l'allume avec ce seul verset. Lancer
   une catégorie seule (▷) passe outre son interrupteur, pas les coches. */
/* la coche d'un verset se garde thème par thème : un même verset présent
   dans plusieurs thèmes (même identifiant, progression partagée) se coche
   dans l'un sans se cocher dans les autres (Emmanuel) */
function kv(c,v){return c.id+'|'+v.id;}
/* les coches enregistrées avant, verset par verset, valent pour chacun de
   ses thèmes */
function offVParTheme(){
  const anc=Object.keys(S.offV).filter(k=>k.indexOf('|')<0); if(!anc.length)return;
  anc.forEach(k=>delete S.offV[k]);
  effectiveCats().forEach(c=>c.verses.forEach(v=>{if(anc.indexOf(v.id)>=0)S.offV[kv(c,v)]=1;}));
}
function vActif(c,v,sansCat){
  if(S.offV[kv(c,v)])return false;
  return !!sansCat||!S.offC[c.id];
}
// clone profond de la version effective d'une catégorie de base, pour la rendre éditable
function baseClone(catId){const e=effectiveCats().find(c=>c.id===catId);return{name:JSON.parse(JSON.stringify(e.name)),verses:JSON.parse(JSON.stringify(e.verses))};}
function editBase(catId,fn){const c=S.baseEdits[catId]||baseClone(catId);fn(c);S.baseEdits[catId]=c;saveBaseEdits();}
function isBase(catId){return PRE.some(c=>c.id===catId);}

// ════════ ALGORITHME (trois couleurs, série infinie) ════════
/* ── TROIS COULEURS, SANS ÉCHÉANCE ──
   Rouge (à apprendre), jaune (à peu près su), vert (su). Aucune échéance ni
   délai : l'exercice est une série infinie. Chaque verset porte :
     p.k   sa couleur : 'r', 'a' (ambre, le jaune) ou 'v'
     p.t   la dernière fois qu'il a été vu
     p.v   le compteur d'expositions (départage)
     p.s   la mise à l'écart courte, dans la séance seule
   Un profil plus ancien (champs box, n, c, j, d) est lu par sa boîte : 0-1
   rouge, 2-3 jaune, 4 et plus vert ; ces champs s'effacent à la première
   écriture.

   LA COULEUR N'APPARTIENT QU'À EMMANUEL. « Ça c'est à moi de
   sélectionner, pas à l'algo » (Emmanuel). Un choix multiple mesure la
   reconnaissance, pas le souvenir (« je peux très bien choisir la bonne
   réponse tout en étant sur rouge ou jaune ») : une bonne réponse ne change
   donc rien, et une erreur ne fait pas non plus baisser la couleur. Seule la
   pastille la change ; aucun frein ni pâlissement automatique ne juge à sa
   place.

   LA PASTILLE ALLUMÉE EST LA COULEUR DU VERSET, la même dans les deux sens
   de question. La toucher pose cette couleur, et le verset change de groupe
   sur-le-champ. Ne pas la toucher laisse la couleur, erreur comprise. Une
   erreur ou un rouge posé font revenir le verset trois questions plus loin.

   LE TIRAGE est automatique : la cadence jaune, jaune, rouge, jaune, rouge,
   vert ; les groupes arrêtés au départ de la séance ; chacun son tour dans
   un groupe. Le vert revient toutes les six questions, et un verset neuf ne
   bloque jamais un ancien. Un verset répondu attend quatre autres questions
   avant de revenir ; s'il manque de quoi remplir une place, elle va au vert. */
/* ── L'HEURE VIENT DU SERVEUR ──
   La date d'un passage (p.t) se prend sur l'heure du serveur qui sert la
   page (en-tête « Date » d'une requête HEAD), pour qu'une horloge d'appareil
   fausse ne dérègle pas l'ordre des versets. Hors ligne, l'horloge de
   l'appareil sert. */
let DECALAGE=0;
const maintenant=()=>Date.now()+DECALAGE;
async function caleHorloge(){
  try{
    const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store'});
    const d=r&&r.headers&&r.headers.get('date'); if(!d)return;
    const t=Date.parse(d); if(isNaN(t))return;
    const ecart=t-Date.now();
    DECALAGE=Math.abs(ecart)>60000?ecart:0;
  }catch(_){}
}
const couleurValide=k=>k==='r'||k==='a'||k==='v';
/* la couleur écrite d'un verset, ancien profil compris */
function couleurBrute(p){
  if(!p)return null;
  if(couleurValide(p.k))return p.k;
  if(p.box!=null){ const b=Math.floor(+p.box)||0; return b<=1?'r':b<=3?'a':'v'; }
  return null;
}
/* la pastille à allumer pour un verset : sa couleur, rouge pour un verset
   encore jamais fait (Emmanuel : « mets directement du rouge ») */
const rapDe=id=>levelOf(id);
const vuLe=id=>{const p=S.progress[id];if(!p||!p.t)return 0;const t=Date.parse(p.t);return isNaN(t)?0:Math.min(t,maintenant());};
function retenu(id){const p=S.progress[id];return !!(p&&p.s&&S.step<p.s);}
/* la couleur d'un verset : celle qu'Emmanuel lui a donnée, rouge à défaut */
function levelOf(id){ return couleurBrute(S.progress[id])||'r'; }
/* le poids d'une couleur pour le pourcentage d'une catégorie : rouge 0, jaune 1, vert 2 */
const POIDS={r:0,a:1,v:2};
const NIVEAU_ACQUIS=2;
const niveauEffectif=id=>POIDS[levelOf(id)];
/* un verset « EN JEU » a déjà été répondu au moins une fois */
const enJeu=id=>{const p=S.progress[id];return !!(p&&p.t);};
const vuesOf=id=>(S.progress[id]||{}).v||0;

function answer(id,ok,rap){
  const p=S.progress[id]||{};
  const ms=maintenant();
  p.v=(p.v||0)+1;
  const premiereFois=!p.t;
  let k=premiereFois?null:(couleurBrute(p)||'r');
  /* rap : la couleur TOUCHÉE à cette question, ou rien si la pastille
     allumée n'a pas été touchée (voir pick) */
  const declare=couleurValide(rap)?rap:null;
  if(premiereFois){
    /* la première couleur est le point de départ ; sans couleur (repli), le
       verset part rouge et repasse une fois dans la séance */
    k=declare||'r';
    if(!declare||declare==='r')p.s=S.step+5; else delete p.s;
  } else if(declare){
    /* une pastille touchée pose la couleur ; le rouge revient trois
       questions plus loin */
    k=declare;
    if(declare==='r')p.s=S.step+3; else delete p.s;
  } else if(!ok){
    /* une erreur garde la couleur ; le verset revient seulement trois
       questions plus loin */
    p.s=S.step+3;
  } else {
    /* une bonne réponse ne prouve rien : la couleur reste */
    delete p.s;
  }
  p.k=k;
  delete p.box; delete p.n; delete p.c; delete p.due; delete p.r; delete p.j; delete p.d;   // les champs d'un profil ancien
  /* ta parole déplace le verset dans son groupe sur-le-champ, sans attendre
     la séance suivante */
  if(S.grp&&declare){
    S.grp[id]=(k==='a')?'j':k;
    /* retombé au rouge : il entre dans la fenêtre des rouges tout de suite */
    if(k==='r'){ S.fenR=S.fenR||[]; if(!S.fenR.includes(id))S.fenR.push(id); }
  }
  p.t=new Date(ms).toISOString();
  S.vuAu=S.vuAu||{}; S.vuAu[id]=S.step;
  S.progress[id]=p; S.step++; marqueSale(id);
  propageProg(id);
}
