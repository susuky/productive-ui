#!/usr/bin/env python3
"""Publish four actual Atlas139-to153 views with complete provenance."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-157'
E=R/'evidence/v08/release-checks/integration-157'
F=R/'evidence/v08/atlas-evolution-153'
C=R/'docs/cases/products/training-atlas/v08/iteration-153'
assert json.loads((E/'actual-ui-verification.json').read_text())['passed']
deployment=json.loads((E/'deployment/deployment.json').read_text())
assert deployment['sameBackendProcess'] and all(x.get('matchesBuiltBytes',True) for x in deployment['http'])
cases=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {cases} from './docs/cases/product-data.js';console.log(JSON.stringify(cases));"],cwd=R,text=True))
original=json.loads(json.dumps(cases))
assert sum(len(c['views']) for c in cases)==459
case=next(c for c in cases if c['id']=='atlas')
C.mkdir(parents=True,exist_ok=True)
spec=[
 ('desktop','Desktop · complete session',1440,960,'normal','text1'),
 ('desktop-text2','Desktop · 200% text',1440,960,'200','text2'),
 ('short','Short phone · complete session',390,480,'normal','text1'),
 ('short-text2','Short phone · 200% text',390,480,'200','text2')]
views=[];pairs=[]
for slug,label,width,height,before_scale,after_scale in spec:
 before_name=f'before-record-{width}x{height}-{before_scale}'
 after_name=f'actual-record-{width}x{height}-{after_scale}'
 before=F/(before_name+'.png');after=E/(after_name+'.png')
 for source,name in [(before,'before-'+slug+'.png'),(after,'after-'+slug+'.png')]:
  target=C/name;assert not target.exists();os.link(source,target)
 raw=json.loads((F/(before_name+'.json')).read_text())
 b=raw['measurement'] if before_scale=='200' else raw
 nodes=b.get('measurements',b.get('elements'))
 first=next(x['rect'] for x in nodes if x.get('tag')=='INPUT' and x.get('aria','') and '第 1 組' in x['aria'])
 a=json.loads((E/(after_name+'-geometry.json')).read_text())
 assert b['viewport']==a['viewport']=={'width':width,'height':height}
 view={'id':'atlas-evolution153-'+slug,'label':label,'width':width,'height':height,
  'description':'Actual original139 and deployed153; the same complete Monday session from native149. '+('True 2x descendant text; root 16px, zoom 1.' if after_scale=='text2' else 'Normal text.'),
  'before':'products/training-atlas/v08/iteration-153/before-'+slug+'.png',
  'after':'products/training-atlas/v08/iteration-153/after-'+slug+'.png'}
 views.append(view)
 pairs.append({'view':view,'beforeSource':str(before.relative_to(R)),'afterSource':str(after.relative_to(R)),
  'beforeGeometrySource':str((F/(before_name+'.json')).relative_to(R)),
  'afterGeometrySource':str((E/(after_name+'-geometry.json')).relative_to(R)),
  'firstEditableSetBefore':first,'firstEditableSetAfter':a['firstInput'],
  'firstEditableSetYChange':a['firstInput']['y']-first['y']})
case['views']=views+case['views']
case.update({
 'report':'products/training-atlas/v08/iteration-153/README.md',
 'beforeCommit':'Actual139 frontend with the original native149 workload',
 'afterCommit':'Actual153 frontend plus configured-unit correction; deployed '+deployment['publishedAt'],
 'capture':'Four new pairs preserve the complete Monday session. All 459 preceding view objects and original images remain unchanged.',
 'changes':['Give training a paper surface, green numeric fields and a real date anchor.',
  'Distinguish the selected programme week and place its dates and sessions ahead of the full contextual rationale.',
  'Preserve the final typed note through interrupted Save and restore native paragraph Undo.'],
 'checks':['The integrated frontend passes TypeScript and Vite; all five actual recording captures have zero horizontal overflow. Every rendered descendant is covered in the 2x text audits.',
  'Complete native transfers preserve 33 ordered records and both original images. The focused actual-build unit replay preserves explicit m/s settings and saves 5.3 km / 37 min as 5300 m / 2220 s.',
  'The recording comparison reports first-field geometry for every pair, including the increased header height on the short phone with doubled text.'],
 'kept':'Complete session titles, notes, original records and media, exercise catalogue, native data format and existing service process.',
 'iteration':'Paper recording composition, visible week selection and native editing continuity.',
 'method':'Both versions start from the complete original149 native archive. The selected Monday session stays unchanged. Root separately exercised the Saturday running units; those two intentional record edits and all raw native differences are retained in integration157. Baseline and integrated images were actually viewed.',
 'review':'Fresh reviewer161 is operating the frozen integrated build under its own preregistration. The prior sealed149 judgment remains 8.08/10 for actual139, daily Yes/world-class No.',
 'defaultViews':{'desktop':'atlas-evolution153-desktop','phone':'atlas-evolution153-short'}
})
case['evidence']=[
 {'label':'Actual153 integration, configured units and deployment','href':'../reviews/v08/release-checks/integration-157/README.md'},
 {'label':'Full native lifecycle and original failed attempts','href':'../reviews/v08/atlas-evolution-153/README.md'},
 {'label':'Matched original139 to actual153 recording views','href':'products/training-atlas/v08/iteration-153/paired-views.json'}
]+case['evidence']
for old,new in zip(original,cases):
 assert old['views']==(new['views'][4:] if old['id']=='atlas' else new['views'])
paths=[R/'docs/cases/product-data.js',R/'docs/work/index.html']
pre=E/'publication-preimages';post=E/'publication-postimages'
for path in paths:
 target=pre/path.relative_to(R);assert not target.exists();target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target)
paths[0].write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
cover=R/'docs/work/assets/atlas153-recording.png';assert not cover.exists()
os.link(E/'actual-record-1440x960-text1.png',cover)
s=paths[1].read_text();assert s.count('assets/atlas127.jpg')==1
s=s.replace('assets/atlas127.jpg','assets/atlas153-recording.png').replace(
 'Training Atlas keeps complete exercise names and aligned native training values in one working session',
 'Training Atlas uses a paper recording surface, a real date anchor and aligned native training values')
paths[1].write_text(s)
patch=[]
for path in paths:
 target=post/path.relative_to(R);target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target)
 patch.extend(difflib.unified_diff((pre/path.relative_to(R)).read_text().splitlines(True),path.read_text().splitlines(True),fromfile='a/'+str(path.relative_to(R)),tofile='b/'+str(path.relative_to(R))))
(D/'gallery-publication.patch').write_text(''.join(patch))
(C/'paired-views.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),
 'sourceArchive':'evidence/v08/atlas-evolution-153/original-whole-149.atlas',
 'selectedSessionId':'237a8ece-1fe8-492e-940f-db87c6252495',
 'beforeSource':'docs/reviews/v08/atlas-evolution-153/source-before',
 'afterBuild':'.artifacts/release-integration-157/dist-integrated-actual','pairs':pairs},ensure_ascii=False,indent=2)+'\n')
(C/'deployment.json').write_text(json.dumps(deployment,ensure_ascii=False,indent=2)+'\n')
result={'at':datetime.now(timezone.utc).isoformat(),'previousPairs':459,'newPairs':4,'totalPairs':463,
 'everyOriginalViewObjectUnchanged':True,'case':'atlas','imageFiles':8,'cover':str(cover.relative_to(R)),
 'rootViewedBaselineAndFinal':True,'geometry':[{'id':p['view']['id'],'beforeY':p['firstEditableSetBefore']['y'],'afterY':p['firstEditableSetAfter']['y'],'change':p['firstEditableSetYChange']} for p in pairs]}
(E/'gallery-publication.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
