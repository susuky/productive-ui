# 第二輪研究頁與公開入口驗證

本批發布保存第二輪的 36 份首次成品、九組原始匿名判決、獨立拒絕採用決策及 216 張原始畫面的無損預覽。正式 Skill 保持原版。Page Edge 頁邊補齊 canonical、可見內容相符的產品身分及 sitemap，移除其誤留的 noindex。

## 實際檢查

- `python3 scripts/check.py` 的維護中結構與連結通過。377 個歷史凍結成品或截取回答中的斷鏈照原樣保存。
- 四個修改的 JavaScript 檔案語法檢查通過。
- 發布建置先為 993,167,009 bytes；將 Arena 歷史截圖連至 Git 中的原檔後為 **982,053,043 bytes**，32,004 個發布檔案。截圖原檔、成品及測試資料繼續保存在版本庫。
- 既有發布 fixture 的九項檢查通過，涵蓋 HTML/CSS/JavaScript/JSON 的原檔連結、瀏覽器相依內容與容量計算。
- Chromium 實際檢查 **41 項，0 失敗**：研究頁三尺寸、Arena 36 筆新結果入口、36 個成品初始載入，以及 Page Edge 的實際標題、canonical 與索引狀態。三個研究頁畫面已人工檢視。

[完整紀錄](verification.json) · [畫面及瀏覽器結果](browser/) · [首次容量](capacity.json) · [調整後容量](capacity-archived.json)

## 保留的測試修正

第一次 Chrome 擷取畫面失敗。第二次改用已安裝的 Chromium，測試腳本將 Playwright 的 `url` 方法當成字串而失敗；第三次誤以為產品名稱是沒有空格的 PageEdge，實際標題為 Page Edge 頁邊。分別保存三個 `browser-attempt-*.json` 與原始腳本。修正測試介面後重跑得到上述 41 項結果，產品程式未因這三次測試修正而改動。

## 本機重播

從版本庫根目錄執行，目的地需為新目錄：

```bash
python3 scripts/build-pages.py --destination .artifacts/pages-second-study --revision main
node research/publication/joint-release/second-study/smoke-pass.cjs
```

本機檢查以現有原始圖片回應產生的 archive URL，讓尚未推送的圖片也能被實際渲染。公開部署的 HTTP 與版本一致性另存發布回執。完整 Work 的真實公開操作與 783 個歷史展示畫面驗證見 [前一份公開操作紀錄](../public-work/README.md)。

## 正式部署後核對

`543da208c8a86395319c2b352c7017fffb28dd7f` 的 [Pages 部署](https://github.com/susuky/productive-ui/actions/runs/49058901503)成功。03:06–03:07 UTC 的[實際 HTTP 核對](live-public.json)確認 36 個初次交付入口、216 個連到確切 Git 版本的原版截圖，以及研究頁、Page Edge 與 sitemap，全數通過。

03:09 UTC 的[實際瀏覽器驗收](live-browser/result.json)確認研究頁在 1440、390、320 px 無橫向溢出，保留未採用候選版的決定；Arena 成功載入確切版本的原始截圖。Page Edge 的 canonical、名稱及索引設定正確。`verify-live.py` 與 `verify-rendered.cjs` 保留實際核對方法。
