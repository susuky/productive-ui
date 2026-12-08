# Independent cold review 290 — sealed verdict

**All six products earn a daily-use yes for their demonstrated ordinary workflows. None meets the sealed world-class standard.** Morrow Press has the strongest combined visual and operational finish; Frame Studio follows closely. The complete-data and continuity results are strong across the set. The remaining quality gaps concern working density, enlarged-text ergonomics, secondary controls, and customer-document presentation.

This verdict was sealed on 8 December 2026 after independent interaction with the six frozen products. The reviewer read the neutral reviewer start document and sealed the rubric before opening any product UI. Prior reviews, scores, implementation reports, patches, and design-skill rationale remained unread throughout evaluation. No application source was edited. No desired score was supplied.

## Scores and decisions

Scores use the rubric in [RUBRIC-SEALED.md](RUBRIC-SEALED.md). Dimensions are 0–10. The weighted total is displayed to one decimal; world-class requires **every** dimension to reach 9 and an excellent ordinary workflow.

| Product | Aesthetics 20% | Workflow 25% | Full data/media 20% | Keyboard/touch/reading 15% | Continuity/new work 20% | Weighted | Daily use | World-class |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Stillwork | 8.5 | 8.5 | 9.5 | 8.0 | 9.0 | **8.7** | **Yes** | **No** |
| 借物所 | 8.0 | 9.0 | 9.0 | 7.5 | 9.0 | **8.6** | **Yes** | **No** |
| Morrow Press | 9.0 | 9.0 | 9.5 | 8.0 | 9.0 | **9.0** | **Yes** | **No** |
| 慢日 MANRI | 8.0 | 8.5 | 9.5 | 7.5 | 9.0 | **8.6** | **Yes** | **No** |
| 留白 Frame Studio | 8.5 | 9.0 | 9.5 | 8.5 | 9.0 | **8.9** | **Yes** | **No** |
| 頁邊 | 8.5 | 8.5 | 9.0 | 8.0 | 9.0 | **8.6** | **Yes** | **No** |

The daily-use decisions rest on completed work: selecting an existing record, making an ordinary change, retaining unfinished work, producing a usable native handoff, recovering after a whole-browser/server shutdown, restoring into a fresh profile, and creating a distinct complete record. No core information loss or recurrent blocking product failure was observed during these paths.

The world-class decisions reflect the actual working surface. At enlarged text sizes, useful content loses too much vertical space to fixed or prominent areas in several products. Some secondary controls remain visually small. The strongest quotation outputs are substantially more composed than the plain text handoffs elsewhere. Passing the continuity sequence establishes a strong foundation; the visual and ergonomic scores retain their independent judgment.

## Review conditions and evidence

The two frozen document roots were served read-only on ports 25880 and 25881. Each product began with an independent fresh Chrome profile. A second fresh profile received the product's actual native export through its native import UI. Supplied inputs were copied whole into the owned evidence directory and imported without shortening notes, removing identities, replacing media, or discarding pending work.

System Chrome was spawned separately with its own user-data directory and debugging port, then connected through /json/version and Playwright chromium.connectOverCDP. The default browser context was used. Browser-level Browser.setDownloadBehavior used behavior allow, an absolute owned download directory, and eventsEnabled. Browser.downloadWillBegin and Browser.downloadProgress were retained through completion. The completed.filePath was read from the real filesystem. Per-action directories preserved native filenames.

The evidence contains **35 retained native download files, 7,843,734 bytes in total**, and **36 native completion events**. It also contains 101 screenshot/body observations, two additional screenshots of actual downloaded quotation documents, browser traces, original full screenshots, input originals, Chrome/server logs, and the append-only event journal. The one-file difference is explained under collection incidents below.

For each product, the ordinary online browser was closed with Browser.close and its owned process exit awaited. Both owned servers were stopped. The product profile was reopened in a new whole Chrome process, with offline conditions applied before its first navigation. A same-page unique fetch used cache no-store while Network.setBypassServiceWorker was true; every product's probe rejected with TypeError: Failed to fetch. The service worker bypass was reset after the probe.

The raw navigator.onLine value was **true in the first post-navigation observation for all six products**. This value is retained as observed. Stillwork also has an explicitly labeled additional CDP network-state condition: false before navigation became true after navigation; reapplying Network.overrideNetworkState in the current target produced false with the same failed fetch. No JavaScript navigator property was overwritten. Subsequent products kept their original first observations. Server exits, pre-navigation offline settings, and failed uncached service-worker-bypass requests establish the tested disconnected condition.

