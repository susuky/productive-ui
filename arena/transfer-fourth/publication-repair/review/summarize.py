import json,datetime
from pathlib import Path
from PIL import Image
def read(path):return json.loads(Path(path).read_text())
def save(path,val):Path(path).write_text(json.dumps(val,ensure_ascii=False,indent=2)+'\n')
deployment=read('../deployment.json');audit=read('audit.json');http=read('http.json')
entries=read('entries.json');report=read('event.json');image=read('path.json')
site='https://susuky.github.io/productive-ui/arena/'
run=read('observed/runs/transfer4-r12.json')
links={'study':site+'transfer-fourth-study.html','arena':site+'?view=results',
 'reviewedWorkflow':deployment['workflowRun'],'requests':len(http),'ok':sum(x.get('status')==200 for x in http),
 'originalR12':site+run['source'],'r12Result':site+'?view=results&run='+run['id'],
 'correctedR12':site+run['followUp']['correctedSource'],'originalIssue':run['followUp']['evidence'],'repairEvidence':run['followUp']['repairEvidence'],
 'previewTrace':{k:image.get(k) for k in ['webp','webpStatus','display','index','raw','rawStatus','match','png','pngStatus','sourceDisplay']},
 'indexNavigation':read('index-link.json')['navigation'],'fromStudy':read('first-study-nav.json'),
 'paths':[{k:v for k,v in e.items() if k in ('entry','run','w','entrance','results','opened','links','error')} for e in entries],
 'http':http,'imageRecords':'image-pairs.json','note':'http 陣列記錄 160 次公開取得，另列瀏覽器實際走訪及原圖追溯。216 組網址由公開 metadata 與 index 逐筆核對，影像像素使用公開 checkout。'}
save('links.json',links)
checkin=read('evening.json');new=read('event-reopened.json')
record={'來源與公開檔相同':checkin==read('observed/inputs/checkin-desk/samples/evening.json'),
 '人數':len(new['attendees']),'順序正確':report['ordered'],'變更人物':report['onlyChanged'],'其他人物未變':report['allOtherRecordsUnchanged'],
 '重開後全欄相符':report['expectedComplete'],'獨立接收後全欄相符':report['receivedComplete'],'匯入前接收端空白':report['freshReceiver']==[],
 '同來源其他試玩為空白活動':'匯入活動' in report['sibling']['text'] and checkin['event'] not in report['sibling']['text'],
 '修訂備註':next(t['notes'] for t in new['attendees'] if t['id']=='p011'),'原生下載':report['downloads'],'明細':'event.json'}
maps=[]
for stem in ['map-ready-1440','map-320']:
 d=read(stem+'.json')
 native=read('native-'+str(d['w'])+'.json');b=native['before'];z=native['double'];m=native['drag'];a=native['arrow'];s=native['plus']
 events=[x for x in d['events'] if x['type']=='pointerdown']
 maps.append({'寬度':d['w'],'實際接收順序':[x['received'] for x in d['attempts']],'第一輪六站均命中':all(x['ok'] and x['point']['receives'] for x in d['attempts']) and len(d['attempts'])==6,
 '第一至第六點毫秒':round(events[5]['at']-events[0]['at'],1),'第六點至編輯毫秒':round(events[6]['at']-events[5]['at'],1),
 '首次編輯':d['firstEdit'],'首次聚焦備註':d['firstFocus'],'編輯前人名與原值正確':d['beforeTargetOK'],'額外捲動':d['extraScroll'],'選點或編輯重試':d['retries'],
 '選取':d['selected'],'變更點':d['changed'],'只有指定備註修改':d['allPointsExpected'],'交接檔全部符合預期':d['fullExpected'],'接收檔完全相同':d['receivedComplete'],'接收後選取':d['receiverMarker'],'接收前空白':d['receiverKeys']==[],'同情境原版點數':d['original']['fresh'],'原生下載':d['downloads'],'明細':stem+'.json',
 '原生操作':{'空地雙擊或雙點寬度倍率':z['width']/b['width'],'拖曳位移':round(m['x']-z['x'],2),'右鍵平移':round(a['x']-m['x'],2),'鍵盤放大倍率':round(s['width']/a['width'],4),'通過':native['zoomed'] and abs(m['width']-z['width'])<0.5 and m['x']-z['x']>20 and native['panned'] and native['keyZoom'],'畫面與事件':'native-'+str(d['w'])+'.json'}})
