# AI Discoverability — independent cold source and evidence review

**Decision: Adopt. Material delivery blockers observed: 0.**

This review was performed by a fresh agent with no parent conversation context. Its task was read-only inspection of the public repository and retained execution evidence. It executed **0 new runtimes/tests** and made **0 new search or AI-citation observations**.

Reviewed repository: [susuky/ai-discoverability](https://github.com/susuky/ai-discoverability). Root observed main at commit [d6bd2c470ce149d4f39b09c2673136e175937362](https://github.com/susuky/ai-discoverability/commit/d6bd2c470ce149d4f39b09c2673136e175937362). The following is the reviewer's original conclusion and evidence scope.

## 獨立原始碼與證據評閱

**採用。** 我會將 AI Discoverability 作為 coding agent 執行「網站與 repository 檢查 → 具體修改 → 發布核對 → 搜尋／引用量測」的工作流程。此次閱讀範圍內，**沒有發現會阻止新手開始操作的重大指令錯誤，也沒有需要在交付前修正的實質阻斷問題。**

評閱對象為 `susuky/ai-discoverability` 的 `main`，由主代理確認對應 commit `d6bd2c470ce149d4f39b09c2673136e175937362`。本輪新增 runtime 執行 **0 次**，新增搜尋／引用觀察 **0 次**；下列執行結果來自逐項閱讀 repository 已保存的原始報告。

### 1. 安裝與使用已具體到可以開始工作

[README.md](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/README.md) 提供 Node.js 條件、完整 Skills CLI 安裝命令、一般任務提示詞、精確排名目標範例，以及 Python 稽核器的完整 before／after 命令、參數和 exit code 語意。我另外閱讀了 `audit.py` 的命令列入口；README 使用的參數均有對應實作，輸出目錄也會建立。

[SKILL.md](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/skills/ai-discoverability/SKILL.md) 指示 agent 自行解析安裝位置、專案路由、部署方式與授權範圍，並只在缺少下一步必要資訊時詢問使用者。對新手最有用的細節已包含在內：本機預覽與正式 canonical 的處理、發布後重新取得實際回應、保留失敗觀察，以及安裝資料缺漏時記錄具體未完成任務。

既有的[公開安裝紀錄](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/examples/public-install/result.json) 保存了實際 Skills CLI 命令、exit 0、3.151 秒與七個檔案清單；其適用範圍是首次公開版本的安裝。

### 2. 已執行證據與文件主張相符

| 證據組 | 本輪直接閱讀的資料與結果 | 實際支持的結論 |
|---|---|---|
| Controlled fixture | before／after 原始 JSON、comparison：2 error、4 fix、4 review → 0 findings；3 個被抓取 URL → 2 個有效頁面 | 稽核器能記錄指定 HTTP、metadata、JSON-LD 與連結缺陷的修復 |
| Independent novice run | freeze record、FIRST-OUTPUT、before／after audits、桌機／手機 observations：353.161885 秒；9 findings → 4 review；手機 layout 980 → 390 CSS px；主要動作 17 → 44 px | fresh-context coding agent 完成有用的技術與介面修改，並保留缺少 package／command 的安裝任務 |
| Product studies 436 | 六組 before／after 原始 HTTP captures 全部 `truncated: false`；兩個新路由 404 → 200；sitemap 26 → 28；三份明示 sitemap 的一頁 audit 均 HTTP 200、列入 sitemap、0 findings | 原始產品證據已發布為可讀取、具 metadata 與直接來源連結的正式頁面 |

對應來源：

- [Fixture benchmark](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/examples/fixture-benchmark/README.md)，及同目錄 `before.json`、`after.json`、`comparison.json`。
- [Novice run](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/examples/novice-run/cold-20261204/README.md)，及 `FIRST-OUTPUT.md`、`evidence/phase1-frozen.json`、前後 audit 和 browser observation JSON。
- [Product studies 436](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/examples/productive-ui/product-studies-436/README.md)，及 `before/http.json`、`after/http.json`、`comparison.json`、兩輪 audit execution 紀錄與三份 `*-sitemap-audit.json`。

兩個細節增加了證據可信度：novice run 保留四個 review findings 與未完成的安裝任務；436 案例保留未自動發現專案 sitemap 的首輪結果，再記錄明示 `--sitemap` 的第二輪。文件也正確交代兩個先前 404 是尚未存在的新路由。

### 3. SEO／GEO／LLMO 的主張有明確驗收方法

[measurement.md](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/skills/ai-discoverability/references/measurement.md) 對 organic rank 固定 engine、surface、query、locale、session、target matching rule 與 inspected count；對 AI citation 保存 prompt、answer、cited URL、claim support 與重複試驗分母。這些指令足以讓後續結果被重新檢視。

[providers.md](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/skills/ai-discoverability/references/providers.md) 與 [sources.md](https://github.com/susuky/ai-discoverability/blob/d6bd2c470ce149d4f39b09c2673136e175937362/skills/ai-discoverability/references/sources.md) 記錄研究日期、官方來源與即時工作時更新文件的要求。搜尋抓取、使用者取用、訓練偏好和 IndexNow 回執有各自的操作與記錄欄位；`llms.txt` 採用特定使用者／agent 工作任務的驗證方法。

本輪對 provider 部分的判讀範圍是上述 repository 指令與來源設計。

### 4. 外部成效的實際狀態

README 與 436 案例保留的 Google 狀態為：最後完成的 `productive-ui` 未加引號搜尋頁有八個 organic entries，目標站點與 repository 未出現；後續 challenge 紀錄維持 blocked。**Google 第一名目標仍未達成；AI answer citations 維持 unobserved。**

目前可採用的核心價值很具體：它把網站存取、產品身分、實際讀者任務、原創證據、正式發布與固定量測協定串成可以操作的流程。此次採用判斷來自上述現行指令與保存的執行證據，沒有沿用其他產品或先前評閱的分數。
