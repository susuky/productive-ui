# Refinement404 cleanup

Completed runtime cleanup at **2026-12-09T17:21:56.886Z**.

- Every owned browser context was closed normally.
- Both baseline/main servers and both recipients, including their save-settling restarts, exited normally.
- X404 was stopped after the final visual probe.
- No owned runtime processes remained.
- The controller had no remaining child processes or browser contexts.
- Eight closed runtime/profile directories were removed: baseline, main, recipient A, and recipient B state/profile pairs.
- Root filesystem use was 75.7786% before cleanup and 75.7748% afterward.
- The only retained entry under `.artifacts/actual-refinement-404/` is the frozen `atlas-dist` deliverable, which reuses 396 public assets.
- Unique evidence, complete original/native outputs, the first unsuccessful native outputs, source changes, source.patch, and neutral replay/reviewer documents remain.

Full machine observation: `evidence/v08/actual-refinement-404/raw/cleanup.json`.
Final controller completion and drain: `evidence/v08/actual-refinement-404/raw/controller-final-drain.json`.

## Exact remaining visual failure

At a 320px viewport with either root-inclusive or root-excluded 200% text enlargement, the fullscreen viewer itself remains 320px wide, while its toolbar and image viewport become **524.15625px** wide. Download begins at x=325.21875 and Close image begins at x=474.15625; both lie outside the visible viewport. This actual geometry overrides the earlier helper/isVisible observations. The source remains frozen, and the defect is assigned to a later refinement.

See `raw/viewer-large-text-viewport-clipping.json` and `46-viewer-clipping-root/body.png`.