Desktop inspection used a 1440 × 1000 CSS viewport. Phone work used 390 px width and native CDP touch input for meaningful selections. Supplemental narrow observations used 320 × 568. True text-only 200% doubled computed font sizes and pixel line heights, while keeping the CSS viewport, DPR 1, and visual viewport scale 1 unchanged. Fourteen text-enlargement conditions were recorded. Screenshots show the real resulting layout; browser zoom was not substituted for this condition. Reviewed narrow captures showed no page-wide horizontal overflow, and primary reading/actions remained reachable by the demonstrated scroll and keyboard paths.

The evidence manifest is [EVIDENCE-INDEX.json](EVIDENCE-INDEX.json). The original journal is at `evidence/v08/ordinary-cold-290/events.jsonl`. Product examples below are relative to that evidence directory.

## Stillwork — 8.7, daily yes, world-class no

### Visual and daily-use judgment

Stillwork's dark green navigation, warm conversation list, serif message heading, and restrained reply surface make the current conversation easy to understand. The active message and preserved draft are immediately legible. The spacious desktop layout suits correspondence, although the short two-conversation dataset leaves substantial unused vertical space. The three major work areas feel related.

The conversation-to-document link worked in both directions. Daniel Wu's full family-session requirements and unfinished reply remained available while another conversation was completed. Mina Chen received a detailed pickup confirmation through Ctrl+Enter, preserving her earlier correction and reply. Documents retained structured headings, lists, and both original photographs. The analytics page reflected three conversations, three saved replies, two documents, and eight saved changes; its actual CSV download contained the corresponding daily row.

The narrow toolbar remains usable at 200% text, but it becomes an action strip dominated by controls while long serif message lines require many short scrolls. Document selection through the document-count control is less immediately obvious than the main Conversations/Documents navigation. These are efficiency and discovery issues in an otherwise coherent tool.

### Complete data, handoff, and new work

The supplied two conversations and two documents became **three conversations, two documents, three replies, and eight activity entries** after restored new work. Daniel's unfinished text stayed intact: “I have pencilled in 21 December, and will confirm the location after”. Both original attachments were opened and downloaded through the UI: family-breakfast.jpg, 1400 × 933, 129,792 bytes; and family-kitchen.jpg, 1200 × 1800, 200,776 bytes.

The fresh restored profile created Elin Hsu's **January repair café volunteer briefing** with her email, a complete 48-pack brief, dates, collection time, and required pages. A complete reply was saved by keyboard. Its real customer TXT includes recipient, email, subject, conversation number, and the entire reply. The final workspace JSON is 446,393 bytes.

Key evidence: `stillwork-main-imported.png`, `stillwork-main-keyboard-reply.png`, `stillwork-main-cold-offline.png`, `stillwork-restore-new-conversation.png`, `stillwork-restore-text200-narrow-320-viewport.png`, `stillwork-restore-second-original-restored.png`, and `stillwork-restore-analytics.png`.

Native outputs include `downloads/stillwork-restore/new-customer-reply/stillwork-reply-3-1.txt`, `downloads/stillwork-restore/restored-analytics-csv/stillwork-activity-14-days.csv`, and `downloads/stillwork-restore/restored-new-workspace/stillwork-workspace-2026-12-08.json`.

## 借物所 — 8.6, daily yes, world-class no

### Visual and daily-use judgment

Borrowed is the most direct operational ledger in the set. A row answers what the tool is, where it is, who has it, when it is due, and who comes next. The selected detail makes the next handoff explicit. Status colors and the reserved/overdue states support work selection without requiring a separate explanatory panel.

T09's queued borrower was handed the torque wrench using the real prefilled form. The full contact, exact working location, due date, socket inventory, return time, and reset instruction were saved. The newly added history entry appeared above the existing return, correction, reservation, and original loan. Previous-location and previous-due information survived the correction history.

The table is information-rich, with secondary text and small edit/cancel controls less comfortable than the primary buttons. At 320 px and text-only 200%, the dark detail header takes approximately half the viewport before the scrollable loan information. The record is readable, but reviewing the complete borrower/location/notes requires more movement than the desktop ledger suggests. This is the clearest enlarged-text density weakness of the six.

### Complete data, handoff, and new work

