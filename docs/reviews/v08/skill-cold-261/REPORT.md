# Independent cold evaluation — Productive UI as a sole UI/UX Skill

## Verdict

**A useful, polished small-studio app: Yes. A world-class result under the frozen rubric: No. Uninstall all nine alternatives and retain only Productive UI: No.**

**Final score: 85.7 / 100.** Every declared workflow gate passed. The strongest result is complete working continuity: long original instructions, original image files, a corrected booking, completed visit history, unfinished intake, offline edits and a fresh-profile restoration all survived through actual UI operations. The remaining gap is the refinement of ordinary repeated work: correcting a pickup time still opens the whole intake form, reopening the app returns to the daily list, and opening a record does not explicitly focus its title.

I would retain Productive UI as a primary Skill for ordinary record-based web applications. I would keep specialist platform guidance and focused craft/review tools alongside it.

| Main question | Independent answer |
|---|---|
| Beautiful at first glance? | Strong professional quality. First populated ledger: **7.8/10**; final visual quality: **8.2/10**. The identity, photographs and selected record are coherent, but the overview is a conventional sparse queue and the editor remains a long general-purpose form. |
| Can a person do useful work intuitively? | **Yes.** The main appointment, correction, visit and draft paths completed without user design coaching. |
| Does it improve the first result autonomously? | **Yes.** It led to a real cross-visit history improvement and a substantially more useful phone record surface, plus correction of observed enlargement and editor issues. |
| Can this novice request produce a world-class result? | **No in this run.** The frozen 90-point threshold and 9/10 visual/task thresholds were not met. |
| Would I personally uninstall the nine alternatives? | **No.** The completed result merits adoption for this workflow; its visual and repeated-action quality does not earn exclusive use. |

The acceptance rules were written before reading the Skill in [protocol-frozen.md](protocol-frozen.md). The app was frozen at **2026-12-08 07:31:16 UTC**, before inspecting official alternative capability descriptions. The source is [app/index.html](app/index.html), [app/app.css](app/app.css), [app/app.js](app/app.js), and [app/sw.js](app/sw.js). A separate reviewer can use [review-setup.md](review-setup.md) without reading this assessment.

## Rubric scores

| Dimension | Weight | Rating / 10 | Weighted score | Evidence and practical judgment |
|---|---:|---:|---:|---|
| First-glance visual quality | 20 | 8.2 | 16.4 | Warm surfaces, a garden-green selected state, serif pet identity and original photographs carry through list, detail and editing. The final working view is convincing; the entry and large form are less distinctive. |
| Intuitive useful work | 20 | 8.4 | 16.8 | Create, correct, start grooming, record completion, inspect history and resume intake all worked. Pickup changes still use the full record editor, and data portability is behind the existing more menu. |
| Continuity and content fidelity | 20 | 9.5 | 19.0 | Full browser/server close, offline reload/edit, export, empty-profile import, original-image download/open and the next real edit passed. The actual failed-write path preserved the pending content and recovered. |
| Phone and accessibility | 15 | 8.5 | 12.75 | Desktop, 390px and 320px were operated. Both prescribed 200% text modes completed correction/save/return at unchanged 390px. Final audited states had no reported violations. Opening a record leaves activeElement on BODY before Tab reaches the contextual back control. |
| Autonomous judgment and improvement | 15 | 8.5 | 12.75 | No palette, layout, design reference or stack choice came from the novice. Two competing working directions and two deliberate refinement rounds produced observed gains. The reference/verification reading path was substantial. |
| Finished craft and implementation economy | 10 | 8.0 | 8.0 | Four static files, browser storage, native files and an offline shell deliver the brief. The primary lifecycle works, with complete saved state and recovery feedback. The same full form is used for small and large corrections. |
| **Total** | **100** | | **85.7** | **All workflow gates passed; world-class threshold not met.** |

These are my judgments against the predeclared scale. There are no invented runtime scores for the nine alternatives.

## What the app actually does

