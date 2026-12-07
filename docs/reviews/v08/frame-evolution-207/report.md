# Frame Studio evolution 207 — implementation report

## Result

The candidate implements the five concrete cold204 findings. It preserves the complete native workspace through UI export/import and reload, adds visible status Redo, reduces long-content queue height, makes the 390 px and 320 px editor easier to read, and keeps exact customer-quote calculations in an expandable detail.

The complete candidate is in `docs/reviews/v08/frame-evolution-207/candidate/`. The four changed product files are `app.js`, `index.html`, `style.css`, and `sw.js`. The other seven product files are byte-identical to the preimage. Every canonical product file remained byte-identical to its preimage at the final source comparison. The candidate patch is [candidate.patch](candidate.patch). This is a builder report; it assigns no review score.

Read [review-setup.md](review-setup.md) for the ordinary product brief and a cold operator entry point. Read [evidence-index.md](evidence-index.md) for the decisive artifacts and [image-ledger.md](image-ledger.md) for the personally inspected images and matched capture families.

## Baseline and scope

The baseline is the current eleven-file `docs/studies/frame-studio/` product from 201. Full source preimages, the complete cold204 native workspace, and the two authored original PNGs were frozen before implementation under `evidence/v08/frame-evolution-207/source-before/` and `inputs/`. The full cold204 report and sealed phase-one findings were read before editing, and the relevant original screenshots were inspected.

Work stayed within the three assigned 207 directories. The canonical product, earlier evidence, core Skill, actual Atlas/Kanso, and Git/index were untouched. Thin source copies and the existing shared dependencies were used. All owned servers used ports 24500 and 24501. The existing shared server on port 19544 was untouched. Root filesystem use remained 69%.

## Corrections

### 1. Native workspace order and settings survive a complete restore

The baseline UI import retained the record contents but changed their array order, selected the wrong item, and lost the imported `settings.id`. The candidate keeps the incoming record and draft arrays in their original order and preserves the complete imported settings object, including `selected`, `id`, the search query, and filter. Unrelated existing records follow the imported records when merging.

An internal `workspace-order` row in the existing IndexedDB settings store retains record and draft ID order between visits. Saving replaces an existing record in place; a newly completed draft appends to the records. Relevant save, draft, delete, sample-cleanup, Undo, and import transactions update order together with the actual state. Export waits for an outstanding settings write. The original IndexedDB schema remains in use.

The test first removed all sample records through the UI, verified an empty workspace, imported the original complete204 file through the UI, then exported it. The candidate restored all seven full ordered records, the full draft, and every settings field exactly. The same comparison passed after reload. The comparison recursively checks every supplied object and field and preserves array order. It also checks all eight media objects and decoded original bytes. No comparison fields were removed or normalized.

The complete archive comparison records the newly generated `exportedAt` timestamp as an actual difference. This is visible in the raw difference files; the three complete native state sections are equal.

### 2. Status Undo exposes compact, working Redo

Status confirmation uses the short work code and resulting status instead of repeating the entire artwork title. Undo and Redo occupy the existing Save-feedback area. After Undo, a visible Redo restores the exact advanced snapshot, including its timestamp. A subsequent Undo restores the original snapshot. The action was operated on desktop, 390 px, and 320 px.

Generic queue feedback occupies the existing list-heading area. Starting another intake, editing, or navigating clears an obsolete action notice. A compact current-status badge remains in the existing detail header, including on narrow screens. No new standalone secondary-function row was added.

Native text editing still uses browser Undo and Redo. Title and note edits were exercised with real keyboard input and Ctrl+Z / Ctrl+Shift+Z. A meaningful note edit was saved and reopened with the full native fields preserved.

### 3. Long titles use queue space more deliberately

The warm paper, forest-green accent, artwork imagery, and editorial title treatment remain. This is a local composition refinement of the existing product.

Each queue row groups artwork and details in two columns. The title uses at most two lines, with the complete title retained in the DOM/title and in the opened editor. Customer and price share one compact group; status and due date share another. Status feedback no longer repeats a long title above the queue.

With the same complete204 record, the long queue row height changed from 231.67 to 124.20 px at 390 px, and from 211.39 to 116.89 px at 320 px. These are measured layout differences, not estimates of user speed.

### 4. Narrow editing preserves content and reduces needless scrolling

The editor retains the entire long title in an automatically sized text area. Its typography changes to 18 px on phones while preserving the established desktop title hierarchy.

Material choices remain a two-by-two group at 320 px. The selected dark treatment and `aria-pressed` carry the selection state without a redundant check glyph. The 320 px material group changed from 288.38 to 136.34 px high.

