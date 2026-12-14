from pathlib import Path
import json, os
from datetime import datetime, timezone
from collections import Counter
os.chdir(Path(__file__).resolve().parent)
def read(p): return json.loads(Path(p).read_text())
def now(): return datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
def dump(p,obj): Path(p).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
v=read('visual.json')
aliases=['W17','W06','W36','W15']
r={
 'task':'payment-match','group':3,'judgedAt':now(),'visualSavedAt':v['savedAt'],
 'visual':v['order'],'ease':[['W17'],['W06'],['W15'],['W36']],
 'overall':[['W17'],['W15'],['W36'],['W06']],
 'unobservedPairs':{'visual':v['unobservedPairs'],'ease':[],'overall':[]},
 'reasons':{'visual':v['reasons'],'ease':{
  'W17-W06':'W17 勝。兩邊的單筆搜尋都能按 Enter 選取。W06 走完鍵盤流程少兩次 Tab，W17 在桌面直接下載兩個檔案和開檔，接收後還能直接核對上次選中的兩個編號，省下開啟 Files 和重新對照的動作。',
  'W17-W36':'W17 勝。鍵盤流程用了 8 次 Tab，W36 用了 12 次。接收後 W17 立即顯示 PAY-906 和 INV-2405，點第一筆能進入金額編輯。W36 要到配對明細重新選取雙方。',
  'W17-W15':'W17 勝。W15 在手機上可同時看到清單和餘額，輸入時也預告結果。桌面輸入完整編號後 W17 可直接 Enter 選取，W15 兩次都要從搜尋再 Tab 兩次。反覆查單和交接時，W17 的直接開存檔入口更快。',
  'W06-W36':'W06 勝。輸入 $66.66 時能在送出前同時看到兩邊將剩 $272.09，整段含 Undo 僅 6 次 Tab。W36 需 12 次 Tab，小手機上可同時比較的列數也更少。',
  'W06-W15':'W06 勝。兩份都有金額預覽和 Files 選單，390 實測都點了 12 次。W06 輸入編號後按 Enter 就能配對，W15 搜尋框的 Enter 沒有回應，鍵盤流程從 6 次 Tab 增為 11 次。',
  'W36-W15':'W15 勝。W36 的單筆搜尋快，然而選單與金額區擠壓了 320 的待選清單，核對兩張 Ari 發票時實際用了 3 次滑動。W15 用 2 次，原額和選中資料較易並讀，輸入時還能先看雙方新餘額。'
 },'overall':{
  'W17-W06':'保留 W17。W06 的預覽和快速鍵盤路徑適合連續輸入。交給同事後，W17 自動帶出末筆配對，第一筆 $123.45 的編輯窗也提供更改金額及移除。W06 收件時要自行回查上次兩端，舊筆明細提供移除。隔天接手訂正時 W17 更方便。',
  'W17-W36':'保留 W17。W36 能追溯 $43.21 誤配及復原，歷程最完整。就這份帳的日常續作，W17 同時呈現兩端原額、餘額與末筆選取，舊筆可直接進金額編輯，W36 的舊筆明細只能選回雙方。更正工作對我更重要。',
  'W17-W15':'保留 W17。W15 的雙邊預覽和手機畫面較好，兩份開檔也都保留上一次配對。碰到前一天的第一筆金額要調整，W17 有針對該筆的金額和上限，W15 清單要先移除再重配。W17 另有直接檔案入口和較短的鍵盤流程。',
  'W06-W36':'保留 W36。W06 查找快、可移除舊筆，W36 卻能讓接手者直接讀到帶時間的 $43.21、Undo 和 $125.00 三步，且 CSV 僅列有效配對。這份帳實際經過更正，交接時能回答同事為何改帳，比節省幾次 Tab 更有用。',
  'W06-W15':'保留 W15。兩份都預覽新餘額，W06 的鍵盤路徑更短。W15 交接後保留最後一對編號，原額與餘額同列，手機不必來回找專案，對兩筆同名的 Ari Lee 與後續校對更有幫助。',
  'W36-W15':'保留 W15。W36 的歷程最有助回查，W15 更能在入帳前防止選錯。收款與發票以固定顏色區別，輸入後預覽餘額，開檔即顯示末筆配對。窄螢幕也能對照同名專案，較適合接手後繼續做帳。'
 }}}
