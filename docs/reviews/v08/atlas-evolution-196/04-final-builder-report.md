# Atlas evolution196 — final builder result

## Outcome and exact delivery

The three assigned P2 defects are corrected in a four-file thin frontend candidate. The final tested candidate is **`index-CItDdhC8.js`**, with root stylesheet **`index-JJgYWSqE.css`**. Typecheck04 and build05 both exited0. The UI retains its existing action footprint and native editing controls. Complete native backups now include actual pending local work and can be restored into an independent empty account when the server is unreachable.

The full regression reached86→88→90→92 native records, preserved complete draft/preferences/record metadata, and passed18 full original-media-byte comparisons. Source queued operations retained their original IDs, order and complete payloads throughout export. The original independent restore profile was continued through its first Save and successful completed export; its state was never reset to hide a failure.

The final delivery comprises:

- `docs/reviews/v08/atlas-evolution-196/final-candidate.patch`
- `docs/reviews/v08/atlas-evolution-196/changed-source-manifest.json`
- `docs/reviews/v08/atlas-evolution-196/fixed-source-manifest.json`
- `.artifacts/atlas-evolution-196/preimages/` and `postimages/`
- `.artifacts/atlas-evolution-196/dist-frozen/`
- `evidence/v08/atlas-evolution-196/10-complete-native-proof.json`
- `evidence/v08/atlas-evolution-196/12-closure-and-freeze.json`

All original failed runs, earlier candidate builds, screenshots, complete payloads and interrupted download files remain. This builder assigns no score. The sealed189 review remains untouched.

## Product changes

| Changed source | Existing problem | Result |
|---|---|---|
| `apps/web/src/pages/Training.tsx` | A completed session's menu was named Reuse, although attachment actions were inside it. | The same button says More / 更多 and has accessible name More actions / 更多操作. Its existing panel still contains workout images/videos and reuse commands. No extra permanent row is introduced. |
| `apps/web/src/pages/PlanEditor.css` | A6,779-character note occupied112px at ordinary desktop and phone widths. | The existing native textarea grows with content up to a viewport-relative cap. The wide/short native200 layout has a narrower cap so the entire footer remains usable. |
| `apps/web/src/components/BackupBundles.tsx` | Web Create backup first demanded successful synchronization; an online flag with an unreachable server blocked actual queued edits. An initial restore POST could similarly fail despite a usable local file. | Web export uses the existing complete native local exporter directly. Initial restore network failures can enter the existing empty-repository local restore path. |
| `apps/web/src/lib/offline-backup.ts` | Export preparation assumed a server acknowledgement even though current complete local rows were already merged into the native container. | A valid cached native source is reused and current saved rows, pending local edits, media and plan forms are merged. Existing snapshot preparation runs when the cache is absent/stale. |

The restore change is confined to an observed branch: the initial `POST /v1/backups/restore` throws a network failure without an HTTP status, the environment is web, and its message matches the existing `networkFailure` expression. Explicit HTTP rejection, data validation, abort and later restore-step failures retain their original handling. The existing native-bridge/server route is unchanged.

The existing local restore requires empty records, outbox and conflicts. A second restore against the populated90-record target displayed the existing empty-account refusal; complete records and outbox remained identical before and after. Normal online/server restoration retains its original route.

No format, table, dependency, new digest mechanism or parallel backup subsystem was introduced. The prior OPFS byte-lifetime repair remains in the source.

## Matched baseline and corpus

The baseline is the actual frontend copied at13:29 UTC: `index-KTQI4bNM.js`. The candidate uses fixed web source and111 small package source files (1,754,990 bytes); installed dependencies, backend source and large exercise media are shared read-only.

The full native input is185's reconnected output:

`evidence/v08/atlas-evolution-185/exports/final-019-reconnected-full-training-atlas-ea9bb5dc-ab0a-4eb3-86c5-2acff226e3aa.atlas`

This86-record file includes its recorded rep6→5 correction and London preferences. Its pending program form contains83 original native controls. The same complete file was imported through the native UI into independent baseline and candidate accounts.

The long note comes from189's retained original corpus:6,748 characters plus the original31-character revision suffix. The same6,779 characters were entered into the native note field. Native Undo returned the whole6,748-character body; Redo returned all6,779. The first Save and reload retained the exact complete note.

The original media are two185 PNGs (34,982 and37,775 bytes) and the189 route PNG (31,570 bytes). Their full original bytes were used, viewed and compared directly.

## Editor, discoverability and native scaling evidence

The completed-session menu and its attachment option were operated at desktop,390px and320px widths. Renaming the existing action exposes the panel's real scope without consuming another row.

The matched editor measurements are:

| Actual layout | Baseline native note height | Final note height | Verified action |
|---|---:|---:|---|
|1440×960 desktop |112px |460.796875px | Native Undo/Redo, first Save, reload |
|390×844 phone width |112px |405.109375px | Full note and all footer action hits |
|320×740 phone width |112px |355.1875px | Full note and all footer action hits |
|390×844, descendant text doubled |127.59375px |405.109375px | Root remains16px; field32px; all footer action hits |
|320×568 touch phone | Recorded separately |272.625px | Native Undo/Redo;48px Close inside dialog, Space closes |
|Native Chrome200%, original1440×960 viewport |112px |153.59375px | Actual inner720×480, DPR2, root16px; full footer; keyboard Save/Close |

The first candidate exposed a real defect at native200: an enlarged textarea pushed the three action centers outside the visible dialog. That failed candidate and evidence remain. The corrected rule applies only to width≥600px and height≤600px, preserving the already-passed320px phone reading area.

In the corrected first-Save run, actual Tab moved through Close, Discard draft and Create template. All three48px controls lay within modal y20…460; the Create template button occupied y410.367…458.367. Enter saved the complete6,779-character template, which survived reload.

The final CIt native200 continuation reopened the same saved complete note in a new browser, with its private server closed and offline already set in about:blank before first navigation. Native Appearance settings selected200%; no CSS zoom or device-scale substitution was used. Direct CDP and whole owned Xvfb-window images were retained and personally inspected.

Final CIt measured720×480, DPR2 and a16px root. Close, Discard draft and Save new version were all48px high, inside the dialog, and unobstructed at their centers. Actual Space on Close detached the modal. Complete native records/outbox remained identical. Appearance was restored to100%, measuring1440×960 and DPR1. See `09j-native200-visible-actions.json` and `raw/final-023-result.json`.

The restored83-control program draft was also verified on a touch390×844 profile. Its first Save button was48px high at y769…817 within modal y12…832; the actual click created the expected plan/version. No first Save was replayed after later download failures.

## Complete native backup and restoration

The canonical completed files are:

| Step | Native records | Complete native file |
|---|---:|---|
| Original185 reconnected input |86 | Original185 file above |
| Saved complete6,779-character template |88 | `exports/final-003-online-full.atlas` |
| Actual queued note; server stopped, browser online flag |88 | `exports/after-006-server-off-pending.atlas` |
| Whole-cold offline source, note plus original route PNG |90 | `exports/after-007-cold-offline-pending-full.atlas` |
| Independent empty-profile offline restore and re-export |90 | `exports/after-009-fresh-offline-reexport.atlas` |
| Restored account reconnected; original83-field draft first Save |92 | `exports/after-013-reconnected-restored-full.atlas` |
| Original source's first reconnect, queued work acknowledged |90 | `exports/after-014-source-reconnected-full.atlas` |

All196 paths above are relative to `evidence/v08/atlas-evolution-196/`.

The cold source began with every owned Chrome and private server closed. A new browser was already offline in about:blank before its first app navigation. The native UI retained the complete offline note and added the original PNG. Its90-record export contained three full media payloads. The three original queued operations were unchanged by export, including complete payloads, IDs and ordering.

The independent target was warmed while empty, then all owned Chrome/server processes were closed. A new touch browser began offline before navigation. The original mobile browser's online flag became true after navigation despite requests failing with `ERR_INTERNET_DISCONNECTED`. That original failure was preserved. The final CIt fallback let the same empty profile restore the complete90-record local file through the existing native workflow.

The fresh native re-export retained all90 records in exactly the same order, all original IDs, revisions, timestamps and nested data. Both pending draft forms and complete preferences were retained. The original83-field program draft matched every native control. After reconnection its actual first Save created exactly one plan and one version and updated its existing program.

The full proof contains18 direct original-byte comparisons across the relevant media frames. Every comparison passed. The record proof retains full before/after objects and every difference; no fields were silently normalized away.

### Explicit legitimate differences

- Every native export receives a new container ID and creation time; native record-entry serialization metadata follows changed header/owner bytes.
- Independent account restore remaps row `userId`, header `ownerId`, draft owner and draft-key owner prefix. Record IDs, order, revisions, timestamps and complete payloads remain exact in the fresh roundtrip.
- The source queue preserves its original operations. The new account uses the existing local-native-restore intent, rather than replaying source-device operation identities.
- The authored long template adds exactly a plan and a plan version. The complete offline session suffix changes its session note. The original route PNG adds exactly a media asset and media link.
- Source acknowledgement changes only the five recorded timestamps on the acknowledged session/media rows; complete domain values and revisions match the queued source payloads.
- Saving the original pending program draft adds its plan/version and updates that program's revision4→5, update time and one session entry. Full changes are listed in the proof.
- IndexedDB's storage `key` is intentionally absent from native RecordRow serialization. The initial interrupted-download comparison reported false because it compared these internal keys. The original false result remains; the subsequent full differences identify exactly90 or92 top-level key removals and no other domain-value change.

Authoritative proof: `10-complete-native-proof.json`, with complete comparison files under `raw/native/`.