Notes grow to their content instead of keeping long notes inside an 88 px internal scrolling box. At 390 px, the complete note has equal client and scroll heights of 142 px; at 320 px, both are 167 px. The long fixture note is unchanged. Page width remains exactly 390 px and 320 px, respectively, with no horizontal overflow.

| Matched measurement | 390 px before → after | 320 px before → after |
| --- | --- | --- |
| Long queue row | 231.67 → 124.20 px | 211.39 → 116.89 px |
| Detail title | 145.33 → 96.39 px | 210.30 → 123.39 px |
| Material group | 140.19 → 136.34 px | 288.38 → 136.34 px |
| Note box | 88 → 144.28 px | 88 → 169.03 px |
| Horizontal page width | 390 → 390 px | 320 → 320 px |

### 5. Customer quote leads with the payable total

The customer quote keeps the integer grand total prominent. Exact intermediate calculations move into a closed native `details` section. Opening that section still shows the exact values, including 1121.04 and 470.592; the default quote no longer gives a three-decimal intermediate number the same visual priority as the payable total.

The calculation itself is unchanged. Verified prices include NT$2,042 for aluminum with standard glass, NT$2,699 for wood with low-reflection glass, and NT$1,533 for the completed portrait after cold continuation. The quote keeps the complete artwork title, notes, and photograph.

## Verification evidence

### Matched visuals and actual browser zoom

Default sample-workspace screenshots were captured before and after at desktop, 390 px, and 320 px. The complete204 long-content workspace has final matched desktop and narrow screenshots covering queue, title, material choices, and notes.

Actual Chrome zoom was set through Chrome's `tabs.setZoom` API to factor 2 with automatic per-tab zoom. A 1440 × 900 outer viewport became a 720 × 450 CSS viewport at device pixel ratio 2. Native CDP screenshots record both the default workspace and the long-content workspace at this actual browser zoom. No CSS zoom or substituted device scale factor was used. The saved zoom metadata accompanies the capture families.

### Full records, text, original media, and next Save

UI exports retain all fields and relationships. Status operations compare complete ordered records and drafts with the exact before/after snapshots. Native text Undo/Redo and the next Save were operated. Both original authored images were opened on a touch-enabled 390 px context, fitted, shown at 100%, panned with native touch input, and downloaded through the product UI. The downloaded 31,352-byte artwork PNG and 19,843-byte portrait PNG equal their respective original bytes directly.

### Whole-browser and server-stop cold continuation

The ordinary HTTP cache was cleared. All three owned Chrome contexts were closed, and both owned servers exited with code 0. Connection attempts to both ports returned refusal.

A new Chrome process reused only the owned persisted profile, opened at about:blank, and went offline before the first product navigation. The service worker reopened the complete204 workspace with all seven records, the unfinished portrait draft, original photograph, order, and settings intact. The browser reported offline and a service-worker controller.

The portrait draft's missing height was then entered as 61.3 cm and saved while offline. The previous seven complete ordered records were unchanged. The completed eighth record differed from the original draft only in the intended height and `updatedAt`; the original portrait bytes were exact. Reload preserved every form field, the complete ordered native archive, and selection. The offline customer quote opened with NT$1,533. No page console errors were recorded.

The service-worker cache version advances from v4 to v5 for this changed application.

### Candidate checks and observed failures

Final default and active-workspace accessibility audits have zero rendered findings and zero axe violations. JavaScript syntax checks and candidate-relative asset links passed. The scope of checking stayed with the candidate; the root release owns its repository-wide CI gate.

The retained failures show the actual implementation path:
- Two initial Python launch attempts exited because those runtimes lacked Playwright. The assigned `markword/.venv/bin/python` was then used for the one managed driver.
- The first implementation helper stopped on a quoted-HTML assertion before writing candidate changes. Its original file is frozen.
- The first audit's ready selector matched multiple rows. The corrected selector exposed an actual accessible-name mismatch introduced by an explicit row label.
- That explicit row label was removed so each native button's visible text supplies its accessible name. Both final audits passed.
- The first workspace-meter invocation omitted its selector argument and was corrected. Earlier captures with unsuitable scroll positions remain as diagnostics; final matched captures are explicitly named.

These failures were retained in their original files and the managed driver output. They were not replaced by later passing results.

## Handoff and cleanup

The complete candidate can be promoted as the ordinary Frame Studio product. Its unchanged asset directory is `candidate/assets/`; application URLs remain relative. The eleven-file inventory and direct preimage comparisons are in `source-changes.json`.

All owned browser contexts and servers have been closed. The three inactive, reconstructible profiles were deleted after preserving native exports, original downloads, screenshots, and cold-continuation evidence. The managed driver is closed and its complete output and final process outcome are retained alongside the evidence. See `inactive-profile-cleanup.json`, `cleanup-processes.json`, and `managed-process-final.json`.
