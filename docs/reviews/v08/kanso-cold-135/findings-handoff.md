# Findings handoff — frozen cold review 135

Phase 1 stays **92/100**, daily-use **Yes**, world-class **No**. This handoff packages existing evidence for the next independent implementation task. The score, rubric, original deductions, raw artifacts, and failed harness attempts remain unchanged.

## Before evidence and geometry

| Finding | Before screenshots | Existing measured / observed geometry |
|---|---|---|
| D01 — long-title navigation density (-3 total) | [04 populated workspace](../../../../evidence/v08/kanso-cold-135/04-populated-workspace.png); [32 full-width collection](../../../../evidence/v08/kanso-cold-135/32-online-c-parent-collection.png) | 1440×960. Visually read screenshot coordinates: sidebar x≈0–264; narrow list x≈264–542; four note rows y≈148–812, with list content visible to≈918. These coordinates are screenshot estimates, not a fresh DOM measurement. Expanded nested branch extends below sidebar view and other notebooks are below it. |
| D02 — long-title first-screen cost (-1) | [14 narrow editor 200%](../../../../evidence/v08/kanso-cold-135/14-narrow-editor-200.png); [14 short editor 200%](../../../../evidence/v08/kanso-cold-135/14-short-editor-200.png) | At320×568: title x17/y94.59375/w279/h829.203125; body starts y951.796875. At390×480: title x19.5/y65/w344/h529.765625; body starts y622.765625. Title computed font28.8→57.6px, body17→34px. Full title/body remain available through scrolling. |
| D03 — short-screen clipped interface text (-2) | [15 newly mounted editor 200%](../../../../evidence/v08/kanso-cold-135/15-short-remounted-editor-200.png); [27 menu top](../../../../evidence/v08/kanso-cold-135/27-short-menu-200-final.png); [28 menu bottom](../../../../evidence/v08/kanso-cold-135/28-short-menu-200-bottom.png) | At390×480: breadcrumb button x48/y4/w194/h84; its text span x73/y7/w167/h78, computed13→26px. The last wrapped line clips. Offline-status variant narrows button to170 and span to143. Menu clientHeight356/scrollHeight830. After native scrolling the last control is x172/y370.9375/w208/h53.09375; fixed bottom navigation starts at≈410 in the screenshot and overlaps its lower presentation. Menu reaches the final command. |
| D04 — parent collection scope differs offline (-2) | [04 online four rows](../../../../evidence/v08/kanso-cold-135/04-populated-workspace.png); [23 cold-offline two rows](../../../../evidence/v08/kanso-cold-135/23-cold-offline-first-open.png); [32 reimported online four rows](../../../../evidence/v08/kanso-cold-135/32-online-c-parent-collection.png) | Same notebook identity; online list includes descendants, cold-offline list shows direct notes only. The raw manifest preserves all four records/hierarchy. Offline search and tree still reach the nested notes. |

Full computed rows, original selectors, fonts, ratios, boxes, and method labels are preserved in [finding-geometry.json](../../../../evidence/v08/kanso-cold-135/finding-geometry.json). The full 14/15/27 metric files retain all measured rows; no new browser run was performed for this handoff.

## D04 complete identities and collection order

Parent notebook **港灣夜行研究**: `cc3bd997-55bd-45fe-a580-b4f267ac2780`.

Nested notebook **現場原始記錄**: `ab1b0a17-1333-4900-acaa-c95559f51432`; parent_id is the notebook above.

| Online row order | Workload ID | Complete native note ID | Membership |
|---:|---|---|---|
| 1 | w10 | `b923de5d-417c-4126-b234-e23047f1cc14` | Direct parent note; present offline. |
| 2 | w03 | `7440461a-6c4a-4ece-b724-5613f9306ccc` | Nested notebook, child page of w02; absent from offline parent collection. |
| 3 | w02 | `f5a3fa7a-d91f-47e2-be17-c229bce5ec1f` | Nested notebook; absent from offline parent collection. |
| 4 | w01 | `17d65877-c9e0-4349-aac4-328cd856c2e4` | Direct parent note; present offline. |

Cold-offline order is **w10, w01**. Fresh online C after importing the actual offline output returns **w10, w03, w02, w01**.

