# MEND: ninth refinement

[Use MEND](index.html) · [Task](TASK.md) · [Matched observations](evidence/refinement-results.json) · [Actual workflow replay](evidence/verification-followup.json) · [Source patch](source.patch)

The [fresh adoption review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-adoption-cold-9/final-review.md) operated seventh and identified a collision under CSS magnification, the cost of a long fixed editor title, and a possible phone action-layout change. Eighth had already restored the phone wordmark and saved status. This next direct refinement addresses the remaining observations and preserves the completed eighth version.

## Result

| Same content and operation | Eighth | Ninth |
|---|---:|---:|
| Date/save text collision at 1440 × 1000 with CSS `zoom: 2` | Yes | No |
| Header height in that magnification condition | 222.39 px | 186.39 px |
| Long-title editor fixed header at 320 × 568 | 249.58 px | 76.80 px |
| Scrollable editor body in that long-title state | 226.42 px | 399.20 px |
| All four initial volunteer choices at ordinary 390 × 400 | Visible | Visible |
| Normal desktop and phone entry geometry | Recorded | Unchanged |

The header now measures its own available width. Its date and actions keep their intrinsic size; the existing compact save label and icon controls respond when that space becomes narrow. The magnification observation uses CSS `zoom: 2`, matching the review's diagnostic. It is recorded separately from native browser zoom.

An editor title that actually renders beyond two lines moves into an editable, scrolling body field. The fixed header says “Edit session”. Short titles retain their existing presentation. The full title, keyboard editing, save, reload and exact Undo were exercised at 320 px. The normal short-height assignment view still exposes all four volunteer choices.

| Previous long editor | Current long editor |
|---|---|
| ![Long fixed title displaces the form](evidence/before/long-title-320.png) | ![Full title in the scrolling form body](evidence/after/long-title-320.png) |

| Previous magnified header | Current magnified header |
|---|---|
| ![Date and saved text overlap](evidence/before/css-magnification-1440.png) | ![Date and compact saved state remain separate](evidence/after/css-magnification-1440.png) |

## The phone alternative that was rejected

The suggested title-row Edit arrangement was rendered with the same six sessions at 390 and 320 px. It narrowed the title's reading space and increased the first session from **169.98 to 203.59 px** at 390 and **169.98 to 200.59 px** at 320. The current shared time/action column preserves the clear time, title and assignment relationships with less height. The alternative screenshots and measurements are retained; its CSS is not shipped.

## Actual verification

Eight before/after viewport groups pass. They include the unchanged first view, magnified header, ordinary short editor, full long-title editing and reload/Undo. Five additional operational groups pass: assignment failure/retry; overlap and Undo failure/retry; handover draft reopening/retry; keyboard and long content; actual CSV/HTML exports and print. Both replays record zero page errors.

Two initial probe failures remain in the record. The first attempted to append a character beyond the existing 100-character title limit; the corrected keyboard operation replaces the final character and checks the exact saved value. The inherited replay expected the full long title in the fixed heading. Its corrected assertion requires the exact title in the editable body or the intact short heading, then completes the same assignment/save path. No product defect was concealed by these harness corrections.

[Registration and complete captured input](../iteration-9/registration.json) precede changes. [Run record](run.json) retains the actual elapsed wall time, including parallel work and failed-probe investigation. The builder had prior implementation/review context. This is a direct refinement; independent seventh scores and the separate ordinary-generation records remain unchanged.

Run `python3 docs/studies/repair-cafe/ninth/evidence/refinement.py` against the docs server at localhost:5840. The focused replay starts and closes its own bounded server:

```bash
python3 docs/studies/repair-cafe/ninth/evidence/verify.py assignment-failure-retry overlap-and-undo-failure-retry handover-failure-reopen-retry keyboard-and-long-content real-exports-and-print
```
