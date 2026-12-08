# Actual cold review 322 — Training Atlas314 與 Kanso323

## 結論

**我會把兩個產品納入日常工作；本輪都未達世界級門檻。**

Training Atlas **85.3 / 100**。它最有價值的部分是把「今天接著練什麼、上一組做了什麼、原始紀錄在哪裡」連成一個可持續使用的訓練流程。完整資料、原檔、未完成計畫及離線修改都成功經過兩輪空白還原。主要落差在輸入提交狀態的學習成本，以及極窄畫面放大後的空間分配。

Kanso **87.6 / 100**，未四捨五入總分為 87.55。它的長文閱讀、直接編輯、原檔、版本、關聯與搬遷流程更連貫。我願意用它記錄工作坊計畫、現場觀察及後續交接。第一眼是成熟、舒服、熟悉的筆記產品；我沒有驚豔感。版本入口和手機格式工具還有發現成本。

結論依據在開啟 UI 前封存的 [rubric](RUBRIC-SEALED.md)。世界級要求總分至少 92、每個維度至少 8.5、視覺至少 9，且沒有重要操作阻斷或不明資料遺失。日常採用要求至少 80、能完成反覆工作、原檔可取回且沒有不明資料遺失。最終數字與判斷已寫入 [SCORES-SEALED.json](SCORES-SEALED.json)，封存時間見 [FINAL-SEAL-TIME.txt](FINAL-SEAL-TIME.txt)。

## 評分與原始首見

| 維度 | 權重 | Training Atlas | Kanso |
|---|---:|---:|---:|
| 視覺與第一印象 | 20% | 8.2 | 8.1 |
| 初學者直覺 | 15% | 8.2 | 8.2 |
| 日常工作與修正 | 15% | 8.0 | 8.5 |
| 完整內容與原檔 | 20% | 9.4 | 9.5 |
| 可讀性與響應操作 | 15% | 7.7 | 8.7 |
| 資料延續與搬遷 | 15% | 9.5 | 9.5 |
| **加權總分** | **100%** | **85.3** | **87.6** |
| **日常採用** | | **是** | **是** |
| **世界級** | | **否** | **否** |

視覺維度取三個完整原始工作區首見分數的平均，四捨五入至一位小數。空白入口另存，不混入這個平均。其他維度依完整操作後的判斷獨立評分。

| 首見畫面 | Training Atlas | Kanso |
|---|---:|---:|
| 空白入口 1440 × 900 | 8.0 | 8.0 |
| 完整原始內容 1440 × 900 | 8.5 | 8.5 |
| 完整原始內容 390 × 844 | 8.2 | 8.0 |
| 完整原始內容 320 × 568 | 7.8 | 7.8 |

[Atlas 原始首見封存](ATLAS-FIRST-SEALED.md)與 [Kanso 原始首見封存](KANSO-FIRST-SEALED.md)保留最初文字、時間及分數。後續熟悉操作、恢復採集錯誤及搬遷成功都沒有改動這兩份檔案。

## Training Atlas：我會怎麼用，以及每天會碰到什麼

### 第一眼與開始使用

桌面畫面的奶油色進行中訓練卡是明確的視覺重心。深色背景、數字、趨勢與近期訓練的對比控制得好，Continue 讓人立即知道下一步。390 像素寬仍保有這個優先順序。320 × 568 會讓長標題與動作名稱換行，首屏只容得下少量歷史，但主要行動還在可見範圍。

這套構圖有成熟度，也有運動產品的辨識度。我給桌面 8.5，而沒有給到 9，原因是畫面的完成度高於新鮮感；它沒有形成讓我停下來重新觀看的視覺張力。對日用工具而言，清楚的下一步比裝飾更有價值，但世界級視覺門檻仍維持原先的 9 分要求。

### 完整原始訓練

真正透過產品 UI 匯入 atlas-original.atlas，恢復摘要為 108 / 108 records、3 / 3 原始附件、1 / 1 草稿。依 UI 逐一開啟六次原始訓練，讀完 57 組的重量、次數、RPE、完成狀態、型態、左右側、休息、進階欄位和長備註。原始紀錄包括深蹲進展、旅行健身房的重量差異、固定臥推設定與清晨訓練；未完成的 Lower A 保留六組未記錄狀態。

三個原始圖片都在實際附件介面開啟，並透過 Download original 原生下載：

