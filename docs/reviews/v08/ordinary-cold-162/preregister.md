# Ordinary cold review 162 — preregistration
Status: SEALED before opening any product. English is used for repository documentation.
Reviewer: independent ordinary-cold-162. Task: fb7474ac4e06484da2b1daa88fc6ad6c.

## Scope and independence
I will assess Stillwork, Book, and MANRI as finished daily-use products. Before sealing this file I have read only the assigned task, WebCodex operation skill, neutral workspace information, and root AGENTS.md. I have not opened product screens, previous reviews, scores, builder handoffs, design rationales, or the Productive UI skill.
Only final canonical runtime addresses supplied after FINAL-BUILD-READY will be used. No product edits are allowed. Review files live only in this directory, evidence/v08/ordinary-cold-162, and .artifacts/ordinary-cold-162. Preview port 19544 is preserved.

## My scoring model: 100 points
1. First-view visual quality and information hierarchy: 18. Composition, confident spacing, legible typography, meaningful hierarchy, distinctive appropriateness, coherent controls, image handling. Record the first view before reading source or filling content.
2. Daily task flow and discoverability: 27. Find the current item, understand state, edit, switch context, recover drafts, complete key actions, and return to work with few avoidable decisions. Includes working-area efficiency and reduced mode confusion.
3. Responsive and inclusive interaction: 22. All four specified sizes, actual 2x text, keyboard order and focus, touch affordances, long titles, dense realistic content, and short-screen workspace. A control that exists offscreen counts only when normal scrolling or an obvious navigation path reaches it.
4. Data durability, export, and transfer: 25. Native save/reload, full browser shutdown, offline cold restart, offline edit/export, fresh-profile native import, complete text and structured fields, drafts as promised, media, downloaded receipts, and decoded EML attachments.
5. Feedback and interaction craft: 8. Honest save/error feedback, stable selection, native undo/redo, recovery actions, predictable navigation, and absence of distracting jumps.

The category scores are earned from observed behavior; they are not prefilled. Each deduction will name the affected task, severity, evidence, and user cost. Multiple manifestations of one root failure are described together and not repeatedly deducted without separate user costs.

## Judgment thresholds fixed before exposure
Daily-use YES: total >= 80/100, daily task category >= 21/27, data category >= 20/25, and no unresolved gate failure that loses committed work or blocks the primary workflow at 1440x960 or 390x844. Missing a promised persistent draft can fail this gate when normal navigation discards substantial work without warning.
World-class YES: total >= 92/100; each category >= 85% of its maximum; every hard gate below passes; no high-severity issue remains. A fine-looking empty view cannot compensate for data loss, an unusable editor, inaccessible narrow layouts, or incomplete native transfer.
Scores under these thresholds still receive specific strengths and weaknesses. No comparison with other models or rankings is part of this review.

## Hard gates
G1 Core journey: complete each product's primary outcome through visible controls on desktop and 390x844.
G2 Saved-work durability: every committed user value survives reload and full owned-Chrome shutdown. New Chrome starts at about:blank, is set offline before navigation, then opens the saved URL, supports a real edit/save/reload, and produces its native export.
G3 Editing correctness: actual click on each tested input/editor; active element verified; complete inserted string verified; native Undo/Redo, selected-text replacement, undo-then-new-edit redo branch, Save, and reload compared to complete expected values. Focus mistakes remain in the log and are corrected without treating them as product failures.
G4 Reachability: at 390x844, 390x480, 320x568, and genuine text 2x, primary content and actions remain legible/reachable with no destructive overlap or unavoidable horizontal viewport scrolling.
G5 Full transfer: a new persistent profile imports the native export using visible controls. Compare every original and user-authored field the native product promises to preserve, complete arrays and ordering where meaningful, all media bytes, all downloaded receipt content, and all decoded EML attachments. A missing promised field fails the gate.
G6 Authentic evidence: no source patches, storage injection, substitute exports, simplified fixtures, or product changes to make the test pass. Native import may be used for substantial fictional fixture data only where the product itself exposes import, with the mapping documented and normal editing independently exercised.

## Workload and precommitment
The sibling intended-workload.json contains the complete fictional authored strings, identities, intended long book specimens, conversation/reply/draft content, inquiry notes, selection replacements, and media names. It is written and sealed now. Native immutable catalog data, generated IDs, dates, and receipt fields can be learned only from the final app: record their full original values in a separate baseline before making changes or testing restoration. Never learn a missing expected value from a restored export.
If the app's native model does not expose an authored field in this fixture, keep that difference explicit. Score the absent capability against the product's actual user-facing promises. Do not invent a supported feature, silently reduce workload, or declare a skipped portability dimension passed.
At minimum exercise five substantial Stillwork documents, multiple discussion threads with replies and unfinished drafts; multiple Book items with full metadata and long user text where offered, distinct reservation states, an unfinished multi-item cart, and actual receipt downloads; multiple MANRI photo references, long notes, all visible native JSON/TXT/EML download paths, and attachment restoration.
An explicit expected-state record must be written before each destructive/transfer stage and include complete original objects and editable strings, not selected scalar assertions.

## Viewports and true 2x text
Capture 1440x960, 390x844, 390x480, and 320x568 at first view and/or task-relevant populated states. Measure usable editor/content area and any fixed chrome. For each assessed 2x state start from a clean baseline at root 16px and zoom 1. Snapshot all rendered body descendants' computed font sizes and finite line heights. Inject only a head stylesheet using structural CSS selectors that doubles each baseline value. Do not put attributes/text on React-owned nodes; do not use MutationObserver. Re-evaluate all baseline nodes and report exact coverage, missing nodes, actual font ratios, line-height ratios, root size, and zoom. A newly opened route/state gets a fresh baseline and style pass. Inspect and operate the doubled text, rather than treating CSS generation as success.

## Native evidence and replay
Save actual downloads as files with original bytes. Use existing JSON, text, image, ZIP/MIME/email, and receipt parsers as appropriate. Compare complete field structures and bytes directly; create no hashes, digests, checksums, fingerprints, or additional integrity framework.
Retain failures, timeouts, and harness corrections in a chronological log. Screenshots support actual interaction traces. Read-only browser inspection may expose native schema after first-view observations have been captured. Do not read prior report directories.
A final report gives a separate score, daily-use YES/NO, world-class YES/NO, concrete deductions, and evidence links for every product.

## Resource bounds
Use shared dependencies and canonical static assets; no package installs or full repository copies. Own ports: 24344-24347. Keep root filesystem usage strictly below 80% and observe df. At completion stop only my server/Chrome processes and remove only my disposable runtime/profile cache. Retain fictional native files, screenshots, input fixtures, failures, and corrections.

Sealed UTC: 2026-12-07T06:21:59.354282+00:00