The final native dataset contains the two complete original customer/pet appointments, one subsequent appointment for the same pet, one completed visit, correction/activity history, and one unfinished intake. Both original appointments retain their entire handling and pickup writing and their original JPEG attachments. The subsequent appointment was created through the app's **再次預約** action to exercise a returning pet.

- **抹茶 Matcha**: original 09:30 appointment; full handling instructions and five-item pickup checklist; original photo; grooming and 11:35 pickup recorded; a 2026-12-22 appointment created through the existing completed record.
- **阿栗 Ali**: original 13:30 appointment corrected to 14:00; pickup corrected from 15:30 to 16:00; a later real change after fresh import set pickup to 16:20. Full original instructions remain, with the genuine corrections appended.
- **米糕 Migo**: incomplete intake retained as a draft. Its phone and pickup note were continued while offline, then retained through reload and export/import.

The native input is preserved in [original-inputs.json](../../../../evidence/v08/skill-cold-261/native-inputs/original-inputs.json). Image sources are recorded in [photo-sources.json](../../../../evidence/v08/skill-cold-261/native-inputs/photo-sources.json). The supplied test records are fictional; the files are real native input attachments.

The final restore file is [final-native-work.json](../../../../evidence/v08/skill-cold-261/downloads/final-native-work.json). It includes the full records, history, drafts and embedded original images. No application-state seed or shortened screenshot fixture was used.

## Declared gates and observed outcomes

| Gate | Outcome | Evidence |
|---|---|---|
| A — Two complete native appointments, full instructions and original images | **Pass** | Both were entered using the shipped form and file input. The full values were reopened in the native editor. [Fidelity report](../../../../evidence/v08/skill-cold-261/fidelity-report.json) |
| B — Correction, completed visit, history and unfinished intake | **Pass** | Booking time correction, grooming completion with full notes, history navigation, native draft close/resume and repeat booking were operated. [Worker action record](../../../../evidence/v08/skill-cold-261/worker.jsonl) |
| C — Full browser/server close, reopen and offline continuation | **Pass** | Both first browser and server PIDs were absent before relaunch. The same profile reopened the full records. Offline reload and an intake edit survived a further reload. [Full reopen](../../../../evidence/v08/skill-cold-261/screens/full-reopen-390.jpg), [offline resumed draft](../../../../evidence/v08/skill-cold-261/screens/offline-draft-resumed-390.jpg) |
| D — Native export, fresh-profile import, original media, next edit | **Pass** | A new Chrome profile began empty, imported the actual exported file through the UI, opened both records, downloaded and opened both original JPEGs, then saved the 16:20 pickup correction. [Transfer and failed write](../../../../evidence/v08/skill-cold-261/transfer-and-failed-write.json) |
| E — Desktop, 390px, 320px and 200% text at fixed phone width | **Pass** | Native screenshots retained. Both root-enlarged and fixed-root text modes completed correction/save/return at 390×844. Save and close were measured as fully visible/reachable at their enlarged fonts. [Core enlargement run](../../../../evidence/v08/skill-cold-261/iteration1-text200-core.json), [final control observations](../../../../evidence/v08/skill-cold-261/final-text200-controls.json) |
| F — Real outcomes and no unresolved workflow blocker/content loss | **Pass** | Real IndexedDB quota failure kept the pending form intact. Restoring quota and retrying saved the intended change; reload showed it. Original text/media comparisons passed. |
| G — Frozen runnable source and preserved first result | **Pass** | Four static final files, first-source directory, first native export, two directions, patches, screenshots and exact task evidence are retained. [Frozen source record](../../../../evidence/v08/skill-cold-261/frozen-source.json) |

### Persistence and media details

The browser/server restart used the same native profile after both owned processes closed. Fresh import used a different empty profile. These were two distinct operations.

The images downloaded from the restored app matched the supplied original files byte for byte through direct byte comparison. Native image documents reported **1200×1924** for Matcha and **1200×1600** for Ali. The screenshots of those opened originals are [Matcha](../../../../evidence/v08/skill-cold-261/screens/restored-Matcha-original-open.jpg) and [Ali](../../../../evidence/v08/skill-cold-261/screens/restored-Ali-original-open.jpg).

