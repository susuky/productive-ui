# Phase 1 — independent cold review 162

**Stillwork: 91/100, daily use YES, world-class NO. Book: 94/100, daily use YES, world-class YES. MANRI: 93/100, daily use YES, world-class NO.**

These are separate judgments against the rubric sealed before product exposure. Book meets all numerical floors and hard gates. Stillwork falls below the 92-point total threshold. MANRI reaches the total threshold but fails the complete-string input gate and the minimum interaction-craft score because its name input silently truncates a long value.

## Decision table

| Product | First view /18 | Daily flow /27 | Responsive /22 | Data /25 | Craft /8 | Total /100 | Daily use | World-class |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork | 15.5 | 24 | 19.5 | 25 | 7 | **91** | **YES** | **NO** |
| Book | 17 | 24.5 | 19.5 | 25 | 8 | **94** | **YES** | **YES** |
| MANRI | 17.5 | 24.5 | 20 | 25 | 6 | **93** | **YES** | **NO** |

The original [preregistration](preregister.md) fixes daily-use eligibility at 80 overall, 21/27 daily flow, 20/25 data, and no committed-work loss or primary-workflow blocker at desktop or 390px. World-class requires 92 overall, at least 85% in every category, every hard gate passed, and no high-severity issue. MANRI's craft minimum is therefore 6.8/8; its 6/8 does not qualify. The original rules and intended workload remain unchanged.

The first-view category is a visual judgment. Interaction, persistence, export, and restoration conclusions below come from actual browser operations and native files. The detailed deductions and source paths are also in [phase1-results.json](phase1-results.json).

## Independent procedure and workload

Preregistration and complete fictional expected values were sealed at **2026-12-07 06:21:59.354282 UTC**, before the first product screen. The reviewer read the assigned task, neutral runtime information, root AGENTS instructions, and the WebCodex operation skill. No earlier review, score, builder handoff, Productive UI skill, or design rationale was read.

The final canonical static apps were served from the existing docs tree on the reviewer's own port 24344:

| App | Canonical path |
|---|---|
| Stillwork | /demo/ |
| Book | /studies/plain-brief-bookshop/refinement-12/ |
| MANRI | /studies/plain-brief-photography/ |

All authored input went through visible native controls, with actual clicks and active-editor checks. No application code, local storage, application DOM text, or React-owned attributes were edited to seed or repair results. The only added browser styling was the temporary head stylesheet used for true text enlargement. Native JSON, TXT, EML, images, and rendered SVG content were interpreted and compared directly, without hashes.

The [complete intended workload](intended-workload.json) contains every original authored string. It was substantial enough to exercise both reading and editing:

| Product | Work completed and preserved |
|---|---|
| Stillwork | Five saved documents, each approximately 3,760 characters, with full titles up to 149 characters; a sixth unfinished document with 1,871 characters; three conversation threads; nine substantial replies; three unfinished reply drafts; a document/conversation link. |
| Book | Six authored books, added alongside the eight native books. Each has a long full title, approximately 1,825 characters of description, and a recommendation/note around 1,000 characters. Three reservations cover collected, pending, and cancelled states. A three-item, six-copy cart remains unfinished with a 1,907-character note. An unfinished book edit and a 1,644-character reservation-edit draft are also retained. |
| MANRI | Three complete inquiry archives with long purposes and approximately 2,260–2,278 characters of original notes, six selected photo references, realistic dates/people/contact fields, and further unsaved and offline continuations. Every archive was downloaded as native JSON, TXT, and EML. |

Native-model mappings were recorded before submission. Book exposes NT$ integer prices, so the fictional price specimens were mapped into that unit; its one-line recommendation field retained every source line joined with spaces. MANRI exposes one current inquiry and a curated photo reference collection. Its three briefs were saved as separate full native archives, and six native references were selected through the gallery. The six separately prepared synthetic upload fixtures remain preserved but were unused because the native UI exposes curated references. The completed media tests concern all six selected native photographs.

The native and authored baselines are retained in the evidence logs: [Stillwork authored comparison](../../../../evidence/v08/ordinary-cold-162/logs/stillwork-authored-original-comparison.json), [Book authored comparison](../../../../evidence/v08/ordinary-cold-162/logs/book-authored-original-comparison.json), and [MANRI native authored expectations](../../../../evidence/v08/ordinary-cold-162/logs/manri-native-authored-expectations.json).

## Stillwork — 91/100

### First impression and ordinary work

