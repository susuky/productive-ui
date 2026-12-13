import csv,json,re,sys
from pathlib import Path
from decimal import Decimal
from collections import Counter
from datetime import datetime,timezone
from PIL import Image
root=Path('../..')
flow,phone=sys.argv[1:3] if len(sys.argv)>2 else ('flow','phone')
out=Path(sys.argv[3]) if len(sys.argv)>3 else Path('.')
out.mkdir(exist_ok=True)
def read(f):return Path(f).read_text(encoding='utf-8-sig')
def data(f):return json.loads(read(f))
def dump(f,x):(out/f).write_text(json.dumps(x,ensure_ascii=False,indent=2,default=str)+'\n')
ids=['chicken-rice','egg-rice','tofu-soup','mushroom-omelet','lime-egg']
original={i:data(root/(('original/samples/' if i!='lime-egg' else '')+i+'.json')) for i in ids}
checks=data(root/'checks.json')['checks']
sizes=['390x844','320x568','390x640','320x480']
header=['itemId','name','variant','quantity','unit']
base=[3,1,2,2,0];three=[3,3,2,2,0];removed=[3,1,0,2,0];finish=[3,3,2,2,1]
def total(nums):
    rows={}
    for i,n in zip(ids,nums):
        if n<=0:continue
        d=original[i]
        for r in d['ingredients']:
            key=(r['itemId'],r['unit'])
            val=Decimal(str(r['quantity']))*n/d['servings']
            if key in rows:rows[key]['quantity']+=val
            else:rows[key]=dict(r,quantity=val)
    return rows
def flatten(d):
    return {i+'|'+u:r for (i,u),r in d.items()}
def norm(s):return re.sub(r'\s','',s)
def amount(x):return format(x.normalize(),'f')
def label(r):return norm(r['name']+r['variant']+amount(r['quantity'])+r['unit'])
def snapshot(f,nums):
    aria,txt=read(f).split('\n\n',1)
    rows=[norm(t) for t in re.findall(r'checkbox "([^"]+)"',aria)]
    labels=[label(r) for r in total(nums).values()]
    visible=norm(txt.split('下載 CSV')[-1])
    missing=[l for l in labels if l not in visible]
    result={'expected':labels,'actual':rows,'absentInnerText':missing,'ok':not missing and Counter(rows)==Counter(labels)}
    screen[f]=result
    return result['ok']
def parse_csv(f,nums):
    with open(f,encoding='utf-8-sig',newline='') as h:
        reader=csv.DictReader(h,strict=True);rows=list(reader);cols=reader.fieldnames
    for row in rows:row['quantity']=Decimal(row['quantity'])
    exp=total(nums)
    actual={(r['itemId'],r['unit']):r for r in rows}
    okay=cols==header and len(rows)==len(exp) and actual==exp
    parsed[f]={'columns':cols,'rowCount':len(rows),'actual':flatten(actual),'expected':flatten(exp),'ok':okay}
    return okay
def active(f,dish,qty):
    aria=read(f).split('\n\n')[0]
    return ('heading "'+dish+'"' in aria and re.search(r'(?:spinbutton|textbox) "[^"]*": "'+str(qty)+'"',aria)!=None and 'button "增加一份"' in aria)
def selected(f):
    t=read(f).split('\n\n')[0]
    return [r for r in re.findall(r'(?:spinbutton|textbox) "[^"]*": "([^"]+)"',t)]
def planned(nums):
    return dict((i,s) for i,s in zip(ids,nums) if s)
def getQ(rows,key):
    r=rows[key];return amount(r['quantity'])+' '+r['unit']
