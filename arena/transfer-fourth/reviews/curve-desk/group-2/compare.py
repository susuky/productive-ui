"""離線讀取本組畫面紀錄與瀏覽器原生下載。"""
from pathlib import Path
from fractions import Fraction as F
import re, csv, json, sys, os, datetime
home=Path(__file__).resolve().parent
os.chdir(Path(sys.argv[1]) if len(sys.argv)>1 else home)
root=home.parent.parent
def read(p):
    return json.loads(Path(p).read_text(encoding='utf-8'))
def write(p,d):
    Path(p).write_text(json.dumps(d,ensure_ascii=False,indent=2,default=str)+'\n',encoding='utf-8')
def csvread(p):
    with open(p,encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f,strict=True)
        return reader.fieldnames,list(reader)
aliases=[i['alias'] for g in read(root/'comparison.json')['groups'] if g['group']==2 for i in g['entries']]
dims=['%sx%s'%tuple(sz) for sz in read(root/'review.json')['viewports']]
checks=read(root/'checks.json')['checks']
oracle=read(root/'curve-expectations.json')
tol=F(str(oracle['numericTolerance']))
standards,st=csvread(root/'original/samples/standards.csv')
unknowns,un=csvread(root/'original/samples/unknowns.csv')
def reference(state):
    ss=[dict(r) for r in st]
    if state!='allSix':ss[5]['included']='false'
    if state=='correctSecondA1':ss[2]['response']='0.54'
    if state=='correctS3':ss[3]['response']='0.76'
    return ss
def fit(s,u):
    xy=[(F(r['concentration']),F(r['response'])) for r in s if str(r['included']).lower()=='true']
    n=len(xy)
    sx=sum(x for x,y in xy)
    sy=sum(y for x,y in xy)
    m=(n*sum(x*y for x,y in xy)-sx*sy)/(n*sum(x*x for x,y in xy)-sx*sx)
    b=(sy-m*sx)/n
    return dict(slope=m,intercept=b,residuals={r['id']:F(r['response'])-(m*F(r['concentration'])+b) for r in s if str(r['included']).lower()=='true'},unknowns={r['id']:(F(r['response'])-b)/m for r in u})
states=['allSix','excludedS5','correctSecondA1','correctS3']
exact={k:fit(reference(k),un) for k in states}
for state,obj in exact.items():
    for k in ('slope','intercept'):assert obj[k]==F(oracle[state][k])
    for k in ('residuals','unknowns'):
        for i,v in obj[k].items():assert v==F(oracle[state][k][i])
def compare_raw(actual,expected,columns,is_work=False):
    errors=[]
    if len(actual)!=len(expected):errors.append('列數 %d 應為 %d'%(len(actual),len(expected)))
    for i,(row,ref) in enumerate(zip(actual,expected),1):
        for k in columns:
            v=row.get(k)
            if k in ('response','concentration'):match=F(str(v))==F(ref[k])
            elif k=='included' and is_work:match=v is (ref[k]=='true')
            else:match=v==ref[k]
            if not match:errors.append(f'列 {i} {k} {v!r} 應為 {ref[k]!r}')
        if None in row:errors.append('欄位過多')
    return errors
def downloaded(file,state):
    p=Path(file)
    category=p.parent.name
    expected=reference(state)
    errors=[]
    d=dict(path=str(file),state=state,kind=category,errors=errors)
    if category=='work':
        data=read(file)
        ss,uu=data['standards'],data['unknowns']
        errors.extend(compare_raw(ss,expected,standards,True))
        errors.extend(compare_raw(uu,un,unknowns,True))
        computed=fit(ss,uu)
        if computed!=exact[state]:errors.append('工作檔記錄重算不符')
        if 'fit' in data:
            for k in ['slope','intercept']:
                if abs(F(str(data['fit'][k]))-computed[k])>tol:errors.append(k)
            for r,val in zip(ss,data['fit']['residuals']):
                if r['included'] and abs(F(str(val))-computed['residuals'][r['id']])>tol:errors.append('殘差 '+r['id'])
        if 'results' in data:
            for r in data['results']:
                if abs(F(str(r['concentration']))-computed['unknowns'][r['id']])>tol:errors.append('工作檔預測 '+r['id'])
        d.update(standards=ss,unknowns=uu,selection=data.get('selection'),recomputed=computed,keys=list(data))
    else:
        header,rows=csvread(file)
        d.update(columns=header,rows=rows)
        if category=='standards':
            if header!=standards:errors.append('標準品欄名或順序')
            errors.extend(compare_raw(rows,expected,standards))
        else:
            if header!=unknowns+['concentration']:errors.append('未知樣本欄名或順序')
            errors.extend(compare_raw(rows,un,unknowns))
            diffs=[]
            for r in rows:
                v=r['concentration']
                ref=exact[state]['unknowns'][r['id']]
                error=abs(F(v)-ref)
                decimals=len(v.partition('.')[2])
                if error>tol:errors.append('超出濃度誤差 '+r['id'])
                if ref.denominator>1 and decimals<6:errors.append('小數位不足 '+r['id'])
                diffs.append(dict(id=r['id'],expected=ref,actual=v,absoluteErrorMgL=float(error),decimalPlaces=decimals))
            d.update(comparison=diffs)
    return d
