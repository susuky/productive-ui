# Cue and Shoe Repair refinement 346

The maintained products are implemented in [cue/source](cue/source/) and [shoe/source](shoe/source/). Both default to composition A. The complete supplied native workspaces, earlier inputs and original media remain available, alongside the complete resulting native workspaces.

| Product | Supplied native workspace | Resulting native workspace |
| --- | --- | --- |
| Cue Desk | 4 shows, 16 tasks, 1 draft; 15,214 bytes | 6 shows, 20 tasks, 2 drafts; 22,627 bytes |
| Shoe Repair | 4 tickets, original photos and history, 1 draft; 7,114,549 bytes | 6 tickets, original photos and history, 1 draft; 9,944,154 bytes |

These are native product exports. All records, paragraphs, histories, photographs and drafts are retained in full.

## Start and exact deliverables

Use the neutral product briefs for an independent work session:

- [Cue REVIEWER-START](cue/REVIEWER-START.md)
- [Shoe REVIEWER-START](shoe/REVIEWER-START.md)

From the repository root, run the two static products in separate terminals:

```sh
python3 -m http.server 26780 --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-346/cue/source
```

```sh
python3 -m http.server 26781 --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-346/shoe/source
```

Open `http://127.0.0.1:26780/` and `http://127.0.0.1:26781/`. Each product works directly from its source files. There is no build step or dependency installation.

| Deliverable | Cue | Shoe |
| --- | --- | --- |
| Complete runnable source | [source](cue/source/) | [source](shoe/source/) |
| Unmodified 310 source | [before-source](cue/before-source/) | [before-source](shoe/before-source/) |
| Complete latest 316 input | [inputs/native-work.json](cue/inputs/native-work.json) | [inputs/native-work.json](shoe/inputs/native-work.json) |
| Complete earlier supplied inputs and media | [original-inputs](cue/original-inputs/) | [original-inputs](shoe/original-inputs/) |
| Complete final native output | [outputs/native-work.json](cue/outputs/native-work.json) | [outputs/native-work.json](shoe/outputs/native-work.json) |
| Reviewable source change | [source.patch](cue/source.patch) | [source.patch](shoe/source.patch) |
| Exact path map | [SOURCE_MAP.json](cue/SOURCE_MAP.json) | [SOURCE_MAP.json](shoe/SOURCE_MAP.json) |

[New work inputs](new-work-inputs.json) contain the entire authored show, task, intake and handover material. [EVIDENCE.md](EVIDENCE.md) indexes the observed results. [REPRODUCE.md](REPRODUCE.md) describes the runtime and native interaction runs.

## Implemented behavior

### Cue

The empty workspace now uses a compact green call sheet, a lime vertical spine and the existing arrow identity. Its heading and creation action occupy the top working area. Ruled paper structure gives the empty surface a deliberate shape without adding explanatory copy or invented content.

An existing task edit control changes to **續編** when that task has unfinished work. Its accessible name includes the task's complete title. The show edit control also exposes an unfinished edit directly. The marker occupies the existing control position; there is no extra status row.

Completion now has **Undo and Redo** in the existing work toolbar. Recovery changes the completion field and records the action in history. Notes edited after the original completion remain intact. A fresh completion action clears the prior redo. Application shortcuts use Ctrl/Cmd+Z and Shift+Z outside text inputs and open editors; native text correction remains in the browser's input history.

The chosen populated composition retains a single time-ordered list of remaining work, with completed tasks retained below. Full task notes, show instructions, history, search, filters, assignments and draft recovery remain available.

### Shoe

The complete repair work and customer instructions now follow the compact identity and pickup block, ahead of the financial summary in the document order. On desktop, repair work occupies the broad right column; identity, photo, pickup and compact accounting share the left side. On narrow screens, the full repair text follows the identity and pickup block. Financial values remain grouped together with their existing secondary menu.

For the identical 316 selected ticket at 320 px, the repair paragraph moved from **y523.73 to y360.75**, a gain of **162.98 px**. The text increased from the measured earlier 15.36 px body size to 16 px. The result is recorded in [installed-upgrade-fixed.json](../../../../evidence/v08/cue-shoe-refinement-346/installed-upgrade-fixed.json).

