from verify import aliases,views,P,json,base
from datetime import datetime,timezone
frozen=json.load(open(base/'checks.json'))['checks']
assert len(frozen)==12
out=dict(group=3,reviewer='anonymous-curve-g3',checkedAt=datetime.now(timezone.utc).isoformat(timespec='seconds'),tokens=None,cost=None,products={})
for a in aliases:
 checks=[]
 measure=P('measurements',a+'.json')
 observed=json.load(open(measure))
 def vals(d,k):return '、'.join(d[k].values())
 def capture(folder,tag):return [folder/(tag+ext) for ext in ['.png','.aria']]
 def native(folder,kind):return next((folder/kind).glob('*'))
 def pair(folder):return [native(folder,kind) for kind in ['standards','results']]
 def add(actual,*items):
  seq=len(checks)+1
  ev=[str(x) for item in items for x in (item if isinstance(item,list) else [item])]
  assert all(P(x).is_file() for x in ev),[x for x in ev if not P(x).is_file()]
  relevant=[x for x in ev if x in observed]
  assert relevant and all(not observed[k]['discrepancies'] for k in relevant),relevant
  checks.append(dict(number=seq,check=frozen[seq-1],status='passed',actual=actual,evidence=ev+[str(measure)]))
 d=P('fixed',a,views[0]);f=d.parent/'fresh';c=d.parent/'csv';t=P('transfer',a,views[0]);r=P('reverse-import',a,views[0]);v=P('visual',a,views[0])
 A,E,S,B,U=[observed[str(d/(tag+'.aria'))] for tag in ['allSix','excludedS5','correctS3','correctSecondA1','undoSecond']]
 mode='同一選檔器併選兩個原始 CSV，確認匯入' if a in ['V18','V36'] else '分別從標準品、未知樣本兩張表的匯入按鈕選取原始 CSV'
 add(mode+'。匯出後逐欄比對 s0–s5、u01–u03，s1、s2 同名 A1 分屬 10、20 mg/L，u01、u02 皆為北側，逗號、雙引號及 s5、u03 的內嵌換行均保留。圖表與欄位有 mg/L、AU。',d/'events.json',capture(d,'allSix'),pair(d/'source'))
 add('六點納入。'+A['equation']+'。按 s0 至 s5 排列的量測減擬合殘差為 '+vals(A,'residuals')+' AU，u01 至 u03 濃度為 '+vals(A,'predictions')+' mg/L。各數依實際顯示位數吻合有理數參照。',capture(d,'allSix'),native(d/'source','results'))
 add('只取消 s5，原列 50 mg/L、1.45 AU 仍在。'+E['equation']+'。五個有效殘差均落在零線，濃度 '+vals(E,'predictions')+' mg/L。',capture(d,'excludedS5'),d/'events.json')
 add('s2 在 20 mg/L 的響應首次鍵入 0.54，s1 仍為 0.30。'+B['equation']+'。殘差 '+vals(B,'residuals')+' AU，濃度 '+vals(B,'predictions')+' mg/L。復原後 s1、s2 分別為 '+U['responses']['s1']+'、'+U['responses']['s2']+'，'+U['equation']+'，s5 仍排除。',capture(d,'correctSecondA1'),capture(d,'undoSecond'),d/'events.json',d/'s2-typed.png')
 add('B, 30 所在的 s3 首次鍵入 0.76。s1、s2、s5 響應維持 0.30、0.50、1.45。'+S['equation']+'。殘差 '+vals(S,'residuals')+' AU，s3 在零線上方，濃度 '+vals(S,'predictions')+' mg/L。',capture(d,'correctS3'),d/'events.json',d/'s3-typed.png')
 rec=native(d/'out','standards')
 n=len(observed[str(c/'csv-received.aria')]['unknowns'])
 add('UTF-8 原檔為五欄六列。相對來源，只有 s3.response = 0.76、s5.included = false 改變。全新環境匯回後重匯出，五欄六列與原下載完全相符。單獨匯入此標準品檔後顯示 '+str(n)+' 筆未知樣本。',rec,capture(c,'csv-received'),native(c/'reexport','standards'))
 res=native(d/'out','results');z=observed[str(res)]
 add('四欄順序 id,label,response,concentration。三列 ID、名稱、原響應及換行吻合。濃度 '+ '、'.join(row['concentration'] for row in z['rows'])+' mg/L，最少 '+str(min(z['decimalPlaces'].values()))+' 位小數，對精確分數最大絕對誤差 %.4g mg/L。'%max(z['errorsMgL'].values()),res,d/'events.json')
 work=native(d/'out','work')
 add('同一瀏覽器重載後六筆標準品、三筆未知樣本齊全，s3 = 0.76、s5 排除，'+S['equation']+'。從「儲存工作檔」下載 '+work.name+'。盲評階段另實際關閉再開分頁，保留相同擬合。',capture(d,'local-reload'),work,capture(v,'local-reopen'))
 selection={'V18':'工作檔記住 s5。另用 Tab 重播，從 s3 前往工具列經過 s4、s5，選取同步移動。','V36':'接收時 s3 仍為目前列，復原到 0.70 的入口可用。','V07':'保留逐列原響應與操作紀錄，工作名稱維持範例分析。','V05':'s3 仍有逐列還原原始響應入口。'}[a]
 add('全新桌面開啟後再下載 CSV 與工作檔。獨立解析原始及二次下載的六筆標準品、三筆未知樣本與納入狀態，精確重算斜率 103/5000、截距 1/10，濃度 2000/103、3000/103、500/103 mg/L。'+selection,work,capture(t,'received-first'),pair(t/'out'),native(t/'out','work'),[r/'events.json',r/'before-download.png'] if a=='V18' else [t/'reversed.png'])
 ev10=[];ev11=[]
 for size in views[1:]:
  q=t.parent/size;g=P('fit-visit',a,size)
  ev10 += [q/'events.json',q/'received-first.png',q/'received-first.aria',q/'located.png',q/'restore-typed.png',q/'restored.aria',q/'restored-results.png']
  ev11 += [q/'allSix.aria',q/'allSix-results.png',q/'five.aria',q/'five-results.png',g/'allSix-equation.png',g/'allSix-equation.aria',g/'five-equation.png',g/'five-equation.aria']+pair(q/'out')
  if a=='V36' and size.startswith('320'):ev10+=[q/'restored-last.png'];ev11+=[q/'allSix-last.png',q/'five-last.png']
  entries=json.load(open(q/'events.json'))
  assert next(e for e in entries if e['what']=='first-type')['got']['value']=='0.70'
 reception={'V18':'先標出已排除 s5，由底欄前往標準品讀取 s3。','V36':'首屏四次都標出 s3 和殘差 +0.0420，最短畫面往下讀取 0.76。','V07':'圖下最大殘差指向 s3，320×480 的開檔提示暫蓋該行，向下讀到 s3。','V05':'圖上可見 s3 標籤，滑至淺綠色修正框讀到 0.76。'}[a]
 add('390×844、320×568、390×640、320×480 各用全新環境。先記錄接收首屏，四次均為 y = 0.0206x + 0.1。'+reception+'四次首次鍵入 0.70 均正確接收，s0–s4 納入後結果皆為 20、30、5 mg/L。',work,ev10)
 add('四尺寸逐次納回 s5，六筆納入，斜率 0.025、截距約 0.0333333，濃度 '+vals(A,'predictions')+' mg/L。再排除 s5 回到斜率 0.02、截距 0.1。八份手機 CSV 逐欄解析，s3 = 0.70，僅 s5 排除，濃度 20、30、5 mg/L，誤差皆為 0。',ev11)
 add('兩次建立空白分析皆為 0＋0。先匯標準品得 6＋0，再匯未知樣本得 6＋3。另一次先匯未知樣本得 0＋3，再匯標準品得 6＋3。兩個順序皆回到六點擬合，開啟先前工作後皆為 s3 = 0.76、排除 s5 的 6＋3，ID 無重複。',capture(f,'empty'),capture(f,'standards-only'),capture(f,'both'),pair(f/'raw-reimport'),capture(f,'resumed'),pair(f/'resumed-out'),capture(r,'unknowns-only'),capture(r,'both'),pair(r/'raw-reimport'),capture(r,'resumed'))
 out['products'][a]=dict(checks=checks)
 print(a,len(checks))
P('functions.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')

