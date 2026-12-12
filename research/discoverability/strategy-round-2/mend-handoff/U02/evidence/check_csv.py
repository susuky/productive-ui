from pathlib import Path
import json,csv
expected=json.loads(Path('site/productive-ui/apps/mend/handover.json').read_text())
people={'p1':'Priya Shah','p2':'Tom Bennett','p3':'Marta Silva','p4':'Elliot Green'}
for file in ['evidence/worked-360.csv','evidence/worked-1366.csv']:
 rows=list(csv.reader(open(file,encoding='utf-8-sig')))
 assert rows[0]==['Date','Start','End','Session','Workbench','Volunteers','Notes','Overlaps']
 assert rows[1:]==[['2026-12-05',s['start'],s['end'],s['title'],s['station'],'; '.join(people[v] for v in s['volunteers']),s['notes'],''] for s in expected['sessions']]
 print(file,'PASS',len(rows)-1,'rows',len(rows[0]),'columns')
