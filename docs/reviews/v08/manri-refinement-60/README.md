# MANRI refinement 60: accurate quotes and visible transfer feedback

[Open refinement 4](../../../studies/plain-brief-photography/refinement-4/index.html).

The seven-person family inquiry now says **洽詢報價（方案為 2–5 人）** in the on-screen summary, complete inquiry and actual clipboard content. Changing the same inquiry to five people restores **NT$ 6,800**. Import success, invalid-file feedback and Undo appear inside the existing draft menu beside the import action.

The final matched replay passed **74 comparison groups with zero unexpected differences**. The original independent [ordinary cold review 54](../ordinary-cold-54/) remains 85/100. This report records the implementation and its observed outcomes.

## Scope and source

The [original request](../brand-first-40/original-request.md) defines a functional concept photography brand and a portable inquiry draft. This refinement preserves that transaction and the existing local data format.

| Source | Change |
|---|---|
| app.js | Store the published participant limits and use one serviceQuote() function for the summary and complete inquiry. Keep import/download feedback in the draft menu and copy feedback beside Copy. |
| index.html | Move #export-status into the existing .draft-tools; place #copy-status at the existing copy control. |
| style.css | Bound the menu width, style its local feedback, and use zero row gap for the single-column inquiry layout. The existing 36 px preview margin supplies separation. |
| sw.js | Cache the current script and stylesheet with manri-refinement-4-shell-v2. |

The [complete source patch](../../../../evidence/v08/manri-refinement-60/implementation.diff) compares refinement 3 with refinement 4. The first handoff, refinement 3 and canonical files were preserved during this work.

## Matched benchmark

Each version starts in a fresh persistent Chromium profile, imports the same native file through the UI file chooser and performs the same sequence. Desktop feedback is measured at 1440 × 1000 with scroll position zero.

| Observed outcome | Refinement 3 | Refinement 4 |
|---|---|---|
| Family, 7 people: summary / complete inquiry / real clipboard | NT$ 6,800 in all three | 洽詢報價（方案為 2–5 人） in all three |
| Family, 5 people: same three outputs | NT$ 6,800 | NT$ 6,800 |
| Successful import feedback | y = 1272.52 px, outside first viewport | y = 279.80 px, visible in open draft menu |
| Invalid import feedback | y = 1272.52 px, outside first viewport | y = 279.80 px, visible in open draft menu |
| Invalid file and malformed JSON | Original 14-field record retained | Original 14-field record retained |
| Import five-person draft, then Undo | Original seven-person draft restored | Original seven-person draft restored |
| UI download → fresh-profile UI import | Complete data restored; old fixed price remains | Complete data restored; seven-person inquiry requests a quote |
| Full browser close → offline first navigation | HTTP 200 from service worker; all 14 fields retained | HTTP 200 from service worker; all 14 fields retained |
| 390 × 480 footer after Copy | Starts 60.59 px inside summary | Starts 64 px after summary |
| 320 × 800, 200% text footer | Starts 141.98 px inside summary | Starts 64 px after summary |

The footer overlap was found by inspecting the actual Copy screenshots. The one-column grid inherited a percentage row gap, extending its children beyond the grid's intrinsic height: 124.59 px on the short phone and 205.98 px with enlarged text. The mobile row-gap correction removes that extension while preserving the existing preview margin.

## Complete original and native data

The replay retains the [complete authored file](../../../../evidence/v08/manri-refinement-60/authored-originals.json), [original native source](../../../../evidence/v08/manri-refinement-60/original-native-source.json) and [original invalid file](../../../../evidence/v08/manri-refinement-60/original-invalid-draft.json). The native source includes review 54's recorded middle edit from 米色 to 灰綠色.

All 14 top-level fields are compared: schema, service, people, month, date, timing, location, purpose, notes, name, contact, references, updatedAt and savedAt. Complete strings are retained, including multilingual text, punctuation, paragraph breaks and the camera emoji.

The ordered reference IDs remain family-breakfast and family-kitchen. The replay also checks the visible images and titles 一起吃早餐 and 小小的世界. The summary image remains associated with the first reference.

The native download keeps the existing 14 fields. Price is derived from service and people when the draft opens. An actual downloaded seven-person file is imported into a new empty profile and its rendered quote is checked again.

Every comparison includes full expected and actual records and all field differences in [the final report](../../../../evidence/v08/manri-refinement-60/attempt5/report.json). Import, manual save and download renew updatedAt and savedAt; those exact differences are listed separately. Invalid imports, reload and complete offline browser reopening preserve all 14 fields exactly.

Actual browser files:

