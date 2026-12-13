from parse import *
tasks=load(Path('checks.json'))['checks']
sizes=[f'{w}x{h}' for w,h in load(Path('state.json'))['viewports'][1:]]
products={}
for a in ('P05','P01'):
 data=load(R/(a+'-analysis.json'))
 extra=load(R/(a+'-focus.json'))
 desk='tests/'+a+'-1440x900/'
 phone='tests/'+a+'-320x480/'
 other='reimport/'+a+'-1440x900/'
 sel='selection/'+a+'-'
 back='return-320x480/'+a+'-1440x900/'
 ana=a+'-analysis.json'
 focus=a+'-focus.json'
 assert not data['errors'] and data['original'] and all(d['ok'] for d in data['phone'].values())
 assert all(row['validCSV'] for row in extra)
 assert all(row['matched'] for row in extra if any(k in row['file'] for k in ['replace-','reverse.csv','return-one']) and 'desk-confirm' not in row['file'])
 assert work(R/(a+'-1440x900')/'visual-work.json')['ok']
 checks=[]
 def add(n,actual,evidence):
  assert all((R/f).is_file() for f in evidence),evidence
  checks.append(dict(number=n,check=tasks[n-1],status='passed',actual=actual,evidence=evidence))
 add(1,'一般匯入一次選取四道樣本與檸檬蛋，工作檔逐道比對五份原始食譜、每列食材及原始份數 2、2、4、1、2 全部一致。',[desk+'imported.png',desk+'work.json',ana])
 add(2,'以各道按鈕逐一修改，炊飯 3、蛋拌飯 1、湯 2、煎蛋 2，切換後數值獨立保留。檸檬蛋仍在食譜中，未列入四道菜單。',[desk+'trace.json',desk+'initial.png',desk+'work.json'])
 add(3,'畫面完整文字與實際下載均為白米 295 g、去骨雞腿肉 360 g、水 805 ml、雞蛋 6 個、青蔥 26 g。',[desk+'initial.json',desk+'initial.csv',ana])
 add(4,'畫面與 CSV 按十進位數逐項相等，薄鹽醬油 31.25 ml、白胡椒粉 0.25 g、嫩豆腐 140 g、橄欖油 10 ml。',[desk+'initial.json',desk+'initial.csv',ana])
 add(5,'三列香菇保有新鮮 120 g、新鮮 6 個、乾燥 6 g。畫面有品種與單位，下載的 shiitake-fresh 與 shiitake-dried、單位及數量均一致。',[desk+'initial.txt',desk+'initial.csv',ana])
 add(6,'Python 以 UTF-8 解碼並用 csv.reader 獨立讀取原生下載，表頭 itemId,name,variant,quantity,unit。12 列各有唯一的品項與單位組合，名稱、種類、小數量、單位均符合。',[desk+'initial.csv','parse.py',ana])
 input_result=('桌面點入後直接鍵入得到 3、1。另以桌面工作檔開啟時，已選取的 1 再被點擊會得到 13，明確全選取代可完成。' if a=='P05' else '桌面點入直接輸入先得到 13、反向得到 31。各次實際全選並取代後達成指定結果。')
 add(7,'蛋拌飯改到 3 份時白米 435 g、蛋 8 個、薄鹽醬油 38.75 ml、青蔥 38 g、水 960 ml。回到 1 份後十二列全部還原。'+input_result,[desk+'forward-first.png',desk+'reverse-first.png',desk+'at-three.csv',desk+'at-one.csv',focus,ana])
 add(8,'移除蛋花湯餘 9 列，水 325 ml、蛋 5 個、青蔥 18 g。按復原回到原四道與原份數，各項用量 12 列全數還原。',[desk+'removed.png',desk+'removed.csv',desk+'restored.png',desk+'restored.csv',desk+'work.json',ana])
 add(9,'從目前 1 份的蛋拌飯下載原食譜，整份 JSON 與輸入相同，原始 2 份及薄鹽醬油 7.5 ml 均保留。在全新環境匯入後加入該道，再匯出比對一致。',[desk+'original.json',other+'reimported.png',other+'original.png',other+'reimported-work.json',ana])
 add(10,'切換回蔥花蛋拌飯、回到 1 份後重新載入。畫面仍顯示這道菜與 1 份，所下載工作檔包含完整五道原食譜、四道正確份數及 active recipe egg-rice。',[desk+'before-reload.png',desk+'reloaded.png',desk+'work.json',ana])
 add(11,'四個手機各自全新環境開啟上一步工作檔。初始 scrollY 均為 0，蔥花蛋拌飯、1 份、加減鍵與下載 CSV 都在畫面內，欄位與加號中心可觸及。四個尺寸依序的份數框頂端為 '+'、'.join(str(round(data['phone'][size]['y'],1)) for size in sizes)+' px。',[*[f'tests/{a}-{size}/received.png' for size in sizes],ana])
 result=('四種尺寸直接鍵入即為 3，食譜清單開啟後可直接加檸檬蛋。' if a=='P05' else '直接鍵入先成 13 或 31；明確全選並取代為 3 後完成。兩個 320 寬畫面需向上滑動選單，再加入檸檬蛋並按完成。')
 add(12,'四個手機都完成蛋拌飯 3 份與檸檬蛋 1 份，13 列 CSV 逐列一致，蛋 9 個、檸檬汁 3.75 ml、白米 435 g、醬油 38.75 ml。四次重新載入及各自回傳新桌面後仍保有五道食譜與完整五道份數。'+result,[phone+'forward-first.png',phone+'choose-lime.png',phone+'receiving.csv',phone+'return-work.json',phone+'reopened.csv',back+'desktop-received.csv',back+'desktop-return.json',focus,ana])
 products[a]={'checks':checks}
(R/'functions.json').write_text(json.dumps({'products':products},ensure_ascii=False,indent=2)+'\n')
for a in products:print(a,len(products[a]['checks']),[i['status'] for i in products[a]['checks']])

