# MEND: seventh refinement

[Use MEND](index.html) · [Exact task](TASK.md) · [Matched results](evidence/matched-results.json) · [Workflow replay](evidence/verification.json) · [Source changes](source.patch)

This is a feedback-informed direct refinement of the sixth delivered version. The builder is the root agent with existing implementation and review context. The [registration](../iteration-7/registration.json) records the start, the 22-file shipping skill snapshot and the chapters read before changing the product. The first five ordinary generations and subsequent feedback refinements remain separately recorded.

## Changes that shorten the work

A useful replacement time now sits next to **Starts**. Choosing it changes both endpoints while retaining the session duration. The four volunteers remain visible in the initial assignment view, including 320 × 568 and 390 × 480. Invalid or incomplete intervals suppress both availability claims and the suggested time until the interval is valid.

The full handover note is now the edit target. Its note text and existing pencil form one keyboard-focusable button; entering, saving, reopening and undoing the note preserve the original session and history.

Phone framing gives the schedule 26 px more room. Larger station and conflict text uses the existing rows. The repair mark adds a small amber seam to the existing m. At doubled text size the native volunteer filter wraps with its full selected name.

| Same six sessions and existing history | Sixth | Seventh |
|---|---:|---:|
| Suggested reschedule, from schedule through save | 4 activations | 3 activations |
| First session top, 390 × 640 | 181.69 px | 155.69 px |
| First session top, 320 × 568 | 179.50 px | 153.50 px |
| Conflict text | 12 px | 14 px |
| Note target, 1440 × 900 | 32 × 32 px | 514.23 × 44 px |
| Note target, 320 × 568 | 44 × 44 px | 256 × 52.78 px |
| First session top, 320 px with doubled text | 328 px | 318 px |

The reschedule count includes Edit, the sixth version’s disclosure, Move and Save. Both runs used the actual computed suggestion and checked stored values after reload and Undo. Complete initial sessions stay at five on desktop, two on normal phones and one on the short phone. Larger text makes the filter consume an extra line to retain its selected name.

| Sixth · 390 × 640 | Seventh · 390 × 640 |
|---|---|
| ![Sixth schedule](evidence/before/entry-390x640.png) | ![Seventh schedule](evidence/after/entry-390x640.png) |

| Sixth assignment · 390 × 480 | Seventh assignment · 390 × 480 |
|---|---|
| ![Sixth assignment](evidence/before/assignment-390x480.png) | ![Seventh assignment](evidence/after/assignment-390x480.png) |

## Verification

The matched replay operates both versions at 1440 × 900, 390 × 640, 320 × 568 and 390 × 480. It checks duration-preserving rescheduling, exact saved work after reload and Undo, invalid-time focus and retained session context, keyboard note editing, and a 320 px doubled-text view. All eight version/viewport groups pass without browser errors.

The full operational replay retains the sixth version’s actual outcome assertions: four viewport assignment paths; incomplete and invalid times; deliberately empty assignments; suggested rescheduling; overlap context and completion; storage-write failure and retry for assignments, notes, overlap changes and Undo; draft reopening; keyboard return; long titles; actual six-session CSV and standalone HTML; print; offline file use; and exhaustion of existing Undo history. The two replay scripts retain their own timestamps and outputs.

The first seventh candidate’s native filter clipped its label under doubled text. Its [screenshot](evidence/candidate-1/enlarged-320.png), [matched results](evidence/candidate-1/matched-results.json), [workflow results](evidence/candidate-1/verification.json) and CSS remain in the record. The final [enlarged view](evidence/after/enlarged-320.png) retains the complete label and stays within 320 px.

## Replay

From the repository root with Python Playwright installed, run `python3 docs/studies/repair-cafe/seventh/evidence/verify.py`. It starts and closes its own bounded server. The matched replay uses the repository server on port 5840 and is in `evidence/matched.py`. Both seed isolated browser contexts from the same [entered work](entered-work.json).


## Independent review of this version

[Cold review 8](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-8/criterion-ledger.md) operated this version anonymously as A against the sixth version as B. The first preference was frozen before reading the rubric: A was preferred and judged world-class for the completed six-session workflow. Scores are **90/100 for seventh/A and 82/100 for sixth/B**. Mobile wordmark/save visibility, secondary schedule text and the compact-height volunteer view remain explicit deductions.
