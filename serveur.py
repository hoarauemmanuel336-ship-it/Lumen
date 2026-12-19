import http.server, sys, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.startswith('/polices'):
            self.send_header('Access-Control-Allow-Origin','*')
            self.send_header('Cache-Control','public, max-age=31536000, immutable')
        super().end_headers()
    def log_message(self,*a): pass
os.chdir(sys.argv[2]); http.server.ThreadingHTTPServer(('',int(sys.argv[1])),H).serve_forever()
