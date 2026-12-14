from audit import *
fields=['S04–05','S08–09','S10','S11','S12']
def breakdown(path):
    d=path.parent;w=int(d.name.split('x')[0]);desktop=w==1440
    records=[json.loads(line) for line in read(path).splitlines()]
    phase='draw'
    breakdown={}
    for r in records:
        action=r['action']
        if action=='stage':phase={'S05':'S04–05','S04':'S04–05','S08':'S08–09','S09':'S08–09'}.get(r['notes'][0],r['notes'][0])
        if phase not in fields:continue
        b=breakdown.setdefault(phase,{'Tab':0,'otherKeys':0,'touch':0,'mouse':0,'menus':[],'downloads':0})
        if action=='key':b['Tab' if r['notes'][0]=='Tab' else 'otherKeys']+=1
        elif action=='activate':
            b['menus'].append(r['notes'][0])
            if not desktop:b['touch']+=1
        elif action=='tap' or (not desktop and action=='select'):b['touch']+=1
        elif action=='click':b['mouse']+=1
        elif action=='download':b['downloads']+=1
    desktopTag='Tab' if desktop else 'touch'
    main=[breakdown[x][desktopTag] for x in fields]
    print(d.parent.name,str(w),desktopTag,main,'other keys',[breakdown[x]['otherKeys'] for x in fields])
    save(d/'effort.json',breakdown)
if __name__=='__main__':
    for p in sorted(Path('functional').glob('*/*x*/activity.jsonl')):
        if (p.parent/'sender-final.txt').exists():breakdown(p)

