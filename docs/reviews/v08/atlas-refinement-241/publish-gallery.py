"""Publish the delivered Atlas241 native views and keep all older view objects."""
from pathlib import Path
import json,os,shutil,struct
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/atlas-refinement-241'
EV=ROOT/'evidence/v08/atlas-refinement-241'
path=ROOT/'docs/cases/product-data.js'
before=path.read_text()
original=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
atlas=next(item for item in original if item['id']=='atlas')
receipt=json.loads((EV/'atlas-deployment/deployment.json').read_text())
assert receipt['complete']
target=ROOT/'docs/cases/products/training-atlas/v08/iteration-241'
target.mkdir(exist_ok=False)
old_entry=receipt['oldEntries'][0].rsplit('/',1)[-1]
new_entry=receipt['newEntries'][0].rsplit('/',1)[-1]
views=[]
for suffix,label,width,height,filename in [
 ('desktop','Workout · desktop',1440,900,'editor-desktop.png'),
 ('phone','Workout · phone',390,800,'editor-390.png'),
 ('narrow','Workout · narrow phone',320,800,'editor-320.png'),
 ('today-desktop','Today · desktop',1440,900,'today-desktop.png'),
 ('today-phone','Today · phone',390,800,'today-phone.png'),
]:
 item={'id':'atlas-refinement241-'+suffix,'label':label+' · 241','width':width,'height':height,
  'viewport':{'width':width,'height':height},
  'description':'The same complete 91-record workspace, three original images, theme and viewport.',
  'note':'Full-page native captures at the same '+str(width)+' × '+str(height)+' viewport. Each image keeps its own full rendered height.',
  'beforeRevision':'Deployed 239 · '+old_entry,'afterRevision':'Deployed 241 · '+new_entry}
 for side,run in [('before','before-baseline-1'),('after','candidate-publication-2')]:
  src=EV/run/'screens'/filename
  destination=target/(side+'-'+suffix+'.png')
  shutil.copy2(src,destination)
  dimensions=struct.unpack('>II',src.read_bytes()[16:24])
  assert dimensions[0]==width
  item[side+'Dimensions']={'width':dimensions[0],'height':dimensions[1]}
  item[side]=destination.relative_to(ROOT/'docs/cases').as_posix()
  item['original'+side.title()]=src.relative_to(ROOT).as_posix()
 views.append(item)
def link(label,relative):
 return {'label':label,'href':'https://github.com/susuky/productive-ui/blob/main/'+relative}
publication={
 'release':'atlas-refinement-241',
 'report':(target/'README.md').relative_to(ROOT/'docs/cases').as_posix(),
 'beforeCommit':'Deployed 239 · '+old_entry,
 'afterCommit':'Deployed 241 · '+new_entry+' · '+receipt['at'],
 'viewIds':[item['id'] for item in views],
 'defaultViews':{'desktop':views[0]['id'],'phone':views[1]['id']},
 'task':'Continue a workout, log a set and read the planned prescription.',
 'capture':'Same 91-record native workspace and three original images. Desktop viewport: 1440 × 900. Phone viewports: 390 × 800 and 320 × 800. Full-page heights remain visible in each image label.',
 'changes':['Align Today and the workout editor on one wider work surface.','Label recorded sets separately from the complete linked plan.','Show Log on the current set, Saved or Save changes for the session, and Finish workout for ending it.'],
 'checks':['The desktop editor grows from 768 px to 1101 px; the same content is 66.98 px shorter.','All original 91 records and three originals survive native import/export. Two newly logged sets produce 93 records.','A fresh native restore retains all 93 records and originals; the next edit changes only the selected set.','390/320 px and both forms of 200% text are recorded with the original measurements and responsive-chart qualification.','The tested frontend is served by the existing actual application process.'],
 'kept':'Complete native records, planned values, draft plans, original media and every existing data-saving operation.',
 'iteration':'A wider daily workout surface with distinct recorded, planned and saved states.',
 'method':'Normal UI import, real set entry, Save/reload, original-file download, complete native export and fresh restore. Before and after use the same source fixture and viewports.',
 'review':'Independent scores remain attached to their exact operated versions; this release includes its own native results and delivery receipt.',
 'evidence':[
  link('241 implementation and complete native results','docs/reviews/v08/atlas-refinement-241/RESULTS.md'),
  link('Exact delivered frontend source change','docs/reviews/v08/atlas-refinement-241/atlas-actual-source.patch'),
  link('Actual frontend delivery receipt','evidence/v08/atlas-refinement-241/atlas-deployment/deployment.json'),
  link('Original and final native observations','evidence/v08/atlas-refinement-241/RESULTS.json'),
 ]}
decoder=json.JSONDecoder()
start=before.index('"id": "atlas"')
position=before.index('"currentPublication":',start)+len('"currentPublication":')
while before[position].isspace():position+=1
value,end=decoder.raw_decode(before,position)
assert value==atlas['currentPublication']
current=before[:position]+json.dumps(publication,ensure_ascii=False,indent=2).replace('\n','\n    ')+before[end:]
start=current.index('"id": "atlas"')
position=current.index('"views":',start)+len('"views":')
while current[position].isspace():position+=1
assert current[position]=='['
chunk=json.dumps(views,ensure_ascii=False,indent=2)[1:-1].replace('\n','\n    ').rstrip()
current=current[:position+1]+chunk+','+current[position+1:]
updated=json.loads(current.split('=',1)[1].strip().removesuffix(';'))
for old,new in zip(original,updated):
 if old['id']=='atlas':
  assert new['views'][5:]==old['views']
  assert {k:v for k,v in new.items() if k not in ['views','currentPublication']}=={k:v for k,v in old.items() if k not in ['views','currentPublication']}
 else:assert new==old
assert path.read_text()==before
path.write_text(current)
report=os.path.relpath(DOC/'RESULTS.md',target)
(target/'README.md').write_text('# Training Atlas — delivered 241\n\n'+publication['task']+'\n\n'+publication['capture']+'\n\n'+'\n'.join('- '+item for item in publication['changes'])+'\n\n## Observed results\n\n'+'\n'.join('- '+item for item in publication['checks'])+'\n\n[Complete implementation and evidence]('+report+').\n')
work=ROOT/'docs/work/index.html'
old=work.read_text()
old_url='products/training-atlas/v08/iteration-239/after-today-desktop.png'
assert old.count(old_url)==1
work.write_text(old.replace(old_url,'products/training-atlas/v08/iteration-241/after-today-desktop.png').replace('iteration-241/after-today-desktop.png" width="1440" height="909"','iteration-241/after-today-desktop.png" width="1440" height="917"'))
(EV/'gallery-publication.json').write_text(json.dumps({'previousCurrentPublication':atlas['currentPublication'],'published':views,'publication':publication,'casePairs':sum(len(item['views']) for item in updated),'originalImageBytesUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'pairedViews':5,'casePairs':sum(len(item['views']) for item in updated),'allPreviousViewsRetained':True}))
