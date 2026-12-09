# Productive UI

**讓 coding agent 成為能自主改進產品的設計工程師。**

直接描述使用者想完成的事。Productive UI 選擇視覺方向、實作完整介面、親自操作，並在交付前找出最值得改善的地方。

適用於 Codex、Claude Code、Cursor 與其他支援 Skills 的 agent。

[操作十六個實際作品](https://susuky.github.io/productive-ui/work/) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/)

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

安裝的 [60 檔完整套件](docs/reviews/v08/top-layer-measurement-390/REVIEWER-START.md) 依當前工作載入視覺方向、品牌素材、互動、無障礙、動態、圖表、可編輯圖解、Apple 平台與前端實作指南。

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 透過使用持續改進產品

**Training Atlas：**連續輸入的句子現在可一次 Undo；320px、兩倍字級的動作選單完整可操作。日文健康頁、窄版分析與完整工作經過離線冷啟及兩次空白還原，保留 344 筆紀錄、6 個附件與 11 份草稿。[同資料前後對比與完整材料](docs/reviews/v08/actual-refinement-384/BENCHMARK.md)。

**Kanso：**320px 工具列從 99px 降至 53px；200% 文字下的歷史閱讀區從 63px 增至 262px，全文保持可讀。長文全選取代、原生 Undo／Redo、離線續寫與兩次空白還原均保留原有筆記、版本與媒體。最終工作包含 28 篇筆記、109 個版本與 22 份附件。[前後量測](docs/reviews/v08/actual-refinement-379/BENCHMARK.md) · [啟動完整候選](docs/reviews/v08/actual-refinement-379/REVIEWER-START.md)。

**銀鹽 Silver Room：**僅掃描底片依正確流程處理，復原與重做保留明確歷史，客戶交付留在完整工單中。最後工作包含 22 張訂單、147 筆歷史、7 份草稿與 42 份原始檔案。[前後對比、原始失敗與完整重播](docs/reviews/v08/film-refinement-383/REPORT.md)。

[完整候選版本、原始輸入與重播材料](docs/reviews/v08/release-checks/completed-reviews-386/README.md)。

## 獨立審查

Reviewer 收到普通任務與完整工作區，先封存自己的判準與第一印象，再操作產品、用 Skill 做出新成品，並與九個替代方案的官方來源比較。原始失敗與分數保留在實際受測的版本上。

| 實際受測產品 | 分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Cue 380 · review 388](docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |
| [Atlas 369 · review 381](docs/reviews/v08/atlas-cold-381/FINAL-REVIEW.md) | 8.19/10 | Yes | No |
| [Kanso 379 · review 382](docs/reviews/v08/kanso-cold-382/score-sealed.md) | 93/100 | Yes, verified Chromium 159 | No |
| [銀鹽 351 · review 375](docs/reviews/v08/film-cold-375/REPORT.md) | 86/100 | 尚不採用為唯一工作系統 | No |

每個分數保留實際受測來源與 reviewer 原本的評分尺度。後續 Kanso 379、銀鹽 383 與 Cue 380 的改善均有自己的完整前後實測。[最新交付紀錄](docs/reviews/v08/release-checks/completed-reviews-386/README.md)。

目前的 60 檔 Skill 結合[精簡設計流程與實際產品改進](docs/reviews/v08/skill-refinement-374/BUILD-REPORT.md)，以及[原生對話框、popover 的量測修正](docs/reviews/v08/top-layer-measurement-390/README.md)。新一輪採用評估另行記錄；較早 Skill 359 的 [88/100](docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md) 與 [86/100](docs/reviews/v08/atlas-cold-364/phase2-final.md) 原判斷保留。兩位 reviewer 都選它作為主要 UI Skill，保留專門套件，並判定此次非設計者成品未達世界級；他們各自做出的產品為 90/100 與 91/100。[完整原始結果](docs/reviews/v08/release-checks/completed-reviews-378/README.md)。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [歷次發布與原始評分](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/README.zh-TW.md)。

## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

這份工作也產出了獨立的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability)，處理傳統 SEO、GEO 與 LLMO。[實際發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 保留完整 app 更新前後的路由識別資訊。留存觀察中的未加引號 productive-ui Google 第一名目標尚未達成。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
