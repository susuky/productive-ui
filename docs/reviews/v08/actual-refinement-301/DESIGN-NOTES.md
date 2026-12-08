# Training Atlas 301 — design decisions

## Make the next set immediately readable

The tested baseline displayed large exercise cards with previous history expanded on desktop. The candidate gives each exercise a horizontal section: identity and image at the left, the current set table at the right. Previous load and repetitions remain next to the corresponding current inputs. The detailed history remains available from its existing disclosure.

The current weight, repetitions and RPE remain editable with their existing controls. The exercise image, exercise analysis, equipment context, plan prescription, set notes, set editing, rest timer, previous-set actions, additional sets and estimated one-repetition maximum remain available. The visible estimate label is shorter; the original formula and full accessible description remain in the disclosure.

The desktop route was chosen after rendered ledger prototypes. The original two-card arrangement and every intermediate prototype are retained in this directory and the evidence directory. The ledger made the relationship between previous and current sets easier to scan without reducing the actual working controls.

## Show a real workout on Today

The active workout now previews the actual exercises, exercise images, current weights, repetitions and recorded-set counts. Desktop uses the available width for the preview. The mobile preview is an existing disclosure alongside the primary continuation action. The full workout title remains the underlying value.

The duplicate workout entry above the continuation action was removed. Journal and period-record actions remain in the corresponding heading area. Their narrow-layout icons retain accessible names and usable targets.

## Preserve readable content at narrow widths

A long workout title can be expanded and collapsed with the keyboard. The complete workout note opens from the existing More menu on narrow screens. Notes keep their whitespace and full text. On desktop the direct notes action remains.

Text-only enlargement was measured by actually doubling computed text and input sizes, first with a fixed root size and then with a doubled root. An additional condition combines the doubled sizes with 1.5 line spacing, 0.12em letter spacing, 0.16em word spacing and 2em paragraph spacing. Browser zoom is a separate native Chrome setting.

The initial 320-pixel menu test revealed an actual off-screen note action: the menu was aligned to the right edge of a narrow, left-aligned action group. The final menu anchors to that group's left edge and is bounded by the viewport. The failed screenshot and operation remain in the evidence. A subsequent native click opened the entire original 1,433-character note.

## Reference study

- [Hevy](https://www.hevyapp.com/): its official logging image demonstrates a compact relationship between exercise identity, previous values, current weight/repetitions and completion. The candidate applies that relationship to Training Atlas's richer RPE, set-note and plan model.
- [Strong](https://www.strong.app/): official product information was read for workout logging, history and export context. A downloaded phone-template image did not provide useful visible comparison and was excluded from visual conclusions.

Third-party reference image files remain outside the public deliverable. The original app's exercise media, user-selected appearance and data supply the actual candidate visuals.

## Measurement scope

The paired captures begin from the same complete native input: 108 records, three original media items and one unfinished plan-form draft. The native import was allowed to finish, including device-local draft restoration, before either version was captured.

There are 26 conditions across Today and Workout: 1440×900, 390×844 and 320×568; normal, fixed-root text enlargement, root plus text enlargement, text spacing, and native Chrome 200% zoom. The browser-zoom viewport is 1440×1000 physical pixels and 720×500 CSS pixels with DPR 2.

The 26 after captures use the spacing-third build. The final menu-fourth build adds only the narrow opened-menu anchoring rule; the captured closed-menu layouts are unchanged. The opened-menu state is separately tested on menu-fourth. Both build outputs, the actual source changes and the failed menu state are retained.

The full geometry table includes conditions where the first weight input moved downward. A score or world-class verdict belongs to an independent review of the frozen candidate.
