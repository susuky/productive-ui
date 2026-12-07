# Full native transfer and original-input proof

Final candidate: **1d, /assets/index-BWtQ8J1p.js**. Original workload: the unchanged 169 baseline native ZIP, complete four-article corpus and three original media files. Every browser input, file chooser, save, download and restore described here used the native product UI. Full archives and complete decoded comparison objects remain in the linked evidence.

## Input preservation before edits

The [fixture inventory](../../../../evidence/v08/kanso-evolution-198/original-fixture-inventory.json) records seven original files, **420,385 bytes**: three complete historical ZIPs, the complete four-article JSON corpus and the original PNG/CSV/TXT. The operative native input was baseline-native-full.zip, **123,986 bytes**, with 24 ZIP entries, four notes, 12 versions, five notebooks, three directed relationships, nine aliases, two saved files and one full pending capture.

The [three import comparisons](../../../../evidence/v08/kanso-evolution-198/complete-import-comparisons/verification.json) compare original→new baseline, original→candidate, and baseline→candidate. Complete decoded documents/versions, all original IDs and orders, full pending objects, and original saved/pending file bytes match. Each original→imported manifest differs only by export timestamp, origin and two attachment delivery paths. One existing current-document Yjs encoding changes from 15,196 to 15,192 bytes during native import while its complete decoded XML tree, attributes and text remain equal. The full input and decoded output are retained.

The pending text is the complete 72-character original ending in “我想補問的問題是：”, with the original destination `48ef74bb-8a97-42b5-abcb-770653660b8b` and TXT lastModified **1796629502652**. It was not shortened for any layout or save test.

## Native editing and first recovery

Candidate 1a exercised the same whole-field clear/rewrite case as the baseline: native SelectAll/Backspace, whole-field Undo and Redo, first Save, reload and a new paragraph. It produced zero new empty-target page links. The original malformed link already inside the imported historical note was retained. Native title Undo/Redo and offline title/body Save/reload also preserve the entire value. [Native record](../../../../evidence/v08/kanso-evolution-198/candidate-1a-native/verification.json).

The later empty-capture continuation was preserved as a real failure. [Four read-only samples](../../../../evidence/v08/kanso-evolution-198/candidate-1a-capture-diagnosis/) showed an empty UI while the original complete draft and TXT bytes remained durable under a stale closed-window owner. Candidate 1b first recovered that exact preserved profile state without reimport/reset. Its SW WindowClient check and existing atomic IDB claim recovered the original draft; an active second tab retained a different CSV draft. A no-SW context also completed native whole-field Undo/Redo, original TXT selection, reload and full export. [1b complete native record](../../../../evidence/v08/kanso-evolution-198/candidate-1b-native/verification.json).

The original pending draft was deliberately committed into note **98073cda-0fab-4a02-b061-3be289eaa680**. It retains the full original text, selected notebook, original TXT name/type/lastModified/287 bytes, and an added original PNG. Native whole-field typing and Undo/Redo were exercised before the single commit. The second tab's complete pending CSV draft remains under key **quick-capture:e61cc7aa-ac43-4f20-91e2-c06dc646ea6f**; its entire object and original 309-byte file remain unchanged through all later stages.

The original-to-final comparator correctly reports the original pending record as consumed. The separate original-input audit verifies its complete text, file metadata, bytes and destination in the committed note. The current pending CSV is a distinct native draft, not a renamed substitute for the TXT draft.

## Final build: reconnect and cache lifecycle

The [final reconnect/cold verification](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/verification.json) starts from a copy of the closed 1b profile/runtime. Its first offline frame is explicitly the cached CypX_o8E build. The subsequent native navigation loads exact **BWtQ8J1p** and completes the existing automatic native import (**HTTP 201**) followed by metadata PATCH (**HTTP 200**).

The two original-file responses initially carry the local-only cache marker. After native import and PATCH succeed, the marker is removed from each cached response while its complete original bytes and other headers remain. Only then is the local capture's stored original-file payload acknowledged. Later server updates/deletions use the existing ordinary network-first cache path. Reopening offline retrieves the same raw TXT/PNG from the ordinary cache, with the marker absent.

Final 1d also tests the actual own server's **404 JSON** client reply using Chrome's native service-worker bypass. With another tab owning the pending CSV draft, the second tab starts with its own empty capture, keeps the other draft intact and shows no draft-read error. No synthetic HTTP response was used.

The 1b final cold ZIP (**158,355 bytes**) → final 1d synchronized native ZIP (**158,417 bytes**) comparison preserves all **20 existing native binaries** as raw bytes and complete decoded objects, all media bytes, all note/relationship IDs, and the complete pending CSV object/file. Its 13 manifest differences are:

