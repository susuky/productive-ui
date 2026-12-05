# Tu Jian — pottery class register

A working first version for a solo pottery teacher. The interface is in Traditional Chinese.

[Open the app](app/index.html) · [繁體中文](README.zh-TW.md)

Running preview: http://127.0.0.1:5840/studies/plain-brief-pottery/initial/app/

## Use it

1. Select a class to see its enrolled students and waiting list.
2. Choose **新增報名**, enter the student, then save. A full class adds the student to the end of its waiting list and shows the position before saving.
3. Open a student's **⋯** menu to edit or cancel. After a cancellation creates a place, the first waiting student gets a **遞補正取** action.
4. Use **撤銷** to reverse the last change. Canceled registrations also remain in the class's cancellation history and can be restored.
5. Use **新增課程** to add a class. Its own **⋯** menu contains editing, roster export and deletion.

The top-right **⋯** data menu contains **清空示範資料** to start your own schedule, **下載資料備份**, and **匯入課程資料**. Import shows the number of courses and registrations before replacing the device's data; Undo restores the previous data.

Class search includes student names, telephone numbers and notes. The filter can show classes with places or waiting students. Month navigation, search and selection survive browser navigation. On a phone, **課程** returns to the same list position and search.

## Data and delivery

The app saves changes to this browser's local storage under `tujian-pottery-classes-v1`. Transfer your schedule to another device using the JSON backup and import controls. **匯出本堂名單** produces a CSV for the current class, including enrollment status, waiting order, phone and notes.

The initial six classes and student details are original, fictional demonstration data. A new browser opens that demonstration. Browser tests use isolated contexts and do not write to the user's browser profile.

The app consists of [index.html](app/index.html), [styles.css](app/styles.css), and [app.js](app/app.js). It uses native HTML controls, dialog and popover, with no build step or network assets. Opening `app/index.html` directly was tested with the browser offline, including saving and reloading. The existing documentation server on port 5840 is unchanged; no additional service was started.

## Product decisions

A chronological class rail and an adjacent roster keep the current class, available places and waiting order in one working area. On phones the same information becomes a class list and a focused roster view. Large dates and serif class titles give the register a quiet studio character; green identifies the selected class and clay identifies the main action.

Two distinct layouts were rendered and operated before implementation: [A: chronological rail](evidence/composition-a.png) and [B: week strip](evidence/composition-b.png). A was selected because all six enrolled students and both waiting students fit in the desktop first frame. The week strip displaced the waiting list. [Thumbnail comparison](evidence/composition-thumbnails.png) was inspected during final documentation after the original normal-size choice.

The external visual reference was an [official Acuity calendar screenshot](https://help.acuityscheduling.com/hc/article_attachments/29759290673549), retained in [run-input/reference/acuity-calendar.png](run-input/reference/acuity-calendar.png). Its compact date/count controls informed orientation. The delivered app uses original icons and the installed system CJK fonts; the reference image is not an app asset.

## Verification

The final end-to-end run passed **20 scenarios**, with no recorded browser console errors. Additional focused checks passed **5 scenarios**, including keyboard containment, invalid import, a short desktop, phone class creation and quota-full retry. The final rendered-state check covered **9 states**, each with zero reported audit findings.

The complete functional pass finished at **2026-12-05 05:19:01.587 UTC**. The final freeze time and elapsed duration are recorded in `run-log/completion.json`.

| Evidence | Result |
| --- | --- |
| [Desktop first frame](evidence/final-desktop.png) | 1440 × 900; six enrolled and two waiting students visible |
| [Phone first frame](evidence/final-mobile.png) | 390 × 844; five complete class rows |
| [Phone roster](evidence/final-mobile-detail.png) | Class identity, capacity, registration and direct waiting-list entry |
| [Desktop registration](evidence/final-desktop-registration.png) | Full class shows waiting position and actual submit action |
| [Phone registration](evidence/final-mobile-registration.png) | Labeled fields and reachable submit action |
| [Phone class form](evidence/final-mobile-class.png) | Complete native time fields |
| [200% phone text](evidence/final-mobile-200-class.png) | Form reflows into one column; footer remains available |
| [Cancellation and promotion](evidence/verified-desktop-cancel-promote.png) | Freed place and first-waiter action |
| [Downloaded CSV](evidence/downloads/class-roster.csv) | Real download; 9 columns and 9 registration records |
| [Downloaded JSON](evidence/downloads/all-data.json) | Real backup; imported through the visible menu |

Tests also cover 320 px width, a 360 × 480 registration viewport, a 1024 × 640 desktop, long names and multiline notes, retained drafts, composition Enter, save failures, empty/search states, and the exact local-file delivery.

Run from the repository root with its installed Node and Playwright:

```sh
node docs/studies/plain-brief-pottery/initial/run-log/verify.mjs
node docs/studies/plain-brief-pottery/initial/run-log/follow-up-checks.mjs
node docs/studies/plain-brief-pottery/initial/run-log/final-render.mjs
```

These scripts write fresh evidence to this study directory. The delivered record is frozen; reproduce in a copy if the original record must remain unchanged.

[Verification summary](run-log/verification-summary.json) · [End-to-end report](run-log/browser-verification.json) · [Focused report](run-log/follow-up-verification.json) · [Final rendered-state report](run-log/final-render-verification.json)

## Provenance and repairs

[Input history and observed repairs](run-log/provenance.json) records source paths, frozen skill reads, external downloads, actual failed attempts and fixes. [Working brief](run-log/working-brief.md) records the original problem and composition choice. The complete Productive UI input is frozen in [run-input/skill/SKILL.md](run-input/skill/SKILL.md).

Observed issues included waiting-row contrast, repeated headings consuming roster height, 200% date and rank collisions, native phone time-field clipping and dialog Tab containment. Each was corrected before the final complete run. Historical failing test reports and before-fix images remain alongside the passing final evidence. Two early test assertions ran before their asynchronous UI outcomes; their timing was corrected and the complete workflow rerun.

Two failed reference responses are preserved as plain text: [404 response](run-input/reference/acuity-page.html.txt) and [403 response](run-input/reference/acuity-official-guide.html.txt). The official screenshot downloaded successfully. No external source code was incorporated into the app.

[Repository and JavaScript gates](run-log/repository-gates.json): `python3 scripts/check.py` and `node --check app/app.js` both exited 0.

All work is scoped to this directory. No Git commit or publication was performed.
