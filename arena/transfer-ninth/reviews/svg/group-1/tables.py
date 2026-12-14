from decisions import *
from itertools import combinations
def numbers(a,t):
    eff=get(Path('functional')/a/t/'effort.json')
    action='Tab' if t.startswith('1440') else 'touch'
    return [eff[z][action] for z in ['S04–05','S08–09','S10','S11','S12']]
def widths(a):
    return [round(get(Path('functional')/a/t/'readback.json')['svg']['first']['previewBounds']['width']) for t in sizes]
def count(tiers):
    out={}
    for i,rank in enumerate(tiers):
        for a in rank:
            out[a]=[sum(len(v) for v in tiers[i+1:]),len(rank)-1,sum(len(v) for v in tiers[:i]),0]
    return out
def ws(vals):return '／'.join(map(str,vals))
def details():
    for a in aliases:
        print(a,widths(a),[numbers(a,s) for s in sizes])
def show():
    results=get(Path('results.json'));visual=get(Path('visual.json'));rank=get(Path('rankings.json'))
    cnt=[count(x) for x in [visual['order'],rank['easeOrder'],rank['overallOrder']]]
    rows=[]
    for a in aliases:
        core=next(i for i in results['products'] if i['alias']==a)['checks'];nv=sum(1 for c in core for v in c['designatedViewportObservations'] if v['status']=='passed')
        rows.append('| '+' | '.join([a]+[ws(v[a]) for v in cnt]+[str(sum(int(c['status']=='passed') for c in core))+' / 12',str(nv)+' / 36',ws(widths(a)),ws(numbers(a,sizes[0])[:3]),ws(numbers(a,sizes[1])[:3]),ws(numbers(a,sizes[2])[:3])])+' |')
    section='\n'.join(rows)
    return section

