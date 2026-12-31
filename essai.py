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
    a=ActionBuilder(d,mouse=PointerInput('touch','t'),duration=(60 if x2 is not None else 0)); p=a.pointer_action
    p.move_to_location(int(x),int(y)); p.pointer_down()
    if x2 is not None:
        for i in range(1,9): p.move_to_location(int(x+(x2-x)*i/8),int(y+(y2-y)*i/8))
    p.pointer_up(); a.perform()
def etat(t):
    note(t,d.execute_script("return [scrollY,innerHeight,visualViewport.height,visualViewport.offsetTop,document.querySelector('iframe.res-plein').getBoundingClientRect().top,document.documentElement.className]"))
def ouvrir(): d.execute_script(BAR+"b=r.querySelector('.bh-som');b.click()"); time.sleep(1.6)
C=BAR+"p=r.querySelector('.lv-pg');return [getComputedStyle(p).color,p.matches(':hover'),p.matches(':focus-visible'),x.hasAttribute('data-lv-rangee'),matchMedia('(hover:hover)').matches]"
import sys
for n,h in [('initiation','#ab/01-la-revelation.html'),('cours','#c/01-la-revelation.html'),('essai','#c/essais-03.html')]:
    try:
        d.get('about:blank'); d.get(BASE+'/etude'+h); time.sleep(9)
        ouvrir(); etat(n+' ouvert'); photo(n+'-1-ouvert')
        toucher(150,520,150,250); time.sleep(1.2); etat(n+' glisse'); photo(n+'-2-glisse')
        toucher(150,250,150,560); toucher(150,250,150,560); time.sleep(1.2); etat(n+' remonte'); photo(n+'-3-remonte')
        toucher(385,400); time.sleep(1.2); etat(n+' ferme')
        toucher(200,600,200,200); toucher(200,600,200,200); time.sleep(1.5); etat(n+' descendu')
        ouvrir(); etat(n+' ouvert bas'); photo(n+'-4-bas')
        toucher(150,520,150,250); time.sleep(.6); toucher(150,250,150,560); toucher(150,250,150,560); time.sleep(1.2); etat(n+' bas remonte'); photo(n+'-5-bas-remonte')
        toucher(385,400); time.sleep(1.2)
        note(n,'chevron avant',d.execute_script(C)); r=rect('.lv-pg'); toucher(*r); time.sleep(1.5); note(n,'chevron apres',d.execute_script(C)); photo(n+'-6-chevron')
        r=rect('.lv-pg'); toucher(*r); time.sleep(1)
    except Exception: note(n,traceback.format_exc()[-500:]); photo(n+'-erreur')
d.quit()
