/* ── POURQUOI L'APPRENDRE, PENDANT UNE SÉRIE ──
   Un verset de base porte sa note : un bouton, dans le coin de la question,
   la déplie sous les pastilles, et la replie. Elle repart cachée à chaque
   question, pour ne rien souffler avant qu'on la demande.
   Les propositions aussi, puisqu'Emmanuel les révise comme la question :
   toucher le numéro d'une proposition le remplace par l'icône du coin et
   déplie la note dans le cadre de la proposition elle-même, sans répondre.
   Le cadre se comporte comme une carte de ses diagrammes (Emmanuel : « prends
   exemple sur la skill de diagramme ») : la note glisse en s'ouvrant et son
   texte monte en fondu ; dans la grille à deux colonnes, le cadre déplié
   prend toute la largeur, un cadre resté seul sur sa ligne s'élargit, et les
   autres glissent à leur nouvelle place ; refermé, le cadre garde sa largeur
   le temps que la note se replie, puis la grille se range de nouveau. */
const ICONE_PQ='<svg class="num-pq" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/></svg>';
const MOUV_REDUIT=matchMedia('(prefers-reduced-motion:reduce)').matches;
const E_ENTREE='cubic-bezier(.2,.7,.3,1)', E_SORTIE='cubic-bezier(.4,0,1,1)';
function basculePqOption(b){
  const w=b.querySelector('.opt-pqw'), n=b.querySelector('.a-pq'); if(!w||!n)return;
  const on=!w.classList.contains('on'), grille=$('opts'), avant=relevePropositions(grille);
  clearTimeout(b._rangeT);
  if(!on)b.classList.add('pq-replie');
  w.classList.toggle('on',on); b.classList.toggle('pq-on',on); n.setAttribute('aria-expanded',on?'true':'false');
  const t=w.querySelector('.opt-pq');
  if(b._pqA){b._pqA.cancel();b._pqA=null;}
  if(!MOUV_REDUIT&&t.animate)b._pqA=on?t.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350,easing:E_ENTREE})
                                     :t.animate([{opacity:1},{opacity:0}],{duration:200,easing:E_SORTIE,fill:'forwards'});
  if(on){rangePropositions(grille,avant,b);}
  else b._rangeT=setTimeout(()=>{const av=relevePropositions(grille);b.classList.remove('pq-replie');rangePropositions(grille,av,b);},MOUV_REDUIT?0:260);
}
function relevePropositions(g){
  const m=new Map();
  g.querySelectorAll('.opt').forEach(c=>{const r=c.getBoundingClientRect();m.set(c,{x:r.left,y:r.top,w:r.width,h:r.height});});
  (g._fl||[]).forEach(a=>a.cancel()); g._fl=[];
  return m;
}
/* Le cadre déplié occupe sa ligne entière ; les autres vont par deux, et
   celui qui reste seul sur sa ligne la remplit. Puis chaque cadre glisse de
   son ancienne place à la nouvelle. */
function rangePropositions(g,avant,focus){
  const C=[...g.querySelectorAll('.opt')]; if(!C.length)return;
  C.forEach(c=>{c.style.gridColumn='';});
  const cs=getComputedStyle(g).gridTemplateColumns, n=(cs&&cs!=='none')?cs.split(' ').filter(Boolean).length:1;
  if(n>1){
    const plein=c=>c.classList.contains('pq-on')||c.classList.contains('pq-replie');
    let ligne=[];
    const vide=()=>{if(ligne.length===1)ligne[0].style.gridColumn='1/-1';ligne=[];};
    C.forEach(c=>{if(plein(c)){vide();c.style.gridColumn='1/-1';}else{ligne.push(c);if(ligne.length===n)ligne=[];}});
    vide();
  }
  if(!avant||MOUV_REDUIT)return;
  g._fl=g._fl||[];
  C.forEach(c=>{
    const o=avant.get(c); if(!o||!c.animate)return;
    const r=c.getBoundingClientRect(), dx=o.x-r.left, dy=o.y-r.top;
    if(Math.abs(dx)>.5||Math.abs(dy)>.5)g._fl.push(c.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:340,easing:E_ENTREE,composite:'add'}));
    const dw=Math.abs(o.w-r.width)>.5, dh=c!==focus&&Math.abs(o.h-r.height)>.5;
    if(dw||dh){const k0={},k1={};if(dw){k0.width=o.w+'px';k1.width=r.width+'px';}if(dh){k0.height=o.h+'px';k1.height=r.height+'px';}
      g._fl.push(c.animate([k0,k1],{duration:340,easing:E_ENTREE}));}
  });
}
/* ── UNE NOTE PAR THÈME, À TOUR DE RÔLE ──
   Un même verset de base revient dans plusieurs thèmes, chacun avec sa
   note. Pendant une série, chaque passage du verset montre la note du
   thème suivant (Emmanuel : « faire tourner les notes »), en partant de
   celle du thème où il a été tiré. Le nom du thème se lit entre
   parenthèses après « Pourquoi l'apprendre » ; quand le verset a d'autres
   notes, le toucher déroule la liste de ses thèmes, sans cadre, et en
   choisir un montre sa note, qui devient le point de départ du tour
   suivant. Le tour se garde sur l'appareil, verset par verset. */
