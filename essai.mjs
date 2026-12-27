import { chromium } from 'playwright';
const S='https://lumenveritatis.net';
const N=[['44-l-incarnation',1779.3]];
let ko=0; const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
for(const [nom,o] of [['ordi',{viewport:{width:1440,height:900}}],['tel',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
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
for(const [u,m] of [['/nouveautes.html','un nouvel audio, « L’Incarnation »']]){
  const x=await fetch(S+u); const t=await x.text(); const ok=x.ok&&t.includes(m); if(!ok) ko++; console.log('RES',ok?'ok':'KO',u,x.status,t.length);
}
for(const [u,m] of [['/parcours/diagrammes/44-l-incarnation.html','il le nomme Jésus'],['/parcours/cours/44-l-incarnation.html','Le nom de Jésus, sa maison']]){
  const x=await fetch(S+u); const t=await x.text(); const ok=x.ok&&t.includes(m); if(!ok) ko++; console.log('RES',ok?'ok':'KO',u,x.status,t.length);
}
process.exit(ko?1:0);
