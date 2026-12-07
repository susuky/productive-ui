# Frame Studio cold review — pre-observation rubric

Sealed: 2026-12-07 16:07:06 UTC
Review task: 33c814af164047d6bbf91866d4d68aae
Reviewer: frame-cold-204

## Input boundary

Before sealing this rubric I read only the root AGENTS.md (returned by workspace initialization), the WebCodex task tooling skill, and docs/reviews/v08/novice-builder-201/review-setup.md. I have seen no product UI, product implementation, builder README, builder manifest, input skill, prior scores, prior reviewer conclusions, or product-author explanation. The workspace tool automatically returned a file-name status inventory; no listed review contents were opened. The setup supplies the ordinary framing-studio task, price formula, launch command, offline-cache claim, and native import location. Its claimed behavior is a test hypothesis.

No files, tasks, programs, outputs, or resources belonging to review 176 or 177 will be inspected. No product-source changes or Git commands will be made. Only docs/reviews/v08/frame-cold-204, evidence/v08/frame-cold-204, and .artifacts/frame-cold-204 may receive artifacts. Ports 24440–24443 are assigned to this reviewer. Shared port 19544 / PID 3307356 must remain untouched. Root filesystem Use% must remain strictly below 80.

## User outcome

A small studio operator should record an artwork and its original image, dimensions, frame and glass, accurate quote, due date, and production status; find the next job; inspect the original on a phone; revise the quote quickly; preserve unfinished work and finished records across closure and offline use; and download a usable customer quote. The operator delegates appearance and interaction decisions.

## Fixed 100-point product rubric

| Dimension | Points | Full-credit evidence |
|---|---:|---|
| Visual quality and first impression | 22 | Clear hierarchy; deliberate typography, spacing and color; credible framing-studio character; useful artwork presentation; controls and information balanced in desktop and phone views; finish comparable to excellent daily professional tools. |
| Task comprehension and operational efficiency | 18 | Main next actions obvious without instructions; status/identity/amount/due date easy to scan; smooth transitions between list, detail, edit and image inspection; little repeated copy or wasted vertical space. |
| Native work correctness and editing | 22 | A complete new real-data case; correct formula, units and final rounding; meaningful frame/glass/quote revisions; reliable native Undo/Redo and status changes; usable quote download; edits remain coherent through the next visit. |
| Durability, recovery and portability | 20 | Draft preserved; explicit save/reload works; native complete download restores in an independent blank environment; complete objects, relations, ordering and original-image bytes survive; another edit/save works after restore; offline cold reopening works after both server and Chrome have stopped. |
| Responsive and reading resilience | 12 | Desktop, 390px phone, 320px narrow phone and actual 200% text/browser enlargement preserve readable content, reachable controls and the critical work; long realistic Chinese and mixed-script content remains usable. |
| Accessibility and feedback | 6 | Understandable names and labels; visible keyboard focus; keyboard and touch access to essential controls; clear saved/draft/error/undo feedback; image dialogs and form states are understandable. |
| **Total** | **100** | |

Deductions will name observed effects and evidence. I will not add new scoring categories or change weights after observing UI.

## Fixed verdict thresholds

**First impression passes:** visual quality at least 18/22 and comprehension at least 14/18, with the initial desktop and phone view clearly exposing the main work and no immediately visible blocking clipping/overlap. The first-impression note is recorded before functional testing; the numerical dimensions are finalized only after all Phase 1 observations.

**World-class daily product:** at least 90/100, every dimension at least 80% of its maximum, no unresolved P0/P1 defect in the core task, and successful complete native work plus repeat visit, portable restore and offline cold reopening. A beautiful initial view alone does not meet this threshold.

**Would use every day:** at least 80/100, no unresolved core data-loss or incorrect-price P0/P1 defect, and successful second-visit editing, original-image retention, and native backup/restore. A P2 inconvenience may remain if its practical cost is explicitly accepted.

Severity: P0 = loss/corruption that prevents recovery or widespread essential-function failure. P1 = a required daily task or data guarantee fails in an ordinary realistic workflow, including a materially wrong quote. P2 = repeatable friction or degraded accessibility with a practical alternative. P3 = localized polish.

## Observation plan and stop rule

1. Run only the setup server in an owned process. Inspect 1440×900 desktop and 390×844 phone default UI, saving complete original screenshots. Open every screenshot used as visual evidence.
2. Through native UI create one realistic long-title case with an original artwork image, sizes, frame, glass, due date, quote and status. Exercise genuine native Undo/Redo, Save/reload, another edit, and preserve one unfinished intake.
3. Download the customer quote and complete native workspace file. Restore into a separate blank browser environment using the app UI. Compare full exported object structures, relations, ordering and decoded original-image bytes; perform the next edit and Save.
4. Check relevant phone image inspection, 320px layout, and actual 200% enlargement. Examine keyboard focus and the primary modal/form flow. Each extra test must resolve a specific observed risk.
5. Offline test: warm an owned persistent profile online; close the entire owned Chrome and server; launch a new Chrome process using that profile at about:blank; set the context offline before its first product navigation; inspect rendered content and stored work. No same-browser reload substitute.
6. Seal Phase 1 scores, first impression, positives, weaknesses, world-class/daily verdicts, reproduction steps, and the tested file/version scope before reading any Skill or builder rationale.
7. Phase 2 may then read the current productive-ui SKILL.md and necessary references, the builder input skill and implementation manifest/brief/first-version evidence. Evaluate the three skill claims separately from the sealed product score.

No product-state injection. DOM and accessibility inspection may describe currently rendered UI; exports and browser storage reads may support observation, never bypass native creation, Save, download or import. No added hashes, checksums, fingerprints or integrity mechanisms. Preserve failed runs and original artifacts; drain managed output and stop only owned processes/profiles at completion.
