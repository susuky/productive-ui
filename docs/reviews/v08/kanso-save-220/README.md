# Kanso — explicit native save, 220

## Observed failure

The unchanged full native replay on the CSS-only 218 candidate typed the complete offline follow-up, pressed Control+S and immediately reloaded. A whole-browser offline reopening subsequently returned **1,815 characters instead of 1,821**; the final six characters, `ssion.`, were absent.

Original records:

- [Failed replay](../../../../evidence/v08/release-checks/kanso-spacing-218/native/complete-proof.json)
- [Full expected and reopened text](../../../../evidence/v08/release-checks/kanso-spacing-218/offline-reload-diagnosis.json)
- [Replay source](../release-checks/kanso-spacing-218/verify-native.py)

The deployed 213 build and frozen 213/218 source trees remain unchanged by this helper.

## Source finding

The App's Control+S action flushes HTML/pane editors and the title, then retries failed saves. It does not explicitly settle the BlockEditor collaboration document.

The collaboration layer writes each native Yjs update through IndexedDB, then records the pending edit in the existing durable draft store. Its `flushLocalUpdates` function provides an asynchronous commit barrier. The existing `DraftStore.write`, exposed as `pendingIndex.legacy`, is synchronous and already has same-tab ownership, recovery and exact-value acknowledgement.

## Candidate correction

The prepared change uses that existing pending store:

1. The explicit save action calls `flushCollab()` before its first await.
2. Each initialized active/pending document synchronously saves its current native Yjs update and existing edit-tracker data.
3. The original IndexedDB and pending-write operations complete.
4. The exact saved draft is acknowledged only after persistence succeeds.
5. Existing startup recovery applies an owned pending native update before restoring the edit tracker.

The native Yjs identities are retained. The editor's transactions and Undo/Redo history remain untouched. No artificial delay or relaxed expected text is added to the replay.

## Apply in an isolated source tree

```bash
python3 docs/reviews/v08/kanso-save-220/prepare-save-fix.py
```

The helper copies the frozen 218 source to `.artifacts/kanso-save-220/source`, changes only `src/lib/collab.ts` and `src/App.tsx`, and writes the exact two-file patch and before/after source under this iteration. It performs no actual-product, Git, backend, database or service operation.

## Runtime validation

**Pending.** The first validation must retain the original immediate Control+S → reload timing and compare the complete text, followed by the complete original-workspace cold-offline and fresh-profile restore replay. Record DOM and ProseMirror text together before save so a delayed editor transaction can be distinguished from pending disk writes.
