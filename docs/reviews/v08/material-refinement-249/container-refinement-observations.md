# Container reflow — final refinement

Root's native-image review found a concrete reading cost in the pre-container 320px / fixed-root 2× pickup view: the side column consumed title/metadata width, splitting both 10-digit phone numbers across two lines and each original title across three lines.

## Small source change

The preview collection is now an inline-size container. At a collection width of 16em or less, measured against that container's text size, each record gives its title and metadata the full width and places value/state beneath in a wrapping horizontal row. The ordinary 320px collection is 294.390625px wide at 16px text and retains its original layout. With 32px text, both 320px and 390px collections use the reflow.

Only the final CSS addition changed after the first handoff. The earlier [four-file overlay](../../../../evidence/v08/material-refinement-249/overlay-before-container) and [source patch](source-before-container.patch) remain frozen.

## Actual native comparison

| 320px pickup reading | Before reflow | Final, root-included 2× | Final, fixed-root 2× |
|---|---:|---:|---:|
| Lines per original title, records 1–3 | 3 / 3 / 3 | 2 / 2 / 2 | 2 / 2 / 2 |
| Lines for 0912345678 | 2 | 1 | 1 |
| Lines for 0988123456 | 2 | 1 | 1 |
| Value/state placement | Side column | Horizontal row beneath | Horizontal row beneath |

Personally inspected the exact [before](../../../../evidence/v08/material-refinement-249/container-refinement/pre-container-pickup-320-2x-fixed-root-first.jpg) and [final](../../../../evidence/v08/material-refinement-249/container-refinement/candidate-pickup-320-2x-fixed-root-first.jpg) 320px / fixed-root 2× native first frames. The full phone number is legible on one line; the original amount and supplied state remain visible together below. Also inspected final pickup 390px / root-included 2×, pickup ordinary 320px, course ordinary 320px and course 320px / fixed-root 2× native first frames.

## Replay

[20-observation summary](../../../../evidence/v08/material-refinement-249/container-refinement/summary.json): 20 completed, 20 passed, zero page errors.

The matched pre-container/final matrix covers both original products at ordinary 320×640 and at 390×844 plus 320×640 with root-included and fixed-root 2× text. Each final case checks the complete three supplied records and all supplied state meanings. Ordinary 320px compares every recorded record bound, line count and value against the preserved pre-container page; both products are unchanged. Enlarged pickup checks each full phone number's actual rendered range and every title's line count.

Ten final journeys retain keyboard selection of the second complete record, the six actual editor controls reached through scrolling, preview apply, and enlarged-text observations after interaction. All required controls fit their clipping region and all 25 sampled pointer points are reachable. Twenty final interface/axe audits report zero findings and zero axe violations.

[Exact runner](runners/05-container-refinement.mjs), generated pre-container pages, final pages, and their frozen input packages are archived in [reproduction](../../../../evidence/v08/material-refinement-249/reproduction).

## Settled paint follow-up

The earlier replay's six feedback cases were measured during arrival animation. After awaiting existing document animations, all six feedback views have zero findings, zero manual paint cases, zero axe violations and zero page errors. The two hovered component buttons retain the meter's manual painted-background flag because their existing hover filter is brightness(0.94). Both [pickup](../../../../evidence/v08/material-refinement-249/settled-paint/pickup-hover-component-error.jpg) and [course](../../../../evidence/v08/material-refinement-249/settled-paint/pottery-hover-component-error.jpg) native frames were personally inspected: the button text, adjacent error and supplied state badges are readable. The six feedback reports and two hover reports remain in [settled-paint/summary.json](../../../../evidence/v08/material-refinement-249/settled-paint/summary.json).

The first settled-paint runner used Playwright's convenience page instead of an explicit browser context; axe rejected that execution. Its runner, image and execution failure are retained in [settled-paint-first](../../../../evidence/v08/material-refinement-249/settled-paint-first). The corrected explicit-context runner produced the reports above.
