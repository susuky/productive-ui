# Skill 489 — current Stitch V2 field names

Status: materialized. All 68 candidate files match the expected complete source; one reference changes and 67 files remain identical.

## Result

Candidate 489 makes one bounded correction to frozen Skill 486: the V2 examples in `references/stitch-workflow.md` use the camelCase parameter names in the current official Stitch contracts. The complete candidate is **68 files and 798,732 bytes**. One reference changes by −8 bytes; **67 files remain identical**.

The source's instruction to discover connected tools and use their actual schemas stays intact. V1 routing, project identity, existing-canvas updates, unresolved-request observation, returned file retrieval and local source implementation are preserved.

## Exact change and primary evidence

| Frozen 486 example | Corrected 489 example | Occurrences |
| --- | --- | ---: |
| `source_type` | `sourceType` | 4 |
| `project_id` | `projectId` | 1 |
| `context_paths` | `contextPaths` | 1 |
| `canvas_node_ids` | `canvasNodeIds` | 1 |

Release 456 independently read the three complete saved primary sources after reviewer 483's original retrieval:

- [Upload to Stitch](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/upload-to-stitch/SKILL.md): 111 complete lines; V2 text-file upload and canvas placement.
- [Generate design](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/generate-design/SKILL.md): 383 complete lines; V2 generation, existing-screen edits and variations.
- [Manage design system](https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/manage-design-system/SKILL.md): 189 complete lines; V2 design-system placement and application.

Each original retrieval returned HTTP 200 with a complete body. The [original retrieval receipt](../atlas-cold-483/STITCH-CONTRACT-RECEIPT.md) retains its exact URL and UTC interval. [OFFICIAL-CONTRACTS.json](OFFICIAL-CONTRACTS.json) records those observations and the independent full reads. Copied upstream bodies remain in the private source cache.

## Validation scope

This correction checks the authored examples against complete official contracts and compares the complete candidate directly with 486. The preparation module checks the seven exact replacements, retains the actual-schema instruction, and records one changed file and 67 equal files. Its executed result belongs in [SOURCE-CHECK.json](../../../../evidence/v08/skill-stitch-contract-489/SOURCE-CHECK.json).

Remote Stitch service operation in this correction: **unexecuted**. The original discrepancy was found by source inspection. It has no fabricated remote failure or successful generation attached to it.

## Review provenance

Reviewer 482's installation, primary and sole-standing decisions apply to **486**. Reviewer 483's frozen-486 assessment keeps its original source and findings. This correction assigns no new independent adoption verdict or numerical Skill score.

Executed workflow learning remains on 468, the actual specialty tasks on 476, the official launcher repair on 481, and the mechanism replay on 486. Their unchanged implementation and evidence are carried forward under those original source names.

[Exact prepared change](PREPARED-PATCH.json) · [Reproduce](REPRODUCE.md) · [First finding](FIRST-FAILURES.md) · [Complete source map](SOURCE-MAP.json) · [Exact public files](PUBLIC-MANIFEST.json).
