#!/usr/bin/env python3
"""Publish four source-identified Atlas127 layout pairs and the Atlas139 native proof."""
from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib
from PIL import Image
R=Path('/home/nvidia/ping/productive-ui'); D=R/'docs/reviews/v08/release-checks/integration-142'; E=R/'evidence/v08/release-checks/integration-142'
source=R/'evidence/v08/atlas-evolution-127'; destination=R/'docs/cases/products/atlas/v08/iteration-139'
datafile=R/'docs/cases/product-data.js'; original=datafile.read_text()
cases=json.loads(original[len('export const cases = '):].strip().removesuffix(';'))
oldViews={item['id']:json.loads(json.dumps(item['views'])) for item in cases}
assert sum(len(v) for v in oldViews.values())==447
assert not destination.exists()
published=json.loads((E/'deployment/deployment.json').read_text())
assert published['sameBackendProcess'] and published['serviceUnchanged']
pairs=[
 ('training-desktop','1440x960-1x-sessionA-entry',1440,960,'Complete workout · desktop'),
 ('training-phone','390x844-1x-sessionA-entry',390,844,'Completed sets · phone'),
 ('training-narrow-text200','320x568-2x-sessionA-entry',320,568,'Completed sets · narrow phone, 2× text'),
 ('training-short-text200','390x480-2x-sessionA-entry',390,480,'Completed sets · short phone, 2× text'),
]
for key,suffix,width,height,label in pairs:
 for prefix in ['before','final']:
  p=source/(prefix+'-'+suffix+'.jpg'); assert p.is_file() and Image.open(p).size==(width,height)
destination.mkdir(parents=True)
views=[]
for index,(key,suffix,width,height,label) in enumerate(pairs,1):
 before=source/('before-'+suffix+'.jpg'); after=source/('final-'+suffix+'.jpg')
 targetBefore=destination/(str(index).zfill(2)+'-before.jpg');targetAfter=destination/(str(index).zfill(2)+'-after.jpg')
 shutil.copy2(before,targetBefore);shutil.copy2(after,targetAfter)
 views.append(dict(id='atlas-evolution127-'+key,label=label,width=width,height=height,description=label,beforeRevision='Actual integrated Atlas120',afterRevision='Atlas127 first complete layout freeze; later pending-field follow-up recorded separately',note='Same complete native workout, viewport, selection and actual text size. These retained images are from the first complete127 layout freeze. The final127 pending decimal-field follow-up has separate captures and native readback. Atlas139 adds complete native offline backup; its source, cold restart and transfer evidence are linked separately.',originalBefore=str(before.relative_to(R)),originalAfter=str(after.relative_to(R)),before=str(targetBefore.relative_to(R/'docs/cases')),after=str(targetAfter.relative_to(R/'docs/cases'))))
atlas=next(item for item in cases if item['id']=='atlas')
atlas.update(report='products/atlas/v08/iteration-139/README.md',task='Record a workout, revise a note and carry the complete workspace offline.',beforeCommit='Integrated120 for the matched layout views; integrated127 for the native offline backup replay',afterCommit='Atlas127 layout plus Atlas139 native backup; actual TypeScript and production build passed; published '+published['publishedAt'],capture='Four additional pairs retain the exact first complete Atlas127 layout freeze. The final127 pending-field follow-up and Atlas139 native offline proof have separate source and operation records. All447 historical paired views remain unchanged.',changes=['Keep completed sets compact, with one aligned heading and contextual row actions.','Expose reuse beside the workout while preserving the full title, notes and numeric values.','Download a complete native backup after offline editing, including current records, source-import frames and images.'],checks=['The normal-phone completed row shrinks from108px to61px. At320px with2× text, three completed rows shrink from466.17px to246.61px.','The final127 pending input keeps18.25 visible at36px text; Save, Reload and restoring17.5 preserve the same record.','Atlas139 restores43 complete records, four source-import frames and three byte-identical images through the existing native UI; all56 raw transfer differences remain documented.'],kept='Deep green surfaces, lime active states, complete exercise titles and the existing workout data semantics.',iteration='Compact daily recording and complete native offline transfer.',method='Matched layout images use the same native workload and viewing conditions. Later source stages retain separate full-content, keyboard, native-transfer and whole-browser offline evidence.',review='Cold134 evaluated the preceding integrated127 input at93/100. Evolution139 addresses its blocked complete offline backup. Independent149 is operating the newly integrated139 build with its own preregistered workload.')
atlas['views']=views+atlas['views'];atlas['defaultViews']={'desktop':views[0]['id'],'phone':views[1]['id']}
for item in atlas['evidence']:
 if item['label'].startswith('Latest '):item['label']='Earlier '+item['label'][len('Latest '):]
