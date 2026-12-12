from pathlib import Path
import json,os,collections
os.chdir(Path(__file__).parent)
def load(p):
    return json.loads(Path(p).read_text())
def emit(file,data):
    Path(file).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
apps={'S':'subtitle-studio','F':'fairshare','G':'area-studio'}
criteria=['使用價值','原功能資料','視覺互動','首次直覺','多尺寸','鍵盤觸控','修改復原','公開入口','證據可重現','程式文件']
entries=[]
def add(id,axis,initial,op,expected,actual,evidence,ok=True,issue=None):
    e={'id':id,'product':apps[id[0]],'criterion':criteria[axis-1],'input':initial,'operation':op,'expected':expected,'actual':actual,'status':'pass' if ok else 'fail','evidence':evidence.split() if isinstance(evidence,str) else evidence}
    if issue:e['finding']=issue
    entries.append(e)
add('S01',1,'Sundown 12.008 s，early.srt 第二句 3.000–5.500 s','桌面開啟影片、匯入 SRT，選第二句，按 ] 一次，下載 SRT。','第二句改為 3.100–5.600 s，其他三句與原文不變。','四句皆保留，第二句延後 100 ms。','caption-import.png caption-corrected.png caption-fixed.srt caption-results.json')
add('S02',4,'全新瀏覽器與自己的影片','先看首頁，再分別從 Try Sundown、Open early cue、Open video 進入。','可直接找到練習、匯入與從空白建立的入口。','範例直接選取第二句。練習標出提早 100 ms。開自己的影片後，空白軌提供 + Cue 和匯入。','s-start.png extra-demo.png s-work.png caption-blank.png')
add('S03',3,'桌面雙語時間軸、窄螢幕手機','比對預覽、播放頭、目前字幕清單與實際時間欄。','可對應同一句字幕、讀取起迄和兩行原文。','桌面預覽及起迄欄同時可見。手機時間軸顯示序號，明細內保留文字。320×480 要捲到輸入欄。','caption-reopened-2.png mobile-320-480.jpg mobile-320-568.jpg mobile-390-844.jpg')
add('S04',6,'已修正的 3.100–5.600 s 第二句','Shift+] 微調、Ctrl+Z、N、P、]，輸入雙語，K 播放及暫停。','先增加 10 ms 再撤銷，可往返第三和第二句及播放。','微調為 3.110–5.610 s，撤銷後回到 3.100–5.600 s。N 到 6.000 s，P 回第二句，最後出現 3.200–5.700 s 雙語字幕。','s-keys.png caption-fine.json caption-fine-undo.json caption-next.json caption-playing.png caption-results.json')
add('S05',2,'Try Sundown 第二句，手動編輯的空白軌','試 All cues、Undo、Start −100 ms、End +100 ms，另從空白 + Cue 手動填寫兩行和時間。','整軌可一起平移，單端可獨立調整；新建字幕可下載。','四句平移後起點 0.700、3.300、6.100、8.900 s。復原後單改第二句為 3.100–5.800 s。空白軌另建 0.600–2.800 s 雙語第一句。','extra-all.vtt extra-undo.vtt extra-ends.vtt extra-typed.png extra-typed.vtt')
add('S06',2,'聽到第二聲。\nA higher note follows.','將中文插在英文上方，下載 WebVTT 與 SRT。在兩個全新 320×568 環境分別匯入再下載。','保留兩行、毫秒和其餘三句。','原 VTT 及重匯兩個版本的第二句皆在 3.200–5.700 s，SRT 使用逗號毫秒。','caption.vtt caption.srt caption-from-vtt.vtt caption-from-srt.vtt caption-reimport-srt.png caption-reimport-vtt.png')
for suffix,which in [('external','獨立 HTML video / track'),('provided','產品 playback.html')]:
    stem='replay-'+suffix
    d=load(stem+'-summary.json')
    changes=[c for c in d['changes'] if c['expected'] in [3.2,5.7]]
    add('S07' if suffix=='external' else 'S08',2,'caption.vtt 與 sundown.webm','把真正下載的 VTT 用檔案欄位載入'+which+'，記錄每幀與 cuechange，連續播放到 ended。','每句單獨出現，在空檔消失。第二句兩行依 3.200–5.700 s 播放。',{'start_s':next(e[1] for e in d['events'] if e[0]=='play'),'observed_second_cue_s':[c['t'] for c in changes],'rendered':changes[0]['cue']['rendered'],'all_edges_s':[c['t'] for c in d['changes']],'frames':d['frames'],'tracks_showing':d['showing'],'max_active_cues':d['maxActive'],'ended':d['ended']},['caption.vtt',stem+'-summary.json',stem+'-raw.json',stem+'-3.65.png',stem+'-5.82.png','play2.cjs'])
