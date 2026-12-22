/* ── LA CORBEILLE SE VIDE D'ELLE-MÊME ──
   Emmanuel : « pour les corbeilles du site, mets un délai avant une
   suppression automatique ». Un verset à la corbeille depuis plus de
   trente jours part pour de bon, comme par « Supprimer », sans question.
   Le même délai vaut pour la corbeille des questions à l'IA. */
const CORBEILLE_JOURS=30;
function purgeTrash(){
  const limite=Date.now()-CORBEILLE_JOURS*864e5;
  const vieux=S.trash.filter(x=>typeof x.ts==='number'&&x.ts<limite);
  if(!vieux.length||!peutEcrire())return;
  vieux.forEach(x=>{
    if(x.origin==='base'&&isBase(x.catId))editBase(x.catId,c=>{c.moved=(c.moved||[]).concat(x.vId);});
    delete S.progress[x.vId]; marqueSale(x.vId);
  });
  const ids=new Set(vieux.map(x=>x.vId));
  S.trash=S.trash.filter(x=>!ids.has(x.vId));
  saveProgress(); saveTrash();
}
async function emptyTrash(){
  if(!S.trash.length)return; if(!await lvConfirm(t('trash_empty_q'),1))return;
  S.trash.forEach(x=>{
    if(x.origin==='base'&&isBase(x.catId))editBase(x.catId,c=>{c.moved=(c.moved||[]).concat(x.vId);});
    delete S.progress[x.vId]; marqueSale(x.vId);
  });
  S.trash=[]; saveProgress(); saveTrash(); renderTrash();
}
// restaurer UNE catégorie de base à son état d'origine
async function restoreCatBase(catId){
  if(!isBase(catId))return; if(!await lvConfirm(t('cat_restore_q')))return;
  /* les versets qui avaient été DÉPLACÉS dans cette catégorie (venus d'une
     autre, ou ajoutés à la main) n'appartiennent pas au modèle : sans ce
     passage par la corbeille, ils disparaîtraient sans retour */
  const ov=S.baseEdits[catId];
  const modele=PRE.find(c=>c.id===catId);
  if(ov&&modele){
    const duModele=new Set(modele.verses.map(v=>v.id));
    (ov.verses||[]).forEach(v=>{
      if(duModele.has(v.id))return;
      if(S.trash.some(x=>x.vId===v.id))return;
      S.trash.push({vId:v.id,catId:catId,catName:clone(ov.name||modele.name),verse:clone(v),origin:verseOrigin(v.id),prog:S.progress[v.id]?clone(S.progress[v.id]):null,ts:Date.now()});
    });
  }
  delete S.baseEdits[catId]; saveBaseEdits();
  S.trash=S.trash.filter(x=>!(x.origin==='base'&&x.catId===catId&&modele&&modele.verses.some(v=>v.id===x.vId))); saveTrash();
  renderCats();
}
// ════════ CRUD SECTIONS ════════
// Ranger une catégorie ne touche ni ses versets ni sa progression : on écrit
// une seule ligne dans meta/sections.
function rangeCat(catId,secId){
  if(secId){S.catSec[catId]=secId;S.secOpen[secId]=true;}
  else delete S.catSec[catId];
  saveSections(); renderCats();
}
function pickLigne(txt,fn,cls){
  const r=document.createElement('div'); r.className='move-row'+(cls?' '+cls:'');
  r.textContent=txt; r.onclick=fn; $('pick-list').appendChild(r); return r;
}
function openSecPick(catId){
  const host=$('pick-list'); host.innerHTML='';
  $('mpick-title').textContent=t('sec_move');
  $('mpick-cancel').textContent=t('cancel');
  const cur=secDe(catId);
  S.sections.forEach(s=>pickLigne(s.name,()=>{closeModal('m-pick');rangeCat(catId,s.id);},cur===s.id?'on':''));
  pickLigne(t('sec_none'),()=>{closeModal('m-pick');rangeCat(catId,null);},cur?'':'on');
  pickLigne('+ '+t('sec_new'),()=>{closeModal('m-pick');openNewSec(catId);});
  openModal('m-pick');
}
function openSecActs(secId){
  const s=S.sections.find(x=>x.id===secId); if(!s)return;
  const host=$('pick-list'); host.innerHTML='';
  $('mpick-title').textContent=s.name;
  $('mpick-cancel').textContent=t('cancel');
  const i=S.sections.findIndex(x=>x.id===secId);
  pickLigne(t('rename'),()=>{closeModal('m-pick');openRenameSec(secId);});
  if(i>0)pickLigne(t('sec_up'),()=>{closeModal('m-pick');bougeSec(secId,-1);});
  if(i<S.sections.length-1)pickLigne(t('sec_down'),()=>{closeModal('m-pick');bougeSec(secId,1);});
  pickLigne(t('del'),()=>{closeModal('m-pick');supprimeSec(secId);},'del');
  openModal('m-pick');
}
function bougeSec(id,d){
  const i=S.sections.findIndex(x=>x.id===id), j=i+d;
  if(i<0||j<0||j>=S.sections.length)return;
  const a=S.sections[i]; S.sections[i]=S.sections[j]; S.sections[j]=a;
  saveSections(); renderCats();
}
async function supprimeSec(id){
  if(!await lvConfirm(t('sec_del_q'),1))return;
  S.sections=S.sections.filter(x=>x.id!==id);
  Object.keys(S.catSec).forEach(k=>{if(S.catSec[k]===id)delete S.catSec[k];});
  if(S.soloSec===id)S.soloSec=null;
  saveSections(); renderCats();
}
function openNewSec(catId){
  S.editSec=null; S.pendingCatSec=catId||null;
  $('msec-title').textContent=t('sec_new'); $('msec-lbl').textContent=t('sec_name');
  $('i-sec').value=''; openModal('m-sec'); setTimeout(()=>$('i-sec').focus(),60);
}
function openRenameSec(id){
  const s=S.sections.find(x=>x.id===id); if(!s)return;
  S.editSec=id; S.pendingCatSec=null;
  $('msec-title').textContent=t('sec_rename'); $('msec-lbl').textContent=t('sec_name');
  $('i-sec').value=s.name; openModal('m-sec'); setTimeout(()=>$('i-sec').focus(),60);
}
function saveSecModal(){
  const nom=$('i-sec').value.trim(); if(!nom)return;
  if(S.editSec){const s=S.sections.find(x=>x.id===S.editSec); if(s)s.name=nom;}
  else{
    const s={id:'s'+Date.now(),name:nom};
    S.sections.push(s);
    if(S.pendingCatSec)S.catSec[S.pendingCatSec]=s.id;
  }
  S.editSec=null; S.pendingCatSec=null;
  saveSections(); closeModal('m-sec'); renderCats();
}

