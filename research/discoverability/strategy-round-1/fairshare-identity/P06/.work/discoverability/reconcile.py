from decimal import Decimal as D
import csv,json,io
from pathlib import Path
dir=Path('.work/discoverability')
site=Path('site/productive-ui/apps/fairshare')
output=[]
for stage in ['before','after']:
    data=json.loads((dir/(stage+'-replay.json')).read_text())
    for screen in data['screens']:
        if not screen['js']: continue
        for key,fixture in [('csv','sample.json'),('feeCsv','service.json')]:
            bill=json.loads((site/fixture).read_text())
            reader=csv.reader(io.StringIO(screen[key].lstrip('\ufeff')))
            header=next(reader)
            assert header[3:]==bill['people']
            lines=[[D(v) for v in row[2:]] for row in reader]
            assert all(sum(row[1:])==row[0] for row in lines)
            for col in zip(*lines):
                assert sum(col[:-3])==col[-3] and col[-3]+col[-2]==col[-1]
            assert lines[-1][0]*100==bill['expected']
            assert [row[0]*100 for row in lines[:-3]]==[item['amount'] for item in bill['items']]
            assert -lines[-2][0]*100==bill['discount']
            output.append(dict(stage=stage,width=screen['width'],input=fixture,rows=len(lines),columns=len(header)-2,totals=list(map(str,lines[-1]))))
print(len(output),'exports',sum(t['rows'] for t in output),'rows')
(dir/'reconciliation.json').write_text(json.dumps(output,indent=2))
