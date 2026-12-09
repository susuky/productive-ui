# Frozen342 完整60檔涵蓋紀錄

來源：/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-evolution-342/after/。所有原檔唯讀；可執行副本位於 reviewer 自有 .artifacts/atlas-cold-343/phase2/skill342/。

以下區分來源閱讀、資料解析與實際執行。完整60檔納入評估；沒有將未操作的原生平台列為 runtime 通過。Reference 裡連往舊評測或其他 reviewer 的頁面未追讀。

| 檔案 | 評估方式 |
| --- | --- |
| SKILL.md | 第一份讀取的342產品文件；依其工作路徑建立新的實作。 |
| LICENSE | 完整閱讀授權。 |
| agents/openai.yaml | 完整閱讀 agent 顯示設定。 |
| assets/production.css | 完整閱讀；由 A/B/C 材料實際呈現。 |
| assets/production.mjs | 完整閱讀；材料預覽中實際操作。 |
| data/HALLMARK-MIT-LICENSE.txt | 完整閱讀隨附授權。 |
| data/apple-guidance.json | 解析全部18條 focused entries，逐項語義審閱，實際查閱相關鍵盤條目。 |
| data/apple-topics.json | 解析全部166條 topic metadata、逐項索引審閱；本次實際取回 Keyboards 原文。 |
| data/apple-frameworks.json | 解析及閱讀全部6個 framework route；未在原生裝置執行。 |
| data/design-catalog.json | 解析全部30條（12style、15stack、3asset）；逐項語義審閱，實跑本地 style/stack 與外部 provider 路由。 |
| references/accessibility.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/apple-guidance.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/art-direction.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/brand-production.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/charts.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/color.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/design-systems.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/diagram-import.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/diagrams.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/editorial-diagram.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/evaluation.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/frontend-engineering.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/interaction.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/layout.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/live-design.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/measure.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/motion.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/platforms.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/publication-diagrams.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/quality-frontier.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/reference-examples.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/refinement.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/review.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/schedule-networks.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/screen-outputs.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/source-auditing.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/stitch-workflow.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| references/typography.md | 完整原文閱讀；相關工作實際使用情況見06-adoption-report。 |
| scripts/ReadPlantuml.java | 來源完整閱讀；未執行 Java/PlantUML consumer。 |
| scripts/apple-guidance.py | 實跑查詢、官方完整文章讀取及離線快取。 |
| scripts/audit-interface.mjs | 實跑 A/B、320、文字放大與後續畫面檢查。 |
| scripts/audit-page.mjs | 實跑 CLI rendered audit、axe；hook 手動重放亦使用。 |
| scripts/capture-design.mjs | 正常畫面、modal 第一失敗、第二次重現，皆有完整離線重開。 |
| scripts/design-catalog.py | 實跑本地 catalog、WinUI 原查詢/retry、Hallmark catalog/材料取得。 |
| scripts/diagram-workspace.py | 實跑 catalog 與 swimlane workspace prepare。 |
| scripts/edit-hook.py | 實跑 install、手動 PostToolUse 重放、remove 與設定保留核對。 |
| scripts/export-design-system.py | materializer 產物及獨立 master/page override 實跑。 |
| scripts/export-diagram.mjs | 來源完整閱讀；本次出版實跑使用 acquired upstream Python export 工具。 |
| scripts/live-source.mjs | 實跑 UI Accept 的來源修改、第二輪來源 API 修改與重開。 |
| scripts/material-system.py | 兩組完整意圖，各產生十檔可操作材料。 |
| scripts/measure-workspace.mjs | 量測第一輪前後幾何、內容可見範圍與 overflow。 |
| scripts/read-diagram-native.mjs | 來源完整閱讀；整體 bridge 未執行，其動態選埠不符合本次固定 ports 約束。 |
| scripts/read-diagram.py | 實跑指定 drawio page source-only review；保留 exit3/native-svg-required 的原始結果。 |
| scripts/read-editorial-diagram.mjs | 實跑公共 measureEditorial，讀取真實 SVG 的節點、邊、DOM 原文與幾何。 |
| scripts/schedule-drawio.py | 兩輪真正 duration 修改，原生自訂資料、幾何與其他頁完整核對。 |
| scripts/select-design.mjs | 實跑畫面選取、Parent、兩個 variant 預覽、Accept。 |
| scripts/svelte-source.mjs | 來源完整閱讀；未執行 Svelte compiler/runtime。 |
| scripts/text-enlargement.mjs | 實跑兩種從正常 baseline 獨立開始的 text200 模式與量測。 |
| scripts/text-enlargement.test.mjs | 來源完整閱讀；本次以新內容的實際 UI 操作驗證 helper，未另外重跑此測試檔。 |
| scripts/watch-interface.mjs | 來源完整閱讀；未啟動長期 watcher。 |

共60檔：10個入口/資產/資料/授權檔、28份reference、22個script。自行產生的 __pycache__ 與 runtime/dependency 檔案不屬凍結材料。

## 官方比較範圍

九套 repository 均由官方 GitHub default branch 取得完整 snapshot，保留 source-info.json。閱讀各 README 與直接相關主 SKILL；Modern CLI、UIUX CLI、Impeccable engine、Hallmark provider、Diagram publication 工具另有實際執行。Jakub 的互動/動態、Taste 的品牌製作、Apple 的主指南、Stitch 的核心設計/擷取/上傳/React 流程以原文比較，不宣稱全套競品 runtime 實測。
