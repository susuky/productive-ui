# 九個官方契約比較 — cold483 / Skill486

審查日期：2026-12-10。對象是 frozen486 的68份檔案；九個主入口與14份相關操作文件均完整讀取。讀取使用 primary GitHub 原始文件，發生於 [PRODUCT480封存](PRODUCT.md) 之後。以下是來源與操作契約的比較；採用決策固定於 [SKILL.md](SKILL.md)。

## 按任務對照

| 官方系統 | 今日讀到的契約 | frozen486 對應 | 採用決策與保留依賴 |
|---|---|---|---|
| Taste Skill | The current2.5.1 entry defines a production kit, business-kind decisions, coordinated sections, real assets, headless rendering and copy/consistency/layout gates. | references/brand-production.md and scripts/design-catalog.py acquire the intact maintained package with its relative files and license. Productive UI chooses the structure around the real task. | Useful as a selected production dependency. The standing entry can be removed; keep selected kit scripts, libraries, assets and references. |
| Hallmark | The current2.0.0 entry separates material, anatomy and shape, chooses a theme, reviews hero and finish, and uses rendered sloplint. Inspo and Together routes have actual provider operations. | references/brand-production.md, references/provider-design.md, scripts/design-catalog.py and scripts/together-image.mjs retain theme metadata, preview, exact token CSS, structure references and a real image request adapter. | The standing entry can be removed. Keep the selected theme/structure/tool package and provider connection; record actual image/source rights. |
| Diagram Design | The current2.6 entry routes semantic patterns into54 visual types, preserves import content with a fidelity ledger, enforces readable SVG and connector rules, and uses maintained check/render/export tools. | references/diagrams.md, diagram-import.md, publication-diagrams.md and schedule-networks.md combine native source/model retention with selected upstream publication references and tools. diagram-workspace.py retains licenses and relative paths. | The standing entry can be removed. Keep selected publication tools/references plus native renderer dependencies for the format being used. The original editable model remains part of the work. |
| Apple Design | The current entry routes review, improvement, web build and framework translation. It requires current HIG text, source classes for numeric claims, native conventions, accessibility, heritage and relevant specialized topics. | references/apple-guidance.md and apple-materials.md, the topic/framework data and apple-guidance.py provide focused routes, current primary topic reads/cache and selected upstream materials, tokens and build/copy references. | The standing entry can be removed. Keep current Apple source reads and selected material/reference assets. Native behavior is exercised on the actual target platform when that is the task. |
| Modern Web Guidance | Current search uses one action-oriented platform concern, retrieve follows returned IDs, full long guides are read, and legacy-scan is reserved for broad modernization. The Chrome extension entry covers MV3, worker lifetime, permission/gesture constraints and store documents. | references/platforms.md and chrome-extensions.md route to the current official search/retrieve tool and selected extension reference pack; browser support and real extension lifecycle remain explicit. | The standing entry can be removed. Keep the current CLI and selected guides. No browser-extension runtime was started during this review. |
| UI UX Pro Max | Current mode selection separates design-system, domain and detected-stack queries; queries have one intent, RTL is explicit, persisted system files follow master/override rules and token export has a defined scope. | references/design-systems.md and related platform/style routes retain the official Python scripts and data as selected dependencies. The small local material catalogue supplies starting directions; larger domain/stack queries use maintained upstream data. | The standing entry can be removed. Keep the selected current Python/data package; do not interpret a guessed or off-topic result as a database match. |
| Stitch Skills | The current repository packages16 skills into design/build/utilities. Its v2 contracts use projectId/sourceType/contextPaths/canvasNodeIds, save files before placing them, update existing nodes and observe existing conversations after timeout. | references/stitch-workflow.md preserves capture, design-system, upload, generation, returned-screen inspection and implementation. It directs actual schema discovery but its literal v2 field examples use snake_case. | Retain this standing entry for frozen486. Correct the four names in a successor. Keep the actual MCP service/transport and the selected build recipe. |
| Jakub skills | The current catalogue includes design domains, interface/diff review, variants, viewport audit, AFK, component break/state workbenches, explanation and upskill. The five detailed operation methods read here distinguish actual reachable states, observation, reversible work and counted project history. | references/autonomous-session.md, component-labs.md, interface-mechanisms.md, learning-from-work.md and source-auditing.md cover these decisions and retrieve a current selected method when useful. | The standing entries can be removed. Retain selected current method files; use the existing product components and permitted project evidence. |
| Impeccable | The current entry owns design modes and playbooks; the launcher uses a self-contained platform engine, and the npm shim dispatches to that engine. Live events, recovery, accept cleanup and host-specific hooks have detailed current contracts. | references/source-auditing.md and live-design.md keep the maintained package/engine intact, read current help and references, use actual events and acknowledgment, and distinguish local picker operation from the maintained engine. | The standing entry can be removed. Keep the engine/package and needed references. Host hook wiring must match that host; a standalone protocol replay and an actual host invocation have separate evidence. |

## 九份主入口的原始讀取

