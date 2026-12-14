"""Index the submitted runs and the observations described in review.md."""
from pathlib import Path
from datetime import datetime,timezone
from reader import HERE,BASE,ALIASES,SIZES,read,dump
def stamp():return datetime.now(timezone.utc).isoformat().replace('+00:00','Z')
sizes=[[int(x) for x in wh.split('x')] for wh in SIZES]
checks=read(BASE/'judging/checks.json')['heat-sheet']
def paths(a,files,run='core1'):
 return [f'{run}/{a}/{wh}/{f}' for wh in SIZES for f in files]
def describe(a):
 key='original_entries' if a in ['Y15','Y20'] else 'originalEntries'
 prior={'Y15':'原空道保留 heat=2、lane=5，prior 欄也記得 2/5。','Y20':'時間及退賽者保留原位，heat/lane 和 prior_heat/prior_lane 均為 2/5。','Y36':'退賽後現役 heat/lane 為空，prior_heat/prior_lane 為 2/5，空道表列明退賽者。','Y04':'JSON 用退賽者原 heat/lane 2/5 記錄，CSV 另列 previous_heat/previous_lane。'}[a]
 menu={'Y15':'Export → Download meet (.json) → 新環境 Import → Choose file → Import meet','Y20':'Export → Download meet (.json) → 新環境 Open meet file → Open meet','Y36':'Meet file（手機 File）→ Export meet · JSON → 新環境 File → Import meet → Import meet','Y04':'Export（手機 Files）→ Download meet (.json) → 新環境 Import（手機 Files → Import meet）→ 確認匯入'}[a]
 reseed='確認前逐人列出 7 筆道次異動。' if a=='Y15' else '確認窗說明重新編排將覆寫手動配置。'
 printer='手機使用 File → Print heat sheets。' if a=='Y36' else '手機從頂部 Print 直接啟動。'
 return [
 ('切到 E100 後回到 E50，下載 JSON。','20 個 entry_id 唯一，E50 有 12 筆、E100 有 8 筆。Ava Chen 有 S001/North 與 S007/South，S002 的 North, Masters 及 S007 的 note 保留，E50-S012、E100-S014 為未分級。',['h01-fifty.png','h01-hundred.png','h02-initial.json']),
 ('讀初次自動編排並按俱樂部規則獨立重算兩場。','20 筆泳道與整數百分秒全符。E50 第 2 組第 3 道 S004 為 3090，E100 同位置 S004 為 6980。空白的 S012 在 E50 第 1 組第 6 道，S014 在 E100 第 1 組第 4 道。',['h02-initial.json','comparison-details.json']),
 ('開 E50-S007，輸入 00:31.86 → Save time → 重開該列。','S007 的現時由 3615 改為 3186，欄位讀回 00:31.86。仍在第 1 組第 5 道，兩場 20 個位置與其他 19 筆目前資料不變。',['h03-pending.png','h03-readback.json','h03-corrected.json']),
 ('進 E50-S001 的編輯窗，選 Scratch，下載核對。','North 的 Ava Chen 為 scratched，原時 3240，其他 19 人不動。'+prior,['h04-vacant.png','h04-scratch.json']),
 ('開 S003 選換道 → 選第 1 組第 4 道 S011 → Undo 一次 → 同樣再換。','S003、S011 的道次由 3/4 變成 4/3，復原為 3/4，再成 4/3。每步比對 20 筆，更正、退賽和 E100 均保留。',['h05-swap.json','h05-undo.json','h05-repeat.json','h05-restored.png']),
 ('切到 E100，更正 S001 為 01:12.31，回 E50 下載。','E100-S001 從 7230 改為 7231，仍在第 2 組第 2 道。E50-S001 仍為 3240 且退賽，兩場泳道位置維持。',['h06-hundred.png','h06-fifty.png','h06-combined.json']),
 ('全新環境只更正 E50-S007，按 Reseed → Reseed event，再回原視窗下載。','S007 從第 1 組第 5 道改為第 2 組第 5 道，20 筆符合獨立重排。原視窗的 S003/S011 仍為第 1 組 4/3 道。'+reseed,['h07-prior.json','h07-prompt.png','h07-prompt.json','h07-reseed.json','h07-original.json']),
 ('關閉來源分頁，在同一瀏覽環境重新開啟相同網址，下載再開 S007。','重開後 20 筆現況與 20 筆原始值相符，S007 欄位為 00:31.86，S003/S011 的交換、S001 退賽與 E100 成績均在。',['h08-reopened.png','h08-reopened-meet.json','h08-edit.png']),
 (menu+'，再從接收端下載。','來源及接收 JSON 的 '+key+' 逐筆保留 20 筆原始紀錄。entries 的 20 筆現況有 19 人出賽、1 人退賽，所有時間、隊名、泳道、備註一致。',['h09-handoff.json','h09-fresh.png','h09-accepted.png','h09-received.json']),
 ('接收者開 E50-S003，輸入 00:34.21 並儲存，下載 → Undo 一次 → 再下載 → 同機關頁重開後再下載。','第 1 組第 4 道 S003 從 3420 到 3421，Undo 及重開均為 3420。其餘 19 筆與起始資料全符。',['h10-before.png','h10-edited.json','h10-undo.json','h10-reopened-meet.json']),
 ('兩個環境各自選 CSV 下載，以 Python csv.DictReader 逐筆拆欄。','兩份 CSV 均含 20 筆，含逗號的 North, Masters 是同一欄。S007=3186，E100-S001=7231，空白種子保留。'+prior,['h11-source.csv','h11-receiver.csv','comparison-details.json']),
 ('新接收端匯入後先按 Print。另一新接收端獨立匯入相同原生檔，直接產生瀏覽器 PDF。','三尺寸均有 beforeprint 與 afterprint。每份 2 頁、4 組、24 道，逐道對得上 Print 資料、20 筆人名、ID、隊名、時間、1 個退賽空道及 4 個其餘空道。桌面 Tab、Enter 與滑鼠，手機 tap 完成全程。'+printer,['h12-print-events.json','h12-sheets.pdf','h12-sheets.txt','page-1.png','page-2.png','trace.json'])
 ]
