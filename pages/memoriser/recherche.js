/* ── LA RECHERCHE DE MÉMORISER RECONNAÎT CE QUE RECONNAÎT CELLE DU SITE ──
   Une référence se lit avec l'analyse du panneau biblique (abréviations,
   fautes d'une ou deux lettres, « saint Jean », écriture française ;
   plusieurs références séparées par un point-virgule) et retrouve les
   versets qu'elle recouvre. Le texte se cherche sans tenir compte des
   accents ni de la ponctuation, et un mot assez long admet une petite faute
   (Emmanuel : les fautes et les variantes sont prises en compte, pour les
   références aussi). */
const srchNorm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
function srchDist(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let prev=[];for(let j=0;j<=b.length;j++)prev[j]=j;
  for(let i=1;i<=a.length;i++){const cur=[i];let mn=i;
    for(let j=1;j<=b.length;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));if(cur[j]<mn)mn=cur[j];}
    if(mn>max)return max+1;prev=cur;}
  return prev[b.length];
}
const SRCH_REF={};
function srchRefVerset(api,v){const r=(v.fr||{}).ref||'';if(!(r in SRCH_REF))SRCH_REF[r]=api.ref(r);return SRCH_REF[r];}
function srchFiltre(qBrut){
  const api=bibApi(), pret=!!(api&&api.index&&api.index()&&api.index().livres);
  if(api&&!pret&&api.pret){const avant=qBrut;api.pret().then(()=>{if(($('i-srch').value||'').toLowerCase().trim()===avant)renderSearch();}).catch(()=>{});}
  const refs=pret?(api.decoupe?api.decoupe(qBrut):qBrut.split(/\s*;\s*/)).map(x=>x&&api.ref(x)).filter(Boolean):[];
  const nq=srchNorm(qBrut), mots=nq.split(' ').filter(Boolean);
  const motOk=(m,ws)=>ws.some(w=>w.indexOf(m)===0||(m.length>=4&&w.length>=4&&srchDist(m,w.slice(0,Math.max(m.length,Math.min(w.length,m.length+1))),m.length>=8?2:1)<=(m.length>=8?2:1)));
  return v=>{
    const d=v.fr||{};
    /* une saisie lue comme une référence avec chapitre ne cherche que des
       références ; un nom de livre seul (« Sagesse », « Juges ») cherche
       aussi le mot dans le texte */
    if(refs.length){const r=srchRefVerset(api,v);
      const ok=!!(r&&refs.some(q=>q.slug===r.slug&&(!q.ch||q.ch===r.ch)&&(!q.v1||!r.v1||(q.v1<=r.v2&&r.v1<=q.v2))));
      if(ok||refs.some(q=>q.ch))return ok;}
    const tout=srchNorm((d.ref||'')+' '+(d.text||''));
    if(nq&&tout.indexOf(nq)>=0)return true;
    if(!mots.length)return false;
    const ws=tout.split(' ');
    return mots.every(m=>motOk(m,ws));
  };
}
function renderSearch(){
  SKIDX=-1;
  const q=($('i-srch').value||'').toLowerCase().trim();
  const host=$('srch-results'); host.innerHTML='';
  if(!q)return;
  /* Un verset présent dans plusieurs catégories ne paraît qu'une fois
     (Emmanuel), avec, sous son texte, le nombre de ses catégories (de ses
     thèmes, dans les mots d'Emmanuel), sans leurs noms, pour rester court.
     Le toucher mène à sa catégorie de l'onglet ouvert, sinon à la première. */
  let total=0;const vus={},liste=[];
  const trouve=srchFiltre(q);
  effectiveCats().forEach(c=>{
    c.verses.forEach(v=>{
      if(!trouve(v))return;
      const k=cleVerset(v);
      if(!vus[k]){vus[k]={v:v,cats:[]};liste.push(vus[k]);}
      vus[k].cats.push(c);
    });
  });
  liste.forEach(x=>{
    total++;
    const v=x.v, dv=v.fr||{};
    const ici=x.cats.find(c=>ongletDe(c)===S.mode)||x.cats[0];
    const cible=ici.verses.find(w=>cleVerset(w)===cleVerset(v))||v;
    const r=document.createElement('div'); r.className='srch-v';
    /* le nombre de thèmes se lit sous la référence ; la liste de leurs noms
       se déplie sous la ligne entière (Emmanuel) */
    r.innerHTML='<span class="srch-g"><span class="vref"></span><span class="srch-th"></span></span><span class="vtext"></span>';
    r.querySelector('.vref').textContent=dv.ref||'';
    r.querySelector('.vtext').textContent=trunc(dv.text||'',90);
    const th=r.querySelector('.srch-th');
    th.textContent=x.cats.length+(x.cats.length>1?' thèmes':' thème');
    /* plusieurs thèmes : toucher leur nombre déplie leurs noms, et toucher
       un nom mène au verset dans ce thème (Emmanuel) */
    if(x.cats.length>1){
      th.classList.add('srch-th-n');th.setAttribute('role','button');th.tabIndex=0;
      const ls=document.createElement('span');ls.className='srch-ths';ls.hidden=true;
      x.cats.forEach(c=>{const a=document.createElement('span');a.className='srch-th-c';a.setAttribute('role','button');a.tabIndex=0;a.textContent=c.name.fr||'';
        const w=c.verses.find(w=>cleVerset(w)===cleVerset(v))||v;
        a.onclick=e=>{e.stopPropagation();closeModal('m-search');vaVerset(c.id,w.id,true);};ls.appendChild(a);});
      th.onclick=e=>{e.stopPropagation();ls.hidden=!ls.hidden;th.classList.toggle('ouvert',!ls.hidden);};
      r.appendChild(ls);
    }
    /* La recherche fouille les deux onglets : si le résultat vit dans
       l'autre, on y va, sinon le clic n'ouvrirait rien de visible. */
    r.onclick=()=>{closeModal('m-search');vaVerset(ici.id,cible.id,true);};
    host.appendChild(r);
  });
  /* puis les vies des saints (commun/saints.js) */
  lvSaintsCherche(q).forEach(x=>{
    total++;
    const r=document.createElement('div'); r.className='srch-v';
    r.innerHTML='<span class="vref">'+x.nom+'</span><span class="rech-qui">'+x.qui+'</span>';
    r.onclick=()=>{location.href=x.href;};
    host.appendChild(r);
  });
  if(!total){const e=document.createElement('div');e.className='srch-vide';e.textContent='Rien trouvé pour « '+$('i-srch').value.trim()+' ».';host.appendChild(e);}
}
function openSearch(){
  /* La recherche couvre toutes les séries : elle s'appelle « Rechercher… »,
     pas « rechercher un verset ». */
  $('i-srch').placeholder='Rechercher…';
  $('msrch-close').setAttribute('aria-label','Fermer');
  $('i-srch').value=''; $('srch-results').innerHTML='';
  openModal('m-search'); setTimeout(()=>$('i-srch').focus(),60);
  lvSaintsCharge(()=>{if($('i-srch').value)renderSearch();});
}
// ════════ CHOISIR UN VERSET DANS LA BIBLE CHÉRUBIN ════════
// Le panneau biblique (bible-panneau.js) sait déjà lire les livres et
// analyser une référence : on lui emprunte tout par window.LVBible.
const B={slug:null,ch:0,v1:0,v2:0,versets:[],mots:[],wa:null,wb:null};
const besc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
/* (fonctions communes : voir commun/choix-verset.js, posé par le build) */
function bibOuvre(){
  const api=bibApi();
  if(!api){lvInfo('La Bible n’est pas encore prête. Réessayez dans un instant.');return;}
  openModal('m-bib');
  $('mbib-corps').innerHTML='<div class="lv-attente lv-attente-courte"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>';
  $('mbib-apercu').innerHTML='';
  api.pret().then(()=>{ if(B.slug&&B.ch) bibVersets(B.slug,B.ch); else bibLivres(); })
    .catch(()=>{$('mbib-corps').innerHTML='<div class="mbib-charge">La Bible n’a pas pu être chargée. Fermez et réessayez.</div>';});
}
function bibFil(){
  const api=bibApi(); let h='<span data-b="livres">La Sainte Bible</span>';
  if(B.slug){const i=api.info(B.slug); if(i){h+=' · <span data-b="livre" data-slug="'+B.slug+'">'+besc(i.nom)+'</span>'; if(B.ch)h+=' · <span>'+(B.slug==='psaumes'?'Psaume ':'Ch. ')+B.ch+'</span>';}}
  $('mbib-fil').innerHTML=h;
}
function bibLivres(){
  const IDX=bibApi().index(); B.slug=null;B.ch=0;B.versets=[];bibRaz();
  let h='',tc='';
  IDX.groupes.forEach(g=>{
    if(g.test!==tc){tc=g.test;h+='<div class="mbib-test">'+(g.test==='AT'?'Ancien Testament':'Nouveau Testament')+'</div>';}
    h+='<div class="mbib-grp">'+besc(g.nom)+'</div>';
    IDX.livres.forEach(l=>{if(l.groupe!==g.nom)return;
      h+='<div class="mbib-livre" data-b="livre" data-slug="'+l.slug+'"><span>'+besc(l.nom)+'</span></div>';});
  });
  $('mbib-corps').innerHTML=h; $('mbib-corps').scrollTop=0; bibFil(); bibApercu();
}
function bibChaps(slug){
  const api=bibApi(), inf=api.info(slug); if(!inf)return bibLivres();
  if(inf.nch===1)return bibVersets(slug,1);
  B.slug=slug;B.ch=0;B.versets=[];bibRaz();
  let h='<div class="mbib-chaps">';
  for(let i=1;i<=inf.nch;i++)h+='<div class="mbib-chap" data-b="chap" data-slug="'+slug+'" data-n="'+i+'">'+i+'</div>';
  $('mbib-corps').innerHTML=h+'</div>'; $('mbib-corps').scrollTop=0; bibFil(); bibApercu();
}
function bibVersets(slug,ch,v1,v2){
  const api=bibApi(); B.slug=slug;B.ch=ch;bibRaz();
  $('mbib-corps').innerHTML='<div class="lv-attente lv-attente-courte"><span class="lv-roue" role="status" aria-label="Chargement"></span></div>'; bibFil();
  api.livre(slug).then(d=>{
    let c=null; for(let i=0;i<d.chapitres.length;i++)if(d.chapitres[i].n===ch){c=d.chapitres[i];break;}
    if(!c)return bibChaps(slug);
    B.versets=c.versets;
    if(v1){B.v1=v1;B.v2=v2||v1;}
    let h='';
    c.versets.forEach(v=>{h+='<div class="mbib-v" data-b="v" data-v="'+v.v+'"><span class="mbib-vn">'+v.v+'</span><span>'+besc(v.t)+'</span></div>';});
    $('mbib-corps').innerHTML=h; bibMarque();
    bibAmene(B.v1);
    bibApercu();
  }).catch(()=>{$('mbib-corps').innerHTML='<div class="mbib-charge">Le texte n’a pas pu être chargé.</div>';});
}
/* ── UN EXTRAIT, D'UNE LETTRE À UNE AUTRE ──
   Emmanuel : « pour l'instant ce n'est que des mots qu'on peut choisir, il
   faut que ce soit d'une lettre à une autre ». Le texte des versets choisis
   s'affiche d'un seul tenant ; on y sélectionne l'extrait comme n'importe
   quel texte, à la souris ou au doigt, d'une lettre à une autre. Le
   passage choisi reste éclairé ; « Tout le passage » le défait. */
