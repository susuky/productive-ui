# Integration 181 — frozen 179 public entries and Book 14 portable

Stillwork 51 is integrated at `docs/demo/`; Book 14 is the current bookshop study and gallery entry. The already completed MANRI 17 canonical integration is retained following the owner's explicit follow-up. The MANRI gallery image remains version 16 while separate version 18 addresses the newly reported free-text limits.

## Entries and review ownership

| Product | Frozen source | Public entry at this freeze | Review status |
| --- | --- | --- | --- |
| Stillwork | `docs/studies/stillwork/refinement-51/demo/index.html` | `docs/demo/index.html` | Cold 180 underway for 51 |
| Bookshop | `docs/studies/plain-brief-bookshop/refinement-14/index.html` | Bookshop study and work gallery point to 14 | Cold 180 underway for 14 |
| MANRI | `docs/studies/plain-brief-photography/refinement-17/index.html` | Canonical 17 retained; gallery image 16 retained | Cold 180 independently reviews 17; separate 18 follows |

Sealed cold 172 scores belong exclusively to Stillwork 50 (97.5), Book 13 (97), and MANRI 16 (98.5). No scores were added or changed here. Frozen versions 51/14/17 and all earlier versions remain byte-for-byte unchanged.

## Source integration

The current canonical files were compared individually with integration 173's recorded postimages before updates. Sixteen files were considered; eight changed. Canonical font, style, and media depths were adapted, cache namespaces advanced, and existing document metadata, owner configuration, and photo credits preserved. Canonical MANRI's native photo URL function was corrected to resolve its actual `assets/` directory; all eight original JPEGs loaded with their original full bytes.

See [manifest](manifest.md), [canonical patch](canonical-source.patch), [public entry patch](public-entry.patch), and [combined minimal patch](changes.patch). Implementation scripts and complete preimages/postimages accompany this report.

## Book 14 portable

Package: `docs/studies/plain-brief-bookshop/packages/bookshop-refinement-14-offline.zip` (568,592 bytes, 13 files). Extract and open `index.html` directly. Shared styles, catalog, font and its license, owner configuration, native application, and credits are bundled at one relative depth. The old Book 13 ZIP (567,633 bytes) and its study links remain intact.

Three distinct whole Chrome processes opened from `about:blank` with offline mode established before their first `file://` navigation. The first imported the full original cold-172 native fixture through its visible import control. The whole browser was closed; a new Chrome process reopened the same profile offline and retained every saved and pending field. A third Chrome process used a genuinely blank profile and imported the resulting native export.

Every native JSON object and value matched the full 11,019-byte original. Only the naturally regenerated `exportedAt` differed; replacing that field alone made each entire export byte-identical. Nine complete cover SVGs, the 728-byte receipt, all saved and pending book fields, cart item order/quantities/contact/date/notes, and the reservation plus complete pending record draft were compared. The saved description has 584 characters and its pending draft has 599; the full pending reservation note has 145 characters.

Evidence: `evidence/v08/release-checks/integration-181/bookshop14-portable/verification.json`, browser lifecycle, raw exports, whole field UI values, original receipts and screenshots. All three Chrome process IDs (3109896, 3110124, 3110310) were confirmed gone after closure.

## Canonical native evidence

The full original cold-172 Stillwork fixture was imported through the native control and reexported: all 13,385 bytes match after the sole natural export timestamp substitution. The original full pending document remains intact; desktop text measure is 594 px at 18 px type.

The full original MANRI fixture was imported and reexported byte-identically (2,511 bytes), with all fourteen rendered image metadata records and eight original JPEG files matching. This checks the canonical relative-path adaptation. The independently discovered 17 free-text limits are located in [the read-only audit](manri-free-text-limits-readonly.md) and assigned to separate version 18.

Evidence: `evidence/v08/release-checks/integration-181/canonical-native/verification.json`. No page errors occurred. Public gallery links were opened, the native Book 14 entry rendered, both Book 13 historical links remained, and the 390 px gallery did not overflow horizontally.

## Viewed screens and checks

[Screen view ledger](screen-view-ledger.md) records actual image inspection and representative-image selection. [Failure ledger](failure-ledger.md) retains orchestration and output-display failures. Syntax, local links, service-worker asset paths, and repository checks are recorded in `evidence/v08/release-checks/integration-181/checks.json`.

Source and native evidence are frozen before removal of this task's closed browser profiles and temporary package extraction. See [freeze](evidence-freeze.md) and [cleanup](cleanup.md).
