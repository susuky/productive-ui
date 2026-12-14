from pathlib import Path
import json
from collections import Counter
def sequence(path):
    log=[json.loads(line) for line in path.read_text().splitlines()]
    mini=[]
    n=0
    for item in log:
        t,k,*values=item
        if k=='key' and values[0]=='Tab':
            n+=1
            continue
        if k=='focus' or k=='wait':continue
        if n:mini.append(['Tab',n]);n=0
        if k=='tabTarget':
            f=values[0];mini.append(['target',f[2] or f[3] or f[5] or f[0]])
        elif k in ['touch','touchDrag','mouseDrag','click','type','key','open','download','screenshot','native selector','interruption','result','preview','workspace focus','reopening','handoff','S02 recovery','independent SVG only','tool','reviewer correction']:
            if k=='interruption':values=[values[0].splitlines()[0]]
            if k=='result':values=values[:2]
            if k=='tool':values=values[:1]
            mini.append([k,*values])
    out=dict(startedAt=log[0][0],endedAt=log[-1][0],eventCount=dict(Counter(e[0] for e in mini)),activity=mini)
    (path.parent/'replay.json').write_text(json.dumps(out,ensure_ascii=False)+'\n')
for path in Path('functional').glob('*/*x*/actions.jsonl'):sequence(path)
for path in Path('visual').glob('*/*x*/actions.jsonl'):sequence(path)
for path in Path('supplement').glob('*/actions.jsonl'):sequence(path)