function bibTexte(){
  const segs=[]; let txt='';
  if(!B.v1)return {txt,segs};
  B.versets.forEach(v=>{
    if(v.v<B.v1||v.v>B.v2)return;
    if(txt)txt+=' ';
    const d=txt.length; txt+=String(v.t); segs.push({v:v.v,d,f:txt.length});
  });
  return {txt,segs};
}
function bibResultat(){
  const {txt,segs}=bibTexte();
  if(!txt)return null;
  let a=0,b=txt.length;
  const partiel=B.cT===txt&&B.ca!=null&&B.cb>B.ca;
  if(partiel){a=B.ca;b=B.cb;}
  /* les blancs du bord ne comptent pas */
  while(a<b&&/\s/.test(txt[a]))a++;
  while(b>a&&/\s/.test(txt[b-1]))b--;
  if(b<=a)return null;
  const touches=segs.filter(s=>s.f>a&&s.d<b);
  const api=bibApi(), inf=api.info(B.slug);
  let nom=inf?inf.nom:B.slug;
  if(B.slug==='psaumes')nom='Psaume';
  const va=touches[0].v, vb=touches[touches.length-1].v;
  return {texte:txt.slice(a,b),ref:nom+' '+B.ch+':'+va+(vb>va?'-'+vb:''),a,b,partiel,txt};
}
function bibApercu(){
  const z=$('mbib-apercu'), r=bibResultat();
  if(!r){z.innerHTML='';z.classList.add('vide');return;}
  z.classList.remove('vide');
  let h='<div class="mbib-tete"><span class="mbib-ref" id="mbib-ref">'+besc(r.ref)+'</span>';
  if(r.partiel)h+='<span class="mbib-tout" id="mbib-tout">Tout le passage</span>';
  h+='</div><div class="mbib-texte'+(r.partiel?'':' tout')+'" id="mbib-texte">';
  h+=r.partiel?besc(r.txt.slice(0,r.a))+'<mark class="mbib-sel">'+besc(r.txt.slice(r.a,r.b))+'</mark>'+besc(r.txt.slice(r.b)):besc(r.txt);
  h+='</div>';
  z.innerHTML=h;
}
/* la sélection faite dans le texte devient l'extrait ; la référence suit
   à mesure, et l'extrait s'éclaire une fois la sélection lâchée */
