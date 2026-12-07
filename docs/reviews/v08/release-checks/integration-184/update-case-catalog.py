from pathlib import Path
import json, shutil, os, difflib
from datetime import datetime, timezone
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/release-checks/integration-184'
E=repo/'evidence/v08/release-checks/integration-184'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
source=repo/'docs/cases/product-data.js'
before=source.read_text()
items=json.loads(before.removeprefix('export const cases = ').strip().removesuffix(';'))
old=json.loads(json.dumps(items))
assert sum(len(p['views']) for p in items)==463
atlas=next(p for p in items if p['id']=='atlas')
kanso=next(p for p in items if p['id']=='kanso')
ap=repo/'docs/cases/products/training-atlas/v08/iteration-171'
kp=repo/'docs/cases/products/kanso/v08/iteration-165'
ap.mkdir(parents=True,exist_ok=True);kp.mkdir(parents=True,exist_ok=True)
ea=repo/'evidence/v08/release-checks/integration-171/final-layout-native'
ek=repo/'evidence/v08/kanso-evolution-165'
copied=[]
def copy(src,dst):
    data=src.read_bytes()
    assert not dst.exists()
    dst.write_bytes(data)
    assert dst.read_bytes()==data
    copied.append({'source':str(src.relative_to(repo)),'target':str(dst.relative_to(repo)),'bytes':len(data)})
new=[]
for width,height,scale,label in [(1440,960,1,'Desktop · complete session'),(1440,960,2,'Desktop · 2× text'),(390,480,1,'Short phone · complete session'),(390,480,2,'Short phone · 2× text'),(320,568,2,'Narrow phone · 2× text')]:
    suffix=f'{width}x{height}-{scale}x'
    for stage in ['before','after']:
        copy(ea/f'screenshots/{stage}-session-{suffix}.jpg',ap/f'{stage}-{suffix}.jpg')
    new.append({'id':f'atlas-integration171-{suffix}','label':label,'width':width,'height':height,'description':f'The same complete original cold161 native session before intentional editing, at {width}×{height} with '+('measured 2× text and finite line heights.' if scale==2 else 'normal text.'),'before':f'products/training-atlas/v08/iteration-171/before-{suffix}.jpg','after':f'products/training-atlas/v08/iteration-171/after-{suffix}.jpg','beforeRevision':'Actual integrated153, retained deployment157 frontend','afterRevision':'Actual deployed171 · index-Cbyd7Id6.js'})
atlas['views']=new+atlas['views']
atlas.update(report='products/training-atlas/v08/iteration-171/README.md',capture='Five new matched pairs preserve all 98 original records and both original attachments. All 463 preceding view objects and their source-version labels remain unchanged.',changes=['Bring the first set input 116.8125px earlier on a 320px phone with actual 2× text.','Keep the coach in the existing header, simplify the mobile Log entry, and restore keyboard focus after closing its dialog.','Preserve ordinary numeric Undo and Redo while background synchronization completes.'],checks=['Native weight 75→77.5 and repetitions 5→12 pass whole-field Undo, Redo, one Save and Reload on the deployed build.','Complete fresh-account restore preserves all 98 records, IDs, order, relationships and both original media files; intentional set edits and account-owner changes are fully recorded.','Ten matched frames have no horizontal document overflow; measured 2× fonts and finite line heights have zero uncovered nodes or multiplier mismatches. TypeScript, Vite and public deployed asset checks pass.'],kept='All original session and exercise content, 98 native records, two complete original media files, native restore format and the existing backend process.',iteration='Earlier set entry, stable native numeric editing and complete fresh restoration.',method='Both frozen frontends import the same complete cold161 archive through native restore. Every screenshot precedes the intentional numeric edits. All 97 other records, every field and both full media payloads are compared; a blank runtime performs a complete native restore and re-export.',review='Cold161 seals 86/100 for its operated Atlas153. Cold176 observations concern the earlier frozen index-B1pGGHqu.js candidate; its task was archived before report sealing. The deployed index-Cbyd7Id6.js has separate measured evidence and has no transferred independent score.',defaultViews={'desktop':new[0]['id'],'phone':new[3]['id']})
for filename,target in [('baseline-head-short-quick-2x.jpg','before-390x480-2x.jpg'),('final-capture-390x480-2x.jpg','after-390x480-2x.jpg')]:
    copy(ek/filename,kp/target)
