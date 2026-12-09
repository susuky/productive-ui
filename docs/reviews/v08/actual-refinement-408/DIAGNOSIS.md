# Refinement 408: source diagnosis and prepared changes

Prepared on 2026-12-09. This is a focused continuation of the sealed 404 work, informed by its observed failures. The product401 verdict (90.62) and Skill399 Phase2 verdict (82.15) remain sealed. No new managed process has been started for 408.

## Outcomes to establish

1. Repeating the original Plan note typing sequence must produce a meaningful native browser Undo step, and native Redo must restore the complete edit. The same textarea must retain focus and selection while draft feedback updates. Draft recovery, explicit save, reload, cold return, and recipient continuation must preserve the intended text.
2. At a 320 CSS-pixel viewport with 200% direct text enlargement, the original-image viewer must keep download and close inside the viewport and usable by keyboard and touch. Test the same root-included and root-excluded enlargement methods used in 404. Also test actual browser zoom at 200%.
3. Fit, original dimensions at 100%, aspect ratio, scroll panning, original download bytes, and Escape focus return must remain usable. Secondary zoom choices use a disclosure attached to the current percentage rather than an added toolbar row.
4. Use the complete original 365-record, 6-media, 12-draft native input, the same matched 1440/390/320 viewport states, a cold offline browser return, and two genuinely empty recipient continuations. Retain first failures and native outputs.

## Observed baseline

The frozen 404 Plan note sequence appended 105 characters. Ten native Undo commands removed ten characters. Ten Redo commands restored those ten characters. An earlier 162-character sequence had the same behavior. Freezing the Field value to the opening note did not improve this behavior and was reverted before 404 was frozen.

At 320 × 568 with 200% direct text enlargement, the 404 dialog measured 320 pixels wide, while its toolbar and image viewport measured 524.15625 pixels. Download began at x=325.21875. Close began at x=474.15625 and ended at x=518.15625. The root-included and root-excluded text methods both reproduced the clipping.

These observations are retained in:

- `evidence/v08/actual-refinement-404/raw/final-plan-native-undo-redo.json`
- `evidence/v08/actual-refinement-404/raw/plan-native-undo-redo.json`
- `evidence/v08/actual-refinement-404/raw/plan-undo-residual.json`
- `evidence/v08/actual-refinement-404/raw/viewer-large-text-viewport-clipping.json`

## Plan note diagnosis

The actual PlanForm is in `apps/web/src/pages/Plans.tsx`. Its form-level change handler records the native value in `fields.current` and calls `persist()`. Each persistence cycle updates draft status before and after its repository write. PlanForm therefore rerenders during continued typing.

The Plan note currently passes `raw("note", ...)` to Field. Field renders its textarea with `defaultValue`. The textarea remains mounted, but React continues to own the textarea's default-value prop during these feedback updates. The prior stable-prop experiment retained that ownership and still failed.

The already working WorkoutForm uses a different ownership model: a stable callback ref sets the textarea's native value on attachment; its JSX supplies neither value nor defaultValue. Draft feedback continues to rerender without writing that textarea property.

408 adopts that existing pattern only for Plan note. The stable attachment callback reads the recovered draft note, or the source plan note, once when the editor mounts. It records the opening note for the existing unchanged-draft comparison. The form-level native change handler, formData save, draft metadata, and conflict behavior remain in place. No custom Undo handler, editing history, debounce layer, or fallback path is introduced.

This is a source-supported causal hypothesis. The same typing/Undo/Redo sequence must establish whether it resolves the observed browser behavior.

## Image viewer diagnosis

The dialog is a grid with explicit rows but an implicit column. Its children include the image stage at intrinsic display size. The toolbar also has a wrapping flex group with its own minimum content width. Neither the dialog's column nor the image viewport explicitly permits the content column to shrink to the dialog width. This matches the measured 524.15625-pixel child width inside a 320-pixel dialog.

408 defines the dialog column as `minmax(0, 1fr)` and gives its toolbar and viewport a zero minimum inline size. The toolbar uses explicit grid columns. At phone widths, download and close each occupy a 44-pixel column, and the zoom controls share the remaining column. The existing filename occupies the same full-width title row it already used on phones.

Zoom out and zoom in remain direct actions. The percentage opens native details containing Fit and 100%. This removes localized Fit text from the primary control row and allows enlarged labels without pushing download or close outside the viewport. The two choices close the disclosure and return focus to its summary. The existing dialog Escape handler and attachment focus restoration stay in place.

## Prepared scope

The 408 overlay modifies exactly three files relative to frozen 404:

- `apps/web/src/pages/Plans.tsx`
- `apps/web/src/components/ImageViewer.tsx`
- `apps/web/src/components/ImageViewer.css`

The complete changed files are under `docs/reviews/v08/actual-refinement-408/candidate/`. `source.patch` is the corresponding delta from 404. All other 404 files, the underlying 396 source, complete native input, assets, browser, and dependencies are reused.

Build and runtime outcomes will be recorded after the parent releases a managed process slot. Prepared source is not a runtime pass.
