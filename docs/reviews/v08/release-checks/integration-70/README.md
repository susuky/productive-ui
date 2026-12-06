# Release integration 70

## Published site and installation

Revision `a6c2497aa3779f3c62de63d417f1c54fdbe9726f` publishes the completed product improvements and independent reviews. [Pages](https://github.com/susuky/productive-ui/actions/runs/47641689599) and [install branch](https://github.com/susuky/productive-ui/actions/runs/47641689642) succeeded. The [live response record](../../../../../evidence/v08/release-integration-49/discoverability/public-pages-58.json) covers all 19 canonical pages. The [published skill observation](../../../../../evidence/v08/release-integration-70/install-branch.json) reads the six changed shipping files from the install branch.

Five report links referred to private working paths. The exact reviewed sources and finite completion log are now available at stable evidence paths; sealed UI verdicts and scores are unchanged. The preceding [publication record](../../../../../evidence/v08/release-integration-49/publication-58.json) retains the failed clean-checkout result and correction.

## Browser regression replay

The clean CI run found three obsolete test entry points after Stillwork's first-use composition changed: the form's Save label, an intentionally hidden duplicate New button, and the phone's native scene-picker summary. The [original failure](../../../../../evidence/v08/release-integration-70/stillwork-test/ci-original-failure.log) records 21 passing and 3 failed journeys.

The [test change](../../../../../evidence/v08/release-integration-70/verify-demo-update.patch) uses visible controls and retains complete native-value assertions. On both desktop and phone, it now creates the first document through the empty-state action, creates a second through the populated list action, reloads, and compares both complete saved records. No forced clicks or reduced value assertions were introduced.

The [replay](../../../../../evidence/v08/release-integration-70/stillwork-test/verification.log) passes all 24 journeys, including first-use conversation/reply/native restore, two document creations, storage failures, archive/Undo, mobile navigation, the public landing page, and responsive layouts. [Full measurements and checks](../../../../../evidence/v08/release-integration-70/stillwork-test/measurements.json).

## Search and AI discovery observations

The [same 12-page public crawl](../../../../../evidence/v08/release-integration-70/discoverability/public-audit.md) returns zero findings and reads the 19-route sitemap; its complete coverage and unvisited URLs remain in [the raw report](../../../../../evidence/v08/release-integration-70/discoverability/public-audit.json).

Five genuinely changed canonical URLs were submitted through the established [IndexNow workflow](https://github.com/susuky/productive-ui/actions/runs/47642081718). [Exact submitted URLs](../../../../../evidence/v08/release-integration-70/discoverability/indexnow-dispatch.json) and [provider response](../../../../../evidence/v08/release-integration-70/discoverability/indexnow/indexnow-response.json) are retained.

At 2026-12-06T11:05:21.995Z, the actual Google browser queries `productive-ui` and `productive ui skill`, English/Taiwan with personalization disabled, received traffic challenges. [Direct observation](../../../../../evidence/v08/release-integration-70/discoverability/google-observation.json) retains the requests and status. Organic positions remain unobserved and the first-result acceptance criterion remains unmet.

## Daily applications and working cases

Atlas67 and Kanso68 are integrated into their actual source trees and deployed as frontend updates. Atlas passes 90 affected tests, typecheck and build; 2,999 build files match the frozen candidate, with only the existing service-worker build time differing. Kanso retains the concurrent database-toolbar changes and serves its exact actual build from the existing container. The public Kanso entry is the established authentication gateway.

MANRI5 is integrated into its canonical application and passes full native import and offline browser restart. Stillwork39 restores document Redo, with 26 focused checks and six canonical native/offline checks. [Its replay and exact patch](../../stillwork-redo-74/README.md) retain the original failed behavior and harness attempts.

The gallery adds 15 same-data pairs, for 414 total. [Publication record](../../../../../evidence/v08/release-integration-70/case-publication.json), [Atlas deployment](../../../../../evidence/v08/release-integration-70/atlas67/deployment.json), [Kanso deployment](../../../../../evidence/v08/release-integration-70/kanso68/deployment.json).
