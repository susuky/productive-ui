# Editable schedule networks — native replay 235

The shipping Skill now routes project schedules to a duration/dependency workflow and an executable `schedule-drawio.py` helper. The helper computes ES, EF, LS, LF, total float and every complete critical path from the editable draw.io source, then updates the same native activity and dependency IDs.

## Result

The final [attempt-4 verification](../../../../evidence/v08/schedule-native-235/attempt-4/verification.json) passed the complete calculation, native edit, reopen and export workflow.

| Observation | Original schedule | After native edit |
|---|---|---|
| Project duration | 6 days | 6 days |
| Critical routes | A → B → D; A → C → D | A → B → D; A → C → D; A → E → D |
| Activity E duration | 2 days | 3 days |
| Activity E total float | 1 day | 0 days |
| Native activities / dependencies | 5 / 6 | Same IDs and endpoints |
| Other page, document metadata and custom fields | Retained | Retained |

An independent exhaustive enumeration uses rational arithmetic to derive every source-to-sink path. It agrees with the helper's decimal forward/backward calculation, including the separate 0.1 + 0.2 + 0.3 = 0.6 case. Every visible ES/EF/LS/LF/TF label agrees with the native saved properties and independent expected result.

## Actual native consumer

The replay uses the official draw.io 32.8.0 `Graph` and `mxCodec` implementation. A small native property bridge lets a user select an actual activity, edit its duration and save the complete native document. The saved file becomes the next calculation input. SVGs come from `Graph.getSvg`; Chrome renders their standalone PNGs and the existing editorial exporter creates the client page.

- [Original client figure](../../../../evidence/v08/schedule-native-235/attempt-4/two-critical/client/figure.png)
- [Recalculated client figure](../../../../evidence/v08/schedule-native-235/attempt-4/three-critical/client/figure.png)
- [Original editable result](../../../../evidence/v08/schedule-native-235/attempt-4/two-critical.drawio)
- [Recalculated editable result](../../../../evidence/v08/schedule-native-235/attempt-4/three-critical.drawio)
- [Saved native edit](../../../../evidence/v08/schedule-native-235/attempt-4/two-critical/edited.drawio)

Both exports measure every activity bound and all six native edge routes. They report no findings in those measured checks. Root separately viewed the real client and native images: the labels remain legible, critical branches are visible, and the floated branch uses a different line style as well as color. Final copy uses `1 day` for a single day.

## Retained iterations

Attempt 1 exposed a consumer setup error: using the complete multi-page XML document as the codec owner resolved page-local IDs across pages and left only the root cell. Attempt 2 records both decoding methods with the official implementation. Decoding the selected model in its own XML document retains all 13 native cells; saving still replaces only that model's root inside the complete original file. Attempt 3 passed the full native workflow. Attempt 4 repeats it with the final singular-unit label.

The original failure, diagnostic, successful source versions, commands, native files and renders remain in their separate attempt directories. The helper source for attempt 3 is retained alongside that attempt.

## Reproduce

The exact executed runner and native bridge are in [reproduction](reproduction/). Copy them into `.artifacts/schedule-native-235/` to retain their recorded relative layout, provide the official draw.io 32.8.0 asset directory used by the existing diagram adapter, and run:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 .artifacts/schedule-native-235/runner-attempt-4.py \
  --script skills/productive-ui/scripts/schedule-drawio.py \
  --drawio-dir .artifacts/diagram-adapters-29/tools/drawio-32.8.0
```

The recorded runner writes to the attempt-4 paths. Use a separate checkout for a new reproduction so the published observation files remain available for comparison. The input fixture is `evidence/v08/schedule-native-235/input.drawio`.
