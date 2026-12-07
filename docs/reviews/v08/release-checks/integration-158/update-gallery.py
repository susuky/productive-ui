#!/usr/bin/env python3
"""Add four real Kanso140→155 pairs; leave all prior view objects intact."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-158'
E=R/'evidence/v08/release-checks/integration-158'
C=R/'docs/cases/products/kanso/v08/iteration-155'
F=R/'evidence/v08/kanso-evolution-155'
assert json.loads((E/'final/actual-ui-verification.json').read_text())['passed']
deployment=json.loads((E/'deployment/deployment.json').read_text())
assert deployment['servedEntryMatchesActualBuild'] and deployment['actualSourceMatchesReviewedMergedSource']
cases=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {cases} from './docs/cases/product-data.js';console.log(JSON.stringify(cases));"],cwd=R,text=True))
original=json.loads(json.dumps(cases))
assert sum(len(c['views']) for c in cases)==455
case=next(c for c in cases if c['id']=='kanso')
C.mkdir(parents=True,exist_ok=True)
spec=[
('desktop','Desktop · full manuscript',1440,960,'01-baseline-populated-1440','baseline-1440-geometry','actual-1440x960-text1'),
('desktop-text2','Desktop · 200% text',1440,960,'03-baseline-text200-1440x960','03-baseline-text200-1440x960-geometry','actual-1440x960-text2'),
('short','Short phone · full manuscript',390,480,'02-baseline-normal-390x480','02-baseline-normal-390x480-geometry','actual-390x480-text1'),
('short-text2','Short phone · 200% text',390,480,'03-baseline-text200-390x480','03-baseline-text200-390x480-geometry','actual-390x480-text2')]
views=[];pairs=[]
for slug,label,width,height,before_name,before_geometry,after_name in spec:
    before=F/(before_name+'.png');after=E/'final'/(after_name+'.png')
    for source,name in [(before,'before-'+slug+'.png'),(after,'after-'+slug+'.png')]:
        target=C/name;assert not target.exists();os.link(source,target)
    b=json.loads((F/(before_geometry+'.json')).read_text())
    a=json.loads((E/'final'/(after_name+'-geometry.json')).read_text())
    assert b['viewport']==a['viewport']=={'width':width,'height':height}
    view={'id':'kanso-evolution155-'+slug,'label':label,'width':width,'height':height,'description':'Actual integrated140 and deployed integrated155, the same complete original18-note native workspace and selected manuscript. '+('True 2x descendant text; root16px, zoom1.' if 'text2' in slug else 'Normal text.'),'before':'products/kanso/v08/iteration-155/before-'+slug+'.png','after':'products/kanso/v08/iteration-155/after-'+slug+'.png'}
    views.append(view)
    pairs.append({'view':view,'beforeSource':str(before.relative_to(R)),'afterSource':str(after.relative_to(R)),'beforeGeometrySource':str((F/(before_geometry+'.json')).relative_to(R)),'afterGeometrySource':str((E/'final'/(after_name+'-geometry.json')).relative_to(R)),'beforeGeometry':b,'afterGeometry':a})
case['views']=views+case['views']
case.update({
'report':'products/kanso/v08/iteration-155/README.md',
'beforeCommit':'Actual integrated140; complete original18-note workload',
'afterCommit':'Actual integrated155 with preserved concurrent mobile CSS; deployed '+deployment['publishedAt'],
'capture':'Four new pairs use the same complete native18-note workspace and selected manuscript in actual140 and actual155 builds. All455 preceding view objects and original images remain unchanged.',
'changes':['Use one navigation rail and a centered manuscript by default, preserving an explicit list preference.','Keep the selected notebook visible, place scheduling in the existing toolbar, and make search results compact.','Bound repeated notebook names on phones while retaining the complete manuscript and native location menu.'],
'checks':['Normal desktop manuscript starts47px earlier; normal390x480 body starts156.30px instead of200.30px.','At390x480 with2x text the fixed toolbar decreases183.98→82.59px. At320x568 it decreases285.38→82.59px; reading height increases211.63→414.41px.','The exact candidate preserves18 full notes,10 notebooks,all23 original versions and two byte-identical PNGs through native editing, whole-browser offline use and fresh restores. One deliberate save adds a24th version.'],
'kept':'Complete user text, original title, notebook hierarchy, explicit layout preferences, native editor and existing save/sync meanings.',
'iteration':'One navigation rail, compact completed status and earlier sustained writing.',
'method':'The original cold150 native archive is imported unchanged into isolated runtimes of both actual builds. Main manuscript identity, viewport, font treatment and full geometry are recorded. Root inspected the real baseline and final frames. Candidate lifecycle and actual merged-CSS verification have separate provenance.',
'review':'A fresh context reviewer159 is operating the frozen deployed155 build under its own preregistration. The preceding sealed150 judgment remains86/100 for actual140, daily Yes/world-class No; it is not reassigned to this successor.',
'defaultViews':{'desktop':'kanso-evolution155-desktop','phone':'kanso-evolution155-short'}
})
case['evidence']=[
{'label':'Actual155 integration, preserved concurrent CSS and deployment','href':'../reviews/v08/release-checks/integration-158/README.md'},
{'label':'Exact candidate155 full native lifecycle, source and original attempts','href':'../reviews/v08/kanso-evolution-155/README.md'},
{'label':'Matched actual140→155 full-workload images and geometry','href':'products/kanso/v08/iteration-155/paired-views.json'}
]+case['evidence']
for old,new in zip(original,cases):
    assert old['views']==(new['views'][4:] if old['id']=='kanso' else new['views'])
path=R/'docs/cases/product-data.js'
work=R/'docs/work/index.html'
pre=E/'publication-preimages';post=E/'publication-postimages'
for p in [path,work]:
    dest=pre/p.relative_to(R);assert not dest.exists();dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
path.write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
cover=R/'docs/work/assets/kanso155-writing.png';assert not cover.exists()
os.link(E/'final/actual-1440x960-text1.png',cover)
s=work.read_text();assert s.count('assets/kanso140-writing.jpg')==1
s=s.replace('assets/kanso140-writing.jpg','assets/kanso155-writing.png').replace("Kanso's actual multilingual writing surface with a native notebook tree, complete title and readable long-form note","Kanso's actual centered manuscript, complete title and selected native notebook")
work.write_text(s)
patch=[]
for p in [path,work]:
    dest=post/p.relative_to(R);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
    old=(pre/p.relative_to(R)).read_text();new=p.read_text()
    patch.extend(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='a/'+str(p.relative_to(R)),tofile='b/'+str(p.relative_to(R))))
(D/'gallery-publication.patch').write_text(''.join(patch))
(C/'paired-views.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'sourceArchive':'evidence/v08/kanso-evolution-155/native-original-source-150.zip','selectedNoteId':'3d5e63dd-45b2-45f7-b556-aa7965032e59','beforeBuild':'.artifacts/release-integration-143/dist-integrated-actual','afterBuild':'.artifacts/release-integration-158/dist-integrated-final','pairs':pairs},ensure_ascii=False,indent=2)+'\n')
(C/'deployment.json').write_text(json.dumps(deployment,ensure_ascii=False,indent=2)+'\n')
result={'at':datetime.now(timezone.utc).isoformat(),'previousPairs':455,'newPairs':4,'totalPairs':459,'everyOriginalViewObjectUnchanged':True,'case':'kanso','imageFiles':8,'cover':str(cover.relative_to(R)),'rootViewedBaselineAndFinal':True}
(E/'gallery-publication.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
