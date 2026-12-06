# Kanso evolution 77 — implementation and native acceptance

## Result and integration target

Build 8 is frozen at /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-77/dist-final. The final browser run used this same distribution for the source account and a separately created empty transfer account. All four full notes, three notebooks, twelve versions, the original native relationship, all IDs and all twenty-one ZIP entries survived the transfer. Twenty non-wrapper entries are byte-identical. The only transfer JSON differences are the export timestamp and the runtime origin, listed below.

The work addresses the seven observations sealed in cold72, the 10px Ctrl+K hint found during implementation, and the existing four-tab ARIA failure exposed during final acceptance. It preserves the writing surface and the original text enlargement behavior. Cold72 remains **93/100; Daily use Yes; World-class Conditional**. Evolution77 is an implementation, with its next assessment assigned to a fresh reviewer.

The initial build is .artifacts/kanso-evolution-68/dist-integrated-actual. The full source baseline is .artifacts/kanso-evolution-77/source-before, copied from the current actual project; the implementation is .artifacts/kanso-evolution-77/candidate. Actual source, actual services, the real database, and root preview19544 were never modified. No git operation was performed.

[Source change manifest](../../../../evidence/v08/kanso-evolution-77/frontend-source-change-manifest.json), [complete before/after text](../../../../evidence/v08/kanso-evolution-77/frontend-source-before-after.json) and [exact patch](frontend-source.patch) are the integration inputs. There are 1,119 baseline source files and 1,120 candidate source files, with eleven frontend paths changed. Every other baseline source file compares directly equal. The candidate uses shared dependency links.

**Concurrent integration detail:** actual src/App.tsx and src/workspace-modern.css differ from the original preimages. Apply the targeted changes with their full before and after files while retaining current actual changes. The other changed paths still matched their captured actual preimages at the final source comparison.

## Layout decision: keep the object and its context available

Two working compositions used the same complete four-note native input and the same “分類籃” search. Both were operated by opening the reading note and returning to the Sunday note with the query preserved. No title, body, notebook name or tag was shortened for these comparisons.

Composition A keeps the 264px library at desktop, a 320px result column during search, and a full-height reader. Composition B uses a 200px desktop library with a horizontal search tray above the document: 360px high on desktop and 300px on phone.

| Ordinary-size measurement | A | B | Decision |
|---|---:|---:|---|
| Desktop1440×1000 available document height | 952px | 592px | A preserves360px |
| Phone390×844 available document height | 733px | 433px | A preserves300px |
| Desktop header | 48px | 48px | Existing row retained |
| Phone header | 53px | 53px | Existing row retained |
| Body font / line height | 17px /29.75px | 17px /29.75px | Writing typography retained |
| Desktop / phone title font | 34px /22px | 34px /22px | Native input retained |
| Root width desktop / phone | 1440px /390px | 1440px /390px | No page-width overflow |

A is selected. The horizontal tray makes result comparison conspicuous, but consumes the exact vertical space required to read and revise long passages. A gives desktop research a persistent result context while leaving the phone reader focused on the document.

Evidence: [A desktop](../../../../evidence/v08/kanso-evolution-77/composition-a-desktop.png), [B desktop](../../../../evidence/v08/kanso-evolution-77/composition-b-desktop.png), [A phone](../../../../evidence/v08/kanso-evolution-77/composition-a-phone.png), [B phone](../../../../evidence/v08/kanso-evolution-77/composition-b-phone.png), and [complete measurements](../../../../evidence/v08/kanso-evolution-77/composition-comparison.json).

### Operated OilUI reference

