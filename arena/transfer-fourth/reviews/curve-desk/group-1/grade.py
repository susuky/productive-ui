from verify import *
import datetime
checks=load('../../checks.json')['checks']
parsed=load('native.json')
ui=load('screens.json')
original=load(P(__file__).parent/'first-judgments.json')
def native(d,tag):return next((d/'native'/tag).iterdir())
def fmt(nums):return '、'.join(str(s) for s in nums)
def stats(d,tag):
 r=ui[str(d/(tag+'.txt'))]
 return '斜率 '+r['slope']+'，截距 '+r['intercept']+'，納入列殘差依序為 '+fmt(v['residual'] for v in r['standards'].values() if v['included'])+' AU，u01 至 u03 為 '+fmt(r['predictions'].values())+' mg/L。'
def state(d,tag):return [d/(tag+'.txt'),d/(tag+'.png')]
def numberset(d,tag):return [*state(d,tag),native(d,tag+'-standards'),native(d,tag+'-results')]
def grade(a):
 d=desktop(a);n=P('numeric')/a;blank=P('other-retry')/a/'empty-1440x900';fresh=P('other')/a/'reimport-1440x900';rd=receive(a,sizes[0]);work=native(d,'work');q=parsed[str(native(d,'results'))];z=parsed[str(work)]
 result={'checks':[]}
 def add(actual,evs):
  no=len(result['checks'])+1
  evs=list(dict.fromkeys(str(e) for e in evs))
  errors=[]
  for e in evs:
   if '/native/' in e:errors.extend(parsed[e]['errors'])
   if e in ui:errors.extend(ui[e]['errors'])
  missing=[e for e in evs if not P(e).is_file()]
  helpers=['screens.json','recomputed.json']
  if any('/native/' in e for e in evs):helpers.append('native.json')
  result['checks'].append(dict(number=no,check=checks[no-1],status='blocked' if missing else 'failed' if errors else 'passed',actual=actual+(' '+str(errors or missing) if errors or missing else ''),evidence=evs+helpers))
 route={'V02':'在匯入視窗分別選兩檔後確認','V24':'在匯入視窗一次多選兩檔後確認','V06':'分別按標準品和未知樣本的匯入 CSV','V08':'分別按兩表的匯入鍵'}[a]
 add(route+'。六筆 s0 至 s5 與三筆 u01 至 u03 依原序保留。A1 為 10、20 mg/L，兩筆北側為 0.50、0.70 AU，逗號、引號及內嵌換行逐欄相符。兩張表標示 mg/L、AU。',[n/'actions.json',*numberset(n,'allSix')])
 add('六點皆納入。'+stats(n,'allSix'),numberset(n,'allSix'))
 add('只取消 s5，保留該列 50 mg/L、1.45 AU，曲線與殘差圖更新。'+stats(n,'excludedS5'),numberset(n,'excludedS5'))
 add('s2 由 0.50 改為 0.54，s1 維持 0.30。'+stats(n,'correctSecondA1')+'按復原後兩筆 A1 回到 0.30、0.50，斜率 0.02、截距 0.1，三筆為 20、30、5。',[n/'actions.json',*numberset(n,'correctSecondA1'),*numberset(n,'reverted')])
 add('改的是 s3「B, 30」30 mg/L，響應 0.76 AU，s5 仍排除，兩筆 A1 未動。'+stats(n,'correctS3'),[*numberset(n,'correctS3'),*state(d,'correctS3')])
 add('實際 UTF-8 CSV 的五欄、六列均符合原檔加上 s3=0.76、s5=false。新環境匯入後再次匯出，逐欄一致。',[native(d,'standards'),*state(fresh,'from-csv'),native(fresh,'standards')])
 add('UTF-8 四欄及三列的 ID、名稱、響應、順序與換行逐一相符。濃度 '+fmt(r[3] for r in q['rows'])+' mg/L。小數位數為 '+fmt(q['decimalPlaces'])+'，最大絕對誤差 %.6g mg/L。'%max(q['absErrorMgL']),[native(d,'results'),*state(d,'correctS3')])
 add('先重載頁面，再按儲存工作檔下載 '+work.name+'。關頁後同環境重開，六筆標準、三筆未知、s3=0.76 和 s5 排除都在，擬合為 0.0206x + 0.1。工作檔九筆原始紀錄獨立重算相符。',[*state(d,'reloaded'),work,*state(d,'reopened'),d/'actions.json'])
 carry='沿用檔內撤銷紀錄，復原 s3 後保留 s5 排除' if a in ['V02','V08'] else '復原作用在開檔，返回原六點分析'
 add('新桌面匯入後重匯兩張 CSV 及完整工作檔，逐欄符合原編輯狀態。'+stats(rd,'received-first')+'手機另測得'+carry+'，重做可回到 0.76。',[work,*state(rd,'received-first'),native(rd,'standards'),native(rd,'results'),native(rd,'work'),*state(P('return')/a,'undo-receive'),*state(P('return')/a,'redo-receive')])
 screen_paths=[work];phone_files=[]
 for sz in sizes[1:]:
  t=touch(a,sz);r=receive(a,sz)
  screen_paths.extend([r/'received-first.png',t/'actions.json',*state(t,'received-first'),t/'fit-before.png',t/'s3-before.png',t/'typed.png',*state(t,'back-70'),t/'back-70-predictions.png',t/'back-70-fit.png'])
  if a=='V08':screen_paths.extend([t/'corrected.png',P('plain-submit')/sz/'submitted.txt'])
  phone_files.extend([t/'actions.json',t/'allSix-s5.png',*state(t,'allSix'),t/'allSix-fit.png',t/'allSix-predictions.png',*state(t,'excludedS5'),t/'excludedS5-fit.png',t/'excludedS5-predictions.png',native(t,'standards'),native(t,'results')])
 first={'V02':'首屏標出 s3，最短螢幕由標準品捷徑看完整數值。','V06':'圖中橘色 s3、表中藍色 0.76，滑到對應欄位即可修改。','V08':'六列都在第一屏，短機型須滑到下方核對方程。','V24':'首屏保留 s3 資訊與方程，最短螢幕的開啟通知暫時蓋到讀值。'}[a]
 typed='直接點按鍵入會插進舊值，320 寬得到 00.70.76、390 寬得到 0.700.76，按 Enter 會保留原值。清空後重打正常。' if a=='V08' else '直接點入欄位再鍵入即得到 0.70。'
 add('390×844、320×568、390×640、320×480 均在匯入後先留原畫面。'+first+'四個尺寸皆找到 s3=0.76 與 0.0206x + 0.1。'+typed+'改回後三筆均為 20、30、5 mg/L。',screen_paths)
 detail={'V02':'以頁內捷徑切換三區。','V06':'320 寬需在標準品表內滑至 s5 完整露出。','V08':'可直接操作六列勾選框。','V24':'320×480 需將標準品表內的 s5 滑入可見範圍。'}[a]
 add('四個尺寸均觸控納入 s5，回到斜率 0.025、截距 1/30，三筆顯示 18.666667、26.666667、6.666667。再排除後回到 0.02x + 0.1，各機型的標準品及結果 CSV 逐欄符合 s3=0.70、s5=false，20、30、5 mg/L 的絕對誤差均為 0。'+detail,phone_files)
 add('建立空白分析後兩表為空。先匯入原始標準品只有六筆並產生六點擬合，再匯入三筆未知樣本，兩表下載與原資料相符。接回已存工作檔後 s3=0.76、s5 排除，兩份重匯資料逐列一致，沒有重複 ID。',[*state(blank,'empty'),*state(blank,'standards-only'),*state(blank,'both-original'),native(blank,'both-standards'),native(blank,'both-results'),*state(blank,'received-first'),native(blank,'resumed-standards'),native(blank,'resumed-results')])
 assert len(result['checks'])==len(checks)==12
 return result
if __name__=='__main__':
 out={'task':'curve-desk','group':1,'reviewer':original['reviewer'],'judgedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'products':{a:grade(a) for a in aliases},'tokens':None,'cost':None}
 for a,v in out['products'].items():
  print(a,[(c['number'],c['status']) for c in v['checks'] if c['status']!='passed'] or '12 passed')
 save('functions.json',out)