add('S09',7,'第二句中英雙語，4 步歷程，原影片 sundown.webm','下載專案 JSON，重開和離線重開，另在 390×844 還原 JSON，從 Files 重載原片、播放並復原。','字幕、時間及可撤銷歷程可移轉。','同裝置兩次重開及手機移轉後 VTT 相同。新裝置提示重開原片，播放成功，Undo 移除最後一次新增的中文，時間仍為 3.200–5.700 s。','caption-project.json caption-reloaded.vtt caption-offline.vtt caption-transfer.png caption-transfer-play.png caption-transfer.vtt caption-transfer-undo.vtt')
add('S10',7,'四句已調整起迄時間的字幕','刪除第二句，按 Undo，再下載。','四句文字及起迄完整回復。','還原後 VTT 與刪除前逐字相同。','extra-deleted.png extra-restored.png extra-ends.vtt extra-restored.vtt')
loss='票價 < $5。\nTickets < $5.'
for k,name,src,flow in [('S11','fare','compare.vtt','桌面開片，從 compare-source.srt 匯入。'),('S12','touchfare','compare-touch.vtt','新手機環境 Try Sundown，+100 ms，直接輸入兩行。')]:
    rows=[]
    for suffix in ['external','provided']:
        s=load(name+'-'+suffix+'-summary.json')
        cue=next(c for c in s['changes'] if c['expected']==3.2)
        rows.append({'player':suffix,'text_in_file':cue['cue']['text'],'text_rendered':cue['cue']['rendered'],'observed_s':cue['t'],'tracks_showing':s['showing']})
    add(k,2,loss,flow+'下載 VTT，在獨立及產品播放器實播至片尾。','文字欄、預覽及原生播放器保留金額、換行和英文。',rows,[src,'compare.cjs','compare-in-editor.png' if name=='fare' else 'compare-touch.png',name+'-external-3.65.png',name+'-provided-3.65.png',name+'-external-summary.json',name+'-provided-summary.json',name+'-external-raw.json',name+'-provided-raw.json'],False,'SUB-01')
add('S13',2,loss,'匯入 compare-source.srt，直接按 SRT 下載並開啟原檔。','第二句維持完整的中英文與價格。','輸出第二句只剩「票價」，時間與其餘三句正常。','compare-source.srt compare.srt compare-in-editor.json compare-in-editor.png',False,'SUB-01')
add('S14',2,'只把 compare.vtt 的兩個 < 改成 &lt; 作對照','用相同兩種原生播放器實播，查第二句顯示。','對照檔可以完整讀取兩行。','獨立播放器 3.214 s 與產品頁 3.202 s 均出現兩行全文，5.714 s、5.702 s 消失。','comparison-control.vtt encoded-external-summary.json encoded-provided-summary.json encoded-external-3.65.png encoded-provided-3.65.png loss-contact.jpg')
for idx,key in enumerate(['plain','amp','escaped','named','label'],15):
    base='entities-'+key
    rounds=load(base+'-cycles.json')
    result=[{'round':v['r'],'editor':v['actual'],'player':v['player']['rendered'][0],'SRT_keeps_full_text':v['srt']} for v in rounds]
    ok=all(v['srt'] and v['player']['rendered']==[v['text']] for v in rounds)
    detail='錯誤' if not ok else '完整'
    extra='合法 WebVTT 輸入的編輯欄顯示實體字串，預覽、SRT 及播放都顯示正確可讀文字。' if key=='escaped' else ''
    add(f'S{idx}',2,{'format':rounds[0]['from'],'text':rounds[0]['text']},'初次匯出後連續兩次在新環境匯入前輪 VTT，三輪都下載 SRT 與 VTT，另用原生播放器 2 倍速播過第二句。','三輪輸出及播放保留相同字面內容。'+extra,{'rounds':result,'note':extra},[base+'-cycles.json',base+'-0.vtt',base+'-0.srt',base+'-2.vtt',base+'-2.srt',base+'-2-editor.png',base+'-2-actual.png','entities.cjs'],ok,None if ok else 'SUB-01')
