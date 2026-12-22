#!/usr/bin/env python3
"""Silver Room shared workspace. Python standard library only."""
import argparse, base64, copy, json, mimetypes, os, signal, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, unquote
MISSING = object()

def merge(base, current, desired, path='', conflicts=None):
    if conflicts is None: conflicts=[]
    if desired == base: return copy.deepcopy(current)
    if current == base or current == desired: return copy.deepcopy(desired)
    if isinstance(base,dict) and isinstance(current,dict) and isinstance(desired,dict):
        out={}
        for k in dict.fromkeys([*current,*desired,*base]):
            b=base.get(k,MISSING);c=current.get(k,MISSING);d=desired.get(k,MISSING)
            p=path+'.'+k if path else k
            if d is MISSING:
                if b is MISSING: out[k]=copy.deepcopy(c)
                elif c != b and c is not MISSING: conflicts.append(p);out[k]=copy.deepcopy(c)
            elif c is MISSING:
                if b is MISSING or d != b: out[k]=copy.deepcopy(d)
            elif b is MISSING:
                if c != d: conflicts.append(p)
                out[k]=copy.deepcopy(d)
            else: out[k]=merge(b,c,d,p,conflicts)
        return out
    if isinstance(base,list) and isinstance(current,list) and isinstance(desired,list):
        allitems=base+current+desired
        if allitems and all(isinstance(x,dict) and 'id' in x for x in allitems):
            bm={x['id']:x for x in base};cm={x['id']:x for x in current};dm={x['id']:x for x in desired}
            result=merge(bm,cm,dm,path,conflicts)
            return [result[k] for k in dict.fromkeys([*[x['id'] for x in current],*[x['id'] for x in desired]]) if k in result]
        return [x for x in current if x not in base or x in desired]+[x for x in desired if x not in current and x not in base]
    conflicts.append(path)
    return copy.deepcopy(desired)

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--port',type=int,default=26680);ap.add_argument('--bind',default='127.0.0.1');ap.add_argument('--source',default=str(Path(__file__).parent/'final-source'));ap.add_argument('--data',required=True);ap.add_argument('--seed')
    a=ap.parse_args();root=Path(a.source).resolve();folder=Path(a.data).resolve();folder.mkdir(parents=True,exist_ok=True);file=folder/'workspace.json'
    if file.exists(): native=json.loads(file.read_text(encoding='utf-8'))
    elif a.seed: native=json.loads(Path(a.seed).read_text(encoding='utf-8-sig'))
    else: native={'format':'silver-room-workspace','version':1,'state':{'version':1,'orders':[],'drafts':{},'history':[],'undo':[],'redo':[],'view':{'selected':None,'query':'','filter':'進行中'}},'files':[]}
    document={'revision':1,'native':native};revisionfile=folder/'revision.json'
    if revisionfile.exists(): document['revision']=json.loads(revisionfile.read_text(encoding='utf-8'))['revision']
    lock=threading.RLock()
    def save():
        tmp=file.with_suffix('.pending');tmp.write_text(json.dumps(document['native'],ensure_ascii=False),encoding='utf-8');os.replace(tmp,file)
        revisionfile.write_text(json.dumps({'revision':document['revision']}),encoding='utf-8')
    save()
    def snapshot():
        n=document['native']
        return {'revision':document['revision'],'state':copy.deepcopy(n['state']),'files':[{k:v for k,v in f.items() if k!='data'} for f in n['files']]}
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
        def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
        def respond(self,status,data):
            raw=json.dumps(data,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
        def do_GET(self):
            u=urlparse(self.path)
            if u.path=='/api/workspace':
                with lock:
                    since=parse_qs(u.query).get('since',[''])[0]
                    self.respond(200,{'revision':document['revision'],'unchanged':True} if since==str(document['revision']) else snapshot())
                return
            if u.path.startswith('/api/file/'):
                fid=unquote(u.path[len('/api/file/'):])
                with lock:f=next((f for f in document['native']['files'] if f['id']==fid),None)
                if not f:self.respond(404,{'error':'Original file is unavailable'});return
                raw=base64.b64decode(f['data'].split(',',1)[1]);self.send_response(200);self.send_header('Content-Type',f['type']);self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw);return
            super().do_GET()
        def do_POST(self):
            if self.path!='/api/workspace':self.respond(404,{'error':'Unknown operation'});return
            try:
                incoming=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                with lock:
                    current={k:document['native']['state'].get(k,[]) for k in ['orders','history','undo','redo']}
                    conflicts=[];merged=merge(incoming['base'],current,incoming['next'],conflicts=conflicts)
                    if conflicts:self.respond(409,{**snapshot(),'conflicts':conflicts});return
                    document['native']['state'].update(merged)
                    existing={f['id']:f for f in document['native']['files']}
                    for f in incoming.get('files',[]):existing[f['id']]=f
                    document['native']['files']=list(existing.values());document['revision']+=1;save();self.respond(200,snapshot())
            except Exception as e:self.respond(400,{'error':str(e)})
        def log_message(self,fmt,*args):print(fmt%args,flush=True)
    print(json.dumps({'port':a.port,'source':str(root),'data':str(folder),'pid':os.getpid()}),flush=True)
    server=ThreadingHTTPServer((a.bind,a.port),Handler)
    def stop(signum,frame): threading.Thread(target=server.shutdown,daemon=True).start()
    signal.signal(signal.SIGTERM,stop);signal.signal(signal.SIGINT,stop)
    try: server.serve_forever()
    finally: server.server_close()
if __name__=='__main__':main()
