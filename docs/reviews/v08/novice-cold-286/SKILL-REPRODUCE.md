# Cue Desk：中立重跑方式

## 固定材料

專案：/home/nvidia/ping/productive-ui

- 中立入口：docs/reviews/v08/novice-cold-286/skill-case/REVIEWER-START.md
- A：docs/reviews/v08/novice-cold-286/skill-case/review-source/a/
- B：docs/reviews/v08/novice-cold-286/skill-case/review-source/b/
- 完整普通輸入：evidence/v08/novice-cold-286/skill-case/original-input.json
- 額外完整工作：evidence/v08/novice-cold-286/skill-case/final-native-export.json

先保存自己的觀察規則，再打開 UI。A/B 保持只讀。各自用新的 Chrome profile，避免同源的儲存互相沿用。以完整原始檔匯入，不注入 application state。

## 啟動

此 task 的原本配置是 HTTP 25742、CDP 25743。獨立 reviewer 使用自己指定的空閒 ports 與 profile。

```sh
python3 -m http.server 25742 --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-cold-286/skill-case/review-source
```

自行 spawn /usr/bin/google-chrome，再由既有 Playwright connectOverCDP 連入。來源 app 無 build 或 install 步驟。打開 http://127.0.0.1:25742/a/ 或 /b/。

保存原始 screenshots、完整可見文字與 downloaded native 文件。每個版本先從真正空白 workspace 開始，再由「資料 → 匯入場務資料 → 匯入這份資料」載入完整既有工作。

## 普通操作

1. 新增一場演出、時間、負責人與完整長交代；新增工作，再修改一個相鄰欄位。
2. 打開既有工作，處理未完成與上台前事項；完整讀完原始筆記及原檔名。
3. 原樣 Save；改值後還原再 Save；完成工作、修正負責人或交代、Undo 該完成狀態。
4. 留下未完成修改、工作 elsewhere、關閉編輯器或整個 Chrome、返回接續。
5. 下載完整 native，匯入新的空白 profile，立即下載一次以對照完整值，再真正新增一場或新工作。
6. 在 desktop 1440、390、320 與 390×480 short viewport 看完整畫面、編輯和操作後的位置。

完整下載使用 Browser.setDownloadBehavior 的 allowAndName、eventsEnabled=true；等 Browser.downloadProgress state=completed，以 returned filePath 取得實際 bytes。不要以 Download.saveAs 搬移大型下載。保留 filename/guid/completed metadata，保留完整 native export。

## 文字與可及性

候選提供的 scripts/text-enlargement.mjs 可以直接傳給 page.evaluate：

- enlargeText({factor:2,includeRoot:false})：root 字級保持，所有 Element 的原始字級各自放大。
- restoreText()。
- enlargeText({factor:2,includeRoot:true})：包含 root。
- observeEnlargedText() 記錄 rerender 後新增/移除的元素；需要時在新實際畫面重建放大量測。

保存完整 helper 輸出、raw 圖和實際鍵盤操作。不要 CSS zoom、只縮 viewport，或在 rerender 後假設舊量測仍完整。

使用原有 audit-interface.mjs 及安裝中的 axe-core，分別測 default 和 active。原始結果在 final-audits.json。原生 touch 對當下可見控制的 bounds 操作；每次 viewport/scroll 改變後重新讀位置。

## 真正關閉與離線

使用 Chrome CDP Browser.close，觀察自己 spawn 的 Chrome process exit。原初 helper 的 CDP disconnect + SIGTERM 曾讓最近草稿在一次重開中不同；這份首次結果保留。現行 worker.mjs 保存 native Browser.close 方法，worker-initial.mjs 保存原初方法。

結束瀏覽器後，停止自己的 HTTP server，對該 port 的 uncached probe 應返回 ECONNREFUSED。使用相同 profile 重新 spawn Chrome，在第一次產品 navigation 前 context.setOffline(true)。先從正常導航讀取既有 app。

同一頁開啟 Network.setBypassServiceWorker({bypass:true})，對唯一 no-store URL 做 fetch，保存 Network.loadingFailed 的 ERR_INTERNET_DISCONNECTED。讀取真正 navigator.onLine，禁止覆寫。恢復 bypass=false 再接續正常離線工作。

既有安裝收到新版時，等待新 controller 及 activated 狀態，確認更新後內容進入正常離線返回；保留第一次未成功更新的結果。B 的 SW release 使用 r3，來源與實際判讀記錄皆已保存。

## 比對與完整輸出

完整 native 值直接逐欄比較；本案以完整 JSON 值相等記錄 transfer 與正常整個 Chrome 關閉的結果，沒有建立 hash/checksum 機制。

關鍵檔案：

- first-work-native.json：第一可用版本完整工作。
- first-matched-native.json、final-matched-native.json：相同普通資料的操作紀錄。
- handoff-source-native.json、handoff-roundtrip-native.json：交班前與空白目的地的真正輸出。
- after-transfer-new-work-native.json、final-native-export.json：交班後新增工作與再次關閉返回。
- complete-handoff.md、final-handoff.md：真正下載的完整可讀交班單。
- failed-write-full-input.json、before-failed-write-native.json、after-failed-write-native.json：實際容量失敗及前後完整內容。
- events.jsonl：完整命令、原始輸出事件、失敗、download completed.filePath、離線 network failure。
- observations.json：關鍵原始事件的直接整理。
- 01–59 PNG/TXT：原始圖與完整可見文字。

第一次失敗不得被成功重跑取代。完成後關閉自己的 Chrome/server，向 worker stdin 送 EOF 使 readline 結束，drain 同一 process 到 completed、exit 0、has_more=false。以自己 task 的 list_processes 與 resource-observation.json 核對自有資源。
