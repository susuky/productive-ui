# Atlas cold product review 401 — preregistered criteria

Sealed at 2026-12-09T15:04:03.085Z before opening the candidate UI, candidate screenshots, candidate product source, Productive UI Skill, other product reviews, or scores.

Reviewer: independent fresh product reviewer 401.
WebCodex task: 36d2776d82db4a52b690c2adff04a45c.
Allowed authoring scope: docs/reviews/v08/atlas-cold-401, evidence/v08/atlas-cold-401, .artifacts/atlas-cold-401.
Candidate product source and formal Training Atlas/Kanso repositories remain read-only.

## Exposure record at registration

Read the WebCodex task workflow and repository root AGENTS.md. The workspace API automatically included repository change/file names, but no other review contents, candidate screenshots, candidate code or scores were opened. The instruction-file listing returned paths only. These filenames will not be treated as product evidence.

## The job to be done

A person should be able to understand today's training context, inspect an original workout or note and its media, record a meaningful change, undo and redo it with familiar native editing, save it, and confidently resume later. They should be able to move their complete work to an empty recipient using the product's own continuation mechanism. The interface should make this ordinary work inviting and clear at desktop and phone sizes, with large text and native zoom.

## Independent scoring model

Score each dimension 0–10 from observed product behavior. Weighted total = sum(weight × score / 10), out of 100. Scores use the complete workflow, including first failures; successful retries are reported alongside their causes.

| Dimension | Weight | What earns a high score |
|---|---:|---|
| Routine workout and note work | 22 | The next action is obvious; history and full detail are easy to find; meaningful editing and saving fit a short daily session without avoidable navigation or repeated explanation. |
| Visual composition and hierarchy | 20 | Immediate identity, purposeful typography, clear reading order, balanced density, excellent use of vertical space, coherent controls, calm and polished empty/full/error states. Good looks must survive actual content. |
| Trustworthy editing and record/media continuity | 18 | Full original records and media remain accessible; native Undo/Redo is predictable; saves are observable; drafts and committed changes are distinguished by behavior and survive their expected lifecycle. |
| Cold return and empty-recipient continuation | 18 | Closing the whole browser and removing network availability preserves usable work; an actually empty independent recipient can accept the native output and continue the complete original records, media, and pending work. |
| Phone, desktop, large text and native zoom | 14 | Reading and task completion remain comfortable at 1440×900, 390×844, and 320×568; 200% text treatments and actual browser zoom preserve content, controls, focus and useful workspace. |
| Overall interaction coherence and comfort | 8 | Consistent mental model, meaningful feedback, keyboard/touch comfort, appropriate latency, and a sufficiently smooth recurring experience to prefer using it daily. |

## Rating anchors

- 10: Exceptional finished-product quality; a demanding ordinary user finds the work both easy and pleasurable, with no material defect in the observed scope.
- 8: Strong finished product; small friction remains, but routine work and continuity are dependable.
- 6: Usable with noticeable compromises; the user must adapt or repeat steps.
- 4: Material workflow breakdown or repeated friction.
- 2: Core work mostly fails or important content cannot be recovered through the intended flow.
- 0: The dimension cannot be used successfully.

Missing execution evidence will be stated as a method limit and will not be scored as success. Harness/setup mistakes are recorded separately from product behavior. A user-visible first failure remains evidence even if a workaround later succeeds.

## Verdict rules fixed before exposure

Daily adoption: Yes only if weighted total is at least 80, routine work is at least 8, trustworthy editing is at least 8, and no observed loss of the original records/media or ordinary saved work remains unresolved. Otherwise say no, or explicitly limited adoption if the product earns it for a narrower routine.

World-class UX: Yes only if weighted total is at least 92, every dimension is at least 8, visual composition is at least 9, and the complete normal and continuity workflows succeed without a significant unresolved defect. A merely passing checklist does not satisfy the aesthetic criterion.

The report will state an independent overall score, daily-adoption verdict, and world-class verdict. No target score or prior score will be consulted.

## Test order and evidence

1. Receive a neutral run/input packet only after this registration is saved. Start no managed exec before the parent assigns the process slot.
2. Open the candidate at desktop and phone initial states. Capture matched-size screenshots and seal a first-impression note before detailed interaction, code, or review reading.
3. Complete a routine original-record journey: locate an existing workout and note, inspect their complete text/media, make a meaningful edit, use native Undo and Redo, save, navigate away and back, and inspect the saved outcome.
4. Retain the complete original/native input and the product's native export/output. Compare actual fields/content and media availability directly where needed; add no hash, checksum, fingerprint or integrity infrastructure.
5. Exercise desktop/phone/narrow/short layouts and 200% root/body text changes separately. Actual native browser zoom must be performed through browser controls or native input and reported separately from viewport resizing, CSS zoom, or device-scale emulation.
6. Preserve a meaningful pending draft, close all owned browser processes normally, stop the relevant owned service or otherwise establish unavailable network before cold reopening, and continue saved/pending work through the UI.
7. Start a genuinely empty independent recipient with a new browser profile and empty application storage/runtime. Demonstrate its empty state before the native import/open flow. Continue the complete original records/media and pending/new work; preserve outputs before/after.
8. Seal the complete product verdict before opening candidate product source, the Productive UI Skill, other reviews or other scores. Review source only after verdict if needed for a separately labeled explanation.
9. Close owned browser/server/X processes normally, drain the single controller, retain unique evidence/native outputs, and remove closed rebuildable runtime/profile copies. Leave shared processes and all other scopes untouched.

## Evidence discipline

Use screenshots at actual recorded viewport sizes, raw command and browser observations, full native inputs/outputs, and brief observed-behavior notes. Preserve the first failure of every attempt. Prefer actual task completion over DOM-only assertions. No clone, install, dependency download, duplicate full source/dist/archive/profile copy, shared service mutation, login/Google/CAPTCHA interaction, or movement to /mnt/hdd.
