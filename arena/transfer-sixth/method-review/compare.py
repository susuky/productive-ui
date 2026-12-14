from pathlib import Path
from math import dist
import json,contextlib,runpy,io
def data(p):return json.loads(Path(p).read_text())
exp=data('../private/expected.json')
ours=data('heat.json')
for key,test in [('original','H02'),('explicitReseedAfterCorrection','H07')]:
    actual={row['entry_id']:{'event':row['event_id'],'heat':row['heat'],'lane':row['lane'],'ticks':row['hundredths']} for row in ours[test]}
    assert actual==exp['heat'][key]
    print(test,len(actual),'rows agree')
def delta(step1,step2):
    a,b=ours[step1],ours[step2]
    return [(q['entry_id'],{k:(p[k],q[k]) for k in p if p[k]!=q[k]}) for p,q in zip(a,b) if p!=q]
for step1,step2 in [('H02','H03'),('H03','H04_H05afterUndo'),('H04_H05afterUndo','H05'),('H05','H06_H08_H09_H10afterUndo_H11'),('H06_H08_H09_H10afterUndo_H11','H10beforeUndo')]:
    print(step1,step2,delta(step1,step2))
shapes=data('geometry.json')
for key,test in [('original','L03'),('afterMove','L04'),('afterShape','L05')]:
    count=0;err=0.
    for page,rows in exp['label'][key].items():
        mine=shapes[test][page]
        for k,s in rows.items():
            assert s['outside']==(k in mine['outside'])
            touched=[p.split('/')[1] if p.split('/')[0]==k else p.split('/')[0] for p in mine['positiveAreaMM2'] if k in p.split('/')]
            assert set(touched)==set(s['overlap'])
            err=max(err,max(dist(p,q) for p,q in zip(s['corners'],mine['vertices'][k])))
            count+=1
    print(test,count,'stickers agree; largest vertex delta mm',err)
assert data('afterUndo.json')==exp['label']['finalProject']
mine=data('graph.json')
assert set(mine['nodes'])==set(exp['graph']['nodes'])
assert sorted(mine['edges'])==sorted(exp['graph']['edges'])
assert sorted(mine['adj']['east']['incoming'])==sorted(exp['graph']['eastIncoming'])
assert sorted(mine['adj']['east']['outgoing'])==sorted(exp['graph']['eastOutgoing'])
print('graph',len(mine['nodes']),len(mine['edges']),'East',mine['adj']['east'])
with contextlib.redirect_stdout(io.StringIO()): c=runpy.run_path('calculate.py')
for axis,v in [('y',85),('x',72)]:
    p=data('afterUndo.json')
    p['pages'][0]['stickers'][3][axis]=v
    g=c['geometry'](p)['night-front']
    a,b=[g['vertices'][i] for i in ['angle-a','angle-b']]
    width=[min(max(x[j] for x in a),max(x[j] for x in b))-max(min(x[j] for x in a),min(x[j] for x in b)) for j in (0,1)]
    print(axis,v,'real',g['positiveAreaMM2'],'bbox intersection extent',width)
for folder in sorted(Path().glob('label-sheet-*')):
    saved=data(folder/'old-on-root.json');expected=data('../inputs/label-sheet/product/sample.json')
    expected['pages'][1]['stickers'][4]['text']='Volunteer, 北側'
    assert saved==expected
    assert data(folder/'afterShape.json')==data('afterUndo.json')
    moved=data('../private/label-project.json');moved['pages'][0]['stickers'][1]['x']=90
    assert data(folder/'afterMove.json')==moved
    print(folder,'3 projects agree')
