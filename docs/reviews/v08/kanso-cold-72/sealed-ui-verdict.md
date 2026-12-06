# Kanso cold 72 — sealed UI verdict

**Score: 93/100. Daily use: Yes. World-class: Conditional.**

Sealed on 2026-12-06 before reading productive-ui instructions, references, application source, prior reports, or competitor material.

Final distribution: `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/dist-integrated-actual`.

The source runtime used a new empty workspace at ports 22772/22773. The transfer runtime used a different empty workspace at ports 22774/22775 and the same distribution. All browser profiles were isolated. The actual Kanso user service/database was never used. Preliminary observations from dist-final are retained separately under evidence/preliminary-dist-final and do not determine this verdict.

## Rubric

| Criterion | Score | Observed basis and deductions |
|---|---:|---|
| Visual composition and reading comfort | 18/20 | Restrained green, excellent whitespace, a comfortable approximately 722 px writing column, and readable mixed Chinese/English/Japanese prose. One point deducted for the dense, similarly weighted icon strip in the document header; another for the simultaneous active styling of a parent notebook and its active note, which weakens the selected-object hierarchy. |
| First-use clarity and hierarchy | 18/20 | The welcome screen has a direct writing action, visible navigation, and a clean mobile bottom bar. One point deducted because “Explore” and “All notes” lead into different organizational surfaces whose relationship is not immediately obvious. One point deducted for presenting notebook/type filtering and “Organize” before the empty workspace contains material to filter or organize. |
| Daily create, revise, retrieve and organize | 18/20 | Created a substantive debrief note; revised a middle paragraph; native Ctrl+Z and Ctrl+Shift+Z restored complete content; saved/reopened; found a deep phrase; added a tag; created a long child notebook; moved a meeting note; followed a native inline link. One point deducted for automatically collapsing the result list when opening a result on desktop. One point deducted because the narrow result list truncates both long titles and the useful matching passage, making relevance assessment slower. |
| Long content, narrow and enlarged screens | 20/20 | Complete long notes and titles were retained. 1440 px desktop, 390 px phone, 320 px narrow, and 390×480 short screens were inspected. Real 2× text reflowed without horizontal document overflow. A 390×480 tag dialog kept its input and completion action visible. Explicit title expansion preserves access to the complete heading while the default collapse protects writing space. |
| Saving, continuity and native portability | 19/20 | Native import/export, prepared-profile offline first navigation after whole-browser closure, offline editing, another whole-browser closure/reopen, and a separate fresh-profile transfer all worked. The transfer preserved every data field, relationship and non-manifest ZIP entry. One point deducted for mobile offline feedback: the visible red disconnected icon and “offline/pending sync” state do not immediately express that the local draft has been saved, although complete persistence was verified. |

### Conditions for the world-class verdict

Preserve the current reading surface and compact mobile layout. Improve three precise interaction points: make the relationship between Explore and the note list explicit through behavior and hierarchy; keep or provide an immediately reusable desktop search result context after opening a result; and make local-save confidence legible in the existing mobile save-status control. These are the remaining reasons for Conditional rather than Yes.

## First-use impression

The first impression was recorded before import. The product felt calm and ready for writing. The main call to action was obvious on both desktop and phone. The empty workspace retained several filtering and organization controls, introducing a little vocabulary before it was useful. Screenshots 01–03 and first-impression.md preserve this assessment.

## Authored material and actual operations

The two authorized input data files were retained in full outside the application. The initial ZIP contains three full multilingual notes, a long notebook name, the original tags, six original versions, native document payloads and a relative inline note link.

The original authored JSON and supplied native ZIP are different legitimate starting points. In the supplied native ZIP, the Sunday decision already says Wednesday at 2 pm and four baskets, and says the afternoon call was confirmed; an offline continuation is already appended. The reading and meeting notes match their authored bodies exactly. The complete original/input/final comparison records these differences without removing them.

During this review:

1. Imported the native ZIP through Settings and the actual file chooser.
2. Exported immediately through Settings. All workspace fields matched except export time and source origin; all twelve non-manifest entries were byte-equal.
3. Revised the Sunday middle paragraph from eight to ten participants and added two flexible places. Native Ctrl+Z restored the entire prior note exactly. Ctrl+Shift+Z restored the entire revised note exactly. Reopening retained the full body.
4. Retrieved “two people asked whether magazines are welcome.” The correct reading note and a matching passage appeared. Opening it moved into the note and collapsed the list.
5. Added “試辦追蹤” while preserving the three original Sunday tags.
6. Created the child notebook “試辦執行與志工交接｜場地、材料、雨天安排及週四回顧 / Pilot operations and volunteer handover” and moved the complete meeting note into it.
7. Followed the inline “資料頁” link to the correct reading note.
8. Authored “週四十五分鐘回顧｜借書的第一步、分類籃標籤與志工交接 / Pilot debrief agenda,” a 307-character, three-paragraph agenda. Its exact original is retained.
9. Downloaded the complete four-note workspace through the product’s offline download interface. The visible final status was “4 篇 · 47.1 MB · 已下載”.
10. Closed the whole source browser. Process evidence records all owned browser PIDs gone and the Browser object disconnected. Reopened the same persistent profile with offline mode enabled before its first application navigation. The complete Sunday body was available.
11. Added a meaningful commuting follow-up while offline. Closed the whole browser again, reopened offline, and compared the entire edited body exactly. Returned online and exported the final source natively.
12. Imported the final source into a separate empty runtime and fresh persistent profile. Closed the whole transfer browser, reopened it, exported again, read every complete note, checked all title/tag/notebook presentations, and followed the native inline link again.

The transfer readback contained 1,652 / 1,341 / 936 / 307 characters respectively. Each full body equalled the complete plain text derived from its final-source native block structure. Every complete title matched. No title or content was shortened to pass a screenshot or assertion.

## True 2× text method and evidence

The HTML root remained at its original 16 px with zoom 1. Each non-root Element’s original computed font size and numeric line height were collected before enlargement. A per-element stylesheet then applied exactly twice those original values. The original 0.2 s font transition was allowed to settle. Every recorded before/after font size passed the exact 2× check; numeric line heights also passed. No ancestor compounding was used.

Native input appearance, field-sizing, and min-width rules were untouched. The document title retained native appearance:auto, field-sizing:content and min-width:0px. Desktop title text was 34→68 px; mobile title text was 22→44 px. Body text was 17→34 px. The short-screen native tag input was 16→32 px with 24→48 px line height, appearance:auto, field-sizing:fixed and min-width:0px. Its enlarged rectangle was x38, y245, width308, height56 inside a 390×480 viewport; “完成” remained operable.

Each dynamic state used a fresh page and a single enlargement. The four base page captures recorded 1,115 desktop or 1,139 mobile/narrow/short original elements. Per-element records, root values, input values and actual screenshots are in the font-values and layout files. Actual images were opened with view_image. Native scrolling was used to inspect both the middle and the top of long notes.

## Native data comparison

Final source has four notes, three notebooks including Inbox, ten versions, and one native note relationship. All six original versions retained every original field and their original binary entry bytes.

The final transfer ZIP contains nineteen entries. All eighteen non-manifest entries are byte-equal between final source and transfer re-export. No entries were missing or added. The complete workspace JSON comparison has exactly two differences:

| Field | Final source | Transfer re-export |
|---|---|---|
| exported_at | 2026-12-06T11:50:32.674Z | 2026-12-06T11:51:38.295Z |
| sourceOrigins[0] | http://127.0.0.1:22772 | http://127.0.0.1:22774 |

All note IDs, notebook IDs, parent/notebook relationships, full content, block IDs, titles, tags, timestamps inside the workspace data, aliases, versions, links and remaining fields are equal to the precise final source.

### Changes caused by the actual review work

