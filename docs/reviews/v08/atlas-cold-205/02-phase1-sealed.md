# Training Atlas — independent cold product review 205

## Sealed verdict

**85.2/100. I would use it daily for my own strength training. It does not reach my preregistered world-class threshold.** First-sight recommendation passes at **16.2/20**: desktop 7.8/10 and phone 8.4/10. These appearance scores were sealed before the working journeys and remain unchanged.

This is the Phase 1 product verdict, sealed before reading `skills/productive-ui/SKILL.md`, any of its references, or the nine alternative skill projects. Phase 2 must not revise these scores.

Exact frontend: `.artifacts/release-integration-202/atlas-dist-current`, observed browser entry `http://127.0.0.1:24481/assets/index-fZbC-Kf9.js`. The evaluation used real app backends with exclusively owned state. No actual product source, database, configuration, service or Git operation was changed. Task: `82006b915b834e6986805592c816dd8f`.

## Scoring against the preregistration

| Dimension | Score | Reason |
|---|---:|---|
| First impression and visual craft | 16.2/20 | Restrained warm green canvas, clear typography, confident primary action and coherent navigation. The phone presents a convincing hierarchy. Desktop empty state is sparse and less distinctive. Fixed first-view score. |
| Information and action efficiency | 16/20 | A direct start action, visible set state and previous-set context support daily logging. Template setup and program scheduling require substantial navigation. Long plan notes push the start action far below the useful material. |
| Daily authoring and control | 17/20 | Sets, long observations, Undo/Redo, reload and next edit work. Based-on-template creation initially produced an empty exercise area; each exercise still needed to be added before its prescribed targets appeared. Attachment layout is less finished than the main log. |
| Resilience and data ownership | 23/25 | All 91 clean-workspace objects and all three original raster attachments survived a full native round trip. Next Save worked. Whole-browser/server cold offline entry, editing and reconnect worked. A restored image not previously opened online was unavailable for cold offline preview. |
| Inclusive layout and interaction | 13/15 | The 320 px set table remained operable; real 200% text retained the main fields and visible focus. Sidebar labels wrap heavily at 200%; mobile long-content and attachment layouts consume excess vertical space. |
| **Total** | **85.2/100** | **Daily-use threshold passes. World-class threshold of 90 plus first sight 17 fails.** |

The daily-use judgment follows the successful offline continuation of the numerical log and notes. For a workout that depends on a restored setup image, that image needs an online opening before arriving at a location without signal; the app's current offline message makes this boundary visible.

## Strongest observed outcomes

- From the empty phone view I created an original lower-body session, logged 95/97.5/95 kg × 5 at RPE 7/8/8.5, completed the workout, saved a reusable template, and scheduled that template in two different weeks of a four-week program.
- A 1,228-character original Chinese/English observation retained its text, punctuation and line breaks. Native keyboard Undo returned to the exact pre-edit string, Redo restored the edit, reload retained the entire note, and the next edit saved successfully.
- The set table works at 320×700 without horizontal page overflow. At 1440×900, text was truly doubled by setting each element from its measured font size to twice that size and doubling explicit line height; measured samples changed 15→30 px and 24→48 px. The main fields and keyboard focus remained visible. This was a text test, not a reduced screenshot or device-scale proxy.
- Previous workout context can be expanded directly below the current exercise, including warmup/work labels, weights, reps and RPE. This is useful during a session without a separate analytics detour.
- The original full backup exported from the clean authored workspace restored into an independent empty runtime and new Chrome profile. The destination reported **91 records and 3 attachments**. All record values were recursively compared, including all object IDs, array order, linked IDs, revisions, creation/update/deletion timestamps, schedule dates, draft state and nested data.
- The **94 allowed differences** consist of 91 record `userId` values, the header `ownerId`, one plan draft's owner-scoped storage key, and that draft's `ownerId`. Every old/new value and path is listed in `evidence/v08/atlas-cold-205/native/complete-roundtrip-comparison.json`. There were **zero unexpected differences**.
- All three original images were compared as raw bytes, preserving IDs and byte lengths: `squat-setup-205.png` 35,551 bytes; `hotel-carry-route-avery.png` 37,775 bytes; `bench-setup-avery.png` 34,982 bytes. The new original image also equals its pre-upload file byte for byte. These fixtures are original raster setup diagrams, not camera photographs.
- All owned Chrome processes and all owned app servers were closed. The new persistent-profile Chrome started at `about:blank`; offline mode was set before its first navigation. The app opened, showed the saved session and allowed a new offline observation. Reconnecting and reloading retained that exact text. A final full native comparison changed only the edited session's `data.note`, `revision` and `updatedAt`.

