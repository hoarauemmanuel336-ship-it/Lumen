  /* ── LES GROUPES SONT ARRÊTÉS AU DÉPART DE LA SÉANCE ──
     Le groupe de chaque verset est fixé au moment où la séance commence, pour
     que les places de la cadence ne se vident pas toutes vers le vert en
     cours de route (Emmanuel : « j'avais au moins cinq ou six verts
     d'affilée »). Seule une pastille touchée déplace un
     verset pendant la séance (voir answer et poseDepuisOption) ; le reste du
     travail se lit dans la liste et dans la prochaine séance. */
  S.grp={}; allItems().forEach(i=>{S.grp[i.id]=enJeu(i.id)?GROUPE_DE(i.id):'r';});
  showView('study'); nextQuestion();
}
function nextQuestion(){
  const item=nextItem(); if(!item){endSession();return;}
  S.lastId=item.id;
  let qMode=Math.random()<.5?'vr':'rv';   // mixte, et rien d'autre
  let options=getOptions(item,qMode);
  /* un sens qui n'offre qu'un choix n'est pas une question : on prend l'autre */
  if(options.length<2){const autre=qMode==='vr'?'rv':'vr', o2=getOptions(item,autre); if(o2.length>options.length){qMode=autre;options=o2;}}
  S.cur={item,qMode,options,done:false};
  renderQuestion();
}
function renderQuestion(){
  const q=S.cur,l='fr';
  $('q-label').textContent=t(q.qMode==='vr'?'find_ref':'find_verse');
  const pr=$('q-prompt');
  pr.textContent=q.qMode==='vr'?q.item[l].text:q.item[l].ref;
  pr.className='q-prompt'+(q.qMode==='rv'?' ref':'');
  // relancer l\u2019animation d\u2019entrée
  const qb=$('qbox'); qb.style.animation='none'; void qb.offsetHeight; qb.style.animation='rise .5s cubic-bezier(.2,.7,.3,1) both';
  const opts=$('opts'); opts.className='opts'+(q.qMode==='vr'?' two':''); opts.innerHTML='';
  q.options.forEach((opt,i)=>{
    const b=document.createElement('button');
    b.className='opt'+(q.qMode==='rv'?' refopt':'');
    b.style.animationDelay=(60+i*55)+'ms';
    b.dataset.oid=opt.id;
    const noms={r:t('rap_r'),a:t('rap_a'),v:t('rap_v')};
    const oNotes=notesDe(opt), oI=rangPq(opt,oNotes,false);
    /* pas de pastilles sur la bonne réponse : on la note déjà en haut
       (Emmanuel : « on survole quand on veut, et on appuie sur le bouton
       quand on veut »). */
    b.innerHTML=(opt.id===q.item.id?'':'<span class="odots">'+['r','a','v'].map(k=>'<span class="odot" data-r="'+k+'" title="'+besc(noms[k]||'')+'"></span>').join('')+'</span>')
      /* le numéro d'un verset de base ouvre sa note « pourquoi l'apprendre »
         (voir basculePqOption) ; la bonne réponse l'a aussi, sinon un numéro
         inerte la trahirait */
      +(opt.note
        ?'<span class="num a-pq" title="Pourquoi l’apprendre" aria-label="Pourquoi l’apprendre" aria-expanded="false"><span class="num-n">'+(i+1)+'</span>'+ICONE_PQ+'</span>'
        :'<span class="num">'+(i+1)+'</span>')
      +besc(q.qMode==='vr'?opt[l].ref:opt[l].text)
      +(opt.note?'<span class="opt-pqw"><span class="opt-pqr"><span class="opt-pq">'+htmlPq(oNotes,oI)+'</span></span></span>':'');
    b.addEventListener('click',e=>{
      const d=e.target.closest&&e.target.closest('.odot');
      if(d){ e.preventDefault(); poseDepuisOption(opt.id,d.dataset.r); return; }
      if(e.target.closest&&e.target.closest('.a-pq')){ e.preventDefault(); basculePqOption(b); return; }
      /* le nom du thème déroule les autres thèmes du verset ; en choisir un
         montre sa note */
      {const z=b.querySelector('.opt-pq');
       if(z&&gestePq(e,z,opt,oNotes,j=>{z.innerHTML=htmlPq(oNotes,j);})){e.preventDefault();return;}}
      /* la note dépliée se referme d'un toucher sur son texte, sans répondre
         (une sélection de texte en cours ne la ferme pas) */
      if(e.target.closest&&e.target.closest('.opt-pqw.on')){ e.preventDefault(); if(!(window.getSelection&&String(window.getSelection())))basculePqOption(b); return; }
      pick(opt,b);
    });
    opts.appendChild(b);
  });
  /* LA NOTE REPART DE LA COULEUR DU VERSET. Un verset n'a qu'une mémoire :
     la couleur posée quand la référence s'affichait ressort telle quelle
     quand c'est le verset qui s'affiche, et l'inverse. */
  majEcartQuestion();
  majMarquesSerie();
  q.rappel=rapDe(q.item.id);   // allumée : la couleur du verset aujourd'hui
  q.touche=false;              // ne sera envoyée que si on la touche
  /* première apparition : le verset est rouge d'office, rien n'est exigé */
  q.exige=false;
  majExigence();
  majPourquoi();
  /* Le mot n'est pas écrit sous le point : il reste au survol et pour les
     lecteurs d'écran, sans encombrer la page. */
  {const m={r:t('rap_r'),a:t('rap_a'),v:t('rap_v')};
   document.querySelectorAll('#rappel .rap').forEach(b=>{const x=m[b.dataset.r]||'';b.title=x;b.setAttribute('aria-label',x);});}
  document.querySelectorAll('#rappel .rap').forEach(b=>{b.classList.toggle('choisi',b.dataset.r===q.rappel);b.disabled=false;});
  majPastillesOptions();
  /* sur téléphone, les pastilles des propositions repartent cachées */
  {const tg=$('odots-tog'); if(tg){tg.setAttribute('aria-pressed','false');tg.disabled=false;}}
}
function basculePastillesOptions(){
  const q=S.cur, tg=$('odots-tog'); if(!q||q.done||!tg)return;
  const on=!$('opts').classList.contains('odots-on');
  $('opts').classList.toggle('odots-on',on);
  tg.setAttribute('aria-pressed',on?'true':'false');
}
/* allume, sur chaque proposition, la couleur de son verset ; pour la bonne
   réponse, c'est la couleur choisie en haut, puisque c'est le même verset */
