# Native cold review 21 — preregistration

Recorded before viewing product screenshots, app content, implementation, build conclusions, or other reviews. Task start: 2026-12-05 14:49 UTC. Frozen candidate: a3fa2a8bf3a135096426839f6047ebd6ad3c5177. Independent worktree branch: review/native-cold-21.

## Actual goal and scope
A non-designer gives an ordinary request: an iPhone exhibition journal that captures exhibitions, works and thoughts offline and makes them easy to retrieve, with immediate visual quality. Success is a trustworthy personal memory tool that feels deliberately designed during use, including one's own long multilingual material.

Phase 1 judges the delivered product before skill prose. Phase 2 judges whether the sole installed skill deserves adoption and whether it supersedes each named competitor. Product quality and the causal strength of the skill claim are recorded separately.

## Weighted product rubric (100)
1. Visual composition and character — 20. Coherent hierarchy (6), typography and reading rhythm (6), spacing/material/color restraint (4), task-specific distinctive identity (4). A tasteful preset alone is insufficient for the top bracket.
2. Capture and navigation — 25. Discoverable first action without instructions (6), reasonable exhibition/work/note model (6), efficient writing and keyboard handling (7), clear completion and edit/recovery paths (6).
3. Persistence and interruption — 20. Empty-state behavior (3), exact draft recovery after termination (6), save and reopen exact material (6), actual network-free use and independent repeatability (5).
4. Retrieval — 15. Find original content via search (6), navigation between records without confusion (4), understandable empty/results/filter behavior (5).
5. Long reading and accessibility — 20. Long CJK/multilingual content legibility at ordinary text (7), largest practical Dynamic Type without inaccessible primary actions (7), semantic control labels/touch targets/focus clarity (6).

Evidence is graded by direct observation. A test passing does not establish aesthetics; screenshots cannot establish persistence. Unobserved criteria remain unproven and are identified instead of being silently scored as passed.

## Decision thresholds and gates
- World-class product: at least 90/100, no dimension below 80% of its weight, plus all core gates below. Its first impression must be strong and sustained across genuine user data and large text.
- Strong adoption: at least 80/100, with trustworthy core capture/save/recovery and useful retrieval. Remaining flaws must be localized and lower priority than ordinary daily use.
- Conditional adoption: 65–79/100, or a useful product with a material core gate unresolved. Name the fix that changes the decision.
- Below 65/100 or observed loss of user material: decline as a production workflow.

Core gates: (a) a new user can begin from an actually empty state; (b) the reviewer's own long entry survives draft termination/relaunch and save/relaunch; (c) its distinctive marker is searchable; (d) long text is readable to its end at ordinary and accessibility sizes; (e) primary actions are reachable and meaningful; (f) observations derive from unchanged candidate implementation.

The broader claim "a non-designer can instantly reach world-class UI/UX/front-end level on any new, existing, or already world-class product" needs reproducible evidence across those scopes. A strong native case can support capability and adoption; broad generalization is judged by the evidence actually provided in Phase 2.

## Independent native journey
First seal a visual-only verdict from the supplied screenshots. Then inspect only required project/test scaffolding. Use a unique CI workflow on macos-26 and an arm64 iOS Simulator. Launch the delivered executable into a true fresh state; inspect empty start. Create the original long title/body stored in original-input.json. Terminate while it is a draft. Relaunch and inspect restoration. Save, relaunch, reopen, search a unique body marker, read to the final marker, and inspect ordinary and large Dynamic Type. Capture screenshots plus raw test logs/AX trees where useful. Preserve each failed attempt and distinguish harness/setup failure from product failure. Do not alter product implementation, manufacture success, reuse builder conclusions, or modify the rubric after viewing evidence.

## First visual verdict format
Record the screenshot list, exposure time, overall impression, composition strengths, visible weaknesses, visual score out of 20, and provisional willingness to open/use the product. Freeze before implementation or technical-evidence exposure.

## Exposure rules
Allowed before first visual seal: assigned ordinary brief, candidate identifiers, task/runner setup, root AGENTS instructions automatically returned by workspace, and this protocol. Allowed product exposure: initial/screenshots only, executable existence/metadata. No README, build reports, prior scores, previous reviewers, skill source, test output, or builder commentary before seal.
