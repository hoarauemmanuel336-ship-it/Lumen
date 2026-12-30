import glob,os,json,sys
from playwright.sync_api import sync_playwright
k=int(sys.argv[1]); F=[x+'.html' for x in [os.path.basename(f)[:-12] for f in sorted(glob.glob('/home/claude/abreges/*.source.html'))]][k::3]
JS='''()=>{const W=document.documentElement.clientWidth,R=[];document.querySelectorAll('.pg').forEach(s=>{s.style.setProperty('display','block','important')});
document.querySelectorAll('.pg').forEach(s=>{s.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)&&!(e.parentElement.getBoundingClientRect().right>W+1)){let p=e.parentElement,sc=0;while(p&&p!==document.body){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'){sc=o;break}p=p.parentElement}R.push(['sort',s.id,e.tagName+'.'+e.className,Math.round(r.right),sc,e.textContent.slice(0,50)])}
 if((e.tagName==='TD'||e.tagName==='TH')&&e.scrollWidth>e.clientWidth+1)R.push(['cellule',s.id,e.scrollWidth,e.clientWidth,e.textContent.slice(0,50)]);})});
return {R:R.slice(0,12),n:document.querySelectorAll('.pg').length,sw:document.documentElement.scrollWidth,t:document.querySelectorAll('table').length,v:[...document.querySelectorAll('.pg')].filter(s=>s.textContent.trim().length<200).map(s=>s.id)}}'''
out={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:120]))
    for f in F:
        for w in(390,1440):
            err.clear(); g.set_viewport_size({'width':w,'height':844}); g.goto('http://127.0.0.1:8123/parcours/abreges/'+f); g.wait_for_timeout(700)
            try: r=g.evaluate(JS)
            except Exception as e: r={'x':str(e)[:200]}
            r['err']=list(err); out[f+'|'+str(w)]=r
json.dump(out,open(f'debA{k}.json','w'),ensure_ascii=False)