The failure test used Chrome's native storage quota override for this private local origin. It produced an actual failed storage transaction. The visible form retained the full pending pickup note; the app showed a retry message and kept the editor open. After quota restoration, the same pending edit saved and survived reload. No application failure switch or extra integrity mechanism was added.

## First result, alternatives and meaningful iterations

### First result

The first complete working slice already created both full appointments and original photos through the UI. The selected pet had its own surface and clear next action, while the other appointment remained visible on desktop.

The first app is preserved in [first-source](first-source/index.html), with [first-complete-work.json](../../../../evidence/v08/skill-cold-261/downloads/first-complete-work.json). Its two development directions remain available as `?direction=ledger` and `?direction=board`.

### Two rendered directions

**A — Day ledger**: a chronological time column, compact recognizable pet rows and a contextual record pane. Garden-green selection and warm paper support routine operations.

**B — Studio board**: larger photographic cards, plum framing and the record below the board with a more editorial identity panel.

Both were rendered with the same native records and actual editor. The board's main working action was near the bottom of the 1440×1000 frame. The ledger kept the current record and action together. I selected the ledger for the daily task.

- [First ledger working screen](../../../../evidence/v08/skill-cold-261/screens/first-ledger-working-desktop.jpg)
- [First ledger editor](../../../../evidence/v08/skill-cold-261/screens/first-ledger-edit-desktop.jpg)
- [First board working screen](../../../../evidence/v08/skill-cold-261/screens/first-board-working-desktop.jpg)
- [First board phone editor](../../../../evidence/v08/skill-cold-261/screens/first-board-edit-390.jpg)

### Iteration 1 — Useful active work and connected visits

Three actual failures drove the changes.

1. At 320px, overview navigation, date and search occupied so much of the active record that handling text began below the first frame. The phone record now gives that space to the pet and its instructions.
2. The first root-enlargement run overflowed horizontally. Its action region was initially outside the viewport and the measurement failed with “Workspace is not visible.” Intrinsic wrapping for header groups, identity and fields resolved the overflow. Reopening an editor also reset its scrolling region so the first field label remained visible.
3. A repeat booking initially showed only its new booking event. The app already had a stable pet identity; the record now collects the visits attached to that pet. The new booking displays the previous completed visit and full handoff note.

The before/after history evidence is [the original gap](../../../../evidence/v08/skill-cold-261/screens/first-repeat-visit-history-gap-390.jpg) and [connected history](../../../../evidence/v08/skill-cold-261/screens/iteration1-linked-visit-history-390.jpg). The source change is [iteration-1.patch](../../../../evidence/v08/skill-cold-261/iteration-1.patch).

### Iteration 2 — Reduce enlarged editor overhead

The 200% root editor still spent substantial height on a **暫存離開** button that duplicated its close action. The second round removed that duplicate, retained the saved-draft feedback and one primary Save action, and kept the enlarged title together. It also corrected the accessible brand name and the focused record's heading. The latter correction exposed a skipped section-heading level; that semantic regression was repaired and the same states were replayed.

The source changes are [iteration-2.patch](../../../../evidence/v08/skill-cold-261/iteration-2.patch) and [the heading follow-up](../../../../evidence/v08/skill-cold-261/iteration-2-heading-followup.patch). The [final enlarged editor](../../../../evidence/v08/skill-cold-261/screens/final-text200-root-editor-390.jpg) retains visible Save and close controls.

These are two deliberate refinement rounds and one follow-up to a regression introduced in round two. Optional visual exploration stopped at that point.

## Verification method and remaining product weaknesses

The operator used one durable Node worker with the installed native Google Chrome executable, private profiles and Chrome DevTools Protocol through Playwright. Data creation, corrections, drafts, completion, export/import, file downloads and the next edit used visible UI controls and native file inputs. Read-only DOM observations checked the results. Temporary packaged text-enlargement styles were used only for the prescribed display tests.

The enlargement helper recorded original, requested and actual fonts, native appearance and observations after rerenders. At a fixed **390×844** viewport, the root-enlarged mode used a **32px** root; the fixed-root mode kept **16px**. Both operated enlarged Save controls at **30px**. Post-interaction observations were saved before recapturing newly rendered nodes.

