from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import os,subprocess,threading
with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='site')) as httpd:
    threading.Thread(target=httpd.serve_forever,daemon=True).start()
    try:
        os.environ['CHROME_PATH']=os.path.realpath('output/chrome')
        os.environ["TMPDIR"]="output"
        proc=subprocess.run(['node','guide/scripts/shoot.mjs',f'http://127.0.0.1:{httpd.server_port}/','--size','1440x900,390x640,320x480','--out','output/lint'])
    finally: httpd.shutdown()
    raise SystemExit(proc.returncode)
