# Independent product verdict — 274

Sealed UTC: 2026-12-08T10:24:30.822707+00:00

**88/100. I would use this every day for a small owner-operated shoe-repair shop. I do not judge this version world class.**

This verdict is sealed before reading the candidate Skill or any of the nine official comparison repositories. I have not read previous findings, scores or verdicts. The sole product entry was the neutral reviewer setup. The tested runnable product was built with the earlier 272 Skill version. The separate frozen 275 Skill will receive a later review.

## Precommitted scoring

| Dimension | Score | Judgment |
|---|---:|---|
| Task structure and workflow | 22/25 | The stages map directly to intake, repair, notification and collection. Clear next actions, copyable notification and phone link help daily operation. Long customer instructions and payment details remain far below the operational action area. |
| Correctness and continuity | 23/25 | Exact original media, full pending content, native transfer, a fresh-profile next save and real cold offline restoration all worked. A normal edit removes the previous stage correction route. |
| Responsive accessibility and input | 17/20 | 1440, 390, 320, full doubled text, touch and keyboard remained usable. Edit dismissal moves focus to the work ticket instead of restoring the trigger. Narrow input text is 14.4px; enlarged headers/footers leave a small editing region. |
| Visual craft | 17/20 | Cream paper, deep green, mustard accent and Chinese serif headings form a coherent quiet shop identity. Hierarchy is legible. The wide detail has a generous header and long reading measure, while the narrow detail keeps substantial header/action space ahead of the actual work. |
| Novice learnability | 9/10 | Plain language actions, real empty/search states, explicit pending status and automatic continuity make the product understandable without setup coaching. Export completion wording is stronger than the observable browser event. |
| **Total** | **88/100** | **Daily adoption: yes. World class: no.** |

The world-class decision follows the precommitted rule: a meaningful repeated core-workflow barrier remains. The score is not fitted to another review or a desired target.

## First impression

The product feels like a small established workshop, with a paper-colored workspace and a restrained green/mustard identity. It does not depend on decorative dashboards. Intake and work stages are immediately visible. The desktop empty screen uses two separate explanatory empty states, which leaves a large quiet area; full data makes the layout more useful. The first impression was recorded separately before seeing populated records in evidence/first-impression.md.

The strongest design choice is the progression from a list to a single work ticket on a phone. Customer, shoe, pickup time and quote remain understandable without a tutorial. Pending work is visibly distinct and can be resumed.

## Concrete remaining problems

### 1. Saving an edit removes the previous stage correction route

Observed on the transferred original Zhou record and independently on new record #003:

1. Mark repaired, record notified, record collected.
2. Undo collection. The record returns to awaiting collection and offers undo of the notified stage.
3. Open Edit and save without changing any field.
4. The stage remains awaiting collection, but the undo action disappears. An unnecessary “updated repair content” history entry is added.

The edit form has no stage correction field. A shopkeeper who discovers a mistaken status after entering a note or changing pickup time has lost the obvious recovery route. This is the strongest remaining product issue. It affects ordinary interleaved daily work, not an invented stress case.

Evidence: stage-edit-undo-result.json, 31-collected-390.png, 32-undo-collected-390.png, 33-unchanged-edit-after-undo-390.png. Source inspection after observing the behavior confirms that the action is rendered only when history.at(-1).type is stage; any save appends an edit event.

### 2. Critical customer instructions are remote from the action they govern

The complete original data contains “air the glue for another day,” “call only 12:10–13:00,” a NT$300 deposit/NT$560 balance, and restrictions on extra work. The product preserves these exactly, but presents the stage action before the work and customer instructions. On a 390px phone the owner can mark work finished or record collection while those instructions are below the visible screen.

A stronger next version would put explicitly selected customer commitments next to the relevant action, while preserving the full original text. The present interface gives the owner a reliable record; its workflow does not yet help enough with the most consequential details inside that record.

Evidence: 09-mobile-detail-390.png, 11-zhou-detail-390.png, 29-ready-stable-390.png and 30-notified-stable-390.png.

### 3. Keyboard return position and narrow editing density need refinement

Tabbing through the form worked, including native date/time segments, and all observed focus stayed within the dialog. Escape retained the draft and closed the dialog. The resulting focus was the work-ticket container, not the “continue editing” trigger. Repeated keyboard editing therefore loses the user's local position.

At 320px the form uses 14.4px body inputs, with 22.4px customer text. At actual 200% text those became 28.8px and 44.8px. All fields and save remained reachable, but the enlarged header and stacked footer consume much of the 700px dialog. The notes field could be focused and scrolled to its complete ending; nothing was hidden permanently.

Evidence: keyboard-order.json; 13-zhou-pending-edit-320.png; 20-text200-complete-edit-320.png; 21-text200-complete-bottom-320.png.

### 4. Export announces completion before the browser completes the download

The status is set to “downloaded” immediately after creating/clicking a download anchor. Native browser completion happens later. Wording equivalent to “download started” would accurately describe this boundary.

This became observable when two automated Chrome launch configurations crashed before a completed download event, while the UI had already announced success. The runtime isolation below distinguishes that event from the product's successful transfer route.

