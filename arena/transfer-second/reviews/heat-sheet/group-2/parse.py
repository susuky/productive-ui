from pathlib import Path
import csv, json, re, os
from copy import deepcopy
os.chdir(Path(__file__).parent)
base=Path('../..').resolve()
os.chdir(os.environ.get('REVIEW_OUT','.'))
read=lambda f:json.loads(Path(f).read_text())
write=lambda f,x:Path(f).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
rows=lambda f:list(csv.DictReader(Path(f).open(encoding='utf-8-sig',newline='')))
original=rows(base/'original/entries.csv')
meet=read(base/'original/meet.json')
idx=lambda a:{r['entry_id']:r for r in a}
oid=idx(original)
qs=['Q18','Q35','Q09','Q14']
def expected(phase):
 data=deepcopy(oid)
 def seed(e):
  pool=[r for r in data.values() if r['event_id']==e and r['status']=='entered']
  pool.sort(key=lambda r:(r['seed_time'] or 'NT',r['entry_id']))
  for i,r in enumerate(pool): r.update(heat=(len(pool)+5)//6-i//6,lane=[3,4,2,5,1,6][i%6])
 seed('E50');seed('E100')
 if phase in ['original','after','restored']: return data
 data['E50-S001']['seed_time']='00:31.95'
 if phase in ['time','undo-scratch']:return data
 data['E50-S006']['status']='scratched'
 if phase in ['scratch','undo-swap']:return data
 for k in ['heat','lane']:
  a,b=data['E50-S001'],data['E50-S003'];a[k],b[k]=b[k],a[k]
 if phase=='reseed':seed('E50')
 if phase=='continued':data['E100-S001']['seed_time']='01:11.72'
 return data
def compare(phase,rs):
 e=expected(phase);d=idx(rs);errors=[]
 if len(rs)!=20 or d.keys()!=e.keys():errors.append(['identities',len(rs),len(d)])
 for id,exp in e.items():
  if id not in d:continue
  r=d[id]
  for k,v in exp.items():
   a=r.get(k)
   if r['status']=='scratched' and k in ('heat','lane'):a=a or r.get('prior_'+k)
   if str(a)!=str(v):errors.append([id,k,v,a])
 return errors
def extract(f,phase):
 data=read(f);rs=data['entries'] if 'entries' in data else sum((e['entries'] for e in data['events'].values()),[])
 org=data.get('original',data.get('originalEntries',[]));errs=compare(phase,rs)
 if len(org)!=20 or idx(org)!=oid:errs.append('original rows')
 if data['meet']!=meet:errs.append('meet')
 return {'errors':errs,'event':data.get('event',data.get('current',data.get('eventId'))),'drafts':data.get('drafts'),'entries':len(rs),'people':len(set(r['swimmer_id'] for r in rs)),'lanes':{r['entry_id']:[r.get('heat'),r.get('lane'),r.get('status')] for r in rs}}
def pdf(q):
 pages=Path('print/'+q+'.txt').read_text().strip().split('\f')
 e=expected('swap');errs=[]
 if len(pages)!=2:errs.append('pages')
 for event,s in zip(['E50','E100'],pages):
  if event[1:]+' m Freestyle' not in s or 'Heat 1' not in s or 'Heat 2' not in s:errs.append(event)
  for id,r in e.items():
   if r['event_id']!=event:continue
   lines=[x for x in s.splitlines() if r['swimmer_id'] in x]
   if len(lines)!=1:errs.append([id,'line count',len(lines)]);continue
   line=lines[0].strip()
   if not (r['name'] in line and r['team'] in line and (r['seed_time'] in line if r['seed_time'] else re.search(r'NT|Unseeded',line))):errs.append([id,'details',line])
   if r['status']=='scratched':
    if 'scratch' not in line.lower() or not re.search('^2 |H1 L2|Heat 1 · Lane 2',line):errs.append([id,'scratch',line])
   else:
    heat=1 if s.index(r['swimmer_id'])<s.index('Heat 2') else 2
    if not line.startswith(str(r['lane'])+' ') or heat!=r['heat']:errs.append([id,'assignment',line])
 return {'pages':len(pages),'errors':errs}
def parse(q):
 root=Path('acceptance')/q
 result={f.stem:extract(f,f.stem.split('-',1)[1]) for f in sorted(root.glob('*-*.json'))}
 result['downloaded']=extract('continue/'+q+'-meet.json','swap')
 c=rows('continue/'+q+'.csv');ce=compare('swap',c)
 if not all(oid[r['entry_id']]['seed_time']==r.get('original_seed_time') for r in c):ce.append('original_seed_time')
 result['csv']={'errors':ce,'rows':len(c),'people':len(set(r['swimmer_id'] for r in c)),'comma':sum(r['team']=='North, Masters' for r in c),'blank':sum(not r['seed_time'] for r in c),'scratch':idx(c)['E50-S006']}
 result['pdf']=pdf(q)
 write(root/'parsed.json',result)
 print(q,'failures',[(k,v['errors'][:4]) for k,v in result.items() if v['errors']],'current',result['draft-draft']['event'],result['draft-draft']['drafts'],'after undo',result['draft-undone']['event'],result['draft-undone']['drafts'])
if __name__=='__main__':
 for q in qs:parse(q)
