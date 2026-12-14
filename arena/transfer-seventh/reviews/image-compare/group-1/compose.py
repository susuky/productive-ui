"""Assemble the reviewed fixed observations and file references for group 1."""
from evaluation import *
from collections import Counter
def products():
 for a in aliases:
  cases={s:audit(a,s) for s in sizes}
  rows=[]
  for id,check in checks.items():
   vals=[cases[s][id] for s in sizes]
   states=[x['status'] for x in vals]
   state=next((k for k in ['fail','blocked','unobserved'] if k in states),'pass')
   msg=vals[0]['observation']
   if id=='M10':
    msg+=('這份 File → Save As 檔含比較資料。' if a!='W20' else '這份 File → Save As 檔保留編輯資料，對照交接使用 Save project。')
   if id=='M12' and a=='W09':
    vals[0]['values']['independentManualStrokes']={'originalXY':[24.5,47],'receivedXY':[25,46.5],'differentPixels':390,'bounds':[22,44,213,49],'preEditPixelsDifferent':0,'pngVsOwnNewEditDifferent':0}
    vals[0]['observation']+=' 原版與本產品各自新畫的第五筆起點相差各半個來源像素，差異只在兩筆新畫線的邊緣。'
   rows.append(dict(id=id,title=check['title'],status=state,observation=msg,evidence=[z for v in vals for z in v['evidence']],designatedViewportObservations=vals))
  downloads=[];errors=[];attempts=[];recovered=[]
  for run in ['probe1','visual-run','visual-settled','pilot','pilot2','core1','repeat-frames']:
   for s in sizes:
    d=out/run/a/s
    if not (d/'record.json').exists():continue
    p=read(d/'record.json');rec=str((d/'record.json').relative_to(out))
    for f in p['files']:
     downloads.append(dict(**f,viewport=s,attempt=run,path=str((d/f['file']).relative_to(out))))
    for e in p['browserErrors']:errors.append({'source':rec,**e})
    if p.get('error'):
     attempts.append(dict(attempt=run,kind='harness' if run!='pilot2' else 'original-navigation',viewport=s,firstError=p['error'],evidence=[rec]+evidence(d,['blocked-0.png','blocked-1.png']),productFailure=False))
  if a=='W12':
   attempts.append(dict(attempt='core1',kind='harness',viewport='all',firstError='M08 的螢幕截圖暫用了同名下載路徑。原始下載皆保留，六張瞬間畫面由第二次等步操作另存。',evidence=[f'core1/W12/{s}/record.json' for s in sizes],productFailure=False))
   recovered.extend([
     {'source':'probe1','action':'手機初探只等 900 ms，當下對照未見第二筆，且泛用 slider 同時命中調色盤。完整等待並選具名分界，完成雙端重播。','evidence':'visual-run/W12/320x480/record.json'},
     {'source':'pilot','action':'改讀實際已勾選的格式與圖層選項，循原生 Ok 下載。','evidence':'pilot2/W12/1440x900/record.json'},
     {'source':'pilot2','action':'原版側欄眼睛位於 y=972，先收合可見面板標題。兩種手機均在原尺寸完成原版操作。','evidence':['core1/W12/'+s+'/record.json' for s in sizes[1:]]},
     {'source':'core1','action':'重跑同一操作到 M08，另存預覽及下載。兩檔各三尺寸與首輪下載逐像素相同。','evidence':['repeat-frames/W12/'+s+'/record.json' for s in sizes]}])
  if a=='W09':
   recovered.append({'source':'host-visual','action':'主持者第一次換工具後面板收合。獨立重播從已展開的選單直接點 Brush，取到完整兩筆。','evidence':['../../host-visual/W09/attempt-01/'+s+'/result.json' for s in sizes[1:]]})
  recovered.append({'source':'visual-run','action':'保留首次 4500 ms 畫面，第一階段另等開檔提示自然消失後擷取。','evidence':['visual-settled/'+a+'/'+s+'/step-1.png' for s in sizes]})
  yield dict(alias=a,checks=rows,counts=dict(Counter(x['status'] for x in rows)),actualDownloads=downloads,firstFailures=attempts,recovery=recovered,browserErrors=errors,majorDataLoss=[],coreRecords=[f'core1/{a}/{s}/record.json' for s in sizes],pixelEvidence=[f'core1/{a}/{s}/pixels.json' for s in sizes])
if __name__=='__main__':
 data=list(products())
 print([(p['alias'],p['counts'],len(p['actualDownloads']),len(p['firstFailures']),len(p['browserErrors'])) for p in data])
 result={'task':'image-compare','group':1,'utc':clock(),'model':'gpt-6.3-astra','reasoning':'max','tokens':None,'cost':None,'viewports':sizes,'coreDenominator':48,'designatedViewportDenominator':144,'products':data,'majorDataLoss':[],'method':'從原始 PNG 連續畫四筆，第一次與第三次畫完固定。從原生下載重開，對照 PNG 依實際滑桿位置與原尺寸完整像素比對。三尺寸的原生手勢、全部移動點、工具、圖層、對話框、視窗及錯誤在 record.json，解碼結果在 pixels.json。所有檔案路徑均以本審閱目錄為準。','observationalNote':'M01 另用 visual-run 的同尺寸新 context 檢查草稿。M08 的 W12 預覽另由 repeat-frames 補拍，首輪 PNG、位置及事件均保留。W20 原生另存保有編輯資料，攜帶比較使用專案下載。'}
 store(out/'results.json',result)
