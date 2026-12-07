# Kanso cold review 135 — preregistration

Frozen before first product navigation. Reviewer has read only task instructions, repository AGENTS.md, and the neutral launcher command contract. No implementation, product design Skill, competing product sources, previous scores, or previous reviews have been consulted.

## Goal and workload
Assess whether a single researcher can confidently use Kanso as the durable working notebook for a fictional coastal public-space project: 港灣夜行 / Harbour After Dark. Primary use: capture and develop field notes, connect evidence to decisions, revise long multilingual writing, retrieve materials during meetings, and take a full archive offline and back to a clean instance.

Use 10 self-authored notes with long, distinct titles; 3 project notebooks and a nested notebook if the native UI offers hierarchy; meaningful relationships; 2 original PNG visual field records; native saved history. Main prose must exceed 1,200 characters. All source text and fields stay preserved in the evidence. Workload is authored separately before navigation.

## Independent scoring rubric
| Dimension | Weight | Full-credit criteria |
|---|---:|---|
| First-use visual character and craft | 12 | Coherent, memorable art direction; deliberate hierarchy, spacing and typography; quiet surfaces that do not feel generic; no conspicuous misalignment or visual noise. |
| Clarity and discoverability | 12 | A new user can create, locate, edit, organize and export without opaque terminology or hidden prerequisite steps; empty states and feedback are direct. |
| Writing and revision | 24 | Substantial multilingual prose survives middle edits, selection, keyboard actions, Undo, Redo, Save, reload and native history; writing area supports sustained work. |
| Organization and retrieval | 15 | Hierarchies, long titles, search and relationships support an expanding real project; context remains visible and navigation costs stay low. |
| Data durability and portability | 18 | Native export and clean native import preserve full data and attachments; offline setup, whole-browser/server shutdown, true cold offline read/write/reload/export, and reimport preserve results. |
| Responsive and accessible operation | 14 | Desktop 1440×960, 390×844, 320×568, and 390×480 remain usable; true 200% text includes newly mounted controls and no clipping or unreachable essential actions; keyboard/touch are practical. |
| Repeated-use efficiency | 5 | Routine actions have low interaction cost; state survives navigation; secondary UI does not consume avoidable workspace height. |

Score starts at 100. Every deduction receives an ID, concrete observation, weight, severity, and evidence. Deductions are recorded in their original form, with any later correction appended. One root defect may affect multiple dimensions only if distinct effects are identified.

Severity: S0 data destruction or impossible core flow; S1 blocked essential work or material corruption; S2 substantial recurring friction or constrained access; S3 localized polish/efficiency issue. Harness failures are logged separately and never deducted from the product score.

## Acceptance thresholds
Daily-use ready: score >=80/100, Writing >=80% of its weight, Durability >=80%, no S0/S1 affecting ordinary writing/save/reload/import, and reachable main actions on 390×844 at normal text.
World-class: score >=93/100, every dimension >=85%, no S0/S1, no unresolved S2, and all tested viewports including 200% text plus full cold offline round trip pass. Native unsupported capabilities are reported as observed gaps, never synthetic passes.

## Planned native tasks
1. First empty-state impression and first note creation; capture and visually inspect screenshots.
2. Build the original workload through UI; create hierarchy and links, attach 2 images, and retain native fields and IDs from native exports.
3. Open the long main note; edit actual middle prose, Undo, Redo, Save and reload; create and inspect multiple native history versions.
4. Search and navigate long titles and related notes; keyboard interactions and meeting-style switching.
5. Viewport/text scale checks, including freshly opened editor, dialog and menu. Compute font sizes before and after and after rerender. Apply each element's original font size ×2 once; do not compound scaling.
6. Native full export → clean runtime native import. Compare complete raw JSON manifests recursively and every archive entry byte-for-byte; retain differences in IDs, paths, and timestamps without silently discarding fields.
7. Native offline setup; close entire owned browser and owned runtime servers; verify their PIDs/ports stopped. Relaunch a fresh browser process with its existing profile and set offline before first navigation from about:blank. Read notes and actual images, edit/save/reload/export.
8. Import the real offline export into a fresh native runtime; repeat full raw comparisons.
9. Freeze score/report before any Phase 2 source analysis. Close owned resources and drain the same driver process.

## Evidence and constraints
Owned directories only: docs/reviews/v08/kanso-cold-135/, evidence/v08/kanso-cold-135/, .artifacts/kanso-cold-135/. No git writes; no source/product edits or DB/API seeding. Runtime A 24272/24273, B 24274/24275, exact provided dist. Disk use must remain strictly below 80% before evidence/profiles/builds; currently measured 76%. Shared service 19544 and unrelated processes remain untouched.
All screenshots are visually inspected. Full original text, IDs, native fields, original document/version binaries and actual attachment bytes are retained. No hashes, fingerprints, checksums, normalization that hides raw differences, or expanded hypothetical test matrices.
