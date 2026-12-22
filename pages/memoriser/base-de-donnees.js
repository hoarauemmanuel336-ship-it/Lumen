/* ── PASSAGES ET FICHES RETIRÉS ──
   Mémoriser ne garde que des versets (Emmanuel, des passages et des
   fiches : « supprime les »). Une catégorie, ou un élément de la corbeille,
   marqué passage ('p') ou fiche ('c') ne se lit plus, et s'efface de la base
   à la première lecture, avec sa progression, ses coches et son rangement ;
   une section qui ne rangeait que de telles catégories part avec elles. */
function enVersets(x){const k=x&&x.kind;return k!=='p'&&k!=='c';}
async function retireAnciens(anciens,corbeille){
  if(!anciens.length&&!corbeille)return;
  const ids=anciens.map(c=>c.id), restent=effectiveCats();
  const vids=[]; anciens.forEach(c=>(c.verses||[]).forEach(v=>{if(v&&v.id&&!restent.some(r=>r.verses.some(w=>w.id===v.id)))vids.push(v.id);}));
  const secs=S.sections.filter(x=>ids.some(id=>S.catSec[id]===x.id)&&!S.customCats.some(c=>S.catSec[c.id]===x.id)).map(x=>x.id);
  ids.forEach(id=>{delete S.catSec[id];delete S.offC[id];delete S.open[id];});
  S.selCats=S.selCats.filter(id=>!ids.includes(id));
  S.sections=S.sections.filter(x=>!secs.includes(x.id));
  vids.forEach(id=>{if(S.progress[id]){delete S.progress[id];marqueSale(id);}Object.keys(S.offV).forEach(k=>{if(k.endsWith('|'+id))delete S.offV[k];});});
  if(ids.length){savePrefs();saveSections();saveProgress();}
  if(corbeille)saveTrash();
  for(const id of ids){try{await ucol('categories').doc(id).delete();}catch(e){console.warn('retrait',e);}}
}
/* ── ÉCRITURE PAR VERSET, FUSIONNÉE ──
   Pour que deux appareils (ou un appareil resté hors ligne) ne s'écrasent
   pas l'un l'autre, on n'envoie que les versets modifiés depuis le dernier
   envoi, fusionnés dans le document (merge) ; un verset retiré est effacé
   champ par champ. */
let SALES={};
function marqueSale(id){SALES[id]=1;}
function peutEcrire(){return !!(S.uid&&S.charge);}
function saveProgress(){
  if(!peutEcrire()){return Promise.resolve();}
  const ids=Object.keys(SALES); SALES={};
  const items={};
  ids.forEach(id=>{items[id]=S.progress[id]?S.progress[id]:firebase.firestore.FieldValue.delete();});
  return udoc('meta/progress').set({items:items,step:S.step},{merge:true}).catch(e=>console.warn('sync progress',e));
}
/* ── ENREGISTREMENT GROUPÉ ──
   Les réponses rapprochées partent ensemble, une fois toutes les quatre
   secondes au plus, pour ménager la connexion du téléphone. Rien n'est
   perdu : l'attente est vidée à la fin de la séance et dès que la page passe
   en arrière-plan. */
let ATTENTE=null;
function saveProgressGroupe(){ if(ATTENTE)return; ATTENTE=setTimeout(()=>{ATTENTE=null;saveProgress();},4000); }
function videAttente(){ if(ATTENTE){clearTimeout(ATTENTE);ATTENTE=null;saveProgress();} }
document.addEventListener('visibilitychange',()=>{if(document.hidden)videAttente();});
window.addEventListener('pagehide',videAttente);
function savePrefs(){syncSelCats();if(!peutEcrire())return;udoc('meta/prefs').set({v:2,selCats:S.selCats,offV:Object.keys(S.offV),offC:Object.keys(S.offC),connues:effectiveCats().map(c=>c.id),hidCats:S.hidCats}).catch(e=>console.warn('sync prefs',e));}
function saveCat(c){if(!peutEcrire())return Promise.resolve();return ucol('categories').doc(c.id).set({name:c.name,verses:c.verses});}
function saveBaseEdits(){if(!peutEcrire())return;udoc('meta/baseEdits').set({cats:S.baseEdits}).catch(e=>console.warn('sync baseEdits',e));}
function saveTrash(){if(!peutEcrire())return;udoc('meta/trash').set({items:S.trash}).catch(e=>console.warn('sync trash',e));}
function saveSections(){if(!peutEcrire())return;udoc('meta/sections').set({list:S.sections,of:S.catSec}).catch(e=>console.warn('sync sections',e));}

