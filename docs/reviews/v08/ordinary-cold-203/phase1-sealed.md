# Ordinary cold reviewer 203 — Phase 1 sealed product review

**Sealed: 2026-12-07T16:12:43.079Z.** This file fixes the product findings and grades before reading productive-ui/SKILL.md, its references, or product implementation. The preregistration and first-glance notes preceded product operation. No target score was supplied. No prior reviewer report, score, builder report or task history was read. Product code remained unchanged.

## Decision

All four products completed my original domain work, preserved full native data through an empty-environment restore, and supported a next edit/save. All four also survived a true cold offline browser restart with the review-owned source server stopped. I would use each daily for the specific local workflows tested.

Three satisfy my preregistered world-class threshold for these bounded workflows. Morrow fails the mandatory enlarged-text threshold despite a high total: its desktop job rail clips “Neighbourhood” at genuine descendant text 2×. Browser zoom 200% reflows successfully; it does not erase the text-only failure.

| Product | First glance /10 | Visual /15 | Hierarchy /15 | Task/edit /25 | Persistence /20 | Responsive /15 | Honest depth /10 | Total /100 | Daily | World-class rule |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork refinement-53 | 7.5 | 12 | 12.5 | 24 | 20 | 14 | 9 | **91.5** | Yes | Pass |
| Page Margin refinement-16 | 8.5 | 13.5 | 12.5 | 24 | 20 | 13 | 9 | **92.0** | Yes | Pass |
| MANRI refinement-20 | 8.5 | 13.5 | 12 | 24 | 20 | 14 | 9.5 | **93.0** | Yes | Pass |
| Morrow refinement-3 | 8.0 | 13 | 13 | 24 | 20 | **12** | 9.5 | **91.5** | Yes | **Reject: responsive <13** |

The preregistered world-class gate is total≥90, task≥23, persistence≥18, responsive≥13, and no unresolved principal-task, work-loss, misleading-completion or inaccessible-primary-action blocker. Daily requires total≥80, completed native workflow, reliable reload/restore, usable phone path and no repeated principal-task blocker. First-glance scores stay separate. These are judgments against that rubric, not a comparison with the nine instruction packages.

### What separates the scores

Stillwork earns its result through sound editing, conversation/document relationships and reliable working state. Its cream/sage composition is calm and readable, but its initial giant empty textarea and broad attachment treatment use more space than the work needs. The strong operational result raises the full score above its modest first glance.

Page Margin gives a bookshop a clear visual identity and makes reserving, fulfillment and catalog editing understandable. The desktop take-up desk repeats the brand, English eyebrow and Chinese page title in a large header band. At text2× the “查看” action stacks character by character and “已取書” extends beyond its button edge. Those controls still work, and 320px phone/detail layouts remain readable. The responsive score is exactly the passing floor.

MANRI has the strongest combination of editorial atmosphere and an unusually complete inquiry handoff: original media, ordered inspiration selections, complete JSON and an .eml with real attachments. The oversized notes textarea and repeated summary labels consume avoidable vertical space. Its whole inquiry remains operable on narrow phones and enlarged text.

Morrow has the most obvious working-tool hierarchy: proof, production controls, quote comparison and persistent save/estimate. It respects the difference between committed and pending jobs. It loses the responsive gate because enlarged text is visibly cut in the rail. Its 320px title/proof band also consumes roughly the first 340px before quantity editing. The job remains usable, so daily use passes.

## Exact inputs and operated runtimes

Main desktop/phone/text2× work used installed Playwright with Chrome 152.0.7977.82. Initial desktop was 1440×960. Phone checks used 390px and 320px, with a later independent touch-enabled cold-offline profile (maxTouchPoints=1) at both widths. No cloud browser was initialized.

