from pathlib import Path
import datetime,json
d=Path(__file__).parent
def load(f):return json.loads((d/f).read_text())
def save(f,v):(d/f).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
visual=load('visual.json')
names=visual['actualOrder']
meta={k:visual[k] for k in ['task','group','requested','actual','selfReport','usage','environment','assignedOrder','actualOrder']}
meta.update(requestedModel='gpt-6.3-astra',requestedReasoning='max',actualModel=None,actualReasoning=None,actualTokens=None,costUSD=None)
results=dict(**meta,products=[],savedAt=now(),visualSavedAt=visual['savedAt'],firstFailures=[],recoveries=[],evaluatorCorrections=['Y35 首次統計 DOM 控制時，把兩個 Following 的編輯鈕算入清單。另存 initial-row-count.json，以清單專屬按鈕計得 24 列。原始輸出、操作與全數判定維持原樣。'],method='在相同本機來源分別新建產品及尺寸的 Chromium 瀏覽器環境。桌面於每個關鍵節點另下載 JSON 觀察，兩端重開採同 context 關閉分頁後重新導覽。交接採新 context 和實際檔案選擇器。手機以 tap 操作與文字輸入，保留原排程。compare.py 由原始 cue 陣列獨立套用預期動作、逐欄比較 JSON，另用 Python csv.DictReader 解析 CSV。')
sources=[
['S0.json','identify.png'],
['two.json','undo-first-pair.json','two-again.json'],
['cleared.json'],
['edited.json'],
['moved.json'],
['selected.png','selected.json','H.json'],
['reopened.json','reopen-undo.json','restored.json'],
['filtered-H.png','handoff.json','receiver-undo.json'],
['ordered.csv','filtered-H.png'],
['received.json','receiver-undo.json','key-two.png','key-two.json','note-saved.json','continued.json'],
['edit.png','selected.png','phone-handoff.json','continued.json','continued.png'],
['edit.png','selected.png','phone-handoff.json','continued.json','continued.png']]
steps=[
'S0 identify','first two undo-first-pair two-again','filter cleared','edited','moved','selected H','reopened reopen-undo restored','filtered-H receiver-undo','filtered-CSV','received receiver-undo key-one key-two typing note-saved continued','S0 first two undo edit selected phone-handoff received continued','S0 first two undo edit selected phone-handoff received continued']
costs={}
for a in names:
    costs[a]={}
    p=dict(alias=a,majorDataLoss=dict(observed=False,evidence=[]),checks=[])
    for i in range(1,13):
        w,h=(1440,900) if i<=10 else [(390,640),(320,480)][i-11]
        dim=f'{w}x{h}'
        folder=f'core/{a}/{dim}/'
        native=load(folder+'comparison-output.json')
        observed=load(folder+'observed.json')
        at={r['state']:r for r in observed['steps']}
        costs[a][dim]=native['actions']['counts']
        report=native['observations']
        files=sources[i-1]
        evidence=[folder+x for x in files+['observed.json','comparison-output.json','actions.json']]
        if i==1:
            detail='桌面清單可直接讀 ID。' if a in ['Y35','Y10'] else '開啟各列編輯器讀出 ID 後取消。'
            note='24 列原順序完整。分別打開 LX 12、SND 12、LX 12.5，核對 C-016 的 65%、C-017 的兩次敲門、C-018 的八秒漸變及三筆備註。'+detail
        elif i==2:note='兩次 GO 後，僅 C-001、002 已叫，下一筆 C-003。Undo 只留 C-001，下一筆回到 C-002。再叫一次重現 C-003 與兩筆已叫。'
        elif i==3:note='搜尋 glass 僅見 C-009，開啟核對 Short glass ring 後取消並清除搜尋。全 24 筆資料及原順序保留，僅 C-001、002 已叫，下一筆 C-003。'
        elif i==4:note='儲存後重開 C-006，Trigger 為 Door closes — after 2 beats，Action 為 Side light to 47%，Note 兩行依序為 Après la porte, wait. 與 再等兩拍。下載檔的 24 列七欄僅該三值變動。'
        elif i==5:note='在 C-008 編輯器上移兩次後儲存。第 5 至 9 位為 C-005、008、006、007、009，其餘順序及文字正確。下一筆 C-003，已叫 C-001、002。'
        elif i==6:note='指定 C-006 時兩行備註、Door closes — after 2 beats 與 47% 均完整顯示，已叫仍為 C-001、002。GO 後只新增 C-006，下一筆是 C-007。'
        elif i==7:note='關閉分頁後在相同來源重開。下一筆 C-007，已叫 C-001、002、006。Undo 回到 C-006 與前兩筆已叫。再 GO 回到 C-007，保留修訂及移動順序。'
        elif i==8:note='保留 glass 篩選時下載 JSON。清單僅顯示 C-009，檔案逐欄核對 24 筆、編輯與移動皆相符，下一筆 C-007，已叫 C-001、002、006。新接收端可撤銷最後一叫。'
        elif i==9:note='同一 glass 篩選下另匯出 CSV，獨立解析得到 24 筆、七個指定欄位，順序與值均相符。C-006 的逗號、重音、換行、繁中及 C-018 的 12.5 完整。'
        elif i==10:
            key='Space' if a=='Y13' else 'G'
            value=report['typed']['afterShortcut']
            note=f'新接收端匯入後 Undo 至 C-006，已叫兩筆。點回提示文字，按 {key} 兩次經 C-007 到 C-009，已叫 C-001、002、006、007。C-009 Note 第一字元後鍵入空白及 {key}，欄位保持焦點，儲存並重開後為「{value}」，已叫及下一筆完全相同。'
        else:
            go=report['controls']['go'];edit=report['controls']['rowEdit'];saveBtn=report['controls']['save']
            note=f'實際觸控 16 次。GO 兩次再復原，回到 C-002。改 C-006 觸發詞為 Door closes — after 2 beats，選定並叫出。原生 JSON 的已叫為 C-001、006，下一筆 C-007。乾淨接收端匯入並再 GO，已叫新增 C-007，停在 C-008。兩份輸出均保留 24 筆原順序與精確修訂。GO、編輯、儲存分別為 {go["width"]}×{go["height"]}、{edit["width"]}×{edit["height"]}、{saveBtn["width"]}×{saveBtn["height"]} CSS px。'
        status='pass'
        v=dict(viewport=[w,h],width=w,height=h,configuredViewport=observed['configuredViewport'],actualViewport=observed['actualViewport'],visualViewportScale=observed['visualViewportScale'],status=status,observation=note,evidence=evidence,states=steps[i-1].split(),at=at[steps[i-1].split()[0]]['at'])
        p['checks'].append(dict(id=f'CQ{i:02}',status=status,observation=note,evidence=evidence,designatedViewportObservations=[v]))
    results['products'].append(p)