Payment and stage recovery both include **Redo**. Payment undo annotates the original payment event and appends the correction; redo appends the reapplied payment. Stage undo retains its original event and records the reverse transition; redo restores the transition and its original stage timestamp. Full customer instructions, photos, pickup arrangements and unrelated later edits survive these corrections.

The actual payment submission control displays **記錄收款** and exposes exactly the same accessible name. Other save modes use their corresponding visible labels. Search retains the prior ticket identity while filtering; clearing the search returns to that ticket.

Editing now keeps the background list and status stable during native typing. Every input still enters the serialized durable draft writes. Monetary output updates run for monetary fields. This fixes the observed split native Undo transaction while retaining complete draft persistence and storage error feedback.

### Installed source refresh

The source HTML, JavaScript registration and service-worker precache use an explicit `r346-final` release label. The HTML points to versioned application and stylesheet URLs, and the workers cache those exact URLs. Each cache name includes its registration scope. The release label is a literal source version.

A warmed 310 installation was exercised with its entire native workspace before switching to the maintained source. The corrected first reload loaded application and stylesheet bytes matching the intended source, with complete native values and export bytes unchanged. Cold navigation additionally compared the actual cached HTML, application and stylesheet bytes against the final source files.

## Two actual compositions and selection

Both routes were rendered with the same complete 316 native input. Empty, populated and active original-draft states were captured at **1440×1000, 390×844 and 320×568**. Native exports from A and B were compared as whole files and complete JSON values for both empty and populated workspaces. Additional active-end views retain the lower portions of the long original drafts.

| Product | A — selected default | B — retained actual alternative | Reason for selecting A after inspecting the renders |
| --- | --- | --- | --- |
| Cue | Green call sheet; single remaining-work chronology; centred editor | Cream board; show cards across the top; department columns; full-height side editor | A keeps the next outstanding times in one reading path. B puts 18:35, 18:10 and 17:40 in separate department columns, then stacks those groups on phones. A's lime spine and green mass remain recognizable in the actual thumbnails. |
| Shoe | Numbered ticket stub; compact identity; repair work early; centred work editor | Centred receipt; enlarged photo above the work on phones; two instruction columns on desktop; broad bottom editor | A gives the working text substantially earlier space. For the same job-2 content at 320 px, its repair paragraph begins at y360.88; B begins at y573.62. At 390 px the corresponding values are y360.75 and y575.87. Both use 16 px text with 28.8 px line height. |

The alternative Cue route is `?layout=board`; the alternative Shoe route is `?layout=receipt`. Their source and full-content evidence are retained.

- Cue comparisons: [desktop](../../../../evidence/v08/cue-shoe-refinement-346/final-cue-comparison-1440.jpg), [390](../../../../evidence/v08/cue-shoe-refinement-346/final-cue-comparison-390.jpg), [320](../../../../evidence/v08/cue-shoe-refinement-346/final-cue-comparison-320.jpg), [thumbnails](../../../../evidence/v08/cue-shoe-refinement-346/final-cue-thumbnail-comparison.jpg).
- Shoe comparisons: [desktop](../../../../evidence/v08/cue-shoe-refinement-346/final-shoe-comparison-1440.jpg), [390](../../../../evidence/v08/cue-shoe-refinement-346/final-shoe-comparison-390.jpg), [320](../../../../evidence/v08/cue-shoe-refinement-346/final-shoe-comparison-320.jpg), [thumbnails](../../../../evidence/v08/cue-shoe-refinement-346/final-shoe-thumbnail-comparison.jpg).

## Real native work and correction

The Cue session created a complete winter-evening show and two fully assigned tasks, completed a task, changed its handover notes, and exercised touch Undo/Redo while retaining the later text. A second task was left as a new unfinished draft. Offline work added a full closing task. After the first empty restore, a further show and task were created and completed with native correction controls.

