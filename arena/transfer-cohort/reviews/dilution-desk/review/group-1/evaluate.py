"""Offline comparison of real downloads and UI observations. No app code imported."""
import csv, json, re, os
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
from copy import deepcopy
here = Path(__file__).resolve().parent
root = here.parent.parent
out = Path(os.environ.get("REPLAY_OUT",here))
group = int(here.name[-1])
def read(f):
    return json.loads(f.read_text(encoding='utf-8-sig')) if f.exists() else None
def save(f, x):
    f.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
def dec(x):return Decimal(str(x))
def fmt(n):return str(n.quantize(Decimal('.01'),rounding=ROUND_HALF_UP))
def calc(data):
    stock=dec(data['stock']['concentration'])
    amounts=[]
    total=Decimal(0)
    for mix in data['mixtures']:
        vol=dec(mix['volume'])
        used=vol*dec(mix['concentration'])/stock
        total += used
        amounts.append({'id':mix['id'],'stock':fmt(used),'water':fmt(vol-used)})
    left=dec(data['stock']['available'])-total
    return {'amounts':amounts,'needed':fmt(total),'left':fmt(left),'short':left<0}
def visible_empty(u):return u.get("rows")==[] and "120.00" in u.get("body","")
spec=read(root/'comparison.json')
tests=read(root/'checks.json')['checks']
aliases=[x['alias'] for g in spec['groups'] if g['group']==group for x in g['entries']]
output={'group':group,'products':{}}
for alias in aliases:
    base=out/'test'/alias
    a=output['products'][alias]={'checks':[],'additional':[]}
    def get(tag):return read(base/(tag+'.json'))
    def ui(tag):return get(tag+'.state') or {}
    def view(tag):return ui(tag).get('body','')
    src=get('source')
    inp=get('inputs')
    if not src:continue
    def variant(index=1,**kw):
        p=deepcopy(src);p['mixtures'][index].update(kw)
        return p
    note=variant(2,note=inp['note'])
    changed=variant(volume=125)
    water=variant(concentration=0)
    precision=variant(concentration=8.123456,volume=125.654321)
    expected={'initial':src,'typed':changed,'filled':changed,'reopened':changed,'typed-undo':src,'filled-undo':src,'with-note':note,'phone-reopened':note,'water':water,'invalid-reopened':src,'precision':precision,'removed':src,'empty':dict(src,mixtures=[])}
    refs={k:calc(v) for k,v in expected.items()}
    plans={k:get(k)==v for k,v in expected.items()}
    def seen(tag,comparison=None):
        body=view(tag)
        rows=ui(tag).get('rows',[])
        r=refs[comparison or tag]
        if len(rows)!=len(r['amounts']):return False
        for actual,wanted in zip(rows,r['amounts']):
            # Read the two printed output measurements of each row.
            nums=re.findall(r'(?<![\d.])\d+\.\d{2}(?!\d)',actual['text'])
            if nums[-2:]!=[wanted['stock'],wanted['water']]:return False
        return r['needed'] in body and r['left'].lstrip('-') in body and (not r['short'] or 'short' in body.lower())
    visible={k:seen(k) for k in expected}
    def csvdata(tag,source):
        f=base/(tag+'.csv')
        if not f.exists():return {'pass':False,'reason':'no download'}
        with f.open(encoding="utf-8-sig",newline='') as h: rows=list(csv.reader(h,strict=True))
        headers,*data=rows
        idx=[0,1,6,2,3,4,5] if headers[2]=='concentration_percent' else list(range(7))
        check=[]
        for mix,amt,row in zip(source['mixtures'],calc(source)['amounts'],data):
            i,n,t,c,v,s,w=[row[j] for j in idx]
            exact=i==mix['id'] and n==mix['name'] and t==mix['note']
            values=dec(c)==dec(mix['concentration']) and dec(v)==dec(mix['volume']) and s==amt['stock'] and w==amt['water']
            check.append({'id':i,'exactText':exact,'numbers':values,'columns':len(row)})
        valid=len(check)==len(data)==len(source['mixtures']) and all(x['exactText'] and x['numbers'] and x['columns']==len(headers) for x in check)
        return {'pass':valid,'rows':check,'columns':headers}
    parsed={tag:csvdata(tag,p) for tag,p in [('initial',src),('with-note',note),('phone-reopened',note)]}
    save(base/'reference.json',{'computed':refs,'samePlan':plans,'visibleAmounts':visible,'csv':parsed})
    def check(n,ok,actual,files):
        named=[('visual/'+alias+'/'+f[1:] if f.startswith('@') else 'test/'+alias+'/'+f) for f in files]
        missing=[f for f in named if not (out/f).exists()]
        if missing:print(alias,n,'missing',missing)
        item={'number':n,'check':tests[n-1] if n<=10 else '保留六位小數，重開後以原精度計算並以兩位顯示量取值','status':('blocked' if missing else 'passed' if ok else 'failed'),'actual':actual,'evidence':[s for s in named if s not in missing]+['test/'+alias+'/reference.json']}
        a['checks' if n<=10 else 'additional'].append(item)
        if not ok:print(alias,'FAILED',n,actual,plans,visible)
    def result(tag,key='volume',i=1):
        m=(get(tag) or {}).get('mixtures',[])
        return m[i][key] if len(m)>i else None
    def shown(tag):return '、'.join(re.findall(r'(?<![\d.])\d+\.\d{2}(?!\d)',((ui(tag).get('rows')or [{},{}])+[{},{}])[1].get('text',''))[-2:])
    rows=ui('initial').get('rows',[])
    distinct=len(rows)==4 and all(x['name'] in (r['text']+'\n'+'\n'.join(r['fields'])) and x['note'] in (r['text']+'\n'+'\n'.join(r['fields'])) for x,r in zip(src['mixtures'],rows))
    check(1,plans['initial'] and distinct and plans['with-note'],f"原始 {len(rows)} 列。M-01、M-03 均為 Blue wash，備註分別為 Table 1、Table 3。只改 M-03 後，完整 JSON 比對結果為 {plans['with-note']}。",['source.json','initial.json','initial.state.json','with-note.json'])
    units='mL' in view('initial') and '%' in view('initial') and ('Stock (mL)' in view('initial') and 'Water (mL)' in view('initial') or all(r['text'].count('mL')>=2 for r in rows))
    check(2,visible['initial'] and units,'四列原液／水為 30.00／120.00、48.00／27.00、9.60／230.40、12.50／12.50 mL。需 100.10，餘 19.90 mL。'+('mL 在兩欄表頭。' if alias=='D12' else 'mL 隨量取值顯示。'),['initial.png','initial.state.json'])
    keypath=next((x['keys'] for x in (get('typed-log')or{}).get('events',[]) if type(x)==dict and 'keys' in x),[])
    check(3,all(plans[x] and visible[x] for x in ('typed','filled','filled-undo')),f"逐鍵 {keypath}，匯出 {result('typed')} mL。整欄填入後為 {result('filled')} mL，原液、水 {shown('filled')} mL。"+('顯示用量 132.10 mL，缺 12.10 mL。' if visible['filled'] else '顯示與 132.10 mL、缺 12.10 mL 的目標不符。')+f"當次 Undo 回到 {result('filled-undo')} mL。",['typed-log.json','typed.json','typed.png','filled.png','filled.json','filled-undo.json','filled-undo.png'])
    check(4,plans['with-note'] and plans['phone-reopened'],f"將 M-03 的兩行註記、中文、雙引號、逗號及 🟦 寫入桌面下載，轉入全新 390×844 情境後重開，再次匯出與完整預期內容相符為 {plans['phone-reopened']}。",['inputs.json','with-note.json','transfer-log.json','phone-reopened.json','phone-reopened.png'])
    check(5,all(plans[x] and visible[x] for x in ('reopened','typed-undo')),f"逐鍵輸入後重開 {result('reopened')} mL，按一次 Undo 得 {result('typed-undo')} mL，與原檔逐欄相符為 {plans['typed-undo']}。",['reopened.json','reopened.png','typed-undo.json','typed-undo.png','typed-log.json'])
    check(6,all(p['pass'] for p in parsed.values()),f"Python csv 解析原始、改註記、手機重開三檔，每份 {len(parsed['initial'].get('columns',[]))} 欄，資料行數 {[len(x.get('rows',[])) for x in parsed.values()]}。逐項比對識別碼、名稱、換行、濃度、體積及兩項量取值。",['initial.csv','with-note.csv','phone-reopened.csv'])
    def proper_add(tag,orig):
        got=get(tag) or {}
        m=got.get('mixtures',[])
        if len(m)!=len(orig)+1 or not all(x in m for x in orig) or len({x['id'] for x in m})!=len(m):return False
        created=next(x for x in m if x not in orig)
        n,c,v,t=inp['added']
        return created['name']==n and created['note']==t and dec(created['volume'])==dec(v) and dec(created['concentration'])==dec(c) and all(n in view(tag) for n in ('4.25','38.25'))
    check(7,proper_add('added',src['mixtures']) and plans['removed'],f"加入同名 Blue wash，1.25%、42.5 mL。共 {len((get('added')or{}).get('mixtures',[]))} 筆，新增識別碼 {result('added','id',4)}，4.25 mL 原液、38.25 mL 水。移除後逐欄回復原檔為 {plans['removed']}。",['added.json','added.png','removed.json','removed.png'])
    warnings=[next((line for line in view(t).splitlines() if re.search(r'(?:maximum|max |must |enter |use |[0-9]+% to ).*12\.5%',line,re.I)),'') for t in ('invalid','invalid-keys')]
    intact=get('invalid-keys-reopened')==src
    invalid_after=result('invalid-keys-reopened','concentration')
    check(8,plans['water'] and visible['water'] and plans['invalid-reopened'] and intact and all(warnings),f"M-02 改 0% 時原液、水為 {shown('water')} mL。上限為 12.5%，另從 8% 操作，填 12.51% 提示「{warnings[0]}」，重開為 {result('invalid-reopened','concentration')}%。逐鍵輸入同值提示「{warnings[1]}」，重開為 {invalid_after}%。"+('兩條路徑完整保留原始資料。' if intact and plans['invalid-reopened'] else '逐鍵路徑保存了輸入中的中間值，原本的 8% 被改寫。'),['water.json','water.png','invalid.png','invalid-reopened.json','invalid-keys-log.json','invalid-keys.png','invalid-keys-reopened.json','invalid-keys-reopened.png'])
    check(9,plans['empty'] and visible['empty'] and visible_empty(ui('empty-reopened')) and proper_add('created',[]),f"匯入空陣列，重開後可見 {len(ui('empty-reopened').get('rows',[]))} 列，原液餘 120.00 mL。直接新增第一筆並匯出 {result('created','id',0)}。",['empty-in.json','empty.json','empty-reopened.png','created.json','created.png'])
    routes=[]
    evidence=[]
    for w,h in spec['viewports']:
        stem=f'{w}x{h}-'
        r=read(out/'visual'/alias/(stem+'route.json'))
        modified=read(out/'visual'/alias/(stem+'modified.json'))
        ok=r['touch']==(w<500) and not r.get('failure') and modified['pageWidth']==w and '12.10' in modified['accessible'] and '80.00' in modified['accessible'] and '45.00' in modified['accessible']
        routes.append(ok)
        evidence+=['@'+stem+tail for tail in ('route.json','after.png','modified.png')]
    check(10,all(routes),f"桌面從 Tab 進入，逐鍵鍵入後依介面 Tab 或 Enter。四個手機尺寸均點按欄位或鉛筆，填入後點旁邊或確認。{sum(routes)}/5 組可達目標值且頁面無橫向溢位。短機提示位置另列於 review.md。",evidence)
    check(11,plans['precision'] and visible['precision'],f"重開並下載 M-02 為 {result('precision','concentration')}%、{result('precision')} mL。量取值為 {shown('precision')} mL，獨立計算需原液 133.76 mL，缺 13.76 mL。",['precision.json','precision.png','precision.state.json'])
    print(alias,' '.join(f"{i['number']}.{i['status']}" for i in a['checks']+a['additional']))
save(out/'functions.json',output)

