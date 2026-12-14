from pathlib import Path
import csv, json, copy, re, sys
from collections import Counter
root=Path(__file__).parent
def read(p):return json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
aliases=['Y35','Y13','Y10','Y20']
fields=['id','scene','department','number','trigger','action','note']
source=read('Y35/show.json')
correction=dict(trigger='Door closes — after 2 beats',action='Side light to 47%',note='Après la porte, wait.\n再等兩拍。')
def expected(version,n,calls,typed=None):
    v=copy.deepcopy({key:source[key] for key in ['show','cues','nextCueId','calledCueIds']})
    ids=[c['id'] for c in v['cues']]
    v['nextCueId']=ids[n-1]
    v['calledCueIds']=[ids[j-1] for j in calls]
    if version=='mobile':
        v['cues'][5]['trigger']=correction['trigger']
    if version in ['edited','moved']:
        v['cues'][5].update(correction)
    if version=='moved':
        pos=v['cues'].pop(7)
        v['cues'].insert(5,pos)
    if typed is not None:
        note=v['cues'][8]['note']
        v['cues'][8]['note']=note[0]+' '+typed+note[1:]
    return v
h=expected('moved',7,[1,2,6])
def compare_rows(rows,correct):
    diffs=[]
    if len(rows)!=len(correct):diffs.append(['count',len(rows),len(correct)])
    for i,(r,c) in enumerate(zip(rows,correct)):
        for k in fields:
            if r.get(k)!=c[k]:diffs.append([i+1,k,r.get(k),c[k]])
    return diffs
def compare_file(d,filename,model):
    data=read(d/(filename+'.json'))
    diffs=compare_rows(data['cues'],model['cues'])
    for k in ['show','nextCueId','calledCueIds']:
        if data[k]!=model[k]:diffs.append([k,data[k],model[k]])
    return dict(file=filename+'.json',rows=len(data['cues']),order=[x['id'] for x in data['cues']],nextCueId=data['nextCueId'],calledCueIds=data['calledCueIds'],differences=diffs)
def actions(d):
    logs=read(d/'actions.json')
    events=[];audit=False
    for _,kind,*data in logs:
        if kind=='audit-begin':audit=True
        elif kind=='audit-end':audit=False
        elif not audit and kind in ['click','tap','press','replace','input','download','dialog']:events.append([kind]+data)
    return dict(counts=dict(Counter(i[0] for i in events)),events=events)
def editedfields(x):
    return {k.lower():v for k,v in x['fields'].items()}
for n in aliases:
    for wh in ['1440x900','390x640','320x480']:
        d=root/'core'/n/wh
        o=read(d/'observed.json')
        obs={i['state']:i for i in o['steps']}
        details=dict(alias=n,viewport=wh,fromInput='show.json',originalCuesMatch=read(n+'/show.json')['cues']==source['cues'],modelHMatches=read('judging/expected-H.json')==h,parsed={},observations={},interruption=o.get('interruptions',[]),actions=actions(d))
        states=details['parsed']
        state=details['observations']
        def files(seq,model):
            for fn in seq.split():states[fn]=compare_file(d,fn,model)
        if wh=='1440x900':
            typed=' ' if n=='Y13' else 'g'
            files('S0',expected('s0',1,[]))
            files('two two-again cleared',expected('s0',3,[1,2]))
            files('undo-first-pair',expected('s0',2,[1]))
            files('edited',expected('edited',3,[1,2]))
            files('moved',expected('moved',3,[1,2]))
            files('selected reopen-undo receiver-undo',expected('moved',6,[1,2]))
            files('H reopened restored handoff received',h)
            files('key-two',expected('moved',9,[1,2,6,7]))
            files('note-saved continued',expected('moved',9,[1,2,6,7],typed))
            with (d/'ordered.csv').open('r',encoding='utf-8-sig',newline='') as f:
                reader=csv.DictReader(f)
                rows=list(reader)
                states['csv']=dict(file='ordered.csv',header=reader.fieldnames,rows=len(rows),order=[x.get('id') for x in rows],differences=compare_rows(rows,h['cues']))
            state['originalRows']=len([line for line in obs['S0']['controls'] if re.search('Edit / move |Edit (and|or) move ',line) and ('C-' in line or (n=='Y35' and re.search('^BUTTON submit Edit / move (LX|SND|FLY)',line)))])
            state['identify']=[dict(id=x['id'],head=[v for v in x['heading'].splitlines()[:3] if v not in ['Trigger','Move to']],values=editedfields(x)) for x in obs['identify']['found']]
            state['eachTextReachable']=all(c['trigger'] in obs['S0']['rendered'] and c['action'] in obs['S0']['rendered'] for c in source['cues'])
            state['filter']=[obs[key]['filter'] for key in ['filter','filtered-H']]
            state['matching']=editedfields(obs['cleared']['matching'])
            state['edit']=editedfields(obs['edited']['check'])
            state['readable']=all(x in obs['selected']['rendered'] for x in [correction['trigger'],correction['action'],*correction['note'].splitlines()])
            state['csvSearch']=obs['filtered-CSV']['search']
            state['shortcut']=obs['key-one']['key']
            state['1stGO']=obs['key-one']['rendered'][:212]
            state['typed']={k:obs['typing'][k] for k in ['focused','before','afterSpace','afterShortcut']}
            state['reopenedNote']=editedfields(obs['continued']['inspect'])['note']
        else:
            files('phone-handoff',expected('mobile',7,[1,6]))
            files('continued',expected('mobile',8,[1,6,7]))
            state['controls']={key:obs[step][key] for step,key in [('S0','go'),('undo','undo'),('edit','rowEdit'),('edit','field'),('edit','save')]}
            state['visibleMatches']={key:source['cues'][idx-1]['trigger'] in obs[key]['rendered'] for key,idx in [('S0',1),('first',2),('two',3),('undo',2),('phone-handoff',7),('received',7),('continued',8)]}
            state['correction']=correction['trigger'] in obs['selected']['rendered']
        bad={k:v['differences'] for k,v in states.items() if v['differences']}
        write(d/'comparison-output.json',details)
        print(n,wh,'input',details['originalCuesMatch'],'H',details['modelHMatches'],'diffs',bad,'counts',details['actions']['counts'],'interruptions',len(details['interruption']))
        if wh=='1440x900':print({k:v for k,v in state.items() if k not in ['matching','1stGO','filter','reopenedNote']},'filter',[(e['value'],e['matchingNumber'],e['hiddenExample']) for e in state['filter']])
        else:print(state)

