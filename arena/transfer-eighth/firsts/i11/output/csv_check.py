import csv,json,sys
from pathlib import Path
for prefix in sys.argv[1:]:
    for width in [1440,390,320]:
        base=Path('output')/f'{prefix}-{width}'
        with base.with_suffix('.json').open(encoding='utf8') as f:
            data=json.load(f)
        with base.with_suffix('.csv').open(encoding='utf8',newline='') as f:
            rows=list(csv.reader(f))
        expected=[['Loan ID','Member ID','Member','Asset tag','Tool','Borrowed','Due','Status','Returned','Note']]
        names={r['id']:r['name'] for r in data['members']+data['assets']}
        for loan in data['loans']:
            for i in loan['items']:
                returned=i['returnedOn']
                expected.append([loan['id'],loan['memberId'],names[loan['memberId']],i['assetId'],names[i['assetId']],
                    loan['borrowedOn'],loan['dueOn'],'Returned' if returned else 'On loan',returned or '',loan['note']])
        assert rows==expected
        print(width,len(rows)-1,'loan item rows match every field, including all notes, dates and original IDs.')
