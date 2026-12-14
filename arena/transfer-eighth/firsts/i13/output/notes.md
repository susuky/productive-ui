# Standby

The active cue, trigger, action and note stay together above the following cue. The mark on the track follows the cue ID, with a gap between scene groups and a distinct fill for calls. The desk and sheet share the same underlying order. The phone switches between them without clearing the search. On desktop the G key calls the selected cue. Ctrl or Command with Z undoes the last action. Add Shift for Redo. Calling shortcuts pause in fields and dialogs.

## What changed during review

- The first narrow sketch wrapped LX 12.5 and its footer covered the next action. The side-by-side sketch kept the actions visible but split the department from its number. The shipped sign reserves one line for the label and gives the illustration the remaining room. The keys sit outside the scroll area.
- The first run lacked the shared styles after the responsive styles overwrote them. The initial locator also matched the pencil SVG. See firstLook.txt and failure1440.png. Split the stylesheets, scoped the selector to the button and reran. The initial icon class inherited container sizing in the search field. Scoped the icon names and checked desktop.png against first1440.png.
- The first small editor cut into the neighbor preview. Reduced the field spacing. Compare firstEditor.png with edit320.png. At double text size the show title broke into fragments, so the header now wraps its controls. Compare zoom320-before.png with zoom320.png.
- Initial axe results flagged the GO accessible name and a missing heading level in the narrow sheet. The final controls use their own text and retain the shortcut metadata. The sheet heading remains available to assistive technology. The audit logs retain both attempts and the final pass.
- Searching for 12 initially included C-012, a sound cue numbered 10. Numeric and department-number searches now target displayed labels. Text and full IDs remain searchable.

## Reproduction

Run node output/journey.mjs, node output/sweep.mjs, node output/keyboard.mjs and node output/audit.mjs from the run directory. Each launches its own loopback HTTP server at a nested path and closes its browser and server in a finally block. The journey downloads editable files and the full CSV. Python csv.DictReader independently read sheet.csv and its numerical order, IDs and field values matched the cues in rehearsal.json, including the initial line break, blank line, quotation marks and non-ASCII text.

The queue log pairs explicit queued command records with the first runner clock output of each of those commands. The first recorded pair has whole-second runner precision. Unmeasured network time, overlapping image retrievals and read-process requests are left in elapsed work.