/* ── Écoute en direct ──
   Chaque source est suivie séparément. On ignore l'écho de nos propres
   écritures, on ignore un état identique à celui déjà appliqué, et une
   session en cours reste maîtresse de sa progression jusqu'à sa fin. */
let LIVE_OFF=[], LIVE_SIG={};
function couperLive(){LIVE_OFF.forEach(f=>{try{f();}catch(e){}});LIVE_OFF=[];LIVE_SIG={};}
function enSession(){const e=$('study');return !!e&&e.style.display==='block';}
function veille(cle,ref,applique){
  if(!ref||typeof ref.onSnapshot!=='function')return;
  LIVE_OFF.push(ref.onSnapshot(sn=>{
    if(sn.metadata&&sn.metadata.hasPendingWrites)return;
    const d=sn.docs?sn.docs.map(x=>Object.assign({id:x.id},x.data())):(sn.exists?sn.data():null);
    const emp=JSON.stringify(d);
    if(LIVE_SIG[cle]===emp)return;
    LIVE_SIG[cle]=emp;
    if(applique(d,sn)===false){delete LIVE_SIG[cle];return;}
    if(!enSession())renderCats();
  },e=>console.warn('sync '+cle,e)));
}
function ecouteLive(){
  couperLive(); if(!S.uid)return;
  veille('progress',udoc('meta/progress'),d=>{
    if(enSession())return false;
    /* ── LES COULEURS NE SE PERDENT JAMAIS EN ROUTE ──
       Une copie absente (appareil hors ligne, mémoire de l'appareil vidée)
       ne remplace pas les couleurs déjà connues : le document des couleurs
       n'est jamais supprimé, son absence ne dit donc rien. Et chaque verset
       garde la couleur la plus récente des deux côtés, appareil ou nuage :
       une copie ancienne, lue hors ligne au chargement, ne l'emporte pas
       sur ce qui a été fait depuis ailleurs, et ce qui a été fait ici
       depuis ne se perd pas. */
    const srv=(d&&d.items)||null;
    if(!srv){ if(Object.keys(S.progress).length)return false; S.progress={}; S.step=(d&&d.step)||0; return; }
    const quand=p=>Date.parse((p&&p.t)||0)||0;
    const fusion=Object.assign({},srv); let aEnvoyer=false;
    Object.keys(S.progress).forEach(id=>{
      const l=S.progress[id], r=srv[id];
      if(!r){ if(SALES[id])fusion[id]=l; return; }
      if(quand(l)>quand(r)){ fusion[id]=l; marqueSale(id); aEnvoyer=true; }
    });
    /* un verset retiré ici et pas encore envoyé reste retiré */
    Object.keys(SALES).forEach(id=>{ if(!S.progress[id])delete fusion[id]; });
    S.progress=fusion; S.step=Math.max(S.step||0,(d&&d.step)||0);
    if(aEnvoyer)saveProgressGroupe();
  });
  veille('prefs',udoc('meta/prefs'),d=>{
    if(!d)return false;
    S.selCats=d.selCats||[];
    S.offV={}; (d.offV||[]).forEach(id=>S.offV[id]=1); offVParTheme();
    if(d.v>=2){S.offC={};(d.offC||[]).forEach(id=>S.offC[id]=1);}
    S.hidCats=d.hidCats||[];
  });
  veille('baseEdits',udoc('meta/baseEdits'),d=>{S.baseEdits=(d&&d.cats)||{};Object.keys(S.baseEdits).forEach(k=>{S.baseEdits[k]=catFr(S.baseEdits[k]);});});
  veille('trash',udoc('meta/trash'),d=>{S.trash=((d&&d.items)||[]).filter(enVersets).map(corbeilleFr);});
  veille('categories',ucol('categories'),d=>{S.customCats=(d||[]).filter(enVersets).map(catFr);});
  veille('sections',udoc('meta/sections'),d=>{S.sections=(d&&d.list)||[];S.catSec=(d&&d.of)||{};});
}

