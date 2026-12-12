import os, json, csv, re, copy
from pathlib import Path
from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime, timezone
here=Path(__file__).resolve().parent
root=Path(os.environ.get("ROOT",here.parent.parent)).resolve()
out=Path(os.environ.get("OUT",here)).resolve()
def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))
def store(path,x):
    Path(path).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def dec(n): return Decimal(str(n))
def two(n): return format(dec(n).quantize(Decimal('.01'),rounding=ROUND_HALF_UP),'f')
def amounts(plan):
    parts=[dec(m['volume'])*dec(m['concentration'])/dec(plan['stock']['concentration']) for m in plan['mixtures']]
    water=[dec(m['volume'])-s for m,s in zip(plan['mixtures'],parts)]
    return {'rows':[[two(s),two(w)] for s,w in zip(parts,water)],'needed':two(sum(parts)),'water':two(sum(water)),'left':str(dec(plan['stock']['available'])-sum(parts))}
def vals(o):
    return {k:(float(v) if k in ('concentration','volume') else v) for k,v in o.items()}
def replace(p,i,**fields):
    p=copy.deepcopy(p)
    p['mixtures'][i].update(fields)
    return p
def normalize(t): return ' '.join(t.split())
def ml(t): return re.findall(r'(?<![\d.])(\d+\.\d\d)\s*mL\b',t)
def rows_ok(ui,plan):
    pairs=amounts(plan)['rows']
    if len(ui['rows'])!=len(pairs): return False
    for row,m,expected in zip(ui['rows'],plan['mixtures'],pairs):
        if ml(row['text'])[-2:]!=expected: return False
        if normalize(m['name']) not in normalize(row['text']) or normalize(m['note']) not in normalize(row['text']): return False
        if row['inputs']:
            if row['inputs']!=[two(m['concentration']),two(m['volume'])] or '%' not in row['text'] or 'mL' not in row['text']: return False
        else:
            stripped=re.sub(r'\s','',row['text'])
            if two(m['concentration'])+'%' not in stripped or two(m['volume'])+'mL' not in stripped: return False
    return True
def csv_evidence(path,plan):
    with path.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f,strict=True)
        rows=list(reader)
    headers=reader.fieldnames
    ok=len(rows)==len(plan['mixtures'])
    for row,m,pair in zip(rows,plan['mixtures'],amounts(plan)['rows']):
        num=row.get('Final concentration (%)',row.get('Concentration (%)'))
        ok=ok and row['Mixture ID']==m['id'] and row.get('Name',row.get('Mixture name'))==m['name'] and m['note']==row['Note']
        ok=ok and [row['Stock (mL)'],row['Water (mL)']]==pair
        ok=ok and two(row['Final volume (mL)'])==two(m['volume']) and two(num)==two(m['concentration'])
        if 'Workshop notes' in row: ok=ok and row['Workshop notes']==plan['notes']
    return dict(file=str(path.relative_to(out)),headers=headers,ids=[x['Mixture ID'] for x in rows],rows=rows,matched=ok)
checks=read(root/'checks.json')
comparison=read(root/'comparison.json')
inputs=read(out/'inputs.json')
original=read(root/'original'/'mixtures.json')
changed=replace(original,1,volume=125)
zero=replace(original,1,concentration=0)
pure=replace(original,1,concentration=12.5)
rich=vals(inputs['text'])
precise=replace(dict(original,notes=rich.pop('notes')),2,**rich)
adjusted=replace(precise,2,concentration=1.23456)
empty=dict(original,mixtures=[])
plans={'original':original,'changed':changed,'zero':zero,'pure':pure,'precise':precise,'adjusted':adjusted,'tiny':inputs['shortByTiny']}
store(out/'reference.json',{k:amounts(p) for k,p in plans.items()})
result={'group':2,'evaluatedAt':datetime.now(timezone.utc).isoformat(),'environment':read(out/'environment.json'),
        'basis':'checks.json 的十項分開計數。原始輸入為 original/mixtures.json，參照計算使用 Python Decimal，CSV 以 csv.DictReader 解析。快捷鍵操作與手機重新載入後復原由不同實測交叉檢查。','products':{}}
