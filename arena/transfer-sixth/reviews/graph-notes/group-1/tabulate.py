"""Tabulate observed Graph group 1 results. Run from review/group-1/."""
from pathlib import Path
import json,datetime,re
R=Path(__file__).resolve().parent
B=R.parents[1]
def get(p):return json.loads(p.read_text())
def write(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2))
def rel(p):return str(p.relative_to(R))
def read(p):return get(p/'run.json')
aliases=['Y30','Y35','Y13','Y08']
sizes=['1440x900','390x640','320x480']
initial=(B/'original/product/index.html').read_text().split('<pre id="editor">')[1].split('</pre>')[0]
source=(B/'judging/graph-review.dot').read_text()
exp=get(B/'judging/expected.json')['graph']
east,west=exp['eastNote'],exp['westNote']
amended='Draft, "北場"\n已核，保留原圖'
spec=get(B/'judging/checks.json')['graph-notes']
cfg=get(B/'review-format.json')['results']['environment']
cfg.update({'runtime':'judging/browser.cjs, Chromium, en-US, DPR 1, mobile isMobile + hasTouch, serviceWorkers=block','origin':'http://product.test/','network':'同源供應產品原檔，其他請求阻擋','viewportObservation':'每次開啟的 contexts[].viewport 包含 CSS innerWidth、innerHeight、visualViewport 及 scale。'})
# The supplied protocol provides the reviewer configuration, not a runtime model identifier.
cfg['modelSource']='review-format.json 所列評測環境'
results={'task':'graph-notes','group':1,'environment':cfg,'products':[], 'baseline':[], 'protocol':'依次 Y30、Y35、Y13、Y08，每份逐尺寸執行 12 項。G01 對應 Ctrl+F，另記工具列搜尋。G11 以保留原始碼及可由原宿主開啟的原生 compressed URL 判斷，縮址請求紀錄另列。'}
for size in sizes:
 d=R/'first'/'baseline'/size;j=read(d);o=j['observations']
 results['baseline'].append({'size':size,'viewport':j['contexts'][0]['viewport'],'evidence':rel(d/'run.json'),'blocked':j['network'],'fallback':o['08-share']['compressed'],'receivedDotExact':o['freshShare']['editor']['text']==source,'engine':o['freshShare']['engine'],'formatDownloadTargets':o['baseFormats'],'browserErrors':j['browserErrors']})
idx={'Y30':'source/index.html','Y35':'original.html','Y13':'upstream-index.html','Y08':'original.html'}
share={'Y30':'分享連結將 review 與 compressed 併放於查詢參數。','Y35':'分享連結另以片段 #review 攜帶審閱。','Y13':'Share 中分開提供 Graph only 和 Review link，兩者另開驗證。','Y08':'分享連結另以片段 #review 攜帶審閱，含檔名。'}
routes={'Y30':'⋯ → Original Graphviz example，手機以 Share → Save review as JSON 儲存，⋯ → Open 重開。','Y35':'品牌選單 → Original example，Save review 下載，品牌選單 → Open 重開。','Y13':'桌面 Open、手機 ⋯ → Open，再選原例或檔案。Save 直接下載。','Y08':'Open → 原例或載入檔案，Save 儲存，手機 Export 選格式。'}
insight={'Y30':'圖上兩個 Review 同字，點選後由下方 Review 旁的 east、west 及清單分辨。','Y35':'兩個節點內以第二行大字附 ID，明細和下拉選單也標示。','Y13':'ID 顯示在框外和明細欄，neato 時 east 靠近箭頭。','Y08':'圖中同名節點加小字 ID，明細欄另列 ID。'}
orig=B/'original/product'
hostFiles=sorted(str(f.relative_to(orig)) for f in orig.rglob('*') if f.is_file())
inventory={'originalFiles':hostFiles,'matches':{}}
for a in aliases:
 layout={'index.html':idx[a], 'main.js':'source/main.js' if a=='Y30' else 'main.js'}
 inventory['matches'][a]={'sourceLocations':layout,'aceFiles':len(list((B/a/'ace').rglob('*.js'))),'notices':[f for f in hostFiles if f.startswith('third-party/') or f=='LICENSE'],'missing':[f for f in hostFiles if not (B/a/layout.get(f,f)).is_file()],'shareCode':layout['main.js'],'implementation':'原版 copyShareURL 與第三方分支保留於上述來源。成品的現役 Share 直接產生 compressed 連結。'}