add('S20',10,'原版字幕純文字和 WebVTT 帶標記句子','對照操作證據與 app.js 66、195–201，model.js 27–30、47、62、67 和 README 第 32–34 行。','SRT 純文字與 WebVTT 合法標記均按來源正確處理。','兩種來源共用 raw text。SRT 輸出和預覽直接以 VTTCue 解析，VTT 則原樣拼接，導致 < 之後的內容被當成未結束的標記。','subtitle-studio-excerpts.txt compare-source.srt compare.srt loss-contact.jpg',False,'SUB-01')
add('F01',1,'Sunday noodles 範例，三人四道菜，43.50 減 3.00','從首頁用 Enter 選範例，逐一開姓名明細，下載 CSV 與 JSON。','Jo、Ash、Kai 個人應付和每道分攤皆能核算。','13.87、12.88、13.75，合計 40.50。每欄和每列與獨立計算一致。','bill3-sample-detail.png bill3-sunday.csv bill3-sunday.json cent.json')
add('F02',4,'全新手機與桌面','依次檢視首頁、空白帳單與品項編輯。','能辨認從範例或自己開單，理解零份和二份。','首頁直接呈現算式、三人應付與兩個主要按鈕。品名筆圖示通往份數，服務費沿用品項表單。','f-start.png f-new.png f-share.png bill3-empty.png')
add('F03',3,'桌面與手機各人明細','對照左右欄、逐一點選姓名、在窄螢幕增加服務費。','收據、個人應付、差額可對照，手機能找到儲存按鈕。','桌面兩欄，手機有 Totals 連結。單次只展開一人，CSV 供同桌比較。320×480 需捲動對話框才能看見 Add item，實際送出成功。','f-work.png matrix2-f-320-480-fee.png matrix2-f-320-480-added.png bill3-reader-0.png bill3-reader-1.png bill3-reader-2.png')
add('F04',6,'三人、兩項非整除及兩項均攤','鍵盤 Enter 開啟及送出，增第三人，以份額按鈕調整 2/1/0、0/1/2，Everyone 分配服務費。手機點 Tea eggs 的 All 與 Undo。','參與者及份額可編輯，恢復原設定。','新建完成三人四項，手動分攤保留 0 份。手機改為全員後再撤銷，CSV 恢復範例。','receipts3.cjs bill3-entry-0.png bill3-entry-1.png bill3-entry-3.png bill3-percent.json matrix2-f-390-844-shared.png matrix2-f-390-844.csv')
add('F05',2,'43.50 的示例帳單另加 6.00 服務費，原列印總額 40.50','加入 Service charge、平均分，再看差額及調整列印總額為 46.50。','未對帳時顯示差 6.00 並暫停 CSV，對帳後各人服務費均 2.00。','更正後三人含折扣應付 15.88、14.87、15.75，合計 46.50。','bill3-fee-mismatch.json bill3-fee-match.png bill3-service.csv bill3-service.json cent.json')
add('F06',2,'USD，Ana／小凱／Zoë。10.01、5.05、7.02、3.16。','逐筆輸入不均等份數和共同總額，獨立用有理數計算前一筆累積差額與分幣。','第一筆 6.67/3.34/0，第二筆 0/1.68/3.37，共同品項各 2.34，服務費 1.06/1.05/1.05。','逐筆符合，每人小計 10.07、8.41、6.76，合計 25.24。','bill3-input.json bill3-subtotal.png bill3-percent.csv cent.py cent.json')
add('F07',2,'自建 25.24 帳單，固定折抵 1.07','輸入折扣並將列印總額改為 24.17，匯出兩格式，檢查比例餘數。','各人折抵 0.43、0.35、0.29，精確折抵 1.07。','應付 9.64、8.06、6.47，合計 24.17。','bill3-amount-mismatch.json bill3-amount.csv bill3-amount.json cent.json')
add('F08',2,'自建帳單，折扣 12.5%，含服務費總額 25.24','選 Percentage，輸入 12.5，逐人展開並查讀下載檔。','315.5 分先取 316 分，再依小計比例分配 126、105、85 分。','實收 881、736、591 分。各人、每列、總額均一致，22.08 精確對上。','bill3-all.png bill3-percent.json bill3-percent.csv cent.py cent.json')
add('F09',7,'4 項自建帳單，含 5.05 的 Cold tea','移除 Cold tea，重開頁面後才按 Undo，重新匯出並再離線重開。','刪除後保留其餘三項和復原歷程，復原可恢復含折扣 22.08。','重開時三項 17.67，復原後四項 22.08，離線重開與另存檔案均一致。','bill3-removed.png bill3-reopened.json bill3-undo.png bill3-undo-export.csv bill3-offline.json')
add('F10',2,'名稱含逗號、中文、Zoë，兩份實際匯出的 CSV 及一份完整 JSON','用獨立的 LibreOffice Calc 使用者設定讀 CSV，另開全新手機環境從 Open JSON 匯入，逐人檢視後修改及撤銷。','收件端可從姓名欄看品項、折扣與總額，無分欄錯位，JSON 支援繼續編輯。','Calc 讀到 6 欄。Delta, 週日 12/7 和 Dumplings, spicy 各保留為一格。手機回存和撤銷後的錢數與原始 CSV 一致，8 筆歷程隨 JSON 匯入。','reader.sh reader/bill3-sunday.pdf reader/bill3-percent.pdf reader/bill3-percent-page.png bill3-import.png bill3-readback.csv bill3-readback.json bill3-reader-undo.csv')
add('F11',2,'Tea eggs 只有 Ash 一位付款人','在 320×480 點擊唯一已選的付款人，再移除選填的列印總額。','不會造成無人付款，移除選填值保留實際總額。','畫面提示先選另一位。仍由 Ash 負擔 5.25，合計 40.50。移除選填總額後可重新比較。','extra-unassign.json extra-noprinted.json')
add('F12',10,'實際帳單、歷程、CSV、操作說明','核對 model.js 3–55 及 67–76、app.js 224–262 和 README 9–21。','份額、折扣、匯出與 UI 說明一致。','整數分計價，先依份數取商，餘分依累計差額分配，百分比先取整再用新一輪差額，CSV 使用帶引號欄位，JSON 保存歷程。','fairshare-excerpts.txt bill3-percent.csv cent.json')
add('G01',1,'空白平行四邊形，先猜 34、再猜 35，三題另猜 39','在切割前送出兩個預測，完成後再按 Check。','錯誤方向、先猜中及完成後三類回饋應可區分。','34 提示過小，39 提示過大。先猜對要求用碎片證明，完成後顯示矩形長寬和面積守恆。','feedback-390-wrong.png feedback-390-before.png feedback-390-after.png build-0-wrong.json feedback-320-touches.json')
add('G02',4,'1440 與 390 的空白首頁和 Lessons','按鍵從第一項到末項，再逐一切換全部選項、閱讀畫面操作說明。','提供教材實際收錄的三個起始圖形，能看懂如何分割。','平行四邊形、三角形、梯形均可選。矩形為目標。畫布下提示兩端點與拖曳。最初作業單筆誤另列。','g-shapes.json g-directions.png g-start.png intake.json brief-original.md brief-on-disk.md')
add('G03',3,'已切割及重組的三幅圖','比對片號、顏色、面積與虛線，確認完成圖與回饋。','不依賴顏色也能對照碎片和大小。','圖上有片號，筆記有數值，完成後出現 Rectangle complete；320×568 需要向下捲到作答及說明。','build-contact.jpg build-2-steps.png mobile-320-568.jpg')
add('G04',6,'平行四邊形的鍵盤與手機操作','聚焦網格，Enter、下 5 格、Enter，選 B 向右 7 格。手機另用點選兩端及拖動。','鍵盤、點擊及拖曳均可完成。','鍵盤切點為 (4,2) 和 (4,7)。左右重疊時方向鍵暫存移動，抵達第 7 格後完成。手機點選與觸控拖曳同步完成。','shapes.cjs build-0-point.png build-0-cut.png build-0-solved.png matrix2-g-320-480-moved.png')
add('G05',2,'平行四邊形斜切，另將左三角向右移一格','先試非範例切線 (3,3) 到 (9,6)，重設後重切，按一次向右。','可辨別不同切法和未完成重疊，不先宣布成功。','另切得到兩塊 17.5。右移一格時有 Overlap 提示，保留上次合法步驟。','extra-badcut.png extra-badcut.json extra-overlap.png extra-overlap.json')
for i,(title,shape,steps,formula,parts,count) in enumerate([
 ('平行四邊形','p','從 (4,2) 切到 (4,7)，將 B 右移 7。','7 × 5 = 35','27.5 + 7.5',2),
 ('三角形','t','從 (2,5) 拖到 (6,5)，B 轉 180°，向右 4 再下 3。','8 × 3 = 24','18 + 6',9),
 ('梯形','tz','(3,4) 到 (3,6) 與 (9,4) 到 (9,6) 切兩刀。B、C 各轉半圈，向內 1 格再向上 2 格。','6 × 4 = 24','22 + 1 + 1',6)]):
    p='build-'+str(i)
    s='pdf-'+shape
    add('G'+str(i+1)+'A',2,title,steps+'再按 Check。','原面積與重組後矩形相同，'+formula+'。',parts+'。已完成，回饋為 '+formula+'。',[p+q for q in ['-cut.png','-solved.png','-answer.json','-steps.png','-work.json']])
    add('G'+str(i+1)+'B',7,title+'完成圖形，附猜測及中英說明','下載、線上及離線重開、復原、Reset，再從另一裝置匯入 JSON 和 Undo。','完成狀態與筆記可持續，復原最後一步會解除完成。',f'記錄 {count} 個動作。重開與移轉恢復全部動作和說明，復原後回到前一步。原環境重設後為一塊及 0 步。',[p+q for q in ['-work.json','-online.json','-offline.json','-undo.json','-reset.json','-transfer.json','-transfer-undo.json']])
    for k,kind,dynamic,want,result in [('Q','question','question','只顯示初始圖形、虛線目標和空白作答區。','無數值答案、解答步驟及已填筆記。'),('A1','solution','worked-solution','有兩個圖形、正確切點與推導。','包含 '+formula+'，說明完整覆蓋並且無空隙重疊。')]:
        src=s+'-'+kind
        out=p+'-'+dynamic
        add('G'+str(i+1)+k,2,title+'課程連結、已完成的工作區','點選 Lessons 下載原 PDF，另從完成狀態點 Print 對應按鈕。開啟兩份 PDF，逐頁比對畫面和實際文字。',want,'下載與現場列印均為 1 頁。'+result,[src+'.pdf',src+'-page.png',src+'.txt',out+'.pdf',out+'-page.png',out+'.txt',out+'-print.json'])
    add('G'+str(i+1)+'W',2,title+'完成圖、說明及答案','按 Print my work，檢視實際列印 PDF。','只有個人頁結合完成圖、本人的步驟與中英筆記。',f'1 頁，{count} 步，「面積守恆。」與作答保留下來。',[p+'-my-work'+q for q in ['.pdf','-print.json','-page.png','.txt']])