function bibLitSelection(){
  const z=$('mbib-texte'); if(!z)return false;
  const s=window.getSelection(); if(!s||!s.rangeCount||s.isCollapsed)return false;
  const rg=s.getRangeAt(0);
  if(!z.contains(rg.startContainer)||!z.contains(rg.endContainer))return false;
  const pos=(n,o)=>{const r=document.createRange();r.setStart(z,0);r.setEnd(n,o);return r.toString().length;};
  const a=pos(rg.startContainer,rg.startOffset), b=pos(rg.endContainer,rg.endOffset);
  if(b<=a)return false;
  B.cT=bibTexte().txt; B.ca=a; B.cb=b;
  const r=bibResultat(), ref=$('mbib-ref'); if(r&&ref)ref.textContent=r.ref;
  return true;
}
let BIB_SEL_T=0;
document.addEventListener('selectionchange',()=>{
  clearTimeout(BIB_SEL_T);
  BIB_SEL_T=setTimeout(bibLitSelection,120);
});
['mouseup','touchend'].forEach(ev=>document.addEventListener(ev,e=>{
  if(!e.target.closest||!e.target.closest('#mbib-texte'))return;
  setTimeout(()=>{if(bibLitSelection())bibApercu();},ev==='touchend'?450:0);
}));
function bibVaRef(){
  const api=bibApi(), champ=$('i-mbib'), v=champ.value.trim();
  if(!v)return;
  const r=api.ref(v);
  if(!r){champ.value='';champ.placeholder='Référence non reconnue';return;}
  champ.value='';champ.placeholder='Aller à…';
  if(!r.ch)return bibChaps(r.slug);
  bibVersets(r.slug,r.ch,r.v1,r.v2);
}
function bibUtilise(){
  const r=bibResultat();
  if(!r)return;
  $('i-vfr').value=r.texte;
  $('i-rfr').value=r.ref;
  closeModal('m-bib');
  majBlocEcart();
}
function openModal(id){$(id).classList.add('on')}
function closeModal(id){$(id).classList.remove('on')}
/* Confirmation et information maison : sur iOS, confirm() et alert() sont
   ignorés dès que la page tourne en application installée. */