[Finding IDs and complete fixture](../../../../evidence/v08/kanso-cold-135/finding-native-ids-and-full-fixture.json) embeds the complete parent/child notebook records, every raw field of these four note records, the complete original ten-note workload, and the frozen score. [Original workload](../../../../evidence/v08/kanso-cold-135/original-workload.json) is the pre-navigation source.

## Complete long-title fixture

The strings below are the actual titles used, without shortened replacements. Their complete original note texts, revisions, offline paragraph, intended relationships, and notebook assignments are in the source JSON.

| Workload ID | Native note ID | Complete title | Original text length |
|---|---|---|---:|
| w01 | 17d65877-c9e0-4349-aac4-328cd856c2e4 | 港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接 | 2582 |
| w02 | f5a3fa7a-d91f-47e2-be17-c229bce5ec1f | 訪談紀錄 04｜夜班麵包師 Mara 的回家路：最後一班公車、等人的位置與雨天的三次繞路 | 295 |
| w03 | 7440461a-6c4a-4ece-b724-5613f9306ccc | 雨天路線與清潔車｜排水溝、溼滑石板、嬰兒車的輪距與 05:45 市場側門交接清單 | 217 |
| w04 | 4909cd8b-a59f-418a-8698-209b935a82ff | 試辦 A／市場門口詢問點：桌面朝向、短句招呼、輪值安排與不必說明理由的離開選項 | 220 |
| w05 | 7b029a27-db93-4160-b8e5-d31dd2ac0963 | 試辦 B／斜向座位的小型實驗：港景、來路與自行車道之間如何分配注意力 | 184 |
| w06 | 9caa5b3d-8ed7-44e6-ab8c-a8b5e947ccdb | 決策日誌 07｜把北側燈柱採購延後兩週，改用路徑辨識試辦作為預算配置依據 | 211 |
| w07 | 987d7c02-4943-4c58-8ec8-77a45aec672a | 觀察編碼手冊 v1｜主動、被迫與迷路停留的判讀例，以及記錄者不同意時如何保留證據 | 247 |
| w08 | 75ade102-c6c2-4680-9537-20241b664b35 | 給下一班研究者的交接信｜資料命名、尚未解答的問題、刪除申請與一張不能遺失的現場圖 | 222 |
| w09 | 75a691e5-529b-475c-bf11-3e52985a0729 | Meeting brief / 会議メモ｜Friday review: choose two changes, assign owners, preserve dissent and next dates | 389 |
| w10 | b923de5d-417c-4126-b234-e23047f1cc14 | 圖像索引｜市場轉角示意與兩週試辦時段圖，供會議快速對照與離線現場閱讀 | 157 |

## Native archives for reproduction

All files reside at `evidence/v08/kanso-cold-135/`, with extracted directories of the same stem:

- [native-export-a.zip](../../../../evidence/v08/kanso-cold-135/native-export-a.zip): original online state.
- [native-export-b.zip](../../../../evidence/v08/kanso-cold-135/native-export-b.zip): fresh online native import/export of A.
- [native-before-offline.zip](../../../../evidence/v08/kanso-cold-135/native-before-offline.zip): original state after native full-workspace offline preparation.
- [native-offline-output.zip](../../../../evidence/v08/kanso-cold-135/native-offline-output.zip): actual native export after fresh browser/server-offline read, edit, Save, and Reload.
- [native-offline-reimport-c.zip](../../../../evidence/v08/kanso-cold-135/native-offline-reimport-c.zip): fresh online native import/export of that actual offline output.

Every archive retains the full raw workspace manifest, ten note Markdown files, ten document binaries, sixteen native version binaries, and two actual attachments. The two expected physical attachment-path changes are recorded in raw comparisons and explained through stable native attachment IDs. All note fields, original version binaries, and attachment bytes survive. No data field is excluded.

The offline paragraph exists in the actual current-document binary and full native content of the offline and C archives. The source fixture and all full before/after text states remain. Use the native archive appropriate to the desired before state; do not replace the workload with short sentinel text.

## Closure and review boundary

All A/B/C runtimes and all owned browsers were closed before this handoff was packaged. The shared19544 service remains running. Phase1 did not inspect implementation or change product files. The report and raw evidence stay frozen; any later fixes and verification belong to the next task.

One packaging-only connector input exceeded the write_stdin length limit. It was rejected before execution; the same packaging code was saved as a file and then executed through the existing driver. H06 is appended to the operation log with zero product deduction.
