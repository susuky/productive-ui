# Design catalogue — declared density and operational tasks

The cold240 ordinary build searched `operations compact` and received coastal-index and saffron-table. Neither returned direction declares a compact density. The word `compact` happened to occur in their descriptive text, while the actual `density` field was omitted from the search index.

## Change

The search now includes each entry's declared density beside its keywords. Ink Lab, Carbon Workshop and Night Observatory also explicitly describe their existing operational-workspace use with the `operations` keyword. Title weights, best term-coverage selection, Chinese token handling, explicit density filters and installed-version routing keep their existing behavior.

## Matched command results

| Exact query | Before | After |
|---|---|---|
| operations compact | coastal-index, saffron-table; operations unmatched | carbon-workshop, ink-lab, night-observatory; both words matched |
| compact | coastal-index, saffron-table | carbon-workshop, ink-lab, night-observatory |
| inventory compact | carbon-workshop, coastal-index, saffron-table | carbon-workshop |
| monitoring compact | night-observatory, coastal-index, saffron-table | night-observatory |
| 訓練紀錄 | ink-lab | ink-lab |
| editorial, explicit airy density | field-notes | field-notes |
| React Native accessibility, installed version 0.76.6 | react-native | react-native |

Seven real CLI invocations were captured on each source version. All exit 0. Chinese matching, explicit density filtering and installed-version results keep the same ranked output and source URLs; the intentional `operations` keyword additions are the only metadata difference in those control outputs.

## Evidence

- [Complete before commands and stdout](../../../../evidence/v08/catalog-density-245/before.json)
- [Complete after commands and stdout](../../../../evidence/v08/catalog-density-245/after.json)
- [Machine-readable comparison](../../../../evidence/v08/catalog-density-245/results.json)
- [Exact two-file patch](catalog-density.patch)
- [Original source capture](../../../../evidence/v08/catalog-density-245/before-source/)
- [Execution source](refine-catalog.py)

The original cold240 score and its first query result remain sealed. Cold242 reads the earlier af282d791 package, frozen before this correction.

## Further cold242 findings

[Material layout, selected contrast and the print-workbench query](MATERIALS.md) records two source fixes, eight matched native browser states and six real catalogue calls. Original cold242 judgments remain sealed.