add('G06',10,'幾何引擎、列印分支及操作說明','核對 model.js 27–104、app.js 155–196 及 293–341，README 19–31。','實際分割和示範解法採一致幾何運算，列印內容分離。','多邊形面積及邊界、重疊與目標範圍由同一操作模型檢查。題目採原始圖形，解答由操作還原，個人頁讀取本次作答與筆記。','area-studio-excerpts.txt print-contact.jpg')
links=load('paths-links.json')
for app in apps:
    a=app.lower()
    for i,(w,h) in enumerate([(1440,900),(390,844),(320,568),(320,480)]):
        p=f'matrix2-{a}-{w}-{h}'
        stages={'S':['initial','open','play','undo','files','offline'],'F':['initial','open','shared','detail','fee','added','files','offline'],'G':['initial','cut','moved','result','undo','print','files','offline']}[app]
        actions={'S':'開練習、+100 ms、鍵入兩行、播放暫停、下載、復原、開 Files 及離線重開。','F':'開範例、分配 Tea eggs、復原、檢視明細、加入 4.01 服務費、復原、下載、開 Files 及離線重開。','G':'切平行四邊形，B 向右拖七格，輸入 35、按 Check、撤銷、開 Print 及 Files、離線重開。'}[app]
        expectation={'S':'下載包含 3.100–5.600 s 雙語第二句，復原後保留已修正時間。','F':'新增後 44.51，撤銷後原分帳 40.50。','G':'27.5 與 7.5 重組為矩形，撤銷後回到兩片。'}[app]
        vals=[load(p+'-'+stage+'.json') for stage in stages]
        widths=[v['screen'][2] for v in vals]
        results=[row for row in load('matrix2-results.json')['checks'] if row['id'].startswith(p+'-')]
        ev=[p+'-'+stage+'.png' for stage in stages]+[p+'-offline.json','matrix2-results.json']
        if a in 'sf':ev.append(p+('.vtt' if app=='S' else '.csv'))
        add(app+'V'+str(i+1),5,f'{w}×{h}，'+('桌面滑鼠' if w==1440 else '觸控模擬'),actions,'無頁面水平溢出，操作可達。'+expectation,{'result':expectation,'max_document_width':max(widths),'offline':vals[-1]['sw'],'stages':stages},ev,all(row['status']=='pass' for row in results) and max(widths)<=w)
    rows=[e for e in links if e['a']==a]
    add(app+'P',8,apps[app]+'/index.html 與站內相對連結','直接載入本機入口，逐一取得首頁、對話框及相關頁面在畫面中出現的站內連結 HEAD 回應。關閉原頁後在離線環境另開新頁。','入口可直接開啟，站內相對連結正常，離線頁恢復已存內容。',{'local_links_checked':len(rows),'unique_links':len(set(i['resolved'] for i in rows)),'statuses':sorted(set(i['status'] for i in rows)),'new_tab_offline':not load('paths-'+a+'-offline-tab.json')['net'],'restored':{'S':'Sundown 第 2 句與 12.008 秒可用影片','F':'範例帳單 40.50','G':'從示例匯入的兩個步驟'}[app]},['paths-links.json','paths-results.json','paths-'+a+'-offline-tab.json','paths-'+a+'-offline-tab.png'],all(e['ok'] for e in rows))
    evidence={'S':'subtitles.cjs compare.cjs play2.cjs entities.cjs replay-external-raw.json touchfare-provided-raw.json','F':'receipts3.cjs cent.py reader.sh bill3-results.json cent.json','G':'pdf-grid.cjs shapes.cjs render.sh build-results.json pdf-results.json'}[app]
    add(app+'R',9,'固定版本及同一組可執行腳本','檢查原始下載、截圖、操作程式及首次適配器失敗紀錄，按修正後流程核對。','第三人可依輸入、步驟和原始證據重現。','實際使用過的程式與原件均留在此目錄。replay.sh 會在新子目錄執行，首次失敗另存。','replay.sh browser.cjs fixture.cjs matrix2.cjs first-judgment.json adapters.json '+evidence)
