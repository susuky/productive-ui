from pathlib import Path
import json,datetime
base=Path(__file__).resolve().parent
utc=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat()
def read(src):
    return json.loads((base/src).read_text())
def write(name,data):
    with (base/name).open('x') as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
        f.write('\n')
viewports=[[1440,900],[390,640],[320,480]]
codes=['Z01','Z31','Z03','Z26']
results={'task':'clearance-stack','group':3,'judgedAt':utc(),'environment':{'browser':'Chromium 159.0.8154.6','viewports':viewports,'mobile':'Chromium touch emulation, DPR 1, portrait','desktop':'C12 keyboard navigation and input. C01–C11 pointer and keyboard.','viewportScale':1,'locale':'en-US','timezone':'Asia/Taipei','entry':'offline file URL','measurement':'數值均以名義／最小／最大 mm 列出；每項的第一條實測路徑及畫面保留於 trace.json。'},'products':[]}
paths={
'Z01':['Files → New assembly → Add dimension。每件在視窗內填 ID、名稱、方向、單位及三值後加入。','Files → Import JSON','Assembly gap','May touch','Rank by impact','開啟零件視窗，切換單位再按 Apply changes','另存 Original → 開 w-32 → Cancel → 再開並 Apply changes → Compare → Undo → 重填並存 Revised','Add dimension → 打開試件用 Delete → 打開 w-32 用 Delete → Undo','錯檔指出 Dimension 1 的 lower。手填時背景維持已套用的圖面，視窗暫停試算，Apply changes 會把焦點退回 Lower。','Files','Assembly JSON','Spreadsheet CSV','Assembly backup','先看完整折行的名稱，開零件檢查 ID。輸入 190 的焦點保持在 Nominal，兩款手機和桌面在 Undo 後都回到 w-32。320 的 Apply changes 初始只露上緣，向下捲動即可按。'],
'Z31':['New → Add dimension。兩件各用一次表單與方向選單。','Import','Gap range','May touch','右側 Range contributors','表內第四列 Unit 選單','Save version → Original → 直接改第四列 → Esc 放棄 → 再改 → Compare → Undo → 重填並存 Revised','Add dimension → 各列 More actions → Remove dimension → Undo','錯檔指出 Part 1 的 Lower。手填時三值變成破折號，顯示 Fix entries to resume autosave，Save 會指回錯誤欄位。','Open','JSON drawing','CSV spreadsheet',None,'長套筒在表內完整換行，同名列靠 ID 分開。桌面 Esc 可直接回到 w-32，手機用頂部 Undo 放棄。輸入 190 時焦點保持在正確列，正式復原後手機焦點在 Undo，桌面留在 Compare。'],
'Z03':['Assemblies → New assembly → Add dimension。每件在表單填入方向與三值。','Import → Assembly JSON','Gap range','Contact possible','右側 Range contributors，編號回指原表','第四列 Unit 選單','Compare 確認自動 Original → 第四列輸入後 Undo 放棄 → 再填並比較 → Undo → 重填並存 Revised','Add dimension → 各列 Options → Delete dimension → Undo','錯檔指出 Dimension 1 的 lower。手填時三值變成破折號，顯示 Correct the marked dimension，標示 Frame depth 的 lower，提供 Discard draft。','Assemblies','Download JSON','Download CSV',None,'長名稱折行，按原表 03、04 及 ID 確認墊圈。輸入 190 時焦點保持在 w-32，Undo 後桌面與手機都把焦點交給 Redo。手機頂部有結果及復原鍵。桌面選檔第二次以空白鍵完成。'],
'Z26':['New → Add dimension。兩次各新增一列，直接改名稱、ID、方向、單位、名義與偏差。','Import','Gap range','Clearance or contact','右側 Range contributors','在第四列 Unit 下拉選取','Save version → Original → 第四列試改 → Undo 放棄 → 再改 → Compare → Undo → 重填並存 Revised','Add dimension 在第六列直接填值 → 各列 Options → Delete dimension → Undo','錯檔指出 Row 1 的 Lower。手填時顯示 Draft with errors，三值與排行暫停顯示，Save version 停用，Ctrl+S 也未建立錯誤版本。','Open','Editable JSON','Spreadsheet CSV','Version history JSON','長名稱在表中截斷，點 Options 會完整顯示套筒名與 br-2。第四列輸入時焦點穩定，兩款手機在正式 Undo 後焦點回到頁面，需重新找 w-32；頂部浮列可點回結果。']}
local={'Z01':'重開仍可直接 Undo 回 255，Redo 回 190。','Z31':'重開 Undo 停用，Compare → Original → Open base 回 255，按 Undo 回 190。','Z03':'重開仍可直接 Undo 回 255，Redo 回 190。','Z26':'重開 Undo 停用，Compare → Original → Restore A 回 255，按 Undo 回 190。'}
transfer={
'Z01':'一般 JSON 以 Imported 作新起點。Assembly backup 另帶 Imported、Original、Revised，乾淨接收後可直接 Undo 到 255 再 Redo 到 190。接收端再次備份另含 Receiver trial、Receiver restored。',
'Z31':'一般 JSON 帶走目前圖面，Compare 為 Current 與 Opened。另測接收後尚未編輯即 Undo，退回的是 Rotor cover，Redo 可回 j-17。',
'Z03':'一般 JSON 在新環境將收到的 190 命名為 Original，寄件端的 255 版未同行。接收端以該 190 為基準另存和修改。',
'Z26':'一般 JSON 以 Imported drawing 作起點。Version history JSON 帶 Imported drawing、Original、Revised，剛載入時 Undo 停用。Compare → Original → Restore A 回 255，再按 Undo 回 190；再次備份另含兩個接收端版本。'}
for a in codes:
    route,imp,gap,contact,rank,unit,rev,delete,issue,library,jmenu,cmenu,archive,access=paths[a]
    desktop=f'trial1/{a}/1440'
    continuity=f'continuity/{a}'
    c06=f'{desktop}/C06'
    trace=read(f'{c06}/trace.json')
    downloads=[r['file'] for r in trace['downloads']]
    rec=read(f'{c06}/readback.json')
    checks=[]
    def record(n,first,obs,pictures,extra=None):
        tag=f'C{n:02d}'
        home=c06 if n in [9,10,11] else desktop+'/'+tag
        files=[home+'/trace.json']+[home+'/'+s+'.png' for s in pictures]+(extra or [])
        checks.append(dict(id=tag,status='pass',firstPath=first,observation=obs,evidence=files))
    record(1,route,'首件 Pilot bore 名義 10.000。加入負方向 Shoulder 後兩件為 0.000／0.000／0.009，畫面顯示 '+contact+'，可剛好接觸。',['pilot','touch'])
    record(2,imp+' → assembly.json → '+gap+'，再切 µm 與 mm。','j-17 五件 0.075／−0.049／0.134，寬 0.183。含干涉與正間隙，切換到 µm 為 75／−49／134。',['original','microns','mm'])
    record(3,'第五件 s-1 選減號 → Undo。另從 '+imp+' 開 offset.json。','改向後 −0.025／−0.153／0.030，Undo 回 0.075／−0.049／0.134。offset 為 0.000／−0.070／−0.030，整段干涉。',['reversed','undone','offset'])
    record(4,rank+' → br-2 Lower −0.005、Upper +0.010。','原始 br-2、cs-1、w-31、w-32、s-1 依次 70、50、35、20、8 µm。改後 0.075／−0.004／0.124，br-2 降為 15 µm，首位改為 cs-1 的 50 µm。',['rank','reranked'])
    record(5,unit+'，以 ID 和 255 µm 辨識 w-32。','w-32 轉成 0.255／−0.008／+0.012 mm，轉回 255／−8／+12 µm。w-31 保持 220／−10／+25 µm。兩次間隙皆 0.075／−0.049／0.134。',['mm','microns'])
    record(6,rev,'放棄與正式 Undo 均回 255 及 0.075／−0.049／0.134。190 版為 0.140／0.016／0.199，三值各 +0.065，跨度 0.183。比較只列 w-32，另存後再次選取兩個版本。',['cancel-pending','cancelled','pending','compare','undone','saved-compare'])
    record(7,delete,'正向 Trial spacer 60／−3／+4 µm 後六件為 0.135／0.008／0.198。刪試件回原值，再刪 w-32 四件為 0.330／0.218／0.381。Undo 恢復 cs-1、br-2、w-31、w-32、s-1 及 0.075／−0.049／0.134。',['added','trial-removed','washer-removed','undone'])
    record(8,imp+' 開 invalid.json（0.040 > −0.005）→ 關閉 → cs-1 Lower 改 0.040 > 0.020 → 修回 −0.030。',issue+' 匯入拒絕後及修回後 j-17 保留五件，0.075／−0.049／0.134。',['invalid-file','after-import','invalid','invalid-submit','repaired'])
    record(9,'保存 Revised → 關閉頁面 → 同一個瀏覽器環境另開入口 → Compare。','自動回到 j-17，w-32 為 190，0.140／0.016／0.199。Original、Revised 可再比較。'+local[a]+'另從 '+library+' 取回未選取的 ac-42 與 Workshop sample，仍為 0.200／0.115／0.305。',['reopened','reopened-compare'],[continuity+'/local/trace.json',continuity+'/local/sample-versions.png'])
    record(10,'Export → '+cmenu+' → 實際下載，以 Python csv.DictReader 及獨立對照程式讀取。','寄出及接收端復原後各有五列。組件名「滑軌, "東側"」、兩列「墊圈, "A"」、各 ID、單位、方向、三個尺寸欄與每件 span_mm 均相符。每列的間隙為 0.140／0.016／0.199。',['send-csv-menu'],[c06+'/readback.json']+[x for x in downloads if x.endswith('.csv')])
    record(11,'Export → '+jmenu+' → 新 context → '+imp+' → w-32 改 255 → 保存 Receiver trial → Undo → 保存 Receiver restored → 關頁重開 → 再下載 JSON 和 CSV。'+('另用 '+archive+' 從乾淨環境再做一輪。' if archive else ''),'五件順序、名稱、ID、方向、單位、名義及偏差全部相符。255 時 0.075／−0.049／0.134，Undo 恢復 190 與 0.140／0.016／0.199，重開後相同。'+transfer[a],['send-json-menu','receive-received','receive-versions','receive-changed','receive-trial-saved','receive-undone','receive-reopened']+(['backup-version-pair','backup-undone'] if archive else []),[c06+'/readback.json',continuity+'/json/trace.json']+([continuity+'/archive/trace.json'] if archive else [])+[x for x in downloads if x.endswith('.json')])
    touch=[]
    for w in [390,320]:
        for r in ['trial1','trial2']:
            d=f'{r}/{a}/{w}/C12'
            touch.extend([d+'/trace.json',d+'/saved-compare.png'])
            if r=='trial1':touch.extend([d+'/'+k+'.png' for k in ['inspect-br-2','pending','compare','undone','saved']])
    if a=='Z03':
        touch.extend(['trial1/Z03/1440/C12/problem-revise.png','trial2/Z03/1440/C12/trace.json','trial2/Z03/1440/C12/pending.png','trial2/Z03/1440/C12/saved-compare.png'])
    record(12,'桌面鍵盤 Tab、Shift+Tab、Enter 操作，手機各用觸控開啟與輸入。確認 br-2、w-31 後重走 C06。',access+' 三個尺寸均成功比較、復原、重填、保存。0.075／−0.049／0.134 變為 0.140／0.016／0.199，未誤改其他零件，未發生整頁橫捲。',[] if a=='Z03' else ['inspect-br-2','pending','undone','saved-compare'],touch)
    failures=[];recovery=[]
    if a=='Z03':
        failures.append(dict(id='C12',kind='keyboard file chooser',observation='1440 以 Enter 開 Import 後，焦點位於原生檔案欄，再按 Enter 等待 2200 ms 未收到 filechooser。',evidence=['trial1/Z03/1440/C12/trace.json','trial1/Z03/1440/C12/problem-revise.png','Z03-01.log']))
        recovery.append(dict(id='C12',observation='原生檔案欄改按 Space，鍵盤走完全程。保留第一次與重試。',evidence=['trial2/Z03/1440/C12/trace.json','Z03-02.log']))
    recovery.append(dict(id='C12',observation='第一次手動選兩個已存版本時，原生選單在截圖時仍展開。第一次工作版比較和兩次選取結果均保留，補跑在選取後點標題收起選單再拍。',evidence=[f'{t}/{a}/{w}/C12/saved-compare.png' for t in ['trial1','trial2'] for w in [390,320]]))
    errors=[]
    for r in ['trial1','trial2','continuity']:
        for f in (base/r/a).glob('**/trace.json'):
            for msg in read(f)['errors']:errors.append([str(f.relative_to(base)),msg])
    results['products'].append(dict(alias=a,viewport=viewports,checks=checks,actualDownloads=downloads,firstFailures=failures,recovery=recovery,browserErrors=errors,majorDataLoss={'observed':False,'evidence':[c06+'/readback.json',continuity+'/local/trace.json']},readback=[{'raw':x['file'],'matches':x['matches'],'format':x['kind']} for x in rec],versionTransfer=transfer[a],localReopen=local[a]))
