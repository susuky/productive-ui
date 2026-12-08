# Evidence index — ordinary-cold-306

Repository: /home/nvidia/ping/productive-ui  
Durable task: 1048780a26264a36bc6cfac5d225bbe0  
Controller process: 6b25bb28a50b4d4cb72d0ba8efb4e3d2  
Owned ports: 26100 (frozen 276 docs), 26101 (frozen 277 docs), 26102 (individually spawned Chrome CDP).  
Owned profiles: .artifacts/ordinary-cold-306/{primary,fresh,restore}.

## Read order and verdict

1. Neutral candidate entry: docs/reviews/v08/ordinary-refinement-300/REVIEWER-START.md.
2. Full raw reviewer-inputs; copies and decoded media retained under evidence/v08/ordinary-cold-306/originals.
3. RUBRIC-SEALED.md written before the first UI navigation.
4. First-glance observations appended immediately after each first screenshot.
5. All UI / native / offline / migration tests completed.
6. VERDICT-SEALED.md and score-seal.json written.
7. No optional implementation material was read.

Candidate files were never edited. The review wrote only its own docs, evidence and artifacts directories; browser-local application data changed through the candidate UI.

## Files to read first

| Purpose | File under evidence/v08/ordinary-cold-306 |
|---|---|
| Scores and sealing time | score-seal.json |
| All main native files with exact completed.filePath | native-index.json |
| Each original attachment's native output | all-original-native-media.json |
| Every original media payload compared directly by bytes | all-original-media-byte-comparison.json |
| All original records compared by id | all-original-record-value-differences.json |
| Original full drafts compared directly | original-draft-value-comparison.json |
| New submitted business fields and complete text compared directly | new-business-exact-value-comparison.json |
| All original records physically opened in UI | all-original-ui-readback-index.json |
| Cold-start results and raw onLine values | cold-results.json |
| Whole pre-offline process closure | cold-whole-close.json and events.jsonl |
| Original-media offline byte equality | cold-media-parity.json |
| Restored new-media byte equality | restored-media-parity.json |
| Customer HTML full text and actual controls | customer-documents.json |
| Customer attachment raw bytes | customer-media-parity.json |
| Chrome native 200% original measurements | chrome-native200.json |
| Native 200% real keyboard operations | native200-keyboard-actions.json |
| Specific text-only measurement | manri-text200-notes-measurement.json |
| Counts | evidence-counts.json |
| Final owned resource closure | resources-closed.json |
| Controller output drained through exit | controller-drained.json |
| Independent final port/process observation | owned-resources-check.json |

Every native directory has the actual downloaded file, events.json with browser download events, and readback.json containing the exact completed.filePath and real byte count. Three unsuccessful native action directories are retained, with their selector failures in events.jsonl.

## Runtime entry points

| Product | URL on owned local servers |
|---|---|
| Stillwork | http://127.0.0.1:26100/demo/?scene=inbox&mode=after |
| Borrowed | http://127.0.0.1:26100/studies/borrowed-workshop/candidate-v2/ |
| Morrow | http://127.0.0.1:26101/studies/morrow-press/ |
| MANRI | http://127.0.0.1:26101/studies/plain-brief-photography/#studio |
| Frame | http://127.0.0.1:26101/studies/frame-studio/ |
| Bookshop | http://127.0.0.1:26101/studies/plain-brief-bookshop/refinement-18/ |

Node: /home/nvidia/.nvm/versions/node/v24.15.0/bin/node. Browser: /usr/bin/google-chrome. Browser plugins_list returned an empty list, so the installed Playwright CDP connection was used. No launchPersistentContext and no saveAs were used.

The line-oriented controller lives at docs/reviews/v08/ordinary-cold-306/controller.cjs. events.jsonl records every command body in execution order, all download events, all screenshots, exceptions and process start/exit observations. validate-new-values.js contains the direct business-value comparisons.

## Native download method

Chrome was individually spawned with --headless=new, --remote-debugging-port=26102 and a reviewer-owned --user-data-dir. /json/version yielded the WebSocket debugger URL. chromium.connectOverCDP connected to the existing browser and browser.contexts()[0] selected its default context.

Before each normal UI export click, browser.newBrowserCDPSession() sent Browser.setDownloadBehavior with behavior=allow, an absolute unique reviewer-owned directory and eventsEnabled=true. Browser.downloadWillBegin and Browser.downloadProgress events were retained. Only a completed event containing filePath was accepted; fs.readFileSync read that actual file. No download API replacement was used.

Full JSON values were recursively compared. Export timestamps were included in comparison and appear as actual differences where applicable. Raw image/SVG bytes were compared with Buffer.equals, without any digest.

