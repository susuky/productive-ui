from pathlib import Path
from html.parser import HTMLParser
import json,sys
out=Path(__file__).resolve().parent
base=out.parents[1]
def read(p):return Path(p).read_bytes().decode('utf-8')
def load(p):return json.loads(read(p))
def write(n,obj):(out/n).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
data=load(base/'review-data.json')
fixture=load(base/'review-fixture.json')
sizes=['%dx%d'%tuple(s) for s in load(base/'review.json')['viewports']]
aliases=['X06','X11','X08','X03']
class Html(HTMLParser):
 def __init__(self):super().__init__();self.tags=[];self.text=[]
 def handle_starttag(self,t,a):self.tags.append(t)
 def handle_data(self,x):
  if x.strip():self.text.append(x.strip())
def loc(d,s):return next((d/'downloads'/s).glob('*'))
def check(prefix,a,i):
 d=out/prefix/a/sizes[i]
 r=out/(prefix+'-return-'+str(i))/a/sizes[0]
 x=loc(d,'return');back=loc(r,'regenerated')
 doc=load(x);vs=doc['versions'];ret=load(back)
 want=data['draft']+data['phoneAppend']
 c=load(d/'events.json')
 screens={Path(e['f']).stem:e for e in c if e['action']=='screen'}
 result={'firstEditor':next(e['actualBody'] for e in c if e['action']=='first editor input'),'firstName':next(e['actual'] for e in c if e['action']=='first version name input'),'firstTitle':screens['received-first']['title'],'restoredTitle':screens['restore-A-first']['title'],'undoTitle':screens['undo-A']['title'],'data':str(x.relative_to(out)),'regenerated':str(back.relative_to(out))}
 tests={'firstInput':'手機確認' in result['firstEditor'] and result['firstName']==data['phoneName'],'draft':doc['draft']==want,'two':vs[:2]==fixture['versions'],'third':len(vs)==3 and vs[2]['name']==data['phoneName'] and vs[2]['text']==want and isinstance(vs[2]['id'],str) and vs[2]['id'].strip()!='' and vs[2]['id'] not in [v['id'] for v in vs[:2]],'back':ret==doc,'reload':'手機確認' in screens['reload']['aria'],'titles':[result[k] for k in ['firstTitle','restoredTitle','undoTitle']]==['Boardwalk 週報','Harbor 港口','Boardwalk 週報']}
 if prefix=='workflow':
  md=loc(d,'post-save-md');html=loc(d,'post-save-html')
  h=Html();h.feed(read(html))
  result.update(md=str(md.relative_to(out)),html=str(html.relative_to(out)),htmlText=h.text,htmlTags=h.tags)
  tests.update(markdown=read(md)==want,html=h.text==['Boardwalk 週報','進度更新','Tide','Light','Buoy','Tide','給船長','17:45 🚢','手機確認：19:15，請帶「新版」 🌿'] and 'strong' in h.tags and 'br' in h.tags and h.tags.count('li')==4)
 result.update(tests=tests,passed=all(tests.values()))
 return result
if __name__=='__main__':
 prefix=sys.argv[1];index=[4,0] if prefix=='first-ops' else list(range(5))
 records={a:{sizes[i]:check(prefix,a,i) for i in index} for a in aliases}
 write(prefix+'-data.json',records)
 for a in records:
  for s,r in records[a].items():print(a,s,r['passed'],[k for k,v in r['tests'].items() if not v])
