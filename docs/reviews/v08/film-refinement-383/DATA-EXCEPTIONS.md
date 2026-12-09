# Complete values and intentional state changes

The original 351 source candidate, original 351 input, and complete 375 input remain in the owned artifact tree. The final native contains all original media bytes and original text values.

## Original 351 input

All 13 original orders, 83 history records, 4 drafts, draft bases, and 28 file objects match the corresponding final records exactly. Its 82 undo pointers are the unchanged prefix of the final undo stack. The original redo stack was empty.

## Original 375 input

All 121 original history entries, all 6 original drafts and draft bases, all 38 file objects and decoded media bytes, and the 117-pointer original undo prefix are unchanged. The only changes within the 19 existing orders are the completed SR-0059 workflow and its real balance payment. Every exact changed value follows:

```json
[
  {
    "id": "995d9695-05a9-4fd2-9793-cddff0a21d29",
    "differences": [
      {
        "path": "$.rolls.0.stage",
        "before": "收件",
        "after": "已交付"
      },
      {
        "path": "$.payments.1",
        "after": {
          "id": "66be8dfb-09e2-47b9-90e3-1e7a7c3c251e",
          "date": "2026-12-09T10:50:24.997Z",
          "amount": 300,
          "method": "轉帳",
          "note": "正片重掃餘款；收件後直接掃描，沒有再次沖片。"
        }
      }
    ]
  }
]
```

The original redo pointer was `8b700926-b457-4a55-87dd-ee7017a2b7f8`. It was replayed through the service-aware route and undone during the UI test. Subsequent real work cleared that redo stack normally. The final pending redo is `30bfbfdc-cc1b-4b40-bae5-a9c0d5c8c3c2`, the SR-0062 intake-to-scan action deliberately undone while awaiting colour confirmation. The full original history entry remains unchanged, and the original redo array remains in the complete input.

The three new orders are SR-0060 (mixed C-41 and black-and-white development-only, delivered), SR-0061 (offline intake and a retained unsent amendment), and SR-0062 (scan-only intake, pending redo). The final file has 22 orders, 147 history records, 7 drafts, 42 files, 135 undo pointers and 1 redo pointer.

## Server snapshot and native client backup

The server snapshot has the committed orders, history, undo/redo and files. The native file also carries seven client drafts, draft bases and the selected/filter view. There are ten state-path differences. Their full native values and server values, with explicit presence flags, are recorded in [final-server-native-exact-differences.json](../../../../evidence/v08/film-refinement-383/final-server-native-exact-differences.json). The complete original draft strings are included there and in the final native; none were shortened.

## Direct comparison evidence

- [original375-final-preservation.json](../../../../evidence/v08/film-refinement-383/original375-final-preservation.json)
- [original351-final-preservation.json](../../../../evidence/v08/film-refinement-383/original351-final-preservation.json)
- [final-restores-exact-comparisons.json](../../../../evidence/v08/film-refinement-383/final-restores-exact-comparisons.json)
- [recipient2-all-seven-drafts-ui-values.json](../../../../evidence/v08/film-refinement-383/recipient2-all-seven-drafts-ui-values.json)

Both restore comparisons and the final cold comparison contain zero value differences. Every final file was compared by complete object values and decoded original bytes.
