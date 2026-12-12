from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading,subprocess,sys
with ThreadingHTTPServer(('127.0.0.1',0),lambda *a,**kw:SimpleHTTPRequestHandler(*a,directory='site',**kw)) as server:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:'+str(server.server_port)+'/productive-ui/studies/frame-studio/'
 for cmd in sys.argv[1:]:
  subprocess.run(cmd.replace('URL',url),shell=True,check=True)
 server.shutdown()
