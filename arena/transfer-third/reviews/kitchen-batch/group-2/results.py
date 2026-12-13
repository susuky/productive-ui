"""Compile the fixed checklist from the persisted observations and downloaded data."""
from verify import *
checks=load(task/'checks.json')['checks']
def plan_visible(snapshot,plan):
    for recipe,amount in zip(recipes,plan):
        title=recipe['title']
        number=re.search(r'spinbutton "'+title+r'[^"]*": "(\d+)"',snapshot)
        switch=re.search(r'button "(?:切換至「)?'+title+r'」?\s*(\d+) 份"',snapshot)
        if int((number or switch).group(1) if number or switch else 0)!=amount:
            return False
    return True
def active(s):
    return any('蔥花蛋拌飯' in l and ('[pressed]' in l or '調整中' in l or 'heading' in l) for l in s.splitlines())
def compile_one(a):
    data=load(run/(a+'-parsed.json'))
    folder='downloads/'+a+'/'
    section='desktop/'+a+'-'
    def screen(s):return text(run/(section+s+'.txt'))
    def mobile(s):return 'mobile/'+a+'-'+s+'-'
    def verified(*keys):return all(data['shopping'][k]['csvMatches'] and data['shopping'][k]['uiMatches'] for k in keys)
    records=[]
    def add(ok,actual,evidence):
        n=len(records)+1
        records.append(dict(number=n,check=checks[n-1],status='passed' if ok else 'failed',actual=actual if ok else '本次重播在該條件下出現差異，請查列出的實測檔案。',evidence=evidence))
    parsed=a+'-parsed.json'
    entry=screen('plan-import')
    add(data['sameRecipes'] and all(r['title'] in entry for r in recipes),
        '經「匯入食譜」選取五份 JSON，五個 id、菜名、原始份數及完整配方與輸入相符。炊飯 2、蛋拌飯 2、湯 4、煎蛋 1、檸檬蛋 2。',
        [section+'plan-import.txt',folder+'work.json',parsed])
    note=''
    extra=[]
    if a=='V09':
        note=' 另有手機減號被切換菜色觸控區遮住的問題。四個尺寸在 2 份點減號會開啟食譜庫，改點份數欄輸入 1 可完成。'
        if run==here:
            extra=['adapters/positions.txt']+[str(p.relative_to(run)) for p in sorted((run/'adapters').glob('V09-3*17971398*.png'))]
    add(data['samePlan'] and plan_visible(screen('base'),base) and all(plan_visible(screen(s),stages[s]) for s in ['egg3','egg1','removed','undone']),
        '依序加入前四道菜，單獨調成 3、1、2、2 份，檸檬蛋留在食譜庫。後續蛋拌飯改量及湯品移除、復原時其餘菜量保持不變。'+note,
        [section+'base.png',section+'base.txt',folder+'work.json',*extra])
    def subset(ids):
        rows={r['itemId']+':'+r['unit']:r for r in data['shopping']['base']['rows']}
        return all(Decimal(rows[i+':'+u]['quantity'])==r['quantity'] for (i,u),r in quantities(base).items() if i in ids)
    general=[section+'base.png',section+'base-visible.txt',folder+'base.csv',parsed]
    add(verified('base') and subset(['rice-white','chicken-thigh','water','egg','scallion']),
        '畫面與 CSV 一致，蓬萊米 295 g、去骨雞腿肉 360 g、水 805 ml、雞蛋 6 個、青蔥 26 g。',general)
    add(verified('base') and subset(['soy-light','pepper-white','tofu-soft','olive-oil']),
        '薄鹽醬油 31.25 ml、白胡椒粉 0.25 g、嫩豆腐 140 g、橄欖油 10 ml，畫面與 CSV 精度相同。',general)
    add(verified('base') and subset(['shiitake-fresh','shiitake-dried']),
        '「香菇」在畫面與檔案分三列，新鮮 120 g、新鮮 6 個、乾燥 6 g。前兩列同為 shiitake-fresh，第三列為 shiitake-dried。',general)
    add(data['shopping']['base']['csvMatches'],
        '用 UTF-8 讀取下載內容，csv.DictReader 解析出 itemId,name,variant,quantity,unit 五欄，各列依品項 id 和單位比對，共 12 列全數吻合。',[folder+'base.csv',parsed,'verify.py'])
    add(verified('egg3','egg1') and plan_visible(screen('egg3'),stages['egg3']) and plan_visible(screen('egg1'),base),
        '蔥花蛋拌飯 1→3 份後白米 435 g、雞蛋 8 個、薄鹽醬油 38.75 ml、青蔥 38 g、水 960 ml。改回 1 份後 12 列全部回復。',
        [section+s+'.png' for s in ('egg3','egg1')]+[folder+s+'.csv' for s in ('egg3','egg1')]+[parsed])
    add(verified('removed','undone') and plan_visible(screen('removed'),stages['removed']) and plan_visible(screen('undone'),base),
        '移除 2 份香菇豆腐蛋花湯後剩 9 列，水 325 ml、雞蛋 5 個、青蔥 18 g。按復原後四道菜仍為 3、1、2、2 份，12 列復原。',
        [section+s+'.png' for s in ('removed','undone')]+[folder+s+'.csv' for s in ('removed','undone')]+[parsed])
    add(data['sameOriginal'] and '蔥花蛋拌飯' in data['reimport'] and '2 份' in data['reimport'],
        '在備餐量為 1 時下載原配方，JSON 全部欄位與來源一致。原量 2 份，白米 140 g、雞蛋 2 個、醬油 7.5 ml、青蔥 12 g、水 155 ml。於新瀏覽器環境重新匯入顯示原量 2 份。',
        [folder+'egg-rice.json',section+'reimport.png',section+'reimport-visible.txt',parsed])
    add(data['sameRecipes'] and data['samePlan'] and data['active']=='egg-rice' and all(active(screen(s)) and plan_visible(screen(s),base) for s in ['reload','reopen']),
        '重整及關閉分頁重開均停在蔥花蛋拌飯 1 份。重整後由工作檔按鈕實際下載，含五份原食譜、四菜 3／1／2／2 與當前 egg-rice。',
        [section+s+'.png' for s in ['before-reload','reload','reopen']]+[folder+'work.json',parsed])
    def phone_start(s):
        r=load(run/(mobile(s)+'received.json'))
        w,h=map(int,s.split('x'))
        def inside(b):return b['x']>=0 and b['y']>=0 and b['x']+b['width']<=w and b['y']+b['height']<=h
        return r['servings']=='1' and inside(r['field']) and inside(r['plus']) and active(text(run/(mobile(s)+'received-first.txt'))) and bool(re.search(r'spinbutton "蔥花蛋拌飯[^"]*": "3"',text(run/(mobile(s)+'egg3.txt'))))
    position='、'.join(str(round(float(data['phones'][s]['plus']['y']))) for s in dims)
    add(all(phone_start(s) for s in dims),
        '四個新手機環境完成匯入後先截圖，皆可讀到蔥花蛋拌飯、1 份及可按加號。依 390×844、320×568、390×640、320×480，加號上緣約在 y = '+position+' px。首屏直接點兩下加號均變成 3 份。',
        [mobile(s)+'received-first.png' for s in dims]+[mobile(s)+'received.json' for s in dims]+[mobile(s)+'egg3.png' for s in dims])
    add(verified(*dims) and all(plan_visible(text(run/(mobile(s)+'plan.txt')),phone) for s in dims),
        '四尺寸均將蛋拌飯加到 3 份、再加入檸檬蛋 1 份。每份下載都是 13 列，雞蛋 9 個、現榨檸檬汁 3.75 ml、白米 435 g、薄鹽醬油 38.75 ml。關閉分頁再開仍為五菜 3、3、2、2、1 份。'+(' 檸檬蛋由觸控數字欄改為 1。' if a=='V09' else ''),
        [folder+s+'.csv' for s in dims]+[mobile(s)+step for s in dims for step in ['lime1.png','shopping.txt','reopen.png','plan.txt']]+[parsed])
    return {'checks':records}
results={a:compile_one(a) for a in products}
save(run/'functions.json',dict(reviewer='kitchen-blind-2',group=2,tokens=None,cost=None,products=results))
for a,p in results.items():
    print(a,len(p['checks']),'failed',[x['number'] for x in p['checks'] if x['status']!='passed'])