## Executed evidence

| Journey | Observed result |
|---|---|
| Complete native import | 2 original records + 2 pending drafts, with full text and media, imported using the visible file input and confirmation. |
| 1440px desktop | Stable populated list/detail, complete long text, original photo viewer and data dialog inspected. |
| 390px phone | List/detail navigation, actual touch dispatch, long-form intake, notification, collection and undo operated. |
| 320px narrow viewport | Complete record, edit dialog, search and keyboard path operated without horizontal overflow. |
| Actual 200% text | Every existing text element's computed font size and explicit line-height doubled at unchanged 320px viewport; actual inputs measured 28.8px/44.8px. All fields and footer actions reachable. |
| Original Lin media | Native opened image 1600×1200; native downloaded file 1,006,693 bytes; direct bytes equal original. |
| Original Zhou media | Native opened image 1600×1200; native downloaded file 1,103,911 bytes; direct bytes equal original. |
| Full Chrome and server stop/reopen | Original Chrome processes gone; private server port returned ECONNREFUSED; a new server and a new Chrome process started. |
| Offline before first navigation | New Chrome was at about:blank when offline was set. First navigation restored the workspace. A service-worker-bypassed fetch failed with net::ERR_INTERNET_DISCONNECTED. Complete Zhou pending repair text matched input. |
| Native complete export | CDP Browser.downloadProgress completed.filePath produced a 5,635,562-byte JSON. Records were deeply equal to native input, both draft data/modes equal, both original image buffers equal. |
| Fresh-profile native import | A separately spawned Chrome profile initially had 0 records. It imported the completed native export and displayed 2 records + 2 drafts. |
| Real next save | Zhou's full pending repair content was saved with the keyboard, visible after save and after reload. |
| New intake after transfer | Full original Lin text and original image were entered through the native form as #003. The saved record survived reload. Original #001 and its pending work were preserved. |
| Workflow | Repaired → notification text copied → notified → collected → undo collection all worked. The unchanged-edit test then exposed the stage-undo problem. |
| Search | A nonexistent query produced a meaningful empty result; phone suffix 692 found Zhou. |
| Final native export | Captures 3 records, nextNumber 4, original Lin pending draft, saved Zhou pending text, and the full new record/image. See final-native-result.json. |

Original content was not shortened or substituted. The original native input already has Lin pickup 12/12 and Zhou collected, along with two pending drafts; these were treated as supplied state. The later #003 was a deliberate new-intake test using the complete original Lin record, not a replacement of #001.

## Test-operation history retained

- An initial absolute-cwd harness request was rejected before execution. The project-relative command succeeded.
- One image read raced the screenshot writer. It was read after the worker completed; the capture itself was unchanged.
- The first doubled-text modal test opened dynamic fields after the doubling step. Measured field fonts revealed the gap. The corrected test opened the form first and measured all doubled fields. Both attempts remain.
- A process-inspection command used an incorrect Node options argument. It failed before closing Chrome; the corrected command then performed the close.
- Two full-JSON download attempts under Playwright launchPersistentContext ended with Chrome disconnected (first logged SIGSEGV) before a completed event. One was offline with a concurrent screenshot; one was online, allowAndName, and no screenshot. Both incomplete downloads and events remain.
- Separately spawning the same installed Chrome 152.0.7977.82 with headless=new, disable-gpu, a private debugging port, then connecting to its default context over CDP completed the unchanged native export. No Download.saveAs was used in any attempt. This narrows the failure to the launch/runtime configuration interaction; the exact responsible flag is not established.
- Chrome's navigator.onLine stayed true under the initial offline emulation. Actual request failure, rather than that flag, establishes network isolation.

The two launch-configuration crashes are not counted as a demonstrated defect in the unchanged product export. They remain material rerun evidence. The successful native route supplies the file used for fresh-profile import.

## Adoption decision

I would adopt the product for daily work in a small owner-operated shop: the complete work record, original image, pending edit and next action survive the practical transitions tested here. The strongest gains are simple intake, a useful phone layout, and trustworthy content continuity.

I would not call this version world class. Fixing stage correction after interleaved edits, bringing consequential customer commitments into the action context, and preserving keyboard position would improve actual daily decisions. Additional decorative styling would have less value than those changes.

The product source, configuration, dependencies and original data were kept unchanged. Only the review's private browser profiles and evidence/output directories were written. No Git operation or file-integrity mechanism was introduced.

## Final evidence closure

Final closure UTC: 2026-12-08T10:25:38.836436+00:00

The final native comparison initially used the earlier download path, which Chrome CDP allow had overwritten with the later export. This test-reference error was retained and corrected to the immutable original native-work.json. Final evidence now confirms 3 records, nextNumber 4, the unchanged original Lin record and pending draft, the saved Zhou pending text, and full original text/image in #003. The final-native-result.json file contains all true comparisons. Both manually spawned Chrome instances exited with code 0. Product score and adoption judgments remain 88/100, daily yes, world class no. No candidate Skill or comparison repository has been read at this final closure.
