  /* ── TANT QUE LES DONNÉES NE SONT PAS LÀ, ON LE DIT ──
     Pendant la lecture, la page montre le cercle de chargement plutôt qu'une liste vide
     sous un « Commencer » qui répondrait à tort « Aucune catégorie ». Si la
     lecture échoue, elle le dit aussi. */
  if(!S.charge){
    host.innerHTML=S.chargeErr
      ?'<div class="sec-vide">Vos données n’ont pas pu être lues. Vérifiez la connexion, puis rechargez la page.</div>'
      :'<div class="lv-attente"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
    $('cat-more').style.display='none'; $('sel-all').textContent='';
    const rb0=$('restore-base'); if(rb0)rb0.style.display='none';
    renderTrash(); updateStart();
    return;
  }
  const CATLIM=6;
  const _more=$('cat-more');
  /* ── DEUX ONGLETS ──
     « Versets de base » : une section par bloc du parcours, une catégorie
     par thème. « Mes versets » : les catégories d'Emmanuel, rangées comme il
     les range. Créer une catégorie ou une section n'a de sens que dans le
     second. */
  if(S.mode==='b'){
    groupesBase().forEach(g=>host.appendChild(elementSection(g.sec,g.cats)));
    _more.style.display='none';
  }else{
    const _allc=catsMode();
    if(S.sections.length){
      groupesCats().forEach(g=>host.appendChild(elementSection(g.sec,g.cats)));
      _more.style.display='none';
    }else{
      (S.showAllCats?_allc:_allc.slice(0,CATLIM)).forEach(cat=>host.appendChild(elementCat(cat)));
      if(_allc.length>CATLIM){_more.style.display='';_more.textContent=S.showAllCats?t('show_less'):t('show_all')+' ('+_allc.length+')';}else{_more.style.display='none';}
    }
    /* un onglet vide n'est pas une page blanche : il dit ce qu'il attend */
    if(!_allc.length&&!S.sections.length){const vide=document.createElement('div');vide.className='sec-vide';vide.textContent=t('no_cats');host.appendChild(vide);}
  }
  $('add-cat').style.display=S.mode==='b'?'none':'';
  $('add-sec').style.display=S.mode==='b'?'none':'';
  const _cs=catsMode(),_all=toutCoche(_cs);$('sel-all').textContent=_cs.length?(_all?t('deselect_all'):t('select_all')):'';
  try{verifieEcarts();}catch(_){}
  /* une catégorie de base supprimée peut revenir : c'est le geste que promet
     le message « restaurez les catégories de base » */
  const rb=$('restore-base'); if(rb){rb.style.display=S.mode==='b'&&(S.hidCats||[]).some(isBase)?'':'none';rb.textContent=t('base_restore');}
  renderTrash();
  updateStart();
}
/* ── SANS CATÉGORIE, PAS DE « COMMENCER » ──
   Tant que l'onglet n'a aucune catégorie, le bouton s'efface (il ne
   promettrait rien qu'il puisse tenir), et « Nouvelle catégorie » devient le
   geste principal de la page. On attend que les données soient lues :
   pendant le chargement, la liste est vide sans l'être vraiment. */
function updateStart(){const b=$('start-btn');b.disabled=false;b.classList.toggle('pas-pret',allItems().length<2);
  const vide=!!S.charge&&!catsMode().length; b.style.display=vide?'none':''; document.body.classList.toggle('memo-vide',vide);
  /* tant que les données ne sont pas lues, ni actions ni « Commencer » :
     le cercle seul */
  document.body.classList.toggle('memo-charge',!S.charge);}
/* ── LA BASCULE ──
   Changer d'onglet, c'est changer d'endroit : la portée d'une catégorie ou
   d'une section lancée ne suit pas, et la liste repart repliée. Rien n'est
   écrit dans le nuage, seulement sur l'appareil. */
