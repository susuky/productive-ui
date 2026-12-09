# Kanso Cold Review 403 — Sealed Criteria

Status: sealed before opening the product, its source, native workspace input, product skills, prior reviews, author diagnoses, or scores.

Task: `fe6a522b65694eba8a23bb5a1c34b043`
Review owner: independent reviewer 403.
Scope: candidate Kanso only. No candidate or production changes.
Commitment: the weights and verdict thresholds below were also sent to the coordinating reviewer before any tool or skill read. They will not be relaxed after seeing results.

## What would make this a product I choose every day?

I should be able to find my existing work, read a complete document, make a substantive change, save it, move to new work, leave a draft, close everything, and resume with my work intact. The interface should be calm, distinctive, legible and efficient while doing those things. A narrow screen and browser enlargement must retain usable access to the same work.

The evaluation concerns a working notes product with the complete supplied native workspace. A polished empty screen earns only the empty-screen portion of the visual assessment. A complete, dependable workflow earns its own credit.

## Fixed scoring

Each dimension receives a 0–10 score, with one decimal place permitted. Weighted total is reported on a 100-point scale.

| Dimension | Weight | What earns the score |
| --- | ---: | --- |
| Visual quality and first impression | 20% | Typographic hierarchy, spacing, density, composition, coherent identity, comfortable reading, a clear primary task, and a convincing empty and populated experience on desktop and phone. |
| Information architecture and retrieval | 15% | Finding a particular document among the full input, understanding location and state, navigating links/aliases, inspecting related material and returning without losing context. |
| Complete long-form editing | 20% | Reading the real full document, editing its beginning/middle/end, keyboard positioning and correction, selection, undo/redo, saving, and seeing the intended complete result. |
| Daily workflow and continuity | 15% | Finishing existing work, creating useful new work, keeping a deliberate draft, clear save state, and returning naturally after a real interruption. |
| Data fidelity, offline use and portability | 20% | Full original values, versions, links/aliases, drafts and attachment bytes survive required transitions; genuine cold offline reopening, continued work and native export function; two empty recipients receive all data and continue real work. |
| Phone and native browser enlargement | 10% | Actual operation at 390 px and 320 px and Chrome native 200% zoom: reachable controls, usable touch/focus targets, readable text, effective reflow, workable long-document editing and navigation. |

Visual quality is judged independently from technical completeness. Technical success does not raise the aesthetic score.

### Score anchors

- **10:** exceptional finish and coherence; every observed requirement in the dimension works cleanly, with no material unresolved friction.
- **9:** excellent, polished, and attractive for repeated use; only small isolated friction.
- **8:** good and usable; a few recurring inconveniences or one meaningful but recoverable weakness.
- **7:** serviceable; noticeable compromises demand attention or additional steps during ordinary work.
- **6:** tolerable for limited use; repeated friction or a weak core interaction.
- **4–5:** substantial work is awkward or unreliable; completion needs frequent workaround.
- **1–3:** a central capability is largely ineffective.
- **0:** the dimension's core outcome is absent or unusable.

Scores reflect impact, recurrence, and recovery effort. A successful retry does not erase the first failure. An automation or environment failure is recorded separately and is not attributed to the product without a product-level observation.

## Fixed verdict thresholds

### Would I choose it for daily use?

**Yes** requires all of:

1. Weighted total **at least 85/100**.
2. Every dimension **at least 7/10**.
3. No unresolved blocking loss of original work, silent truncation, or inability to complete a required core reading/writing/continuation journey.
4. The required return and transfer journeys are actually completed, with expected human edits separated from unexpected changes.

Otherwise: **No**, with the concrete limiting findings.

### Is it world class?

**Yes** requires all of:

1. Weighted total **at least 94/100**.
2. Every dimension **at least 8.5/10**.
3. Core work proceeds with no material friction, misleading success state, or need for external repair.
4. The complete tested data and required transitions meet the fidelity criteria.
5. The visible result has exceptional craft in populated, editing, phone, and enlarged states.

Otherwise: **No**. Passing technical checks alone does not imply this verdict.

## First-impression protocol

Before task exploration, preserve separate first impressions of:

