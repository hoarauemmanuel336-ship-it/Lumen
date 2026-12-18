"""Petit serveur local qui sert un dossier avec les requêtes partielles (Range), comme le site.
Usage : serveur.py dossier port [préfixe=dossier …]  (ex. /parcours/videos/=/tmp/fin)"""
import http.server, os, sys, re
racine = os.path.abspath(sys.argv[1]); port = int(sys.argv[2])
ALIAS = dict(a.split('=', 1) for a in sys.argv[3:])
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        for pre, dos in ALIAS.items():
            if p.startswith(pre): return os.path.join(dos, p[len(pre):])
        return os.path.join(racine, p.lstrip('/'))
    def log_message(self, *a): pass
    def send_head(self):
        chemin = self.translate_path(self.path)
        if os.path.isdir(chemin): chemin = os.path.join(chemin, 'index.html')
        if not os.path.isfile(chemin): self.send_error(404); return None
        taille = os.path.getsize(chemin); rng = self.headers.get('Range'); f = open(chemin, 'rb')
        ctype = self.guess_type(chemin)
        if rng:
            m = re.match(r'bytes=(\d*)-(\d*)', rng); a = int(m.group(1) or 0); b = int(m.group(2)) if m.group(2) else taille - 1
            b = min(b, taille - 1); f.seek(a); self.send_response(206)
            self.send_header('Content-Range', f'bytes {a}-{b}/{taille}'); self.send_header('Content-Length', str(b - a + 1))
            self._reste = b - a + 1
        else:
            self.send_response(200); self.send_header('Content-Length', str(taille)); self._reste = taille
        self.send_header('Content-Type', ctype); self.send_header('Accept-Ranges', 'bytes'); self.end_headers()
        return f
    def copyfile(self, src, dst):
        n = self._reste
        while n > 0:
            buf = src.read(min(65536, n))
            if not buf: break
            try: dst.write(buf)
            except (BrokenPipeError, ConnectionResetError): break
            n -= len(buf)
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
