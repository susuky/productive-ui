# Skill 命令演練第一輪：原始觀察

2026-12-08；來源為公開凍結 package，產品分數已先封存。執行腳本為 .artifacts/ordinary-cold-242/10-skill-command-exercise.mjs，由 root 原樣執行。

## 實際命令與結果

| 操作 | 觀察 |
|---|---|
| design-catalog.py search bookshop reading editorial --kind style | exit 0；回傳 field-notes，一筆結果；bookshop、reading、editorial 全部匹配，unmatched_terms 為空 |
| design-catalog.py search print production workbench --kind style | exit 0；results 為空，三個原始詞都列在 unmatched_terms |
| audit-page.mjs --help | exit 0；給出 viewport、text-scale、root、ready、after-click、axe、format、out 的用法 |
| audit-page.mjs 書店URL --viewport1440x960 --ready main --after-click 書籍詳情按鈕 --axe --out... | exit 2；executionSuccessful true；只有一項 axe:label-content-name-mismatch |
| auditInterface，root為已打開的 #modal | findings=[]、manual=[] |
| measureWorkspace，workspace為 #modal | 720×562.5；全部在clipping範圍內，25/25取樣點可達，visualCoverage明示not-measured，pageOverflowPx=0 |
| 同一實際頁面的 AxeBuilder | 一項 serious：.secondary 按鈕，visible text「清單」與 aria-label「查看待預留」不相容 |
| 讀取實際截圖 | 書店詳情封面仍只呈現細直線，其餘大區域空白 |

環境直接提供 Playwright、Chromium 與 @axe-core/playwright；CLI、套件函式與既有browser路徑都實際跑完，沒有安裝依賴或修改 package。

## 對 Skill 判斷有用的資訊

1. 搜尋命令能回傳適合書店的完整方向，包含字體、色彩、構圖、使用情境與取書資訊；它也明白列出印刷工作台 query 的未匹配詞。下一步選 field-notes，使用我自己的取書工作意圖產出兩種結構。
2. axe整合產生了套件內建audit未列出的具體標籤問題；退出2對應實際finding，CLI有正確保存完整結果。
3. 幾何結果精確說明它量的是可達範圍；同一張圖仍有我先前封存的封面顯示問題。接下來的設計決策必須把此原圖納入，這正是Skill文件要求的實際看圖步驟。
4. 本輪做到搜尋、量測與檢查，沒有對五個產品實施修復，也沒有改動其封存分數。

原始資料：evidence/v08/ordinary-cold-242/10-skill-command-exercise.log，evidence/v08/ordinary-cold-242/skill/ 下各stdout、stderr與JSON，及 skill-bookshop-01-active-audit.jpg。
