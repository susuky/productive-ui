# Kanso product judgment — ordinary cold 439

**Sealed before reading the design Skill, alternatives, author decisions, or any earlier review.** The criteria in `RUBRIC.md` and first impression in `FIRST-IMPRESSIONS.md` remain unchanged.

## Verdict

**I would choose this for my daily laptop note workflow. It is not exceptional at first sight, and it does not meet my world-class UI/UX acceptance standard. Overall: 8.04/10.**

The reason to choose it is the combination of a calm writing surface, useful search across note content and attachment names, accessible original history and drafts, and a complete native workspace that continued working in an independent recipient. The reason to withhold world-class acceptance is concrete: actual Chrome 200% zoom produced eleven repeated tag controls across the top bar and displaced the note-title area. Ordinary small viewports were much better than that zoom state. Editing also exposed a block-selection surprise and a lost paragraph break in a fast native typing sequence.

For a user whose usual working configuration is 200% zoom, I would wait for the toolbar defect to be fixed before choosing this version. My daily-choice judgment uses a laptop at its normal scale, with occasional phone access.

| Dimension | Weight | Score | Reason |
| --- | ---: | ---: | --- |
| Visual craft and first-sight distinction | 25% | 7.8 | Ivory, sage and dark green create a coherent, comfortable writing environment. The serif title adds character. Dense small toolbar icons, repeated title presentation and weak hierarchy within long supplied notes keep it below exceptional craft. |
| Daily task flow and editing confidence | 30% | 8.0 | Search, note switching, original history, draft access, autosave, return and reload supported an actual workshop handoff. Word-selection behavior differed from usual text-editor expectations; the first rapid new-note sequence also joined two paragraphs. Visible Undo/Redo worked and the final work survived reload. |
| Native ownership and continued use | 20% | 9.5 | Complete native transfer preserved original values and ordering, all original versions, all 25 attachment binaries, and the pending draft with its original file. A new recipient with no prior data or browser profile created meaningful further work, saved, reloaded and exported it. |
| Small-screen and accessible robustness | 15% | 6.8 | 390px and 320px layouts remain readable; 23px reading text reflows; even a 390×420 draft can scroll to its footer. Actual 200% zoom exposes a visibly defective toolbar. The short-phone draft Save control measured only about 33px tall. |
| Immediate comprehension and cognitive effort | 10% | 7.7 | Reading and writing are obvious; search gives useful snippets and attachment matches. The upper action strip is dense, narrow titles truncate, and block-selection conventions require learning. |

The weighted result is **8.04**, calculated from these independent judgments. It is not derived from test counts. My presealed world-class threshold was 9.0 overall, each core dimension at least 8.5, and no blocking failure of the central job.

## Exact reviewed product and starting work

- Source: `/home/nvidia/ping/productive-ui/.artifacts/novice-builder-433/candidate/source`
- Production build: `/home/nvidia/ping/productive-ui/.artifacts/novice-builder-433/candidate/dist`
- Executed launcher: `/home/nvidia/ping/productive-ui/.artifacts/novice-builder-433/candidate/run-kanso.mjs`
- Supplied delivery archive: `/home/nvidia/ping/productive-ui/.artifacts/novice-builder-433/kanso-deliverable.tar.gz`
- Product entry and ordinary brief: `docs/reviews/v08/novice-builder-433/REVIEWER-START.md`
- Starting native work: `evidence/v08/novice-builder-433/natives/recipient-continued-workspace.zip`
- Earlier native input retained in the comparison: `evidence/v08/novice-builder-433/natives/input-complete-workspace.zip`

The supplied launcher directly served the specified production build and server source. I did not alter product source, build, Git, published pages, or other reviewers' work. All review writes are in my three assigned directories. There were no hashes or fingerprints added.

The ordinary brief asks for a more beautiful and useful Kanso, with all notes, attachments, history and drafts preserved, and a working version suitable for daily use. I judged the actual populated result against that job.

## What the first view communicates

At 1440×857, the document receives most of the space. The subdued sidebar and dark primary action make the main work easy to identify. The text is comfortable to read, and the overall palette avoids a generic white dashboard appearance. It feels like a credible personal work tool.

