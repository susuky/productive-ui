# Ordinary refinement 300 — implementation and observed results

Candidate 300 is an isolated refinement of the complete frozen ordinary-refinement-284 source. It is ready for an independent review through REVIEWER-START.md. The original 290 rubric, verdict and scores remain sealed and unchanged.

The frozen candidate contains 121 files, totalling 4,708,593 bytes. Nineteen source files differ from 284. SOURCE-MAP.json gives the baseline, candidate and canonical path for every changed file; candidate.patch contains those differences. The six complete original native inputs are retained in reviewer-inputs. The frozen source is read-only.

## Product changes

| Product | Focused change | Practical result |
| --- | --- | --- |
| Stillwork | Made the existing document-count picker visibly interactive, added visible Download text to the existing reply action, and tightened the narrow conversation title, reading padding and toolbar spacing. | A document picker and a reply file can be found in their existing rows. Full conversations and pending replies remain readable with less vertical travel. |
| Borrowed Workshop | Made the mobile detail dialog one scroll surface, reduced title/header spacing, and gave existing queue actions bordered 44px targets. | The current borrower, location and handoff actions appear earlier. The large heading scrolls with the rest of the record. |
| Morrow Press | Kept the narrow wordmark on one line, tightened the job heading, made Edit visible, and returned the quote/save area to normal document flow on short viewports. | Copies and Format appear earlier, and the estimate no longer covers production fields at 320 × 568 with enlarged text. |
| MANRI | Tightened the narrow studio identity section, returned the short-viewport save row to document flow, reorganised customer text, and added a standalone HTML inquiry in the existing download disclosure. | Customer files lead with the person, contact, requested date, purpose, complete narrative, package and meaningful reference names. Original media can be opened and downloaded from the HTML. |
| Frame Studio | Made original-photo and replacement actions visible, separated the narrow back control from the production action, tightened notes spacing, and returned the save area to document flow on short viewports. | Original media and replacement are easier to find, the enlarged header controls stay distinct, and the save area does not cover dimensions. |
| Yebian Bookshop | Added a printable HTML reservation sheet alongside the existing TXT in the existing download action, tightened the receipt date, kept the reservation code together, and reduced ordinary catalog cover/row spacing. | Customer handoff includes identity, contact, pickup instructions, quantities, unit prices, totals, full notes and the original cover link. Existing secondary actions remain in their existing rows. |

MANRI's human-readable text now uses a formatted preparation date and the customer's name, contact, purpose and requested timing. References use their original filename, dimensions and selected-work attribution. Internal identifiers and raw file timestamps remain in native workspace/inquiry data. HTML adds the same complete customer context and embeds the original client reference. The existing TXT and EML paths remain available.

No storage schema, pricing formula or original record was changed by the implementation. Six service-worker cache names were advanced for the changed assets.

## Matched narrow observations

The comparisons used the same complete native inputs and selected records. Each run began from fresh storage. The CSS viewport was 320 × 568 with DPR 1 and visual scale 1. The text-only condition doubled each rendered element's original computed font size and pixel line height once, leaving layout dimensions, CSS viewport and browser zoom unchanged. Desktop and normal narrow screenshots were also retained.

| Product / observation | Frozen 284 | Final 300 |
| --- | ---: | ---: |
| Stillwork conversation scroll height | 1,809px | 1,460px |
| Stillwork top action row | 69px | 65.19px |
| Borrowed detail header | 281.59px | 209.59px |
| Borrowed detail scrolling | 286.41px nested body viewport | Whole 568px dialog scroll surface |
| Morrow masthead | 114.75px | 67.78px |
| Morrow Copies input top | 439.53px | 375.75px |
| Morrow quote area | 142.16px sticky overlay | 142.16px in document flow |
| MANRI identity section | 199.67px | 130.59px |
| MANRI progress control top | 366.23px | 267.97px |
| MANRI save row | 150.98px sticky overlay | 150.98px in document flow |
| Frame save area | 133.80px sticky overlay | 133.80px in document flow |
| Bookshop pickup-date block | 200.63px | 164.81px |