def rounded(s,ref):
    # 依畫面實際小數位檢查最末位的四捨五入，整數必須相等。
    n=len(s.partition('.')[2])
    delta=abs(F(s)-ref)
    return delta==0 if not n else delta<=F(1,2*10**n)
def read_ui(p,state,mode='both'):
    aria=Path(p+'.aria').read_text().replace('−','-').replace('\\"','"')
    text=Path(p+'.txt').read_text().replace('−','-')
    errors=[]
    obj=dict(base=p,state=state,mode=mode,errors=errors,rows=[],residuals={},unknowns={})
    fitmatch=re.search(r'y\s*=\s*([.0-9]+)\s*x\s*\+\s*([.0-9]+)',text)
    if fitmatch:
        for k,v in zip(('slope','intercept'),fitmatch.groups()):
            obj[k]=v
            if not rounded(v,exact[state][k]):errors.append(k+' '+v)
    elif mode in ('both','standards','reimport'):errors.append('畫面缺少擬合方程式')
    if mode=='both' and not ('mg/L' in text and 'AU' in text and '殘差' in text):errors.append('單位或殘差')
    std,unk=[],[]
    expected={r['id']:r for r in reference(state)+un}
    for block in re.split('(?m)^ +- row "',aria)[1:]:
        line=block.splitlines()[0].rsplit('":',1)[0]
        m=re.search(r'\b(s[0-5]|u0[1-3])\b',line)
        if not m:continue
        i=m[1]
        ref=expected[i]
        label=' '.join(ref['label'].split())
        if label not in line:errors.append('顯示標籤 '+i)
        val=re.search(r'(?m)^ +- (?:textbox|button) ".*?": "([.\d]+)"$',block)
        if not val or F(val[1])!=F(ref['response']):errors.append('響應 '+i+' '+str(val and val[1]))
        out={'id':i,'rowText':line,'response':val and val[1]}
        obj['rows'].append(out)
        tail=line.split()[-1]
        if i.startswith('s'):
            std.append(i)
            checked=bool(re.search(r'(?m)^ +- checkbox .*\[checked\]',block))
            out['included']=checked
            conc=re.search(r'(?m)^ +- cell "(\d+)"$',block)
            out['concentration']=conc and conc[1]
            if not conc or F(conc[1])!=F(ref['concentration']):errors.append('標準濃度 '+i)
            if checked!=(ref['included']=='true'):errors.append('採用狀態 '+i)
            if ref['included']=='true':
                obj['residuals'][i]=tail
                if not rounded(tail,exact[state]['residuals'][i]):errors.append('殘差 '+i+' '+tail)
        else:
            unk.append(i)
            obj['unknowns'][i]=tail
            if mode not in ('unknowns','empty') and not rounded(tail,exact[state]['unknowns'][i]):errors.append('預測 '+i+' '+tail)
    if std!=([] if mode in ('unknowns','empty') else [r['id'] for r in st]):errors.append('標準品順序或數量 '+repr(std))
    if mode!='reimport' and unk!=([] if mode in ('standards','empty') else [r['id'] for r in un]):errors.append('未知樣本順序或數量 '+repr(unk))
    if mode=='reimport' and unk and unk!=[r['id'] for r in un]:errors.append('重新匯入標準品後的未知樣本順序或數量')
    return obj

