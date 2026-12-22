/* ── FRANÇAIS SEUL ──
   Le site est en français seulement (Emmanuel : « retire tout ça, trad
   anglaise »). Une ancienne copie « anglaise » d'un nom de catégorie ou d'un
   verset est retirée à la lecture, et la base en est nettoyée au chargement
   (voir loadUser). */
function versetFr(v){
  if(!v||typeof v!=='object')return v;
  if(!v.fr||typeof v.fr!=='object'||(!v.fr.text&&!v.fr.ref))v.fr=(v.en&&typeof v.en==='object')?v.en:(v.fr||{ref:'',text:''});
  delete v.en;
  return v;
}
function catFr(c){
  if(!c||typeof c!=='object')return c;
  const n=c.name;
  c.name={fr:(n&&typeof n==='object')?String(n.fr||n.en||''):String(n||'')};
  if(Array.isArray(c.verses))c.verses=c.verses.map(versetFr);
  return c;
}
function corbeilleFr(it){
  if(!it||typeof it!=='object')return it;
  if(it.verse)it.verse=versetFr(it.verse);
  if(it.catName&&typeof it.catName==='object')it.catName={fr:String(it.catName.fr||it.catName.en||'')};
  return it;
}
const aDeLAnglais=x=>/"en":/.test(JSON.stringify(x||null));
/* Les catégories de base lues en ligne reçoivent les mêmes identifiants que
   ceux que le site leur donne à la construction : sinon une catégorie ou un
   verset sans « id » recevrait la clé « undefined », partagée par tous. */
function normaliseBase(cats){
  const slug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const vusC=new Set();
  return (cats||[]).filter(c=>c&&typeof c==='object').map(c0=>{
    const c=Object.assign({},c0);
    if(!c.id){let b=slug(c.name&&c.name.fr)||'cat',id=b,k=2;while(vusC.has(id))id=b+'-'+(k++);c.id=id;}
    vusC.add(c.id);
    const vusV=new Set();
    c.verses=(Array.isArray(c.verses)?c.verses:[]).filter(v=>v&&typeof v==='object').map(v0=>{
      const v=Object.assign({},v0);
      if(!v.id){let b=slug(v.fr&&v.fr.ref)||'v',id=b,k=2;while(vusV.has(id))id=b+'-'+(k++);v.id=id;}
      vusV.add(v.id);
      return versetFr(v);
    });
    return catFr(c);
  });
}
/* La bibliothèque de départ embarquée (contenu/memoriser.json, où vivent les
   versets de base) fait foi ; la copie en ligne ne sert que si elle est vide. */
async function chargerBaseLV(){if(PRE.length)return;try{const s=await db.doc('config/memoriser').get();if(s.exists){const c=s.data().categories;if(Array.isArray(c)&&c.length){const n=normaliseBase(c);PRE.length=0;n.forEach(x=>PRE.push(x));}}}catch(e){}}
/* Le service worker ne couvre que Mémoriser (portée « /memoriser ») : posé sur
   « / », il s'installerait sur tout le site, et l'application installée
   revendiquerait la Bible et Étude comme siennes. Une ancienne
   installation à la racine est retirée au passage. */
if('serviceWorker' in navigator){
  try{
    navigator.serviceWorker.getRegistrations().then(function(rs){
      rs.forEach(function(r){
        var src=(r.active||r.waiting||r.installing||{}).scriptURL||'';
        if(/\/memoriser-sw\.js$/.test(src)&&!/\/memoriser$/.test(r.scope))r.unregister().catch(function(){});
      });
    }).catch(function(){});
    navigator.serviceWorker.register('/memoriser-sw.js',{scope:'/memoriser',updateViaCache:'none'}).catch(function(){});
  }catch(_){}
}
/* Même compte qui se représente : on ne relit rien et on ne change pas
   d'écran. Sans ce garde, un réveil de l'onglet en pleine séance ramènerait
   à l'accueil et rechargerait la progression par-dessus les réponses encore
   en attente d'envoi. */
let COMPTE_CONNU='∅';
auth.onAuthStateChanged(async u=>{
  if(u&&!u.emailVerified)return;
  const cle=u?u.uid:null;
  if(cle===COMPTE_CONNU)return;
  COMPTE_CONNU=cle;
  if(u){
    if(S.uid!==u.uid)razEtat();
    S.uid=u.uid;
    $('auth-screen').style.display='none'; $('app').classList.add('on');
    S.chargeErr=false; applyLang(); renderCats();
    await chargerBaseLV(); await loadUser(); applyLang(); renderCats();
    if(!demarrerAuto()) showView('setup');
    ecouteLive();
  }else{
    couperLive();
    S.uid=null; razEtat(); $('app').classList.remove('on'); $('auth-screen').style.display='flex';
    applyLang(); setAuth('si');
  }
});
