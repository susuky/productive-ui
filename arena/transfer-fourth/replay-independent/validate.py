"""只讀取本次重播產物與原始輸入。先執行本檔，再以 compare.py 讀取原評分。"""
import csv, json, re, sys
from copy import deepcopy
from collections import Counter, defaultdict
from fractions import Fraction as F
from pathlib import Path as P
from datetime import datetime, timezone

BASE = P(__file__).resolve().parent
D = '1440x900'
C, H = 'curve-desk', 'checkin-desk'
def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))
def save(p, value):
    p.write_text(json.dumps(value,ensure_ascii=False,indent=2,default=str)+'\n', encoding='utf-8')
def table(p):
    with p.open('r', encoding='utf-8-sig', newline='') as fp:
        reader=csv.DictReader(fp, strict=True)
        return reader.fieldnames,list(reader)
def aliases(t):
    return [x['alias'] for g in read(BASE/t/'comparison.json')['groups'] if g['group']==3 for x in g['entries']]
def dimension(t):
    return ['%dx%d'%tuple(x) for x in read(BASE/t/'review.json')['viewports']]
def root(t,i):
    p=BASE/t/'review/group-3'
    return p/sys.argv[i] if len(sys.argv)>i else max(p.glob('replay-*/'),key=lambda x:x.stat().st_mtime)
def insist(err, key, want, got):
    if want != got or (type(want)==bool and type(got)!=bool):
        err.append({'field':key,'expected':want,'actual':got})
def compare(err, field, want, got):
    if type(want)==type(got)==dict:
        for k in sorted(want.keys()|got.keys()):
            if k in want and k in got: compare(err,field+'.'+k,want[k],got[k])
            else: insist(err,field+'.'+k,want.get(k,'<missing>'),got.get(k,'<missing>'))
    elif type(want)==type(got)==list:
        insist(err,field+'.length',len(want),len(got))
        for i,(w,g) in enumerate(zip(want,got)): compare(err,f'{field}[{i}]',w,g)
    else: insist(err,field,want,got)
def fit(s,u):
    pts=[(F(r['concentration']),F(r['response'])) for r in s if r['included']=='true']
    n=len(pts)
    mx=sum(p[0] for p in pts)/n
    my=sum(p[1] for p in pts)/n
    slope=sum((x-mx)*(y-my) for x,y in pts)/sum((x-mx)**2 for x,y in pts)
    intercept=my-mx*slope
    residuals={r['id']:F(r['response'])-slope*F(r['concentration'])-intercept for r in s if r['included']=='true'}
    guesses={r['id']:(F(r['response'])-intercept)/slope for r in u}
    return dict(slope=slope,intercept=intercept,residuals=residuals,unknowns=guesses)
sch,standards=table(BASE/C/'original/samples/standards.csv')
uch,unknowns=table(BASE/C/'original/samples/unknowns.csv')
states={}
for kind in ['allSix','excludedS5','correctSecondA1','correctS3']:
    s=deepcopy(standards)
    for row in s:
        if kind!='allSix' and row['id']=='s5':row['included']='false'
        if kind=='correctSecondA1' and row['id']=='s2':row['response']='0.54'
        if kind=='correctS3' and row['id']=='s3':row['response']='0.76'
    states[kind]=(s,fit(s,unknowns))
def normalize(field,x):
    if field in ('response','concentration'): return F(str(x))
    if field=='included' and type(x)==bool: return str(x).lower()
    return x
def curve_rows(err, tag, want, got):
    insist(err,tag+'.id order',[x['id'] for x in want],[x.get('id') for x in got])
    for know,actual in zip(want,got):
        for k,v in know.items():
            key=tag+'.'+know['id']+'.'+k
            insist(err,key,normalize(k,v),normalize(k,actual.get(k)))
