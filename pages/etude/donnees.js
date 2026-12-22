  /* ── LES DONNÉES D'ÉTUDE ──
     Le catalogue des vues d'ensemble (DIAGRAMMES) et ce qu'Étude sait des
     fichiers de cours (EMPREINTES_COURS, LETTRES_COURS, SAIS_COURS) viennent
     du coffre, où le robot du site les range à chaque dépôt
     (/donnees-etude.json, servi par fichiers.js) : un audio, un diagramme ou
     un cours refait paraît ainsi sans que le site soit reconstruit
     (Emmanuel : « on ne peut pas mettre tout ça sur R2 ? »). Le coffre fait
     foi quand il répond ; seule une page plus récente que lui (« t », l'heure
     du dépôt d'où viennent les données : le robot n'a pas encore fini) garde
     les siennes. En attendant sa réponse, ou sans connexion, Étude prend la
     copie que l'appareil a gardée du coffre, si elle n'est pas plus ancienne
     que la page, sinon celle de la page. Ce qui change se redessine (voir
     « lv-donnees ») ; un contenu identique ne redessine rien. Ce qui s'ouvre
     à son adresse (un cours, un audio, un diagramme, une vidéo) attend cette
     réponse un court instant, une seule fois, pour ne pas prendre une copie
     que le coffre a remplacée. */
  const DONNEES_PAGE=typeof DONNEES_T==='number'?DONNEES_T:0;
  let DONNEES_CLE='', DONNEES_N=0, DONNEES_FINI=false, DONNEES_ATTENDU=false;
  const cleDonnees=x=>JSON.stringify([x.diagrammes,x.empreintes,x.lettres,x.sais]);
  try{ DONNEES_CLE=cleDonnees({diagrammes:DIAGRAMMES,empreintes:EMPREINTES_COURS,lettres:LETTRES_COURS,sais:SAIS_COURS}); }catch(_){}
  /* prend les données si elles sont bien formées et pas plus anciennes que
     la page ; vrai si quelque chose a changé */
  function prendDonnees(x){
    if(!x||typeof x!=='object'||!(x.t>=DONNEES_PAGE)||!x.diagrammes||!Array.isArray(x.diagrammes.blocs)||!x.empreintes||!x.lettres||!x.sais)return false;
    const cle=cleDonnees(x);
    if(cle===DONNEES_CLE)return false;
    const remplace=(o,n)=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o))delete o[k];Object.assign(o,n);};
    if(typeof DIAGRAMMES==='object')remplace(DIAGRAMMES,x.diagrammes);
    if(typeof EMPREINTES_COURS==='object')remplace(EMPREINTES_COURS,x.empreintes);
    if(typeof LETTRES_COURS==='object')remplace(LETTRES_COURS,x.lettres);
    if(typeof SAIS_COURS==='object')remplace(SAIS_COURS,x.sais);
    DONNEES_CLE=cle; DONNEES_N++;
    return true;
  }
  try{ prendDonnees(JSON.parse(localStorage.getItem('lv_etude_donnees')||'null')); }catch(_){}
  const DONNEES_PRETES=(async()=>{
    const fin=new AbortController(), minuterie=setTimeout(()=>fin.abort(),8000);
    try{
      const r=await fetch('/donnees-etude.json',{cache:'no-cache',signal:fin.signal});
      const x=r.ok?await r.json():null;
      if(!x||!(x.t>=DONNEES_PAGE))return;
      try{localStorage.setItem('lv_etude_donnees',JSON.stringify(x));}catch(_){}
      if(prendDonnees(x))window.dispatchEvent(new Event('lv-donnees'));
    }catch(_){}
    finally{clearTimeout(minuterie);DONNEES_FINI=true;}
  })();
  /* une seule attente, d'au plus 1,2 s : la suite s'ouvre sans attendre */
  const donneesPretes=()=>{
    if(DONNEES_FINI||DONNEES_ATTENDU)return Promise.resolve();
    DONNEES_ATTENDU=true;
    return Promise.race([DONNEES_PRETES,new Promise(r=>setTimeout(r,1200))]);
  };
