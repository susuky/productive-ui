# Matched quick-capture measurements

The before build is the captured current deployed E2sqrpv6 baseline. The after frames are candidate 1b CypX_o8E. Both use the complete original169 pending text, original capture-doorway.txt (287 bytes), and the same destination. Candidate 1c changes only the successful-response check for the SW client lookup. Candidate 1d changes only the optional RecordProperties lookup condition; neither changes these capture styles.

The full original import comparisons are in [complete-import-comparisons/verification.json](../../../../evidence/v08/kanso-evolution-198/complete-import-comparisons/verification.json). The measurements are [before](../../../../evidence/v08/kanso-evolution-198/baseline-matched-capture-qualified/measurements.json) and [after](../../../../evidence/v08/kanso-evolution-198/candidate-1b-native/matched-capture/measurements.json).

| Viewport | Text setting | Before dialog height | After dialog height | Reclaimed vertical space | Textarea height | Footer height |
|---|---|---:|---:|---:|---:|---:|
| 1440 × 1000 | Normal | 362 px | 327 px | 35 px | 132 px | 73 px |
| 1440 × 1000 | True 2× | 404.796875 px | 350.796875 px | 54 px | 132 px | 82.796875 px |
| 390 × 844 | Normal | 338 px | 303 px | 35 px | 132 px | 65 px |
| 390 × 844 | True 2× | 380.796875 px | 326.796875 px | 54 px | 132 px | 74.796875 px |
| 320 × 568 | Normal | 338 px | 303 px | 35 px | 132 px | 65 px |
| 320 × 568 | True 2× | 418.796875 px | 326.796875 px | 92 px | 132 px | 74.796875 px |

All six normal/text-size cases retain root font 16px, root zoom 1, and document width equal to the viewport. The per-element font measurements show zero font-size or finite-line-height mismatches; native `normal` line heights remain recorded as `normal`. The original full textarea value is retained. The focused 2× textarea scrolls naturally to its end.

The before Save button was disabled because an attachment was pending offline. The after Save button is available, and the complete native capture was subsequently saved, reloaded and reopened after whole-Chrome/server closure. Removing the obsolete offline-only notice reclaims 35px normally, 54px at desktop/390 true2×, and 92px at320 true2×. Attachment names use their existing truncation treatment at narrow2×; the files and metadata remain complete in native output.

Chrome's actual200% page zoom was also applied through `chrome.tabs.setZoom(2)`: outer1440×1000, inner720×500, DPR2, visual viewport scale1. Root font remains16px and CSS zoom1. Both builds were reset to native zoom1 after capture. All14 matched screenshots were opened and visually inspected; their exact paths are listed in the screen ledger.

No review score is assigned here.
