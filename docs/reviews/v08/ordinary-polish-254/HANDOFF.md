# Ordinary polish 254 — handoff

Candidate implementation and native verification are complete. Parent owns canonical integration and Git. The current canonical source, including integrated 246, was copied on 2026-12-08 at 05:08 UTC. The sealed cold-250 verdict and scores are unchanged.

## Integration package

All paths below are relative to /home/nvidia/ping/productive-ui.

- Candidate: .artifacts/ordinary-polish-254/candidate
- Nine-file overlay: .artifacts/ordinary-polish-254/overlay
- Unified patch: .artifacts/ordinary-polish-254/scoped.patch
- Original preimages: evidence/v08/ordinary-polish-254/preimages
- Exact absolute source / candidate / overlay / preimage mapping: [source-map.json](source-map.json)
- Matched visual review: [README.md](README.md)
- Native evidence and measurements: [validation.json](../../../../evidence/v08/ordinary-polish-254/validation.json)
- Retained failures and corrections: [first-failures.json](../../../../evidence/v08/ordinary-polish-254/first-failures.json)

Copy the overlay to the corresponding canonical paths during parent integration. The patch uses conventional a/ and b/ prefixes. Repository integration gates belong to the parent.

## Changed source

| Canonical file | Change |
| --- | --- |
| docs/studies/plain-brief-photography/index.html | Contextual inquiry entry in existing studio header; existing collect action moved into existing transfer menu. |
| docs/studies/plain-brief-photography/app.js | 新詢問 for blank/already-collected draft; 繼續草稿 for unfinished draft. Preserve owner settings in the new draft. |
| docs/studies/plain-brief-photography/evolution.css | Same original family photo with expressive phone crop; portfolio action beside title. |
| docs/demo/refinement-214.css | Visible 44 px close control and focus ring; task-led desktop conversation form. |
| docs/studies/morrow-press/index.html | Compare beside Copies in existing input row. |
| docs/studies/morrow-press/styles.css | Usable Compare target and tabular quantity numerals. |
| docs/demo/sw.js | Cache version stillwork-canonical-254-v1. |
| docs/studies/plain-brief-photography/sw.js | Cache version manri-canonical-254-v1. |
| docs/studies/morrow-press/sw.js | Cache version morrow-press-current-254. |

## MANRI

The 1200 × 1800 family-kitchen.jpg and its Elina Fairytale / Pexels attribution are preserved. The previous phone crop used aspect-ratio 2.3 and object-position 50% 78%, losing the faces. The candidate uses 4 / 3 and 50% 18%, showing all three expressions and the shared activity at 390 and 320 px.

At 390 px the image changes from 343.22 × 149.22 to 343.22 × 257.41 px. Sharing the title row lets the portfolio action move from y419.22 to y407.55 despite the taller image. At 320 px the subject receives more vertical space, with title, action and short description still in the initial view.

The header compares existing inquiry fields, selected reference IDs and uploaded original IDs against collected records. An already-collected inquiry opens a blank draft; an unfinished draft resumes. Existing records, follow-ups, original-image ownership and data structures remain native.

Runs 009/014 entered two complete clients, resumed a partial second draft after reload, preserved custom owner settings, attached different originals, collected both records, saved distinct follow-ups and edited the first follow-up after the second record existed. Native original download and two-client export are retained. Run 021 selected the native all-inquiries filter and confirmed both clients after opening a new blank draft.

## Stillwork

Measured close-control contrast changes from 1.62:1 to 10.91:1. Its target is 44 × 44 px at all four measured viewports; desktop previously measured 32 × 32 px. Escape and pointer close return focus to the original opener. Run 019 used browser touch at the lower edge and verified Close → Actual size → Close keyboard traversal.

The existing desktop form now has a warm working surface, serif subject field and green contact group. At1440 px the message area changes from 840 × 403.19 to 670 × 288 px; contact inputs grow from 183 to 216 px. The complete three-paragraph entry was entered and saved in both variants. No sample records or extra instruction rows were added.

Runs 008/012/017 cover a conversation and reply, two full documents with different originals, save/reload, a later edit to the first document, linking and reopening it through the conversation, preservation of the second document, original download, and native workspace export. Originals remain 960 × 640 with contain fitting.

At320 × 568 with root font doubled, the close control remains visible and operable with no horizontal overflow. Existing filename/actions/metadata consume most of the viewer height in this combined narrow/large-text case, leaving a small Fit image. Normal320 px and720 × 480 captures show the full image at useful size.

## Morrow

Compare changes from 54.14 × 24 to 74.66 × 47.38 px at 1440,390,320 and720 px widths. It sits beside the numeric input without overlap. At390 px the input remains91.16 × 47.38 px; the native maximum 2000 and spinner/ArrowDown operation were exercised. The row starts 9 px earlier.

Runs 011/015 created two complete jobs, entered every production field, selected a comparison quantity, saved/reloaded, edited the first job's status/date/notes after the second job existed, viewed both complete600 × 800 artworks, downloaded an original and exported both records. Selecting 336 copies for A4, Chalk 120, Forest/Orange, two sides and trim preserved the baseline $163.52 total. Calculation code and original artwork are unchanged.

Run 018 verified Tab from Copies to Compare, Enter, Escape focus return, touch at the lower button edge, the maximum quantity, and root-font200% reflow.

## Evidence and test boundaries

All records were created through native product fields and controls, attachments through file selection, and exports through native downloads. Each product/variant has an isolated browser profile in this task's artifacts.

| Proof | Runs |
| --- | --- |
| Initial before/after,1440×960,390×844,320×568,720×480 | 001–006 |
| Same collected-client header,390×844 | 022 baseline /009 candidate |
| Same original viewer,all four sizes | 013 baseline /012 candidate |
| Same240-copy job and comparison,all four sizes | 010 baseline /011 candidate |
| Keyboard,touch,doubled root font | 018,019,021 |
| Offline reload | 027 Morrow,029 Stillwork,030 MANRI |
| Syntax | 023: MANRI app.js and all three changed service workers pass node --check |

The 720×480 captures are labelled 2x-effective CSS viewport. Separate tests set the root font to 200% (32 px); browser zoom is not claimed. Focused axe scans reported zero WCAG 2A/AA and2.1AA violations on the three tested control views. Full output is under accessibility/.

Personal visual inspection covered the original family photo, phone/narrow hero pairs, empty and filled Stillwork desktop, phone/effective-2x viewer and quantity pairs, uploaded originals, maximum quantity, next-edit screens and doubled-font controls. No pageerror log was produced.

All first failures remain. Run 020 incorrectly counted the active MANRI list; native All inquiries exposed the booked second client in 021. Offline checks 025/026 assumed different current views; observed second-document textbox and restored client detail passed in 029/030. Cwd/process-capacity/oversized-input rejections occurred before their requested execution and are recorded in first-failures.json.

## Runtime and scope

Durable task e17e9928e7c44a84bfb0f01a6b56a9c0; owned worker 3f8040afa32c45cb814c6cb2563226e9 (PID 3326524). Baseline ports 25180–25182; candidate 25183–25185; controller 25189. Shutdown receipt: evidence/v08/ordinary-polish-254/cleanup.json. The durable process retains final output.

All writes belong to the three assigned 254 directories. Canonical files, sealed verdicts, other products, actual Training Atlas/Kanso, backend/configuration/databases, Git and shared runtimes were untouched. Disk use at package creation was70.89%.
