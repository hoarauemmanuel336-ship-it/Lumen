import subprocess,time,json,os,traceback
from selenium import webdriver
from selenium.webdriver.safari.options import Options
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
from selenium.webdriver.common.by import By
os.makedirs('res',exist_ok=True)
ID=open('id.txt').read().strip(); J=open('res/journal.txt','w')
def note(*a):
    s=' '.join(str(x) for x in a); print(s,flush=True); J.write(s+'\n'); J.flush()
def photo(n):
    subprocess.run(['xcrun','simctl','io',ID,'screenshot','--type=png','res/'+n+'.png'],capture_output=True)
    subprocess.run(['sips','-Z','1100','res/'+n+'.png'],capture_output=True)
o=Options(); o.set_capability('platformName','iOS'); o.set_capability('safari:useSimulator',True); o.set_capability('safari:deviceUDID',ID)
d=webdriver.Safari(options=o); d.set_script_timeout(20)
BASE=os.environ.get('BASE','https://lumenveritatis.net')
BAR="var x=document.querySelector('.lv-barre-p.on');if(!x)return null;var r=x._R||x.shadowRoot,"
def rect(sel): return d.execute_script(BAR+"e=r.querySelector('%s').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]"%sel)
def toucher(x,y,x2=None,y2=None):
    a=ActionBuilder(d,mouse=PointerInput('touch','t')); p=a.pointer_action
    p.move_to_location(int(x),int(y)); p.pointer_down()
    if x2 is not None:
        for i in range(1,9): p.move_to_location(int(x+(x2-x)*i/8),int(y+(y2-y)*i/8))
    p.pointer_up(); a.perform()
def etat(t):
    pg=d.execute_script("return [scrollY,innerHeight,visualViewport.offsetTop,visualViewport.pageTop,document.querySelector('iframe.res-plein').getBoundingClientRect().top,document.documentElement.className]")
    g=None
    try:
        d.switch_to.frame(d.find_element(By.CSS_SELECTOR,'iframe.res-plein'))
        g=d.execute_script("var s=document.querySelector('#som'),r=s.getBoundingClientRect(),q=s.querySelector('.sl:not([hidden]) .se').getBoundingClientRect();return {css:s.style.cssText,top:r.top,h:r.height,scr:s.scrollTop,max:s.scrollHeight-s.clientHeight,premier:q.top,yo:pageYOffset,ih:innerHeight,pad:getComputedStyle(s).paddingTop}")
    except Exception as e: g=repr(e)[:200]
    d.switch_to.default_content(); note(t,'page',pg,'som',json.dumps(g))
for n,h in [('initiation','#ab/01-la-revelation.html'),('cours','#c/01-la-revelation.html'),('essai','#c/essais-03.html')]:
    try:
        d.get('about:blank'); d.get(BASE+'/etude'+h); time.sleep(12)
        r=rect('.bh-som'); note(n,'sommaire',r)
        toucher(*r); time.sleep(1.5); etat(n+' ouvert'); photo(n+'-1-ouvert')
        toucher(150,520,150,200); time.sleep(1.5); etat(n+' liste glissee'); photo(n+'-2-glisse')
        toucher(150,200,150,560); toucher(150,200,150,560); time.sleep(1.5); etat(n+' liste remontee'); photo(n+'-3-remonte')
        d.switch_to.frame(d.find_element(By.CSS_SELECTOR,'iframe.res-plein')); d.execute_script("document.querySelector('.som-x').click()"); d.switch_to.default_content(); time.sleep(1)
        toucher(200,600,200,150); toucher(200,600,200,150); toucher(200,600,200,150); time.sleep(2)
        r=rect('.bh-som'); toucher(*r); time.sleep(1.5); etat(n+' ouvert plus bas'); photo(n+'-4-bas')
        toucher(150,520,150,200); time.sleep(1.5); toucher(150,200,150,560); toucher(150,200,150,560); time.sleep(1.5); etat(n+' bas remontee'); photo(n+'-5-bas-remonte')
        d.switch_to.frame(d.find_element(By.CSS_SELECTOR,'iframe.res-plein')); d.execute_script("document.querySelector('.som-x').click()"); d.switch_to.default_content(); time.sleep(1)
        C=BAR+"p=r.querySelector('.lv-pg');return [getComputedStyle(p).color,p.matches(':hover'),p.matches(':focus-visible'),x.hasAttribute('data-lv-rangee')]"
        note(n,'chevron avant',d.execute_script(C)); r=rect('.lv-pg'); toucher(*r); time.sleep(1.5); note(n,'chevron range',d.execute_script(C)); photo(n+'-6-chevron')
        r=rect('.lv-pg'); toucher(*r); time.sleep(1)
    except Exception: note(n,traceback.format_exc()[-600:]); photo(n+'-erreur'); d.switch_to.default_content()
d.quit()
