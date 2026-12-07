# Kanso evolution 212 — complete native preservation

## Untouched inputs and comparison scope

Both original native ZIPs are retained byte-for-byte. `native-input-provenance.json` records a direct byte comparison with sealed209:

| Use | Complete input | Original | Bytes |
|---|---|---|---:|
| Matched visual/F1 | `evidence/v08/kanso-evolution-212/001-input-merged-native.zip` | `evidence/v08/kanso-cold-209/009-imported-merged-native.zip` | 215,263 |
| Draft/cold/edit/restore | `evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip` | `evidence/v08/kanso-cold-209/030-offline-with-unsaved-draft-native.zip` | 232,062 |

Every native `workspace.json` is compared recursively across all fields and array positions. Each binary/member is compared directly by bytes, with physical attachment paths matched by unchanged attachment ID. Full ZIPs, full workspace JSON, complete recursive differences, every member's byte result and complete derived-Markdown diffs are retained. No fields are removed before comparison and no source backup is rewritten.

The visual input contains 10 notes, 5 notebooks, 7 attachments, 18 versions, 3 links and 19 aliases. The draft input contains 12 notes, 6 notebooks, 10 attachments, 18 versions, 3 links, 20 aliases and one unfinished capture. Both also contain complete workspace, settings, agent, courses, personalTasks, graphDismissals, notionImports and htmlAssets fields. Native object counts for every stage are in `final-native-stage-summary.json`.

## Final-entry replay stages

| Stage | Native result ZIP | Compared with | Full JSON differences | Original non-JSON members / byte-identical / missing |
|---|---|---|---:|---|
| 049 | `049-final-matched-native.zip` | 001 input | 9 | 45 / 41 / 0 |
| 050 | `050-final-online-native.zip` | 019 input | 22 | 53 / 45 / 0 |
| 057 | `057-final-offline-next-save-native.zip` | 019 input | 25 | 53 / 43 / 0 |
| 059 | `059-final-reconnected-native.zip` | 019 input | 26 | 53 / 43 / 0 |
| 060 | `060-final-restored-native.zip` | 057 offline backup | 12 | 54 / 48 / 0 |
| 062 | `062-final-restored-next-save-native.zip` | 060 restored backup | 5 | 54 / 52 / 0 |

Member counts above exclude the separately compared `workspace.json`. Added version files from real saves are reported separately in the complete member reports.

## Every changed category explained

Matched visual stage 049 changes only seven physical attachment paths, export time and source origin. All native titles, complete bodies, note order, metadata, links, aliases and relationships remain identical. Four derived Markdown files update attachment link paths; their complete diffs are in `049-all-derived-markdown-diffs.patch`.

The draft input's offline-created note at index 11 is normalized during native import with six defaults: `icon`, `list_created_at`, `parentPageId`, `parent_page_id`, `position`, `trashed_by_parent`. Each exact before/after value is retained in the recursive differences. These defaults do not change authored text or relationships. Ten attachment storage paths, source origin and export timestamp change with the private runtime location.

Stage 050 appends one authored block to the river-workshop note using keyboard input, Undo/Redo and Save. Its two modification timestamps, native version entry, YJS document and Markdown export change accordingly. Stage 057 adds the offline continuation block to the original interview note, its timestamps, YJS document and Markdown. Stage 059 adds the synced version produced after reconnection. Every original version binary remains unchanged. Six other Markdown files differ only in their physical attachment links.

The independent empty restore, 057 → 060, has exactly twelve JSON differences: ten attachment storage paths, `exported_at` and `sourceOrigins[0]`. All other fields and array order match exactly. All native document binaries, version binaries, original attachment bytes and pending draft bytes match exactly. Its six changed Markdown members contain only attachment-path rewrites; complete diffs are in `060-all-derived-markdown-diffs.patch`. Stage 062 then appends a new meaningful interview paragraph through normal keyboard editing and Save/reload. Its five JSON differences are that block, two modification timestamps, new version and export time; only that note's YJS document and Markdown change, with one additional version binary.

## Original media and unfinished work

The original course-plan image was first opened after whole-browser/server shutdown and offline-before-first-navigation. The browser decoded the original 1000×700 image, and the original 309-byte `material-budget.csv` was downloaded through its native control. `055-final-unprimed-image.json`, `055-final-unprimed-original-image.png` and `055-final-original-download.json` record these operations; `055-final-original-budget.csv` is the exact downloaded file.

The pending capture key is `quick-capture:96ce3206-8889-4358-a210-3514c8e3a317`. Its full text is:

> 還沒整理完的想法
> 下週想改成先安排十分鐘的物件故事，再讓居民選工位。等我查完場地時間再決定。

Its destination remains `48ef74bb-8a97-42b5-abcb-770653660b8b`; original capture time, empty title and URL, file name, MIME type, lastModified and file order are unchanged. The file `original-unsaved-draft-attachment.txt` remains exactly 86 bytes. The draft metadata and complete file bytes are identical in every compared stage. `063-final-restored-unsaved-draft.png` shows the restored unfinished draft in the native capture dialog. It was kept unfinished throughout the replay.

## Evidence map

- All-object stage summary: `final-native-stage-summary.json`; full stage details: `final-all-native-comparisons.json`.
- Recursive before/after values: `049/050/057/059/062-full-recursive-diff.json` and `060-final-restore-full-recursive-diff.json`.
- All original members: `049/050/057/059/062-all-native-files.json` and `060-final-restore-all-native-files.json`.
- Full derived exports: `049/050/057/059/060/062-all-derived-markdown-diffs.patch`.
- Online keyboard and Save/reload: `048-final-keyboard-undo-redo.json`, `050-final-online-reload.json`.
- Whole-close and offline first navigation: `053-final-*`; cold first-note traces: `054-final-*`.
- Offline continuation: `056-final-offline-save.json`; reconnect/reload: `058-final-reconnect-reload.json`.
- Empty restoration: `060-final-empty-restore.json`, `060-final-restored-text.json`; new save after restoration: `061-final-restored-next-save.json`.

All evidence paths in this report are under `/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-212`, except the explicitly named original sealed209 inputs.
