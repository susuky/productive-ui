from pathlib import Path
import json
REV=Path(__file__).resolve().parent
out={}
for alias in ['U04','U06']:
    search=json.loads((REV.parent.parent/alias/'evidence'/'search.json').read_text())
    trials=[]
    for t in search['trials']:
        raw=t['raw_response']
        results=t['results']
        positions=[raw.find('('+r['url']+')') for r in results]
        trials.append({'id':t['case_id'],'observed':t['observed_at'],'raw-characters':len(raw),'links':[(r['rank'],r['url']) for r in results],'positions':positions,'in-order':all(i>=0 for i in positions) and positions==sorted(positions),'rank-order':[r['rank'] for r in results]==list(range(1,len(results)+1)),'target-in-results':any('susuky.github.io/productive-ui/studies/frame-studio' in r['url'] for r in results)})
    out[alias]=trials
    print(alias,[(x['id'],len(x['links']),x['in-order'],x['rank-order'],x['target-in-results']) for x in trials])
(REV/'url-order.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))

