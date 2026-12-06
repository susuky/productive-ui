# Integration 86 — working products, portable outputs and discoverability

This release connects the completed product refinements and independent reviews to the public examples, adds authored HTML/SVG diagram inspection and a working screen handoff, and integrates the latest Training Atlas frontend into the current application source.

## Delivered and checked

| Area | Result | Evidence |
|---|---|---|
| Public examples | Ten working-example entries; six complete cards visible in the matched 1440 × 960 composition | [Gallery study](../integration-80/verify-work-gallery.py), [actual observations](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-80/work-gallery/verification.json) |
| Product comparisons | Six product studies, 419 preserved before/after views; five newly added pairs | [Case update](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/case-update.json), [server-rendered check](static-case-render.json) |
| Canonical working examples | Stillwork 41, Bookshop 4 and MANRI 7, with native editing, full data transfer, and a whole-browser cold offline replay | [Canonical replay](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/canonical/replay-20261206T151353Z/RESULT.json) |
| Portable Bookshop 4 | Actual ZIP extracted and operated as a local file; complete native data retained through import, reload, export and cold offline reopening | [Package check](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/bookshop4-portable/verification.json) |
| Authored diagrams | Five real-browser HTML/SVG cases plus eleven existing diagram-source checks passed | [Adapter report](editorial-adapter.md), [browser test log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/editorial-tests-final.log) |
| Screen handoff | Controlled React Native component, actual browser harness, complete native records, local-file offline use, source capture and a rendered 16-second Remotion video | [Working handoff and downloads](../../screen-handoff-86/index.html), [execution record](../../screen-handoff-86/execution.json) |
| Discoverability | 21 sitemap pages passed the title, description, canonical, Open Graph and rendered-layout checks | [Actual 21-page check](../../../../discoverability/release86/render-checks.json) |
| Training Atlas actual integration | Ten frontend files integrated with concurrent sign-in/session/logout work preserved; one existing test file adapted; typecheck, 64 affected tests and Vite build passed | [Exact integration](atlas85-actual-integration.patch), [anchor lifecycle fix](atlas85-anchor-effect.patch), [actual checks](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/atlas85/actual-checks.json) |

The screen handoff ran in the browser and local-file environments listed in its execution record. Native iOS/Android execution and remote Stitch operations are recorded as unexecuted.

## Independent assessments retained as given

Each reviewer fixed its own rubric before viewing the implementation and skill materials. These are the latest completed assessments of the listed frozen builds; they are not new scores for the subsequent candidates.

| Frozen product | Reviewer | Score / 100 | Would use daily | World-class under that review's rule |
|---|---|---:|---|---|
| Training Atlas 78, integrated actual build | [Cold 82](../../atlas-cold-82/) | 95 | Yes | Yes |
| Kanso 77, integrated actual build | [Cold 83](../../kanso-cold-83/) | 89 | Yes | No |
| Stillwork 41 | [Cold 88](../../ordinary-cold-88/) | 86 | Yes | No |
| Bookshop 4 | [Cold 88](../../ordinary-cold-88/) | 92.5 | Yes | No |
| MANRI 7 | [Cold 88](../../ordinary-cold-88/) | 92 | Yes | No |

The completed reviews support Productive UI as a default product workflow and identify specialist skills they would retain. Their original answers to replacing all nine skills remain unchanged. The Atlas 85 integration, Kanso 89 candidate and subsequent ordinary-product candidates receive separate reviews after their actual evidence is complete.

## A real failure now detected by the portable audit

Cold 88 observed a Document actions menu extending past the left edge of a 320 × 568 screen at true 2× text. The document itself remained exactly 320 px wide. The New, linked-conversation, delete, export and import controls began at −37 px; Insert heading began at −29 px.

The portable audit now reports `popup-control-outside-viewport` for the seven clipped controls. It checks visible controls in open details, dialogs, menus and popovers. Normal-size controls and closed disclosures do not produce the finding.

- [Original reviewer reproduction](verify-popup-audit-exact88.py)
- [Fixed-root reproduction using the skill's own enlargement helper](verify-popup-audit-fixedroot.py)
- [Actual control findings, original and updated audits, and full enlargement measurements](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/popup-audit-svg/verification.json)

The enlargement helper now covers SVG Elements as well as HTML Elements. It captures all original computed sizes together, uses a constructed stylesheet to avoid altering authored editor DOM, retains native appearances, and verifies font and numeric line-height changes. The regression includes SVG text and a case-sensitive `linearGradient` element.

Earlier reproduction attempts, their screenshots and logs are retained. The matched successful reproduction explicitly fixes the HTML root at 16 px and zoom 1, then doubles every nonroot Element. Root size is part of the recorded protocol.

## Training Atlas integration

The candidate's App change was a single nutrition coach anchor. The current application also contained concurrent signed-out/session/logout changes; three-way merging retained that work. The other nine candidate frontend paths matched their captured preimages.

The current affected test already contained part of the builder's test adaptation. The initial patch attempt stopped before any source mutation. The integration applied the remaining assertions to the current test.

The first actual test run then exposed a layout-effect setup reading `window.matchMedia` before a page container existed. The effect now clears its anchor and returns until the container is present. The original 54-pass/10-fail output is retained in [affected-tests-before-anchor.log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/atlas85/affected-tests-before-anchor.log). The final actual-source run passes all 64 tests.

The frozen integrated build is `.artifacts/atlas-evolution-85/dist-integrated-actual`, with entry `/assets/index-fbGpad9d.js`. It is the input to the next independent UI review. No actual application git staging or commits, backend changes, database changes or configuration changes were performed by this integration.

## Search observations

The published infrastructure adds crawlable examples, canonical metadata, structured data, a sitemap and LLM-readable entry links. Search ranking remains recorded from actual engine observations.

The latest recorded Google request for the unquoted `productive-ui` query returned a 429 verification page. Its organic-rank field remains empty; the first-organic-result acceptance item is open. [Actual Google observation](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-80/google-windows-observation.json).

## Reproduction and source notices

The changed product scopes, original inputs, complete native exports and failed attempts remain in the corresponding iteration and review folders. Source extraction for the nine comparison repositories includes their upstream license notices in [upstream-notices/index.json](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/upstream-notices/index.json).

The skill's authored-diagram browser tests are included in the existing `npm run test:diagram` command. The open-menu regression is part of the existing measurement checks, and the SVG enlargement case is part of the existing audit test command.