- [Seven-person native download](../../../../evidence/v08/manri-refinement-60/attempt5/after-seven-native.json)
- [Five-person native download](../../../../evidence/v08/manri-refinement-60/attempt5/after-five-native.json)
- [Transfer source](../../../../evidence/v08/manri-refinement-60/attempt5/after-transfer-native.json)
- [Offline native re-export](../../../../evidence/v08/manri-refinement-60/attempt5/after-offline-native-reexport.json)
- [Seven-person real clipboard text](../../../../evidence/v08/manri-refinement-60/attempt5/after-seven-inquiry-copy.txt)
- [Five-person real clipboard text](../../../../evidence/v08/manri-refinement-60/attempt5/after-five-inquiry-copy.txt)

## Rendered verification

I inspected the original review's two invalid-feedback images and the final desktop, short-phone and enlarged-text screens. Import leaves focus at the import button, keeps the menu open and offers Undo next to the success message.

At 390 × 480, Save and Copy were actually clicked and their centers remained reachable. At 320 × 800, every body HTMLElement's computed font size was doubled in pixels, and numeric computed line heights were doubled. HTML remained 16 px with browser zoom 1. The notes and people fields measured 32 px / 54.4 px. Chromium's three native SELECT controls retained computed line-height normal; their fonts doubled to 32 px and their declared line heights are retained in the evidence.

The first observation after rerender is saved before enlargement is reapplied to new summary elements. Final reflow screenshots and action checks use the reapplied values. Root scroll widths were exactly 320, 390 and 1440 px at the matching viewports.

- [Before desktop invalid import](../../../../evidence/v08/manri-refinement-60/attempt5/before-desktop-invalid-feedback.jpg) · [After](../../../../evidence/v08/manri-refinement-60/attempt5/after-desktop-invalid-feedback.jpg)
- [Successful desktop import](../../../../evidence/v08/manri-refinement-60/attempt5/after-desktop-import-feedback.jpg)
- [Before 390 × 480 Copy](../../../../evidence/v08/manri-refinement-60/attempt5/before-390x480-copy-inquiry.jpg) · [After](../../../../evidence/v08/manri-refinement-60/attempt5/after-390x480-copy-inquiry.jpg)
- [390 × 480 Save](../../../../evidence/v08/manri-refinement-60/attempt5/after-390x480-save-draft.jpg)
- [390 × 480 invalid import](../../../../evidence/v08/manri-refinement-60/attempt5/after-390x480-invalid-feedback.jpg)
- [Before 320 px / 200% Copy](../../../../evidence/v08/manri-refinement-60/attempt5/before-320-text2x-copy.jpg) · [After](../../../../evidence/v08/manri-refinement-60/attempt5/after-320-text2x-copy.jpg)
- [320 px / 200% invalid import](../../../../evidence/v08/manri-refinement-60/attempt5/after-320-text2x-invalid-feedback.jpg)
- [Offline first navigation after full browser closure](../../../../evidence/v08/manri-refinement-60/attempt5/after-offline-full-reopen.jpg)
- [Computed enlargement](../../../../evidence/v08/manri-refinement-60/attempt5/after-320-text2x-initial-computed.json) · [First rerender](../../../../evidence/v08/manri-refinement-60/attempt5/after-320-text2x-first-rerender.json) · [Reapplied values](../../../../evidence/v08/manri-refinement-60/attempt5/after-320-text2x-reapplied-computed.json)

## Reproduce

Run from the repository root. Serve docs/ at http://127.0.0.1:19544/; the existing shared preview was used here. The scripts use the installed Playwright Python environment and Chromium path recorded in replay.py.

```sh
python3 docs/reviews/v08/manri-refinement-60/prepare.py
/home/nvidia/ping/markword/.venv/bin/python -u docs/reviews/v08/manri-refinement-60/replay.py --run-label replay-new
```

A new run label creates fresh profiles and a separate evidence directory. [prepare.py](prepare.py) builds the owned candidate from refinement 3; [replay.py](replay.py) performs matched UI, native data and browser-close journeys. Retained fixture copies in this review's evidence directory supply the full original input.

The final run is attempt5, completed at 09:46:16 UTC on 6 December 2026. It closed all six browser instances with browserConnectedAfterClose false and recorded zero page errors. A service-worker response and a failed outside-scope network probe establish the offline navigation.

The retained [harness history](../../../../evidence/v08/manri-refinement-60/harness-events.json) explains the first two harness assertions and a command quoting error. Attempts 1–4, their original screenshots and the worker transcript remain available. Visual review after attempt3 found the footer overlap; attempt5 includes its measured fix.

JavaScript syntax checks are recorded in the final report. The required repository check is recorded in [repository-check.json](../../../../evidence/v08/manri-refinement-60/repository-check.json).
