# Release 221 — Atlas 213, Kanso 222 and discoverability 0.2

**Training Atlas and the current Kanso application have received the verified changes. AI Discoverability 0.2 is published.** Delivery observations below are from December 7, 2026 UTC.

| Product | Delivered version | Actual delivery evidence |
| --- | --- | --- |
| Training Atlas | index-D3Ba9NyV.js / index-B83IU1OG.css | [Public application](https://app.training-atlas.workers.dev/) · [Deployment](../../../../../evidence/v08/release-checks/integration-213/atlas-deployment/deployment.json) · [Public browser](../../../../../evidence/v08/release-checks/integration-213/atlas-deployment/public-browser.json) |
| Kanso | index-DqXwWIqo.js, integration 222 | [Actual application receipt](../../../../../evidence/v08/release-checks/integration-222/kanso-deployment/deployment.json) · [Browser observation](../../../../../evidence/v08/release-checks/integration-222/kanso-deployment/browser.json) |
| AI Discoverability | Auditor 0.2, commit [2d31b856](https://github.com/susuky/ai-discoverability/commit/2d31b856563c58bf681a560d443d1f0391acfda8) | [Integrated change and executed checks](https://github.com/susuky/ai-discoverability/blob/2d31b856563c58bf681a560d443d1f0391acfda8/docs/reviews/discoverability-cold-219/INTEGRATION.md) |

## Training Atlas: reach the workout sooner

The current workout and its primary action lead the daily page. Empty health sections release opening-screen space; partially populated health retains its available readings.

| Matched viewport | Continue-workout button y: before → delivered |
| --- | --- |
| 1440 × 900 | 753.36 → 279.38 px |
| 390 × 844 | 607.63 → 218.17 px |
| 320 × 700 | 616.98 → 218.17 px |

The final native replay restored all 91 original records, retained the complete 1,348-character note through offline save/reload and reconnection, opened and downloaded all three original images after a cold offline launch, and applied the original plan to the expected 106-record workspace. Complete plan operations, prescriptions and relationships were checked.

The deployed response and browser loaded the final JS/CSS entry without a page error. The recorded descendant-text enlargement run is labeled text enlargement; the independent review has its own genuine Chrome 200% zoom criterion.

[Atlas delivery report](../integration-213/ATLAS-DELIVERY.md) · [Final native proof](../../../../../evidence/v08/release-checks/integration-213/atlas-native-final/complete-native-proof.json) · [Matched measurements](../../../../../evidence/v08/release-checks/integration-213/atlas-native-final/matched-home-metrics.json)

## Kanso: complete immediate saves and more usable phone rows

Integration 222 changes three source files: App.tsx, collab.ts and knowledge-desk.css. Explicit save captures the current native collaboration state in the existing pending store before asynchronous persistence, then completes and acknowledges the save. The layout adjustment exposes more complete notes on narrow screens.

| Matched viewport | Fully visible, unobscured rows: before → delivered |
| --- | --- |
| 1440 × 1000 | 7 → 7 |
| 390 × 844 | 4 → 6 |
| 320 × 700 | 2 → 4 |

These counts come from the final settled pair with the same original native workspace. Each document width equals its viewport width. [Final matched measurements](../../../../../evidence/v08/release-checks/integration-222/kanso-native-clean/matched-home-metrics.json)

The final replay preserved the complete **1,821-character** offline follow-up through the original immediate Control+S → reload sequence and reconnection. After independent restoration, the next save retained **1,948 characters**, with the unfinished draft exact. The whole browser and owned server closed before the cold-offline stage; the original image opened and the downloaded 309-byte CSV equaled its original. [Complete final native proof](../../../../../evidence/v08/release-checks/integration-222/kanso-native/complete-proof.json)

Initial import records six added fields on notes[11]: icon, list_created_at, parentPageId, parent_page_id, position and trashed_by_parent. Their exact values are qualified against the [native server hydration record](../../../../../evidence/v08/release-checks/integration-222/kanso-native/01-import-explicit-server-hydration.json). Attachment storage paths, export time and source-origin relocation remain visible in the [complete initial comparison](../../../../../evidence/v08/release-checks/integration-222/kanso-native/01-import-complete-workspace-differences.json). The [complete continuity comparison](../../../../../evidence/v08/release-checks/integration-222/kanso-native/complete-unrelated-work-continuity.json), from initial import through the final restored save, preserves all 10 untouched notes and 14 complete top-level fields, including notebooks, links, aliases, settings, courses, personal tasks and capture drafts. All 18 original versions retain their order; all 10 original attachments retain their complete bytes, with attachment metadata equal apart from physical restore paths.

### Original failures and intermediate versions remain attributable

| Record | Actual result |
| --- | --- |
| [218 native replay](../../../../../evidence/v08/release-checks/kanso-spacing-218/native/complete-proof.json) | Failed: reopening retained 1,815 of 1,821 characters; final “ssion.” was missing. |
| [218 save-state probe](../../../../../evidence/v08/release-checks/kanso-spacing-218/save220-state-probe.json) | Separate probe retained 1,913 of 1,916 characters after reload. DOM and ProseMirror already contained the complete ending before unload. |
| [220 save correction](../../kanso-save-220/README.md) / [runtime proof](../../../../../evidence/v08/kanso-save-220/native/complete-proof.json) | Complete replay passed on index-CqqIenyq.js. |
| [221 candidate replay](../../../../../evidence/v08/release-checks/integration-221/kanso-native/complete-proof.json) | Complete replay passed on index-Bsj9EiKp.js; [settled rows](../../../../../evidence/v08/release-checks/integration-221/kanso-native-clean/matched-home-metrics.json) were 7/4/2 → 7/6/4. |
| [221 deployment attempt](../../../../../evidence/v08/release-checks/integration-221/kanso-deploy-root.log) | Stopped before writes because public/sw.js had changed concurrently. |
| [222 actual deployment](../../../../../evidence/v08/release-checks/integration-222/kanso-deployment/deployment.json) | Complete. The refreshed capture contains 427 files, with 3 changed source files and 11 concurrent paths preserved. |

At 21:00 UTC, the actual Kanso endpoint returned HTTP 200 and loaded index-DqXwWIqo.js. The browser recorded exactEntriesLoaded=true, pageErrors=[] and observedDataWriteRequests=[]. The deployment retained the existing backend service and process.

## Public discoverability: maintained entries and corrected diagnostics

Productive UI commit [19b43c58](https://github.com/susuky/productive-ui/commit/19b43c5831fc40f641de760b7a85590944c31e90) publishes 23 maintained entries. The [qualified public verification](../../../../../evidence/v08/release-checks/integration-213/seo-live-qualified/verification.json) records successful responses, canonical metadata, index directives and exact public HTML for the changed entries.

| Entry | Original → published | Paired evidence |
| --- | --- | --- |
| Frame Studio | HTTP 200 with noindex and missing metadata → indexable, matching canonical and description | [Before](../../../../../evidence/v08/release-checks/integration-213/seo-before/frame.json) · [After](../../../../../evidence/v08/release-checks/integration-213/seo-after/frame.json) |
| Selected stable Morrow route | HTTP 404 → HTTP 200 with matching metadata | [Before](../../../../../evidence/v08/release-checks/integration-213/seo-before/morrow.json) · [After](../../../../../evidence/v08/release-checks/integration-213/seo-after/morrow.json) |
| Work gallery | Maintains its indexable response; Morrow link moves from the working refinement-4 route to the stable route | [Before](../../../../../evidence/v08/release-checks/integration-213/seo-before/work.json) · [After](../../../../../evidence/v08/release-checks/integration-213/seo-after/work.json) |

AI Discoverability 0.2 now combines HTTP Link and valid HTML head canonical targets, exposes conflicting targets and excludes body/template declarations. The frozen 0.1 versus shipping 0.2 comparison passes **13/13 cases**; the complete suite passes **20 test methods**, including those 13 subcases. Original publication213 measurements retain their 0.1 auditor.

The [last completed Google observation](https://github.com/susuky/ai-discoverability/blob/2d31b856563c58bf681a560d443d1f0391acfda8/examples/productive-ui/google-browser-observation.json) has the owned targets absent from the first eight observed ordinary organic results. That observation is unchanged by this release. Provider indexing and AI answer citations remain unobserved.

## Independent acceptance

The user's all-100 target remains open. Independent grading of the final Atlas and Kanso versions is pending with reviewer 215. The five ordinary-use candidates from implementation iteration 214 receive a fresh independent review after promotion. Earlier scores remain attached to their original source versions.
