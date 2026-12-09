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

安裝分支包含正式 Skill 與授權；實際作品及完整審查紀錄保存在此 repo。[Codex、Claude Code 與 Cursor 實際安裝](docs/reviews/v08/release-checks/install-376/README.md) 各取得完整 60 檔，內容全部一致。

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

安裝的 [60 檔完整套件](docs/reviews/v08/skill-refinement-359/README.md) 依當前工作載入視覺方向、品牌素材、互動、無障礙、動態、圖表、可編輯圖解、Apple 平台與前端實作指南。

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 透過使用持續改進產品

**Training Atlas：**閱讀三份既有課表後，原始草稿保持不變。手機工具列在正常字級下維持 51px，放大至 200% 時依內容重新排列。兩份真正的新課表工作經過整個程序關閉後的離線冷啟與兩次空白還原，完整保留。[實際成對畫面與完整來源](docs/reviews/v08/actual-refinement-368/README.md)。

**Kanso：**連續閱讀版面把桌面首段從 y=274 提前至 y=182，正文維持原來的 17px。完整歷史可連續閱讀，原生 Undo／Redo 在重新載入後仍能接續。完整工作包含 24 篇筆記、83 個版本、18 份附件。[量測結果](docs/reviews/v08/actual-refinement-365/BENCHMARK.md) · [啟動完整候選版本](docs/reviews/v08/actual-refinement-365/REVIEWER-START.md)。

**銀鹽 Silver Room：**沖掃工作區處理外來更新、未完成編輯、付款與客戶完整交付。最後工作包含 15 張訂單、4 份草稿、104 筆歷史與 33 份原始檔案。[前後對比與可執行材料](docs/reviews/v08/novice-refinement-351/README.md)。

[下載完整候選版本、原始輸入與重播材料](docs/reviews/v08/release-checks/verified-candidates-370/README.md)。

## 獨立審查

Reviewer 收到普通任務與完整工作區，先封存自己的判準與第一印象，再操作產品、用 Skill 做出新成品，並與九個替代方案的官方來源比較。原始失敗與分數保留在實際受測的版本上。

| 實際受測產品 | 分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Atlas 358 · review 364](docs/reviews/v08/atlas-cold-364/phase1-final.md) | 88/100 | Yes | No |
| [Kanso 356 · review 361](docs/reviews/v08/kanso-cold-361/phase1-report-sealed.md) | 89/100 | Yes | No |
| [銀鹽 340 · review 345](docs/reviews/v08/novice-product-cold-345/review.md) | 94/100 | Yes | No |

後續 Atlas 368 與 Kanso 365 修正已具備完整實作證據，將接受自己的獨立評分。正式 Skill 359 的採用審查已封存為 [88/100](docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md) 與 [86/100](docs/reviews/v08/atlas-cold-364/phase2-final.md)。兩位都選它作為主要 UI Skill、認可自主完成，也都保留專門套件，並判定此次非設計者成品尚未達世界級。兩位各自做出的 Soundings 產品為 90/100 與 91/100。[完整來源、原始失敗與重播材料](docs/reviews/v08/release-checks/completed-reviews-378/README.md)。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [歷次發布與原始評分](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/README.zh-TW.md)。

## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

這份工作也產出了獨立的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability)，處理傳統 SEO、GEO 與 LLMO。[實際發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 保留完整 app 更新前後的路由識別資訊。留存觀察中的未加引號 productive-ui Google 第一名目標尚未達成。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
