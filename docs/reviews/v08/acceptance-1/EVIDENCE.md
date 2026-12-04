# Acceptance 1 evidence

Read first-verdict.md for the preserved artifact judgments, criterion-ledger.md for the score table, judgments.json for every criterion's concrete state/consequence/correction, and source-provenance-addendum.md for the subsequent frozen-source assessment.

## Replay

replay.cjs runs the actual replay.jsonl action journal in Chrome. It uses the companion runtime's private synthetic session reference, and writes to .artifacts/v08/acceptance-1-replay/ by default. The supplied initial Atlas/Kanso synthetic data is the starting condition. The journal retains selector discovery errors and later corrected actions; replay-results.json records each result.

## Evidence groups

| Group | Main files |
|---|---|
| Blind first votes | anonymous-votes.json; anonymous-first-verdict.md; A-entry/A-selected through J-entry/J-selected |
| Identity revealed later | identity-reveal.json |
| Queue operations | queue-workflows.json; queue-B/C/J-mobile-used.jpg; actual queue CSVs |
| MEND first observations | mend-first-observations.md; mend-initial/evolved-first.jpg; mend-workflows.json |
| MEND working/short state | mend-evolved-editor.jpg; mend-evolved-short-active-notes.jpg; keyboard-observations.json |
| MEND actual results | mend-export.html; mend-export.csv; mend-export-opened.jpg |
| Atlas set and sleep | atlas-completed-expanded.json/.jpg; atlas-workout-phone.jpg; atlas-sleep-phone.jpg |
| Atlas detail and save findings | atlas-health-date.json; atlas-health-measurements.json; atlas-custom-persistence.json; atlas-custom-reloaded.jpg; atlas-custom-width-saved.jpg |
| Kanso writing/return | kanso-saved-reloaded.json; kanso-return-search.json; kanso-long-bottom.jpg; kanso-interrupted-close-reopen.json |
| Kanso graph/canvas | kanso-graph-global/local.jpg; kanso-canvas-note-inserted.jpg; kanso-canvas-opened-source.json; kanso-canvas-reloaded.jpg |
| Kanso phone | kanso-note-phone.jpg; kanso-note-320.jpg; kanso-short-active-editor.jpg |
| Squoosh matched resize | squoosh-workflows.json; squoosh-before/after-fit-resized-phone.jpg |
| Squoosh actual output | squoosh-before/after-quality55.jpg; squoosh-after-download-view.jpg |
| Curated entry | curated-first-observations.md; homepage-first.jpg; margin-first.jpg; afterimage-first.jpg |
| Curated work | margin-reading-list-phone.jpg; afterimage-my-day-conflict.jpg; afterimage-my-day-reloaded-phone.jpg |
| Official reference visuals | reference-bevel-sleep.jpg; reference-obsidian-note-cards.jpg; reference-teamup-calendar.jpg |

The generic blank Obsidian hero capture is not counted as visual reference evidence. Kanso's HTTP503 interception caught zero writes; the successful interruption observation is immediate tab closure and reopening. Atlas's first immediate-reload failure and the later saved-state success both remain recorded.

Main desktop1440×900; phone390×640; narrow320×568 and short active390×360 where specified. Reference visuals are official promotional/product screenshots, not authenticated operation of those external products. No app/skill source was changed.
