# Read-only diagnosis of the rapid multi-field overwrite

Written after the independent product and source/adoption seals. No frozen source was changed and no runtime was restarted. The product scores and first failures remain unchanged.

## Observed failure

The operated source was `.artifacts/atlas-design-457/a/source`, served from its frozen A dist. The full input was `.artifacts/atlas-design-457/handoff/natives/40-author-complete.atlas`, restored through the native UI.

In the completed Cedarfield offline upper return 381 session (`249fd3a8-96a8-4562-96c3-5681f8768d94`), Bench Press set 3 (`1b724745-2f7a-414d-a2a8-5ee14885fb14`), I issued sequential real-control operations in one browser job:

```js
await page.getByRole('textbox', {name: 'Set 3 Total weight kg', exact: true}).fill('40');
await page.getByRole('spinbutton', {name: 'Set 3 Reps', exact: true}).fill('7');
await page.getByRole('combobox', {name: 'Set 3 RPE', exact: true}).selectOption('8');
// Clicked the visible session heading to leave the fields.
```

The intended saved tuple was **40 / 7 / 8**. The expected saved-status wait timed out; the UI still exposed Save changes and the row Save action. I clicked the explicit row Save and reloaded. The actual tuple was **40 / 8 / 8**. A later single-field correction at 320 CSS px, using Ctrl+A, native typing of 7 and Tab, reloaded as **40 / 7 / 8**. The subsequent complete native exports and recipient proof retained the corrected tuple.

The first path is one observed rapid multi-field reproduction. There was no internal event trace in that run; the source sequence below explains a concrete path consistent with the observed loss.

## Exact source owner

All line references are in the tested frozen source:

`apps/web/src/components/SetLogger.tsx`

| Location | Behavior | Consequence |
|---|---|---|
| 851–853, SetInputRow tbody onBlurCapture | Calls record() whenever an input/select/textarea blurs on an edited previously recorded row. It does not inspect whether relatedTarget remains inside that same tbody. | Moving from weight to reps can start a whole-set save while the person is still editing the row. |
| 828–830 and 735 | record() invokes onRecord(), whose parent callback is recordSet(draft, row) with that render's draft. | The commit starts from the render-captured row snapshot. |
| 424–431, complete() | Sets busy.current = true synchronously, then awaits ctx.write using the submitted draft and expected row revision. | There is a period in which the write is pending and the following field interaction can already have begun. |
| 359–363, change() | Returns immediately when busy.current is true. Otherwise it replaces the row's entire edit draft with its incoming draft. | A native input event arriving after the preceding field's blur has started saving can be dropped. Whole-draft replacement also relies on the caller having the latest sibling values. |
| 434–439, complete() success | Reads current.current, then deletes the set's edit by ID and filters its draft out, without checking whether a newer edit exists. | The acknowledgement clears the latest row entry rather than acknowledging just the submitted version. |
| 773–788, SetMetricInput | Uses an uncontrolled native input for the edit transaction and writes a changed prop value back into the DOM in a layout effect. | Visible native text and the stored draft can temporarily differ; a later render can restore the older value. |
| 814 and 875–877 | setValue builds from the child render's draft; effort changes spread that whole draft and its values. | Neighboring field changes should merge through the current owner, especially around asynchronous saves and rerenders. |

The related value helper is `apps/web/src/lib/training.ts` at 85–87: draftValue clones the supplied draft and changes one field; it does not itself look up the current owner. `update()` in SetLogger at 343–348 immediately stores the converted result in current.current and persists the draft. That ref is the existing place to resolve the latest edit.

## Likely sequence behind 40 / 8 / 8

1. The weight edit produces a draft with weight 40 and the original reps 8.
2. Focusing reps blurs weight. The tbody's capture handler starts complete() for that whole draft.
3. complete() marks the owner busy before the asynchronous write resolves.
4. The next native reps input can occur after focus has passed into the field but before the DOM's busy state has fully governed the interaction. change() rejects that event while busy.
5. The acknowledgement deletes the row edit. The saved row still has reps 8.
6. RPE 8 and the later explicit Save can succeed with that already-stale reps value. Reload reveals 40 / 8 / 8.

This is a source-based causal inference. The observed reload tuple and screenshot are the primary failure evidence. The diagnosis does not assert that every human-speed entry follows the same timing.

## Targeted correction

**First, treat a row as the autosave boundary.** Ignore a child blur when its next focused element is still inside the same tbody. This prevents weight → reps → RPE movement from initiating intermediate whole-row saves. Keep the existing explicit Save action and the established page/session save behavior.

The local shape is:

```tsx
onBlurCapture={event => {
  if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
  if (previouslyRecorded && !recorded &&
      event.target instanceof HTMLElement &&
      event.target.matches('input,select,textarea')) {
    void record();
  }
}}
```

Apply that to the tbody owner, which includes the row's expanded fields, not just to the main tr. Confirm behavior when focus moves to the row's existing Save or options control and when the browser supplies a null relatedTarget.

**Second, resolve the submitted draft from the current owner at commit time.** recordSet should use current.current.edits[id] or the current pending draft for that ID, falling back to the stored row only when no edit exists. Field edits should apply a field patch/updater to the current draft so a stale child closure cannot replace newer sibling values.

**Third, acknowledge the submitted edit.** If continued typing is accepted during a pending write, the success branch must preserve newer authored fields and their correct base revision; the next normal save can commit them. Removing busy.current from change() alone would leave the unconditional deletion in complete() and could still erase a newer draft. Preserve the existing native-input/undo behavior while changing ownership.

These are suggestions for the author's owned branch. I did not apply or validate a patch.

## Focused replay for the author

Use the original native input and the same completed session, not the corrected reviewer endpoint:

- Repeat weight 40 → reps 7 → RPE 8 → heading blur with no inserted waits; inspect the visible tuple, local save acknowledgement and reload tuple.
- Repeat by ordinary keyboard navigation across the same row.
- Exercise a delayed write while entering a later field, then verify that acknowledgement and reload preserve the newer value.
- Exercise explicit row Save and the normal whole-session/navigation save path.
- Preserve the full native input, output and all unaffected values when comparing the result.

No additional visual or unrelated regression campaign is needed to establish this specific fix.

## Evidence

- `evidence/v08/actual-cold-460/04-first-unsaved-numeric-state.png`
- `evidence/v08/actual-cold-460/04-values-after-reload.json`
- `evidence/v08/actual-cold-460/04-values-saved-1440.png`
- `evidence/v08/actual-cold-460/05-first-numeric-failure-and-recovery.json`
- `evidence/v08/actual-cold-460/05-narrow-edit-before-save.png`
- `evidence/v08/actual-cold-460/05-narrow-edit-reloaded.png`
- `evidence/v08/actual-cold-460/15-recipient-continued-proof.json`
- Full comparison endpoints and value changes: PRODUCT.md and `20-original-to-main.json`, `21-native-transport.json`, `22-recipient-continued.json`, `23-original-to-final.json`.

The native archives remain in the private artifact directory for authorized reproduction. This diagnosis is an additive follow-through after both verdicts were sealed.
