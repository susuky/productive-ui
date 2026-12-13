import json,copy
from pathlib import Path
orig=json.load(open('../../original/sample.json'))
expected=copy.deepcopy(orig)
expected['pages'][0]['stickers'][1].update(x=111,y=16,text='Studio pass · team B')
out={}
for a in ['Q16','Q19','Q13','Q15']:
 before=json.load(open(a+'/work.json'))
 after=json.load(open(a+'/work-after-transfer.json'))
 out[a]={'fromSource':before['pages']==expected['pages'],'transfer':before['pages']==after['pages'],'counts':[len(p['stickers']) for p in after['pages']],'keys':list(before)}
 print(a,out[a])
Path('work-compare.json').write_text(json.dumps(out,indent=2)+'\n')
