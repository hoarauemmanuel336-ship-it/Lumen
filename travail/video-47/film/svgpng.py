import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox']); 
    for a in sys.argv[1:]:
        s=open(a).read(); import re; w,h=map(int,re.search(r'width="(\d+)" height="(\d+)"',s).groups())
        g=b.new_page(viewport={'width':w,'height':h}); g.set_content('<body style="margin:0;background:#000">'+s); g.screenshot(path=a.replace('.svg','.png'))
    b.close()
