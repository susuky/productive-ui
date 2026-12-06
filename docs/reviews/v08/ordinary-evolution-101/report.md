# Ordinary evolution 101

Frozen products: Stillwork 43, 頁邊 6, 慢日 9.  
Builder task: `8ac327ae11814c548ba1e686486f0c78`.  
Independent predecessor: `ordinary-cold-95`; its Phase1 scores and Phase2 conclusions remain unchanged.

## Result

The three frozen successors are implemented, operated with the complete ordinary95 fixture, exported through their native controls, restored in a fresh browser profile, and reopened after a full browser shutdown with offline mode enabled before the first target navigation.

The work changes the composition of Stillwork and the placement of existing actions in the two ordinary-brief products. All original authored fields, data formats, IDs, ordering and relationships remain intact. Baseline native import/re-export comparisons have no content differences. Fresh-profile and cold-offline comparisons also have no content differences; Photography continues its existing behavior of refreshing `savedAt` and `updatedAt` during save/export/import.

| Product | Frozen successor | Main change |
|---|---|---|
| Stillwork | `docs/studies/stillwork/refinement-43/demo/` | A correspondence desk: permanent ink navigation on desktop, a warm index, an unframed paper reading surface, serif Latin titles and a copper selection/accent system. |
| 頁邊 | `docs/studies/plain-brief-bookshop/refinement-6/` | Management and complete export are the first actions in the data menu. The shelf gives less space to introductory copy. |
| 慢日 | `docs/studies/plain-brief-photography/refinement-9/` | The existing save/send group stays at the top of the complete inquiry. The phone home view leads with the actual photograph. |

Live URLs use the retained server on port 19544:

- `http://127.0.0.1:19544/studies/stillwork/refinement-43/demo/`
- `http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-6/`
- `http://127.0.0.1:19544/studies/plain-brief-photography/refinement-9/`

## Stillwork: two rendered directions and selection

Both directions used the same native-imported, complete ordinary95 workspace, at 1440 × 960 and 390 × 844. Each includes a desktop reading view, a phone list and a phone reading view. Neither substitutes shorter titles or body text.

| Decision | A — correspondence desk, selected | B — precision workspace |
|---|---|---|
| Composition | Desktop navigation becomes a 190px left rail; the record index precedes the open letter. The repeated Conversations page heading is removed from the active inbox. | Horizontal navigation remains above a large workspace heading; the selected record index sits to the right of the open conversation. |
| Typography | Serif Latin titles and reading text contrast with quiet Manrope controls. The title, contact and full prose share a bounded reading measure. | Geometric Manrope titles, stronger weight, compact sans-serif body. |
| Material | Ink rail, warm index and off-white paper. A copper rule belongs to the working letter; pale copper identifies the selected record. | Cool blue index, white reading surface, rounded blue selection and controls. |
| Phone continuity | The selected record retains the copper/paper identity. Existing compact Back, Save and action menu remain available in editing. | The same horizontal-tool vocabulary becomes a compact pale blue toolbar. |
| Selection reason | The working correspondence has a more recognizable silhouette and material relationship, while the navigation stops occupying a separate horizontal band. | Familiar and readable, but the large workspace heading and evenly framed blue regions compete with the actual conversation. |

Evidence is under `evidence/v08/ordinary-evolution-101/`:

- `direction-a.css`, `direction-b.css`, `direction-selection.json`
- `stillwork-direction-a-desktop.jpg`, `stillwork-direction-b-desktop.jpg`
- `stillwork-direction-a-phone-list.jpg`, `stillwork-direction-b-phone-list.jpg`
- `stillwork-direction-a-phone-reading.jpg`, `stillwork-direction-b-phone-reading.jpg`
- Final selected views: `stillwork-after-desktop.jpg`, `stillwork-after-phone.jpg`

The final A specimen corrects inherited header height and uses a Latin serif fallback that avoids the spacing introduced by putting a CJK font ahead of the Latin fallback. Its first-use form follows the same composition: contact details beside the writing fields on desktop, with the subject and message leading on phones.

### Reference relationship