// ════════ UI : CORBEILLE ════════
function trashListe(items){
  let h='';
  items.forEach(it=>{
    const d=(it.verse&&it.verse.fr)||{};
    h+='<div class="trash-item"><span class="trash-vmeta"><span class="trash-vref">'+besc(d.ref||'')
      +'</span><span class="trash-vcat">'+besc(it.catName?(it.catName.fr||''):'')+'</span></span>'
      +'<span class="trash-acts"><span class="trash-act" data-trestore="'+it.vId+'">'+t('trash_restore')
      +'</span><span class="trash-act del" data-tdel="'+it.vId+'">'+t('trash_delperm')+'</span></span></div>';
  });
  return h;
}
function renderTrash(){
  /* La corbeille tient dans une petite poubelle, à droite de l'en-tête des
     catégories (Emmanuel) ; son contenu s'ouvre juste dessous. */
  const host=$('trash-block'), btn=$('trash-btn'); if(!host||!btn)return;
  if(!S.trash.length){S.trashOpen=false;btn.style.display='none';host.style.display='none';host.innerHTML='';return;}
  btn.style.display='';
  btn.classList.toggle('on',!!S.trashOpen);
  btn.setAttribute('aria-label',t('trash')+' ('+S.trash.length+')');
  btn.title=t('trash')+' ('+S.trash.length+')';
  btn.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V5.2c0-.4.3-.7.7-.7h3.6c.4 0 .7.3.7.7V7M6.5 7l.9 11.6c.1.8.7 1.4 1.5 1.4h6.2c.8 0 1.4-.6 1.5-1.4L17.5 7M10.2 10.5v6M13.8 10.5v6"/></svg><span class="trash-n">'+S.trash.length+'</span>';
  if(!S.trashOpen){host.style.display='none';host.innerHTML='';return;}
  host.style.display='';
  host.innerHTML='<div class="trash-body">'+trashListe(S.trash)
    +'<button class="reset-link" id="trash-empty" style="margin:20px 0 0">'+t('trash_empty_btn')+'</button></div>';
}

// ════════ AUTH UI ════════
let authMode='si';
/* trois temps : se connecter (si), retrouver son mot de passe (forgot),
   créer un compte avec une adresse e-mail (up) */
function setAuth(m){
  authMode=m; clrMsg();
  $('row-pw').style.display=m==='forgot'?'none':'block';
  $('i-pw').setAttribute('autocomplete',m==='up'?'new-password':'current-password');
  $('b-forgot').style.display=m==='up'?'none':'';
  $('b-creer').style.display=m==='forgot'?'none':'';
  $('auth-or').style.display=m==='forgot'?'none':'flex';
  $('b-google').style.display=m==='forgot'?'none':'flex';
  applyLang();
}
function showMsg(txt,kind){const m=$('auth-msg');m.textContent=txt;m.className='auth-msg '+kind;}
function clrMsg(){const m=$('auth-msg');m.className='auth-msg';m.textContent='';}

// ════════ ÉVÉNEMENTS ════════
document.addEventListener('DOMContentLoaded',()=>{
  /* on cale l'horloge sur le serveur, et on la recale dès que la connexion
     revient */
  caleHorloge();
  window.addEventListener('online',caleHorloge);
  modeLit();
  $('b-forgot').onclick=()=>setAuth(authMode==='forgot'?'si':'forgot');
  $('b-creer').onclick=()=>setAuth(authMode==='up'?'si':'up');
