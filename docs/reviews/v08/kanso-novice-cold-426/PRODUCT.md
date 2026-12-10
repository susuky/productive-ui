# PRODUCT — independent cold review 426 of Kanso novice build 419

**SEALED before reading Productive UI Skill 416, the nine official source projects, author decisions/results, other reviews, marketing, or product implementation.**

## Decision

| Question | Independent answer |
|---|---|
| Would I use this every day? | **Yes.** The complete ordinary writing, attachment, history, pending-draft and fresh-recipient continuation journeys passed. |
| Is the first impression outstanding? | **No.** The six first-state scores were 7.6–8.0/10; the frozen threshold was 8.5 with every state at least 8. |
| Is this a world-class finished product? | **No. 8.4/10.** Visual craft and responsive interaction remain below the frozen per-dimension threshold. |

The product has a calm, consistent green-and-paper visual identity and a useful writing surface. Its strongest observed outcome is continuity: I could bring an entire working archive to a genuinely empty recipient, retain the old work and pending draft, recover a version, download original attachments, and continue a new shift's work.

## Frozen scorecard

| Dimension | Weight | Score | Main evidence |
|---|---:|---:|---|
| Task usability and writing flow | 30% | 8.2 | Existing-note search, phone edit/reload, useful new work with a CSV attachment, history restoration and recipient continuation succeeded. The mobile save indicator requires opening the note menu. |
| Visual craft and first-state composition | 25% | 7.8 | Coherent pale-green navigation, dark-green accents, fine rules and serif overview titles. The overall composition is competent. Narrow notebook metadata wraps awkwardly on the wide list; phone previews use substantial vertical space. |
| Continuity and data preservation | 30% | 9.3 | All supplied notes, versions, attachment payloads and pending-draft attachment survived. Source-to-recipient old-note records were unchanged, and new work was added and re-exported. |
| Responsive, keyboard and readable interaction | 15% | 8.0 | Native Chrome 200% zoom and 320px layouts had no horizontal overflow. Search and editing worked by keyboard. A long draft requires scrolling between its text and footer; the controls remain reachable. |
| **Weighted overall** | **100%** | **8.4** | World-class threshold: 9 overall and every dimension at least 8.5. |

## First impressions, preserved in order

The rubric was saved before opening the neutral start file. First impressions were recorded before looking at product source or the author's explanation.

| State | Score | Initial judgment |
|---|---:|---|
| Empty desktop, 1440 × 1000 | 7.8 | Clear first action and restrained notebook identity. Large empty canvas is understandable, with modest visual authorship. |
| Empty phone, 390 × 844 | 7.6 | Clear bottom navigation. The gap between the headline and action is over-spaced. |
| Complete native import, existing desktop editor | 7.9 | Comfortable column width and readable text. Dense header icons and a separate format strip feel conventional. |
| Complete desktop overview, settled | 7.7 | Strong title/preview hierarchy. A narrow metadata column wraps 十二月工作坊 even though the page has abundant width. |
| Complete phone overview | 7.8 | Warm title typography and useful metadata. Long previews allow roughly four complete notes in the initial viewport. |
| Phone editor | 8.0 | Content starts high; the formatting entry stays compact. The working surface is calm and understandable. |

The initial splash and the overview loading capture are retained alongside settled captures. Neither was substituted for a finished-state visual score.

Evidence: `FIRST-IMPRESSIONS.md`; screenshots `02`–`08` under `evidence/v08/kanso-novice-cold-426/screens/`.

## Ordinary work completed

1. Opened an empty isolated runtime on 28900 and a new browser context. Inspected desktop and phone empty states.
2. Imported the entire supplied `final-working-workspace.zip` through Settings. The archive opened the original December plan and exposed 37 notes, six notebooks and the pending draft.
3. Opened the latest handoff note on the phone, inspected history, and appended a concrete 92cm doorway measurement and two-person trolley plan. Reloaded and read the added text back.
4. Searched for an older interview note by title. Searched for `material-budget`; the command interface returned the containing notes and the attachment filename.
5. Opened the inherited quick-capture draft and its original attachment. Appended a realistic follow-up, closed the draft without submitting it, reopened it, and retained the entire original draft plus the addition.
6. Created **週六修繕｜入口試走與工具配置**, a five-paragraph work note about entrance testing, tools, resident arrival and handoff. Attached the new CSV **工具配置-週六.csv**.
7. Exported the native workspace using the browser's actual file-save dialog.
8. Started an independent empty runtime on 28902 and a separate Chromium process/context. Captured the empty recipient before importing the source native archive.
9. Found the new note in the recipient, downloaded its CSV, and read its contents. Reopened the inherited pending draft: original text, my addition, destination notebook and original draft attachment were present.
10. Created **下午接班｜試走回覆與居民通知** in the recipient, reloaded it, and read it back.
11. Created a manual version snapshot, added an alternative scheduling sentence, restored the snapshot and reloaded. The note text exactly matched the snapshot's original text.
12. Opened the original June work plan. Its original `workshop-layout.png` rendered at 1000 × 700 and could be saved (25,034 bytes). The original `material-budget.csv` could be saved and read (309 bytes).
13. Used actual Chrome browser zoom: 200% produced devicePixelRatio 2 and a 720 × 500 CSS viewport, with both document and body scroll width 720.
14. Tested a 320 × 568 viewport. The editor's document/body width remained 320. The long pending draft could be scrolled to its attachment and Save footer.
15. Exported the recipient's complete final native workspace after the new work and history restoration.