| Product | Main operated URL | JS/CSS actually served |
|---|---|---|
| Stillwork | http://127.0.0.1:19544/studies/stillwork/refinement-53/demo/?scene=inbox&mode=after | demo.css; finish.css?v=35; v08.css?v=35; experience.css?v=75; demo.js?v=199; evolution.css?v=199 |
| Page Margin | http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-16/#shelf | refinement-16/owner-config.js, app.js, evolution.css?v=183; refinement-3/catalog.js, styles.css, refinement.css |
| MANRI | http://127.0.0.1:19544/studies/plain-brief-photography/refinement-20/#inquiry | ../style.css?v=refinement6b; owner-config.js; app.js?v=199; offline.js; evolution.css?v=193 |
| Morrow | http://127.0.0.1:19544/studies/morrow-press/refinement-3/#MP-1043 | styles.css; app.js; native seed.json data |

Book16 is a valid app entry but shares assets with refinement-3. I followed the canonical wrapper’s visible native download to /studies/plain-brief-bookshop/packages/bookshop-refinement-16-offline.zip. The completed native ZIP is 570,818 bytes; browser download failure was null. Its unmodified whole package ran at http://127.0.0.1:24470/bookshop-package/. It served local styles.css, catalog.js, owner-config.js, refinement.css, app.js and evolution.css?v=183, with display.woff2 and sw.js. I did not silently substitute a different refinement.

The other three cold-offline runtimes used identical public source assets copied byte-for-byte into a thin private served tree, preserving their original paths under port24470. That tree’s inventory contains 39 copied public files totaling 2,820,062 bytes, plus the extracted native Book16 package. No full repository or browser runtime was copied. The exact source paths, sizes, served resources, service-worker scopes and cache URLs are retained in source-file-inventory.json, runtime-resources.json, thin-runtime-inventory.json, bookshop-package-inventory.json and offline-warm-runtime.json.

Morrow’s actual browser-zoom check used the installed full Chromium 159.0.0.0 and a review-owned minimal extension calling chrome.tabs.setZoom(2). chrome.tabs.getZoom returned2; CSS viewport became720×480 from1440×960, devicePixelRatio2, root font16px. Actual quantity editing and Save worked in that state. This is recorded separately from the primary Chrome152 runtime.

## Original inputs

I authored one coherent “Night Ferry” cultural project, using newly written content and two original media files absent from the products’ sample content.

- night-ferry-203.png: 1200×800 RGB, 11,947 bytes. Its embedded Title is “Night Ferry original print”; Author is “Independent reviewer 203”; Purpose is “Original input absent from product samples”. Original lastModified is1796658016620.
- night-ferry-203.svg: 603 UTF-8 bytes;148mm×210mm, viewBox0 0 148 210; title “Night Ferry — listening guide 203”; original cream/navy/orange geometric artwork and text.

Original files, native exports and the full recorded input/output action stream are retained. No input was trimmed, replaced by a seed, or inserted into storage by script. DOM/storage observation was read-only. The sole DOM changes were the preregistered descendant-font accessibility test, performed after capturing every computed size and keeping the root unchanged.

### Stillwork: conversation, documents and pending work

I created a conversation titled “Night Ferry — listening exhibition” for Elena Wu, elena203@example.org. Its brief specified three field recordings, a printed map after listening, 72 A5 guides and a rain-safe entry sign. I saved a first reply promising recordings and the route map.

I created two documents:

1. “Night Ferry — visitor listening sequence”, with a heading, three ordered recordings and durations, transcript instructions, and the original PNG attachment. I appended “Final sound check: 08:15.”, used the visible Undo edit and Redo edit controls, and verified exact reversal/restoration before saving.
2. “Night Ferry — rain plan”, with a saved base paragraph and an intentionally unsaved addition, “Pending: ask for two extra umbrellas.”

I linked document1 to the conversation through the native Link document dialog and left the unsaved reply “Pending: can the recording table share the exhibition power strip?” The full export retained that pending reply, the separate pending document text, saved bases, note IDs1/2, noteOrder[2,1], selectedNote2, the conversation’s noteId relationship, reply history, status/activity and the original image metadata/bytes.

