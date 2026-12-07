# Ordinary evolution 206 — four candidate refinements

The candidates are ready for root integration: **Stillwork 54, Page Margin Bookshop 17, MANRI 21, and Morrow Press 4**. Source changes, matched screenshots, native exports, actual cache contents, complete process cold starts, and subsequent offline saves are sealed below.

## Integration map

Copy each candidate directory to its new archive path. Shared parent assets already have the same bytes as the baselines.

| Product | Exact candidate source | Proposed archive |
|---|---|---|
| Stillwork | `.artifacts/ordinary-evolution-206/W/studies/stillwork/refinement-54/demo` | `docs/studies/stillwork/refinement-54/demo` |
| Page Margin Bookshop | `.artifacts/ordinary-evolution-206/W/studies/plain-brief-bookshop/refinement-17` | `docs/studies/plain-brief-bookshop/refinement-17` |
| MANRI | `.artifacts/ordinary-evolution-206/W/studies/plain-brief-photography/refinement-21` | `docs/studies/plain-brief-photography/refinement-21` |
| Morrow Press | `.artifacts/ordinary-evolution-206/W/studies/morrow-press/refinement-4` | `docs/studies/morrow-press/refinement-4` |
| Bookshop native ZIP | `.artifacts/ordinary-evolution-206/W/packages/bookshop-refinement-17-offline.zip` | `docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip` |

The ZIP is **570,897 bytes**, contains 13 local files, and has been extracted and exercised through both HTTP and direct `file://` entry. The extracted tested copy is `.artifacts/ordinary-evolution-206/W/bookshop-native-17`.

[source-manifest.json](source-manifest.json) maps every baseline, complete preimage, candidate, complete postimage, and proposed archive file. [changed-files.json](changed-files.json) identifies **13 source files and 5 portable package files** with changed bytes. [source-changes.patch](source-changes.patch) contains the minimal textual changes. Root owns canonical wrappers, gallery promotion, archive notes, Git, and publication.

## Design decisions and measured effects

Values below use identical viewport, original 203 native data, active document/reservation/job, and scroll position. Heights are measured client heights; Y values are document coordinates. The complete measurements are in [layout-measurements.json](layout-measurements.json).

| Product and state | Before | After | Result |
|---|---:|---:|---|
| Stillwork empty entry, desktop textarea height | 286 px | 127 px | Contact fields arrive 159 px earlier. |
| Stillwork empty entry, 320 px textarea height | 190 px | 127 px | Four actual lines establish the initial writing area. |
| Stillwork Night Ferry attachment area, desktop | 221 px | 82 px | Original-file thumbnail, filename link, and remove control share one compact row. |
| Stillwork attachment area, 320 px | 173 px | 82 px | Body text starts 91 px earlier. |
| Bookshop desk toolbar Y, desktop | 228.89 px | 140.03 px | The reservation work starts 88.86 px earlier. |
| Bookshop toolbar Y, desktop descendant text 2× | 352.86 px | 197.09 px | 155.77 px recovered while actions keep their full text. |
| MANRI Night Ferry notes height, desktop | 446 px | 131 px | The field grows with content from a four-line minimum. |
| MANRI contact-name Y, desktop | 1393.20 px | 1077.95 px | Contact entry moves up 315.25 px. |
| MANRI contact-name Y, 320 px | 1574.11 px | 1258.86 px | Same 315.25 px improvement in the actual draft. |
| Morrow Copies Y, 320 px | 387.77 px | 331.55 px | Quantity arrives 56.22 px earlier. |
| Morrow Copies Y, 320 px descendant text 2× | 584.33 px | 545.14 px | Full-width title stays on two lines. |
| Morrow desktop job rail width, descendant text 2× | 240 px | 403 px | “Neighbourhood Seed Swap” is readable in full. |

**Stillwork.** The empty form has a narrower reading measure and a content-sized native textarea. Its minimum uses line height, so the blank 320 px text-2× field becomes 236 px tall to preserve four enlarged text lines. The attachment now behaves visually as an attached file. The original download link, full filename, remove action, image bytes, document body, and history remain intact.

**Bookshop.** The active navigation already identifies the desk. The repeated brand/English eyebrow/large heading is replaced by an accessible heading and the existing date within the toolbar. “查看” and “已取書” keep their intrinsic width; the action column uses text-relative width. The column rule is scoped to `thead`, so the grouped reservation heading retains the table width at 320 px.

**MANRI.** Notes grow from four lines to a bounded, scrollable native input. The summary retains actionable plan, price, duration, people, date and references while removing repeated purpose text and the duplicate summary heading. Purpose remains in its original field and in complete native/text/email outputs. At 320 px and actual doubled text, the full Night Ferry content reaches the 446 px cap; its full content remains scrollable.

**Morrow.** The desktop rail grows with descendant text. On phones, the final design keeps the title at full width and reduces existing heading/proof spacing, with a 44 px artwork action. A rendered thumbnail-beside-title alternative made the doubled title wrap to three lines and put Copies at 588.09 px. The selected full-width title puts Copies at 545.14 px with a smaller CSS change. Both candidates and the intermediate failures are preserved.

## Sources actually operated

The current Productive UI Skill and its reference, art direction, typography, refinement, frontend engineering, layout, measurement and quality frontier chapters were read. The complete 203 phase 1 and phase 2 reports and their relevant images were opened before implementation.

