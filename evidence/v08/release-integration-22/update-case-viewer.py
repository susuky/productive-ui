from pathlib import Path
from datetime import datetime,timezone
import json,shutil
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/release-integration-22'
source=ROOT/'docs/cases/product-data.js'
old=source.read_text()
(OUT/'case-data-before.js').write_text(old)
data=json.loads(old.removeprefix('export const cases = ').strip().removesuffix(';'))
assets=ROOT/'docs/assets/daily-22-21';assets.mkdir(exist_ok=True)
for product in ['atlas','kanso']:
    case=next(c for c in data if c['id']==product)
    version=22 if product=='atlas' else 21
    previous=version-1
    new_views=[]
    for width,height,kind in [(1440,900,'desktop'),(320,568,'phone')]:
        ident=('workout' if product=='atlas' else 'canvas')+'-'+str(version)+'-'+kind
        for mode in ['before','after']:
            filename='pair-'+product+'-'+mode+'-'+str(width)+'x'+str(height)+'.png'
            shutil.copy2(ROOT/'evidence/v08/daily-cold-21-followup'/filename,assets/filename)
        new_views.append({
            'id':ident,'label':('Next set' if product=='atlas' else 'Native canvas')+' · '+str(width)+' × '+str(height)+' · '+str(version),
            'width':width,'height':height,
            'description':('Completed exercises use a compact summary; the next set stays above phone navigation.' if product=='atlas' else 'The same authored native scene remains in place while drawing tools own their scrolling.'),
            'before':'../assets/daily-22-21/pair-'+product+'-before-'+str(width)+'x'+str(height)+'.png',
            'after':'../assets/daily-22-21/pair-'+product+'-after-'+str(width)+'x'+str(height)+'.png',
            'beforeRevision':'Iteration '+str(previous)+' · frozen build',
            'afterRevision':'Iteration '+str(version)+' · deployed build',
            'note':'Same authored synthetic records, viewport, normal text and initial scroll. Enlarged-text actions, actual downloads and fresh readback are linked in the implementation report.'
        })
        case['defaultViews'][kind]=ident
    case['views']=new_views+case['views']
    case['report']='../reviews/v08/daily-cold-21-followup/handoff.md'
    case['afterCommit']='v0.8 iterations 1–'+str(version)+'; normal deployed service and frozen comparison builds'
    case['capture']='The latest pairs use the same authored synthetic records, viewport and scroll start in the frozen prior and candidate builds. Earlier pairs retain their own versions and capture conditions.'
    case['evidence']=[{'label':'Current implementation, real inputs and fresh readback','href':'../reviews/v08/daily-cold-21-followup/handoff.md'},{'label':'Current deployed frontend','href':'products/'+product+'/v08/iteration-'+str(version)+'/deployment.json'}]+case['evidence']
    if product=='atlas':
        case['changes']=['The next weight input moves from y493 to y397 at 320 × 568, above the bottom navigation.','Completed exercises use an expandable summary; activity timing and ordering use the existing actions.']+case['changes']
        case['checks']=['The same 52.5 × 12 set, a new 20.5 × 9 set, and an unsaved 22.5 × 7 set survive the recorded real-input, Undo, offline and fresh-login paths.']+case['checks']
        case['iteration']='Iteration 22 compacts the next-set flow. The source patch and normal service deployment are recorded separately.'
        case['review']='Review 21 froze an original 78/100 for iteration 21. Its event-by-event correction retracts the input-loss attribution; that historical score remains affected. Iteration 22 is awaiting its own independent verdict.'
    else:
        case['changes']=['The drawing toolbar owns horizontal scrolling; the native canvas remains at x0.','At 390 × 420 and doubled text, the tool band shrinks from 82 to 58 px.']+case['changes']
        case['checks']=['Actual enlarged-text entry, native object movement, download, fresh native import and a 680 × 290 PNG are retained. A short-screen edit reopens with seven native objects.']+case['checks']
        case['iteration']='Iteration 21 preserves the native canvas position while reaching enlarged drawing tools.'
        case['review']='Review 21 scored isolated iteration 20 at 86/100, with daily notes adoption Yes and world-class No. Iteration 21 is awaiting its own independent verdict.'
source.write_text('export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
p=ROOT/'docs/reviews/v08/README.md';s=p.read_text();needle='Implementations receive no replacement reviewer score.'
s=s.replace(needle,'[Atlas 22 and Kanso 21](daily-cold-21-followup/handoff.md) add matched daily-use repairs, actual source patches, fresh readback and normal-service deployment. '+needle,1);p.write_text(s)
p=ROOT/'docs/evidence/index.html';s=p.read_text();needle='Training Atlas and Kanso have successive iterations documenting the specific workflows repaired.'
s=s.replace(needle,'Training Atlas 22 and Kanso 21 are deployed with <a href="../reviews/v08/daily-cold-21-followup/handoff.md">matched captures, exact source changes and actual fresh readback</a>. Earlier iterations remain available.',1);p.write_text(s)
(OUT/'case-viewer-update.json').write_text(json.dumps({'updatedAt':datetime.now(timezone.utc).isoformat(),'defaultVersions':{'atlas':22,'kanso':21},'previousViewsRetained':True,'newMatchedScreenshots':8,'implementationAssignedScores':False},indent=2)+'\n')
print('CASE_VIEWER_CURRENT',[(c['id'],c['defaultViews']) for c in data if c['id'] in ['atlas','kanso']])
