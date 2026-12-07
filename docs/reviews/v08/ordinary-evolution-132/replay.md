# Replay ordinary evolution 132

Run from /home/nvidia/ping/productive-ui with the existing shared server at http://127.0.0.1:19544. Its document root is docs. The three source successors and their exact predecessor/asset paths are listed in source-manifest.json.

## Full recorded workflow

The original run used one persistent Node JSONL driver, process 382af53134d445f7a10e8e0a45b6cc15. Every stdin packet was under 3,950 UTF-8 bytes. Large helpers were created as new files and loaded into that driver. driver-results.jsonl retains returned results and exceptions.

The archived helpers are in evidence/v08/ordinary-evolution-132/replay-source. The assembled runner uses those helpers with fresh profiles and separate output:

    node evidence/v08/ordinary-evolution-132/replay-source/replay.cjs .artifacts/ordinary-evolution-132-replay-fresh

Use a new output path. The runner requires the already installed Playwright package and /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome. It leaves source and the shared server untouched. Its native outputs and measurements are saved beneath the chosen output path's evidence directory. Owned profiles are closed and removed at the end.

browser.cjs provides native UI imports/downloads, complete recursive comparisons, clean scaling and browser lifecycle helpers. affected.cjs supplies the focused layout matrix. links.cjs exercises both relations. native-edit.cjs, bookshop-native.cjs and photography-native.cjs record full native edit sequences. pre-cold.cjs and cold.cjs retain complete before/after data and offline observations. extract-eml.py decodes the actual downloaded MIME payload bytes without rewriting them.

The recorded-driver.cjs and implement-initial.cjs files preserve the initial implementation/run material. source.patch is the complete final change, including the bookshop followup.

## Exact inputs

All input files remain in evidence/v08/ordinary-cold-129:

| Product or native scope | Original file |
|---|---|
| Stillwork workspace | stillwork-workspace-complete-original.json |
| Stillwork documents | stillwork-documents-complete-original.json |
| Bookshop | bookshop-before-cold.json |
| Photography | photography-eml-part-2.json, decoded from the actual original EML |

For the fresh successor attachment import, use evidence/v08/ordinary-evolution-132/photography-B-eml-part-2.json. It was extracted from photography-B-original.eml. The complete JSON, TXT and EML are byte-identical to the original photography artifacts.

## Direct finding replay

### SW-01

1. Open either Stillwork route at 1440×960 in its own blank profile.
2. Transfer → Import workspace → select the complete original workspace file → confirm.
3. Select the conversation beginning 夜間館藏修復.
4. Predecessor: the visible control says Link document; its existing note is inside Conversation actions.
5. Successor: Open document is visible in that same row. Activate once, inspect the full current text, then use Conversation to return.
6. Repeat with the other conversation. On a phone, the return control is labelled Reply.
7. To check the unlinked state, import in a disposable profile, open a document, Document actions → Unlink conversation, return to its conversation, and use Link document. The submitted native link form opens the chosen document; use its conversation return action to inspect the restored direct control.

### BK-01 and BK-02

1. Open either bookshop route in its own blank profile.
2. Use the header's catalogue/data control, choose the full original JSON, then 匯入並取代 → 完成.
3. Open 已預留 in the predecessor or 取書台 in the successor.
4. At 320×568 or 390×480, remove any prior test stylesheet before resizing, then run the original exact-text-scaling.js. Measure text glyph ranges, not the date element's fixed box.
5. Align the first pickup-day element at the top of the viewport. In the predecessor its text crosses into the reader. In the final successor there is a 16px gap and the following book/notes and action rows span the full width.
6. At normal text inspect the existing header's 逛書 / 取書台 / 書目管理 / 待預留 destinations.
7. Complete a reservation and select 繼續逛書 on its success screen. The shelf is active and the modal is closed.

### PH-01

1. Open photography in a blank profile, enter the inquiry, then 移轉 → 匯入草稿 using the actual decoded attachment.
2. Record inquiry references and native references: brand-hands, tainan-alley.
3. Return with the inquiry's visible back arrow and select 已收藏 2.
4. Predecessor order is tainan-alley, brand-hands. Successor order is brand-hands, tainan-alley.
5. Open the first saved image and use Next/Previous; the successor follows that save order. 全部 retains the original catalogue order.
6. Download TXT, JSON and EML. Decode the actual EML payload and compare every byte of its JSON attachment and text part against the independent downloads.

## Text and cold protocol

Use 1440×960, 390×844, 320×568 and 390×480. The final matrix checks one affected state per product at normal and exact 2× text. Before each 2× pass, remove the old review stylesheet and attributes, resize cleanly, read nonroot computed fonts and finite line heights, then double their numeric values. Root remains 16px and zoom 1. Repeat after mounting a different dialog or document.

For cold proof, close every owned context and confirm the owned browser is disconnected. Launch a new browser using the retained profile with offline=true already set. Confirm its initial about:blank page and navigator.onLine=false before the first navigation. Keep the shared service running. Compare full native data and bytes, traverse both links, inspect the full authored book and reservations, open both selected real photos, and read/download credits.

## Final evidence selection

Use bookshop-B-final-responsive-matrix.json and bookshop-B-final-matrix-* for the accepted bookshop source. The earlier bookshop-B-responsive-matrix.json and candidate frames preserve the first iteration. The final report's paired-image table and evidence-index.md identify the matching before/after frames.
