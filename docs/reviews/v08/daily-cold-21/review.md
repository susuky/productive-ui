# Independent daily-use review — cold 21

**Frozen: 2026-12-05 12:26:25.522684 UTC.**

| Candidate | Score | Would I switch for daily use? | Does this output meet the world-class UI/UX target? |
| --- | ---: | --- | --- |
| Training Atlas 21 | **78 / 100** | **No**, because the tested settings-to-set transition can save the wrong weight. | **No** |
| Kanso 20 isolated | **86 / 100** | **Yes** for daily writing and research notes, with occasional whiteboards. | **No** |

The rubric was written before opening the candidates. It assigns 25 points to core work, 20 to information and space, 20 to visual craft, 20 to persistence and recovery, and 15 to responsive/enlarged-text use. These are independent product judgments. No earlier score or desired result informed them.

## Training Atlas

### What already works well

The dark olive palette, pale active workout surface, and restrained lime accents form a coherent visual system. Today makes the active session unmistakable. Within the session, weight, repetitions, RPE, completion state, and per-hand units are legible and associated with the correct exercise. Completed sets fold away and leave the pending work prominent.

I authored a long bilingual session title and a five-paragraph note through the settings dialog, changed set values, recorded sets, and saved through the visible controls. At 320×568 and exact 2× text, I clicked the pending rowing weight field, entered **50**, moved by Tab to repetitions, entered **11**, recorded the set, and saved while offline. Reloading offline retained the six-recorded-set session and showed its local/pending-sync state. A completely fresh context logged in through the visible account/password form and read back **50 × 11**, the full title, and the full note. The original editing context's storage was not copied to that fresh context.

The actual CSV download contained 66 rows. Uploading that exact file through Atlas's training CSV input produced a native preview with 66 valid rows. The export UI also explicitly listed the fields its CSV representation omits. The file and import preview are retained.

### A1 — A fast post-settings edit can save the earlier weight

This determines my adoption decision.

I saved the session-settings title, then immediately entered **52.5** into the next visible set's weight input and **12** into its repetitions input. Before pressing Record, the visible weight had already reverted to **45**. Recording, saving, and reloading retained **45 × 12**. Both inputs were the visible controls, selected by role; this was not an input behind a modal.

An earlier sequence had entered **67.5 × 9** for bench set 3 but later read back **65 × 8**. A deliberate correction, with a pause before Save, persisted **70 × 10**. The targeted visible-input sequence reproduced the weight replacement in another set.

The practical consequence is an inaccurate training record during a normal transition from editing session details to logging a set. Save feedback and successful later synchronization preserve that inaccurate value. The observed sequence and values are in `atlas-observed-save-race.json`, the saved-state screenshot/DOM, and raw runner output. A source investigation belongs after this frozen review.

### A2 — The phone spends too much height before the next input

At **320×568**, the first pending rowing weight input starts at **y=493.015625** and is **48 px** tall. The bottom navigation overlaps much of that initial position. The long title is clamped, yet the status, timer/recovery controls, settings row, completed-exercise header, and next-exercise header still push the actual input near the bottom.

At **390×640**, that input starts at **y=445.015625**. At 2× text, scrolling reaches large, usable fields, and the actual 50 × 11 keyboard entry succeeded. The cost is repeated navigation through status and completed-work structure in the main logging flow. I would compact the completed exercise into a smaller summary and keep the next set immediately available after entering the session.

### Score

| Dimension | Points |
| --- | ---: |
| Core work | 21 / 25 |
| Information and space | 14 / 20 |
| Visual craft | 18 / 20 |
| Persistence and recovery | 14 / 20 |
| Responsive and enlarged text | 11 / 15 |
| **Total** | **78 / 100** |

## Kanso

### Why I would adopt it

The writing surface has a deliberate reading width, strong title hierarchy, compact formatting controls, and a calm visual rhythm. The mobile reading state removes much of the desktop chrome; at 320 px, the body begins at **y=143**. Focusing the editor brings formatting tools into the work area. Long bilingual text remains readable, and I performed actual title and body edits at exact 2× text.

I created an original long note through the UI and authored its paragraphs with keyboard input. I added an offline paragraph, observed **離線・待同步**, reloaded offline, reconnected, and opened a completely new browser context. The new context's note title and body matched the saved content, including the offline addition. Those outcomes make daily writing credible.

I also created native rectangles/ellipse/arrow and two native text objects through the drawing toolbar and canvas. The actual downloaded `.excalidraw` file contained five live objects, including both authored text strings. A fresh context read the original board, then imported that exact downloaded file into a separate new native board. The rendered text and objects reopened successfully. The actual PNG export was reopened in the browser at **680×225**. These are retained download files, not reconstructed substitutes.

### K1 — Reaching an enlarged drawing tool can move the canvas out of view

At **390×640** with exact 2× fonts on all current HTML elements, the native drawing toolbar overflowed horizontally. I brought its Text tool into view using browser element scrolling and clicked it. That scrolling also moved both native canvases to **x=-306**, with their right edge at **84 px**.

