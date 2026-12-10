# Kanso candidate 461 — independent product review 464

**Product verdict: strong, usable, and worth keeping. Actual-experience score: 8.2/10. Demonstrated world-class experience for a person without design training: no.**

This judgment is sealed after the independent ordinary task and full native transfer, before reading the candidate Skill or the nine alternative instruction packages. The first-glance response remains unchanged at 8.0/10, with a clear desire to inspect the product further. No author assessment, other review, or benchmark conclusion was consulted.

## What I accomplished

I used candidate 461's frozen application source and normal build in a fresh runtime. Starting with no user notes, I imported the supplied complete native workspace through Settings → Import. I read the full existing repair-workshop plan, including its later changes to resident count, entry-route checks, and waiting-area observations. The top, middle, and final paragraphs were actually rendered and inspected.

I then wrote `志工報到與交接｜十二月修繕 464`, a useful arrival and handoff brief rather than a synthetic test document. It contains four formatted sections, two native checklist items, the 08:30/09:00/09:15/09:30 schedule, the later six-person waiting threshold, and the pending accessible-entry checks. I placed it in the existing 十二月工作坊 notebook, found it again using Ctrl+K, and reloaded it. Its complete text and both checklist items remained.

At a 320×568 viewport I added an actual rain-day handoff revision, saved, reloaded, and retrieved the note through the mobile overview and search. At real Chrome 200% zoom I read the reflowed page and searched the document for 六人, navigating between the two matches. Native zoom changed the actual CSS viewport from 1440×913 at DPR 1 to 720×456 at DPR 2; the document's client width and scroll width both measured 720. The full Chrome-window capture shows the complete layout.

I exported the entire workspace using the original UI and Chrome's native save picker. The recipient used a previously nonexistent data directory, `seed:false`, and a new browser context with zero cookies before navigation. Its database had zero notes, versions, and attachments; its one built-in notebook was the empty Inbox. The first-note UI was visible. I imported the donor ZIP through the original file chooser, searched for my note, and reopened it with the same native ID and complete text.

On that recipient I added a concrete continuation: after the entrance volunteer replies, Leo updates the rain-day waiting location and sends arrival information to ten residents. I reloaded and confirmed the complete revised text. I also opened the original unfinished capture draft and downloaded its original attachment through the draft UI. Finally I exported the recipient after this continued work.

## What worked particularly well

The reading surface supports sustained Chinese prose. The desktop measure is comfortable, headings improve navigation without making the page feel like a presentation, and the short phone layout remains coherent. Editing at 320 pixels showed a compact format toolbar and hid the bottom navigation while focus was in the editor, leaving useful space for the work.

Ordinary writing operations were discoverable: a new note, visible paragraph-style choices, an Insert menu with a checklist option, a move destination picker, and workspace search. The useful result required no design choices from the writer. After learning the controls, the same note could be located and edited across desktop, narrow layout, native zoom, and a new workspace.

Native portability was the strongest engineering result. The final recipient retained the original content, original history payloads, attachment bytes, and unfinished draft. The recipient then produced another real edit and another native export. This is a consequential everyday capability: the work stays usable after moving it.

## What keeps the result below my world-class threshold

**The reading/editing state does not consistently settle cleanly.** After creating checklist text, the floating formatting toolbar remained in the document when I clicked an empty area to clear the selection. Its presence is directly visible in `05-authored-brief-editing.png` and `06-authored-brief-reading.png`. The supplied first-look author-reading image also showed a floating strip overlapping paragraph text. The page is aesthetically calm until this extra toolbar persists inside the content.

**Command recognition still asks a novice to learn a dense symbol vocabulary.** The top bar contains many small icons, and at 320 pixels the document name becomes a short fragment. The app's stable bottom navigation helps, but the meaning of the top actions is learned through opening them or reading their accessible labels. This is a competent compact interface, with room for clearer editing-state and command priorities.

**The move picker combines notebooks and pages closely enough that attention matters.** I filtered to 十二月, pressed ArrowDown, and selected a page because the first result was already active. I then moved the note to the intended notebook through the same UI. This was my selection error, and I do not score it as a broken control. The error is still useful evidence of novice cost: moving into a page temporarily changes that page's content and changes its activity timestamps. A stronger destination distinction would make the effect easier to anticipate.

