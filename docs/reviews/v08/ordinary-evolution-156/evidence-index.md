# Ordinary apps — complete evidence index 156

All paths below are relative to evidence/v08/ordinary-evolution-156 unless an absolute repository path is given. [evidence-inventory.tsv](../../../../evidence/v08/ordinary-evolution-156/evidence-inventory.tsv) lists every evidence artifact other than the inventory itself with its exact relative path, byte size, role, and authority status. The original raw inputs and unsuccessful attempts remain in place.

## Start here

| Purpose | File |
| --- | --- |
| Corrected authoritative results | [final-authoritative-results.json](../../../../evidence/v08/ordinary-evolution-156/final-authoritative-results.json) |
| Full original-to-final native field changes | [final-native-allfield-changes.json](../../../../evidence/v08/ordinary-evolution-156/final-native-allfield-changes.json) |
| Exact source path mapping and byte sizes | [source-manifest.json](../../../../evidence/v08/ordinary-evolution-156/source-manifest.json) |
| Unified source patch | [source-changes.patch](../../../../evidence/v08/ordinary-evolution-156/source-changes.patch) |
| Exact original and final source files | preimages/{stillwork,bookshop,manri} and postimages/{stillwork,bookshop,manri} |
| Complete runtime chronology and failures | driver-input.jsonl and driver-errors.txt |
| Frozen integration notes | [handoff.md](handoff.md) |
| Neutral independent replay | [reviewer-setup.md](reviewer-setup.md) |

## Immutable151 inputs

The source review is docs/reviews/v08/ordinary-cold-151/{phase1-report.md,preregistration.md,phase1-verdict.json,evidence-index.md}. The corresponding source evidence remains evidence/v08/ordinary-cold-151.

The copied originals directory contains the complete Stillwork native workload, Book online and offline native files and actual receipts, MANRI JSON/TXT/full EML and decoded attachments, original long text, cached JPEGs, and original cold/process/Undo observations. No fixture text was shortened.

Primary native files: originals/stillwork-offline-edited.json; originals/bookshop-final.json; originals/bookshop-offline-edited.json; originals/manri-eml-attachment.json; originals/manri-offline-eml-attachment.json.

## Authoritative full-native chains

| App / phase | Files |
| --- | --- |
| Original Stillwork import/re-export | warm-still-original.json and -differences.json |
| Original Book online import/re-export | warm-book-online-original.json and -differences.json; original receipt downloads and comparisons |
| Original Book offline import/re-export | warm-book-original.json and -differences.json |
| Original MANRI online/offline | warm-photo-online-original.* and warm-photo-original.*; native, TXT, EML, MIME and byte comparisons |
| Corrected Book baseline/warm | book-authoritative-original.json, book-authoritative-original-differences.json, book-authoritative-warm.json, book-authoritative-warm-allfield-changes.json |
| Final cold Stillwork | authoritative-cold-still.json and -differences.json |
| Final cold Book | book-authoritative-cold-original.json and -differences.json, book-authoritative-cold.json, book-authoritative-cold-receipt-YB-0001.txt and YB-0002.txt |
| Final cold MANRI | authoritative-cold-photo.json/.txt/.eml, -differences.json, -txt-bytes.json, -eml-bytes.json, -mime.json, -native-attachment.json, -decoded-text.txt |
| Final fresh Stillwork | authoritative-fresh-still-empty.json, authoritative-fresh-still.json and -differences.json |
| Final fresh Book | authoritative-fresh-book-empty.json, authoritative-fresh-book.json and -differences.json, actual authoritative-fresh-book-receipt-YB-0001.txt/YB-0002.txt with -bytes.json |
| Final fresh MANRI | authoritative-fresh-photo-empty.json, authoritative-fresh-photo.json/.txt/.eml, -differences.json, -txt-bytes.json, -eml-bytes.json, -mime.json, -native-attachment.json, -decoded-text.txt |

