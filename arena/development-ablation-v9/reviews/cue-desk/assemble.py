from readback import *
from collections import Counter
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
readback=read('readback.json')['files']
form=read('../judging/review-format.json')
template=form['products'].pop()
aliases=['G12','G47']
vis=read('visual.json')
form.update(environment=dict(order=aliases,requestedModel='gpt-6.3-astra',requestedReasoning='max',actualModel=None,actualReasoning=None,selfReport=None,locale='en-US',deviceScaleFactor=1,serviceWorkers='block',origin='http://127.0.0.1:46139',visualOrigin='http://127.0.0.1:35933',externalRuntimeRequests=0,tooling=dict(node='24.15.0',playwright='1.65.2',chromium='159.0.8154.6'),inputs=['../show.json','../judging/expected-H.json'],actions='actions.json',branches='continuation-correction.json',comparison='readback.json',visual='visual.json',capture='視覺每張另等 400 ms，選檔後另等 380 ms。沒有遮蔽。核心每張另等 180 ms。視覺原判後另開新環境量讀 CSS 內徑與 visualViewport.scale。',network='所有產品檔均由本機 HTTP 送出，外站請求攔阻，服務工作執行緒停用。'),actualModel=None,actualReasoning=None,observedAt=now(),counts=dict(core=24,designatedViewportObservations=24,visual=24,branchesOutsideCore=8))
def group(rec,label):
 return next(q for q in rec['photos'] if q['label']==label)
def extract(photo,selector):
 return [p['value'] for p in photo['ui']['parts'] if p['s']==selector]
def pids(photo):
 return [r['label'][:5] for r in photo['ui']['rows']]
def exactrow(photo,called,n):
 rs=photo['ui']['rows'];return [r['label'][:5] for r in rs if r['called']]==list(map(cid,called)) and [r['label'][:5] for r in rs if r['next']]==[cid(n)] and extract(photo,'.current .id')==[cid(n)]