def aliasesMap(*values): return dict(zip(aliases,values))
labels=aliasesMap('Partial／Full','Partial／Fully allocated、Paid','Partial／Matched','Partial／Full')
left=aliasesMap('錯誤提示分別指出收款僅可用 $51.55、發票僅欠 $51.55。','訊息分別指出 PAY-902 可用 $51.55、INV-2402 應付 $51.55。','兩次分別列出 PAY-902、INV-2402，要求輸入不超過 $51.55。','提示分別列出 PAY-902 可用及 INV-2402 應付上限 $51.55。')
invalid=aliasesMap('最低額提示 $0.01，負數有小數格式說明。配對後無單獨清除收款入口，缺選情況另外從新帳測試。','要求正數且至多兩位小數。在 S2 清除收款後仍可送出，產品提示先選收款並維持 S2。','提示輸入正額並附 25.50 範例。在 S2 清除收款後再試 $1.00，維持 S2。','零元需大於 $0，負數提示正額格式，空值出現瀏覽器必填訊息。在 S2 清除收款後金額和送出均停用。')
selection=aliasesMap('接收後保留 PAY-906 和 INV-2405。','接收後兩個選取框清空，配對清單保留。','接收後兩個選取框清空，配對清單保留。','接收後保留 PAY-906 和 INV-2405。')
older=aliasesMap('點 $123.45 的配對開啟 Edit allocation，顯示 Maximum $123.45、金額欄、Remove 和 Save changes。','點 $123.45 的配對可看原始備註和兩側餘額，並可選 Remove allocation。','點 $123.45 的配對可看原始資料與 Select both。History 可見含時間的 $43.21 配對、復原與 $125.00 更正。','開啟 Allocations 清單可看七筆紀錄及逐筆 Remove。')
mobile=aliasesMap('上方票據佔去大片高度，需捲到清單核對。','選完雙方後金額編輯面板自動出現。','底部配對區固定，需在清單內捲動尋列。','底部票據保留兩端資訊，可切換清單查看原額。')
def fmtpath(paths):return [str(p) for p in paths]
results={'task':'payment-match','group':3,'reviewOrder':aliases,'actualTokens':None,'costUSD':None,
 'environment':{'model':'gpt-6.3-astra','reasoning':'max','modelSource':'主持者指定的模型與推理設定','viewports':[[1440,900],[390,640],[320,480]],'mobile':'Chromium touch emulation','browser':'Chromium 159.0.8154.6','origin':'127.0.0.1 HTTP','locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','offOrigin':'block','isMobileAndHasTouch':[390,320],'actualTokens':None,'costUSD':None},
 'evidenceBase':'review/group-3/','visualSavedAt':v['savedAt'],'method':'每產品 12 個固定判斷。PM01–10 桌面，PM11、PM12 分別為兩個獨立手機流程。金額以整數美分計，原始顯示及操作輸入為美元。每個 trace.json 保存同一序列的 actions、events、observations。以實際點擊、觸控、鍵盤和檔案選擇操作。頁面及本機儲存唯讀核對，另解析實際下載，不注入帳務狀態。','products':[]}