def verify_curve_file(p,state,kind):
    s,expected=states[state]
    err=[]
    info=dict(state=state,kind=kind,errors=err)
    if kind=='work':
        obj=json.loads(p.read_text(encoding='utf-8-sig'),parse_float=str)
        a,b=obj['standards'],obj['unknowns']
        curve_rows(err,'standards',s,a)
        curve_rows(err,'unknowns',unknowns,b)
        source=[{k:normalize(k,v) for k,v in row.items()} for row in a]
        info['recomputed']=fit(source,b)
        compare(err,'fit',expected,info['recomputed'])
        info['ids']=[x['id'] for x in a+b]
        info['excluded']=[r['id'] for r in source if r['included']=='false']
        model=obj.get('fit',obj.get('analysis',{}))
        gaps={}
        for key in ('slope','intercept'):
            if key in model:gaps[key]=abs(F(str(model[key]))-expected[key])
        for key,field,candidates,target in [('residuals','residual',s,'residuals'),('results','concentration',unknowns,'unknowns'),('concentrations','concentration',unknowns,'unknowns')]:
            if key not in model:continue
            arr=model[key]
            mapping={r['id']:r[field] for r in arr} if isinstance(arr[0],dict) else {r['id']:v for r,v in zip(candidates,arr)}
            for rid,truth in expected[target].items():
                gaps[key+'.'+rid]=abs(F(str(mapping[rid]))-truth)
        if gaps: info['maxStoredFitAbsError']=float(max(gaps.values()))
        for field,gap in gaps.items():
            if gap>F(1,10**6):err.append(dict(field=field,absError=float(gap)))
        info['extra']={k:v for k,v in obj.items() if k not in ('standards','unknowns')}
    else:
        header,rows=table(p)
        info['ids']=[r['id'] for r in rows]
        insist(err,'header',sch if kind=='standards' else uch+['concentration'],header)
        curve_rows(err,kind,s if kind=='standards' else unknowns,rows)
        if any(None in r for r in rows):err.append({'field':'extra CSV cells'})
        if kind=='standards':
            info['excluded']=[r['id'] for r in rows if r['included']=='false']
            info['responses']=[r['response'] for r in rows]
        else:
            info['predictions']=[]
            for r in rows:
                v=r['concentration']
                true=expected['unknowns'][r['id']]
                delta=abs(F(v)-true)
                digits=len(v.partition('.')[2].lower().partition('e')[0])
                info['predictions'].append(dict(id=r['id'],value=v,digits=digits,absError=float(delta)))
                if delta>F(1,10**6) or (true.denominator!=1 and digits<6):
                    err.append({'field':r['id']+'.concentration','value':v,'expected':str(true),'digits':digits,'absError':float(delta)})
    return info

def curve_view(p,state):
    err=[]
    raw=p.with_suffix('.txt').read_text().replace('−','-')
    aria=p.with_suffix('.aria').read_text().replace('−','-')
    s,expected=states[state]
    rows=[x.split('row "',1)[1].rsplit('"',1)[0] for x in aria.splitlines() if '- row "' in x]
    def rounded(v,key,value):
        digits=len(v.partition('.')[2])
        if abs(F(v)-value)>F(1,2*10**digits):
            err.append({'field':key,'expected':str(value),'actual':v})
    equation=re.search(r'y\s*=\s*([\d.]+)\s*x\s*\+\s*([\d.]+)',raw)
    meta={'state':state,'errors':err}
    if equation:
        meta['equation']=equation.group(0)
        for i,key in enumerate(('slope','intercept')):rounded(equation.group(i+1),key,expected[key])
    else:err.append({'field':'equation'})
    for unit in ['AU','mg/L']:insist(err,unit,True,unit in raw)
    for key,field in [('residuals','s'),('unknowns','u')]:
        meta[key]={}
        for rid,v in expected[key].items():
            row=next((x for x in rows if re.search(r'\b'+rid+r'\b',x)),None)
            if not row:
                err.append({'field':rid+'.row'})
                continue
            val=row.split()[-1]
            meta[key][rid]=val
            rounded(val,rid,v)
    meta['responses']={}
    for r in s:
        rid=r['id']
        checked=re.search('checkbox ".*?'+rid+r'[^"]*"( \[checked\])?',aria)
        if rid=='s4': checked=re.search(r'checkbox "[^\n]*s4[^\n]*',aria)
        insist(err,rid+'.included',r['included']=='true',bool(checked and '[checked]' in checked.group(0)))
        editor=next((x for x in aria.splitlines() if rid in x and ('- textbox "' in x or ('- button "編輯 '+rid+' 響應' in x))),None)
        if editor and (value:=re.search(r': "?(\d+(?:\.\d+)?)"?$',editor)):
            meta['responses'][rid]=value.group(1)
            insist(err,rid+'.response',F(r['response']),F(value.group(1)))
        else:err.append(dict(field=rid+'.editor',value=editor))
    meta['pressed']=[x.strip() for x in aria.splitlines() if '[pressed]' in x]
    return meta