function majPastillesOptions(){
  const q=S.cur; if(!q)return;
  $('opts').querySelectorAll('.opt').forEach(b=>{
    const id=b.dataset.oid, k=(id===q.item.id)?q.rappel:rapDe(id);
    b.querySelectorAll('.odot').forEach(d=>d.classList.toggle('choisi',d.dataset.r===k));
  });
}
/* une pastille touchée sur une proposition : la bonne réponse passe par la
   note du haut (c'est le même verset) ; une autre proposition reçoit sa
   couleur tout de suite, comme depuis la liste, et change de groupe dans la
   séance en cours (un rouge rejoint la fenêtre des rouges) */
function poseDepuisOption(id,k){
  const q=S.cur; if(!q||q.done||!couleurValide(k))return;
  if(id===q.item.id){ noteRappel(k); majPastillesOptions(); return; }
  poseNiveau(id,k);
  if(S.grp){
    S.grp[id]=(k==='a')?'j':k;
    if(k==='r'){ S.fenR=S.fenR||[]; if(!S.fenR.includes(id))S.fenR.push(id); }
  }
  majPastillesOptions();
}
/* La note reste modifiable tant qu'on n'a pas répondu : toucher un autre
   point change d'avis. Elle se fige au moment de la réponse. */
function noteRappel(r){
  if(!S.cur||S.cur.done)return;
  /* la pastille allumée est la couleur du verset : la toucher, c'est la
     poser ; on ne peut la retirer qu'à la première apparition, où rien
     n'est encore posé */
  if(S.cur.rappel===r&&S.cur.exige){S.cur.rappel=null;S.cur.touche=false;}
  else {S.cur.rappel=r;S.cur.touche=true;}
  document.querySelectorAll('#rappel .rap').forEach(b=>b.classList.toggle('choisi',b.dataset.r===S.cur.rappel));
  majExigence();
  majPastillesOptions();
}
function majExigence(){
  const q=S.cur; const on=!!(q&&q.exige&&!q.rappel&&!q.done);
  const o=$('opts'); if(o)o.classList.toggle('attend',on);
}
function pick(opt,btn){
  if(S.cur.done)return;
  if(S.cur.exige&&!S.cur.rappel){
    const e=$('rappel'); if(e){e.classList.remove('secoue');void e.offsetWidth;e.classList.add('secoue');}
    return;
  }
  S.cur.done=true;
  const q=S.cur, ok=opt.id===q.item.id;
  (S.vus=S.vus||{})[q.item.id]=q.item; if(!ok)(S.rates=S.rates||{})[q.item.id]=q.item;
  const dit=q.touche?q.rappel:null;
  if(dit)S.rap[dit]=(S.rap[dit]||0)+1;
  answer(q.item.id,ok,dit); saveProgressGroupe();
  document.querySelectorAll('#rappel .rap').forEach(b=>b.disabled=true);
  {const tg=$('odots-tog'); if(tg)tg.disabled=true;}
  $('opts').querySelectorAll('.opt').forEach(b=>{
    b.disabled=true;
    if(b.dataset.oid===q.item.id)b.classList.add(ok?'ok':'reveal');
    else if(b.dataset.oid===opt.id&&!ok)b.classList.add('bad');
  });
  coupeTic(); TIC=setTimeout(()=>{TIC=null;nextQuestion();}, ok?750:4000);
}
function endSession(){
  coupeTic();
  videAttente();      // la séance se termine : rien ne reste en attente
  showView('summary');
  /* ── LE BILAN DE LA SÉRIE (Emmanuel) ──
     La couleur d'un verset est ton jugement à toi ; une bonne réponse ne
     prouve rien. Le bilan ne donne donc pas de pourcentage de bonnes
     réponses : il dit combien de versets ont été vus, où ils en sont dans
     tes trois couleurs, et lesquels ont été manqués, avec leur couleur
     d'à présent. */
  const vus=Object.keys(S.vus||{}), n=vus.length;
  $('sum-num').textContent=n;
  $('sum-sub').textContent=t(n===1?'seen1':'seen');
  const coul={r:0,a:0,v:0}; vus.forEach(id=>{coul[levelOf(id)]=(coul[levelOf(id)]||0)+1;});
  const pastille=k=>'<span class="sum-dot" style="background:var(--'+({r:'rouge',a:'ambre',v:'vert'})[k]+')"></span>';
  $('sum-detail').innerHTML=n?['r','a','v'].map(k=>'<span class="sum-c">'+pastille(k)+'<b>'+coul[k]+'</b></span>').join(''):'';
  const libelle=it=>{const d=it.fr||{};return d.ref||d.text||'';};
  const rates=Object.keys(S.rates||{});
  $('sum-rap').innerHTML=!n?'':(rates.length
    ?'<div class="sum-t">'+besc(t('missed'))+'</div><ul class="sum-liste">'+rates.map(id=>'<li>'+pastille(levelOf(id))+'<span>'+besc(libelle(S.rates[id]))+'</span></li>').join('')+'</ul>'
    :'');
  S.soloCat=null; S.soloSec=null;
  renderCats();
}