Evidence: `actions.ndjson`, `steps/`, `journey-results.json`, `narrow-draft-settled.json`, screenshots `12`–`44`, and the native ZIPs in the owned downloads folder.

## Whole native-data result

I compared the actual archive records and payloads directly. This used no hashes, checksums or fingerprints.

| Stage | Notes | Notebooks | Versions | Attachments | Pending drafts |
|---|---:|---:|---:|---:|---:|
| Build 419 continuation input | 36 | 6 | 139 | 25 | 1 |
| Build 419 delivered working output | 37 | 6 | 142 | 25 | 1 |
| Reviewer source after ordinary work | 38 | 6 | 145 | 26 | 1 |
| Fresh recipient after continued work | 39 | 6 | 148 | 26 | 1 |

Across all three transitions:

- No existing note, version, attachment, link, alias or pending draft was missing.
- All previous version records and their binary payloads remained identical.
- All previous attachment payloads and meaningful attachment metadata remained identical.
- Notebook records remained identical.
- The pending draft's original attachment payload remained identical.
- The builder's changed December plan retained the complete original text and added 26 characters.
- My changed handoff note retained the complete original text and added the doorway measurement.
- My draft addition retained the complete original draft.
- Source-to-recipient existing note records were entirely unchanged; the new afternoon note was added.

Detailed output: `evidence/v08/kanso-novice-cold-426/native-comparison.json`. The comparison script and its first failed attempt are preserved in this review folder.

## Friction that changes the quality judgment

### Mobile save visibility

The first phone edit had no visible saved indicator in the closed header. Waiting for the accessible “已同步” control failed. Reload confirmed the edit had saved. Later inspection through the visible note menu found a checkmark with the accessible name “已同步”, so the state can be inspected with one extra action. This passes the daily-use gate, with a discoverability cost.

The first timeout capture is preserved as `12-first-save-status-timeout.png`; the actual menu state is `44-mobile-save-status-in-menu.png`. It is not classified as data loss.

### List and document finish

The desktop overview gives the notebook name too little width, and the phone overview spends substantial height on each preview. The result is clear but less efficient when browsing a 37-note workspace.

The original June work plan displays literal Markdown heading markers and an “未命名頁面” link. These are observable qualities of this delivered complete workspace. Their origin has not been attributed at this cold-seal stage.

### Long draft on a short phone

After focusing the long text at 320 × 568, the Save footer starts below the viewport. An ordinary downward wheel scroll brings it into view at y≈507; the action is reachable. The draft attachment and notebook selector remain usable. The extra scrolling is a minor daily cost.

## First failures and instrumentation

First failures are retained; a later successful action does not erase them.

- Mobile save indicator: genuine discoverability friction, resolved by inspecting the note menu and confirming persisted content.
- Search locator: the input is a combobox, whereas the initial automation queried a textbox. The correctly observed role worked; this is an instrumentation error.
- File insertion: choosing “檔案” opens a media-insert dialog before the file selector. The initial automation expected a filechooser event too early. The normal visible flow worked.
- Export and attachment download: the application opens a native browser Save dialog. Initial Playwright download-event waits timed out. The actual native dialogs were then completed on the isolated display.
- First native-save keystrokes lacked native-window focus. Explicitly focusing the observed dialog fixed the controller issue; no duplicate export was started.
- Native comparison's first run assumed every alias/link record had an id. The corrected comparison uses the actual record values. The initial script remains saved.
- The first narrow-draft capture occurred during the opening transition. Settled captures and a real scroll operation are retained separately.

## Scope and independence

Review target: the exact build and runtime referenced by `docs/reviews/v08/novice-builder-419/REVIEWER-START.md`. Only the neutral start file and launcher implementation were read before this seal. No other review's score was used.

Owned task: `46a668092afd4dcd81c9cd2a1d973943`. Owned ports 28900–28903 and display :426. Formal Kanso and training-atlas remained read-only. This report evaluates the delivered 419 product; the separate post-seal skill/source analysis follows.
