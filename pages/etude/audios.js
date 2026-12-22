  /* ── LES AUDIOS ──
     Une vue peut avoir son audio : la voix seule, que l'on écoute sans
     écran (Emmanuel : « mettre uniquement les audio pour l'instant », et
     garder la possibilité de ne faire que l'audio). C'est la voix même de
     la vidéo, rangée dans videos/ du coffre et servie par morceaux à
     /parcours/videos/ (fichiers.js, sertVoix) : une vidéo faite plus tard
     reprend la même voix. Le catalogue (parcours/diagrammes.json) donne,
     pour l'audio d'une vue, son fichier, sa durée et ses parties.
     La page d'écoute reprend le lecteur de la méditation du jour : le rond
     crème qui lance et arrête la voix, la piste et les minutes, le
     téléchargement ; la piste porte la marque de chaque partie, et la liste
     des parties mène à chacune. Chaque appareil garde l'endroit où l'on
     s'est arrêté, et la page y reprend. Quitter la page arrête la voix.
     Le bouton du téléchargement propose deux choix (Emmanuel : « pas deux
     boutons mais un seul ») : télécharger le fichier, ou garder l'audio
     dans le site, sur l'appareil (le cache « lv-audios »). Un audio gardé
     se lit toujours depuis l'appareil, avec ou sans connexion (Emmanuel :
     « l'audio doit se lire avec ce qu'elle a téléchargé même si on a une
     connexion ») ; il se retire du même bouton. */
  const IC_AU_JOUER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const IC_AU_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>';
  const IC_AU_PREC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 5h2v14H6zM19 5v14L9 12z" fill="currentColor"/></svg>';
  const IC_AU_SUIV='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M16 5h2v14h-2zM5 5v14l10-7z" fill="currentColor"/></svg>';
  const IC_AU_TELE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  const IC_AU_GARDE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2"/><path d="M12 7v7M9 11.2l3 3 3-3M10.5 18h3"/></svg>';
  const IC_AU_OK='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const IC_AU_RETIRE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 12.6h8.6l.9-12.6"/></svg>';
  const IC_AU_PLEIN='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  const IC_AU_SORT='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
  const IC_AU_X='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const AU_CACHE='lv-audios', AU_EN_COURS={}, AU_TAILLE={};
  const auAdresse=f=>'/parcours/videos/'+encodeURIComponent(f);
  /* L'empreinte d'une voix (« empreinte » au catalogue : les 12 premiers
     caractères du SHA-256 du MP3, vérifiés par le robot d'envoi) : la voix
     se lit alors à une adresse qui la porte (« ?v= », que le serveur
     ignore), si bien qu'une voix refaite n'est jamais servie depuis une
     copie ancienne, et la voix gardée sur l'appareil se juge à jour par
     simple comparaison, sans la décoder. La clé du cache reste l'adresse
     sans empreinte : la voix gardée y porte la sienne dans l'en-tête
     « x-lv-empreinte », son texte aussi. */
  const auEmpreinte=A=>/^[0-9a-f]{12}$/.test(A&&A.empreinte||'')?A.empreinte:'';
  const auSource=(f,emp)=>auAdresse(f)+(emp?'?v='+emp:'');
  const auTexte=f=>'/audios/'+encodeURIComponent(f.replace(/\.mp3$/,''))+'.json';
  const auMo=n=>n>0?Math.max(1,Math.round(n/1048576))+' Mo':'';
  /* l'empreinte calculée sur la voix elle-même ('' si l'appareil ne sait pas) */
  async function auEmpreinteDe(b){
    try{ const h=await crypto.subtle.digest('SHA-256',await b.arrayBuffer()); return [...new Uint8Array(h).slice(0,6)].map(x=>x.toString(16).padStart(2,'0')).join(''); }catch(_){return '';}
  }
  /* l'audio gardé sur l'appareil, s'il l'est */
  async function auGarde(f){
    try{ if(!('caches' in window))return null; const c=await caches.open(AU_CACHE); return (await c.match(auAdresse(f)))||null; }catch(_){return null;}
  }
  /* la durée d'une voix, lue sur la voix elle-même (0 si elle ne se lit pas) */
  const auDureeDe=b=>new Promise(ok=>{
    const u=URL.createObjectURL(b), x=new Audio(); let fait=false;
    const fin=s=>{ if(fait)return; fait=true; URL.revokeObjectURL(u); x.removeAttribute('src'); ok(s); };
    x.preload='metadata'; x.onloadedmetadata=()=>fin(isFinite(x.duration)?x.duration:0); x.onerror=()=>fin(0);
    setTimeout(()=>fin(0),8000); x.src=u;
  });
  /* Une voix refaite garde son nom (un passage régénéré dans ElevenLabs).
     Avec l'empreinte au catalogue, la voix gardée est « périmée » quand la
     sienne diffère ; une voix gardée avant que le catalogue ait l'empreinte
     n'en porte pas : la page la calcule une fois, et l'inscrit si elle est
     la bonne. Sans empreinte au catalogue, la voix gardée se reconnaît à sa
     durée, qui n'est plus celle du catalogue (un petit passage régénéré
     peut alors passer inaperçu). Périmée et avec une connexion, la page lit
     la voix et le texte du coffre, et les garde de nouveau. Sans connexion,
     l'ancienne voix et son ancien texte, gardés ensemble, se lisent encore
     l'un avec l'autre. */
  async function auGardeAJour(f,duree,emp){
    const r=await auGarde(f); if(!r)return {b:null,perime:false};
    const b=await r.blob(), enLigne=navigator.onLine!==false;
    if(emp){
      let e=r.headers.get('x-lv-empreinte')||'';
      if(!e&&enLigne&&(e=await auEmpreinteDe(b))===emp){
        try{ const c=await caches.open(AU_CACHE); await c.put(auAdresse(f),new Response(b,{headers:{'content-type':'audio/mpeg','content-length':String(b.size),'x-lv-empreinte':emp}})); }catch(_){}
      }
      return {b,perime:enLigne&&e!==emp};
    }
    if(duree>0&&enLigne){ const s=await auDureeDe(b); if(s>0&&Math.abs(s-duree)>1.5)return {b,perime:true}; }
    return {b,perime:false};
  }
  /* au premier « Garder », le site demande que ce qu'il garde ne soit pas
     effacé par le navigateur quand la place vient à manquer */
  let auPersiste=false;
  function auDemandePersistance(){
    if(auPersiste)return; auPersiste=true;
    try{ const s=navigator.storage; if(s&&s.persist)s.persisted().then(p=>p||s.persist()).catch(()=>{}); }catch(_){}
  }
  /* garder un audio : la voix entière, venue du coffre, rangée dans le cache
     du site ; un seul téléchargement à la fois par audio, même si la page
     est quittée et rouverte entre-temps (« suivis » reçoit l'avancement).
     La place se vérifie avant de lire la voix (« deja » : la taille de la
     voix gardée qu'elle remplace), et une voix arrivée incomplète ne se
     range pas. La voix gardée porte l'empreinte calculée sur elle-même :
     si le coffre servait encore une voix plus ancienne que le catalogue,
     elle serait vue périmée à la prochaine ouverture. */
  function auMetDeCote(f,emp,deja){
    if(AU_EN_COURS[f])return AU_EN_COURS[f];
    const e={p:0,suivis:new Set()};
    e.promesse=(async()=>{
      const r=await fetch(auSource(f,emp),{cache:'no-store'});
      if(!r.ok||!r.body)throw new Error('réseau');
      const code=(r.headers.get('content-encoding')||'identity').toLowerCase();
      const tot=code==='identity'?+r.headers.get('content-length')||0:0;
      let libre=Infinity;
      try{ if(navigator.storage&&navigator.storage.estimate){const s=await navigator.storage.estimate();if(s.quota)libre=s.quota-(s.usage||0)+(deja||0);} }catch(_){}
      if(tot&&libre<tot*1.05){ try{r.body.cancel();}catch(_){} const er=new Error('place'); er.name='QuotaExceededError'; throw er; }
      const rd=r.body.getReader(), morceaux=[];
      let n=0;
      for(;;){const {done,value}=await rd.read(); if(done)break; morceaux.push(value); n+=value.length; e.p=tot?n/tot:0; e.suivis.forEach(s=>s(e.p));}
      if(tot&&n!==tot)throw new Error('incomplet');
      const b=new Blob(morceaux,{type:'audio/mpeg'});
      const marque=emp?(await auEmpreinteDe(b))||emp:'';
      const c=await caches.open(AU_CACHE), en=(type,taille)=>Object.assign({'content-type':type},taille?{'content-length':String(taille)}:{},marque?{'x-lv-empreinte':marque}:{});
      await c.put(auAdresse(f),new Response(b,{headers:en('audio/mpeg',b.size)}));
      /* le texte qui suit la voix part avec elle */
      try{const rt=await fetch(auTexte(f),{cache:'no-store'});if(rt.ok)await c.put(auTexte(f),new Response(await rt.blob(),{headers:en('application/json')}));}catch(_){}
      AU_TAILLE[f]=b.size;
      return b;
    })();
    e.promesse.then(()=>{delete AU_EN_COURS[f];},()=>{delete AU_EN_COURS[f];});
    AU_EN_COURS[f]=e;
    return e;
  }
  const minAu=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
  function ouvreAudio(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(f))return;
    history.pushState(pas('audio'),'','#au/'+encodeURIComponent(f));
    montre();
  }
  function montreAudio(f){
    let p=null,theme=null;
    for(const b of VUES_BLOCS())for(const t of b.themes)for(const q of t.paires)if(q.audio&&q.audio.fichier===f){p=q;theme=t;}
    const A=(p&&p.audio)||{fichier:f,duree:0,parties:[]};
    const titre=p?p.titre:'Audio', duree=+A.duree||0, P=Array.isArray(A.parties)?A.parties:[], emp=auEmpreinte(A);
    const o={id:'au_'+f,genre:'audio',fichier:f,titre};
    const d=document.createElement('div');
    d.className='et-choix et-aup';
    const marques=duree?P.slice(1).map(x=>'<i style="left:'+(x[0]/duree*100).toFixed(3)+'%"></i>').join(''):'';
    d.innerHTML='<div class="et-choix-in"><div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +'<h2 class="et-choix-t">'+esc(titre)+'</h2></div>'
      +'<div class="et-au-lect">'
      +'<button type="button" class="et-au-ic et-au-prec" aria-label="Partie précédente" title="Partie précédente">'+IC_AU_PREC+'</button>'
      +'<button type="button" class="et-au-jouer" aria-label="Écouter">'+IC_AU_JOUER+'</button>'
      +'<button type="button" class="et-au-ic et-au-suiv" aria-label="Partie suivante" title="Partie suivante">'+IC_AU_SUIV+'</button>'
      +'<div class="et-au-piste"><div class="et-au-bw"><span class="et-au-mq">'+marques+'<span class="et-au-bul" aria-hidden="true"></span></span><input type="range" class="et-au-barre" min="0" max="'+Math.round(duree)+'" step="1" value="0" aria-label="Avancer dans l’audio"></div>'
      +'<span class="et-au-temps"><span class="et-au-t et-au-ici">0:00</span><span class="et-au-t et-au-nom"></span><span class="et-au-t et-au-tout">'+minAu(duree)+'</span></span></div>'
      +'<button type="button" class="et-au-ic et-au-tele" aria-label="Télécharger ou garder l’audio" title="Télécharger" aria-haspopup="dialog">'+IC_AU_TELE+'<span class="et-au-coche" aria-hidden="true">'+IC_AU_OK+'</span></button>'
      +'<button type="button" class="et-au-ic et-au-plein" aria-label="Plein écran" title="Plein écran"'+(A.texte?'':' hidden')+'>'+IC_AU_PLEIN+'</button>'
      +'</div>'
      +'<p class="et-au-err" hidden><button type="button">La voix n’a pas pu se charger. Toucher pour réessayer.</button></p>'
      +'<p class="et-au-ligne" aria-live="off"></p>'
      +'<p class="et-au-phrase" aria-live="off"></p>'
      +'<p class="et-au-rep" hidden></p>'
      +(P.length?'<ol class="et-au-pl">'+P.map((x,i)=>'<li><button type="button" class="et-au-p" data-t="'+(+x[0])+'"><span class="et-au-pc">'+minAu(x[0])+'</span><span class="et-au-pn">'+esc(x[1])+'</span></button></li>').join('')+'</ol>':'')
      +'<audio class="et-au-a" preload="none" src="'+esc(auSource(f,emp))+'"></audio>'
      +'</div>';
    const a=d.querySelector('.et-au-a'), bJ=d.querySelector('.et-au-jouer'), barre=d.querySelector('.et-au-barre');
    const ici=d.querySelector('.et-au-ici'), tout=d.querySelector('.et-au-tout'), nom=d.querySelector('.et-au-nom'), rep=d.querySelector('.et-au-rep');
    const lignes=[].slice.call(d.querySelectorAll('.et-au-p'));
    const CLE='lv-au:'+f;
    const gardeVerif=auGardeAJour(f,duree,emp).catch(()=>({b:null,perime:false}));
    /* attendu : la place à prendre dès que la voix connaîtra sa durée ;
       voulu : cette place, revérifiée au premier « playing » (l'iPhone
       ignore parfois une place posée trop tôt et repart de 0) */
    let glisse=false, attendu=null, voulu=null, garde=0;
    const fin=()=>barre.max>0?+barre.max:duree;
    const partieDe=s=>{let k=0;for(let i=0;i<P.length;i++)if(s>=P[i][0]-0.05)k=i;return k;};
    let suitTexte=null;
    function remplit(s){
      if(suitTexte)suitTexte(s);
      barre.style.setProperty('--au-p',(fin()>0?s/fin()*100:0)+'%');
      ici.textContent=minAu(s);
      if(P.length){const k=partieDe(s);nom.textContent=P[k][1];lignes.forEach((l,i)=>l.classList.toggle('ici',i===k));}
    }
    function etat(){
      const joue=!a.paused&&!a.ended;
      bJ.innerHTML=joue?IC_AU_PAUSE:IC_AU_JOUER;
      bJ.setAttribute('aria-label',joue?'Pause':'Écouter');
      d.classList.toggle('joue',joue);
    }
    /* l'endroit où l'on s'est arrêté, gardé sur l'appareil ; la page
       quittée ne le touche plus (sa voix, vidée, reviendrait à 0) */
    function retient(){
      if(OUVERT!==o)return;
      const s=attendu!=null?attendu:a.currentTime;
      try{ if(s>15&&s<fin()-20)localStorage.setItem(CLE,JSON.stringify({t:Math.round(s),q:Date.now()})); else localStorage.removeItem(CLE);}catch(_){}
    }
    function va(s){
      s=Math.max(0,Math.min(fin()||s,s));
      if(a.readyState>=1){voulu=null;try{a.currentTime=s;}catch(_){}} else attendu=s;
      barre.value=Math.round(s); remplit(s);
    }
    function lance(){
      if('mediaSession' in navigator&&window.MediaMetadata){
        try{navigator.mediaSession.metadata=new MediaMetadata({title:titre,artist:'Lumen Veritatis · La foi catholique',album:theme?theme.titre:'Étude'});}catch(_){}
      }
      a.play().catch(()=>{});
    }
    bJ.addEventListener('click',()=>{ if(a.paused||a.ended)lance(); else a.pause(); });
    const prec=()=>{const s=attendu!=null?attendu:a.currentTime,k=partieDe(s);va(s-P[k][0]>3||k===0?P[k][0]:P[k-1][0]);};
    const suiv=()=>{const k=partieDe(attendu!=null?attendu:a.currentTime);if(k<P.length-1)va(P[k+1][0]);};
    d.querySelector('.et-au-prec').addEventListener('click',()=>{if(P.length)prec();else va(a.currentTime-15);});
    d.querySelector('.et-au-suiv').addEventListener('click',()=>{if(P.length)suiv();else va(a.currentTime+30);});
    lignes.forEach(l=>l.addEventListener('click',()=>{va(+l.getAttribute('data-t'));if(a.paused)lance();}));
    a.addEventListener('play',etat); a.addEventListener('pause',()=>{etat();retient();}); a.addEventListener('ended',etat);
    /* la durée vraie de la voix, dès qu'elle se connaît ou qu'elle change
       (un fichier lu par morceaux l'affine parfois en cours de route) */
    const surDuree=()=>{
      if(isFinite(a.duration)&&a.duration>0){barre.max=Math.round(a.duration);tout.textContent=minAu(a.duration);}
      if(attendu!=null&&a.readyState>=1){voulu=attendu;try{a.currentTime=attendu;}catch(_){} attendu=null;}
    };
    a.addEventListener('loadedmetadata',surDuree); a.addEventListener('durationchange',surDuree);
    a.addEventListener('playing',()=>{
      if(voulu==null)return; const v=voulu; voulu=null;
      if(Math.abs(a.currentTime-v)>1){try{a.currentTime=v;}catch(_){}}
    });
    /* ── l'attente et l'erreur ──
       Le signe d'attente (un anneau autour du rond de lecture) se règle sur
       la voix elle-même, comme dans le lecteur des vidéos : il paraît quand
       elle devrait avancer et n'avance plus depuis un instant, et s'efface
       dès qu'elle repart. Quand la voix ne vient pas, un message propose de
       réessayer, à la même place ; s'il y a une voix gardée sur l'appareil,
       la page la prend aussitôt à la place de celle du réseau. */
    const err=d.querySelector('.et-au-err');
    let enErreur=false, dernierSon=-1, sonBouge=0, veilleur=0;
    function etatAttente(){
      const now=performance.now(), ct=a.currentTime;
      if(ct!==dernierSon){dernierSon=ct;sonBouge=now;}
      d.classList.toggle('attend',!a.paused&&!a.ended&&!enErreur&&now-sonBouge>450);
    }
    a.addEventListener('play',()=>{sonBouge=performance.now();clearInterval(veilleur);veilleur=setInterval(etatAttente,150);etatAttente();});
    ['pause','ended'].forEach(n=>a.addEventListener(n,()=>{clearInterval(veilleur);veilleur=0;etatAttente();}));
    ['waiting','seeking','seeked','playing','timeupdate'].forEach(n=>a.addEventListener(n,etatAttente));
    function montreErreur(oui){enErreur=oui;err.hidden=!oui;d.classList.toggle('erreur',oui);etatAttente();}
    a.addEventListener('playing',()=>montreErreur(false));
    a.addEventListener('error',()=>{
      if(OUVERT!==o||!a.getAttribute('src'))return;
      const jouait=!a.paused;
      /* la voix gardée prend le relais, même ancienne : mieux vaut elle que
         le silence */
      if(!local&&(gardee||vieille)){utilise(gardee||vieille,true);if(jouait)lance();return;}
      try{a.pause();}catch(_){}
      montreErreur(true);
    });
    err.querySelector('button').addEventListener('click',()=>{
      const s=placeIci(); montreErreur(false);
      try{a.load();}catch(_){} attendu=s>0?s:null; lance();
    });
    a.addEventListener('timeupdate',()=>{
      if(glisse)return;
      barre.value=Math.round(a.currentTime); remplit(a.currentTime);
      if(Date.now()-garde>5000){garde=Date.now();retient();}
    });
    /* l'écoute finie, l'audio revient au début, à l'arrêt, et l'appareil oublie la place */
    a.addEventListener('ended',()=>{try{a.currentTime=0;}catch(_){} barre.value=0; remplit(0); try{localStorage.removeItem(CLE);}catch(_){}});
    barre.addEventListener('input',()=>{glisse=true;remplit(+barre.value);});
    barre.addEventListener('change',()=>{glisse=false;va(+barre.value);});
    /* le point de la piste se saisit et se glisse, à la souris comme au doigt
       (Emmanuel : « saisir le point et le faire glisser, que ce soit sur pc
       ou téléphone ») ; toucher la piste ailleurs y mène aussi. Le geste est
       suivi ici plutôt que par la piste du navigateur : sur téléphone, la
       page qui défile le prenait pour elle, et le point était trop petit pour
       le doigt. La voix ne saute qu'au lâcher ; le clavier garde la piste
       du navigateur. Les mesures lues sont en pixels d'écran, si bien que
       le zoom de la page ne fausse rien. */
    const bw=d.querySelector('.et-au-bw');
    let tient=null;
    const valeurA=x=>{const r=barre.getBoundingClientRect(),demi=(parseFloat(getComputedStyle(barre).getPropertyValue('--au-pouce'))||13)/2*(r.width/(barre.offsetWidth||r.width));
      const q=Math.min(1,Math.max(0,(x-r.left-demi)/Math.max(1,r.width-2*demi)));return q*fin();};
    bw.addEventListener('pointerdown',e=>{
      if(e.button>0)return; e.preventDefault(); tient=e.pointerId; glisse=true;
      try{bw.setPointerCapture(e.pointerId);}catch(_){}
      bw.classList.add('tient'); const s=valeurA(e.clientX); barre.value=Math.round(s); remplit(s);
    });
    bw.addEventListener('pointermove',e=>{if(tient!==e.pointerId)return;const s=valeurA(e.clientX);barre.value=Math.round(s);remplit(s);});
    bw.addEventListener('pointerup',e=>{if(tient!==e.pointerId)return;tient=null;bw.classList.remove('tient');glisse=false;va(valeurA(e.clientX));});
    bw.addEventListener('pointercancel',e=>{if(tient!==e.pointerId)return;tient=null;bw.classList.remove('tient');glisse=false;});
    /* La bulle de la piste : au survol, ou pendant qu'on glisse, elle dit
       le nom de la partie quand le pointeur est sur l'un des traits qui
       marquent les parties, et ailleurs le temps de l'endroit visé
       (Emmanuel : le nom du chapitre sur ses traits, sinon le temps). Elle
       se place dans les marques, en pixels de la page, et ne déborde pas
       de la piste. */
    const mq=d.querySelector('.et-au-mq'), bul=d.querySelector('.et-au-bul');
    function bulle(x){
      const r=mq.getBoundingClientRect(); if(!r.width)return;
      const q=Math.min(1,Math.max(0,(x-r.left)/r.width));
      let n=-1,m=7;
      if(duree)P.forEach((p,i)=>{if(i<1)return;const e=Math.abs(q-p[0]/duree)*r.width;if(e<=m){m=e;n=i;}});
      bul.textContent=n>0?P[n][1]:minAu(q*fin()); bul.classList.toggle('nom',n>0);
      const w=mq.offsetWidth, bw2=bul.offsetWidth/2, qx=n>0?P[n][0]/duree:q;
      bul.style.left=Math.min(Math.max(qx*w,bw2-8),w-bw2+8)+'px'; bul.classList.add('vu');
    }
    bw.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||tient===e.pointerId)bulle(e.clientX);});
    bw.addEventListener('pointerdown',e=>bulle(e.clientX));
    const cacheBulle=e=>{if(e.pointerType!=='mouse'||e.type==='pointerleave')bul.classList.remove('vu');};
    ['pointerup','pointercancel','pointerleave'].forEach(t=>bw.addEventListener(t,cacheBulle));
    /* l'écran verrouillé et les écouteurs commandent aussi la voix */
    /* Quitter la page retire chacune de ces commandes (o.quitte) : sans
       quoi l'écran verrouillé garderait un lecteur qui ne mène plus à rien. */
    const COMMANDES=['play','pause','seekbackward','seekforward','previoustrack','nexttrack','seekto'];
    if('mediaSession' in navigator){
      const ms=navigator.mediaSession,ac=(n,fn)=>{try{ms.setActionHandler(n,fn);}catch(_){}};
      ac('play',lance); ac('pause',()=>a.pause());
      ac('seekbackward',()=>va(a.currentTime-15)); ac('seekforward',()=>va(a.currentTime+30));
      ac('previoustrack',P.length?prec:null); ac('nexttrack',P.length?suiv:null);
      ac('seekto',e=>{if(e&&isFinite(e.seekTime))va(e.seekTime);});
    }
    /* ── le texte qui suit la voix ──
       Une seule ligne, sous le lecteur, comme un sous-titre : la phrase
       que dit la voix, coupée en lignes qui tiennent dans la largeur du
       lecteur, de préférence après une ponctuation ; le mot dit s'allume.
       Comme partout sur le site, une citation de la Bible est en italique
       et sa référence en gras après elle (« i » et « r » dans le texte).
       Les instants viennent de l'alignement mesuré sur la voix
       (contenu/audios/, fabrication/audio-texte.js), servis à /audios/ par
       le coffre, où le robot du site les range à chaque dépôt (fichiers.js),
       et sinon par le site ; un audio gardé sur l'appareil garde aussi son
       texte. */
    const boite=d.querySelector('.et-au-ligne'), phrase=d.querySelector('.et-au-phrase');
    function rendTexte(x){
      const M=x.mots, D=new Set(x.paragraphes), NB='\u00a0';
      /* la ponctuation haute et les guillemets gardent l'espace insécable du
         français : ils restent collés au mot qui les précède ou les suit */
      const colle=i=>i>0&&(/^[:;!?»]/.test(M[i][1])||/«$/.test(M[i-1][1]));
      let L=[], larg=0, cur=-1, dits=-1, spans=[];
      function coupe(){
        const st=getComputedStyle(boite), cv=coupe.cv||(coupe.cv=document.createElement('canvas').getContext('2d'));
        cv.font=st.fontStyle+' '+st.fontWeight+' '+st.fontSize+' '+st.fontFamily;
        const W=boite.clientWidth-2, esp=cv.measureText(' ').width;
        L=[]; let l=null, w=0, coupure=-1;
        const ferme=()=>{if(l&&l.i.length)L.push(l);l=null;w=0;coupure=-1;};
        for(let i=0;i<M.length;i++){
          const larg=k=>cv.measureText(M[k][1]).width*(M[k][2]==='r'?1.12:1);
          const mw=larg(i);
          if(l&&!D.has(i)&&w+esp+mw>W){
            if(colle(i)||M[i][2]==='r'){
              /* une ponctuation qui ferme, ou la référence d'une citation, ne
                 commence jamais une ligne : le mot qui la précède passe avec
                 elle à la ligne suivante */
              if(l.i.length>1){const reste=l.i.splice(-1);ferme();l={i:reste};w=larg(reste[0]);}
            }
            /* la ligne déborde : elle se coupe après la dernière ponctuation
               si elle en a une au-delà de la moitié, sinon ici */
            else if(coupure>0&&coupure<l.i.length){const reste=l.i.splice(coupure);ferme();l={i:reste};w=reste.reduce((s,k,n)=>s+larg(k)+(n?esp:0),0);}
            else ferme();
          }
          if(!l||D.has(i)){ferme();l={i:[]};}
          w+=(l.i.length?esp:0)+mw; l.i.push(i);
          /* une coupure possible après une ponctuation, ou après la référence
             qui clôt une citation ; jamais juste avant une référence */
          const suiv=M[i+1], avantRef=suiv&&(suiv[2]==='r'||colle(i+1));
          if((/[,;:.!?»]$/.test(M[i][1])||M[i][2]==='r')&&!avantRef&&w>W*0.5)coupure=l.i.length;
        }
        ferme();
        L.forEach(x=>x.t=M[x.i[0]][0]);
        larg=boite.clientWidth; cur=-1;
      }
      function montre(k){
        cur=k; dits=-1;
        const l=L[k]; let h='';
        l.i.forEach((m,n)=>{h+=(n?(colle(m)?NB:' '):'')+'<span class="mw'+(M[m][2]==='i'?' it':M[m][2]==='r'?' ref':'')+'" data-t="'+M[m][0]+'">'+esc(M[m][1])+'</span>';});
        boite.innerHTML=h; spans=[].slice.call(boite.children);
      }
      /* en plein écran, la phrase entière que dit la voix, sur autant de
         lignes qu'il lui faut : elle reste immobile jusqu'à la phrase
         suivante, et le mot dit s'allume. Une phrase très longue se partage
         à une virgule ; la ponctuation qui ferme et la référence d'une
         citation restent avec la phrase qu'elles closent. */
      const PH=[];
      (function(){
        let cur=[];
        const pousse=()=>{if(cur.length){PH.push({i:cur,t:M[cur[0]][0]});cur=[];}};
        for(let i=0;i<M.length;i++){
          if(D.has(i))pousse();
          cur.push(i);
          const m=M[i][1], n=cur.length, s=M[i+1];
          const finPhrase=/[.!?…]["»”]?$/.test(m)||(/^»$/.test(m)&&/[.!?…]$/.test(M[i-1]?M[i-1][1]:''));
          if(finPhrase||(n>=18&&/[,;:]$/.test(m))||n>=28){
            while(M[i+1]&&!D.has(i+1)&&(M[i+1][2]==='r'||colle(i+1)))cur.push(++i);
            pousse();
          }
        }
        pousse();
      })();
      let curP=-1, ditsP=-1, spansP=[];
      function suitPhrase(s){
        let k=0; for(let n=0;n<PH.length;n++){if(PH[n].t<=s+0.02)k=n;else break;}
        if(k!==curP){
          curP=k; ditsP=-1; let h='';
          PH[k].i.forEach((m,n)=>{h+=(n?(colle(m)?NB:' '):'')+'<span class="mw'+(M[m][2]==='i'?' it':M[m][2]==='r'?' ref':'')+'" data-t="'+M[m][0]+'">'+esc(M[m][1])+'</span>';});
          phrase.innerHTML=h; spansP=[].slice.call(phrase.children);
        }
        const l=PH[k]; let n=-1; while(n+1<l.i.length&&M[l.i[n+1]][0]<=s+0.02)n++;
        if(s<=0)n=-1;
        if(n!==ditsP){spansP.forEach((x,m)=>x.classList.toggle('dit',m<=n));ditsP=n;}
      }
      function suit(s){
        if(d.classList.contains('plein')){cur=-1;suitPhrase(s);return;}
        curP=-1;
        if(!L.length||boite.clientWidth!==larg)coupe();
        if(!L.length)return;
        let k=0; for(let n=0;n<L.length;n++){if(L[n].t<=s+0.02)k=n;else break;}
        if(k!==cur)montre(k);
        const l=L[k]; let n=-1; while(n+1<l.i.length&&M[l.i[n+1]][0]<=s+0.02)n++;
        if(s<=0)n=-1;
        if(n!==dits){spans.forEach((x,m)=>x.classList.toggle('dit',m<=n));dits=n;}
      }
      let image=0;
      const tourne=()=>{suit(a.currentTime||0);image=requestAnimationFrame(tourne);};
      a.addEventListener('play',()=>{cancelAnimationFrame(image);image=requestAnimationFrame(tourne);});
      const stop=()=>cancelAnimationFrame(image);
      a.addEventListener('pause',stop); a.addEventListener('ended',stop);
      /* à l'arrêt, un saut (une partie, la barre, la reprise) montre la ligne
         où la voix reprendra */
      suitTexte=s=>{if(a.paused)suit(s);};
      const allerAuMot=ev=>{
        const w=ev.target.closest&&ev.target.closest('.mw'); if(!w)return;
        va(+w.getAttribute('data-t')||0); if(a.paused)lance();
      };
      boite.addEventListener('click',allerAuMot); phrase.addEventListener('click',allerAuMot);
      const surTaille=()=>{larg=-1;if(a.paused)suit(attendu!=null?attendu:a.currentTime||0);};
      window.addEventListener('resize',surTaille);
      const s0=attendu!=null?attendu:a.currentTime;
      (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{if(OUVERT===o){larg=-1;suit(s0||0);}});
      o.quitteTexte=()=>{stop();window.removeEventListener('resize',surTaille);};
    }
    /* Le texte : avec l'empreinte au catalogue, une voix gardée à jour et
       une connexion, celui du site, qui suit la même voix et peut avoir été
       corrigé depuis (sa copie gardée se renouvelle) ; sans connexion, ou
       sans empreinte, celui gardé avec la voix ; une voix périmée prend
       celui du site. */
    (async()=>{
      try{
        let r=null;
        const v=await gardeVerif;
        if(emp&&v.b&&!v.perime&&navigator.onLine!==false){
          try{
            const n=await fetch(auTexte(f),{cache:'no-store'});
            if(n.ok){r=n; const c=await caches.open(AU_CACHE); await c.put(auTexte(f),new Response(await n.clone().blob(),{headers:{'content-type':'application/json','x-lv-empreinte':emp}}));}
          }catch(_){}
        }
        try{ if(!r&&!v.perime&&'caches' in window){const c=await caches.open(AU_CACHE); r=await c.match(auTexte(f));} }catch(_){}
        if(!r)r=await fetch(auTexte(f),v.perime?{cache:'no-store'}:undefined);
        if(!r||!r.ok)throw 0;
        const x=await r.json();
        if(OUVERT===o&&Array.isArray(x.mots)){rendTexte(x);bP.hidden=false;}
      }catch(_){ boite.hidden=true; phrase.hidden=true; bP.hidden=true; }
    })();
    /* ── le plein écran : le texte en gros plan ──
       Le bouton à côté du téléchargement met la page en plein écran
       (Emmanuel : « un focus sur les sous-titres en gros plan ») : sur le
       noir, la phrase que dit la voix, en grand au milieu de l'écran, sur
       autant de lignes qu'il lui faut, le mot dit allumé ; le lecteur reste
       en bas. Le même bouton, Échap ou la
       sortie du plein écran du navigateur ramènent la page. Sur l'iPhone,
       qui ne donne le plein écran qu'à ses vidéos, la page couvre elle-même
       l'écran, et la barre du navigateur se range d'un glissement du doigt
       vers le haut : la page prend une longueur de plus, invisible, que le
       geste fait défiler sous le texte et le lecteur, restés fixes ; seul
       le doigt peut la ranger, l'iPhone refusant ce défilement au code
       (Emmanuel : le petit glissement, une fois après le plein écran). La
       longueur s'en va avec le plein écran, et la page retrouve sa hauteur.
       Le bouton ne paraît que si l'audio a son texte : le catalogue
       le dit (« texte », posé par la fabrication), si bien que le bouton est
       là dès l'ouverture de la page, sans apparaître après coup. */
    const bP=d.querySelector('.et-au-plein');
    const enPlein=()=>d.classList.contains('plein');
    /* l'iPad n'a parfois que le plein écran à préfixe : les deux se demandent */
    const pleinEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
    const vraiPlein=!!(d.requestFullscreen||d.webkitRequestFullscreen);
    let longueur=null, hautAvant=0;
    function plein(on){
      if(on===enPlein())return;
      if(on)hautAvant=window.scrollY||0;
      d.classList.toggle('plein',on);
      reveille();
      bP.innerHTML=on?IC_AU_SORT:IC_AU_PLEIN;
      const lib=on?'Quitter le plein écran':'Plein écran'; bP.setAttribute('aria-label',lib); bP.title=lib;
      try{
        if(on&&vraiPlein&&!pleinEl()){const q=d.requestFullscreen?d.requestFullscreen():d.webkitRequestFullscreen();if(q&&q.catch)q.catch(()=>{});}
        if(!on&&pleinEl()===d){const q=document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen();if(q&&q.catch)q.catch(()=>{});}
      }catch(_){}
      if(on&&!vraiPlein&&DEFILE_PAGE&&!longueur){
        longueur=document.createElement('div'); longueur.className='et-au-glisse'; longueur.setAttribute('aria-hidden','true');
        document.body.appendChild(longueur); window.scrollTo(0,0);
      }
      if(!on&&longueur){longueur.remove();longueur=null;const y=hautAvant;window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y));}
      window.dispatchEvent(new Event('resize'));
    }
    bP.addEventListener('click',()=>plein(!enPlein()));
    /* En plein écran, pendant la lecture, le lecteur s'efface après trois
       secondes sans geste et revient au moindre mouvement de la souris, au
       toucher ou à une touche du clavier, comme dans un lecteur vidéo
       (Emmanuel : « le hud doit s'effacer quand on ne touche rien »). Effacé,
       il ne se touche pas : le premier toucher le fait seulement revenir. À
       l'arrêt, il reste visible. */
    let tCalme=0;
    function reveille(){
      clearTimeout(tCalme); d.classList.remove('calme');
      if(enPlein()&&!a.paused)tCalme=setTimeout(()=>{if(enPlein()&&!a.paused)d.classList.add('calme');},3000);
    }
    /* un mouvement de souris compte s'il déplace vraiment le pointeur : le
       navigateur en signale parfois un quand le texte change sous lui */
    let px=-1,py=-1;
    d.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&Math.abs(e.clientX-px)+Math.abs(e.clientY-py)<3)return;px=e.clientX;py=e.clientY;reveille();},{passive:true});
    ['pointerdown','keydown','wheel'].forEach(t=>d.addEventListener(t,reveille,{passive:true}));
    a.addEventListener('play',reveille); a.addEventListener('pause',reveille);
    const surSortie=()=>{if(!pleinEl()&&enPlein())plein(false);};
    document.addEventListener('fullscreenchange',surSortie);
    document.addEventListener('webkitfullscreenchange',surSortie);
    /* Échap ne fait que sortir du plein écran : il ne referme pas la page */
    const surTouche=e=>{if(e.key==='Escape'&&enPlein()){e.preventDefault();e.stopImmediatePropagation();plein(false);}};
    window.addEventListener('keydown',surTouche,true);
    o.quittePlein=()=>{plein(false);clearTimeout(tCalme);document.removeEventListener('fullscreenchange',surSortie);document.removeEventListener('webkitfullscreenchange',surSortie);window.removeEventListener('keydown',surTouche,true);};
    /* ── garder l'audio sur l'appareil ──
       Un audio gardé se lit depuis l'appareil (une adresse locale faite de
       la voix gardée), avec ou sans connexion ; la voix change de source
       seulement à l'arrêt, ou quand celle du réseau ne vient pas, sans
       perdre la place. */
    const bT=d.querySelector('.et-au-tele');
    let local='', gardee=null, vieille=null;
    const placeIci=()=>attendu!=null?attendu:a.currentTime;
    /* « force » : la voix a échoué, elle change de source même en lecture */
    function source(url,force){
      if(!a.paused&&!force)return false;
      const s=placeIci(); a.src=url; attendu=s>0?s:null; return true;
    }
    function utilise(b,force){
      if(OUVERT!==o)return;
      gardee=b; AU_TAILLE[f]=b.size;
      const u=URL.createObjectURL(b);
      if(source(u,force)){ if(local)URL.revokeObjectURL(local); local=u; } else URL.revokeObjectURL(u);
      d.classList.add('garde'); bT.setAttribute('aria-label','Télécharger l’audio, ou le retirer de cet appareil');
    }
    /* une voix gardée périmée se garde de nouveau, avec son texte ; la page
       lit celle du coffre en attendant */
    gardeVerif.then(v=>{
      if(!v.b)return;
      if(!v.perime){utilise(v.b);return;}
      vieille=v.b;
      suit(auMetDeCote(f,emp,v.b.size),'La voix de « '+titre+' » a été refaite : sa nouvelle version est gardée sur cet appareil.');
    });
    function suit(e,dit){
      const s=p=>{ if(OUVERT!==o)return; d.classList.add('charge'); bT.style.setProperty('--au-g',Math.round(p*100)+'%'); const l=document.querySelector('.et-au-fen .et-au-av'); if(l)l.textContent=p?Math.round(p*100)+' %':'…'; };
      e.suivis.add(s); s(e.p);
      e.promesse.then(b=>{ e.suivis.delete(s); if(OUVERT!==o)return; d.classList.remove('charge'); utilise(b); avis(dit||'« '+titre+' » est gardé sur cet appareil.'); fermeFeuille(); },
        er=>{ e.suivis.delete(s); if(OUVERT!==o)return; d.classList.remove('charge'); avis(er&&er.name==='QuotaExceededError'?'Il n’y a plus assez de place sur cet appareil.':'L’audio n’a pas pu être gardé. Réessayez avec une connexion.'); fermeFeuille(); });
    }
    if(AU_EN_COURS[f])suit(AU_EN_COURS[f]);
    async function retire(){
      try{ const c=await caches.open(AU_CACHE); await c.delete(auAdresse(f)); await c.delete(auTexte(f)); }catch(_){}
      gardee=null; d.classList.remove('garde'); bT.setAttribute('aria-label','Télécharger ou garder l’audio');
      vieille=null;
      if(local&&source(auSource(f,emp))){URL.revokeObjectURL(local);local='';}
      avis('« '+titre+' » est retiré de cet appareil.');
    }
    function telecharge(){
      const l=document.createElement('a');
      l.href=local||auSource(f,emp); l.download=titre+'.mp3'; l.rel='noopener';
      document.body.appendChild(l); l.click(); l.remove();
    }
    /* la feuille des deux choix, sur le modèle des feuilles d'actions du site */
    let fen=null;
    function fermeFeuille(){ if(fen){fen.remove();fen=null;} document.removeEventListener('keydown',echap); }
    function echap(ev){ if(ev.key==='Escape')fermeFeuille(); }
    function ouvreFeuille(maj){
      const enCours=AU_EN_COURS[f], taille=auMo(AU_TAILLE[f]);
      const rang=(cls,ic,lib,pr,act)=>'<button type="button" class="choix'+cls+'"'+(act?' data-act="'+act+'"':'')+'><span class="cx-ic">'+ic+'</span><span>'+lib+'</span>'+(pr?'<i'+(act===null?' class="et-au-av"':'')+'>'+pr+'</i>':'')+'</button>';
      const liste=rang('',IC_AU_TELE,'Télécharger le fichier','MP3'+(taille?' · '+taille:''),'tele')
        +(gardee?rang(' off',IC_AU_OK,'Gardé sur cet appareil','se lit sans connexion','')+rang(' del',IC_AU_RETIRE,'Retirer de cet appareil',taille,'retire')
          :enCours?rang(' off',IC_AU_GARDE,'Mise de côté en cours',Math.round(enCours.p*100)+' %',null)
          :rang('',IC_AU_GARDE,'Garder pour écouter hors ligne',taille||'dans le site','garde'));
      /* une feuille déjà ouverte change seulement ses choix : refaite, elle
         rejouerait son apparition sous les yeux */
      if(maj&&fen){const l=fen.querySelector('#choix-liste');if(l){l.innerHTML=liste;return;}}
      fermeFeuille();
      fen=document.createElement('div');
      fen.className='overlay feuille et-au-fen on';
      fen.setAttribute('role','dialog'); fen.setAttribute('aria-modal','true'); fen.setAttribute('aria-labelledby','et-au-fen-t');
      fen.innerHTML='<div class="modal"><h2 class="modal-titre" id="et-au-fen-t">'+esc(titre)+'</h2>'
        +'<button type="button" class="feuille-x" aria-label="Fermer">'+IC_AU_X+'</button>'
        +'<div id="choix-liste">'+liste+'</div></div>';
      document.body.appendChild(fen);
      fen.addEventListener('click',ev=>{
        if(ev.target===fen||(ev.target.closest&&ev.target.closest('.feuille-x'))){fermeFeuille();return;}
        const r=ev.target.closest&&ev.target.closest('.choix[data-act]'); if(!r)return;
        const act=r.getAttribute('data-act');
        if(act==='tele'){telecharge();fermeFeuille();}
        else if(act==='garde'){auDemandePersistance();suit(auMetDeCote(f,emp));ouvreFeuille(true);}
        else if(act==='retire'){retire();fermeFeuille();}
      });
      document.addEventListener('keydown',echap);
      const x=fen.querySelector('.feuille-x'); if(x)x.focus();
      /* la taille du fichier, demandée au coffre la première fois */
      /* elle s'écrit dans la feuille déjà ouverte, sans la refaire : une
         feuille refaite rejouerait son apparition sous les yeux */
      if(!AU_TAILLE[f]&&!gardee)fetch(auSource(f,emp),{method:'HEAD'}).then(r=>{const n=+r.headers.get('content-length')||0;if(!n)return;AU_TAILLE[f]=n;
        if(!fen||OUVERT!==o)return;const mo=auMo(n),pose=(act,x)=>{const i=fen.querySelector('.choix[data-act="'+act+'"] i');if(i)i.textContent=x;};
        pose('tele','MP3 · '+mo);pose('garde',mo);pose('retire',mo);}).catch(()=>{});
    }
    bT.addEventListener('click',()=>ouvreFeuille());
    /* la reprise : la page s'ouvre là où l'on s'était arrêté, et le dit ;
       la phrase s'efface dès que l'écoute repart, le choix étant fait */
    let r=null; try{r=JSON.parse(localStorage.getItem(CLE)||'null');}catch(_){}
    if(r&&r.t>15&&(!duree||r.t<duree-20)){
      va(r.t);
      rep.innerHTML='L’écoute reprend à '+minAu(r.t)+'. <button type="button" class="et-au-debut">Reprendre au début</button>';
      rep.hidden=false;
      rep.querySelector('.et-au-debut').addEventListener('click',()=>{va(0);rep.hidden=true;try{localStorage.removeItem(CLE);}catch(_){}});
      a.addEventListener('play',()=>{rep.hidden=true;},{once:true});
    } else remplit(0);
    /* la place se retient aussi quand la page passe en arrière-plan ou se
       ferme : un téléphone peut alors arrêter la page sans autre signal */
    const surCache=()=>{if(document.visibilityState==='hidden')retient();};
    window.addEventListener('pagehide',retient);
    document.addEventListener('visibilitychange',surCache);
    /* Quitter la page arrête tout : la voix (sa source retirée, qu'elle
       vienne du réseau ou de l'appareil, pour que le navigateur cesse de la
       télécharger), les commandes de l'écran verrouillé, les écouteurs posés
       sur la fenêtre. */
    o.quitte=()=>{
      retient(); fermeFeuille(); clearInterval(veilleur);
      if(o.quitteTexte)o.quitteTexte(); if(o.quittePlein)o.quittePlein();
      window.removeEventListener('pagehide',retient); document.removeEventListener('visibilitychange',surCache);
      try{a.pause();a.removeAttribute('src');a.load();}catch(_){}
      if(local){URL.revokeObjectURL(local);local='';}
      if('mediaSession' in navigator){
        const ms=navigator.mediaSession;
        COMMANDES.forEach(n=>{try{ms.setActionHandler(n,null);}catch(_){}});
        try{ms.metadata=null;}catch(_){} try{ms.playbackState='none';}catch(_){}
      }
    };
    o.code='<h1>'+esc(titre)+'</h1>'+(theme?'<p>Audio du thème « '+esc(theme.titre)+' » d’Étude.</p>':'')+(p&&p.desc?'<p>'+esc(p.desc)+'</p>':'')+(P.length?'<ol>'+P.map(x=>'<li>'+esc(x[1])+' ('+minAu(x[0])+')</li>').join('')+'</ol>':'');
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
  }
  function versParcours(){
    if(dIci()&&history.state.etude==='vues'&&vuesDuLien()){history.back();return;}
    history.replaceState(surPlace(null),'',location.pathname+location.search);
    montre();
  }
  /* le parcours reçoit l'onglet à montrer */
  function modeParcours(o){
    if(!o||!o.f)return;
    try{o.f.contentWindow.postMessage({lvMode:vuesDuLien()?'vues':'cours'},'*');}catch(_){}
  }
  /* la page des vues d'un thème : ses vues, et pour chacune le choix du
     diagramme, de la vidéo ou de l'audio ; ce qui n'est pas encore fait reste
     éteint, avec « à venir », l'audio comme le reste, pour que chaque vue
     montre ses trois boutons quel que soit son état.
     Elle garde la couleur d'accent du site, la crème, pour les numéros des
     vues, et non la couleur du bloc (Emmanuel : « ne met pas de couleur mais
     la couleur d'accent du site »), comme le parcours lui-même ; son titre et
     ses boutons sont blancs (habillage/etude.css). */
  const ICONE_CAMERA='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6.5" width="12.7" height="11" rx="1.6"/><path d="M15.5 10.4l5.7-3.2v9.6l-5.7-3.2z"/></svg>';
  const ICONE_DIAGRAMME='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="7" height="5"/><rect x="14" y="3.5" width="7" height="5"/><rect x="8.5" y="15.5" width="7" height="5"/><path d="M6.5 8.5v3.5h11V8.5M12 12v3.5"/></svg>';
  const ICONE_CASQUE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15.5v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.4"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.4"/></svg>';
  const VUES_BLOCS=()=>(typeof DIAGRAMMES==='object'&&DIAGRAMMES&&DIAGRAMMES.blocs)||[];
  function trouveTheme(n){for(const b of VUES_BLOCS())for(const t of b.themes)if(t.n===n)return {b,t};return null;}
  function vueThemeDuLien(){
    const m=/^#vt\/(\d{2,3})$/.exec(location.hash||'');
    return m&&trouveTheme(m[1])?m[1]:'';
  }
  function ouvreVueTheme(n){
    if(!trouveTheme(n))return;
    history.pushState(pas('vues'),'','#vt/'+n);
    montre();
  }
  function montreVueTheme(n){
    const {t}=trouveTheme(n);
    const o={id:'vt_'+n,genre:'vues',titre:t.titre};
    const d=document.createElement('div');
    d.className='et-choix et-vtp';
    const bouton=(f,lib,ic,att)=>f?'<a href="#" class="et-vp-b" '+att+'="'+esc(f)+'">'+ic+'<span>'+lib+'</span></a>'
      :'<span class="et-vp-b off" aria-disabled="true">'+ic+'<span>'+lib+'</span><em>à venir</em></span>';
    d.innerHTML='<div class="et-choix-in"><div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +'<h2 class="et-choix-t">'+esc(t.titre)+'</h2>'+(t.d?'<p class="et-ban-d">'+esc(t.d)+'</p>':'')+'</div>'
      +'<ol class="et-vpl">'+t.paires.map((p,i)=>'<li class="et-vp'+(p.diagramme||p.video||p.audio?'':' avenir')+'"><div class="et-vp-x"><span class="et-vp-c">'+esc(t.n)+'.'+(i+1)+'</span><span class="et-vp-tx"><span class="et-vp-n">'+esc(p.titre)+'</span>'+(p.desc?'<span class="et-vp-d">'+esc(p.desc)+'</span>':'')+'</span></div>'
        +'<div class="et-vp-bs">'+bouton(p.diagramme,'Diagramme',ICONE_DIAGRAMME,'data-d')+bouton(p.video,'Vidéo',ICONE_CAMERA,'data-v')+bouton(p.audio?p.audio.fichier:'','Audio',ICONE_CASQUE,'data-a')+'</div></li>').join('')
      +'</ol></div>';
    d.addEventListener('click',ev=>{
      const a=ev.target.closest&&ev.target.closest('a.et-vp-b');
      if(!a)return;
      ev.preventDefault();
      const f=a.getAttribute('data-d'),v=a.getAttribute('data-v'),au=a.getAttribute('data-a');
      if(f)ouvreDiagramme(f); else if(v)ouvreVideo(v); else if(au)ouvreAudio(au); else avis('Les vidéos arrivent bientôt.');
    });
    o.code='<h1>'+esc(t.titre)+'</h1>'+(t.d?'<p>'+esc(t.d)+'</p>':'')+'<ol>'+t.paires.map(p=>'<li>'+esc(p.titre)+(p.desc?' : '+esc(p.desc):'')+'</li>').join('')+'</ol>';
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
  }
  /* le catalogue des vues d'ensemble, tel que le parcours le dessine */
  function vuesDuCatalogue(){
    const B=(typeof DIAGRAMMES==='object'&&DIAGRAMMES&&DIAGRAMMES.blocs)||[];
    return B.map(b=>({nom:b.nom,c:b.couleur,th:b.themes.map(t=>({n:t.n,ti:t.titre,p:t.paires.map(p=>({ti:p.titre,d:p.desc||'',dg:p.diagramme||'',v:p.video||'',a:p.audio?p.audio.fichier:''}))}))}));
  }
  function donneesVues(){
    return JSON.stringify(vuesDuCatalogue()).replace(/</g,'\\u003c');
  }
  /* le catalogue du coffre a changé (LES DONNÉES D'ÉTUDE) : le parcours,
     affiché ou gardé derrière un cours, redessine ses vues d'ensemble, et la
     page des vues d'un thème, ouverte, se refait. Un parcours dont le
     document n'avait pas fini de se charger le reçoit encore à son
     chargement et quand il se déclare prêt (son écoute n'était pas posée) ;
     il ignore un catalogue qu'il a déjà. */
  function envoieVues(p){
    if(!DONNEES_N||!p||!p.f)return;
    try{p.f.contentWindow.postMessage({lvVuesDonnees:vuesDuCatalogue()},'*');}catch(_){}
  }
  window.addEventListener('lv-donnees',()=>{
    envoieVues((OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC);
    if(OUVERT&&OUVERT.genre==='vues'&&OUVERT.id==='vt_'+vueThemeDuLien()){ferme();montre();}
  });
  /* les grandes parties du parcours, telles que le parcours les dessine */
  function donneesDivisions(){
    const D=(typeof DIVISIONS==='object'&&Array.isArray(DIVISIONS))?DIVISIONS:[];
    return JSON.stringify(D).replace(/</g,'\\u003c');
  }
