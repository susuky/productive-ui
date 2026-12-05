from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote,urlsplit
import sys
root=Path.cwd()/ 'docs'
snapshot=Path.cwd()/sys.argv[1]
port=int(sys.argv[2])
class Overlay(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  rel=unquote(urlsplit(path).path).lstrip('/')
  if '..' in Path(rel).parts:return str(root/'__outside__')
  candidate=snapshot/rel
  if candidate.exists():return str(candidate)
  return str(root/rel)
 def end_headers(self):
  self.send_header('Cache-Control','no-cache')
  super().end_headers()
ThreadingHTTPServer(('127.0.0.1',port),Overlay).serve_forever()
