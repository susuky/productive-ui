# Kanso466 reproducible handoff

## Candidate

- Source: `.artifacts/kanso-finish-466/source`
- Normal application build: `.artifacts/kanso-finish-466/dist`
- Source overlay: `docs/reviews/v08/kanso-finish-466/source-overlay.zip` (108,115 bytes)
- Readable patch: `SOURCE-DELTA.patch` (16,676 bytes)
- Exact scope: `SOURCE-MAP.json` — six changed files, 573 total source files, zero additions or removals
- Neutral review entry: `REVIEWER-START.md`
- Author implementation and evidence: `REPORT.md`, `COMPOSITION.md`, `FIRST-FAILURES.md`

The frozen461 source and dist were retained as the before state. The candidate uses the original application build and native runtime. Dependencies were reused read-only; the overlay contains no dependencies or build output.

## Reconstruct from the published source chain

Use the original public Kanso427 source archive already used by the published 461 handoff:

```sh
python3 docs/reviews/v08/kanso-finish-466/prepare-kanso466.py evidence/v08/actual-refinement-427/candidate-source.zip .artifacts/kanso466-rebuilt/source
```

The helper invokes the existing public 427 → 433 → 443 → 461 reconstruction and applies the six-file 466 overlay. The executed public replay matched all 573 complete source files to the frozen candidate; see `evidence/v08/kanso-finish-466/14-public-reconstruction.json`. Run the helper from its published location so the existing source-chain files are available.

For an existing exact 461 source tree, extract `source-overlay.zip` into an isolated copy. The normal build command used for this candidate was:

```sh
npm run build -- --outDir /home/nvidia/ping/productive-ui/.artifacts/kanso-finish-466/dist
```

It ran in the candidate source with the existing read-only dependency directory linked as `node_modules`. A fresh installation can use the original package manifest and lockfile.

## Run and import

The established launcher accepts the source directory, normal dist, a new data directory, and an allocated port:

```sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs SOURCE DIST NEW_DATA_DIRECTORY PORT
```

Start with an empty data directory and browser context. Open Settings and use the native workspace import control. The original complete input remains `evidence/v08/kanso-refinement-461/input-complete-workspace.zip`.

Two native handoff files are provided:

| File under evidence/v08/kanso-finish-466/handoff | Contents |
| --- | --- |
| author-workspace.zip | Original workspace plus the authored handoff note: 39 notes, 150 versions, 26 media payloads, one pending capture |
| recipient-continued-workspace.zip | Empty recipient's imported workspace after real 320px continued editing and reload: 39 notes, 151 versions, the same 26 media payloads and pending capture |

The authored note is `入口與材料交接｜十二月修繕 466`. The recipient adds a third checklist item asking the next person to update the original layout after the doorway dimensions arrive.

## Native comparison

The existing neutral comparator can reproduce the data checks:

```sh
python3 .artifacts/ordinary-refinement-443/handoff/compare-native.py BEFORE_NATIVE_ZIP AFTER_NATIVE_ZIP REPORT_JSON
```

Compare the original input with each handoff archive, then compare the author archive with the recipient archive. The original 38 note records and all 148 original version payloads remain unchanged. All 26 original media payloads retain their bytes. The pending capture record and its attachment remain. Native import reassigns attachment storage paths and changes the source origin; record IDs and media content remain stable.

## Verification and publication

`evidence/v08/kanso-finish-466/VERIFICATION.json` contains the observed viewport, content, lifecycle, and transfer results. The normal build, changed-script syntax checks, and `python3 scripts/check.py` passed. The public scope is listed in `PUBLIC-FILES.json`. Raw browser storage, picker images, runtime logs, and process details stay outside that list.

The result is an authored implementation. The independent product judgment belongs to a new review using `REVIEWER-START.md`.