| Live source | Original brief and actual interaction | Applied design decision |
|---|---|---|
| [Minutes](https://ui.oiloil.org/en/works/minutes/) — [live](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source) | Meeting list, linked notes and transcript. Activated “Hear source” for the annual-pricing note; inspected the selected 18:52 source at desktop and 390 px. | Content is the workspace; linked material stays near its source without taking over the reading measure. |
| [Teashop](https://ui.oiloil.org/en/works/teashop/) — [live](https://oil-ui-gallery.vercel.app/works/teashop/live/index.html) | Opened Build your subscription, chose Toasty & rich and The tea lover, and viewed the resulting two-tea configuration at desktop and 390 px. | Put decisions and their result together; give the working object visual priority. |
| [Onboard](https://ui.oiloil.org/en/works/onboard/) — [live](https://oil-ui-gallery.vercel.app/works/onboard/live/index.html?state=login) | Read the team-knowledge onboarding brief; entered an invalid email and submitted using Enter. Inspected native validation and both desktop/phone composition. | One clear task, concise hierarchy, and native field behavior. |
| [Motion effect](https://ui.oiloil.org/en/motion-effect/) | Read the scene text and scrolled “One continuous take” into the product-to-detail transition at desktop and 390 px. | Preserve spatial identity and focus through interactions; typing and undo stay immediate. |

Source briefs, live URLs, actions and screenshots are in `evidence/v08/ordinary-evolution-206/reference-source-register.json`, `reference-actions.json`, and `reference-motion-active.json`. The viewed-image ledger is [viewed-images.md](viewed-images.md).

## Matched rendering and real text enlargement

Before and after sets include the first-use state and the complete original Night Ferry working state at **1440×960, 390×844 and 320×844**, at original text size and descendant text 2×. The root remains **16 px**. Every final enlargement reports zero font-size mismatches. All final document widths match the viewport.

Detailed records are `before-layout.json`, `after-layout.json`, `before-empty-layout.json`, and `after-empty-layout.json` under the evidence root. Every enlarged screenshot has a corresponding `*-text2x-fonts.json`. These record actual computed font sizes rather than root scaling.

## Native data and actual edits

The four original 203 full native inputs were imported through the products' visible import flows. Immediate full exports had these exact differences:

- Stillwork: export time and the real document selection from note 2 to note 1.
- Bookshop: export time.
- MANRI and Morrow: no differences.

At 320 px with descendant text 2×, all four products received real text edits, Undo, Redo, Save and Reload. Each editing check retained the same native input node and recovered exact before/after values. The edits are explicit in `native/edits.json`: Stillwork adds a transcript placement note; MANRI adds the recorder to the wide portrait; Morrow saves the existing pending 84-copy change and a revised packing note; Bookshop confirms the original second-reader cart as YB-0002 after adding its collection-time note.

Stillwork's changed entry textarea and MANRI's notes field also received **1,602 characters** of full production handover text. Each was edited, undone, redone, saved, reloaded and exported without loss. At 32 px text, the fields retain native scrolling for 6,712 px and 6,059 px of content respectively.

`native/export-log.json` and `cold-offline.json` list every changed field and exact export times. All untouched objects, array order, metadata and original references are compared recursively. `native/original-media-audit.json` records every original PNG occurrence and metadata; all decoded bytes equal the 11,947-byte original. All five Morrow artworks and their order remain exact, including the 603-byte Night Ferry SVG. New reservation YB-0002 adds a further original-cover occurrence as part of the real saved reservation.

## Cold offline and native package

Actual CacheStorage responses were inspected against the new files. Four source caches contain 11, 9, 24 and 5 entries; the portable Bookshop cache contains 9. All **58** cached entries match local file sizes; cached HTML/CSS/JS and each active service-worker script match source text exactly. See `cache-sources.json`.

The warm Chrome process **82447** was closed. Both owned servers, ports **24490 and 24491**, were stopped and returned ECONNREFUSED. Shared 19544 still returned 200. The new Chrome started at about:blank; offline was set at **17:20:26.068Z**, before the first application navigation at **17:20:26.203Z**. An uncached probe failed with ERR_INTERNET_DISCONNECTED.

All four source products and the extracted portable Bookshop opened from that cold state. Their full exports preserved prior native data, with export timestamps as the only transient differences where present. Each then completed another real save and reload offline. Source and portable Bookshop marked YB-0001 collected; the other products saved explicit handover updates. The native ZIP also opened directly from `file://` in that offline Chrome, imported the original full JSON, saved a collection state and reloaded with **zero HTTP resource requests**.

## Preserved failures and corrections

- Two early owned drivers were cancelled after source-inspection regular expressions stalled on a large embedded-font stylesheet. Inspection was changed to a linear split-based read; the original process outputs remain available.
- Two early measurement captures treated an offscreen contact field as a visible measurable workspace. Their partial captures are in `failures/first-matched-capture` and `failures/second-matched-capture`.
- An initial Bookshop action-column selector also sized the group heading. The resulting 342 px document at a 320 px viewport was corrected by scoping the rule to `thead`.
- Morrow's first compact grid caused a doubled-text header collision, and its next version wrapped READY awkwardly. Those images and source are preserved. The final full-title layout supersedes the grid.
- Harness locator mistakes and the split-text Motion heading mismatch are recorded in `actions.jsonl`.
- One portable cold collection test reloaded immediately after the click, before asynchronous commit acknowledgement. Its pending export is preserved in `failures/early-collection-reload`. Waiting for the visible `#quickUndo` acknowledgement before reload produced the saved collected state.

Eight changed JavaScript/service-worker files pass `node --check`. All browser contexts and owned servers are closed. The owned persistent profile was removed; filesystem use is **69%**, and shared 19544 remains live. The final managed-driver completion is recorded separately after this report is written.

## General lesson for root

Density should be measured at the point where the next real field or action becomes available. Small proof bands and full-width titles can outperform a more ambitious rearrangement under enlarged text. Content-sized native textareas improve the short-draft case while retaining scrollable long-form editing, native history and the complete saved object.
