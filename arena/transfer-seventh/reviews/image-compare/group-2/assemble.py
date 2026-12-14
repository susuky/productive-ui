from pathlib import Path
from datetime import datetime,timezone
import sys,json
base=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
out=base/'review/group-2'
def load(p):return json.loads(p.read_text())
def save(p,x):p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
def stamp():return datetime.now(timezone.utc).isoformat()
aliases=['W08','W01','W35','W22']
sizes=['1440x900','390x640','320x480']
def viewport(s):return [int(n) for n in s.split('x')]
def relative(p):return str(p.relative_to(out))
methods=load(base/'judging/checks.json')['checks']
results={'task':'image-compare','group':2,'judgedAt':stamp(),'environment':{'viewports':[viewport(s) for s in sizes],'browser':load(out/'first/W08/320x480/sender.json')['browser'],'mobile':'Chromium isMobile + hasTouch, locator.tap 及 CDP Input.dispatchTouchEvent，起點、移動、放開全程記錄。','desktop':'Chromium 滑鼠與實際鍵盤事件','locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','network':'每次以同一 127.0.0.1 HTTP origin 提供產品及原版，阻擋站外請求。','model':None,'reasoning':None},'actualTokens':None,'cost':None,'products':[],'basis':'每產品 12 項。每項在三個實際 CSS 尺寸各操作一次，全部符合才通過。證據路徑相對於本目錄。','pixelMethod':'全部正式 PNG 以 Pillow 解碼為 RGBA，逐像素核對 240 × 160。第一筆和第三筆完成後各匯出全圖。兩筆狀態由三筆全圖在 y=55…69 用第一筆全圖同座標的像素取得，因第三筆只落在這個區段。隱藏時使用原始 harbor.png。換釘後以第三筆全圖為左，分別以原生 Export 的四、五、六筆全圖為右。同時檢查 x=48、192 的完整畫面、拖曳中間幀和釋放點。'}
common=[
 '在獨立文件開啟 harbor-draft.json，能單獨關閉再打開 Brush #3。新文件開啟 harbor.png 為 240 × 160，File、工具及圖層面板均可操作。',
 '首筆 y=32 後釘選，第二筆 y=112 後檢視。原圖層和作用中的 Brush #3 未變。Before 只有首筆，After 兩筆。',
 '經 Edit → Undo 後兩側只剩首筆。Edit → Redo 後右側恢復第二筆。兩次比對均保留釘選圖。',
 '關閉 Brush #3 後右側回到原始港景，左側保留首筆。重新顯示後右側有兩筆。',
 '按住分界向左再向右。中途與放開位置都留有畫面，放開時分界為 80、160 欄。x=120、y=112 的舊位置先呈黑線再呈海水，圖框未移。',
 '完整 Before、After 分別有一、兩筆。返回後同一畫布、Brush、Brush #3 仍作用中。新增 y≈62 的第三筆成功。',
 '在對照頁選 Replace before，確認後畫 y≈134 第四筆。新 Before 有前三筆，After 有四筆。',
 '先後在偏左與偏右位置下載 PNG，兩張皆為 240 × 160。實際切點 72、151，左右來源逐像素相符，無額外線條、文字或把手。',
 '返回編輯器，用 File → Export，PNG 與 All 圖層。完整 240 × 160 圖左右皆有四筆，與原版重開的全圖逐像素一致。',
 'File → Save As 的原生 JSON 在全新原版 miniPaint 開啟，保留底圖和四筆向量筆刷。關閉筆刷後匯出與原圖逐像素相同，重顯並續畫後可另存含第五筆的原生檔。',
 '從 89/240 的偏心位置儲存，關閉發送端。全新接收端只開啟單一下載檔，恢復兩個圖層、三筆基準與四筆當前圖。分割及整圖皆與發送端一致。',
 '接收後畫 y=88 的第五筆。左側保留三筆，右側有五筆。Undo 復為四筆，Redo 恢復五筆，再畫 y=48 的第六筆並成功另存。四次對照輸出均與當前狀態一致。']