atlas['evidence']=[
 {'label':'Atlas139 actual integration, native transfer and public deployment','href':'../reviews/v08/release-checks/integration-142/README.md'},
 {'label':'Atlas139 complete cold-offline operations and original attempts','href':'../reviews/v08/atlas-evolution-139/README.md'},
 {'label':'Atlas127 exact final source and pending-field follow-up','href':'../reviews/v08/atlas-evolution-127/effective-manifest.json'},
 {'label':'Atlas127 actual source integration and deployment','href':'../reviews/v08/release-checks/integration-131/README.md'},
 {'label':'Cold134 sealed judgment of the preceding Atlas127 input:93/100','href':'../reviews/v08/atlas-cold-134/phase1-sealed.md'},
]+atlas['evidence']
for item in cases:assert item['views'][len(views):] == oldViews[item['id']] if item['id']=='atlas' else item['views']==oldViews[item['id']]
before=E/'gallery-preimages/product-data.js';before.parent.mkdir(parents=True,exist_ok=True);assert not before.exists();before.write_text(original)
updated='export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n';datafile.write_text(updated)
(D/'atlas-gallery.patch').write_text(''.join(difflib.unified_diff(original.splitlines(True),updated.splitlines(True),fromfile='a/docs/cases/product-data.js',tofile='b/docs/cases/product-data.js')))
readme="""# Training Atlas — compact recording and complete offline transfer

Four matched views show the Atlas127 layout with the complete original workout: desktop, phone, narrow doubled text and short doubled text. The normal-phone completed row moves from108px to61px; three narrow-phone doubled-text rows move from466.17px to246.61px.

These images retain the first complete127 source freeze. Its later four-file pending-input follow-up has separate evidence: the actual18.25 value fits at36px, Save/Reload preserve it, and restoring17.5 returns to the original record. The exact stage is named on each gallery pair.

The actual deployed frontend now includes Atlas139. Its existing Create Backup control exports a native file after a whole-browser/runtime offline restart, meaningful note and weight edits, reload and an offline image attachment. A fresh native import restores43 complete records, all original34 record IDs, four source-import frames and three exact image binaries. All56 raw transfer differences remain enumerated, including the existing importer’s owner and batch-reference changes.

Three ordinary local note edits and syncs each create zero extra backup jobs and download zero bytes. An observed remote edit and a source CSV commit each refresh the native source once.

[Actual139 deployment and exact source](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-142/README.md) · [Complete native operations](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-139/README.md) · [127 exact source and follow-up](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-127/effective-manifest.json) · [Original sealed134 judgment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-134/phase1-sealed.md)

Cold134’s93/100 belongs to the preceding integrated127 version. Independent149 evaluates the newly integrated139 build with its own ordinary workload. Builder results and independent judgments remain separate.
"""
(destination/'README.md').write_text(readme)
result={'at':datetime.now(timezone.utc).isoformat(),'newPairCount':len(views),'allHistoricalViewsPreserved':True,'historicalPairCount':447,'currentPairCount':sum(len(item['views']) for item in cases),'sourceStages':['Atlas127 first complete freeze','Atlas127 pending-field follow-up','Atlas139 native offline backup'],'defaultViews':atlas['defaultViews'],'sourceImages':[{'before':v['originalBefore'],'after':v['originalAfter']} for v in views],'publicImages':[{'before':v['before'],'after':v['after']} for v in views]}
(E/'atlas-gallery-update.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False),flush=True)