[Oil UI Minutes](https://ui.oiloil.org/en/works/minutes/) and its [live workspace](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source) informed the relationship between a quiet index and an expressive working document. I inspected the real desktop workspace and activated a note-to-source action. The transferred decision is spatial priority: selected content owns the main surface; the index retains context. The source's implementation and media were not copied. The retained reference screenshot is `reference-minutes-live-desktop.jpg`.

## Measured action improvements

### Photography: save and send remain with the writing

The original form placed Save after the fully expanded long text, selected references and contact fields. The successor moves that same group into the existing inquiry heading. Save is still a native submit button, associated with `inquiry-form`; manual saves also show immediate confirmation. The transfer menu retains download/import and the detailed save status.

On phones, the existing Save action uses a labelled disk icon and Send uses the concise visible label 寄送, while its accessible name remains 寄送詢問. The action heading is 61px at normal text and 77px at doubled text. The complete notes remain expanded and editable.

| Evidence | Original 8 | Successor 9 |
|---|---:|---:|
| Save, 390 × 480 normal text | y = 2761.078 from the top of the form | y = 8 while editing the full notes |
| Save, 390 × 480 true 2× | y = 7672 from the top of the form | y = 16 while editing at native caret 623 |
| Send, 390 × 480 true 2× | Same static group below the complete form | y = 8, height = 60 |
| Save, 320 × 568 true 2× | Static group after the full form | y = 16, 44 × 44 |

The original positions are recorded in `evidence/v08/ordinary-cold-95/primary-action-distance.json`. Successor positions are in the three Photography `*-measurement.json` files. The successor measurement uses an actual pointer hit in the middle of the textarea, not an off-screen focused field. Save and the email handoff then complete through their visible controls.

Precise visual evidence:

- Before: `evidence/v08/ordinary-cold-95/photography-390x480-2x-full.jpg`
- After: `evidence/v08/ordinary-evolution-101/photography-390x480-2x-mid-edit.jpg`
- Geometry: `evidence/v08/ordinary-evolution-101/photography-390x480-2x-measurement.json`

The phone home view now opens with the actual Tainan photograph. The title and gallery action wrap according to their text size; both short-screen true 2× cases opened the real photograph and reached the gallery.

### Bookshop: management is the first menu decision

The menu previously placed a tall explanatory paragraph and summary before management/export. The successor puts 管理書目 first and 匯出全部資料 second, followed by compact counts and the existing import controls. The meaningful replacement warning in the import confirmation remains.

| 320 × 568, true 2× | Original 5 | Successor 6 |
|---|---:|---:|
| Initial menu scroll position | 0 | 0 |
| Management top | approximately y = 647 | y = 103.406 |
| Management height | 166 | 74 |
| Export top | Below the first viewport | y = 187.406 |
| Export bottom | Below the first viewport | y = 261.406 |

The actual management screen was opened from that first view. Full catalog editing and saving were then exercised with the imported custom book.

Precise visual evidence:

- Before: `evidence/v08/ordinary-cold-95/bookshop-320x568-2x-menu-initial.jpg`
- After: `evidence/v08/ordinary-evolution-101/bookshop-320x568-2x-menu.jpg`
- Before geometry: `evidence/v08/ordinary-cold-95/bookshop-menu-initial-geometry.json`
- After geometry: `evidence/v08/ordinary-evolution-101/bookshop-320x568-2x-measurement.json`

## Complete content and native behavior

The immutable authored input remains `evidence/v08/ordinary-cold-95/fixture.json`. It includes full Traditional Chinese, English, Japanese, French and Arabic text, long titles, accented names, embedded URL, paragraph breaks, final markers, all three products' exported objects, and the original native-edit markers. The successor tests imported its existing native JSON files; no source or storage injection populated application data.

Before making new edits, native exports from all three successors were compared with that input. Every data field matched, including IDs, list order, note relationships, reservations, quantities, prices, drafts and selected photograph order. See `baseline-data-comparison.json`.

Native full-middle editing then exercised insertion, Control+Z, Control+Shift+Z, save and reload:

| Product | Native caret / field length | Result |
|---|---:|---|
| Photography | 623 / 1441 | Exact insertion, Undo, Redo and saved reload |
| Bookshop description | 722 / 1444 | Exact insertion, Undo, Redo and saved re-export after reload |
| Stillwork document | 716 / 1433 | Exact insertion, Undo, Redo and saved reload |

The earlier short navigation attempts landed at characters 80 and 88. They were followed by keyboard movement to the actual middle of each complete field; the final middle checks above are separately recorded. The complete resulting text is retained in `native-edit-results.json` and the native exports.

Visible records were opened: the Bookshop reservation history and Stillwork Analytics. Screenshots are `bookshop-visible-history.jpg` and `stillwork-visible-history.jpg`; the latter's text is also saved in `history-stillwork.txt`.

Native downloads retained in evidence:

- `stillwork-final.json`, `stillwork-notes-final.json`
- `bookshop-final.json`, `bookshop-final.txt`
- `photography-final.json`, `photography-final.txt`, `photography-final.eml`

The Photography email was MIME-decoded: its full notes match the saved draft, and its JSON attachment preserves every content field and photograph order. The Bookshop TXT contains the complete reservation note and record code. See `download-content-validation.json`.

## Fresh profile, exact restoration, and cold offline

After the original browser closed, a new browser started at `about:blank` with an empty profile. Each exported JSON was imported through the product's own file chooser and confirmation UI. A second native download was compared recursively with the first export. Arrays were compared in order, and every object field participated.

Results are in `fresh-native-import-comparison.json`: all three products match. Photography's existing save/export/import timestamps refresh; its other fields match exactly.

That browser then closed completely. A new browser reused the saved profile, started at `about:blank`, and entered offline mode before its first target navigation. All three products opened and exported their complete data again. All comparisons matched. Photography's 15 image elements had complete, nonzero intrinsic dimensions, and its local credits page opened with the full 1404-character text, Sun Taro attribution and licensing information.

Evidence:

- `cold-offline-results.json`
- `stillwork-cold-offline.jpg`, `bookshop-cold-offline.jpg`, `photography-cold-offline.jpg`
- `photography-cold-offline-credits.jpg`, `photography-cold-offline-credits.txt`

## Responsive and true 2× verification

The focused verification has eight action states and two changed-home states, rather than repeating the predecessor's entire matrix:

- Bookshop menu: 390 × 480 normal and true 2×; 320 × 568 true 2×.
- Photography full-note actions: the same three conditions.
- Stillwork document edit/save/action menu: 390 × 480 and 320 × 568 true 2×.
- Photography home image/gallery actions: 390 × 480 and 320 × 568 true 2×.

Every doubled state uses the ordinary95 constructed `CSSStyleSheet` and `adoptedStyleSheets` instrument. It captures original computed styles once per non-root Element, includes SVG descendants, and keeps a child-list observer for replaced nodes. Newly rendered elements are measured with the doubling sheet temporarily removed. No inline attributes are used to apply the test typography.

Across the eight doubled states: zero font-size, numeric line-height or native-appearance mismatches; root font remains 16px and root/body zoom remains 1. The real menu or primary action was operated in each state. See `primary-responsive-results.json`, `hero-responsive-results.json`, and the complete per-state measurement files.

The 320px home screenshot was recaptured with scrollY explicitly zero after text enlargement; the earlier history-restored scroll position was not used as the final first-screen evidence. Harness corrections are retained in `method-corrections.json`.

## Delivery and checks

`evidence/v08/ordinary-evolution-101/frozen-products.patch` is an add-only patch for the 14 files in the three new frozen directories. `changed-manifest.json` maps every file to its original 42/5/8 source and complete preimage under `preimages/`. No media or dependency directories were copied; base CSS, fonts, photographs, attribution files and licenses retain relative links to their existing assets.

Checks in `source-checks.json`:

- `python3 scripts/check.py`: exit 0.
- `node --check` for all seven delivered JavaScript files: exit 0.
- `git apply --check` of the add-only patch into the owned empty check directory: exit 0.

The repository checker also prints archived snapshot link warnings; the new product paths have no reported warnings. The raw output is retained.

The old 42/5/8 products, canonical files, README, other scopes, backend and port 19544 were left in place. No Git commit was made. Browser profiles and rebuildable runtime files are removed after the evidence and reproduction scripts are retained. Completion and final resource observations are recorded in `completion.json`.

The next evaluation belongs to the new independent reviewer. The ordinary95 Phase1 numbers remain the frozen assessment of 42/5/8.
