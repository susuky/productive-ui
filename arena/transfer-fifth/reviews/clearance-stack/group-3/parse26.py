"""Read real downloads back independently of app code, keeping CSV / JSON / backup results separate."""
from decimal import Decimal as D
from pathlib import Path
import csv, json, sys, subprocess
root=Path(__file__).resolve().parent
source=root.parents[1]/'judging'
expected=json.loads((source/'clearance'/'assembly.json').read_text(),parse_float=D)
expected['dimensions'][3]['nominal']=190
def gap(book):
    low=nom=high=0
    widths={}
    for r in book['dimensions']:
        m=D(1) if r['unit']=='mm' else D('0.001')
        middle=r['direction']*r['nominal']*m
        a,b=sorted([r[k]*r['direction']*m for k in ['lower','upper']])
        nom+=middle
        low+=middle+a
        high+=middle+b
        widths[r['id']]=b-a
    return dict(gap_nominal_mm=nom,gap_min_mm=low,gap_max_mm=high),widths
def read_json(d):
    o=json.loads((root/d['file']).read_text(encoding='utf-8-sig'),parse_float=D)
    v=o.get('versions',[])
    b=o.get('current',o.get('assembly',o))
    observed={k:b[k] for k in ('name','id','dimensions')}
    equal=all(b[k]==expected[k] for k in ('name','id')) and len(b['dimensions'])==len(expected['dimensions']) and all(all(x[k]==y[k] for k in y) for x,y in zip(b['dimensions'],expected['dimensions']))
    return dict(matches=equal,observed=observed,calculated=gap(b),topLevel=list(o),versions=[(x.get('name'),gap(x.get('record',x.get('data')))[0]) for x in v])
def read_csv(d):
    with open(root/d['file'],encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f,strict=True))
    for row in rows:
        for k in ['direction','nominal','lower','upper','span_mm','gap_nominal_mm','gap_min_mm','gap_max_mm']:
            row[k]=D(row[k])
    values,widths=gap(expected)
    errors=[]
    for r in expected['dimensions']:
        match=[x for x in rows if x.get('id')==r['id']]
        if len(match)!=1:errors.append([r['id'],len(match)]);continue
        for k,v in dict(r,assemblyName=expected['name'],assemblyId=expected['id'],span_mm=widths[r['id']],**values).items():
            actual=match[0][k]
            if (abs(v-actual)>D('1e-9') if k.endswith('_mm') else v!=actual):errors.append([r['id'],k,v,actual])
    return dict(matches=not errors and len(rows)==5,errors=errors,rows=rows)
for run in sys.argv[1:]:
    for file in sorted((root/run).glob('Z26/1440/C06/trace.json')):
        downloads=json.loads(file.read_text())['downloads']
        output=[]
        for d in downloads:
            k=d['kind']
            f=str(root/d['file'])
            try:result=(read_csv if k=='csv' else read_json)(d)
            except Exception as e:result={'error':str(e)}
            if k!='archive':
                r=subprocess.run([sys.executable,'-B',str(source/'verify.py'),'clearance',f if k=='json' else '-',f if k=='csv' else '-'],text=True,capture_output=True)
                result['verify']=r.stdout+r.stderr
            output.append({**d,**result})
            print(d['file'],result.get('matches',result.get('error')),result.get('versions'),result.get('verify','').strip().replace('\n',' '))
        (file.parent/'readback.json').write_text(json.dumps(output,default=str,ensure_ascii=False,indent=2)+'\n')

