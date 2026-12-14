# Edit or rebuild a first submission

The study preserves each product’s first delivery, source, original request and starting data.

From a checkout of this repository, choose a run in `identity-reveal.json` and prepare a new directory:

```sh
python3 arena/transfer-ninth/prepare-editable.py j03 --output .work/ninth-j03
cd .work/ninth-j03
```

Read `TASK.md` for the request and `BUILD.md` for that product’s exact commands. `input/` includes the original application or sample data, the independent visitor guide where applicable, and supplied reference material. `FIRST_DELIVERY.json` preserves the builder’s first report.

Warp Planner and Gallery Translation Review use editable HTML, CSS and JavaScript in `site/`. Serve the directory with `python3 -m http.server 8000`, then open `http://localhost:8000/site/`.

ASCIIFlow products retain the full editable upstream source and each builder’s original build recipe. The preparation command restores the shared package manifest with the 44 dependency versions supplied during the study. `BUILD.md` specifies the matching install path and build command; directory layouts differ among first submissions. The study used Node 24.15.0.

The source checks cover [standard layouts](publication/editable-check/README.md), [nested source layouts](publication/editable-nested-check/README.md) and [embedded fonts](publication/editable-additional-check/README.md), with actual clean builds, browser use and native SVG downloads. Full browser review replays have a separate [preparation command](prepare-replay.py).

Productive UI contributions use the repository’s MIT license. Original ASCIIFlow and font licenses remain in the copied source and inputs.

The [final four clean rebuilds](publication/editable-final-check/README.md) complete native output checks for all twelve ASCIIFlow extensions. All four artifacts were downloaded and reopened with selectable text and loaded embedded fonts. The first j36 locator error and its unchanged-product replay are retained.

## Recorded review paths

The original review JSON keeps the relative paths used in each anonymous workspace. The published judgment inputs are grouped by task under judging/. For translation group 2, resolve the original references using this table.

| Original reference | Published file |
| --- | --- |
| ../../judging/repeat-2/run.json | [Original translation baseline](judging/translate/repeat-2/run.json) |
| ../../judging/t12-interpretation.md | [Fixed T12 endpoint](judging/translate/t12-interpretation.md) |

[Machine-readable path mapping](publication/evidence-paths.json) preserves both spellings. The Arena records carry first attempts, instrument observations and recovery from the group, product, core and designated viewport records; the original review remains the source.

## Independently reviewed corrections

Six SVG firsts also have separate corrected versions. See [reviewed corrections](follow-up/README.md) for their product entries, source patches, independent three-size reviews and complete raw evidence. Use prepare-corrected.py to create an editable corrected copy; prepare-editable.py continues to produce the recorded first submission.