let _confRes=null;
function lvConfirm(msg,danger){
  $('mconf-title').textContent='Confirmer';
  $('mconf-txt').textContent=msg;
  $('mconf-no').textContent='Annuler';
  $('mconf-yes').textContent=danger?'Supprimer':'Confirmer';
  /* une confirmation encore ouverte est tenue pour refusée : sinon sa
     promesse ne se résoudrait jamais */
  if(_confRes){const anc=_confRes;_confRes=null;anc(false);}
  openModal('m-conf');
  return new Promise(res=>{_confRes=res;});
}
function confFin(v){closeModal('m-conf');const f=_confRes;_confRes=null;if(f)f(v);}
function lvInfo(msg){
  $('minfo-title').textContent='Information';
  $('minfo-txt').textContent=msg; $('minfo-ok').textContent='OK';
  openModal('m-info');
}
/* Une catégorie naît dans le mode où l'on se trouve : on ne le lui demande
   pas, l'onglet l'a déjà dit. */
function openNewCat(){S.editCat=null;$('mcat-title').textContent=t('mcat');$('i-cfr').value='';modalCatLang();openModal('m-cat');}
function openRenameCat(id){const c=effectiveCats().find(x=>x.id===id);if(!c)return;S.editCat=id;$('mcat-title').textContent=t('mcat_edit');$('i-cfr').value=c.name.fr||'';modalCatLang();openModal('m-cat');}
async function saveCatModal(){
  const name=$('i-cfr').value.trim(); if(!name)return;
  if(S.editCat){
    const setn=c=>{c.name={fr:name};};
    if(isBase(S.editCat)) editBase(S.editCat,setn);
    else{const c=S.customCats.find(x=>x.id===S.editCat);setn(c);await saveCat(c);}
  } else {
    const c={id:'c'+Date.now(),name:{fr:name},verses:[]};S.customCats.push(c);S.selCats.push(c.id);await saveCat(c);savePrefs();
  }
  closeModal('m-cat'); renderCats();
}
async function delCatById(id){
  if(!await lvConfirm(t('del_cat_q'),1))return;
  const base=isBase(id);
  /* l'écran répond d'abord : sur mobile, une écriture Firestore lente ou
     refusée donnerait l'impression que le bouton ne marche pas */
  /* une catégorie de base est MASQUÉE, pas vidée : ses retouches restent,
     pour qu'elle revienne telle qu'on l'avait laissée si on la restaure.
     Effacer ses retouches ferait revenir, à la restauration, les versets
     supprimés pour de bon et, en double, ceux déplacés ailleurs. */
  if(base){ if(!S.hidCats.includes(id))S.hidCats.push(id); }
  else S.customCats=S.customCats.filter(c=>c.id!==id);
  S.selCats=S.selCats.filter(x=>x!==id);
  S.trash=S.trash.filter(x=>x.catId!==id);
  const rangee=!!S.catSec[id]; if(rangee)delete S.catSec[id];
  renderCats();
  try{
    savePrefs(); saveTrash(); if(rangee)saveSections();
    if(!base) await ucol('categories').doc(id).delete();
  }catch(e){console.warn('suppression',e);}
}
function modalVerseLang(){
  $('lbl-vfr').textContent=t('f_text');
  $('lbl-rfr').textContent=t('f_ref');
  $('i-vfr').placeholder='';
  $('i-vfr').rows=3;
}
function modalCatLang(){
  $('mcat-lfr').textContent=t('f_name');
}
function openAddVerse(catId){
  const c0=effectiveCats().find(x=>x.id===catId);
  S.pendingCat=catId;S.editVerse=null;$('mv-title').textContent=t('mv');['i-vfr','i-rfr'].forEach(x=>$(x).value='');$('mv-reset').style.display='none';$('tog-libre').classList.remove('on');$('mv-ecart').style.display='none';bibRaz();modalVerseLang();openModal('m-verse');}
