"""Publish the observed 239 views while retaining every previous view object."""
from pathlib import Path
import json,os,shutil,struct
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/actual-refinement-239'
DOC=ROOT/'docs/reviews/v08/actual-refinement-239'
path=ROOT/'docs/cases/product-data.js'
before=path.read_text()
original=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
decoder=json.JSONDecoder()
current=before
def value_start(text,case_id,key):
 start=text.index('"id": '+json.dumps(case_id))
 location=text.index(json.dumps(key)+':',start)+len(json.dumps(key))+1
 while text[location].isspace():location+=1
 return location
def replace_property(case_id,key,value):
 global current
 start=value_start(current,case_id,key)
 old,end=decoder.raw_decode(current,start)
 assert old==next(x for x in original if x['id']==case_id)[key]
 replacement=json.dumps(value,ensure_ascii=False,indent=2).replace('\n','\n    ')
 current=current[:start]+replacement+current[end:]
def prepend_views(case_id,views):
 global current
 start=value_start(current,case_id,'views')
 assert current[start]=='['
 chunk=json.dumps(views,ensure_ascii=False,indent=2)[1:-1].replace('\n','\n    ').rstrip()
 current=current[:start+1]+chunk+','+current[start+1:]
def link(label,relative):
 return {'label':label,'href':'https://github.com/susuky/productive-ui/blob/main/'+relative}