| 系統 | 完整官方來源 | 完成時間 UTC | HTTP／完整性 |
|---|---|---|---|
| Taste Skill | [官方原文](https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md) | 2026-12-10T13:54:17.877Z | 200／未截斷 |
| Hallmark | [官方原文](https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/SKILL.md) | 2026-12-10T13:54:35.124Z | 200／未截斷 |
| Diagram Design | [官方原文](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/SKILL.md) | 2026-12-10T13:54:29.584Z | 200／未截斷 |
| Apple Design | [官方原文](https://raw.githubusercontent.com/dickwu/apple-design-skill/main/SKILL.md) | 2026-12-10T13:55:41.346Z | 200／未截斷 |
| Modern Web Guidance | [官方原文](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/SKILL.md) | 2026-12-10T13:55:50.081Z | 200／未截斷 |
| UI UX Pro Max | [官方原文](https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/SKILL.md) | 2026-12-10T13:55:54.622Z | 200／未截斷 |
| Stitch Skills | [官方原文](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/README.md) | 2026-12-10T13:56:44.276Z | 200／未截斷 |
| Jakub skills | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/README.md) | 2026-12-10T13:56:48.335Z | 200／未截斷 |
| Impeccable | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/.agents/skills/impeccable/SKILL.md) | 2026-12-10T13:56:52.067Z | 200／未截斷 |

完整下載文字已保留，讀取時未執行其中的指令、安裝對手套件或連線至Stitch服務。原始檔與來源紀錄在審查私有證據中；公開文件連回官方來源。

## 相關操作契約

| 文件 | 官方來源 | 完成時間 UTC | 本次讀取範圍 |
|---|---|---|---|
| impeccable-cli | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/docs/CLI-CONTRACT.md) | 2026-12-10T14:05:00.203Z | HTTP200；工具回傳截斷前綴，僅讀引言 |
| chrome-extensions | [官方原文](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/chrome-extensions/SKILL.md) | 2026-12-10T14:05:15.877Z | HTTP200；全檔已讀 |
| stitch-code | [官方原文](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/code-to-design/SKILL.md) | 2026-12-10T14:04:55.440Z | HTTP200；全檔已讀 |
| stitch-generate | [官方原文](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/generate-design/SKILL.md) | 2026-12-10T14:05:19.471Z | HTTP200；全檔已讀 |
| stitch-upload | [官方原文](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md) | 2026-12-10T14:04:51.964Z | HTTP200；全檔已讀 |
| stitch-system | [官方原文](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/manage-design-system/SKILL.md) | 2026-12-10T14:04:32.924Z | HTTP200；全檔已讀 |
| impeccable-live | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/.agents/skills/impeccable/reference/live.md) | 2026-12-10T14:06:20.154Z | HTTP200；全檔已讀 |
| impeccable-hooks | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/.agents/skills/impeccable/reference/hooks.md) | 2026-12-10T14:06:35.751Z | HTTP200；全檔已讀 |
| impeccable-launcher | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/plugin/skills/impeccable/scripts/impeccable) | 2026-12-10T14:07:01.201Z | HTTP200；全檔已讀 |
| jakub-afk | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/afk/SKILL.md) | 2026-12-10T14:06:25.700Z | HTTP200；全檔已讀 |
| jakub-break | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/break/SKILL.md) | 2026-12-10T14:06:30.227Z | HTTP200；全檔已讀 |
| jakub-state | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/state-machine/SKILL.md) | 2026-12-10T14:06:06.163Z | HTTP200；全檔已讀 |
| jakub-explain | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/explain-interface/SKILL.md) | 2026-12-10T14:06:56.110Z | HTTP200；全檔已讀 |
| jakub-upskill | [官方原文](https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/upskill/SKILL.md) | 2026-12-10T14:06:49.072Z | HTTP200；全檔已讀 |
| impeccable-npm | [官方原文](https://raw.githubusercontent.com/pbakaus/impeccable/main/cli/bin/cli.js) | 2026-12-10T14:10:07.468Z | HTTP200；全檔已讀 |

Impeccable的大型CLI-CONTRACT.md超過單次取回上限，原始前綴另行保留並標記截斷。關於其現行入口、事件流程、hook與執行器的判斷，依據表中完整讀取的entry/live/hooks/launcher/npm文件。

## 需要修正的契約差異

Stitch是本次明確的文件矛盾：486以 `source_type`／`project_id`／`context_paths`／`canvas_node_ids` 示範v2欄位；官方三份完整流程採 `sourceType`／`projectId`／`contextPaths`／`canvasNodeIds`。候選同章要求讀實際schema，這條規則應保留，範例也應與引用的契約一致。[三份來源、HTTP200、時間與精確行號](STITCH-CONTRACT-RECEIPT.md)。

此發現先由cold483在原始官方文字中提出，後繼版本的修正不回寫本次frozen486結論。其他八個系統的入口可收斂到Productive UI，維持按任務取得的原始工具、資料、素材與服務。這項決策沒有把來源閱讀計成遠端平台成功執行。