The original ten tools, reservation queue contents, care notes, histories, and T10 unfinished reservation were retained. T10's draft still contains 張庭安, the full D棟3樓 phone contact, and the unfinished community-bookshelf question. The selected T09 history contains five entries after the handoff, including its prior-loan correction details.

After fresh-profile restore, a genuinely new **T11 桌上型虎鉗 · 75毫米** was created with category, storage location, and full rubber-jaw/bolt/hex-key care instructions. It was then lent to 許以琳 with full contact, worktable location, due date, and a complete joint-repair handoff note. The final native file has **11 tools** and the original unfinished reservation. The operational handoff is the complete loan record and its native workspace export; no separate customer receipt was observed in this workflow.

Key evidence: `borrowed-main-imported.png`, `borrowed-main-handoff-complete.png`, `borrowed-main-phone-pending-draft.png`, `borrowed-main-cold-offline.png`, `borrowed-restore-new-complete-loan.png`, and `borrowed-restore-text200-narrow-320-viewport.png`.

Final native output: `downloads/borrowed-restore/restored-new-workspace/借物所-2026-12-08.json`, 28,870 bytes.

## Morrow Press — 9.0, daily yes, world-class no

### Visual and daily-use judgment

Morrow Press has the strongest first-glance composition: plum job navigation, a large original artwork preview, a restrained production form, and a clearly resolved total. Its visual identity carries into the downloaded quotation. The image is central to the work, while paper, inks, sides, finishing, due date, and production state remain close together.

The quantity comparison gave a practical way to change the Riverside winter walk job. Selecting 252 copies produced a complete USD 96.32 quote. The actual downloaded HTML was opened independently and visually inspected. It includes the client, contact, image, filename, original-art download link, dimensions, paper, inks, two-sided production, trim, 126 press sheets, due date, itemized pricing, and the full production note. This is an unusually complete customer handoff for a small ordinary tool.

At 320 px with 200% text, the branded heading and long job title occupy most of the first visible page, and the persistent price/action area uses roughly 140 px. The form remains accessible by scrolling, but the visible working area is noticeably compressed. A tighter enlarged-text header/footer treatment is the main reason the world-class decision remains no.

### Complete data, handoff, and new work

All six original jobs, six artwork entries, and the pending MP-1044 edit were retained. The unfinished plant-exchange note still ends with “Client asked whether we can add”. Original mountain.svg and botanical.svg were downloaded as actual files, including botanical.svg during disconnected use.

The fresh restored profile created **MP-1045 Spring propagation workshop cards** for Eastbank Library Garden, with Elin Hsu's phone/email, botanical.svg, 160 A5 Oat 100 gsm cards, Forest and Orange inks, two-sided printing, trimming, 6 January due date, Ready state, and complete proof/packing/pickup instructions. The new actual HTML quote shows USD 76.80. The final JSON contains **seven jobs**, the original draft, and the artwork collection.

Key evidence: `morrow-main-imported.png`, `morrow-actual-customer-quote.png`, `morrow-main-cold-offline.png`, `morrow-restore-new-complete.png`, and `morrow-restore-text200-narrow-320-viewport.png`.

Native outputs include `downloads/morrow-main/customer-quote/MP-1043-Riverside winter walk-quote.html` and `downloads/morrow-restore/restored-new-workspace/MorrowPress-workspace.json`, 15,050 bytes. The evidence index identifies the new MP-1045 quotation's native filename and completed path.

## 慢日 MANRI — 8.6, daily yes, world-class no

### Visual and daily-use judgment

MANRI's warm paper background, restrained rust accent, Chinese serif titles, and real reference photographs suit a small photography practice. The studio view makes selected identity, tracking state, follow-up date, detailed request, and history visible. The desktop proportions leave a large amount of quiet space; this is calm but less efficient for repeated administration than the stronger production tools.

Wu Yating's booking was moved to the scheduled state with a new follow-up date and a complete note. The previous 15:00 proposal and 15:30 correction remained visible in history. The new follow-up added a third history entry. Both family and brand reference originals were opened and downloaded.

The enlarged narrow view spends substantial vertical space on the site identity and contact block before the tracking controls. The customer TXT is complete but exposes a long reference ID, byte count, image dimensions, and an epoch-millisecond original-file date ahead of the customer's narrative. Those fields are useful as stored metadata; their prominence in the customer handoff weakens the document's editorial quality.

### Complete data, handoff, and new work

