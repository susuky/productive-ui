# Evidence index · cold review 345

Public evidence root: `/home/nvidia/ping/productive-ui/evidence/v08/novice-product-cold-345`.

## Primary deliverables

- `review.md`: complete independent assessment and exact deductions.
- `score-frozen.json`: fixed 94/100 and three yes/no decisions.
- `rubric.md`, `first-view.md`: written before interaction.
- `candidate/`: all 22 allowed source and native-input files copied from the neutral entry.
- `inputs/`: complete new-work fixtures and original JPEG/TIFF/text files.
- `controller.mjs`, `zoom-extension/`: exact reviewer interaction driver and native browser-zoom mechanism.
- `replay.md`: lifecycle and replay instructions.

## Complete raw record

| Evidence | Contents |
|---|---|
| `actions.jsonl` | Timestamped exact UI/action code, including first failed attempt, later recovery and native comparisons |
| `results.jsonl` | Corresponding results, errors and stack traces |
| `console.jsonl` | Browser console and page errors |
| `network-failures.jsonl` | Actual browser request failures, including cold offline API requests |
| `setup.json` | Input copy paths and allocated port range |
| `initial-state-complete.json` | Complete initial state, without prose shortening |
| `initial-native-text-index.json` | Current and unique historical native text |
| `initial-preservation-comparison.json` | Existing orders/drafts/history/original-file preservation |
| `native-*.json` | Full exports before/after synchronization, shutdown and cold offline |
| `restore{1,2}-input.json` | Exact full UI-exported restore input |
| `restore{1,2}-empty-native.json` | Full native export from each truly blank workspace |
| `restore{1,2}-output-first.json` | First full UI export after each import |
| `restore{1,2}-comparison-first.json` | Complete-object equality, field checks, original metadata/order/bytes |
| `restore{1,2}-empty-proof.json` | No seed, no prior profile, zero server records/files |
| `between-restores-completed-native-state.json` | Complete new work produced between restores |
| `cold-zero-processes.json` | All 20 ports empty and owned processes absent before offline restart |
| `cleanup.json` | Final process and port verification, written after shutdown |

## Customer artifacts and original files

- `output/xu-rui-an-delivery.html` and `output/customer-originals/`: first real customer artifact and its downloaded originals.
- `recipient-original-byte-comparison.json`: all three original files equal.
- `output/xu-yan-ting-between-restores-delivery.html` and `output/between-originals/`: actual second customer artifact and four downloaded originals.
- `between-recipient-original-byte-comparison.json`: all four files equal.
- `output/cold-offline-original.jpg`, `cold-offline-original-download.json`: actual original download while server was stopped.

## Key screenshots

| Number / prefix | Observed state |
|---|---|
| 01 | Unmodified first desktop view |
| 02–07 | Empty intake, two independent drafts, reopened draft and saved multi-roll job |
| 08–10 | Payment, phone promise change and laptop draft rebase |
| 11–14 | History, undo and workspace menu |
| 17–18 | First failed rapid post-redo transition, retained on both devices |
| 19–23 | Paid/ready job, delivery confirmation, actual recipient view and phone roll navigation |
| 24–28 | Empty search, keyboard focus, active form and 320 px phone |
| 29–30 | Actual native Chrome zoom 200%, detail and active form |
| 31–36 | Before shutdown, first cold offline entry, both pending drafts and later synchronization |
| 37–39 | First blank workspace and restore |
| 40–42 | New job completed after restore and recipient artifact |
| 43–44 | Second blank phone workspace and restored job |
| `text-A-*`, `text-B-*` | Independent normal baselines, enlarged detail/forms and viewport screenshots |

Each numbered screenshot has a paired JSON containing complete rendered text, control values, font/line-height values, active element and geometry. Missing numbers 15/16 were never created because the first failed progress action stopped before those captures; 17/18 record that first failure.

The text200 matrix has 12 independent cases and per-element measurements. `native-browser-zoom200.json` records the browser's own zoom factor and viewport/DPR change.

Browser profiles, application runtime directories and traces are retained only under the private `.artifacts/novice-product-cold-345` directory. Public evidence includes the full inputs and outputs needed to inspect or reproduce the results.
