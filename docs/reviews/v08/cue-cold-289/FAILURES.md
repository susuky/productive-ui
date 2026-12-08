# First failures and preserved evidence

## Product observations

### A — actual 200% text causes horizontal business-content overflow

First observed in a-390-text200-top.json and a-320-text200-top.json. CSS viewport widths 390 and 320; document scrollWidth 431. A Range around Riverbank_Final_v3.mov later measured right=431.09375 at viewport 320. Native full screenshots a-320-text200-long-notes.png and a-320-text200-filename.png retain the clipping and horizontal scrollbar. The same complete text in B reflows; document scrollWidth 305 at a 320 viewport and no overflowing text ranges.

### A — no-op Save invents a history entry

At 2026-12-08T12:51:37.894Z, opening t4 and saving without modification added 儲存工作：前台名單與保留席核對. History grew from two to three. Full state remains in events.jsonl. B performed the same no-op at 12:44:06 and history stayed at two.

### A — 200% narrow editor labels break vertically

a-320-text200-save-visible.png preserves the actual 118.8 px Save and Discard buttons, with 儲存 broken across two lines. A later tap did save successfully, so this is an interaction-quality problem rather than an inaccessible primary action. B keeps the Save label intact at 69.2 px height.

## Harness and transport failures

- Initial absolute cwd command was definitively rejected with Path is outside the permitted workspace or targets private metadata. Only the rejected command was retried using cwd='.'. No application was open.
- One functions JavaScript construction failed to parse before any remote mutation. The later driver write succeeded. No evaluated source was touched.
- Initial CDP touch configuration passed maxTouchPoints=0 while disabled and Chrome rejected it. The already started Chrome remained observed; it was closed via Browser.close with exit 0. The owned driver was corrected to maxTouchPoints=1 and restarted only after the previous driver completed.
- B's first keyboard Save attempt omitted the CDP char event. It left the complete newly typed task as a draft. b-offline-new-complete-task.png is retained as the first failed attempt. Subsequent data/export clicks were blocked behind that modal and produced no download; the log preserves those 0×0 control attempts. The draft survived a whole Chrome restart and normal Save succeeded in b-offline-new-task-save-retry.png. Full rawKeyDown/char/keyUp Enter later worked. No product keyboard defect is inferred from the incomplete input sequence.
- A lengthy write_stdin request was definitively rejected as too long. No commands in it ran. It was split and submitted sequentially; no pending operation was duplicated.
- Some tool outputs ended partway through a JSON line. The entire unmodified events.jsonl and screenshot JSON files retain those observations. Parsing was corrected and the same output cursor was drained.
- A read_process call briefly returned a queued result; its existing durable job eba05d85ebc2490b8f2a03f4f3e7833a was recovered through task_get then job_get. The browser/server stop sequence was not repeated.
- First B pre-restart native exports were overwritten by a later native export because Chrome reused the allowed download path filenames. Original native completion events and the full contemporaneous state survive. The recorded state was preserved and natively re-exported under b-initial-reexport. JSON is 8,406 bytes; Markdown is 5,223 bytes, matching the first completed-download lengths. The initial filesystem instances are lost. Recovery files are clearly labeled. Later phases have unique folders. See evidence/v08/cue-cold-289/EXPORT-OBSERVATION.md.

All failures are retained. Product scores exclude harness-input and evidence-preservation errors.
