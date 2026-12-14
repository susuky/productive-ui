import csv,json
from pathlib import Path
folder=Path('output/walk3')
orig=list(csv.DictReader(Path('input/entries.csv').open(newline='')))
meeting=json.loads((folder/'initial.json').read_text())
assert orig==meeting['original_entries']
for event,heats in [('E50',[[10,6,3,11,7,12],[8,2,4,9,1,5]]),('E100',[[None,None,6,14,None,None],[13,1,4,2,5,3]])]:
    rows=[e for e in meeting['entries'] if e['event_id']==event]
    actual=[[next((int(e['swimmer_id'][1:]) for e in rows if (e['heat'],e['lane'])==(h,l)),None) for l in range(1,7)] for h in (1,2)]
    print(event,'printed order',actual)
    assert actual==heats
data=json.loads((folder/'handoff.json').read_text())
export=list(csv.DictReader((folder/'sheet.csv').open(newline='')))
assert len(export)==len(data['entries'])==20
for e in data['entries']:
    row=next(r for r in export if r['entry_id']==e['entry_id'])
    for k,v in e.items(): assert row[k]==('' if v is None else str(v)),(e,k,v,row[k])
print('PASS native CSV all current fields and original entries')
pages=(folder/'sheets.txt').read_text().strip().split('\f')
assert len(pages)==2
for page,event in zip(pages,data['meet']['events']):
    assert all(t in page for t in [event['name'],'Heat 1','Heat 2','Riverside Club Meet'])
    for e in data['entries']:
        if e['event_id']==event['id']:
            line=next(line for line in page.splitlines() if e['swimmer_id'] in line)
            assert all(s in line for s in [e['name'],e['team'],e['seed_time'] or 'Unseeded'])
            if e['status']=='scratched': assert 'Scratched' in line
            else: assert line.strip().startswith(str(e['lane']))
print('PASS PDF two pages all swimmers, IDs, teams, times, lanes and displaced scratch')
