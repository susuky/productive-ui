# Kanso 485 — independent native product review

## Judgment

**I would use Kanso daily for this kind of writing and workshop coordination. I would be happy to ship this result as a non-designer. I would not yet describe the observed product as a world-class outcome.**

The strongest result is practical: I could distinguish two similar long documents on a 320 px screen, read farther into the working copy, append a useful paragraph, reload, return to the original, and confirm that the complete text remained attached to the right document. The visual design supports that work with a calm palette, readable typography, and a responsive single-pane editor.

| Dimension | After-use score |
| --- | ---: |
| Visual craft | 8.4/10 |
| Core workflow quality | 8.6/10 |
| Daily-use inclination | 8.6/10 |
| Exceptional/world-class outcome | 8.1/10 |

These are my own subjective judgments. The original first response remains unchanged in [KANSO-FIRST-LOOK.md](KANSO-FIRST-LOOK.md). Practical use increased my confidence in the picker, persistence, and daily usefulness. It did not remove the remaining information-design and discovery costs.

## Exact candidate association

- Source: `.artifacts/kanso-identity-485/source`
- Existing build: `.artifacts/kanso-identity-485/dist`
- Launcher: `.artifacts/ordinary-refinement-443/handoff/launch-kanso.mjs`
- Complete original native input: `evidence/v08/kanso-overview-472/input-complete-workspace.zip`
- Recipient: a newly created, initially empty, isolated Kanso state under this review's own artifact directory.
- Browser: Google Chrome, driven through Playwright, on this review's own display and ports.
- Application viewports: 1440 × 900, 390 × 844, and 320 × 568.
- No candidate source, build, or formal product repository was modified.

I viewed all eight supplied Kanso screenshots individually before starting the application. I did not read author reports, previous scores, other reviews, benchmarks, source maps, or Skill source.

## Actual native operations

1. Opened the empty product. Used **Settings → Import files** and selected the original complete workspace ZIP through the file chooser.
2. Observed the product's import result: **38 notes, 148 versions, 25 attachments, and one draft**.
3. Used the **December workshop notebook** to find the original workshop plan and its working copy.
4. Opened the original and read the complete editor text. Opened the working copy, scrolled farther down, and inspected the reading experience on desktop and at 390 px.
5. At 320 px, opened the title's note picker. Used **Add tab**, which opened the search-and-command dialog, and selected the original from the visible results. The picker then contained both documents.
6. Returned to the working copy through the picker. Moved to its end using ordinary editor keyboard navigation and appended one practical continuation paragraph.
7. Waited for the visible synchronized state. Reloaded the page normally, read the complete working-copy text again, then used the picker to return to the original.
8. Enabled reduced-motion preference, opened mobile navigation, selected the notebook, and reopened the working copy through the ordinary list.
9. Used **Settings → Export workspace**. Completed Chrome's actual native save dialog and compared the resulting complete native archive with the input.

The continuation assigned Leo to receive carts and larger objects inside the registration table and assigned Mei to inspect wiring at 09:25 before the waiting-area maintenance demonstration. It was appended after the existing English follow-up paragraph.

## Complete-text and native-data observations

The original and working-copy editor text each contained **1,594 characters** before the edit. The working copy contained **1,658 characters** afterward. The entire result was exactly the previous full editor text, two newline characters, and the new paragraph.

After reload, the working copy's full editor text equaled the saved full text. After returning through the picker, the original's full editor text equaled its before-use value and contained none of the continuation. Reopening the working copy through mobile notebook navigation also returned the same full saved text.

The native archive comparison used full values and direct bytes:

| Object | Observation |
| --- | --- |
| Complete document binaries | 38 before and after; 37 directly byte-equal; only the edited working copy changed |
| Existing version binaries | All 148 directly byte-equal; one new version added |
| Attachments | All 25 matched one-to-one by their full bytes |
| Whole note records | 37 unchanged; the working copy changed content and update timestamps |
| Workspaces, notebooks, links, aliases | Complete values equal |
| Settings, agent, courses, personal tasks | Complete values equal |
| Capture draft and remaining unchanged collections | Complete values equal |

Imported attachments acquired new storage filenames. Their actual bytes matched the originals one-to-one. The check did not use list excerpts as document text.