I imported into an actually empty context, reloaded and re-exported. A subsequent document edit (“Restored next edit: assign Jo to transcript copies.”) and phone edit both saved and survived reload. In the independent offline profile, I resumed the pending reply, added the soundcheck-cable update, saved it and reloaded. The resulting second saved reply was present on320px touch.

UI assessment: the single-pane phone editor and conversation toolbar work well. Desktop navigation has clear task boundaries. Initial empty-form height and the wide attachment band could be tighter; the long original title reflows rather than disappearing.

### Page Margin: catalog, reservation, fulfillment reversal and pending cart

I created the book “雨後的聲音地圖：夜渡手記”, author吳以寧, category地方, priceNT$475, available, with original description/recommendation and the PNG cover. I reserved two copies plus one copy of “沿著河，慢慢走”, for吳以寧 on2026-12-19, elena203@example.org. Original notes included “Pickup after 14:00.” Native text Undo/Redo removed/restored that sentence.

The confirmed reservation was YB-0001, three books, NT$1,310. I marked it collected and used the visible 復原 control to return it to pending. I then left a second pending cart with one original book, “林嘉 / Second reader”, lin203@example.org,2026-12-20 and the unsent note “未送出：先確認導覽時間，再決定是否加一本。”

The native export included all nine catalog books, original cover object, completed reservation with its own item/cover snapshot, pending cart, pending form fields, IDs/status/order and totals. In an empty context I imported through 書目管理 → 資料與移轉 → 匯入並取代, reloaded and re-exported. I resumed the second cart, added a new note and completed YB-0002. In the separate cold-offline profile I repeated a distinct next edit from the restored pending cart, adding “離線確認：雨停後下午三點取書。” Its native receipt, reload, take-up desk and full320px detail all retained the complete note andNT$475 total.

UI assessment: three navigation entries and cart are intelligible. Mobile search is a compact icon that expands on request; trying to fill its initially hidden input was an automation mistake, retained in the log. Desktop header duplication and text2× action crowding are observed product weaknesses. Phone reservation details fit without horizontal scrolling and give the working actions enough width.

### MANRI: complete photography inquiry with original attachments

I authored a brand shoot for two curators on2027-01-16 at an outdoor Tainan location, describing the Night Ferry publication, team website and printed map. The notes specified a portable recorder, early-morning Anping dock, umbrellas and a wide composition suitable for a vertical A5 crop. Contact is “吳以寧 / Elena Wu”, elena203@example.org.

I added the original PNG through 加入照片, then tested native textarea Undo/Redo with “Please include a quiet portrait.” I selected portfolio directions in this order: brand-hands (“手與土之間”), portrait-smile (“自己的樣子”). The inquiry truthfully changed the fee to “洽詢報價（方案為1人）” for the two-person request.

The native handoff dialog supplied a completed42,339-byte .eml download with X-Unsent:1 and the visible demonstration recipient hello@manri.example. It contained the complete17,000-byte inquiry JSON at that moment plus the exact11,947-byte original PNG. The MIME parser compared actual attachment bytes and parsed JSON; both matched. No email was sent. The final native export after ordered selections is17,043 bytes and includes all fields, client image ID, filename, MIME type, size, width/height, lastModified and original bytes.

An empty-context native import, reload and re-export was exactly equal. I made and saved an additional inquiry note after restore. On the separate offline profile I added “離線補充：帶深藍與米白外套。”, saved, previewed the original photograph and reloaded. All fields and the ordered two directions plus one original image remained. The original-image preview presents filename,1200×800,11,947bytes, MIME/date and a real original-download action on phone.

UI assessment: portfolio presentation has an identifiable warm photographic character. Editing/sending/transfer remain compact at narrow widths. The tall notes input creates a large empty writing surface beyond the authored text and pushes contact fields farther down. The summary repeats purpose and section titling; some of that space can become useful form space without losing orientation.

