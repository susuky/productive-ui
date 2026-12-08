from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import argparse
args=argparse.ArgumentParser()
args.add_argument('--phase',choices=['before','after'],required=True)
args.add_argument('--port',type=int,required=True)
cfg=args.parse_args()
root=Path('/home/nvidia/ping/productive-ui')
common=root/'.artifacts/integration-318-exact-source/docs'
candidate=root/'docs/reviews/v08/interface-refinement-327'/cfg.phase/'docs'
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        self.directory=str(candidate if path.split('?',1)[0].startswith('/demo/') else common)
        return super().translate_path(path)
ThreadingHTTPServer(('127.0.0.1',cfg.port),Handler).serve_forever()
