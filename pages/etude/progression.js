  /* ── PAS DE PROGRESSION AFFICHÉE DANS LES COURS ──
     Les cours ne montrent aucun compte de progression (Emmanuel les a
     retirés) : ni « Progression … acquis » ni le compte de chaque cours et
     de chaque leçon dans le sommaire, ni les barres et les comptes du plan
     du cours, ni la barre au-dessus de l'autoévaluation, ni la barre de
     lecture sous la barre du haut (Emmanuel : « retire la barre de
     progression de lecture des cours »). Les affirmations
     « Je sais… » restent à cocher : elles donnent leur état aux sujets du
     parcours. */
  const SANS_PROGRESSION='<style>#som .ong-c,#som .se-c,.pgen,.pc-p,.ae-h,.bh-prog{display:none!important}'
    +'</style>';
  function poseRang(e,genre,r){
    const l=genre==='parcours'?CRANS_PARCOURS:CRANS_COURS;
    const v=l[Math.max(0,l.length-1-r-(genre==='parcours'?DECALAGE_PARCOURS:0))];
    if(genre==='parcours')e.z=v; else e.taille=v;
    return e;
  }

  /* ── CE QUE LE NAVIGATEUR GARDAIT AVANT ──
     Le parcours et les cours s'ouvraient à l'adresse du site, et leur
     moteur gardait leur état dans le stockage de l'appareil, sous sa clé
     propre. Le cadre isolé n'a plus ce stockage : tant que la page n'a
     rien gardé pour un contenu, elle lui rend cet état d'avant, pour que
     la progression et la place de lecture restent. */
  const slug=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  function decode(s){const t=document.createElement('textarea');t.innerHTML=s;return t.value;}
  function cleAncienne(o){
    if(o.genre==='parcours'){const m=/<parcours\b[^>]*\bsujet="([^"]*)"/.exec(o.code);return 'parcours-etude:'+(slug(decode(m?m[1]:''))||'parcours');}
    const m=/<cours\b[^>]*\btitre="([^"]*)"/.exec(o.code);
    return 'cours-html:'+(slug(decode(m?m[1]:''))||'cours');
  }
  function etatPour(o){
    /* un diagramme, comme le parcours, ne garde ni sa place ni ses sections
       ouvertes : il s'ouvre en haut, tout replié (Emmanuel : « que ça
       retourne en haut tout replié ») ; il reçoit seulement la taille du
       texte des cours */
    if(o.genre==='diagramme')return poseRang({ouvertes:[]},'cours',rangSite());
    let e=litJson('etat',o.id);
    if(!e){try{e=JSON.parse(localStorage.getItem(cleAncienne(o))||'null');}catch(_){e=null;}}
    e=e&&typeof e==='object'?Object.assign({},e):{};poseRang(e,o.genre,rangSite());
    /* le parcours s'ouvre toujours replié : ses thèmes et leurs explications
       ne reprennent pas l'ouverture qu'ils avaient (voir « LE PARCOURS
       S'OUVRE EN HAUT ») */
    if(o.genre==='parcours'){delete e.ouverts;delete e.deplies;}
    /* un morceau ne porte que son cours : la page gardée d'un autre cours
       du thème cède la place à l'ouverture du sien */
    if(o.lettre&&lettreDe(e.page,o.lettres)!==o.lettre){e.page='ouverture-'+o.lettre;delete e.pos;}
    /* un cours allégé s'ouvre sur sa leçon d'arrivée, la seule qu'il porte entière */
    if(o.leger&&e.page!==o.leger){e.page=o.leger;delete e.pos;}
    /* le morceau entier qui prend la place d'un cours allégé s'ouvre
       directement sur la page visée */
    if(o.pageVisee&&e.page!==o.pageVisee){e.page=o.pageVisee;delete e.pos;}
    return e;
  }

  /* ── LA PROGRESSION DANS LE FICHIER ──
     La progression (sujets d'un parcours, « Je sais… » d'un cours) se pose dans le bloc lv-progression du fichier
     au moment de l'ouvrir. Ici elle est gardée par la page, avec l'état :
     les fichiers eux-mêmes ne changent pas. */
  const PROG_BLOC=/<script\b[^>]*\bid=["']lv-progression["'][^>]*>[\s\S]*?<\/script>/i;
  const PROG_ETATS=['en-cours','termine','a-revoir'];
  function progressionPropre(p){
    const q={maj:Math.max(0,Math.round(+(p&&p.maj)||Date.now()))};
    if(p&&p.sujets&&typeof p.sujets==='object'){
      const s={};Object.keys(p.sujets).forEach(k=>{ if(/^[\w.-]{1,80}$/.test(k)&&PROG_ETATS.indexOf(p.sujets[k])>=0)s[k]=p.sujets[k]; });
      q.sujets=s;
    }
    if(p&&p.acquis&&typeof p.acquis==='object'){
      const a={};Object.keys(p.acquis).forEach(k=>{ if(/^[\w.-]{1,80}$/.test(k)&&p.acquis[k]===true)a[k]=true; });
      q.acquis=a;
    }
    return q;
  }
  function poseProgression(code,p){
    if(!p)return code;
    const bloc='<script type="application/json" id="lv-progression">\n'+JSON.stringify(p,null,1).replace(/</g,'\\u003c')+'\n<\/script>';
    if(PROG_BLOC.test(code))return code.replace(PROG_BLOC,()=>bloc);
    const i=code.search(/<\/head>/i);
    return i>=0?code.slice(0,i)+bloc+'\n'+code.slice(i):bloc+'\n'+code;
  }

