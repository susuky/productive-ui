# Training Atlas — Independent cold review 161, Phase 1 preregistration

Status: SEALED BEFORE FIRST UI CONTACT
Reviewer: atlas-cold-161
Task: 4c725c7e89544a3c95570b085624a23f
Sealed: 2026-12-07 (UTC)
Product tested: final integrated Training Atlas build supplied after this seal.
Owned paths: docs/reviews/v08/atlas-cold-161, evidence/v08/atlas-cold-161, .artifacts/atlas-cold-161.
Reserved runtime ports: 24336–24339.

## Independence and scope

I have not viewed this product's UI, implementation, README, productive-ui skill, prior reviews, prior scores, builder reports, or neighbouring reviewer files. The required workspace bootstrap returned root AGENTS.md and a Git status listing; no listed review contents have been opened. This rubric and workload are fixed before runtime access. Product source will remain unchanged.

The question is whether an ordinary person can make this their everyday training record: quickly understand it, record real work accurately, find previous work, plan the next week, carry a growing history, and retain ownership of that history across reload, offline use, export and restore. A convincing first screen is one part of that experience.

## Preregistered scoring

Start each dimension at its maximum. Deduct only for observed failures or concrete friction, with each deduction tied to evidence and a user consequence. Related instances of one defect share a deduction; recurrence or propagation increases its severity within the dimension rather than being silently discarded.

| Dimension | Weight | What earns full credit |
|---|---:|---|
| First-contact visual craft and orientation | 15 | A coherent, distinctive hierarchy; immediately legible main task; composed spacing and typography; no competing chrome or redundant explanations; useful empty state. |
| Daily session recording and editing | 25 | Dates, exercises and actual sets can be entered at realistic speed; units and pending states are clear; editing inside existing text, selection, keyboard Undo/Redo, saving and resuming behave predictably; useful feedback without interruption. |
| Finding history and planning | 15 | Prior sessions and repeated exercises can be found; calendar/week navigation and plan-to-record relationships match what is visible; long names and dense histories remain distinguishable. |
| Persistence, offline continuity and ownership | 25 | Saved records survive reload and whole-browser offline restart; offered exports/restores preserve every raw field, identity, relation, order, timestamp and complete media bytes; pending edits have coherent outcomes. |
| Responsive and enlarged-text use | 15 | The same meaningful workflows work at all specified sizes and actual doubled descendant typography; dialogs/menus are reachable, controls retain readable meaning, and workspace height is used well. |
| Sustained coherence and everyday adoption | 5 | The accumulated record feels easier to use with familiarity; nomenclature, state transitions and navigation form one dependable routine with little housekeeping. |

### Severity schedule

- Critical: a completed ordinary operation destroys or irretrievably changes intended data, or the product cannot resume the core history after a supported operation. Deduct 12–25 points in the relevant dimension, record the full affected fields, and fail the world-class gate.
- Major: a core task is blocked, an offered persistence/restore contract loses meaningful data, a common viewport makes the primary operation unreachable, or a successful-looking action has materially wrong results. Deduct 5–11 points in the relevant dimension.
- Moderate: a repeatable workaround, avoidable navigation burden, an ambiguous pending/saved state, or material reading/selection friction. Deduct 2–4 points.
- Minor: a localized polish or efficiency defect with a straightforward route onward. Deduct 0.5–1.5 points.
- A dimension never goes below zero. Every observed failure remains in the report, including problems with zero additional deduction because they share a cause.
- Harness faults are kept in the raw log, diagnosed, and separated from product defects by the observed cause. They never erase an earlier product failure.

### Verdicts fixed in advance

- **World-class sustained experience:** total at least 92/100; visual craft at least 13.5/15; persistence/ownership at least 23.75/25; every dimension at least 80% of its maximum; no critical failure; no blocked ordinary journey.
- **Strong everyday adoption:** total at least 84/100; no critical failure; a reliable route through all ordinary tasks. A user could choose it without regularly planning around its weaknesses.
- **Usable with material friction:** 70–83.5/100 or a major defect that defeats the stronger gate.
- **Not ready for this daily workload:** below 70/100 or unresolved critical loss/blockage.
- First-sight craft and sustained world-class use receive distinct explicit findings. Scores will not be raised to meet an expected outcome; no desired score or product comparison has been supplied.

## Ordinary workload authored in advance

Fictional user: an experienced recreational lifter returning from a travel week, using three strength sessions weekly, writing technique observations and planning the next week. Data is fictional and belongs only to this isolated review account.

Create through native product controls six completed sessions over three weeks, with at least 45 actual sets in total, and a next-week plan containing three sessions. Repeated movements should reveal progression; accessory changes and a missed session should exercise calendar/history meaning. Use native features as offered; retain any mismatch between this intended record and the product's expressiveness.

