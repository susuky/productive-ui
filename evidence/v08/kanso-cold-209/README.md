# Kanso cold-209 evidence index

## Decisions

- Frozen rubric: ../../../docs/reviews/v08/kanso-cold-209/00-frozen-rubric.md
- First glance: ../../../docs/reviews/v08/kanso-cold-209/01-first-glance.md
- Sealed Phase 1 report: ../../../docs/reviews/v08/kanso-cold-209/02-phase1-sealed-product-review.md
- Phase 2 adoption report: ../../../docs/reviews/v08/kanso-cold-209/03-phase2-skill-adoption-review.md
- Phase 1 seal: 053-phase1-seal.json
- Personally viewed screenshots: viewed-ledger.md

All relative report paths above are descriptive project paths; the project root is /home/nvidia/ping/productive-ui.

## Original work and native downloads

- original-authored-workspace.zip: unchanged authorized native input copy.
- original-workshop-notes.txt: complete independently authored long workshop text.
- original-media/workshop-layout.png: original image bytes extracted from the authorized native archive for actual UI attachment.
- The original capture/offline/draft text attachments retain their complete source bytes in this directory.
- 006-own-baseline-native.zip: own long-note baseline.
- 009-imported-merged-native.zip: supplied native workspace merged with own note through UI.
- 022-online-before-cold-native.zip: full online workspace before browser/runtime close.
- 028-cold-offline-pending-native.zip: offline original-note edit plus a new capture and attachment.
- 030-offline-with-unsaved-draft-native.zip: unfinished capture with its original attachment.
- 033-independent-restored-before-edit-native.zip: independent empty profile/runtime restore before next edit.
- 036-independent-after-next-saves-native.zip: restored original reading note after two subsequent saves/reloads.
- 045-reconnected-native.zip: original installation after reconnect/save/reload.

## Full comparisons

- 009-original-to-merged-full-diff.json
- 028-online-to-offline-pending-full-diff.json
- 030-unsaved-draft-full-diff.json
- 033-pending-to-restored-full-diff.json
- 036-restored-next-saves-full-diff.json
- 045-pending-to-reconnected-full-diff.json
- 051-portability-field-summary.json

The recursive comparisons retain every changed field and full before/after values. Array order, identities, relationships, metadata, timestamps, original attachments, pending drafts and native versions are included. Nothing was dropped to obtain equality.

Media records 046 through 050 compare original bytes and complete draft records at the relevant transitions. Their companion Markdown diffs retain complete changed document/version text.

## Operation and visual evidence

Numbered PNG and .body.txt pairs retain actual UI states. viewed-ledger.md distinguishes screenshots personally viewed from captures. driver-inputs.jsonl contains the original executed requests. 055-managed-output.log contains the full 511,892-byte driver output from byte 0 through EXIT, including failed attempts and their corrections.

server-main.log and server-fresh.log retain native runtime output. They show OWNED_CLOSED after await runtime.close(). The main log also records unavailable Tesseract/Traditional Chinese OCR for one newly attached image, and one temporary note-not-found response during reconnect. The original image attachment remained downloadable with exact bytes, and the reconnect/native comparisons preserve the final saved note. Automated OCR was not part of the frozen required workload.

054-runtime-final.json records the empty owned browser/server lists, no remaining driver children after Playwright stop, closed ports 24520–24523, removed profiles, root filesystem at 69%, unchanged input archive bytes and the unchanged Phase 1 seal. Its report-creation NameError and resumed record creation are preserved in the full output.

## Phase 2 sources

phase2-sources/source-manifest.json records all nine current official README files and all nine current main workflow Skills with URLs and retrieval timestamps. phase2-sources/reading-ledger.md records exactly what was read. The current Productive UI main Skill and 13 relevant references are retained alongside them.

Candidate/canonical code, real application data, Git and the shipping Skill were not modified.