The cream background, dark green navigation, serif document text, and restrained controls make a quiet, readable workspace. The populated editor is stronger than the first empty view: navigation, document list, outline, and editing area create an intelligible work surface. The first desktop screen remains a narrow form surrounded by a large vacant lower area, so it earns 15.5/18 for visual resolution. See the [first desktop view](../../../../evidence/v08/ordinary-cold-162/screens/stillwork-first-1440x960.jpg) and [populated workspace](../../../../evidence/v08/ordinary-cold-162/screens/stillwork-populated-1440x960.jpg).

Creating and switching documents, recording conversations, saving replies, retaining unfinished work, linking a document, and returning through that relationship all worked. Search found a specified document, produced a useful empty state, and returned to the full list. Conversation search and keyboard Escape/focus return were also exercised. The full long titles appear in the detail editor; the navigation list truncates them. The list's excerpt often repeats the opening body title, consuming a line without exposing the document's distinctive decision. This creates an extra-open cost when choosing by a long title's qualifiers. That combined list issue costs 2 daily-flow points.

The first conversation entry also presents New document beside Save. The content-type choice costs 1 daily-flow point; its second-row arrangement costs another 1 responsive point because it uses scarce short-screen height. At 390×480, the message field begins around y=339. Placing the conversation's primary action with its heading and relying on the existing Documents entry would give the writing task more room. The [short first view](../../../../evidence/v08/ordinary-cold-162/screens/stillwork-first-390x480.jpg) records the actual arrangement.

### Long content and editing

At true 2x in 390×480, the complete long title occupies about 333px and the body begins at y=441.6. Everything remains reachable, and once focused the body becomes a useful large editing surface. The initial title-to-body distance costs 1.5 responsive points. This is visible in the [doubled short view](../../../../evidence/v08/ordinary-cold-162/screens/stillwork-working-390x480-2x.jpg) and its [complete coverage/geometry record](../../../../evidence/v08/ordinary-cold-162/logs/stillwork-working-390x480-2x-coverage.json).

Actual-click tests covered the title, body, conversation name, subject, message, reply, email, and the body at 320px true 2x. Every tested complete insertion, native Undo/Redo, selection replacement, and abandoned-redo branch behaved correctly. A real long append was saved and reloaded at 320px true 2x, and a separate 390px save/reload retained the complete 4,219-character result. All eight Stillwork editor sequences passed all eight checks.

The lower Saved/link toast overlaps document lines on short doubled-text screens, even while the header already reports Saved. This transient interference costs 1 craft point. The overlap is preserved in [the saved 320px view](../../../../evidence/v08/ordinary-cold-162/screens/stillwork-320-2x-after-save.jpg).

### Durability and judgment

The strongest offline run stopped the HTTP server before launching a new Chrome. The complete workspace matched its prior native export, then a further real edit produced a 4,331-character document, which survived Save and reload and exported successfully. Fresh-profile native import preserved the complete workspace: all tickets, notes, note drafts, ordering, selection, activity records, replies, and unfinished reply text. Data earns 25/25. See [the complete source/restored comparison](../../../../evidence/v08/ordinary-cold-162/logs/stillwork-server-off-fresh-comparison.json).

**Daily use: YES. World-class: NO.** The remaining costs are composition, list scanning, short-screen entry efficiency, and overlapping feedback. All hard gates pass, but the score is 91 against the preregistered 92-point threshold.

## Book — 94/100

### First impression and ordinary work

The editorial featured book, consistent illustrated covers, warm paper palette, and compact reserve actions form a convincing bookshop. The first view establishes books and browsing as the primary content. The quieter metadata and fine underlined reserve links require a little more scanning than the covers, costing 1 visual point. The [desktop first view](../../../../evidence/v08/ordinary-cold-162/screens/book-first-1440x960.jpg) and [390×480 first view](../../../../evidence/v08/ordinary-cold-162/screens/book-first-390x480.jpg) preserve the contrast.

The complete retail flow worked: author six books, browse long detail pages, reserve multiple items and quantities, enter full contact/date/long-note information, confirm the reservation, download a real receipt, modify a reservation, mark one collected, cancel another, and recover unfinished cart and editing work. A desktop checkout was recorded explicitly after the main preservation tests; its fourth receipt and complete native export are retained, and native import returned the original three-reservation baseline with its unfinished cart.

