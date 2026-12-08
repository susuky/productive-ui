# Productive UI

**讓 coding agent 成為能自主改進產品的設計工程師。**

直接描述使用者想完成的事。Productive UI 選擇視覺方向、實作完整介面、親自操作，並在交付前找出最值得改善的地方。

適用於 Codex、Claude Code、Cursor 與其他支援 Skills 的 agent。

[操作十二個實際作品](https://susuky.github.io/productive-ui/work/) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/)

[![使用 Productive UI 製作與持續改進的實際介面](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## 安裝

使用 Node.js **22.20 以上版本**與 [Skills CLI](https://github.com/vercel-labs/skills)：

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

安裝分支包含正式 Skill 與授權；實際作品及完整審查紀錄保存在此 repo。

接著用自己的話交代需求：

> 用 $productive-ui 做一個咖啡品飲日記。我想記住豆子、風味與沖煮配方，找到值得再喝一次的組合，手機上也要好用。設計妳決定。

> 用 $productive-ui 讓這個每天使用的工具更好看、更順手。保留我原本的資料與操作。

> 這個產品已經不錯了。用 $productive-ui 自己找下一個值得做的改善，實作完成，並確認原有作品可以繼續使用。

## 從普通需求到實際可用的產品

| 產品 | 可以實際操作什麼 | 查看改進過程 |
|---|---|---|
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入自己的作品、選裱框材料、比較價格，保存完整報價。 | [原始需求與首次交付](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 帶著原始參考圖準備詢問，並在攝影師工作區安排後續聯絡。 | [原始需求與兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) · [最新改動](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [頁邊書店](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/) | 找一本書、預約到店取書，再接著完成第二筆預約。 | [取書日期、完整資料與手機前後對比](docs/reviews/v08/bookshop-date-233/HANDOFF.md) |
| [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | 在對話與完整文件間接續工作，保存或移轉整個工作區。 | [最新操作改善](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |
| [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/) | 使用自己的原稿，選印刷細節，在手機上準備完整生產報價。 | [最新前後對比](docs/reviews/v08/ordinary-evolution-214/HANDOFF.md) |

[完整作品集](https://susuky.github.io/productive-ui/work/)另有影展、志工排班、專案發布工具、圖片編輯器與日用產品改造。

## 從實際使用中自主改進

Agent 承擔視覺選擇與完整使用流程：

1. **從真正的工作出發。** 確認使用者、下一個有用的動作、完成結果，以及必須保留的作品。
2. **渲染不同方向。** 使用相同真實內容比較構圖、字體與素材。
3. **完成整條流程。** 接上實際控制項、資料、保存、恢復與下一次回來的狀態。
4. **親自使用成品。** 操作桌面、手機、長內容、放大文字與被中斷的工作。
5. **改善最費力的時刻。** 找出反覆設定、遺失上下文或多餘步驟，完成最有價值的改動，再重播相鄰操作。

Training Atlas 把進行中的訓練帶到主要位置，完整未存計畫可接續離線冷啟與原生還原。最新 320 px 改版把繼續訓練從 y293 移到 y203。Kanso 收緊可編輯空白段落、支援線上與離線別名搜尋，並在次要查詢失敗時保留正文搜尋結果。[目前前後對比](https://susuky.github.io/productive-ui/cases/) · [實際交付版本與完整證據](docs/reviews/v08/release-checks/integration-231/RESULTS.md)。

Skill 依需求載入視覺方向、字體、色彩、版面、互動、動態、可及性、設計系統、平台、圖表、圖解、前端工程與持續改進章節。[閱讀正式 Skill](skills/productive-ui/SKILL.md)。

## 獨立審查

全新 context 的 reviewer 先操作產品並封存判斷，再閱讀 Skill 與官方替代方案。每份結果都標明確切受評版本、完整原始作品、觀察到的問題與後續修正。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Stillwork 54 | 92/100 | Yes | No |
| 頁邊 17 | 96/100 | Yes | Yes |
| MANRI 21 | 90/100 | No | No |
| Morrow 4 | 93/100 | Yes | No |
| Frame Studio refinement 2 | 97.5/100 | Yes | Yes |
| Training Atlas，整合202 | 85.2/100 | Yes | No |

[第 211 輪五產品冷審](docs/reviews/v08/ordinary-cold-211/phase1-sealed.md) · [歷次評審](docs/reviews/v08/README.md) · [Atlas 冷審](docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md)。

親自操作五個完整產品後，[cold211](docs/reviews/v08/ordinary-cold-211/phase2-report.md) 願意把 Productive UI 作為這五種工作的唯一日常 UIUX Skill，移除九個重疊套件。它接受自主改進與設計新手透過迭代達到世界級的路徑；該輪五個受評產品中，兩個通過它事先固定的世界級門檻。

[完整審查紀錄](docs/reviews/v08/README.md) · [比較方法](https://susuky.github.io/productive-ui/compare/) · [原始 benchmark](https://susuky.github.io/productive-ui/arena/) · [前後對比目錄](https://susuky.github.io/productive-ui/cases/)。

## 接續既有來源

同一套流程支援[直接選取正在運作的介面](docs/studies/live-selection/README.md)、[原生圖解編輯](docs/studies/source-import/README.md)、[實際渲染的可及性檢查](skills/productive-ui/references/measure.md)、[Apple 平台指引](docs/reviews/v08/apple-guidance-29/report.md)與[真實攝影素材](docs/reviews/v08/skill-evolution-125/README.md)。

[Oil UI 參考研究](docs/reviews/v08/release-checks/integration-80/reference-study.md)保留實際操作的範例，以及用在作品中的視覺與互動觀察。

## 搜尋與 AI 可見性

公開網站包含可直接讀取的初始 HTML、安裝方式、原始證據、canonical 與社群 metadata、結構化資料及 sitemap。[公開驗證與搜尋觀察](docs/discoverability/README.md)。

這項工作也產出獨立的 [AI Discoverability](https://github.com/susuky/ai-discoverability) Skill，處理傳統 SEO、GEO 與 LLMO。已保存的 Google `productive-ui` 搜尋結果尚未達到第一名目標。

## 參與改進

提供具體任務、目前的產品或最小可重現案例，以及實際觀察到的改善。前後比較使用一致條件，保留原始結果。

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