files={'task':'heat-sheet','group':3,'judgedAt':stamp(),'environment':{'viewports':sizes,'runtime':'Node 24.15.0, Playwright 1.65.2, Chromium 159.0.8154.6','locale':'en-US','origin':'http://product.test/','network':'One product root per clean BrowserContext, same origin only, service workers blocked.','mobile':'Chromium isMobile=true, hasTouch=true, DPR 1. Native tap, then fill on the focused text field.','desktop':'Mouse plus Tab, Enter, Control+A, typed time and Enter.','reader':'reader.py uses Python csv, integer hundredths and Poppler pdftotext. render.py uses pdftoppm.'},'order':ALIASES,'products':[]}
for a in ALIASES:
 runs={wh:read(HERE/'core1'/a/wh/'trace.json') for wh in SIZES}
 dls=[];errors=[];stopped=[];extra=[]
 for stage in ['verify1','core1','explore1']:
  for wh in SIZES:
   base=HERE/stage/a/wh;t=read(base/'trace.json')
   if 'stopped' in t:stopped.append([stage,wh,t['stopped']])
   for s in t['sessions']:
    errors.extend(s['errors'])
    for x in s['downloads']:dls.append({**x,'file':str((base/x['file']).relative_to(HERE)),'session':s['label']})
   if stage!='verify1':
    for k,x in read(base/'comparison-details.json').items():
     if x['differences']:raise ValueError((a,wh,stage,k,x['differences']))
   if stage=='explore1':
    entry=lambda stem:[v for f,v in read(base/(stem+'.json'))['fields'] if f!='query']
    extra.append({'viewport':wh,'reopened':entry('draft-reopen'),'readback':entry('draft-readback'),'invalid':entry('invalid'),'receivedAfterClose':entry('draft-receiver'),'pending':read(base/'closed-meet.json').get('drafts'),'evidence':str(base.relative_to(HERE))})
 assert not stopped
 product={'alias':a,'checks':[],'actualDownloads':[x['file'] for x in dls],'downloadDetails':dls,'nativePDF':paths(a,['h12-sheets.pdf']),'firstFailures':stopped,'recovery':[],'browserErrors':errors,'majorDataLoss':{'observed':False,'evidence':paths(a,['h09-received.json','h10-reopened-meet.json'])},'viewport':[{'configured':runs[wh]['size'],'observed':[x['target'] for session in runs[wh]['sessions'] for x in session['actions'] if x['verb']=='open']} for wh in SIZES],'additional':extra,'adjacentEvidence':paths(a,['trace.json','draft-readback.png','invalid.png','closed-meet.json','draft-receiver.png','filled.json','filled.csv','fill-undo.json','filled-readback.json'],'explore1')}
 for spec,(first,actual,proof) in zip(checks,describe(a),strict=True):
  product['checks'].append({'id':spec['id'],'title':spec['title'],'status':'pass','firstPath':first,'observation':'三尺寸均完成。'+actual,'evidence':paths(a,proof),'byViewport':{wh:{'status':'pass','comparison':f'core1/{a}/{wh}/comparison-details.json','actions':f'core1/{a}/{wh}/trace.json'} for wh in SIZES}})
 files['products'].append(product)
dump(HERE/'results.json',files)

