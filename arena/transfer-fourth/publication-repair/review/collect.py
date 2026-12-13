from pathlib import Path
import json,urllib.request as request,concurrent.futures as cf,datetime,sys
target=Path("observed")
target.mkdir(exist_ok=True)
base='https://susuky.github.io/productive-ui/arena/'
raw='https://raw.githubusercontent.com/susuky/productive-ui/main/'
github='https://github.com/susuky/productive-ui/blob/main/'
prefix='arena/transfer-fourth/'
pages=json.loads(Path('first-study-nav.json').read_text())
todo={}
for title,href,_ in pages:
 if title.startswith('Trial '):
  rid=href.split('=')[-1]
  todo['runs/'+rid+'.json']=base+'runs/'+rid+'.json'
  todo['entry/'+rid+'.html']=base+'candidates/'+rid+'/index.html'
  todo['firsts/'+rid[-3:]+'/delivery.json']=raw+prefix+'firsts/'+rid[-3:]+'/delivery.json'
 elif title.startswith('Group '):
  folder=href.split(prefix)[1].rsplit('/',1)[0]+'/'
  for filename in ['first-judgments.json','functions.json','review.md']+(['replay.cjs','assess.py'] if folder=='reviews/checkin-desk/group-2/' else ['replay.sh']):
   todo[folder+filename]=raw+prefix+folder+filename
for rel in ['README.md','identity-reveal.json','preview-sources.json','results.json','prepare-replay.py','follow-up/r12/README.md','follow-up/r12-correction/README.md','inputs/checkin-desk/samples/evening.json','inputs/map-rounds/DATA.md','inputs/checkin-desk/DATA.md']:
 todo[rel]=raw+prefix+rel
todo['build-pages.py']=raw+'scripts/build-pages.py'
todo['entry/transfer4-r12-corrected.html']=base+'candidates/transfer4-r12-corrected/index.html'
for name in ['follow-up/r12/README.md','follow-up/r12-correction/README.md','preview-sources.json']:
 todo['rendered/'+name+'.html']=github+prefix+name
targets=list(todo.items())
if len(sys.argv)>1:
 targets=[(k,v) for k,v in targets if not (target/k).exists()]
def load(t):
 path,url=t
 result=dict(path=path,url=url,at=datetime.datetime.now(datetime.timezone.utc).isoformat())
 try:
  with request.urlopen(url,timeout=30) as r:
   contents=r.read()
   result.update(status=r.status,size=len(contents),contentType=r.headers.get_content_type())
   dest=target/path
   dest.parent.mkdir(parents=True,exist_ok=True)
   dest.write_bytes(contents)
 except Exception as e:
  result.update(error=str(e))
  print(result,flush=True)
 return result
name='http'+('-'+sys.argv[1] if len(sys.argv)>1 else '')+'.json'
with cf.ThreadPoolExecutor(6) as ex:
 records=[]
 for row in ex.map(load,targets):
  records.append(row)
  if len(records)%30==0:print(len(records),'/',len(targets),flush=True)
Path(name).write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
print('retrieved',sum(r.get('status')==200 for r in records),'of',len(records))

