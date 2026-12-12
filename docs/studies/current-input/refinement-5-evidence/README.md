# Refinement 5 — matched operation evidence

Feedback-informed work follows the frozen cold review 14. The original ordinary requests and first deliveries remain unchanged.

| Actual operation | Refinement 4 | Refinement 5 |
|---|---:|---:|
| A: reviewer-entered Chinese bean title | 124.4 px tall; 180 px illustration | 46.4 px tall; 84 px illustration |
| A: origin / roaster type | 13 px | 14 px |
| A: 320 px phone with actual doubled recipe text | 334 px document | 320 px document; 48 px title retained |
| B: initial attention order | blocked work interleaved in ID order | three blocked releases first |
| B: mobile export feedback | 67.6 px tall | 28 px tall |
| B: one selected search result | duplicated queue and detail across 1384 px | one 660 px content surface |

The first [matched replay](verification.json) retains 43/45 outcomes, including the 320 px recipe overflow in both the baseline and first candidate. The final candidate uses text-relative intrinsic recipe columns. [Final replay](final/verification.json) passed **24/24**.

The browser imported the reviewer's actual seven-note file through the visible import action, edited a different longer bean name, saved and reloaded it, and inspected three phone sizes with actual doubled text. The real file-chooser action already closed the menu in R4; R5 also closes it when the file input changes. The earlier direct hidden-input probe is not a reproduction of the complete visible import flow.

The queue replay changed an owner and reloaded, downloaded the actual filtered CSV (three records/six columns), downloaded the original full CSV (eight records/five columns in original ID order), and inspected both real files. Routine export feedback clears after 4.5 seconds; actionable errors and Undo remain until resolved.

C keeps its print behavior and now uses 14 px operational metadata with a real, inheritable compact save-state label. The earlier duplicate-print observation was a probe error: expression-form injection called the function once before the click. Block-form instrumentation records zero calls before, one after. Both the reviewer and implementer recorded the correction; the original review freeze remains available.

Run the final candidate replay from the repository root with docs served on port 5840:

```sh
/home/nvidia/miniforge3/bin/python docs/studies/current-input/refinement-5-evidence/verify-final.py
```

The original CSV downloads and replay results remain here and under [final/](final/).

## MEND enlarged-text replay

The final [MEND replay](c-text/final/verification.json) operates R4 and R5 across four viewports at normal and actual doubled text. R5 fits every viewport; venue, time and save state enlarge from 14 to 28 px. A newly entered handover draft remains after closing and reloading. The first hidden-note-input probe and its correction are preserved in c-text/.

```sh
/home/nvidia/miniforge3/bin/python docs/studies/current-input/refinement-5-evidence/verify-c-text-final.py
```

[Original screenshots](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-5-evidence) follow the paths recorded in this study.
