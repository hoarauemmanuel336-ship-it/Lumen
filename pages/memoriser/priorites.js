/* ── L'ORDRE DES PRIORITÉS ──
   « C'est très simple : priorité à ce qu'on connaît moyennement, puis à ce
   qu'on ne maîtrise pas, et ensuite à ce qu'on maîtrise. » Et : « répéter,
   c'est comme ça qu'on apprend. » (Emmanuel)
   Trois groupes, réglés sur la couleur affichée : le JAUNE (ce qu'on connaît
   moyennement), le ROUGE et le NEUF (ce qu'on ne maîtrise pas), le VERT (ce
   qu'on maîtrise). Ils passent selon une cadence fixe de SIX tirages : trois
   jaunes, deux rouges, un vert (« mets un vert tous les six »). Un groupe
   vide cède sa place (voir nextItem) ; s'il ne reste que du vert, tout lui
   revient.
   À l'intérieur d'un groupe : ce que la séance n'a pas encore montré, du
   plus faible au plus solide ; puis le plus anciennement vu. Rien n'est
   limité à un passage par séance : un jaune revient autant que son tour le
   ramène, à quatre questions d'écart au moins (voir ECART_MIN), et une bonne réponse n'abaisse rien (voir answer).
   Un verset neuf, jamais vu, appartient au rouge : c'est ce qu'on ne
   maîtrise pas, par définition. */
const TOUR=['j','j','r','j','r','v'];
/* dérivé de la couleur affichée, pour que les deux ne divergent jamais */
const GROUPE_DE=id=>{const l=levelOf(id);return l==='a'?'j':l;};
/* ── LES ROUGES PAR PETITE FENÊTRE (Emmanuel) ──
   « Quand on coche beaucoup de trucs nouveaux d'un coup, que tout est rouge,
   tous sont à égalité dans le nombre de fois qu'ils passent. On apprend par
   la répétition : il faudrait que l'algorithme se concentre sur des rouges
   et mette d'autres rouges en attente. »
   Le rouge ne tourne donc pas sur TOUS ses versets, mais sur une fenêtre de
   FENETRE_ROUGE versets. Les autres attendent. Une place se libère quand un
   verset de la fenêtre quitte le rouge (pastille jaune ou verte) : le rouge
   suivant entre aussitôt. Pour entrer, les rouges déjà travaillés passent
   avant les neufs, le plus récemment vu d'abord, pour reprendre d'une séance
   à l'autre ceux qu'on était en train d'apprendre ; les neufs entrent dans
   l'ordre de la liste. Un verset posé rouge pendant la séance rejoint la
   fenêtre sur-le-champ, même pleine : il doit revenir. */
const FENETRE_ROUGE=5;
function fenetreRouge(items,grpDe){
  const rouges={}; items.forEach(i=>{if(grpDe(i)==='r')rouges[i.id]=1;});
  S.fenR=(S.fenR||[]).filter(id=>rouges[id]);
  if(S.fenR.length<FENETRE_ROUGE){
    const dedans={}; S.fenR.forEach(id=>dedans[id]=1);
    const vus=[], neufs=[];
    items.forEach(i=>{ if(!rouges[i.id]||dedans[i.id])return; (enJeu(i.id)?vus:neufs).push(i.id); });
    vus.sort((a,b)=>(vuLe(b)-vuLe(a))||(vuesOf(b)-vuesOf(a)));
    vus.concat(neufs).slice(0,FENETRE_ROUGE-S.fenR.length).forEach(id=>S.fenR.push(id));
  }
  const fen={}; S.fenR.forEach(id=>fen[id]=1);
  return fen;
}
/* ── UN ÉCART ENTRE DEUX PASSAGES ──
   « On apprend par la répétition », mais pas coup sur coup : un verset
   répondu revient au plus tôt après ECART_MIN autres questions. Avec peu
   de jaunes et de rouges, leurs places en trop vont donc au vert au lieu
   de les faire tourner en boucle ; avec beaucoup, rien ne change. Un
   verset manqué ou posé rouge garde son retour plus rapide (voir answer). */
