# Implementation 284

## Delivered scope

This implementation updates isolated copies of the six products reviewed in task 279. The original 276/277 source trees and all 279 reports, original observations, rubric and results remain unchanged.

The complete before and source trees are under this directory. The change consists of 18 product files. There are no added dependencies, data migrations, fixture substitutions or new product frameworks. Original native workspaces, long text, media and pending work are retained.

- [Exact source map](source-map.json)
- [Unified source patch](source.patch)
- [Source freeze](SOURCE-FREEZE.json)
- [Raw image gallery](GALLERY.html)
- [Complete rerun entry](RUN.md)
- [Neutral reviewer entry](REVIEWER-START.md)
- [Historical context link locations](HISTORICAL-LINKS.md)

## Product changes and observed behavior

### Frame Studio

Save captures the selected record and validates it before entering the existing IndexedDB write path. An accepted Save or quote request waits for the preceding Save to complete. The quote uses the returned saved snapshot. A new edit made while the earlier snapshot is saving remains a draft; selection changes remain on the newly selected record.

The quote action displays its busy state and a visible retry state when validation or saving fails. The original quote now opens its complete price breakdown by default and includes the customer phone and original image filename.

The first before reproduction accepted the quote click while Save was busy, 108 ms after Save, and produced no download. The first after run accepted the same busy sequence and produced the complete F-0107 quote. Additional native runs covered quote accepted before changing selection, quote requested for the newly selected record while the previous Save was running, an edit made during the accepted quote, and a missing customer. The invalid request showed the field error and focused the customer field; it produced no misleading file.

After native transfer into a new profile, F-0109 was created with the original 98,248-byte brand-studio.jpg. The quote click occurred 35.2 ms after Save while the Save button was still busy. Its downloaded HTML contained the correct customer, full notes, 28.5 × 36.5 cm specification, wood frame, low-reflection glass, due date and NT$1,162 total. The components were 546 for frame material, 166.44 for glass and 450 for labor, rounded to a whole currency unit. The file was actually opened at desktop and 320 px; its page did not overflow horizontally.

Evidence: results 002, 006, 014, 015, 023 and 042; frame-native-quote-verification.json; frame-fresh-next-fast-quote.html; fresh-next-preservation.json.

### MANRI

A new inquiry started from Studio uses the existing form with the route #inquiry?from=studio. Its existing Save action becomes 加入追蹤 and saves into the existing inquiry/tracking model, then returns to Studio with the newly added case selected. The existing public inquiry route retains its draft-saving behavior. The return action points back to Studio when the inquiry originated there.

No second primary action or workflow-description row was added. The existing heading actions reflow at narrow widths. The initial implementation exposed a 366 px document width at a 320 px viewport with 200% text; the final heading keeps every action within the 305 px content width, with the action fonts still 28 px.

The same complete 林映辰 form that only saved a draft in the before source became a selected tracking case through keyboard Enter. A pending 羅書寧 inquiry, including its complete native photo, survived Chrome/server cold reopening and was added to tracking while offline using touch at 320 px and 200% text.

In the fresh transfer profile, 陳昀安 was added through the same primary action at 320 px and 200% text. Studio selected that new fifth case. Its original photo remained byte-for-byte equal to the 119,169-byte input. The original inquiries, follow-up draft and histories remained exact.

Evidence: results 004, 010, 016, 017, 019, 023, 029–030, 041 and 050; matched-final-layouts.json; manri-fresh-next.json.

### Morrow Press

The existing estimate footer now contains Save and Quote in one action group. Quote saves the current valid job and downloads a customer-facing HTML quote.

The quote contains the job identifier and title, client and contact, quantity, paper size in millimeters, stock and weight, both inks, number of printed sides, finishing, press-sheet count, due date, original artwork name and download, complete production notes, four actual price components and the total in USD. It uses the same cost function as the estimate.

The native Riverside quote at 200 copies was actually opened and printed. The first print placed the closing material on a second page; adjusted print spacing kept the complete final quote on one page without reducing text size. The final PDF contains the complete USD88 breakdown: 48 setup, 14 ink, 18 paper and 8 trimming.

