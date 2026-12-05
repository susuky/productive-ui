# First operated-product verdict — daily-and-mature-cold-17

Frozen at 2026-12-05T07:01:12.950337+00:00.

## Decision

| Product | Score | Adopt? | World-class in operated task? |
|---|---:|---|---|
| Atlas | 100/100 | Yes | Yes |
| Kanso | 96/100 | Yes | No |
| Squoosh | 98/100 | Yes | Yes |
| Editable architecture diagram | 100/100 | Yes | Yes |

## Basis

Fresh independent operation, with no target score. Candidate Skill, implementation source, candidate README, prior reviews and verification reports were not read before this freeze. Only operational WebCodex/workspace instructions and the neutral fixture setup preceded product use.

Each product was operated at desktop, 390 px, 320 px and short-height viewports. Actual computed text was independently doubled after responsive redraw; every font was snapshotted first. Long original input, open controls, keyboard operation, save/reload and real downloaded outputs were exercised. All private fixtures and raw evidence are identified in provenance.json.

Scores use ten criteria from 0–5, summed and multiplied by two. Each 5 below names an observed strength. Deductions name a user consequence.

## Atlas — 100/100

Adopt for the operated daily training/recovery task. The observed task is world-class: a clear next action, reliable partial-work recovery, usable small-screen forms and a correct portable result.

| Criterion | Score | Observed strength or deduction |
|---|---:|---|
| first impression | 5 | The pale active-workout panel immediately gave me a concrete next action while recovery and sleep remained visible. |
| composition | 5 | Workout hierarchy, set progress, recovery numbers and trend chart occupied coherent groups without a wall of equally weighted cards. |
| typography | 5 | Large current values and quiet units made the dashboard scannable; the 320 px diary and doubled text form retained readable labels and editable values. |
| assets/character | 5 | The dark green/lime training identity, restrained purple sleep chart and consistent line icons made the product recognisable throughout the operated route. |
| finish across states | 5 | Recorded sets compacted into a completed history, the next set stayed editable, and the reopened diary retained the long discomfort and note text. |
| discovery/completion | 5 | I found Continue training, recorded two own sets, saved the workout, updated body status and exported a CSV containing both new sets. |
| continuity/control | 5 | A partially entered 62.5 kg x 9 set survived navigation and reload before completion; the saved health diary reopened with exact entered text. |
| responsive/accessibility | 5 | The active diary worked at 320 px and a 390x420 short viewport; independently doubled text still permitted scrolling to and activating Save. Keyboard Enter and numeric arrow keys worked. |
| frontend behavior | 5 | Save/reload and decoded CSV agreed on 67.5 kg x 6 and 62.5 kg x 9. Updating one private record did not interrupt the ongoing workout. |
| fit to brief | 5 | The operated training/recovery task connected current readiness, actual set logging, a personal body diary and a portable training export. |

## Kanso — 96/100

Adopt for source reading, notes and native research mapping. The operated task falls short of world-class finish because a default annotation is faint and enlarged interface text paints over it. The saved work and native exports are sound.

| Criterion | Score | Observed strength or deduction |
|---|---:|---|
| first impression | 5 | The quiet document-first screen gave search, a note list and writing space immediate priority. |
| composition | 5 | Collapsing navigation produced useful source-and-note reading columns; the phone turned that workspace into selectable reading views with a full-width document. |
| typography | 4 | A newly created default sticky used #d4a62a text on #fef5d4 at 18 px, a measured 2.07:1 contrast. Its own multi-line research instruction was visibly faint and slower to read. |
| assets/character | 5 | The green ink, restrained note chrome and native connected canvas supported research work without decorative clutter. |
| finish across states | 5 | Long titles, substantive mixed-language paragraphs, saved indicators, the note chooser and native deletion/Undo all retained a coherent visual treatment. |
| discovery/completion | 5 | I wrote and reopened my own research note, read a long source beside it, inserted the note into a native canvas and obtained actual Markdown and Excalidraw exports. |
| continuity/control | 5 | Ctrl+Z removed a wrong note sentence; native board Delete/Undo restored the sticky; moving it and reloading preserved its text and geometry in the downloaded scene. |
| responsive/accessibility | 4 | At 390 px with actual DOM text doubled, the canvas Enter/Ctrl help became three painted lines over the first lines of the selected sticky. The instruction and annotation compete in the same pixels, obscuring the note being worked on. |
| frontend behavior | 5 | Normal clipboard input, reload, native edits and parsed exports retained substantial user content. Markdown contained the English decision log and the five-minute follow-up plan; the scene retained the full sticky originalText. |
| fit to brief | 5 | The operated task connected a long source, an original synthesis note, a native linked research map and editable exports. |

## Squoosh — 98/100

Adopt. The operated optimization and recovery task is world-class: immediate visual feedback, correct exported pixels, usable compact controls and fast recovery. The initial JPEG default is a poor match for this particular RGBA input.

