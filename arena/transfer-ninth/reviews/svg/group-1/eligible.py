from decisions import *
p=Path('observed-reviews.json')
v=get(p)
overrides=v['products']['Z24']['overrides']['1440x900']
first=Path('functional/Z24/1440x900');rescued=Path('supplement/Z24/1440x900')
for key in ['S11','S12']:
    decision=localized(rescued,key,get(rescued/'readback.json'))
    first_record={k:read(first/(k+'.txt')) for k in (['back','reopened','default','desk'] if key=='S11' else ['received','fork','sender-final'])}
    decision['firstAttempt']={'status':'blocked','reason':'S10 尚未復原，這趟輸入保留 X7。原生記錄、下載和交接各自符合當時實際作品。','text':first_record,'evidence':[str(first/n) for n in fnames[int(key[1:])-1]+['readback.json','activity.jsonl']]}
    decision['observation']='第一次沿用了含 X7 的作品。鍵盤啟動工具列 Undo 回到 S08 後，首次由已復原的 Desk 檢查。'+decision['observation']
    decision['evidence']+=decision['firstAttempt']['evidence']
    overrides[key]=decision
save(p,v)
report=compose(v)
for item in report['products']:
    print(item['alias'],[c['id'] for c in item['checks'] if c['status']!='passed'])
    for check in item['checks']:
        for row in check['designatedViewportObservations']:
            for e in row['evidence']:
                if not Path(e).is_file():print('absent',e)