1. Genuinely empty desktop workspace.
2. Genuinely empty 390 px phone workspace.
3. Genuinely empty 320 px phone workspace.
4. Fully populated desktop workspace, from the complete supplied native input.
5. Fully populated 390 px phone workspace.
6. Fully populated 320 px phone workspace.

Capture the initial visible state and write the immediate judgment before learning control behavior. If content settles asynchronously, retain both the initial and settled views. Later knowledge may explain a finding, but the first impression remains unchanged.

Immediate questions: What is the intended next action? What receives attention? Does the screen feel intentionally composed? Can I see enough actual work? Does a secondary function consume disproportionate height? Is the typography pleasant for a full working day? What would make me hesitate or close the product?

## Required working journeys

- Import/open **all** native input, not a shortened fixture.
- Locate and read existing work through the visible interface.
- Work on a real complete long document: inspect its beginning, middle and end; make meaningful changes at more than one location; make a keyboard correction; exercise native keyboard undo and redo; save.
- Create useful new work and save it. Leave a separate intentional draft with content.
- Record original data and the exact expected changes made by the reviewer.
- Shut down the whole browser process and the reviewer's own product server. Record that both have closed.
- Reopen the browser at `about:blank`, set offline **before the first navigation**, and first enter the product while offline.
- Continue substantive work offline, use the surviving draft, and export the complete native workspace.
- Start two genuinely empty recipient workspaces with separate storage. Preserve emptiness evidence. Each must receive the complete native output and support actual subsequent editing, saving, new work/draft activity, and native export.
- Perform real operations at 390 px and 320 px and with Chrome's **native 200% zoom**. CSS scaling, device emulation scale factors, and font-only scaling do not count as native zoom.

## Comparison rules

Compare the complete original values with the corresponding exported values, including all versions, links/aliases, drafts and original attachment bytes. Compare actual values and bytes directly; add no hashes, checksums, fingerprints, or integrity infrastructure.

Maintain a human-work ledger listing intentional modifications, creations and resulting expected states separately. Retain before/after raw native outputs. Report any unexpected missing, added, altered or reassociated values. Native ordering may be treated as irrelevant only where its meaning is demonstrably unordered; meaningful order is part of the comparison.

A recipient is empty only when it starts from an unused workspace/store and the product visibly confirms no user work. A cold return is cold only after the entire browser and owned server have closed, with offline established before entering the product again.

## Evidence and independence

- Read only the candidate entry, full source data, and necessary launch/runtime dependencies until the verdict is sealed.
- Do not inspect candidate implementation, skills that direct product design, prior reviews, author analyses or previous scores.
- The WebCodex task skill may be read **after this commitment** solely to operate the task tooling.
- Preserve chronological actions, first failures, retries, raw native input/output and sole evidence copies.
- Separate product findings, reviewer/harness mistakes, and environmental limitations.
- Seal dimension scores, weighted total, daily-use verdict, world-class verdict, and reasons in a review file before sending the verdict to the coordinator.
- Never change a threshold to reach a desired result.

## Operating boundary

All new materials stay within `.artifacts/kanso-cold-403`, `docs/reviews/v08/kanso-cold-403`, or `evidence/v08/kanso-cold-403` in `/home/nvidia/ping/productive-ui`.

Ports 27520–27539 and display :403 are reserved for this review. Use one managed controller only after the coordinator explicitly confirms task 400 has closed and supplies the neutral entry. Preserve its process ID and output cursor. A queued job is observed under the same job ID; do not restart an execution.

Do not touch port 19544, PID 3307356, tasks 176/177, other agents' scope, `/home/nvidia/ping/kanso`, or `/home/nvidia/ping/training-atlas`. Keep root usage below 80%, share installed dependencies, and create no large copies or archives. Preserve native outputs and sole evidence. After normal close and drain, clean only this reviewer's expendable profile/cache. No Google/external login or CAPTCHA work.

## Pre-access record

The task API's workspace information returned root AGENTS.md and a repository-wide changed-file inventory. No listed prior review content, screenshots, scores, product code or design skill was opened. The rubric and thresholds were fixed before that call.
