# Review 258 artifact index

## Judgments and operation

| File | Purpose |
|---|---|
| rubric.md | Criteria committed before opening either product |
| first-impressions.md | Initial desktop/phone impressions, with the later transition observation |
| REVIEW.md | Sealed independent product judgment and complete observed journeys |
| verdict.json | Sealed numeric scores and world-class decisions |
| REPRODUCE.md | Native launch commands, exact sources, private state paths and UI import steps |
| launch-owned.py | Complete native-runtime launcher with private data paths |
| browser-driver.mjs | Persistent native-browser driver |

## Selected evidence

Evidence root: `evidence/v08/actual-cold-258/`.

| Milestone | Atlas | Kanso |
|---|---|---|
| Settled desktop | atlas-09-populated-settled.png | kanso-06-first-populated-desktop.png |
| Phone first impression | atlas-08-first-populated-phone.png | kanso-07-first-populated-phone.png |
| Complete original | atlas-10-original-record-mixed.json | kanso-12-second-original-interview.json |
| Correction reopened | atlas-14-correction-committed-journal.json | kanso-10-correction-committed-reopen.json |
| Draft before restart | atlas-17-unfinished-notes-phone.png | kanso-15-unfinished-capture-phone.png |
| Whole restart readback | atlas-18-whole-reopen-draft.json | kanso-18-whole-reopen-draft.json |
| Offline work | atlas-19-offline-save-first.json | kanso-19-offline-edit-first.json |
| Offline reload ready | atlas-21-offline-note-reopened.json | kanso-21-offline-reload-ready.json |
| Reconnected | atlas-22-reconnected-synced.json | kanso-22-reconnected-synced.json |
| Fresh native restore | atlas-39-fresh-restore-completed.json | kanso-29-fresh-restored-ready.json |
| Fresh draft | atlas-40-fresh-original-note.json | kanso-30-fresh-restored-capture-draft.json |
| Subsequent work | atlas-44-recorded-set-and-note-phone.png | kanso-38-restored-capture-next-edit-phone.png |
| 200% text | atlas-45-phone-text-200.png | kanso-39-phone-text-200.png |
| Native search | — | kanso-42-native-search-result.png |
| Final export | atlas-50-final-native-export.json | kanso-43-final-native-export.json |

Each ordinary screenshot has a matching DOM JSON. First in-progress observations remain separate from subsequent committed states. The report explains the timing differences.

## Native files

| Artifact within evidence root | Contents |
|---|---|
| native/atlas-after-review.atlas | 91 records / 3 attachments; used for fresh restoration |
| native/kanso-after-review.zip | 12 notes / 10 attachments / unfinished capture and original draft file |
| native/atlas-final-after-next-edit.atlas | 91 records / 3 attachments after next edits and set logging |
| native/kanso-final-after-next-edit.zip | 13 notes / 11 attachments after committing the original capture |
| native/atlas-restored-*.png | All 3 original Atlas images downloaded from the fresh runtime |
| native/kanso-restored-* | All 10 original Kanso attachments downloaded from the fresh runtime, plus the original draft attachment |

`native-file-open-results.json` records the opened PNG dimensions and readable text/CSV contents. `final-native-content.json` records final native archive counts.

## Run lineage and closure

- `run-linkage.json`: exact source, dist, input, profile, state and process linkage.
- `whole-server-close.json`: observed closed main ports between the first and reopened runs.
- `cleanup.json`: final owned-resource closure.
- `enlargement-method.json`: actual font-doubling method and the supplementary scaled-capture observations.
- `artifact-index.json`: complete screenshot, DOM and named native-artifact path inventory.

Durable task: `f0b08a7a853744519c0c0e8e90918008`. Browser-driver process: `e23e619b1b0b4462a59f009670dc1e8f`, completed with exit code 0.