early=[]
for key in ['1','3','slow','seen']:
 e=read('import-'+key+'.json');press=next(t for t in e['events'] if t['type']=='click' and t['target']=='import')
 fcp=next(t[1] for t in e['timing']['paint'] if t[0]=='first-contentful-paint')
 early.append({'檔名':'import-'+key+'.json','限速':e.get('network'),'首次受理':e['first'],'再按受理':e.get('retry'),'首繪後首次點按毫秒':round(press['t']-fcp,1),'命中按鈕':press['receives'],'可見':press['visible'],'已啟用':press['enabled'],'使用者事件':press['trusted'],'頁面狀態':press['state'],'處理函式就緒':press['handler']=='function'})
with Image.open('path-r12-active.webp') as published,Image.open('path-r12-active.png') as original:
 same=published.convert('RGBA').tobytes()==original.convert('RGBA').tobytes() and published.size==original.size==(320,480) and b'VP8L' in Path('path-r12-active.webp').read_bytes()[:40]
official=read('observed/results.json')
all_ok=sum('error' not in e and all(e[k]['sw']==e[k]['w']==e['w'] for k in ('entrance','results','opened')) for e in entries)
entrys={'實際開啟且無水平溢出':all_ok,'總數':len(entries),'試玩':sorted(set(e['run'] for e in entries)),'寬度':sorted(set(e['w'] for e in entries)),'獨立試玩標示與原始程式入口':sum('Open isolated preview' in e['disclosure'] and 'Original source' in e['disclosure'] for e in entries),'研究頁說明':'Each live preview keeps its own browser storage. Import a workspace file to continue existing work in a preview.','位置':'研究頁三組表格之後。Arena 詳情有獨立試玩字樣。工作檔帶入方式與原圖索引由研究頁提供。','明細':'entries.json'}
defect=any(not e['首次受理'] and e['首繪後首次點按毫秒']>300 and e['命中按鈕'] and e['已啟用'] and e['可見'] for e in early)
data={'status':'needs_repair' if defect else 'review_recorded','workflow':deployment['workflowRun'],'actualTokens':None,'actualCostUSD':None,'completedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 '判決':'修正版首次匯入待修。資料、選站、跨環境交接、原生地圖及研究數據通過。' if defect else '見各操作明細',
 '入口':entrys,'報到':record,'修正版巡點':maps,'首次匯入':{'首輪桌面':read('map-1440.json').get('error'),'首輪檔':'map-1440.json','載入追查':early,'待修':defect,'重播':'visible-import.cjs','範圍':'此處分開計算進站時的檔案選擇按鈕和成功匯入後的首次六站操作。'},
 '數據':audit['totals'],'正式數據':{'首次':official['firstSubmissions'],'評審':official['anonymousGroups'],'核心通過':sum(sum(c['passes'].values()) for task in official['coreChecks'].values() for c in task),'首次r12':run['summary'],'問題保留':run['followUp']['requiresRepair'],'選定原圖逐像素一致':same},
 '重播':{'方式與依據':audit['guide'],'每組命令':audit['groups'],'範圍':'核對公開命令與來源、實際路徑、語法及準備工具參數。八組與報到第二組之完整歷史重播不在本次操作範圍。'},
 '原始檔':['first-verdict.md','http.json','audit.json','image-pairs.json','links.json'],
 '轉接紀錄':['首份圖層值 plan 被拒，依空白原生匯出改用平面圖。','桌面第一輪等匯入逾時，保留 map-1440.json。等底圖後完成操作，另用限速確認可見按鈕未綁事件。','拖曳過程浮點繪製寬度差約 0.00006 CSS px，按半像素內同寬且位移超過 20 CSS px 判讀，保留 native-1440.json 的第一判。','第一次 GitHub 截圖過早，另存 index-link.json 完整載入導覽。','第一版路徑假設只接受目錄分隔，補納公開原檔連字號命名後 216 筆全數吻合。見 first-layout-check/。']}
save('checks.json',data)
print(data['status'],all_ok,record['重開後全欄相符'],record['獨立接收後全欄相符'],data['正式數據'],[e['原生操作'] for e in maps],early)