These are observations of the recorded states. The complete originals and all 16 measurement records are retained in MATCHED-MEASUREMENTS.json.

The final matched after-image prefixes are stillwork-qualified-final, frame-qualified-final and bookshop-qualified-final; the final after-image prefixes for Borrowed, Morrow and MANRI are borrowed-main, morrow-main and manri-main. Before-image prefixes are each product's before profile. Each prefix has matched-desktop, matched-narrow-320, matched-text200-320 and matched-text200-full originals. Stillwork also has the document picker view.

Three first candidate issues were retained and corrected during implementation: an existing high-specificity Stillwork typography rule defeated the initial density change; Frame's enlarged back label overlapped the production action; and the new Bookshop disclosure initially split YB-0002 over two lines. Their initial screenshots, observations and later corrected originals are all present.

## Ordinary work with complete starting data

| Product | Meaningful operation | Retained native result |
| --- | --- | --- |
| Stillwork | Linked Daniel Wu's conversation to the complete photo-session brief; opened and downloaded both original family photos; saved a complete second reply to Mina with Ctrl+Enter; used touch navigation back to Daniel. | Customer reply TXT and complete workspace. Daniel's unfinished reply remains. |
| Borrowed | Handed T09 to the queued 林致遠 with contact, location, due date and complete handoff note; saved through keyboard navigation; opened T10's unfinished reservation by touch. | Complete ledger and five T09 history entries. T10's original pending fields remain. |
| Morrow | Changed the real MP-1043 job to 252 copies and saved by keyboard; downloaded and opened the USD 96.32 quote; downloaded mountain.svg and botanical.svg; opened Edit by touch. | Quote HTML, both original SVG files and complete workspace. MP-1044's pending production note remains. |
| MANRI | Downloaded the original brand reference; updated 吳雅婷 to booked with a December 18 followup and full arrangement notes; opened the three-entry history and a family original by touch. | Complete tracking workspace and both original JPEGs. 沈以禾's pending note remains. |
| Frame | Downloaded the original studio photo; moved F-0107 to ready by keyboard; opened the actual NT$ 997 quote and family original. | Quote HTML, original JPEGs and complete workspace. F-0108's pending note remains. |
| Bookshop | Corrected 林致遠's pickup note without dropping the original text; downloaded and opened the complete receipt; opened 台南巷口筆記 by touch and downloaded its original cover. | Receipt HTML, full original cover and complete workspace. The unfinished new-book draft remains. |

MANRI's matched customer comparison used the complete original 吳雅婷 inquiry extracted intact from the native tracking input and imported through the inquiry interface. That original object, including all fields and media, is retained at evidence/v08/ordinary-refinement-300/inputs/manri-complete-wu-inquiry.json. Actual before TXT, after TXT and after HTML downloads are retained.

## Cold offline and fresh restoration

Every qualified Chrome process was closed, and all four owned candidate/baseline HTTP servers were stopped. Each product's same saved profile was then reopened with offline configured before its first navigation. All six loaded their workspace and produced a complete actual native export.

The actual navigator.onLine value was true in all six observations. A unique same-page fetch with cache set to no-store and Service Worker bypass enabled rejected with TypeError: Failed to fetch in every case. Those first observations, the before-navigation event, browser spawn/exit, server exit and full original screenshot are retained. No navigator property was overwritten.

The six cold native files were imported into six new restore profiles. Full new work was completed through the UI:

