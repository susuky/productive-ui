# Arena 固定候選的獨立操作驗收

從使用者操作自行判斷，先保存 preliminary.json，再讀實作或作者及舊審查。只寫本目錄；不得修改 docs、研究結果或其他專案。使用 WebCodex ll1，task 1214cc40ec59459d9398ea927fad13c1，repository /home/nvidia/ping/productive-ui，docs 為 HTTP root，入口 /arena/index.html。只開自己的臨時服務與瀏覽器，結束即關閉。

桌面 1440×900 用自然鍵盤，390×640 及 320×480 用真實觸控；en-US、scale1、手機 isMobile/hasTouch，記錄實際 CSS viewport。頁面狀態與資料可唯讀核對，操作要由鍵盤或觸控執行。

## 原始需求

訪客能選擇任務與 Skill，開啟相符的歷史結果，讀到任務與版本，開啟成品、畫面、報告，返回 Run 準備相同比較。未發表條件清楚顯示，按 Prepare 保留選項。複製命令可用。網址與重新整理維持選擇；純 Results 入口仍可瀏覽完整歷史。

## 具體路徑

- 從全新首頁進 Run，沿用預設 Queue repair / No skill，直接進 Results；相同結果在重新整理、另一個全新瀏覽器由同網址重現。
- 以 seventh-h32、seventh-h03、fifth-f03 深連結開始，開啟可見的成品、報告與畫面，再返回 Run；Task 與 Skill 符合原結果。
- 未發表 seventh-image-compare / interface-design，Prepare 保留條件；另換任務及 Skill，再檢查空結果、歷史 Productive UI 版本、no-skill 和原始 fixture。
- Run 初次及從結果返回後，標題、Task brief、Full protocol、Task 與 Skill 必須可讀可操作。桌面從 Task 正反向 Tab、Enter 開啟兩個說明連結，焦點不被頂部導覽遮住。手機直接用可見控制點按。先記錄首屏和自然操作，再按需捲動；不可先用 scrollIntoView 隱藏問題。
- Copy 實際使用剪貼簿讀回；任務名稱、版本、原始評測與下載目的地一致。檢查三尺寸無溢出或主控制遮擋。

以原始需求為準，保存真實未完成、失敗、首次測具錯誤及恢復。不要重新執行各研究產品的全部內部測試。完成繁中 review.md、results.json、FINAL（首行 PASS 或 NEEDS_REVISION，後接實際結論），記錄流程、真實檔案與資源、尺寸及限制。結果涵蓋用途、資料保存、視覺互動、首次使用、尺寸、鍵盤觸控、修改復原、公開入口、證據及文件品質。