## Offline protocol

The first primary Chrome process exited with code 0; both owned Python servers received SIGTERM, and independent HTTP fetches to both ports failed. The same primary profile was reopened in a new Chrome process. context.setOffline(true) was called before any candidate navigation.

All six first navigations returned Service Worker 200. Each page then used Network.setBypassServiceWorker(true) and Network.setCacheDisabled(true), followed by a unique same-origin fetch with cache:no-store. All probes failed with TypeError: Failed to fetch. All six raw navigator.onLine values were true and were preserved exactly.

After the probe, Service Worker bypass was removed for normal offline operation. All six workspaces exported natively while offline and were read back. Five products with media opened and natively downloaded original images/SVGs offline; bytes matched the earlier originals. Borrowed's pending reservation was opened and read in full.

## Fresh continuation and second restore

The fresh and restore profile directories did not exist before their respective browser launches. The fresh profile imported the actual native working outputs, not reconstructed fixtures. Each import was exported natively and compared by every value.

| Product | New complete work performed in fresh profile |
|---|---|
| Stillwork | Amelia Lin complete conversation, keyboard-saved reply, linked full-text document, original JPEG attachment |
| Borrowed | T11 garden trolley, complete loan, next-person reservation, returned location/condition, all three history entries |
| Morrow | MP-1045 January seed exchange, newly uploaded original SVG, client/contact/email, 240 A4/Fern/Forest+Black/two-sided/trim, date, notes, Ready, $161.60 quote |
| MANRI | Two-person brand inquiry, complete purpose/notes/contact, original JPEG, HTML/text inquiry, booked followup/date and history |
| Frame | F-0109 complete customer/contact, 27.5×36.5 cm, aluminum/low-reflection, original JPEG, full notes/date, production→ready, NT$1,071 quote |
| Bookshop | Completed original book draft as book-2, then independent new book-3 with original cover/full description/note, YB-0004 full customer reservation and customer HTML/text |

Final outputs were imported into the second empty profile, exported natively again, and compared by all values. Only exportedAt changed in Stillwork, Frame and Bookshop; all business values matched. Each new record was physically selected afterward; full original media were opened and natively downloaded again.

## Customer documents

Morrow, MANRI, Frame and Bookshop customer HTML documents were opened using file:// URLs in the actual owned Chrome. Complete body text and controls were read, keyboard Home/End were used, print controls clicked, and Frame's price-details disclosure operated. Original attachment links in Morrow, MANRI and Bookshop produced native completed.filePath downloads and identical bytes. Frame's embedded original image data were decoded and directly compared with the original JPEG.

Stillwork Export documents produced full JSON with media; the actual downloaded JSON was opened in Chrome. Borrowed's full native JSON was likewise opened and read. These output formats affect the customer-document quality scores.

## Device, text and native zoom evidence

screens/ contains 208 PNGs. Product prefixes include first, 390x844, 320x800, 320x568, text200-1440, chrome-native200, native200-keyboard, cold-first-navigation, fresh-empty, fresh-complete, restore-empty, restored-final, original-ui and original-media.

Text-only 200%: at a 1440×1000 viewport, each existing rendered element's computed font-size was doubled in pixels. There was no CSS zoom, DPR change or viewport-scale change; DPR and visualViewport.scale remained 1. Reload restored the ordinary rendering. MANRI followup notes were measured at 268.75 px wide and 577.94 px high; they remained visible/focusable while the columns were cramped.

Chrome native 200%: the real Chrome settings page's #zoomLevel select was set to 2. Every page measured innerWidth=720, innerHeight=500, DPR=2, visualViewport.scale=1 within a 1440×1000 physical viewport. Real keyboard actions opened the Stillwork link chooser, Borrowed searched/selected tool, Morrow quantity comparison, MANRI/Frame originals and Bookshop book details at this zoom. Setting was reset to 1.

Actual touch used CDP touch emulation and Input.dispatchTouchEvent touchStart/touchEnd on visible button rectangles. These were executed at the narrow target viewport, rather than translated into mouse clicks. events.jsonl preserves the exact actions.

## First failures retained

events.jsonl preserves unsuccessful selectors, disabled Saved clicks, hidden Transfer-menu clicks and screenshot timeouts. Those are reported as reviewer automation errors, not candidate bugs. Native Page.captureScreenshot was used after Playwright screenshots timed out at some zoom/original-image states. No failed screenshot or download artifact was replaced silently.

Product findings are documented separately in VERDICT-SEALED.md: text-only narrow columns, stale Undo feedback, rich-text pasted blank lines and the customer-facing JSON limitation. Original media, data and primary flows passed.