// ════════ CRUD CATÉGORIES ════════
function moveVerse(srcId,vId,dstId){
  const src=effectiveCats().find(c=>c.id===srcId); if(!src)return;
  const v=src.verses.find(x=>x.id===vId); if(!v)return;
  const vc=JSON.parse(JSON.stringify(v));
  if(isBase(srcId)) editBase(srcId,c=>{c.verses=c.verses.filter(x=>x.id!==vId);c.moved=(c.moved||[]).concat(vId);});
  else { const c=S.customCats.find(x=>x.id===srcId); if(c){c.verses=c.verses.filter(x=>x.id!==vId); saveCat(c);} }
  if(isBase(dstId)) editBase(dstId,c=>{if(!c.verses.some(x=>x.id===vId))c.verses.push(vc);c.moved=(c.moved||[]).filter(x=>x!==vId);});
  else { const c=S.customCats.find(x=>x.id===dstId); if(c&&!c.verses.some(x=>x.id===vId)){c.verses.push(vc); saveCat(c);} }
  S.open[dstId]=true; renderCats();
}
function openMoveVerse(srcId,vId){
  const host=$('move-list'); host.innerHTML='';
  $('mmove-title').textContent='Déplacer le verset dans…';
  $('mmove-cancel').textContent='Annuler';
  // les catégories sont proposées dans l'ordre des sections, chacune portant
  // le nom de la sienne : on sait où l'on envoie le verset
  groupesCats().forEach(g=>{
    g.cats.filter(c=>c.id!==srcId).forEach(c=>{
      const r=document.createElement('div'); r.className='move-row';
      r.innerHTML='<span>'+besc(c.name.fr||'')+'</span>'+(g.sec?'<span class="move-sec">'+besc(g.sec.name)+'</span>':'');
      r.onclick=()=>{closeModal('m-move');moveVerse(srcId,vId,c.id);};
      host.appendChild(r);
    });
  });
  if(!host.children.length){const e=document.createElement('div');e.className='srch-vide';e.textContent='Aucune autre catégorie.';host.appendChild(e);}
  openModal('m-move');
}
let SKIDX=-1;
function skItems(){return Array.from(document.querySelectorAll('#srch-results .srch-v'));}
function skMaj(){const its=skItems();its.forEach((x,j)=>x.classList.toggle('kact',j===SKIDX));if(SKIDX>=0&&its[SKIDX]&&its[SKIDX].scrollIntoView)its[SKIDX].scrollIntoView({block:'nearest'});}