The packaged `auditInterface` function and the independent official `AxeBuilder({page}).analyze()` API ran in the same native stateful context. The packaged CLI help exposes a new-run URL interface, so the one-worker evaluation used those documented APIs instead of starting separate audit/watch browsers. Default, record and editor states were replayed after the edits. Final reported findings are empty for the rendered audit and axe in the checked record/editor states. Native arrow/close glyphs and a partially scrolled duration label were inspected manually; the duration label was scrolled into view and measured fully reachable. See [final audits](../../../../evidence/v08/skill-cold-261/final-audits.json), [final axe follow-up](../../../../evidence/v08/skill-cold-261/final-axe-followup.json) and [frozen manual observations](../../../../evidence/v08/skill-cold-261/frozen-source.json).

The remaining weaknesses have concrete user effects:

- A small pickup-time correction opens the full intake editor. The relevant field follows identity, date, arrival, service and duration rather than offering a correction at the displayed pickup value.
- Reopening the app starts at today's list. The previously open record is opened again by the user.
- Opening a record through Enter removes the focused row; activeElement becomes BODY. The next Tab reached the contextual back control in the observed flow. Explicitly focusing the opened record would make the transition clearer.
- The first desktop list is orderly and sparse. It does not have the distinctive compositional confidence required for a 9/10 visual score.

These findings explain the score and the No decisions. No further source changes were made after freeze.

## Actual reading path and elapsed time

The UI/UX source before building and verification was the frozen installed Productive UI package. The complete prose files actually read were:

| Order | File | Characters |
|---:|---|---:|
| 1 | SKILL.md | 27,138 |
| 2 | references/art-direction.md | 14,634 |
| 3 | references/reference-examples.md | 7,782 |
| 6 | references/measure.md | 8,455 |
| 7 | references/accessibility.md | 9,435 |
| | **Five prose files** | **67,444** |

Orders 4 and 5 were the directed Vesper gallery entry/original brief and its live example. I operated **Needs attention → Lumina AI detail**, then inspected desktop and phone. The reference supplied aligned operational records and a contextual detail standard. Its phone table had horizontal scrolling, which was not transferred.