previous={}
published=[]
configs=[
 ('atlas','training-atlas','atlas-gallery','before-publication-1','candidate-publication-1',[
  ('desktop','Recorded sets · desktop',1440,1000,'screens/desktop-1440.png'),
  ('phone','Recorded sets · phone',390,800,'screens/editor-390.png'),
  ('today-desktop','Today · desktop',1440,900,'screens/today-desktop.png'),
  ('today-phone','Today · phone',390,844,'screens/today-phone.png'),
 ]),
 ('kanso','kanso','kanso-navigation','before-2','candidate-2',[
  ('desktop','Notes · desktop',1440,1000,'desktop-1440.png'),
  ('phone','Editor · phone',390,800,'editor-390.png'),
  ('narrow','Editor · narrow phone',320,800,'editor-320.png'),
  ('keyboard','Search destination · keyboard',1440,1000,'keyboard-destination.png'),
 ])
]
for case_id,folder,source,before_run,after_run,specs in configs:
 case=next(x for x in original if x['id']==case_id)
 previous[case_id]=case['currentPublication']
 receipt=json.loads((EV/(case_id.replace('atlas','atlas')+'-deployment')/'deployment.json').read_text())
 target=ROOT/'docs/cases/products'/folder/'v08/iteration-239'
 target.mkdir(exist_ok=False)
 old_entry=receipt['oldEntries'][0]
 new_entry=receipt['newEntries'][0]
 before_revision='Deployed 231 · '+old_entry.rsplit('/',1)[-1]
 after_revision='Deployed 239 · '+new_entry.rsplit('/',1)[-1]
 views=[]
 for suffix,label,width,height,filename in specs:
  item={'id':case_id+'-refinement239-'+suffix,'label':label+' · 239','width':width,'height':height,
   'description':('The same complete 91-record workspace and recorded set.' if case_id=='atlas' else 'The same complete 12-note workspace and note.'),
   'beforeRevision':before_revision,'afterRevision':after_revision}
  for side,run in [('before',before_run),('after',after_run)]:
   src=EV/source/run/filename
   destination=target/(side+'-'+suffix+'.png')
   shutil.copy2(src,destination)
   dimensions=struct.unpack('>II',src.read_bytes()[16:24])
   item['viewport']={'width':width,'height':height}
   if side=='before':item['width'],item['height']=dimensions
   else:assert dimensions==(item['width'],item['height'])
   item[side]=destination.relative_to(ROOT/'docs/cases').as_posix()
   item['original'+side.title()]=src.relative_to(ROOT).as_posix()
  views.append(item)
 common={'release':'actual-refinement-239','report':(target/'README.md').relative_to(ROOT/'docs/cases').as_posix(),
  'beforeCommit':before_revision,'afterCommit':after_revision+' · '+receipt['at'],
  'viewIds':[x['id'] for x in views],
  'defaultViews':{'desktop':views[0]['id'],'phone':views[1]['id']},
  'evidence':[
   link('239 implementation, matched results and actual delivery','docs/reviews/v08/actual-refinement-239/RESULTS.md'),
   link('Exact actual frontend source change','docs/reviews/v08/actual-refinement-239/'+case_id+'-actual-source.patch'),
   link('Actual service delivery receipt','evidence/v08/actual-refinement-239/'+case_id+'-deployment/deployment.json'),
  ]}
 if case_id=='atlas':
  publication={
   'task':'Resume a workout and read recorded sets beside the complete plan.',
   'capture':'The same complete 91-record native workspace and three originals. Recorded-set views use 1440 × 1000 and 390 × 800; Today views use 1440 × 900 and 390 × 844.',
   'changes':['Show the recorded rows as a plain count beside the complete planned prescription.','Use the same recorded-set meaning in the existing accessible disclosure name.'],
   'checks':['Recorded-set and native-data checks: 11/12 before, 12/12 after; the only baseline failure is the displayed denominator.','Collapse, expand and 390/320 px observations preserve every native field and all three complete original image files.','The tested current frontend is served by the existing actual application process.'],
   'kept':'All 91 native records, complete planned values, original media, preferences and the current Today workspace.',
   'iteration':'A clear recorded-set count within the existing daily workout experience.',
   'method':'Native import, ordinary disclosure operations, complete native re-export and direct original-byte comparison. Both sides use the same file, viewport and theme. Today is retained in this change.',
   'review':'239 has matched operated evidence. The separately sealed 236 review evaluates the frozen 231 version.',
   **common}
  publication['evidence'].append(link('Complete current native comparison','evidence/v08/actual-refinement-239/atlas-count/candidate-native-2/report.json'))
 else:
  publication={
   'task':'Find the next note and continue editing directly from search.',
   'capture':'The same complete 12-note native workspace at 1440 × 1000, with paired editor views at 390 × 800 and 320 × 800.',
   'changes':['Restore two-line note titles and compact notebook metadata in the existing virtualized list.','Focus the opened note title after a command-palette selection; block jumps retain their own destination.'],
   'checks':['Complete desktop rows increase from 5 to 9; the measured row height changes from 150 px to 87 px.','The matched ordinary flow passes 7/7 checks, including search destination, edit, Save/reload, 390/320 px and rendered 200% text.','The current tested frontend is served by the existing actual application process.'],
   'kept':'Complete note titles and bodies, notebooks, original media, versions and the original native workspace.',
   'iteration':'More recognizable notes in the first view and direct keyboard entry into the chosen note.',
   'method':'The complete native fixture is imported on both builds. Both open the same result, append the same ordinary Chinese sentence, save and reload. Before and after source and first attempts remain available.',
   'review':'239 has matched operated evidence. The separately sealed 236 review evaluates the frozen 231 version.',
   **common}
  publication['evidence'].append(link('Complete current operated comparison','evidence/v08/actual-refinement-239/kanso-navigation/candidate-2/result.json'))
 replace_property(case_id,'currentPublication',publication)
 prepend_views(case_id,views)
 report_relative=os.path.relpath(DOC/'RESULTS.md',target)
 (target/'README.md').write_text('# '+case['title']+' — delivered 239\n\n'+publication['task']+'\n\n'+publication['capture']+'\n\n'+
  '\n'.join('- '+x for x in publication['changes'])+'\n\n## Observed results\n\n'+
  '\n'.join('- '+x for x in publication['checks'])+'\n\n'+publication['method']+'\n\n'+
  '[Complete implementation, source and delivery evidence]('+report_relative+').\n\n'+publication['review']+'\n')
 published.append({'case':case_id,'views':views,'publication':publication})
updated=json.loads(current.split('=',1)[1].strip().removesuffix(';'))
for old,new in zip(original,updated):
 if old['id'] in ['atlas','kanso']:
  assert new['views'][4:]==old['views']
  assert {k:v for k,v in new.items() if k not in ['views','currentPublication']}=={k:v for k,v in old.items() if k not in ['views','currentPublication']}
 else:assert new==old
assert path.read_text()==before
path.write_text(current)
(EV/'gallery-publication.json').write_text(json.dumps({'previousCurrentPublications':previous,'published':published},ensure_ascii=False,indent=2)+'\n')
work=ROOT/'docs/work/index.html'
old_work=work.read_text()
new_work=old_work.replace('products/training-atlas/v08/iteration-213/after-desktop.png','products/training-atlas/v08/iteration-239/after-today-desktop.png').replace('products/kanso/v08/iteration-222/after-desktop.png','products/kanso/v08/iteration-239/after-desktop.png')
new_work=new_work.replace('iteration-239/after-today-desktop.png\" width=\"1440\" height=\"900\"','iteration-239/after-today-desktop.png\" width=\"1440\" height=\"909\"')
assert new_work!=old_work
work.write_text(new_work)
print(json.dumps({'complete':True,'cases':2,'pairedViews':8,'previousViewsRetained':True,'workPostersUpdated':2}))