| Product | New complete work | Final restored workspace |
| --- | --- | --- |
| Stillwork | Ada Lin's January neighbourhood bookbinding workshop: full identity/contact, detailed twelve-person request, complete reply and downloaded customer TXT. | 3 conversations, 2 documents, 8 activity events |
| Borrowed | T11 手動裝訂器 · A5長臂: classification, storage, full accessory/care instructions, then a complete loan to 林雅達 with contact, location, due date and handoff note. | 11 tools, new loan history, original T10 reservation draft |
| Morrow | MP-1045 January paper garden workshop for Cedar Lane Reading Room: full contact, original botanical.svg, 144 A5 copies, Fern paper, Forest/Coral inks, two sides, trim, due date, Ready state and full production notes. | 7 jobs; actual USD 87.68 quote; original MP-1044 draft |
| MANRI | 林雅達's January 16 three-person brand inquiry: full purpose and narrative, contact, work location, actual brand-hands.jpg attachment, then a complete contacted followup. | 3 inquiries; new history entry; original 沈以禾 draft |
| Frame | F-0109 紙與光的工作桌: customer/contact, due date, 32 × 24cm, aluminium/low-reflection glass, full customer note and original brand-studio.jpg; saved and confirmed for production. | 9 cases; actual NT$ 976 quote; original F-0108 draft |
| Bookshop | YB-0003 for 林雅達: two 台南巷口筆記 plus one 一張餐桌的旅行, contact, January 15 pickup and complete workshop/packaging note. Quantity was changed by touch and reservation confirmed by keyboard. | 9 books, 3 reservations; actual NT$ 1,420 HTML/TXT receipt; original book draft |

Each of those actual final exports was imported into another fresh final-restore profile. The new record and the supplied pending draft were opened. A further actual native export was downloaded from each final restoration. NATIVE-STATE-OBSERVATIONS.json records the resulting identities, counts, pending notes, history counts and original media metadata; the full source data is in the native files themselves.

The supplied pending text remains complete: Daniel's unfinished reply; 張庭安's T10 reservation and contact; MP-1044's unfinished production note; 沈以禾's studio followup; F-0108's unfinished framing note; and the complete 手與土的日常 book draft.

## Actual customer files

The file collection uses separately spawned installed Chrome, the default CDP context and browser-level download behavior. Each action has its own directory. The collector retained downloadWillBegin and all downloadProgress events through completed.filePath, then read that real path. NATIVE-DOWNLOADS.json and EVIDENCE-INDEX.md preserve all 53 paths, original filenames and sizes.

Eleven customer documents were opened from their actual file URLs and captured at full height. New MANRI and Bookshop HTML pages were visually inspected alongside the existing Morrow and Frame quotes. The original image/SVG links in MANRI, Morrow and Bookshop customer documents were operated and produced completed native JPEG/SVG downloads.

The actual MANRI EML is 384,826 bytes. Parsing it shows the complete new customer text, the original 160,074-byte manri-inquiry.json attachment and the 119,169-byte brand-hands.jpg attachment. EML-OBSERVATION.json retains the decoded text and attachment metadata. The EML was downloaded locally through the existing handoff dialog.

## Verification and failure record

Ten changed JavaScript files, including all six service workers, passed Node syntax checks. SYNTAX-CHECKS.json records each command result. Native workflows, customer files, original-media downloads, keyboard/touch, text enlargement, offline reopen and two fresh imports per product were observed directly.

FAILURES.md and FIRST-FAILURES.json preserve the three initial visual issues and eight controller/selector errors, including recovery points. Initial screenshots were kept. Five online favicon 404 messages appear in both baseline and candidate Borrowed sessions; the HTTP logs identify the requested path as /favicon.ico. Offline resource failures are retained alongside the failed fetch evidence.

## Source and resource handoff

- Frozen candidate: docs/reviews/v08/ordinary-refinement-300/source
- Complete original inputs: docs/reviews/v08/ordinary-refinement-300/reviewer-inputs
- Neutral entry: REVIEWER-START.md
- Changes and lineage: candidate.patch, SOURCE-MAP.json, SOURCE-INDEX.json
- Complete evidence: evidence/v08/ordinary-refinement-300
- Durable task: 1325281900e04b69b7ef29c1f65f1fd9
- Owned working files: .artifacts/ordinary-refinement-300
- Owned ports: 26020–26039

All 40 Chrome spawns and 7 HTTP-server spawns have recorded exits, and all 47 process paths are absent. The controller completed with exit 0 and was drained to byte 206,697 with no unread output. RESOURCE-CLOSURE.json and EXECUTION-CLOSED.md record closure. The canonical sources, frozen 284/290 artifacts, formal Atlas/Kanso repositories, shared port 19544 and tasks 176/177 were left untouched.
