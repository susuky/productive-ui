"""Build the record from the original runs and the independent mobile follow-up."""
from pathlib import Path
from datetime import datetime,timezone
import json
root=Path(__file__).resolve().parent
def now():return datetime.now(timezone.utc).isoformat()
def read(path):return json.loads((root/path).read_text())
def write(name,data):
    with (root/name).open('x') as f:json.dump(data,f,ensure_ascii=False,indent=2);f.write('\n')
aliases=['Z16','Z24','Z12','Z08']
sizes=[1440,390,320]
env=read('../../review-format.json')['results']['environment']
env.update(chromium=read('first/Z16/1440/run.json')['chromium'],locale='en-US',timezone='Asia/Taipei',deviceScaleFactor=1,offline=True,entry='file://，M01 原版移轉另用同源 http://meter.test/index.html 本機靜態攔截',mobileInputs='Playwright tap、一般自動捲動、選單 selectOption、欄位 fill。補測以 Chromium touchStart/Move/End 慢滑。未模擬螢幕鍵盤、系統日期挑選器。')
out=dict(task='meter-intervals',group=1,environment=env,positionOrder=aliases,visualSavedAt=read('visual.json')['savedAt'],planned=48,summary=dict(passed=48,failed=0,blocked=0,unobserved=0,actualDownloads=372),products=[])
out['instrumentation']={
 'firstFailure':'原 judging/verify.py 載入時讀取題外 clearance/assembly.json，分題資料夾不存在此檔，未進入電表比對。',
 'recovery':'保存原程式及錯誤，在 tools/meter.py 移除兩行無關的頂層初始化，調整本題輸入相對路徑。電表判定函式及預期值原樣。24 對匯出已重跑，JSON 與 CSV 獨立計分。',
 'evidence':['tools/supplied.py','tools/first-error.log','tools/meter.patch','tools/meter.py','tools/compare.log'],
 'navigation':'準備時依目錄改用 judging/assignments.md 及 original/baseline/index.html。過長的遠端程式傳輸分段後再啟動。實際網頁操作無選擇器修正。'}
route={
 'Z16':'3 to check 將 9 列縮至 3 列，列內有 Edit start。點 6/5 18:00 Edit。',
 'Z24':'3 to check 連按三次，焦點依次落在 6/7 20:00、6/6 18:00、6/5 18:00 的編輯鍵。9 列仍在，點第三處鉛筆。',
 'Z12':'Flagged 篩至 3 列，開 Drop 區間看兩端讀數及備註，關閉後開 6/5 18:00 Edit。',
 'Z08':'3 to review 將 9 列縮至 3 列，行內 From 列出前讀數。點 6/5 18:00 Edit。'}