for entry in next(g for g in comparison['groups'] if g['group']==2)['entries']:
    alias=entry['alias']
    d=out/'runs'/alias
    def get(name): return read(d/(name+'.json'))
    def ui(name): return get(name+'.ui')
    def paths(*items): return [str((d/x).relative_to(out)) for x in items]
    product={'checks':[],'additional':[]}
    result['products'][alias]=product
    def record(i,ok,actual,evidence,**details):
        main=isinstance(i,int)
        item={'check':checks['checks'][i-1] if main else i,'status':'passed' if ok else 'failed','actual':actual,'evidence':evidence}
        if main: item['number']=i
        if details: item['observations']=details
        product['checks' if main else 'additional'].append(item)
    initial=get('baseline/initial')
    imported=get('baseline/imported')
    richout=get('text/precise')
    roundtrip=get('transfer/reopened')
    record(1,initial==original==imported and richout==precise,
        '原始開啟和主動匯入皆有 '+str(len(initial['mixtures']))+' 桌。編輯第三桌同名配方後第一桌保留原始名稱、桌號與用量。',
        paths('baseline/initial.json','baseline/imported.json','text/precise.json','text/precise.png'),ids=[m['id'] for m in initial['mixtures']],untouched=richout['mixtures'][0]==original['mixtures'][0])
    u=ui('baseline/initial')
    pairs=[ml(x['text'])[-2:] for x in u['rows']]
    actualml=ml(u['visibleText'])
    record(2,rows_ok(u,original) and all(i in actualml for i in ('100.10','389.90','19.90')),
        '四桌原液與水（mL）依序為 '+'、'.join('/'.join(x) for x in pairs)+'。原液合計 100.10 mL，水 389.90 mL，剩餘 19.90 mL。',
        paths('baseline/initial.ui.json','baseline/initial.png')+['reference.json'],allAmounts=actualml)
    u=ui('baseline/changed')
    c=get('baseline/changed')
    undone=get('baseline/undo')
    record(3,c==changed and undone==original and rows_ok(u,changed) and rows_ok(ui('baseline/undo'),original) and 'Stock shortage' in u['visibleText'] and {'132.10','12.10','407.90'}<=set(ml(u['visibleText'])),
        f"第二桌 {c['mixtures'][1]['volume']} mL 時用量 {' / '.join(ml(u['rows'][1]['text'])[-2:])} mL，需求 132.10 mL、短缺 12.10 mL，復原後 {undone['mixtures'][1]['volume']} mL。",
        paths('baseline/changed.png','baseline/changed.ui.json','baseline/changed.json','baseline/undo.png','baseline/undo.json'),unchangedOthers=all(c['mixtures'][i]==original['mixtures'][i] for i in (0,2,3)))
    record(4,richout==precise==roundtrip and rows_ok(ui('transfer/reopened'),precise),
        '工作坊、第三桌備註含中文、重音、表情、逗號、雙引號及換行。下載後在新瀏覽器環境匯入，再重新載入，逐欄比對。',
        paths('text/precise.json','transfer/log.json','transfer/received.png','transfer/reopened.json','transfer/reopened.png'),workshopNotes=roundtrip['notes'],third=roundtrip['mixtures'][2],allFieldsMatch=roundtrip==precise)
    reopened=get('baseline/reopened')
    reverted=get('baseline/reverted')
    closed=get('closed-12.5/reopened')
    closedUndo=get('closed-12.5/undone')
    record(5,reopened==changed and reverted==original and closed==pure and closedUndo==original and rows_ok(ui('baseline/reopened'),changed),
        f"重新載入後 {reopened['mixtures'][1]['volume']} mL，復原至 {reverted['mixtures'][1]['volume']} mL。另將濃度改到上限，關閉唯一分頁再開為 {closed['mixtures'][1]['concentration']}%，復原至 {closedUndo['mixtures'][1]['concentration']}%。",
        paths('baseline/reopened.json','baseline/reverted.json','baseline/reverted.png','closed-12.5/log.json','closed-12.5/reopened.json','closed-12.5/undone.json'))
    added=get('add/added')
    addPlan=dict(original,mixtures=original['mixtures']+[dict(vals(inputs['added']),id=added['mixtures'][-1]['id'])])
    csvcases={'baseline/initial':original,'baseline/changed':changed,'text/precise':precise,'transfer/reopened':precise,'zero/pureWater':zero,'add/added':addPlan}
    csvreport=[csv_evidence(d/(key+'.csv'),plan) for key,plan in csvcases.items()]
    store(d/'parsed-csv.json',csvreport)
    record(6,all(x['matched'] for x in csvreport),
        '獨立解析六份 CSV。每檔列數為 '+'、'.join(str(len(x['rows'])) for x in csvreport)+'。比對 ID、名稱、備註、輸入值至顯示精度，以及兩位小數原液、水用量。',
        [x['file'] for x in csvreport]+paths('parsed-csv.json'),header=csvreport[0]['headers'],third=csvreport[2]['rows'][2])
    record(7,added==addPlan and len(set(m['id'] for m in added['mixtures']))==5 and get('add/removed')==original and rows_ok(ui('add/added'),addPlan),
        '加入第三筆名為 Blue wash 的配方，產生 '+added['mixtures'][-1]['id']+'。移除後重載，逐欄比對原始四桌。',
        paths('add/added.json','add/added.png','add/removed.json','add/removed.png'),newRow=added['mixtures'][-1])
    def invalid(name): return any(x['invalid']=='true' for x in ui(name)['fields'])
    invalids=[get(x+'/reopened') for x in ('high-type','high-paste','closed-13')]
    after=[x['mixtures'][1]['concentration'] for x in invalids]
    w=ml(ui('zero/pureWater')['rows'][1]['text'])[-2:]
    record(8,get('zero/pureWater')==zero and rows_ok(ui('zero/pureWater'),zero) and all(x==original for x in invalids) and all(invalid('high-'+k+'/invalid') and get('high-'+k+'/before')==original for k in ('type','paste')),
        f"第二桌 0% 得原液 {w[0]} mL、水 {w[1]} mL。初值 8%，逐字輸入 13% 報錯後重載為 {after[0]}%，一次插入 13% 後為 {after[1]}%，逐字輸入後關閉分頁重開為 {after[2]}%。",
        paths('zero/pureWater.png','zero/pureWater.json','high-type/before.json','high-type/invalid.png','high-type/reopened.png','high-type/reopened.json','high-paste/invalid.png','high-paste/reopened.json','closed-13/reopened.json','closed-13/log.json'),
        typePreserved=invalids[0]==original,insertPreserved=invalids[1]==original,closedTabPreserved=invalids[2]==original,afterTyped=ml(ui('high-type/reopened')['rows'][1]['text'])[-2:])
    first=get('empty/first')
    firstPlan=dict(empty,mixtures=[dict(vals(inputs['first']),id=first['mixtures'][0]['id'])])
    record(9,get('empty/empty')==empty and first==firstPlan and rows_ok(ui('empty/first'),firstPlan) and 'No mixtures yet' in ui('empty/empty')['visibleText'],
        ('按 Clear all 並確認' if alias=='D05' else '依序移除四桌')+'，重新開啟空白工作區，新增 24 mL、6.25% 的第一桌，原液和水各 12.00 mL。',
        paths('empty/empty.json','empty/empty.png','empty/first.png','empty/first.json'),first=first['mixtures'])
    opfiles=[]
    viewreport=[]
    for width,height in comparison['viewports']:
        path=out/('first-adapted' if alias=='D09' else 'first')/alias/f'{width}x{height}-steps.json'
        opfiles.append(str(path.relative_to(out)))
        steps=read(path)
        ch=next(x['changedTree'] for x in steps if 'changedTree' in x)
        un=next(x['undoneTree'] for x in steps if 'undoneTree' in x)
        ad=next(x['addTree'] for x in steps if 'addTree' in x)
        metric={'viewport':[width,height],'tabs':[x['count'] for x in steps if x.get('key')=='Tab'],'tapCount':sum('tap' in x for x in steps),
                'overflow':any(x['box']['documentWidth']>x['box']['innerWidth'] for x in steps if 'file' in x),
                'changed':all(n in ch for n in ('80.00','45.00','12.10','125.00')),'undo':all(n in un for n in ('48.00','27.00','75.00','19.90')),'add':'dialog "Add mixture"' in ad}
        viewreport.append(metric)
    record(10,all(m['changed'] and m['undo'] and m['add'] and not m['overflow'] and (m['tabs'] or m['tapCount']) for m in viewreport) and get('touch/first')==firstPlan and get('touch/undone')==empty and rows_ok(ui('touch/first'),firstPlan),
        f"桌面 {viewreport[0]['tabs'][0]} 次 Tab 抵達第二桌體積入口。四種手機尺寸點選變更、復原及新增，320×480 另完成匯入空表、新增、匯出、重載與復原。",
        opfiles+paths('touch/log.json','touch/first.png','touch/first.json','touch/undone.json'),viewports=viewreport)
    record('精度與追加修改',richout==precise and get('text/adjusted')==adjusted and rows_ok(ui('text/precise'),precise) and rows_ok(ui('text/adjusted'),adjusted),
        '輸入 0.7234% 與 240.1278 mL，回讀後再改成 1.23456%。比對完整 JSON 與畫面四捨五入值。',
        paths('text/precise.json','text/precise.png','text/adjusted.json','text/adjusted.png'),adjusted=get('text/adjusted')['mixtures'][2],row=ui('text/adjusted')['rows'][2])
    names=['stock-restored','volume-restored','invalidStock','invalidVolume']
    record('原液濃度與終體積必須為正數',all(get('nonpositive/'+n)==original for n in names) and invalid('nonpositive/zero-volume') and invalid('nonpositive/zero-stock'),
        '分別在介面及匯入檔將原液濃度或第二桌體積設為 0，重開後逐欄比對原始資料。',
        paths(*['nonpositive/'+n+'.json' for n in names],*['nonpositive/'+n+'.png' for n in ('zero-volume','zero-stock','invalidStock','invalidVolume')]))
    tiny=ui('tiny/shortage')['visibleText']
    record('低於 0.01 mL 的缺額',get('tiny/shortage')==inputs['shortByTiny'] and 'Stock shortage' in tiny and '<0.01' in tiny,
        '庫存 100.099 mL，需求 100.10 mL，缺額 0.001 mL。畫面顯示 Stock shortage 與 <0.01 mL。',
        ['input/shortByTiny.json']+paths('tiny/shortage.json','tiny/shortage.png','tiny/shortage.ui.json'))
    logs=[y for x in d.glob('*/log.json') for y in read(x)]
    product['downloadCount']=sum('download' in x for x in logs)
    product['runtimeErrors']=[x for x in logs if any(k in x for k in ('error','pageerror','console','requestfailed'))]
    product['counts']={kind:sum(c['status']==kind for c in product['checks']) for kind in ('passed','failed','blocked')}
    print(alias,product['counts'],'additional',len(product['additional']),'downloads',product['downloadCount'],'runtime',len(product['runtimeErrors']))
    for c in product['checks']+product['additional']:
        if c['status']!='passed': print(c['check'],c['actual'],c.get('observations'))
store(out/'functions.json',result)

