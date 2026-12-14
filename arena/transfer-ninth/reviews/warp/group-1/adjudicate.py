from pathlib import Path
import json,copy,datetime,sys
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
read=lambda f:json.loads(Path(f).read_text())
def save(f,j):Path(f).write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
visual=read('visual.json')
fmt=read('../../review-format.json')
refs=read('../../judging/reference.json')
out={**fmt,'group':1,'products':[],'requestedModel':None,'requestedReasoning':None,'startedAt':visual['startedAt'],'visualSavedAt':visual['savedAt'],'actualOrder':visual['actualOrder'],'environment':{'browser':'Chromium 159.0.8154.6','headless':True,'node':'v24.15.0','playwright':'1.65.2','locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','gpu':False,'origin':visual['environment']['host'],'allowedResources':'當件匿名入口及 original 工坊資料，同源伺服器。','desktop':'Tab 導覽、Enter、方向鍵、鍵盤輸入','phones':'isMobile + hasTouch，觸控點按及滑動、外接鍵盤輸入','receiving':'各尺寸等大新工作階段，僅輸入實際下載的改單及內建庫存。','printing':'持有人開啟整經單，Chromium A4、列印背景開啟。逐頁轉圖，另存 pdfinfo 及版面文字。','originalEntry':None},'baseline':'工坊兩份原卡與八筒庫存，沒有起始應用程式。','supplemental':[]}
stems=[
 ['W01-open','W01-fields'],
 ['W01-open','W02-wide','W02-undo','W02-undo-fields'],
 ['W03-W04-stock','W02-undo-fields'],
 ['W03-W04-stock'],
 ['W05-edit','W05-fields'],
 ['W06-added','W06-added-fields','W06-delete','W06-undo','W06-undo-fields','W06-removed','W06-removed-fields'],
 ['W06-removed-fields','W07-resume','W08-handoff-fields'],
 ['W08-handoff-fields','W08-open','W08-received-fields'],
 ['W09-revision-fields','W09-reopen','W09-reopen-fields','W09-original-fields'],
 ['W10-sheet','W10-A4*'],
 ['W11-dusk','W11-fields'],
 ['W12-preview','W12-made-fields','W12-resume','W12-reopen-fields']]
notes=[
 '用原生選檔器讀取 breakwater.json。C01×14、I07×12、T11×4、I07×10、R03×4、C01×12，56 根重複 4 次。內建庫存與各用紗代碼相符。',
 '第三段增至 8，預覽四處陶紅加寬，240 根、30 cm。Undo 回 224 根、28 cm，匯出檔兩段 I07 分列 12、10。',
 '3 件各 62 cm，8% 縮率、兩段間隔各 4 cm、機耗 56 cm。264.88 cm 進位 265 cm，逐紗合計 593.60 m。',
 'C01、I07、T11、R03 取用 275.60、233.20、42.40、42.40 m。I07 現有 230 m，僅此色短 3.20 m。',
 '依序改件數 2、循環 5、第三段 T11×8。60×5 共 300 根、37.5 cm，每根 194 cm。取用 252.20、213.40、77.60、38.80 m，共 582 m，僅 T11 短 12.60 m。',
 '尾端加入 S08×3，刪除後 Undo。新增和復原均 315 根、寬度按原卡為 39.375 cm，S08 用 29.10 m，共 611.10 m。再次移除，逐欄回到改單。',
 '同工作階段關頁重開，Breakwater 名稱、順序、件數 2、重複 5 和 T11×8 都保留，仍顯示短缺 12.60 m。保存後匯出的內容可續編。',
 '以實際下載改單交給同尺寸乾淨工作階段。交件檔與收件後重新匯出的原卡皆逐欄符合 edited.card，6 段有序。',
 '收件端改循環 3、另存下載、關頁重開。180 根、22.5 cm、194 cm。各用 151.32、128.04、46.56、23.28 m，合計 349.20 m，均足。另存及重開匯出都符合 received.card，原交件檔仍是 5 次。',
 '原持有人開啟 Breakwater 整經單。37.5 cm、每 cm 8 根、300 根、每根 194 cm，六段順序及根數 14、12、8、10、4、12 重複 5 次。四色 252.20、213.40、77.60、38.80 m 與 T11 短缺 12.60 m 皆可讀。',
 '另開乾淨環境匯入 dusk.json。單件 108 根、21.6 cm、210 cm、226.80 m。I09 用 75.60 m 短 3.60 m，I07 用 42 m 足夠。',
 '從 New plan 手動建立 Steps，4 根/cm、40 cm、2 件、間隔 6 cm、機耗 35 cm、縮率 5%。I09×10、S08×6 重複 3 次，預覽依序藍黃。重開 48 根、12 cm、125 cm，共 60 m，分別 37.50、22.50 m，兩份輸出逐欄相符。']
