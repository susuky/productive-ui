# Independent reviews completed — actual-cold-313

Completed 2026-12-08. Durable task: 55a3ed2669ac472d9e5bbb4937e3203a.

Both complete frozen candidates were reviewed independently from their own neutral entries. First-impression scores and final scores are sealed. No other reviewer findings or implementation reports were used. No frozen candidate code was changed.

| Product | Sealed first impression | Final weighted score | Would use daily under the sealed threshold | World-class |
|---|---:|---:|---|---|
| Training Atlas | 8.0 combined: 8.4 desktop / 8.0 at390 / 7.6 at320 | 7.91/10 | No; useful as a desktop training logger, below the sealed adoption threshold for the full daily product | No |
| Kanso 308 | 8.5 combined: 8.6 desktop / 8.5 at390 / 8.1 at320 | 8.32/10 | Yes, for ordinary writing, reading and capture | No |

## Formal sealed deliverables

Training Atlas:

- [Pre-UI rubric](RUBRIC-SEALED.md)
- [First impression](FIRST-IMPRESSION-SEALED.md)
- [Final sealed verdict](ATLAS-VERDICT-SEALED.md)
- [Evidence index](ATLAS-EVIDENCE-INDEX.md)

Kanso:

- [Pre-UI rubric](kanso/RUBRIC-SEALED.md)
- [First impression](kanso/FIRST-IMPRESSION-SEALED.md)
- [Final sealed verdict](kanso/KANSO-VERDICT-SEALED.md)
- [Evidence index](kanso/KANSO-EVIDENCE-INDEX.md)

## Completed substantive evidence

Training Atlas retained the complete 108-record original native dataset and original draft/media. Two explicitly recorded original changes were made through the UI. The first actual current native export restored into an empty environment, where a complete 32-minute bench-and-row workout with six completed sets was entered. Its actual 117-record export restored into a second empty environment. Complete new/original business values and drafts matched; all three original media files matched directly and were opened. Its first failures, including the stale first download and two whole-cold attempts, remain in the evidence index.

Kanso retained the complete original workspace of 14 notes, 6 notebooks, 3 relations, 24 aliases, 26 versions, 10 original attachments and the unfinished capture with its file. The one original note addition was explicitly recorded. After a first empty restore, a seven-paragraph execution plan and final title were entered using keyboard and actual touch. The actual export restored into a second empty environment: 15 notes, 27 aliases, 29 versions, with zero business-value differences from the exported new work. Original media and the pending file matched directly. Every original attachment was actually downloaded and opened online, with the backend stopped after whole Chrome/server shutdown, and after final restore.

Kanso native files are in evidence/v08/actual-cold-313/kanso/downloads/24-native-export-1/, 36-native-export-2-newwork/, and 41-native-export-3-restored/. Their actual completed Chrome receipts are indexed. Atlas native files are indexed in its own evidence index.

## Observed limitations kept in the verdicts

Atlas: More actions overflows at narrow widths; focus can escape or be obscured; native 200% is constrained; the displayed historical Download row can yield an older archive after Create backup downloads a current one.

Kanso: Ctrl+Home can leave the editing caret outside the visible reading pane at ordinary and enlarged sizes; native Chrome200 at320 has horizontal overflow and constrained controls; a multi-part title can be shortened to the generic final segment in the active-note header.

Both whole-cold proofs retain actual navigator.onLine values. The browser returned false before first app navigation and true afterward, while no-store Service Worker-bypassed network requests failed and the backend was stopped. These observations have not been rewritten as a persistent false online flag.

## Cleanup completed

- Atlas: all ten persistent owned processes exited and all output was drained. Nine exited0; the retained first server restart exited-9. Evidence: evidence/v08/actual-cold-313/51-owned-process-exits.json and 51-final-cleanup.json.
- Kanso: all eight persistent owned processes exited0 and all output was drained. All retained failed or timed-out controllers have final output receipts. Evidence: evidence/v08/actual-cold-313/kanso/45-owned-process-exits.json and 45-harness-failures-retained.json.
- Final Kanso receipt: evidence/v08/actual-cold-313/kanso/46-final-cleanup.json — fifteen observed PIDs absent, no remaining owned app/Chrome process, and all assigned ports26260–26279 refused connections.
- Kanso report/index link check: evidence/v08/actual-cold-313/kanso/48-deliverable-links.json —158 checked links, zero missing.

All work remains within the assigned actual-cold-313 document, evidence and artifact directories. Formal repositories/services, shared19544/PID3307356 and tasks176/177 were untouched. No broad dirty-root check/build, deployment, search-provider browsing, provider login, CAPTCHA handling or new digest/integrity mechanism was performed.