The original two inquiries, their full photographic requirements, reference filenames/media, correction history, and Yi He's pending follow-up draft survived. The final draft still reads “先提供1月13日上午的時段，請創作者回覆工作桌整理”.

A fresh restored profile created 許以琳's complete **mother's seventieth-birthday family session**: three adults, February 2027, weekend at home, album and wall-print purposes, full natural-interaction and seated/rest-break requirements, email/LINE contact, and the original family-breakfast.jpg. The inquiry was saved, added to tracking, moved to contacted, and given a 15 January follow-up with a complete scheduling note.

The actual customer inquiry TXT is 1,368 bytes and includes the full request, selected package, contact, and reference metadata. The final native tracking JSON is 512,226 bytes with **three inquiries** and the original pending draft.

Key evidence: `manri-main-imported.png`, `manri-main-scheduled-history.png`, `manri-main-cold-offline.png`, `manri-restore-new-inquiry-complete.png`, `manri-restore-new-tracked-complete.png`, and `manri-restore-text200-narrow-320-viewport.png`.

Final native output: `downloads/manri-restore/restored-new-workspace/慢日-詢問追蹤.json`. The native customer TXT retains its long original Chinese filename under `downloads/manri-restore/new-customer-inquiry/`.

## 留白 Frame Studio — 8.9, daily yes, world-class no

### Visual and daily-use judgment

Frame Studio is a strong ordinary production interface. The work list exposes thumbnail, customer, amount, status, and due date. The selected work joins its original image with dimensions and four immediately comparable frame/glass prices. The saved/pending distinction is visible near the work and in the list.

Wu Yating's 31.5 × 21 cm family photograph was progressed to ready for collection. Its original notes and contact remained complete. The real quotation HTML was downloaded, opened, and visually inspected: image, original filename, customer/contact, dimensions, material, glass, due date, total, detailed calculation, and the complete notes are all present. The NT$997 total is prominent and the cost breakdown is readable.

The desktop form has a large gap between the image/pricing area and customer notes, while the selected detail and long work list create uneven page density. The camera/expand and transfer icons require more visual interpretation than the clear text actions. At narrow 200% text, fields stack intelligibly and the two bottom actions remain usable; the fixed action strip still reduces the space available for the form. These are modest finish issues rather than recurrent workflow blocks.

### Complete data, handoff, and new work

All eight imported cases, their media, and the unfinished F-0108 notes were retained. The pending edit still ends “客人詢問可否另加”, while the saved work's original complete hanging-hook note remains separate. family-breakfast.jpg and brand-studio.jpg were downloaded through the original-view UI.

The fresh restored profile created **F-0109 母親與餐桌的記憶** for 許以琳, with email/LINE, a 45 × 30 cm original photograph, wood frame, low-reflection glass, 14 February due date, and complete birthday, mat, hook, and pickup instructions. It was saved and confirmed into production. Its actual quote is NT$1,296, and the final JSON contains **nine records** and the original pending draft.

Key evidence: `frame-main-imported.png`, `frame-actual-customer-quote.png`, `frame-main-ready-for-collection.png`, `frame-main-cold-offline.png`, `frame-restore-new-complete.png`, and `frame-restore-text200-narrow-320-viewport.png`.

Final native output: `downloads/frame-restore/restored-new-workspace/裱框案件-2026-12-08.json`, 623,460 bytes. Both actual quotation HTML files are retained with their native Chinese filenames.

## 頁邊 — 8.6, daily yes, world-class no

### Visual and daily-use judgment

The shop has a welcoming editorial rhythm: restrained typography, illustrated covers, one featured book, and quiet category/search controls. The original uploaded street photograph remains visibly distinct from the sample illustrated covers. Browsing, the reservation basket, the pickup counter, and book management form a clear local-shop journey.

The pickup counter made existing customer/date/notes and the download action easy to find. Lin Zhiyuan's reservation retained its original note when the new 13:30 pickup and bookmark/packaging detail was appended. The saved unfinished new-book form reopened with its author, price, and full description. Search returned a clear empty state and then the expected single Tainan book.

The large editorial cards produce a long page for nine books, with a sparse last row. This is pleasant for browsing but less efficient for repeated lookup. At narrow 200% text, the success document's large code, name, and pickup-date block occupy most of the first screen; the practical item and notes content lies farther below. The actual reservation TXT is complete and easy to share, but its visual finish is plainer than the storefront.

### Complete data, handoff, and new work

