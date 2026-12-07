# Kanso evolution 198 — native editing and offline capture

**Final isolated candidate 1d is complete:** `/assets/index-BWtQ8J1p.js`. It fixes the three reproduced current-baseline failures: whole-field deletion producing an empty page link, offline metadata saves showing a misleading red sync failure, and original-attachment quick captures that could not be committed offline. The completed native chain covers full original workload import, editing and Undo/Redo, Save/reload, original media downloads, reconnect, whole-Chrome/server-off replay, and an independent empty-workspace restore followed by another edit.

The immutable [cold-169 review](../kanso-cold-169/phase1-sealed.md) remains **90/100**, daily adoption No and world threshold No, on its reviewed integration168 build. This implementation task assigns no new score. Its source baseline is the newly captured actual E2sqrpv6 build. Relation labels, the CSV media insertion flow and Escape focus behavior described in 169 were not changed in this task.

## Exact source delivery

| File relative to Kanso | Captured before bytes | Final after bytes | Change |
|---|---:|---:|---|
| src/components/EditorRichContent.tsx | 27,505 | 27,472 | Remove pageLink's precedence over paragraph, so native whole-field deletion leaves a normal editable paragraph. |
| src/components/SaveStatus.tsx | 3,686 | 3,710 | Keep locally saved metadata in pending state while sync is offline; preserve actual local errors and conflicts. |
| src/lib/localNotes.ts | 2,355 | 2,380 | Add the internal marker for pending local original attachments. |
| src/App.tsx | 265,760 | 265,803 | Connect local original-file capture and sync, enable native offline commit, remove the obsolete prohibition, and defer an empty optional remote properties lookup for a pending local note. |
| src/lib/offlineWorkspace.ts | 13,969 | 14,105 | Include complete local original media in the existing native workspace export and omit the internal marker. |
| public/sw.js | 13,976 | 14,641 | Serve originals that only exist locally and expose existing WindowClient liveness for atomic draft recovery. |
| src/lib/localCapture.ts | New | 7,627 | Store complete original file bytes/metadata using existing IDB and CacheStorage, and sync through the existing native import and metadata API. |
| src/lib/captureDraft.ts | 5,488 | 6,229 | Recover an orphaned closed-window draft using SW client liveness; preserve active-tab ownership and the existing no-SW path. |

[Full pre/post manifest](../../../../evidence/v08/kanso-evolution-198/candidate-1d-source-manifest.json) · [complete eight-file patch](candidate-1d.patch) · [narrow 1d change from 1c](candidate-1d-from-1c.patch) · [full final postimages](../../../../evidence/v08/kanso-evolution-198/source-candidate-1d/).

The runnable thin snapshot is `.artifacts/kanso-evolution-198/source-candidate-1d`; its build output is that snapshot's `dist` directory. Shared dependencies are reused. The observed missing pure-source dependency closure was copied as 37 files, 537,708 bytes, and remains in [readonly-build-dependencies](../../../../evidence/v08/kanso-evolution-198/readonly-build-dependencies/). Earlier source snapshots and all failed build/run logs remain retained.

The actual Kanso tree was read-only throughout candidate construction. Current concurrent edits in App, EditorRichContent and SaveStatus were captured separately. The [read-only current-source merge proposal](../../../../evidence/v08/kanso-evolution-198/actual-source-merge-proposal/verification.json) preserves those changes and keeps integration separate from the frozen candidate proof. Root owns actual integration and deployment.

## Results against the matched current baseline

| Native action | Captured E2 baseline | Candidate result and proof |
|---|---|---|
| Select all native body text, Backspace, rewrite, Save/reload | Creates and persists one empty-target page-link block. | Zero new empty-target links; native whole-field Undo/Redo and rewritten content survive Save/reload. [1a native chain](../../../../evidence/v08/kanso-evolution-198/candidate-1a-native/verification.json). |
| Offline title/metadata Save/reload | Local data are saved, but status becomes a red sync failure. | Full title/body persist with locally saved/pending feedback. The body-only baseline path was already correct. [Baseline focused run](../../../../evidence/v08/kanso-evolution-198/baseline-focused-continuation/verification.json), [candidate native chain](../../../../evidence/v08/kanso-evolution-198/candidate-1a-native/verification.json). |
| Commit the full original pending text and TXT while offline | Save is disabled. | Native TXT/PNG chooser, Save/reload, complete native export and cold reopen pass. [1b native chain](../../../../evidence/v08/kanso-evolution-198/candidate-1b-native/verification.json), [final 1d chain](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/verification.json). |
| Recover an original pending draft after complete browser closure | A stale owner could leave the UI empty while complete data remained durable. | Original text/file/destination recover without reset; an active second tab retains its separate draft. No-SW and actual 404 JSON fallback paths pass. [Diagnosis](../../../../evidence/v08/kanso-evolution-198/candidate-1a-capture-diagnosis/), [1b recovery](../../../../evidence/v08/kanso-evolution-198/candidate-1b-native/verification.json), [final fallback](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/verification.json). |
| Reconnect a locally committed original-file capture | New path introduced by this candidate. | Existing native import returns 201 and metadata PATCH returns 200; originals remain byte-exact, local-only cache markers are removed after success, and ordinary network-first behavior resumes. |
| Open a valid pending local note | 1b exposed a false optional-properties “not downloaded” error. | Final 1d Save/reload and whole-cold reopen retain text/media with the correct pending status; a genuinely unavailable remote note retains its error and retry action. |