// ════════ UI : CATÉGORIES & MÉMOIRE ════════
function elementCat(cat){
    /* la coche de la catégorie dit si elle est active ; la barre et le
       pourcentage comptent tous ses versets, cochés ou non : ils restent
       toujours allumés et disent où l'on en est (Emmanuel) */
    const allumee=!S.offC[cat.id];
    const actifs=cat.verses.filter(vv=>vActif(cat,vv,true));
    const sel=allumee&&cat.verses.length&&actifs.length===cat.verses.length;
    const part=allumee&&!sel;
    const open=!!S.open[cat.id];
    let r=0,a=0,v=0;
    const tousV=cat.verses;
    tousV.forEach(vv=>{const l=levelOf(vv.id);if(l==='r')r++;else if(l==='a')a++;else v++;});
    const tot=tousV.length||1;
    const dist='<i class="r" style="width:'+(r/tot*100)+'%"></i><i class="a" style="width:'+(a/tot*100)+'%"></i><i class="v" style="width:'+(v/tot*100)+'%"></i>'+(tousV.length?'':'<i class="e" style="width:100%"></i>');
    /* le pourcentage : un rouge compte zéro, un jaune la moitié, un vert tout */
    let acquis=0; tousV.forEach(vv=>acquis+=Math.min(NIVEAU_ACQUIS,niveauEffectif(vv.id)));
    const pct=tousV.length?Math.round(acquis/(NIVEAU_ACQUIS*tousV.length)*100):0;
    const pctTxt=pct+'\u00a0%';
    const div=document.createElement('div');
    div.className='cat'+(sel?' sel':part?' part':'')+(allumee?'':' coff')+(open?' open':'');
    div.dataset.id=cat.id;
    let body='<div class="cat-body">';
    cat.verses.forEach(vv=>{
      const l=levelOf(vv.id);
      /* la coche montre si le verset entre dans les séries : dans une
         catégorie éteinte, aucun verset ne paraît coché */
      const voff=!!S.offV[kv(cat,vv)]||!allumee;
      /* la marque « s'écarte de la Bible ». Un verset présent dans plusieurs
         catégories n'a pas de signe (Emmanuel : « supprime l'icône ») : sa
         progression reste partagée. */
      let mq='';
      if(!vv.libre&&!cat.base){
        mq+='<span class="mq mq-ecart'+(ecartConnu(vv)?' on':'')+'" data-ecart="'+vv.id+'" role="button" title="'+('Le texte s\u2019\u00e9carte de la Bible du site. Toucher si c\u2019est voulu, pour ne plus le signaler.')+'">\u2260</span>';
      }
      body+='<div class="vrow'+(voff?' voff':'')+(cat.base?' vbase'+(S.noteV[vv.id]?' note-on':''):'')+'"><span class="v-check'+(voff?'':' on')+'" data-togv="'+vv.id+'" title="Inclure ou exclure des révisions"></span><span class="vline" '+(cat.base?'data-notev':'data-editv')+'="'+vv.id+'"><span class="vref">'+besc(vv.fr.ref)+'</span><span class="vtext">'+besc(trunc(vv.fr.text,58))+'</span>'+(mq?'<span class="vmq">'+mq+'</span>':'')+'</span>'/* le compteur d'expositions compte toujours, il ne s'affiche pas
             (Emmanuel : « retire l'affichage, pas le système ») */+'<span class="lvl">'
        /* les trois points se touchent : on pose la couleur d'ici, sans attendre
           que le verset passe en séance (Emmanuel) */
        +['r','a','v'].map(k=>'<span class="dot '+k+(l===k?' act':'')+'" data-niv="'+k+'" data-nivid="'+vv.id+'" role="button" title="'+besc(t('rap_'+k))+'" aria-label="'+besc(t('rap_'+k))+'"></span>').join('')+'</span>'
        +(cat.base
          /* le verset de base se lit en entier, puis sa note : pourquoi l'apprendre */
          ?'<div class="vnote"><p class="vnote-texte">'+besc(vv.fr.text)+'</p>'+(vv.note?'<p class="vnote-titre">Pourquoi l’apprendre</p><p class="vnote-pq">'+besc(vv.note).replace(/\*([^*]+)\*/g,'<i>$1</i>')+'</p>':'')/* *mot* : une translittération, en italique */+'</div></div>'
          :'<span class="mov-v" data-movev="'+vv.id+'" title="'+('Déplacer dans…')+'">\u21C4</span>'
          +'<span class="del-v" data-delv="'+vv.id+'">×</span></div>');
    });
    if(!cat.base)body+='<div class="cat-custom-acts"><span class="bandeau-mini"><span class="mini-act" data-addv="1">+ '+t('addverse')+'</span><span class="mini-act" data-editc="1">'+t('rename')+'</span><span class="mini-act" data-secc="1">'+t('sec_range')+'</span>'+(cat.base?'<span class="mini-act" data-restorec="1">'+t('cat_restore')+'</span>':'')+'<span class="mini-act del" data-delc="1">'+t('del')+'</span></span></div>';
    body+='</div>';
    div.innerHTML='<div class="cat-row"><span class="cat-check" data-act="sel"></span><span class="cat-name" data-act="exp"><span class="cat-nom-t">'+besc(cat.name.fr||'')+'</span><span class="cat-ecart'+(catEcart(cat)?' on':'')+'" data-catecart="'+cat.id+'" role="button" title="Des versets de cette catégorie s’écartent de la Bible du site. Toucher pour les voir.">≠</span></span><span class="cat-dist" data-act="exp">'+dist+'</span><span class="cat-pct" data-act="exp">'+pctTxt+'</span><span class="cat-go" data-act="solo" title="'+('Lancer cette catégorie')+'" aria-label="'+('Lancer cette catégorie')+'">\u25b7</span><span class="cat-chev" data-act="exp">\u203A</span></div>'+body;
    return div;
}
/* Sans aucune section, la liste montre les six premières catégories, puis
   « Afficher tout ». Dès qu'une section existe, les catégories se rangent
   par section, et chaque section se replie. */