kv={'id':'kanso-evolution165-capture-390x480-2x','label':'Quick capture · short phone · 2× text','width':390,'height':480,'description':'The same complete 204-character unfinished capture and destination, at 390×480 with measured 2× text; the complete text remains inside the native textarea.','before':'products/kanso/v08/iteration-165/before-390x480-2x.jpg','after':'products/kanso/v08/iteration-165/after-390x480-2x.jpg','beforeRevision':'Actual integrated155 quick capture','afterRevision':'Evolution165 · source integrated into deployed168'}
kanso['views']=[kv]+kanso['views']
kanso.update(report='products/kanso/v08/iteration-165/README.md',capture='One new matched 390×480 capture pair retains the complete 204-character draft and destination. All earlier manuscript and phone pairs remain available.',changes=['Give the destination a readable field beside Save and place the attachment action in the existing header.','Include unfinished capture text, its destination and original attachment in complete native workspace transfers.','Finish the existing queued draft write before collecting the native workspace export.'],checks=['At 390×480 and actual 2× text, the destination grows from 20.96875px to 222.984375px; the integrated 320px view retains 152.984375px.','The exact deployed168 source preserves the complete 204-character unfinished capture and 14,259-byte PNG through native ZIP, fresh restore and re-export.','Full comparisons retain all four original notes, four notebooks, nine version payloads and original media. The actual integrated build passes measured 2× phone, TypeScript, Vite and served-asset verification.'],kept='Complete manuscripts and versions, notebook hierarchy, original native files, unfinished capture text and its full attachment.',iteration='Readable short-phone capture and complete unfinished-work transfer.',method='The matched pair uses the original complete cold159 native workspace and 204-character unfinished capture. Integration168 separately verifies the exact actual source and a complete pending PNG. Every native field and full payload is compared; existing export-time, source-origin and attachment-path differences are recorded.',review='Independent cold169 seals 90/100 for deployed168: first impression 17/18, daily adoption No, sustained world-class No. Its recorded empty-page-link editing, offline capture and sync-feedback deductions remain public. Candidate177 is unfinished and contributes no replacement score.',defaultViews={'desktop':kanso['defaultViews']['desktop'],'phone':kv['id']})
atlas['evidence'].insert(0,{'label':'Deployed integration171 · full native proof','href':'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-171/final-report.md'})
kanso['evidence'].insert(0,{'label':'Deployed integration168 · capture and attachment proof','href':'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-168/README.md'})
# Every historical view object and its inherited revision labels remain identical.
for oldp,p in zip(old,items):
    assert p['beforeCommit']==oldp['beforeCommit'] and p['afterCommit']==oldp['afterCommit']
    assert p['views'][-len(oldp['views']):]==oldp['views']
assert sum(len(p['views']) for p in items)==469
after='export const cases = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n'
assert source.read_text()==before
(E/'product-data-before.js').write_text(before)
source.write_text(after)
(E/'product-data-after.js').write_text(after)
(D/'catalog.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/docs/cases/product-data.js',tofile='b/docs/cases/product-data.js')))
(E/'catalog-publication.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'beforeViews':463,'afterViews':469,'historicalViewObjectsUnchanged':True,'historicalDefaultRevisionLabelsUnchanged':True,'copiedFullByteEqualImages':copied,'currentReportPaths':[atlas['report'],kanso['report']]},indent=2)+'\n')
print(json.dumps({'views':469,'copiedImages':len(copied),'catalogBytes':len(after.encode()),'outcome':'pass'}))
