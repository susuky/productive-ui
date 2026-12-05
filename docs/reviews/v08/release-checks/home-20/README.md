# Home20 — install from the first view and keep the document readable
The phone header now contains the Install action. It copies the existing full command while the product image retains its first-view position. The heading uses short whole words when text is enlarged. Standalone Stillwork links preserve the existing module navigation.

Stillwork uses native content-sized text fields within one document scrolling area. Long titles and prose retain their complete content, with the existing Save and formatting actions kept outside that area. Outline navigation positions the real text selection at the requested heading.

## Actual comparison
| Same authored work and viewport | Before | After |
|---|---:|---:|
| Phone install control,390×480 |y600.64|y12;44px high|
|320px,2× home document width|338px|320px|
|320px,2× editor document width|344px|320px|
|390px title, client/scroll height|134/176px|176/176px|
|390px prose, client/scroll height|140/1595px|1595/1595px|

The final matrix contains twelve screens at1440×1000,390×480 and320×568, at normal and actual doubled text sizes. Each has a matched original-source screen and identical authored data. All 821 final enlarged font samples and all 411 numeric line-height samples are exactly twice their originals. The remaining line-height values are CSS `normal`, recorded separately.

## Actual operations
Typed at the end of the long document with the keyboard, used visible Undo, selected a real outline heading, saved and reloaded, and visited Inbox and Analytics before returning. Repeated typing, Save and Undo at320px with34px body text and61.2px line height. Both layouts preserved the complete note; final browser storage equals the original authored storage. The actual copied installation command is recorded in verification.json.

The raw folder retains prototype overflow, stale-page capture, the locator timeout and the root21 process-limit observation. Source patches, exact snapshots and the final browser measurements are separate from the frozen independent review.

[Verification](verification.json) · [Provenance](provenance.json) · [Patch](source.patch) · [Raw evidence](https://github.com/susuky/productive-ui/tree/main/evidence/v08/home-repairs-20)

The textarea sizing follows [Chrome's current form-control guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/forms/form-fields-automatically-fit-contents). No new product score is assigned here.
