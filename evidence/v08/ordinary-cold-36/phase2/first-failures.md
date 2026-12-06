# First failures

- Initial functions build-artifact call failed to parse before reaching remote execution: nested template strings caused `SyntaxError: Unexpected token '-'`. No files were written. Reconstructed payload as explicit file map passed as exact argv.

- Initial watch invocation used `--runtime-root`, copied from the edit-hook route; watch forwards this unsupported flag to audit-page. Exit 1 retained; restarted without it, audit exit 0.
- First form automation used exact getByLabel on wrapped select; Playwright included option text in label matching while the accessibility tree correctly named the combobox. Repeated with accessible combobox role.
- First search operation used textbox role for a native search input; corrected to searchbox after original timeout.
- Initial desktop row selection rerendered the focused button, leaving BODY focused. Saved initial source in v1-initial and corrected to focus the same record's new row. This is a product defect caught during finishing.
- Raw JSON-string comparison of draft reported false because key insertion order differed. Every authored field is compared by key in final evidence.

- First v2 file batch exceeded WebCodex argv string length; no remote execution. Reused one composition directory and copied its own files before changing the alternative flag.
- Phone script initially tried a list row while the current detail hid that list. Returned through the visible Work List control, then selected the row.

- First v2 enlarged-editor axe run reported page-has-heading-one because the queue heading is hidden in the phone editor. Kept this original audit and added a stable app heading, with queue title at the next level.
- Immediate phone Back focus sampling again preceded its animation-frame restoration; repeated after two frames before judging focus.

- Storage quota injection: a first pointer attempt observed a failed draft write and successful retry with one new job. A deliberate Ctrl+Enter Save exposed the submit defect: the exported in-memory state already contained the unsaved job plus its draft; retry produced two matching jobs (8 total, expected 7). The complete failed export and both attempts remain. Preserved pre-repair v2 source; restore previous record state when a save/status/parts write fails. This is a correction of an observed save-boundary defect.

- The combined final recovery command exceeded write_stdin length (oc36-v2-storage-final) and was rejected before execution. The same required sequence ran in two bounded commands.
- A newly imported empty screen was sampled before file parsing completed, yielding two New Repair controls. The next attempt waited for the actual imported row before acting.