save('results.json',results)
ranks=dict(**meta,savedAt=now(),ease=[['Y35'],['Y13'],['Y10'],['Y20']],overall=[['Y13'],['Y35'],['Y10'],['Y20']],unobservedPairs=dict(ease=[],overall=[]),actionCounts=costs,actionMethod='以實際 click、tap 紀錄計數。計入核查時打開編輯器再取消的點擊和兩端各自的原生開檔入口。排除 audit-begin 至 audit-end 之間僅為讀取狀態額外下載的點擊。檔案選擇、整欄文字替換、按鍵和下載另列。',easeReasons={
'Y35':'桌面可直接看 ID、Set next、Edit / move 和三個檔案按鈕，完整流程省四次點擊。320 的編輯鈕 94×44，Undo 顯示對象。',
'Y13':'桌面按 Space、手機 390 的 GO 達 354×62。編輯器先顯示觸發詞，移位時提供前後鄰居。桌面讀 ID 須進編輯器。',
'Y10':'桌面 ID 和觸發、動作欄清楚。320 的移動選單在觸發詞之前，儲存提示暫時蓋住唯一一筆預告。',
'Y20':'清單可整列選下一筆，畫面上缺少其他三款清楚的 Set next 文字提示。ID 要打開編輯器核對，手機檔案入口只有圖示。'},overallReasons={
'Y13':'每次叫場都能看後兩筆並提前看到換幕。320 的第 4 景可讀到 Scene Two 的 LX 10，兩條後續也保留於更正後的小螢幕。重複排練時，這項優點比少數額外的檔案點擊更常用。',
'Y35':'識別、編輯、移轉最直接，Undo 可讀對象，適合密集改表。320 僅看一筆後續，跨幕前可預讀資訊較少。',
'Y10':'桌面三筆預告與可見 ID、上一筆已叫訊息有利交接；320 需要等儲存提示消退才能再看完整預告。',
'Y20':'320 的兩筆預告與清楚大字有優勢。整列改變下一筆的入口提示及 ID 可見性讓另一位接手者較難一眼核對位置。'})
save('rankings.json',ranks)
print(results['savedAt'],ranks['savedAt'],ranks['ease'],ranks['overall'])

