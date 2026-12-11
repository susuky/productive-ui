# Kanso — integration 222

Recognize the next note, keep writing offline and carry the complete workspace.

**Deployed frontend:** `index-DqXwWIqo.js` · 2026-12-07T21:00:08.207991+00:00.
**Independent UI score:** not yet assigned for integration-222.

## What changed

- Use two-line overview titles and distinct previews, with complete rows above the narrow-phone navigation.
- Make Save persist the current native editor state before immediate reload, using the existing pending draft store.
- Open ordinary notes offline with accurate state and show pending storage usage in the existing settings text.

## Matched views

The same original 10-note overview fixture at 1440 × 1000 and 390 × 844, captured after import notifications have cleared.

| Viewport | Before | After |
| --- | --- | --- |
| 1440 × 1000 | [Before](before-desktop.png) | [After](after-desktop.png) |
| 390 × 844 | [Before](before-phone.png) | [After](after-phone.png) |

Images are exact copies of the original source PNGs. [Paired-view record](paired-views.json) maps each published image to its source.

## Operated result

- Unobscured complete rows: 7 → 7 at 1440 × 1000, 4 → 6 at 390 × 844, and 2 → 4 at 320 × 700.
- A fresh offline launch opens the original 1000 × 700 image and downloads the original 309-byte CSV; complete transfers retain the unfinished draft and its original 86-byte attachment.
- The complete 12-note replay preserves the 1,821-character offline edit through immediate Save/reload and reconnection; independent restore and the next 1,948-character save pass.

**Kept:** Complete note titles and bodies, versions, notebook hierarchy, original attachments, unfinished capture text and its original 86-byte attachment.

## Exact implementation and evidence

- [Exact three-file integration222 source patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/integration-222/kanso-actual-source.patch)
- [Original six-file overview and offline-state patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-evolution-212/02-minimal-source.patch)
- [Current-source integration inputs](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-222/kanso/source-inputs.json)
- [Complete final native, cold and restore replay](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-222/kanso-native/complete-proof.json)
- [Settled matched capture measurements](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-222/kanso-native-clean/matched-home-metrics.json)
- [Actual deployment receipt](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-222/kanso-deployment/deployment.json)
- [Actual-service browser verification](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/integration-222/kanso-deployment/browser.json)
- [Save220 source diagnosis · dated builder report](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-save-220/README.md)
- [Original218 offline-save failure](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/kanso-spacing-218/native/complete-proof.json)
- [Original218 expected and reopened text](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/release-checks/kanso-spacing-218/offline-reload-diagnosis.json)

## Earlier publication

[Original case, screenshots and recorded judgments](https://github.com/susuky/productive-ui/blob/main/docs/cases/products/kanso/v08/iteration-165/README.md). Historical views retain their existing labels, metadata and scores in the case selector.