The original **nine books, two reservations, original cover, and unfinished new-book draft** survived. The draft 手與土的日常 retains 沈以禾, price 560, category, and its complete twelve-month pottery-studio description. The original tainan-alley.jpg was opened and downloaded at 960 × 1280, 459,237 bytes.

The fresh restored profile created **YB-0003** for 許以琳, with email, 13 December pickup, two copies of 台南巷口筆記 and one copy of 一張餐桌的旅行. Native touch increased the quantity, and keyboard submission completed the reservation. The full note distinguishes the two gifts, kraft wrapping and cards, the personal copy, collection time, and email notification. The actual TXT lists all items, quantities, NT$1,420 total, pickup details, and the full note.

The final JSON has **nine books, three reservations, and the preserved new-book draft**. Its 1,235,981 bytes include the original cover in the catalog and the reservation snapshot.

Key evidence: `bookshop-main-imported.png`, `bookshop-main-counter.png`, `bookshop-main-preserved-book-draft.png`, `bookshop-main-cold-offline.png`, `bookshop-restore-new-reservation-complete.png`, and `bookshop-restore-text200-narrow-new-reservation-viewport.png`.

Native outputs include `downloads/bookshop-restore/new-customer-reservation/頁邊-YB-0003.txt` and `downloads/bookshop-restore/restored-new-workspace/頁邊資料-2026-12-08.json`.

## First attempts and collection incidents

All recorded first attempts remain in the journal and available screenshots/traces. They were classified using the actual resulting state.

1. **Stillwork download collision.** The first online and offline workspace downloads initially used the same suggested filename in the same directory. The offline download replaced that first disk path. Both native completion events remain, and the offline file used for fresh-profile restore remains. Subsequent native downloads used separate action directories. The original online disk file is the sole known lost collection artifact.
2. **Stillwork offline flag sequence.** The original navigator.onLine true observation, failed fetch, and cold screenshot were preserved. The additional CDP condition and same-target reapplication are separately recorded. The first trace was renamed and retained before the later run.
3. **MANRI controller interruption.** A guessed import-control name left a filechooser wait unresolved; the original reviewer controller exited with code 1 before any import occurred. Its three owned process IDs were checked and observed exited. A new controller resumed the same durable task and the existing untouched MANRI profile. This interruption was a reviewer-harness failure.
4. **Locator and state assumptions.** Borrowed's data summary and resumed-draft caption, Frame's two import dialogs and automatic dialog closure, Frame's direct quotation download, Stillwork's already-open narrow detail, and the accessible name Export CSV required correcting reviewer locators or expectations. Original failures are retained. Each corresponding ordinary product action subsequently completed from the observed UI.
5. **Trace ownership.** Online traces were retained before cold reopening. Completed restored-workflow traces were renamed before supplemental narrow tests. Full original screenshots were retained; no corrected screenshot replaced a first observation.

The evidence index lists the exact command IDs, timestamps, errors, native file paths, and lifecycle events. These collection incidents do not reduce product scores; they bound the supporting evidence.

## Highest-value finishing work

- **借物所:** make the enlarged-text detail header yield more height to the active loan and queue; enlarge secondary edit/cancel targets.
- **Morrow Press:** compress the enlarged-text brand/title area and persistent price actions while preserving the strong original-art and quotation treatment.
- **MANRI:** reduce the administrative page's introductory space and move machine-oriented reference metadata out of the primary customer-document reading sequence.
- **Stillwork:** make document selection more apparent and refine the narrow action strip's balance with the message.
- **Frame Studio:** tighten the space between artwork/pricing and notes; strengthen the meaning and target size of secondary icons.
- **頁邊:** improve catalog density for repeat visits and give the reservation handoff the same typographic care as the storefront.

## Resource closure and reproducibility

All product browser contexts were closed, every normally managed Chrome process exited, and both owned HTTP servers were stopped. The journal records 42 owned spawns and 39 normal exit events; the remaining three belong to the documented controller interruption and were separately observed exited before recovery. The final evidence index records an empty application-context set.

Owned artifacts are confined to `docs/reviews/v08/ordinary-cold-290`, `evidence/v08/ordinary-cold-290`, and `.artifacts/ordinary-cold-290`. Frozen source roots, formal Atlas/Kanso repositories, and other reviewers' resources remained untouched. No application-source reading, source patches, global builds, shared-dirty scans, external search/auth flows, or added hash/checksum mechanisms were used for this review.