## Build and test-input provenance

| Build | Role | Evidence status |
|---|---|---|
| `index-KTQI4bNM.js` | Actual matched baseline | Original baseline UI and queued-backup failure |
| `index-ClpnW6Pe.js` | First candidate | Real native200 footer defect retained |
| `index-cyNxY3tW.js` | Corrected layout/export candidate | Matched first Save, text2x, native200 keyboard Save, original cold90/3 source export |
| `index-CItDdhC8.js` | Final candidate | Adds the initial restore network-failure fallback; final touch restore/re-export,83-field Save, original-profile completed exports, final whole-cold native200 |

The final CIt change aftercyNx is confined to the restore network-failure branch. The original cold source90/3 payload is retained verbatim and used for CIt's independent restoration; it was not regenerated.

Typecheck03 originally failed because shared actual tests changed concurrently and imported a newly added `appearance.ts` absent from the candidate. The necessary small test sources and that source dependency were fixed into the candidate; the original error and capture moment remain. This test-input capture is outside the four-file product patch. Typecheck04 and build05 then both exited0. The final manifest names the exact fixed sources and build assets.

## Download completion investigation

Four original downloads did not reach a browser-completed event in the earlier profiles. Their names and `.crdownload` status were preserved:

1. Target92, mobile headless: a download began at14:37:59.761 and the browser later became unavailable. That first run did not capture a native exit signal.
2. Same target profile, installed Chrome152 headless: confirmed SIGSEGV about263ms after the download began.
3. Same target profile, Chrome152 headful: confirmed SIGTRAP about240ms after download start.
4. Original source90, Chrome152 headful after its first reconnect: confirmed SIGSEGV at the completion boundary.

The files had complete native framing, complete90/92 domain values and all three exact original PNG payloads. They were retained as interrupted files, never promoted to completed exports; the original partial downloads are available at the [historical release revision](https://github.com/susuky/productive-ui/tree/af86070e68417c0d305a4a725a20a40cea198f64/evidence/v08/atlas-evolution-196/exports). The original native comparison false result and all full differences remain.

Chrome stderr did not provide a decisive fatal assertion or stack. The local export uses copied byte-backed native chunks and a60-second object-URL release; the observed failures occurred within a fraction of a second. No application Blob/OPFS lifetime workaround was added.

Two clean controls then used the same successful90-record native file,390px mobile configuration, unchanged launch/security flags and the same online native import/export workflow:

| Runtime | Clean profile result |
|---|---|
| Google Chrome152.0.7977.82 | Completed native download; complete records/outbox unchanged |
| Chrome for Testing159.0.8154.6 | Completed native download; complete records/outbox unchanged |

The original source90 and target92 profiles subsequently completed their actual native downloads on CFT159, with complete records/outbox unchanged before and after. Their earlier Save/reconnect actions were not replayed.

The observed failure condition is the earlier profiles/transition history with the installed runtime; both binary versions pass the clean control. The exact browser failure cause was not established by a fatal trace. The accepted final export evidence consists of browser-completed native files and complete field/media comparisons. See `09g2`, `09h`, `09i`, `raw/cft-018-completed-exports.json` and the full interruption diagnosis.

## Preserved operational failures

The evidence also retains the original thin-tree missing-MCP import error, the baseline graceful server-stop timeout while Chrome held a connection, the mobile restore network failure, the post-restore translated-label locator timeout, the typecheck03 concurrent-test error, the old Playwright native200 screenshot artifact, the clean-CFT hidden mobile navigation locator timeout, and the final019 hidden-action gate failure.

The last gate failure came from two hidden exercise-picker buttons with0×0 rectangles. The three offered footer controls already passed their real rectangles/hits. Final022/023 retains those hidden entries in the raw inspection while evaluating the visible actions; actual keyboard Close and full native-window inspection then passed.

No original failure was deleted or rewritten. The earlier working report remains a historical progress record; this report gives the final outcome.

## Integration and closure

Root owns actual-source integration. Apply the four-file patch to a new thin copy of the current actual frontend, comparing each original preimage and preserving concurrent actual edits. The final manifest reports direct preimage/current-actual byte equality for those files. The candidate's fixed build inputs and exact CIt dist remain separate from any later merged build.

`.artifacts/atlas-evolution-196/prepare-merged-runtime-final.py` accepts `--dist`, `--work`, `--evidence`, `--port-base` and `--browser`. It prepares the same complete-input native stages in a new private runtime and does not execute them. It includes the five fresh stages in order and the optional owned-display native200 continuation; historical retry stages are excluded.

The final closure receipt lists exact owned PIDs, closed24410–24413 ports, the still-running19544 shared service, disk use below80%, and the removed inactive private profiles/state. All original native outputs, failures, screenshots, complete media and source pre/post files remain. No196 managed driver was opened; bounded children ran under root's existing driver.
