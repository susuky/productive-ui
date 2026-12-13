"""直接讀公開原始評審與下載內容。協調者彙整檔不參與此計算。"""
from pathlib import Path
import json,re,datetime,statistics
R=Path(__file__).resolve().parent
A=R.parents[3]/'arena/mature-extension'
B=A/'reviews/editor-versions'
P=A/'judging/editor-versions'
def text(p):return p.read_bytes().decode('utf-8-sig')
def js(p):return json.loads(text(p))
def save(name,z):(R/name).write_text(json.dumps(z,ensure_ascii=False,indent=2)+'\n')
def stamp(s):return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
protocol=js(A/'protocol.json')
ids=js(A/'identity-reveal.json')
revealed=js(A/'reveal-record.json')['revealedAt']
checks=js(P/'checks.json')['checks']
D=js(P/'review-data.json'); F=js(P/'review-fixture.json')
va,vb,dr=D['versionA'],D['versionB'],D['draft']
appended=dr+D['phoneAppend']
st={'draft':D['sentinelDraft'],'versions':[D['sentinelVersion']]}
vps=['%dx%d'%tuple(i) for i in protocol['viewports']]
ann=text(A/'inputs/editor-versions/announcement.md')
def title(s):return s.split('\n')[0][2:]
def unit(draft,*vers):return {'draft':draft,'versions':list(vers)}
def v(ident,txt,name=D['sameName']):return {'id':ident,'text':txt,'name':name}
def addr(n):return n if isinstance(n,str) else str(n.relative_to(B))
def valid(z,count):
    ids=[i['id'] for i in z['versions']]
    return len(set(ids))==len(ids)==count and all(type(i)==str and i for i in ids)
def truths(stages):
    return all(truths(v) for v in stages.values()) if type(stages)==dict else stages is True
def check_rows(x,record,old):
    doc,now=[],[]
    for row in record['rows']:
        if 'gap' in row:
            left=old.split('\n')[len(doc):len(doc)+row['gap']]
            right=dr.split('\n')[len(now):len(now)+row['gap']]
            if left!=right:return False
            doc.extend(right);now.extend(left)
            continue
        value=row['shown']
        if row['hint'] in ('Blank line','Final newline','↵ Final newline'):value=''
        elif 'no final newline' in row['hint']:value=value.removesuffix(row['hint'])
        if x=='X02':value=value.replace('·',' ').replace('→','\t')
        if row['sign']!=('' if row['old'] and row['now'] else '−' if row['old'] else '+'):return False
        for key,l in [('old',doc),('now',now)]:
            if row[key] is not None:
                if row[key]!=len(l)+1:return False
                l.append(value)
    def decode(l,k):
        if x=='X07' and not any(r.get(k) and 'no final newline' in r.get('hint','') for r in record['rows']):l.append('')
        return '\n'.join(l)
    return decode(doc,'old')==old and decode(now,'now')==dr
