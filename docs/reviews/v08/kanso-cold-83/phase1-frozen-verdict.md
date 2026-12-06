# Kanso cold review 83 — frozen product verdict

**Score: 89/100. I would use this product daily. World-class verdict: no under the preregistered 90-point threshold.**

The strongest part of Kanso is the complete writing workflow: long bilingual notes, precise middle edits, recovery, full offline reopening, and native account migration all worked with the original content intact. The remaining quality gap is concentrated in overview composition, active-document orientation on mobile, and the extra steps around a few frequent actions.

This verdict was frozen before reading the Productive UI skill, Kanso UI source, previous reviews, other reviewer reports, or competitor material. The fixed target was `dist-integrated-actual` at `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-77/dist-integrated-actual`. Only server/package startup configuration was inspected to run isolated clean accounts.

## Fixed score

| Dimension | Score | Assessment |
| --- | ---: | --- |
| Visual composition and first impression | 17/20 | Clear, calm, readable green/neutral system. The populated overview is less refined: dense bold titles and mechanically cut preview fragments weaken its finish. |
| Information hierarchy and orientation | 12/15 | Strong desktop notebook/list/editor structure and functional single-pane mobile flow. Repeated overview headings consume space; a scrolled mobile note loses its title and notebook context from the fixed header. |
| Writing and editing | 19/20 | Complete long notes, middle replacement and insertion, native save/reload, keyboard Undo/Redo, and mobile button Undo/Redo all succeed. Mobile recovery actions require reopening More format after each command. |
| Finding and organizing | 13/15 | Title search, deep-body search, empty results, tags/filtering, moving, and native wiki links work. Narrow 2× search results expose little identity/context; initial tag entry required retries in some fast sequences. |
| Responsive and enlarged-text usability | 18/20 | Core navigation/search/editing remains available at every required size, with real doubled text. The narrow enlarged overview spends too much of the viewport on its heading/search/filter composition and long rows. |
| Durability, portability, and cold offline use | 10/10 | Full native export/import preserves complete records; a fully closed browser reopens all seven notes while already offline; offline edits survive reload and resynchronize. |
| **Total** | **89/100** | **Daily-use quality, with the overview and mobile orientation still below the registered world-class bar.** |

World-class was preregistered as at least 90 overall, each dimension at least 80% of its maximum, no destructive loss or blocked ordinary core task, and successful small-phone and actual 2× text core journeys. The measured task outcomes satisfy the functional gates. The total score is one point below the fixed threshold.

## What was actually used

The reviewer authored three notebooks and seven complete notes before opening the product. Their original bodies contained 13,767 characters, including a 3,472-character mixed Traditional Chinese/English plan and a 7,065-character English essay. Notes were created through the native interface with native clipboard paste. There was no database seeding, direct API creation, localStorage injection, or shortened fixture.

The final long plan contains 3,607 characters after its middle revision, native internal link, and offline addition. All final bodies total 13,902 characters. The original corpus, full before/after editor text, native archives, action journal, and observation journal are preserved under `evidence/v08/kanso-cold-83/`.

Two private accounts used separate empty data directories and browser profiles. The original Kanso repository, database and deployment remained untouched. Runtime ports were 23283/23284 and 23285/23286.

## Observed results

| Task | Result | Primary evidence |
| --- | --- | --- |
| Clean first entry | Primary create action was immediate and unambiguous | [Initial desktop](01-first-enter-desktop.png), `first-impression.md` |
| Create full notebooks/notes | 3 original notebooks, 7 notes; each initial editor body matched the authored body exactly | Actions 03–08; `original-corpus.json`; complete body text files |
| Middle edit and insertion | Native multiline paste retained surrounding text; isolated single-line replacement matched the expected full body | Actions 12–13; [complete middle revision](13-native-middle-edit-complete.png) |
| Undo/Redo and reload | Exact complete-body restoration, exact redo, exact loaded body | Actions 13 and 40 |
| Native mobile Undo/Redo | Both buttons worked at 390×480 and 2× text; More format must reopen between commands | Actions 51–53; [mobile redo](53-short-2x-native-redo.png) |
| Search | Title, unique final-paragraph phrase and missing query behaved correctly; matching excerpt was highlighted | Actions 14 and 33; [body search](14-search-body-desktop.png) |
| Tags and filter | All intended tags persisted; the field tag filtered the expected two notes | Action 25; [tag filter](25-tag-filter-desktop.png) |
| Move | Sound ledger moved to 下週行動與交接 and remained there after reload and migration | Actions 16–17 and 44 |
| Internal link | Native `[[` picker created the link; target opened correctly before and after import | Actions 26–27 and 44; [imported target](44-imported-native-link-target.png) |
| Keyboard focus | Tab reached Close search; Escape closed the dialog and restored focus to the command-panel trigger | Action 46; [focus state](46-keyboard-search-focus.png) |
| Native export/import | Native ZIP imported into a clean account. All 7 titles, full bodies, tags, notebooks and moved location matched; link remained functional | `native-workspace-export.zip`, `native-imported-account-export.zip`, `native-import-full-ui-verification.json` |
| Full browser restart offline | Previous browser disconnected. New browser began at about:blank with navigator.onLine=false. First app navigation succeeded; all 7 complete bodies matched | `cold-offline-first-navigation.json`; [first already-offline navigation](39-first-navigation-already-offline.png) |
| Offline edit/save/reload | Short-phone 2× middle edit, Undo/Redo and appended offline sentence persisted through offline reload; online state returned to 已同步 | Action 40; [offline saved state](40-offline-saved-short.png) |

