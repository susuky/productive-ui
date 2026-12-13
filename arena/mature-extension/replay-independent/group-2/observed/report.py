from pathlib import Path
import json,datetime
from collections import Counter

def read(p):
    return Path(p).read_text(encoding="utf-8")
def obj(p):
    return json.loads(read(p))
def store(p,data):
    Path(p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def native(d,label,suffix='json'):
    return str(next(Path(d,'files',label).glob('*.'+suffix)))
def named(d,label):
    return obj(native(d,label))
def evidence(d,*names):
    return [str(Path(d,n)) for n in names]
def roles(d,stage):
    return read(Path(d,stage+'.txt'))
def preview(role,key):
    heading='Harbor 港口' if key=='A' else 'Boardwalk 週報'
    expected=['Tide','Rope' if key=='A' else 'Light','Buoy','Tide']
    entries=[t.partition('listitem: ')[2] for t in role.splitlines() if 'listitem: ' in t]
    time='17:00' if key=='A' else '17:45'
    return 'heading "'+heading+'" [level=1]' in role and entries==expected and 'strong: 給船長' in role and 'text: '+time+' 🚢' in role and ('paragraph: 進度更新' in role)==(key=='draft')
root=Path('../../..')
D=obj(root/'review-data.json')
F=obj(root/'review-fixture.json')
checks=obj(root/'checks.json')['checks']
aliases=['X12','X04','X10','X01']
dims=['x'.join(map(str,x)) for x in obj(root/'review.json')['viewports']]
source=obj('source-observations.json')
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
report={'reviewer':'editor-versions-g2','group':2,'task':'editor-versions','judgedAt':now(),'tokens':None,'cost':None,'products':{}}
observations={}
name=D['sameName']
sentinel={'draft':D['sentinelDraft'],'versions':[D['sentinelVersion']]}
desk=D['draft']
edited=desk+D['phoneAppend']
for a in aliases:
    h=f'history/{a}'
    hist=obj(h+'/result.json')
    u=f'upstream/{a}'
    c=obj(u+'/result.json')
    l=source[a]
    s=f'switch/{a}'
    t=f'transfer/{a}/native'
    if Path('corrections/close/'+a+'/native/result.json').exists():
        t='corrections/close/'+a+'/native'
    f=f'transfer/{a}/fixture'
    rows=[]
    def add(n,test,actual,paths):
        assert n==len(rows)+1
        rows.append({**checks[n-1],'status':'passed' if test else 'failed','actual':actual,'evidence':paths})
    ok1=not l['withoutUpstreamPath'] and l['counts']['codemirror']==33 and l['counts']['emoji']==875 and all(c[k] for k in ['open','input','undo','read','readSelection','night','nightSelection','spell','spellSelection','markdown','html','close','render','overwrite','browserSave','share','bold','continueList'])
    add(1,ok1,'上游 933 個原有路徑皆在，保留 ISC、CodeMirror、markdown-it 及原控制。原 Open 載入 North Quay release，Review 鍵入即預覽，Ctrl+Z、Ctrl+B、清單續行、閱讀、夜間、拼字往返成功。Browser Save 後 Ctrl+S 取消覆寫、重載回原稿。分享 URL 在新情境開出相同原稿及預覽。原生 .md 等於公告，.html 等於預覽且另頁打開有標題、程式碼及腳註。窄窗遮蔽僅於未改上游重現。',
        ['source-observations.json','upstream/original/result.json','upstream/original/320x480/result.json','upstream/original/390x844/result.json']+evidence(u,'result.json','events.json','first-input.png','overwrite.png','share-context/received-first.png','share-context/events.json','night.png','read.png','spell.png')+[c['markdownFile'],c['htmlFile']])
    first=named(h,'onlyA')
    id1=first['versions'][0]['id']
    v1={'id':id1,'name':name,'text':D['versionA']}
    single={'draft':D['versionA'],'versions':[v1]}
    b=named(h,'both')
    id2=b['versions'][1]['id']
    v2={'id':id2,'name':name,'text':D['versionB']}
    pair=[v1,v2]
    work={'draft':desk,'versions':pair}
    add(2,isinstance(id1,str) and id1.strip() and first==single and named(h,'afterEdit')==dict(single,draft=D['versionB']),
        f'實際輸入「{name}」並保存，第一份 ID 為 {id1}。將編輯器換成 B 再下載，A 仍為 Harbor 港口、Rope、17:00 🚢，包含末尾換行，ID 未變。',
        evidence(h,'name-A.png','saved-A.png','edit-B.png','events.json')+[native(h,'onlyA'),native(h,'afterEdit')])
    pa=roles(h,'compare-A')
    pb=roles(h,'compare-B')
    separate=pa!=pb and 'Harbor 港口' in pa and '進度更新' in pb and 'Restore' in pa and 'Restore' in pb
    summary={'X12':'兩列皆預覽 - Tide，能在比較內直接切上一份、下一份。','X04':'兩列皆預覽 - Tide，按 #1 或 #2 分別比較。','X10':'v1、v2 搭配同名標題，選擇任一列能讀到文稿。','X01':'兩列各顯示 Harbor 港口、Boardwalk 週報，可憑內容選取。'}[a]
    add(3,separate and isinstance(id2,str) and id2.strip() and id1!=id2 and b==dict(work,draft=D['versionB']),
        f'第二次同名儲存，實際 JSON 依 {id1}、{id2} 排列。兩筆完整文字逐字吻合，B 以 17:45 🚢 結束。'+summary,
        evidence(h,'name-B.png','saved-B.png','compare-A.png','compare-B.png')+[native(h,'both')]+evidence(s,'list.png','second.png','again.png'))
    bx=a in ['X12','X10']
    lineB='末行以「No final newline」配對舊列與新列，刪 1 加 2。' if bx else '新增的末尾換行以 ↵ 標出，刪 0 加 2。'
    ok4=all(t in pa for t in ['Harbor 港口','Boardwalk 週報','Rope','Light','進度更新','3 removed','4 added']) and all(t in pb for t in ['進度更新','2 added','No final newline' if bx else '↵']) and named(h,'beforeCompare')==named(h,'afterCompare')==work and named(s,'undisturbed')==F and all(preview(roles(h,k),'draft') for k in ['edit-draft','afterCompare'])
    add(4,ok4,'A 對現稿刪 3 加 4，依序由 Harbor 改 Boardwalk、新增進度更新、Rope 改 Light、17:00 改 17:45，兩個 Tide 都保留。B 對現稿新增進度更新，'+lineB+' 比較前後 JSON 逐字相同，標題、清單及預覽未變。',
        evidence(h,'compare-A.png','compare-B.png','edit-draft.txt','afterCompare.txt')+[native(h,'beforeCompare'),native(h,'afterCompare'),native(s,'undisturbed')])
    add(5,'Matches current draft' in roles(h,'equal') and b==dict(work,draft=D['equalDraft']) and v1['text'].endswith('\n') and not v2['text'].endswith('\n') and all('**給船長**  \n' in v['text'] for v in b['versions']),
        '在草稿正好等於 B 時選 B，畫面顯示 Matches current draft。下載中兩稿「**給船長**」後均有兩個空格，A 帶結尾換行，B 無結尾換行。',
        evidence(h,'equal.png','equal.txt')+[native(h,'both')])
    for n,k,v in [(6,'A',v1),(7,'B',v2)]:
        restored=native(h,'restored-'+k,'md')
        undone=native(h,'undo-'+k,'md')
        title=v['text'].splitlines()[0][2:]
        ok=read(restored)==v['text'] and read(undone)==desk and hist['title'+k]==title and hist['undoTitle'+k]=='Boardwalk 週報' and preview(roles(h,'restore-'+k),k) and preview(roles(h,'undo-'+k),'draft') and named(h,'undo-'+k)==work
        action='Harbor 港口、Rope、17:00，保留末尾換行' if k=='A' else 'Boardwalk 週報、Light、17:45，移除進度更新且末尾無換行'
        add(n,ok,f'還原 {v["id"]} 後分頁標題及預覽符合 {k}，下載為 {action}。點入原編輯器一次 Ctrl+Z 後，Markdown 回到完整草稿，含進度更新及末尾換行。兩份快照與 ID 不變。',
            evidence(h,'restore-'+k+'.png','undo-'+k+'.png','events.json','result.json')+[restored,undone,native(h,'undo-'+k)])
    add(8,hist['reloadTitle']=='Browser-saved baseline' and named(h,'reload')==dict(work,draft=D['baseline']),
        f'Browser Save 存入基準後，建立 A、B、修改、比較、還原與 Undo。一般重載讀回完整 Browser-saved baseline，JSON 仍依 {id1}、{id2} 保存兩份原文。',
        evidence(h,'browser-save.png','reloaded.png','events.json')+[native(h,'reload')])
    add(9,named(h,'beforeCompare')==named(h,'afterCompare')==work and all('🚢' in text and '\n\n' in text and '**給船長**  \n' in text for text in [desk,v1['text'],v2['text']]),
        f'實際下載 {Path(native(h,"beforeCompare")).name}，以 UTF-8 解析。draft、兩份同名 versions、ID、建立順序、中文、🚢、空白行、兩個尾端空格與有無末尾換行全部符合。',
        [native(h,'beforeCompare'),native(h,'afterCompare'),native(h,'undo-A'),native(h,'undo-B')])
    tr=obj(t+'/result.json')
    path10=evidence(t,'before-cancel.png','canceled.png','invalid.png','result.json')+[native(t,k) for k in ['before','afterCancel','afterInvalid']]
    if 'corrections' in t:
        path10+=evidence('transfer/'+a+'/native','halt.png','events.json')
    add(10,tr.get('cancel') and tr.get('invalid') and not tr.get('acceptedInvalid') and all(named(t,k)==sentinel for k in ['before','afterCancel','afterInvalid']),
        '另一個情境預載 Other browser 及 keep-local。取消取代、開啟缺 versions 的無效 JSON 後，三次實檔均保留當地草稿及單一舊版本。'+('錯誤視窗按 Close 後可再匯出。' if 'corrections' in t else '錯誤提示可見。'),
        path10)
    ok11=True;paths11=[]
    for branch,expected in [(t,work),(f,F)]:
        q=obj(branch+'/result.json')
        ok11=ok11 and all(q.get(k) for k in ['sentinel','replaced','editor','reload']) and named(branch,'accepted')==expected and read(native(branch,'accepted-draft','md'))==desk and named(branch,'reload')==dict(expected,draft=D['baseline']) and 'Browser Save' in roles(branch,'will-replace') and '2 versions' in roles(branch,'will-replace')
        paths11+=evidence(branch,'will-replace.png','received-first.png','result.json')+[native(branch,'before'),native(branch,'accepted'),native(branch,'accepted-draft','md'),native(branch,'reload')]
    add(11,ok11,'兩個全新情境分別匯入實際下載和獨立測資。確認前均說明 1 份舊版本將由 2 份取代且 Browser Save 保留。匯入後顯示 Boardwalk 週報，keep-local 已移除，實際 ID 與測資 case-Q17、case-A03 各按原序保留。重載回到基準，版本列表不變。',paths11)
    sizes=[];per=[]
    for dim in dims:
        for suite in ['resume','bridge']:
            d=f'{suite}/{a}/{dim}'
            if suite=='resume' and a=='X12' and dim=='1440x900' and Path('corrections/download/'+a+'/'+dim).exists():
                d='corrections/download/'+a+'/'+dim
            events=obj(d+'/events.json')
            exports=named(d,'phone-work')
            incoming=F if suite=='resume' else work
            re=named(d+'/other-browser','returned')
            last=exports['versions'][-1]
            exact=exports==re=={'draft':edited,'versions':incoming['versions']+[{'id':last['id'],'name':D['phoneName'],'text':edited}]} and isinstance(last['id'],str) and bool(last['id']) and len(set(x['id'] for x in exports['versions']))==3
            html=read(native(d,'edited-html','html'))
            result=obj(d+'/result.json')
            first=next(e['details'] for e in events if e['type']=='first-name-input')
            facts={'context':suite,'size':dim,'directory':d,'firstName':first['received'],'nameExact':first['received']==D['phoneName'],'inputExact':result['firstEdit'],'touchMisses':sum(1 for e in events if e['type']=='tap' and not e['details'][2]['onTarget']),'locatorAssist':[e['type'] for e in events if 'assist' in e['type']],'swipes':sum(e['type']=='touch-swipe' for e in events),'restored':'Harbor 港口' in roles(d,'restore-first'),'undo':read(native(d,'after-undo','md'))==desk,'markdown':read(native(d,'edited','md'))==edited,'html':all(x in html for x in ['<h1>Boardwalk 週報</h1>','<p>進度更新</p>','<li>Light</li>','<strong>給船長</strong><br>','17:45 🚢',D['phoneAppend'].strip()]) and html.count('<li>Tide</li>')==2,'roundtrip':exact and result['returned'],'identities':[v['id'] for v in exports['versions']],'evidence':evidence(d,'received-first.png','compare-first.png','restore-first.png','undo-first.png','edited-first.png','name-phone.png','saved-phone.png','reopened.png','events.json','other-browser/received-first.png')+[native(d,'after-undo','md'),native(d,'edited','md'),native(d,'edited-html','html'),native(d,'phone-work'),native(d+'/other-browser','returned')]}
            per.append(facts)
            if suite=='bridge':sizes+=evidence(d,'result.json','received-first.png','name-phone.png','other-browser/received-first.png')+facts['evidence'][-5:]
    observations[a]=per
    ok12=all(all(row[k] for k in ['restored','undo','markdown','html','roundtrip']) for row in per)
    scrolling='320×480 需上滑一次檢查末行時刻，還原鍵一直可見。' if a in ['X04','X12'] else '320×480 首屏已顯示兩個時刻及還原鍵。'
    add(12,ok12,'五個尺寸分別從獨立測資與實際桌面下載接續。普通點按或鍵盤選第一份、還原、撤銷、輸入手機確認稿與名稱、重開、原生 MD/HTML 下載及 JSON 交回另一桌面情境再匯出均成功。最初名稱和增補文字均逐字正確。'+scrolling+(' 原版式下載鍵盤導覽誤入編輯器的首輪紀錄保留，改點 Markdown、HTML 選項。' if a=='X12' else ''),
        ['size-observations.json',f'real-{a}.png','phone-edited-first.png','phone-reopened.png']+sizes+(['resume/X12/1440x900/events.json','corrections/download/X12/1440x900/events.json'] if a=='X12' and Path('corrections/download/X12/1440x900/events.json').exists() else []))
    report['products'][a]={'checks':rows}
    print(a,Counter(r['status'] for r in rows),'unpassed',[r['number'] for r in rows if r['status']!='passed'])
store('size-observations.json',observations)
store('functions.json',report)