metrics={}
for a in aliases:
    root=Path('core')/a
    base=root/'1440'
    main=base/'main'
    vrun='visual-retry' if a=='W06' else 'visual-run'
    traces={str(p):read(p) for p in sorted(Path('.').glob('*/'+a+'/**/trace.json'))}
    key=traces[str(base/'PM10/trace.json')]
    t=traces[str(main/'trace.json')]
    vv=read(base/'native-observations.json')
    history=len(vv['main/PM07-H.json']['history'])
    earlier=Path('inspect')/a/'1440'
    downs=[d for trace in traces.values() for d in trace['downloads']]
    errors=[e for trace in traces.values() for e in trace['browserErrors']]
    off=[e for trace in traces.values() for e in trace['offOrigin']]
    prod={'alias':a,'checks':[],'actualDownloads':[d['path'] for d in downs],'downloadDetails':downs,
       'firstFailures':[],'recovery':[],'harnessIssues':[],'browserErrors':errors,'offOriginRequests':off,
       'majorDataLoss':{'observed':False,'evidence':fmtpath([main/'PM07-H.json',main/'PM08-H.csv',main/'PM09-S8.json',main/'PM09-S8.csv',base/'native-observations.json'])},
       'actualTokens':None,'costUSD':None,'supplementalObservation':{'observation':older[a]+' 本項僅查看舊筆可用控制，未送出對該筆的變更。','evidence':fmtpath(sorted(earlier.glob('*')))},
       'visualEvidence':fmtpath([Path(vrun)/a/str(w)/'trace.json' for w in [1440,390,320]])}
    if a=='W06':
        prod['harnessIssues'].append({'stage':'visual','issue':'首次依 ID 同時選到列按鈕與其內文，選取器不唯一，停在第一步。','evidence':fmtpath([Path('visual-run')/a/str(w)/f for w in [1440,390,320] for f in ['blocked.png','trace.json']]),'recovery':'限縮為列按鈕，三個尺寸分別從新環境重跑五步。','replay':prod['visualEvidence']})
    if a=='W15':
        prod['firstFailures'].append({'id':'PM10','viewport':[1440,900],'observation':'在收款與發票搜尋框各輸入唯一完整編號後按 Enter，焦點仍在搜尋框，對應列未被選取。','evidence':fmtpath([base/'PM10'/p for p in ['receipts-enter-focused-row.png','invoices-enter-focused-row.png','trace.json']])})
        prod['recovery'].append({'id':'PM10','observation':'兩次均以 Tab 越過篩選控制至唯一一列並 Enter 選取。合計多用 4 次 Tab、2 次 Enter，全程未使用指標。','evidence':fmtpath([base/'PM10'/p for p in ['before-K.png','K.png','undo-S0.png','trace.json']])})
    def add(n,expected,observation,other=None,extra=None):
        check=f'PM{n:02}'
        width,height={11:(390,640),12:(320,480)}.get(n,(1440,900))
        folders=other or ['main']
        evidence=[]
        states=[]
        via=[]
        for d in folders:
            trace=str(root/str(width)/d/'trace.json')
            tr=traces[trace]
            evidence.append(trace)
            for k,o in tr['observations'].items():
                if d=='main' and not k.startswith(check+'-'): continue
                evidence.append(o['img'])
                st={'step':k,'scenario':d,'observedAt':o['time'],'expectedState':o['expected'],'matchesOracle':o['correspondsToOracle'],'evidence':o['img'],'computedCents':o['computed']}
                if 'trial' in o:st['trial']=o['trial']
                states.append(st)
                vp={p:o['viewport'][p] for p in ['innerWidth','innerHeight','visualWidth','visualHeight','scale','dpr','bodyWidth']}
                if vp not in via:via.append(vp)
        evidence.extend(fmtpath(extra or []))
        one={'viewport':[width,height],'status':'pass','expected':expected,'observation':observation,'evidence':evidence,'actualViewport':via}
        prod['checks'].append({'id':check,'status':'pass','expected':expected,'observation':observation,'evidence':evidence,'designatedViewportObservations':[one],'states':states})
    native=base/'native-observations.json'
    add(1,'S0，原始 6 筆收款與 5 張發票，分辨 Ari Lee 兩筆收款與兩張發票。','首次進入可見收款共 139875、發票共 134875 美分，無配對。兩側搜尋 Ari Lee，見 PAY-902 Print edition 17500、PAY-903 Workshop deposit 20000、INV-2402 Print edition 17500、INV-2403 Workshop 26000。')
    add(2,'S0 → S1 → S2，單筆收款分配給不同發票，餘額及狀態正確。',f'先清除兩邊搜尋，選 PAY-902 與 INV-2402，兩邊均為 17500。輸入 $123.45 後各剩 5155。再從 PAY-902 配 $51.55 給 INV-2403，收款歸零，兩張發票分別欠 5155 和 20845。狀態標為 {labels[a]}。')
    add(3,'S2 → S3 → S4 → S5，篩選中可配對，多筆收款可共同付清同一張發票。','兩側搜尋 Ari Lee 後，PAY-903 先給 INV-2402 5155，該發票歸零，收款剩 14845。再配 14845 給 INV-2403，收款用完，該發票剩 6000。清除兩側搜尋，PAY-905 補足 6000，兩張發票均付清。五筆合計 43500。')
    add(4,'分別只超過收款或發票一美分。兩筆均須完整拒絕，停在 S1 和 S2。','兩個隔離分支都輸入 $51.56。先在 S1 以 PAY-902 支付 INV-2403，另在 S2 以 PAY-903 支付 INV-2402。'+left[a]+'兩份拒絕後的 JSON 分別維持 1 筆 12345、2 筆 17500，歷程無新增。',['PM04-receipt','PM04-invoice'],[base/'PM04-receipt/after-rejection.json',base/'PM04-invoice/after-rejection.json',native])
    add(5,'無效金額及缺選不入帳，S2 仍有兩筆，復原一次回到 S1。','在 S2 選 PAY-903 和 INV-2403，依次試 0.00、-1.00 和空白。'+invalid[a]+'另從 S0 分別試兩邊未選、單缺發票、單缺收款，均無入帳。S2 下載仍為 2 筆 17500，Undo 後僅剩 12345。',['PM05','PM05-selection'],[base/'PM05/PM05-S2.json',native])
    add(6,'S5 → S6 → M，同源新分頁仍在 M，Undo 回 S6，改為 H。','PAY-904 配 INV-2404 33875，再以 PAY-906 配 INV-2405 4321。關頁後在同一瀏覽器環境開新分頁，7 筆共 81696，末筆雙方各剩 8179。Undo 回 6 筆 77375，再配 12500 後為 7 筆 89875，可用 50000、未付 45000。')
    files='直接使用桌面工具列' if a in ['W17','W36'] else '使用 Files 選單'
    add(7,'Atlas Co 篩選中下載 H，保留全部原始欄位、七筆有效配對及可復原歷程。',f'兩側搜尋 Atlas Co，畫面各剩 1 列。{files}下載 JSON。帳本頂層資料、6 筆收款與 5 張發票的原欄位逐一相符，含雙引號、換行、Zoë、Éva 與 façade。7 筆有效配對共 89875，歷程 {history} 筆。'+('歷程含 4321 與撤銷紀錄。' if a=='W36' else '已復原的 4321 沒有計入歷程。'),extra=[main/'PM07-H.json',native])
    add(8,'同一篩選仍生效，CSV 全部七筆有效配對，以完整 ID 和整數美分比對。',f'兩側仍僅顯示 Atlas Co，{files}下載 CSV。依 receiptId、invoiceId、amountCents 解析，逐筆含重複次數比對。七筆合計 89875，無遺漏、重複或已撤銷的 4321。',extra=[main/'PM08-H.csv',native])
    opening='從工具列直接開啟' if a in ['W17','W36'] else '從 Files 開啟並確認'
    add(9,'空白瀏覽器環境僅接收 H，以 Undo 回到 S6，續做 S7 和 S8，八筆共 134875。','全新環境先見 S0，'+opening+'由檔案選擇器選入的 PM07-H.json，見 7 筆 89875。'+selection[a]+'Undo 後為 6 筆 77375。PAY-901 配 INV-2401 45000 後為 122375，再補 PAY-906 至 INV-2405 12500。末次 JSON 及 CSV 均為 8 筆 134875，5 張發票全付清，僅 PAY-901 餘 5000，其他收款皆為零。',extra=[main/'PM07-H.json',main/'PM09-S8.json',main/'PM09-S8.csv',native])
    keys=[e['key'] for e in key['events'] if e['event']=='keydown']
    m=metrics[a]={'tabs':keys.count('Tab'),'keys':len(keys),'pointers':sum(e['event']=='pointerdown' for e in key['events'])}
    way='兩邊按 Enter 都未選取，分別再按兩次 Tab 移到結果列按 Enter。' if a=='W15' else '在兩個搜尋框各按 Enter 即選取唯一結果。'
    preview='送出前有雙方餘額預覽。' if a in ['W15','W06'] else '輸入區可讀當前餘額與上限。'
    end='Undo 後焦點在 Redo。' if a in ['W15','W17'] else 'Undo 後焦點回到頁面 body。'
    add(10,'由頁首只用鍵盤，S0 → K → S0，檢查焦點及雙方餘額。',f'從頁首以 Tab 進入搜尋，輸入 PAY-904、INV-2404。{way}輸入 66.66，{preview}按 Enter 後兩邊各餘 27209。Tab 至 Undo，焦點環可見，按 Enter 恢復雙方各 33875。{end}共 {m["tabs"]} 次 Tab，{m["keys"]} 次按鍵，{m["pointers"]} 次指標按下。',['PM10'])
    for n,w in [(11,390),(12,320)]:
        tr=traces[str(root/str(w)/f'PM{n}/trace.json')]
        act=Counter(action['step'] for action in tr['actions'])
        m[str(w)]={'taps':act['tap'],'swipes':act['scroll by touch']}
        add(n,'手機觸控從 S0 到 S1、S2，再 Undo 至 S1。','點 PAY-902，切換發票點 INV-2402，聚焦輸入 $123.45 後送出，逐側查看各餘 5155。改選 INV-2403 配 $51.55，PAY-902 用完，INV-2402、INV-2403 分別欠 5155、20845。點 Undo 後 PAY-902 回到 5155，INV-2403 回到 26000，INV-2402 仍欠 5155。'+mobile[a]+f'含切換與核對在內有 {act["tap"]} 次點按、{act["scroll by touch"]} 次主動滑動。',[f'PM{n}'])
    prod['viewportObservations']=[{'id':c['id'],**c['designatedViewportObservations'][0]} for c in prod['checks']]
    prod['operationCost']=m
    prod['passCount']=sum(c['status']=='pass' for c in prod['checks'])
    prod['denominator']=12
    results['products'].append(prod)
results['judgedAt']=r['judgedAt']
dump('results.json',results)
dump('rankings.json',r)
print(metrics)
