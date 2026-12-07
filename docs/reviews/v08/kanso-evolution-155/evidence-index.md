# Evidence index — refinement155

All names below are relative to `evidence/v08/kanso-evolution-155/`. The machine-readable complete path/size inventory is `file-index.json`. Evidence is original native output, direct screenshots, measurements, source images, and raw differences. No scores were produced or changed.

## Final frozen candidate

| Artifact | Location |
| --- | --- |
| Exact final build | `.artifacts/kanso-evolution-155/dist-final2` |
| Source path/build/cascade manifest | `source-freeze/manifest.json` and docs `manifest.json` |
| Seven complete preimages | `source-freeze/preimages/` |
| Seven complete postimages | `source-freeze/postimages/` |
| Unified patch | `source-freeze/candidate.patch` |
| Separate actual CSS observation | `source-freeze/actual-observed/src/writing-desk.css` |
| Concurrent 237-byte CSS diff | `actual-writing-desk-observed-diff.patch` |
| Exact build/typecheck results | `build-final2.json`, `build-final2.log`, `typecheck-final2.log`, `build-final2-disk.txt` |
| Final result summaries | `final-validation-summary.json`, `final-geometry-index.json`, `final-font-derived-validation.json` |

## A/B and baseline

- Desktop baseline: `01-baseline-populated-1440.png`; baseline phone normal frames: `02-baseline-normal-*.png`.
- Baseline true 2× phone frames: `03-baseline-text200-{320x568,390x480,390x844}.png`, with geometry and font audits.
- Live A desktop: `04-composition-a-1440-settled.png`.
- Live B desktop: `06-composition-b-1440.png`.
- Verified A short/narrow 2×: `09-verified-a-{320x568,390x480}-text200.png`.
- Verified B short/narrow 2×: `08-verified-b-{320x568,390x480}-text200.png`.
- Root directly viewed these A/B choices and selected B. A's source stylesheet and dist-a are retained.

## Final2 full-workload frames

For each of 1440x960, 390x844, 320x568, and 390x480:

- `30-final-normal-SIZE.png` and `30-final-normal-SIZE-geometry.json`.
- `30-final-text200-SIZE.png`, matching geometry JSON, and matching font-audit JSON.

All eight were directly viewed individually after final2 was frozen. The complete original main title/content is visible at its natural first reading position.

Additional exact-build states:

- `30-fresh-default-selected-notebook.png/json`: fresh native import, collapsed default list, original ancestor hierarchy, selected notebook visible.
- `31-final-saved-expanded-choice.json`: native expanded list choice persists through reload.
- `31-final-search-390x480-text200.png` plus geometry/font audit: compact search, two complete matches plus third title.
- `31-final-search-keyboard.json`: ArrowDown selection and Enter opening.
- `33-final-navigation-320x568-text200.png` plus geometry/font audit: mounted offline navigation at true 2×.

## Existing location, menu, and scheduling interactions

These checks use source/CSS identical to final2 for the controls concerned:

- `19-location-390x480-text200.png`, audit, geometry, and `19-location-full-names.json`.
- `19-menu-390x480-text200.png`, `19-menu-bottom-390x480-text200.png`, audit, and `19-menu-visible-actions.json`.
- `19-schedule-390x480-text200.png`, `19-schedule-footer-390x480-text200.png`, audit, and `19-schedule-native-controls.json`.
- `20-search-options-390x480-text200.png` plus geometry/font audit.

The screenshots were directly viewed. Full names, native actions, and the scheduling footer remain accessible by existing scrolling/interactions.

## Final native exports and comparisons

| Native ZIP | Meaning |
| --- | --- |
| `native-original-source-150.zip` | Exact copy of original cold150 export |
| `native-final2-initial.zip` | Final2 fresh native import/export |
| `native-final2-online-after-edit.zip` | Native middle edit after Undo/Redo/Save/Reload |
| `native-final2-online-fresh-roundtrip.zip` | Fresh online import/export |
| `native-final2-offline-after-edit.zip` | Actual cold offline edit and export |
| `native-final2-offline-fresh-restored.zip` | Fresh import/export of the actual offline export |

For each prefix below, retain `-raw-diff.json`, `-left-workspace.json`, and `-right-workspace.json`:

- `final2-initial-import`
- `final2-online-edit`
- `final2-online-roundtrip`
- `final2-offline-edit`
- `final2-offline-fresh-restore`

Raw reports contain all fields and array positions, every ZIP member comparison, full changed Markdown/JSON, and direct media bytes. Earlier native ZIPs and raw comparisons also remain.

## Exact final lifecycle proof

- `31-final-online-edit.json`: complete before/after/Undo/Redo/Reload strings.
- `31-final-online-edit-saved.png`: middle paragraph after native edit.
- `31-final-offline-pack-complete.json/png`: all18 native offline download complete.
- `32-before-whole-close.json` and `32-whole-browser-runtimes-closed.json`: whole browser and all owned runtimes closed.
- `32-before-first-navigation.json`: retained profile, about:blank, offline before navigation.
- `32-cold-first-navigation.json/png`: first app navigation offline.
- `32-cold-offline-full-read.json`: all18 titles and97 blocks, zero differences, every read offline.
- `33-final-offline-edit.json` and `33-final-offline-edit-saved.png`: actual native offline edit/save/reload.
- `33-final-offline-visible-media.json/png`: both original images rendered offline and directly viewed.
- `34-final-fresh-restored.json`: exact complete edited text after fresh native restore.
- `34-final-fresh-restored-media.png` and `34-final-restored-media.json`: restored images.
- `34-final-all-owned-closed.json`: final contexts/runtimes/browser processes closed.
- `cleanup.json`: 14 owned completed profiles/runtime directories removed; ports released.

## Preserved invalid or superseded attempts

| Evidence | Reason retained / authoritative replacement |
| --- | --- |
| `typecheck-a-first-attempt.log` | Missing shared server symlink; final2 exact build passes. |
| `03-baseline-text200-1440x960*` | Four virtual-row font mismatches; phone baseline audits are valid. |
| `05-composition-a-*-text200*`, `07-composition-b-*-text200*` | Earlier DOM-attribute instrumentation caused 169 uncovered editor elements; verified08/09 replace these. |
| `10-search-390x480-text200*` | Old higher-specificity CSS kept the first search result too tall; approved11 and final31 replace it. |
| `11-rail-first-attempt.json` | Reveal happened before virtual measurement; settled12 and fresh final30 verify the corrected behavior. |
| `14-explicit-list-choice-reload.json` | Initial navigation overrode explicit choice; App correction verified by final31. |
| `16-final-*` | Mid-manuscript reading position after edit; desktop has 15 uncovered virtual rows. These are not final first-sight evidence. |
| `17-final-*` | Earlier programmatic top scrolling was overridden by reading restoration; native-wheel18 and final30 are the first-sight evidence. |
| `19-navigation-320x568-text200*` | Six uncovered elements; earlier `20-verified-navigation*` then had two mismatches. Final21 and exact-build33 correct selector coverage. |
| `21-final-offline-pack-ready*` | Captured a paused pack after matrix reload; complete22 and final31 record completion. |
| Earlier prefix25 fresh restoration | Revealed missing collapsed ancestor disclosure; final2 fresh30/34 verify corrected existing hierarchy. |
| `font-verification-index-initial.json` | Initial derived count treated missing legacy fields as native-normal; final index uses raw actualLineHeight. |

Raw harness errors, including the initial launcher-readiness race and failed selector/scale attempts, remain in `driver-operations.jsonl` and the full `driver-console.txt`. Invalid attempts were retained, not substituted for the final measurements.
