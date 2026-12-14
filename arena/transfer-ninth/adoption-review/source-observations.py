from pathlib import Path
import json
from collections import Counter,defaultdict
here=Path(__file__).resolve().parent
root=here.parent
io=lambda f:json.loads(f.read_text())
records=io(root/'identity-reveal.json')
runs=root.parent.parent/'.artifacts/joint-iteration/transfer-ninth/runs'
tasks={k:(root/'inputs'/k/'TASK.md').read_text().strip() for k in ['warp','translate','svg']}
guides={k:(root/'guides'/k/'GUIDE.md').read_text() for k in ['candidate','release','oil-ui']}
sessions=[];sources=[];links=Counter();combined=defaultdict(Counter)
for r in records:
    n,t,alias=r['repetition'],r['task'],r['alias'];run=runs/r['id']
    g=run/'guide/SKILL.md'
    actual=next((k for k,v in guides.items() if v==g.read_text()),'different') if g.exists() else 'no-skill'
    inputTask=next((k for k,v in tasks.items() if v==(run/'input/TASK.md').read_text().strip()),'different')
    d=io(run/'delivery.json')
    src=io(root/'firsts'/r['id']/'delivery.json')
    clocks=all(src[k]==d[k] for k in ['startedAt','endedAt','observedWorkingSeconds','observedQueueSeconds'])
    sources.append(dict(id=r['id'],alias=alias,wave=r['wave'],repetition=n,position=r['position'],assignedCondition=r['condition'],deployedGuide=actual,assignedTask=t,providedTask=inputTask,deliveryTimesMatch=clocks))
    folder=root/'reviews'/t/f'group-{n}'
    raw=next(x for x in io(folder/'results.json')['products'] if x['alias']==alias)
    for c in raw['checks']:
        combined[r['condition']]['core.'+c['status'].replace('passed','pass').replace('failed','fail')]+=1
        for o in c['designatedViewportObservations']:
            combined[r['condition']]['size.'+o['status'].replace('passed','pass').replace('failed','fail')]+=1
            for path in o.get('evidence',[]):
                if not (folder/path).exists():
                    links[str(folder.relative_to(root))+'/'+path]+=1
    for p in sorted((folder/'visual'/alias).glob('*/observed.json')):
        data=io(p)
        for x in data['steps']:
            vp=x.get('actualViewport',x.get('viewport',data.get('actualViewport')))
            w,h=vp.get('innerWidth',vp.get('width')),vp.get('innerHeight',vp.get('height'))
            if p.parent.name!=str(w)+'x'+str(h) or vp.get('scale')!=1:
                sessions.append(dict(alias=alias,task=t,repetition=n,step=x['step'],configured=p.parent.name,width=w,height=h,scale=vp.get('scale'),source=str(p.relative_to(root))))
result=dict(sourceMatches=sum(r['providedTask']==r['assignedTask'] and r['deployedGuide']==r['assignedCondition'] and r['deliveryTimesMatch'] for r in sources),sources=sources,aggregateStatuses=combined,missingInArchiveByOriginalRef=links,actualViewportDiffers=sessions)
(here/'source-observations.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(result['sourceMatches'],combined,links,Counter((x['step'],x['task'],x['configured']) for x in sessions))
print([x for x in sources if x['providedTask']!=x['assignedTask'] or x['deployedGuide']!=x['assignedCondition']or not x['deliveryTimesMatch']][:3])