These are retained separately from the transfer comparison:

- Sunday content: the stated middle revision and one appended commuting paragraph.
- Sunday tags: added 試辦追蹤.
- Sunday updated_at and list_updated_at: 2026-12-06T09:58:22.266Z → 2026-12-06T11:50:31.230Z.
- Meeting note notebook_id: moved into the new child notebook. Its body and title stayed exact.
- Meeting updated_at and list_updated_at: 2026-12-06T09:58:22.549Z → 2026-12-06T11:38:12.228Z.
- One new child notebook and one new complete authored note, with their native IDs and two aliases.
- Four native autosave versions were added: two for the edited Sunday note and two for the new agenda. The six originals stayed intact.
- The native editor refreshed the link record ID from 500537be-45a6-454a-a209-3e132200d682 to 3e480de2-aba4-457b-a786-65668d5dfe8f and its created_at from 2026-12-06T09:58:22.268Z to 2026-12-06T11:50:31.233Z. Source note, target note, link type, original source block ID, inline href, and remaining relationship fields stayed the same. The final transfer preserved the refreshed record exactly.
- Export origin changed from the provided input origin 22361 to review origin 22772; export time changed naturally.
- The moved meeting Markdown entry has the new notebook path. The complete contents remained equal. Added ZIP entries belong to the new note and the four native versions.

The exact before and after values for every change are in source-to-final-changes.json. No comparison relies on a checksum or abbreviated content.

## Harness attempts retained

The evidence includes unsuccessful locator/timing attempts and corrected operations. They are not UI deductions:

- An initial preliminary settings screenshot captured before its opening transition finished.
- A search locator attempted to fill the hidden list after the product had collapsed it. The corrected sequence reopened All notes.
- A submenu was initially addressed as a button, while its visible label was inside a menu item. The corrected locator used the actual visible label.
- A DOM inspection expression had one extra parenthesis; Python locator .first/.last and new_page viewport APIs were corrected.
- Immediate fill plus Enter did not commit the tag in one attempt. Ordinary native typing, observing the value, Enter and Done worked and persisted.
- Inline enlargement of editor descendants triggered native editor DOM replacement, and immediate computed measurements caught a font transition. Those captures remain invalid enlargement attempts. The stylesheet method with fresh baseline and settled measurements passed.
- scroll_into_view did not produce the intended top capture at the moment of observation. Native wheel scrolling produced the verified top captures.
- Clicking the text of a native select option timed out. The corrected operation used the visible “離線下載範圍” select.
- A multiline inputText call inserted the first paragraph. The exact original remained outside the app; native Enter-separated paragraph entry completed it, then an extra empty block was removed with native Backspace. The final 307-character agenda equals its original exactly.
- An empty paragraph’s innerText contains a line break; checking textContent correctly identified the empty block.

## Evidence index

- first-impression.md
- evidence/v08/kanso-cold-72/01-fresh-desktop.png
- evidence/v08/kanso-cold-72/04-import-desktop.png
- evidence/v08/kanso-cold-72/06-middle-edited-saved.png
- evidence/v08/kanso-cold-72/08-deep-search.png
- evidence/v08/kanso-cold-72/14-move-dialog.png
- evidence/v08/kanso-cold-72/layout-phone-native-top-text2x.png
- evidence/v08/kanso-cold-72/layout-short-tags-text2x.png
- evidence/v08/kanso-cold-72/browser-offline-lifecycle.json
- evidence/v08/kanso-cold-72/transfer-browser-lifecycle.json
- evidence/v08/kanso-cold-72/transfer-ui-full-comparison.json
- evidence/v08/kanso-cold-72/initial-import-comparison.json
- evidence/v08/kanso-cold-72/final-transfer-comparison.json
- evidence/v08/kanso-cold-72/complete-authored-input-final-comparison.json
- evidence/v08/kanso-cold-72/source-to-final-changes.json

This UI verdict is sealed. Phase 2 skill/alternative research will not change its score.
