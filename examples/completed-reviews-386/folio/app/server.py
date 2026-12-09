import json, os, pathlib, threading, argparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse
from copy import deepcopy
p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=27023);p.add_argument('--state',required=True);p.add_argument('--empty',action='store_true');a=p.parse_args()
ROOT=pathlib.Path(__file__).parent;STATE=pathlib.Path(a.state);LOCK=threading.RLock()
if STATE.exists(): state=json.loads(STATE.read_text())
else:
 day=None if a.empty else json.loads((ROOT.parent/'original-full-day-with-pending.json').read_text())
 state={'day':day,'copies':{},'actions':{}}
 STATE.parent.mkdir(parents=True,exist_ok=True);STATE.write_text(json.dumps(state,ensure_ascii=False,indent=2))
def persist(next_state):
 temporary=STATE.with_suffix('.tmp');temporary.write_text(json.dumps(next_state,ensure_ascii=False,indent=2));os.replace(temporary,STATE)
def bundle():
 if state['day'] is None:return None
 result=deepcopy(state['day']);result['workingCopies']=deepcopy(state['copies']);result['actionHistory']=deepcopy(state['actions']);return result
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(ROOT),**kw)
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
 def answer(self,obj,status=200):
  data=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if urlparse(self.path).path=='/api/day':
   with LOCK:self.answer({'day':bundle()})
  else:
   if urlparse(self.path).path=='/':self.path='/index.html'
   super().do_GET()
 def do_POST(self):
  global state
  try:
   body=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
   with LOCK:
    next_state=deepcopy(state);route=urlparse(self.path).path
    if route=='/api/import':
     data=body['day']
     if not isinstance(data.get('records'),list) or not all(isinstance(r.get('id'),str) and isinstance(r.get('note'),str) for r in data['records']):return self.answer({'error':'Choose a complete Soundings day file.'},400)
     next_state={'day':{k:v for k,v in data.items() if k not in ('workingCopies','actionHistory')},'copies':data.get('workingCopies',{}),'actions':data.get('actionHistory',{})}
    else:
     ident=body['id'];client=body['client'];record=next((r for r in next_state['day']['records'] if r['id']==ident),None)
     if record is None:return self.answer({'error':'This observation is no longer in this day.'},404)
     if route=='/api/save' and body['text']==record['note'] and ident not in next_state['copies'].get(client,{}):return self.answer({'day':bundle()})
     copies=next_state['copies'].setdefault(client,{})
     actions=next_state['actions'].setdefault(ident,{'undo':[],'redo':[]})
     if route=='/api/draft':
      prior=copies.get(ident)
      if prior and prior.get('completed') and prior['text']==body['text'] and prior['baseline']==body['baseline']:pass
      elif body['text']==record['note'] or body['text']==next_state['day'].get('drafts',{}).get(ident):copies.pop(ident,None)
      else:
       copies[ident]={'text':body['text'],'baseline':body['baseline']}
       if body.get('origin'):copies[ident]['origin']=body['origin']
     elif route=='/api/save':
      if body['baseline']!=record['note']:return self.answer({'error':'This note changed in another window. Your correction is still here.','current':record['note']},409)
      text=body['text']
      if text!=record['note']:
       history=next_state['day'].setdefault('history',{}).setdefault(ident,[])
       before={'note':record['note'],'history':deepcopy(history)}
       history.append(record['note']);record['note']=text
       after={'note':text,'history':deepcopy(history)}
       actions['undo'].append({'before':before,'after':after});actions['redo']=[]
       if ident in next_state['day'].get('drafts',{}):
        old=next_state['day']['drafts'].pop(ident)
        next_state['day'].setdefault('draftHistory',{}).setdefault(ident,[]).append(old)
      copies.pop(ident,None)
      origin=body.get('origin')
      if origin:
       prior=next_state['copies'].get(origin['owner'],{}).get(ident)
       if prior and prior['text']==origin['text'] and prior['baseline']==origin['baseline']:prior['completed']=True
     elif route in ('/api/undo','/api/redo'):
      source='undo' if route.endswith('undo') else 'redo';target='redo' if source=='undo' else 'undo'
      if actions[source]:
       op=actions[source].pop();chosen=op['before' if source=='undo' else 'after'];record['note']=chosen['note'];next_state['day'].setdefault('history',{})[ident]=chosen['history'];actions[target].append(op)
     else:return self.answer({'error':'Unknown action.'},404)
    next_state['copies']={k:v for k,v in next_state['copies'].items() if v}
    next_state['actions']={k:v for k,v in next_state['actions'].items() if v.get('undo') or v.get('redo')}
    persist(next_state);state=next_state;self.answer({'day':bundle()})
  except (ValueError,KeyError,TypeError):self.answer({'error':'Choose a complete Soundings day file.'},400)
  except OSError:self.answer({'error':'The day could not be saved. Your correction is still in this window; try again.'},503)
print(json.dumps({'port':a.port,'pid':os.getpid(),'state':str(STATE)}),flush=True)
ThreadingHTTPServer(('127.0.0.1',a.port),Handler).serve_forever()
