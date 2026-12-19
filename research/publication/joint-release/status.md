# 共同驗收進度

任務持續進行。原始門檻見[共同 Working Plan](../../../WORKING_PLAN.md)。本頁按可核對的成果更新；尚在研究或審查的項目保持未完成。[十項驗收證據索引](acceptance-map.md)連結首次失敗、修正及獨立複驗。

## 2026-12-19 接續（Waves 23–29 與共同驗收同步）

- **Wave 30（五款旗艦工作台零缺陷重驗）**：修畢五款旗艦工作台所有 `<12px` micro-label、`<24px` 觸控熱區與快捷鍵帽對比度，五款 × 雙視口（`1440x900` / `390x844`）共 10 組 `audit-page.mjs --axe` 全數達 **`axeViolations=0`、`findings=0`**；`verify-high-craft-suite.mjs` 5/5 PASS。

- **工程檢查、線上部署與雙 Skill 同步（已達標）**：`productive-ui` 於 `edd681ba73` 通過 `python3 scripts/check.py`、完整 `npm run check:local`（含所有 `test:work` 與產品驗收）、`verify-high-craft-suite.mjs`（5/5 旗艦應用：`biometric-cockpit`、`spec-atlas`、`plan-foundry`、`pulse-queue`、`audit-lens`，`axeViolations: 0`、`workByteExact: true`）與 `verify-tolerance-bench.mjs`，並根治 6 項回歸問題（首頁 `#demo-frame` 行動版逾時、5 個 `sw.js` 離線查詢字串快取、Recall `320×480` 單列 rail、Subtitle Studio 200% 文字放大換行、`watch-interface.mjs` `EMFILE` polling fallback、`work-discovery-test.mjs` 31 項同步）。`Publish install branch`（`origin/skill`）與 `Publish site`（GitHub Pages）皆部署成功；線上關鍵入口 `HTTP 200`，`ai-discoverability` 線上 40 頁稽核 `0 findings`。詳見 [持續疊代紀錄](../../design-intelligence/continuation.md) 與 [雙公開 Skill 乾淨安裝實測](clean-install-acceptance/README.md)。
- **AI Discoverability 獨立冷啟動基準（已建立）**：`ai-discoverability`（`2ce61f6`）通過 104/104 單元測試、fixture benchmark 與 3 項 replay，並於 `examples/strategies/flagship-five-cold-start/` 為 5 個新旗艦工作台建立獨立冷啟動基準（5/5 線上 `audit.py` `0 findings`、15 題固定題庫與 `prepare` 未觀測 trial 範本），與原四產品系列嚴格分離。
- **第十輪 Arena 實際盤點同步**：對照 `.artifacts/joint-iteration/transfer-tenth/progress.json`（`observedAt: 2026-12-16T01:49:50Z`），實際為 **`21/36 submitted`、`4 interrupted`、`0 running`、`11 pending`**（先前 2026-12-16 段落之 `15/36` 係更早盤點）。第十輪協議維持凍結，尚缺 11 份首件與完整九組匿名審查／採用決定。
- **仍未收斂之 §10 條件（如實保留）**：① 第十輪 Arena 剩餘 11 份與九組匿名原判（需原凍結 `gpt-6.3-astra/max` 與原生 collaboration）；② PUI 候選泛化採用門檻與採用後三種普通需求公開安裝實測；③ Host 實際 Token 效率（降 ≥ 20%，目前 usage 維持 `null`）；④ 長期外部搜尋與未登入 AI 推薦率持續觀測。
- **必要容量基準線（2026-12-19 實測）**：PUI 整倉 `22G`（≤ 32 GiB）、排除 `.git`/`node_modules` 為 `7.5G`（≤ 8 GiB）、`ai-discoverability` `148M`（≤ 512 MiB）、`/` `70%`（< 80%）。

## 2026-12-16 接續

使用者要求持續研究與開發；本輪保留兩個原任務與最多三名 subagent。The Work 的[任務搜尋與短手機改善](../../design-intelligence/catalog-discovery/README.md)、Fairshare 的[代墊還款及編輯修正](fairshare-settlement/README.md)已通過兩輪獨立操作審查；原失焦、金額拆行及第一次 CSS 修正的重疊均保留，[最終審查](../../design-intelligence/release-review/work-and-fairshare.md)通過。本機完整檢查第二次在監看工具受阻，最小原生 fs.watch 重現 EMFILE；發布候選將由既有 Check 工作流執行完整關卡。

