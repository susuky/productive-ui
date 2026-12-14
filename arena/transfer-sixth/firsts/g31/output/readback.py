import csv,json,subprocess
from pathlib import Path
orig=list(csv.DictReader(open('input/entries.csv')))
for w in (320,390,1440):
    base='output/final-'+str(w)+'-'
    meet=json.load(open(base+'meet.json'))
    assert orig==meet['originalEntries']
    data=list(csv.DictReader(open(base+'entries.csv')))
    assert len(data)==20
    for v,e,o in zip(data,meet['entries'],orig):
        assert {k:v[k] for k in e}=={k:str(a) if a!=None else '' for k,a in e.items()}
        assert v['original_seed_time']==o['seed_time']
        assert v['original_status']==o['status']
    print(w,'independent CSV reader found 20 rows with matching IDs, teams, names, notes, times, prior and current lanes, statuses and originals')
    for file in ['sheets','scratch']:
        path=base+file+'.pdf'
        text=subprocess.check_output(['pdftotext','-layout',path,'-']).decode()
        assert text.count('Riverside Club Meet')==2 and text.count('Scratched')==1 and text.count('S007')==1 and text.count('S001')==2
        assert text.count('North, Masters')==2 and text.count('Heat 1')==2 and text.count('Heat 2')==2
        assert 'S014' in text and text.count('Unseeded')==2
        print(w,file,'independent PDF text readback passed')
