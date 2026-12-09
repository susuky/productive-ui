# Shoe Repair — reviewer start

Shoe Repair is a local repair-shop workbench. A ticket contains the customer's original instructions, shoe condition, repair work, photographs, pickup arrangement, payment records, stage and working history. The review goal is to judge whether a shop worker can understand a ticket and carry a real repair through intake, correction, notification and collection.

## Run

From the Productive UI repository root:

```sh
python3 -m http.server 26781 --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-346/shoe/source
```

Open `http://127.0.0.1:26781/` in a fresh browser profile. The product consists of the complete files in [source](source/). It uses browser-native IndexedDB and a service worker; no build or dependency installation is required.

## Inputs

- [inputs/native-work.json](inputs/native-work.json) is the complete supplied native workspace: four tickets, their embedded original photos and histories, and one unfinished draft.
- [original-inputs](original-inputs/) retains all earlier supplied native inputs, original PNG and SVG media, and media provenance.
- [../new-work-inputs.json](../new-work-inputs.json) contains full intake material for a new work session. Its photo filenames refer to the original PNG files above.
- [outputs/native-work.json](outputs/native-work.json) is the complete resulting native workspace from the recorded implementation session.

Import a native workspace through **資料**. Preserve the input file and use the product's own file and transfer controls.

## Work session

Begin with an empty workspace and receive a new pair of shoes. Enter the complete instructions and customer notes, attach the original photo, set the quote and pickup arrangement, and save. Continue with the supplied populated workspace; read repair work and history, resume an unfinished edit, record partial and final payments, and correct a payment or stage. Prepare a customer notice and continue to collection. Search for a ticket, clear the search, and resume work. Close and reopen the product during the session. Export the complete native workspace, import it into another empty profile and continue working, including opening and downloading original photos.

Use desktop, 390 px and 320 px widths. Read long instructions and operate the controls with enlarged text and browser zoom. Assess the actual rendered empty, populated and editing states and the coherence of the whole work session.

The optional `?layout=receipt` URL renders the same native content in the alternative composition. Both routes share the same product features and storage.