The Shoe session received a complete new ticket with an original PNG, recorded an additional NT$300 payment, edited customer notes and used touch payment Undo/Redo. It completed a repair, added a full handover note, and used stage Undo/Redo. It copied the actual customer notice through the browser clipboard, recorded the remaining balance, marked collection, cancelled with a full reason and restored the prior stage. Offline work appended a complete handover paragraph. After the first empty restore, a second intake with the other original PNG received a partial payment and a completed repair stage.

A further two-step recovery session moved the new collected ticket through **notified → ready → notified → collected**, and the payment through **760 → 460 → 760 → 1,460**. Every prior event value remained present. The two new `undoneAt` annotations have explicit paths, actual timestamps and corresponding native undo-event indices in [shoe-two-step-recovery-result.json](../../../../evidence/v08/cue-shoe-refinement-346/shoe-two-step-recovery-result.json). The event history grew from 17 to 25 entries.

All product changes in these sessions used visible controls, native file inputs, keyboard, native touch or native clipboard actions. Browser evaluation read DOM values and geometry, performed the frozen text-enlargement procedure, and read/wrote the browser clipboard for paste checks. Product storage and application state were never changed through evaluation APIs.

## Whole cold offline start and two empty restores

The final cold run closed both entire Chrome processes and both application servers. The four owned application/CDP ports were checked closed, and all four recorded process IDs were checked gone. Fresh Chrome processes then reopened the same private work profiles on `about:blank`.

Before their first navigation, browser-context offline mode and native network emulation were applied, HTTP cache was disabled, the application servers remained stopped, and `navigator.onLine` was measured false. The first application navigations returned **200 from the service worker**. The final cached HTML, application JavaScript and stylesheets matched the complete source bytes. The exported native workspaces matched the before-shutdown workspaces in every value and every byte.

With the servers still stopped, the session saved the new Cue task and Shoe handover text. Original photographs were opened through the product and downloaded in full. Each 1,006,693-byte Oxford PNG and 1,103,911-byte canvas PNG matched its original supplied file directly.

Each product then entered **two previously absent Chrome profiles**. Both empty native exports contained zero records and zero drafts before import. The first restore imported the complete offline result. Real new work was performed and exported before the second restore. Each restored export matched its incoming native file completely. Original unfinished drafts were reopened after the second restore, and all four original ticket photos were downloaded and compared again.

Evidence includes [full shutdown](../../../../evidence/v08/cue-shoe-refinement-346/full-browser-server-shutdown-before-cold.json), [Cue first-navigation proof](../../../../evidence/v08/cue-shoe-refinement-346/cue-cold-first-navigation-proof.json), [Shoe first-navigation proof](../../../../evidence/v08/cue-shoe-refinement-346/shoe-cold-first-navigation-proof.json), [two empty restores](../../../../evidence/v08/cue-shoe-refinement-346/two-empty-native-restores.json) and [original readback](../../../../evidence/v08/cue-shoe-refinement-346/fresh2-original-readback.json).

## Text enlargement, browser zoom and accessibility observations

The frozen 342 helper measured each original computed font size and numeric line height before applying factor 2. Tests covered both **includeRoot=false** and **includeRoot=true**, at both narrow viewports, for both products. Original values and resulting values are retained for each case. The root measured 16→16 px with the fixed-root mode and 16→32 px with the root-inclusive mode.

Each case used native character typing at a measured caret, native Undo/Redo, selected-range multiline clipboard paste, and native Undo/Redo back to the exact original full value. The complete editor values were compared, the save control was exercised and the complete native export was compared with the saved baseline. All eight final cases completed, with byte-identical before/after native files.

Native Chrome zoom used the actual X11 window and **Ctrl+plus five times**, then **Ctrl+0** to reset. The observed DPR changed from 1 to 2; the CSS viewport changed from 1440×1000 to 720×500 while the outer browser size stayed fixed. Both editors and their save controls were used at that scale. Complete native values and bytes remained unchanged. [Native zoom results](../../../../evidence/v08/cue-shoe-refinement-346/native-browser-zoom200-results.json) retain the actual measurements.

Axe scans of the populated and active states reported zero violations for each product. The frozen rendered audit reported no findings in the tested enlarged work regions. The screenshots and font records show the actual results, including long text areas, existing status messages and fixed save footers.