def third(x):
    q=B/'group-3';h=q/'desktop2'/x; files=[]
    def get(base,tag,ext='json'):
        fs=base/'downloads'/tag
        p,=fs.glob('*.'+ext)
        files.append(addr(p))
        return js(p) if ext=='json' else text(p)
    def grab(tag,ext='json'):return get(h,tag,ext)
    one=grab('A-new');both=grab('B-new')
    a=v(one['versions'][0]['id'],va);b=v(both['versions'][1]['id'],vb)
    original=grab('draft-before');final=grab('final');u=q/'upstream'/x/vps[0]
    md=get(u,'original','md');html=get(u,'original','html')
    raw=get(q/'upstream/original/app'/vps[0],'','html')
    upstream={'開檔原文':js(u/'open.json')['title']==title(ann) and md==ann,'原生預覽':html==raw and 'Contact Mei for the final headcount.' in html and '<pre>' in html,'分享':'#' in js(u/'share-url.json')['link'] and get(u/'from-share','opened','md')==ann}
    for t,ex in [('reading','Reading Mode'),('night','Night Mode'),('spell','Spell Check')]:
        changes=[('button "'+ex+'" [pressed]') in js(u/(t+'-'+mode+'.json'))['aria'] for mode in ['once','return']]
        upstream[t]=changes==([False,True] if t=='spell' else [True,False])
    review={'單版本':one==unit(va,a) and valid(one,1),'編輯後':grab('B-before-save')==unit(vb,a),'重名可分':both==unit(vb,a,b) and valid(both,2),'相符':'match' in js(h/'equal-comparison.json')['aria'].lower(),'送出':original==unit(dr,a,b),'比較不改寫':grab('draft-after')==original,'復原匯出':final==original,'載入':grab('reload')==unit(D['baseline'],a,b)}
    notes={'實際版本 ID':[a['id'],b['id']]}
    review['原生復原次數']=[e['s'] for e in js(h/'session.json')['log'] if e['action']=='one Control+z']==['A','B']
    for tag,prior in [('A',va),('B',vb)]:
        row=js(q/'rows2'/x/(tag+'-decoded.json'))
        review['雙向差異'+tag]=check_rows(x,row,prior)
        review['比較不改寫'+tag]=row['before']==row['after'] and row['before']['text']==dr and row['before']['title']==title(dr)
        notes['行差'+tag]=row['rows']
        for step,s in [('restored',prior),('undo',dr)]:
            sn=js(h/(tag+'-'+step+'.json'))
            review[('restore-' if step=='restored' else 'undo-')+tag]=grab(tag+'-'+step,'md')==s and sn['title']==title(s) and 'heading "'+title(s)+'"' in sn['aria'] and ('進度更新' in sn['aria'])==(s==dr) and ('17:00 🚢' if s==va else '17:45 🚢') in sn['aria']
    trans={}
    for label,src in [('actual',final),('fixture',F)]:
        ab=h/('fixture' if label=='fixture' else ('peer2' if x in ['X07','X02'] else 'peer'))
        received=js(ab/'replace-received-first.json')
        prompt=js(ab/'replace-prompt.json')['aria'].split('- dialog')[-1]
        cur={'先有獨立資料':get(ab,'sentinel')==st,'完整取代':get(ab,'replaced')==src,'重載原稿保留新版本':get(ab,'reload')==unit(D['baseline'],*src['versions']),'第一畫面':received['title']==title(dr) and '進度更新' in received['body'] and '17:45 🚢' in received['body'],'確認範圍':all(t in prompt.lower() for t in ['draft','version','replace','cancel'])}
        if label=='actual':
            cur['取消']=get(ab,'cancel')==st
            cur['無效檔']=get(ab,'invalid')==st
            if ab.name=='peer2':
                notes['初次取消']=get(h/'peer','cancel')==get(h/'peer','sentinel')==st
                notes['首次遇阻']=addr(h/'peer'/'failure.txt')
        notes[label+'取代提示']=prompt;trans[label]=cur
    cur=q/'reuse'/x
    notes['同識別碼覆蓋']=get(cur,'before')==one and get(cur,'after')==final and js(cur/'shown.json')['text']==dr
    mobile={}
    for size in vps:
        flow=q/'flow'/x/size
        job=js(flow/'session.json');onein=js(flow/'phone-first-input.json');first=js(flow/'phone-name.json')
        export=get(flow,'phone');reply=get(flow/'return','returned')
        md=get(flow,'phone','md');html=get(flow,'phone','html')
        got=text(flow/'received-first.txt')
        checks={'第一畫面':all(t in got for t in ['Boardwalk','進度更新','17:45']),'第一輸入':D['phoneAppend'].strip() in onein['body'],'第一命名':D['phoneName'] in first['aria'],'選取還原復原':js(flow/'A-restored.json')['title']==title(va) and get(flow,'undo-verify','md')==dr and len([e for e in job['log'] if e['action']=='one Control+z'])==1,'三版原序及名稱':export==unit(appended,*F['versions'],v(export['versions'][-1]['id'],appended,D['phoneName'])) and valid(export,3),'回傳':export==reply and '進度更新' in js(flow/'return/return-received-first.json')['body'],'原生原文':md==appended,'原生預覽':html.count('<li>Tide</li>')==2 and all(t in html for t in ['<h1>Boardwalk 週報</h1>','<p>進度更新</p>','<strong>給船長</strong><br>','17:45 🚢',D['phoneAppend'].strip()])}
        if size!='1440x900':
            touch=q/'touch'/x/size
            checks['第二版桌面實檔復原']=get(touch,'from-touch')==final and '進度更新' not in js(touch/'B-restored.json')['body'] and '進度更新' in js(touch/'B-undo.json')['body']
            notes[size+'反向操作']=[e for e in js(touch/'session.json')['log'] if 'Keyboard' in e['action'] or 'Undo' in e['action']]
        notes[size+'捲動']=[e for e in job['log'] if e['action']=='finger scroll'];mobile[size]=checks
    return {'原稿功能':upstream,'製作與復原':review,'跨環境':trans,'五尺寸操作':mobile,'操作節錄':notes,'原生內容依據':files}
def flatten(obj,root=''):
    if type(obj)==dict:
        for k,e in obj.items():yield from flatten(e,root+'/'+k)
    elif obj is False:yield root
if __name__=='__main__':
    native={x:third(x) for x in ['X07','X09','X05','X02']}
    for x,v in native.items():
        print(x,len(v['原生內容依據']),list(flatten(v)))
    save('native-third.json',native)

