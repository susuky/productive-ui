# MEND — one ordinary brief, then an independent improvement

[Use the current app](ninth/index.html) · [Previous continued app](continued/index.html) · [Original result](initial/index.html) · [Latest completed run](ninth/run.json)

## What the person supplied

> Create a small app to run the volunteer rota for a neighbourhood repair café. I need to see six repair sessions across one Saturday, assign any of four volunteers, notice overlapping assignments, and rearrange work without losing what I entered. I want a readable schedule on my phone during the event and an export I can share. Save my plan when I come back. Use realistic fictional people and sessions so I can try it; keep it working locally. I have no design background; choose how it should look and work.

A new-context implementation agent received that request and the installed Productive UI skill. It chose the paper/forest visual direction, chronological schedule, fictional activities and volunteers, interaction model, and implementation. Its recorded elapsed work was **657.446 seconds**. The parent supplied no art direction or implementation diagnosis.

The agent rendered a chronological ledger and a volunteer-column alternative. It chose the ledger because a session can have several volunteers, while a column per volunteer duplicated sessions and made unassigned work a fifth lane. The original source, alternatives, self-discovered failures, and verification remain in [initial/](initial/).

## A second agent received one follow-up

> Make this app easier and better to use for the next repair café. Improve what matters most, keep everything I have entered, and make it feel exceptional.

This second agent began in another fresh context. It received the existing app source, original product request, follow-up, and the actual installed skill. It did not receive the first agent's notes, alternatives, tests, review, scores, or a prescribed improvement.

The two skill inputs are preserved: [initial input](../../arena/v08/installed-skill/) and [evolution input](evolution-input-skill/). Between these inputs, the core gained lessons from the independent Atlas/Kanso review about carrying context into working screens, compact secondary controls, and truthful completion. No repair-café-specific guidance was added.

## The agent's chosen improvement

The first editor detected overlaps. Correcting one still required locating the other session, calculating a usable interval, and changing both time fields. The second agent made availability the center of the editing decision:

- Name the conflicting person and session.
- Offer the nearest shared free interval for all selected volunteers.
- Preserve the session duration and the existing café day's bounds.
- Apply the choice to the draft; the existing Save commits it and Undo restores the previous plan.
- Keep session details and notes in a disclosure so volunteers and the decision remain visible on a short phone.

The agent compared two actual editor compositions and chose the availability-first arrangement. It completed the implementation and evidence in **602.421 seconds**.

## Same entered work, before and after

| Observation | Initial editor | Evolved editor |
|---|---:|---:|
| Control operations to correct the same overlap | 4 | 3 |
| Editor overflow at 390 × 664 | 122 px | 0 px |
| Volunteer choices begin at | 401.67 px | 367.75 px |
| Desktop editor height | 771.89 px | 655.86 px |

These are observed control counts and rendered geometry. [Exact actions and measurements](evolved/evidence/replay-results.json).

| Before | After |
|---|---|
| ![Original phone editor](evolved/evidence/before-editor-phone.png) | ![Availability-first phone editor](evolved/evidence/after-editor-phone.png) |

The completed fixture has six staffed sessions and zero overlaps. Every session title, workbench, category, note, and volunteer membership survived. Chairs, stools & small fixes moved to 12:15–13:30 while retaining Elliot and the entered collection note. Clothes worth keeping moved to 10:45–12:15 while retaining Priya and Marta. [Entered work](evolved/evidence/entered-work.json) · [Completed work](evolved/evidence/completed-work.json).

## Actual replay

Initial verification covered thirteen workflow groups plus final rendered audits. The second agent replayed save/reload, Undo/reload, cancellation, keyboard activation and Escape return, multiple-volunteer suggestions, no shared slot, invalid times, hidden required fields, a long CJK title, filtering, empty results, downloaded CSV/HTML, exported HTML rendering, print invocation, and direct-file use.

