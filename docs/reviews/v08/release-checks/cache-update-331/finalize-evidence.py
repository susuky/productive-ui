from pathlib import Path
import json
from datetime import datetime, timezone

repo = Path(__file__).resolve().parents[5]
evidence = repo/'evidence/v08/release-checks/cache-update-331'
before = json.loads((evidence/'cache-before.json').read_text())
cold = json.loads((evidence/'whole-cold-final.json').read_text())
fixtures = repo/'docs/reviews/v08/ordinary-refinement-309/reviewer-inputs'
files = {'stillwork':'stillwork-workspace.json','borrowed':'borrowed-all.json','morrow':'morrow-workspace.json','manri':'manri-tracking.json','frame':'frame-all.json','bookshop':'bookshop-all.json'}

def differences(a,b,p=''):
    if p == '/exportedAt': return []
    if isinstance(a,dict) and isinstance(b,dict):
        out=[]
        for k in sorted(a.keys()|b.keys()):
            q=p+'/'+k
            if k not in a: out.append({'path':q,'kind':'added'})
            elif k not in b: out.append({'path':q,'kind':'missing'})
            else: out.extend(differences(a[k],b[k],q))
        return out
    if isinstance(a,list) and isinstance(b,list):
        out=[]
        if len(a)!=len(b): out.append({'path':p,'kind':'length','before':len(a),'after':len(b)})
        for i,(x,y) in enumerate(zip(a,b)): out.extend(differences(x,y,p+'/'+str(i)))
        return out
    return [] if a==b else [{'path':p,'kind':'value','beforeType':type(a).__name__,'afterType':type(b).__name__}]

products=[]
for final in cold['products']:
    product=final['product']
    old=next(x for x in before if x['product']==product)
    source=json.loads((fixtures/files[product]).read_text())
    original=json.loads(Path(old['native']['filePath']).read_text())
    restored=json.loads(Path(final['native']['filePath']).read_text())
    products.append({'product':product,'inputFile':str(fixtures/files[product]),'beforeNativeFile':old['native']['filePath'],'finalNativeFile':final['native']['filePath'],'inputToPublishedBeforeDifferences':differences(source,original),'publishedBeforeToFinalColdDifferences':differences(original,restored),'currentRuntime':final['allLoadedSourcesCurrent'],'coldFromServiceWorker':final['firstNavigation']['fromServiceWorker'],'realNetworkRequestFailed':final['noStore']['failed']})
(evidence/'complete-before-after-comparison.json').write_text(json.dumps(products,ensure_ascii=False,indent=2)+'\n')
quality=[]
for phase in ('quality-complete-source-first','quality-after','quality-final'):
    report=json.loads((evidence/phase/'quality-checks.json').read_text())
    app=[x for x in report['observations'] if x.get('scene')]
    quality.append({'phase':phase,'passed':sum(x['status']=='passed' for x in report['checks']),'failed':sum(x['status']!='passed' for x in report['checks']),'observedAppStates':len(app),'appFindings':[{'scene':x['scene'],'state':x.get('state'),'viewport':x.get('viewport'),'findings':x['findings']} for x in app if x.get('findings')]})
first=evidence/'contrast-first-aggregation-includes-auditor-fixture.json'
if first.exists(): first.rename(evidence/'contrast-first-aggregation-all-findings.json')
(evidence/'contrast-comparison.json').write_text(json.dumps({'phases':quality,'note':'The color-only pass clears contrast findings and still reports two small-text observations. The final pass raises those two actual labels from 11.2px to 12px. Complete first reports and the original aggregation remain available.'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'products':[{'product':x['product'],'inputDifferences':len(x['inputToPublishedBeforeDifferences']),'upgradeAndColdDifferences':len(x['publishedBeforeToFinalColdDifferences'])} for x in products],'quality':[{'phase':x['phase'],'passed':x['passed'],'failed':x['failed'],'appStatesWithFindings':len(x['appFindings'])} for x in quality]},ensure_ascii=False,indent=2))