const ECART_MIN=4;
function tropRecent(id){
  const n=S.vuAu&&S.vuAu[id];
  if(n==null||(S.progress[id]||{}).s!=null)return false;
  return S.step-n<=ECART_MIN;
}
function nextItem(){
  const items=allItems(); if(!items.length)return null;
  let pool=items.filter(i=>i.id!==S.lastId); if(!pool.length)pool=items;
  const espaces=pool.filter(i=>!tropRecent(i.id)); if(espaces.length)pool=espaces;
  let libres=pool.filter(i=>!retenu(i.id)); if(!libres.length)libres=pool;
  const debut=S.debut||0;
  /* le vrai besoin, dans un groupe, est ce que la séance n'a pas encore
     montré */
  const inedit=i=>vuLe(i.id)<debut;
  const g={j:[],r:[],v:[]};
  const grpDe=i=>(S.grp&&S.grp[i.id])||(enJeu(i.id)?GROUPE_DE(i.id):'r');
  const fen=fenetreRouge(items,grpDe);
  const range=(dest,i)=>{const x=grpDe(i); if(x==='r'&&!fen[i.id])return; dest[x].push(i);};
  libres.forEach(i=>range(g,i));
  /* Les mêmes groupes SANS la mise à l'écart courte : un verset qu'on vient
     de poser en est écarté trois questions, et cette réserve ne doit pas
     faire passer sa place au vert (voir plus bas). */
  const gp={j:[],r:[],v:[]};
  pool.forEach(i=>range(gp,i));
  /* le tour : la lettre du moment, puis la suivante dans l'ordre des
     priorités si le groupe est vide */
  const k=(S.tour||0)%TOUR.length; S.tour=k+1;
  const ordre=['j','r','v'];
  let choix=TOUR[k], src=g;
  if(!g[choix].length){
    /* ── LA PLACE DE L'APPRENTISSAGE RESTE À L'APPRENTISSAGE ──
       Un verset qu'on vient de poser est écarté trois questions : avec peu
       de jaunes et de rouges, tous peuvent être « en réserve » à leur propre
       tour, et la place tomberait au vert. Une place de jaune ou de rouge
       cherche donc l'autre groupe d'apprentissage, PUIS ces mêmes groupes en
       réserve, et ne va au vert qu'en dernier, quand il n'y a vraiment plus
       rien à apprendre. La réserve est un confort de lecture, pas une règle. */
    const prio=(choix==='v')?['v','j','r']:[choix,choix==='j'?'r':'j'];
    let t=prio.find(x=>g[x].length);
    if(!t){ t=prio.find(x=>gp[x].length); if(t)src=gp; }
    if(!t){ t=ordre.find(x=>g[x].length); }
    if(!t){ t=ordre.find(x=>gp[x].length); if(t)src=gp; }
    choix=t;
  }
  /* ── UNE RÉPÉTITION NE PASSE PAS DEVANT UN VRAI BESOIN ──
     Quand le jaune n'a plus rien d'inédit à offrir (seulement des
     répétitions de la séance) et que le rouge a des versets pas encore
     montrés, la place va au rouge ; et l'inverse. Le vert n'est pas
     concerné. Sans cela, le tirage peut tourner en répétitions pendant que
     des versets neufs ne sont jamais posés. Ce que la séance n'a pas encore
     montré passe avant ce qu'on vient de revoir. */
  const besoin=x=>src[x].some(inedit);
  if(choix!=='v'&&!besoin(choix)){ const autre=choix==='j'?'r':'j'; if(src[autre].length&&besoin(autre))choix=autre; }
  const vivier=src[choix];
  /* ── DANS UN GROUPE, CHACUN SON TOUR ──
     D'abord ce que la séance n'a pas encore montré, du plus faible au plus
     solide ; puis, parmi ce qui a déjà été montré, LE PLUS ANCIENNEMENT VU,
     le niveau ne départageant que les égaux. Ainsi le verset le plus faible
     ne reprend pas chaque place du groupe : le groupe tourne, et chacun de
     ses versets repasse plusieurs fois par séance. */
  const tri=vivier.slice().sort((a,b)=>{
    const sa=inedit(a)?0:1,sb=inedit(b)?0:1;if(sa!==sb)return sa-sb;
    const na=niveauEffectif(a.id),nb=niveauEffectif(b.id);
    if(sa===0){ if(na!==nb)return na-nb; return vuLe(a.id)-vuLe(b.id); }
    const va=vuLe(a.id),vb=vuLe(b.id);if(va!==vb)return va-vb;
    return na-nb;
  });
  const t0=vuLe(tri[0].id), l0=niveauEffectif(tri[0].id);
  const memeAge=tri.filter(i=>vuLe(i.id)===t0&&niveauEffectif(i.id)===l0);
  return memeAge[0|Math.random()*memeAge.length];
}
/* Les propositions doivent être DISCERNABLES. Un même verset peut vivre dans
   deux catégories sous deux identifiants, et deux versets peuvent partager
   une référence : trier sur l'identifiant seul laisserait passer deux
   boutons identiques dont un seul compte juste. On écarte donc sur le
   LIBELLÉ RÉELLEMENT AFFICHÉ, qui dépend du sens de la question. */
function libelleOpt(o,qMode){const d=o.fr||{};return((qMode==='vr'?d.ref:d.text)||'').trim().toLowerCase();}
/* ── DEUX VERSETS AU MÊME LIBELLÉ ──
   Deux versets peuvent porter la même référence, ou le même texte : posé en
   question, ce libellé rendrait justes plusieurs propositions. Une option
   n'est donc retenue que si elle ne partage pas ce qui est affiché en
   question : sa réponse doit être la seule juste. */
