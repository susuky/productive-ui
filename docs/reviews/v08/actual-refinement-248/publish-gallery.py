"""Publish the delivered248 native comparisons while retaining every prior view."""
from pathlib import Path
import json,os,re,shutil,struct
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/actual-refinement-248'
E=R/'evidence/v08/actual-refinement-248'
P=R/'docs/cases/product-data.js'
before=P.read_text();original=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
current=before;decoder=json.JSONDecoder();published={}
G='https://github.com/susuky/productive-ui/blob/main/'
configs={
 'atlas':{'folder':'training-atlas','before':'atlas-before-1/screens','after':'atlas-candidate-2/screens','versions':('241','248'),'views':[
 ('desktop','Workout · desktop','editor-1440x960.png',1440,960),
 ('phone','Workout · phone','editor-390x844.png',390,844),
 ('short-phone','Workout · compact phone','editor-390x667.png',390,667),
 ('narrow','Workout · narrow phone','editor-320x568.png',320,568),
 ('analysis-desktop','Analysis · desktop','analysis-initial-desktop.png',1440,960),
 ('analysis-phone','Analysis · phone','analysis-initial-phone.png',390,667)],
 'task':'Continue a workout, log the next sets and read the recorded exercise history.',
 'changes':['Bring Finish into the existing command bar and compact the phone working header.','Use proportional desktop fields with the complete previous-set reference beside them.','Default exercise analysis to recorded dates and identify the existing 1RM calculation bases.'],
 'checks':['The 390 × 667 first weight field moves from y348.77 to y292.95; Finish moves from y795.75 to y60.','Desktop weight/reps fields change from 428.5/428.5 px to 210.77/151.75 px, retaining 44 px height.','All 40 native workflow checks pass, including full browser/server close, offline continuation, original downloads, Finish, restore and the next edit.','The 91 original records, three original images and unfinished plan survive; two entered sets produce 93 records.','The actual frontend delivery preserves concurrent source work and the running backend.'],
 'capture':'Matched native viewports: 1440 × 960, 390 × 844, 390 × 667 and 320 × 568. Both runs import the same complete91-record workspace and three original images and enter the same two sets.'},
 'kanso':{'folder':'kanso','before':'kanso-before-clean','after':'kanso-candidate-clean','versions':('239','248'),'views':[
 ('desktop','Document · desktop','editor-1440x960.png',1440,960),
 ('phone','Document · phone','editor-390x844.png',390,844),
 ('short-phone','Document · compact phone','editor-390x667.png',390,667),
 ('narrow','Document · narrow phone','editor-320x568.png',320,568)],
 'task':'Read a complete note, close the browser, reopen at the same paragraph and continue editing.',
 'changes':['Persist the existing reading anchor while scrolling and when the document becomes hidden.','Compact the phone title and formatting lead-in while retaining 44 px controls.','Keep explicit search and block jumps authoritative over a saved reading position.'],
 'checks':['The exact cold comparison reopens at scrollTop874 and paragraph y523.515625; the prior build reopens at scrollTop0.','The 390 × 667 first paragraph moves from y232.72 to y179.39; phone formatting controls remain44 ×44 px.','All27 full native checks pass, including ordinary note switching, offline cold reopen, next edit with Undo/Redo, native restore and the next restored edit.','All12 notes,10 attachment records and the capture-draft payload retain their original values and bytes through native import.','The actual frontend is delivered with the same running backend and static GET readback.'],
 'capture':'Matched native viewports:1440 ×960,390 ×844,390 ×667 and320 ×568. Both runs use the same complete12-note native archive and original attachments, including its unfinished capture.'}
}
for product,config in configs.items():
 old=next(item for item in original if item['id']==product)
 receipt=json.loads((E/(product+'-deployment/deployment.json')).read_text());assert receipt['complete']
 target=R/'docs/cases/products'/config['folder']/'v08/iteration-248';target.mkdir(exist_ok=False)
 views=[];old_entry=receipt['oldEntries'][0].rsplit('/',1)[-1];new_entry=receipt['newEntries'][0].rsplit('/',1)[-1]
 items=list(config['views'])
 if product=='kanso':items.append(('cold','Reading after full restart','after-browser-close.png',1440,960))
 for suffix,label,filename,width,height in items:
  item={'id':product+'-refinement248-'+suffix,'label':label+' · 248','width':width,'height':height,'viewport':{'width':width,'height':height},
   'description':'Same complete native input, target content and viewport.',
   'note':'Original native screenshots at the stated viewport.','beforeRevision':'Deployed '+config['versions'][0]+' · '+old_entry,'afterRevision':'Deployed248 · '+new_entry}
  for phase in ['before','after']:
   run=('kanso-before-cold2' if phase=='before' else 'kanso-candidate-cold2') if suffix=='cold' else config[phase]
   source=E/run/filename;dest=target/(phase+'-'+suffix+'.png');raw=source.read_bytes();dimensions=struct.unpack('>II',raw[16:24])
   assert dimensions==(width,height),(source,dimensions)
   shutil.copy2(source,dest);item[phase+'Dimensions']={'width':width,'height':height};item[phase]=dest.relative_to(R/'docs/cases').as_posix();item['original'+phase.title()]=source.relative_to(R).as_posix()
  views.append(item)
 publication={'release':'actual-refinement-248','report':(target/'README.md').relative_to(R/'docs/cases').as_posix(),
  'beforeCommit':'Deployed '+config['versions'][0]+' · '+old_entry,'afterCommit':'Deployed248 · '+new_entry+' · '+receipt['at'],
  'viewIds':[v['id'] for v in views],'defaultViews':{'desktop':views[0]['id'],'phone':views[1]['id']},
  'task':config['task'],'capture':config['capture'],'changes':config['changes'],'checks':config['checks'],
  'kept':'Complete native records, original files, unfinished work and existing data ownership.',
  'iteration':'Native everyday work refined through matched before-and-after operation.',
  'method':'Normal UI import, complete ordinary operations, full browser/server restart, offline continuation, native export/restore and the next edit.',
  'review':'Independent judgments retain their exact frozen input versions. These are implementation results and delivery observations.',
  'evidence':[{'label':label,'href':G+path} for label,path in [
   ('Complete native handoff','docs/reviews/v08/actual-refinement-248/HANDOFF.md'),
   ('Native proof summary','docs/reviews/v08/actual-refinement-248/PROOF-SUMMARY.md'),
   ('Actual frontend source delta','docs/reviews/v08/actual-refinement-248/'+product+'-actual-source.patch'),
   ('Actual delivery receipt','evidence/v08/actual-refinement-248/'+product+'-deployment/deployment.json'),
   ('Every first failure','docs/reviews/v08/actual-refinement-248/FIRST-FAILURES.md')]]}
 start=current.index('"id": "'+product+'"');position=current.index('"currentPublication":',start)+len('"currentPublication":')
 while current[position].isspace():position+=1
 value,end=decoder.raw_decode(current,position);assert value==old['currentPublication']
 current=current[:position]+json.dumps(publication,ensure_ascii=False,indent=2).replace('\n','\n    ')+current[end:]
 start=current.index('"id": "'+product+'"');position=current.index('"views":',start)+len('"views":')
 while current[position].isspace():position+=1
 assert current[position]=='['
 chunk=json.dumps(views,ensure_ascii=False,indent=2)[1:-1].replace('\n','\n    ').rstrip()
 current=current[:position+1]+chunk+','+current[position+1:]
 (target/'README.md').write_text('# '+old['title']+' — delivered248\n\n'+publication['task']+'\n\n'+publication['capture']+'\n\n## Changes\n\n'+'\n'.join('- '+v for v in publication['changes'])+'\n\n## Operated results\n\n'+'\n'.join('- '+v for v in publication['checks'])+'\n\n[Complete handoff]('+os.path.relpath(D/'HANDOFF.md',target)+').\n')
 published[product]={'previousCurrentPublication':old['currentPublication'],'publication':publication,'views':views}