## Issues that keep it below world class

### 1. Reusing a plan still leaves assembly work

Selecting **Based on → Monday — Lower A** in the creation dialog produced a named active session with an empty exercise area. The native plan had four targets. After manually adding Barbell Squat, the prescribed 3×60 kg×5 and 180 s rest appeared beside it. This preserves useful reference data, but creates an unnecessary discovery and assembly step when the user's purpose is to repeat a known session. Evidence: screens 51–54 and 58; the full native record contains the plan targets.

### 2. Cold offline image preview after restoration fails

After successful native restoration and full byte comparison, a complete Chrome/server shutdown followed by an offline first navigation retained the session and attachment filename. Opening the restored image showed: `此裝置尚未保存可預覽的附件，重新連線後可開啟。` No corresponding image was rendered. The message was also Chinese in an otherwise English interface. Evidence: screen 69 and `offline_image_elements` in the event log. An explicit prepare-for-offline action or automatic local preservation during a complete restore would remove this gap.

### 3. Long plan notes displace the action

At 320 px, expanding the scheduled plan's original long note extended the document to 2,738 px. The **Start workout** action followed the whole note. A brief preview and a start action beside the plan title would make the plan useful at the moment of training. Evidence: screens 33–34 with their geometry/DOM snapshots.

### 4. Attachment and modal finish is weaker than the training table

The main log uses a light surface; editing and attachment dialogs switch to a much darker visual system. Attachment filenames sit in coarse gray preview buttons, wrap into multiple lines, and separate related controls into loose rows. The phone's empty exercise view also showed a large dark region below the light content. These surfaces feel less deliberately composed than the main numeric table. Evidence: screens 08, 15, 22, 55 and 66.

## Timing, method and retained failures

The first Start action was at 16:25:30 UTC; the reusable template was created at 16:28:49, **199 seconds of wall time including tool transport and note work**. The two-week program population took 94 seconds of wall time from first visiting Plans to the second saved week. These are upper bounds on active interaction, not a human typing benchmark. A 1.21-second automated three-set fill was too fast to represent normal use and is excluded from the efficiency judgment; the later paced input explicitly recorded each set and verified all persisted values.

Two reviewer errors were retained and corrected rather than counted as product defects:

1. An early `view_image` call emitted no image. A premature viewed-ledger entry and visual description were explicitly superseded before further navigation. The actual first desktop and phone images were opened at 16:25 UTC, and the fixed 16.2/20 score comes from those images.
2. The initial attempt to extract two supplied native image fixtures skipped a chunk envelope incorrectly. The malformed inputs were retained as `.invalid-extract.bin`, and the contaminated original workspace/export and failed restoration remain in evidence. Removing their attachment links did not remove the underlying media objects. A completely new clean runtime was then restored through the UI from the approved unmodified native seed. All portable-data scores come from that clean workspace plus correctly authored content and a valid new original raster, not the contaminated run.

Locator mismatches and the WebCodex tunnel timeout are retained in `failures.log` and the event log. A transport-unknown mutation was not reissued until the same driver's output and task state showed it had not executed. These harness failures do not affect the product score.

Native file reading uses the format's existing chunk labels to reconstruct its entries, then compares ordinary values and raw bytes. No digest, checksum, fingerprint or new integrity mechanism was computed or added.

## Evidence index

- Protocol: `docs/reviews/v08/atlas-cold-205/00-preregistration.md`
- Fixed first impression: `docs/reviews/v08/atlas-cold-205/01-first-impression-sealed.md`
- Full action/time/failure/viewed log: `evidence/v08/atlas-cold-205/events.jsonl`
- Screenshots and their UI snapshots: `evidence/v08/atlas-cold-205/screens/`
- New original input: `evidence/v08/atlas-cold-205/originals/squat-setup-205.png`
- Clean authored export: `evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`
- Independent restored export: `evidence/v08/atlas-cold-205/native/roundtrip-restored-full.atlas`
- Complete comparison and every allowed change: `evidence/v08/atlas-cold-205/native/complete-roundtrip-comparison.json`
- Final after cold reconnect: `evidence/v08/atlas-cold-205/native/final-after-cold-reconnect.atlas`
- Post-edit complete difference list: `evidence/v08/atlas-cold-205/native/after-restore-edit-and-cold-all-differences.json`
- Retained contaminated run: `evidence/v08/atlas-cold-205/native/source-full.atlas`

Disk was 69% by `df` at the start, below the strict 80% ceiling; the later direct used/total measurement was 64.82%. No repository or node_modules copy was made. Owned runtime state and profiles are under `.artifacts/atlas-cold-205/`. All process closure and final port checks are recorded separately after evidence collection.
