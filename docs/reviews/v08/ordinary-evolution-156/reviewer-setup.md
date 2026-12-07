# Ordinary apps — neutral replay setup

Repository: /home/nvidia/ping/productive-ui

Shared preview: http://127.0.0.1:19544/ — already serves repository/docs.

| App | Candidate URL | Native input |
| --- | --- | --- |
| Stillwork | http://127.0.0.1:19544/studies/stillwork/refinement-49/demo/ | evidence/v08/ordinary-evolution-156/originals/stillwork-offline-edited.json |
| 頁邊 | http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-12/ | evidence/v08/ordinary-evolution-156/originals/bookshop-offline-edited.json |
| MANRI | http://127.0.0.1:19544/studies/plain-brief-photography/refinement-15/ | evidence/v08/ordinary-evolution-156/originals/manri-offline-eml-attachment.json |

The original online inputs are originals/bookshop-final.json and originals/manri-eml-attachment.json. The full original151 pack includes its receipts, actual EML/TXT, full original prose, native exports, and eight JPEGs. These are copies of evidence/v08/ordinary-cold-151; that original directory remains immutable.

## Native UI entry

- Stillwork: open Transfer, choose Import workspace, select the native JSON, and confirm the replacement. Documents and conversations are reachable from the existing navigation.
- Bookshop: open 書目管理, use the backup file chooser, select the native JSON, choose 匯入並取代, then 完成. 取書台 opens reservation records; 待預留 opens the unfinished cart.
- MANRI: open 拍攝詢問, open 移轉, choose 匯入草稿 ↑, and select the native JSON. 寄送詢問 opens the handoff choices that download TXT and EML. The draft's native JSON is also available from 移轉.

The complete workload contains four Stillwork documents, two conversations and two replies; eleven books, two reservations and an unfinished two-item cart; and three selected MANRI photos. Long text and drafts are included in the native files.

## Observation conditions

Use an owned browser profile and the native controls. Capture desktop 1440 × 960 and mobile 390 × 844, plus short viewports 320 × 568 and 390 × 480. For true2× text, keep root font size 16 px and zoom 1; double each rendered element's own computed font size and finite line height, including newly mounted dialogs. Preserve complete title/body text and essential controls.

For a whole-browser cold observation, warm the app shell online, close all owned browser processes, relaunch to about:blank, and set offline before product navigation. A separate fresh profile can warm only the shell/default data online, then begin its native import offline. Use the actual downloaded reservation receipts and actual EML attachment in the roundtrip.

Keep the reviewer's observations and outputs in the reviewer's assigned directory. The implementation and validation reports are separate from this setup so the observation pass can proceed independently.