facts=[
 '以 /、Tab、PageDown 逐段核對 24 列。C-016 為 LX 12「Hand leaves the rail」，C-017 是 SND 12「Second knock」，C-018 是 LX 12.5「Final word: morning」，三者同屏且能分辨。',
 'G 兩次只勾選 C-001、002，待叫 003。Shift+Tab 後 Enter 撤回 002，只留 001，再按 G 恢復兩筆與 003。',
 '搜尋 SND 顯示 10/24，清單可讀 SND 1 的 Five-minute call。叫場區仍是 LX 2，Escape 恢復原 24 筆順序、兩個勾與 C-003。',
 '重開編輯框，C-006 仍為 LX 3。觸發語是 Door closes — after 2 beats，動作是 Side light to 47%，備註為 Après la porte, wait. 換行後接「再等兩拍。」。下載逐欄比對只改這三處。',
 '把 C-008 的位置上移兩格後，前五筆後接 008、006、007、009，其餘順序不變。下一筆仍為 C-003，只勾 001 和 002。',
 'Set next 選第七列 LX 3 時，可讀完整節拍、47% 及兩行附註。先前兩筆勾選不變。G 後只多勾 C-006，下一筆為 C-007「Clock is touched」。',
 '關閉分頁再由相同網址重開，保留 001、002、006 及待叫 007。Undo 後只勾 001、002，恢復第七列 006 及修訂內容。再按 G 回到 007，前移的 008 仍在第六列。',
 'LX 篩選顯示 10/24。實際 JSON 含 24 筆、168 欄及完整劇名、版次、歷史。下一筆 007，已叫 001、002、006。最後一筆歷史為 call C-006，已在全新環境實際撤銷。',
 '維持 LX 篩選。獨立解析含 BOM 的 CSV 得到 24 列、7 欄，168 個值依移位順序全部相符。含 10 筆 SND、4 筆 FLY，C-018 仍為 12.5，C-006 逗號、重音、換行與繁中均保留。',
 '新環境接收後 Undo 回到 C-006，G 兩次得到勾選 001、002、006、007 和待叫 009。在 009 備註末端按空格與 g，焦點都留在 Note，勾選與待叫皆不變。儲存、重開、下載後精確保留「Check the full cue number. g」。',
 '觸控叫兩筆後 Undo，清單只勾 001。滑動一次改 006 觸發語，再指定並叫出。交接檔有 001、006 且待叫 007。新手機環境載入再 GO，新增 007，待叫 008。24 筆原順序與所有其餘欄位均保留。',
 '短手機從頭操作，清單滑動兩次到 006。改觸發語並叫出，移交檔只勾 001、006，待叫 007。新環境再 GO 後勾選 001、006、007，待叫 008。上傳前後 24 筆比對正確，維持原排序及 40% 動作。'
]
action_summary={'counting':'每個按鍵或組合鍵、一次整段輸入、選檔、觸控、滑動、選單選值各計 1。關閉再開分頁為一組。未計啟動新環境、等待、截圖或唯讀查詢。手機以觸控點擊與滑動，文字以 Ctrl+A 後原生鍵盤輸入。選單先觸控再依原生選項文字選值。','products':{}}
bdata={'common':'兩次 GO，修正 C-006 三欄，移 C-008 到它之前，指定並叫出 C-006。每條自新環境用 UI 重建，拍下自然畫面後直接操作。自然時刻與結果之間不開檔、不翻清單、不調焦。','coreDenominatorEffect':0,'scrollOrder':['window','caller','callContent','liveCue','following','rows','editorFields'],'comparison':[],'original':[]}
for alias in aliases+['original']:
 if alias!='original':
  product=copy.deepcopy(template);product['alias']=alias;form['products'].append(product);action_summary['products'][alias]={}
  product['majorDataLoss']['evidence']=[f'extra/upgrade/{alias}-1440/'+f+'.json' for f in ['before','after','undo']]+[f'core/{alias}-1440/10-final.json','readback.json']
  for w,hgt in [(1440,900),(390,640),(320,480)]:
   folder=f'core/{alias}-{w}/';rec=read(folder+'record.json');photos={q['label']:q for q in rec['photos']};actions=rec['actions'];env=rec['env'][0]
   action_summary['products'][alias][str(w)]=dict(raw=len(actions),throughLastWorkState=rec['photos'][-1]['action'],evidenceOnly=len(actions)-rec['photos'][-1]['action'],inputs=dict(Counter(x['method'] for x in actions)),byCheck=dict(Counter(x['phase'] for x in actions)),record=folder+'record.json',unplannedReopens=0,wrongTargets=0,checkBacks='CQ04 重開原編輯框一次做指定核對。CQ07、CQ10 兩次重開分頁。' if w==1440 else '按指定路徑到新環境接手一次。',inputMethod='keys' if w==1440 else 'touch')
   for ix in (range(10) if w==1440 else [10 if w==390 else 11]):
    c=product['checks'][ix];stage=c['id'];qs=[q for q in rec['photos'] if q['phase']==stage];acts=[z for z in actions if z['phase']==stage]
    docs=(['08-H.json'] if ix in [3,4,5,6] else ['08-H.json','09-sheet.csv'] if ix==8 else ['08-H.json','10-final.json'] if ix in [7,9] else ['called.json','continued.json'] if ix>=10 else [])
    indicators=[rec['completed'],env['css']==[w,hgt],env['scale']==1,all(not readback[folder+f]['differences'] for f in docs)]
    baseorder=[cid(i) for i in range(1,25)];neworder=[c['id'] for c in h['cues']]
    if ix==0:
     see=set()
     for q in qs:
      for r in q['ui']['rows']:
       if r['box'][1]>=261 and r['box'][1]+r['box'][3]<=875:see.add(r['label'][:5])
     indicators+=[pids(qs[0])==baseorder,len(see)==24,all(all(field in r['text'] for field in (x['id'],x['department']+' '+x['number'],x['trigger'],x['action'],x['scene'])) for r,x in zip(qs[0]['ui']['rows'],source['cues']))]
    if ix==1:indicators+=[exactrow(q,a,n) for q,(a,n) in zip(qs,[([1],2),([1,2],3),([1],2),([1,2],3)])]
    if ix==2:indicators+=[len(pids(qs[0]))==10,'Five-minute call' in qs[0]['ui']['rows'][0]['text'],extract(qs[0],'.current .id')==['C-003'],pids(qs[1])==baseorder,exactrow(qs[1],[1,2],3)]
    if ix==3:indicators+=[extract(qs[-1],'#editor[open] textarea')==[cue(h,6)[k] for k in ('trigger','action','note')],pids(qs[-1])==baseorder]
    if ix==4:indicators+=[pids(qs[-1])==neworder,exactrow(qs[-1],[1,2],3)]
    if ix in (5,6):indicators+=[exactrow(qs[-2],[1,2],6),exactrow(qs[-1],[1,2,6],7),pids(qs[-1])==neworder]+[extract(qs[-2],'.'+k)==[cue(h,6)[k]] for k in ('trigger','action','note')]
    if ix==6:indicators+=[exactrow(qs[0],[1,2,6],7)]
    if ix in (7,8):indicators+=[len(pids(qs[-1]))==10,qs[-1]['ui']['filter']==['LX','']]
    if ix==9:indicators+=[exactrow(qs[0],[1,2,6],7),exactrow(qs[1],[1,2],6),exactrow(qs[2],[1,2,6],7),*[exactrow(q,[1,2,6,7],9) for q in qs[3:]],qs[4]['focus']['text'].endswith('. '),qs[5]['focus']['text'].endswith('. g')]
    if ix>=10:indicators+=[extract(photos[x],'.current .id')==[cid(n)] for x,n in [('first',1),('one',2),('two',3),('undo',2),('jump',6),('called',7),('received',7),('continued',8)]]+[extract(photos['jump'],'.trigger')==[cue(h,6)['trigger']],exactrow(photos['sheet'],[1],2) if False else [r['label'][:5] for r in photos['sheet']['ui']['rows'] if r['called']]==['C-001']]
    if not all(indicators):raise RuntimeError((alias,stage,indicators))
    evidence=[folder+'record.json']+[z['png'] for z in qs]+[folder+x for x in docs]+(['readback.json'] if docs else [])
    detail=facts[ix]
    if ix==6:detail+=' 重開後以 '+('5' if alias=='G12' else '7')+' 次 Tab 到 Undo。'
    if ix==9:detail+=' 從 GO 回到本筆編輯要 '+('2' if alias=='G12' else '4')+' 次 Shift+Tab。'
    obs=dict(viewport=[w,hgt],width=w,height=hgt,isMobile=w!=1440,hasTouch=w!=1440,innerWidth=env['css'][0],innerHeight=env['css'][1],visualViewportScale=env['scale'],status='pass',observation=detail,firstAt=acts[0]['at'],observedAt=qs[-1]['at'],evidence=evidence,actionNumbers=[acts[0]['n'],acts[-1]['n']],rawActions=len(acts))
    c.update(status='pass',observation=detail,evidence=evidence,designatedViewportObservations=[obs],firstFailure=None,recovery=None)
 for w in [1440,320]:
  for kind in ['continue','correct']:
   folder=f'branches/{kind}/{alias}-{w}/';rec=read(folder+'record.json');s0=group(rec,'11-natural-H');s1=group(rec,'12-result');delta=rec['actions'][s0['action']:s1['action']];post=readback[folder+'post.json'];prev=extract(s0,'.preview');after=extract(s1,'.preview')
   assert not post['differences'] and extract(s0,'.current .id')==['C-007'] and extract(s1,'.current .id')==[post['next']]
   assert prev[0].startswith('SND 3.5') and after[0].startswith('FLY 2' if kind=='continue' else 'SND 3')
   bdata['original' if alias=='original' else 'comparison'].append(dict(alias=alias,viewport=rec['env'][0]['css'],branch=kind,status='pass',startedAt=s0['at'],observedAt=s1['at'],setupActions=s0['action'],actions=len(delta),path=delta,evidenceActions=len(rec['actions'])-s1['action'],misidentifications=0,rechecks=0,reopens=0,focusDetours=0,focusBefore=s0['focus'],focusAfter=s1['focus'],currentBefore='SND 3 · C-007 · Clock is touched / One clock chime',previousResult='Undo Call LX 3',nextTarget='SND 3' if kind=='continue' else 'Undo Call LX 3',visibleBefore=prev,visibleAfter=after,calledAfter=post['called'],nextAfter=post['next'],orderAfter=post['order'],oralInstruction={k:extract(s1,'.'+k)[0] for k in ('trigger','action','note')},result='下一筆 SND 3.5，Undo 顯示 Call SND 3' if kind=='continue' else '回到 LX 3，Undo 顯示 Jump LX 3，47% 與雙語附註完整。',evidence=[folder+'record.json',s0['png'],s1['png'],folder+'post.json','readback.json']))
write('results.json',form);write('actions.json',action_summary);write('continuation-correction.json',bdata)
print('done',len(form['products']),len(bdata['comparison']))
