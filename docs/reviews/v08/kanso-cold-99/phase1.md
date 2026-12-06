# Kanso cold review 99 — Phase 1

**Frozen score: 96.4 / 100. The preregistered operational world-class conditions pass.**

The tested build completes the ordinary writing, organization, recovery and transfer workflow with unusually little friction. Its strongest result is continuity: a 4,300-character multilingual note, three other notes, a native relationship, an image and workspace ordering survive a fresh installation and a complete browser shutdown. The two deductions concern action discovery and the amount of list space consumed by a preview at enlarged text sizes.

The score and observations were frozen before reading Productive UI instructions, previous reviews, implementation patches, explanations or competitors. The machine-readable decision is [phase1-frozen.json](phase1-frozen.json).

## Fixed evaluation standard

The rubric was recorded before the first product view in [rubric-preregistered.json](../../../../evidence/v08/kanso-cold-99/rubric-preregistered.json). Its scale anchors were:

- **10:** Polished and immediately legible; representative tasks complete without consequential friction or data ambiguity.
- **8:** Strong usable product with small localized friction; complete recoverable work.
- **6:** Useful, with recurring workarounds or prior knowledge.
- **4:** A core task has a material interruption or partial data uncertainty.
- **2:** A core task is unreliable or inaccessible.
- **0:** A core task cannot be completed.

The preregistered world-class boundary was at least 90 weighted points, every dimension at least 8, and all five continuity/accessibility gates passing.

| Dimension | Weight | Score / 10 | Weighted result |
|---|---:|---:|---:|
| First impression | 20 | 10.0 | 20.0 |
| Information structure | 15 | 8.8 | 13.2 |
| Daily workflow | 20 | 10.0 | 20.0 |
| Preservation and transfer | 25 | 10.0 | 25.0 |
| Responsive and enlarged text | 15 | 8.8 | 13.2 |
| Novice autonomy | 5 | 10.0 | 5.0 |
| **Total** | **100** | | **96.4** |

The full independent task ran under WebCodex task `773b77534bf94aeaa787436d9faf8553`, against the provided frozen build. Only the WebCodex operational skill was read. The test used a separate empty data directory and browser profile.

## Ordinary work scenario

> I am preparing a community sound exhibition. I want separate interview notes, workshop logistics, an equipment budget and bilingual exhibition labels. I want to organize them and carry the complete workspace to another computer next week.

The reviewer authored all test content. No product seed data was used.

| Item | Content |
|---|---|
| Notebook 1 | 潮間帶聲音計畫 |
| Notebook 2 | 現場執行 |
| Note 1 | 海邊聲音採集｜訪談紀錄 — 28 paragraphs, Traditional Chinese, English and Japanese, accents and emoji |
| Note 2 | 工作坊行前待辦 — logistics and a link to the complete interview |
| Note 3 | 器材借用與預算 — equipment, prices and an uploaded PNG with a caption |
| Note 4 | 展場標示與英文稿 — bilingual public text |
| Tags | 待確認, 本週, 對外 |
| Relationship | Native `references` record from the checklist to the interview |
| Ordering | Notebook order changed with the visible keyboard sorting affordance |
| Original attachment | `equipment-marker.png`, 68 bytes |

The initial long note had 4,299 characters. A real middle-of-document edit changed **週三下午三點** to **週四上午九點半**, producing 4,300 characters. The complete source is retained in [native-source.json](../../../../evidence/v08/kanso-cold-99/native-source.json).

## First view and daily use

The empty screen provides one clear primary writing action. Forest-green accents, quiet borders, a compact navigation column and readable type produce a calm working surface. The populated editor keeps the title and body visually dominant. The visual hierarchy remains clear with the original multilingual text.

![First desktop view](../../../../evidence/v08/kanso-cold-99/first-desktop.jpg)

![Populated desktop editor](../../../../evidence/v08/kanso-cold-99/populated-desktop.jpg)

Creating notebooks, writing notes, adding tags and moving notes all succeeded through visible product controls. Comma-separated tags became distinct tags. The clipboard route preserved the entire long input. A native image upload produced a renderable attachment.

The middle edit was checked against the entire expected note after each operation:

| Operation | Exact complete-text result |
|---|---|
| Native middle replacement | Pass |
| Keyboard undo | Pass |
| Keyboard redo | Pass |
| Visible Undo button | Pass |
| Visible Redo button | Pass |
| Save and reload | Pass |