The reference was [Minutes](https://ui.oiloil.org/en/works/minutes/) and its [live source-state workspace](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source). I clicked **Show surrounding conversation** at the 12:08 source entry. The summary stayed visible on the left while the adjacent transcript expanded on the right. The useful lesson is persistent work context: after opening a source, the original working object remains available.

[Expanded context screenshot](../../../../evidence/v08/kanso-evolution-77/oil-minutes-context-expanded.png) and [visible text](../../../../evidence/v08/kanso-evolution-77/oil-minutes-visible.txt) record the actual operation. OilUI's [workspace guide](https://ui.oiloil.org/en/guide/dashboard-workspace-design/) and [desktop inspiration](https://ui.oiloil.org/en/inspiration/desktop-app-design/) informed the comparison. The Cards reference was read; its application was not operated.

Kanso applies this through a retained desktop query and result list beside the note. It preserves reading height instead of introducing an additional explanatory or status row.

## The seven sealed issues and resulting behavior

The exact original steps remain in [cold72's reproduction handoff](../kanso-cold-72/deduction-reproduction.md).

| Issue | Reproduce the original observation | Final behavior and evidence |
|---|---|---|
|1. Desktop header utility hierarchy | At1440×1000 open the full Sunday note. New-tab, tags, mentions, devices, save, actions and AI previously shared the same visual emphasis. | Tags, save status and note actions remain in the existing row. Mentions and connected-device details move into the existing document menu. Database property controls retain their original portal and placement. See [utilities menu](../../../../evidence/v08/kanso-evolution-77/after-header-utilities-menu.png). |
|2. Ancestor and selected note share a filled green state | Expand the parent notebook, then open its Sunday child. | The containing notebook uses muted text and medium weight. The selected note retains the filled green state and stronger weight. Desktop sidebar entries remain one-click targets. See [selected sidebar and final header](../../../../evidence/v08/kanso-evolution-77/final-sidebar-selected-and-header.png). |
|3. Explore versus All notes | Start empty; observe the overview; import; use 所有筆記; return through the brand. | The overview is named 筆記總覽, with 總覽 in mobile navigation. 所有筆記 receives its active treatment on the list surface. The former CSS rule forcing the first library item into an active appearance on the overview is removed. See [final empty desktop](../../../../evidence/v08/kanso-evolution-77/final-empty-desktop.png). |
|4. Organization controls before any content | Open a fresh empty desktop or phone account. | The complete index/search/filter/organize heading waits for content or a live query/filter. The empty state presents the first writing action directly. Its index heading count is0. See [desktop](../../../../evidence/v08/kanso-evolution-77/final-empty-desktop.png) and [phone](../../../../evidence/v08/kanso-evolution-77/final-empty-phone.png). |
|5. Search context collapses as a result opens | Desktop: 所有筆記 → 搜尋筆記 → enter a full deep phrase → click the result. The old list disappeared at the click. | Opening from a visible desktop list preserves the query and results. Four successive result selections and ArrowDown/Enter were operated with “分類籃”. The deep phrase stayed available after opening Sunday. See [continuous search values](../../../../evidence/v08/kanso-evolution-77/native-search-continuation.json). |
|6. Match, long title and notebook truncate together | Inspect the original long reading title, notebook and full matching passage in the result column. | Search rows use natural height, complete wrapping titles, excerpt and notebook context, readable match styling and a320px desktop column. Keyboard navigation scrolls the actual row into view. Ordinary non-query listing keeps its existing virtualization. See [deep search at2×](../../../../evidence/v08/kanso-evolution-77/search-deep-final-text2x.png). |
|7. Mobile offline status emphasizes disconnection | Prepare a complete offline download; close the whole browser; reopen with offline enabled before the first navigation; edit; close and reopen again. | The existing save control shows 儲存中, 已存本機 or 已同步. Its expanded/accessibility text distinguishes 已存本機・待同步. Local-saved comes from completed local persistence, with failures exposed as 未存本機. Five final-build events include actual saving→saved transitions; the full body survived both closures. See [save events](../../../../evidence/v08/kanso-evolution-77/final-build-offline-save-events.json) and [whole-browser lifecycle](../../../../evidence/v08/kanso-evolution-77/final-build-offline-browser-lifecycle.json). |

### Two additional corrections

The observed Ctrl+K shortcut hint increases from10px to12px, with opacity1 and corrected contrast, in its existing search row.

Opening all four retained notes exposed an existing inline tablist containing extra action buttons with invalid ARIA children. The final reader uses the existing “筆記 N” switcher for the full-title list and per-tab actions; the redundant inline strip is hidden. Desktop sidebar selection remains direct and visibly selected. The operated sequence was four notes → Reading → close to three → one-click sidebar reopen in the current tab → one-click traversal of all four complete notes. A sidebar open uses the current tab, so the count remains three. The corrected behavior and full content are retained in [switch/close/reopen evidence](../../../../evidence/v08/kanso-evolution-77/native-tabs-switch-close-sidebar-reopen.json). Final axe violations are0 in the measured states.

## Actual local persistence semantics

The mobile label is connected to the storage result. The collaboration layer tracks local saving, saved and error independently from pending synchronization. It waits for YIndexedDB's initial synchronization and an actual read transaction barrier after writes. It also waits for the existing pending draft index write. A revision check prevents an older completion from marking a newer edit as saved. Native error/abort events retain an error state; pending title/metadata/editor work keeps the UI pending.

The final-build offline sequence prepared a complete workspace download through Settings, closed all Chrome processes for the owned profile, launched with offline=True before the first application navigation, edited the middle paragraph, performed native Undo/Redo/Undo, waited for local saving→saved, closed the whole browser again, and verified the full title and body after the second offline first navigation. A separate earlier sequence appended the exact retained field observation offline and verified that complete saved text after another whole-browser restart.

No application storage or API injection was used. All note changes, imports, exports and offline preparation passed through visible native controls.

## Complete native content and transfer

The input archive contains four notes, three notebooks, ten versions, one native relationship and nineteen ZIP entries. It includes all six original versions from the starting authored data, plus the versions created during cold72. The source originals remain outside the application.

### Authored changes

The Sunday middle paragraph changes “邀請十位鄰居” to “邀請十二位鄰居” and “保留兩個臨時參加名額” to “保留三個臨時參加名額”. Native keyboard Undo restores the complete original body; Redo restores the complete revised body. Save and reopening retain it.

Sunday gains the tag 動線觀察. Reading moves from notebook4ae91052-0e97-4d3a-ad6d-7051798ff3c5 to existing notebook34cc0274-7344-4c6f-a49a-9c8831f113e4. The offline paragraph is retained exactly:

> 離線現場補記：先把兩張借還指示貼在入口左右，再請美玲觀察第一位參與者是否需要口頭提醒。

The final-build “three→four spare places” trial is undone; it does not change the delivered body. The original and tentative paragraphs are retained outside the app.

[Complete source / expected / actual JSON](../../../../evidence/v08/kanso-evolution-77/complete-source-expected-actual.json) compares the full structures and lists every natural value adopted into the expected state. Expected-to-actual differences are0. All ten prior versions and the original link object remain exact.

### Source-to-final natural changes

In addition to the four authored operations, the following native values changed:

| Field | Source | Final source |
|---|---|---|
|exported_at|2026-12-06T11:50:32.674Z|2026-12-06T13:55:37.102Z|
|sourceOrigins[0]|http://127.0.0.1:22772|http://127.0.0.1:22977|
|Sunday updated_at|2026-12-06T11:50:31.230Z|2026-12-06T13:14:31.659Z|
|Sunday list_updated_at|2026-12-06T11:50:31.230Z|2026-12-06T13:14:31.659Z|
|Reading updated_at|2026-12-06T09:58:22.412Z|2026-12-06T12:59:26.574Z|
|Reading list_updated_at|2026-12-06T09:58:22.412Z|2026-12-06T12:59:26.574Z|
|New offline paragraph block|Absent|bdc8fa28-736a-4f9b-b047-d23de1bbe710|
|New automatic version|Absent|a1bf31b4-4cae-460c-86e1-5f9b461437cc;2026-12-06T12:53:46.572Z|
|New automatic version|Absent|f3ddb1f8-b0e6-495a-9da4-1fbd15d429d2;2026-12-06T13:14:31.659Z|

The two new automatic versions contain complete pre-edit states: the original input body and the body after the middle revision before the offline append. Their decoded structures match those complete authored states. The original relationship3e480de2-aba4-457b-a786-65668d5dfe8f, source/target IDs, source block92032ded-92a9-4afd-b617-00f8facb3570, references type, wiki origin and timestamp2026-12-06T11:50:31.233Z are unchanged.

The reading note's Markdown entry moves into the existing child notebook directory with identical full bytes. Sunday document/Markdown content changes as authored. Two version binary entries are added. The final archive therefore contains twenty-one entries. [Input-to-final comparison](../../../../evidence/v08/kanso-evolution-77/native-input-to-final-source-comparison.json) contains every original and resulting path and complete field delta.

### Independent empty-account transfer

The source runtime uses22977/22978 and the separate final transfer runtime22979/22980. The latter's workspace-transfer-final and profile-transfer-final paths did not exist before creation. The native Settings file chooser imported final-source-export.zip. The whole transfer browser was closed, its processes were observed gone, and the persistent profile was reopened. Every full title and body was checked, and the inline 資料頁 link opened the moved Reading note.

The resulting export has no missing or extra entry. All twenty content entries compare byte-for-byte equal. All notes, notebooks, versions, IDs, tags, complete block contents and links are identical. Only these two wrapper fields differ:

| Field | Precise transfer source | Transfer export |
|---|---|---|
|exported_at|2026-12-06T13:55:37.102Z|2026-12-06T14:04:36.971Z|
|sourceOrigins[0]|http://127.0.0.1:22977|http://127.0.0.1:22979|

Evidence: [all fields and entries](../../../../evidence/v08/kanso-evolution-77/native-final-source-to-transfer-comparison.json), [whole-browser closure](../../../../evidence/v08/kanso-evolution-77/final-transfer-browser-lifecycle.json), [four full UI values](../../../../evidence/v08/kanso-evolution-77/final-transfer-all-four-ui.json), and [native link](../../../../evidence/v08/kanso-evolution-77/final-transfer-native-link.json).

## Text enlargement and accessibility

Every page/state starts from a fresh baseline. The stylesheet doubles each nonroot Element's original computed font size and numeric line height individually, then waits for existing transitions to finish before measuring. HTML/root stays16px and zoom1. Original native appearance, field-sizing, inline styles and min-width rules are retained and recorded, including native inputs.

| Final build8 state | Elements recorded | Font/line failures | Root/document width |
|---|---:|---:|---:|
|1440×1000 desktop|1323|0|1440|
|390×844 phone|1375|0|390|
|320×844 narrow|1375|0|320|
|390×480 short|1375|0|390|
|390 tags|1310|0|390|
|320 tags|1309|0|320|
|390×480 tags|1309|0|390|
|1440 deep search|1191|0|1440|

Body text is17→34px. Desktop title is34→68px; phone title22→44px. The narrow menu right edge is316px within320px; phone/short menu right edges are386px within390px. [Per-element files](../../../../evidence/v08/kanso-evolution-77/font-values-desktop.json) and [layout summary](../../../../evidence/v08/kanso-evolution-77/layout-summary.json) retain observed values, with matching screenshots for each viewport and dynamic state.

The shipping interface helper and axe-core4.14 were operated on the final build. Axe reports0 violations in tags-phone, desktop-reader and desktop-search. The helper reports0 in tags-phone, one existing11px selected-text word-count label in desktop-reader, and one existing17×17px native selection checkbox target in desktop-search. These two findings are retained in [audit summary](../../../../evidence/v08/kanso-evolution-77/audit-summary.json).

The full TypeScript/Vite production build passed. The log retains existing bundle-size and “use no memo” bundler warnings. The native workflow, browser restart, exact export comparisons and the affected visual states provide the behavior checks for this frontend change.

## Exact frontend paths

| Path | Purpose |
|---|---|
|src/App.tsx|Preserve desktop search context; query rows; header utilities; pass local persistence state|
|src/components/DevicePresence.tsx|Use the existing document menu for connected-device details|
|src/components/KnowledgeDesk.tsx|Overview naming and zero-content index visibility|
|src/components/SaveStatus.tsx|Existing-row local saved/pending sync/error presentation|
|src/components/WorkspaceMentions.tsx|Use the existing document menu for mentions|
|src/components/WorkspaceNavigation.tsx|Overview naming and navigation hierarchy|
|src/lib/collab.ts|Actual local persistence completion/error state|
|src/main.tsx|Load the continuity stylesheet|
|src/styles.css|Shortcut hint sizing/contrast and supporting visual adjustments|
|src/workspace-continuity.css|New scoped search/header/selection layout rules|
|src/workspace-modern.css|Correct overview active state and retain the refined responsive hierarchy|

The complete text for every before/after file is delivered, including App.tsx and CSS. No backend or database schema changed.

## Failed attempts and corrections retained

- The first task project locator was corrected from productive-ui to local/productive-ui without duplicating the task.
- The initial source patch assertion expected Compass size19; the actual source used21. It failed before those App writes; the corrected script remains beside it.
- The old search field became hidden immediately after opening a result. The harness corrected its locator from the observed UI.
- The first wrapped search layout retained fixed row heights and visibly overflowed. Query rows were changed to natural height; ordinary listing virtualization stays intact.
- Two B-phone composition attempts failed CSS specificity/visibility. Their screenshots remain; the final A/B comparison operated the corrected B.
- The offline download harness incorrectly expected the complete status text to equal 已下載. The UI includes the count and size. The corrected condition checks the existing dialog contains 已下載, without clicking Download again.
- The new narrow save label initially encountered the old76px minimum note trigger. The menu extended to337.875px. Hiding the label alone still failed; the final44px narrow trigger fits at316px. Both attempts and their computed values remain.
- Initial contrast findings included Ctrl+K3.62, selected excerpt4.22 and highlighted match3.31. The final typography/opacity/color changes resolve them; prior audit files remain.
- Preliminary build6 still exposed the empty overview search/index row. The final guard covers the whole index heading. The initial first-use captures remain under attempt6.
- The existing four-tab ARIA issue was detected with all four notes open. The final shared switcher and retained direct sidebar resolve it; attempt7 evidence remains.
- Two native comparison attempts used the wrong content representation: main note content is a dictionary; version content is encoded JSON text. The full raw attempts remain, and the final comparator handles the observed shapes directly.
- The first worker reached its3600-second timeout after browsers and runtimes had already closed. Its process was drained with exit-9/has_more:false. A new7200-second worker continued from the saved native profile.
- The close-tab harness first used role=button for a menuitem, then expected sidebar reopening to create a fourth tab. The visible menu role and observed current-tab behavior corrected those expectations. The note was closed only once.
- One report-read command used an undefined DOC variable after successfully closing the source browser. One PID helper received a Path instead of a string before closing the transfer browser. Both attempts remain; the corrected closures and verification passed.
- A title scroll-into-view screenshot request retained the app's current reading position. Those captures document the middle reading context; the ordinary-size layout matrix and composition images document the title/top view.

[Worker commands](../../../../evidence/v08/kanso-evolution-77/worker-commands.jsonl), both transcripts, the failed source scripts and all attempt screenshots are preserved. No failed enlargement is used as a final measurement.

## Delivery and cleanup

[README](README.md) provides the one-command native replay and all stage scripts. The assembled orchestrator was syntax checked; the retained task logs are the evidence for the operated stages and final distribution. Each replay writes into a new owned replays directory and closes its own runtimes and browser.

All owned browsers and source/transfer runtimes were closed. Completed profiles, isolated runtime data and rebuildable caches are removed after retaining the full native exports and evidence. Source preimages, candidate source, the single frozen build, all original inputs, complete comparisons and failed-attempt records remain. [Resource cleanup](../../../../evidence/v08/kanso-evolution-77/resource-cleanup.json) records the exact paths and final process/port state. Root preview19544 stays available.

Final log delivery used bounded process reads and sequential transcript chunks after two transport validation rejections. [The exact tool attempts](../../../../evidence/v08/kanso-evolution-77/tool-observation-failures.json) are retained; all final process reads report has_more:false.
