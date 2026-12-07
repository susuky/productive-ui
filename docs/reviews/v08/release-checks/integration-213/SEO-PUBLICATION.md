# Publication 213 — maintained public entry points

This publication promotes the working Morrow Press refinement 4 to its stable public route, adds the existing Frame Studio entry to the maintained sitemap, and aligns the visible gallery, canonical metadata and agent navigation. Product code and original historical versions remain attributable to their existing inputs.

## Observed baseline

The same AI Discoverability auditor was run against each intended entry with `--scope /productive-ui/ --max-pages 1` and the same sitemap URL. The original JSON and Markdown reports are retained.

| Entry | Before response | Observed fields |
|---|---|---|
| Frame Studio | HTTP 200 | No description or canonical; the generated public response contained `noindex,follow`. |
| Stable Morrow Press route | HTTP 404 | The selected stable route had not been published. The existing gallery linked to the working refinement-4 route. |
| Work gallery | HTTP 200 | Existing canonical, description and indexability were present. This publication updates its Morrow link. |

Morrow's `entry_unavailable` and `broken_internal_url` findings refer to the same HTTP 404 response. The gallery is an existing indexable comparison entry; its visible link changes in this publication.

- [Frame JSON](../../../../../evidence/v08/release-checks/integration-213/seo-before/frame.json) · [Markdown](../../../../../evidence/v08/release-checks/integration-213/seo-before/frame.md)
- [Morrow JSON](../../../../../evidence/v08/release-checks/integration-213/seo-before/morrow.json) · [Markdown](../../../../../evidence/v08/release-checks/integration-213/seo-before/morrow.md)
- [Work JSON](../../../../../evidence/v08/release-checks/integration-213/seo-before/work.json) · [Markdown](../../../../../evidence/v08/release-checks/integration-213/seo-before/work.md)

## Changes and operational evidence

The existing build derives maintained indexable HTML routes from `docs/sitemap.xml`. Adding the two current apps to that inventory prevents the historical-artifact `noindex` policy from being applied to their stable entries. The sitemap contains 23 maintained URLs after this change.

Frame's metadata describes its actual framing-workshop workflow. Morrow's canonical, description, social card and structured data describe the promoted print workspace. Both point to real browser screenshots. The gallery and its structured item use the same stable Morrow URL. `llms.txt` becomes a short current navigation index with twelve gallery projects and links to reports for their exact reviewed versions.

The stable Morrow route was operated at 1440, 390 and 320 pixels. Full native import and reload matched the original workspace exactly. After the whole browser and owned server closed, a new browser went offline before its first navigation and exported the same complete workspace. Original artwork decoded in all three viewport checks; there was no horizontal page overflow or page error.

- [Complete native verification](../../../../../evidence/v08/release-checks/integration-213/morrow-canonical/verification.json)
- [Full imported workspace](../../../../../evidence/v08/release-checks/integration-213/morrow-canonical/complete-import.json)
- [Full cold offline workspace](../../../../../evidence/v08/release-checks/integration-213/morrow-canonical/complete-cold-offline.json)
- [Source change inventory and exact before/after files](../../../../../evidence/v08/release-checks/integration-213/discoverability-source/changes.json)
- [Reproduction script](verify-morrow-canonical.py)

The first replay completed the same native operations but its cleanup called a context after Playwright had already stopped. That original script, log, screenshots and exports are retained as attempt 1. The qualified run moves explicit browser closure inside Playwright's lifetime and exits successfully.

The Skill also receives three short instructions derived from the Atlas and Kanso operating work: compose partially populated states, use loaded native data to distinguish known-empty detail from failure, and distinguish pending storage measurements from zero. Previous independent review scores stay attached to their original source.

## Publication follow-through

The original repository CI, Pages build and install smoke run on the committed source. After publication, repeat the three baseline audit commands with the unchanged auditor and record exact live fields and the release revision. The current public crawl and publication observations will be recorded alongside the baseline. Search positions and external AI citations require their own observed provider results.