updated=json.loads(current.split('=',1)[1].strip().removesuffix(';'))
for old,new in zip(original,updated):
 if old['id'] in published:
  n=len(published[old['id']]['views']);assert new['views'][n:]==old['views']
  assert {k:v for k,v in new.items() if k not in ['views','currentPublication']}=={k:v for k,v in old.items() if k not in ['views','currentPublication']}
 else:assert new==old
assert P.read_text()==before;P.write_text(current)
work=R/'docs/work/index.html';s=work.read_text()
s,n=re.subn(r'src="../cases/products/training-atlas/v08/iteration-241/after-today-desktop.png" width="1440" height="917"', 'src="../cases/products/training-atlas/v08/iteration-248/after-desktop.png" width="1440" height="960"',s);assert n==1
s=s.replace('Training Atlas places the active workout and its next action beside a compact daily record overview','Training Atlas brings proportional set fields and complete previous sets into one working surface')
s,n=re.subn(r'src="../cases/products/kanso/v08/iteration-239/after-desktop.png" width="1440" height="1000"','src="../cases/products/kanso/v08/iteration-248/after-desktop.png" width="1440" height="960"',s);assert n==1;work.write_text(s)
count=sum(len(item['views']) for item in updated)
(E/'gallery-publication.json').write_text(json.dumps({'complete':True,'casePairs':count,'products':published,'allPreviousViewsRetained':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'pairedViews':sum(len(p['views']) for p in published.values()),'casePairs':count,'allPreviousViewsRetained':True}))
