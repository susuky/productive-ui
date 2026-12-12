from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import subprocess,threading,sys
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory='site',**kw)
 def log_message(self,*a): pass
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base='http://127.0.0.1:%s/productive-ui/apps/subtitle-studio/'%server.server_port
 phase=sys.argv[1]
 subprocess.run(['python3','guide/scripts/audit.py',base,'--output',f'review/{phase}-audit.json','--markdown',f'review/{phase}-audit.md'],check=True)
 subprocess.run(['node','review/journey.cjs',base,phase],check=True)
