# Subtitle Studio 發布前評估

**先讓使用者拿到可核對的字幕檔。** 作者 susuky 的 MIT 編輯器現在能直接讀寫 UTF-8 SRT 與 WebVTT。入口的 **Open early cue → +100 ms → SRT ↓** 會修正範例第二句，其餘三句不動。原有 Try Sundown、雙語 WebVTT、影片、截圖及授權完整保留。

## 2026-12-12 公開觀察與選擇

| 問題 | 一手來源與觀察 | 決策 |
| --- | --- | --- |
| 同名產品 | 品牌第 2 筆 [Msoneofficial](https://studio.malayalamsubtitles.org/) 主打跨平台下載，第 3 筆 [nowynreal](https://github.com/nowynreal/subtitle-studio) 為 VTT / ASS 產生器。 | 保留品牌，在標題、原始 HTML、README、結構化資料標明作者、瀏覽器用途、授權與原始碼。 |
| 本機對片後能帶走什麼 | [CorgiKit](https://corgikit.com/subtitle-editor) 同時在類別第 3、任務第 2，明示本機預覽、波形及 SRT / VTT 匯出。[OpenSubs](https://opensubs.app/subtitle-editor) 把載檔、播放頭、匯出串起，[原始碼](https://github.com/open-subs/opensubs) 列 AGPL-3.0。 | 補足原版缺少的 SRT 進出和純文字轉檔，保留 WebVTT 原始定位與標記。入口直接給影片、故意提早的檔案、正確檔與可讀的解析器。 |
| 固定偏移或漸進失同步 | 類別第 1 筆 [Rescroll](https://www.rescroll.ai/tools/subtitle-editor) 解釋兩點同步，任務第 1 筆 [Meetrix](https://meetrix.io/features/subtitle-editor/) 區分整軌偏移與影格率漂移。 | README 給單句、全軌、邊界及漸進漂移的判斷方式。集中驗證可重現的單句校時，留給兩點同步工具處理漸進漂移。 |

競品依官方頁面及原始碼說明判讀。CorgiKit 和 Msoneofficial 以網頁搜尋服務讀取成功，另一次直接 HTTP 讀取回傳 403。[直接觀察](review/public-sources.json)及[事前選擇](review/decision.md)供對照。

## 結果

| 指標 | 修改前 | 修改後 |
| --- | --- | --- |
| 預覽入口與停用 JS 的可見連結 | 200，影片和 VTT 共 2 個 | 200，10 個可見連結，8 個本機資源都回 200。可直接下載修正 SRT |
| 320 × 568 首屏示範按鈕底緣 | 581 px | 547 px。校時按鈕仍在 497 px |
| 桌機與兩種觸控尺寸 | 四句 VTT，雙語第 2 句 3.200–5.700 s | 同樣結果，水平溢位均 0。另通過 SRT 離線編輯與格式轉換 |
| 公開 [產品](https://susuky.github.io/productive-ui/apps/subtitle-studio/) 和 [源碼](https://github.com/susuky/productive-ui/tree/main/docs/apps/subtitle-studio) | 404 / 404 | 404 / 404。保留原定 canonical |
| OpenAI Search 英語品牌、類別、任務查詢 | 前五名各 0/1 | 前五名各 0/1。AI 推薦與引用未觀察 |

本機影片量到第二聲約在 3.108 秒。練習把第二句提前到 3.000–5.500 秒，操作後兩種下載檔均為 3.100–5.600 秒。獨立頁面以原生文字軌確認 3.050 / 5.650 秒無字幕、3.150 / 5.550 秒顯示第二句。FFprobe 解出四筆時間。離線重開、鍵盤復原、整軌平移、匯入本機影片和字幕、雙語 BOM / CRLF、錯檔保留原稿、跨環境還原 JSON 都有實測。

[前測](review/before-run.json) · [後測與下載原文](review/after-run.json) · [前後搜尋](review/rates.md) · [首次排序](review/sources-before.md) · [複測排序](review/sources-after.md) · [本機啟動](review/install.json)

在本工作區執行 `python3 review/check.py after` 重播。聯合發布應將 app 目錄與兩份 SRT 一併送出，加入正式產品目錄及 [sitemap](https://susuky.github.io/productive-ui/sitemap.xml)，再驗公開編輯器、原始碼與下載。兩次讀取正式目錄與 sitemap 均未出現此路徑。
