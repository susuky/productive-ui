# captureDesign active-state reproduction — reviewer 345

## Observed result

The 342 `captureDesign` helper returned `status: complete`. Opening its generated HTML in a separate persistent Chrome profile, offline before the first navigation, preserved the complete textarea value and the dialog's coordinates. It lost the textarea's visible scroll position and the native modal state, including the painted backdrop.

This is a phase-two tool finding. The phase-one product score remains frozen at **94/100**. The 340 product existed before the 342 Skill snapshot.

## Minimal source and exact driver

- Source: [capture-repro.html](capture-repro.html)
- Driver: [repro-capture.mjs](repro-capture.mjs)
- Unmodified helper under review: [skill-342/scripts/capture-design.mjs](skill-342/scripts/capture-design.mjs)
- Full original prose: [input-prose.txt](../../../../../evidence/v08/novice-product-cold-345/phase2/capture-repro/input-prose.txt)
- The original prose includes a leading newline, paragraph breaks, accented characters and delivery requirements. It is preserved in full.

Run the fixture server from the own review directory:

```sh
python3 -m http.server 26763 --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-product-cold-345/phase2
```

In another terminal, run the recorded driver:

```sh
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-product-cold-345/phase2/repro-capture.mjs
```

The driver uses Chrome 159 at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Its profiles are private under `.artifacts/novice-product-cold-345/phase2/`. It opens the dialog by tapping the visible button, fills the full prose and uses the keyboard to reach the end. It captures that active state, creates a second context, sets it offline, and opens the emitted `screen.html`. Both contexts close in the driver's `finally` block. Stop the fixture server when finished.

## Native observations

| Field | Original live page | Offline emitted HTML |
|---|---:|---:|
| Viewport | 320 × 844 | 320 × 844 |
| Device pixel ratio | 1 | 1 |
| Visual viewport scale | 1 | 1 |
| Window scroll X / Y | 0 / 0 | 0 / 0 |
| Textarea scrollTop | **491** | **0** |
| Textarea scrollHeight | 604 | 604 |
| Textarea clientHeight | 110 | 110 |
| Textarea selectionStart / selectionEnd | **313 / 313** | **0 / 0** |
| Complete textarea value | Exact full original | Exact full original |
| Dialog open | true | true |
| Dialog matches `:modal` | **true** | **false** |
| Dialog rectangle X / Y / width / height | 18 / 289 / 284 / 266 | 18 / 289 / 284 / 266 |
| Computed `::backdrop` background | **rgba(0, 0, 0, 0.5)** | **rgba(0, 0, 0, 0)** |
| navigator.onLine | true | false |
| Capture reported status | complete | — |

Raw evidence is under `evidence/v08/novice-product-cold-345/phase2/capture-repro/`:

- `source-observation.json` and `output-observation.json`: every field above plus the complete original text.
- `comparison.json`: direct native-value comparisons.
- `capture/capture.json`: tool status and resource report.
- `capture/screen.png`: original active state, as captured by the tool.
- `offline-output.png`: the generated HTML after the first offline navigation.
- `capture/screen.html` and `capture/DESIGN.md`: actual delivered output.
- `input-prose.txt`: complete replay input.

The full workflow first exposed the same issue in `operated-capture/` and `tool-static-capture-offline.png`. This smaller reproduction keeps the failure while removing the larger preview.

## Original and emitted frames

### Original active page

![Original active modal, textarea at its final paragraph](../../../../../evidence/v08/novice-product-cold-345/phase2/capture-repro/capture/screen.png)

### Offline HTML output

![Offline HTML, missing dimmed backdrop and textarea returned to its start](../../../../../evidence/v08/novice-product-cold-345/phase2/capture-repro/offline-output.png)

## Diagnosis and acceptance criteria

The copied helper serializes computed element styles and form values. Its pseudo-element handling covers `::before` and `::after`; it does not preserve the native dialog top layer or `::backdrop`. An emitted `<dialog open>` appears at the recorded location but has ordinary nonmodal state. The helper also omits textarea scroll and selection state. These source observations explain the recorded rendering change.

A repaired capture should preserve the intended painted active state in the delivered artifact, including the currently visible paragraph and the modal background, or explicitly report the unsupported state in its result. Check the delivered HTML itself in an offline context at the recorded viewport. The full value, scroll position, geometry and painted frame should be inspected together.

No product or Skill code was changed during this review.

## Adoption impact

A user who sends an active editor to a design canvas expects the recipient to see the same editing context. Here the generated HTML shows another paragraph and changes the relationship between the modal and the background. A `complete` status gives the novice no cue that the delivered composition changed.

This finding lowers my confidence in using the 342 Skill as the only installed design workflow across capture and external design handoffs. I still adopt it as the primary Skill for everyday product work because the catalog, materialization, text measurement, rendered audit and source acceptance flows worked. For this capture path I retain an explicit recipient-view check and the original screenshot alongside the HTML. The reported loss has no effect on the frozen product score.
