# System Design: make room for the explanation

System Design keeps its cool reading surface, green navigation and interactive system diagrams. The desktop reader removes a repeated unit strip, bringing the first topic 64 px closer to the top. Playback and direct step selection now share one desktop row, while the reading controls use larger text. [Matched measurements](products/system-design/comparison.json) · [Applied CSS](products/system-design/change.patch)

[Compare the desktop and phone views](https://susuky.github.io/productive-ui/cases/?case=system-design).

## The task and the existing strengths

The task is to open a lesson, follow a diagram through its steps, save a note or bookmark, and return to the same material. The existing app already supports named topics in the sidebar, exact-topic search, an interactive scene, progress, and a self-contained offline edition.

Its desktop view also placed a second strip of numbered units above the topic. The sidebar already supplied those destinations with full names. The strip consumed reading space while offering less context than the outline. Small labels in the toolbar and sidebar made controls harder to read beside otherwise comfortable body text.

## What changed

At desktop widths, the sidebar becomes the sole unit outline and the numbered strip is hidden. Anchor spacing follows the shorter header so navigation keeps the topic below the pinned toolbar. The toolbar's unit/chapter controls, bookmark and completion actions use 14 px text on desktop and 13 px on a phone, retaining their 44 px targets. Sidebar chapter labels and unit labels also increase in size. [Source patch](products/system-design/change.patch)

| Same first topic | Before | After |
| --- | ---: | ---: |
| Desktop visible heading, top position | 225 px | 161 px |
| Desktop unit/chapter text | 12.16 px | 14 px |
| Desktop bookmark/completion text | 11.84 px | 14 px |
| Phone unit/chapter text | 11.68 px | 13 px |
| Phone completion text | 11.2 px | 13 px |
| Phone visible heading, top position | 132 px | 132 px |

The phone reader keeps its existing composition. Its compact toolbar, readable paragraph width and stacked diagram remain in place. The measured desktop and phone views report no horizontal overflow or JavaScript errors. [Geometry and computed styles](products/system-design/comparison.json)

## The second pass

The first density improvement still left the scene's playback buttons and numbered steps on separate desktop rows. The next pass placed them together: previous, next, play and reset stay on the left; direct step selection uses the same row. Scene targets increase from 42 to 44 px. At phone widths, the controls wrap to preserve usable targets.

The scene was then exercised at 1440 and 390 px: next, previous, direct jump, reset, play and pause all passed, with 44 px targets. [Playback results](products/system-design/playback-results.json)

Entering from the actual Course Hub revealed a separate delivery problem: the host did not serve the course's published CSS and JavaScript routes. The host fix is documented in the [Course Hub case](coursehub.md). The final reader workflow was repeated through that real entry route, including chapter navigation and exact-topic search, so the selected heading remains below the pinned toolbar. [Course-entry results](products/system-design/workflow-results.json)

## Verified continuity

Six existing reading-continuity scenarios passed for this course: `index.html` and `offline.html`, each at 1440, 390 and 320 px. They cover exact bookmarks, saving and reopening a note, the mobile toolbar, a real export imported into a fresh browser context, and removing a bookmark before merging an older export. [Recorded output](products/system-design/continuity-results.txt)

Two final Course Hub flows also passed at desktop and phone sizes. They entered the course, changed chapters, searched for an exact topic, reopened bookmarks and notes after reload, and switched between unit and whole-chapter views. Both reported no HTTP or JavaScript errors. [Workflow results](products/system-design/workflow-results.json)

## Capture and source availability

The public comparison uses original text about a background thumbnail job: a fixed heading, paragraphs and diagram narrative in the actual first-topic structure. Navigation, diagram rendering and working controls remain the app's own. Before reconstructs the built stylesheet with the saved original reader and scene CSS; after uses the tested final CSS. Each pair has the same selected topic, fixture, viewport and initial navigation. [Fixture details](products/system-design/fixtures.json)

The geometry file comes from the same original course topic under each stylesheet. It includes visible heading rectangles and computed control styles; the public screenshots use the original fixture copy.

Source revisions: `38af82367b0fe50a93fd05c12343ca75f2aa8263` → `31a01cca246d538e8013ab69ecabfdc5a5283107`.

The course source is maintained in the owner's checkout. The public patch contains `source/reader.css` and `source/scenes.css`; the case also publishes the original fixture, screenshots and test observations. Full course content stays in the source checkout. [Source details](products/system-design/source.json) · [Independent visual review](products/system-design/independent-review.md)
