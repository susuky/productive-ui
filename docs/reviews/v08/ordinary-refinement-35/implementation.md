# Ordinary Refinement 35 — implementation record

Coffee16 and Pottery11 are frozen as isolated static packages. The source manifest lists every new source file and every corresponding frozen/public-build path. Canonical entries remain root-owned.

## Layout decision

The three matched states use the exact original multilingual review content, imported through each native UI, at 390×568 with every connected HTMLElement enlarged to 2×. The complete long titles and original record values are unchanged.

| Product / measurement | Baseline | A: open record | B: compact brand and folded title |
|---|---:|---:|---:|
| Coffee tasting paragraph top |821.81px|296.22px|268px|
| Pottery attendee name top |887.16px|379.70px|381.11px|
| Pottery complete attendee name bottom |1040.77px|533.31px|534.72px|

A is selected. Its complete titles are immediately readable. B gains 28.22px in Coffee and loses 1.41px in Pottery while requiring title disclosure. Screenshots, measured geometry, full typography records and both source alternatives are retained.

On a selected phone record, the existing Back action leads to the branded list and its global creation/data controls. Coffee retains its paper surface, serif tasting text and rust accents; its tasting paragraph precedes the supporting recipe/provenance material. Pottery retains its ledger structure, clay accents and complete course title, with the roster following compact course metadata. No secondary toolbar row was added.

## Attendance semantics

The existing course model contains nested enrollment records. Enrollment status continues to mean enrolled, waiting or cancelled. Attendance is a separate optional value on an enrolled person: present or absent; an omitted property means unmarked. Clearing attendance removes that property. Arrival-related prose is unchanged and does not set attendance.

The roster's existing action cell contains the state control beside Edit/Cancel. Its existing popover offers Present, Absent and Unmarked as radio menu items. The existing course metadata line shows present count over enrolled count. Commits use the existing native store, Undo and feedback. The schema remains 1, old native backups without attendance import unchanged, and JSON exports retain the optional native value. The roster CSV adds its attendance column.

The first implementation focused the actual updated button but left it below the enlarged short viewport after the existing feedback banner appeared. The original screenshot, immediate geometry and source are preserved. The final action focuses the actual rendered attendance button after commit/feedback and scrolls it into view with block: nearest. Present, absent, clear and touch mark return to y511.91–567.91 with 25/25 exposed sampled points, measured before font instrumentation.

## Focused operation evidence

- Coffee desktop 1440×1000, phone 390×844 and short 390×568 at 2×: original native import, full title and original form text; keyboard Save reached from the final textarea through Discard and Save; post-save focus remains the same cup's visible Edit control. At short 2×, Save ends at 554px and the post-save Edit control occupies y63–117. Reload, native export, fresh native import and another export retain all eight original records. The full comparison covers 173 scalar fields, with the existing export timestamp treated as the expected metadata change.
- Pottery on the same three requested viewports: the original arrival prose begins unmarked, with count 0/1. Keyboard present → absent → unmarked, native Undo, touch present, original name/phone/note editor Save, reload, JSON export and fresh import are recorded. The final desktop/short 2× action-return proof repeats the attendance/native path after the focused correction.
- Pottery's short 2× editor Save occupies y482–544. Native menus contain all three choices inside the viewport. The full comparison covers 190 original scalar fields across seven classes and their nested enrollments. Every original class/enrollment value remains exact; the target gains only attendance: present, and the existing root updatedAt changes on writes.
- The roster CSV preserves complete original name, phone and note text and exports the explicit attendance value.
- Current-DOM enlargement records include every connected HTMLElement, its original/requested/actual computed font size, numeric line height and native appearance. Full current-DOM measurements have zero font, numeric-line-height or appearance mismatches.

validation-result.json records the initial six focused workflows. final-attendance-validation.json records the corrected action return. data-comparisons/ holds every scalar before/after value, presence flag and expected value; native/ holds complete native observations and downloaded backups. The final frozen smoke is recorded separately.

## Source and evidence provenance

Coffee's baseline is the exact previously frozen Coffee15 package. Pottery's baseline was fetched from the exact published Pottery10 URL used in the sealed ordinary review. Its app.js/styles.css/sw.js matched local10; its published index.html differed, so the published entry is retained in the baseline and used for new11. The baseline record lists the source URLs and sizes.

Source changes are Coffee styles.css/sw.js and Pottery app.js/index.html/styles.css/sw.js. The other source files are exact copies of their selected baselines. Before/after patches, both composition alternatives, failed attempts and the frozen build are included in the public manifest.

The builder supplies operation evidence and implementation decisions. Independent review is arranged by root.


## Final current-state audit and closure

The existing auditInterface and independent axe-core 4.14.1 inspected the same original-content selected and active states. Coffee selected/editor reports contain no findings or incomplete cases. Pottery's original reports are retained: Settings and telephone accessible names omitted their visible labels; the existing action menu was outside a landmark; the new counter used aria-label on a generic span.

The final source names Settings as 課程設定, includes the displayed number in the telephone name, places the existing named menu inside the existing main landmark, and lets the visible counter supply its accessible text. The relevant selected/menu audit was rerun: zero custom findings, axe violations or incomplete cases. These semantic fixes add no visible UI descriptions or rows. The pre-audit frozen build remains in alternatives/pre-audit-build.

An actual synthetic quota failure through the native attendance action leaves all original stored values unchanged, displays the existing unsaved feedback and retains unmarked/count 0/1. After restoring the native write method, touch retry records present, returns to the visible control and exports the complete expected native data. The first driver restoration expression failed with Illegal invocation; its records remain beside the corrected retry.

All 27 owned browser contexts and every owned server are closed. Root can serve the frozen directory for the independent review. The exact public manifest contains the source files, build, before/after patches, evidence and reports.
