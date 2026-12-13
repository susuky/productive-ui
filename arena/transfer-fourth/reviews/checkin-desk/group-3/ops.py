from pathlib import Path
from PIL import Image
from collections import Counter
import json
def panel(target,sources):
    if not all(p.is_file() for p in sources):return
    imgs=[Image.open(p).convert('RGB') for p in sources]
    dst=Image.new('RGB',(sum(img.width+6 for img in imgs),max(img.height for img in imgs)+6),'#999999')
    x=3
    for img in imgs:
        dst.paste(img,(x,3));x+=img.width+6
    dst.save(target)
aliases=['V28','V19','V20','V21']
screens=['390x844','320x568','390x640','320x480']
for a in aliases:
    print(a)
    for size in ['1440x900']+screens:
        lines=[]
        for folder in ['round','reopen','receive']:
            f=Path(folder)/a/size/'actions.jsonl'
            if f.is_file():lines+=list(map(json.loads,f.read_text().splitlines()))
        steps=[len(i['steps']) for i in lines if i['action']=='tab']
        bad=[i for i in lines if i['action']=='first-key' and i.get('head','')!=i['received']]
        swipes=[]
        for i in lines:
            if i['action']=='outside':swipes.append(i['target'].split('name: ')[-1])
        errors=[i['error'][:80] for i in lines if i['action']=='failed']
        print(size, 'tab', sum(steps), steps[:4], 'tap',sum(i['action']=='tap' for i in lines),'key',sum(i['action']=='first-key' for i in lines),'bad',bad,'swipe',swipes,'err',errors)
    for name in ['received-first','received-editor','revised','undo-C114']:
        target=Path('panels')/(a+'-'+name+'.png')
        if not target.exists():panel(target,[Path('receive')/a/size/(name+'.png') for size in screens])
for folder in ['round','reopen','receive']:
    for name in ['sample-received-first','C109-search','undo-C109','reopened','received-first','received-editor','undo-C114']:
        target=Path('panels')/(folder+'-'+name+'.png')
        if not target.exists():panel(target,[Path(folder)/a/'320x480'/(name+'.png') for a in aliases])
