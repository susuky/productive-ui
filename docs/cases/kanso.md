# Kanso: edit a record and keep your place

## Current deployed evolution 68

Earlier prose, readable notebook context and direct tag authoring; 62% more visible editor height on a short phone at 2× text. [Current matched views and deployment](products/kanso/v08/iteration-68/README.md).

## Earlier study

[Open the matched comparison](index.html?case=kanso&view=phone&mode=compare)

## The existing product

Kanso already had a coherent document workspace, a calm green navigation system, and a working database editor. The owner's completed redesign was committed as `f69436f92de7275d97e32547f33b1d297ac95ec8` before this refinement.

The selected task was mobile database editing: open a record, change properties, save, and return to the same part of a long list.

## What changed

The record/table switch now shares the database toolbar. In the record sheet, the status control has a visible field boundary, chevron, and 44 px target. The full-page action sits in the header. Save state, undo, redo, scheduling, and Done fit on one footer row; saved feedback and status text are at least 12 px.

The desktop document and table retain their established design. Those views are included in the comparison alongside the changed phone views.

## The review loop

1. The first rendered comparison showed that the status component's class did not match its intended field styling. The status badge therefore looked like a read-only value. The style now targets the actual component.
2. Moving the full-page action freed a footer row but initially changed which header action received focus. Close retains initial focus.
3. A reproduced preference-write failure emitted an application error. The change reuses Kanso's existing preference helper.
4. The rendered audit found 10.5 px status chips and 11 px save feedback. Both became 12 px.
5. A separate reviewer created a disposable long-title record, changed its status and theme, reopened the full page, returned to the database, and checked keyboard focus. Values and context were retained.

## Evidence

| Condition | Result |
|---|---|
| Matched phone screenshots | 390 × 844, same selected record and data |
| Matched desktop screenshots | 1440 × 1000, same document and database |
| Long-record regression | 390 × 844, 320 × 740, 390 × 430 |
| State checked | Status, date, saved content, list scroll, focus, presentation preference |
| Existing density scenarios | 6 passed |
| Existing option-picker scenarios | 8 passed |
| Rendered audit | 0 findings, 0 manual paint cases in 4 changed views |
| TypeScript / production build | Passed |

The screenshots use built-in original sample content. Preview data was copied from the same baseline fixture. Public evidence contains no personal notes.

- [Workflow results](products/kanso/workflow-results.json)
- [Rendered audit](products/kanso/interface-audit.json)
- [Source patch](products/kanso/change.patch)

## Revisions and reproduction

- Before: `f69436f92de7275d97e32547f33b1d297ac95ec8`
- After: `071185e0f42a4595464879f2927d1bc23129d1c1`
- Source availability: private application checkout; the UI patch, synthetic fixture evidence, and independent review are published with this case.

The source patch contains the changed UI and the new workflow regression. In a checkout with the product's dependencies installed:

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --outDir artifacts/productive-ui/after-dist --logLevel error
KANSO_DIST_DIR=$PWD/artifacts/productive-ui/after-dist node tests/database-mobile-record-workflow.browser.mjs
node tests/database-inline-density.browser.mjs
node tests/database-option-picker.browser.mjs
```

The application revision identifiers name the reviewed checkouts. The patch and browser observations are published with this case.

## Lesson for the skill

Preserve a mature product's visual strengths. Make an editable value look editable, keep completion controls together, and test a record beyond the first screen. The layout and interaction references now explicitly require those checks.

## Application

The reviewed static build is applied to the existing application. Assets were copied first, followed by the service worker and page entry. The running container retained the same process and start time. The served entry and its assets returned HTTP 200; a fresh phone browser rendered the live workspace without page errors.