### Morrow: original print job, compare/discard and pending draft

I created MP-1043, “Night Ferry listening guide”, clientListening Rooms Collective, contactElena Wu/elena203@example.org. I imported the original SVG, selectedA5, Fern160gsm, Cobalt+Orange, two-sided printing, trim, due2026-12-18, Ready, quantity72. Notes specified crisp blue title, orange overprint and six bundles of12 before09:00.

The saved estimate was$71.84. Native textarea Undo removed the last typed period and Redo restored it; I retain that observed small undo granularity. Compare offered58/$68.76,72/$71.84 and101/$78.44. Selecting101 changed the job; Discard restored72. I left84 as pending, with$74.48 and “Pending edits · kept on this device”.

The native export preserved the saved72 baseline, pending84 draft, all client/production fields, MP-1043 relationship and exact603-byte SVG artwork. Empty-context import/reload/re-export was exactly equal. The next edit changed quantity to96, saved$77.12 and survived reload. A separate real200% zoom check changed quantity to108 and saved. In the cold-offline profile I resumed84, added “Offline note: pack the guides in blue paper.”, saved and reloaded with84 and$74.48 intact.

UI assessment: the quote/proof/editor relationship is immediately useful, and pending versus saved status is accurate.320px reflows to a compact proof strip and full-width controls. Descendant text2× at desktop visibly clips the first sample job’s long word “Neighbourhood” at the rail edge. Actual browser200% enters a narrower responsive layout and avoids that clipping. The two tests resolve different observed layouts, so I keep the text2× failure and reject the preregistered world-class gate.

## Complete native comparison and restore

Complete objects were retained and recursively compared, including every key/value, ordered array, native ID, relationship, saved base, pending work and media representation. Binary media used direct byte equality. No checksum/fingerprint system was added.

| Product | Original full file | Empty-restore file | Every observed difference |
|---|---|---|---|
| Stillwork | stillwork-native-full.json | stillwork-native-restored.json | $.exportedAt:2026-12-07T15:46:11.913Z →2026-12-07T15:47:38.715Z |
| Bookshop | bookshop-native-full.json | bookshop-native-restored.json | $.exportedAt:2026-12-07T15:46:54.007Z →2026-12-07T15:47:39.363Z |
| MANRI | photography-native-full.json | photography-native-restored.json | None |
| Morrow | morrow-native-original.json | morrow-native-restored.json | None |

The only Stillwork/Bookshop differences are fresh export timestamps. All authored fields and native working-state values match. Original media checks include the Stillwork attachment, Bookshop catalog cover and independent reservation item snapshot, MANRI client image and .eml attachment, and Morrow SVG string bytes. The full recursive results are native-comparison.json; the .eml result is photography-eml-comparison.json.

The independent cold-offline export comparison again found exactly:
- Stillwork exportedAt15:46:11.913Z →16:01:30.020Z.
- Bookshop exportedAt15:46:54.007Z →16:01:31.074Z.
- MANRI and Morrow: no difference.

See offline-full-native-comparison.json and all four *-native-offline.json files. Pending work was tested before being committed by the subsequent offline edits.

## Cold offline procedure and evidence

I warmed the four whole runtimes on my own24470 server in an initially empty persistent profile and imported native full inputs through each product’s UI. I closed every review-owned Chrome process. chrome-closed-before-offline.json records all owned descendants and an empty alive-after-close list.

I then stopped only my owned24470 Python server. Node fetch to24470 returnedECONNREFUSED; the shared19544 source still returned200. I launched a new Chrome process in the persisted profile with offline:true and explicitly setOffline(true) before the first app navigation. An uncached request to the still-running19544 source failed with net::ERR_INTERNET_DISCONNECTED on about:blank, where navigator.onLine wasfalse. All four apps then loaded from their native caches and exported complete native objects.