Three small daily-flow costs total 2.5 points. The navigation entry for book management opens a data menu before a second management action reaches the catalog. The recommendation/note uses a single-line editor despite preserving approximately 1,000 characters. Search labels itself as title/author search but also matches descriptions: “Cartographer” returned all six authored books because the other five descriptions referenced that title, while “Anwen Shore” returned one. The full matched fields were inspected; the broad result was not a broken filter. The [author-search result](../../../../evidence/v08/ordinary-cold-162/logs/book-search-author-390.json), [earlier broad search](../../../../evidence/v08/ordinary-cold-162/logs/book-search-one-long-title-390.json), and chronological log preserve that distinction.

### Narrow screens and interaction craft

The full long title remains available instead of being cut off. At 320px true 2x it occupies nearly the entire detail content viewport and breaks an English possessive across lines; author and description require further scrolling. The sticky bottom list/reserve/close controls remain usable, and an actual reserve action succeeded there. This reading cost deducts 1.5 responsive points. The separate category and search strips use roughly 223px before the first cover at 390×480, deducting another 1 point. See [long detail at 320px true 2x](../../../../evidence/v08/ordinary-cold-162/screens/book-long-detail-320x568-2x.jpg).

All ten editor sequences passed all eight native editing checks, including numeric price and the reservation note at 320px true 2x. The long edited note was saved and reloaded exactly. Modal Escape closed the detail and returned focus to the full-title cover button. Cancellation offered recovery, changes were reflected in status-specific receipts, and the empty search state gave a clear route back to all books. The observed craft earns 8/8.

### Complete data and receipts

The new-profile comparison covered the full native data object: shop settings, 14 complete book records, all three reservation objects and item arrays, statuses, full notes, cart, contact/date values, record drafts, unfinished book draft, and counters. All fields and array order matched. Fourteen complete rendered cover HTML/SVG strings also matched as UTF-8 bytes.

After the server-stopped cold run, the collected reservation's note was 1,655 characters. Its receipt was 2,292 bytes; the pending and cancelled receipts were 1,763 and 1,625 bytes. The fresh profile generated each receipt again through the native download button, with exact full-byte equality. The unfinished 1,907-character cart note and 1,644-character reservation draft remained separate from submitted reservation data.

Evidence: [full fresh data and covers](../../../../evidence/v08/ordinary-cold-162/logs/book-server-off-fresh-comparison.json), [all three receipt comparisons](../../../../evidence/v08/ordinary-cold-162/logs/book-server-off-fresh-receipts.json), [restored cart](../../../../evidence/v08/ordinary-cold-162/screens/book-restored-cart-full-draft.jpg), and [restored unfinished record](../../../../evidence/v08/ordinary-cold-162/logs/book-restored-unsaved-record-draft.json).

**Daily use: YES. World-class: YES.** The score is 94, every category exceeds its floor, every hard gate passes, and the observed issues are low-severity interaction or reading costs.

## MANRI — 93/100

### First impression and ordinary work

Photography carries the visual identity. The large image, expressive Chinese typography, understated borders, and direct inquiry route form a strong first impression. The mobile hero uses considerable room before the selection gallery, costing 0.5 visual points. The [desktop first view](../../../../evidence/v08/ordinary-cold-162/screens/manri-first-1440x960.jpg) and [mobile first view](../../../../evidence/v08/ordinary-cold-162/screens/manri-first-390x844.jpg) show the actual hierarchy.

The reference-to-inquiry flow worked with six images and three complete briefs. Family filtering returned three images; the saved-reference filter returned six. ArrowRight advanced the lightbox, Escape returned focus to its opener, and returning to the inquiry retained the full notes. Saving and native JSON/TXT/EML downloads remained reachable in the fixed narrow header.

The three different inquiries produce identical date-only JSON filenames and identical TXT/EML filenames. A person maintaining several archives must rename the downloads to distinguish the briefs, costing 1.5 daily-flow points. Autosave successfully preserved an unsaved long continuation across reload, but its explicit saved-time status lives inside the transfer disclosure while the header continues to say Save. The extra effort to inspect current save state costs 1 daily-flow point.

The long purpose is a one-line field: its full 116-character value can be read more comfortably in the summary than in the editor, costing 1 responsive point. The expanded notes field provides a generous writing surface, but at 390px true 2x it is about 6,605px tall and places the contact section far down the page, costing another 1 responsive point. Primary Save/Send controls stay available, with no horizontal viewport overflow. See [the restored complete brief](../../../../evidence/v08/ordinary-cold-162/screens/manri-fresh-restored-from-eml-attachment.jpg), [the focused short working area](../../../../evidence/v08/ordinary-cold-162/screens/manri-working-390x480-2x.jpg), and [measured geometry](../../../../evidence/v08/ordinary-cold-162/logs/manri-focused-390x480-2x-geometry.json).

