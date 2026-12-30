import http.server,os,urllib.parse,re
S='/home/claude/site-init/site'; A='/home/claude/abreges'; C='/home/claude/corr6/poses/cours'; D='/home/claude/corr6/poses/diagrammes'; D0='/home/claude/dem-28dec-soir-diagramme/recu'
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=urllib.parse.unquote(p.split('?')[0].split('#')[0])
        for a,ds in(('/parcours/abreges/',[A]),('/parcours/cours/',[C,'/home/claude/dem-28dec-soir-cours/recu']),('/parcours/diagrammes/',[D,D0])):
            if p.startswith(a):
                for d in ds:
                    f=d+'/'+p[len(a):]
                    if os.path.exists(f): return f
                return '/nexiste'
        if p=='/': p='/index.html'
        f=S+p
        if not os.path.exists(f) and os.path.exists(f+'.html'): f+='.html'
        return f
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
