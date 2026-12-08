"""Publish original native comparisons from Productive UI-owned candidates."""
from pathlib import Path
import json,os,re,shutil,struct
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/actual-integration-255'
E=R/'evidence/v08/actual-integration-255'
P=R/'docs/cases/product-data.js'
before=P.read_text(); original=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
current=before; decoder=json.JSONDecoder(); published={}
G='https://github.com/susuky/productive-ui/blob/main/'
configs={
 'atlas':{
  'folder':'training-atlas','release':'248','evidence':R/'evidence/v08/actual-refinement-248',
  'before':'atlas-before-1/screens','after':'atlas-candidate-2/screens',
  'oldDist':R/'.artifacts/atlas-refinement-241/candidate-dist','newDist':R/'.artifacts/actual-refinement-248/atlas-dist',
  'report':'docs/reviews/v08/actual-refinement-248/HANDOFF.md',
  'proof':'evidence/v08/actual-refinement-248/atlas-candidate-2/report.json',
  'patch':'docs/reviews/v08/actual-refinement-248/atlas.patch',
  'views':[
   ('desktop','Workout · desktop','editor-1440x960.png',1440,960),
   ('phone','Workout · phone','editor-390x844.png',390,844),
   ('short-phone','Workout · compact phone','editor-390x667.png',390,667),
   ('narrow','Workout · narrow phone','editor-320x568.png',320,568),
   ('analysis-desktop','Analysis · desktop','analysis-initial-desktop.png',1440,960),
   ('analysis-phone','Analysis · phone','analysis-initial-phone.png',390,667)],
  'task':'Continue a workout, log the next sets and read the recorded exercise history.',
  'changes':['Bring Finish into the existing command bar and compact the phone working header.',
   'Use proportional desktop fields with the complete previous-set reference beside them.',
   'Default exercise analysis to recorded dates and identify the existing 1RM calculation bases.'],
  'checks':['At390 ×667, the first weight field moves from y348.77 to y292.95; Finish moves from y795.75 to y60.',
   'Desktop weight/reps fields change from428.5/428.5px to210.77/151.75px, retaining44px height.',
   'The recorded40 native workflow checks pass, including cold restart, offline continuation, original downloads, Finish, restore and the next edit.',
   'The91 original records, three original images and unfinished plan survive; two entered sets produce93 records.',
   'Independent review252 is a separate frozen-candidate assessment; its observed issues and grades remain unchanged.'],
  'capture':'Both runs import the same complete91-record workspace and three original images and enter the same two sets.'
 },
 'kanso':{
  'folder':'kanso','release':'255','evidence':E,
  'before':'kanso-before-1','after':'kanso-candidate-1',
  'oldDist':R/'.artifacts/actual-integration-255/before-dist','newDist':R/'.artifacts/actual-integration-255/kanso-dist',
  'report':'docs/reviews/v08/actual-integration-255/README.md',
  'proof':'evidence/v08/actual-integration-255/verification-summary.json',
  'patch':'docs/reviews/v08/actual-integration-255/source.patch',
  'views':[
   ('desktop','Document · desktop','editor-1440x960.png',1440,960),
   ('phone','Document · phone','editor-390x844.png',390,844),
   ('short-phone','Document · compact phone','editor-390x667.png',390,667),
   ('narrow','Document · narrow phone','editor-320x568.png',320,568),
   ('cold','Reading after full restart','first-online-cold-root.png',1440,960)],
  'task':'Read a complete note, close the browser, reopen at the same paragraph and continue editing.',
  'changes':['Compact the phone title and formatting lead-in while retaining44px controls.',
   'Retain the five independently captured current-source changes in the rebuilt candidate.',
   'Preserve reading continuity and explicit search/block navigation through the complete native lifecycle.'],
  'checks':['At390 ×667, the first paragraph moves from y232.72 to y179.39; phone formatting controls remain44 ×44px.',
   'Both baseline and candidate retain scrollTop874 and paragraph y523.515625 after the first complete browser/server restart.',
   'Both complete27 native checks, including note switching, offline reopen, next edit with Undo/Redo, native restore and another edit.',
   'All12 notes,10 attachment records and the capture-draft original retain complete values and bytes through native import.',
   'This is an independently built and tested Productive UI candidate.'],
  'capture':'Both runs use the same complete12-note native archive and original attachments, including its unfinished capture.'
 }
}
for product,c in configs.items():
 old=next(item for item in original if item['id']==product)
 assert (R/c['report']).is_file() and (R/c['proof']).is_file() and (R/c['patch']).is_file()
 report=json.loads((R/c['proof']).read_text())
 if product=='atlas':
  assert report['complete'] and len(report['checks'])==40 and all(x['passed'] for x in report['checks'])
 else: assert report['complete'] and report['native']['candidate']['checksPassed']==27
 target=R/'docs/cases/products'/c['folder']/'v08'/('iteration-'+c['release']); assert not target.exists()
 old_entry=re.findall(r'src="(/assets/[^"]+\.js)"',(c['oldDist']/'index.html').read_text())[0].rsplit('/',1)[-1]
 new_entry=re.findall(r'src="(/assets/[^"]+\.js)"',(c['newDist']/'index.html').read_text())[0].rsplit('/',1)[-1]
 for suffix,label,filename,width,height in c['views']:
  for phase in ['before','after']:
   raw=(c['evidence']/c[phase]/filename).read_bytes()
   assert struct.unpack('>II',raw[16:24])==(width,height)
 target.mkdir()
 views=[]
 for suffix,label,filename,width,height in c['views']:
  item={'id':product+'-refinement'+c['release']+'-'+suffix,'label':label+' · '+c['release'],
   'width':width,'height':height,'viewport':{'width':width,'height':height},
   'description':'Same complete native input, target content and viewport.',
   'note':'Original native screenshots at the stated viewport.',
   'beforeRevision':'Frozen baseline · '+old_entry,'afterRevision':'Independent candidate'+c['release']+' · '+new_entry}
  for phase in ['before','after']:
   source=c['evidence']/c[phase]/filename; dest=target/(phase+'-'+suffix+'.png')
   shutil.copy2(source,dest)
   item[phase+'Dimensions']={'width':width,'height':height}
   item[phase]=dest.relative_to(R/'docs/cases').as_posix()
   item['original'+phase.title()]=source.relative_to(R).as_posix()
  views.append(item)
 publication={
  'release':'independent-refinement-'+c['release'],'report':(target/'README.md').relative_to(R/'docs/cases').as_posix(),
  'beforeCommit':'Frozen baseline · '+old_entry,'afterCommit':'Independent candidate'+c['release']+' · '+new_entry,
  'viewIds':[v['id'] for v in views],'defaultViews':{'desktop':views[0]['id'],'phone':views[1]['id']},
  'task':c['task'],'capture':'Matched native viewports:1440 ×960,390 ×844,390 ×667 and320 ×568. '+c['capture'],
  'changes':c['changes'],'checks':c['checks'],'kept':'Complete native records, original files, unfinished work and data ownership.',
  'iteration':'Everyday work refined through matched before-and-after operation.',
  'method':'Normal UI import, complete ordinary operations, full browser/server restart, offline continuation, native export/restore and the next edit.',
  'review':'Implementation evidence. Independent judgments retain their exact frozen candidate versions.',
  'evidence':[{'label':label,'href':G+path} for label,path in [
   ('Candidate handoff',c['report']),('Complete native result',c['proof']),('Source patch',c['patch']),
   ('Independent-copy scope','docs/reviews/v08/release-checks/integration-251/SCOPE-CORRECTION.md')]]}
 start=current.index('"id": "'+product+'"'); pos=current.index('"currentPublication":',start)+len('"currentPublication":')
 while current[pos].isspace():pos+=1
 value,end=decoder.raw_decode(current,pos); assert value==old['currentPublication']
 current=current[:pos]+json.dumps(publication,ensure_ascii=False,indent=2).replace('\n','\n    ')+current[end:]
 start=current.index('"id": "'+product+'"'); pos=current.index('"views":',start)+len('"views":')
 while current[pos].isspace():pos+=1
 assert current[pos]=='['
 chunk=json.dumps(views,ensure_ascii=False,indent=2)[1:-1].replace('\n','\n    ').rstrip()
 current=current[:pos+1]+chunk+','+current[pos+1:]
 (target/'README.md').write_text('# '+old['title']+' — independent candidate'+c['release']+'\n\n'+publication['task']+'\n\n'+publication['capture']+'\n\n## Changes\n\n'+'\n'.join('- '+v for v in c['changes'])+'\n\n## Operated results\n\n'+'\n'.join('- '+v for v in c['checks'])+'\n\n[Complete candidate report]('+os.path.relpath(R/c['report'],target)+').\n')
 published[product]={'previousCurrentPublication':old['currentPublication'],'publication':publication,'views':views}
