# Assembly records

The drawing office sends one axial stack per JSON file, like `cover.json`. The shop uses a positive gap for clearance, zero for just touching and a negative gap for interference.

| Field | Meaning |
| --- | --- |
| id, name | The assembly's stable text ID and human label. |
| dimensions | The drawing's ordered list of dimensions. |
| dimensions[].id, name | A text ID unique within the stack and a label. Multiple parts may share a label. |
| direction | The number 1 adds the dimension to the gap. The number -1 subtracts it. |
| nominal | Nonnegative dimension on the drawing. |
| lower, upper | Signed deviations from nominal before direction applies. The actual length lies between nominal + lower and nominal + upper, inclusive. Lower ≤ upper, and lengths are nonnegative. |
| unit | Either `mm` or `µm` for all three values in this row. One mm equals 1000 µm. The shop records whole micrometres or their decimal equivalent in mm. |

The nominal gap is the signed sum of nominal dimensions. Each dimension may reach either limit independently. The full gap range covers all those combinations. A part's contribution to the range is the width between its two limits in a common unit. The shop wants to distinguish the largest contributors and see both ends of the gap after changing a part.

## Handoff

Keep IDs, labels, order, direction, original units and values when exchanging editable JSON. A unit change preserves the physical size and both deviations.

The shop's spreadsheet accepts UTF-8 CSV with one row per dimension and these column names, in any order.

```csv
assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm
```

Each row carries its own values in its stated unit, its span in mm and the current assembly results in mm. Preserve the original IDs, units and exact input values. For calculated gaps and spans the shop accepts an absolute numerical difference of up to 0.000000001 mm (0.000001 µm) to allow floating-point rounding. Equivalent decimal formats are fine. Use a point for fractional values and quote CSV text containing commas or double quotes. Double embedded quotes. Extra columns are fine.