The fresh profile created MP-1045, Winter ceramics trail, for Riverside Makers: 240 A5 copies, Fern 160 gsm, Forest and Black, two-sided, trimmed. Its native quote was opened at desktop and 320 px. The complete USD108.80 breakdown is 48 setup + 16.80 ink + 36 paper + 8 trimming. The original mountain.svg downloaded from the quote is exactly 815 bytes and equals the original input.

Evidence: results 011, 020, 023 and 040; morrow-customer-quote-final.html; morrow-customer-quote-final.pdf; morrow-final-print-verification.json; morrow-fresh-next-quote.html.

### Stillwork

Reply textareas grow with their complete contents and use the conversation's scrolling surface. At 390 × 844 and 200% text, the original pending reply previously had a 76 px client height and 242 px scroll height inside a second scrolling conversation. The final layout has only the conversation scroll. New long replies were saved through native Control+Enter at a measured 32 px font, including an 840 px growing reply after fresh transfer.

The phone document-list Transfer menu is placed in the existing search/New row. Fresh-profile testing also exposed the empty-document branch: the entire notes panel was hidden, taking Transfer with it. The final empty state places Transfer in the existing Documents navigation row. The New document label retains its complete available width. In both standalone and embed views at 320 px and actual 200% text, document occupies one text range at a 56 px font; the word is not split. The earlier document-start placement and its screenshots are retained under iterations and in the gallery.

The final version uses demo.js?v=284-final and refinement-276.css?v=284-final. A reproduced update failure showed a new service-worker cache containing an old HTML entry, which requested old asset URLs while offline. The existing precache now uses Request cache:reload for the listed assets. Final cache refinement284g holds the matching HTML, JS and CSS.

After the six-product cold cycle, the final navigation placement was checked once more with two separate profiles: a truly empty workspace and the complete transferred workspace. Both browsers were fully closed, the private server was stopped, and offline mode was set before the first navigation. The empty embed view exported its native 240-byte workspace. The populated document-list view exported the complete 447,434-byte workspace. Its complete values match the previously saved fresh-next workspace, excluding export time.

Evidence: results 012, 018–019, 032–037, 039, 045–049 and 051–052; stillwork-final-navigation-online.json; stillwork-final-navigation-cold-offline.json; stillwork-final-navigation-comparison.json.

### Borrowed

The existing pending-state text now shares the action footer with its existing controls. It retains the complete text and both actions. At 390 × 844 with 200% text, the usable form body increased from 632 to 658 px. There is no separate status row.

The original T10 reservation draft stayed exact through import, normal edits, cold/offline use and fresh transfer. Native keyboard and touch operations created T11 and then T12. All prior tools and histories remained exact when T12 was added.

The first preservation script incorrectly required the entire native Undo draft map to equal the imported map. The actual Undo snapshot contains the original reserve:T10 unchanged plus the new:new form needed to undo the newly saved tool. Both the first script/result and the corrected entry-level comparison are retained. No product data was changed to satisfy that check.

Evidence: before/after-borrowed-390-text200-layout.json; results 013, 024 and 039; borrowed-native-undo-observation.json; fresh-next-preservation-first.json; fresh-next-preservation.json.

### 頁邊 Bookshop

Opening the book editor locks the document background and leaves its dialog body as the scrolling surface. Complete title, description and note fields grow with their content. Required actions remain visible in the existing footer.

The first background-scroll correction still left an inner description scrollbar for an existing book at 200% text. That first result is retained. With the complete original 台南巷口筆記 introduction, before client/scroll heights were 310/425 at 390 px and 310/540 at 320 px. The final fields are 425/425 and 540/540 with a 32 px font. Only the dialog body scrolls. Keyboard navigation reached the cover controls, cancel and Save; touch saved the full notes.

The native existing-book edit survived full Chrome/server reopening and a later offline save. The original unfinished 手與土的日常 book remained exact. After fresh transfer, a new YB-0003 reservation was saved and its complete native receipt downloaded. All nine books, both earlier reservations, record drafts and the unfinished new book remained exact.

Evidence: results 013, 024, 026–027, 030–031, 043 and 050; before-bookshop-existing-*-layout.json; after-bookshop-existing-final-*-layout.json; bookshop-final-cold-offline.json; bookshop-fresh-next-reservation.txt.

## Matched native views

