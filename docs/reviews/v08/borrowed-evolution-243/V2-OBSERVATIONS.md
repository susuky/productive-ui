# Candidate V2 — observed product behavior

This is the builder's implementation record. It does not change the sealed 240 score or adoption decisions and assigns no new score.

The main ordinary-operation runner completed 13 scenarios, all passing, with no page errors. The original V4 comparison completed five shared scenarios and one explicit observation of missing direct correction. Full files: baseline-run2/results.json and candidate-v2-run1/results.json.

## 1. Direct correction keeps the original relationship

The baseline detail exposed return, new reservation and tool-metadata editing. Its inventory form contained name, category, home, condition and note; it had zero loan-correction and zero reservation-correction controls.

The candidate's loan correction updated the existing T02 loan. A contact-only correction saved while the unchanged due date remained 2026-12-07. A later full correction saved the complete long person, contact, location, due date and multiline note. Every tool record was compared by value; started remained 2026-12-04, and the complete history remained the original borrowing event. No return/re-lend event was created.

Actual app Undo restored the preceding loan values and its full unfinished correction. Reopening that correction and saving applied the same result again. The native downloads are 05-before-loan-correction.json through 09-loan-correction-reapplied.json.

The original fixture contains no separate loan ID. A separately labeled native-file import supplied LN-2026-1204-T02; a direct location correction retained that exact ID, started date, all history and adjacent drafts. The input and resulting native export are saved alongside the other downloads.

## 2. Existing reservations keep ID and position

Correcting the second reservation changed Q03's person, contact and full note while retaining its created date and second position after Q02. The complete ordered tools and queue were compared, including all other records and historical entries.

An unfinished correction to Q02 remained intact while Q03 was corrected again. Both original neighboring drafts also survived. Native files 10-before-reservation-correction.json through 14-all-adjacent-phone-drafts.json retain the complete sequence.

## 3. Phone forms use one active layer and return precisely

The common original long reservation draft showed two open dialogs in V4 and one in the candidate. V4 returned focus to 登記歸還; the candidate returned to 續填預約. The full original text survived Back, Escape and reload in both versions.

The candidate then exercised four phone transitions: new reservation, inventory edit, loan correction and Q03 reservation correction. Each had one open dialog during input. Both the visible Back control and Escape returned to the exact corresponding current button; Q03 returned to its own edit icon. Closing detail returned to T02's row. Each unfinished field was reopened after a reload.

At the combined checkpoint, seven separate drafts coexisted: original T06 reservation, original new tool, Q02 correction, T02 new reservation, T02 tool edit, T02 loan correction and Q03 correction. Committing a correction removed that correction's draft and retained its neighbors.

## 4. Feedback occupies the existing work area

At matched scroll position zero:

| View | V4 initial ledger top | V4 after success | Candidate initial | Candidate after success |
|---|---:|---:|---:|---:|
| Desktop 1440×900 | 173 px | 240 px | 176 px | 176 px |
| Phone 390×844 | 204.859375 px | 279.859375 px | 209.1875 px | 209.1875 px |

The original full notification row displaced the ledger by 67 px on desktop and 75 px on phone. Candidate feedback/Undo kept the ledger fixed. Its touch-sized search/feedback row makes the initial ledger start 3 px lower on desktop and 4.328125 px lower on phone; after success it places the phone ledger 70.671875 px higher than V4.

The candidate's normal phone success frame shows five complete tool rows, versus four in the original success frame. The active phone detail provides Undo in its existing green status area. V2 removes the duplicate desktop feedback observed in V1.

The first V1 runner had compared desktop viewport coordinates across a 22 px scroll change. That raw failed assertion and all first images remain preserved. The corrected runner records scrollY and document position, then compares matching scroll positions. It confirmed the candidate document position stayed 176 px.

## Input and continuity checks

- Continuous native typing into the existing inventory field: complete insertion, one Control+Z, Control+Shift+Z. Values returned to the complete original and complete inserted phrase.
- Phone 390×480 at 200% text: both root and fixed-root modes, for both loan and reservation correction. All 28 required-control observations reported 100% hit reachability. The runner scrolled and clicked fields, then actually saved each form and inspected its native export. Initial font and appearance mismatch counts were zero in all four runs.
- Offline: actual service-worker-controlled reload, direct reservation correction, another reload and full native output; Q02/Q03 order and remaining drafts were preserved.
- Recovery: full native backup → UI clear → reload with zero tools and zero drafts → actual file chooser import → native re-export. Restored bytes exactly matched the backup. A subsequent loan correction preserved all neighboring drafts.
- Initial desktop, initial phone and final audits reported zero productive-ui findings, zero axe violations and zero horizontal overflow.

## Native-image inspection

Read at normal size: first desktop/phone, the original long draft, desktop success, long corrected borrower in phone detail, corrected reservation in the desktop ledger/detail, both enlarged form types, the Q03 phone editor and the offline result.

The existing material and selection identity remain recognizable. The direct correction controls sit with their records. Long names wrap in detail and in the ledger; multiline authored notes remain in the native export and editor. The phone's long detail still uses the inherited generous queue-heading spacing and requires vertical scrolling for its lower history section. That is an available future refinement, not a new scoring decision.

## Evidence map

All paths below are under evidence/v08/borrowed-evolution-243/:

- First attempts: baseline-run1/, candidate-v1-run1/.
- Corrected comparison: baseline-run2/, candidate-v2-run1/.
- Complete source: source/baseline/, source/candidate-v1/, source/candidate-v2/, source/brand/, source/fixture.json and both input files.
- Actual main harnesses: runners/compare-v1.mjs and runners/compare-v2.mjs.
- Source/measurement explanation: docs/reviews/v08/borrowed-evolution-243/FIRST-EXECUTION.md.