function openEditVerse(catId,vId){
  const c=effectiveCats().find(x=>x.id===catId); if(!c)return;
  const v=c.verses.find(x=>x.id===vId); if(!v)return;
  S.pendingCat=catId; S.editVerse=vId; $('mv-title').textContent=t('mv_edit');
  $('i-vfr').value=v.fr.text; $('i-rfr').value=v.fr.ref;
  $('mv-reset').style.display=verseOrigin(vId)==='base'?'':'none'; $('mv-reset').textContent=t('reset_verse');
  $('tog-libre').classList.toggle('on',!!v.libre); $('mv-ecart').style.display='none';
  modalVerseLang();
  openModal('m-verse');
  majBlocEcart();
}
async function saveVerseModal(){
  const txt=$('i-vfr').value.trim();
  const ref=$('i-rfr').value.trim();
  if(!txt||!ref)return;
  const catId=S.pendingCat, base=isBase(catId);
  /* l'écart voulu se garde avec le verset ; sans écart déclaré, rien n'est écrit */
  const libre=$('tog-libre').classList.contains('on');
  if(S.editVerse){
    const apply=c=>{const v=c.verses.find(x=>x.id===S.editVerse);if(v){v.fr={text:txt,ref:ref}; delete v.en; if(libre)v.libre=true; else delete v.libre;}};
    if(base) editBase(catId,apply); else{const c=S.customCats.find(x=>x.id===catId);apply(c);await saveCat(c);}
  } else {
    const nv={id:'v'+Date.now(),fr:{text:txt,ref:ref}};
    if(libre)nv.libre=true;
    if(base) editBase(catId,c=>c.verses.push(nv)); else{const c=S.customCats.find(x=>x.id===catId);c.verses.push(nv);await saveCat(c);}
  }
  closeModal('m-verse'); renderCats();
}
const clone=o=>JSON.parse(JSON.stringify(o));
// ════════ VERSETS JUMEAUX, ÉCART AVEC LA BIBLE ════════
/* Emmanuel : « je vais probablement mettre le même verset dans plusieurs
   catégories différentes ; quand le verset est exactement pareil, je veux
   que leur progression soit partagée ».
   Deux versets sont JUMEAUX quand ils portent la même référence et le même
   texte, à la casse, à la ponctuation et aux espaces près : un point final
   en plus ne fait pas un autre verset. */
