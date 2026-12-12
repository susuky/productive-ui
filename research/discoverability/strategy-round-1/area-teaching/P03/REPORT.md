# Area Studio · 教師如何選課與取用教材

**完成於指定快照。** 從 [首頁](site/productive-ui/apps/area-studio/index.html) 選 **Lessons**，依教學問題開啟圖形或取用學生題目、教師解答。正式路徑為 [Area Studio](https://susuky.github.io/productive-ui/apps/area-studio/)。2026-12-12 UTC，公開入口和 GitHub 教材目錄回應 404，網站現有 sitemap 的 35 個網址中未列此頁。此次未發布。正式網址、來源目錄和網站導覽需在聯合發布後重測。[公開回應](checks/public-status.txt) · [再次檢查](checks/public-recheck.txt)

## 選擇這個改動的理由

老師的問題是「已學過長方形面積，哪個活動能讓學生自行剪拼、解釋公式，再帶走一張無答案的題紙？」原版能算對，也能從 Print 列印每題。預設畫面卻沒有一般可見連結，停用 JavaScript 只有平行四邊形兩份 PDF，Files 選單中的範例也沒說明已先左移一格。

[教育大市集](https://market.cloud.edu.tw/resources/web/1809426)與 [Open Up Resources](https://access.openupresources.org/curricula/our6-8math-v3/en/default/grade-6/unit-1/section-b/lesson-4/student.html) 均從操作與推理引出面積。據此建議五至六年級、會求長方形面積後使用。[Interactive Lessons](https://class.interactivelessons.nl/worksheets/cut-and-move) 把選課條件、七頁合冊和需帳號的操作放在同一入口。[Peabody Teach](https://teach.peabody.kids/area-shapes) 實測底 7、高 5、偏移 3，滑到終點同樣得到 35。Area Studio 最值得突出的差異是學生親手選切線，交出可以重播的過程。把選課和檔案放入原頁，既保留畫布位置，也讓老師直接分享指定圖形。[搜尋原句、作者、原文、操作與來源](checks/research.json) · [競品瀏覽器紀錄](checks/rivals.log)

## 觀察與重播

| 檢查 | 改前 | 改後 |
|---|---|---|
| 教師入口 | 題型選單、Print、Files | Lessons 連到三個教學問題、三個可分享的互動畫布、六份獨立 PDF |
| 停用 JavaScript | 一組 PDF | 三組 PDF 與課堂問題可直接讀取 |
| 同一份範例 JSON | 記錄先左移，未指明起點 | 說明與檔案相符。Undo 一次，再右移七格得到 35 |
| 平行四邊形 | 27.5 + 7.5，輸入 34 提醒偏小，35 正確 | 相同。另由教師入口完成三角形 8 × 3 與梯形 6 × 4，均為 24 |
| HTTP 與瀏覽器 | 初始文字 626 字元，公開 canonical | 2,226 字元，保留正式 canonical，無新增索引限制 |

Chromium 在 1440 × 900、320 × 568、390 × 844 各測一次，手機模擬觸控。18 次下載讀回均為正確圖形的單頁題目或解答。三台的學生版列印含步驟、24 和筆記，另開乾淨瀏覽器情境可重開 JSON。測試中發現帶圖形片段的網址離線重載失敗，已修正快取網址比對，重跑三台皆保留作品且可離線下載梯形解答。

[改前原始操作](checks/before-browser.json) · [改後原始操作](checks/after-browser.json) · [手機入口](checks/after-320-lessons.png) · [桌面入口](checks/after-1440-lessons.png) · [樣本證據](checks/after-link.json) · [紙本內容](checks/pdf-output.log)

在此目錄執行 `bash check.sh after` 可重跑本機檢查。程式將 site 掛在 127.0.0.1，使用原本的 /productive-ui/apps/area-studio/ 路徑。正式站尚無改版後的搜尋排名或引用數據。