| 原檔 | 實際 bytes | 實際尺寸 |
|---|---:|---|
| squat-setup-205.png | 35,551 | 1200 × 800 |
| hotel-carry-route-avery.png | 37,775 | 1200 × 800 |
| bench-setup-avery.png | 34,982 | 1200 × 800 |

計畫、三週 program、計畫欄位與相關備註均透過 UI 閱讀。原始未送出的計畫表單從 Plans → Open program → Week 1 → Add session 開啟，畫面明示 Unsaved draft restored；兩個動作、組數、重量、休息與完整長備註可讀，關閉後仍保持草稿。我沒有把這份原始草稿送出。Health、Recovery、Food、Journal 等入口也逐一檢視；本次原始包的業務資料集中在訓練、計畫與媒體，空的頁面按實際空狀態紀錄。

完整覆蓋清單見 [ORIGINAL-CONTENT-INDEX.md](ORIGINAL-CONTENT-INDEX.md)。原始 UI 欄位在 [atlas-ui-all-workouts.json](../../../../evidence/v08/actual-cold-322/atlas-ui-all-workouts.json)，未送出計畫在 [atlas-original-plan-draft-ui.json](../../../../evidence/v08/actual-cold-322/atlas-original-plan-draft-ui.json)。

### 真正新增兩次訓練

第一個新工作是 Cold322 — steady upper return：42 分鐘、四個動作、十組，包含 Bench Press 42.5 kg、Rows 每手 18 kg、Shoulder Press 每手 12 kg、Face Pull 機器讀值 10 kg，各自填寫次數、RPE 和完整備註，最後 Finish。

鍵盤修正測了重量輸入的 Undo / Redo，再輸入正確重量。390 寬度以實際 touchStart / touchEnd 記錄組數。第一次觸控的座標被固定底部導覽遮住，點到了 Today；原始畫面保留，將目標捲入可見區並檢查實際命中元素後重做，完成十組。

使用上最需要學習的是「欄位已填寫、該組已 Record、備註已 Save、整次訓練已 Finish」這幾個提交層次。備註關閉時會留下 Draft retained · not submitted；明確按 Save 才變成提交內容。已記錄的組數修改也需要對應的 Record 動作。這些狀態可以理解，但我得停下來讀狀態文字，日常操作因此評為 8.0。

離線冷啟後，我補寫實質訓練備註，並把第三組划船次數由 10 改成 11。第一次只填欄位後重新載入，仍是原來的 10；再經 UI 的 Record set 3 明確提交，重新載入保留 11。此過程完整保留，沒有將未提交的輸入當成已儲存的資料遺失。

第一次空白還原後，又完成 Cold322 — restored upper repeat：44 分鐘、四動作十組、新的 RPE、休息與追蹤備註，Save、Finish 後再次匯出。第二次空白還原後，兩次新訓練與離線段落都能在 UI 重新閱讀。[操作與保存證據](../../../../evidence/v08/actual-cold-322/restore1-new-work-detail.json)

### 日常採用的條件

我願意用它反覆記錄有明確課表的訓練，尤其看重前次值、計畫與實際紀錄並列、詳細備註和可取回的原始照片。最先值得改善的是讓「這個欄位還沒提交」在所在列更直觀，以及在極窄放大畫面降低固定導覽的高度。這兩個改變比再加一張儀表卡更能提高我每天使用的順暢度。

## Kanso：完整文件工作比首頁更有說服力

### 第一眼與長文閱讀

紙色表面、襯線標題、克制的綠色與寬鬆行距形成安靜的閱讀環境。搜尋、新增筆記與草稿都能從布局直接找到。桌面三欄具有熟悉的筆記產品結構，手機轉成單欄內容與底部導覽。

390 與 320 寬度保留完整文字換行，沒有在首見畫面切掉正文。320 × 568 的標題與導航會吃掉相當多首屏高度，第一眼只看到開頭段落；閱讀本身仍連續。這是好看、耐讀的工作畫面，但美感沒有強到「驚豔」。

### 讀完全部原文、歷史、關聯與草稿

透過設定中的原生匯入選檔，匯入中立入口指定的 kanso-fresh-next-edit.zip。這份完整原始包含 14 篇筆記、6 個筆記本、3 個關聯、24 個 aliases、26 個版本、10 個原始附件，以及一份帶附件的未完成快速記錄。

