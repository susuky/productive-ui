# Catalog retrieval refinement 39

The independently observed workshop/repair/ledger query ranked botanical-ledger above carbon-workshop. A title word outweighed the actual repair task. The previous search also matched partial words and JSON field names, including the shared avoid field.

The shipped search now compares whole words in subject and design fields, chooses the greatest distinct query-term coverage, preserves ties, and reports unmatched terms. Carbon workshop names repair and maintenance in its existing industrial direction. The catalogue remains 12 directions, 15 stack routes and three existing artwork records.

## Fixed before/after queries

The [15 queries and expected outcomes](queries-before-change.json) were recorded before editing the candidate. The original and candidate CLI were then run against the same arguments. This is a maintainer-authored retrieval benchmark.

**Before: 12/15. After: 15/15.** Exact raw results, matched terms, all returned records, exit codes and original failures are retained in [before.json](before.json) and [after.json](after.json). Source versions are in [before](before/productive-ui/scripts/design-catalog.py) and [after](after/productive-ui/scripts/design-catalog.py).

| Query case | Original returned IDs | Revised returned IDs | Fixed outcome |
| --- | --- | --- | --- |
| observed-repair | botanical-ledger, carbon-workshop | carbon-workshop | Pass |
| ceramics | clay-shelf, carbon-workshop, saffron-table | clay-shelf | Pass |
| editorial | field-notes | field-notes | Pass |
| gallery | coastal-index, museum-card, field-notes | coastal-index | Pass |
| red | signal-red, botanical-ledger, ink-lab | signal-red | Pass |
| art | coastal-index, museum-card, field-notes | museum-card, coastal-index | Pass |
| botanical-exact | botanical-ledger | botanical-ledger | Pass |
| field-exact | field-notes | field-notes | Pass |
| react-native-version | react-native, uikit, web | react-native | Pass |
| javafx-version | javafx, uikit, react | javafx | Pass |
| ocean-art | great-wave, cypress-landscape, venice-light | great-wave | Pass |
| nature-green | cypress-landscape | cypress-landscape | Pass |
| unsupported-subject | none | none | Pass |
| negative-guidance-is-not-fit | botanical-ledger, carbon-workshop, clay-shelf | none | Pass |
| license-is-not-subject | none | none | Pass |

The repair result explicitly retains ledger as an unmatched term. Versioned JavaFX 21 and React Native 0.88 official URLs remain intact. An unsupported warehouse/inventory/fulfillment request returns no catalogue result.

## Replay the observed query

From this directory, run:

    python3 before/productive-ui/scripts/design-catalog.py search workshop repair ledger --kind style
    python3 after/productive-ui/scripts/design-catalog.py search workshop repair ledger --kind style

Both snapshots include their original data and DTCG exporter. The JSON query record contains every argument needed to replay the other cases.

[Source patch](source.patch) · [Original independent observation](../ordinary-cold-36/phase2-report.md)