adapters=[
 ('A01','探索頁面所有 summary','按序點開教材說明。','只展開可見項目。','第一版誤點 Files 內不可見 Keyboard controls，逾時。dialogs.cjs 只點可見，再從 Files 開啟。','explore.cjs explore.log dialogs.cjs dialogs.log'),
 ('A02','初版四尺寸流程','以完整名稱 Undo 取按鈕。','執行復原。','每次修改後按鈕有 Undo 和動作名稱，原版固定完全相符導致 12 組逾時。改為辨識名稱開頭，全部通過。','matrix.cjs matrix-results.json matrix.log matrix2.cjs matrix2-results.json'),
 ('A03','手機幾何 35','第一次 tap 後 125 ms 讀 body.innerText。','觀察核對文字。','初次快照過早且輸入值不在 innerText。獨立重做逐鍵輸入，等 500 ms 後取得過小、正確、完成算式三種回饋。','matrix-g-390-844-result.json feedback.cjs feedback-390-touches.json feedback-390-after.png build-2-answer.json'),
 ('A04','空白三人帳單','以開頭 Discount 找初始按鈕。','開啟折扣輸入並輸出。','初始按鈕含前綴 +，逾時導致後續無輸出檔。改為比對含 Discount 的按鈕，固定折扣另對應 24.17 列印總額。','bill.log bill-subtotal.json bill-results.json receipts2.cjs'),
 ('A05','刪除 Cold tea 後的明細','檢查是否出現移除確認。','只刪除一次，重開後按 Undo。','寬鬆選擇器誤按 Undo Removed Cold tea，之後再復原折扣使金額不符，CSV 正確停用。去掉多餘點擊後成功。','bill2.log bill2-removed.json bill2-reopened.json bill2-undo.json receipts3.cjs bill3-reopened.json bill3-undo-export.csv'),
 ('A06','兩個播放器的第一次實播','將全部播放器均按第一句開始比對。','觀察從各自開播後的完整轉場。','產品播放頁自動定位 2.900 s，比對時誤納第一句。play2.cjs 採用實際 playing 事件起點。獨立新播放器全程從 0 秒起播。','play.cjs play-provided-summary.json play-results.json play2.cjs replay-provided-summary.json replay-external-summary.json'),
 ('A07','預期原生顯示文字及編輯欄源字串逐字相同','對有效 &amp; 和 &lt; 來源 VTT 檢查 3 輪。','預覽、原生播放與 SRT 都保留可讀原文。','有效 VTT 的編輯區保留源碼，預覽及兩格式閱讀正確。原 entities-escaped-*-editor 斷言過嚴。字面 < 導致原生播放和 SRT 截斷另記 SUB-01。','entities-escaped-cycles.json entities-results.json entities-escaped-2-editor.png entities-escaped-2-actual.png entities-escaped-2.srt'),
 ('A08','操作紀錄中每個控制項','第一次從 JSON 摘取 role。','讀取瀏覽器欄位。','初次臨時查詢遇到 KeyError role，因未設定 role 的節點未提供該欄位。改用可選欄位後成功擷取；原始操作檔保留。','g-start.json s-work.json f-work.json')]
emit('adapters.json',[{'id':i,'input':a,'operation':o,'expected':e,'actual':t,'status':'fail','classified_as':'adapter','resolved':True,'evidence':evid.split()} for i,a,o,e,t,evid in adapters])
judgment=load('first-judgment.json')
out={'version':judgment['version'],'environment':'Chromium 159.0.8154.6，localhost 獨立來源，手機使用 Chromium touch emulation。','first_judgment':'first-judgment.json','scope_change':'intake.json','adapters':'adapters.json','criteria':criteria,'summary':{},'checks':entries}
for a,name in apps.items():
    subset=[e for e in entries if e['product']==name]
    out['summary'][name]={'counts':dict(collections.Counter(e['status'] for e in subset)),'findings':sorted(set(e['finding'] for e in subset if e.get('finding'))),'criteria':len(set(e['criterion'] for e in subset))}
emit('checks.json',out)
print(out['summary'],len(entries))
