from pathlib import Path
import json
import xml.etree.ElementTree as E
root=Path(__file__).resolve().parent
d=root/'svg-full'
rows=[]
for f in sorted(d.glob('*/*.svg')):
    actual=[''.join(el.itertext()) for el in E.parse(f).iter('{http://www.w3.org/2000/svg}text')]
    native=f.with_suffix('.txt').read_text().splitlines()
    expected=(d/'original'/f.with_suffix('.txt').name.replace('S10-tab','S10-first')).read_text().splitlines()
    rows.append(dict(file=str(f.relative_to(root)),svgRows=len(actual),matchesNative=actual==native,matchesOriginalIntent=actual==expected,changedRows=[i+1 for i in range(len(expected)) if actual[i:i+1]!=expected[i:i+1]],row5=actual[4],expected5=expected[4]))
out={'files':len(rows),'matchesNative':sum(i['matchesNative'] for i in rows),'differsFromStarterIntent':[i for i in rows if not i['matchesOriginalIntent']],'records':rows}
(root/'svg-full-readback.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print({k:v for k,v in out.items() if k!='records'})
