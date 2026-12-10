# Schedule networks: show the work that controls completion

Use this workflow for a client-facing project schedule with activity durations and dependencies, including requests to show which delays affect completion or to keep every equally critical route visible. Deliver an editable draw.io file and its actual native SVG/PNG export.

## Read the source

Read [Diagram import](diagram-import.md) and use the supplied draw.io source. Select its schedule page explicitly when the document has multiple pages. Preserve its original IDs, dependency endpoints, geometry, other pages, style fields and custom metadata.

Identify activities by their native `duration` property. In draw.io, select an activity and open **Edit Data** to enter or change that property. Use the same unit for the page, normally days. An `object` or `UserObject` wrapper keeps these properties editable in the native editor:

```xml
<object id="design" label="Design" duration="2.5" unit="days" owner="Mina">
  <mxCell parent="1" vertex="1"
    style="rounded=1;whiteSpace=wrap;html=0;fontSize=17;align=left;spacingLeft=18;">
    <mxGeometry x="40" y="240" width="240" height="148" as="geometry"/>
  </mxCell>
</object>
```

For a new schedule, author the source from the user's work items and dependencies with stable IDs. For an existing diagram whose durations are only written in labels, copy the supplied values into native duration properties once, retaining the original source. Connect activities with the original edge IDs. Set each dependency's `relation="FS"` and `lag="0"` properties; omitted properties use those same defaults. A nonzero lag or another relationship produces a concrete input error. Put unrelated annotations outside the set of activities with duration properties.

## Calculate and update the editable source

```sh
python3 <skill>/scripts/schedule-drawio.py project.drawio \
  --page id:schedule --output delivery/project.drawio \
  --report delivery/schedule.json
```

The helper reads the actual native XML through the existing draw.io adapter. It uses decimal arithmetic and a dependency topological order for the forward and backward passes, then enumerates every complete critical route. Durations may be zero or positive decimals. The page's `scheduleStart` property defaults to zero; `--start` writes an explicitly requested alternative.

Each activity receives visible and native ES, EF, LS, LF and TF values. Critical activities have a strong solid border and the word **Critical**; activities with float have a dashed border and their available float. A critical connector must join zero-float activities and have a predecessor finish equal to its successor start. Keep all such connectors visible, including parallel critical branches.

| Field | Meaning |
|---|---|
| ES / EF | Earliest start / earliest finish |
| LS / LF | Latest start / latest finish that preserve project completion |
| TF | Total float, in the page's duration unit |
| duration | The editable input used on every recalculation |
| scheduleTitle | The activity's retained name, used in regenerated labels |

The output keeps the same node/edge IDs, endpoints and geometry. It changes schedule labels, schedule properties and the border/connector presentation fields `html`, `strokeColor`, `strokeWidth` and `dashed`; other style tokens and metadata remain. A source with a dependency cycle reports its affected IDs.

## Export, edit and reopen

1. Open the calculated draw.io file with the official native consumer described in [Diagram import](diagram-import.md#render-review-and-retain-the-result). Export the selected page as SVG and PNG. Inspect the actual files at the client's publication width; keep every metric readable and inspect every critical branch.
2. Use the existing reader with `--review --rendered-svg` on the delivered source and native SVG. Check geometry, text bounds and edges, then inspect the rendered image for crossings, clipping and small text.
3. Select an activity in the native editor, change its **duration** through **Edit Data**, save a separate draw.io file and reopen it. Run the same helper on that saved file. Export the recomputed source with the same consumer.
4. Compare the reopened original IDs, dependencies, native geometry and retained custom fields. Confirm that visible metrics agree with the saved native properties and the JSON calculation. Confirm the newly critical or noncritical branches in the actual image.

Size activity boxes for the longest title and four metric lines before producing a new source. When preserving an existing layout, inspect the existing type and geometry together. Make any needed layout edit in the native source and retain it as an intentional layout change.

Present the finish, critical routes and the useful float alongside the delivered files. For a client page, use [the editorial exporter](diagram-import.md#deliver-for-the-actual-audience) to frame the native SVG with a concise title and caption. Keep the schedule's numeric calculation in the helper and the editable source as the next input.
