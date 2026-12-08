# Working decisions

## Brief

Studio receptionist/groomer → recognize the next appointment and its handling/pickup commitments → open the pet or create an appointment → a corrected booking, full original record, completed visit and retained intake → desktop and phone → full writing, original photos, edits and incomplete work survive interruption and transfer.

## Operated anchor

Productive UI directs its operational-dashboard entry to Vesper:
https://ui.oiloil.org/en/works/vesper/
https://oil-ui-gallery.vercel.app/works/vesper/live/index.html

Operated Needs attention, then Lumina AI detail. Inspected 1440×1000 and 390×844. Craft standard: aligned comparable times/values, quiet navigation and a visibly selected native record. Intended advantage here: preserve the full handling/pickup instructions and original pet image while the selected appointment and next action remain obvious. The reference's phone invoice table overflow is not adopted.

## Two directions before selection

A — Day ledger. A chronological appointment queue uses a confident time column and ruled warm-paper entries. Deep garden green selection, restrained orange appointment states and documentary pet photos establish a calm studio. The selected pet owns a contextual record pane; its actual name and appointment time carry the same hierarchy into editing.

B — Studio board. Large photographic appointment cards arranged by workflow state establish the pet first. Dark plum framing, editorial names and a centered record surface emphasize visual recognition. The same full record and edit fields remain operable.

Both use identical native data in the same browser origin. No abbreviated screenshot fixture. Select only after native desktop/phone and open-edit captures.

## Implementation choice

Static HTML/CSS/JS, IndexedDB for records and drafts with embedded original image data, native JSON export/import, and a service worker for the actual app shell. No framework or build step. A single native Chrome/CDP worker owns the server, profiles and browser processes.

Native transitions: booked → grooming → completed visit; correction retains an activity entry. Unfinished form values are retained as an explicit draft, including incomplete intake and photos. Complete records remain available in history. Export includes bookings, drafts and original images; import into a fresh profile is followed by a genuine scheduling edit.

## First observed refinement

Selected A. The board placed the main action near the bottom of a 1000px frame; the ledger kept it beside the selected record. The initial 320px record spent its first frame on repeated overview chrome. At 200% root text, fixed header groups overflowed and the active controls fell out of view. Reopening an editor retained its old scroll and clipped the first field label. A new booking for an existing pet showed only its new booking event, losing practical access to the earlier completed visit.

Iteration 1 gives the phone record its own focused surface, uses intrinsic wrapping for navigation/identity/form controls, resets new editor scroll, restores useful focus on close, and gathers all visits through the existing pet identity. It also resolves measured small-text/contrast/heading/name findings. The original first build, native screenshots, complete native export and failed text-scale observation are preserved.

## Second observed refinement

Both 200% modes completed a correction/save/return at fixed 390px with no horizontal overflow. The root-enlarged editor spent excessive height on a redundant Save draft action already supplied by its close control. Removed that duplicate action, kept the live saved-draft status and one primary Save, and sized the dialog title to remain a complete phrase. Resolved the independent axe findings for the focused phone page heading and the brand accessible name. Stop optional visual refinement after this round; finish the declared continuity and content checks.
