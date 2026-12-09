# Prepared source 408

Status: prepared through file APIs; runtime validation has not started.

Task: `af92222ee92e4716be2168510a29ce80`.

Apply these source layers in order:

1. Complete frozen base: `.artifacts/actual-refinement-396/after`
2. Frozen 404 overlay: `docs/reviews/v08/actual-refinement-404/candidate`
3. Prepared 408 overlay: `docs/reviews/v08/actual-refinement-408/candidate`

Only layer 3 is changed in 408. It contains Plans.tsx, ImageViewer.tsx, and ImageViewer.css. The adjacent `source.patch` expresses layer 3 relative to layer 2.

The complete original native input is retained at `evidence/v08/atlas-cold-401/native/original-complete-input.atlas`. It contains 365 records, 6 media asset records, and 12 draft entries. It must be imported as a complete native file without replacement fixtures.

The source-supported diagnosis and required actual behavior are in `DIAGNOSIS.md`. 404 source, frozen frontend, native outputs, and first failure evidence remain read-only. Formal Training Atlas and Kanso repositories remain read-only.

No managed process, browser, server, or X display has been started for 408. Runtime work is awaiting the parent's explicit slot message.
