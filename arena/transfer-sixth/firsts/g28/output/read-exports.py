from pathlib import Path
import csv,json
root=Path('output/final')
def csvread(path):
    with open(path,newline='',encoding='utf-8') as f:return list(csv.DictReader(f))
source=csvread('input/entries.csv')
for view in ['1440x900','390x640','320x480']:
    exported=json.loads((root/f'{view}-riverside-2027-03-20-meet.json').read_text())
    assert exported['original_entries']==source and exported['meet']==json.loads(Path('input/meet.json').read_text())
    lines=csvread(root/f'{view}-riverside-2027-03-20-lanes.csv')
    data={r['entry_id']:r for r in exported['entries']}
    assert len(lines)==len(data)==len(source)==20
    assert len({r['entry_id'] for r in lines})==20
    for row in lines:
        current=data[row['entry_id']]
        original=next(e for e in source if e['entry_id']==row['entry_id'])
        assert row['original_seed_time']==original['seed_time']
        for k in ['event_id','name','team','note','swimmer_id']:assert row[k]==original[k]
        for k,v in current.items():assert row[k]==('' if v is None else str(v))
    print(view,'All 20 CSV rows agree with the native meet export, including commas, blank times, team, ID, prior lane, status and original clocks.')
    print(view,'All 20 original registrations and supplied meet metadata are present in the downloaded handoff.')

