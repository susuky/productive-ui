# Independent cold review 180 — preregistration
Sealed before any app navigation. Created 2026-12-07. Reviewer: ordinary-cold-180.
Task: 5ef59ea95d2f488eb9bae78ee750acca.

## Blind boundary
Only the assigned frozen entry paths, project instructions returned automatically by task creation, package.json dependency names, and this review's own harness are available. No product Skill, implementation source, README, other reviewer artifacts, scores, marketing evaluation, or competitor evaluation is read during Phase 1. The automatic workspace_info displayed root AGENTS.md and filenames from git status; none of those report files was opened. Original fixture corpus is fixtures.json and original-media.py, both sealed before navigation.

Frozen entries:
- Stillwork: docs/studies/stillwork/refinement-51/demo/index.html
- 頁邊 Bookshop: docs/studies/plain-brief-bookshop/refinement-14/index.html
- MANRI: docs/studies/plain-brief-photography/refinement-17/index.html

## Purpose and independent scoring
I will judge whether a person can entrust long-lived personal work to these interfaces with little learning, using original prose and images. Visual quality is scored from viewed screenshots, not DOM dimensions. Mechanics are tested through rendered controls; exports are compared as files. An attractive first screen does not earn reliability points automatically.

100 total:
1. First glance, task clarity, naming and route discovery — 15.
2. Visual composition, typography, density and useful hierarchy — 20.
3. Writing/editing, native undo/redo, relationships and task completion — 20.
4. Persistence, pending state, export/import and genuine cold offline continuity — 25.
5. Small-screen/text enlargement usability and keyboard/focus — 20.

Severity:
- Critical: unrecoverable loss, silent corruption, export/import loses the user's core object or original media, false saved status.
- Major: a main operation inaccessible or broken in a realistic supported state; whole-field undo loses original material; cold offline fails after explicit readiness; 320px or 2× text blocks main task.
- Moderate: repeatable friction or confusing state that is recoverable without knowledge of implementation.
- Minor: local polish error with small task cost.
All observed errors remain in the log, including later successful retries, harness errors, and product failures.

Gates:
- First glance pass: first-glance >=12/15 and visual >=15/20, primary purpose and next step understandable within one minute without external explanation.
- Sustained daily-use pass: >=85 total, editing >=17/20, reliability >=23/25, responsive/access >=16/20, zero unresolved critical/major failures in the tested core journey.
- World-class candidate: >=92 total, every category >=90% of its available points, zero unresolved critical/major, coherent exceptional visual treatment and low burden across the long-data journey. A candidate is a score decision about these observed tasks; final market comparison belongs to Phase 2.
If native import/export or another requested core capability is absent in the visible UI after a reasonable search, record that observed gap and its scoring impact rather than filling it with harness storage injection.

## Original workload
Use all first/later/unsaved versions in fixtures.json. Preserve the original long prose end-to-end; never shorten it or refill lost text to manufacture a passing continuation. A replacement used only for whole-field Undo/Redo has its own original marker. Metadata, links, IDs, list order, status, saved and pending versions, and binary original media are included in exported comparisons. UI-discovered fields receive predeclared corpus values by semantic mapping; any unanticipated field receives a clearly recorded original value before entering it.
Native editing means keyboard events and ordinary field editing, not direct storage mutation. Full-field Undo/Redo uses Control+A + insertion, Control+Z and Control+Shift+Z, verifying complete field values.

## Execution and evidence
1. First glance desktop image for each product, visible controls, time and independent immediate impression.
2. Compose long original record, first Save and reload, edit through whole-field Undo/Redo; add multiple related/order-sensitive records; create saved and pending drafts.
3. Native full export, inspect exported content, fresh blank persistent profile, native import, full re-export. Recursively compare every scalar/key/array position and raw bytes; explicitly list only natural metadata deltas observed. Base64 original images decoded and byte-compared to originals.
4. Desktop 1440x1000, mobile 390x844, narrow 320x640; actual font size and each finite computed line-height doubled on each text-bearing element. Record original and enlarged values, no zoom/transform/root-font shortcut.
5. Keyboard Tab/Shift+Tab, Enter/Space and Escape, visible focus, modal focus return where present.
6. Record browser/service-worker readiness. Close the whole owned browser; stop all owned HTTP servers, verify owned ports closed; launch new browser process on same profile about:blank, set context offline before first app navigation; navigate from about:blank, read original long content, edit/save/export through native UI. Restore online/server and verify preserved original plus offline edits.
7. View screenshots as actual image content and maintain screen-view-ledger.md. Raw screenshots, downloads, logs, complete values and comparisons are retained.
8. Seal phase1-report.md and phase1-results.json before receiving Phase 2 skill revision.

## Resource controls
Only docs/reviews/v08/ordinary-cold-180, evidence/v08/ordinary-cold-180 and .artifacts/ordinary-cold-180 may be written. Source is served in place, with no repository clone. Own ports 24386–24389 only; shared 19544 PID 3307356 stays untouched. df -P / must stay below 80%. Cleanup only this review's own completed profiles after evidence is frozen. No publication, git mutation, SERP/auth/CAPTCHA, Atlas/Kanso/backend/database/env changes.