updated=json.loads(current.split('=',1)[1].strip().removesuffix(';'))
for old,new in zip(original,updated):
 if old['id'] in published:
  n=len(published[old['id']]['views']); assert new['views'][n:]==old['views']
  assert {k:v for k,v in new.items() if k not in ['views','currentPublication']}=={k:v for k,v in old.items() if k not in ['views','currentPublication']}
 else: assert new==old
assert P.read_text()==before; P.write_text(current)
work=R/'docs/work/index.html'; s=work.read_text()
s,n=re.subn(r'src="../cases/products/training-atlas/v08/iteration-241/after-today-desktop.png" width="1440" height="917"','src="../cases/products/training-atlas/v08/iteration-248/after-desktop.png" width="1440" height="960"',s);assert n==1
s=s.replace('Training Atlas places the active workout and its next action beside a compact daily record overview','Training Atlas brings proportional set fields and complete previous sets into one working surface')
s,n=re.subn(r'src="../cases/products/kanso/v08/iteration-239/after-desktop.png" width="1440" height="1000"','src="../cases/products/kanso/v08/iteration-255/after-desktop.png" width="1440" height="960"',s);assert n==1
work.write_text(s)
result={'complete':True,'casePairs':sum(len(item['views']) for item in updated),'products':published,'allPreviousViewsRetained':True}
(E/'gallery-publication.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'pairedViews':11,'casePairs':result['casePairs'],'allPreviousViewsRetained':True}))
