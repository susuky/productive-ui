from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190'
source=R/'docs/cases/product-data.js';before=source.read_text();items=json.loads(before.removeprefix('export const cases = ').strip().removesuffix(';'));old=json.loads(json.dumps(items))
assert sum(len(p['views'])for p in items)==469
atlas=next(p for p in items if p['id']=='atlas');target=R/'docs/cases/products/training-atlas/v08/iteration-185';assert target.is_dir()and{p.name for p in target.iterdir()}=={'README.md'};target.mkdir(parents=True,exist_ok=True)
screens=R/'evidence/v08/atlas-evolution-185/screens';copied=[];new=[]
pairs=[
('1440x960-normal',1440,960,'Desktop · native workout','before-working-1440x960-normal.png','final-working-1440x960-normal.png'),
('390x844-normal',390,844,'Phone · native workout','before-working-390x844-normal.png','final-working-390x844-normal.png'),
('320x568-2x',320,568,'Narrow phone · active set · 2× text','before-first-input-320x568-2x-clicked.png','final-first-input-320x568-2x-clicked.png')]
for key,width,height,label,bs,afs in pairs:
 for stage,name in [('before',bs),('after',afs)]:
  src=screens/name;dst=target/(stage+'-'+key+'.png');raw=src.read_bytes();dst.write_bytes(raw);assert dst.read_bytes()==raw
  copied.append({'source':str(src.relative_to(R)),'target':str(dst.relative_to(R)),'bytes':len(raw)})
 new.append({'id':'atlas-evolution185-'+key,'label':label,'width':width,'height':height,'description':'Complete original cold176 workout at '+str(width)+'×'+str(height)+('. Native inputs are focused after measured non-root 2× text enlargement.'if'2x'in key else' with normal text.')+' The final native workflow includes the documented saved repetition edit and display preference.','before':'products/training-atlas/v08/iteration-185/before-'+key+'.png','after':'products/training-atlas/v08/iteration-185/after-'+key+'.png','beforeRevision':'Retained deployed171 · index-Cbyd7Id6.js','afterRevision':'Frozen evolution185 · index-DgaqTZDt.js'})
atlas['views']=new+atlas['views']
atlas.update(report='products/training-atlas/v08/iteration-185/README.md',capture='Three paired views retain the complete original cold176 workout. All 469 preceding view objects and version labels remain unchanged. These screenshots show frozen evolution185; deployed integration190 has its own full native replay.',changes=['Carry unfinished plan forms and immediately saved preferences through the complete native backup.','Restore complete native records and original attachments offline, then finish the existing restore before reconnecting sync.','Commit recorded-set edits on native blur, retain keyboard Undo/Redo, and fit navigation and values at enlarged text.'],checks=['All 86 records, IDs, order, complete data, revisions and timestamps survive full export, empty-context restore and re-export; both original PNG files remain exact.','All 83 pending plan-form controls, Europe/London and the native recorded reps5 survive full cold restore and reconnection.','The actual deployed index-KTQI4bNM.js passes a new complete native roundtrip and whole-browser/server-off cold launch. Build/typecheck pass; the backend process and configuration stay unchanged.'],kept='Complete original workout content, record identities and relationships, original media bytes, pending plan fields and user preferences.',iteration='Complete offline restoration, durable current backups and native recorded-set editing.',method='Native file selection and full decoded-object/media comparisons use the original cold176 corpus. Original data and every owner remap or intentional saved edit are retained. Integration190 separately merges 24 concurrent source paths, fixes a temporary-file cache lifetime failure, and replays the exact deployed build.',review='Cold189 seals 87/100 for frozen index-2_egHVDq.js, with first impression88 and three P2 findings: completed-session attachment discovery, long-note editor height, and backup during a pending offline mutation. Deployed index-KTQI4bNM.js has separate operated proof; no independent score is transferred to it.',defaultViews={'desktop':new[0]['id'],'phone':new[1]['id']})
atlas['evidence'].insert(0,{'label':'Deployed integration190 · exact native and cold evidence','href':'../reviews/v08/release-checks/integration-190/README.md'})
atlas['evidence'].insert(1,{'label':'Independent cold189 · sealed87','href':'../reviews/v08/atlas-cold-189/03-phase1-sealed-review.md'})
for oldp,p in zip(old,items):
 assert p['beforeCommit']==oldp['beforeCommit']and p['afterCommit']==oldp['afterCommit']
 assert p['views'][-len(oldp['views']):]==oldp['views']
assert sum(len(p['views'])for p in items)==472
after='export const cases = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n';assert source.read_text()==before
(E/'product-data-before.js').write_text(before);source.write_text(after);(E/'product-data-after.js').write_text(after)
(D/'catalog.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/docs/cases/product-data.js',tofile='b/docs/cases/product-data.js')))
(E/'catalog-publication.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'beforeViews':469,'afterViews':472,'historicalViewObjectsUnchanged':True,'historicalDefaultRevisionLabelsUnchanged':True,'copiedFullByteEqualImages':copied},indent=2)+'\n')
print('CATALOG190_READY',len(copied),472)
