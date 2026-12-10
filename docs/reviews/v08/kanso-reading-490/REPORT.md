# Kanso 490 — reading and note switching

Frozen Kanso 490 changes five presentation and copy files over Kanso 485. It gives the existing note picker a task-based label, gives narrow note titles more room, softens collection scanning, and narrows the desktop reading measure. The complete candidate contains 573 source files: 568 are byte-for-byte equal to 485. [Source map](SOURCE-MAP.json).

## Measured result

Both applications imported the same complete 38-note native workspace into empty states. The complete note-list fields matched after import. Eight matched views cover collection and writing at 1440, 390 and 320 px, plus reading at 390 and 320 px. All sixteen frames have zero horizontal overflow. The paired writing captures retain the same complete 1,594-character working note. [Native inputs](../../../../evidence/v08/kanso-reading-490/02-native-inputs.json) · [Measurements](../../../../evidence/v08/kanso-reading-490/03-matched-reading.json) · [Eight pairs](MATCHED-PAIRS.json).

| Surface | Kanso 485 | Kanso 490 |
| --- | --- | --- |
| 320 px note-title space | 147.984375 px | 184 px |
| 390 px note-title space | 217.984375 px | 254 px |
| Mobile header height | 53 px | 53 px |
| Desktop reading container | 864 px | 768 px |
| Desktop editor content width | 768 px | 672 px |
| Desktop body font | 17 px | 17 px |
| Collection title, desktop | 18 px, weight 600 | 17 px, weight 500 |
| Collection title, mobile | Weight 550 | Weight 500 |

The completed sync status uses the existing icon while retaining its accessible name. Collection titles, previews and metadata strings match in every captured row. Notebook and date metadata share a horizontal alignment on desktop. The working-copy suffix remains visible at both phone widths.

## Actual native continuation

At 320 × 568, the existing picker exposed **開啟另一篇筆記** and **Open another note** in their respective locales. The author switched between the original and working copy, appended a paragraph to the working copy, and reloaded normally. The working text changed from 1,594 to 1,643 characters and matched the exact original text plus that paragraph after reload. Returning to the original note preserved all 1,594 characters. [Native continuation](../../../../evidence/v08/kanso-reading-490/04-native-continuation.json).

## Source and reconstruction

The five published owners are:

- src/compact-note-header.css
- src/components/NoteTabs.tsx
- src/components/workspace-directory.css
- src/lib/i18n-catalog.json
- src/visual-direction-444.css

The normal build exited 0. The public overlay helper then reconstructed all 573 files with complete bytes equal to frozen 490. The earlier 485 source remains unchanged. [Build](../../../../evidence/v08/kanso-reading-490/01-build.json) · [Executed replay](../../../../evidence/v08/kanso-reading-490/SOURCE-REPLAY.json) · [Reproduce](REPRODUCE.md).

## Review association

Review 487 evaluated Kanso 485: visual craft 8.4, core workflow quality 8.6, daily-use inclination 8.6 / Yes, and exceptional/world-class outcome 8.1 / not yet. Its first response and complete native-workspace receipts remain attached to 485. Candidate 490 responds to the recorded scanning, picker-label, compact-header and reading-width findings. The measurements and native continuation above belong to 490. [Original 485 review](../final-native-cold-487/KANSO-PRODUCT.md) · [First findings](FIRST-FAILURES.md).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) selects the exact source owners, public reports, bounded receipts and images. Captured working-copy views keep their own identity and source labels.

## Actual Chrome 200%

The native enlarged run changed 1440 × 900 / DPR 1 to 720 × 450 / DPR 2. Horizontal overflow stayed zero, the native control received focus, Escape closed it with focus returned, and the full original note retained 1,594 characters. [NATIVE200.json](../../../../evidence/v08/kanso-reading-490/NATIVE200.json).
