# Catalog refinement 64 — ordinary bookshop vocabulary

## Result

`bookshop`, `bookstore`, and the recorded `editorial bookshop` query now retrieve the existing **Field Notes** direction with the requested terms matched. The change adds two subject words and one concrete use-case sentence to that record. The catalog retains 12 styles.

## Recorded gap

The [ordinary-cold-54 phase-two review](../ordinary-cold-54/phase2-adoption-verdict.md) executed `design-catalog.py search editorial bookshop --kind style`. It obtained Field Notes and Signal Red through `editorial`, while `bookshop` remained explicitly unmatched.

The [retained before run](../../../../evidence/v08/catalog-refinement-64/before-queries.json) reproduces that result and the ordinary single-word requests: `bookshop` and `bookstore` both return no styles.

The search program compares whole words from the existing title, keywords, and design fields. Field Notes already describes editorial work, publishing, an independent press, paper, and a generous reading column. Its record lacks the ordinary retail nouns `bookshop` and `bookstore`, so those requests cannot reach the relevant existing direction.

## Exact data change

Only the Field Notes record in [design-catalog.json](../../../../skills/productive-ui/data/design-catalog.json) changes:

- Add `bookshop` and `bookstore` to its existing keywords.
- Append: “For a bookshop or bookstore, lead with a featured book and align its title, author, price and availability beside the reading or reservation action.”

The existing composition, typography, colors, material, density, original use-case text, and all other records are preserved. The search program and skill core are unchanged. The added sentence grounds the retrieval in book selection and retail information within the established editorial direction.

The [source diff](../../../../evidence/v08/catalog-refinement-64/matched1/source.diff) contains the entire patch. The [original catalog](../../../../evidence/v08/catalog-refinement-64/before/skills/productive-ui/data/design-catalog.json) and [original search program](../../../../evidence/v08/catalog-refinement-64/before/skills/productive-ui/scripts/design-catalog.py) remain available for replay.

## Matched retrieval results

The [matched run](../../../../evidence/v08/catalog-refinement-64/matched1/report.json) used the same six queries against the retained original and updated catalog. All 12 CLI invocations exited successfully on **2026-12-06 at 10:02 UTC**.

| Query | Before | After |
| --- | --- | --- |
| `bookshop` | No result; `bookshop` unmatched | Field Notes; all terms matched |
| `bookstore` | No result; `bookstore` unmatched | Field Notes; all terms matched |
| `editorial bookshop` | Field Notes, Signal Red; `bookshop` unmatched | Field Notes; both terms matched |
| `editorial` | Field Notes, Signal Red | Same order and matched terms |
| `ceramics warm shop` | Clay Shelf | Complete result unchanged |
| `bookshop zzzcatalog64` | No result; both terms unmatched | Field Notes; unknown `zzzcatalog64` remains unmatched |

The combined editorial query now prefers Field Notes because it covers both requested terms under the existing ranking rule. The two neighboring searches retain their original results. The final query confirms that an unsupported term remains visible to the caller.

## Reproduce

From the repository root, use a fresh run label:

```sh
python3 docs/reviews/v08/catalog-refinement-64/replay.py --run-label replay-next
```

The [focused script](replay.py) executes the retained and current CLI, records full standard output, errors and exit codes, checks these six outcomes, and writes the source diff under its new evidence directory. The initial failed retrievals and sealed review are preserved.

The result is an ordinary-language retrieval repair grounded in one existing direction. Both the retained and updated catalog have 12 styles.