## Corrected keyboard and save evidence

- book-authoritative-cart-keyboard.json, book-authoritative-record-keyboard.json, book-authoritative-catalogue-keyboard.json retain all before/expected/typed/Undo/Redo/replacement/branch/restoration strings.
- book-authoritative-warm-cart-saved-insertion.json; book-authoritative-saved-record-saved-insertion.json; book-authoritative-saved-catalogue-saved-insertion.json; book-authoritative-cold-cart-saved-insertion.json; book-authoritative-cold-record-saved-insertion.json are the official Book first-insertion records.
- keyboard-full-expected-comparisons.json contains explicit full expected-string results for Stillwork and MANRI, and exposes the invalid early Book helper conclusions.
- warm-first-insertion-full-expected.json includes the valid warm Stillwork/MANRI entries and the invalid early Book entries, all clearly distinguished by actualInsertion.
- cold-final-still-saved-insertion.json, cold-final-photo-saved-insertion.json, paragraph-insertion-final.json and corresponding reload files retain the corrected whole-string cold results.
- book-authoritative-cart-reload.json, book-authoritative-record-reload.json, book-authoritative-cold-cart-reload.json, book-authoritative-cold-record-reload.json retain exact saved/reloaded strings.

## Matched visual evidence

The 48 before and 48 after primary PNGs use this naming pattern: {before,after}-{still-documents,still-conversation,book-desk,book-cart,photo-home,photo-inquiry}-{1440-960,390-844,320-568,390-480}-{text1,text2}. Each has the captured visible text, full per-element font record, and geometry record. after-measurement-table.json collects the final geometry.

The preserved A/B alternatives use ab-a-* and ab-b-*; the original comparison is ab-before-*. Final contact sheets use after-*-contact.jpg. Separate final-* frames capture newly mounted controls and the empty/default view.

Root-viewed final short-viewport frames: after-still-documents-390-480-text2.png, after-book-desk-390-480-text2.png, after-photo-home-320-568-text2.png.

Final corrected native captures: authoritative-cold-book-desk-1440.png and authoritative-fresh-photo-1440.png, with full visible text alongside.

## Images, credits, audits, and other behavior

- cold-rendered-images.json records 15 complete rendered images.
- cold-cached-photos.json, cold-cached-photo-dimensions.json, eight cold-cached-*.jpg originals, and cold-cached-photo-contact.jpg preserve actual cached JPEG responses.
- cold-photo-credits-1440.png and cold-photo-visible-credits.txt preserve the offline visible credits.
- final-*-audit.json records the corrected rendered and axe observations; candidate-*-audit.json and the first empty-heading audit preserve earlier findings.
- stillwork-existing-return.json, warm-still-preservation.json, book-full-title-return.json, book-status-resize.json, photo-menu-keyboard.json, and photo-live-selection-summary.json record the named interactions.
- source-syntax-final.json and repo-check.json/repo-check.log record source syntax and repository checks.

## Process, replay, and cleanup

authoritative-whole-browser-close.json, authoritative-cold-before-navigation.json, authoritative-clean-shell-warming.json, and authoritative-fresh-before-navigation.json record the final cold/fresh setup. browser-cleanup.json and cleanup.json record the final closure, owned-runtime deletion, disk use, and preserved shared server.

The replay directory retains the driver, font/geometry helper, validation helper, implementation script, exact native Undo reproductions, corrected Book replay, final cold/fresh script, final fresh-photo step, and MIME decoder. driver-input.jsonl remains the complete chronological invocation record, including corrections and failures.

## Historical evidence that is invalid or superseded

The final evidence inventory marks the earlier Book keyboard conclusions and edited transfer chain as invalid/superseded. The exact failure details and authoritative replacements are stated in validation.md. The native source/status repro, Save pointer trace, newline grouping failures, first semantic/name findings, early offline-probe error, and focus-race outputs remain preserved. Original151 observations remain immutable.
