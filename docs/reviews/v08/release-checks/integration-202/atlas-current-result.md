# Training Atlas — current-source integration 202

**The merged frontend is deployed at [Training Atlas](https://app.training-atlas.workers.dev/).** The live page loaded `index-fZbC-Kf9.js` and `index-M1b0EOuT.css`, returned HTTP200, and produced no page errors in a fresh phone browser. The four changed source files match the merged build tested below.

## Product changes

| Observed problem | Current behavior |
|---|---|
| The workout menu was labelled Reuse although it also contained other actions | The same control reads More; its position and existing actions are retained |
| A complete long plan note occupied a fixed small writing area | The native textarea expands with its content, within the available viewport; short screens retain reachable Close, Discard and Save controls |
| A web backup required the pending local queue to finish server synchronization first | The complete native backup combines saved server frames, current local records, pending plan forms, preferences and original media |
| A browser could report online while the server was unreachable during restore | A failed initial network request uses the existing local restore path; an HTTP validation response retains its original error behavior |

The source change is limited to Training.tsx, PlanEditor.css, BackupBundles.tsx and offline-backup.ts. [The exact patch](atlas-actual-source.patch) is taken from the actual current preimages.

## Concurrent work preserved

The build captured 1,095 current source/configuration/test inputs and incorporated 21 paths changed since the earlier candidate input. Training.tsx already included lazy mounting of the expanded action panel and scrolling to a newly added block. Its initial three-way conflict is preserved; the final composition keeps both behaviors and applies only the two More label changes.

The other three edited files matched their captured preimages. All remaining captured files were still equal to current source before deployment. The backend service and process stayed unchanged. Deployment updated the four frontend source files and compiled static assets, retained previous assets, and atomically replaced index.html and sw.js.

## Verification on the exact merged build

TypeScript and Vite both exited0. Five fresh native stages then exercised the merged dist in private runtimes:

1. Import the complete original86-record native input; author the6,779-character plan note using the actual editor; save/reload and create a complete88-record native download.
2. Prepare an independent empty account and browser profile.
3. Close every owned browser/runtime, start a new browser offline before its first app navigation, edit locally and attach the original PNG. Create complete backups with the source server stopped, including the90 records and three pending operations.
4. Restore through the shipped native file chooser into the empty offline account. Re-export, compare the complete83-field unfinished plan form, and operate native Undo/Redo with the full long note at390×844,320×740 and320×568.
5. Reconnect the restored account, save its original unfinished form once, reload and export92 records. Reconnect the source account and export its90 records with an empty pending queue.

The direct recursive native comparison passed:

| Comparison | Observed result |
|---|---|
| Original86 records | Every original field and relative order retained except the explicitly assigned account owner |
| Empty-environment round trip | All90 records, original IDs, order, revisions, timestamps and nested data retained; only independent-account owner fields and draft owner keys differ |
| Pending operations during export | Full operation IDs, order and payloads unchanged |
| Original media |18 complete-byte comparisons passed against the three original PNGs |
| Long note |Complete6,779 characters present in every applicable native export |
| Preferences |Complete original preference data retained |
| First restored draft save |Exactly one new plan/version pair and its associated program update; full differences retained |
| Reconnected source |Pending payloads and revisions preserved; acknowledged-row timestamp changes listed in full |

The authored-note textarea measured460.796875px at1440px width,405.109375px at390px, and355.1875px at320px. The320×568 touch viewport retained a272.625px native writing area and a hit-tested, keyboard-operated Close action. The merged run includes the existing browser200 geometry case; the separate real browser200 window/keyboard evidence belongs to candidate196 and remains labelled with that build.

## Evidence

- [Current source input and merge record](../../../../../evidence/v08/release-checks/integration-202/atlas/qualified/current-source-inputs.json)
- [Build and typecheck](../../../../../evidence/v08/release-checks/integration-202/atlas/qualified/build-results.json)
- [Complete native comparison](../../../../../evidence/v08/release-checks/integration-202/atlas-native-current/10-complete-native-proof.json)
- [Native operation stream](../../../../../evidence/v08/release-checks/integration-202/atlas-native-current/operations.ndjson)
- [Actual deployment](../../../../../evidence/v08/release-checks/integration-202/atlas-deployment/deployment.json)
- [Fresh public browser observation](../../../../../evidence/v08/release-checks/integration-202/atlas-deployment/public-browser.json)

The first merge conflict, original candidate failures and original native inputs remain preserved. This report records implementation and measured behavior. A new independent visual judgment will use this exact merged build.
