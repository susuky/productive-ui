# Coffee refinement 63 — close the recorded flavor truncation

## Result

The complete custom flavor `白桃烏龍 / white peach oolong` is preserved. The existing refinement 20 fix is already present in the canonical Coffee Notes app. All five canonical runtime files match refinement 20 by direct text comparison. This follow-up adds the remaining canonical full-browser offline continuity evidence; it makes no runtime changes.

The original ordinary-cold-46 score remains **89**. The sealed finding and original failed data remain available.

## Recorded failure and existing fix

Finding **C46-1** in the [sealed ordinary-cold-46 verdict](../ordinary-cold-46/phase1-verdict-sealed.json) reports the 25-character flavor being saved as the 24-character `白桃烏龍 / white peach oolon`. The original source input in [refinement 19](../../../studies/current-input/new-product/refinement-19/app/index.html) has `maxlength="24"`. The Add, save, and import code accepts the text it receives; the input cap truncates the authored value before those operations.

The existing [refinement 20](../../../studies/current-input/new-product/refinement-20/app/index.html) removes that input attribute and updates the HTML asset versions and service-worker cache from 19 to 20. `app.js`, `styles.css`, and `mark.svg` are unchanged between those refinements. The [retained source diff](../../../../evidence/v08/coffee-refinement-63/existing-refinement19-to20.diff) records the exact existing change.

The canonical [Coffee Notes entry](../../../apps/coffee-notes/index.html) already matches refinement 20 for `index.html`, `app.js`, `styles.css`, `sw.js`, and `mark.svg`. No copying or further source change is required.

## Reused authored and transfer evidence

The [original authored input](../../../../evidence/v08/ordinary-cold-46/authored-coffee.json) and [original authored-versus-native comparison](../../../../evidence/v08/ordinary-cold-46/authored-vs-native-all-fields.json) preserve the failed case.

The existing [refinement-20 follow-up comparison](../../../../evidence/v08/ordinary-cold-46/coffee20-followup-comparison.json) provides the successful matched continuation:

- All 19 authored/default field comparisons pass, including the full bilingual flavor, long recipe, and long notes with the recorded middle-paragraph edit.
- All 20 native note fields, including ID `cup-1796539979291-4ixo8`, match after save, reload, full browser close and reopen, UI export, fresh-profile UI import, and UI re-export.
- The only export-envelope difference is `exportedAt`, from `2026-12-06T06:54:04.838Z` to `2026-12-06T06:54:38.051Z`; the note data are equal.
- The existing `Aftertaste` envelope and `aftertaste.notes.v1` storage schema remain unchanged.

The source and fresh-profile transfer files are [coffee20-native-export.json](../../../../evidence/v08/ordinary-cold-46/coffee20-native-export.json) and [coffee20-native-reexport.json](../../../../evidence/v08/ordinary-cold-46/coffee20-native-reexport.json). The complete existing entry/transfer matrix was reused.

## New canonical offline continuity check

The finite run [offline1/report.json](../../../../evidence/v08/coffee-refinement-63/offline1/report.json) passed on **2026-12-06 at 09:55 UTC**, against `http://127.0.0.1:19544/apps/coffee-notes/`.

1. A new persistent browser profile starts with no stored authored Coffee notes.
2. The real Data → Import UI and file chooser import the existing refinement-20 native export. The recorded note is selected through its visible entry.
3. The saved note's 20 native fields and original ID match exactly. The full flavor is visible in both the list and detail view.
4. The browser context closes fully; its browser connection is false after closure.
5. A new browser process opens the same profile. Offline mode is set while its page is still `about:blank`, before its first navigation to the saved canonical note URL.
6. The first navigation returns HTTP 200 from the service worker. All 20 native fields and the original ID still match exactly, and the full flavor remains visible. A network request outside the service-worker scope fails.
7. The second browser closes fully. Both closure records show a disconnected browser, and the run records zero page errors.

The [online import screenshot](../../../../evidence/v08/coffee-refinement-63/offline1/canonical-online-import.jpg) and [offline full-reopen screenshot](../../../../evidence/v08/coffee-refinement-63/offline1/canonical-offline-full-reopen.jpg) preserve the canonical views. The offline screenshot was personally inspected: the complete flavor is readable in both locations, the selected note matches the original ID, and the retained long notes are visible.

| Check | Result |
| --- | --- |
| Existing original-to-saved authored/default fields | 19 / 19 equal |
| Existing saved/reloaded/reopened/exported/fresh-imported native note | 20 / 20 equal |
| Canonical runtime versus refinement 20 | 5 / 5 files equal |
| New canonical online UI import | 20 / 20 fields equal |
| New canonical first offline navigation after full close | 200, from service worker |
| New canonical offline native note | 20 / 20 fields equal |
| Browser instances closed | 2 / 2, disconnected |
| Page errors | 0 |

## Reproduce the focused supplement

Run from the repository root with the existing docs preview available on port 19544, using a new label:

```sh
/home/nvidia/ping/markword/.venv/bin/python -u docs/reviews/v08/coffee-refinement-63/offline-continuity.py --run-label offline-next
```

The [script](offline-continuity.py) reads the retained refinement-20 native export, imports it through the actual canonical UI, and writes its own new profile and evidence under the Coffee refinement 63 directories. The completed `offline1` run was executed once through the shared root worker; its [finite log](../../../../evidence/v08/coffee-refinement-63/offline1/completion.log) records both browser closures. No Coffee-specific long-lived worker or preview server remains open.