def curve_files(run):
    cohorts={}
    views={}
    native={}
    missing=[]
    for a in aliases(C):
        def add(rel,kind,state):
            cohorts[run/rel/kind]=(kind,state)
        def both(rel,state):
            for kind in ('standards','results'):add(rel,kind,state)
        for group in ['visual','fixed','receive','transfer']:
            rel=P(group)/a/D/'out'
            both(rel,'correctS3')
            add(rel,'work','correctS3')
        both(P('fixed')/a/D/'source','allSix')
        add(P('fixed')/a/'csv/reexport','standards','correctS3')
        both(P('fixed')/a/'fresh/raw-reimport','allSix')
        both(P('fixed')/a/'fresh/resumed-out','correctS3')
        both(P('reverse-import')/a/D/'raw-reimport','allSix')
        if a=='V18':add(P('reverse-import')/a/D/'out','work','correctS3')
        def view(group,size,name,state):views[run/group/a/size/name]=state
        for size in dimension(C):
            view('visual',size,'active','correctS3')
            view('visual',size,'imported','allSix')
            for step in ('receive','transfer'):
                view(step,size,'received-first','correctS3')
                if size==D:view(step,size,'reversed','allSix' if a=='V18' else 'excludedS5')
                if size!=D:
                    both(P(step)/a/size/'out','excludedS5')
                    for k,v in [('restored-results','excludedS5'),('allSix-results','allSix'),('five-results','excludedS5'),('located','correctS3'),('restored','excludedS5'),('allSix','allSix'),('five','excludedS5')]:
                        view(step,size,k,v)
                    if a=='V36' and size.startswith('320'):
                        for k,v in [('restored-last','excludedS5'),('allSix-last','allSix'),('five-last','excludedS5')]:view(step,size,k,v)
            if size!=D:
                for k,v in [('allSix-equation','allSix'),('five-equation','excludedS5'),('received-first','correctS3'),('restore-action','excludedS5'),('include-action','allSix'),('exclude-action','excludedS5')]:view('fit-visit',size,k,v)
        for tag in ('local-reload','local-reopen'):view('visual',D,tag,'correctS3')
        for k in states:view('fixed',D,k,k)
        view('fixed',D,'undoSecond','excludedS5')
        view('fixed',D,'local-reload','correctS3')
        for g,room in [('fixed','fresh'),('reverse-import',D)]:
            view(g,room,'both','allSix')
            view(g,room,'resumed','correctS3')
    for d,(kind,state) in cohorts.items():
        files=list(d.glob('*'))
        if len(files)!=1:missing.append(str(d.relative_to(run)))
        for p in files:
            try:info=verify_curve_file(p,state,kind)
            except Exception as e:info=dict(state=state,kind=kind,errors=[{'field':'parse','error':repr(e)}])
            native[str(p.relative_to(run))]=info
    for kind in ('work','standards','results'):
        for p in run.glob('**/'+kind+'/*'):
            if p.parent not in cohorts:missing.append('unexpected '+str(p.relative_to(run)))
    measured={}
    for p,state in views.items():
        try:info=curve_view(p,state)
        except Exception as e:info=dict(state=state,errors=[{'field':'parse','error':repr(e)}])
        measured[str(p.relative_to(run))]=info
    return dict(expected={k:v[1] for k,v in states.items()},native=native,missing=missing,display=measured)

source=read(BASE/H/'original/samples/evening.json')
cols=['id','name','organization','session','ticket','checkedIn','notes']
def selected(work,rid):
    return next(r for r in work['attendees'] if r['id']==rid)
def fields(row):
    return {k:row[k] for k in ['checkedIn','notes']}
def revise(work,rid,notes):
    w=deepcopy(work)
    r=selected(w,rid)
    w['selectedId']=rid
    w['undo']={'id':rid,'previous':fields(r)}
    r.update(checkedIn=True,notes=notes)
    return w
def undo(work):
    w=deepcopy(work)
    r=selected(w,w['undo']['id'])
    r.update(w['undo']['previous'])
    w['undo']=None
    return w
def scope(work, session='下午', status='all',query='',target=None):
    w=deepcopy(work)
    w['filters']=dict(session=session,status=status,query=query)
    if target:w['selectedId']=target
    return w
def visible(w):
    f=w['filters']
    return [r for r in w['attendees'] if f['session'] in ('all',r['session'])
               and (f['status']=='all' or (f['status']=='done')==r['checkedIn'])
               and any(f['query'].casefold() in r[x].casefold() for x in ('name','organization','ticket'))]