## Complete-value and original-byte comparison

[compare-full-values.py](compare-full-values.py) performs direct equality over complete parsed JSON values and complete file bytes. It uses no omitted fields, normalizations or owner/transport remappings.

The completed comparison recorded:

- **60** frozen design-skill files, each byte-identical to `skill-evolution-342/after`.
- **113** whole-file byte-equality pairs across the frozen skill, unmodified source, original inputs, native transfers, final deliverables and photo downloads.
- **16** complete native JSON-value and file-byte pairs for upgrade, cold start, both empty restores, text correction, native zoom and the two compositions.
- **16** checkpoints preserving every original show/ticket object, task, paragraph, event and unfinished draft from the complete 316 seed.
- **45** embedded original-photo comparisons across the primary native transfer checkpoints, including drafts.

The full paths, sizes and results are in [full-value-and-byte-comparison.json](../../../../evidence/v08/cue-shoe-refinement-346/full-value-and-byte-comparison.json). Authored new-work fields and the exact subsequent UI edits have explicit expected values in the comparison script.

## Retained first failures and resulting decisions

| Observation | Resolution and retained evidence |
| --- | --- |
| The copied source initially inherited read-only mode. The first source write stopped before altering the file. | Only the owned working source files were made writable; the original copy stayed unchanged. `first-implementation-attempt.json` records the failure. |
| The first warmed installation reload served the prior application. | The HTML asset URLs and worker precache were made version-specific. The first failure and follow-up observation remain; the corrected first reload compared complete loaded bytes and native values. |
| Shoe native typing initially split a continuous phrase into a separate Undo step. | The identical phrase in an ordinary native textarea undid completely. A monetary-output-only adjustment still failed. Stabilizing the editor status and background list fixed the transaction; all four final Shoe text-enlargement cases passed. The failed pending native workspace and full text values remain. |
| An initial full-value failure filename collided with the screenshot geometry filename. | Full values were recovered directly from the still-open native field and exported before discarding that test edit. The original screenshot/geometry and recovered full values are retained separately. |
| A warm-check assertion expected a versioned Shoe worker entry while it still used the unversioned URL. | The final worker registration now explicitly uses the same release as its application and precache. The observed first registration state is retained. |
| Chrome 152 reported `navigator.onLine=true` after a cold service-worker navigation despite an actual `ERR_INTERNET_DISCONNECTED` transport failure. | The same owned profiles and controller were tested with the existing Playwright-paired Chrome 159. The complete final cold run retained false before and after first navigation and passed the native work/transfer checks. Both versions' observations are retained. |
| The two-step payment-history readback initially expected the earlier history prefix to acquire no annotation. | Actual undo intentionally adds `undoneAt`; redo appends a payment. The corrected readback compares every original event value and records the two exact new annotations and their matching undo events. The first mismatch remains. |

## Runtime, scope and boundaries

Text correction and native zoom ran in Chrome 152.0.7977.82. The final cold/offline run, empty restores and final composition captures ran in the existing Chrome 159.0.8154.6 with Playwright 1.65.2. The browser language was en-US, time zone Asia/Taipei and normal DPR 1. The final CSS body text measured 16 px for each product. [Runtime record](../../../../evidence/v08/cue-shoe-refinement-346/final-browser-runtime.json) contains the observed values.

The Chrome 152 online-property distinction above affects the connection-status wording in that recorded cold session; actual transport remained offline. The complete final cold evidence uses Chrome 159. Native text tests used keyboard typing and multiline clipboard paste; browser-controlled date/time field presentation follows the recorded browser locale.

Only the owned 346 documentation, evidence and private artifact roots were written. The original 310 and 316 material and the complete frozen 342 skill were read and copied without alteration. The two formal application repositories, reserved external processes and ports, provider authentication and external publishing were outside this implementation session. No Git staging or commits were performed.

[PROCESS-AND-CLEANUP.md](PROCESS-AND-CLEANUP.md) records the owned runtime and final shutdown. Private Chrome profiles are excluded from the public package and removed after the complete native outputs and evidence are retained.
