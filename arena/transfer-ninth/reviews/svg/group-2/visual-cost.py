from pathlib import Path
import json
def cost(events):
    labels=[e[1] for e in events]; keys=[e[2] for e in events if e[1]=='key']; taps=[e[2:] for e in events if e[1]=='touch']
    return dict(touches=taps,taps=len(taps),tab=keys.count('Tab'),shiftTab=keys.count('Shift+Tab'),enter=keys.count('Enter'),actions=keys)
rows=[]
for alias in ['Z02','Z31','Z15','Z26']:
    for size in ['1440x900','390x640','320x480']:
        path=Path(f'visual/{alias}/{size}/actions.jsonl')
        records=[json.loads(line) for line in path.read_text().splitlines()]
        start=max(i for i,e in enumerate(records) if e[1:]==['screenshot','SV1'])
        middle,end=[i for i,e in enumerate(records) if e[1]=='download']
        one=cost(records[start+1:middle]);two=cost(records[middle+1:end])
        rows.append(dict(alias=alias,viewport=size,first=one,next=two))
        print(alias,size,'first',one['taps'],one['tab'],one['enter'],'next',two['taps'],two['tab'],two['enter'],[e for e in two['actions'] if e not in ['Tab','Enter']])
Path('visual-actions.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')

