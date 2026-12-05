# Text enlargement helper follow-up

This is a builder follow-up to the sealed daily-cold-24 observation. The original review, scores, source snapshot, and failed helper observation remain unchanged.

## Shipped scope

Three source files form this focused correction:

- `skills/productive-ui/scripts/audit-page.mjs`
- `skills/productive-ui/scripts/text-enlargement.mjs`
- `skills/productive-ui/scripts/text-enlargement.test.mjs`

The CLI keeps its existing audit behavior and adds `--ready SELECTOR` and `--after-click SELECTOR`. It records full typography observations in JSON and SARIF. A real click that adds previously uncaptured elements produces `text-scale-unmeasured`, with the new elements' original/requested values explicitly unknown.

## Corrected behavior

The helper snapshots every HTMLElement, including HTML and HEAD, before changing any font. It requests exactly 2× the original computed font size and exactly 2× every originally numeric computed line height. It records original, requested, and actual values for every captured element, including appearance and webkitAppearance. A normal line height stays `normal`; its requested numeric value is null.

A constructed stylesheet applies the typography without changing native appearance or adding inline styles to authored editor content. This matters in the actual BlockNote editor: the first inline-style attempt triggered replacement of 42 editor nodes. That failed attempt, its source, and its original measurements remain in the manifest.

The observation API retains original element identity. Added and disconnected elements are listed after a real rerender. Newly created elements do not inherit invented original values. The caller preserves that observation, then can request a new complete snapshot of the current state. Re-snapshotting removes only the helper's own stylesheet and waits for the original typography to settle.

## API

```js
import {
  enlargeText,
  observeEnlargedText,
  restoreText,
} from "/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/text-enlargement.mjs";

const initial = await page.evaluate(enlargeText, 2);
await page.getByRole("button", { name: "章節", exact: true }).click();
const post = await page.evaluate(observeEnlargedText, "after-outline-open");
// Preserve post, including any newly created elements, before recapturing.
const currentState = await page.evaluate(enlargeText, 2);
await page.evaluate(restoreText);
```

The full result has `measurements`, `added`, `includesHTML`, completeness and stability flags, and mismatch counts. The explicitly reported numerical rounding tolerance is 0.001 px.

## Actual verification

| Observation | Result |
| --- | --- |
| Original helper on Kanso | HTML original 16 px, requested 32 px, actual 16 px; root was omitted |
| First inline-style correction | 42 original BlockNote nodes disconnected and 42 replacement nodes appeared; preserved as failed tooling attempt |
| Corrected helper on actual Kanso document | 509 original HTMLElements; HTML 16→32; 0 font, numeric line-height, or appearance mismatches |
| Actual outline button click | 12 newly created HTMLElements reported as unmeasured; captured elements remained accurate |
| Fresh snapshot of the expanded outline | 521 elements; 0 mismatches, 0 added/disconnected, complete |
| CLI on actual Kanso with `--ready .bn-editor --after-click 'button[aria-label="章節"]'` | Execution successful; initial complete; post-click reports 12 added elements; exit 2 from that finding |
| Focused executable regression | Exit 0; 16 initial elements, root 16→32 and 24→48 numeric line-height, nested 15→30, normal line-height explicitly null request, 0 appearance changes |
| Actual panel replacement in the focused regression | 3 added / 1 disconnected; incomplete until a new 18-element snapshot; restore returns HTML to 16 px |
| Authored editable content during regression | 0 inline-style mutations |

The subsequent Kanso title matrix uses this same helper on all five required viewports and records each captured element. Those product observations belong to the separate Kanso builder manifest.

## Transferable wording proposed for the skill

> Capture every HTMLElement, including the HTML root, before applying 200% text. Double each original computed font size and each originally numeric line height, preserve native appearance, and save original/requested/actual values. Record nonnumeric line heights explicitly. After an actual rerender, observe the same captured elements and list new or disconnected elements; preserve that observation before taking a fresh snapshot. Use a stylesheet that does not turn the measurement into an authored editor mutation.

No skill references or root indexes were edited by this follow-up.