function normTexte(x){
  return String(x||'').normalize('NFC').toLowerCase().replace(/[\u2019\u02bc\u2018]/g,"'")
    .replace(/[^\p{L}\p{N}']+/gu,' ').replace(/\s+/g,' ').trim();
}
/* le « v| » de tête est gardé : les écarts déjà vérifiés, retenus sur
   l'appareil, portent leur clé sous cette forme */
function cleVerset(v){
  const d=(v&&v.fr)||{};
  return 'v|'+normTexte(d.ref)+'|'+normTexte(d.text);
}
/* clé → [{cat, v}] sur toutes les catégories, des deux onglets */
function indexJumeaux(){
  const m={};
  effectiveCats().forEach(c=>{c.verses.forEach(v=>{const k=cleVerset(v);(m[k]=m[k]||[]).push({cat:c,v:v});});});
  return m;
}
/* La progression la plus avancée d'un groupe : la couleur la plus haute,
   puis la réponse la plus récente. */
function meilleureProg(ids){
  let best=null;
  ids.forEach(id=>{const p=S.progress[id]; if(!p)return;
    const b=POIDS[couleurBrute(p)||'r'], bb=best?POIDS[couleurBrute(best)||'r']:-1, t=Date.parse(p.t||0)||0, tb=best?(Date.parse(best.t||0)||0):0;
    if(!best||b>bb||(b===bb&&t>tb))best=p;});
  return best;
}
/* Met tous les jumeaux au même niveau. Appelé à chaque rendu de la liste :
   à la lecture du compte (des copies divergentes se rejoignent, la plus
   avancée l'emporte), après un ajout, une retouche, un rangement. Ne touche
   à rien tant que le compte n'est pas lu, ni pendant une séance. */
function partageProgression(){
  if(!S.charge||enSession())return;
  const idx=indexJumeaux(); let touche=false;
  Object.keys(idx).forEach(k=>{
    const g=idx[k]; if(g.length<2)return;
    const ids=[...new Set(g.map(x=>x.v.id))]; if(ids.length<2)return;
    const best=meilleureProg(ids); if(!best)return;
    const sig=JSON.stringify(best);
    ids.forEach(id=>{ if(JSON.stringify(S.progress[id]||null)!==sig){S.progress[id]=clone(best);marqueSale(id);touche=true;} });
  });
  if(touche)saveProgressGroupe();
}
/* Après une réponse : la même progression part chez les jumeaux tout de
   suite, sans attendre la fin de la séance. */
function propageProg(id){
  const p=S.progress[id]; if(!p)return;
  let cle=null;
  effectiveCats().forEach(c=>c.verses.forEach(v=>{ if(v.id===id&&cle===null)cle=cleVerset(v); }));
  if(cle===null)return;
  const g=indexJumeaux()[cle]||[];
  g.forEach(x=>{ if(x.v.id!==id){S.progress[x.v.id]=clone(p);marqueSale(x.v.id);} });
}
