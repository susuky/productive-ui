# Shoe reviewer entry

## Product and goal

Shoe Bench is a local repair-shop workspace. Each repair ticket contains the customer, original shoe condition, complete repair instructions, customer notes, original photographs, quote, recorded payments, pickup time, progress and history. Unfinished forms remain available as drafts.

## Run the complete candidate

From the repository root:

```sh
python3 -m http.server <reviewer-owned-port> --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-310/shoe/source
```

Open the local root URL in a genuinely empty browser profile. The candidate is a complete static application. It needs no external account.

## Complete inputs

- `reviewer-inputs/native-work.json`: the complete original two-ticket workspace, including full text, history, unfinished drafts and embedded original photographs.
- `reviewer-inputs/records.json`: the original record input reference.
- `reviewer-inputs/new-intake-291.json`: complete inputs for another repair ticket.
- `reviewer-inputs/new-after-import-291.json`: complete inputs for a new repair ticket after workspace transfer.
- `reviewer-inputs/lin-oxford-original.png` and `reviewer-inputs/chou-canvas-original.png`: full original 1600 × 1200 image files. Their accompanying SVG files and `media-provenance.md` record the original fixture provenance.

Use the application's data entry to import the native workspace. Retain every original string and original media file while operating the product.

## Review surfaces

Start with the empty workspace and the imported workspace. Work through full intake, existing drafts, photos and original-photo downloads, text correction, quote and payment work, partial payments, Undo, repair completion, notification, pickup, cancellation and restoration. Read the available history and operate whole-workspace transfer.

Exercise desktop, phone, keyboard, touch, enlarged text and native browser zoom. Use separate empty profiles for restored work. Continue with a genuine complete new repair after import, export the resulting workspace and restore that final file again.

The executable candidate lives entirely in `source/`.
