# MEND · two saves in separate tabs

Two organisers can save a session time and a handover note at once. Each change gets its own Undo step.

These are the observer tab’s actual JSON downloads from one matched pair of desktop runs. [Both drafts](ready.json) were present before either click. The observer filtered by Priya throughout. The file contains all six sessions, the original undo history and the untouched whitespace in the note.

| Stage | [Earlier version](https://github.com/susuky/productive-ui/tree/3c6714e1ae601c4e211e241a59f62943a2df6cde/docs/apps/mend) | [Repaired version](https://github.com/susuky/productive-ui/tree/df4704cda175daaccc944a9a42331c7d8a996340/docs/apps/mend) |
| --- | --- | --- |
| Both dialogs closed | [12:32, old note, no drafts, two history entries](before-closed.json) | [12:32, new note, no drafts, three history entries](after-closed.json) |
| First Undo | [The new note is absent](before-undo1.json) | [12:30, new note](after-undo1.json) |
| Second Undo | [Undo has gone past the initial state](before-undo2.json) | [Original schedule and history](after-undo2.json) |

## Replay

Run the [maintained browser test](https://github.com/susuky/productive-ui/blob/df4704cda175daaccc944a9a42331c7d8a996340/scripts/work-products/mend-test.mjs) from the repository root with the project dependencies and Google Chrome installed.

```sh
node scripts/work-products/mend-test.mjs
```

The desktop checks use real mouse clicks at the button centres and Enter on the focused buttons. Look for the adjacent cases in `.artifacts/work-products/mend/`. Each test compares both saved edits and the full history, then undoes both changes from separate tabs. Either save can finish first. The automated test uses 12:33. The matched downloads above use 12:32.

To repeat the matched case, serve the docs directory on localhost or use HTTPS. In a fresh browser profile open MEND in three tabs. Filter A by Elliot, B by Overlaps and C by Priya. In Chairs, set Starts to 12:32 in A and paste the note from the [ready file](ready.json) into the handover editor in B. Submit both buttons together. Download the workspace in all three tabs, undo in C and then undo in B. The shared records should match while each tab retains its own view.

[Timing and observed results](observations.json) include the original failures. In these runs the earlier version lost a submission in 6 of 12 keyboard cases, 4 of 8 mouse cases and 4 of 5 simultaneous cross-session cases. Both 55 ms cross-session controls passed. The repair retained both saves in every repeated case. Failure counts vary with browser scheduling. The cross-tab coordination uses the browser’s Web Locks API on secure origins, including localhost.
