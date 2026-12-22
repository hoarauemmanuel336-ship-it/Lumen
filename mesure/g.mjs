import {createRequire} from 'node:module';const pw=createRequire(import.meta.url)('playwright');const {sert}=await import('../essais/serveur.mjs');
const s=await sert();
for(const m of ['chromium','webkit']){const b=await pw[m].launch();
 for(const [u,ouvre,bouton] of [['/','#auth-ouvrir','#auth-google'],['/bible.html','#auth-ouvrir','#ab-google'],['/memoriser.html',null,'#b-google']]){
  const c=await b.newContext({viewport:{width:1280,height:900}});await c.addInitScript(()=>{window.__r=[];document.addEventListener('securitypolicyviolation',e=>window.__r.push(e.violatedDirective+' '+e.blockedURI))});
  const p=await c.newPage();const err=[];p.on('console',x=>{if(x.type()==='error')err.push(x.text().slice(0,200))});
  await p.goto(s.adresse+u);await p.waitForFunction(()=>window.firebase&&firebase.apps&&firebase.apps.length,null,{timeout:20000});await p.waitForTimeout(1500);
  if(ouvre)await p.click(ouvre);const att=p.waitForEvent('popup',{timeout:15000}).catch(()=>null);await p.click(bouton);const f=await att;let url='pas de fenêtre';
  if(f){await f.waitForURL(/accounts\.google\.com/,{timeout:20000}).catch(()=>{});url=f.url().slice(0,60);}
  await p.waitForTimeout(1500);console.log('GOOGLE',m,u,'→',url,'| refus:',JSON.stringify(await p.evaluate(()=>window.__r)),'| erreurs:',JSON.stringify(err));await c.close();}
 await b.close();}
s.ferme();