function majMode(){
  const bb=$('mode-b'), bv=$('mode-v');
  if(!bb||!bv)return;
  bb.textContent=t('mode_b'); bv.textContent=t('mode_v');
  bb.classList.toggle('on',S.mode==='b'); bv.classList.toggle('on',S.mode==='v');
}
function vaMode(m){
  if(S.mode===m)return;
  S.mode=m; modeEcrit();
  S.soloCat=null; S.soloSec=null; S.showAllCats=false; S.open={};
  renderCats();
}
/* ── TOUT SÉLECTIONNER / TOUT DÉSÉLECTIONNER ──
   Le bouton agit sur les deux niveaux de coche à la fois (Emmanuel : « ça
   doit tout cocher/décocher, pas juste les catégories et thèmes mais les
   versets eux-mêmes ») : l'interrupteur de chaque catégorie de l'onglet
   courant et la coche de chacun de ses versets. Tout est sélectionné quand
   chaque catégorie est allumée et chaque verset coché. */
function toutCoche(cs){return cs.length>0&&cs.every(c=>!S.offC[c.id]&&c.verses.every(v=>!S.offV[kv(c,v)]));}
function toggleSelectAll(){const cs=catsMode();const allSel=toutCoche(cs);
  cs.forEach(c=>{
    if(allSel){S.offC[c.id]=1;c.verses.forEach(v=>S.offV[kv(c,v)]=1);}
    else{delete S.offC[c.id];c.verses.forEach(v=>delete S.offV[kv(c,v)]);}
  });
  savePrefs();renderCats();}

// ════════ UI : STUDY ════════
function applyLang(){
  const tl=T.fr;
  document.documentElement.lang='fr'; document.title=tl.hdr+' · Lumen Veritatis';
  if($('auth-paneltitle'))$('auth-paneltitle').textContent=('Connexion');
  $('i-email').placeholder=tl.ph_email; $('i-pw').placeholder=tl.ph_pw;
  $('lbl-google').textContent=tl.google;
  $('auth-or').textContent='ou';
  $('b-forgot').textContent=authMode==='forgot'?tl.back:tl.forgot;
  $('b-submit').textContent=authMode==='si'?tl.b_si:(authMode==='up'?tl.b_up:tl.b_reset);
  $('b-creer').textContent=authMode==='up'?tl.deja:tl.creer;
  $('lbl-cats').textContent=tl.cats; $('lbl-newcat').textContent=tl.newcat; $('lbl-newsec').textContent=tl.sec_new;
  $('start-btn').textContent=tl.start;
  $('sum-back').textContent=tl.backbtn;
  majMode();
}
function showView(v){
  $('setup').style.display=v==='setup'?'block':'none';
  $('study').style.display=v==='study'?'block':'none';
  $('summary').style.display=v==='summary'?'block':'none';
}
/* La pause qui laisse lire la bonne réponse appartient à la séance en cours.
   Sans ce garde-fou, elle survivrait à la croix qui clôt la série et poserait une carte
   toute seule, par-dessus la question de la séance suivante. */
let TIC=null;
function coupeTic(){if(TIC){clearTimeout(TIC);TIC=null;}}
function startSession(){
  coupeTic();
  if(!S.charge){lvInfo(S.chargeErr?'Vos données n’ont pas pu être lues. Rechargez la page.':'Vos versets sont en cours de chargement. Un instant.');return;}
  const dispo=allItems().length;
  if(dispo<2){
    /* sans cette remise à zéro, la portée d'une section ou d'une catégorie
       resterait armée et le tableau croirait la mémoire vide */
    S.soloCat=null; S.soloSec=null;
    if(!catsMode().length)lvInfo(t('no_cats'));
    else if(!dispo)lvInfo(t('empty_sel'));
    else lvInfo(t('not_enough'));
    updateStart();
    return;
  }
  S.lastId=null; S.rap={r:0,a:0,v:0}; S.tour=0; S.fenR=[]; S.vuAu={};
  /* le bilan de la série : ce qui a été vu, et ce qui a été manqué */
  S.vus={}; S.rates={};
  /* l'heure de départ de la séance : ce qui a été vu avant elle compte comme
     « pas encore vu dans cette séance » */
  S.debut=maintenant();
  /* la mise à l'écart courte d'un verset manqué ne vaut que dans la séance où
     il a été manqué : on repart d'une ardoise nette */
  Object.keys(S.progress).forEach(id=>{const p=S.progress[id];if(p&&p.s!==undefined)delete p.s;});