Native offline preparation used the product's Settings → Offline download → Complete workspace flow. The interface reported seven notes downloaded. This is an explicit user workflow and part of the observed successful result.

## Real text enlargement

The four tested sizes were 1440×900, 390×844, 320×568 and 390×480. Clean entry, populated home, editor and search were captured in ordinary and actual 2× text states. Phone navigation was completed at both scales; the shortest phone also completed precise editing and native recovery actions.

Every nonroot element was measured from a fresh unmodified page. Its own computed font-size and numeric line-height were doubled. Input/select/textarea/button text was included. Root font stayed 16px; browser zoom and visual viewport scale stayed 1. Native appearance, field-sizing and sizing rules were left intact.

The editor uses a 0.2-second font-size transition. The first immediate measurement captured 39 block containers mid-transition. Those raw records remain. The settled measurement waited 350ms and reported **zero font-size mismatches and zero numeric line-height mismatches**. The later settled records and screenshots are the basis of the verdict.

Long titles are genuinely stored in full. The native title disclosure expands them when requested; collapsed mobile titles preserve body space. This was exercised at the short phone size rather than treated as content loss.

## Reproducible deductions

### 1. The populated overview spends too much space identifying itself

At 390×844 the page title appears in the fixed header and again beside the count. Search and filtering occupy further rows. At 320×568 with 2× text, the first note begins around 260px down the viewport and its long title continues below the bottom dock. All seven complete notes remain reachable, but the initial browse view asks for considerable scrolling.

Reproduce: load the populated overview with the original corpus; use the registered viewport and font method. See [390px ordinary view](28-phone-home-1x.png) and [320px enlarged view](28-narrow-home-2x.png). The compact [note-list view](46-short-list-2x.png) demonstrates that the same product can offer a more economical browsing state.

### 2. Mobile middle editing loses document identity

After scrolling into a long note, the fixed header shows the open-note count, sync status and overflow action. It carries no active note title or notebook name. The body remains readable and editing remains reliable; determining the current note requires returning to its title or opening the note switcher.

Reproduce: scroll into the middle of the full plan at 390×480. See [offline middle edit](40-short-2x-offline-middle-edit.png) and [native redo state](53-short-2x-native-redo.png).

### 3. Preview text looks mechanically cut

In the ordinary populated overview, the English essay preview ends with fragments such as “moments. O” and “and the final”. Heavy long titles and long excerpts create uneven rows. This is visible in real content without any stress setting.

Reproduce: open the seven-note overview at 390×844. See [ordinary populated phone](28-phone-home-1x.png) and [desktop overview](09-populated-home-settled-desktop.png).

### 4. Mobile recovery requires reopening its action group

Undo and Redo are inside More format. Each command closes that group. Alternating Undo/Redo therefore requires More format → Undo → More format → Redo. Both commands produce exact results; the deduction is the repeated interaction cost.

Reproduce: focus the long note on 390×480, open More format, edit a middle phrase, use the native Undo button, reopen More format and use Redo. Actions 51–53 preserve both the initial hidden-Redo automation attempt and the successful native sequence.

### 5. Enlarged search results expose little identifying context

The unique body query succeeds, but at 320px and 390×480 with 2× text, both result title and matching excerpt are heavily truncated. Opening the result recovers complete identity. The search function is accurate; the result presentation demands an extra navigation step for long names.

See [320px search](33-narrow-search-2x.png) and [short-phone search](33-short-search-2x.png).

### 6. Initial tag-entry retries remain in the record

Some early fast sequences produced no selected chip and no saved tag. Retrying after the dialog settled succeeded, and the final complete native migration retained every intended tag. A later isolated quick Done probe succeeded as well. The score reflects the observed entry friction; the evidence does not establish a universal rapid-submit failure.

Actions 15–25 and 45 preserve the complete sequence. Final verification is in `native-import-full-ui-verification.json`.

## Failed attempts retained and separated

The record includes an ambiguous create-note locator, an early loading screenshot, a multiline `keyboard.insertText` artifact, an Undo history grouping issue immediately after full-document restoration, immediate measurement during the editor's transition, and an attempt to click Redo while its group was closed. Their successful native follow-ups are also preserved. They were not presented as product data-loss failures.

## Daily-use judgment

I would use Kanso daily for the tested bilingual research and writing workload. Its precise editing, useful body search, native links, complete export/import and working cold offline path establish practical trust. A future improvement should concentrate on the populated overview and mobile active-document context. Those changes would affect the experience more than another round of decorative styling.

**This Phase 1 verdict is frozen. Phase 2 source and competitor findings will be written separately.**
