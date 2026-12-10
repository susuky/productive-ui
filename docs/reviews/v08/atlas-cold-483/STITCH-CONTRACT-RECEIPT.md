# Stitch 官方契約讀取紀錄 — cold483

這份紀錄保留 cold483 審查 frozen Skill486 時的原始官方讀取來源。PRODUCT480 已於 2026-12-10T13:44:28.663Z 封存，以下讀取發生在其後。沒有呼叫 Stitch 外部服務。

| 契約 | 官方完整來源 | HTTP | 讀取開始 UTC | 讀取完成 UTC | 內容 |
|---|---|---:|---|---|---|
| stitch-upload | [stitch-upload](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md) | 200 | 2026-12-10T14:04:36.525Z | 2026-12-10T14:04:51.964Z | 完整、未截斷 |
| stitch-generate | [stitch-generate](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/generate-design/SKILL.md) | 200 | 2026-12-10T14:05:19.212Z | 2026-12-10T14:05:19.471Z | 完整、未截斷 |
| stitch-system | [stitch-system](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/manage-design-system/SKILL.md) | 200 | 2026-12-10T14:04:25.687Z | 2026-12-10T14:04:32.924Z | 完整、未截斷 |

完整下載文字保留於各自的 `.artifacts/atlas-cold-483/official-contracts/` 檔案，公開交付只列本紀錄與官方連結。

## 486 的具體差異

`docs/reviews/v08/skill-observations-486/candidate/references/stitch-workflow.md` 第45–48行使用 `source_type`；第58行使用 `project_id`、`context_paths`、`canvas_node_ids`。

官方 upload-to-stitch 第24行為 `projectId`、第26–29行為 `sourceType`；generate-design 第148/150行範例為 `projectId`／`contextPaths`，第219行起圖像編輯範例為 `projectId`／`canvasNodeIds`。manage-design-system 的建立與套用範例使用相同 camelCase 命名。

候選第3及56行同時要求以實際 exposed schema 為準。這裡記錄的是可直接修正的文件契約矛盾，沒有將它計成已觀察的遠端執行故障。frozen486 原文與 cold483 的獨立 verdict 保持不變。