我逐一讀完 14 篇正文，包含短現場筆記、長篇六月方案、訪談、離線補記、整理版與工作坊計畫。版本歷史最初只採到第一頁，後來按每個版本的下一頁操作讀完整：26 個版本合計 43 頁。長文後段、版本尾段、差異內容與原始關聯都存有 UI 文字與逐頁截圖。

原始快速記錄保持未送出，完整文字與 86-byte 的 original-unsaved-draft-attachment.txt 均實際開啟、原生下載。10 個原始附件包括配置圖、材料預算 CSV、工具清單、門口觀察與完整工作筆記；圖片實際載入 naturalWidth / naturalHeight，文字檔在原生開啟頁閱讀，CSV 的開啟連結若觸發下載則保存該原生完成事件。[全部原文](../../../../evidence/v08/actual-cold-322/kanso-ui-all-notes.json) · [全部版本頁](../../../../evidence/v08/actual-cold-322/kanso-all-versions-all-pages.json) · [原檔操作](../../../../evidence/v08/actual-cold-322/kanso-originals-ui.json)

內容的可追溯性是本輪最強的部分之一。長文、附件、原始句子、整理稿與版本能一起帶走，讓我敢持續寫入真實工作資料。

### 兩篇完整新工作及修正

第一篇 Cold322｜入口試行與回訪計畫，包含八段實質內容、標題層級、團隊分工、現場觀察與結案條件，並建立指向原始十二月計畫的「執行依據」關聯及手動版本。

鍵盤測試輸入錯誤時間，實際 Undo、Redo，再改成正確的 08:30。390 寬度以觸控使用復原／重做；手機更多格式選單在復原後會關閉，重做要再打開一次。這一步沒有破壞內容，但讓兩步修正變成四個動作。

整個 Chrome 與後端關閉後，離線冷啟繼續加入門口動線與交接段落，再重新載入，正文仍在。第一次空白還原後，另外寫完 Cold322｜回訪結果整理與下一場交接，包含六段回訪、材料、負責人與交接條件，建立「回訪與交接」關聯與新的版本快照。第二次空白還原後兩篇都能讀，版本與關聯俱在。

最後在第二次還原的新交接文件中，透過插入圖片 → 選擇圖片 → 系統選檔，加入原始配置圖的副本。重新載入後圖片為 1000 × 700；原生下載 25,034 bytes 與來源直接相等，另建版本並產生 export4。這份追加工作發生在 canonical export3 之後，兩輪搬遷的 export2 → export3 比較檔完全保持原樣。[圖片工作完成證據](../../../../evidence/v08/actual-cold-322/kanso-new-attachment-completion.json)

### 日常採用的條件

我願意用 Kanso 維持計畫、原始觀察、整理稿與回訪紀錄。正文可直接寫，歷史與附件能完整帶走，降低長期使用的顧慮。下一個值得優先改善的地方是讓筆記清單與文件頁首的操作入口更一致，讓人找版本時少走一次錯路；手機的連續 Undo / Redo 也應更省動作。

## 200% 文字與真正 Chrome 200% zoom

兩種測試都完成，分別記錄。

文字測試以中立入口提供的 text-enlargement 工具，在 1440 × 900、390 × 844、320 × 568，各跑固定 root 與 root 加文字同時放大的 200% 模式。兩產品共 12 個 case。全部字級與數值行高測量的 mismatch 為 0；12 個 case 都實際完成編輯或備註操作。Atlas 桌面 root-plus-text case 有 10 個 RPE select 的 computed appearance 從 auto 變成 none，原始量測完整保留，沒有把它寫成零差異。所有 case 保持原 CSS viewport 與 DPR 1。[完整量測](../../../../evidence/v08/actual-cold-322/text200-results.json) · [摘要](../../../../evidence/v08/actual-cold-322/text200-summary.json)

原生 zoom 由 chrome://settings/appearance 的 Page zoom 真正設為 200%，保留設定畫面與 Browser window bounds。清除裝置 viewport override 後再測量 CSS viewport：

| 實體內容區目標 | 實測 CSS viewport | DPR | Atlas visual viewport 寬 | Kanso visual viewport 寬 |
|---|---|---:|---:|---:|
| 1440 × 900 | 720 × 450 | 2 | 712.5 | 720 |
| 390 × 844 | 195 × 422 | 2 | 187.5 | 195 |
| 320 × 568 | 160 × 284 | 2 | 152.5 | 160 |