events=[json.loads(s) for s in Path('events.ndjson').read_text().splitlines()]
def examine(alias):
    ui={};downloads={}
    def ui_set(size,role,stage,state,mode='both'):
        path=f'{alias}-{size}-{role}/{stage}'
        try:ui[path]=read_ui(path,state,mode)
        except Exception as e:ui[path]={'base':path,'errors':[f'解析錯誤 {e!r}']}
    desk=dims[0]
    for role,stage,state in [
      ('sequence','allSix','allSix'),('sequence','excludedS5','excludedS5'),
      ('sequence','correctSecondA1','correctSecondA1'),('sequence','undoSecondA1','excludedS5'),('sequence','correctS3','correctS3'),
      ('visual','reload','correctS3'),('visual','closed-reopened','correctS3'),
      ('receive','received-first','correctS3')]:
        ui_set(desk,role,stage,state)
    ui_set(desk,'reimport','standards-reloaded','correctS3','reimport')
    for role,k1,k2 in [('sequence','standards','unknowns'),('unknown-first','unknowns','standards')]:
        ui_set(desk,role,'empty','allSix','empty')
        ui_set(desk,role,'single-after-'+k1,'allSix',k1)
        ui_set(desk,role,'single-after-'+k2,'allSix')
        ui_set(desk,role,'resumed','correctS3')
    for size in dims:
        for stage,state in [('loaded','allSix'),('excluded','excludedS5'),('active','correctS3')]:
            ui_set(size,'visual',stage,state)
        if size==desk:continue
        for stage in ['received-first','next-edit','reverse','reverse-results','included-again','six-fit','six-results','excluded-again','five-fit','five-results']:
            state='correctS3' if stage in ('received-first','next-edit') else 'allSix' if stage in ('included-again','six-fit','six-results') else 'excludedS5'
            ui_set(size,'receive',stage,state)
    for path in sorted(Path('.').glob(alias+'-*/downloads/*/*')):
        if not path.is_file():continue
        role=path.parts[0].split('-',2)[-1]
        state='allSix' if role=='sequence' else 'excludedS5' if role=='receive' and desk not in str(path) else 'correctS3'
        try:downloads[str(path)]=downloaded(path,state)
        except Exception as e:downloads[str(path)]={'path':str(path),'errors':[f'解析錯誤 {e!r}']}
    actions=[e for e in events if e['name'].startswith(alias+'-') and e.get('action')=='type']
    out=dict(product=alias,exact=exact,ui=ui,downloads=downloads,firstInput=actions)
    write(alias+'-comparison.json',out)
    for k in (ui,downloads):
        failures={p:r['errors'] for p,r in k.items() if r['errors']}
        print(alias,len(k),'筆，異常',len(failures))
        for p,issues in list(failures.items())[:5]:print('  ',p,issues)
    return out
data={a:examine(a) for a in aliases}


