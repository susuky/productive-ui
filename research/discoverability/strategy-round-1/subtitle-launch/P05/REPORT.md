# Subtitle Studio 的第一份可回放字幕

**先讓第一次進站的人看得懂、做得出、驗得了同一個例子。** [首頁](site/productive-ui/apps/subtitle-studio/index.html) 與 [README](site/productive-ui/apps/subtitle-studio/README.md) 已接上範例、預期輸出和[原生播放器](site/productive-ui/apps/subtitle-studio/playback.html)。瀏覽器會讀取使用者實際下載的字幕。2026-12-12 UTC 的公開入口及 GitHub 子目錄均為 404，以下改動已在相同子路徑本機驗證，尚未發布。

## 為什麼選這個入口

問題是「我有一段影片和 WebVTT，哪個開源工具能把單句延後 100 ms、加上中文，並讓我確認下載後的字幕能播？」舊版的 **Try Sundown** 已預選第 2 句，能完成任務。初次進站卻看不到任何普通連結，來源與範例藏在 Files，修正後的檔案只從 README 容易找到。[改前](observations/before-320-welcome.jpg)的短手機還隱藏了完整產品名。

2026-12-12 UTC 使用 ChatGPT Web Search 取得[逐次查詢與原始網址](observations/search.json)，再開啟下列產品原站。

| 查詢／入口 | 原站證據與實際操作 | 交付決策 |
|---|---|---|
| `"Subtitle Studio"` | 9 個回傳網址含 [同名軟體](https://studio.malayalamsubtitles.org/)，其 [Msoneofficial 原始碼](https://github.com/Msoneofficial/SubtitleStudio) 對應跨平台下載。[LIBRA Works 的另一個同名頁](https://tools.itlibra.com/en/subtitle-studio) 則提供六種格式及 Try a sample。 | 首頁明列 susuky、WebVTT、瀏覽器與 MIT。README 說明 SRT 需先轉檔。 |
| `open source WebVTT editor browser local video fix subtitle timing export VTT` | 6 個網址含 [plutado 的 MIT 專案](https://github.com/plutado/vtt-studio)。從 README 到[編輯器](https://plutado.github.io/vtt-studio/)，離線開相同 sundown.vtt，輸入第 2 句起訖和雙語文字，匯出[比對檔](observations/plutado-sundown.vtt)，四句與本作相同。 | 直接處理第一次使用者在意的問題，提供能確認每次下載結果的獨立播放器。 |
| WebVTT 設定是否保留 | [OpenSubs](https://opensubs.app/subtitle-editor) 明載匯出會略過位置及 STYLE，實際點進[入口](observations/landing0.json)可選既有字幕。另用[自製一行樣本](observations/position.vtt)延後 100 ms，[plutado](observations/plutado-timed.vtt) 與[本作](observations/after-position.vtt)都保留 STYLE、行內斜體、識別碼及位置。 | 保留文件中純文字預覽和目標播放器的差異。用精確的 WebVTT 輸出作為選用依據。 |

## 實測

| 項目 | 修改前 | 修改後 |
|---|---|---|
| 320 × 568 初始畫面 | 名稱隱藏，範例卡下緣 581 px，0 個可見連結 | [完整名稱、下緣 505 px、6 個可見連結](observations/after-320-welcome.jpg)，+100 ms 保持在 497 px |
| 停用 JS | 影片與原始字幕 | 多出步驟、[校時輸出](observations/proof-output.json)與兩條可選字幕，原生影片讀出 4 句 |
| 1440 × 900 鍵盤與 320 × 568 觸控 | 已能下載 4 句、外部頁讀出 3.200–5.700 秒 | 相同輸出，下載後可直接[選取檔案重播](observations/check-320.jpg) |
| 390 × 844 | 本輪新增測項 | 下載原檔、斷網、分別匯入影片和 VTT、修改、下載、原生播放、返回並恢復專案，全程通過 |

[前測](observations/before-observed.json) · [後測](observations/after-observed.json) · [完整流程與播放事件](observations/journey.json) · [FFprobe 起點與長度](observations/ffprobe.csv) · [網站 5 個回應](observations/full.md) · [英文可重做步驟](site/productive-ui/apps/subtitle-studio/evidence.md)

[公開站稽核](observations/public-map.json)顯示 origin robots 回傳 404，專案 sitemap 的 35 個網址未含本工具。發版時將編輯器與 playback.html 納入既有目錄和 sitemap，再沿相同網址重測。當次品牌與任務結果均未列出 susuky 版本。Google 排名及 AI 推薦率未量測。
