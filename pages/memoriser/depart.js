// ════════ FIREBASE ════════
const firebaseConfig = {
  apiKey:"AIzaSyC19lFNWUd-KYhCP4o7gpp0IcyfRTyHOyA",
  authDomain:"lumen-veritatis.firebaseapp.com",
  projectId:"lumen-veritatis",
  storageBucket:"lumen-veritatis.firebasestorage.app",
  messagingSenderId:"195902823875",
  appId:"1:195902823875:web:a8be1f216a5ae1d945f176"
};
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth();
const db=firebase.firestore();
try{db.enablePersistence({synchronizeTabs:true}).catch(function(){});}catch(_){}

// ════════ i18n ════════
const T={
  fr:{
    hdr:'Mémoriser',
    ph_email:'Adresse e-mail', ph_pw:'Mot de passe',
    b_si:'Se connecter', b_reset:'Envoyer le lien', b_up:'Créer mon compte', creer:'Créer un compte', deja:'← J’ai déjà un compte',
    google:'Continuer avec Google', forgot:'Mot de passe oublié ?', back:'← Retour',
    reset_sent:'Lien envoyé. Vérifiez votre boîte mail.',
    cats:'Catégories & mémoire', newcat:'Nouvelle catégorie',
    start:'Commencer',
    reset_verse:'Réinitialiser ce verset',
    find_ref:'Quelle est la référence ?', find_verse:'Quel est le verset ?',
        rap_r:'Pas du tout', rap_a:'À peu près', rap_v:'Parfaitement',
    seen:'versets vus', seen1:'verset vu', missed:'À reprendre',
    backbtn:'Retour',
    addverse:'Verset', rename:'Renommer', del:'Supprimer',
    mcat:'Nouvelle catégorie', mcat_edit:'Renommer la catégorie', mv_edit:'Modifier le verset',
    f_text:'Texte', f_ref:'Référence (ex : Jean 3:16)', f_name:'Nom',
    mv:'Ajouter un verset', cancel:'Annuler',
    no_cats:'Aucune catégorie pour l’instant. Créez-en une, puis ajoutez-y vos versets.',
    empty_sel:'Aucun verset coché. Touchez « Tout sélectionner » en haut de la liste, ou cochez au moins deux versets.',
    not_enough:'Il faut au moins deux versets pour commencer. Cochez-en un second, ou ajoutez un verset.',
    del_cat_q:'Supprimer cette catégorie et ses versets ?',
    select_all:'Tout sélectionner', deselect_all:'Tout désélectionner', show_all:'Afficher tout', show_less:'Afficher moins',
    trash:'Corbeille', trash_restore:'Restaurer', trash_delperm:'Supprimer',
    trash_empty_btn:'Vider la corbeille', trash_empty_q:'Vider définitivement la corbeille ? Action irréversible.',
    trash_cat_gone:'La catégorie de ce verset n\u2019existe plus.',
    trash_del_q:'Supprimer définitivement ce verset de la corbeille ? Action irréversible.',
    cat_restore:'Restaurer', cat_restore_q:'Restaurer cette catégorie de base ? Tes modifications de ses versets seront perdues.',
    base_restore:'Restaurer les catégories de base', base_restore_q:'Remettre en place les catégories de base supprimées ?',
    sec_new:'Nouvelle section', sec_rename:'Renommer la section', sec_range:'Ranger',
    sec_move:'Ranger la catégorie dans…', sec_none:'Hors section', sec_libres:'Hors section',
    sec_up:'Monter', sec_down:'Descendre', sec_start:'Lancer cette section',
    sec_empty:'Aucune catégorie dans cette section.',
    sec_del_q:'Supprimer cette section ? Ses catégories et leurs versets sont conservés : ils reviennent hors section.',
    sec_name:'Nom de la section',
    mode_b:'Versets de base', mode_v:'Mes versets'

  }
};

// ════════ VERSETS PRÉDÉFINIS ════════
/*PRE_START*/const PRE=[];/*PRE_END*/

// ════════ ÉTAT ════════
const S={
  /* 'b' pour l'onglet « Versets de base », 'v' pour « Mes versets ». Les
     deux séries ne se mélangent pas : l'onglet décide quelles catégories
     s'affichent et lesquelles entrent dans le tirage. Il vit sur l'appareil,
     pas dans le nuage : c'est un endroit où l'on est, pas une donnée. */
  mode:'b',
  uid:null,
  selCats:[], offV:{}, offC:{}, progress:{}, step:0, customCats:[], baseEdits:{}, hidCats:[], trash:[], trashOpen:false, showAllCats:false,
  noteV:{},         // vId -> true quand la note d'un verset de base est ouverte (le temps de la visite)
  open:{},          // catId -> bool (déplié)
  sections:[],      // [{id,name}] dans l'ordre d'affichage
  catSec:{},        // catId -> sectionId
  secOpen:{},       // sectionId -> true quand la section est dépliée (le temps de la visite)
  soloSec:null,
  cur:null, lastId:null, rap:{r:0,a:0,v:0}, tour:0,
  grp:{},           // idVerset -> 'j' | 'r' | 'v', arrêté au départ de la séance
  pendingCat:null, editCat:null, editVerse:null, editSec:null, pendingCatSec:null,
  charge:false,     // vrai une fois les données du compte lues : avant, on n'écrit rien dans le nuage
  chargeErr:false   // vrai si cette lecture a échoué : l'écran le dit au lieu de rester sur le cercle de chargement
};
/* Remise à zéro de l'état propre à un compte : à la déconnexion et avant de
   lire un autre compte. Sans elle, ce qui reste en mémoire du compte
   précédent (ou un état vide, si la lecture a échoué) partirait dans le
   nuage du compte suivant à la première action. */
function razEtat(){
  S.selCats=[]; S.offV={}; S.offC={}; S.progress={}; S.step=0; S.customCats=[]; S.baseEdits={}; S.hidCats=[]; S.trash=[];
  S.sections=[]; S.catSec={}; S.soloCat=null; S.soloSec=null; S.charge=false; S.chargeErr=false; S.grp={}; SALES={};
}

// ════════ OUTILS ════════
const $=id=>document.getElementById(id);
const t=k=>T.fr[k]||k;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=0|Math.random()*(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const trunc=(s,n)=>{const a=Array.from(String(s));return a.length>n?a.slice(0,n).join('')+'…':String(s);};
function effectiveCats(){
  /* ── LES VERSETS DE BASE ──
     Ils viennent du site (contenu/memoriser.json), avec leur note « pourquoi
     l'apprendre », et se présentent tels quels : ni modifiés, ni déplacés,
     ni supprimés (Emmanuel : « pas de modification des versets de base ni de
     suppression »). On les coche, on leur donne sa couleur, c'est tout. */
  const base=PRE.map(c=>({id:c.id,name:c.name,verses:c.verses,base:true,bloc:c.bloc||''}));
  return [...base,...S.customCats.map(c=>({...c,base:false}))];
}
/* L'onglet où se range une catégorie : les versets de base dans le premier,
   celles d'Emmanuel dans « Mes versets ». */
const ongletDe=c=>c.base?'b':'v';
/* Les catégories de l'onglet où l'on se trouve, et elles seules. */
function catsMode(){return effectiveCats().filter(c=>ongletDe(c)===S.mode);}
function modeLit(){try{const m=localStorage.getItem('lv_memo_onglet');if(m==='b'||m==='v')S.mode=m;}catch(e){}}
function modeEcrit(){try{localStorage.setItem('lv_memo_onglet',S.mode);}catch(e){}}
