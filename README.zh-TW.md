# Productive UI

**讓 coding agent 成為能自主改進產品的設計工程師。**

直接描述使用者想完成的事。Productive UI 選擇視覺方向、實作完整介面、親自操作，並在交付前找出最值得改善的地方。

適用於 Codex、Claude Code、Cursor 與其他支援 Skills 的 agent。

[操作十六個實際作品](https://susuky.github.io/productive-ui/work/) · [目前可重播](#目前可重播的產品) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/)

[![使用 Productive UI 製作與持續改進的實際介面](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## 安裝

使用 Node.js **22.20 以上版本**與 [Skills CLI](https://github.com/vercel-labs/skills)：

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

安裝分支包含正式 Skill 與授權；實際作品、原始審查與[發布驗證](docs/reviews/v08/release-checks/completed-reviews-386/README.md)保存在此 repo。

接著用自己的話交代需求：

> 用 $productive-ui 做一個咖啡品飲日記。我想記住豆子、風味與沖煮配方，找到值得再喝一次的組合，手機上也要好用。設計妳決定。

> 用 $productive-ui 讓這個每天使用的工具更好看、更順手。保留我原本的資料與操作。

> 這個產品已經不錯了。用 $productive-ui 自己找下一個值得做的改善，實作完成，並確認原有作品可以繼續使用。

## 從視覺方向到每天使用

Productive UI 把設計工程師在整個產品裡要做的決定接起來：

| 階段 | Agent 實際做什麼 |
| --- | --- |
| 第一眼 | 做出不同構圖，決定字體、色彩、影像與空間層級，再比較真正渲染的畫面。 |
| 日常任務 | 實作完整流程，把主要工作放在眼前，用真實內容操作編輯、復原、歷史、交付與原始附件。 |
| 下一次改進 | 親自使用產品，找出影響最大的摩擦，修正後在桌面與手機重做同一個任務。 |

目前固定的 [Skill 405 公開完整套件](docs/reviews/v08/skill-refinement-405/PUBLIC-PACKAGE.md) 為 **60 檔、713,212 B**。既有產品先完整做一次實際工作，再依需要選讀 reference；視覺方向、品牌素材、互動、無障礙、圖表、可編輯圖解與 Apple 平台各有對應入口。405 新增直接文字／控制項放大選項，並校正原生 modal 的 active scope；13 個瀏覽器實例通過，完整 Cue 工作區的 native 值保持相同。[改動與重播](docs/reviews/v08/skill-refinement-405/README.md) · [原固定入口](docs/reviews/v08/skill-refinement-405/REVIEWER-START.md)。405 尚無獨立分數。

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [402 完整候選與前後對比](docs/reviews/v08/actual-refinement-402/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 目前可重播的產品

**Training Atlas 396：**以同一份 **365 筆原紀錄、6 個附件、12 份草稿** 比較。390px 的 Today 入口由 y=663.5 降至 312.75px；320px 當前訓練卡由 573.56 降至 196.3125px。完整筆記編修、真正離線冷啟與兩個空白接收端續作均有原始輸出。[同資料前後對比與完整工作](docs/reviews/v08/actual-refinement-396/README.md) · [來源與啟動入口](docs/reviews/v08/actual-refinement-396/REVIEWER-START.md)。獨立 reviewer 401 判為 **90.62/100、日常 Yes、世界級 No**。

**Kanso 400：**在主文旁閱讀完整關係來源；放大文字時，新增筆記與草稿入口保留同一列。[執行完整候選](docs/reviews/v08/skill-cold-400/PORTABLE.md) · [完整來源](docs/reviews/v08/skill-cold-400/candidate-source.zip) · [發布沿革](docs/reviews/v08/skill-cold-400/PUBLICATION-HANDOFF.md) · [作者完整 native](docs/reviews/v08/skill-cold-400/NATIVE-OUTPUTS.md)。Fresh reviewer 403 獨立封存為 **89.3/100、日常 Yes、世界級 No**；完整寫作、真正離線冷啟與兩個空白接收端續作後，最終 **931,235 B、38 篇筆記、152 個版本**，保留原 136 個版本及 25 份附件。[403 原判決與全量輸出](docs/reviews/v08/kanso-cold-403/PRODUCT-VERDICT.md)。**400 的原作者評分 91/100 來自同一位 395 reviewer 延續實作**，保留在[作者結果](docs/reviews/v08/skill-cold-400/product-outcome-sealed.md)。

**Cue 402：**以完整 **93,717 B、8 場演出／27 項 cue／2 份草稿／87 筆歷史** 比較，320px 第一項 cue 由 y=608.3906 提前到 248.6094px；完整註記使用手機閱讀寬度。原始 ID、歷史與草稿保留，實際修訂逐欄記錄；真正 cold offline 與兩個空白接收端續作後，最終為 **129,786 B、8／30／3／113**。[前後結果與完整 native](docs/reviews/v08/actual-refinement-402/README.md) · [兩個構圖](docs/reviews/v08/actual-refinement-402/COMPOSITIONS.md) · [完整 candidate](docs/reviews/v08/actual-refinement-402/candidate/) · [中立重播入口](docs/reviews/v08/actual-refinement-402/REVIEWER-START.md)。398 的原始失敗與判斷保留，402 尚無獨立分數。

**銀鹽 Silver Room 383：**僅掃描底片的流程、明確復原／重做歷史與完整客戶交付可重播；最後包含 22 張訂單、147 筆歷史、7 份草稿與 42 份原始檔案。[完整結果](docs/reviews/v08/film-refinement-383/REPORT.md)。

先前實作：[Atlas 384](docs/reviews/v08/actual-refinement-384/BENCHMARK.md) · [Kanso 379 量測](docs/reviews/v08/actual-refinement-379/BENCHMARK.md)與[候選入口](docs/reviews/v08/actual-refinement-379/REVIEWER-START.md) · [交付與重播紀錄 386](docs/reviews/v08/release-checks/completed-reviews-386/README.md)。

## 獨立審查

以下為已封存的獨立產品判決，各自保留實際受測來源、原評分尺度與失敗記錄。

| 實際受測產品 | 分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Kanso 400 · fresh review 403](docs/reviews/v08/kanso-cold-403/PRODUCT-VERDICT.md) | 89.3/100 | Yes | No |
| [Atlas 396 · review 401](docs/reviews/v08/atlas-cold-401/product-verdict-sealed.md) | 90.62/100 | Yes | No |
| [Kanso 392 · review 395](docs/reviews/v08/kanso-cold-395/product-review-sealed.md) | 88.75/100 | Yes | No |
| [Cue 380 · review 388](docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |
| [Atlas 369 · review 381](docs/reviews/v08/atlas-cold-381/FINAL-REVIEW.md) | 8.19/10 | Yes | No |
| [Kanso 379 · review 382](docs/reviews/v08/kanso-cold-382/score-sealed.md) | 93/100 | Yes, verified Chromium 159 | No |
| [銀鹽 351 · review 375](docs/reviews/v08/film-cold-375/REPORT.md) | 86/100 | 尚不採用為唯一工作系統 | No |

固定 Skill 399 的 [review 401](docs/reviews/v08/atlas-cold-401/phase2-verdict-sealed.md) 為 **82.15/100，主力 Yes、唯一 No**；其「強烈預設推薦」門檻未達，新手世界級與自主發現改善的實作尚未在該輪驗證。同一 395 reviewer 的 [400 採用判斷](docs/reviews/v08/skill-cold-400/skill-adoption-sealed.md) 為 **89/100，主力 Yes、唯一 No**；其作者產出 91/100，新手世界級判為 No。新固定 405 保留這些原判決，另行接受獨立評估。

較早 Skill 359 的 [88/100](docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md) 與 [86/100](docs/reviews/v08/atlas-cold-364/phase2-final.md) 原判斷保留：主力 Yes、唯一 No，新手世界級 No；各自產出為 90/100 與 91/100。[完整原始結果 378](docs/reviews/v08/release-checks/completed-reviews-378/README.md)。先前的[設計流程 374](docs/reviews/v08/skill-refinement-374/BUILD-REPORT.md)與[量測修正 390](docs/reviews/v08/top-layer-measurement-390/README.md)也保留原始版本。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [歷次發布與原始評分](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/README.zh-TW.md)。

## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

獨立公開的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability) 處理 SEO、GEO 與 LLMO；[evidence-navigation-391 案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391) 保留發布與證據導覽，**24 個測試通過**。Google 最新留存回應為 **HTTP 429**；此前完成的觀察包含八筆 organic 結果，均未出現 owned 網站或 repo。[較早完整 app 發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 仍保留原始路由記錄。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
