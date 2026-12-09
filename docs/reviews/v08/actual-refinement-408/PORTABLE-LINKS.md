# Portable 408 — local relative-link check

The links in [PORTABLE.md](PORTABLE.md) were resolved from `docs/reviews/v08/actual-refinement-408/` against the completed local project sources.

**34 distinct relative targets** are accounted for below. The two external archive URLs are the exact existing URLs in the396 portable entry. No new archive was created and no download/build/runtime was started during this file-only follow-up.

## Checked local targets

| Relative Markdown target | Repo-relative completed target | Local observation |
| --- | --- | --- |
| `../actual-refinement-396/PORTABLE.md` | `docs/reviews/v08/actual-refinement-396/PORTABLE.md` | Local file listing or successful file write: 3,160 bytes |
| `../release-checks/completed-reviews-386/materials/atlas/source/` | `docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas/source` | Nine source paths matched the 384 patch and reached the local multi-link file guard |
| `../actual-refinement-384/source.patch` | `docs/reviews/v08/actual-refinement-384/source.patch` | Local file read or source-directory listing succeeded |
| `../actual-refinement-396/source/` | `docs/reviews/v08/actual-refinement-396/source` | Local file read or source-directory listing succeeded |
| `../actual-refinement-396/source.patch` | `docs/reviews/v08/actual-refinement-396/source.patch` | Local file read or source-directory listing succeeded |
| `../actual-refinement-404/candidate/` | `docs/reviews/v08/actual-refinement-404/candidate` | Local file read or source-directory listing succeeded |
| `../actual-refinement-404/source.patch` | `docs/reviews/v08/actual-refinement-404/source.patch` | Local file read or source-directory listing succeeded |
| `candidate/` | `docs/reviews/v08/actual-refinement-408/candidate` | Local file read or source-directory listing succeeded |
| `source.patch` | `docs/reviews/v08/actual-refinement-408/source.patch` | Local file listing or successful file write: 18,928 bytes |
| `prepare-portable.mjs` | `docs/reviews/v08/actual-refinement-408/prepare-portable.mjs` | Local file listing or successful file write: 1,937 bytes |
| `../release-checks/completed-reviews-386/materials/atlas/build.config.mts` | `docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas/build.config.mts` | Parent copied the existing small file; its ordinary copy was read completely |
| `build-portable.mjs` | `docs/reviews/v08/actual-refinement-408/build-portable.mjs` | Local file listing or successful file write: 493 bytes |
| `launch-portable.py` | `docs/reviews/v08/actual-refinement-408/launch-portable.py` | Local file listing or successful file write: 2,346 bytes |
| `../release-checks/completed-reviews-386/materials/atlas/build.mjs` | `docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas/build.mjs` | Parent copied the existing small file; its ordinary copy was read completely |
| `../release-checks/completed-reviews-386/materials/atlas/launch-atlas.py` | `docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas/launch-atlas.py` | Parent copied the existing small file; its ordinary copy was read completely |
| `portable-inputs/build.mjs` | `docs/reviews/v08/actual-refinement-408/portable-inputs/build.mjs` | Local file listing or successful file write: 490 bytes |
| `portable-inputs/build.config.mts` | `docs/reviews/v08/actual-refinement-408/portable-inputs/build.config.mts` | Local file listing or successful file write: 366 bytes |
| `portable-inputs/launch-atlas.py` | `docs/reviews/v08/actual-refinement-408/portable-inputs/launch-atlas.py` | Local file listing or successful file write: 2,238 bytes |
| `../../../../evidence/v08/atlas-cold-393/final-recipient-b.atlas` | `evidence/v08/atlas-cold-393/final-recipient-b.atlas` | Parent's ordinary filesystem stat: 660,958 bytes |
| `../../../../evidence/v08/atlas-cold-401/native/original-complete-input.atlas` | `evidence/v08/atlas-cold-401/native/original-complete-input.atlas` | Local file listing or successful file write: 660,958 bytes |
| `../../../../evidence/v08/actual-refinement-408/native/candidate-before-complete.atlas` | `evidence/v08/actual-refinement-408/native/candidate-before-complete.atlas` | Local file listing or successful file write: 660,958 bytes |
| `../../../../evidence/v08/actual-refinement-408/native/baseline-first-failure-complete.atlas` | `evidence/v08/actual-refinement-408/native/baseline-first-failure-complete.atlas` | Local file listing or successful file write: 661,122 bytes |
| `../../../../evidence/v08/actual-refinement-408/native/candidate-after-save-complete.atlas` | `evidence/v08/actual-refinement-408/native/candidate-after-save-complete.atlas` | Local file listing or successful file write: 661,322 bytes |
| `../../../../evidence/v08/actual-refinement-408/native/cold-final-complete.atlas` | `evidence/v08/actual-refinement-408/native/cold-final-complete.atlas` | Local file listing or successful file write: 661,322 bytes |
| `../../../../evidence/v08/actual-refinement-408/raw/full-native-comparisons.json` | `evidence/v08/actual-refinement-408/raw/full-native-comparisons.json` | Local file read or source-directory listing succeeded |
| `REPORT.md` | `docs/reviews/v08/actual-refinement-408/REPORT.md` | Local file listing or successful file write: 13,459 bytes |
| `../actual-refinement-404/REPORT.md` | `docs/reviews/v08/actual-refinement-404/REPORT.md` | Local file read or source-directory listing succeeded |
| `../../../../evidence/v08/actual-refinement-408/raw/build-results.json` | `evidence/v08/actual-refinement-408/raw/build-results.json` | Local file read or source-directory listing succeeded |
| `../../../../evidence/v08/actual-refinement-408/raw/typecheck-1.log` | `evidence/v08/actual-refinement-408/raw/typecheck-1.log` | Local file read or source-directory listing succeeded |
| `../../../../evidence/v08/actual-refinement-408/raw/cold-complete-outcome.json` | `evidence/v08/actual-refinement-408/raw/cold-complete-outcome.json` | Local file read or source-directory listing succeeded |
| `PORTABLE-LINKS.md` | `docs/reviews/v08/actual-refinement-408/PORTABLE-LINKS.md` | This completed link-check document |
| `SOURCE-FROZEN.md` | `docs/reviews/v08/actual-refinement-408/SOURCE-FROZEN.md` | Local file listing or successful file write: 1,179 bytes |
| `REPLAY.md` | `docs/reviews/v08/actual-refinement-408/REPLAY.md` | Local file listing or successful file write: 3,953 bytes |
| `CLEANUP.md` | `docs/reviews/v08/actual-refinement-408/CLEANUP.md` | Local file listing or successful file write: 1,738 bytes |

## Source-material observations

The nine384 file paths came from its complete unified patch. Each corresponding material-source file reached the file API's single-link restriction, which explains their omission from its regular-file listing.

The parent used its existing409 controller to make ordinary copies of the three small published build/launcher files into this408 documentation scope. Those copies were then read completely:

- `portable-inputs/build.mjs`:490 bytes
- `portable-inputs/build.config.mts`:366 bytes
- `portable-inputs/launch-atlas.py`:2,238 bytes

The original393 native input was independently checked by the parent's ordinary filesystem stat at660,958 bytes. The actual408 input retained with401 and all four408 native outputs were also present in the local file listings.

The396 source folder lists six complete source files, the404 overlay lists ten, and the408 overlay lists three. Their source patches and existing reports are present at the linked paths.

## Existing external archive references

- `https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz` — identical URL to the396 portable document.
- `https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz` — identical URL to the396 portable document.

## Execution provenance

This check covers repository-relative link locations and the completed source/evidence files used by the recipe. The fresh extraction, dependency installation, preparation script execution, portable build, and relative-path launcher execution remain unexecuted in this follow-up, as listed in PORTABLE.md.

The original408 source freeze, frontend, functional results, complete native evidence, and normal closeout were retained. Publication remains a separate publisher action.
