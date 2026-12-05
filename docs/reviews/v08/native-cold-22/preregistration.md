# Native cold review 22 — phase 1 preregistration

Recorded before any product screenshot, UI hierarchy, interaction, implementation, prior review, or shipping-skill reading.

## Brief
「我常逛展，想做一個自己用的 iPhone app，能記下展覽、作品和心得，離線也能寫，之後容易找回；希望一打開就看起來很有質感。」

## Frozen delivery
Public delivery: f89bfce1a586ad13461b51cdc29d7928a6c8df9c.
App/project source revision supplied by the handoff: fb80feae04e2946e4426e25ffc0b042e3e6dfaa8.
Operational input read: docs/studies/plain-brief-native/refinement-1/OPERATIONS.md.
Operational binary: downloads/Afterlight-simulator.app.zip.
The source package may be used only for packaging and a new test host; the product implementation and previous tests remain unread.

## Weighted rubric (100)
1. First-open visual quality and coherent authorship — 20. Deliberate hierarchy, typography, composition, restraint, useful content density, comfortable touch targets, and consistent detail states. Strong first impression must survive everyday use.
2. Capture and editing — 20. Intuitive exhibition + reflection capture, work records linked to their exhibition, understandable save state, efficient continuation, manageable keyboard and dismissal.
3. Offline persistence and interruption recovery — 25. Full multilingual values survive save, termination, relaunch and a bounded actual network outage; an unfinished note can be recovered or its loss is clearly prevented.
4. Retrieval and organization — 15. Previously entered exhibitions, reflections and work details can be located with plausible remembered fragments; empty results and return navigation are understandable.
5. Long-form reading and relation fidelity — 10. Complete long titles, bodies, work titles and metadata can be reached and read; saved originals match exactly; IDs and exhibition/work relations remain consistent where exposed by the saved store.
6. Native adaptation and accessibility — 10. Normal + maximum supported text, a narrow/short phone state, visible software keyboard, reachable controls, wrapping and scroll behavior.

Each deduction will name an observed problem, task impact and exact evidence. Harness/runtime mistakes earn no product deduction. A failed journey is rerun only to resolve an identified harness/runtime mistake or to determine reproducibility; original outputs remain retained.

## Decision criteria
Daily adoption: at least 80/100; no observed loss/corruption of explicitly saved text; reliable offline reopen; practical capture and retrieval; remaining friction tolerable for a frequent solo exhibition visitor. An unrecoverable draft may still be a material adoption blocker depending on whether the UI communicates its state.
World-class: at least 92/100, all core journeys successful, no severe readability/keyboard/accessibility defect, and a distinctive high-quality first impression sustained through dense real content. This threshold is a criterion, not a desired score. Unknown criteria are not awarded as passed.
If environmental limits leave a criterion unobserved, identify the missing evidence and its effect on the decision rather than inventing a result.

## Sequence
1. Fresh iPhone 16 Pro simulator, zh-Hant/TW, normal text, delivered binary; first screen screenshot + UI hierarchy only.
2. Record first reaction before deeper interaction.
3. New original short and long entries; linked works; full-value readback; save/reopen; search including body/artist/work fragments and no results; interruption/draft/resume.
4. Largest accessibility text; software keyboard; useful narrow/short native state; complete long reading.
5. Actual bounded network disconnect on this task's disposable macOS runner, with restoration scheduled first and network observations before/during/after; write/save/terminate/reopen/read back the full original offline entry.
6. Seal score, deductions, adoption and world-class decisions, timestamp and evidence manifest before phase 2.

## Originals and publication
Original values are in inputs.json. Whole inputs are used without truncation/substitution. Reports: docs/reviews/v08/native-cold-22/. Evidence and harness: evidence/v08/native-cold-22/. Private downloads, raw archives and profiles: .artifacts/native-cold-22/. Archives are listed by path and size only.

Preregistered UTC: 2026-12-05T18:43:14.815709+00:00
