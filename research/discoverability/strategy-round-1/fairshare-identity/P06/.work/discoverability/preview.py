from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading, subprocess, sys, os
stage=sys.argv[1]
out=Path('.work/discoverability')
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='site')) as httpd:
    url='http://127.0.0.1:%d/productive-ui/apps/fairshare/'%httpd.server_port
    threading.Thread(target=httpd.serve_forever,daemon=True).start()
    subprocess.run([sys.executable,'guide/scripts/audit.py',url,'--output',out/(stage+'.json'),'--markdown',out/(stage+'.md')],check=True)
    print((out/(stage+'.md')).read_text())
    subprocess.run(['node',out/'replay.cjs',url,stage],check=True,env=dict(os.environ,NODE_PATH='/home/nvidia/ping/productive-ui/node_modules'))
    httpd.shutdown()

