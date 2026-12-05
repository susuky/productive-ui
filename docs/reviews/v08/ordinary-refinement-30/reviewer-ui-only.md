# UI-only review package

## Entry points

Use a new browser profile with no saved site data. Begin with the product UI before opening fixtures. Use the desktop and phone sizes in the viewport list below.

- Gear / 借光: http://127.0.0.1:18901/studies/plain-brief-gear/refinement-11/app/
- Stillwork site: http://127.0.0.1:18901/studies/stillwork/refinement-29/
- Stillwork workspace: http://127.0.0.1:18901/studies/stillwork/refinement-29/demo/?scene=inbox&mode=after

The runtime serves the fixed review versions. No source inspection is required. Keep this package separate from implementation notes and prior reviews while forming the first-impression observations.

## Ordinary tasks

### Gear / 借光

Record a camera loan with a borrower, equipment name, dates and the complete handoff note. Return the item, lend it again, revisit its history and search for a phrase near the end of the note. Open the record and change a field. Try the keyboard and touch controls. Download a backup, import it in a separate empty profile, close the browser and reopen the imported work.

### Stillwork

Enter a conversation, save a reply, create and save a document, then move between the inbox and document. Reopen the conversation and read the full message and saved reply. Archive it, use Undo, and inspect the activity view with another date range. Download a reply and a workspace backup. Import the workspace in a separate empty profile, close the browser and reopen it.

Record the visible result after each task and compare the full authored values after transfer. Use the normal controls and the product’s own files.

## Input and transfer fixtures

The following files contain only task input and native application data:

- [Input text](../../../../evidence/v08/ordinary-refinement-30/ui-only-fixtures/inputs.json)
- [Gear native backup](../../../../evidence/v08/ordinary-refinement-30/ui-only-fixtures/gear-backup.json)
- [Stillwork native workspace](../../../../evidence/v08/ordinary-refinement-30/ui-only-fixtures/stillwork-workspace.json)

For manual entry, use the browser’s local date when recording a new return. The supplied transfer files retain their recorded dates. Set the browser timezone to Asia/Taipei for the original task’s regional date context.

## Viewports and interaction

Use 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420. Inspect normal text and true 2× text, including the HTML root. The shared `skills/productive-ui/scripts/text-enlargement.mjs` exports `enlargeText`, `observeEnlargedText` and `restoreText` for direct use with Playwright page evaluation. Retain complete element observations and native appearance. After the product replaces a rendered view, retain that observation and take a new snapshot for the new elements.

Inspect the actual reading end, the focused editor, the focused save control and open menus. Use keyboard input and trusted touch events in a touch-enabled browser context. Save your own observations before looking at implementation or comparative evidence.