const ICONE_CHEV='<svg class="pq-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
const fmtNote=n=>besc(n).replace(/\*([^*]+)\*/g,'<i>$1</i>');
function notesDe(it){
  if(!it||!it.note)return [];
  /* seules tournent les notes des thèmes où le verset est coché ; coché
     dans un seul thème, il garde la note de ce thème (Emmanuel) */
  const tousJ=(IDX_JUM||(IDX_JUM=indexJumeaux()))[cleVerset(it)]||[], vus={}, out=[];
  let g=tousJ.filter(x=>x.cat&&vActif(x.cat,x.v,S.soloCat===x.cat.id)&&(!S.soloCat||S.soloCat===x.cat.id));
  if(!g.length)g=tousJ.filter(x=>x.cat&&x.cat.id===it.catId);
  g.forEach(x=>{const n=x.v.note;if(!n||vus[n])return;vus[n]=1;out.push({theme:(x.cat.name&&x.cat.name.fr)||'',note:n});});
  if(!out.length)out.push({theme:'',note:it.note});
  return out;
}
const clePq=()=>'lv_memo_pq_'+(S.uid||'v');
function tourLit(){try{return JSON.parse(localStorage.getItem(clePq())||'{}')||{};}catch(_){return {};}}
function tourPose(k,i){const t=tourLit();t[k]=i;try{localStorage.setItem(clePq(),JSON.stringify(t));}catch(_){}}
/* la note à montrer : avancer d'un cran pour la question, rester où le
   tour en est pour une proposition */
function rangPq(it,notes,avance){
  if(notes.length<2)return 0;
  const k=cleVerset(it), t=tourLit()[k];
  const propre=Math.max(0,notes.findIndex(x=>x.note===it.note));
  if(typeof t!=='number'||t<0||t>=notes.length){if(avance)tourPose(k,propre);return propre;}
  if(!avance)return t;
  const i=(t+1)%notes.length; tourPose(k,i); return i;
}
function htmlPq(notes,i){
  const n=notes[i], plus=notes.length>1;
  return '<span class="vnote-titre pq-tete"><span class="pq-lab">Pourquoi l’apprendre</span>'
    +(n.theme?' <span class="pq-th'+(plus?' pq-choix" role="button" tabindex="0" aria-expanded="false" title="Choisir la note d’un autre thème':'')+'">('+besc(n.theme)+(plus?ICONE_CHEV:'')+')</span>':'')+'</span>'
    +(plus?'<span class="pq-liste" hidden>'+notes.map((x,j)=>'<span class="pq-l'+(j===i?' on':'')+'" data-pqi="'+j+'" role="button" tabindex="0">'+besc(x.theme)+'</span>').join('')+'</span>':'')
    +'<span class="vnote-pq">'+fmtNote(n.note)+'</span>';
}
/* un geste dans une note : dérouler la liste des thèmes, ou en choisir un ;
   rend vrai quand le geste lui revenait */