These are finish and comprehension issues in the core workspace. They do not erase the successful task, and they matter when the stated target is an exemplary interface that a non-designer can use immediately.

## Full-value preservation result

Comparisons used complete JSON records and complete byte equality, without hashes or content sampling. Detailed before/after values and native exports remain in the private runtime evidence; the public comparison reports list every changed field and retained collection.

| Original material | Observed final recipient result |
|---|---|
| 38 original note contents | All unchanged. All native IDs retained. |
| Complete original note records | 37 wholly equal; one has only `updated_at` and `list_updated_at` changes caused by my mistaken parent-page move and UI recovery. Its original content is equal again. |
| 148 original version records and payload files | All retained and unchanged; payload bytes equal. |
| 25 original attachments | All retained, with complete equal bytes. Their native storage paths were relocated on import; the other metadata was retained. |
| One unfinished capture-draft record | Complete record equal. |
| Original draft attachment | Complete bytes equal in both the final archive and the file downloaded through the recipient UI. |
| Notebooks, links, original aliases, settings, agent/course/task values | No original records missing; unchanged original values as detailed in the reports. |
| My new work | One new note, two new aliases, and five new versions across the donor and recipient. |

The donor-to-recipient comparison shows exactly the intended new paragraph and its two note timestamps, one added version, relocated attachment paths, and native export/source-origin metadata. There are no missing records. All 152 donor version payloads remain equal in the final recipient export.

## First attempts and observation limits

The complete first-attempt log is `evidence/v08/actual-cold-464/FIRST-FAILURES.json`. It retains the product toolbar observation and separates my move selection error from three instrumentation mistakes: an inaccurate accessible-role locator, reloading before a search navigation committed, and initially observing a download event when the app was awaiting its native save picker. I completed that same pending save picker rather than triggering a replacement export.

The first Playwright screenshot at native 200% zoom cropped the image to CSS dimensions. I retained it and captured the complete owned Chrome window through X11. The complete native-window images and measured DPR/viewport establish the actual zoom result.

The narrow-screen work used desktop Chrome at 320×568 with real editor keyboard input. An on-screen phone keyboard was not emulated. The evidence demonstrates this narrow layout, its editing state, save/reload, and search behavior.

## Runtime and evidence association

The actual source was `.artifacts/kanso-refinement-461/source`, the actual normal build was `.artifacts/kanso-refinement-461/dist`, and the neutral launcher was `.artifacts/ordinary-refinement-443/handoff/launch-kanso.mjs`. No independent rebuild was needed. Both independent runtimes used this source/build pair with their own data directories. Eleven served entry/CSS resources were compared in full with the frozen build files and were equal. The association receipt names the actual runtime PIDs, ports, source paths, and served resources.

Key evidence under `evidence/v08/actual-cold-464/`:

- `02-original-reading-top.png`, `03-original-reading-middle.png`, `04-original-reading-end.png`: full original reading.
- `05-authored-brief-editing.png`, `06-authored-brief-reading.png`: actual authoring and persistent toolbar state.
- `10-keyboard-reload.json`: same note, complete text equality, two checklist items after search and reload.
- `11-native-zoom.json`, `12-native-window-200.png`, `13-native-window-search-200.png`: actual 200% Chrome zoom and use.
- `14-brief-320-reading.png`, `15-mobile-320-editing.png`, `16-mobile-save-reload.json`, `17-mobile-320-search.png`: narrow work and persistence.
- `22-recipient-genuinely-empty.png`, `22-recipient-empty-receipt.json`, `23-recipient-empty-database-counts.json`: genuinely empty recipient.
- `25-recipient-note-before-continuation.json`, `26-recipient-continued-work.png`, `26-recipient-continued-work-reload.json`: unchanged imported note and meaningful continuation.
- `27-original-draft-in-recipient.png`, `30-draft-native-download-equality.json`: original unfinished draft and attachment access.
- `20-donor-native-preservation.json`, `28-recipient-original-preservation.json`, `29-transfer-and-continuation.json`, `32-runtime-final-receipt.json`: full-value comparison results.
- `31-actual-source-build-association.json`: actual source/build and served-file association.

The product judgment is sealed independently of the Skill judgment that follows.