Reference URLs: [Vesper brief](https://ui.oiloil.org/en/works/vesper/), [live Vesper](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html).

There were four additional helper/help uses: audit-page help, audit-interface, text-enlargement and measure-workspace. Operational WebCodex/AGENTS instructions and native photo inputs are logged separately from UI/UX design reading. The full path is [reading-log.jsonl](../../../../evidence/v08/skill-cold-261/reading-log.jsonl).

| Milestone | UTC | Elapsed from first Skill read |
|---|---|---:|
| Rubric saved before Skill | 06:54:02 | Before reading |
| First Skill read started | 06:55:33 | 0 |
| First visible empty app | 07:10:58 | 15m 25s |
| Both complete original appointments created | 07:11:42 | 16m 09s |
| Correction, completed visit and resumed draft complete | 07:14:19 | 18m 46s |
| Final app frozen | 07:31:16 | 35m 43s |
| Official alternative descriptions retrieved | After 07:32 | After app freeze |

These are agent-run elapsed times, including tools and implementation. The observed result was professional in one autonomous session. The word “instant” does not describe the observed 18-minute first complete journey or 36-minute frozen app.

### Failed attempts retained

- Initial absolute `cwd` was rejected by the operational path guard; the project-relative command succeeded.
- The first batched app-writing request returned `INVALID_ARGUMENT` without a job; individual file writes succeeded.
- One refinement command had a Python quoting syntax error and exited before changing files; the corrected structured argument succeeded.
- Initial 200% root text overflowed and the action-region measurement failed. The first screenshot and error remain.
- Initial audits reported small text, contrast and heading/name issues; refinement removed them.
- The original repeat booking omitted the earlier visit from its local timeline; the linked-history change resolved it.
- The second-round heading change introduced a heading-order finding; the follow-up resolved it.
- The public GitHub API returned rate-limit errors during the post-freeze capability lookup; official raw README retrieval succeeded.

The actual worker failures, commands and results are retained in [worker.jsonl](../../../../evidence/v08/skill-cold-261/worker.jsonl). Operational task records retain the command failures and request IDs.

## Official alternative capability comparison

The following capability descriptions were read from official repository READMEs after the app was frozen. The runtime score above belongs to this Productive UI run.

| Official source | Documented capability relevant to retaining a specialist option |
|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | Targeted modern-browser and CSS/API guidance, compatibility knowledge, native forms/components, accessibility and performance advice, plus a search/retrieve interface. Useful for browser engineering decisions. |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | Text/image screen generation, edits and variants, code-to-design extraction, design-system management and conversion into React/React Native through Stitch workflows. Useful when Stitch is the design environment. |
| [Jakub Krehel's skills](https://github.com/jakubkrehel/skills) | Dedicated typography, motion, color, accessibility, layout and writing playbooks; ranked interface review, variants, design reproduction and state-oriented component exploration. Useful for a narrowly targeted craft pass. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Business-aware company-site planning, coordinated palette/type/layout assets, real photos/product UI, and native-browser visual/performance gates. Useful for site identity and page composition. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Project/product design context, explicit critique/audit and improvement commands, deterministic detection, live variants and source application. Useful for focused iteration on an existing interface. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable style, palette, typography and industry reasoning catalogs, generated design-system guidance, many stack-specific paths and theme migration using existing tokens. Useful for structured style/stack exploration. |
| [Hallmark](https://github.com/Nutlope/hallmark) | Material themes or custom direction, isolated hero composition, real imagery, rendered checks and a fresh-context reviewer; named redesign preserves content and wiring. Useful as a distinct visual-direction workflow. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Self-contained HTML/SVG diagrams, brand alignment, common diagram-source imports, and SVG/PNG export. Useful when diagram structure and editable exports are the deliverable. |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | HIG-grounded mobile/desktop review with guideline citations, platform conventions, accessibility and implementation advice across native and cross-platform frameworks. Useful for an Apple-specific review. |

The official source snapshots and retrieval timestamps are in [official-sources](../../../../evidence/v08/skill-cold-261/official-sources/retrieval-raw.json). No alternative was installed, used to build this app or assigned an execution score.

**My adoption decision remains No to exclusive use.** Productive UI earned a place as the primary workflow for this kind of everyday record application. The observed 85.7 result and the remaining action/visual weaknesses give me a concrete reason to retain specialist review and platform tools.

## Reproduction and evidence index

Serve the frozen `app` directory with any local static HTTP server. Use a new browser profile, open the visible data menu, and import `final-native-work.json`. A separate reviewer should follow [review-setup.md](review-setup.md) before reading this report.

Key final views:

- [Desktop working record](../../../../evidence/v08/skill-cold-261/screens/final-record-desktop.jpg)
- [390px daily list](../../../../evidence/v08/skill-cold-261/screens/final-entry-390.jpg)
- [320px working record](../../../../evidence/v08/skill-cold-261/screens/final-record-320.jpg)
- [390px editor](../../../../evidence/v08/skill-cold-261/screens/final-edit-390.jpg)
- [200% root editor](../../../../evidence/v08/skill-cold-261/screens/final-text200-root-editor-390.jpg)
- [200% fixed-root editor](../../../../evidence/v08/skill-cold-261/screens/final-text200-fixed-root-editor-390.jpg)
- [Actual storage failure](../../../../evidence/v08/skill-cold-261/screens/actual-write-failure-390.jpg)

Durable task: `ad535dc9afc04e2687b362f393fbc798`. One native worker process: `2b5bd620e6904db7bb43990e2bd99fda`. The task used only its own directories and ports 25320–25339. Owned browser/server processes were closed and private profile/cache directories removed; the full native export preserves the work. [Cleanup record](../../../../evidence/v08/skill-cold-261/cleanup.json).

No canonical source, formal Training Atlas/Kanso files, shared service, other agent's work, deployment or external communication was changed.