function gestePq(e,z,it,notes,pose){
  const ch=e.target.closest&&e.target.closest('.pq-choix');
  if(ch&&z.contains(ch)){const l=z.querySelector('.pq-liste');if(l){l.hidden=!l.hidden;ch.setAttribute('aria-expanded',l.hidden?'false':'true');}return true;}
  const li=e.target.closest&&e.target.closest('.pq-l');
  if(li&&z.contains(li)){const j=+li.dataset.pqi;if(notes[j]){tourPose(cleVerset(it),j);pose(j);}return true;}
  return false;
}
function majPourquoi(){
  const q=S.cur, b=$('q-pq-b'), z=$('q-pq'); if(!b||!z)return;
  const it=q&&q.item, notes=notesDe(it);
  b.classList.toggle('on',!!notes.length); b.setAttribute('aria-expanded','false'); z.hidden=true;
  if(!q)return;
  q.pqNotes=notes; q.pqI=rangPq(it,notes,true);
  z.innerHTML=notes.length?htmlPq(notes,q.pqI):'';
}
function clicPourquoi(e){
  const q=S.cur, z=$('q-pq'); if(!q||!z||!q.pqNotes)return;
  gestePq(e,z,q.item,q.pqNotes,j=>{q.pqI=j;z.innerHTML=htmlPq(q.pqNotes,j);});
}
function basculePourquoi(){
  const b=$('q-pq-b'), z=$('q-pq'); if(!b||!z||!b.classList.contains('on'))return;
  z.hidden=!z.hidden; b.setAttribute('aria-expanded',z.hidden?'false':'true');
}
function majMarquesSerie(){
  const q=S.cur, it=q&&q.item; if(!it)return;
  $('opts').querySelectorAll('.opt').forEach(b=>{
    const o=q.options.find(x=>x.id===b.dataset.oid); if(!o)return;
    const pose=on=>{
      let m=b.querySelector('.omq');
      if(!on){if(m)m.remove();return;}
      if(!m){m=document.createElement('span');m.className='omq';b.appendChild(m);}
      m.innerHTML='<span class="omq-e" title="Ce verset s’écarte de la Bible du site">≠</span>';
    };
    const ecartPossible=!o.libre;
    const e=ECART[o.id];
    if(!ecartPossible){pose(false);return;}
    if(e&&e.res!==undefined&&e.cle===cleVerset(o)){pose(e.res===true);return;}
    pose(false);
    ecartTexte(o.fr&&o.fr.ref,o.fr&&o.fr.text).then(res=>{if(S.cur===q)pose(res===true&&!o.libre);});
  });
}
/* pendant la série : le même signe, en haut du cadre de la question */
function majEcartQuestion(){
  const b=$('q-ecart'); if(!b)return;
  const q=S.cur, it=q&&q.item;
  const vis=it&&!it.libre;
  if(!vis){b.classList.remove('on');return;}
  const e=ECART[it.id];
  if(e&&e.res!==undefined&&e.cle===cleVerset(it)){b.classList.toggle('on',e.res===true);return;}
  b.classList.remove('on');
  ecartTexte(it.fr&&it.fr.ref,it.fr&&it.fr.text).then(res=>{ if(S.cur&&S.cur.item&&S.cur.item.id===it.id)b.classList.toggle('on',res===true&&!S.cur.item.libre); });
}
/* Après un rendu : on compare ce qui ne l'a pas encore été (ou dont le
   texte a changé), puis on allume les signes en place, sans re-rendre. */
function verifieEcarts(){
  catsMode().forEach(c=>{
    c.verses.forEach(v=>{
      if(v.libre)return;
      const k=cleVerset(v), e=ECART[v.id];
      if(e&&e.cle===k)return;
      ECART[v.id]={cle:k,res:undefined};
      ecartTexte(v.fr&&v.fr.ref,v.fr&&v.fr.text).then(res=>{
        /* rien à dire parce que la Bible n'est pas encore chargée (le tiroir
           arrive après la page) : on ne le retient pas, on reviendra voir.
           Sinon le signe ne s'allumerait jamais de toute la visite. */
        if(res===null&&!bibPrete()){ delete ECART[v.id]; relanceEcarts(); return; }
        ECART[v.id]={cle:k,res:res}; poseMarqueEcart(v.id,res===true);
      });
    });
  });
}
let ECART_RELANCE=null, ECART_ESSAIS=0;
function bibPrete(){ const api=bibApi(); return !!(api&&api.index&&api.index()); }
function relanceEcarts(){
  if(ECART_RELANCE||ECART_ESSAIS>20)return;
  ECART_ESSAIS++;
  ECART_RELANCE=setTimeout(()=>{ ECART_RELANCE=null; try{verifieEcarts();}catch(_){} majEcartQuestion(); },1500);
}
const ecartConnu=(v)=>{const e=ECART[v.id];return !!(e&&e.cle===cleVerset(v)&&e.res===true);};
/* Dans la fenêtre du verset : le bloc « Bible du site » se montre quand le
   texte saisi s'écarte, ou quand l'écart est déjà déclaré voulu. */