write('results.json',results)

order=json.loads(r'''{"task":"clearance-stack","group":3,"ease":[["Z31"],["Z03"],["Z01"],["Z26"]],"overall":[["Z01"],["Z26"],["Z03"],["Z31"]],"unobservedPairs":{"ease":[],"overall":[]},"reasons":{"ease":{"Z31":"Import 直接選檔，桌機 Esc 放棄仍停在 w-32，手機捲到底有間隙、狀態與 Undo。第一次比較就選到異動前的版本。","Z03":"長名稱在兩處都完整，編號、上下限可與實物核對，手機頂欄 Undo 很近。匯入多一層，鍵盤檔案欄第一試 Enter 停住，Space 完成。","Z01":"視窗把零件 ID、單位、方向、試改效果及放棄放在一起，復原回到零件。每次修改多一層，320 的 Apply changes 要再捲動。","Z26":"可直接改四欄，手機浮列能看三值。辨認長套筒需開 Options，Undo 和 Compare 都回到頁首，回去編輯得再找該列。"},"overall":{"Z01":"隔天本機能直接 Undo、Redo。選 Assembly backup 搬到新環境後可原地切換 190 與 255，兩個命名版本和接收端追加版本都可帶回。","Z26":"Version history JSON 讓另一台機器可還原 Original，再撤銷還原回到 190。跨機保留設計選項使它更適合接續此題。","Z03":"本機關頁再開仍可 Undo 和 Redo，畫面對查干涉和長套筒最清楚。傳到另一端時 Original 從收到的 190 開始，缺寄件端的 255 對照。","Z31":"當天試算快，隔天要以 Open base 找回原版。一般 JSON 傳到另一台只有當下圖面，剛匯入按 Undo 會回範例。"}},"pairs":{"ease":{"Z01/Z31":"Z31 勝。Z31 直接匯入、Esc 放棄、手機頂欄復原，比 Z01 Files 子選單和每次開窗確認更省動作。","Z01/Z03":"Z03 勝。手機四次點按到第一次比較，直接試值看上下界。Z01 的預覽更全，但七次點按且窄窗需捲至套用。","Z01/Z26":"Z01 勝。直接讀長套筒、改值當下顯示三項增減，確認和 Undo 後可找到同列。Z26 需開選項辨認長名，復原後停在頁首。","Z31/Z03":"Z31 勝。手機同為四次點按，Z31 首屏看首因且匯入一步選檔，桌機 Esc 原欄放棄；Z03 原生選檔要 Space，Undo 後移到 Redo。","Z31/Z26":"Z31 勝。相同表內編輯，Z31 浮列自帶復原，Z26 要靠浮列回頂端再按 Undo。","Z03/Z26":"Z03 勝。長套筒全稱、原表編號、實際尺寸區間及頂部 Undo 減少來回。Z26 在浮列三值上有利，長名與復原較費步驟。"},"overall":{"Z01/Z31":"Z01 勝。兩者的當前圖面皆可續編，Z01 備份在新環境可 Undo 回真正原版；Z31 的首次匯入 Undo 回到範例。","Z01/Z03":"Z01 勝。兩者同機能接著 Undo，Z01 另可帶走命名版本與歷程，Z03 搬機後起點變成收到的新版。","Z01/Z26":"Z01 勝。兩者皆帶走命名版本。Z01 的本機與備份都能直接 Undo、Redo；Z26 跨頁或搬機都要重選並還原版本。","Z31/Z03":"Z03 勝。本機重開後 Z03 仍保有原編輯的 Undo、Redo，Z31 要開已存版本。兩者一般 JSON 都帶目前五件。","Z31/Z26":"Z26 勝。兩者在本機都能還原版本，Z26 另有可在乾淨接收端恢復 Original 的版本檔。","Z03/Z26":"Z26 勝。Z03 本機 Undo 有利。這份圖面要在手機與電腦間往返，Z26 一檔接回兩個方案，能直接比較實際改前值。"}},"evidence":["results.json","visual.json","trial1/","trial2/","continuity/"]}''')
order['judgedAt']=utc()
write('rankings.json',order)

