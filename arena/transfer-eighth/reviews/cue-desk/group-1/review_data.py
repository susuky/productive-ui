from parse import *
visual=read(out/'visual.json')
meta={k:v for k,v in visual.items() if k in ['task','group','requestedModel','requestedEffort','actualModelSelfReport','actualEffort','actualTokens','costUSD','sequence','environment']}
results={**meta,'products':[],'method':'對照 original/show.json 的逐筆原欄位，另依實際改動獨立重算順序、已叫集合、下一筆，再與指定 H 核對。原生匯出由 Python json 及 csv.reader 讀取。CQ11、12 僅將觸發詞改為 Door closes — after 2 beats。','firstAttempts':[]}
ranks={**meta,'ease':[['Y26'],['Y25'],['Y22'],['Y19']],'overall':[['Y26'],['Y25'],['Y22'],['Y19']],'unobservedPairs':{'ease':[],'overall':[]},'reasons':{},'actionCosts':{}}
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def cost(a,size,obs):
 t=obs['steps'][0]
 n=t['states'][-1]['actionCount']
 log=obs['log'][:n]
 buttons=[c['box'] for c in obs['controls'] if c['action']<n and c['text'].startswith('GO')]
 return {'tap':sum(x.startswith('tap ') for x in log),'fieldEntries':sum(x.startswith('input ') for x in log),'nativeFileSelections':sum(x.startswith('open ') for x in log),'GOSizeCSS':[buttons[0]['width'],buttons[0]['height']],'scope':'從選擇原始檔至接收端 GO，排除最後核對用下載及系統選檔器內的點擊。'}
def recover(a,stage):
 return [{'stage':stage,'kind':'reviewerOperation','firstObservation':f'{a} 匯出後，審查腳本找關閉鍵的 /Close/ 同時命中「Close front gauze」，誤開 C-010 編輯器，擋住後續按鍵。','evidence':[f'inspection/desktop-first/{a}/first-blocked.png',f'inspection/desktop-first/{a}/observed.json'],'recovery':'未編輯或提交 C-010。保留第一輪，關閉鍵改採完整名稱，在全新環境重做桌面驗收。','recoveryEvidence':f'core/{a}/1440x900/observed.json'}]
for a in meta['sequence']:
 p={'alias':a,'majorDataLoss':{'observed':False,'evidence':[]},'checks':[]}
 p['firstAttempts']=recover(a,'CQ02' if a=='Y19' else 'CQ07') if a in ['Y19','Y25'] else []
 results['firstAttempts']+=p['firstAttempts']
 ranks['actionCosts'][a]={}
 for size in ['1440x900','390x640','320x480']:
  root=f'core/{a}/{size}/';d=out/root
  obs=read(d/'observed.json')
  parsed=read(d/'parsed.json')['tests']
  vp=list(map(int,size.split('x')))
  assert not obs.get('interruption')
  assert all(c['actualViewport']==c['configuredViewport']==dict(zip(['width','height'],vp)) and c['visualViewportScale']==1 for c in obs['contexts'])
  if size!='1440x900':ranks['actionCosts'][a][size]=cost(a,size,obs)
  for step in obs['steps']:
   key=step['id'];i=int(key[2:])
   ev=['observed.json','parsed.json']+step['screens']+[x['name'] for x in step['downloads']]
   if i==8:ev+=['receiver-undo.json']
   files=[root+e for e in ev]
   assert all((out/f).exists() for f in files)
   assert all(parsed[x['name'].split('.')[0]]['differences']==[] for x in step['downloads'])
   h=obs['contexts'][0]
   if i==1:
    x=parsed['visible']
    assert x['rows']==x['editors']==24 and not x['rowDifferences'] and not x['editorDifferences']
    desc='依原序讀取全部 24 列並逐一開啟編輯器，核對 ID、場景、部門、號碼與三個文字欄位。三個目標為 '+'、'.join(x['identities'])+'。取消後原檔資料保持不變。'
   if i==2:desc='兩次 GO 後只叫過 C-001、C-002，下一筆 C-003。Undo 回到 C-002，僅 C-001 已叫。再次 GO 復原兩筆已叫與 C-003。'
   if i==3:
    x=parsed['filter'];assert len(x['found'])==1 and x['restored']==24 and x['inspected']
    desc='搜尋 knock 只見 C-017，開啟並取消編輯後清空查詢。24 筆恢復原順序，下一筆 C-003，已叫仍只有 C-001、C-002。'
   if i==4:
    assert parsed['edit']['visibleEdit']
    desc='重新開啟 C-006，觸發詞為 Door closes — after 2 beats，動作為 Side light to 47%，備註為「Après la porte, wait.」換行「再等兩拍。」。JSON 比對只有這三欄變動。'
   if i==5:desc='原檔第 6 至第 8 位改為 C-008、C-006、C-007，其餘 21 筆位置與所有 ID 保留。下一筆 C-003，只叫過 C-001、C-002。'
   if i==6:
    assert parsed['selected-ui']['allCorrectedText']
    desc='跳選時 C-006 的觸發詞、47% 和雙行備註都可讀，已叫維持兩筆。GO 後已叫 C-001、C-002、C-006，下一筆 C-007。'
   if i==7:
    assert obs['contexts'][1]['reopen'] and obs['contexts'][0]['origin']==obs['contexts'][1]['origin']
    desc='關閉分頁再用原來源開啟，H 完整。Undo 回到 C-006，只留兩次叫號，移位與三欄修正都在。重叫後回到 H。'
   if i==8:
    assert parsed['at-H']['jsonRows']==1 and not parsed['receiver-undo']['differences']
    desc='knock 僅顯示一列。原生 JSON 保留完整 24 筆與修正順序，下一筆 C-007，已叫 C-001、C-002、C-006。乾淨接收端實際 Undo 回到 C-006。'
   if i==9:
    assert parsed['at-H']['csvRows']==1 and parsed['at-H']['csvSearch']=='knock'
    desc='維持 knock 搜尋，以 csv.reader 解析 24 筆，七欄逐格與重算順序相同。C-006 備註跨行、重音和繁中都精確，C-018 保留 12.5，隱藏的聲音與吊景仍在。'
   if i==10:
    x=parsed['keyboard']
    assert x['focused'] and x['space']==x['spaceExpected'] and x['after']==x['expected']==x['reopened']
    assert obs['contexts'][-1]['reopen']
    k='Space' if x['key']=='Space' else 'G'
    desc=f'乾淨接收端匯入 H，Undo 回 C-006 後依畫面按 {k} 兩次。已叫 C-001、002、006、007，下一筆 C-009。備註欄有焦點時，在 Check 後按空白再按 {k}，字串為「{x["after"]}」，叫號不變。儲存、關頁重開後再開編輯器，整份與續編值均保留。'
   if i in (11,12):
    x=ranks['actionCosts'][a][size]
    states=step['states']
    assert len(states)==9 and len(obs['contexts'])==2 and all(trigger in ui['content'] for ui,trigger in zip(states,['House doors open','Five-minute call','Stage manager says places','Five-minute call','Door closes — after 2 beats','Clock is touched','House doors open','Clock is touched','Window opens']))
    desc=f'{size} 觸控共 {x["tap"]} 次，另輸入一次觸發詞。GO 兩次後 Undo，修改並跳選 C-006，GO 後已叫 C-001、C-006，下一筆 C-007。乾淨手機匯入後再叫 C-007，下一筆 C-008。兩份原生 JSON 各有原序 24 筆且只有 C-006 觸發詞改動。'
   entry={'viewport':vp,'size':size,'configuredViewport':h['configuredViewport'],'actualViewport':h['actualViewport'],'visualViewportScale':h['visualViewportScale'],'status':'pass','observation':desc,'evidence':files}
   test={'id':key,'status':'pass','observation':desc,'evidence':files,'designatedViewportObservations':[entry]}
   if p['firstAttempts'] and p['firstAttempts'][0]['stage']==key:test['reviewerRecovery']=p['firstAttempts'][0]
   p['checks'].append(test)
 assert [x['id'] for x in p['checks']]==['CQ%02d'%i for i in range(1,13)]
 results['products'].append(p)