### The retained input failure

The name input has a native 100-character maximum with no visible limit explanation. The sealed test string has 114 characters. Actual click and active-editor checks succeeded, but the complete insertion was cut to 100 characters; the selected replacement was also cut. Insert, redo, selection replacement, selection undo comparison, and selection redo comparison failed their full expected-value assertions.

This is one underlying input-boundary defect, scored once as a **2-point craft deduction**, not five separate defects. The original [eight-step result](../../../../evidence/v08/ordinary-cold-162/logs/edit-manri-name.json) preserves every complete expected and actual string. A separate [within-100-character sequence](../../../../evidence/v08/ordinary-cold-162/logs/edit-manri-name-within-100.json) passed all eight checks. That follow-up establishes correct native editing within the limit; the original failure remains in the score and G3 result.

The other MANRI text and numeric editor sequences passed, including real long-note editing at 320px true 2x. The fictional actual names used by the three complete briefs were retained exactly through Save, reload, cold restart, export, and import. No committed brief content was lost.

### Native archives, attachments, and photographs

All three original complete briefs were downloaded as JSON, TXT, and EML. Python's existing MIME/email parser decoded each real EML. Each contains one application/json attachment, manri-inquiry.json. That attachment matched the native JSON file byte for byte and by complete parsed fields; the plain-text MIME body matched the full native TXT bytes. Each decoded attachment was then imported through the product's visible native import control. All three restored JSON/TXT/EML files matched their original files, including headers and timestamps. See [the three archive restores plus initial current draft](../../../../evidence/v08/ordinary-cold-162/logs/manri-all-native-archive-restores.json).

The final server-stopped run saved a 3,010-character note. In another genuinely new profile, the decoded attachment from that new offline EML restored the complete inquiry. The resulting JSON (3,761 bytes), TXT (4,939 bytes), and EML (12,532 bytes) matched the source files exactly. All schema, studio, service, people, month/date/timing, location, purpose, notes, name, contact, reference IDs, updatedAt, and savedAt fields matched.

The native model carries curated reference IDs. Its six photographs reappear through the canonical app's bundled assets. All six original image files were read completely and compared byte for byte in the server-stopped offline browser and again in the fresh restored profile:

| Native photo | Bytes compared per file |
|---|---:|
| tainan-alley.jpg | 459,237 |
| family-breakfast.jpg | 129,792 |
| brand-hands.jpg | 119,169 |
| brand-studio.jpg | 98,248 |
| family-kitchen.jpg | 200,776 |
| portrait-smile.jpg | 160,233 |

All six visible restored reference elements loaded successfully. The actual EML attachment is the complete JSON inquiry; photograph restoration uses those reference IDs and the app assets. Evidence: [server-stopped media comparison](../../../../evidence/v08/ordinary-cold-162/logs/manri-server-off-media-comparison.json), [fresh attachment/formats/media comparison](../../../../evidence/v08/ordinary-cold-162/logs/manri-server-off-fresh-comparison.json), and [fresh restored screen](../../../../evidence/v08/ordinary-cold-162/screens/manri-server-off-fresh-restored-from-attachment.jpg).

**Daily use: YES. World-class: NO.** The 93-point total meets the headline score, but G3 fails and craft is 6/8, below its 6.8 minimum. The score therefore does not override the retained silent-truncation failure.

## Hard gates and true 2x evidence

| Gate | Stillwork | Book | MANRI | Evidence basis |
|---|---|---|---|---|
| G1 — core journey at desktop and 390px | Pass | Pass | Pass | Actual creation/edit/save outcomes; explicit desktop checkout; 390px saved-document and inquiry records. |
| G2 — full shutdown, cold offline edit/save/reload/export | Pass | Pass | Pass | Final run stopped port 24344 before launching Chrome, began at about:blank with offline enabled, and completed all three apps. |
| G3 — full-string editing and native Undo/Redo | Pass | Pass | **Fail** | MANRI name maximum truncates the sealed 114-character insertion. |
| G4 — narrow/short/2x reachability | Pass | Pass | Pass | Four sizes, complete baseline font/line-height coverage, actual operations, no horizontal viewport overflow. |
| G5 — complete native fresh-profile transfer | Pass | Pass | Pass | Whole data objects, full native archives, all selected media, all receipts, decoded EML attachment restore. |
| G6 — authentic native evidence | Pass | Pass | Pass | No product patches, storage injection, substituted exports, or reduced workload. |

