# Atlas225 native restoration replay

## Candidate and status

The application candidate changes only three restore-state publications in
\`apps/web/src/components/BackupBundles.tsx\`. A server response with
\`status: completed\` is displayed as \`running\` until the existing final
publication, after \`await ctx.sync()\` and \`await restoreBackupDrafts(...)\`.

The current-source before and candidate Vite builds completed. The initial
thin snapshot omitted API/MCP/worker/connector imports reached by the unchanged
root tsconfig; that failed typecheck and its full log remain in
\`evidence/v08/atlas-draft-225/build\`. Root added the missing read-only inputs to
both owned snapshots and reported a successful typecheck in
\`typecheck-complete-inputs.log\`. The original inventory helper is preserved as
\`prepare-current-original.py\`; \`prepare-current-qualified.py\` supplies the
complete inventory, and root copied that version into \`prepare-current.py\`.

These replay scripts were prepared and statically reviewed without launching
a runtime from the225 child task. Runtime results belong to the parent-run
reports below. A prepared script is not marked as an observed pass.

## Frozen normal replay

The following three files are frozen while root runs normal-1:

- \`native-replay.py\`: sequential UI workflow and result gates.
- \`replay_support.py\`: owned runtime/browser lifecycle, native container reader,
  complete direct-value comparison, evidence output.
- \`replay_ui.py\`: UI actions, complete draft observations, original downloads,
  owner-remapped native comparison and saved-plan continuity.

They use the full native fixture:

\`evidence/v08/atlas-cold-205/native/clean-authored-full.atlas\`

The fixture contains91 records, one full native header with an unfinished
Week1 new-session draft, and three1200×800 PNG originals. The complete native
header and training-block record are also available in
\`evidence/v08/atlas-draft-225/native-header-and-programs.json\`.

### Commands for the parent driver

Run serially using the existing driver. Each command owns one runtime at a time.

\`\`\`bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/native-replay.py before --attempt normal-1 --port 24586
\`\`\`

\`\`\`bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/native-replay.py candidate --attempt normal-1 --port 24587
\`\`\`

Before uses24588 for serial empty-account restores; candidate uses24589.
The launcher checks each requested port is free. Native runtime state, auth,
browser profiles and SQLite/media/backup/export files are below
\`.artifacts/atlas-draft-225/<version>-normal-1\`. Its backend code is read from
the actual Atlas project. Both application snapshots and static builds remain
separate from actual source/dist.

A repeated normal run requires a fresh \`--attempt\` value and available owned
ports. Existing evidence and profiles are never reset. Do not replace a
failed normal-1 result with a later run.

### Observed sequence

1. Sign in to a new owned empty account through the normal form. Select the
   complete native file and confirm restore.
2. Wait for the **first** \`Restored91 records and3 attachments.\` message,
   then immediately click the existing sidebar Training link. No screenshot,
   export, sync wait or added delay precedes that click. A read-only DOM
   observer records first completion and the normal hash navigation time.
3. Use sidebar Plans, the existing program-library link, Week1 and Add session.
   Read the full original name, note, day, default rest, two exercise IDs and
   draft entry keys, weights/reps, and technique/rest fields. Capture actual
   values, including a genuine empty result. Close through the form control.
4. Check the unchanged empty Week2 view, then preview and download all three
   originals through their workout/set/exercise controls. Compare every byte
   directly with the complete native source and record native image dimensions.
5. Return home, verify service-worker control, close the entire persistent
   Chrome context, and terminate the owned server supervisor. Verify the owned
   listening port is closed. Launch a new Chrome process using the same profile,
   set it offline **before its first application navigation**, and open home.
6. Reopen the original draft and each original attachment offline. This is
   performed before any manual native export. Downloaded full originals must
   remain1200×800 and byte-for-byte equal to the fixture.
7. Export the complete native file while offline and compare all92 original
   frames and all original bytes. The allowed account change is the destination
   owner ID, including each plan draft's key and owner.
8. If the original draft is present exactly, append to its full note through
   keyboard input; exercise Backspace/Undo/Redo/Undo; change the first target
   to62.5kg and4 sets; close; reload offline; reopen and compare the complete
   pending form. Save an additional complete pending native export.
9. Save that same draft with its original plan/version/schedule identity.
   Reload, reopen the saved plan, compare full fields and advanced notes, append
   a second note, save the next version, reload and read the complete saved note.
   Export the result. There should now be94 records: the original91, one new
   plan and its two versions. The90 unrelated original records remain exactly
   equal after owner remapping. The existing program has exactly the added
   day7 session, and the consumed original draft is cleared.
10. Restore the complete pending export to a fresh empty account and immediately
    navigate away at the first completion message. Reopen the complete pending
    draft, read/download all originals, export again, and compare every native
    frame and byte. Repeat with the committed export, reading the saved note
    and comparing its complete94-record re-export.

If the original draft is absent in the before run, the script keeps that
observation and does not manufacture a replacement draft. It continues the
unrelated original-media/cold/export observations and explicitly records the
blocked continuation. Such a before failure is the required baseline evidence.

## Result locations and interpretation

Normal reports:

- \`evidence/v08/atlas-draft-225/before-normal-1/report.json\`
- \`evidence/v08/atlas-draft-225/candidate-normal-1/report.json\`

Each scope includes \`events.jsonl\`, full screenshots and UI values, every
downloaded original, complete native exports, complete parsed native frames,
full frame differences, keyboard states and saved-plan business comparisons.
Auth secrets are not printed or included in form JSON.

The before command exits0 after a completed observation, even when it
correctly records the baseline defect. Its \`passed\` field and failed checks
remain false. A candidate exits0 only when the full observation completes and
all checks and stages pass. A fatal harness/UI navigation failure leaves its
traceback and partial evidence rather than being represented as a product pass.

## Separate causal timing probe

\`timing-probe-reviewed.py\` is an optional, explicitly labelled probe.
It is independent of the normal replay, has different profiles/state/evidence,
and uses24590/24591 by default. It holds one real GET sync pull/snapshot
response after the restore has started, without changing the response body.

The before observation must show both an early completion while that response
is held and a missing original draft after normal navigation. The candidate
must keep the completed message hidden until the response is released, then
show the complete original draft after the same navigation. Only the reviewed
version combines both required before observations in its final passed gate;
the earlier \`timing-probe.py\` remains as its preimage.

\`\`\`bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/timing-probe-reviewed.py before
\`\`\`

\`\`\`bash
/home/nvidia/ping/markword/.venv/bin/python /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225/timing-probe-reviewed.py candidate
\`\`\`

The timing probe explains causal ordering. Qualification uses the normal UI
replay with the complete existing fixture and whole-browser/server cold restart.
