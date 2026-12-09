# Kanso409 — source preparation

## Observed work

The independent403 review retained a complete old title in the original native data, but both overview search and relationship target search omitted the note. At320 ×740, the T formatting control occupied a separate48px row. [Exact original actions and screenshots](../kanso-cold-403/REPRODUCTION.md).

## Candidate

Three complete source files under `candidate/` overlay frozen400:

- `server/store.mjs`: include saved title aliases in note lookup, and rank an exact old title ahead of body-only references. Existing workspace, notebook, archive and trash filters still apply to the final note selection.
- `server/graph-view.mjs`: include active saved-title matches in graph and relationship target lookup; put an exact old title ahead of incidental body matches.
- `src/writer-controls.css`: retain the existing paragraph icon and accessible native style selector in narrow panes; keep six primary44px controls together. Remove the rules that forced T into an additional row and remove redundant narrow toolbar padding.

Original400 source remains unchanged. The original403 judgment remains89.3/100, dailyYes, world-classNo.

## Focused validation

Use the same complete [403 final workspace](../../../../evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip) in an isolated before400 and after409 runtime. Record the complete native input and all actual operations.

1. Search the full old title `春季修繕課程｜工作方案` in the overview and relationship target picker. Open the target `1833b959-9edf-4354-8726-0075c5179b47` under its current title. Compare the same actions before and after.
2. Check an exact current title, an ordinary body query and an empty query; inspect any unexpected result or scope change.
3. At320 ×740 and390 ×844, continue the complete original note. Measure toolbar height and every primary control rectangle; open the paragraph selector and T menu, use keyboard focus and close them. Repeat direct text200% and actual native Chrome200% as distinct conditions.
4. Confirm the complete original notes, versions, aliases, links, attachments and pending work survive the affected operations and native export. Reuse403's existing broad continuity evidence; expand tests only for a newly observed risk.

Source preparation is complete. Build and actual runtime results follow when a managed slot is available.