The four sizes were 1440×960, 390×844, 390×480, and 320×568. Sixteen state/size runs cover the Stillwork editor, Book detail, Book reservation editor, and MANRI inquiry. Each 2x run captured every baseline rendered descendant's computed font and finite line height, then applied exact doubles through a head stylesheet. Root font remained 16px and zoom remained 1.

Across **2,388 baseline nodes**, all matched after the change: **0 missing nodes and 0 font/line-height mismatches**. Every measured document scroll width equals its viewport width. There was no MutationObserver and no added attribute/text on application-owned nodes. The [aggregate measurements](../../../../evidence/v08/ordinary-cold-162/logs/observations-summary.json) link all 16 complete per-node records.

Twenty-five native editor sequences produced **200 checks: 195 passed and 5 failed**, all five from the same MANRI name-limit case. Every check retained its active-editor result, full expected string, and full actual string. The within-limit follow-up and harness corrections remain separate from the original failure.

## Offline method correction and complete transfer

The initial cold run used a fresh Chrome launch at about:blank and set offline before any app navigation. Its navigator.onLine values were false. During evidence review, the owned HTTP access log still showed service-worker/resource requests in that period. The initial run remains preserved as a method limitation.

The decisive G2/G5 chain therefore repeated the required work with the owned HTTP server actually stopped:

1. Verified port 24344 unavailable, after the owned browser family had closed.
2. Launched the existing persistent profile into about:blank, enabled offline, and recorded nine owned Chrome processes.
3. Opened each canonical URL, compared its entire pre-edit native data to the prior baseline, actually clicked its editor, appended the complete prewritten continuation, saved, reloaded, and downloaded native exports.
4. Read and compared all six photograph bytes while the server remained stopped.
5. Closed all nine owned Chrome processes; remaining count was zero.
6. Started the own server for a different, nonexistent-before-launch profile, imported the actual native files, and compared full resulting data, receipts, cover SVG/HTML, inquiry formats, and media.
7. Closed the new browser family and stopped the own server again.

All steps passed. The entire executable replay and its untouched raw output remain available. [Server-off chain result](../../../../evidence/v08/ordinary-cold-162/logs/server-off-chain-complete.json) and [full raw output](../../../../evidence/v08/ordinary-cold-162/logs/server-off-chain-raw.log) are the controlling offline evidence.

Stillwork and Book regenerate their top-level exportedAt when a new export is downloaded. Their app/version fields and entire workspace/data objects match. Both complete envelopes are retained, so the changed export-clock values remain visible. MANRI preserves its native updatedAt/savedAt and every byte of JSON/TXT/EML through restoration.

## Retained failures, corrections, and cleanup

The following harness issues remain in the raw trace and protocol log: a hidden or already-Saved control was selected before establishing the expected state; a catalog add button changed its accessible name after the first copy; the native cover option was “night,” not the guessed “window”; fixed-date mode hid the month field; a generic title or cover locator matched several nodes; one assumed reference container was wrong; a mobile route first showed the document list while a later reload already retained the editor; the connector briefly timed out; and a long PTY input reached its 64 KiB bound.

Each correction used the observed UI, complete existing expectations, and ordinary controls. The discarded initial process scan used width-truncated ps output; it was replaced by ps -ww and a complete close/relaunch before cold navigation. The intermediate BODY focus entry in MANRI's Tab sequence coincided with document.hasFocus()==false, and the next Tab returned to the dialog; no background application control was focused. Escape restored the opener.

These harness observations do not erase the MANRI input defect or the initial offline-method issue. The complete raw trace, all intermediate expected files, failed editor comparisons, earlier native exports, and corrected runs remain preserved.

Final cleanup recorded **0 owned Chrome processes**, **port 24344 stopped**, **shared preview 19544 still listening**, and **root filesystem 76%**, below the strict 80% bound. Only the reviewer's three disposable profiles were removed. Fixtures, native data, images, screenshots, failures, and replay code remain. See [cleanup-final.json](../../../../evidence/v08/ordinary-cold-162/logs/cleanup-final.json).

Phase 1 ends with these original judgments. Phase 2 has not started.


Phase 1 sealed UTC: 2026-12-07T07:36:05.105646+00:00