After service-worker navigation this Chrome runtime reported navigator.onLine=true. I retained that observation and probed uncached requests separately from every page: all four still failed with ERR_INTERNET_DISCONNECTED, with no own-property override of navigator.onLine. The original server remained stopped. Thus the offline result rests on actual network failure and stopped-source cold launch, not the navigator flag.

All four subsequently accepted real touch editing, native save/confirmation and reload. Stillwork retained the new reply; Bookshop retained the new YB-0002 reservation and full note; MANRI retained its note and original media; Morrow committed the pending84 job and new production note.

The first cold launch and its navigator observation are preserved in offline-cold-launch-results.json. The explicit pre-navigation relaunch is offline-relaunch-network-probe.json, offline-per-page-network-probes.json and offline-verified-results.json. I did not route-fulfill APIs, inject application state or replacement content, or call an interrupted download complete.

## Responsive, screenshots and retained failures

I personally viewed the initial screenshots, authored working states,390px and320px states, all four320px text2× states, all four desktop text2× states, MANRI original-image modal, Morrow real browser200% states, all four offline touch-edited screenshots and final320px states. File existence was never the basis of a visual grade.

Descendant text2× captures every descendant computed font size first, then doubles each; root remains16px. All four tested phone documents had document.scrollWidth equal to innerWidth at320px. Morrow’s desktop clipping and Page Margin’s text2× action wrapping are visible in their respective desktop-text2x.jpg files.

Retained unsuccessful attempts include:
- One connector exec with absolute cwd rejected; subsequent commands used project-relative cwd.
- Photography initial PNG exceeded the connector’s1MiB image viewing limit; the same unchanged page was recaptured/viewed as JPEG.
- Locator ambiguity for Stillwork Subject and its full document accessible name; resolved using observed visible controls.
- Clicking Stillwork’s already-disabled Saved button during text2× inspection; no state was fabricated.
- A keyboard Ctrl++ zoom attempt had no effect; it was not counted. The later chrome.tabs.setZoom test supplies actual200%.
- A requested extra connector process was refused as too many running processes; bounded child work used the existing owned worker.
- The first final Bookshop phone search fill targeted a collapsed input; the observed visible reservation detail action completed the check.
- The first offline navigator flag observation was inconclusive by itself; both original and explicit network-probed relaunch remain in evidence.

All operations and errors are in actions.jsonl. Reversal is described at the actual scope observed: Stillwork app Undo/Redo, Bookshop text Undo/Redo plus fulfillment復原, MANRI textarea Undo/Redo, Morrow textarea Undo/Redo plus compare/discard. I do not claim global history where it was not exercised.

## Evidence map and cleanup

All evidence is under evidence/v08/ordinary-cold-203/. Original media and full exports are retained. The most useful audit files are:
- actions.jsonl; source-file-inventory.json; runtime-resources.json; thin-runtime-inventory.json; bookshop-package-inventory.json.
- native-comparison.json; offline-full-native-comparison.json; photography-eml-comparison.json.
- *-native-full.json / morrow-native-original.json; *-native-restored.json; *-native-offline.json.
- offline-final-reload-results.json; bookshop-offline-final-detail.json; offline-touch-edit-results.json.
- actual-browser-zoom.json; *-desktop-text2x.jpg; *-320-text2x.jpg; *-offline-touch-edited.jpg; *-offline-final-320.jpg.
- runtime-closed.json; chrome-closed-before-offline.json; offline-relaunch-network-probe.json; offline-per-page-network-probes.json.

Before this seal all owned Chrome contexts/processes were closed normally, owned24470 server was stopped, owned descendants alive=[]; shared19544 returned200; filesystem usage remained69%. The managed input worker will close immediately after this report is written. No original/source/Skill/Git mutation occurred.

## Phase 2 boundary

Product grades and findings above are fixed. Reading productive-ui and the nine official packages starts only after this report has been successfully created. Phase2 will decide whether I would use productive-ui as the sole daily UI/UX instruction package, whether it autonomously improves experience, and what the observed products imply for a technically capable design novice.
