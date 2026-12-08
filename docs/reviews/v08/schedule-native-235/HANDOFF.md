# Schedule native workflow — review handoff

## Implemented source

The source candidate adds one portable calculation helper and one focused recipe. It extends the existing draw.io reader and routes ordinary schedule requests from the skill description, diagram decision table and diagram-import entry.

- `.artifacts/schedule-native-235/source.patch` — complete incremental patch for root integration.
- `.artifacts/schedule-native-235/overlay/skills/productive-ui/` — full candidate files.
- `evidence/v08/schedule-native-235/input.drawio` — original editable input, authored before calculation.

The original input has A/B/C/D/E IDs, all six dependencies, original positions and routed points, activity owners, custom client notes, document metadata and a second unrelated page. No computed timing values are present in that input.

## Run the candidate

From the Productive UI project root:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 .artifacts/schedule-native-235/runner.py
```

The runner writes only the schedule-native-235 evidence directory. It uses the existing project Playwright installation and the official draw.io 32.8.0 viewer bundle under `.artifacts/diagram-adapters-29/tools/drawio-32.8.0/`. It opens and closes its own Chromium process without a shared port or persistent service.

After integrating the source, replay the same workflow against the shipping helper:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 .artifacts/schedule-native-235/runner.py \
  --script skills/productive-ui/scripts/schedule-drawio.py
```


## What the replay does

1. Read the original draw.io source and calculate a separate editable file using Decimal arithmetic and a DAG topological order.
2. Derive expected values independently by enumerating every root-to-sink path with Fraction arithmetic.
3. Import the calculated source into the official draw.io Graph/mxCodec consumer. Export the actual SVG, produce a standalone browser PNG, serialize and reread the native model.
4. Select E in the visible activity selector, fill its Duration input with 3, and submit Save source. The form writes the duration property into the actual native graph model. Save that model as `edited.drawio`.
5. Run the same calculation helper on that saved native source; export, reread and compare again.
6. Check every visible ES/EF/LS/LF/TF value against the independently computed expectation and the saved native properties.
7. Compare IDs, dependency endpoints, original geometry, unaffected style tokens, custom metadata and the unrelated page through both native saves.
8. Run one exact-decimal case using 0.1/0.2/0.3 durations to establish the arithmetic contract.
9. Use the existing reader's native SVG geometry review and the existing editorial exporter for client images.

The native interaction evidence uses a small property form connected directly to the official Graph model. The client deliverable is a normal draw.io document with duration properties available through Edit Data.

## Expected deliverables after execution

| File | Purpose |
|---|---|
| `two-critical.drawio` and `two-critical.json` | Calculated editable source and numeric report |
| `two-critical/schedule.svg` / `schedule.png` | Actual native diagram exports |
| `two-critical/roundtrip.drawio` / `readback.json` | Native serialization and full native records |
| `two-critical/property-edit.png` / `edit.json` / `edited.drawio` | Duration input, native property change and saved next input |
| `three-critical.drawio` and matching `three-critical/` files | Recomputed native result after the actual saved edit |
| `two-critical/client/figure.png` and `three-critical/client/figure.png` | Client-ready image pages |
| `independent-expected.json` | Independent path-enumeration calculation |
| `verification.json` / `commands.json` | Actual outcomes, source preservation, geometry and command output |

## Review and integration

Inspect both native SVG/PNG exports and client images at normal size. The original geometry deliberately leaves each activity enough room for its title and four metric lines. Check the solid two-branch network and dashed E branch, then the three-branch network after the input edit.

Apply the patch to the canonical shipping source in root's integration step. Preserve other agents' simultaneous additions to the skill entry or reference shelf by integrating the narrow routing hunks. Run the project's required source checks after integration and use a fresh ordinary-language request to confirm that the shipped route activates this recipe.

The candidate was prepared with file read/write tools only. Execution and image inspection results belong in the final report after running the command above. Skill saving remains part of root's canonical source integration; this handoff does not modify staging, commits or installed personal skills.
