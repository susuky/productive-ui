# Frontend and measurement integration 28

Training Atlas 25 is deployed with its five verified frontend source changes. Its [builder record](../daily-cold-24-followup/atlas-builder-result.md) retains the original rejected download, actual native archives, complete 1,321-record restore comparison, eight regression starts, eleven successful distinct scenarios, final ten-case layout matrix and public Chrome asset responses. The original cold-review score remains attached to Atlas 24.

## Margin: native dialog lifecycle

The original [Check failure](https://github.com/susuky/productive-ui/actions/runs/47559466932) timed out during keyboard Undo after reopening book details. The app and consumer source were unchanged between the preceding successful revision and this run.

An unchanged isolated consumer run passed all nine original checks. Twelve focused replays also passed. The original failure and all follow-ups are retained. A separate deterministic native-event probe then reproduced a real lifecycle issue: closing and reopening the same dialog within an event task queues the original close event after the dialog is open again. The old handler moved the Undo toast outside the active modal, which blocked the user's click. The new close handler returns while the dialog is already open; the native Undo action then restores the original list.

The source change is one early return in the existing close handler. The existing consumer now reproduces the native close/reopen event, activates Undo with the keyboard and verifies the restored entry after reload. All original checks remain.

The follow-up also found audits that reported zero text and zero controls during the dialog's 180 ms entry animation. The consumer now waits for the target's existing animation to finish and requires actual observed text and controls. The final run passes all ten checks and all sixteen measured states contain real observations. Original zero-observation results remain beside the corrected run.

[Full source changes, actual before/after screens and consumer records](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-integration-27/margin-undo).

## Text enlargement

The [measurement handoff](../daily-cold-24-followup/kanso-text-enlargement-handoff.md) publishes the reusable helper and its CLI integration. It measures every HTMLElement, including HTML, and retains original, requested and actual font sizes and numeric line heights. It also records unchanged native appearance, newly inserted nodes and disconnected nodes after application rendering.

Atlas's final matrix records 4,065 measurements across fifteen complete observations, with zero font or numeric-line-height mismatches, native-appearance changes, disconnected nodes or newly unmeasured nodes. The helper's first inline-style attempt and its observed editor mutation remain attached; the delivered implementation uses a constructed stylesheet.

## Matched case publication

The Atlas case viewer adds twenty actual before/after pairs: title and compact check-in view, each at five viewport sizes and normal or individually enlarged text. All previous case views remain available. The full catalogue now contains 209 views. The static rendering process retains complete readable case content and full-size image links.

## Search observation

At 2026-12-05T19:26:02.574191Z, actual Chrome opened the unquoted Google query productive-ui with hl=zh-TW, gl=tw and pws=0. Google returned a traffic-verification page; no organic ranking was observed. The requested first-organic-result criterion remains unmet. [Observation](../../../discoverability/published/google-ui-followup-20261205-27.json).