All source-specific continuations remain attached to the exact build that produced them. 1a is ZxfXxiZl; 1b is CypX_o8E; 1c is 5akxMcZq; final 1d is BWtQ8J1p.

## Full native transfer

The seven original fixture files total **420,385 bytes**. The original baseline ZIP has four full notes, 12 versions, five notebooks, three relationships, nine aliases, two saved attachments, and one complete pending capture with its original TXT. The full original PNG is 25,034 bytes at 1000 × 700; CSV is 309 bytes; TXT is 287 bytes. [Original fixture inventory](../../../../evidence/v08/kanso-evolution-198/original-fixture-inventory.json).

| Final native artifact | Bytes | Notes / versions / saved attachments / pending |
|---|---:|---|
| [Final 1d cold export](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/008-native-cold-after-sync-complete.zip) | 181,940 | 7 / 14 / 6 / 1 |
| [Independent native re-export](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/005-fresh-native-reexport.zip) | 181,977 | 7 / 14 / 6 / 1 |
| [Next native edit and Save/reload export](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/008-fresh-next-edit-native-full.zip) | 187,808 | 7 / 15 / 6 / 1 |

The final fresh import preserves all **21 existing current-document/version binaries byte-for-byte and as complete decoded objects**, all original attachment bytes and metadata except enumerated delivery paths, all IDs/orders, and the entire pending capture object/file. The next edit appends one native paragraph to the fourth original note and adds the normal saved version; its original 26 blocks stay exact.

The original169-to-final audit separately checks the original input, rather than only comparing two generated exports. All four complete original note contents remain, including the originally observed malformed link in the imported fixture. The intended title/append edits are enumerated. All 12 original version objects, nine original aliases, notebooks, directed links, remaining workspace fields and original media remain. The original TXT draft is deliberately committed into note `98073cda-0fab-4a02-b061-3be289eaa680`; its complete text, selected destination, original TXT metadata and bytes are preserved. The other tab's full CSV pending capture stays unchanged through reconnect, cold reopen, fresh restore and next edit.

See [native-transfer-proof.md](native-transfer-proof.md) for every delivery/metadata difference, raw-byte findings, exact event sequence and full comparison links.

## Actual layout and view evidence

Matched capture frames use the same complete original text, original TXT and destination at 1440 × 1000, 390 × 844 and 320 × 568, both normal and true 2× text, plus actual Chrome 200% zoom. Root font remains 16px and CSS zoom 1. Every visible font and finite line height is accounted for; all settled doubled-text mismatches are zero.

Removing the obsolete offline-only notice reclaims **35px** normally, **54px** at desktop/390 true 2×, and **92px** at 320 true 2×. Native Save becomes available without adding a new secondary row. The textarea retains its complete value and native scrolling.

[Matched measurements](matched-measurements.md) · [37 prior actually viewed frames](screen-view-ledger-through-1c.md) · [15 final actually viewed frames](screen-view-ledger-final.md). Total individually inspected frames: **52**.

## Gates and retained history

- Final [TypeScript and Vite build](../../../../evidence/v08/kanso-evolution-198/candidate-1d-build.json): both exit 0; 803 output files; exact BWtQ8J1p entry.
- Final [reconnect and whole-cold native verification](../../../../evidence/v08/kanso-evolution-198/candidate-1d-reconnect-cold/verification.json): complete.
- Final [independent empty restore and next edit](../../../../evidence/v08/kanso-evolution-198/candidate-1d-fresh-restore/verification.json): complete.
- [Original169-to-final full audit](../../../../evidence/v08/kanso-evolution-198/final-original-native-audit/verification.json): all three stages complete.
- [Exact reconnect Markdown differences](../../../../evidence/v08/kanso-evolution-198/native-markdown-reconnect-differences/verification.json): complete; one updated timestamp and two attachment paths, with all prose unchanged.
- [Failure ledger](failure-ledger.md): original failed runs, source observations and narrow continuations.

Native runtimes ended with exit 0 and their ports closed. The final freeze helper checks all owned ports 24430–24433, shared 19544/PID3307356, focused document links and exact source pre/post bytes before deleting only inactive owned profiles/runtime data. Its receipt is recorded at `evidence/v08/kanso-evolution-198/final-freeze/verification.json`. All evidence, full original native files, snapshots and failures remain.
