# Independent delivery review · 12 December 2026

The first unfamiliar-domain candidate earned **3 of 9 visual preferences** against Frontend Design. Six wins were required. The separate task-ease result was also 3 of 9. The host supplied no total-token measurements, so the 20% efficiency threshold remains unassessed.

## Review scope

The review used the original [agreement](../../WORKING_PLAN.md), supplied briefs, original reports, published clients at [Work](https://susuky.github.io/productive-ui/work/) and the local release source. Each product started in an isolated browser context. Desktop checks used keyboard activation at 1440 × 900. Short-phone checks used touch at 320 × 480. A transfer used another fresh context. These are operated examples, with no independent human novice panel.

| Requirement | Status | Evidence |
| --- | --- | --- |
| Useful outcome | Pass | [Three browser replays](first-replay.json) exercised seed handouts, partial invoice payments and precise audio annotations. The matched Chrome run of the audio extension [replayed 12/12](audio/chrome-replay.json). |
| Preserved behavior and records | Pass on repaired source | Exported [show history](work/cue-desk.json) and [repair payments](work/shoe-bench.json) matched records re-exported from new clients. [Work transfers](work/) include the original price rows, flashcard queue and pattern positions. |
| Visual craft | Fail | [Raw preferences](arena-audit.json) give the candidate 3/9 visual wins. In AudioMass all three reviewers preferred Frontend Design on both measures. |
| Intuitive first use | Fail against the comparator | The candidate won 3/9 on ease. [Seed Library](../../docs/arena/reviews/pair-01/index.html) illustrates the cost of pushing search off the short phone during a handout. |
| Readable responsive composition | Pass in sampled flows | All 16 browser entries opened without document-width overflow at both sizes. The study and paired views stayed at the viewport width. |
| Keyboard and touch | Pass in sampled flows | Keyboard and tap paths completed the Work journeys below. Both opened a trial and moved between its first and latest reports. |
| Correction and recovery | Fail on the initial deployment, pass after repair and publication | Reproductions and recovery evidence follow below. The [published recheck](published/) passes all six desktop and short-phone import/draft journeys using the retained independent verifier. |
| Published installation | Pass for the two recorded releases | The [Productive UI installation](../work-release-2026-12-12/published-install.json) uses the skill branch. [AI Discoverability](https://github.com/susuky/ai-discoverability/blob/030a45a/examples/independent-review/published-install.json) records the installed CLI commands and results. Reviewed existing installation evidence and current public branch references. No new installation during this review. |
| Reproducible evidence | Pass for the named browser | Recalculated all 36 original results and latest observations, checked 74 reports against original data and 9 verdicts against the revealed sides. Separate browser evidence follows below. |
| Clean delivery | Unassessed for release | During integration the maintained tree was 1,044,645,825 bytes excluding Git, dependencies and scratch artifacts. AI Discoverability was 13,651,650 bytes. Temporary work still present put the full checkout over 10 GiB. Root use was 83%, above the target of less than 80%. |

## Work

- **Scope** excluded an optional line, then included 3 × USD 62.37 as USD 187.11. Delete, reload and undo restored it. The print view included the client. Duplicating retained the work and cleared the new recipient. Two proposals transferred.
- **Recall** kept a bilingual CSV draft, repeated a missed card after a correct answer, remembered a revealed answer after reload and reversed a rating. Both cards and their queue transferred.
- **Loomlet** preserved a painted 3 × 2 repeat, two repeats and row 2 of 4 through design undo, redo, progress correction, reload and transfer.
- **Release queue**, **MEND** and **Coffee Notes** retained Mina on REL-107 after archive and undo, a corrected volunteer overlap and a new tasting with its flavor notes after undo. CSV and JSON exports contained the edited records.
- **Margin**, **Morrow Press**, **Frame Studio** and **Afterimage** retained a reading-list book, a 231-copy job, a NT$1,738 quote and a 25-minute overlap. The first Morrow probe filled fields while seed data was loading and observed 180 copies. After the job title appeared, 231 persisted and reached the quote on both devices.
- **MANRI**, **Stillwork**, **頁邊** and **借物所** produced a saved inquiry with its selected reference, a reopened conversation, a NT$360 pickup reservation and a returned ladder held for the next borrower.

### Three original defects and local repairs

1. **Cue Desk** retained [an earlier confirmation](first/cue-desk-1440-recheck-wrong-file.jpg) after switching a valid backup to unrelated JSON. A backup missing only `view` left an [empty workspace](first/cue-desk-1440-recheck-after-incomplete.jpg) after confirmation and reload. [Original steps and errors](first/cue-desk-1440-recheck.json).
2. **Shoe Bench** had the same [stale confirmation](first/shoe-bench-320-shoe-import-wrong-file.jpg) and [empty list](first/shoe-bench-320-shoe-import-reloaded.jpg). [Original steps](first/shoe-bench-320-shoe-import.json).
3. **Shoe Bench** lost [the pickup date](first/shoe-bench-320-partial-recheck-date.jpg) after closing and [resuming a draft](first/shoe-bench-320-partial-recheck-resumed.jpg) with no time. [Original states](first/shoe-bench-320-partial-recheck.json).

On the repaired source both dialogs clear old confirmations, reject incomplete records, and reopen a backup missing its view. The [show](repaired/cue-desk-320-loop-patch-restored.jpg), [ticket](repaired/shoe-bench-320-loop-patch-restored.jpg) and [date-only draft](repaired/shoe-bench-320-loop-draft-date-after.jpg) reappeared. Time alone also survived. [Fresh-client records and exact histories](repaired/) cover both sizes. Run the browser checks from the repository root. The first script uses [the draft scenario](partial-recheck.mjs).

```sh
node evidence/final-delivery-review/import-and-draft.mjs
node evidence/final-delivery-review/import-and-draft.mjs live
```

## Arena

The [audit](arena-audit.json) counts **390 passes, 1 failure and 41 unassessed checks** across original submissions. The latest matched Chrome observations pass 432/432. Each anonymous pair used matching tasks, repetitions and evaluator editions, three viewports and two states. The nine verdict timestamps precede public reveal. The local reader could follow a trial to its first observation, return to the latest and open the final pair’s matched images.

## AudioMass

The [first Chromium 159.0.8154.6 replay](first-replay.json) and [repeat](audio/chromium-replay.json) of `audio-regions-candidate-2` each produced 5 passes, 1 failure and 6 unassessed checks. The [matched Chrome 152.0.7977.82 replay](audio/chrome-replay.json) passed 12/12. Compare the [first export](audio/chromium-first-two.json), [repeat](audio/chromium-repeat-two.json) and [Chrome export](audio/chrome-replay-two.json). All exact comparisons remained in place.

[Eight controlled observations](audio/observed.json) used the untouched upstream editor and the frozen candidate in both browsers with snapping on and off. Start and End received 4 and 5.25 seconds. With the default **Zero Cross Selection**, the decoded sample at index 231525 is negative in Chrome and positive in Chromium. The upstream editor chooses 5.25 or 5.250022675736961 seconds respectively. Both displays show 5.250. The extension preserved the exact selected endpoint in every JSON file.

To reproduce exact typed times, open `sample.wav`, switch off **Edit → Zero Cross Selection**, choose **Edit → Select All**, then enter the two times. Both browsers select and export 5.25 seconds. Run [the controlled comparison](audio-boundary.mjs) with installed Chrome and Playwright Chromium.

```sh
node evidence/final-delivery-review/audio-boundary.mjs
```

## Discovery

The [independent CLI replay](discovery-replay.json) re-prepared the original suites, imported the observed trials and generated reports and source lists. It preserved unobserved pilot slots. Both rounds contained the exact 14 Productive UI searches and 6 questions plus the three Work studies. Across all products there were 40 searches, 381 results and 18 signed-out Gemini answers. All 65 signed-out citation annotations and 10 separate agent-pilot annotations had answer quotes in the recorded responses. The agent pilot had private context and was excluded from cold recommendations.

Neither round returned an official destination. All six Productive UI answers per round were unordered. The top-three and top-five denominators were each zero. Both direct Google searches showed a challenge, so rank remains unknown. [Original observations and prepared submissions](https://github.com/susuky/ai-discoverability/tree/030a45a/examples/discovery-study).

## Published repair replay

Release `278e9df00264aa353c274e67cc25ed0ab9377a89` was deployed by [Pages run 48954356964](https://github.com/susuky/productive-ui/actions/runs/48954356964). The lead replayed the retained independent import/draft verifier on the actual published URLs. [Six original result files](published/) preserve the records and outcomes. [Morrow](../morrow-load-2026-12-12/published.json) and [Scope](../scope-focus-2026-12-12/published.json) also passed their original failing sequences at the published URLs. The first observations above remain unchanged.
