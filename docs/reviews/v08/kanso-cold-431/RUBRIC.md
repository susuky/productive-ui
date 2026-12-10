# Kanso — independent cold-review rubric

Written before viewing any candidate UI or product source. Reviewer: kanso-cold-431. Task: bcbb294164cf49b2b3b832c2b1b62fd2.

## Brief and success

“I use Kanso every day. Make it more beautiful and more useful. The designer chooses the design. Preserve all notes, notebooks, versions, original attachments, relationships and unfinished drafts. Deliver a working version I can keep using daily.”

A successful result lets a regular user find an existing thought, read it comfortably, improve it, recover a mistaken edit, return later at the right place, and carry their entire working collection to another installation. The visual design should make these actions feel obvious and pleasant without demanding design decisions from the user.

## Independent scoring

Each dimension receives a 0–10 score. Weighted total = sum(score × weight / 10), on a 0–100 scale. The weights below are fixed before exposure. There is no requested grade.

| Dimension | Weight | What earns the points |
|---|---:|---|
| Visual design and information hierarchy | 22 | Deliberate typography, spacing, rhythm, color and proportion; content receives the strongest attention; empty, populated and active screens feel equally finished; the design has a recognizable point of view. |
| Daily writing and reading | 22 | Fast finding, clear selection, comfortable reading and editing, predictable keyboard behavior, native Undo/Redo, version restore, saving feedback, and return to useful context. |
| Continuity and complete ownership | 24 | Existing native values, notebooks, note relationships, versions, original attachment bytes and unfinished drafts survive ordinary work and a full export/import into an empty recipient; meaningful work continues there. |
| Small screens and enlarged text | 14 | 390px and 320px remain readable and operable; short height and enlarged text preserve the useful task area, access to actions, and coherent navigation. |
| Discovery and mental model | 10 | The next useful action is apparent; lists, notebooks, selection, history and recovery are named and placed predictably; the interface explains itself through structure. |
| Interaction finish and feedback | 8 | Focus, touch targets, loading, empty/search states and transitions behave coherently; status is truthful and calm; the interface does not make the user manage implementation details. |

Scoring anchors: 10 = exceptional and sustained through the tested work; 8 = excellent with small friction; 6 = useful with noticeable compromises; 4 = repeated obstacles; 2 = unreliable for the intended task; 0 = unavailable or unusable. Intermediate scores are allowed. Each score must cite observed evidence and concrete deductions.

A high weighted score alone does not decide adoption. A reproduced loss of original content, an unfinished draft, an original attachment, or a materially incorrect save/restore result makes daily adoption a “no” until repaired. The report will retain the numerical result and state the practical failure directly.

## First-impression protocol

Capture the first empty, populated and active views before extended operation. At each first exposure, record what attracts attention, what the product seems to be for, what I expect to do next, what feels distinctive, and what makes me hesitate. Do not revise those initial impressions after learning the interface.

View desktop first, then 390px and 320px. Preserve the actual first screenshots and note any setup friction separately. Initial inspection is limited to the visible viewport and a short orientation; later interaction evidence is recorded as later evidence.

My first-sight “exceptional” standard is a clear, intentional composition with strikingly good proportions, readable content, purposeful density and an immediately legible next action. It should feel designed for a person's own thinking, not assembled from generic application panels. Empty space earns its place by helping attention; decoration earns its place by making the product feel coherent. At 320px the product should still have a strong composition rather than look like the desktop has been squeezed.

A clean, attractive, conventional interface can score well without being exceptional. I will answer explicitly whether the first sight clears my own exceptional standard and why.

## What I would call world-class

A world-class Kanso would make keeping and returning to notes feel effortless. The current note, its context and the available next action would be clear at a glance. Reading would be as considered as editing. Native text selection and Undo/Redo would feel dependable. Revisiting a note would recover the context that matters. Small screens would feel intentionally designed. Existing work would travel completely, including history, relationships, attachments and unfinished writing.

The design must remain compelling after a real session. Quiet reliability and strong visual identity should reinforce each other. I will judge this result as a finished daily tool, using these standards rather than treating an earlier version, a passing automated check, or the amount of implementation work as the quality ceiling.

Three separate final answers are required: (1) Would I personally choose this for daily use? (2) Does first sight feel exceptional? (3) Does this ordinary request produce world-class UI/UX for an ordinary user? Each gets a direct verdict and concrete reasons.

## Evidence and working boundaries

Candidate source/build/native inputs and all other reviewers' scopes are read-only. The formal Kanso and Training Atlas projects are read-only. No Git actions, publication, or product changes. No other reviews, scores, implementation rationale, or design Skill source will be read before PRODUCT.md and scoring.json are sealed.

Only these scopes are writable: docs/reviews/v08/kanso-cold-431, evidence/v08/kanso-cold-431, and .artifacts/kanso-cold-431. Execution will begin only after an explicit slot release and exact neutral startup/native paths. Use one managed controller, ports 29400–29419 and display X431. Keep stable request IDs and resume the same running job/process/cursor. Preserve original inputs, failures, screenshots and outputs. Direct comparisons of complete native values and attachment bytes are allowed; no hashes, checksums or added integrity machinery.

The host root disk must remain below 80%. Only my own closed rebuildable artifacts may be cleaned. Do not use /mnt, touch shared port 19544/PID 3307356/tasks 176 or 177, or affect another review. Close runtime/browser children and drain the managed output before handoff.
