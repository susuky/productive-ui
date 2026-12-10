# Reproduce Skill 489

Run from the public repository root. The public package contains all 68 frozen-486 source files, the exact 489 change, the complete 489 result and bounded source records.

## Reconstruct into a new destination

```sh
node docs/reviews/v08/skill-stitch-contract-489/prepare-skill489.mjs .artifacts/skill-stitch-contract-489-replay
```

The destination must be new. The helper copies the exact 68-file source set from `docs/reviews/v08/skill-observations-486/candidate`, preserves each file's mode, and changes only `references/stitch-workflow.md`. It directly compares every result with the source or the explicit corrected text.

Expected result: **68 files, 798,732 bytes, one changed reference, 67 unchanged files, zero additions and zero removals**. The printed record includes the actual destination and comparison result. An alternate reconstruction destination leaves the frozen public candidate and reports unchanged.

For the initial authorized materialization, root runs the helper without a destination argument. That creates the frozen `candidate` directory and writes the executed source map, bounded comparison receipt and exact public manifest. Observe any existing candidate/receipt before resuming an interrupted materialization.

## Inspect the contract correction

Read [OFFICIAL-CONTRACTS.json](OFFICIAL-CONTRACTS.json) and the three linked complete official sources. The original retrieval receipt records HTTP 200 and full bodies. The changed names are `sourceType`, `projectId`, `contextPaths` and `canvasNodeIds`; the instruction to use actual connected schemas remains present.

This is source-contract validation. No Stitch service mutation is part of the reconstruction.

## Normal repository check

After the separate shipping synchronization, run the existing project gate:

```sh
python3 scripts/check.py
```

Keep its first output and exit status. The earlier 486 check remains attached to 486; the new run observes shipping 489. Existing archived-snapshot link warnings retain their scope.

[Public manifest](PUBLIC-MANIFEST.json) enumerates the complete candidate, owned reports/helper and bounded receipts. The original upstream bodies, runtime state, credentials and raw diagnostics stay outside that list.