first=revise(source,'p011','已到場，2 人\n請備字幕')
second=revise(scope(first,query='C109'),'p009','已領證件')
restored=undo(second)
handoff=scope(restored,target='p011')
revised=revise(handoff,'p011','已到場，3 人\n已備字幕')
phone=revise(scope(revised,query='C114'),'p014','補發票卡')
returned=undo(phone)
nextCheckIn=revise(returned,'p014','補發票卡')
sold=scope(restored,status='done')
waiting=scope(source,status='waiting')
both=scope(source,session='all',query='Jordan')
Li=scope(source,session='all',query='李佳怡')
desktop={
  '02-work':source,'03-undo':undo(source),'03-reset':source,
  '04-five':waiting,'04-both':both,'05-selected':Li,
  '06-active':first,'06-undo':undo(first),'06-again':first,
  '07-saved':second,'07-undo':restored,'08-present':sold,'08-complete':sold,'09-handoff':handoff}
desktop_ui={
  '04-five':waiting,'04-Jordan':scope(source,status='waiting',query='Jordan'),
  '04-hARboR':scope(source,status='waiting',query='hARboR'),'04-both':both,
  '05-both':Li,'05-selected':Li,'06-before':source,'06-active':first,
  '06-undo':undo(first),'06-again':first,'07-saved':second,'07-undo':restored,
  '08-present':sold,'09-selected':handoff,'09-reload':handoff}
def checkin_files(run):
    tasks={}
    views={}
    for a in aliases(H):
        def add(room,mapping):
            for tag,w in mapping.items():tasks[room/tag]=w
        def view(room,mapping):
            for tag,w in mapping.items():views[room/tag]=w
        add(P('round')/a/D,{'first-save':first,'present':sold})
        add(P('core/upgrade')/a/D,{'01-existing':source})
        view(P('core/upgrade')/a/D,{'01-existing':source})
        add(P('core/desktop')/a/D,desktop)
        view(P('core/desktop')/a/D,desktop_ui)
        orig=P('core/original')/a/'original'/D
        add(orig,{'09-original':handoff,'09-original-list':handoff,'09-original-next':second,'09-original-undo':restored})
        view(orig,{'09-original':handoff})
        for target in [a,'original']:
            add(P('return-'+a)/target/D,{'back':returned,'visible':returned,'next':nextCheckIn})
        for size in dimension(H):
            add(P('reopen')/a/size,{'handoff':handoff if size==D else scope(restored)})
            if size==D:continue
            add(P('receive')/a/size,{'return':returned})
            mobile=P('core/phone')/a/size
            add(mobile,{'10-revised':revised,'11-saved':phone,'11-return':returned})
            view(mobile,{'10-editor':handoff,'11-editor':scope(revised,query='C114',target='p014')})
            for target in [a,'original']:
                back=P('core/back')/a/size/target/D
                add(back,{'12-received':returned,'12-visible':returned,'12-next':nextCheckIn})
                view(back,{'12-desk':returned,'12-next':nextCheckIn})
    native={}
    missing=[]
    for p in sorted(run.rglob('*--*')):
        if not p.is_file():continue
        name=p.relative_to(run)
        key=name.parent/p.name.split('--',1)[0]
        if key not in tasks:
            missing.append('unexpected '+str(name))
            continue
        err=[]
        expected=tasks.pop(key)
        csv_case=key.name in ('04-five','08-present','present','09-original-list','visible','12-visible')
        info=dict(kind='csv' if csv_case else 'work',errors=err)
        try:
            if csv_case:
                header,data=table(p)
                insist(err,'header',cols,header)
                wanted=[dict(row,checkedIn=str(row['checkedIn']).lower()) for row in visible(expected)]
                compare(err,'visible',wanted,data)
                info['ids']=[x['id'] for x in data]
            else:
                data=read(p)
                compare(err,'work',expected,data)
                info['ids']=[x['id'] for x in data['attendees']]
                for k in ('event','format','filters','selectedId','undo'):info[k]=data[k]
                info['modified']={r['id']:fields(r) for r in data['attendees'] if r!=selected(source,r['id'])}
        except Exception as e:err.append({'field':'parse','error':repr(e)})
        native[str(name)]=info
    missing.extend(map(str,tasks))
    measured={}
    for key,w in views.items():
        err=[]
        info=dict(errors=err)
        p=run/key.with_suffix('.ui.json')
        try:
            obs=read(p)
            info['current']=obs['current']
            info['query']=obs['searchValue']
            expected=fields(selected(w,w['selectedId']))
            if key.name not in ('04-Jordan','04-hARboR','04-both','08-present'):
                compare(err,'current',expected,info['current'])
            is_phone=key.parts[1]=='phone'
            if not is_phone or obs['searchValue'] is not None:
                insist(err,'query',w['filters']['query'],info['query'])
            if not is_phone:
                tickets=[x['ticket'] for x in obs['rows']]
                if 'original' in key.parts:
                    txt=key.with_suffix('.txt')
                    if not (run/txt).exists():txt=key.parent/'received-first.txt'
                    tickets=re.findall(r'- button "開啟 [^"\n]*?(C1\d\d)"',(run/txt).read_text())
                insist(err,'tickets',[x['ticket'] for x in visible(w)],tickets)
                info['tickets']=tickets
        except Exception as e:err.append({'field':'parse','error':repr(e)})
        measured[str(key)]=info
    return dict(native=native,missing=missing,display=measured)


