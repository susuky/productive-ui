# Skill 489 — retained first finding

## Frozen 486 parameter discrepancy

Reviewer 483 read the current official Stitch contracts after sealing the Atlas 480 product verdict. The official V2 examples use camelCase fields. Frozen 486's `references/stitch-workflow.md` uses `source_type` four times in canvas examples and uses `project_id`, `context_paths` and `canvas_node_ids` in its conversation guidance.

The existing main instructions already direct the agent to discover the connected tools and follow their actual schemas. The conflicting examples create avoidable source ambiguity at the point of use. Candidate 489 corrects those seven occurrences in the same reference.

The [original receipt](../atlas-cold-483/STITCH-CONTRACT-RECEIPT.md) preserves the complete HTTP-200 source reads and the original 486 locations. The [frozen reference](../skill-observations-486/candidate/references/stitch-workflow.md) remains unchanged.

## Observed scope

The finding is a document-contract discrepancy. No failing or successful remote Stitch request was executed for this correction. Source 489 receives the exact parameter correction and full-package comparison; 486 retains its original review history.

The earlier official-launcher failure and its correction remain in [481](../skill-toolkit-481/FIRST-FAILURES.md). The backdrop observation remains in [486](../skill-observations-486/FIRST-FAILURES.md). Their original failure mechanisms and source labels are unchanged.
