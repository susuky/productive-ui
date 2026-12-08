# Native existing-user update repair

The current public Bookshop, MANRI and Morrow app scripts respond with `Cache-Control: max-age=600`. Their cache-first service workers created a new named cache after a source update, but ordinary precache requests reused still-fresh old HTTP responses. Native Chromium reproduced the problem in all three products: the new worker controlled the page while the old application source continued to execute.

## Exact repair and observed behavior

The existing precache list now requests its files with `new Request(url, {cache: "reload"})` during installation. Each product's existing cache name receives its next version suffix. No new dependency, background polling or secondary state layer is introduced.

| Product | Before | After | Complete original work |
|---|---|---|---|
| Bookshop | New267 worker; old246 app still executes; management says 新增書目 | Current267 app executes; management says 接續新書草稿 | Nine books, two reservations, complete cover and unfinished new-book draft |
| MANRI | New267 worker; old254 app executes | Current267 app executes, also after offline reload | Two inquiries, references, follow-up history and pending edit |
| Morrow | New265 worker; old254 app executes | Current265 app executes, also after offline reload | Six jobs, all six original artwork strings and pending production note |

Bookshop's separate complete replay also reopens the repaired product offline. It retains every field of the original native input. Screenshots are unchanged native captures.

## Reproduce

From the repository root, run the retained Node scripts with the installed Playwright dependency:

- `probe-cache-upgrade.mjs`: original Bookshop reproduction, update and exact repair.
- `probe-book-upgrade-offline.mjs`: separate complete Bookshop replay through offline reload.
- `probe-cache-upgrade-remaining.mjs`: original MANRI and Morrow upgrades, exact repairs and offline reloads.

They serve frozen or exact source preimages on owned loopback ports25494/25495. App files use the observed public cache policy; the worker entry is revalidated. Each product imports its complete original JSON through native controls. The same browser receives the published update, then the repaired update. The retained response bodies are directly compared with original and current source text. Business records are read without changing browser storage and compared with the full native input.

The original inputs and frozen source remain in the earlier267/265 evidence. All three repaired workers were integrated only after their canonical preimages matched committed273 source. The observed repaired files are copied directly into the canonical product entries.

## Evidence

- [Three native comparisons](cache-upgrade/)
- [Public response headers](../../../../../evidence/v08/release-checks/integration-275/published-cache-headers.json)
- [Original Bookshop run](../../../../../evidence/v08/release-checks/integration-275/cache-upgrade/results.json)
- [Bookshop complete offline replay](../../../../../evidence/v08/release-checks/integration-275/cache-upgrade-book-offline/results.json)
- [MANRI and Morrow native results](../../../../../evidence/v08/release-checks/integration-275/cache-upgrade-remaining/results.json)
- [Exact integration sources](../../../../../evidence/v08/release-checks/integration-275/cache-integration.json)
- [Source patch](cache-upgrade.patch)

The earlier267/265 application snapshots and271 independent scores remain unchanged. This release repairs delivery of their existing improvements to a previously used browser.
