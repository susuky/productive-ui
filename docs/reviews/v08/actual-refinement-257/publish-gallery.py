"""Publish the three original257 Today comparisons and preserve all500 prior views."""
from pathlib import Path
import json,re,shutil,struct,os
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
I=R/'evidence/v08/release-checks/integration-251'
P=R/'docs/cases/product-data.js';before=P.read_text()
original=json.loads(before.split('=',1)[1].strip().removesuffix(';'))
old=next(x for x in original if x['id']=='atlas')
target=R/'docs/cases/products/training-atlas/v08/iteration-257'
assert not target.exists()
assert (D/'HANDOFF.md').is_file() and (E/'cleanup.json').is_file()
observed=json.loads((E/'matched-layout-and-controls.json').read_text())
assert all(a['timeline']['height']-b['timeline']['height']==56 for a,b in zip(observed['baseline']['layouts'],observed['candidate']['layouts']))
def entry(directory):
 return re.findall(r'src="(/assets/[^"]+[.]js)"',(directory/'index.html').read_text())[0].rsplit('/',1)[-1]
old_entry=entry(R/'.artifacts/actual-refinement-248/atlas-dist')
new_entry=entry(R/'.artifacts/actual-refinement-257/atlas-dist')
rows=[('desktop',1440,900),('phone',390,844),('narrow',320,740)]
for label,w,h in rows:
 for phase,prefix in [('before','baseline-matched'),('after','candidate-release')]:
  assert struct.unpack('>II',(E/f'{prefix}-today-{w}.png').read_bytes()[16:24])==(w,h)
target.mkdir()
views=[]
for label,w,h in rows:
 v={'id':'atlas-refinement257-today-'+label,'label':'Today · '+label+' ·257','width':w,'height':h,'viewport':{'width':w,'height':h},
 'description':'Same complete91-record workspace and three original files, Today view and viewport.',
 'note':'Original unedited native screenshots; final candidate includes its restored original static assets.',
 'beforeRevision':'Frozen baseline · '+old_entry,'afterRevision':'Independent candidate257 · '+new_entry}
 for phase,prefix in [('before','baseline-matched'),('after','candidate-release')]:
  source=E/f'{prefix}-today-{w}.png';dest=target/(phase+'-today-'+label+'.png');shutil.copy2(source,dest)
  v[phase]=dest.relative_to(R/'docs/cases').as_posix();v[phase+'Dimensions']={'width':w,'height':h};v['original'+phase.title()]=source.relative_to(R).as_posix()
 views.append(v)
G='https://github.com/susuky/productive-ui/blob/main/'
publication={'release':'independent-refinement-257','report':(target/'README.md').relative_to(R/'docs/cases').as_posix(),
 'beforeCommit':'Frozen baseline · '+old_entry,'afterCommit':'Independent candidate257 · '+new_entry,
 'viewIds':[v['id'] for v in views],'defaultViews':{'desktop':views[0]['id'],'phone':views[1]['id']},
 'task':'Continue the active workout and review today’s records and exercise progress.',
 'capture':'Same complete91-record/three-original workspace, Today view and1440 ×900,390 ×844,320 ×740 native viewports.',
 'changes':['Remove the duplicate full-row empty-log action while retaining the existing title controls and recorded entries.','Restore the original icon, manifest and reminder worker in the independent package.'],
 'checks':['Today’s log changes from108px to52px at all three widths; phone Exercise progress moves56px earlier.',
 'Existing Add entry, Journal, Food, Check-in and Grip controls remain operable.',
 'Online/offline acknowledged Save, full cold restart, unfinished draft, native export/restore, next edits, cancel and Undo retain complete records.',
 'The final native archive contains91 original record IDs and three original1200 ×800 files; all five session-note prefixes remain.',
 'Save logic is unchanged. Nine baseline attempts retain notes; the separate qualification corrects the earlier background-status interpretation.'],
 'kept':'Complete original records, images, notes, unfinished work and their existing native ownership.',
 'iteration':'Native first-frame refinement followed by complete working continuity.',
 'method':'Native UI input, private independent backend, full browser/server close and reopen, offline operation and native restoration.',
 'review':'Implementation evidence; a new independent reviewer operates this frozen candidate.',
 'evidence':[{'label':label,'href':G+path} for label,path in [('Complete handoff','docs/reviews/v08/actual-refinement-257/HANDOFF.md'),('Save-state qualification','docs/reviews/v08/actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md'),('Source patch','docs/reviews/v08/actual-refinement-257/atlas-today-257.patch'),('Native final inventory','evidence/v08/actual-refinement-257/native-final-inventory.json'),('Independent source and build','docs/reviews/v08/actual-refinement-257/SOURCE-BUILD-LINKAGE.md')]]}
decoder=json.JSONDecoder();current=before
start=current.index('"id": "atlas"');pos=current.index('"currentPublication":',start)+len('"currentPublication":')
while current[pos].isspace():pos+=1
value,end=decoder.raw_decode(current,pos);assert value==old['currentPublication']
current=current[:pos]+json.dumps(publication,ensure_ascii=False,indent=2).replace('\n','\n    ')+current[end:]
start=current.index('"id": "atlas"');pos=current.index('"views":',start)+len('"views":')
while current[pos].isspace():pos+=1
assert current[pos]=='['
chunk=json.dumps(views,ensure_ascii=False,indent=2)[1:-1].replace('\n','\n    ').rstrip()
current=current[:pos+1]+chunk+','+current[pos+1:]
updated=json.loads(current.split('=',1)[1].strip().removesuffix(';'))
for previous,new in zip(original,updated):
 if previous['id']=='atlas':
  assert new['views'][3:]==previous['views']
  assert {k:v for k,v in new.items() if k not in ['views','currentPublication']}=={k:v for k,v in previous.items() if k not in ['views','currentPublication']}
 else:assert new==previous
assert sum(len(x['views']) for x in updated)==503
saved=I/'before-gallery257/docs/cases/product-data.js';saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(before)
assert P.read_text()==before;P.write_text(current)
(target/'README.md').write_text('# Training Atlas — independent candidate257\n\n'+publication['task']+'\n\n'+publication['capture']+'\n\n## Changes\n\n'+'\n'.join('- '+x for x in publication['changes'])+'\n\n## Native observations\n\n'+'\n'.join('- '+x for x in publication['checks'])+'\n\n[Complete handoff]('+os.path.relpath(D/'HANDOFF.md',target)+').\n')
for name in ['docs/index.html','docs/work/index.html']:
 p=R/name;s=p.read_text()
 def poster(match):
  return re.sub(r'alt="[^"]*"','alt="Training Atlas brings the active workout, compact daily records and exercise progress into one view"',match.group(0).replace('iteration-248/after-desktop.png','iteration-257/after-today-desktop.png').replace('height="960"','height="900"'))
 new,count=re.subn(r'<img[^>]+iteration-248/after-desktop[.]png[^>]*>',poster,s);assert count==1,(name,count)
 saved=I/'before-gallery257'/name;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(s);p.write_text(new)
(E/'gallery-publication.json').write_text(json.dumps({'complete':True,'views':views,'currentPublication':publication,'casePairs':503,'allPreviousViewsRetained':True,'nativeScreenshotsUnedited':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'newPairs':3,'casePairs':503,'allPreviousViewsRetained':True}))
