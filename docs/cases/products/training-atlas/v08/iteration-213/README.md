# Training Atlas — integration 213

Continue today's workout, apply a complete plan and reopen original media offline.

**Deployed frontend:** `index-D3Ba9NyV.js` · 2026-12-07T19:38:25.566985+00:00.
**Independent UI score:** not yet assigned for integration-213.

## What changed

- Bring Continue workout forward from y607.63 to y218.17 at 390 × 844 and retain the available health readings.
- Apply a plan with its complete exercises, planned sets, prescriptions and relationships.
- Restore original media for a fresh offline launch, then open and download it from the existing attachment controls.

## Matched views

The same original 91-record native workspace and Atlas theme at 1440 × 900 and 390 × 844. Original source PNGs are retained beside the final deployed build.

| Viewport | Before | After |
| --- | --- | --- |
| 1440 × 900 | [Before](before-desktop.png) | [After](after-desktop.png) |
| 390 × 844 | [Before](before-phone.png) | [After](after-phone.png) |

Images are exact copies of the original source PNGs. [Paired-view record](paired-views.json) maps each published image to its source.

## Operated result

- All 91 original native records survive restoration; applying the plan produces the expected 106-record workspace.
- All three original images open offline and download with their original complete bytes.
- Complete note editing, keyboard Undo/Redo, offline reload and reconnected reload pass on index-D3Ba9NyV.js.

**Kept:** Complete native records, full notes, original media, plan relationships, pending fields, user preferences and the selected Atlas theme.

## Exact implementation and evidence

- [Delivered Atlas213: implementation and exact results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/integration-213/ATLAS-DELIVERY.md)
- [Exact final implementation patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/integration-213/atlas-final-source.patch)
- [Complete final native replay](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-213/atlas-native-final/complete-native-proof.json)
- [Complete plan application](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-213/atlas-native-final/native/plan-application-complete.json)
- [Final matched home measurements](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-213/atlas-native-final/matched-home-metrics.json)
- [Actual deployment receipt](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-213/atlas-deployment/deployment.json)
- [Public browser verification](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-213/atlas-deployment/public-browser.json)
- [Builder decisions and original evidence](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-evolution-208/README.md)

## Earlier publication

[Original case, screenshots and recorded judgments](https://github.com/susuky/productive-ui/blob/main/docs/cases/products/training-atlas/v08/iteration-185/README.md). Historical views retain their existing labels, metadata and scores in the case selector.
