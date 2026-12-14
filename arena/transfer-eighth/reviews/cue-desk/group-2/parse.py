import csv,json,copy,re
from pathlib import Path
from collections import Counter
def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))
def save(f,data):
    Path(f).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
source=read('../../original/show.json')
def cid(n):
    return f'C-{n:03}'
def edit(mode):
    cues=copy.deepcopy(source['cues'])
    if mode!='S0':
        cues[5]['trigger']='Door closes — after 2 beats'
    if mode not in ['S0','phone']:
        cues[5].update(action='Side light to 47%',note='Après la porte, wait.\n再等兩拍。')
    if mode in ['moved','saved']:
        cues.insert(5,cues.pop(7))
    if mode=='saved':
        cues[8]['note']+=' g'
    return cues
states={
    'S0':(1,[],'S0'),'undo-2':(2,[1],'S0'),
    **{k:(3,[1,2],'S0') for k in ('S2','S2-recalled','S2-cleared')},
    'edited':(3,[1,2],'edited'),'moved':(3,[1,2],'moved'),
    **{k:(6,[1,2],'moved') for k in ('selected','undo-H','undo-received')},
    **{k:(7,[1,2,6],'moved') for k in ('H','reopened','H-recalled','transfer','received')},
    'keyboard':(9,[1,2,6,7],'moved'),
    'saved':(9,[1,2,6,7],'saved'),'continued':(9,[1,2,6,7],'saved'),
    'phone-transfer':(7,[1,6],'phone'),'phone-continued':(8,[1,6,7],'phone')
}
def compare_rows(rows,expected):
    diffs=[]
    if len(rows)!=len(expected):
        diffs.append(['count',len(rows),len(expected)])
    for i,(row,cue) in enumerate(zip(rows,expected),1):
        for field,v in cue.items():
            if row.get(field)!=v:
                diffs.append([i,field,row.get(field),v])
    return diffs
def parse_file(f,tag):
    actual=read(f)
    next_n,called,mode=states[tag]
    diffs=compare_rows(actual['cues'],edit(mode))
    if actual.get('nextCueId')!=cid(next_n):
        diffs.append(['nextCueId',actual.get('nextCueId'),cid(next_n)])
    if sorted(actual.get('calledCueIds',[]))!=list(map(cid,called)):
        diffs.append(['calledCueIds',actual.get('calledCueIds'),list(map(cid,called))])
    if actual.get('show')!=source['show']:
        diffs.append(['show',actual.get('show'),source['show']])
    return dict(count=len(actual['cues']),nextCueId=actual.get('nextCueId'),calledCueIds=actual.get('calledCueIds'),positions6to9=[c['id'] for c in actual['cues'][5:9]],historyLength=len(actual.get('history',[])),differences=diffs)
def parse_csv(f):
    with f.open(encoding='utf-8-sig',newline='') as stream:
        reader=csv.DictReader(stream)
        rows=[{key.lower().strip():value for key,value in row.items()} for row in reader]
    return dict(headers=reader.fieldnames,count=len(rows),orderedIds=[r.get('id') for r in rows],departments=dict(Counter(r.get('department') for r in rows)),corrected=rows[6],decimal=rows[17],differences=compare_rows(rows,edit('moved')))
def editor_diff(r):
    errs=[]
    for i,(record,cue,button) in enumerate(zip(r['editors'],source['cues'],r['editorLabels']),1):
        label=cue['department']+' '+cue['number']
        if label not in button: errs.append(['button',i,button,label])
        for k in ('id','trigger','action','note'):
            if record.get(k)!=cue[k]:
                errs.append([i,k,record.get(k),cue[k]])
    return errs
def cost(actions):
    return dict(Counter(a[0] for a in actions))
def report(alias,size):
    folder=Path('core')/alias/size
    if not (folder/'journey.json').exists(): return
    j=read(folder/'journey.json')
    r=j['records']
    out={'alias':alias,'size':size,'exports':{},'actionCounts':cost(j['actions']),'issues':[]}
    for row in r:
        for item in row['marks']:
            f=folder/(item['key']+'.json')
            if f.exists():
                parsed=parse_file(f,item['key'])
                out['exports'][item['key']]=parsed
                if parsed['differences']: out['issues'].append([f.name,parsed['differences']])
    if j.get('crash'):
        print(alias,size,'interrupted',j['crash']['at']);return
    if size=='1440x900':
        if len(r)!=10:print(alias,size,'ongoing',len(r));return
        out['orderedCSV']=parse_csv(folder/'ordered.csv')
        if out['orderedCSV']['differences']:out['issues'].append(['csv',out['orderedCSV']['differences']])
        out['editorsOpened']=len(r[0]['editors'])
        out['sheetSequence']=r[0]['editorLabels']
        ed=editor_diff(r[0])
        if ed:out['issues'].append(['editors',ed])
        out['search']=[(rec['id'],rec['filter']) for rec in r if 'filter' in rec]
        out['selectedText']=r[5]['marks'][0]['visible']
        out['shortcut']={k:r[-1][k] for k in ['shortcut','firstKey','preSpace','postSpace','postShortcut','reopenedNote']}
        print(alias,size,'editors',out['editorsOpened'],'exports',len(out['exports']),'csv',out['orderedCSV']['headers'],out['orderedCSV']['count'],out['orderedCSV']['departments'],'matches',[(a,f['matchedEditors']) for a,f in out['search']],'shortcut',out['shortcut']['shortcut'],'note',out['shortcut']['reopenedNote']['note'])
        print('Selected',out['selectedText'].replace('\n',' '))
    else:
        if 'workflowEnd' not in r[0]:return
        out['wholeWorkflow']=cost(j['actions'][:r[0]['workflowEnd']])
        out['untilReceiverGO']=cost(j['actions'][r[0]['startActions']:r[0]['workflowEnd']])
        out['receiverThroughGO']=cost(j['actions'][r[0]['workflowEnd']-r[0]['receiverActions']:r[0]['workflowEnd']])
        out['goBox']=r[0]['goBox']
        out['saveBox']=r[0]['tapTargets']
        print(alias,size,out['wholeWorkflow'],out['untilReceiverGO'],out['receiverThroughGO'],out['goBox'],out['saveBox'])
    print('Differences',str(out['issues'])[:440])
    save(folder/'parsed.json',out)
if __name__=='__main__':
    for alias in ['Y27','Y36','Y24','Y21']:
        for size in ('1440x900','390x640','320x480'):
            report(alias,size)

