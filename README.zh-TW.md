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

安裝分支包含正式 Skill 與授權；實際作品、原始審查與[發布驗證](docs/reviews/v08/release-checks/completed-reviews-425/README.md)保存在此 repo。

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

固定 [Skill 416 公開完整套件](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 為 **60 檔、702,207 B**。Agent 承擔一般設計決策，在大幅改版時先比較實際構圖，再依真實任務與改動選用對應工具。視覺方向、品牌素材、互動、無障礙、圖表、可編輯圖解與 Apple 平台都有對應入口。

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [402 完整候選與前後對比](docs/reviews/v08/actual-refinement-402/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 目前可重播的產品

**Training Atlas 414：**當前訓練、實際重量與近期紀錄形成同一個工作畫面。320px、200% 文字下，課表的可用編輯高度由 **49px 增至 642px**。同一份 379 筆原始紀錄接續成 383 筆，保留七筆附件資訊與其餘十二份草稿。[完整前後對比](docs/reviews/v08/actual-refinement-414/REPORT.md) · [完整來源與啟動方式](docs/reviews/v08/actual-refinement-414/PORTABLE.md)。

**Kanso 419，一句普通需求：**獨立 builder 只接收固定 Skill 416 與既有產品，實際製作兩個不同構圖，選出 Index 閱讀與編輯版式。最後的完整工作區包含 **37 篇筆記、142 個版本、25 份附件及原本未完成的草稿**，並已交給真正空白的接收端繼續使用。[實際任務、完整來源與工作](docs/reviews/v08/novice-builder-419/REVIEWER-START.md)。

**Kanso 415：**原生別名選取、手機寫作工具列與清楚的文件邊界都有完整操作。獨立 reviewer 接續到 **41 篇筆記、156 個版本、25 份附件**，所有原始筆記與版本內容保留。[改動與量測](docs/reviews/v08/actual-refinement-415/RESULTS.md) · [420 原始判決](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md)。

**Cue Desk 411：**連續的流程表保留目前 cue 與前後脈絡；短手機編輯器保留主要工作空間。獨立 reviewer 完成接續後，包含 **10 場演出、32 項 cue、133 筆歷史與三份草稿**。[完整候選](docs/reviews/v08/actual-refinement-411/REVIEWER-START.md) · [418 實際操作與判決](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md)。

[較早完整產品與原始結果](docs/reviews/v08/README.md)。


## 獨立審查

Reviewer 先封存自己的標準與第一眼印象，操作完整工作，再評估 Skill 與來源。原始分數與失敗紀錄都保留在實際受測版本上。

| 實際受測產品 | 原始分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Atlas 414 · review 422](docs/reviews/v08/atlas-cold-422/PRODUCT-VERDICT.md) | 85/100 | Yes | No |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

固定 [Skill 416 完整套件](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 提前進行視覺構圖取捨，三份主要流程文字減少 **33.1%**。[418 獨立來源審查](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) 為 **8.70/10：安裝 Yes、主力 Yes、全面取代九套 No**。416 的普通需求產出 419 保留自己的完整來源與評估記錄。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [較早發布與原始分數](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.zh-TW.md)。


## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

獨立公開的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability) 處理 SEO、GEO 與 LLMO；[evidence-navigation-391 案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391) 保留發布與證據導覽，**24 個測試通過**。Google 最新留存回應為 **HTTP 429**；此前完成的觀察包含八筆 organic 結果，均未出現 owned 網站或 repo。[較早完整 app 發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 仍保留原始路由記錄。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