The large blank region that still looked like a working canvas was then the Excalidraw wrapper: a hit test at **130,370** returned the wrapper, and clicking or double-clicking there did not create a native text editor. The Text icon was visibly selected. Restoring normal text size returned the canvas to a usable position; normal mobile text entry then opened the native textarea and accepted the authored text.

This is a concrete accessibility and spatial-continuity problem. A document-width check remained 390 px while most of the actual canvas had moved outside the useful view. The toolbar needs its own bounded horizontal movement so reaching a tool preserves the canvas position.

### K2 — Short-screen drawing has too many competing control bands

At **390×420**, enlarged app navigation, board actions, native drawing tools, selected-object actions, and bottom navigation leave a very small contiguous canvas region. The same effect is visible at 320×568 when an object is selected. The drawing tools work best when collapsed, but editing is precisely when they are needed.

The next improvement should consolidate secondary actions into the existing board controls and preserve a stable canvas area through tool selection. The note editor already makes better use of this space by showing fewer controls while reading.

### Score

| Dimension | Points |
| --- | ---: |
| Core work | 23 / 25 |
| Information and space | 16 / 20 |
| Visual craft | 18 / 20 |
| Persistence and recovery | 20 / 20 |
| Responsive and enlarged text | 9 / 15 |
| **Total** | **86 / 100** |

I would adopt Kanso for desktop writing and research notes, using the phone to read and edit notes. Its enlarged mobile native-whiteboard path needs another iteration before I would call the whole output world-class.

## Test conditions and evidence

Candidates were served from the exact assigned paths:

- Atlas: `/tmp/atlas-v08/dist-iteration21-release`
- Kanso: `/tmp/kanso-v08/dist-iteration20-isolated-release`

Private fixture services used 6251 for Atlas, 6252 for Kanso, and 6253 for Kanso preview. Fictional data, credentials, and the private databases remain under the assigned evidence directory. The normal user databases and shared services were not edited.

The visual matrix covers **1440×900, 1024×768, 390×640, 320×568, and 390×420**. Every baseline enumerates **all HTMLElements**, including HTML, head/body, app roots, and hidden HTML nodes. Numeric computed line heights are doubled with font sizes. HTML is explicitly recorded as **16 → 32 px**. The accepted samples have **zero remaining replacement nodes, zero maximum font-size error, and zero maximum numeric-line-height error**.

Atlas session samples contain 1,055 HTML elements; the settings dialog sample contains 1,198. Final Kanso note samples contain 506 desktop and 515 mobile HTML elements. Kanso's native toolbar required a replacement-node round at 1024 px.

The initial inline-font approach caused the block editor to replace its content nodes. Those `kanso-note-*` samples are retained as intermediate observations and are superseded by `kanso-note-final-*`. The final approach applies absolute computed font values through an external test stylesheet and rebaselines current replacement nodes synchronously. It does not mutate note content. The first native-board 1024 sample is likewise superseded by the corrected current-DOM sample. `accepted-font-summary.json` identifies accepted evidence.

The worker kept authentic click, keyboard, form, drag/drop import, download, and reload operations. It never wrote application storage to manufacture authored content. Current DOM samples, original screenshots, original downloaded files, timestamps, runner output, and the immutable phase-one verdict are retained.

## Principal files

All evidence paths below are relative to `evidence/v08/daily-cold-21/`.

| Purpose | Files |
| --- | --- |
| Raw execution | `events.jsonl`, `runner-output.log`, `review-worker.py` |
| Frozen decision | `docs/reviews/v08/daily-cold-21/verdict-frozen.json` |
| Authored records | `authored-data.json`, private fixture databases |
| Atlas save defect | `atlas-observed-save-race.json`, `atlas-fast-visible-post-settings-save-reload.png` and `.json` |
| Atlas real 2× input | `atlas-mobile-work-input.png`, `atlas-mobile-work-font-samples.json` |
| Atlas persistence | `atlas-offline-reload.*`, `atlas-fresh-readback-sets.*`, `atlas-fresh-readback-note.*` |
| Atlas actual export | `downloads/atlas-training.csv`, `atlas-native-csv-import-preview.*` |
| Kanso persistence | `kanso-note-offline-edited.*`, `kanso-note-offline-reload.*`, `kanso-note-fresh-context.*` |
| Kanso native exports | `downloads/kanso-authored.excalidraw`, `downloads/kanso-authored.png`, `kanso-native-file-reopened.*`, `kanso-actual-png-reopened.*` |
| Kanso enlarged native-tool issue | `kanso-native-text-click-no-editor-2x.*`, `kanso-native-text-doubleclick-2x.*`, `kanso-native-text-normal-mobile-entered.*` |
| Final font evidence | `accepted-font-summary.json`, `kanso-note-final-*-font-samples.json`, `kanso-board-tools-1024-corrected-font-samples.json` |
| Geometry | `workspace-metrics.json` |
| Index and cleanup | `manifest.json`, `cleanup.json` |

Task ID: `bd63131e9c9840e5aed3923ed3dd7bff`. No application source or earlier review contents were read before this freeze.