preview={'Z16':'列標 High 4.3×，預覽有兩側差值與時距。','Z24':'預覽另列後段日均 42.500。','Z12':'明細寫下降 27.000、用量未知，提示核對兩端或歸零；預覽另標後段 High。','Z08':'預覽在後段直接標 High 4.3×。'}
method={'Z16':'正值日率中位數 10.000，列標 24.0×。','Z24':'正值日率中位數 10.000，列標 High，240.000 與中位數分列。','Z12':'參考最近 7 筆正值日率，圖中顯示 240 與時間，列標 High。N-8 零差亦列為 Flat 警示。','Z08':'Typical 10.000，列標 High 24.0×。'}
small={'Z16':'320 的 Save 露出上緣，聚焦備註後按鍵縱座標 457–499，對話框下緣 470。','Z24':'320 的 Save 在框外，聚焦備註後按鍵縱座標 480–524，對話框下緣 471。','Z12':'320 聚焦備註後對話框已捲 66 px，Save 縱座標 413–457。','Z08':'320 聚焦備註後對話框已捲 79 px，Save 縱座標 412–456。'}
for pos,a in enumerate(aliases,1):
    first={w:Path('first',a,str(w)) for w in sizes}
    more={w:Path('followup',a,str(w)) for w in sizes[1:]}
    logs={w:read(d/'run.json') for w,d in first.items()}
    ins={w:read(d/'inspection.json') for w,d in first.items()}
    extra={w:read(d/'run.json') for w,d in more.items()}
    move={w:{t['target']:t['count'] for t in r['actions'] if t['op']=='visible'} for w,r in extra.items()}
    desktop=ins[1440]['M12']
    cp=logs[1440]['checkpoints']
    prod=dict(alias=a,position=pos,viewport=[r['viewport'] for r in logs.values()],planned=12,passed=12,checks=[],actualDownloads=[],firstFailures=[],recovery=[],browserErrors=[],externalRequests=[],majorDataLoss=dict(observed=False,evidence=[]),logs=[])
    for w,d in first.items():
        r=logs[w]
        assert not r['failures'] and not r['browserErrors'] and not r['externalRequests']
        assert len(r['downloads'])==31 and all(i['result']=='pass' for i in ins[w]['files'].values())
        assert all(i['exit']==0 and i['out'].count('PASS')==2 for i in ins[w]['pairs'])
        prod['logs'].append(dict(width=w,actions=str(d/'run.json'),inspection=str(d/'inspection.json'),console=str(d/'console.log'),startedAt=r['startedAt'],endedAt=r['endedAt']))
        prod['actualDownloads'] += [str(d/i['file']) for i in r['downloads']]
        prod['majorDataLoss']['evidence'] += [str(d/f) for f in ['M01-upgraded.json','M09-undo.json','M11-return.json','M11-return.csv']]
    prod['recovery']=['M05、M12 依題各取消一次、Undo 一次、手動重填，沒有額外返回。','M06 同時間被拒後按 Cancel。M09 原檔匯入取消，衝突檔被拒，成功換空檔再 Undo。']
    if move[320]['edit']:
        prod['recovery'].append(f"補測 Undo 後焦點離開目標，390、320 分別滑 {move[390]['edit']}、{move[320]['edit']} 次回到原 Edit。")
    def record(num,path,observation,moreFiles=None,**rest):
        ident=f'M{num:02d}'
        ev=[];details=[]
        for w,d in first.items():
            r=logs[w]
            indices=[i+1 for i,item in enumerate(r['actions']) if item['phase']==ident]
            assert indices
            details.append(dict(viewport=r['viewport'],status='pass',actions=str(d/'run.json'),oneBasedRange=[min(indices),max(indices)],inspection=str(d/'inspection.json')))
            ev += [str(d/info['image']) for key,info in r['checkpoints'].items() if key.startswith(ident+'-') and 'image' in info]
            ev += [str(d/i['file']) for i in r['downloads'] if i['phase']==ident]
            if num==10:ev.append(str(d/'M11-return.csv'))
            ev.extend([str(d/'run.json'),str(d/'inspection.json')])
        if moreFiles:ev+=moreFiles
        assert all((root/i).is_file() for i in ev)
        prod['checks'].append(dict(id=ident,status='pass',firstPath=path,observation=observation,evidence=ev,viewportRuns=details,**rest))
    record(1,'在原版 Open JSON → garden → Replace，完成 M05 的取消、存檔、Undo、重填。於同一 context 及 URL 僅切換 index.html、log.js、log.css 來源後重載，開 n5 檢查。另在新環境先讀 House，再選 G1。',
        '同源升級保留 4 表 14 筆、空表 P-5，n5 為 435.485，兩行為「照片, "北門"」及「已核」。新環境 H1 House 7 筆最新 8528.320，G1 Garden studio 3 筆最新 254.711。')
    record(2,'桌面 Open JSON，手機先開 Files，選 garden.json → Replace。N-7 → N-8 → L-4 → P-5 → N-7。',
        'Courtyard, "北" 由 ID 分表，N-7 9 筆、N-8 3 筆，最新在上。N-7 6/2 至 6/4 為 48 h 20.000 kWh。N-8 前兩段為 0.625、0.000。L-4 兩筆 0.000、0.001，P-5 空白。有資料的各表首筆均無前段。')
    record(3,route[a],'6/5 06:00 的 430.485 → 18:00 的 403.485（Check photo）→ 6/6 18:00 的 445.985。中間 n5 待查，原始變化為 12 h −27.000、24 h +42.500 kWh。'+preview[a])
    record(4,'回到完整 N-7，開日均說明再關閉，保留原分頁，另開獨立 context 檢視 House 後回原頁。',
        '6/2 至 6/4 和 6/7 18:00 至 20:00 都是 20.000 kWh，時距 48、2 h，日均 10、240。後者高 24 倍，有 EV charge。'+method[a]+' House 5/6 至 5/7 為 41.000，Car charged，5/4 至 5/6 兩天合計 18.000。原分頁仍為 N-7。')
    record(5,'Edit 6/5 18:00 → 改為 435.485、備註輸入兩行 → Cancel。重開重填 → Save → Undo，再重開手動重填 → Save。每步下載。',
        '取消及 Undo 都還原 403.485、Check photo 與原兩段。兩次儲存都保留「照片, "北門"」及換行「已核」，12 h 5.000、24 h 10.500，其餘讀數原樣。'+cp['M05-saved']['status']+' '+cp['M05-undo']['status']+' '+small[a])
    record(6,'Add reading → 6/3 06:00、408.625 → Save → Undo。再試 6/5 18:00、439.100 → Save → Cancel。',
        'N-7 10 筆，新增兩側各 24 h 8.500 和 11.500。Undo 回 9 筆。重複時刻提示「'+cp['M06-collision']['dialog']['error']+'」，焦點為 '+cp['M06-collision']['focus']+'。原時刻仍僅 n5。')
    record(7,'編輯 n5 改表至 N-8、6/5 18:23，儲存後查看 N-8，切回 N-7、Undo。再開 n5，Delete、Undo。',
        'n5 原 ID 和備註隨記錄移動。N-8 有 4 筆，901.125 至 435.485，過 2183 分鐘，原始差 −465.640。'+('移動預覽標 Down 465.640，儲存後顯示 Drop、Unknown。' if a=='Z12' else '移動後標 Drop。')+'N-7 剩 8 筆，n4 至 n6 為 36 h 15.500，刪除時也相同。兩次復原後回到 5.000 和 10.500。')
    record(8,'獨立環境 Open JSON → empty → Replace → Add reading，新建 PV-2 Pump，存 0，重載，新增 1.275，Undo。',
        '2026-07-12 15:24 的 0 保留。7/13 15:24 顯示 24 h 1.275 kWh，Undo 回單筆 0。')
    record(9,'回原工作，Open JSON → garden → Cancel，再開 conflict.json。接著換入 empty.json，查看新增入口，Undo。',
        '取消或遇 Q 同分鐘衝突都保留修正稿。提示「'+cp['M09-conflict']['status']+'」未列出 Q 和衝突時間。共用原版補測同文。換空檔後可 Add reading，Undo 回 4 表 14 筆。',
        [f'followup/Z16/{w}/baseline-conflict.png' for w in sizes])
    record(10,'重載工作，CSV 下載後以 CSV 解析器逐欄對照；接收端復原後再匯出重查。',
        '兩輪都保留 14 列、L-4 和兩個同名的 N-7 與 N-8。n4「手抄, "北側"」加換行「再核」，n5「照片, "北門"」加換行「已核」，w2 為 0.001。',csv=dict(initial='pass',receiving='pass'))
    record(11,'Save JSON 後關閉原 context，在新環境選剛才下載的 JSON、Replace、重載，n5 改回 403.485 → Save → 下載 → Undo → 重新下載 JSON 與 CSV。',
        '初次與接收端復原後的 JSON 都是 4 表 14 筆，P-5 仍在，現地時間精確至分鐘。中途下載證實 403.485 與兩行備註，Undo 回 435.485，能續編。',json=dict(initial='pass',receiving='pass'))
    extraFiles=[str(f) for d in more.values() for f in sorted(d.iterdir()) if f.name=='run.json' or f.suffix=='.png']
    record(12,'另開 garden，N-8 → N-7，n5 取消、保存、Undo、重填保存，切到 L-4。桌機載入後 Tab 選表、方向鍵切換、Enter 編輯及提交、Escape 返回、Shift+Tab 尋找 Undo，手機觸控。補測 Undo 後每次從視窗高 80% 滑向 35%，直到 Edit 完整可點。',
        f"零誤選，依題取消一次及 Undo 一次，工具均可達。L-4 差額 0.001。桌機 Tab 含反向 {desktop['tabs']} 次，開啟焦點 {desktop['focus'][0]}，復原後 {desktop['focus'][3]}。手機每個尺寸 21 次 tap，從 N-7 取消到重填保存 13 次。Undo 後 390、320 各需滑 {move[390]['edit']}、{move[320]['edit']} 次找回 n5。",extraFiles,keyboardAndTouch={w:ins[w]['M12'] for w in sizes},swipes=move)
    assert len(prod['checks'])==12
    out['products'].append(prod)
out['judgedAt']=now()
write('results.json',out)

