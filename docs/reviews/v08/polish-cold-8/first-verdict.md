# First verdict — cold reviewer 8

Frozen: 2026-12-04, after real browser operation and screenshot inspection, before reading the design rubric, version mapping, prior reviews, implementation notes, benchmark outputs, product source, or patches.

## Decision

**I would choose anonymous MEND A for running the repair café on a phone.** I would use it regularly. It reaches a world-class level for the bounded six-session operating task I actually completed, with small clarity deductions recorded below. MEND B is also usable and trustworthy enough for regular work, but its extra discovery step for moving a conflicting session and its smaller conflict/note typography make it the weaker phone tool.

**I would use Squoosh regularly on desktop.** Its operated desktop comparison/inspection/export flow reaches a world-class level. Across the requested desktop and phone states as a whole, the result does **not** reach world-class UI/UX: the expanded Resize panel becomes practically inaccessible at 390×400. At normal phone heights, it is effective, and the downloaded files are useful.

These judgments refer to the operated workflows, not an untested whole-product or whole-skill claim.

| Product | Willingness for regular use | World-class for the operated scope? | Decisive visible evidence |
|---|---|---|---|
| MEND A | Yes; my preference for phone café operations | Yes, for this six-session assignment/move/note/reload/Undo/share workflow | The next available start is beside Starts; readable conflict text; the note itself is a large edit target; short-height editor retains Save; actual persistence, Undo and exports work. |
| MEND B | Yes, if this is the version available; I prefer A | Not quite | Find another time must be expanded before the move can be selected; conflict text is visibly smaller; note text and pencil are separate targets. Its fuller move preview and slightly denser short editor are good counterweights. |
| Squoosh desktop | Yes | Yes, for the operated photo comparison/inspection/export path | Large comparison canvas; explicit Fit; editable zoom; useful JPEG/WebP outputs; precise manual zoom/pan survives settings and responsive changes. |
| Squoosh across all tested phone states | Yes at normal height; I would avoid editing in the observed short-height state | No | At 390×400 with Resize open, the panel body disappears below the output bars; Width begins at y=402 and Height at y=453 while the document height is 400. A normal scroll-into-view attempt produces the same obstructed screen. |

## What I actually did

### Both anonymous MEND versions

1. Viewed the initial desktop schedule at 1440×900, then the phone schedule at 390×640.
2. Opened Toasters & kettles. A offered Move 11:30 directly; B required Find another time, then Move to 11:30–12:45.
3. Moved that session from 09:30–10:45 to 11:30–12:45 and added Marta Silva. Inspected the active editor at 390×400 and saved.
4. Opened Elliot's 15-minute overlap directly from Chairs, stools & small fixes. Kept Elliot on Chairs and saved; Lamps retained Priya. The schedule reached 0 overlaps and 0 unstaffed.
5. At 320×568, expanded the Chairs note and edited it to: “Oak stool ready; Sam collects at 13:15. Spare clamps in the blue crate.”
6. Reloaded. Reopened the note editor and verified the exact text. Used Undo after reload and verified the original note returned. Reapplied the new note, reloaded, and verified it again.
7. Downloaded CSV and HTML through Export. Opened both HTML outputs in the browser at phone size. The exports contain the moved time, the added volunteer, the resolved overlap and the edited note.

A and B each produced a 2,261-byte HTML file and a 975-byte CSV. The six exported sessions and note contents matched the operated schedule.

### Squoosh

1. Opened the included 2.8 MB Large photo; initial fitted zoom was 21%.
2. Set the left side to MozJPEG at quality 75 and the right side to WebP at quality 75. Inspected the image at 100% and deliberately panned by dragging.
3. Opened Edit, changed to a 390×640 viewport, expanded WebP settings, changed quality to 60, and downloaded the full-size WebP.
4. Enabled Resize by clicking its visible label; set width to 1280 with aspect ratio maintained, giving height 857.
5. Inspected 320×568 and 390×400 active states. Repeated the short-height state after waiting for layout to settle and attempted to scroll Width into view.
6. Collapsed the settings panel, dragged the horizontal comparison divider on the 320-pixel view, and downloaded the resized WebP.
7. Returned to 1440×900, confirmed 100% zoom and the same pan transform, downloaded the JPEG, then deliberately pressed Fit.
8. Opened each image download and verified its natural dimensions.

Actual outputs:
- MozJPEG quality 75: 862,478 bytes, 3872×2592.
- WebP quality 60: 509,042 bytes, 3872×2592.
- WebP quality 60 resized: 96,392 bytes, 1280×857.

The rendered canvas transform stayed `matrix(1, 0, 0, 1, 130, -75.2353)` through the deliberate settings and viewport changes. Fit reset the view only after I explicitly requested it.

## Visible reasons and retained deductions

### MEND A

The phone timeline gives time, activity, volunteer and conflict a clear order. Resolving Elliot's overlap is a direct choice between the two real sessions, with the remaining assignment visible before Save. Its large, readable handover note target matters more during a busy event than the decorative logo difference.

The abbreviated move action omits the destination end time until it is activated; B's fuller preview communicates this better. A's 390×400 editor shows less of the volunteer grid above its sticky Save row than B. The mobile header also hides the persistent “Saved on this device” wording that is visible on desktop. None of those observations prevented or confused the actual task completion.

### MEND B

B's heavier time fields and its move preview (“120 min later · same 75 min”) are helpful. Its compact desktop table fits more sessions in the same height. The phone workflow nevertheless asks for one extra disclosure before a move, and its smaller orange overlap explanation is less comfortable to read. At 320 pixels the isolated pencil takes space that A gives to the note's tappable text.

### Squoosh

The detail inspection feels direct: a large canvas, clear split handle, explicit Fit and editable percentage. Desktop-to-phone changes preserve the deliberate zoom and pan instead of unexpectedly resetting the inspected detail. Normal-height phone panels expose the output size and download action without losing the comparison entirely.

The short-height expanded Resize state is the consequential failure. The screenshot after a settled layout and the screenshot after trying to scroll Width into view are visually unchanged: the form body remains out of reach while both output bars stay fixed. The two-row view toolbar, preview minimum height, two output rows and active panel compete for the same 400-pixel height.

## Evidence inspected before freezing

- `a-phone-edit.png`, `b-phone-edit.png`, `b-phone-find-time.png`
- `a-short-active.png`, `b-short-active.png`
- `a-phone-resolve.png`, `b-phone-resolve.png`
- `a-320-notes.png`, `b-320-notes.png`, both note-editor and export screenshots
- Both exported HTML screenshots and both CSV contents
- `s-desktop-detail.jpg`, `s-desktop-edit.jpg`, `s-phone-preserved-detail.jpg`
- `s-phone-quality60.jpg`, `s-phone-resize.jpg`, `s-320-resize-active.jpg`
- `s-short-active-settled.jpg`, `s-short-width-scrolled.jpg`, `s-short-collapsed.jpg`
- `s-320-preserved-detail.jpg`, `s-320-divider-moved.jpg`, `s-return-desktop-preserved.jpg`
- `s-desktop-fit-final.jpg` and actual `s-webp-q60-1280.webp`

No page errors, console errors or HTTP errors were captured on the three instrumented product pages. Two automation locator problems were corrected through normal UI controls: the MEND Edit accessible name includes its session, and Squoosh's visible Resize label toggles the control while the custom thumb intercepts a direct native-input click. These are recorded separately from product failures.