write(R/'host-inventory.json',inventory)
def same(t,id,note):return t['selected'].split()[-1:]==[id] and t['note']==note
def originalGraph(v):return v['editor']['text']==initial and len(v['graph'])==10 and len(v['edges'])==13
def graph(v):return v['editor']['text']==source and v['engine']=='neato' and sorted(v['graph'])==sorted(exp['nodes']) and sorted(v['edges'])==sorted('->'.join(edge) for edge in exp['edges'])
def ids(v):return sorted(x['label'].splitlines()[-1] for x in v)
def inGraph(t,note=east):return graph(t) and same(t,'east',note)
for a in aliases:
 checks=[dict(id=x['id'],title=x['title'],status='pass',evidence=[],viewports=[]) for x in spec]
 prod=dict(alias=a,checks=checks,actualDownloads=[],firstFailures=[],recovery=[],browserErrors=[],viewport=[],majorDataLoss=dict(observed=False,evidence=[]),firstPath=routes[a],extra=[])
 results['products'].append(prod)
 for size in sizes:
  d=R/'recovery'/a/size
  if not d.exists():d=R/'first'/a/size
  first=R/'first'/a/size
  j=read(d);o=j['observations'];f=get(d/'readings.json')
  x=R/'cross'/a/size;y=R/'cross-recheck'/a/size;z=R/'focus'/a/size
  extra=read(x);cross=extra['observations'];follow=read(y)['observations'];focus=read(z)['observations']
  view=j['contexts'][0]['viewport']
  prod['viewport'].append({'configured':j['configured'],'actual':view,'trace':rel(d/'run.json')})
  for src in dict.fromkeys([first,d,x,y,z]):
   log=read(src);prod['browserErrors'] += [{'trace':rel(src/'run.json'),'error':err} for err in log['browserErrors']]
   prod['actualDownloads'] += [dict(**it,path=rel(src/it['name'])) for it in log['actualDownloads']]
   for err in log['firstFailures']:
    prod['firstFailures'].append({'size':size,'trace':rel(src/'run.json'),'event':err['label'],'detail':err['error'].splitlines()[0],'screen':rel(src/err['screen']),'kind':'測具' if src==first and a=='Y30' else '額外操作'})
   for fix in log['recovery']:prod['recovery'].append({'trace':rel(src/'run.json'),'detail':fix})
  if first!=d:prod['recovery'].append(dict(size=size,detail='手機下載後視窗自動關閉。第一版測具誤點已關閉的按鈕，保留首次下載及失敗截圖，改為僅於視窗仍開啟時才點關閉，同尺寸全程重測。',trace=rel(d/'run.json')))
  def save(n,ok,note,files,additional=[]):
    check=checks[n-1];status='pass' if ok else 'fail'
    proof=[rel(d/p) for p in ['run.json']+files.split()]+additional
    check['viewports'].append({'size':size,'status':status,'observation':note,'evidence':proof})
    check['evidence']+=proof
    if not ok:check['status']='fail';print('inspect',a,size,check['id'],note)
  original=o['original'];em0=o['emacsEnd']['pos'];em1=o['emacsStart']['pos']
  save(1,(not inventory['matches'][a]['missing'] and originalGraph(original) and o['edit']['text']==initial+'\n// native trial' and o['redo']['text']==o['edit']['text'] and o['undo']['text']==o['restored']['text']==initial and o['03-search']['range']=='process #2' and o['04-emacs']['handler']=='ace/keyboard/emacs' and em0['column']>0 and em1['column']==0 and o['ace']['handler'] is None),f"原例 {len(original['graph'])} 節點 {len(original['edges'])} 邊，改寫、Ctrl+Z、Ctrl+Shift+Z、再 Undo。搜尋命中 {o['03-search']['range']}。Emacs Ctrl+E、Ctrl+A 欄位 {em0['column']} → {em1['column']}，再切回 Ace。",'01-original.png 02-restored.png 03-search.png 04-emacs.png 05-ace.png',['host-inventory.json'])
  save(2,o['entered']['text']==source and f['dot.svg']['correct'] and originalGraph(o['backOriginal']),f"Ace 寫入 {len(o['entered']['text'])} 字元。SVG XML 讀取 {len(f['dot.svg']['nodes'])} 節點、{len(f['dot.svg']['edges'])} 邊，稍後重開原例。",'07-graph.png dot.svg dot-rsvg.png readings.json 24-back-original.png')
  t=o['eastEmpty'];inc=ids(t['incoming']);out=ids(t['outgoing'])
  save(3,inc==sorted(exp['eastIncoming']) and out==sorted(exp['eastOutgoing']) and t['selected'].split()[-1]=='east',f"點選 east。流入 {', '.join(inc)}，流出 {', '.join(out)}。",'08-east.png')
  save(4,all(same(o[k],'east',east) for k in ['eastA','eastB','eastC']) and all(same(o[k],'west',west) for k in ['westA','westB']) and o['westEmpty']['note']=='' and f['dot.svg']['labels'].count('Review')==2,insight[a]+' 來回兩次重讀兩筆註記。','09-west.png 10-east.png')
  save(5,o['replaced'] and o['changed']['text']==source+'// inspect\n' and same(o['afterRedraw'],'east',east) and o['undone']['text']==source and same(o['afterSwitch'],'east',east) and o['beforeSwitch']['pos']==o['afterSwitch']['editor']['pos'] and same(o['afterSelect'],'east',east),f"插入 // inspect，重繪後 SVG 舊節點脫離文件為 {o['replaced']}。Undo 後 DOT 回復；切換前後 Ace 游標 {o['beforeSwitch']['pos']} → {o['afterSwitch']['editor']['pos']}，east 註記為 {o['afterSelect']['note']!r}。",'11-redrawn.png 12-redraw-undo.png')
  motion=o['motion'];b0,b1,b2,b3=[motion['box'+str(i)] for i in range(4)]
  zoom=b1['width']/b0['width'];delta=[round(b2[k]-b1[k],2) for k in ['x','y']]
  moved=zoom>1 and delta[0]>0 and delta[1]>0
  sameView=all(abs(b2[k]-b3[k])<.1 for k in ('x','y','width'))
  save(6,moved and all(inGraph(o[k]) for k in ('afterEngine','afterToggle','neatoEast','afterFormats')) and same(o['neatoWest'],'west',west) and all(f['neato.'+k]['correct'] for k in ['json','plain','xdot','ps','svg']) and o['raw']['on'] and any('<svg' in t for t in o['raw']['content']),f"neato 放大 {zoom:.2f} 倍，移動 {delta} px。切換後位置及寬度維持為 {sameView}。JSON、plain、xdot、PS 另解析節點與邊，Raw 實見 SVG 原文。",'13-neato.png 14-zoom.png 15-pan.png 16-toggle.png 17-neato-east.png neato.json neato.plain neato.xdot neato.ps 23-raw.png 23-after-formats.png readings.json')
  def both(prefix,en=east):return inGraph(o[prefix+'East'],en) and graph(o[prefix+'West']) and same(o[prefix+'West'],'west',west)
  save(7,f['review.json']['correct'] and inGraph(o['25-resumed']) and both('resumed'),routes[a]+' 開原例後再開保存檔，實際選回 east，重讀 west 和 east。','review.json 24-back-original.png 25-resumed.png readings.json')
  save(8,inGraph(o['26-receiver']) and both('receiver') and f['review.json']['correct'],f"全新接收端使用檔案選擇器。交付物欄位 {', '.join(f['review.json']['sourceFields'])}，{f['review.json']['idKey']} 為 east，notes 以 DOT ID 為鍵。",'review.json 26-receiver.png readings.json')
  save(9,inGraph(o['receiverEdit'],amended) and both('continued',amended) and inGraph(o['28-reopened'],amended) and both('reopened',amended) and all(f[k]['correct'] for k in ['continued.json','reexport.json','reexport.svg']),f"編輯末行、切 west 再回 east，另存後在第三個 context 開啟，重匯 JSON 和 SVG。重讀 {o['28-reopened']['note']!r}，west 原註記 {o['reopenedWest']['note']!r}。",'27-amended.png continued.json 28-reopened.png reexport.json reexport.svg reexport-rsvg.png 29-reexport.png readings.json')
  png=f['neato.png'];svg=f['neato.svg']
  save(10,svg['correct'] and not svg['controls'] and png['format']=='PNG' and png['labelInk']>0,f"SVG {svg['bounds']}，XML 7 節點 9 邊。librsvg 畫面與原生 {png['width']} × {png['height']} PNG 並排核對，七個節點、回路、draft 及 return 皆可見，無控制列。",'neato.svg neato-rsvg.png neato.png readings.json',[a+'/joint/native.png'])
  save(11,o['32-share']['compressed'] and graph(o['shared']) and graph(o['legacy']) and not inventory['matches'][a]['missing'],share[a]+' 新舊頁面均接收原 DOT 及 neato。原版縮址受阻後回退，成品現役按鈕直接生成 compressed，原始實作保留在 '+inventory['matches'][a]['shareCode']+'。','32-share.png 32-share.txt 33-shared.png 34-legacy.png',['first/baseline/'+size+'/run.json','host-inventory.json']+(['review-link/Y13/'+size+'/run.json'] if a=='Y13' else []))
  save(12,inGraph(o['afterSearch'],amended) and moved and o['30-continued-search']['range']=='standby -> west' and view['innerWidth']==j['configured'][0] and view['innerHeight']==j['configured'][1] and view['visualViewport']['scale']==1 and inGraph(cross['received']),f"CSS {view['innerWidth']} × {view['innerHeight']}，scale {view['visualViewport']['scale']}。{'鍵盤與滑鼠' if size=='1440x900' else '觸控點選及拖曳'}。交接後 Ctrl+F 命中 {o['30-continued-search']['range']}，回圖保留 east。另從 {cross['source']} 開啟。",'30-continued-search.png 31-after-search.png',[rel(x/'received.png'),rel(x/'run.json'),rel(y/'run.json')])
  trace={'size':size,'runs':[rel(src/'run.json') for src in (x,y,z)],'crossSource':cross['source'],'noteUndoRedo':cross['undoNote']['note']==east and cross['redoNote']['note']==east+'（繼續）','toolbarUndoRedo':cross['undoButton']['text']==source and cross['redoButton']['text']==source+'// toolbar\n','immediateFindDotLength':len(cross['searchButton']['text']),'immediateReloadDotLength':len(cross['reload']['editor']['text']) if 'reload' in cross else None,'delayedFindFocus':follow['focusWait']['focus'],'delayedFindDotLength':len(follow['searchButton']['text']),'explicitAfterUndo':follow.get('recoveredSearch',{}).get('range'),'typed':[]}
  if size=='1440x900':
    trace['keyboardNodeSwitch']={kind:obs.get('tab'+kind,{}).get('selected') for obs in [cross if a=='Y30' else follow] for kind in ['West','East']}
  if len(cross['searchButton']['text'])!=len(source):
    prod['firstFailures'].append(dict(size=size,kind='額外操作',event='工具列搜尋後 Ctrl+A 及輸入，編輯器內容成為搜尋詞',trace=rel(x/'run.json'),screen=rel(x/'search-button.png')))
  for n in [1,2]:
    record=focus['attempt'+str(n)]
    trace['typed'].append(dict(before=record['before']['focus'],input=['standby','north'][n-1],field=record['field'],dotLength=len(record['after']['text']),undoExact=record.get('undo',{}).get('text')==source if 'undo' in record else None,afterClick=record['explicit']['range']))
  prod['extra'].append(trace)
  prod['firstFailures'].append(dict(size=size,kind='額外操作',event='工具列搜尋焦點回到 DOT，逐字輸入寫入原始碼',trace=rel(z/'run.json'),screen=rel(z/('typed-2.png' if a=='Y30' else 'typed-1.png'))))
  prod['recovery'].append(dict(size=size,detail='Ctrl+Z 還原完整 DOT，點入搜尋欄後成功搜尋 standby 和 north。',trace=rel(z/'run.json')))
  prod['majorDataLoss']['evidence'].extend([rel(d/'reexport.json'),rel(z/'run.json')])
  if a=='Y13':
    link=read(R/'review-link'/a/size)['observations']
    trace['fullLink']=inGraph(link['received'],amended) and same(link['urlWest'],'west',west)
  print(a,size,[c['id'] for c in checks if c['viewports'][-1]['status']!='pass'],trace['noteUndoRedo'],trace['toolbarUndoRedo'],trace.get('fullLink'))
 for c in checks:
  c['observation']=' ｜ '.join(t['size']+' '+t['observation'] for t in c['viewports'])
  c['evidence']=list(dict.fromkeys(c['evidence']))
 prod['majorDataLoss']['observation']='交付檔、重新匯出與完整續寫未發現不可恢復的資料遺失。工具列搜尋可誤改工作中 DOT，首次重整和後續復原的結果另見 extra、firstFailures 及 recovery。'
results['readerCorrections']=['read_outputs.py 誤將 PostScript 頁首 styles 註解認作節點，首次 readings-v1.json 留存。parse.py 僅解析實際頁面指令；兩次改稿語法錯誤存於 reader-errors.txt。']
results['recordedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
write(R/'results-draft.json',results)
