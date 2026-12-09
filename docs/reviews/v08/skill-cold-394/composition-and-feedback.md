# Composition choice and first ordinary feedback

## Choice: Ledger

Both materially different versions used the same complete native input, then the same original LX41 long editor. At 390px, I actually entered the recorded temporary correction, used native X394 Ctrl+Z and Ctrl+Shift+Z, manually restored the complete original notes and clicked Save. All four full-value expectations passed for both versions. Both exported native files remained exactly 51,958 bytes and byte/value equal to the input, including original undo/redo, drafts and history.

Ledger is the stronger operating composition: desktop shows the current cue, immediate completion action and all three ordered tasks inside the 900px first screen. At 390px the first screen also includes the next saved item. Folio makes its complete current note dominant and postpones the remaining sequence. Ledger keeps complete notes behind a native disclosure and retains the same full editor. Its 320px view still spends much of the first screen on identity/current cue; this is a remaining density tradeoff, not concealed by the choice. First-eye Folio 4.0/5 remains sealed.

## Feedback actually encountered

Ordinary task: “接班時我記得滴水盤，找不到未寫完那份。” The phrase exists in the original new-task draft. Local task search and global show search both displayed no result. Screens and the original full draft are retained in 07-first-draft-search-failure.json and two failure PNGs.

The cause was a data-scope omission: both searches only read saved work. The iteration includes existing and pending full content, routes a global match to its local query, and gives an unsaved work item its ordinary Resume action in the same result list. No draft was converted to a saved task. The search result opens every original form value correctly. Clearing the search through the UI returns the exported file to exactly 51,958 bytes; the intermediate 51,975-byte file differs only in the three visible search-view fields. All original show/task/draft/history values remain equal.

Source iteration is recorded as exact before/after strings and added CSS in source-iteration-01.json. The original oversized controller input rejection is retained separately in evidence/08-original-command-rejected.json; it executed no source or data mutation.
