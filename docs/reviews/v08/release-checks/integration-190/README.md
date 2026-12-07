# Integration190 — deployed Training Atlas

## Result

The exact **index-KTQI4bNM.js / index-JJgYWSqE.css** frontend was deployed at **2026-12-07T13:02:29Z**. The public browser loaded both entries, returned HTTP200 and recorded no page errors. [Open Training Atlas](https://app.training-atlas.workers.dev/).

The deployment retains 24 concurrently changed source paths, including a clean three-way merge of App.tsx. The actual backend process, environment and configuration remain unchanged. Native tests used independent, owned accounts and runtimes. No actual app Git operation, database write or backend restart was performed.

## Operated proof

| Journey | Exact current-build result |
| --- | --- |
| Native export → empty-account restore → re-export | All86 record IDs/order/data/revisions/timestamps preserved; owner remaps enumerated |
| Original attachments | Both PNGs preserved in full:37,775 and34,982bytes |
| Unsubmitted plan | All83 form controls equal the complete original pending plan |
| Saved display preference | Europe/London restored |
| Whole-browser and runtime shutdown | Nine owned Chrome PIDs closed; owned runtime exited0; port24397 closed |
| Cold first navigation | New persistent Chrome began at about:blank already offline; first response200 from service worker |
| Cold native re-export | All86 records and both original media payloads equal the warm native export |
| Cold pending plan | All83 controls equal the complete original |
| Final cleanup | No remaining owned Chrome; runtime and port closed |
| Build and TypeScript | Both exited0 |

Primary evidence: [complete current native/cold result](../../../../../evidence/v08/release-checks/integration-190/native-current-cold/verification.json), [source integration](../../../../../evidence/v08/release-checks/integration-190/source-integration.json), [deployment](../../../../../evidence/v08/release-checks/integration-190/deployment/deployment.json), [public browser](../../../../../evidence/v08/release-checks/integration-190/deployment/public-browser.json).

## Changes and integration

[Evolution185](../../atlas-evolution-185/report.md) supplies ten scoped frontend changes: complete pending-plan/native offline restoration, immediately current preference backups, native blur commitment of recorded sets, keyboard Undo/Redo continuity, enlarged navigation/value layout, English catalog display/search and useful small-file units.

Integration190 observed a real backup failure after successful restore. The cache retained a File backed by a temporary OPFS file that had already been disposed. The correction owns the cached Blob bytes before disposing that file, consuming the existing bounded native chunks. The native schema, record format and existing backup store remain in use. See [exact cache-lifetime patch](opfs-cache-lifetime.patch).

Two deployment attempts stopped before any actual source/static writes because the user's current deployment had changed. The final bounded workflow captured the new source, preserved all unrelated changes, merged App.tsx, built, typechecked, ran the full native/cold replay and deployed that same artifact. [Replay workflow](build-verify-deploy-current.py) and [current deployment script](integrate-and-deploy-current190.py) retain the exact sequence.

## Version-specific visual and independent evidence

The three new [before/after cases](../../../../cases/products/training-atlas/v08/iteration-185/README.md) display the retained Cby baseline and frozen Dga evolution185 at1440×960,390×844 and320×568 with measured2× text. They preserve all469 prior view objects and add three pairs, bringing the catalog to472 views. Their version labels remain explicit.

[Cold189](../../atlas-cold-189/03-phase1-sealed-review.md) independently operated frozen **index-2_egHVDq.js**, sealing **87/100**, first impression88. Its three P2 findings concern completed-session attachment discovery, the long-note editor and backup while an offline mutation remains pending. That score remains attached to2_eg. The deployed KTQI build has the separate complete replay above.

## Catalogue and discoverability verification

The existing six-product browser check passes all472 views: image dimensions, Before/Compare/After, URL/reload state, every local evidence response, keyboard operation and1440/390/320 layouts. Raw HTML for the comparison and evidence pages exposes472, the exact87 and62.5 sealed scores and their primary citations with JavaScript disabled; desktop and phone remain within the viewport. The first catalogue check exposed two new external evidence URLs; changing only those links to the existing same-origin routes made the unchanged check pass. The original failing log remains.

## Retained original failures

The initial native selector mismatch, OPFS-backed cache failure, initial original-media path mistake, and both deployment preimage mismatches remain under this evidence directory and its process logs. The corrected runs preserve complete record/media comparisons. No failed run or old grade was replaced.

The public phone capture verifies the deployed sign-in entry. The full authenticated native journeys operate the exact deployed artifact in the independent runtime; no user's production data is used.

All runtime/build work kept root disk usage at68%, below the user's80% limit. Shared port19544 and its process remained in place.

## Current ordinary-product review and Morrow gallery

Cold 197 sealed Stillwork 52 / Book 16 / MANRI 19 at **91 / 95 / 94** before reading the Skill or nine official repositories. All pass daily acceptance; Book and MANRI pass its preregistered world-class gate. The specific remaining findings are preserved in the [sealed report](../../ordinary-cold-197/phase1-ui-sealed.md). Its [package judgment](../../ordinary-cold-197/phase2-skill-scope.md) accepts one daily UI/UX instruction entry for the operated web-product class, with primary tool routes used on demand.

Morrow refinement 3 is the eleventh working gallery entry. Its actual untouched default UI was captured at 1440 and 390 pixels and personally inspected. The [complete repair record](../../morrow-evolution-195/final-report.md) retains original SVG bytes, failed inputs, full native restoration and whole-browser cold replay. Refinement 1 keeps its sealed 62.5 score; refinement 3 has no new independent grade.

The current raw HTML exposes both new and historical scores with primary citations before JavaScript. Actual desktop/mobile browser checks confirm 11 gallery cards, matching structured data, search for Morrow and keyboard opening of the working product. All six views have no horizontal overflow. [Browser verification](../../../../../evidence/v08/release-checks/integration-190/public197/browser/verification.json) retains the actual observations and screenshots. Root personally opened compare at390 and work at1440.
