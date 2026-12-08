# Retained first failures — candidate 300

## Product observations and focused corrections

| Observation | First original | Correction and later original |
| --- | --- | --- |
| Stillwork's existing important typography rules overrode the first narrow density rules. | stillwork-main-matched-text200-320.png, with computed winning-rule inspection retained in the durable task | Scoped the narrow title, reading padding and message styles to the existing theme selectors. Final original: stillwork-qualified-final-matched-text200-320.png. |
| Frame's back label overlapped the adjacent production button at 320 × 568 with text-only 200%. | frame-main-matched-text200-320.png | Retained a 44px back-arrow control with a complete accessible name; hid its redundant mobile text. Final original: frame-qualified-final-matched-text200-320.png. |
| Bookshop's first HTML/TXT disclosure consumed enough width to wrap YB-0002. | bookshop-main-matched-text200-320.png | Tightened the existing disclosure and used a graphic chevron; kept the record code together. Final original: bookshop-qualified-final-matched-text200-320.png. |

All names above are under evidence/v08/ordinary-refinement-300. The first originals remain alongside the final originals.

## Controller and selector observations

The same durable controller continued after each failure. Actions completed before an error were retained; subsequent steps resumed from the observed state.

| Command | First failure | Continuation |
| --- | --- | --- |
| stillwork-ordinary-full-work | A desktop navigation locator was hidden after the mobile viewport change. | Used the observed mobile back control and Daniel's conversation row. The existing reply and original-media downloads were retained. |
| frame-qualified-ordinary | The original-image dialog exposed a download button; the attempted anchor locator was absent. | Observed the dialog and operated its actual 下載原圖 button in a new action directory. |
| bookshop-qualified-ordinary | The unscoped edit-record locator matched multiple controls. | Used the observed 修改取書資料 button in the open record. |
| morrow-new-complete | The exact getByLabel Format locator did not resolve. | Read the visible controls and continued with the observed format/paper/ink controls. The new job identity and 144-copy value had already been entered. |
| morrow-new-production-continue | The document helper received a path string instead of its expected file object, producing file://undefined. | Used the already completed native download event, opened that actual quote, and continued to export. The job and quote download were retained. |
| manri-new-deliverables | Returning from the regular inquiry route exposed 工作室 in the footer rather than 回詢問追蹤. | Used the observed 工作室 link after the actual HTML/TXT downloads and document render. |
| bookshop-new-native-deliver | The actual receipt link was named 原始書封 · tainan-alley.jpg rather than the attempted generic download label. | Observed the actual downloaded document, used its named link, and retained the resulting original native cover. |
| final-restore-bookshop | A broad 林雅達 name locator matched the record, edit and collect buttons. | Selected the exact customer record button and continued the final restore observation. |

The original errors are in events.jsonl and FIRST-FAILURES.json. Product-state screenshots at each controller failure use the first-failure command label. The failed document-helper navigation is also recorded with its exact URL and stack.

## Preparation and report-construction errors

The durable tool history also retains these preparation errors:

1. An early file search used a nonexistent artifacts-missing path and ended with exit 2.
2. The first patch attempt met read-only permissions inherited by the new isolated copy. It failed before its first write. Only the new owned candidate copy was then made writable.
3. The first controller-construction call had a JavaScript template syntax error before any remote tool invocation. The construction was corrected.
4. The first evidence-index construction call also had a JavaScript template syntax error before any remote tool invocation. The corrected call completed with exit 0.

## Browser console observations

The baseline Borrowed session and four online candidate Borrowed sessions requested /favicon.ico and received 404. The exact request appears in server-A-stderr.log and server-C-stderr.log.

Offline runs retained the resource network errors and the intentional unique, uncached, Service Worker bypass fetch rejection. The actual navigator.onLine value is true in each of the six first complete observations. OFFLINE-OBSERVATIONS.json preserves those values and failed requests.
