# Exact native field changes

## Additions and retained records

| Field / record | Source | Final benchmark |
|---|---|---|
| Note ID 1: conversationId | Absent | 1 |
| Note ID 2 | Absent | New document with id, title, body, time and conversationId |
| noteOrder | [1] | [2, 1] |
| selectedNote | 1 | 1 |
| noteDrafts | [] | [] |
| Original ticket ID 1 | Complete source record | All original fields identical |
| Original note ID 1 | Complete source record | All original fields identical, plus conversationId |
| Original activity records | 7 records | All 7 objects and recordId values identical |

The source-to-final raw array comparison records note ID 2 at the first position. The record-ID comparison aligns the original note ID 1 with itself and retains noteOrder separately. Both complete comparisons are available in evidence.

## Actual operation timestamps

| Activity ID | Kind | Record ID | Timestamp UTC | Actual operation |
|---|---|---:|---|---|
| 1796553368504 | document | 1 | 2026-12-06T10:36:08.504Z | Save middle sentence replacement |
| 1796553368703 | document | 1 | 2026-12-06T10:36:08.703Z | Save complete original after Undo |
| 1796553369287 | document | 1 | 2026-12-06T10:36:09.287Z | Save renamed original document |
| 1796553369453 | document | 1 | 2026-12-06T10:36:09.453Z | Save original document title |
| 1796553369887 | document | 2 | 2026-12-06T10:36:09.887Z | Save newly created linked document |
| 1796553370386 | archive | 1 | 2026-12-06T10:36:10.386Z | Archive original conversation |
| 1796553370503 | restore | 1 | 2026-12-06T10:36:10.503Z | Undo archive |

## Native export timestamps

| Export | exportedAt |
|---|---|
| stillwork-native-source | 2026-12-06T09:54:06.622Z |
| after-linked-native | 2026-12-06T10:36:07.987Z |
| after-native-final | 2026-12-06T10:36:12.153Z |
| offline-import-reopened-native | 2026-12-06T10:36:16.036Z |
| notes-with-linked-conversations | 2026-12-06T10:36:12.069Z |
| notes-import-roundtrip | 2026-12-06T10:36:13.253Z |

## Notes-backup addition

The notes envelope adds conversations, containing the complete ticket ID 1 referenced by both linked notes. The 24-row notes roundtrip comparison includes all note and conversation fields.

## Full new authored record

The complete newly created record follows. Its body was entered through the visible document editor.

```json
{
  "id": 2,
  "title": "彩排現場交接｜Sofia・以安 — 冬季城市閱讀展",
  "body": "以安與 Sofia 您們好，今天已完成雙語活動頁的資訊排序，集合地點、時段和報名方式都放在同一個閱讀順序中。長書名與作者原文會完整保留，手機上也可以逐段閱讀。\n\n彩排時間已更新為 12 月 19 日 14:30，地點改為一樓閱讀角；店員與兩位志工都會參與。我會帶一份 A3 與兩份 A5 樣張，現場一起確認文字大小、走道距離與 QR code 的掃描位置。Please keep the original bilingual titles in the final artwork; the revised invitation will be ready before noon.\n\n接下來請回覆兩項內容：夜間小說沙龍是否維持 18:30 開始，以及無障礙入口是否由正門進入。日本語の案内文も確認済みです。謝謝，我會把這次確認一起存入專案，方便週末值班同事接手。",
  "time": "Edited just now",
  "conversationId": 1
}
```