function elementSection(sec,cats){
  const id=sec?sec.id:'__libres', ouverte=secOuverte(id);
  const w=document.createElement('div');
  w.className='sec'+(ouverte?' open':'');
  w.dataset.sid=id;
  const tete=document.createElement('div');
  tete.className='sec-head'; tete.dataset.sectog=id;
  tete.setAttribute('role','button'); tete.setAttribute('tabindex','0');
  const sEc=cats.some(catEcart);
  let h='<span class="sec-nom">'+besc(sec?sec.name:t('sec_libres'))+'</span>'
    +'<span class="sec-mq"><span class="sec-mq-ecart'+(sEc?' on':'')+'" data-sececart="'+id+'" role="button" title="Des versets de cette section s’écartent de la Bible du site. Toucher pour les voir.">≠</span>'
    +'</span>'
    +'<span class="sec-n">'+cats.length+'</span>';
  if(sec){
    if(cats.length)h+='<span class="sec-go" data-secgo="'+id+'" role="button" tabindex="0" title="'+t('sec_start')+'" aria-label="'+t('sec_start')+'">▷</span>';
    if(!sec.base)h+='<span class="sec-menu" data-secact="'+id+'" role="button" tabindex="0" aria-label="'+t('sec_rename')+'">⋯</span>';
  }
  h+='<span class="sec-chev">›</span>';
  tete.innerHTML=h;
  w.appendChild(tete);
  const corps=document.createElement('div'); corps.className='sec-corps';
  if(!cats.length)corps.innerHTML='<div class="sec-vide">'+t('sec_empty')+'</div>';
  else cats.forEach(c=>corps.appendChild(elementCat(c)));
  w.appendChild(corps);
  return w;
}
let IDX_JUM=null;
function renderCats(){
  majMode();
  IDX_JUM=null;
  partageProgression();
  const host=$('cat-list'); host.innerHTML='';