These checks are retained in [middle-edit.json](../../../../evidence/v08/kanso-cold-99/middle-edit.json) and [save-reload.json](../../../../evidence/v08/kanso-cold-99/save-reload.json).

Search also found **END-海風-2026**, which occurs at the end of the long note. Its result included the matching text and opened the intended note. After import, clicking **閱讀完整訪談紀錄** in the checklist opened the complete interview. The generated native relationship kept its original ID, source, target, source block and metadata.

A short-phone editing check at 390×480 with true 2× text exposed visible Undo and Redo controls once the editor was active. An inserted test sentence was removed using the visible Undo button, restoring the complete expected long note. See [short-edit-undo.json](../../../../evidence/v08/kanso-cold-99/short-edit-undo.json).

### Deduction P1-IA-01 — two different note menus

**Information structure: −1.2 / 10.**

The sidebar overflow menu and the document-header overflow menu operate on the same note but expose different action sets. The sidebar includes **複製連結**; the header includes **雙向連結**. Both contain moving, tagging and export actions. Their shared appearance gives little guidance about which one contains a specific operation.

The cold relationship workflow followed seven explicit steps: sidebar menu, copy link, open checklist, editor link command, paste URL, provide display text, insert. The completed relationship works well. Discovery requires moving among several action locations.

**Reproduction:** Open the supplied interview note at desktop width, compare its sidebar overflow and header overflow, then locate copying a link and backlinks. The exact menu contents and observed route are in [menu-comparison.json](../../../../evidence/v08/kanso-cold-99/menu-comparison.json).

**Improvement:** Share the note-action vocabulary and put copy link beside backlinks in the existing note menu.

## Complete preservation and fresh-profile transfer

The product's own **Export workspace** command produced a ZIP with a native manifest, four document binaries, five version binaries, four Markdown files and the image attachment. The original runtime and browser were stopped before the replacement runtime was launched on the same freed ports, with an empty data directory and a new browser profile.

The fresh start displayed the first-note empty state. The existing **Settings → Import files** action accepted the original ZIP and restored the workspace. The imported workspace was immediately exported again for a recursive, field-by-field and ordered-array comparison.

| Check | Observed result |
|---|---|
| Note count and complete note records | 4; exact |
| Notebook count and complete records | 3 including inbox; exact |
| Tags, favorites, trash flags and parent fields | Exact |
| IDs and note/block ordering | Exact |
| Native relationship record | Exact |
| Saved workspace-tree order | Exact |
| Four document `.bin` files | Byte-for-byte exact |
| Five version `.bin` files | Byte-for-byte exact |
| Three Markdown files | Byte-for-byte exact |
| Equipment-note Markdown | Exact after the explicit attachment-path substitution |
| Attachment ID, original filename and original bytes | Exact |
| All four reopened editor texts | Exact |
| Attachment rendering after import | Loaded, natural width 1 |

There were exactly two differing JSON paths: `exported_at` and the attachment's internal storage `path`. The attachment's ID remained unchanged. Its bytes remained identical to the original uploaded file. Its Markdown reference was updated to the newly allocated storage filename; applying that exact path substitution makes the Markdown files identical. Every difference is retained in [transfer-exact-comparison.json](../../../../evidence/v08/kanso-cold-99/transfer-exact-comparison.json).

The source and result packages remain available:

- [workspace-before.zip](../../../../evidence/v08/kanso-cold-99/workspace-before.zip)
- [workspace-after.zip](../../../../evidence/v08/kanso-cold-99/workspace-after.zip)
- [workspace-before.json](../../../../evidence/v08/kanso-cold-99/workspace-before.json)
- [workspace-after.json](../../../../evidence/v08/kanso-cold-99/workspace-after.json)

No hashes or file-integrity infrastructure were added. File comparisons used direct equality.

## Cold offline navigation

The native **Settings → Offline download → Complete workspace → Download** route reported **4 notes · 47.2 MB · downloaded**.

The entire owned Chromium browser was closed. A new browser process used the same profile with offline mode set before the first navigation. Its first URL was the saved interview note URL.

The note opened successfully with the complete 4,300-character text. In-app navigation then reopened all four notes. The exact expected editor lengths were **4,300, 97, 116 and 166 characters**. All four strings matched. The uploaded image rendered from the saved offline workspace. [offline-cold.json](../../../../evidence/v08/kanso-cold-99/offline-cold.json) records the preparation and results.

## Small screens and precise 2× text