| Criterion | Score | Observed strength or deduction |
|---|---:|---|
| first impression | 5 | The single large open/drop target and concrete examples made starting an image job obvious. |
| composition | 5 | Original and result share a movable comparison boundary; resize and codec controls sit beside the visual decision and byte-size result. |
| typography | 5 | Input/output sizes, codec names and quality values remained legible in the compact phone editor and independently doubled-text state. |
| assets/character | 5 | The distinctive pink entry point, vivid cyan edit controls and dark comparison surface serve the image task and remain consistent. |
| finish across states | 4 | My transparent 19.8 kB calibration PNG initially became a 59.8 kB MozJPEG preview with black transparent areas. A suitable transparent, smaller result required a codec change; the size increase was visible in the UI. |
| discovery/completion | 5 | I resized to 480x320, selected WebP quality 60, compared/panned/zoomed and downloaded an actually decoded RGBA image. The malformed-input screen supplied a working Choose image recovery. |
| continuity/control | 5 | A keyboard-adjusted quality of 66.9 was saved as a side preset, changed to 33 and restored to 66.9. Closing/replacing an invalid image returned me to a productive editing state. |
| responsive/accessibility | 5 | Active controls, menus and download remained usable at 390 px, 320 px, short height and actual doubled text. Keyboard traversal skipped visually collapsed controls. |
| frontend behavior | 5 | PIL decoded the downloaded WebP as 480x320 RGBA with alpha range 0-255 and the replacement PNG as 960x640 RGBA. The outputs matched requested settings. |
| fit to brief | 5 | The image-editor task ended with verified deliverable pixels, useful comparison, reversible preset changes and recovery from a rejected file. |

## Editable architecture diagram — 100/100

Adopt. The operated architecture-delivery task is world-class: the brief is readable in the shared SVG and the delivered native scene supports consequential editing, saving and fresh reopening.

| Criterion | Score | Observed strength or deduction |
|---|---:|---|
| first impression | 5 | The PDF-to-cited-answer headline and two restrained colour zones immediately established the system's purpose and its two workflows. |
| composition | 5 | Upload/parse and ask/cite paths are separated while repeated components are explicitly identified as the same API, web app and index; routing remains readable at a 680 px delivered width. |
| typography | 5 | The actual delivered SVG retained readable node labels, relationship labels and the page-citation footer at README size. |
| assets/character | 5 | Dark service nodes, outlined infrastructure, a simple reader icon and teal/purple process colours create a coherent architecture artifact. |
| finish across states | 5 | Overview, upload and question modes guide attention consistently; the mobile alternative remains a readable workflow rather than a tiny forced diagram. |
| discovery/completion | 5 | The export menu delivered real SVG and Excalidraw files; the latter opened in the official editor as 79 native elements with 14 bound arrows. |
| continuity/control | 5 | In the official editor I moved the Worker group by +25 x/-12 y, saved an actual native file and reopened that saved file in a fresh private editor context. Group text and connected arrows retained native structure. |
| responsive/accessibility | 5 | Phone, 320 px, short viewport and actual independently doubled text kept preview mode controls and the mobile flow readable and reachable. |
| frontend behavior | 5 | Preview modes worked and the exported scene's native geometry/bindings changed coherently after the editor move; the saved artifact survived fresh reopening. |
| fit to brief | 5 | The deliverable shows Google sign-in, web/API, PostgreSQL metadata, original PDFs in object storage, queue/parse worker/index, retrieved passages, LLM answers and source-page citations. |

## Concrete findings

Kanso default sticky text is #d4a62a on #fef5d4 at 18 px, measured 2.0701128886297253:1. I created the sticky through the interface and changed only its text. It is visibly faint. See kanso-sticky-contrast.json, kanso-own-sticky-edit.png and the downloaded native board.

At 390×640 with independently doubled DOM text, the Kanso Enter/Ctrl helper paints over the selected sticky. Approximate screenshot pixel bounds: hint x52–390/y264–355; sticky x82–305/y298–486; shared region x82–305/y298–355. The helper competes with the annotation in the same pixels. See kanso-canvas-menu-mobile-2x.png and its computed-font snapshot.

Squoosh initially selected MozJPEG for my transparent technical PNG: 19.8 kB became 59.8 kB and transparent regions appeared black. Selecting WebP produced the requested transparent 480×320 result. The default cost a codec-selection step for this input.

## Output evidence

Atlas exported a parsed 64-row CSV containing my 67.5 kg × 6 and 62.5 kg × 9 bench sets. Partial set input survived navigation and reload. The body diary reopened with exact long text.

Kanso retained my substantial mixed-language note, recovered an intentionally wrong sentence with Ctrl+Z, read a long source beside it, and exported actual Markdown plus an 18-element native board containing my inserted note and four-line sticky. Native Delete/Undo, move and reload preserved work.

Squoosh exported decoded 480×320 RGBA WebP with alpha range 0–255, then decoded 960×640 RGBA PNG after malformed-file recovery. Comparison, pan/zoom and preset restore to keyboard-adjusted quality 66.9 were operated.

The diagram SVG was visually inspected at 680 px. Its downloaded Excalidraw scene contained 79 native elements and 14 bound arrows. A clean official-editor import, consequential Worker group move (+25/−12), actual downloaded save and fresh private-context reopen retained the group text, geometry and native bindings.

## Probe corrections and freeze

The provenance records unsuccessful probes and corrections. Rich-text synthetic insertion was replaced with ordinary clipboard input; native summary menus were selected correctly; collapsed Squoosh controls were visually and keyboard inspected; native file picker automation was replaced with actual file drop and ordinary download. An exploratory rectangle-only edit was discarded before the clean native group edit. These are not product defects.

Atlas note textbox accessibility is correctly named 備註. The initial label locator mismatch and opening-animation screenshot are not deductions. Kanso’s duplicate first paragraph came from reviewer input retries.

The complete criterion-to-evidence mapping is criterion-ledger.json. Exact URLs, inputs, timings, read files, helper execution, viewport/font methods, failed probes and corrections are in provenance.json and evidence/v08/daily-and-mature-cold-17/operations.jsonl.

This first verdict is frozen. Phase 2 findings will use separate files. No product source or frozen candidate artifact was modified.
