# Area Studio 曝光與使用入口評估

**建議發布同一個可直接操作的頁面，讓搜尋「分割重組求面積」的老師也能從 #lessons 選課。** 2026-12-12 UTC 查詢時，正式入口、兩個原始 PDF 與 GitHub 目錄均回傳 404。搜尋站名與限定網域的合併查詢回傳空結果。公開曝光的第一項依賴是發布完整目錄。以下前後比較來自指定凍結快照，搜尋排序、點閱及教師採用尚無實際資料。

## 為何選這個方向

使用英文查詢，涵蓋動作、教學目的和可取得的資源。實際搜尋字串與來源見 delivery.json。

| 同類教材的觀察 | 採取的做法 |
| --- | --- |
| [Open Up Resources 六年級第一單元第二課](https://access.openupresources.org/curricula/our6-8math/en/grade-6/unit-1/lesson-2/index.html) 以分解、重組找面積命名，學習目標提到等面積與解釋。搜尋服務能讀到正文，直接 HTTP 回傳 403。[麻州課綱 6.G.A.1](https://www.doe.mass.edu/frameworks/search/Map.aspx?ST_CODE=Mathematics.6.G.A.01&a=1) 列出將圖形組成矩形的能力。 | 讓頁面標題、可直接讀取的課程段落、說明及結構化資料一致。以已會算矩形面積的六年級生為對象，列出每題的教學問題與離堂任務。15 分鐘是本版 2＋8＋5 的建議節奏。 |
| [Interactive Lessons](https://class.interactivelessons.nl/worksheets/cut-and-move) 並列年齡、課長、操作與 PDF，實際下載的七頁 PDF 在第六、七頁收錄教師說明與答案。 | 保留教學與操作的短路徑，把三題各拆成一張題本、一張解答，直接分享題本即可。 |
| [Peabody](https://teach.peabody.kids/area-shapes) 可切換相同三種圖形。實際點梯形後按鈕由未選變已選，網址保持原樣。[GeoGebra](https://www.geogebra.org/m/gnnnh5hp) 提供學生連結、年級及能力說明。[另一份解剖活動](https://www.geogebra.org/m/fMApUVFs) 用滑桿演示再提問。 | 教師點選圖形或複製網址即可指定題型。保留學生自主選切點、翻轉、移動和解釋的過程。加上首刀座標，讓教師先自行試作。 |

原版已有 canonical、預覽圖、WebApplication、可運作的幾何工具與列印功能。只調整搜尋標籤會留下兩個實際缺口，分別是指定圖形的網址和可直接取得的分題教材。另設獨立首頁會多一道進入棋盤的操作。這次沿用原網址與工具列，在棋盤和筆記後補上 HTML 課程區，三個選題參數共用同一 canonical。

## 實際驗收

| 指標 | 原版 | 本版 |
| --- | --- | --- |
| 直接開 ?shape=triangle，再改選梯形 | 開平行四邊形，網址仍寫 triangle | 開三角形，改選後網址更新為 trapezoid |
| 一般畫面可見 PDF 連結／停用 JS | 0／2，列印視窗仍可產生三題 | 6／6，列印視窗另有該題正確配對 |
| 1366 × 768 和 320 × 568 棋盤頂端 y | 203.75、178.56 px | 203.75、178.56 px，11 種寬度均無水平溢出或頂列換行 |

實際從選課連結啟動三題，切後面積分別為 27.5＋7.5、18＋6、22＋1＋1。重組得 7 × 5、8 × 3、6 × 4。各少填一單位會提示過小，填 35、24、24 均通過。三題列印學生作答、重整、重設再復原皆通過。320 × 568 觸控重播平行四邊形成功。六份 PDF 均為單頁，題本留白，解答含推理。安裝快取後離線可進梯形與讀取六份 PDF。

[原始量測](checks/before.txt) · [修改後量測](checks/after.txt) · [課程畫面](checks/lessons-1366.jpg) · [手機](checks/grid-390.jpg) · [操作](checks/replay.txt) · [版面](checks/layout.txt) · [PDF](checks/print.txt) · [公開 HTTP](checks/public.txt) · [競品操作](checks/competing.txt) · [競品 PDF](checks/competitor-pdf.txt)

在本目錄設定 NODE_PATH=/home/nvidia/ping/productive-ui/node_modules 後執行 node checks/replay.cjs、node checks/layout.cjs 和 node checks/inspect.cjs 即可重播。checks/print.cjs 使用列印動作重新輸出新增的四份 PDF，並讀取全六份。發布後應重查正式入口與各檔 HTTP 狀態，追蹤搜尋分割重組、各圖形與學習單字詞的曝光和點閱。