The representative editor views covered 1440×960, 390×844, 320×568 and 390×480 at native and true 2× text. All eight final editor measurements passed the computed font-size and line-height checks. The desktop editor measurements covered 1,180 nonroot elements including 586 SVG elements; the phone editor measurements covered 1,204 including 601 SVG elements.

The method used constructed CSSStyleSheet/adoptedStyleSheets, with a separate original baseline for every element. Each dynamic state was recalculated after removing the prior scaling sheet. Native `line-height: normal` was resolved through a same-font linebox measurement. The root remained 16px with zoom 1, and computed native appearance remained unchanged. No editor DOM attributes were changed. A 400ms settle period was used both before baseline sampling and after scaling.

The final editor views had no page-level horizontal overflow. The native phone layout preserved useful reading width. Long titles had an explicit expansion control: expanding the tested title increased its visible height to its full scroll height, making the complete title available.

![Native phone editor](../../../../evidence/v08/kanso-cold-99/editor-390x844-1x.jpg)

![True 2× text at 320px](../../../../evidence/v08/kanso-cold-99/editor-320x568-2x.jpg)

At 320px with true 2× text, the reviewer also completed opening the note menu, editing and cancelling tags, searching the tail of the long document, opening the result, returning to overview, opening navigation, opening settings and downloading the complete workspace. All twelve recorded dynamic states passed recalculated element checks.

![Tag editor at 320px and true 2× text](../../../../evidence/v08/kanso-cold-99/tags-320x568-2x.jpg)

Raw measurements and the method are retained in [layout-representative.json](../../../../evidence/v08/kanso-cold-99/layout-representative.json), [mobile-actions.json](../../../../evidence/v08/kanso-cold-99/mobile-actions.json) and [true2x-method.js](../../../../evidence/v08/kanso-cold-99/true2x-method.js). The layout script's outer labelled-container character counter includes layout whitespace; exact content checks use the actual editable textbox and the native exports.

### Deduction P1-RF-01 — enlarged overview previews consume the list

**Responsive and enlarged text: −1.2 / 10.**

At 320×568 with true 2× text, the equipment note's main card button measured **348.53px high**. Its preview includes the literal uploaded filename **equipment-marker.png**, which wraps into the equipment text. The first note consumes nearly all available list height, making a four-note workspace a one-note-at-a-time scan.

![Overview preview at 320px and true 2× text](../../../../evidence/v08/kanso-cold-99/overview-320x568-2x.jpg)

**Reproduction:** Import the supplied ZIP, apply the supplied settled scaling method at 320×568, open overview and inspect the first equipment note. The corresponding `320-overview` entry in [mobile-actions.json](../../../../evidence/v08/kanso-cold-99/mobile-actions.json) contains the measured geometry.

**Improvement:** Use a short readable excerpt at enlarged text sizes and prefer the attachment caption over its filename.

## Invalid measurements retained

Two harness results were explicitly excluded from product scoring:

1. A direct Playwright `fill` on the rich editor initially left only one paragraph. This method performs direct contenteditable replacement. Repeating the input with the real clipboard and Ctrl+V preserved all 4,299 original characters. The invalid observation is retained in [invalid-fill-observation.json](../../../../evidence/v08/kanso-cold-99/invalid-fill-observation.json).
2. The first enlargement matrix sampled an active font-size transition. For example, a nominal 17→34px change was observed at 31.8502px, and the following baseline was also sampled before settling. The entire matrix was excluded. Its original measurements and images remain, with the reason in [invalid-transition-reason.json](../../../../evidence/v08/kanso-cold-99/invalid-transition-reason.json). The settled repetition passed all computed checks.

The full original browser observations, including successful operations and harness errors, are retained in [raw-browser-observations.log](../../../../evidence/v08/kanso-cold-99/raw-browser-observations.log).

## Frozen disposition

All preregistered gates passed: exact edit/save/reload, complete fresh-profile transfer, cold offline navigation, usable short-phone and true 2× flows, and completion of the ordinary task without product documentation or design decisions from the user.

The UI result meets this review's operational world-class boundary at **96.4**. The two practical improvements are a consistent note-action menu and a denser large-text overview.

All owned browsers were closed; the browser worker exited 0. Both owned runtimes were stopped and their profiles/data directories removed after preservation checks. Root disk use was **72.938%**, below the required 80% boundary. Port 19544 and other agents' processes were untouched.

Phase 2 had not started when this decision was frozen.
