# First attempts retained

## Actual 320 px rendering failure

The first 522 source froze at 2026-12-11T00:41:59.016Z. It added the correct per-hand unit but retained the original paired-value wording. At 320 px the card grew 422.140625 → 505.390625 px; its width fell 288 → 273 px after the vertical scrollbar appeared, and the last RPE crossed the bottom navigation area.

![Initial Atlas 522 at 320 px — intermediate rendering failure](../../../../evidence/v08/atlas-journal-522/frames/first-attempt-journal-320.png)

Final paired-value notation retains the full unit, repetitions and RPE. The card returns to 422.140625 × 288 px; the final set ends at 708.140625 px above navigation at 783 px. Repetition-only labels remain.

Complete initial source, dist, replay, source map/build, original four-width Journal captures and native measurements remain in .artifacts/atlas-journal-522/private/first-attempt. Frozen 520 and reviewer 521 files were not changed.

## Native mechanics

1. The first Journal lookup waited on its entry inside a closed Review disclosure. The same restored recipient was retained.
2. Clicking the shared Plans/Review summary center activated Plans. The observed separate Review span opened the existing Journal entry.
3. The first return lookup used Back to list; this route exposes Back to journal. Continuation used the actual control and same completed workout.
4. A normal Journal reload exceeded the load-event wait. The same pending readonly observation eventually returned readyState=complete and fonts=loaded. A loaded tab was retained in the same context/profile before closing the waiting tab. No restore, Log or Finish repeated; 409 full records and 33 native controls remained equal. Subsequent native reload completed through DOMContentLoaded and rendered content.
5. During native tab continuation, xdotool type consumed trailing key arguments as address text. The unsubmitted address was replaced in the same tab and Return was sent separately. The loaded workspace was observed before closing the waiting tab.
6. The orchestration runtime reset. The original durable task, controller cursor and stable request IDs were recovered before continuation.
7. The first public-packet orchestration text had a JavaScript quoting error and was rejected before execution. Corrected quoting writes the packet; no native operation was repeated.

Native window images, full DOM, tool outcomes and raw failures remain private. Only the intermediate product image above is selected for public illustration. Browser continuation made no product-source change.
