# Save review qualification — Atlas, task257

## Corrected interpretation

The252 review treated the background workout status **Saved locally** as acknowledgement that the Notes submission had completed. That interpretation was wrong. Its captured body prefix did not establish that the Notes modal had closed. In257, the same background text appeared while the Notes form remained present, `aria-busy="true"`, the textarea was disabled, and the modal displayed **Saving…**.

The nine independent baseline attempts below all retained their new note text. Two explicitly waited for the actual Notes form to disappear before reloading immediately. No arbitrary timing delay was inserted before reload. The other seven interrupted the save directly after clicking Save and recovered their text.

**No save implementation change is included in257.** The application code already awaits its record transaction and note-draft cleanup before closing the Notes form. The concrete product change is removal of the duplicate full-row **Log your day** action.

The sealed252 report, original false observations, screenshots, scripts and scores remain unchanged. This document records the later builder qualification and corrects the public interpretation; it assigns no new product score.

## Exact nine baseline attempts

All used the frozen248 UI, a new independent Productive UI backend copy, private data/profile, native import of252's91-record/3-original `atlas-after-review.atlas`, and existing workout **Lower A — leave this plan unfinished**.

| Attempt | Recorded script / observation | Reload boundary | Modal and control evidence | Outcome after reopening |
|---|---|---|---|---|
|1|003-native-baseline.py / baseline-results.json|Click Save → read body → immediate reload|Body contained Saved locally; modal state was not sampled|New marker retained; original note prefix retained|
|2|004-native-baseline-repeats.py, attempt1|Click Save → sample DOM → immediate reload|Form present; aria-busy=true; textarea disabled; modal tail Saving… / Saving… / Settings|New marker retained|
|3|004, attempt2|Same|Same pending form states|New marker retained|
|4|004, attempt3|Same|Same pending form states|New marker retained|
|5|004, attempt4|Same|Same pending form states|New marker retained|
|6|005-native-save-boundaries.py, rapid-click attempt1|Click Save → immediate reload|No completion wait; reopened textarea was enabled at first sample|New marker retained; all prior note text retained|
|7|005, rapid-click attempt2|Same|Same reopened enabled state|New marker retained; all prior note text retained|
|8|005, acknowledged attempt3|Click Save → await zero .workout-form elements → confirm session-save-state contains Saved locally → immediate reload|Actual Notes form closure observed; reopened textarea enabled|New marker retained; all prior note text retained|
|9|005, acknowledged attempt4|Same|Actual Notes form closure observed; reopened textarea enabled|New marker retained; all prior note text retained|

The modal's Saving… label was captured in body text. The nine-attempt data records the textarea's disabled property and form busy state; it does not contain a separate native boolean for the submit button's disabled property.

## Native selectors and target

- Workout: **Lower A — leave this plan unfinished**
- Record kind: `sessions`
- Record id: `e9367b37-f308-4a03-bfe6-051f4db062db`
- Native field: `data.note`
- Route: `/#/train?session=e9367b37-f308-4a03-bfe6-051f4db062db`
- Open: accessible label **Workout notes**
- Commit: button name exactly **Save**
- Completion condition: `.workout-form` count becomes0.
- Reload: immediately after that condition and the session acknowledgement; no fixed sleep.
- Reopen: wait for the native textarea to become enabled, then inspect its value.

The owned source shows the same boundary: WorkoutForm awaits `owner.write`, reads the saved row, awaits clearing the retained note draft, then calls `owner.close()`. App.write awaits repository.write. The IndexedRepository transaction helper awaits its transaction completion promise before returning. These are read-only implementation observations after252 was sealed.

## Evidence

- [baseline-results.json](../../../../evidence/v08/actual-refinement-257/baseline-results.json)
- [baseline-repeat-results.json](../../../../evidence/v08/actual-refinement-257/baseline-repeat-results.json)
- [baseline-save-boundary-results.json](../../../../evidence/v08/actual-refinement-257/baseline-save-boundary-results.json)
- [003-native-baseline.py](003-native-baseline.py)
- [004-native-baseline-repeats.py](004-native-baseline-repeats.py)
- [005-native-save-boundaries.py](005-native-save-boundaries.py)

The first screenshot filename `baseline-immediate-reload-lost-note.png` was chosen before the result was known. Its observed result is retained=true. The file is preserved with its original name; the JSON and this qualification state the outcome.

## Isolation

All backend and frontend source code used in257 was copied into `.artifacts/actual-refinement-257/atlas-source`. Real Atlas/Kanso repositories were not modified or restarted. Dependency access is read-only. The existing native Vite configuration loader and an owned cache/output directory avoid the default bundled-config temporary directory. Large original exercise media remains shared from the immutable Productive UI248 distribution rather than duplicated.

Further candidate cold/offline/export/restore results are recorded in the257 handoff and evidence. They do not revise the sealed252 scores.

## Candidate lifecycle completion

The corrected candidate packaging was then tested online and offline. Immediately after each Save click, the native DOM recorded the form present, aria-busy=true, submit text Saving…, submit disabled=true and textarea disabled=true while the background still contained Saved locally. After the actual form closed, immediate reload retained all text in both conditions. The complete browser/server cold restart retained an acknowledged unsent draft; submitting it and editing again passed. Native export into a fresh private backend/profile preserved the edited note, and the following edits on two original sessions passed. Cancel delete, Undo delete and note Undo/close passed. Final native output:91 records,3 original1200×800 images; all original record ids and five session-note prefixes retained. See candidate-before-cold.json, cold-and-native-restore-results.json and native-final-inventory.json. No save-code change was made.