let MV_ECART_T=null;
function majBlocEcart(){
  const z=$('mv-ecart'); if(!z)return;
  const ref=$('i-rfr').value.trim(), txt=$('i-vfr').value.trim();
  const libre=$('tog-libre').classList.contains('on');
  ecartTexte(ref,txt).then(async res=>{
    if(res!==true&&!libre){z.style.display='none';return;}
    let tb='';
    if(res!==null){ const api=bibApi(); const r=api&&api.ref(ref); const d=r?await livreP(r.slug):null; tb=(d&&texteBible(d,r))||''; }
    $('mv-ecart-lab').textContent=res===true?'Ce texte s\u2019\u00e9carte de la Bible du site':'Le texte suit la Bible du site';
    $('mv-ecart-txt').textContent=tb?'\u00ab\u00a0'+tb+'\u00a0\u00bb':'';
    $('mv-ecart-txt').style.display=tb?'':'none';
    z.style.display='';
  });
}
function majBlocEcartPlusTard(){ clearTimeout(MV_ECART_T); MV_ECART_T=setTimeout(majBlocEcart,450); }
function verseOrigin(vId){return PRE.some(c=>c.verses.some(v=>v.id===vId))?'base':'perso';}
function resetVerseOrig(){
  const catId=S.pendingCat, vId=S.editVerse; if(!catId||!vId)return;
  let orig=null; PRE.forEach(c=>{const v=c.verses.find(x=>x.id===vId); if(v)orig=v;});
  if(!orig){closeModal('m-verse');return;}
  const remet=c=>{const v=c.verses.find(x=>x.id===vId); if(v){v.fr=JSON.parse(JSON.stringify(orig.fr)); delete v.en;}};
  if(isBase(catId)) editBase(catId,remet);
  else{const c=S.customCats.find(x=>x.id===catId); if(c){remet(c); saveCat(c);}}
  closeModal('m-verse'); renderCats();
}
// suppression d'un verset = envoi en corbeille (récupérable)
async function trashVerse(catId,vId){
  const c=effectiveCats().find(x=>x.id===catId); if(!c)return;
  const v=c.verses.find(x=>x.id===vId); if(!v)return;
  const rec={vId, catId, catName:clone(c.name), verse:clone(v), origin:verseOrigin(vId), prog:S.progress[vId]?clone(S.progress[vId]):null, ts:Date.now()};
  if(isBase(catId)) editBase(catId,cc=>{cc.verses=cc.verses.filter(x=>x.id!==vId);});
  else{const cu=S.customCats.find(x=>x.id===catId);if(!cu)return;cu.verses=cu.verses.filter(x=>x.id!==vId);await saveCat(cu);}
  delete S.progress[vId]; marqueSale(vId); saveProgress();
  S.trash.push(rec); saveTrash(); renderCats();
}
async function restoreTrash(vId){
  const idx=S.trash.findIndex(x=>x.vId===vId); if(idx<0)return;
  const rec=S.trash[idx];
  if(!effectiveCats().some(c=>c.id===rec.catId)){lvInfo(t('trash_cat_gone'));return;}
  if(isBase(rec.catId)){ editBase(rec.catId,cc=>{if(!cc.verses.some(x=>x.id===rec.vId))cc.verses.push(rec.verse);cc.moved=(cc.moved||[]).filter(x=>x!==rec.vId);}); }
  else{const cu=S.customCats.find(x=>x.id===rec.catId);if(cu&&!cu.verses.some(x=>x.id===rec.vId)){cu.verses.push(rec.verse);await saveCat(cu);}}
  /* la minuterie de séance ne survit pas à la corbeille : réinjectée telle
     quelle, elle tiendrait le verset à l'écart pendant des centaines de tours */
  if(rec.prog){delete rec.prog.s; S.progress[rec.vId]=rec.prog; marqueSale(rec.vId); saveProgress();}
  S.trash.splice(idx,1); saveTrash(); renderCats();
}
async function deleteTrashPerm(vId){
  /* Un verset de base vient du fichier : rien ne l'efface. Tant qu'il était en
     corbeille, la corbeille le retenait ; une fois effacé pour de bon, il faut
     l'inscrire dans « moved », sinon effectiveCats le fait ressusciter. */
  const rec=S.trash.find(x=>x.vId===vId); if(!rec)return;
  /* suppression définitive : on demande, comme pour vider la corbeille */
  if(!await lvConfirm(t('trash_del_q'),1))return;
  if(rec.origin==='base'&&isBase(rec.catId))
    editBase(rec.catId,c=>{c.moved=(c.moved||[]).concat(vId);});
  S.trash=S.trash.filter(x=>x.vId!==vId); delete S.progress[vId]; marqueSale(vId);
  saveProgress(); saveTrash(); renderTrash();
}
