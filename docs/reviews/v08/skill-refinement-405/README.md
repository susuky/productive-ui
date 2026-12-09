# Skill405 — a shorter first pass and accurate active-state measurements

This update changes five existing files. The installed package remains **60 files**.

## Existing products begin with one actual task

The main entry now starts existing-product work with refinement.md. The first pass uses the complete current task and its desktop and phone frames, chooses the most valuable observed change, and opens further guidance when that decision needs it. Broad visual work still compares two actual compositions with identical content.

This addresses the selection burden reported in the fixed399 reviews. The original [401 assessment](../atlas-cold-401/phase2-verdict-sealed.md) and [400 assessment](../skill-cold-400/skill-adoption-sealed.md) remain unchanged. A separate fresh ordinary-brief execution receives the fixed405 package.

## Native modal background

The complete CUE workspace exposed a body-root audit finding on a control behind an open native modal. That control was in the implicitly inert document. The actual dialog controls were readable and operable; its scoped audit and independent axe result were clear.

The audit now follows the focused native modal and measures its content. It retains clipping checks inside that surface. The same actual CUE state changed from one background clipping finding to zero, while retaining seven active controls.

The [HTML standard](https://html.spec.whatwg.org/dev/interaction.html#modal-dialogs-and-inert-subtrees) defines the inert document outside the topmost modal.

- [Actual full-work before/after](../../../../evidence/v08/skill-refinement-405/cue-full-work-native-modal.json)
- [Existing real-browser regression results](../../../../evidence/v08/skill-refinement-405/regression/result.json): **13 passed, zero failed**, including genuinely clipped inner controls, a modeless dialog and native popover.
- [Original regression log](../../../../evidence/v08/skill-refinement-405/regression.log)

## Separate the enlargement pressures

The text helper adds directText: true using its existing temporary constructed stylesheet. The mode enlarges premeasured direct text and native-control fonts and numeric line heights while retaining the fonts of HTML, body and containers without direct text.

The full actual CUE workspace produced these observed states at 320px:

| Mode | HTML font | Body font | Cue heading |
|---|---:|---:|---:|
| Root included | 32px | 32px | 32px |
| Root excluded | 16px | 32px | 32px |
| Direct text and controls | 16px | 16px | 32px |

All three returned zero font, numeric-line-height or appearance mismatches. Native editing and Undo also worked in the direct-text editor. After restoring styles, the complete native workspace remained equal to its original **119,104-byte** input: 8 shows, 28 cues, 3 drafts and 106 history entries.

[Actual operated result](../../../../evidence/v08/skill-refinement-405/actual-full-work-result.json)

The guide records the actual layout-container dimensions for each pressure and keeps native browser zoom as its separately observed condition. Content can still make a region reflow.

## Source and replay

[Source patch](source.patch) preserves the five changed files against Skill399. The original audit and four other original files remain here. The frozen independent package is identified in [REVIEWER-START.md](REVIEWER-START.md).

Run the existing browser regression sequence from the repository root:

~~~sh
node docs/reviews/v08/skill-refinement-405/replay.mjs /path/to/owned/replay-output
~~~

The two changed JavaScript modules pass syntax checks. The original fixed399 package and every sealed review remain unchanged.

## Published delivery

[Observed CI, shipping branch, current public cases and complete replay](PUBLICATION.md).