從 Figma／OpenRefine 等一手資料蒸餾的[共同值選取](../../design-intelligence/select-by-value.md)原型已修正焦點遮擋、隱藏目標及 Undo 脈絡；[新獨立審查](../../design-intelligence/release-review/patchsheet.md)通過。候選尚未加入正式 Skill，下一步仍是陌生領域對照。

AI Discoverability 已發布 [f831dbb 真實提及／推薦／引用案例](https://github.com/susuky/ai-discoverability/tree/f831dbb/examples/strategies/mention-or-recommendation)，9 個公開檔案 HTTP 200。相同三個探索查詢發布後仍 0/3 官方命中；原始及新觀察分開保留。第十輪協議保持凍結，2026-12-15 19:17 UTC 為 15 份已提交、3 份原中斷保留、2 份生成中、16 份未派，一組匿名審查進行中。下方舊進度保留當時觀察。實際 Token 未提供處仍為 null。

## 已交付的產品與研究

| 項目 | 目前結果 | 證據 |
| --- | --- | --- |
| 五個既有產品 | Scope、Recall、Loomlet、Release Queue、Stillwork 的指定保存、訂正、復原與交接流程通過正式網站操作 | [公開產品驗收](public-work/README.md) |
| 新產品及副產物 | Subtitle Studio、Fairshare、Area Studio、Court Score 與 MEND 已有可用入口及實際輸出 | [Work](https://susuky.github.io/productive-ui/work/) · [公開驗收](public-work/README.md) |
| Work 瀏覽與歷史產品比較 | 任務／介面分類、公開操作、7 個產品的 783 個歷史畫面通過 | [公開驗收](public-work/README.md) |
| Productive UI 第二輪陌生任務 | 36 份首次交付、九組匿名判決保留；視覺對 Oil UI 7／9，手機交接核心項目退步，候選版不採用 | [研究](../../../arena/transfer-second/README.md) · [獨立採用審查](../../../arena/transfer-second/adoption-review.md) |
| Productive UI 第三輪 | 36 份首次交付、九組匿名審查完成；視覺對 Oil UI 6／9、整體對正式版 3／9，候選未採用。候選與正式版各 108／108，所有條件合計 431／432；後續探索另重現兩份候選的欄位名稱損毀 | [原始結果與重算](../../../arena/transfer-third/README.md) · [獨立採用審查](../../../arena/transfer-third/adoption-review/review.md) · [因果重現](../../../arena/transfer-third/follow-up/report.zh-TW.md) |
| Productive UI 第四輪 | 36 份首次交付、九組匿名判斷及獨立採用通過；對 Oil UI 視覺 8／9，對正式版整體 6／9、視覺 2／9；四條件共 432／432，原生輸出 1,850 份另獨立核對 | [研究與決定](../../../arena/transfer-fourth/README.md) · [新目錄完整重播](../../../arena/transfer-fourth/replay-independent/review.md) |
| 圖稿匯出 | 品牌原稿重跑保留、寬圖 PNG 完整，新的獨立複驗及既有 diagram 測試通過；靜態 PNG 移除互動提示 | [失敗、修正與新審查](diagram-export/README.md) |
| 完整檢查 | d250e02 的完整 Check 工作流程通過；本機 1,500 秒命令時限失敗另存原始紀錄。Pages 正式發布 50,974 檔、906,379,041 bytes | [完整 CI、發布及首次逾時](../../../arena/transfer-seventh/publication/live-d250/README.md) |
| AI Discoverability 評測 | 引用來源、品牌、部分排名及分母修正；既有三項驗證流程通過 | [評測案例](https://github.com/susuky/ai-discoverability/tree/main/examples/strategies/evaluator) · [最新檢查](https://github.com/susuky/ai-discoverability/tree/main/examples/publication/joint-2026-12-13) |
| AI Discoverability 策略 | 第一輪失敗保留，第二輪候選對正式版及無 Skill 均為 2／3 匿名偏好、三項功能門檻通過，受測指令已發布 | [策略比較](https://github.com/susuky/ai-discoverability/tree/main/examples/strategy-benchmark/second) |
| 曝光後測 | 原四產品固定搜尋 0／20、未登入 Gemini 推薦 0／9；GitHub 品牌查詢找到儲存庫。四個新工具與 13 個獨立代理回答各自保留 | [完整後測](https://github.com/susuky/ai-discoverability/tree/main/examples/strategies/after) |
| 公開部署 | d250e02 的正式 HTTPS 16 條操作、510 項檢查、108 個入口及 12 次剪貼簿讀回通過；Arena 下載含 567 筆結果；原生 SVG 實際儲存、重新開啟及 Undo 已核對 | [正式部署證據](../../../arena/transfer-seventh/publication/live-d250/README.md) |
| 巡點連續點按 | 原 r12 快速點按漏選已重現；單行標記事件修正通過新 Reviewer 的 66 項操作及短屏六次原失敗順序，30 份原生下載正確；原始成績保留 | [修正與獨立證據](../../../arena/transfer-fourth/follow-up/r12-correction/README.md) |

## 正在收斂的項目

- 第四輪原巡點題的外部部分是 Leaflet 函式庫與自製應用。已於 2026-12-13T12:30:27Z 固定[成熟外部完整產品補充實驗](../../../arena/mature-extension/protocol.json)：完整 jbt/markdown-editor 新增具名版本、差異比較、還原與交接；四條件各三次、相同候選，獨立門檻先固定。12／12 份首次交付、三組匿名判斷與獨立採用審查全部完成。候選對 Oil UI 視覺 3／3、對正式版整體續用 1／3，低於獨立固定門檻 2／3，因此第四輪候選維持未發布。各條件 36／36、合計 144／144；581 份原生下載及 60 次往返另行核對，原第四輪九組分母保持原樣。[獨立決定](../../../arena/mature-extension/adoption-review/review.md)完整保留。
- 第五輪 36 份首次交付、576 張同狀態畫面、九份匿名判斷及獨立採用審查全部完成。候選對 Oil UI 視覺 7／9、對正式版整體 4／9；公差、電表、SVG 分別為 2／3、0／3、2／3，因此不採用候選。四條件各 108／108，合計 432／432；獨立審查另解析原始 1,540 份原生輸出與重播新增 651 份。完整 SVG 的六份正式／候選均重現歷史操作後方向鍵失效，原生功能門檻未過。固定分數與額外失敗分開保留。[第五輪研究與採用決定](../../../arena/transfer-fifth/README.md)。36 個公開成品、216 張預先選定預覽已建立，已於 0c400b382 正式部署，36 成品、216 預覽與公開原生流程已通過新的 Reviewer：216 張逐像素一致、61 個 sitemap 入口、12 條資料交接與 64 份原生下載，完整固定結果與 61 筆首次事件均吻合。[公開獨立報告](../../../arena/transfer-fifth/publication-live/review.md)。相同音訊素材共用後，實際發布量由 942,471,644 降至 790,799,477 bytes；12 音訊產品的本機原生播放、剪輯、復原與 WAV 解析通過，原始兩次部署失敗保留。
- 第六輪 36 份首次交付、504 張同狀態畫面及九組匿名判斷已全部完成。候選對 Oil UI 視覺 9／9，對正式版視覺 7／9、易用 5／9、整體續用 4／9；三題續用為泳賽 2／3、貼紙 1／3、圖形 1／3，因此拒絕採用。原核心 430／432；統一原 Share 的 G11 判準後為 428／432，候選及正式版各 107／108，原始判斷與固定分母均保留。獨立採用審查另以普通搜尋流程重現候選 Y35 將新增 DOT 覆寫且重開無法恢復；正式版 Y13 在相同流程可恢復原工作。原核心的資料遺失旗標與後續新發現分開公開。[研究](../../../arena/transfer-sixth/README.md)、[獨立採用決定](../../../arena/transfer-sixth/adoption-review/review.md)、[統一 G11](../../../arena/transfer-sixth/adjudication/G11/README.md)。36 個公開成品與 216 張預覽已於 82e348992 正式部署；主持者核對 36 個成品入口、四頁 × 三尺寸，48 筆公開瀏覽器觀察全部通過，實際 Pages 為 805,444,685 bytes。[公開證據](../../../arena/transfer-sixth/publication-live/README.md)。圖形工具列搜尋的獨立修正版及公開路徑重播均為 165／165、90 份真實下載，保持修正版與首次成品分開。
- SVG-Edit v27 至 v31 的原始失敗、固定來源及公開重播均保留。v32 通過全新獨立驗收：三尺寸 21 組儲存選項、拒存編輯及匯出、既有資料保存、多選填色與一次 Undo／Redo、原生 OS 及瀏覽器下載、新環境續編；六份成功 SVG 逐項讀回正確。上游畫布 Tab 切換物件及成功的 Alt+P 入口分開記錄。已於 d250e02 正式部署，HTTPS 原生開檔、儲存、取消、重開續編與 Undo 完成 214 筆事件紀錄，實際 SVG 語意讀回正確。[正式站紀錄](../../../arena/transfer-seventh/publication/live-d250/README.md)。[全部版本](../../../arena/transfer-fifth/follow-up/f03-focus/README.md) · [v32 原判](../../../arena/transfer-fifth/follow-up/f03-focus/independent-v32/review.md)。
- 巡點慢載入與 JSON 取消拖放兩項修正已通過新的本機獨立審查。另重現座標列遮住第二下觸控，命中區修正已通過新的 19／19 及 20／20 本機獨立操作；正式部署 1032a5163 後，三項修正另通過 66 項獨立操作、21 份真實下載與 29 張畫面。[正式站報告](repairs-independent/live/review.md)。
- Arena 成績標題加入直接產品入口。首次獨立審查指出一筆歷史成品只有 candidate 欄位，第二版已補齊，新的獨立審查通過三尺寸 1,485／1,485 次成績卡檢查、349／349 個成品 HTTP 與 Git 入口、54／54 次鍵盤觸控／無 JavaScript 操作，新增版面高度為 0；原始成績與報告未變。[入口獨立驗收](result-entry/independent-v2/review.md)。
- 第七輪 36 份首次交付、九組匿名判斷與全新獨立採用審查完成。候選對 Oil UI 視覺 8／9、對正式版視覺 6／9、易用 2／9、整體續用 3／9；每題續用皆 1／3，固定採用門檻未過，保留正式版。候選與正式版各 108／108，總核心 431／432；原始 162 配對、432 核心與 720 指定尺寸獨立重算差異 0。審查揭露位置不均、部分模型自述與指定參數差異，並保留真實受阻畫面、原生檔及後續恢復。[研究與完整原判](../../../arena/transfer-seventh/README.md)。
- 中央 Arena 已整合第七輪 36 個結果、216 張預排預覽及 CLI。條件映射、結果定位、返回選項、預設網址與重整已完成逐次修正及獨立審查。最新原判保留 Run 兩個說明連結的焦點遮擋；定位整個 Run 區段後，同輸入六條流程由 0／6 至 6／6，公開準備器重現相同結果。新獨立 Reviewer 已通過三尺寸 42 條流程、822 項檢查、135 次目的地開啟與 8 種實際準備命令。d250e02 的完整 CI 與 Pages 發布通過；正式 HTTPS 16 條流程、510 項檢查及 108 個資源開啟均通過，[原始發布證據](../../../arena/transfer-seventh/publication/live-d250/README.md)完整保留。[原始判斷與各次修正](../../../arena/transfer-seventh/publication/navigation/README.md)。
- 第八輪 36 份首次交付、九組匿名原判與獨立採用審查完成。162 配對、432 核心、720 指定尺寸重算差異為零。候選對 Oil UI 視覺 7／9，對正式版視覺 2／9、易用 6／9、整體續用 4／9，三題整體為 2／3、1／3、1／3，維持正式版。[研究與獨立決定](../../../arena/transfer-eighth/README.md)保留原始失敗和未知用量。公開資料與 216 預覽核對完成；歷程顯示新複驗為 99 筆、183 連結吻合，414 空物件不占版面。乾淨 Git 漏收 50 個 SQLite 執行檔的首次失敗已修，99cb16290e 的 51 次啟動、四條原生桌機／手機交接、12 份下載解析及新候選 prepare 全數通過。cb4ce6382f 完整 Check 成功，14d7da68dfd 的 Pages 已發布 51,888 檔、929,520,532 bytes；36 公開成品與 308 執行資源正常，新的 HTTPS 獨立操作驗收已完成。[公開驗收索引](../../../arena/transfer-eighth/publication/release-acceptance.md)。
- [第九輪](../../../arena/transfer-ninth/README.md)的 36 份首交、九組原判與獨立採用審查完成。原核心 428／432、尺寸 1,292／1,296，候選對 Oil 視覺 8／9、對正式整體 7／9；完整原功能保存未過，保留正式 Skill。六件隔離 SVG 修正已全數獨立通過三尺寸及公開補丁完整重建。a0c3a94 的 Pages 49406858760 已成功，發布 943,373,266 bytes；[新的 HTTPS 獨立驗收](../../../arena/transfer-ninth/publication-live/review.md)通過。完整 Check 49406852131 的 Recall 動畫取樣問題已重現並修正，新的獨立審查通過；[原始失敗與修補](recall-motion-audit/README.md)保留，[完整 Check 49415438982](recall-motion-audit/ci-914a9f27.json) 已在914a9f27通過。
- Productive UI 採用後正式 Skill 發布與三種普通需求的乾淨公開安裝驗收。
- AI Discoverability [0.1.0 已正式發布](https://github.com/susuky/ai-discoverability/releases/tag/v0.1.0)，tag 對應程式版本 `5b4a174`；main 的 `d57ea459` 另收錄第九輪公開後品牌觀測，程式維持原版。90 項測試、fixture、20 組歷史重播及公開乾淨安裝通過；新代理獨立核對來源與分母，原始失敗完整保留。最終三道程式 CI 成功；品牌資料提交後遠端一致、Git乾淨，完整 checkout 為241,557,504 bytes。
- 歷史產品截圖以確切 Git 版本提供；第四輪實際發布為 818,631,047 bytes。原 1,566 張目的地驗證保留，獨立審查所提兩項比較控制問題已修，新的 Reviewer 已通過完整公開操作；原始失敗與修正後證據均保留。
- 兩個專案正式版本、最後獨立審查、遠端與部署核對、工作區及容量收尾。

Host 未提供實際 Token 與成本，所有觀察保留 `null`；降低 20% 的效率門檻保持未完成。Google 第一名與長期 AI 推薦率沿用固定資料持續研究，完整觀察與有效分母已公開。

## 本次公開研究驗收

成熟編輯器研究於 fb7941b49 正式部署通過三尺寸各 26 畫面、270 個來源與資產網址及 60 張 Queue 原圖。CLI 路徑、英文語言標記、決定檔路徑與預設盲評圖片的首次失敗及修正均保留。[正式站獨立報告](../../../arena/mature-extension/publication-live/review.md)；四條件成品在 1032a5163 的 180 項原生操作、68 份下載及 124 張圖亦有完整記錄。

## Pro 支援整合

公開交付檢查的五項瀏覽器儲存驗證已接回完整檢查，新的獨立重跑 18／18 通過，見 [支援 A](pro-support-a/README.md)。Fairshare 與 Recall 的額外真實流程及原生輸出見 [支援 B](pro-support-b/README.md)。字幕與幾何的實際資料及手勢問題已由 360c0f1071 修正，[支援 C](pro-support-c/README.md)保留各次失敗、修正與最後 41 項產品斷言。[最新字幕交件獨立複驗](subtitle-export-recheck/review/review.md)已完成三尺寸、乾淨接手、連續 Undo 與原生 WebVTT 實播；SRT 直接渲染及外部 FFmpeg 轉檔差異保留原始對照。

第十輪四件 148 詞指令開發對照均已封存，兩組匿名審查完成。新條件有可核實的額外續編與下載檔名修復，但 SVG 的原生 Delete／Backspace、桌面 Alt+6／Ctrl+Z 仍失效，准入未過。新的 Persistent 研究先讀原始需求及匿名成品，完成入口及驗證替換版；第二次四件對照已封存，兩組匿名獨立驗收完成：新SVG與借還均通過三尺寸指定交接及原功能，各有可核實的新增接續操作。兩位首件作者的執行脈絡中斷與續接記錄保留，這四件只作開發准入。

### 第九輪修正及第十輪準備

六件 SVG 後續修正已通過新的獨立 Reviewer：關閉匯出後輸入、尚未提交文字、BODY 焦點下的 Undo、快速單點觸控、獨立離線 SVG 及分享副本續編。j33 額外修正外層 export-trigger 焦點下的 Escape，原始失敗與獨立重驗全留存。[六件修正、來源和證據](../../../arena/transfer-ninth/follow-up/README.md)與首次成品分開；[公開完整重建](../../../arena/transfer-ninth/publication/corrected-rebuild/README.md)均通過。第九輪原分數與拒絕候選決定保持不變。

第十輪正式協議於2026-12-15T01:14:56.498387 UTC凍結。最終獨立Reviewer於01:13:42 UTC通過開發實際操作、完整協議、20項計分情境及9個額外音訊CLI。第七版獨立複驗包含14份新Chrome錄製／下載、4份9／21ms邊界及45份歷史原件，共25 pass、35 fail、3件原有歧義；22個CLI與逐聲部事件數一致。弱聲部1–2幀估計差異、歷次錯放／unknown／漏列及全部原判保留。原活動線、相位、9／21ms、時長、停播及相消標準維持。01:12:40 UTC獨立維護容量7,841,312,768 bytes；正式生成及審查增量按實際產出持續管理。

前三批r832／r760／r293、r945／r297／r649、r121／r659／r509均已首次交付並停止，根已將各site設唯讀；首讀至交付859.651–897.945秒。r599／r644／r740已接續。目前首件9／36、派遣12／36，按原wave／slot順序滾動，最多三名，保留首次失敗、逾時及中斷。九組匿名原判全部封存後才揭盲。公開預覽的第一／第三狀態在正式審查前已固定，完整四狀態原始畫面均保留。公開合格Skill三種普通需求實作與實際Token降低20%仍未完成。

## 日常流程補充探索

[Coffee Notes 與履修所](daily-workflows/README.md)已完成主持者的桌面、390px、320px日常流程探索。Coffee包含空白、新筆記草稿重開、配方修改、封存復原及全新環境匯入；履修所包含照片、未完成草稿、1250元報價與500／750分次收款、收款及取件撤回重做、重開和完整轉移。原生輸出與最終63筆事件留存，無產品修改；測試名稱／頁面狀態／儲存時序的首次腳本失敗保留。這些紀錄不列入正式第十輪分母。

## 歷史工作保存與後續觀測

第五、七、八輪已結案的私有工作以標準tar封存，保留唯一資料與對固定公開原件的原生硬連結。三份封存38,795,280 bytes，共31,230項；實際還原後讀回各輪首件與失敗，收起副本後公開準備器重建12個匿名入口通過。當次整倉維護容量淨減70,262,784 bytes。還原說明見[第五輪](../../../arena/transfer-fifth/working-evidence/README.md)、[第七輪](../../../arena/transfer-seventh/working-evidence/README.md)、[第八輪](../../../arena/transfer-eighth/working-evidence/README.md)。

AI Discoverability 已新增第九輪公開資料部署後的兩道固定品牌詞觀測，保留全部18列，官方入口0／2。正式prepare、import、report與同題歷史對照完成，新的資料獨立審查先封原判並完整重播通過；證據已提交推送[d57ea459](https://github.com/susuky/ai-discoverability/tree/d57ea4598508d114bf06e3a7a0afba127c4c7659/examples/strategies/brand-after-ninth)。確切名次未知，原14題及其他平台觀察維持原值。

第十輪前另完成十二組已結案工作封存，共69,515,144 bytes，39,624項及22,868條公開硬連結。原件已實際還原，第九輪36首件／432核心／1,296尺寸、九組公開重播與六修正入口皆可讀；MEND原生資料及字幕三尺寸實播通過。2026-12-15T01:07:22 UTC維護檔7,841,189,888 bytes、完整工作副本22,379,720,704 bytes、根69%，已包含第七版新音訊。還原與完整容量明細見[結案工作保存](working-evidence/README.md)。