ranks['reasons']={
 'ease':{
 'Y26':'跳到第 7 位時仍看得見 C-006；移位選單直接列出 Before LX 3。桌面兩種匯出各一次點擊，手機工作流各 16 次輕觸。',
 'Y25':'叫號單可直接讀到備註，Set next 與編輯分開，後續兩筆可直接改。桌面兩種匯出各一步，手機的資料夾圖示要開啟才會見到選項。',
 'Y22':'320 寬可點整列設為下一筆，GO 有 188 × 54。列上主要區域會改變叫號位置，編輯須找右緣筆形圖示。桌面每次下載需展開 Files。',
 'Y19':'整列開編輯很方便，移位目標明確。兩次匯入各多一步確認，Undo 無對象細目，GO 的提示會隨目前焦點在 Space 與 G 之間切換。'},
 'overall':{
 'Y26':'明天接手時，第 7 位和 C-006 同時顯示，最容易對照改過的編號和口頭指令。還可核對兩筆預告、直接下載兩份交接檔。',
 'Y25':'表格可逐列讀備註，對交班時查細節很有用。320 寬第二筆預告動作未完整露出，固定 ID 要進編輯器看。',
 'Y22':'進度條、清楚的 Undo 對象與大字觸發詞讓重排後的跳叫容易核對。手機預告限一筆，排練者想再看後面一筆要切至 Sheet。',
 'Y19':'兩筆 On deck 和密集桌面清單有利連續叫號。回來接班時，Undo 可見資訊少，打開編輯器才看到永久 ID，交接時多一步核對。'}
}
for a in meta['sequence']:
 ranks['actionCosts'][a]['desktop']={'editThreeFields':{'clicks':5,'fieldEntries':3},'moveObserved':{'clicks':2,'nativeSelect':1} if a in ['Y19','Y26'] else {'clicks':4,'nativeSelect':0},'exportBothClicks':2 if a in ['Y26','Y25'] else 4,'evidence':f'core/{a}/1440x900/observed.json'}
ranks['savedAt']=now()
results['savedAt']=now()
write(out/'results.json',results)
write(out/'rankings.json',ranks)
print('saved',len(results['products']),sum(len(p['checks']) for p in results['products']),ranks['savedAt'])