The first 390×844 view becomes a clear single column. Top actions and a bottom navigation keep the writing surface available. The long note title is shown in a small wrapping top slot and again in the document, consuming space twice. At 320px, the top title truncates and the main title wraps to two lines. These are usable arrangements, but they do not produce an exceptional first impression.

The first visual score, 7.8, was sealed before investigating behavior or reading explanations. Screenshots `02-first-populated-desktop.png` and `03-first-phone390.png` retain those exact states.

## A coherent day of work

I imported the full native workspace through Settings into a fresh runtime at port 29900. The product reported 36 notes, 142 versions, 25 attachments and one draft containing one file. An immediate native export provided a pristine imported baseline before editing.

In **河岸修繕工作坊｜十二月計畫**, I appended a practical follow-up: Leo counts the waiting group at 09:10, 09:20 and 09:30; Mei starts a ten-minute tool-care demonstration when six people are waiting; the accessible-entry route is confirmed before the plan is sent to ten residents. Input used real browser keyboard events. No DOM value replacement or synthetic composition was used as user input.

I selected text, changed the final word, used Undo and Redo, waited for the visible synced state, navigated to another original note, returned with the product's back control, and reloaded. The full added paragraph remained. Every original block in that note remained an exact prefix in its native block document, including its existing identifiers, properties, inline content and children. Only the new paragraph and the expected update timestamps changed.

Search for `workshop` found both the new paragraph and original attachment names with their parent note titles. I opened **春季修繕課程｜六月工作方案**, viewed the original 1000×700 image, and saved both `workshop-layout.png` and `material-budget.csv` through the actual native save window. Direct byte comparisons against the native bundle were equal.

I opened older versions through the visible history controls. I also opened the original quick-capture draft, including its still-unfinished wording and its attachment. I left the pending draft uncommitted so that its original state remained available.

### First failures and their disposition

All first attempts remain in `controller-events.jsonl`; screenshots were not replaced with cleaned-up outcomes.

1. **Ctrl+Shift+Left selected the entire last block**, rather than the last word. Typing the intended replacement while that block selection was active left the text unchanged. The visible state is retained in `09-selection-first-failure.png`. Four native Shift+Left actions selected the four-character tail precisely; replacement then worked.
2. In the first keyboard Undo/Redo sequence, Ctrl+Z shortened `guests` to `gues`, and Ctrl+Shift+Z did not restore it in the observed state. The visible toolbar Undo/Redo controls later restored the replacement correctly. This is an observed interaction difference, not an assumption that all redo routes fail.
3. During recipient note creation at a **5ms per character native typing interval**, the first Enter did not remain as a paragraph break: `entry.09:10` appeared joined. `27-recipient-continued-work.png` preserves that result. I moved the caret with native arrow keys, inserted Enter, and reloaded; the repaired three-paragraph note persisted in `28-recipient-saved-reloaded.png`.
4. The reviewer harness initially waited for a browser download event while the product had opened an OS save picker. It also tried to click a toast after it disappeared and used two incorrect search locators. Those attempts are retained as harness errors. Native save completion and correct accessible control roles resolved them.
5. A comparison was attempted while an export file was still being written and initially saw an incomplete ZIP. The product later displayed its completion message and the full archive opened normally. A separate comparison-script type assumption was corrected to read the native `content.blocks` structure. These were review-timing/script errors, not product data loss.

## Responsive and enlarged-use observations

| State | Observation |
| --- | --- |
| Desktop 1440×857, DPR 1 | Comfortable document width and clear navigation. The visual system is coherent, with a conventional sidebar and a dense top action strip. |
| Phone 390×844 | Clear single column, legible text, direct bottom navigation. Long title repeats in two locations. |
| Short phone 390×568 | Core document stays reachable; document width is exactly 390 CSS pixels. |
| Phone 320×568 | No document-level horizontal overflow. The main title wraps; the top title truncates. Reading remains usable. |
| 320×568, native reading-size setting 23px | Paragraph text measured 23px with 40.94px line height; document width remained 320px. The larger text reflows without hiding the primary navigation. |
| 390×420 draft | Native wheel scrolling reaches the original attachment and Save footer. The Save button was 73×32.89px. The content is reachable, but the small Save target and scrolling effort fall below excellent touch ergonomics. |
| Actual Chrome 200% zoom | Native Chrome keys changed the viewport from 1440×857 / DPR 1 to 720×428 / DPR 2 while the outer window stayed 1440×1000. Eleven repeated `筆記標籤` controls appeared across the top and displaced the note-title slot. Search still worked. |

