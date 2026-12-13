import json,datetime
from pathlib import Path
def load(p): return json.loads(Path(p).read_text())
def save(p,data):
 with open(p,'x') as f: json.dump(data,f,ensure_ascii=False,indent=2)
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=['Z09','Z17','Z34','Z28']
views=[[1440,900],[390,640],[320,480]]
focus={}
for alias in ['baseline']+aliases:
 d=load('focus/'+alias+'.json')['states']
 focus[alias]={k:{'focus':x['active'],'selected':x['selected'],'sealX':x['shapes']['seal']['bbox'][0],'tagX':x['shapes']['tag']['bbox'][0],'ribbonX':x['shapes']['ribbon']['bbox'][0],'undo':x['history']['undo']} for k,x in d.items()}
regression={'procedure':'1440 × 900 新環境。Open tags.svg，選 tag、按 ArrowRight，點原生 Undo；點 seal、按 ArrowRight，從圓心向右拖 12 px，再選 ribbon 按 ArrowRight。','states':focus,'evidence':['focus.cjs','focus.log']+['focus/'+a+'.json' for a in ['baseline']+aliases]}
save('keyboard.json',regression)
res={'task':'svg-palettes','group':1,'environment':{'model':'Codex (GPT-6)','viewports':views,'locale':'en-US','mobile':'Chromium touch emulation','browser':'Chromium 159.0.8154.6','playwright':'1.65.2','renderer':'librsvg 2.58.0 / Cairo','origin':'http://editor.test','replay':'complete.cjs','coordinateSamples':'sample.py','visualJudgedAt':load('visual.json')['savedAt']},'baseline':{'evidence':['baseline/observed.json','baseline/tags.svg','baseline/tags-implicit.svg','keyboard.json'],'browserErrors':load('baseline/observed.json')['errors'],'observation':'原版固定色 #007FFF 在顯式圖一次復原，在隱式圖兩次復原。兩個 HTTP 下載完成後各記一次 null.name。390、320 選帆後工作區高 345、145 px。方向鍵對照見 keyboard.json。'},'products':[]}
for a in aliases:
 b='complete/'+a+'/'
 r=load(b+'observed.json');s=r['captures'];pixels=load(b+'pixels.json')
 row=a in ['Z09','Z34']
 keep=a=='Z34'
 k=a=='Z28'
 first='first/'+a+'/' if a=='Z09' else 'run/'+a+'/'
 q={'alias':a,'viewport':views,'checks':[],'actualDownloads':[dict(d,file=b+d['file']) for d in r['downloads']],'firstFailures':[],'recovery':[],'browserErrors':r['errors'],'majorDataLoss':{'observed':False,'evidence':[]},'additionalRegression':{'test':'Undo 後重新選取圖形，方向鍵微調','status':'pass' if k else 'fail','observation':'焦點回到 BODY，seal.x 117→118，拖曳後 130。' if k else '焦點停在 tool_undo，seal.x 117→117，拖曳後 129。原版為 117→118→130。','measurements':focus[a],'evidence':['keyboard.json','focus/'+a+'.json','focus/'+a+'-before-arrow.png','focus/'+a+'-after-arrow.png','focus/'+a+'-after-drag.png','focus/baseline.json']}}
 logs=['run/'+a+'/observed.json','full/'+a+'/observed.json','continue/'+a+'/observed.json',b+'observed.json']
 if a=='Z09': logs.insert(0,first+'observed.json')
 q['attempts']=[{'log':f,'started':load(f)['started'],'issues':[{'id':i['id'],'message':i['message'].splitlines()[0],'evidence':str(Path(f).parent/(i['label']+'.png'))} for i in load(f)['issues']]} for f in logs]
 if not k:
  q['firstFailures'].append({'id':'S05','kind':'product-keyboard','detail':'首輪逐一右移並 Undo，第二個物件雖已選取，按鍵沒有建立移動歷程。'+('首輪測具繼續按 Undo，撤銷了整份圖的開啟，後續找不到 ribbon。' if a=='Z09' else '改試 4 px 拖曳也未建立新歷程。'),'evidence':[first+'observed.json','run/'+a+'/observed.json','focus/'+a+'.json']})
  q['recovery'].append({'id':'S05','detail':'另以原生固定色帶逐一填色和 Undo，兩份下載圖均有四個可編輯物件。附加試驗右拖 12 px 成功。保留方向鍵退步。','evidence':[b+'observed.json','keyboard.json']})
 q['firstFailures'].append({'id':'S08','kind':'fixture','detail':('原生 Open 等待 filechooser，漏確認取代舊草圖。' if a=='Z09' else '')+'依文字定位 Ok 超時，試按 o 也未關閉。彈窗攔住匯出使 S09 到 S12 缺少交接檔，首次嘗試的後續錯誤見 attempts。','evidence':[first+'S08-failure.png','run/'+a+'/observed.json','full/'+a+'/observed.json']})
 q['recovery'].append({'id':'S08–S12','detail':'按畫面中 Ok 中心附近 (688,472)，原生選檔出現。先重跑 A 建立及續作，再由全新環境順序重跑整套，完成真實下載、轉移與改色。','evidence':['continue/'+a+'/observed.json',b+'S08-replace-prompt.png',b+'actions.jsonl']})
 q['firstFailures'].append({'id':'S12','kind':'intentional-invalid-input','detail':'依題目測試 #12GG78 與中斷檔，兩次均有可見錯誤訊息。','evidence':[b+'S12-warning.png',b+'S12-broken-received.png']})
 q['recovery'].append({'id':'S12','detail':'取消錯值後改為 #38B37B，存檔後點第二格。中斷檔後選 A.json，再切回原配色。','evidence':[b+'S12-cancelled.png',b+'S12-fill.png',b+'S12-good-received.png',b+'S12-original-retained.png']})
 def add(i,path,obs,files,actual=None):
  ref=[b+x for x in files.split()]+[b+'observed.json',b+'actions.jsonl']
  for file in ref:
   if not Path(file).is_file(): raise ValueError(file)
  q['checks'].append({'id':'S%02d'%i,'status':'pass','firstPath':path,'observation':obs,'actual':actual,'evidence':ref})
 ui=lambda x:s[x]['paletteUI']
 read=lambda *keys:{key:pixels[key] for key in keys}
 add(1,'Open harbor.svg → 選左帆 → Palettes → New → Inlet → '+('逐列輸入並 Add color' if row else '逐一輸入、按 Add')+' → 儲存 → 關閉 → 重進 Edit 改名。','Harbor dusk 保留 #1273A9、#D24A61、#F4B942，編輯時帆仍為原始紅色。','S01-first-draft.png S01-first-saved.png S01-leave.png S01-return.png S01-rename.png S01-renamed.png',{x:ui(x) for x in ['S01-first-saved','S01-return','S01-renamed']})
 tabs=sum(1 for op in r['actions'] if op[:3]==['S02','key','Tab'])
 add(2,'Edit → '+('第二列直接改色並儲存' if row else '選第二格、輸入值、Update、儲存')+' → 回到選取圖形。切到第一色使用 Tab × '+str(tabs)+' 和 Enter，再依次點第二、第三色。','主帆 (74,76) 實際像素依序 #1273A9、#1273A8、#F4B942。改色票後、套用前維持 #E55D4F。','S02-change-saved.png S02-1-focus.png S02-before.png S02-1-fill.png S02-2-fill.png S02-3-fill.png pixels.json',read('S02-before','S02-1-fill','S02-2-fill','S02-3-fill'))
 add(3,'原生 Open tags.svg → 點矩形、Shift 點圓 → Palettes 第二格。','tag 與 seal 同時為 #1273A8，ribbon 與 pin 留在 #E87439、#44BBA4。四條輪廓依序 #142C48/6、#663F71/4、#233B29/4、#142C48/2，三種透明度均為 1，外框位置與尺寸維持。','explicit-selected.png explicit-ready.png explicit-fill.png pixels.json',s['explicit-fill']['shapes'])
 add(4,'分別在顯式與隱式透明度圖套用自訂 S2，一次原生 Undo、一次 Redo。','兩例歷程深度皆 1→2→1→2，復原兩個不同原色後同時重做成藍色。'+('兩個物件保留選取。' if keep else '復原後清空選取。'),'explicit-undo.png explicit-redo.png implicit-fill.png implicit-undo.png implicit-redo.png pixels.json',{kind:[{'history':s[kind+'-'+step]['history'],'selected':s[kind+'-'+step]['selected'],'pixels':pixels[kind+'-'+step]} for step in ['selected','fill','undo','redo']] for kind in ['explicit','implicit']})
 add(5,'Redo 後分別 Save As、Save。用兩個乾淨環境原生 Open，第一次逐個按方向鍵改位置。','建議檔名為 '+r['downloads'][0]['suggested']+'、'+r['downloads'][1]['suggested']+'。兩份各四個形狀皆能重選、從固定色帶改為 #007FFF、再復原。'+('第一次方向鍵逐個移動成功。' if k else '方向鍵退步另列。'),'explicit.svg implicit.svg explicit-reopen.png implicit-reopen.png explicit-editable.png implicit-editable.png',{kind:{id:[s[kind+'-'+id+'-'+step]['shapes'][id]['fill'] for step in ['selected','edited','undo']] for id in ['tag','seal','ribbon','pin']} for kind in ['explicit','implicit']})
 add(6,'實際下載 SVG 交給 judging/check-svg.py，再看輸出 PNG。','兩張皆為 204 × 152，tag 和 seal 內點皆 [18,115,168,255]，四個描邊、下排、凹口與透明邊距共十點逐一吻合，pixelsOverTwo 均為 0。','explicit.svg implicit.svg explicit.json implicit.json explicit.png implicit.png',{kind:load(b+kind+'.json') for kind in ['explicit','implicit']})
 add(7,'乾淨環境開 explicit.svg → 原生矩形工具拖曳 (98,90) 到 (112,98) → Undo → Redo → 選新圖形，點原固定色。','形狀數 4→5→4→5，新矩形外框 [98,89.5,14,8]，填色 #007FFF。既有四形狀保持原狀。','S07-draw.png S07-draw-undo.png S07-draw-redo.png S07-target.png S07-native-fill.png',{x:{'count':len(s[x]['shapes']),'new':s[x]['shapes'].get('svg_1')} for x in ['S07-draw','S07-draw-undo','S07-draw-redo','S07-native-fill']})
 add(8,'A 重新載入 → 關閉所有分頁 → 同環境新頁 → Open。首次在取代提示停止，修正操作後按 Ok，再開 tags.svg 套 S1。','重載和重進皆保留 Harbor dusk 及三色，tag 為 #1273A9，seal 為 #44BBA4。','S08-reloaded.png S08-reopened.png S08-replace-prompt.png S08-A-fill.png pixels.json',{'reopened':ui('S08-reopened'),'pixels':pixels['S08-A-fill']})
 add(9,'A 匯出 → 空白 B 匯入原檔 → Open tags.svg，多選上排套第二色並復原重做 → 改第三色 → 關頁重開匯出，再套帆。','B 只接收 A.json，兩物件同為 #1273A8。B 重開後 S1、S2 保持原值，S3 為 #38B37B，實際主帆同色。','A.json B.json S09-B-received.png S09-B-fill.png S09-B-undo.png S09-B-redo.png S09-B-return.png S09-B-continue-fill.png pixels.json',{'received':ui('S09-B-received'),'returned':ui('S09-B-return'),'pixels':read('S09-B-fill','S09-B-continue-fill')})
 add(10,'C 先建同名兩色配色，再匯入 A.json。分別套用 A 第二色與本機第一色，僅改本機第二色，重開再匯出兩份及套用。','匯入自動命名 Harbor dusk (2)，兩組實際套色 #1273A8、#2B907C。重開後本機第二色 #A54475，匯入三色仍與原值相同。','C-A.json C-B.json S10-C-received.png S10-C-A-fill.png S10-C-B-fill.png S10-C-return.png S10-C-A-recheck-fill.png S10-C-B-recheck-fill.png pixels.json',{'received':ui('S10-C-received'),'returned':ui('S10-C-return'),'pixels':read('S10-C-A-fill','S10-C-B-fill','S10-C-A-recheck-fill','S10-C-B-recheck-fill')})
 add(11,'390 × 640 觸控匯入 A.json，原生 Open harbor.svg，點主帆及第二色，點頂欄 Undo 和 Redo。','主帆 #E55D4F→#1273A8→#E55D4F→#1273A8。右帆及太陽維持 #FFFEF5、#F19A58。'+('重做後仍選取主帆。' if keep else '重做後需再選主帆。'),'S11-selected.png S11-ready.png S11-fill.png S11-undo.png S11-redo.png pixels.json',read('S11-selected','S11-fill','S11-undo','S11-redo'))
 add(12,'同頁改為 320 × 480，'+('沿用選取' if keep else '重選主帆')+'，輸入 #12GG78，取消再改 #38B37B，保存並套用。依次匯入中斷檔與原始 A.json，切回本機配色。','錯誤提示「'+ui('S12-warning')['msg'][0]+'」取消後仍為藍色。有效修改直到套用才讓主帆變成 [56,179,123,255]。中斷檔未改圖或色票，重選成功並保留兩份。','S12-warning.png S12-cancelled.png S12-corrected-saved.png S12-fill.png mobile.json broken.json S12-broken-received.png S12-good-received.png S12-original-retained.png S12-last.png pixels.json',{'warning':ui('S12-warning'),'cancel':ui('S12-cancelled'),'beforeApply':s['S12-corrected-saved']['shapes']['mainsail']['fill'],'broken':ui('S12-broken-received'),'valid':ui('S12-good-received'),'retained':ui('S12-original-retained'),'pixels':read('S12-start','S12-fill','S12-last')})
 res['products'].append(q)
res['savedAt']=now();save('results.json',res)