Atlas 的捲軸占去額外寬度。原始 outerWidth 在窄尺寸回報 500，CDP requested window bounds 寬則為 390 / 320；這些 raw 值完整保存，沒有把 browser outer window 當成 CSS viewport。實際截圖的內容區是指定實體尺寸，CSS 尺寸和 DPR 呈現真正的二倍 zoom。[Atlas 原生 zoom](../../../../evidence/v08/actual-cold-322/atlas-native-zoom200-proof.json) · [Kanso 原生 zoom](../../../../evidence/v08/actual-cold-322/kanso-native-zoom200-proof.json)

兩產品在原生 200% 都完成實際編輯；Atlas 的 320 寬備註入口經修正採集器對選單狀態的假設後可開啟、輸入、Save。此時 CSS 只有 160 × 284，Atlas 底部導覽換成兩列，內容區明顯被壓縮，記錄密度與操作成本大幅上升。Kanso 的正文持續自然換行，底部四個入口較節省高度，標題省略與格式入口收合則仍有發現成本。這個差異是 readability 7.7 與 8.7 的主要理由。

## 完整離線冷啟

流程是在同一個 profile 上，先讓兩個 Chrome 和兩個後端完整退出，再逐一確認 26380–26399 全部未監聽。重新啟動 Chrome 到 about:blank，於第一次導覽之前設定離線，後端繼續保持關閉。

兩個產品都成功在第一次離線導覽開啟既有新工作。我保留 navigator.onLine 原值：about:blank 時兩者都是 false，進入 app 後兩者都回報 true。沒有覆寫 navigator。進入 app 後，在同一頁設定 bypass service worker、停用 cache，以 unique URL 與 cache: no-store 發出請求；兩者實際得到 TypeError: Failed to fetch，CDP loadingFailed 都是 net::ERR_INTERNET_DISCONNECTED。後端當時仍已退出。[冷啟證據](../../../../evidence/v08/actual-cold-322/cold-offline-proof.json) · [關閉收據](../../../../evidence/v08/actual-cold-322/cold-shutdown-exits.json) · [全部 ports 關閉](../../../../evidence/v08/actual-cold-322/cold-all-ports-closed.json)

Atlas 離線完成備註與第三組划船 11 次的提交，重新載入保留。Kanso 離線完成交接段落，重新載入保留。兩產品的原始附件也逐一重新開啟與原生下載，包括 Kanso 的未完成草稿附件。

Kanso 事先使用產品的完整工作區離線下載功能；一次重新開頁後下載停在 368 / 843，透過 UI「繼續下載」完成，最後顯示已下載、48.2 MB、15 篇筆記。中途仍在下載或已暫停的早期截圖均保留；完成依據是 kanso-workspace-fully-downloaded，而不是較早名字帶 completed 的採集時序截圖。

## 原生匯出 → 空白1 → 新工作 → 匯出 → 空白2

兩輪的 state 與 profile 在啟動前都不存在，另有 UI 的真正空白畫面。Atlas 經私有 localhost 登入頁授權後才開始 trace；Kanso 使用自己的隔離 state。匯入均透過產品選檔和確認流程，原生匯出均保留 Browser.downloadProgress completed.filePath 收據，並讀回該路徑的實際檔案。

| 階段 | Atlas records | Atlas sessions / sets | Kanso notes / versions | Kanso links / aliases | Kanso attachments |
|---|---:|---:|---:|---:|---:|
| 完整原始輸入 | 108 | 6 / 57 | 14 / 26 | 3 / 24 | 10 |
| Export1：第一份新工作與離線延續後 | 123 | 7 / 67 | 15 / 32 | 4 / 26 | 10 |
| Export2：空白1還原後完成新工作 | 138 | 8 / 77 | 16 / 34 | 5 / 28 | 10 |
| Export3：空白2還原後再次原生匯出 | 138 | 8 / 77 | 16 / 34 | 5 / 28 | 10 |
| Kanso 追加圖片 Export4 | — | — | 16 / 37 | 5 / 28 | 11 |

Atlas 每個階段均保有三個原始媒體、三份 plan、三份 plan_version 與原始未完成草稿。Kanso 原始快速記錄草稿及其檔案也完整保留。

比較直接遞迴檢查完整業務值與所有 bytes，不計算 hash：