function libelleQuestion(o,qMode){return libelleOpt(o,qMode==='vr'?'rv':'vr');}
function getOptions(item,qMode){
  const pris={}; pris[libelleOpt(item,qMode)]=1;
  const q0=libelleQuestion(item,qMode);
  const others=[];
  const prend=o=>{
    if(others.length>=3||o.id===item.id)return;
    if(libelleQuestion(o,qMode)===q0)return;
    const l=libelleOpt(o,qMode); if(pris[l])return;
    pris[l]=1; others.push(o);
  };
  shuffle(allItems()).forEach(prend);
  /* Quand on joue une seule catégorie (ou une petite sélection), les fausses
     réponses peuvent manquer. On complète alors avec le reste de l'onglet,
     même non coché : ce ne sont que des leurres, pas des questions. */
  if(others.length<3){
    const tous=[];
    catsMode().forEach(c=>c.verses.forEach(v=>tous.push({...v,catId:c.id})));
    shuffle(tous).forEach(prend);
  }
  return shuffle([item,...others]);
}


// ════════ FIRESTORE ════════
const udoc=p=>db.doc('users/'+S.uid+'/'+p);
const ucol=p=>db.collection('users/'+S.uid+'/'+p);
async function loadUser(){
  try{
    const [prog,prefs,snap,base,trash,sect]=await Promise.all([udoc('meta/progress').get(),udoc('meta/prefs').get(),ucol('categories').get(),udoc('meta/baseEdits').get(),udoc('meta/trash').get(),udoc('meta/sections').get()]);
    if(prog.exists){S.progress=prog.data().items||{};S.step=prog.data().step||0;}else{S.progress={};S.step=0;}
    S.sections=sect.exists?(sect.data().list||[]):[];
    S.catSec=sect.exists?(sect.data().of||{}):{};
    secOpenLit();
    const lues=snap.docs.map(d=>({id:d.id,...d.data()}));
    const anciens=lues.filter(c=>!enVersets(c));
    S.customCats=lues.filter(enVersets);
    S.baseEdits=base.exists?(base.data().cats||{}):{};
    const corbLue=trash.exists?(trash.data().items||[]):[];
    S.trash=corbLue.filter(enVersets);
    const anglais={cats:S.customCats.filter(aDeLAnglais),base:aDeLAnglais(S.baseEdits),trash:aDeLAnglais(S.trash)};
    S.customCats=S.customCats.map(catFr);
    Object.keys(S.baseEdits).forEach(k=>{S.baseEdits[k]=catFr(S.baseEdits[k]);});
    S.trash=S.trash.map(corbeilleFr);
    S.hidCats=prefs.exists?(prefs.data().hidCats||[]):[];
    /* une catégorie qui n'était pas encore là (un thème de versets de base
       qui arrive) commence décochée, pour ne pas entrer d'elle-même dans
       les séries en cours ; ce choix est enregistré aussitôt, sinon l'écoute
       en direct rendrait les anciennes préférences et la cocherait */
    let nouvelles=false;
    if(prefs.exists){const p=prefs.data();S.selCats=p.selCats||[];S.offV={};(p.offV||[]).forEach(id=>S.offV[id]=1);
      S.offC={};
      if(p.v>=2){
        (p.offC||[]).forEach(id=>S.offC[id]=1);
        const connues=p.connues||[];
        effectiveCats().forEach(c=>{if(c.verses.length&&connues.indexOf(c.id)<0&&!S.offC[c.id]){S.offC[c.id]=1;nouvelles=true;}});
      }else{
        if(S.selCats.length||Object.keys(S.offV).length){
          effectiveCats().forEach(c=>{if(c.verses.length&&!S.selCats.includes(c.id)&&c.verses.every(v=>!S.offV[v.id])){c.verses.forEach(v=>S.offV[v.id]=1);nouvelles=true;}});
        }
        /* les préférences d'avant les trois niveaux : une catégorie
           décochée l'était verset par verset ; elle devient une catégorie
           éteinte dont les versets restent cochés, ce qui revient au même
           pour les séries */
        effectiveCats().forEach(c=>{if(c.verses.length&&c.verses.every(v=>S.offV[v.id])){S.offC[c.id]=1;c.verses.forEach(v=>delete S.offV[v.id]);}});
        nouvelles=true;
      }
      offVParTheme();
      syncSelCats();}
    else{S.selCats=PRE.map(c=>c.id);S.offV={};}
    S.charge=true;
    if(nouvelles)savePrefs();
    /* le nettoyage de la base : ce qui porte encore une copie anglaise est
       réécrit sans elle */
    try{
      for(const c of anglais.cats){const x=S.customCats.find(y=>y.id===c.id);if(x)saveCat(x).catch(e=>console.warn('nettoyage',e));}
      if(anglais.base)saveBaseEdits();
      if(anglais.trash)saveTrash();
    }catch(e){console.warn('nettoyage',e);}
    purgeTrash();
    retireAnciens(anciens,S.trash.length!==corbLue.length);
  }catch(e){
    /* lecture impossible (réseau, Firestore) : on le dit, et surtout on
       n'écrit RIEN tant que l'on n'a pas lu, sinon un état vide remplacerait
       la progression réelle dans le nuage */
    console.error(e); S.charge=false; S.chargeErr=true;
    try{lvInfo('Vos données n\u2019ont pas pu \u00eatre lues. V\u00e9rifiez la connexion, puis rechargez la page.');}catch(_){}
  }
}