def partial(run):
    reports={}
    for a in aliases(C):
        for folder,size,name,s,u in [
            ('fixed','fresh','empty',0,0),('fixed','fresh','standards-only',6,0),
            ('fixed','csv','csv-received',6,None),('reverse-import',D,'empty',0,0),
            ('reverse-import',D,'unknowns-only',0,3)]:
            p=P(folder)/a/size/name
            err=[]
            obj=dict(state=name,errors=err)
            try:
                text=(run/p.with_suffix('.aria')).read_text()
                rows=[x for x in text.splitlines() if '- row "' in x]
                for key,ids,expected in [('s',standards,s),('u',unknowns,u)]:
                    names=[m[0] for r in rows if (m:=re.search(r'\b'+key+r'\d+\b',r))]
                    obj[key]=names
                    if expected is None and not names:continue
                    insist(err,key,[r['id'] for r in ids[:expected]],names)
            except Exception as e:err.append({'field':'parse','error':repr(e)})
            reports[str(p)]=obj
    return reports
def observations(run,t):
    counts=Counter()
    failures=[]
    corrections=[]
    first=[]
    entries=[]
    received=[]
    for p in sorted(run.rglob('events.json' if t==C else 'actions.jsonl')):
        stream=read(p) if t==C else [json.loads(x) for x in p.read_text().splitlines()]
        local=p.relative_to(run).parent
        for i,row in enumerate(stream):
            kind=row.get('what',row.get('action'))
            counts[kind]+=1
            if kind in ('failed','fail','error','download-error','pageerror','tab-unreached','stopped'):failures.append([str(local),row])
            if kind in ('retry','locator-focus','keyboard-unreached'):corrections.append([str(local),row])
            if kind=='first-key' and row.get('head','')!=row.get('received'):first.append([str(local),row])
            if kind=='first-type' and row['wanted']!=row['got'].get('value'):first.append([str(local),row])
            if kind=='entry' and row['wanted']!=row['actual']:entries.append([str(local),row])
            if kind=='received-selection':
                earlier=stream[i-1]
                received.append(dict(path=str(local),target=row['target'],first=earlier.get('name')=='received-first' and stream[i-2].get('action')=='choose-file',swipesToOpen=sum(1 for x in stream[i+1:next((k for k in range(i+1,len(stream)) if stream[k].get('action')=='open'),len(stream))] if x.get('action')=='swipe')))
            if kind=='received-first':
                last=stream[i-1]
                received.append(dict(path=str(local),x=row.get('x'),y=row.get('y'),first=last['what']=='upload' or last.get('label')=='確認開啟'))
    return dict(events=counts,failures=failures,corrections=corrections,firstInputMismatch=first,finalInputMismatch=entries,received=received)
def main():
    for i,(t,func) in enumerate([(C,curve_files),(H,checkin_files)],1):
        run=root(t,i)
        data=func(run)
        if t==C:data['display'].update(partial(run))
        data['operations']=observations(run,t)
        data['root']=str(run.relative_to(BASE))
        data['parsedAt']=datetime.now(timezone.utc).isoformat()
        issues=[(k,v['errors']) for part in ('native','display') for k,v in data[part].items() if v['errors']]
        files=Counter(x['kind'] for x in data['native'].values())
        data['totals']=dict(native=files,display=len(data['display']),mismatches=len(issues),missing=len(data['missing']))
        save(BASE/t/'independent.json',data)
        print(t,data['totals'])
        print('differences',issues[:10],data['missing'][:6])
        op=data['operations']
        print('events',dict(op['events']))
        for k in ('failures','corrections','firstInputMismatch','finalInputMismatch'):
            print(k,len(op[k]),op[k][:2])
        print('immediate captures',len(op['received']),[x['path'] for x in op['received'] if not x['first']])
        if t==C:
            print('highest abs error',max(q['absError'] for v in data['native'].values() for q in v.get('predictions',[])))
        else:
            print('selection outside',[(r['path'],r['target']['y'],r['swipesToOpen']) for r in op['received'] if not r['target']['on']])
if __name__=='__main__':main()