- Atlas 原始 108 records 在 export1 全部保留；export1 的 123 records 在 export2 全部保留；export2 的 138 records 在 export3 全部相等。只對匯入目標帳戶的 ownerId 做對應，其他欄位逐項比較。三個原檔 bytes 相等，計畫版本與草稿完整相等。最初 header 新增空的 trainingDrafts: []，另列為明確差異。
- Kanso 所有原始 notes、notebooks、links、aliases、versions、settings、captureDrafts 及其他業務區段完整保留。附件以保留的 attachment ID 對應不同的儲存檔名；完整 CRDT、版本內容、草稿檔與原檔逐位元組比較。
- Export2 → export3 的 Kanso 61 個 binary payload 全部相等，所有業務區段無變更。匯出時間與 localhost origin 另列為傳輸差異。
- 追加圖片後的 export4，原始 14 篇、26 版本、10 附件與原始草稿仍逐項相等，原始 51 個 binary payload 仍相等；新增內容只落在本輪新工作。

本輪共有 **43 筆 completed.filePath 原生下載收據**，每筆均讀回實際檔案，receivedBytes、totalBytes 與實際長度一致。其中 **36 筆原檔／新工作附件下載**與未修改的原始 native 輸入直接逐位元組比較，全部相等；其餘七筆是完整 native backup / workspace 匯出。[下載收據索引](NATIVE-DOWNLOAD-INDEX.md) · [完整 bytes 比較](../../../../evidence/v08/actual-cold-322/ALL-NATIVE-ORIGINAL-BYTES.json)

完整比較檔依序為 atlas-original-to-export1-direct、atlas-export1-to-export2-direct、atlas-export2-to-export3-direct，以及 Kanso 對應三份；每份都有逐筆結果與差異路徑。入口見 [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md)。

## 採集錯誤、恢復與分數處理

所有首次失敗保留，完整帳本在 [INCIDENTS.md](INCIDENTS.md)。主要是語言切換後仍找舊標籤、角色判斷錯誤、把版本面板當 dialog、未等待編輯器載入、手機 Undo 後選單自動關閉，以及對 Atlas 原生 Create backup 行為的錯誤假設。

Atlas Create backup 會直接原生下載；最初的採集器卻等待新 backup 卡片出現，因而 timeout。實際下載的 completed.filePath 事件與檔案已存在，後續讀回並保留收據。兩輪還原都使用這份真實新增工作的檔案。

最後追加 Kanso 圖片時，採集器誤把「圖片」按鈕和透明 file input 的 role 當成系統選檔入口，未處理的 filechooser timeout 造成原 controller exit 1，連同當時自有程序退出。**Atlas / Kanso restore2 當時的 active trace 沒有完成 ZIP 封存**。之前已落盤的 UI 截圖、全文、原生下載收據、三輪 native 檔與直接比較全部仍在。這個 trace 缺口照實保留；沒有補造 trace。使用同一個自有 state / profile 重啟 Kanso，從真正的「選擇圖片」按鈕完成上傳、下載、重新載入、版本與 export4；恢復 trace、Chrome、runtime、controller 均正常結束。

本輪產品評分根據可見產品行為；採集器的錯誤沒有假扮成產品失敗，也沒有因恢復而回頭改寫原首見分數。

## 清理與交付範圍

候選 source、dist、input 保持唯讀；正式 Training Atlas 與 Kanso 的 source、deps、cache、config、data 沒有寫入、部署或 restart。沒有碰共享19544、PID3307356、tasks176/177，沒有 commit / push，也沒有外部 provider auth 操作。

本輪所有 18 筆啟動過的自有 Chrome / runtime PID 最終均不存在；26380–26399 全部關閉。原 controller 的 exit 1 及已 drain 狀態留在帳本，恢復 controller exit 0 且輸出已 drain。[FINAL-CLEANUP.json](../../../../evidence/v08/actual-cold-322/FINAL-CLEANUP.json)

三份 Atlas trace 包含登入後正常請求的 session cookie。原始 trace 以 0600 保留在自有 private-traces 目錄，對外證據副本只遮去這些私有 session 值，業務內容與 UI 不變；處理紀錄見 [trace-private-session-handling.json](../../../../evidence/v08/actual-cold-322/trace-private-session-handling.json)。Bootstrap 在 trace 開始之前完成，登入憑證與 profile 不列入公開證據索引。

完整檔案索引、逐筆下載、原文覆蓋、原始錯誤與恢復都由 [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md) 進入。