adjudication=read('decisions.json')
for a in visual['actualOrder']:
 item=copy.deepcopy(fmt['products'][0])
 item['alias']=a
 item['majorDataLoss']=adjudication[a].get('majorDataLoss',{'observed':False,'evidence':[]})
 item['firstFailures']=adjudication[a].get('firstFailures',[])
 item['recovery']=adjudication[a].get('recovery',[])
 for i,ch in enumerate(item['checks']):
  ch['evidence']=[]
  for obs in ch['designatedViewportObservations']:
   dim='x'.join(map(str,obs['viewport']))
   correction=(a,dim)==('Z19','320x480') and 1<=i<=9
   d=Path('corrections/center' if correction else 'core',a,dim)
   fields=read(d/'readback.json')
   proof=[d/'environment.json',d/'actions.ndjson',d/'readback.json']
   for stem in stems[i]:
    if stem.endswith('*'):proof+=sorted(d.glob(stem))
    else:
     f=d/(stem+'.json')
     if f.is_file():
      proof.append(f)
      if stem.endswith('-fields'):proof.append(Path(read(f)['file']))
      elif f.with_suffix('.png').is_file():proof.append(f.with_suffix('.png'))
   overrides=adjudication[a].get(ch['id'],{}).get(dim,{})
   status=overrides.get('status',adjudication[a]['review'][dim][i])
   note=overrides.get('observation',notes[i])
   if correction:note+=' 首趟捲動落在移位把手，另存錯位及逐次復原紀錄。此項用未經移位的首個合規動作判讀。'
   if correction:proof.extend([Path('corrections/intent.json'),Path('corrections/recovery/Z19/320x480/undo-7-fields.json'),Path('core/Z19/320x480/actions.ndjson'),Path('core/Z19/320x480/W02-wide.png'),Path('core/Z19/320x480/W02-undo-Breakwater.json')])
   if i==5 and a in ('Z19','Z23'):note+=' 畫面寬度顯示 39.38 cm，與 315 ÷ 8 四捨五入至小數兩位一致。'
   if i==6:
    proof.extend(sorted(Path('resume',a,dim).glob('*')))
    note+=' 另將同尺寸原生改單開啟、關頁重開，改為 3 次後下載，逐欄符合接手值。'
   if i==9:note+=' '+adjudication[a]['paper']
   obs.update(status=status,observation=note,evidence=list(dict.fromkeys(map(str,proof+overrides.get('extra',[])))))
   ch['evidence']+=obs['evidence']
  statuses=[o['status'] for o in ch['designatedViewportObservations']]
  ch['status']='failed' if 'failed' in statuses else 'passed' if set(statuses)=={'passed'} else 'blocked' if 'blocked' in statuses else 'unobserved'
  ch['observation']='三尺寸均符合。'+notes[i] if ch['status']=='passed' else '、'.join(str(x['viewport'][0])+' '+x['status'] for x in ch['designatedViewportObservations'])
 out['products'].append(item)
out['sequenceNotes']=['Z35、Z19、Z11、Z23 依序開始，每件先桌面，再 390、320。Z11 桌面停在建立 Steps 的視窗時，另開隔離環境處理已發現的 Z19 誤觸及復原，後回到原視窗。','主流程結束後依相同次序，以 W08 改單另行觀察 W07 重開後的下一次編輯。','原始意圖、手勢、實際移動與可逆結果另存於 corrections。未發生需以同等意圖比對的未預見資料損失。']
out['savedAt']=now()
save('results.json',out)