The 200% result was obtained through **X11 native Chrome zoom shortcuts**, not CSS scaling or a screenshot resize. The browser chrome visibly shows 200% in `21-real-zoom-browser.png`; `23-zoom200-stable.png` records the settled product state. Its repeated controls were also present in the DOM with distinct popover targets. The original note had an empty tags array. I make no implementation diagnosis from those observations.

Chrome version was **152.0.7977.82**. Small-phone states used viewport emulation in that desktop browser; the 390×420 state is a short viewport, not a claim of operating a physical mobile keyboard.

## Complete native transfer and meaningful continued work

After the source export, I closed its browser context and stopped its server with exit code 0. I then launched the same frozen product at port 29904 with a data directory and profile that did not exist beforehand. The empty workspace screenshot is `25-recipient-genuinely-empty.png`. This recipient had no access to the stopped source service.

I imported `source-final-workspace.zip` through the visible interface. It reported 36 notes, 144 versions, 25 attachments and one draft with one file. The just-edited workshop paragraph was present.

In that recipient I created **Workshop handoff | entry and waiting area** with three substantial paragraphs covering arrival, the waiting-group trigger, tool return, care cards, photographs, unresolved measurements and the two-week follow-up. It was entered with native keyboard actions, saved, repaired after the first missing paragraph break, reloaded, navigated away from and returned to, then exported again. Its note ID is `dfe04707-8bdb-4154-9ddd-775fd4862fc4`.

The recipient independently loaded the original 1000×700 image from its own port 29904, opened an original older version, and opened the pending draft's original text file in a new browser tab. That file still said the time was unconfirmed between 14:00 and 14:15 and should be checked again. No original draft text or file was removed.

The final native artifact is **`evidence/v08/ordinary-cold-439/recipient-final-workspace.zip`**, 888,859 bytes. It contains 37 notes, 145 versions, 25 attachments and the original pending draft.

### Full comparisons, including original values and ordering

The comparison reports retain complete before/after native values for changed notes, not just titles or counts. Attachment comparisons use their existing native IDs to map storage paths and compare the actual bytes directly. Existing versions are compared by both complete metadata and their original binary content. Existing arrays retain order.

- **Pristine import:** all 36 note objects, all 142 version objects, notebooks, workspaces, links, aliases, settings, course/task data and the complete draft were exactly equal. The only manifest differences were export origin/time and attachment storage paths. All 25 attachment binaries and the draft file were byte-equal.
- **Source editing:** all original note blocks remained exact and in order. One note gained the deliberate follow-up paragraph; two versions were added. All other original note objects remained equal. Original versions, attachments and the draft remained equal.
- **Independent recipient:** all 36 incoming note objects remained exactly equal after import and continued work. One new note, one new version and two aliases were added. The original 69 aliases remain exact and in order. Every original attachment and draft-file byte remains equal. Original versions and their order remain unchanged.
- **Earlier delivery lineage:** the earlier input had 139 versions; the supplied completed native work had 142. One existing note's current text gained `17:00` and two follow-up ownership phrases. Those exact before/after values are retained in `delivery-lineage-comparison.json` and `lineage-values-and-alias-order.json`. All 139 original versions, original ordering, binaries and the pending draft remain preserved. These are differences already in the supplied delivery, separate from my own new work.

Core reports are `baseline-semantic-comparison.json`, `source-final-comparison.json`, `recipient-transfer-comparison.json`, `original-to-recipient-comparison.json`, `downloaded-original-media-comparison.json`, and `lineage-values-and-alias-order.json` under my evidence directory.

## What would earn a higher product verdict

The largest gain would come from making the real zoom toolbar stable, preserving the title and a small, intentional action set across all width/zoom states. Next is consistent native editing behavior: word selection, keyboard redo, and paragraph boundaries should be as predictable as the visible save state. The phone draft footer would benefit from a larger Save target and less scrolling to reach it. These changes target recurring work, not an extra decorative layer.

The current result already earns a strong daily-use judgment because a real workspace remains intact and usable through a demanding move. Its restrained visual language is a sound base. The observed interaction and zoom defects set the ceiling below my presealed world-class standard.
