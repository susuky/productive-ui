from pathlib import Path
from subprocess import check_output
import re,json,math,collections,itertools
def load(p):return json.loads(p.read_text())
def save(p,data):p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
def separated(a,b):
 for polygon in (a,b):
    for i,(x,y) in enumerate(polygon):
        vx,vy=polygon[i-1]
        project=lambda poly:[(u-x)*(vy-y)-(v-y)*(vx-x) for u,v in poly]
        if max(project(a))<=min(project(b)) or max(project(b))<=min(project(a)):return True
 return False
expected={'parallelogram':(4,2,7,5,35),'triangle':(2,5,8,3,24),'trapezoid':(3,2,6,4,24)}
def area_of_pieces(r):
    if r['tip'].startswith('Overlap.'):
        count=int(r['status'].split()[0])
        assert len(r['points'])==count+1
        assert r['areas'][-1] in r['areas'][:-1]
        return sum(r['areas'][:count])
    return r['total']
records=[];pdfs=[]
for p in sorted(Path('review/trial').glob('*/*/run.json')):
 d=p.parent;alias=d.parent.name;w=d.name;run=load(p);print(alias,w,run['errors'])
 for label,(left,top,width,height,value) in expected.items():
    items=[r for r in run['steps'] if isinstance(r,dict) and r['phase'].startswith(label+'-')]
    if not items:continue
    row={r['phase'].split('-')[1]:r for r in items}
    if 'solved' not in row:continue
    target=row['solved'];ps=target['points']
    checks=dict(invariant=all(area_of_pieces(r)==value for r in items),inBox=all(left<=x<=left+width and top<=y<=top+height for poly in ps for x,y in poly),distinct=all(separated(a,b) for a,b in itertools.combinations(ps,2)),solved='Correct!' in target['reply'] and 'Rectangle complete' in target['status'],restored=all(k in row and all(target[v]==row[k][v] for v in ('points','note','guess','status')) for k in ['reload','transfer']),undo='undo' in row and target['points']!=row['undo']['points'])
    r=dict(alias=alias,width=w,shape=label,check=checks,total=target['total'],parts=target['areas'],observations=len(items),where=str(p));records.append(r)
    if not all(checks.values()):print('shape failure',r)
    for f in sorted((d/label).glob('*.pdf')):
        text=check_output(['pdftotext','-layout',str(f),'-'],text=True)
        info=check_output(['pdfinfo',str(f)],text=True);f.with_suffix('.txt').write_text(text)
        pages=int(re.search('Pages: +([0-9]+)',info)[1]);pagesize=re.search('Page size: +([^\n]+)',info)[1]
        role='question' if 'question' in f.name else 'solution' if 'solution' in f.name else 'student'
        ok={'question':'Area ____' in text and 'Worked solution' not in text and ' = ' not in text,'solution':f'{width} × {height} = {value} square units' in text and 'Worked solution' in text,'student':'Same pieces' in text and f'My answer: {value}' in text}[role]
        r=dict(path=str(f),role=role,pages=pages,pagesize=pagesize,correct=ok and label.title() in text);pdfs.append(r)
        if not r['correct'] or pages!=1:print('PDF check',r)
save(Path('review/checked-constructions.json'),records);save(Path('review/checked-pdfs.json'),pdfs)
print(len(records),'constructions',len(pdfs),'pdfs',collections.Counter((r['role'],r['pages']) for r in pdfs))