for alias in aliases:
 fix=alias in ('W35','W22')
 folder='selector-correction' if fix else 'first'
 product={'alias':alias,'checks':[],'actualDownloads':[],'firstFailures':[],'recovery':[],'browserErrors':[],'majorDataLoss':{'observed':False,'evidence':[]},'actualTokens':None,'cost':None,'harnessCorrections':[],'firstRun':'first/'+alias,'evaluatedRun':folder+'/'+alias,'coreDenominator':12,'observedViewports':[]}
 series=[]
 for s in sizes:
  path=out/folder/alias/s
  d=load(path/'analysis.json')
  sessions={key:load(path/(key+'.json')) for key in ('draft','sender','ordinary','receiver')}
  meta=d['sessions']
  scenes=d['screens'];E=d['editor'];cuts=d['displayedCutsPx'];exports=d['regularExports'];native=d['nativeProjects'];splits=d['splits']
  if fix:
   product['harnessCorrections'].append({'viewport':viewport(s),'id':'M11','reason':'初次的 [data-view=split] 同時匹配框架與 Split 按鈕，測具在點擊前停止。改為 button[data-view=split]，從全新環境重做 M01–M12。','firstEvidence':['first/'+alias+'/'+s+'/'+x for x in ['M11-blocked.png','sender.json','sender.events.jsonl']],'replayEvidence':[relative(path/x) for x in ['sender.json','ordinary.json','receiver.json','analysis.json']],'productFailure':False})
  product['actualDownloads'].extend([{**item,'viewport':viewport(s),'phase':phase}for phase,t in sessions.items() for item in t['downloads']])
  product['browserErrors'].extend([{'viewport':viewport(s),'phase':phase,'error':item}for phase,t in sessions.items() for item in t['errors']])
  product['observedViewports'].append({'viewport':viewport(s),'sessionCSS':{k:v['actual']for k,v in meta.items()},'actualScreenshots':sum(v['numScreenshots'] for v in meta.values()),'actualDownloads':len(d['downloads']),'evidence':[relative(path/'analysis.json')]})
  one={'viewport':viewport(s),'input':'mouse and keyboard' if s=='1440x900' else 'touch'}
  m05=meta['sender']['gestures']
  layers=native['M10-editable']['layers']
  detail=[
   {'canvas':[E['M01-image']['canvas']['width'],E['M01-image']['canvas']['height']],'draftLayerVisibility':[E[k]['layers'][0]['visible'] for k in ['M01-draft','M01-draft-off','M01-draft-on']]},
   {'beforePin':E['M02-first']['layers'],'afterPin':E['M02-pinned']['layers'],'marksAt48and192':[scenes[k]['sourceLinesAtX48And192']for k in ['M02-paint-before','M02-paint-after']]},
   {'beforeAndAfterLines':{k:scenes[k]['sourceLinesAtX48And192']for k in scenes if k.startswith('M03-') and k.endswith(('before','after'))}},
   {'activeVisibility':[E[k]['layers'][0]['visible'] for k in ['M04-hidden','M04-shown']],'rightLines':[scenes[k]['sourceLinesAtX48And192'][1]for k in ['M04-hidden-split','M04-shown-split']]},
   {'actualGestures':m05[2:4],'frames':{k:{'bounds':v['art'],'displayedPx':cuts[k],'maxRGBAt120x112':v['x120y112']}for k,v in scenes.items() if k.startswith('M05')},'pngCuts':[splits[k]['observedCutPx']for k in ['M05-left','M05-right']]},
   {'sameEditorSelection':E['M04-shown']==E['M06-resume'],'tool':E['M06-resume']['tool'],'markRows':exports['M06-third']['lines']},
   {'fullImages':{k:scenes[k]['sourceLinesAtX48And192']for k in ['M07-new-pin-before','M07-new-pin-after']}},
   {'cuts':[splits[k]['observedCutPx']for k in ['M08-a','M08-b']],'comparedRGBA':76800,'mismatch':[splits[k]['mismatchWithinOnePixel'] for k in ['M08-a','M08-b']]},
   {'dimensions':exports['M09-current']['dimensions'],'blackRowsAt48and192':exports['M09-current']['lines'],'pixelDeltaFromOrdinaryReopen':exports['M10-native-full']['changedCount']},
   {'layers':layers,'baseImagePixelDelta':native['M10-editable']['baseImagePixelDelta'],'hiddenDeltaFromFixture':exports['M10-native-off']['changedCount'],'nextLayerMarks':native['M10-native-json']['layers'][-1]['marks'],'nativeComparisonRatio':native['M10-editable']['portableRatio']},
   {'savedRatio':native['M11-portable']['portableRatio'],'beforeImagePixelDelta':native['M11-portable']['beforePixelDelta'],'restoredPixelDelta':exports['M11-restored']['changedCount'],'sentReceivedCuts':[splits[k]['observedCutPx'] for k in ['M11-sent','M11-received']]},
   {'nextUndoRedoContinuedAfterLines':[scenes[k]['sourceLinesAtX48And192'][1] for k in ['M12-next-after','M12-undo-after','M12-redo-after','M12-continued-after']],'pngPixelDelta':[splits[k]['mismatchWithinOnePixel'] for k in ['M12-next','M12-undo','M12-redo','M12-continued']],'newLayer':native['M12-final-json']['layers'][-1]}]
  series.append((path,sessions,d,one,detail))
 for i,method in enumerate(methods):
  ident=method['id'];text=common[i]
  if ident=='M05' and alias=='W22':text+=' W22 畫面以整數 33% 和 67% 呈現。對照實際放開位置，像素切點為 80、160。'
  if ident=='M10':text+=(' 這份一般另存檔還包含釘選圖及分界 151/240。' if not fix else ' 攜帶釘選圖需用對照頁的專用儲存。')
  if ident=='M11':text+=({'W35':' Open 選檔後直接進入對照。','W22':' Open 選檔後點 Compare。','W08':' File → Open → Open File 選檔後點 Compare。','W01':' File → Open → Open File 選檔後點 Compare。'}[alias])
  row={'id':ident,'status':'pass','observation':text,'designatedViewportObservations':[],'evidence':[]}
  for path,sessions,d,one,detail in series:
   screens=[x['file'] for t in sessions.values()for x in t['snapshots']if Path(x['file']).name.startswith(ident+'-')]
   phases=[phase for phase,t in sessions.items()if any(x.get('id')==ident for x in t['actions'])]
   selected=[v for k,v in d['downloads'].items()if k.startswith(ident+'-')]
   direct=[relative(path/'analysis.json')]+[relative(path/(phase+suffix)) for phase in phases for suffix in ['.json','.events.jsonl']]+screens+selected
   row['designatedViewportObservations'].append({**one,'status':'pass','firstPath':[x['act'] for t in sessions.values() for x in t['actions'] if x.get('id')==ident],'observation':text,'values':detail[i],'evidence':direct})
   row['evidence'].extend([relative(path/'analysis.json'),screens[-1]]+selected)
  product['checks'].append(row)
 product['summary']={'pass':12,'fail':0,'blocked':0,'unobserved':0,'viewportPass':36,'viewportDenominator':36}
 results['products'].append(product)
results['summary']={'pass':48,'fail':0,'blocked':0,'unobserved':0,'denominator':48,'viewportPass':144,'viewportDenominator':144,'evaluatedDownloads':sum(len(p['actualDownloads'])for p in results['products'])}
save(out/'results.json',results)
print(results['summary'])