The bounded results are in [KANSO-RECEIPT.json](../../../../evidence/v08/final-native-cold-487/KANSO-RECEIPT.json) and [KANSO-NATIVE-RECEIPT.json](../../../../evidence/v08/final-native-cold-487/KANSO-NATIVE-RECEIPT.json).

## What worked especially well

**Document identity survived narrow screens.** The 320 px header retained the original title and the working-copy suffix. Once the picker was open, both full titles wrapped clearly, the active row had a distinct fill, and I could select the intended document without relying on list previews.

**The reading and writing surfaces stayed calm.** At 390 px the document occupied one useful column. At 320 px, focusing the editor exposed its formatting controls and removed the bottom navigation from the writing surface. The body type remained readable through long Traditional Chinese passages and the English continuation.

**Persistence matched the visible promise.** The synchronized state corresponded to a successful ordinary reload and a complete native export. The untouched original, the draft, the other documents, the old versions, and the attachments survived the workflow.

**Reduced-motion navigation remained usable.** With the reduced-motion media query active, I opened the mobile navigation and completed notebook-to-document navigation. Observed navigation animations had a 0.01 ms duration.

## Remaining deductions and concrete improvements

### 1. Make opening another existing note easier to discover

Opening another note from the notebook replaces the active note tab. To keep both plans in the picker, I opened the picker, chose **Add tab**, and then selected a search result. The flow works, and the resulting picker is good. The control label asks a newcomer to think about tabs before thinking about the document they want.

**Recommended change:** rename the existing picker action to a document-oriented phrase such as **Open another note**, while retaining the same search interaction and the same row. Give the title cluster a slightly clearer interactive treatment so the picker is discoverable before the user notices the small chevron.

### 2. Reduce competition between similar long titles in the overview

The overview repeats a document icon, strong title, preview, notebook, and timestamp for many closely related notes. The warm visual texture is attractive, but it gives similar workshop plans nearly equal weight. On mobile, multiple long titles make the list feel heavier than the editor.

**Recommended change:** slightly reduce preview contrast and tighten the relation between notebook and timestamp. Preserve full meaningful titles and let the current notebook or selected note provide the strongest emphasis. This is a typography and alignment adjustment; it does not need another metadata row.

### 3. Give the 320 px identity row and navigation drawer more room

The header fits a menu, two-line document title, picker cue, overflow, and synchronization status. I could use it correctly, but it feels compressed. The narrow navigation drawer also fits substantial navigation into a small scrolling area.

**Recommended change:** keep the title wrapping and use the existing status area more economically, for example with a compact synchronized icon whose accessible name remains explicit. Preserve the full status message when the state requires action. In the drawer, favor the user's current notebook and nearby destinations over evenly spaced navigation groups.

### 4. Refine sustained wide-screen reading

The desktop editor is comfortable, but long mixed-language paragraphs create a broad horizontal reading movement. The working-copy section headings help substantially.

**Recommended change:** offer or tune a narrower document measure within the existing editor surface. The first-look difference in heading treatment came from the documents' actual formatting: the original sections were paragraphs and the working-copy sections were headings. I do not count that formatting difference as a product interaction failure.

## Driver events retained

- One attempt to create a step module through a new short process was rejected by the execution service's process limit. The subsequent attempt to load that absent module failed. I switched to writing modules through the file tool and continued with the existing controller.
- The first export automation waited for a Playwright download event. The application had correctly opened Chrome's native save dialog. I inspected that actual dialog and completed it. The first keyboard Return left the dialog open; clicking its visible Save button completed the same export.
- An early post-import screenshot captured the loading skeleton. The later completed editor was inspected before making the product judgment.

These are recorded as driver or observation timing events. The core native writing workflow completed without an observed product failure.

## Selected visual evidence

- [Desktop working-copy reading](../../../../evidence/v08/final-native-cold-487/kanso-working-reading-1440.png)
- [390 px reading](../../../../evidence/v08/final-native-cold-487/kanso-working-reading-390.png)
- [Two-note picker at 320 px](../../../../evidence/v08/final-native-cold-487/kanso-two-note-picker-320.png)
- [Working-copy continuation at 320 px](../../../../evidence/v08/final-native-cold-487/kanso-working-edited-320.png)
- [Working copy after reload](../../../../evidence/v08/final-native-cold-487/kanso-working-reloaded-320.png)
- [Return to the unchanged original](../../../../evidence/v08/final-native-cold-487/kanso-original-return-320.png)
