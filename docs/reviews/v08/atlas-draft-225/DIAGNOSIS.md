# Atlas225 — complete native restore before announcing completion

## Finding

The frozen Atlas213 source publishes a completed restore before its local plan drafts and original attachment files have finished restoring. A user can leave the backup screen after the completed message, which unmounts the component and aborts those remaining local writes.

The independent cold review observed both affected results on the same complete native input: the Week 1 **Add session** form opened empty instead of resuming the unfinished two-exercise plan; after closing the whole browser and server, the three original attachments were unavailable while their 384 × 256 thumbnails remained. The online originals had previously opened at 1200 × 800 and downloaded.

## Source sequence

In `apps/web/src/components/BackupBundles.tsx`, the online restore currently performs:

1. Publish each API restore state directly through `setRestoreState(state)`. This occurs at the initial restore response, the complete response, and every polling response.
2. A server state with `status: completed` and `recordCount` renders **Restored … records and … attachments** immediately.
3. Run `await ctx.sync()`.
4. Run `await restoreBackupDrafts(...)`.
5. That helper, despite its name, restores the complete local media chunks **and** the saved plan-form drafts.
6. Publish the final completed result.

The component's effect cleanup aborts the current operation when the user leaves it. Every local restore step checks that the component is still current. Thus the completed message precedes the local completion boundary.

The two relevant component files, `Plans.tsx` and `BackupBundles.tsx`, are identical between the actual frontend read during this investigation and the frozen `atlas-source-current` input used for Atlas213.

## The original draft is valid and points to the existing program

The supplied file is `evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`. Its record entry contains one header and 91 complete record frames. The [complete extracted native header and program record](../../../../evidence/v08/atlas-draft-225/native-header-and-programs.json) preserves the original objects.

The draft source is `program:e6e487c6-9028-41a3-b911-83a2ace168a7:1:new`. A live `training_blocks` record with that exact ID exists, named **December Base — three calm mornings**. The plan form's ordinary Week 1 Add session entry computes that same source key.

The pending form contains **Lower A — leave this plan unfinished**, two ordered exercise entries, both original entry keys, raw fields, units, advanced instructions and the complete long note. Its `units` is an array, its owner matches the source container, and its generation is 0. The existing restore helper changes owner and generation for the receiving account while retaining the source, plan, version and schedule identities. No key migration or draft fallback is required by this input.

## Original-image behavior

`restoreBackupMedia` writes the complete original bytes to the existing repository's `media:<id>:<index>` entries, then writes the existing local state with the chunk count. `localMediaBlob` reads those durable entries.

When those entries are absent, `MediaAttachments.show` requests a remote playback URL while online. Showing or downloading that remote URL does not write the original into the local repository. A thumbnail is cached independently. This explains why the original can open online and still be absent after a whole-browser offline restart.

The candidate repairs the premature native-restore completion. It keeps the current media storage and viewer paths.

## Candidate

[Source patch](source.patch) changes only three state publications in `BackupBundles.tsx`. During server progress, a server `completed` state remains `running` in the UI. The actual server state remains unchanged for the loop and retry logic. The existing final completed publication runs after synchronization and after all local original-media and plan-draft writes finish.

- [Complete candidate source](source/apps/web/src/components/BackupBundles.tsx)
- [Exact source preimage](../../../../evidence/v08/atlas-draft-225/preimage/apps/web/src/components/BackupBundles.tsx)
- [Source manifest](source-manifest.json)

This is a file-only candidate. No runtime, actual source, server, database, configuration or Git operation was performed by this investigation.

## Required replay

Use the same complete native file and the ordinary import controls in separate empty accounts for the original and candidate.

| Step | Required observation |
| --- | --- |
| Import online | Observe the first completed message. Immediately leave the backup page through normal navigation. Record completion timing and the complete current native header. |
| Resume the pending plan | Open the original program → Week 1 → Add session. Compare the full name, note, raw values, exercise order, units and advanced instructions against the native draft. Week 2 remains a separate new-session scope. |
| Continue without committing | Change a neighboring field, close, reopen, reload, and compare the full draft plus all untouched native records. |
| Save the pending plan | Save through the visible form. Inspect the exact new plan/version and program reference. The consumed draft is cleared, all unrelated records remain unchanged, and the next edit/save/reload retains the complete content. |
| Original attachments | Open all three originals and download each. Compare the complete bytes to the three original input files. |
| Whole-cold continuation | Close the entire browser and isolated server. Reopen the same owned profile while offline. Open and download all three originals again; inspect natural dimensions and complete bytes. Resume the still-pending form before committing it, or use a separate restored context for this branch. |
| Empty-context round trip | Export the complete current workspace, restore it into another genuinely empty context and repeat the pending-plan and original-image operations, followed by another save/reload. |

A focused timing regression should hold the first post-restore synchronization response after the server reports completion. The original UI exposes the completed result while that response is pending. The candidate must keep the result in progress until the existing local restoration has resolved. Then replay the immediate-navigation path without an added settling delay.

The reviewer's frozen Atlas213 source remains unchanged. The before/after replay and any later independent result belong to their exact candidate source.
