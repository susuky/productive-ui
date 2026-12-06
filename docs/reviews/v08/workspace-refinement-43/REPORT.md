# Workspace refinement 35 — first document from an empty profile

The independent cold review 42 opened the previous frozen Workspace 34 and found that both first-document controls did nothing. Its frozen target and original verdict remain unchanged.

## Cause and change

The new outline-menu listener was attached unconditionally, although an empty document view has no outline menu. Opening the document route directly aborted initialization before showing the application shell. Navigating from an already opened conversation view rendered the empty state but stopped before attaching the New controls.

The repair binds the outline handler only when that control is rendered. Opening Document actions also closes the counterpart only when it exists. Existing menu behavior remains in the required integrated browser gate. The service worker and asset query version advance to 35.

## Operated before and after

| Empty-profile path | Before | After |
|---|---|---|
| Direct desktop document route | Initialization error; app stays hidden | Create, full text entry, save and reload pass |
| Conversation view → Documents → New | New control has no handler | Create, full text entry, save and reload pass |
| Conversation view → Documents → New document | Empty-state control has no handler | Create, full text entry, save and reload pass |
| Direct phone document route | Initialization error; app stays hidden | Create, full text entry, save and reload pass |

The complete authored input is retained in the evidence. Each new note is downloaded through the native notes action, reopened and downloaded again; every note field and ID is equal. A separate empty context imports the original complete cold-39 workspace through the file chooser, reopens and exports it. The whole workspace object is equal, including its original records, IDs, activity and relationships. Only the export envelope time differs.

The required browser gate now creates a document from a fresh default entry before importing any fixture. It operates both desktop create controls and the phone header control, checks complete native records after reload, and records browser errors. Existing checks remain in place.

## Evidence

- [Exact patch](source.patch)
- Complete source-before and source-after directories beside this report
- [Raw before/after operations, complete native downloads and original workspace comparison](https://github.com/susuky/productive-ui/tree/main/evidence/v08/workspace-refinement-43)
- [Frozen repaired application](../../../studies/stillwork/refinement-35/demo/)

The first direct-route timeout is retained as the observed product failure. Two additional harness attempts are retained: a legacy navigation selector was replaced with the actual visible control; an extra outline-menu probe targeted a menu hidden by the desktop inline-outline layout. The final first-create comparison uses the actual available controls. No original product score is changed.

## Final integrated checks

The required browser gate passes **24/24**, including the new empty-profile document operation. The repository checker exits 0. Both original logs are retained. The initial repository check found two archived README links whose relative base changed; the links are corrected and their untouched original text remains beside them.