The original six-product comparison uses 1440 × 1000, 390 × 844, 320 × 740, and 390 × 844 with 200% text. All screenshots are native PNG output. Text enlargement doubles each current element's computed font size and explicit line height; it does not scale a screenshot or use a CSS transform. The original complete content remains in the forms.

The final Bookshop pending-editor matches use after-bookshop-final-matched-* against before-bookshop-*. The final MANRI intake matches use after-manri-intake-final-matched-* against before-manri-intake-*. The existing long Bookshop introduction also has matched before/final captures at a common 1000 px height. Their exact dimensions are listed in the gallery manifest.

No fixture text, original photo, required control or production font size was reduced for the captures.

## Native transfer and preservation

The six whole-workspace exports produced while offline were imported through each product's native UI into a newly created Chrome profile. Immediate native re-exports had identical complete JSON values, excluding only export timestamps. All five original-media downloads were opened or downloaded through the product and compared directly with the complete native input bytes.

The subsequent native records were:

| Product | Fresh next record | Final complete native file bytes |
| --- | --- | ---: |
| Stillwork | Ticket 4, Evan Wu, plus full saved reply | 447434 |
| Borrowed | T12, 折疊手推車 | 25318 |
| Morrow Press | MP-1045, Winter ceramics trail | 15019 |
| MANRI | Fifth inquiry, 陳昀安 | 658067 |
| Frame Studio | F-0109, 冬日陶作展 | 581426 |
| 頁邊 Bookshop | YB-0003, 周以安 | 623096 |

The fresh-next comparison verifies the previously imported records exactly, while identifying each newly added record. A later full Chrome/server cold cycle and offline-first navigation produced another six native exports with the same complete values. Stillwork's final small navigation placement received its own additional cold/offline entry check after that cycle.

The original-input comparison separately records the legitimate edits made during the earlier journeys: a width and appended note in Frame, Riverside's quantity in Morrow, appended Bookshop notes, and new conversations, tools and inquiries. Original long strings, original media, histories and original pending work remain present.

Evidence: pre-cold-preservation.json; fresh-import-comparison.json; original-byte-comparison.json; fresh-original-byte-comparison.json; fresh-next-preservation.json; fresh-final-cold-comparison.json.

## Cold and offline protocol

Chrome was launched with its own user-data directory and connected through CDP to the default context. Native downloads used Browser.setDownloadBehavior and completed Browser.downloadProgress file paths; Download.saveAs and acceptDownloads were not used.

A cold cycle closed Chrome with Browser.close and observed exit 0, stopped the task's private HTTP servers, then started a new Chrome process at about:blank. Offline cycles set the context offline before the first product navigation. Both app origins also used a same-page uncached fetch with the service worker temporarily bypassed. The recorded error was net::ERR_INTERNET_DISCONNECTED with the private servers stopped. navigator.onLine remained true in this Chrome environment and was left unchanged.

The first six-product cycle and the final post-transfer cycle are preserved independently. The final empty/populated Stillwork entry checks are separate. No successful later result overwrites an earlier failure.

## Preserved first failures and scope of checks

The evidence retains the original Frame lost-quote result, original MANRI draft-only result, the narrow MANRI action overflow, the remaining Bookshop textarea scroll, Stillwork's empty-list missing Transfer, the earlier document-start word split, the stale-HTML offline asset failure, and the first overly strict Undo comparison.

The mobile MANRI comparison export in result 029 looked for the list-only transfer menu while the detail view was open. The case had already saved correctly; result 030 completed the export after returning to desktop width. The native photo selector count in result 041 queried the upload input rather than its rendered gallery; the saved archive and direct photo bytes prove the attached original.

All changed JavaScript files passed node --check. The final Stillwork edits received an additional syntax check. The required repository check was run once; its exit 1 and complete output are retained. Ten copied historical README link targets need their original context in public packaging, and other failures are outside this implementation directory. Exact locations are in HISTORICAL-LINKS.md. The copied READMEs were left untouched.

## Runtime and handoff

Only the task's own Chrome profiles, private servers and worker were used. Runtime closure and output draining are recorded in CLEANUP.md. The neutral reviewer entry contains source roots, routes and complete native inputs without findings or evaluative guidance.
