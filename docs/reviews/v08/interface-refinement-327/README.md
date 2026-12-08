# Stillwork navigation regression checks

## Outcome

The existing Stillwork suite passes all 25 checks after two corrections to its navigation. The application source is byte-for-byte identical before and after this work. These captures compare test navigation; they are not a visual redesign benchmark.

The first published Check run remains available: [44b7064 — Check](https://github.com/susuky/productive-ui/actions/runs/48162664624), with 23 passing checks and two failures. The first failure log is retained at [`ci-first-failure.log`](../../../../evidence/v08/release-checks/integration-318/ci-first-failure.log).

## Changes

1. The narrow editor already exposes its Outline control. The old test opened Document actions first, putting the New document button over the Outline hit target. The corrected test uses the existing `openOutline(page)` helper, which follows whichever entry is actually visible. Every original undo, redo, full-text, outline-position, menu-closing, save and reload assertion remains.
2. The inbox uses list/detail layout according to its actual container. The old test selected a conversation only below 760px, leaving the detail unopened at some wider sizes. The corrected test opens the first conversation whenever Reply is not visible. Existing reply visibility, full-text input, Send bounds and responsive assertions remain.

The exact changes are in [`test-changes.patch`](test-changes.patch). No application CSS, JavaScript, HTML or service-worker file changed.

## Evidence

- [Original navigation observations](../../../../evidence/v08/interface-refinement-327/before/observations.json)
- [Corrected navigation observations](../../../../evidence/v08/interface-refinement-327/after/observations.json)
- [Complete existing suite log: 25 pass, 0 fail](../../../../evidence/v08/interface-refinement-327/suite-after.log)
- [Suite measurements](../../../../evidence/v08/interface-refinement-327/suite-after/measurements.json)
- [Owned process cleanup](../../../../evidence/v08/interface-refinement-327/cleanup.json)

The outline was operated at 390px, 320px and 390px with a short viewport. The corrected navigation reached the original section at selection position 574, preserving complete source text. Inbox reply and Send were operated at 320, 390-short, 768, 1024 and 1440px. The complete suite also covered original creation, backup and fresh restore, unsaved drafts, storage failure, native undo/redo, saved analytics and console errors.

Both local candidate servers were stopped after the suite. Browser collectors exited successfully and ports 26520 and 26521 were closed. Formal Training Atlas and Kanso applications were not changed.