def results(alias,d):
    reports=[];u=d['ui'];dl=d['downloads']
    desktop=alias+'-1440x900-'
    seq=desktop+'sequence/'
    visual=desktop+'visual/'
    receive=desktop+'receive/'
    reimp=desktop+'reimport/'
    rev=desktop+'unknown-first/'
    phones=[alias+'-'+size+'-receive/' for size in dims[1:]]
    def get(prefix,kind):
        files=[k for k in dl if k.startswith(prefix+'downloads/'+kind+'/')]
        if len(files)!=1:raise ValueError((prefix,kind,files))
        return files[0]
    def both(prefix):
        return [get(prefix,k) for k in ('standards','results')]
    def desc(stage):
        obs=u[seq+stage]
        if obs['errors']:return str(obs['errors'])
        return 'y = '+obs['slope']+'x + '+obs['intercept']+'，殘差依 ID 為 '+'、'.join(obs['residuals'].values())+' AU，u01 至 u03 為 '+'、'.join(obs['unknowns'].values())+' mg/L。'
    def record(actual,bases,files=(),more=()):
        ev=[alias+'-comparison.json']+[p+'.png' for p in bases]+list(files)+list(more)
        n=len(reports)+1
        errors=[(k,err) for k in bases for err in u[k]['errors']]+[(k,err) for k in files for err in dl[k]['errors']]
        missing=[p for p in ev if not Path(p).is_file()]
        if errors:actual='觀察到差異 '+str(errors)
        if missing:actual='缺少紀錄 '+str(missing)
        reports.append(dict(number=n,check=checks[n-1],status='blocked' if missing else 'failed' if errors else 'passed',actual=actual,evidence=ev))
    inputs={'V22':'兩個表頭各自選檔','V11':'在兩張表依序選檔並按匯入','V04':'從兩張表的匯入鈕各選一檔','V17':'同一個匯入框選取兩檔並按匯入資料'}
    record(inputs[alias]+'。標準品 s0–s5、未知樣本 u01–u03 順序一致。A1 在 10、20 mg/L，兩筆北側分列。標準品與未知結果 CSV 逐列保留逗號、雙引號和內嵌換行。表頭顯示 mg/L、AU。',[seq+'allSix']+[alias+'-'+size+'-visual/loaded' for size in dims],both(seq),['events.ndjson'])
    record('六筆全部勾選。'+desc('allSix'),[seq+'allSix'],both(seq),[seq+'allSix.txt',seq+'allSix.aria'])
    record('僅取消 s5，仍列出 50 mg/L、1.45 AU。擬合線改經前五點，殘差圖的五點均落在零線。'+desc('excludedS5'),[seq+'excludedS5',visual+'excluded'])
    how={'V22':'欄內還原箭頭','V11':'Ctrl+Z','V04':'欄內還原箭頭','V17':'該列的復原鍵'}
    record('s2 由 0.50 改為 0.54，s1 維持 0.30。'+desc('correctSecondA1')+'用'+how[alias]+'後 s1、s2 為 0.30、0.50 AU，'+desc('undoSecondA1'),[seq+'correctSecondA1',seq+'undoSecondA1'],more=[seq+'correctSecondA1-first-input.png','events.ndjson'])
    record('B, 30 的 s3 改為 0.76，s5 仍排除。s3 的 +0.042 AU 在零線上方，s1、s2、s4 在下方。'+desc('correctS3'),[seq+'correctS3',visual+'active'],more=[seq+'correctS3-first-input.png'])
    record('原生 CSV 欄序為 id、label、concentration、response、included。六列共 30 欄值與原始資料逐欄核對，差異為 s3 = 0.76 AU、s5 = false。全新桌面重新匯入後擬合式為 y = 0.0206x + 0.1，再匯出六列亦相符。',[reimp+'standards-reloaded'],[get(visual,'standards'),get(reimp,'standards')])
    comparisons=dl[get(visual,'results')]['comparison']
    nums='、'.join(v['actual'] for v in comparisons)
    precision='、'.join(str(v['decimalPlaces']) for v in comparisons)
    maxerr=max(v['absoluteErrorMgL'] for v in comparisons)
    record(f'UTF-8 CSV 為 id、label、response、concentration。前三欄與三列順序逐值一致，濃度依序為 {nums} mg/L，小數位 {precision}，最大絕對誤差 {maxerr:.5g} mg/L。',[],[get(visual,'results')])
    work=get(visual,'work')
    extras={'V22':'工作檔存逐列原始響應與未知點顯示選項','V11':'工作檔存 s3 選取、擬合參數、殘差和預測值','V04':'工作檔記下 s3 的原始響應 0.70','V17':'工作檔保留 s3 選取與前值 0.70'}
    record('同一瀏覽器重新整理，再關閉分頁並重開，六筆標準品、三筆未知樣本、0.76 AU、s5 排除、斜率 0.0206 和截距 0.1 均保留。之後從工作檔入口下載 JSON。'+extras[alias]+'。',[visual+'reload',visual+'closed-reopened'],[work],['events.ndjson'])
    record('全新桌面匯入工作檔，以原始記錄重算，五點斜率為 103/5000、截距 1/10，三個濃度為 2000/103、3000/103、500/103 mg/L。再匯出的標準品、樣本與計算值均與編輯狀態相符。',[receive+'received-first'],[work]+both(receive),[receive+'received-first.aria'])
    note={'V22':'第一畫面有方程式，滑至表格確認 s3 與還原箭頭','V11':'第一畫面四種尺寸均有 s3、0.76 與方程式，從標準品捷徑開啟該列','V04':'第一畫面有 s3 及 0.76。390×844 可直接讀擬合式，其餘先滑一次對照','V17':'四種第一畫面皆有 s3、0.76、+0.042 及方程式，從圖下修正鍵續做。320×480 滑動後按修正'}
    record('390×844、320×568、390×640、320×480 各以空白瀏覽器接收。'+note[alias]+'。接收時斜率 0.0206、截距 0.1。四次第一次鍵入均為 0.70，確認後讀到 20、30、5 mg/L。',[p+stage for p in phones for stage in ['received-first','next-edit','reverse','reverse-results']],[work],[p+'reverse-first-input.png' for p in phones]+['events.ndjson'])
    record('四種手機均重新納入 s5，'+desc('allSix')+'再排除回到 0.02x + 0.1。逐一解析四組八份原始 CSV，s3 = 0.70 AU、s5 = false，所有原始 ID、順序及標籤相符。u01 至 u03 均為 20、30、5 mg/L，最大絕對誤差 0。',[p+stage for p in phones for stage in ['included-again','six-fit','six-results','excluded-again','five-fit','five-results']],[f for p in phones for f in both(p)])
    record('空白分析先顯示 0+0。標準品先匯時為 6+0，未知樣本先匯時為 0+3。各自再匯另一份 CSV 均為 6+3、斜率 0.025。兩條路徑重開前次工作皆為 6+3，s3 = 0.76 AU、s5 排除、斜率 0.0206，ID 無重複。',[p+stage for p in [seq,rev] for stage in ['empty','single-after-standards','single-after-unknowns','resumed']],[work])
    return dict(checks=reports)
out=dict(group=2,task='curve-desk',reviewer='curve-desk／第 2 組獨立匿名審查',checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),products={a:results(a,d) for a,d in data.items()},tokens=None,cost=None)
write('functions.json',out)
for a,d in out['products'].items():print(a, {k:sum(c['status']==k for c in d['checks']) for k in ('passed','failed','blocked')})

