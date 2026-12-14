from pathlib import Path
import csv,json,math,copy,itertools
root=Path('..')
def dump(name,v):
    Path(name+'.json').write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
config=json.loads((root/'inputs/heat-sheet/meet.json').read_text())
with (root/'inputs/heat-sheet/entries.csv').open(newline='') as f:
    original={row['entry_id']:row for row in csv.DictReader(f)}
def time100(v):
    if not v:return None
    minute,other=v.split(':'); second,fraction=other.split('.')
    return int(minute)*6000+int(second)*100+int(fraction)
def seed(people):
    result={}
    for event in config['events']:
        event_rows=sorted((key for key,row in people.items() if row['event_id']==event['id']), key=lambda k:((time100(people[k]['seed_time']) if people[k]['seed_time'] else math.inf),k))
        for n,k in enumerate(event_rows):
            result[k]={'heat':math.ceil(len(event_rows)/config['lanes'])-n//config['lanes'],'lane':config['lane_priority'][n%config['lanes']]}
    return result
def rows(people,positions):
    return [{**people[k],**positions[k],'hundredths':time100(people[k]['seed_time'])} for k in people]
def display(data):
    for event in config['events']:
        for heat in sorted(set(r['heat'] for r in data if r['event_id']==event['id'])):
            slots={r['lane']:r['swimmer_id']+('*' if r['status']=='scratched' else '') for r in data if r['event_id']==event['id'] and r['heat']==heat}
            print(event['id'],heat,*[slots.get(n,'—') for n in range(1,7)])
base=seed(original)
changed=copy.deepcopy(original)
changed['E50-S007']['seed_time']='00:31.86'
corrected=rows(changed,base)
reseed=rows(changed,seed(changed))
changed['E50-S001']['status']='scratched'
before_swap=rows(changed,base)
new=base.copy()
a,b='E50-S003','E50-S011'
new[a],new[b]=base[b],base[a]
swapped=rows(changed,new)
changed['E100-S001']['seed_time']='01:12.31'
final=rows(changed,new)
changed['E50-S003']['seed_time']='00:34.21'
receipt=rows(changed,new)
timeline={'H02':rows(original,base),'H03':corrected,'H04_H05afterUndo':before_swap,'H05':swapped,'H06_H08_H09_H10afterUndo_H11':final,'H07':reseed,'H10beforeUndo':receipt}
for step in ['H02','H06_H08_H09_H10afterUndo_H11','H07']:
    print(step);display(timeline[step])
print('Same name:',[(r['entry_id'],r['team'],r['hundredths'],r['status']) for r in final if r['name']=='Ava Chen'])
dump('heat',timeline)
# Vertical cross-section quadrature. The common height is affine between
# consecutive projected vertices or edge crossings, so midpoint is exact.
def corners(r):
    w=r['width']/2; h=r['height']/2
    center=complex(r['x']+w,r['y']+h)
    a=math.radians(r['rotation'])
    turn=complex(math.cos(a),math.sin(a))
    return [center+z*turn for z in (complex(-w,-h),complex(w,-h),complex(w,h),complex(-w,h))]
def sides(poly):
    segs=[]
    for p,q in zip(poly,poly[1:]+poly[:1]):
        if abs(q.real-p.real)<1e-10:continue
        m=(q.imag-p.imag)/(q.real-p.real)
        segs.append((min(p.real,q.real),max(p.real,q.real),m,p.imag-m*p.real))
    return segs
def intersection_area(p,q):
    section1=sides(p); section2=sides(q)
    cuts=set(v.real for v in p+q)
    for (a,b,m,c),(x,y,n,d) in itertools.product(section1,section2):
        if abs(m-n)>1e-10:
            u=(d-c)/(m-n)
            if max(a,x)<u<min(b,y):cuts.add(u)
    area=0
    for l,r in itertools.pairwise(sorted(cuts)):
        h=(l+r)/2
        ranges=[sorted(m*h+b for x,y,m,b in s if x<h<y) for s in (section1,section2)]
        if all(len(z)==2 for z in ranges):
            area+=(r-l)*max(0,min(z[1] for z in ranges)-max(z[0] for z in ranges))
    return area
def geometry(project):
    out={}
    for page in project['pages']:
        pts={s['id']:corners(s) for s in page['stickers']}
        areas={k+'/'+j:round(intersection_area(pts[k],pts[j]),9) for k,j in itertools.combinations(pts.keys(),2)}
        out[page['id']]={'positiveAreaMM2':{k:a for k,a in areas.items() if a>0},'outside':[k for k,v in pts.items() if any(not(5<=z.real<=205 and 5<=z.imag<=292) for z in v)], 'allAreasMM2':areas, 'vertices':{k:[[z.real,z.imag] for z in v] for k,v in pts.items()}}
    return out
project=json.loads((root/'private/label-project.json').read_text())
items={s['id']:s for s in project['pages'][0]['stickers']}
tests={'L03':geometry(project)}
for name,key,change in [('L04','ticket-b',dict(x=90)),('L05-rotate','angle-b',dict(rotation=35)),('L05-width','angle-b',dict(width=44.5)),('L05','angle-b',dict(height=23.25)),('L10','angle-b',dict(x=64.25)),('L10-undo','angle-b',dict(x=64))]:
    items[key].update(**change)
    tests[name]=geometry(project)
for step,t in tests.items():
    print(step,t['night-front']['positiveAreaMM2'],t['night-front']['outside'],t['night-front']['allAreasMM2']['touch-a/touch-b'])
dump('geometry',tests);dump('afterUndo',project)
import re
dot=(root/'private/graph-review.dot').read_text()
nodes=dict(re.findall(r'^  (\w+) \[label="(.+?)"\];',dot,re.MULTILINE))
edges=re.findall(r'^  (\w+) -> (\w+)',dot,re.MULTILINE)
adj={k:dict(incoming=[a for a,b in edges if b==k],outgoing=[b for a,b in edges if a==k]) for k in nodes}
print(nodes,len(edges),adj['east'],adj['west'])
dump('graph',dict(nodes=nodes,edges=edges,adj=adj))
