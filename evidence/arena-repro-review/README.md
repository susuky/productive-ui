# Independent Arena reproduction review

12 December 2026 · [Unfamiliar-domain cohort](../../docs/arena/domain-study.html)

Thirty-six first submissions produced 74 evaluator observations. Each row below counts an original submission once. The latest observations replay frozen code or retain the first observation when it already used the shared evaluator.

| Task | First passed | First failed | First unassessed | Shared evaluator | Latest passed |
| --- | ---: | ---: | ---: | --- | ---: |
| Seed Library | 133 | 0 | 11 | 1.4 | 144/144 |
| Studio Ledger | 144 | 0 | 0 | 1.3 | 144/144 |
| AudioMass regions | 113 | 1 | 30 | 1.10 | 144/144 |
| Total | 390 | 1 | 41 | | 432/432 |

## What I reproduced

I compared the submitted workspaces with the repository copies before cleanup. All 36 implementations, supplied data and builder notes matched. The publisher omitted the upstream AudioMass Git ignore file. All 74 public reports preserved the raw checks, observations and referenced downloads and screenshots. The Productive UI baseline and candidate guidance matched the 68 tracked skill files at each recorded revision. The [Pages build](../../scripts/build-pages.py) scopes browser storage by submission and adds indexing metadata to live previews. Use the [repository sources](../../docs/arena/candidates/) for direct evaluation.

I ran the current [evaluator](../../scripts/arena-evaluate-domains.mjs) in fresh Chrome 152.0.7977.82 contexts on three published originals. All three returned 12/12, with no page or infrastructure errors.

- [Audio candidate 2](../../docs/arena/original-runs/audio-regions-candidate-2.json) originally failed the separate-file check. Its empty list rendered a placeholder row. The replay excludes that explicit empty-state text from the region count.
- [Seed no-skill 3](../../docs/arena/original-runs/seed-library-no-skill-3.json) originally had nine unassessed checks. The prior selector chose the year filter. The replay finds a lot selector containing Brandywine.
- [Ledger no-skill 3](../../docs/arena/original-runs/studio-ledger-no-skill-3.json) passed all twelve checks on both observations.

See the [run instructions](../../arena/README.md) and [frozen outcomes](../../arena/domain-protocol.json). The 36 originals share the recorded gpt-6.3-astra/max setting, local tool access and unenforced 600-second target. Actual host token usage and cost are null throughout. The 20% token-reduction gate remains unresolved.

## What changed in the report

Trial links originally opened the first observation even when the table counted a replay. Each trial now opens the counted observation, with links in both directions. The [study data](../../docs/arena/domain-study.json) pairs the original and latest IDs with their evaluator revisions.

Three Seed medians previously displayed two durations without showing the sample count. Baseline trial 1 has an upper bound and an estimate. Frontend Design and no-skill trial 1 have timestamps ending at the last browser check. Those three medians now show 2/3 and the other nine show 3/3. The run view displays the available bounds or timestamps and both Ledger measurement-method variants.

At 320 pixels, long trial labels and Seed check names caused 7–27 pixels of page overflow. Eleven records also had unwrapped score text. After scoped wrapping, I checked every run with provenance expanded at 1440 × 900, 390 × 640 and 320 × 480 in Chrome 152.0.7977.82. All 74 records fit at each size. I checked 36 trial destinations, 48 first/replay links and five exceptional timing records at each size. [Browser observations](links.json)

## Additional Audio touch exercise

The frozen mobile check used Shift+A to select the full clip. The [separate probe](touch.mjs) used taps for File → Load from Computer, Edit → Select All, region entry, save and JSON export, with Playwright file selection and text input. Both touch-enabled viewports used fresh Chrome 152.0.7977.82 contexts for each submission. All 24 paths exported one Intro region from 0 to 8 seconds. Nine points across each active waveform hit the waveform element in all 24 cases. [Observed results](touch.json)

From the repository root, with Playwright and Chrome installed, run

```sh
node evidence/arena-repro-review/touch.mjs
```

The command writes `.artifacts/arena-repro-review/touch.json`. The probe leaves the original twelve checks, model-generation count and preference denominator unchanged.

## Anonymous inputs

After publication I checked the [revealed records](../../docs/arena/domain-review.json). The nine judgment timestamps precede the public reveal. All 18 entry links and 108 supplied screenshot links resolve. The two sides of every pair used the same evaluator revision. The saved inputs used Seed 1.3, Ledger 1.3 and Audio 1.6, 1.8 or 1.9, depending on repetition. Reconstruct them using the [published assignment](../../docs/arena/domain-review-map.json). Newer evaluator observations count toward task checks only.

Three reviewers judged three pairs each. Productive UI received 3/9 visual votes and 3/9 task-ease votes. The declared visual threshold was 6/9.
