import { chromium } from 'playwright';
const S='https://lumenveritatis.net';
const N=[['36-les-processions-les-relations-et-les-personnes',2171.2],['36-l-histoire-du-dogme-son-vocabulaire-le-filioque-et-les-erreurs',2007.1],['15-la-conquete-et-les-juges',1647.4],['18-luc',1624.9]];
let ko=0; const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
for(const [nom,o] of []){
  const cx=await b.newContext(o);
  for(const [n,d] of N){
    const pg=await cx.newPage(); const er=[]; pg.on('pageerror',e=>er.push(String(e).slice(0,120)));
    await pg.goto(S+'/etude.html#au/'+n+'.mp3',{waitUntil:'load'}); await pg.waitForTimeout(6000);
    const r=await pg.evaluate(async d=>{const a=[...document.querySelectorAll('audio')].find(x=>/\.mp3/.test(x.src)||x.currentSrc)||document.querySelector('audio'); if(!a) return 'pas d audio'; a.muted=true; try{await a.play()}catch(e){return 'play '+e}
      await new Promise(r=>setTimeout(r,4000)); const t1=a.currentTime; a.currentTime=d/2; await new Promise(r=>setTimeout(r,5000)); return {src:a.currentSrc.split('/').pop(),duree:a.duration,t1,t2:a.currentTime,err:a.error&&a.error.code}},d);
    const ok=r.t1>1&&r.t2>d/2+1&&Math.abs(r.duree-d)<1; if(!ok) ko++; console.log('RES',ok?'ok':'KO',nom,n,JSON.stringify(r),er.join('|')); await pg.close();
  }
  await cx.close();
}
await b.close();
for(const [u,m] of [['/bible-data/notes/matthieu.json','un officier païen'],['/nouveautes.html','quatre nouveaux audios'],['/parcours/diagrammes/18-luc.html','Élie, Élisée et les étrangers'],['/parcours/diagrammes/15-la-conquete-et-les-juges.html','il vient, et peut se retirer'],['/parcours/cours/15-les-livres-historiques.html','Élisée']]){
  const x=await fetch(S+u); const t=await x.text(); const ok=x.ok&&t.includes(m); if(!ok) ko++; console.log('RES',ok?'ok':'KO',u,x.status,t.length);
}
process.exit(ko?1:0);
