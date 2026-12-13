import csv,json,subprocess
entries=list(csv.DictReader(open('input/entries.csv')))
for name in ['current','unassigned']:
    rows={r['entry_id']:r for r in csv.DictReader(open('output/'+name+'.csv'))}
    assert len(entries)==len(rows)==20
    for item in entries:
        current=rows[item['entry_id']]
        assert all(current[key]==item[key] for key in ('name','team','note','swimmer_id','event_id'))
        assert current['original_seed_time']==item['seed_time']
    ava=rows['E50-S001']
    if name=='current':
        assert (ava['status'],ava['heat'],ava['lane'])==('scratched','2','5')
    else: assert (ava['status'],ava['heat'],ava['lane'])==('unassigned','','')
    assert (rows['E50-S012']['heat'],rows['E50-S012']['lane'])==('2','5')
    print('PASS CSV parser',name, '20 records, names, teams, notes, original times, updated lane and status')
assert json.load(open('output/transfer.json'))['original']['entries']==entries
pages=subprocess.check_output(['pdftotext','-layout','output/sheets.pdf','-']).decode().strip().split('\f')
assert len(pages)==2
assert all(f'Event {num}' in page and all(f'Heat {h}' in page for h in [1,2]) for num,page in enumerate(pages,1))
print('PASS Transfer includes all original entries and the exported A4 PDF has one page per event, each with two heats')
