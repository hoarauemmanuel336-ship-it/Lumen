import subprocess,time,threading
from selenium import webdriver
from selenium.webdriver.safari.options import Options
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
ID=open('id.txt').read().strip(); J=open('res/journal.txt','w')
def note(*a): s=' '.join(map(str,a)); print(s,flush=True); J.write(s+'\n'); J.flush()
def photo(n):
    subprocess.run(['xcrun','simctl','io',ID,'screenshot','res/'+n+'.png'],capture_output=True); subprocess.run(['sips','-Z','1000','res/'+n+'.png'],capture_output=True)
BAR="var x=document.querySelector('.lv-barre-p.on');var r=x._R||x.shadowRoot;"
for mode in ('doigt','script'):
  for n,h in [('initiation','#ab/01-la-revelation.html'),('cours','#c/01-la-revelation.html'),('essai','#c/essais-03.html')]:
    try:
        subprocess.run(['pkill','-9','safaridriver']); time.sleep(1)
        o=Options(); o.set_capability('platformName','iOS'); o.set_capability('safari:useSimulator',True); o.set_capability('safari:deviceUDID',ID)
        d=webdriver.Safari(options=o); d.get('https://lumenveritatis.net/etude'+h); time.sleep(9)
        d.execute_script(BAR+"window.J=[];function k(t){J.push(t+' y='+Math.round(scrollY)+' ih='+innerHeight+' vv='+visualViewport.height+'/'+visualViewport.offsetTop+' cadre='+Math.round(document.querySelector('iframe.res-plein').getBoundingClientRect().top))}setTimeout(function(){k('avant');r.querySelector('.bh-som').click();setTimeout(function(){k('ouvert');document.title=J.join(' | ')},1500)},"+("9000" if mode=='doigt' else "1500")+")"+(";scrollTo(0,1500)" if mode=='script' else ''))
        if mode=='doigt':
            def geste():
                try:
                    a=ActionBuilder(d,mouse=PointerInput('touch','t'),duration=40); p=a.pointer_action
                    p.move_to_location(200,560); p.pointer_down()
                    for y in range(520,120,-50): p.move_to_location(200,y)
                    p.pointer_up(); a.perform()
                except Exception as e: note('geste',repr(e)[:80])
            threading.Thread(target=geste,daemon=True).start(); time.sleep(6); photo(n+'-'+mode+'-1-defile'); time.sleep(7)
        else: time.sleep(4)
        photo(n+'-'+mode+'-2-ouvert')
        if mode=='script': note(n,d.execute_script("return J.join(' | ')"))
    except Exception as e: note(n,mode,repr(e)[:300]); photo(n+'-'+mode+'-erreur')
import os; os._exit(0)