A real storage-write exception kept the draft and a reachable Save control. Retrying persisted it. Recorded desktop, phone, active editor, short-phone conflict, and failed-save audits have zero findings; recorded page errors are zero.

[Main replay](evolved/replay.mjs) · [Edge cases](evolved/edge-replay.mjs) · [Raw results](evolved/evidence/replay-results.json) · [Edge results](evolved/evidence/edge-results.json) · [Exact patch](evolved/changes.patch).

The original and evolved sources remain separate. Their builder verification is published with its provenance; independent acceptance decisions belong in the [v08 review collection](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/README.md).


## Third ordinary follow-up

A third fresh-context agent received the evolved working source, unchanged synthetic entered-work fixture, TASK.md, and the exact installed skill snapshot saved as continued-input-skill. It received no earlier builder notes, review findings or scores. The ordinary follow-up was: “Keep improving this app for the next repair café. I will mainly use my phone while helping at the event. Keep everything I have already entered, and make it feel exceptional.”

The independently chosen change was inline handover notes with URL-preserved volunteer/conflict filters and expanded notes, plus wider phone session titles. Exact output and actual 1279.952-second run are in continued/. The previous initial and evolved apps remain unchanged. The run recorded 68 browser assertions and actual HTML/CSV downloads. At 320×740, complete first-frame sessions increased from two to three; at390×844, four became three with a partial fourth. This tradeoff is retained with the evidence rather than reported as an across-the-board density win.

## Fourth ordinary follow-up

A fourth fresh-context builder received the same ordinary phone-event request, the continued source, the original entered-work fixture and the exact [iteration-4 installed skill](iteration-4/input-skill/). It received no reviewer diagnosis or previous score. The [registered protocol](iteration-4/protocol.md), [actual 1528.688-second run](fourth/run.json), [decisions](fourth/DECISIONS.md) and all rejected/failed candidates are retained.

The fourth app moves its date into the existing green header and exposes a direct note editor from each expanded handover note. At 390 × 844 the first session moves from y282.09 to y181.69, and four complete sessions fit. The focused note editor keeps Save available on a short phone; original assignments, notes, conflict remedies, persisted work and Undo history remain.

The builder completed 21 operational groups and three direct-file checks. Its first HTML export newline failure and a later time-label clipping observation are kept beside the final passing evidence. Independent review 4 completed the actual before/after note edit, assignments, conflict suggestion, save/reload, Undo and six-session HTML/CSV exports. Its frozen [artifact judgment](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/acceptance-4/mend-first-verdict.md) prefers the fourth app for event use and also records the full-editor title wrap and larger desktop rows. The final overall acceptance decision is published separately.

| Continued phone | Fourth phone |
| --- | --- |
| ![Continued entered work](fourth/evidence/baseline/mobile-390.png) | ![Fourth entered work](fourth/screenshots/mobile-390.png) |

The [fifth ordinary continuation](fifth/README.md) completed in 827.905 seconds and adds paired overlap decisions. The [sixth refinement](sixth/README.md) used explicit observed workflow feedback in a fresh builder context and completed in 1094.191 seconds. The [seventh refinement](seventh/README.md) uses the root builder’s existing feedback context to place suggested rescheduling next to Starts, expand direct note editing and refine phone framing. Each input, effort, actual replay and independent judgment retains its own version. Earlier apps remain unchanged.

## Eighth: act on the independent seventh-version review

The [eighth direct refinement](eighth/README.md) keeps mobile identity and saved status in the existing header, raises secondary schedule type and shows all four volunteer choices at 390 × 400. Eight matched groups and five targeted failure/retry/keyboard/export groups pass. The separate [seventh-version review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-8/criterion-ledger.md) remains 90/100.

## Ninth: intrinsic header grouping and long editing content

The [ninth direct refinement](ninth/README.md) resolves the reviewer’s CSS-magnification header collision and moves an actually long title into the scrolling form. Eight matched groups and five operational groups pass; the competing phone action layout remains a documented rejected alternative.