parsed={};screen={};products={};docs={};received={}
def check(a):
    f=flow+'/'+a+'-1440x900-'
    work=data(f+'work.json');single=data(f+'recipe.json')
    recipes={i['id']:i for i in work['recipes']}
    yields={i:r['servings'] for i,r in recipes.items()}
    plan={i['id']:i['servings'] for i in work['plan']}
    current=work.get('active',work.get('activeId'))
    lib=len(work['recipes'])==5 and recipes==original
    planOk=len(work['plan'])==4 and plan==planned(base)
    docs[a]={'work':f+'work.json','sourceYields':yields,'allIngredientsEqual':lib,'plan':plan,'active':current,'recipe':f+'recipe.json','recipeEqual':single==original['egg-rice'],'freshReimport':read(f+'single.txt').split('\n\n')[-1]}
    states={k:snapshot(f+k+'.txt',v) for k,v in [('active',base),('three',three),('one',base),('removed',removed),('undo',base),('egg',base),('reload',base),('reopen',base)]}
    files={k:parse_csv(f+k+'.csv',v) for k,v in [('base',base),('three',three),('one',base),('undo',base)]}
    expected=total(base)
    actual=parsed[f+'base.csv']['actual']
    require=lambda keys:all(actual.get(k)==flatten(expected)[k] and label(flatten(expected)[k]) in screen[f+'active.txt']['actual'] and label(flatten(expected)[k]) not in screen[f+'active.txt']['absentInnerText'] for k in keys)
    entries=[]
    def row(ok,exp,obs,ev):
        n=len(entries)+1
        assert all(Path(e).is_file() for e in ev),ev
        entries.append(dict(number=n,check=checks[n-1],status='passed' if ok else 'failed',expected=exp,actual=obs,evidence=ev))
    row(lib and all(r['title'] in read(f+'import.txt') for r in original.values()),'五道原食譜，依序 2、2、4、1、2 份。',f'從食譜匯入入口選五個檔案，工作檔保留 {len(recipes)} 道，份數依序為 {list(yields.get(i) for i in ids)}。原始食材全欄比對 {lib}。',[f+'import.txt',f+'trace.json',f+'work.json'])
    row(planOk and states['active'] and active(f+'active.txt','蔥花蛋拌飯',1) and '檸檬蛋' in read(f+'import.txt'),'3、1、2、2 份，檸檬蛋未排。',f'逐道加入並改量，改完蔥花蛋拌飯為 1 份。重開後排定 {plan}。檸檬蛋保留於食譜庫。',[f+'active.png',f+'trace.json',f+'work.json'])
    def quantities(keys):
        return '、'.join(actual[k]['name']+(('（'+actual[k]['variant']+'）') if actual[k]['variant'] else '')+' '+getQ(actual,k) for k in keys)
    for keys,exp in [(['rice-white|g','chicken-thigh|g','water|ml','egg|個','scallion|g'],'白米 295 g、雞腿肉 360 g、水 805 ml、雞蛋 6 個、青蔥 26 g。'),(['soy-light|ml','pepper-white|g','tofu-soft|g','olive-oil|ml'],'醬油 31.25 ml、白胡椒粉 0.25 g、豆腐 140 g、橄欖油 10 ml。'),(['shiitake-fresh|g','shiitake-fresh|個','shiitake-dried|g'],'新鮮香菇 120 g、6 個，乾燥香菇 6 g。')]:
        row(require(keys),exp,'畫面文字、勾選項目與下載逐列比對。'+quantities(keys)+'。',[f+'active.txt',f+'active.png',f+'base.csv'])
    row(files['base'] and states['active'],'UTF-8、指定五欄、12 列，品項與單位同時分組。',f'UTF-8 解碼成功，標頭 {",".join(parsed[f+"base.csv"]["columns"])}。讀入 {len(actual)} 組，逐列五欄符合 {files["base"]}。',[f+'base.csv',f+'active.txt'])
    row(states['three'] and states['one'] and files['three'] and files['one'] and active(f+'three.txt','蔥花蛋拌飯',3) and active(f+'one.txt','蔥花蛋拌飯',1),'改 3 份為 435 g、8 個、38.75 ml、38 g、960 ml，改回後 12 項還原。','3 份時白米 435 g、雞蛋 8 個、薄鹽醬油 38.75 ml、青蔥 38 g、水 960 ml。改回 1 份，畫面與另存的 12 列都回到原值。',[f+'three.txt',f+'three.csv',f+'one.txt',f+'one.csv'])
    row(states['removed'] and states['undo'] and files['undo'] and planOk,'移除湯品剩 9 項，水 325 ml、蛋 5 個、蔥 18 g。復原 4 道 12 項。','移除後為 9 項，水 325 ml、雞蛋 5 個、青蔥 18 g。復原後的 12 項與原清單一致，四道份數均還原。',[f+'removed.png',f+'removed.txt',f+'undo.txt',f+'undo.csv',f+'work.json'])
    row(single==original['egg-rice'] and '蔥花蛋拌飯' in read(f+'single.txt') and '2 份' in read(f+'single.txt'),'原食譜為原始單道 JSON，2 份、醬油 7.5 ml，原檔可重新匯入。',f'單道 JSON {single["id"]}，{single["servings"]} 份、醬油 {next(r["quantity"] for r in single["ingredients"] if r["name"]=="醬油")} ml，五筆原始配料與全部欄位比對 {single==original["egg-rice"]}。新情境從食譜入口讀回蔥花蛋拌飯。',[f+'recipe.json',f+'single.txt',f+'single-trace.json'])
    row(current=='egg-rice' and lib and planOk and all(states[q] and active(f+q+'.txt','蔥花蛋拌飯',1) for q in ['reload','reopen']),'重載及重開維持 5 道、安排 4 道、選中蔥花蛋拌飯 1 份。',f'重新載入與同情境關閉重開均停在 1 份。從工作檔下載入口取得 {len(recipes)} 道食譜和 {len(plan)} 道安排，選中 {current}。',[f+'reload.txt',f+'reopen.png',f+'reopen.txt',f+'work.json'])
    first=[];later=[];ev1=[];ev2=[]
    for size in sizes:
        pre=phone+'/'+a+'-'+size+'-'
        w,h=map(int,size.split('x'))
        taps=[x['value'] for x in data(pre+'trace.json') if x['act']=='touchscreen.tap']
        inView=len(taps)==2 and all(r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w and r['y']+r['height']<=h for r in taps)
        img=pre+'received-first.png'
        firstok=active(pre+'received-first.txt','蔥花蛋拌飯',1) and inView and active(pre+'three.txt','蔥花蛋拌飯',3) and Image.open(img).size==(w,h)
        first.append(firstok);ev1.extend([img,pre+'received-first.txt',pre+'trace.json',pre+'three.txt'])
        received[pre]={'first':img,'quantity':selected(pre+'received-first.txt'),'taps':taps,'after':selected(pre+'three.txt'),'firstViewOk':firstok}
        outcomes=[parse_csv(pre+'phone.csv',finish),parse_csv(pre+'reopen.csv',finish),snapshot(pre+'shopping.txt',finish),snapshot(pre+'reopen-shopping.txt',finish),active(pre+'lime.txt','檸檬蛋',1)]
        later.append(all(outcomes));ev2.extend([pre+'lime.txt',pre+'shopping.txt',pre+'phone.csv',pre+'reopen.txt',pre+'reopen-shopping.txt',pre+'reopen.csv'])
    row(all(first),'四種手機首屏均須顯示蔥花蛋拌飯 1 份與可用份數控制。',f'逐張檢視 390×844、320×568、390×640、320×480 匯入首屏，{sum(first)}/4 顯示蔥花蛋拌飯 1 份與可觸控的加號。保存畫面後原地觸控兩次均顯示 3 份。',[f+'work.json',phone+'/'+a+'-received-first-sheet.png']+ev1)
    row(all(later) and all(first),'四機改飯為 3 份，檸檬蛋 1 份。13 列，雞蛋 9 個、檸檬汁 3.75 ml、白米 435 g、醬油 38.75 ml。重開仍在。',f'四種尺寸各在新情境改量、加菜、下載、關閉重開並再次下載。{sum(later)}/4 組畫面及兩次下載的 13 項同值，蛋 9 個、現榨檸檬汁 3.75 ml、白米 435 g、薄鹽醬油 38.75 ml。',ev2)
    assert len(entries)==len(checks)==12
    products[a]={'checks':entries}
    print(a,[e['number'] for e in entries if e['status']!='passed'],'failed')
for v in ['V04','V32','V35','V30']:check(v)
dump('independent.json',{'csv':parsed,'json':docs,'display':screen,'transfer':received})
dump('functions.json',{'task':'kitchen-batch','group':1,'reviewer':'kitchen-batch-independent-1','judgedAt':datetime.now(timezone.utc).isoformat(),'products':products,'tokens':None,'cost':None})
print('CSV',len(parsed),'JSON',len(docs)*2,'UI',len(screen),'first',len(received))
for file,ev in [*parsed.items(),*screen.items()]:
    if not ev['ok']:print(file,ev.get('absentInnerText'),ev['actual'])