Historical sessions:
1. 2026-11-17, “Lower A — controlled return after travel”: squat 3 × 5 (70, 72.5, 72.5 kg), Romanian deadlift 3 × 8 (55, 55, 57.5 kg), split squat 2 × 10 (16, 16 kg). Include sustained notes about the second-set correction.
2. 2026-11-19, “Upper A — paused bench and steady pulls”: bench press 3 × 6 (47.5, 50, 50 kg), chest-supported row 3 × 10 (30, 30, 32 kg), overhead press 2 × 8 (25, 25 kg).
3. 2026-11-24, “Lower A — longer warm-up, patient first rep”: squat 3 × 5 (75, 75, 77.5 kg), Romanian deadlift 3 × 8 (60, 60, 60 kg), split squat 2 × 10 (18, 18 kg).
4. 2026-11-26, “Upper A — keep the pause honest”: bench press 3 × 6 (50, 52.5, 52.5 kg), chest-supported row 3 × 10 (32, 34, 34 kg), overhead press 2 × 8 (27.5, 27.5 kg).
5. 2026-12-01, “Lower A — single-leg stability and a clean finish”: squat 3 × 5 (77.5, 80, 80 kg), Romanian deadlift 3 × 8 (62.5, 62.5, 65 kg), split squat 2 × 10 (20, 20 kg).
6. 2026-12-03, “Upper A — last full session before next week's reset”: bench press 3 × 6 (52.5, 55, 55 kg), chest-supported row 3 × 10 (34, 36, 36 kg), overhead press 2 × 8 (27.5, 30 kg).

Next-week plan:
- 2026-12-07: Lower A, squat 3 × 5 at 80 kg, Romanian deadlift 3 × 8 at 65 kg, split squat 2 × 10 at 20 kg.
- 2026-12-09: Upper A, bench 3 × 6 at 55 kg, supported row 3 × 10 at 36 kg, overhead press 2 × 8 at 30 kg.
- 2026-12-11: “Travel-day compact session — slow tempo and room for a late start”: goblet squat, push-up, single-arm row, with a sustained note about limited equipment.

At least one movement gets a meaningful long name such as “Rear-foot-elevated split squat — controlled three-second lowering”; session notes include paragraphs, punctuation, a non-ASCII phrase (“穩定、完整、可重複”), and explicit set numbers so mid-text edits have verifiable meaning. Add at least two distinct native media attachments to relevant sessions, preserve the original files and complete resulting exported bytes. Media may be synthetic fixtures because this is an isolated fictional record.

## Meaningful operations and evidence

1. First contact: inspect empty state and entry points before adding data. Record observed discovery burden.
2. Populate the coherent history and plans using native controls. Preserve each entered record and all native exported envelopes without normalizing away fields.
3. Retrieve the 2026-11-24 session from the populated product; compare its squat work with the following week through the available interface.
4. Edit the middle of an existing sustained note with real keyboard selection; exercise native keyboard Undo and Redo. Edit one set in the middle, save, reload and verify the exact resulting visible and exported values.
5. Leave a meaningful pending value, navigate using the product's own controls, and record the actual preservation/confirmation outcome. Resume and commit the intended record.
6. Move through calendar weeks and the next-week plan, including the planned travel session. Record the exact relationship between planned and actual data.
7. Exercise every offered native export type that claims to preserve user data and restore into a fresh empty isolated account/runtime. Compare recursively with all original raw fields retained; list each changed, added or missing path and each attachment byte difference explicitly.
8. If offline use is offered, close the entire owned Chrome process and serving runtimes. Launch a new Chrome with the same profile at about:blank, set whole-browser offline before the first product navigation, then read, edit, save, reload and native-export. Restore that export in a fresh empty isolated runtime.
9. Inspect first contact and meaningful populated state at 1440×960, 390×844, 320×568 and 390×480, both normal text and actual 2× descendant font sizes and numeric line heights (root remains 16px, zoom remains 1). Record native nonnumeric line heights explicitly. Use a stable head stylesheet and fresh explicit snapshots; newly mounted menus/forms receive new measurements and native screenshots.
10. Every image-based conclusion requires viewing its native image-tool result (each input at most 1 MiB). Original screenshots and raw measurement logs remain available, including all failed attempts.

## Execution constraints

- No real accounts, real user data, actual databases, source changes, environment/config changes, service restarts, git writes, or neighbouring review reads.
- Thin owned runtime/profile; existing shared dependencies only. Shared port 19544 is left alone.
- Keep disk usage strictly below 80%; preserve original evidence/native data before deleting only owned disposable profiles, runtime and caches.
- Managed driver timeout 7200 seconds, tty true, JSONL requests under 3950 bytes, stable request IDs. On connector pause, observe the same job/process and continue; do not restart an unknown mutation.
- Fully drain the managed driver on completion.
- No hashes, checksums, fingerprints or additional integrity mechanisms.
- Phase 1 ends with a sealed report, raw complete artifacts, exact deductions and verdict. Package/skill Phase 2 waits for a separate assignment.
