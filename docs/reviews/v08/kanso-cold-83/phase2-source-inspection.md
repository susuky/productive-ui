# Phase 2 來源閱讀範圍

Reviewer：kanso-cold-83。Phase 1 封存時間：2026-12-06T15:05:37.975Z。

## 審查順序

1. 在產品盲測完成並封存 89/100、daily-use yes、world-class no 後，才開始閱讀 Productive UI 技能與官方對手。
2. 沒有閱讀其他輪的 docs/reviews、其他 reviewer 的報告或舊分數；沒有讀 Kanso UI implementation source 來形成 Phase 1 判斷。
3. Phase 2 以技能、相關 reference、檔案路徑、兩個唯讀 CLI 操作和九個官方 repo 為資料。
4. 本輪未生成九套競品的相同產品，也沒有模型比較或實際安裝／卸載其他技能。

## Productive UI

本輪保存的本地資料在 evidence/v08/kanso-cold-83/phase2-local-sources/。

| 文件 | 閱讀方式與用途 |
|---|---|
| SKILL.md | 144 行主技能全文；分段補讀截斷輸出。確認責任分配、首次交付的自主產品 pass、真實資料、native persistence、冷評審與驗收方法。 |
| references/refinement.md | 全文。確認既有成熟產品的觀察、假設、決策、修改與相同工作重播。 |
| references/quality-frontier.md | 全文。確認完整工作、外部參考、持續改進與交付判準。沒有執行其中的模型比較流程。 |
| references/interaction.md | 1–108 行，另看結構索引。確認 Undo/Redo、原生 clipboard、focus、完整使用者文字、選取與儲存。 |
| references/art-direction.md | 構圖、工作物件、phone detail、long title、最後 acceptance 等相關段落；全文快照保留。 |
| references/platforms.md | 1–39 行與全檔結構。確認實際平台與 Modern Web Guidance 按需查詢。 |
| references/apple-guidance.md | 全文。確認官方 source、即時讀取、框架邊界與可操作的 review actions。 |
| references/stitch-workflow.md | 全文。確認原生產品狀態 capture、服務 v1/v2、variant 與回到 source 的工作。 |
| references/brand-production.md | 全文。確認 catalog、資產、tokens 與真正的作用流程。 |
| references/diagram-import.md | 1–42、56–150 行。確認官方 consumer、原文／關係保留、coverage、出版交付與原生重播。 |
| references/editorial-diagram.md | 全文。確認任意 HTML/SVG 的原始 mapping 與幾何、rendered review。 |
| references/live-design.md | 1–34、71–142 行。確認 picker、explicit source edits、Accept、重載與資料保留。 |
| references/design-systems.md | 11–30、58–92 行。確認小型 durable context、DTCG、原始 component／Figma 決策回到程式。 |
| references/measure.md | 已保存快照與閱讀結構；本文驗證結論使用自己的 Phase 1 實際量測。 |

另以 rg --files 查看 skills/productive-ui 的實際 script/reference/data 檔案路徑。沒有為讀文件執行安裝指令、改原始 Kanso 或改 Productive UI 的技能。

### 兩個實際唯讀 CLI 操作

- Apple：python3 skills/productive-ui/scripts/apple-guidance.py --id keyboard-layout-guide --read --format json
- Catalog：python3 skills/productive-ui/scripts/design-catalog.py search ceramics warm shop --kind style

兩者 exit 0；Apple 即時來源 HTTP 200。完整 stdout、stderr 與命令在 evidence/v08/kanso-cold-83/phase2-executable-probes.json 及對應文字檔。

## 九個官方 repo

九份 README 皆實際 HTTP 200 保存。核心入口為下面實際 URL。所列區段為本輪用來形成判斷的讀取範圍；完整取得文件也保留在 phase2-official-sources/。

| 官方 repo | 核心入口 | 閱讀範圍 |
|---|---|---|
| googlechrome/modern-web-guidance | skills/modern-web-guidance/SKILL.md | 全文 83 行；README 平台定位、查詢與檢索、範圍。 |
| google-labs-code/stitch-skills | plugins/stitch-utilities/skills/stitch-loop/SKILL.md | 12–135 行；README design/build/utilities 與實際子技能路徑。 |
| jakubkrehel/skills | skills/afk/SKILL.md | 全文 140 行；README 全套技能與分工。 |
| Leonxlnx/taste-skill | skills/taste-skill/SKILL.md | 22–83、158–210、260–323 行；README 流程、工具、適用網站、實際 GitHub 目錄。 |
| pbakaus/impeccable | .agents/skills/impeccable/SKILL.md | 全文 88 行；中途截斷的 8–21 行另補讀。README command、detector、live、context。 |
| nextlevelbuilder/ui-ux-pro-max-skill | .claude/skills/ui-ux-pro-max/SKILL.md | 1–90、224–243 行；README catalog／design-system 產生、查詢。 |
| Nutlope/hallmark | skills/hallmark/SKILL.md | 全文 154 行；README themes、build、redesign、rendered check。 |
| cathrynlavery/diagram-design | skills/diagram-design/SKILL.md | 9–83、265–308、337–393 行；README 型別、品牌、語意、匯入／輸出與產品結構。 |
| dickwu/apple-design-skill | SKILL.md | 121–176、382–425 行；README references、適用框架與 review format。 |

每個 repo 的主來源 URL 形式為 https://github.com/owner/repo 。取得的 README 與核心入口來自同一 repo 的 raw.githubusercontent.com/main 路徑。HTTP、URL、時間、實際路徑與字元數保存在 README manifest、core-skill-manifest，以及 Taste followup；沒有新增 hash 或 checksum。

## 保留的失敗與修正

- GitHub recursive tree API 九次 403 rate limit：保留各 repo 的 skill-paths.json；接著由官方 README 與 GitHub 頁面查實入口。
- Taste 首次路徑 skills/design-taste-frontend/SKILL.md 是 404；官方 GitHub 顯示 skills/taste-skill，補讀後 HTTP 200。首次失敗仍在 core-skill-manifest.json。
- Web 搜尋工具直接開 raw 核心來源時回報 inaccessible；remote workspace 的實際 raw fetch 成功，使用已保存內容完成閱讀。
- WebCodex request cold83-phase2-local-specialist-routes-b 曾 connection timeout，task_get 顯示無新 job／pending process，再以同一 request_id 取得 process 6a8489d52b944d4abf9e350f9105bc58 的 completed exit 0 結果。
- 來源讀取的大型輸出曾截斷；先讀同一 process 的剩餘 cursor，再定向讀所需來源區段。沒有重新跑未知狀態的瀏覽器工作。

## 判斷來源

- 產品可用性、分數與世界級結果：phase1-frozen-verdict 與原始 native／UI 證據。
- 技能中的明確流程與能力：本地來源快照、官方來源文件及兩個實際 CLI 操作。
- 我會如何選擇技能、哪些問題優先改善：reviewer 的採用判斷與設計判斷，列在 Phase 2 主報告。
