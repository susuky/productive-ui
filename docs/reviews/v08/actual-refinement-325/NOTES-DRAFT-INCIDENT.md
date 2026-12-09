# Pending notes native backup incident

## Original failure, retained

The first whole-cold run used the existing session's 1,202-character committed note, appended a next-session review to reach 1,387 characters, clicked Save notes, and immediately reloaded. The script then read 1,387 characters from the native note editor and wrote success:true in whole-cold-result.json.

The first native archive contains the 1,202-character committed record. A complete read of its manifest, header, all 119 records and all native entries found no complete 1,387-character value. The editor had restored a local pending note draft. Native backup exported plan forms and set input drafts, but omitted session-note drafts.

The first true-empty restore preserved the archive exactly (119 records, full business values and media), then exposed the missing continuation when its native note editor showed 1,202 characters. The original script success was a false conclusion. Its raw result remains untouched.

Evidence:
- evidence/v08/actual-refinement-325/whole-cold-result.json
- downloads/whole-cold-native-export/training-atlas-6129c585-7711-4b3d-9c37-2387b791f3d8.atlas
- first-cold-complete-draft-and-feedback-inspection.json
- cold-continuation-first-archive-mismatch.json
- empty1-note-first-failure-observation.json
- first-cold-profile-preserved.json

A closed copy of the affected original profile is retained at .artifacts/actual-refinement-325/chrome-first-cold-draft-frozen. It was copied before consuming the 1,387-character pending draft. The first archive and original full draft value remain unchanged.

## Feedback evidence

The screenshot after the immediate reload shows Draft retained · not submitted and Save notes in the dialog, with Saved in the workout command bar behind it. No DOM sample exists between the original first click and immediate reload. That missing interval is not reclassified as a proven completed save.

The actual submission replay at 2026-12-08T22:39:29Z records:
- 29.526: Save notes clicked; draft is unsubmitted.
- 29.530: form aria-busy=true; submit disabled; button and notes status both Saving….
- 29.660: dialog closes.
- A readonly durable record read initiated at closure contains all 1,387 characters; pending draft is null.
- Native reload reads the same full note; subsequent native archive contains it with no pending session-note draft.

The existing repository write resolves after IndexedDB transaction completion, and SessionForm waits for the saved record plus draft removal before closing. No early notes completion feedback was observed in this replay.

Evidence: main-save-notes-actual-completion-timeline.json, main-note-committed-native-full-value.json.

## Product correction

The owned 325 source now includes sessionNoteDrafts in the existing native records header. Export waits for the existing pending draft write, retains the complete note and base note, and includes intentionally empty note drafts. Both existing restore paths restore those drafts to their original session IDs under the destination account and privacy generation. The existing unfinished-draft progress includes them. The native archive container and existing encoding are unchanged.

The workout command bar now says Sets saved instead of Saved, using the existing status area. The notes dialog retains its existing Saving… and Draft retained · not submitted messages. At 320px the longer scoped label initially wrapped the control bar to 99px; that first screenshot is retained. Reducing the date flex basis by 8px restored a 51px control bar with the existing 44px targets.

## Pending draft transfer verification

A genuinely new profile and runtime began with about:blank and zero cookies. Its native empty backup had zero records, plan drafts, training drafts, session-note drafts and media. It imported the unsubmitted 1,387-character draft archive through the normal native UI.

The restored native note editor read the complete 1,387-character value. Source versus restored export has zero record business differences, zero complete header business differences after explicit ownership mapping, and identical bytes for all four native media entries.

The restored editor then continued the draft to 1,450 characters, closed and reopened, and exported again without submitting. The full 1,450-character pending draft is present; the committed session note remains the original 1,202 characters.

Evidence:
- pending-notes-fixed-archive-full-values.json
- pending-draft-empty-profile-proof.json
- pending-draft-empty-native-counts.json
- pending-draft-trueempty-native-result.json
- pending-draft-transfer-compare.json
- pending-draft-full-transfer-verification.json

No hashes, checksums, fingerprints or new integrity mechanism were introduced.
