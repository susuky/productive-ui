from pathlib import Path
from html.parser import HTMLParser
import json
base=Path('../..')
P=['X07','X09','X05','X02']
def read(p):return Path(p).read_bytes().decode('utf-8-sig')
def load(p):return json.loads(read(p))
def raw(folder,s,ext='json'):return read(next((folder/'downloads'/s).glob('*.'+ext)))
def data(folder,s):return json.loads(raw(folder,s))
def put(f,o):Path(f).write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
class Body(HTMLParser):
 def __init__(self,raw):
  super().__init__();self.parts=[];self.tags=[];self.feed(raw)
 def handle_starttag(self,tag,attrs):self.tags.append(tag)
 def handle_data(self,txt):
  if txt.strip():self.parts.append(txt.strip())
d=load(base/'review-data.json');fixture=load(base/'review-fixture.json')
source=read(base/'original/announcement.md')
sentinel={'draft':d['sentinelDraft'],'versions':[d['sentinelVersion']]}
sizes=['x'.join(map(str,s)) for s in load(base/'review.json')['viewports']]
expectedHTML=['Boardwalk 週報','進度更新','Tide','Light','Buoy','Tide','給船長','17:45 🚢',d['phoneAppend'].strip()]
reference=Path('upstream/original/app/1440x900')
def verify(name):
 v={}
 u=Path('upstream',name,sizes[0]);f=Path('desktop2',name);peer=f/('peer2' if name in ['X07','X02'] else 'peer')
 file=data(f,'final');va,vb=file['versions']
 ids=[e['id'] for e in file['versions']]
 print(name,ids)
 v['upstream']={'md':raw(u,'original','md')==source,'html':raw(u,'original','html')==raw(reference,'','html'),'share':raw(u/'from-share','opened','md')==source,'url':load(u/'share-url.json')['link']==load(reference/'share-url.json')['link'],'title':load(u/'open.json')['title']=='North Quay release'}
 v['names']={'orderedDifferentIDs':len(set(ids))==2 and all(isinstance(i,str) and i.strip() for i in ids),'A':va=={'name':d['sameName'],'id':ids[0],'text':d['versionA']},'B':vb=={'name':d['sameName'],'id':ids[1],'text':d['versionB']},'D':file['draft']==d['draft']}
 for s,t,count in [('A-new','versionA',1),('B-before-save','versionB',1),('B-new','equalDraft',2),('draft-before','draft',2),('draft-after','draft',2),('reload','baseline',2)]:
  v['names'][s]=data(f,s)=={'draft':d[t],'versions':file['versions'][:count]}
 v['names']['matching']=any(k in load(f/'equal-comparison.json')['body'].lower() for k in ['matches','no changes'])
 v['undo']={}
 for s,t in [('A-restored','versionA'),('A-undo','draft'),('B-restored','versionB'),('B-undo','draft'),('after-comparisons','draft')]:
  a=load(f/(s+'.json'));title=d[t].splitlines()[0][2:]
  if s!='after-comparisons':v['undo'][s+'MD']=raw(f,s,'md')==d[t]
  v['undo'][s+'Title']=a['title']==title
  v['undo'][s+'Preview']=('heading "'+title+'" [level=1]' in a['aria'] and ('listitem: Rope' if t=='versionA' else 'listitem: Light') in a['aria'] and a['aria'].count('listitem: Tide')==2 and ('17:00' if t=='versionA' else '17:45') in a['aria'] and ('進度更新' in a['aria'])==(t=='draft'))
 v['transfer']={k:data(peer,k)==sentinel for k in ['sentinel','cancel','invalid']}
 for folder,sourcefile in [(peer,file),(f/'fixture',fixture)]:
  v['transfer'][folder.name+'-replace']=data(folder,'replaced')==sourcefile
  v['transfer'][folder.name+'-reload']=data(folder,'reload')=={'draft':d['baseline'],'versions':sourcefile['versions']}
  v['transfer'][folder.name+'-visible']='進度更新' in load(folder/'replace-received-first.json')['body']
 v['five']={}
 for size in sizes:
  g=Path('flow',name,size);ex=data(g,'phone');actual=ex['versions'][-1]
  copy=d['draft']+d['phoneAppend']
  expected={'draft':copy,'versions':fixture['versions']+[dict(name=d['phoneName'],id=actual['id'],text=copy)]}
  md=raw(g,'phone','md');page=Body(raw(g,'phone','html'))
  a={'md':md==copy,'html':page.parts==expectedHTML and page.tags==['h1','p','ul','li','li','li','li','p','strong','br','p'],'phone':ex==expected and len({i['id'] for i in ex['versions']})==3 and bool(actual['id'].strip()),'roundtrip':data(g/'return','returned')==ex,'undo':raw(g,'undo-verify','md')==d['draft'],'name':d['phoneName'] in load(g/'phone-name.json')['aria'],'firstEdit':d['phoneAppend'].strip() in load(g/'phone-first-input.json')['body'],'restoreVisible':'Harbor 港口' in load(g/'A-restored.json')['body'],'scrolled':(g/'A-scrolled.png').exists()}
  if size!=sizes[0]:
   b=Path('touch',name,size);a['Btouch']=data(b,'from-touch')==file
   a['undoRoute']=next((row['action'] for row in load(b/'session.json')['log'] if 'Undo' in row['action'] or 'Keyboard' in row['action']),None)
   a['readReturn']=(b/'read-return.json').exists()
  v['five'][size]=a
 print('failures:',[(k,o) for k,x in v.items() for o,b in x.items() if b is False],[(s,k) for s,a in v['five'].items() for k,b in a.items() if k!='scrolled' and b is False])
 v['ids']=ids
 return v
if __name__=='__main__':
 result={n:verify(n) for n in P}
 put('observations.json',result)