| Field | Before | After |
|---|---|---|
| `$.exported_at` | 2026-12-07T15:26:41.732Z | 2026-12-07T15:48:38.853Z |
| `$.notes[5].updated_at` | 2026-12-07T15:26:36.941Z | 2026-12-07T15:48:28.148Z |
| `$.notes[5].list_updated_at` | 2026-12-07T15:26:36.941Z | 2026-12-07T15:48:28.148Z |
| `$.notes[5].icon` | Absent |  |
| `$.notes[5].position` | Absent | 1796658508074 |
| `$.notes[5].parent_page_id` | Absent | null |
| `$.notes[5].trashed_by_parent` | Absent | null |
| `$.notes[5].list_created_at` | Absent | 2026-12-07T15:26:27.346Z |
| `$.notes[5].parentPageId` | Absent | null |
| `$.aliases.length` | 12 | 13 |
| `$.aliases[12]` | Absent | {"title":"明天路過工作室時量一下西側門的淨寬；若推車進不去，先把工具箱搬到前廳。阿澄提到電梯週三上午保養，時段還沒核對。我想補問的","note_id":"98073cda-0fab-4a02-b061-3be289eaa680"} |
| `$.attachments[2].path` | e269e854-f853-46d9-8e42-50c006ef7280.txt | 756014c0-42c1-434c-9ab6-4bdb6b3dc1f4.txt |
| `$.attachments[3].path` | 05013a38-12f0-484b-8bf3-07ca297a2179.png | f61bf7fa-e6c8-4e6a-92bf-d7d92d997cc7.png |

The complete existing fields are not dropped before comparison. The existing native import adds the six ordinary server fields to the newly committed local note; the metadata PATCH adds its title alias and updates its saved timestamp. Attachment IDs and the content's attachment references stay stable while delivery filenames change.

The exact Markdown [before/after files and patch](../../../../evidence/v08/kanso-evolution-198/native-markdown-reconnect-differences/verification.json) show five files byte-identical. Only the committed capture's Markdown changes: `updated` **2026-12-07T15:26:36.941Z → 2026-12-07T15:48:28.148Z**, plus the two original attachment delivery paths above. Every prose line and block anchor remains.

## Final-build offline commit and true cold first navigation

The existing complete-workspace offline download is refreshed on BWtQ8J1p. The owned server then exits **0**. The primary tab holds the complete CSV pending draft while a second native capture receives the entire original 72-character text, whole-field Undo/Redo, and actual TXT then PNG file selections in that order.

One native Save creates note **8dbb10ba-a086-41c4-b051-8754e1e00433** in the inbox. Save/reload preserves the full text, original downloaded TXT and original 1000 × 700 PNG. The saved status reads locally saved/pending. The false optional RecordProperties “not downloaded” message is absent. A separately opened, genuinely unavailable remote note retains its original error and retry control.

The complete Chrome process then closes. With the server still stopped, a new Chrome process starts at **about:blank**, receives offline mode **before its first app navigation**, and first opens that new local note. The complete text/media and correct status return. The earlier synchronized capture and its continuation also remain readable, and the original pending CSV is recovered intact.

| Event | UTC |
|---|---|
| Own server exits 0 | 2026-12-07T15:48:43.115337 |
| Final offline native export before browser closure | 2026-12-07T15:48:52.303821 |
| Entire reconnected Chrome closes | 2026-12-07T15:48:52.972491 |
| New Chrome at about:blank, offline before navigation | 2026-12-07T15:48:53.369351 |
| Final cold native export | 2026-12-07T15:49:00.731104 |
| Entire owned cold Chrome closes | 2026-12-07T15:49:01.638953 |

The pre-cold and post-cold complete ZIPs are both **181,940 bytes**. Their sole manifest difference is `exported_at`; all **21 current/version binaries**, seven Markdown files, saved media and pending bytes are exact. [Full final record](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/verification.json).

## Independent empty restore, full re-export and next edit

The independent server/profile begins empty; its native export is **674 bytes**. The actual import chooser receives the final 181,940-byte cold ZIP. The native re-export is **181,977 bytes**, with the same seven notes, 14 versions, five notebooks, three relationships, 13 aliases, six saved files and one full pending capture.

All **21 existing native binaries are byte-identical and fully decoded-object-identical**. Saved media IDs, note associations, names, MIME, size, original capture metadata, file order and full original bytes remain. The pending CSV's entire object and bytes are exact. The TXT is also downloaded through its native control, and the PNG has natural dimensions 1000 × 700. [Full restore verification](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/verification.json), [complete comparison](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/006-complete-fresh-restore-comparison.json).

The complete manifest has exactly these 14 differences:

| Field | Before | After |
|---|---|---|
| `$.sourceOrigins[0]` | http://127.0.0.1:24432 | http://127.0.0.1:24430 |
| `$.exported_at` | 2026-12-07T15:49:00.514Z | 2026-12-07T15:55:15.171Z |
| `$.notes[6].icon` | Absent |  |
| `$.notes[6].position` | Absent | 1796658910396 |
| `$.notes[6].parent_page_id` | Absent | null |
| `$.notes[6].trashed_by_parent` | Absent | null |
| `$.notes[6].list_created_at` | Absent | 2026-12-07T15:48:45.964Z |
| `$.notes[6].parentPageId` | Absent | null |
| `$.attachments[0].path` | 03257b58-6ab1-446d-a43e-4c454b899967.png | 5c934a3e-42bb-4843-b2dd-526ebb6f4bac.png |
| `$.attachments[1].path` | 40809295-d2a9-4eed-96f1-bef665b90779.csv | 4a83d39d-002e-43af-8b44-f3e4ff69ed19.csv |
| `$.attachments[2].path` | 756014c0-42c1-434c-9ab6-4bdb6b3dc1f4.txt | 9815a8a1-a101-4e46-8a16-2e354392069f.txt |
| `$.attachments[3].path` | f61bf7fa-e6c8-4e6a-92bf-d7d92d997cc7.png | 0e26eae9-8cef-471c-b2b6-fae5bab2523f.png |
| `$.attachments[4].path` | d8f4e3aa-e801-42a7-913b-b3855f2a0076.txt | 55594523-b779-4031-a1a6-eb7980bb14dc.txt |
| `$.attachments[5].path` | 39bdee4c-c031-43a7-bf19-8f7dd1440294.png | 5627afb3-8ebb-4341-879b-da3c8c14b285.png |

These are the export origin/time, six existing native server-default fields on the final pending local note, and six attachment delivery filenames. Four of the seven Markdown files remain byte-identical; the other three differ only in those explicit attachment delivery links. All original media bytes are compared directly rather than through a generated identifier.

The next native edit opens original note **75ab2493-8dd4-4952-8ef5-4cd7598787ac**, retains all original 26 full block objects and appends the complete paragraph:

> 獨立空白工作空間還原後的下一次原生續寫：完整原文、版本、關聯與原始附件仍可繼續使用。

Save/reload shows synchronized status and exact full content. The resulting ZIP is **187,808 bytes** with 15 versions. Its seven manifest differences are export time, block count/new complete paragraph, updated_at/list_updated_at, version count and new version **2efccb5a-483a-49e0-8a81-03ba5a3e0103**. Existing versions and six other current-document binaries remain byte-identical. The edited document changes only by that native paragraph; all saved and pending media remain exact. [Complete next-edit comparison](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/009-complete-next-edit-comparison.json).

## Audit against the original 169 workload

The [independent original-input audit](../../../../evidence/v08/kanso-evolution-198/final-original-native-audit/verification.json) checks original baseline→final cold, original baseline→fresh restore and original baseline→fresh next edit. It preserves complete comparison files for each stage:

- [Original → final cold](../../../../evidence/v08/kanso-evolution-198/final-original-native-audit/final-cold-complete-original-comparison.json)
- [Original → fresh restore](../../../../evidence/v08/kanso-evolution-198/final-original-native-audit/fresh-restored-complete-original-comparison.json)
- [Original → fresh next edit](../../../../evidence/v08/kanso-evolution-198/final-original-native-audit/fresh-next-edit-complete-original-comparison.json)

All four original full note contents remain: block counts **46/23/26/26**; the second gains its one intentional native continuation (**24**), and only the final next-edit stage adds the fourth note's one paragraph (**27**). Full original IDs, block props/content/children and all non-block content fields are compared. The intended second-note title and saved timestamps are explicitly recorded.

All **12 original version objects**, **nine original aliases**, **five notebook objects**, **three directed link objects**, workspace records and relative order are retained. Remaining settings, agent, courses, personal tasks, imports and dismissed-graph data have no complete-manifest differences. New test notes, aliases, versions and original-file captures are listed as native additions. No original input field is discarded to obtain equality.

| Original file | Bytes | Final saved instances | Pending instance | Direct-byte result |
|---|---:|---:|---:|---|
| workshop-layout.png | 25,034 | 3 | 0 | Every instance equals the entire original; PNG natural size 1000 × 700. |
| material-budget.csv | 309 | 1 | 1 | Both complete files equal the original; pending metadata/order remain exact. |
| capture-doorway.txt | 287 | 2 | 0 | Both complete files equal the original; the first retains the imported original lastModified value. |

The original note1 Yjs encoding difference from native import remains documented as 15,196→15,192 bytes with exact complete decoded content. The deliberate second-note and later fourth-note native append change only their corresponding document trees. All original version binaries remain exact.

## Evidence attribution and cleanup

The full native proof follows exact builds and preserves every failed attempt. Matched layout is E2→1b; 1c adds successful-response interpretation; 1d adds the optional-properties fix and completes final reconnect/cold/fresh workflows. Actual views are recorded in [the final screen ledger](screen-view-ledger-final.md) and [the prior screen ledger](screen-view-ledger-through-1c.md).

Own runtime PIDs **3939658** and **3961973** both exited **0**. Their completed run receipts confirm ports24432/24433 and24430/24431 closed, shared19544 alive and df-P capacity69%. The final source/evidence freeze precedes deletion of inactive owned profile/runtime directories. All native archives, originals, decoded comparisons, failed logs and source versions remain.
