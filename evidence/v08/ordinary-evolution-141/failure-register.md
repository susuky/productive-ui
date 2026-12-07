# Retained attempts and failures

This register classifies the recorded implementation iterations and harness faults. It creates no new review deductions. The independent 136 rubric, scores and findings remain frozen.

| Class | Attempt / observation | Preserved evidence | Resolution |
| --- | --- | --- | --- |
| Product design iteration | First B2 management heading broke as 管理書/目 | book-new-heading-first-390-480-text200.png; failures.jsonl | Existing heading now uses 管理 and 書目 semantic groups, with the add action in that same row |
| Product design iteration | First P1 pass fixed destination entries but still split 個人/品牌 | First candidate-photo matrix; failures.jsonl | Final footer-service spans preserve complete service names; fresh final-photo matrix and cold screenshot retained |
| Alternative refinement | Initial B outline trigger was 34 px | ab-still-b-1440.png and geometry | B v2 uses 44×44 px; A was subsequently selected |
| Harness state | Initial tool store referred to prior-turn state | failures.jsonl | Explicit task state initialized before any product mutation |
| Harness capacity | Initial helper launch rejected for too many processes | failures.jsonl | Root released a completed owned slot; helper written through write_file, then driver launched once |
| Harness framing | A/B screenshots initially contained a toast or had different scroll alignment | Original A/B files; settled/aligned files | Waited for settled layout and aligned the actual long card; originals retained |
| Harness visibility | Mobile Stillwork Transfer summary was hidden at export | still-middle-edit traceback; native edit JSON | Complete edit/Undo/Redo/Save/Reload already passed; resized to desktop and exported without repeating edits |
| Harness framing | Photo end captures showed surrounding summary/footer | candidate-photo-full-notes-end-after-reload-text200.png; final-photo-notes-end-aligned-text200.png | Actual notes element scrolled into view; final-photo-full-notes-end-visible-text200.png retains the complete end |
| Harness capacity | First cold launch explicitly failed before process creation | Failed job 8564982f4cf3486ebcb51c12b847878e; failures.jsonl | Root coordinated a completed slot release; one cold process then launched from the same warm profile |
| Harness assumption | Expected all 8 cached photos to appear as gallery directions | cold-actual-image-files.json; assertion traceback | Gallery has 7; eighth actual JPEG is the homepage context image. Complete native inventory preserves all 8 |
| Harness framing | Initial credits-bottom capture showed a blank viewport | cold-photo-credits-bottom.jpg | Last actual image scrolled into view; cold-photo-credits-last-entry-corrected.jpg inspected |
| Transport observation | Tool timeouts or queued results obscured completion temporarily | Durable job/process output, operation trace | Observed the same execution; stable request IDs used after investigation; no unknown mutation replayed with a new ID |

All original screenshots, partial inventories and raw tracebacks remain available. Complete raw data differences retain export timestamps, intentional activity entries and derived EML evidence-file paths explicitly.
