  /* ── SUR TÉLÉPHONE, C'EST LA PAGE QUI DÉFILE ──
     Les navigateurs de téléphone ne rangent leur barre que quand la page
     elle-même défile (Emmanuel : « ça marche quand je suis sur la Bible
     mais pas sur les cours et diagrammes »). Sur un écran tactile, le
     cadre visible (parcours, cours, diagramme) prend donc toute la hauteur
     de son contenu, que le cadre lui dit (lvPageH), et la page défile : le
     texte suit le doigt sans aucun calcul (un cadre resté à l'écran, qu'on
     faisait suivre la page par messages, tremblait). La page dit au cadre
     où elle en est (lvVue), pour sa place de lecture, son sommaire et ses
     éléments collants ; le cadre lui demande les défilements qu'il veut
     (lvAller) et de ne plus défiler tant que le sommaire d'un cours est
     ouvert (lvFige) : commun/cadre.js, lvVueVirtuelle. Un cadre gardé
     derrière un autre (le parcours derrière un cours) reprend la taille
     de l'écran et garde sa hauteur de lecture, que la page retrouve quand
     il revient. Les pages du choix des cours et des vues d'un thème,
     dessinées par la page, défilent avec elle. L'ordinateur ne change pas :
     le cadre y défile lui-même. */
  const DEFILE_PAGE=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}})();
  window.LV_DEFILE_PAGE=DEFILE_PAGE;
  const VUES=new Map();
  let vueActive=null,vueCle,vuePrevue=0;
  const vueDe=f=>f&&f.contentWindow?VUES.get(f.contentWindow):null;
  function choixOuvert(){ return [...document.querySelectorAll('.et-choix')].some(e=>e.isConnected&&getComputedStyle(e).display!=='none'); }
  function cadreVisible(){
    const fs=[...document.querySelectorAll('iframe.res-plein')].filter(f=>{if(!f.isConnected||!vueDe(f))return false;const s=getComputedStyle(f);return s.visibility!=='hidden'&&s.display!=='none';});
    return fs.length?fs[fs.length-1]:null;
  }
  const tailleVue=(f,e)=>{ f.style.height=Math.max(e.h,window.innerHeight)+'px'; };
  /* d'un coup, sauf demande : la feuille de la page ne glisse pas (lv-dp) */
  const placePage=(y,doux)=>{
    y=Math.max(0,Math.round(y));
    if(doux){try{window.scrollTo({top:y,left:0,behavior:'smooth'});return;}catch(_){}}
    window.scrollTo(0,y);
  };
  function ditVue(){
    if(vuePrevue){cancelAnimationFrame(vuePrevue);vuePrevue=0;}
    const e=vueDe(vueActive); if(!e)return;
    e.y=Math.max(0,Math.round(window.scrollY||0));
    try{vueActive.contentWindow.postMessage({lvVue:{haut:e.y,h:window.innerHeight,n:e.n}},'*');}catch(_){}
  }
  const planVue=()=>{ if(DEFILE_PAGE&&vueActive&&!vuePrevue)vuePrevue=requestAnimationFrame(ditVue); };
  /* le cadre visible devient celui que la page fait défiler */
  function caleVue(){
    if(!DEFILE_PAGE)return;
    const choix=choixOuvert(), f=choix?null:cadreVisible(), cle=choix?'choix':f;
    if(cle===vueCle){caleBarres();return;}
    vueCle=cle;
    if(vueActive&&vueActive.isConnected){vueActive.classList.remove('lv-dp-actif');vueActive.style.height='';}
    document.documentElement.classList.remove('lv-dp-fige');
    vueActive=f;
    if(f){const e=vueDe(f);f.classList.add('lv-dp-actif');tailleVue(f,e);placePage(e.y);
      try{f.contentWindow.postMessage({lvVue:{haut:Math.max(0,Math.round(window.scrollY||0)),h:window.innerHeight,n:e.n}},'*');}catch(_){}
      if(e.fige)document.documentElement.classList.add('lv-dp-fige');}
    else placePage(0);
    caleBarres();
  }
  if(DEFILE_PAGE){
    document.documentElement.classList.add('lv-dp');
    try{history.scrollRestoration='manual';}catch(_){}
    window.addEventListener('scroll',planVue,{passive:true});
    window.addEventListener('resize',()=>{const e=vueDe(vueActive);if(e)tailleVue(vueActive,e);planVue();});
    new MutationObserver(caleVue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','aria-hidden','hidden']});
  }
