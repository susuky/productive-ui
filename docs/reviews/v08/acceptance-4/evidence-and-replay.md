# Acceptance 4 evidence and replay

Run from /home/nvidia/ping/productive-ui with the supplied services and registered runtime URLs. Node, Playwright and /usr/bin/google-chrome are used. The launcher writes a separate replay-output directory, preserving the frozen votes, screenshots and observed downloads.

```sh
node docs/reviews/v08/acceptance-4/replay.cjs anonymous
node docs/reviews/v08/acceptance-4/replay.cjs queue CHL anonymous
node docs/reviews/v08/acceptance-4/replay.cjs queue J post-reveal
node docs/reviews/v08/acceptance-4/replay.cjs keyboard
node docs/reviews/v08/acceptance-4/replay.cjs session
```

The session replays the original action sequence, including the original exploratory locator errors and the later corrected observations. Each action is identified in review-actions.jsonl. It reads the runtime file for the private Atlas storage-state path; no credentials are embedded in the replay. The original Atlas recording sequence starts with the supplied2/12 workout fixture. The reviewed account now contains the recorded third set and saved overview choice. Reproducing that first immediate-reload probe requires the same2/12 fixture state.

## Frozen judgments

- anonymous-votes.json and anonymous-first-verdict.md: initial anonymous visual and task-clarity rankings, all twelve candidates and pairwise votes. Written before identity reveal.
- identity-reveal.json: mapping read after the first votes.
- queue-post-reveal.md and queue-keyboard-observations.md: actual Productive UI continuation and corrected keyboard observations.
- mend-first-verdict.md: ordinary continuation, entered-work preservation, exports and phone/short editor.
- squoosh-first-verdict.md: before/after Fit, zoom, settings and actual decoded downloads.
- atlas-first-verdict.md: normal overview, exact health reading, set record/reload, custom overview, phone/small/short states.
- public-first-verdict.md: homepage, Margin and Afterimage artifact judgments.

## Primary evidence

- anonymous/live-observations.json and anonymous/live/: all48 live entry/selected desktop/phone states.
- anonymous/workflow/anonymous-results.json and post-reveal-results.json: full queue workflows and real eight-record CSV files.
- anonymous/workflow/keyboard-corrected-results.json: actual Tab-to-Save/Enter results. The original mistaken focus probe is retained separately.
- mend/: snapshots, entered notes, assignment results, note-confirmed-results.json, HTML/CSV exports and rendered export pages.
- squoosh/download-results.json plus before-quality-60-photo.jpg and after-quality-60-photo.jpg: saved files and browser decoding dimensions.
- atlas/record-results.json and record-visible-confirmation-results.json: first rapid-reload outcome followed by acknowledged completion/reload outcome.
- atlas/custom-view-results.json, short-viewport-result.json, hrv-exact-detail-settled.png: meaningful saved customization, focused short viewport and exact71.312ms record.
- public/margin-workflow-results.json and afterimage-workflow-results.json: real saved-list and scheduling workflows.
- public/afterimage-filter-retention.json: explicit room-filter return sequence.
- references/ and reference-observations.md: official reference visuals with evidence scope identified.

The raw actions and screen JSON accompany the images. For screenshots whose name contains settled, that image controls the completed-state visual judgment; earlier navigation or animation captures remain available as the first observation.

Kanso and the final consolidated verdict/criterion ledger will be added after its readiness handoff and actual inspection.
