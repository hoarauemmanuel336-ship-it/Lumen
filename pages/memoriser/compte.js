  /* ── L'ADRESSE CONFIRMÉE ──
     La base n'ouvre son espace qu'à une adresse confirmée. Un compte créé
     par e-mail reçoit le lien de confirmation, puis se déconnecte : la
     connexion suivante, une fois le lien ouvert, porte la confirmation.
     Une connexion par e-mail encore sans confirmation renvoie le lien et se
     défait de même ; la page ne la charge pas. Google confirme l'adresse
     de lui-même. */
  const pasConfirme=async u=>{try{auth.languageCode='fr';}catch(_){} try{await u.sendEmailVerification();}catch(_){} await auth.signOut();};
  const erreurAuth=e=>{const c=(e&&e.code)||'';
    return c==='auth/invalid-credential'||c==='auth/wrong-password'||c==='auth/user-not-found'?'Identifiants incorrects.'
      :c==='auth/invalid-email'?'Adresse e-mail invalide.'
      :c==='auth/email-already-in-use'?'Un compte existe déjà avec cette adresse.'
      :c==='auth/weak-password'?'Le mot de passe doit compter au moins six caractères.'
      :c==='auth/operation-not-allowed'?'L’inscription par e-mail n’est pas encore ouverte.'
      :'Échec de la connexion.';};
  $('b-submit').onclick=async()=>{
    const em=$('i-email').value.trim(),pw=$('i-pw').value; clrMsg();
    try{
      if(authMode==='forgot'){await auth.sendPasswordResetEmail(em);showMsg(t('reset_sent'),'ok');}
      else if(authMode==='up'){
        if(pw.length<6){showMsg('Le mot de passe doit compter au moins six caractères.','err');return;}
        const c=await auth.createUserWithEmailAndPassword(em,pw); await pasConfirme(c.user);
        setAuth('si'); showMsg('Compte créé. Ouvrez le lien de confirmation reçu par e-mail, puis connectez-vous.','ok');
      }
      else{
        const c=await auth.signInWithEmailAndPassword(em,pw);
        if(c&&c.user&&!c.user.emailVerified){await pasConfirme(c.user);showMsg('Votre adresse n’est pas encore confirmée. Un nouvel e-mail de confirmation vient de vous être envoyé : ouvrez son lien, puis reconnectez-vous.','err');}
      }
    }catch(e){showMsg(erreurAuth(e),'err');}
  };
  ['i-email','i-pw'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')$('b-submit').click();}));
  $('b-google').onclick=async()=>{try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}catch(e){showMsg(e.message,'err');}};
  $('auth-ouvrir').onclick=(e)=>{e.stopPropagation();
    if(!(auth.currentUser)) return;
    document.getElementById('macct-t').textContent='Mon compte';
    document.getElementById('macct-mail').textContent=(auth.currentUser&&auth.currentUser.email)||'';
    document.getElementById('macct-notes').textContent='Mes notes';
    document.getElementById('auth-logout').textContent='Déconnexion';
    document.getElementById('auth-overlay').classList.add('ouvert');
  };
  document.getElementById('macct-x').onclick=()=>document.getElementById('auth-overlay').classList.remove('ouvert');
  document.getElementById('auth-overlay').addEventListener('click',(ev)=>{if(ev.target===ev.currentTarget)ev.currentTarget.classList.remove('ouvert');});
  document.getElementById('auth-logout').onclick=()=>{auth.signOut();document.getElementById('auth-overlay').classList.remove('ouvert');};
  document.addEventListener('keydown',(ev)=>{if(ev.key==='Escape'){var o=document.getElementById('auth-overlay');if(o)o.classList.remove('ouvert');if($('m-conf').classList.contains('on'))confFin(false);closeModal('m-info');closeModal('m-pick');closeModal('m-sec');}});
  $('start-btn').onclick=()=>{S.soloCat=null;S.soloSec=null;startSession();};
  $('finish-btn').onclick=endSession;
  $('sum-back').onclick=()=>{showView('setup');ecouteLive();};
  $('mode-b').onclick=()=>vaMode('b');
  $('mode-v').onclick=()=>vaMode('v');
  $('add-cat').onclick=openNewCat;
  $('restore-base').onclick=async()=>{if(!(S.hidCats||[]).length)return;if(!await lvConfirm(t('base_restore_q')))return;S.hidCats=[];savePrefs();renderCats();};
  $('add-sec').onclick=()=>openNewSec(null);
  $('mpick-cancel').onclick=()=>closeModal('m-pick');
  $('mpick-x').onclick=()=>closeModal('m-pick');
  $('mmove-x').onclick=()=>closeModal('m-move');
  $('msec-cancel').onclick=()=>closeModal('m-sec');
  $('msec-ok').onclick=saveSecModal;
  $('i-sec').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveSecModal();}});
  $('sel-all').onclick=toggleSelectAll;
  $('cat-more').onclick=()=>{S.showAllCats=!S.showAllCats;renderCats();};
  $('trash-btn').onclick=()=>{S.trashOpen=!S.trashOpen;renderTrash();};
  $('trash-block').addEventListener('click',e=>{
    const rst=e.target.closest('[data-trestore]'); if(rst){restoreTrash(rst.dataset.trestore);return;}
    const tdl=e.target.closest('[data-tdel]'); if(tdl){deleteTrashPerm(tdl.dataset.tdel);return;}
    if(e.target.closest('#trash-empty')){emptyTrash();return;}
  });
  // les pastilles
  $('q-ecart').addEventListener('click',()=>{ const it=S.cur&&S.cur.item; if(it)accepteEcart(it.catId,it.id); });
  $('odots-tog').addEventListener('click',basculePastillesOptions);
  $('q-pq-b').addEventListener('click',basculePourquoi);
  $('q-pq').addEventListener('click',clicPourquoi);
  $('q-pq').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute&&e.target.getAttribute('role')==='button'){e.preventDefault();e.target.click();}});
  $('rappel').addEventListener('click',e=>{
    const b=e.target.closest?e.target.closest('.rap'):null;
    if(b&&!b.disabled)noteRappel(b.dataset.r);
  });
  /* Clavier pendant l'étude : les chiffres 1 à 4 répondent, et les initiales
     des trois couleurs posent la note (r comme rouge, j comme jaune, v comme
     vert) sans quitter le clavier. */
  document.addEventListener('keydown',e=>{
    if($('study').style.display!=='block'||!S.cur||S.cur.done)return;
    /* pas pendant une saisie (recherche, onglet Bible…) ni avec Ctrl/Alt/Cmd,
       sinon taper « Jean 3:16 » répondait à la question en cours */
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(document.querySelector('.overlay.on,#auth-overlay.ouvert'))return;
    const c={r:'r',j:'a',v:'v'}[String(e.key).toLowerCase()];
    if(c){noteRappel(c);return;}
    const n=parseInt(e.key);
    if(n>=1&&n<=S.cur.options.length){const btns=$('opts').querySelectorAll('.opt');if(btns[n-1])btns[n-1].click();}
  });
  // sections au clavier : entrée et espace valent une touche
  $('cat-list').addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    const el=e.target.closest?e.target.closest('[data-secgo],[data-secact],[data-sectog]'):null;
    if(!el)return;
    e.preventDefault(); el.click();
  });
  // délégation catégories
  $('cat-list').addEventListener('click',async e=>{
    // en-têtes de section : traités avant les catégories, car ils vivent hors
    // de tout élément .cat
    const sme=e.target.closest('[data-sececart]');
    if(sme){
      const sid=sme.dataset.sececart;
      const g=groupesCats().find(x=>(x.sec?x.sec.id:'__libres')===sid);
      if(g)suitTrace(g.cats);
      return;
    }
    const cme=e.target.closest('[data-catecart]');
    if(cme){
      const c=effectiveCats().find(x=>x.id===cme.dataset.catecart);
      if(c)suitTrace([c]);
      return;
    }
    const sgo=e.target.closest('[data-secgo]');
    if(sgo){S.soloCat=null;S.soloSec=sgo.dataset.secgo;startSession();return;}
    const sact=e.target.closest('[data-secact]');
    if(sact){openSecActs(sact.dataset.secact);return;}
    const stog=e.target.closest('[data-sectog]');
    if(stog){
      const sid=stog.dataset.sectog;
      S.secOpen[sid]=!secOuverte(sid);
      const w=stog.closest('.sec'); if(w)w.classList.toggle('open',secOuverte(sid));
      return;
    }
    const catEl=e.target.closest('.cat'); if(!catEl)return; const id=catEl.dataset.id;
    const togv=e.target.closest('[data-togv]');
    /* cocher un verset suffit à le faire entrer dans les séries (Emmanuel) :
       dans une catégorie éteinte, où aucun verset ne paraît coché, cocher un
       verset allume la catégorie avec ce seul verset coché */
    /* une catégorie allumée dont on décoche le dernier verset s'éteint
       d'elle-même ; ses versets reprennent leur coche, qui ne se voit pas
       tant qu'elle est éteinte (Emmanuel) */
    const eteintSiVide=()=>{const c=effectiveCats().find(x=>x.id===id);
      if(c&&!S.offC[id]&&c.verses.length&&c.verses.every(v=>S.offV[kv(c,v)])){S.offC[id]=1;c.verses.forEach(v=>delete S.offV[kv(c,v)]);}};
    if(togv){const vid=togv.dataset.togv, k=id+'|'+vid;
      if(S.offC[id]){const c=effectiveCats().find(x=>x.id===id);if(c)c.verses.forEach(v=>{if(v.id!==vid)S.offV[kv(c,v)]=1;});delete S.offV[k];delete S.offC[id];}
      else if(S.offV[k])delete S.offV[k];else{S.offV[k]=1;eteintSiVide();}
      savePrefs();renderCats();return;}
    const ecv=e.target.closest('[data-ecart]');
    if(ecv){accepteEcart(id,ecv.dataset.ecart);return;}
    const niv=e.target.closest('[data-niv]');
    if(niv){poseNiveau(niv.dataset.nivid,niv.dataset.niv);return;}
    const notev=e.target.closest('[data-notev]');
    if(notev){const vid=notev.dataset.notev;S.noteV[vid]=!S.noteV[vid];const r=notev.closest('.vrow');if(r)r.classList.toggle('note-on',!!S.noteV[vid]);return;}
    const editv=e.target.closest('[data-editv]');
    const movv=e.target.closest('[data-movev]');
    const delv=e.target.closest('[data-delv]');
    const addv=e.target.closest('[data-addv]');
    const editc=e.target.closest('[data-editc]');
    const delc=e.target.closest('[data-delc]');
    const secc=e.target.closest('[data-secc]');
    const restorec=e.target.closest('[data-restorec]');
    const act=e.target.closest('[data-act]');
    if(movv){openMoveVerse(id,movv.dataset.movev);return;}
    if(delv){await trashVerse(id,delv.dataset.delv);return;}
    if(editv){openEditVerse(id,editv.dataset.editv);return;}
    if(addv){openAddVerse(id);return;}
    if(editc){openRenameCat(id);return;}
    if(secc){openSecPick(id);return;}
    if(delc){await delCatById(id);return;}
    if(restorec){await restoreCatBase(id);return;}
    if(act&&act.dataset.act==='solo'){S.soloCat=id;S.soloSec=null;startSession();return;}
    /* la coche d'une catégorie fait « tout cocher, tout décocher »
       (Emmanuel) : décochée ou à moitié cochée, elle coche tous ses versets ;
       entièrement cochée, elle se décoche */
    if(act&&act.dataset.act==='sel'){
      const c=effectiveCats().find(x=>x.id===id); if(!c)return;
      const pleine=!S.offC[id]&&c.verses.every(v=>!S.offV[kv(c,v)]);
      if(pleine)S.offC[id]=1;
      else{delete S.offC[id];c.verses.forEach(v=>delete S.offV[kv(c,v)]);}
      savePrefs();renderCats();return;}
    if(act){S.open[id]=!S.open[id];catEl.classList.toggle('open');return;}
  });
  $('mconf-yes').onclick=()=>confFin(true); $('mconf-no').onclick=()=>confFin(false);
  $('m-conf').addEventListener('click',e=>{if(e.target===$('m-conf'))confFin(false);});
  $('minfo-ok').onclick=()=>closeModal('m-info');
  $('m-info').addEventListener('click',e=>{if(e.target===$('m-info'))closeModal('m-info');});
  $('mcat-cancel').onclick=()=>closeModal('m-cat'); $('mcat-ok').onclick=saveCatModal;
  $('rech-ouvrir').addEventListener('click',openSearch);
  $('rech-ouvrir').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSearch();}});
  $('i-srch').addEventListener('input',renderSearch);
  $('i-srch').addEventListener('keydown',e=>{
    const its=skItems();
    if(e.key==='ArrowDown'){e.preventDefault();if(!its.length)return;SKIDX=Math.min(its.length-1,SKIDX+1);skMaj();}
    else if(e.key==='ArrowUp'){e.preventDefault();if(!its.length)return;SKIDX=Math.max(-1,SKIDX-1);skMaj();}
    else if(e.key==='Enter'){const c=its[SKIDX>=0?SKIDX:0];if(c){e.preventDefault();c.click();}}
  });
  $('msrch-close').onclick=()=>closeModal('m-search');
  $('msrch-close').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();closeModal('m-search');}});
  $('mmove-cancel').onclick=()=>closeModal('m-move');
  $('mv-cancel').onclick=()=>closeModal('m-verse'); $('mv-ok').onclick=saveVerseModal; $('mv-reset').onclick=resetVerseOrig;
  /* le bloc « Bible du site » suit la saisie ; l'interrupteur déclare l'écart voulu */
  $('i-vfr').addEventListener('input',majBlocEcartPlusTard); $('i-rfr').addEventListener('input',majBlocEcartPlusTard);
  const togL=$('tog-libre'); const basculeL=()=>{togL.classList.toggle('on');majBlocEcart();};
  togL.onclick=basculeL; togL.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();basculeL();}};
  $('mv-bible').onclick=bibOuvre;
  $('mbib-cancel').onclick=()=>closeModal('m-bib');
  $('mbib-ok').onclick=bibUtilise;
  $('mbib-go').onclick=bibVaRef;
  $('i-mbib').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();bibVaRef();}});
  $('mbib-fil').addEventListener('click',e=>{
    const el=e.target.closest('[data-b]'); if(!el)return;
    if(el.dataset.b==='livres')bibLivres(); else if(el.dataset.b==='livre')bibChaps(el.dataset.slug);
  });
  $('mbib-corps').addEventListener('click',e=>{
    const el=e.target.closest('[data-b]'); if(!el)return;
    if(el.dataset.b==='livre')bibChaps(el.dataset.slug);
    else if(el.dataset.b==='chap')bibVersets(el.dataset.slug,+el.dataset.n);
    else if(el.dataset.b==='v')bibTapVerset(+el.dataset.v);
  });
  $('mbib-apercu').addEventListener('click',e=>{
    if(e.target.id==='mbib-tout'){B.ca=null;B.cb=null;bibApercu();return;}
  });
  ['m-cat','m-verse','m-search','m-move','m-bib','m-pick','m-sec'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target===$(id))closeModal(id);}));
});

// ════════ OBSERVATEUR AUTH ════════
function demarrerAuto(){try{if(/[?&]demarrer=1/.test(location.search)){try{sessionStorage.setItem('lm_dem','1')}catch(_){}history.replaceState(null,'','/memoriser.html');}var go=false;try{go=sessionStorage.getItem('lm_dem')==='1';if(go)sessionStorage.removeItem('lm_dem');}catch(_){}if(!go)return;if(!allItems().length){S.offV={};S.selCats=PRE.map(function(c){return c.id;});}if(allItems().length>=2){S.soloCat=null;S.soloSec=null;startSession();return true;}}catch(e){}return false;}
